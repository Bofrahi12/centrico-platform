# CENTRICO SEO/GEO staging QA — 2026-12-16

Scope completed on staging only. Production was not deployed in this phase.

- Staging: https://centrico-staging.onrender.com/
- Branch: `centrico-final-staging`
- Commits: `9652768` (price-warning removal + schema/llms), `b767ba8`
  (keyword cluster map + confirmed-price metadata)
- Keyword map: `docs/SEO-GEO-KEYWORD-CLUSTER-MAP-2026-12-16.md`

## Before → after

- Before: staging HTML contained `priceUnverified` 17 times and the French
  “Tarif à confirmer par notre équipe” string in serialized page data;
  price copy called rates indicative/date-dependent; Apartment schema had
  no Offer price; llms.txt said prices varied by date/season.
- After: all 124 sitemap URLs crawled on staging returned 200; zero
  `priceUnverified` / French price-confirmation warnings; confirmed nightly
  price wording in FR/AR/EN/ES; Apartment and property schema include MAD
  Offer prices matching visible prices; llms.txt lists all 17 confirmed
  nightly prices.

## Crawl / technical QA

- Sitemap: 124 URLs (31 canonical paths × FR/AR/EN/ES), all 200.
- Titles: no duplicates in crawled set.
- H1: exactly one on every crawled URL.
- Canonical: production canonical URLs preserved on staging.
- Hreflang: fr/ar/en/es/x-default present (HTML `hrefLang` casing).
- Robots: public + AI crawlers allowed; `/admin` and `/api/` disallowed;
  sitemap declared.
- Schema spot-check: Centrico 6 Apartment Offer = 873 MAD/night.
- Prices preserved: C1 620, C2/C3/C4 735, C5 702, C6 873, C7 658,
  C8 661, C9 744, C10 700, C11 744, C12 658, C13/C14 744,
  C15/C16 669, C17 599 MAD/night.
- Booking model preserved: manual team confirmation, payment on arrival,
  no instant confirmation/online prepayment claim.

## Tests

- `npx tsc --noEmit` — pass.
- `npm run build` — pass.
- Seasonal/flat pricing test — all C1–C17 Jan/May/Aug totals pass.
- `npm run test:seo` — 42 passed.
- `npm run test:assistant` — 9 passed after updating stale indicative-price
  and C6 budget expectations.

## Not done / approval gate

- Production deploy: **not done in this phase; owner approval required**.
- Search volumes/difficulty: not validated; seed explicitly says so.
- Search Console/GA4/GBP: authorized access/data still required.
- No new landing pages: existing home, luxury, family, romantic, centre,
  Idrissia, Bendiban, guides, and 17 unit pages cover justified intent
  without cannibalization or invented neighborhood claims.
