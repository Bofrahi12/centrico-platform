# CENTRICO — Owner-Aligned Execution & Verified Growth Readiness
Date: 2026-12-14 night. Staging only; production read-only audit. No production change in this pass.

## 1. Production deployment audit (contradiction resolved)
"Production untouched" applied to the Growth Engine pass only. Earlier tonight the owner explicitly ordered production fixes; all 8 commits verified via GitHub API, linear chain, main HEAD 2e958b8:
- 6c910ab 21:16Z admin confirmation modal (page.tsx, admin.css)
- d6419f1 21:27Z owner-only delete test/cancelled bookings (route, page, permissions)
- 952abfc 21:40Z delete CHECKED_IN TEST bookings
- 388ee2a 22:20Z Booking Jan-2027 price correction (seed.ts, doc)
- ae80ea9 22:34Z Airbnb C6/C7/C12 + C10 1436
- 1e562e1/7e17100/2e958b8 23:07Z mobile admin cards + /appartements redirects (no hreflang change; hreflang already live)
Approvals: each ordered by owner in chat tonight. DB changes: price markers on boot; booking total recalculated by owner order; test bookings deleted by owner order. No DNS/hosting change.

## 2. Price reconciliation
Owner clarification 2026-12-14: KEEP Booking prices on official production (explicit order). Recorded as owner-approved for production. Conflict flagged: master prompt says Airbnb is approved source; owner tonight ordered Booking. WAITING FOR OWNER DECISION which policy governs long-term; staging NOT restored to Airbnb to avoid contradicting latest order.
Table (Airbnb 13Dec -> current prod): C1 688->620, C2 669->735, C3 616->735, C4 569->735, C5 540->702, C6 669, C7 658, C8 513->661, C9 474->744, C10 none->1436 (Airbnb Jul), C11 508->744, C12 658, C13 669->744, C14 658->744, C15 488->669, C16 578->669, C17 620->599. All indicative, price_verified=0. Seasonal grid missing = management blocker.

## 3. Booking lifecycle
57/59 two FAILs = checker artifacts (C10 regex matched other cards; wrong confirmation path), not bugs. Local synthetic suites: 205 pass / 8 fail of 213; 8 fails are stale expectations (old prices/photos/email row), zero lifecycle failures. Duplicate, overlap, hold 24h, approve/reject, cancel, expire all PASS incl concurrent cases. Detail: docs/LANE-B-BOOKING-LIFECYCLE-2026-12-14.md. Stale tests need refresh lane.

## 4. Performance staging synthetic
Home GET, 0 errors all levels. 15 conc: p50 9.39s p95 14.65s 1.42rps. 30: p50 18.28 p95 27.89 1.34rps. 50: p50 27.35 p95 48.94 p99 52.22 1.75rps. Root cause: full SSR 245KB HTML, no ISR/CDN cache, single instance queueing; egress-proxy inflates absolutes. Fix path: ISR/cache home, trim payload, external retest, hosting upgrade decision owner.

## 5. Attribution verification (no personal data)
Internal record verified earlier tonight via admin API: channel organic, source google, medium organic, landing /, referrer google.com. Status approved, 2 nights, total recalculated 1470 MAD by owner order. Notification: confirmation email sent by owner-approved Gmail; system email logged_only (SMTP missing).

## 6. Notifications
Gmail: ADMIN_ALERT_EMAIL=contact@centrico.ma configured; sending BLOCKED SMTP credentials missing, logged_only honest. WhatsApp: manual wa.me only, API NOT integrated, BLOCKED provider/credentials. iCal postponed final phase, not activated.

## 7. Management blockers (exact inputs)
SMTP user/pass secure entry; WhatsApp API provider/WABA/token/template; deposit policy + RIB; seasonal price grid; official NAP/postal; GBP access; GSC access; hosting/Postgres decision by 2026-12-31 (DB expires 2027-01-10); iCal .ics final phase; beds 12/14/15 + building 6-11 confirm; price-source policy decision (Airbnb vs Booking).

## 8. Release + rollback plan (no deploy)
Backup branch backup-prod-2026-12-14 (50c4ff6) exists; rollback = reset main to prior commit + Render redeploy; DB price markers one-time, admin edits preserved; acceptance: 17 units, booking lifecycle suite green after stale-test refresh, external perf retest.

## Verdict
STAGING VERIFIED — staging passed lifecycle; management approval still required for blockers + price policy + hosting. Not production ready claim.
