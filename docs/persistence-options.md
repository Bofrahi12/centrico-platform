# Centrico platform — persistence options (Phase 2 investigation)

Date: 2026-12-11 · Worker C · Read-only investigation, no app code changed, nothing created on Render.

## Problem

Staging (`centrico-platform.onrender.com`, service `srv-dce29159el5s738houl0`, plan **free**, region **frankfurt** — verified via API) runs SQLite at `DATABASE_PATH=/tmp/centrico.db`. Render free web services have an ephemeral filesystem: the DB file is lost on every redeploy, restart, and spin-down/wake cycle. Bookings, the admin account, and admin edits die with it. Test 12 (data persists after restart) cannot pass on this setup.

## Recommendation (read this first)

**Create a free Render Postgres in Frankfurt now, migrate the repository layer to `pg`, and put a hard calendar deadline on the upgrade/migrate decision.**

- It is the **only option executable today** with the existing Render account and stored credential — no new account, no payment method, no user action needed to start.
- ⚠️ **30-DAY EXPIRY — THIS IS THE CATCH.** A free Render Postgres **expires 30 days after creation**: it becomes inaccessible, and after a further **14-day grace period Render permanently deletes the database and all its data** unless it is upgraded to a paid instance type. Example: created 2026-12-12 → expires ~2027-01-11 → deleted ~2027-01-25. It is a staging bridge, **not** a production database.
- The `pg` adapter work is **not throwaway**: Neon, Supabase, and paid Render Postgres all speak the same wire protocol. Moving later = change `DATABASE_URL`, dump/restore. Nothing is wasted.
- Before day 30, one of these must happen (user/client decision, see "What only the user/client can provide"):
  1. **Upgrade in place** to Render Postgres `basic-256mb` — **$6/mo** + $0.30/GB-mo storage. Zero migration, expiry removed, 3-day point-in-time recovery on the Hobby workspace. Needs a payment method on the Render account.
  2. **Migrate to Neon free** — $0 forever, no expiry. Needs the user to create a Neon account (no card, ~5 min) and hand over the connection string via env var.
- If the user is willing to create the Neon account **now**, skip Render free Postgres entirely and go straight to Neon — same code work, no expiry clock. Render free is recommended only because it needs nobody's permission or signup to start today.

Everything else (Supabase, Turso, Railway, persistent disk) is worse for this case; details below.

---

## 1. Existing Render tooling — what it can and cannot do

Connector: `~/workspace/custom-connectors/custom.legacy-render/` (`CONNECTOR.md`, credential stored as `custom.render`, requests restricted to `api.render.com`).

| Script | Commands |
|---|---|
| `bin/render-svc.py` | `owners`, `list`, `get <id>`, `create-static`, `set-publish`, `deploy <id>` |
| `bin/render-env.py` | `list <id>` (values masked unless `--show-values`), `set <id> KEY=VALUE...` (merge + full replace) |

**No Postgres commands exist yet** — but the underlying credential is a full Render API key, and the API supports it: `POST /v1/postgres` with `{name, ownerId, plan, region, version}` (`plan: "free"`, `region: "frankfurt"` are both valid values), and `GET /v1/postgres/{id}/connection-info` for internal/external connection strings. So creation via existing tooling = add one small subcommand/script next wave; no new credential needed.

**Verified read-only on 2026-12-11** (nothing created/modified):
- Workspace owner: `tea-daqb0p7f3r2c73amvc5g` ("My Workspace").
- 17 services on the account; `centrico-platform` confirmed plan `free`, region `frankfurt`, branch `centrico-staging`.
- `GET /v1/postgres` → `[]` and `GET /v1/key-value` → `[]`: **no existing database, so the one-free-Postgres-per-workspace slot is available.**

**Tooling bug found:** both scripts do `sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/templates/skill/bin")`, which does not contain `dynamic_credentials.py` (it lives in `/opt/muse/skills/custom-connector-setup/bin/`). As-is they crash with `ModuleNotFoundError`. Workaround verified: `PYTHONPATH=/opt/muse/skills/custom-connector-setup/bin python3 render-svc.py list`. Fix next wave = one-line path correction in both scripts.

## 2. Render free Postgres — facts

- **Size:** fixed **1 GB** storage, 256 MB RAM, shared CPU. Far more than this app needs (11 units, text-only rows).
- **Limit:** **one** free Postgres per workspace. No backups.
- **Expiry:** ⚠️ **expires 30 days after creation** (idle or not). On expiry the database becomes **inaccessible**; there is a **14-day grace period** to upgrade to a paid instance type, after which Render **deletes the database and its data permanently**. Upgrading removes the expiry and the 1 GB cap.
- **Region:** `frankfurt` available — same region as the web service, so use the **internal connection string** (private network, no egress cost, no SSL needed internally; the external string requires SSL). A free web service can connect to it; plan tier of the web service does not restrict DB access.
- **Connections:** paid `basic-256mb` allows 100; free is in the same class — irrelevant here, set the `pg` pool to max 5.
- **Upgrade cost:** `basic-256mb` **$6/mo** (256 MB RAM) or `basic-1gb` $19/mo, plus storage $0.30/GB-mo beyond the included 1 GB. Workspace stays Hobby $0. In-place upgrade, same connection string.
- Note the free **web service** still spins down after 15 min idle (~1 min wake) and the workspace has 750 free instance-hours/month — persistence fixes data loss, not cold starts.

## 3. Alternatives compared

| Option | Cost | Expiry / sleep behaviour | Who must act | Integration effort |
|---|---|---|---|---|
| **Render Postgres free** | $0, then $6/mo to keep | ⚠️ **Expires day 30, deleted day 44** unless upgraded; no backups | Nobody — API-creatable with existing credential | `pg` async refactor (see §5) |
| **Render Postgres paid** (`basic-256mb`) | $6/mo + $0.30/GB-mo | None; 3-day PITR on Hobby | User/client: payment method on Render | Same `pg` refactor |
| **Neon free** | $0 forever, no card | **No expiry, never deleted.** Compute scales to zero after 5 idle min, wakes in ~hundreds of ms. 1 GB/project, 100 CU-hours/mo (≈400 h at smallest size), 5 GB egress. Hitting CU-hour cap suspends compute till next month — data kept | **User must create Neon account** (no existing credential; cannot be API-created for him) | Same `pg` refactor; use pooled connection string, SSL required |
| **Supabase free** | $0, no card; Pro $25/mo | **Pauses after ~7 days of low activity** — app goes dark until manually restored in dashboard; paused project deleted after 90 days. 500 MB DB, 2 active projects, no backups | User must create account | Same `pg` refactor |
| **Turso / libSQL free** | $0, no card; Developer $4.99–5.99/mo | **Free databases archived after 10 days of inactivity** (must be unarchived before use — bad for an idle staging/client site). 5 GB, 100 DBs, 500M rows read + 10M written/mo — limits are generous | User must create account | Least SQL change (SQLite dialect: `?` params, `datetime('now')`, `INSERT OR IGNORE`, `lastInsertRowid` all work) but `@libsql/client` is still **async**, so the call-site refactor is the same size |
| **Render persistent disk** | Web service must go paid: **$7/mo** (0.5 CPU/512 MB) + disk $0.25/GB-mo | None; also removes spin-down. Single instance only, no DB backups/PITR | User/client: payment method on Render | **Zero code change** — point `DATABASE_PATH` at the mounted disk. But keeps SQLite-in-production and blocks horizontal scaling |
| **Railway** | $1/mo credit after one-time trial | Trial volumes deleted 30 days after trial credit expires unless upgraded; $1 credit doesn't run a DB for a month | User must create account + eventually pay | Same `pg` refactor. Not viable |

Verdict per option: Neon is the best durable free tier; Supabase's 7-day pause and Turso's 10-day archive both break an unattended booking site; Railway is not really free; persistent disk is the zero-code paid shortcut but $7.25/mo forever for a weaker end-state than $6/mo managed Postgres.

## 4. Driver feasibility — tested

In `/tmp/driver-test` (project untouched), 2026-12-11:

```
npm install pg @libsql/client   →  added 29 packages in 10.5s, exit 0
pg@8.23.1            loads OK (pure JS, no native build)
@libsql/client@0.18.0 loads OK; file-mode create/insert (lastInsertRowid),
                      batch, and interactive transaction all verified working
```

Registry access through the proxy works. Unlike Prisma (engine binaries cannot download here), **`pg` installs cleanly** — add it to `dependencies` and commit the updated `package-lock.json` so Render's `npm install --include=dev && npm run build` reproduces it.

## 5. Migration sketch (for the implementation wave)

Current state: `lib/db.ts` exposes sync `getDb(): DatabaseSync` (node:sqlite); ~**80 `.prepare(...)` call sites across 21 files** (`app/api/**`, `lib/booking.ts`, `lib/auth.ts`, `lib/ical.ts`, `lib/seed.ts`, `components/server-data.tsx`), plus sync `tx()` used in `lib/booking.ts` (×2) and `lib/ical.ts` (×1). `pg` is async-only, so this is a mechanical but wide refactor — every DB-touching function becomes `async` and every call site gets `await`. Route handlers are already async; server components become async components; `instrumentation.ts` `register()` is already async.

Recommended shape — one async facade in `lib/db.ts`, dual backend so local dev/tests stay on SQLite:

- `query(sql, params)`, `queryOne(...)`, `execute(...) → { lastInsertRowid }`, `tx(async (client) => …)`.
- Backend chosen by env: `DATABASE_URL` set → `pg` Pool (max 5, `idleTimeoutMillis` short so spin-down/wake is clean); unset → node:sqlite wrapped in the same async facade (local dev + `tests/run.ts` unchanged in behaviour).
- Placeholder translation `?` → `$1..$n` inside the facade for the pg backend (verify no literal `?` inside SQL strings first), so call sites keep one SQL dialect as far as possible.

Schema translation (`db/schema.sql` → `db/schema.postgres.sql`, keep both):

| SQLite | Postgres |
|---|---|
| `INTEGER PRIMARY KEY AUTOINCREMENT` | `INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY` |
| `DEFAULT (datetime('now'))` | `DEFAULT to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS')` — keeps the exact TEXT format the app string-compares (e.g. session expiry in `lib/auth.ts`) |
| `PRAGMA foreign_keys = ON` | drop (always on) |
| `INSERT OR IGNORE` (2 sites: `lib/ical.ts`, `lib/seed.ts`) | `INSERT … ON CONFLICT DO NOTHING` |
| `datetime('now')` in app SQL (4 sites) | same `to_char(...)` expression |
| `ON CONFLICT(key) DO UPDATE SET … excluded.value` | already valid Postgres |
| INTEGER 0/1 flags, TEXT dates, CHECK/UNIQUE/FK | unchanged — do **not** convert to BOOLEAN/timestamptz in this wave |

Call-site gotchas:
- `lastInsertRowid` (10 sites) → `INSERT … RETURNING id` in the pg backend; facade returns it as `lastInsertRowid` so call sites barely change.
- `COUNT(*) AS n` returns **int8 → string** from `pg`; `n === 0` checks (seed, auth setup) would silently break. Cast `COUNT(*)::int` everywhere (audit `SUM`/`MAX` too).
- `tx()` becomes `tx(async (db) => …)` with a dedicated pool client (`BEGIN`/`COMMIT`/`ROLLBACK`); the booking overlap check inside the transaction keeps its atomicity — consider `SELECT … FOR UPDATE` on the unit row or keep `BEGIN` + serializable retry if double-booking under concurrency is in scope.

Seed-on-boot: `ensureSeeded()` becomes async and is awaited in `instrumentation.ts`; idempotence check (`COUNT(*) FROM properties`) unchanged. Single instance → no seed race; optionally guard with `pg_advisory_lock`. It still must never create an admin user.

Data: staging data today is seed catalog + possibly the first admin. Simplest path = fresh Postgres, seed-on-boot recreates the catalog, admin recreated via `/admin/setup` (first-run). If the existing admin/bookings must survive, write a one-off export/import script instead — decide before cutover, the ephemeral SQLite file is gone at the next restart anyway.

## 6. Exact steps for the implementation wave

1. Fix the `sys.path` line in `render-svc.py` + `render-env.py` (`templates/skill/bin` → `bin`).
2. Add a `create-postgres` command (or one-off script) using the `custom.render` credential: `POST /v1/postgres` `{name: "centrico-db", ownerId: "tea-daqb0p7f3r2c73amvc5g", plan: "free", region: "frankfurt", version: "17"}`. Record the returned `dpg-…` id **and the creation date** in the project docs — that date starts the 30-day clock.
3. Fetch `GET /v1/postgres/{id}/connection-info`; pipe `internalConnectionString` **directly** into `render-env.py set srv-dce29159el5s738houl0 DATABASE_URL=…` in the same script — never print it, never commit it. Remove/ignore `DATABASE_PATH` on the service.
4. Code: add `pg` dependency; rewrite `lib/db.ts` as the async dual-backend facade; add `db/schema.postgres.sql`; `await` all call sites; fix `COUNT(*)::int`, `RETURNING id`, `ON CONFLICT DO NOTHING`, `datetime('now')` replacements; make `ensureSeeded()` async.
5. Verify locally: tests green on SQLite backend; then run against a throwaway Postgres (or the new Render DB via external string + SSL from this VM) and re-run tests + a booking flow.
6. Deploy to staging; recreate admin via `/admin/setup`; create a test booking; **restart/redeploy the service and verify booking + admin login survive (Test 12)**; check logs for pool/SSL errors after a spin-down wake.
7. Set the deadline: calendar/cron reminder at **creation + 20 days** to force the upgrade-to-$6 or migrate-to-Neon decision, with the expiry/deletion dates written in `DEPLOYMENT.md`. Do not let day 30 arrive undecided.
8. Update `DEPLOYMENT.md` (its current "PostgreSQL switch" section describes this move; replace the Prisma suggestion — Prisma engines cannot download in this environment — with the `pg` facade as built).

## 7. Costs summary

| Path | Now | Durable end-state |
|---|---|---|
| Render free PG → upgrade | $0 | **$6/mo** (+$0.30/GB-mo storage) |
| Render free PG → Neon free | $0 | **$0/mo** (user creates Neon account) |
| Straight to Neon free | $0 | $0/mo (user creates account first) |
| Paid web + persistent disk | $7.25/mo | $7.25/mo, zero code change, weaker end-state |

For a paying client, $6/mo managed Postgres (with PITR backups) is the professional end-state; Neon free is the zero-cost end-state. Free Render Postgres alone is **not** an end-state.

## 8. What only the user/client can provide

- **Decision before day 30** (ideally now): pay $6/mo, or go Neon free.
- **Payment method on the Render account** if upgrading (unknown whether a card is already on file — user checks in the Render dashboard; not verifiable via the API calls used here). Whose card — user's or Centrico's — is a client conversation.
- **Neon account creation** if that path is chosen (signup + project + connection string; no card required). Same for Turso/Supabase if ever reconsidered — none can be created with existing credentials.
- Nothing else: DB creation, env wiring, code migration, deploy, and Test 12 verification are all executable with existing tooling once the coordinator approves creation.

## Sources (checked 2026-12-11)

- Render free tier / Postgres limits & expiry: https://render-web.onrender.com/docs/free · https://render.com/articles/platforms-with-a-real-free-tier-for-developers-in-2026
- Render pricing (Postgres $6 basic-256mb, disk $0.25/GB-mo, web $7): https://expresstech.io/render-pricing/ · https://devshot.co/blog/render-pricing
- Render API create Postgres: https://www.withone.ai/knowledge/render/conn_mod_def%3A%3AGJgQ_3HdfUA%3A%3ARPSGyXFhTEeLlueZ-RrzYg
- Neon free limits: https://fastero.com/blog/neon-pricing · https://www.prisma.io/compare/neon-vs-supabase
- Supabase free pause/limits: https://www.activepieces.com/blog/supabase-pricing-free-tier-limits-pro-costs-egress
- Turso free limits/archive: https://fastero.com/blog/free-database-hosting · https://devshot.co/reviews/turso-review
- Live account state: Render API read-only calls via `custom.render` credential (owners, services, postgres list) 2026-12-11.
