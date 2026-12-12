import { NextResponse } from 'next/server';
import { z } from 'zod';
import { searchAvailability, stayDateMessage, validateStayDates } from '@/lib/booking';
import { rateLimit, clientIp } from '@/lib/ratelimit';

const Body = z.object({
  checkIn: z.string(), checkOut: z.string(),
  guests: z.number().int().min(1).max(30), propertySlug: z.string().optional(),
  lang: z.enum(['fr', 'ar', 'en']).optional(),
});
export async function POST(req: Request) {
  if (!rateLimit('avail:' + clientIp(req), 60, 60_000))
    return NextResponse.json({ error: 'Trop de requêtes' }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: 'Dates invalides', code: 'INVALID_DATE' }, { status: 400 });
  const dateError = validateStayDates(parsed.data.checkIn, parsed.data.checkOut);
  if (dateError)
    return NextResponse.json(
      { error: stayDateMessage(dateError, parsed.data.lang), code: dateError }, { status: 400 });
  const { checkIn, checkOut, guests, propertySlug } = parsed.data;
  const { getDb } = await import('@/lib/db');
  const photos = new Map<number, string>();
  for (const r of await getDb().prepare(
    'SELECT unit_id, url FROM unit_photos ORDER BY unit_id, sort_order, id').all() as any[])
    if (!photos.has(r.unit_id)) photos.set(r.unit_id, r.url); // cover = first photo
  const results = (await searchAvailability(checkIn, checkOut, guests, propertySlug)).map((r) => ({
    unit: { slug: r.unit.slug, name: r.unit.name.replace(/ \(à vérifier\)$/, ''),
      propertyName: r.unit.property_name, propertySlug: r.unit.property_slug,
      capacity: r.unit.capacity, verified: r.unit.verified === 1,
      photo: photos.get(r.unit.id) || null },
    available: r.available,
    // Sanitized: never leak other guests' reservation references publicly.
    conflicts: r.available ? [] : ['Non disponible sur ces dates'],
    quote: { nights: r.quote.nights, totalMad: r.quote.totalMad,
      priceVerified: r.quote.priceVerified, minStay: r.quote.minStay, breakdown: r.quote.breakdown },
  }));
  return NextResponse.json({ checkIn, checkOut, guests, results });
}
