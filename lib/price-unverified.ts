/** Units whose displayed rate has no verified Booking.com evidence
 *  (audit 2026-12-16): none — all 17 priced. C6 873 verified exact
 *  Airbnb 1-3 May 2027; C7/C12 verified
 *  via exact Airbnb listings 2026-12-16: 657.50 MAD/night x2 =
 *  1,315 MAD (12-14 Jan 2027), applied rounded 658 MAD/night.
 *  Their price must always carry «Tarif à confirmer par notre équipe».
 *  All other units: flat year-round price (owner decision 2026-12-16). */
export const PRICE_UNVERIFIED_SLUGS = new Set<string>([]);
export const isPriceUnverified = (slug: string) => PRICE_UNVERIFIED_SLUGS.has(slug);
