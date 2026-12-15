// Organic Growth V1.0 tests: FAQ generators, schema builders, event
// allowlist, sitemap/robots/guide content invariants (no DB needed
// except the event recorder on a temp DB).
import { execSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-org-')), 'test.db');

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name} ${detail}`); }
}

async function main() {
  const Seo = await import('../lib/seo');
  const { GUIDE_COMPARE } = await import('../lib/i18n/guide-compare');

  // Unit FAQs: unique per unit, disputed specs never asserted
  const c12 = Seo.unitFaqs('fr', {
    name: 'Centrico 12', propertyName: 'CENTRICO 2',
    address: 'Rue Florencia Lt 74, Bendiban', city: 'Tanger',
    capacity: 3, bedrooms: 1, bedroomsDisputed: true,
    hasTerrace: false, balconyToConfirm: true, priceMad: null,
  });
  const c4 = Seo.unitFaqs('fr', {
    name: 'Centrico 4', propertyName: 'CENTRICO 1',
    address: 'Av Tarik Ibn Ziad N°64, Idrissia', city: 'Tanger',
    capacity: 5, bedrooms: 2, bedroomsDisputed: false,
    hasTerrace: true, balconyToConfirm: false, priceMad: 679,
  });
  check('unit faqs: 6 each, names embedded, answers differ',
    c12.length === 6 && c4.length === 6 &&
    c12[0].q.includes('Centrico 12') && c4[0].a.includes('5 voyageurs') &&
    c12[0].a !== c4[0].a);
  check('unit faqs: disputed bedrooms not asserted, balcony honest',
    !/1 chambre/.test(c12[0].a) && /confirmation exacte est en cours/.test(c12[4].a));
  check('unit faqs: confirmed terrace + indicative price only where verified',
    /dispose d’une terrasse/.test(c4[4].a) && /679 Dirham marocain \(MAD\)/.test(c4[3].a) &&
    !/\d+ MAD/.test(c12[3].a));
  check('unit faqs: parking honest, pay on arrival, distances verified only',
    /Pas de parking|pas de parking/.test(c12[5].a) &&
    /payez à l’arrivée/.test(c12[2].a) && /11 km/.test(c12[1].a) &&
    /2,5 km/.test(c12[1].a));
  for (const lang of ['fr', 'ar', 'en', 'es'] as const) {
    const f = Seo.unitFaqs(lang, {
      name: 'Centrico 5', propertyName: 'CENTRICO 2', address: 'Rue Florencia Lt 74, Bendiban',
      city: 'Tanger', capacity: 3, bedrooms: 1, bedroomsDisputed: false,
      hasTerrace: false, balconyToConfirm: true, priceMad: null,
    });
    check(`unit faqs ${lang}: all Q/A non-empty`, f.every((x) => x.q.length > 5 && x.a.length > 20));
  }

  // Building FAQs
  const b = Seo.buildingFaqs('en', {
    name: 'CENTRICO 2', district: 'Bendiban',
    address: 'Rue Florencia Lt 74, Bendiban', city: 'Tangier',
    unitNames: ['Centrico 5', 'Centrico 9', 'Centrico 17'], maxGuests: 5,
    otherName: 'CENTRICO 1', otherDistrict: 'Idrissia',
  });
  check('building faqs: units listed, Idrissia-vs-Bendiban answer present',
    b.length === 4 && b[1].a.includes('Centrico 17') &&
    /four generous two-bedroom/.test(b[2].a) && /65 m²/.test(b[2].a));

  // Schema builders: no ratings/prices/geo anywhere
  const org = JSON.stringify(Seo.organizationLd('fr'));
  const faq = JSON.stringify(Seo.faqLd(c4));
  check('schema: org has @id/phone/sameAs, no rating/geo/price',
    org.includes('#organization') && org.includes('+212660021117') &&
    !/aggregateRating|geo|priceRange/.test(org + faq));
  check('schema: faq parses and mirrors visible Q/A',
    JSON.parse(faq).mainEntity[0].name === c4[0].q);
  const crumbs = Seo.breadcrumbLd(
    [{ name: 'Accueil', path: '/' }, { name: 'CENTRICO 1', path: '/proprietes/centrico-1' }], 'ar');
  check('schema: breadcrumb localized to /ar',
    crumbs.itemListElement[1].item === 'https://centrico.ma/ar/proprietes/centrico-1');

  // Compare guide: trilingual, internal links, no invented prices/ratings
  for (const lang of ['fr', 'ar', 'en', 'es'] as const) {
    const g = GUIDE_COMPARE[lang];
    const text = JSON.stringify(g);
    check(`compare guide ${lang}: meta + links + no price/rating claims`,
      g.metaTitle.length > 10 && g.metaDescription.length > 50 &&
      text.includes('/proprietes/centrico-1') && text.includes('/guide-tanger') &&
      !/\d+\s*(MAD|DH|€|\$)/.test(text) && !/9,\d\/10|4,\d+★/.test(text));
  }

  // Sitemap/robots/llms invariants from source
  const sitemap = readFileSync('app/sitemap.ts', 'utf8');
  check('sitemap: compare guide in, reservation (noindex) out, no fake lastmod',
    sitemap.includes('/guide-idrissia-bendiban') &&
    !sitemap.includes("path: '/reservation'") && !sitemap.includes('lastModified: now'));
  const robots = readFileSync('app/robots.ts', 'utf8');
  check('robots: AI crawlers allowed, admin/api disallowed, confirmation meta-noindex crawlable',
    robots.includes('GPTBot') && robots.includes('PerplexityBot') &&
    robots.includes("'/admin'") && !robots.includes("'/reservation/confirmation'") && robots.includes('centrico.ma/sitemap.xml'));
  const llms = readFileSync('public/llms.txt', 'utf8');
  check('llms: compare guide + confirmed/needs-confirmation split',
    llms.includes('guide-idrissia-bendiban') &&
    llms.includes('Needs confirmation') && llms.includes('90060'));

  // Ratings honesty (REDESIGN-2026 P0): note text is keyed to its rating,
  // never index-coupled; a Booking score can never carry a Google note.
  const { RATINGS } = await import('../components/format');
  const { dict } = await import('../lib/i18n');
  for (const lang of ['fr', 'ar', 'en', 'es'] as const) {
    const notes = dict(lang).ratings.notes;
    check(`ratings ${lang}: every note names its own source, none says Google`,
      RATINGS.every((r) => notes[r.noteKey].includes(r.source)) &&
      !Object.values(notes).some((n) => /google/i.test(n)));
  }

  // Events: new funnel names allowlisted, junk rejected (temp DB)
  execSync('npx tsx scripts/seed.ts', { stdio: 'pipe', env: process.env });
  const S = await import('../lib/stats');
  check('events: landing/building/form-start recorded',
    await S.recordEvent('landing_view', '', 'fr') &&
    await S.recordEvent('building_view', 'centrico-1', 'fr') &&
    await S.recordEvent('booking_form_start', 'centrico-4', 'fr'));
  check('events: junk still rejected', !(await S.recordEvent('page_view_evil', '', 'fr')));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
