// Server-rendered presentation blocks shared across customer pages (localized).
import type { UnitCard, PropertyRow } from './server-data';
import { fullAddress, parseFacilities } from './server-data';
import { CHECKIN, CHECKOUT, RATINGS, mapEmbedUrl, mapLinkUrl } from './format';
import {
  dict, guestsLabelLang, localePath, localizeCity, localizeFacility,
  localizeUnitDescription, localizeUnitName, priceLabelLang, ratingCheckedLabel, ratingScoreLabel, scoreLabel, tpl, type Lang,
} from '@/lib/i18n';
import TrackLink from './TrackLink';
import FaqItem from './FaqItem';
import Reveal from './Reveal';
import LuxImage from './LuxImage';
import MapFacade from './MapFacade';
import { BUILDING_TO_CONFIRM, DISPUTED_SPECS, lux, unitEditorial } from '@/lib/editorial';
import { airbnbRatingCheckedAt } from '@/lib/disclosures';
import { isPriceUnverified } from '@/lib/price-unverified';

const I = {
  users: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5M16 5.2a3.5 3.5 0 0 1 0 6.1M18.6 15.4c1.6.7 2.6 2.2 3 4.6" /></svg>,
  bed: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 18h18M3 21v-3M21 21v-3M6 10V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" /></svg>,
  bath: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 12h16a1 1 0 0 1 1 1 5 5 0 0 1-5 5H8a5 5 0 0 1-5-5 1 1 0 0 1 1-1zM6 12V6a2 2 0 0 1 4 0" /></svg>,
  area: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="1" /><path d="M4 9h5V4M20 15h-5v5" /></svg>,
  door: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M3 21h18" /><circle cx="15.5" cy="12" r="1" fill="currentColor" /></svg>,
};

/** Spec line — only non-null fields are shown, nothing is invented. */
export function Specs({ unit, lang = 'fr' }: { unit: UnitCard; lang?: Lang }) {
  const t = dict(lang);
  return (
    <div className="specs">
      <span>{I.users} {tpl(t.specs.upTo, { guests: guestsLabelLang(lang, unit.capacity) })}</span>
      {unit.bedrooms != null && !DISPUTED_SPECS[unit.slug]?.includes('bedrooms') && (
        <span>{I.door} {tpl(unit.bedrooms === 1 ? t.specs.bedroomOne : t.specs.bedroomMany, { n: unit.bedrooms })}</span>
      )}
      {unit.beds != null && !DISPUTED_SPECS[unit.slug]?.includes('beds') && (
        <span>{I.bed} {tpl(unit.beds === 1 ? t.specs.bedOne : t.specs.bedMany, { n: unit.beds })}</span>
      )}
      {unit.bathrooms != null && (
        <span>{I.bath} {tpl(unit.bathrooms === 1 ? t.specs.bathOne : t.specs.bathMany, { n: unit.bathrooms })}</span>
      )}
      {unit.size_m2 != null && !DISPUTED_SPECS[unit.slug]?.includes('surface') && <span>{I.area} {unit.size_m2} m²</span>}
      {unit.floor != null && <span>{tpl(t.specs.floor, { n: unit.floor })}</span>}
      {unit.has_terrace ? <span>{t.specs.terrace}</span> : null}
    </div>
  );
}

export function PriceLine({ unit, lang = 'fr' }: { unit: UnitCard; lang?: Lang }) {
  const t = dict(lang);
  return (
    <div className="price-line">
      <span className="amount">{priceLabelLang(lang, unit.base_price_mad)}</span>
      <span className="per">
        {unit.base_price_mad != null ? (isPriceUnverified(unit.slug) ? t.common.priceToConfirm : t.common.priceNote) : t.common.priceConfirmedAdmin}
      </span>
    </div>
  );
}

/** Artistic chapter for featured apartments. */
export function UnitChapter({
  unit, photo, index, lang = 'fr',
}: { unit: UnitCard; photo?: string; index: number; lang?: Lang }) {
  const t = dict(lang);
  const name = localizeUnitName(lang, unit.name);
  const p = (path: string) => localePath(lang, path);
  return (
    <Reveal variant="up">
      <article className={`chapter ${index % 2 === 1 ? 'flip' : ''}`} style={unitEditorial(unit.slug) ? ({ '--unit-accent': unitEditorial(unit.slug)!.accent } as React.CSSProperties) : undefined}>
        <Reveal variant="image" className="r26-chapter-media-reveal">
        <a className="chapter-media" href={p(`/appartements/${unit.slug}`)} aria-label={tpl(t.sections.discoverAria, { name })}>
          {photo && <LuxImage src={photo} alt={`${name} — ${unit.property_name}, ${t.common.tangier}`} sizes="(max-width:860px) 100vw, 720px" />}
          {(unit.booking_rating != null || unit.airbnb_rating != null) && (
            <span className="chapter-rating">
              {unit.booking_rating != null && (
                <span><b dir="ltr">{ratingScoreLabel(lang, unit.booking_rating, 'booking')}/10</b> Booking.com{unit.booking_reviews != null ? ` · ${tpl(t.ratings.count, { n: unit.booking_reviews })}` : ` · ${ratingCheckedLabel(lang, unit.ratings_checked_at)}`}</span>
              )}
              {unit.airbnb_rating != null && (
                <span><b dir="ltr">{ratingScoreLabel(lang, unit.airbnb_rating, 'airbnb')}★</b> Airbnb{unit.airbnb_reviews != null ? ` · ${tpl(t.ratings.count, { n: unit.airbnb_reviews })}` : ` · ${ratingCheckedLabel(lang, airbnbRatingCheckedAt(unit.slug, unit.ratings_checked_at))}`}</span>
              )}
            </span>
          )}
        </a>
        </Reveal>
        <div>
          <span className="num">— {String(index + 1).padStart(2, '0')} · {unit.property_name}{BUILDING_TO_CONFIRM.has(unit.slug) ? ` (${lux(lang, 'toConfirm')})` : ''}</span>
          <h3>{name}</h3>
          {unitEditorial(unit.slug) ? (
            <>
              <p className="chapter-character">{unitEditorial(unit.slug)!.character[lang]}</p>
              <p className="chapter-bestfor">
                <span className="bestfor-label">{lux(lang, 'bestForLabel')}</span>
                {unitEditorial(unit.slug)!.bestFor[lang]}
              </p>
            </>
          ) : (
            <p className="chapter-bestfor">{localizeUnitDescription(lang, unit.description)}</p>
          )}
          <Specs unit={unit} lang={lang} />
          <PriceLine unit={unit} lang={lang} />
          <div className="actions">
            <a className="btn" href={`${p('/reservation')}?unit=${encodeURIComponent(unit.slug)}`}>{t.common.request}</a>
            <a className="link-arrow" href={p(`/appartements/${unit.slug}`)}>
              {t.common.discover} <span className="arrow-char" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

/** Elegant index row for the rest of the collection. Disputed specs
 *  (DISPUTED_SPECS — C14/C15 beds, C10 bedrooms, C2 surface) are shown «à confirmer»,
 *  never asserted, matching Specs/Collection/ApartmentView. */
export function UnitIndexRow({ unit, photo, lang = 'fr' }: { unit: UnitCard; photo?: string; lang?: Lang }) {
  const t = dict(lang);
  const name = localizeUnitName(lang, unit.name);
  const disputed = DISPUTED_SPECS[unit.slug] ?? [];
  return (
    <a className="index-row mx-io" href={localePath(lang, `/appartements/${unit.slug}`)}>
      <span className="thumb">{photo && <LuxImage src={photo} alt={`${name} — ${unit.property_name}, ${t.common.tangier}`} sizes="220px" />}</span>
      <span>
        <h3>{name}</h3>
        <span className="meta">
          {unit.property_name}{BUILDING_TO_CONFIRM.has(unit.slug) ? ` (${lux(lang, 'toConfirm')})` : ''} · {tpl(t.specs.upTo, { guests: guestsLabelLang(lang, unit.capacity) }).toLowerCase()}
          {disputed.includes('bedrooms')
            ? ` · ${lux(lang, 'bedrooms')} : ${lux(lang, 'toConfirm')}`
            : unit.bedrooms != null
              ? ` · ${tpl(unit.bedrooms === 1 ? t.specs.bedroomOne : t.specs.bedroomMany, { n: unit.bedrooms })}`
              : ''}
          {disputed.includes('beds')
            ? ` · ${lux(lang, 'beds')} : ${lux(lang, 'toConfirm')}`
            : ''}
          {unit.size_m2 != null && !disputed.includes('surface') ? ` · ${unit.size_m2} m²` : ''}
          {unit.booking_rating != null
            ? ` · ${ratingScoreLabel(lang, unit.booking_rating, 'booking')}/10 Booking.com${unit.booking_reviews != null ? ` · ${tpl(t.ratings.count, { n: unit.booking_reviews })}` : ` · ${ratingCheckedLabel(lang, unit.ratings_checked_at)}`}`
            : unit.airbnb_rating != null
              ? ` · ${ratingScoreLabel(lang, unit.airbnb_rating, 'airbnb')}★ Airbnb${unit.airbnb_reviews != null ? ` · ${tpl(t.ratings.count, { n: unit.airbnb_reviews })}` : ` · ${ratingCheckedLabel(lang, airbnbRatingCheckedAt(unit.slug, unit.ratings_checked_at))}`}`
              : ''}
        </span>
      </span>
      <span className="idx-price">
        {priceLabelLang(lang, unit.base_price_mad)}
        <small>{unit.base_price_mad != null ? (isPriceUnverified(unit.slug) ? t.common.priceToConfirm : t.common.priceNote) : t.common.priceOnRequestShort}</small>
      </span>
      <span className="arrow" aria-hidden="true">→</span>
    </a>
  );
}

const FAC_PATHS: Record<string, string> = {
  wifi: 'M2.5 9a15 15 0 0 1 19 0M5.5 12.5a10.5 10.5 0 0 1 13 0M8.6 16a6 6 0 0 1 6.8 0',
  kitchen: 'M6 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M8 3v18M17 3c-1.7 1.2-2.5 3.4-2.5 5.5 0 2 1 3.5 2.5 3.5v9',
  ac: 'M12 3v18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M4.2 7.5l15.6 9M4.2 7.5L4 11M4.2 7.5L7.8 7M19.8 16.5l.2-3.5M19.8 16.5l-3.6.5M19.8 7.5l-15.6 9M19.8 7.5L20 11M19.8 7.5L16.2 7M4.2 16.5L4 13M4.2 16.5l3.6.5',
  shield: 'M12 3l7 2.5V11c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V5.5L12 3zM9 11.5l2.2 2.2L15.5 9.5',
  heart: 'M12 20.5s-7.5-4.6-9.3-9A5.2 5.2 0 0 1 12 6.4a5.2 5.2 0 0 1 9.3 5.1c-1.8 4.4-9.3 9-9.3 9z',
  terrace: 'M3 20h18M5 20v-6M19 20v-6M5 14h14M12 14V5M12 5c-3 0-5.2 1.8-6 4.2C8 8.4 10 8.8 12 8.8s4-.4 6 .4C17.2 6.8 15 5 12 5z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2',
  card: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zM3 10h18',
  sparkle: 'M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3z',
};

/** Icon per stored facility string (FR source values); sparkle fallback. */
export function facilityIcon(stored: string, size = 20) {
  const key = /wi-?fi/i.test(stored) ? 'wifi'
    : /cuisine/i.test(stored) ? 'kitchen'
    : /clim/i.test(stored) ? 'ac'
    : /sécurité|securite/i.test(stored) ? 'shield'
    : /surprise|romantique/i.test(stored) ? 'heart'
    : /terrasse|balcon/i.test(stored) ? 'terrace'
    : 'sparkle';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={FAC_PATHS[key]} />
      {key === 'wifi' && <circle cx="12" cy="19.4" r="1.15" fill="currentColor" stroke="none" />}
    </svg>
  );
}

const FAC_ICON = facilityIcon('');

/** Facilities from the property record + verified practical information. */
export function FacilitiesGrid({ properties, lang = 'fr' }: { properties: PropertyRow[]; lang?: Lang }) {
  const t = dict(lang);
  // Keep property attribution: an Idrissia-only facility must never read
  // as house-wide (second audit C3).
  const facilities = Array.from(new Set(properties.flatMap((p) => parseFacilities(p.facilities))))
    .filter((f) => !/sécurité|securite|surprise/i.test(f))
    .map((f) => ({
      name: f,
      owners: properties.filter((p) => parseFacilities(p.facilities).includes(f)),
    }));
  return (
    <>
    <div className="fac-grid">
      {facilities.map(({ name: f, owners }) => (
        <div className="fac mx-io" key={f}>
          <span className="ic">{facilityIcon(f)}</span>
          <h3>{localizeFacility(lang, f)}</h3>
          {properties.length > 1 && owners.length < properties.length && (
            <p className="fac-owner">{owners.map((o) => o.name).join(' · ')}</p>
          )}
        </div>
      ))}
      {t.sections.practical.map((item) => (
        <div className="fac mx-io" key={item.title}>
          <span className="ic">{FAC_ICON}</span>
          <h3>{item.title}</h3>
          <p>{tpl(item.text, { checkin: CHECKIN, checkout: CHECKOUT })}</p>
        </div>
      ))}
    </div>
    <p className="small fac-qualifier">{t.sections.facilityText}</p>
    </>
  );
}

/** Platform ratings — always with source attribution, no invented reviews. */
export function RatingsGrid({ lang = 'fr' }: { lang?: Lang }) {
  const t = dict(lang);
  return (
    <div className="ratings">
      {RATINGS.map((r, i) => (
        <Reveal key={`${r.source}-${i}`} delay={i * 120}>
          <div className="rating">
            <span className="src">{r.source}</span>
            <span className="score">{scoreLabel(lang, r.score)}<small> {r.scale}</small></span>
            <span className="rating-rule" aria-hidden="true" />
            <p>{t.ratings.notes[r.noteKey]} ({tpl(t.ratings.count, { n: r.count.replace(/\D/g, '') })})</p>
            {'unit' in r && r.unit && <p className="rating-unit">{r.unit}</p>}
            {r.checked && <p className="rating-date">{ratingCheckedLabel(lang, r.checkedAt)}</p>}
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export function MapCard({
  property, whatsappHref, lang = 'fr',
}: { property: PropertyRow; whatsappHref: string; lang?: Lang }) {
  const t = dict(lang);
  const query = fullAddress(property);
  return (
    <div className="map-card">
      <MapFacade
        title={tpl(t.sections.mapTitle, { name: property.name, address: property.address })}
        embedUrl={mapEmbedUrl(query)}
        lang={lang}
      />
      <div className="map-in">
        <h3>{property.name}</h3>
        <p className="addr">{property.address} · {localizeCity(lang, property.city)}</p>
        <div className="row">
          <a className="btn ghost small-btn" href={mapLinkUrl(query)} target="_blank" rel="noopener noreferrer">
            {t.sections.mapDirections}
          </a>
          <TrackLink href={whatsappHref} event="whatsapp_click" eventParams={{ location: 'map', property: property.slug, lang }} className="btn wa small-btn">
            WhatsApp
          </TrackLink>
        </div>
      </div>
    </div>
  );
}

const DIRECT_ICONS = [
  <svg key="a" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l-1 1V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z" transform="scale(.92) translate(1 1)" /><path d="M8.5 11h7M8.5 14.5h4" /></svg>,
  <svg key="b" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></svg>,
  <svg key="c" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8.5 12.5l2.5 2.5 4.5-5.5" /></svg>,
  <svg key="d" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9A5.2 5.2 0 0 1 12 6.4a5.2 5.2 0 0 1 9.3 5.1c-1.8 4.4-9.3 9-9.3 9z" /></svg>,
];

/** Why book direct — honest advantages only, no invented guarantees. */
export function DirectBooking({ lang = 'fr' }: { lang?: Lang }) {
  const t = dict(lang);
  return (
    <>
      <div className="direct-grid">
        {t.home.directItems.map((item, i) => (
          <Reveal key={item.title} delay={(i % 3) * 120}>
            <div className="direct-card">
              <span className="ic">{DIRECT_ICONS[i % DIRECT_ICONS.length]}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="how-steps" aria-label={t.home.stepsTitle}>
        <h3 className="how-title">{t.home.stepsTitle}</h3>
        <ol className="steps">
          {t.home.steps.map((step, i) => (
            <li className="step mx-io" key={step.title}>
              <b dir="ltr">{String(i + 1).padStart(2, '0')}</b>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

/** FAQ — native details/summary, accessible without JS. */
export function FaqSection({ lang = 'fr' }: { lang?: Lang }) {
  const t = dict(lang);
  return (
    <div className="faq-list">
      {t.home.faqs.map((faq, i) => (
        <FaqItem key={faq.q} q={faq.q} a={faq.a} lang={lang} location="home_faq" index={i} />
      ))}
    </div>
  );
}

/** FAQ list from explicit Q/A pairs (unit/building-unique, lib/seo). */
export function FaqList({ faqs, lang = 'fr', location = 'faq' }: {
  faqs: { q: string; a: string }[];
  lang?: Lang;
  location?: string;
}) {
  return (
    <div className="faq-list">
      {faqs.map((faq, i) => (
        <FaqItem key={faq.q} q={faq.q} a={faq.a} lang={lang} location={location} index={i} />
      ))}
    </div>
  );
}

/** Approximate, verified distances (airport / beach). */
export function DistanceChips({ lang = 'fr' }: { lang?: Lang }) {
  const t = dict(lang);
  return (
    <div className="dist-row">
      <span className="dist-chip">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2.5 19h19M6 19l3.5-9L6 5.5 4.5 4 12 10l7.5-6L18 5.5 14.5 10 18 19" /></svg>
        {t.home.distAirport}
      </span>
      <span className="dist-chip">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 17c2.5 0 2.5 1.6 5 1.6S9.5 17 12 17s2.5 1.6 5 1.6S19.5 17 22 17M2 21c2.5 0 2.5 1.6 5 1.6S9.5 21 12 21s2.5 1.6 5 1.6S19.5 21 22 21M12 15V4m0 0c-3 0-5 2-5.5 5C9 8 10.5 8.5 12 8.5S15 8 17.5 9C17 6 15 4 12 4z" /></svg>
        {t.home.distBeach}
      </span>
      <span className="small">{t.home.distNote}</span>
    </div>
  );
}
