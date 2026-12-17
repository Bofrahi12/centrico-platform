import { NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimit, clientIp } from '@/lib/ratelimit';
import { recordEvent } from '@/lib/stats';

const Attribution = z.object({
  channel: z.string().max(20).optional(),
  source: z.string().max(120).nullable().optional(),
  medium: z.string().max(120).nullable().optional(),
  campaign: z.string().max(120).nullable().optional(),
  landingPath: z.string().max(220).nullable().optional(),
  referrerHost: z.string().max(160).nullable().optional(),
}).strict();

const Body = z.object({
  event: z.string().max(40),
  unitSlug: z.string().max(80).optional().default(''),
  lang: z.enum(['fr', 'ar', 'en', 'es']).optional().default('fr'),
  location: z.string().max(60).optional().default(''),
  // Phase 24 Lane C: coarse outcome category for availability_result /
  // form_validation_error / cta_click / collection_card_click. Stored
  // in the location column after closed-enum validation in lib/stats
  // (sanitizeEventLocation); unknown categories are dropped, never
  // stored as free text. No PII field exists in this schema by design.
  category: z.string().max(60).optional(),
  attribution: Attribution.optional(),
}).strict();

/** First-party funnel events. Allowlisted names only; stores no PII,
 *  no IP, no user agent — only coarse first-touch attribution
 *  (channel/UTM labels/landing path/referrer host, sanitized in
 *  lib/attribution; a bare "organic" claim without search evidence is
 *  downgraded to unknown). */
export async function POST(req: Request) {
  if (!rateLimit('event:' + clientIp(req), 120, 60_000))
    return NextResponse.json({ error: 'Trop de requêtes' }, { status: 429 });
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const recorded = await recordEvent(p.data.event, p.data.unitSlug, p.data.lang, undefined, {
    // Category wins over location when both are sent (helpers send
    // both, equal); lib/stats enum-validates category events.
    location: p.data.category || p.data.location,
    attribution: p.data.attribution,
  });
  return NextResponse.json({ ok: recorded });
}
