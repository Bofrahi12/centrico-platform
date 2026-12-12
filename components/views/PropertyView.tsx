// Property page view (/proprietes/[slug] + /ar/… + /en/…).
// Luxury redesign: each building gets its own hero (real photo from its
// own units), mood accent, intro narrative and captioned gallery —
// Idrissia "the residence" vs Bendiban "the pied-à-terre collection".
// Unit lists only ever contain this building's verified units.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Chrome, { WhatsAppIcon } from '@/components/Chrome';
import LuxImage from '@/components/LuxImage';
import Reveal, { Parallax } from '@/components/Reveal';
import TrackLink from '@/components/TrackLink';
import AvailabilitySearch from '@/components/AvailabilitySearch';
import SmartCta from '@/components/SmartCta';
import { FacilitiesGrid, MapCard, UnitChapter, UnitIndexRow } from '@/components/Sections';
import {
  getPhotosByUnit, getProperties, getPropertyBySlug, listUnits, toUnitCard, parseFacilities,
} from '@/components/server-data';
import { CHECKIN, CHECKOUT, PHONE_FIXED_DISPLAY, PHONE_FIXED_TEL } from '@/components/format';
import { whatsappLink } from '@/lib/whatsapp';
import { buildingEditorial, lux, orderUnitPhotos, roomCaption } from '@/lib/editorial';
import {
  bookingWhatsappMessageLang, dict, localePath, localizeCity, localizeFacility,
  localizePropertyDescription, localizeUnitName, pageMetadata, tpl, type Lang,
} from '@/lib/i18n';

export async function propertyMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const t = dict(lang);
  const prop = await getPropertyBySlug(slug);
  if (!prop) return { title: t.property.notFound };
  const description = localizePropertyDescription(lang, prop.slug, prop.description);
  const ed = buildingEditorial(prop.slug);
  return pageMetadata({
    lang,
    path: `/proprietes/${prop.slug}`,
    title: tpl(t.property.metaTitle, { name: prop.name, address: prop.address }),
    description: tpl(t.property.metaDescription, {
      description, address: prop.address, city: localizeCity(lang, prop.city),
    }),
    ogTitle: `${prop.name} | Centrico Hospitality ${t.common.tangier}`,
    ogDescription: description,
    image: ed?.heroPhoto ?? prop.photo,
    imageAlt: prop.name,
  });
}

export default async function PropertyView({ lang, slug }: { lang: Lang; slug: string }) {
  const t = dict(lang);
  const p = (path: string) => localePath(lang, path);
  const property = await getPropertyBySlug(slug);
  if (!property) notFound();

  const units = (await listUnits()).filter((u) => u.property_slug === slug);
  const photos = await getPhotosByUnit();
  const facilities = parseFacilities(property.facilities);
  const wa = await whatsappLink(bookingWhatsappMessageLang(lang, { propertyName: property.name }));
  const featured = units.slice(0, 2);
  const rest = units.slice(2);
  const other = (await getProperties()).find((prop) => prop.slug !== slug);
  const description = localizePropertyDescription(lang, property.slug, property.description);
  const city = localizeCity(lang, property.city);
  const ed = buildingEditorial(slug);
  const maxGuests = Math.max(0, ...units.map((u) => u.capacity));
  const coverOf = (u: (typeof units)[number]) =>
    orderUnitPhotos(u.slug, photos.get(u.id) ?? [])[0]?.url;

  // Building gallery: one captioned real photo per unit of THIS building.
  const galleryPicks = units.flatMap((u) => {
    const ordered = orderUnitPhotos(u.slug, photos.get(u.id) ?? []);
    const photo = ordered[0];
    return photo ? [{ unit: u, photo }] : [];
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: property.name,
    url: `https://centrico.ma${p(`/proprietes/${property.slug}`)}`,
    telephone: '+212660021117',
    image: ed ? `https://centrico.ma${ed.heroPhoto}` : undefined,
    checkinTime: '14:00',
    checkoutTime: '12:00',
    currenciesAccepted: 'MAD',
    description,
    amenityFeature: facilities.map((name) => ({
      '@type': 'LocationFeatureSpecification', name: localizeFacility(lang, name),
    })),
    address: {
      '@type': 'PostalAddress',
      streetAddress: property.address,
      addressLocality: property.city,
      postalCode: property.postal_code || undefined,
      addressCountry: 'MA',
    },
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.common.navHome, item: `https://centrico.ma${p('/')}` },
      { '@type': 'ListItem', position: 2, name: property.name, item: `https://centrico.ma${p(`/proprietes/${property.slug}`)}` },
    ],
  };

  return (
    <Chrome whatsappHref={wa} variant="overlay" lang={lang} currentPath={`/proprietes/${slug}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <div
        className={`building building-${slug}`}
        style={ed ? ({ '--unit-accent': ed.accent } as React.CSSProperties) : undefined}
      >
        <section className="page-hero building-hero">
          <Parallax className="ph-media" strength={26}>
            <LuxImage
              src={ed?.heroPhoto ?? property.photo ?? ''}
              alt={tpl(t.property.heroAlt, { name: property.name, address: property.address })}
              sizes="(max-width:700px) 170vw, 100vw"
              priority
            />
          </Parallax>
          <div className="page-hero-in">
            <nav className="crumbs" aria-label={t.common.breadcrumb}>
              <a href={p('/')}>{t.common.navHome}</a><span aria-hidden="true">/</span><span aria-current="page">{property.name}</span>
            </nav>
            <p className="eyebrow light">
              {ed ? `${ed.district[lang]} · ` : ''}{tpl(t.property.heroEyebrow, { address: property.address, city })}
            </p>
            <h1>{property.name}</h1>
            {ed && <p className="ph-character">{ed.character[lang]}</p>}
            <p className="ph-sub">{ed ? ed.intro[lang] : description}</p>
            <p className="ph-meta">
              {tpl(lux(lang, 'apartmentsCount'), { n: units.length })}
              {maxGuests > 0 && <> · {tpl(lux(lang, 'upToGuests'), { n: maxGuests })}</>}
              {' · '}{lux(lang, 'realPhotos')}
            </p>
            <div className="hero-ctas">
              <a className="btn light" href="#disponibilites">{t.common.checkAvailability}</a>
              <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'property_hero', property: slug }} className="btn wa">
                <WhatsAppIcon size={18} /> WhatsApp
              </TrackLink>
            </div>
          </div>
        </section>

        {/* address + practical, facilities shown once */}
        <section className="section">
          <div className="wrap intro-split">
            <Reveal variant="left">
              <p className="eyebrow">{t.property.addressEyebrow}</p>
              <h2>{property.address}, <em>{city}</em></h2>
              <p className="lead">{description}</p>
              <ul className="check-list check-list-spaced">
                {t.property.checkList.map((item) => (
                  <li key={item}>{tpl(item, { checkin: CHECKIN, checkout: CHECKOUT })}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal variant="clip">
              <div className="img-frame building-intro-img">
                <LuxImage
                  src={ed?.cardPhoto ?? property.photo ?? ''}
                  alt={tpl(t.property.heroAlt, { name: property.name, address: property.address })}
                  sizes="(max-width: 860px) 100vw, 560px"
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* building gallery — this building's units only */}
        {galleryPicks.length > 0 && (
          <section className="section tint building-gallery-section">
            <div className="wrap">
              <div className="sec-head">
                <p className="eyebrow">{lux(lang, 'galleryEyebrow')}</p>
                <h2>{lux(lang, 'buildingGalleryTitle')}</h2>
                <p className="lead">{lux(lang, 'buildingGalleryLead')}</p>
              </div>
              <div className="home-gallery building-gallery">
                {galleryPicks.map(({ unit, photo }, i) => {
                  const unitName = localizeUnitName(lang, toUnitCard(unit).name);
                  const caption = roomCaption(lang, photo.room, unitName);
                  return (
                    <Reveal key={unit.slug} variant="clip" delay={(i % 4) * 90} className={`hg-cell hg-${i % 8}`}>
                      <a href={p(`/appartements/${unit.slug}`)} aria-label={caption}>
                        <LuxImage src={photo.url} alt={caption} sizes="(max-width: 700px) 50vw, 420px" />
                        <span className="hg-caption">{caption}</span>
                      </a>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* units of this building only */}
        <section className="section" id="appartements">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">{t.property.apartmentsEyebrow}</p>
              <h2>{t.property.stayAtA} <em>{property.name}</em></h2>
              <p className="lead">
                {units.length === 1
                  ? t.property.countOne
                  : tpl(t.property.countMany, { n: units.length })}
              </p>
            </div>
            {featured.map((u, i) => (
              <UnitChapter key={u.slug} unit={toUnitCard(u)} photo={coverOf(u)} index={i} lang={lang} />
            ))}
            {rest.length > 0 && (
              <div className="index-list index-list-spaced">
                {rest.map((u) => (
                  <UnitIndexRow key={u.slug} unit={toUnitCard(u)} photo={coverOf(u)} lang={lang} />
                ))}
              </div>
            )}
            {units.length === 0 && <p className="lead">{t.property.none}</p>}
          </div>
        </section>

        {/* practical + location */}
        <section className="section tint">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">{t.property.practicalEyebrow}</p>
              <h2>{t.property.practicalTitleA} <em>{t.property.practicalTitleB}</em></h2>
            </div>
            <Reveal><FacilitiesGrid properties={[property]} lang={lang} /></Reveal>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">{t.property.locationEyebrow}</p>
              <h2>{t.property.findUsA} <em>{t.property.findUsB}</em></h2>
            </div>
            <div className="maps maps-single">
              <Reveal><MapCard property={property} whatsappHref={wa} lang={lang} /></Reveal>
            </div>
            {other && (
              <p className="other-address">
                {t.property.otherAddress}{' '}
                <a className="link-arrow" href={p(`/proprietes/${other.slug}`)}>
                  {other.name} — {other.address} <span className="arrow-char" aria-hidden="true">→</span>
                </a>
              </p>
            )}
            <div className="building-search">
              <AvailabilitySearch lang={lang} defaultProperty={slug} />
            </div>
            <div className="cta-row">
              <a className="btn" href="#disponibilites">{t.common.checkAvailability}</a>
              <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: 'property_bottom' }} className="btn ghost">
                <span dir="ltr">{PHONE_FIXED_DISPLAY}</span>
              </TrackLink>
            </div>
          </div>
        </section>
      </div>
      <SmartCta lang={lang} whatsappHref={wa} reserveHref="#disponibilites" location={`building_${slug}`} />
    </Chrome>
  );
}
