// Management-confirmed facts relayed 2026-12-13: Airbnb prices,
// free cancellation until 7 days before arrival, free street parking
// (not private to the building).
import { AIRBNB_PRICE_SNAPSHOT } from '../lib/seed';
import { CONDITIONS, ANNULATION } from '../lib/i18n/policy';
import { fr, en, ar, es } from '../lib/i18n/dict';
import { cancellationFeeMad } from '../lib/flags';
const DICT = { fr, en, ar, es };

let passed = 0, failed = 0;
function check(name: string, ok: boolean, detail = '') {
  if (ok) { passed++; console.log(`  ✓ ${name}`); }
  else { failed++; console.log(`  ✗ ${name} ${detail}`); }
}
const LANGS = ['fr', 'en', 'ar', 'es'] as const;

// Prices: 16 priced, C10 null (unavailable on Airbnb sampled dates).
const entries = Object.entries(AIRBNB_PRICE_SNAPSHOT);
check('snapshot covers 17 units', entries.length === 17);
check('16 units priced, C10 null',
  entries.filter(([, v]) => v != null).length === 16 &&
  AIRBNB_PRICE_SNAPSHOT['centrico-10'] === null);
check('all prices sane MAD/night',
  entries.every(([, v]) => v == null || (v >= 300 && v <= 1500)));

// Parking + cancellation copy in every language (dict + policy docs).
const dictText = (l: typeof LANGS[number]) => JSON.stringify(DICT[l]);
const policyText = (l: typeof LANGS[number]) =>
  JSON.stringify(CONDITIONS[l]) + JSON.stringify(ANNULATION[l]);
const street = /rue|street|الشارع|calle/;
const sevenDays = /7 jours|7 days|7 أيام|7 días/;
for (const l of LANGS) {
  check(`${l}: street parking in dict+policy`,
    street.test(dictText(l)) && street.test(policyText(l)));
  check(`${l}: no on-site parking claim`,
    !/Pas de parking sur place|No on-site parking|لا يوجد موقف سيارات في عين المكان|Sin aparcamiento en el establecimiento/
      .test(dictText(l) + policyText(l)));
  check(`${l}: free cancellation 7 days in dict+policy`,
    sevenDays.test(dictText(l)) && sevenDays.test(policyText(l)));
  check(`${l}: freeCancellation booking copy present`,
    sevenDays.test(DICT[l].common.freeCancellation));
}

// Late terms: first night due (standard hotel practice).
const firstNight = /première nuit est due|first night is due|تُستحق الليلة الأولى|se deberá la primera noche/;
for (const l of LANGS) {
  check(`${l}: first-night late terms in dict+policy`,
    firstNight.test(dictText(l)) && firstNight.test(policyText(l)));
  check(`${l}: no unspecified-terms wording left`,
    !/conditions applicables sont précisées|applicable terms are specified|تُحدد الإدارة الشروط المطبقة|precisará las condiciones aplicables/
      .test(dictText(l) + policyText(l)));
}
const rules = { freeCancellationDays: 7, lateFeePercent: 0,
  noShowFeePercent: 0, lateFeeMode: 'first_night' as const, configured: true };
check('fee: free at >=7 days',
  cancellationFeeMad(rules, 2000, '2027-01-20', '2027-01-13', 'cancel', 4) === 0);
check('fee: late cancel = first night (2000/4)',
  cancellationFeeMad(rules, 2000, '2027-01-20', '2027-01-14', 'cancel', 4) === 500);
check('fee: no-show = first night',
  cancellationFeeMad(rules, 2000, '2027-01-20', '2027-01-20', 'no_show', 4) === 500);

console.log(`\nmanagement-facts: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
