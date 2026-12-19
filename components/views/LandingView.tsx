// Segment landing view (Luxury / Family / Romantic / Central), rendered
// in FR/AR/EN/ES from lib/i18n/landings.ts. Real inventory only: unit
// chapters come from the live DB list, ratings render sourced from the
// unit rows, no invented prices/landmarks/quotes.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Chrome, { WhatsAppIcon } from '@/components/Chrome';
import AvailabilitySearch from '@/components/AvailabilitySearch';
import LuxImage from '@/components/LuxImage';
import Reveal from '@/components/Reveal';
import TrackLink from '@/components/TrackLink';
import SmartCta from '@/components/SmartCta';
import PageView from '@/components/PageView';
import { FaqList, UnitChapter } from '@/components/Sections';
import { breadcrumbLd, faqLd, organizationLd, webPageLd, SITE, jsonLdScript } from '@/lib/seo';
import { pageKeyword } from '@/lib/seo-keywords';
import { getPhotosByUnit, listUnits, toUnitCard } from '@/components/server-data';
import { PHONE_FIXED_DISPLAY, PHONE_FIXED_TEL } from '@/components/format';
import { whatsappLink } from '@/lib/whatsapp';
import { orderUnitPhotos } from '@/lib/editorial';
import { LANDINGS, landingBySlug } from '@/lib/i18n/landings';
import { HOME_SECTIONS } from '@/lib/i18n/home-sections';
import {
  bookingWhatsappMessageLang, dict, htmlLang, localePath, localizeUnitName,
  pageMetadata, type Lang,
} from '@/lib/i18n';


// Phase 32 GEO/AI answer-first blocks: factual, citable summaries for
// absent-intent landings (generic FR, Arabic direct/pay, EN rental,
// ES turístico). No ranking claim, no invented comparison: direct is a
// manually confirmed request with pay-on-arrival; platform terms vary.
const GEO_ANSWER: Record<string, Record<Lang, { h: string; p: string }>> = {
  'appartements-luxe-tanger': {
    fr: { h: 'Location appartement de luxe à Tanger, en direct', p: 'Centrico propose 17 appartements meublés à Idrissia et Bendiban, de 599 à 873 MAD la nuit ; la sélection luxe ci-dessous va de 599 à 735 MAD. Vous envoyez une demande, l’administration confirme personnellement, et vous payez à l’arrivée sans prépaiement en ligne. Animaux non autorisés.' },
    en: { h: 'Luxury apartment rental in Tangier, booked direct', p: 'Centrico offers 17 furnished apartments in Idrissia and Bendiban, from 599 to 873 MAD per night; the luxury selection below runs 599 to 735 MAD. You send a request, the team confirms personally, and you pay on arrival with no online prepayment. Pets are not allowed.' },
    ar: { h: 'شقق فاخرة في طنجة للكراء اليومي والحجز المباشر', p: 'تقدم سنتريكو 17 شقة مفروشة في الإدريسية وبندبان من 599 إلى 873 درهمًا لليلة، والمختارات الفاخرة أسفله من 599 إلى 735 درهمًا. ترسلون طلبًا، تؤكده الإدارة شخصيًا، وتدفعون عند الوصول دون دفع مسبق عبر الإنترنت. الحيوانات الأليفة غير مسموح بها.' },
    es: { h: 'Apartamentos turísticos de lujo en Tánger, reserva directa', p: 'Centrico ofrece 17 apartamentos amueblados en Idrissia y Bendiban, de 599 a 873 MAD por noche; la selección de lujo siguiente va de 599 a 735 MAD. Envía una solicitud, la administración confirma personalmente y paga a la llegada, sin prepago en línea. No se admiten mascotas.' },
  },
  'appartements-famille-tanger': {
    fr: { h: 'Location vacances à Tanger en famille, en direct', p: 'Sept appartements familiaux de deux chambres accueillent jusqu’à 5 voyageurs parmi les 17 appartements meublés Centrico à Idrissia et Bendiban, de 599 à 873 MAD la nuit. Demande confirmée personnellement par l’administration, paiement à l’arrivée, aucun prépaiement en ligne. Animaux non autorisés.' },
    en: { h: 'Family apartment rental in Tangier, booked direct', p: 'Seven two-bedroom family apartments sleep up to 5 guests among Centrico’s 17 furnished apartments in Idrissia and Bendiban, from 599 to 873 MAD per night. Your request is confirmed personally by the team, payment is on arrival, with no online prepayment. Pets are not allowed.' },
    ar: { h: 'كراء يومي عائلي في طنجة مع الدفع عند الوصول', p: 'سبع شقق عائلية بغرفتي نوم تستقبل حتى 5 ضيوف ضمن 17 شقة مفروشة لسنتريكو في الإدريسية وبندبان، من 599 إلى 873 درهمًا لليلة. تؤكد الإدارة طلبكم شخصيًا، والدفع عند الوصول دون دفع مسبق عبر الإنترنت. الحيوانات الأليفة غير مسموح بها.' },
    es: { h: 'Apartamentos turísticos familiares en Tánger, reserva directa', p: 'Siete apartamentos familiares de dos dormitorios alojan hasta 5 huéspedes entre los 17 apartamentos amueblados de Centrico en Idrissia y Bendiban, de 599 a 873 MAD por noche. La administración confirma su solicitud personalmente, el pago es a la llegada y no hay prepago en línea. No se admiten mascotas.' },
  },
  'appartements-centre-tanger': {
    fr: { h: 'Location appartement à Tanger : la réponse directe', p: 'Pour une location appartement à Tanger en courte durée, Centrico réunit 17 appartements meublés aux adresses Idrissia et Bendiban, de 599 à 873 MAD la nuit, photos réelles et tarifs par nuit affichés. La réservation directe est une demande confirmée personnellement, avec paiement à l’arrivée et sans prépaiement en ligne. Animaux non autorisés.' },
    en: { h: 'Apartment rental in Tangier: the direct answer', p: 'For a short-stay apartment rental in Tangier, Centrico brings together 17 furnished apartments at its Idrissia and Bendiban addresses, from 599 to 873 MAD per night, with real photos and nightly rates shown. Direct booking is a request confirmed personally, with payment on arrival and no online prepayment. Pets are not allowed.' },
    ar: { h: 'حجز شقة في طنجة مباشرة والدفع عند الوصول', p: 'لكراء شقة مفروشة باليوم في طنجة، تجمع سنتريكو 17 شقة مفروشة في عنواني الإدريسية وبندبان من 599 إلى 873 درهمًا لليلة، بصور حقيقية وأسعار لليلة معروضة. الحجز المباشر طلب تؤكده الإدارة شخصيًا، والدفع عند الوصول دون دفع مسبق عبر الإنترنت. الحيوانات الأليفة غير مسموح بها.' },
    es: { h: 'Apartamentos turísticos en Tánger: la respuesta directa', p: 'Para un alquiler vacacional por días en Tánger, Centrico reúne 17 apartamentos amueblados en sus direcciones de Idrissia y Bendiban, de 599 a 873 MAD por noche, con fotos reales y precios por noche visibles. La reserva directa es una solicitud confirmada personalmente, con pago a la llegada y sin prepago en línea. No se admiten mascotas.' },
  },
  'sejour-romantique-tanger': {
    fr: { h: 'Séjour romantique à Tanger, réservé en direct', p: 'Centrico propose 17 appartements meublés à Idrissia et Bendiban, de 599 à 873 MAD la nuit, et des surprises romantiques préparées sur demande via WhatsApp. La demande est confirmée personnellement par l’administration, avec paiement à l’arrivée et sans prépaiement en ligne. Animaux non autorisés.' },
    en: { h: 'Romantic stay in Tangier, booked direct', p: 'Centrico offers 17 furnished apartments in Idrissia and Bendiban, from 599 to 873 MAD per night, with romantic surprises prepared on request via WhatsApp. Your request is confirmed personally by the team, with payment on arrival and no online prepayment. Pets are not allowed.' },
    ar: { h: 'إقامة رومانسية في طنجة بالحجز المباشر', p: 'تقدم سنتريكو 17 شقة مفروشة في الإدريسية وبندبان من 599 إلى 873 درهمًا لليلة، مع مفاجآت رومانسية تُهيَّأ عند الطلب عبر واتساب. تؤكد الإدارة طلبكم شخصيًا، والدفع عند الوصول دون دفع مسبق عبر الإنترنت. الحيوانات الأليفة غير مسموح بها.' },
    es: { h: 'Estancia romántica en Tánger, reserva directa', p: 'Centrico ofrece 17 apartamentos amueblados en Idrissia y Bendiban, de 599 a 873 MAD por noche, con sorpresas románticas preparadas bajo petición por WhatsApp. La administración confirma su solicitud personalmente, con pago a la llegada y sin prepago en línea. No se admiten mascotas.' },
  },
};

const GEO_COMPARE: Record<Lang, { h: string; q: string; direct: string; platform: string }> = {
  fr: { h: 'Réserver en direct ou via une plateforme ?', q: 'Quelle est la différence entre réserver en direct chez Centrico et via une plateforme ?', direct: 'En direct : demande confirmée personnellement par l’administration, paiement à l’arrivée, aucun prépaiement en ligne, contact WhatsApp avec la maison, tarifs 599–873 MAD par nuit affichés.', platform: 'Via une plateforme : confirmation, prépaiement et annulation selon les conditions de la plateforme et de l’annonce. Comparez le total et les conditions avant de choisir.' },
  en: { h: 'Book direct or via a platform?', q: 'What is the difference between booking direct with Centrico and via a platform?', direct: 'Direct: a request confirmed personally by the team, payment on arrival, no online prepayment, WhatsApp contact with the house, nightly rates of 599–873 MAD shown.', platform: 'Via a platform: confirmation, prepayment and cancellation follow the platform and listing terms. Compare the total and the conditions before choosing.' },
  ar: { h: 'الحجز المباشر أم عبر منصة؟', q: 'ما الفرق بين الحجز المباشر لدى سنتريكو والحجز عبر منصة؟', direct: 'مباشرة: طلب تؤكده الإدارة شخصيًا، دفع عند الوصول، دون دفع مسبق عبر الإنترنت، تواصل واتساب مع البيت، وأسعار 599–873 درهمًا لليلة معروضة.', platform: 'عبر منصة: التأكيد والدفع المسبق والإلغاء حسب شروط المنصة والإعلان. قارنوا المجموع والشروط قبل الاختيار.' },
  es: { h: '¿Reserva directa o mediante una plataforma?', q: '¿Cuál es la diferencia entre reservar directamente con Centrico y mediante una plataforma?', direct: 'Directo: solicitud confirmada personalmente por la administración, pago a la llegada, sin prepago en línea, contacto WhatsApp con la casa y precios de 599–873 MAD por noche visibles.', platform: 'Mediante una plataforma: la confirmación, el prepago y la cancelación siguen las condiciones de la plataforma y del anuncio. Compare el total y las condiciones antes de elegir.' },
};

export function landingMetadata(lang: Lang, slug: string): Metadata {
  const landing = landingBySlug(slug);
  if (!landing) return { title: 'CENTRICO' };
  const c = landing.copy[lang];
  const kw = pageKeyword(`/${slug}`);
  return pageMetadata({
    lang,
    path: `/${slug}`,
    title: c.metaTitle,
    absoluteTitle: true,
    description: c.metaDescription,
    ogTitle: c.metaTitle,
    ogDescription: c.metaDescription,
    keywords: kw ? [kw.primary[lang], ...kw.secondary[lang]] : undefined,
    image: landing.heroPhoto,
    imageAlt: c.titleA,
  });
}

export default async function LandingView({ lang, slug }: { lang: Lang; slug: string }) {
  const landing = landingBySlug(slug);
  if (!landing) notFound();
  const t = dict(lang);
  const c = landing.copy[lang];
  const p = (path: string) => localePath(lang, path);
  const units = await listUnits();
  const photos = await getPhotosByUnit();
  const bySlug = new Map(units.map((u) => [u.slug, u]));
  const featured = landing.units
    .map((s) => bySlug.get(s))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));
  const wa = await whatsappLink(bookingWhatsappMessageLang(lang, {}));
  const others = LANDINGS.filter((l) => l.slug !== slug);

  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: c.metaTitle,
    inLanguage: htmlLang(lang),
    itemListElement: featured.map((u, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: localizeUnitName(lang, toUnitCard(u).name),
      url: `${SITE}${p(`/appartements/${u.slug}`)}`,
    })),
  };

  return (
    <Chrome common={t.common} whatsappHref={wa} variant="overlay" lang={lang} currentPath={`/${slug}`}>
      <PageView event="landing_view" lang={lang} location={slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationLd(lang)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(webPageLd(lang, `/${slug}`, c.metaTitle, c.metaDescription)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbLd([
        { name: t.common.navHome, path: '/' },
        { name: c.navLabel, path: `/${slug}` },
      ], lang)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(itemListLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faqLd([...c.faqs, { q: GEO_COMPARE[lang].q, a: `${GEO_COMPARE[lang].direct} ${GEO_COMPARE[lang].platform}` }])) }} />

      <section className="landing-hero">
        <div className="landing-hero-media" aria-hidden="true">
          <LuxImage src={landing.heroPhoto} alt={`${c.titleA} ${c.titleB} — CENTRICO, ${t.common.tangier}`} sizes="100vw" priority />
        </div>
        <div className="wrap landing-hero-in">
          <nav className="crumbs" aria-label={t.common.breadcrumb}>
            <a href={p('/')}>{t.common.navHome}</a><span aria-hidden="true">/</span>
            <span aria-current="page">{c.navLabel}</span>
          </nav>
          <p className="eyebrow light">{c.eyebrow}</p>
          <p className="hero-art" dir="ltr" aria-hidden="true">
            <span className="hero-art-rule" />THE ART OF STAYING<span className="hero-art-rule" />
          </p>
          <h1>{c.titleA} <em>{c.titleB}</em></h1>
          <p className="lead landing-hero-lead">{c.intro}</p>
          <div className="row landing-hero-ctas">
            <a className="btn light" href="#disponibilites">{t.common.checkAvailability}</a>
            <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: `landing_${slug}`, lang }} className="btn outline-light">
              <WhatsAppIcon size={17} /> WhatsApp
            </TrackLink>
          </div>
        </div>
      </section>

      <section className="section landing-search-section">
        <div className="wrap">
          <AvailabilitySearch strings={{ search: t.search, common: t.common }} lang={lang} />
          <p className="trust-strip landing-trust">
            <span>{t.common.payAtArrival}</span>
            <span>{t.common.noPrepayment}</span>
          </p>
        </div>
      </section>


      <section className="section">
        <div className="wrap landing-prose">
          <article className="landing-block">
            <h2>{GEO_ANSWER[slug][lang].h}</h2>
            <p>{GEO_ANSWER[slug][lang].p}</p>
          </article>
          <article className="landing-block">
            <h2>{GEO_COMPARE[lang].h}</h2>
            <p>{GEO_COMPARE[lang].direct}</p>
            <p>{GEO_COMPARE[lang].platform}</p>
          </article>
        </div>
      </section>

      <section className="section tint">
        <div className="wrap landing-prose">
          {c.sections.map((s, i) => (
            <Reveal key={s.h} delay={i * 90}>
              <article className="landing-block">
                <span className="landing-block-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h2>{s.h}</h2>
                <p>{s.p}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section" id="collection">
        <div className="wrap">
          <div className="sec-head mx-io">
            <p className="eyebrow">{c.eyebrow}</p>
            <h2>{c.unitsTitle}</h2>
            <p className="lead">{c.unitsLead}</p>
          </div>
          {featured.map((u, i) => (
            <UnitChapter
              key={u.slug}
              unit={toUnitCard(u)}
              photo={orderUnitPhotos(u.slug, photos.get(u.id) ?? [])[0]?.url}
              index={i}
              lang={lang}
            />
          ))}
          <p className="small" style={{ marginTop: 28 }}>
            <a className="link-arrow" href={`${p('/')}#collection`}>
              {t.unit.wholeCollection} <span aria-hidden="true">→</span>
            </a>
          </p>
        </div>
      </section>

      <section className="section tint" id="faq">
        <div className="wrap faq-wrap">
          <div className="sec-head mx-io">
            <p className="eyebrow">{t.home.faqEyebrow}</p>
            <h2>{t.home.faqTitleA} <em>{t.home.faqTitleB}</em></h2>
          </div>
          <FaqList faqs={c.faqs} lang={lang} location={slug} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head mx-io">
            <p className="eyebrow">{t.common.footerInfo}</p>
            <h2>{HOME_SECTIONS[lang].landingsLabel}</h2>
          </div>
          <nav className="landing-others" aria-label={t.common.footerInfo}>
            {others.map((l) => (
              <a key={l.slug} className="landing-other" href={p(`/${l.slug}`)}>
                <span>{l.copy[lang].anchorLabel ?? l.copy[lang].navLabel}</span>
                <span aria-hidden="true">→</span>
              </a>
            ))}
            <a className="landing-other" href={p('/guide-tanger')}>
              <span>{lang === 'ar' ? 'دليل طنجة' : lang === 'en' ? 'Tangier guide' : lang === 'es' ? 'Guía de Tánger' : 'Guide de Tanger : Idrissia et Bendiban'}</span>
              <span aria-hidden="true">→</span>
            </a>
            <a className="landing-other" href={p('/proprietes/centrico-1')}>
              <span>{lang === 'ar' ? 'شقق مفروشة في الإدريسية، طنجة' : lang === 'en' ? 'Furnished apartments in Idrissia, Tangier' : lang === 'es' ? 'Apartamentos amueblados en Idrissia, Tánger' : 'Appartements meublés à Idrissia, Tanger'}</span><span aria-hidden="true">→</span>
            </a>
            <a className="landing-other" href={p('/proprietes/centrico-2')}>
              <span>{lang === 'ar' ? 'شقق مفروشة في بندبان، طنجة' : lang === 'en' ? 'Furnished apartments in Bendiban, Tangier' : lang === 'es' ? 'Apartamentos amueblados en Bendiban, Tánger' : 'Appartements meublés à Bendiban, Tanger'}</span><span aria-hidden="true">→</span>
            </a>
            <a className="landing-other" href={p('/reservation')}>
              <span>{t.common.reserve}</span><span aria-hidden="true">→</span>
            </a>
            <a className="landing-other" href={p('/contact')}>
              <span>{t.common.navContact}</span><span aria-hidden="true">→</span>
            </a>
            <a className="landing-other" href={p('/guide-idrissia-bendiban')}>
              <span>{lang === 'ar' ? 'الإدريسية أم بندبان؟' : lang === 'en' ? 'Idrissia or Bendiban?' : lang === 'es' ? '¿Idrissia o Bendiban?' : 'Idrissia ou Bendiban ?'}</span>
              <span aria-hidden="true">→</span>
            </a>
          </nav>
        </div>
      </section>

      <section className="section cta-section">
        <div className="cta-band wrap mx-io">
          <p className="eyebrow center">{t.home.ctaEyebrow}</p>
          <h2>{t.home.ctaTitleA} <em>{t.home.ctaTitleB}</em></h2>
          <p className="lead cta-lead">{t.home.ctaLead}</p>
          <div className="row">
            <a className="btn" href="#disponibilites">{t.common.checkAvailability}</a>
            <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: `landing_cta_${slug}`, lang }} className="btn wa">
              <WhatsAppIcon size={18} /> WhatsApp
            </TrackLink>
            <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: `landing_cta_${slug}`, lang }} className="btn ghost">
              <span dir="ltr">{PHONE_FIXED_DISPLAY}</span>
            </TrackLink>
          </div>
        </div>
      </section>
      <SmartCta checkAvailabilityLabel={t.common.checkAvailability} lang={lang} whatsappHref={wa} location={`landing_${slug}`} />
    </Chrome>
  );
}
