# CENTRICO — Phase 10 Weekly KPI Dashboard

**Status: DOCS ONLY — template + rules. No number in this document is
new measurement.** Sources: `CENTRICO-GA4-GROWTH-DASHBOARD.md`,
`CENTRICO-30-DAY-GROWTH-DASHBOARD.md`, `CENTRICO-14-DAY-EXECUTION-PLAN.md`.

## Baseline (known, dated — the only numbers we have)

| Metric | Baseline | Source / period | Confidence |
|---|---|---|---|
| GSC clicks | **36** | GSC, 3 months to 2026-12-14 | Reported baseline |
| GSC impressions | **1,117** | GSC, same window | Reported baseline |
| GSC CTR | 3.2% | GSC, same window | Reported baseline |
| GSC avg position | **~5** | GSC, same window | Reported baseline |
| GSC mobile clicks | 29 of 36 | GSC | Verified baseline |
| Priority URLs verified indexed | 5 (`/ar`, `/en`, `/es`, C3 FR+AR) of 124 sitemap URLs | GSC inspection, Phase 6 | Verified |
| GA4 sessions / events | No data yet — live 2026-12-16, consent-gated (`G-X3RQ865EGC`) | GA4 | NOT MEASURABLE YET |
| Instagram | 6,504 followers / 49 posts; bio link clicks impossible (no link) | IG snapshot 2026-12-16 | Verified snapshot |
| Confirmed direct bookings | First direct booking 2026-12-14 (existing record, not a rate) | Admin | Verified record |

## Targets rule — read before filling anything

**No targets until after the Dec 19 72h baseline.** GA4 went live
2026-12-16; the first honest baseline window closes **2026-12-19**
(72 hours). Only then may targets be proposed, and only as ranges tied
to that baseline, approved by the owner. Until then every target cell
reads `— (after Dec 19 baseline)`. No ranking, traffic or booking
guarantees at any point.

## Zero vs unavailable — never confuse them

| Cell value | Meaning | Example |
|---|---|---|
| `0` | Measured, and the count was zero in a complete window | GSC US clicks 0 on 51 impressions (baseline) |
| `NOT MEASURABLE YET` | Instrument exists but no complete window / no volume read | GA4 sessions before Dec 19 |
| `NOT IMPLEMENTED` | Event/feature does not exist | GA4 `booking_confirmed` |
| `UNAVAILABLE` | Source access not held (owner-only) | IG Insights link taps until management shares dated numbers |
| `—` | Not applicable this week | Target column before Dec 19 |

Writing `0` for an unmeasured metric is a reporting error: it invents a
failure (or a success) that was never observed. When in doubt, use
NOT MEASURABLE YET and say why.

## Weekly snapshot template (copy per week, date every row)

Week of: ____ · Filled: ____ · Sources read: GSC / GA4 / first-party
funnel (FP) / admin / IG Insights (shared)

| # | KPI | Definition | Source | Baseline | This week | Δ vs baseline | Target |
|---|---|---|---|---|---|---|---|
| 1 | Search clicks | GSC clicks, 7d | GSC | 36 (3mo window — note window mismatch) | | | — (after Dec 19) |
| 2 | Search impressions | GSC impressions, 7d | GSC | 1,117 (3mo) | | | — |
| 3 | CTR / avg position | GSC, 7d | GSC | 3.2% / ~5 | | | — |
| 4 | Indexed priority URLs | Verified indexed of 124 | GSC | 5 | | | — |
| 5 | Sessions by channel | Organic / social (UTM) / direct / referral, first-touch | FP + GA4 side by side | NOT MEASURABLE YET | | | — |
| 6 | Apartment views | `unit_view` count + unique-unit spread C1–C17 | FP (complete) + GA4 | NOT MEASURABLE YET | | | — |
| 7 | WhatsApp clicks | `whatsapp_click` by location (floating, sticky, unit panel, assistant…) — intent, never bookings | FP + GA4 | NOT MEASURABLE YET | | | — |
| 8 | Booking form starts | `booking_form_start`, once per form mount | FP + GA4 | NOT MEASURABLE YET | | | — |
| 9 | Booking requests | Server-side `booking_request`, duplicates excluded — **requests, not bookings** | FP (number of record) + GA4 | Report admin count when read | | | — |
| 10 | Confirmed bookings | Admin CONFIRMED count + value MAD | Admin statistiques; GA4 NOT IMPLEMENTED | First booking 2026-12-14 | | | — |
| 11 | Funnel rates | view→WhatsApp, view→form start, form start→request, request→confirmed; counts beside any rate | FP + admin | NOT MEASURABLE YET | | | — |
| 12 | Attribution | Requests/confirmed by channel/source/medium/campaign (UTM `utm_content` per social item) | FP stored first-touch | No UTM link live yet | | | — |
| 13 | Languages | FR/AR/EN/ES split of views, clicks, requests | FP `lang` + GSC | FR branded + ES + EN signals; AR NOT VERIFIED | | | — |
| 14 | Per-unit | Views → requests → confirmed, C1–C17 (Idrissia C1–C4 / Bendiban C5–C17) | FP + admin | NOT MEASURABLE YET | | | — |
| 15 | Social | Followers, profile visits, link taps, top reel plays, DMs | IG Insights (owner shares) | 6,504 / 49 posts; link taps UNAVAILABLE | | | — |
| 16 | Consent rate | Acceptance rate — explains GA4 vs FP gap | GA4/FP | NOT VERIFIED | | | — |

## Reading rules

- **Window honesty:** the GSC baseline is a 3-month window; weekly rows
  are 7-day windows. Compare direction, never pretend like-for-like
  until a 7-day baseline pair exists. State the window on every number.
- **GA4 < FP is expected** (consent sampling; pre-consent events are not
  retro-sent). The gap is not a bug and must not be "fixed" by
  pre-consent collection. Report both, side by side, always.
- **Requests ≠ confirmed** in every table, chart and sentence.
  Confirmed comes only from admin (or `booking_confirmed` if approved
  and implemented — checklist item, not assumed).
- **Small numbers stay counts:** "2 of 3 requests confirmed", not "67%
  conversion", until volume justifies rates.
- **Attribution:** first-touch, sanitized (channel/source/medium/
  campaign/landing/referrer host). No PII in any export — no guest
  names, phones, emails, CTR- references. Aggregates only.
- **Social judged by requests**, not views: per-item `utm_content`
  (r01…n04) → sessions → WhatsApp clicks → requests → confirmed.
- Weekly review each Monday; 30-day comparison vs the 2026-12-16
  baseline. Targets proposed only after Dec 19, owner-approved, as
  ranges with the baseline window named.
