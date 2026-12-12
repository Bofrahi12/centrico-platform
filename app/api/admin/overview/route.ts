import { NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { getFlags } from '@/lib/flags';
import { todayCasablanca } from '@/lib/booking';
import { getDb } from '@/lib/db';
import { dashboardStats, expirePendingReservations } from '@/lib/booking';
import { runNotificationSweep } from '@/lib/notify';

export async function GET() {
  let admin;
  try { admin = await requirePermission('overview:read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  // Reception sees operations, never revenue aggregates.
  const seeRevenue = hasPermission(admin.role, 'revenue:read');
  const db = getDb();
  await expirePendingReservations(db);       // on-read sweep (no cron)
  await runNotificationSweep(db);            // tomorrow arrival/departure alerts, deduped
  const count = async (sql: string, ...a: any[]) => ((await db.prepare(sql).get(...a)) as any).n as number;
  const today = todayCasablanca();
  const monthStart = today.slice(0, 8) + '01';
  const units = await count("SELECT COUNT(*) n FROM accommodation_units WHERE status='active'");
  const bookedNights = await count(
    `SELECT COALESCE(SUM(nights),0) n FROM reservations
     WHERE status IN ('CONFIRMED','CHECKED_IN','CHECKED_OUT','COMPLETED')
     AND check_in >= ? AND check_in < date(?, '+1 month')`, monthStart, monthStart);
  const daysInMonth = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7), 0)).getUTCDate();
  const stats = await dashboardStats(db, today);
  return NextResponse.json({
    totalReservations: await count('SELECT COUNT(*) n FROM reservations'),
    pending: await count("SELECT COUNT(*) n FROM reservations WHERE status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW')"),
    awaitingPayment: stats.awaitingPayment, noShow: stats.noShow,
    arrivalsToday: await db.prepare(
      `SELECT r.reference, r.check_in, r.check_out, r.status, u.name AS unit_name,
              g.full_name, g.phone
       FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
       JOIN guests g ON g.id=r.guest_id
       WHERE r.status IN ('CONFIRMED','CHECKED_IN') AND r.check_in = ?
       ORDER BY u.id`).all(today),
    departuresToday: await db.prepare(
      `SELECT r.reference, r.check_in, r.check_out, r.status, u.name AS unit_name,
              g.full_name, g.phone
       FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
       JOIN guests g ON g.id=r.guest_id
       WHERE r.status IN ('CONFIRMED','CHECKED_IN') AND r.check_out = ?
       ORDER BY u.id`).all(today),
    pendingRequests: await db.prepare(
      `SELECT r.reference, r.check_in, r.check_out, r.status, r.created_at,
              u.name AS unit_name, g.full_name
       FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
       JOIN guests g ON g.id=r.guest_id
       WHERE r.status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','AWAITING_PAYMENT')
       ORDER BY r.created_at LIMIT 20`).all(),
    occupancyTodayPercent: units ? Math.round(
      (await count(`SELECT COUNT(*) n FROM reservations
        WHERE status IN ('CONFIRMED','CHECKED_IN')
          AND check_in <= ? AND check_out > ?`, today, today) / units) * 100) : 0,
    flags: await getFlags(db),
    revenueVisible: seeRevenue,
    confirmed: await count("SELECT COUNT(*) n FROM reservations WHERE status='CONFIRMED'"),
    cancelled: await count("SELECT COUNT(*) n FROM reservations WHERE status='CANCELLED'"),
    expired: stats.cancellationStats.expired,
    checkedIn: stats.checkedIn, checkedOut: stats.checkedOut, completed: stats.completed,
    totalApartments: stats.totalApartments, activeApartments: stats.activeApartments,
    currentGuests: stats.currentGuests,
    monthlyRevenue: seeRevenue ? stats.monthlyRevenue : null,
    cancellationStats: stats.cancellationStats,
    occupancyPercentMonth: units ? Math.round((bookedNights / (units * daysInMonth)) * 100) : 0,
    recordedRevenueMad: seeRevenue ? await count(
      "SELECT COALESCE(SUM(amount_mad),0) n FROM payments WHERE kind IN ('payment','refund')") : null,
    upcomingArrivals: await db.prepare(
      `SELECT r.reference, r.check_in, u.name AS unit_name, g.full_name, g.phone
       FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id JOIN guests g ON g.id=r.guest_id
       WHERE r.status='CONFIRMED' AND r.check_in >= ? ORDER BY r.check_in LIMIT 10`).all(today),
    upcomingDepartures: await db.prepare(
      `SELECT r.reference, r.check_out, u.name AS unit_name, g.full_name
       FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id JOIN guests g ON g.id=r.guest_id
       WHERE r.status IN ('CONFIRMED','CHECKED_IN') AND r.check_out >= ? ORDER BY r.check_out LIMIT 10`).all(today),
    syncFailures: await count("SELECT COUNT(*) n FROM sync_logs WHERE status IN ('failed','conflict') AND created_at >= datetime('now','-7 days')"),
    unverifiedUnits: await count('SELECT COUNT(*) n FROM accommodation_units WHERE verified=0'),
    unreadNotifications: await count(
      "SELECT COUNT(*) n FROM notification_logs WHERE channel='admin_dashboard' AND read_at IS NULL"),
  });
}
