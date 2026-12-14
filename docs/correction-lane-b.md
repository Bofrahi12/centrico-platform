# CENTRICO audit lane B — Units C7, C8, C9 (corrections review, 2026-12-13)

**READ-ONLY audit — no website, seed, editorial, Airbnb or Booking data was
modified by this lane.** This file only classifies proposed corrections as
SAFE / CONFLICT / NEEDS ADMIN.

## Sources & method (2026-12-13)

- **Website (live, fetched 2026-12-13 23:53–23:54 UTC):**
  https://centrico.ma/appartements/centrico-7 ·
  https://centrico.ma/appartements/centrico-8 ·
  https://centrico.ma/appartements/centrico-9 (+ homepage cards).
  Cross-checked against `lib/seed.ts` (AUDIT_UNITS), `lib/editorial.ts`,
  `lib/disclosures.ts`, `docs/units/centrico-{7,8,9}.md`.
  Note: the live site already includes the same-day safe corrections
  (`docs/SAFE-CORRECTIONS-2026-12-13.md`: house rule, construction notice,
  smoke/CO disclosure, Airbnb rating date 13/12/2026) and management facts
  (`docs/MANAGEMENT-FACTS-2026-12-13.md`: Airbnb-snapshot indicative prices,
  free cancellation until 7 days before arrival / first night late,
  parking free on the street, not private).
- **Airbnb (live text fetch 2026-12-13 23:53 UTC, by management listing ID):**
  - C7 https://www.airbnb.com/rooms/1581268771725546611
  - C8 https://www.airbnb.com/rooms/1581251805480374149
  - C9 https://www.airbnb.com/rooms/1589380787070976491
  Text fetch does **not** expose bed types («Where you'll sleep» carousel),
  check-in/out times, cancellation terms, pets rule, exact address, surface,
  or price without dates. Those cells say so — never invented.
- **Booking.com:** direct pages not found via public search on 2026-12-13
  (`site:booking.com Centrico Tangier Bendiban` → no results). Booking column
  = dated partner mirrors only, labelled as such. Hotel_ids are management
  mapping IDs, **not** URLs; no Booking URL was constructed from them.
  - C7 hotel_id **NONE** (management file) — no Booking/partner page found.
  - C8 hotel_id **15494163** — partner mirrors: pilotplans (crawl 30 d ago,
    https://pilotplans.com/stays/centrico-8-tanger-lp65767db9),
    hotel-menara (crawl 129 d ago, ref BG.401258), LetsBookHotel listing
    snippet (crawl 4 d ago).
  - C9 hotel_id **17251971** — **no public "Centrico 9" Booking/partner page
    found 2026-12-13**; the old slug `centrico-9-tanger-bendiban`
    (https://www.laterooms.com/hotel/tangier/centrico-9-tanger-bendiban/)
    displays Centrico 14 (renumbering, verified 2026-12-11 and in
    2026-12-13 search results). Identity NEEDS ADMIN.
- **Parking truth (management-confirmed 2026-12-13):** free on the street,
  not private to the building. Website copy already says this; the Airbnb
  descriptions agree («Free overnight street parking available 2–3 minutes'
  walk away») but every Airbnb listing still carries the contradictory
  amenity flag «Free parking on premises» — an OTA-side fix for admin.
- **Ratings:** all scores/counts below are Airbnb, read live 2026-12-13 and
  matching the website exactly (site date 13/12/2026 is correct). No Booking
  rating is shown for C7/C8/C9 on the website, and none was retrieved —
  correct; never attach a Booking score to these units without a dated source.
- **Identity/photo match:** listing titles («Centrico 7/8/9: Comfort &
  Luxury in the Center»), host Jalal, and specs match the website units.
  Website photos (8 per unit) are documented in `docs/units/centrico-*.md`
  as sourced from each unit's own Airbnb listing (MD5 dedup = 0 duplicates,
  room-classified 2026-12-13; C9 set includes an entrance photo signed
  «Centrico 2»). The Airbnb text fetch returns no photo URLs, so a fresh
  visual photo-by-photo re-match was not possible in this lane — provenance
  rests on the 2026-12-13 unit docs. Physical-unit identity
  (Airbnb ID ↔ Booking hotel_id ↔ apartment) still needs the management
  unit map, especially C8/C9.

## Summary matrix

| Unit | Website (guests/BR/beds/BA/m²/floor) | Airbnb live 2026-12-13 | Booking hotel_id | Booking partner public | Overall |
|---|---|---|---|---|---|
| C7 | 3/1/2/1/à conf./2, Bendiban à confirmer | 3/1/2/1, 2nd no lift, 5.0★/4 | NONE | none found | PARTIALLY (building = historical title only) |
| C8 | 3/1/2/1/à conf./2, Bendiban à confirmer | 3/1/2/1, 2nd no lift, 4.8★/5 | 15494163 | 4 Florencia 90060, 2nd fl.; **1 BR vs 2 BR partner conflict** | CONFLICT (partner bedrooms) |
| C9 | 3/1/2/1/à conf./2, Bendiban | 3/1/2/1, 2nd no lift, 4.8★/15 | 17251971 | no "Centrico 9" page; old slug = C14 | NEEDS ADMIN (Booking identity) |

All three: bed **types** MISSING everywhere; surface MISSING everywhere;
website amenities are building-level chips only (Wi-Fi / equipped kitchen /
AC, hedged «not necessarily all in this apartment») while Airbnb lists
per-unit amenities the site omits; pets «on request (à confirmer)» on site,
silent on Airbnb; check-in/out 14:00–23:00 / 08:00–12:00 on site, not
extracted from Airbnb.

---

## Centrico 7

- Website: https://centrico.ma/appartements/centrico-7 — «Bendiban (à
  confirmer)», Rue Florencia Lt 74, 3 guests / 1 BR / 2 beds / 1 BA,
  surface + balcony «à confirmer», floor 2, dès 658 MAD/night indicative.
- Airbnb: https://www.airbnb.com/rooms/1581268771725546611 — 3 guests /
  1 bedroom / 2 beds / 1 bath, 5.0★ from 4 reviews (live 2026-12-13).
- Booking: hotel_id NONE; no partner page found 2026-12-13.

| Field | Website | Airbnb (live 2026-12-13) | Booking / partner | Match? | Class |
|---|---|---|---|---|---|
| Guests | 3 | 3 | — (NONE) | ✓ | VERIFIED |
| Bedrooms | 1 | 1 | — | ✓ | VERIFIED |
| Beds + types | 2, types not stated | 2, types not extracted | — | count ✓, types missing | PARTIALLY |
| Bathrooms | 1 | 1 | — | ✓ | VERIFIED (bathroom photographed on site) |
| Surface | à confirmer (null) | not stated | — | — | MISSING |
| Floor / elevator | 2; story «deuxième étage sans ascenseur» | 2nd floor WITHOUT ELEVATOR ACCESS (stale snapshot said 3rd) | — | ✓ current | PARTIALLY / NEEDS ADMIN (stale 3rd-floor snapshot) |
| Amenities | Building chips: Wi-Fi, equipped kitchen, AC (hedged) | Kitchen, Wifi, dedicated workspace, TV, washer, AC, exterior cameras; highlight: full kitchen (oven, stove, Nespresso), outdoor dining area; NO smoke/CO alarm | — | core ✓, site omits per-unit items | PARTIALLY |
| Parking | «Parking gratuit dans la rue (pas de parking privé)» — management-confirmed | Description: free overnight street parking 2–3 min ✓ **vs** amenity flag «Free parking on premises» ✗ | — | site = Airbnb description; Airbnb flag contradicts both | CONFLICT (OTA-side) |
| Balcony / terrace | Details «à confirmer» + FAQ hedged, **but story asserts «Balcon photographié face au vert»** | Outdoor dining area (highlight); no patio/balcony amenity in live list | — | photo shows balcony (unit doc: photo 3, 2 chairs on greenery); Airbnb amenity list silent | PARTIALLY / NEEDS ADMIN |
| Check-in / out | 14:00–23:00 / 08:00–12:00 | not extracted live; stale house rules: check-in after 14:00, max 3, self check-in with building staff | — | ~✓ stale only | PARTIALLY |
| Cancellation | Free until 7 days before arrival; late/no-show first night (management 2026-12-13) | not extracted | — | platform terms unknown | NEEDS ADMIN (platform side) |
| House rules | Disclosed, attributed to Airbnb listing: families / married couples / same-gender friends | Same rule stated | — | ✓ | VERIFIED |
| Construction | Disclosed: works until 31 Dec 2026, 10:00–18:00 (date-gated) | Works 1 Nov–31 Dec, 10:00–18:00 | — | ✓ | VERIFIED |
| Safety | Disclosed: no smoke/CO alarm listed as installed | Unavailable: smoke alarm, CO alarm | — | ✓ | VERIFIED |
| Pets | On request (à confirmer) | not stated | — | unknown | NEEDS ADMIN |
| Address / building | CENTRICO 2, Rue Florencia Lt 74, Bendiban (à confirmer in header/FAQ; **location section drops the hedge**) | «Tangier» only; former title «Centrico 7 Tanger Bendiban» (stale crawl, 276 d) | — | historical evidence only — weakest of the provisional five | PARTIALLY / NEEDS ADMIN |
| Rating | Airbnb 5,00★ · 4 avis, relevé 13/12/2026; no Booking rating | 5.0 / 4 live 2026-12-13 | — | ✓ exact | VERIFIED (small sample: 4 reviews) |
| Price | dès 658 MAD/night, indicative (Airbnb snapshot 2027-01-19→21, total 1,315 MAD ÷ 2) | no price without dates in fetch | — | sourced, labelled indicative | PARTIALLY (direct rate NEEDS ADMIN) |

Internal stale note: `lib/seed.ts` C7 note and `docs/units/centrico-7.md`
still say price «non publié / Selon les dates» — superseded by the
management-facts snapshot the live site now shows (658 MAD indicative).

## Centrico 8

- Website: https://centrico.ma/appartements/centrico-8 — «Bendiban (à
  confirmer)», Rue Florencia Lt 74, 3 / 1 / 2 / 1, surface + balcony
  «à confirmer», floor 2, dès 513 MAD/night indicative; bathroom photo
  absence disclosed on the page.
- Airbnb: https://www.airbnb.com/rooms/1581251805480374149 — 3 / 1 / 2 / 1,
  4.8★ from 5 reviews (live 2026-12-13).
- Booking: hotel_id 15494163; partner mirrors only (see sources).

| Field | Website | Airbnb (live 2026-12-13) | Booking / partner (dated) | Match? | Class |
|---|---|---|---|---|---|
| Guests | 3 | 3 | not stated | ✓ Airbnb | VERIFIED (Airbnb) |
| Bedrooms | 1 | 1 | hotel-menara (129 d): **1 bedroom** + living + balcony · pilotplans (30 d): **2 bedrooms** | ✗ partner vs partner | CONFLICT / NEEDS ADMIN |
| Beds + types | 2, types not stated | 2, types not extracted | not stated | count ✓, types missing | PARTIALLY |
| Bathrooms | 1 (photo missing, disclosed) | 1 | not stated | ✓ | VERIFIED (photo gap disclosed) |
| Surface | à confirmer (null) | not stated | not stated | — | MISSING |
| Floor / elevator | 2; story «deuxième étage sans ascenseur» | 2nd floor WITHOUT ELEVATOR ACCESS | «4 Florencia St 2nd floor» (hotel-menara) | ✓ | VERIFIED |
| Amenities | Building chips: Wi-Fi, equipped kitchen, AC (hedged) | Kitchen, Wifi, workspace, TV, washer, AC, cameras; highlight: **kitchenette**, Nespresso, patio seating; NO smoke/CO alarm | AC, terrace, luggage storage, soundproof; template «24-hour front desk, full-day security, concierge» (LetsBookHotel/pilotplans) | core ✓; «kitchenette» vs site «cuisine équipée» terminology; partner template items unverified | PARTIALLY / CONFLICT on template extras |
| Parking | Free street parking, no private parking (management-confirmed) | Street parking 2–3 min ✓ vs «Free parking on premises» flag ✗ | not extracted | site = Airbnb description | CONFLICT (OTA-side) |
| Balcony / terrace | Details «à confirmer» + FAQ hedged, **but story/title assert «balcon photographié face au jardin»** | Patio seating (highlight); no patio/balcony amenity in today's live list (prior lane read it listed) | Balcony + terrace, garden views (partners) | existence photo/partner-supported; status/terminology unconfirmed | PARTIALLY / NEEDS ADMIN |
| Check-in / out | 14:00–23:00 / 08:00–12:00 | not extracted | times not stated; cancellation «depends on room type/dates» (pilotplans) | unknown | MISSING / NEEDS ADMIN |
| Cancellation | Free until 7 days; late/no-show first night (management) | not extracted | depends on room type/dates (partner) | platform terms unknown | NEEDS ADMIN (platform side) |
| House rules | Disclosed from Airbnb listing (families/married/same-gender) | Same; partner: no bachelor(ette) parties | ✓ substance | VERIFIED |
| Construction / safety | Both disclosed (works to 31 Dec 2026 10:00–18:00; no smoke/CO alarm) | Same on listing | — | ✓ | VERIFIED |
| Pets | On request (à confirmer) | not stated | not stated | unknown | NEEDS ADMIN |
| Address / building | Rue Florencia Lt 74, Bendiban (à confirmer header/FAQ; location section unhedged) | «Tangier» only | **4 Florencia Street, 90060**, «Centrico 8 Tanger Bendiban» | Bendiban supported; address form/postal differ (Lt 74 / seed 90000 vs 4 Florencia / 90060) | PARTIALLY / NEEDS ADMIN |
| Rating | Airbnb 4,80★ · 5 avis, relevé 13/12/2026; no Booking rating | 4.8 / 5 live 2026-12-13 | no Booking score retrieved | ✓ exact | VERIFIED (small sample: 5 reviews) |
| Price | dès 513 MAD/night indicative (snapshot 2027-01-12→14, 1,026 MAD ÷ 2, orig. 1,355) | no price without dates | — | sourced, labelled | PARTIALLY (direct rate NEEDS ADMIN) |

Internal stale note: seed C8 note / unit doc still say price unpublished —
superseded by the 513 MAD indicative snapshot now live. Unit doc also
claims patio/balcony «listé sur Airbnb»; today's live amenity list does not
show it (highlight mentions patio seating only) — re-check before citing.

## Centrico 9

- Website: https://centrico.ma/appartements/centrico-9 — Bendiban (stated
  as fact, not provisional), Rue Florencia Lt 74, 3 / 1 / 2 / 1, surface
  «à confirmer», floor 2, dès 474 MAD/night indicative; FAQ: no confirmed
  terrace.
- Airbnb: https://www.airbnb.com/rooms/1589380787070976491 — 3 / 1 / 2 / 1,
  4.8★ from 15 reviews, Guest favourite (live 2026-12-13).
- Booking: hotel_id 17251971; **no public Centrico 9 page**; old slug
  displays Centrico 14.

| Field | Website | Airbnb (live 2026-12-13) | Booking / partner | Match? | Class |
|---|---|---|---|---|---|
| Guests / bedrooms / beds / bathrooms | 3 / 1 / 2 / 1 | 3 / 1 / 2 / 1; bed types not extracted | identity unresolved | ✓ Airbnb | VERIFIED counts / PARTIALLY types |
| Surface | à confirmer (null) | not stated | — | — | MISSING |
| Floor / elevator | Floor 2 (details + story); **elevator not stated anywhere on the page** | 2nd floor WITHOUT ELEVATOR ACCESS | — | floor ✓, elevator missing on site | PARTIALLY |
| Amenities | Building chips: Wi-Fi, equipped kitchen, AC (hedged) | Kitchen, Wifi, workspace, TV, washer, AC, cameras; highlight: **kitchenette**, Nespresso, outdoor seating; NO smoke/CO alarm | — | core ✓; kitchenette terminology; site omits per-unit items | PARTIALLY |
| Parking | Free street parking, no private parking (management-confirmed) | Street parking 2–3 min ✓ vs «Free parking on premises» flag ✗ | — | site = Airbnb description | CONFLICT (OTA-side) |
| Balcony / terrace | Not claimed; FAQ «Aucune terrasse confirmée» | Outdoor seating area (highlight); no patio/balcony amenity in live list | — | consistent non-claim; outdoor seating unexplained | PARTIALLY / NEEDS ADMIN |
| Check-in / out, pets | 14:00–23:00 / 08:00–12:00; pets on request (à confirmer) | not extracted / not stated | — | unknown | MISSING / NEEDS ADMIN |
| Cancellation | Free until 7 days; late/no-show first night (management) | not extracted | — | platform terms unknown | NEEDS ADMIN (platform side) |
| House rules / construction / safety | All three disclosed, attributed to Airbnb listing | Same on listing (works 1 Nov–31 Dec 10:00–18:00) | — | ✓ | VERIFIED |
| Address / building | Bendiban, Rue Florencia Lt 74 (fact) | «Tangier» only; website photo set includes entrance signed «Centrico 2» | old page was 4 Florencia (now C14) | Bendiban plausible + photo-supported, not proven for current C9 ↔ hotel_id | PARTIALLY / NEEDS ADMIN |
| Rating | Airbnb 4,80★ · 15 avis, relevé 13/12/2026; no Booking rating | 4.8 / 15 live 2026-12-13 | — | ✓ exact | VERIFIED |
| Price | dès 474 MAD/night indicative (snapshot 2027-01-12→14, 947 MAD ÷ 2, orig. 1,242) | no price without dates | — | sourced, labelled | PARTIALLY (direct rate NEEDS ADMIN) |

---

## Proposed corrections — SAFE (sourced, no conflict arbitration)

1. **C9 elevator disclosure:** add «2e étage sans ascenseur» to the C9 page
   (details/story), exactly as Airbnb states and as C7/C8 already show.
   Website currently states floor 2 but is silent on the lift.
2. **Per-unit amenities, attributed:** the site shows only hedged
   building-level chips. Each unit's own Airbnb listing (live 2026-12-13)
   lists kitchen, Wifi, dedicated workspace, TV, washer, AC, exterior
   cameras (+ Nespresso in highlights). Publishing these per unit,
   attributed to the listing like the existing disclosures, is sourced —
   but see kitchenette terminology conflict below before wording the kitchen.
3. **Internal docs/seed notes refresh (no guest impact):** C7/C8 seed notes
   and `docs/units/centrico-{7,8}.md` still say price unpublished; the live
   site shows the management-facts indicative snapshot (C7 658, C8 513,
   C9 474 MAD). C8 unit doc's «patio/balcon listé sur Airbnb» was not in
   today's live amenity list. C9 unit doc is dated 2026-12-11 (construction
   to 15/12, rating date) — superseded 2026-12-13.
4. **Keep as-is (already correct, do not "fix"):** Airbnb ratings/counts +
   13/12/2026 date; no Booking rating for C7/C8/C9; house-rule,
   construction and smoke/CO disclosures; management parking wording;
   surface «à confirmer»; C8 missing-bathroom-photo disclosure; C9
   no-terrace FAQ.

## Proposed corrections — CONFLICT (do not arbitrate without admin)

1. **Airbnb parking flag (C7/C8/C9):** «Free parking on premises» amenity
   contradicts the same listings' description and the management-confirmed
   truth (free street parking 2–3 min, no private parking). Website is
   correct; the fix is OTA-side (admin/host account), not on centrico.ma.
2. **C8 bedrooms on Booking partners:** 1 BR (hotel-menara, 129 d) vs
   2 BR (pilotplans, 30 d). Website + Airbnb say 1 BR — keep 1 BR on site;
   admin must correct whichever Booking description is wrong and confirm
   hotel_id 15494163 is the same physical unit as Airbnb 1581251805480374149.
3. **Kitchen terminology (C8/C9):** Airbnb highlights say «kitchenette»;
   site chip says «cuisine équipée» (building-level, hedged). C7 highlight
   says full kitchen. Wording per unit needs admin confirmation of what is
   actually installed.
4. **Balcony wording vs hedge (C7/C8):** details/FAQ say «à confirmer» but
   the editorial story (and C8 title) assert the photographed balcony as
   fact. Photos do show a balcony for both; Airbnb amenity lists (today)
   do not list patio/balcony (highlights: outdoor dining / patio seating).
   Either confirm and drop the hedge, or soften the story — admin call.
   C9 outdoor seating (Airbnb highlight) vs site no-terrace FAQ: clarify
   what the outdoor seating is.
5. **Address form/postal (C8 partner evidence):** site Rue Florencia Lt 74
   (seed postal 90000) vs partner 4 Florencia Street, 90060. Same building
   presumed, not proven. Also C7/C8 location sections state the Bendiban
   address without the «à confirmer» hedge used in header/FAQ — align
   hedging until building assignment is confirmed.
6. **Partner template amenities (C8):** «24-hour front desk, full-day
   security, concierge, soundproof» appear on partner mirrors only — not
   on Airbnb or the website. Do not copy to the site; admin to clean the
   Booking description if inaccurate.

## NEEDS ADMIN (only management / host / Extranet can settle)

1. Building assignment C7 + C8 (provisional Bendiban; C7 evidence is a
   stale former title only) and physical-unit map for all three
   (Airbnb ID ↔ Booking hotel_id ↔ apartment) before any iCal sync.
2. C9 Booking identity: hotel_id 17251971 has no public page; old slug
   shows C14. Confirm renumbering 9→14 is closed and which physical unit
   17251971 is. C7: confirm Booking NONE is intentional (no listing).
3. C8 Booking bedroom count (1 vs 2) + description cleanup (template
   amenities, parking flag).
4. Bed types / sleeping layout for C7/C8/C9 (2 beds, 3 guests each;
   photos show a double-bed bedroom — second bed type unconfirmed).
5. Surfaces for all three (missing everywhere); balcony/terrace status
   C7/C8 and outdoor-seating nature C9; C7 floor (current 2nd vs stale 3rd).
6. Official check-in/out, pets policy (site «on request» vs platform
   silence), platform cancellation terms, direct nightly rates (current
   prices are Airbnb-snapshot indicative, fees/discounts may be embedded).
7. Smoke/CO alarm installation (disclosed as not listed; installing and
   updating listings is an admin decision).
8. Missing photos: C8 bathroom (disclosed on site); 4K originals.

*Audit only. Nothing was modified. No Booking URL was invented from a
hotel_id; no price, surface, bed type or policy was invented.*
