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
  // Parity with the client rule: 9–15 digits, formatting ignored.
  phone: z.string().max(30).refine((v) => {
    const d = v.replace(/\D/g, '');
    return d.length >= 9 && d.length <= 15;
  }),
  email: z.string().email().max(160).optional().or(z.literal('')),
  specialRequests: z.string().max(1000).optional().default(''),
  consent: z.boolean().optional().default(false),
  attribution: z.object({
    channel: z.string().max(20).optional(),
    source: z.string().max(120).nullable().optional(),
    medium: z.string().max(120).nullable().optional(),
    campaign: z.string().max(120).nullable().optional(),
    landingPath: z.string().max(220).nullable().optional(),
    referrerHost: z.string().max(160).nullable().optional(),
  }).strict().optional(),
});

type Lang = 'fr' | 'ar' | 'en';

/** Localized public errors (consent / invalid form / rate limit). French
 *  strings are the pre-existing copy, unchanged; AR/EN mirror them. */
const ERRORS: Record<'rateLimited' | 'invalidForm' | 'consentRequired', Record<Lang, string>> = {
  rateLimited: {
    fr: 'Trop de demandes, réessayez plus tard',
    en: 'Too many requests, please try again later',
    ar: 'طلبات كثيرة جدًا، يرجى المحاولة مرة أخرى لاحقًا',
  },
  invalidForm: {
    fr: 'Formulaire invalide',
    en: 'Invalid form',
    ar: 'النموذج غير صالح',
  },
  consentRequired: {
    fr: 'Consentement requis pour traiter la demande.',
    en: 'Consent is required to process this request.',
    ar: 'الموافقة مطلوبة لمعالجة هذا الطلب.',
  },
};

/** Language for error copy: the payload `lang` field when it names a
 *  supported language, else the first supported Accept-Language tag
 *  (ar-MA → ar, en-US → en…), else French (the historical default). */
function errorLang(payload: unknown, req: Request): Lang {
  const fromPayload = (payload as { lang?: unknown } | null)?.lang;
  if (fromPayload === 'fr' || fromPayload === 'ar' || fromPayload === 'en') return fromPayload;
  const accept = req.headers.get('accept-language') ?? '';
  for (const part of accept.split(',')) {
    const tag = part.trim().split(';')[0].toLowerCase().split('-')[0];
    if (tag === 'fr' || tag === 'ar' || tag === 'en') return tag;
  }
  return 'fr';
}

export async function POST(req: Request) {
  // Read the body once, up front, so even the 429 / invalid-form errors
  // can honour the payload language. Rate limiting still runs before any
  // validation or booking work, with the same limit and status codes.
  const payload: unknown = await req.json().catch(() => null);
  const lang = errorLang(payload, req);
  if (!rateLimit('booking:' + clientIp(req), 10, 3600_000))
    return NextResponse.json({ error: ERRORS.rateLimited[lang] }, { status: 429 });
  const parsed = Body.safeParse(payload);
  if (!parsed.success)
    return NextResponse.json({ error: ERRORS.invalidForm[lang], code: 'INVALID_FORM' }, { status: 400 });
  if (!parsed.data.consent)
    return NextResponse.json(
      { error: ERRORS.consentRequired[lang], code: 'CONSENT_REQUIRED' },
      { status: 400 });
  const dateError = validateStayDates(parsed.data.checkIn, parsed.data.checkOut);
  if (dateError)
    return NextResponse.json(
      { error: stayDateMessage(dateError, parsed.data.lang), code: dateError }, { status: 400 });
  try {
    const { lang: _lang, ...bookingInput } = parsed.data;
    const out = await createBookingRequest({ ...bookingInput, email: parsed.data.email || undefined, source: 'website' });
    if (!out.duplicate)
      void import('@/lib/stats').then((m) => m.recordEvent(
        'booking_request', parsed.data.unitSlug, lang, undefined,
        { attribution: parsed.data.attribution })).catch(() => {});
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
    // CAPACITY / MIN_STAY / UNAVAILABLE are localized (audit 2026-12-12).
    const localized: Record<string, Record<Lang, string>> = {
      UNAVAILABLE: {
        fr: 'Dates non disponibles pour cet appartement.',
        en: 'These dates are not available for this apartment.',
        ar: 'هذه التواريخ غير متوفرة لهذه الشقة.',
      },
      CAPACITY: {
        fr: `Capacité maximale : ${e.capacity ?? ''} voyageurs pour cet appartement.`,
        en: `Maximum capacity: ${e.capacity ?? ''} guests for this apartment.`,
        ar: `السعة القصوى: ${e.capacity ?? ''} ضيوف لهذه الشقة.`,
      },
      MIN_STAY: {
        fr: `Séjour minimum : ${e.minStay ?? ''} nuit(s) pour ces dates.`,
        en: `Minimum stay: ${e.minStay ?? ''} night(s) for these dates.`,
        ar: `الحد الأدنى للإقامة: ${e.minStay ?? ''} ليلة لهذه التواريخ.`,
      },
    };
    const error = localized[e.code]?.[lang] ?? e.message;
    return NextResponse.json(
      { error, code: e.code, capacity: e.capacity, minStay: e.minStay },
      { status });
  }
}
