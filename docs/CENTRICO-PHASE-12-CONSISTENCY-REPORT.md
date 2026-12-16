# CENTRICO Phase 12 — Four-language content consistency (2026-12-16)

Staging/docs only. Production untouched. Registry:
CENTRICO-PHASE-12-PROPERTY-REGISTRY.md; matrix:
CENTRICO-PHASE-12-EVIDENCE-MATRIX.md.

## Method
Every claim surface checked per unit × FR/AR/EN/ES: title/meta primary +
differentiator (`lib/seo-keywords.ts`), editorial character/bestFor
(`lib/editorial.ts`), FAQ (`lib/seo.ts unitFaqs`), detail grid/cards
(`DISPUTED_SPECS` omission), schema (`lib/seo.ts`, bedrooms/floorSize
omitted when disputed, petsAllowed false, exact price), booking summary
(price only), assistant (`lib/assistant-units.ts` mirrors the same sets).

## Inconsistencies found and fixed on staging
1. **C8 balcony** asserted in primary/differentiator/secondaries ×4
   ("balcon jardin") while FAQ hedged — and C8 was missing from
   `BALCONY_TO_CONFIRM`, so FAQ actually denied a confirmed terrace.
   Fixed: neutral primary "séjour ouvert", C8 added to
   `BALCONY_TO_CONFIRM` (FAQ now hedges consistently).
2. **C11 balcony** asserted in bestFor ×4 ("balcon face au jardin")
   while FAQ hedged. Fixed: bestFor neutralized.
3. **C13 twin beds** asserted in differentiator + secondaries ×4 while
   beds are `DISPUTED_SPECS`-omitted in grid/schema. Fixed:
   differentiator now "deux chambres familiales, environ 75 m²";
   twin secondaries removed. Editorial body keeps "photographed as it
   is" photo wording only.
4. **Stale missingFacts/intent comments**: C4 indicative-price, C5
   no-bathroom-photo, C6/C7/C8 building-provisional (linked Bendiban
   2026-12-16; C10/C11 remain unproven and gated).

## Consistent already (verified, unchanged)
- Prices exact ×17 everywhere; pets prohibited ×17; only C4 terrace
  claimed; C10 bedrooms, C12–C15 beds, C2 surface omitted in
  grid/schema/FAQ/keywords; C10/C11 district/address/map/schema
  suppressed ×4; Phase 11 H1 ×4 + slogan preserved; titles/
  differentiators unique per language (phase12 test).

## Remaining photo-wording (acceptable, not amenity claims)
C1/C2/C14/C16/C17 "photographed balcony", C12 "photographed terrace",
C13 twin "photographed as it is" — explicitly photo-based, FAQ hedges
confirmation. Management confirmation would upgrade these to claims;
until then wording must not strengthen.
