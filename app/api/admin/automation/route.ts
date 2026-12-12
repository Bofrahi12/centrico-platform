import { NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';
import { ensurePhase2Schema, runNotificationSweep } from '@/lib/notify';

/** Automation queue log: acknowledgments, consent-gated abandoned
 *  follow-ups (skipped jobs prove no-consent = no message), returning-
 *  guest promo suggestions. Contains phone_norm, so manager+ only. */
export async function GET() {
  try { await requirePermission('clients:read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const db = getDb();
  return NextResponse.json({
    jobs: await db.prepare(
      `SELECT j.*, r.reference FROM automation_jobs j
       LEFT JOIN reservations r ON r.id = j.reservation_id
       ORDER BY j.id DESC LIMIT 100`).all(),
    summary: await db.prepare(
      `SELECT job_type, status, COUNT(*) AS n FROM automation_jobs
       GROUP BY job_type, status ORDER BY job_type, status`).all(),
    note: 'Messages WhatsApp en file manuelle (lien wa.me, aucun envoi automatique — ' +
      'pas d’API WhatsApp Business). E-mails envoyés uniquement si SMTP configuré.',
  });
}

/** Run the automation/notification sweep now (also runs on admin reads
 *  and from the cron endpoint). */
export async function POST() {
  let admin; try { admin = await requirePermission('reservations:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const created = await runNotificationSweep();
  await audit(admin.email, 'automation_sweep', 'automation', '', String(created));
  return NextResponse.json({ ok: true, created });
}

