# CENTRICO regression QA — Lane A: Booking confirmation (2026-12-13)

Read-only lane: no code modified, nothing deployed, prod bookings/DB untouched.
Local server only, against a throwaway copy of the local SQLite DB.

## Method / environment

- DB copied via SQLite backup API (read-only source) to `/tmp/centrico-lane-a.db`;
  server run with `DATABASE_URL` unset + `DATABASE_PATH=/tmp/centrico-lane-a.db`
  (supported in `lib/db.ts:45`), `next start -p 3211`, existing `.next` build
  `l77yDVRpflptrcqnqbS8E` (built 19:36 UTC).
- No rebuild: the booking fix files (`lib/booking.ts`, `components/views/ReservationViews.tsx`,
  both 19:24 UTC) predate the build, so the build contains the fix.
  `app/globals.css` was modified 19:38 UTC (after the build) — consistent with the
  parallel PageSpeed Phase 1 agent editing hero/CSS files. It did not interfere
  with this lane; the running build simply doesn't include that CSS change yet.
- Two test bookings created via `POST /api/bookings` on the test DB only:
  - B1: `centrico-1`, 2027-03-10 → 2027-03-13, 2 adults + 1 child, guest "QA LaneA One"
  - B2: `centrico-3`, 2027-04-05 → 2027-04-07, 1 adult + 0 children, guest "QA LaneA Two"
- Cleanup done: server killed (port 3211 closed), test DB + temp files deleted.
  Local prod DB verified untouched afterwards (0 reservations, as before).

## Results

| # | Test | Result | Evidence |
|---|------|--------|----------|
| 1 | Reference format | PASS | B1 `CTR-BD04…14F8`, B2 `CTR-9A1C…6DD9` — both match `^CTR-[0-9A-F]{16}$`; HTTP 201 both, `status: PENDING_ADMIN_CONFIRMATION`, `duplicate: false` |
| 2 | Reference uniqueness | PASS | Two bookings → two different references |
| 3 | Confirmation retrieves correct booking (B1) | PASS | `GET /reservation/confirmation?ref=<B1>` → 200, page text: «Votre référence de demande CTR-BD04…14F8 / Centrico 1 — Confort & Luxe au Centre — CENTRICO 1 / Du mer. 10 mars 2027 au sam. 13 mars 2027 · 3 nuits · 3 voyageurs / Total estimé : 2 055 MAD» |
| 4 | Confirmation retrieves correct booking (B2) | PASS | 200, «Centrico 3 — Idrissia — CENTRICO 1 / Du lun. 5 avr. 2027 au mer. 7 avr. 2027 · 2 nuits · 1 voyageur»; no total line (quote `totalMad: null` — honest, no fabricated price) |
| 5 | Refresh works | PASS | Second identical GET of B1 confirmation → 200, identical reference/unit/dates/guests/total |
| 6 | Second booking not shown under first reference (and vice versa) | PASS | B1 page contains no B2 reference, no B2 dates (5/7 avr. 2027), no «Centrico 3 — Idrissia»; B2 page contains no B1 reference or dates |
| 7 | Customer + apartment + dates + guests match submitted data | PASS | DB rows in test DB match submissions exactly (unit slug, check-in/out, adults/children, nights, total, guest name/phone). Page shows apartment/dates/guests/nights/total from the DB record. Guest name/phone/email are deliberately NOT rendered on the public page (PII-safe by design, `getPublicReservationByReference` returns no PII) — verified absent from both pages |
| 8 | Invalid well-formed reference `CTR-0000000000000000` | PASS | 200 with honest no-reference state («…conservez la référence affichée à l'envoi. Pour toute question, écrivez-nous sur WhatsApp.»); no booking data, no reference echoed as valid, WhatsApp link carries no reference |
| 9 | Malformed reference `CTR-XYZ` | PASS | Same no-reference state, 200, no leak |
| 10 | Unknown legacy 6-hex reference `CTR-AB12CD` | PASS | Same no-reference state (parser still accepts legacy form for old reservations, lookup simply finds nothing) |
| 11 | No reference param | PASS | Same no-reference state, 200 |
| 12 | Lowercase reference | PASS | `?ref=ctr-bd04…` normalized by `parseBookingReference()` → correct B1 booking shown |
| 13 | Tampered URL params (`unit`, `checkIn/out`, `guests=9`, `nights=7`, `total=1` + valid B1 ref) | PASS | Page ignores them; shows real DB values (Centrico 1, 10→13 mars 2027, 3 voyageurs, 2 055 MAD) |
| 14 | WhatsApp CTA carries reference | PASS | wa.me href on B1/B2 confirmation pages contains the booking reference (the pre-fix bug dropped it) |
| 15 | EN confirmation | PASS | `/en/reservation/confirmation?ref=<B1>` → 200, «Your request reference CTR-BD04…14F8 / Centrico 1 — Comfort & Luxury in the Centre — CENTRICO 1 / From Wed, 10 Mar 2027 to Sat, 13 Mar 2027 · 3 nights · 3 guests / Estimated total: MAD 2,055» |

Note: «Centrico 1» text appearing on invalid-reference pages is the site nav
label («Centrico 1 · Idrissia»), not booking data — verified in context.

## Remaining bugs / observations

- No functional bugs found in this lane. The A1 fix (`parseBookingReference()`
  in `lib/booking.ts`, used by `ConfirmationView` in
  `components/views/ReservationViews.tsx`) works end-to-end locally.
- Minor UX (not a leak): on an invalid/unknown reference the page lead still
  reads «Votre demande a bien été enregistrée. Elle est en attente de
  confirmation…» before the no-reference line — a guest landing there with a
  mistyped reference could briefly think a booking exists. Consider a distinct
  lead for the no-reference state.
- Invalid references return HTTP 200 (soft state) rather than 404 — acceptable
  for a guest-facing page, noted for completeness.
- Live site still has the pre-fix behaviour until deploy (per
  `docs/SENIOR-AUDIT-2026-12-13.md`, deploy awaits user approval) — this lane
  verified local code only.

## Files involved

- `lib/booking.ts` — `REFERENCE_RE`, `parseBookingReference()`, `newReference()`,
  `getPublicReservationByReference()`, `createBookingRequest()`
- `components/views/ReservationViews.tsx` — `ConfirmationView`
- `app/reservation/confirmation/page.tsx` (+ `ar/`, `en/`, `es/` variants)
- `app/api/bookings/route.ts` — booking creation endpoint used for test data
- `lib/db.ts` — `DATABASE_PATH` support used for test-DB isolation
