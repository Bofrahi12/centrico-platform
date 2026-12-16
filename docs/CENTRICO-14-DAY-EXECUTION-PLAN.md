# CENTRICO — 14-Day Execution Plan (from 2026-12-17)

Baseline: GSC 36 clicks / 1,117 impressions / CTR 3.2% / position 5
(3 mo to 2026-12-14); 124 sitemap URLs; mobile 29/36 clicks.
Highest booking impact first. Production changes only with explicit
owner approval each release; staging first, curated commits, secrets
scan, rollback = redeploy previous commit.

| Day | Task | URLs/components | Measurable outcome | Owner input | Test/rollback |
|---|---|---|---|---|---|
| 1 | Approve + release Phase 5+7+8 to production | /api/availability, hero, price list | Availability timing x3 before/after | Release approval | Prices 17, Thierry, timing; rollback prev commit |
| 2 | GSC check: indexed priority URLs, queries | GSC property | Indexed count vs 5 known | None | Read-only |
| 3 | GA4 first data review (consent-gated) | GA4 G-X3RQ865EGC | Sessions/events or not-yet | None | Read-only |
| 4 | IG bio/link corrections (copy ready Phase 5) | @centrico_hospitality_tanger | Bio link live, UTM sessions | Management approval + account access | Screenshot before/after |
| 5 | First walkthrough Reel (real photos, C3) | IG + /ar/appartements/centrico-3 | Views, profile taps, sessions | Publish approval | No availability claim |
| 6 | Idrissia/Bendiban content x2 (AR/FR) | location pages | Impressions on location queries | Publish approval | Hreflang check |
| 7 | Week 1 measurement vs baseline | Dashboard doc | Clicks/imp/CTR/pos delta | None | No target invention |
| 8 | booking_confirmed event activation (design ready) | lib/booking.ts decideReservation | Confirmed events deduped, no PII | Owner approval | Staging test booking, rollback flag |
| 9 | Response-time expectation copy | reservation + FAQ x4 | Form completion rate | Management SLA | Staging first |
| 10 | Cancellation terms publish if approved | Setup Center | Pending copy replaced | Management approval | Admin publish/unpublish |
| 11 | Family + romantic landing polish from GSC queries | existing landings | CTR on those pages | None (staging) | SEO tests 42/42 |
| 12 | Creator tag corrections outreach | correction list C-01… | Wrong-tag posts fixed count | Owner approval to contact | No edits without consent |
| 13 | Availability latency re-measure + DB co-location decision | /api/availability | Median timing | Technician/owner | Read-only timing |
| 14 | 14-day report vs baseline + next plan | docs | Dashboard with confidence levels | Review | — |

KPIs weekly: organic clicks, impressions, CTR, position, indexed
priority URLs, organic sessions, apartment views, WhatsApp clicks,
booking requests, confirmed bookings. No arbitrary targets until
two weeks of GA4/GSC data exist; no ranking/booking guarantees.
