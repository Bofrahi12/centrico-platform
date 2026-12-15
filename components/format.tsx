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
    ? `dès ${formatMad(basePriceMad)} / nuit`
    : 'Selon les dates';
}
export const PRICE_NOTE = 'tarif indicatif, selon les dates';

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

/** Ads/analytics events. Every event carries the sanitized first-touch
 *  attribution so a future real GA4 property can segment organic /
 *  paid / social without any personal data. No gtag is loaded until a
 *  real measurement ID is configured (see components/Analytics). */
export function pushEvent(event: string, params: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  };
  const payload = { ...attributionParams(captureAttribution()), ...params };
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
