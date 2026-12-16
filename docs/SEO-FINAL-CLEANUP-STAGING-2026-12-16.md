# Centrico staging final SEO cleanup — 2026-12-16

Staging only. Production untouched in this phase; explicit final approval required before publish.

## Implemented
- Preserved all 17 confirmed flat prices exactly: C1 620, C2/C3/C4 735, C5 702, C6 873, C7 658, C8 661, C9 744, C10 700, C11 744, C12 658, C13/C14 744, C15/C16 669, C17 599 MAD/night.
- No price-warning copy in public marketing surfaces.
- Non-price unknown/disputed details omitted from public cards, collection, apartment detail grid, index rows and assistant comparison instead of internal «à confirmer» notes:
  - C6/C7/C8 (and C10/C11) provisional building/district label omitted in unit hero; no invented location.
  - C10 bedroom count omitted (disputed); capacity retained.
  - C14/C15 bed count omitted (disputed).
  - C17 balcony hedge removed; copy says photographed balcony only, detail/FAQ do not claim confirmed terrace. Only C4 terrace confirmed.
  - C2 surface omitted where disputed.
- Payment FAQ/policy: pay on arrival, no online prepayment; payment methods not claimed, team specifies arrangements at confirmation.
- Pets FAQ/policy/assistant/landings: ask before booking; no blanket accepted claim.
- Availability wording clarified as subject to team confirmation (manual confirmation preserved).
- Guide pages strengthened with internal links to Centrico 4, 17, 8 and luxury landing.
- llms.txt retained with all 17 canonical unit links/prices; unknown facts remain in its do-not-state section.
- Existing landings, metadata, hreflang, canonical, schema, sitemap and robots retained; no duplicate pages/redesign.

## Local tests before staging deploy
- `npx tsc --noEmit`: pass.
- `npm run test:seo`: 42 passed.
- `npm run test:assistant`: 9 passed.
- `npm run build`: pass, shared First Load JS 103 kB.

## Live staging verification
To be completed after staging deploy: crawl sitemap URLs, 17 units × FR/AR/EN/ES, titles/descriptions duplicates, canonical/hreflang, JSON-LD parse, booking CTA links, llms/robots, price-warning scan, mobile viewport spot checks.
