// Phase 21: no unsupported exact Bendiban count in public copy (4 langs).
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (name: string, ok: boolean) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); };
const src = (p: string) => readFileSync(p, 'utf8');
const publicFiles = [
  'components/views/PropertyView.tsx', 'components/views/HomeView.tsx', 'lib/i18n/index.ts', 'lib/i18n/guide-compare.ts',
  'lib/i18n/about.ts', 'lib/i18n/landings.ts', 'lib/editorial.ts', 'lib/seo.ts',
  'lib/seo-keywords.ts', 'lib/assistant-copy.ts',
];
const countRe = /13 (appartements|apartamentos|apartments|شقة)|\btreize\b|\btrece\b|\bthirteen\b|ثلاث عشرة/i;
for (const f of publicFiles) check(`no Bendiban 13-count in ${f}`, !countRe.test(src(f)));
const pv = src('components/views/PropertyView.tsx');
check('FR neutral meta', pv.includes('Appartements meublés à Bendiban, Tanger, jusqu’à 5 voyageurs'));
check('ES neutral meta', pv.includes('Apartamentos amueblados en Bendiban, Tánger, hasta 5 huéspedes'));
check('count chip gated off centrico-2', pv.includes("slug !== 'centrico-2'"));
check('lead neutral centrico-2', pv.includes("slug === 'centrico-2'"));
const seed = src('lib/seed.ts');
check('seed neutral description value', seed.includes('Appart-hôtel à Bendiban, Tanger : appartements meublés,'));
check('seed fix key for stored treize string', /treize appartements meublés[^']*': 'Appart-hôtel à Bendiban, Tanger : appartements meublés/.test(seed));
check('Phase16 anchors preserved', src('components/views/ApartmentView.tsx').includes('شقق مفروشة في الإدريسية، طنجة') && src('components/views/ApartmentView.tsx').includes('شقق مفروشة في بندبان، طنجة'));
console.log(`phase21: ${pass} pass, ${fail} fail`);
if (fail) process.exit(1);
