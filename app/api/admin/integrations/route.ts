import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';
import { validateIcalUrl, isSafeEmail, safeHeaderValue } from '@/lib/security';
import { syncConflicts } from '@/lib/ical';
import {
  INTEGRATION_MODULES, encryptionReady, integrationConfig, manualSyncUnit,
  moduleActive, saveIntegrationConfig, secretStatus, setModuleActive,
  setSecret, testIcalUrl, testSmtp, testWhatsApp, validateWhatsAppTemplates,
} from '@/lib/integrations';

// Admin Integration Center API. Owner/admin only (sync:read/mutate).
// Mutations require same-origin (CSRF guard on top of SameSite=Lax cookie).
// Secrets are write-only: responses carry masked set/not-set status only.

function sameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin) return true; // non-browser clients still need the session cookie
  try { return new URL(origin).host === req.headers.get('host'); } catch { return false; }
}

export async function GET() {
  try { await requirePermission('sync:read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const db = getDb();
  const units = await db.prepare(
    `SELECT u.id, u.name, u.ical_booking_url, u.ical_airbnb_url, p.name AS property_name
     FROM accommodation_units u JOIN properties p ON p.id = u.property_id ORDER BY u.id`).all() as any[];
  const unitRows = await Promise.all(units.map(async (u) => {
    const last = async (channel: string) => db.prepare(
      `SELECT status, imported_count, message, created_at FROM sync_logs
       WHERE unit_id = ? AND channel = ? ORDER BY id DESC LIMIT 1`).get(u.id, channel) as any;
    return { ...u, booking: await last('booking_com'), airbnb: await last('airbnb') };
  }));
  const active: Record<string, boolean> = {};
  for (const m of INTEGRATION_MODULES) active[m] = await moduleActive(m);
  return NextResponse.json({
    config: await integrationConfig(),
    secrets: await secretStatus(),
    encryptionReady: encryptionReady(),
    active, units: unitRows, conflicts: await syncConflicts(),
    emailProvider: { reference: 'contact@centrico.ma', mx: 'mail.centrico.ma',
      note: 'Serveur mail du domaine (Contabo), pas Gmail. SMTP probable : mail.centrico.ma:587 STARTTLS ou 465 SSL — à confirmer par le technicien.' },
    webhookUrl: '/api/integrations/whatsapp/webhook',
  });
}

const Body = z.object({
  action: z.enum(['save_config', 'save_secret', 'save_ical_url', 'test_ical',
    'manual_sync', 'test_whatsapp', 'validate_templates', 'test_email', 'set_active']),
  config: z.record(z.string(), z.string().max(2000)).optional(),
  secretKey: z.enum(['whatsapp_token', 'whatsapp_verify_token', 'smtp_password_ui']).optional(),
  secretValue: z.string().min(4).max(4000).optional(),
  unitId: z.number().int().positive().optional(),
  channel: z.enum(['booking_com', 'airbnb']).optional(),
  url: z.string().max(2000).optional(),
  module: z.enum(INTEGRATION_MODULES).optional(),
  active: z.boolean().optional(),
});

export async function POST(req: Request) {
  let admin;
  try { admin = await requirePermission('sync:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  if (!sameOrigin(req))
    return NextResponse.json({ error: 'Origine refusée (protection CSRF).' }, { status: 403 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const b = parsed.data;
  const db = getDb();
  try {
    switch (b.action) {
      case 'save_config': {
        const cfg = b.config || {};
        if (cfg.smtp_from && !isSafeEmail(cfg.smtp_from))
          return NextResponse.json({ error: 'Expéditeur SMTP invalide.' }, { status: 400 });
        for (const k of ['smtp_host', 'smtp_user'])
          if (cfg[k] && !safeHeaderValue(cfg[k]))
            return NextResponse.json({ error: `Valeur SMTP invalide : ${k}` }, { status: 400 });
        if (cfg.smtp_port && cfg.smtp_port !== '') {
          const n = Number(cfg.smtp_port);
          if (!Number.isInteger(n) || n < 1 || n > 65535)
            return NextResponse.json({ error: 'Port SMTP invalide.' }, { status: 400 });
        }
        await saveIntegrationConfig(cfg);
        await audit(admin.email, 'integration_config_save', 'integrations', '',
          Object.keys(cfg).join(','));
        return NextResponse.json({ ok: true, note: 'Enregistré. Aucun service activé automatiquement.' });
      }
      case 'save_secret': {
        if (!b.secretKey || !b.secretValue)
          return NextResponse.json({ error: 'Secret manquant.' }, { status: 400 });
        await setSecret(b.secretKey, b.secretValue);
        await audit(admin.email, 'integration_secret_save', 'integrations', b.secretKey, 'valeur masquée');
        return NextResponse.json({ ok: true, note: 'Secret chiffré enregistré (jamais réaffiché).' });
      }
      case 'save_ical_url': {
        if (!b.unitId || !b.channel)
          return NextResponse.json({ error: 'Appartement/canal manquant.' }, { status: 400 });
        const url = (b.url || '').trim();
        if (url) {
          const guard = validateIcalUrl(url);
          if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: 400 });
        }
        const col = b.channel === 'booking_com' ? 'ical_booking_url' : 'ical_airbnb_url';
        await db.prepare(`UPDATE accommodation_units SET ${col} = ? WHERE id = ?`)
          .run(url || null, b.unitId);
        await audit(admin.email, 'integration_ical_url_save', 'integrations',
          String(b.unitId), b.channel);
        return NextResponse.json({ ok: true, note: 'URL enregistrée. Synchronisation non activée.' });
      }
      case 'test_ical': {
        if (!b.url) return NextResponse.json({ error: 'URL manquante.' }, { status: 400 });
        return NextResponse.json(await testIcalUrl(b.url.trim()));
      }
      case 'manual_sync': {
        if (!b.unitId) return NextResponse.json({ error: 'Appartement manquant.' }, { status: 400 });
        return NextResponse.json(await manualSyncUnit(b.unitId, admin.email));
      }
      case 'test_whatsapp': return NextResponse.json(await testWhatsApp());
      case 'validate_templates': return NextResponse.json(await validateWhatsAppTemplates());
      case 'test_email': return NextResponse.json(await testSmtp());
      case 'set_active': {
        if (!b.module || b.active === undefined)
          return NextResponse.json({ error: 'Module/état manquant.' }, { status: 400 });
        await setModuleActive(b.module, b.active, admin.email);
        return NextResponse.json({ ok: true, module: b.module, active: b.active });
      }
    }
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Erreur interne' },
      { status: e?.code === 'NO_ENCRYPTION_KEY' ? 503 : 500 });
  }
}
