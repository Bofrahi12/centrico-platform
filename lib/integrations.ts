import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { getDb, getSetting, setSetting, audit, type Db } from './db';
import { validateIcalUrl } from './security';
import { fetchIcalSafely, parseIcal, syncUnitIcal } from './ical';

// Admin Integration Center (staging-first). Secrets (WhatsApp token,
// webhook verify token, SMTP password entered in UI) are AES-256-GCM
// encrypted at rest with INTEGRATIONS_ENCRYPTION_KEY (host secret store).
// Without that env key, secret saving is REFUSED — never plaintext in DB,
// never localStorage, never returned to the browser (masked status only).
// Saving credentials NEVER activates a service: activation is a separate
// explicit admin toggle per module.

export const INTEGRATION_MODULES = ['ical', 'whatsapp', 'email'] as const;
export type IntegrationModule = (typeof INTEGRATION_MODULES)[number];

const SECRET_KEYS = ['whatsapp_token', 'whatsapp_verify_token', 'smtp_password_ui'] as const;
export type SecretKey = (typeof SECRET_KEYS)[number];

function encKey(): Buffer | null {
  const raw = process.env.INTEGRATIONS_ENCRYPTION_KEY || '';
  if (raw.length < 16) return null;
  return createHash('sha256').update(raw).digest();
}
export const encryptionReady = () => encKey() !== null;

export async function ensureIntegrationSchema(db: Db = getDb()) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS integration_secrets (
    key TEXT PRIMARY KEY, ciphertext TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')))`).run();
}

export async function setSecret(key: SecretKey, value: string, db: Db = getDb()) {
  const k = encKey();
  if (!k) throw Object.assign(new Error(
    'Clé de chiffrement absente : définir INTEGRATIONS_ENCRYPTION_KEY (≥16 caractères) dans les secrets de l’hébergeur avant d’enregistrer un secret.'),
    { code: 'NO_ENCRYPTION_KEY' });
  await ensureIntegrationSchema(db);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', k, iv);
  const enc = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const payload = [iv, cipher.getAuthTag(), enc].map((b) => b.toString('base64')).join('.');
  await db.prepare(`INSERT INTO integration_secrets(key,ciphertext) VALUES(?,?)
    ON CONFLICT(key) DO UPDATE SET ciphertext=excluded.ciphertext, updated_at=datetime('now')`)
    .run(key, payload);
}

export async function getSecret(key: SecretKey, db: Db = getDb()): Promise<string> {
  const k = encKey(); if (!k) return '';
  await ensureIntegrationSchema(db);
  const row = await db.prepare('SELECT ciphertext FROM integration_secrets WHERE key = ?')
    .get(key) as { ciphertext: string } | undefined;
  if (!row) return '';
  try {
    const [iv, tag, data] = row.ciphertext.split('.').map((s) => Buffer.from(s, 'base64'));
    const decipher = createDecipheriv('aes-256-gcm', k, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  } catch { return ''; }
}

export async function secretStatus(db: Db = getDb()) {
  await ensureIntegrationSchema(db);
  const rows = await db.prepare('SELECT key, updated_at FROM integration_secrets').all() as any[];
  const out: Record<string, { set: boolean; updatedAt: string | null }> = {};
  for (const key of SECRET_KEYS) {
    const r = rows.find((x) => x.key === key);
    out[key] = { set: Boolean(r), updatedAt: r?.updated_at ?? null };
  }
  return out;
}

// Non-secret config lives in settings under int_* keys (save & resume).
const CONFIG_KEYS = [
  'int_whatsapp_waba_id', 'int_whatsapp_phone_id', 'int_whatsapp_templates',
  'int_email_encryption', 'int_wizard_step',
] as const;
export async function integrationConfig(db: Db = getDb()) {
  const out: Record<string, string> = {};
  for (const k of CONFIG_KEYS) out[k] = await getSetting(k, '', db);
  out.smtp_host = await getSetting('smtp_host', '', db);
  out.smtp_port = await getSetting('smtp_port', '587', db);
  out.smtp_user = await getSetting('smtp_user', '', db);
  out.smtp_from = await getSetting('smtp_from', '', db);
  return out;
}
export async function saveIntegrationConfig(values: Record<string, string>, db: Db = getDb()) {
  for (const [k, v] of Object.entries(values)) {
    if ((CONFIG_KEYS as readonly string[]).includes(k)) await setSetting(k, v, db);
    else if (['smtp_host', 'smtp_port', 'smtp_user', 'smtp_from'].includes(k)) await setSetting(k, v, db);
  }
}

export async function moduleActive(m: IntegrationModule, db: Db = getDb()) {
  return (await getSetting(`int_${m}_active`, '0', db)) === '1';
}
export async function setModuleActive(m: IntegrationModule, active: boolean, actor: string, db: Db = getDb()) {
  await setSetting(`int_${m}_active`, active ? '1' : '0', db);
  await audit(actor, `integration_${active ? 'activate' : 'deactivate'}`, 'integrations', m, '', db);
}

/** Dry-run iCal test: fetch + parse + conflict preview. Writes NOTHING. */
export async function testIcalUrl(url: string) {
  const guard = validateIcalUrl(url);
  if (!guard.ok) return { ok: false, error: guard.error, events: 0 };
  try {
    const events = parseIcal(await fetchIcalSafely(url));
    return { ok: true, events: events.length,
      range: events.length ? { from: events[0].start, to: events[events.length - 1].end } : null };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'fetch_failed', events: 0 };
  }
}

/** Manual sync for one unit — only when the iCal module is activated.
 *  Existing direct reservations are never overwritten (syncChannel only
 *  replaces external_reservations and reports conflicts). */
export async function manualSyncUnit(unitId: number, actor: string) {
  if (!(await moduleActive('ical')))
    return { ok: false, error: 'Module iCal non activé : activez-le explicitement après validation des URL.' };
  const result = await syncUnitIcal(unitId);
  await audit(actor, 'integration_ical_manual_sync', 'integrations', String(unitId),
    `ok=${result.ok} imported=${result.imported} conflicts=${result.conflicts.length}`);
  return result;
}

/** WhatsApp Cloud API connection test (read-only phone-number lookup). */
export async function testWhatsApp(db: Db = getDb(), fetchImpl: typeof fetch = fetch) {
  const cfg = await integrationConfig(db);
  const token = await getSecret('whatsapp_token', db);
  if (!cfg.int_whatsapp_phone_id || !token)
    return { ok: false, configured: false,
      error: 'NOT CONFIGURED : Phone Number ID et/ou Access Token manquants.' };
  try {
    const res = await fetchImpl(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(cfg.int_whatsapp_phone_id)}?fields=display_phone_number,verified_name,quality_rating`,
      { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000) });
    const body: any = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, configured: true,
      error: body?.error?.message || `Meta API HTTP ${res.status}` };
    return { ok: true, configured: true, displayPhone: body.display_phone_number || '',
      verifiedName: body.verified_name || '', quality: body.quality_rating || '' };
  } catch (e: any) {
    return { ok: false, configured: true, error: e?.message || 'network_error' };
  }
}

/** Template validation: names the admin declared vs Meta-approved list. */
export async function validateWhatsAppTemplates(db: Db = getDb(), fetchImpl: typeof fetch = fetch) {
  const cfg = await integrationConfig(db);
  const token = await getSecret('whatsapp_token', db);
  const declared = cfg.int_whatsapp_templates.split(',').map((s) => s.trim()).filter(Boolean);
  if (!cfg.int_whatsapp_waba_id || !token)
    return { ok: false, configured: false, declared, approved: [] as string[],
      error: 'NOT CONFIGURED : WABA ID et/ou Access Token manquants.' };
  try {
    const res = await fetchImpl(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(cfg.int_whatsapp_waba_id)}/message_templates?fields=name,status&limit=100`,
      { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000) });
    const body: any = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, configured: true, declared, approved: [],
      error: body?.error?.message || `Meta API HTTP ${res.status}` };
    const approved = (body.data || []).filter((t: any) => t.status === 'APPROVED').map((t: any) => t.name);
    const missing = declared.filter((d) => !approved.includes(d));
    return { ok: missing.length === 0, configured: true, declared, approved, missing };
  } catch (e: any) {
    return { ok: false, configured: true, declared, approved: [], error: e?.message || 'network_error' };
  }
}

/** Webhook GET verification (Meta hub challenge), constant-time compare. */
export async function verifyWhatsAppWebhook(mode: string, token: string, challenge: string, db: Db = getDb()) {
  const expected = await getSecret('whatsapp_verify_token', db);
  if (!expected || mode !== 'subscribe' || !token) return null;
  const a = Buffer.from(token), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return challenge;
}

/** SMTP test: real handshake + AUTH via existing notify transport path is
 *  queue-based; here we do a bounded TCP/TLS greeting check only and say
 *  so honestly. Full send requires module activation + admin recipient. */
export async function testSmtp(db: Db = getDb()) {
  const cfg = await integrationConfig(db);
  const pass = process.env.SMTP_PASSWORD || (await getSecret('smtp_password_ui', db));
  const missing = [!cfg.smtp_host && 'host', !cfg.smtp_user && 'username',
    !cfg.smtp_from && 'sender', !pass && 'password'].filter(Boolean);
  if (missing.length) return { ok: false, configured: false,
    error: `NOT CONFIGURED : manquant ${missing.join(', ')}. Fournisseur identifié : mail.centrico.ma (MX du domaine, Contabo) — pas Gmail.` };
  const { connect } = await import('node:net');
  const port = Number(cfg.smtp_port) || 587;
  return await new Promise((resolve) => {
    const sock = connect({ host: cfg.smtp_host, port, timeout: 10000 });
    let buf = '';
    sock.on('data', (d) => {
      buf += d.toString();
      if (/^220[ -]/m.test(buf)) { sock.end(); resolve({ ok: true, configured: true,
        greeting: buf.split('\n')[0].slice(0, 120),
        note: 'Test de connexion SMTP uniquement (bannière 220) — authentification NON vérifiée. Aucun e-mail envoyé.' }); }
    });
    sock.on('timeout', () => { sock.destroy(); resolve({ ok: false, configured: true, error: 'SMTP timeout (10 s)' }); });
    sock.on('error', (e: any) => resolve({ ok: false, configured: true, error: e?.message || 'smtp_error' }));
  });
}
