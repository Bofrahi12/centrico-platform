import { NextResponse } from 'next/server';
import { processWebhook } from '@/lib/payments';
import { rateLimit, clientIp } from '@/lib/ratelimit';

/** Provider webhook (server-to-server). Signature: HMAC-SHA256 hex of the
 *  raw body in `x-payment-signature` (secret: PAYMENT_WEBHOOK_SECRET,
 *  env only). Idempotent per (provider, eventId). Returns 200 only after
 *  the event is persisted/processed; bad signatures get 401 and change
 *  nothing. No real provider is connected yet — see lib/payment-intents. */
export async function POST(
  req: Request, { params }: { params: Promise<{ provider: string }> },
) {
  if (!rateLimit('webhook:' + clientIp(req), 120, 60_000))
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  const { provider } = await params;
  if (!/^[a-z0-9_-]{2,40}$/.test(provider))
    return NextResponse.json({ error: 'unknown_provider' }, { status: 404 });
  const rawBody = await req.text();
  if (rawBody.length > 64_000)
    return NextResponse.json({ error: 'payload_too_large' }, { status: 413 });
  const signature = req.headers.get('x-payment-signature');
  const result = await processWebhook(provider, rawBody, signature);
  if (result.rejected === 'bad_signature')
    return NextResponse.json({ ok: false, rejected: result.rejected }, { status: 401 });
  return NextResponse.json(result, { status: result.ok ? 200 : 422 });
}
