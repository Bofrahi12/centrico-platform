# Final owner price policy — Booking.com authoritative (2026-12-14)

Owner decision confirmed 2026-12-14, final: **Booking.com is the
approved and authoritative source for CENTRICO direct-booking prices
for all 17 apartments.** Do not ask again Airbnb vs Booking.com.
Airbnb prices must never replace Booking.com prices. No invented
missing/seasonal prices, discounts or fees. Unverified prices stay
flagged until verified against Booking.com. Production prices are
preserved; no production change/deployment without explicit approval.
Reconciliation is implemented on staging first.

## Reconciliation (observed 2026-12-14, Booking Jan-2027 nightly, standard rounded MAD)

Production read-only verified live 2026-12-14 (unit pages). Staging
before this reconciliation still showed the old 2026-12-13 snapshot
(e.g. C1 688, C3 616, C17 620); staging seed now carries
`BOOKING_PRICE_SNAPSHOT` + `PRICE_SOURCE_STATUS` (lib/seed.ts).

| Unit | Booking observed | Production | Staging (seed) | Source date | Status |
|---|---:|---:|---:|---|---|
| Centrico 1 | 620 (Genius 513) | 620 | 620 | 2026-12-14 | verified-booking |
| Centrico 2 | 735 | 735 | 735 | 2026-12-14 | verified-booking |
| Centrico 3 | 735 (Genius 661) | 735 | 735 | 2026-12-14 | verified-booking |
| Centrico 4 | 735 | 735 | 735 | 2026-12-14 | verified-booking |
| Centrico 5 | 702 | 702 | 702 | 2026-12-14 | verified-booking |
| Centrico 6 | — none observed | 669 kept | 669 kept | 2026-12-14 | **unverified-no-booking-price** |
| Centrico 7 | — no Booking listing | 658 kept | 658 kept | 2026-12-14 | **unverified-no-booking-price** |
| Centrico 8 | 661 | 661 | 661 | 2026-12-14 | verified-booking |
| Centrico 9 | 744 | 744 | 744 | 2026-12-14 | verified-booking |
| Centrico 10 | — none observed | 1436 kept | 1436 kept | 2026-12-14 | **unverified-no-booking-price** |
| Centrico 11 | 744 | 744 | 744 | 2026-12-14 | verified-booking |
| Centrico 12 | — no Booking listing | 658 kept | 658 kept | 2026-12-14 | **unverified-no-booking-price** |
| Centrico 13 | 744 | 744 | 744 | 2026-12-14 | verified-booking |
| Centrico 14 | 744 | 744 | 744 | 2026-12-14 | verified-booking |
| Centrico 15 | 669 | 669 | 669 | 2026-12-14 | verified-booking |
| Centrico 16 | 669 | 669 | 669 | 2026-12-14 | verified-booking |
| Centrico 17 | 599 | 599 | 599 | 2026-12-14 | verified-booking |

All values remain indicative («tarif indicatif, selon les dates»,
price_verified=0) until management confirms direct seasonal rates.
Seasonal grid: missing, not invented — management decision required.
C6/C7/C10/C12 need a Booking.com price (or management rate) to clear
the unverified flag; their current values are kept, not replaced
from Airbnb.

## Code/test references updated (staging)

- `lib/seed.ts`: `AIRBNB_PRICE_SNAPSHOT` → `BOOKING_PRICE_SNAPSHOT`,
  new `PRICE_SOURCE_STATUS` per-unit source/date/status.
- `lib/assistant.ts`, `components/AssistantMount.tsx`: reference rename.
- `tests/management-facts.ts`: Booking policy, 13 verified / 4 flagged.
- `tests/assistant.ts`: Booking snapshot expectations.

## Addendum 2026-12-15 — C10 management rate (staging only)

Booking.com remains authoritative generally. Explicit owner
exception: C10 = **700 MAD/night** management-approved (staging
first; production unchanged at 1,436 until an approved deploy),
superseding the Airbnb Jul-2027 1,436; Booking.com evidence for C10
is from 893 (Sep). C6 (Booking from 714, May; 669 not yet
reconciled), C7 and C12 (no Booking listing) remain unverified and
unchanged. See
`docs/PRICING-RECONCILIATION-C6-C7-C10-C12-2026-12-15.md`.
