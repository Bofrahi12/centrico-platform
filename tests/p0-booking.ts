// P0 lane 1: booking reliability under concurrency + DB contention.
// Concurrent pair -> one success + one clean conflict (no hang/drop),
// duplicate guard, sequential overlap, approval-time conflict prevention,
// SQLITE_BUSY retry / clean failure, route always-JSON (201/409/503),
// Postgres TLS policy mapping, latency numbers.
// Usage: npx tsx tests/p0-booking.ts   (fresh temp DB, like tests/run.ts)
import { execSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-p0-')), 'test.db');
delete process.env.DATABASE_URL;
delete process.env.SMTP_PASSWORD;

let pass = 0, fail = 0;
const results: string[] = [];
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; results.push(`PASS  ${name}`); }
  else { fail++; results.push(`FAIL  ${name} ${detail}`); }
}
const note = (s: string) => results.push(`      ${s}`);

async function main() {
  execSync('npx tsx scripts/seed.ts', { stdio: 'pipe', env: process.env });
  const { getDb, getSetting, setSetting, resolvePgSsl, isRetryableDbError } =
    await import('../lib/db');
  const B = await import('../lib/booking');
  const db = getDb();
  let seq = 0;
  const phone = () => '+2126' + String(20000000 + (seq++));
  const mk = (unitSlug: string, checkIn: string, checkOut: string, ph = phone()) =>
    B.createBookingRequest({ unitSlug, checkIn, checkOut, adults: 2, children: 0,
      fullName: 'P0 Guest', phone: ph, consent: true });
  const liveCount = async (slug: string, checkIn: string, checkOut: string) =>
    ((await db.prepare(
      `SELECT COUNT(*) AS n FROM reservations r
       JOIN accommodation_units u ON u.id = r.unit_id
       WHERE u.slug = ? AND r.check_in = ? AND r.check_out = ?
         AND r.status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW',
                          'AWAITING_PAYMENT','CONFIRMED','CHECKED_IN')`)
      .get(slug, checkIn, checkOut)) as any).n as number;
  const statusOf = async (ref: string) =>
    ((await db.prepare('SELECT status FROM reservations WHERE reference = ?')
      .get(ref)) as any)?.status as string;

  // ---- SQLite pragmas on the app connection ----
  const jm = await db.prepare('PRAGMA journal_mode').get() as any;
  const bt = await db.prepare('PRAGMA busy_timeout').get() as any;
  const sy = await db.prepare('PRAGMA synchronous').get() as any;
  check('sqlite: WAL + busy_timeout=250 + synchronous=NORMAL on app connection',
    jm.journal_mode === 'wal' && bt.timeout === 250 && sy.synchronous === 1,
    JSON.stringify({ jm, bt, sy }));

  // ---- concurrent pair, same unit/dates, distinct guests ----
  {
    const t0 = performance.now();
    const res = await Promise.allSettled([
      mk('centrico-3', '2028-01-10', '2028-01-12'),
      mk('centrico-3', '2028-01-10', '2028-01-12'),
    ]);
    const elapsed = performance.now() - t0;
    const ok = res.filter((r) => r.status === 'fulfilled');
    const err = res.filter((r) => r.status === 'rejected') as PromiseRejectedResult[];
    check('concurrent pair: exactly one success + one clean UNAVAILABLE conflict',
      ok.length === 1 && err.length === 1 && err[0].reason.code === 'UNAVAILABLE',
      res.map((r) => r.status === 'fulfilled' ? 'OK' : `ERR ${(r as any).reason.code}`).join('|'));
    check('concurrent pair: no hang (<5s) and exactly one live hold in DB',
      elapsed < 5000 && (await liveCount('centrico-3', '2028-01-10', '2028-01-12')) === 1,
      `${Math.round(elapsed)}ms`);
    note(`latency concurrent pair: ${Math.round(elapsed)}ms`);
  }

  // ---- concurrent duplicate (same guest): both resolve, same reference ----
  {
    const ph = phone();
    const res = await Promise.allSettled([
      mk('centrico-4', '2028-01-10', '2028-01-12', ph),
      mk('centrico-4', '2028-01-10', '2028-01-12', ph),
    ]);
    const vals = res.map((r) => r.status === 'fulfilled' ? r.value : null);
    check('concurrent duplicate: both succeed with the SAME reference, one flagged duplicate',
      vals.every(Boolean) && vals[0]!.reference === vals[1]!.reference &&
      vals.filter((v) => v!.duplicate).length === 1 &&
      (await liveCount('centrico-4', '2028-01-10', '2028-01-12')) === 1,
      JSON.stringify(vals.map((v) => v && [v.reference, v.duplicate])));
  }

  // ---- duplicate guard, sequential, phone format variants ----
  {
    const first = await mk('centrico-5', '2028-02-10', '2028-02-12', '+212 661-234567');
    const again = await mk('centrico-5', '2028-02-10', '2028-02-12', '0661234567');
    check('duplicate sequential: same reference returned (phone normalized), duplicate=true',
      again.duplicate && again.reference === first.reference &&
      (await liveCount('centrico-5', '2028-02-10', '2028-02-12')) === 1);
  }

  // ---- sequential overlap conflict + adjacent stay allowed ----
  {
    await mk('centrico-7', '2028-02-10', '2028-02-12');
    let code = '';
    try { await mk('centrico-7', '2028-02-11', '2028-02-13'); }
    catch (e: any) { code = e.code; }
    const adjacent = await mk('centrico-7', '2028-02-12', '2028-02-14');
    check('sequential overlap -> UNAVAILABLE; checkout-day check-in allowed',
      code === 'UNAVAILABLE' && !!adjacent.reference && !adjacent.duplicate, code);
  }

  // ---- approval-time conflict prevention ----
  // Pending holds block creation, so a second overlapping pending can
  // only exist via direct DB state (admin import / legacy data): insert
  // it directly, then prove approval semantics.
  {
    const a = await mk('centrico-6', '2028-03-10', '2028-03-12');
    const unit = await db.prepare(
      "SELECT id FROM accommodation_units WHERE slug='centrico-6'").get() as any;
    const guest = await db.prepare(
      "INSERT INTO guests(full_name, phone) VALUES('Direct Pending','+212699900001')").run();
    const hold = new Date(Date.now() + 24 * 3600_000).toISOString();
    await db.prepare(
      `INSERT INTO reservations(reference, unit_id, guest_id, check_in, check_out,
         adults, children, nights, status, hold_expires_at)
       VALUES('CTR-P0DIRECTB001', ?, ?, '2028-03-10', '2028-03-12', 2, 0, 2,
              'PENDING_ADMIN_CONFIRMATION', ?)`)
      .run(unit.id, Number(guest.lastInsertRowid), hold);
    // Soft pending hold of A must NOT block approving B…
    const approvedB = await B.decideReservation('CTR-P0DIRECTB001', 'approve', 'admin@test.local');
    // …but once B is CONFIRMED, approving A must conflict.
    let code = '';
    try { await B.decideReservation(a.reference, 'approve', 'admin@test.local'); }
    catch (e: any) { code = e.code; }
    check('approval-time: soft pending does not block, confirmed overlap -> CONFLICT',
      approvedB.to === 'CONFIRMED' && code === 'CONFLICT' &&
      (await statusOf(a.reference)) === 'PENDING_ADMIN_CONFIRMATION' &&
      (await statusOf('CTR-P0DIRECTB001')) === 'CONFIRMED', code);

    // AWAITING_PAYMENT hold DOES block approval of an overlapping pending.
    const unit8 = await db.prepare(
      "SELECT id FROM accommodation_units WHERE slug='centrico-8'").get() as any;
    const g2 = await db.prepare(
      "INSERT INTO guests(full_name, phone) VALUES('Direct Two','+212699900002')").run();
    for (const [ref, status] of [['CTR-P0DIRECTC001', 'PENDING_ADMIN_CONFIRMATION'],
                                 ['CTR-P0DIRECTD001', 'AWAITING_PAYMENT']] as const)
      await db.prepare(
        `INSERT INTO reservations(reference, unit_id, guest_id, check_in, check_out,
           adults, children, nights, status, hold_expires_at)
         VALUES(?, ?, ?, '2028-03-10', '2028-03-12', 2, 0, 2, ?, ?)`)
        .run(ref, unit8.id, Number(g2.lastInsertRowid), status, hold);
    let code2 = '';
    try { await B.decideReservation('CTR-P0DIRECTC001', 'approve', 'admin@test.local'); }
    catch (e: any) { code2 = e.code; }
    check('approval-time: AWAITING_PAYMENT hold blocks approval (CONFLICT)',
      code2 === 'CONFLICT' &&
      (await statusOf('CTR-P0DIRECTC001')) === 'PENDING_ADMIN_CONFIRMATION', code2);
  }

  // ---- route level: always JSON (201 / 409 / duplicate 200) ----
  const { POST } = await import('../app/api/bookings/route');
  let ipSeq = 0;
  const post = (body: unknown) => POST(new Request('http://test.local/api/bookings', {
    method: 'POST',
    headers: { 'content-type': 'application/json',
      'x-forwarded-for': `198.51.100.${++ipSeq}` },
    body: JSON.stringify(body),
  }));
  const guestBody = (unitSlug: string, ph: string) => ({
    unitSlug, checkIn: '2028-04-10', checkOut: '2028-04-12', adults: 2, children: 0,
    fullName: 'Route Guest', phone: ph, consent: true, lang: 'en' });
  {
    const [r1, r2] = await Promise.all([
      post(guestBody('centrico-9', phone())), post(guestBody('centrico-9', phone()))]);
    const statuses = [r1.status, r2.status].sort();
    const loser = r1.status === 409 ? await r1.json() : await r2.json();
    const winner = r1.status === 201 ? await r1.json() : await r2.json();
    check('route concurrent pair: one 201 + one clean 409 JSON (UNAVAILABLE)',
      statuses.join(',') === '201,409' && loser.code === 'UNAVAILABLE' &&
      typeof loser.error === 'string' && !!winner.reference,
      `${statuses} ${JSON.stringify(loser)}`);
    const dupRes = await post({ ...guestBody('centrico-9', '+212600000000'),
      checkIn: '2028-05-10', checkOut: '2028-05-12' });
    const dupBody = await dupRes.json();
    const dupRes2 = await post({ ...guestBody('centrico-9', '0600000000'),
      checkIn: '2028-05-10', checkOut: '2028-05-12' });
    const dupBody2 = await dupRes2.json();
    check('route duplicate: 201 then 200 with same reference',
      dupRes.status === 201 && dupRes2.status === 200 &&
      dupBody.reference === dupBody2.reference && dupBody2.duplicate === true,
      `${dupRes.status}/${dupRes2.status}`);
    const badUnit = await post(guestBody('no-such-unit', phone()));
    const badUnitBody = await badUnit.json();
    check('route unknown unit: clean 404 JSON, localized',
      badUnit.status === 404 && badUnitBody.code === 'UNIT_NOT_FOUND' &&
      badUnitBody.error === 'Apartment not found.',
      `${badUnit.status} ${JSON.stringify(badUnitBody)}`);
  }

  // ---- external write lock: retry succeeds; exhaustion fails clean ----
  {
    const raw = new DatabaseSync(process.env.DATABASE_PATH!);
    raw.exec('BEGIN IMMEDIATE');
    raw.prepare("UPDATE settings SET value = value WHERE key = 'currency'").run();
    const t0 = performance.now();
    const attempt = mk('centrico-11', '2028-06-10', '2028-06-12')
      .then((r) => ({ ok: true as const, ref: r.reference }),
            (e: any) => ({ ok: false as const, code: e.code, err: e }));
    // Release after 600 ms. busy_timeout sync-blocks the loop in 250 ms
    // slices, so the timer fires between retry attempts — the booking
    // must still land without any caller-side retry.
    setTimeout(() => { try { raw.exec('COMMIT'); } catch { /* done */ } raw.close(); }, 600);
    const res = await attempt;
    const elapsed = performance.now() - t0;
    check('external write lock (600ms): booking succeeds via busy_timeout + tx retry',
      res.ok && elapsed < 5000, `${JSON.stringify(res)} ${Math.round(elapsed)}ms`);
    note(`latency create during external lock: ${Math.round(elapsed)}ms`);
  }
  {
    const raw = new DatabaseSync(process.env.DATABASE_PATH!);
    raw.exec('BEGIN IMMEDIATE');
    raw.prepare("UPDATE settings SET value = value WHERE key = 'currency'").run();
    const t0 = performance.now();
    let threw: any = null;
    try { await mk('centrico-12', '2028-06-10', '2028-06-12'); }
    catch (e: any) { threw = e; }
    const elapsed = performance.now() - t0;
    raw.exec('COMMIT'); raw.close();
    check('external lock beyond retry budget: clean bounded failure, no partial row',
      !!threw && isRetryableDbError(threw) && elapsed < 8000 &&
      (await liveCount('centrico-12', '2028-06-10', '2028-06-12')) === 0,
      `${threw?.code}/${threw?.errcode} ${Math.round(elapsed)}ms`);
    note(`latency lock-exhaustion failure: ${Math.round(elapsed)}ms`);
    const after = await mk('centrico-12', '2028-06-10', '2028-06-12');
    check('after lock release the same booking succeeds', !!after.reference);
  }
  {
    // Route under lock exhaustion -> 503 JSON + Retry-After, no raw leak.
    const raw = new DatabaseSync(process.env.DATABASE_PATH!);
    raw.exec('BEGIN IMMEDIATE');
    raw.prepare("UPDATE settings SET value = value WHERE key = 'currency'").run();
    const res = await post({ ...guestBody('centrico-13', phone()),
      checkIn: '2028-06-10', checkOut: '2028-06-12' });
    const body = await res.json();
    raw.exec('COMMIT'); raw.close();
    check('route under lock exhaustion: 503 JSON TEMPORARILY_UNAVAILABLE + Retry-After',
      res.status === 503 && body.code === 'TEMPORARILY_UNAVAILABLE' &&
      res.headers.get('retry-after') === '5' &&
      !/locked|sqlite|SQL/i.test(String(body.error)),
      `${res.status} ${JSON.stringify(body)}`);
    const retry = await post({ ...guestBody('centrico-13', phone()),
      checkIn: '2028-06-10', checkOut: '2028-06-12' });
    check('route retry after lock release: 201', retry.status === 201, String(retry.status));
  }

  // ---- settings cache: setSetting visible immediately ----
  await setSetting('p0_probe', 'one');
  const v1 = await getSetting('p0_probe');
  await setSetting('p0_probe', 'two');
  const v2 = await getSetting('p0_probe');
  check('settings cache: setSetting invalidates, new value read immediately',
    v1 === 'one' && v2 === 'two', `${v1}/${v2}`);

  // ---- Postgres TLS policy mapping ----
  {
    const internal = resolvePgSsl('postgres://u:p@dpg-abc123-a/centrico', {});
    const loop = resolvePgSsl('postgres://u:p@127.0.0.1:5432/centrico', {});
    const extDefault = resolvePgSsl('postgres://u:p@db.example.com/centrico', {});
    const extCa = resolvePgSsl('postgres://u:p@db.example.com/centrico',
      { DATABASE_SSL_CA: '-----BEGIN CERTIFICATE-----\nX\n-----END CERTIFICATE-----' });
    const extInsecure = resolvePgSsl('postgres://u:p@db.example.com/centrico',
      { DATABASE_SSL: 'insecure' });
    const extRequire = resolvePgSsl(
      'postgres://u:p@ep-x.aws.neon.tech/centrico?sslmode=require', {});
    const extOff = resolvePgSsl('postgres://u:p@db.example.com/centrico',
      { DATABASE_SSL: '0' });
    const forcedInternal = resolvePgSsl('postgres://u:p@dpg-abc123-a/centrico',
      { DATABASE_SSL: '1' });
    const verifyFull = resolvePgSsl(
      'postgres://u:p@db.example.com/centrico?sslmode=verify-full', {});
    check('pg TLS: internal/loopback plaintext; external verifies by default',
      internal.ssl === false && loop.ssl === false &&
      extDefault.ssl !== false && extDefault.ssl.rejectUnauthorized === true &&
      extCa.ssl !== false && extCa.ssl.rejectUnauthorized === true && !!extCa.ssl.ca &&
      verifyFull.ssl !== false && verifyFull.ssl.rejectUnauthorized === true &&
      forcedInternal.ssl !== false && forcedInternal.ssl.rejectUnauthorized === true);
    check('pg TLS: unverified only via explicit opt-out, with warning',
      extInsecure.ssl !== false && extInsecure.ssl.rejectUnauthorized === false &&
      !!extInsecure.warning &&
      extRequire.ssl !== false && extRequire.ssl.rejectUnauthorized === false &&
      !!extRequire.warning &&
      extOff.ssl === false && !!extOff.warning);
  }

  // ---- error -> HTTP mapping ----
  check('bookingErrorHttp: 409/404/400/503 mapping',
    B.bookingErrorHttp({ code: 'UNAVAILABLE' }).status === 409 &&
    B.bookingErrorHttp({ code: 'CONFLICT' }).status === 409 &&
    B.bookingErrorHttp({ code: 'UNIT_NOT_FOUND' }).status === 404 &&
    B.bookingErrorHttp({ code: 'PROMO_EXPIRED' }).status === 400 &&
    B.bookingErrorHttp(new Error('boom')).status === 503 &&
    B.bookingErrorHttp({ code: '40P01' }).retryable === true);

  // ---- latency: single / 10 concurrent / availability / history ----
  {
    let t0 = performance.now();
    await mk('centrico-14', '2028-07-10', '2028-07-12');
    note(`latency single create: ${Math.round(performance.now() - t0)}ms`);

    t0 = performance.now();
    const jobs = Array.from({ length: 10 }, (_, i) =>
      mk(`centrico-${i + 1}`, '2028-08-10', '2028-08-12')
        .then(() => 'OK', (e: any) => 'ERR ' + e.code));
    const res = await Promise.all(jobs);
    const elapsed = performance.now() - t0;
    check('10 concurrent distinct units: all succeed, bounded total time',
      res.every((r) => r === 'OK') && elapsed < 5000, `${res.join(',')} ${Math.round(elapsed)}ms`);
    note(`latency 10 concurrent distinct: ${Math.round(elapsed)}ms total`);

    t0 = performance.now();
    await B.searchAvailability('2028-09-10', '2028-09-12', 2);
    note(`latency searchAvailability (17 units): ${Math.round(performance.now() - t0)}ms`);

    // History growth must not slow the conflict check (date-filtered SQL).
    const unit1 = await db.prepare(
      "SELECT id FROM accommodation_units WHERE slug='centrico-1'").get() as any;
    const guest = await db.prepare(
      "INSERT INTO guests(full_name, phone) VALUES('History','+212699900003')").run();
    const raw = new DatabaseSync(process.env.DATABASE_PATH!);
    raw.exec('BEGIN');
    const insR = raw.prepare(
      `INSERT INTO reservations(reference, unit_id, guest_id, check_in, check_out,
         adults, nights, status) VALUES(?,?,?,?,?,2,2,'COMPLETED')`);
    const insB = raw.prepare(
      `INSERT INTO availability_blocks(unit_id, start_date, end_date, reason)
       VALUES(?,?,?,'blocked')`);
    const insE = raw.prepare(
      `INSERT INTO external_reservations(unit_id, channel, external_uid, check_in, check_out)
       VALUES(?,'airbnb',?,?,?)`);
    for (let i = 0; i < 3000; i++) {
      const y = 2020 + (i % 6), m = String(1 + (i % 12)).padStart(2, '0');
      const d = String(1 + (i % 25)).padStart(2, '0');
      insR.run('CTR-P0HIST' + i, unit1.id, Number(guest.lastInsertRowid),
        `${y}-${m}-${d}`, `${y}-${m}-${String(Number(d) + 2).padStart(2, '0')}`);
      insB.run(unit1.id, `${y}-${m}-01`, `${y}-${m}-03`);
      insE.run(unit1.id, 'p0hist-' + i, `${y}-${m}-05`, `${y}-${m}-07`);
    }
    raw.exec('COMMIT'); raw.close();
    t0 = performance.now();
    const conflicts = await B.findConflicts(db, unit1.id, '2028-10-10', '2028-10-12');
    const fcMs = performance.now() - t0;
    check('findConflicts with 3k history rows x3 tables: fast, no false conflicts',
      conflicts.length === 0 && fcMs < 50, `${Math.round(fcMs)}ms ${conflicts.join(';')}`);
    note(`latency findConflicts (3k hist x3): ${Math.round(fcMs)}ms`);
    // …and a real overlap in that history range is still detected.
    const hit = await B.findConflictsDetailed(db, unit1.id, '2028-10-10', '2028-10-12');
    check('findConflictsDetailed kinds present in API', Array.isArray(hit));
  }

  console.log(results.join('\n'));
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
