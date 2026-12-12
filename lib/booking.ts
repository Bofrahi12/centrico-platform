import { sanitizeAttribution } from './attribution';
import { randomBytes } from 'node:crypto';
import { getDb, getSetting, tx, type Db } from './db';
import { ensurePhase2Schema, notify, type NotificationEvent } from './notify';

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
export const STAY_DATE_MESSAGES: Record<StayDateErrorCode, { fr: string; ar: string; en: string }> = {
  INVALID_DATE: {
    fr: 'Dates invalides.', ar: 'تواريخ غير صالحة.', en: 'Invalid dates.' },
  PAST_CHECKIN: {
    fr: 'La date d’arrivée ne peut pas être dans le passé.',
    ar: 'لا يمكن أن يكون تاريخ الوصول في الماضي.',
    en: 'Check-in date cannot be in the past.' },
  INVALID_RANGE: {
    fr: 'La date de départ doit être après la date d’arrivée (1 nuit minimum).',
    ar: 'يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول (ليلة واحدة على الأقل).',
    en: 'Check-out must be after check-in (minimum 1 night).' },
  STAY_TOO_LONG: {
    fr: `Séjour trop long : ${MAX_STAY_NIGHTS} nuits maximum. Contactez-nous sur WhatsApp pour un long séjour.`,
    ar: `الإقامة طويلة جداً: ${MAX_STAY_NIGHTS} ليلة كحد أقصى. تواصلوا معنا عبر واتساب للإقامات الطويلة.`,
    en: `Stay too long: ${MAX_STAY_NIGHTS} nights maximum. Contact us on WhatsApp for a long stay.` },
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
  const m = STAY_DATE_MESSAGES[code];
  return lang === 'ar' ? m.ar : lang === 'en' ? m.en : m.fr;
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

const overlaps = (aIn: string, aOut: string, bIn: string, bOut: string) => aIn < bOut && bIn < aOut;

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
  CONFIRMED: 'Approved', REJECTED: 'Rejected', CANCELLED: 'Cancelled',
  CHECKED_IN: 'Checked-in', CHECKED_OUT: 'Checked-out', COMPLETED: 'Completed',
  EXPIRED: 'Expired (auto-cancelled)',
};
export const PENDING_STATUSES = ['PENDING_ADMIN_CONFIRMATION', 'ADMIN_REVIEW'];
export const BLOCKING_STATUSES = ['CONFIRMED', 'CHECKED_IN']; // hard-block dates
export const TERMINAL_STATUSES = ['REJECTED', 'CANCELLED', 'COMPLETED', 'EXPIRED'];

/** Valid transitions, enforced server-side in decideReservation. */
export const VALID_TRANSITIONS: Record<string, string[]> = {
  PENDING_ADMIN_CONFIRMATION: ['ADMIN_REVIEW', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'EXPIRED'],
  ADMIN_REVIEW: ['CONFIRMED', 'REJECTED', 'CANCELLED', 'EXPIRED'],
  CONFIRMED: ['CHECKED_IN', 'CANCELLED'],
  CHECKED_IN: ['CHECKED_OUT'],
  CHECKED_OUT: ['COMPLETED'],
  REJECTED: [], CANCELLED: [], COMPLETED: [], EXPIRED: [],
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
  const stale = await db.prepare(
    `SELECT r.id, r.reference, r.check_in, r.check_out, g.email, g.full_name
     FROM reservations r JOIN guests g ON g.id = r.guest_id
     WHERE r.status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW')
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
      await d.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,?,?,?,?)')
        .run(r.id, cur.status, 'EXPIRED', 'system',
          `Demande expirée sans confirmation (délai ${holdHours} h) — dates libérées.`);
      await notify(d, { reservationId: r.id, channel: 'admin_dashboard', recipient: 'admin',
        event: 'pending_expired', subject: `Demande expirée ${r.reference}`,
        body: `${r.full_name} — ${r.check_in} → ${r.check_out} : délai de confirmation dépassé, dates libérées.` });
      if (r.email) await notify(d, { reservationId: r.id, channel: 'email', recipient: r.email,
        event: 'pending_expired', subject: `Votre demande ${r.reference} a expiré`,
        body: `Votre demande ${r.reference} (${r.check_in} → ${r.check_out}) n'a pas été confirmée dans le délai et a expiré. Contactez-nous sur WhatsApp (+212 6 60 02 11 17) pour une nouvelle demande.` });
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

/** Conflicts for a unit/date range: confirmed reservations, blocks, external reservations,
 *  and unexpired pending holds. Optionally ignore one reservation (at approval). */
export async function findConflicts(db: Db, unitId: number, checkIn: string, checkOut: string,
  ignoreReservationId?: number): Promise<string[]> {
  const conflicts: string[] = [];
  const res = await db.prepare(
    `SELECT id, reference, check_in, check_out, status, hold_expires_at FROM reservations
     WHERE unit_id = ? AND status IN ('CONFIRMED','CHECKED_IN','PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW')`
  ).all(unitId) as any[];
  const now = new Date().toISOString();
  for (const r of res) {
    if (ignoreReservationId && r.id === ignoreReservationId) continue;
    if (!overlaps(checkIn, checkOut, r.check_in, r.check_out)) continue;
    if (r.status === 'CONFIRMED') conflicts.push(`Réservation confirmée ${r.reference}`);
    else if (r.status === 'CHECKED_IN') conflicts.push(`Réservation confirmée ${r.reference} (client sur place)`);
    else if (r.hold_expires_at && r.hold_expires_at > now) conflicts.push(`Demande en attente ${r.reference} (blocage temporaire)`);
  }
  const blocks = await db.prepare('SELECT start_date, end_date, reason FROM availability_blocks WHERE unit_id = ?')
    .all(unitId) as any[];
  for (const b of blocks) if (overlaps(checkIn, checkOut, b.start_date, b.end_date))
    conflicts.push(`Période bloquée (${b.reason}) ${b.start_date} → ${b.end_date}`);
  const ext = await db.prepare('SELECT channel, check_in, check_out FROM external_reservations WHERE unit_id = ?')
    .all(unitId) as any[];
  for (const e of ext) if (overlaps(checkIn, checkOut, e.check_in, e.check_out))
    conflicts.push(`Réservation externe ${e.channel} ${e.check_in} → ${e.check_out}`);
  return conflicts;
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
    const dow = new Date(date + 'T00:00:00Z').getUTCDay();
    const season = seasons.find((s) => date >= s.start_date && date <= s.end_date);
    if (season?.min_stay) minStay = Math.max(minStay, season.min_stay);
    let price: number | null = unit.base_price_mad;
    let label = 'Tarif de base';
    if (season) {
      price = (dow === 5 || dow === 6) && season.weekend_price_mad != null
        ? season.weekend_price_mad : season.nightly_price_mad;
      label = season.label || 'Tarif saisonnier';
      if (season.discount_percent && price != null) price = Math.round(price * (1 - season.discount_percent / 100));
    }
    return { date, priceMad: price, label };
  });
  const allPriced = breakdown.every((b) => b.priceMad != null);
  const totalMad = allPriced
    ? breakdown.reduce((s, b) => s + (b.priceMad as number), 0) + unit.cleaning_fee_mad
    : null;
  return { nights: breakdown.length, totalMad, priceVerified: unit.price_verified === 1,
    breakdown, minStay, cleaningFeeMad: unit.cleaning_fee_mad };
}

export interface AvailabilityResult {
  unit: UnitRow; available: boolean; conflicts: string[]; quote: PriceQuote;
}

export async function searchAvailability(checkIn: string, checkOut: string, guests: number,
  propertySlug?: string): Promise<AvailabilityResult[]> {
  assertStayDates(checkIn, checkOut);
  const db = getDb();
  await expirePendingReservations(db); // on-read sweep: expired holds never block
  const units = (await listUnits())
    .filter((u) => u.capacity >= guests && (!propertySlug || u.property_slug === propertySlug));
  return Promise.all(units.map(async (unit) => {
      const conflicts = await findConflicts(db, unit.id, checkIn, checkOut);
      const quote = await quotePrice(db, unit, checkIn, checkOut);
      if (quote.nights < quote.minStay)
        conflicts.push(`Séjour minimum : ${quote.minStay} nuit(s)`);
      return { unit, available: conflicts.length === 0, conflicts, quote };
    }));
}

async function newReference(db: Db): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const ref = 'CTR-' + randomBytes(3).toString('hex').toUpperCase();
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
  /** First-touch acquisition attribution (sanitized server-side). */
  attribution?: unknown;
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
export async function getPublicReservationByReference(reference: string) {
  const db = getDb();
  const r = await db.prepare(
    `SELECT r.reference, r.status, r.check_in, r.check_out, r.adults,
            r.children, r.nights, r.total_mad,
            u.slug AS unit_slug, u.name AS unit_name,
            p.slug AS property_slug, p.name AS property_name
     FROM reservations r
     JOIN accommodation_units u ON u.id = r.unit_id
     JOIN properties p ON p.id = u.property_id
     WHERE r.reference = ?`).get(reference) as any;
  if (!r) return null;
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
  };
}

/** Creates a PENDING request. Availability is rechecked inside the transaction.
 *  Never auto-confirms. Duplicate guard: same phone+unit+dates pending → returns existing. */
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
    const quote = await quotePrice(db, unit, input.checkIn, input.checkOut);
    if (quote.nights < quote.minStay)
      throw Object.assign(new Error(`Séjour minimum : ${quote.minStay} nuit(s)`),
        { code: 'MIN_STAY', minStay: quote.minStay });

    // Duplicate guard: same guest (phone compared digit-normalized, so
    // +212 6… / 06… / 00212… match) + unit + dates in a live status.
    // Returns the EXISTING record's real status/total, never a hardcoded
    // PENDING (audit 2026-12-12).
    const candidates = await db.prepare(
      `SELECT r.reference, r.status, r.nights, r.total_mad, g.phone
       FROM reservations r JOIN guests g ON g.id = r.guest_id
       WHERE r.unit_id = ? AND r.check_in = ? AND r.check_out = ?
       AND r.status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','CONFIRMED','CHECKED_IN')`
    ).all(unit.id, input.checkIn, input.checkOut) as any[];
    const dup = candidates.find((c) => normalizePhone(c.phone) === normalizePhone(input.phone));
    if (dup) return {
      reference: dup.reference, duplicate: true, status: dup.status,
      quote: { ...quote, nights: dup.nights ?? quote.nights, totalMad: dup.total_mad ?? quote.totalMad },
    };

    const conflicts = await findConflicts(db, unit.id, input.checkIn, input.checkOut);
    if (conflicts.length)
      throw Object.assign(new Error('Dates non disponibles : ' + conflicts.join(' ; ')), { code: 'UNAVAILABLE', conflicts });

    const guest = await db.prepare('INSERT INTO guests(full_name, phone, email) VALUES(?,?,?)')
      .run(input.fullName, input.phone, input.email || null);
    const reference = await newReference(db);
    const holdHours = await pendingHoldHours(db);
    const holdExpires = new Date(Date.now() + holdHours * 3600_000).toISOString();
    const attribution = sanitizeAttribution(input.attribution);
    const res = await db.prepare(
      `INSERT INTO reservations(reference, unit_id, guest_id, check_in, check_out, adults, children,
        nights, total_mad, status, source, special_requests, hold_expires_at, consent_at, consent_version,
        attribution_channel, attribution_source, attribution_medium, attribution_campaign,
        attribution_landing_path, attribution_referrer_host)
       VALUES(?,?,?,?,?,?,?,?,?,'PENDING_ADMIN_CONFIRMATION',?,?,?,?,?,?,?,?,?,?,?)`
    ).run(reference, unit.id, Number(guest.lastInsertRowid), input.checkIn, input.checkOut,
      input.adults, input.children, quote.nights, quote.totalMad,
      input.source || 'website', input.specialRequests || '', holdExpires,
      input.consent ? new Date().toISOString() : null,
      input.consent ? CONSENT_POLICY_VERSION : null,
      attribution.channel, attribution.source, attribution.medium, attribution.campaign,
      attribution.landingPath, attribution.referrerHost);
    const reservationId = Number(res.lastInsertRowid);
    await db.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,NULL,?,?,?)')
      .run(reservationId, 'PENDING_ADMIN_CONFIRMATION', 'customer', 'Demande reçue via ' + (input.source || 'website'));
    // Payment at arrival: recorded as due, NEVER paid on request/confirmation.
    // Due marker only (kind='due'): not money received, excluded from balances.
    await db.prepare("INSERT INTO payments(reservation_id, amount_mad, kind, method, status) VALUES(?,?,'due','cash_at_arrival','due_at_arrival')")
      .run(reservationId, quote.totalMad ?? 0);
    const isWhatsapp = (input.source || 'website') === 'whatsapp';
    await notify(db, { reservationId, channel: 'admin_dashboard', recipient: 'admin',
      event: isWhatsapp ? 'whatsapp_inquiry_registered' : 'new_request',
      subject: isWhatsapp ? `Demande WhatsApp enregistrée ${reference}` : `Nouvelle demande ${reference}`,
      body: `${input.fullName} — ${unit.name} — ${input.checkIn} → ${input.checkOut} (${quote.nights} nuits)` });
    if (input.email) await notify(db, { reservationId, channel: 'email', recipient: input.email, event: 'new_request',
      subject: `Votre demande ${reference} est en attente de confirmation`,
      body: `Votre demande ${reference} a bien été reçue (${input.checkIn} → ${input.checkOut}). Elle n'est pas encore confirmée : l'administration va la vérifier et vous confirmer. Paiement à l'arrivée.` });
    return { reference, duplicate: false, status: 'PENDING_ADMIN_CONFIRMATION' as const, quote, holdExpires };
  });
}

export type AdminDecision =
  'approve' | 'reject' | 'cancel' | 'review' | 'check_in' | 'check_out' | 'complete';

const DECISION_TARGET: Record<AdminDecision, string> = {
  approve: 'CONFIRMED', reject: 'REJECTED', cancel: 'CANCELLED', review: 'ADMIN_REVIEW',
  check_in: 'CHECKED_IN', check_out: 'CHECKED_OUT', complete: 'COMPLETED',
};
const DECISION_EVENT: Partial<Record<AdminDecision, NotificationEvent>> = {
  approve: 'approved', reject: 'rejected', cancel: 'cancelled',
  check_in: 'checked_in', check_out: 'checked_out', complete: 'completed',
};

export async function decideReservation(reference: string, decision: AdminDecision, actor: string, note = '') {
  await ensurePhase2Schema();
  await expirePendingReservations(); // an expired pending can no longer be approved
  return tx(async (db) => {
    const r = await db.prepare(
      `SELECT r.*, u.name AS unit_name, g.full_name, g.phone, g.email
       FROM reservations r JOIN accommodation_units u ON u.id = r.unit_id
       JOIN guests g ON g.id = r.guest_id WHERE r.reference = ?`).get(reference) as any;
    if (r) {
      // Serialize against concurrent booking creation / approval for this
      // unit and against a second decision on the same reservation.
      await db.prepare('SELECT id FROM accommodation_units WHERE id = ? FOR UPDATE').get(r.unit_id);
      await db.prepare('SELECT id FROM reservations WHERE id = ? FOR UPDATE').get(r.id);
    }
    if (!r) throw Object.assign(new Error('Réservation introuvable'), { code: 'NOT_FOUND' });
    const target = DECISION_TARGET[decision];
    if (!isValidTransition(r.status, target))
      throw Object.assign(
        new Error(`Transition invalide : ${STATUS_LABEL[r.status] ?? r.status} → ${STATUS_LABEL[target] ?? target}`),
        { code: 'INVALID_TRANSITION', from: r.status, to: target });
    if (decision === 'approve') {
      // Recheck inside transaction, ignoring self: prevents double-booking at approval.
      const conflicts = (await findConflicts(db, r.unit_id, r.check_in, r.check_out, r.id))
        .filter((c) => !c.startsWith('Demande en attente'));
      if (conflicts.length)
        throw Object.assign(new Error('Conflit de disponibilité : ' + conflicts.join(' ; ')), { code: 'CONFLICT', conflicts });
    }
    const stampCol = { CHECKED_IN: 'checked_in_at', CHECKED_OUT: 'checked_out_at',
      COMPLETED: 'completed_at', CANCELLED: 'cancelled_at' }[target as string];
    await db.prepare(`UPDATE reservations SET status = ?, hold_expires_at = NULL,
                ${stampCol ? `${stampCol} = datetime('now'),` : ''} updated_at = datetime('now')
                WHERE id = ?`).run(target, r.id);
    await db.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,?,?,?,?)')
      .run(r.id, r.status, target, actor, note);
    // NOTE: approval / check-in NEVER touch payment_status (payment at arrival).
    const event = DECISION_EVENT[decision];
    if (event) await notify(db, { reservationId: r.id, channel: 'admin_dashboard', recipient: 'admin',
      event, subject: `${STATUS_LABEL[target]} — ${reference}`,
      body: `${r.full_name} — ${r.unit_name} — ${r.check_in} → ${r.check_out}${note ? ' — ' + note : ''}` });
    if (r.email && (decision === 'approve' || decision === 'reject' || decision === 'cancel')) {
      await notify(db, { reservationId: r.id, channel: 'email', recipient: r.email, event,
        subject: decision === 'approve' ? `Réservation confirmée ${reference}`
          : decision === 'reject' ? `Demande ${reference} non retenue` : `Réservation ${reference} annulée`,
        body: decision === 'approve'
          ? `Votre séjour ${r.check_in} → ${r.check_out} est confirmé. Référence ${reference}. Arrivée 14:00–23:00, départ 08:00–12:00. Paiement à l'arrivée.`
          : `Votre demande ${reference} (${r.check_in} → ${r.check_out}) n'a pas pu être confirmée. Contactez-nous sur WhatsApp (+212 6 60 02 11 17) pour d'autres dates.` });
    }
    return { reference, from: r.status, to: target };
  });
}

// ---- payments -------------------------------------------------------------
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'other';
export interface PaymentSummary {
  totalMad: number | null; paidNetMad: number; refundedMad: number;
  balanceDueMad: number | null; paymentStatus: string;
}

export function derivePaymentStatus(totalMad: number | null, paidNetMad: number, refundedMad: number): string {
  if (paidNetMad <= 0 && refundedMad > 0) return 'refunded';
  if (totalMad != null && totalMad > 0 && paidNetMad >= totalMad) return 'paid_at_arrival';
  if (paidNetMad > 0) return 'partially_paid';
  return 'unpaid';
}

export async function paymentSummary(db: Db, reservationId: number): Promise<PaymentSummary> {
  await ensurePhase2Schema(db);
  const r = await db.prepare('SELECT total_mad, payment_status FROM reservations WHERE id = ?')
    .get(reservationId) as any;
  const agg = await db.prepare(
    `SELECT COALESCE(SUM(amount_mad),0) AS net,
            COALESCE(SUM(CASE WHEN kind='refund' THEN -amount_mad ELSE 0 END),0) AS refunded
     FROM payments WHERE reservation_id = ? AND kind IN ('payment','refund')`)
    .get(reservationId) as any;
  const totalMad = r?.total_mad ?? null;
  return {
    totalMad, paidNetMad: agg.net, refundedMad: agg.refunded,
    balanceDueMad: totalMad == null ? null : totalMad - agg.net,
    paymentStatus: r?.payment_status ?? 'unpaid',
  };
}

/** Record money actually received (kind='payment') or returned
 *  (kind='refund', stored negative). Recomputes + stores payment_status. */
export async function recordPayment(reference: string, input: {
  kind: 'payment' | 'refund'; amountMad: number; method: PaymentMethod;
  date?: string; note?: string;
}, actor: string): Promise<PaymentSummary & { reference: string }> {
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
    await db.prepare(`INSERT INTO payments(reservation_id, amount_mad, kind, method, status,
                recorded_by, note, payment_date, paid_at)
                VALUES(?,?,?,?,?,?,?,?,datetime('now'))`)
      .run(r.id, signed, input.kind, input.method,
        input.kind === 'refund' ? 'refunded' : 'paid', actor, input.note ?? '', date);
    const after = await paymentSummary(db, r.id);
    const status = derivePaymentStatus(after.totalMad, after.paidNetMad, after.refundedMad);
    await db.prepare("UPDATE reservations SET payment_status = ?, updated_at = datetime('now') WHERE id = ?")
      .run(status, r.id);
    return { reference, ...after, paymentStatus: status };
  });
}

/** Recompute stored payment_status after an admin edits total_mad. */
export async function refreshPaymentStatus(db: Db, reservationId: number): Promise<string> {
  const s = await paymentSummary(db, reservationId);
  const status = derivePaymentStatus(s.totalMad, s.paidNetMad, s.refundedMad);
  await db.prepare('UPDATE reservations SET payment_status = ? WHERE id = ?').run(status, reservationId);
  return status;
}

// ---- dashboard aggregates ---------------------------------------------------
export async function dashboardStats(db: Db = getDb(), today?: string) {
  await ensurePhase2Schema(db);
  await expirePendingReservations(db);
  const day = today ?? new Date().toISOString().slice(0, 10);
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
            g.full_name, g.phone, g.email
     FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
     JOIN properties p ON p.id=u.property_id JOIN guests g ON g.id=r.guest_id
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
