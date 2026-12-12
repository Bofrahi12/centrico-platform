// Apartment page view (/appartements/[slug] + /ar/… + /en/…).
// Luxury redesign: cinematic hero, per-unit mood accent + data-driven
// layout variant, editorial story from documented facts only, premium
// gallery v2 with room captions, details grid («à confirmer» unknowns),
// sourced ratings, booking panel + sticky mobile bar. Booking semantics,
// WhatsApp links and related-rail logic are preserved exactly.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Chrome, { WhatsAppIcon } from '@/components/Chrome';
import Gallery from '@/components/Gallery';
import LuxImage from '@/components/LuxImage';
import Reveal, { Parallax } from '@/components/Reveal';
import TrackLink from '@/components/TrackLink';
import UnitBookingPanel from '@/components/UnitBookingPanel';
import { MapCard, Specs, UnitIndexRow, facilityIcon } from '@/components/Sections';
import {
  getPhotosByUnit, getPropertyBySlug, getUnitPhotos, listUnits, toUnitCard, parseFacilities,
} from '@/components/server-data';
import { CHECKIN, CHECKOUT, cleanDescription, displayName } from '@/components/format';
import { getUnitBySlug } from '@/lib/booking';
import { whatsappLink } from '@/lib/whatsapp';
import {
  BALCONY_TO_CONFIRM, DISPUTED_SPECS, buildingEditorial, lux, orderUnitPhotos,
  roomCaption, unitEditorial, unitVariant,
} from '@/lib/editorial';
import {
  bookingWhatsappMessageLang, dict, localePath, localizeCity, localizeFacility, scoreLabel,
  localizeUnitDescription, localizeUnitName, pageMetadata, priceLabelLang, tpl, type Lang,
} from '@/lib/i18n';

export async function apartmentMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const t = dict(lang);
  const unit = await getUnitBySlug(slug);
  if (!unit || unit.status !== 'active') return { title: t.unit.notFound };
  const name = localizeUnitName(lang, displayName(unit.name));
  const ed = unitEditorial(unit.slug);
  const description = ed
    ? ed.character[lang]
    : localizeUnitDescription(lang, cleanDescription(unit.description));
  const photos = orderUnitPhotos(unit.slug, await getUnitPhotos(unit.id));
  return pageMetadata({
    lang,
    path: `/appartements/${unit.slug}`,
    title: tpl(t.unit.metaTitle, { name, property: unit.property_name || '' }),
    description: tpl(t.unit.metaDescription, { description, property: unit.property_name || '' }),
    ogTitle: `${name} | Centrico Hospitality ${t.common.tangier}`,
    ogDescription: description,
    image: photos[0]?.url,
    imageAlt: photos[0] ? roomCaption(lang, photos[0].room, name) : name,
  });
}

export default async function ApartmentView({ lang, slug }: { lang: Lang; slug: string }) {
  const t = dict(lang);
  const p = (path: string) => localePath(lang, path);
  const unit = await getUnitBySlug(slug);
  if (!unit || unit.status !== 'active') notFound();

  const name = localizeUnitName(lang, displayName(unit.name));
  const description = localizeUnitDescription(lang, cleanDescription(unit.description));
  const photos = orderUnitPhotos(unit.slug, await getUnitPhotos(unit.id));
  const property = unit.property_slug ? await getPropertyBySlug(unit.property_slug) : undefined;
  const facilities = property ? parseFacilities(property.facilities) : [];
  const wa = await whatsappLink(bookingWhatsappMessageLang(lang, { propertyName: unit.property_name, unitName: name }));
  const waSurprises = await whatsappLink(tpl(t.whatsapp.surprisesUnit, { name }));
  const allPhotos = await getPhotosByUnit();
  const ed = unitEditorial(unit.slug);
  const building = unit.property_slug ? buildingEditorial(unit.property_slug) : null;
  const variant = unitVariant(unit.slug, unit.property_slug || '', unit.bedrooms);
  const cover = photos[0];
  // Related rail: same-property units first, never itself (preserved).
  const others = (await listUnits())
    .filter((u) => u.slug !== slug)
    .sort((a, b) =>
      Number(b.property_slug === unit.property_slug) -
      Number(a.property_slug === unit.property_slug))
    .slice(0, 4);
  const coverOf = (u: (typeof others)[number]) =>
    orderUnitPhotos(u.slug, allPhotos.get(u.id) ?? [])[0]?.url;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name,
    description: ed ? ed.story[lang] : description,
    url: `https://centrico.ma${p(`/appartements/${unit.slug}`)}`,
    telephone: '+212660021117',
    image: cover ? `https://centrico.ma${cover.url}` : undefined,
    checkinTime: '14:00',
    checkoutTime: '12:00',
    currenciesAccepted: 'MAD',
    ...(property
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: property.address,
            addressLocality: property.city,
            postalCode: property.postal_code || undefined,
            addressCountry: 'MA',
          },
        }
      : {}),
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.common.navHome, item: `https://centrico.ma${p('/')}` },
      ...(property
        ? [{ '@type': 'ListItem', position: 2, name: property.name, item: `https://centrico.ma${p(`/proprietes/${property.slug}`)}` }]
        : []),
      { '@type': 'ListItem', position: property ? 3 : 2, name, item: `https://centrico.ma${p(`/appartements/${unit.slug}`)}` },
    ],
  };

  const disputed = DISPUTED_SPECS[unit.slug] ?? [];
  const detailRows: { label: string; value: string }[] = [
    { label: lux(lang, 'guests'), value: String(unit.capacity) },
    { label: lux(lang, 'bedrooms'), value: unit.bedrooms != null && !disputed.includes('bedrooms') ? String(unit.bedrooms) : lux(lang, 'toConfirm') },
    { label: lux(lang, 'beds'), value: unit.beds != null && !disputed.includes('beds') ? String(unit.beds) : lux(lang, 'toConfirm') },
    { label: lux(lang, 'bathrooms'), value: unit.bathrooms != null ? String(unit.bathrooms) : lux(lang, 'toConfirm') },
    { label: lux(lang, 'surface'), value: unit.size_m2 != null ? `${unit.size_m2} m²` : lux(lang, 'toConfirm') },
    { label: lux(lang, 'floor'), value: unit.floor != null ? String(unit.floor) : lux(lang, 'toConfirm') },
    ...(unit.has_terrace
      ? [{ label: lux(lang, 'terrace'), value: lux(lang, 'yes') }]
      : BALCONY_TO_CONFIRM.has(unit.slug)
        ? [{ label: lux(lang, 'balcony'), value: lux(lang, 'toConfirm') }]
        : []),
    ...(ed ? [{ label: lux(lang, 'bestForLabel'), value: ed.bestFor[lang] }] : []),
  ];

  return (
    <Chrome whatsappHref={wa} variant="overlay" lang={lang} currentPath={`/appartements/${slug}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <div
        className={`unit-page ${variant}`}
        style={ed ? ({ '--unit-accent': ed.accent } as React.CSSProperties) : undefined}
      >
        {/* cinematic unit hero */}
        <section className="page-hero unit-hero">
          {cover && (
            <Parallax className="ph-media" strength={26}>
              <LuxImage
                src={cover.url}
                alt={roomCaption(lang, cover.room, name)}
                sizes="(max-width:700px) 170vw, 100vw"
                priority
              />
            </Parallax>
          )}
          <div className="page-hero-in">
            <nav className="crumbs" aria-label={t.common.breadcrumb}>
              <a href={p('/')}>{t.common.navHome}</a><span aria-hidden="true">/</span>
              {property && <><a href={p(`/proprietes/${property.slug}`)}>{property.name}</a><span aria-hidden="true">/</span></>}
              <span aria-current="page">{name}</span>
            </nav>
            <p className="eyebrow light">
              {unit.property_name}
              {building ? ` · ${building.district[lang]}` : ''} · {t.common.tangier}
            </p>
            <h1>{name}</h1>
            {ed && <p className="ph-character">{ed.character[lang]}</p>}
            <div className="unit-hero-specs">
              <Specs unit={toUnitCard(unit)} lang={lang} />
            </div>
            <div className="unit-badges">
              {unit.booking_rating != null && (
                <span className="unit-badge on-dark">
                  <b dir="ltr">{scoreLabel(lang, String(unit.booking_rating).replace('.', ','))}/10</b> Booking.com
                  {unit.booking_reviews ? ` · ${unit.booking_reviews}` : ''}
                </span>
              )}
              {unit.airbnb_rating != null && (
                <span className="unit-badge on-dark">
                  <b dir="ltr">{scoreLabel(lang, String(unit.airbnb_rating).replace('.', ','))}★</b> Airbnb
                  {unit.airbnb_reviews ? ` · ${unit.airbnb_reviews}` : ''}
                </span>
              )}
              <span className="unit-badge on-dark price">{priceLabelLang(lang, unit.base_price_mad)}</span>
            </div>
          </div>
        </section>

        <section className="section unit-main">
          <div className="wrap detail-grid">
            <div className="unit-content">
              <Gallery photos={photos} name={name} lang={lang} />

              {/* story — documented strengths only */}
              <div className="unit-story">
                <p className="eyebrow">{lux(lang, 'storyEyebrow')}</p>
                <h2>{t.unit.about}</h2>
                <p className="lead story-lead">{ed ? ed.story[lang] : description}</p>
                <p>
                  {property
                    ? tpl(t.unit.located, {
                        property: unit.property_name || '',
                        address: property.address,
                        city: localizeCity(lang, property.city),
                      })
                    : tpl(t.unit.locatedNoAddress, { property: unit.property_name || '' })}
                </p>
              </div>

              {/* details grid — unknowns stay «à confirmer» */}
              <div className="unit-details">
                <h3>{lux(lang, 'detailsTitle')}</h3>
                <dl className="details-grid">
                  {detailRows.map((row) => (
                    <div className="detail-cell" key={row.label}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {facilities.length > 0 && (
                <div className="unit-block">
                  <h3>{t.unit.facilitiesTitle}</h3>
                  <ul className="facility-chips">
                    {facilities
                      .filter((f) => unit.has_terrace || !/terrasse/i.test(f))
                      .map((f) => (
                        <li key={f}><span className="chip-ic">{facilityIcon(f, 16)}</span>{localizeFacility(lang, f)}</li>
                      ))}
                  </ul>
                  {property && (
                    <p className="small fac-qualifier">
                      {tpl(t.property.facilityAt, { name: property.name })}
                    </p>
                  )}
                </div>
              )}

              {(unit.booking_rating != null || unit.airbnb_rating != null) && (
                <div className="unit-block">
                  <h3>{t.unit.ratingsTitle}</h3>
                  <div className="unit-ratings">
                    {unit.booking_rating != null && (
                      <div className="unit-rating-card">
                        <span className="src">Booking.com</span>
                        <span className="score" dir="ltr">
                          {scoreLabel(lang, String(unit.booking_rating).replace('.', ','))}<small>/10</small>
                        </span>
                        <p>{tpl(unit.booking_reviews ? t.unit.ratingBooking : t.unit.ratingBookingNoCount, {
                          score: scoreLabel(lang, String(unit.booking_rating).replace('.', ',')),
                          count: unit.booking_reviews ?? '',
                        })}</p>
                        <p className="rating-checked">{lux(lang, 'heroProofDate')}</p>
                      </div>
                    )}
                    {unit.airbnb_rating != null && (
                      <div className="unit-rating-card">
                        <span className="src">Airbnb</span>
                        <span className="score" dir="ltr">
                          {scoreLabel(lang, String(unit.airbnb_rating).replace('.', ','))}<small>★</small>
                        </span>
                        <p>{tpl(t.unit.ratingAirbnb, {
                          score: scoreLabel(lang, String(unit.airbnb_rating).replace('.', ',')),
                          count: unit.airbnb_reviews ?? '',
                        })}</p>
                        <p className="rating-checked">{lux(lang, 'heroProofDate')}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="unit-block prose">
                <h3>{t.unit.goodToKnow}</h3>
                <ul>
                  <li>{tpl(t.unit.gkCheckInOut, { checkin: CHECKIN, checkout: CHECKOUT })}</li>
                  <li>{t.unit.gkPayment}</li>
                  <li>{t.unit.gkPets}</li>
                  <li>{t.unit.gkParking}</li>
                  <li>{unit.base_price_mad != null ? t.unit.gkPriceIndicative : t.unit.gkPriceOnDates}</li>
                </ul>
                <div className="note">
                  <strong>{t.unit.surpriseStrong}</strong> {t.unit.surpriseText}{' '}
                  <TrackLink href={waSurprises} event="whatsapp_click" eventParams={{ location: 'unit_surprises', unit: slug }}>
                    {t.unit.surpriseLink}
                  </TrackLink>
                </div>
              </div>
            </div>

            <UnitBookingPanel
              unitSlug={unit.slug}
              unitName={name}
              capacity={unit.capacity}
              priceText={priceLabelLang(lang, unit.base_price_mad)}
              priceNote={unit.base_price_mad != null ? t.common.priceNote : t.common.priceConfirmedAdmin}
              whatsappHref={wa}
              lang={lang}
              ratingText={unit.booking_rating != null
                ? `${scoreLabel(lang, String(unit.booking_rating).replace('.', ','))}/10 Booking.com`
                : unit.airbnb_rating != null
                  ? `${scoreLabel(lang, String(unit.airbnb_rating).replace('.', ','))}★ Airbnb`
                  : undefined}
            />
          </div>
        </section>

        {property && (
          <section className="section tint">
            <div className="wrap">
              <div className="sec-head">
                <p className="eyebrow">{t.unit.locationEyebrow}</p>
                <h2>{property.name}, <em>{localizeCity(lang, property.city)}</em></h2>
              </div>
              <div className="maps maps-single">
                <Reveal><MapCard property={property} whatsappHref={wa} lang={lang} /></Reveal>
              </div>
            </div>
          </section>
        )}

        <section className="section">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">{t.unit.collectionEyebrow}</p>
              <h2>{t.unit.othersTitleA} <em>{t.unit.othersTitleB}</em></h2>
            </div>
            <div className="index-list">
              {others.map((u) => (
                <UnitIndexRow key={u.slug} unit={toUnitCard(u)} photo={coverOf(u)} lang={lang} />
              ))}
            </div>
            <div className="cta-row">
              <a className="btn ghost" href={`${p('/')}#collection`}>{t.unit.wholeCollection}</a>
              <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'unit_bottom', unit: slug }} className="btn wa">
                <WhatsAppIcon size={18} /> WhatsApp
              </TrackLink>
            </div>
          </div>
        </section>
      </div>

    </Chrome>
  );
}
