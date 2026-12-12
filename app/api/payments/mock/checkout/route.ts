import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { providerStatus, type PaymentIntentRow } from '@/lib/payment-intents';
import { simulateMockPayment } from '@/lib/payments';
import { rateLimit, clientIp } from '@/lib/ratelimit';

/** MOCK/TEST checkout — clearly labelled, moves NO real money.
 *  Exists so the full intent -> webhook -> confirmation flow can be
 *  exercised before a real Moroccan acquirer contract exists.
 *  Gated: mock must be the usable provider (flags ON; in production a
 *  webhook secret must also be configured). Never link guests here as
 *  if it were a real payment page. */
async function mockGate() {
  const status = await providerStatus(getDb());
  return status.usable === 'mock' ? status : null;
}

export async function GET(req: Request) {
  const gate = await mockGate();
  if (!gate)
    return NextResponse.json(
      { error: 'Paiement en ligne désactivé.', mock: true }, { status: 403 });
  const intentId = Number(new URL(req.url).searchParams.get('intent'));
  const intent = await getDb().prepare('SELECT * FROM payment_intents WHERE id = ?')
    .get(intentId) as PaymentIntentRow | undefined;
  if (!intent || intent.provider !== 'mock')
    return NextResponse.json({ error: 'Intent introuvable', mock: true }, { status: 404 });
  return NextResponse.json({
    mock: true,
    warning: 'PAGE DE TEST (MOCK) — aucun paiement réel, aucune carte demandée.',
    intent: {
      id: intent.id, purpose: intent.purpose, amountMad: intent.amount_mad,
      currency: intent.currency, status: intent.status, expiresAt: intent.expires_at,
    },
    simulate: 'POST { intentId, outcome: "succeeded" | "failed" | "refunded" }',
  });
}

const Body = z.object({
  intentId: z.number().int(),
  outcome: z.enum(['succeeded', 'failed', 'refunded']),
}).strict();

export async function POST(req: Request) {
  if (!rateLimit('mock-checkout:' + clientIp(req), 30, 60_000))
    return NextResponse.json({ error: 'rate_limited', mock: true }, { status: 429 });
  const gate = await mockGate();
  if (!gate)
    return NextResponse.json(
      { error: 'Paiement en ligne désactivé.', mock: true }, { status: 403 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: 'Formulaire invalide', mock: true }, { status: 400 });
  try {
    const result = await simulateMockPayment(parsed.data.intentId, parsed.data.outcome);
    return NextResponse.json({
      mock: true,
      warning: 'Simulation MOCK/TEST — aucun argent réel n’a circulé.',
      ...result,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message, code: e.code, mock: true },
      { status: 409 });
  }
}
