import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { isSafeEmail, safeHeaderValue } from '@/lib/security';
import { getCancellationRules } from '@/lib/flags';
import { getDb, audit, setSetting } from '@/lib/db';
// whatsapp_number/phone_display/phone_fixed are NOT editable here:
// lib/contact.ts is the single source for public numbers (legacy DB
// rows are seeded from it and ignored), so display/link cannot diverge.
const ALLOWED = ['currency','timezone',
  'checkin_window','checkout_window','cancellation_policy','ga4_id','google_ads_id',
  'smtp_host','smtp_user','smtp_from','smtp_port','pending_hold_hours',
  // P0: external admin e-mail alert recipient (ADMIN_ALERT_EMAIL env wins).
  'admin_alert_email', 'admin_whatsapp_number',
  // Ultimate: deposit / payment hold / cancellation-rules config.
  'deposit_percent','payment_hold_hours',
  'cancellation_free_days','cancellation_late_fee_percent','no_show_fee_percent','cancellation_late_fee_mode'];
export async function GET() {
  try { await requirePermission('settings:read'); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const rows = await getDb().prepare('SELECT key, value FROM settings').all() as any[];
  const settings: Record<string, string> = {};
  for (const r of rows) if (ALLOWED.includes(r.key)) settings[r.key] = r.value;
  return NextResponse.json({ settings, cancellationRules: await getCancellationRules() });
}
export async function PATCH(req: Request) {
  let admin; try { admin = await requirePermission('settings:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const body = await req.json().catch(() => null);
  const parsed = z.record(z.string(), z.string().max(2000)).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  if (parsed.data.pending_hold_hours !== undefined) {
    const n = Number(parsed.data.pending_hold_hours);
    if (!Number.isInteger(n) || n < 1 || n > 720)
      return NextResponse.json({ error: 'Délai d\'expiration des demandes : entier entre 1 et 720 heures.' }, { status: 400 });
  }
  // SMTP header-injection guard: From must be a bare email, host/user
  // must not carry CR/LF (they are interpolated into the SMTP dialogue).
  if (parsed.data.smtp_from && !isSafeEmail(parsed.data.smtp_from))
    return NextResponse.json({ error: 'Expéditeur SMTP invalide (adresse e-mail simple requise).' }, { status: 400 });
  if (parsed.data.admin_alert_email && !isSafeEmail(parsed.data.admin_alert_email))
    return NextResponse.json({ error: "Adresse d'alerte admin invalide (adresse e-mail simple requise)." }, { status: 400 });
  if (parsed.data.admin_whatsapp_number) {
    const digits = parsed.data.admin_whatsapp_number.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15)
      return NextResponse.json({ error: "Numéro WhatsApp d'alerte admin invalide (format international, ex. 2126…)." }, { status: 400 });
  }
  for (const k of ['smtp_host', 'smtp_user'] as const)
    if (parsed.data[k] && !safeHeaderValue(parsed.data[k]))
      return NextResponse.json({ error: `Valeur SMTP invalide : ${k}` }, { status: 400 });
  const numericRanges: Record<string, [number, number]> = {
    deposit_percent: [1, 100], payment_hold_hours: [1, 72],
    cancellation_free_days: [0, 365], cancellation_late_fee_percent: [0, 100],
    no_show_fee_percent: [0, 100],
  };
  for (const [k, [min, max]] of Object.entries(numericRanges)) {
    const v = parsed.data[k];
    if (v !== undefined && v !== '') {
      const n = Number(v);
      if (!Number.isInteger(n) || n < min || n > max)
        return NextResponse.json(
          { error: `${k} : entier entre ${min} et ${max}.` }, { status: 400 });
    }
  }
  if (parsed.data.smtp_port !== undefined && parsed.data.smtp_port !== '') {
    const n = Number(parsed.data.smtp_port);
    if (!Number.isInteger(n) || n < 1 || n > 65535)
      return NextResponse.json({ error: 'Port SMTP invalide.' }, { status: 400 });
  }
  for (const [k, v] of Object.entries(parsed.data))
    if (ALLOWED.includes(k)) await setSetting(k, v);
  await audit(admin.email, 'settings_update', 'settings', '', Object.keys(parsed.data).join(','));
  return NextResponse.json({ ok: true });
}
