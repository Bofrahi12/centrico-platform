# CENTRICO — Verified Correction Report (2026-12-13, audit continuation)

**READ-ONLY audit. No live website/data changed. Corrections below await approval.**
Lanes: `correction-lane-a.md` (C12/C14/C15/C6), `correction-lane-b.md` (C7/C8/C9),
`correction-lane-c.md` (C10/C11 + live baseline C6–C15). Builds on
`DATA-VERIFICATION-2026-12-13.md`; where live site moved on (parking, house rules,
construction, detectors, Airbnb-snapshot prices, cancellation 7d/first-night,
13/12 rating dates — all live), this report supersedes prior "missing" claims.

## Method / access honesty (2026-12-13 ~23:53 UTC)
- Airbnb fetched live by exact management ID for C6,C7,C8,C9,C10,C11,C12,C14,C15.
- Booking.com direct pages publicly unfetchable (`site:booking.com` no results);
  Booking column = dated partner syndication mirrors only. No Booking URL invented
  from hotel_ids. Hotel_ids: C6 12903070, C7 NONE, C8 15494163, C9 17251971,
  C10 15650107, C11 15650866, C12 NONE, C14 13071981, C15 13224464.
- Bed types not extractable anywhere. Airbnb text fetch returns no photo URLs,
  so photo identity rests on documented own-listing provenance (MD5 dedup 0,
  2026-12-13), not a fresh visual re-match — parallel Booking-photos agent may add.

## Per-unit verdict
| Unit | Website = Airbnb verified | Ratings 13/12/2026 | Open issue |
|---|---|---|---|
| C6 | 5g/2BR/4bd/1ba, fl2 no elevator, 669 MAD indic. | 4.96/46 | Building à confirmer; check-in 14 vs partner 15:00; 70m² partner-only |
| C7 | 3g/1BR/2bd/1ba, fl2 no elevator, 658 | 5.0/4 | Building provisional; balcony prose vs à confirmer |
| C8 | 3g/1BR/2bd/1ba, fl2, 513 | 4.8/5 | Partner bedrooms 1 vs 2; kitchenette vs cuisine; no bathroom photo |
| C9 | 3g/1BR/2bd/1ba, 474 | 4.8/15 | Booking identity (hotel_id, no public page); elevator unstated on site |
| C10 | 5g/2BR/4bd/1ba, fl2, no price «Selon les dates» | 4.92/12 | Partner 1BR conflict; no Airbnb dates/price |
| C11 | 3g/1BR/1bd/1ba, 508 | 4.8/5 | Postal 90000 vs 90060; 3g on 1 bed unexplained; no bathroom photo |
| C12 | 3g/1ba, 658; BR/beds/floor/surface/balcony à confirmer | 4.94/51 | Airbnb 1BR/1bd vs old Booking 2BR/3bd; partner page despite Booking NONE |
| C14 | 3g/1BR/1ba, 658; beds à confirmer | 4.93/30 | Beds Airbnb 2 vs partner 3+sofa; pets allowed partner-only |
| C15 | 3g/1BR/1ba, 40m², fl2, 488 | 4.82/22 + Booking 9.7 count-less 11/12 | Beds Airbnb 3 vs partner 2; partner check-out 00:00 error |

All 9: house rule, Bendiban works to 31 Dec 2026 10–18h, no smoke/CO alarm,
free street parking (not private) — live on site, matching Airbnb text +
management confirmation. Airbnb amenity flag «Free parking on premises»
contradicts its own description on every listing (OTA-side error).

## Proposed corrections — SAFE (approval requested)
1. Add attributed «2e étage sans ascenseur» where Airbnb states it and site omits
   (C9, C12, C14, C15 elevator part).
2. Align balcony prose/headlines (C7/C8/C10/C12/C14) with existing «à confirmer»
   qualifier; restore building qualifier in C7/C8 page sections.
3. Add homepage cancellation line (free 7d → first night) to unit pages.
4. Per-unit amenities attributed to own Airbnb listing (workspace/TV/washer/
   Nespresso/cameras) instead of building-level chips only.
5. OTA-side (management): fix Airbnb parking amenity ×9; C15 Booking check-out
   00:00 → 12:00.
6. Keep unchanged: ratings/dates, C15 Booking 9.7 count-less, indicative prices,
   all à confirmer flags, disclosures.

## CONFLICT (do not arbitrate)
Beds C12/C14/C15; bedrooms C8/C10 partner vs Airbnb; pets; check-in C6;
address Rue Florencia Lt 74 vs 4 Florencia St, postal 90000 vs 90060;
kitchen vs kitchenette C8/C9/C14; balcony C9/C15; floor stale partner values.

## NEEDS ADMIN CONFIRMATION
Physical sleeping layout C12/C14/C15 + bed types all; building 6/7/8/10/11 +
physical-unit map before iCal; C9/C10 Booking identity, C12 Booking residue,
C7 no-Booking intentional?; C10 price/no-dates; direct rates; surfaces;
official pets/check-in; detectors install; missing bathroom photos C6/C8/C11;
`.ics` links; extranet identity before any sync claim.

## Approval asked
Approve SAFE items 1–4 for implementation+deploy? Items 5–6 need management/OTA.
Nothing applied until approval.
