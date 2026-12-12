import { NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimit, clientIp } from '@/lib/ratelimit';
import { recordEvent } from '@/lib/stats';

const Body = z.object({
  event: z.string().max(40),
  unitSlug: z.string().max(80).optional().default(''),
  lang: z.enum(['fr', 'ar', 'en']).optional().default('fr'),
}).strict();

/** First-party funnel events. Allowlisted names only; stores no PII,
 *  no IP, no user agent. Always 204-shaped success for valid payloads. */
export async function POST(req: Request) {
  if (!rateLimit('event:' + clientIp(req), 120, 60_000))
    return NextResponse.json({ error: 'Trop de requêtes' }, { status: 429 });
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const recorded = await recordEvent(p.data.event, p.data.unitSlug, p.data.lang);
  return NextResponse.json({ ok: recorded });
}
