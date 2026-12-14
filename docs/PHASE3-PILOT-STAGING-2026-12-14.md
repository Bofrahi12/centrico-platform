# CENTRICO — Phase 3 Pilot (STAGING ONLY, 2026-12-14)

Production untouched. No deploy, no DNS/hosting change.
Staging build: `~/workspace/centrico-lcp-build/` served locally on
port 3300 (Phase 2B + Phase 3 + LCP fix). Pilot showcase = Smart
Assistant + Virtual Tour on **Centrico 2**; tour code supports 17 in
staging but expansion/production awaits explicit approval.

## Priority A — Smart Assistant (verified)

- Rule-based engine over the real DB (`listUnits`, 17 units) joined
  with verified editorial/disclosure data. No external AI/API keys.
- FR/AR/EN/ES copy; AR `dir=rtl` verified in browser.
- Filters (guests/bedrooms/budget/building), compare ≤3 side by side,
  keyword intents (parking, cancellation, check-in/out, payment,
  availability, price, amenities…). Unmatched → honest WhatsApp answer.
- Honesty: prices labelled indicative Airbnb snapshot selon les dates
  (C10 none); availability only via existing `POST /api/availability`;
  «à confirmer» preserved (disputed specs, building 6/7/8/10/11);
  amenities only where documented. Never invents price/availability.
- Booking: preselected `/reservation?unit=<slug>` or on-page panel;
  WhatsApp handoff prefilled. Rollback `SMART_ASSISTANT=off`.

## Priority B — Virtual Tour pilot: Centrico 2

- Authentic own-listing photos only; **7 room cards** (Séjour, Chambre,
  Cuisine, Salle de bain, Terrasse/balcon, Entrée & bâtiment, +1).
- Cinematic stage, room navigation, fullscreen viewer (1/7 counter,
  dots, arrows, swipe, Esc), booking CTA **«Réserver Centrico 2»**
  scrolls to the existing booking panel (same unit/validation).
- Missing rooms elsewhere get no card, never substituted.

## Evidence — screenshots (`docs/phase3-pilot-screenshots/`, viewed)

- `fr-390-assistant-pilot.png` — assistant FR mobile, filters/dates
- `fr-390-assistant-compare-pilot.png` — compare interaction
- `ar-390-assistant-pilot.png` — assistant AR RTL
- `fr-390-tour-c2-stage.png` — C2 cinematic stage mobile
- `fr-390-tour-c2-rooms.png` — C2 room cards (real photos)
- `fr-390-tour-c2-fullscreen.png` — fullscreen Séjour 1/7
- `fr-desktop-tour-c2.png` — C2 tour desktop 1440

## Test results (staging, this run)

- Browser (headless Chrome CDP): assistant button/dialog FR ✓,
  17 cards ✓, compare buttons 17 ✓, AR RTL ✓, tour C2 ✓,
  room cards 7 ✓, reserve text «Réserver Centrico 2» ✓,
  fullscreen viewer ✓, overflow 0 at **320/390/430** ✓,
  **0 console/page errors**.
- Suites: `test:assistant` **9/9**, `test:tour` **23/23**.
- HTTP 200: `/`, `/ar`, `/en`, `/es`, C2 FR+AR pages.
- Availability API: 17 results, indicative quotes (priceVerified=false).
- Booking flow: staging `POST /api/bookings` centrico-2
  2027-02-10→12 → reference `CTR-…`, PENDING_ADMIN_CONFIRMATION,
  quote 1,338 MAD/2 nights indicative; confirmation page retrieved
  the correct booking/unit; **test row deleted from staging DB after**.

## Changed files (Phase 3, staging)

New: `lib/assistant.ts`, `lib/assistant-copy.ts`,
`components/SmartAssistant.tsx`, `components/smart-assistant.css`,
`components/AssistantMount.tsx`, `tests/assistant.ts`, pilot docs +
screenshots. Modified: `lib/tour.ts`, `tests/immersive-tour.ts`,
`app/layout.tsx`, `middleware.ts`, `components/views/ApartmentView.tsx`,
`package.json`. Rollback flags: `SMART_ASSISTANT=off`,
`IMMERSIVE_TOUR=top5|off`.

⏸️ Waiting explicit approval before expanding showcase to 17 and
before any production deployment.
