# CENTRICO — Booking Journey Conversion Report (Phase 7, lane A)

Date: 2026-12-16 · Code inspection + read-only curl (production + staging).
No real booking submitted. Availability POST used with track:false only
(read-only search; no reservation created).

## Journey, step by step — VERIFIED unless noted

1. Discovery → apartment: home collection cards (photo, district/address,
   capacity, bedrooms/beds with disputed specs omitted, confirmed price/night,
   sourced rating) → /appartements/centrico-N. Prod crawl 2026-12-16: 17/17
   pages HTTP 200, own price present, pets/pay-on-arrival/confirmation copy
   present, 14 wa.me/212660021117 links per page.
2. Apartment booking panel (components/UnitBookingPanel.tsx): price/night +
   «tarif confirmé par nuit · paiement à l’arrivée», dates (default +7/+9),
   guests capped at capacity, «Vérifier» → /api/availability; available state
   shows nights + estimated total (price × nights); unavailable/error states
   are localized role=alert messages (capacity/min-stay/unavailable/connection).
   Mobile sticky bar carries price + Reserve + WhatsApp, dates/guests preserved.
3. Home availability search (components/AvailabilitySearch.tsx): dates/guests/
   property, notes state manual confirmation + pay on arrival before searching;
   results labelled «Possiblement disponible — confirmation manuelle», total
   per stay, Discover + Demander (deep-link with unit/dates/guests) per result.
4. Reservation form (components/ReservationForm.tsx): apartment list sorted
   C1–C17 with confirmed price/night in every option (Phase 5 fix, verified
   live on staging; production not yet deployed — READY FOR OWNER APPROVAL).
   Intro: «Cette demande n’est pas encore une réservation confirmée… Paiement
   à l’arrivée.» Dates validated client+server (past/reversed/>90 nights,
   strict calendar), adults/children capacity-capped, name/phone/email/consent
   validation with localized errors, live quote summary (nights, availability
   wording «Possiblement disponible — confirmation manuelle», total, pay on
   arrival), submit disabled while unavailable, server errors mapped to
   localized messages (409 capacity/min-stay/unavailable, 429 rate limit),
   never raw conflict references. Promo/add-ons re-priced server-side.
5. Confirmation page: renders only DB record by reference (URL params never
   trusted), real status copy (pending ≠ confirmed), reference, unit/dates/
   guests/total, cancellation neutral pending wording, WhatsApp CTA with
   property/unit/dates/guests/total/reference context.
6. WhatsApp context (lib/i18n bookingWhatsappMessageLang): property, unit,
   check-in/out, guests, estimated total, reference — all optional lines,
   single verified number wa.me/212660021117. Nothing sent in testing.
7. Trust wording audit: no instant-confirmation, urgency, scarcity or
   live-availability claim anywhere in the journey; availability is always
   «possiblement / sous réserve de confirmation manuelle». Cancellation
   stays neutral pending. Pets not allowed stated on apartment + contact.

## Measured availability latency — BLOCKED (performance, needs owner-approved fix)

POST /api/availability (2 nights, track:false), 2026-12-16:
staging 12.68s / 4.74s / 6.01s; production 8.01s / 5.91s. Correct results
(e.g. 5 guests → C1 1,240 / C6 1,746 / C10 1,400 / C17 1,198 MAD for 2 nights;
reversed dates → 400 INVALID_RANGE localized). Code is already batched
(lib/booking.ts searchAvailability, 4 set-based queries); remaining cost is
sequential DB round-trips (route photo query → expire-pending probe →
listUnits → 4 parallel queries) on the current DB/hosting. Impact: home
search results and reservation-form quote total take ~5–13s to appear
(submit itself is not blocked unless unavailable). Candidate low-risk
parallelization (photos ∥ search; expire-probe ∥ listUnits) touches booking
code and was NOT done in this lane — READY FOR OWNER APPROVAL with staging
timing verification after deploy. No hosting/DB change made or proposed here.

## Viewports (code/CSS checks)

- 360/390px: search grid 2-col (≤700) then 1-col (≤460), form grid 1-col
  (≤560), hero CTAs stack ≤380, sticky booking bar + safe-area padding,
  floating WhatsApp hidden when sticky bar present, assistant launcher
  raised above sticky bar, tap targets ≥44px (buttons 50px, fields 52px,
  burger/lang/footer links 44px), form font 16px (textarea fixed Phase 7).
- 768px: collection/property/detail grids collapse ≤860–960px, booking
  panel static below content, summary card stacks.
- Desktop: docked hero search, side booking panel, summary aside.
- RTL (AR): dir=rtl from layout, logical properties (inset-inline,
  padding-inline) throughout chrome/hero/forms; hero H1 stays LTR brand line.
- Real-device rendering at 360/390/768: NOT VERIFIED (no device/browser in
  this lane; owner's phone verdict remains final).

## Classifications

- VERIFIED: selection/price/dates/guests/errors/confirmation wording/
  WhatsApp context/trust copy above; Phase 5 price list on staging.
- IMPLEMENTED ON STAGING: C10/C11 address gating (see homepage audit);
  no booking-logic change in this lane.
- READY FOR OWNER APPROVAL: production deploy (Phase 5 + Phase 7);
  availability-latency parallelization; C10/C11 grouping surfaces.
- BLOCKED: availability latency root fix beyond code parallelization
  (DB/hosting decision is owner's).
- NOT VERIFIED: end-to-end submitted booking (deliberately not tested);
  real-device viewports; confirmation email/WhatsApp delivery.
