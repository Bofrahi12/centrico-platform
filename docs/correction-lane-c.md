# CENTRICO audit lane C — C10, C11 deep compare + live website baseline C6–C12, C14, C15

- **Date / fetch:** 2026-12-13 23:53–23:54 UTC (live centrico.ma unit pages + Airbnb C10/C11 fetched this lane; Booking direct pages not publicly fetchable — partner syndication mirrors only, labelled with crawl age; no Booking URL invented from hotel_ids).
- **READ-ONLY:** no site, code, data, or OTA changes made.
- **Identity anchors (management file 2026-12-13):** C10 Airbnb `1589363304488283977`, Booking hotel_id `15650107`; C11 Airbnb `1589385052289211556`, Booking hotel_id `15650866`. Baseline IDs: C6 Airbnb `1261691898657848181`/Booking `12903070`; C7 `1581268771725546611`/NONE; C8 `1581251805480374149`/`15494163`; C9 `1589380787070976491`/`17251971`; C12 `1274098224862567787`/NONE; C14 `1285649449462996365`/`13071981`; C15 `1306692174033122560`/`13224464`.
- **Prior sources:** `docs/data-verification-lane-a.md`, `docs/data-verification-lane-c.md`, `docs/DATA-VERIFICATION-2026-12-13.md`, `docs/SAFE-CORRECTIONS-2026-12-13.md`, `docs/MANAGEMENT-FACTS-2026-12-13.md`, `docs/units/centrico-{6,7,8,9,10,11,12,14,15}.md`.

## 1. Current live website baseline (fetched 2026-12-13, all 9 units)

Common to all 9 live pages: building-level amenities only (Wi-Fi haut débit · Cuisine équipée · Climatisation, qualified «not necessarily all in this apartment»); check-in 14:00–23:00 / check-out 08:00–12:00; pay on arrival, no online prepayment; **parking gratuit dans la rue (pas de parking privé)**; pets «sur demande (à confirmer)»; house-rule disclosure (families / married couples / same-gender friends, attributed to the unit's Airbnb listing); **construction disclosure until 31 Dec 2026, 10:00–18:00** (attributed to Airbnb); no smoke/CO detector disclosure; address «Rue Florencia Lt 74, Bendiban, Tanger» (no postal code shown on unit pages). Cancellation verified live on https://centrico.ma/annulation : **free until 7 days before arrival; late cancellation / no-show = first night due**, payable/confirmed by administration (no online prepayment); third-party bookings follow platform terms. Prices are the Airbnb snapshot of 2026-12-13, shown «dès … MAD/nuit, tarif indicatif, selon les dates» (C10: no price).

| Unit | Live URL | Guests / BR / beds / bath | Surface | Floor (live copy) | Balcony live | Price live (MAD/night) | Rating live (source + date) | Building label live |
|---|---|---|---|---|---|---|---|---|
| C6 | https://centrico.ma/appartements/centrico-6 | 5 / 2 / 4 / 1 | à confirmer | 2, sans ascenseur | à confirmer (photo) | dès 669 | Airbnb 4,96★ / 46, relevé 13/12/2026 | Bendiban (à confirmer) |
| C7 | https://centrico.ma/appartements/centrico-7 | 3 / 1 / 2 / 1 | à confirmer | 2, sans ascenseur | à confirmer (photo) | dès 658 | Airbnb 5,00★ / 4, 13/12/2026 | Bendiban (à confirmer) |
| C8 | https://centrico.ma/appartements/centrico-8 | 3 / 1 / 2 / 1 | à confirmer | 2, sans ascenseur | à confirmer (photo) | dès 513 | Airbnb 4,80★ / 5, 13/12/2026 | Bendiban (à confirmer) |
| C9 | https://centrico.ma/appartements/centrico-9 | 3 / 1 / 2 / 1 | à confirmer | 2 (elevator not stated) | not in details; FAQ: no confirmed terrace | dès 474 | Airbnb 4,80★ / 15, 13/12/2026 | Bendiban |
| C10 | https://centrico.ma/appartements/centrico-10 | 5 / 2 / 4 / 1 | à confirmer | 2, sans ascenseur | à confirmer (photo) | **Selon les dates (none)** | Airbnb 4,92★ / 12, 13/12/2026 | Bendiban (à confirmer) |
| C11 | https://centrico.ma/appartements/centrico-11 | 3 / 1 / 1 / 1 | à confirmer | 2, sans ascenseur | à confirmer (photo) | dès 508 | Airbnb 4,80★ / 5, 13/12/2026 | Bendiban (à confirmer) |
| C12 | https://centrico.ma/appartements/centrico-12 | 3 / à conf. / à conf. / 1 | à confirmer | à confirmer | à confirmer (photo) | dès 658 | Airbnb 4,94★ / 51, 13/12/2026 | Bendiban |
| C14 | https://centrico.ma/appartements/centrico-14 | 3 / 1 / à conf. / 1 | à confirmer | à confirmer | à confirmer (photo) | dès 658 | Airbnb 4,93★ / 30, 13/12/2026 | Bendiban |
| C15 | https://centrico.ma/appartements/centrico-15 | 3 / 1 / à conf. / 1 | 40 m² | 2 (elevator not stated) | not in details; FAQ: no confirmed terrace | dès 488 | Booking 9,7/10, relevé 11/12/2026 (no count) + Airbnb 4,82★ / 22, 13/12/2026 | Bendiban |

Baseline notes / outdated-vs-prior:
- Prices now match `MANAGEMENT-FACTS-2026-12-13.md` exactly for all 9 (669/658/513/474/—/508/658/658/488); the pre-correction baseline («Selon les dates» for all except C1/C2/C4) is superseded. C10 still has **no Airbnb price/dates** (unavailable on every sampled range Jan–Jun 2027) — live page correctly shows no tariff.
- Parking, house rules, construction (to 31 Dec, not 15 Dec), no-detector disclosures are **live on all 9** — the earlier «website silent» findings are closed.
- Airbnb rating dates refreshed to 13/12/2026 on all 9; C15 Booking stays 11/12/2026, count-less — correctly not paired with the older 27-review count.
- Bathroom-photo disclosure live where missing (C6, C8, C11: «salle de bain non photographiée»); C10 has a bathroom photo (`centrico-10-8.jpg`).
- Copy inconsistency (new observation): editorial «À propos» states balcony as fact for C7 («Balcon photographié face au vert»), C8 («balcon photographié face au jardin»), C10 («Balcon face au vert») while the details grid + FAQ keep «à confirmer». C12/C14 headlines also lead with the balcony while details say «à confirmer». Not a factual error (photos exist), but the qualifier is dropped in prose.
- Elevator: «sans ascenseur» in prose for C6/C7/C8/C10/C11 only; C9/C15 state floor 2 without elevator wording; C12/C14 floor «à confirmer» despite Airbnb live (2026-12-13, lane A) saying 2nd floor, no elevator for both.

## 2. C10 deep compare — website vs Airbnb vs Booking

URLs: website https://centrico.ma/appartements/centrico-10 · Airbnb https://www.airbnb.com/rooms/1589363304488283977 (fetched live 2026-12-13) · Booking hotel_id `15650107` (management mapping only; **no public Booking URL verified, none invented**; partner mirror ref BG.1259454, hotel-menara crawls 100–178 days old).

| Field | Website (live) | Airbnb (live 2026-12-13) | Booking / partner (stale mirror) | Verdict |
|---|---|---|---|---|
| Identity / title | Centrico 10, CENTRICO 2 Bendiban (à confirmer) | «Centrico 10: Comfort & Luxury in the Center», entire rental unit, Tangier (no district/street) | «Centrico 10 Tanger Bendibane / Confort & Luxe au Centre», 4 Florencia St 2nd floor | Same name/number; building Bendiban supported by partner only — PARTIALLY / NEEDS ADMIN |
| Guests / bedrooms / beds / bath | 5 / 2 / 4 / 1 | 5 / 2 / 4 / 1 | **1 bedroom** + living room (guests/beds/bath not stated) | Website=Airbnb ✓; **bedroom CONFLICT vs partner** |
| Bed types | not stated | «Where you'll sleep» present but types not extractable | not stated | MISSING everywhere |
| Surface | à confirmer | not stated | not stated | MISSING |
| Floor / elevator | 2, sans ascenseur | 2nd floor WITHOUT ELEVATOR ACCESS | 2nd floor | VERIFIED |
| Amenities | building chips only: Wi-Fi, cuisine équipée, climatisation | Kitchen (oven, Nespresso, outdoor patio dining), Wifi, workspace, TV cable, washer, AC, exterior cameras; no smoke/CO alarm | terrace, free WiFi | Core ✓; website under-claims per-unit items (washer/workspace/TV/Nespresso/cameras) |
| Parking | free street, no private parking | Amenity «Free parking on premises» **contradicts own description** «free overnight street parking 2–3 min walk» | not stated | Website = management fact ✓; **Airbnb amenity flag CONFLICT (OTA-side fix)** |
| Balcony/terrace | à confirmer; prose «Balcon face au vert»; photo `centrico-10-2.jpg` terrace | Outdoor dining on patio (highlight); patio/balcony amenity absent from live list | terrace; balcony (older snippet) | Existence supported, terminology unsettled — PARTIALLY |
| House rules / works | families/married/same-gender + works to 31 Dec 2026 10–18h disclosed | Same rule; works 1 Nov–31 Dec 10:00–18:00 | not stated | VERIFIED, now disclosed ✓ |
| Check-in/out, pets, cancellation | 14–23h / 08–12h; pets on request; free cancel 7d, late/no-show first night | not extracted/stated in fetched text | not stated | Website-only; OTA terms MISSING |
| Price | Selon les dates (none) | «Add dates for exact pricing»; no available dates sampled Jan–Jun 2027 (management-facts) | none dated | MISSING — NEEDS ADMIN (price + why no dates) |
| Rating | Airbnb 4,92★/12, relevé 13/12/2026; no Booking score | 4.92 / 12 (cleanliness 5.0, accuracy 4.9, check-in 5.0, communication 5.0, location 4.2, value 4.8); host Jalal Superhost, host aggregate 4.92/722 — not a unit score | no score retrieved | VERIFIED (Airbnb); Booking rating MISSING. Outdated crawl (99d) showed 5.0/10 — superseded |
| Photos / identity match | 8 photos from unit's own Airbnb, MD5 dedup 0 duplicates, cover = large living room (`centrico-10-3`), 2 bedroom photos (double bed, 2 angles), bathroom photo present | Fetched text carries no image list this lane | — | Photo provenance documented 2026-12-13 (`docs/units/centrico-10.md`); **not re-verified visually this lane**; 2 bedroom photos support 2BR but do not prove two distinct rooms |

## 3. C11 deep compare — website vs Airbnb vs Booking

URLs: website https://centrico.ma/appartements/centrico-11 · Airbnb https://www.airbnb.com/rooms/1589385052289211556 (fetched live 2026-12-13) · Booking hotel_id `15650866` (mapping only; no public URL verified/invented; partner ref BG.1259455, hotel-menara crawls 116–161d, ViaMichelin crawl 278d).

| Field | Website (live) | Airbnb (live 2026-12-13) | Booking / partner (stale mirror) | Verdict |
|---|---|---|---|---|
| Identity / title | Centrico 11, CENTRICO 2 Bendiban (à confirmer), Rue Florencia Lt 74 | «Centrico 11: Comfort & Luxury in the Center», Tangier (no district/street) | «Centrico 11 Tanger Bendibane», 4 Florencia St, **90000** Tangier (ViaMichelin) | Bendiban supported by partner only; **postal CONFLICT 90000 (C11 partner) vs 90060 (other Bendiban partners)**; website shows no postal — PARTIALLY / NEEDS ADMIN |
| Guests / bedrooms / beds / bath | 3 / 1 / 1 / 1 | 3 / 1 / 1 / 1 | 1 bedroom + bathroom + living room | Counts VERIFIED; **sleeping layout open: 3 guests on 1 bed** (sofa-bed? not stated anywhere) |
| Bed types | not stated | types not extractable | not stated | MISSING |
| Surface | à confirmer | not stated | not stated | MISSING |
| Floor / elevator | 2, sans ascenseur | 2nd floor WITHOUT ELEVATOR ACCESS | not stated | VERIFIED (Airbnb) |
| Amenities | building chips only | Full kitchen, Nespresso, outdoor seating, Wifi, workspace, TV, washer, AC, exterior cameras; no smoke/CO alarm | free WiFi, terrace, flat-screen TV, non-smoking, AC, fully equipped kitchen; «Parking» listed as strength | Core ✓; website under-claims; partner «Parking» strength vs street-only fact — CONFLICT (OTA-side) |
| Parking | free street, no private | «Free parking on premises» amenity vs description street 2–3 min | Parking as strength | Same Airbnb internal CONFLICT as C10 |
| Balcony/terrace | à confirmer; photo `centrico-11-5.jpg` balcony/greenery | Outdoor seating highlight; patio/balcony in some locale extracts, absent live .com list | terrace; balcony with garden views | Existence supported — PARTIALLY |
| House rules / works | disclosed, to 31 Dec 2026 | Same rule; works 1 Nov–31 Dec (older crawl said 15 Dec — outdated) | not stated | VERIFIED, disclosed ✓ |
| Check-in/out, pets, cancellation | 14–23h / 08–12h; pets on request; free cancel 7d / first night | not stated in fetched text | not stated | Website-only; OTA terms MISSING |
| Price | dès 508 MAD/nuit indicatif (Airbnb snapshot 2026-12-13: 1,015 MAD / 2 nights, 2027-01-19→21, may embed fees) | «Add dates for exact pricing» | none dated | Indicative only; direct rate NEEDS ADMIN |
| Rating | Airbnb 4,80★/5, relevé 13/12/2026; no Booking score | 4.8 / 5 (cleanliness/accuracy/check-in/communication/value 5.0, location 4.8); host aggregate 4.92/722 not unit score | no score retrieved | VERIFIED (Airbnb, small sample n=5); Booking MISSING |
| Photos / identity match | 8 photos from unit's own Airbnb, MD5 dedup 0, cover = rust-sofa living room (`centrico-11-1`); **no bathroom photo** (disclosed live) | No image list in fetched text | — | Provenance documented; not re-verified visually this lane |

## 4. Discrepancies / outdated (consolidated)

1. **C10 bedrooms 2 (website+Airbnb live) vs 1 (Booking partner, ~100d crawl)** — unresolved; either Booking page misconfigured or different physical unit. Website currently publishes 2 without an «à confirmer» on bedrooms.
2. **Airbnb «Free parking on premises» amenity** (C10, C11 live; per lane A all Bendiban listings) contradicts Airbnb's own street-parking description and the management fact (free street, not private). Website is correct; OTA flag is wrong.
3. **Address form / postal:** website «Rue Florencia Lt 74» (no postal) vs partner «4 Florencia St» with 90060 generally but **90000 for C11**. Official form unsettled.
4. **Building assignment C6/C7/C8/C10/C11** still «à confirmer» live; public evidence consistently Bendiban/Florencia (C7 historical title only), zero Idrissia evidence — consistent, not confirmed.
5. **Bed types missing for all 9**; C11 3-guests/1-bed layout unexplained; C12 bedrooms/beds, C14 beds, C15 beds correctly «à confirmer» live.
6. **Pets:** website «on request» vs partner not-allowed (C6, C15) / allowed (C14); Airbnb silent in fetched text.
7. **Check-in/out:** website uniform 14–23/08–12 vs partner C6 15:00 start, C15 check-in to 00:00 and **check-out 00:00 public error** (lane A, crawls 1–2d at 2026-12-13).
8. **C8 bedrooms** partner-vs-partner (1 vs 2); **C9 Booking identity** (hotel_id 17251971 but no public «Centrico 9» page; old slug shows C14); **C12** no Booking hotel_id yet partner page circulates; renumbering +5 unresolved publicly.
9. **Outdated sources:** partner crawls 100–278 days (C10/C11), old Airbnb crawls (works to 15 Dec; C10 5.0/10) — all superseded by live 2026-12-13 reads; website ratings/prices/disclosures are current as of 13/12/2026 (Booking C15: 11/12/2026).
10. **Amenity under-claim:** website shows 3 building chips; Airbnb per-unit lists (washer, workspace, TV, Nespresso, cameras, luggage) not shown per unit. Safe direction (no over-claim), but incomplete vs OTA.
11. **Balcony prose vs qualifier** (C7/C8/C10/C12/C14 headlines/prose assert balcony; grid/FAQ «à confirmer»); C9/C15 FAQ «no confirmed terrace» vs Airbnb outdoor seating (C9) / patio-balcony (C15, lane A).

## 5. Corrections — SAFE / CONFLICT / ADMIN (proposals only, none applied)

**SAFE (verified matching sources, no arbitration):**
- Keep all current «à confirmer» flags (C12 BR/beds/floor, C14 beds/floor, C15 beds, surfaces except C15 40 m², balcony grid, building 6–8/10/11).
- Align balcony prose/headlines (C7, C8, C10, C12, C14) with the existing «visible sur les photos, à confirmer» qualifier — copy consistency only.
- Add attributed elevator disclosure for C9/C12/C14/C15 («2e étage sans ascenseur, selon l'annonce Airbnb») matching C6–C8/C10/C11 style — Airbnb-sourced, same pattern as house-rule disclosure; C12/C14 floor would move from «à confirmer» to attributed, so only with the same approval as prior safe corrections.
- Refresh nothing on ratings/prices until a new dated read; keep C15 Booking 9,7 count-less dated 11/12/2026.

**CONFLICT (do not arbitrate without admin):**
- C10 bedrooms (2 vs partner 1); C8 partner bedrooms; C12/C14/C15 beds; C11 sleeping layout; pets policy; check-in start (14:00 vs 15:00 C6); address form + postal (Lt 74 / 4 Florencia; 90000 vs 90060, C11 outlier); balcony/terrace terminology C9/C15.
- OTA-side errors for management to fix in extranets: Airbnb «Free parking on premises» flag (all Bendiban, incl. C10/C11), C15 Booking check-out 00:00, C14 partner fireplace/template text, partner «Parking» strength (C11).

**ADMIN (only management can settle):**
- Physical-unit map: building + floor for 6/7/8/10/11, floor 12/14; whether Booking C10 (hotel_id 15650107) is the same physical unit as Airbnb C10; C9 Booking identity (17251971); C12 circulating partner page despite NONE; unassigned hotel_id 12990362 (outside this lane, still open).
- C10 price + why Airbnb shows no available dates; direct nightly rates for all 9 (snapshot may embed Airbnb fees); bed types/layouts (esp. C11); surfaces; official check-in/out, pets, cancellation on OTA channels; smoke/CO detectors installation; missing bathroom photos (C6/C8/C11) and 4K originals; per-unit `.ics` links before any sync.

*Lane C correction audit only. No modifications made.*
