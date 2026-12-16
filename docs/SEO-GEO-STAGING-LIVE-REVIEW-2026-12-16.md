# CENTRICO staging live-review SEO implementation — 2026-12-16

Staging only: https://centrico-staging.onrender.com/ — production not deployed in this phase.

## Before crawl (live staging)
- Sitemap 124 URLs, all 200; no duplicate titles/descriptions; exactly one H1 each.
- Canonical on 124/124; hreflang fr/ar/en/es/x-default present; Arabic RTL 31/31.
- Zero “Tarif à confirmer” price warnings; disputed facts keep «à confirmer».
- JSON-LD present (2–8 blocks/page); robots allows public + AI crawlers, disallows /admin + /api/.
- llms.txt listed only 4 example unit links, not all 17 explicitly.

## Implemented (no duplicates/rebuild)
- Home FAQ +2 verified Q&A in FR/AR/EN/ES: Idrissia vs Bendiban selection; airport ~11 km / beach ~2.5 km approximate distances.
- WebPage JSON-LD added to 4 landing pages ×4 languages and C1–C17 ×4 languages, linked to WebSite/Organization.
- Landing pages: visible breadcrumb; internal links to CENTRICO 1, CENTRICO 2, reservation, contact (plus existing landings/guides/units).
- Apartment pages: internal links to family/central landing by capacity + Tangier guide (plus existing property/related/collection/WhatsApp).
- llms.txt: explicit canonical links + confirmed MAD/night price for all 17 units; FAQ anchor added.
- Prices unchanged: C1 620, C2/C3/C4 735, C5 702, C6 873, C7 658, C8 661, C9 744, C10 700, C11 744, C12 658, C13/C14 744, C15/C16 669, C17 599.
- Unknown/disputed facts preserved (building assignment 6/7/8/10/11, C10 bedrooms, C14/C15 beds, C2 surface, balcony/terrace, postal code, pets/payment methods).

## Files
- lib/i18n/dict.ts, lib/seo.ts, components/views/LandingView.tsx,
  components/views/ApartmentView.tsx, public/llms.txt, this doc.

## Tests
- npx tsc --noEmit pass; npm run build pass (shared First Load JS 103 kB).
- npm run test:seo 42/42; npm run test:assistant 9/9.
- After-deploy staging crawl + JSON-LD parse + booking-link check recorded in final report.
