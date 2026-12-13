// Guest notification templates in FR/AR/EN/ES (Ultimate 2026-12-12).
//
// Wired 2026-12-12 (integration lane): the booking language is persisted
// in reservations.lang and every guest-message call site in
// lib/booking.ts / lib/notify.ts renders through guestNotification().
// Admin-facing alerts stay French and must not use this function.
//
// Copy mirrors the current French guest messages' facts: request is
// pending until the administration confirms, payment on arrival,
// check-in 14:00–23:00, check-out 08:00–12:00, WhatsApp +212 6 60 02 11 17.
// No prices are stated unless the caller passes a confirmed total.
import { formatDateLang, tpl, type Lang } from './index';

export type GuestNotificationEvent =
  | 'acknowledgment' // request received, pending confirmation
  | 'confirmation' // administration approved
  | 'rejection' // administration declined / cancelled
  | 'expired' // pending request expired unconfirmed
  | 'pre_arrival' // arrival tomorrow
  | 'post_stay' // thank-you after departure
  | 'abandoned_follow_up'; // expired request, marketing-consent guests only

export interface GuestNotificationVars {
  name?: string;
  reference?: string;
  unit?: string;
  property?: string;
  checkIn?: string; // YYYY-MM-DD
  checkOut?: string; // YYYY-MM-DD
  totalMad?: number | null;
}

interface Template { subject: string; body: string }

const TEMPLATES: Record<GuestNotificationEvent, Record<Lang, Template>> = {
  acknowledgment: {
    fr: {
      subject: 'Votre demande {reference} est en attente de confirmation',
      body: 'Bonjour {name}, votre demande {reference} a bien été reçue ({unit}, du {checkIn} au {checkOut}). Elle n’est pas encore confirmée : notre administration va la vérifier et vous confirmer personnellement. Paiement à l’arrivée, aucun prépaiement en ligne. Une question ? Écrivez-nous sur WhatsApp au +212 6 60 02 11 17.',
    },
    en: {
      subject: 'Your request {reference} is awaiting confirmation',
      body: 'Hello {name}, your request {reference} has been received ({unit}, from {checkIn} to {checkOut}). It is not confirmed yet: our team will check it and confirm with you personally. Payment on arrival, no online prepayment. Any question? Message us on WhatsApp at +212 6 60 02 11 17.',
    },
    ar: {
      subject: 'طلبكم {reference} في انتظار التأكيد',
      body: 'مرحبًا {name}، تم استلام طلبكم {reference} ({unit}، من {checkIn} إلى {checkOut}). لم يُؤكَّد بعد: ستتحقق الإدارة منه وتؤكد لكم شخصيًا. الدفع عند الوصول، دون دفع مسبق عبر الإنترنت. أي سؤال؟ راسلونا عبر واتساب على ‎+212 6 60 02 11 17‎.',
    },
    es: {
      subject: 'Su solicitud {reference} está en espera de confirmación',
      body: 'Hola {name}, su solicitud {reference} se ha recibido correctamente ({unit}, del {checkIn} al {checkOut}). Aún no está confirmada: nuestra administración la verificará y le confirmará personalmente. Pago a la llegada, sin pago anticipado en línea. ¿Alguna pregunta? Escríbanos por WhatsApp al +212 6 60 02 11 17.',
    },
  },
  confirmation: {
    fr: {
      subject: 'Réservation confirmée {reference}',
      body: 'Bonjour {name}, bonne nouvelle : votre réservation {reference} est confirmée ({unit}, du {checkIn} au {checkOut}). Arrivée entre 14:00 et 23:00, départ entre 08:00 et 12:00. Paiement de votre séjour à l’arrivée. Nous avons hâte de vous accueillir à Tanger. Une question ? WhatsApp +212 6 60 02 11 17.',
    },
    en: {
      subject: 'Booking confirmed {reference}',
      body: 'Hello {name}, good news: your booking {reference} is confirmed ({unit}, from {checkIn} to {checkOut}). Check-in 14:00–23:00, check-out 08:00–12:00. Payment for your stay is made on arrival. We look forward to welcoming you to Tangier. Any question? WhatsApp +212 6 60 02 11 17.',
    },
    ar: {
      subject: 'تم تأكيد الحجز {reference}',
      body: 'مرحبًا {name}، خبر سار: تم تأكيد حجزكم {reference} ({unit}، من {checkIn} إلى {checkOut}). الوصول بين 14:00 و23:00 والمغادرة بين 08:00 و12:00. دفع ثمن الإقامة عند الوصول. نتطلع إلى استقبالكم في طنجة. أي سؤال؟ واتساب ‎+212 6 60 02 11 17‎.',
    },
    es: {
      subject: 'Reserva confirmada {reference}',
      body: 'Hola {name}, buenas noticias: su reserva {reference} está confirmada ({unit}, del {checkIn} al {checkOut}). Llegada entre las 14:00 y las 23:00, salida entre las 08:00 y las 12:00. El pago de su estancia se realiza a la llegada. Esperamos darle la bienvenida a Tánger. ¿Alguna pregunta? WhatsApp +212 6 60 02 11 17.',
    },
  },
  rejection: {
    fr: {
      subject: 'Votre demande {reference}',
      body: 'Bonjour {name}, nous sommes désolés : nous ne pouvons pas confirmer votre demande {reference} ({unit}, du {checkIn} au {checkOut}). Écrivez-nous sur WhatsApp au +212 6 60 02 11 17, nous chercherons une autre solution avec vous.',
    },
    en: {
      subject: 'Your request {reference}',
      body: 'Hello {name}, we are sorry: we cannot confirm your request {reference} ({unit}, from {checkIn} to {checkOut}). Message us on WhatsApp at +212 6 60 02 11 17 and we will look for another solution with you.',
    },
    ar: {
      subject: 'طلبكم {reference}',
      body: 'مرحبًا {name}، نأسف: لا يمكننا تأكيد طلبكم {reference} ({unit}، من {checkIn} إلى {checkOut}). راسلونا عبر واتساب على ‎+212 6 60 02 11 17‎ وسنبحث معكم عن حل آخر.',
    },
    es: {
      subject: 'Su solicitud {reference}',
      body: 'Hola {name}, lo sentimos: no podemos confirmar su solicitud {reference} ({unit}, del {checkIn} al {checkOut}). Escríbanos por WhatsApp al +212 6 60 02 11 17 y buscaremos otra solución con usted.',
    },
  },
  expired: {
    fr: {
      subject: 'Votre demande {reference} a expiré',
      body: 'Bonjour {name}, votre demande {reference} ({checkIn} → {checkOut}) n’a pas été confirmée dans le délai et a expiré. Contactez-nous sur WhatsApp au +212 6 60 02 11 17 pour une nouvelle demande.',
    },
    en: {
      subject: 'Your request {reference} has expired',
      body: 'Hello {name}, your request {reference} ({checkIn} → {checkOut}) was not confirmed in time and has expired. Contact us on WhatsApp at +212 6 60 02 11 17 for a new request.',
    },
    ar: {
      subject: 'انتهت صلاحية طلبكم {reference}',
      body: 'مرحبًا {name}، لم يُؤكَّد طلبكم {reference} ({checkIn} ← {checkOut}) في الأجل وانتهت صلاحيته. اتصلوا بنا عبر واتساب على ‎+212 6 60 02 11 17‎ لطلب جديد.',
    },
    es: {
      subject: 'Su solicitud {reference} ha caducado',
      body: 'Hola {name}, su solicitud {reference} ({checkIn} → {checkOut}) no se confirmó en el plazo y ha caducado. Contáctenos por WhatsApp al +212 6 60 02 11 17 para una nueva solicitud.',
    },
  },
  pre_arrival: {
    fr: {
      subject: 'Votre arrivée demain — {reference}',
      body: 'Bonjour {name}, votre séjour {unit} commence demain {checkIn}. Arrivée entre 14:00 et 23:00, paiement à l’arrivée. Parking gratuit dans la rue (pas de parking privé) : écrivez-nous sur WhatsApp au +212 6 60 02 11 17 avant votre arrivée, nous vous guiderons. À demain à Tanger !',
    },
    en: {
      subject: 'Your arrival tomorrow — {reference}',
      body: 'Hello {name}, your stay at {unit} begins tomorrow {checkIn}. Check-in 14:00–23:00, payment on arrival. Free street parking (no private parking): message us on WhatsApp at +212 6 60 02 11 17 before you arrive and we will guide you. See you tomorrow in Tangier!',
    },
    ar: {
      subject: 'وصولكم غدًا — {reference}',
      body: 'مرحبًا {name}، تبدأ إقامتكم في {unit} غدًا {checkIn}. الوصول بين 14:00 و23:00 والدفع عند الوصول. موقف مجاني في الشارع (لا موقف خاص بالمبنى): راسلونا عبر واتساب على ‎+212 6 60 02 11 17‎ قبل وصولكم وسنرشدكم. إلى الغد في طنجة!',
    },
    es: {
      subject: 'Su llegada mañana — {reference}',
      body: 'Hola {name}, su estancia en {unit} comienza mañana {checkIn}. Llegada entre las 14:00 y las 23:00, pago a la llegada. Aparcamiento gratuito en la calle (sin aparcamiento privado): escríbanos por WhatsApp al +212 6 60 02 11 17 antes de llegar y le guiaremos. ¡Hasta mañana en Tánger!',
    },
  },
  post_stay: {
    fr: {
      subject: 'Merci pour votre séjour — {reference}',
      body: 'Bonjour {name}, merci d’avoir séjourné à {unit}. Nous espérons que Tanger vous a plu et que l’appartement vous a convenu. Un retour, une question, un prochain séjour ? Écrivez-nous sur WhatsApp au +212 6 60 02 11 17 — réserver en direct reste le moyen le plus simple de revenir.',
    },
    en: {
      subject: 'Thank you for your stay — {reference}',
      body: 'Hello {name}, thank you for staying at {unit}. We hope you enjoyed Tangier and that the apartment suited you. Feedback, a question, a next stay? Message us on WhatsApp at +212 6 60 02 11 17 — booking direct remains the simplest way to return.',
    },
    ar: {
      subject: 'شكرًا لإقامتكم — {reference}',
      body: 'مرحبًا {name}، شكرًا لإقامتكم في {unit}. نرجو أن تكون طنجة قد أعجبتكم وأن الشقة ناسبتكم. ملاحظة أو سؤال أو إقامة قادمة؟ راسلونا عبر واتساب على ‎+212 6 60 02 11 17‎ — الحجز المباشر يبقى أبسط طريق للعودة.',
    },
    es: {
      subject: 'Gracias por su estancia — {reference}',
      body: 'Hola {name}, gracias por alojarse en {unit}. Esperamos que Tánger le haya gustado y que el apartamento le haya convenido. ¿Un comentario, una pregunta, una próxima estancia? Escríbanos por WhatsApp al +212 6 60 02 11 17 — reservar directamente sigue siendo la forma más sencilla de volver.',
    },
  },
  abandoned_follow_up: {
    fr: {
      subject: 'Votre séjour à Tanger — {reference}',
      body: 'Bonjour {name}, votre demande {reference} ({checkIn} → {checkOut}) a expiré sans confirmation. Souhaitez-vous que nous vérifiions d’autres dates ? Répondez à ce message ou écrivez-nous sur WhatsApp au +212 6 60 02 11 17. — Centrico Hospitality',
    },
    en: {
      subject: 'Your stay in Tangier — {reference}',
      body: 'Hello {name}, your request {reference} ({checkIn} → {checkOut}) expired without confirmation. Would you like us to check other dates? Reply to this message or message us on WhatsApp at +212 6 60 02 11 17. — Centrico Hospitality',
    },
    ar: {
      subject: 'إقامتكم في طنجة — {reference}',
      body: 'مرحبًا {name}، انتهت صلاحية طلبكم {reference} ({checkIn} ← {checkOut}) دون تأكيد. هل تريدون أن نتحقق من تواريخ أخرى؟ ردوا على هذه الرسالة أو راسلونا عبر واتساب على ‎+212 6 60 02 11 17‎. — Centrico Hospitality',
    },
    es: {
      subject: 'Su estancia en Tánger — {reference}',
      body: 'Hola {name}, su solicitud {reference} ({checkIn} → {checkOut}) caducó sin confirmación. ¿Desea que comprobemos otras fechas? Responda a este mensaje o escríbanos por WhatsApp al +212 6 60 02 11 17. — Centrico Hospitality',
    },
  },
};

/** Normalize a stored/payload language to a supported guest language.
 *  Unknown or legacy values read as French (the historical default). */
export function guestLang(v: unknown): Lang {
  return v === 'ar' || v === 'en' || v === 'es' || v === 'fr' ? v : 'fr';
}

/** Render a guest notification in the booking language.
 *  Dates are formatted in that language; unknown placeholders are
 *  left visible by tpl() so a missing var is obvious in QA, never
 *  silently blank. Admin-facing alerts stay French by design and
 *  must NOT use this function. */
export function guestNotification(
  lang: Lang,
  event: GuestNotificationEvent,
  vars: GuestNotificationVars,
): { subject: string; body: string } {
  const t = TEMPLATES[event][lang];
  const filled: Record<string, string> = {
    name: vars.name ?? '',
    reference: vars.reference ?? '',
    unit: vars.unit ?? '',
    property: vars.property ?? '',
    checkIn: vars.checkIn ? formatDateLang(lang, vars.checkIn) : '',
    checkOut: vars.checkOut ? formatDateLang(lang, vars.checkOut) : '',
    total: vars.totalMad != null ? String(vars.totalMad) : '',
  };
  return { subject: tpl(t.subject, filled), body: tpl(t.body, filled) };
}

export const GUEST_NOTIFICATION_EVENTS = Object.keys(
  TEMPLATES,
) as GuestNotificationEvent[];
