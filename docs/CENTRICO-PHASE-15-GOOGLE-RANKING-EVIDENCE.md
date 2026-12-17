# CENTRICO Phase 15 — Google Ranking Evidence (Lane A)

Date compiled: 2026-12-17 · Docs only · Production and staging read-only.
Nothing here authorises a code change, deploy, external edit, GBP claim/edit,
or spend. Published prices, titles and H1s are preserved exactly as live.
Companion: `docs/CENTRICO-PHASE-15-TECHNICAL-SEO-AUDIT.md`.

## 1. Evidence rules (binding for every figure below)

1. A phone observation is a **dated observation**, not a universal rank.
   Google results vary by device, location, language, personalisation,
   time and result-type mix. "#1 on the owner's phone in Tangier on
   2026-12-17" must never be restated as "CENTRICO ranks #1" without that
   qualifier, and never as a promise to management or a client.
2. Result types are kept separate: **organic** (blue-link) position,
   **Local Pack / Maps** position, and **AI Overview citation** are three
   different things. A page can be #1 organic below a Local Pack and still
   not be the first thing on screen.
3. Tool/search-sample order is not Google rank. Where a prior sample
   disagreed with the owner's phone, the phone wins (see §2.1 note).
4. No volume, CTR, conversion or revenue figure is stated unless it came
   from GSC/GA4/admin records. Seed keywords have **unmeasured** demand —
   unmeasured is not zero, and it is not a forecast.

## 2. Owner phone observations — 2026-12-17, Tangier

Source: owner, his own phone, Google, Tangier, 2026-12-17. Exact device
model, Google app vs browser, account signed-in state and time of day were
not recorded — record them next time (§5.1) so observations stay comparable.
Query language: French for all three queries below.

| # | Query (exact) | Lang | Date / location / device | Result type | centrico.ma observed | Neighbours observed |
|---|---|---|---|---|---|---|
| 1 | `appartement tanger luxe` | FR | 2026-12-17 · Tangier · owner phone | Organic | **#2 organic** | Mubawab above (#1), Avito below (#3) |
| 2 | `appartement meublé Bendiban réservation directe` | FR | 2026-12-17 · Tangier · owner phone | Organic **and** AI Overview | **#1 organic**, and cited in the AI Overview | AI Overview cited centrico.ma for: pay at arrival / no prepayment, and Centrico 12 at ~658 MAD/night, up to 3 guests |
| 3 | `appartement romantique Tanger surprise` | FR | 2026-12-17 · Tangier · owner phone | Organic, **below a Local Pack** | **#1 organic after the Local Pack** | Local Pack results appeared above the organic block; centrico.ma was first of the organic results, not first on screen |

### 2.1 Reading these three correctly

- Query 1 is a commercial, non-brand, district-free French query where the
  two classified portals (Mubawab, Avito) normally dominate. #2 between
  them, on that phone that day, is the strongest single non-brand signal
  recorded so far. It is still one observation: a prior search-tool sample
  for the same query returned sale-intent results (vente) with centrico.ma
  absent — proof that sample ≠ phone Google, and that intent mix for this
  query is unstable. Do not build a price/title change on it; the homepage
  title/H1/prices that produced it stay untouched.
- Query 2 is a long-tail district + direct-booking query — exactly the
  intent the site is built for. The AI Overview citation matters as much
  as the organic #1: the Overview repeated the site's own model (pay at
  arrival, no prepayment) and a unit-level fact (C12 ~658 MAD, up to
  3 guests). That unit fact is consistent with the live C12 page and its
  structured data (Offer 658 MAD/night, occupancy max 3 — re-verified
  read-only in the companion audit). AI Overview presence is volatile and
  query-specific; record it, never promise it.
- Query 3 must always be reported with its qualifier: **#1 organic after
  the Local Pack**. The Local Pack is driven by the management-owned
  Google Maps profiles, which are **never claimed or edited from here**
  (owner boundary). Website-side work can only strengthen the organic
  result and the website↔profile linking already live; it cannot move the
  Pack. Reporting query 3 as plain "#1 on Google" would be false.
- All three wins are French. They say nothing about Arabic, English or
  Spanish visibility, which the 2026-12-17 keyword research found absent
  in sample for Arabic across the board
  (`docs/CENTRICO-KEYWORD-RANKING-REAL-RESEARCH-2026-12-17.md`). French
  local-intent is winning; Arabic remains the open gap. Both statements
  are true at once.

### 2.2 PageSpeed — owner observation

| Metric | Owner-observed (mobile) | Date / source |
|---|---|---|
| Performance | 100 | Owner phone, 2026-12-17 |
| Accessibility | 100 | Owner phone, 2026-12-17 |
| Best Practices | 100 | Owner phone, 2026-12-17 |
| SEO | 100 | Owner phone, 2026-12-17 |

This is recorded as an **owner observation**, not re-run in this lane.
The companion audit deliberately does **not** claim a PageSpeed score: it
reports independent curl timing/headers only, and explains why those
numbers (taken through an egress proxy) cannot confirm or refute a
Lighthouse score. A lab score of 100 also does not by itself prove field
Core Web Vitals pass — that needs CrUX/GSC field data, which a site this
young may not have yet. Check GSC → Core Web Vitals on 2026-12-19 and
record "no field data yet" if that is what it shows; do not substitute
the lab score for it.

## 3. GSC baseline (frozen — do not overwrite)

Source: Google Search Console, recorded 2026-12-16
(`docs/CENTRICO-GSC-BASELINE-VS-CURRENT.md`,
`docs/CENTRICO-PHASE-11-DEC19-MEASUREMENT-FRAMEWORK.md`).

| Metric | Baseline | Window / note |
|---|---|---|
| Clicks | 36 | 3 months to 2026-12-14 |
| Impressions | 1,117 | 3 months to 2026-12-14 |
| CTR | 3.2% | 36 / 1,117 |
| Average position | 5 | 3 months to 2026-12-14; brand-heavy, see below |
| Query mix | Brand-heavy | Top queries branded (e.g. `centrico tanger`, `centrico 2 tanger`); non-brand queries small |
| Pages with clicks | Homepage only | Only `/` had clicks in the baseline window |
| Sitemap | 124 URLs submitted | 31 paths × FR/AR/EN/ES |
| Indexing at baseline check | Home + `/ar` shown indexed in inspection UI | 2026-12-16, at request time — not a full indexed-count audit |

Derived run-rate (expectation-setting, not a target): ≈12 clicks/month,
≈372 impressions/month. At this volume a single week of movement is
inside noise; the Dec 19 check (§5) is a direction check, not a verdict.
Average position 5 is flattered by brand queries — it must always be
reported split brand vs non-brand from now on (§5.2), or it will mislead.

## 4. Keyword universe — what is measured vs seed

Source: Phase 13 local SEO keyword database
(`docs/CENTRICO-PHASE-13-LOCAL-SEO-KEYWORD-DATABASE.md`).

| Class | Count | Meaning |
|---|---|---|
| Total mapped keywords | 133 | Each mapped to an existing URL among the 124; no doorway/variant pages |
| Real GSC rows | 7 | Measured demand (impressions/clicks, 3 mo to 2026-12-14) |
| Seed rows | 126 | **Unvalidated** — no volume, position, CTR or traffic claimed or implied |

Rules that follow:

- A seed row graduates only when dated GSC numbers are written into the
  database. Until then, "133 keywords" must never be presented as
  "133 ranking opportunities with demand".
- The three phone observations in §2 do not graduate any seed row by
  themselves — they are observations to re-check against GSC queries on
  Dec 19 (does `appartement tanger luxe` appear with impressions? on
  which page?).
- Arabic seed rows are the priority to validate, because French already
  has phone evidence and Arabic has none.

## 5. Dec 19 measurement plan (2026-12-19)

Purpose: first comparable before/after read against the §3 baseline.
GSC data lags ~2–3 days, so a Dec 19 check effectively reads data to
~Dec 16–17 — state the actual latest date GSC shows, every time.
Record the exact production deploy dates of anything being measured
(Phase 5/7/8, Phase 11/12 publishes); a comparison without deploy
timestamps is invalid. Invent nothing: empty cells stay empty and are
labelled "not measurable yet", never zero-filled.

### 5.1 Phone re-check (owner, Tangier, same conditions)

Re-run the three §2 queries plus the Arabic priority set, recording for
each: exact query, language, date/time, location (Tangier), device,
Google app or browser, signed-in or not, result type (organic / Local
Pack / AI Overview), centrico.ma position **within that result type**,
which URL landed, and the neighbours above/below. Screenshot each SERP.

Arabic priority queries to phone-check (from the Phase 13 seed set;
demand unvalidated until GSC says otherwise):

- شقق مفروشة في طنجة للكراء باليوم
- شقق مفروشة طنجة الدفع عند الوصول بدون دفع مسبق
- شقق مفروشة الإدريسية طنجة
- شقق مفروشة بندبان طنجة
- شقق عائلية مفروشة طنجة غرفتين للكراء اليومي

"Absent" is a valid recorded result — write "not in first screen / not
found in top 10 organic, [date]", never an invented position number.

### 5.2 GSC export checklist

Property: `centrico.ma` Domain property. For every export record the
date range and whether it is final or still accumulating. Use both:
custom range 2026-12-15 → latest available, and a matched 28-day window.

1. **Totals:** clicks, impressions, CTR, average position — vs §3.
2. **Language split:** classify queries FR / AR / EN / ES (script +
   vocabulary; Arabic-script queries = AR). Report clicks/impressions
   per language. Baseline had no recorded language split — Dec 19
   becomes the language baseline; say so, don't back-fill.
3. **Brand vs non-brand:** brand = query contains "centrico"
   (case-insensitive); everything else = non-brand. Report both
   subtotals for clicks, impressions, CTR, position. **Growth claims
   rest on non-brand only.**
4. **Arabic specifically:** Arabic-script queries listed individually
   (query, clicks, impressions, CTR, position, landing page). Zero
   Arabic impressions, if that is the result, is recorded as zero
   *impressions in window* — not as "Arabic pages not indexed" (that is
   step 7).
5. **Priority pages:** impressions/clicks/CTR/position for `/`, `/ar`,
   `/en`, `/es`, both building pages (`/proprietes/centrico-1`,
   `/proprietes/centrico-2` + AR versions), the four landings (luxe /
   famille / romantique / centre, FR + AR), both guides (FR + AR), and
   C1–C17 unit pages (FR at minimum, AR if any impressions). A page
   absent from the export = 0 impressions in range, **not** proof of
   non-indexing.
6. **Position buckets:** count queries (and impressions) in buckets
   1–3 / 4–10 / 11–20 / 21–50 / 51+, split brand vs non-brand. This is
   the honest replacement for a single average position.
7. **CTR:** overall, brand, non-brand, and per priority page. Flag
   high-impression/low-CTR rows for title/description review — but any
   title change still needs owner approval and must not touch the
   winning homepage title/H1 without explicit instruction.
8. **Indexing:** indexed count vs 124 sitemap URLs; exclusion reasons
   with counts verbatim (discovered/crawled-not-indexed, alternate,
   duplicate…). URL-inspect only: 4 language homes + AR priority pages
   (`/ar`, `/ar/appartements-luxe-tanger`, `/ar/appartements-famille-tanger`,
   `/ar/proprietes/centrico-1`, `/ar/proprietes/centrico-2`) + any page
   that lost impressions. No mass indexing requests.
9. **Sitemaps:** last-read date, discovered = 124 expected, errors verbatim.
10. **Core Web Vitals (field):** record pass/fail/no-data per device
    exactly as shown; lab 100 (§2.2) is not a substitute.

### 5.3 Conversions — qualified inquiries and confirmed organic

Definitions (Phase 14 attribution plan,
`docs/CENTRICO-PHASE-14-BOOKING-ATTRIBUTION-PLAN.md`): a WhatsApp/phone
**click is intent, never a booking**; a submitted **request is not a
confirmed booking** (administration confirms manually, pay on arrival);
only an admin record at status CONFIRMED is a confirmed booking.

For the window 2026-12-16 → latest, report each stage separately,
organic channel only, first-party and GA4 (consent-gated subset) side by
side, never merged:

| Stage | Source | Dec 19 cell |
|---|---|---|
| Organic sessions / landing pages by language | GA4 + first-party | _fill from data_ |
| Apartment views (`unit_view`) by unit | GA4 + first-party | _fill from data_ |
| WhatsApp clicks (`whatsapp_click`) by location | GA4 + first-party | _fill from data_ |
| Booking form starts (`booking_form_start`) | GA4 + first-party | _fill from data_ |
| Booking requests submitted, organic-attributed | Admin reservation rows (attribution channel) | _fill from data_ |
| **Qualified inquiries** | Admin: organic requests with real dates/guests/contact that management could act on (define once, apply consistently; spam/test excluded, count stated) | _fill from data_ |
| **Confirmed organic bookings** | Admin: organic-attributed rows at CONFIRMED, with unit, dates, nights × published price | _fill from data_ |

Ratios to report (with denominators stated): requests per 100 organic
sessions, qualified per request, confirmed per qualified. If any
denominator is 0 or single-digit, report counts only and label ratios
"not meaningful yet". No revenue is claimed from requests, clicks or
AI Overview citations — only from confirmed bookings, and even then
"confirmed, pay on arrival" until actually paid.

### 5.4 How Dec 19 results may and may not be stated

- Allowed: "Non-brand impressions moved from X (baseline window) to Y
  (window, dates stated); Arabic queries: N impressions; phone re-check
  [date, Tangier]: query → result type + position."
- Not allowed: "#1 on Google" without query/date/location/result-type;
  any volume or forecast for the 126 seed keywords; CTR/position claims
  from a window GSC marks incomplete without saying so; booking/revenue
  claims from clicks or requests.
- Next measurement after Dec 19: weekly, same checklist, so the series
  stays comparable. One good week at this volume proves direction, not
  arrival.

## 6. Open / unresolved (preserved, not decided here)

- **Lt 54 vs Lt 74:** the management Maps profile for Centrico 2 displays
  "Lt 54"; the site publishes Rue Florencia Lt 74. Unresolved discrepancy,
  management's to confirm. Site address preserved as-is; GBP profiles are
  management's — never claimed or edited from here.
- **C10/C11 building assignment:** unproven at unit level; nothing in
  this evidence doc asserts a building for C10 or C11.
- **Arabic visibility:** no phone or GSC evidence of Arabic ranking yet;
  Dec 19 (§5.1–5.2) is the first structured check.
- **Field Core Web Vitals:** unknown until GSC shows field data.
