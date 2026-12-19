// Contact page view (/contact + /ar/contact + /en/contact).
import type { Metadata } from 'next';
import Chrome, { WhatsAppIcon } from '@/components/Chrome';
import ContactForm from '@/components/ContactForm';
import Reveal from '@/components/Reveal';
import TrackLink from '@/components/TrackLink';
import { MapCard } from '@/components/Sections';
import PageView from '@/components/PageView';
import { breadcrumbLd, organizationLd, SITE, jsonLdScript } from '@/lib/seo';
import { getProperties, listUnits } from '@/components/server-data';
import LuxImage from '@/components/LuxImage';
import { displayName } from '@/components/format';
import {
  CHECKIN, CHECKOUT, PHONE_FIXED_DISPLAY, PHONE_FIXED_TEL,
  PHONE_MOBILE_DISPLAY, PHONE_MOBILE_TEL,
} from '@/components/format';
import { whatsappLink, whatsappLinkFor, whatsappNumber } from '@/lib/whatsapp';
import {
  bookingWhatsappMessageLang, dict, localePath, localizeCity, pageMetadata, type Lang,
} from '@/lib/i18n';

/** Vision 3.0 local strings (dict untouched by this lane). */
const V3 = {
  fr: {
    heroKicker: 'THE ART OF STAYING',
    heroSurpriseCta: 'Préparer une surprise',
    surprisesWhatsapp: 'Surprise via WhatsApp',
    occasionAria: 'Préparer une surprise : {occasion}',
  },
  en: {
    heroKicker: 'THE ART OF STAYING',
    heroSurpriseCta: 'Prepare a surprise',
    surprisesWhatsapp: 'Surprise via WhatsApp',
    occasionAria: 'Prepare a surprise: {occasion}',
  },
  ar: {
    heroKicker: 'THE ART OF STAYING',
    heroSurpriseCta: 'هيئوا مفاجأة',
    surprisesWhatsapp: 'مفاجأة عبر واتساب',
    occasionAria: 'هيئوا مفاجأة: {occasion}',
  },
  es: {
    heroKicker: 'THE ART OF STAYING',
    heroSurpriseCta: 'Preparar una sorpresa',
    surprisesWhatsapp: 'Sorpresa por WhatsApp',
    occasionAria: 'Preparar una sorpresa: {occasion}',
  },
} as const;

/** Stable ?occasion= slugs, aligned with dict surprisesChips order. */
const OCCASION_SLUGS = ['anniversaire', 'romantique', 'sur-mesure'];

export function contactMetadata(lang: Lang): Metadata {
  const t = dict(lang);
  return pageMetadata({
    lang,
    path: '/contact',
    title: t.contact.metaTitle,
    absoluteTitle: true,
    description: t.contact.metaDescription,
    image: '/media/poster-drone.jpg',
    imageAlt: t.meta.ogAlt,
  });
}

export default async function ContactView({ lang }: { lang: Lang }) {
  const t = dict(lang);
  const v3 = V3[lang];
  const properties = await getProperties();
  const units = (await listUnits()).map((u) => ({
    slug: u.slug, name: displayName(u.name), propertyName: u.property_name || '',
  }));
  const wa = await whatsappLink(bookingWhatsappMessageLang(lang, {}));
  const waNumber = await whatsappNumber();
  const waSurprises = whatsappLinkFor(waNumber, t.whatsapp.surprises);
  const contactPath = localePath(lang, '/contact');
  const surpriseHref = `${contactPath}?subject=surprises#contact-form`;
  const occasionHref = (i: number) =>
    `${contactPath}?subject=surprises&occasion=${OCCASION_SLUGS[i] ?? 'romantique'}#contact-form`;

  return (
    <Chrome common={t.common} whatsappHref={wa} variant="solid" lang={lang} currentPath="/contact">
      <PageView event="contact_view" lang={lang} location="contact" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationLd(lang)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript({
        '@context': 'https://schema.org', '@type': 'ContactPage',
        name: t.contact.metaTitle, url: `${SITE}${contactPath}`,
        about: { '@id': `${SITE}/#organization` },
      }) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbLd([
        { name: t.common.navHome, path: '/' }, { name: t.common.navContact, path: '/contact' },
      ], lang)) }} />
      {/* Emotional luxury hero band — real photo (poster-drone, the same
          frame as the contact OG image), no stock/AI imagery. */}
      <section className="plain-head v3-contact-hero">
        <div className="v3-contact-hero-media" aria-hidden="true">
          <LuxImage
            src="/media/poster-drone.jpg"
            alt={`CENTRICO Hospitality — ${t.common.tangier}`}
            sizes="100vw"
            priority
            className="v3-contact-hero-img"
          />
          <span className="v3-contact-hero-shade" />
        </div>
        <div className="wrap v3-contact-hero-in">
          <Reveal variant="text">
            <p className="eyebrow v3-contact-hero-eyebrow">{t.contact.eyebrow}</p>
          </Reveal>
          <Reveal variant="text" delay={90}>
            <h1 className="v3-contact-hero-title">{t.contact.titleA} <em>{t.contact.titleB}</em></h1>
          </Reveal>
          <Reveal delay={180}>
            <p className="lead v3-contact-hero-lead">{t.contact.lead}</p>
            <p className="v3-contact-hero-kicker" dir="ltr">{v3.heroKicker}</p>
            <div className="v3-contact-hero-ctas">
              <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'contact_hero', lang }} className="btn wa v3-contact-hero-wa">
                <WhatsAppIcon size={18} /> {t.contact.whatsappDirect}
              </TrackLink>
              <a
                className="btn light v3-contact-hero-surprise"
                href={surpriseHref}
                data-v3-contact-subject="surprises"
              >
                {v3.heroSurpriseCta}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section v3-contact-section" style={{ paddingTop: 44 }}>
        <div className="wrap contact-grid v3-contact-grid">
          <Reveal>
            <div className="contact-lines v3-contact-lines">
              <div className="contact-line v3-contact-line">
                <span>WhatsApp</span>
                <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'contact_page', lang }}>
                  <b dir="ltr">{PHONE_MOBILE_DISPLAY}</b>
                </TrackLink>
              </div>
              <div className="contact-line v3-contact-line">
                <span>{t.contact.fixedLine}</span>
                <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: 'contact_page', lang }}>
                  <b dir="ltr">{PHONE_FIXED_DISPLAY}</b>
                </TrackLink>
              </div>
              <div className="contact-line v3-contact-line">
                <span>{t.contact.mobileLine}</span>
                <TrackLink href={PHONE_MOBILE_TEL} event="phone_click" eventParams={{ location: 'contact_page', lang }}>
                  <b dir="ltr">{PHONE_MOBILE_DISPLAY}</b>
                </TrackLink>
              </div>
              {properties.map((prop) => (
                <div className="contact-line v3-contact-line" key={prop.slug}>
                  <span>{prop.name}</span>
                  <a href={localePath(lang, `/proprietes/${prop.slug}`)}>
                    <b style={{ fontSize: 21 }}>{prop.address}, {localizeCity(lang, prop.city)}</b>
                  </a>
                </div>
              ))}
              <div className="contact-line v3-contact-line">
                <span>{t.contact.hoursLine}</span>
                <b style={{ fontSize: 21 }} dir="ltr">{CHECKIN} · {CHECKOUT}</b>
              </div>
            </div>
            <div className="v3-contact-ctas" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 28 }}>
              <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'contact_cta', lang }} className="btn wa">
                <WhatsAppIcon size={18} /> {t.contact.whatsappDirect}
              </TrackLink>
              <a className="btn ghost" href={`${localePath(lang, '/')}#disponibilites`}>{t.common.checkAvailability}</a>
            </div>
            <p className="small" style={{ marginTop: 20 }}>{t.contact.practicalNote}</p>
          </Reveal>
          <Reveal variant="depth">
            <ContactForm strings={{ contact: t.contact, whatsapp: t.whatsapp, surprisesChips: t.home.surprisesChips }} whatsappNumber={waNumber} lang={lang} units={units} />
          </Reveal>
        </div>
      </section>

      {/* Romantic surprises — real photo, no invented packages/prices.
          Occasion chips are links that preselect subject + occasion in
          the form above (query params; intercepted in place by
          ContactForm when JS is on). */}
      <section className="section v3-surprises-section" id="surprises" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal variant="image">
            <div className="surprises contact-surprises v3-surprises-band">
              <div className="lazy-video-poster v3-surprises-media">
                <LuxImage src="/media/poster-romantic.jpg" alt={t.home.surprisesAlt} sizes="(max-width: 860px) 100vw, 1240px" />
              </div>
              <div className="sur-in v3-surprises-in">
                <p className="eyebrow light v3-surprises-eyebrow">{t.home.surprisesEyebrow}</p>
                <h2 className="v3-surprises-title">{t.home.surprisesTitleA} <em>{t.home.surprisesTitleB}</em></h2>
                <p className="v3-surprises-text">{t.home.surprisesText}</p>
                <div className="chip-row v3-surprise-chips">
                  {t.home.surprisesChips.map((chip, i) => (
                    <a
                      className="chip v3-surprise-chip"
                      key={chip}
                      href={occasionHref(i)}
                      data-v3-contact-subject="surprises"
                      data-v3-occasion={OCCASION_SLUGS[i]}
                      aria-label={v3.occasionAria.replace('{occasion}', chip)}
                    >
                      {chip}
                    </a>
                  ))}
                </div>
                <div className="v3-surprises-ctas">
                  <a
                    className="btn light v3-surprises-cta"
                    href={surpriseHref}
                    data-v3-contact-subject="surprises"
                  >
                    {t.home.surprisesCta}
                  </a>
                  <TrackLink
                    href={waSurprises}
                    event="whatsapp_click"
                    eventParams={{ location: 'contact_surprises', lang }}
                    className="btn wa v3-surprises-wa"
                  >
                    <WhatsAppIcon size={18} /> {v3.surprisesWhatsapp}
                  </TrackLink>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section tint v3-contact-maps">
        <div className="wrap">
          <div className="sec-head mx-io">
            <p className="eyebrow">{t.contact.addressesEyebrow}</p>
            <h2>{t.contact.findUsA} <em>{t.contact.findUsB}</em></h2>
          </div>
          <div className="maps">
            {properties.map((prop) => (
              <Reveal key={prop.slug}>
                <MapCard
                  property={prop}
                  lang={lang}
                  whatsappHref={whatsappLinkFor(waNumber, bookingWhatsappMessageLang(lang, { propertyName: prop.name }))}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </Chrome>
  );
}
