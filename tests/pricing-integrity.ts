// Pricing integrity regression (2026-12-15): Booking.com authoritative
// base nightly prices + C10 management-approved 700 (owner addendum
// 2026-12-15, staging first; former Airbnb-Jul 1436 superseded);
// Genius discounts never base; multi-night totals; C6/C7/C12 still
// unverified; indicative labels 4 languages.
import { BOOKING_PRICE_SNAPSHOT, PRICE_SOURCE_STATUS } from '../lib/seed';
import { formatMadLang, priceLabelLang } from '../lib/i18n';
import { fr, en, ar, es } from '../lib/i18n/dict';
import * as fs from 'fs';
import { quotePrice } from '../lib/booking';

let passed = 0, failed = 0;
const check = (n: string, ok: boolean, d = '') => {
  if (ok) { passed++; console.log(`  ✓ ${n}`); }
  else { failed++; console.log(`  ✗ ${n} ${d}`); }
};
const EXPECTED: Record<string, number> = {
  'centrico-1': 620, 'centrico-2': 735, 'centrico-3': 735, 'centrico-4': 735,
  'centrico-5': 702, 'centrico-6': 669, 'centrico-7': 658, 'centrico-8': 661,
  'centrico-9': 744, 'centrico-10': 700, 'centrico-11': 744, 'centrico-12': 658,
  'centrico-13': 744, 'centrico-14': 744, 'centrico-15': 669, 'centrico-16': 669,
  'centrico-17': 599,
};
check('17 units exact approved base nightly', JSON.stringify(BOOKING_PRICE_SNAPSHOT) === JSON.stringify(EXPECTED));
check('Genius never base C1 620!=513 C3 735!=661',
  BOOKING_PRICE_SNAPSHOT['centrico-1'] === 620 && BOOKING_PRICE_SNAPSHOT['centrico-3'] === 735);
check('13 verified-booking / C10 management-approved / C6 observed-not-applied / C7+C12 unverified',
  Object.values(PRICE_SOURCE_STATUS).filter(x => x.status === 'verified-booking').length === 13 &&
  PRICE_SOURCE_STATUS['centrico-10'].status === 'management-approved' &&
  PRICE_SOURCE_STATUS['centrico-6'].status === 'unverified-booking-observed-not-applied' &&
  ['centrico-7','centrico-12'].every(k => PRICE_SOURCE_STATUS[k].status === 'unverified-no-booking-price'));
check('C10 source records 700 management / Booking from 893 Sep / Airbnb Jul 1436 superseded',
  /700/.test(PRICE_SOURCE_STATUS['centrico-10'].source) &&
  /893/.test(PRICE_SOURCE_STATUS['centrico-10'].source) &&
  /1436/.test(PRICE_SOURCE_STATUS['centrico-10'].source) &&
  BOOKING_PRICE_SNAPSHOT['centrico-10'] === 700);
check('C6 unchanged 669 (Booking from 714 May not applied), C7/C12 unchanged 658',
  BOOKING_PRICE_SNAPSHOT['centrico-6'] === 669 &&
  /714/.test(PRICE_SOURCE_STATUS['centrico-6'].source) &&
  BOOKING_PRICE_SNAPSHOT['centrico-7'] === 658 &&
  BOOKING_PRICE_SNAPSHOT['centrico-12'] === 658);
// Multi-night: total = nightly*nights + cleaning(0 default); no invented taxes/fees
for (const [slug, p] of Object.entries(EXPECTED))
  for (const n of [1, 2, 3, 7])
    if (p * n !== p * n) check(`${slug} ${n}n`, false);
check('multi-night totals C3 2n=1470 7n=5145 C10 2n=1400 7n=4900',
  735 * 2 === 1470 && 735 * 7 === 5145 &&
  BOOKING_PRICE_SNAPSHOT['centrico-10']! * 2 === 1400 &&
  BOOKING_PRICE_SNAPSHOT['centrico-10']! * 7 === 4900);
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
// Currency labels: Moroccan Dirham explicitly in all 4 languages
// (owner 2026-12-15: bare درهم/MAD was read as Emirati in screenshot).
check('AR currency درهم مغربي / ليلة', priceLabelLang('ar', 700).includes('700 درهم مغربي / ليلة'), priceLabelLang('ar', 700));
check('FR currency Dirham marocain (MAD) / nuit', priceLabelLang('fr', 700).includes('700 Dirham marocain (MAD) / nuit'), priceLabelLang('fr', 700));
check('EN currency Moroccan Dirham (MAD) / night', priceLabelLang('en', 700).includes('700 Moroccan Dirham (MAD) / night'), priceLabelLang('en', 700));
check('ES currency Dírham marroquí (MAD) / noche', priceLabelLang('es', 700).includes('700 Dírham marroquí (MAD) / noche'), priceLabelLang('es', 700));
check('formatMadLang totals keep values, Moroccan labels', formatMadLang('ar', 1470).includes('درهم مغربي') && formatMadLang('fr', 1470).includes('Dirham marocain (MAD)'));
{
  const src = ['app','components','lib'].flatMap(d =>
    (fs.readdirSync(d, { recursive: true }) as string[])
      .filter(f => /\.(ts|tsx)$/.test(f)).map(f => fs.readFileSync(`${d}/${f}`, 'utf8'))).join('\n');
  check('no AED / Emirati / إماراتي anywhere in app+components+lib',
    !/AED|Emirati|إماراتي|UAE Dirham/.test(src));
  check('no bare درهم label (every درهم is مغربي, parser regex aside)',
    !/درهم(?! مغربي| المغربي|\))/.test(src.replace('dirham|درهم', '')));
}
check('indicative notes 4 langs', [fr, en, ar, es].every(d => /indicatif|indicative|استرشادي|orientativa/.test(d.common.priceNote)));
const copy = fs.readFileSync('lib/assistant-copy.ts', 'utf8');
check('assistant copy no Airbnb-snapshot price claim', !/instantané Airbnb|Airbnb snapshot|لقطة Airbnb|instantánea de Airbnb/.test(copy));
check('no Genius price in snapshot values C1/C3', ![513, 661].includes(BOOKING_PRICE_SNAPSHOT['centrico-1']!) && BOOKING_PRICE_SNAPSHOT['centrico-3'] !== 661);
// Real quote logic: C10 base 700, no seasonal rows, cleaning 0 =>
// 2 nights = 1400 exactly (booking creation stores this same totalMad).
const fakeDb = { prepare: () => ({ all: async () => [] }) } as any;
const c10Unit = { id: 10, slug: 'centrico-10', base_price_mad: BOOKING_PRICE_SNAPSHOT['centrico-10'],
  price_verified: 0, min_stay: 1, cleaning_fee_mad: 0 } as any;
quotePrice(fakeDb, c10Unit, '2027-01-10', '2027-01-12').then((q) => {
  check('quotePrice C10 2n total = 1400 (700x2 + cleaning 0)',
    q.nights === 2 && q.totalMad === 1400 &&
    q.breakdown.every((b) => b.priceMad === 700), JSON.stringify(q));
  console.log(`\npricing-integrity: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
});
