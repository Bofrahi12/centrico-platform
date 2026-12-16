# CENTRICO — Phase 11: Dec 19 Measurement Framework (Before / After)

Date: 2026-12-16 · Docs only · Production untouched.
Purpose: one repeatable procedure for the 2026-12-19 check (Day 4 of the
empty-keyword plan) and every check after it, so "before" and "after" numbers
are comparable and nobody claims an impact the data cannot support.

## 1. Baseline (frozen — do not restate from memory, use these figures)

| Metric | Baseline value | Source / window |
|---|---|---|
| GSC clicks | 36 | 3 months to 2026-12-14 |
| GSC impressions | 1,117 | 3 months to 2026-12-14 |
| GSC CTR | 3.2% | 36 / 1,117 |
| GSC average position | 5 | 3 months to 2026-12-14 |
| GSC mobile clicks | 29 of 36 (81%) | Same window — mobile-first is the default lens |
| GSC countries (clicks) | MA 17, ES 7, FR 5, NL 2, DE 2; US 51 impressions / 0 clicks | `docs/CENTRICO-GSC-BASELINE-VS-CURRENT.md` |
| Sitemap | 124 URLs | Re-verified live 2026-12-16 (Phase 7 report) |
| GA4 | Property live, consent-gated, **no data yet as of 2026-12-16** | Phase 7/10 reports; `components/Analytics.tsx` |

Derived run-rate (for expectations, not a target): ≈12 clicks/month,
≈372 impressions/month, ≈12 impressions/day across the whole property.
Any single-week movement is inside noise at this volume.

**Annotation rule:** record the exact production deploy date/time of each
change being measured (Phase 5 price list, Phase 7/8, Phase 11 H1) in the
check note. A before/after comparison without a deploy timestamp is invalid.
GSC data also lags ~2–3 days: a Dec 19 check effectively reads data to
~Dec 16–17.

## 2. Dec 19 procedure — Google Search Console

Property: `centrico.ma` (Domain property). For every export below, record:
date range used, filter set, and whether the range is final or still
accumulating (GSC "last 28 days" vs custom range — always state which).

1. **Performance → Search results**, custom range **2026-12-15 → latest
   available** (post-baseline window) AND a matched **28-day** window.
   Record clicks, impressions, CTR, average position.
2. **Queries tab:** export top 50 queries with clicks/impressions/CTR/
   position. Split manually into **brand** (contains "centrico") vs
   **non-brand** (everything else — e.g. appartements meublés Tanger,
   شقق مفروشة طنجة). Report both subtotals; growth claims rest on non-brand.
3. **Pages tab:** export top 50 pages. Check specifically: `/`, `/ar`, `/en`,
   `/es`, both building pages, C1–C17 apartment pages (FR at minimum),
   landings (luxe / famille / romantique / centre), guides. A page absent
   from the export = 0 impressions in range, **not** "not indexed" — index
   status is checked separately (step 7).
4. **Countries tab:** clicks/impressions per country; compare MA/ES/FR
   against baseline (17/7/5 clicks over 3 months — expect single digits).
5. **Devices tab:** mobile vs desktop vs tablet clicks/impressions/CTR/
   position. Baseline mobile share 29/36; flag if mobile CTR or position
   moves opposite to desktop.
6. **Search appearance / rich results** if present: FAQ or other appearance
   rows, impressions only — no action, just record.
7. **Indexing → Pages:** indexed count vs 124 sitemap URLs; list exclusion
   reasons with counts (discovered/crawled-not-indexed, alternate page,
   duplicate, etc.). URL-inspect only: home ×4 languages + any unit page
   that lost impressions vs the previous check. Do not mass-request indexing.
8. **Sitemaps:** last read date, discovered URLs = 124 expected; note any
   error verbatim.

Record everything in one dated table (metric | baseline | Dec 19 | window |
notes). Screenshot only the Performance header; exports are the evidence.

## 3. Dec 19 procedure — GA4

GA4 is consent-gated (`components/Analytics.tsx`): gtag loads **only** after
the visitor accepts the consent banner; declining or ignoring it sends
nothing to GA4. Events implemented in code:

| Event | Fired from | Meaning |
|---|---|---|
| `landing_view` | Home (`PageView`) | Home view |
| `unit_view` | Apartment page, with unit slug | Apartment view |
| `whatsapp_click` | All WhatsApp CTAs, with `location` (floating_button, sticky_bar, unit_panel, mobile_menu, footer, …) | WhatsApp intent — a click, never a booking |
| `phone_click` | Mobile menu / footer tel links | Call intent |
| `booking_form_start` | First focus inside reservation form | Form start |
| `booking_request` | Successful `POST /api/bookings` only (`pushEvent` in `ReservationForm.tsx`) | Request submitted — **not** confirmed; admin confirms manually |
| `search_result_click`, `collection_filter/sort`, `gallery_open`, `confirmation_view` | Availability results, collection, gallery, confirmation page | Funnel diagnostics |

Note: `booking_request` goes through `pushEvent` (GA4 only, post-consent);
the other events also fire a first-party beacon (`/api/events`, aggregate,
no PII) via `trackFirstPartyEvent`. First-party counts and GA4 counts will
therefore differ — GA4 is the consenting subset. Report both, never merge.

Procedure (Reports → Acquisition → Traffic acquisition, then Engagement →
Events / Pages and screens):

1. **Organic sessions:** session default channel group = Organic Search;
   record sessions, engaged sessions, engagement rate for the window
   2026-12-16 → latest, and state the window length in days.
2. **Landing pages (organic only):** session landing page × sessions —
   which language home / unit / landing actually receives search traffic.
3. **Apartment views:** `unit_view` event count by unit slug (custom
   parameter) and by page path; top 5 units + count of units with zero.
4. **WhatsApp clicks:** `whatsapp_click` count by `location`; ratio to
   organic sessions (clicks per 100 organic sessions), not raw count alone.
5. **Form starts:** `booking_form_start` count; starts per 100 organic
   sessions and per 100 unit views.
6. **Requests:** `booking_request` count with unit; cross-check against the
   admin booking list for the same window (admin list is truth; GA4 misses
   non-consenting guests). Never report GA4 requests as confirmed bookings.
7. **Consent context:** if GA4 shows sessions, note that an unknown share of
   visitors declined/ignored consent and is invisible here. No consent-rate
   figure exists in code today — do not estimate one.

## 4. Zero vs not-processed vs consent-blocked (read before reporting)

| Observation | Correct reading | Wrong reading to avoid |
|---|---|---|
| GSC metric = 0 for a query/page in range | Zero recorded impressions/clicks in that range (data processed) | "Page is not indexed / Google hates it" |
| GSC recent days missing or greyed | Not yet processed (2–3 day lag) — shorten the range, don't fill with zeros | Treating missing days as 0 and computing a "drop" |
| GA4 = 0 sessions/events on Dec 19 | One of: no consenting visitors yet, property still processing (24–48h), or genuinely no traffic. Check Realtime + first-party beacon counts to distinguish | "Zero traffic to the site" — GSC clicks and first-party beacons are the cross-check |
| GA4 events exist but far below first-party counts | Expected: consent subset. Ratio is information, not an error | "Tracking is broken" (verify with one consented test session before claiming breakage) |
| `booking_request` = 0 in GA4 but admin shows a request | Guest did not consent (or ad-blocked) — admin record wins | "The form/GA4 is broken" |
| Page absent from GSC Pages export | 0 impressions in range | Deindexing — confirm via Indexing report / URL inspection only |

Rule: **absence of data is reported as absence, with its cause class**
(zero / not-processed / consent-blocked / unknown), never converted to a
performance claim.

## 5. H1 change — expected signal and minimum data before claiming impact

Change under measurement (parent implementing): homepage semantic H1 becomes
the localized descriptive heading ("Appartements meublés à Tanger" /
"Furnished apartments in Tangier" / "شقق مفروشة في طنجة" / "Apartamentos
amueblados en Tánger", `lib/i18n/dict.ts` `heroTitleA/B`, rendered in
`HomeView.tsx`), with the brand slogan "THE ART OF STAYING" kept visual-only
(`aria-hidden`). Title/meta/URL unchanged.

**Expected signal, honestly:** an H1 alignment is a relevance/clarity fix,
not a ranking lever with a predictable jump. Plausible effects, in order:
(1) Google less likely to rewrite the SERP title away from the descriptive
phrase; (2) small position/CTR drift on non-brand home queries
(appartements meublés Tanger family) over weeks; (3) no measurable effect
at current volume. Effect (3) is the most likely Dec 19 reading and is not
a failure.

**Minimum data before any impact claim (all must hold):**

- ≥28 days of post-deploy GSC data (deploy date annotated), compared
  against a matched 28-day pre-deploy window, same filters.
- Home-page (all 4 languages combined, then per language) non-brand
  impressions ≥300 in **each** window; below that, report direction only,
  labelled "insufficient data".
- Position compared as impression-weighted average on the same query set,
  not the property-wide average (query-mix changes fake movement).
- CTR compared only at similar average position (±1); CTR up while
  position worsened is not an H1 win.
- No concurrent title/meta/URL change on the home pages during the window;
  if one ships, the clock resets and the note says so.
- Brand queries excluded from the claim (H1 does not target them).

Dec 19 is therefore a **data-collection checkpoint, not a verdict**: record
the numbers, verify indexing/processing state, and schedule the 28-day read.

## 6. Phone empty-keyword check list (owner's phone, Tangier)

"Empty-keyword" = searching as a guest who does not know the brand: no
"centrico" in the query. On the phone, in Google, location on, not signed
into a work account if avoidable. For each query record: date/time,
position of centrico.ma if present in top 20 (else "not in top 20"), URL
shown, and what ranks above (OTA / competitor / map pack). Do not click
own result repeatedly; one tap to verify the landing page is enough.
The owner's phone result is the truth for Tangier; desktop/VM checks are
not a substitute.

**Arabic (AR)**
- شقق مفروشة طنجة
- كراء شقق باليوم طنجة
- شقق فندقية طنجة
- شقة مفروشة الإدريسية طنجة
- شقة مفروشة بنديبان طنجة
- حجز شقة مباشرة طنجة

**French (FR)**
- appartements meublés Tanger
- location courte durée Tanger
- appart hôtel Tanger
- appartement meublé Idrissia Tanger
- appartement meublé Bendiban Tanger
- location appartement par nuit Tanger

**English (EN)**
- furnished apartments Tangier
- aparthotel Tangier
- short stay Tangier apartment
- family apartment Tangier
- book direct apartment Tangier

**Spanish (ES)**
- apartamentos amueblados Tánger
- alquiler vacacional Tánger
- apartahotel Tánger
- apartamento familiar Tánger
- reserva directa apartamento Tánger

Cadence: full list on Dec 19, then weekly same day/time; keep one running
table (query | lang | Dec 19 position/URL | next check | …). A query moving
from "not in top 20" to a stable top-10 across two consecutive checks is a
signal; a one-off appearance is not.

## 7. Reporting template (each check)

```
Check date / data windows (GSC range, GA4 range, lag noted):
Deploys since last check (date/time, what):
GSC: clicks / impressions / CTR / avg position (brand vs non-brand split)
GSC pages: movers up/down, units with 0 impressions, indexed x/124
GSC devices: mobile share vs 29/36 baseline; countries vs MA17/ES7/FR5
GA4 organic sessions / landing pages / unit_view top5 /
  whatsapp_click by location / form starts / booking_request (+ admin truth)
Zero vs not-processed vs consent-blocked notes:
Phone empty-keyword table updated: yes/no, best non-brand position
Claims made: none / list with window + volume that supports each
Next check date:
```
