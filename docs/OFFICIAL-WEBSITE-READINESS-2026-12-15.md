# CENTRICO — Official Website Readiness (centrico.ma)
Date: 2026-12-15 · Production READ-ONLY audit · Fixes STAGING only · No DNS/prod deploy
Booking.com = final authoritative price source (owner decision 2026-12-14).

## A. Quality (desktop/tablet/mobile)
- Staging screenshots 390/768/1440 home + unit2: clean, 0 console errors, 0 broken imgs
  (docs/official-readiness-screenshots/). Accessibility Lighthouse 100 mobile+desktop.
- Internal links sample 222/222 = 200; sitemap 124/124 = 200. Forms present 68/68 units.
- Issue: empty alt 181/535 imgs (33.8%) unit pages (thumbs); staging fix: aria-hidden
  duplicate thumb alt="" + async decoding. Remaining alt audit = follow-up.
- Staging fixes: branded localized 404 (noindex,follow), skip-link focus target,
  burger aria-controls, OG image dims + Twitter card fallback, poweredByHeader off,
  sticky CTA honest request wording (Demander/Request/اطلبوا/Solicitar).

## B. SEO / Google
- 68/68 unit pages (17×4): index,follow, canonical self, 5 hreflang, lang/dir correct
  (ar-MA rtl), 1 H1, unique titles+descriptions per locale. Schema 204/204 parse
  (Apartment+Breadcrumb+FAQ), no invented offers/ratings; provisional units omit address.
- Sitemap 124 locs, 620 hreflang alternates, 0 lastmod (minor). Robots OK.
- Issues: llms.txt stale vs live (prices/cancellation/parking) — update staging next;
  brand suffix inconsistent; ES descriptions ≤173 chars; FR home canonical root-form mismatch.
- GSC/GBP: BLOCKED management access (final phase). Local SEO: no invented NAP.

## C. Conversion
- CTA/forms everywhere; wording ×4 languages: indicative price + admin confirms every
  request personally + no online prepayment/pay on arrival. No instant-confirmation promise.
- C10 1,436 MAD/night vs 599–744 others: flagged management verification (Booking
  evidence later: from 893 Sep, summer higher; reconciliation pending owner approval).

## D. Performance (VM via proxy, median)
| Page | TTFB | Total | HTML raw |
|---|---|---|---|
| prod home | 1.365s | 1.635s | 243,601 B |
| staging home | 0.923s | 1.110s | 244,747 B |
| prod unit2 | 1.048s | 1.228s | 142,860 B |
| staging unit2 | 1.367s | 1.605s | 143,877 B |
- Lighthouse partial (6/8 NO_FCP through proxy): staging mobile Perf 56 A11y/BP 100
  CLS 0.005 LCP 2,960ms; prod desktop Perf 76 A11y/BP/SEO 100 CLS 0.008 LCP 1,064ms.
  LCP=FCP (hero text). Defensible CWV needs PSI median-of-3 (not done).
- Root cause: SSR every hit (private,no-store), force-dynamic + headers()/DB in layout,
  assistant bundle every page. ISR needs route-group phase; hosting decision owner.
- Before/after: staging fixes are a11y/SEO/honesty, no payload change claimed.

## E. Domain
http→https 301, www→apex 301, slash 308, proper 404s, HSTS+CSP/nosniff/frame.
Minor: http+www 2 hops. No DNS changed.

## Tests
tsc clean; lane-b-staging 17/17; seo 42/42; es 120/120.

## Owner decisions remaining
Hosting/Postgres by 2026-12-31; seasonal grid; C6/C10 Booking reconciliation approval,
C7/C12 no Booking listing; deposit+RIB; SMTP; WhatsApp API; GBP/GSC; iCal final phase;
NAP/postal; beds/building confirms; llms.txt refresh approval (staging).

## Production launch checklist (only with explicit approval)
1. Backup DB+code checkpoint. 2. Merge staging→main curated, secrets scan.
3. Deploy, verify 17 units ×4 langs, booking synthetic, admin login.
4. PSI median-of-3 prod. 5. GSC sitemap submit (access). 6. Rollback = previous main SHA.

Verdict: STAGING VERIFIED — production healthy read-only; management/hosting decisions remain.
