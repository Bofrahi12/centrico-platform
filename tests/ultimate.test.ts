// Ultimate backend suite (2026-12-12): feature flags OFF by default,
// hybrid instant booking gating, mock payment intents + signed/idempotent
// webhooks, roles v2 matrix, hardening (reference, iCal SSRF, SMTP TLS,
// CSV), promo/add-ons, alternative-unit flow, sync jobs/mapping,
// consent-gated automation, marketing module privacy.
// Usage: npm run test:ultimate  (fresh temp SQLite DB, seeded)
import { execSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-ultimate-')), 'test.db');
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'test-password-123';
process.env.PAYMENT_WEBHOOK_SECRET = 'ultimate-test-webhook-secret';
delete process.env.PAYMENT_PROVIDER;
delete process.env.SMTP_ALLOW_PLAINTEXT;
delete process.env.SMTP_PASSWORD;

let pass = 0, fail = 0;
const results: string[] = [];
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; results.push(`PASS  ${name}`); }
  else { fail++; results.push(`FAIL  ${name} ${detail}`); }
}

async function main() {
  execSync('npx tsx scripts/seed.ts', { stdio: 'pipe', env: process.env });
  const { getDb, setSetting } = await import('../lib/db');
  const B = await import('../lib/booking');
  const F = await import('../lib/flags');
  const P = await import('../lib/permissions');
  const PAY = await import('../lib/payments');
  const PI = await import('../lib/payment-intents');
  const I = await import('../lib/ical');
  const CH = await import('../lib/channel');
  const MK = await import('../lib/marketing');
  const N = await import('../lib/notify');
  const S = await import('../lib/security');
  const db = getDb();
  const guest = (n: number) => ({
    fullName: `Guest ${n}`, phone: `+2126000010${String(n).padStart(2, '0')}`,
    email: `guest${n}@test.local`, consent: true,
  });

  // ---- 1. Flags ship OFF; manual approval + pay on arrival default ----
  const flags0 = await F.getFlags(db);
  check('flags default OFF (instant/online/deposit)',
    !flags0.instant_booking_enabled && !flags0.online_payment_enabled &&
    !flags0.deposit_enabled, JSON.stringify(flags0));
  const flagRows = await db.prepare(
    'SELECT COUNT(*) n FROM feature_flags WHERE enabled = 1').get() as any;
  check('feature_flags table seeded with none enabled', flagRows.n === 0);

  const r1 = await B.createBookingRequest({
    unitSlug: 'centrico-3', checkIn: '2028-01-10', checkOut: '2028-01-12',
    adults: 2, children: 0, ...guest(1),
  });
  const row1 = await db.prepare('SELECT * FROM reservations WHERE reference = ?')
    .get(r1.reference) as any;
  check('default booking pending + 64-bit reference + request mode',
    r1.status === 'PENDING_ADMIN_CONFIRMATION' && r1.bookingMode === 'request' &&
    /^CTR-[0-9A-F]{16}$/.test(r1.reference));
  check('quote snapshot persisted',
    Boolean(row1.quote_snapshot_json) &&
    JSON.parse(row1.quote_snapshot_json).bookingMode === 'request');

  // ---- 2. Instant ON but price unverified -> still manual pending ----
  await F.setFlag(db, 'instant_booking_enabled', true, 'test');
  const r2 = await B.createBookingRequest({
    unitSlug: 'centrico-3', checkIn: '2028-02-10', checkOut: '2028-02-12',
    adults: 2, children: 0, ...guest(2),
  });
  check('instant blocked when price unverified', r2.status === 'PENDING_ADMIN_CONFIRMATION');

  // ---- 3. Instant ON + verified price + pay-on-arrival -> CONFIRMED ----
  await db.prepare("UPDATE accommodation_units SET price_verified = 1 WHERE slug = 'centrico-2'").run();
  const r3 = await B.createBookingRequest({
    unitSlug: 'centrico-2', checkIn: '2028-03-10', checkOut: '2028-03-12',
    adults: 2, children: 0, ...guest(3),
  });
  check('instant confirms when flag+verified+rules+payment satisfied',
    r3.status === 'CONFIRMED' && r3.bookingMode === 'instant', JSON.stringify(r3.status));
  let doubleBlocked = false;
  try {
    await B.createBookingRequest({
      unitSlug: 'centrico-2', checkIn: '2028-03-10', checkOut: '2028-03-12',
      adults: 2, children: 0, ...guest(4),
    });
  } catch (e: any) { doubleBlocked = e.code === 'UNAVAILABLE'; }
  check('instant-confirmed dates cannot double-book', doubleBlocked);

  // ---- 4. Deposit required but no provider -> manual pending fallback ----
  await F.setFlag(db, 'deposit_enabled', true, 'test');
  await db.prepare("UPDATE accommodation_units SET price_verified = 1 WHERE slug = 'centrico-4'").run();
  const r4 = await B.createBookingRequest({
    unitSlug: 'centrico-4', checkIn: '2028-04-10', checkOut: '2028-04-12',
    adults: 2, children: 0, ...guest(5),
  });
  check('deposit required + no provider falls back to pending (never unpaid instant)',
    r4.status === 'PENDING_ADMIN_CONFIRMATION' && !r4.paymentIntent);

  // ---- 5. Mock provider: AWAITING_PAYMENT -> signed webhook -> CONFIRMED ----
  process.env.PAYMENT_PROVIDER = 'mock';
  await db.prepare("UPDATE accommodation_units SET price_verified = 1 WHERE slug = 'centrico-1'").run();
  const r5 = await B.createBookingRequest({
    unitSlug: 'centrico-1', checkIn: '2028-05-10', checkOut: '2028-05-12',
    adults: 2, children: 0, ...guest(6),
  });
  check('instant+deposit+mock -> AWAITING_PAYMENT with intent',
    r5.status === 'AWAITING_PAYMENT' && Boolean(r5.paymentIntent) &&
    r5.paymentIntent!.purpose === 'deposit' && r5.paymentIntent!.amount_mad > 0,
    JSON.stringify({ status: r5.status, intent: r5.paymentIntent }));
  const intent = r5.paymentIntent!;
  const payload = {
    eventId: 'evt-ultimate-1', type: 'payment.succeeded',
    intentRef: intent.provider_ref, amountMad: intent.amount_mad, currency: 'MAD',
  };
  const raw = JSON.stringify(payload);
  const badSig = await PAY.processWebhook('mock', raw, 'deadbeef');
  const stillAwaiting = await db.prepare('SELECT status FROM reservations WHERE reference = ?')
    .get(r5.reference) as any;
  check('webhook bad signature rejected, status untouched',
    badSig.rejected === 'bad_signature' && stillAwaiting.status === 'AWAITING_PAYMENT');
  const mismatchPayload = { ...payload, eventId: 'evt-ultimate-2', amountMad: intent.amount_mad + 1 };
  const mismatchRaw = JSON.stringify(mismatchPayload);
  const mismatch = await PAY.processWebhook('mock', mismatchRaw,
    PI.signWebhookPayload(mismatchRaw, process.env.PAYMENT_WEBHOOK_SECRET!));
  check('webhook amount mismatch rejected', mismatch.rejected === 'amount_mismatch');
  const okHook = await PAY.processWebhook('mock', raw,
    PI.signWebhookPayload(raw, process.env.PAYMENT_WEBHOOK_SECRET!));
  const afterHook = await db.prepare(
    'SELECT status, payment_status FROM reservations WHERE reference = ?')
    .get(r5.reference) as any;
  check('signed webhook confirms + deposit_paid (statuses separate)',
    okHook.ok && afterHook.status === 'CONFIRMED' &&
    afterHook.payment_status === 'deposit_paid', JSON.stringify({afterHook, okHook}));
  const dupHook = await PAY.processWebhook('mock', raw,
    PI.signWebhookPayload(raw, process.env.PAYMENT_WEBHOOK_SECRET!));
  const onlinePayments = await db.prepare(
    `SELECT COUNT(*) n FROM payments p JOIN reservations r ON r.id = p.reservation_id
     WHERE r.reference = ? AND p.method = 'online' AND p.kind = 'payment'`)
    .get(r5.reference) as any;
  check('duplicate webhook is idempotent no-op (one payment row)',
    dupHook.duplicate === true && onlinePayments.n === 1);
  const receipt = await db.prepare(
    `SELECT rc.* FROM receipts rc JOIN reservations r ON r.id = rc.reservation_id
     WHERE r.reference = ?`).get(r5.reference) as any;
  check('receipt issued for online deposit', Boolean(receipt?.receipt_number));

  // Intent idempotency (admin-created, same key twice)
  const i1 = await PAY.createIntentForReservation({
    reference: r5.reference, purpose: 'balance', actor: 'test', idempotencyKey: 'bal-1',
  }).catch((e: any) => e);
  // balance purpose needs online_payment_enabled; enable then retry
  await F.setFlag(db, 'online_payment_enabled', true, 'test');
  const i2 = await PAY.createIntentForReservation({
    reference: r5.reference, purpose: 'balance', actor: 'test', idempotencyKey: 'bal-1',
  });
  const i3 = await PAY.createIntentForReservation({
    reference: r5.reference, purpose: 'balance', actor: 'test', idempotencyKey: 'bal-1',
  });
  check('intent creation idempotent on key', i2.id === i3.id && i2.amount_mad > 0,
    JSON.stringify({ i1: i1?.code, i2: i2.id, i3: i3.id }));

  // ---- 6. Flags OFF again: intents refused, bookings manual ----
  await F.setFlag(db, 'instant_booking_enabled', false, 'test');
  await F.setFlag(db, 'online_payment_enabled', false, 'test');
  await F.setFlag(db, 'deposit_enabled', false, 'test');
  let flagOff = false;
  try {
    await PAY.createIntentForReservation(
      { reference: r5.reference, purpose: 'deposit', actor: 'test' });
  } catch (e: any) { flagOff = e.code === 'FLAG_OFF'; }
  check('intent creation refused when flags OFF', flagOff);

  // ---- 7. Roles v2 matrix ----
  check('reception: no iCal secrets / CRM / revenue / mutations',
    !P.hasPermission('staff', 'units:secrets') &&
    !P.hasPermission('staff', 'clients:read') &&
    !P.hasPermission('staff', 'revenue:read') &&
    !P.hasPermission('staff', 'reservations:mutate') &&
    !P.hasPermission('staff', 'notifications:manual_sent') &&
    P.hasPermission('staff', 'reservations:read'));
  check('marketing: leads/campaigns only, no reservations mutation/pricing',
    P.hasPermission('marketing', 'marketing:read') &&
    P.hasPermission('marketing', 'campaigns:mutate') &&
    !P.hasPermission('marketing', 'reservations:mutate') &&
    !P.hasPermission('marketing', 'reservations:read') &&
    !P.hasPermission('marketing', 'pricing:mutate') &&
    !P.hasPermission('marketing', 'revenue:read'));
  check('manager: operations but not users/flags; owner: all',
    P.hasPermission('admin', 'reservations:mutate') &&
    !P.hasPermission('admin', 'users:manage') &&
    !P.hasPermission('admin', 'flags:mutate') &&
    P.hasPermission('owner', 'flags:mutate') &&
    P.hasPermission('owner', 'users:manage'));
  await db.prepare(
    "INSERT INTO admin_users(email, password_hash, role) VALUES('mkt@test.local','x','marketing')").run();
  check('marketing role accepted by DB CHECK', true);

  // ---- 8. Hardening: CSV, iCal SSRF/redirect/body, SMTP TLS ----
  check('csv formula injection neutralized',
    S.csvCell('=2+5').startsWith('"\'=') && S.csvCell(' @SUM(A1)').includes("'") &&
    S.csvCell('normal') === '"normal"');
  check('ical url guard rejects private/decimal-ip/http',
    !S.validateIcalUrl('https://127.0.0.1/cal.ics').ok &&
    !S.validateIcalUrl('https://2130706433/cal.ics').ok &&
    !S.validateIcalUrl('http://example.com/cal.ics').ok &&
    S.validateIcalUrl('https://ical.booking.com/v1/export?t=x').ok);
  const ics = 'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:u1\r\nDTSTART;VALUE=DATE:20280101\r\nDTEND;VALUE=DATE:20280103\r\nEND:VEVENT\r\nEND:VCALENDAR';
  let redirectBlocked = false;
  try {
    await I.fetchIcalSafely('https://example.com/cal.ics', async () =>
      new Response(null, { status: 302, headers: { location: 'https://127.0.0.1/admin' } }));
  } catch { redirectBlocked = true; }
  check('ical redirect to private host blocked per-hop', redirectBlocked);
  let bodyBlocked = false;
  try {
    await I.fetchIcalSafely('https://example.com/cal.ics', async () =>
      new Response('BEGIN:VCALENDAR' + 'x'.repeat(I.ICAL_MAX_BYTES + 10), { status: 200 }));
  } catch { bodyBlocked = true; }
  check('ical oversized body blocked', bodyBlocked);
  let htmlBlocked = false;
  try {
    await I.fetchIcalSafely('https://example.com/cal.ics', async () =>
      new Response('<html>login</html>',
        { status: 200, headers: { 'content-type': 'text/html' } }));
  } catch { htmlBlocked = true; }
  check('ical HTML error page rejected', htmlBlocked);
  const goodIcs = await I.fetchIcalSafely('https://example.com/cal.ics',
    async () => new Response(ics, { status: 200 }));
  check('valid ical fetched', goodIcs.includes('BEGIN:VCALENDAR'));

  // SMTP: server without STARTTLS must never receive AUTH/credentials.
  let smtpReceived = '';
  const smtpServer = createServer((socket) => {
    socket.write('220 fake ESMTP\r\n');
    socket.on('data', (chunk) => {
      smtpReceived += chunk.toString();
      for (const line of chunk.toString().split('\r\n').filter(Boolean)) {
        if (line.startsWith('EHLO')) socket.write('250 fake\r\n');
        else socket.write('250 OK\r\n');
      }
    });
  });
  await new Promise<void>((res) => smtpServer.listen(0, '127.0.0.1', res));
  const smtpPort = (smtpServer.address() as any).port;
  await setSetting('smtp_host', '127.0.0.1');
  await setSetting('smtp_port', String(smtpPort));
  await setSetting('smtp_user', 'mailer');
  await setSetting('smtp_from', 'reservations@centrico.example');
  process.env.SMTP_PASSWORD = 'super-secret-test';
  await B.createBookingRequest({
    unitSlug: 'centrico-3', checkIn: '2028-06-10', checkOut: '2028-06-12',
    adults: 2, children: 0, ...guest(7),
  });
  const flush = await N.flushEmailQueue(db);
  check('smtp plaintext AUTH refused (no credentials on wire)',
    flush.failed >= 1 && !smtpReceived.includes('AUTH') &&
    !smtpReceived.includes(Buffer.from('super-secret-test').toString('base64')),
    JSON.stringify(flush));
  delete process.env.SMTP_PASSWORD;
  await setSetting('smtp_host', '');
  smtpServer.close();

  // ---- 9. Promo + add-ons ----
  await db.prepare(
    `INSERT INTO promo_codes(code, discount_type, discount_value, active, created_by)
     VALUES('WELCOME10','percent',10,1,'test')`).run();
  const addon = await db.prepare(
    `INSERT INTO addon_services(slug, name, price_mad, price_unit, active)
     VALUES('breakfast','Petit-déjeuner',80,'per_stay',1)`).run();
  const unit1 = await B.getUnitBySlug('centrico-1');
  const baseQuote = await B.quotePrice(db, unit1!, '2028-07-10', '2028-07-12');
  const r6 = await B.createBookingRequest({
    unitSlug: 'centrico-1', checkIn: '2028-07-10', checkOut: '2028-07-12',
    adults: 2, children: 0, promoCode: 'welcome10',
    addons: [{ id: Number(addon.lastInsertRowid), quantity: 1 }], ...guest(8),
  });
  const expectedDiscount = Math.round((baseQuote.totalMad as number) * 0.1);
  check('promo + addon priced into total + snapshot',
    r6.quote.discountMad === expectedDiscount &&
    r6.quote.addonsTotalMad === 80 &&
    r6.quote.totalMad === (baseQuote.totalMad as number) - expectedDiscount + 80,
    JSON.stringify(r6.quote));
  const promoRow = await db.prepare(
    "SELECT used_count FROM promo_codes WHERE code = 'WELCOME10'").get() as any;
  check('promo used_count incremented once', promoRow.used_count === 1);
  let promoRejected = false;
  try {
    await B.createBookingRequest({
      unitSlug: 'centrico-1', checkIn: '2028-08-10', checkOut: '2028-08-12',
      adults: 2, children: 0, promoCode: 'NOPE', ...guest(9),
    });
  } catch (e: any) { promoRejected = e.code === 'PROMO_INVALID'; }
  check('invalid promo rejected', promoRejected);

  // ---- 10. Alternative-unit offer/accept + no-show + cancellation fee ----
  const alt = await B.offerAlternativeUnit(r1.reference, 'centrico-5', 'Vue mer', 'test');
  const accepted = await B.acceptAlternativeUnit(r1.reference, 'test');
  const moved = await db.prepare(
    `SELECT u.slug FROM reservations r JOIN accommodation_units u ON u.id = r.unit_id
     WHERE r.reference = ?`).get(r1.reference) as any;
  check('alternative offer + accept moves booking',
    alt.alternativeUnitSlug === 'centrico-5' && accepted.unitSlug === 'centrico-5' &&
    moved.slug === 'centrico-5');
  await setSetting('cancellation_free_days', '7');
  await setSetting('cancellation_late_fee_percent', '50');
  await setSetting('no_show_fee_percent', '100');
  const soon = new Date(Date.now() + 2 * 86400_000).toISOString().slice(0, 10);
  const soonOut = new Date(Date.now() + 4 * 86400_000).toISOString().slice(0, 10);
  const r7 = await B.createBookingRequest({
    unitSlug: 'centrico-2', checkIn: soon, checkOut: soonOut,
    adults: 2, children: 0, ...guest(10),
  });
  await B.decideReservation(r7.reference, 'approve', 'test');
  const cancelled = await B.decideReservation(r7.reference, 'cancel', 'test');
  check('late cancellation fee from configured rules',
    cancelled.cancellationFeeMad > 0, JSON.stringify(cancelled));
  const r8 = await B.createBookingRequest({
    unitSlug: 'centrico-2', checkIn: '2028-09-10', checkOut: '2028-09-12',
    adults: 2, children: 0, ...guest(11),
  });
  await B.decideReservation(r8.reference, 'approve', 'test');
  const noShow = await B.decideReservation(r8.reference, 'no_show', 'test');
  check('no-show transition + fee', noShow.to === 'NO_SHOW' && noShow.cancellationFeeMad > 0);

  // ---- 11. Sync jobs / mapping / alerts ----
  const unit3 = await B.getUnitBySlug('centrico-3');
  await db.prepare('UPDATE accommodation_units SET ical_airbnb_url = ? WHERE id = ?')
    .run('https://www.airbnb.com/calendar/ical/test.ics', unit3!.id);
  const jobOut = await CH.runSyncJob({
    unitId: unit3!.id, trigger: 'manual', actor: 'test',
    fetchImpl: async () => new Response(ics, { status: 200 }),
  });
  check('sync job recorded succeeded', jobOut.job.status === 'succeeded');
  const failJob = await CH.runSyncJob({
    unitId: unit3!.id, trigger: 'scheduled', actor: 'test',
    fetchImpl: async () => { throw new Error('network down'); },
  });
  check('failed sync job schedules retry',
    failJob.job.status === 'failed' && Boolean(failJob.job.next_retry_at));
  const mapping = await CH.mappingCompleteness(db);
  check('mapping completeness reports missing channels',
    mapping.totalUnits === 17 && mapping.completeUnits < mapping.totalUnits &&
    mapping.units.some((u) => u.missing.length > 0));
  const alerts = await CH.listSyncAlerts(db, true);
  check('sync failure raised an open alert', alerts.length >= 1);
  if (alerts.length)
    check('alert acknowledgement works',
      await CH.acknowledgeSyncAlert(alerts[0].id, 'test'));

  // ---- 12. Automation consent gate ----
  const r9 = await B.createBookingRequest({
    unitSlug: 'centrico-3', checkIn: '2028-10-10', checkOut: '2028-10-12',
    adults: 2, children: 0, ...guest(12),
  });
  await db.prepare(
    "UPDATE reservations SET hold_expires_at = '2020-01-01T00:00:00.000Z' WHERE reference = ?")
    .run(r9.reference);
  await B.expirePendingReservations(db);
  await N.runAutomationQueue(db);
  const skipped = await db.prepare(
    `SELECT status, consent_verified FROM automation_jobs
     WHERE job_type = 'abandoned_follow_up' AND dedupe_key = ?`)
    .get(`abandoned:${(await db.prepare('SELECT id FROM reservations WHERE reference = ?')
      .get(r9.reference) as any).id}`) as any;
  check('abandoned follow-up skipped without marketing consent',
    skipped?.status === 'skipped' && Number(skipped.consent_verified) === 0,
    JSON.stringify(skipped));
  const r10 = await B.createBookingRequest({
    unitSlug: 'centrico-3', checkIn: '2028-11-10', checkOut: '2028-11-12',
    adults: 2, children: 0, marketingConsent: true, ...guest(13),
  });
  await db.prepare(
    "UPDATE reservations SET hold_expires_at = '2020-01-01T00:00:00.000Z' WHERE reference = ?")
    .run(r10.reference);
  await B.expirePendingReservations(db);
  await N.runAutomationQueue(db);
  const queued = await db.prepare(
    `SELECT status, consent_verified FROM automation_jobs
     WHERE job_type = 'abandoned_follow_up' AND status = 'queued'`).get() as any;
  check('abandoned follow-up queued only with consent',
    Boolean(queued) && Number(queued.consent_verified) === 1);

  // ---- 13. Marketing module privacy + campaigns ----
  await db.prepare(
    `INSERT INTO marketing_campaigns(name, utm_source, utm_medium, utm_campaign, created_by)
     VALUES('Test campagne','google','cpc','ete-2028','test')`).run();
  const marketing = await MK.marketingModule(db);
  const leadJson = JSON.stringify(marketing.recentLeads);
  check('marketing leads carry no guest PII',
    !leadJson.includes('@test.local') && !leadJson.includes('+2126000'));
  check('marketing campaigns + conversion present',
    marketing.campaigns.length >= 1 && marketing.totals.requests >= 1);

  // ---- 14. Manual payment receipt ----
  const paid = await B.recordPayment(r6.reference,
    { kind: 'payment', amountMad: 100, method: 'cash' }, 'test');
  check('manual payment issues receipt', Boolean(paid.receiptNumber));


  // ---- 15. Guest notification language (integration 2026-12-12) ----
  check('stayDateMessage es (shim removed, backend owns ES)',
    B.stayDateMessage('PAST_CHECKIN', 'es').includes('pasado') &&
    B.stayDateMessage('PAST_CHECKIN', 'xx').includes('passé'));
  const notifFor = async (reference: string, event: string, channel = 'email') =>
    db.prepare(
      `SELECT n.subject, n.body FROM notification_logs n
       JOIN reservations r ON r.id = n.reservation_id
       WHERE r.reference = ? AND n.event = ? AND n.channel = ?
       ORDER BY n.id DESC LIMIT 1`).get(reference, event, channel) as any;

  const rEs = await B.createBookingRequest({
    unitSlug: 'centrico-3', checkIn: '2029-01-10', checkOut: '2029-01-12',
    adults: 2, children: 0, lang: 'es', ...guest(21),
  });
  const rowEs = await db.prepare('SELECT lang FROM reservations WHERE reference = ?')
    .get(rEs.reference) as any;
  const ackEs = await notifFor(rEs.reference, 'new_request');
  check('ES booking persists lang + Spanish acknowledgment',
    rowEs.lang === 'es' && /espera de confirmación/.test(ackEs?.subject ?? '') &&
    /Pago a la llegada/.test(ackEs?.body ?? ''), JSON.stringify(ackEs));
  await B.decideReservation(rEs.reference, 'approve', 'test');
  const confEs = await notifFor(rEs.reference, 'approved');
  check('ES confirmation in Spanish',
    /Reserva confirmada/.test(confEs?.subject ?? ''), JSON.stringify(confEs));

  const rAr = await B.createBookingRequest({
    unitSlug: 'centrico-3', checkIn: '2029-02-10', checkOut: '2029-02-12',
    adults: 2, children: 0, lang: 'ar', ...guest(22),
  });
  await B.decideReservation(rAr.reference, 'reject', 'test');
  const rejAr = await notifFor(rAr.reference, 'rejected');
  check('AR rejection in Arabic',
    /طلبكم/.test(rejAr?.subject ?? '') && /واتساب/.test(rejAr?.body ?? ''),
    JSON.stringify(rejAr));

  const rFr = await B.createBookingRequest({
    unitSlug: 'centrico-3', checkIn: '2029-03-10', checkOut: '2029-03-12',
    adults: 2, children: 0, ...guest(23),
  });
  const rowFr = await db.prepare('SELECT lang FROM reservations WHERE reference = ?')
    .get(rFr.reference) as any;
  const ackFr = await notifFor(rFr.reference, 'new_request');
  check('no lang defaults to fr + French acknowledgment (legacy behaviour)',
    rowFr.lang === 'fr' && /en attente de confirmation/.test(ackFr?.subject ?? ''));

  const rExp = await B.createBookingRequest({
    unitSlug: 'centrico-3', checkIn: '2029-04-10', checkOut: '2029-04-12',
    adults: 2, children: 0, lang: 'es', ...guest(24),
  });
  await db.prepare(
    "UPDATE reservations SET hold_expires_at = '2020-01-01T00:00:00.000Z' WHERE reference = ?")
    .run(rExp.reference);
  await B.expirePendingReservations(db);
  const expEs = await notifFor(rExp.reference, 'pending_expired');
  check('ES expired notice in Spanish',
    /ha caducado/.test(expEs?.subject ?? ''), JSON.stringify(expEs));

  // Pre-arrival + post-stay sweep copy follows stored lang.
  const isoDay = (offset: number) =>
    new Date(Date.now() + offset * 86400_000).toISOString().slice(0, 10);
  const rPre = await B.createBookingRequest({
    unitSlug: 'centrico-3', checkIn: isoDay(1), checkOut: isoDay(3),
    adults: 2, children: 0, lang: 'es', ...guest(25),
  });
  await B.decideReservation(rPre.reference, 'approve', 'test');
  await N.runNotificationSweep(db, isoDay(0));
  const preEs = await notifFor(rPre.reference, 'pre_arrival', 'whatsapp');
  check('ES pre-arrival queued in Spanish',
    /llegada mañana/.test(preEs?.subject ?? ''), JSON.stringify(preEs));
  await db.prepare(
    "UPDATE reservations SET status = 'CHECKED_OUT', check_in = ?, check_out = ? WHERE reference = ?")
    .run(isoDay(-2), isoDay(0), rPre.reference);
  await N.runNotificationSweep(db, isoDay(0));
  const postEs = await notifFor(rPre.reference, 'post_stay_review', 'whatsapp');
  check('ES post-stay queued in Spanish',
    /Gracias por su estancia/.test(postEs?.subject ?? ''), JSON.stringify(postEs));

  console.log(results.join('\n'));
  console.log(`\nultimate: ${pass} pass, ${fail} fail`);
  if (fail) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
