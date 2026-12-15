# CENTRICO — Full Customer Journey & Booking Conversion Acceptance
Date: 2026-12-15 · Environment: STAGING https://centrico-staging.onrender.com only
Production untouched. Synthetic data only. No real email/WhatsApp sent. iCal off.
Deposit/payment policy: BLOCKED (management decision pending; pay-at-arrival request flow only).

## Live staging journey (executed)
| Step | Result | Evidence |
|---|---|---|
| Enter home FR/AR/EN/ES | PASS | 200 all; AR `dir="rtl"` verified in HTML + screenshot |
| Select apartment C3 | PASS | `/appartements/centrico-3` 200, desktop 1440 screenshot |
| Dates + availability | PASS | POST /api/availability 2028-04-28→30, C3 available, quote 2n |
| Nightly price + total | PASS | 735 MAD/night (Booking base), total 1,470 MAD, priceVerified=false indicative |
| Submit synthetic booking | PASS | 201, ref CTR-F507E1C2BA142D23, PENDING_ADMIN_CONFIRMATION, totalMad 1470 (26s — latency, see below) |
| Duplicate prevention | PASS | resubmit 200 duplicate=true, same reference |
| Double-click | PASS | submit button disabled while submitting (code) + concurrent-duplicate suite PASS |
| Overlap prevention | PASS | suite: sequential/concurrent overlap → UNAVAILABLE; approval-time CONFLICT |
| Admin receives / approve / reject | PASS (local synthetic DB suites) | lifecycle history PENDING>REVIEW>CONFIRMED>…; reject terminal. Staging admin login page 200; live admin action NOT executed (no staging credentials in this lane) |
| Customer status + reference | PASS | GET /api/confirmation 200: status PENDING, dates, 2 guests, 2 nights, totalMad 1470, unpaid, depositDueMad null |
| Confirmation page 4 languages | PASS | /{,ar/,en/,es/}reservation/confirmation?reference=… 200 each, reference present |
| Confirmation matches stored | PASS | API total/status/dates = booking response; suite: stored totalMad = quote |
| Form errors | PASS | invalid form 400 localized AR; past check-in 400 PAST_CHECKIN EN |
| Loading / slow | PARTIAL | loading states in form; staging POST 26s first submit, availability ~11s via VM egress — latency FAIL vs UX target, correctness PASS |
| Expired holds | PASS | suite: expired pending auto-released, dates free; EXPIRED public status |
| Refresh behaviour | PASS | confirmation is GET by reference, reload-safe (200 repeated) |
| Notifications honest | PASS | email logged_only (SMTP unconfigured), WhatsApp manual wa.me queue, never claimed API-sent; admin alerts deduped (p0-email 35/35) |

## Screenshots (docs/customer-journey-screenshots/)
home-mobile-390.png · home-ar-mobile-390.png (RTL) · unit-desktop-1440.png ·
reservation-mobile-390.png · confirmation-mobile-390.png (390×844 / 1440×900, staging)

## Previous 8 failing tests — RESOLVED
All were stale expectations, zero lifecycle bugs. Fixed in this lane (staging):
- phase2-backend 7 fails: Booking price snapshot (was Airbnb/C10 null), photos 138→147,
  insert-missing price/photo counts, payment math at 620×2=1240 (was 688×2).
- es-seo 1 fail: ES label now indicative "unos …/noche" (was "desde").
- lane-a 1 fail: guest-email selector now filters recipient (admin alert row added since).
- correction-safe2 2 fails: C17 floor/amenities disclosures added since (10 units).
After fixes: phase2 66/66, es 120/120, lane-a 19/19, correction2 16/16, tsc clean.

## Regression suites (this lane)
npm test 19/19 · p0-booking 23/23 · pricing-integrity 14/14 · management-facts 31/31 ·
assistant 9/9 · p0-email 35/35 · ultimate 51/51 · organic 25/25 · seo 42/42 ·
lane-c 81/81 · tour 23/23 · safe-corrections 18/18 · phase2 66/66 · es 120/120.

## Remaining failures / blockers
- FAIL latency: staging free-tier POST/availability seconds-to-26s via VM; hosting decision owner.
- BLOCKED management: deposit policy + RIB, SMTP credentials, WhatsApp Business API,
  seasonal price grid, GBP/GSC access, hosting/Postgres by 2026-12-31, iCal final phase.
- NOT TESTED live: staging admin approve/reject click (credentials not in this lane; local suites cover).

## Verdict
STAGING VERIFIED — journey works end-to-end synthetic; management approval + hosting
decision still required. Not a production-ready claim.
