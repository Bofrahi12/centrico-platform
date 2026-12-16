# CENTRICO — Phase 11: Mobile Conversion Report

Date: 2026-12-16 · Docs/code audit only · Production untouched, no code edits
in this package. Journey audited in code:
**Google → home → apartment → availability → request / WhatsApp.**
Mobile is the primary surface: 29 of 36 baseline GSC clicks (81%) were
mobile (3 months to 2026-12-14). Status note: the Phase 5 reservation
price list and the Phase 7/8 work are live on production (per Phase 11
brief, 2026-12-16); the homepage semantic-H1 change is being implemented
by the parent in staging — proposed vs implemented is separated in §9.
No fake urgency, scarcity or instant-confirmation claim exists anywhere in
the audited code, and none is proposed.

## 1. Google → home (landing)

Evidence: `components/views/HomeView.tsx`, `lib/i18n/dict.ts`.

- First screen answers the six guest questions in 4 languages (Phase 7,
  live): eyebrow "Site officiel · Apparthôtel de luxe · Tanger" (localized),
  hero sub states Idrissia + Bendiban, 17 apartments, **599–873 MAD/night**,
  direct booking, administration confirmation, payment on arrival.
- Semantic H1 = localized descriptive heading ("Appartements meublés à
  Tanger" etc.); brand slogan stays visual-only. Parent is implementing /
  finalising this in staging for Phase 11 — measurement rules are in
  `CENTRICO-PHASE-11-DEC19-MEASUREMENT-FRAMEWORK.md` §5.
- Trust strip directly under the availability search: pay at arrival, no
  online prepayment, check-in/out times (`t.common.payAtArrival /
  noPrepayment / checkInOut`).
- Sourced rating proof with platform + check date (Booking.com / Airbnb,
  dated) — no aggregate or undated rating (`RATINGS` in
  `components/format.tsx`).
- Hero CTAs: explore apartments (`#collection`) + discover; availability
  search docked in the hero so dates can be checked without scrolling.

Risk: hero is visually rich (slideshow + parallax); on slow mobile data the
search card must remain usable before media finishes — see §8.

## 2. Home → apartment (choosing)

Evidence: `components/Collection.tsx`, `components/AvailabilitySearch.tsx`,
`components/SmartCta.tsx`, `components/Chrome.tsx`.

- All 17 units as cards with real photo, capacity, district and exact
  nightly price labelled "tarif confirmé par nuit" (localized); price sort
  ranks priced units and says how many are ranked.
- Availability search (dates + guests + building filter) returns every
  unit with available/unavailable badge, nights, total for the stay in MAD,
  discover + request actions; results scroll into view (reduced-motion
  respected); unavailable units stay visible but clearly badged — no hidden
  inventory, no fake "only X left".
- Smart mobile CTA bar appears after the hero (check availability +
  WhatsApp), hides while search/booking panel/sticky bar is on screen so
  CTAs never stack or duplicate (`SmartCta.tsx` IntersectionObserver).
- Floating WhatsApp button fades out near search/panel/sticky bar
  (`Chrome.tsx`) — no overlap with thumb targets.
- Mobile menu carries WhatsApp (with number shown) + fixed-line call +
  language switch; footer repeats WhatsApp/phone and both addresses.

## 3. Apartment page (deciding)

Evidence: `components/views/ApartmentView.tsx`, `components/UnitBookingPanel.tsx`,
`components/Gallery.tsx`, `components/ImmersiveTour.tsx`.

- Hero: unit name + differentiator H1, character line, sourced rating pills
  (platform, score, review count or check date) when a rating exists; C2
  honestly states it has no confirmed public rating yet, with a WhatsApp
  question CTA — trust by disclosure, not omission.
- Price/CTA: booking panel shows exact nightly MAD price + "tarif confirmé
  par nuit" note, prefilled dates (today+7/+9, Casablanca), guests capped
  at unit capacity, availability check, always-visible direct-request link
  (not gated behind a successful check), WhatsApp with dates/guests
  prefilled in the message.
- Mobile sticky bar: price + rating line + "Demander/Request" (deliberately
  not "Réserver/Book" — a request is final only after team confirmation) +
  WhatsApp icon, carrying the panel's chosen dates/guests.
- Content order supports a phone decision: gallery → story → room-by-room
  real photos → details grid (disputed specs omitted, never guessed) →
  facilities (with qualifier that building services are not all in-unit) →
  ratings with source/date → good-to-know (check-in/out, payment,
  cancellation wording pending-neutral, pets not allowed, free street
  parking, price note) → location/map (except C10/C11, building unproven)
  → 6 unit FAQs → related units.
- Every WhatsApp entry point is tracked with a `location` parameter
  (unit_panel, sticky_bar, unit_bottom, floating_button, …) for the
  measurement framework.

## 4. Availability check (verifying)

Evidence: `components/UnitBookingPanel.tsx`, `components/AvailabilitySearch.tsx`,
`components/ReservationForm.tsx` (live quote), Phase 8 report.

- Real check against `POST /api/availability`; conflict details are never
  exposed — only available / unavailable, nights, total MAD, min-stay.
- Date inputs: native pickers, `min` = today / check-in+1, checkout
  auto-advances +2 nights when check-in moves past it, localized date
  readback + night count under each field; date row stacks to one column
  ≤480px so native inputs never overlap at 390px.
- States are explicit: loading label on the button (disabled while
  checking), available panel with total + request CTA, unavailable with
  reason (min-stay vs dates), error with the real localized reason for
  date rejections (past / >90 nights) instead of a generic failure.
- Speed: Phase 8 (live) reduced the availability query to one DB
  round-trip; remaining latency measured from the VM was hosting-path, so
  real-phone timing still needs owner-device verification — do not claim
  a phone latency figure from VM measurements.

## 5. Request form (converting)

Evidence: `components/ReservationForm.tsx`, `components/views/ReservationViews.tsx`.

- Phase 5 price list (live): apartment selector sorted C1–C17, every option
  labelled with confirmed price/night in FR/AR/EN/ES — the guest never
  picks a unit blind to price.
- Prefill from apartment/search (unit, dates, guests) via query params;
  adults/children selectors capacity-capped so guests can never exceed the
  unit's capacity client-side.
- Live quote refresh (350ms debounce, sequence-guarded against slow
  responses overwriting newer dates); unavailable quote blocks submit with
  the reason shown; unknown quote does not block — server re-prices and
  re-checks at submission regardless.
- Mobile form usability: correct input types (`date`, `tel` + `inputMode`,
  `email`), `autoComplete` (name/tel/email), labels on every field,
  16px inputs/textarea ≤700px (no iOS focus zoom, Phase 7), required
  fields minimal (unit, dates, name, phone, consent; email optional).
- Validation is localized and specific (dates, name, phone digits 9–15,
  email format, consent) and runs before any network call; server errors
  map to localized messages (capacity, min-stay, unavailable, rate-limit,
  connection) — raw conflict details never surface.
- `booking_form_start` fires on first form focus; `booking_request` fires
  only on a successful submission response. A click is never reported as
  a booking.

## 6. WhatsApp path (parallel conversion)

Evidence: `lib/whatsapp.ts`, `lib/contact.ts`, call sites in `Chrome.tsx`,
`UnitBookingPanel.tsx`, `ApartmentView.tsx`, `HomeView.tsx`.

- One official WhatsApp number site-wide; every CTA builds a prefilled,
  localized message carrying context (unit name, property, chosen
  dates/guests where selected, booking reference on confirmation).
- WhatsApp is offered at every decision point (floating, menu, footer,
  hero-adjacent smart bar, panel, sticky bar, bottom, confirmation) but
  de-duplicated on screen (§2) so it never covers the form it supports.
- Copy never promises instant confirmation or a response-time SLA; the
  message asks the team to confirm availability/price — consistent with
  manual confirmation.

## 7. Trust & confirmation

Evidence: `components/views/ReservationViews.tsx`, `lib/i18n/dict.ts`.

- Confirmation page renders the **real DB status** by reference
  (pending / approved / rejected / expired / cancelled…), never URL-param
  claims; unknown reference shows the honest no-reference state.
- Pending state explains next steps, repeats no-prepayment, and offers a
  WhatsApp CTA quoting the reference to speed up confirmation.
- Cancellation wording is neutral-pending ("conditions confirmed by the
  administration at booking — payment on arrival") until management
  approves final terms; no free-cancellation promise is published.
- Prices are "confirmed rate per night" with totals labelled estimated
  until team confirmation; payment on arrival, no online prepayment,
  pets not allowed, free street parking (not private) — stated before
  booking, not after.

## 8. Loading & error recovery

Evidence: `components/LuxImage.tsx` usage, `Gallery.tsx`, `MapFacade.tsx`,
form/search components above.

- Images: responsive `sizes`, hero `priority`, lazy thumbnails with
  `-480.webp` variants in search results, broken-thumbnail self-hide.
- Map loads only on guest request (`MapFacade`) — no third-party weight or
  tracking before intent.
- Consent banner gates GA4 only; declining loads nothing and never blocks
  booking (`components/Analytics.tsx`).
- Error recovery: every async step (search, panel check, quote, submit)
  has loading → success / unavailable-with-reason / error-with-retry-path
  states; form data survives a failed submit (no reset), quote refreshes
  after a conflict error, dates/guests carry through every hand-off.
- Known unverified item: real-device (360–390px, owner's phone) pass of
  the full journey and real-network availability timing. Code-level mobile
  audit is done; phone verdict is the owner's, per standing rule.

## 9. Proposed (staging) vs implemented (live)

**Implemented / live on production (Phase 11 brief):**
- Phase 5: reservation apartment list C1–C17 with confirmed price/night ×4 languages.
- Phase 7: home first-screen completeness (official site, districts,
  599–873 MAD, direct/manual/pay-on-arrival), C10/C11 building gating,
  mobile textarea 16px.
- Phase 8: availability single-round-trip query (speed), totals exact.
- Pre-existing and verified in code: sticky bar, smart CTA de-duplication,
  floating WhatsApp fade, prefilled WhatsApp messages, honest C2 block,
  real-status confirmation, consent-gated GA4 + first-party funnel events.

**Proposed / in staging (not claimed live):**
- Phase 11 homepage semantic H1 finalisation (parent implementing) —
  measure per framework §5; no impact claim before 28 days + volume floor.
- Owner-phone journey pass (360–390px) + real-network availability timing;
  fix only what the phone actually shows.
- Management confirmations that unlock copy: C10/C11 building, C12–C15
  beds, C8/C11 balcony, C13 twin beds, C2 surface/amenities, C16 AC,
  cancellation final terms (see matrix doc priorities).
- Optional future test (owner approval + measurement first): price-led
  meta for C17/C1 only; Bendiban district term in C6/C7/C8 primaries.
- `booking_confirmed` GA4 event: proposal exists (server-side, on genuine
  admin confirmation, deduped, no PII); **not implemented** — do not report
  confirmed-booking analytics until it ships.

**Explicitly not proposed:** countdowns, "only X left", fake live-viewer
counts, instant-confirmation wording, prepayment pressure, or any urgency
mechanic. The conversion lever here is clarity: exact price, real photos,
honest status, one-tap WhatsApp with context.
