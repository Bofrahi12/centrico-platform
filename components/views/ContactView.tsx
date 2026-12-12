// Contact page view (/contact + /ar/contact + /en/contact).
import type { Metadata } from 'next';
import Chrome, { WhatsAppIcon } from '@/components/Chrome';
import ContactForm from '@/components/ContactForm';
import Reveal from '@/components/Reveal';
import TrackLink from '@/components/TrackLink';
import { MapCard } from '@/components/Sections';
import { getProperties, listUnits } from '@/components/server-data';
import LuxImage from '@/components/LuxImage';
import { displayName } from '@/components/format';
import { lux } from '@/lib/editorial';
import {
  CHECKIN, CHECKOUT, PHONE_FIXED_DISPLAY, PHONE_FIXED_TEL,
  PHONE_MOBILE_DISPLAY, PHONE_MOBILE_TEL,
} from '@/components/format';
import { whatsappLink, whatsappLinkFor, whatsappNumber } from '@/lib/whatsapp';
import {
  bookingWhatsappMessageLang, dict, localePath, localizeCity, pageMetadata, type Lang,
} from '@/lib/i18n';

export function contactMetadata(lang: Lang): Metadata {
  const t = dict(lang);
  return pageMetadata({
    lang,
    path: '/contact',
    title: t.contact.metaTitle,
    description: t.contact.metaDescription,
    image: '/media/poster-drone.jpg',
    imageAlt: t.meta.ogAlt,
  });
}

export default async function ContactView({ lang }: { lang: Lang }) {
  const t = dict(lang);
  const properties = await getProperties();
  const units = (await listUnits()).map((u) => ({
    slug: u.slug, name: displayName(u.name), propertyName: u.property_name || '',
  }));
  const wa = await whatsappLink(bookingWhatsappMessageLang(lang, {}));
  const waNumber = await whatsappNumber();

  return (
    <Chrome whatsappHref={wa} variant="solid" lang={lang} currentPath="/contact">
      <section className="plain-head">
        <div className="wrap">
          <p className="eyebrow">{t.contact.eyebrow}</p>
          <h1>{t.contact.titleA} <em>{t.contact.titleB}</em></h1>
          <p className="lead">{t.contact.lead}</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 44 }}>
        <div className="wrap contact-grid">
          <Reveal>
            <div className="contact-lines">
              <div className="contact-line">
                <span>WhatsApp</span>
                <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'contact_page' }}>
                  <b dir="ltr">{PHONE_MOBILE_DISPLAY}</b>
                </TrackLink>
              </div>
              <div className="contact-line">
                <span>{t.contact.fixedLine}</span>
                <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: 'contact_page' }}>
                  <b dir="ltr">{PHONE_FIXED_DISPLAY}</b>
                </TrackLink>
              </div>
              <div className="contact-line">
                <span>{t.contact.mobileLine}</span>
                <TrackLink href={PHONE_MOBILE_TEL} event="phone_click" eventParams={{ location: 'contact_page' }}>
                  <b dir="ltr">{PHONE_MOBILE_DISPLAY}</b>
                </TrackLink>
              </div>
              {properties.map((prop) => (
                <div className="contact-line" key={prop.slug}>
                  <span>{prop.name}</span>
                  <b style={{ fontSize: 21 }}>{prop.address}, {localizeCity(lang, prop.city)}</b>
                </div>
              ))}
              <div className="contact-line">
                <span>{t.contact.hoursLine}</span>
                <b style={{ fontSize: 21 }} dir="ltr">{CHECKIN} · {CHECKOUT}</b>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 28 }}>
              <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'contact_cta' }} className="btn wa">
                <WhatsAppIcon size={18} /> {t.contact.whatsappDirect}
              </TrackLink>
              <a className="btn ghost" href={`${localePath(lang, '/')}#disponibilites`}>{t.common.checkAvailability}</a>
            </div>
            <p className="small" style={{ marginTop: 20 }}>{t.contact.practicalNote}</p>
          </Reveal>
          <Reveal>
            <ContactForm whatsappNumber={waNumber} lang={lang} units={units} />
          </Reveal>
        </div>
      </section>

      {/* romantic surprises — real photo, no invented packages/prices */}
      <section className="section" id="surprises" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal variant="scale">
            <div className="surprises contact-surprises">
              <div className="lazy-video-poster">
                <LuxImage src="/media/poster-romantic.jpg" alt={t.home.surprisesAlt} sizes="(max-width: 860px) 100vw, 1240px" />
              </div>
              <div className="sur-in">
                <p className="eyebrow light">{t.home.surprisesEyebrow}</p>
                <h2>{t.home.surprisesTitleA} <em>{t.home.surprisesTitleB}</em></h2>
                <p>{t.home.surprisesText}</p>
                <div className="chip-row">
                  {t.home.surprisesChips.map((chip) => (
                    <span className="chip" key={chip}>{chip}</span>
                  ))}
                </div>
                <div>
                  <a className="btn light" href="#contact-form">{t.home.surprisesCta}</a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section tint">
        <div className="wrap">
          <div className="sec-head">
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
