# CENTRICO production vs staging reconciliation — 2026-12-16

Production was read-only. Fixes were implemented for staging only; explicit approval is required before any production deployment.

## Crawl evidence
- Sitemap paths checked on both hosts: 124/124 returned 200 on production and staging.
- Sitemap hreflang: fr/ar/en/es/x-default on all 124 entries.
- Canonicals sampled on home, Arabic C17, English CENTRICO 2 and Spanish cancellation point to centrico.ma on both hosts.
- JSON-LD sampled pages parse successfully; staging sends `x-robots-tag: noindex, nofollow`.
- robots.txt allows public/AI crawlers and disallows `/admin` and `/api/`.

## Discrepancies found and staging fixes
1. CENTRICO 2 allocation: production already had the corrected seven-family-two-bedroom description (Idrissia C1–C4; Bendiban C6/C13/C17), while staging DB still showed the generic varied-sizes description. Added the exact staging DB description to the seed correction map in `lib/seed.ts`.
2. Price wording: featured/collection cards used “dès/from/ابتداءً من/desde”, while apartment/similar listings used “environ/about/حوالي/unos”, despite confirmed flat nightly prices. Standardized all to exact amount per night in `components/Collection.tsx`, `components/format.tsx`, and `lib/i18n/index.ts`. No price values or date/pricing behavior changed.
3. llms.txt contained public “to be confirmed” wording for postal code and C10 bedrooms. Removed those internal uncertainty phrases and omitted the unconfirmed fields in `public/llms.txt`. The explicit do-not-state section remains for genuinely unresolved facts.
4. No obsolete public “à confirmer” price/Bendiban/pets wording was found on sampled production or staging pages. Pets remain strictly prohibited; CENTRICO 2 Bendiban address remains Rue Florencia Lt 74, Tanger.

## Verified / unresolved data
- C10 bedrooms: Airbnb 2 vs Booking-side mirror 1; no direct Booking page retrieved, so bedroom claim remains omitted. Do not publish either count as verified.
- C14 beds: Airbnb 2 vs Booking mirror 3 including sofa bed; bed count remains omitted.
- C15 beds: sources conflict 3 vs 2 + sofa bed; bed count remains omitted.
- C17 balcony: own photo visually verified; copy says photographed balcony only. No terrace claim. Only C4 terrace is confirmed.
- Cancellation: management facts recorded 2026-12-13 confirm free cancellation until 7 days before arrival; late cancellation/no-show = first night due, pay on arrival, never auto-charged. Published FR/AR/EN/ES copy matches.
- Prices preserved exactly: C1 620, C2/C3/C4 735, C5 702, C6 873, C7 658, C8 661, C9 744, C10 700, C11 744, C12 658, C13/C14 744, C15/C16 669, C17 599 MAD/night.

## Tests
- `npx tsc --noEmit`: pass.
- `npm run test:seo`: 42/42 pass.
- `npm run test:assistant`: 9/9 pass.
- Production build and live staging verification recorded in the delivery report after staging deploy.

## Approval gate
Do not deploy these staging fixes to production without explicit owner approval.
