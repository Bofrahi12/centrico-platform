# CENTRICO — Final property data staging implementation (2026-12-16)

Staging only. Production, prices, booking logic, database, DNS and hosting untouched.

## Confirmed management facts implemented

- Pets are strictly prohibited in all 17 CENTRICO apartments. Updated FR/AR/EN/ES apartment good-to-know copy, global FAQ, booking/reservation copy, terms, landing practical copy, assistant answer, llms.txt, and Schema.org `petsAllowed: false` on home/property/apartment LodgingBusiness/Apartment entities.
- CENTRICO 2 Bendiban address is confirmed: Rue Florencia Lt 74, Bendiban, Tanger. Removed property-level “assignment/address to confirm” wording from public metadata/about/guide copy. Individual building assignment is still not asserted in schema for C6/C7/C8/C10/C11 because unit-level evidence remains provisional; this does not contradict the confirmed CENTRICO 2 address.
- All 17 confirmed nightly prices preserved exactly.

## Bedrooms and beds evidence table

Retrieval/review date: 2026-12-16. Direct Booking.com page fetch was blocked by the reading tool policy, so no direct Booking URL content is claimed as freshly retrieved. Evidence below is the management Booking hotel_id map (2026-12-13), dated Booking-partner/mirror reconciliation (2026-12-13 to 2026-12-15), and management-relayed Booking specs (2026-12-15). Bed types were not published for most units; unknown types are not invented. C7/C12 have no individual Booking hotel_id (NONE) and no confident individual Booking match; grouped Centrico 2 Hospitality is not assigned to either unit.

| Unit | Booking hotel_id / source reference | Bedrooms | Beds | Bed types / configuration | Status |
|---|---|---:|---:|---|---|
| C1 | 11110013; partner reconciliation 2026-12-15 | 2 | 4 | not published | count retained |
| C2 | 11236947; Airbnb/partner reconciliation 2026-12-15 | 2 | 4 | not published | count retained; surface dispute separate |
| C3 | 9592037; Booking-partner agree 2026-12-13 | 2 | 4 | not published | verified count |
| C4 | 9918367; Booking-partner agree 2026-12-13 | 2 | 4 | not published | verified count |
| C5 | 13201492; Booking-partner agree 2026-12-13 | 1 | 2 | double + sofa corroborated visually | verified count |
| C6 | 12903070; management-relayed Booking 2026-12-15 | 2 | 4 | double + 2 singles + sofa corroborated visually | verified count |
| C7 | NONE; no individual Booking listing found | 1 | 2 | not published | unmatched on Booking; existing count retained, not Booking-verified |
| C8 | 15494163; management-relayed Booking 2026-12-15 | 1 | 2 | not published | verified count |
| C9 | 17251971; reconciliation 2026-12-15 | 1 | 2 | not published | count retained |
| C10 | 15650107; Booking-side mirror 1BR vs Airbnb/site 2BR | disputed | 4 | not published | bedrooms omitted/disputed, not guessed |
| C11 | 15650866; Booking-partner agree 2026-12-13 | 1 | 1 | double corroborated visually | verified count |
| C12 | NONE; management-relayed Airbnb 2026-12-15 | 1 | 2 | double bed + child bed | unmatched on Booking; Airbnb-relayed configuration retained |
| C13 | 12898028; management-relayed Booking 2026-12-15 | 2 | 4 | sofa bed mentioned; full types not published | management Booking count retained |
| C14 | 13071981; Booking-partner 3 incl. sofa vs Airbnb 2 | 1 | disputed | sofa bed mentioned | beds omitted/disputed, not guessed |
| C15 | 13224464; Booking-partner 2 incl. sofa vs Airbnb 3 | 1 | disputed | double + sofa bed in partner listing | beds omitted/disputed, not guessed |
| C16 | 13294618; management-relayed Booking 2026-12-15 | 1 | 2 | not published | verified count |
| C17 | 13272016; Booking slug centrico-12-tanger-bendiban verified in live browser report 2026-12-16 | 2 | 4 | not published | count retained |

## QA

- Search for contradictory pet wording: no “ask before booking” pet policy remains; FAQ questions may contain “Are pets allowed?” / “¿Se admiten mascotas?” with explicit prohibited answers.
- `npx tsc --noEmit`: pass.
- `npm run test:seo`: 42/42 pass.
- `npm run test:assistant`: 9/9 pass.
- Staging live verification recorded in final handoff after deploy.
