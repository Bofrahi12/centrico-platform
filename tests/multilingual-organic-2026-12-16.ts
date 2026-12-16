// Multilingual organic growth 2026-12-16: intent coverage in existing
// copy, no stuffing, unique titles/descriptions, invariants intact.
import { fr, en, ar, es } from '../lib/i18n/dict';
import { LANDINGS } from '../lib/i18n/landings';

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name} ${detail}`); }
}
const homeText = (d: typeof fr) => JSON.stringify(d.home);
const count = (hay: string, needle: string) => hay.split(needle).length - 1;

// Arabic intents (highest priority)
for (const term of ['شقق مفروشة في طنجة', 'كراء شقق', 'بالـيوم'.replace('ـ', ''), 'للكراء اليومي', 'حجز شقة مباشرة', 'الإدريسية', 'بندبان'])
  check(`ar home intent: ${term}`, homeText(ar).includes(term));
check('ar family landing intent', LANDINGS[1].copy.ar.metaTitle.includes('شقق عائلية في طنجة'));
check('ar centre landing daily-rental intent', LANDINGS[3].copy.ar.metaDescription.includes('للكراء اليومي'));
// French intents
for (const term of ['location courte durée', 'à la nuit', 'réservation directe', 'Idrissia', 'Bendiban'])
  check(`fr home intent: ${term}`, homeText(fr).toLowerCase().includes(term.toLowerCase()));
check('fr centre landing direct intent', LANDINGS[3].copy.fr.metaDescription.includes('réservation directe'));
check('fr family landing intent', LANDINGS[1].copy.fr.metaTitle.includes('familiaux'));
// English intents, no cheapest/guaranteed claims anywhere in home+landings
for (const term of ['furnished apartments in Tangier', 'short stay', 'direct booking', 'Tangier, Morocco'])
  check(`en home intent: ${term}`, homeText(en).toLowerCase().includes(term.toLowerCase()));
const allCopy = [fr, en, ar, es].map(homeText).join(' ') +
  JSON.stringify(LANDINGS.map((l) => l.copy));
check('no cheapest/guaranteed-savings claims',
  !/cheapest|guaranteed savings|meilleur prix garanti|أرخص|الأرخص/i.test(allCopy));
// Spanish intents
for (const term of ['apartamentos amueblados', 'por días', 'reserva directa'])
  check(`es home intent: ${term}`, homeText(es).toLowerCase().includes(term));
// No stuffing: primary term density in home copy stays natural
check('ar no stuffing (طنجة <= 40 in home copy)', count(homeText(ar), 'طنجة') <= 40, String(count(homeText(ar), 'طنجة')));
check('fr no stuffing (Tanger <= 40)', count(homeText(fr), 'Tanger') <= 40);
check('en no stuffing (Tangier <= 40)', count(homeText(en), 'Tangier') <= 40);
// Unique titles/descriptions per language across home + landings
for (const [lang, d] of [['fr', fr], ['en', en], ['ar', ar], ['es', es]] as const) {
  const titles = [d.home.metaTitle, ...LANDINGS.map((l) => l.copy[lang].metaTitle)];
  const descs = [d.home.metaDescription, ...LANDINGS.map((l) => l.copy[lang].metaDescription)];
  check(`${lang} titles unique`, new Set(titles).size === titles.length);
  check(`${lang} descriptions unique`, new Set(descs).size === descs.length);
  check(`${lang} descriptions 80-220 chars`, descs.every((x) => x.length >= 80 && x.length <= 220),
    descs.map((x) => x.length).join(','));
}
// Invariants in copy
check('pets prohibited x4', [fr, en, ar, es].every((d) => JSON.stringify(d).match(/Animaux non autorisés|Pets are not allowed|الحيوانات الأليفة غير مسموح بها|No se admiten mascotas/)));
check('cancellation pending, no 7-day promise x4',
  ![fr, en, ar, es].some((d) => /7 jours|7 days|7 أيام|7 días/.test(JSON.stringify(d.home))));
check('honest calendar wording kept', !/calendrier central|central calendar/.test(allCopy));

console.log(`\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
