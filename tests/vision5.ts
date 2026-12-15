// Vision 5.0 tests: CRM aggregation, BI stats, security helpers,
// automation queue (pre-arrival / post-stay / follow-up), events.
// Usage: npx tsx tests/vision5.ts  (fresh temp DB)
import { execSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-v5-')), 'test.db');
delete process.env.SMTP_PASSWORD;

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name} ${detail}`); }
}

async function main() {
  execSync('npx tsx scripts/seed.ts', { stdio: 'pipe', env: process.env });
  const { getDb } = await import('../lib/db');
  const B = await import('../lib/booking');
  const N = await import('../lib/notify');
  const C = await import('../lib/crm');
  const S = await import('../lib/stats');
  const Sec = await import('../lib/security');
  const db = getDb();
  const day = (offset: number) =>
    new Date(Date.now() + offset * 86400_000).toISOString().slice(0, 10);

  // ---- security helpers ----
  check('csrf: same origin ok, foreign rejected, absent allowed',
    Sec.isSameOrigin(new Request('http://x.test/api/admin/clients',
      { method: 'PATCH', headers: { origin: 'http://x.test', host: 'x.test' } })) &&
    !Sec.isSameOrigin(new Request('http://x.test/api/admin/clients',
      { method: 'PATCH', headers: { origin: 'http://evil.test', host: 'x.test' } })) &&
    Sec.isSameOrigin(new Request('http://x.test/api/admin/clients', { method: 'PATCH' })));
  check('ical guard: https public ok; http/private/creds rejected',
    Sec.validateIcalUrl('https://www.airbnb.com/calendar/ical/1.ics?s=x').ok &&
    !Sec.validateIcalUrl('http://www.airbnb.com/x.ics').ok &&
    !Sec.validateIcalUrl('https://127.0.0.1/x.ics').ok &&
    !Sec.validateIcalUrl('https://192.168.1.1/x.ics').ok &&
    !Sec.validateIcalUrl('https://user:pass@example.com/x.ics').ok &&
    !Sec.validateIcalUrl('https://localhost/x.ics').ok);

  // ---- CRM: same person, three phone formats, two confirmed stays ----
  const a = await B.createBookingRequest({ unitSlug: 'centrico-1', checkIn: day(1),
    checkOut: day(3), adults: 2, children: 0, fullName: 'Test Client',
    phone: '+212 6 61 00 00 01', email: 'client@test.local', consent: true });
  await B.decideReservation(a.reference, 'approve', 'admin@test.local');
  const b = await B.createBookingRequest({ unitSlug: 'centrico-4', checkIn: day(10),
    checkOut: day(12), adults: 2, children: 0, fullName: 'Test Client',
    phone: '0661000001', consent: true });
  await B.decideReservation(b.reference, 'approve', 'admin@test.local');
  await B.recordPayment(a.reference, { kind: 'payment', amountMad: 500, method: 'cash' }, 'admin@test.local');

  let clients = await C.listClients(db, day(0));
  check('crm: +212 and 06 formats merge into one client',
    clients.length === 1 && clients[0].bookings === 2, JSON.stringify(clients.map((c) => c.phoneNorm)));
  check('crm: returning guest, nights, paid recorded',
    clients[0].returning && clients[0].confirmedStays === 2 &&
    clients[0].nights === 4 && clients[0].paidMad === 500);
  check('crm: history + communications joined',
    clients[0].history.length === 2 && clients[0].communications.length >= 2);

  await C.upsertProfile(clients[0].phoneNorm, {
    preferences: 'Étage élevé', internalNotes: 'Note interne test',
    followUpAt: day(0), followUpNote: 'Proposer un séjour',
  }, 'admin@test.local', db);
  clients = await C.listClients(db, day(0));
  check('crm: profile preferences/notes/follow-up stored',
    clients[0].profile?.preferences === 'Étage élevé' &&
    clients[0].profile?.follow_up_at === day(0));
  check('crm: due follow-ups listed', (await C.dueFollowUps(db, day(0))).length === 1);

  // ---- automation sweep: pre-arrival queued, deduped, honest status ----
  const created1 = await N.runNotificationSweep(db, day(0));
  const queue = await db.prepare(
    "SELECT * FROM notification_logs WHERE channel='whatsapp' AND event='pre_arrival'").all() as any[];
  check('automation: pre-arrival WhatsApp queued logged_only (not sent)',
    queue.length === 1 && queue[0].status === 'logged_only' && created1 >= 1,
    JSON.stringify(queue.map((q) => q.status)));
  const created2 = await N.runNotificationSweep(db, day(0));
  const queue2 = await db.prepare(
    "SELECT COUNT(*) n FROM notification_logs WHERE channel='whatsapp' AND event='pre_arrival'").get() as any;
  check('automation: sweep deduped on re-run', queue2.n === 1 && created2 === 0,
    `created2=${created2}`);
  const followAlert = await db.prepare(
    "SELECT COUNT(*) n FROM notification_logs WHERE event='follow_up_due'").get() as any;
  check('automation: follow-up due admin alert created once', followAlert.n === 1);

  // ---- post-stay review request ----
  await B.decideReservation(a.reference, 'check_in', 'admin@test.local');
  // Simulate checkout yesterday by moving dates back after check-in.
  await db.prepare('UPDATE reservations SET check_in = ?, check_out = ? WHERE reference = ?')
    .run(day(-2), day(0), a.reference);
  await B.decideReservation(a.reference, 'check_out', 'admin@test.local');
  await N.runNotificationSweep(db, day(0));
  const post = await db.prepare(
    "SELECT * FROM notification_logs WHERE event='post_stay_review' AND channel='whatsapp'").all() as any[];
  check('automation: post-stay review request queued, honest status',
    post.length === 1 && post[0].status === 'logged_only');

  // ---- BI stats from actual records ----
  await S.recordEvent('availability_search', '', 'fr', db, { trusted: true });
  await S.recordEvent('availability_search', '', 'fr', db, { trusted: true });
  await S.recordEvent('booking_request', 'centrico-1', 'fr', db, { trusted: true });
  check('events: non-allowlisted event rejected',
    !(await S.recordEvent('evil_event', '', 'fr', db)));
  const stats = await S.businessStats(db, day(0));
  check('bi: totals from records', stats.totals.requests === 2 &&
    stats.totals.confirmed === 2 && stats.totals.recordedRevenueMad === 500);
  check('bi: visitors honestly null (no GA4)', stats.visitors === null);
  check('bi: funnel conversion from observed events',
    stats.funnel30d.searchToRequestPercent === 50);
  const c1 = stats.perUnit.find((u) => u.slug === 'centrico-1');
  check('bi: per-unit occupancy + ADR computed',
    !!c1 && c1.confirmedStays === 1 && c1.adrMad === 620, JSON.stringify(c1)); // C1 Booking price
  check('bi: returning rate 100% for the single guest',
    stats.totals.returningRatePercent === 100);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
