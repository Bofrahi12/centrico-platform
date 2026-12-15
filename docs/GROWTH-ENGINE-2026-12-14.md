# CENTRICO — Growth Engine & 1,000 Monthly Bookings Strategy

Date: 2026-12-14 (night). **Staging only** — production centrico.ma,
DNS, production DB and hosting untouched. No iCal activation, no
invented deposit policy, no fake traffic/reviews/backlinks.

## 1. Capacity math — 17 apartments cannot do 1,000/month

Assumptions: 30 days/month, 0.25-night turnover gap (cleaning/
maintenance) between stays, 10% cancellation of approved reservations.
Net confirmed bookings/month = units × 30 × occupancy ÷
(avg stay + 0.25) × 0.90.

| Avg stay | Occupancy | Bookings/mo (17 units) | Units needed for 1,000/mo | Additional units |
|---:|---:|---:|---:|---:|
| 1.5 n | 50% | 131 | 130 | +113 |
| 1.5 n | 65% | 170 | 100 | +83 |
| 1.5 n | 80% | 209 | 82 | +65 |
| 2 n | 50% | 102 | 167 | +150 |
| 2 n | 65% | 132 | 129 | +112 |
| 2 n | 80% | 163 | 105 | +88 |
| 3 n | 50% | 70 | 241 | +224 |
| 3 n | 65% | 91 | 186 | +169 |
| 3 n | 80% | 112 | 151 | +134 |
| 4 n | 50% | 54 | 315 | +298 |
| 4 n | 65% | 70 | 243 | +226 |
| 4 n | 80% | 86 | 197 | +180 |

**Verdict:** realistic ceiling today ≈ **90–165 confirmed
bookings/month** (2–3-night stays, 65–80% occupancy). 1,000/month
needs roughly **105–240 units** depending on stay/occupancy — i.e.
a multi-building operation or partner inventory, not marketing alone.
Near-term profitable target: fill 17 units to 65–80% direct-first.

## 2. Funnel — metrics kept separate (never merged)

Visitors (BLOCKED, no real GA4/GSC) → unit views → availability
searches → form starts → **booking requests** → qualified requests →
pending decision → **approved reservations** → **confirmed bookings**
→ **completed stays**; cancelled/rejected/expired tracked apart.
Implemented live in admin **Croissance** (`/admin/croissance`,
`GET /api/admin/growth`): funnel, follow-up queue (pending first,
24 h expiry), daily ops (arrivals/departures/pending/24 h requests/
notification statuses), capacity table, per-booking attribution.
First real data point: Thierry Dupont, organic/google, landing `/`,
approved 2026-12-14, 1,470 MAD (735 × 2, Booking-based price).

## 3. Audit findings (2026-12-14)

- Prices corrected to Booking Jan-2027 nightly rates; C6/C7/C12
  Airbnb-verified; C10 = 1,436 MAD indicative (Airbnb Jul-2027).
  Summer rates far higher (C3 Aug: Booking ≈1,102, Airbnb
  ≈1,447/night) — seasonal grid still missing (management).
- Data conflicts open: beds C12/C14/C15, building C6–C11
  provisional, pets/check-in/NAP postal, 0/17 units 100% verified.
- Booking reliability: duplicate + overlap protection, 24 h hold,
  manual approval, audit trail — PASS (staging acceptance 57/59).
  POST latency via custom domain from VM slow; guest phone OK.
- Mobile: admin reservations card layout <720 px deployed prod
  earlier tonight; guest journey mobile PASS.
- SEO: 4 languages, hreflang verified, sitemap 124 URLs, llms.txt;
  GSC/Bing submission + GBP access still pending (management).
- Notifications/CRM: queue + dedupe + retry built; email sending
  `logged_only` (no SMTP credentials), WhatsApp manual wa.me only
  (no Business API) — both BLOCKED on management, final phase.

## 4. Implemented on staging this run

- `lib/growth.ts` capacity model + funnel/follow-up/daily-ops/
  attribution report from actual records only.
- `GET /api/admin/growth` (owner/admin/marketing roles).
- `/admin/croissance` dashboard + sidebar entry (FR/AR/EN label).
- Rate limiting already present on bookings/availability/login/
  events/webhooks (verified in code); monitoring = keep-alive cron
  + notification status counts in daily ops.
- Synthetic load test on staging (see §7).

## 5. Google SEO action plan

1. GSC domain property + sitemap submit (needs DNS TXT or GBP
   owner) — BLOCKED management access.
2. GBP manager access, then categories/services/photos/UTM links
   per unit; review replies; no fake reviews ever.
3. Unit landing pages already live ×17 ×4 languages; add internal
   links guides → units, FAQ schema where truthful, image alt/geo.
4. Tangier guides (airport, medina, beaches, family stays) FR/AR/
   EN/ES with real internal links; measure via attribution channel.
5. Bing Places + Apple Maps listings once NAP confirmed.

## 6. Google Ads campaign plan (structure only, no spend)

- Search FR/EN/ES/AR: brand, "appartement Tanger centre",
  "location courte durée Tanger", building/area terms; exact/phrase,
  geo Tangier + feeder cities, ad schedule, call/WhatsApp assets
  (message CTA only).
- Landing = matching unit/collection page with UTM
  (`utm_source=google&utm_medium=cpc&utm_campaign=...`) — attribution
  already captures first touch.
- Conversion = booking request (not confirmed); import confirmed
  offline later. Budget/CPA guardrails set by management; start
  small, kill keywords with spend and zero qualified requests.

## 7. Booking reliability / load test (synthetic, staging)

Run 2026-12-14 ~23:45 UTC, synthetic availability POSTs to
centrico-staging.onrender.com only: 5 concurrent → 5/5 HTTP 200,
~49 s each (free-tier cold start). 15 concurrent → 14/15 HTTP 200,
1 read timeout, latencies 9–63 s. **FAIL on latency** at free-tier
staging scale; correctness PASS (no 5xx). Conclusion: hosting
upgrade/keep-warm required before paid traffic; retest after
hosting decision. No production writes, no iCal.

## 8. Management decisions still required

Deposit/payment policy + RIB; seasonal rate grid; Thierry dates
block on Airbnb/Booking; SMTP credentials (existing
contact@centrico.ma); WhatsApp Business API provider; iCal links
(final phase); GBP/GSC access; beds/building/NAP/legal data;
hosting/Postgres decision by 2026-12-31 (free PG expires
2027-01-10); written total/deposit/balance confirmation.

## 9. 30-day roadmap

- Days 1–3: management message sent; deposit policy + seasonal
  grid decision; GSC/GBP access chase.
- Days 4–7: staging growth dashboard review with management;
  follow-up SLA (decide pending <4 h); daily ops habit.
- Week 2: guides ×4 languages, internal linking, GBP completion
  (if access), Bing/Apple listings.
- Week 3: Ads structure built paused; UTM QA; landing CRO tests
  on staging (price display, sticky CTA, assistant prompts).
- Week 4: hosting/DB decision executed; backup/restore drill;
  load test repeat; production deploy only on explicit approval.

## 10. Status table

| Task | Status |
|---|---|
| Capacity math + inventory for 1,000/mo | PASS |
| Funnel separation + dashboard (staging) | PASS |
| Follow-up queue + daily ops (staging) | PASS |
| Attribution per booking display | PASS |
| Rate limiting present | PASS |
| Synthetic load test staging | FAIL latency (free tier), PASS correctness |
| SEO plan | PASS (plan) / GSC+GBP BLOCKED |
| Ads plan | PASS (plan) / spend NOT TESTED |
| Gmail notifications sending | BLOCKED (SMTP credentials) |
| WhatsApp API | BLOCKED (provider/credentials) |
| iCal sync | NOT TESTED (final phase, by order) |
| Deposit policy | BLOCKED (management decision) |
| Production changes | NONE (by order) |
