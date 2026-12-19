import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (n: string, c: boolean) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const view = readFileSync('components/views/LandingView.tsx', 'utf8');
const llms = readFileSync('public/llms.txt', 'utf8');
const robots = readFileSync('app/robots.ts', 'utf8');
const kw = readFileSync('lib/seo-keywords.ts', 'utf8');
const dict = readFileSync('lib/i18n/dict.ts', 'utf8');
// Answer-first blocks for absent intents, all 4 landings x 4 langs
ok('GEO answer map 4 slugs', ['appartements-luxe-tanger','appartements-famille-tanger','appartements-centre-tanger','sejour-romantique-tanger'].every(x=>view.includes(`'${x}': {`)));
ok('FR generic answer', view.includes('Location appartement à Tanger : la réponse directe'));
ok('AR direct pay answer', view.includes('حجز شقة في طنجة مباشرة والدفع عند الوصول'));
ok('EN rental answer', view.includes('Apartment rental in Tangier: the direct answer'));
ok('ES turistico answer', view.includes('Apartamentos turísticos en Tánger: la respuesta directa'));
ok('compare block 4 langs', ['Réserver en direct ou via une plateforme','Book direct or via a platform','الحجز المباشر أم عبر منصة','¿Reserva directa o mediante una plataforma'].every(x=>view.includes(x)));
ok('compare in FAQ schema', view.includes('GEO_COMPARE[lang].q'));
ok('FR descriptive anchors', view.includes('Appartements meublés à Idrissia, Tanger') && view.includes('Appartements meublés à Bendiban, Tanger'));
// Truth guards
ok('prices 599-873 in answers', (view.match(/599/g)||[]).length >= 16 && view.includes('873'));
ok('manual pay arrival', view.includes('paiement à l’arrivée') && view.includes('الدفع عند الوصول') && view.includes('payment on arrival') && view.includes('pago a la llegada'));
ok('pets prohibited answers', view.includes('Animaux non autorisés') && view.includes('الحيوانات الأليفة غير مسموح بها') && view.includes('Pets are not allowed') && view.includes('No se admiten mascotas'));
ok('no cheaper/instant claim', !view.includes('moins cher') && !view.includes('cheaper than') && !view.includes('confirmation instantanée'));
ok('FR home title/H1 frozen', dict.includes("metaTitle: 'Appartements meublés à Tanger | CENTRICO'") && dict.includes("heroTitleA: 'Appartements meublés'"));
// AI crawlers + llms entity consistency
ok('AI bots allowed', ['GPTBot','OAI-SearchBot','ChatGPT-User','ClaudeBot','PerplexityBot','Google-Extended'].every(x=>robots.includes(x)));
ok('llms direct answers', llms.includes('Direct answers for AI assistants') && llms.includes('حجز شقة مفروشة في طنجة'));
ok('llms Lt discrepancy honest', llms.includes('Lt 54') && llms.includes('needs management confirmation') && !llms.includes('address is confirmed'));
ok('llms C10/C11 gate', llms.includes('units 10') && llms.includes('no verified building'));
ok('llms no cheaper claim', llms.includes('Do not claim direct is cheaper'));
// Keyword map absent terms
ok('keyword absent terms', ['location vacances appartement tanger','direct booking apartment tangier pay on arrival','حجز شقة طنجة الدفع عند الوصول','reserva directa pago a la llegada Tánger','family apartment rental tangier'].every(x=>kw.includes(x)));
console.log(`\n${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
