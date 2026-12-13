// Phase 2 backend tests (Worker B): statuses/transitions, pending expiry,
// payments/refunds, dashboard aggregates, notes privacy, photo uploads,
// notification events + SMTP, sync surface data, legacy-DB migration.
// Usage: npx tsx tests/phase2-backend.ts   (fresh temp DB, like tests/run.ts)
import { execSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';
import { DatabaseSync } from 'node:sqlite';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-p2-')), 'test.db');
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'test-password-123';
delete process.env.SMTP_PASSWORD;

let pass = 0, fail = 0;
const results: string[] = [];
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; results.push(`PASS  ${name}`); }
  else { fail++; results.push(`FAIL  ${name} ${detail}`); }
}
async function throwsCode(fn: () => Promise<unknown>, code: string): Promise<boolean> {
  try { await fn(); return false; } catch (e: any) { return e.code === code; }
}

async function main() {
  execSync('npx tsx scripts/seed.ts', { stdio: 'pipe', env: process.env });
  const { getDb, setSetting } = await import('../lib/db');
  const B = await import('../lib/booking');
  const N = await import('../lib/notify');
  const I = await import('../lib/ical');
  const db = getDb();
  const statusOf = async (ref: string) =>
    (await db.prepare('SELECT status, payment_status FROM reservations WHERE reference=?').get(ref) as any);
  const mk = (unitSlug: string, phone: string, checkIn = '2027-06-10', checkOut = '2027-06-12', extra: any = {}) =>
    B.createBookingRequest({ unitSlug, checkIn, checkOut, adults: 2, children: 0,
      fullName: 'Guest ' + phone.slice(-3), phone, ...extra });

  // ---- seed / inventory audit facts ----
  const units = await db.prepare('SELECT * FROM accommodation_units ORDER BY id').all() as any[];
  const props = await db.prepare('SELECT * FROM properties ORDER BY id').all() as any[];
  check('seed: 2 properties, 17 provisional units, no dup slugs/names',
    props.length === 2 && units.length === 17 && units.every((u) => u.verified === 0) &&
    new Set(units.map((u) => u.slug)).size === 17 && new Set(units.map((u) => u.name)).size === 17);
  const priced = units.filter((u) => u.base_price_mad != null)
    .map((u) => `${u.slug}:${u.base_price_mad}`).join(',');
  check('seed: Airbnb snapshot prices 16/17 (C10 null), none verified',
    priced === 'centrico-1:688,centrico-2:669,centrico-3:616,centrico-4:569,centrico-5:540,centrico-6:669,centrico-7:658,centrico-8:513,centrico-9:474,centrico-11:508,centrico-12:658,centrico-13:669,centrico-14:658,centrico-15:488,centrico-16:578,centrico-17:620' &&
    units.every((u) => u.price_verified === 0), priced);

  // ---- listings audit 2026-12-11 corrections ----
  const propSlug = new Map(props.map((p: any) => [p.id, p.slug]));
  const bySlug = new Map(units.map((u: any) => [u.slug, u]));
  const idrissia = units.filter((u: any) => propSlug.get(u.property_id) === 'centrico-1')
    .map((u: any) => u.slug).sort().join(',');
  const bendiban = units.filter((u: any) => propSlug.get(u.property_id) === 'centrico-2')
    .map((u: any) => u.slug).sort().join(',');
  check('audit: Idrissia = 1,2,3,4 and Bendiban = 5,6,7,8,9,10,11,12,13,14,15,16,17 (13)',
    idrissia === 'centrico-1,centrico-2,centrico-3,centrico-4' &&
    bendiban === 'centrico-10,centrico-11,centrico-12,centrico-13,centrico-14,centrico-15,centrico-16,centrico-17,centrico-5,centrico-6,centrico-7,centrico-8,centrico-9',
    `${idrissia} | ${bendiban}`);
  check('audit: capacity/bedrooms/beds/surface from public listings',
    bySlug.get('centrico-17').capacity === 5 && bySlug.get('centrico-17').size_m2 === 65 &&
    bySlug.get('centrico-5').capacity === 3 && bySlug.get('centrico-5').bedrooms === 1 &&
    bySlug.get('centrico-15').beds === 3 && bySlug.get('centrico-15').size_m2 === 40 &&
    bySlug.get('centrico-12').bedrooms === 1 && bySlug.get('centrico-12').beds === 1 &&
    bySlug.get('centrico-4').has_terrace === 1 && bySlug.get('centrico-3').floor === 4);
  check('audit: ratings + Airbnb IDs stored, C2 ID from management, BG refs only 14/15',
    bySlug.get('centrico-1').booking_rating === 9.1 && bySlug.get('centrico-1').airbnb_reviews === 98 &&
    bySlug.get('centrico-3').booking_rating === 8.8 &&
    bySlug.get('centrico-15').airbnb_listing_id === '1306692174033122560' &&
    bySlug.get('centrico-2').airbnb_listing_id === '1047717781784594152' &&
    bySlug.get('centrico-14').booking_ref === 'BG.501238' &&
    bySlug.get('centrico-15').booking_ref === 'BG.537289' &&
    units.filter((u: any) => u.booking_ref).length === 2 &&
    units.every((u: any) => u.audit_note &&
      u.ratings_checked_at === (['centrico-6','centrico-7','centrico-8','centrico-9','centrico-10','centrico-11','centrico-12','centrico-13','centrico-14'].includes(u.slug) ? '2026-12-13' : '2026-12-11')));
  check('audit 2026-12-13: new units specs/ratings/IDs, Airbnb prices (C10 null), size null, provisional building notes',
    bySlug.get('centrico-6').capacity === 5 && bySlug.get('centrico-6').bedrooms === 2 &&
    bySlug.get('centrico-6').beds === 4 && bySlug.get('centrico-6').airbnb_rating === 4.96 &&
    bySlug.get('centrico-6').airbnb_reviews === 46 &&
    bySlug.get('centrico-7').capacity === 3 && bySlug.get('centrico-7').airbnb_rating === 5 &&
    bySlug.get('centrico-8').airbnb_listing_id === '1581251805480374149' &&
    bySlug.get('centrico-10').capacity === 5 && bySlug.get('centrico-10').airbnb_reviews === 12 &&
    bySlug.get('centrico-11').beds === 1 && bySlug.get('centrico-11').airbnb_rating === 4.8 &&
    bySlug.get('centrico-13').beds === 3 && bySlug.get('centrico-13').airbnb_rating === 4.87 &&
    ['centrico-6','centrico-7','centrico-8','centrico-10','centrico-11','centrico-13'].every((slug) => {
      const u = bySlug.get(slug);
      return (slug === 'centrico-10' ? u.base_price_mad == null : u.base_price_mad > 0) && u.size_m2 == null && u.floor === 2 &&
        u.has_terrace === 0 && u.bathrooms === 1 && u.verified === 0;
    }) &&
    ['centrico-6','centrico-7','centrico-8','centrico-10','centrico-11'].every((slug) =>
      bySlug.get(slug).audit_note.includes('Bâtiment à confirmer — affectation provisoire Bendiban')) &&
    bySlug.get('centrico-13').audit_note.includes('Bendiban confirmé'));
  check('audit: Booking hotel_ids stored for 15/17 (C7/C12 NONE), no session tokens',
    units.filter((u: any) => u.booking_hotel_id).length === 15 &&
    bySlug.get('centrico-7').booking_hotel_id == null &&
    bySlug.get('centrico-12').booking_hotel_id == null &&
    bySlug.get('centrico-1').booking_hotel_id === '11110013' &&
    bySlug.get('centrico-6').booking_hotel_id === '12903070' &&
    bySlug.get('centrico-13').booking_hotel_id === '12898028' &&
    bySlug.get('centrico-17').booking_hotel_id === '13272016' &&
    units.every((u: any) => !u.booking_hotel_id || /^\d+$/.test(u.booking_hotel_id)));
  // Migration path: corrupt assignment/specs like the pre-audit DB, re-apply,
  // and confirm verified rows are never clobbered.
  const { applyAuditFixes } = await import('../lib/seed');
  const p2id = props.find((p: any) => p.slug === 'centrico-2').id;
  await db.prepare("UPDATE accommodation_units SET property_id=?, capacity=4, bedrooms=NULL WHERE slug='centrico-2'").run(p2id);
  await db.prepare("UPDATE accommodation_units SET verified=1, capacity=9 WHERE slug='centrico-5'").run();
  await applyAuditFixes(db);
  const fixed2 = await db.prepare("SELECT * FROM accommodation_units WHERE slug='centrico-2'").get() as any;
  const kept5 = await db.prepare("SELECT * FROM accommodation_units WHERE slug='centrico-5'").get() as any;
  check('audit migration: existing DB corrected, verified row untouched',
    propSlug.get(fixed2.property_id) === 'centrico-1' && fixed2.capacity === 5 && fixed2.bedrooms === 2 &&
    kept5.capacity === 9);
  await db.prepare("UPDATE accommodation_units SET verified=0 WHERE slug='centrico-5'").run();
  await applyAuditFixes(db);
  const detected = await db.prepare("SELECT value FROM settings WHERE key='detected_units_pending'").get() as any;
  const photoRows = await db.prepare(
    `SELECT u.slug, COUNT(*) AS n FROM unit_photos p JOIN accommodation_units u ON u.id=p.unit_id
     WHERE p.url LIKE '/media/units/%' GROUP BY u.slug`).all() as any[];
  const photoMap = new Map(photoRows.map((r: any) => [r.slug, r.n]));
  check('photos: real listing photos wired per unit (C2=12, C3/C4=7 after exterior dedup, others 8, total 138)',
    photoRows.length === 17 && photoMap.get('centrico-2') === 12 &&
    photoMap.get('centrico-3') === 7 && photoMap.get('centrico-4') === 7 &&
    [...photoMap.values()].reduce((a, b) => a + b, 0) === 138 &&
    [...photoMap.entries()].every(([slug, n]) =>
      slug === 'centrico-2' ? n === 12 : (slug === 'centrico-3' || slug === 'centrico-4') ? n === 7 : n === 8));
  const dupUrls = await db.prepare(
    `SELECT url FROM unit_photos WHERE url IN
     ('/media/units/centrico-1-3.jpg','/media/units/centrico-3-3.jpg','/media/units/centrico-4-7.jpg')`).all() as any[];
  check('photos: identical Idrissia exterior kept only in centrico-1 gallery',
    dupUrls.length === 1 && dupUrls[0].url === '/media/units/centrico-1-3.jpg');
  // Insert-missing (live DB path): simulate the pre-2026-12-13 live DB by
  // deleting a new unit, re-run the boot steps, expect it back exactly
  // once; a second run must not duplicate or rotate export tokens.
  const { applyNewUnits, applyUnitPhotos } = await import('../lib/seed');
  const c13 = bySlug.get('centrico-13');
  await db.prepare('DELETE FROM unit_photos WHERE unit_id = ?').run(c13.id);
  await db.prepare('DELETE FROM accommodation_units WHERE slug = ?').run('centrico-13');
  await applyNewUnits(db); await applyAuditFixes(db); await applyUnitPhotos(db);
  const restored = await db.prepare("SELECT * FROM accommodation_units WHERE slug='centrico-13'").get() as any;
  const restoredPhotos = await db.prepare(
    'SELECT COUNT(*) AS n FROM unit_photos WHERE unit_id = ?').get(restored.id) as any;
  const tokenBefore = restored.ical_export_token;
  await applyNewUnits(db); await applyNewUnits(db);
  const afterTwice = await db.prepare('SELECT COUNT(*) AS n FROM accommodation_units').get() as any;
  const tokenAfter = (await db.prepare(
    "SELECT ical_export_token FROM accommodation_units WHERE slug='centrico-13'").get() as any).ical_export_token;
  check('insert-missing: deleted new unit restored once, idempotent, token stable',
    restored.capacity === 5 && restored.airbnb_listing_id === '1260911509077691156' &&
    restored.booking_hotel_id === '12898028' && restored.base_price_mad == null &&
    restoredPhotos.n === 8 && afterTwice.n === 17 && tokenBefore === tokenAfter);
  // ---- MASTER V2 fixes: bathrooms / rate-limit XFF / date validation ----
  const bathRows = await db.prepare('SELECT slug, bathrooms FROM accommodation_units').all() as any[];
  check('bathrooms: all 17 units = 1 (Bendiban filled from Airbnb, was null)',
    bathRows.every((u) => u.bathrooms === 1));
  await db.prepare("UPDATE accommodation_units SET bathrooms=NULL WHERE slug='centrico-9'").run();
  await db.prepare("UPDATE accommodation_units SET bathrooms=2 WHERE slug='centrico-14'").run();
  await db.prepare("UPDATE accommodation_units SET verified=1, bathrooms=NULL WHERE slug='centrico-16'").run();
  await applyAuditFixes(db);
  const bathAfter = new Map((await db.prepare('SELECT slug, bathrooms FROM accommodation_units').all() as any[])
    .map((u) => [u.slug, u.bathrooms]));
  check('bathrooms migration: null+unverified filled, admin-edited (2) and verified rows untouched',
    bathAfter.get('centrico-9') === 1 && bathAfter.get('centrico-14') === 2 &&
    bathAfter.get('centrico-16') == null);
  await db.prepare("UPDATE accommodation_units SET verified=0, bathrooms=1 WHERE slug IN ('centrico-14','centrico-16')").run();

  const { clientIp, rateLimit } = await import('../lib/ratelimit');
  const reqXff = (xff?: string, realIp?: string) => new Request('http://x/', { headers: {
    ...(xff ? { 'x-forwarded-for': xff } : {}), ...(realIp ? { 'x-real-ip': realIp } : {}) } });
  check('ratelimit: clientIp takes LAST XFF hop (proxy-appended), not spoofable first',
    clientIp(reqXff('1.1.1.1, 2.2.2.2, 203.0.113.9')) === '203.0.113.9' &&
    clientIp(reqXff('9.9.9.9')) === '9.9.9.9' &&
    clientIp(reqXff(undefined, '198.51.100.7')) === '198.51.100.7' &&
    clientIp(reqXff()) === 'unknown');
  const rlKey = 'test-xff:' + clientIp(reqXff('10.0.0.1, 203.0.113.9'));
  const rlResults = [1, 2, 3, 4].map((i) =>
    rateLimit('test-xff:' + clientIp(reqXff(`10.0.0.${i}, 203.0.113.9`)), 3, 60_000));
  check('ratelimit: rotating fake first hops with same last hop still rate-limits',
    rlKey.endsWith('203.0.113.9') && rlResults.join(',') === 'true,true,true,false',
    rlResults.join(','));

  check('dates: strict calendar (2027-02-31 / 2027-02-29 invalid, 2028-02-29 valid)',
    !B.isDate('2027-02-31') && !B.isDate('2027-02-29') && B.isDate('2028-02-29') &&
    !B.isDate('2027-13-01') && !B.isDate('10/01/2027'));
  const T = '2027-01-15';
  check('dates: validateStayDates past/invalid/reversed/same-day/too-long/90-ok/today-ok',
    B.validateStayDates('2027-01-14', '2027-01-16', T) === 'PAST_CHECKIN' &&
    B.validateStayDates('2027-02-31', '2027-03-02', T) === 'INVALID_DATE' &&
    B.validateStayDates('2027-02-10', '2027-02-09', T) === 'INVALID_RANGE' &&
    B.validateStayDates('2027-02-10', '2027-02-10', T) === 'INVALID_RANGE' &&
    B.validateStayDates('2027-02-01', '2027-05-03', T) === 'STAY_TOO_LONG' &&
    B.validateStayDates('2027-02-01', '2027-05-02', T) === null &&
    B.validateStayDates(T, '2027-01-16', T) === null &&
    B.MAX_STAY_NIGHTS === 90);
  check('dates: localized messages FR/AR/EN distinct',
    B.stayDateMessage('PAST_CHECKIN', 'fr') !== B.stayDateMessage('PAST_CHECKIN', 'ar') &&
    B.stayDateMessage('PAST_CHECKIN', 'en').includes('past'));
  check('dates: booking + availability reject past/invalid server-side',
    await throwsCode(async () => mk('centrico-1', '+212600000099', '2020-01-10', '2020-01-12'), 'PAST_CHECKIN') &&
    await throwsCode(async () => B.searchAvailability('2027-02-31', '2027-03-02', 2), 'INVALID_DATE') &&
    await throwsCode(async () => B.searchAvailability('2020-01-10', '2020-01-12', 2), 'PAST_CHECKIN'));

  check('audit: 17 units in inventory, provisional building surfaced for management',
    !!detected && detected.value.includes('17 unités') &&
    detected.value.includes('Bâtiment à confirmer') &&
    bySlug.has('centrico-7') && bySlug.has('centrico-10'));

  // ---- dashboard aggregates first (controlled payment dates) ----
  const today = new Date().toISOString().slice(0, 10);
  const curMonth = today.slice(0, 7);
  const prev = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 2, 15));
  const prevMonth = prev.toISOString().slice(0, 7);
  const d1 = await mk('centrico-1', '+212600000101', '2027-01-10', '2027-01-12');
  await B.decideReservation(d1.reference, 'approve', 'admin@test.local');
  await B.recordPayment(d1.reference, { kind: 'payment', amountMad: 1000, method: 'cash', date: `${curMonth}-02` }, 'admin@test.local');
  await B.recordPayment(d1.reference, { kind: 'payment', amountMad: 500, method: 'transfer', date: `${prevMonth}-15` }, 'admin@test.local');
  const d2 = await mk('centrico-2', '+212600000102', '2027-01-10', '2027-01-12');
  await B.decideReservation(d2.reference, 'approve', 'admin@test.local');
  await B.decideReservation(d2.reference, 'cancel', 'admin@test.local');
  const d3 = await mk('centrico-4', '+212600000103', '2027-01-10', '2027-01-12');
  await B.decideReservation(d3.reference, 'approve', 'admin@test.local');
  await B.decideReservation(d3.reference, 'check_in', 'admin@test.local');
  const stats = await B.dashboardStats(db, today);
  check('dashboard: total apartments + current guests list',
    stats.totalApartments === 17 && stats.currentGuests.count === 1 &&
    stats.currentGuests.list[0].reference === d3.reference);
  check('dashboard: monthly revenue current vs previous (recorded payments)',
    stats.monthlyRevenue.currentMad === 1000 && stats.monthlyRevenue.previousMad === 500 &&
    stats.monthlyRevenue.byMonth.length === 6,
    JSON.stringify(stats.monthlyRevenue));
  check('dashboard: cancellation count + rate + by month',
    stats.cancellationStats.cancelled === 1 && stats.cancellationStats.ratePercent > 0 &&
    stats.cancellationStats.byMonth.some((m) => m.cancellations === 1),
    JSON.stringify(stats.cancellationStats));

  // ---- status flow + invalid transitions ----
  const r = await mk('centrico-3', '+212600000201');
  check('pending label alias', B.STATUS_LABEL[(await statusOf(r.reference)).status] === 'Pending');
  check('invalid: Pending -> check_in rejected',
    await throwsCode(async () => B.decideReservation(r.reference, 'check_in', 'a'), 'INVALID_TRANSITION'));
  check('invalid: Pending -> complete rejected',
    await throwsCode(async () => B.decideReservation(r.reference, 'complete', 'a'), 'INVALID_TRANSITION'));
  await B.decideReservation(r.reference, 'review', 'admin@test.local');
  check('review sub-state still Pending',
    (await statusOf(r.reference)).status === 'ADMIN_REVIEW' &&
    B.STATUS_LABEL.ADMIN_REVIEW.startsWith('Pending'));
  check('invalid: review -> review rejected',
    await throwsCode(async () => B.decideReservation(r.reference, 'review', 'a'), 'INVALID_TRANSITION'));
  await B.decideReservation(r.reference, 'approve', 'admin@test.local');
  check('approved = CONFIRMED alias, payment still unpaid (never auto-paid)',
    (await statusOf(r.reference)).status === 'CONFIRMED' && (await statusOf(r.reference)).payment_status === 'unpaid');
  check('invalid: Approved -> check_out / complete / approve rejected',
    await throwsCode(async () => B.decideReservation(r.reference, 'check_out', 'a'), 'INVALID_TRANSITION') &&
    await throwsCode(async () => B.decideReservation(r.reference, 'complete', 'a'), 'INVALID_TRANSITION') &&
    await throwsCode(async () => B.decideReservation(r.reference, 'approve', 'a'), 'INVALID_TRANSITION'));
  await B.decideReservation(r.reference, 'check_in', 'admin@test.local');
  check('checked-in blocks dates + payment still unpaid',
    (await statusOf(r.reference)).status === 'CHECKED_IN' && (await statusOf(r.reference)).payment_status === 'unpaid' &&
    (await B.searchAvailability('2027-06-10', '2027-06-12', 2))
      .find((x) => x.unit.slug === 'centrico-3')?.available === false);
  check('invalid: Checked-in -> cancel rejected',
    await throwsCode(async () => B.decideReservation(r.reference, 'cancel', 'a'), 'INVALID_TRANSITION'));
  await B.decideReservation(r.reference, 'check_out', 'admin@test.local');
  check('checked-out frees dates',
    (await B.searchAvailability('2027-06-10', '2027-06-12', 2))
      .find((x) => x.unit.slug === 'centrico-3')?.available === true);
  await B.decideReservation(r.reference, 'complete', 'admin@test.local');
  const hist = await db.prepare(
    `SELECT to_status FROM reservation_status_history h JOIN reservations x ON x.id=h.reservation_id
     WHERE x.reference=? ORDER BY h.id`).all(r.reference) as any[];
  check('full flow history recorded',
    hist.map((h) => h.to_status).join('>') ===
    'PENDING_ADMIN_CONFIRMATION>ADMIN_REVIEW>CONFIRMED>CHECKED_IN>CHECKED_OUT>COMPLETED',
    hist.map((h) => h.to_status).join('>'));
  check('invalid: Completed is terminal',
    await throwsCode(async () => B.decideReservation(r.reference, 'cancel', 'a'), 'INVALID_TRANSITION') &&
    await throwsCode(async () => B.decideReservation(r.reference, 'check_in', 'a'), 'INVALID_TRANSITION'));
  const rj = await mk('centrico-5', '+212600000202');
  await B.decideReservation(rj.reference, 'reject', 'admin@test.local');
  check('invalid: Rejected is terminal',
    await throwsCode(async () => B.decideReservation(rj.reference, 'approve', 'a'), 'INVALID_TRANSITION'));

  // ---- payments: partial -> paid -> refund math ----
  const p1 = await mk('centrico-1', '+212600000301', '2027-07-01', '2027-07-03'); // 688x2=1376
  await B.decideReservation(p1.reference, 'approve', 'admin@test.local');
  let sum = await B.recordPayment(p1.reference,
    { kind: 'payment', amountMad: 400, method: 'cash', date: '2027-07-01', note: 'acompte' }, 'admin@test.local');
  check('payment partial: balance + status',
    sum.paidNetMad === 400 && sum.balanceDueMad === 976 && sum.paymentStatus === 'partially_paid' &&
    (await statusOf(p1.reference)).payment_status === 'partially_paid');
  sum = await B.recordPayment(p1.reference,
    { kind: 'payment', amountMad: 976, method: 'card', date: '2027-07-01' }, 'admin@test.local');
  check('payment full: paid_at_arrival, balance 0',
    sum.balanceDueMad === 0 && sum.paymentStatus === 'paid_at_arrival');
  sum = await B.recordPayment(p1.reference,
    { kind: 'refund', amountMad: 370, method: 'cash', date: '2027-07-02', note: 'geste' }, 'admin@test.local');
  check('refund partial: net/balance/status, stored negative',
    sum.paidNetMad === 1006 && sum.balanceDueMad === 370 && sum.refundedMad === 370 &&
    sum.paymentStatus === 'partially_paid' &&
    ((await db.prepare(`SELECT amount_mad FROM payments WHERE kind='refund' ORDER BY id DESC LIMIT 1`).get()) as any).amount_mad === -370);
  check('refund exceeding paid rejected',
    await throwsCode(async () => B.recordPayment(p1.reference,
      { kind: 'refund', amountMad: 1007, method: 'cash' }, 'a'), 'REFUND_EXCEEDS_PAID'));
  sum = await B.recordPayment(p1.reference,
    { kind: 'refund', amountMad: 1006, method: 'transfer' }, 'admin@test.local');
  check('refund full: refunded status, net 0',
    sum.paidNetMad === 0 && sum.paymentStatus === 'refunded' &&
    (await statusOf(p1.reference)).payment_status === 'refunded');
  check('payment invalid amount/method rejected',
    await throwsCode(async () => B.recordPayment(p1.reference,
      { kind: 'payment', amountMad: 0, method: 'cash' }, 'a'), 'INVALID_AMOUNT'));

  // ---- pending expiration config + sweep ----
  await setSetting('pending_hold_hours', '1');
  check('pending_hold_hours setting read', (await B.pendingHoldHours()) === 1);
  const e1 = await mk('centrico-9', '+212600000401', '2027-08-10', '2027-08-12');
  const hold = ((await db.prepare('SELECT hold_expires_at FROM reservations WHERE reference=?')
    .get(e1.reference)) as any).hold_expires_at as string;
  const holdDeltaH = (Date.parse(hold) - Date.now()) / 3600_000;
  check('hold uses configured hours (~1h)', holdDeltaH > 0.9 && holdDeltaH <= 1.01, String(holdDeltaH));
  await db.prepare("UPDATE reservations SET hold_expires_at = datetime('now','-1 hour') WHERE reference=?")
    .run(e1.reference);
  const avail = (await B.searchAvailability('2027-08-10', '2027-08-12', 2))
    .find((x) => x.unit.slug === 'centrico-9');
  check('expired pending auto-released on read, dates free',
    (await statusOf(e1.reference)).status === 'EXPIRED' && avail?.available === true);
  check('expired pending cannot be approved',
    await throwsCode(async () => B.decideReservation(e1.reference, 'approve', 'a'), 'INVALID_TRANSITION'));
  await setSetting('pending_hold_hours', '24');
  await setSetting('pending_hold_hours', 'nonsense');
  check('invalid hold setting falls back to 24', (await B.pendingHoldHours()) === 24);
  await setSetting('pending_hold_hours', '24');

  // ---- internal notes privacy ----
  await db.prepare('UPDATE reservations SET internal_notes=? WHERE reference=?')
    .run('SECRET-NOTE-XYZ ne pas montrer', p1.reference);
  const detail = (await B.reservationDetail(p1.reference))!;
  const publicJson = JSON.stringify(await B.searchAvailability('2027-07-01', '2027-07-03', 2));
  const publicSources = ['app/api/availability/route.ts', 'app/api/bookings/route.ts']
    .map((f) => readFileSync(f, 'utf8')).join('\n');
  check('notes in admin detail, absent from public availability + public routes',
    detail.reservation.internal_notes.includes('SECRET-NOTE-XYZ') &&
    !publicJson.includes('SECRET-NOTE-XYZ') && !publicJson.includes('internal_notes') &&
    !publicSources.includes('internal_notes'));
  check('detail carries history + payments + notifications',
    detail.history.length >= 2 && detail.payments.length >= 5 && detail.notifications.length >= 2);

  // ---- photo upload validation / gallery ----
  const png1x1 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=';
  const unit1 = units[0];
  check('photo validation: bad mime / magic mismatch / oversize rejected',
    !B.validatePhotoUpload('image/gif', png1x1).ok &&
    !B.validatePhotoUpload('image/jpeg', png1x1).ok &&
    !B.validatePhotoUpload('image/jpeg',
      Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(B.PHOTO_MAX_BYTES)]).toString('base64')).ok &&
    B.validatePhotoUpload('image/png', png1x1).ok);
  const before = (await B.listUnitPhotos(unit1.id)).length;
  const ph1 = await B.addUnitPhoto(unit1.id, 'image/png', png1x1, 'test 1');
  const ph2 = await B.addUnitPhoto(unit1.id, 'image/png', png1x1, 'test 2');
  check('photo upload stored in DB with /api/photos url',
    ph1.url === `/api/photos/${ph1.id}` && (await B.listUnitPhotos(unit1.id)).length === before + 2 &&
    ((await db.prepare('SELECT data_base64 IS NOT NULL AS has FROM unit_photos WHERE id=?').get(ph1.id)) as any).has === 1);
  const ids = (await B.listUnitPhotos(unit1.id)).map((x) => x.id);
  const reversed = [...ids].reverse();
  await B.reorderUnitPhotos(unit1.id, reversed);
  check('photo reorder persisted',
    (await B.listUnitPhotos(unit1.id)).map((x) => x.id).join() === reversed.join());
  check('photo reorder rejects partial list',
    await throwsCode(async () => B.reorderUnitPhotos(unit1.id, [ph1.id]), 'INVALID_ORDER'));
  check('photo delete works', await B.deleteUnitPhoto(unit1.id, ph2.id) &&
    !(await B.listUnitPhotos(unit1.id)).some((x) => x.id === ph2.id));

  // ---- notification events + honest statuses (no SMTP) ----
  const n1 = await mk('centrico-12', '+212600000501', '2027-09-01', '2027-09-03',
    { email: 'guest@example.com' });
  const wa = await mk('centrico-14', '+212600000502', '2027-09-01', '2027-09-03', { source: 'whatsapp' });
  await B.decideReservation(n1.reference, 'approve', 'admin@test.local');
  const ev = async (event: string, channel?: string) => ((await db.prepare(
    `SELECT COUNT(*) n FROM notification_logs WHERE event=? ${channel ? 'AND channel=?' : ''}`)
    .get(...(channel ? [event, channel] : [event]))) as any).n as number;
  const emailStatuses = await db.prepare(
    "SELECT DISTINCT status FROM notification_logs WHERE channel='email'").all() as any[];
  check('notification events: new_request + whatsapp_inquiry + approved logged',
    await ev('new_request', 'admin_dashboard') >= 1 && await ev('whatsapp_inquiry_registered') === 1 &&
    await ev('approved') >= 1);
  check('email without SMTP is logged_only, never sent',
    emailStatuses.length === 1 && emailStatuses[0].status === 'logged_only' &&
    (await N.smtpConfig()).configured === false);
  const rj2 = await mk('centrico-15', '+212600000503', '2027-09-01', '2027-09-03');
  await B.decideReservation(rj2.reference, 'reject', 'admin@test.local');
  const cx = await mk('centrico-16', '+212600000504', '2027-09-01', '2027-09-03');
  await B.decideReservation(cx.reference, 'approve', 'admin@test.local');
  await B.decideReservation(cx.reference, 'cancel', 'admin@test.local');
  check('notification events: rejected + cancelled + pending_expired logged',
    await ev('rejected') >= 1 && await ev('cancelled') >= 1 && await ev('pending_expired') >= 1);

  // upcoming arrival/departure sweep + dedupe
  const tomorrow = new Date(Date.now() + 86400_000).toISOString().slice(0, 10);
  const dayAfter = new Date(Date.now() + 2 * 86400_000).toISOString().slice(0, 10);
  const up = await mk('centrico-17', '+212600000505', tomorrow, dayAfter);
  await B.decideReservation(up.reference, 'approve', 'admin@test.local');
  const created1 = await N.runNotificationSweep(db, today);
  const created2 = await N.runNotificationSweep(db, today);
  check('upcoming arrival/departure alerts created once (deduped)',
    created1 >= 1 && created2 === 0 && await ev('upcoming_arrival') >= 1);

  // ---- sync: per-channel URLs, conflicts, failure notification ----
  const unit3 = units.find((u) => u.slug === 'centrico-3');
  await db.prepare('UPDATE accommodation_units SET ical_booking_url=?, ical_airbnb_url=? WHERE id=?')
    .run('https://ical.booking.com/v1/export?t=x', 'https://www.airbnb.com/calendar/ical/1.ics', unit3.id);
  const unit3row = await db.prepare('SELECT * FROM accommodation_units WHERE id=?').get(unit3.id) as any;
  check('sync channel urls resolved per channel',
    I.unitChannelUrls(unit3row).map((c) => c.channel).join() === 'booking_com,airbnb');
  const ics = (uid: string, s: string, e: string) => ['BEGIN:VCALENDAR', 'VERSION:2.0',
    'BEGIN:VEVENT', `UID:${uid}`, `DTSTART;VALUE=DATE:${s}`, `DTEND;VALUE=DATE:${e}`,
    'SUMMARY:Reserved', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  // direct approved stay on centrico-3 overlapping the external import -> conflict
  const direct = await mk('centrico-3', '+212600000601', '2027-10-10', '2027-10-12');
  await B.decideReservation(direct.reference, 'approve', 'admin@test.local');
  const syncOk = await I.syncUnitIcal(unit3.id, async (url: any) =>
    new Response(String(url).includes('booking')
      ? ics('bk-1', '20271010', '20271012') : ics('ab-1', '20271101', '20271103'), { status: 200 }));
  const conflicts = await I.syncConflicts();
  check('sync imports both channels + conflict list surfaces overlap',
    syncOk.ok && syncOk.imported === 2 && syncOk.conflicts.length === 1 &&
    conflicts.some((c) => c.reference === direct.reference && c.channel === 'booking_com'),
    JSON.stringify({ syncOk, conflicts }));
  const syncFail = await I.syncUnitIcal(unit3.id, async () => { throw new Error('network down'); });
  check('sync failure logged + sync_failure notification',
    !syncFail.ok && await ev('sync_failure') >= 1 &&
    ((await db.prepare("SELECT COUNT(*) n FROM sync_logs WHERE status='failed' AND unit_id=?")
      .get(unit3.id)) as any).n >= 1);
  const noUrlUnit = units.find((u) => u.slug === 'centrico-5');
  const noUrl = await I.syncUnitIcal(noUrlUnit.id, async () => new Response('', { status: 200 }));
  check('sync with no URL honestly reports not connected', !noUrl.ok && noUrl.error === 'no_url');

  // ---- SMTP: queued -> sent only with real config (fake local server) ----
  let received = '';
  const server = createServer((socket) => {
    socket.write('220 fake ESMTP\r\n');
    let inData = false;
    socket.on('data', (chunk) => {
      const text = chunk.toString();
      received += text;
      if (inData) {
        if (text.includes('\r\n.\r\n')) { inData = false; socket.write('250 OK queued\r\n'); }
        return;
      }
      for (const line of text.split('\r\n').filter(Boolean)) {
        if (line.startsWith('EHLO')) socket.write('250 fake\r\n');
        else if (line.startsWith('AUTH LOGIN')) socket.write('334 VXNlcm5hbWU6\r\n');
        else if (line.startsWith('MAIL FROM')) socket.write('250 OK\r\n');
        else if (line.startsWith('RCPT TO')) socket.write('250 OK\r\n');
        else if (line === 'DATA') { inData = true; socket.write('354 End with .\r\n'); }
        else if (line === 'QUIT') socket.write('221 Bye\r\n');
        else socket.write('235 OK\r\n'); // AUTH user/pass lines
      }
    });
  });
  await new Promise<void>((res) => server.listen(0, '127.0.0.1', res));
  const port = (server.address() as any).port;
  await setSetting('smtp_host', '127.0.0.1'); await setSetting('smtp_port', String(port));
  await setSetting('smtp_user', 'mailer'); await setSetting('smtp_from', 'reservations@centrico.example');
  process.env.SMTP_PASSWORD = 'fake-pass';
// Ultimate hardening: plaintext AUTH refused by default; fake local
// SMTP has no STARTTLS, so opt in explicitly (non-production only).
process.env.SMTP_ALLOW_PLAINTEXT = '1';
  check('smtp configured only with host+user+from+env password', (await N.smtpConfig()).configured);
  const sm = await mk('centrico-2', '+212600000701', '2027-12-01', '2027-12-03',
    { email: 'smtp-guest@example.com' });
  const queued = await db.prepare(
    `SELECT status FROM notification_logs WHERE channel='email' AND recipient='smtp-guest@example.com'`)
    .get() as any;
  check('email queued (not claimed sent) before flush', queued.status === 'queued');
  const flush = await N.flushEmailQueue(db);
  const afterFlush = await db.prepare(
    `SELECT status FROM notification_logs WHERE channel='email' AND recipient='smtp-guest@example.com'`)
    .get() as any;
  check('email sent after SMTP acceptance, message received by server',
    flush.sent >= 1 && afterFlush.status === 'sent' &&
    received.includes('smtp-guest@example.com') && received.includes(sm.reference),
    JSON.stringify(flush));
  delete process.env.SMTP_PASSWORD;
  server.close();

  // ---- legacy DB migration (pre-Phase-2 schema) ----
  const legacyPath = join(mkdtempSync(join(tmpdir(), 'centrico-legacy-')), 'legacy.db');
  const legacy = new DatabaseSync(legacyPath);
  legacy.exec(`
    CREATE TABLE properties (id INTEGER PRIMARY KEY, slug TEXT, name TEXT, address TEXT);
    CREATE TABLE accommodation_units (id INTEGER PRIMARY KEY, property_id INTEGER, slug TEXT,
      name TEXT, ical_import_url TEXT, ical_export_token TEXT);
    CREATE TABLE unit_photos (id INTEGER PRIMARY KEY, unit_id INTEGER, url TEXT,
      alt TEXT DEFAULT '', sort_order INTEGER DEFAULT 0);
    CREATE TABLE guests (id INTEGER PRIMARY KEY, full_name TEXT, phone TEXT, email TEXT);
    CREATE TABLE reservations (id INTEGER PRIMARY KEY AUTOINCREMENT, reference TEXT UNIQUE,
      unit_id INTEGER, guest_id INTEGER, check_in TEXT, check_out TEXT,
      adults INTEGER DEFAULT 1, children INTEGER DEFAULT 0, nights INTEGER, total_mad INTEGER,
      status TEXT DEFAULT 'PENDING_ADMIN_CONFIRMATION'
        CHECK (status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','CONFIRMED','REJECTED','CANCELLED')),
      source TEXT DEFAULT 'website', special_requests TEXT DEFAULT '', hold_expires_at TEXT,
      created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE reservation_status_history (id INTEGER PRIMARY KEY AUTOINCREMENT,
      reservation_id INTEGER NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
      from_status TEXT, to_status TEXT NOT NULL, actor TEXT DEFAULT 'system',
      note TEXT DEFAULT '', created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE payments (id INTEGER PRIMARY KEY AUTOINCREMENT,
      reservation_id INTEGER NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
      amount_mad INTEGER, method TEXT DEFAULT 'cash_at_arrival'
        CHECK (method IN ('cash_at_arrival','card_at_arrival','bank_transfer','online_future')),
      status TEXT DEFAULT 'due_at_arrival'
        CHECK (status IN ('due_at_arrival','paid','partially_paid','refunded','waived')),
      recorded_by TEXT, paid_at TEXT, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE notification_logs (id INTEGER PRIMARY KEY AUTOINCREMENT,
      reservation_id INTEGER REFERENCES reservations(id) ON DELETE SET NULL,
      channel TEXT, recipient TEXT DEFAULT '', subject TEXT DEFAULT '', body TEXT DEFAULT '',
      status TEXT DEFAULT 'logged_only' CHECK (status IN ('logged_only','sent','failed')),
      created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT DEFAULT '');
    INSERT INTO properties VALUES (1,'centrico-1','CENTRICO 1','Av Tarik Ibn Ziad N°64, Idrissia');
    INSERT INTO accommodation_units VALUES (1,1,'centrico-1','Centrico 1',NULL,'tok');
    INSERT INTO guests VALUES (1,'Legacy Guest','+212600000999','legacy@example.com');
    INSERT INTO reservations(reference,unit_id,guest_id,check_in,check_out,nights,total_mad,status)
      VALUES ('CTR-LEGACY',1,1,'2027-01-01','2027-01-03',2,1370,'CONFIRMED');
    INSERT INTO payments(reservation_id,amount_mad,method,status,paid_at)
      VALUES (1,1370,'cash_at_arrival','paid',datetime('now'));
    INSERT INTO reservation_status_history(reservation_id,from_status,to_status)
      VALUES (1,'PENDING_ADMIN_CONFIRMATION','CONFIRMED');
    INSERT INTO notification_logs(reservation_id,channel,recipient,subject,status)
      VALUES (1,'email','legacy@example.com','old','logged_only');
  `);
  // ensurePhase2Schema is once-per-process for the main DB; run its DDL path on
  // the legacy handle by temporarily exercising the exported migration via a
  // fresh module instance is not possible, so assert through a child process.
  legacy.close();
  const child = execSync(
    `npx tsx -e "import('./lib/notify.ts').then(async (m) => {
       const { DatabaseSync } = await import('node:sqlite');
       const d = new DatabaseSync(process.env.LEGACY_DB);
       d.exec('PRAGMA foreign_keys=ON');
       m.ensurePhase2Schema(d);
       m.ensurePhase2Schema(d);
       const r = d.prepare('SELECT status, payment_status, internal_notes FROM reservations').get();
       const p = d.prepare('SELECT kind, payment_date FROM payments').get();
       const n = d.prepare('SELECT event, status FROM notification_logs').get();
       d.prepare(\\"UPDATE reservations SET status='CHECKED_IN' WHERE reference='CTR-LEGACY'\\").run();
       console.log(JSON.stringify({ r, p, n }));
     })"`,
    { env: { ...process.env, LEGACY_DB: legacyPath }, encoding: 'utf8' });
  const mig = JSON.parse(child.trim().split('\n').pop()!);
  check('legacy migration: data preserved, kind/payment_status backfilled, new status allowed',
    mig.r.status === 'CONFIRMED' && mig.r.payment_status === 'paid_at_arrival' &&
    mig.r.internal_notes === '' && mig.p.kind === 'payment' && !!mig.p.payment_date &&
    mig.n.status === 'logged_only', child);

  console.log(results.join('\n'));
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
