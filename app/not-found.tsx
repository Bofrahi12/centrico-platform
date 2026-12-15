// Branded, localized 404 (staging audit 2026-12-14: unknown paths fell
// back to the generic Next.js title/body). Language comes from the
// middleware header, same as the root layout. Noindex: a 404 must never
// compete with real pages; follow keeps the recovery links crawlable.
// Copy states only the existing model (manual confirmation, payment on
// arrival) — no invented availability, prices or claims.
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { LANG_HEADER, dict, isLang, localePath, type Lang } from '@/lib/i18n';

const COPY: Record<Lang, {
  title: string; eyebrow: string; heading: string; body: string;
  home: string; collection: string; request: string;
}> = {
  fr: {
    title: 'Page introuvable | CENTRICO',
    eyebrow: 'Erreur 404',
    heading: 'Cette page n’existe pas.',
    body: 'Le lien est peut-être ancien ou incomplet. Retrouvez nos 17 appartements meublés à Tanger, ou envoyez une demande : notre administration confirme personnellement, sans prépaiement en ligne — paiement à l’arrivée.',
    home: 'Retour à l’accueil',
    collection: 'Voir les appartements',
    request: 'Demander une réservation',
  },
  en: {
    title: 'Page not found | CENTRICO',
    eyebrow: 'Error 404',
    heading: 'This page does not exist.',
    body: 'The link may be old or incomplete. Browse our 17 furnished apartments in Tangier, or send a request: our team confirms personally, with no online prepayment — payment on arrival.',
    home: 'Back to home',
    collection: 'View the apartments',
    request: 'Request a booking',
  },
  ar: {
    title: 'الصفحة غير موجودة | CENTRICO',
    eyebrow: 'خطأ 404',
    heading: 'هذه الصفحة غير موجودة.',
    body: 'قد يكون الرابط قديمًا أو ناقصًا. تصفحوا شققنا المفروشة الـ17 في طنجة، أو أرسلوا طلبًا: تؤكد الإدارة شخصيًا، دون دفع مسبق عبر الإنترنت — الدفع عند الوصول.',
    home: 'العودة إلى الرئيسية',
    collection: 'عرض الشقق',
    request: 'طلب حجز',
  },
  es: {
    title: 'Página no encontrada | CENTRICO',
    eyebrow: 'Error 404',
    heading: 'Esta página no existe.',
    body: 'El enlace puede ser antiguo o estar incompleto. Vea nuestros 17 apartamentos amueblados en Tánger, o envíe una solicitud: nuestra administración confirma personalmente, sin pago anticipado en línea — pago a la llegada.',
    home: 'Volver al inicio',
    collection: 'Ver los apartamentos',
    request: 'Solicitar una reserva',
  },
};

async function currentLang(): Promise<Lang> {
  const v = (await headers()).get(LANG_HEADER);
  return isLang(v) ? v : 'fr';
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await currentLang();
  return {
    title: { absolute: COPY[lang].title },
    description: dict(lang).meta.siteDescription,
    robots: { index: false, follow: true },
  };
}

export default async function NotFound() {
  const lang = await currentLang();
  const c = COPY[lang];
  const p = (path: string) => localePath(lang, path);
  return (
    <main id="contenu" tabIndex={-1}>
      <section className="plain-head">
        <div className="wrap">
          <p className="eyebrow">{c.eyebrow}</p>
          <h1>{c.heading}</h1>
          <p className="lead">{c.body}</p>
          <p style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 24 }}>
            <a className="btn" href={p('/')}>{c.home}</a>
            <a className="btn ghost" href={`${p('/')}#collection`}>{c.collection}</a>
            <a className="btn ghost" href={p('/reservation')}>{c.request}</a>
          </p>
        </div>
      </section>
    </main>
  );
}
