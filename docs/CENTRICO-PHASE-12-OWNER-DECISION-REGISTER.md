# CENTRICO — Phase 12 Owner Decision Register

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

Each item: decision needed **in writing from management/owner**, keyed to exact IDs.
Until answered, the “interim public rule” holds. Prices (all 17) and pets-prohibited
(all 17) were closed by owner confirmation 2026-12-16 and are not re-opened here.

| # | Item | Evidence / conflict | Interim public rule | Decision ask |
|---|---|---|---|---|
| D1 | C8 balcony | Terrace photo + Airbnb patio/balcony; SEO title asserts, FAQ hedges; absent from BALCONY_TO_CONFIRM | Hedge only; align title down | Private balcony/patio yes/no + access room (hotelId 15494163) |
| D2 | C11 balcony | Terrace photo + listed patio/balcony; bestFor asserts garden balcony | Hedge only | Same, with D4 (hotelId 15650866) |
| D3 | C13 beds | 4 beds/twin relayed (URL pending) vs DISPUTED flag; copy asserts twin | Beds omitted; soften copy | Bed map per room (hotelId 12898028) |
| D4 | C10/C11 building | No exact-ID address proof; district suppressed; C11 Florencia snippets only | Tangier only, no map/address/schema | Building + full address per exact ID (see building doc) |
| D5 | Bendiban lot Lt54/74 | Site/IG Lt 74 Rue Florencia vs Google Maps Lt 54; OTA mirrors “4 Florencia St” | Site keeps Lt 74; social copy no lot number; never publish Lt 54 | Document/entrance photo proving lot; then fix Maps (management-owned profile) |
| D6 | Third phone +212655103556 | Instagram business info + old captions only; site/Maps use +212660021117 + landline 0539434740 | Treat as wrong; never add to copy | Staffed reservations line (label role everywhere) or dead (remove from IG) |
| D7 | Cancellation terms | Public copy: conditions confirmed at booking, pay on arrival, no online prepayment. Draft 7-day/free + first-night exists in settings/setup-center but **no deadline/fee is owner-approved for publication** (2026-12-16) | No free-cancellation promise, no fee/deadline published | Approve final deadline, late fee, no-show fee in writing, then publish once everywhere |
| D8 | Response SLA | No SLA/instant-confirmation promise anywhere; admin manually approves | Promise nothing on response time | Approve a real staffed SLA or explicitly none |
| D9 | C12 beds | Double+child relayed 2026-12-15 yet DISPUTED flag remains; Booking NONE | Beds omitted | Written bed map (Airbnb 1274098224862567787) |
| D10 | C14 beds | Airbnb 2 vs Booking 3; seed prudent 2 | Beds omitted | Written bed map (hotelId 13071981; slug centrico-9 trap) |
| D11 | C15 beds (+checkout) | 3 vs 2+sofa-bed; Booking checkout shows 00:00 error | Beds omitted | Bed map + correct checkout (hotelId 13224464; slug centrico-10 trap) |
| D12 | C10 bedrooms | 2BR Airbnb/site vs 1BR Booking mirrors | Bedrooms omitted | Written count with D4 (hotelId 15650107) |
| D13 | C2 surface + amenities | Surface 70 vs 45 m² omitted; amenities base listed live 2026-12-15 but facility chips withheld, “no confirmed rating” copy vs Airbnb 4.9/123 in seed | Surface omitted; chips withheld | Surface m² + amenity list + rating source approval (hotelId 11236947) |
| D14 | C16 AC (+balcony) | AC in Airbnb-listed base amenities vs AC chip withheld pending confirmation; balcony photographed, unconfirmed | No AC chip; balcony hedged | AC yes/no/type + balcony yes/no (hotelId 13294618) |
| D15 | Balconies C1,C2,C5,C6,C7,C12,C13,C14,C17 | Photographed/listed; only C4 terrace confirmed | Hedge/omit; no has_terrace | Per-unit yes/no batch reply |
| D16 | Surfaces C7,C9,C10,C11,C12,C14; C13 exact | Unknown / ~75 approx. | Omit m² | m² per unit |
| D17 | Unassigned Booking hotelId 12990362; C7/C12 NONE | Management file 2026-12-13 | Attach to nothing | Which unit, or retire; confirm C7/C12 truly no Booking |
| D18 | C7 floor; C15 checkout; construction extension to 2027-01-10 | Floor 2 vs old 3; checkout 00:00; works notice attributed, extension unconfirmed | Attributed/hedged copy only | Written corrections |

## Priority order
D4+D12 (unlocks two units) → D3/D9/D10/D11 (one beds batch) → D1/D2/D15 (one balcony
batch) → D7/D8 (conversion trust) → D5/D6 (NAP consistency) → D13/D14/D16/D17/D18.
