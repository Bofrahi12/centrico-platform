# Targeted staging fix — 2026-12-16 (staging only, no production)

Scope: C10 bedrooms, C14 bed types/quantities, C15 bedrooms/beds,
cancellation owner flag, building-works notice, smoke/CO safety, and
confirmation that pets/Bendiban/prices/manual-confirmation/payment-on-
arrival are unchanged in FR/AR/EN/ES pages + FAQ. No general SEO audit.

## What changed

- Building-works disclosure end date: 31 Dec 2026 → **10 Jan 2027**
  for Bendiban units 5–17 (`lib/disclosures.ts`, `public/llms.txt`).
  Copy in all four languages stays attributed to each unit's Airbnb
  listing and auto-hides after 2027-01-10.
- Nothing else changed. No seed/spec/price/policy values were edited.

## Evidence (checked 2026-12-16)

### Building works + safety — exact Airbnb listings

All 13 Bendiban listings now state works **01/11–10/01, 10:00–18:00**
(year not printed; read in context as 1 Nov 2026–10 Jan 2027) and list
smoke detector + CO detector as unavailable:

- C5 https://www.airbnb.fr/rooms/1303694838290505055
- C6 https://www.airbnb.fr/rooms/1261691898657848181
- C7 https://www.airbnb.fr/rooms/1581268771725546611
- C8 https://www.airbnb.fr/rooms/1581251805480374149
- C9 https://www.airbnb.fr/rooms/1589380787070976491
- C10 https://www.airbnb.fr/rooms/1589363304488283977
- C11 https://www.airbnb.fr/rooms/1589385052289211556
- C12 https://www.airbnb.fr/rooms/1274098224862567787
- C13 https://www.airbnb.fr/rooms/1260911509077691156
- C14 https://www.airbnb.fr/rooms/1285649449462996365
- C15 https://www.airbnb.fr/rooms/1306692174033122560
- C16 https://www.airbnb.fr/rooms/1315921820051083140
- C17 https://www.airbnb.fr/rooms/1313221951507494549

Management confirmation of the extension is still pending (owner
decision). The safety disclosure is preserved unchanged; C10's exact
listing confirms both detectors unavailable, so it must not be removed
without contrary evidence (e.g. installation + listing update).

### C10 bedrooms — unresolved conflict, preserved

- Exact Airbnb (above): 5 guests, **2 bedrooms, 4 beds**.
- Booking-side partner evidence says **1 bedroom** + living room
  (hotel-menara search result for "Centrico 10 Confort & Luxe au
  Centre", 4 Florencia St; no direct booking.com URL is indexed).
- Management map Booking hotel_id for C10: **15650107**.
- Decision: capacity 5 and bed count 4 preserved; bedrooms remain in
  `DISPUTED_SPECS` and are omitted as fact on cards/pages/schema/FAQ/
  assistant. Exact Booking.com public URL could not be recovered from
  search; do not guess a slug. Needed: Booking Extranet room/bed
  configuration screenshot or live-browser Booking pass for hotel_id
  15650107.

### C14 bed types/quantities — unresolved, omitted

- Exact Airbnb (above): 3 guests, 1 bedroom, **2 beds**; sleeping
  arrangement detail not exposed in fetched text.
- Booking partner page (offer from Booking.com BG.501238):
  https://hotel-menara.com/accommodation/tanger2/centrico-14-tanger-bendiban/501238
  — one-bedroom, living room with sofa bed, **unit has 3 beds**;
  exact types/quantities beyond the sofa bed not stated. Note: this
  partner page also claims pets allowed, contradicting management;
  that claim is not used.
- LateRooms (current C14, legacy slug centrico-9):
  https://www.laterooms.com/hotel/tangier/centrico-9-tanger-bendiban/
  — living room with sofa bed; pets-allowed claim likewise not used.
- Management map Booking hotel_id for C14: **13071981**.
- Decision: beds remain disputed/omitted. Needed: Extranet screenshot
  or live-browser Booking pass for hotel_id 13071981 showing bed
  types + quantities.

### C15 bedrooms/beds — bedroom settled, beds omitted

- Exact Airbnb (above): 3 guests, **1 bedroom, 3 beds**.
- LateRooms (current C15, legacy slug centrico-10):
  https://www.laterooms.com/hotel/tangier/centrico-10-bendiban-tanger/
  — sofa bed in living room; pets not allowed.
- Management-relayed Booking specs: 1 bedroom, 40 m².
- Management map Booking hotel_id for C15: **13224464**.
- Decision: 1 bedroom / 40 m² stand; exact bed types/quantities beyond
  a sofa bed were not recovered, so beds remain disputed/omitted.
  Needed: Extranet screenshot or live-browser Booking pass for
  hotel_id 13224464.

## Unchanged invariants (verified in code + targeted test)

- Pets strictly prohibited in all 17, FR/EN/AR/ES wording unchanged.
- CENTRICO 2 Bendiban address Rue Florencia Lt 74, Tanger unchanged.
- All 17 flat prices unchanged (MAD/night): C1 620, C2 735, C3 735,
  C4 735, C5 702, C6 873, C7 658, C8 661, C9 744, C10 700, C11 744,
  C12 658, C13 744, C14 744, C15 669, C16 669, C17 599.
- Manual admin confirmation of every booking; payment on arrival.
- Cancellation unchanged: free until 7 days before arrival, late
  cancellation/no-show = first night due. **Owner decision flagged:**
  final management approval of the 7-day policy is still required
  before treating it as final; no copy was changed in this fix.

## Owner decisions / blockers

1. Management: confirm building-works extension to 10 Jan 2027.
2. Management: final approval of 7-day cancellation policy.
3. Booking Extranet evidence (or live-browser pass) for C10 bedrooms
   (hotel_id 15650107), C14 bed types/qty (13071981), C15 bed
   types/qty (13224464).
4. Production deployment of staging-ahead fixes requires explicit
   approval; this fix is staging only.
