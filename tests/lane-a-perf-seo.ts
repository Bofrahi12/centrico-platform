// Lane A staging: performance + SEO (2026-12-15).
// Assistant lazy-load/API, catalog display cache, FR home canonical
// root form, brand suffix, ES meta lengths, image-alt contract,
// llms.txt verified facts, sitemap/robots invariants.
// Static + pure-function assertions — no DB, no network.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name} ${detail}`); }
}
const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf8');

async function main() {
  const I = await import('../lib/i18n');
  const { DICTS, LANGS, localeUrl, languageAlternates, pageMetadata } = I;

  /* --- canonical root form --- */
  check('canonical: FR home root form has no trailing slash',
    localeUrl('fr', '/') === 'https://centrico.ma', localeUrl('fr', '/'));
  check('canonical: locale homes unchanged',
    localeUrl('ar', '/') === 'https://centrico.ma/ar' &&
    localeUrl('es', '/contact') === 'https://centrico.ma/es/contact');
  const alt = languageAlternates('/');
  check('hreflang: fr + x-default = canonical root form',
    alt.fr === 'https://centrico.ma' && alt['x-default'] === alt.fr &&
    alt.ar === 'https://centrico.ma/ar' && alt.en === 'https://centrico.ma/en' &&
    alt.es === 'https://centrico.ma/es', JSON.stringify(alt));
  const homeMeta = pageMetadata({
    lang: 'fr', path: '/', title: 'x', description: 'y', absoluteTitle: true,
  });
  check('pageMetadata: canonical = sitemap loc form',
    (homeMeta.alternates as { canonical?: string })?.canonical === 'https://centrico.ma');
  const seo = await import('../lib/seo');
  check('jsonld: organization/website/breadcrumb root form consistent',
    seo.organizationLd('fr').url === 'https://centrico.ma' &&
    seo.organizationLd('es').url === 'https://centrico.ma/es' &&
    seo.websiteLd('fr').url === 'https://centrico.ma' &&
    seo.breadcrumbLd([{ name: 'Home', path: '/' }], 'fr')
      .itemListElement[0].item === 'https://centrico.ma');

  /* --- brand suffix: one form, every locale/page --- */
  for (const lang of LANGS) {
    const t = DICTS[lang] as unknown as Record<string, Record<string, string>>;
    check(`brand ${lang}: titleTemplate suffix`,
      t.meta.titleTemplate === '%s | CENTRICO', t.meta.titleTemplate);
    for (const page of ['home', 'contact', 'reservation']) {
      check(`brand ${lang}/${page}: metaTitle ends | CENTRICO`,
        t[page].metaTitle.endsWith('| CENTRICO'), t[page].metaTitle);
    }
  }
  const { LANDINGS } = await import('../lib/i18n/landings');
  check('brand: all 16 landing titles end | CENTRICO',
    LANDINGS.every((l) => LANGS.every((lang) =>
      l.copy[lang].metaTitle.endsWith('| CENTRICO'))));
  const dictSrc = read('lib/i18n/dict.ts');
  const landingsSrc = read('lib/i18n/landings.ts');
  check('brand: no legacy suffix forms left in meta copy',
    !/\| CENTRICO (Hospitality|Tanger|Tangier|Tánger)'/.test(dictSrc + landingsSrc) &&
    !dictSrc.includes("titleTemplate: '%s | Centrico"));

  /* --- ES meta lengths (and every locale's static meta) --- */
  const { CONDITIONS, ANNULATION, CONFIDENTIALITE } = await import('../lib/i18n/policy');
  const { ABOUT_CENTRICO } = await import('../lib/i18n/about');
  const { GUIDE_TANGER } = await import('../lib/i18n/guide');
  const { GUIDE_COMPARE } = await import('../lib/i18n/guide-compare');
  for (const lang of LANGS) {
    const t = DICTS[lang] as unknown as Record<string, Record<string, string>>;
    const descs: [string, string][] = [
      ['site', t.meta.siteDescription], ['home', t.home.metaDescription],
      ['contact', t.contact.metaDescription],
      ['reservation', t.reservation.metaDescription],
      ...LANDINGS.map((l) => [l.slug, l.copy[lang].metaDescription] as [string, string]),
      ...Object.entries({ CONDITIONS, ANNULATION, CONFIDENTIALITE, ABOUT_CENTRICO, GUIDE_TANGER, GUIDE_COMPARE })
        .map(([n, d]) => [n, (d as Record<string, { metaDescription: string }>)[lang].metaDescription] as [string, string]),
    ];
    const over = descs.filter(([, d]) => d.length > 160);
    check(`meta ${lang}: all static descriptions ≤160 chars`,
      over.length === 0, over.map(([n, d]) => `${n}=${d.length}`).join(','));
  }
  const aptSrc = read('components/views/ApartmentView.tsx');
  check('meta es: unit description tail shortened (was 173 max)',
    aptSrc.includes('huéspedes. Reserva directa, pago a la llegada.') &&
    !aptSrc.includes('Compruebe sus fechas y reserve directamente'));
  check('meta: Bendiban count corrected 7 → 13 (5 provisional flagged)',
    !/Bendiban \(7|Bendiban \(7|بندبان \(7/.test(read('lib/i18n/guide-compare.ts')) &&
    GUIDE_COMPARE.es.metaDescription.includes('13 apartamentos, 5 por confirmar'));

  /* --- image alt contract --- */
  const lux = read('components/LuxImage.tsx');
  check('alt: empty alt renders aria-hidden (decorative duplicate)',
    lux.includes("const decorative = alt === '';") &&
    (lux.match(/aria-hidden=\{decorative \|\| undefined\}/g) ?? []).length === 2);
  check('alt: search thumb decorative + aria-hidden + async decode',
    read('components/AvailabilitySearch.tsx')
      .includes('alt="" loading="lazy" decoding="async" fetchPriority="low" aria-hidden="true"'));

  /* --- llms.txt verified facts only --- */
  const llms = read('public/llms.txt');
  check('llms: parking = free street, no private (not stale no-parking)',
    llms.includes('free street parking') && llms.includes('no private') &&
    !llms.includes('No on-site parking at either building; the team guides'));
  check('llms: cancellation pending owner approval, no 7-day/first-night promise',
    llms.includes('conditions are confirmed by the administration at') &&
    !llms.includes('free up to 7 days') && !llms.includes('first night is due'));
  check('llms: prices indicative, final confirmed, none invented',
    llms.includes('indicative per-unit prices') &&
    llms.includes('final price is confirmed') &&
    !/\d+\s*(MAD|DH|€)/.test(llms) &&
    !llms.includes('prices for 6, 7, 8, 10, 11, 13'));
  check('llms: Bendiban works notice dated',
    llms.includes('until 31 December 2026'));
  const llmsLinks = llms.match(/\]\(https:\/\/centrico\.ma[^)]*\)/g) ?? [];
  check('llms: ≥24 markdown links incl. landings + policy pages',
    llmsLinks.length >= 24 &&
    llms.includes('](https://centrico.ma/appartements-luxe-tanger)') &&
    llms.includes('](https://centrico.ma/annulation)'),
    `links=${llmsLinks.length}`);
  check('llms: home link root form matches canonical',
    llms.includes('](https://centrico.ma)') && !llms.includes('](https://centrico.ma/)'));

  /* --- sitemap / robots --- */
  const robots = (await import('../app/robots')).default();
  const rules = JSON.stringify(robots);
  check('robots: admin/api disallowed, sitemap declared, AI crawlers allowed',
    rules.includes('/admin') && rules.includes('/api/') &&
    rules.includes('https://centrico.ma/sitemap.xml') &&
    rules.includes('GPTBot') && rules.includes('PerplexityBot'));
  const sitemapSrc = read('app/sitemap.ts');
  check('sitemap: force-dynamic retained, reservation/confirmation excluded',
    sitemapSrc.includes("dynamic = 'force-dynamic'") &&
    !sitemapSrc.includes("path: '/reservation'"));
  const cfg = read('next.config.mjs');
  check('headers: sitemap/robots cache rules present',
    cfg.includes("source: '/sitemap.xml'") && cfg.includes('s-maxage=3600') &&
    cfg.includes("source: '/robots.txt'"));

  /* --- assistant lazy-load --- */
  const mount = read('components/AssistantMount.tsx');
  check('assistant: mount does no DB work (launcher only)',
    !mount.includes('listUnits') && !mount.includes('getPhotosByUnit') &&
    mount.includes('AssistantLauncher'));
  const launcher = read('components/AssistantLauncher.tsx');
  check('assistant: dialog chunk + data load on intent/click only',
    launcher.includes("dynamic(() => import('./SmartAssistant')") &&
    launcher.includes('fetch(`/api/assistant?lang=${lang}`)') &&
    launcher.includes('onMouseEnter={onIntent}'));
  check('assistant: API route exists, no-store, rate-limited, kill switch',
    existsSync(join(process.cwd(), 'app/api/assistant/route.ts')) &&
    read('app/api/assistant/route.ts').includes("'Cache-Control': 'private, no-store'") &&
    read('app/api/assistant/route.ts').includes('rateLimit(') &&
    read('app/api/assistant/route.ts').includes('smartAssistantEnabled()'));
  const dialog = read('components/SmartAssistant.tsx');
  check('assistant: dialog opens via launcher, availability still live API',
    dialog.includes('initialOpen') && dialog.includes('onClose') &&
    dialog.includes("fetch('/api/availability'"));
  check('assistant: launcher CSS split from dialog CSS',
    read('components/assistant-launcher.css').includes('.sa-open{') &&
    !/^\.sa-open\{/m.test(read('components/smart-assistant.css')));

  /* --- catalog display cache; availability stays fresh --- */
  const serverData = read('components/server-data.tsx');
  check('cache: catalog TTL + bust exported',
    serverData.includes('CATALOG_TTL_MS = 30_000') &&
    serverData.includes('export function bustCatalogCache()'));
  check('cache: booking/availability never reads the display cache',
    !read('lib/booking.ts').includes('server-data') &&
    read('lib/booking.ts').includes('const units = (await listUnits())'));
  for (const f of [
    'app/api/admin/units/route.ts', 'app/api/admin/units/[id]/route.ts',
    'app/api/admin/units/[id]/photos/route.ts',
    'app/api/admin/properties/route.ts', 'app/api/admin/properties/[id]/route.ts',
  ]) {
    check(`cache: admin mutation busts catalog (${f})`,
      read(f).includes('bustCatalogCache();'));
  }
  for (const prefix of ['app', 'app/ar', 'app/en', 'app/es']) {
    for (const slug of ['guide-tanger', 'guide-idrissia-bendiban', 'a-propos']) {
      check(`routes: ${prefix}/${slug} not force-dynamic`,
        !read(`${prefix}/${slug}/page.tsx`).includes('force-dynamic'));
    }
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
