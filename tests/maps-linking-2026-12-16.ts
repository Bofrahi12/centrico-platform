// Maps linking 2026-12-16: website-side only link to management-owned
// Google Maps profiles. No aggregateRating from Maps, site address
// preserved (Lt 74), invariants intact.
import { readFileSync } from 'fs';
import { MAPS_PROFILES, mapsProfileLd } from '../lib/maps-profiles';
import { organizationLd } from '../lib/seo';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean) => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`); };

for (const slug of ['centrico-1', 'centrico-2']) {
  const ld: any = mapsProfileLd(slug);
  ok(`${slug} hasMap`, ld.hasMap === MAPS_PROFILES[slug].url && ld.hasMap.includes('google.com/maps/place'));
  ok(`${slug} sameAs`, Array.isArray(ld.sameAs) && ld.sameAs[0] === MAPS_PROFILES[slug].url);
  ok(`${slug} geo`, ld.geo?.['@type'] === 'GeoCoordinates' && typeof ld.geo.latitude === 'number');
  ok(`${slug} no aggregateRating`, !('aggregateRating' in ld));
  JSON.parse(JSON.stringify(ld)); ok(`${slug} JSON serializable`, true);
}
const org: any = organizationLd('fr');
ok('org sameAs both maps', org.sameAs.includes(MAPS_PROFILES['centrico-1'].url) && org.sameAs.includes(MAPS_PROFILES['centrico-2'].url));

const prop = readFileSync('components/views/PropertyView.tsx', 'utf8');
ok('property schema spread', prop.includes('...mapsProfileLd(property.slug)'));
ok('property visible link x4 label', prop.includes('شوفنا في Google Maps') && prop.includes('Voir sur Google Maps') && prop.includes('See us on Google Maps') && prop.includes('Ver en Google Maps'));
const home = readFileSync('components/views/HomeView.tsx', 'utf8');
ok('home department spread', home.includes('...mapsProfileLd(prop.slug)'));
const chrome = readFileSync('components/Chrome.tsx', 'utf8');
ok('footer maps links both', chrome.includes("MAPS_PROFILES['centrico-1'].url") && chrome.includes("MAPS_PROFILES['centrico-2'].url"));
ok('footer Lt 74 preserved', chrome.includes('Rue Florencia Lt 74'));
const llms = readFileSync('public/llms.txt', 'utf8');
ok('llms both profiles', llms.includes('0xd0b8140d5954967') && llms.includes('0xd0b8748a877bbd7'));
ok('llms Lt 74 preserved, no Lt 54 assertion outside URL', llms.includes('Rue Florencia Lt 74') && !llms.replace(/https:\/\/\S+/g, '').includes('Lt 54'));
ok('llms cancellation pending', llms.includes('no cancellation deadline or fee is published'));
ok('llms honest calendar', llms.includes('not live-synced'));
for (const price of [620,735,702,873,658,661,744,700,669,599]) ok(`llms price ${price}`, llms.includes(`${price} MAD/night`));
ok('llms pets prohibited', llms.includes('Pets are strictly prohibited'));

console.log(`\n${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);
