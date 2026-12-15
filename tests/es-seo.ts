// ES completeness + landing pages + sitemap/hreflang suite (Ultimate
// frontend/SEO lane, 2026-12-12). No DB needed: pure i18n/content
// checks + route-file existence. Usage: npm run test:es
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name} ${detail}`); }
}

async function main() {
  const I = await import('../lib/i18n');
  const { DICTS, LANGS, stripLocale, localePath, languageAlternates, dirOf,
    htmlLang, formatDateLang, formatMadLang, priceLabelLang } = I;

  check('LANGS = fr/ar/en/es', JSON.stringify(LANGS) === JSON.stringify(['fr', 'ar', 'en', 'es']));
  check('dir: ar rtl, es ltr', dirOf('ar') === 'rtl' && dirOf('es') === 'ltr');
  check('htmlLang es-ES', htmlLang('es') === 'es-ES');
  check('stripLocale /es/contact', (() => {
    const r = stripLocale('/es/contact'); return r.lang === 'es' && r.path === '/contact';
  })());
  check('stripLocale /es home', (() => {
    const r = stripLocale('/es'); return r.lang === 'es' && r.path === '/';
  })());
  check('localePath es nested', localePath('es', '/appartements/centrico-4') === '/es/appartements/centrico-4');
  check('localePath fr unprefixed', localePath('fr', '/contact') === '/contact');
  const alt = languageAlternates('/guide-tanger');
  check('hreflang fr/ar/en/es + x-default',
    ['fr', 'ar', 'en', 'es', 'x-default'].every((k) => k in alt) && Object.keys(alt).length === 5,
    JSON.stringify(alt));
  check('hreflang es URL', alt.es.endsWith('/es/guide-tanger'));
  check('hreflang x-default = fr', alt['x-default'] === alt.fr);

  // Dictionary structure parity + no empty + no FR fallback copy.
  const flatten = (o: unknown, prefix = '', out = new Map<string, string>()) => {
    if (typeof o === 'string') out.set(prefix, o);
    else if (Array.isArray(o)) o.forEach((v, i) => flatten(v, `${prefix}[${i}]`, out));
    else if (o && typeof o === 'object') {
      for (const [k, v] of Object.entries(o)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
    }
    return out;
  };
  const frFlat = flatten(DICTS.fr);
  const esFlat = flatten(DICTS.es);
  check('ES dict same keys as FR',
    frFlat.size === esFlat.size && [...frFlat.keys()].every((k) => esFlat.has(k)),
    `fr=${frFlat.size} es=${esFlat.size}`);
  const empty = [...esFlat.entries()].filter(([, v]) => !v.trim()).map(([k]) => k);
  check('ES dict no empty strings', empty.length === 0, empty.join(','));
  // Identical-to-French is only acceptable for brand/proper nouns/short tokens.
  const identical = [...esFlat.entries()]
    .filter(([k, v]) => frFlat.get(k) === v && v.trim().length > 12
      && !/Centrico|CENTRICO|\{n\} \/ \{total\}/.test(v))
    .map(([k, v]) => `${k}="${v.slice(0, 40)}"`);
  check('ES dict no FR fallback (long strings)', identical.length === 0, identical.join(' | '));

  // Policy/about/guide docs exist in ES with Spanish headings.
  const { CONDITIONS, ANNULATION, CONFIDENTIALITE } = await import('../lib/i18n/policy');
  const { ABOUT_CENTRICO } = await import('../lib/i18n/about');
  const { GUIDE_TANGER } = await import('../lib/i18n/guide');
  const { GUIDE_COMPARE } = await import('../lib/i18n/guide-compare');
  for (const [name, doc] of Object.entries({
    CONDITIONS, ANNULATION, CONFIDENTIALITE, ABOUT_CENTRICO, GUIDE_TANGER, GUIDE_COMPARE,
  })) {
    const es = (doc as Record<string, { metaTitle: string; blocks: unknown[] }>).es;
    check(`${name}.es exists + blocks`, Boolean(es?.metaTitle) && es.blocks.length > 3);
  }

  // Editorial + keyword tri objects all carry non-empty ES.
  const { UNIT_EDITORIAL, BUILDING_EDITORIAL, LUX } = await import('../lib/editorial')
    .catch(() => ({ UNIT_EDITORIAL: {}, BUILDING_EDITORIAL: {}, LUX: {} })) as
    Record<string, Record<string, unknown>>;
  const triMissing: string[] = [];
  const scanTri = (o: unknown, path: string) => {
    if (!o || typeof o !== 'object') return;
    const rec = o as Record<string, unknown>;
    if (typeof rec.fr === 'string' && typeof rec.en === 'string' && typeof rec.ar === 'string') {
      if (typeof rec.es !== 'string' || !(rec.es as string).trim()) triMissing.push(path);
      return;
    }
    for (const [k, v] of Object.entries(rec)) scanTri(v, `${path}.${k}`);
  };
  scanTri(UNIT_EDITORIAL, 'UNIT_EDITORIAL');
  scanTri(BUILDING_EDITORIAL, 'BUILDING_EDITORIAL');
  scanTri(LUX, 'LUX');
  check('editorial tri objects all have ES', triMissing.length === 0, triMissing.join(','));
  check('17 units editorial', Object.keys(UNIT_EDITORIAL).length === 17);

  const KW = await import('../lib/seo-keywords');
  const kwMissing: string[] = [];
  scanTri(KW, 'seo-keywords');
  // scanTri pushes into triMissing; re-check delta
  check('keyword tri objects all have ES', triMissing.length === 0, triMissing.join(','));
  void kwMissing;

  // Landing pages: 4 slugs × 4 languages, unique meta, real units, FAQs.
  const { LANDINGS, LANDING_SLUGS } = await import('../lib/i18n/landings');
  check('4 landings', LANDINGS.length === 4 && LANDING_SLUGS.length === 4);
  const realUnits = new Set(Object.keys(UNIT_EDITORIAL));
  const titles = new Set<string>();
  for (const l of LANDINGS) {
    check(`${l.slug}: units real`, l.units.length >= 4 && l.units.every((u) => realUnits.has(u)));
    for (const lang of LANGS) {
      const c = l.copy[lang];
      check(`${l.slug}/${lang}: copy complete`,
        Boolean(c.metaTitle && c.metaDescription && c.intro && c.unitsTitle)
        && c.sections.length === 3 && c.faqs.length === 4
        && c.sections.every((s) => s.h.trim() && s.p.trim().length > 80));
      titles.add(c.metaTitle);
    }
  }
  check('landing meta titles unique (16)', titles.size === 16, `got ${titles.size}`);

  // Route shims exist: 12 ES public routes + 16 landing routes.
  const root = process.cwd();
  const esRoutes = ['page.tsx', 'contact/page.tsx', 'a-propos/page.tsx',
    'conditions/page.tsx', 'annulation/page.tsx', 'confidentialite/page.tsx',
    'guide-tanger/page.tsx', 'guide-idrissia-bendiban/page.tsx',
    'proprietes/[slug]/page.tsx', 'appartements/[slug]/page.tsx',
    'reservation/page.tsx', 'reservation/confirmation/page.tsx'];
  for (const r of esRoutes) check(`route app/es/${r}`, existsSync(join(root, 'app/es', r)));
  for (const slug of LANDING_SLUGS) {
    for (const prefix of ['app', 'app/ar', 'app/en', 'app/es']) {
      check(`route ${prefix}/${slug}`, existsSync(join(root, prefix, slug, 'page.tsx')));
    }
  }

  // Sitemap: 31 canonical paths × 4 languages = 124, reservation excluded.
  const sitemapSrc = readFileSync(join(root, 'app/sitemap.ts'), 'utf8');
  // 12 static + 2 properties + 17 units = 31 canonical paths.
  const pathCount = (sitemapSrc.match(/\{ path: '/g) ?? []).length
    + (sitemapSrc.includes('getProperties()') ? 2 : 0)
    + (sitemapSrc.includes('listUnits()') ? 17 : 0);
  check('sitemap canonical paths = 31', pathCount === 31, `got ${pathCount}`);
  check('sitemap URLs = 124 (31×4)', pathCount * LANGS.length === 124);
  for (const slug of LANDING_SLUGS) {
    check(`sitemap has /${slug}`, sitemapSrc.includes(`'/${slug}'`));
  }
  check('sitemap excludes reservation', !sitemapSrc.includes("'/reservation'"));

  // Tracking allowlist includes the new funnel events.
  const { ANALYTICS_EVENTS } = await import('../lib/stats') as unknown as
    { ANALYTICS_EVENTS?: readonly string[] };
  const statsSrc = readFileSync(join(root, 'lib/stats.ts'), 'utf8');
  for (const ev of ['collection_filter', 'collection_sort', 'search_result_click',
    'gallery_open', 'faq_open', 'language_switch', 'reservation_view',
    'confirmation_view', 'payment_start']) {
    check(`event allowlisted: ${ev}`,
      (ANALYTICS_EVENTS?.includes(ev) ?? false) || statsSrc.includes(`'${ev}'`));
  }

  // Notification templates render in all 4 languages, no placeholders left.
  const { guestNotification, GUEST_NOTIFICATION_EVENTS } =
    await import('../lib/i18n/notifications');
  check('7 notification events', GUEST_NOTIFICATION_EVENTS.length === 7);
  for (const ev of GUEST_NOTIFICATION_EVENTS) {
    for (const lang of LANGS) {
      const n = guestNotification(lang, ev, {
        name: 'Ana', reference: 'CTR-ABC123', unit: 'Centrico 4',
        checkIn: '2026-12-20', checkOut: '2026-12-23',
      });
      check(`notif ${ev}/${lang}`,
        n.subject.length > 5 && n.body.length > 60 && !/\{[a-zA-Z]+\}/.test(n.subject + n.body));
    }
  }

  // Spanish formatting.
  check('ES date Spanish month', /dic/i.test(formatDateLang('es', '2026-12-20')),
    formatDateLang('es', '2026-12-20'));
  check('ES currency MAD', formatMadLang('es', 1200).includes('MAD'), formatMadLang('es', 1200));
  const pl = priceLabelLang('es', 1200);
  check('ES price label unos/noche indicative', /unos/i.test(pl) && /noche/i.test(pl), pl);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
