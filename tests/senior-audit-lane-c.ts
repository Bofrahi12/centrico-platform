// Senior audit lane C (SEO/GEO/perf/data/i18n, 2026-12-13) regression
// tests: metadata length guards, schema honesty (disputed postal code,
// provisional building), per-unit rating dates, seed ↔ management-links
// IDs, llms.txt currency, dictionary parity. Pure/source checks, no DB.
// Usage: npm run test:lane-c
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name} ${detail}`); }
}
const src = (rel: string) => readFileSync(join(process.cwd(), rel), 'utf8');

async function main() {
  const I = await import('../lib/i18n');
  const SEO = await import('../lib/seo');
  const { LANDINGS } = await import('../lib/i18n/landings');
  const { AUDIT_UNITS } = await import('../lib/seed');
  const { BUILDING_TO_CONFIRM, DISPUTED_SPECS } = await import('../lib/editorial');

  // pageMetadata: long absolute titles drop brand suffix, hreflang intact.
  const long = I.pageMetadata({
    lang: 'es', path: '/appartements/centrico-6', absoluteTitle: true,
    title: 'Centrico 6 — Apartamento amueblado de 2 dormitorios 5 huéspedes Tánger | CENTRICO',
    description: 'x',
  });
  const longTitle = (long.title as { absolute: string }).absolute;
  check('meta: >65 title drops | CENTRICO suffix', !longTitle.endsWith('CENTRICO') && longTitle.length <= 70, longTitle);
  const short = I.pageMetadata({
    lang: 'fr', path: '/contact', absoluteTitle: true,
    title: 'Contact | CENTRICO', description: 'x',
  });
  check('meta: short title keeps suffix',
    (short.title as { absolute: string }).absolute === 'Contact | CENTRICO');
  check('meta: canonical + 5 hreflang',
    long.alternates?.canonical === 'https://centrico.ma/es/appartements/centrico-6' &&
    Object.keys(long.alternates?.languages ?? {}).length === 5);

  // Schema honesty: disputed postal code never emitted.
  const addr = SEO.postalAddress({ address: 'Rue Florencia Lt 74, Bendiban', city: 'Tanger', postalCode: '90000', lang: 'fr' });
  check('schema: postalAddress omits disputed postalCode', !('postalCode' in addr));
  check('schema: no postalCode in HomeView LD', !src('components/views/HomeView.tsx').includes('postalCode:'));
  check('schema: provisional units omit address/containedInPlace',
    src('components/views/ApartmentView.tsx').includes('property && !BUILDING_TO_CONFIRM.has(unit.slug)'));
  check('schema: property containsPlace omits provisional units',
    src('components/views/PropertyView.tsx').includes('units.filter((u) => !BUILDING_TO_CONFIRM.has(u.slug))'));
  check('schema: organization claims 17 units, no rating/price',
    JSON.stringify(SEO.organizationLd('fr')).includes('17 appartements') &&
    !/aggregateRating|priceRange/.test(JSON.stringify(SEO.organizationLd('en'))));

  // Rating dates per unit (13/12 units must not read 11/12).
  check('rating date fr 13/12', I.ratingDateLabel('fr', '2026-12-13') === '13/12/2026');
  check('rating date en', I.ratingDateLabel('en', '2026-12-13') === '13 Dec 2026');
  check('rating checked label es', I.ratingCheckedLabel('es', '2026-12-13') === 'consultada el 13/12/2026');
  const checked13 = AUDIT_UNITS.filter((u) => u.ratingsCheckedAt === '2026-12-13').map((u) => u.slug);
  check('seed: Airbnb-only units checked 2026-12-13 (Booking-rated keep 11/12)',
    JSON.stringify(checked13) === JSON.stringify(
      ['centrico-6', 'centrico-7', 'centrico-8', 'centrico-9', 'centrico-10', 'centrico-11', 'centrico-12', 'centrico-13', 'centrico-14']),
    checked13.join(','));
  for (const rel of ['components/views/ApartmentView.tsx', 'components/Sections.tsx']) {
    check(`${rel}: no hardcoded ratingCheckedShort`, !src(rel).includes("lux(lang, 'ratingCheckedShort')"));
  }
  check('dict: rating templates use {date}',
    (['fr', 'ar', 'en', 'es'] as const).every((l) =>
      I.DICTS[l].unit.ratingBooking.includes('{date}') &&
      I.DICTS[l].unit.ratingAirbnb.includes('{date}')));

  // Meta description lengths: landings + home ≤160 all languages.
  for (const landing of LANDINGS) {
    for (const lang of I.LANGS) {
      const d = landing.copy[lang].metaDescription;
      check(`landing ${landing.slug} ${lang} meta ≤160`, d.length <= 160, `${d.length}`);
    }
  }
  for (const lang of I.LANGS) {
    check(`home ${lang} meta ≤160`, I.DICTS[lang].home.metaDescription.length <= 160,
      `${I.DICTS[lang].home.metaDescription.length}`);
  }
  check('copy: no Dix-treize typo',
    !src('lib/i18n/dict.ts').includes('Dix-treize') &&
    !src('lib/i18n/landings.ts').includes('Dix-treize'));
  check('copy: family landing counts 8 two-bedrooms',
    LANDINGS.find((l) => l.slug === 'appartements-famille-tanger')!.copy.fr.metaDescription.includes('huit'));

  // Seed ↔ management-links-2026-12-13.md IDs (Airbnb + Booking hotel_id).
  const mgmt = src('management-links-2026-12-13.md');
  for (const u of AUDIT_UNITS) {
    const n = u.slug.replace('centrico-', '');
    const air = new RegExp(`\\| C${n} \\| (\\d+) \\|`).exec(mgmt)?.[1];
    check(`mgmt ${u.slug} airbnb id matches seed`, air === u.airbnbListingId, `${air} vs ${u.airbnbListingId}`);
  }
  const bookingSection = mgmt.split('Booking hotel_ids')[1] ?? '';
  for (const u of AUDIT_UNITS) {
    const n = u.slug.replace('centrico-', '');
    const bid = new RegExp(`\\| C${n} \\| (\\d+|NONE) \\|`).exec(bookingSection)?.[1];
    check(`mgmt ${u.slug} booking hotel_id matches seed`,
      (bid === 'NONE' ? null : bid) === u.bookingHotelId, `${bid} vs ${u.bookingHotelId}`);
  }

  // Disputed/provisional flags still wired.
  check('flags: BUILDING_TO_CONFIRM = 6,7,8,10,11',
    JSON.stringify([...BUILDING_TO_CONFIRM].sort()) ===
    JSON.stringify(['centrico-10', 'centrico-11', 'centrico-6', 'centrico-7', 'centrico-8']));
  check('flags: C8/C12 resolved 2026-12-15, C10 bedrooms, C14/C15 beds, C2 surface disputed',
    !DISPUTED_SPECS['centrico-12'] && !DISPUTED_SPECS['centrico-8'] &&
    DISPUTED_SPECS['centrico-10'].join() === 'bedrooms' &&
    DISPUTED_SPECS['centrico-14'].join() === 'beds' &&
    DISPUTED_SPECS['centrico-15'].join() === 'beds' &&
    DISPUTED_SPECS['centrico-2'].join() === 'surface');

  // llms.txt currency: launched, 17 units, no asserted postal code.
  const llms = src('public/llms.txt');
  check('llms: 17 units + launched note, no staging-noindex claim',
    llms.includes('Units (17)') && llms.includes('live and indexable') &&
    !llms.includes('until centrico.ma launches'));
  check('llms: postal code flagged, not asserted in header',
    !/Tanger 90000\)/.test(llms) && llms.includes('Postal code to be confirmed'));

  // Sitemap/robots contract (source-level; live crawl in audit doc).
  check('sitemap: 31 paths × 4 langs documented',
    src('app/sitemap.ts').includes('124 URLs'));
  check('robots: AI crawlers allowed, admin/api disallowed, sitemap set',
    src('app/robots.ts').includes('GPTBot') &&
    src('app/robots.ts').includes("'/admin'") &&
    src('app/robots.ts').includes('https://centrico.ma/sitemap.xml'));
  check('middleware: noindex only off centrico.ma',
    src('middleware.ts').includes("host !== 'centrico.ma'"));

  // Dictionary parity all languages.
  const flatten = (o: unknown, prefix = '', out = new Map<string, string>()) => {
    if (typeof o === 'string') out.set(prefix, o);
    else if (Array.isArray(o)) o.forEach((v, i) => flatten(v, `${prefix}[${i}]`, out));
    else if (o && typeof o === 'object') {
      for (const [k, v] of Object.entries(o)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
    }
    return out;
  };
  const frFlat = flatten(I.DICTS.fr);
  for (const lang of ['ar', 'en', 'es'] as const) {
    const flat = flatten(I.DICTS[lang]);
    check(`dict ${lang}: ${frFlat.size} keys, none empty`,
      flat.size === frFlat.size && [...flat.values()].every((v) => v.trim().length > 0));
  }

  console.log(`\n${pass} pass, ${fail} fail`);
  if (fail) process.exit(1);
}
main();
