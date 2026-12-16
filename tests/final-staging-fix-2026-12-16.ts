// Final staging fix 2026-12-16 (live-review): calendar honesty (no OTA
// iCal feeds active => no live/central-calendar availability claim),
// cancellation pending owner approval (no 7-day/first-night promise),
// invariants preserved, disputed specs still omitted.
import { readFileSync } from 'node:fs';
import { BOOKING_PRICE_SNAPSHOT } from '../lib/seed';
import { DISPUTED_SPECS } from '../lib/editorial';

let pass = 0, fail = 0;
const ok = (c: boolean, n: string) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const read = (p: string) => readFileSync(p, 'utf8');
const dict = read('lib/i18n/dict.ts');
const policy = read('lib/i18n/policy.ts');
const assistant = read('lib/assistant-copy.ts');
const llms = read('public/llms.txt');
const pub = dict + policy + assistant + llms;

// 1. No central/live calendar availability claim in any language.
ok(!/calendrier central|central calendar|calendario central|تقويمنا المركزي|calendar-based|libre au calendrier|free on our calendar|شاغرة في تقويمنا|libre en el calendario/i.test(pub),
  'no central-calendar live-availability claim (FR/EN/AR/ES + llms)');
for (const s of [
  'Disponibilité sous réserve de confirmation manuelle par l’administration',
  'Availability subject to manual confirmation by our team',
  'التوفر رهن التأكيد اليدوي من الإدارة',
  'Disponibilidad sujeta a confirmación manual por la administración',
]) ok(dict.includes(s), `manual-confirmation availability note: ${s.slice(0, 40)}…`);
ok(llms.includes('subject to manual confirmation') && llms.includes('not live-synced'),
  'llms: availability manual, not live-synced');

// 2. Cancellation pending: no deadline/fee promise; neutral wording x4.
ok(!/7 jours|7 days before|7 أيام|7 días|première nuit est due|first night is due|تُستحق الليلة الأولى|se deberá la primera noche|annulation gratuite|free cancellation|إلغاء مجاني|الإلغاء مجاني|cancelación gratuita/i.test(pub),
  'no 7-day/first-night/free-cancellation public promise');
for (const s of [
  'Les conditions d’annulation sont confirmées par l’administration lors de la réservation',
  'Cancellation conditions are confirmed by our team at booking',
  'تؤكد الإدارة شروط الإلغاء عند الحجز',
  'Las condiciones de cancelación las confirma la administración al reservar',
]) ok(dict.includes(s) && policy.includes(s), `pending cancellation in dict+policy: ${s.slice(0, 40)}…`);
ok(llms.includes('no cancellation deadline or fee is published'), 'llms cancellation pending');

// 3. Invariants: prices, pets, addresses, manual confirmation, pay arrival.
const expected: Record<string, number> = {
  'centrico-1': 620, 'centrico-2': 735, 'centrico-3': 735, 'centrico-4': 735,
  'centrico-5': 702, 'centrico-6': 873, 'centrico-7': 658, 'centrico-8': 661,
  'centrico-9': 744, 'centrico-10': 700, 'centrico-11': 744, 'centrico-12': 658,
  'centrico-13': 744, 'centrico-14': 744, 'centrico-15': 669, 'centrico-16': 669,
  'centrico-17': 599,
};
ok(JSON.stringify(BOOKING_PRICE_SNAPSHOT) === JSON.stringify(expected), 'all 17 prices unchanged (C10=700)');
for (const s of ['Animaux non autorisés', 'Pets are not allowed',
  'الحيوانات الأليفة غير مسموح بها', 'No se admiten mascotas'])
  ok(pub.includes(s), `pets prohibited: ${s}`);
ok(pub.includes('Rue Florencia Lt 74') && pub.includes('Bendiban'), 'CENTRICO 2 Bendiban address present');
ok(pub.includes('Av Tarik Ibn Ziad') && pub.includes('Idrissia'), 'CENTRICO 1 Idrissia address present');
ok(/Paiement à l’arrivée|Payment on arrival|الدفع عند الوصول|Pago a la llegada/.test(dict),
  'payment on arrival copy present');

// 4. Disputed specs still omitted (no exact Booking listing verified).
ok(DISPUTED_SPECS['centrico-10']?.includes('bedrooms') === true, 'C10 bedrooms disputed/omitted');
for (const slug of ['centrico-12', 'centrico-13', 'centrico-14', 'centrico-15'])
  ok(DISPUTED_SPECS[slug]?.includes('beds') === true, `${slug} beds disputed/omitted`);

console.log(`\n${pass}/${pass + fail}`);
if (fail) process.exit(1);
