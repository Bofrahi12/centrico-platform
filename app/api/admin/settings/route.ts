import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { getDb, audit, setSetting } from '@/lib/db';
const ALLOWED = ['whatsapp_number','phone_display','phone_fixed','currency','timezone',
  'checkin_window','checkout_window','cancellation_policy','ga4_id','google_ads_id',
  'smtp_host','smtp_user','smtp_from','smtp_port','pending_hold_hours'];
export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const rows = await getDb().prepare('SELECT key, value FROM settings').all() as any[];
  const settings: Record<string, string> = {};
  for (const r of rows) if (ALLOWED.includes(r.key)) settings[r.key] = r.value;
  return NextResponse.json({ settings });
}
export async function PATCH(req: Request) {
  let admin; try { admin = await requireAdmin(['owner', 'admin']); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const body = await req.json().catch(() => null);
  const parsed = z.record(z.string(), z.string().max(2000)).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  if (parsed.data.pending_hold_hours !== undefined) {
    const n = Number(parsed.data.pending_hold_hours);
    if (!Number.isInteger(n) || n < 1 || n > 720)
      return NextResponse.json({ error: 'Délai d\'expiration des demandes : entier entre 1 et 720 heures.' }, { status: 400 });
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
