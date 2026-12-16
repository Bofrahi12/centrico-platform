// Phase 7 lane A (2026-12-16): homepage first-screen facts x4,
// C10/C11 building-to-confirm gating, contact typo, mobile textarea.
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (c: boolean, n: string) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'} ${n}`); };
const dict = readFileSync('lib/i18n/dict.ts', 'utf8');
const apt = readFileSync('components/views/ApartmentView.tsx', 'utf8');
const home = readFileSync('components/views/HomeView.tsx', 'utf8');
const css = readFileSync('app/globals.css', 'utf8');

// Hero sub x4: districts + 599-873 range + manual confirmation + pay arrival.
for (const s of [
  'Deux adresses à Idrissia et Bendiban, dix-sept appartements de 599 à 873 MAD la nuit : réservation directe, confirmation par l’administration, paiement à l’arrivée.',
  'Two addresses in Idrissia and Bendiban, seventeen apartments from 599 to 873 MAD a night: direct booking, team confirmation, payment on arrival.',
  'عنوانان في الإدريسية وبندبان، وسبع عشرة شقة مفروشة من 599 إلى 873 درهمًا لليلة: حجز مباشر، تأكيد من الإدارة، والدفع عند الوصول.',
  'Dos direcciones en Idrissia y Bendiban, diecisiete apartamentos de 599 a 873 MAD por noche: reserva directa, confirmación de la administración, pago a la llegada.',
]) ok(dict.includes(s), `heroSub facts: ${s.slice(0, 32)}…`);
// Official-site eyebrow x4.
for (const s of ['Site officiel · Apparthôtel', 'Official site · Luxury aparthotel',
  'الموقع الرسمي · شقق فندقية', 'Sitio oficial · Apartahotel'])
  ok(dict.includes(s), `official eyebrow: ${s}`);
// No urgency/scarcity/instant-confirmation claims introduced in hero copy.
ok(!/plus que \d|only \d+ left|instant confirmation|confirmation instantanée/i.test(
  dict.split('heroSub')[1]?.slice(0, 300) ?? ''), 'no urgency/instant claim in FR heroSub');
// Contact practical-note double period fixed (FR/EN/ES; AR was clean).
ok(!dict.includes('non autorisés..') && !dict.includes('not allowed..') &&
  !dict.includes('mascotas..'), 'practicalNote double period gone');
// C10/C11 gating: located text + map section + home card label/address.
ok(apt.includes('property && !BUILDING_TO_CONFIRM.has(unit.slug)\n                    ? tpl(t.unit.located'),
  'apartment located text gated for building-to-confirm');
ok(apt.includes('property && !BUILDING_TO_CONFIRM.has(unit.slug) && (\n          <section className="section tint v3-unit-location">'),
  'apartment map section gated for building-to-confirm');
ok(home.includes('ed && !BUILDING_TO_CONFIRM.has(u.slug)') &&
  home.includes('prop && !BUILDING_TO_CONFIRM.has(u.slug)'),
  'home collection label/address gated for building-to-confirm');
// Mobile: textarea joins 16px inputs (iOS focus zoom), tap targets intact.
ok(css.includes('.field input,.field select,.field textarea{min-height:52px;font-size:16px}'),
  'mobile form fields 16px incl. textarea');
console.log(`phase7-lane-a: ${pass}/${pass + fail}`);
if (fail) process.exit(1);
