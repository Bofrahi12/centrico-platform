/** Verified seasonal pricing (audit 2026-12-16, staging).
 * Booking.com Jan-2027 standard snapshot for 13 units; C10 management
 * 700 all dates; C3 exact 2027-08-03→05 standard 2644+44 taxes=2688/2n
 * (breakfast incl., free cancel before 2027-07-29) = 1344/night incl.
 * taxes/fees. C6/C7/C12 and every other date: unconfirmed (null),
 * never present Jan price as May/summer price. */
export const JAN_2027_PRICES: Record<string, number> = {
  'centrico-1':620,'centrico-2':735,'centrico-3':735,'centrico-4':735,
  'centrico-5':702,'centrico-8':661,'centrico-9':744,'centrico-11':744,
  'centrico-13':744,'centrico-14':744,'centrico-15':669,'centrico-16':669,
  'centrico-17':599,
};
export interface NightPrice { priceMad: number|null; label: string; verified: boolean }
export function verifiedNightPrice(slug: string, date: string): NightPrice {
  if (slug === 'centrico-10')
    return { priceMad: 700, label: 'Tarif management approuvé', verified: true };
  if (slug === 'centrico-3' && (date === '2027-08-03' || date === '2027-08-04'))
    return { priceMad: 1344, label: 'Booking.com 3–5 août 2027, taxes incluses, petit-déjeuner inclus', verified: true };
  if (date.startsWith('2027-01-') && JAN_2027_PRICES[slug] != null)
    return { priceMad: JAN_2027_PRICES[slug], label: 'Booking.com janvier 2027 (tarif standard)', verified: true };
  return { priceMad: null, label: 'Tarif à confirmer par notre équipe', verified: false };
}
export const isSeasonallyUnconfirmed = (slug: string) => slug !== 'centrico-10';
