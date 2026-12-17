import { sanitizeAttribution } from './attribution';
import { randomBytes } from 'node:crypto';
import { getDb, getSetting, isRetryableDbError, tx, type Db } from './db';
import { ensurePhase2Schema, notify, notifyGuest, type NotificationEvent } from './notify';
import {
  cancellationFeeMad, depositPercent, getCancellationRules, getFlags, paymentHoldHours,
} from './flags';
import { priceAddons, validatePromo, promoDiscountMad, type PricedAddon } from './offers';
import {
  absoluteCheckoutUrl, checkoutGate, insertIntent,
  type PaymentIntentRow,
} from './payment-intents';
import { issueReceiptForPayment } from './receipts';
import { rateLimit } from './ratelimit';
import { guestLang, guestNotification } from './i18n/notifications';
import { guestUnitName, type Lang } from './i18n/index';
import { verifiedNightPrice } from './pricing-seasonal';

// ---- date helpers (stay dates are YYYY-MM-DD, checkout exclusive) ----
/** Strict calendar date: format AND real day (2027-02-31 is rejected —
 *  Date.parse alone silently rolls it over to Mar 3). */
export const isDate = (s: unknown): s is string => {
  if (typeof s !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
};

export const MAX_STAY_NIGHTS = 90;

/** Today in the property timezone (Africa/Casablanca), YYYY-MM-DD. */
export function todayCasablanca(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca' }).format(now);
}

export type StayDateErrorCode = 'INVALID_DATE' | 'PAST_CHECKIN' | 'INVALID_RANGE' | 'STAY_TOO_LONG';
export const STAY_DATE_MESSAGES: Record<StayDateErrorCode, Record<Lang, string>> = {
  INVALID_DATE: {
    fr: 'Dates invalides.', ar: 'تواريخ غير صالحة.', en: 'Invalid dates.',
    es: 'Fechas no válidas.' },
  PAST_CHECKIN: {
    fr: 'La date d’arrivée ne peut pas être dans le passé.',
    ar: 'لا يمكن أن يكون تاريخ الوصول في الماضي.',
    en: 'Check-in date cannot be in the past.',
    es: 'La fecha de llegada no puede estar en el pasado.' },
  INVALID_RANGE: {
    fr: 'La date de départ doit être après la date d’arrivée (1 nuit minimum).',
    ar: 'يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول (ليلة واحدة على الأقل).',
    en: 'Check-out must be after check-in (minimum 1 night).',
    es: 'La fecha de salida debe ser posterior a la fecha de llegada (1 noche mínimo).' },
  STAY_TOO_LONG: {
    fr: `Séjour trop long : ${MAX_STAY_NIGHTS} nuits maximum. Contactez-nous sur WhatsApp pour un long séjour.`,
    ar: `الإقامة طويلة جداً: ${MAX_STAY_NIGHTS} ليلة كحد أقصى. تواصلوا معنا عبر واتساب للإقامات الطويلة.`,
    en: `Stay too long: ${MAX_STAY_NIGHTS} nights maximum. Contact us on WhatsApp for a long stay.`,
    es: `Estancia demasiado larga: ${MAX_STAY_NIGHTS} noches máximo. Contáctenos por WhatsApp para una estancia larga.` },
};

/** Server-side stay-date validation shared by availability + booking.
 *  Returns null when valid, else a stable error code (routes map it to a
 *  localized 400). `today` is injectable for tests. */
export function validateStayDates(checkIn: unknown, checkOut: unknown,
  today: string = todayCasablanca()): StayDateErrorCode | null {
  if (!isDate(checkIn) || !isDate(checkOut)) return 'INVALID_DATE';
  if (checkIn < today) return 'PAST_CHECKIN';
  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1) return 'INVALID_RANGE';
  if (nights > MAX_STAY_NIGHTS) return 'STAY_TOO_LONG';
  return null;
}

/** Localized message for a stay-date error code (FR default). */
export function stayDateMessage(code: StayDateErrorCode, lang?: string | null): string {
  return STAY_DATE_MESSAGES[code][guestLang(lang)];
}

/** Throwing variant used inside booking creation (defense in depth: the
 *  public route validates first, admin creation goes through here too). */
export function assertStayDates(checkIn: string, checkOut: string): void {
  const code = validateStayDates(checkIn, checkOut);
  if (code) throw Object.assign(new Error(stayDateMessage(code)), { code });
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round((Date.parse(checkOut + 'T00:00:00Z') - Date.parse(checkIn + 'T00:00:00Z')) / 86400000);
}

export function eachNight(checkIn: string, checkOut: string): string[] {
  const out: string[] = [];
  const d = new Date(checkIn + 'T00:00:00Z');
  while (d.toISOString().slice(0, 10) < checkOut) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

// ---- Phase 2 status model -------------------------------------------------
// Display statuses: Pending / Approved / Rejected / Cancelled / Checked-in /
// Checked-out / Completed (+ Expired for auto-released pendings). Stored
// values keep the legacy names as aliases so existing data, the public
// pending page and Phase 1 tests are untouched:
//   Pending   = PENDING_ADMIN_CONFIRMATION | ADMIN_REVIEW (sub-state)
//   Approved  = CONFIRMED
//   Rejected  = REJECTED, Cancelled = CANCELLED, Expired = EXPIRED
//   Checked-in/out, Completed = CHECKED_IN / CHECKED_OUT / COMPLETED
export const STATUS_LABEL: Record<string, string> = {
  PENDING_ADMIN_CONFIRMATION: 'Pending', ADMIN_REVIEW: 'Pending (under review)',
  AWAITING_PAYMENT: 'Awaiting Payment',
  CONFIRMED: 'Approved', REJECTED: 'Rejected', CANCELLED: 'Cancelled',
  CHECKED_IN: 'Checked-in', CHECKED_OUT: 'Checked-out', COMPLETED: 'Completed',
  EXPIRED: 'Expired (auto-cancelled)', NO_SHOW: 'No-show',
};
// AWAITING_PAYMENT holds dates until its payment deadline, exactly like a
// pending hold, and expires the same way (dates freed, intent expired).
export const PENDING_STATUSES = ['PENDING_ADMIN_CONFIRMATION', 'ADMIN_REVIEW', 'AWAITING_PAYMENT'];
export const BLOCKING_STATUSES = ['CONFIRMED', 'CHECKED_IN']; // hard-block dates
export const TERMINAL_STATUSES = ['REJECTED', 'CANCELLED', 'COMPLETED', 'EXPIRED', 'NO_SHOW'];

/** Valid transitions, enforced server-side in decideReservation.
 *  AWAITING_PAYMENT is entered only via the flag-gated instant/deposit
 *  path or an explicit admin action; NO_SHOW only from CONFIRMED. */
export const VALID_TRANSITIONS: Record<string, string[]> = {
  PENDING_ADMIN_CONFIRMATION: ['ADMIN_REVIEW', 'AWAITING_PAYMENT', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'EXPIRED'],
  ADMIN_REVIEW: ['AWAITING_PAYMENT', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'EXPIRED'],
  AWAITING_PAYMENT: ['CONFIRMED', 'PENDING_ADMIN_CONFIRMATION', 'REJECTED', 'CANCELLED', 'EXPIRED'],
  CONFIRMED: ['CHECKED_IN', 'CANCELLED', 'NO_SHOW'],
  CHECKED_IN: ['CHECKED_OUT'],
  CHECKED_OUT: ['COMPLETED'],
  REJECTED: [], CANCELLED: [], COMPLETED: [], EXPIRED: [], NO_SHOW: [],
};
export const isValidTransition = (from: string, to: string) =>
  (VALID_TRANSITIONS[from] ?? []).includes(to);

/** Configurable pending hold (admin setting pending_hold_hours, default 24). */
export async function pendingHoldHours(db: Db = getDb()): Promise<number> {
  const n = Number(await getSetting('pending_hold_hours', '24', db));
  return Number.isFinite(n) && n >= 1 && n <= 720 ? Math.trunc(n) : 24;
}

/** Auto-release expired pendings. Mechanism: on-read sweep — called from
 *  availability search, booking creation, admin decisions and admin reads,
 *  so no cron is required; dates are freed the moment anyone looks. */
export async function expirePendingReservations(db: Db = getDb(), nowIso?: string): Promise<number> {
  await ensurePhase2Schema(db);
  const now = nowIso ?? new Date().toISOString();
  // Cheap probe first (P0 lane 1): this sweep runs on every booking /
  // availability / admin read, and the common case is "nothing stale".
  // One indexed lookup (idx_res_hold_expiry) instead of the 3-table join
  // below; the join only runs when there is actual work to do.
  const probe = await db.prepare(
    `SELECT 1 AS x FROM reservations
     WHERE status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','AWAITING_PAYMENT')
       AND hold_expires_at IS NOT NULL AND hold_expires_at <= ? LIMIT 1`).get(now) as any;
  if (!probe) return 0;
  const stale = await db.prepare(
    `SELECT r.id, r.reference, r.check_in, r.check_out, r.lang, u.name AS unit_name,
            g.email, g.phone, g.full_name
     FROM reservations r JOIN guests g ON g.id = r.guest_id
     JOIN accommodation_units u ON u.id = r.unit_id
     WHERE r.status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','AWAITING_PAYMENT')
       AND r.hold_expires_at IS NOT NULL AND r.hold_expires_at <= ?`).all(now) as any[];
  if (!stale.length) return 0;
  const holdHours = await pendingHoldHours(db);
  return tx(async (d) => {
    let n = 0;
    for (const r of stale) {
      const cur = await d.prepare('SELECT status FROM reservations WHERE id = ? FOR UPDATE').get(r.id) as any;
      if (!cur || !PENDING_STATUSES.includes(cur.status)) continue;
      await d.prepare(`UPDATE reservations SET status='EXPIRED', hold_expires_at=NULL,
                 cancelled_at=datetime('now'), updated_at=datetime('now') WHERE id=?`).run(r.id);
      await d.prepare(`UPDATE payment_intents SET status='expired', updated_at=datetime('now')
                 WHERE reservation_id=? AND status IN ('requires_payment','processing')`).run(r.id);
      await d.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,?,?,?,?)')
        .run(r.id, cur.status, 'EXPIRED', 'system',
          `Demande expirée sans confirmation (délai ${holdHours} h) — dates libérées.`);
      await notify(d, { reservationId: r.id, channel: 'admin_dashboard', recipient: 'admin',
        event: 'pending_expired', subject: `Demande expirée ${r.reference}`,
        body: `${r.full_name} — ${r.check_in} → ${r.check_out} : délai de confirmation dépassé, dates libérées.` });
      const expiredMsg = guestNotification(guestLang(r.lang), 'expired', {
        name: r.full_name, reference: r.reference, unit: guestUnitName(guestLang(r.lang), r.unit_name),
        checkIn: r.check_in, checkOut: r.check_out });
      // No e-mail -> WhatsApp manual queue (notifyGuest), never dropped.
      await notifyGuest(d, { reservationId: r.id, email: r.email, phone: r.phone,
        event: 'pending_expired', subject: expiredMsg.subject, body: expiredMsg.body,
        dedupeKey: `guest:${r.id}:expired` });
      n++;
    }
    return n;
  });
}

export interface UnitRow {
  id: number; property_id: number; slug: string; name: string; description: string;
  capacity: number; bedrooms: number | null; beds: number | null; bathrooms: number | null;
  size_m2: number | null; base_price_mad: number | null; price_verified: number;
  min_stay: number; cleaning_fee_mad: number; status: string; verified: number;
  ical_import_url: string | null; ical_booking_url?: string | null;
  ical_airbnb_url?: string | null; ical_export_token: string;
  booking_rating?: number | null; booking_reviews?: number | null;
  airbnb_rating?: number | null; airbnb_reviews?: number | null;
  floor?: number | null; has_terrace?: number | null;
  ratings_checked_at?: string | null;
  property_name?: string; property_slug?: string;
}

export async function listUnits(activeOnly = true): Promise<UnitRow[]> {
  return await getDb().prepare(
    `SELECT u.*, p.name AS property_name, p.slug AS property_slug
     FROM accommodation_units u JOIN properties p ON p.id = u.property_id
     ${activeOnly ? "WHERE u.status='active' AND p.status='active'" : ''}
     ORDER BY p.id, u.id`
  ).all() as unknown as UnitRow[];
}

export async function getUnitBySlug(slug: string): Promise<UnitRow | undefined> {
  return await getDb().prepare(
    `SELECT u.*, p.name AS property_name, p.slug AS property_slug
     FROM accommodation_units u JOIN properties p ON p.id = u.property_id WHERE u.slug = ?`
  ).get(slug) as unknown as UnitRow | undefined;
}

export type ConflictKind =
  'confirmed' | 'pending' | 'awaiting_payment' | 'block' | 'external';
export interface Conflict { kind: ConflictKind; message: string }

/** Conflicts for a unit/date range: confirmed reservations, blocks, external
 *  reservations, and unexpired pending holds. Optionally ignore one
 *  reservation (at approval). Date overlap is filtered IN SQL
 *  (check_in < checkOut AND check_out > checkIn, checkout-exclusive, same
 *  semantics as the old JS filter) so cost stays flat as history grows —
 *  backed by idx_res_unit_dates / idx_blocks_unit_dates /
 *  idx_extres_unit_dates. Structured kind lets approval distinguish soft
 *  pending holds from hard conflicts without matching message strings. */
export async function findConflictsDetailed(db: Db, unitId: number, checkIn: string,
  checkOut: string, ignoreReservationId?: number): Promise<Conflict[]> {
  const conflicts: Conflict[] = [];
  const res = await db.prepare(
    `SELECT id, reference, status, hold_expires_at FROM reservations
     WHERE unit_id = ? AND check_in < ? AND check_out > ?
       AND status IN ('CONFIRMED','CHECKED_IN','PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','AWAITING_PAYMENT')`
  ).all(unitId, checkOut, checkIn) as any[];
  const now = new Date().toISOString();
  for (const r of res) {
    if (ignoreReservationId && r.id === ignoreReservationId) continue;
    if (r.status === 'CONFIRMED')
      conflicts.push({ kind: 'confirmed', message: `Réservation confirmée ${r.reference}` });
    else if (r.status === 'CHECKED_IN')
      conflicts.push({ kind: 'confirmed', message: `Réservation confirmée ${r.reference} (client sur place)` });
    else if (r.hold_expires_at && r.hold_expires_at > now)
      conflicts.push(r.status === 'AWAITING_PAYMENT'
        ? { kind: 'awaiting_payment', message: `Demande en attente de paiement ${r.reference} (blocage temporaire)` }
        : { kind: 'pending', message: `Demande en attente ${r.reference} (blocage temporaire)` });
  }
  const blocks = await db.prepare(
    `SELECT start_date, end_date, reason FROM availability_blocks
     WHERE unit_id = ? AND start_date < ? AND end_date > ?`)
    .all(unitId, checkOut, checkIn) as any[];
  for (const b of blocks)
    conflicts.push({ kind: 'block', message: `Période bloquée (${b.reason}) ${b.start_date} → ${b.end_date}` });
  const ext = await db.prepare(
    `SELECT channel, check_in, check_out FROM external_reservations
     WHERE unit_id = ? AND check_in < ? AND check_out > ?`)
    .all(unitId, checkOut, checkIn) as any[];
  for (const e of ext)
    conflicts.push({ kind: 'external', message: `Réservation externe ${e.channel} ${e.check_in} → ${e.check_out}` });
  return conflicts;
}

export async function findConflicts(db: Db, unitId: number, checkIn: string, checkOut: string,
  ignoreReservationId?: number): Promise<string[]> {
  return (await findConflictsDetailed(db, unitId, checkIn, checkOut, ignoreReservationId))
    .map((c) => c.message);
}

export interface PriceQuote {
  nights: number; totalMad: number | null; priceVerified: boolean;
  breakdown: { date: string; priceMad: number | null; label: string }[];
  minStay: number; cleaningFeeMad: number;
}

export async function quotePrice(db: Db, unit: UnitRow, checkIn: string, checkOut: string): Promise<PriceQuote> {
  const seasons = await db.prepare('SELECT * FROM seasonal_prices WHERE unit_id = ? ORDER BY start_date')
    .all(unit.id) as any[];
  let minStay = unit.min_stay;
  const breakdown = eachNight(checkIn, checkOut).map((date) => {
    const season = seasons.find((x) => date >= x.start_date && date <= x.end_date);
    if (season?.min_stay) minStay = Math.max(minStay, season.min_stay);
    const v = verifiedNightPrice(unit.slug, date);
    return { date, priceMad: v.priceMad, label: v.label };
  });
  const allPriced = breakdown.every((b) => b.priceMad != null);
  const totalMad = allPriced
    ? breakdown.reduce((s, b) => s + (b.priceMad as number), 0) + unit.cleaning_fee_mad
    : null;
  return { nights: breakdown.length, totalMad, priceVerified: allPriced,
    breakdown, minStay, cleaningFeeMad: unit.cleaning_fee_mad };
}

export interface AvailabilityResult {
  unit: UnitRow; available: boolean; conflicts: string[]; quote: PriceQuote;
  coverPhoto?: string | null;
}

let lastExpireSweepMs = 0;
export async function searchAvailability(checkIn: string, checkOut: string, guests: number,
  propertySlug?: string, unitSlug?: string): Promise<AvailabilityResult[]> {
  assertStayDates(checkIn, checkOut);
  const db = getDb();
  // Phase 8 (2026-12-16): measured 8.6-12.2 s prod / 14.9-26.7 s staging.
  // Root cause: SEQUENTIAL remote-DB round-trips (photos -> expire probe
  // -> listUnits -> 4 parallel queries), each round-trip costing seconds
  // on the hosted Postgres link. Fix: ONE parallel batch. The expire
  // sweep is throttled + non-blocking here because conflict logic below
  // already ignores holds whose hold_expires_at has passed, so display
  // accuracy never depended on the sweep; booking creation and admin
  // decisions still sweep synchronously before any write, so no stale
  // availability can be booked (no caching of availability anywhere).
  const nowMs = Date.now();
  if (nowMs - lastExpireSweepMs > 60_000) {
    lastExpireSweepMs = nowMs;
    void expirePendingReservations(db).catch(() => {});
  }
  // ONE round-trip (Phase 8 measured: parallel batch still 10-12 s warm
  // on staging — every hosted-DB query costs seconds, so query COUNT is
  // the bottleneck). Single UNION ALL: units + conflicts + seasons +
  // cover photo, tagged by kind, all values text-cast for PG/SQLite
  // parity. Semantics identical to findConflictsDetailed/quotePrice.
  //
  // Phase 24 (2026-12-17) payload trim, still ONE fresh query and never
  // cached: the guests/property/unit scope is pushed into SQL (it was
  // JS post-filtering, so a single-unit quote refresh still returned
  // every unit's rows), seasons are date-filtered to those overlapping
  // the stay nights [checkIn, checkOut), and photos return only each
  // unit's cover (min sort_order) instead of all 147 photo rows. Local
  // isolated-DB stress (5,100 synthetic season rows): median 23.8 ms
  // before, because every season row crossed the wire on every call;
  // on the remote hosted DB that payload is the growth risk, not the
  // 17-unit math. The JS filter below stays as a semantic guard.
  const scopeSql: string[] = ['u2.capacity >= ?'];
  const scopeParams: unknown[] = [guests];
  if (propertySlug) { scopeSql.push('p2.slug = ?'); scopeParams.push(propertySlug); }
  if (unitSlug) { scopeSql.push('u2.slug = ?'); scopeParams.push(unitSlug); }
  const ACTIVE = `SELECT u2.id FROM accommodation_units u2
    JOIN properties p2 ON p2.id = u2.property_id
    WHERE u2.status='active' AND p2.status='active'
      AND ${scopeSql.join(' AND ')}`;
  const unitScopeSql = scopeSql.map((s) =>
    s.replace('u2.', 'u.').replace('p2.', 'p.')).join(' AND ');
  const rows = await db.prepare(
    `SELECT 'unit' AS kind, u.id AS unit_id, u.slug AS a, u.name AS b,
       p.name AS c, p.slug AS d, CAST(u.capacity AS TEXT) AS e,
       CAST(u.verified AS TEXT) AS f, CAST(u.min_stay AS TEXT) AS g,
       CAST(u.cleaning_fee_mad AS TEXT) AS h
     FROM accommodation_units u JOIN properties p ON p.id = u.property_id
     WHERE u.status='active' AND p.status='active' AND ${unitScopeSql}
     UNION ALL
     SELECT 'res', unit_id, reference, status, hold_expires_at, NULL, NULL, NULL, NULL, NULL
     FROM reservations WHERE unit_id IN (${ACTIVE})
       AND check_in < ? AND check_out > ?
       AND status IN ('CONFIRMED','CHECKED_IN','PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','AWAITING_PAYMENT')
     UNION ALL
     SELECT 'block', unit_id, start_date, end_date, reason, NULL, NULL, NULL, NULL, NULL
     FROM availability_blocks WHERE unit_id IN (${ACTIVE})
       AND start_date < ? AND end_date > ?
     UNION ALL
     SELECT 'ext', unit_id, channel, check_in, check_out, NULL, NULL, NULL, NULL, NULL
     FROM external_reservations WHERE unit_id IN (${ACTIVE})
       AND check_in < ? AND check_out > ?
     UNION ALL
     SELECT 'season', unit_id, start_date, end_date,
       CAST(min_stay AS TEXT), NULL, NULL, NULL, NULL, NULL
     FROM seasonal_prices WHERE unit_id IN (${ACTIVE})
       AND start_date < ? AND end_date >= ?
     UNION ALL
     SELECT 'photo', unit_id, url, CAST(sort_order AS TEXT),
       NULL, NULL, NULL, NULL, NULL, NULL
     FROM (SELECT unit_id, url, sort_order,
             ROW_NUMBER() OVER (PARTITION BY unit_id
                                ORDER BY sort_order, id) AS rn
           FROM unit_photos WHERE unit_id IN (${ACTIVE})) cover
     WHERE rn = 1`
  ).all(
    ...scopeParams,
    ...scopeParams, checkOut, checkIn,
    ...scopeParams, checkOut, checkIn,
    ...scopeParams, checkOut, checkIn,
    ...scopeParams, checkOut, checkIn,
    ...scopeParams,
  ) as any[];
  const allUnits: UnitRow[] = [];
  const resRows: any[] = [], blockRows: any[] = [], extRows: any[] = [],
    seasonRows: any[] = [], photoByUnit = new Map<number, { url: string; sort: number }>();
  for (const r of rows) {
    if (r.kind === 'unit') allUnits.push({
      id: r.unit_id, slug: r.a, name: r.b, property_name: r.c,
      property_slug: r.d, capacity: Number(r.e), verified: Number(r.f),
      min_stay: Number(r.g), cleaning_fee_mad: Number(r.h),
    } as UnitRow);
    else if (r.kind === 'res') resRows.push({ unit_id: r.unit_id,
      reference: r.a, status: r.b, hold_expires_at: r.c });
    else if (r.kind === 'block') blockRows.push({ unit_id: r.unit_id,
      start_date: r.a, end_date: r.b, reason: r.c });
    else if (r.kind === 'ext') extRows.push({ unit_id: r.unit_id,
      channel: r.a, check_in: r.b, check_out: r.c });
    else if (r.kind === 'season') seasonRows.push({ unit_id: r.unit_id,
      start_date: r.a, end_date: r.b,
      min_stay: r.c == null ? null : Number(r.c) });
    else if (r.kind === 'photo') {
      const cur = photoByUnit.get(r.unit_id);
      if (!cur || Number(r.b) < cur.sort)
        photoByUnit.set(r.unit_id, { url: r.a, sort: Number(r.b) });
    }
  }
  allUnits.sort((x, y) => x.id - y.id);
  const units = allUnits.filter((u) => u.capacity >= guests &&
    (!propertySlug || u.property_slug === propertySlug) &&
    (!unitSlug || u.slug === unitSlug));
  if (!units.length) return [];
  const byUnit = <T extends { unit_id: number }>(rows: T[]) => {
    const m = new Map<number, T[]>();
    for (const r of rows) { const a = m.get(r.unit_id) ?? []; a.push(r); m.set(r.unit_id, a); }
    return m;
  };
  const resBy = byUnit(resRows), blockBy = byUnit(blockRows),
    extBy = byUnit(extRows), seasonBy = byUnit(seasonRows);
  const now = new Date().toISOString();
  const nights = eachNight(checkIn, checkOut);
  return units.map((unit) => {
    const conflicts: string[] = [];
    for (const r of resBy.get(unit.id) ?? []) {
      if (r.status === 'CONFIRMED')
        conflicts.push(`Réservation confirmée ${r.reference}`);
      else if (r.status === 'CHECKED_IN')
        conflicts.push(`Réservation confirmée ${r.reference} (client sur place)`);
      else if (r.hold_expires_at && r.hold_expires_at > now)
        conflicts.push(r.status === 'AWAITING_PAYMENT'
          ? `Demande en attente de paiement ${r.reference} (blocage temporaire)`
          : `Demande en attente ${r.reference} (blocage temporaire)`);
    }
    for (const b of blockBy.get(unit.id) ?? [])
      conflicts.push(`Période bloquée (${b.reason}) ${b.start_date} → ${b.end_date}`);
    for (const e of extBy.get(unit.id) ?? [])
      conflicts.push(`Réservation externe ${e.channel} ${e.check_in} → ${e.check_out}`);
    const seasons = seasonBy.get(unit.id) ?? [];
    let minStay = unit.min_stay;
    const breakdown = nights.map((date) => {
      const season = seasons.find((x) => date >= x.start_date && date <= x.end_date);
      if (season?.min_stay) minStay = Math.max(minStay, season.min_stay);
      const v = verifiedNightPrice(unit.slug, date);
      return { date, priceMad: v.priceMad, label: v.label };
    });
    const allPriced = breakdown.every((b) => b.priceMad != null);
    const quote: PriceQuote = {
      nights: breakdown.length,
      totalMad: allPriced
        ? breakdown.reduce((s, b) => s + (b.priceMad as number), 0) + unit.cleaning_fee_mad
        : null,
      priceVerified: allPriced,
      breakdown, minStay, cleaningFeeMad: unit.cleaning_fee_mad,
    };
    if (quote.nights < quote.minStay)
      conflicts.push(`Séjour minimum : ${quote.minStay} nuit(s)`);
    return { unit, available: conflicts.length === 0, conflicts, quote,
      coverPhoto: photoByUnit.get(unit.id)?.url ?? null };
  });
}

/** Booking reference = bearer token for the public confirmation page:
 *  8 random bytes (64 bits, CTR-<16 hex>) — the old 24-bit form was
 *  enumerable. Existing shorter references keep working (lookup by value). */
export const REFERENCE_RE = /^CTR-[0-9A-F]{16}$/;

/** Parse a guest-supplied booking reference (confirmation page / lookup):
 *  current 16-hex form, plus the legacy 6-hex form still present on old
 *  reservations. Returns the normalized reference or null. (Senior audit
 *  lane A 2026-12-13: the confirmation view matched ONLY the legacy
 *  6-hex form, so every current reference rendered the no-reference
 *  state and the guest never saw their booking summary.) */
export function parseBookingReference(ref: string | null | undefined): string | null {
  if (!ref) return null;
  const normalized = ref.trim().toUpperCase();
  return /^CTR-(?:[0-9A-F]{16}|[0-9A-F]{6})$/.test(normalized) ? normalized : null;
}
/** HTTP mapping for booking-domain errors (P0 lane 1). Known client
 *  errors keep their status; transient DB contention that survived the
 *  tx() retries — and any unexpected error — maps to 503 so the public
 *  route always answers clean JSON (never a raw SQL message as 400,
 *  never a hung/dropped connection). `retryable` tells the route to
 *  send Retry-After. */
export function bookingErrorHttp(e: unknown): { status: number; retryable: boolean } {
  const code = (e as { code?: string } | null)?.code;
  switch (code) {
    case 'UNAVAILABLE': case 'CONFLICT': case 'CAPACITY': case 'MIN_STAY':
      return { status: 409, retryable: false };
    case 'UNIT_NOT_FOUND': case 'NOT_FOUND':
      return { status: 404, retryable: false };
    case 'INVALID_DATE': case 'PAST_CHECKIN': case 'INVALID_RANGE':
    case 'STAY_TOO_LONG': case 'PROMO_INVALID': case 'PROMO_EXPIRED':
    case 'PROMO_NOT_STARTED': case 'PROMO_MIN_NIGHTS': case 'PROMO_EXHAUSTED':
    case 'ADDON_INVALID': case 'INVALID_TRANSITION':
      return { status: 400, retryable: false };
    case 'RATE_LIMITED':
      return { status: 429, retryable: true };
    default:
      return { status: 503, retryable: isRetryableDbError(e) };
  }
}

async function newReference(db: Db): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const ref = 'CTR-' + randomBytes(8).toString('hex').toUpperCase();
    if (!await db.prepare('SELECT 1 FROM reservations WHERE reference = ?').get(ref)) return ref;
  }
  throw new Error('reference generation failed');
}

export interface BookingRequestInput {
  unitSlug: string; checkIn: string; checkOut: string; adults: number; children: number;
  fullName: string; phone: string; email?: string; specialRequests?: string;
  source?: 'website' | 'whatsapp' | 'walk_in';
  /** Guest ticked the privacy/conditions consent box (website form). */
  consent?: boolean;
  /** Explicit marketing opt-in (separate from booking consent). */
  marketingConsent?: boolean;
  /** Promo code (validated server-side; discounts only a priced quote). */
  promoCode?: string;
  /** Add-on services by id (priced server-side from addon_services). */
  addons?: { id: number; quantity?: number }[];
  /** First-touch acquisition attribution (sanitized server-side). */
  attribution?: unknown;
  /** Booking language (fr/ar/en/es) — persisted, drives guest messages. */
  lang?: Lang;
}

export interface ExtendedQuote extends PriceQuote {
  subtotalMad: number | null; discountMad: number; promoCode: string | null;
  addons: PricedAddon[]; addonsTotalMad: number;
}

/** Instant-booking channel-freshness rule: when iCal URLs are configured
 *  for the unit, the last sync per configured channel must be recent
 *  (<24 h) and not failed — instant-confirming against a stale external
 *  calendar is how double-bookings happen. No URLs configured = the
 *  admin's flag decision stands (channels simply not connected). */
export async function instantSyncFresh(db: Db, unit: UnitRow): Promise<boolean> {
  const channels: string[] = [];
  if (unit.ical_booking_url) channels.push('booking_com');
  if (unit.ical_airbnb_url) channels.push('airbnb');
  if (!channels.length && unit.ical_import_url) channels.push('other');
  for (const channel of channels) {
    const last = await db.prepare(
      `SELECT status, created_at FROM sync_logs
       WHERE unit_id = ? AND channel = ? ORDER BY id DESC LIMIT 1`)
      .get(unit.id, channel) as any;
    if (!last || last.status === 'failed') return false;
    const ageMs = Date.now() - Date.parse(String(last.created_at).replace(' ', 'T') + 'Z');
    if (!Number.isFinite(ageMs) || ageMs > 24 * 3600_000) return false;
  }
  return true;
}

export const CONSENT_POLICY_VERSION = '2026-12-12';

/** Digit-normalized phone for duplicate detection: strips formatting,
 *  00 international prefix and Moroccan trunk 0 so +212 6 60…,
 *  00212660… and 0660… compare equal. */
export function normalizePhone(phone: string): string {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('212') && d.length === 12) return d;
  if (d.startsWith('0') && d.length === 10) return '212' + d.slice(1);
  return d;
}

/** Public confirmation lookup by reference ONLY (audit P1: the
 *  confirmation page must never trust URL params for unit/dates/total).
 *  Returns display-safe fields, no guest PII. Null = unknown reference. */
export async function getPublicReservationByReference(
  reference: string, opts: { ip?: string } = {},
) {
  // Enumeration defence in depth (the 64-bit reference is the main control):
  // API callers pass the client IP and get a per-IP lookup budget.
  if (opts.ip && !rateLimit('confirmation:' + opts.ip, 30, 60_000))
    throw Object.assign(new Error('Trop de demandes, réessayez plus tard'),
      { code: 'RATE_LIMITED', status: 429 });
  const db = getDb();
  const r = await db.prepare(
    `SELECT r.reference, r.status, r.check_in, r.check_out, r.adults,
            r.children, r.nights, r.total_mad, r.booking_mode, r.payment_status,
            r.deposit_due_mad, r.hold_expires_at, r.alternative_offer_note,
            u.slug AS unit_slug, u.name AS unit_name,
            p.slug AS property_slug, p.name AS property_name,
            au.slug AS alternative_unit_slug, au.name AS alternative_unit_name
     FROM reservations r
     JOIN accommodation_units u ON u.id = r.unit_id
     JOIN properties p ON p.id = u.property_id
     LEFT JOIN accommodation_units au ON au.id = r.alternative_unit_id
     WHERE r.reference = ?`).get(reference) as any;
  if (!r) return null;
  // Checkout continuation (hard gate): only while AWAITING_PAYMENT and
  // only the latest open intent with a real checkout URL. The 64-bit
  // reference is the bearer credential, same as the rest of this record.
  let paymentCheckout: {
    purpose: string; amountMad: number; currency: string; provider: string;
    isMock: boolean; checkoutUrl: string; expiresAt: string | null;
  } | null = null;
  if (r.status === 'AWAITING_PAYMENT') {
    const intent = await db.prepare(
      `SELECT i.purpose, i.amount_mad, i.currency, i.provider,
              i.checkout_url, i.expires_at
       FROM payment_intents i JOIN reservations rr ON rr.id = i.reservation_id
       WHERE rr.reference = ? AND i.status IN ('requires_payment','processing')
         AND i.checkout_url IS NOT NULL AND i.checkout_url <> ''
       ORDER BY i.id DESC LIMIT 1`).get(reference) as any;
    if (intent) paymentCheckout = {
      purpose: intent.purpose, amountMad: intent.amount_mad,
      currency: intent.currency, provider: intent.provider,
      isMock: intent.provider === 'mock',
      checkoutUrl: intent.checkout_url, expiresAt: intent.expires_at ?? null,
    };
  }
  return {
    reference: r.reference as string,
    status: r.status as string,
    checkIn: r.check_in as string,
    checkOut: r.check_out as string,
    guests: Number(r.adults || 0) + Number(r.children || 0),
    nights: r.nights as number,
    totalMad: (r.total_mad ?? null) as number | null,
    unitSlug: r.unit_slug as string,
    unitName: r.unit_name as string,
    propertySlug: r.property_slug as string,
    propertyName: r.property_name as string,
    bookingMode: (r.booking_mode ?? 'request') as string,
    paymentStatus: (r.payment_status ?? 'unpaid') as string,
    depositDueMad: (r.deposit_due_mad ?? null) as number | null,
    holdExpiresAt: (r.hold_expires_at ?? null) as string | null,
    paymentCheckout,
    alternativeOffer: r.alternative_unit_slug ? {
      unitSlug: r.alternative_unit_slug as string,
      unitName: r.alternative_unit_name as string,
      note: (r.alternative_offer_note ?? '') as string,
    } : null,
  };
}

/** Localized awaiting-payment guest message, always carrying the
 *  checkout link + amount (a guest in AWAITING_PAYMENT without the
 *  link is stranded — hard gate, P1-tech 2026-12-15). */
export function awaitingPaymentMessage(
  lang: Lang, reference: string, checkIn: string, checkOut: string,
  amountMad: number, checkoutUrl: string | null,
): { subject: string; body: string } {
  const link = absoluteCheckoutUrl(checkoutUrl);
  const all: Record<Lang, { subject: string; body: string }> = {
    fr: { subject: `Paiement en attente — ${reference}`,
      body: `Votre demande ${reference} (${checkIn} → ${checkOut}) est réservée temporairement. Finalisez le paiement de ${amountMad} Dirham marocain (MAD) avant l’expiration du délai pour confirmer : ${link}` },
    en: { subject: `Payment pending — ${reference}`,
      body: `Your request ${reference} (${checkIn} → ${checkOut}) is held temporarily. Complete the payment of ${amountMad} Moroccan Dirham (MAD) before the deadline to confirm: ${link}` },
    ar: { subject: `الدفع في الانتظار — ${reference}`,
      body: `طلبكم ${reference} (${checkIn} ← ${checkOut}) محجوز مؤقتًا. أكملوا دفع ${amountMad} درهم مغربي قبل انتهاء الأجل للتأكيد: ${link}` },
    es: { subject: `Pago en espera — ${reference}`,
      body: `Su solicitud ${reference} (${checkIn} → ${checkOut}) está reservada temporalmente. Complete el pago de ${amountMad} Dírham marroquí (MAD) antes de que venza el plazo para confirmar: ${link}` },
  };
  return all[lang];
}

/** Creates a booking request.
 *
 *  DEFAULT (all flags OFF — the live behaviour): PENDING_ADMIN_CONFIRMATION,
 *  admin approves manually, payment at arrival. Exactly as before.
 *
 *  INSTANT (only when instant_booking_enabled is ON *and* availability is
 *  verified inside the transaction *and* the price is verified
 *  (priceVerified + priced total) *and* stay rules pass (capacity,
 *  min-stay, channel-sync freshness) *and* payment is satisfied):
 *    - no online payment/deposit required  -> CONFIRMED immediately;
 *    - deposit/full online payment required -> AWAITING_PAYMENT + payment
 *      intent; the webhook confirms on success (lib/payments.ts), expiry
 *      frees the dates. If no provider is usable, falls back to manual
 *      PENDING rather than confirming an unpaid instant booking.
 *  Availability is always rechecked inside the transaction under the
 *  unit-row lock, so instant and manual paths share double-booking
 *  protection. Duplicate guard: same phone+unit+dates live -> existing. */
export async function createBookingRequest(input: BookingRequestInput) {
  assertStayDates(input.checkIn, input.checkOut);
  await ensurePhase2Schema();
  await expirePendingReservations();
  return tx(async (db) => {
    // Lock the unit row first: concurrent booking/approval/iCal-sync for this
    // unit serialize here, so the conflict check below cannot race an insert
    // (Postgres FOR UPDATE; SQLite is serialized by the facade queue).
    const unit = await db.prepare('SELECT * FROM accommodation_units WHERE slug = ? AND status = ? FOR UPDATE')
      .get(input.unitSlug, 'active') as unknown as UnitRow | undefined;
    if (!unit) throw Object.assign(new Error('Appartement introuvable'), { code: 'UNIT_NOT_FOUND' });
    const guests = input.adults + input.children;
    if (guests > unit.capacity)
      throw Object.assign(new Error(`Capacité maximale : ${unit.capacity} voyageurs`),
        { code: 'CAPACITY', capacity: unit.capacity });
    const baseQuote = await quotePrice(db, unit, input.checkIn, input.checkOut);
    if (baseQuote.nights < baseQuote.minStay)
      throw Object.assign(new Error(`Séjour minimum : ${baseQuote.minStay} nuit(s)`),
        { code: 'MIN_STAY', minStay: baseQuote.minStay });

    // Duplicate guard: same guest (phone compared digit-normalized, so
    // +212 6… / 06… / 00212… match) + unit + dates in a live status.
    // Returns the EXISTING record's real status/total, never a hardcoded
    // PENDING (audit 2026-12-12).
    const candidates = await db.prepare(
      `SELECT r.reference, r.status, r.nights, r.total_mad, r.booking_mode, g.phone
       FROM reservations r JOIN guests g ON g.id = r.guest_id
       WHERE r.unit_id = ? AND r.check_in = ? AND r.check_out = ?
       AND r.status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','AWAITING_PAYMENT','CONFIRMED','CHECKED_IN')`
    ).all(unit.id, input.checkIn, input.checkOut) as any[];
    const dup = candidates.find((c) => normalizePhone(c.phone) === normalizePhone(input.phone));
    if (dup) return {
      reference: dup.reference, duplicate: true, status: dup.status,
      bookingMode: dup.booking_mode ?? 'request',
      quote: { ...baseQuote, nights: dup.nights ?? baseQuote.nights,
        totalMad: dup.total_mad ?? baseQuote.totalMad,
        subtotalMad: baseQuote.totalMad, discountMad: 0, promoCode: null,
        addons: [] as PricedAddon[], addonsTotalMad: 0 } as ExtendedQuote,
      paymentIntent: null as PaymentIntentRow | null,
    };

    const conflicts = await findConflicts(db, unit.id, input.checkIn, input.checkOut);
    if (conflicts.length)
      throw Object.assign(new Error('Dates non disponibles : ' + conflicts.join(' ; ')), { code: 'UNAVAILABLE', conflicts });

    // Promo + add-ons (server-priced; snapshot persisted below).
    const today = todayCasablanca();
    const promo = input.promoCode
      ? await validatePromo(db, input.promoCode, baseQuote.nights, today) : null;
    const discountMad = promo ? promoDiscountMad(promo, baseQuote.totalMad) : 0;
    const pricedAddons = input.addons?.length
      ? await priceAddons(db, input.addons, baseQuote.nights, guests)
      : { items: [] as PricedAddon[], totalMad: 0 };
    const totalMad = baseQuote.totalMad == null ? null
      : Math.max(0, baseQuote.totalMad - discountMad + pricedAddons.totalMad);
    const quote: ExtendedQuote = {
      ...baseQuote, totalMad, subtotalMad: baseQuote.totalMad,
      discountMad, promoCode: promo?.code ?? null,
      addons: pricedAddons.items, addonsTotalMad: pricedAddons.totalMad,
    };

    // --- Hybrid decision (flags OFF => manual pending, exactly as today) ---
    const flags = await getFlags(db);
    const rules = await getCancellationRules(db);
    let status: string = 'PENDING_ADMIN_CONFIRMATION';
    let bookingMode: 'request' | 'instant' = 'request';
    let depositDueMad: number | null = null;
    let paymentPurpose: 'deposit' | 'full' | null = null;
    let paymentAmountMad = 0;
    const pricedAndVerified = quote.priceVerified && totalMad != null && totalMad > 0;
    if (flags.instant_booking_enabled && pricedAndVerified &&
        await instantSyncFresh(db, unit)) {
      if (flags.deposit_enabled || flags.online_payment_enabled) {
        // Hard checkout gate: AWAITING_PAYMENT only with a ready
        // checkout (usable provider + adapter producing a URL).
        const gate = await checkoutGate(db, flags);
        if (gate.ready && gate.usable) {
          paymentPurpose = flags.deposit_enabled ? 'deposit' : 'full';
          paymentAmountMad = paymentPurpose === 'deposit'
            ? Math.max(1, Math.ceil((totalMad as number) * (await depositPercent(db)) / 100))
            : (totalMad as number);
          depositDueMad = paymentPurpose === 'deposit' ? paymentAmountMad : null;
          status = 'AWAITING_PAYMENT';
          bookingMode = 'instant';
        }
        // No usable provider: fall through to manual pending (never
        // instant-confirm a booking whose required payment cannot be taken).
      } else {
        status = 'CONFIRMED'; // payment satisfied by pay-on-arrival terms
        bookingMode = 'instant';
      }
    }

    const guest = await db.prepare('INSERT INTO guests(full_name, phone, email) VALUES(?,?,?)')
      .run(input.fullName, input.phone, input.email || null);
    const reference = await newReference(db);
    const holdHours = status === 'AWAITING_PAYMENT'
      ? await paymentHoldHours(db) : await pendingHoldHours(db);
    const holdExpires = status === 'CONFIRMED' ? null
      : new Date(Date.now() + holdHours * 3600_000).toISOString();
    const attribution = sanitizeAttribution(input.attribution);
    const snapshot = {
      capturedAt: new Date().toISOString(), nights: quote.nights,
      breakdown: quote.breakdown, cleaningFeeMad: quote.cleaningFeeMad,
      subtotalMad: quote.subtotalMad, discountMad, promoCode: quote.promoCode,
      addons: pricedAddons.items, addonsTotalMad: pricedAddons.totalMad,
      totalMad, priceVerified: quote.priceVerified, bookingMode,
      depositDueMad, cancellationRules: rules,
    };
    const res = await db.prepare(
      `INSERT INTO reservations(reference, unit_id, guest_id, check_in, check_out, adults, children,
        nights, total_mad, status, source, special_requests, hold_expires_at, consent_at, consent_version,
        marketing_consent, booking_mode, quote_snapshot_json, promo_code, discount_mad,
        addons_total_mad, deposit_due_mad,
        attribution_channel, attribution_source, attribution_medium, attribution_campaign,
        attribution_landing_path, attribution_referrer_host, lang)
       VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).run(reference, unit.id, Number(guest.lastInsertRowid), input.checkIn, input.checkOut,
      input.adults, input.children, quote.nights, totalMad, status,
      input.source || 'website', input.specialRequests || '', holdExpires,
      input.consent ? new Date().toISOString() : null,
      input.consent ? CONSENT_POLICY_VERSION : null,
      input.marketingConsent ? 1 : 0, bookingMode, JSON.stringify(snapshot),
      quote.promoCode, discountMad, pricedAddons.totalMad, depositDueMad,
      attribution.channel, attribution.source, attribution.medium, attribution.campaign,
      attribution.landingPath, attribution.referrerHost, guestLang(input.lang));
    const reservationId = Number(res.lastInsertRowid);
    if (promo)
      await db.prepare('UPDATE promo_codes SET used_count = used_count + 1 WHERE id = ?').run(promo.id);
    for (const item of pricedAddons.items)
      await db.prepare(
        `INSERT INTO reservation_addons(reservation_id, addon_id, quantity, unit_price_mad, total_mad)
         VALUES(?,?,?,?,?)`)
        .run(reservationId, item.addonId, item.quantity, item.unitPriceMad, item.totalMad);
    if (input.marketingConsent) {
      const phoneNorm = normalizePhone(input.phone);
      await db.prepare(
        `INSERT INTO crm_profiles(phone_norm, display_name, email, language,
           marketing_consent, marketing_consent_at, marketing_consent_source, updated_by)
         VALUES(?,?,?,?,1,datetime('now'),'booking_form','system')
         ON CONFLICT(phone_norm) DO UPDATE SET marketing_consent=1,
           marketing_consent_at=datetime('now'),
           marketing_consent_source='booking_form', language=excluded.language`)
        .run(phoneNorm, input.fullName, input.email || '', guestLang(input.lang));
    }
    await db.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,NULL,?,?,?)')
      .run(reservationId, status, bookingMode === 'instant' ? 'system:instant' : 'customer',
        bookingMode === 'instant'
          ? (status === 'CONFIRMED'
              ? 'Confirmation immédiate (règles instant satisfaites, paiement à l’arrivée)'
              : 'Confirmation immédiate en attente de paiement en ligne')
          : 'Demande reçue via ' + (input.source || 'website'));
    // Payment at arrival: recorded as due, NEVER paid on request/confirmation.
    // Due marker only (kind='due'): not money received, excluded from balances.
    await db.prepare("INSERT INTO payments(reservation_id, amount_mad, kind, method, status) VALUES(?,?,'due','cash_at_arrival','due_at_arrival')")
      .run(reservationId, totalMad ?? 0);

    let paymentIntent: PaymentIntentRow | null = null;
    if (status === 'AWAITING_PAYMENT' && paymentPurpose) {
      const gate = await checkoutGate(db, flags);
      paymentIntent = await insertIntent(db, {
        reservationId, provider: gate.usable as string,
        purpose: paymentPurpose, amountMad: paymentAmountMad,
        actor: 'system:instant',
        idempotencyKey: `instant:${reference}:${paymentPurpose}`,
      });
      if (!paymentIntent.checkout_url)
        throw Object.assign(
          new Error('Checkout indisponible : réservation non créée plutôt que bloquée sans lien de paiement.'),
          { code: 'CHECKOUT_NOT_READY' });
    }

    const isWhatsapp = (input.source || 'website') === 'whatsapp';
    await notify(db, { reservationId, channel: 'admin_dashboard', recipient: 'admin',
      event: isWhatsapp ? 'whatsapp_inquiry_registered' : 'new_request',
      subject: status === 'CONFIRMED' ? `Réservation instantanée confirmée ${reference}`
        : status === 'AWAITING_PAYMENT' ? `Réservation instantanée en attente de paiement ${reference}`
        : isWhatsapp ? `Demande WhatsApp enregistrée ${reference}` : `Nouvelle demande ${reference}`,
      body: `${input.fullName} — ${unit.name} — ${input.checkIn} → ${input.checkOut} (${quote.nights} nuits, ${guests} voyageurs) — ${input.phone}` });
    {
      const lang = guestLang(input.lang);
      const vars = { name: input.fullName, reference, unit: guestUnitName(lang, unit.name),
        checkIn: input.checkIn, checkOut: input.checkOut };
      const msg = status === 'CONFIRMED' ? guestNotification(lang, 'confirmation', vars)
        : status === 'AWAITING_PAYMENT'
          ? awaitingPaymentMessage(lang, reference, input.checkIn, input.checkOut,
              paymentAmountMad, paymentIntent?.checkout_url ?? null)
        : guestNotification(lang, 'acknowledgment', vars);
      // E-mail if given, else WhatsApp manual queue (notifyGuest).
      // Pending dedupe matches the automation acknowledgment sweep
      // (ack:<id>:wa) so the guest is never queued twice.
      await notifyGuest(db, { reservationId, email: input.email, phone: input.phone,
        event: status === 'CONFIRMED' ? 'approved'
          : status === 'AWAITING_PAYMENT' ? 'awaiting_payment' : 'new_request',
        subject: msg.subject, body: msg.body,
        dedupeKey: status === 'PENDING_ADMIN_CONFIRMATION'
          ? `ack:${reservationId}` : `guest:${reservationId}:${status.toLowerCase()}` });
    }
    return { reference, duplicate: false, status, bookingMode, quote, holdExpires, paymentIntent };
  });
}

export type AdminDecision =
  'approve' | 'reject' | 'cancel' | 'review' | 'check_in' | 'check_out' | 'complete'
  | 'no_show' | 'awaiting_payment' | 'back_to_pending';

const DECISION_TARGET: Record<AdminDecision, string> = {
  approve: 'CONFIRMED', reject: 'REJECTED', cancel: 'CANCELLED', review: 'ADMIN_REVIEW',
  check_in: 'CHECKED_IN', check_out: 'CHECKED_OUT', complete: 'COMPLETED',
  no_show: 'NO_SHOW', awaiting_payment: 'AWAITING_PAYMENT',
  back_to_pending: 'PENDING_ADMIN_CONFIRMATION',
};
const DECISION_EVENT: Partial<Record<AdminDecision, NotificationEvent>> = {
  approve: 'approved', reject: 'rejected', cancel: 'cancelled',
  check_in: 'checked_in', check_out: 'checked_out', complete: 'completed',
  no_show: 'no_show', awaiting_payment: 'awaiting_payment',
};

export async function decideReservation(reference: string, decision: AdminDecision, actor: string, note = '') {
  await ensurePhase2Schema();
  await expirePendingReservations(); // an expired pending can no longer be approved
  return tx(async (db) => {
    const first = await db.prepare(
      'SELECT id, unit_id FROM reservations WHERE reference = ?').get(reference) as any;
    if (!first) throw Object.assign(new Error('Réservation introuvable'), { code: 'NOT_FOUND' });
    // Serialize against concurrent booking creation / approval for this
    // unit (unit lock first, same order as createBookingRequest), then
    // RE-READ the reservation under its row lock: on Postgres the status
    // seen before the lock wait may be stale (a concurrent decision may
    // have committed meanwhile), and validating the transition against
    // a stale status would let approve+reject both succeed.
    await db.prepare('SELECT id FROM accommodation_units WHERE id = ? FOR UPDATE').get(first.unit_id);
    const r = await db.prepare(
      `SELECT r.*, u.name AS unit_name, g.full_name, g.phone, g.email
       FROM reservations r JOIN accommodation_units u ON u.id = r.unit_id
       JOIN guests g ON g.id = r.guest_id WHERE r.id = ? FOR UPDATE OF r`).get(first.id) as any;
    if (!r) throw Object.assign(new Error('Réservation introuvable'), { code: 'NOT_FOUND' });
    const target = DECISION_TARGET[decision];
    if (!isValidTransition(r.status, target))
      throw Object.assign(
        new Error(`Transition invalide : ${STATUS_LABEL[r.status] ?? r.status} → ${STATUS_LABEL[target] ?? target}`),
        { code: 'INVALID_TRANSITION', from: r.status, to: target });
    // Hard checkout gate (admin path): "Attente paiement" must create
    // a real checkout intent for the guest, never just flip the status
    // and strand them. Requires a payment flag ON, a ready checkout
    // and a priced total; otherwise the reservation is untouched.
    let awaitingIntent: PaymentIntentRow | null = null;
    if (decision === 'awaiting_payment') {
      const flags = await getFlags(db);
      if (!flags.deposit_enabled && !flags.online_payment_enabled)
        throw Object.assign(new Error(
          'Attente de paiement refusée (gate checkout) : activez d’abord ' +
          'l’acompte ou le paiement en ligne (propriétaire, Paramètres).'),
          { code: 'CHECKOUT_NOT_READY' });
      const gate = await checkoutGate(db, flags);
      if (!gate.ready || !gate.usable)
        throw Object.assign(new Error(
          `Attente de paiement refusée (gate checkout) : ${gate.reason}`),
          { code: 'CHECKOUT_NOT_READY' });
      if (r.total_mad == null || r.total_mad <= 0)
        throw Object.assign(new Error(
          'Attente de paiement refusée : total non défini, impossible de ' +
          'calculer le montant du checkout.'),
          { code: 'PRICE_UNVERIFIED' });
      const purpose = flags.deposit_enabled ? 'deposit' as const : 'full' as const;
      const amountMad = purpose === 'deposit'
        ? Math.max(1, Math.ceil(r.total_mad * (await depositPercent(db)) / 100))
        : r.total_mad;
      const open = await db.prepare(
        `SELECT * FROM payment_intents WHERE reservation_id = ?
           AND status IN ('requires_payment','processing')
           AND checkout_url IS NOT NULL AND checkout_url <> ''
         ORDER BY id DESC LIMIT 1`).get(r.id) as PaymentIntentRow | undefined;
      awaitingIntent = open ?? await insertIntent(db, {
        reservationId: r.id, provider: gate.usable, purpose, amountMad,
        actor, idempotencyKey: `manual-awaiting:${reference}:${purpose}:${Date.now()}`,
      });
      if (!awaitingIntent.checkout_url)
        throw Object.assign(new Error(
          'Attente de paiement refusée (gate checkout) : aucun lien de ' +
          'paiement produit par le prestataire.'),
          { code: 'CHECKOUT_NOT_READY' });
      if (purpose === 'deposit' && r.deposit_due_mad == null)
        await db.prepare('UPDATE reservations SET deposit_due_mad = ? WHERE id = ?')
          .run(awaitingIntent.amount_mad, r.id);
    }
    if (decision === 'approve') {
      // Recheck inside transaction, ignoring self: prevents double-booking at approval.
      // Soft pending-request holds of others do not block an approval;
      // AWAITING_PAYMENT holds do (a guest is actively paying for them).
      const conflicts = (await findConflictsDetailed(db, r.unit_id, r.check_in, r.check_out, r.id))
        .filter((c) => c.kind !== 'pending')
        .map((c) => c.message);
      if (conflicts.length)
        throw Object.assign(new Error('Conflit de disponibilité : ' + conflicts.join(' ; ')), { code: 'CONFLICT', conflicts });
    }
    // Cancellation / no-show fee from the CONFIGURED rules only (0 while
    // management has not set a policy). Recorded in history; collecting it
    // is a separate payment record — never auto-charged.
    let feeMad = 0;
    if (decision === 'cancel' || decision === 'no_show') {
      const rules = await getCancellationRules(db);
      const nights = Math.max(1, Math.round(
        (Date.parse(r.check_out + 'T00:00:00Z') -
         Date.parse(r.check_in + 'T00:00:00Z')) / 86400_000));
      feeMad = cancellationFeeMad(rules, r.total_mad, r.check_in,
        todayCasablanca(), decision === 'no_show' ? 'no_show' : 'cancel',
        nights);
    }
    const stampCol = { CHECKED_IN: 'checked_in_at', CHECKED_OUT: 'checked_out_at',
      COMPLETED: 'completed_at', CANCELLED: 'cancelled_at', NO_SHOW: 'no_show_at' }[target as string];
    // Entering AWAITING_PAYMENT starts a payment deadline; moving to
    // ADMIN_REVIEW / back to pending PRESERVES the existing hold (audit
    // 2026-12-15: clearing it made the request never expire and stop
    // blocking dates); terminal/confirmed transitions clear it.
    const holdExpires = target === 'AWAITING_PAYMENT'
      ? new Date(Date.now() + (await paymentHoldHours(db)) * 3600_000).toISOString()
      : (target === 'ADMIN_REVIEW' || target === 'PENDING_ADMIN_CONFIRMATION')
        ? (r.hold_expires_at ?? new Date(Date.now() + 24 * 3600_000).toISOString())
        : null;
    await db.prepare(`UPDATE reservations SET status = ?, hold_expires_at = ?,
                ${stampCol ? `${stampCol} = datetime('now'),` : ''} updated_at = datetime('now')
                WHERE id = ?`).run(target, holdExpires, r.id);
    if (target === 'CANCELLED' || target === 'REJECTED' || target === 'NO_SHOW')
      await db.prepare(`UPDATE payment_intents SET status='cancelled', updated_at=datetime('now')
                  WHERE reservation_id=? AND status IN ('requires_payment','processing')`).run(r.id);
    const historyNote = [note, feeMad > 0
      ? `Frais ${decision === 'no_show' ? 'no-show' : 'd’annulation'} selon règles configurées : ${feeMad} MAD (à encaisser séparément).`
      : ''].filter(Boolean).join(' — ');
    await db.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,?,?,?,?)')
      .run(r.id, r.status, target, actor, historyNote);
    // NOTE: approval / check-in NEVER touch payment_status (payment at arrival).
    const event = DECISION_EVENT[decision];
    if (event) await notify(db, { reservationId: r.id, channel: 'admin_dashboard', recipient: 'admin',
      event, subject: `${STATUS_LABEL[target]} — ${reference}`,
      body: `${r.full_name} — ${r.unit_name} — ${r.check_in} → ${r.check_out}${note ? ' — ' + note : ''}` });
    if (decision === 'approve' || decision === 'reject' || decision === 'cancel') {
      const msg = guestNotification(guestLang(r.lang),
        decision === 'approve' ? 'confirmation' : 'rejection',
        { name: r.full_name, reference, unit: guestUnitName(guestLang(r.lang), r.unit_name),
          checkIn: r.check_in, checkOut: r.check_out });
      // No e-mail -> WhatsApp manual queue (notifyGuest), never dropped.
      await notifyGuest(db, { reservationId: r.id, email: r.email, phone: r.phone,
        event: decision === 'approve' ? 'approved'
          : decision === 'reject' ? 'rejected' : 'cancelled',
        subject: msg.subject, body: msg.body,
        dedupeKey: `guest:${r.id}:${decision}` });
    }
    if (decision === 'awaiting_payment' && awaitingIntent) {
      const msg = awaitingPaymentMessage(guestLang(r.lang), reference,
        r.check_in, r.check_out, awaitingIntent.amount_mad,
        awaitingIntent.checkout_url);
      await notifyGuest(db, { reservationId: r.id, email: r.email, phone: r.phone,
        event: 'awaiting_payment', subject: msg.subject, body: msg.body,
        dedupeKey: `guest:${r.id}:awaiting_payment:${awaitingIntent.id}` });
    }
    return { reference, from: r.status, to: target, cancellationFeeMad: feeMad,
      paymentIntent: awaitingIntent };
  });
}

/** Alternative-unit offer (admin flow): when the requested unit cannot be
 *  honoured, admin offers another unit for the same dates. The offer is
 *  recorded on the reservation; it does NOT move the booking. Acceptance
 *  (admin-recorded, after guest agreement by WhatsApp/email) re-checks
 *  conflicts on the alternative unit under both unit locks and moves it. */
export async function offerAlternativeUnit(
  reference: string, alternativeUnitSlug: string, note: string, actor: string,
) {
  await ensurePhase2Schema();
  return tx(async (db) => {
    const r = await db.prepare('SELECT * FROM reservations WHERE reference = ? FOR UPDATE')
      .get(reference) as any;
    if (!r) throw Object.assign(new Error('Réservation introuvable'), { code: 'NOT_FOUND' });
    if (TERMINAL_STATUSES.includes(r.status))
      throw Object.assign(new Error('Réservation terminée : offre impossible.'),
        { code: 'INVALID_TRANSITION' });
    const alt = await db.prepare(
      "SELECT * FROM accommodation_units WHERE slug = ? AND status = 'active' FOR UPDATE")
      .get(alternativeUnitSlug) as any;
    if (!alt) throw Object.assign(new Error('Appartement alternatif introuvable'),
      { code: 'UNIT_NOT_FOUND' });
    if (alt.id === r.unit_id)
      throw Object.assign(new Error('L’alternative est l’appartement déjà demandé.'),
        { code: 'SAME_UNIT' });
    if (r.adults + r.children > alt.capacity)
      throw Object.assign(new Error(`Capacité maximale de l’alternative : ${alt.capacity} voyageurs`),
        { code: 'CAPACITY', capacity: alt.capacity });
    const conflicts = await findConflicts(db, alt.id, r.check_in, r.check_out);
    if (conflicts.length)
      throw Object.assign(new Error('Alternative non disponible : ' + conflicts.join(' ; ')),
        { code: 'UNAVAILABLE', conflicts });
    await db.prepare(`UPDATE reservations SET alternative_unit_id = ?,
                alternative_offer_note = ?, alternative_offered_at = datetime('now'),
                alternative_offered_by = ?, updated_at = datetime('now') WHERE id = ?`)
      .run(alt.id, note || '', actor, r.id);
    await db.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,?,?,?,?)')
      .run(r.id, r.status, r.status, actor,
        `Alternative proposée : ${alt.name}${note ? ' — ' + note : ''}`);
    await notify(db, { reservationId: r.id, channel: 'admin_dashboard', recipient: 'admin',
      event: 'alternative_offered', subject: `Alternative proposée — ${reference}`,
      body: `${alt.name} proposé pour ${r.check_in} → ${r.check_out}. En attente d’accord du client.` });
    return { reference, alternativeUnitSlug: alt.slug, alternativeUnitName: alt.name };
  });
}

export async function acceptAlternativeUnit(reference: string, actor: string) {
  await ensurePhase2Schema();
  return tx(async (db) => {
    const r = await db.prepare('SELECT * FROM reservations WHERE reference = ? FOR UPDATE')
      .get(reference) as any;
    if (!r) throw Object.assign(new Error('Réservation introuvable'), { code: 'NOT_FOUND' });
    if (!r.alternative_unit_id)
      throw Object.assign(new Error('Aucune alternative proposée pour cette réservation.'),
        { code: 'NO_ALTERNATIVE' });
    if (TERMINAL_STATUSES.includes(r.status))
      throw Object.assign(new Error('Réservation terminée.'), { code: 'INVALID_TRANSITION' });
    // Lock both units in id order (deadlock-safe), then re-check conflicts.
    const [first, second] = [r.unit_id, r.alternative_unit_id].sort((a, b) => a - b);
    await db.prepare('SELECT id FROM accommodation_units WHERE id = ? FOR UPDATE').get(first);
    await db.prepare('SELECT id FROM accommodation_units WHERE id = ? FOR UPDATE').get(second);
    const alt = await db.prepare('SELECT * FROM accommodation_units WHERE id = ?')
      .get(r.alternative_unit_id) as any;
    const conflicts = await findConflicts(db, alt.id, r.check_in, r.check_out, r.id);
    if (conflicts.length)
      throw Object.assign(new Error('Alternative devenue indisponible : ' + conflicts.join(' ; ')),
        { code: 'UNAVAILABLE', conflicts });
    await db.prepare(`UPDATE reservations SET unit_id = ?, alternative_unit_id = NULL,
                alternative_offer_note = '', updated_at = datetime('now') WHERE id = ?`)
      .run(alt.id, r.id);
    await db.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,?,?,?,?)')
      .run(r.id, r.status, r.status, actor,
        `Alternative acceptée par le client : déplacée vers ${alt.name} (prix à reconfirmer par l’administration si différent).`);
    return { reference, unitSlug: alt.slug, unitName: alt.name };
  });
}

// ---- payments -------------------------------------------------------------
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'other';
export interface PaymentSummary {
  totalMad: number | null; paidNetMad: number; refundedMad: number;
  balanceDueMad: number | null; paymentStatus: string;
  onlinePaidMad: number; depositDueMad: number | null;
}

export function derivePaymentStatus(
  totalMad: number | null, paidNetMad: number, refundedMad: number,
  opts: { onlinePaidMad?: number; depositDueMad?: number | null } = {},
): string {
  if (paidNetMad <= 0 && refundedMad > 0) return 'refunded';
  if (totalMad != null && totalMad > 0 && paidNetMad >= totalMad)
    return (opts.onlinePaidMad ?? 0) > 0 ? 'paid_online' : 'paid_at_arrival';
  if (opts.depositDueMad != null && opts.depositDueMad > 0 && paidNetMad >= opts.depositDueMad)
    return 'deposit_paid';
  if (paidNetMad > 0) return 'partially_paid';
  return 'unpaid';
}

export async function paymentSummary(db: Db, reservationId: number): Promise<PaymentSummary> {
  await ensurePhase2Schema(db);
  const r = await db.prepare(
    'SELECT total_mad, payment_status, deposit_due_mad FROM reservations WHERE id = ?')
    .get(reservationId) as any;
  const agg = await db.prepare(
    `SELECT COALESCE(SUM(amount_mad),0) AS net,
            COALESCE(SUM(CASE WHEN kind='refund' THEN -amount_mad ELSE 0 END),0) AS refunded,
            COALESCE(SUM(CASE WHEN method='online' THEN amount_mad ELSE 0 END),0) AS online_net
     FROM payments WHERE reservation_id = ? AND kind IN ('payment','refund')`)
    .get(reservationId) as any;
  const totalMad = r?.total_mad ?? null;
  return {
    totalMad, paidNetMad: agg.net, refundedMad: agg.refunded,
    balanceDueMad: totalMad == null ? null : totalMad - agg.net,
    paymentStatus: r?.payment_status ?? 'unpaid',
    onlinePaidMad: agg.online_net, depositDueMad: r?.deposit_due_mad ?? null,
  };
}

/** Record money actually received (kind='payment') or returned
 *  (kind='refund', stored negative). Recomputes + stores payment_status. */
export async function recordPayment(reference: string, input: {
  kind: 'payment' | 'refund'; amountMad: number; method: PaymentMethod;
  date?: string; note?: string;
}, actor: string): Promise<PaymentSummary & { reference: string; receiptNumber: string | null }> {
  await ensurePhase2Schema();
  if (!Number.isInteger(input.amountMad) || input.amountMad <= 0)
    throw Object.assign(new Error('Montant invalide (entier > 0)'), { code: 'INVALID_AMOUNT' });
  if (!['cash', 'card', 'transfer', 'other'].includes(input.method))
    throw Object.assign(new Error('Méthode invalide'), { code: 'INVALID_METHOD' });
  const date = input.date && isDate(input.date) ? input.date : new Date().toISOString().slice(0, 10);
  return tx(async (db) => {
    const r = await db.prepare('SELECT * FROM reservations WHERE reference = ? FOR UPDATE').get(reference) as any;
    if (!r) throw Object.assign(new Error('Réservation introuvable'), { code: 'NOT_FOUND' });
    if (input.kind === 'payment' && ['REJECTED', 'CANCELLED', 'EXPIRED'].includes(r.status))
      throw Object.assign(new Error('Paiement impossible sur une réservation refusée/annulée/expirée'),
        { code: 'INVALID_TRANSITION' });
    const before = await paymentSummary(db, r.id);
    if (input.kind === 'refund' && input.amountMad > before.paidNetMad)
      throw Object.assign(new Error(
        `Remboursement supérieur au montant net reçu (${before.paidNetMad} MAD)`),
        { code: 'REFUND_EXCEEDS_PAID' });
    const signed = input.kind === 'refund' ? -input.amountMad : input.amountMad;
    const inserted = await db.prepare(`INSERT INTO payments(reservation_id, amount_mad, kind, method, status,
                recorded_by, note, payment_date, paid_at)
                VALUES(?,?,?,?,?,?,?,?,datetime('now'))`)
      .run(r.id, signed, input.kind, input.method,
        input.kind === 'refund' ? 'refunded' : 'paid', actor, input.note ?? '', date);
    const receipt = await issueReceiptForPayment(db, Number(inserted.lastInsertRowid), actor);
    const after = await paymentSummary(db, r.id);
    const status = derivePaymentStatus(after.totalMad, after.paidNetMad, after.refundedMad,
      { onlinePaidMad: after.onlinePaidMad, depositDueMad: after.depositDueMad });
    await db.prepare("UPDATE reservations SET payment_status = ?, updated_at = datetime('now') WHERE id = ?")
      .run(status, r.id);
    // Audit trail: money movements appear in the status-history timeline too
    // (from = to = current status), not only in the payments ledger.
    await db.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,?,?,?,?)')
      .run(r.id, r.status, r.status, actor,
        `${input.kind === 'refund' ? 'Remboursement' : 'Paiement reçu'} : ${input.amountMad} MAD (${input.method})` +
        `${input.note ? ' — ' + input.note : ''} · statut paiement : ${status}`);
    return { reference, ...after, paymentStatus: status, receiptNumber: receipt?.receipt_number ?? null };
  });
}

/** Recompute stored payment_status after an admin edits total_mad. */
export async function refreshPaymentStatus(db: Db, reservationId: number): Promise<string> {
  const s = await paymentSummary(db, reservationId);
  const status = derivePaymentStatus(s.totalMad, s.paidNetMad, s.refundedMad,
    { onlinePaidMad: s.onlinePaidMad, depositDueMad: s.depositDueMad });
  await db.prepare('UPDATE reservations SET payment_status = ? WHERE id = ?').run(status, reservationId);
  return status;
}

// ---- dashboard aggregates ---------------------------------------------------
export async function dashboardStats(db: Db = getDb(), today?: string) {
  await ensurePhase2Schema(db);
  await expirePendingReservations(db);
  const day = today ?? todayCasablanca();
  const month = day.slice(0, 7);
  const prevDate = new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 2, 1));
  const prevMonth = prevDate.toISOString().slice(0, 7);
  const count = async (sql: string, ...a: any[]) =>
    ((await db.prepare(sql).get(...a)) as any).n as number;
  const revenueFor = (m: string) => count(
    `SELECT COALESCE(SUM(amount_mad),0) n FROM payments
     WHERE kind IN ('payment','refund')
       AND substr(COALESCE(payment_date, paid_at, created_at),1,7) = ?`, m);
  const byMonth: { month: string; revenueMad: number; cancellations: number; approvals: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1 - i, 1));
    const m = d.toISOString().slice(0, 7);
    byMonth.push({
      month: m, revenueMad: await revenueFor(m),
      cancellations: await count(`SELECT COUNT(*) n FROM reservation_status_history
        WHERE to_status='CANCELLED' AND substr(created_at,1,7)=?`, m),
      approvals: await count(`SELECT COUNT(*) n FROM reservation_status_history
        WHERE to_status='CONFIRMED' AND substr(created_at,1,7)=?`, m),
    });
  }
  const cancelled = await count("SELECT COUNT(*) n FROM reservations WHERE status='CANCELLED'");
  const decided = await count(`SELECT COUNT(*) n FROM reservations
    WHERE status IN ('CONFIRMED','CHECKED_IN','CHECKED_OUT','COMPLETED','CANCELLED')`);
  const currentGuests = await db.prepare(
    `SELECT r.reference, r.check_in, r.check_out, r.checked_in_at, u.name AS unit_name,
            g.full_name, g.phone
     FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
     JOIN guests g ON g.id=r.guest_id
     WHERE r.status='CHECKED_IN' ORDER BY r.check_out`).all() as any[];
  return {
    totalApartments: await count('SELECT COUNT(*) n FROM accommodation_units'),
    activeApartments: await count("SELECT COUNT(*) n FROM accommodation_units WHERE status='active'"),
    currentGuests: { count: currentGuests.length, list: currentGuests },
    monthlyRevenue: {
      currentMonth: month, currentMad: await revenueFor(month),
      previousMonth: prevMonth, previousMad: await revenueFor(prevMonth), byMonth,
    },
    cancellationStats: {
      cancelled, expired: await count("SELECT COUNT(*) n FROM reservations WHERE status='EXPIRED'"),
      // Rate = cancelled / (approved-ever incl. cancelled); expired pendings excluded.
      ratePercent: decided ? Math.round((cancelled / decided) * 1000) / 10 : 0,
      byMonth: byMonth.map(({ month: m, cancellations, approvals }) => ({
        month: m, cancellations, approvals,
        ratePercent: cancellations + approvals
          ? Math.round((cancellations / (cancellations + approvals)) * 1000) / 10 : 0,
      })),
    },
    awaitingPayment: await count("SELECT COUNT(*) n FROM reservations WHERE status='AWAITING_PAYMENT'"),
    noShow: await count("SELECT COUNT(*) n FROM reservations WHERE status='NO_SHOW'"),
    checkedIn: currentGuests.length,
    checkedOut: await count("SELECT COUNT(*) n FROM reservations WHERE status='CHECKED_OUT'"),
    completed: await count("SELECT COUNT(*) n FROM reservations WHERE status='COMPLETED'"),
  };
}

/** Full admin history for one reservation (status + payments + notifications).
 *  Admin-only: contains internal_notes — never serve from a public route. */
export async function reservationDetail(reference: string) {
  const db = getDb();
  await ensurePhase2Schema(db);
  const r = await db.prepare(
    `SELECT r.*, u.name AS unit_name, u.slug AS unit_slug, p.name AS property_name,
            g.full_name, g.phone, g.email, au.name AS alternative_unit_name
     FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
     JOIN properties p ON p.id=u.property_id JOIN guests g ON g.id=r.guest_id
     LEFT JOIN accommodation_units au ON au.id=r.alternative_unit_id
     WHERE r.reference = ?`).get(reference) as any;
  if (!r) return null;
  return {
    reservation: { ...r, status_label: STATUS_LABEL[r.status] ?? r.status },
    payment: await paymentSummary(db, r.id),
    history: await db.prepare(
      'SELECT * FROM reservation_status_history WHERE reservation_id=? ORDER BY id').all(r.id),
    payments: await db.prepare(
      'SELECT * FROM payments WHERE reservation_id=? ORDER BY id').all(r.id),
    notifications: await db.prepare(
      'SELECT * FROM notification_logs WHERE reservation_id=? ORDER BY id').all(r.id),
    paymentIntents: await db.prepare(
      'SELECT * FROM payment_intents WHERE reservation_id=? ORDER BY id').all(r.id),
    receipts: await db.prepare(
      'SELECT * FROM receipts WHERE reservation_id=? ORDER BY id').all(r.id),
    addons: await db.prepare(
      `SELECT ra.*, a.name, a.slug FROM reservation_addons ra
       JOIN addon_services a ON a.id = ra.addon_id
       WHERE ra.reservation_id=? ORDER BY ra.id`).all(r.id),
    quoteSnapshot: (() => { try { return JSON.parse(r.quote_snapshot_json || 'null'); }
      catch { return null; } })(),
  };
}

// ---- apartment photo uploads (stored in DB, served via /api/photos/[id]) ---
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PHOTO_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export function validatePhotoUpload(mimeType: string, base64: string):
  { ok: true; bytes: Buffer } | { ok: false; error: string } {
  if (!(PHOTO_MIMES as readonly string[]).includes(mimeType))
    return { ok: false, error: `Type non autorisé (${mimeType || 'inconnu'}) — JPEG, PNG ou WebP uniquement.` };
  let bytes: Buffer;
  try { bytes = Buffer.from(base64, 'base64'); } catch { return { ok: false, error: 'Données image invalides.' }; }
  if (!bytes.length) return { ok: false, error: 'Fichier vide.' };
  if (bytes.length > PHOTO_MAX_BYTES)
    return { ok: false, error: `Photo trop lourde (${Math.round(bytes.length / 1024)} Ko, max 5 Mo).` };
  const magicOk =
    (mimeType === 'image/jpeg' && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) ||
    (mimeType === 'image/png' && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
    (mimeType === 'image/webp' && bytes.subarray(0, 4).toString() === 'RIFF' &&
      bytes.subarray(8, 12).toString() === 'WEBP');
  if (!magicOk) return { ok: false, error: 'Le contenu du fichier ne correspond pas au type déclaré.' };
  return { ok: true, bytes };
}

export async function addUnitPhoto(unitId: number, mimeType: string, base64: string, alt = '') {
  const db = getDb();
  await ensurePhase2Schema(db);
  const v = validatePhotoUpload(mimeType, base64);
  if (!v.ok) throw Object.assign(new Error(v.error), { code: 'INVALID_PHOTO' });
  return tx(async (d) => {
    const unit = await d.prepare('SELECT id, name FROM accommodation_units WHERE id=? FOR UPDATE').get(unitId) as any;
    if (!unit) throw Object.assign(new Error('Appartement introuvable'), { code: 'NOT_FOUND' });
    const next = ((await d.prepare('SELECT COALESCE(MAX(sort_order),-1)+1 n FROM unit_photos WHERE unit_id=?')
      .get(unitId)) as any).n as number;
    const info = await d.prepare(
      `INSERT INTO unit_photos(unit_id, url, alt, sort_order, data_base64, mime_type, size_bytes)
       VALUES(?,?,?,?,?,?,?)`)
      .run(unitId, '', alt || unit.name, next, base64, mimeType, v.bytes.length);
    const id = Number(info.lastInsertRowid);
    const url = `/api/photos/${id}`;
    await d.prepare('UPDATE unit_photos SET url=? WHERE id=?').run(url, id);
    return { id, url, mimeType, sizeBytes: v.bytes.length, sortOrder: next };
  });
}

export async function listUnitPhotos(unitId: number, db: Db = getDb()) {
  await ensurePhase2Schema(db);
  return await db.prepare(
    `SELECT id, unit_id, url, alt, sort_order, mime_type, size_bytes,
            CASE WHEN data_base64 IS NOT NULL THEN 1 ELSE 0 END AS uploaded
     FROM unit_photos WHERE unit_id=? ORDER BY sort_order, id`).all(unitId) as any[];
}

export async function reorderUnitPhotos(unitId: number, orderedIds: number[]) {
  const db = getDb();
  await ensurePhase2Schema(db);
  return tx(async (d) => {
    const existing = ((await d.prepare('SELECT id FROM unit_photos WHERE unit_id=?').all(unitId)) as any[])
      .map((r) => r.id as number);
    if (orderedIds.length !== existing.length ||
        !orderedIds.every((id) => existing.includes(id)))
      throw Object.assign(new Error('Ordre invalide : la liste doit contenir toutes les photos de l\'appartement.'),
        { code: 'INVALID_ORDER' });
    for (let i = 0; i < orderedIds.length; i++)
      await d.prepare('UPDATE unit_photos SET sort_order=? WHERE id=? AND unit_id=?').run(i, orderedIds[i], unitId);
    return listUnitPhotos(unitId, d);
  });
}

export async function deleteUnitPhoto(unitId: number, photoId: number): Promise<boolean> {
  const db = getDb();
  await ensurePhase2Schema(db);
  const info = await db.prepare('DELETE FROM unit_photos WHERE id=? AND unit_id=?').run(photoId, unitId);
  return Number(info.changes) > 0;
}
