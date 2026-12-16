/** Flat year-round pricing (owner decision 2026-12-16, staging):
 *  same price summer and winter. Verified Booking.com Jan-2027
 *  standard snapshot applied all dates; C10 management 700;
 *  C7/C12 658 verified exact Airbnb 657.50x2=1315 (12-14 Jan 2027);
 *  C6 873 verified exact Airbnb 1-3 May 2027. All 17 priced. */
export const FLAT_PRICES: Record<string, number> = {
  'centrico-1':620,'centrico-2':735,'centrico-3':735,'centrico-4':735,
  'centrico-5':702,'centrico-6':873,'centrico-7':658,'centrico-8':661,'centrico-9':744,
  'centrico-10':700,'centrico-11':744,'centrico-12':658,
  'centrico-13':744,'centrico-14':744,
  'centrico-15':669,'centrico-16':669,'centrico-17':599,
};
export interface NightPrice { priceMad: number|null; label: string; verified: boolean }
export function verifiedNightPrice(slug: string, _date: string): NightPrice {
  const priceMad = FLAT_PRICES[slug];
  if (priceMad != null)
    return { priceMad, label: slug === 'centrico-10'
      ? 'Tarif management approuvé' : 'Tarif unique toute l’année', verified: true };
  return { priceMad: null, label: 'Tarif à confirmer par notre équipe', verified: false };
}
export const isSeasonallyUnconfirmed = (slug: string) => FLAT_PRICES[slug] == null;
