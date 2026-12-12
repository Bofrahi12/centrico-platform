import ical from 'ical-generator';
import { getDb, tx } from './db';
import { findConflicts } from './booking';
import { ensurePhase2Schema, notify } from './notify';
import { validateIcalUrl } from './security';

// iCal synchronization (Booking.com / Airbnb calendar export URLs entered by admin).
// HONEST LIMITATIONS: iCal sync is delayed (platforms refresh every few hours),
// carries dates only — no prices, no guest details — and is NOT real-time.
// The upgrade path is an official channel manager / API integration (see docs).
// We never scrape Booking.com or Airbnb. Until an admin pastes a real export
// URL per unit/channel, Booking.com and Airbnb are NOT connected.

export interface IcalEvent { uid: string; start: string; end: string; summary: string }

export function parseIcal(text: string): IcalEvent[] {
  const events: IcalEvent[] = [];
  const unfolded = text.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  for (const block of unfolded.split('BEGIN:VEVENT').slice(1)) {
    const get = (key: string) => {
      const m = block.match(new RegExp(`^${key}[^:\\r\\n]*:([^\\r\\n]+)`, 'm'));
      return m ? m[1].trim() : '';
    };
    const toDate = (v: string) => {
      const m = v.match(/(\d{4})(\d{2})(\d{2})/);
      return m ? `${m[1]}-${m[2]}-${m[3]}` : '';
    };
    const uid = get('UID'), start = toDate(get('DTSTART')), end = toDate(get('DTEND'));
    if (uid && start && end && end > start)
      events.push({ uid, start, end, summary: get('SUMMARY') });
  }
  return events;
}

export interface UnitChannelUrl { channel: 'booking_com' | 'airbnb' | 'other'; url: string }

/** Configured import URLs for a unit: dedicated Booking/Airbnb fields first,
 *  legacy generic ical_import_url as fallback (channel inferred from host). */
export function unitChannelUrls(unit: any): UnitChannelUrl[] {
  const out: UnitChannelUrl[] = [];
  if (unit.ical_booking_url) out.push({ channel: 'booking_com', url: unit.ical_booking_url });
  if (unit.ical_airbnb_url) out.push({ channel: 'airbnb', url: unit.ical_airbnb_url });
  if (unit.ical_import_url && !out.some((c) => c.url === unit.ical_import_url)) {
    const channel = unit.ical_import_url.includes('booking') ? 'booking_com'
      : unit.ical_import_url.includes('airbnb') ? 'airbnb' : 'other';
    if (!out.some((c) => c.channel === channel)) out.push({ channel, url: unit.ical_import_url });
  }
  return out;
}

async function syncChannel(unit: any, channel: string, url: string, fetchImpl: typeof fetch) {
  const db = getDb();
  try {
    const guard = validateIcalUrl(url);   // SSRF: https public hosts only
    if (!guard.ok) throw new Error(guard.error);
    const res = await fetchImpl(guard.url, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const events = parseIcal(await res.text());
    const conflicts: string[] = [];
    await tx(async (d) => {
      // Same unit-row lock as booking creation: a sync cannot interleave
      // with a booking being created against the old external calendar.
      await d.prepare('SELECT id FROM accommodation_units WHERE id = ? FOR UPDATE').get(unit.id);
      await d.prepare('DELETE FROM external_reservations WHERE unit_id = ? AND channel = ?').run(unit.id, channel);
      const ins = d.prepare(
        'INSERT OR IGNORE INTO external_reservations(unit_id, channel, external_uid, check_in, check_out, summary) VALUES(?,?,?,?,?,?)');
      for (const e of events) {
        const clash = (await findConflicts(d, unit.id, e.start, e.end))
          .filter((c) => c.startsWith('Réservation confirmée'));
        if (clash.length) conflicts.push(`${e.start}→${e.end}: ${clash.join(', ')}`);
        await ins.run(unit.id, channel, e.uid, e.start, e.end, e.summary);
      }
      await d.prepare('INSERT INTO sync_logs(unit_id, channel, direction, status, imported_count, message) VALUES(?,?,?,?,?,?)')
        .run(unit.id, channel, 'import', conflicts.length ? 'conflict' : 'success', events.length,
          conflicts.length ? 'Conflits à traiter : ' + conflicts.join(' ; ') : 'Synchronisation OK');
    });
    return { channel, ok: true, imported: events.length, conflicts };
  } catch (e: any) {
    const message = 'Échec synchronisation : ' + (e?.message || 'erreur réseau');
    await db.prepare('INSERT INTO sync_logs(unit_id, channel, direction, status, message) VALUES(?,?,?,?,?)')
      .run(unit.id, channel, 'import', 'failed', message);
    await notify(db, { channel: 'admin_dashboard', recipient: 'admin', event: 'sync_failure',
      subject: `Échec de synchronisation — ${unit.name}`,
      body: `${channel} : ${message}. Les dates externes peuvent être périmées : vérifiez avant de confirmer.` });
    return { channel, ok: false, imported: 0, conflicts: [] as string[], error: e?.message || 'fetch_failed' };
  }
}

export async function syncUnitIcal(unitId: number, fetchImpl: typeof fetch = fetch) {
  const db = getDb();
  await ensurePhase2Schema(db);
  const unit = await db.prepare('SELECT * FROM accommodation_units WHERE id = ?').get(unitId) as any;
  if (!unit) throw new Error('unit not found');
  const channels = unitChannelUrls(unit);
  if (!channels.length) {
    await db.prepare('INSERT INTO sync_logs(unit_id, channel, direction, status, message) VALUES(?,?,?,?,?)')
      .run(unitId, '', 'import', 'failed',
        'Aucune URL iCal configurée pour cet appartement (Booking.com / Airbnb non connectés)');
    return { ok: false, imported: 0, conflicts: [] as string[], error: 'no_url', channels: [] };
  }
  const results = [];
  for (const c of channels) results.push(await syncChannel(unit, c.channel, c.url, fetchImpl));
  return {
    ok: results.every((r) => r.ok),
    imported: results.reduce((s, r) => s + r.imported, 0),
    conflicts: results.flatMap((r) => r.conflicts),
    error: results.find((r) => !r.ok)?.error,
    channels: results,
  };
}

/** External stays overlapping an Approved/Checked-in direct reservation. */
export async function syncConflicts() {
  const db = getDb();
  await ensurePhase2Schema(db);
  return await db.prepare(
    `SELECT e.id AS external_id, e.channel, e.check_in AS ext_check_in, e.check_out AS ext_check_out,
            e.summary, u.name AS unit_name, r.reference, r.check_in, r.check_out, r.status
     FROM external_reservations e
     JOIN accommodation_units u ON u.id = e.unit_id
     JOIN reservations r ON r.unit_id = e.unit_id
       AND r.status IN ('CONFIRMED','CHECKED_IN')
       AND r.check_in < e.check_out AND e.check_in < r.check_out
     ORDER BY e.check_in`).all() as any[];
}

export async function exportUnitIcal(token: string): Promise<string | null> {
  const db = getDb();
  await ensurePhase2Schema(db);
  const unit = await db.prepare('SELECT * FROM accommodation_units WHERE ical_export_token = ?').get(token) as any;
  if (!unit) return null;
  const cal = ical({ name: `CENTRICO — ${unit.name}` });
  const rows = await db.prepare(
    `SELECT reference, check_in, check_out FROM reservations
     WHERE unit_id = ? AND status IN ('CONFIRMED','CHECKED_IN')`).all(unit.id) as any[];
  for (const r of rows) cal.createEvent({
    id: r.reference + '@centrico', summary: 'Réservé (direct)',
    start: new Date(r.check_in + 'T00:00:00Z'), end: new Date(r.check_out + 'T00:00:00Z'),
    allDay: true,
  });
  const blocks = await db.prepare('SELECT id, start_date, end_date, reason FROM availability_blocks WHERE unit_id = ?')
    .all(unit.id) as any[];
  for (const b of blocks) cal.createEvent({
    id: `block-${b.id}@centrico`, summary: 'Indisponible',
    start: new Date(b.start_date + 'T00:00:00Z'), end: new Date(b.end_date + 'T00:00:00Z'),
    allDay: true,
  });
  return cal.toString();
}
