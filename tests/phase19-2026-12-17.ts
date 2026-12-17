import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (n: string, c: boolean) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const dict = readFileSync('lib/i18n/dict.ts', 'utf8');
const land = readFileSync('lib/i18n/landings.ts', 'utf8');
const landing = readFileSync('components/views/LandingView.tsx', 'utf8');
const apt = readFileSync('components/views/ApartmentView.tsx', 'utf8');
const prop = readFileSync('components/views/PropertyView.tsx', 'utf8');
// AR
ok('AR landing anchors', landing.includes('شقق مفروشة في الإدريسية، طنجة') && landing.includes('شقق مفروشة في بندبان، طنجة'));
ok('AR family anchorLabel', land.includes("anchorLabel: 'شقق عائلية للكراء اليومي في طنجة'"));
ok('AR centre/luxe titles', land.includes('شقق مفروشة في وسط طنجة للكراء اليومي | CENTRICO') && land.includes('شقق مفروشة فاخرة في طنجة | CENTRICO'));
ok('AR Bendiban meta no count', prop.includes('شقق مفروشة في بندبان بطنجة، حتى 5 ضيوف، بصور حقيقية'));
ok('AR short stay sentence', dict.includes('شقق للإقامة القصيرة والكراء باليوم في طنجة'));
ok('Phase16 anchors preserved', apt.includes('شقق مفروشة في الإدريسية، طنجة'));
// FR freeze + A2
ok('FR home title frozen', dict.includes("metaTitle: 'Appartements meublés à Tanger | CENTRICO'"));
ok('FR H1 frozen', dict.includes("heroTitleA: 'Appartements meublés'"));
ok('FR A2 intro', dict.includes('Chaque appartement meublé à Tanger se réserve en réservation directe'));
ok('FR A2 FAQ', dict.includes('un appartement meublé à Tanger en location courte durée, en réservation directe'));
ok('FR familial price/night', land.includes('599 à 873 MAD la nuit'));
// EN
ok('EN unit anchors gated', apt.includes('Furnished apartments in Idrissia, Tangier') && apt.includes('!BUILDING_TO_CONFIRM.has(unit.slug)'));
ok('EN landing anchors', landing.includes('Furnished apartments in Bendiban, Tangier'));
ok('EN property title grammar', prop.includes('Furnished Apartments in ${district}, Tangier'));
ok('EN Bendiban meta no count', prop.includes('Furnished apartments in Bendiban, Tangier, up to 5 guests, with real photos'));
ok('EN short-stay meta+family', dict.includes('Furnished short-stay apartments in Tangier') && land.includes('short stay in Tangier, you are not looking'));
// ES
ok('ES turistico meta', dict.includes('Apartamentos turísticos amueblados en Tánger en alquiler por días'));
ok('ES reservar intro', dict.includes('Si busca reservar un apartamento en Tánger sin intermediarios'));
ok('ES hotel FAQ no barato', dict.includes('¿Es un hotel o apartamentos turísticos?') && !dict.includes('hotel barato'));
ok('ES family por dias price', land.includes('599 a 873 MAD por noche'));
// Blockers untouched
ok('no cancellation deadline invented', !dict.includes('7 días antes') && !land.includes('annulation gratuite jusqu'));
console.log(`\n${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
