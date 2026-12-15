# CENTRICO — Pricing reconciliation C6 / C7 / C10 / C12 — 2026-12-15

Staging only. No production change, no push, no deploy in this change.
General policy (owner, final, 2026-12-14): **Booking.com is the
authoritative price source** for direct-booking base rates; Airbnb
prices must never replace Booking.com prices. Owner addendum
2026-12-15: **C10 management-approved rate = 700 MAD/night** — an
explicit management exception for that unit, applied staging first.
No other price was changed.

## Why the audit showed C10 = 1,436 MAD/night

1,436 was never a Booking.com price and never a base rate. Timeline:

1. 2026-12-13 snapshot: C10 had **no price** («selon les dates»).
2. 2026-12-14 "correction 2" (user order at the time): units without a
   Booking.com price took Airbnb observations. For C10 the only
   available Airbnb period was **16–18 Jul-2027 at DH1,435.50/night**
   (Dec-2026–Jun-2027 unavailable), rounded to **1,436** and set as
   the indicative nightly price (`docs/PRICE-CORRECTION-2026-12-14.md`).
   July is peak season, so this was a peak observation used as a base.
3. Later the same day the owner made Booking.com authoritative and
   Airbnb non-replacement; C10's 1,436 was **kept but flagged
   `unverified-no-booking-price`** (`PRICE_SOURCE_STATUS`, lib/seed.ts)
   because no Booking.com price had been observed yet.
4. Later Booking.com evidence: **C10 from 893 MAD/night (Sep, summer
   higher)** — confirming 1,436 was a seasonal peak, not the base.
5. Owner addendum 2026-12-15: management rate **700 MAD/night**
   approved for C10. That is the rate now in staging.

## Comparison for C10

| Value | What it is | Status |
|---:|---|---|
| 1,436 | Airbnb 16–18 Jul-2027 peak observation, rounded; displayed until now | **Superseded** — still on production until an approved deploy |
| from 893 | Booking.com observed (Sep; summer higher) | Evidence only — not the approved direct rate |
| **700** | **Management-approved rate (owner addendum 2026-12-15)** | **Staging base rate now**; production only via explicit approved deploy |

## Unit-by-unit reconciliation

| Unit | Staging base/night | Evidence | Status (`PRICE_SOURCE_STATUS`) | Changed? |
|---|---:|---|---|---|
| C6 | 669 | Booking.com **from 714 (May)** observed later; displayed 669 predates it | `unverified-booking-observed-not-applied` | **No** — reconciling 669 → Booking-based value needs owner approval |
| C7 | 658 | **No Booking.com listing** | `unverified-no-booking-price` | No |
| C10 | **700** | Booking.com from 893 (Sep); former Airbnb Jul 1,436 superseded | `management-approved` | **Yes, staging only** (1,436 → 700) |
| C12 | 658 | **No Booking.com listing** | `unverified-no-booking-price` | No |

The other 13 units remain `verified-booking` (Booking.com Jan-2027
standard nightly, observed 2026-12-14; Genius discounts are never the
base). All 17 values remain indicative on display («tarif indicatif,
selon les dates», `price_verified=0`) until management confirms the
direct seasonal grid — including C10, whose base rate is
management-approved but whose seasonal variation is not yet set. No
seasonal prices, discounts, taxes or fees were invented (cleaning fee
default 0).

Note on dates: the May/Sep Booking.com observations are recorded as
observed seasons from the later evidence; the exact stay year was not
in the handoff and is not guessed here.

## What was changed (staging)

- `lib/seed.ts` — `BOOKING_PRICE_SNAPSHOT['centrico-10']`: 1436 → 700;
  `PRICE_SOURCE_STATUS` now distinguishes `verified-booking` (13),
  `management-approved` (C10), `unverified-booking-observed-not-applied`
  (C6) and `unverified-no-booking-price` (C7, C12), each with source
  text. One-time marker `price_c10_management_2026_12_15` in
  `applyManagementFacts` updates an existing DB's C10 row to 700 on
  next boot and never clobbers later admin edits. **It applies to
  whichever environment receives this code** — production must only
  receive it through an explicitly approved deploy.
- Tests — `tests/pricing-integrity.ts`, `tests/management-facts.ts`,
  `tests/assistant.ts`, `tests/phase2-backend.ts` updated to C10 = 700
  and the new status split (assistant budget ≤700 now includes C10).
- Docs — this file; addenda in `docs/PRICING-INTEGRITY-AUDIT-2026-12-15.md`
  and `docs/PRICE-POLICY-BOOKING-2026-12-14.md`. Historical docs
  (PRICE-CORRECTION, OWNER-ALIGNED-EXECUTION) keep 1,436 as history.

## Verification (evidence)

- `tests/pricing-integrity.ts` 17/17 — exact 17 base prices, status
  split 13/1/1/2, C6/C7/C12 unchanged, C10 2n = 1,400 / 7n = 4,900,
  real `quotePrice` C10 2 nights = **1,400** (700×2 + cleaning 0),
  quote total = Σ nightly + cleaning only, confirmation stores the
  same `totalMad`.
- `tests/management-facts.ts` 31/31; `tsc --noEmit` clean.
- Synthetic temp-DB run: fresh seed C10 = 700; simulated pre-existing
  DB (C10 = 1,436, marker absent) → migration changed **only**
  `centrico-10: 1436->700`; admin edit after marker preserved;
  real `createBookingRequest` for C10, 2 nights → stored reservation
  `nights=2, total_mad=1400`, status `PENDING_ADMIN_CONFIRMATION`.

## Open items (owner/management)

1. Approve production deploy when ready (prod still shows 1,436).
2. C6: approve reconciling 669 to the Booking.com-based value
   (from 714, May) or set a management rate.
3. C7/C12: no Booking.com listing — management rate or keep flagged.
4. Seasonal grid for all 17 (summer higher than base) — not invented.
