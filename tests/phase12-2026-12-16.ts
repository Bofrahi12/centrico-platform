// Phase 12 lane B (2026-12-16): claim-strength consistency.
// C8 balcony / C11 balcony / C13 twin beds are unconfirmed or disputed,
// so they must not be asserted in keyword, differentiator or bestFor
// surfaces in any of FR/EN/AR/ES. Prices, Phase 11 H1/slogan and the
// C10/C11 building gating must stay exact. Source-level, no DB.
import { readFileSync } from 'node:fs';
import { UNIT_KEYWORDS, unitKeyword } from '../lib/seo-keywords';
import {
  UNIT_EDITORIAL, BALCONY_TO_CONFIRM, BUILDING_TO_CONFIRM, DISPUTED_SPECS,
} from '../lib/editorial';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, detail = '') => {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.error(`FAIL  ${name} ${detail}`); }
};
const LANGS = ['fr', 'en', 'ar', 'es'] as const;
const BALCONY = /balcon|balcony|بالكون|balcón/i;
const TWIN = /jumeaux|twin|سريرين منفصلين|gemelas/i;

function surfaces(slug: string): string[] {
  const k = unitKeyword(slug)!;
  const e = UNIT_EDITORIAL[slug];
  return [
    ...LANGS.map((l) => k.primary[l]),
    ...LANGS.map((l) => k.differentiator[l]),
    ...LANGS.flatMap((l) => k.secondary[l]),
    ...LANGS.map((l) => e.bestFor[l]),
  ];
}
for (const slug of ['centrico-8', 'centrico-11']) {
  const bad = surfaces(slug).filter((s) => BALCONY.test(s));
  ok(`${slug}: no balcony assertion in keyword/differentiator/bestFor x4`, bad.length === 0, bad.join(' | '));
  ok(`${slug}: balcony still flagged to-confirm (FAQ hedges)`, BALCONY_TO_CONFIRM.has(slug));
}
{
  const bad = surfaces('centrico-13').filter((s) => TWIN.test(s));
  ok('centrico-13: no twin-bed assertion in keyword/differentiator/bestFor x4', bad.length === 0, bad.join(' | '));
  ok('centrico-13: beds still disputed/omitted', (DISPUTED_SPECS['centrico-13'] ?? []).includes('beds'));
}
// Keyword uniqueness per unit/language after the neutralizations.
for (const l of LANGS) {
  const primaries = UNIT_KEYWORDS.map((u) => u.primary[l]);
  const diffs = UNIT_KEYWORDS.map((u) => u.differentiator[l]);
  ok(`primaries unique (${l})`, new Set(primaries).size === 17);
  ok(`differentiators unique (${l})`, new Set(diffs).size === 17);
}
// Stale missingFacts fixed; C10/C11 provisional notes kept.
ok('C4 missingFacts: stale indicative-price note gone',
  !/indicative/i.test(unitKeyword('centrico-4')!.missingFacts));
ok('C5 missingFacts: stale no-bathroom-photo note gone',
  !/no bathroom photo/i.test(unitKeyword('centrico-5')!.missingFacts));
for (const slug of ['centrico-6', 'centrico-7', 'centrico-8']) {
  ok(`${slug} missingFacts/intent: building no longer provisional`,
    !/provisional/i.test(unitKeyword(slug)!.missingFacts + unitKeyword(slug)!.intent));
}
// Prices exact (parsed from the seed snapshot, no DB import).
const seed = readFileSync('lib/seed.ts', 'utf8');
const snap = seed.match(/BOOKING_PRICE_SNAPSHOT[^=]*= \{([^}]*)\}/)![1];
const prices = [...snap.matchAll(/'centrico-(\d+)': (\d+)/g)]
  .sort((a, b) => Number(a[1]) - Number(b[1])).map((m) => Number(m[2]));
ok('17 prices exact 620,735,735,735,702,873,658,661,744,700,744,658,744,744,669,669,599',
  JSON.stringify(prices) === JSON.stringify(
    [620, 735, 735, 735, 702, 873, 658, 661, 744, 700, 744, 658, 744, 744, 669, 669, 599]),
  prices.join(','));
// Phase 11 H1 x4 + slogan preserved.
const dict = readFileSync('lib/i18n/dict.ts', 'utf8');
const home = readFileSync('components/views/HomeView.tsx', 'utf8');
for (const [a, b] of [
  ["heroTitleA: 'Appartements meublés'", "heroTitleB: 'à Tanger'"],
  ["heroTitleA: 'Furnished apartments'", "heroTitleB: 'in Tangier'"],
  ["heroTitleA: 'شقق مفروشة'", "heroTitleB: 'في طنجة'"],
  ["heroTitleA: 'Apartamentos amueblados'", "heroTitleB: 'en Tánger'"],
]) ok(`H1 preserved ${a}`, dict.includes(a) && dict.includes(b));
ok('slogan THE ART OF STAYING preserved', home.includes('THE ART OF STAYING'));
// C10/C11 gating intact: only those two, no district term claimed.
ok('BUILDING_TO_CONFIRM is exactly C10+C11',
  BUILDING_TO_CONFIRM.size === 2 && BUILDING_TO_CONFIRM.has('centrico-10')
  && BUILDING_TO_CONFIRM.has('centrico-11'));
for (const slug of ['centrico-10', 'centrico-11']) {
  const bad = surfaces(slug).filter((s) => /bendiban|بندبان/i.test(s));
  ok(`${slug}: no Bendiban claim in keyword/differentiator/bestFor`, bad.length === 0, bad.join(' | '));
}
ok('C10 bedrooms still disputed/omitted',
  (DISPUTED_SPECS['centrico-10'] ?? []).includes('bedrooms'));

console.log(`phase12: ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
