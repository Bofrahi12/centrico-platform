# CENTRICO — Data Verification Audit, Lane A

**Date:** 2026-12-13 · **Scope:** units 12, 14, 15 (priority sleeping/bedroom), units 6, 7, 8, 10, 11 (property assignment Idrissia vs Bendiban + location), unit 9. **Audit only — nothing was modified** (this file is the only output).

**Sources**
- Website values: `lib/seed.ts` (`AUDIT_UNITS`, all units `verified=0`, prices unverified/NULL for every Lane A unit), `lib/editorial.ts` (`DISPUTED_SPECS`, `BUILDING_TO_CONFIRM`, `BALCONY_TO_CONFIRM`), `lib/i18n/policy.ts`, and the live homepage https://centrico.ma fetched 2026-12-13 22:48 UTC (live cards match seed/editorial for all 9 units).
- Management IDs: `management-links-2026-12-13.md` (Airbnb listing IDs + Booking hotel_ids, received 2026-12-13).
- Airbnb: public listing pages fetched by ID 2026-12-13 22:48 UTC (crawl stamp "less than a minute ago"). URLs per unit below.
- Booking.com direct: **inaccessible via search on 2026-12-13** — `site:booking.com Centrico Tanger Florencia` returned "No results found", as in the 2026-12-11 audit. No Booking URL was invented or constructed from a hotel_id. The "Booking" column therefore uses **Booking-content partner syndication** (hotel-menara "Offer from our partner Booking.com BG.xxxxxx", LateRooms, gites.fr, bedandbreakfast.eu, ViaMichelin, LetsBookHotel) and is labelled as such everywhere. Partner crawl dates are given where the search result showed them; stale snippets are flagged and never treated as current.
- Prior raw audits used only as dated secondary evidence: `docs/audit-booking-raw-2026-12-11.md`, `docs/units-add-6-7-raw.md`, `docs/units-add-8-10-raw.md`, `docs/units-add-11-13-raw.md` (Airbnb fetches 2026-12-13 ~17:30 UTC, consistent with the 22:48 UTC re-fetch).

**Classification legend:** VERIFIED = website = Airbnb = Booking/partner (or website = the only platform that exists, with no contradiction) · PARTIALLY = agrees where stated but one source silent/truncated · CONFLICT = sources disagree · MISSING = not stated anywhere public · NEEDS ADMIN = only management's physical-unit map / extranet can settle it.
**Confidence:** High = live page read 2026-12-13 · Medium = partner syndication or dated snapshot · Low = stale snippet (>90 days) or pattern-matching.

**Extraction limits (apply to every Airbnb row):** the public-page text returned no "Where you'll sleep" bed-type detail, no check-in/check-out times, no cancellation policy, no pets rule, and no surface for any Lane A unit. Those fields are MISSING on Airbnb, not "no". Amenity lists are truncated ("+ 1 more" unnamed) on several units. Prices: Airbnb shows only "Add your travel dates for exact pricing" for all 9 units; the website shows "Selon les dates" for all 9; no current dated partner price was retrieved — **no price is reported in this audit**.

**Website-wide values (all Lane A units):** check-in 14:00–23:00, check-out 08:00–12:00, cancellation "à confirmer par l'administration", pets "acceptés sur demande préalable", no on-site parking, payment on arrival. Property facilities shown: Wi-Fi, equipped kitchen, air conditioning (+ "terrasse (certains appartements)" for CENTRICO 2). Bendiban address shown: "Rue Florencia Lt 74, Bendiban, Tanger" (seed postal 90000).

**Airbnb-wide values (all 9 units, live 2026-12-13):** 2nd floor WITHOUT ELEVATOR; "intended only for families, MARRIED COUPLES, and friends of the same gender"; building works 1 Nov–31 Dec, 10:00–18:00; "Free overnight street parking available 2–3 minutes' walk away"; amenities include Kitchen, Wifi, Dedicated workspace, **"Free parking on premises"**, TV, Washer, Air conditioning, Exterior security cameras; smoke alarm and CO alarm unavailable. ⚠️ Internal Airbnb contradiction on every unit: the amenity "Free parking on premises" vs the description "no parking directly in front of the building / park nearby" (explicit on 6, 12, 14, 15) and vs the website's "pas de parking sur place".

---

## Top conflicts (read first)

1. **C10 bedrooms: website/Airbnb 2 vs Booking-partner 1** (hotel-menara, crawl ~100 days ago: "spacious apartment with one bedroom and a living room", 4 Florencia St 2nd floor, BG.1259454). Either the Booking page is misconfigured or it is a different physical unit. NEEDS ADMIN. Confidence: Medium (partner) vs High (Airbnb live).
2. **C8 bedrooms: website/Airbnb 1 vs one partner page 2** (pilotplans, crawl 30 days ago: "spacious apartment with 2 bedrooms… terrace garden views") while hotel-menara says 1 bedroom + living room + balcony. Partner-vs-partner conflict. NEEDS ADMIN.
3. **C14 beds: Airbnb 2 vs Booking-partner 3** (incl. living-room sofa bed; BG.501238). Website already renders beds "à confirmer" — correct. C14 pets: partner "Pets are allowed" vs website "on request" vs every other unit "not allowed". CONFLICT.
4. **C15 beds: Airbnb 3 vs Booking-partner 2** ("The unit has 2 beds", BG.537289; sofa bed mentioned in description). Website renders "à confirmer" — correct. C15 check-out **00:00** on partner pages (gites/LateRooms, crawl 1–2 days ago) vs website 08:00–12:00 — a live public error management should fix in the extranet. CONFLICT.
5. **C12 identity/bedrooms: Airbnb 1 bedroom / 1 bed (live) vs old Booking description 2 bedrooms / 3 beds / terrace** (2026-12-11 audit; that Booking slug now displays Centrico 17 — renumbering +5). Management file says C12 has **no Booking hotel_id (NONE)**, yet a partner page "Centrico 12 Tanger Bendiban" (balcony, 4 Florencia) still circulates (LetsBookHotel, crawl 4 days ago). Website renders bedrooms+beds "à confirmer" — correct. Also stale Airbnb snapshots: 1 bedroom/2 beds and "3rd floor" (crawls 230–298 days ago) vs live 1 bed / 2nd floor. NEEDS ADMIN.
6. **C9 Booking identity:** management file gives C9 a Booking hotel_id (17251971), but no public page named "Centrico 9" was found on 2026-12-13; the old Booking slug `centrico-9-tanger-bendiban` now displays **Centrico 14**. Whether hotel_id 17251971 is a new C9 page, the renamed C14 page, or closed cannot be verified publicly. NEEDS ADMIN (extranet check before any iCal).
7. **Building assignment 6/7/8/10/11:** no Airbnb page names Idrissia or Bendiban (all say only "Tangier / heart of Tangier"). Booking-partner pages place **6, 8, 10, 11 at 4 Florencia Street** (Bendiban side) and C7's former Airbnb title was "Centrico 7 Tanger Bendiban" (stale snapshot, 276 days). **Zero evidence links any of the five to Idrissia / Av Tarik Ibn Ziad.** The website's provisional Bendiban assignment is consistent with all public evidence but remains PARTIALLY / NEEDS ADMIN until the physical-unit map confirms it. Note the address-form conflict: website "Rue Florencia Lt 74" (90000) vs partner "4 Florencia Street" (90060; C11 partner says 90000).
8. **Check-in time:** website 14:00–23:00 vs C6 partner 15:00–23:00 (bedandbreakfast/gites/LateRooms, crawls 1–2 days) and C15 partner 14:00–00:00. C7 stale Airbnb house rules: "Check-in after 2:00 pm", max 3 guests, self check-in with building staff. CONFLICT / NEEDS ADMIN.
9. **Floor:** website seed floor is NULL for C12 and C14 (not displayed as fact) while Airbnb live says 2nd floor for both; stale snapshots said 3rd floor for C12 and C7. Website editorial states 2nd floor for 6,7,8,10,11 (matches Airbnb) and does not state a floor for 12/14. PARTIALLY.
10. **Reviews are clean:** every Airbnb score/count on the website matches the live Airbnb page exactly on 2026-12-13 (see per-unit rows). The only Booking score shown for Lane A is C15 9.7/10 with no review count, dated 11/12/2026 — partner pages still show 9.7 (LateRooms, crawl 1 day) but an older aggregator showed 9.5/27; count must not be attached to 9.7 without a dated source.

---

## Summary matrix

| Unit | Website (guests/br/beds/ba/m²/floor) | Airbnb live 2026-12-13 | Booking hotel_id (mgmt) | Booking-partner public | Overall |
|---|---|---|---|---|---|
| 6 | 5/2/4/1/—/2, Bendiban à conf. | 5/2/4/1, 2nd no lift, 4.96★/46 | 12903070 | 4 Florencia 90060, 2br, 70 m², 5 pers., in 15–23h, pets no | PARTIALLY (building, check-in, surface) |
| 7 | 3/1/2/1/—/2, Bendiban à conf. | 3/1/2/1, 2nd no lift, 5.0★/4 | NONE | none found | PARTIALLY (building = historical title only) |
| 8 | 3/1/2/1/—/2, Bendiban à conf. | 3/1/2/1, 2nd no lift, 4.8★/5 | 15494163 | 4 Florencia 2nd fl.; 1br vs 2br partner conflict | CONFLICT (partner bedrooms) |
| 9 | 3/1/2/1/—/2, Bendiban | 3/1/2/1, 2nd no lift, 4.8★/15 | 17251971 | no "Centrico 9" page; old slug = C14 | NEEDS ADMIN (Booking identity) |
| 10 | 5/2/4/1/—/2, Bendiban à conf. | 5/2/4/1, 2nd no lift, 4.92★/12 | 15650107 | 4 Florencia 2nd fl., **1br**, terrace | CONFLICT (bedrooms) |
| 11 | 3/1/1/1/—/2, Bendiban à conf. | 3/1/1/1, 2nd no lift, 4.8★/5 | 15650866 | 4 Florencia, 1br, terrace/balcony | PARTIALLY (building) |
| 12 | 3/br à conf./beds à conf./1/—/—, Bendiban | 3/1/1/1, 2nd no lift, 4.94★/51 | NONE | old 2br/3beds (renumbered→17); partner page still circulates | CONFLICT / NEEDS ADMIN |
| 14 | 3/1/beds à conf./1/—/—, Bendiban | 3/1/2/1, 2nd no lift, 4.93★/30 | 13071981 | 4 Florencia 90060, 1br, **3 beds**, pets allowed, in 14h/out 12h | CONFLICT (beds, pets) |
| 15 | 3/1/beds à conf./1/40/2, Bendiban | 3/1/3/1, 2nd no lift, 4.82★/22 | 13224464 | 4 Florencia 90060, 1br, 40 m², **2 beds**, out **00:00**, pets no, 9.7 | CONFLICT (beds, check-out) |

---

## Per-unit detail

### Centrico 12 — priority
Airbnb: https://www.airbnb.com/rooms/1274098224862567787 · Booking hotel_id: **NONE** (management file) · Website: Bendiban, Rue Florencia Lt 74.

| Field | Website | Airbnb (live 2026-12-13) | Booking / partner | Match? | Class / confidence |
|---|---|---|---|---|---|
| Bedrooms | 1 in seed, displayed "à confirmer" | 1 | Old Booking desc.: 2 (2026-12-11 audit; slug now = C17) | ✗ vs old Booking | CONFLICT / High vs Medium |
| Beds + types | 1 in seed, displayed "à confirmer"; types not stated | 1 bed; type not extracted. Stale snapshot: 2 beds | Old Booking: 3 beds | ✗ | CONFLICT / NEEDS ADMIN |
| Guests | 3 | 3 | — | ✓ | VERIFIED / High |
| Bathrooms | 1 | 1 | — | ✓ | PARTIALLY / High |
| Surface | — (NULL) | not stated | — | — | MISSING |
| Floor / elevator | floor NULL (not shown); elevator not stated | 2nd floor, no elevator. Stale: 3rd floor | — | website silent | PARTIALLY / NEEDS ADMIN |
| Amenities | Wi-Fi, kitchen, AC (property level) | Kitchen, Wifi, workspace, TV, washer, AC, luggage dropoff, exterior cameras; no smoke/CO alarm | Partner: AC, balcony, free WiFi, city views | ✓ core | PARTIALLY / High |
| Kitchen | equipped (property level) | Kitchen listed | — | ✓ | PARTIALLY |
| Parking | no on-site parking | "Free parking on premises" amenity **vs** "no parking in front; free overnight street parking 2–3 min" | — | ✗ inside Airbnb | CONFLICT / High |
| Balcony/terrace | balcony photographed, "à confirmer" (has_terrace=0) | Private balcony + "Private patio or balcony" | Partner: balcony | ✓ existence | PARTIALLY (website under-claims) |
| Check-in/out | 14–23h / 08–12h | not extracted | — | — | MISSING (Airbnb/Booking) |
| Cancellation | à confirmer | not extracted; stale snippet "Free cancellation" (230 d) | — | — | MISSING / Low |
| House rules | capacity cap; respect neighbours | families / married couples / same-gender friends; works 1 Nov–31 Dec 10–18h; mosque next door; busy avenue | — | website omits Airbnb rules | PARTIALLY / NEEDS ADMIN |
| Pets | on request | not stated | — | — | MISSING |
| Address/property | Bendiban, Rue Florencia Lt 74 | "Tangier" only; former title "Centrico 12 Tanger Bendiban" (stale) | Partner: 4 Florencia St 90060 area listing | district ✓, street form ✗ | PARTIALLY / NEEDS ADMIN |
| Reviews | Airbnb 4.94★ / 51 | 4.94 / 51 | no Booking score shown | ✓ | VERIFIED / High |
| Price | selon les dates | add dates | — | — | MISSING (no dated price) |

### Centrico 14 — priority
Airbnb: https://www.airbnb.com/rooms/1285649449462996365 · Booking hotel_id: 13071981 · Partner ref BG.501238 (hotel-menara, crawl 112 d; LateRooms crawl 1 d).

| Field | Website | Airbnb | Booking / partner | Match? | Class / confidence |
|---|---|---|---|---|---|
| Bedrooms | 1 | 1 | 1 separate bedroom + living room | ✓ | VERIFIED / High+Medium |
| Beds + types | 2 in seed, displayed "à confirmer" | 2 beds; types not extracted | **3 beds**, living room with sofa bed | ✗ | CONFLICT / NEEDS ADMIN |
| Guests | 3 | 3 | snippet "2 guests" (likely search occupancy — not trusted) | ✓ Airbnb | PARTIALLY |
| Bathrooms | 1 | 1 | 1 (shower, hairdryer) | ✓ | VERIFIED |
| Surface | — | not stated | not stated | — | MISSING |
| Floor / elevator | floor NULL; elevator not stated | 2nd floor, no elevator | — | website silent | PARTIALLY |
| Amenities | Wi-Fi, kitchen, AC | Kitchen, fast wifi 88 Mbps, workspace, TV, washer, AC, luggage dropoff, cameras; Nespresso (highlight) | terrace, free WiFi, AC, kitchenette, balcony, sofa bed, washer, TV streaming, **fireplace** (unverified), coffee shop / 24h security (template text) | core ✓; fireplace/template ✗ | PARTIALLY / CONFLICT on extras |
| Kitchen | equipped | Kitchen; highlight says "kitchenette" | kitchenette; stovetop, fridge, oven, kitchenware | ✓ | PARTIALLY |
| Parking | no on-site | "Free parking on premises" vs street parking 2–3 min, none in front | — | ✗ inside Airbnb | CONFLICT |
| Balcony/terrace | balcony photographed, "à confirmer" | Patio or balcony; balcony with outdoor seating | terrace with garden views + balcony | ✓ existence | PARTIALLY |
| Check-in/out | 14–23h / 08–12h | not extracted | in from 14:00, out 12:00; min age 18 | ✓ start | PARTIALLY / Medium |
| Cancellation | à confirmer | not extracted | not stated | — | MISSING |
| House rules | capacity cap | families/married/same-gender; works notice; mosque; busy avenue | no hen/stag parties | website omits | PARTIALLY |
| Pets | on request | not stated | **Pets allowed** | ✗ | CONFLICT / NEEDS ADMIN |
| Address/property | Bendiban, Rue Florencia Lt 74 | "Tangier" only; busy avenue, shops/cafés/bank downstairs | 4 Florencia Street, 90060 | district ✓ form ✗ | PARTIALLY |
| Reviews | Airbnb 4.93★ / 30; no Booking score | 4.93 / 30 | no score/count retrieved | ✓ Airbnb | VERIFIED (Airbnb) |
| Price | selon les dates | add dates | — | — | MISSING |

### Centrico 15 — priority
Airbnb: https://www.airbnb.com/rooms/1306692174033122560 · Booking hotel_id: 13224464 · Partner ref BG.537289 (hotel-menara crawl 140 d; gites crawl 2 d; LateRooms crawl 1 d).

| Field | Website | Airbnb | Booking / partner | Match? | Class / confidence |
|---|---|---|---|---|---|
| Bedrooms | 1 ("chambre double" editorial) | 1 | 1 separate bedroom + living room | ✓ | VERIFIED |
| Beds + types | 3 in seed, displayed "à confirmer" | **3 beds**; types not extracted | **2 beds**; sofa bed mentioned in description | ✗ | CONFLICT / NEEDS ADMIN |
| Guests | 3 | 3 | snippet "2 guests" (not trusted) | ✓ Airbnb | PARTIALLY |
| Bathrooms | 1 | 1 | 1 (shower, hairdryer; separate toilet per one aggregator) | ✓ | PARTIALLY |
| Surface | 40 m² | not stated | 40 m² | ✓ website=partner | PARTIALLY / Medium |
| Floor / elevator | 2nd floor; elevator not stated | 2nd floor, no elevator | — | ✓ floor | PARTIALLY |
| Amenities | Wi-Fi, kitchen, AC | Kitchen (oven, Nespresso), fast wifi 93 Mbps, workspace, TV, washer, AC, luggage, cameras | free WiFi, AC, kitchenette, dining table, TV streaming, washer, soundproof walls, tea/coffee maker; template "24h front desk, concierge, coffee shop" | core ✓ template ✗ | PARTIALLY |
| Kitchen | equipped | Kitchen | fully equipped kitchenette; stovetop, fridge, oven, kitchenware | ✓ | PARTIALLY |
| Parking | no on-site | "Free parking on premises" vs street 2–3 min | "Parking is available" / free parking (aggregator) | ✗ | CONFLICT |
| Balcony/terrace | not claimed (has_terrace=0, not in balcony-to-confirm set) | Patio or balcony listed | not stated | website silent vs Airbnb | PARTIALLY / NEEDS ADMIN |
| Check-in/out | 14–23h / 08–12h | not extracted | in 14:00–00:00, **out 00:00** | ✗ | CONFLICT (public error) |
| Cancellation | à confirmer | not extracted | not stated | — | MISSING |
| House rules | capacity cap | families/married/same-gender; works; mosque; busy avenue | no hen/stag; min age 18; private host | website omits | PARTIALLY |
| Pets | on request | not stated | **not allowed** | ✗ vs website | CONFLICT |
| Address/property | Bendiban, Rue Florencia Lt 74 | "Tangier", lively avenue | 4 Florencia Street, 90060; GPS 35.75897, -5.82217 (gites) | district ✓ form ✗ | PARTIALLY |
| Reviews | Booking 9.7/10 (no count, 11/12/2026); Airbnb 4.82★/22 | 4.82 / 22 | LateRooms 9.7 (crawl 1 d, no count); older aggregator 9.5/27 (crawl 127 d) | ✓ scores; count unattached | PARTIALLY — never pair 9.7 with 27 |
| Price | selon les dates | add dates | old "from US$69" (crawl 127 d, no stay dates) — excluded | — | MISSING (no dated price) |

### Centrico 6 — assignment
Airbnb: https://www.airbnb.com/rooms/1261691898657848181 · Booking hotel_id: 12903070 · Partner: bedandbreakfast.eu / gites.fr / LateRooms (crawls 1–2 d), slug `centrico-6-tanger-bendibane`.

| Field | Website | Airbnb | Booking / partner | Match? | Class / confidence |
|---|---|---|---|---|---|
| Bedrooms | 2 | 2 | 2 bedrooms + living room | ✓ | VERIFIED |
| Beds + types | 4 | 4; types not extracted | not stated; no extra bed, no cot | ✓ count | PARTIALLY |
| Guests | 5 | 5 | 5 people (gites); "2 guests" snippet not trusted | ✓ | VERIFIED |
| Bathrooms | 1 | 1 | 1 | ✓ | VERIFIED |
| Surface | — (NULL) | not stated | **70 m²** (gites) | website missing | PARTIALLY / Medium — NEEDS ADMIN before publishing |
| Floor / elevator | 2nd, no lift (editorial) | 2nd, no elevator | — | ✓ | VERIFIED (Airbnb) |
| Amenities | Wi-Fi, kitchen, AC | Kitchen, fast wifi 81 Mbps, workspace, TV, washer, central AC, luggage, cameras, Nespresso | free WiFi, patio, TV, AC, linen, towels, caretaker's lodge; "24-hour security / family rooms" template | core ✓ | PARTIALLY |
| Kitchen | equipped | Kitchen | — | ✓ | PARTIALLY |
| Parking | no on-site | "Free parking on premises" vs none in front, street 2–3 min | — | ✗ inside Airbnb | CONFLICT |
| Balcony/terrace | photographed, "à confirmer" | Private balcony + private patio/balcony | patio | ✓ existence | PARTIALLY |
| Check-in/out | 14–23h / 08–12h | not extracted | **15:00–23:00** / 08:00–12:00; min age 18 | ✗ check-in start | CONFLICT |
| Cancellation | à confirmer | not extracted | not stated | — | MISSING |
| House rules | capacity cap | families/married/same-gender; works; mosque; busy avenue | children welcome; no hen/stag; private host; no damage deposit | website omits | PARTIALLY |
| Pets | on request | not stated | **not allowed** | ✗ | CONFLICT |
| Address/property | Bendiban (à confirmer), Rue Florencia Lt 74 | "Tangier" only — no district/street | **4 Florencia Street, 90060**; slug "bendibane" | Bendiban supported, form ✗ | PARTIALLY / NEEDS ADMIN |
| Reviews | Airbnb 4.96★/46 | 4.96 / 46 | no Booking score retrieved | ✓ | VERIFIED (Airbnb) |
| Price | selon les dates | add dates | — | — | MISSING |

### Centrico 7 — assignment
Airbnb: https://www.airbnb.com/rooms/1581268771725546611 · Booking hotel_id: **NONE** · No partner page found 2026-12-13.

| Field | Website | Airbnb | Booking / partner | Match? | Class / confidence |
|---|---|---|---|---|---|
| Bedrooms / beds / guests / bathrooms | 1 / 2 / 3 / 1 | 1 / 2 / 3 / 1; bed types not extracted | none (no Booking) | ✓ | VERIFIED (Airbnb only) / High |
| Surface | — | not stated | — | — | MISSING |
| Floor / elevator | 2nd, no lift | 2nd, no elevator. Stale snapshot: **3rd floor** | — | ✓ current | PARTIALLY / NEEDS ADMIN |
| Amenities / kitchen | Wi-Fi, kitchen, AC | Full kitchen (oven, stove, Nespresso), wifi, workspace, TV, washer, AC, cameras; outdoor dining area | — | ✓ | PARTIALLY |
| Parking | no on-site | "Free parking on premises" vs street 2–3 min | — | ✗ inside Airbnb | CONFLICT |
| Balcony/terrace | photographed, "à confirmer" | outdoor dining area; no patio/balcony amenity in live list | — | unclear | PARTIALLY / NEEDS ADMIN |
| Check-in/out | 14–23h / 08–12h | not extracted live; stale house rules: check-in after 14:00, max 3, self check-in with building staff | — | ~✓ stale | PARTIALLY / Low |
| Cancellation / pets | à confirmer / on request | not stated | — | — | MISSING |
| House rules | capacity cap | families/married/same-gender; works notice | — | website omits | PARTIALLY |
| Address/property | Bendiban (à confirmer), Rue Florencia Lt 74 | "Tangier" only; **former title "Centrico 7 Tanger Bendiban"** (crawl 276 d) | none | historical only | PARTIALLY / NEEDS ADMIN — weakest assignment evidence of the five |
| Reviews | Airbnb 5.0★/4 | 5.0 / 4 | — | ✓ | VERIFIED (Airbnb) |
| Price | selon les dates | add dates | — | — | MISSING |

### Centrico 8 — assignment
Airbnb: https://www.airbnb.com/rooms/1581251805480374149 · Booking hotel_id: 15494163 · Partner: hotel-menara (crawl 129 d), pilotplans (30 d), LetsBookHotel (4 d).

| Field | Website | Airbnb | Booking / partner | Match? | Class / confidence |
|---|---|---|---|---|---|
| Bedrooms | 1 | 1 | hotel-menara: **1 bedroom** + living + balcony · pilotplans: **2 bedrooms** | ✗ partner vs partner | CONFLICT / NEEDS ADMIN |
| Beds / guests / bathrooms | 2 / 3 / 1 | 2 / 3 / 1; types not extracted | not stated | ✓ Airbnb | PARTIALLY |
| Surface | — | not stated | not stated | — | MISSING |
| Floor / elevator | 2nd, no lift | 2nd, no elevator | "4 Florencia St 2nd floor" | ✓ | VERIFIED |
| Amenities / kitchen | Wi-Fi, kitchen, AC | Kitchen(ette, Nespresso), wifi, workspace, TV, washer, AC, luggage, cameras | AC, terrace, luggage storage, soundproof, concierge/express check-in (template) | core ✓ | PARTIALLY |
| Parking | no on-site | "Free parking on premises" vs street 2–3 min | — | ✗ inside Airbnb | CONFLICT |
| Balcony/terrace | photographed, "à confirmer" | Patio or balcony; patio seating | balcony + terrace (garden views per pilotplans) | ✓ existence | PARTIALLY |
| Check-in/out, cancellation, pets | 14–23/08–12; à conf.; on request | not stated | cancellation "depends on room type/dates" (pilotplans); times/pets not stated | — | MISSING |
| House rules | capacity cap | families/married/same-gender; works | no bachelor(ette) parties (pilotplans) | website omits | PARTIALLY |
| Address/property | Bendiban (à confirmer), Rue Florencia Lt 74 | "Tangier" only | **4 Florencia Street, 90060**, "Centrico 8 Tanger Bendiban" | Bendiban supported, form ✗ | PARTIALLY / NEEDS ADMIN |
| Reviews | Airbnb 4.8★/5 | 4.8 / 5 | no Booking score retrieved | ✓ | VERIFIED (Airbnb) |
| Price | selon les dates | add dates | — | — | MISSING |

### Centrico 10 — assignment
Airbnb: https://www.airbnb.com/rooms/1589363304488283977 · Booking hotel_id: 15650107 · Partner ref BG.1259454 (hotel-menara, crawls 100–178 d).

| Field | Website | Airbnb | Booking / partner | Match? | Class / confidence |
|---|---|---|---|---|---|
| Bedrooms | 2 | 2 | **1 bedroom** + living room | ✗ | CONFLICT / NEEDS ADMIN |
| Beds / guests / bathrooms | 4 / 5 / 1 | 4 / 5 / 1; types not extracted | not stated | ✓ Airbnb | PARTIALLY |
| Surface | — | not stated | not stated | — | MISSING |
| Floor / elevator | 2nd, no lift | 2nd, no elevator | "4 Florencia St 2nd floor" | ✓ | VERIFIED |
| Amenities / kitchen | Wi-Fi, kitchen, AC; editorial "cuisine équipée" | Well-equipped kitchen (oven, Nespresso), wifi, workspace, TV cable, washer, AC, cameras | terrace, free WiFi | core ✓ | PARTIALLY |
| Parking | no on-site | "Free parking on premises" vs street 2–3 min | — | ✗ inside Airbnb | CONFLICT |
| Balcony/terrace | photographed, "à confirmer" | outdoor dining on patio (highlight); patio/balcony amenity absent from live list (truncation?) | terrace; balcony (older snippet) | ~✓ | PARTIALLY |
| Check-in/out, cancellation, pets | 14–23/08–12; à conf.; on request | not stated | not stated | — | MISSING |
| House rules | capacity cap | families/married/same-gender; works | — | website omits | PARTIALLY |
| Address/property | Bendiban (à confirmer), Rue Florencia Lt 74 | "Tangier" only | **4 Florencia St**, "Centrico 10 Tanger Bendibane" | Bendiban supported, form ✗ | PARTIALLY / NEEDS ADMIN |
| Reviews | Airbnb 4.92★/12 | 4.92 / 12 | no Booking score retrieved | ✓ | VERIFIED (Airbnb) |
| Price | selon les dates | add dates | — | — | MISSING |

### Centrico 11 — assignment
Airbnb: https://www.airbnb.com/rooms/1589385052289211556 · Booking hotel_id: 15650866 · Partner ref BG.1259455 (hotel-menara crawls 116–161 d; ViaMichelin 278 d).

| Field | Website | Airbnb | Booking / partner | Match? | Class / confidence |
|---|---|---|---|---|---|
| Bedrooms / beds / guests / bathrooms | 1 / 1 / 3 / 1 | 1 / 1 / 3 / 1; bed type not extracted (3 guests on 1 bed ⇒ sofa-bed question) | 1 bedroom + bathroom + living room | ✓ counts | PARTIALLY / NEEDS ADMIN (sleeping layout) |
| Surface | — | not stated | not stated | — | MISSING |
| Floor / elevator | 2nd, no lift | 2nd, no elevator | — | ✓ | VERIFIED (Airbnb) |
| Amenities / kitchen | Wi-Fi, kitchen, AC | Full kitchen, Nespresso, wifi, workspace, TV, washer, AC, cameras; outdoor seating | free WiFi, terrace, flat-screen TV, non-smoking | core ✓ | PARTIALLY |
| Parking | no on-site | "Free parking on premises" vs street 2–3 min | "Parking" listed as strength (ViaMichelin) | ✗ | CONFLICT |
| Balcony/terrace | photographed, "à confirmer" | outdoor seating; patio/balcony in some locale extracts, absent live .com list | terrace; balcony with garden views | ~✓ | PARTIALLY |
| Check-in/out, cancellation, pets | 14–23/08–12; à conf.; on request | not stated | not stated | — | MISSING |
| House rules | capacity cap | families/married/same-gender; works | — | website omits | PARTIALLY |
| Address/property | Bendiban (à confirmer), Rue Florencia Lt 74 | "Tangier" only | **4 Florencia St** ("Centrico 11 Tanger Bendibane"); postal **90000** vs 90060 elsewhere | Bendiban supported; postal ✗ | PARTIALLY / NEEDS ADMIN |
| Reviews | Airbnb 4.8★/5 | 4.8 / 5 | no Booking score retrieved | ✓ | VERIFIED (Airbnb) |
| Price | selon les dates | add dates | — | — | MISSING |

### Centrico 9
Airbnb: https://www.airbnb.com/rooms/1589380787070976491 · Booking hotel_id: 17251971 (management) — **no public "Centrico 9" Booking/partner page found 2026-12-13**; old slug `centrico-9-tanger-bendiban` displays Centrico 14 (verified 2026-12-11, still the case in 2026-12-13 search results).

| Field | Website | Airbnb | Booking / partner | Match? | Class / confidence |
|---|---|---|---|---|---|
| Bedrooms / beds / guests / bathrooms | 1 / 2 / 3 / 1 | 1 / 2 / 3 / 1; types not extracted | identity unresolved | ✓ Airbnb | PARTIALLY / NEEDS ADMIN |
| Surface | — | not stated | — | — | MISSING |
| Floor / elevator | 2nd (editorial); elevator not stated | 2nd, no elevator | — | ✓ floor | PARTIALLY |
| Amenities / kitchen | Wi-Fi, kitchen, AC | Kitchen(ette, Nespresso), wifi, workspace, TV, washer, AC, cameras; outdoor seating | — | ✓ | PARTIALLY |
| Parking | no on-site | "Free parking on premises" vs street 2–3 min | — | ✗ inside Airbnb | CONFLICT |
| Balcony/terrace | not claimed | outdoor seating area; no patio/balcony amenity in live list | — | unclear | PARTIALLY / NEEDS ADMIN |
| Check-in/out, cancellation, pets | 14–23/08–12; à conf.; on request | not stated | — | — | MISSING |
| House rules | capacity cap | families/married/same-gender; works | — | website omits | PARTIALLY |
| Address/property | Bendiban, Rue Florencia Lt 74 | "Tangier" only | old page was 4 Florencia (now C14) | district plausible, unproven for current C9 | NEEDS ADMIN |
| Reviews | Airbnb 4.8★/15; no Booking score | 4.8 / 15 | — | ✓ | VERIFIED (Airbnb) |
| Price | selon les dates | add dates | — | — | MISSING |

---

## Cross-cutting findings

- **Parking (all 9):** website "no on-site parking" is the honest version; every Airbnb listing simultaneously claims the "Free parking on premises" amenity and (in description) free overnight street parking 2–3 min away with no parking in front. Management should remove the amenity or clarify it on Airbnb; partner pages repeat "free parking / parking available" (C15, C11). CONFLICT, High confidence.
- **Pets:** website "on request" vs partner "not allowed" (C6, C15) and "allowed" (C14); Airbnb silent in extracted text. Three public versions — NEEDS ADMIN decision, then align all channels.
- **House rules gap:** the families/married-couples/same-gender rule and the 1 Nov–31 Dec works notice appear on every Airbnb listing and nowhere on centrico.ma. Whether the direct site must carry them is a management/legal decision — flagged, not decided here.
- **Address form:** "Rue Florencia Lt 74" (website, postal 90000 in seed) vs "4 Florencia Street, 90060" (partner pages; C11 partner 90000). Same building presumed, not proven. NEEDS ADMIN.
- **Template text on partner pages** ("24h front desk, concierge, coffee shop, meeting rooms, fireplace" C14) does not match the website or Airbnb and should not be copied anywhere.
- **Bed types are unknown for all 9 units** from public text (Airbnb "Where you'll sleep" not extracted; partner pages mention only sofa beds for C14/C15). Sleeping-layout verification for 12/14/15 therefore rests on counts only: C12 1 bed (Airbnb) vs 3 (old Booking), C14 2 vs 3, C15 3 vs 2. The website's current "à confirmer" rendering for exactly these fields is correct and should stay until management confirms.
- **Surfaces:** only C15 40 m² (website = partner) and C6 70 m² (partner only, website NULL) are stated anywhere. All other Lane A surfaces MISSING.
- **Reviews:** all website Airbnb scores/counts verified live 2026-12-13. No Booking score is shown for 6,7,8,9,10,11,12,14 and none was retrieved; C15 Booking 9.7/10 (no count) still matches partner display. Host-level Airbnb aggregate (4.92, 722 reviews) is not a unit score and is not used as one.
- **Prices:** none reported — no dated, conditioned price exists in the retrieved public text for any Lane A unit.

## What only management can settle (NEEDS ADMIN list)

1. Physical-unit map: building (Idrissia/Bendiban) + floor for 6, 7, 8, 10, 11 (public evidence: Bendiban/Florencia for 6, 8, 10, 11; historical title only for 7) and floor for 12, 14.
2. Sleeping layout (bed count + types + sofa bed?) for 12, 14, 15 — and 11 (3 guests / 1 bed).
3. Bedrooms on Booking for C10 (1 vs 2) and C8 partner conflict (1 vs 2); whether Booking pages for 8/10 describe the same physical units as Airbnb.
4. Booking identity of C9 (hotel_id 17251971) and the still-circulating "Centrico 12" partner page despite NONE; confirm renumbering 9→14, 12→17 is closed.
5. Official check-in/out (14:00 vs 15:00 start; fix C15 check-out 00:00), pets policy, parking wording, cancellation policy per channel.
6. Official Bendiban address form + postal code (Lt 74 / 4 Florencia; 90000 / 90060) and C6 surface (70 m²?).
