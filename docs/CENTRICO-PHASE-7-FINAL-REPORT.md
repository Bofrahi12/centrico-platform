# CENTRICO — Phase 7 Final Report: Official Website Success & Direct Booking Growth

Date: 2026-12-16 · Audit first; verified low-risk fixes in staging code only ·
Production read-only, no deploy, no DNS/hosting/DB/price/booking/social/GBP/
ads/messages/spend · Thierry booking and all 17 prices untouched.
Note: this workspace has no local .git — commit + staging deploy are parent
steps; staging live render of Phase 7 code is NOT VERIFIED until deployed.

## Baseline preserved (VERIFIED, 2026-12-16)
GSC 36 clicks / 1,117 impressions / CTR 3.2% / avg position 5 (3 months to
2026-12-14); 5 priority pages indexed (/ar /en /es, C3 FR+AR, URL Inspection);
124 sitemap URLs (re-verified live: 124 `<loc>`, home 200, llms.txt 200);
mobile 29/36 clicks; GA4 G-X3RQ865EGC consent-gated, no data yet ≠ zero.

## Implemented on staging code (verified defects only)
Files: lib/i18n/dict.ts, components/views/ApartmentView.tsx,
components/views/HomeView.tsx, app/globals.css,
tests/phase7-lane-a-2026-12-16.ts.
1. Homepage first screen now answers all 6 questions x4 languages: eyebrow
   gains «Site officiel / Official site / الموقع الرسمي / Sitio oficial»;
   heroSub states Idrissia + Bendiban, 17 apartments, 599–873 MAD/night,
   direct booking, administration confirmation, payment at arrival.
   Before: districts/price range/manual confirmation/official status absent
   from first screen. No urgency/scarcity/instant claim added.
2. C10/C11 building gating completed: apartment «located» text, map/location
   section and home collection label/address no longer assert Bendiban
   Rue Florencia Lt 74 while building is to-confirm (metadata/schema/hero/
   assistant already gated). Remaining grouping surfaces (breadcrumb,
   booking-list property name, collection filter) = owner/management decision.
3. Contact practical-note double period fixed FR/EN/ES.
4. Mobile textarea 16px ≤700px (iOS focus zoom), joining inputs/selects.
Rollback: revert the four code files (copy/CSS/gating only; no data, price,
booking or policy change).

## Verified findings
- Brand/trust: 17 apts, 2 locations, transparent 599–873 prices, 147 real
  photos, manual confirmation, pay arrival, pets not allowed, single phone
  source +212660021117, cancellation neutral pending, sourced dated ratings,
  no fake aggregateRating — consistent home/footer/contact/apartments/
  metadata/schema/llms.txt (17/17 apartment pages 200 with own price).
- Booking journey: selection/price/dates/guests/errors/confirmation wording/
  WhatsApp context correct; Phase 5 price list verified on staging
  /reservation; no instant-confirmation/urgency/live-availability claim.
- GEO: llms.txt/robots/sitemap 200; AI crawlers allowed; schema Organization
  + LodgingBusiness, petsAllowed:false, hreflang fr-MA/ar-MA/en/es-ES.
- GA4: unit_view/whatsapp_click/booking_form_start/booking_request
  implemented consent-gated; booking_confirmed NOT implemented by design,
  server-side proposal ready (genuine admin CONFIRMED, dedupe, no PII).
- Performance (curl, not field CWV): TTFB 0.6–1.3s dominant; HTML 51KB
  compressed home; JS ≈141KB effective modern phones; hero WebP srcset;
  no third-party embeds on load.

## Blocked / approval-needed (business impact first)
1. **Availability API latency 4.7–12.7s** (staging+prod measured) — home
   search results and form quote wait ~5–13s. Code already batched; cost is
   sequential DB round-trips. Candidate parallelization touches booking code:
   READY FOR OWNER APPROVAL, verify timing on staging after deploy. Root
   DB/hosting fix is owner's decision. Highest conversion impact item.
2. Production deploy of Phase 5 price fix + Phase 7 fixes: separate approval.
3. Social: IG no website link, wrong-tag videos (689,954 plays), third phone
   +212655103556, «Rue Flenrencia» typo — copy-ready fixes in approval plan,
   account untouched.
4. Lt 74 (site) vs Lt 54 (Maps URLs), postal 90000/90060, cancellation terms,
   response-time SLA, legal identity — management verification, correctly
   unpublished meanwhile.
5. llms.txt Bendiban works line expires 2027-01-10 — dated review needed.
6. GA4 booking_confirmed + Measurement Protocol secret: approval + consent.
7. Indexing: P1-sample requests only, no mass requests; weekly monitoring.
8. Ads: NOT APPROVED, none launched. Reviews/backlinks: genuine only,
   documented opportunities, no outreach/submission without approval.

## Not verified (honest)
Real-device 360/390/768 rendering and field CWV LCP/INP/CLS (no device/
browser in this lane; owner's phone is the verdict); staging live render of
Phase 7 code (pending parent deploy); end-to-end submitted booking
(deliberately not tested); AI-assistant citation presence; GA4 admin config
and consent rate; AR/EN/ES sentence-level FAQ parity.

## Tests (run 2026-12-16)
tsc clean; production build OK; phase7-lane-a 14/14; test:seo 42/42;
phase5 15/15 and assistant 9/9 (lane A); secrets scan of 9 deliverables
clean; prices/bookings unchanged (no data touched).

## Deliverables
CENTRICO-OFFICIAL-WEBSITE-STRATEGY.md · CENTRICO-HOMEPAGE-CONVERSION-AUDIT.md ·
CENTRICO-17-APARTMENTS-CONVERSION-AUDIT.csv (17 rows) ·
CENTRICO-30-DAY-SEO-GROWTH-PLAN.md (Days 1–3/4–7/8–14/15–21/22–26/27–30) ·
CENTRICO-GEO-AUTHORITY-AUDIT.md · CENTRICO-MOBILE-PERFORMANCE-REPORT.md ·
CENTRICO-BOOKING-CONVERSION-REPORT.md · CENTRICO-GA4-GROWTH-DASHBOARD.md ·
CENTRICO-OWNER-APPROVAL-PLAN.md (52 separate checkboxes) · this report.

## Approval gate
Nothing external changed. Next owner decisions, in impact order:
(a) deploy Phase 5+7 staging code to production; (b) availability-latency
parallelization on staging; (c) IG profile corrections; (d) management
verifications (Lt, phone, cancellation, SLA); (e) GA4 booking_confirmed.
Success metric: qualified organic/social visitors → booking requests →
genuinely confirmed bookings. No ranking or booking-volume promise.
