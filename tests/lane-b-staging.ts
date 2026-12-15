// Lane B staging audit 2026-12-15: branded localized 404, OG/Twitter
// fallback, sitemap ISR, skip-link/menu a11y, sticky-CTA request wording.
// Static assertions only — no DB, no network.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name} ${detail}`); }
}
const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf8');

check('404: app/not-found.tsx exists', existsSync(join(process.cwd(), 'app/not-found.tsx')));
const nf = read('app/not-found.tsx');
for (const lang of ['fr', 'en', 'ar', 'es'])
  check(`404: copy for ${lang}`, new RegExp(`\\n  ${lang}: \\{`).test(nf));
check('404: noindex,follow metadata', nf.includes('robots: { index: false, follow: true }'));
check('404: recovery links home/collection/reservation',
  nf.includes("p('/')") && nf.includes('#collection') && nf.includes("p('/reservation')"));
check('404: no invented price/availability claim',
  !/\d+\s*(MAD|DH|€|\$)/.test(nf) && !/disponible|available now/i.test(nf));

const layout = read('app/layout.tsx');
check('layout: OG image dims/type declared (1440x960 jpeg)',
  layout.includes('width: 1440, height: 960') && layout.includes("type: 'image/jpeg'"));
check('layout: twitter summary_large_image fallback',
  layout.includes("card: 'summary_large_image'"));

const sitemap = read('app/sitemap.ts');
// ISR deliberately NOT applied: Render build cannot reach the internal
// DB hostname, so build-time sitemap generation could break/stale it.
check('sitemap: force-dynamic retained (build-time DB unreachable)',
  sitemap.includes("dynamic = 'force-dynamic'"));

const chrome = read('components/Chrome.tsx');
check('chrome: skip-link target focusable', chrome.includes('<main id="contenu" tabIndex={-1}>'));
check('chrome: burger aria-controls + menu id match',
  chrome.includes('aria-controls="centrico-mobile-menu"') &&
  chrome.includes('id="centrico-mobile-menu"'));
check('chrome: burger/close explicit type=button',
  chrome.includes('<button type="button" ref={burgerRef}') &&
  chrome.includes('<button type="button" className="menu-close'));

const search = read('components/AvailabilitySearch.tsx');
check('search thumb: decorative alt + async/low-priority decode',
  search.includes('alt="" loading="lazy" decoding="async" fetchPriority="low"'));

const panel = read('components/UnitBookingPanel.tsx');
check('sticky CTA: request wording, not book wording',
  panel.includes('href={reserveHref}>{t.common.request}</a>') &&
  !panel.includes('stickyReserve'));

check('next.config: poweredByHeader off',
  read('next.config.mjs').includes('poweredByHeader: false'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
