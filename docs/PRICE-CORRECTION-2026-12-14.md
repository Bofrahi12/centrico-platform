# Price correction — 2026-12-14

User order: set website indicative nightly prices to the Booking.com
nightly rates observed 2026-12-14 for January 2027 (standard rate,
rounded MAD). Labels unchanged: «tarif indicatif, selon les dates»
(price_verified=0) until management confirms direct seasonal rates.

| Unit | Old (Airbnb snapshot 2026-12-13) | New (Booking Jan-2027) | Note |
|---|---:|---:|---|
| Centrico 1 | 688 | 620 | standard; Genius 513 |
| Centrico 2 | 669 | 735 | |
| Centrico 3 | 616 | 735 | standard; Genius 661 |
| Centrico 4 | 569 | 735 | |
| Centrico 5 | 540 | 702 | |
| Centrico 6 | 669 | 669 | kept — no Booking price observed |
| Centrico 7 | 658 | 658 | kept — no Booking listing |
| Centrico 8 | 513 | 661 | |
| Centrico 9 | 474 | 744 | |
| Centrico 10 | — | — | no price, «Selon les dates» |
| Centrico 11 | 508 | 744 | |
| Centrico 12 | 658 | 658 | kept — no Booking listing |
| Centrico 13 | 669 | 744 | |
| Centrico 14 | 658 | 744 | |
| Centrico 15 | 488 | 669 | |
| Centrico 16 | 578 | 669 | |
| Centrico 17 | 620 | 599 | |

Applied once on boot via `applyManagementFacts` marker
`price_correction_2026_12_14` (lib/seed.ts); later admin price edits
are not overwritten. Existing bookings (incl. Thierry Dupont
CTR-DA9A58B8F7B8487E, 1,232 MAD) are untouched.
