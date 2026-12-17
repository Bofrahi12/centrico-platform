// Pure helpers shared by server + client components (no DB access here).
import {
  attributionParams, classifyAttribution, sanitizeAttribution,
  type Attribution,
} from '@/lib/attribution';
import {
  FIXED_DISPLAY, FIXED_TEL, WHATSAPP_DISPLAY, WHATSAPP_TEL,
} from '@/lib/contact';

// Contact numbers: single source of truth in lib/contact.ts.
export const PHONE_FIXED_DISPLAY = FIXED_DISPLAY;
export const PHONE_FIXED_TEL = FIXED_TEL;
export const PHONE_MOBILE_DISPLAY = WHATSAPP_DISPLAY;
export const PHONE_MOBILE_TEL = WHATSAPP_TEL;
export const CHECKIN = '14:00 – 23:00';
export const CHECKOUT = '08:00 – 12:00';

/** Public display name: strip the internal «(à vérifier)» suffix. */
export function displayName(name: string): string {
  return name.replace(/\s*\(à vérifier\)\s*$/i, '').trim();
}

/** Unit description without the internal verification note. */
export function cleanDescription(desc: string): string {
  return desc
    .replace(/\s*Informations à confirmer par l'administration\.?/i, '')
    .trim();
}

export function formatMad(amount: number): string {
  return `${amount.toLocaleString('fr-FR').replace(/ | /g, ' ')} Dirham marocain (MAD)`;
}

/** Sticky-bar short form: «735 MAD / nuit», «1 240 MAD». The full
 *  «Dirham marocain (MAD)» wording truncates with an ellipsis in the
 *  mobile sticky bars at 390px (Phase 24 visual QA, screenshots
 *  02/03) — this short form is for sticky bars ONLY; every other
 *  surface keeps the full wording. AR («درهم مغربي») already fits
 *  and passes through unchanged. */
export function shortMadLabel(text: string): string {
  return text
    .replace('Dirham marocain (MAD)', 'MAD')
    .replace('Moroccan Dirham (MAD)', 'MAD')
    .replace('Dírham marroquí (MAD)', 'MAD');
}

/** «2026-12-20» → «dim. 20 déc. 2026» (FR, Africa/Casablanca-safe: date-only). */
export function formatDateFr(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const d = new Date(`${iso}T12:00:00Z`);
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(d);
}

export function nightsLabel(n: number): string {
  return n === 1 ? '1 nuit' : `${n} nuits`;
}

export function guestsLabel(n: number): string {
  return n === 1 ? '1 voyageur' : `${n} voyageurs`;
}

/** Price treatment: indicative label, or «Selon les dates» when unpriced. */
export function priceLabel(basePriceMad: number | null): string {
  return basePriceMad != null
    ? `${formatMad(basePriceMad)} / nuit`
    : 'Selon les dates';
}
export const PRICE_NOTE = 'tarif confirmé par nuit';

/** Google Maps embed for a verified address. */
export function mapEmbedUrl(query: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;
}
export function mapLinkUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

const ATTRIBUTION_KEY = 'centrico-attribution-v1';

/** First-touch acquisition for this browser session. Stored only in
 *  sessionStorage (cleared with the tab/session); a later explicit
 *  campaign/search landing replaces a plain direct first touch. */
export function captureAttribution(): Attribution {
  const direct: Attribution = {
    channel: 'direct', source: null, medium: null, campaign: null,
    landingPath: typeof window === 'undefined' ? null : window.location.pathname,
    referrerHost: null,
  };
  if (typeof window === 'undefined') return direct;
  let stored: Attribution | null = null;
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    if (raw) stored = sanitizeAttribution(JSON.parse(raw));
  } catch { stored = null; }

  const params = new URLSearchParams(window.location.search);
  let referrerHost: string | null = null;
  try {
    if (document.referrer) {
      const host = new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, '');
      if (host && host !== window.location.hostname.toLowerCase().replace(/^www\./, '')) {
        referrerHost = host;
      }
    }
  } catch { referrerHost = null; }

  const current = classifyAttribution({
    utmSource: params.get('utm_source'),
    utmMedium: params.get('utm_medium'),
    utmCampaign: params.get('utm_campaign'),
    landingPath: window.location.pathname,
    referrerHost,
  });
  const chosen = stored && !(stored.channel === 'direct' && current.channel !== 'direct')
    ? stored
    : current;
  try { window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(chosen)); } catch { /* private mode */ }
  return chosen;
}

export function getAttribution(): Attribution {
  return captureAttribution();
}

/** Phase 24 Lane C privacy guard (Phase 23 B-12). Keys that must NEVER
 *  reach dataLayer/GA4 or the first-party beacon, however a call site
 *  passes them: the booking reference is a bearer lookup key for the
 *  public confirmation page, and name/phone/email are guest PII.
 *  Matching is on the normalized key (lowercase, [_-] removed) so
 *  booking_reference / bookingReference / full-name are all caught.
 *  Values are scanned too: any string carrying a CTR-<hex> reference
 *  or an email address is dropped whatever its key is called. */
const FORBIDDEN_EVENT_KEYS = new Set([
  'reference', 'ref', 'bookingreference', 'reservationreference',
  'name', 'fullname', 'guestname', 'firstname', 'lastname',
  'phone', 'phonenumber', 'telephone', 'mobile', 'whatsappnumber',
  'email', 'emailaddress',
]);
const REFERENCE_VALUE_RE = /\bCTR-[0-9A-F]{8,}\b/i;
const EMAIL_VALUE_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/;

/** Defensive strip applied to every analytics payload (pushEvent and
 *  trackFirstPartyEvent both run it, TrackLink runs it again). Pure
 *  and exported so tests — and future call sites — can verify a
 *  payload before sending. Nested objects are stripped recursively. */
export function stripEventParams(
  params: Record<string, unknown> = {},
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (FORBIDDEN_EVENT_KEYS.has(key.toLowerCase().replace(/[_-]/g, ''))) continue;
    if (typeof value === 'string' &&
        (REFERENCE_VALUE_RE.test(value) || EMAIL_VALUE_RE.test(value))) continue;
    out[key] = value && typeof value === 'object' && !Array.isArray(value)
      ? stripEventParams(value as Record<string, unknown>)
      : value;
  }
  return out;
}

/** Phase 24 Lane C funnel categories. Client mirrors of the server
 *  enums in lib/stats.ts (this module cannot import lib/stats — that
 *  would pull the DB into the client bundle). The phase24 test
 *  asserts both copies stay identical; the server re-validates every
 *  category against its own enum, so a stale client can only lose the
 *  category label, never store a free-text one. Categories are coarse
 *  outcome codes only — never field values, never PII. */
export const AVAILABILITY_RESULT_CATEGORIES = [
  'available', 'unavailable', 'empty',
  'invalid_dates', 'rate_limited', 'error',
] as const;
export type AvailabilityResultCategory =
  (typeof AVAILABILITY_RESULT_CATEGORIES)[number];
export const FORM_VALIDATION_ERROR_CATEGORIES = [
  'missing_unit', 'invalid_dates', 'missing_name', 'invalid_phone',
  'invalid_email', 'missing_consent', 'capacity', 'min_stay',
  'unavailable', 'rate_limited', 'promo', 'addon',
  'server_error', 'network_error', 'other',
] as const;
export type FormValidationErrorCategory =
  (typeof FORM_VALIDATION_ERROR_CATEGORIES)[number];
export const CTA_CLICK_LOCATIONS = [
  'booking_panel', 'sticky_bar', 'unit_panel', 'unit_hero',
  'unit_bottom', 'hero', 'header', 'footer', 'floating_button',
  'reservation_form', 'availability_search', 'search_result',
  'confirmation', 'contact', 'assistant', 'smart_cta', 'landing',
  'property_card', 'map', 'other',
] as const;
export type CtaClickLocation = (typeof CTA_CLICK_LOCATIONS)[number];
export const COLLECTION_CARD_CLICK_LOCATIONS = [
  'collection_media', 'collection_title', 'collection_request',
  'collection_other',
] as const;
export type CollectionCardClickLocation =
  (typeof COLLECTION_CARD_CLICK_LOCATIONS)[number];

const coerceCategory = <T extends string>(
  value: string, allowed: readonly T[], fallback: T,
): T => ((allowed as readonly string[]).includes(value) ? (value as T) : fallback);

/** Availability search outcome (success AND failure), for Lane B's
 *  AvailabilitySearch / quote refresh call sites. `category` is the
 *  coarse outcome only; unknown codes coerce to 'error' so a new
 *  failure mode still counts instead of vanishing. Do NOT call this
 *  for silent debounced quote refreshes that the guest did not ask
 *  for, or the funnel inflates (same rule as availability_search). */
export function trackAvailabilityResult(
  category: AvailabilityResultCategory | string,
  opts: { unit?: string; lang?: string } = {},
): void {
  const safe = coerceCategory(category, AVAILABILITY_RESULT_CATEGORIES, 'error');
  trackFirstPartyEvent('availability_result', {
    category: safe, location: safe, unit: opts.unit, lang: opts.lang,
  });
}

/** Booking/contact form validation failure, category only — never the
 *  typed value. For Lane B's ReservationForm error branches, e.g.
 *  trackFormValidationError('invalid_phone', { unit: unitSlug, lang }). */
export function trackFormValidationError(
  category: FormValidationErrorCategory | string,
  opts: { unit?: string; lang?: string } = {},
): void {
  const safe = coerceCategory(category, FORM_VALIDATION_ERROR_CATEGORIES, 'other');
  trackFirstPartyEvent('form_validation_error', {
    category: safe, location: safe, unit: opts.unit, lang: opts.lang,
  });
}

/** Generic CTA click with a safe location code. Used directly by call
 *  sites that own their handler, and by the [data-cta] delegation
 *  listener in components/Analytics for markup-only hooks (Lane B
 *  booking panel / sticky bar). Unknown locations coerce to 'other'. */
export function trackCtaClick(
  location: CtaClickLocation | string,
  opts: { unit?: string; lang?: string } = {},
): void {
  const safe = coerceCategory(location, CTA_CLICK_LOCATIONS, 'other');
  trackFirstPartyEvent('cta_click', {
    category: safe, location: safe, unit: opts.unit, lang: opts.lang,
  });
}

/** Collection card click; media / title / request are distinct
 *  locations so card CTR can be split by entry point. */
export function trackCollectionCardClick(
  location: CollectionCardClickLocation | string,
  opts: { unit?: string; lang?: string } = {},
): void {
  const safe = coerceCategory(
    location, COLLECTION_CARD_CLICK_LOCATIONS, 'collection_other');
  trackFirstPartyEvent('collection_card_click', {
    category: safe, location: safe, unit: opts.unit, lang: opts.lang,
  });
}

/** Ads/analytics events. Every event carries the sanitized first-touch
 *  attribution so a future real GA4 property can segment organic /
 *  paid / social without any personal data. No gtag is loaded until a
 *  real measurement ID is configured (see components/Analytics).
 *  Params pass stripEventParams first (Phase 24): no booking
 *  reference / name / phone / email can reach GA4 from any call site. */
export function pushEvent(event: string, params: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  };
  const payload = stripEventParams(
    { ...attributionParams(captureAttribution()), ...params });
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...payload });
  // gtag.js does NOT process plain {event: …} dataLayer objects (that is
  // GTM behaviour): forward explicitly once GA4 is loaded post-consent.
  // Before consent there is no gtag, so nothing is sent — by design.
  if (typeof w.gtag === 'function') w.gtag('event', event, payload);
}

/** dataLayer + first-party beacon (aggregate internal metrics).
 *  Used for intent signals such as WhatsApp/phone clicks — a click is
 *  never reported as a booking. */
export function trackFirstPartyEvent(
  event: string,
  params: Record<string, unknown> = {},
): void {
  if (typeof window === 'undefined') return;
  // Phase 24 privacy guard: strip reference/PII before anything else,
  // so neither the GA4 payload nor the first-party beacon can carry it.
  params = stripEventParams(params);
  // Language discipline: call sites that omit `lang` inherit the page
  // language from <html lang> (fr-MA/ar-MA/en/es-ES → fr/ar/en/es), so
  // language-segmented funnel reporting is never silently blank.
  if (typeof params.lang !== 'string' || !params.lang) {
    const pageLang = document.documentElement.lang.split('-')[0].toLowerCase();
    if (['fr', 'ar', 'en', 'es'].includes(pageLang)) {
      params = { ...params, lang: pageLang };
    }
  }
  pushEvent(event, params);
  const attribution = captureAttribution();
  const payload = JSON.stringify({
    event,
    unitSlug: typeof params.unit === 'string' ? params.unit : undefined,
    lang: typeof params.lang === 'string' ? params.lang : undefined,
    location: typeof params.location === 'string' ? params.location : undefined,
    // Phase 24 category code (availability_result / validation / CTA).
    // The server enum-validates it and stores it in `location`; the
    // helpers above already set location = category, this is the
    // explicit semantic field for direct /api/events callers.
    category: typeof params.category === 'string' ? params.category : undefined,
    attribution,
  });
  try {
    if (!navigator.sendBeacon?.('/api/events', new Blob([payload], { type: 'application/json' }))) {
      void fetch('/api/events', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: payload, keepalive: true,
      }).catch(() => undefined);
    }
  } catch { /* analytics must never break navigation */ }
}

/**
 * payment_start — defined for a future online-payment UI.
 * No payment UI exists today (pay on arrival only), so nothing calls
 * this yet; when a payment step ships, call it exactly once when the
 * guest enters that step. Allowlisted server-side in lib/stats.
 */
export function trackPaymentStart(params: Record<string, unknown> = {}): void {
  trackFirstPartyEvent('payment_start', params);
}

// Sourced rating snapshots, each attributed to its listing. Booking.com
// checked 11/12/2026; Airbnb re-checked live 13/12/2026 with identical
// scores/counts (verification audit 2026-12-13) — dates stay per-platform. The undated, unattributed Google
// rating snapshot was removed in the SEO addendum: it could not be
// tied to a building or a check date, so it is not published.
export type RatingNoteKey = 'bookingC1' | 'bookingC4' | 'airbnbC1' | 'airbnbC3';
export const RATINGS: readonly {
  source: string; score: string; scale: string; count: string;
  unit: string; checked: boolean; checkedAt: string; noteKey: RatingNoteKey;
}[] = [
  { source: 'Booking.com', score: '9,1', scale: '/10', count: '43 avis', unit: 'Centrico 1', checked: true, checkedAt: '2026-12-11', noteKey: 'bookingC1' },
  { source: 'Booking.com', score: '9,5', scale: '/10', count: '44 avis', unit: 'Centrico 4', checked: true, checkedAt: '2026-12-11', noteKey: 'bookingC4' },
  { source: 'Airbnb', score: '4,97', scale: '★', count: '98 avis', unit: 'Centrico 1', checked: true, checkedAt: '2026-12-13', noteKey: 'airbnbC1' },
  { source: 'Airbnb', score: '4,94', scale: '★', count: '109 avis', unit: 'Centrico 3', checked: true, checkedAt: '2026-12-13', noteKey: 'airbnbC3' },
];
