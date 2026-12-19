import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (n: string, c: boolean) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const land = readFileSync('lib/i18n/landings.ts', 'utf8');
const kw = readFileSync('lib/seo-keywords.ts', 'utf8');
const dict = readFileSync('lib/i18n/dict.ts', 'utf8');
const seed = readFileSync('lib/seed.ts', 'utf8');
// GSC-proven FR expansion, winning home title/H1 frozen
ok('FR home title frozen', dict.includes("metaTitle: 'Appartements meublés à Tanger | CENTRICO'"));
ok('FR H1 frozen', dict.includes("heroTitleA: 'Appartements meublés'"));
ok('FR location anchors', ['Location appartement de luxe à Tanger','Location appartement familial à Tanger','Location appartement au centre de Tanger'].every(x=>land.includes(x)));
ok('FR vacances famille meta', land.includes('Location vacances à Tanger en famille'));
ok('FR luxe meta price', land.includes('Location appartement de luxe à Tanger, de 599 à 735 MAD'));
ok('FR centre price FAQ', land.includes('Combien coûte une location appartement à Tanger chez Centrico ?'));
// EN rental / AR daily / ES turistico
ok('EN rental anchors', ['Luxury apartment rental in Tangier','Family apartment rental in Tangier','Apartment rental in central Tangier'].every(x=>land.includes(x)));
ok('EN centre rental meta price', land.includes('Apartment rental in Tangier: furnished apartments in central Tangier'));
ok('AR luxe daily meta', land.includes('شقق مفروشة فاخرة في طنجة للكراء اليومي من 599 إلى 735'));
ok('AR centre price FAQ', land.includes('كم ثمن كراء شقة في طنجة لدى سنتريكو؟'));
ok('ES turistico anchors', land.includes('Apartamentos turísticos familiares en Tánger') && land.includes('Apartamentos turísticos céntricos en Tánger'));
ok('ES centre price FAQ', land.includes('¿Cuánto cuesta un apartamento turístico en Tánger en Centrico?'));
// Keyword map carries GSC evidence terms, one page each intent
ok('keyword map GSC terms', ['location appartement tanger','location vacances tanger','appartement luxe tanger','apartment rental tanger','apartments tangier','luxury apartments tangier'].every(x=>kw.includes(x)));
// Truth guards
ok('manual pay arrival copy', land.includes('paiement à l’arrivée') && land.includes('دفع عند الوصول') && land.includes('payment on arrival') && land.includes('pago a la llegada'));
ok('pets prohibited famille', land.includes('Animaux non autorisés') && land.includes('الحيوانات الأليفة غير مسموح بها'));
ok('no instant/SLA invention', !land.includes('confirmation instantanée') && !land.includes('réponse sous'));
ok('prices seed intact', seed.includes("'centrico-1': 620") && seed.includes("'centrico-17': 599") && seed.includes("'centrico-6': 873"));
console.log(`\n${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
