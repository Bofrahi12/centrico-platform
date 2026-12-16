# CENTRICO Phase 11 — Homepage SEO/GEO (2026-12-16)

**Staging only; production untouched.**

## Implemented
1. Localized descriptive H1 ×4 (see H1 report) — the Phase 10
   critical gap.
2. Conversion micro-fix (Phase 10 backlog P8): reservation summary
   total shows the localized “checking…” state with `aria-live`
   while the quote loads instead of a bare dash
   (`components/ReservationForm.tsx`).

## Verified already-correct (no change, evidence in code)
- Titles/meta ×4 descriptive with city + offer (dict `home.metaTitle/
  metaDescription`); OG mirrors.
- Identity in hero: official site eyebrow, Idrissia+Bendiban, 17
  apartments, 599–873 MAD/night, direct booking, management
  confirmation, pay on arrival, no advance payment (trust strip).
- Canonical + hreflang fr/ar/en/es/x-default via `pageMetadata`
  (124/124 verified Phase 6); schema Organization/WebSite/FAQ/
  LodgingBusiness with exact prices, no fabricated ratings.
- Internal links: collection, properties, landings, guide, FAQ,
  reservation; image alt localized (`heroAlt`, room captions).
- llms.txt accurate (Phase 10 live check).

## Deliberately NOT changed
- `/proprietes/centrico-2` meta lacks “Lt 74”: verified intentional —
  Bendiban assignment for C10/C11 is unproven, meta must not assert
  the lot for the whole building (`PropertyView.tsx` provisional
  flag). Revisit only with management building evidence.
- No new pages, no doorway pages, no unverified facts, no SLA or
  cancellation wording (management-blocked).

## Expected impact (hypothesis)
Clearer topical/language signal on the four homepages for
“appartements meublés Tanger / شقق مفروشة طنجة / furnished apartments
Tangier / apartamentos amueblados Tánger”. Actual: NOT MEASURABLE YET
— Dec 19 framework governs any claim.
