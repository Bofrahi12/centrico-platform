# CENTRICO — 4-day Labo-method ranking plan (2026-12-16)

Honest promise: page 1 on empty-competition keywords + Maps/AI-answer
presence within days once production + management access land; big
keywords (« location appartement Tanger ») take weeks against Booking/
Airbnb/Avito/Mubawab. No #1 guarantee — same rule as Labo Ahlam.

## Keyword → page map (implemented on staging, existing pages only)

| Keyword | Page | Where |
|---|---|---|
| شقق مفروشة في الإدريسية طنجة | /ar/proprietes/centrico-1 | title «شقق مفروشة في الإدريسية طنجة», desc, guide |
| شقق مفروشة في بندبان طنجة (+بنديبان) | /ar/proprietes/centrico-2 | title/desc; variant بنديبان in guide + llms |
| شقق عائلية للكراء اليومي في طنجة دفع عند الوصول | /ar/appartements-famille-tanger | title + description |
| حجز شقة في طنجة بلا دفع مسبق | /ar/appartements-centre-tanger | description + guide block |
| appartement meublé Bendiban/Idrissia Tanger | /proprietes/centrico-2, /proprietes/centrico-1 | titles, centre desc |
| apparthôtel Tanger paiement à l'arrivée | /guide-idrissia-bendiban (+home eyebrow) | guide price/booking block |
| location appartement Tanger sans prépaiement | /appartements-centre-tanger | description |
| apartamentos amueblados en Tánger pago a la llegada | /es/appartements-centre-tanger | description |
| alquiler por días en Tánger reserva directa | /es/appartements-centre-tanger + guide | description + guide block |
| furnished apartments Idrissia Tangier | /en/proprietes/centrico-1 | title |
| Tangier apartment pay on arrival no prepayment | /en/appartements-centre-tanger | description |

Before→after examples: AR family title «شقق عائلية في طنجة» →
«شقق عائلية للكراء اليومي في طنجة»; property titles singular
«شقة مفروشة في الإدريسية، طنجة» → plural exact-intent
«شقق مفروشة في الإدريسية طنجة»; FR centre desc → «Location
appartement Tanger sans prépaiement…». Stale «most reviewed» claim
(Centrico 3) corrected to «among the most reviewed» x4.

## Day-by-day status

### Day 1 — publish + indexing
- DONE staging: multilingual SEO (d4b7d70) + empty-keyword layer (this commit).
- NEEDS PRODUCTION: deploy verified live (running separately, owner-approved).
- READY: IndexNow key file in public/ + scripts/indexnow-submit.mjs
  (dry-run default). After production serves https://centrico.ma/<key>.txt,
  run exactly: `node scripts/indexnow-submit.mjs --submit`
- NEEDS MANAGEMENT: Search Console access → submit sitemap
  https://centrico.ma/sitemap.xml, request indexing per core URL
  (home x4, proprietes x2 x4, family/centre landings, guides).
- NEEDS MANAGEMENT: Bing Places claim both addresses (same NAP sheet below).

### Day 2 — Maps + reviews (fastest local ranking)
- PREPARED: GBP checklist + review-request drafts + NAP audit in
  docs/RANKING-DAY2-4-PREP-2026-12-16.md.
- NEEDS MANAGEMENT: GBP access/creation for Idrissia + Bendiban,
  permission to ask past guests for genuine reviews. No fake reviews, ever.
- BLOCKER: postal code unresolved (90000 vs 90060) + legal identity —
  do not publish guessed NAP; management confirms first.

### Day 3 — GEO content (done on staging)
- Existing guides reused, no new thin pages: guide-idrissia-bendiban
  gained «price per night 599–873 MAD + how to book without
  prepayment» block x4 (AR/FR/ES/EN) with direct answers; family
  intent covered by family landing; FAQ + schema already present.
- llms.txt updated: district phrases AR/FR/ES, pay-on-arrival/no
  prepayment, confirmed 599–873 MAD range.
- Internal links: guide ↔ proprietes/landings/reservation already
  wired; landing hero alt is localized title text; property hero alt
  localized. Alt audit: no empty alt on key heroes found.

### Day 4 — links + measurement
- PREPARED: free directories list + submission data sheet + short-video
  titles in docs/RANKING-DAY2-4-PREP-2026-12-16.md.
- NEEDS OWNER: phone check in Tangier on the empty-keyword list +
  Search Console impressions; fix weak titles from real data.

## Tests
test:organic-growth 61/61 (empty keywords, stuffing, unique titles),
test:seo 42/42, test:final-staging 25/25, tsc clean, build OK.
Invariants intact: 17 prices, pets prohibited, addresses, manual
confirmation, pay at arrival, honest calendar, cancellation pending.
Production untouched by this task.
