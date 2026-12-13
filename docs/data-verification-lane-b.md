# Centrico — Data Verification Audit, Lane B (units 1, 2, 3, 4, 5, 13, 16, 17)

**Date:** 2026-12-13 · **Type:** AUDIT ONLY — no modifications made to website, listings, seed, or editorial data. · **Live website:** https://centrico.ma (homepage fetched 2026-12-13) + `lib/seed.ts` (AUDIT_UNITS, all units verified=0, price_verified=0) + `lib/editorial.ts` + `docs/units/centrico-<n>.md`. · **Management IDs:** `management-links-2026-12-13.md` (Airbnb listing IDs + Booking hotel_ids, account 15750609).

## Method & access limits (honest, 2026-12-13)

- **Airbnb:** public listing pages fetched live 2026-12-13 for units 1, 3, 4, 5, 13, 16, 17 by management listing ID. Text fetch does **not** expose: bed types («Where you'll sleep» carousel), check-in/out times, cancellation policy, pets rule, exact address, surface, or price without dates. Those cells say so — never invented.
- **Centrico 2 Airbnb (ID 1047717781784594152): INACCESSIBLE publicly on 2026-12-13.** Search by ID and by exact title returned no listing page; only a stale Airbnb search-page snippet (crawl 147 days ago, ~4.9★/105, 3rd floor, family/married/non-mixed). Whether the listing is paused/unlisted cannot be determined publicly — **NEEDS ADMIN** (host account check).
- **Booking.com direct pages: INACCESSIBLE via public search on 2026-12-13** (`site:booking.com Centrico Tangier` → no results, same as 2026-12-11 audit). Booking column therefore = **partner mirrors** (Planet of Hotels, gites.fr, bedandbreakfast.eu, LateRooms, hotel-menara, Expedia/Trip snippets) that republish Booking content, each dated. Hotel_ids from management file are mapping IDs only; they do not yield a public URL and were not used to construct one.
- **Prices** recorded only with date + conditions; undated partner averages are labelled as such and are not website prices.
- **Classifications:** VERIFIED = website matches live/platform evidence, no contradiction · PARTIALLY = hedged/one-source/stale/terminology difference · CONFLICT = sources disagree · MISSING = absent on website or platform · NEEDS ADMIN = only management/host account can resolve.

## Top conflicts (lane summary)

1. **Parking (all 8 units):** website «No on-site parking» vs Airbnb «Free parking on premises» (all fetched listings) and Booking partners «free parking on site» — while Bendiban Airbnb descriptions themselves say «no parking directly in front of the building, street parking 2–3 min». Platform amenity flags contradict platform descriptions and the website. Admin must correct the flags (guest-expectation risk).
2. **House rules missing on website (all 8):** Airbnb family / married couples / non-mixed or same-gender friends only (C4 narrower: no friends) is nowhere on centrico.ma. Direct-booking guests are not told the rule that platforms enforce.
3. **Bendiban construction notice extended:** Airbnb live 2026-12-13 shows works **1 Nov–31 Dec, 10:00–18:00** for C5, C13, C16, C17 (2026-12-11 audit said 15 Dec). Website discloses no construction, mosque-next-door, or busy-avenue notes for these units.
4. **Centrico 2 dual identity + inaccessible Airbnb:** Booking individual Idrissia page (70 m², 9.0/17) vs grouped Bendiban «Centrico 2 Hospitality» (45 m² types, 9.0/64) vs management Airbnb ID that does not resolve publicly. Website shows no ratings and hides surface for C2 — correct caution; physical-unit mapping of hotel_id 11236947 / Airbnb 1047717781784594152 needs admin.
5. **Pets:** website «on request (à confirmer)» vs Booking partners «not allowed» (C1, C2-grouped, C3, C4, C5, C13, C17); Airbnb fetched text silent. One policy needed.
6. **Check-in/out detail conflicts:** C5 Booking partner until 00:00, C17 until 23:30, C13 from **15:00** (not 14:00), C2-grouped 14:00–23:30/05:00–12:00 — all vs website 14:00–23:00 / 08:00–12:00. Airbnb times not publicly extracted.
7. **C13 surface + Booking rating:** partner mirror gives 75 m² (website: none) and conflicting ratings 10/10 (7 reviews) vs 8/10 — neither publishable without admin/Extranet confirmation. Website correctly shows no C13 Booking rating.
8. **Balcony/terrace hedging:** C1, C5, C13, C16, C17 (+C2 photo) show balcony/patio on platforms/photos but website has_terrace=false / «à confirmer» (only C4 terrace verified). Website understates a selling feature pending admin confirmation.
9. **Address forms:** website Idrissia «Av Tarik Ibn Ziad N°64» 90000 vs Booking «64 Avenue Tariq Ibn Ziad» 90060; Bendiban «Rue Florencia Lt 74» 90000 vs «4 Florencia Street» 90060. Official form/postal needs admin.
10. **Amenities thin on website + safety:** website shows only building-level Wi-Fi/kitchen/AC chips (C2 none, C16 AC withheld though Airbnb now lists AC live 2026-12-13; C1 AC chip unverified — not in C1 Airbnb fetched list). Airbnb: **no smoke alarm, no CO alarm** on every fetched listing; website silent.
11. **Cancellation:** no platform terms publicly extracted for any lane unit; website «à confirmer» — NEEDS ADMIN for all 8 (direct-booking policy + platform policies).
12. **C16 Booking rating stale:** 9.4/10, count unknown, partner crawl 2026-08-20; website displays it dated 11/12/2026 (check date, not crawl date) — re-verify or drop count-less score. C17 Booking 9.8/10 rests on only 4 reviews.

## Identity map (management file 2026-12-13)

| Unit | Airbnb listing ID | Booking hotel_id | Website property |
|---|---|---|---|
| Centrico 1 | 1030220269655303619 | 11110013 | CENTRICO 1 Idrissia |
| Centrico 2 | 1047717781784594152 | 11236947 | CENTRICO 1 Idrissia |
| Centrico 3 | 821472724532405067 | 9592037 | CENTRICO 1 Idrissia |
| Centrico 4 | 871619374408040223 | 9918367 | CENTRICO 1 Idrissia |
| Centrico 5 | 1303694838290505055 | 13201492 | CENTRICO 2 Bendiban |
| Centrico 13 | 1260911509077691156 | 12898028 | CENTRICO 2 Bendiban |
| Centrico 16 | 1315921820051083140 | 13294618 | CENTRICO 2 Bendiban |
| Centrico 17 | 1313221951507494549 | 13272016 | CENTRICO 2 Bendiban |

Booking hotel_ids are extranet mapping IDs (account 15750609), not public URLs and not iCal links.


## Centrico 1

- **Airbnb:** https://www.airbnb.co.uk/rooms/1030220269655303619
- **Booking (partner mirror; direct page inaccessible 2026-12-13):** https://en.planetofhotels.com/morocco/tangier/centrico-tanger-idrissia-1
- **Website:** https://centrico.ma (unit card + seed/editorial; all values provisional verified=0)

| Field | Website (centrico.ma / seed / editorial) | Airbnb (live fetch 2026-12-13 unless noted) | Booking (partner mirror, dated in cell) | Match? | Classification | Confidence | Note |
|---|---|---|---|---|---|---|---|
| Guests | 5 | 5 | 5 (Deluxe Apartment) | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Bedrooms | 2 | 2 | 2 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Beds + types | 4 (double + twin room + sofa-bed implied by editorial/photo docs; types not in seed) | 4 (types not extracted) | 4 (large double + 2 singles + sofa bed, via gites partner) | Count yes; types partial | PARTIALLY | Medium | Bed types not extracted from Airbnb text fetch |
| Bathrooms | 1 | 1 | 1 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Surface | 70 m² | not shown | 70 m² | Yes (Booking) | VERIFIED | Medium | 70 m² Booking partner + gites mirror; Airbnb silent |
| Floor | 2 | 2 | not shown | Yes (Airbnb) | VERIFIED | High | Booking partner does not show floor |
| Elevator | not stated per-unit (stairs note only for Idrissia floors ≥4) | WITHOUT ELEVATOR ACCESS | not shown | Partial | PARTIALLY | High | Airbnb: no elevator; website mostly silent per unit |
| Amenities | Building-level chips: Wi-Fi, equipped kitchen, AC (qualifier: confirmed per apartment) | City view, kitchen, WiFi 89 Mbps, workspace, free parking on premises, 50" HDTV Netflix/cable, washer, exterior cameras; NO smoke/CO alarm; AC not in fetched list | Terrace/garden view, kitchen, TV streaming, washer, AC (partner text) | Partial — AC unverified for C1 | PARTIALLY | Medium | Website AC chip (building-level, hedged) but C1 Airbnb fetched list has no AC; verify per unit |
| Kitchen | Equipped kitchen (building chip) | Kitchen | Fully equipped kitchen | Yes | VERIFIED | High |  |
| Parking | No on-site parking | «Free parking on premises» | «Parking on site / public on site free» (partner) | No | CONFLICT | High | Website «no on-site» vs platform «free parking on premises/on site» — admin must fix platform listings or website |
| Balcony / terrace | Balcony photographed (editorial); has_terrace=false, shown «à confirmer» | Private balcony (highlight) | Terrace with garden views | Yes in substance | PARTIALLY | High | Airbnb private balcony + Booking terrace + photo; website still «à confirmer» |
| Check-in / check-out | 14:00–23:00 / 08:00–12:00 | not in fetched text | from 14:00 / until 12:00 (partner) | Partial | PARTIALLY | Medium | Airbnb times not in fetched text; Booking partner times differ in detail (see cell) |
| Cancellation | À confirmer by admin | not in fetched text (old search snippet: free cancellation, stale) | not shown | Unknown | NEEDS ADMIN | Low | No platform cancellation terms publicly extracted; website «à confirmer» |
| House rules | Family/married rule NOT published on website | Family / MARRIED COUPLE / non-mixed friends only | No bachelor(ette) parties (partner); family/married rule not shown | Website missing | MISSING | High | Airbnb family/married rule not published on centrico.ma |
| Pets | On request (à confirmer) | not in fetched text | Not allowed (gites/LateRooms partner) | No/unknown | CONFLICT | Medium | Website «on request (à confirmer)» vs Booking partner «not allowed»; Airbnb silent in fetch |
| Address / property | CENTRICO 1 Idrissia, Av Tarik Ibn Ziad N°64, Tanger (postal 90000 in seed) | Tangier only (no street) | 64 Avenue Tariq Ibn Ziad, Tangier 90060 | Building yes; postal/form differs | PARTIALLY | Medium | Website 90000 vs Booking partner 90060 / 4 Florencia vs Rue Florencia Lt 74 |

**Prices (date + conditions only):** Website: 685 MAD/night indicative, price_verified=0, «selon les dates» (live homepage 2026-12-13). Airbnb: No price without dates in fetched page 2026-12-13 («Add dates»); stale snippet 54€/night 7–8 & 8–9 Dec (crawl 12–15d before 2026-12-11) — not current. Booking partner: Avg $51/night, range $51–$71, no stay dates (Planet partner, seen 2026-12-11); gites mirror crawled ~2026-12-11 confirms 9.1/43, 70 m².

**Reviews:**

| Platform | Score | Count | Date / evidence | Source URL |
|---|---|---|---|---|
| Airbnb | 4.97/5 | 98 | 2026-12-13 live fetch (unchanged vs 2026-12-11) | https://www.airbnb.co.uk/rooms/1030220269655303619 |
| Booking.com via Planet of Hotels partner | 9.1/10 | 43 | partner updated 2026-12-10, seen 2026-12-11; gites mirror crawled ~2026-12-11 same 9.1/43 | https://en.planetofhotels.com/morocco/tangier/centrico-tanger-idrissia-1 |


## Centrico 2

- **Airbnb:** INACCESSIBLE 2026-12-13: no public listing page found by ID/title search; only stale Airbnb search-page snippet (crawl 147d ago)
- **Booking (partner mirror; direct page inaccessible 2026-12-13):** https://en.planetofhotels.com/morocco/tangier/centrico-tanger-idrissia-2 (individual) + https://www.bedandbreakfast.eu/fr/a/1L3skhbW5qKe/centrico-2-hospitality-luxury-comfort-in-center (grouped Bendiban)
- **Website:** https://centrico.ma (unit card + seed/editorial; all values provisional verified=0)

| Field | Website (centrico.ma / seed / editorial) | Airbnb (live fetch 2026-12-13 unless noted) | Booking (partner mirror, dated in cell) | Match? | Classification | Confidence | Note |
|---|---|---|---|---|---|---|---|
| Guests | 5 | not verified live 2026-12-13 | Individual: 5; Grouped Bendiban: 5 (2BR) + 3 (1BR) | Booking individual yes; Airbnb unverified | PARTIALLY | Low | No live Airbnb fetch 2026-12-13 |
| Bedrooms | 2 | 2 (stale snippet only) | Individual 2; Grouped 2BR + 1BR types | Partial | PARTIALLY | Low | Stale Airbnb + Booking individual agree 2; grouped page adds 1BR type |
| Beds + types | 4 (types not stated) | 4 (stale, 2026-12-11 audit) | not extracted (grouped: sofa beds per Trip partner) | Partial | PARTIALLY | Low | Stale sources only |
| Bathrooms | 1 | 1 (stale) | 1 | Partial | PARTIALLY | Low | Stale sources only |
| Surface | 70 m² in seed but DISPUTED_SPECS → hidden/«à confirmer» on site | not shown | Individual 70 m² vs Grouped 45 m² (both types) — CONFLICT | No | CONFLICT | High | 70 m² individual vs 45 m² grouped; website correctly hides surface |
| Floor | 3 (editorial) | 3, WITHOUT ELEVATOR (stale snippet, crawl 147d ago, re-seen 2026-12-13) | not shown | Stale only | PARTIALLY | Low | 3rd floor from 147d-old snippet; not live-verified |
| Elevator | not stated per-unit | No elevator (stale snippet) | No lifts (Expedia partner, grouped) | Stale only | PARTIALLY | Low |  |
| Amenities | No amenity chips shown (C2 amenities unconfirmed, gated in code) | unknown — no live listing fetched | Grouped: kitchenette, AC, fireplace, 50" smart TV, espresso (partners) | Website correctly silent | MISSING | Low | No live Airbnb amenities; website withholds chips — honest but incomplete |
| Kitchen | not claimed per-unit (chips withheld) | unknown | Equipped kitchenette (grouped partner) | Unknown per-unit | MISSING | Low | Grouped partner kitchenette cannot be attributed to unit 2 |
| Parking | No on-site parking | unknown | Free self parking on site (partners, grouped) | No | CONFLICT | High | Website «no on-site» vs platform «free parking on premises/on site» — admin must fix platform listings or website |
| Balcony / terrace | Balcony photographed (editorial); has_terrace=false, «à confirmer» | unknown (photos on website show balcony) | 2BR Deluxe with balcony (grouped) | Photo only | PARTIALLY | Medium | Website photos show balcony; no live listing confirmation |
| Check-in / check-out | 14:00–23:00 / 08:00–12:00 | not shown | Individual 14:00/12:00; Grouped 14:00–23:30 / 05:00–12:00 | Partial | PARTIALLY | Medium | Airbnb times not in fetched text; Booking partner times differ in detail (see cell) |
| Cancellation | À confirmer by admin | not shown | not shown | Unknown | NEEDS ADMIN | Low | No platform cancellation terms publicly extracted; website «à confirmer» |
| House rules | Family/married rule NOT published | Family / married couple / non-mixed friends (stale snippet) | No hen/stag parties, min age 18 (grouped partner) | Website missing; stale Airbnb rule | MISSING | Medium |  |
| Pets | On request (à confirmer) | not shown | Not allowed (grouped partners) | No/unknown | CONFLICT | Medium | Website «on request (à confirmer)» vs Booking partner «not allowed»; Airbnb silent in fetch |
| Address / property | CENTRICO 1 Idrissia, Av Tarik Ibn Ziad N°64, Tanger 90000 (seed) | Tangier (stale); Idrissia address from non-Airbnb sources only | Individual: 64 Av. Tariq Ibn Ziad (Idrissia) vs Grouped: Rue Florencia Lt 74, 90000 / 4 Florencia St, 90060 (Bendiban) — DUAL IDENTITY | No — dual identity | NEEDS ADMIN | High | Idrissia individual page vs Bendiban grouped page both named Centrico 2; hotel_id 11236947 mapping must be confirmed by admin — which physical unit? |

**Prices (date + conditions only):** Website: 629 MAD/night indicative, price_verified=0 (live homepage 2026-12-13). Airbnb: No live price obtainable 2026-12-13 (listing not publicly fetched). Booking partner: Individual avg $56, range $56–$82 (partner, 2026-12-11, no dates); Grouped from $52 (2026-12-11) / $51–$63 total 23–24 Nov (Travelocity snippet, crawl 25d ago) / €55 incl. taxes 27–28 Nov (Expedia snippet) — grouped ≠ unit 2 price.

**Reviews:**

| Platform | Score | Count | Date / evidence | Source URL |
|---|---|---|---|---|
| Airbnb | ~4.9/5 | 105 (stale snippet crawl 147d ago; 101–107 in 2026-12-11 audit) | NOT live-verified 2026-12-13; website correctly shows no Airbnb rating for C2 | stale snippet only, no listing URL |
| Booking.com via partners — individual Idrissia | 9.0/10 | 17 | 2026-12-11 partner audit; Planet nearby table re-seen 2026-12-13 (crawl 3d ago) still 9.0/17; website shows NO Booking rating for C2 | https://en.planetofhotels.com/morocco/tangier/centrico-tanger-idrissia-2 |
| Booking.com via partners — grouped Bendiban (NOT unit 2 alone) | 9.0/10 | 64 | 2026-12-11; other partners 9.2/24, 9.3/49, 9.4/43 (different crawls) — do not attribute to C2 | https://www.bedandbreakfast.eu/fr/a/1L3skhbW5qKe/centrico-2-hospitality-luxury-comfort-in-center |


## Centrico 3

- **Airbnb:** https://www.airbnb.co.in/rooms/821472724532405067
- **Booking (partner mirror; direct page inaccessible 2026-12-13):** https://en.planetofhotels.com/morocco/tangier/casa-2-mares
- **Website:** https://centrico.ma (unit card + seed/editorial; all values provisional verified=0)

| Field | Website (centrico.ma / seed / editorial) | Airbnb (live fetch 2026-12-13 unless noted) | Booking (partner mirror, dated in cell) | Match? | Classification | Confidence | Note |
|---|---|---|---|---|---|---|---|
| Guests | 5 | 5 | 5 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Bedrooms | 2 | 2 | 2 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Beds + types | 4 (types not stated) | 4 (types not extracted) | 4 (partner audit) | Count yes; types partial | PARTIALLY | Medium | Bed types not extracted from Airbnb text fetch |
| Bathrooms | 1 | 1 | 1 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Surface | 70 m² | not shown | 70 m² | Yes (Booking) | VERIFIED | Medium |  |
| Floor | 4 | 4 | not shown (reviews: stairs, no elevator) | Yes (Airbnb) | VERIFIED | High | Booking partner does not show floor |
| Elevator | «Stairs, no lift reported» (editorial) | WITHOUT ELEVATOR | not shown in description; review complaints | Partial | PARTIALLY | High | Airbnb: no elevator; website mostly silent per unit |
| Amenities | Building chips: Wi-Fi, equipped kitchen, AC | City view, kitchen, WiFi 50 Mbps, workspace, free parking on premises, 50" HDTV Netflix, washer, central AC, luggage drop-off, cameras; no smoke/CO alarm | Free parking advertised (partner) | Partial | PARTIALLY | Medium | Website shows only building-level chips (Wi-Fi/kitchen/AC); Airbnb lists far more per unit; no smoke/CO alarm on Airbnb, website silent |
| Kitchen | Equipped kitchen (building chip) | Kitchen | Kitchen (partner) | Yes | VERIFIED | High |  |
| Parking | No on-site parking | «Free parking on premises» + host note «on-site parking available» | Free parking (partner) vs review complaints street parking not guaranteed | No | CONFLICT | High | Website «no on-site» vs platform «free parking on premises/on site» — admin must fix platform listings or website |
| Balcony / terrace | None claimed; has_terrace=false; no balcony photo | not listed | not shown | Consistent absence | PARTIALLY | Medium | No balcony claimed anywhere; absence not proof — admin confirm |
| Check-in / check-out | 14:00–23:00 / 08:00–12:00 | not in fetched text | 14:00 / 12:00 (partner) | Partial | PARTIALLY | Medium | Airbnb times not in fetched text; Booking partner times differ in detail (see cell) |
| Cancellation | À confirmer | not in fetched text | not shown | Unknown | NEEDS ADMIN | Low | No platform cancellation terms publicly extracted; website «à confirmer» |
| House rules | Family/married rule NOT published | FAMILY / MARRIED COUPLES / non-mixed friends only | not shown; review complaints: street noise, entrance via clothing shop — undisclosed | Website missing | MISSING | High | Airbnb family/married rule not published on centrico.ma |
| Pets | On request (à confirmer) | not in fetched text | Not allowed (partner sources) | No/unknown | CONFLICT | Medium | Website «on request (à confirmer)» vs Booking partner «not allowed»; Airbnb silent in fetch |
| Address / property | CENTRICO 1 Idrissia, Av Tarik Ibn Ziad N°64, Tanger 90000 | Tangier only | Av. Tariq Ibn Ziad N°64 3, 90060 | Building yes; postal/form differs | PARTIALLY | Medium | Website 90000 vs Booking partner 90060 / 4 Florencia vs Rue Florencia Lt 74 |

**Prices (date + conditions only):** Website: No price — «Selon les dates» (live 2026-12-13). Airbnb: No price without dates 2026-12-13. Booking partner: Avg $59/night, no dates (Planet partner 2026-12-11; nearby table crawl 3d ago re-seen 2026-12-13 still $59).

**Reviews:**

| Platform | Score | Count | Date / evidence | Source URL |
|---|---|---|---|---|
| Airbnb | 4.94/5 | 109 | 2026-12-13 live (unchanged) | https://www.airbnb.co.in/rooms/821472724532405067 |
| Booking.com via Planet partner | 8.8/10 | 68 | partner updated 2026-12-10/01, re-seen 2026-12-13; down from 9.3 in older sources | https://en.planetofhotels.com/morocco/tangier/casa-2-mares |


## Centrico 4

- **Airbnb:** https://www.airbnb.co.uk/rooms/871619374408040223
- **Booking (partner mirror; direct page inaccessible 2026-12-13):** https://en.planetofhotels.com/morocco/tangier/casa-dos-mares-2
- **Website:** https://centrico.ma (unit card + seed/editorial; all values provisional verified=0)

| Field | Website (centrico.ma / seed / editorial) | Airbnb (live fetch 2026-12-13 unless noted) | Booking (partner mirror, dated in cell) | Match? | Classification | Confidence | Note |
|---|---|---|---|---|---|---|---|
| Guests | 5 | 5 | 5 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Bedrooms | 2 | 2 | 2 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Beds + types | 4 (types not stated) | 4 (types not extracted) | 4 (partner audit) | Count yes; types partial | PARTIALLY | Medium | Bed types not extracted from Airbnb text fetch |
| Bathrooms | 1 | 1 | 1 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Surface | 70 m² | not shown | 70 m² | Yes (Booking) | VERIFIED | Medium |  |
| Floor | 5 | 5 | not shown | Yes (Airbnb) | VERIFIED | High | Booking partner does not show floor |
| Elevator | not stated per-unit in editorial (stairs note floors ≥4 Idrissia in good-to-know) | WITHOUT ELEVATOR | not shown | Partial | PARTIALLY | High | Airbnb: no elevator; website mostly silent per unit |
| Amenities | Building chips: Wi-Fi, equipped kitchen, AC + Terrasse | City view, kitchen, WiFi 87 Mbps, workspace, free parking on premises, 50" HDTV Netflix, washer, cameras; highlight mentions central AC + Nespresso (AC not in fetched offers list); no smoke/CO alarm | Terrace, sun deck, outdoor furniture, AC, heating, safe, 24h front desk, free parking on site (Planet partner, crawl 3d ago) | Partial | PARTIALLY | Medium | Website shows only building-level chips (Wi-Fi/kitchen/AC); Airbnb lists far more per unit; no smoke/CO alarm on Airbnb, website silent |
| Kitchen | Equipped kitchen (building chip) | Kitchen (+ Nespresso per highlight) | Kitchen (partner) | Yes | VERIFIED | High |  |
| Parking | No on-site parking | «Free parking on premises» | Free parking, parking on site (partner) | No | CONFLICT | High | Website «no on-site» vs platform «free parking on premises/on site» — admin must fix platform listings or website |
| Balcony / terrace | Terrace — has_terrace=true, «long terrace» editorial | Private balcony (highlight) — website calls it terrace | Terrace + sun deck (partner) | Yes | VERIFIED | High | Terrace (website+Booking) / private balcony (Airbnb) — same feature, name differs |
| Check-in / check-out | 14:00–23:00 / 08:00–12:00 | not in fetched text | 14:00 / 12:00 (partner audit 2026-12-11) | Partial | PARTIALLY | Medium | Airbnb times not in fetched text; Booking partner times differ in detail (see cell) |
| Cancellation | À confirmer | not in fetched text | not shown | Unknown | NEEDS ADMIN | Low | No platform cancellation terms publicly extracted; website «à confirmer» |
| House rules | Family/married rule NOT published | FAMILY / MARRIED COUPLES only (narrower — no «friends») | No bachelor(ette) parties (partner) | Website missing; Airbnb narrower | MISSING | High | C4 Airbnb: family/married ONLY (no friends) — differs from other units |
| Pets | On request (à confirmer) | not in fetched text | Not allowed (older partner sources) | No/unknown | CONFLICT | Medium | Website «on request (à confirmer)» vs Booking partner «not allowed»; Airbnb silent in fetch |
| Address / property | CENTRICO 1 Idrissia, Av Tarik Ibn Ziad N°64, Tanger 90000 | Tangier only | 64 Avenue Tariq Ibn Ziad, Tangier (90060 in partner audit) | Building yes; postal/form differs | PARTIALLY | Medium | Website 90000 vs Booking partner 90060 / 4 Florencia vs Rue Florencia Lt 74 |

**Prices (date + conditions only):** Website: 679 MAD/night indicative, price_verified=0 (live 2026-12-13). Airbnb: No price without dates 2026-12-13. Booking partner: Avg $65/night, range $65–$87, no dates (Planet 2026-12-11; crawl 3d ago re-seen 2026-12-13 still $65).

**Reviews:**

| Platform | Score | Count | Date / evidence | Source URL |
|---|---|---|---|---|
| Airbnb | 4.93/5 | 106 | 2026-12-13 live (unchanged) | https://www.airbnb.co.uk/rooms/871619374408040223 |
| Booking.com via Planet partner | 9.5/10 | 44 | partner crawl 3d ago re-seen 2026-12-13, 9.5/44 | https://en.planetofhotels.com/morocco/tangier/casa-dos-mares-2 |


## Centrico 5

- **Airbnb:** https://www.airbnb.com/rooms/1303694838290505055
- **Booking (partner mirror; direct page inaccessible 2026-12-13):** https://www.gites.fr/gites_centrico-5-confort--luxe-au-centre_tanger_h9099743_en.htm
- **Website:** https://centrico.ma (unit card + seed/editorial; all values provisional verified=0)

| Field | Website (centrico.ma / seed / editorial) | Airbnb (live fetch 2026-12-13 unless noted) | Booking (partner mirror, dated in cell) | Match? | Classification | Confidence | Note |
|---|---|---|---|---|---|---|---|
| Guests | 3 | 3 | 3 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Bedrooms | 1 | 1 | 1 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Beds + types | 2 (types not stated) | 2 (types not extracted) | 2 | Count yes; types partial | PARTIALLY | Medium | Bed types not extracted from Airbnb text fetch |
| Bathrooms | 1 | 1 | 1 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Surface | 50 m² | not shown | 50 m² | Yes (Booking) | VERIFIED | Medium | 50 m² |
| Floor | 2 | 2 (older version: 1) | not shown | Yes (Airbnb) | VERIFIED | High | Booking partner does not show floor |
| Elevator | not stated per-unit | WITHOUT ELEVATOR ACCESS | not shown | Partial | PARTIALLY | High | Airbnb: no elevator; website mostly silent per unit |
| Amenities | Building chips: Wi-Fi, equipped kitchen, AC (terrace chip filtered out, has_terrace=false) | Kitchen, WiFi 74 Mbps, workspace, free parking on premises, TV, washer, AC, patio/balcony, luggage drop-off, cameras; no smoke/CO alarm; Nespresso + outdoor dining (highlight) | Children welcome, extra bed on request (gites partner) | Partial | PARTIALLY | Medium | Website shows only building-level chips (Wi-Fi/kitchen/AC); Airbnb lists far more per unit; no smoke/CO alarm on Airbnb, website silent |
| Kitchen | Equipped kitchen; editorial: kettle + coffee machine photographed | Kitchen | Kitchen (partner) | Yes | VERIFIED | High |  |
| Parking | No on-site parking | CONTRADICTION inside listing: «Free parking on premises» vs «no parking directly in front of the building; free overnight street parking 2–3 min walk» | advertised in partner audit (see general conflict) | No | CONFLICT | High | Website «no on-site» vs platform «free parking on premises/on site» — admin must fix platform listings or website |
| Balcony / terrace | Yellow patio photographed (editorial); has_terrace=false, «à confirmer» | Patio or balcony listed | not extracted | Terminology/status differs | PARTIALLY | Medium | Website hedges «à confirmer» (has_terrace=false) while platforms/photos show balcony/terrace |
| Check-in / check-out | 14:00–23:00 / 08:00–12:00 | not in fetched text | 14:00–00:00 / until 12:00 (gites partner) — differs from website 23:00 | No (end time) | CONFLICT | Medium | Booking partner check-in until 00:00 vs website 23:00 |
| Cancellation | À confirmer | not in fetched text | not shown | Unknown | NEEDS ADMIN | Low | No platform cancellation terms publicly extracted; website «à confirmer» |
| House rules | Family/married rule NOT published; construction/mosque/busy avenue NOT on website | Families / MARRIED COUPLES / same-gender friends; mosque next door; busy avenue; CONSTRUCTION 1 Nov–31 Dec, 10:00–18:00 (live 2026-12-13; was 15 Dec in 2026-12-11 audit) | not shown | Website missing + construction | MISSING | High | Construction now to 31 Dec (live Airbnb), mosque, busy avenue undisclosed on website |
| Pets | On request (à confirmer) | not in fetched text | Not allowed (partner) | No/unknown | CONFLICT | Medium | Website «on request (à confirmer)» vs Booking partner «not allowed»; Airbnb silent in fetch |
| Address / property | CENTRICO 2 Bendiban, Rue Florencia Lt 74, Tanger 90000 | Tangier only (Bendiban pattern: mosque/busy avenue) | 4 Florencia Street, 90060 (Bendiban) | Building yes; postal/form differs | PARTIALLY | Medium | Website 90000 vs Booking partner 90060 / 4 Florencia vs Rue Florencia Lt 74 |

**Prices (date + conditions only):** Website: No price — «Selon les dates». Airbnb: No price without dates 2026-12-13. Booking partner: From $65, no dates (Planet nearby, 2026-12-11).

**Reviews:**

| Platform | Score | Count | Date / evidence | Source URL |
|---|---|---|---|---|
| Airbnb | 4.94/5 | 16 | 2026-12-13 live (unchanged), Guest favourite | https://www.airbnb.com/rooms/1303694838290505055 |
| Booking.com via partners | 9.2/10 | 24 | 2026-12-11 partner audit (older sources diverge: 10/18, 8.8) | https://www.gites.fr/gites_centrico-5-confort--luxe-au-centre_tanger_h9099743_en.htm |


## Centrico 13

- **Airbnb:** https://www.airbnb.com/rooms/1260911509077691156
- **Booking (partner mirror; direct page inaccessible 2026-12-13):** https://www.laterooms.com/hotel/tangier/centrico-8-tanger-bendiban/ (partner mirror, ex-slug 8; crawl 1d ago re-seen 2026-12-13) + https://bookables.ai/hotels/centrico-13-confort-and-luxe-au-centre-tangier-lp65767db9
- **Website:** https://centrico.ma (unit card + seed/editorial; all values provisional verified=0)

| Field | Website (centrico.ma / seed / editorial) | Airbnb (live fetch 2026-12-13 unless noted) | Booking (partner mirror, dated in cell) | Match? | Classification | Confidence | Note |
|---|---|---|---|---|---|---|---|
| Guests | 5 | 5 | 5 (gites partner snippet) | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Bedrooms | 2 | 2 | 2 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Beds + types | 3 (twin bedroom photographed, editorial; full types not stated) | 3 (types not extracted) | not extracted | Count yes; types partial | PARTIALLY | Medium | Bed types not extracted from Airbnb text fetch |
| Bathrooms | 1 | 1 | 1 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Surface | not published (size_m2=null, «à confirmer») | not shown | 75 m² (gites partner snippet, crawl 2d ago) — website publishes none | Website missing | MISSING | Medium | Booking partner (gites) 75 m², 5p/2BR/1BA — candidate value, needs admin confirmation before publishing |
| Floor | 2 | 2 | not shown | Yes (Airbnb) | VERIFIED | High | Booking partner does not show floor |
| Elevator | «2nd floor without lift» (editorial) | WITHOUT ELEVATOR ACCESS | not shown | Partial | PARTIALLY | High | Airbnb: no elevator; website mostly silent per unit |
| Amenities | Building chips: Wi-Fi, equipped kitchen, AC | Kitchen, WiFi 88 Mbps, workspace, free parking on premises, TV, washer, AC, cameras; highlight: private balcony, outdoor seating, double oven, Nespresso; no smoke/CO alarm | Terrace with garden views, fully equipped kitchen (bookables partner); terrace + free WiFi (hotel-menara partner, old crawl) | Partial | PARTIALLY | Medium | Website shows only building-level chips (Wi-Fi/kitchen/AC); Airbnb lists far more per unit; no smoke/CO alarm on Airbnb, website silent |
| Kitchen | Equipped kitchen; editorial open-plan | Kitchen (double oven per highlight) | Fully equipped kitchen (partner) | Yes | VERIFIED | High |  |
| Parking | No on-site parking | «Free parking on premises» vs «no parking directly in front; free overnight street parking 2–3 min» | not extracted | No | CONFLICT | High | Website «no on-site» vs platform «free parking on premises/on site» — admin must fix platform listings or website |
| Balcony / terrace | Private balcony listed on Airbnb; website has_terrace=false, BALCONY_TO_CONFIRM «à confirmer» | Private balcony (highlight) | Terrace (partner) | Yes in substance | PARTIALLY | High | Airbnb private balcony + Booking terrace; website «à confirmer» |
| Check-in / check-out | 14:00–23:00 / 08:00–12:00 | not in fetched text | 15:00–23:00 / until 12:00 (LateRooms partner, crawl 1d ago) — CONFLICTS website 14:00 start | No (start time) | CONFLICT | Medium | Booking partner 15:00–23:00 vs website 14:00–23:00 |
| Cancellation | À confirmer | not in fetched text | not shown | Unknown | NEEDS ADMIN | Low | No platform cancellation terms publicly extracted; website «à confirmer» |
| House rules | Family/married rule NOT published; construction/mosque NOT on website | Families / MARRIED COUPLES / same-gender friends; mosque next door; busy avenue; CONSTRUCTION 1 Nov–31 Dec 10:00–18:00 (live 2026-12-13) | No bachelor(ette) parties (partner) | Website missing + construction | MISSING | High | Construction to 31 Dec, mosque, busy avenue undisclosed |
| Pets | On request (à confirmer) | not in fetched text | Not allowed (LateRooms partner) | No/unknown | CONFLICT | Medium | Website «on request (à confirmer)» vs Booking partner «not allowed»; Airbnb silent in fetch |
| Address / property | CENTRICO 2 Bendiban, Rue Florencia Lt 74, Tanger 90000 (Bendiban confirmed on Airbnb page) | «In Bendiban… Bendiban district, Florencia Street» (host note) — building confirmed, no number/postal | 4 Florencia Street, Tangier 90060 (partner) | Building yes; postal/form differs | PARTIALLY | Medium | Website 90000 vs Booking partner 90060 / 4 Florencia vs Rue Florencia Lt 74 |

**Prices (date + conditions only):** Website: No price — «Selon les dates». Airbnb: No price without dates 2026-12-13. Booking partner: No dated price extracted 2026-12-13 (partner snippets without stay dates/conditions — not recorded as price).

**Reviews:**

| Platform | Score | Count | Date / evidence | Source URL |
|---|---|---|---|---|
| Airbnb | 4.87/5 | 38 | 2026-12-13 live (unchanged vs 2026-12-13 seed snapshot) | https://www.airbnb.com/rooms/1260911509077691156 |
| Booking.com via partners | 10/10 (bookables, crawl 1d ago) vs 8/10 (gites snippet) — CONFLICTING partner mirrors | 7 (bookables) / count not shown (gites) | 2026-12-13 search; website correctly shows NO Booking rating for C13 — do not publish until admin/Extranet confirms | https://bookables.ai/hotels/centrico-13-confort-and-luxe-au-centre-tangier-lp65767db9 |


## Centrico 16

- **Airbnb:** https://www.airbnb.com/rooms/1315921820051083140
- **Booking (partner mirror; direct page inaccessible 2026-12-13):** https://hotel-menara.com/accommodation/tanger2/centrico-16-tanger-bendiban/562265 (partner, crawl 2026-08-20 — oldest evidence)
- **Website:** https://centrico.ma (unit card + seed/editorial; all values provisional verified=0)

| Field | Website (centrico.ma / seed / editorial) | Airbnb (live fetch 2026-12-13 unless noted) | Booking (partner mirror, dated in cell) | Match? | Classification | Confidence | Note |
|---|---|---|---|---|---|---|---|
| Guests | 3 | 3 | 3 (partner audit) | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Bedrooms | 1 | 1 | 1 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Beds + types | 2 (types not stated) | 2 (types not extracted) | 2 | Count yes; types partial | PARTIALLY | Medium | Bed types not extracted from Airbnb text fetch |
| Bathrooms | 1 | 1 | 1 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Surface | not published (null) | not shown | not shown | Missing everywhere | MISSING | Low | No surface on website, Airbnb, or Booking partner |
| Floor | 2 | 2 (older version: 3) | not shown | Yes (Airbnb) | VERIFIED | High | Booking partner does not show floor |
| Elevator | not stated per-unit | WITHOUT ELEVATOR ACCESS | not shown | Partial | PARTIALLY | High | Airbnb: no elevator; website mostly silent per unit |
| Amenities | Building chips Wi-Fi + equipped kitchen; AC chip WITHHELD for C16 in code (was unconfirmed 2026-12-12) | Kitchen, WiFi 86 Mbps, workspace, free parking on premises, TV, washer, dryer, AC NOW LISTED live 2026-12-13, patio/balcony, cameras; no smoke/CO alarm; oven + Nespresso (highlight) | Sun terrace (partner) | Website now understates | PARTIALLY | High | AC now listed on Airbnb live 2026-12-13 but website still withholds C16 AC chip — update candidate, admin confirm |
| Kitchen | Equipped kitchen (building chip) | Kitchen | not extracted | Yes | VERIFIED | High |  |
| Parking | No on-site parking | «Free parking on premises» vs «no parking directly in front; street parking 2–3 min» | not extracted | No | CONFLICT | High | Website «no on-site» vs platform «free parking on premises/on site» — admin must fix platform listings or website |
| Balcony / terrace | Balcony photographed (editorial); has_terrace=false, «à confirmer» | Patio or balcony listed | Sun terrace (partner) | Terminology/status differs | PARTIALLY | Medium | Website hedges «à confirmer» (has_terrace=false) while platforms/photos show balcony/terrace |
| Check-in / check-out | 14:00–23:00 / 08:00–12:00 | not in fetched text | 14:00 / 12:00 (partner, Aug 2026 crawl) | Partial | PARTIALLY | Medium | Airbnb times not in fetched text; Booking partner times differ in detail (see cell) |
| Cancellation | À confirmer | not in fetched text | not shown | Unknown | NEEDS ADMIN | Low | No platform cancellation terms publicly extracted; website «à confirmer» |
| House rules | Family/married rule NOT published; construction/mosque NOT on website | Families / MARRIED COUPLES / same-gender friends; mosque; busy avenue; CONSTRUCTION 1 Nov–31 Dec 10:00–18:00 (live; was 15 Dec) | not shown | Website missing + construction | MISSING | High | Construction to 31 Dec, mosque, busy avenue undisclosed |
| Pets | On request (à confirmer) | not in fetched text | not extracted for C16 partner page | Unknown | PARTIALLY | Low | No C16-specific platform pets rule extracted; lane-wide Booking pattern is «not allowed» — confirm for C16 |
| Address / property | CENTRICO 2 Bendiban, Rue Florencia Lt 74, Tanger 90000 | Tangier only | 4 Florencia Street, 90060 | Building yes; postal/form differs | PARTIALLY | Medium | Website 90000 vs Booking partner 90060 / 4 Florencia vs Rue Florencia Lt 74 |

**Prices (date + conditions only):** Website: No price — «Selon les dates». Airbnb: No price without dates 2026-12-13. Booking partner: No price extracted (partner page Aug 2026 crawl, no dated price).

**Reviews:**

| Platform | Score | Count | Date / evidence | Source URL |
|---|---|---|---|---|
| Airbnb | 4.94/5 | 17 | 2026-12-13 live (unchanged) | https://www.airbnb.com/rooms/1315921820051083140 |
| Booking.com via hotel-menara partner | 9.4/10 | count not shown | crawl 2026-08-20 — STALE, oldest in lane; website shows 9.4 with «relevé 11/12/2026» and no count | https://hotel-menara.com/accommodation/tanger2/centrico-16-tanger-bendiban/562265 |


## Centrico 17

- **Airbnb:** https://www.airbnb.com.sg/rooms/1313221951507494549
- **Booking (partner mirror; direct page inaccessible 2026-12-13):** https://www.laterooms.com/hotel/tangier/centrico-12-tanger-bendiban/ (ex-slug 12) + https://www.bedandbreakfast.eu/en/a/JblZjYQvGKPX/centrico-17-confort-luxe-au-centre
- **Website:** https://centrico.ma (unit card + seed/editorial; all values provisional verified=0)

| Field | Website (centrico.ma / seed / editorial) | Airbnb (live fetch 2026-12-13 unless noted) | Booking (partner mirror, dated in cell) | Match? | Classification | Confidence | Note |
|---|---|---|---|---|---|---|---|
| Guests | 5 | 5 | 5 (partner audit) | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Bedrooms | 2 | 2 | 2 (+ extra room per partner) | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Beds + types | 4 (twin bedroom editorial; full types not stated) | 4 (types not extracted) | 4 (partner audit) | Count yes; types partial | PARTIALLY | Medium | Bed types not extracted from Airbnb text fetch |
| Bathrooms | 1 | 1 | 1 | Yes | VERIFIED | High | Website = Airbnb live 2026-12-13 = Booking partner |
| Surface | 65 m² | not shown | 65 m² | Yes (Booking) | VERIFIED | Medium | 65 m² |
| Floor | 2 | 2 | not shown | Yes (Airbnb) | VERIFIED | High | Booking partner does not show floor |
| Elevator | not stated per-unit | SANS ASCENSEUR / without elevator | not shown | Partial | PARTIALLY | High | Airbnb: no elevator; website mostly silent per unit |
| Amenities | Building chips: Wi-Fi, equipped kitchen, AC | Kitchen, WiFi 82 Mbps, workspace, free parking on premises, 50" HDTV Netflix/cable, washer, AC, patio/balcony, luggage drop-off, cameras; no smoke/CO alarm; oven + Nespresso (highlight) | Private terrace, city view (partner) | Partial | PARTIALLY | Medium | Website shows only building-level chips (Wi-Fi/kitchen/AC); Airbnb lists far more per unit; no smoke/CO alarm on Airbnb, website silent |
| Kitchen | Equipped kitchen (building chip) | Kitchen | Kitchen (partner) | Yes | VERIFIED | High |  |
| Parking | No on-site parking | «Free parking on premises» vs «no parking directly in front; free overnight street parking 2–3 min» | not extracted | No | CONFLICT | High | Website «no on-site» vs platform «free parking on premises/on site» — admin must fix platform listings or website |
| Balcony / terrace | Balcony photographed at sunset (editorial); has_terrace=false, «à confirmer» | Patio or balcony listed | Private terrace (partner) | Terminology/status differs | PARTIALLY | Medium | Website hedges «à confirmer» (has_terrace=false) while platforms/photos show balcony/terrace |
| Check-in / check-out | 14:00–23:00 / 08:00–12:00 | not in fetched text | 14:00–23:30 / until 12:00 (bedandbreakfast partner) — end differs from website 23:00 | No (end time) | CONFLICT | Medium | Booking partner until 23:30 vs website 23:00 |
| Cancellation | À confirmer | not in fetched text | not shown; instant booking, cash, no deposit (partner) | Unknown | NEEDS ADMIN | Low | No platform cancellation terms publicly extracted; website «à confirmer» |
| House rules | Family/married rule NOT published; construction/mosque NOT on website | Family / MARRIED COUPLE / non-mixed friends; mosque next door; busy avenue; CONSTRUCTION 1 Nov–31 Dec 10:00–18:00 (live; was 15 Dec) | not shown | Website missing + construction | MISSING | High | Construction to 31 Dec, mosque, busy avenue undisclosed |
| Pets | On request (à confirmer) | not in fetched text | Not allowed (partner) | No/unknown | CONFLICT | Medium | Website «on request (à confirmer)» vs Booking partner «not allowed»; Airbnb silent in fetch |
| Address / property | CENTRICO 2 Bendiban, Rue Florencia Lt 74, Tanger 90000 | Tangier only | 4 Florencia Street, 90060 (ex-12 slug — renumbering 12→17 on Booking, Airbnb has separate 12 and 17) | Building yes; renumbering risk | PARTIALLY | Medium | Booking ex-12 slug now titled 17; Airbnb 12 and 17 separate — confirm hotel_id 13272016 = Airbnb 1313221951507494549 physical unit before iCal |

**Prices (date + conditions only):** Website: No price — «Selon les dates». Airbnb: No price without dates 2026-12-13. Booking partner: No dated price extracted 2026-12-11/13 partner audits.

**Reviews:**

| Platform | Score | Count | Date / evidence | Source URL |
|---|---|---|---|---|
| Airbnb | 4.8/5 | 25 | 2026-12-13 live (unchanged) | https://www.airbnb.com.sg/rooms/1313221951507494549 |
| Booking.com via partners | 9.8/10 | 4 | 2026-12-11 partner audit (LateRooms score, bedandbreakfast count) — very small sample | https://www.bedandbreakfast.eu/en/a/JblZjYQvGKPX/centrico-17-confort-luxe-au-centre |


## What could not be verified publicly (2026-12-13)

- Booking.com direct pages, live prices with dates/taxes, cancellation per rate, and whether each hotel_id page is open for booking — needs Extranet/admin.
- Airbnb bed types, check-in/out, cancellation, pets, min-stay, fees, calendar — needs host account or dated booking flow (not attempted; audit only, no booking actions).
- Centrico 2 Airbnb listing status (paused vs unlisted vs wrong ID) — host account only.
- Physical-unit confirmation for every Airbnb ID ↔ Booking hotel_id pair (esp. C2 dual identity, C17 ex-12 renumbering) — management unit map required before any iCal sync.
- Official surfaces for C13 (partner 75 m² candidate) and C16 (none anywhere), official postal codes, parking/pets/cancellation policy, smoke/CO alarm installation.


*Audit only. No website, seed, editorial, Airbnb, or Booking data was modified.*

