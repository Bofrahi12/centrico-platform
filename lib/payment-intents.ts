import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { getDb, type Db } from './db';
import { getFlags, paymentHoldHours } from './flags';

// ---------------------------------------------------------------------------
// Payment provider architecture (Ultimate backend, 2026-12-12).
//
// Research (docs/PAYMENT-CHANNEL-RESEARCH-2026-12-12.md): Stripe is NOT
// available to Moroccan-established businesses. The realistic rails are a
// Bank Al-Maghrib-licensed acquirer on the CMI platform, PayZone (VPS) or
// ChariPay (Chari Money) — all need a merchant contract + KYB dossier that
// management has not signed yet. So this layer ships:
//   * a provider adapter interface (hosted checkout, never raw cards),
//   * ONE implementation: a clearly-labelled MOCK/TEST provider,
//   * webhook verification design (HMAC-SHA256 + idempotency) in
//     lib/payments.ts, exercised end-to-end against the mock in tests.
// No real provider credentials exist in this codebase and none are stored
// in the DB: secrets come from env only (PAYMENT_WEBHOOK_SECRET,
// PAYMENT_PROVIDER_API_KEY). The mock is DISABLED in production unless the
// online-payment flag is ON *and* a webhook secret is configured — and
// even then it moves no real money and says so on every surface.
// Booking status and payment status are separate state machines: a paid
// intent never silently rewrites a booking the admin has not approved
// while instant booking is off (see lib/payments.ts processWebhook).
// ---------------------------------------------------------------------------

export type PaymentPurpose = 'deposit' | 'full' | 'balance' | 'arrival';

export interface PaymentIntentRow {
  id: number; reservation_id: number; provider: string;
  purpose: PaymentPurpose; amount_mad: number; currency: string;
  status: string; provider_ref: string | null;
  idempotency_key: string | null; checkout_url: string | null;
  expires_at: string | null; created_by: string;
  created_at: string; updated_at: string;
}

export interface ProviderStatus {
  /** Configured provider id from env, '' when none. */
  configured: string;
  /** Provider that would actually be used right now, null when unusable. */
  usable: string | null;
  isMock: boolean;
  onlinePaymentEnabled: boolean;
  depositEnabled: boolean;
  hasWebhookSecret: boolean;
  hasApiKey: boolean;
  /** Human-readable, honest state for admin surfaces. */
  note: string;
}

const KNOWN_PROVIDERS = ['mock', 'cmi_acquirer', 'payzone', 'charipay'] as const;

export async function providerStatus(db: Db = getDb()): Promise<ProviderStatus> {
  const flags = await getFlags(db);
  const configured = (process.env.PAYMENT_PROVIDER || '').trim().toLowerCase();
  const hasWebhookSecret = Boolean(process.env.PAYMENT_WEBHOOK_SECRET);
  const hasApiKey = Boolean(process.env.PAYMENT_PROVIDER_API_KEY);
  const inProd = process.env.NODE_ENV === 'production';
  let usable: string | null = null;
  let note: string;
  if (!flags.online_payment_enabled && !flags.deposit_enabled) {
    note = 'Paiement en ligne désactivé (flags OFF) : paiement à l’arrivée, validation admin.';
  } else if (!configured) {
    note = 'Flags activés mais aucun prestataire configuré (PAYMENT_PROVIDER). ' +
      'Options Maroc : acquéreur CMI / PayZone / ChariPay (contrat marchand requis). Stripe indisponible au Maroc.';
  } else if (!(KNOWN_PROVIDERS as readonly string[]).includes(configured)) {
    note = `Prestataire inconnu « ${configured} » : aucun adaptateur implémenté, paiement en ligne indisponible.`;
  } else if (configured === 'mock') {
    if (inProd && !hasWebhookSecret) {
      note = 'Prestataire MOCK/TEST refusé en production sans PAYMENT_WEBHOOK_SECRET.';
    } else {
      usable = 'mock';
      note = 'Prestataire MOCK/TEST uniquement : aucun argent réel ne circule. ' +
        'Brancher un acquéreur réel (CMI/PayZone/ChariPay) avant tout encaissement.';
    }
  } else if (!hasWebhookSecret || !hasApiKey) {
    note = `Prestataire « ${configured} » déclaré mais identifiants manquants ` +
      '(PAYMENT_PROVIDER_API_KEY + PAYMENT_WEBHOOK_SECRET, env uniquement). Adaptateur réel non implémenté : contrat + documentation prestataire requis.';
  } else {
    note = `Prestataire « ${configured} » déclaré avec identifiants, mais l’adaptateur réel ` +
      'n’est pas implémenté (contrat marchand + spécification webhook du prestataire requis). Aucun encaissement possible.';
  }
  return {
    configured, usable, isMock: usable === 'mock',
    onlinePaymentEnabled: flags.online_payment_enabled,
    depositEnabled: flags.deposit_enabled,
    hasWebhookSecret, hasApiKey, note,
  };
}

// --- Webhook signature (HMAC-SHA256 over the raw body) ----------------------
export function signWebhookPayload(rawBody: string, secret: string): string {
  return createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
}

export function verifyWebhookSignature(
  rawBody: string, signature: string | null | undefined, secret: string,
): boolean {
  if (!secret || !signature) return false;
  const provided = signature.trim().toLowerCase().replace(/^sha256=/, '');
  const expected = signWebhookPayload(rawBody, secret);
  if (provided.length !== expected.length) return false;
  try {
    return timingSafeEqual(Buffer.from(provided, 'utf8'), Buffer.from(expected, 'utf8'));
  } catch { return false; }
}

// --- Provider adapter interface ---------------------------------------------
export interface CheckoutSession { providerRef: string; checkoutUrl: string }
export interface PaymentProviderAdapter {
  id: string;
  isMock: boolean;
  createCheckout(intent: PaymentIntentRow): Promise<CheckoutSession>;
}

/** MOCK/TEST provider. The checkout URL points at the mock endpoint, which
 *  is labelled test-only and simulates the provider webhook. It must never
 *  be presented to a guest as a real payment page. */
export const mockProvider: PaymentProviderAdapter = {
  id: 'mock',
  isMock: true,
  async createCheckout(intent) {
    const providerRef = 'mock_' + randomBytes(8).toString('hex');
    return {
      providerRef,
      checkoutUrl: `/api/payments/mock/checkout?intent=${intent.id}&ref=${providerRef}`,
    };
  },
};

export function adapterFor(providerId: string | null): PaymentProviderAdapter | null {
  return providerId === 'mock' ? mockProvider : null;
}

/** Create (or return, on idempotency-key replay) a payment intent row.
 *  Caller is responsible for flag/provider gating; this only persists.
 *  Runs inside the caller's transaction when `db` is a tx handle. */
export async function insertIntent(db: Db, input: {
  reservationId: number; provider: string; purpose: PaymentPurpose;
  amountMad: number; actor: string; idempotencyKey?: string;
}): Promise<PaymentIntentRow> {
  if (input.idempotencyKey) {
    const existing = await db.prepare(
      'SELECT * FROM payment_intents WHERE idempotency_key = ?')
      .get(input.idempotencyKey) as PaymentIntentRow | undefined;
    if (existing) return existing;
  }
  if (!Number.isInteger(input.amountMad) || input.amountMad <= 0)
    throw Object.assign(new Error('Montant d’intention de paiement invalide.'),
      { code: 'INVALID_AMOUNT' });
  const holdHours = await paymentHoldHours(db);
  const expiresAt = new Date(Date.now() + holdHours * 3600_000).toISOString();
  const info = await db.prepare(
    `INSERT INTO payment_intents(reservation_id, provider, purpose, amount_mad,
       currency, status, idempotency_key, expires_at, created_by)
     VALUES(?,?,?,?,'MAD','requires_payment',?,?,?)`)
    .run(input.reservationId, input.provider, input.purpose, input.amountMad,
      input.idempotencyKey ?? null, expiresAt, input.actor);
  const intent = await db.prepare('SELECT * FROM payment_intents WHERE id = ?')
    .get(Number(info.lastInsertRowid)) as PaymentIntentRow;
  const adapter = adapterFor(input.provider);
  if (adapter) {
    const session = await adapter.createCheckout(intent);
    await db.prepare(
      'UPDATE payment_intents SET provider_ref = ?, checkout_url = ? WHERE id = ?')
      .run(session.providerRef, session.checkoutUrl, intent.id);
    intent.provider_ref = session.providerRef;
    intent.checkout_url = session.checkoutUrl;
  }
  return intent;
}
