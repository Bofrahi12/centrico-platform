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

// ---- iCal parsing (P0 hardening, 2026-12-14) -------------------------------
// Handles the shapes Booking.com/Airbnb actually emit plus RFC 5545 edges:
// folded lines (CRLF/LF/CR + WSP), DATE and DATE-TIME values, TZID params,
// UTC ("Z") values converted to the Africa/Casablanca calendar date,
// STATUS:CANCELLED / TRANSP:TRANSPARENT (never block dates), duplicate UIDs
// (highest SEQUENCE wins, last wins on tie — a later CANCELLED copy therefore
// removes the block), missing DTEND (DURATION, else 1 night), invalid dates
// rejected, SUMMARY text unescaping, and bounded RRULE expansion
// (FREQ=DAILY/WEEKLY + INTERVAL/COUNT/UNTIL/BYDAY, EXDATE honoured, cap 366
// occurrences). Unsupported RRULEs import the base occurrence only rather
// than guessing. Recurrence overrides (RECURRENCE-ID) replace/cancel the
// matching expanded occurrence.

const DAY_MS = 86400_000;
const pad2 = (n: number) => String(n).padStart(2, '0');
function isoDate(y: number, m: number, d: number): string | null {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
    ? `${y}-${pad2(m)}-${pad2(d)}` : null;
}
const addDays = (iso: string, n: number) =>
  new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY_MS).toISOString().slice(0, 10);
const diffDays = (a: string, b: string) =>
  Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / DAY_MS);

/** Calendar date in Africa/Casablanca for a UTC instant. */
function casablancaDate(instant: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(instant);
  const get = (t: string) => parts.find((x) => x.type === t)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
/** UTC instant for a wall-clock time in an IANA zone (iterative offset fix). */
function zonedToUtc(y: number, mo: number, d: number, h: number, mi: number, sec: number, tz: string): Date | null {
  try {
    let guess = Date.UTC(y, mo - 1, d, h, mi, sec);
    for (let i = 0; i < 3; i++) {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
      }).formatToParts(new Date(guess));
      const get = (t: string) => Number(parts.find((x) => x.type === t)!.value);
      const seen = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
      const want = Date.UTC(y, mo - 1, d, h, mi, sec);
      if (seen === want) break;
      guess += want - seen;
    }
    return new Date(guess);
  } catch { return null; } // unknown TZID: caller falls back to the literal date
}

interface IcalProp { params: Record<string, string>; value: string }
function parseProps(block: string): Map<string, IcalProp[]> {
  const map = new Map<string, IcalProp[]>();
  for (const line of block.split(/\r\n|\r|\n/)) {
    const colon = line.indexOf(':');
    if (colon < 1) continue;
    const [rawName, ...rawParams] = line.slice(0, colon).split(';');
    const name = rawName.trim().toUpperCase();
    if (!/^[A-Z0-9-]+$/.test(name)) continue;
    const params: Record<string, string> = {};
    for (const rp of rawParams) {
      const eq = rp.indexOf('=');
      if (eq > 0) params[rp.slice(0, eq).trim().toUpperCase()] =
        rp.slice(eq + 1).trim().replace(/^"|"$/g, '');
    }
    const list = map.get(name) ?? [];
    list.push({ params, value: line.slice(colon + 1).trim() });
    map.set(name, list);
  }
  return map;
}

/** Local (Africa/Casablanca) calendar date for a DTSTART/DTEND/EXDATE value. */
function propDate(prop: IcalProp | undefined): string | null {
  if (!prop) return null;
  const v = prop.value.trim();
  const m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
  if (!m) return null;
  const [, Y, M, D, h, mi, sec, z] = m;
  const literal = isoDate(+Y, +M, +D);
  if (!literal) return null;
  if (h === undefined) return literal; // VALUE=DATE
  if (+h > 23 || +mi > 59 || +(sec ?? 0) > 60) return null;
  const tzid = prop.params.TZID;
  if (z) return casablancaDate(new Date(Date.UTC(+Y, +M - 1, +D, +h, +mi, +(sec ?? 0))));
  if (tzid && tzid !== 'Africa/Casablanca') {
    const instant = zonedToUtc(+Y, +M, +D, +h, +mi, +(sec ?? 0), tzid);
    if (instant) return casablancaDate(instant);
  }
  return literal; // floating or Africa/Casablanca wall time: date part is local
}

function unescapeText(v: string): string {
  return v.replace(/\\n/gi, ' ').replace(/\\,/g, ',').replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\').trim();
}

/** Expand a bounded RRULE into occurrence start dates (base date first). */
function expandRrule(base: string, rrule: string, exdates: Set<string>): string[] {
  const kv: Record<string, string> = {};
  for (const part of rrule.split(';')) {
    const eq = part.indexOf('=');
    if (eq > 0) kv[part.slice(0, eq).trim().toUpperCase()] = part.slice(eq + 1).trim().toUpperCase();
  }
  const freq = kv.FREQ;
  if (freq !== 'DAILY' && freq !== 'WEEKLY') return [base]; // unsupported: base only, never guess
  const interval = Math.max(1, Math.min(52, parseInt(kv.INTERVAL ?? '1', 10) || 1));
  const count = kv.COUNT ? Math.max(0, parseInt(kv.COUNT, 10) || 0) : Infinity;
  let until: string | null = null;
  if (kv.UNTIL) {
    const m = kv.UNTIL.match(/^(\d{4})(\d{2})(\d{2})/);
    if (m) until = isoDate(+m[1], +m[2], +m[3]);
  }
  const horizon = addDays(base, 731); // never expand beyond ~2 years
  const byday = (kv.BYDAY ?? '').split(',').filter(Boolean)
    .map((d) => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].indexOf(d.replace(/^[+-]?\d+/, '')))
    .filter((d) => d >= 0);
  const out: string[] = [];
  let generated = 0;
  const push = (date: string) => {
    generated++;
    if (date <= horizon && (!until || date <= until) && !exdates.has(date)) out.push(date);
  };
  if (freq === 'DAILY' || !byday.length) {
    const step = freq === 'DAILY' ? interval : 7 * interval;
    for (let date = base; generated < count && date <= horizon && (!until || date <= until)
      && out.length < 366; date = addDays(date, step)) push(date);
    if (!kv.COUNT && !until) return [base]; // unbounded rule: base only, do not invent a year of blocks
  } else {
    // WEEKLY + BYDAY: weeks start on the base date's week (Sunday-based).
    const baseDow = new Date(base + 'T00:00:00Z').getUTCDay();
    const firstSunday = addDays(base, -baseDow);
    outer: for (let w = 0; ; w += interval) {
      for (const dow of [...byday].sort((a, b) => a - b)) {
        const date = addDays(firstSunday, w * 7 + dow);
        if (date < base) continue;
        if (generated >= count || date > horizon || (until && date > until)) break outer;
        push(date);
        if (out.length >= 366) break outer;
      }
      if (!kv.COUNT && !until) return [base];
      if (addDays(firstSunday, w * 7) > horizon) break;
    }
  }
  return out.length ? out : [];
}

export function parseIcal(text: string): IcalEvent[] {
  // Unfold continuation lines (CRLF/LF/CR followed by space or tab).
  const unfolded = text.replace(/(?:\r\n|\r|\n)[ \t]/g, '');
  interface Raw { uid: string; start: string; end: string; summary: string;
    sequence: number; cancelled: boolean; rrule: string; exdates: Set<string>;
    recurrenceId: string | null }
  const byKey = new Map<string, Raw>();
  for (const chunk of unfolded.split('BEGIN:VEVENT').slice(1)) {
    const block = chunk.split('END:VEVENT')[0];
    // Strip nested sub-components (VALARM etc.) so their props never leak in.
    const clean = block.replace(/BEGIN:[A-Z-]+[\s\S]*?END:[A-Z-]+/g, '');
    const props = parseProps(clean);
    const first = (k: string) => props.get(k)?.[0];
    const uid = first('UID')?.value.trim() ?? '';
    const start = propDate(first('DTSTART'));
    if (!uid || !start) continue;
    let end = propDate(first('DTEND'));
    if (!end) {
      const dur = first('DURATION')?.value.match(/^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
      const days = dur
        ? (+(dur[1] ?? 0)) * 7 + (+(dur[2] ?? 0)) +
          ((+(dur[3] ?? 0)) * 3600 + (+(dur[4] ?? 0)) * 60 + (+(dur[5] ?? 0)) > 0 ? 1 : 0)
        : 1;
      end = addDays(start, Math.max(1, days));
    }
    if (end <= start) end = addDays(start, 1); // same-day timed event still blocks that night
    const exdates = new Set<string>();
    for (const ex of props.get('EXDATE') ?? [])
      for (const v of ex.value.split(',').filter(Boolean)) {
        const d = propDate({ params: ex.params, value: v });
        if (d) exdates.add(d);
      }
    const recurrenceId = propDate(first('RECURRENCE-ID'));
    const raw: Raw = {
      uid, start, end, summary: unescapeText(first('SUMMARY')?.value ?? ''),
      sequence: parseInt(first('SEQUENCE')?.value ?? '0', 10) || 0,
      cancelled: (first('STATUS')?.value ?? '').toUpperCase() === 'CANCELLED' ||
        (first('TRANSP')?.value ?? '').toUpperCase() === 'TRANSPARENT',
      rrule: first('RRULE')?.value ?? '', exdates, recurrenceId,
    };
    const key = recurrenceId ? `${uid}@${recurrenceId}` : uid;
    const prev = byKey.get(key);
    if (!prev || raw.sequence >= prev.sequence) byKey.set(key, raw);
  }
  // Recurrence overrides replace (or cancel) their expanded occurrence.
  const overridden = new Map<string, Set<string>>();
  for (const r of byKey.values()) if (r.recurrenceId) {
    const set = overridden.get(r.uid) ?? new Set<string>();
    set.add(r.recurrenceId); overridden.set(r.uid, set);
  }
  const events: IcalEvent[] = [];
  for (const r of byKey.values()) {
    if (r.cancelled) continue;
    const nights = Math.max(1, diffDays(r.start, r.end));
    if (r.rrule && !r.recurrenceId) {
      const ex = new Set([...r.exdates, ...(overridden.get(r.uid) ?? [])]);
      for (const occ of expandRrule(r.start, r.rrule, ex))
        events.push({ uid: `${r.uid}@${occ}`, start: occ, end: addDays(occ, nights), summary: r.summary });
    } else {
      events.push({ uid: r.recurrenceId ? `${r.uid}@${r.recurrenceId}` : r.uid,
        start: r.start, end: r.end, summary: r.summary });
    }
  }
  return events.sort((a, b) => a.start.localeCompare(b.start) || a.uid.localeCompare(b.uid));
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

/** SSRF-hardened iCal fetch (Ultimate): redirects are followed MANUALLY
 *  (max 3) with the SSRF guard re-applied to every hop, the body is
 *  capped at 2 MB while streaming, HTML/JSON error pages are rejected,
 *  and the payload must actually look like a calendar. The old code used
 *  default redirect-following + unbounded res.text(). */
export const ICAL_MAX_BYTES = 2 * 1024 * 1024;
export const ICAL_MAX_REDIRECTS = 3;

export async function fetchIcalSafely(
  rawUrl: string, fetchImpl: typeof fetch = fetch,
): Promise<string> {
  let current = rawUrl;
  for (let hop = 0; hop <= ICAL_MAX_REDIRECTS; hop++) {
    const guard = validateIcalUrl(current);
    if (!guard.ok) throw new Error(guard.error);
    const res = await fetchImpl(guard.url, {
      signal: AbortSignal.timeout(15000), redirect: 'manual',
    });
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const location = res.headers.get('location');
      if (!location) throw new Error(`HTTP ${res.status} sans Location`);
      if (hop === ICAL_MAX_REDIRECTS) throw new Error('Trop de redirections iCal');
      current = new URL(location, guard.url).toString();
      continue; // next hop re-validated by validateIcalUrl above
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('text/html') || contentType.includes('application/json'))
      throw new Error(`Type de contenu iCal inattendu : ${contentType}`);
    const declared = Number(res.headers.get('content-length') || 0);
    if (declared > ICAL_MAX_BYTES)
      throw new Error(`Flux iCal trop volumineux (${declared} octets, max ${ICAL_MAX_BYTES})`);
    let text: string;
    if (res.body && typeof (res.body as any).getReader === 'function') {
      const reader = (res.body as ReadableStream<Uint8Array>).getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > ICAL_MAX_BYTES) {
          await reader.cancel().catch(() => {});
          throw new Error(`Flux iCal trop volumineux (max ${ICAL_MAX_BYTES} octets)`);
        }
        chunks.push(value);
      }
      text = Buffer.concat(chunks).toString('utf8');
    } else {
      text = await res.text();
      if (Buffer.byteLength(text, 'utf8') > ICAL_MAX_BYTES)
        throw new Error(`Flux iCal trop volumineux (max ${ICAL_MAX_BYTES} octets)`);
    }
    if (!text.includes('BEGIN:VCALENDAR'))
      throw new Error('Réponse iCal invalide (BEGIN:VCALENDAR absent)');
    return text;
  }
  throw new Error('Trop de redirections iCal');
}

async function syncChannel(unit: any, channel: string, url: string, fetchImpl: typeof fetch) {
  const db = getDb();
  try {
    const events = parseIcal(await fetchIcalSafely(url, fetchImpl));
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
      if (conflicts.length)
        await d.prepare(
          `INSERT INTO sync_alerts(unit_id, channel, severity, message) VALUES(?,?,?,?)`)
          .run(unit.id, channel, 'warning',
            `${unit.name} — conflits iCal/direct : ${conflicts.join(' ; ')}`);
    });
    return { channel, ok: true, imported: events.length, conflicts };
  } catch (e: any) {
    const message = 'Échec synchronisation : ' + (e?.message || 'erreur réseau');
    await db.prepare('INSERT INTO sync_logs(unit_id, channel, direction, status, message) VALUES(?,?,?,?,?)')
      .run(unit.id, channel, 'import', 'failed', message);
    await notify(db, { channel: 'admin_dashboard', recipient: 'admin', event: 'sync_failure',
      subject: `Échec de synchronisation — ${unit.name}`,
      body: `${channel} : ${message}. Les dates externes peuvent être périmées : vérifiez avant de confirmer.` });
    try {
      await db.prepare(
        `INSERT INTO sync_alerts(unit_id, channel, severity, message) VALUES(?,?,?,?)`)
        .run(unit.id, channel, 'critical', `${unit.name} — ${message}`);
    } catch { /* sync_alerts absent mid-migration */ }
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
     WHERE unit_id = ? AND status IN ('CONFIRMED','CHECKED_IN','AWAITING_PAYMENT')`).all(unit.id) as any[];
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
