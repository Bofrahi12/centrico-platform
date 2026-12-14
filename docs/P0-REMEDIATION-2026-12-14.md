# CENTRICO — P0 Remediation (2026-12-14, staging only)

Branch `centrico-final-staging`. Audited head e9f73a9 → admin-setup lock
813f480 → C17 pilot f932183 → this P0 commit (see git log). Production
`main` 50c4ff6 and centrico.ma untouched (verified 200 before/after).
No redesign, no DNS/hosting/production-DB change, no owner created by us,
no credentials in chat/code/logs/Git.

Official decisions integrated: Airbnb prices = direct prices with
source/date recorded, missing flagged never invented; Airbnb = source of
truth, discrepancies listed; e-mail = existing CENTRICO account (no new
account, no password anywhere but host secret store); iCal POSTPONED to
final phase (not activated/configured/claimed); admin notifications BOTH
WhatsApp + Gmail (manual wa.me ≠ API complete); hosting undecided (no
purchase/DNS/migrate); postal 90000 vs 90060 unconfirmed (neither chosen
nor published as fact — NAP confirmation required from management).

## 1. Admin security — PASS (staging)
Public setup hard-disabled on staging (`SETUP_DISABLED=1`): GET
/api/admin/setup → {"needed":false} live-verified; POST → 403. Owner is
seeded at boot from `STAGING_OWNER_EMAIL`/`STAGING_OWNER_PASSWORD` host
secrets only (idempotent `createFirstAdmin` in one locked tx — setup can
never reopen on a persistent DB once an admin exists, and ephemeral
resets re-seed the same owner instead of opening setup). First-owner
procedure documented in `.env.example` + `app/api/admin/setup/route.ts`.
Production: setup already claimed by owner (2026-12-11), untouched.

## 2. Booking reliability — PASS (tests)
Clean HTTP on every path: 201/200 duplicate/409 conflict/404/400/
503 TEMPORARILY_UNAVAILABLE + Retry-After (was: dropped connection, raw
DB errors leaked). Bounded tx retry (SQLite BUSY/LOCKED, PG 40P01/40001/
55P03) with rollback; SQLite WAL + busy_timeout 250 + synchronous
NORMAL; PG pool/lock/statement timeouts bounded. Approval race fixed
(re-read under row lock). Duplicate + overlap guards preserved.
Latency: findConflicts 28ms→1–3ms (3k history), create ~2ms local,
10 concurrent distinct units 16ms total. Staging 5–11s was free-tier
spin-down/CPU — re-measure on chosen host. Detail: docs/p0-lane1-db-plan.md.

## 3. Confirmation page + guest e-mail — PASS code / BLOCKED BY MANAGEMENT live
Confirmation renders real status (pending/approved/checked-in/completed/
rejected/cancelled/no-show/expired) in FR/AR/EN/ES, RTL-safe. Guest
acknowledgment e-mail proven end-to-end against a local test SMTP server
(35/35 tests). Live sending BLOCKED: existing CENTRICO mailbox SMTP must
be configured — exact remaining config: Admin→Paramètres smtp_host/
smtp_port/smtp_user/smtp_from + `SMTP_PASSWORD` in host secret store
(app password if Gmail/Workspace), entered by management, never in chat.
Until then status stays honest `logged_only` (NOT sent).

## 4. Admin alerts WhatsApp + Gmail — PASS code / BLOCKED BY MANAGEMENT live
New request mirrors to BOTH: admin e-mail (ADMIN_ALERT_EMAIL env or
setting) and admin WhatsApp queue row (ADMIN_WHATSAPP_NUMBER env or
setting), deduped per reservation, in-app centre preserved. Delivery
status + retry: failed rows retry next flush, attempt cap, last_attempt
stamped, error kept; proven with test SMTP (fail→retry→sent). WhatsApp
is manual wa.me queue (`logged_only`) — NOT API-complete. Remaining:
WhatsApp Business API provider (Meta Cloud API / Twilio / 360dialog)
account + phone-number ID + token in host secrets; Gmail SMTP as §3.

## 5. Booking management UI + audit trail — PASS
Every state has admin workflow: awaiting-payment, back-to-pending,
cancellation, no-show, alternative offer/accept added; AWAITING_PAYMENT
no longer dead-end. Decisions, payments/refunds (incl. webhooks),
manual-create/confirmNow all write history + audit rows, visible in
detail timeline. 24/24 lane tests incl. transitions.

## 6. iCal — POSTPONED (final phase), code preserved + hardened
NOT connected, not activated, no sync claimed, no fabricated URLs.
Parser bugs fixed offline (cancelled/transparent events, duplicate UID/
SEQUENCE, TZID/UTC→Casablanca, RRULE bounded expansion, EXDATE,
DURATION, export incl. AWAITING_PAYMENT holds). Final-phase per-unit
checklist: docs/p0-ical-checklist.md (Airbnb IDs 17/17, Booking except
C7/C12 NONE). Manual OTA calendar check remains the guard until then.

## 7. Database / hosting — plan only, decision BLOCKED BY MANAGEMENT
SQLite queue latency investigated (§2). Persistent Postgres comparison +
migration checklist in docs/p0-lane1-db-plan.md (Render paid vs Neon vs
Contabo; free PG expires 2027-01-10, decide by 2026-12-31). PG TLS:
external hosts now verify certificates by default (was unverified);
unverified only via explicit opt-out with warning. No migration/purchase.

## 8. Data honesty — BLOCKED BY MANAGEMENT items
Airbnb prices are direct prices, source/date on record; C10 price missing
(flagged «Selon les dates», never invented). Discrepancies open: beds
C12/C14/C15, building C6–C11 provisional, surfaces 11 missing, C2 Airbnb
inaccessible, postal 90000 vs 90060 (NAP confirmation needed — do not
publish either as confirmed), entrance/terrace photos, deposit/agreement,
GBP/GSC access, Contabo SSH.

## 9. QA evidence
tsc clean. tests/p0-booking.ts 23/23 · tests/p0-email-confirmation.ts
35/35 · tests/p0-ical.ts 24/24 · npm test 19/19. Known pre-existing:
test:phase2 64 pass/2 fail (photo-count/seed assertions, untouched by P0).
Live staging after redeploy: home/setup/17 units/booking checked (see
deploy note in git log); production centrico.ma 200, main unchanged.

## 10. Verdict
**BLOCKED BY MANAGEMENT** — technical P0 remediation is complete and
tested in staging; real operation waits on: SMTP secret config for the
existing CENTRICO mailbox, WhatsApp Business API provider/credentials,
iCal final-phase activation, hosting/DB decision, data confirmations
(C10 price, beds, building, postal/NAP), deposit + written agreement.
