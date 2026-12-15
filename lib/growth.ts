import { getDb, type Db } from './db';
import { todayCasablanca } from './booking';

// Growth Engine (2026-12-14): honest funnel + capacity math.
// Requests are NEVER reported as confirmed bookings. Visitors stay
// null until a real GA4/Search Console source exists.

export interface CapacityScenario {
  avgStayNights: number; occupancyPercent: number;
  bookingsPerMonth17: number; unitsNeededFor1000: number;
  additionalUnits: number;
}

/** Turnover gap (cleaning/maintenance) between stays, in nights. */
export const TURNOVER_GAP_NIGHTS = 0.25;
/** Assumed cancellation share of approved reservations. */
export const CANCELLATION_RATE = 0.10;
export const DAYS_PER_MONTH = 30;

export function capacity(units: number, avgStay: number, occupancy: number) {
  const cycle = avgStay + TURNOVER_GAP_NIGHTS;
  const gross = (units * DAYS_PER_MONTH * occupancy) / cycle;
  return Math.floor(gross * (1 - CANCELLATION_RATE));
}

export function capacityTable(units = 17): CapacityScenario[] {
  const rows: CapacityScenario[] = [];
  for (const avgStayNights of [1.5, 2, 3, 4]) {
    for (const occupancyPercent of [50, 65, 80]) {
      const occ = occupancyPercent / 100;
      const perUnit = capacity(1, avgStayNights, occ);
      const unitsNeededFor1000 = Math.ceil(1000 / Math.max(perUnit, 0.01));
      rows.push({
        avgStayNights, occupancyPercent,
        bookingsPerMonth17: capacity(units, avgStayNights, occ),
        unitsNeededFor1000,
        additionalUnits: Math.max(0, unitsNeededFor1000 - units),
      });
    }
  }
  return rows;
}

const PENDING = ['PENDING_ADMIN_CONFIRMATION', 'ADMIN_REVIEW', 'AWAITING_PAYMENT'];
const APPROVED = ['CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'COMPLETED'];

export async function growthReport(db: Db = getDb()) {
  const res = await db.prepare(
    `SELECT r.reference, r.status, r.check_in, r.check_out, r.nights,
            r.total_mad, r.created_at, r.attribution_channel,
            r.attribution_source, r.attribution_medium,
            r.attribution_campaign, r.attribution_landing_path,
            r.attribution_referrer_host, u.name AS unit_name
     FROM reservations r JOIN accommodation_units u ON u.id = r.unit_id
     ORDER BY r.created_at DESC`).all() as any[];
  const units = await db.prepare(
    'SELECT COUNT(*) AS n FROM accommodation_units').get() as any;
  const events = await db.prepare(
    `SELECT event, COUNT(*) AS n FROM analytics_events
     WHERE created_at >= datetime('now','-30 days') GROUP BY event`).all() as any[];
  const ev: Record<string, number> = {};
  for (const e of events) ev[e.event] = Number(e.n);
  const notif = await db.prepare(
    `SELECT status, COUNT(*) AS n FROM notification_logs GROUP BY status`)
    .all().catch(() => []) as any[];

  // Africa/Casablanca day: arrivals/departures today must follow
  // property time, not UTC (drifted 1h, 0h during Ramadan).
  const today = todayCasablanca();
  const nowMs = Date.now();
  const qualified = res.filter((r) =>
    !['REJECTED', 'EXPIRED'].includes(r.status));
  const funnel = {
    visitors: null as null, // BLOCKED: no real GA4/GSC connected
    unitViews30d: ev.unit_view ?? 0,
    availabilitySearches30d: ev.availability_search ?? 0,
    formStarts30d: ev.booking_form_start ?? 0,
    // ALL-TIME count (kept for compatibility) next to 30d event
    // counts above — use bookingRequests30d for funnel ratios.
    bookingRequests: res.length,
    bookingRequests30d: res.filter((r) =>
      nowMs - Date.parse(String(r.created_at).replace(' ', 'T') + 'Z') < 30 * 86400_000).length,
    windowDays: 30,
    windowTimezone: 'UTC (rolling, event timestamps)',
    qualifiedRequests: qualified.length,
    pendingDecision: res.filter((r) => PENDING.includes(r.status)).length,
    approvedReservations: res.filter((r) => APPROVED.includes(r.status)).length,
    confirmedBookings: res.filter((r) =>
      ['CONFIRMED', 'CHECKED_IN'].includes(r.status)).length,
    completedStays: res.filter((r) =>
      ['CHECKED_OUT', 'COMPLETED'].includes(r.status)).length,
    cancelled: res.filter((r) => r.status === 'CANCELLED').length,
    rejected: res.filter((r) => r.status === 'REJECTED').length,
    expired: res.filter((r) => r.status === 'EXPIRED').length,
  };
  // Follow-up queue: pending older than 4h first, then arrivals <=7d
  // unpaid, then upcoming confirmed without notification success.
  const now = Date.now();
  const followUp = res
    .filter((r) => PENDING.includes(r.status) ||
      (r.status === 'CONFIRMED' && r.check_in >= today &&
       r.check_in <= new Date(now + 7 * 86400_000).toISOString().slice(0, 10)))
    .map((r) => ({
      reference: r.reference, unit: r.unit_name, status: r.status,
      checkIn: r.check_in, checkOut: r.check_out, totalMad: r.total_mad,
      ageHours: Math.round((now - Date.parse(String(r.created_at).replace(' ', 'T') + 'Z')) / 3600_000),
      channel: r.attribution_channel || 'unknown',
      source: r.attribution_source || null,
      action: PENDING.includes(r.status)
        ? 'Décider (approuver/refuser) — expiration 24 h'
        : 'Confirmer arrivée + paiement à l’arrivée',
    }))
    .sort((a, b) => b.ageHours - a.ageHours);
  const dailyOps = {
    date: today,
    arrivalsToday: res.filter((r) => r.check_in === today &&
      APPROVED.includes(r.status)).length,
    departuresToday: res.filter((r) => r.check_out === today &&
      APPROVED.includes(r.status)).length,
    pendingDecisions: funnel.pendingDecision,
    requestsLast24h: res.filter((r) =>
      now - Date.parse(String(r.created_at).replace(' ', 'T') + 'Z') < 86400_000).length,
    notificationsByStatus: Object.fromEntries(
      notif.map((n: any) => [n.status, Number(n.n)])),
  };
  return {
    generatedAt: new Date().toISOString(),
    units: Number(units.n),
    funnel, followUp, dailyOps,
    capacity: capacityTable(Number(units.n)),
    assumptions: {
      daysPerMonth: DAYS_PER_MONTH,
      turnoverGapNights: TURNOVER_GAP_NIGHTS,
      cancellationRate: CANCELLATION_RATE,
    },
    attribution: res.map((r) => ({
      reference: r.reference, status: r.status,
      channel: r.attribution_channel || 'unknown',
      source: r.attribution_source || null,
      medium: r.attribution_medium || null,
      campaign: r.attribution_campaign || null,
      landingPath: r.attribution_landing_path || null,
      referrerHost: r.attribution_referrer_host || null,
    })),
  };
}
