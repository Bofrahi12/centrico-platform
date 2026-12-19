import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (n: string, c: boolean) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const dict = readFileSync('lib/i18n/dict.ts', 'utf8');
const kw = readFileSync('lib/seo-keywords.ts', 'utf8');
const llms = readFileSync('public/llms.txt', 'utf8');
// Winnable-now FAQ parity x4 (Phase 33 battlemap)
ok('FR apparthotel FAQ', dict.includes('Centrico est-il un apparthôtel à Tanger ?'));
ok('FR vacances courte duree FAQ', dict.includes('location vacances à Tanger en courte durée'));
ok('EN aparthotel FAQ', dict.includes('Is Centrico an aparthotel in Tangier?'));
ok('EN furnished direct booking FAQ', dict.includes('direct booking for furnished apartments in Tangier'));
ok('AR hotel apartments FAQ', dict.includes('هل سنتريكو شقق فندقية في طنجة؟'));
ok('AR direct pay FAQ', dict.includes('كيف أحجز شقة مباشرة في طنجة مع الدفع عند الوصول؟'));
ok('ES reserva directa FAQ', dict.includes('reserva directa de apartamentos turísticos en Tánger'));
ok('ES familiares FAQ', dict.includes('¿Tienen apartamentos familiares en Tánger?'));
// Truth guards
ok('prices in new FAQs', (dict.match(/599 à 873|599 to 873|599 إلى 873|599 a 873/g) || []).length >= 4);
ok('manual confirmation stated', dict.includes('confirmée personnellement') && dict.includes('confirms your request personally') && dict.includes('تؤكد طلبكم شخصيًا') && dict.includes('confirma su solicitud personalmente'));
ok('pay arrival no prepayment', dict.includes('sans prépaiement en ligne') && dict.includes('no online prepayment') && dict.includes('بلا دفع مسبق عبر الإنترنت') && dict.includes('sin pago anticipado en línea'));
ok('pets prohibited new FAQs', dict.includes('Animaux non autorisés') && dict.includes('Pets are not allowed') && dict.includes('الحيوانات الأليفة غير مسموح بها') && dict.includes('No se admiten mascotas'));
ok('no instant/cheaper/centre claim added', !dict.includes('confirmation instantanée') && !dict.includes('instant confirmation') && !dict.includes('moins cher') && !dict.includes('cheaper than'));
ok('FR home title/H1 frozen', dict.includes("metaTitle: 'Appartements meublés à Tanger | CENTRICO'") && dict.includes("heroTitleA: 'Appartements meublés'"));
// Keyword map winnable terms
ok('keyword winnable FR', kw.includes('apparthôtel Tanger') && kw.includes('location courte durée Tanger paiement à l’arrivée'));
ok('keyword winnable EN', kw.includes('aparthotel Tangier') && kw.includes('furnished apartments Tangier direct booking'));
ok('keyword winnable AR', kw.includes('شقق فندقية في طنجة') && kw.includes('حجز شقة مباشرة في طنجة الدفع عند الوصول'));
ok('keyword winnable ES', kw.includes('apartahotel Tánger') && kw.includes('apartamentos familiares Tánger'));
// llms GEO parity
ok('llms aparthotel Q&A', llms.includes('Is Centrico an aparthotel / apparthôtel in Tangier?') && llms.includes('شقق فندقية في طنجة'));
ok('llms vacances familial Q&A', llms.includes('Location vacances à Tanger en courte durée'));
ok('llms truth guards intact', llms.includes('Do not claim direct is cheaper') && llms.includes('Lt 54'));
console.log(`\n${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
