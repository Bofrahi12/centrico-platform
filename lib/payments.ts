import { getDb, tx, type Db } from './db';
import { getFlags, depositPercent } from './flags';
import {
  checkoutGate, insertIntent, providerStatus, signWebhookPayload, verifyWebhookSignature,
  type PaymentIntentRow, type PaymentPurpose,
} from './payment-intents';
import {
  derivePaymentStatus, paymentSummary, refreshPaymentStatus, todayCasablanca,
} from './booking';
import { ensurePhase2Schema, notify } from './notify';
import { issueReceiptForPayment } from './receipts';

// ---------------------------------------------------------------------------
// Online payment service (Ultimate backend). Disabled-by-default: every
// entry point re-checks the flags + provider usability, so flipping a flag
// off immediately stops new intents and webhook-driven confirmations.
//
// Webhook design (provider-agnostic, per research doc §3.9):
//   * server-to-server notification is the source of truth, never the
//     browser return URL;
//   * HMAC-SHA256 signature over the RAW body (PAYMENT_WEBHOOK_SECRET),
//     constant-time compare; unsigned/badly-signed events are recorded
//     and rejected without touching any status;
//   * idempotency: UNIQUE(provider, event_id) in payment_webhook_events —
//     a duplicate delivery is a no-op returning duplicate:true;
//   * amount + currency + intent reference are checked server-side
//     against the intent row; mismatches change nothing;
//   * booking status and payment status stay separate: success records
//     money + receipt and updates payment_status; the booking itself is
//     confirmed only from AWAITING_PAYMENT while instant booking is ON.
//     If the flag was turned off meanwhile, a paid booking returns to
//     PENDING for the admin decision (money recorded, approval manual).
// The only provider implemented is the labelled mock (lib/payment-intents).
// ---------------------------------------------------------------------------

export interface WebhookPayload {
  eventId: string;
  type: 'payment.succeeded' | 'payment.failed' | 'payment.refunded';
  intentRef: string;      // provider_ref of the intent
  amountMad: number;
  currency: string;
}

function coded(message: string, code: string) {
  return Object.assign(new Error(message), { code });
}

/** Create a payment intent for an existing reservation (admin action, or
 *  guest retry). Gates: relevant flag ON, provider usable, priced total
 *  for deposit/full computation, reservation in a payable state. */
export async function createIntentForReservation(input: {
  reference: string; purpose: PaymentPurpose; amountMad?: number;
  actor: string; idempotencyKey?: string;
}): Promise<PaymentIntentRow> {
  await ensurePhase2Schema();
  const db = getDb();
  const flags = await getFlags(db);
  if (input.purpose === 'deposit' && !flags.deposit_enabled)
    throw coded('Acompte en ligne désactivé (flag deposit_enabled OFF).', 'FLAG_OFF');
  if (input.purpose !== 'deposit' && !flags.online_payment_enabled)
    throw coded('Paiement en ligne désactivé (flag online_payment_enabled OFF).', 'FLAG_OFF');
  // Hard checkout gate: no intent without a checkout the guest can open.
  const gate = await checkoutGate(db, flags);
  if (!gate.ready || !gate.usable)
    throw coded(gate.reason, 'CHECKOUT_NOT_READY');
  return tx(async (d) => {
    const r = await d.prepare('SELECT * FROM reservations WHERE reference = ? FOR UPDATE')
      .get(input.reference) as any;
    if (!r) throw coded('Réservation introuvable', 'NOT_FOUND');
    if (['REJECTED', 'CANCELLED', 'EXPIRED', 'NO_SHOW', 'COMPLETED'].includes(r.status))
      throw coded('Paiement impossible sur cette réservation.', 'INVALID_TRANSITION');
    const summary = await paymentSummary(d, r.id);
    let amount: number | undefined = input.amountMad;
    if (amount == null) {
      if (r.total_mad == null)
        throw coded('Prix non vérifié : impossible de calculer un montant en ligne.',
          'PRICE_UNVERIFIED');
      amount = input.purpose === 'deposit'
        ? Math.max(1, Math.ceil(r.total_mad * (await depositPercent(d)) / 100))
        : input.purpose === 'balance'
          ? Math.max(0, r.total_mad - summary.paidNetMad)
          : r.total_mad;
    }
    if (amount == null || !Number.isInteger(amount) || amount <= 0)
      throw coded('Montant invalide (entier > 0).', 'INVALID_AMOUNT');
    if (input.purpose === 'deposit' && r.deposit_due_mad == null)
      await d.prepare('UPDATE reservations SET deposit_due_mad = ? WHERE id = ?')
        .run(amount, r.id);
    const intent = await insertIntent(d, {
      reservationId: r.id, provider: gate.usable as string,
      purpose: input.purpose, amountMad: amount, actor: input.actor,
      idempotencyKey: input.idempotencyKey,
    });
    if (!intent.checkout_url)
      throw coded('Checkout indisponible : aucun lien de paiement produit.',
        'CHECKOUT_NOT_READY');
    return intent;
  });
}

export interface WebhookResult {
  ok: boolean; duplicate?: boolean; rejected?: string;
  intentId?: number; reservationStatus?: string; paymentStatus?: string;
}

/** Process one provider webhook. `rawBody` must be the exact bytes the
 *  provider signed. Never throws for provider-side problems: every
 *  outcome is recorded in payment_webhook_events and returned. */
export async function processWebhook(
  providerId: string, rawBody: string, signature: string | null,
): Promise<WebhookResult> {
  await ensurePhase2Schema();
  const db = getDb();
  const secret = process.env.PAYMENT_WEBHOOK_SECRET || '';
  const signatureValid = verifyWebhookSignature(rawBody, signature, secret);
  let payload: WebhookPayload | null = null;
  try { payload = JSON.parse(rawBody) as WebhookPayload; } catch { /* recorded below */ }
  const eventId = payload?.eventId && typeof payload.eventId === 'string'
    ? payload.eventId.slice(0, 160) : `invalid-${Date.now()}-${Math.random()}`;

  // Bad-signature deliveries are logged but must NOT claim the event id:
  // a provider retrying with a corrected signature (secret rotation)
  // reuses the same event id and must still be processed.
  if (!signatureValid) {
    await db.prepare(
      `INSERT OR IGNORE INTO payment_webhook_events(provider, event_id, event_type,
         payload_json, signature_valid, processed, result)
       VALUES(?,?,?,?,0,1,'rejected:bad_signature')`)
      .run(providerId, `${eventId}:bad-sig:${Date.now()}`, payload?.type ?? '',
        rawBody.slice(0, 4000));
    return { ok: false, rejected: 'bad_signature' };
  }
  // Idempotency gate: first valid delivery wins, duplicates are no-ops.
  const inserted = await db.prepare(
    `INSERT OR IGNORE INTO payment_webhook_events(provider, event_id, event_type,
       payload_json, signature_valid, result)
     VALUES(?,?,?,?,?,?)`)
    .run(providerId, eventId, payload?.type ?? '', rawBody.slice(0, 4000),
      signatureValid ? 1 : 0, 'received');
  if (Number(inserted.changes) === 0) return { ok: true, duplicate: true };
  const eventRowId = Number(inserted.lastInsertRowid);
  const finish = async (result: string, intentId?: number) => {
    await db.prepare(
      'UPDATE payment_webhook_events SET processed = 1, result = ?, intent_id = ? WHERE id = ?')
      .run(result, intentId ?? null, eventRowId);
  };

  if (!payload || !payload.intentRef || !Number.isInteger(payload.amountMad)) {
    await finish('rejected:malformed_payload');
    return { ok: false, rejected: 'malformed_payload' };
  }
  const intent = await db.prepare(
    'SELECT * FROM payment_intents WHERE provider = ? AND provider_ref = ?')
    .get(providerId, payload.intentRef) as PaymentIntentRow | undefined;
  if (!intent) {
    await finish('rejected:unknown_intent');
    return { ok: false, rejected: 'unknown_intent' };
  }
  if (payload.amountMad !== intent.amount_mad || payload.currency !== intent.currency) {
    await finish('rejected:amount_mismatch', intent.id);
    await notify(db, { reservationId: intent.reservation_id, channel: 'admin_dashboard',
      recipient: 'admin', event: 'payment_failed',
      subject: 'Webhook paiement rejeté (montant incohérent)',
      body: `Intent #${intent.id} : reçu ${payload.amountMad} ${payload.currency}, ` +
        `attendu ${intent.amount_mad} ${intent.currency}. Aucun statut modifié.` });
    return { ok: false, rejected: 'amount_mismatch', intentId: intent.id };
  }

  return tx(async (d) => {
    const cur = await d.prepare('SELECT * FROM payment_intents WHERE id = ? FOR UPDATE')
      .get(intent.id) as PaymentIntentRow;
    const r = await d.prepare('SELECT * FROM reservations WHERE id = ? FOR UPDATE')
      .get(cur.reservation_id) as any;
    const flags = await getFlags(d);
    let reservationStatus = r.status as string;

    if (payload!.type === 'payment.succeeded') {
      if (cur.status !== 'succeeded') {
        await d.prepare(`UPDATE payment_intents SET status='succeeded',
                    updated_at=datetime('now') WHERE id=?`).run(cur.id);
        const pay = await d.prepare(
          `INSERT INTO payments(reservation_id, amount_mad, kind, method, status,
             recorded_by, note, payment_date, paid_at, intent_id, provider, provider_ref)
           VALUES(?,?,'payment','online','paid',?,?,?,datetime('now'),?,?,?)`)
          .run(r.id, cur.amount_mad, `webhook:${providerId}`,
            providerId === 'mock' ? 'Paiement MOCK/TEST — aucun argent réel' : 'Paiement en ligne',
            todayCasablanca(), cur.id, providerId, cur.provider_ref);
        await issueReceiptForPayment(d, Number(pay.lastInsertRowid), `webhook:${providerId}`);
      }
      const paymentStatus = await refreshPaymentStatus(d, r.id);
      // Booking confirmation is a separate decision from money received.
      if (r.status === 'AWAITING_PAYMENT') {
        reservationStatus = flags.instant_booking_enabled
          ? 'CONFIRMED' : 'PENDING_ADMIN_CONFIRMATION';
        await d.prepare(`UPDATE reservations SET status = ?, hold_expires_at = ?,
                    updated_at = datetime('now') WHERE id = ?`)
          .run(reservationStatus,
            reservationStatus === 'CONFIRMED' ? null
              : new Date(Date.now() + 24 * 3600_000).toISOString(), r.id);
        await d.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,?,?,?,?)')
          .run(r.id, r.status, reservationStatus, `webhook:${providerId}`,
            reservationStatus === 'CONFIRMED'
              ? 'Paiement reçu : réservation instantanée confirmée.'
              : 'Paiement reçu mais confirmation immédiate désactivée : retour en attente de validation admin.');
      }
      if (r.status !== 'AWAITING_PAYMENT' && cur.status !== 'succeeded')
        await d.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,?,?,?,?)')
          .run(r.id, r.status, r.status, `webhook:${providerId}`,
            `Paiement en ligne reçu : ${cur.amount_mad} MAD (${cur.purpose}, ${providerId}).`);
      await notify(d, { reservationId: r.id, channel: 'admin_dashboard', recipient: 'admin',
        event: 'payment_received', subject: `Paiement reçu — ${r.reference}`,
        body: `${cur.amount_mad} MAD (${cur.purpose}, ${providerId}${providerId === 'mock' ? ' MOCK/TEST' : ''}). ` +
          `Statut réservation : ${reservationStatus}.` });
      await finish('processed:succeeded', cur.id);
      return { ok: true, intentId: cur.id, reservationStatus, paymentStatus };
    }

    if (payload!.type === 'payment.failed') {
      if (cur.status === 'requires_payment' || cur.status === 'processing')
        await d.prepare(`UPDATE payment_intents SET status='failed',
                    updated_at=datetime('now') WHERE id=?`).run(cur.id);
      await notify(d, { reservationId: r.id, channel: 'admin_dashboard', recipient: 'admin',
        event: 'payment_failed', subject: `Échec de paiement — ${r.reference}`,
        body: `Intent #${cur.id} (${cur.amount_mad} MAD) refusé/échoué chez ${providerId}. ` +
          'La réservation reste en attente jusqu’à expiration du délai.' });
      await finish('processed:failed', cur.id);
      return { ok: true, intentId: cur.id, reservationStatus };
    }

    if (payload!.type === 'payment.refunded') {
      const summary = await paymentSummary(d, r.id);
      const refundable = Math.min(cur.amount_mad, summary.paidNetMad);
      if (refundable > 0 && cur.status !== 'refunded') {
        const pay = await d.prepare(
          `INSERT INTO payments(reservation_id, amount_mad, kind, method, status,
             recorded_by, note, payment_date, paid_at, intent_id, provider, provider_ref)
           VALUES(?,?,'refund','online','refunded',?,?,?,datetime('now'),?,?,?)`)
          .run(r.id, -refundable, `webhook:${providerId}`,
            providerId === 'mock' ? 'Remboursement MOCK/TEST — aucun argent réel' : 'Remboursement en ligne',
            todayCasablanca(), cur.id, providerId, cur.provider_ref);
        await issueReceiptForPayment(d, Number(pay.lastInsertRowid), `webhook:${providerId}`);
        await d.prepare(`UPDATE payment_intents SET status=?,
                    updated_at=datetime('now') WHERE id=?`)
          .run(refundable >= cur.amount_mad ? 'refunded' : 'partially_refunded', cur.id);
      }
      if (refundable > 0 && cur.status !== 'refunded')
        await d.prepare('INSERT INTO reservation_status_history(reservation_id, from_status, to_status, actor, note) VALUES(?,?,?,?,?)')
          .run(r.id, r.status, r.status, `webhook:${providerId}`,
            `Remboursement en ligne : ${refundable} MAD (${providerId}).`);
      const paymentStatus = await refreshPaymentStatus(d, r.id);
      await finish('processed:refunded', cur.id);
      return { ok: true, intentId: cur.id, reservationStatus, paymentStatus };
    }

    await finish('rejected:unknown_type', cur.id);
    return { ok: false, rejected: 'unknown_type', intentId: cur.id };
  });
}

/** MOCK checkout simulation: builds a correctly-signed webhook for the
 *  intent and runs it through the real processWebhook path. Test-only —
 *  the route additionally gates on provider usability. */
export async function simulateMockPayment(
  intentId: number, outcome: 'succeeded' | 'failed' | 'refunded',
): Promise<WebhookResult> {
  const db = getDb();
  const intent = await db.prepare('SELECT * FROM payment_intents WHERE id = ?')
    .get(intentId) as PaymentIntentRow | undefined;
  if (!intent || intent.provider !== 'mock')
    throw coded('Intent mock introuvable.', 'NOT_FOUND');
  const secret = process.env.PAYMENT_WEBHOOK_SECRET || 'mock-test-secret';
  const payload: WebhookPayload = {
    eventId: `mock-evt-${intent.id}-${outcome}-${Date.now()}`,
    type: `payment.${outcome}` as WebhookPayload['type'],
    intentRef: intent.provider_ref as string,
    amountMad: intent.amount_mad, currency: intent.currency,
  };
  const raw = JSON.stringify(payload);
  // The mock is hard-disabled in production (providerStatus gate);
  // locally a fixed test secret keeps the simulation self-contained. The
  // webhook handler verifies against env, so align them here.
  if (!process.env.PAYMENT_WEBHOOK_SECRET && process.env.NODE_ENV !== 'production')
    process.env.PAYMENT_WEBHOOK_SECRET = secret;
  return processWebhook('mock', raw, signWebhookPayload(raw, secret));
}

/** Admin Payments module data: intents, ledger, receipts, balances,
 *  provider/flag state. Real records only. */
export async function paymentsModule(db: Db = getDb()) {
  await ensurePhase2Schema(db);
  const intents = await db.prepare(
    `SELECT i.*, r.reference, g.full_name FROM payment_intents i
     JOIN reservations r ON r.id = i.reservation_id
     JOIN guests g ON g.id = r.guest_id ORDER BY i.id DESC LIMIT 100`).all();
  const ledger = await db.prepare(
    `SELECT p.*, r.reference FROM payments p
     JOIN reservations r ON r.id = p.reservation_id
     WHERE p.kind IN ('payment','refund') ORDER BY p.id DESC LIMIT 100`).all();
  const balances = await db.prepare(
    `SELECT r.reference, r.status, r.total_mad, r.payment_status, r.deposit_due_mad,
            COALESCE((SELECT SUM(amount_mad) FROM payments
                      WHERE reservation_id = r.id AND kind IN ('payment','refund')),0) AS paid_net_mad
     FROM reservations r
     WHERE r.status NOT IN ('REJECTED','EXPIRED')
     ORDER BY r.check_in DESC LIMIT 100`).all() as any[];
  const totals = await db.prepare(
    `SELECT COALESCE(SUM(CASE WHEN kind='payment' THEN amount_mad ELSE 0 END),0) AS received_mad,
            COALESCE(SUM(CASE WHEN kind='refund' THEN -amount_mad ELSE 0 END),0) AS refunded_mad,
            COALESCE(SUM(amount_mad),0) AS net_mad
     FROM payments WHERE kind IN ('payment','refund')`).get() as any;
  return {
    provider: await providerStatus(db),
    flags: await getFlags(db),
    totals: {
      receivedMad: totals.received_mad, refundedMad: totals.refunded_mad,
      netMad: totals.net_mad,
    },
    intents, ledger,
    balances: balances.map((b) => ({
      ...b, balance_due_mad: b.total_mad == null ? null : b.total_mad - b.paid_net_mad,
    })),
    webhookEvents: await db.prepare(
      'SELECT id, provider, event_id, event_type, intent_id, signature_valid, processed, result, created_at FROM payment_webhook_events ORDER BY id DESC LIMIT 50').all(),
  };
}

export { derivePaymentStatus };
