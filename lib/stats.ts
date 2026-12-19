import { getDb, type Db } from './db';
import { normalizePhone, todayCasablanca } from './booking';
import { sanitizeAttribution, type Attribution } from './attribution';

// BI from ACTUAL records only (Vision 5.0). Every number traces to
// reservations / payments / analytics_events rows. Visitor counts are
// NOT available until a real GA4 ID is configured — the API says so
// explicitly instead of estimating.

export const EVENT_ALLOWLIST = [
  'availability_search', 'booking_request', 'whatsapp_click',
  'phone_click', 'unit_view', 'guide_view',
  // Organic Growth V1.0 funnel: landing/building views + form start.
  'landing_view', 'building_view', 'booking_form_start', 'contact_view',
  // SEO addendum: About/entity page view.
  'about_view',
  // Ultimate frontend/SEO: funnel gaps (filter/sort, search-result
  // click, gallery, FAQ, language switch, reservation/confirmation
  // views). payment_start is defined for a future payment UI only —
  // no payment UI exists today, so nothing emits it yet.
  'collection_filter', 'collection_sort', 'search_result_click',
  'gallery_open', 'faq_open', 'language_switch',
  'reservation_view', 'confirmation_view', 'payment_start',
  'assistant_open', 'assistant_query', 'assistant_availability',
  // Phase 24 Lane C funnel gaps. All four are client-observed intent /
  // outcome signals (like whatsapp_click): aggregate counts only, the
  // category/location code is enum-validated below, no PII ever. They
  // are deliberately NOT server-only — the browser is where the click /
  // validation failure / search outcome is observed — so treat them as
  // forgeable intent signals, never as bookings. booking_request and
  // availability_search stay server-only and unforgeable (below).
  'availability_result', 'form_validation_error',
  'cta_click', 'collection_card_click',
] as const;

/** Phase 24 Lane C: closed category/location enums for the new funnel
 *  events. The category is stored in the existing `location` column
 *  (analytics_events has no category column; no schema change needed).
 *  Anything outside the enum is dropped to '' by sanitizeEventLocation
 *  instead of storing attacker/free-text labels. The client mirrors of
 *  these lists live in components/format.tsx (it cannot import this
 *  module — that would pull the DB into the client bundle); the
 *  phase24 test asserts both copies stay identical. */
export const AVAILABILITY_RESULT_CATEGORIES = [
  'available', 'unavailable', 'empty',
  'invalid_dates', 'rate_limited', 'error',
] as const;
export const FORM_VALIDATION_ERROR_CATEGORIES = [
  'missing_unit', 'invalid_dates', 'missing_name', 'invalid_phone',
  'invalid_email', 'missing_consent', 'capacity', 'min_stay',
  'unavailable', 'rate_limited', 'promo', 'addon',
  'server_error', 'network_error', 'other',
] as const;
export const CTA_CLICK_LOCATIONS = [
  'booking_panel', 'sticky_bar', 'unit_panel', 'unit_hero',
  'unit_bottom', 'hero', 'header', 'footer', 'floating_button',
  'reservation_form', 'availability_search', 'search_result',
  'confirmation', 'contact', 'assistant', 'smart_cta', 'landing',
  'property_card', 'map', 'other',
] as const;
export const COLLECTION_CARD_CLICK_LOCATIONS = [
  'collection_media', 'collection_title', 'collection_request',
  'collection_other',
] as const;

export const EVENT_CATEGORY_ALLOWLIST: Readonly<
  Record<string, readonly string[]>
> = {
  availability_result: AVAILABILITY_RESULT_CATEGORIES,
  form_validation_error: FORM_VALIDATION_ERROR_CATEGORIES,
  cta_click: CTA_CLICK_LOCATIONS,
  collection_card_click: COLLECTION_CARD_CLICK_LOCATIONS,
};

/** Location/category sanitisation for recordEvent. Category events
 *  (Phase 24) accept only their closed enum; every pre-existing event
 *  keeps the historical shape check so other lanes' location codes
 *  (assistant_card, landing_<slug>, …) keep working unchanged. */
export function sanitizeEventLocation(event: string, raw: unknown): string {
  const value = String(raw ?? '');
  const categories = EVENT_CATEGORY_ALLOWLIST[event];
  if (categories) return categories.includes(value) ? value : '';
  return /^[a-z0-9_-]{1,60}$/i.test(value) ? value : '';
}

/** Events only the server may record, after the real action happened
 *  (booking row created / availability actually searched). The public
 *  POST /api/events must never accept them: otherwise anyone can forge
 *  booking_request rows and poison the funnel/conversion numbers. */
export const SERVER_ONLY_EVENTS = [
  'availability_search', 'booking_request', 'payment_start',
] as const;

export interface RecordEventOptions {
  location?: string;
  attribution?: unknown;
  /** True only for in-process server callers (bookings/availability
   *  routes). Public beacon traffic leaves this unset. */
  trusted?: boolean;
}

export async function recordEvent(event: string, unitSlug = '', lang = '',
  db: Db = getDb(), options: RecordEventOptions = {}): Promise<boolean> {
  if (!(EVENT_ALLOWLIST as readonly string[]).includes(event)) return false;
  if (!options.trusted &&
      (SERVER_ONLY_EVENTS as readonly string[]).includes(event)) return false;
  const a: Attribution = sanitizeAttribution(options.attribution);
  // Location/unit are grouping keys: accept only the shapes real call
  // sites emit, drop anything else instead of storing attacker-chosen
  // labels that fragment/pollute funnel breakdowns.
  const location = sanitizeEventLocation(event, options.location);
  const slug = /^centrico-\d{1,2}$/.test(String(unitSlug)) ? String(unitSlug) : '';
  await db.prepare(
    `INSERT INTO analytics_events
       (event, unit_slug, lang, location, channel, source, medium, campaign, landing_path, referrer_host)
     VALUES(?,?,?,?,?,?,?,?,?,?)`)
    .run(event, slug, String(lang).slice(0, 5), location,
      a.channel, a.source, a.medium, a.campaign, a.landingPath, a.referrerHost);
  return true;
}

const CONFIRMED = ['CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'COMPLETED'];
const addDays = (iso: string, n: number) =>
  new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400_000).toISOString().slice(0, 10);
const overlapNights = (aIn: string, aOut: string, bIn: string, bOut: string) => {
  const s = aIn > bIn ? aIn : bIn, e = aOut < bOut ? aOut : bOut;
  return e > s ? Math.round((Date.parse(e) - Date.parse(s)) / 86400_000) : 0;
};

export async function businessStats(db: Db = getDb(), today?: string) {
  // Property-local day (Africa/Casablanca), not UTC: occupancy and
  // arrival windows must not drift by an hour around midnight.
  const day = today ?? todayCasablanca();
  const res = await db.prepare(
    `SELECT r.*, u.name AS unit_name, u.slug AS unit_slug, g.phone
     FROM reservations r
     JOIN accommodation_units u ON u.id = r.unit_id
     JOIN guests g ON g.id = r.guest_id`).all() as any[];
  const units = await db.prepare(
    "SELECT id, slug, name, status FROM accommodation_units ORDER BY id").all() as any[];
  const payments = await db.prepare(
    `SELECT COALESCE(SUM(amount_mad),0) AS net FROM payments
     WHERE kind IN ('payment','refund')`).get() as any;
  const events = await db.prepare(
    `SELECT event, COUNT(*) AS n FROM analytics_events
     WHERE created_at >= datetime('now','-30 days') GROUP BY event`).all() as any[];
  const channelEvents = await db.prepare(
    `SELECT channel, event, COUNT(*) AS n FROM analytics_events
     WHERE created_at >= datetime('now','-30 days')
     GROUP BY channel, event`).all() as any[];
  const organicPayments = await db.prepare(
    `SELECT COALESCE(SUM(p.amount_mad),0) AS net
     FROM payments p JOIN reservations r ON r.id = p.reservation_id
     WHERE p.kind IN ('payment','refund')
       AND r.attribution_channel = 'organic'`).get() as any;

  const confirmed = res.filter((r) => CONFIRMED.includes(r.status));
  const decided = res.filter((r) => [...CONFIRMED, 'CANCELLED'].includes(r.status));
  const cancelled = res.filter((r) => r.status === 'CANCELLED').length;

  // Per-unit occupancy over trailing 30 / next 30 days + ADR from priced stays.
  const perUnit = units.map((u) => {
    const mine = confirmed.filter((r) => r.unit_id === u.id);
    const occ = (from: string, to: string) => {
      const nights = mine.reduce((s, r) => s + overlapNights(r.check_in, r.check_out, from, to), 0);
      const span = Math.round((Date.parse(to) - Date.parse(from)) / 86400_000);
      return { nights, percent: span ? Math.round((nights / span) * 1000) / 10 : 0 };
    };
    const priced = mine.filter((r) => r.total_mad != null && r.nights > 0);
    const adr = priced.length
      ? Math.round(priced.reduce((s, r) => s + r.total_mad, 0) /
          priced.reduce((s, r) => s + r.nights, 0))
      : null;
    return {
      slug: u.slug, name: u.name, status: u.status,
      confirmedStays: mine.length,
      past30: occ(addDays(day, -30), day),
      next30: occ(day, addDays(day, 30)),
      adrMad: adr, pricedStays: priced.length,
    };
  });

  const bySource: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  for (const r of res) {
    bySource[r.source] = (bySource[r.source] ?? 0) + 1;
    byStatus[r.status] = (byStatus[r.status] ?? 0) + 1;
  }
  const leadDays = res
    .map((r) => Math.round((Date.parse(r.check_in) - Date.parse(String(r.created_at).slice(0, 10))) / 86400_000))
    .filter((n) => Number.isFinite(n));
  const staysByGuest = new Map<string, number>();
  for (const r of confirmed) {
    const k = normalizePhone(r.phone);
    staysByGuest.set(k, (staysByGuest.get(k) ?? 0) + 1);
  }
  const guestsWithStay = staysByGuest.size;
  const returningGuests = [...staysByGuest.values()].filter((n) => n >= 2).length;
  const eventCounts: Record<string, number> = {};
  for (const e of events) eventCounts[e.event] = Number(e.n);
  const searches = eventCounts.availability_search ?? 0;
  const requests = eventCounts.booking_request ?? 0;

  // Organic acquisition (SEO addendum): first-touch channel stored on
  // events + reservations. WhatsApp clicks are intent signals only and
  // are reported separately — never as bookings or revenue.
  const byChannel30d: Record<string, Record<string, number>> = {};
  for (const row of channelEvents) {
    const ch = String(row.channel || 'unknown');
    byChannel30d[ch] = byChannel30d[ch] ?? {};
    byChannel30d[ch][String(row.event)] = Number(row.n);
  }
  const organicEvents = byChannel30d.organic ?? {};
  const organicRes = res.filter((r) => r.attribution_channel === 'organic');
  const organicConfirmed = organicRes.filter((r) => CONFIRMED.includes(r.status));
  const byAttributionChannel: Record<string, number> = {};
  for (const r of res) {
    const ch = String(r.attribution_channel || 'unknown');
    byAttributionChannel[ch] = (byAttributionChannel[ch] ?? 0) + 1;
  }

  return {
    generatedAt: new Date().toISOString(),
    today: day,
    totals: {
      requests: res.length,
      confirmed: confirmed.length,
      pending: res.filter((r) => ['PENDING_ADMIN_CONFIRMATION', 'ADMIN_REVIEW'].includes(r.status)).length,
      cancelled,
      rejected: res.filter((r) => r.status === 'REJECTED').length,
      expired: res.filter((r) => r.status === 'EXPIRED').length,
      cancellationRatePercent: decided.length
        ? Math.round((cancelled / decided.length) * 1000) / 10 : null,
      recordedRevenueMad: Number(payments.net) || 0,
      pricedConfirmedTotalMad: confirmed.filter((r) => r.total_mad != null)
        .reduce((s, r) => s + r.total_mad, 0),
      avgStayNights: confirmed.length
        ? Math.round((confirmed.reduce((s, r) => s + r.nights, 0) / confirmed.length) * 10) / 10
        : null,
      avgLeadDays: leadDays.length
        ? Math.round((leadDays.reduce((s, n) => s + n, 0) / leadDays.length) * 10) / 10
        : null,
      guestsWithConfirmedStay: guestsWithStay,
      returningGuests,
      returningRatePercent: guestsWithStay
        ? Math.round((returningGuests / guestsWithStay) * 1000) / 10 : null,
    },
    perUnit, bySource, byStatus, byAttributionChannel,
    organic: {
      windowDays: 30,
      landingViews: organicEvents.landing_view ?? 0,
      buildingViews: organicEvents.building_view ?? 0,
      unitViews: organicEvents.unit_view ?? 0,
      guideViews: organicEvents.guide_view ?? 0,
      availabilitySearches: organicEvents.availability_search ?? 0,
      formStarts: organicEvents.booking_form_start ?? 0,
      bookingRequests: organicEvents.booking_request ?? 0,
      whatsappClicks: organicEvents.whatsapp_click ?? 0,
      phoneClicks: organicEvents.phone_click ?? 0,
      // All-time reservation attribution (requests may predate the window).
      attributedRequests: organicRes.length,
      confirmedBookings: organicConfirmed.length,
      requestToConfirmedPercent: organicRes.length
        ? Math.round((organicConfirmed.length / organicRes.length) * 1000) / 10 : null,
      pricedConfirmedTotalMad: organicConfirmed.filter((r) => r.total_mad != null)
        .reduce((sum, r) => sum + r.total_mad, 0),
      recordedRevenueMad: Number(organicPayments.net) || 0,
      note: 'Canal first-touch (UTM/référent moteur de recherche). ' +
        'Un clic WhatsApp est un signal d’intention, pas une réservation. ' +
        'Trafic organique total : indisponible sans GA4/Search Console réels.',
    },
    eventsByChannel30d: byChannel30d,
    funnel30d: {
      // Rolling 30×24h window ending now; event timestamps are UTC
      // (datetime('now')). Reservation totals elsewhere in this
      // payload are ALL-TIME — do not divide one by the other.
      windowDays: 30, windowTimezone: 'UTC (rolling)',
      ...eventCounts,
      searchToRequestPercent: searches
        ? Math.round((requests / searches) * 1000) / 10 : null,
      note: 'Événements internes observés par le serveur (30 j). ' +
        'Visiteurs/sessions : indisponibles sans identifiant GA4 réel — aucun chiffre estimé.',
    },
    visitors: null, // honest: needs real GA4
  };
}
