# CENTRICO — Critical Fixes Regression Test (2026-12-13)

Senior QA, read-only: no code modified, nothing deployed, production DB/bookings
untouched (isolated copied SQLite DBs, local servers on ports 3211–3213, all
stopped and test DBs deleted after). Fixes under test are the local un-deployed
senior-audit fixes (`docs/SENIOR-AUDIT-2026-12-13.md`). Lane evidence:
`regression-lane-a-booking.md`, `regression-lane-b-mobile-a11y.md` (+7 viewed
screenshots in `docs/regression-screenshots/`), `regression-lane-c-dates-llms.md`.

**Verdict: 4 of 5 fix areas PASS. One real remaining bug: burger menu still
unreachable at 320px (and 340px) — the 360px fix works. Plus 8 low/cosmetic
issues. Nothing else blocking. Live centrico.ma still runs pre-fix code until
deploy is approved.**

Interference note: the parallel PageSpeed Phase 1 agent edited
`app/globals.css` (19:38 UTC) and rebuilt the shared `.next` mid-run
(wiped ~19:47, back 19:48–19:52). Affected sweeps were discarded and re-run;
burger and date/llms results were identical across both builds. The v3-num
contrast claim (5.14:1) is true on the newer build, 4.65:1 on the older one.

## 1. Booking confirmation reference lookup — PASS (15/15)
Files: `lib/booking.ts` (`parseBookingReference`, `newReference`,
`getPublicReservationByReference`), `components/views/ReservationViews.tsx`,
`app/reservation/confirmation/page.tsx` (+ar/en/es), `app/api/bookings/route.ts`,
`lib/db.ts`.
- Create test booking: PASS — two bookings via `POST /api/bookings`, HTTP 201,
  `PENDING_ADMIN_CONFIRMATION`.
- Unique reference: PASS — `CTR-BD04…14F8` and `CTR-9A1C…6DD9`, both match
  `^CTR-[0-9A-F]{16}$`, distinct.
- Confirmation retrieves correct booking: PASS — B1 «Centrico 1 … Du mer.
  10 mars 2027 au sam. 13 mars 2027 · 3 nuits · 3 voyageurs · Total estimé :
  2 055 MAD»; B2 Centrico 3, 5→7 avr. 2027, 2 nuits, 1 voyageur, no total
  line when quote total is null (honest, nothing fabricated).
- Invalid reference: PASS — well-formed unknown, malformed `CTR-XYZ`, unknown
  legacy `CTR-AB12CD`, missing param: all honest no-reference state, no data
  leaked, WhatsApp link carries no reference.
- Refresh: PASS — identical 200 on repeat GET.
- No accidental other booking: PASS — B1 page contains no B2 ref/dates/unit
  and vice versa; tampered URL params ignored in favour of DB values;
  lowercase reference normalized and works.
- Customer/apartment match: PASS — DB rows match submissions exactly; guest
  PII deliberately absent from the public page. WhatsApp CTA now carries the
  reference (the pre-fix bug). EN confirmation correct.
- Minor: invalid-reference page lead still says «Votre demande a bien été
  enregistrée…» before the no-reference line — could briefly mislead a guest
  with a mistyped reference. Invalid refs return 200 (soft state), not 404.

## 2. Mobile navigation — FAIL at 320/340px, PASS ≥360px
Files: `app/globals.css` (header media blocks ~lines 2307/2322),
`components/Chrome.tsx`.
- Burger geometry (header row fixed-width ≤360: brand x24 w107, language pill
  x145 w156, burger x317→361): **320px = 3px visible FAIL (no burger in
  screenshot), 340px = 23px FAIL**, 360px FR/AR = 43/44px PASS (1px clipped),
  375/390/430 fully visible (14/24/24px margin).
- Root cause in source: the B2 `@media(max-width:560px)` block (padding 14,
  gap 8, lang min-width 32) is overridden by the later B3
  `@media(max-width:1400px)` block (padding 24, gap 14, lang 36), which also
  matches mobile; measured values are exactly B3's. Suggested fix (not
  applied): reorder B2 after B3 or scope B3 to `min-width:561px`, re-verify
  320px (may still need a ≤340px trim).
- Menu open / close button / Esc (focus returns to burger) / link-click
  navigation: PASS at all widths FR+AR. Dialog role/aria-modal, focus to
  close button, aria-expanded toggles: PASS.
- Horizontal overflow: PASS — scrollWidth == innerWidth at 320–430 FR and
  360/390 AR; 0 console errors.
- Buttons/targets: PASS — menu links 51–52px, WhatsApp 72px; sticky bar on
  unit page 360×69, price untruncated, Réserver 103×44, WA 43×44.
- Minor: sticky bar covers footer bottom ~69px strip on unit pages (links
  clear); menu content 772>740 scrollable (call CTA half-visible initially);
  no aria-controls/dialog id, buttons lack `type="button"`; language links
  36×44 and slide bars 32×34 pass WCAG 2.5.8 AA, miss 44pt HIG.

## 3. Date formatting and validation — PASS (5 low issues)
Files: booking/search components + `lib/booking.ts` (see lane C report).
- FR/AR/EN/ES × 3 forms (search / unit panel / reservation): PASS — defaults
  +7/+9, check-in min=today, checkout min=check-in+1 (same-day blocked ×3),
  auto-checkout +2, localized readbacks identical everywhere (2027-01-12 →
  `mar. 12 janv.` / `الثلاثاء، 12 يناير` / `Tue, 12 Jan` / `mar, 12 ene`),
  valid search submit = 17 localized results.
- Guest caps: PASS — children re-cap on adults increase and unit switch
  (cap5→cap3) ×4 languages; API 409 `CAPACITY` localized ×4.
- Bad URL dates: PASS — past/impossible (`2027-02-31`)/garbage → defaults;
  reversed/same-day/impossible-checkout → check-in kept, checkout +2; 91-night
  URL → localized error + submit disabled; `guests=99/abc/2.5/-3` handled.
- API: PASS — past/same-day/reversed/impossible/91n all 400 localized ×4 on
  availability + bookings; today, exactly-90n, leap day accepted; stored dates
  exact, confirmation shows stored dates.
- Timezone: PASS — server validation/formatting byte-identical under 5 `TZ=`
  values; browser readbacks never shift in Casablanca/UTC/NY/Auckland/Tokyo;
  DST addDays exact.
- Low issues: C-1 same-day/reversed/past in search+unit panel blocked only by
  native `min` validation (localized strings unreachable; native bubble follows
  browser UI language). C-2 reservation URL sanitization uses browser-local
  today — guests east of Morocco (Auckland/Tokyo) silently lose a valid
  Casablanca-today check-in link. C-3 availability API maps any zod failure
  (e.g. `guests:0`) to `INVALID_DATE`. C-4 `guests=99` SSR transient
  adults=10, caps to 3 on hydration.

## 4. Text/background contrast + accessibility — PASS
Files: `app/globals.css`, `components/Chrome.tsx`, booking form components.
- Measured contrast: body 15.02:1; `--muted` #6f6353 = 5.25:1 on ivory
  (claim confirmed); `.v3-eyebrow` 5.14:1; `.v3-num` 5.14:1 #7c6238 on the
  19:48 build (claim confirmed; 4.65:1 on the pre-19:38 build). 33 automated
  scan flags <4.5:1 were all photo-overlay/alpha-pill false positives.
- Keyboard: PASS — order skip-link→brand→languages→burger→slides→CTAs→form,
  visible 2px focus outline everywhere; Esc closes menu, focus returns.
- Form labels: PASS — booking form 12/12 fields labelled (10 `label[for]` +
  2 wrapped checkboxes), autocomplete name/tel/email, heights 52–56px.

## 5. llms.txt — PASS (1 low issue)
File: `public/llms.txt`.
- Accessible locally and live; valid Markdown shape; exactly one H1.
- 17 Markdown links, **17/17 return 200 locally and 17/17 live on
  centrico.ma**; centrico-1…17 unit pattern all 200; fresh-build cache header
  `max-age=604800` verified. Live file is still the old bare-URL version
  (expected — fix un-deployed).
- Low: 7 real routes remain bare paths (segment landings,
  terms/annulation/confidentialite), all 200 but not Markdown links;
  converting gives 24 extractable links.

## Remaining bugs summary
1. **Burger unreachable at 320px (3px) and 340px (23px)** — CSS cascade order
   in `app/globals.css`. Only blocking item; affects very small phones.
2. Invalid-reference confirmation lead wording (misleading first line).
3. Date low issues C-1…C-4 above.
4. llms.txt 7 bare-path routes.
5. Mobile minors: sticky bar over footer strip, menu scroll, aria-controls /
   button type, sub-44pt language/slide targets.
6. Everything above is local-only: live guests still hit the pre-fix
   confirmation page and 360px menu until deploy is approved.

No changes made, nothing deployed — awaiting approval.
