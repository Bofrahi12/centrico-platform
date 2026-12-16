# CENTRICO Phase 8 — Final Report (2026-12-16)

Staging branch `centrico-final-staging` only. Production read-only,
untouched. No DNS/hosting/DB/price/booking changes, no messages,
social, ads or GBP edits. Thierry booking untouched.

## 1. Implemented

### Availability speed (priority 1) — IMPLEMENTED ON STAGING
- **Baseline measured 2026-12-16** (POST /api/availability,
  2027-01-12→14, 2 guests, track:false, mobile UA, from this VM):
  production 8.63 / 10.05 / 12.21 s; staging 26.66 / 14.90 / 17.26 s.
- **Bottleneck (VERIFIED by code trace):** sequential remote-DB
  round-trips — cover-photos query (all 147 rows) → expire-pending
  probe → listUnits → only then 4 parallel set queries. Each
  round-trip to the hosted Postgres costs seconds, so the sequential
  chain dominated. No duplicate client calls (debounced 350 ms,
  sequence-guarded), rendering was not the bottleneck.
- **Fix (smallest safe):**
  - `lib/booking.ts` `searchAvailability`: ONE parallel batch of 5
    set-based queries (units + reservations/blocks/external/seasons
    scoped by active-unit subquery, no sequential id lookup).
  - Expire-pending sweep throttled to 60 s and non-blocking in
    search only. Safe because conflict logic already ignores holds
    past `hold_expires_at`; booking creation and admin decisions
    still sweep synchronously before any write.
  - `app/api/availability/route.ts`: cover photos fetched in
    parallel with the search, cover rows only; `unitSlug` narrows
    quote refreshes to the selected apartment.
  - `components/ReservationForm.tsx`: quote refresh sends unitSlug.
  - **Availability is never cached** — every answer is a fresh DB
    read; double-booking protection unchanged (transaction + unit
    row lock + conflict recheck at creation and approval).
- **Iteration measured on staging:** parallel batch alone still
  10.55–11.77 s warm (first call 72.55 s during deploy restart) —
  every hosted-DB query costs seconds, so query COUNT is the
  bottleneck. Final fix: ONE UNION ALL query (units + conflicts +
  seasons + cover photo) = one round-trip.
- **After (local, SQLite, same payload):** 0.056 s cold, 0.009–0.010 s
  warm, 17 results, totals exact (C1 1240, C2/C3 1470 MAD/2 nights),
  cover photos present; unitSlug returns exactly 1 result (C3, 1470).
  Staging after single-query deploy: 8.39–14.19 s warm from this VM,
  totals exact, unitSlug=1 result. **Root-cause refinement:** an
  invalid-date POST (rejected before any DB work) also took 12.49 s
  warm, /api/events POST 6.97–9.90 s, /api/bookings invalid POST
  7.50–9.32 s, while GET DB endpoints answer 0.84–0.88 s. The
  remaining latency is the POST/hosting path as measured from this
  VM, not query count; code-side query work is now one round-trip.
  Real-user timing needs GA4/field data or owner phone test.

### Organic / conversion / GA4 — VERIFIED, no risky change needed
- Existing pages already carry the Phase 1–7 work (titles, hreflang,
  internal links, official-site hero, price list with confirmed
  prices, manual-confirmation + pay-at-arrival copy x4, WhatsApp
  0660021117). No thin pages created; no keyword stuffing.
- Mobile journey: prices + CTA findable, form preserves entered
  data on validation failure (controlled state, never reset on
  error), loading/error/success messages localized x4, no instant
  confirmation claim. VERIFIED in code + phase5/7 tests.
- GA4 consent-aware events VERIFIED: `unit_view` (= apartment_view),
  `whatsapp_click`, `booking_form_start` (deduped via ref),
  `booking_request` (= booking_request_submit, no PII params).
  gtag loads only after consent; before consent nothing is sent.
  `booking_confirmed` NOT implemented — design: server-side event
  row written inside `decideReservation` approve transaction with
  dedupe key `confirmed:<reference>`, non-personal reference only,
  surfaced to GA4 only with visitor consent on the confirmation
  page; requires owner approval to activate (READY FOR OWNER
  APPROVAL). Dashboard exists (admin statistiques/croissance);
  zero vs not-yet-collected distinguished there; GA4 data itself
  NOT MEASURABLE YET (property created 2026-12-16, consent-gated).

## 2. Files changed
- `lib/booking.ts`, `app/api/availability/route.ts`,
  `components/ReservationForm.tsx`, `tests/phase8-2026-12-16.ts`,
  this report + `docs/CENTRICO-14-DAY-EXECUTION-PLAN.md`.
- Commit: staging branch push (hash in delivery report; a commit
  cannot contain its own hash).

## 3. Tests
- tsc clean; production build OK.
- phase8 14/14, phase7 14/14, phase5 15/15, SEO 42/42, assistant 9/9.
- Local availability accuracy: 17/17 results, exact 2-night totals,
  unitSlug narrowing exact. Submitted-booking E2E on staging and
  real-device checks: NOT VERIFIED this phase (no test booking
  created on shared staging DB).

## 4. Blockers / owner decisions
- Hosted Postgres round-trip latency (root infrastructure cause):
  owner/technician decision (DB co-location with app server).
- Production release of Phase 5+7+8: owner approval.
- GA4 `booking_confirmed` activation: owner approval.
- IG profile corrections, cancellation SLA/terms, Lt 54 vs 74:
  management (unchanged from Phase 5–7 checklists).

## 5. Expected impact (estimate)
Availability answer roughly 2–3× faster on hosted DB by removing
sequential stages; fewer abandoned searches on mobile. No ranking
or booking-count promise.

## 6. Production release package
- Exact changes: the 3 code files above (+ Phase 5 price list and
  Phase 7 hero/gating already on staging, if not yet released).
- Risks: low; semantics identical, no schema/price/policy change.
  Watch: tuple-IN photo query on Postgres (standard SQL), expire
  sweep throttling (display-only; writes still sweep).
- Rollback: revert the 3 files / redeploy previous commit; no DB
  migration to undo. Verify after release: availability timing x3,
  17 prices, Thierry CONFIRMED 1,470 MAD, cancellation pending.
