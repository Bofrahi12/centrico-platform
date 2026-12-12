import { DatabaseSync } from 'node:sqlite';
import { AsyncLocalStorage } from 'node:async_hooks';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { Pool, types as pgTypes, type PoolClient } from 'pg';

// ---------------------------------------------------------------------------
// Async dual-backend DB facade (Phase 2 persistence).
//
//   DATABASE_URL set   → PostgreSQL via `pg` (Render/Neon/…; data survives
//                        restarts — see DEPLOYMENT.md for the free-tier expiry)
//   DATABASE_URL unset → SQLite via node:sqlite at DATABASE_PATH
//                        (local dev + tests, zero native deps)
//
// Call sites keep the familiar prepare(sql).get/all/run shape, now async,
// and keep writing ONE SQL dialect (SQLite-flavoured: `?` placeholders,
// datetime('now'), INSERT OR IGNORE). The Postgres backend translates:
//   ?                  → $1..$n
//   datetime('now')    → to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS')
//                        (same TEXT format the app string-compares)
//   datetime('now','-7 days') → same, minus interval
//   INSERT OR IGNORE   → INSERT … ON CONFLICT DO NOTHING
//   INSERT (run)       → appends RETURNING id → { lastInsertRowid }
//   SELECT … FOR UPDATE → kept on Postgres (row locks), stripped on SQLite
// int8 (COUNT/SUM) is parsed to JS number via a pg type parser, so
// `n === 0` checks behave identically on both backends.
//
// Schema + Phase 2 migration run on DB open (init below), before the first
// query is served — no entry point can hit an unmigrated database.
// ---------------------------------------------------------------------------

export interface RunResult { changes: number; lastInsertRowid: number }
export interface Stmt {
  get(...params: any[]): Promise<any>;
  all(...params: any[]): Promise<any[]>;
  run(...params: any[]): Promise<RunResult>;
}
export interface Db {
  prepare(sql: string): Stmt;
  exec(sql: string): Promise<void>;
}

const DATABASE_URL = process.env.DATABASE_URL || '';
export const isPostgres = Boolean(DATABASE_URL);
const DB_PATH = process.env.DATABASE_PATH || join(process.cwd(), 'data', 'centrico.db');

// int8 → number (COUNT(*)/SUM() would otherwise come back as string)
pgTypes.setTypeParser(20, (v: string) => parseInt(v, 10));
pgTypes.setTypeParser(1700, (v: string) => parseFloat(v)); // numeric

const NO_ID_TABLES = new Set(['settings', 'unit_amenities', 'admin_sessions', 'crm_profiles']);

function translateForPg(sql: string): string {
  let out = sql.replace(
    /datetime\('now'(?:\s*,\s*'([+-]\d+)\s+days?')?\)/g,
    (_m, days?: string) => {
      const base = days
        ? `(now() AT TIME ZONE 'utc' ${days.startsWith('-') ? '-' : '+'} interval '${Math.abs(parseInt(days, 10))} days')`
        : `(now() AT TIME ZONE 'utc')`;
      return `to_char(${base}, 'YYYY-MM-DD HH24:MI:SS')`;
    });
  out = out.replace(
    /date\(\?,\s*'([+-]\d+)\s+(month|day|year)s?'\)/g,
    (_m, n: string, unit: string) =>
      `to_char((?::date ${n.startsWith('-') ? '-' : '+'} interval '${Math.abs(parseInt(n, 10))} ${unit}s'), 'YYYY-MM-DD')`);
  const orIgnore = /^\s*INSERT\s+OR\s+IGNORE\s+INTO/i.test(out);
  if (orIgnore) out = out.replace(/INSERT\s+OR\s+IGNORE\s+INTO/i, 'INSERT INTO');
  let i = 0;
  out = out.replace(/\?/g, () => `$${++i}`);
  if (orIgnore && !/ON\s+CONFLICT/i.test(out)) {
    out = out.includes('/*__onconflict__*/')
      ? out.replace('/*__onconflict__*/', 'ON CONFLICT DO NOTHING')
      : out + ' ON CONFLICT DO NOTHING';
  }
  return out;
}

function insertTable(sql: string): string | null {
  const m = sql.match(/^\s*INSERT\s+(?:OR\s+IGNORE\s+)?INTO\s+(\w+)/i);
  return m ? m[1].toLowerCase() : null;
}

// ---------------------------------------------------------------------------
// Phase 2 schema migration. Fresh databases get the full shape from
// db/schema.sql / db/schema.postgres.sql; existing databases are upgraded
// in place (guarded, idempotent). SQLite needs table rebuilds to widen
// CHECK constraints; Postgres gets additive ADD COLUMN IF NOT EXISTS.
// ---------------------------------------------------------------------------
export const RESERVATIONS_DDL = `CREATE TABLE reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  unit_id INTEGER NOT NULL REFERENCES accommodation_units(id),
  guest_id INTEGER NOT NULL REFERENCES guests(id),
  check_in TEXT NOT NULL,
  check_out TEXT NOT NULL,
  adults INTEGER NOT NULL DEFAULT 1 CHECK (adults >= 1),
  children INTEGER NOT NULL DEFAULT 0 CHECK (children >= 0),
  nights INTEGER NOT NULL CHECK (nights >= 1),
  total_mad INTEGER,
  status TEXT NOT NULL DEFAULT 'PENDING_ADMIN_CONFIRMATION'
    CHECK (status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','CONFIRMED','REJECTED','CANCELLED',
                      'CHECKED_IN','CHECKED_OUT','COMPLETED','EXPIRED')),
  source TEXT NOT NULL DEFAULT 'website'
    CHECK (source IN ('website','whatsapp','walk_in','booking_com','airbnb','other')),
  special_requests TEXT NOT NULL DEFAULT '',
  internal_notes TEXT NOT NULL DEFAULT '',
  payment_status TEXT NOT NULL DEFAULT 'unpaid'
    CHECK (payment_status IN ('unpaid','partially_paid','paid_at_arrival','refunded')),
  hold_expires_at TEXT,
  checked_in_at TEXT,
  checked_out_at TEXT,
  completed_at TEXT,
  cancelled_at TEXT,
  attribution_channel TEXT NOT NULL DEFAULT 'unknown',
  attribution_source TEXT,
  attribution_medium TEXT,
  attribution_campaign TEXT,
  attribution_landing_path TEXT,
  attribution_referrer_host TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (check_out > check_in)
)`;

export const PAYMENTS_DDL = `CREATE TABLE payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id INTEGER NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  amount_mad INTEGER NOT NULL,
  kind TEXT NOT NULL DEFAULT 'due' CHECK (kind IN ('due','payment','refund')),
  method TEXT NOT NULL DEFAULT 'cash_at_arrival'
    CHECK (method IN ('cash','card','transfer','other',
                      'cash_at_arrival','card_at_arrival','bank_transfer','online_future')),
  status TEXT NOT NULL DEFAULT 'due_at_arrival'
    CHECK (status IN ('due_at_arrival','paid','partially_paid','refunded','waived')),
  recorded_by TEXT,
  note TEXT NOT NULL DEFAULT '',
  payment_date TEXT,
  paid_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`;

export const NOTIFICATIONS_DDL = `CREATE TABLE notification_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id INTEGER REFERENCES reservations(id) ON DELETE SET NULL,
  channel TEXT NOT NULL CHECK (channel IN ('email','whatsapp','admin_dashboard')),
  event TEXT NOT NULL DEFAULT 'info',
  recipient TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'logged_only'
    CHECK (status IN ('logged_only','queued','sent','failed')),
  detail TEXT NOT NULL DEFAULT '',
  dedupe_key TEXT,
  read_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`;

// Additive Phase 2 columns: [table, column, DDL]
const PHASE2_COLUMNS: [string, string, string][] = [
  ['accommodation_units', 'ical_booking_url', 'TEXT'],
  ['accommodation_units', 'ical_airbnb_url', 'TEXT'],
  // Listings-audit 2026-12-11 columns (admin-only notes + public rating
  // snapshots + external listing IDs for later iCal mapping).
  ['accommodation_units', 'audit_note', 'TEXT'],
  ['accommodation_units', 'booking_rating', 'REAL'],
  ['accommodation_units', 'booking_reviews', 'INTEGER'],
  ['accommodation_units', 'airbnb_rating', 'REAL'],
  ['accommodation_units', 'airbnb_reviews', 'INTEGER'],
  ['accommodation_units', 'airbnb_listing_id', 'TEXT'],
  ['accommodation_units', 'booking_ref', 'TEXT'],
  ['accommodation_units', 'ratings_checked_at', 'TEXT'],
  ['accommodation_units', 'floor', 'INTEGER'],
  ['accommodation_units', 'has_terrace', "INTEGER NOT NULL DEFAULT 0"],
  ['unit_photos', 'data_base64', 'TEXT'],
  ['unit_photos', 'mime_type', 'TEXT'],
  ['unit_photos', 'size_bytes', 'INTEGER'],
  ['reservations', 'internal_notes', "TEXT NOT NULL DEFAULT ''"],
  ['reservations', 'payment_status', "TEXT NOT NULL DEFAULT 'unpaid'"],
  ['reservations', 'hold_expires_at', 'TEXT'],
  // Consent proof (second audit D2): when + which policy version.
  ['reservations', 'consent_at', 'TEXT'],
  ['reservations', 'consent_version', 'TEXT'],
  ['reservations', 'checked_in_at', 'TEXT'],
  ['reservations', 'checked_out_at', 'TEXT'],
  ['reservations', 'completed_at', 'TEXT'],
  ['reservations', 'cancelled_at', 'TEXT'],
  // SEO addendum first-touch attribution (coarse channel + sanitized
  // UTM labels + landing path + referrer host; no PII).
  ['reservations', 'attribution_channel', "TEXT NOT NULL DEFAULT 'unknown'"],
  ['reservations', 'attribution_source', 'TEXT'],
  ['reservations', 'attribution_medium', 'TEXT'],
  ['reservations', 'attribution_campaign', 'TEXT'],
  ['reservations', 'attribution_landing_path', 'TEXT'],
  ['reservations', 'attribution_referrer_host', 'TEXT'],
  ['payments', 'kind', "TEXT NOT NULL DEFAULT 'due'"],
  ['payments', 'note', "TEXT NOT NULL DEFAULT ''"],
  ['payments', 'payment_date', 'TEXT'],
  ['notification_logs', 'event', "TEXT NOT NULL DEFAULT 'info'"],
  ['notification_logs', 'detail', "TEXT NOT NULL DEFAULT ''"],
  // dedupe_key/read_at: the Wave 1 bug — a partially-migrated DB had `event`
  // (so the rebuild was skipped) but no dedupe_key, and index creation on it
  // crashed first boot. Guarded ALTERs below run before any index is created.
  ['notification_logs', 'dedupe_key', 'TEXT'],
  ['notification_logs', 'read_at', 'TEXT'],
];

const INDEX_DDL = `
CREATE INDEX IF NOT EXISTS idx_res_unit_dates ON reservations(unit_id, check_in, check_out);
CREATE INDEX IF NOT EXISTS idx_res_status ON reservations(status);
CREATE UNIQUE INDEX IF NOT EXISTS idx_notif_dedupe
  ON notification_logs(dedupe_key) WHERE dedupe_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_notif_unread
  ON notification_logs(channel, read_at, created_at);
CREATE INDEX IF NOT EXISTS idx_payments_res ON payments(reservation_id, kind);`;

const PAYMENT_STATUS_BACKFILL = `UPDATE reservations SET payment_status = CASE
  WHEN COALESCE((SELECT SUM(amount_mad) FROM payments
                 WHERE reservation_id = reservations.id AND kind IN ('payment','refund')),0) <= 0
       AND EXISTS (SELECT 1 FROM payments WHERE reservation_id = reservations.id AND kind='refund')
    THEN 'refunded'
  WHEN total_mad IS NOT NULL AND total_mad > 0 AND
       COALESCE((SELECT SUM(amount_mad) FROM payments
                 WHERE reservation_id = reservations.id AND kind IN ('payment','refund')),0) >= total_mad
    THEN 'paid_at_arrival'
  WHEN COALESCE((SELECT SUM(amount_mad) FROM payments
                 WHERE reservation_id = reservations.id AND kind IN ('payment','refund')),0) > 0
    THEN 'partially_paid'
  ELSE 'unpaid' END
  WHERE payment_status = 'unpaid'`;

function sqliteColumns(db: DatabaseSync, table: string): string[] {
  return (db.prepare(`PRAGMA table_info(${table})`).all() as any[]).map((r) => r.name);
}
function sqliteTableSql(db: DatabaseSync, table: string): string {
  const row = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name=?")
    .get(table) as { sql: string } | undefined;
  return row?.sql ?? '';
}

/** Rebuild a SQLite table with a new definition, copying shared columns. */
function sqliteRebuild(db: DatabaseSync, table: string, createSql: string) {
  const oldCols = sqliteColumns(db, table);
  db.exec('PRAGMA foreign_keys = OFF');
  try {
    db.exec('BEGIN IMMEDIATE');
    db.exec(createSql.replace(`CREATE TABLE ${table} (`, `CREATE TABLE ${table}_phase2_new (`));
    const newCols = sqliteColumns(db, `${table}_phase2_new`);
    const common = oldCols.filter((c) => newCols.includes(c));
    db.exec(`INSERT INTO ${table}_phase2_new (${common.join(',')}) SELECT ${common.join(',')} FROM ${table}`);
    db.exec(`DROP TABLE ${table}`);
    db.exec(`ALTER TABLE ${table}_phase2_new RENAME TO ${table}`);
    const bad = db.prepare('PRAGMA foreign_key_check').all() as any[];
    if (bad.length) throw new Error(`foreign_key_check failed rebuilding ${table}`);
    db.exec('COMMIT');
  } catch (e) {
    try { db.exec('ROLLBACK'); } catch { /* already rolled back */ }
    throw e;
  } finally {
    db.exec('PRAGMA foreign_keys = ON');
  }
}

// Vision 5.0 additive tables (CRM profiles + internal analytics events).
// CREATE TABLE IF NOT EXISTS only — safe on every boot, both backends.
const VISION5_TABLES = (idDdl: string, nowDdl: string) => `
CREATE TABLE IF NOT EXISTS crm_profiles (
  phone_norm TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL DEFAULT '',
  preferences TEXT NOT NULL DEFAULT '',
  internal_notes TEXT NOT NULL DEFAULT '',
  tags TEXT NOT NULL DEFAULT '',
  follow_up_at TEXT,
  follow_up_note TEXT NOT NULL DEFAULT '',
  updated_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT ${nowDdl},
  updated_at TEXT NOT NULL DEFAULT ${nowDdl}
);
CREATE TABLE IF NOT EXISTS analytics_events (
  id ${idDdl},
  event TEXT NOT NULL,
  unit_slug TEXT NOT NULL DEFAULT '',
  lang TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  channel TEXT NOT NULL DEFAULT 'unknown',
  source TEXT,
  medium TEXT,
  campaign TEXT,
  landing_path TEXT,
  referrer_host TEXT,
  created_at TEXT NOT NULL DEFAULT ${nowDdl}
);
CREATE INDEX IF NOT EXISTS idx_events_event_date ON analytics_events(event, created_at);`;
// NOTE: idx_events_channel_date is created separately AFTER the SEO
// attribution columns are added — putting it here breaks migration on
// a pre-existing analytics_events table without the channel column.

// SEO addendum attribution columns for pre-existing analytics_events
// (applied after VISION5_TABLES so a fresh DB never ALTERs a missing table).
const SEO_EVENT_COLUMNS: [string, string][] = [
  ['location', "TEXT NOT NULL DEFAULT ''"],
  ['channel', "TEXT NOT NULL DEFAULT 'unknown'"],
  ['source', 'TEXT'],
  ['medium', 'TEXT'],
  ['campaign', 'TEXT'],
  ['landing_path', 'TEXT'],
  ['referrer_host', 'TEXT'],
];

const migratedHandles = new WeakSet<object>();

/** Synchronous SQLite migration (also used directly by the legacy-DB test). */
export function migrateSqlite(db: DatabaseSync): void {
  if (migratedHandles.has(db)) return;
  // Widen CHECK constraints via rebuild when the old shape is detected.
  if (sqliteTableSql(db, 'reservations') &&
      !sqliteTableSql(db, 'reservations').includes('CHECKED_IN')) {
    sqliteRebuild(db, 'reservations', RESERVATIONS_DDL);
  }
  if (sqliteColumns(db, 'payments').length && !sqliteColumns(db, 'payments').includes('kind')) {
    sqliteRebuild(db, 'payments', PAYMENTS_DDL);
    db.exec(`UPDATE payments SET kind = CASE WHEN status='paid' THEN 'payment'
             WHEN status='refunded' THEN 'refund' ELSE 'due' END,
             payment_date = COALESCE(payment_date, substr(paid_at,1,10), substr(created_at,1,10))`);
  }
  if (sqliteColumns(db, 'notification_logs').length &&
      !sqliteColumns(db, 'notification_logs').includes('event')) {
    sqliteRebuild(db, 'notification_logs', NOTIFICATIONS_DDL);
  }
  // Guarded additive columns (covers partially-migrated DBs, e.g. a
  // notification_logs with `event` but without dedupe_key/read_at).
  for (const [table, col, ddl] of PHASE2_COLUMNS) {
    const cols = sqliteColumns(db, table);
    if (cols.length && !cols.includes(col))
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${ddl}`);
  }
  db.exec(VISION5_TABLES('INTEGER PRIMARY KEY AUTOINCREMENT', "(datetime('now'))"));
  for (const [col, ddl] of SEO_EVENT_COLUMNS) {
    const cols = sqliteColumns(db, 'analytics_events');
    if (cols.length && !cols.includes(col))
      db.exec(`ALTER TABLE analytics_events ADD COLUMN ${col} ${ddl}`);
  }
  db.exec('CREATE INDEX IF NOT EXISTS idx_events_channel_date ON analytics_events(channel, created_at)');
  // Indexes only after every column they reference exists.
  db.exec(INDEX_DDL);
  db.exec(PAYMENT_STATUS_BACKFILL);
  migratedHandles.add(db);
}

async function migratePostgres(client: PoolClient): Promise<void> {
  for (const [table, col, ddl] of PHASE2_COLUMNS) {
    await client.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${col} ${ddl}`);
  }
  await client.query(VISION5_TABLES(
    'INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY',
    "to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS')"));
  for (const [col, ddl] of SEO_EVENT_COLUMNS) {
    await client.query(`ALTER TABLE analytics_events ADD COLUMN IF NOT EXISTS ${col} ${ddl}`);
  }
  await client.query('CREATE INDEX IF NOT EXISTS idx_events_channel_date ON analytics_events(channel, created_at)');
  await client.query(INDEX_DDL);
  await client.query(PAYMENT_STATUS_BACKFILL);
}

/**
 * Ensure the Phase 2 schema. On the app database this already ran at DB
 * open, so it is a no-op await; passing a raw node:sqlite handle (tests)
 * migrates that handle synchronously.
 */
export async function ensurePhase2Schema(db?: Db | DatabaseSync): Promise<void> {
  if (db && db instanceof DatabaseSync) { migrateSqlite(db); return; }
  await ready();
}

// ---------------------------------------------------------------------------
// Backends
// ---------------------------------------------------------------------------
let sqlite: DatabaseSync | null = null;
let pool: Pool | null = null;
let readyPromise: Promise<void> | null = null;

// SQLite: one connection, so serialize operations; a transaction holds the
// queue while its inner (async) statements bypass it via AsyncLocalStorage.
const txContext = new AsyncLocalStorage<{ inTx: true }>();
let sqliteQueue: Promise<unknown> = Promise.resolve();
function serializeSqlite<T>(fn: () => T | Promise<T>): Promise<T> {
  if (txContext.getStore()?.inTx) return Promise.resolve().then(fn);
  const run = sqliteQueue.then(fn, fn);
  sqliteQueue = run.then(() => undefined, () => undefined);
  return run;
}

function openSqlite(): DatabaseSync {
  if (sqlite) return sqlite;
  mkdirSync(dirname(DB_PATH), { recursive: true });
  sqlite = new DatabaseSync(DB_PATH);
  sqlite.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const schemaPath = join(process.cwd(), 'db', 'schema.sql');
  if (existsSync(schemaPath)) {
    // CREATE TABLE IF NOT EXISTS only: index creation is deferred to the
    // migration, which first adds any missing columns to existing tables
    // (creating idx_notif_dedupe before dedupe_key exists crashed boot).
    const ddl = readFileSync(schemaPath, 'utf8')
      .replace(/CREATE\s+(UNIQUE\s+)?INDEX[^;]*;/gi, '');
    sqlite.exec(ddl);
  }
  migrateSqlite(sqlite);
  return sqlite;
}

function openPool(): Pool {
  if (pool) return pool;
  const url = new URL(DATABASE_URL);
  // External hosts (Render external / Neon / Supabase) require SSL; the
  // Render internal hostname has no dot and must not use SSL.
  const needsSsl = process.env.DATABASE_SSL === '1' ? true
    : process.env.DATABASE_SSL === '0' ? false
    : url.hostname.includes('.') && url.hostname !== 'localhost';
  url.searchParams.delete('sslmode');
  pool = new Pool({
    connectionString: url.toString(),
    max: 10,
    idleTimeoutMillis: 60_000,
    connectionTimeoutMillis: 15_000,
    ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
  });
  pool.on('error', (e) => console.error('pg pool error:', e.message));
  return pool;
}

/** Schema + migration, exactly once, before the first query is served. */
function ready(): Promise<void> {
  if (!readyPromise) {
    readyPromise = (async () => {
      if (!isPostgres) { openSqlite(); return; }
      const client = await openPool().connect();
      try {
        // Serialize concurrent first-boots (multiple instances) on schema DDL.
        await client.query('SELECT pg_advisory_lock($1)', [727_272]);
        try {
          const schemaPath = join(process.cwd(), 'db', 'schema.postgres.sql');
          await client.query(readFileSync(schemaPath, 'utf8'));
          await migratePostgres(client);
        } finally {
          await client.query('SELECT pg_advisory_unlock($1)', [727_272]);
        }
      } finally {
        client.release();
      }
    })();
    // A failed init (e.g. DB briefly unreachable) must not poison the process.
    readyPromise.catch(() => { readyPromise = null; });
  }
  return readyPromise;
}

function sqliteFacade(): Db {
  const clean = (sql: string) => sql.replace(/\s+FOR\s+UPDATE\b/gi, '');
  return {
    prepare(sql: string): Stmt {
      const s = clean(sql);
      return {
        get: (...p: any[]) => serializeSqlite(() => openSqlite().prepare(s).get(...p)),
        all: (...p: any[]) => serializeSqlite(() => openSqlite().prepare(s).all(...p) as any[]),
        run: (...p: any[]) => serializeSqlite(() => {
          const r = openSqlite().prepare(s).run(...p);
          return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) };
        }),
      };
    },
    exec: (sql: string) => serializeSqlite(() => { openSqlite().exec(clean(sql)); }),
  };
}

function pgFacade(runner: Pool | PoolClient): Db {
  const query = async (sql: string, params: any[]) => {
    await ready();
    return runner.query(translateForPg(sql), params);
  };
  return {
    prepare(sql: string): Stmt {
      return {
        get: async (...p: any[]) => (await query(sql, p)).rows[0],
        all: async (...p: any[]) => (await query(sql, p)).rows,
        run: async (...p: any[]) => {
          let s = sql;
          const table = insertTable(s);
          if (table && !NO_ID_TABLES.has(table) && !/RETURNING/i.test(s)) {
            // ON CONFLICT DO NOTHING (from OR IGNORE) must precede RETURNING;
            // translateForPg appends it at the end, so mark the spot first.
            s = /INSERT\s+OR\s+IGNORE/i.test(s)
              ? s + ' /*__onconflict__*/ RETURNING id'
              : s + ' RETURNING id';
          }
          const translated = translateForPg(s);
          await ready();
          const r = await runner.query(translated, p);
          return {
            changes: r.rowCount ?? 0,
            lastInsertRowid: r.rows[0]?.id != null ? Number(r.rows[0].id) : 0,
          };
        },
      };
    },
    exec: async (sql: string) => {
      await ready();
      await runner.query(translateForPg(sql));
    },
  };
}

let facade: Db | null = null;
export function getDb(): Db {
  if (!facade) facade = isPostgres ? pgFacade(openPool()) : sqliteFacade();
  // Kick off schema+migration at first open so boot (instrumentation/seed)
  // surfaces DB problems immediately instead of on the first user request.
  void ready().catch((e) => console.error('DB init failed:', e));
  return facade;
}

/**
 * Transaction. SQLite: BEGIN IMMEDIATE + serialized queue (writers cannot
 * interleave). Postgres: dedicated pool client; callers lock the rows they
 * check-then-write with SELECT … FOR UPDATE, or pass lockKey for an
 * advisory transaction lock (e.g. first-admin setup on an empty table).
 * Nested calls join the outer transaction (inner statements must use the
 * db handle passed to fn, or getDb() on SQLite where the queue is bypassed).
 */
export async function tx<T>(
  fn: (db: Db) => Promise<T>,
  opts: { lockKey?: number } = {},
): Promise<T> {
  if (txContext.getStore()?.inTx) return fn(getDb());
  await ready();
  if (!isPostgres) {
    return serializeSqlite(async () => {
      const raw = openSqlite();
      raw.exec('BEGIN IMMEDIATE');
      try {
        const out = await txContext.run({ inTx: true }, () => fn(sqliteFacade()));
        raw.exec('COMMIT');
        return out;
      } catch (e) {
        try { raw.exec('ROLLBACK'); } catch { /* already rolled back */ }
        throw e;
      }
    });
  }
  const client = await openPool().connect();
  try {
    await client.query('BEGIN');
    if (opts.lockKey != null)
      await client.query('SELECT pg_advisory_xact_lock($1)', [opts.lockKey]);
    const out = await txContext.run({ inTx: true }, () => fn(pgFacade(client)));
    await client.query('COMMIT');
    return out;
  } catch (e) {
    try { await client.query('ROLLBACK'); } catch { /* already rolled back */ }
    throw e;
  } finally {
    client.release();
  }
}

/** Close the pool / SQLite handle (tests: restart-persistence simulation). */
export async function closeDb(): Promise<void> {
  if (pool) { await pool.end(); pool = null; }
  if (sqlite) { sqlite.close(); sqlite = null; }
  facade = null;
  readyPromise = null;
}

export async function getSetting(key: string, fallback = '', db: Db = getDb()): Promise<string> {
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  return row?.value ?? fallback;
}

export async function setSetting(key: string, value: string, db: Db = getDb()): Promise<void> {
  await db
    .prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
    .run(key, value);
}

export async function audit(
  adminEmail: string, action: string, entity = '', entityId = '', detail = '',
  db: Db = getDb(),
): Promise<void> {
  await db
    .prepare('INSERT INTO admin_audit_logs(admin_email,action,entity,entity_id,detail) VALUES(?,?,?,?,?)')
    .run(adminEmail, action, entity, String(entityId), detail.slice(0, 500));
}
