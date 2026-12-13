# Regression Lane C — Dates (FR/AR/EN/ES) + llms.txt (2026-12-13, ~19:45–19:57 UTC)

Read-only QA of the un-deployed senior-audit lane A date fixes + llms.txt
Markdown links. **No code modified, nothing deployed.** Local server on
port 3213 (`DATABASE_URL` unset, `DATABASE_PATH` = copied DB in /tmp, so the
one test booking never touched real data), Playwright/Chromium
(`~/workspace/n8n/node_modules/playwright`, browser TZ `Africa/Casablanca`
unless stated), plus API probes. "Today" during the run: **2026-12-13**
(Casablanca = UTC that day per ICU; June is GMT+1).

**Interference note:** parallel lanes were running servers on 3211/3212 and
rebuilding the shared `.next` mid-run (BUILD_ID disappeared ~19:47, new build
19:52; load avg ~5.5 on 1.5 CPU). Symptoms: ES home first timed out (passed
on retry), one CSS MIME console error from a deleted build asset, browser
navigations up to ~45 s. Date/llms source files did not change during the run
(`ReservationForm.tsx` 19:27, `public/llms.txt` 19:38, `next.config.mjs`
19:38). The server was restarted once on the 19:52 build for the TZ section;
results were consistent across both builds.

## Verdict summary

| Area | Verdict |
|---|---|
| Date selection, defaults, auto-checkout, mins (3 forms × 4 langs) | ✅ PASS |
| Localized displayed formatting (readbacks/summary/results/confirmation) | ✅ PASS |
| Same-day checkout blocked ×3 forms | ✅ PASS (blocked) / ⚠️ site-localized message never shown (bug C-1) |
| Reversed / past dates rejected | ✅ PASS (blocked) / ⚠️ same localization caveat in search+unit |
| >90 nights | ✅ PASS localized in all 3 forms + API |
| Bad/impossible URL dates | ✅ PASS sanitized |
| Guest caps (adults/children re-cap, unit switch, URL guests) | ✅ PASS |
| API validation localized FR/AR/EN/ES | ✅ PASS (one cosmetic code bug C-3) |
| Timezone: stored/displayed dates don't shift | ✅ PASS (one edge bug C-2) |
| llms.txt structure + 17 links | ✅ PASS local + live targets; live file itself still old version |

## DATES — browser (Playwright, Casablanca TZ)

Forms: home `AvailabilitySearch` (`#s-in/#s-out`), unit panel
`UnitBookingPanel` on centrico-5 cap 3 (`#u-in/#u-out`), reservation
`ReservationForm` (`#r-in/#r-out`). All four languages ran the same script.

| # | Test | Result | Evidence |
|---|---|---|---|
| D1 | Defaults +7/+9, check-in `min`=today, checkout `min`=check-in+1 | ✅ PASS ×4 langs ×3 forms | in `2026-12-20`, out `2026-12-22`, inMin `2026-12-13`, outMin `2026-12-21` everywhere |
| D2 | Set check-in 2027-01-12 → checkout auto +2, outMin = +1 | ✅ PASS ×4×3 | out `2027-01-14`, outMin `2027-01-13` |
| D3 | Readback formatting 2027-01-12→14 | ✅ PASS | FR `mar. 12 janv. 2027` / `jeu. 14 janv. 2027 · 2 nuits`; AR `الثلاثاء، 12 يناير 2027` / `الخميس، 14 يناير 2027 · 2 ليالٍ`; EN `Tue, 12 Jan 2027` / `Thu, 14 Jan 2027 · 2 nights`; ES `mar, 12 ene 2027` / `jue, 14 ene 2027 · 2 noches`. Identical in search, unit panel, reservation readbacks + summary card |
| D4 | Search valid submit | ✅ PASS ×4 | 17 results; summary localized, e.g. AR `17 شقق شاغرة في تقويمنا (قيد التأكيد) من الثلاثاء، 12 يناير 2027 إلى الخميس، 14 يناير 2027 · 2 ضيوف` |
| D5 | Same-day checkout (fill out = in, submit) ×3 forms | ✅ blocked / ⚠️ not site-localized | Value accepted into field but `validity.rangeUnderflow=true`, submit never fires, **no `.form-error`** in any form/lang; only the browser's native bubble (`Value must be 01/13/2027 or later.` in this Chromium) — language follows the guest's browser UI, not the page. See C-1 |
| D6 | Reversed checkout (out < in) search | ✅ blocked / ⚠️ same as D5 | Native `min` validation, no site error shown |
| D7 | Past check-in search + unit panel | ✅ blocked / ⚠️ same as D5 | `rangeUnderflow`, no site error; checkout not auto-adjusted (stayed at previous future date) |
| D8 | Past check-in reservation | ✅ PASS localized | Quote error + submit disabled ×4, e.g. ES `La fecha de llegada no puede estar en el pasado. Puede modificar sus fechas arriba.` |
| D9 | 91 nights, unit panel | ✅ PASS localized ×4 | e.g. FR `Séjour trop long : 90 nuits maximum…`, AR/EN/ES equivalents |
| D10 | 91 nights, search | ✅ PASS localized ×4 | Same messages as D9 |
| D11 | 91 nights, reservation (typed and via URL) | ✅ PASS localized ×4 | Quote error shown, submit disabled |
| D12 | Guest options | ✅ PASS | Search 1–5; unit panel 1–3 (= capacity); reservation adults 1–capacity, children 0–(capacity−adults) |
| D13 | Children re-cap: cap-3, adults 1 + children 2 → adults 3 | ✅ PASS ×4 | children 2→0, children options `[0]` (lane A A2 fix verified) |
| D14 | Unit switch re-cap: cap-5 adults 5 → centrico-5 (cap 3) | ✅ PASS ×4 | adults 5→3, children 0, adults options 1–3 |
| D15 | Confirmation page dates | ✅ PASS | FR `Du ven. 22 janv. 2027 au dim. 24 janv. 2027 · 2 nuits · 3 voyageurs`; AR equivalent; impossible URL dates (`2027-02-31`) ignored — page shows stored DB dates |

### Bad URL dates (reservation, browser + SSR cross-check)

| Case | Result |
|---|---|
| Valid `2027-01-12→14` | ✅ kept as-is |
| Past both / past in + future out | ✅ → defaults `2026-12-20→22` |
| Reversed `01-14→01-12` | ✅ check-in kept, checkout → `2027-01-16` (+2) |
| Same-day `01-12→01-12` | ✅ checkout → `2027-01-14` (+2) |
| Impossible in `2027-02-31` | ✅ → defaults (no "3 mars" rollover; readback sane) |
| Impossible out `2027-02-30` | ✅ check-in kept, checkout → +2 |
| Garbage / empty / no params | ✅ → defaults, first unit, adults 2 |
| Today check-in `2026-12-13→14` | ✅ kept |
| 91-night URL | ✅ kept but localized quote error + submit disabled |
| `guests=99` / `guests=5` on cap-3 | ✅ adults capped to 3 after hydration (SSR transient: state 10, no selected option — see C-4) |
| `guests=0` / `abc` / `2.5` | ✅ adults 2 / 2 / 2; `guests=-3` → adults 1 |
| Bad unit slug | ✅ falls back to first unit |
| AR impossible, ES reversed | ✅ same sanitization |

## DATES — API (129 probes, local server)

`POST /api/availability` (14 date cases × 4 langs + guest cases) and
`POST /api/bookings` (invalid dates 9×4, capacity 6×4, 1 valid create +
duplicate on the copied DB). Distinct `x-forwarded-for` per probe to stay
under local rate limits.

| Case | Result |
|---|---|
| Valid +7/+9, today 1-night, exactly 90 nights, leap `2028-02-29` | ✅ 200, 17 results, correct `nights` |
| Past check-in | ✅ 400 `PAST_CHECKIN`, localized ×4 (FR `La date d’arrivée ne peut pas être dans le passé.` / AR / EN / ES) |
| Same-day, reversed | ✅ 400 `INVALID_RANGE` localized ×4 (…`1 nuit minimum`…) |
| `2027-02-31`, checkout `2027-02-30`, `2027-02-29`, garbage, empty, `12/01/2027` | ✅ 400 `INVALID_DATE` localized ×4 |
| 91 nights | ✅ 400 `STAY_TOO_LONG` localized ×4 |
| Availability guests 1/3/5/6/30 | ✅ 200; results 17/17/8/0/0 (capacity filter correct) |
| Availability guests 0/−1/31/2.5/`"2"`/null | ✅ 400 but code/message misleading — see C-3 |
| Bookings: all invalid-date cases | ✅ same codes/messages as availability ×4, no booking created |
| Bookings over capacity (cap-3: 3+1, 4+0) | ✅ 409 `CAPACITY` localized ×4 with `capacity:3` |
| Bookings adults 0 / children −1 / adults 21 / adults 2.5 | ✅ 400 `INVALID_FORM` localized ×4 |
| Valid booking create (AR, 2 adults + 1 child) | ✅ 201 `PENDING_ADMIN_CONFIRMATION`, AR message; duplicate → 200 same reference; stored row exactly `check_in 2027-01-22, check_out 2027-01-24, nights 2` — no shift |

## Timezone

| # | Test | Result |
|---|---|---|
| T1 | Server `todayCasablanca()` / `validateStayDates()` / `nightsBetween()` / `eachNight()` / `formatDateLang()` under `TZ=` UTC, Africa/Casablanca, America/New_York, Pacific/Auckland, Asia/Tokyo | ✅ PASS — byte-identical output in all five; explicit `Africa/Casablanca` zone, UTC-noon formatting, DST spans (EU/US) = 2 nights |
| T2 | Boundary instants | ✅ `2026-12-13T23:30Z→2026-12-13`, `2026-12-14T00:30Z→2026-12-14`; June (GMT+1) `2026-06-13T23:30Z→2026-06-14` |
| T3 | Browser readbacks for 2027-01-12 in Casa/UTC/NY/Auckland/Tokyo contexts | ✅ PASS — `Tue, 12 Jan 2027` everywhere, no shift |
| T4 | Defaults per browser TZ | ⚠️ Search defaults follow **guest-local** date (Auckland/Tokyo `2026-12-21→23` vs Casa `2026-12-20→22`); unit panel defaults are SSR Casablanca (`12-20→22`) in all zones; `min` stayed Casablanca today (`2026-12-13`) even in Auckland. Harmless but inconsistent — see C-2 |
| T5 | Casablanca-today check-in URL from east of Morocco | ❌ FAIL (low) — Auckland/Tokyo browser (already Dec 14) silently rewrites `checkIn=2026-12-13` (valid, server-accepted) to defaults `2026-12-21→23`. West side (NY) keeps it; if Casa has rolled over, server replies localized `PAST_CHECKIN` + submit disabled (graceful). See C-2 |
| T6 | DST `addDays` (search auto-checkout/min) NY 2027-03-13 & 11-06, Paris 2027-03-27 & 10-30 | ✅ PASS — +2/+1 exact across spring-forward and fall-back |
| T7 | Stored + confirmation-displayed dates | ✅ PASS — exact ISO in DB, localized display matches (D15) |

## LLMS.TXT

Local `public/llms.txt` (4,073 B, 75 lines), served by local server
byte-identical to disk.

| # | Test | Result |
|---|---|---|
| L1 | Accessible via local server | ✅ 200, `text/plain; charset=UTF-8` |
| L2 | Exactly one H1, first line | ✅ `# Centrico Hospitality — Tangier, Morocco`; then blockquote summary, 3 H2 sections — valid llms.txt/Markdown shape |
| L3 | Markdown links | ✅ **17** (sitemap, home, /ar, /en, /es, proprietes centrico-1/2, `/#collection`, appartements centrico-1/5/12/17, reservation, guide-tanger, guide-idrissia-bendiban, a-propos, contact); zero bare http URLs |
| L4 | Each link target — **local routes** | ✅ 17/17 return 200 on 127.0.0.1:3213 (sitemap `application/xml`, rest HTML); `id="collection"` anchor exists on home |
| L5 | Each link target — **live centrico.ma** (read-only GET) | ✅ 17/17 return 200, no redirects |
| L6 | Claimed pattern `centrico-1 … centrico-17` | ✅ all 17 unit pages 200 locally |
| L7 | Bare paths in text (not Markdown links): 4 segment landings + `/conditions`, `/annulation`, `/confidentialite` | ✅ all 7 return 200 locally — real routes, but not clickable/extractable as links (see C-5) |
| L8 | Live `https://centrico.ma/llms.txt` | ⚠️ 200 but still the **old** file (3,667 B, 0 Markdown links, bare URLs, `Cache-Control: public, max-age=0`) — expected until deploy |
| L9 | Cache header on fresh local build | ✅ `Cache-Control: public, max-age=604800, stale-while-revalidate=2592000` (first server, built before the config change, showed `max-age=0` — stale-build artifact, not a bug) |
| L10 | Honesty checks | ✅ postal code flagged unconfirmed, provisional units flagged, no invented prices; check-in/out times match confirmation page |

## Remaining bugs / notes (none blocking)

- **C-1 (low, UX/i18n)** Same-day/reversed/past in search + unit panel (and
  same-day submit in reservation) are blocked only by native `min`
  validation; the localized `dateError`/`panelDateError`/`errDates` strings
  in `lib/i18n/dict.ts` are unreachable via the UI because native validation
  preempts `onSubmit`. A guest whose browser UI language ≠ page language
  (e.g. AR page, EN browser) gets a foreign-language bubble and no site
  error. Fix direction: `noValidate` + rely on the existing client checks,
  or `onInvalid` handler. Files: `components/AvailabilitySearch.tsx`,
  `components/UnitBookingPanel.tsx`, `components/ReservationForm.tsx`.
- **C-2 (low, TZ edge)** Reservation URL sanitization compares against the
  **browser-local** today (`ReservationForm.tsx` `todayIso`), so guests east
  of Morocco (Asia/Oceania, already tomorrow) silently lose a valid
  Casablanca-today check-in link (rewritten to +7/+9). Search defaults also
  use guest-local date while unit-panel defaults/`min` use Casablanca.
  Fix direction: pass server Casablanca today into the form (as
  `ApartmentView` already does for the panel) and sanitize/default against it.
- **C-3 (cosmetic, API)** `POST /api/availability` maps *any* zod failure to
  `code: INVALID_DATE` / "Invalid dates" — including `guests: 0/31/2.5`.
  Misleading for API consumers; UI never sends those. File:
  `app/api/availability/route.ts:59`.
- **C-4 (cosmetic)** `guests=99` on a cap-3 unit: SSR renders adults state 10
  with no matching `<option>`; hydration effect caps to 3. Final state
  correct; possible hydration warning/flash. File:
  `components/ReservationForm.tsx` (initial adults clamp 10, capacity effect).
- **C-5 (llms improvement)** 7 real routes are bare paths, not Markdown
  links (segment landings ×4, terms/cancellation/privacy). Converting them
  would raise extractable links 17 → 24. File: `public/llms.txt`.
- **Deploy reminder:** live llms.txt + live date behaviour are still the old
  build; everything above is local-only until the approved deploy, after
  which L8/L9 and the confirmation fix should be re-verified live.

## Files involved

`components/AvailabilitySearch.tsx`, `components/UnitBookingPanel.tsx`,
`components/ReservationForm.tsx`, `components/views/ReservationViews.tsx`,
`components/views/ApartmentView.tsx` (SSR panel defaults), `lib/booking.ts`
(`validateStayDates`, `todayCasablanca`, `STAY_DATE_MESSAGES`),
`lib/i18n/index.ts` (`formatDateLang`), `lib/i18n/dict.ts` (form errors),
`app/api/availability/route.ts`, `app/api/bookings/route.ts`,
`public/llms.txt`, `next.config.mjs` (llms cache header).
Test scripts/logs kept in /tmp (`lane-c-api.*`, `lane-c-pw*.log`, `lane-c-tz.ts`).
