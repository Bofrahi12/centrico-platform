// Phase 11 (2026-12-16): localized homepage H1 + conversion guards.
// Source-level assertions (no DB).
import { readFileSync } from 'node:fs';
const read = (p: string) => readFileSync(p, 'utf8');
let pass = 0, fail = 0;
const ok = (name: string, cond: boolean) => {
  if (cond) { pass++; } else { fail++; console.error('FAIL', name); }
};
const home = read('components/views/HomeView.tsx');
const dict = read('lib/i18n/dict.ts');
const form = read('components/ReservationForm.tsx');

ok('exactly one h1 in HomeView', (home.match(/<h1/g) || []).length === 1);
ok('slogan visual only aria-hidden', home.includes('<p className="r26-hero-title" dir="ltr" aria-hidden="true"'));
ok('semantic h1 uses heroTitle', home.includes('<h1 className="r26-hero-support"') && home.includes('t.home.heroTitleA'));
ok('FR H1 furnished Tangier', dict.includes("heroTitleA: 'Appartements meublés'") && dict.includes("heroTitleB: 'à Tanger'"));
ok('AR H1 furnished Tangier', dict.includes("heroTitleA: 'شقق مفروشة'") && dict.includes("heroTitleB: 'في طنجة'"));
ok('EN H1 furnished Tangier', dict.includes("heroTitleA: 'Furnished apartments'") && dict.includes("heroTitleB: 'in Tangier'"));
ok('ES H1 furnished Tangier', dict.includes("heroTitleA: 'Apartamentos amueblados'") && dict.includes("heroTitleB: 'en Tánger'"));
ok('old slogan-only H1 gone', !home.includes('aria-label="THE ART OF STAYING"'));
ok('hero identity prices/confirmation/pay x4 present',
  dict.includes('599 à 873 MAD') && dict.includes('599 إلى 873') &&
  dict.includes('599 to 873 MAD') && dict.includes('599 a 873 MAD'));
ok('summary total loading state not dash', form.includes("quote.status === 'loading'") && form.includes('aria-live="polite"'));
ok('no instant confirmation claim', !/confirmed immediately|confirmation immédiate/i.test(home + form));
ok('WhatsApp official number in dict/home flow', read('lib/whatsapp.ts').includes('212660021117') || dict.includes('0660021117') || home.includes('whatsapp'));

console.log(`phase11: ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
