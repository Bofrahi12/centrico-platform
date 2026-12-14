# CENTRICO — Phase 3 STAGING: Smart Assistant + Virtual Tour ×17 (2026-12-14)

Staging only. **No production deploy, no DNS/hosting change.** The
port-3100 diagnosis server was not rebuilt or restarted; build + checks
ran in an isolated copy (`~/workspace/centrico-phase3-build/`, symlinked
`node_modules`, fresh seeded SQLite) served on **port 3200**.
Backup of every modified pre-existing file:
`backups/pre-phase3-2026-12-14/`.

## Smart Assistant (rule-based, no external AI / API keys)

- `lib/assistant.ts` — pure rule engine: filters (guests / bedrooms /
  budget / building), transparent ranking (capacity fit → indicative
  price → unit number), deterministic FR/AR/EN/ES keyword intent parser
  (parking, cancellation, check-in/out, payment, availability, price,
  terrace, elevator/floor, house rules, safety, works, pets, buildings,
  ratings, tour, amenities, unit-by-number, find). Unmatched questions
  answer honestly ("not in the documented data — WhatsApp"), never invent.
- `lib/assistant-copy.ts` — full FR/AR/EN/ES copy. General facts mirror
  published site copy: free **street parking, no private parking**;
  **cancellation free until 7 days before arrival, then first night due**;
  check-in 14:00–23:00 / check-out 08:00–12:00; **manual confirmation,
  payment on arrival**, no online prepayment.
- `components/AssistantMount.tsx` — server builder: sanitized DTOs from
  real DB rows (`listUnits`, seeded from `lib/seed.ts` AUDIT_UNITS +
  AIRBNB_PRICE_SNAPSHOT) joined with `lib/editorial.ts` (character,
  bestFor, DISPUTED_SPECS, BUILDING_TO_CONFIRM 6/7/8/10/11,
  BALCONY_TO_CONFIRM, PHOTO_ROOMS) and `lib/disclosures.ts` (sourced
  amenities / house-rule / safety / works / floor copy). No tokens or
  internal notes reach the client. DB failure → assistant hidden, page
  unaffected.
- `components/SmartAssistant.tsx` + `smart-assistant.css` — floating
  button (inline-start, raised above the unit sticky bar), accessible
  dialog (`role=dialog`, `aria-modal`, Esc, focus trap + return, scroll
  lock, backdrop close), mobile-first bottom sheet, RTL logical CSS.
  Mounted once in `app/layout.tsx` on public pages only (middleware
  stamps `x-centrico-path`; admin/API never carry it — verified absent
  on `/admin`).

Honesty rules enforced:

- Prices always labelled **indicative (Airbnb snapshot), selon les
  dates**; Centrico 10 has no snapshot price → "Prix selon les dates",
  and a budget filter excludes it while reporting the exclusion.
- Availability shown **only** from existing `POST /api/availability`
  for chosen dates (with indicative total); without dates the assistant
  says it cannot state availability.
- Amenities claimed only where disclosures document them (9 units;
  Nespresso 6: C7/C8/C9/C10/C11/C14). Centrico 2 (inaccessible listing)
  asserts nothing. Terrace confirmed only C4; balcony/terrace elsewhere
  "à confirmer". Disputed specs (C12 bedrooms/beds, C14/C15 beds, C2
  surface) and provisional building (6/7/8/10/11) keep "à confirmer"
  in cards, comparison and answers.
- Booking: `/reservation?unit=<slug>` (+ guests/dates when set) with the
  unit preselected, or scroll+focus to the on-page booking panel when
  already on that unit's page. Compare up to 3 units side by side.
  WhatsApp handoff via `wa.me/<number>` prefilled localized message
  (existing `whatsappLink` pattern; number from server settings).
- Rollback: `SMART_ASSISTANT=off` hides it entirely.

## Virtual Tour expanded top-5 → all 17

- `lib/tour.ts`: `TOUR_UNITS` = all 17; previous best-5 kept as
  `TOUR_TOP5_UNITS`. Rollback flags: `IMMERSIVE_TOUR=top5` (previous
  allowlist) or `IMMERSIVE_TOUR=off` (no tour). Default = 17.
- Real classified photos only (147 wired). Entrance photo missing for
  **C5/C7/C8/C10/C12/C14** → no entrance card; opener falls back to
  terrace/second living captioned with its real room label. Missing
  room = no card, never substituted (asserted per unit in tests).
  Admin-uploaded unclassified photos still disable that unit's tour.
- Existing room selection / gallery / mobile swipe / keyboard / RTL
  viewer unchanged; booking CTA scrolls to the same unit's panel
  ("Réserver Centrico N" verified for all 17).
- Room-card counts on staging: C1 6, C2 7, C3 5, C4 6, C5 5, C6 7,
  C7 6, C8 5, C9 6, C10 5, C11 7, C12 5, C13 7, C14 5, C15 5, C16 6,
  C17 6.

## Files changed

New: `lib/assistant.ts`, `lib/assistant-copy.ts`,
`components/SmartAssistant.tsx`, `components/smart-assistant.css`,
`components/AssistantMount.tsx`, `tests/assistant.ts`,
`docs/PHASE3-STAGING-2026-12-14.md`, `docs/phase3-screenshots/*.png`.
Modified: `lib/tour.ts`, `tests/immersive-tour.ts`, `app/layout.tsx`,
`middleware.ts` (public-path header), `components/views/ApartmentView.tsx`
(comment), `package.json` (`test:assistant` script).

## Verification (staging copy, port 3200; 3100 untouched, still 200)

- `npx tsc --noEmit` OK. `next build` OK in the copy (first attempt hit
  a transient Google-Fonts fetch failure; retry clean).
- Unit suites: `test:assistant` 9/9, `test:tour` 23/23,
  `test:safe` 18/18, `test:mgmt` 30/30, `test:correction2` 16/16,
  `test:es` 120/120.
- Server checks: tour present on all 17 unit pages with correct
  "Réserver Centrico N"; assistant present FR/AR/EN/ES, absent on
  `/admin`; `/reservation?unit=centrico-15` preselected;
  `/api/availability` returns quotes (e.g. C1 2 nights = 1376 MAD,
  priceVerified=false).
- Browser functional checks (headless Chrome CDP, 23/23, no page
  errors): widths **320/390/430** (dialog fits viewport, no h-overflow),
  **4 languages** (AR `dir=rtl`), open/focus, 17 cards, parking answer,
  guests=5 → 8 cards, compare table, date availability from API,
  Esc + focus return, book → `/reservation?unit=centrico-15`,
  C5 tour (no entrance card) + viewer open/Esc, assistant book on C5
  page → booking panel in view, AR C12 tour.
- Screenshots viewed (two real overflow bugs found + fixed: grid
  min-content pushing the sheet/cards past the viewport; compare-table
  label overlap): `docs/phase3-screenshots/` —
  fr-320/390/430-assistant, ar/en/es-390-assistant, fr-390-compare,
  fr-390-availability, fr-390-reservation-preselected,
  fr-390-tour-centrico5-rooms/viewer, ar-390-tour-centrico12-rooms,
  fr-390-booking-panel-centrico5. (lcp-*.png in that folder predate
  this phase.)

## Limits / not done

- No production deploy — needs explicit approval; flags above are the
  rollback path once deployed.
- Assistant is keyword rule-based by design: phrasing outside its
  FR/AR/EN/ES keyword sets falls back to the honest WhatsApp answer.
- Amenity answers are limited to the 9 disclosure-documented units;
  widening needs management/listing verification, not inference.
- Staging copy uses a fresh seeded DB (same seed facts); live DB admin
  edits will flow through `listUnits` automatically once deployed.
- Assistant adds one `listUnits` + photos query per public page render
  (server-side, same DB the page already queries) and ~17 unit DTOs to
  the RSC payload; no client dictionary bundle added.
