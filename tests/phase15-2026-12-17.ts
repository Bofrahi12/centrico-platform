import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (n: string, c: boolean) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const view = readFileSync('components/views/ApartmentView.tsx', 'utf8');
const dict = readFileSync('lib/i18n/dict.ts', 'utf8');
const llms = readFileSync('public/llms.txt', 'utf8');
// Phase 15 R1: Arabic contextual property anchors, inside building gate
ok('AR Idrissia anchor', view.includes('شقق مفروشة في الإدريسية، طنجة'));
ok('AR Bendiban anchor', view.includes('شقق مفروشة في بندبان، طنجة'));
ok('anchor gated C10/C11', view.includes('property && !BUILDING_TO_CONFIRM.has(unit.slug)') && view.indexOf('BUILDING_TO_CONFIRM.has(unit.slug)') < view.indexOf('شقق مفروشة في الإدريسية'));
ok('non-AR anchor unchanged', view.includes(': property.name}'));
ok('href unchanged', view.includes('href={p(`/proprietes/${property.slug}`)}'));
// Protected wins / facts
ok('AR home title preserved', dict.includes('شقق مفروشة في طنجة للكراء باليوم | CENTRICO'));
ok('Lt 74 preserved llms', llms.includes('Lt 74'));
ok('cancellation pending llms', llms.includes('no cancellation deadline or fee is published'));
for (const p of ['620', '735', '702', '873', '658', '661', '744', '700', '669', '599']) ok('price llms ' + p, llms.includes(p));
console.log(`\n${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
