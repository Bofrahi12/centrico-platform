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
  if (parsed.data.track !== false) {
    void import('@/lib/stats').then((m) => m.recordEvent(
      'availability_search', parsed.data.unitSlug ?? '', lang, undefined,
      { attribution: parsed.data.attribution, trusted: true })).catch(() => {});
  }
  const { getDb } = await import('@/lib/db');
  // Phase 8: cover photos fetched IN PARALLEL with availability (was a
  // sequential remote-DB round-trip before the search even started),
  // and only cover rows are read. unitSlug narrows quote refreshes to
  // the selected apartment. Availability itself is never cached.
  const [photoRows, found] = await Promise.all([
    getDb().prepare(
      `SELECT unit_id, url FROM unit_photos WHERE sort_order = 0
       OR (unit_id, sort_order) IN
         (SELECT unit_id, MIN(sort_order) FROM unit_photos GROUP BY unit_id)
       ORDER BY unit_id, sort_order, id`).all() as Promise<any[]>,
    searchAvailability(checkIn, checkOut, guests, propertySlug, parsed.data.unitSlug),
  ]);
  const photos = new Map<number, string>();
  for (const r of photoRows)
    if (!photos.has(r.unit_id)) photos.set(r.unit_id, r.url); // cover = first photo
  const results = found.map((r) => ({
    unit: { slug: r.unit.slug, name: r.unit.name.replace(/ \(à vérifier\)$/, ''),
      propertyName: r.unit.property_name, propertySlug: r.unit.property_slug,
      capacity: r.unit.capacity, verified: r.unit.verified === 1,
      photo: photos.get(r.unit.id) || null },
    available: r.available,
    // Sanitized: never leak other guests' reservation references publicly.
    conflicts: r.available ? [] : [MESSAGES.conflict[lang]],
    quote: { nights: r.quote.nights, totalMad: r.quote.totalMad,
      priceVerified: r.quote.priceVerified, minStay: r.quote.minStay, breakdown: r.quote.breakdown },
  }));
  return NextResponse.json({ checkIn, checkOut, guests, results });
}
