import { NextResponse } from 'next/server';
import { z } from 'zod';
import { searchAvailability, stayDateMessage, validateStayDates } from '@/lib/booking';
import { rateLimit, clientIp } from '@/lib/ratelimit';

const Body = z.object({
  checkIn: z.string(), checkOut: z.string(),
  guests: z.number().int().min(1).max(30), propertySlug: z.string().optional(),
  lang: z.enum(['fr', 'ar', 'en', 'es']).optional(),
  // Explicit searches are counted; silent quote refreshes send
  // track:false so the funnel is not inflated by debounced calls.
  track: z.boolean().optional(),
  unitSlug: z.string().max(80).optional(),
  attribution: z.object({
    channel: z.string().max(20).optional(),
    source: z.string().max(120).nullable().optional(),
    medium: z.string().max(120).nullable().optional(),
    campaign: z.string().max(120).nullable().optional(),
    landingPath: z.string().max(220).nullable().optional(),
    referrerHost: z.string().max(160).nullable().optional(),
  }).strict().optional(),
});

type Lang = 'fr' | 'ar' | 'en' | 'es';
const MESSAGES: Record<'rate' | 'invalid' | 'conflict', Record<Lang, string>> = {
  rate: {
    fr: 'Trop de requêtes', en: 'Too many requests',
    ar: 'طلبات كثيرة جدًا', es: 'Demasiadas solicitudes',
  },
  invalid: {
    fr: 'Dates invalides', en: 'Invalid dates', ar: 'تواريخ غير صالحة', es: 'Fechas no válidas',
  },
  conflict: {
    fr: 'Non disponible sur ces dates',
    en: 'Not available on these dates',
    ar: 'غير متوفرة في هذه التواريخ',
    es: 'No disponible en estas fechas',
  },
};

function errorLang(payload: unknown, req: Request): Lang {
  const fromPayload = (payload as { lang?: unknown } | null)?.lang;
  if (fromPayload === 'fr' || fromPayload === 'ar' || fromPayload === 'en' || fromPayload === 'es') return fromPayload;
  const accept = req.headers.get('accept-language') ?? '';
  for (const part of accept.split(',')) {
    const tag = part.trim().split(';')[0].toLowerCase().split('-')[0];
    if (tag === 'fr' || tag === 'ar' || tag === 'en' || tag === 'es') return tag;
  }
  return 'fr';
}

export async function POST(req: Request) {
  // Phase 24: Server-Timing proves where guest-perceived latency sits
  // (app+DB `search` vs everything before/after it) from any browser's
  // network tab, without caching availability or logging PII. The
  // 11-12 s figures measured from the operator VM are a known egress
  // artifact (Phase 9: example.com POSTs took 9-11 s from that VM);
  // this header is how a real guest-path number gets collected.
  const t0 = performance.now();
  const payload: unknown = await req.json().catch(() => null);
  const lang = errorLang(payload, req);
  if (!rateLimit('avail:' + clientIp(req), 60, 60_000))
    return NextResponse.json({ error: MESSAGES.rate[lang] }, { status: 429 });
  const parsed = Body.safeParse(payload);
  if (!parsed.success)
    return NextResponse.json({ error: MESSAGES.invalid[lang], code: 'INVALID_DATE' }, { status: 400 });
  const dateError = validateStayDates(parsed.data.checkIn, parsed.data.checkOut);
  if (dateError)
    return NextResponse.json(
      { error: stayDateMessage(dateError, lang), code: dateError }, { status: 400 });
  const { checkIn, checkOut, guests, propertySlug } = parsed.data;
  // Phase 8: single-query search (cover photo included); unitSlug
  // narrows quote refreshes. Availability itself is never cached.
  const tSearch = performance.now();
  const found = await searchAvailability(
    checkIn, checkOut, guests, propertySlug, parsed.data.unitSlug);
  const searchMs = performance.now() - tSearch;
  // Phase 24: record the funnel event AFTER the search, still
  // fire-and-forget. It used to start before the search, so its INSERT
  // competed with the availability query for a pool client (Postgres
  // max 5) / the serialized queue (SQLite) on the guest's critical
  // path. Recording only on success also matches the stats contract
  // ("availability actually searched"); a failed search no longer
  // inflates the funnel.
  if (parsed.data.track !== false) {
    void import('@/lib/stats').then((m) => m.recordEvent(
      'availability_search', parsed.data.unitSlug ?? '', lang, undefined,
      { attribution: parsed.data.attribution, trusted: true })).catch(() => {});
  }
  const results = found.map((r) => ({
    unit: { slug: r.unit.slug, name: r.unit.name.replace(/ \(à vérifier\)$/, ''),
      propertyName: r.unit.property_name, propertySlug: r.unit.property_slug,
      capacity: r.unit.capacity, verified: r.unit.verified === 1,
      photo: r.coverPhoto || null },
    available: r.available,
    // Sanitized: never leak other guests' reservation references publicly.
    conflicts: r.available ? [] : [MESSAGES.conflict[lang]],
    quote: { nights: r.quote.nights, totalMad: r.quote.totalMad,
      priceVerified: r.quote.priceVerified, minStay: r.quote.minStay, breakdown: r.quote.breakdown },
  }));
  const totalMs = performance.now() - t0;
  if (totalMs > 1000) {
    // Slow-path evidence in server logs: durations + result count only,
    // no dates/guests/IP/PII. If this fires while guests report slowness,
    // the app/DB is at fault; if it never fires, latency is in the
    // network/proxy path in front of the app.
    console.warn(JSON.stringify({ event: 'availability_slow',
      searchMs: Math.round(searchMs), totalMs: Math.round(totalMs),
      results: results.length }));
  }
  return NextResponse.json({ checkIn, checkOut, guests, results }, {
    headers: { 'Server-Timing':
      `search;dur=${searchMs.toFixed(1)}, total;dur=${totalMs.toFixed(1)}` },
  });
}
