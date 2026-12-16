/** Owner/team final 2026-12-16: staging 17 flat prices, all dates. */
export const FLAT_PRICES: Record<string, number> = {
  'centrico-1':620,'centrico-2':735,'centrico-3':735,'centrico-4':735,
  'centrico-5':702,'centrico-6':873,'centrico-7':658,'centrico-8':661,
  'centrico-9':744,'centrico-10':700,'centrico-11':744,'centrico-12':658,
  'centrico-13':744,'centrico-14':744,'centrico-15':669,'centrico-16':669,
  'centrico-17':599,
};
export const JAN_2027_PRICES = FLAT_PRICES;
export interface NightPrice { priceMad: number|null; label: string; verified: boolean }
export function verifiedNightPrice(slug: string, _date: string): NightPrice {
  const priceMad = FLAT_PRICES[slug];
  return priceMad == null
    ? { priceMad: null, label: 'Tarif CENTRICO', verified: false }
    : { priceMad, label: 'Tarif CENTRICO', verified: true };
}
export const isSeasonallyUnconfirmed = (_slug: string) => false;
