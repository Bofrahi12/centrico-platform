import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { getDb, audit } from '@/lib/db';
import { expirePendingReservations } from '@/lib/booking';
import { adminAlertEmail, adminWhatsAppNumber, ensurePhase2Schema, flushEmailQueue, runNotificationSweep, smtpConfig } from '@/lib/notify';

/** Admin notification center: pending count, unread alerts, recent events,
 *  sync failures, tomorrow arrivals/departures, honest email delivery state. */
export async function GET() {
  try { await requirePermission('notifications:read'); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const db = getDb();
  await expirePendingReservations(db);
  await runNotificationSweep(db);
  const count = async (sql: string, ...a: any[]) => ((await db.prepare(sql).get(...a)) as any).n as number;
  const tomorrow = new Date(Date.now() + 86400_000).toISOString().slice(0, 10);
  const smtp = await smtpConfig();
  const adminAlert = await adminAlertEmail(db);
  const adminWhatsApp = await adminWhatsAppNumber(db);
  return NextResponse.json({
    pendingCount: await count(
      "SELECT COUNT(*) n FROM reservations WHERE status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW')"),
    unreadCount: await count(
      "SELECT COUNT(*) n FROM notification_logs WHERE channel='admin_dashboard' AND read_at IS NULL"),
    alerts: await db.prepare(
      `SELECT n.*, r.reference FROM notification_logs n
       LEFT JOIN reservations r ON r.id = n.reservation_id
       WHERE n.channel='admin_dashboard' ORDER BY n.id DESC LIMIT 50`).all(),
    recent: await db.prepare(
      `SELECT n.*, r.reference FROM notification_logs n
       LEFT JOIN reservations r ON r.id = n.reservation_id
       ORDER BY n.id DESC LIMIT 100`).all(),
    syncFailures: await db.prepare(
      `SELECT s.*, u.name AS unit_name FROM sync_logs s
       LEFT JOIN accommodation_units u ON u.id = s.unit_id
       WHERE s.status IN ('failed','conflict') AND s.created_at >= datetime('now','-7 days')
       ORDER BY s.id DESC LIMIT 20`).all(),
    arrivalsTomorrow: await db.prepare(
      `SELECT r.reference, r.check_in, u.name AS unit_name, g.full_name, g.phone
       FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
       JOIN guests g ON g.id=r.guest_id
       WHERE r.status='CONFIRMED' AND r.check_in = ? ORDER BY r.check_in`).all(tomorrow),
    departuresTomorrow: await db.prepare(
      `SELECT r.reference, r.check_out, u.name AS unit_name, g.full_name
       FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
       JOIN guests g ON g.id=r.guest_id
       WHERE r.status IN ('CONFIRMED','CHECKED_IN') AND r.check_out = ? ORDER BY r.check_out`).all(tomorrow),
    // Manual-send queue: guest WhatsApp messages prepared by automation,
    // NOT sent (no WhatsApp Business API). Admin opens the wa.me link,
    // sends, then marks sent — the log then honestly says who did it.
    whatsappQueue: await db.prepare(
      `SELECT n.id, n.event, n.recipient, n.subject, n.body, n.created_at, r.reference
       FROM notification_logs n LEFT JOIN reservations r ON r.id = n.reservation_id
       WHERE n.channel='whatsapp' AND n.status='logged_only'
       ORDER BY n.id DESC LIMIT 50`).all(),
    email: {
      smtpConfigured: smtp.configured,
      // External admin alert state (address itself not echoed back).
      adminAlertConfigured: adminAlert.configured,
      adminAlertSource: adminAlert.source,
      // WhatsApp admin alert: manual wa.me queue only — no Business API
      // provider/credentials connected, so apiConnected is honestly false.
      adminWhatsAppConfigured: adminWhatsApp.configured,
      adminWhatsAppSource: adminWhatsApp.source,
      adminWhatsAppApiConnected: false,
      queued: await count("SELECT COUNT(*) n FROM notification_logs WHERE channel='email' AND status='queued'"),
      loggedOnly: await count("SELECT COUNT(*) n FROM notification_logs WHERE channel='email' AND status='logged_only'"),
      sent: await count("SELECT COUNT(*) n FROM notification_logs WHERE channel='email' AND status='sent'"),
      failed: await count("SELECT COUNT(*) n FROM notification_logs WHERE channel='email' AND status='failed'"),
    },
  });
}

const PatchBody = z.object({
  ids: z.array(z.number().int()).max(500).optional(),
  markAllRead: z.boolean().optional(),
  markManualSent: z.array(z.number().int()).max(100).optional(),
});
export async function PATCH(req: Request) {
  let admin; try { admin = await requirePermission('notifications:mark_read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const parsed = PatchBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const db = getDb();
  let changed = 0;
  if (parsed.data.markAllRead) {
    changed = Number((await db.prepare(
      "UPDATE notification_logs SET read_at = datetime('now') WHERE channel='admin_dashboard' AND read_at IS NULL"
    ).run()).changes);
  } else if (parsed.data.ids?.length) {
    const stmt = db.prepare(
      "UPDATE notification_logs SET read_at = datetime('now') WHERE id = ? AND read_at IS NULL");
    for (const id of parsed.data.ids) changed += Number((await stmt.run(id)).changes);
  }
  let manualSent = 0;
  if (parsed.data.markManualSent?.length &&
      !hasPermission(admin.role, 'notifications:manual_sent'))
    return NextResponse.json(
      { error: 'Marquer un envoi WhatsApp manuel est réservé au manager/propriétaire.' },
      { status: 401 });
  if (parsed.data.markManualSent?.length) {
    const stmt = db.prepare(
      `UPDATE notification_logs SET status='sent', detail=?
       WHERE id = ? AND channel='whatsapp' AND status='logged_only'`);
    for (const id of parsed.data.markManualSent)
      manualSent += Number((await stmt.run(
        `Envoyé manuellement via WhatsApp par ${admin.email} (lien wa.me).`, id)).changes);
    await audit(admin.email, 'whatsapp_manual_sent', 'notification', '', String(manualSent));
  }
  await audit(admin.email, 'notifications_mark_read', 'notification', '', String(changed));
  return NextResponse.json({ ok: true, markedRead: changed, manualSent });
}

/** Flush queued SMTP email (only sends when SMTP is really configured). */
export async function POST() {
  let admin; try { admin = await requirePermission('notifications:manual_sent'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const out = await flushEmailQueue();
  await audit(admin.email, 'email_flush', 'notification', '', JSON.stringify(out));
  return NextResponse.json(out);
}
