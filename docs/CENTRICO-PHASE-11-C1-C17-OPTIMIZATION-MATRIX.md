# CENTRICO — Phase 11: C1–C17 Optimization Matrix

Date: 2026-12-16 · Docs only · Production untouched, no code edits in this package.
Prices below are the owner-confirmed flat nightly prices (MAD/night) supplied for
Phase 11; locations per the same instruction. No spec is invented: every other
fact is traced to code inspected 2026-12-16 (`lib/seo-keywords.ts`,
`lib/editorial.ts`, `lib/seo.ts`, `components/views/ApartmentView.tsx`,
`lib/i18n/index.ts`). Where code comments and the Phase 11 instruction disagree,
the disagreement is flagged, not silently resolved.

## How title / meta / H1 uniqueness works today (all 17 units)

`apartmentMetadata()` in `components/views/ApartmentView.tsx` (the metadata code
lives there, not in `lib/seo.ts`; `lib/seo.ts` holds JSON-LD builders + FAQ
generators) builds, per unit and per language:

- **Title:** `Centrico N — {primary keyword, capitalised} | CENTRICO`, where the
  primary keyword is that unit's own entry in `UNIT_KEYWORDS`
  (`lib/seo-keywords.ts`). All 17 primaries are distinct in each of FR/EN/AR/ES,
  so all 68 titles are unique by construction. Caveat: `pageMetadata()`
  (`lib/i18n/index.ts`) drops the `| CENTRICO` suffix when the absolute title
  exceeds 65 characters — uniqueness survives, brand suffix does not.
- **Meta description:** `Centrico N: {differentiator} {place}, up to {capacity}
  guests. Check dates and book direct — payment on arrival.` (localized).
  Differentiator + capacity + district make each description unit-specific;
  the closing CTA sentence is shared template text.
- **H1:** `Centrico N — {differentiator}` (same differentiator as meta).
- **Keywords meta:** primary + secondaries from the same `UNIT_KEYWORDS` entry.
- **Canonical + hreflang:** `pageMetadata()` emits canonical and language
  alternates for `/appartements/centrico-N` in FR (root), `/ar`, `/en`, `/es`.
- **Structured data:** `Apartment` JSON-LD with `offers.price` = the unit's
  nightly MAD price, `petsAllowed: false`, occupancy; **no** ratings, geo
  coordinates or postal code in markup (`lib/seo.ts` header rules).
  `numberOfBedrooms` / `floorSize` are omitted when disputed (see matrix).
- **FAQ:** 6 unit-unique FAQs from `unitFaqs()` (`lib/seo.ts`) — capacity,
  location, how to book/pay, price (exact MAD figure), terrace/balcony,
  parking — each naming the unit, in 4 languages.
- **District gating:** for `BUILDING_TO_CONFIRM` units (C10, C11 only, per
  `lib/editorial.ts`) the district is suppressed in title/meta place, hero
  eyebrow, located text, schema address/containment, map section and FAQ
  where-answer. Every other unit claims its district.

## Shared patterns (apply to every row unless the row says otherwise)

- **Internal links in:** home collection (all 17 cards, `Collection.tsx`),
  its building page (`PropertyView.tsx` index rows), related rail of other
  units (deterministic rotation: next 3 same-building + 1 cross-building,
  `ApartmentView.tsx`), landing pages that select it (`LandingView.tsx`).
- **Internal links out:** breadcrumb → home + building; location section →
  `/guide-idrissia-bendiban` + building page; bottom row → whole collection
  (`/#collection`), `/appartements-famille-tanger` (capacity ≥ 5) or
  `/appartements-centre-tanger` (capacity < 5), `/guide-tanger`, WhatsApp.
  **Exception C10/C11:** no location section, so no guide/building link there.
- **Price / CTA presence:** exact nightly price in booking panel + mobile
  sticky bar + immersive-tour price text (`priceLabelLang`), labelled
  "tarif confirmé par nuit" (localized); availability check, always-visible
  direct-request link, WhatsApp (panel, sticky bar, bottom, floating button)
  with dates/guests prefilled. Price also in FAQ answer, schema `Offer`,
  collection card, and the Phase 5 reservation apartment list.
- **4-language status:** FR/AR/EN/ES all present — editorial
  (`UNIT_EDITORIAL`, all 17), keyword/differentiator (`UNIT_KEYWORDS`, all 17),
  FAQ, metadata, booking panel. No unit is missing a language.
- **Disputed specs omitted, not labelled:** detail grid, schema and FAQ drop
  disputed fields silently (`DISPUTED_SPECS` in `lib/editorial.ts`); no public
  "à confirmer" text. Balcony-unconfirmed units get a hedged FAQ answer
  ("photos show a balcony or terrace; ask on WhatsApp"), never a claim.

## Matrix

Local-terms shorthand: **Idrissia** = Idrissia / Drissia / الإدريسية /
الدريسية; **Bendiban** = Bendiban / Ben Dibane / بندبان / بنديبان;
city terms Tanger / Tangier / طنجة / Tánger and stay terms location courte
durée / كراء باليوم / short stay / corta estancia apply site-wide (home FAQ +
keyword secondaries), not repeated per row.

| Unit | Price MAD/night | Location | Title/meta uniqueness (FR primary shown; EN/AR/ES equivalents exist) | Local terms in unit copy | Content gaps | Internal links | Price/CTA | 4-lang | Disputed specs omitted | Improvement action + priority |
|---|---|---|---|---|---|---|---|---|---|---|
| C1 | 620 | Idrissia (CENTRICO 1) | Unique: "appartement meublé 2 chambres Idrissia"; differentiator "grand deux-chambres familial" | Idrissia; familial / 5 voyageurs | Floor not in seed data (`missingFacts`); balcony unconfirmed (hedged FAQ) | Shared pattern; famille landing | Shared; cheapest Idrissia unit — price is a differentiator not used in title/meta | FR/AR/EN/ES ✓ | None in `DISPUTED_SPECS`; balcony not claimed | **P3** — confirm floor + balcony with management; consider price-led secondary only if owner approves | 
| C2 | 735 | Idrissia (CENTRICO 1) | Unique: "appartement meublé coin bureau Idrissia"; differentiator "deux chambres et coin bureau" | Idrissia; télétravail / coin bureau | No confirmed public rating (honest on-page block + WhatsApp CTA); surface disputed; facility chips suppressed (amenities unconfirmed) | Shared pattern; famille landing | Shared + extra honest-rating WhatsApp block | FR/AR/EN/ES ✓ | Surface (70 vs 45 m²) omitted from grid/schema | **P1** — get management-confirmed surface + amenities; rating only when a real public listing exists, never invented |
| C3 | 735 | Idrissia (CENTRICO 1) | Unique: "appartement familial 2 chambres Idrissia"; differentiator adds "au 4e étage" | Idrissia; familial / 5 voyageurs | Lift/stairs wording for upper floors needs management text; stairs note shown (floor ≥ 4, CENTRICO 1) | Shared pattern; famille landing | Shared | FR/AR/EN/ES ✓ | None | **P2** — management wording on lift/stairs; C3 is a proven indexed unit (FR+AR) — protect its title/H1 from churn |
| C4 | 735 | Idrissia (CENTRICO 1) | Unique: "appartement meublé avec terrasse Idrissia"; differentiator "terrasse confirmée au 5e étage" — only confirmed-terrace unit | Idrissia; terrasse | `missingFacts` still says "official direct price (indicative only)" — stale vs owner-confirmed 735; stairs note shown | Shared pattern; famille landing; building hero photo is C4's | Shared | FR/AR/EN/ES ✓ | None; terrace is confirmed, claimed | **P3** — fix stale `missingFacts` comment in a future code pass; strongest unit, use as internal-link donor |
| C5 | 702 | Bendiban (CENTRICO 2) | Unique: "appartement meublé lumineux Bendiban"; differentiator "pied-à-terre lumineux au patio jaune" | Bendiban; patio jaune | Bathroom-photo status contradictory in code: `missingFacts`/view comment say no bathroom photo, `PHOTO_ROOMS` classifies photo 9 as bathroom — verify against real photos; balcony unconfirmed | Shared pattern; centre landing | Shared | FR/AR/EN/ES ✓ | None in `DISPUTED_SPECS`; balcony not claimed | **P2** — visually verify bathroom photo, then align code comments/copy; do not claim until verified |
| C6 | 873 | Bendiban (CENTRICO 2) | Unique: "appartement meublé 2 chambres 5 voyageurs Tanger" — note: primary says Tanger, not Bendiban | Tanger centre (title); Bendiban in page/building copy | `missingFacts` still says building provisional + balcony mirror-only — stale vs Phase 11 location (Bendiban) and `BUILDING_TO_CONFIRM` (C10/C11 only); balcony unconfirmed | Shared pattern; famille landing | Shared; highest price (873) — no price signal in title/meta | FR/AR/EN/ES ✓ | None; balcony not claimed | **P2** — refresh stale keyword comments; consider Bendiban in primary at next title revision (measure first, see framework doc) |
| C7 | 658 | Bendiban (CENTRICO 2) | Unique: "appartement meublé cuisine rouge Tanger" — Tanger, not Bendiban, in primary | Tanger centre (title); Bendiban in page copy | Surface unknown; `missingFacts` building-provisional note stale (see C6); balcony unconfirmed | Shared pattern; centre landing | Shared | FR/AR/EN/ES ✓ | None; surface absent (unknown, not disputed) | **P2** — obtain surface from management; align stale comments; Bendiban-in-title candidate |
| C8 | 661 | Bendiban (CENTRICO 2) | Unique: "appartement meublé balcon jardin Tanger" — balcony in primary while balcony status is "to confirm" in FAQ logic | Tanger centre (title); Bendiban in page copy | Balcony claim strength differs between title (asserted) and FAQ (hedged); `missingFacts` building note stale | Shared pattern; centre landing | Shared | FR/AR/EN/ES ✓ | None in `DISPUTED_SPECS`; balcony hedged in FAQ only | **P1** — management to confirm balcony; until then title asserts more than FAQ — align one way or the other |
| C9 | 744 | Bendiban (CENTRICO 2) | Unique: "appartement meublé 1 chambre Bendiban"; differentiator "pied-à-terre d'une chambre" — most generic differentiator of the 17 | Bendiban; pied-à-terre / 3 voyageurs | Surface unknown; differentiator ("sea-green sofa" in bestFor) not used in meta — meta is the least distinctive | Shared pattern; centre landing | Shared | FR/AR/EN/ES ✓ | None | **P2** — obtain surface; sharpen differentiator from documented photo character (sofa) in a future copy pass |
| C10 | 700 | Tangier — building unproven (do not claim Bendiban) | Unique: "grand appartement meublé 5 voyageurs Tanger"; differentiator "grand séjour, jusqu'à cinq voyageurs"; district suppressed everywhere | Tanger only; no district term claimed | Building assignment unproven; bedrooms disputed; surface unknown; balcony unconfirmed; no map/location section | Shared **minus** location-section links (no guide/building link); famille landing | Shared | FR/AR/EN/ES ✓ | Bedrooms omitted from grid/schema/FAQ/keyword; building/address omitted | **P1** — management proof of building + bedroom count unlocks district terms, map, schema address; until then keep gating exactly as-is |
| C11 | 744 | Tangier — building unproven (do not claim Bendiban) | Unique: "appartement meublé séjour chaleureux Tanger"; differentiator "séjour aux tons chauds"; district suppressed | Tanger only | Building unproven; surface unknown; balcony unconfirmed — yet editorial bestFor says "balcon face au jardin" (asserted) while FAQ hedges | Shared **minus** location-section links; centre landing | Shared | FR/AR/EN/ES ✓ | Building/address omitted; balcony hedged in FAQ but asserted in bestFor | **P1** — building proof; align bestFor balcony wording with hedged FAQ until confirmed |
| C12 | 658 | Bendiban (CENTRICO 2) | Unique: "appartement meublé Bendiban 3 voyageurs"; differentiator "séjour avec terrasse photographiée" | Bendiban; 3 voyageurs / couple | Surface unknown; beds still in `DISPUTED_SPECS` despite 2026-12-15 management relay (1BR, double + child bed) recorded in the code comment — beds row stays omitted | Shared pattern; centre landing | Shared | FR/AR/EN/ES ✓ | Beds omitted | **P1** — management to confirm beds in writing so the beds row/FAQ can publish; obtain surface |
| C13 | 744 | Bendiban (CENTRICO 2) | Unique: "appartement meublé 2 chambres Bendiban"; differentiator "deux chambres familiales, lits jumeaux" | Bendiban; familial / 5 voyageurs | Beds in `DISPUTED_SPECS` while differentiator claims twin beds — same title-vs-grid tension as C8/C11; balcony unconfirmed | Shared pattern; famille landing | Shared | FR/AR/EN/ES ✓ | Beds omitted from grid/schema; twin-bed claim remains in meta/H1 differentiator | **P1** — confirm beds; if unconfirmed, soften differentiator to match omission rule |
| C14 | 744 | Bendiban (CENTRICO 2) | Unique: "appartement meublé séjour d'angle Bendiban"; differentiator "séjour d'angle lumineux" | Bendiban; pied-à-terre / 3 voyageurs | Beds disputed; balcony unconfirmed; no bathroom-classified photo in `PHOTO_ROOMS` (room chapters skip bathroom) | Shared pattern; centre landing | Shared | FR/AR/EN/ES ✓ | Beds omitted; balcony not claimed | **P1** beds confirmation; **P2** bathroom photo if one exists |
| C15 | 669 | Bendiban (CENTRICO 2) | Unique: "appartement compact meublé Bendiban"; differentiator "format compact de 40 m²" | Bendiban; compact / 40 m² | Beds disputed (3 vs 2 + sofa-bed in sources); checkout-time listing conflict noted in `missingFacts`; no terrace/balcony photo | Shared pattern; centre landing | Shared | FR/AR/EN/ES ✓ | Beds omitted | **P1** — beds + checkout-time confirmation from management |
| C16 | 669 | Bendiban (CENTRICO 2) | Unique: "appartement meublé baies vitrées Bendiban"; differentiator "baies vitrées face au vert" | Bendiban; lumineux / 3 voyageurs | Air-conditioning unconfirmed (AC facility chip withheld in code); balcony unconfirmed | Shared pattern; centre landing; home hero + building hero photo are C16's | Shared | FR/AR/EN/ES ✓ | None in `DISPUTED_SPECS`; AC chip withheld; balcony not claimed | **P2** — confirm AC + balcony; high-visibility unit (hero imagery), keep copy exact |
| C17 | 599 | Bendiban (CENTRICO 2) | Unique: "grand appartement familial Bendiban"; differentiator "grand deux-chambres familial de 65 m²" | Bendiban; familial / 5 voyageurs | None recorded (`missingFacts` empty) | Shared pattern; famille landing | Shared; lowest price site-wide (599) + 65 m²/5 guests — strongest value signal, unused in title | FR/AR/EN/ES ✓ | None | **P3** — candidate for price/value-led internal-link anchor from famille landing; no copy change without measurement |

## Cross-unit findings

1. **Uniqueness is structural, not accidental.** One primary keyword +
   one differentiator per unit per language (`lib/seo-keywords.ts`) feeds
   title, meta, H1, keywords and FAQ. No duplicate titles/metas by
   construction. Weakest: C9 (generic differentiator), C12 (generic primary).
2. **District-term inconsistency:** C6/C7/C8 primaries target "Tanger" while
   the units are Bendiban per Phase 11; C1–C5, C9, C12–C17 primaries carry
   their district. Either deliberate (avoid cannibalising the Bendiban
   building page) or stale from when C6–C8 building assignment was
   provisional — code comments still say provisional. Decide explicitly;
   do not drift.
3. **Claim-strength mismatches to resolve (P1):** C8 balcony, C11 balcony
   (bestFor), C13 twin beds — asserted in title/meta/editorial, hedged or
   omitted in FAQ/grid. The omission rule should apply uniformly.
4. **Stale `missingFacts` comments:** C4 price, C6/C7/C8 building, C5
   bathroom photo. Comments only — no public copy impact — but they mislead
   future audits. Fix in the next approved code pass.
5. **Price is everywhere except title/meta.** Exact MAD price is in panel,
   sticky bar, tour, FAQ, schema, collection and reservation list, but no
   title/meta carries it. That is a defensible choice (prices change);
   C17 (599) and C1 (620) are the only units where price-led meta could be
   tested — only with the measurement framework in the companion doc.
6. **C10/C11 are correctly gated** (no district, address, map or schema
   containment) and pay for it with fewer local terms and two fewer internal
   links. Building proof is the single highest-value content unlock.
7. **Beds are the largest disputed-spec cluster** (C12–C15 omitted). One
   written management confirmation per unit closes four rows at once.
