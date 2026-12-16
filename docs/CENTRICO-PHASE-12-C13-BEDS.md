# CENTRICO — Phase 12 C13 Beds Evidence

Date: 2026-12-16 · Docs only · Production untouched · No code edits (Lane A).
Sources read: `lib/seed.ts` (AUDIT_UNITS, UNIT_PHOTO_FILES, prices), `lib/editorial.ts`
(DISPUTED_SPECS, BUILDING_TO_CONFIRM, BALCONY_TO_CONFIRM, PHOTO_ROOMS, UNIT_EDITORIAL),
`lib/seo-keywords.ts`, `lib/disclosures.ts`,
`docs/CENTRICO-PHASE-11-C1-C17-OPTIMIZATION-MATRIX.md`, `management-links-2026-12-13.md`.
Owner instruction 2026-12-16 overrides where stated (prices, pets, C4 terrace).

**Evidence hierarchy:** Booking.com (exact hotelId) > Airbnb (exact listing ID) >
written management confirmation > internal seed/editorial/SEO copy. Exact ID only.
**Renumber traps — never transfer facts across:** Booking slug `centrico-9`=C14,
`centrico-10`=C15, `centrico-12`=C17, `centrico-8`=C13. A slug match is NOT identity.
**Status:** Verified = owner/written-management confirmed or exact-ID top-source
evidence with no conflict · Unverified = single/internal/attributed source, or
seed `verified=0` · Conflicting = sources disagree. UNVERIFIED claims must be
omitted or hedged publicly, never asserted. Nothing below is invented; gaps say UNVERIFIED.

## What is actually documented
- Seed AUDIT_UNITS C13: capacity 5, bedrooms 2, **beds 4**, bathrooms 1, ~75 m²,
  floor 2, Bendiban (stated on exact Airbnb page, Florencia St, live 2026-12-13).
  Note: “2 chambres / 4 lits / environ 75 m² (Booking, relayé 2026-12-15, URL en attente)”.
- `DISPUTED_SPECS['centrico-13'] = ['beds']` — beds row omitted from grid/schema/FAQ.
- Editorial story asserts “quatre lits — dont une [chambre] aux lits jumeaux
  photographiée”; SEO differentiator “deux chambres familiales, lits jumeaux” and a
  secondary keyword repeats twin beds. PHOTO_ROOMS: bedroom photos 6 and 8.
- Airbnb ID 1260911509077691156 · Booking hotelId 12898028. **Trap:** Booking slug
  `centrico-8` displays C13 — any bed data read off that slug must be re-keyed to
  hotelId 12898028 before use; never transfer to C8.
- Price 744 MAD and pets prohibited: Verified (owner 2026-12-16). Irrelevant to beds.

## Conflict analysis
No second bed count is recorded in the sources read (unlike C14: Airbnb 2 vs Booking 3).
C13 is therefore **disputed-by-flag, single-sourced-by-value**: the “4 beds / twin”
claim rests on a relayed Booking figure with URL pending + photo interpretation,
while code simultaneously treats beds as disputed. Status: **CONFLICTING (flag vs
copy) / value UNVERIFIED**. Bed types beyond “twin room”, sizes, sofa-bed presence,
and which room holds what: **UNVERIFIED** — do not publish a bed map.

## Verdict / ask
One written management line closes it: per bedroom, bed type+size+qty, plus living-room
sofa-bed yes/no, for C13 / hotelId 12898028 / Airbnb 1260911509077691156. Until then:
keep beds omitted in grid/schema/FAQ and soften differentiator/story twin-bed claim
to match (code lane, not this docs lane). Same written ask covers C12 (double+child
relay, still flagged), C14 (2 vs 3), C15 (3 vs 2+sofa-bed).
