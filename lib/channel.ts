import { getDb, type Db } from './db';
import { syncUnitIcal, unitChannelUrls } from './ical';
import { ensurePhase2Schema, notify } from './notify';

// ---------------------------------------------------------------------------
// Channel sync architecture (Ultimate backend).
//
// Reality today: iCal only, URLs not yet provided by management, physical
// unit map unconfirmed (docs/CHANNEL-MANAGEMENT-2026-12-12.md). This layer
// adds the operational backbone around iCal — jobs with retries, an alert
// log with acknowledgement, mapping-completeness checks and a secret-
// protected scheduled-sync endpoint (app/api/cron/sync) — without ever
// simulating an API/channel-manager sync that does not exist. When a real
// channel manager is chosen (Beds24 cheapest true API per research doc),
// it plugs in as another job_type behind the same job/alert tables.
// ---------------------------------------------------------------------------

export interface SyncJobRow {
  id: number; job_type: string; status: string; trigger_source: string;
  unit_id: number | null; attempts: number; max_attempts: number;
  next_retry_at: string | null; last_error: string; result_json: string;
  created_by: string; started_at: string | null; finished_at: string | null;
  created_at: string; updated_at: string;
}

const RETRY_BACKOFF_MINUTES = [5, 30, 120];

/** Run one iCal sync job (all configured units, or one unit) and record
 *  it in sync_jobs. Failures schedule a retry (next_retry_at) up to
 *  max_attempts; the cron endpoint picks due retries up. Manual trigger
 *  stays available from the admin Synchronisation module. */
export async function runSyncJob(input: {
  unitId?: number; trigger: 'manual' | 'scheduled' | 'api'; actor: string;
  fetchImpl?: typeof fetch; jobId?: number;
}): Promise<{ job: SyncJobRow; results: any[] }> {
  await ensurePhase2Schema();
  const db = getDb();
  let jobId = input.jobId;
  if (!jobId) {
    const info = await db.prepare(
      `INSERT INTO sync_jobs(job_type, status, trigger_source, unit_id, created_by)
       VALUES('ical_sync','running',?,?,?)`)
      .run(input.trigger, input.unitId ?? null, input.actor);
    jobId = Number(info.lastInsertRowid);
  }
  await db.prepare(
    `UPDATE sync_jobs SET status='running', attempts=attempts+1,
       started_at=datetime('now'), updated_at=datetime('now') WHERE id=?`).run(jobId);
  const units = input.unitId
    ? [{ id: input.unitId }]
    : await db.prepare(
        `SELECT id FROM accommodation_units
         WHERE ical_import_url IS NOT NULL OR ical_booking_url IS NOT NULL
            OR ical_airbnb_url IS NOT NULL`).all() as any[];
  const results: any[] = [];
  for (const u of units) {
    try {
      results.push({ unitId: u.id, ...(await syncUnitIcal(u.id, input.fetchImpl)) });
    } catch (e: any) {
      results.push({ unitId: u.id, ok: false, imported: 0, conflicts: [],
        error: e?.message || 'sync_error' });
    }
  }
  const failed = results.filter((r) => !r.ok);
  const job = await db.prepare('SELECT * FROM sync_jobs WHERE id = ?')
    .get(jobId) as SyncJobRow;
  const status = !units.length ? 'succeeded'
    : failed.length === 0 ? 'succeeded'
    : failed.length === results.length ? 'failed' : 'partial';
  const canRetry = status !== 'succeeded' && job.attempts < job.max_attempts;
  const backoff = RETRY_BACKOFF_MINUTES[Math.min(job.attempts - 1, RETRY_BACKOFF_MINUTES.length - 1)] ?? 120;
  const nextRetryAt = canRetry
    ? new Date(Date.now() + backoff * 60_000).toISOString() : null;
  await db.prepare(
    `UPDATE sync_jobs SET status=?, next_retry_at=?, last_error=?,
       result_json=?, finished_at=datetime('now'), updated_at=datetime('now')
     WHERE id=?`)
    .run(status, nextRetryAt,
      failed.map((f) => `unit ${f.unitId}: ${f.error ?? 'failed'}`).join('; ').slice(0, 500),
      JSON.stringify(results).slice(0, 4000), jobId);
  if (status === 'failed' && !canRetry) {
    await notify(db, { channel: 'admin_dashboard', recipient: 'admin', event: 'sync_alert',
      subject: 'Synchronisation iCal en échec définitif',
      body: `Job #${jobId} : ${job.attempts} tentative(s) épuisée(s). ` +
        'Les dates externes peuvent être périmées : vérifiez avant de confirmer.' });
  }
  return {
    job: await db.prepare('SELECT * FROM sync_jobs WHERE id = ?').get(jobId) as SyncJobRow,
    results,
  };
}

/** Jobs whose retry time has come (cron endpoint executes them). */
export async function dueSyncRetries(db: Db = getDb()): Promise<SyncJobRow[]> {
  await ensurePhase2Schema(db);
  return await db.prepare(
    `SELECT * FROM sync_jobs
     WHERE status IN ('failed','partial') AND next_retry_at IS NOT NULL
       AND next_retry_at <= ? AND attempts < max_attempts
     ORDER BY next_retry_at LIMIT 20`)
    .all(new Date().toISOString()) as SyncJobRow[];
}

export interface MappingCheck {
  unitId: number; unitName: string; slug: string;
  booking: { configured: boolean; listingRef: string | null };
  airbnb: { configured: boolean; listingRef: string | null };
  exportTokenPresent: boolean;
  complete: boolean; missing: string[];
}

/** Mapping completeness: which units still lack a Booking/Airbnb iCal URL
 *  or a confirmed external listing reference. This is the checklist that
 *  must reach zero missing before any channel sync can be trusted — and
 *  before instant booking is safe on those units. */
export async function mappingCompleteness(db: Db = getDb()): Promise<{
  units: MappingCheck[]; completeUnits: number; totalUnits: number;
  anyBooking: boolean; anyAirbnb: boolean;
}> {
  await ensurePhase2Schema(db);
  const units = await db.prepare(
    `SELECT * FROM accommodation_units WHERE status = 'active' ORDER BY id`).all() as any[];
  const checks: MappingCheck[] = units.map((u) => {
    const channels = unitChannelUrls(u);
    const booking = channels.some((c) => c.channel === 'booking_com');
    const airbnb = channels.some((c) => c.channel === 'airbnb');
    const missing: string[] = [];
    if (!booking) missing.push('URL iCal Booking.com');
    if (!airbnb) missing.push('URL iCal Airbnb');
    if (!u.booking_ref) missing.push('référence listing Booking confirmée');
    if (!u.airbnb_listing_id) missing.push('ID listing Airbnb confirmé');
    return {
      unitId: u.id, unitName: u.name, slug: u.slug,
      booking: { configured: booking, listingRef: u.booking_ref ?? null },
      airbnb: { configured: airbnb, listingRef: u.airbnb_listing_id ?? null },
      exportTokenPresent: Boolean(u.ical_export_token),
      complete: missing.length === 0, missing,
    };
  });
  return {
    units: checks,
    completeUnits: checks.filter((c) => c.complete).length,
    totalUnits: checks.length,
    anyBooking: checks.some((c) => c.booking.configured),
    anyAirbnb: checks.some((c) => c.airbnb.configured),
  };
}

export async function listSyncJobs(db: Db = getDb(), limit = 50): Promise<SyncJobRow[]> {
  await ensurePhase2Schema(db);
  return await db.prepare('SELECT * FROM sync_jobs ORDER BY id DESC LIMIT ?')
    .all(limit) as SyncJobRow[];
}

export async function listSyncAlerts(db: Db = getDb(), openOnly = false) {
  await ensurePhase2Schema(db);
  return await db.prepare(
    `SELECT a.*, u.name AS unit_name FROM sync_alerts a
     LEFT JOIN accommodation_units u ON u.id = a.unit_id
     ${openOnly ? 'WHERE a.acknowledged_at IS NULL' : ''}
     ORDER BY a.id DESC LIMIT 100`).all() as any[];
}

export async function acknowledgeSyncAlert(id: number, actor: string, db: Db = getDb()) {
  await ensurePhase2Schema(db);
  const info = await db.prepare(
    `UPDATE sync_alerts SET acknowledged_by = ?, acknowledged_at = datetime('now')
     WHERE id = ? AND acknowledged_at IS NULL`).run(actor, id);
  return Number(info.changes) > 0;
}
