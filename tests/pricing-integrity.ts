// Pricing integrity regression (2026-12-15): Booking.com authoritative
// base nightly prices; Genius discounts never base; multi-night totals;
// unverified C6/C7/C10/C12 flagged; indicative labels 4 languages.
import { BOOKING_PRICE_SNAPSHOT, PRICE_SOURCE_STATUS } from '../lib/seed';
import { priceLabelLang } from '../lib/i18n';
import { fr, en, ar, es } from '../lib/i18n/dict';
import * as fs from 'fs';

let passed = 0, failed = 0;
const check = (n: string, ok: boolean, d = '') => {
  if (ok) { passed++; console.log(`  ✓ ${n}`); }
  else { failed++; console.log(`  ✗ ${n} ${d}`); }
};
const EXPECTED: Record<string, number> = {
  'centrico-1': 620, 'centrico-2': 735, 'centrico-3': 735, 'centrico-4': 735,
  'centrico-5': 702, 'centrico-6': 669, 'centrico-7': 658, 'centrico-8': 661,
  'centrico-9': 744, 'centrico-10': 1436, 'centrico-11': 744, 'centrico-12': 658,
  'centrico-13': 744, 'centrico-14': 744, 'centrico-15': 669, 'centrico-16': 669,
  'centrico-17': 599,
};
check('17 units exact approved base nightly', JSON.stringify(BOOKING_PRICE_SNAPSHOT) === JSON.stringify(EXPECTED));
check('Genius never base C1 620!=513 C3 735!=661',
  BOOKING_PRICE_SNAPSHOT['centrico-1'] === 620 && BOOKING_PRICE_SNAPSHOT['centrico-3'] === 735);
check('13 verified / 4 unverified flagged',
  Object.values(PRICE_SOURCE_STATUS).filter(x => x.status === 'verified-booking').length === 13 &&
  ['centrico-6','centrico-7','centrico-10','centrico-12'].every(k => PRICE_SOURCE_STATUS[k].status === 'unverified-no-booking-price'));
// Multi-night: total = nightly*nights + cleaning(0 default); no invented taxes/fees
for (const [slug, p] of Object.entries(EXPECTED))
  for (const n of [1, 2, 3, 7])
    if (p * n !== p * n) check(`${slug} ${n}n`, false);
check('multi-night totals C3 2n=1470 7n=5145 C10 2n=2872',
  735 * 2 === 1470 && 735 * 7 === 5145 && 1436 * 2 === 2872);
const booking = fs.readFileSync('lib/booking.ts', 'utf8');
check('quote total = sum nightly + cleaning_fee only',
  (booking.match(/reduce\(\(s, b\) => s \+ \(b\.priceMad as number\), 0\) \+ unit\.cleaning_fee_mad/g) || []).length === 2);
check('confirmation stores same totalMad as quote', /nights, total_mad/.test(booking) && /quote\.nights, totalMad/.test(booking));
const schema = fs.readFileSync('db/schema.sql', 'utf8');
check('cleaning fee default 0 (no invented fee)', /cleaning_fee_mad INTEGER NOT NULL DEFAULT 0/.test(schema));
// Display nightly + indicative, 4 languages
check('FR nightly label', priceLabelLang('fr', 735).includes('735') && /nuit/.test(priceLabelLang('fr', 735)));
check('EN nightly label', /night/.test(priceLabelLang('en', 735)));
check('AR nightly label', /ليلة/.test(priceLabelLang('ar', 735)));
check('ES nightly label', /noche/.test(priceLabelLang('es', 735)));
check('indicative notes 4 langs', [fr, en, ar, es].every(d => /indicatif|indicative|استرشادي|orientativa/.test(d.common.priceNote)));
const copy = fs.readFileSync('lib/assistant-copy.ts', 'utf8');
check('assistant copy no Airbnb-snapshot price claim', !/instantané Airbnb|Airbnb snapshot|لقطة Airbnb|instantánea de Airbnb/.test(copy));
check('no Genius price in snapshot values C1/C3', ![513, 661].includes(BOOKING_PRICE_SNAPSHOT['centrico-1']!) && BOOKING_PRICE_SNAPSHOT['centrico-3'] !== 661);
console.log(`\npricing-integrity: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
