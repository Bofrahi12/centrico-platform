# CENTRICO — Pricing Integrity & Customer Display Audit — 2026-12-15

Staging only for corrections. Production read-only, no deploy, no price change.
Owner policy: Booking.com authoritative base prices (2026-12-14).

## Unit-by-unit (base nightly MAD, displayed "environ X MAD / nuit")

| Unit | Base/night | Status | Staging page | Prod page (read-only) |
|---|---:|---|---|---|
| C1 | 620 | verified-booking (Genius 513 NOT base) | ✅ | ✅ |
| C2 | 735 | verified-booking | ✅ | ✅ |
| C3 | 735 | verified-booking (Genius 661 NOT base) | ✅ | ✅ |
| C4 | 735 | verified-booking | ✅ | ✅ |
| C5 | 702 | verified-booking | ✅ | ✅ |
| C6 | 669 | ⚠️ unverified-no-booking-price | ✅ kept | ✅ kept |
| C7 | 658 | ⚠️ unverified-no-booking-price | ✅ kept | ✅ kept |
| C8 | 661 | verified-booking | ✅ | ✅ |
| C9 | 744 | verified-booking | ✅ | ✅ |
| C10 | 1436 | ⚠️ unverified-no-booking-price | ✅ kept | ✅ kept |
| C11 | 744 | verified-booking | ✅ | ✅ |
| C12 | 658 | ⚠️ unverified-no-booking-price | ✅ kept | ✅ kept |
| C13 | 744 | verified-booking | ✅ | ✅ |
| C14 | 744 | verified-booking | ✅ | ✅ |
| C15 | 669 | verified-booking | ✅ | ✅ |
| C16 | 669 | verified-booking | ✅ | ✅ |
| C17 | 599 | verified-booking | ✅ | ✅ |

Evidence: fetched all 17 unit pages on staging and production 2026-12-15;
17/17 display exact approved nightly price on both. Displayed price is
NIGHTLY ("environ X MAD / nuit" + "tarif indicatif, selon les dates"),
never a total. All prices indicative, price_verified=0; unverified units
flagged internally in PRICE_SOURCE_STATUS + admin UnverifiedBadge, never
presented publicly as verified.

## Genius vs base
C1 Genius 513 vs base 620 ✅ base used. C3 Genius 661 vs base 735 ✅ base used.

## Multi-night calculation / fees / taxes
quotePrice + searchAvailability (lib/booking.ts): total = Σ nightly +
cleaning_fee_mad (schema default 0). No invented taxes/fees/discounts.
Examples: C3 2n=1,470, 7n=5,145; C10 2n=2,872. Booking creation stores
the same quote totalMad in reservations.total_mad; confirmation page reads
stored total — form/availability/confirmation consistent by construction.
Addons/promo only when configured by admin (none invented).

## Four languages (C3 staging)
FR "environ 735 MAD / nuit" · AR "حوالي 735 درهم / ليلة" ·
EN "about MAD 735 / night" · ES "unos 735 MAD / noche", each with
indicative-rate note in that language. ✅

## Mobile / desktop
Screenshots: docs/pricing-integrity-screenshots/c3-desktop.png (1440×900),
c3-mobile.png (390×844), staging C3, price visible both. ✅

## Correction made (staging)
Assistant copy claimed prices were an "Airbnb snapshot" (4 languages) —
stale vs final Booking.com policy and misleading for unverified units.
Replaced with neutral "indicative rate, depending on dates" wording
(lib/assistant-copy.ts, lib/assistant.ts comments). No price values changed.

## Regression tests
tests/pricing-integrity.ts — 14/14 PASS (exact 17 base prices, Genius
never base, 13/4 flag split, multi-night, fee default 0, quote/confirmation
total consistency, 4-language nightly labels + indicative notes, no
Airbnb-snapshot price claim). management-facts 31/31, tsc clean.

## Addendum 2026-12-15 — C10 management rate (staging only)

Owner addendum after this audit: C10 = **700 MAD/night**
management-approved, superseding the 1,436 Airbnb Jul-2027 peak
observation above (Booking.com evidence: from 893, Sep). Applied
staging only (seed/snapshot/tests); production still shows 1,436
until an explicitly approved deploy. C6/C7/C12 unchanged, still
unverified. Full reconciliation:
`docs/PRICING-RECONCILIATION-C6-C7-C10-C12-2026-12-15.md`.
C10 quote check: 2 nights = 1,400 MAD.
