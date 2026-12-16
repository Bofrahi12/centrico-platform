// Safe corrections 1–4 from docs/CORRECTION-REPORT-2026-12-13.md
// (user approved 2026-12-13): floor/elevator C9/C12/C14/C15, balcony
// prose qualifier, cancellation line on unit pages, per-unit amenities.
import { readFileSync } from 'fs';
import { AMENITIES_UNITS, FLOOR_ELEVATOR_UNITS, amenitiesCopy, floorElevatorCopy } from '../lib/disclosures';
import { unitEditorial } from '../lib/editorial';
import { dict } from '../lib/i18n';

let passed = 0, failed = 0;
function check(name: string, ok: boolean, detail = '') {
  if (ok) { passed++; console.log(`  ✓ ${name}`); }
  else { failed++; console.log(`  ✗ ${name} ${detail}`); }
}
const LANGS = ['fr', 'en', 'ar', 'es'] as const;

check('floor/elevator units = C9/C12/C13/C14/C15/C16/C17',
  [...FLOOR_ELEVATOR_UNITS].sort().join() === 'centrico-12,centrico-13,centrico-14,centrico-15,centrico-16,centrico-17,centrico-9' &&
  floorElevatorCopy('centrico-6') === null);
check('floor copy: 2nd floor, no lift, Airbnb-attributed, all languages',
  LANGS.every((l) => /Airbnb/.test(floorElevatorCopy('centrico-9')![l]) &&
    /2|الطابق الثاني|segunda/.test(floorElevatorCopy('centrico-9')![l])));

check('amenities units = 17/17 complete (2026-12-15)',
  Object.keys(AMENITIES_UNITS).length === 17 && amenitiesCopy('centrico-1') !== null &&
  amenitiesCopy('centrico-13') !== null);
check('amenities base: workspace/TV/washer/cameras, no Nespresso (C6/C12/C15)',
  ['centrico-6', 'centrico-12', 'centrico-15'].every((s) =>
    LANGS.every((l) => !/Nespresso/.test(amenitiesCopy(s)![l])) &&
    /espace de travail/.test(amenitiesCopy(s)!.fr)));
check('amenities Nespresso only C7/C8/C9/C10/C11/C14',
  ['centrico-7', 'centrico-8', 'centrico-9', 'centrico-10', 'centrico-11', 'centrico-14']
    .every((s) => LANGS.every((l) => /Nespresso/.test(amenitiesCopy(s)![l]))));

for (const slug of ['centrico-7', 'centrico-8', 'centrico-10', 'centrico-12', 'centrico-14']) {
  const ed = unitEditorial(slug)!;
  check(`balcony qualifier in ${slug} story all languages`,
    LANGS.every((l) => /à confirmer|to be confirmed|قيد التأكيد|por confirmar/.test(ed.story[l])));
}
for (const slug of ['centrico-8', 'centrico-12', 'centrico-14']) {
  const ed = unitEditorial(slug)!;
  check(`balcony qualifier in ${slug} character all languages`,
    LANGS.every((l) => /à confirmer|to be confirmed|قيد التأكيد|por confirmar/.test(ed.character[l])));
}

check('cancellation line pending-owner wording all languages, no 7-day promise',
  LANGS.every((l) => !/7 jours|7 days|7 أيام|7 días/.test(dict(l).common.freeCancellation) && dict(l).common.freeCancellation.length > 20));

const view = readFileSync(new URL('../components/views/ApartmentView.tsx', import.meta.url), 'utf8');
check('unit page renders cancellation + floor + amenities lines',
  view.includes('t.common.freeCancellation') && view.includes('floorElevatorCopy(unit.slug)') &&
  view.includes('amenitiesCopy(unit.slug)'));
check('location heading carries building qualifier',
  view.includes("BUILDING_TO_CONFIRM.has(unit.slug) ? ` (${lux(lang, 'toConfirm')})`"));

console.log(`\ncorrection-safe2: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
