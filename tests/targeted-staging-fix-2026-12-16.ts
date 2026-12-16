// Targeted staging fix 2026-12-16: C10/C14/C15 evidence, construction
// extension, safety, and unchanged owner-confirmed invariants.
import { readFileSync } from 'node:fs';
import { AUDIT_UNITS, BOOKING_PRICE_SNAPSHOT } from '../lib/seed';
import { DISPUTED_SPECS } from '../lib/editorial';
import {
  CONSTRUCTION_NOTICE_END, CONSTRUCTION_UNITS, constructionCopy, safetyCopy,
} from '../lib/disclosures';
import { unitFaqs } from '../lib/seo';

let pass = 0, fail = 0;
const ok = (c: boolean, n: string) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const U = (slug: string) => AUDIT_UNITS.find((u) => u.slug === slug)!;
const LANGS = ['fr', 'en', 'ar', 'es'] as const;

// Preserved internal values; disputed fields stay omitted as fact.
ok(U('centrico-10').capacity === 5 && U('centrico-10').beds === 4, 'C10 capacity 5 / beds 4 preserved');
ok(DISPUTED_SPECS['centrico-10']?.includes('bedrooms') === true, 'C10 bedrooms disputed/omitted');
ok(U('centrico-14').capacity === 3 && U('centrico-14').bedrooms === 1, 'C14 capacity 3 / 1 bedroom');
ok(DISPUTED_SPECS['centrico-14']?.includes('beds') === true, 'C14 beds disputed/omitted');
ok(U('centrico-15').capacity === 3 && U('centrico-15').bedrooms === 1 && U('centrico-15').sizeM2 === 40, 'C15 capacity 3 / 1 bedroom / 40m2');
ok(DISPUTED_SPECS['centrico-15']?.includes('beds') === true, 'C15 beds disputed/omitted');

// All 13 exact Bendiban Airbnb listings re-checked 2026-12-16 state
// works 01/11-10/01 10:00-18:00.
ok(CONSTRUCTION_NOTICE_END === '2027-01-10' && CONSTRUCTION_UNITS.size === 13, 'construction end 2027-01-10, 13 units');
for (const slug of CONSTRUCTION_UNITS) {
  const copy = constructionCopy(slug, '2026-12-16')!;
  ok(LANGS.every((l) => /10/.test(copy[l]) && /2027/.test(copy[l])), `${slug} construction Jan 2027 x4 langs`);
  ok(constructionCopy(slug, '2027-01-10') !== null && constructionCopy(slug, '2027-01-11') === null, `${slug} construction auto-hide`);
}
ok(constructionCopy('centrico-1', '2026-12-16') === null, 'no construction notice Idrissia');

// Safety disclosure preserved (exact C10 Airbnb: both unavailable).
ok(LANGS.every((l) => /fumée|smoke|دخان|humo/.test(safetyCopy('centrico-10')![l])), 'C10 smoke disclosure x4 langs');
ok(LANGS.every((l) => /monoxyde|carbon-monoxide|أول أكسيد الكربون|monóxido/.test(safetyCopy('centrico-10')![l])), 'C10 CO disclosure x4 langs');

// Owner-confirmed flat prices unchanged.
const expected: Record<string, number> = {
  'centrico-1': 620, 'centrico-2': 735, 'centrico-3': 735, 'centrico-4': 735,
  'centrico-5': 702, 'centrico-6': 873, 'centrico-7': 658, 'centrico-8': 661,
  'centrico-9': 744, 'centrico-10': 700, 'centrico-11': 744, 'centrico-12': 658,
  'centrico-13': 744, 'centrico-14': 744, 'centrico-15': 669, 'centrico-16': 669,
  'centrico-17': 599,
};
ok(JSON.stringify(BOOKING_PRICE_SNAPSHOT) === JSON.stringify(expected), 'all 17 prices unchanged');

// FAQ consistency: C10 FAQ must not assert bedroom count; manual
// confirmation + payment on arrival in every language.
for (const l of LANGS) {
  const faqs = unitFaqs(l, {
    name: 'Centrico 10', propertyName: 'CENTRICO 2',
    address: 'Rue Florencia Lt 74, Bendiban', city: 'Tanger',
    capacity: 5, bedrooms: 2, bedroomsDisputed: true,
    hasTerrace: false, balconyToConfirm: true, priceMad: 700,
  });
  const text = faqs.map((f) => `${f.q} ${f.a}`).join(' ');
  ok(!/2 chambres|2 bedrooms|2 غرفة|2 dormitorios/.test(text), `C10 FAQ no bedroom claim ${l}`);
  ok(/700/.test(text) && /Florencia Lt 74/.test(text), `C10 FAQ price/Bendiban ${l}`);
}

// Pets prohibition preserved; cancellation now pending owner approval
// (2026-12-16): no 7-day/first-night public promise.
const dict = readFileSync('lib/i18n/dict.ts', 'utf8');
const policy = readFileSync('lib/i18n/policy.ts', 'utf8');
for (const s of ['Animaux non autorisés', 'Pets are not allowed', 'الحيوانات الأليفة غير مسموح بها', 'No se admiten mascotas']) {
  ok(dict.includes(s) || policy.includes(s), `pets prohibition: ${s}`);
}
ok(!/7 jours|7 days before|7 أيام|7 días/.test(dict+policy), 'no 7-day cancellation promise in dict/policy');
ok(/confirmées par l’administration lors de la réservation|confirmed by our team at booking|تؤكد الإدارة شروط الإلغاء عند الحجز|confirma la administración al reservar/.test(dict), 'pending cancellation wording present');
const llms = readFileSync('public/llms.txt', 'utf8');
ok(llms.includes('units 5–17 until 10 January 2027'), 'llms construction Jan 2027');
ok(llms.includes('Rue Florencia Lt 74'), 'llms Bendiban address');

console.log(`\n${pass}/${pass + fail}`);
if (fail) process.exit(1);
