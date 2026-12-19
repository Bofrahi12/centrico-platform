// Property page view (/proprietes/[slug] + /ar/… + /en/…).
// Vision 3.0 buildings elevation (2026-12-12): the two addresses must be
// felt, not just read. Idrissia = monumental residence (interior hero,
// sharp frame, bronze accent spent on rules/numbers/borders); Bendiban =
// pied-à-terre collection (sunset-balcony hero, arch frame from the patio
// line, garden-green accent). Featured units are chosen editorially (see
// FEATURED_ORDER), proof is labelled per unit of THIS building only, the
// other address is a rich photo card, and the gallery grid is classed by
// photo count so no cell orphans. Unit lists only ever contain this
// building's verified units (Idrissia 1,2,3,4 / Bendiban 5,9,12,14,15,16,17).
// New v3- classes are styled by the CSS consolidation lane; intended
// styles are listed in the Vision 3.0 lane report.
import type { Metadata } from 'next';
import { FIXED_E164, WHATSAPP_E164 } from '@/lib/contact';
import { notFound } from 'next/navigation';
import Chrome, { WhatsAppIcon } from '@/components/Chrome';
import LuxImage from '@/components/LuxImage';
import Reveal, { Parallax } from '@/components/Reveal';
import TrackLink from '@/components/TrackLink';
import AvailabilitySearch from '@/components/AvailabilitySearch';
import SmartCta from '@/components/SmartCta';
import Marquee from '@/components/Marquee';
import { DistanceChips, FacilitiesGrid, FaqList, MapCard, UnitChapter, UnitIndexRow } from '@/components/Sections';
import PageView from '@/components/PageView';
import { buildingFaqs, breadcrumbLd, faqLd, mapsProfileLd, MAPS_PROFILES, ORG_ID, postalAddress, SITE, jsonLdScript } from '@/lib/seo';
import {
  getPhotosByUnit, getProperties, getPropertyBySlug, listUnits, toUnitCard, parseFacilities,
} from '@/components/server-data';
import { CHECKIN, CHECKOUT, PHONE_FIXED_DISPLAY, PHONE_FIXED_TEL } from '@/components/format';
import { whatsappLink } from '@/lib/whatsapp';
import { BUILDING_TO_CONFIRM, buildingEditorial, lux, orderUnitPhotos, roomCaption, type RoomKey } from '@/lib/editorial';
import {
  bookingWhatsappMessageLang, dict, localePath, localizeCity, localizeFacility,
  localizePropertyDescription, localizeUnitName, pageMetadata, ratingScoreLabel, scoreLabel, tpl, type Lang,
} from '@/lib/i18n';

/* ---------------------------------------------------- local V3 strings */
type Tri = Record<Lang, string>;
const tri = (fr: string, en: string, ar: string, es: string): Tri => ({ fr, en, ar, es });

const V3 = {
  mapsLabel: tri('Voir sur Google Maps', 'See us on Google Maps', 'شوفنا في Google Maps', 'Ver en Google Maps'),
  proofEyebrow: tri('Preuve, adresse par adresse', 'Proof, address by address', 'الدليل، عنوانًا بعنوان', 'Prueba, dirección por dirección'),
  proofTitleA: tri('Ce que les voyageurs ont noté', 'What guests rated', 'ما قيّمه الضيوف', 'Lo que valoraron los huéspedes'),
  proofTitleB: tri('à cette adresse', 'at this address', 'في هذا العنوان', 'en esta dirección'),
  proofLead: tri(
    'Notes Booking.com et Airbnb relevées les 11–13/12/2026, appartement par appartement — uniquement ceux de cette adresse. Aucune note n’est inventée ni empruntée à l’autre adresse.',
    'Booking.com and Airbnb ratings checked on 11–13 Dec 2026, apartment by apartment — only those at this address. No rating is invented or borrowed from the other address.',
    'تقييمات Booking.com وAirbnb تم التحقق منها في 11–13/12/2026، شقة بشقة — شقق هذا العنوان فقط. لا تقييم مخترعًا ولا مستعارًا من العنوان الآخر.',
   'Valoraciones de Booking.com y Airbnb consultadas el 11–13/12/2026, apartamento por apartamento — solo los de esta dirección. Ninguna nota es inventada ni tomada de la otra dirección.',),
  proofNoRating: tri(
    'Aucune note publique confirmée à ce jour — nous préférons le dire plutôt que d’emprunter celle d’un autre appartement.',
    'No confirmed public rating to date — we would rather say so than borrow another apartment’s.',
    'لا يوجد تقييم منشور مؤكد حتى الآن — نفضّل قول ذلك على استعارة تقييم شقة أخرى.',
   'Ninguna valoración pública confirmada hasta hoy — preferimos decirlo antes que tomar la de otro apartamento.',),
  proofReviews: tri('{n} avis', '{n} reviews', '{n} تقييمًا', '{n} opiniones'),
  proofNoCount: tri('nombre d’avis non publié', 'review count not published', 'عدد التقييمات غير منشور', 'número de opiniones no publicado'),
  practicalsEyebrow: tri('À savoir avant de choisir', 'Before you choose', 'قبل أن تختاروا', 'Antes de elegir'),
  idrissiaPractical: tri(
    'Quatre grands appartements, deux chambres, cinq voyageurs. Les étages élevés (4e et 5e) se rejoignent par les escaliers, sans ascenseur signalé — dites-le-nous si c’est un point important pour vous.',
    'Four generous apartments, two bedrooms, five guests. The upper floors (4th and 5th) are reached by stairs, with no lift reported — tell us if that matters to you.',
    'أربع شقق واسعة، غرفتا نوم، خمسة ضيوف. الطابقان العلويان (الرابع والخامس) يُبلغان بالسلالم، دون مصعد مُعلن — أخبرونا إذا كان ذلك مهمًا لكم.',
   'Cuatro amplios apartamentos, dos dormitorios, cinco huéspedes. A las plantas altas (4.ª y 5.ª) se llega por las escaleras, sin ascensor señalado — díganos si es importante para usted.',),
  bendibanPractical: tri(
    'Des appartements : des pieds-à-terre pour trois voyageurs, et des appartements de tailles variées. Baies vitrées et patio au mur jaune : choisissez selon le caractère, pas seulement selon la taille.',
    'Furnished apartments: pieds-à-terre for three guests, and apartments in varied sizes. Picture windows and a yellow-walled patio: choose by character, not only by size.',
    'شقق مفروشة: شقق صغيرة لثلاثة ضيوف، وشقق بأحجام متنوعة. نوافذ واسعة وفناء بجدار أصفر: اختاروا حسب الطابع، لا الحجم فقط.',
   'Apartamentos amueblados: refugios para tres huéspedes y apartamentos de tamaños variados. Ventanales y patio de pared amarilla: elija por el carácter, no solo por el tamaño.',),
  otherEyebrow: tri('L’autre adresse de la maison', 'The house’s other address', 'العنوان الآخر للبيت', 'La otra dirección de la casa'),
  otherCta: tri('Découvrir cette adresse', 'Discover this address', 'اكتشفوا هذا العنوان', 'Descubrir esta dirección'),
  featuredNoteIdrissia: tri(
    'Les quatre appartements, dans l’ordre de la maison : la terrasse signature, le grand deux-chambres, le plus commenté, puis le coin bureau.',
    'All four apartments, in the house’s order: the signature terrace, the generous two-bedroom, the most reviewed, then the work corner.',
    'الشقق الأربع، بترتيب البيت: التراس البصمة، ثم الشقة الواسعة بغرفتين، ثم الأكثر تعليقًا، ثم ركن العمل.',
   'Los cuatro apartamentos, en el orden de la casa: la terraza firma, el amplio apartamento de dos dormitorios, el más comentado y luego el rincón de trabajo.',),
  featuredNoteBendiban: tri(
    'En tête, le grand appartement familial et le patio jaune ; la suite de la collection suit, de la lumière aux balcons jardin.',
    'First, the large family apartment and the yellow patio; the rest of the collection follows, from light to garden balconies.',
    'في المقدمة، الشقة العائلية الكبيرة والفناء الأصفر؛ ثم بقية المجموعة، من الضوء إلى بالكونات الحديقة.',
   'En primer lugar, el gran apartamento familiar y el patio amarillo; el resto de la colección sigue, de la luz a los balcones al jardín.',),
};

/* ------------------------------------------- per-building art direction
 * Hero photos are de-duplicated against the home hero (centrico-16-1)
 * and against each page's own intro image, using only real photos from
 * this building's own units (room classification: lib/editorial). */
interface Treatment {
  heroPhoto: string; heroUnit: string; heroRoom: RoomKey;
  introPhoto: string; introUnit: string; introRoom: RoomKey;
  rootClass: string; cropClass: string; frameClass: string;
}
const TREATMENT: Record<string, Treatment> = {
  // Idrissia: monumental residence. Interior hero (C4 living, wood
  // ceiling) instead of the street-terrace shot; terrace moves to the
  // intro frame. Sharp/monumental frame, crop held high on the room.
  'centrico-1': {
    heroPhoto: '/media/units/centrico-4-1.jpg', heroUnit: 'Centrico 4', heroRoom: 'living',
    introPhoto: '/media/units/centrico-4-2.jpg', introUnit: 'Centrico 4', introRoom: 'terrace',
    rootClass: 'v3-building-residence', cropClass: 'v3-hero-crop-residence', frameClass: 'v3-frame-monument',
  },
  // Bendiban: pied-à-terre collection. Sunset-balcony hero (C17) instead
  // of the home-hero photo; the yellow patio (C5) carries the arch frame
  // in the intro. Crop held lower, on the balcony line.
  'centrico-2': {
    heroPhoto: '/media/units/centrico-17-2.jpg', heroUnit: 'Centrico 17', heroRoom: 'terrace',
    introPhoto: '/media/units/centrico-5-5.jpg', introUnit: 'Centrico 5', introRoom: 'terrace',
    rootClass: 'v3-building-pied', cropClass: 'v3-hero-crop-pied', frameClass: 'v3-frame-arch',
  },
};

/** Editorial featured order, from each unit's documented character
 *  (lib/editorial) — never slice(0, 2) blindly.
 *  Idrissia: all four are chapters (no index): C4 terrace signature →
 *  C1 generous 2BR → C3 most-reviewed → C2 work corner (no public
 *  rating yet; chapter shows none, proof block says so honestly).
 *  Bendiban: chapters C17 (large family format, sunset balcony) +
 *  C5 (yellow-patio pied-à-terre signature); index then runs
 *  C16 light → C12 garden balcony → C14 corner living → C9 green-sofa
 *  atelier → C15 compact. Unknown/future units append in DB order. */
const FEATURED_ORDER: Record<string, { chapters: string[]; index: string[] }> = {
  'centrico-1': {
    chapters: ['centrico-4', 'centrico-1', 'centrico-3', 'centrico-2'],
    index: [],
  },
  'centrico-2': {
    chapters: ['centrico-17', 'centrico-5'],
    index: ['centrico-16', 'centrico-12', 'centrico-14', 'centrico-9', 'centrico-15'],
  },
};

/** Building-gallery pick per unit: a signature real photo, varied by
 *  room so the grid is not four identical living rooms, and avoiding
 *  the hero/intro photos above. Falls back to the unit cover. */
const GALLERY_PICK: Record<string, string> = {
  'centrico-1': '/media/units/centrico-1-1.jpg', // living
  'centrico-2': '/media/units/centrico-2-12.jpg', // balcony by night
  'centrico-3': '/media/units/centrico-3-2.jpg', // bedroom
  'centrico-4': '/media/units/centrico-4-8.jpg', // living, second view
  'centrico-5': '/media/units/centrico-5-2.jpg', // living (patio is the intro)
  'centrico-9': '/media/units/centrico-9-1.jpg', // sea-green sofa living
  'centrico-12': '/media/units/centrico-12-1.jpg', // garden balcony
  'centrico-14': '/media/units/centrico-14-2.jpg', // corner living
  'centrico-15': '/media/units/centrico-15-1.jpg', // compact living
  'centrico-16': '/media/units/centrico-16-3.jpg', // balcony (baies are home hero)
  'centrico-17': '/media/units/centrico-17-1.jpg', // living (sunset balcony is hero)
};

export async function propertyMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const t = dict(lang);
  const prop = await getPropertyBySlug(slug);
  if (!prop) return { title: t.property.notFound };
  const description = localizePropertyDescription(lang, prop.slug, prop.description);
  const ed = buildingEditorial(prop.slug);
  const treatment = TREATMENT[prop.slug];
  const district = ed?.district[lang] ?? '';
  const units = (await listUnits()).filter((u) => u.property_slug === prop.slug);
  const maxGuests = Math.max(0, ...units.map((u) => u.capacity));
  // Booking-intent local snippet (SEO addendum): primary keyword is
  // «appartement meublé {district} Tanger» per building; description
  // carries real inventory, address and the direct-booking terms.
  // The stored marketing description (with its undocumented
  // «quelques minutes de la plage» proximity claim) is no longer used
  // as the meta description.
  const seoTitle = lang === 'ar'
    ? `${prop.name} — شقق مفروشة في ${district} طنجة | CENTRICO`
    : lang === 'en'
      ? `${prop.name} — Furnished Apartments in ${district}, Tangier | CENTRICO`
      : lang === 'es'
        ? `${prop.name} — Apartamentos amueblados en ${district}, Tánger | CENTRICO`
        : `${prop.name} — Appartement meublé ${district} Tanger | CENTRICO`;
  // Bendiban count includes 5 provisional assignments — meta must flag
  // it, not assert 13 confirmed Bendiban units (senior audit lane C).
  const provisional = prop.slug === 'centrico-2';
  const place = provisional ? district : `${district} (${prop.address})`;
  const seoDescription = lang === 'ar'
    ? provisional
      ? 'شقق مفروشة في بندبان بطنجة، حتى 5 ضيوف، بصور حقيقية وأسعار مؤكدة لليلة. حجز مباشر، تأكيد من الإدارة، والدفع عند الوصول بلا دفع مسبق.'
      : `${units.length} شقق مفروشة في ${place} بطنجة، حتى ${maxGuests} ضيوف. حجز مباشر بلا دفع مسبق — الدفع عند الوصول.`
    : lang === 'en'
      ? provisional
        ? 'Furnished apartments in Bendiban, Tangier, up to 5 guests, with real photos and confirmed nightly rates. Book direct, team confirmation, pay on arrival — no prepayment.'
        : `${units.length} furnished apartments in ${place}, Tangier, up to ${maxGuests} guests. Book direct, pay on arrival, no prepayment.`
      : lang === 'es'
        ? provisional
          ? 'Apartamentos amueblados en Bendiban, Tánger, hasta 5 huéspedes, fotos reales y tarifas confirmadas por noche. Reserva directa, pago a la llegada, sin pago anticipado.'
          : `${units.length} apartamentos en ${place}, Tánger, hasta ${maxGuests} huéspedes. Reserva directa, pago a la llegada, sin pago anticipado.`
        : provisional
          ? 'Appartements meublés à Bendiban, Tanger, jusqu’à 5 voyageurs, photos réelles et tarifs confirmés par nuit. Réservation directe sans prépaiement, paiement à l’arrivée.'
          : `${units.length} appartements meublés à ${place}, Tanger, jusqu’à ${maxGuests} voyageurs. Réservation directe sans prépaiement, paiement à l’arrivée.`;
  return pageMetadata({
    lang,
    path: `/proprietes/${prop.slug}`,
    title: seoTitle.replace(/\s+/g, ' '),
    absoluteTitle: true,
    description: seoDescription,
    ogTitle: seoTitle.replace(/\s+/g, ' '),
    ogDescription: seoDescription,
    // OG uses the same de-duplicated hero as the page itself.
    image: treatment?.heroPhoto ?? ed?.heroPhoto ?? prop.photo,
    imageAlt: prop.name,
  });
}

export default async function PropertyView({ lang, slug }: { lang: Lang; slug: string }) {
  const t = dict(lang);
  const p = (path: string) => localePath(lang, path);
  const property = await getPropertyBySlug(slug);
  if (!property) notFound();

  const allUnits = await listUnits();
  const units = allUnits.filter((u) => u.property_slug === slug);
  const photos = await getPhotosByUnit();
  const facilities = parseFacilities(property.facilities);
  const wa = await whatsappLink(bookingWhatsappMessageLang(lang, { propertyName: property.name }));
  const other = (await getProperties()).find((prop) => prop.slug !== slug);
  const otherUnits = other ? allUnits.filter((u) => u.property_slug === other.slug) : [];
  const otherEd = other ? buildingEditorial(other.slug) : null;
  const otherTreatment = other ? TREATMENT[other.slug] : undefined;
  const description = localizePropertyDescription(lang, property.slug, property.description);
  const city = localizeCity(lang, property.city);
  const ed = buildingEditorial(slug);
  const treatment = TREATMENT[slug];
  const maxGuests = Math.max(0, ...units.map((u) => u.capacity));
  const coverOf = (u: (typeof units)[number]) =>
    orderUnitPhotos(u.slug, photos.get(u.id) ?? [])[0]?.url;

  // Editorial order (documented above); any unit not named appends in
  // DB order so inventory changes can never silently drop a unit.
  const order = FEATURED_ORDER[slug];
  const bySlug = new Map(units.map((u) => [u.slug, u]));
  const pick = (slugs: string[]) =>
    slugs.flatMap((s) => { const u = bySlug.get(s); return u ? [u] : []; });
  const featured = order ? pick(order.chapters) : units.slice(0, 2);
  const rest = order
    ? [...pick(order.index), ...units.filter((u) => !order.chapters.includes(u.slug) && !order.index.includes(u.slug))]
    : units.slice(2);

  // Building gallery: one captioned signature photo per unit of THIS
  // building only. Grid is classed by count (v3-gallery-count-N) so the
  // CSS lane can compose 4 / 7 cells with no orphan at any breakpoint;
  // the old hg-0..7 spans assumed 8 items.
  const galleryPicks = units.flatMap((u) => {
    const ordered = orderUnitPhotos(u.slug, photos.get(u.id) ?? []);
    const photo = ordered.find((ph) => ph.url === GALLERY_PICK[u.slug]) ?? ordered[0];
    return photo ? [{ unit: u, photo }] : [];
  });

  // Labelled proof: this building's units only, sourced + dated.
  const proofRows = units.map((u) => ({
    unit: u,
    name: localizeUnitName(lang, toUnitCard(u).name),
    ratings: [
      ...(u.booking_rating != null
        ? [{ source: 'Booking.com', score: `${ratingScoreLabel(lang, u.booking_rating, 'booking')}/10`, count: u.booking_reviews }]
        : []),
      ...(u.airbnb_rating != null
        ? [{ source: 'Airbnb', score: `${ratingScoreLabel(lang, u.airbnb_rating, 'airbnb')}★`, count: u.airbnb_reviews }]
        : []),
    ],
  }));

  const heroPhoto = treatment?.heroPhoto ?? ed?.heroPhoto ?? property.photo ?? '';
  const heroCaption = treatment
    ? roomCaption(lang, treatment.heroRoom, localizeUnitName(lang, treatment.heroUnit))
    : tpl(t.property.heroAlt, { name: property.name, address: property.address });
  const introPhoto = treatment?.introPhoto ?? ed?.cardPhoto ?? property.photo ?? '';
  const introCaption = treatment
    ? roomCaption(lang, treatment.introRoom, localizeUnitName(lang, treatment.introUnit))
    : tpl(t.property.heroAlt, { name: property.name, address: property.address });

  const faqs = buildingFaqs(lang, {
    name: property.name,
    district: ed?.district[lang] ?? property.address,
    address: property.address,
    city,
    unitNames: units.map((u) => localizeUnitName(lang, toUnitCard(u).name)),
    maxGuests,
    otherName: other?.name ?? '',
    otherDistrict: otherEd?.district[lang] ?? '',
  });
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    '@id': `${SITE}/proprietes/${property.slug}#lodging`,
    name: ed ? `${property.name} — ${ed.district[lang]}` : property.name,
    url: `https://centrico.ma${p(`/proprietes/${property.slug}`)}`,
    telephone: [WHATSAPP_E164, FIXED_E164],
    parentOrganization: { '@id': ORG_ID },
    image: heroPhoto ? `https://centrico.ma${heroPhoto}` : undefined,
    checkinTime: '14:00',
    checkoutTime: '12:00',
    currenciesAccepted: 'MAD',
    ...(units.some((u) => u.base_price_mad != null)
      ? { priceRange: `${Math.min(...units.filter((u) => u.base_price_mad != null).map((u) => u.base_price_mad as number))}-${Math.max(...units.filter((u) => u.base_price_mad != null).map((u) => u.base_price_mad as number))} MAD` }
      : {}),
    petsAllowed: false,
    ...mapsProfileLd(property.slug),
    description,
    amenityFeature: facilities
      .filter((name) => !/sécurité|securite|surprise|terrasse|balcon/i.test(name))
      .map((name) => ({
        '@type': 'LocationFeatureSpecification', name: localizeFacility(lang, name),
      })),
    address: postalAddress({
      address: property.address, city: property.city, postalCode: property.postal_code, lang,
    }),
    // Provisional units (6/7/8/10/11) omitted: schema cannot flag
    // their building assignment as «à confirmer».
    containsPlace: units.filter((u) => !BUILDING_TO_CONFIRM.has(u.slug)).map((u) => ({
      '@type': 'Apartment',
      '@id': `${SITE}/appartements/${u.slug}#apartment`,
      name: localizeUnitName(lang, toUnitCard(u).name),
      url: `${SITE}${p(`/appartements/${u.slug}`)}`,
      ...(u.base_price_mad != null ? { offers: { '@type': 'Offer', price: u.base_price_mad, priceCurrency: 'MAD', url: `${SITE}${p(`/appartements/${u.slug}`)}` } } : {}),
    })),
  };
  const crumbs = breadcrumbLd([
    { name: t.common.navHome, path: '/' },
    { name: property.name, path: `/proprietes/${property.slug}` },
  ], lang);

  return (
    <Chrome common={t.common} whatsappHref={wa} variant="overlay" lang={lang} currentPath={`/proprietes/${slug}`}>
      <PageView event="building_view" unitSlug={slug} lang={lang} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faqLd(faqs)) }} />
      <div
        className={`building building-${slug} v3-building ${treatment?.rootClass ?? ''}`}
        style={ed ? ({ '--unit-accent': ed.accent } as React.CSSProperties) : undefined}
      >
        <section className="page-hero building-hero v3-building-hero">
          <Parallax className="ph-media" strength={26}>
            <LuxImage
              src={heroPhoto}
              alt={heroCaption}
              sizes="100vw"
              priority
              className={treatment?.cropClass ?? ''}
            />
          </Parallax>
          <div className="page-hero-in">
            <nav className="crumbs" aria-label={t.common.breadcrumb}>
              <a href={p('/')}>{t.common.navHome}</a><span aria-hidden="true">/</span><span aria-current="page">{property.name}</span>
            </nav>
            <p className="eyebrow light v3-accent-eyebrow">
              {ed ? `${ed.district[lang]} · ` : ''}{tpl(t.property.heroEyebrow, { address: property.address, city })}
            </p>
            <h1>{ed ? `${property.name} — ${ed.district[lang]}` : property.name}</h1>
            {ed && <p className="ph-character v3-accent-rule">{ed.character[lang]}</p>}
            <p className="ph-sub">{ed ? ed.intro[lang] : description}</p>
            <p className="ph-meta v3-hero-meta">
              {/* Bendiban exact count is unproven (C10/C11 building) — no count chip there. */}
              {slug !== 'centrico-2' && <span className="v3-hero-meta-chip">{tpl(lux(lang, 'apartmentsCount'), { n: units.length })}</span>}
              {maxGuests > 0 && <span className="v3-hero-meta-chip">{tpl(lux(lang, 'upToGuests'), { n: maxGuests })}</span>}
              <span className="v3-hero-meta-chip">{lux(lang, 'realPhotos')}</span>
            </p>
            <div className="hero-ctas">
              <a className="btn light" href="#disponibilites">{t.common.checkAvailability}</a>
              <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'property_hero', property: slug, lang }} className="btn wa">
                <WhatsAppIcon size={18} /> WhatsApp
              </TrackLink>
              {MAPS_PROFILES[slug] && (
                <a className="btn light" href={MAPS_PROFILES[slug].url} target="_blank" rel="noopener noreferrer">
                  {V3.mapsLabel[lang]}
                </a>
              )}
            </div>
          </div>
          <span className="v3-hero-caption">{heroCaption}</span>
        </section>
        <Marquee items={[property.name.toUpperCase(), ed ? ed.district[lang].toUpperCase() : lux(lang, 'tangierMorocco').toUpperCase(), 'THE ART OF STAYING', 'CENTRICO HOSPITALITY']} />

        {/* address + practical, facilities shown once */}
        <section className="section v3-building-intro">
          <div className="wrap intro-split">
            <Reveal variant="left">
              <p className="eyebrow"><span className="v3-section-num" aria-hidden="true">01</span>{t.property.addressEyebrow}</p>
              <h2>{property.address}, <em>{city}</em></h2>
              <p className="lead">{description}</p>
              <div className="v3-practicals">
                <p className="v3-practicals-label">{V3.practicalsEyebrow[lang]}</p>
                <p>{slug === 'centrico-1' ? V3.idrissiaPractical[lang] : V3.bendibanPractical[lang]}</p>
              </div>
              <ul className="check-list check-list-spaced v3-accent-list">
                {t.property.checkList.map((item) => (
                  <li key={item}>{tpl(item, { checkin: CHECKIN, checkout: CHECKOUT })}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal variant="clip">
              <figure className={`img-frame building-intro-img v3-intro-frame ${treatment?.frameClass ?? ''}`}>
                <LuxImage
                  src={introPhoto}
                  alt={introCaption}
                  sizes="(max-width: 860px) 100vw, 560px"
                />
                <figcaption className="v3-frame-caption">{introCaption}</figcaption>
              </figure>
            </Reveal>
          </div>
        </section>

        {/* labelled proof — this building's units only */}
        {proofRows.length > 0 && (
          <section className="section tint v3-proof-section">
            <div className="wrap">
              <div className="sec-head mx-io">
                <p className="eyebrow"><span className="v3-section-num" aria-hidden="true">02</span>{V3.proofEyebrow[lang]}</p>
                <h2>{V3.proofTitleA[lang]} <em>{V3.proofTitleB[lang]}</em></h2>
                <p className="lead">{V3.proofLead[lang]}</p>
              </div>
              <ul className="v3-proof-list">
                {proofRows.map(({ unit, name, ratings }) => (
                  <li key={unit.slug} className="v3-proof-row mx-io">
                    <a className="v3-proof-unit" href={p(`/appartements/${unit.slug}`)}>{name}</a>
                    {ratings.length > 0 ? (
                      <span className="v3-proof-ratings">
                        {ratings.map((r) => (
                          <span key={r.source} className="v3-proof-rating">
                            <b dir="ltr">{r.score}</b> {r.source}
                            {' · '}{r.count ? tpl(V3.proofReviews[lang], { n: r.count }) : V3.proofNoCount[lang]}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className="v3-proof-none">{V3.proofNoRating[lang]}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* building gallery — this building's units only */}
        {galleryPicks.length > 0 && (
          <section className="section building-gallery-section v3-building-gallery">
            <div className="wrap">
              <div className="sec-head mx-io">
                <p className="eyebrow"><span className="v3-section-num" aria-hidden="true">03</span>{lux(lang, 'galleryEyebrow')}</p>
                <h2>{lux(lang, 'buildingGalleryTitle')}</h2>
                <p className="lead">{lux(lang, 'buildingGalleryLead')}</p>
              </div>
              <div className={`home-gallery building-gallery v3-gallery-grid v3-gallery-count-${galleryPicks.length}`}>
                {galleryPicks.map(({ unit, photo }, i) => {
                  const unitName = localizeUnitName(lang, toUnitCard(unit).name);
                  const caption = roomCaption(lang, photo.room, unitName);
                  return (
                    <Reveal key={unit.slug} variant="clip" delay={(i % 4) * 90} className="hg-cell v3-gallery-cell">
                      <a href={p(`/appartements/${unit.slug}`)} aria-label={caption}>
                        <LuxImage src={photo.url} alt={caption} sizes="(max-width: 700px) 50vw, 420px" />
                        <span className="hg-caption v3-gallery-caption">{caption}</span>
                      </a>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* units of this building only, editorial order */}
        <section className="section tint v3-units-section" id="appartements">
          <div className="wrap">
            <div className="sec-head mx-io">
              <p className="eyebrow"><span className="v3-section-num" aria-hidden="true">04</span>{t.property.apartmentsEyebrow}</p>
              <h2>{t.property.stayAtA} <em>{property.name}</em></h2>
              <p className="lead">
                {slug === 'centrico-2'
                  ? tri('Appartements à cette adresse. Tarifs confirmés par nuit.', 'Apartments at this address. Confirmed rates per night.', 'شقق في هذا العنوان. أسعار مؤكدة لليلة.', 'Apartamentos en esta dirección. Tarifas confirmadas por noche.')[lang]
                  : units.length === 1
                    ? t.property.countOne
                    : tpl(t.property.countMany, { n: units.length })}
              </p>
              {order && (
                <p className="v3-featured-note">
                  {slug === 'centrico-1' ? V3.featuredNoteIdrissia[lang] : V3.featuredNoteBendiban[lang]}
                </p>
              )}
            </div>
            {featured.map((u, i) => (
              <UnitChapter key={u.slug} unit={toUnitCard(u)} photo={coverOf(u)} index={i} lang={lang} />
            ))}
            {rest.length > 0 && (
              <div className="index-list index-list-spaced v3-index-list">
                {rest.map((u) => (
                  <UnitIndexRow key={u.slug} unit={toUnitCard(u)} photo={coverOf(u)} lang={lang} />
                ))}
              </div>
            )}
            {units.length === 0 && <p className="lead">{t.property.none}</p>}
          </div>
        </section>

        {/* practical + location */}
        <section className="section v3-facilities-section">
          <div className="wrap">
            <div className="sec-head mx-io">
              <p className="eyebrow"><span className="v3-section-num" aria-hidden="true">05</span>{t.property.practicalEyebrow}</p>
              <h2>{t.property.practicalTitleA} <em>{t.property.practicalTitleB}</em></h2>
            </div>
            <Reveal><FacilitiesGrid properties={[property]} lang={lang} /></Reveal>
          </div>
        </section>

        <section className="section v3-building-faq" id="faq">
          <div className="wrap faq-wrap">
            <div className="sec-head mx-io">
              <p className="eyebrow">{t.home.faqEyebrow}</p>
              <h2>{property.name} — <em>{ed?.district[lang] ?? city}</em></h2>
            </div>
            <FaqList faqs={faqs} lang={lang} location={`building_${slug}`} />
            <p className="small" style={{ marginTop: 18 }}>
              <a href={p('/guide-idrissia-bendiban')}>
                {lang === 'ar' ? 'الإدريسية أم بندبان؟ أي شقة تختارون؟' : lang === 'en' ? 'Idrissia or Bendiban? Which apartment to choose' : lang === 'es' ? '¿Idrissia o Bendiban? Qué apartamento elegir' : 'Idrissia ou Bendiban ? Choisir son appartement'}
              </a>
            </p>
            {lang !== 'fr' && (
              <p className="small" style={{ marginTop: 10 }}>
                <a href={p('/appartements-famille-tanger')}>
                  {lang === 'ar' ? 'شقق عائلية للكراء اليومي في طنجة' : lang === 'en' ? 'Family apartments in Tangier' : 'Apartamentos familiares en Tánger'}
                </a>
                {' · '}
                <a href={p('/appartements-centre-tanger')}>
                  {lang === 'ar' ? 'شقق مفروشة في وسط طنجة للكراء اليومي' : lang === 'en' ? 'Central apartments in Tangier' : 'Apartamentos amueblados céntricos en Tánger'}
                </a>
                {' · '}
                <a href={p('/guide-tanger')}>
                  {lang === 'ar' ? 'دليل طنجة' : lang === 'en' ? 'Tangier guide' : 'Guía de Tánger'}
                </a>
              </p>
            )}
          </div>
        </section>

        <section className="section tint v3-location-section">
          <div className="wrap">
            <div className="sec-head mx-io">
              <p className="eyebrow"><span className="v3-section-num" aria-hidden="true">06</span>{t.property.locationEyebrow}</p>
              <h2>{t.property.findUsA} <em>{t.property.findUsB}</em></h2>
            </div>
            <DistanceChips lang={lang} />
            <div className="maps maps-single">
              <Reveal><MapCard property={property} whatsappHref={wa} lang={lang} /></Reveal>
            </div>

            {/* other address as a rich card, not a text link */}
            {other && (
              <Reveal variant="clip">
                <a
                  className={`prop-card v3-other-card ${otherTreatment?.rootClass ?? ''}`}
                  href={p(`/proprietes/${other.slug}`)}
                  style={otherEd ? ({ '--unit-accent': otherEd.accent } as React.CSSProperties) : undefined}
                  aria-label={`${t.property.otherAddress} ${other.name} — ${other.address}`}
                >
                  <LuxImage
                    src={otherTreatment?.heroPhoto ?? otherEd?.heroPhoto ?? other.photo ?? ''}
                    alt={otherTreatment
                      ? roomCaption(lang, otherTreatment.heroRoom, localizeUnitName(lang, otherTreatment.heroUnit))
                      : other.name}
                    sizes="(max-width: 860px) 100vw, 1100px"
                  />
                  <span className="v3-other-in">
                    <span className="eyebrow light v3-accent-eyebrow">
                      {V3.otherEyebrow[lang]}{otherEd ? ` · ${otherEd.district[lang]}` : ''}
                    </span>
                    <span className="v3-other-name">{other.name}</span>
                    {otherEd && <span className="v3-other-character">{otherEd.character[lang]}</span>}
                    <span className="v3-other-meta">
                      {other.address}, {localizeCity(lang, other.city)}
                      {other.slug !== 'centrico-2' && otherUnits.length > 0 && <> · {tpl(lux(lang, 'apartmentsCount'), { n: otherUnits.length })}</>}
                    </span>
                    <span className="btn light v3-other-cta">
                      {V3.otherCta[lang]} <span className="arrow-char" aria-hidden="true">→</span>
                    </span>
                  </span>
                </a>
              </Reveal>
            )}

            <div className="building-search v3-building-search">
              <AvailabilitySearch strings={{ search: t.search, common: t.common }} lang={lang} defaultProperty={slug} />
            </div>
            <div className="cta-row">
              <a className="btn" href="#disponibilites">{t.common.checkAvailability}</a>
              <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: 'property_bottom', lang }} className="btn ghost">
                <span dir="ltr">{PHONE_FIXED_DISPLAY}</span>
              </TrackLink>
            </div>
          </div>
        </section>
      </div>
      <SmartCta checkAvailabilityLabel={t.common.checkAvailability} lang={lang} whatsappHref={wa} reserveHref="#disponibilites" location={`building_${slug}`} />
    </Chrome>
  );
}
