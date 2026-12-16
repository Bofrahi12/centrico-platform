# CENTRICO — GA4 Conversion Readiness (Phase 5)

Date: 2026-12-16. Scope: readiness of the five conversion events
(`whatsapp_click`, `apartment_view`, `booking_form_start`,
`booking_request_submit`, `booking_confirmed`) against the code as it
stands. Method: code verification only — `components/Analytics.tsx`,
`components/PageView.tsx`, `components/TrackLink.tsx`,
`components/format.tsx` (`pushEvent` / `trackFirstPartyEvent`),
`components/ReservationForm.tsx`, `lib/stats.ts`, `app/api/bookings/route.ts`,
`app/api/events/route.ts`, `app/layout.tsx`, plus call-site grep across
`app/`, `components/`, `lib/`. **Nothing activated, nothing changed, no
event sent by this document.**

Classifications: **VERIFIED** · **IMPLEMENTED ON STAGING** ·
**READY FOR OWNER APPROVAL** · **BLOCKED** · **NOT VERIFIED**.

## Platform state — VERIFIED

- GA4 measurement ID **G-X3RQ865EGC** is live, consent-gated (set in the
  production admin setting `ga4_id`; verified live 2026-12-16 per
  `GSC-GA4-SETUP-2026-12-16.md` / `PRODUCTION-DEPLOY-2026-12-16.md`).
  The ID is **not hardcoded**: `app/layout.tsx` reads the `ga4_id` setting,
  validates it (`/^G-[A-Z0-9]{6,}$/`, placeholder `G-XXXXXXXXXX` rejected),
  and renders `<Analytics>` only when a real ID exists.
- Consent: `components/Analytics.tsx` shows the banner (FR/EN/AR/ES) only
  when no choice is stored. `gtag.js` loads **only after explicit
  acceptance** (`centrico-consent=granted` cookie, 180 days, SameSite=Lax);
  declining stores the refusal and loads nothing — no script, no network
  call. Config uses `anonymize_ip: true`.
- Two parallel pipelines, by design:
  1. **GA4 (consent-gated)** — `pushEvent()` in `format.tsx` pushes
     `{event, ...payload}` to `window.dataLayer` and, **only if gtag is
     already loaded** (i.e. consent granted earlier), forwards via
     `gtag('event', …)`. Before consent there is no gtag, so nothing is
     sent to Google. Note the queue caveat in §3.
  2. **First-party funnel (always on, no PII)** —
     `trackFirstPartyEvent()` calls `pushEvent()` **and** beacons
     `/api/events` (sendBeacon, fetch-keepalive fallback). The server
     (`lib/stats.ts` `recordEvent`) allowlists event names, validates
     unit slug (`centrico-\d{1,2}`) and location shape, stores only
     event/unit/lang/location + sanitized first-touch attribution
     (channel/source/medium/campaign/landing path/referrer host). No IP,
     no user agent, no name/phone/email — verified in
     `app/api/events/route.ts` (strict zod body, rate-limited).
- Every event payload carries the sanitized first-touch attribution
  (`attributionParams(captureAttribution())`, sessionStorage, no PII), so
  GA4 and first-party counts can both segment organic/paid/social.
- Server-only events (`availability_search`, `booking_request`,
  `payment_start`) are rejected from the public beacon — only trusted
  in-process callers record them, so funnel numbers cannot be forged from
  the browser (`SERVER_ONLY_EVENTS` in `lib/stats.ts`).

## 1. Event-by-event readiness

### 1.1 `whatsapp_click` — IMPLEMENTED (live), VERIFIED in code

- **Trigger**: click on any WhatsApp CTA. Two mechanisms, same event:
  `TrackLink` (anchor `onClick` → `trackFirstPartyEvent`) and direct
  `onClick` handlers in panel/sticky bar/floating button/assistant/
  SmartCta/contact form.
- **Locations** (grep-verified, 24+ call sites): `mobile_menu`, `footer`,
  `floating_button`, `map`, `unit_panel`, `sticky_bar`, `contact_form`,
  `contact_hero`, `contact_page`, `contact_cta`, `confirmation`,
  `property_hero`, `property_card`, `unit_bottom`, `unit_surprises`,
  `surprises`, `cta_band`, `landing_<slug>`, `landing_cta_<slug>`,
  `smart_cta_<location>`, `assistant_answer`, `assistant_card`.
- **Params**: `location` (always), `lang` (always; backfilled from
  `<html lang>` if a call site omits it), `unit` where unit-scoped,
  `property` where property-scoped, `subject` (contact form),
  `reference` (confirmation — CTR- reference only, no guest data),
  plus attribution. First-party store keeps event/unit/lang/location/
  attribution only; `property`/`subject`/`reference` reach GA4/dataLayer
  but are dropped server-side (not stored).
- **Duplicate risk**: low. One handler per anchor; a double-tap can fire
  twice (counts as two intent clicks — acceptable, it is an intent
  signal, never a booking). No mount-time firing.
- **Consent**: GA4 copy only after consent; first-party count always.
- **Test method**: accept consent → click a WhatsApp CTA → GA4 DebugView
  shows `whatsapp_click` with `location`; decline → no gtag network call,
  first-party row still recorded (admin statistiques funnel). Do not
  complete/send the WhatsApp message when testing on production.

### 1.2 `apartment_view` — IMPLEMENTED as `unit_view`, VERIFIED in code

- **Name mapping**: the requested `apartment_view` exists under the
  internal name **`unit_view`** (allowlisted in `lib/stats.ts`). Renaming
  would split history; if GA4 reporting wants the literal name, map it in
  GA4 (custom definition / event rename in Admin) rather than in code —
  READY FOR OWNER APPROVAL, not required.
- **Trigger**: `PageView event="unit_view"` mounted on every unit page
  (`ApartmentView.tsx`), `useEffect` once per mount.
- **Params**: `unit` (slug), `lang`, attribution. No price/spec params.
- **Duplicate risk**: low in production (effect runs once per mount;
  React StrictMode double-invoke is dev-only). SPA back/forward remount
  counts a new view — correct behaviour. Prefetch does not mount the
  component, so no phantom views.
- **Consent**: GA4 after consent only; first-party always. Note: a guest
  who accepts consent *on* the unit page will not retro-send that page's
  `unit_view` to GA4 (see §3) — first-party count is complete, GA4 count
  is consent-sampled. Expected, not a bug.
- **Test method**: open `/appartements/centrico-1` with consent granted →
  DebugView `unit_view {unit: centrico-1}`; check admin funnel increments
  regardless of consent choice.

### 1.3 `booking_form_start` — IMPLEMENTED (live), VERIFIED in code

- **Trigger**: first `onFocus` anywhere inside the reservation form
  (`ReservationForm.tsx` `onFormStart`), guarded by a `useRef` flag —
  fires **exactly once per form mount**, however many fields are touched.
- **Params**: `unit` (slug selected at first focus), `lang`, attribution.
- **Duplicate risk**: none within a mount (ref guard). Leaving and
  returning to `/reservation` is a new mount = a new start — correct.
  Autofocus does not exist on the form, so no accidental fire on load;
  keyboard tab-through counts as a start (it is one).
- **Consent**: GA4 after consent only; first-party always (allowlisted,
  not server-only).
- **Test method**: open `/reservation`, tap the apartment select →
  DebugView `booking_form_start`; tap three more fields → still one
  event. Reload → one more.

### 1.4 `booking_request_submit` — IMPLEMENTED as `booking_request`, VERIFIED in code

- **Name mapping**: exists as **`booking_request`** in both pipelines.
  Same rename guidance as §1.2 (map in GA4 if the literal name is wanted).
- **Trigger (client/GA4)**: `pushEvent('booking_request', …)` in
  `ReservationForm.tsx` **only after** `POST /api/bookings` returns
  200/201 with a reference — i.e. after the request row exists, never on
  button click, never on validation failure. This is the correct
  conversion point for a manual-confirmation funnel: it measures
  *requests received*, and copy everywhere keeps request ≠ confirmed.
- **Trigger (first-party)**: server-side in `app/api/bookings/route.ts` —
  `recordEvent('booking_request', …, {trusted: true})`, skipped when the
  submission is a detected duplicate (`!out.duplicate`). The public
  beacon cannot forge it (server-only event).
- **Params (GA4)**: `unit`, `check_in`, `check_out`, `guests`, `nights`,
  `total_mad` (server quote preferred, client quote fallback), plus
  attribution. No name, phone, email, reference, or free text — no PII.
  First-party store: unit/lang/attribution only.
- **Duplicate risk**: low and guarded on both sides — submit button
  disabled while `submitting`; server dedupes the booking and skips the
  event for duplicates; client event fires once per successful response.
  Residual: a guest who genuinely submits two different requests counts
  twice — correct.
- **Consent**: GA4 copy only if consent was granted before submit;
  first-party/server count always (this is the number of record).
  Consequence: GA4 `booking_request` undercounts vs first-party by the
  non-consent share — report both, never present GA4 alone as total
  requests.
- **Test method**: staging only — submit a test request with consent
  granted → DebugView `booking_request` with unit/dates/total; verify
  admin funnel +1; resubmit identical → no second first-party event.
  Never test-submit on production (creates a real request).

### 1.5 `booking_confirmed` — NOT IMPLEMENTED client-side (by design); proposal below

- **Current state — VERIFIED**: no `booking_confirmed` (or equivalent)
  event exists anywhere in `app/`, `components/`, `lib/` (grep: zero
  hits); it is not in the `EVENT_ALLOWLIST`. Confirmation is an
  **admin-side, asynchronous** act (administration validates the request
  by phone/WhatsApp, status moves to CONFIRMED in `lib/booking.ts`);
  the guest may not be on the site at all when it happens, so a
  client-side event cannot measure it truthfully. Firing it from the
  confirmation *page* would be wrong: that page renders for pending
  requests too.
- **What exists instead**: reservation status in DB + admin statistiques
  (confirmed count, request→confirmed %, per-channel confirmed bookings
  from first-touch attribution stored on the reservation). The business
  number is already measurable first-party; only the GA4 join is missing.
- **Proposal (READY FOR OWNER APPROVAL — implement only on order)**:
  server-side/offline event at the moment admin confirms:
  1. Add `booking_confirmed` to `EVENT_ALLOWLIST` + `SERVER_ONLY_EVENTS`
     in `lib/stats.ts`; record it (trusted) from the admin status-change
     path when a reservation transitions to CONFIRMED — once per
     reservation (guard on previous status ≠ CONFIRMED so re-saves and
     CHECKED_IN transitions never re-fire).
  2. Params, no PII: `unit` slug, `lang`, nights, `total_mad`,
     attribution channel/source/medium/campaign copied from the
     reservation's stored first-touch attribution. **Never** name, phone,
     email, or the CTR- reference in GA4.
  3. GA4 delivery options, in order of preference:
     a. **Measurement Protocol** (server → GA4) with a `client_id`
        captured at booking time — requires storing the GA client ID on
        the reservation at submit (only when consent was granted; absent
        consent, skip GA4 and keep first-party only). Needs an API secret
        in server env (management credential — BLOCKED until provided)
        and owner approval for the new data flow.
     b. **Offline import / manual reconciliation**: periodic export of
        confirmed count + value by channel from admin statistiques into
        GA4 reporting (no code, no secret) — sufficient at current
        volume (first direct booking 2026-12-14).
  4. Until then: report confirmed bookings from admin statistiques only;
  do not estimate them in GA4 from `booking_request`.
- **Duplicate risk (proposed design)**: transition guard + server-only
  recording makes duplicates structurally impossible from the browser;
  Measurement Protocol retries must reuse the same event timestamp/params
  or be sent once with failure logged, never blind-retried.
- **Consent (proposed)**: first-party confirmed count always (business
  record, no PII); GA4 Measurement Protocol only for reservations whose
  guest granted consent (client_id present) — no consent, no GA4 event.
- **Test method (proposed)**: staging — create test request, confirm it
  in admin, verify exactly one first-party `booking_confirmed` row and
  (if MP enabled) one DebugView event with unit/total and no PII;
  re-save the reservation → no second event.

## 2. Summary table

| Requested event | Actual name | Status | Trigger | Key params | Duplicate risk | Consent behaviour |
|---|---|---|---|---|---|---|
| `whatsapp_click` | `whatsapp_click` | IMPLEMENTED, VERIFIED | CTA click (24+ locations) | location, lang, unit/property, attribution | Low (double-tap = 2 intents) | GA4 post-consent; first-party always |
| `apartment_view` | `unit_view` | IMPLEMENTED, VERIFIED | Unit page mount | unit, lang, attribution | Low (once per mount) | GA4 post-consent; first-party always |
| `booking_form_start` | `booking_form_start` | IMPLEMENTED, VERIFIED | First form focus, ref-guarded | unit, lang, attribution | None per mount | GA4 post-consent; first-party always |
| `booking_request_submit` | `booking_request` | IMPLEMENTED, VERIFIED | After 200/201 + reference (client); trusted server record, duplicate-skipped | unit, check_in/out, guests, nights, total_mad, attribution — no PII | Low, guarded both sides | GA4 post-consent; server count always (number of record) |
| `booking_confirmed` | — | NOT IMPLEMENTED client-side (correct: admin-side act); server/offline proposal READY FOR OWNER APPROVAL, GA4 MP BLOCKED on API secret + consent design | Admin CONFIRMED transition (proposed) | unit, lang, nights, total_mad, channel — no PII, no reference | Structurally prevented in proposal (transition guard, server-only) | First-party always; GA4 only with guest consent |

## 3. Consent & dataLayer queue — VERIFIED behaviour, one caveat

- Before consent: no gtag script, no Google network call. `pushEvent`
  still appends `{event, …}` objects to `window.dataLayer` (harmless,
  in-page only) and first-party beacons still count.
- **Caveat**: gtag.js does not replay plain `{event: …}` dataLayer
  objects (that is GTM behaviour — noted in `format.tsx`). So events
  fired *before* the guest clicks Accept in the same page session are
  **not** retro-sent to GA4 when consent is granted; only events after
  acceptance reach GA4. This is privacy-correct (nothing collected
  pre-consent) and must be remembered when reading GA4: early-funnel
  GA4 counts (landing/unit views on the consent page) undercount vs
  first-party. Do not "fix" by replaying the queue — that would send
  pre-consent behaviour to Google.
- Declined consent: banner choice stored 180 days, gtag never loads,
  first-party counting continues (no PII, no cookies set by the beacon).
- No PII in any event payload verified above; attribution is coarse
  (channel/UTM labels/landing path/referrer host, sanitized server-side;
  a bare "organic" claim without search evidence is downgraded).

## 4. What is NOT verified / not claimed

- GA4 Admin-side configuration (key-event marking, custom definitions,
  audiences, data retention) — NOT VERIFIED here (no GA4 UI access in
  this phase); marking `booking_request` + `whatsapp_click` as key
  events is READY FOR OWNER APPROVAL in GA4 Admin, no code change.
- Real event volumes / consent rate — NOT VERIFIED (read GA4 + admin
  statistiques; do not estimate).
- `payment_start` exists in the allowlist + `trackPaymentStart()` helper
  but nothing calls it (pay at arrival, no payment UI) — correctly inert.
- Nothing was activated or changed by this document: no new events, no
  renames, no GA4 settings touched.
