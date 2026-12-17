# CENTRICO Phase 14 — Booking Attribution Plan (Lane B, docs only)

Date: 2026-12-17 · **DOCS ONLY — activate nothing.** No production
change, no GA4 setting change, no Instagram/GBP edit, no publishing, no
ads. This plan describes how the Instagram→booking funnel is measured
with what is **already implemented**, what is missing, and the exact
read procedure for 2026-12-19 and weekly thereafter. Companion doc:
`CENTRICO-PHASE-14-UTM-LINK-REGISTER.md` (the tagged links this plan
reads). No data figure is stated here that was not verified in code or
in a dated prior audit; empty cells stay empty until measured.

Preserved model, everywhere below: **request ≠ confirmed** (manual
confirmation by the administration, pay on arrival), **WhatsApp/phone
click ≠ booking**, published prices exact per unit. Attribution never
upgrades a click into a booking.

---

## 1. The funnel and where each stage is observed

```
IG profile visit → IG link tap → site landing → apartment view →
availability search → booking form start → booking request →
(management confirmation) → stay / pay on arrival
        └────────────── WhatsApp / phone click (side exit, intent only)
```

| # | Stage | Observed by | Event / record | Status |
|---|---|---|---|---|
| 1 | Instagram profile visit | Instagram Insights (account holder only) | Profile visits | **Owner-only** — not in GA4/first-party, cannot be |
| 2 | Instagram link tap (bio/story sticker) | Instagram Insights (account holder only) | Link taps / sticker taps | **Owner-only** — site sees only arrivals that complete |
| 3 | Site landing | First-party beacon + GA4 (consent) | `landing_view` (home/contact/landing pages) | Implemented |
| 4 | Building view | First-party + GA4 | `building_view` | Implemented |
| 5 | Apartment view | First-party + GA4 | `unit_view` (+ unit slug) | Implemented |
| 6 | Availability search | First-party (server) | `availability_search` | Implemented, server-only (§3) |
| 7 | Booking form start | First-party + GA4 | `booking_form_start` | Implemented |
| 8 | Booking request submitted | First-party (server) + GA4 (client) | `booking_request` + reservation row with attribution | Implemented (§3) |
| 9 | Management confirmation | Admin records only | Reservation status `CONFIRMED`… | **No analytics event** — `booking_confirmed` NOT implemented |
| 10 | WhatsApp / phone click (side exit) | First-party + GA4 | `whatsapp_click` / `phone_click` (+ location) | Implemented — intent signal only |
| — | Reservation page / confirmation page view | First-party + GA4 | `reservation_view` / `confirmation_view` | Implemented; confirmation_view = request received, **not** confirmed booking |
| — | Online payment start | — | `payment_start` defined, never emitted (no payment UI; pay on arrival) | Dormant by design |

## 2. What is already implemented (code-verified 2026-12-17)

**First-party attribution** (`lib/attribution.ts`,
`components/format.tsx`):

- On landing, `captureAttribution()` reads `utm_source/medium/campaign`
  + referrer host, classifies channel
  (`organic/paid/social/email/referral/direct/unknown`), and stores
  first-touch in `sessionStorage` (`centrico-attribution-v1`). A later
  explicit campaign/search landing replaces a plain `direct` first
  touch within the same tab session; otherwise first touch wins.
- Privacy contract: only channel, sanitised UTM labels, landing **path**
  (no query string) and referrer **host** (no full URL) are kept. No
  IP, user-agent, cookie id or personal data in analytics events.
- `trackFirstPartyEvent()` beacons to `POST /api/events`
  (allowlisted names in `lib/stats.ts` `EVENT_ALLOWLIST`; server-only
  events rejected from the public endpoint) **and** pushes to
  dataLayer/GA4 via `pushEvent()`. Every event carries attribution
  params `{channel, source, medium, campaign, landing_path,
  referrer_host}` (present fields only).
- The booking form sends `attribution: getAttribution()` with the
  request; the server sanitises it (`sanitizeAttribution` — an
  unproven `organic` claim is downgraded to `unknown`) and stores
  `attribution_channel/source/medium/campaign/landing_path` on the
  reservation row. Admin reporting (`lib/marketing.ts`) already groups
  requests **and confirmed counts** by channel and by
  source/medium/campaign from those rows — so request→confirmed by
  campaign is readable in admin today, without any GA4 event.
- `lib/stats.ts` reports rolling-30d event counts overall and by
  channel, plus an organic block. Windows are UTC rolling; reservation
  totals elsewhere are all-time — never divide one by the other
  (stated in the payload itself).

**GA4** (`components/Analytics.tsx`, `app/layout.tsx`):

- Property `G-X3RQ865EGC` live since 2026-12-16 (Phase 13 audit),
  read from admin settings; placeholder/absent ID renders nothing.
- **Consent-gated**: gtag.js loads only after the visitor accepts the
  consent bar (`centrico-consent=granted`, 180 days). Decline or no
  choice = no GA4 script, no GA4 data for that visitor, by design.
- `pushEvent()` forwards custom events via `gtag('event', …)` once
  GA4 is loaded; before consent there is no gtag and nothing is sent.
  Events fired before a mid-session consent grant are **not** replayed
  (plain dataLayer objects are not processed by gtag.js) — a visitor
  who consents on the apartment page may have no GA4 `landing_view`
  for the home page they arrived on. First-party has no such gap.

## 3. Event inventory (funnel-relevant, exact semantics)

| Event | Fired where | First-party | GA4 | Notes |
|---|---|---|---|---|
| `landing_view` | Home, contact, SEO landing views (`PageView`) | ✓ beacon | ✓ post-consent | Location = landing slug where applicable |
| `building_view` | Property view | ✓ | ✓ | Unit slug field carries building slug |
| `unit_view` | Apartment view | ✓ | ✓ | + unit slug (`centrico-N`), lang |
| `availability_search` | `POST /api/availability`, server, trusted | ✓ server-recorded | ✗ (no client push) | **Exists.** Only explicit searches: client sends `track:true`; silent quote refreshes and assistant lookups send `track:false` and are not counted. Public beacon cannot forge it (`SERVER_ONLY_EVENTS`) |
| `search_result_click` | Availability results / smart CTA | ✓ | ✓ | Bridge search→unit/form |
| `booking_form_start` | First interaction with reservation form (once per mount) | ✓ | ✓ | + unit slug, lang |
| `booking_request` | After API returns 200/201 with reference (client `pushEvent`); server records first-party on non-duplicate create | ✓ server (trusted, deduped) | ✓ client (post-consent only) | **Two systems, never sum them.** GA4 may count a duplicate resubmit (client fires on 200-duplicate too); first-party server skips duplicates. Admin reservation list is truth |
| `whatsapp_click` | Floating button, unit panel, sticky bar, smart CTA, assistant, contact form | ✓ | ✓ | + `location`, unit where applicable. Intent only |
| `phone_click` | Header, mobile menu, footer, contact, confirmation | ✓ | ✓ | + `location`. A click, not an answered call |
| `reservation_view` / `confirmation_view` | Reservation / confirmation pages | ✓ | ✓ | Confirmation = request received page |
| `guide_view` / `about_view` | Guide / about pages | ✓ | ✓ | Content-stage signal |
| `gallery_open`, `faq_open`, `collection_filter/sort`, `language_switch`, `assistant_open/query/availability` | Respective components | ✓ | ✓ | Engagement diagnostics, not funnel stages |
| `payment_start` | Nowhere | allowlisted | — | Defined for a future payment UI; nothing emits it |
| `booking_confirmed` | **Nowhere** | ✗ | ✗ | **Not implemented.** Confirmation is an admin status change; read it from admin/marketing reporting (§2), never infer it in GA4 |

## 4. Can GA4 distinguish UTM sources with no production setting change?

**Yes — for session-level source/medium/campaign, with zero code or
production change**, subject to the consent caveat. Detail:

1. **Automatic session dimensions.** When gtag loads on a landing URL
   carrying UTMs, GA4 records session source / medium / campaign (and
   session manual ad content from `utm_content`) from those parameters
   with no configuration. With the register's convention this yields
   exactly: `instagram / social / ig-bio-evergreen`,
   `instagram / social / ig-story-s04-fr`,
   `instagram / social / ig-creator-<handle>`,
   `google-business-profile / referral / gbp-centrico-1` (if ever
   applied) — each separable in Traffic acquisition and as a breakdown
   on Events. Default channel grouping puts `instagram/social` in
   Organic Social and GBP under Referral (deliberate, register §6).
2. **Custom event params are sent but not reportable by default.**
   `pushEvent` attaches `channel/source/medium/campaign/landing_path/
   referrer_host` to every custom event. GA4 receives them, but they
   appear in standard reports only if registered as event-scoped
   custom dimensions in GA4 Admin — a GA4-side setting change, **not**
   done and not authorised here. Without it, use session dimensions
   (point 1); the params remain visible in DebugView/Realtime for
   verification. Registering custom dimensions later is optional and
   retroactive only from registration date — note it as a possible
   future owner-approved GA4-admin step, not a blocker.
3. **Consent caveat (the big one).** GA4 sees only consenting
   visitors, and only from the moment of consent (§2). Instagram
   arrivals who decline/ignore the bar are invisible in GA4 but
   present first-party. **GA4 counts are a consenting subset; report
   GA4 and first-party side by side, never merged, never "corrected"
   by a multiplier.**
4. **Instagram in-app browser caveats.** Referrer is frequently
   stripped or reduced inside the IG in-app browser — which is exactly
   why UTMs (which survive) carry attribution instead of referrer.
   First-party fallback without UTMs would often degrade to `direct`.
   Session storage is per tab/in-app session: a guest who taps the bio
   link, leaves, and returns days later via Google is a new session
   with organic first-touch — the IG assist is not credited. Cross-
   device (IG on phone → book on laptop) is likewise unattributed.
   This plan therefore measures **same-session, last-explicit-campaign
   -replacing-direct** attribution and says so; it does not claim
   multi-touch truth.
5. **First-touch vs GA4 session scope differ.** First-party stores
   first-touch per tab session and stamps it on the reservation; GA4
   session source/medium reflects the session's landing. They will
   usually agree for IG arrivals and can legitimately differ for
   mixed journeys. Disagreement is information, not an error to
   reconcile away.

## 5. Missing pieces (named, not activated)

| Gap | Consequence | Where it would be fixed (future, owner-approved) |
|---|---|---|
| IG profile visits + link/sticker taps (stages 1–2) | Top of funnel denominator lives only in IG Insights; site data starts at arrival | Account holder exports/screenshots Insights weekly (§7); no code fix exists |
| `booking_confirmed` event | GA4 cannot show request→confirmed by campaign | Admin already can (`lib/marketing.ts`); GA4 event would be a future server-side design (Phase 8/13 P-10) — not activated |
| WhatsApp conversation start/reply; answered phone call | Click→conversation rate unknown; clicks must stay "intent" | Manual log by whoever answers (date + "from site/IG" if guest says so); no tracking code |
| GA4 custom dimensions for attribution params | Event-level source/medium breakdown not in standard GA4 reports | Optional GA4-Admin registration (§4.2); session dimensions suffice meanwhile |
| `utm_content` first-party | Item identity must live in campaign (register convention already does this) | No change needed under the convention |
| Cross-session / cross-device attribution | Returning guests re-attributed to their return channel | Accepted limitation; do not "fix" with fingerprinting or personal data |

## 6. Measurement table (fill only from the named source)

One row per week (plus the Dec 19 baseline row). Blank = not measured
yet, never zero-filled by assumption. Distinguish **0** (measured,
none) from **—** (not measured / not processed yet).

| Metric | Source | Dec 19 baseline | Week of ____ |
|---|---|---|---|
| IG profile visits (7d) | IG Insights (owner) | — | |
| IG bio link taps (7d) | IG Insights (owner) | — (no link live yet) | |
| Story sticker taps per story id | IG Insights (owner) | — | |
| Sessions `instagram/social` by campaign | GA4 Traffic acquisition | | |
| Sessions `google/organic` (context) | GA4 | | |
| Sessions `google-business-profile/referral` | GA4 | — (link not applied) | |
| `landing_view` channel=social | First-party (admin stats, 30d rolling — note window) | | |
| `unit_view` channel=social, top units | First-party | | |
| `availability_search` channel=social | First-party | | |
| `booking_form_start` channel=social | First-party | | |
| `booking_request` channel=social (first-party server) | First-party | | |
| `booking_request` GA4 (consenting subset) | GA4 Events | | |
| Requests with attribution source=instagram (by campaign) | Admin reservations / marketing | | |
| Confirmed among those (admin status) | Admin reservations / marketing | | |
| `whatsapp_click` channel=social by location | First-party | | |
| `phone_click` channel=social | First-party | | |

Derived rates (only when both numbers are measured, same window,
same system): landing→unit_view, unit_view→form_start,
form_start→request (first-party); request→confirmed (admin).
Never compute a rate across systems (e.g. GA4 sessions ÷ first-party
requests) or across windows (30d rolling events ÷ all-time
reservations). At current volume (Phase 13: ~12 organic clicks/month
run-rate, IG link not yet live) most cells will be 0 or — for weeks;
that is the honest baseline, not a failure.

## 7. Procedure — Dec 19, then weekly

**Dec 19, 2026 (72h baseline read; data-collection checkpoint, not a
verdict — Phase 11 framework):**

1. Record check date/time (Africa/Casablanca) and exact windows:
   GA4 range, GSC range (lags ~2–3 days), first-party rolling 30d UTC.
2. GA4 (`G-X3RQ865EGC`): Traffic acquisition → session source/medium
   (+ campaign breakdown); Events → `unit_view`, `whatsapp_click` by
   location, `booking_form_start`, `booking_request`. If GA4 shows 0,
   distinguish no-consenting-visitors vs still-processing (24–48h) vs
   no traffic using Realtime + first-party counts before concluding
   anything (Phase 11 interpretation table).
3. First-party: admin statistiques/marketing — funnel counts by
   channel, requests/confirmed by attribution campaign. Cross-check
   any `booking_request` against the admin reservation list (truth).
4. GSC pages/queries export per Phase 11 (incl. `centrico 2 tanger`
   landing check) — organic context for the same window.
5. Instagram Insights: only if the account holder supplies it; record
   profile visits/link taps as owner-supplied, dated. If BIO-FR is not
   yet applied, record "no bio link live — stage 2 not measurable"
   rather than a zero.
6. Fill the Dec 19 column of §6; write one dated paragraph: what was
   measured, what was —, what changes before next read. No rate, no
   forecast, no "tracking is broken" claim without a consented test
   session proving it.

**Weekly thereafter (same weekday/time):**

1. Repeat steps 1–5 for the trailing 7 days (GA4/IG) and note the
   first-party 30d-rolling window explicitly; keep one running §6
   table, one column per week.
2. Per-campaign read: any `ig-story-*` / `ig-reel-*` / `ig-creator-*`
   campaign with landings → follow it down the first-party funnel
   (unit_view → form_start → request) and check admin for attributed
   requests/confirmed. A campaign with taps (Insights) but no
   landings = link problem to investigate; landings but no unit_view
   = landing mismatch; form starts but no requests = form friction.
   Each is a hypothesis to verify, not a conclusion from one week.
3. Reconcile: GA4 `booking_request` ≤ first-party `booking_request`
   ≤ admin requests for the window (consent + dedupe explain gaps,
   §3). If GA4 exceeds first-party, suspect duplicate client fires.
4. Log any link applied/retired that week in the register change log
   (§7 of register) so series breaks stay explainable.
5. Report in plain words: arrivals by channel, requests, confirmed,
   what is still —. WhatsApp clicks reported as intent, separately,
   never added to requests.

## 8. Guardrails

- Activate nothing from this plan without owner approval: no GA4
  custom dimensions, no `booking_confirmed` implementation, no bio/GBP
  link application, no creator outreach, no ads.
- No invented data: unmeasured stays —, estimates labelled estimate,
  small numbers reported as counts (not percentages with false
  precision).
- No personal data in analytics or UTMs; attribution stays coarse
  (channel/source/medium/campaign/landing path/referrer host).
- Consent gating is a feature, not a bug to circumvent: no
  fingerprinting, no consent-wall dark patterns, no server-side
  replay of non-consented GA4 events.
