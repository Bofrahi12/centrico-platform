# CENTRICO — Phase 12 Evidence Matrix (C1–C17)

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

## Fixed owner-confirmed facts (2026-12-16)
- Prices MAD/night: C1 620 · C2 735 · C3 735 · C4 735 · C5 702 · C6 873 · C7 658 ·
  C8 661 · C9 744 · C10 700 · C11 744 · C12 658 · C13 744 · C14 744 · C15 669 ·
  C16 669 · C17 599. Status: **Verified (owner-confirmed)** for all 17. Note internally:
  C6/C7/C12 evidence was Airbnb-derived and C10 is a management rate — published
  price ≠ Booking-verified; do not re-audit/relabel.
- Pets: **strictly prohibited, all 17 — Verified (owner-confirmed 2026-12-16)**;
  schema `petsAllowed:false`.
- Terrace: **only C4 confirmed**. Every other balcony/patio/terrace = Unverified.
- C10/C11 building unproven; district/address/map suppressed. C12–C15 beds and
  C10 bedrooms disputed and omitted publicly.
- Amenities shorthand “base” = kitchen, Wi-Fi, dedicated workspace, TV, washer,
  AC, exterior cameras as listed on the unit's own Airbnb listing (`lib/disclosures.ts`,
  live 2026-12-13; C2/C3/C4 re-checked live 2026-12-15). Attributed listing copy,
  not management-verified — hence Unverified below. Nespresso only C4,C7,C8,C9,C10,C11,C14.
- Living room: a living-room photo is classified in PHOTO_ROOMS for **all 17**
  (photo evidence, Unverified as a spec claim). Kitchen photo likewise all 17.
  Bathroom photo all except C14. Bathrooms = 1 in seed for all 17 (verified=0).
- * Bendiban lot: site Lt 74 vs Google Maps Lt 54 — **Conflicting** (see Owner Register).
  Idrissia address Av Tarik Ibn Ziad N°64. Postal code UNVERIFIED in markup.
- † Building “Verified” for C1–C9,C12–C17 means assignment is no longer gated in
  code (BUILDING_TO_CONFIRM = C10,C11 only) and Phase 11 treats C6–C8 as Bendiban;
  seed notes for C6/C7/C8 still say “bâtiment à confirmer” (stale) and all units
  remain DB `verified=0`. Confidence therefore Medium, not High. C13 Bendiban is
  additionally stated on its exact Airbnb page (2026-12-13).

## Matrix A — identity, specs, price
| Unit | Building / address | Bedrooms | Living | Bed types / qty | Capacity | Balcony / terrace | Kitchen | Bathrooms | Amenities | Pets | Price MAD | Booking hotelId | Airbnb ID | Photos |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C1 | CENTRICO 1 Idrissia, Av Tarik Ibn Ziad N°64 | 2 | photo ✓ | double + twin room (editorial/photo) / 4 | 5 | balcony photographed; TO CONFIRM | photo+listed | 1 | base | Prohibited | 620 | 11110013 | 1030220269655303619 | 8 |
| C2 | CENTRICO 1 Idrissia, Av Tarik Ibn Ziad N°64 | 2 | photo ✓ | UNVERIFIED type / 4 | 5 | balcony photographed; TO CONFIRM | photo+listed | 1 | base (live 2026-12-15) but chips withheld | Prohibited | 735 | 11236947 | 1047717781784594152 | 12 |
| C3 | CENTRICO 1 Idrissia, Av Tarik Ibn Ziad N°64 | 2 | photo ✓ | UNVERIFIED type / 4 | 5 | none documented | photo+listed | 1 | base (central AC live 2026-12-15) | Prohibited | 735 | 9592037 | 821472724532405067 | 8 |
| C4 | CENTRICO 1 Idrissia, Av Tarik Ibn Ziad N°64 | 2 | photo ✓ | UNVERIFIED type / 4 | 5 | TERRACE CONFIRMED (only unit) | photo+listed | 1 | base+Nespresso | Prohibited | 735 | 9918367 | 871619374408040223 | 8 |
| C5 | CENTRICO 2 Bendiban, Rue Florencia Lt 74* | 1 | photo ✓ | UNVERIFIED type / 2 | 3 | patio/balcony photographed; TO CONFIRM | photo+listed | 1 | base | Prohibited | 702 | 13201492 | 1303694838290505055 | 9 |
| C6 | CENTRICO 2 Bendiban, Rue Florencia Lt 74* | 2 | photo ✓ | UNVERIFIED type / 4 | 5 | mirror-only mention + terrace photo; TO CONFIRM | photo+listed | 1 | base | Prohibited | 873 | 12903070 | 1261691898657848181 | 10 |
| C7 | CENTRICO 2 Bendiban, Rue Florencia Lt 74* | 1 | photo ✓ | UNVERIFIED type / 2 | 3 | balcony photographed; TO CONFIRM | photo+listed | 1 | base+Nespresso | Prohibited | 658 | NONE | 1581268771725546611 | 8 |
| C8 | CENTRICO 2 Bendiban, Rue Florencia Lt 74* | 1 | photo ✓ | UNVERIFIED type / 2 | 3 | patio/balcony Airbnb-listed + terrace photo; TO CONFIRM (SEO title asserts) | photo+listed | 1 | base+Nespresso | Prohibited | 661 | 15494163 | 1581251805480374149 | 9 |
| C9 | CENTRICO 2 Bendiban, Rue Florencia Lt 74* | 1 | photo ✓ | UNVERIFIED type / 2 | 3 | none documented | photo+listed | 1 | base+Nespresso | Prohibited | 744 | 17251971 | 1589380787070976491 | 8 |
| C10 | UNPROVEN — district suppressed | 2 vs 1 CONFLICT | photo ✓ | UNVERIFIED type/qty if 1BR / 4 | 5 | patio/balcony Airbnb-listed + terrace photo; TO CONFIRM | photo+listed | 1 | base+Nespresso | Prohibited | 700 | 15650107 | 1589363304488283977 | 8 |
| C11 | UNPROVEN — district suppressed | 1 | photo ✓ | UNVERIFIED type; qty 1 in seed / 1 | 3 | patio/balcony listed + terrace photo; TO CONFIRM (bestFor asserts) | photo+listed | 1 | base+Nespresso | Prohibited | 744 | 15650866 | 1589385052289211556 | 10 |
| C12 | CENTRICO 2 Bendiban, Rue Florencia Lt 74* | 1 | photo ✓ | double + child bed (mgmt relay 2026-12-15) / 2 DISPUTED (omitted) | 3 | terrace photographed; not in BALCONY_TO_CONFIRM, not confirmed terrace | photo+listed | 1 | base | Prohibited | 658 | NONE | 1274098224862567787 | 8 |
| C13 | CENTRICO 2 Bendiban, Rue Florencia Lt 74* (Airbnb: Bendiban/Florencia) | 2 | photo ✓ | twin room claimed editorial/SEO; bed set UNVERIFIED / 4 DISPUTED (omitted) | 5 | private balcony Airbnb-listed + terrace photo; TO CONFIRM | photo+listed | 1 | base | Prohibited | 744 | 12898028 | 1260911509077691156 | 9 |
| C14 | CENTRICO 2 Bendiban, Rue Florencia Lt 74* | 1 | photo ✓ | UNVERIFIED type / 2 vs 3 CONFLICT (omitted) | 3 | balcony photographed; TO CONFIRM | photo+listed | 1 | base+Nespresso | Prohibited | 744 | 13071981 | 1285649449462996365 | 8 |
| C15 | CENTRICO 2 Bendiban, Rue Florencia Lt 74* | 1 | photo ✓ | double bedroom (editorial); full set UNVERIFIED / 3 vs 2+sofa-bed CONFLICT (omitted) | 3 | none documented | photo+listed | 1 | base | Prohibited | 669 | 13224464 | 1306692174033122560 | 8 |
| C16 | CENTRICO 2 Bendiban, Rue Florencia Lt 74* | 1 | photo ✓ | UNVERIFIED type / 2 | 3 | balcony photographed; TO CONFIRM | photo+listed | 1 | base incl. AC listed, but AC chip withheld — CONFLICT | Prohibited | 669 | 13294618 | 1315921820051083140 | 8 |
| C17 | CENTRICO 2 Bendiban, Rue Florencia Lt 74* | 2 | photo ✓ | twin room (editorial); full set partly UNVERIFIED / 4 | 5 | terrace/balcony photographed; not confirmed terrace | photo+listed | 1 | base | Prohibited | 599 | 13272016 | 1313221951507494549 | 8 |

Surface/floor (seed, verified=0): C1 70 m², floor 2; C2 70 vs 45 CONFLICT m², floor 3; C3 70 m², floor 4; C4 70 m², floor 5; C5 50 m², floor 2; C6 70 m², floor 2; C7 UNVERIFIED m², floor 2; C8 45 m², floor 2; C9 UNVERIFIED m², floor 2; C10 UNVERIFIED m², floor 2; C11 UNVERIFIED m², floor 2; C12 UNVERIFIED m², floor 2; C13 ~75 m², floor 2; C14 UNVERIFIED m², floor 2; C15 40 m², floor 2; C16 50 m², floor 2; C17 65 m², floor 2.
C7 floor conflict: Airbnb 2nd vs old snapshot 3rd — Conflicting. C2 surface
70 (individual) vs 45 m² (grouped page) — Conflicting, omitted. Surfaces unknown:
C7,C9,C10,C11,C12,C14. C13 ~75 m² approx. only.

## Matrix B — evidence, confidence, claim-group status
| Unit | Evidence source + date | Confidence | Building | Bedrooms/beds/surface | Balcony/terrace | Kitchen/bath/amenities | Capacity | Pets/price |
|---|---|---|---|---|---|---|---|---|
| C1 | Booking/Airbnb audit 2026-12-11; IDs mgmt file 2026-12-13; amenities Airbnb live 2026-12-13; price/pets owner 2026-12-16 | High price/pets; Medium specs | Verified† | Unverified | Unverified | Unverified | Unverified (seed) | Verified |
| C2 | Audit 2026-12-11 (dual Booking identity); Airbnb ID mgmt 2026-12-13, rating/amenities live 2026-12-15/16; surface conflict; price/pets owner 2026-12-16 | High price/pets; Low disputed specs | Verified† | Conflicting | Unverified | Conflicting | Unverified (seed) | Verified |
| C3 | Audit 2026-12-11; amenities/central AC live 2026-12-15; price/pets owner 2026-12-16 | High price/pets; Medium specs | Verified† | Unverified | Unverified (none documented) | Unverified | Unverified (seed) | Verified |
| C4 | Audit 2026-12-11; terrace owner-confirmed; Nespresso live 2026-12-15; price/pets owner 2026-12-16 | High price/pets; Medium specs | Verified† | Unverified | Verified | Unverified | Unverified (seed) | Verified |
| C5 | Audit 2026-12-11; amenities live 2026-12-13; price/pets owner 2026-12-16 | High price/pets; Medium specs | Verified† | Unverified | Unverified | Unverified | Unverified (seed) | Verified |
| C6 | Airbnb live 2026-12-13; Booking specs relayed 2026-12-15 (URL pending); balcony mirror-only; price/pets owner 2026-12-16 | High price/pets; Medium specs | Verified† | Unverified | Unverified | Unverified | Unverified (seed) | Verified |
| C7 | Airbnb live 2026-12-13; old title 'Bendiban' historical; Booking NONE (mgmt file); price/pets owner 2026-12-16 | High price/pets; Medium specs | Verified† | Unverified | Unverified | Unverified | Unverified (seed) | Verified |
| C8 | Airbnb live 2026-12-13; Booking 1BR/2 beds/45 m² relayed 2026-12-15 (URL pending); price/pets owner 2026-12-16 | High price/pets; Medium specs | Verified† | Unverified | Unverified | Unverified | Unverified (seed) | Verified |
| C9 | Audit 2026-12-11; renumber trap slug centrico-9=C14; price/pets owner 2026-12-16 | High price/pets; Medium specs | Verified† | Unverified | Unverified (none documented) | Unverified | Unverified (seed) | Verified |
| C10 | Airbnb live 2026-12-13; Booking mirrors 1BR vs Airbnb/site 2BR (2026-12-15); price/pets owner 2026-12-16 | High price/pets; Low disputed specs | Conflicting | Conflicting | Unverified | Unverified | Unverified (seed) | Verified |
| C11 | Airbnb live 2026-12-13; 'Florencia' external snippets only; price/pets owner 2026-12-16 | High price/pets; Low disputed specs | Conflicting | Unverified | Unverified | Unverified | Unverified (seed) | Verified |
| C12 | Audit 2026-12-11; beds mgmt relay 2026-12-15; Booking NONE; slug centrico-12=C17; price/pets owner 2026-12-16 | High price/pets; Low disputed specs | Verified† | Conflicting | Unverified | Unverified | Unverified (seed) | Verified |
| C13 | Airbnb live 2026-12-13 (Bendiban/Florencia stated); Booking specs relayed 2026-12-15; slug centrico-8=C13; price/pets owner 2026-12-16 | High price/pets; Low disputed specs | Verified† | Conflicting | Unverified | Unverified | Unverified (seed) | Verified |
| C14 | Audit 2026-12-11; beds Airbnb 2 vs Booking 3; slug centrico-9=C14; price/pets owner 2026-12-16 | High price/pets; Low disputed specs | Verified† | Conflicting | Unverified | Unverified | Unverified (seed) | Verified |
| C15 | Audit 2026-12-11; 1BR/40 m² relayed 2026-12-15; beds conflict; slug centrico-10=C15; Booking checkout 00:00 error; price/pets owner 2026-12-16 | High price/pets; Low disputed specs | Verified† | Conflicting | Unverified (none documented) | Unverified | Unverified (seed) | Verified |
| C16 | Audit 2026-12-11; Booking specs relayed 2026-12-15; AC listed vs chip withheld; price/pets owner 2026-12-16 | High price/pets; Medium specs | Verified† | Unverified | Unverified | Conflicting | Unverified (seed) | Verified |
| C17 | Audit 2026-12-11; amenities docs/units 2026-12-11; slug centrico-12=C17; price/pets owner 2026-12-16 | High price/pets; Medium specs | Verified† | Unverified | Unverified | Unverified | Unverified (seed) | Verified |

## Verdicts
1. Only price + pets are Verified for all 17; only C4 terrace is Verified. All other
   specs sit on `verified=0` seed/audit data — consistent ≠ verified.
2. Conflicting clusters: beds C12–C15, bedrooms C10, surface C2, building C10/C11,
   lot Lt54/74, amenities C2/C16 (listed vs withheld), floor C7.
3. Claim-strength leaks (asserted in SEO/editorial, hedged/omitted elsewhere):
   C8 balcony (title), C11 balcony (bestFor), C13 twin beds (differentiator),
   C12/C14/C16/C17 terrace/balcony photography language. Align down until confirmed.
4. C7/C12 have NO Booking hotelId (NONE in management file); unassigned hotelId
   12990362 must not be attached to any unit without written management mapping.
5. Photo counts total 147 wired (UNIT_PHOTO_FILES); entrance photo still missing
   C5,C7,C8,C10,C12,C14 per seed notes; C14 has no bathroom-classified photo.
