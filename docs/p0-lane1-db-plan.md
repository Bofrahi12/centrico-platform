# P0 lane 1 — Booking reliability + persistent Postgres plan (2026-12-14)

Status: **hosting undecided — management decision pending.** This document
is a comparison + migration checklist only. No purchase, no DNS change, no
migration was performed in this lane, and no real data was touched.

## What changed in code (this lane)

Booking creation/approval reliability, both backends (`lib/db.ts`,
`lib/booking.ts`, `app/api/bookings/route.ts`; tests
`tests/p0-booking.ts`, 23 checks):

- **Always a clean HTTP response.** The public booking route now answers
  JSON on every path: 201 created / 200 duplicate / 409 conflict
  (UNAVAILABLE, CAPACITY, MIN_STAY) / 404 unknown unit / 400 validation /
  **503 `TEMPORARILY_UNAVAILABLE` + `Retry-After: 5`** for transient DB
  contention or unexpected errors. Raw DB error messages are no longer
  leaked to anonymous callers (previously an unknown error was a 400 with
  the raw message; under load the loser of a concurrent pair could get
  no HTTP response at all — BUSINESS-READINESS-AUDIT-2026-12-14).
- **Bounded contention retry in `tx()`** (4 attempts, jittered backoff,
  queue/pool client released between attempts): SQLite `SQLITE_BUSY` /
  `SQLITE_LOCKED`, Postgres deadlock `40P01`, serialization `40001`,
  lock-wait timeout `55P03`. The failed attempt is always rolled back
  first, so a retry cannot double-apply. Transaction functions must stay
  DB-only (notifications are rows flushed after commit — already true).
- **SQLite**: WAL (already on) + `busy_timeout = 250` (short on purpose:
  `node:sqlite` is synchronous, a long busy-wait blocks the event loop;
  the async retry above covers longer contention) +
  `synchronous = NORMAL` (WAL-recommended; process crash loses nothing,
  OS/power crash may lose the last transaction — acceptable for the
  local/dev backend; staging/production run Postgres). Single
  statements outside a transaction get the same bounded BUSY retry.
- **Postgres**: pool wait bounded (`connectionTimeoutMillis` 15 s → 5 s,
  so a saturated pool fails clean instead of hanging past the
  proxy/client timeout), `statement_timeout` 30 s pool-level, and per
  transaction `lock_timeout = 5 s`, `statement_timeout = 10 s`,
  `idle_in_transaction_session_timeout = 15 s`. A queued
  `SELECT … FOR UPDATE` can no longer wait unbounded.
- **Approval race fixed**: `decideReservation` re-reads the reservation
  under its row lock after taking the unit lock (previously it validated
  the transition against the pre-lock status — on Postgres two
  concurrent decisions could both succeed). Approval conflict check now
  uses structured conflict kinds instead of matching message strings;
  semantics unchanged (soft pending holds don't block approval,
  AWAITING_PAYMENT holds and confirmed/block/external overlaps do).
- **Latency**: `findConflicts` filters date overlap in SQL instead of
  loading every reservation/block/external row for the unit (new indexes
  `idx_blocks_unit_dates`, `idx_extres_unit_dates`,
  `idx_res_hold_expiry`, in migration + both schema files); the pending
  -expiry sweep probes with one indexed lookup before joining (it runs
  on every booking/availability/admin read); availability search fans
  out 4 units at a time instead of 17 (≈68 queued queries starving
  booking writes); settings are cached 5 s in-process (invalidated by
  `setSetting`) instead of ~13 single-row SELECTs per booking.
  Local before/after (temp SQLite, seeded; free-tier staging numbers
  will differ in absolute terms): `findConflicts` with 3 000 history
  rows × 3 tables 28 ms → 1–3 ms; create after history 18 ms → 3–4 ms;
  single create ~2 ms; concurrent pair one 201-equivalent + one clean
  conflict; create during a 600 ms external write lock: previously
  immediate raw `database is locked`, now succeeds after ~0.8 s.
  The 5–11 s staging latency is dominated by the free tier (spin-down,
  throttled CPU/disk, parallel probes) — re-measure on the chosen
  persistent host before tuning further.

## Postgres TLS — verified and hardened

`resolvePgSsl()` in `lib/db.ts` (unit-tested in `tests/p0-booking.ts`):

- Render **internal** hostname / loopback: no SSL (private network).
  Current staging uses the internal URL, so it is unaffected.
- **External hosts: SSL with certificate verification ON by default**
  (`rejectUnauthorized: true`, system roots or `DATABASE_SSL_CA` PEM).
  Previously external defaulted to encrypted-but-**unverified** unless a
  CA was supplied — that gap is closed.
- Unverified is now an explicit opt-out only: `DATABASE_SSL=insecure`
  or `sslmode=require` (libpq parity), both log a warning.
  `DATABASE_SSL=0` / `sslmode=disable` = plaintext (local only, warns on
  external hosts); `DATABASE_SSL=1` forces SSL **with** verification;
  `DATABASE_SSL=verify` / `sslmode=verify-ca|verify-full` verify.

⚠️ **Pre-deploy check (behaviour change):** before deploying this code
against an **external** `DATABASE_URL` whose certificate chain Node
cannot verify against system roots (Render's external Postgres endpoint
is one), either set `DATABASE_SSL_CA` to the provider CA PEM (Render:
download from the database dashboard; Neon/Supabase: provider CA bundle
if their chain needs it) or explicitly set `DATABASE_SSL=insecure` as a
temporary, conscious opt-out. Otherwise first connect fails loudly
instead of silently accepting any certificate. Same-region internal
URLs need nothing.

## Current state (facts from DEPLOYMENT.md)

- Staging: Render free web service + Render free Postgres
  `centrico-platform-db` (Frankfurt, PG 17, created 2026-12-11),
  internal connection string; data survives restarts/redeploys.
- **Free Postgres expires 2027-01-10**; after a 14-day grace period
  Render permanently deletes it and all data (~2027-01-24) unless
  upgraded. DEPLOYMENT.md sets the decision deadline at **2026-12-31**.
  Free tier has **no backups** — a manual `pg_dump` is due before any
  decision takes effect, whatever is chosen.
- Production (centrico.ma) is a separate, later step gated on client
  approval/deposit/verified inventory; nothing here changes it.
- The app is already dual-backend (`DATABASE_URL` set → Postgres,
  unset → SQLite) with schema + guarded migrations on boot for both,
  so the hosting choice needs **no code change** — only env vars.
- Note: DEPLOYMENT.md says the PG pool is capped at 5 connections; the
  code sets `max: 10`. Align doc or code at decision time (check the
  chosen plan's connection limit; add PgBouncer/pooler if the provider
  offers one and instances scale beyond one).

## Options comparison (decision: management)

| | Render Postgres paid | Neon (free tier) | Contabo VPS (self-hosted PG) |
|---|---|---|---|
| Cost | `basic-256mb` **$6/mo + $0.30/GB-mo** storage (per DEPLOYMENT.md; re-verify at purchase) | $0 free tier, no expiry (per DEPLOYMENT.md investigation; re-verify current limits) | Included in a VPS already/otherwise rented for other services; price depends on the chosen plan — verify, not assumed here |
| Migration effort | **Zero**: upgrade in place, same connection string, expiry removed | `pg_dump` (Render external URL) → restore to Neon → swap `DATABASE_URL` → redeploy | Install/secure Postgres on the VPS, dump/restore, swap `DATABASE_URL`, own the ops |
| Network/TLS | Internal URL, no SSL needed (same region) | External URL: SSL + verify (set `DATABASE_SSL_CA` if required by their chain) | External from Render: **must** expose PG safely — TLS with a real CA (`DATABASE_SSL_CA`), firewall/IP allowlist, strong credentials; never plaintext over the internet |
| Backups | Provider-managed on paid plans (verify retention) | Provider snapshots/branching per plan (verify) | **Self-managed**: scheduled `pg_dump` + off-site copy + restore drills are on us |
| Ops burden | Lowest | Low | Highest: patching, monitoring, disk, failover, security updates |
| Risks | Recurring cost; single provider | Free-tier limits (storage/compute/connection caps, scale-to-zero cold starts — verify); external latency | Single point of failure; ops mistakes; public DB port attack surface if misconfigured |
| Fits when | "Just make it persistent and safe" with minimum work | Zero budget is hard constraint and limits are acceptable | A Contabo VPS is already paid for and someone owns its ops |

No recommendation is made here beyond the deadline: **doing nothing
deletes the staging database in January.** Whichever option management
picks, take a manual `pg_dump` first and store it off-Render.

## Migration checklist (when management decides — not executed)

1. **Backup first**: `pg_dump` from the current database (external URL,
   with `DATABASE_SSL_CA` or a one-off explicit opt-out for the dump
   client), store off-provider, verify the dump restores into a scratch
   database.
2. **Provision** the target; create DB/user with least privilege;
   note its connection limit and TLS CA.
3. **Freeze window**: pause writes (maintenance page / stop web
   service) or accept a short read-only window — booking holds are
   time-sensitive, so schedule off-peak and announce internally.
4. **Dump → restore**: `pg_dump -Fc` → `pg_restore` to target. The app
   schema is created by `db/schema.postgres.sql` + boot migration, but
   a full dump/restore carries data + schema together; do not mix a
   partial restore with boot DDL on the same target.
5. **Verify**: row counts per table (reservations, guests, payments,
   notification_logs, units, photos), spot-check references/statuses,
   identity sequences ahead of max(id) (`pg_restore` handles this;
   verify one insert per identity table in a transaction, roll back).
6. **Env switch**: set `DATABASE_URL` (+ `DATABASE_SSL_CA` for external
   targets) on the web service; redeploy; confirm boot migration logs
   clean and `/admin` loads.
7. **Smoke tests on target**: `TEST_DATABASE_URL=… npx tsx
   tests/phase2-pg.ts`, `npx tsx tests/p0-booking.ts` (SQLite harness —
   for PG, the concurrent-pair + approval checks are the ones to
   re-run against the real host), one manual booking + approval +
   cancellation on staging, availability search timing.
8. **Rollback plan**: keep the old database untouched until the new
   one passes smoke tests; rollback = restore old `DATABASE_URL` +
   redeploy (writes made on the new DB during the window would need
   manual reconciliation — keep the window short).
9. **After**: schedule recurring backups (provider or `pg_dump` cron +
   off-site copy), set a calendar reminder well before any future
   expiry/renewal, update DEPLOYMENT.md (host, plan, pool cap, TLS
   mode) in the same change.

SQLite → Postgres note (only if some environment is still on SQLite):
the facade already speaks one SQL dialect to both, but data movement is
not a file copy — dump tables to CSV/`INSERT`s, load into the PG schema,
then reset identity sequences with `setval`. Dates/timestamps are TEXT
in both schemas by design, so no type conversion is needed; integer
booleans stay integers.

## Data policy note (unchanged by this lane)

Unit prices are the Airbnb snapshot prices recorded as direct prices
with source/date in the seed/audit trail; a missing price (Centrico 10)
stays flagged/missing and is never invented. This lane made no pricing
or pricing-copy change.
