// Final owner policy 2026-12-14: Booking.com authoritative prices,
// plus owner addendum 2026-12-15: C10 management-approved 700
// (staging first). Free cancellation until 7 days before arrival,
// free street parking
// (not private to the building).
import { BOOKING_PRICE_SNAPSHOT, PRICE_SOURCE_STATUS } from '../lib/seed';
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

// Prices: Booking.com authoritative; 13 verified-booking, C10
// management-approved 700, C6/C7/C12 verified-airbnb (unchanged).
const entries = Object.entries(BOOKING_PRICE_SNAPSHOT);
check('snapshot covers 17 units', entries.length === 17);
check('14 units priced, C6/C7/C12 null', entries.filter(([,v])=>v!=null).length===14);
check('13 verified-booking, C10 management-approved 700, C6 unverified, C7/C12 verified-airbnb',
  Object.values(PRICE_SOURCE_STATUS).filter((x) => x.status === 'verified-booking').length === 13 &&
  PRICE_SOURCE_STATUS['centrico-10'].status === 'management-approved' &&
  BOOKING_PRICE_SNAPSHOT['centrico-10'] === 700 &&
  PRICE_SOURCE_STATUS['centrico-6'].status.startsWith('unverified') &&
  BOOKING_PRICE_SNAPSHOT['centrico-6'] === null &&
  ['centrico-7','centrico-12'].every((k) => PRICE_SOURCE_STATUS[k].status.startsWith('unverified')));
check('all prices sane MAD/night',
  entries.every(([, v]) => v == null || (v >= 300 && v <= 1500)));

// Parking + cancellation copy in every language (dict + policy docs).
const dictText = (l: typeof LANGS[number]) => JSON.stringify(DICT[l]);
const policyText = (l: typeof LANGS[number]) =>
  JSON.stringify(CONDITIONS[l]) + JSON.stringify(ANNULATION[l]);
const street = /rue|street|الشارع|calle/;
const sevenDays = /7 jours|7 days|7 أيام|7 días/;
const pendingCancel = /confirmées par l’administration lors de la réservation|confirmed by our team at booking|تؤكد الإدارة شروط الإلغاء عند الحجز|confirma la administración al reservar/;
for (const l of LANGS) {
  check(`${l}: street parking in dict+policy`,
    street.test(dictText(l)) && street.test(policyText(l)));
  check(`${l}: no on-site parking claim`,
    !/Pas de parking sur place|No on-site parking|لا يوجد موقف سيارات في عين المكان|Sin aparcamiento en el establecimiento/
      .test(dictText(l) + policyText(l)));
  check(`${l}: cancellation pending wording in dict+policy, no 7-day promise`,
    pendingCancel.test(dictText(l)) && pendingCancel.test(policyText(l)) && !sevenDays.test(dictText(l)+policyText(l)));
  check(`${l}: freeCancellation booking copy pending, no 7-day promise`,
    !sevenDays.test(DICT[l].common.freeCancellation) && DICT[l].common.freeCancellation.length > 20);
}

// Late terms: NOT owner-approved for publication (2026-12-16); internal
// fee logic below unchanged, public copy must not promise first night.
const firstNight = /première nuit est due|first night is due|تُستحق الليلة الأولى|se deberá la primera noche/;
for (const l of LANGS) {
  check(`${l}: no first-night promise in dict+policy`,
    !firstNight.test(dictText(l)) && !firstNight.test(policyText(l)));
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
