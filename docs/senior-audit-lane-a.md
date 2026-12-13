# Senior Audit — Lane A: Booking / Date / Forms (2026-12-13)

Scope: booking form, booking bar/search, unit booking panel, date picker +
intl formatting (FR/AR/EN/ES), check-in/out validation, guest capacity,
reservation API payload, admin notification path, availability logic,
WhatsApp deep links, localized form errors, console errors on booking pages.
**No deploy/push.** Local fixes only; `globals.css` and SEO files untouched.
Manual confirmation + pay-on-arrival preserved; instant/payment flags stay OFF.

## How it was audited (evidence, not assumptions)

- **Live** `https://centrico.ma` via curl (read-only + invalid payloads only —
  no live booking created): valid availability (17 units, all available for
  2027-01-12→14, 2 guests), past check-in (AR), 91 nights (ES), same-day
  checkout (EN), 6 guests (empty result), `2027-02-31`, booking without
  consent (EN), over-capacity booking (ES).
- **Local Playwright** (Chromium, production build of an isolated copy in
  `/tmp` on a copied DB, so test bookings never touch real data):
  reservation form 4 languages × 390/1440, home search 4 languages mobile,
  unit panel (ES), capacity interaction, bad URL dates, full AR mobile
  booking E2E → confirmation → DB/notification rows.
- **Code + DB inspection**: `lib/booking.ts`, `lib/notify.ts`,
  `app/api/bookings|availability|confirmation`, the three form components,
  local DB settings (no SMTP host/user/from → email is `logged_only`).

Note: dev-mode Playwright was unusable (CSP blocks Next dev `eval`/HMR and
other lanes were rebuilding the shared `.next`); all browser evidence below
is from the production build. Console errors on booking pages in prod:
none from booking code (only the expected 400 log for the deliberate
91-night probe; `/icon.svg` 500 and media 404s were artifacts of the
isolated copy — icon is another lane's surface).

## Findings

| # | Issue | Evidence | Severity | Fix | Test |
|---|-------|----------|----------|-----|------|
| A1 | **Confirmation page never finds the booking.** View matched only legacy `CTR-[A-F0-9]{6}` while references are `CTR-<16 hex>` → every guest landed on the "no reference" state: no reference, unit, dates, total, and the WhatsApp CTA carried no reference. | `components/views/ReservationViews.tsx:105` vs `REFERENCE_RE` in `lib/booking.ts`; E2E after fix shows ref + summary + WA with ref | **Critical** | `parseBookingReference()` in `lib/booking.ts` (16-hex + legacy 6-hex), used by the view | lane-a: 3 ref checks + confirmation lookup; Playwright E2E (AR) |
| A2 | Adults↑ did not re-cap children: cap-3 unit, adults 1+children 2 → adults 3 left guests=5 > capacity, children select holding a value outside its options; only failed at server `CAPACITY`. | Code: clamp effect depended on `[capacity]` only; Playwright post-fix: children 2→0, options `[0]` | Medium | Clamp effect on `[adults, capacity]` in `ReservationForm` | Playwright interaction |
| A3 | Untrusted URL dates rendered as-is: past dates, reversed range, and `2027-02-31` (empty input + readback "3 mars 2027" via Date rollover) with submit enabled and availability stuck on "À vérifier". | Playwright pre-fix captures for all three cases | Medium | Strict `isDate` + sanitize initial dates in `ReservationForm` (invalid/past/reversed → +7/+9 defaults; valid URL dates untouched) | Playwright: 3 URL cases → sane defaults; SSR curl check |
| A4 | `formatDateLang` rolled impossible dates over (`2027-02-31` → "3 mars 2027") in readbacks/summaries/WhatsApp text. | Node + Playwright readback | Low | Strict calendar round-trip guard in `lib/i18n/index.ts` (returns input unchanged) | lane-a: format checks 4 langs + guard |
| A5 | Checkout picker allowed same-day checkout (`min = checkIn`) in all 3 forms → 0-night range selectable, only rejected later. | Playwright `outMin === checkIn` pre-fix | Low | `min = checkIn + 1` in `ReservationForm`, `UnitBookingPanel`, `AvailabilitySearch` | Playwright `outMin` = check-in+1 (search + form) |
| A6 | Unit panel hid the real rejection reason: 91-night/past dates showed generic "check failed" while the API returns a localized message (search already surfaced it). | Code + Playwright ES post-fix: "Estancia demasiado larga: 90 noches máximo…" | Low | Surface localized 400 in `UnitBookingPanel` | Playwright ES 91n + valid check |
| A7 | Reservation quote race + silent date rejection: debounced quote fetch had no sequence guard (live API answers in 1.6–4.8 s, first hits timed out >25 s on cold start), so a slow earlier response could overwrite the quote for the dates on screen; a 400 date rejection showed silent "to verify" with submit enabled. | Live curl timings; code inspection | Medium | Sequence guard (`quoteSeq`) + localized date-error quote state that blocks submit until dates change; client submit also rejects past/>90 up front | Code + tsc; E2E quote flow |
| A8 | Admin "new request" notification lacked guests + phone (triage needed opening the reservation). | DB row inspection pre-fix | Low | Body now: unit, dates, nights, guests, phone | lane-a notify check; E2E DB row |

## Verified correct (no change)

- **Server date validation** (live + local): past check-in, checkout ≤
  check-in, >90 nights, impossible dates all 400 with localized messages in
  FR/AR/EN/ES; today check-in and exactly-90-nights accepted
  (`validateStayDates`, Casablanca "today", strict calendar check).
- **Capacity**: units cap 3–5; search guest select 1–5 matches; search
  filters `capacity ≥ guests` (6 guests → 0 results live); booking
  over-capacity → 409 localized `CAPACITY` with the cap. Min-stay enforced
  in search + booking (`MIN_STAY`); all units currently `min_stay = 1`.
- **Payload → DB → admin**: payload carries `unitSlug`, dates,
  adults/children, `lang`, consent, attribution; property derived
  server-side from the unit. E2E row: `PENDING_ADMIN_CONFIRMATION`,
  `booking_mode=request`, `payment_status=unpaid`, payment record
  `due/cash_at_arrival/due_at_arrival`. Admin dashboard notification
  `sent` (new_request); guest email `logged_only` — **SMTP is not
  configured** (no host/user/from in settings, no `SMTP_PASSWORD`), and the
  system honestly never claims it was sent. No admin *email* alert exists
  (dashboard center only).
- **Availability logic**: unexpired pending hold blocks; confirmed blocks;
  admin blocks and external (iCal) reservations block; checkout day is free
  for the next guest (exclusive); expired holds swept on read; approval
  re-checks conflicts in-transaction. Conflict details (other references)
  never leak to the public API.
- **Intl formatting**: readbacks correct in 4 languages at 390 + 1440, zero
  horizontal overflow, `dir=rtl`/`lang=ar-MA` on AR. Examples for
  2027-01-12: `mar. 12 janv. 2027` / `الثلاثاء، 12 يناير 2027` /
  `Tue, 12 Jan 2027` / `mar, 12 ene 2027`. Native date inputs carry
  `lang={lang}` (picker UI itself follows the guest's browser locale —
  platform behaviour, readback line is the localized guarantee).
- **WhatsApp**: all deep links `wa.me/212660021117` (matches
  `whatsapp_number` setting + displayed mobile), message localized with
  unit, formatted dates, guests, and reference on confirmation. The
  blank-fields template on unit pages ("Arrivée : / Départ : / Voyageurs :")
  is intentional — adjacent copy tells the guest to complete it.
- **Search**: 17 results in all 4 languages (mobile), available-first sort,
  honest "(à confirmer)" wording, request CTA pre-fills unit/dates/guests.
- **Flags**: instant booking / online payment / deposit default OFF and
  unset in DB; nothing in this lane changed them.

## Changed files

- `lib/booking.ts` — `parseBookingReference()`; admin notification body
  gains guests + phone.
- `components/views/ReservationViews.tsx` — confirmation uses
  `parseBookingReference()`.
- `components/ReservationForm.tsx` — strict `isDate`, URL-date
  sanitization, children re-cap on adults change, checkout `min+1`, quote
  sequence guard + localized date-error state, client past/>90 rejection.
- `components/UnitBookingPanel.tsx` — checkout `min+1`, localized 400.
- `components/AvailabilitySearch.tsx` — checkout `min+1`.
- `lib/i18n/index.ts` — `formatDateLang` impossible-date guard only.
- `tests/senior-audit-lane-a.ts` (new, 19 checks) + `test:lane-a` script
  in `package.json`.
- `docs/senior-audit-lane-a.md` (this file).

## Tests run

- `npm run test:lane-a` — **19 passed, 0 failed** (reference parsing, intl
  dates, payload→DB→notification, availability vs hold/confirmed/block/
  external, capacity, min-stay, WhatsApp AR message).
- `npm test` — 19/19. `npm run test:phase2` — 66/66.
  `npm run test:ultimate` — 51/51. `npx tsc --noEmit` — clean.
- Playwright prod-build E2E as described above (search ×4 langs, capacity,
  URL dates, unit panel ES, full AR booking → confirmation → DB rows).

## Remaining blockers / decisions for management (not fixed here)

1. **Deploy needed**: A1 (confirmation) affects every real booking on the
   live build until these fixes ship. No deploy done per instructions.
2. **SMTP unconfigured** → guest acknowledgment/confirmation emails are
   `logged_only`, never sent; admin is alerted only in the dashboard
   notification center (no admin email/push). Needs SMTP host/user/from +
   `SMTP_PASSWORD` env, or accept dashboard-only.
3. **Live API latency**: availability/bookings answered in 1.6–4.8 s warm,
   and the first probes timed out at 25 s (cold start). Quote/search UX
   tolerates it now, but it is a conversion risk — hosting decision.
4. **Admin manual entry rejects past check-ins** (walk-in/WhatsApp
   registration goes through the same `assertStayDates`): registering a
   guest who arrived yesterday, or backdating, is impossible. Policy
   decision — left unchanged.
5. Search guest select caps at 5 (= current max capacity). If management
   raises a unit's capacity above 5, the search select must grow with it.
6. Prices remain unverified/indicative on C1/C2/C4 and absent elsewhere
   ("selon les dates") — unchanged, per no-invented-prices rule.
