/** Units whose displayed rate has no verified Booking.com evidence
 *  (audit 2026-12-16): C6 observed-not-applied, C7/C12 no listing.
 *  Their price must always carry «Tarif à confirmer par notre équipe».
 *  All other units: flat year-round price (owner decision 2026-12-16). */
export const PRICE_UNVERIFIED_SLUGS = new Set(['centrico-6', 'centrico-7', 'centrico-12']);
export const isPriceUnverified = (slug: string) => PRICE_UNVERIFIED_SLUGS.has(slug);
