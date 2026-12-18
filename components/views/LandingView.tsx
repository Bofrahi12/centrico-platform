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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faqLd(c.faqs)) }} />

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
              <span>{lang === 'ar' ? 'دليل طنجة' : lang === 'en' ? 'Tangier guide' : lang === 'es' ? 'Guía de Tánger' : 'Guide de Tanger'}</span>
              <span aria-hidden="true">→</span>
            </a>
            <a className="landing-other" href={p('/proprietes/centrico-1')}>
              <span>{lang === 'ar' ? 'شقق مفروشة في الإدريسية، طنجة' : lang === 'en' ? 'Furnished apartments in Idrissia, Tangier' : lang === 'es' ? 'Apartamentos amueblados en Idrissia, Tánger' : 'CENTRICO 1 · Idrissia'}</span><span aria-hidden="true">→</span>
            </a>
            <a className="landing-other" href={p('/proprietes/centrico-2')}>
              <span>{lang === 'ar' ? 'شقق مفروشة في بندبان، طنجة' : lang === 'en' ? 'Furnished apartments in Bendiban, Tangier' : lang === 'es' ? 'Apartamentos amueblados en Bendiban, Tánger' : 'CENTRICO 2 · Bendiban'}</span><span aria-hidden="true">→</span>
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
