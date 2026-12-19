import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (n: string, c: boolean) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const seo = readFileSync('lib/seo.ts', 'utf8');
const home = readFileSync('components/views/HomeView.tsx', 'utf8');
const prop = readFileSync('components/views/PropertyView.tsx', 'utf8');
const policy = readFileSync('components/views/PolicyView.tsx', 'utf8');
const contact = readFileSync('components/views/ContactView.tsx', 'utf8');
const stats = readFileSync('lib/stats.ts', 'utf8');
const dict = readFileSync('lib/i18n/dict.ts', 'utf8');
// Entity consistency (why brand/precise intent wins: one entity everywhere)
ok('org alternateName aliases', seo.includes("alternateName: ['CENTRICO', 'Centrico Tanger', 'سنتريكو للضيافة']"));
ok('price range constant honest', seo.includes("PRICE_RANGE = '599-873 MAD'"));
ok('home lodging priceRange', home.includes("priceRange: '599-873 MAD'"));
ok('property priceRange from unit prices', prop.includes('priceRange:') && prop.includes('base_price_mad'));
ok('no aggregate rating invented', !seo.includes('aggregateRating') && !home.includes('aggregateRating'));
// GA4/first-party funnel segmentation: contact is not a landing
ok('contact_view emitted', contact.includes('event="contact_view"'));
ok('contact_view allowlisted', stats.includes("'contact_view'"));
ok('contact not landing_view', !contact.includes('event="landing_view"'));
// Guide internal linking: descriptive anchors x4 to money pages + buildings
ok('guide family anchor x4', ['شقق عائلية بغرفتين في طنجة','Two-bedroom family apartments in Tangier','Apartamentos familiares de dos dormitorios en Tánger','Appartements familiaux deux-chambres à Tanger'].every(x=>policy.includes(x)));
ok('guide romantic anchor x4', ['إقامة رومانسية في طنجة','Romantic stay in Tangier','Estancia romántica en Tánger','Séjour romantique à Tanger'].every(x=>policy.includes(x)));
ok('guide building anchors', policy.includes("/proprietes/centrico-1") && policy.includes("/proprietes/centrico-2") && policy.includes('سنتريكو 1 — الإدريسية') && policy.includes('سنتريكو 2 — بندبان'));
ok('guide luxe anchor kept', policy.includes('/appartements-luxe-tanger'));
// Frozen guards
ok('FR home title/H1 frozen', dict.includes("metaTitle: 'Appartements meublés à Tanger | CENTRICO'") && dict.includes("heroTitleA: 'Appartements meublés'"));
ok('no instant/cheaper claim added', !policy.includes('confirmation instantanée') && !home.includes('moins cher'));
console.log(`\n${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
