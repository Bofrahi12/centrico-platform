import { NextResponse } from 'next/server';
import { z } from 'zod';
import { bookingErrorHttp, createBookingRequest, stayDateMessage, validateStayDates } from '@/lib/booking';
import { flushEmailQueue } from '@/lib/notify';
import { rateLimit, clientIp } from '@/lib/ratelimit';

const Body = z.object({
  unitSlug: z.string().min(1).max(80),
  checkIn: z.string(), checkOut: z.string(),
  lang: z.enum(['fr', 'ar', 'en', 'es']).optional(),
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
  // Ultimate: explicit marketing opt-in (separate), promo code, add-ons.
  marketingConsent: z.boolean().optional().default(false),
  promoCode: z.string().max(40).optional(),
  addons: z.array(z.object({
    id: z.number().int(), quantity: z.number().int().min(1).max(20).optional(),
  })).max(20).optional(),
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

/** Localized public errors (consent / invalid form / rate limit). French
 *  strings are the pre-existing copy, unchanged; AR/EN mirror them. */
const ERRORS: Record<'rateLimited' | 'invalidForm' | 'consentRequired', Record<Lang, string>> = {
  rateLimited: {
    fr: 'Trop de demandes, réessayez plus tard',
    en: 'Too many requests, please try again later',
    ar: 'طلبات كثيرة جدًا، يرجى المحاولة مرة أخرى لاحقًا',
    es: 'Demasiadas solicitudes, inténtelo de nuevo más tarde',
  },
  invalidForm: {
    fr: 'Formulaire invalide',
    en: 'Invalid form',
    ar: 'النموذج غير صالح',
    es: 'Formulario no válido',
  },
  consentRequired: {
    fr: 'Consentement requis pour traiter la demande.',
    en: 'Consent is required to process this request.',
    ar: 'الموافقة مطلوبة لمعالجة هذا الطلب.',
    es: 'El consentimiento es necesario para tramitar esta solicitud.',
  },
};

/** Language for error copy: the payload `lang` field when it names a
 *  supported language, else the first supported Accept-Language tag
 *  (ar-MA → ar, en-US → en…), else French (the historical default). */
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
  // P0 lane 1: this handler ALWAYS returns JSON. Any unexpected failure
  // (DB contention that survived retries, pool timeout, …) becomes a
  // clean localized 503 below instead of an unhandled throw surfacing
  // as a dropped connection with no HTTP response.
  let lang: Lang = 'fr';
  try {
  // Read the body once, up front, so even the 429 / invalid-form errors
  // can honour the payload language. Rate limiting still runs before any
  // validation or booking work, with the same limit and status codes.
  const payload: unknown = await req.json().catch(() => null);
  lang = errorLang(payload, req);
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
      { error: stayDateMessage(dateError, lang), code: dateError }, { status: 400 });
    // lang is persisted on the reservation (guest notification language);
    // fall back to the Accept-Language-derived lang when payload omits it.
    const out = await createBookingRequest({
      ...parsed.data, lang, email: parsed.data.email || undefined, source: 'website' });
    if (!out.duplicate)
      void import('@/lib/stats').then((m) => m.recordEvent(
        'booking_request', parsed.data.unitSlug, lang, undefined,
        { attribution: parsed.data.attribution, trusted: true })).catch(() => {});
    // Deliver queued email if SMTP is configured; never blocks/fails the booking.
    void flushEmailQueue().catch(() => {});
    // Status label/message follow the REAL outcome: manual pending by
    // default; instant-confirmed / awaiting-payment only when the
    // owner-enabled flags + rules produced them (lib/booking.ts).
    const statusLabel = out.status === 'CONFIRMED' ? 'Confirmed'
      : out.status === 'AWAITING_PAYMENT' ? 'Awaiting Payment' : 'Pending';
    const messages: Record<string, Record<Lang, string>> = {
      PENDING: {
        fr: 'Demande reçue — en attente de confirmation par l\'administration. Paiement à l\'arrivée.',
        en: 'Request received — awaiting confirmation by our team. Payment on arrival.',
        ar: 'تم استلام الطلب — في انتظار تأكيد الإدارة. الدفع عند الوصول.',
        es: 'Solicitud recibida — en espera de confirmación por la administración. Pago a la llegada.',
      },
      CONFIRMED: {
        fr: 'Réservation confirmée. Paiement à l\'arrivée.',
        en: 'Booking confirmed. Payment on arrival.',
        ar: 'تم تأكيد الحجز. الدفع عند الوصول.',
        es: 'Reserva confirmada. Pago a la llegada.',
      },
      AWAITING_PAYMENT: {
        fr: 'Dates réservées temporairement — finalisez le paiement en ligne pour confirmer.',
        en: 'Dates held temporarily — complete the online payment to confirm.',
        ar: 'تم حجز التواريخ مؤقتًا — أكمل الدفع عبر الإنترنت للتأكيد.',
        es: 'Fechas reservadas temporalmente — complete el pago en línea para confirmar.',
      },
    };
    return NextResponse.json({
      reference: out.reference, duplicate: out.duplicate, status: out.status,
      statusLabel, bookingMode: out.bookingMode,
      message: (messages[out.status] ?? messages.PENDING)[lang],
      quote: {
        nights: out.quote.nights, totalMad: out.quote.totalMad,
        priceVerified: out.quote.priceVerified,
        discountMad: out.quote.discountMad, promoCode: out.quote.promoCode,
        addonsTotalMad: out.quote.addonsTotalMad,
      },
      // Present only on the flag-gated awaiting-payment path. A mock
      // checkout URL is labelled as such and moves no real money.
      payment: out.paymentIntent ? {
        intentId: out.paymentIntent.id, purpose: out.paymentIntent.purpose,
        amountMad: out.paymentIntent.amount_mad,
        currency: out.paymentIntent.currency,
        provider: out.paymentIntent.provider,
        isMock: out.paymentIntent.provider === 'mock',
        checkoutUrl: out.paymentIntent.checkout_url,
        expiresAt: out.paymentIntent.expires_at,
      } : null,
    }, { status: out.duplicate ? 200 : 201 });
  } catch (e: any) {
    // Known domain errors keep their status (409 conflict / 404 unit /
    // 400 validation); transient DB contention and anything unexpected
    // is a clean 503 (bookingErrorHttp, lib/booking.ts) — the client
    // always gets JSON it can retry from, never a dropped connection.
    const { status, retryable } = bookingErrorHttp(e);
    if (status >= 500) console.error('booking create failed:', e);
    // Public endpoint: never leak conflict details (other guests'
    // references, block reasons, external channels) or raw DB errors
    // to anonymous callers. Known errors are localized (audit 2026-12-12).
    const localized: Record<string, Record<Lang, string>> = {
      TEMPORARILY_UNAVAILABLE: {
        fr: 'Service momentanément indisponible, veuillez réessayer dans quelques instants.',
        en: 'Service temporarily unavailable, please try again in a few moments.',
        ar: 'الخدمة غير متوفرة مؤقتًا، يرجى المحاولة مرة أخرى بعد قليل.',
        es: 'Servicio temporalmente no disponible, inténtelo de nuevo en unos momentos.',
      },
      UNIT_NOT_FOUND: {
        fr: 'Appartement introuvable.', en: 'Apartment not found.',
        ar: 'الشقة غير موجودة.', es: 'Apartamento no encontrado.',
      },
      UNAVAILABLE: {
        fr: 'Dates non disponibles pour cet appartement.',
        en: 'These dates are not available for this apartment.',
        ar: 'هذه التواريخ غير متوفرة لهذه الشقة.',
        es: 'Estas fechas no están disponibles para este apartamento.',
      },
      CAPACITY: {
        fr: `Capacité maximale : ${e.capacity ?? ''} voyageurs pour cet appartement.`,
        en: `Maximum capacity: ${e.capacity ?? ''} guests for this apartment.`,
        ar: `السعة القصوى: ${e.capacity ?? ''} ضيوف لهذه الشقة.`,
        es: `Capacidad máxima: ${e.capacity ?? ''} huéspedes para este apartamento.`,
      },
      MIN_STAY: {
        fr: `Séjour minimum : ${e.minStay ?? ''} nuit(s) pour ces dates.`,
        en: `Minimum stay: ${e.minStay ?? ''} night(s) for these dates.`,
        ar: `الحد الأدنى للإقامة: ${e.minStay ?? ''} ليلة لهذه التواريخ.`,
        es: `Estancia mínima: ${e.minStay ?? ''} noche(s) para estas fechas.`,
      },
      PROMO_INVALID: {
        fr: 'Code promo inconnu ou inactif.', en: 'Unknown or inactive promo code.',
        ar: 'رمز التخفيض غير معروف أو غير نشط.', es: 'Código promocional desconocido o inactivo.',
      },
      PROMO_EXPIRED: {
        fr: 'Code promo expiré.', en: 'Promo code expired.',
        ar: 'انتهت صلاحية رمز التخفيض.', es: 'Código promocional caducado.',
      },
      PROMO_NOT_STARTED: {
        fr: 'Code promo pas encore valable.', en: 'Promo code not yet valid.',
        ar: 'رمز التخفيض غير صالح بعد.', es: 'Código promocional aún no válido.',
      },
      PROMO_MIN_NIGHTS: {
        fr: `Code promo valable à partir de ${e.minNights ?? ''} nuit(s).`,
        en: `Promo code valid from ${e.minNights ?? ''} night(s).`,
        ar: `رمز التخفيض صالح ابتداءً من ${e.minNights ?? ''} ليلة.`,
        es: `Código promocional válido a partir de ${e.minNights ?? ''} noche(s).`,
      },
      PROMO_EXHAUSTED: {
        fr: 'Code promo épuisé.', en: 'Promo code fully used.',
        ar: 'استُنفد رمز التخفيض.', es: 'Código promocional agotado.',
      },
      ADDON_INVALID: {
        fr: 'Service additionnel indisponible.', en: 'Add-on service unavailable.',
        ar: 'الخدمة الإضافية غير متوفرة.', es: 'Servicio adicional no disponible.',
      },
    };
    localized.CONFLICT = localized.UNAVAILABLE;
    const code = status >= 500 ? 'TEMPORARILY_UNAVAILABLE' : e.code;
    const error = localized[code]?.[lang]
      ?? localized[e.code]?.[lang]
      ?? localized.TEMPORARILY_UNAVAILABLE[lang];
    return NextResponse.json(
      { error, code, capacity: e.capacity, minStay: e.minStay },
      { status, ...(retryable ? { headers: { 'Retry-After': '5' } } : {}) });
  }
}
