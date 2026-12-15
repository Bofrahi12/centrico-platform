// Safe corrections from docs/DATA-VERIFICATION-2026-12-13.md (user
// approved safe-only 2026-12-13): sourced Airbnb disclosures + Airbnb
// rating-date refresh. Conflicts stay untouched / «à confirmer».
import {
  AIRBNB_RATING_CHECKED_AT, CONSTRUCTION_UNITS, airbnbRatingCheckedAt,
  constructionCopy, houseRuleCopy, safetyCopy,
} from '../lib/disclosures';
import { AUDIT_UNITS } from '../lib/seed';
import { CONDITIONS } from '../lib/i18n/policy';
import { DISPUTED_SPECS, BUILDING_TO_CONFIRM, lux } from '../lib/editorial';
import { RATINGS } from '../components/format';

let passed = 0, failed = 0;
function check(name: string, ok: boolean, detail = '') {
  if (ok) { passed++; console.log(`  ✓ ${name}`); }
  else { failed++; console.log(`  ✗ ${name} ${detail}`); }
}

const LANGS = ['fr', 'en', 'ar', 'es'] as const;
const slugs = AUDIT_UNITS.map((u) => u.slug);

// House rule: 16 fetched units, C4 narrower, C2 excluded (inaccessible).
check('house rule present for 17 units incl C2 (live 2026-12-15)',
  slugs.filter((s) => houseRuleCopy(s)).length === 17 && houseRuleCopy('centrico-2') !== null);
check('house rule C4 narrower (no friends) all languages',
  LANGS.every((l) => !/amis|friends|الأصدقاء|amigos/.test(houseRuleCopy('centrico-4')![l])));
check('house rule standard mentions same-gender friends all languages',
  LANGS.every((l) => /même sexe|same-gender|نفس الجنس|mismo sexo/.test(houseRuleCopy('centrico-1')![l])));

// Construction: Bendiban units 5–17 only, auto-expires after 31 Dec 2026.
check('construction units = 5..17 (13)',
  CONSTRUCTION_UNITS.size === 13 &&
  [...CONSTRUCTION_UNITS].every((s) => Number(s.replace('centrico-', '')) >= 5));
check('construction shown 2026-12-13, hidden 2027-01-01 and on Idrissia',
  !!constructionCopy('centrico-5', '2026-12-13') &&
  constructionCopy('centrico-5', '2027-01-01') === null &&
  constructionCopy('centrico-1', '2026-12-13') === null);
check('construction copy carries 31 Dec + 10–18 all languages',
  LANGS.every((l) => /31/.test(constructionCopy('centrico-17', '2026-12-13')![l]) &&
    /10/.test(constructionCopy('centrico-17', '2026-12-13')![l])));

// Safety disclosure: 16 units, C2 excluded.
check('safety copy 17 units incl C2, smoke+CO all languages',
  slugs.filter((s) => safetyCopy(s)).length === 17 && safetyCopy('centrico-2') !== null &&
  LANGS.every((l) => /fumée|smoke|دخان|humo/.test(safetyCopy('centrico-16')![l])));

// Rating dates: Airbnb refreshed 13/12, Booking stored date untouched.
check('airbnb date = 2026-12-13 except C2 fallback',
  AIRBNB_RATING_CHECKED_AT === '2026-12-13' &&
  airbnbRatingCheckedAt('centrico-1', '2026-12-11') === '2026-12-13' &&
  airbnbRatingCheckedAt('centrico-2', '2026-12-11') === '2026-12-11');
check('seed: Booking-rated units keep 2026-12-11 stored date',
  AUDIT_UNITS.filter((u) => u.bookingRating != null)
    .every((u) => u.ratingsCheckedAt === '2026-12-11'));
check('seed: Airbnb-only units store 2026-12-13',
  AUDIT_UNITS.filter((u) => u.bookingRating == null && u.airbnbRating != null)
    .every((u) => u.ratingsCheckedAt === '2026-12-13'));
check('home RATINGS dates per platform',
  RATINGS.filter((r) => r.source === 'Booking.com').every((r) => r.checkedAt === '2026-12-11') &&
  RATINGS.filter((r) => r.source === 'Airbnb').every((r) => r.checkedAt === '2026-12-13'));
check('hero proof date splits Booking 11/12 vs Airbnb 13/12 all languages',
  LANGS.every((l) => lux(l, 'heroProofDate').includes('11/12/2026') ||
    lux(l, 'heroProofDate').includes('11 Dec 2026')) &&
  LANGS.every((l) => lux(l, 'heroProofDate').includes('13/12/2026') ||
    lux(l, 'heroProofDate').includes('13 Dec 2026')));

// Policy page carries both disclosures in all 4 languages, C2 excepted.
for (const l of LANGS) {
  const text = JSON.stringify(CONDITIONS[l].blocks);
  check(`conditions ${l}: house rule + safety + C2 exception`,
    /Airbnb/.test(text) && /Centrico 2|سنتريكو 2/.test(text) &&
    /fumée|smoke|دخان|humo/.test(text));
}

// Conflicts untouched: disputed specs + provisional building flags kept.
check('disputed specs kept C10/C14/C15 (+C2 surface); C8/C12 resolved 2026-12-15',
  !DISPUTED_SPECS['centrico-12'] && !DISPUTED_SPECS['centrico-8'] &&
  JSON.stringify(DISPUTED_SPECS['centrico-10']) === '["bedrooms"]' &&
  JSON.stringify(DISPUTED_SPECS['centrico-14']) === '["beds"]' &&
  JSON.stringify(DISPUTED_SPECS['centrico-15']) === '["beds"]');
check('building-to-confirm kept 6/7/8/10/11',
  [...BUILDING_TO_CONFIRM].sort().join(',') ===
  'centrico-10,centrico-11,centrico-6,centrico-7,centrico-8');

console.log(`\nsafe-corrections: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
