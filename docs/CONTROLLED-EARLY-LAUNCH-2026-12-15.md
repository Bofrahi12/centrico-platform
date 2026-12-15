# CENTRICO — Controlled Early Launch & Booking Acquisition (2026-12-15)

Scope: STAGING ONLY preparation. Production centrico.ma READ-ONLY.
No production deployment, DNS, price change, Gmail SMTP, WhatsApp
Business API or iCal activation in this pass. Production release
requires explicit owner approval.

## Launch readiness decision

**READY FOR OWNER APPROVAL — controlled early launch.**
No P0 technical blocker remains on staging. The only launch gate is
the owner's explicit production-release approval (which also carries
the C10 700 MAD management rate to production; production still
shows the former 1,436 until then). P1/P2 items do not delay launch.

Evidence this pass:
- Staging `/api/assistant` live: 17/17 units with prices (below).
- Staging C10 page live: «environ 700 MAD / nuit», tarif indicatif.
- Tests rerun: `tsc --noEmit` clean; pricing-integrity 17/17
  (incl. C10 quote 2 nights = 1,400 MAD); p0-booking 23/23
  (duplicate/overlap/hold/conflict protection); quality-gate 18/18.
- Prior verified: customer journey staging (synthetic booking,
  duplicate resubmit returns same reference, confirmation matches
  stored total/dates/status, 4 languages), first real direct booking
  on production from Google organic, approved in admin.

## P0 / P1 / P2 register

### P0 — launch blockers
| # | Issue | Status |
|---|---|---|
| P0-1 | Booking creation/confirmation failure | PASS staging synthetic + real prod booking |
| P0-2 | Incorrect/unapproved displayed prices | PASS staging 17/17; prod C10 1,436 → 700 ships only with approved release |
| P0-3 | Double-booking risk (no iCal yet) | MITIGATED by manual SOP below + admin approval; never auto-confirm |
| P0-4 | Admin cannot receive/process requests | PASS admin dashboard/modal; external alerts logged_only until SMTP (P2) — monitoring SOP below covers gap |
| P0-5 | Security/data integrity/DB risk | PASS setup closed, owner-only delete, audit log; Postgres free tier expires 2027-01-10 — decision by 2026-12-31 (owner) |
| P0-6 | Deposit/payment policy undecided | BLOCKED management — launch wording stays pay-at-arrival, no deposit promised; policy configurable |
| P0-7 | Staging admin approve/reject live click | BLOCKED exact: staging owner credentials exist only as Render host secrets (STAGING_OWNER_EMAIL/PASSWORD), not available to this lane; lifecycle covered by local suites + prod admin approve already proven. Owner/parent browser session can close in 2 minutes |

### P1 — launch improvements (do not delay)
- Performance: SSR/free-tier latency (staging POST slow via VM; guest
  phone booking worked). ISR/hosting upgrade = owner phase.
- PSI median-of-3 quota-blocked; local Lighthouse only.
- Seasonal rate grid missing — summer indicative totals underprice;
  admin confirms real total before approval.
- C6 rate reconciliation (Booking from 714 vs displayed 669),
  C7/C12 no Booking listing (658 unverified) — never advertise as
  verified.
- GBP/GSC access (management), NAP/postal confirmation, beds
  12/14/15 + building 6–11 confirms, missing entrance/terrace photos.
- Thin unique prose on some unit pages; arrival/neighbourhood
  content gated on management facts.

### P2 — final integrations (do not delay)
- Gmail SMTP sending (contact@centrico.ma credentials via secure
  entry), WhatsApp Business API (provider/WABA/token/template),
  iCal automation (per-unit .ics), GA4/Ads IDs, advanced analytics.

## Verified prices (staging, 2026-12-15)

Booking.com authoritative (owner policy 2026-12-14); C10 management
rate exception. All indicative («tarif indicatif, selon les dates»),
price_verified=0, nightly MAD:

| Unit | MAD/night | Status |
|---|---:|---|
| C1 | 620 | verified-booking |
| C2 | 735 | verified-booking |
| C3 | 735 | verified-booking |
| C4 | 735 | verified-booking |
| C5 | 702 | verified-booking |
| C6 | 669 | unverified (Booking from 714 observed, not applied) |
| C7 | 658 | unverified (no Booking listing) |
| C8 | 661 | verified-booking |
| C9 | 744 | verified-booking |
| C10 | 700 | management-approved (staging; prod 1,436 until release) |
| C11 | 744 | verified-booking |
| C12 | 658 | unverified (no Booking listing) |
| C13 | 744 | verified-booking |
| C14 | 744 | verified-booking |
| C15 | 669 | verified-booking |
| C16 | 669 | verified-booking |
| C17 | 599 | verified-booking |

References `CTR-[0-9A-F]{16}`, stored total = Σ nightly + cleaning
(0), confirmation reads stored total. Availability excludes
confirmed/held/blocked overlaps transactionally.

## Manual calendar synchronization SOP (until iCal final phase)

Owner of procedure: Mounir (operator) + Centrico management
(platform calendars). Frequency: check admin Réservations at
09:00, 14:00, 19:00, 23:00 Africa/Casablanca + on any alert;
pending requests expire after 24h — never let one age past 12h
unreviewed.

1. New direct request → verify unit/dates against Airbnb + Booking
   calendars BEFORE approving (dates may already be sold there).
2. If free: approve in admin, then immediately block the same dates
   on Airbnb and Booking for that unit; note reference in admin.
3. If sold on a platform: reject or offer alternative unit/dates;
   message guest same day (email; WhatsApp only if guest has it).
4. Platform booking arrives (Airbnb/Booking) → create admin block /
   external reservation for those dates same day.
5. Cancellation anywhere → unblock the other channels same day.
6. Weekly reconciliation (Monday): compare admin calendar vs both
   platforms for next 90 days; log discrepancies.
Never claim instant confirmation or automated sync to guests:
wording is «administration confirms personally».

## Minimal safe production release plan (owner approval required)

1. Record current production commit (main `2e958b8` at last audit;
   re-read GitHub main HEAD at release time).
2. Database backup: Render Postgres snapshot/pg_dump attempt +
   export reservations/settings; verify restore path documented.
   (Free PG expires 2027-01-10; decide upgrade/Neon/Contabo by
   2026-12-31.)
3. Curated staging→main fast-forward of `centrico-final-staging`
   (quality-gate head `1452e22` + this report), file list reviewed,
   secrets scan clean (no .env/keys/tokens/chrome-profile).
4. Deploy; smoke tests: home FR/AR/EN/ES 200, 17 unit pages,
   C10 = 700, availability API, invalid booking 400, admin login,
   setup needed:false, sitemap 124, assistant loads on intent.
5. Synthetic verification only if safe (no real guest data touched;
   delete synthetic after, owner-delete action exists).
6. Rollback: force main back to recorded pre-release commit +
   Render redeploy; DB markers are one-time/idempotent, admin edits
   never clobbered; C10 marker reapplies 700 on next approved boot.

## Customer acquisition plan

Landing links (UTM attribution already captured first-touch):
- Instagram bio/post: `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=direct_booking`
- Facebook: `https://centrico.ma/?utm_source=facebook&utm_medium=social&utm_campaign=direct_booking`
- Apartment links: `https://centrico.ma/appartements/centrico-N?utm_source=instagram&utm_medium=social&utm_campaign=centrico_N` (N=1..17; same pattern facebook)
- Arabic audience: `https://centrico.ma/ar?utm_source=facebook&utm_medium=social&utm_campaign=direct_booking_ar`

SEO landing plan: existing 17 unit pages ×4 languages + Tangier
guides; GSC sitemap submission + GBP access = management phase;
no fake backlinks/reviews/NAP.

Conversion tracking: first-touch attribution (channel/source/medium/
campaign/landing/referrer) stored per booking; funnel dashboard
staging `/admin/croissance`; GA4 ID still placeholder (owner).

Weekly report template (every Monday): visitors (GA4 when live,
else «not measured»), booking requests, qualified, approved,
confirmed, completed, cancelled/expired, revenue indicative MAD,
top source, top units, response time to pending, discrepancies
found in calendar reconciliation. Requests never reported as
confirmed bookings.

Honest promo copy:
- FR: «Réservez en direct sur centrico.ma — 17 appartements à
  Tanger, confirmation personnelle par notre administration,
  paiement à l'arrivée. Tarif indicatif selon les dates.»
- AR: «احجز مباشرة على centrico.ma — 17 شقة في طنجة، تأكيد شخصي
  من الإدارة، والدفع عند الوصول. الثمن إرشادي حسب التواريخ.»

## Remaining owner/management decisions

Production release approval (incl. C10 700); deposit amount + RIB;
seasonal grid; C6/C7/C12 rates; SMTP credentials (secure entry);
WhatsApp API provider; iCal .ics final phase; GBP/GSC access;
hosting/Postgres by 2026-12-31; NAP/postal; beds/building confirms.
