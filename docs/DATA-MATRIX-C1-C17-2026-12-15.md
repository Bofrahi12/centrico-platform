# CENTRICO — Data matrix C1–C17 (2026-12-15, staging)

Source: lib/seed.ts AUDIT_UNITS + BOOKING_PRICE_SNAPSHOT + DISPUTED_SPECS, generated 2026-12-15. Prices indicative MAD/night. Management specs relayed by user 2026-12-15 (URLs pending): C6 2BR/4/70 Booking, C8 1BR/2/45 Booking, C12 1BR double+child Airbnb, C13 2BR/4/~75 Booking, C15 1BR/40 Booking, C16 1BR/2/50 Booking — applied staging commit b3c6cf7, live-verified (C6 70, C8 45, C12 double+child AR/FR, C13 75, C15 40, C16 50; MAD labels present). Production read-only check: C8 prod has no 45 m² (untouched).

| Unit | Building | Guests | BR | Beds | Bath | m² | Floor | Price MAD/night | Price status | Disputed | Provisional |
|---|---|---|---|---|---|---|---|---|---|---|---|
| C1 | Idrissia | 5 | 2 | 4 | 1 | 70 | 2 | 620 | verified-booking | — | balcony |
| C2 | Idrissia | 5 | 2 | 4 | 1 | 70 | 3 | 735 | verified-booking | surface | balcony |
| C3 | Idrissia | 5 | 2 | 4 | 1 | 70 | 4 | 735 | verified-booking | — |  |
| C4 | Idrissia | 5 | 2 | 4 | 1 | 70 | 5 | 735 | verified-booking | — |  |
| C5 | Bendiban | 3 | 1 | 2 | 1 | 50 | 2 | 702 | verified-booking | — | balcony |
| C6 | Bendiban | 5 | 2 | 4 | 1 | 70 | 2 | 669 | unverified-booking-observed-not-applied | — | building,balcony |
| C7 | Bendiban | 3 | 1 | 2 | 1 | unknown | 2 | 658 | unverified-no-booking-price | — | building,balcony |
| C8 | Bendiban | 3 | 1 | 2 | 1 | 45 | 2 | 661 | verified-booking | — | building,balcony |
| C9 | Bendiban | 3 | 1 | 2 | 1 | unknown | 2 | 744 | verified-booking | — |  |
| C10 | Bendiban | 5 | 2 | 4 | 1 | unknown | 2 | 700 | management-approved | bedrooms | building,balcony |
| C11 | Bendiban | 3 | 1 | 1 | 1 | unknown | 2 | 744 | verified-booking | — | building,balcony |
| C12 | Bendiban | 3 | 1 | 2 | 1 | unknown | 2 | 658 | unverified-no-booking-price | — | balcony |
| C13 | Bendiban | 5 | 2 | 4 | 1 | 75 | 2 | 744 | verified-booking | — | balcony |
| C14 | Bendiban | 3 | 1 | 2 | 1 | unknown | 2 | 744 | verified-booking | beds | balcony |
| C15 | Bendiban | 3 | 1 | 3 | 1 | 40 | 2 | 669 | verified-booking | beds |  |
| C16 | Bendiban | 3 | 1 | 2 | 1 | 50 | 2 | 669 | verified-booking | — | balcony |
| C17 | Bendiban | 5 | 2 | 4 | 1 | 65 | 2 | 599 | verified-booking | — | balcony |

Notes: C2 surface stored 70 but disputed (70 vs 45) — never displayed. C13 copy says environ/about/حوالي/unos 75 m². C10 bedrooms disputed (Airbnb 2BR vs Booking-side 1BR) shown à confirmer. C14/C15 beds disputed. Surfaces unknown: C7,C9,C10,C11,C12,C14. Building provisional: C6,C7,C8,C10,C11. Balcony à confirmer where listed. No unit fully verified (no official Booking direct access).
