/** Final correction 2026-12-16: Booking Jan-2027 standard prices only;
 * C10 management 700 all dates; C3 3-5 Aug 2027 2688/2n incl taxes;
 * C6/C7/C12 and unverified seasonal dates require admin confirmation. */
export const JAN_2027_PRICES: Record<string, number> = {
  'centrico-1':620,'centrico-2':735,'centrico-3':735,'centrico-4':735,
  'centrico-5':702,'centrico-8':661,'centrico-9':744,'centrico-10':700,
  'centrico-11':744,'centrico-13':744,'centrico-14':744,
  'centrico-15':669,'centrico-16':669,'centrico-17':599,
};
export const FLAT_PRICES = JAN_2027_PRICES;
export interface NightPrice { priceMad: number|null; label: string; verified: boolean }
export function verifiedNightPrice(slug: string, date: string): NightPrice {
  if (slug === 'centrico-10')
    return { priceMad: 700, label: 'Tarif approuvé par la direction', verified: true };
  if (slug === 'centrico-3' && (date === '2027-08-03' || date === '2027-08-04'))
    return { priceMad: 1344, label: 'Booking.com 3–5 août 2027, taxes incluses', verified: true };
  if (date.startsWith('2027-01-') && JAN_2027_PRICES[slug] != null)
    return { priceMad: JAN_2027_PRICES[slug], label: 'Booking.com janvier 2027', verified: true };
  return { priceMad: null, label: 'Tarif à confirmer par notre équipe', verified: false };
}
export const isSeasonallyUnconfirmed = (slug: string) =>
  ['centrico-6','centrico-7','centrico-12'].includes(slug);
