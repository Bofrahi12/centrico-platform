-- CENTRICO HOSPITALITY platform schema (SQLite local; Postgres-compatible types).
-- Canonical model: prisma/schema.prisma. Dates stored as ISO text (YYYY-MM-DD for stay dates,
-- full ISO timestamps for created_at etc.). Business timezone: Africa/Casablanca.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS properties (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Tanger',
  postal_code TEXT,
  description TEXT NOT NULL DEFAULT '',
  facilities TEXT NOT NULL DEFAULT '[]',          -- JSON array of strings
  photo TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  verified INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS accommodation_units (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  property_id INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  capacity INTEGER NOT NULL DEFAULT 2 CHECK (capacity > 0),
  bedrooms INTEGER,
  beds INTEGER,
  bathrooms INTEGER,
  size_m2 INTEGER,
  base_price_mad INTEGER,                          -- NULL = no verified price («Selon les dates»)
  price_verified INTEGER NOT NULL DEFAULT 0,
  min_stay INTEGER NOT NULL DEFAULT 1 CHECK (min_stay >= 1),
  cleaning_fee_mad INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  verified INTEGER NOT NULL DEFAULT 0,             -- 0 = provisional, awaiting admin review
  ical_import_url TEXT,                            -- legacy generic iCal import URL
  ical_booking_url TEXT,                           -- Booking.com iCal export URL (admin-entered; NULL = not connected)
  ical_airbnb_url TEXT,                            -- Airbnb iCal export URL (admin-entered; NULL = not connected)
  ical_export_token TEXT NOT NULL UNIQUE,
  audit_note TEXT,                                 -- audit 2026-12-11 source/conflict notes (admin-only)
  booking_rating REAL, booking_reviews INTEGER,    -- public rating snapshot, audit 2026-12-11
  airbnb_rating REAL, airbnb_reviews INTEGER,
  airbnb_listing_id TEXT,                          -- public Airbnb listing ID (iCal mapping prep)
  booking_ref TEXT,                                -- observed partner ref (BG.*), unverified
  booking_hotel_id TEXT,                           -- Booking extranet hotel_id (management 2026-12-13), not iCal
  ratings_checked_at TEXT,
  floor INTEGER, has_terrace INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS unit_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER NOT NULL REFERENCES accommodation_units(id) ON DELETE CASCADE,
  url TEXT NOT NULL,                               -- '/media/...' or '/api/photos/<id>' for uploads
  alt TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  data_base64 TEXT,                                -- uploaded photo bytes (base64), survives with the DB
  mime_type TEXT,
  size_bytes INTEGER
);

CREATE TABLE IF NOT EXISTS amenities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS unit_amenities (
  unit_id INTEGER NOT NULL REFERENCES accommodation_units(id) ON DELETE CASCADE,
  amenity_id INTEGER NOT NULL REFERENCES amenities(id) ON DELETE CASCADE,
  PRIMARY KEY (unit_id, amenity_id)
);

CREATE TABLE IF NOT EXISTS guests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,                  -- CTR-<16 hex> (64-bit, Ultimate hardening)
  unit_id INTEGER NOT NULL REFERENCES accommodation_units(id),
  guest_id INTEGER NOT NULL REFERENCES guests(id),
  check_in TEXT NOT NULL,                          -- YYYY-MM-DD
  check_out TEXT NOT NULL,                         -- YYYY-MM-DD (exclusive)
  adults INTEGER NOT NULL DEFAULT 1 CHECK (adults >= 1),
  children INTEGER NOT NULL DEFAULT 0 CHECK (children >= 0),
  nights INTEGER NOT NULL CHECK (nights >= 1),
  total_mad INTEGER,                               -- NULL when price unverified (admin quotes)
  -- Stored statuses: legacy names kept as aliases (PENDING_ADMIN_CONFIRMATION/ADMIN_REVIEW
  -- = Pending, CONFIRMED = Approved) + Phase 2 CHECKED_IN/CHECKED_OUT/COMPLETED/EXPIRED.
  status TEXT NOT NULL DEFAULT 'PENDING_ADMIN_CONFIRMATION'
    CHECK (status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','AWAITING_PAYMENT','CONFIRMED',
                      'REJECTED','CANCELLED','CHECKED_IN','CHECKED_OUT','COMPLETED','EXPIRED','NO_SHOW')),
  source TEXT NOT NULL DEFAULT 'website'
    CHECK (source IN ('website','whatsapp','walk_in','booking_com','airbnb','other')),
  special_requests TEXT NOT NULL DEFAULT '',
  internal_notes TEXT NOT NULL DEFAULT '',         -- admin-only, NEVER exposed publicly
  payment_status TEXT NOT NULL DEFAULT 'unpaid'    -- derived from payments, stored
    CHECK (payment_status IN ('unpaid','partially_paid','deposit_paid','paid_at_arrival','paid_online','refunded')),
  hold_expires_at TEXT,                            -- optional temporary hold (pending only)
  checked_in_at TEXT,
  checked_out_at TEXT,
  completed_at TEXT,
  cancelled_at TEXT,
  no_show_at TEXT,
  consent_at TEXT,
  consent_version TEXT,
  marketing_consent INTEGER NOT NULL DEFAULT 0,    -- explicit opt-in only
  booking_mode TEXT NOT NULL DEFAULT 'request' CHECK (booking_mode IN ('request','instant')),
  quote_snapshot_json TEXT,                        -- immutable price snapshot at booking time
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
  lang TEXT NOT NULL DEFAULT 'fr' CHECK (lang IN ('fr','ar','en','es')), -- booking language, guest notifications
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (check_out > check_in)
);
CREATE INDEX IF NOT EXISTS idx_res_unit_dates ON reservations(unit_id, check_in, check_out);
CREATE INDEX IF NOT EXISTS idx_res_status ON reservations(status);
CREATE INDEX IF NOT EXISTS idx_res_hold_expiry ON reservations(status, hold_expires_at);

CREATE TABLE IF NOT EXISTS reservation_status_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id INTEGER NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  actor TEXT NOT NULL DEFAULT 'system',
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS availability_blocks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER NOT NULL REFERENCES accommodation_units(id) ON DELETE CASCADE,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,                          -- exclusive
  reason TEXT NOT NULL DEFAULT 'blocked' CHECK (reason IN ('blocked','maintenance','external','manual_emergency')),
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (end_date > start_date)
);

CREATE TABLE IF NOT EXISTS seasonal_prices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER NOT NULL REFERENCES accommodation_units(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,                          -- inclusive
  nightly_price_mad INTEGER NOT NULL CHECK (nightly_price_mad >= 0),
  weekend_price_mad INTEGER,
  min_stay INTEGER,
  discount_percent INTEGER NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 90),
  CHECK (end_date >= start_date)
);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id INTEGER NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  amount_mad INTEGER NOT NULL,                     -- refunds stored NEGATIVE
  kind TEXT NOT NULL DEFAULT 'due' CHECK (kind IN ('due','payment','refund')),
  method TEXT NOT NULL DEFAULT 'cash_at_arrival'
    CHECK (method IN ('cash','card','transfer','other','online',
                      'cash_at_arrival','card_at_arrival','bank_transfer','online_future')),
  status TEXT NOT NULL DEFAULT 'due_at_arrival'
    CHECK (status IN ('due_at_arrival','paid','partially_paid','refunded','waived','pending','failed')),
  recorded_by TEXT,
  note TEXT NOT NULL DEFAULT '',
  payment_date TEXT,                               -- YYYY-MM-DD the money moved
  paid_at TEXT,
  intent_id INTEGER,                               -- payment_intents.id for online payments
  provider TEXT,
  provider_ref TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS external_channels (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE CHECK (name IN ('booking_com','airbnb','other')),
  sync_method TEXT NOT NULL DEFAULT 'ical' CHECK (sync_method IN ('ical','channel_manager','api')),
  status TEXT NOT NULL DEFAULT 'not_configured'
);

CREATE TABLE IF NOT EXISTS external_reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER NOT NULL REFERENCES accommodation_units(id) ON DELETE CASCADE,
  channel TEXT NOT NULL,
  external_uid TEXT NOT NULL,
  check_in TEXT NOT NULL,
  check_out TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  imported_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (unit_id, channel, external_uid)
);

CREATE TABLE IF NOT EXISTS sync_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER REFERENCES accommodation_units(id) ON DELETE SET NULL,
  channel TEXT NOT NULL DEFAULT '',
  direction TEXT NOT NULL DEFAULT 'import' CHECK (direction IN ('import','export')),
  status TEXT NOT NULL CHECK (status IN ('success','failed','conflict')),
  imported_count INTEGER NOT NULL DEFAULT 0,
  message TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,                     -- bcrypt
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner','admin','staff','marketing')),
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,                             -- random token (hashed at rest)
  admin_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_email TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  entity TEXT NOT NULL DEFAULT '',
  entity_id TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS notification_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id INTEGER REFERENCES reservations(id) ON DELETE SET NULL,
  channel TEXT NOT NULL CHECK (channel IN ('email','whatsapp','admin_dashboard')),
  event TEXT NOT NULL DEFAULT 'info',
  recipient TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'logged_only'       -- logged_only != sent; queued = SMTP pending
    CHECK (status IN ('logged_only','queued','sent','failed')),
  detail TEXT NOT NULL DEFAULT '',
  dedupe_key TEXT,
  read_at TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,  -- SMTP delivery attempts (retry cap in lib/notify.ts)
  last_attempt_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_notif_dedupe
  ON notification_logs(dedupe_key) WHERE dedupe_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_notif_unread ON notification_logs(channel, read_at, created_at);
CREATE INDEX IF NOT EXISTS idx_payments_res ON payments(reservation_id, kind);
CREATE INDEX IF NOT EXISTS idx_blocks_unit_dates ON availability_blocks(unit_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_extres_unit_dates ON external_reservations(unit_id, check_in, check_out);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT ''
);

-- Vision 5.0: lightweight CRM profile keyed by digit-normalized phone.
-- Booking history itself stays in guests/reservations (source of truth);
-- this table only holds admin-curated profile data. No marketing consent
-- is implied by a booking — follow-ups are service messages only.
CREATE TABLE IF NOT EXISTS crm_profiles (
  phone_norm TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL DEFAULT '',
  preferences TEXT NOT NULL DEFAULT '',
  internal_notes TEXT NOT NULL DEFAULT '',
  tags TEXT NOT NULL DEFAULT '',
  follow_up_at TEXT,               -- YYYY-MM-DD reminder date
  follow_up_note TEXT NOT NULL DEFAULT '',
  marketing_consent INTEGER NOT NULL DEFAULT 0,  -- explicit opt-in only
  marketing_consent_at TEXT,
  marketing_consent_source TEXT NOT NULL DEFAULT '',
  updated_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Vision 5.0: internal conversion events (NO PII, no IP, no user agent).
-- Visitor analytics still require a real GA4 ID; this only counts
-- first-party funnel actions the server actually observed.
CREATE TABLE IF NOT EXISTS analytics_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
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
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_events_event_date ON analytics_events(event, created_at);
-- idx_events_channel_date is created by the boot migration AFTER the
-- attribution columns exist (a pre-existing table lacks them here).

-- Ultimate backend (2026-12-12): feature flags (seeded OFF by boot
-- migration), promo codes, add-on services, payment intents/webhooks/
-- receipts, sync jobs/alerts, automation queue, marketing campaigns.
-- Mirrors ULTIMATE_TABLES in lib/db.ts (boot migration is authoritative
-- for existing databases; this file shapes fresh installs).
CREATE TABLE IF NOT EXISTS feature_flags (
  key TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL DEFAULT 0,
  updated_by TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS promo_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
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
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS addon_services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_mad INTEGER NOT NULL CHECK (price_mad >= 0),
  price_unit TEXT NOT NULL DEFAULT 'per_stay'
    CHECK (price_unit IN ('per_stay','per_night','per_guest')),
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS reservation_addons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id INTEGER NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  addon_id INTEGER NOT NULL REFERENCES addon_services(id),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  unit_price_mad INTEGER NOT NULL,
  total_mad INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS payment_intents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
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
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS payment_webhook_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL,
  event_type TEXT NOT NULL DEFAULT '',
  intent_id INTEGER REFERENCES payment_intents(id) ON DELETE SET NULL,
  payload_json TEXT NOT NULL DEFAULT '',
  signature_valid INTEGER NOT NULL DEFAULT 0,
  processed INTEGER NOT NULL DEFAULT 0,
  result TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (provider, event_id)
);
CREATE TABLE IF NOT EXISTS receipts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id INTEGER NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  payment_id INTEGER REFERENCES payments(id) ON DELETE SET NULL,
  receipt_number TEXT NOT NULL UNIQUE,
  amount_mad INTEGER NOT NULL,
  kind TEXT NOT NULL DEFAULT 'payment' CHECK (kind IN ('payment','refund')),
  method TEXT NOT NULL DEFAULT 'cash',
  issued_to TEXT NOT NULL DEFAULT '',
  snapshot_json TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS sync_jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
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
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS sync_alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER REFERENCES accommodation_units(id) ON DELETE SET NULL,
  channel TEXT NOT NULL DEFAULT '',
  severity TEXT NOT NULL DEFAULT 'warning' CHECK (severity IN ('info','warning','critical')),
  message TEXT NOT NULL DEFAULT '',
  acknowledged_by TEXT,
  acknowledged_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS automation_jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_type TEXT NOT NULL,
  reservation_id INTEGER REFERENCES reservations(id) ON DELETE SET NULL,
  phone_norm TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','done','skipped','failed')),
  consent_verified INTEGER NOT NULL DEFAULT 0,
  dedupe_key TEXT UNIQUE,
  detail TEXT NOT NULL DEFAULT '',
  scheduled_for TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS marketing_campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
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
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
