# Deployment — CENTRICO Platform

## Environments
- **Development:** `npm run dev` (SQLite file `data/centrico.db`).
- **Staging:** Render free web service `centrico-platform`
  (centrico-platform.onrender.com, Frankfurt) + Render free Postgres
  `centrico-platform-db` (see Persistence below). The current review/demo
  site (vertex-web-tanger.onrender.com/demo-centrico.html) is separate and untouched.
- **Source repo:** PUBLIC GitHub repo `Bofrahi12/centrico-platform`
  (branch `main`, verified public 2026-12-12) — Render deploys from it.
  Public means: never commit secrets, .env, databases, backups or
  customer data; curated file list + full secrets scan before every push.
  (build `npm install --include=dev && npm run build`,
  start `npx next start -p $PORT -H 0.0.0.0`). Previously deployed from
  branch `centrico-staging` of public repo `Bofrahi12/GO-drive-`; that old
  branch is kept for now and can be deleted once the private-repo deploy
  is confirmed stable. Pushes are curated file lists only (no
  node_modules/.next/data/backups/screenshots/.env) with a secrets scan
  before every push.
- **Production (centrico.ma):** LAST step, only after client approval, deposit,
  verified inventory/prices, and domain access. Never overwrite production data
  without a verified backup (`npm run backup` first).

## Environment variables
| Var | Purpose |
|---|---|
| `DATABASE_URL` | **Set → PostgreSQL** (staging/production). Unset → SQLite fallback |
| `DATABASE_PATH` | SQLite file path (default `./data/centrico.db`); ignored when `DATABASE_URL` is set |
| `DATABASE_SSL` | `1` force SSL with certificate verification, `verify` verify, `insecure` SSL without verification (explicit opt-out, warns), `0` plaintext (local only). Default: external hosts SSL + verify, Render internal/loopback no SSL. `DATABASE_SSL_CA` = provider CA PEM for verification |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | One-time admin bootstrap for `npm run seed`; remove after |
| `NODE_ENV=production` | Secure cookies, optimized build |

SMTP / GA4 / Google Ads IDs are admin-settings values, not env vars, and stay
placeholders until Centrico provides real ones. No API keys in frontend code.

## Persistence (PostgreSQL — Phase 2, done 2026-12-11)

The app runs an async dual-backend facade (`lib/db.ts`): `DATABASE_URL` set →
PostgreSQL via `pg`; unset → SQLite (`node:sqlite`, local dev + tests).
Schema + Phase 2 migration apply automatically on DB open on both backends
(`db/schema.postgres.sql` / `db/schema.sql` + guarded additive columns);
seed-on-boot is idempotent and never creates an admin (first run: /admin/setup).

**Staging database:** Render Postgres `centrico-platform-db`
(id `dpg-dce309e1egvs73c4tjeg-a`), plan **free**, region **frankfurt**,
PostgreSQL 17, created **2026-12-11**. `DATABASE_URL` on the web service is
set to the **internal** connection string (same region, no SSL needed);
the old ephemeral `DATABASE_PATH=/tmp/centrico.db` is ignored while
`DATABASE_URL` is set. Data now survives restarts/redeploys (Test 12).

> ⚠️ **FREE-TIER EXPIRY — DECISION DEADLINE 2026-12-31.**
> This free Postgres **expires 2027-01-10** (30 days after creation): it
> becomes inaccessible, and after a 14-day grace period Render
> **permanently deletes it and all data (~2027-01-24)** unless upgraded.
> Before **2026-12-31** (creation + 20 days) one of these must happen:
> 1. **Upgrade in place** to Render Postgres `basic-256mb` — **$6/mo**
>    (+$0.30/GB-mo storage). Zero migration, same connection string,
>    expiry removed. Needs a payment method on the Render account.
> 2. **Migrate to Neon free** — $0 forever, no expiry. User creates the
>    Neon account (no card), then: `pg_dump` from Render external URL →
>    restore to Neon → change `DATABASE_URL` env var → redeploy.
>    No code change (same `pg` facade).
>
> Doing nothing = staging data deleted in January. See
> `docs/persistence-options.md` for the full investigation.

Notes:
- Free web service still spins down after ~15 min idle (~1 min wake);
  persistence fixes data loss, not cold starts.
- Postgres pool is capped at 5 connections; booking creation/approval and
  iCal sync serialize per unit with `SELECT … FOR UPDATE` row locks.
- PG smoke test: `TEST_DATABASE_URL=postgres://… npm run test:pg`
  (seed, booking, overlap + concurrency, payment, pool-restart persistence;
  cleans up its own rows, creates no admin).

## Backups & recovery
- `npm run backup` → `backups/centrico-<stamp>.db` (online-safe VACUUM INTO).
  Schedule daily in production + copy off-site.
- Restore: stop app → copy backup over `data/centrico.db` → start → verify /admin.
- Postgres: `pg_dump` daily, `pg_restore` to recover. Free Render Postgres
  has **no backups** — take a manual `pg_dump` before the expiry decision.

## Channel synchronization operations
- Admin pastes each unit's Booking.com/Airbnb iCal export URL in
  Admin → Appartements; run Admin → Synchronisation manually, or schedule
  it (Ultimate backend): set `CRON_SECRET` (long random, env only) and call
  `POST /api/cron/sync` with header `x-cron-secret: <secret>` every
  30–60 min (Render Cron Job or external scheduler). One call expires
  stale holds, retries due sync jobs (backoff 5/30/120 min, max 3),
  syncs configured units, runs notification/automation sweep and flushes
  queued SMTP email. Without `CRON_SECRET` the endpoint is disabled (503).
  iCal refresh on platforms is delayed (hours) and dates-only. Jobs,
  retries, alerts (acknowledgeable) and the mapping-completeness
  checklist live in Admin → Synchronisation (API: GET /api/admin/sync).
- Give Booking/Airbnb each unit's export URL: `/api/ical/<token>.ics`.
  iCal URLs/tokens are manager+ only in the API (reception never sees them).
- Upgrade path: official channel manager (e.g. Beds24/Channex/Smoobu) with
  API access from Centrico's accounts — replaces iCal, enables price sync.
  Nothing simulates an API sync until then.

## Ultimate backend flags & payments (2026-12-12)
- Feature flags ship OFF: `instant_booking_enabled`,
  `online_payment_enabled`, `deposit_enabled` (feature_flags table).
  Admin approval + pay on arrival remain the live default. Only the OWNER
  can flip a flag (Admin → Paramètres → Modes de réservation & paiement,
  or PATCH /api/admin/flags; audited).
- Online payment has NO real provider connected: Stripe is unavailable
  in Morocco; the realistic rails are a CMI-platform acquirer, PayZone
  or ChariPay, each needing a merchant contract + KYB dossier
  (docs/PAYMENT-CHANNEL-RESEARCH-2026-12-12.md). The implemented provider
  is a labelled MOCK/TEST one (env `PAYMENT_PROVIDER=mock` +
  `PAYMENT_WEBHOOK_SECRET`); it moves no real money. Webhooks:
  POST /api/payments/webhook/<provider>, HMAC-SHA256 signature in
  `x-payment-signature`, idempotent per event id.
- Postgres TLS (hardened 2026-12-14, P0 lane 1): external hosts always
  use SSL **with certificate verification by default**
  (`rejectUnauthorized: true`; system roots or `DATABASE_SSL_CA` PEM).
  Encrypted-but-unverified is an explicit opt-out only
  (`DATABASE_SSL=insecure` or `sslmode=require`, both warn). Before
  deploying against an external URL whose chain Node cannot verify
  (e.g. Render's external endpoint), set `DATABASE_SSL_CA` or consciously
  opt out — first connect otherwise fails loudly. Render internal
  hostname uses no SSL (private network) and is unaffected.
  See `docs/p0-lane1-db-plan.md`.

## Pre-launch checklist
- [ ] Deposit received; inventory + prices verified in dashboard (verified flags on)
- [ ] Postal code confirmed; policies confirmed (cancellation page updated)
- [ ] GBP manager access; website field → https://centrico.ma
- [ ] Domain DNS → production host; HTTPS; remove validation bar/noindex (demo only)
- [ ] Real GA4/Ads IDs in settings; conversions created (whatsapp_click, booking_request)
- [ ] SMTP configured and test email received
- [ ] iCal URLs entered per unit; first sync clean; export URLs given to platforms
- [ ] Admin passwords rotated; CNDP formalities done by client
- [ ] `npm test` green; backup taken
