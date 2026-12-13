// SEO Addendum 2026-12-12 tests: keyword mapping invariants,
// attribution classification/sanitization, About-page honesty, and
// organic funnel plumbing on a temp DB (event → booking → stats).
import { execSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-seo-')), 'test.db');

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name} ${detail}`); }
}

async function main() {
  const { UNIT_KEYWORDS, PAGE_KEYWORDS } = await import('../lib/seo-keywords');
  const A = await import('../lib/attribution');
  const { ABOUT_CENTRICO } = await import('../lib/i18n/about');

  // Keyword mapping: 17 units, correct buildings, unique primaries.
  check('keywords: 17 units mapped', UNIT_KEYWORDS.length === 17);
  const idrissia = UNIT_KEYWORDS.filter((u) => u.propertySlug === 'centrico-1').map((u) => u.slug);
  const bendiban = UNIT_KEYWORDS.filter((u) => u.propertySlug === 'centrico-2').map((u) => u.slug);
  check('keywords: Idrissia = 1,2,3,4', JSON.stringify(idrissia) ===
    JSON.stringify(['centrico-1', 'centrico-2', 'centrico-3', 'centrico-4']));
  check('keywords: Bendiban = 5,6,7,8,9,10,11,12,13,14,15,16,17', JSON.stringify(bendiban) ===
    JSON.stringify(['centrico-5', 'centrico-6', 'centrico-7', 'centrico-8', 'centrico-9',
      'centrico-10', 'centrico-11', 'centrico-12', 'centrico-13', 'centrico-14',
      'centrico-15', 'centrico-16', 'centrico-17']));
  for (const lang of ['fr', 'en', 'ar'] as const) {
    const primaries = UNIT_KEYWORDS.map((u) => u.primary[lang].toLowerCase());
    check(`keywords ${lang}: unit primaries unique`,
      new Set(primaries).size === primaries.length);
    const pagePrimaries = PAGE_KEYWORDS.map((p) => p.primary[lang].toLowerCase());
    check(`keywords ${lang}: page primaries unique, no unit collision`,
      new Set(pagePrimaries).size === pagePrimaries.length &&
      pagePrimaries.every((p) => !primaries.includes(p)));
  }
  const c12 = UNIT_KEYWORDS.find((u) => u.slug === 'centrico-12')!;
  check('keywords: C12 disputed bedrooms/beds never claimed',
    !/chambre|bedroom|غرفة/.test(c12.primary.fr + c12.primary.en + c12.primary.ar) &&
    /disputed/.test(c12.missingFacts));
  const c2 = UNIT_KEYWORDS.find((u) => u.slug === 'centrico-2')!;
  check('keywords: C2 surface dispute recorded, not claimed',
    !/m²/.test(c2.primary.fr) && /disputed/.test(c2.missingFacts));
  check('keywords: homepage/building primaries match brief',
    PAGE_KEYWORDS[0].primary.fr.includes('appartements meublés') &&
    PAGE_KEYWORDS[1].primary.fr === 'appartement meublé Idrissia Tanger' &&
    PAGE_KEYWORDS[2].primary.fr === 'appartement meublé Bendiban Tanger');

  // Attribution classification.
  check('attribution: google referrer → organic',
    A.classifyAttribution({ referrerHost: 'www.google.com', landingPath: '/' }).channel === 'organic');
  check('attribution: bing referrer → organic/bing',
    A.classifyAttribution({ referrerHost: 'bing.com' }).source === 'bing');
  check('attribution: GBP UTM organic kept',
    A.classifyAttribution({ utmSource: 'google', utmMedium: 'organic', utmCampaign: 'gbp-centrico-1' })
      .campaign === 'gbp-centrico-1');
  check('attribution: cpc → paid, never organic',
    A.classifyAttribution({ utmSource: 'google', utmMedium: 'cpc' }).channel === 'paid');
  check('attribution: instagram referrer → social',
    A.classifyAttribution({ referrerHost: 'l.instagram.com' }).channel === 'social');
  check('attribution: no evidence → direct',
    A.classifyAttribution({ landingPath: '/contact' }).channel === 'direct');
  check('attribution: landing query stripped',
    A.classifyAttribution({ landingPath: '/appartements/centrico-4?utm_source=x' })
      .landingPath === '/appartements/centrico-4');

  // Sanitization: bare organic claim downgraded; PII-shaped junk dropped.
  check('sanitize: bare organic claim → unknown',
    A.sanitizeAttribution({ channel: 'organic' }).channel === 'unknown');
  check('sanitize: organic with search referrer kept',
    A.sanitizeAttribution({ channel: 'organic', referrerHost: 'google.co.ma' }).channel === 'organic');
  const dirty = A.sanitizeAttribution({
    channel: 'organic', source: 'google', medium: 'organic',
    landingPath: '/x?email=a@b.com', referrerHost: 'https://evil.example/path',
  });
  check('sanitize: query + full referrer URL never stored',
    dirty.landingPath === '/x' && dirty.referrerHost === null);

  // About page: trilingual, factual, links both buildings + booking.
  for (const lang of ['fr', 'en', 'ar'] as const) {
    const doc = ABOUT_CENTRICO[lang];
    const text = JSON.stringify(doc);
    check(`about ${lang}: meta + both buildings + booking + no invented price/rating`,
      doc.metaTitle.includes('CENTRICO') && doc.metaDescription.length > 60 &&
      text.includes('/proprietes/centrico-1') && text.includes('/proprietes/centrico-2') &&
      text.includes('/reservation') && text.includes('17') &&
      text.includes('/appartements/centrico-6') && text.includes('/appartements/centrico-13') &&
      !/\d+\s*(MAD|DH|€|\$)/.test(text) && !/aggregateRating/.test(text));
  }

  // Source invariants: staging noindex untouched, sitemap has about.
  const middleware = readFileSync('middleware.ts', 'utf8');
  check('staging: noindex header still enforced', /noindex/.test(middleware));
  const sitemap = readFileSync('app/sitemap.ts', 'utf8');
  check('sitemap: /a-propos in, /reservation out',
    sitemap.includes("'/a-propos'") && !sitemap.includes("path: '/reservation'"));
  const format = readFileSync('components/format.tsx', 'utf8');
  check('ratings: undated Google snapshot removed from display data',
    !format.includes("'4,8'") && !format.includes('28 avis'));

  // Late audit-lane fixes: truth copy, GA4 forwarding, admin/robots,
  // JSON-LD escaping, short FAQ names.
  const seo = await import('../lib/seo');
  check('jsonld: script-breaking characters escaped',
    !seo.jsonLdScript({ x: '</script><b>&' }).includes('</script>') &&
    seo.jsonLdScript({ x: '</script>' }).includes('\\u003c'));
  const faqs = seo.unitFaqs('fr', {
    name: 'Centrico 1 — Confort & Luxe au Centre', propertyName: 'CENTRICO 1',
    address: 'Av Tarik Ibn Ziad N°64, Idrissia', city: 'Tanger', capacity: 5,
    bedrooms: 2, bedroomsDisputed: false, hasTerrace: false,
    balconyToConfirm: false, priceMad: 685,
  });
  check('faq: short unit name, no display suffix in questions',
    faqs.every((f) => !f.q.includes('Confort & Luxe')) &&
    faqs[0].q.includes('Centrico 1'));
  const dictSrc = readFileSync('lib/i18n/dict.ts', 'utf8');
  const seedSrc = readFileSync('lib/seed.ts', 'utf8');
  check('truth: security claim + slogan-in-meta removed',
    !dictSrc.includes('accueil, sécurité') &&
    !dictSrc.includes('a warm welcome, security') &&
    !dictSrc.includes('استقبال وأمن') &&
    !/siteDescription:[^}]*Luxury fit into your stay/.test(dictSrc));
  check('truth: seeded descriptions carry no proximity claim',
    seedSrc.includes('DESCRIPTION_FIXES') &&
    !seedSrc.includes("VALUES(?,?,?,?,?,?,?,?,1)`).run(\n      'centrico-1', 'CENTRICO 1', 'Av Tarik Ibn Ziad N°64, Idrissia', 'Tanger', '90000',\n      'Appart-hôtel de luxe au cœur"));
  const formatSrc = readFileSync('components/format.tsx', 'utf8');
  check('ga4: pushEvent forwards via gtag event call',
    formatSrc.includes("w.gtag('event', event, payload)"));
  const adminLayout = readFileSync('app/admin/layout.tsx', 'utf8');
  check('admin: meta noindex,nofollow', /robots: \{ index: false, follow: false \}/.test(adminLayout));
  const robotsSrc = readFileSync('app/robots.ts', 'utf8');
  check('robots: confirmation crawlable for meta noindex, admin/api disallowed',
    !robotsSrc.includes("'/reservation/confirmation'") &&
    robotsSrc.includes("'/admin'") && robotsSrc.includes("'/api/'"));
  const middlewareSrc = readFileSync('middleware.ts', 'utf8');
  check('host: www redirects to apex', middlewareSrc.includes("reqHost === 'www.centrico.ma'"));

  // Organic funnel plumbing on temp DB.
  execSync('npx tsx scripts/seed.ts', { stdio: 'pipe', env: process.env });
  const S = await import('../lib/stats');
  const B = await import('../lib/booking');
  const organic = A.classifyAttribution({
    referrerHost: 'www.google.com', landingPath: '/appartements/centrico-4',
  });
  check('funnel: organic unit_view + whatsapp_click recorded',
    await S.recordEvent('unit_view', 'centrico-4', 'fr', undefined, { attribution: organic }) &&
    await S.recordEvent('whatsapp_click', 'centrico-4', 'fr', undefined,
      { location: 'unit_panel', attribution: organic }));
  const day = (offset: number) =>
    new Date(Date.now() + offset * 86400_000).toISOString().slice(0, 10);
  const booking = await B.createBookingRequest({
    unitSlug: 'centrico-4', checkIn: day(30), checkOut: day(32),
    adults: 2, children: 0, fullName: 'Test Organic', phone: '+212600000001',
    consent: true, attribution: organic,
  });
  check('funnel: booking created pending (never auto-confirmed)',
    booking.status === 'PENDING_ADMIN_CONFIRMATION' && !booking.duplicate);
  const stats = await S.businessStats();
  check('stats: organic unit view + whatsapp click counted separately',
    stats.organic.unitViews === 1 && stats.organic.whatsappClicks === 1);
  check('stats: organic request attributed, not yet confirmed/revenue',
    stats.organic.attributedRequests === 1 && stats.organic.confirmedBookings === 0 &&
    stats.organic.recordedRevenueMad === 0);
  check('stats: whatsapp click is not a booking',
    stats.totals.requests === 1 && stats.totals.confirmed === 0);

  // Regression: migrating a PRE-EXISTING analytics_events table
  // (old shape, no channel column) must not fail on the channel index.
  const { DatabaseSync } = await import('node:sqlite');
  const { migrateSqlite } = await import('../lib/db');
  const legacy = new DatabaseSync(':memory:');
  legacy.exec(`
    CREATE TABLE reservations (id INTEGER PRIMARY KEY, unit_id INTEGER,
      check_in TEXT, check_out TEXT, status TEXT, payment_status TEXT DEFAULT 'unpaid',
      total_mad INTEGER);
    CREATE TABLE notification_logs (id INTEGER PRIMARY KEY, event TEXT DEFAULT 'info',
      dedupe_key TEXT, read_at TEXT, channel TEXT DEFAULT '', created_at TEXT);
    CREATE TABLE payments (id INTEGER PRIMARY KEY, reservation_id INTEGER, kind TEXT DEFAULT 'due', amount_mad INTEGER DEFAULT 0);
    CREATE TABLE analytics_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, event TEXT NOT NULL,
    unit_slug TEXT NOT NULL DEFAULT '', lang TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')));`);
  let migrated = true;
  try { migrateSqlite(legacy); } catch { migrated = false; }
  const cols = (legacy.prepare('PRAGMA table_info(analytics_events)').all() as any[])
    .map((r) => r.name);
  check('migration: legacy analytics_events gains attribution columns',
    migrated && cols.includes('channel') && cols.includes('landing_path'));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
