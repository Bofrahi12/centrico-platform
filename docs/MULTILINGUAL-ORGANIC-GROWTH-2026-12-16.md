# CENTRICO — multilingual organic growth implementation, 2026-12-16
Staging only (branch centrico-final-staging). Production untouched.
No new pages, no doorway/thin content, no keyword stuffing, no invented
claims/ratings/prices/availability. Existing pages improved only.

## Audit first
Existing strength confirmed live on staging before edits: 124 URLs,
FR/AR/EN/ES home + luxury/family/romantic/centre landings + Idrissia/
Bendiban property pages (district titles already, e.g. «CENTRICO 2 —
شقة مفروشة في بندبان، طنجة») + 17 unit pages x4, hreflang/canonical/
schema/llms.txt from prior SEO/GEO work. Gaps were intent phrasing:
Arabic daily-rental (كراء باليوم) and direct-booking phrasing, FR
location à la nuit / courte durée in home copy, EN short-stay/Morocco
phrasing, ES alquiler por días phrasing.

## Pages improved + before/after examples
- AR home `/ar`: title «شقق مفروشة للإقامة في طنجة» →
  «شقق مفروشة في طنجة للكراء باليوم | CENTRICO»; description now
  «كراء شقق مفروشة باليوم في طنجة: 17 شقة في الإدريسية وبندبان… حجز
  شقة مباشرة، والدفع عند الوصول بلا دفع مسبق»; hero/intro add الكراء
  اليومي + إدريسية/بندبان + real photos/sourced reviews; new FAQ
  «هل يمكن كراء شقة مفروشة باليوم في طنجة؟».
- FR home `/` (title preserved to protect strength): description now
  «Location courte durée à Tanger : 17 appartements meublés…»; intro
  adds location à la nuit Idrissia/Bendiban; new FAQ on renting by the
  night. Keywords add location appartement Tanger nuit / familial.
- EN home `/en`: description «Short stay furnished apartments in
  Tangier, Morocco… Direct booking, pay on arrival»; intro + FAQ on
  short-stay rental; no cheapest/guaranteed-savings claim (tested).
- ES home `/es`: description «Alquiler de apartamentos amueblados por
  días en Tánger… Reserva directa, pago a la llegada»; intro + FAQ
  alquiler por días, natural Spanish.
- Centre landing x4 meta descriptions: FR réservation directe/courte
  durée, EN direct booking/short stay, AR الكراء اليومي, ES reserva
  directa/alquiler por días. Family/luxury/romantic landings already
  carried their intent titles/descriptions — unchanged.

## Intent coverage by language
| Lang | Intents now covered on existing pages |
|---|---|
| AR | شقق مفروشة في طنجة (home title), كراء شقق باليوم / شقق للكراء اليومي (home desc/hero/FAQ/centre), حجز شقة مباشرة (desc/FAQ), شقق عائلية في طنجة (family landing title), شقق مفروشة في إدريسية/بندبان طنجة (property titles + home intro) |
| FR | location appartement Tanger nuit (keywords/FAQ), appartement meublé Tanger réservation directe (centre desc), location courte durée Tanger (home desc), appartement familial Tanger (family landing), appartement Idrissia/Bendiban Tanger (property titles) |
| EN | furnished apartments Tangier (title), short stay apartment Tangier (desc/FAQ), direct booking apartment Tangier (desc/centre), family apartment Tangier (family landing), apartment rental Tangier Morocco (desc/intro/keywords) |
| ES | apartamentos amueblados Tánger (title), alquiler apartamento por días Tánger (desc/FAQ/keywords), reserva directa apartamento Tánger (centre desc/keywords) |

Verified advantages only: 17 apartments, two locations, real photos,
sourced reviews, manual administration confirmation, payment on
arrival, no online prepayment.

## Technical / duplicate / thin checks
- New test `test:organic-growth` 42/42: intent terms present, stuffing
  thresholds (primary city term <=40 in home copy), unique titles and
  descriptions per language across home+landings, description length
  80–220 chars, no cheapest/guaranteed claims, pets/cancellation-pending/
  honest-calendar invariants.
- Existing suites: test:seo 42/42, test:final-staging 25/25, tsc clean,
  production build OK. No URL added/removed (still 124), so sitemap,
  hreflang, canonical and schema surfaces unchanged in structure.
- Duplicate/thin: no new page created; each intent maps to one existing
  canonical page per the cluster map; FAQ additions are unique per
  language and answer real booking questions.

## Tracking gaps + companion doc
See docs/MEASUREMENT-OWNER-ACCESS-ADS-PROPOSAL-2026-12-16.md:
measurement funnel plan (existing internal events + attribution;
GA4 placeholder only, no gtag live), owner access checklist for
GSC/GA4/GBP via official permissions (never passwords), and a
Google Ads FR/EN proposal only (prior 50 MAD/day not approved;
nothing created, no spend).

## Exact files changed
- lib/i18n/dict.ts (home copy x4: meta/keywords/hero/intro/FAQ)
- lib/i18n/landings.ts (centre landing meta descriptions x4)
- tests/multilingual-organic-2026-12-16.ts (new), package.json script
- docs/MEASUREMENT-OWNER-ACCESS-ADS-PROPOSAL-2026-12-16.md (new)
- docs/MULTILINGUAL-ORGANIC-GROWTH-2026-12-16.md (this file)

## Live staging verification
Recorded after deploy in the agent report (home x4 + centre/family/
property pages 200, new titles/descriptions present, invariants).
Production centrico.ma untouched — old wording still live there until
explicit owner approval to deploy.
