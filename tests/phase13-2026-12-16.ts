// Phase 13 cue removal (owner decision 2026-12-18): the honest
// "ask us" cue is removed from production with the Phase 29 release.
// Disputed/building specs stay omitted; C10/C11 gates stay intact.
// Source-level, no DB. Prices and Phase 11 H1 must stay exact.
import { readFileSync } from 'node:fs';
import { BUILDING_TO_CONFIRM, DISPUTED_SPECS } from '../lib/editorial';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, detail = '') => {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.error(`FAIL  ${name} ${detail}`); };
};

const view = readFileSync('components/views/ApartmentView.tsx', 'utf8');
ok('ask-us copy removed x4 languages',
  !view.includes('Un détail précis compte pour votre séjour')
  && !view.includes('Does one specific detail matter for your stay')
  && !view.includes('هل يهمكم تفصيل محدد لإقامتكم')
  && !view.includes('¿Un detalle concreto es importante para su estancia'));
ok('ask-us CTA and tracking removed',
  !view.includes('Demander ce détail')
  && !view.includes('Ask about this detail')
  && !view.includes('اسألوا عن هذا التفصيل')
  && !view.includes('Preguntar por este detalle')
  && !view.includes('unit_details_ask')
  && !view.includes('disputedNote')
  && !view.includes('hasToConfirm'));
ok('disputed spec omissions preserved',
  view.includes("!disputed.includes('bedrooms')")
  && view.includes("!disputed.includes('beds')")
  && view.includes("!disputed.includes('surface')"));
ok('C10/C11 building gate preserved in schema',
  view.includes('!BUILDING_TO_CONFIRM.has(unit.slug)'));

// Affected units are exactly the omitted-spec set: C2 surface,
// C10 bedrooms+building, C11 building, C12-C15 beds.
const affected = new Set([
  ...Object.keys(DISPUTED_SPECS), ...BUILDING_TO_CONFIRM,
]);
ok('affected units exactly C2,C10,C11,C12,C13,C14,C15',
  JSON.stringify([...affected].sort()) === JSON.stringify(
    ['centrico-10', 'centrico-11', 'centrico-12', 'centrico-13',
     'centrico-14', 'centrico-15', 'centrico-2']),
  [...affected].join(','));

// Prices exact (seed snapshot, no DB import).
const seed = readFileSync('lib/seed.ts', 'utf8');
const snap = seed.match(/BOOKING_PRICE_SNAPSHOT[^=]*= \{([^}]*)\}/)![1];
const prices = [...snap.matchAll(/'centrico-(\d+)': (\d+)/g)]
  .sort((a, b) => Number(a[1]) - Number(b[1])).map((m) => Number(m[2]));
ok('17 prices exact',
  JSON.stringify(prices) === JSON.stringify(
    [620, 735, 735, 735, 702, 873, 658, 661, 744, 700, 744, 658, 744, 744, 669, 669, 599]),
  prices.join(','));

// Phase 11 H1 x4 preserved.
const dict = readFileSync('lib/i18n/dict.ts', 'utf8');
for (const s of ["heroTitleA: 'Appartements meublés'", "heroTitleA: 'Furnished apartments'",
  "heroTitleA: 'شقق مفروشة'", "heroTitleA: 'Apartamentos amueblados'"])
  ok(`H1 preserved ${s}`, dict.includes(s));

console.log(`phase13-cue-removal: ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
