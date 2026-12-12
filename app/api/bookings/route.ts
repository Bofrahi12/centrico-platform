import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createBookingRequest, stayDateMessage, validateStayDates } from '@/lib/booking';
import { flushEmailQueue } from '@/lib/notify';
import { rateLimit, clientIp } from '@/lib/ratelimit';

const Body = z.object({
  unitSlug: z.string().min(1).max(80),
  checkIn: z.string(), checkOut: z.string(),
  lang: z.enum(['fr', 'ar', 'en']).optional(),
  adults: z.number().int().min(1).max(20), children: z.number().int().min(0).max(20).default(0),
  fullName: z.string().min(2).max(120),
  phone: z.string().min(6).max(30),
  email: z.string().email().max(160).optional().or(z.literal('')),
  specialRequests: z.string().max(1000).optional().default(''),
  consent: z.boolean().optional().default(false),
});
export async function POST(req: Request) {
  if (!rateLimit('booking:' + clientIp(req), 10, 3600_000))
    return NextResponse.json({ error: 'Trop de demandes, réessayez plus tard' }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: 'Formulaire invalide', code: 'INVALID_FORM' }, { status: 400 });
  if (!parsed.data.consent)
    return NextResponse.json(
      { error: 'Consentement requis pour traiter la demande.', code: 'CONSENT_REQUIRED' },
      { status: 400 });
  const dateError = validateStayDates(parsed.data.checkIn, parsed.data.checkOut);
  if (dateError)
    return NextResponse.json(
      { error: stayDateMessage(dateError, parsed.data.lang), code: dateError }, { status: 400 });
  try {
    const { lang: _lang, ...bookingInput } = parsed.data;
    const out = await createBookingRequest({ ...bookingInput, email: parsed.data.email || undefined, source: 'website' });
    // Deliver queued email if SMTP is configured; never blocks/fails the booking.
    void flushEmailQueue().catch(() => {});
    return NextResponse.json({
      reference: out.reference, duplicate: out.duplicate, status: out.status, statusLabel: 'Pending',
      message: 'Demande reçue — en attente de confirmation par l\'administration. Paiement à l\'arrivée.',
      quote: { nights: out.quote.nights, totalMad: out.quote.totalMad, priceVerified: out.quote.priceVerified },
    }, { status: out.duplicate ? 200 : 201 });
  } catch (e: any) {
    const status = e.code === 'UNAVAILABLE' || e.code === 'CAPACITY' || e.code === 'MIN_STAY' ? 409 : 400;
    // Public endpoint: never leak conflict details (other guests'
    // references, block reasons, external channels) to anonymous callers.
    const error = e.code === 'UNAVAILABLE'
      ? 'Dates non disponibles pour cet appartement.'
      : e.message;
    return NextResponse.json({ error, code: e.code }, { status });
  }
}
