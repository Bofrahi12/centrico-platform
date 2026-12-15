# CENTRICO — OTA Deep Research, Missing Data Recovery (2026-12-15)

Staging only; production read-only untouched. No DNS/hosting/DB/price/
payment/SMTP/WhatsApp/iCal change. C10 = 700 MAD management-approved;
C6 669 / C7 658 / C12 658 unverified, unchanged. Booking.com remains
authoritative pricing source. No invented facts, no OTA photos copied.

## Sources actually accessed 2026-12-15
Airbnb exact listings fetched live this pass (priority units):
C2 rooms/1047717781784594152 · C3 rooms/821472724532405067 ·
C4 rooms/871619374408040223 · C6 rooms/1261691898657848181 ·
C7 rooms/1581268771725546611 · C8 rooms/1581251805480374149 ·
C10 rooms/1589363304488283977 · C11 rooms/1589385052289211556 ·
C12 rooms/1274098224862567787 · C14 rooms/1285649449462996365 ·
C15 rooms/1306692174033122560 · C16 rooms/1315921820051083140 ·
C17 rooms/1313221951507494549 (all airbnb.com).
Remaining C1/C5/C9/C13: verified live earlier same day
(docs/SOURCE-RECONCILIATION-2026-12-15.md), not re-fetched this pass.
Booking.com official: site:booking.com search returned NO results;
no booking.com URL was constructed from hotel_ids (C1 11110013,
C2 11236947, C3 9592037, C4 9918367, C5 13201492, C6 12903070,
C7 NONE, C8 15494163, C9 17251971, C10 15650107, C11 15650866,
C12 NONE, C13 12898028, C14 13071981, C15 13224464, C16 13294618,
C17 13272016). Booking direct = NOT CHECKED 17/17. Partner mirrors
(google.fr travel entity, hotel-menara, a-hotel, nordvity) are
SECONDARY evidence only, never labelled official Booking.

## New information discovered (evidence per fact)
| Unit | Field | Value | Source URL | Date | Excerpt | Status |
|---|---|---|---|---|---|---|
| C2 | accessibility/specs | 5g/2BR/4bd/1ba, 4.9/123 | airbnb.com/rooms/1047717781784594152 | 2026-12-15 | "5 guests, 2 bedrooms, 4 beds, 1 bath… Rated 4.9 from 123" | SOURCE-VERIFIED |
| C2 | floor/eligibility | 3rd floor no elevator; family/married/non-mixed friends | same | 2026-12-15 | description note | SOURCE-VERIFIED |
| C2 | amenities/safety | kitchen, wifi 90Mbps, workspace, TV, washer, AC, cameras; no smoke/CO | same | 2026-12-15 | What this place offers | SOURCE-VERIFIED |
| C3 | air conditioning | Central air conditioning PRESENT | airbnb.com/rooms/821472724532405067 | 2026-12-15 | amenities list | SOURCE-VERIFIED (resolves prior absence) |
| C3 | view/wifi/TV | city skyline view, 50Mbps, 50" HDTV Netflix, luggage dropoff | same | 2026-12-15 | amenities | SOURCE-VERIFIED |
| C4 | amenities | private balcony, central AC, Nespresso, 87Mbps, 50" HDTV Netflix, skyline view | airbnb.com/rooms/871619374408040223 | 2026-12-15 | highlight + amenities | SOURCE-VERIFIED |
| C6 | space notes | mosque next door, busy avenue start, no parking in front; private balcony; 81Mbps; central AC | airbnb.com/rooms/1261691898657848181 | 2026-12-15 | The space | SOURCE-VERIFIED (building still OWNER) |
| C12 | space notes | mosque next door, busy avenue, no parking in front; private balcony | airbnb.com/rooms/1274098224862567787 | 2026-12-15 | The space | SOURCE-VERIFIED (BR/beds still CONFLICT) |
| C14/C15/C16/C17 | space notes | mosque next door, busy avenue, no parking in front (all four) | respective rooms URLs above | 2026-12-15 | The space | SOURCE-VERIFIED |
| C16 | dryer | free dryer in unit; AC present; 86Mbps | rooms/1315921820051083140 | 2026-12-15 | amenities | SOURCE-VERIFIED (surface still OWNER) |
| C17 | TV/wifi | 50" HDTV Netflix premium+standard cable; 82Mbps; patio/balcony | rooms/1313221951507494549 | 2026-12-15 | amenities | SOURCE-VERIFIED (bed types/balcony term OWNER) |
| C10 | Booking-side (partner) | 1BR, terrace garden view, check-in 14:00/out 12:00, bidet/dressing, non-smoking/soundproof | google.fr travel entity (partner/aggregator, secondary) | 2026-12-15 | search snippet | CONFLICT vs Airbnb 2BR — unchanged |
| C7/C8/C11 | specs re-confirmed | C7 3/1/2 5.0/4; C8 3/1/2 4.8/5; C11 3/1/1 4.8/5; works to 31/12, floor2 no lift, street parking 2–3min | respective rooms URLs | 2026-12-15 | listing body | SOURCE-VERIFIED |

## Before/after missing-data matrix (condensed)
Before: Airbnb 16/17 (C2 inaccessible), C3 AC conflict/withheld,
amenities missing C2/C3/C4, Booking direct 0/17.
After: Airbnb 17/17 accessible, C3 central AC SOURCE-VERIFIED,
amenities disclosures complete 17/17 (Nespresso 7: C4,C7–C11,C14),
C2 house-rule/safety disclosures applied. Booking direct still 0/17
NOT CHECKED (no official URL returned). No unit fully VERIFIED
(no Airbnb+official-Booking agreement possible without Booking access).

## Still missing / conflicts (owner decisions)
Bed types 17/17 NOT FOUND; surfaces unpublished 11 (C6 70m², C11 45,
C13 75, C16 50 partner-only candidates; C10 70 uncorroborated — do
not publish); C2 Booking dual identity/surface; C8/C10/C12 bedrooms,
C14/C15 beds, C11 sleeping layout (3g/1 bed); building C6/C7/C8/C10/
C11 provisional; balcony-vs-terrace term; parking OTA flag vs street
truth; pets; check-in/out windows; OTA cancellation; exact NAP/postal
(90000 vs 90060); Booking ratings/counts extranet-only; seasonal grid;
C6/C7/C12 rates; deposit/RIB; missing photos entrance C5/C7/C8/C10/
C12/C14, terrace C3/C9/C15 (management originals requested).

## Staging changes (exact files)
- lib/disclosures.ts: C2 house-rule + safety now applied (verified
  live); AMENITIES_UNITS += C2 base, C3 base, C4 Nespresso (quad-lingual
  tri() copy reused, FR/AR/EN/ES consistent).
- tests/assistant.ts: amenities expectation 14→17 units, Nespresso 6→7,
  C2 texts non-null.
- tests/source-reconciliation.ts: C3 amenities + C2 rules assertions
  flipped to verified-live.
- docs/OTA-DEEP-RESEARCH-2026-12-15.md (this report).
No price/workflow/policy change. Diff is additive disclosure only.

## QA (exact commands, 2026-12-15)
- npx tsc --noEmit → PASS
- npx tsx tests/pricing-integrity.ts → 17/17
- npx tsx tests/p0-booking.ts → 23/23
- npm run test:mgmt → 31/31
- npm run test:assistant → 9/9
- npx tsx tests/source-reconciliation.ts → 24/24
- npm run build → PASS
Staging 68-page inspection + live verify: see final report.
Screenshots: none captured this pass (fetch evidence only, none faked).

## Production untouched
Read-only fetches only; no deploy to production, no DNS/hosting/DB/
price/integration change. Recommendation: owner approves staging
disclosure completion, then release via backup/secrets-scan/smoke/
rollback runbook. Stop — wait explicit owner approval.
