# CENTRICO — GA4 Growth Dashboard Spec (Phase 7, Lane B)

**Date:** 2026-12-16 · Spec + readiness only. Nothing was activated, renamed or
changed; no event was sent by this document. Code evidence:
`CENTRICO-GA4-CONVERSION-READINESS.md` (Phase 5, code-verified 2026-12-16).
**Classifications:** VERIFIED · IMPLEMENTED ON STAGING · READY FOR OWNER APPROVAL ·
BLOCKED · NOT VERIFIED.

## 1. Measurement architecture — VERIFIED

- GA4 measurement ID **`G-X3RQ865EGC`**, live and **consent-gated** (ID present in
  live centrico.ma HTML, fetched 2026-12-16; set via admin setting, not hardcoded).
  `gtag.js` loads only after explicit consent acceptance (180-day cookie);
  declining loads nothing. `anonymize_ip: true`.
- **Two pipelines by design:**
  1. **GA4 (consent-sampled)** — events reach Google only for guests who accepted
     consent *before* the event. Pre-consent events in the same session are not
     retro-sent (privacy-correct; do not "fix" by replaying the queue).
  2. **First-party funnel (complete, no PII)** — `/api/events` beacon + trusted
     server records; allowlisted event names, unit/lang/location + sanitized
     first-touch attribution only. No IP, user agent, name, phone or email.
- **Reporting rule:** GA4 and first-party counts are always shown side by side.
  GA4 alone is never presented as total requests; the server-side
  `booking_request` count and admin confirmed count are the numbers of record.
- Every event carries sanitized first-touch attribution (channel/source/medium/
  campaign/landing path/referrer host), so organic/social/direct can be segmented
  in both pipelines once UTM links exist (see approval plan UTM scheme).

## 2. Event inventory

| Requested event | Actual name | Status | Trigger | Key params (no PII) | Dedupe |
|---|---|---|---|---|---|
| `apartment_view` | **`unit_view`** | IMPLEMENTED live, VERIFIED in code | Unit page mount, once per mount | `unit` slug, `lang`, attribution | Once per mount; remount = new view (correct); prefetch does not fire |
| `whatsapp_click` | `whatsapp_click` | IMPLEMENTED live, VERIFIED (24+ CTA locations) | Click on any WhatsApp CTA | `location`, `lang`, `unit`/`property` where scoped, attribution | One handler per anchor; double-tap = 2 intent clicks (acceptable — intent, never a booking) |
| `booking_form_start` | `booking_form_start` | IMPLEMENTED live, VERIFIED | First focus inside reservation form | `unit` selected at first focus, `lang`, attribution | Ref-guarded: exactly once per form mount |
| `booking_request_submit` | **`booking_request`** | IMPLEMENTED live, VERIFIED | Client: only after `POST /api/bookings` returns 200/201 with reference. First-party: trusted server record | `unit`, `check_in`, `check_out`, `guests`, `nights`, `total_mad`, attribution — no name/phone/email/reference | Submit disabled while sending; server dedupes booking and skips event for duplicates; public beacon cannot forge it (server-only) |
| `booking_confirmed` | — | **NOT IMPLEMENTED** (by design — see §3) | — (proposal: admin CONFIRMED transition) | Proposal: `unit`, `lang`, `nights`, `total_mad`, attribution channel — no PII, no CTR- reference | Proposal: status-transition guard, server-only |

Name mapping note: `unit_view` and `booking_request` are the historical internal
names. Renaming in code would split history; if GA4 reporting wants the literal
`apartment_view` / `booking_request_submit`, map via GA4 Admin custom
definitions/event modification — READY FOR OWNER APPROVAL, not required.
`payment_start` exists in the allowlist but nothing calls it (pay on arrival, no
payment UI) — correctly inert, VERIFIED.

**Request ≠ confirmed, enforced in measurement:** `booking_request` fires when a
request row exists, never on button click and never as "booking confirmed" in any
report label. The confirmation page is not a conversion event (it renders for
pending requests too).

## 3. `booking_confirmed` — proposal (READY FOR OWNER APPROVAL, implement only on order)

Confirmation is an **admin-side, asynchronous** act: the administration validates
by phone/WhatsApp and moves the reservation to CONFIRMED; the guest may not be on
the site. A client-side event therefore cannot measure it truthfully.

**Proposed design (genuine admin confirmation only):**
1. Add `booking_confirmed` to the event allowlist + server-only set; record it
   (trusted) from the admin status-change path **only** on transition into
   CONFIRMED, guarded by previous status ≠ CONFIRMED — re-saves and CHECKED_IN
   transitions never re-fire. Exactly once per reservation.
2. Params, no PII: `unit` slug, `lang`, `nights`, `total_mad`, attribution
   channel/source/medium/campaign copied from the reservation's stored first-touch
   attribution. **Never** name, phone, email or CTR- reference in GA4.
3. GA4 delivery, in order of preference:
   a. **Measurement Protocol** (server → GA4) with a `client_id` captured at
      booking submit **only when consent was granted**; no consent → no GA4 event,
      first-party count still recorded. Needs an API secret in server env
      (management credential — BLOCKED until provided) + owner approval of the
      new data flow. Retries must not blind-re-fire (send once, log failure).
   b. **Manual reconciliation** (no code, no secret): periodic export of confirmed
      count + value by channel from admin statistiques into reporting. Sufficient
      at current volume.
4. Until implemented: confirmed bookings are reported from admin statistiques
   only; never estimated in GA4 from `booking_request`.

Test method (staging only, if approved): test request → confirm in admin →
exactly one first-party `booking_confirmed` (+ one GA4 DebugView event if MP
enabled, unit/total only, no PII) → re-save → no second event. Never test-submit
on production.

## 4. Dashboard spec

One weekly snapshot (dated), 30-day comparison vs the 2026-12-16 baseline.
Sources: **FP** = first-party funnel/admin, **GA4** = consent-sampled,
**GSC** = Search Console, **IG** = Instagram Insights (owner-only access).

### 4.1 Baseline values (2026-12-16)

| Metric | Baseline | Source | Classification |
|---|---|---|---|
| GSC clicks / impressions / CTR / avg. position | 36 / 1,117 / 3.2% / ~5 | GSC | VERIFIED baseline |
| GSC mobile clicks | 29 of 36 | GSC | VERIFIED baseline |
| GSC US impressions / clicks | 51 / 0 | GSC | VERIFIED baseline |
| Priority pages verified indexed | 5 (`/ar`, `/en`, `/es`, C3 FR+AR) of 124 sitemap URLs | GSC/Phase 6 | VERIFIED |
| GA4 sessions / events | **No data yet** (consent-gated, newly live) | GA4 | NOT MEASURABLE YET |
| Consent acceptance rate | Unknown | GA4/FP | NOT VERIFIED |
| Instagram followers / posts | 6,504 / 49; bio link clicks impossible (no link) | IG snapshot | VERIFIED snapshot; link taps NOT MEASURABLE YET |
| Social → site sessions/requests | No UTM link live | FP/GA4 | NOT MEASURABLE YET |
| Confirmed direct bookings (all-time reference) | First direct booking 2026-12-14 (existing record; not a funnel rate) | Admin | VERIFIED record; rate NOT MEASURABLE YET |

### 4.2 Weekly dashboard rows

| # | Row | Definition | Source | Baseline cell today |
|---|---|---|---|---|
| 1 | Sessions by channel | Organic / social (UTM) / direct / referral / other, first-touch attribution | FP + GA4 side by side | GA4: NOT MEASURABLE YET |
| 2 | Apartment views | `unit_view` count; unique-unit spread C1–C17 | FP (complete) + GA4 | NOT MEASURABLE YET (no volume read) |
| 3 | WhatsApp clicks | `whatsapp_click` by `location` (floating, sticky, unit panel, assistant…) | FP + GA4 | NOT MEASURABLE YET |
| 4 | Booking form starts | `booking_form_start` | FP + GA4 | NOT MEASURABLE YET |
| 5 | Booking requests | Server-side `booking_request`, duplicates excluded — **requests, not bookings** | FP (number of record) + GA4 | Report actual admin count when read; never estimate |
| 6 | Confirmed bookings | Admin CONFIRMED count (+ value MAD) | Admin statistiques; GA4 only if §3 approved+implemented | Admin count when read; GA4: NOT IMPLEMENTED |
| 7 | Funnel rates | view→WhatsApp, view→form start, form start→request, request→confirmed | FP (+admin for last) | NOT MEASURABLE YET until volume exists; show counts beside any rate |
| 8 | Top pages | Landing + unit pages by views/requests | FP/GA4/GSC | GSC queries known (branded/ES/EN); page table NOT VERIFIED yet |
| 9 | Languages | FR/AR/EN/ES split of views, clicks, requests | FP `lang` + GSC | GSC: FR branded + ES + EN signals; AR baseline NOT VERIFIED |
| 10 | Apartments | Per-unit views → requests → confirmed (C1–C17) | FP + admin | NOT MEASURABLE YET |
| 11 | Search | Clicks/impressions/CTR/position; indexed count of 124; mobile share | GSC | 36 / 1,117 / 3.2% / ~5; 5 priority indexed; 29/36 mobile |
| 12 | Social | Followers, profile visits, link taps, top reel plays, DMs | IG Insights (owner shares dated numbers) | 6,504 / 49; link taps NOT MEASURABLE YET (no bio link) |
| 13 | Consent | Acceptance rate (explains GA4 vs FP gap) | GA4/FP | NOT VERIFIED |

### 4.3 Reading rules

- Every number dated; snapshots compared only to the 2026-12-16 baseline or the
  previous dated snapshot. No undated "growth" claims.
- Small numbers stay counts, not percentages ("2 of 3 requests confirmed", not
  "67% conversion") until volume justifies rates.
- GA4 < FP is expected (consent sampling + pre-consent events not retro-sent);
  a GA4/FP gap is not a bug and must not be "fixed" by pre-consent collection.
- `booking_request` is labelled **requests** in every table, chart and sentence.
  Confirmed comes only from admin (or §3 once implemented).
- No PII in any dashboard export: no guest names, phones, emails, references.
  Unit/lang/channel/value aggregates only.
- NOT MEASURABLE YET is a valid, required cell value — never backfill with an
  estimate, an OTA number or a follower count.

## 5. GA4 Admin configuration — NOT VERIFIED / approval-gated

- Key-event marking (`booking_request`, `whatsapp_click`), custom definitions
  (unit/lang/location), audiences, data retention: **NOT VERIFIED** in this lane
  (no GA4 UI access exercised). Marking key events is READY FOR OWNER APPROVAL,
  no code change.
- Event renames (`unit_view`→`apartment_view` etc.) in GA4 Admin: optional,
  READY FOR OWNER APPROVAL; code names stay.
- Measurement Protocol API secret for §3a: BLOCKED until management provides it
  through a secure channel; never in docs, chat or code.

## 6. Bottom line

The funnel is **implemented and honest up to the request** (VERIFIED in code,
consent-correct, PII-free, dedupe-guarded) and **deliberately stops before
"confirmed"**, because confirmation happens in admin, not in the browser. The
dashboard's job for the next 30 days is to replace NOT MEASURABLE YET cells with
dated counts — starting with the Instagram bio link that makes social measurable
at all — while keeping requests and confirmed bookings permanently separate.
