// Pure helpers shared by server + client components (no DB access here).

export const PHONE_FIXED_DISPLAY = '05 39 43 47 40';
export const PHONE_FIXED_TEL = 'tel:+212539434740';
export const PHONE_MOBILE_DISPLAY = '+212 6 60 02 11 17';
export const PHONE_MOBILE_TEL = 'tel:+212660021117';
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
  return `${amount.toLocaleString('fr-FR').replace(/ | /g, ' ')} MAD`;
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

/** Ads/analytics events. IDs in settings are placeholders — we only push to
 *  dataLayer; no gtag is loaded until real IDs are configured. */
export function pushEvent(event: string, params: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...params });
}

// Sourced rating snapshots, each attributed to its listing (second
// audit A9/A10). Google has no documented check date — never stamped.
export const RATINGS = [
  { source: 'Booking.com', score: '9,1', scale: '/10', count: '43 avis', unit: 'Centrico 1', checked: true, note: 'Note des voyageurs sur Booking.com.' },
  { source: 'Google', score: '4,8', scale: '/5', count: '28 avis', unit: '', checked: false, note: 'Note moyenne des avis Google.' },
  { source: 'Airbnb', score: '4,97', scale: '★', count: '98 avis', unit: 'Centrico 1', checked: true, note: 'Note d’une annonce Centrico sur Airbnb.' },
  { source: 'Airbnb', score: '4,94', scale: '★', count: '109 avis', unit: 'Centrico 3', checked: true, note: 'Note d’une autre annonce Centrico sur Airbnb.' },
] as const;
