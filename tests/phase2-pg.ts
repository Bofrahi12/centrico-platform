// Phase 2 Postgres smoke test — runs ONLY when TEST_DATABASE_URL is set:
//   TEST_DATABASE_URL=postgres://… npx tsx tests/phase2-pg.ts
// Covers: schema+seed on Postgres, booking flow, overlap prevention
// (sequential + concurrent), payment record, and restart persistence
// (close/reopen the pool, data still there). Creates no admin user and
// deletes its own test rows at the end, so it is safe against staging.
if (!process.env.TEST_DATABASE_URL) {
  console.log('SKIP phase2-pg: TEST_DATABASE_URL not set');
  process.exit(0);
}
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name} ${detail}`); }
}

async function main() {
  const { getDb, closeDb, isPostgres } = await import('../lib/db');
  const { ensureSeeded } = await import('../lib/seed');
  const B = await import('../lib/booking');
  check('postgres backend selected', isPostgres);

  await ensureSeeded();
  await ensureSeeded(); // idempotent on re-boot
  const db = getDb();
  const props = await db.prepare('SELECT COUNT(*) AS n FROM properties').get() as any;
  const units = await db.prepare('SELECT COUNT(*) AS n FROM accommodation_units').get() as any;
  check('seed applied once (2 properties, 17 units, COUNT as number)',
    props.n === 2 && units.n === 17, JSON.stringify({ props, units }));

  const stamp = Date.now().toString().slice(-6);
  const base = {
    unitSlug: 'centrico-3', checkIn: '2028-01-10', checkOut: '2028-01-12',
    adults: 2, children: 0, fullName: 'PG Smoke Guest',
    phone: `+2126${stamp}1`, email: 'pg-smoke@example.com',
  };
  const r1 = await B.createBookingRequest(base);
  check('booking created pending', /^CTR-[0-9A-F]{16}$/.test(r1.reference) && !r1.duplicate);

  let overlapBlocked = false;
  try {
    await B.createBookingRequest({ ...base, phone: `+2126${stamp}2`, fullName: 'Overlap Guest' });
  } catch (e: any) { overlapBlocked = e.code === 'UNAVAILABLE'; }
  check('overlapping pending hold blocked', overlapBlocked);

  // Concurrency: two simultaneous requests for the same unit/dates —
  // the unit-row FOR UPDATE lock must let exactly one through.
  const race = {
    unitSlug: 'centrico-5', checkIn: '2028-02-10', checkOut: '2028-02-12',
    adults: 2, children: 0, fullName: 'Race Guest',
  };
  const results = await Promise.allSettled([
    B.createBookingRequest({ ...race, phone: `+2126${stamp}3` }),
    B.createBookingRequest({ ...race, phone: `+2126${stamp}4` }),
  ]);
  const winners = results.filter((r) => r.status === 'fulfilled');
  const losers = results.filter((r) => r.status === 'rejected') as PromiseRejectedResult[];
  check('concurrent double-booking prevented (exactly one wins)',
    winners.length === 1 && losers.length === 1 && losers[0].reason?.code === 'UNAVAILABLE',
    JSON.stringify(results.map((r) => r.status)));

  await B.decideReservation(r1.reference, 'approve', 'pg-smoke@test.local');
  const pay = await B.recordPayment(r1.reference,
    { kind: 'payment', amountMad: 500, method: 'cash' }, 'pg-smoke@test.local');
  check('payment recorded, status derived', pay.paidNetMad === 500);

  const detail = await B.reservationDetail(r1.reference);
  check('reservation detail (history+payments+notifications)',
    !!detail && detail.history.length >= 2 && detail.payments.length >= 2 &&
    detail.notifications.length >= 1);

  // Restart persistence: drop the pool entirely, reconnect, data must remain.
  await closeDb();
  const db2 = getDb();
  const row = await db2.prepare(
    'SELECT status, payment_status FROM reservations WHERE reference = ?').get(r1.reference) as any;
  check('data survives pool restart (Test 12 mechanism)',
    row?.status === 'CONFIRMED' && row?.payment_status === pay.paymentStatus,
    JSON.stringify(row));

  // Cleanup: remove only this test's rows (children cascade / set null).
  const refs = [r1.reference,
    ...(winners[0].status === 'fulfilled' ? [(winners[0] as PromiseFulfilledResult<any>).value.reference] : [])];
  for (const ref of refs) {
    const r = await db2.prepare('SELECT id, guest_id FROM reservations WHERE reference = ?').get(ref) as any;
    if (!r) continue;
    await db2.prepare('DELETE FROM notification_logs WHERE reservation_id = ?').run(r.id);
    await db2.prepare('DELETE FROM reservations WHERE id = ?').run(r.id);
    await db2.prepare('DELETE FROM guests WHERE id = ?').run(r.guest_id);
  }
  const left = await db2.prepare(
    "SELECT COUNT(*) AS n FROM reservations WHERE reference = ?").get(r1.reference) as any;
  check('test rows cleaned up', left.n === 0);

  await closeDb();
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
