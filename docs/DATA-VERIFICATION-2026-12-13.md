# CENTRICO — Airbnb & Booking.com Data Verification Audit (2026-12-13)

**Audit only — no website data, prices or policies were modified.**
Full per-unit × per-field tables (website vs Airbnb vs Booking, match, source URL,
confidence, classification VERIFIED / PARTIALLY VERIFIED / CONFLICT / MISSING /
NEEDS ADMIN CONFIRMATION):
- Priority units 12/14/15 + 6–11: `data-verification-lane-a.md`
- Units 1–5, 13, 16, 17: `data-verification-lane-b.md`
- Website baseline inventory all 17: `data-verification-lane-c.md`

## Method & access honesty (2026-12-13)
- Identity anchored on management-file IDs (Airbnb listing IDs C1–C17, Booking
  hotel_ids, C7/C12 = NONE), verified by multiple details; never name alone.
- Airbnb: 16/17 listings fetched live by ID 2026-12-13 22:48 UTC. **C2 Airbnb
  publicly inaccessible** (paused vs wrong ID = NEEDS ADMIN).
- Booking.com direct pages inaccessible via public search on 2026-12-13; Booking
  column uses dated partner syndication mirrors, labelled as such. No URL invented
  from hotel_ids. No prices reported (none publicly dated/conditioned).
- Bed **types** MISSING for all units (Airbnb "Where you'll sleep" not extractable).

## 17-unit summary
| Unit | Property | Core specs | Airbnb rating (live 13/12) | Key status |
|---|---|---|---|---|
| C1 | Idrissia | 5g/2BR/4bd/70m² VERIFIED | 4.97/98 | Parking/pets conflict |
| C2 | Idrissia | 5g/2BR; surface hidden | inaccessible | Dual Booking identity NEEDS ADMIN |
| C3 | Idrissia | 5g/2BR/70m² VERIFIED | 4.94/109 | Parking/pets conflict |
| C4 | Idrissia | 5g/2BR/70m², terrace VERIFIED | 4.93/106 | Narrower house rule on Airbnb |
| C5 | Bendiban | 3g/1BR/50m² | 4.94/16 | Construction notice extended; no bathroom photo |
| C6 | Bendiban prov. | 5g/2BR; partner 70m² | 4.96/46 | Check-in 15:00 vs site 14:00 |
| C7 | Bendiban prov. | 3g/1BR, no Booking | 5.0/4 | Assignment PARTIALLY |
| C8 | Bendiban prov. | 3g/1BR (partner 1 vs 2BR) | 4.8/5 | Bedroom CONFLICT partner-vs-partner |
| C9 | Bendiban | 3g/1BR | 4.8/15 | No public Booking page despite hotel_id |
| C10 | Bendiban prov. | 5g/2BR site/Airbnb vs 1BR partner | 4.92/12 | Bedroom CONFLICT |
| C11 | Bendiban prov. | 3g/1BR | 4.8/5 | Postal 90000 vs 90060 |
| C12 | Bendiban | Airbnb 1BR/1bd vs old Booking 2BR/3bd | 4.94/51 | CONFLICT, no Booking per management |
| C13 | Bendiban conf. | 5g/2BR; partner 75m² | 4.87/38 | Booking ratings conflict, check-in 15:00 |
| C14 | Bendiban | beds Airbnb 2 vs partner 3 | 4.93/30 | Beds/pets CONFLICT |
| C15 | Bendiban | beds Airbnb 3 vs partner 2 | 4.82/22 | Check-out 00:00 partner error |
| C16 | Bendiban | 3g/1BR | 4.94/17 | AC live on Airbnb, withheld on site |
| C17 | Bendiban | 5g/2BR/65m² | 4.8/25 | Booking 9.8 on only 4 reviews |

All website Airbnb scores/counts match live Airbnb exactly. Ratings never
cross-labelled; C15 Booking 9.7 count-less, C16 9.4 count-less (stale crawl),
C17 9.8/4 — flagged small-sample/stale.

## Top conflicts (all units unless noted)
1. **Parking:** site «no on-site parking» vs Airbnb «Free parking on premises» +
   Booking «free parking on site»; Bendiban Airbnb descriptions contradict their
   own flag (street 2–3 min).
2. **House rules absent from centrico.ma:** Airbnb family/married/non-mixed-or-
   same-gender only (C4: no friends).
3. **Bendiban construction extended on Airbnb: 1 Nov–31 Dec 10:00–18:00**
   (C5/C13/C16/C17; was 15 Dec) — website discloses none.
4. **Pets:** site «on request» vs Booking partners «not allowed» (C14 partner
   says allowed).
5. **Check-in/out:** site 14:00–23:00 / 08:00–12:00 vs partner 15:00 starts
   (C6/C13), C5 until 00:00, C17 until 23:30, C15 check-out 00:00 error.
6. **Address/postal:** Rue Florencia Lt 74 / 90000 (site) vs 4 Florencia St /
   90060 (partners).
7. **Assignment 6/7/8/10/11:** partner evidence consistently Bendiban (Florencia),
   zero Idrissia evidence — provisional Bendiban consistent, still NEEDS ADMIN.
8. **Safety:** no smoke/CO alarm on every fetched Airbnb listing; site silent.
9. **Cancellation:** NEEDS ADMIN all 17 (no platform terms publicly extracted).
10. **Amenities:** site shows building-level chips only; per-unit detail docs-only.

## Missing per unit (summary)
Surfaces unknown 11 units; floor conflicts C5/C7/C12/C14/C15/C16; balcony
«à confirmer» 13 units (platforms/photos suggest balcony C1/C5/C13/C16/C17);
elevator undocumented all; bed types all; official prices 14 units
«Selon les dates» (only C1 685 / C2 629 / C4 679 MAD indicative, unverified);
bathroom photos missing C5/C6/C8/C11/C13; entrance photos missing 9 units.

## Listing links
Airbnb: https://www.airbnb.com/rooms/<ID> — C1 1030220269655303619,
C2 1047717781784594152 (inaccessible), C3 821472724532405067,
C4 871619374408040223, C5 1303694838290505055, C6 1261691898657848181,
C7 1581268771725546611, C8 1581251805480374149, C9 1589380787070976491,
C10 1589363304488283977, C11 1589385052289211556, C12 1274098224862567787,
C13 1260911509077691156, C14 1285649449462996365, C15 1306692174033122560,
C16 1315921820051083140, C17 1313221951507494549.
Booking hotel_ids (account 15750609): C1 11110013, C2 11236947, C3 9592037,
C4 9918367, C5 13201492, C6 12903070, C7 NONE, C8 15494163, C9 17251971,
C10 15650107, C11 15650866, C12 NONE, C13 12898028, C14 13071981,
C15 13224464, C16 13294618, C17 13272016. Unassigned 12990362 unexplained.

## Recommended corrections (await approval — none applied)
Keep «à confirmer» on C12/C14/C15 beds and C6–C11 building until admin confirms;
fix OTA-side errors (C15 check-out 00:00, parking flags, construction dates);
decide house-rules + construction disclosure on centrico.ma; unify address/postal;
publish balcony/surface only where VERIFIED above.

## Admin confirmation questions
Building 6/7/8/10/11; C12/C14/C15 beds + C10/C8 bedrooms; C2 Airbnb status +
Booking identity; C9 Booking page identity; official prices/policies/cancellation;
parking/pets truth; check-in/out official; postal code; unassigned hotel_id
12990362; detectors; missing photos (bathrooms/entrances, 4K originals).
