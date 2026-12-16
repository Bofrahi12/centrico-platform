/** Units whose displayed rate has no verified Booking.com evidence
 *  (audit 2026-12-16): C6 observed-not-applied, C7/C12 no listing.
 *  Their price must always carry «Tarif à confirmer par notre équipe». */
export const PRICE_UNVERIFIED_SLUGS = new Set(['centrico-6', 'centrico-7', 'centrico-12']);
/** Seasonal: only C10 is date-independent; others Jan-2027/C3-Aug exact. */
export const isPriceUnverified = (slug: string) => slug !== 'centrico-10';
