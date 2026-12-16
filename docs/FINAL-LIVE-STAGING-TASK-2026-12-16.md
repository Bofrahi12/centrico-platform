# CENTRICO — Final live staging task (2026-12-16)

Preserved: pets prohibited all 17, CENTRICO 2 Bendiban Rue Florencia Lt 74, all 17 confirmed prices, pay-at-arrival/no online prepayment, manual confirmation.

## Booking bedrooms/beds evidence
No direct Booking.com page retrieved publicly 2026-12-16; identity matched by exact name/address on Booking-partner mirrors + management hotel_id map. Do not claim direct retrieval.
- C10: Booking mirror 1 bedroom + living room (4 Florencia, 2nd floor); beds unresolved. Site omits bedroom claim.
- C14: Booking mirror 3 beds incl. sofa bed, 1BR/50m²/sleeps3; other types unresolved. Site omits bed count (Airbnb 2 conflict).
- C15: 1BR/40m²/sleeps3, sofa bed mentioned; total beds unresolved. Site omits bed count.
- C1 2BR/4 beds (large double + 2 singles + sofa), C2 2BR/4, C16 1BR/2 beds mirror-verified counts; other counts retained from management-relayed Booking/reconciliation table in FINAL-PROPERTY-DATA-STAGING-2026-12-16.md. C7/C12 no individual Booking listing.
- Renumber traps: slug centrico-8=C13, -9=C14, -10=C15, -12=C17.

## Family allocations (actual inventory)
Idrissia: C1–C4, all 2BR/5 guests. Bendiban family 2BR/5: C6, C13, C17. Total 7 confirmed family two-bedrooms. C10 capacity 5 but bedrooms disputed, excluded from family two-bedroom claim.
Fixes: family landing units now C1,C2,C3,C4,C6,C13,C17; FR meta huit→sept; unitsLead five→seven FR/EN/AR/ES; Bendiban sections name C6/C13/C17; guide-compare Bendiban family line corrected; C17 largest claim removed (C6 70m², C13 ~75m² > C17 65m²); EN guide indicative-price line corrected to confirmed rates; AR about C12 pending-bedrooms note removed.

## Balconies C8/C12/C17
Own photos visually verified 2026-12-16: C8-1 balcony two chairs/table facing green/garden; C12-1 balcony two chairs/table city/green view; C17-2 balcony two armchairs/table sunset city/green view. Copy uses photographed balcony only, no terrace claim. Only C4 terrace confirmed.

## Cancellation
Published 7-day free cancellation / first night late-no-show remains flagged: management confirmation required before treating as final. Not changed in this pass.

## Technical files
llms.txt 200 (6310 bytes, 17 units/prices), robots.txt 200 (public+AI allow, /admin+/api disallow, sitemap centrico.ma), sitemap.xml 200 (124 URLs, hreflang fr/ar/en/es/x-default).
Tests: tsc pass, test:seo 42/42, test:assistant 9/9.

## Unresolved owner decisions
C10 bedrooms/beds, C14 bed types + 2-vs-3, C15 total beds, bed types most units, C9 Booking specs, 7-day cancellation management confirmation, deposit/RIB/Thierry blocking, legal/NAP/postal, integrations credentials, GBP/GSC/GA4.
