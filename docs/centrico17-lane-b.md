# CENTRICO 17 pilot — AUDIT LANE B (booking / WhatsApp / languages / gallery / perf / a11y)

Date: 2026-12-14 · Scope: read-only, staging only
(`https://centrico-staging.onrender.com/appartements/centrico-17` + `/ar|/en|/es`),
project `~/workspace/centrico-platform/`. No code edited except this doc.
**No test booking was created** (no public cleanup path; only invalid
booking probes that fail before insert — see §2). Duplicate-guard and
instant-booking paths are therefore code-audited, not live-proven.

Method: code read (booking panel/form/API, `lib/booking.ts`, WhatsApp,
i18n dict, Gallery, ImmersiveTour, LuxImage, globals.css) + live staging
curl probes (4 languages, availability/booking validation, 16 internal
links) + headless Chromium 153 via CDP at 360/390/430/768/1280 px
(overflow, console, network, keyboard/click interactions, screenshots
390 FR/AR + 360) + Lighthouse 13.8 mobile ×3 through the local proxy
bridge (proxy-distorted scores, see §7).

Unit facts used: Centrico 17, capacity **5**, 2 bedrooms, 65 m²,
Bendiban (CENTRICO 2), 8 photos, price snapshot **620 MAD/night**
(`lib/seed.ts:128,316`). Default panel dates on audit day:
2026-12-21 → 2026-12-23 (2 nights).

---

## 1. Verdict

Booking chain is honest and well-validated: capacity 5 is enforced in
UI, availability API and booking API; no surface claims "Available /
Confirmed" falsely — every language says *"free on the calendar — to be
confirmed by the administration"*; WhatsApp panel/sticky links carry
localized dates + guests to the right number with correct encoding;
4 languages are complete (415/415 keys) with real RTL; gallery + tour
work with keyboard, focus trap/return, room categories and counters;
no console errors, no broken links/images, no horizontal scroll at any
tested width; Lighthouse a11y 100, CLS 0.

Main risks: (1) the confirmation page ignores the real reservation
status, (2) availability search is N+1 and was observed at 17.8 s /
timeouts under concurrent load, (3) gallery auto-advance announces
itself to screen readers every 5.5 s.

## 2. Booking — working ✅

| Check | Evidence |
|---|---|
| Capacity 5 in panel UI | Guests select = 1–5 voyageurs only (`components/UnitBookingPanel.tsx`, `maxGuests=min(capacity,10)`); verified live at all 5 widths |
| Capacity 5 in reservation form | Adults 1–5, children capped so adults+children ≤ 5, re-capped when adults rise (`components/ReservationForm.tsx`); live AR prefill guests=5 → adults 1–5, children [0] |
| Capacity server-side | `POST /api/bookings` adults=6 → **409** `{"code":"CAPACITY","capacity":5}` localized EN; availability guests=6 → Centrico 17 absent (in fact `results: []`, no unit > 5) |
| Dates: past / reversed / 0 nights / >90 / impossible | `lib/booking.ts validateStayDates` (strict calendar date, Africa/Casablanca today, max 90). Live: past → 400 `PAST_CHECKIN` (AR), reversed → 400 `INVALID_RANGE` (ES), 91 nights → 400 `STAY_TOO_LONG` (EN), 2027-02-31 → 400 `INVALID_DATE` (FR), guests=0 → 400 |
| Nights + estimate | Live availability 21→23 Dec, guests=5: Centrico 17 `available:true, nights:2, totalMad:1240` (620×2, breakdown per night, minStay 1). Browser panel verify (<3 s on retest) shows « Libre au calendrier pour 2 nuits — à confirmer par l'administration — total estimé 1 240 MAD (tarif indicatif, selon les dates) » |
| No false Available/Confirmed | Panel `panelAvailableFor`, reservation `availYes`, confirmation badge/lead, API PENDING message — all 4 languages say request pending admin confirmation, payment on arrival (`lib/i18n/dict.ts`, `app/api/bookings/route.ts`). Form intro: « Cette demande n'est pas encore une réservation confirmée… » |
| Consent / phone / name | Consent required server-side (live: 400 `CONSENT_REQUIRED` AR); phone 9–15 digits both sides; name ≥2; email optional+validated; rate limit 10 bookings/h/IP, 60 availability/min/IP |
| Duplicate guard (code) | `createBookingRequest` (`lib/booking.ts`): same normalized phone (+212/06/00212 equal) + unit + dates in a live status → returns existing reference/status/total, `duplicate:true`, HTTP 200; unit-row lock serializes concurrent creates/approvals; conflicts rechecked inside transaction (confirmed, checked-in, unexpired pending holds, blocks, external iCal reservations) |
| Default status | Flags off ⇒ `PENDING_ADMIN_CONFIRMATION`, 24 h hold, auto-expire sweep frees dates; instant-confirm only if flag + verified price + fresh channel sync (code) |
| Prefill hand-off | Panel/sticky → `/reservation?unit=centrico-17&checkIn=…&checkOut=…&guests=…` (locale-prefixed); stale/past/reversed URL dates fall back to +7/+9 (live-verified), valid dates/guests preserved (live AR) |
| Confirmation integrity | Page renders unit/dates/guests/total **only from DB by reference** (64-bit `CTR-<16 hex>`), fabricated ref → honest no-reference state (`components/views/ReservationViews.tsx`) |
| Estimate honesty | `priceVerified:false` on staging, yet total shown — always labelled *estimé / indicatif, selon les dates* in panel, summary and confirmation. Acceptable, see B11 |

## 3. WhatsApp — working ✅ (one gap, B4)

- Number: all 8 live links per language → `wa.me/212660021117`
  (setting `whatsapp_number`, default in `lib/whatsapp.ts`).
- Encoding: `encodeURIComponent` everywhere; Arabic UTF-8 %-encoded,
  newlines `%0A`, bullets/accents intact after decode in FR/AR/EN/ES.
- Panel + sticky bar rebuild the message client-side from the chosen
  dates/guests, localized date format per language, e.g. AR
  « الوصول: الاثنين، 21 دجنبر 2026 · المغادرة: الأربعاء، 23 دجنبر 2026 ·
  الضيوف: 2 »; CDP guest change to 5 → « Voyageurs : 5 » in the href.
- Message asks to confirm availability (« Merci de me confirmer la
  disponibilité ») — never claims a confirmed reservation.
- Confirmation page WhatsApp carries property, unit, dates, guests,
  estimated total and reference (code).

## 4. Languages / RTL — working ✅

- `lib/i18n/dict.ts`: **415 keys × FR/EN/AR/ES, 0 missing, 0 extra,
  0 empty, 0 long strings identical to FR**; placeholder parity clean
  except AR singular specs (`غرفة نوم واحدة` etc., intentional, no `{n}`).
  `npx tsc --noEmit` clean.
- Live: `<html lang="fr-MA" dir="ltr">`, `ar-MA dir="rtl"`, `en`,
  `es-ES`; titles, price (« dès 620 MAD / nuit », « ابتداءً من 620 درهم /
  ليلة », "from MAD 620 / night", « desde 620 MAD / noche »), specs,
  gallery chips, tour, panel all localized; hreflang fr/ar/en/es +
  x-default present (canonicals point to centrico.ma, staging sends
  `X-Robots-Tag: noindex` — correct).
- AR 390 screenshot: layout fully mirrored (header, breadcrumb,
  sticky bar with WhatsApp left / price right), Arabic typeface loads,
  numerals/dates readable. Tour arrows/dots are RTL-aware in code.

## 5. Gallery + tour — working ✅

- 8/8 photos classified (`lib/editorial.ts:50`): living, terrace,
  bedroom×3, bathroom, entrance, kitchen → 7 room chips
  (Toutes/Séjour/Terrasse/Chambre/Cuisine/Salle de bain/Entrée).
  Filter truly restricts next/prev/auto-advance; CDP: Chambre chip →
  3/8, next → 7/8, next → 8/8 (bedrooms only). Counter `1 / 8`,
  caption per room, `aria-pressed` on chips/thumbs.
- Lightbox (CDP): opens as `role=dialog aria-modal`, focus lands on
  close, ArrowRight advances (2/8→3/8), Escape closes and **returns
  focus to the mosaic button**. Code also: focus trap, swipe >56 px,
  pinch zoom ≤3.5×, drag pan, double-click zoom, zoom +/− button,
  fullscreen button (« Plein écran » present; actual fullscreen entry
  not exercised in headless), filmstrip, neighbour preload.
- Mosaic swipe (48 px, horizontal-dominant, click suppression),
  auto-advance 5.5 s paused by hover/focus/lightbox/hidden tab/
  offscreen/reduced-motion/20 s after manual nav (see B3).
- Tour: 6 room cards (living, bedroom, kitchen, bathroom, terrace,
  entrance — first photo per room; opener = entrance photo 6, settles
  into living photo 1). CDP: viewer opens 1/6, ArrowRight → 2/6,
  Escape closes, focus returns to card. Swipe follows finger with
  spring-back, RTL arrows, dots with `aria-current`, reduced-motion
  static fallback, reserve CTA scrolls to the existing booking panel.
- Images: 31 `<img>` on page, 0 broken, 0 missing alt (10 empty alt =
  thumbs/preloads inside labelled buttons / `aria-hidden` — correct),
  30 lazy + 1 eager (hero LCP), all WebP srcset 480/828/1280/1600
  with `sizes`. Source photos 1440×1920 portrait (×6), 1440×1072,
  1440×1538; 480w variants 15–27 KB.

## 6. Responsive / a11y — working ✅

- CDP 360/390/430/768/1280: `documentElement.scrollWidth ==
  innerWidth` everywhere, **no horizontal scrolling** (overflow-x
  clip; marquee/hero-crop overflow is inside clipping ancestors),
  sticky bar visible ≤960 px, hidden at 1280, guests/dates/tour/
  chips correct at every width. Screenshots 360/390 FR + 390 AR
  clean: header + language pill + burger fit, hero readable.
- Console: **0 errors/warnings**, network: **0 failed, 0 ≥400** at
  all widths; 16/16 sampled internal links HTTP 200 (incl.
  `/reservation?unit=centrico-17…`, icons).
- A11y: skip link, `:focus-visible` outline, labelled date/guest
  inputs, `role=status/alert` on panel results, dialog semantics +
  focus trap/return (gallery & tour), heading order sane (single h1),
  Lighthouse accessibility **100** (contrast, target-size, alt,
  labels, lang, viewport all pass).

## 7. Performance — mixed ⚠️

- Page GET (curl): 200 in 1.2–3.6 s per language (HTML 134–156 KB);
  CDP navigation TTFB 0.5–1.9 s, load 0.9–5.0 s, ~21–26 resources.
- Lighthouse mobile 390 (×3, local proxy rig — scores distorted per
  workspace lesson; CLS is the trustworthy metric): **perf 55/41/51
  (median 51), a11y 100, best-practices 100, CLS 0/0/0**, LCP
  3.7–4.0 s, FCP 3.1–3.5 s, TBT 1.0–4.3 s, total weight 588 KiB,
  server response 780 ms. Do not quote the perf score as production
  truth; re-measure with PageSpeed Insights on the exact URL.
- Availability API latency is the real concern — see B2.

---

## 8. Bugs / incomplete (severity · exact file · fix)

### B1 — Medium · Confirmation page ignores real status
`components/views/ReservationViews.tsx` fetches `record.status` but
never renders it; title/lead/badge always say « En attente de
confirmation ». A guest reopening the link after admin approval,
rejection, cancellation or expiry still sees "pending".
`components/ReservationForm.tsx` likewise discards the API
`status`/`message`/`duplicate` fields and always redirects to the
same pending page — if instant booking is ever enabled, a CONFIRMED
guest is told to wait. **Fix:** branch copy/badge on `record.status`
(PENDING/CONFIRMED/REJECTED/CANCELLED/EXPIRED/AWAITING_PAYMENT) in
4 languages; pass through API status on redirect as a hint only
(DB stays source of truth).

### B2 — Medium · Availability search N+1, collapses under concurrency
`lib/booking.ts searchAvailability` computes **all** units (17 at
guests=1) with per-unit `findConflicts` (3 queries) + `quotePrice`
(1 query) ≈ 70 queries/request against a pool of 10
(`lib/db.ts`), plus an expire-sweep; `app/api/availability/route.ts`
adds a full `unit_photos` scan. The unit panel only needs one unit
but pays for all. Observed live: first valid probe **17.8 s**; a
burst of 8 probes all timed out at 30 s and invalid-date probes
(which touch no DB) queued 5–60 s behind them; once drained,
0.6–0.9 s and panel verify <3 s. **Fix:** honour `unitSlug`
server-side (filter before conflict/quote work), batch conflicts +
seasonal prices into 2–3 queries total, index/limit the photos
query to needed units; add a client timeout + "still checking"
state in `UnitBookingPanel`/`ReservationForm` (currently no abort —
a slow quote leaves submit enabled against stale state; server
still validates, so correctness holds).

### B3 — Low-Medium · Gallery auto-advance vs screen readers / touch
`components/Gallery.tsx`: mosaic auto-advances every 5.5 s and the
counter is `aria-live="polite"` — a screen-reader user with the
gallery in view gets "2 / 8, 3 / 8…" announcements indefinitely
(WCAG 2.2.2 pause/stop/hide). Touch users get no hover pause, so the
photo can change under the finger (observed: lightbox opened on
2/8 terrace, not the 1/8 cover). **Fix:** remove `aria-live` from
the auto-advancing counter (keep it in the lightbox), and/or add a
visible pause control; pause auto-advance after first touch.

### B4 — Low · Most WhatsApp CTAs carry no dates/guests
Only panel + sticky (+ confirmation) include dates/guests. The tour
end CTA (`components/ImmersiveTour.tsx` static `whatsappHref` from
`components/views/ApartmentView.tsx:236,420`), hero, map card and
footer float send unit-only messages even after the guest picked
dates in the panel; the panel message also drops the property name
that the server-built link had. **Fix:** share panel date/guest
state (context or custom event) with tour CTA, or accept and
document; add `propertyName` back to the panel message.

### B5 — Low · Duplicate submission is silent
API returns `duplicate:true` with the **existing** record, but
`ReservationForm` ignores the flag: re-submitting with a different
name/guest count lands on a confirmation showing the old
guests/total with no explanation. **Fix:** surface a localized
"you already have a request for these dates (ref …)" notice when
`duplicate` is true.

### B6 — Low · Gallery arrows not RTL-flipped
`Gallery.tsx` ArrowRight always = next and ‹ › glyphs are fixed;
`ImmersiveTour.tsx` correctly flips both for AR. Inconsistent RTL
behaviour between the two viewers on the same page. **Fix:** mirror
the tour's `rtl` handling in Gallery keyboard + nav glyphs/CSS.

### B7 — Low · Assistant pill overlaps sticky bar at 861–960 px
`components/smart-assistant.css:7` lifts `.sa-open` above the sticky
bar only ≤860 px, but the sticky bar shows ≤960 px
(`app/globals.css:434`) — tablet widths get the pill on top of the
bar. At 390 px it also covers the tour scroll cue. **Fix:** change
the assistant media query to 960 px.

### B8 — Low · Image descriptor / sizing nits
`components/LuxImage.tsx` advertises a `1600w` variant that is
actually 1440 px wide for all Centrico 17 photos (srcset descriptor
inaccuracy, minor over-download on large screens); no
`width`/`height` attributes (CLS measured 0 thanks to CSS aspect
containers — keep it that way); thumbs use `sizes=160px` but the
smallest variant is 480w (~15–27 KB × 8, lazy). 27 of 31 `<img>`
tags are Centrico 17 duplicates (hero/tour/gallery/thumbs/preloads
— same URLs cache-dedupe, differing `sizes` may not).
**Fix:** generate a true 1600w or relabel descriptor to 1440w;
consider a 240w thumb variant.

### B9 — Low · Small touch targets (below 44 px)
CDP measured: language links 28–38 px wide (44 tall), breadcrumb
links 20 px tall, some footer/property links 18–20 px tall.
Lighthouse target-size still passes (spacing), but these are fiddly
on mobile. **Fix:** padding on breadcrumb/footer links, wider
language pill cells ≤560 px (`app/globals.css`).

### B10 — Low · i18n/edge nits in booking
- Unknown `unitSlug` → `UNIT_NOT_FOUND` falls through to the French
  `e.message` for all languages (`app/api/bookings/route.ts`
  localized map lacks it). Add 4-language entry.
- `ReservationForm` URL `guests=9` on a capacity-5 unit renders SSR
  with adults value outside its options (children [0]) until the
  hydration effect caps it — brief blank/flash. Cap initial state
  by the selected unit's capacity.
- Panel/form "today" uses the guest's local timezone, server uses
  Africa/Casablanca — a guest far west can pick a date the server
  rejects as past (error is localized and clear). Use the
  server-provided initial dates as the `min` floor.

### B11 — Info · Unverified price shown as estimate
Staging API: `priceVerified:false`, `verified:false` for Centrico 17
while 620 MAD/night and 1 240 MAD totals are displayed. Wording is
honest (*estimé/indicatif, selon les dates*, admin confirms), so
this is a data-governance note, not a copy bug: confirm the 620 MAD
snapshot with management and flip `price_verified`, or keep the
indicative wording permanently.

## 9. Not verified (explicit gaps)

- **No live booking created** (task constraint: only if cleaned up;
  no public cancel path) → duplicate guard, pending-hold blocking,
  confirmation-by-reference and instant paths are code-audited only.
- Real touch swipe/pinch (code + CDP click/keyboard only; no device),
  actual fullscreen entry, WhatsApp app hand-off on a phone.
- Lighthouse through the egress proxy is distorted (median perf 51,
  LCP ~3.8 s); production truth needs PageSpeed Insights / the
  user's phone. CLS 0 and a11y 100 are reliable.
- Admin side (approval, calendar, notifications) out of lane scope.
