# CENTRICO Phase 10 — 72h Analytics Baseline (fill-in sheet)

**Written:** 2026-12-16 (Phase 10, Lane A) · **Measurement point:** 2026-12-19
(72h after GA4 activation 2026-12-16 ~16:10 UTC) · **Site:** https://centrico.ma
**Scope:** documentation only. Production read-only; no code/production/social/GBP
change made or authorised by this file. **No analytics value is invented here.**

Sources read: `CENTRICO-GSC-BASELINE-VS-CURRENT.md`,
`CENTRICO-GSC-GA4-PERFORMANCE-REPORT.md`, `GSC-GA4-SETUP-2026-12-16.md`,
`CENTRICO-GA4-CONVERSION-READINESS.md`, `CENTRICO-30-DAY-SEO-GROWTH-PLAN.md`,
`CENTRICO-GEO-AUTHORITY-AUDIT.md`, `CENTRICO-DAY-3-IMPLEMENTATION-REPORT.md`,
`CENTRICO-KEYWORD-TO-PAGE-MAP.csv`. Live title/H1 verification 2026-12-16 is in
`CENTRICO-PHASE-10-SEO-GEO-OPPORTUNITIES.md`.

## 0. Status vocabulary — use exactly one per field

| Status | Meaning |
|---|---|
| `VALUE` | A real number read from the named source, with date range written next to it |
| `ZERO (measured)` | Source was processing and reported 0 for a closed date range |
| `MISSING` | Field/event does not exist or was never collected — not evidence of 0 |
| `NOT PROCESSED YET` | Property/event exists, reporting lag (24–48h+) has not closed |
| `CONSENT-BLOCKED (partial)` | GA4 only counts visitors who accepted consent; true total is higher, unknown |
| `NOT APPROVED` | Collecting it needs owner/management approval first (e.g. confirmed bookings in GA4) |

**Hard rule:** missing / not-processed / consent-blocked is never written as 0,
and never presented as "no traffic". GA4 alone is never the total for requests —
the first-party/server count is the number of record.

## 1. Known baseline carried into Phase 10 (do not overwrite)

### GSC baseline (reported, 3 months to 2026-12-14)
- 36 clicks / 1,117 impressions / CTR 3.2% / average position ~5.
- Devices: mobile 29 of 36 clicks (mobile-first for every fix).
- Countries (clicks): MA 17, ES 7, FR 5, NL 2, DE 2; US 51 impressions / 0 clicks.
- Top queries: `centrico tanger` 150 imp / 3 clicks; `centrico 2 tanger`
  87 imp / 2 clicks; `centrico` 22 imp / 0; `hotel centrico` 13 imp / 0;
  `what hotels are available in tangier` 14 imp / 0; `hoteles en tánger` 8 imp / 0;
  `hotel barato tanger` 1 imp / 1 click.
- Sitemap: 124 URLs submitted 2026-12-16, status success, 124 discovered.
- Indexing: 5 priority pages verified indexed 2026-12-16 (`/ar`, `/en`, `/es`,
  C3 FR + AR per 30-day plan; home + `/ar` shown indexed at request time).
  Full-124 indexed count: **MISSING** (not yet read from Pages report).

### GA4 baseline
- Property "Centrico", timezone Africa/Casablanca, currency MAD, web stream
  https://centrico.ma, Measurement ID `G-X3RQ865EGC`, activated 2026-12-16
  via admin setting (no code deploy), consent-gated (`anonymize_ip`, no gtag
  before consent — verified headless 2026-12-16).
- At last check (2026-12-16): **no data in reports — status NOT PROCESSED YET**,
  not zero traffic.
- Events implemented (consent-gated GA4 copy + first-party always):
  `landing_view`, `whatsapp_click` (floating/footer/menu/map/unit/sticky/
  contact/confirmation locations), `unit_view` (= apartment view),
  `booking_form_start`, `booking_request` (client after success + trusted
  server record, duplicate-skipped). No PII in payloads.
- `booking_confirmed` in GA4: **NOT IMPLEMENTED / NOT APPROVED** — confirmation
  is a manual admin act; server-side/offline proposal exists in
  `CENTRICO-GA4-CONVERSION-READINESS.md` §1.5 and needs owner approval +
  API secret + consent design. Confirmed bookings are read from admin/DB only.
- Known first-party proof point: first direct booking 2026-12-14 via organic
  Google (landing `/`), confirmed 1,470 MAD, unpaid — funnel proof, not a baseline.
- Fact base for interpreting any number: 17 apartments, confirmed prices
  599–873 MAD/night, manual confirmation, pay on arrival, WhatsApp 0660021117.

## 2. GA4 fill-in table — complete on 2026-12-19

Date range to use: **2026-12-16 → 2026-12-19** (note partial first day; GA4
activated ~16:10 UTC on the 16th). Also record Realtime/DebugView separately —
never mix Realtime into the range totals.

| # | Field | Where to read (GA4 UI) | Value 2026-12-19 | Status today (2026-12-16) |
|---|---|---|---|---|
| A1 | Active users | Reports → Engagement / Home | _fill_ | NOT PROCESSED YET + CONSENT-BLOCKED (partial) |
| A2 | New users | Reports → Acquisition → User acquisition | _fill_ | NOT PROCESSED YET + CONSENT-BLOCKED |
| A3 | Sessions | Reports → Engagement | _fill_ | NOT PROCESSED YET + CONSENT-BLOCKED |
| A4 | Engaged sessions / engagement rate | Reports → Engagement | _fill_ | NOT PROCESSED YET + CONSENT-BLOCKED |
| A5 | Organic Search sessions | Acquisition → Traffic acquisition → Session default channel group = Organic Search | _fill_ | NOT PROCESSED YET + CONSENT-BLOCKED |
| A6 | Organic landing pages (top 10, with sessions) | Engagement → Landing page, filter channel = Organic Search | _fill_ | NOT PROCESSED YET + CONSENT-BLOCKED |
| A7 | All landing pages (top 10) | Engagement → Landing page | _fill_ | NOT PROCESSED YET + CONSENT-BLOCKED |
| A8 | Country split (sessions) | Demographics → Geographic details | _fill_ | NOT PROCESSED YET + CONSENT-BLOCKED |
| A9 | Language split — by URL prefix `/ar` `/en` `/es` FR unprefixed (GA4 language dimension is browser language, label it as such if used) | Landing page grouped by prefix | _fill_ | NOT PROCESSED YET + CONSENT-BLOCKED |
| A10 | Device split (mobile/desktop/tablet) | Tech → Tech details / device category | _fill_ | NOT PROCESSED YET + CONSENT-BLOCKED |
| A11 | Apartment views (`unit_view` count, top units) | Engagement → Events → `unit_view` | _fill_ | Event IMPLEMENTED; count NOT PROCESSED YET + CONSENT-BLOCKED. First-party count = cross-check |
| A12 | WhatsApp clicks (`whatsapp_click`, by `location` if dimension available) | Engagement → Events → `whatsapp_click` | _fill_ | Event IMPLEMENTED; count NOT PROCESSED YET + CONSENT-BLOCKED. First-party count = cross-check |
| A13 | Booking form starts (`booking_form_start`) | Engagement → Events | _fill_ | Event IMPLEMENTED; count NOT PROCESSED YET + CONSENT-BLOCKED |
| A14 | Booking requests (`booking_request`) | Engagement → Events | _fill_ | Event IMPLEMENTED; count NOT PROCESSED YET + CONSENT-BLOCKED. **Server/admin request count is the number of record — record it beside GA4** |
| A15 | Confirmed bookings | Admin/DB only | _fill from admin_ | GA4: NOT APPROVED / NOT IMPLEMENTED. Admin count is valid; never estimate from A14 |
| A16 | Consent acceptance rate | — | _fill only if a source exists_ | MISSING (no consent-rate metric implemented; do not invent). Note qualitatively if banner behaviour observed |
| A17 | Source/medium split (google organic, direct, social, referral) | Acquisition → Traffic acquisition | _fill_ | NOT PROCESSED YET + CONSENT-BLOCKED |

Funnel read (only if A11–A14 all have values): unit_view → form_start →
booking_request, GA4 and first-party side by side, with the consent gap stated.
A drop between GA4 and first-party is expected (non-consent share), not a bug.

## 3. GSC fill-in table — complete on 2026-12-19

Property: Domain `centrico.ma` (verified 2026-12-16). GSC data lags ~2–3 days,
so on 2026-12-19 the freshest closed days may end ~2026-12-16/17 — write the
exact range GSC shows. Compare against §1 baseline only; do not overwrite it.

| # | Field | Where to read (GSC UI) | Value 2026-12-19 | Status today (2026-12-16) |
|---|---|---|---|---|
| G1 | Clicks / impressions / CTR / avg position (last 7d and last 28d, exact ranges noted) | Performance → Search results | _fill_ | Baseline VALUE (3mo to 2026-12-14, §1); 7d/28d splits NOT MEASURABLE YET without fresh export |
| G2 | Queries table (top 25: query, clicks, imp, CTR, position) | Performance → Queries | _fill_ | Baseline top queries VALUE (§1); fresh table MISSING |
| G3 | Branded vs non-branded split (branded = contains centrico) | Derived from G2 | _fill_ | Baseline: branded dominates; non-branded ES/EN small but present |
| G4 | Pages table (top 25 URLs) + wrong-page check: does `centrico 2 tanger` land `/proprietes/centrico-2`? | Performance → Pages (+ query filter) | _fill_ | MISSING — open risk from baseline doc |
| G5 | Countries (clicks/imp) | Performance → Countries | _fill_ | Baseline VALUE: MA17 ES7 FR5 NL2 DE2 clicks, US 51/0 |
| G6 | Devices (mobile share) | Performance → Devices | _fill_ | Baseline VALUE: mobile 29/36 clicks |
| G7 | Language split by URL prefix (`/ar` `/en` `/es` FR) | Pages table grouped by prefix | _fill_ | MISSING |
| G8 | Indexed count of 124 + exclusions by reason (incl. the 1 duplicate-exclusion identity) | Indexing → Pages | _fill_ | 5 priority indexed VALUE; full count MISSING |
| G9 | Sitemap status / discovered / last read | Indexing → Sitemaps | _fill_ | VALUE 2026-12-16: success, 124 discovered |
| G10 | Search appearance / rich results | Performance → Search appearance | _fill_ | MISSING |
| G11 | Core Web Vitals (mobile/desktop groups) | Experience → Core Web Vitals | _fill_ | MISSING in this lane (not read; do not carry over lab scores as field data) |
| G12 | Manual actions / security issues | Security & Manual Actions | _fill_ | MISSING (not checked in this lane; expected none — verify, don't assume) |

## 4. Dec 19 fill-in procedure (exact steps)

1. **Access:** sign in with the account that owns the GSC Domain property and
   GA4 property (recorded in setup doc). Stop on login rejection/lock — never
   guess credentials. If access is unavailable, mark every field
   `MISSING — access` and report that; do not substitute estimates.
2. **GA4 first:** set date range 2026-12-16 → 2026-12-19, timezone
   Africa/Casablanca. Fill A1–A17. For each: value + status. If a report shows
   0 for a closed day after processing, write `0 — ZERO (measured)`; if the
   report is still empty/processing, write `NOT PROCESSED YET`, not 0.
3. **First-party cross-check:** read admin/first-party counts for the same range
   (unit views, WhatsApp clicks, form starts, requests, confirmed) and write
   them beside A11–A15. Confirmed (A15) comes only from admin.
4. **GSC second:** Performance, note the exact available date range, fill
   G1–G12. Export Queries + Pages (CSV) and file the export name/date here.
5. **Compare, don't overwrite:** add a dated "2026-12-19 readout" section below
   §2/§3 with deltas vs §1 baseline. Baseline numbers stay untouched.
6. **Interpretation rules:** 72h is a smoke test of measurement, not a trend.
   No ranking/traffic/booking promise from 3 days of data. US/EN CTR and
   branded CTR are watch items, not verdicts. Any title/content change still
   needs staging + owner approval (see opportunities doc).
7. **Evidence:** dated screenshots or exports for every filled value; a value
   without a source artefact is marked NOT VERIFIED.

## 5. What would make this baseline wrong (check before trusting it)

- Consent banner broken/blocking → GA4 near-zero while first-party counts move.
  Test: accept consent → gtag loads → DebugView event (test click only, no
  real booking, no WhatsApp message sent).
- Duplicate GA4 tag or wrong ID → inflated sessions. ID must be `G-X3RQ865EGC`.
- GSC property confusion: an older management verification TXT exists; make
  sure numbers come from the Domain property verified 2026-12-16.
- Test/internal traffic in the range: note any operator test clicks with dates
  so they are not read as guest demand.
