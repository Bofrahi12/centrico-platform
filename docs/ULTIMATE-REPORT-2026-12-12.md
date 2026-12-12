# CENTRICO Ultimate — Final Integration & Deployment Report (2026-12-12)

Scope: integration + deploy lane. Backend lane
(`docs/ULTIMATE-BACKEND-REPORT-2026-12-12.md`) and frontend/ES/SEO lane
were complete; this lane wired the two together, closed the admin-UI
gaps, ran the full test/smoke/screenshot pass, deployed to staging and
live-verified. Backup before Ultimate work:
`~/workspace/backups/centrico-pre-ultimate-2026-12-12.tar.gz`.

**Guardrail held end to end:** admin approval + pay on arrival remain
the live default. Instant booking, online payment and deposit are
complete, tested, **disabled-by-default** capabilities behind
owner-only feature flags. No real provider credentials exist; the only
provider implemented is a clearly-labelled mock/test one. Nothing was
tested with real money or real channel data, and nothing claims
otherwise. The admin account was not touched.

## 1. Technical audit summary

Read-only audits (2026-12-12): `docs/ULTIMATE-AUDIT-2026-12-12.md`
(backend/platform), `docs/ULTIMATE-FRONTEND-SEO-AUDIT-2026-12-12.md`
(frontend/ES/SEO), plus the SEO addendum audit in
`docs/SEO-ADDENDUM-REPORT-2026-12-12.md`. Headline findings that drove
this programme:

- Booking core was sound (transactional conflict checks, pending-hold
  expiry sweep, manual approval, pay-at-arrival ledger) but guest
  messages were hard-coded French, the confirmation reference was only
  24-bit, reception could read revenue/iCal secrets/CRM notes, iCal
  fetch had SSRF/redirect gaps, SMTP could AUTH on plaintext, and CSV
  export allowed formula injection. All fixed in the backend lane.
- No instant booking, no online payment/deposit, no promo/add-on
  models, no sync jobs/alerts, no marketing module, no MARKETING role.
  All built flag-gated in the backend lane.
- Spanish was missing entirely (site, SEO, API errors, notifications).
  Built in the frontend/ES lane; notification wiring finished here.
- Inventory/prices remain provisional (`verified=0`, 11 units:
  Idrissia 1,2,3,4; Bendiban 5,9,12,14,15,16,17). Physical-unit map,
  iCal URLs, official prices, domain, GBP access and merchant contract
  are management inputs, not code — see §12/§16.

## 2. Architecture

- **Stack:** Next.js 15.5 / React 19 / TypeScript, single deployable.
  Public site FR (unprefixed) + AR/EN/ES (`/ar`, `/en`, `/es`), admin
  under `/admin` (noindex), API routes under `/api`.
- **Data:** async dual-backend facade (`lib/db.ts`) — PostgreSQL via
  `pg` when `DATABASE_URL` is set (Render staging), SQLite
  (`node:sqlite`) locally/tests. One SQL dialect at call sites;
  schema + additive migrations run on DB open, serialized on Postgres
  by an advisory lock. `db/schema.sql` + `db/schema.postgres.sql` are
  the fresh-install truth; `prisma/schema.prisma` is a documentation
  mirror only (never run `prisma migrate` on live DBs).
- **Booking:** `lib/booking.ts` — availability, quote + immutable
  quote snapshot, duplicate guard, hybrid decision (manual pending by
  default; instant only when flag ON + verified availability inside
  the unit-row-locked transaction + verified price + stay rules +
  payment satisfied), alternative-unit offer/accept, cancellation/
  no-show fees from configured rules only.
- **Payments:** `lib/payment-intents.ts` + `lib/payments.ts` —
  intents (deposit/full/balance/arrival), ledger, balances, refunds,
  numbered receipts, HMAC-signed idempotent webhooks, provider adapter
  interface with mock/test provider only.
- **Channels:** `lib/ical.ts` + `lib/channel.ts` — iCal import/export
  with SSRF-hardened fetch, sync jobs with backoff, alerts,
  mapping-completeness checklist, `POST /api/cron/sync`
  (`CRON_SECRET`-gated, disabled when unset). No API sync is simulated.
- **Roles:** `lib/permissions.ts` single matrix — OWNER (`owner`),
  MANAGER (`admin`), RECEPTION (`staff`), MARKETING (`marketing`) —
  enforced server-side in every admin route.
- **Notifications:** `lib/notify.ts` (queue + SMTP-if-configured +
  wa.me manual queue, honest `logged_only/queued/sent/failed` states)
  and `lib/i18n/notifications.ts` guest templates FR/AR/EN/ES.
- **Marketing/analytics:** first-touch attribution, internal funnel
  events, leads/campaigns module without guest PII or revenue;
  visitors honestly `null` without a real GA4 ID.

## 3. Completed features (this integration lane)

### 3.1 Guest notification language (ES wiring note, all 6 steps)

1. **Migration (additive, both backends):** `reservations.lang TEXT
   NOT NULL DEFAULT 'fr'` via the guarded additive-column list in
   `lib/db.ts` (SQLite `ALTER TABLE`, Postgres `ADD COLUMN IF NOT
   EXISTS`), plus `db/schema.sql`, `db/schema.postgres.sql` (with
   `CHECK (lang IN ('fr','ar','en','es'))` on fresh installs),
   `RESERVATIONS_DDL` rebuild shape, and the Prisma mirror. Legacy
   rows read as `fr` — exactly the previous French messages. Verified
   on a copy of the existing local DB: column added, 11 units and the
   admin account preserved, flags OFF.
2. **Persist:** booking API no longer strips `lang`; payload language
   (or Accept-Language fallback) is stored via `createBookingRequest`
   (`lang?: Lang` input). Admin manual entry accepts `lang` too. On
   explicit marketing consent, `crm_profiles.language` is upserted.
3. **Acknowledgment / confirmation / rejection:** guest emails in
   `lib/booking.ts` render through `guestNotification()` with the
   stored language (instant-confirmed and admin approve/reject/cancel
   included). Awaiting-payment mail (flag-gated path, no template
   event) is localized inline FR/AR/EN/ES with the same facts.
4. **Expired / pre-arrival / post-stay:** expiry sweep and
   `lib/notify.ts` sweep + automation queue use the templates with the
   stored language; a new `abandoned_follow_up` template event covers
   the consent-gated follow-up in all four languages. Admin alerts
   stay French by design.
5. **ES shim removed:** `stayDateMessage()` in `lib/booking.ts` now
   owns ES copy; `lib/i18n/es-api.ts` deleted, both route imports
   removed. Promo/add-on booking errors are also localized FR/AR/EN/ES.
6. **Tests:** +8 checks in `tests/ultimate.test.ts` (ES persist +
   acknowledgment + confirmation, AR rejection, FR default, ES
   expired/pre-arrival/post-stay, ES stay-date) and the ES suite now
   covers 7 events × 4 languages.

### 3.2 Admin UI wiring gaps

- **Feature-flag toggle UI** (`components/admin/FlagsSection.tsx`,
  Paramètres → « Modes de réservation & paiement »): each flag shows
  OFF (défaut)/ON badge, description, explicit warning, last flip
  (who/when) and provider state; enabling requires a confirmation
  dialog spelling out consequences; buttons disabled for non-owners
  with the reason shown (API enforces owner-only regardless).
  `GET /api/admin/flags` now returns `canMutate` as a UI hint.
- **Promo/add-on CRUD UI** (`components/admin/OffersSection.tsx`):
  promos in Marketing (list/create/activate-deactivate, read-only for
  marketing role), add-ons in Paiements. Catalogue ships empty; prices
  are management-set, nothing seeded.
- **Public pickers:** booking form gained a promo-code field, an
  add-on checkbox picker fed by the new public `GET /api/offers`
  (active management-created services only; renders nothing while the
  catalogue is empty; server re-prices at submission; summary total
  includes the add-on estimate) and a separate explicit
  marketing-consent checkbox — all in FR/AR/EN/ES.
- **Sidebar:** Paiements + Marketing entries added; nav is now
  role-scoped to mirror the permission matrix (marketing sees
  Marketing/Statistiques; reception no longer sees
  Clients/Paiements/Synchronisation/Paramètres it cannot open).
  Marketing-role login lands on `/admin/marketing`.
- **Overview:** handles `monthlyRevenue: null` /
  `recordedRevenueMad: null` for reception (revenue cards/column
  hidden, cancellations table still shown), plus awaiting-payment
  count when present.
- Fixes found while wiring: UsersSection no longer bounces managers
  to login on its owner-only 401 and offers the MARKETING role;
  status badges cover AWAITING_PAYMENT/NO_SHOW/deposit_paid/
  paid_online; `canMutate` hints on promos/addons GET.

### 3.3 Earlier Ultimate lanes (deployed together here)

Backend: hardening (role-scoped reads, iCal SSRF, SMTP TLS, 64-bit
references, CSV injection, login timing, Postgres TLS policy), roles
v2, hybrid booking, payment architecture, channel-sync architecture,
overview/marketing/automation — detail in
`docs/ULTIMATE-BACKEND-REPORT-2026-12-12.md`.
Frontend/ES/SEO: full Spanish site (25 routes), quadrilingual
hreflang/sitemap (100 URLs), landings, localized API errors and
notification templates — detail in
`docs/ULTIMATE-FRONTEND-SEO-AUDIT-2026-12-12.md` and the SEO addendum
report. This deploy is the first time either lane reaches staging:
pre-deploy live `/es` returned 404.

## 4. Remaining issues

Management inputs (not code): verified inventory + official prices
per unit; physical-unit map + Booking/Airbnb iCal URLs; deposit % and
cancellation/no-show policy numbers; promo/add-on catalogue content;
merchant contract + KYB (CMI acquirer/PayZone/ChariPay) before any
real online payment; `CRON_SECRET` + scheduler; real GA4/Ads IDs;
SMTP account; centrico.ma domain + GBP manager access; Spanish reply
capacity confirmation (ES WhatsApp CTAs promise a Spanish answer);
free Postgres expiry decision before 2026-12-31 (expires
2027-01-10). Known product limits: WhatsApp is wa.me/manual (no
Business API), email only when SMTP is configured, iCal is dates-only
with platform refresh delay, visitors `null` without GA4, admin page
bodies remain French (nav FR/AR/EN).

## 5. Database documentation

30 tables (`db/schema.sql` / `db/schema.postgres.sql`): properties,
accommodation_units, unit_photos, amenities, unit_amenities, guests,
reservations, reservation_status_history, availability_blocks,
seasonal_prices, payments, external_channels, external_reservations,
sync_logs, admin_users, admin_sessions, admin_audit_logs,
notification_logs, settings, crm_profiles, analytics_events,
feature_flags, promo_codes, addon_services, reservation_addons,
payment_intents, payment_webhook_events, receipts, sync_jobs,
sync_alerts, automation_jobs, marketing_campaigns.
Migrations are additive/idempotent on DB open on both backends
(guarded `ADD COLUMN`, `CREATE TABLE IF NOT EXISTS`, CHECK widening
via SQLite rebuild / Postgres constraint swap). This lane added one
column: `reservations.lang` (see §3.1). Feature flags are seeded OFF
on every boot (`INSERT OR IGNORE` / `ON CONFLICT DO NOTHING` — an
owner flip is never reset by a redeploy). Backups: `npm run backup`
(SQLite VACUUM INTO) locally; Postgres needs `pg_dump` (free Render
Postgres has no backups) — see DEPLOYMENT.md.

## 6. Booking test report

Automated: `npm test` 19, `test:phase2` 63, `test:vision5` 17,
`test:organic` 21, `test:seo` 42, `test:ultimate` 51, `test:es` 120 —
**333 passed, 0 failed**; `tsc --noEmit` clean; production build
green. Coverage includes manual-pending default, instant gating
(unverified price blocked, verified confirmed, deposit-without-
provider fallback, awaiting-payment + webhook confirm), double-booking
protection, duplicate guard, promo/add-on pricing, alternative-unit
flow, expiry, and the new guest-language checks (§3.1).
Local runtime smoke (production build, temp seeded SQLite, port
3100): home FR/AR/EN/ES 200, ES landing + unit 200, reservation
FR/ES 200, admin login 200, sitemap 100 URLs, availability API
11 results, offers API `[]`, unauthenticated admin APIs 401, setup
closed. Booking submit test (ES, clearly marked, local DB only):
201 PENDING, Spanish response message, `lang='es'` persisted,
Spanish acknowledgment queued, flags OFF in DB, 11 units — then the
marked booking and its children were deleted and cleanup verified
(0 left). No production data was created by tests.

## 7. Payment test report (mock only — real payments BLOCKED)

Mock/test provider only, labelled everywhere, disabled in production
unless flag ON + webhook secret configured — and even then it moves
no real money. Tested in `test:ultimate`: intent creation +
idempotency, signed webhook confirmation → `deposit_paid`, bad
signature and amount-mismatch rejection, webhook idempotency,
flags-OFF intent refusal, manual payment + receipt issuance, refund
records. **BLOCKED for real money:** no merchant contract/KYB, no
real provider adapter, Stripe unavailable in Morocco. Recommendation
stands: CMI-platform acquirer / PayZone / ChariPay after contract;
implement the adapter against the provider's webhook spec, then test
in their sandbox before enabling any flag.

## 8. Channel sync report (BLOCKED on credentials)

iCal import/export, SSRF-hardened fetch, sync jobs/retry/alerts,
mapping-completeness checklist and the cron endpoint are implemented
and unit-tested (SSRF/redirect/body/HTML rejection, job retry,
alert acknowledgement). **BLOCKED for live sync:** no Booking.com /
Airbnb iCal URLs or listing refs have been provided and the
physical-unit map is unconfirmed, so nothing is connected and no sync
has run against real channel data. Activation checklist:
`docs/CHANNEL-MANAGEMENT-2026-12-12.md`. Beds24 remains the cheapest
true-API option per research; no API sync is simulated.

## 9. SEO report

Quadrilingual site: FR unprefixed, AR/EN/ES prefixed, hreflang
fr/ar/en/es + x-default, sitemap **100 URLs** (verified locally and
live), landing pages per language (centre/famille/luxe/romantique),
guides, structured data with JSON-LD escaping, admin noindex,
staging `X-Robots-Tag: noindex, nofollow` on non-centrico.ma hosts
(verified live), robots.txt disallowing /admin + /api, llms.txt,
first-touch attribution + funnel events. ES suite: 120 checks
(dictionary parity, no FR fallback, hreflang, sitemap, templates).
Remaining SEO blockers are launch inputs: centrico.ma domain, GBP
verification/manager access, real GA4/Search Console, verified
prices/inventory for offer schema honesty.

## 10. Performance report

Production build: First Load JS shared 103 kB; public pages
~135–154 kB first load; `.next/static` 2.4 MB. Local production
server (temp DB): home FR TTFB 0.20 s / total 0.28 s (191 kB HTML),
home ES TTFB 0.12 s / total 0.19 s, ES unit TTFB 0.10 s. Live staging
is a free Render instance (cold starts after ~15 min idle, ~1 min
wake; warm responses ~0.7–2.1 s in pre-deploy checks). Image weight
is the main lever left (public/ ≈ 53 MB source assets, WebP pipeline
in `scripts/gen-webp.mjs`); no Lighthouse claim is made from this
VM (proxy-distorted) — measure on the real domain after launch.

## 11. Security report

Role-scoped reads (reception: no revenue, iCal secrets, CRM notes;
marketing: no PII/revenue/reservations), owner-only flag flips
(audited), 64-bit booking references + rate-limited confirmation
lookup, iCal SSRF guard on fetch and save, SMTP AUTH only over TLS,
header-injection guards, CSV formula-injection neutralization, login
timing equalization, Postgres TLS policy (verification with
`DATABASE_SSL_CA`), HMAC webhook signatures with constant-time
compare, secrets only in env (SMTP password, cron secret, webhook
secret never in DB/UI/repo). Deploy hygiene: curated 820-file push
(64 added, 0 deleted vs previous main), filename blocklist scan
clean, pattern scan clean, gitleaks 1 hit = false positive
(`ATTRIBUTION_KEY` storage-key name in `components/format.tsx`).
Note: the GitHub repo is **public** (verified 2026-12-12;
DEPLOYMENT.md corrected) — never commit secrets/DB/backups/customer
data. Admin account untouched by this lane; no credentials printed
or stored.

## 12. Screenshots

Saved locally in `docs/screenshots-ultimate/` (excluded from the repo
push as heavy binaries; redesign screenshots already in repo kept):
`home-es-desktop.png`, `home-fr-desktop.png`, `home-es-mobile.png`,
`home-fr-mobile.png`, `reservation-es-mobile.png` (promo field +
marketing consent visible), `admin-paiements-desktop.png`,
`admin-marketing-desktop.png`, `admin-parametres-flags-desktop.png`
(all flags OFF). Every screenshot was opened and visually checked:
Spanish hero/nav correct, sidebar shows Paiements/Marketing, flags
OFF (défaut) with warnings, promo/add-on CRUD forms render, no
console errors on public pages.

## 13. Production deployment + maintenance instructions

Staging: Render web service `centrico-platform`
(centrico-platform.onrender.com) + Render Postgres, deploying from
public repo `Bofrahi12/centrico-platform` branch `main`
(build `npm install --include=dev && npm run build`,
start `npx next start -p $PORT -H 0.0.0.0`). This deploy:
commit `3a7786a` (820 files, curated; previous main `d6a4c82`) pushed 2026-12-12 20:55 UTC; Render deploy live by 20:58 UTC (`/es` 404 → 200). Live verification (0 failures): home FR/AR/EN/ES 200, ES landing + unit 200, sitemap 100 URLs, availability API 11 units, offers API `[]`, unauthenticated admin APIs 401, unauthenticated flag flip blocked, setup closed (admin preserved), staging noindex header present, cron endpoint 503 without secret. Production DB migration is additive and applied on boot: new Ultimate tables answer (offers API), 11 units still served, site healthy post-deploy. This report was then committed separately and live re-verified.
Production (centrico.ma) remains the LAST step: deposit, verified
inventory/prices, domain access, GBP, real GA4/SMTP, then DNS +
remove staging noindex automatically by host. Maintenance: daily
`pg_dump` (free tier has no backups), decide Postgres upgrade/Neon
before 2026-12-31, schedule `POST /api/cron/sync` every 30–60 min
once `CRON_SECRET` is set, rotate admin passwords on staff change,
re-run the full test suite + secrets scan before every push, push
curated file lists only (never node_modules/.next/data/backups/.env).

## 14. Acceptance tests

| # | Criterion | Result |
|---|---|---|
| 1 | Guest language persisted + templates FR/AR/EN/ES wired | PASS (tests + smoke) |
| 2 | ES stay-date in backend, shim deleted | PASS |
| 3 | Flag toggle UI owner-only, OFF default, warnings | PASS (screenshot + API) |
| 4 | Promo/add-on admin CRUD + public pickers | PASS |
| 5 | Sidebar Paiements/Marketing, role-scoped nav | PASS (screenshot) |
| 6 | Overview handles monthlyRevenue:null (reception) | PASS (code + API shape) |
| 7 | Full test suite (7 suites) + tsc + build | PASS 333/333 |
| 8 | Local smoke incl. marked booking cleaned, flags OFF | PASS |
| 9 | Screenshots desktop/mobile ES/FR + admin, viewed | PASS |
| 10 | Curated push + secrets scan + remote tree verify | PASS (commit 3a7786a, tree match verified) |
| 11 | Render deploy + live verify (FR/AR/EN/ES, sitemap 100, APIs, 401, setup closed, noindex, flags blocked unauth) | PASS (0 failures, see §13) |
| 12 | Prod DB additive migration, units still 11 | PASS (11 units live, offers API on new tables, setup closed) |
| 13 | Real online payment | BLOCKED (no merchant contract/provider) |
| 14 | Live channel sync | BLOCKED (no iCal URLs/unit map) |
| 15 | Instant booking live | BLOCKED by design (flag OFF until owner + verified prices) |
| 16 | centrico.ma production launch | BLOCKED (deposit/domain/GBP inputs) |
