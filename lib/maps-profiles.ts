// Google Maps profiles of the two CENTRICO buildings (management-owned
// listings, checked 2026-12-16). Website-side linking only: the site
// points to the profiles (schema hasMap/sameAs + visible links); the
// profiles themselves are never claimed or edited from here.
// Geo = coordinates shown in each profile's own Maps URL.
// Note: the Centrico 2 profile displays "Lt 54" while the confirmed
// site address is Rue Florencia Lt 74 — site address is preserved
// as-is; the discrepancy is management's to confirm, never guessed.
export const MAPS_PROFILES: Record<string, { url: string; latitude: number; longitude: number }> = {
  'centrico-1': {
    url: 'https://www.google.com/maps/place/N+64,+H%C3%B4tel+Centrico+1,+Av.+Tariq+Ibn+Ziad,+Tangier+90000/@35.7614532,-5.8030825,17z/data=!4m9!1m2!2m1!1sCentrico+Hospitality+Tanger!3m5!1s0xd0b8140d5954967:0xcb68429561ab7983!8m2!3d35.7614532!4d-5.8030825!16s%2Fg%2F11vr3dl33r',
    latitude: 35.7614532,
    longitude: -5.8030825,
  },
  'centrico-2': {
    url: 'https://www.google.com/maps/place/B+LOT,+H%C3%B4tel+Centrico+2,+B+LT+54,+54+Florencia+St,+Tangier+90000/@35.7588365,-5.8220992,17z/data=!4m9!1m2!2m1!1sCentrico+Bendiban+Tanger!3m5!1s0xd0b8748a877bbd7:0xdfd3c30b3ccc3a1c!8m2!3d35.7588365!4d-5.8220992!16s%2Fg%2F11wh3kncn2',
    latitude: 35.7588365,
    longitude: -5.8220992,
  },
};

/** Schema fragment linking a building to its Maps profile. No
 *  aggregateRating: Maps ratings stay on Maps (sourced-ratings policy). */
export function mapsProfileLd(slug: string) {
  const m = MAPS_PROFILES[slug];
  if (!m) return {};
  return {
    hasMap: m.url,
    sameAs: [m.url],
    geo: { '@type': 'GeoCoordinates', latitude: m.latitude, longitude: m.longitude },
  };
}
