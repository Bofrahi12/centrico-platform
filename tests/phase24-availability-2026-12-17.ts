// Phase 24 Lane A (2026-12-17): availability performance guards.
// Isolated temp SQLite DB (seeded), no production contact. Verifies the
// scoped single-query search keeps exact 17 totals + conflict semantics
// (incl. season/photo payload trim boundaries), Server-Timing header,
// stats recorded after search, and loose timing bounds (shared-CPU safe).
import { execSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-p24-')), 'test.db');
delete process.env.DATABASE_URL;
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'test-' + Math.random().toString(36).slice(2) + '-only';

let pass = 0, fail = 0;
const check = (name: string, cond: boolean, detail = '') => {
  if (cond) { pass++; console.log(`PASS ${name}`); }
  else { fail++; console.error(`FAIL ${name} ${detail}`); }
};
const EXPECTED_TOTALS = [1240, 1470, 1470, 1470, 1404, 1746, 1316, 1322,
  1488, 1400, 1488, 1316, 1488, 1488, 1338, 1338, 1198]; // 2027-01-12→14, 2 guests
const IN = '2027-01-12', OUT = '2027-01-14';

async function main() {
  execSync('npx tsx scripts/seed.ts', { stdio: 'pipe', env: process.env });
  const { getDb, closeDb } = await import('../lib/db');
  const { searchAvailability } = await import('../lib/booking');
  const db = getDb();
  const unitId = async (slug: string) =>
    ((await db.prepare('SELECT id FROM accommodation_units WHERE slug=?').get(slug)) as any).id as number;

  // --- exact totals / scope ---
  const full = await searchAvailability(IN, OUT, 2);
  check('17 results', full.length === 17, `got ${full.length}`);
  check('17 totals exact (order centrico-1..17)',
    JSON.stringify(full.map((r) => r.quote.totalMad)) === JSON.stringify(EXPECTED_TOTALS),
    JSON.stringify(full.map((r) => r.quote.totalMad)));
  check('all available on empty calendar', full.every((r) => r.available));
  check('cover photo present for every unit', full.every((r) => !!r.coverPhoto));
  const one = await searchAvailability(IN, OUT, 2, undefined, 'centrico-3');
  check('unitSlug narrows to 1, total exact, same cover as full search',
    one.length === 1 && one[0].quote.totalMad === 1470 &&
    one[0].coverPhoto === full[2].coverPhoto);
  const prop = await searchAvailability(IN, OUT, 2, 'centrico-1');
  check('propertySlug narrows to Idrissia 4', prop.length === 4 &&
    JSON.stringify(prop.map((r) => r.quote.totalMad)) === '[1240,1470,1470,1470]');
  check('guests=30 → 0 results (capacity scope in SQL)',
    (await searchAvailability(IN, OUT, 30)).length === 0);
  check('unknown unitSlug → 0 results',
    (await searchAvailability(IN, OUT, 2, undefined, 'centrico-99')).length === 0);

  // --- conflict semantics unchanged ---
  const guest = await db.prepare(
    "INSERT INTO guests(full_name,phone,email) VALUES('P24','+212600000024','p24@test.local')").run();
  const res = async (slug: string, ref: string, ci: string, co: string,
    status: string, hold: string | null = null) => db.prepare(
    `INSERT INTO reservations(reference,unit_id,guest_id,check_in,check_out,nights,status,hold_expires_at)
     VALUES(?,?,?,?,?,2,?,?)`).run(ref, await unitId(slug), guest.lastInsertRowid, ci, co, status, hold);
  await res('centrico-1', 'CTR-P24CONFIRMED01', IN, OUT, 'CONFIRMED');
  await res('centrico-2', 'CTR-P24PENDING0001', IN, OUT, 'PENDING_ADMIN_CONFIRMATION',
    new Date(Date.now() + 3600_000).toISOString());
  await res('centrico-3', 'CTR-P24EXPIRED0001', IN, OUT, 'PENDING_ADMIN_CONFIRMATION',
    new Date(Date.now() - 3600_000).toISOString());
  await db.prepare(`INSERT INTO availability_blocks(unit_id,start_date,end_date,reason)
    VALUES(?,?,?,'blocked')`).run(await unitId('centrico-4'), IN, OUT);
  await db.prepare(`INSERT INTO external_reservations(unit_id,channel,external_uid,check_in,check_out)
    VALUES(?,'bench','p24-ext-5',?,?)`).run(await unitId('centrico-5'), IN, OUT);
  // Checkout-exclusive boundaries must NOT block.
  await res('centrico-6', 'CTR-P24BEFORE00001', '2027-01-10', IN, 'CONFIRMED');
  await res('centrico-7', 'CTR-P24AFTER000001', OUT, '2027-01-16', 'CONFIRMED');
  const after = await searchAvailability(IN, OUT, 2);
  const avail = (slug: string) => after.find((r) => r.unit.slug === slug)?.available;
  check('confirmed blocks', avail('centrico-1') === false);
  check('unexpired pending hold blocks', avail('centrico-2') === false);
  check('expired pending hold does not block', avail('centrico-3') === true);
  check('manual block blocks', avail('centrico-4') === false);
  check('external reservation blocks', avail('centrico-5') === false);
  check('stay ending on check-in does not block', avail('centrico-6') === true);
  check('stay starting on check-out does not block', avail('centrico-7') === true);
  check('totals unchanged by conflicts',
    JSON.stringify(after.map((r) => r.quote.totalMad)) === JSON.stringify(EXPECTED_TOTALS));

  // --- season date-filter boundaries (min_stay is the observable) ---
  const season = async (slug: string, start: string, end: string, minStay: number) =>
    db.prepare(`INSERT INTO seasonal_prices(unit_id,label,start_date,end_date,nightly_price_mad,min_stay)
      VALUES(?,'p24',?,?,700,?)`).run(await unitId(slug), start, end, minStay);
  await season('centrico-8', '2027-01-01', '2027-01-31', 3);   // overlaps stay
  await season('centrico-9', '2027-06-01', '2027-06-30', 9);   // outside stay
  await season('centrico-10', '2027-01-01', IN, 5);            // ends ON check-in night
  await season('centrico-11', OUT, '2027-01-31', 9);           // starts ON check-out
  const s = await searchAvailability(IN, OUT, 2);
  const q = (slug: string) => s.find((r) => r.unit.slug === slug)!;
  check('overlapping season min_stay applies (blocks 2-night stay)',
    q('centrico-8').quote.minStay === 3 && q('centrico-8').available === false);
  check('non-overlapping season ignored', q('centrico-9').available === true);
  check('season ending on check-in applies', q('centrico-10').quote.minStay === 5);
  check('season starting on check-out ignored', q('centrico-11').available === true);
  check('season rows never change flat totals',
    JSON.stringify(s.map((r) => r.quote.totalMad)) === JSON.stringify(EXPECTED_TOTALS));

  // --- route: Server-Timing, sanitized conflicts, exact totals ---
  const { POST } = await import('../app/api/availability/route');
  const resp = await POST(new Request('http://localhost/api/availability', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ checkIn: IN, checkOut: OUT, guests: 2, track: false }),
  }));
  const body: any = await resp.json();
  check('route 200 + 17 results', resp.status === 200 && body.results.length === 17);
  check('route totals exact',
    JSON.stringify(body.results.map((r: any) => r.quote.totalMad)) ===
    JSON.stringify(EXPECTED_TOTALS));
  const timing = resp.headers.get('server-timing') ?? '';
  check('Server-Timing header present (search+total, no PII)',
    /search;dur=[\d.]+, total;dur=[\d.]+/.test(timing), timing);
  check('conflict references never leak publicly',
    !JSON.stringify(body).includes('CTR-P24'));
  check('blocked unit shows generic conflict message',
    body.results[0].available === false && body.results[0].conflicts.length === 1);

  // --- source guards ---
  const booking = readFileSync('lib/booking.ts', 'utf8');
  const route = readFileSync('app/api/availability/route.ts', 'utf8');
  check('single UNION ALL query kept', booking.includes('UNION ALL') && booking.includes('ACTIVE'));
  check('scope pushed into SQL', booking.includes("scopeSql.push('p2.slug = ?')") &&
    booking.includes("scopeSql.push('u2.slug = ?')"));
  check('cover-only photo branch (ROW_NUMBER)', booking.includes('ROW_NUMBER() OVER'));
  check('season date filter in SQL', booking.includes('start_date < ? AND end_date >= ?'));
  check('availability never cached', !booking.includes('availabilityCache') &&
    !route.includes('s-maxage') && !route.includes('unstable_cache'));
  check('stats recorded after search, not before',
    route.indexOf('await searchAvailability') < route.indexOf('recordEvent('));
  check('expire sweep still throttled non-blocking',
    booking.includes('lastExpireSweepMs') && booking.includes('void expirePendingReservations'));

  // --- loose timing (evidence, not a flaky gate) ---
  const times: number[] = [];
  for (let i = 0; i < 20; i++) {
    const t = performance.now();
    await searchAvailability(IN, OUT, 2);
    times.push(performance.now() - t);
  }
  times.sort((a, b) => a - b);
  const median = times[10];
  console.log(`timing full-search median ${median.toFixed(2)}ms max ${times[19].toFixed(2)}ms (n=20, isolated SQLite)`);
  check('warm full search median < 500ms (loose)', median < 500, `${median}ms`);

  await closeDb();
  console.log(`phase24-availability: ${pass} pass, ${fail} fail`);
  if (fail) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
