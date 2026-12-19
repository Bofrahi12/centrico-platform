// Home page view, rendered in FR (/) , AR (/ar) and EN (/en).
// Luxury redesign 2026-12-11: cinematic hero slideshow (real photos, Ken Burns), docked availability search, two distinct building chapters,
// selected apartments, real-photo gallery, click-to-play surprises film.
import type { Metadata } from 'next';
import { FIXED_E164, WHATSAPP_E164 } from '@/lib/contact';
import Chrome, { WhatsAppIcon } from '@/components/Chrome';
import AvailabilitySearch from '@/components/AvailabilitySearch';
import LazyVideo from '@/components/LazyVideo';
import LuxImage from '@/components/LuxImage';
import Reveal, { Parallax } from '@/components/Reveal';
import TrackLink from '@/components/TrackLink';
import SmartCta from '@/components/SmartCta';
import PageView from '@/components/PageView';
import { organizationLd, websiteLd, ORG_ID, SITE, jsonLdScript , mapsProfileLd } from '@/lib/seo';
import {
  DirectBooking, DistanceChips, FacilitiesGrid, FaqSection, MapCard, RatingsGrid, UnitChapter,
} from '@/components/Sections';
import Collection, { type CollectionUnit, type FacilityKey } from '@/components/Collection';
import { Counter, HeroSlideshow } from '@/components/Motion';
import Marquee from '@/components/Marquee';
import Magnetic from '@/components/Magnetic';
import Tilt from '@/components/Tilt';
import EditorialRail from '@/components/EditorialRail';
import { getPhotosByUnit, getProperties, listUnits, toUnitCard, fullAddress, parseFacilities } from '@/components/server-data';
import { CHECKIN, CHECKOUT, PHONE_FIXED_DISPLAY, PHONE_FIXED_TEL, RATINGS } from '@/components/format';
import { whatsappLink, whatsappLinkFor, whatsappNumber } from '@/lib/whatsapp';
import {
  BUILDING_TO_CONFIRM, DISPUTED_SPECS, buildingEditorial, lux, orderUnitPhotos, roomCaption, unitEditorial,
} from '@/lib/editorial';
import { HOME_SECTIONS } from '@/lib/i18n/home-sections';
import { cancellationApproval, overridePendingCancellation } from '@/lib/setup-center';
import { LANDINGS } from '@/lib/i18n/landings';
import {
  bookingWhatsappMessageLang, dict, localePath, localeUrl, localizeFacility,
  localizePropertyDescription, localizeUnitName, pageMetadata, scoreLabel, tpl, type Lang,
} from '@/lib/i18n';

export function homeMetadata(lang: Lang): Metadata {
  const t = dict(lang);
  return pageMetadata({
    lang,
    path: '/',
    title: t.home.metaTitle,
    absoluteTitle: true,
    description: t.home.metaDescription,
    ogTitle: t.home.ogTitle,
    ogDescription: t.home.ogDescription,
    image: '/media/units/centrico-16-1.jpg',
    imageAlt: t.home.heroAlt,
    keywords: t.home.keywords,
  });
}

/** Vision 3.0: editorial head of the «recommended» collection order —
 *  terrace (C4), large Bendiban (C17), patio pied-à-terre (C5), Idrissia
 *  family flat (C1); the remaining units follow in property/id order.
 *  All 17 units render as editorial cards (components/Collection.tsx). */
const SELECTED = ['centrico-4', 'centrico-17', 'centrico-5', 'centrico-1'];

/** Vision 3.0 home strings (local — dict untouched by design). */
const V3_HOME = {
  fr: {
    silenceEyebrow: 'Le manifeste',
    silenceQuote: 'Le luxe, ici, n’est pas un décor. C’est le calme d’une adresse, la lumière d’une pièce, et le temps qui ralentit.',
    silenceCaption: 'Terrasse / balcon — Centrico 14, Bendiban',
    collectionEyebrow: 'La collection',
    heroSlides: 'Photos réelles de nos appartements',
    railLabel: 'La collection en images', railPrev: 'Photos précédentes', railNext: 'Photos suivantes', statExample: 'Exemple',
  },
  en: {
    silenceEyebrow: 'The manifesto',
    silenceQuote: 'Luxury, here, is not a décor. It is the calm of an address, the light in a room, and time slowing down.',
    silenceCaption: 'Terrace / balcony — Centrico 14, Bendiban',
    collectionEyebrow: 'The collection',
    heroSlides: 'Real photos of our apartments',
    railLabel: 'The collection in pictures', railPrev: 'Previous photos', railNext: 'Next photos', statExample: 'Example',
  },
  ar: {
    silenceEyebrow: 'بيان البيت',
    silenceQuote: 'الفخامة هنا ليست ديكورًا. إنها هدوء عنوان، وضوء غرفة، ووقت يتباطأ.',
    silenceCaption: 'التراس / البالكون — سنتريكو 14، بندبان',
    collectionEyebrow: 'المجموعة',
    heroSlides: 'صور حقيقية لشققنا',
    railLabel: 'المجموعة بالصور', railPrev: 'الصور السابقة', railNext: 'الصور التالية', statExample: 'مثال',
  },
  es: {
    silenceEyebrow: 'El manifiesto',
    silenceQuote: 'El lujo, aquí, no es un decorado. Es la calma de una dirección, la luz de una habitación y el tiempo que se ralentiza.',
    silenceCaption: 'Terraza / balcón — Centrico 14, Bendiban',
    collectionEyebrow: 'La colección',
    heroSlides: 'Fotos reales de nuestros apartamentos',
    railLabel: 'La colección en imágenes', railPrev: 'Fotos anteriores', railNext: 'Fotos siguientes', statExample: 'Ejemplo',
  },
} as const;

/** Stored FR facility string → canonical filter key. «Terrasse (certains
 *  appartements)» deliberately maps to nothing: it cannot be attributed to
 *  a specific unit, so it must not become a filter. */
function facilityKey(stored: string): FacilityKey | null {
  if (/wi-?fi/i.test(stored)) return 'wifi';
  if (/cuisine/i.test(stored)) return 'kitchen';
  if (/clim/i.test(stored)) return 'ac';
  // «Sécurité 24h/24» is unattested and romantic surprises are an
  // on-request service, not a building facility: neither is a filter
  // (apartment audit 2026-12-12).
  return null;
}

/** Split a headline into word spans for the CSS line/word reveal. The h1
 *  keeps an aria-label with the full text; spans are aria-hidden. */
function HeroWords({ text, offset }: { text: string; offset: number }) {
  return (
    <>
      {text.split(' ').map((word, i) => (
        <span key={i} className="v3-word" style={{ '--v3-w': offset + i } as React.CSSProperties}>
          <span className="v3-word-in">{word}</span>{' '}
        </span>
      ))}
    </>
  );
}

/** Home gallery: real photos across the collection, captioned by room. */
const GALLERY_PICKS: { slug: string; file: number }[] = [
  { slug: 'centrico-4', file: 2 },
  { slug: 'centrico-16', file: 1 },
  { slug: 'centrico-5', file: 2 },
  { slug: 'centrico-17', file: 2 },
  { slug: 'centrico-1', file: 1 },
  { slug: 'centrico-9', file: 1 },
  { slug: 'centrico-12', file: 1 },
  { slug: 'centrico-15', file: 1 },
];

export default async function HomeView({ lang }: { lang: Lang }) {
  const t = dict(lang);
  // Approved cancellation terms (admin approve+publish) override the
  // static pending FAQ copy; pending = byte-identical dict wording.
  const cancApproval = await cancellationApproval().catch(() => null);
  const faqs = cancApproval
    ? t.home.faqs.map((f) => ({ ...f, a: overridePendingCancellation(f.a, cancApproval, lang) }))
    : t.home.faqs;
  const p = (path: string) => localePath(lang, path);
  const properties = await getProperties();
  const units = await listUnits();
  const photos = await getPhotosByUnit();
  const wa = await whatsappLink(bookingWhatsappMessageLang(lang, {}));
  const waNumber = await whatsappNumber();
  const waSurprises = await whatsappLink(t.whatsapp.surprises);
  const bySlug = new Map(units.map((u) => [u.slug, u]));
  const coverOf = (u: (typeof units)[number]) =>
    orderUnitPhotos(u.slug, photos.get(u.id) ?? [])[0]?.url;
  // Vision 3.0 collection props: plain serializable data, pre-localized.
  // Recommended rank = SELECTED head, then property/id order (listUnits).
  const rankOf = new Map<string, number>();
  SELECTED.forEach((slug, i) => rankOf.set(slug, i));
  units.forEach((u, i) => { if (!rankOf.has(u.slug)) rankOf.set(u.slug, SELECTED.length + i); });
  const facilitiesOf = new Map(
    properties.map((prop) => [
      prop.slug,
      parseFacilities(prop.facilities).map(facilityKey).filter(Boolean) as FacilityKey[],
    ]),
  );
  const propBySlug = new Map(properties.map((prop) => [prop.slug, prop]));
  const collectionUnits: CollectionUnit[] = units.map((u) => {
    const card = toUnitCard(u);
    const ed = buildingEditorial(u.property_slug ?? '');
    const name = localizeUnitName(lang, card.name);
    const prop = propBySlug.get(card.property_slug);
    return {
      slug: u.slug,
      name,
      // Building-to-confirm units (C10/C11): no district/street address
      // on the card — same gate as coverAlt/metadata/schema.
      buildingLabel: ed && !BUILDING_TO_CONFIRM.has(u.slug)
        ? `${card.property_name} · ${ed.district[lang]}` : card.property_name,
      // Street address verbatim from the property record (audit: 0/17
      // cards showed it) + localized city name.
      address: prop && !BUILDING_TO_CONFIRM.has(u.slug)
        ? `${prop.address} · ${t.common.tangier}` : t.common.tangier,
      propertySlug: card.property_slug,
      href: p(`/appartements/${u.slug}`),
      reserveHref: `${p('/reservation')}?unit=${encodeURIComponent(u.slug)}`,
      cover: coverOf(u) ?? null,
      coverAlt: ed && !BUILDING_TO_CONFIRM.has(u.slug) ? `${name} — ${ed.district[lang]}, ${t.common.tangier}` : name,
      character: unitEditorial(u.slug)?.character[lang] ?? '',
      accent: unitEditorial(u.slug)?.accent ?? null,
      capacity: card.capacity,
      bedrooms: card.bedrooms,
      bedroomsDisputed: DISPUTED_SPECS[u.slug]?.includes('bedrooms') ?? false,
      beds: card.beds,
      bedsDisputed: DISPUTED_SPECS[u.slug]?.includes('beds') ?? false,
      // C2 surface is disputed (70 vs 45 m²): never shown as fact.
      sizeM2: u.slug === 'centrico-2' ? null : card.size_m2,
      priceMad: card.base_price_mad,
      bookingRating: card.booking_rating,
      bookingReviews: card.booking_reviews,
      airbnbRating: card.airbnb_rating,
      airbnbReviews: card.airbnb_reviews,
      ratingsCheckedAt: card.ratings_checked_at,
      // C2 amenities are unconfirmed (no confirmed listing) and C16's
      // air conditioning is unconfirmed: gate both (audit 2026-12-12).
      facilities: u.slug === 'centrico-2'
        ? []
        : (facilitiesOf.get(card.property_slug) ?? [])
            .filter((k) => !(u.slug === 'centrico-16' && k === 'ac')),
      rank: rankOf.get(u.slug) ?? 99,
    };
  });
  const collectionBuildings = properties.map((prop) => {
    const ed = buildingEditorial(prop.slug);
    return { slug: prop.slug, label: ed ? `${prop.name} · ${ed.district[lang]}` : prop.name };
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    '@id': `${SITE}/#lodging`,
    name: 'Centrico Hospitality',
    parentOrganization: { '@id': ORG_ID },
    slogan: 'Luxury fit into your stay',
    url: localeUrl(lang, '/'),
    telephone: [WHATSAPP_E164, FIXED_E164],
    image: 'https://centrico.ma/media/units/centrico-16-1.jpg',
    checkinTime: '14:00',
    checkoutTime: '12:00',
    currenciesAccepted: 'MAD',
    priceRange: '599-873 MAD',
    petsAllowed: false,
    department: properties.map((prop) => ({
      '@type': 'LodgingBusiness',
      '@id': `${SITE}/proprietes/${prop.slug}#lodging`,
      name: prop.name,
      url: `${SITE}${p(`/proprietes/${prop.slug}`)}`,
      telephone: [WHATSAPP_E164, FIXED_E164],
      parentOrganization: { '@id': ORG_ID },
      petsAllowed: false,
      ...mapsProfileLd(prop.slug),
      // Filtered like the building page: unattested security, on-request
      // surprises and per-unit terraces are not building amenities.
      amenityFeature: parseFacilities(prop.facilities)
        .filter((name) => !/sécurité|securite|surprise|terrasse|balcon/i.test(name))
        .map((name) => ({ '@type': 'LocationFeatureSpecification', name: localizeFacility(lang, name) })),
      address: {
        '@type': 'PostalAddress',
        streetAddress: prop.address,
        addressLocality: t.common.tangier,
        addressCountry: 'MA',
      },
    })),
    address: properties[0]
      ? {
          '@type': 'PostalAddress',
          streetAddress: properties[0].address,
          addressLocality: t.common.tangier,
          addressCountry: 'MA',
        }
      : undefined,
  };

  return (
    <Chrome common={t.common} whatsappHref={wa} variant="overlay" lang={lang} currentPath="/">
      <PageView event="landing_view" lang={lang} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationLd(lang)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteLd(lang)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          }),
        }}
      />

      {/* ---------- cinematic hero: real interior, no autoplay video ---------- */}
      <section className="hero hero-v3 r26-hero">
        <Parallax className="hero-media" strength={30}>
          <HeroSlideshow
            label={V3_HOME[lang].heroSlides}
            slides={[
              { src: '/media/units/centrico-16-1.jpg', caption: roomCaption(lang, 'living', localizeUnitName(lang, 'Centrico 16')) },
              { src: '/media/units/centrico-14-1.jpg', caption: roomCaption(lang, 'terrace', localizeUnitName(lang, 'Centrico 14')) },
              { src: '/media/units/centrico-4-1.jpg', caption: roomCaption(lang, 'living', localizeUnitName(lang, 'Centrico 4')) },
              { src: '/media/units/centrico-17-2.jpg', caption: roomCaption(lang, 'terrace', localizeUnitName(lang, 'Centrico 17')) },
              { src: '/media/units/centrico-5-2.jpg', caption: roomCaption(lang, 'living', localizeUnitName(lang, 'Centrico 5')) },
            ]}
          />
        </Parallax>
        <div className="hero-arch" aria-hidden="true" />
        <div className="hero-in r26-hero-in">
          <p className="eyebrow light r26-hero-eyebrow" style={{ '--hero-i': 0 } as React.CSSProperties}>{t.home.heroEyebrow}</p>
          <p className="r26-wordmark" dir="ltr" aria-hidden="true" style={{ '--hero-i': 1 } as React.CSSProperties}>
            <span className="r26-wordmark-rule" />CENTRICO<span className="r26-wordmark-rule" />
          </p>
          {/* Brand slogan stays visual only; the semantic H1 below is the
              localized descriptive heading (Phase 11). */}
          <p className="r26-hero-title" dir="ltr" aria-hidden="true" style={{ '--hero-i': 2 } as React.CSSProperties}>
            <span aria-hidden="true">
              <span className="r26-hero-line"><HeroWords text="THE ART" offset={0} /></span>
              <span className="r26-hero-line"><em><HeroWords text="OF STAYING" offset={2} /></em></span>
            </span>
          </p>
          <h1 className="r26-hero-support" style={{ '--hero-i': 3 } as React.CSSProperties}>
            {t.home.heroTitleA} <em>{t.home.heroTitleB}</em>
          </h1>
          <p className="hero-sub" style={{ '--hero-i': 4 } as React.CSSProperties}>{t.home.heroSub}</p>
          <div className="hero-ctas r26-hero-ctas" style={{ '--hero-i': 5 } as React.CSSProperties}>
            <Magnetic><a className="btn light r26-cta-explore" href="#collection">{lux(lang, 'exploreApartments')} <span className="r26-cta-arrow" aria-hidden="true">→</span></a></Magnetic>
            <Magnetic><a className="btn outline-light" href="#maison">{lux(lang, 'discoverCentrico')}</a></Magnetic>
          </div>
          <p className="hero-proof" aria-label={t.home.ratingsAria} style={{ '--hero-i': 6 } as React.CSSProperties}>
            {RATINGS.map((r, i) => (
              <span key={i} className="hero-proof-item">
                <b dir="ltr">{scoreLabel(lang, r.score)}{r.scale}</b> {r.source}{r.unit ? ` · ${r.unit}` : ''}
                <span className="hero-proof-count"> · {tpl(t.ratings.count, { n: r.count.replace(/\D/g, '') })}</span>
              </span>
            ))}
            <span className="hero-proof-date">{lux(lang, 'heroProofDate')}</span>
          </p>
        </div>
        <span className="hero-side" aria-hidden="true">{lux(lang, 'tangierMorocco')}</span>
        <a className="scroll-cue" href="#maison" aria-label={lux(lang, 'scrollCue')}>
          <span>{lux(lang, 'scrollCue')}</span><i aria-hidden="true" />
        </a>
        <div className="hero-search">
          <AvailabilitySearch strings={{ search: t.search, common: t.common }} lang={lang} />
          <p className="trust-strip">
            <span>{t.common.payAtArrival}</span>
            <span>{t.common.noPrepayment}</span>
            <span>{tpl(t.common.checkInOut, { checkin: CHECKIN, checkout: CHECKOUT })}</span>
          </p>
        </div>
      </section>

      <Marquee items={['CENTRICO HOSPITALITY', 'THE ART OF STAYING', ...properties.map((prop) => prop.name.toUpperCase()), lux(lang, 'tangierMorocco').toUpperCase()]} />

      {/* ---------- brand intro ---------- */}
      <section className="section" id="maison">
        <div className="wrap intro-split">
          <Reveal variant="left">
            <p className="eyebrow v3-eyebrow"><span className="v3-num" aria-hidden="true">01</span>{t.home.introEyebrow}</p>
            <Reveal variant="text"><h2>{t.home.introTitleA} <em>{t.home.introTitleB}</em></h2></Reveal>
            <p className="lead">{t.home.introLead}</p>
            <div className="stats-row">
              <div className="stat"><Counter value={properties.length} /><span>{t.home.statAddresses}</span></div>
              <div className="stat"><Counter value={units.length} /><span>{t.home.statApartments}</span></div>
              <div className="stat"><Counter value={9.1} decimals={1} suffix="/10" separator={lang === 'en' ? '.' : ','} /><span>{V3_HOME[lang].statExample} · {t.home.statBooking} · Centrico 1</span></div>
            </div>
          </Reveal>
          <Reveal variant="image">
            <div className="intro-collage">
              <div className="img-frame collage-main">
                <LuxImage src="/media/units/centrico-4-1.jpg" alt={t.home.introAlt} sizes="(max-width: 860px) 100vw, 560px" />
              </div>
              <div className="img-frame collage-inset">
                <LuxImage
                  src="/media/units/centrico-5-5.jpg"
                  alt={roomCaption(lang, 'terrace', localizeUnitName(lang, 'Centrico 5'))}
                  sizes="(max-width: 860px) 46vw, 300px"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- two distinct buildings ---------- */}
      <section className="section tint" id="etablissements">
        <div className="wrap">
          <div className="sec-head">
            <p className="eyebrow v3-eyebrow"><span className="v3-num" aria-hidden="true">02</span>{t.home.propsEyebrow}</p>
            <Reveal variant="text"><h2>{t.home.propsTitleA} <em>{t.home.propsTitleB}</em></h2></Reveal>
            <p className="lead">{t.home.propsLead}</p>
          </div>
          <div className="props">
            {properties.map((prop, i) => {
              const ed = buildingEditorial(prop.slug);
              const propUnits = units.filter((u) => u.property_slug === prop.slug);
              const maxGuests = Math.max(0, ...propUnits.map((u) => u.capacity));
              return (
                <Reveal key={prop.slug} variant="image" delay={i * 120}>
                  <Tilt className="r26-prop-tilt">
                  <article
                    className="prop-card"
                    style={ed ? ({ '--unit-accent': ed.accent } as React.CSSProperties) : undefined}
                  >
                    <LuxImage
                      src={ed?.cardPhoto ?? prop.photo ?? ''}
                      alt={tpl(t.home.propAlt, { name: prop.name, address: prop.address })}
                      sizes="(max-width: 860px) 100vw, 640px"
                    />
                    <div className="prop-in">
                      <span className="addr">
                        {ed ? `${ed.district[lang]} · ` : ''}{prop.address} · {t.common.tangier}
                      </span>
                      <h3>{prop.name}</h3>
                      {ed && <p className="prop-character">{ed.character[lang]}</p>}
                      <p>{localizePropertyDescription(lang, prop.slug, prop.description)}</p>
                      <p className="prop-meta">
                        {prop.slug !== 'centrico-2' && <>{tpl(lux(lang, 'apartmentsCount'), { n: propUnits.length })} · </>}
                        {maxGuests > 0 && <>{tpl(lux(lang, 'upToGuests'), { n: maxGuests })}</>}
                        {' · '}{lux(lang, 'realPhotos')}
                      </p>
                      <div className="row">
                        <a className="btn light small-btn" href={p(`/proprietes/${prop.slug}`)}>{t.common.discover}</a>
                        <TrackLink
                          href={whatsappLinkFor(waNumber, bookingWhatsappMessageLang(lang, { propertyName: prop.name }))}
                          event="whatsapp_click" eventParams={{ location: 'property_card', property: prop.slug, lang }}
                          className="btn outline-light small-btn"
                        >
                          <WhatsAppIcon size={16} /> WhatsApp
                        </TrackLink>
                      </div>
                    </div>
                  </article>
                  </Tilt>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- silence / manifesto beat (Vision 3.0 hierarchy) ---------- */}
      <section className="v3-silence" aria-label={V3_HOME[lang].silenceEyebrow}>
        <Parallax className="v3-silence-media" strength={36}>
          <LuxImage
            src="/media/units/centrico-14-1.jpg"
            alt={V3_HOME[lang].silenceCaption}
            sizes="100vw"
          />
        </Parallax>
        <div className="v3-silence-arch" aria-hidden="true" />
        <div className="wrap v3-silence-in">
          <Reveal variant="up">
            <p className="eyebrow light v3-eyebrow v3-silence-eyebrow">{V3_HOME[lang].silenceEyebrow}</p>
            <blockquote className="v3-silence-quote">{V3_HOME[lang].silenceQuote}</blockquote>
            <p className="v3-silence-sign" dir="ltr">CENTRICO · THE ART OF STAYING</p>
          </Reveal>
        </div>
        <span className="v3-silence-caption">{V3_HOME[lang].silenceCaption}</span>
      </section>


      {/* ---------- featured apartments: distinct editorial selection ---------- */}
      <section className="section" id="featured">
        <div className="wrap">
          <div className="sec-head">
            <p className="eyebrow v3-eyebrow">
              <span className="v3-num" aria-hidden="true">03</span>
              {HOME_SECTIONS[lang].featuredEyebrow}
            </p>
            <Reveal variant="text"><h2>{HOME_SECTIONS[lang].featuredTitleA} <em>{HOME_SECTIONS[lang].featuredTitleB}</em></h2></Reveal>
            <p className="lead">{HOME_SECTIONS[lang].featuredLead}</p>
          </div>
          {SELECTED.map((slug, i) => {
            const u = bySlug.get(slug);
            if (!u) return null;
            return (
              <UnitChapter
                key={slug}
                unit={toUnitCard(u)}
                photo={coverOf(u)}
                index={i}
                lang={lang}
              />
            );
          })}
          <p className="small featured-note">{HOME_SECTIONS[lang].featuredNote}</p>
        </div>
      </section>

      {/* ---------- the collection: all 17 units, editorial cards ---------- */}
      <section className="section v3-collection-section" id="collection">
        <div className="wrap">
          <div className="sec-head v3-collection-head">
            <p className="eyebrow v3-eyebrow">
              <span className="v3-num" aria-hidden="true">04</span>
              {V3_HOME[lang].collectionEyebrow} · {units.length}
            </p>
            <Reveal variant="text"><h2>{t.home.collectionTitleA} <em>{t.home.collectionTitleB}</em></h2></Reveal>
            <p className="lead">{t.home.collectionLead}</p>
          </div>
          <Collection units={collectionUnits} lang={lang} buildings={collectionBuildings} />
        </div>
      </section>

      {/* ---------- experience: surprises film (click-to-play) ---------- */}
      <section className="section tint" id="surprises">
        <div className="wrap">
          <Reveal variant="scale">
            <div className="surprises">
              <LazyVideo
                src="/media/surprises.mp4"
                poster="/media/poster-romantic.jpg"
                alt={t.home.surprisesAlt}
                lang={lang}
              />
              <div className="sur-in">
                <p className="eyebrow light v3-eyebrow"><span className="v3-num" aria-hidden="true">05</span>{t.home.surprisesEyebrow}</p>
                <Reveal variant="text"><h2>{t.home.surprisesTitleA} <em>{t.home.surprisesTitleB}</em></h2></Reveal>
                <p>{t.home.surprisesText}</p>
                <div className="chip-row">
                  {t.home.surprisesChips.map((chip) => (
                    <span className="chip" key={chip}>{chip}</span>
                  ))}
                </div>
                <div>
                  <TrackLink href={waSurprises} event="whatsapp_click" eventParams={{ location: 'surprises', lang }} className="btn light">
                    <WhatsAppIcon size={18} /> {t.home.surprisesCta}
                  </TrackLink>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- large visual gallery (real, captioned) ---------- */}
      <section className="section" id="galerie">
        <div className="wrap">
          <div className="sec-head">
            <p className="eyebrow v3-eyebrow"><span className="v3-num" aria-hidden="true">06</span>{lux(lang, 'galleryEyebrow')}</p>
            <Reveal variant="text"><h2>{lux(lang, 'galleryTitleA')} <em>{lux(lang, 'galleryTitleB')}</em></h2></Reveal>
            <p className="lead">{lux(lang, 'galleryLead')}</p>
          </div>
          <EditorialRail label={V3_HOME[lang].railLabel} prevLabel={V3_HOME[lang].railPrev} nextLabel={V3_HOME[lang].railNext}>
            {GALLERY_PICKS.map((pick, i) => {
              const unit = bySlug.get(pick.slug);
              if (!unit) return null;
              const ordered = orderUnitPhotos(pick.slug, photos.get(unit.id) ?? []);
              const photo = ordered.find((ph) => ph.url.endsWith(`-${pick.file}.jpg`)) ?? ordered[0];
              if (!photo) return null;
              const unitName = localizeUnitName(lang, toUnitCard(unit).name);
              const caption = roomCaption(lang, photo.room, unitName);
              return (
                <a key={`${pick.slug}-${pick.file}`} className="r26-rail-card mx-io" style={{ '--v3-i': i } as React.CSSProperties} href={p(`/appartements/${pick.slug}`)} aria-label={caption}>
                  <span className="r26-rail-media">
                    <LuxImage src={photo.url} alt={caption} sizes="(max-width: 700px) 78vw, 560px" />
                  </span>
                  <span className="r26-rail-caption">{caption}</span>
                </a>
              );
            })}
          </EditorialRail>
        </div>
      </section>

      {/* ---------- direct booking benefits ---------- */}
      <section className="section tint" id="direct">
        <div className="wrap">
          <div className="sec-head">
            <p className="eyebrow v3-eyebrow"><span className="v3-num" aria-hidden="true">07</span>{t.home.directEyebrow}</p>
            <Reveal variant="text"><h2>{t.home.directTitleA} <em>{t.home.directTitleB}</em></h2></Reveal>
            <p className="lead">{t.home.directLead}</p>
          </div>
          <DirectBooking lang={lang} />
        </div>
      </section>

      {/* ---------- amenities / services (verified facilities only) ---------- */}
      <section className="section" id="services">
        <div className="wrap">
          <div className="sec-head">
            <p className="eyebrow v3-eyebrow"><span className="v3-num" aria-hidden="true">08</span>{t.home.servicesEyebrow}</p>
            <Reveal variant="text"><h2>{t.home.servicesTitleA} <em>{t.home.servicesTitleB}</em></h2></Reveal>
          </div>
          <Reveal><FacilitiesGrid properties={properties} lang={lang} /></Reveal>
        </div>
      </section>

      {/* ---------- sourced ratings ---------- */}
      <section className="section dark" id="experiences">
        <div className="wrap">
          <div className="sec-head">
            <p className="eyebrow light v3-eyebrow"><span className="v3-num" aria-hidden="true">09</span>{HOME_SECTIONS[lang].experiencesEyebrow}</p>
            <Reveal variant="text"><h2>{HOME_SECTIONS[lang].experiencesTitleA} <em>{HOME_SECTIONS[lang].experiencesTitleB}</em></h2></Reveal>
            <p className="lead">{HOME_SECTIONS[lang].experiencesLead}</p>
          </div>
          <RatingsGrid lang={lang} />
          <p className="experiences-note">{HOME_SECTIONS[lang].experiencesNote}</p>
        </div>
      </section>

      {/* ---------- location ---------- */}
      <section className="section" id="localisation">
        <div className="wrap">
          <div className="sec-head">
            <p className="eyebrow v3-eyebrow"><span className="v3-num" aria-hidden="true">10</span>{t.home.locationEyebrow}</p>
            <Reveal variant="text"><h2>{t.home.locationTitleA} <em>{t.home.locationTitleB}</em></h2></Reveal>
            <p className="lead">{tpl(t.home.locationLead, { checkin: CHECKIN, checkout: CHECKOUT })}</p>
          </div>
          <DistanceChips lang={lang} />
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
          <p className="small map-addresses">
            {properties.map((prop) => fullAddress(prop, lang)).join('  ·  ')}
          </p>
          <p className="small">
            <a href={p('/guide-idrissia-bendiban')}>
              {lang === 'ar' ? 'الإدريسية أم بندبان؟ أي شقة تختارون؟' : lang === 'en' ? 'Idrissia or Bendiban? Which apartment to choose' : lang === 'es' ? '¿Idrissia o Bendiban? Qué apartamento elegir' : 'Idrissia ou Bendiban ? Choisir son appartement'}
            </a>
            {' · '}
            <a href={p('/guide-tanger')}>
              {lang === 'ar' ? 'دليل طنجة' : lang === 'en' ? 'Tangier guide' : lang === 'es' ? 'Guía de Tánger' : 'Guide de Tanger'}
            </a>
          </p>
        </div>
      </section>


      {/* ---------- Tangier guide teaser + segment landings ---------- */}
      <section className="section" id="guide">
        <div className="wrap">
          <div className="sec-head">
            <p className="eyebrow v3-eyebrow"><span className="v3-num" aria-hidden="true">11</span>{HOME_SECTIONS[lang].guideEyebrow}</p>
            <Reveal variant="text"><h2>{HOME_SECTIONS[lang].guideTitleA} <em>{HOME_SECTIONS[lang].guideTitleB}</em></h2></Reveal>
            <p className="lead">{HOME_SECTIONS[lang].guideLead}</p>
          </div>
          <div className="guide-cards">
            <Reveal variant="left">
              <a className="guide-card" href={p('/guide-tanger')}>
                <LuxImage src="/media/units/centrico-16-1.jpg" alt={HOME_SECTIONS[lang].guideCardTitle} sizes="(max-width: 860px) 100vw, 640px" />
                <span className="guide-card-in">
                  <h3>{HOME_SECTIONS[lang].guideCardTitle}</h3>
                  <p>{HOME_SECTIONS[lang].guideCardText}</p>
                  <span className="btn light small-btn">{HOME_SECTIONS[lang].guideCta}</span>
                </span>
              </a>
            </Reveal>
            <Reveal variant="right" delay={120}>
              <a className="guide-card" href={p('/guide-idrissia-bendiban')}>
                <LuxImage src="/media/units/centrico-4-2.jpg" alt={HOME_SECTIONS[lang].compareCardTitle} sizes="(max-width: 860px) 100vw, 640px" />
                <span className="guide-card-in">
                  <h3>{HOME_SECTIONS[lang].compareCardTitle}</h3>
                  <p>{HOME_SECTIONS[lang].compareCardText}</p>
                  <span className="btn light small-btn">{HOME_SECTIONS[lang].guideCta}</span>
                </span>
              </a>
            </Reveal>
          </div>
          <nav className="guide-landings" aria-label={HOME_SECTIONS[lang].landingsLabel}>
            <span className="guide-landings-label">{HOME_SECTIONS[lang].landingsLabel}</span>
            {LANDINGS.map((l) => (
              <a key={l.slug} className="guide-landing-link" href={p(`/${l.slug}`)}>
                {l.copy[lang].anchorLabel ?? l.copy[lang].navLabel}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="section tint" id="faq">
        <div className="wrap faq-wrap">
          <div className="sec-head">
            <p className="eyebrow v3-eyebrow"><span className="v3-num" aria-hidden="true">12</span>{t.home.faqEyebrow}</p>
            <Reveal variant="text"><h2>{t.home.faqTitleA} <em>{t.home.faqTitleB}</em></h2></Reveal>
            <p className="lead">{t.home.faqLead}</p>
          </div>
          <FaqSection lang={lang} faqs={faqs} />
        </div>
      </section>

      {/* ---------- booking CTA ---------- */}
      <section className="section cta-section">
        <div className="cta-band wrap mx-io">
          <p className="eyebrow center">{t.home.ctaEyebrow}</p>
          <Reveal variant="text"><h2>{t.home.ctaTitleA} <em>{t.home.ctaTitleB}</em></h2></Reveal>
          <p className="lead cta-lead">{t.home.ctaLead}</p>
          <div className="row">
            <a className="btn" href="#disponibilites">{t.common.checkAvailability}</a>
            <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'cta_band', lang }} className="btn wa">
              <WhatsAppIcon size={18} /> WhatsApp
            </TrackLink>
            <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: 'cta_band', lang }} className="btn ghost">
              <span dir="ltr">{PHONE_FIXED_DISPLAY}</span>
            </TrackLink>
          </div>
        </div>
      </section>
      <SmartCta checkAvailabilityLabel={t.common.checkAvailability} lang={lang} whatsappHref={wa} location="home" />
    </Chrome>
  );
}
