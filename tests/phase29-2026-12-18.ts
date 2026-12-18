import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (n: string, c: boolean) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const dict = readFileSync('lib/i18n/dict.ts', 'utf8');
const land = readFileSync('lib/i18n/landings.ts', 'utf8');
const landing = readFileSync('components/views/LandingView.tsx', 'utf8');
const apt = readFileSync('components/views/ApartmentView.tsx', 'utf8');
const prop = readFileSync('components/views/PropertyView.tsx', 'utf8');
const seed = readFileSync('lib/seed.ts', 'utf8');
// Arabic P1
ok('AR direct FAQ', dict.includes('كيف يتم حجز شقة مباشرة في طنجة؟'));
ok('AR family FAQ', dict.includes('هل توجد شقق عائلية في طنجة؟'));
ok('AR family meta price', land.includes('شقق عائلية للكراء اليومي في طنجة من 599 إلى 873 درهمًا لليلة'));
ok('AR centre anchorLabel', land.includes("anchorLabel: 'شقق مفروشة في وسط طنجة للكراء اليومي'"));
ok('AR luxe+romantic anchorLabels', land.includes("anchorLabel: 'شقق مفروشة فاخرة في طنجة'") && land.includes("anchorLabel: 'إقامة رومانسية في طنجة'"));
ok('Phase16 anchors exact', apt.includes("'شقق مفروشة في الإدريسية، طنجة'") && apt.includes("'شقق مفروشة في بندبان، طنجة'"));
// English P1
ok('EN direct FAQ', dict.includes('How does direct apartment booking in Tangier work?'));
ok('EN family FAQ', dict.includes('Do you have family apartments in Tangier?'));
ok('EN family meta price', land.includes('599 to 873 MAD per night, equipped kitchen, direct booking'));
ok('EN centre short-stay meta', land.includes('Short-stay furnished apartments in central Tangier'));
// French defend: home title/H1 frozen, no FR anchorLabels added (homepage untouched)
ok('FR home title frozen', dict.includes("metaTitle: 'Appartements meublés à Tanger | CENTRICO'"));
ok('FR H1 frozen', dict.includes("heroTitleA: 'Appartements meublés'"));
ok('no FR anchorLabel', !/anchorLabel: 'Appartements/.test(land) && !land.includes("anchorLabel: 'Séjour"));
// Spanish P2 anchors (wording measured, not rewritten)
ok('ES anchorLabels', land.includes("anchorLabel: 'Apartamentos familiares en Tánger'") && land.includes("anchorLabel: 'Apartamentos amueblados céntricos en Tánger'") && land.includes("anchorLabel: 'Apartamentos turísticos de lujo en Tánger'") && land.includes("anchorLabel: 'Estancia romántica en Tánger'"));
ok('ES property anchors', landing.includes('Apartamentos amueblados en Idrissia, Tánger') && landing.includes('Apartamentos amueblados en Bendiban, Tánger'));
ok('ES turistico wording intact', dict.includes('Apartamentos turísticos amueblados en Tánger en alquiler por días'));
// Internal linking property -> family/centre/guide, FR excluded
ok('property contextual links', prop.includes("lang !== 'fr'") && prop.includes("p('/appartements-famille-tanger')") && prop.includes("p('/appartements-centre-tanger')") && prop.includes("p('/guide-tanger')"));
// Truth guards
ok('no invented SLA/cancellation', !dict.includes('réponse sous') && !dict.includes('الرد خلال') && !dict.includes('reply within'));
ok('Phase13 ask-us cue removed with Phase29 release', !apt.includes('unit_details_ask') && !apt.includes('disputedNote') && !apt.includes('Demander ce détail') && !dict.includes('unit_details_ask'));
ok('prices seed intact', seed.includes("'centrico-1': 620") && seed.includes("'centrico-17': 599"));
console.log(`\n${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
