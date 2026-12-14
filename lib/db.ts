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

const NO_ID_TABLES = new Set(['settings', 'unit_amenities', 'admin_sessions', 'crm_profiles', 'feature_flags']);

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
    CHECK (status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','AWAITING_PAYMENT','CONFIRMED',
                      'REJECTED','CANCELLED','CHECKED_IN','CHECKED_OUT','COMPLETED','EXPIRED','NO_SHOW')),
  source TEXT NOT NULL DEFAULT 'website'
    CHECK (source IN ('website','whatsapp','walk_in','booking_com','airbnb','other')),
  special_requests TEXT NOT NULL DEFAULT '',
  internal_notes TEXT NOT NULL DEFAULT '',
  payment_status TEXT NOT NULL DEFAULT 'unpaid'
    CHECK (payment_status IN ('unpaid','partially_paid','deposit_paid','paid_at_arrival','paid_online','refunded')),
  hold_expires_at TEXT,
  checked_in_at TEXT,
  checked_out_at TEXT,
  completed_at TEXT,
  cancelled_at TEXT,
  no_show_at TEXT,
  consent_at TEXT,
  consent_version TEXT,
  marketing_consent INTEGER NOT NULL DEFAULT 0,
  booking_mode TEXT NOT NULL DEFAULT 'request' CHECK (booking_mode IN ('request','instant')),
  quote_snapshot_json TEXT,
  promo_code TEXT,
  discount_mad INTEGER NOT NULL DEFAULT 0,
  addons_total_mad INTEGER NOT NULL DEFAULT 0,
  deposit_due_mad INTEGER,
  alternative_unit_id INTEGER REFERENCES accommodation_units(id),
  alternative_offer_note TEXT NOT NULL DEFAULT '',
  alternative_offered_at TEXT,
  alternative_offered_by TEXT,
  attribution_channel TEXT NOT NULL DEFAULT 'unknown',
  attribution_source TEXT,
  attribution_medium TEXT,
  attribution_campaign TEXT,
  attribution_landing_path TEXT,
  attribution_referrer_host TEXT,
  lang TEXT NOT NULL DEFAULT 'fr' CHECK (lang IN ('fr','ar','en','es')),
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
    CHECK (method IN ('cash','card','transfer','other','online',
                      'cash_at_arrival','card_at_arrival','bank_transfer','online_future')),
  status TEXT NOT NULL DEFAULT 'due_at_arrival'
    CHECK (status IN ('due_at_arrival','paid','partially_paid','refunded','waived','pending','failed')),
  recorded_by TEXT,
  note TEXT NOT NULL DEFAULT '',
  payment_date TEXT,
  paid_at TEXT,
  intent_id INTEGER,
  provider TEXT,
  provider_ref TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`;

export const ADMIN_USERS_DDL = `CREATE TABLE admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner','admin','staff','marketing')),
  active INTEGER NOT NULL DEFAULT 1,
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
  // Booking extranet hotel_id (management file 2026-12-13; account-level
  // mapping only — NOT an iCal URL, no session tokens stored).
  ['accommodation_units', 'booking_hotel_id', 'TEXT'],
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
CREATE INDEX IF NOT EXISTS idx_res_hold_expiry ON reservations(status, hold_expires_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_notif_dedupe
  ON notification_logs(dedupe_key) WHERE dedupe_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_notif_unread
  ON notification_logs(channel, read_at, created_at);
CREATE INDEX IF NOT EXISTS idx_payments_res ON payments(reservation_id, kind);
CREATE INDEX IF NOT EXISTS idx_intents_res ON payment_intents(reservation_id, status);
CREATE INDEX IF NOT EXISTS idx_receipts_res ON receipts(reservation_id);
CREATE INDEX IF NOT EXISTS idx_sync_jobs_status ON sync_jobs(status, next_retry_at);
CREATE INDEX IF NOT EXISTS idx_sync_alerts_open ON sync_alerts(acknowledged_at, created_at);
CREATE INDEX IF NOT EXISTS idx_automation_status ON automation_jobs(status, scheduled_for);
CREATE INDEX IF NOT EXISTS idx_campaigns_utm ON marketing_campaigns(utm_campaign);`;

// Date-range indexes for the conflict check (P0 lane 1: findConflicts used
// to load every block/external row for a unit and filter in JS). Kept out
// of INDEX_DDL because a legacy SQLite DB may not have these base-schema
// tables yet — migrateSqlite creates them only when the table exists;
// Postgres always has them (schema.postgres.sql runs first in ready()).
const CONFLICT_INDEX_DDL = `
CREATE INDEX IF NOT EXISTS idx_blocks_unit_dates ON availability_blocks(unit_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_extres_unit_dates ON external_reservations(unit_id, check_in, check_out);`;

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


// ---------------------------------------------------------------------------
// Ultimate backend (2026-12-12) additive tables. CREATE TABLE IF NOT EXISTS
// only — safe on every boot, both backends. Feature flags are seeded OFF:
// admin approval + pay on arrival remain the live default until the owner
// flips a flag (lib/flags.ts). No provider credentials are stored here.
// ---------------------------------------------------------------------------
const ULTIMATE_TABLES = (idDdl: string, nowDdl: string) => `
CREATE TABLE IF NOT EXISTS feature_flags (
  key TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL DEFAULT 0,
  updated_by TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT ${nowDdl}
);
CREATE TABLE IF NOT EXISTS promo_codes (
  id ${idDdl},
  code TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  discount_type TEXT NOT NULL DEFAULT 'percent' CHECK (discount_type IN ('percent','fixed')),
  discount_value INTEGER NOT NULL CHECK (discount_value > 0),
  min_nights INTEGER NOT NULL DEFAULT 1 CHECK (min_nights >= 1),
  max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  starts_on TEXT,
  ends_on TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT ${nowDdl},
  updated_at TEXT NOT NULL DEFAULT ${nowDdl}
);
CREATE TABLE IF NOT EXISTS addon_services (
  id ${idDdl},
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_mad INTEGER NOT NULL CHECK (price_mad >= 0),
  price_unit TEXT NOT NULL DEFAULT 'per_stay'
    CHECK (price_unit IN ('per_stay','per_night','per_guest')),
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT ${nowDdl},
  updated_at TEXT NOT NULL DEFAULT ${nowDdl}
);
CREATE TABLE IF NOT EXISTS reservation_addons (
  id ${idDdl},
  reservation_id INTEGER NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  addon_id INTEGER NOT NULL REFERENCES addon_services(id),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  unit_price_mad INTEGER NOT NULL,
  total_mad INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT ${nowDdl}
);
CREATE TABLE IF NOT EXISTS payment_intents (
  id ${idDdl},
  reservation_id INTEGER NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'mock',
  purpose TEXT NOT NULL DEFAULT 'deposit'
    CHECK (purpose IN ('deposit','full','balance','arrival')),
  amount_mad INTEGER NOT NULL CHECK (amount_mad > 0),
  currency TEXT NOT NULL DEFAULT 'MAD',
  status TEXT NOT NULL DEFAULT 'requires_payment'
    CHECK (status IN ('requires_payment','processing','succeeded','failed',
                      'cancelled','expired','refunded','partially_refunded')),
  provider_ref TEXT,
  idempotency_key TEXT UNIQUE,
  checkout_url TEXT,
  expires_at TEXT,
  created_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT ${nowDdl},
  updated_at TEXT NOT NULL DEFAULT ${nowDdl}
);
CREATE TABLE IF NOT EXISTS payment_webhook_events (
  id ${idDdl},
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL,
  event_type TEXT NOT NULL DEFAULT '',
  intent_id INTEGER REFERENCES payment_intents(id) ON DELETE SET NULL,
  payload_json TEXT NOT NULL DEFAULT '',
  signature_valid INTEGER NOT NULL DEFAULT 0,
  processed INTEGER NOT NULL DEFAULT 0,
  result TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT ${nowDdl},
  UNIQUE (provider, event_id)
);
CREATE TABLE IF NOT EXISTS receipts (
  id ${idDdl},
  reservation_id INTEGER NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  payment_id INTEGER REFERENCES payments(id) ON DELETE SET NULL,
  receipt_number TEXT NOT NULL UNIQUE,
  amount_mad INTEGER NOT NULL,
  kind TEXT NOT NULL DEFAULT 'payment' CHECK (kind IN ('payment','refund')),
  method TEXT NOT NULL DEFAULT 'cash',
  issued_to TEXT NOT NULL DEFAULT '',
  snapshot_json TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT ${nowDdl}
);
CREATE TABLE IF NOT EXISTS sync_jobs (
  id ${idDdl},
  job_type TEXT NOT NULL DEFAULT 'ical_sync',
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','running','succeeded','failed','partial')),
  trigger_source TEXT NOT NULL DEFAULT 'manual'
    CHECK (trigger_source IN ('manual','scheduled','api')),
  unit_id INTEGER REFERENCES accommodation_units(id) ON DELETE SET NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  next_retry_at TEXT,
  last_error TEXT NOT NULL DEFAULT '',
  result_json TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT '',
  started_at TEXT,
  finished_at TEXT,
  created_at TEXT NOT NULL DEFAULT ${nowDdl},
  updated_at TEXT NOT NULL DEFAULT ${nowDdl}
);
CREATE TABLE IF NOT EXISTS sync_alerts (
  id ${idDdl},
  unit_id INTEGER REFERENCES accommodation_units(id) ON DELETE SET NULL,
  channel TEXT NOT NULL DEFAULT '',
  severity TEXT NOT NULL DEFAULT 'warning' CHECK (severity IN ('info','warning','critical')),
  message TEXT NOT NULL DEFAULT '',
  acknowledged_by TEXT,
  acknowledged_at TEXT,
  created_at TEXT NOT NULL DEFAULT ${nowDdl}
);
CREATE TABLE IF NOT EXISTS automation_jobs (
  id ${idDdl},
  job_type TEXT NOT NULL,
  reservation_id INTEGER REFERENCES reservations(id) ON DELETE SET NULL,
  phone_norm TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','done','skipped','failed')),
  consent_verified INTEGER NOT NULL DEFAULT 0,
  dedupe_key TEXT UNIQUE,
  detail TEXT NOT NULL DEFAULT '',
  scheduled_for TEXT,
  created_at TEXT NOT NULL DEFAULT ${nowDdl},
  updated_at TEXT NOT NULL DEFAULT ${nowDdl}
);
CREATE TABLE IF NOT EXISTS marketing_campaigns (
  id ${idDdl},
  name TEXT NOT NULL,
  utm_source TEXT NOT NULL DEFAULT '',
  utm_medium TEXT NOT NULL DEFAULT '',
  utm_campaign TEXT NOT NULL DEFAULT '',
  landing_path TEXT NOT NULL DEFAULT '',
  starts_on TEXT,
  ends_on TEXT,
  budget_mad INTEGER,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft','active','paused','ended')),
  created_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT ${nowDdl},
  updated_at TEXT NOT NULL DEFAULT ${nowDdl}
);`;

// Additive Ultimate columns (applied after VISION5_TABLES so crm_profiles
// exists on legacy DBs). Reservations/payments CHECK widening is handled
// by table rebuild (SQLite) / constraint swap (Postgres) below.
const ULTIMATE_COLUMNS: [string, string, string][] = [
  ['reservations', 'no_show_at', 'TEXT'],
  ['reservations', 'marketing_consent', 'INTEGER NOT NULL DEFAULT 0'],
  ['reservations', 'booking_mode', "TEXT NOT NULL DEFAULT 'request'"],
  ['reservations', 'quote_snapshot_json', 'TEXT'],
  ['reservations', 'promo_code', 'TEXT'],
  ['reservations', 'discount_mad', 'INTEGER NOT NULL DEFAULT 0'],
  ['reservations', 'addons_total_mad', 'INTEGER NOT NULL DEFAULT 0'],
  ['reservations', 'deposit_due_mad', 'INTEGER'],
  ['reservations', 'alternative_unit_id', 'INTEGER'],
  ['reservations', 'alternative_offer_note', "TEXT NOT NULL DEFAULT ''"],
  ['reservations', 'alternative_offered_at', 'TEXT'],
  ['reservations', 'alternative_offered_by', 'TEXT'],
  // Guest notification language (integration 2026-12-12): additive,
  // legacy rows read as 'fr' — exactly today's French messages.
  ['reservations', 'lang', "TEXT NOT NULL DEFAULT 'fr'"],
  ['payments', 'intent_id', 'INTEGER'],
  ['payments', 'provider', 'TEXT'],
  ['payments', 'provider_ref', 'TEXT'],
  // Marketing consent is explicit opt-in only; a booking alone never sets it.
  ['crm_profiles', 'marketing_consent', 'INTEGER NOT NULL DEFAULT 0'],
  ['crm_profiles', 'marketing_consent_at', 'TEXT'],
  ['crm_profiles', 'marketing_consent_source', "TEXT NOT NULL DEFAULT ''"],
];

const FLAG_SEED_KEYS = ['instant_booking_enabled', 'online_payment_enabled', 'deposit_enabled'];

const migratedHandles = new WeakSet<object>();

/** Synchronous SQLite migration (also used directly by the legacy-DB test). */
export function migrateSqlite(db: DatabaseSync): void {
  if (migratedHandles.has(db)) return;
  // Widen CHECK constraints via rebuild when the old shape is detected.
  // Ultimate: reservations gain AWAITING_PAYMENT/NO_SHOW (+ payment_status
  // deposit_paid/paid_online); RESERVATIONS_DDL carries every column so a
  // rebuild never drops consent/attribution/ultimate data.
  if (sqliteTableSql(db, 'reservations') &&
      !sqliteTableSql(db, 'reservations').includes('AWAITING_PAYMENT')) {
    sqliteRebuild(db, 'reservations', RESERVATIONS_DDL);
  }
  if (sqliteColumns(db, 'payments').length &&
      (!sqliteColumns(db, 'payments').includes('kind') ||
       !sqliteTableSql(db, 'payments').includes("'online',"))) {
    const hadKind = sqliteColumns(db, 'payments').includes('kind');
    sqliteRebuild(db, 'payments', PAYMENTS_DDL);
    if (!hadKind)
      db.exec(`UPDATE payments SET kind = CASE WHEN status='paid' THEN 'payment'
               WHEN status='refunded' THEN 'refund' ELSE 'due' END,
               payment_date = COALESCE(payment_date, substr(paid_at,1,10), substr(created_at,1,10))`);
  }
  // Roles v2: widen admin_users.role CHECK to include 'marketing'.
  if (sqliteTableSql(db, 'admin_users') &&
      !sqliteTableSql(db, 'admin_users').includes('marketing')) {
    sqliteRebuild(db, 'admin_users', ADMIN_USERS_DDL);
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
  db.exec(ULTIMATE_TABLES('INTEGER PRIMARY KEY AUTOINCREMENT', "(datetime('now'))"));
  for (const [table, col, ddl] of ULTIMATE_COLUMNS) {
    const cols = sqliteColumns(db, table);
    if (cols.length && !cols.includes(col))
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${ddl}`);
  }
  // Feature flags ship OFF (admin approval + pay on arrival stay default).
  for (const key of FLAG_SEED_KEYS)
    db.prepare('INSERT OR IGNORE INTO feature_flags(key, enabled) VALUES(?, 0)').run(key);
  db.exec('CREATE INDEX IF NOT EXISTS idx_events_channel_date ON analytics_events(channel, created_at)');
  // Indexes only after every column/table they reference exists.
  db.exec(INDEX_DDL);
  for (const table of ['availability_blocks', 'external_reservations']) {
    if (sqliteTableSql(db, table))
      db.exec(CONFLICT_INDEX_DDL.split(';')
        .filter((s) => s.includes(`ON ${table}(`)).join(';'));
  }
  db.exec(PAYMENT_STATUS_BACKFILL);
  migratedHandles.add(db);
}

/** Postgres CHECK-constraint widening: drop any check constraint on the
 *  table whose definition mentions `marker` but not `mustInclude`, then add
 *  the Ultimate constraint. Idempotent; fresh DBs already carry the new
 *  shape from db/schema.postgres.sql and are left untouched. */
async function pgWidenCheck(
  client: PoolClient, table: string, marker: string, mustInclude: string,
  constraintName: string, checkSql: string,
): Promise<void> {
  const rows = (await client.query(
    `SELECT conname, pg_get_constraintdef(oid) AS def FROM pg_constraint
     WHERE conrelid = $1::regclass AND contype = 'c'`, [table])).rows as any[];
  const stale = rows.filter((r) =>
    String(r.def).includes(marker) && !String(r.def).includes(mustInclude));
  if (!stale.length) return;
  for (const r of stale)
    await client.query(`ALTER TABLE ${table} DROP CONSTRAINT "${String(r.conname).replace(/"/g, '')}"`);
  await client.query(
    `ALTER TABLE ${table} ADD CONSTRAINT ${constraintName} CHECK (${checkSql})`);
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
  await client.query(ULTIMATE_TABLES(
    'INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY',
    "to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS')"));
  for (const [table, col, ddl] of ULTIMATE_COLUMNS) {
    await client.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${col} ${ddl}`);
  }
  // Ultimate CHECK widening (existing production DBs).
  await pgWidenCheck(client, 'reservations', 'PENDING_ADMIN_CONFIRMATION', 'AWAITING_PAYMENT',
    'reservations_status_ultimate_check',
    `status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','AWAITING_PAYMENT','CONFIRMED',
                'REJECTED','CANCELLED','CHECKED_IN','CHECKED_OUT','COMPLETED','EXPIRED','NO_SHOW')`);
  await pgWidenCheck(client, 'reservations', 'paid_at_arrival', 'paid_online',
    'reservations_payment_status_ultimate_check',
    `payment_status IN ('unpaid','partially_paid','deposit_paid','paid_at_arrival','paid_online','refunded')`);
  await pgWidenCheck(client, 'payments', 'online_future', "'online'",
    'payments_method_ultimate_check',
    `method IN ('cash','card','transfer','other','online',
                'cash_at_arrival','card_at_arrival','bank_transfer','online_future')`);
  await pgWidenCheck(client, 'payments', 'due_at_arrival', "'pending'",
    'payments_status_ultimate_check',
    `status IN ('due_at_arrival','paid','partially_paid','refunded','waived','pending','failed')`);
  await pgWidenCheck(client, 'admin_users', "'staff'", 'marketing',
    'admin_users_role_ultimate_check',
    `role IN ('owner','admin','staff','marketing')`);
  for (const key of FLAG_SEED_KEYS)
    await client.query(
      'INSERT INTO feature_flags(key, enabled) VALUES($1, 0) ON CONFLICT(key) DO NOTHING', [key]);
  await client.query('CREATE INDEX IF NOT EXISTS idx_events_channel_date ON analytics_events(channel, created_at)');
  await client.query(INDEX_DDL);
  await client.query(CONFLICT_INDEX_DDL);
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
  // WAL: readers never block the writer. synchronous=NORMAL is the
  // WAL-recommended setting (fsync at checkpoint, not per commit): a
  // process crash loses nothing, an OS/power crash may lose the last
  // transaction(s) — acceptable here because SQLite is the local/dev
  // backend and staging/production run Postgres; per-commit FULL fsync
  // on a throttled free-tier disk was a booking-latency contributor.
  // busy_timeout is deliberately SHORT: node:sqlite is synchronous, so
  // waiting on a lock blocks the whole event loop. 250 ms absorbs brief
  // contention (backup/seed/second process); longer contention is
  // handled by the async bounded retry in tx() below, which keeps the
  // server responsive and ends in a clean error, never a hang.
  sqlite.exec(`PRAGMA journal_mode = WAL;
               PRAGMA synchronous = NORMAL;
               PRAGMA busy_timeout = 250;
               PRAGMA foreign_keys = ON;`);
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

export interface PgSslDecision {
  ssl: false | { rejectUnauthorized: boolean; ca?: string };
  warning?: string;
}

/**
 * Postgres TLS policy (P0 lane 1 hardening; see DEPLOYMENT.md +
 * docs/p0-lane1-db-plan.md). Pure function of URL + env so it is unit
 * tested (tests/p0-booking.ts).
 *
 *  - Render INTERNAL hostname (no dot) / loopback: no SSL (private net),
 *    unless SSL is explicitly forced.
 *  - External hosts: SSL always, certificate VERIFICATION ON by default
 *    (rejectUnauthorized: true; system roots, or DATABASE_SSL_CA = PEM
 *    contents when the provider uses a private CA — Render external
 *    Postgres does: download its CA from the dashboard and set
 *    DATABASE_SSL_CA, or use the internal URL from a same-region service).
 *  - Encrypted-but-unverified is now an EXPLICIT opt-out only:
 *    DATABASE_SSL=insecure, or sslmode=require in DATABASE_URL (libpq
 *    parity: `require` encrypts without verifying). It logs a warning.
 *  - DATABASE_SSL=0 / sslmode=disable forces plaintext (local docker
 *    only); DATABASE_SSL=1 forces SSL *with* verification;
 *    DATABASE_SSL=verify / sslmode=verify-ca|verify-full verify
 *    (with DATABASE_SSL_CA when supplied).
 *
 * Behaviour change vs the previous default (external = unverified unless
 * a CA was set): an external DATABASE_URL whose chain Node cannot verify
 * against system roots now FAILS LOUDLY at first connect instead of
 * silently accepting any certificate. Before deploying against an
 * external URL, set DATABASE_SSL_CA (preferred) or DATABASE_SSL=insecure
 * (explicit, temporary). The current staging internal URL is unaffected.
 */
export function resolvePgSsl(
  databaseUrl: string, env: Record<string, string | undefined> = process.env,
): PgSslDecision {
  const url = new URL(databaseUrl);
  const sslmode = (url.searchParams.get('sslmode') || '').toLowerCase();
  const mode = (env.DATABASE_SSL || '').toLowerCase();
  const ca = env.DATABASE_SSL_CA || '';
  const loopback = ['localhost', '127.0.0.1', '::1'].includes(url.hostname);
  const internal = loopback || !url.hostname.includes('.');
  if (mode === '0' || sslmode === 'disable')
    return { ssl: false, ...(internal ? {} : {
      warning: 'Postgres TLS DISABLED for an external host (DATABASE_SSL=0 / sslmode=disable).' }) };
  const forced = mode === '1' || mode === 'verify' || mode === 'insecure'
    || (sslmode !== '' && sslmode !== 'disable');
  if (internal && !forced) return { ssl: false };
  const unverified = mode === 'insecure' || sslmode === 'require';
  if (unverified && !ca)
    return { ssl: { rejectUnauthorized: false },
      warning: 'Postgres TLS: encrypted, certificate NOT verified ' +
        '(explicit DATABASE_SSL=insecure / sslmode=require; set DATABASE_SSL_CA to verify).' };
  return { ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) } };
}

function openPool(): Pool {
  if (pool) return pool;
  const url = new URL(DATABASE_URL);
  const { ssl, warning } = resolvePgSsl(DATABASE_URL);
  if (warning) console.warn(warning);
  url.searchParams.delete('sslmode'); // interpreted above, not by pg
  pool = new Pool({
    connectionString: url.toString(),
    // Render free Postgres + internal networking: fresh connects are
    // intermittently very slow (observed 2026-12-14: boot connect
    // timeouts, availability alternating 6-14 s / >90 s hangs while PG
    // CPU/memory idle and credentials verified). Keep a small warm
    // pool alive instead of churning connects: fewer parallel
    // handshakes, no idle eviction (0 = clients stay pooled), TCP
    // keep-alive so dead sockets surface fast, and a connect budget
    // that tolerates slow handshakes instead of failing at 5 s and
    // re-queueing every request behind another doomed connect.
    max: 5,
    idleTimeoutMillis: 0,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10_000,
    connectionTimeoutMillis: 20_000,
    statement_timeout: 30_000,
    query_timeout: 30_000,
    ssl: ssl === false ? undefined : ssl,
  });
  pool.on('error', (e) => console.error('pg pool error:', e.message));
  return pool;
}

/** Schema + migration, exactly once, before the first query is served. */
function ready(): Promise<void> {
  if (!readyPromise) {
    readyPromise = (async () => {
      if (!isPostgres) { openSqlite(); return; }
      // Slow/flaky first connects (Render free PG internal net) must be
      // retried INSIDE this shared promise: if ready() rejects, every
      // queued query starts its own connect attempt and requests hang
      // serially behind repeated timeouts (observed >90 s).
      let client: PoolClient | null = null;
      for (let attempt = 1; ; attempt++) {
        try { client = await openPool().connect(); break; }
        catch (e) {
          if (attempt >= 3) throw e;
          await new Promise((r) => setTimeout(r, attempt * 1_000));
        }
      }
      try {
        await client.query("SET lock_timeout = '10s'");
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
  const clean = (sql: string) =>
    sql.replace(/\s+FOR\s+UPDATE(\s+OF\s+\w+)?\b/gi, '');
  // Single statements outside a transaction get the same bounded BUSY
  // retry as tx() (a BUSY statement applied nothing, so retry is safe),
  // releasing the queue between attempts so WAL readers can proceed.
  // Inside a transaction the tx()-level retry owns recovery instead.
  const withRetry = async <T>(fn: () => T): Promise<T> => {
    for (let attempt = 1; ; attempt++) {
      try { return await serializeSqlite(fn); }
      catch (e) {
        if (txContext.getStore()?.inTx || attempt >= TX_MAX_ATTEMPTS
            || !isRetryableDbError(e)) throw e;
        await sleep(txRetryDelayMs(attempt));
      }
    }
  };
  return {
    prepare(sql: string): Stmt {
      const s = clean(sql);
      return {
        get: (...p: any[]) => withRetry(() => openSqlite().prepare(s).get(...p)),
        all: (...p: any[]) => withRetry(() => openSqlite().prepare(s).all(...p) as any[]),
        run: (...p: any[]) => withRetry(() => {
          const r = openSqlite().prepare(s).run(...p);
          return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) };
        }),
      };
    },
    exec: (sql: string) => withRetry(() => { openSqlite().exec(clean(sql)); }),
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

/** Transient contention errors where re-running the whole transaction is
 *  the correct recovery: SQLite BUSY/LOCKED (another process holds the
 *  write lock — backup, seed, second instance), Postgres deadlock
 *  (40P01), serialization failure (40001) and lock-wait timeout (55P03,
 *  from the SET LOCAL lock_timeout in tx()). In every case the failed
 *  attempt was rolled back / never committed, so a retry cannot
 *  double-apply. Exported for route error mapping + tests. */
export function isRetryableDbError(e: unknown): boolean {
  const err = e as { code?: string; errcode?: number; message?: string } | null;
  if (!err) return false;
  if (err.code === '40P01' || err.code === '40001' || err.code === '55P03') return true;
  if (err.errcode === 5 || err.errcode === 6) return true; // SQLITE_BUSY / SQLITE_LOCKED
  return /database (table )?is locked/i.test(String(err.message ?? ''));
}

const TX_MAX_ATTEMPTS = 4;
const txRetryDelayMs = (attempt: number) =>
  [50, 150, 400][attempt - 1] + Math.floor(Math.random() * 50);
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Transaction. SQLite: BEGIN IMMEDIATE + serialized queue (writers cannot
 * interleave). Postgres: dedicated pool client; callers lock the rows they
 * check-then-write with SELECT … FOR UPDATE, or pass lockKey for an
 * advisory transaction lock (e.g. first-admin setup on an empty table).
 * Nested calls join the outer transaction (inner statements must use the
 * db handle passed to fn, or getDb() on SQLite where the queue is bypassed).
 *
 * Contention retry (P0 lane 1): on a retryable contention error (see
 * isRetryableDbError) the WHOLE fn is re-run, up to TX_MAX_ATTEMPTS
 * attempts with short jittered backoff, releasing the SQLite queue /
 * pool client between attempts. fn must therefore be DB-only (no email,
 * HTTP or other external side effects inside tx — queue notifications as
 * rows and flush after commit, as lib/booking.ts already does). If every
 * attempt is contended the last error propagates and routes answer a
 * clean 503 JSON instead of hanging until the connection drops.
 * Postgres lock waits are bounded (lock_timeout 5 s) for the same reason:
 * a queued FOR UPDATE must not wait past the proxy/client timeout.
 */
export async function tx<T>(
  fn: (db: Db) => Promise<T>,
  opts: { lockKey?: number } = {},
): Promise<T> {
  if (txContext.getStore()?.inTx) return fn(getDb());
  await ready();
  for (let attempt = 1; ; attempt++) {
    try {
      if (!isPostgres) {
        return await serializeSqlite(async () => {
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
        await client.query(
          `SET LOCAL lock_timeout = '5s';
           SET LOCAL statement_timeout = '10s';
           SET LOCAL idle_in_transaction_session_timeout = '15s'`);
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
    } catch (e) {
      if (attempt >= TX_MAX_ATTEMPTS || !isRetryableDbError(e)) throw e;
      await sleep(txRetryDelayMs(attempt));
    }
  }
}

/** Close the pool / SQLite handle (tests: restart-persistence simulation). */
export async function closeDb(): Promise<void> {
  if (pool) { await pool.end(); pool = null; }
  if (sqlite) { sqlite.close(); sqlite = null; }
  facade = null;
  readyPromise = null;
  settingsCache.clear();
}

// Settings are read on the booking hot path (cancellation rules, hold
// hours, SMTP config per notification — ~13 single-row SELECTs per
// booking, all serialized on SQLite / pool-queued on Postgres). Cache
// them briefly in-process: 5 s TTL, invalidated immediately by
// setSetting (the admin settings route writes through it). Reads inside
// a transaction may serve the cached snapshot but never populate the
// cache, so uncommitted values cannot leak into it. Direct SQL writes
// to the settings table (seed/boot only) become visible within the TTL.
const SETTINGS_CACHE_TTL_MS = 5_000;
const settingsCache = new Map<string, { value: string | null; expiresAt: number }>();

export async function getSetting(key: string, fallback = '', db: Db = getDb()): Promise<string> {
  const hit = settingsCache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.value ?? fallback;
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  if (!txContext.getStore()?.inTx)
    settingsCache.set(key, { value: row?.value ?? null,
      expiresAt: Date.now() + SETTINGS_CACHE_TTL_MS });
  return row?.value ?? fallback;
}

export async function setSetting(key: string, value: string, db: Db = getDb()): Promise<void> {
  settingsCache.delete(key);
  await db
    .prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
    .run(key, value);
  settingsCache.delete(key);
}

export async function audit(
  adminEmail: string, action: string, entity = '', entityId = '', detail = '',
  db: Db = getDb(),
): Promise<void> {
  await db
    .prepare('INSERT INTO admin_audit_logs(admin_email,action,entity,entity_id,detail) VALUES(?,?,?,?,?)')
    .run(adminEmail, action, entity, String(entityId), detail.slice(0, 500));
}
