// Apartment page view (/appartements/[slug] + /ar/… + /en/…).
// Vision 3.0 unit elevation (2026-12-12): --unit-accent is spent
// visibly (hero eyebrow, rating pills, chapter numbers, booking-panel
// accent via the root class), the story becomes a room-chapter tour
// built only from the documented photo classification + editorial
// copy, spec/price duplication is killed (hero = character + rating
// pills; details grid = specs; booking panel = price), layout variant
// follows unit character (terrace / patio / family / pied-à-terre),
// and C2 + «selon les dates» units get an honest WhatsApp-with-dates
// CTA instead of a dead end. Disputed specs stay «à confirmer».
// Booking panel logic, URLs, FR/AR/EN and RTL are preserved exactly.
// New v3- classes are styled by the CSS consolidation lane; intended
// styles are listed in the Vision 3.0 lane report.
import type { Metadata } from 'next';
import { FIXED_E164, WHATSAPP_E164 } from '@/lib/contact';
import { cancellationApproval, overridePendingCancellation } from '@/lib/setup-center';
import { notFound } from 'next/navigation';
import Chrome, { WhatsAppIcon } from '@/components/Chrome';
import Gallery from '@/components/Gallery';
import ImmersiveTour from '@/components/ImmersiveTour';
import { buildTour, tourEnabledForUnit } from '@/lib/tour';
import LuxImage from '@/components/LuxImage';
import Reveal, { Parallax } from '@/components/Reveal';
import TrackLink from '@/components/TrackLink';
import UnitBookingPanel from '@/components/UnitBookingPanel';
import Marquee from '@/components/Marquee';
import { DistanceChips, FaqList, MapCard, UnitIndexRow, facilityIcon } from '@/components/Sections';
import PageView from '@/components/PageView';
import { breadcrumbLd, faqLd, postalAddress, unitFaqs, webPageLd, SITE, jsonLdScript } from '@/lib/seo';
import { unitKeyword } from '@/lib/seo-keywords';
import {
  getPhotosByUnit, getPropertyBySlug, getUnitPhotos, listUnits, toUnitCard, parseFacilities,
} from '@/components/server-data';
import { CHECKIN, CHECKOUT, cleanDescription, displayName } from '@/components/format';
import { getUnitBySlug, todayCasablanca } from '@/lib/booking';
import { whatsappLink } from '@/lib/whatsapp';
import { airbnbRatingCheckedAt, amenitiesCopy, constructionCopy, floorElevatorCopy, houseRuleCopy, safetyCopy } from '@/lib/disclosures';
import {
  BALCONY_TO_CONFIRM, BUILDING_TO_CONFIRM, DISPUTED_SPECS, ROOM_LABELS, buildingEditorial, lux,
  orderUnitPhotos, roomCaption, unitEditorial, unitVariant, type RoomKey,
} from '@/lib/editorial';
import {
  bookingWhatsappMessageLang, dict, localePath, localizeCity, localizeFacility, ratingScoreLabel, scoreLabel,
  localizeUnitDescription, localizeUnitName, pageMetadata, priceLabelLang, ratingCheckedLabel, ratingDateLabel, tpl, type Lang,
} from '@/lib/i18n';

function addDaysIso(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/* ---------------------------------------------------- local V3 strings */
type Tri = Record<Lang, string>;
const tri = (fr: string, en: string, ar: string, es: string): Tri => ({ fr, en, ar, es });

const V3 = {
  signatureLabel: tri('La signature', 'The signature', 'البصمة', 'La firma'),
  roomsEyebrow: tri('Pièce par pièce', 'Room by room', 'غرفة بغرفة', 'Estancia por estancia'),
  roomsTitle: tri('La visite, en photos réelles', 'The tour, in real photos', 'الجولة، بصور حقيقية', 'La visita, en fotos reales'),
  // Room-chapter lines refer only to what the real photos show; no
  // amenity, view or surface is claimed beyond the documented copy.
  roomLine: {
    living: tri(
      'Le séjour de {name}, tel qu’il se présente sur ses photos réelles.',
      '{name}’s living room, as it appears in its real photos.',
      'صالون {name}، كما يظهر في صوره الحقيقية.',
     'El salón de {name}, tal como se presenta en sus fotos reales.',),
    terrace: tri(
      'Le dehors de {name} — terrasse ou balcon, photographié tel quel.',
      '{name}’s outside — terrace or balcony, photographed as it is.',
      'خارج {name} — تراس أو بالكون، مصورًا كما هو.',
     'El exterior de {name} — terraza o balcón, fotografiado tal cual.',),
    bedroom: tri(
      'La chambre de {name}, dans la lumière de ses photos.',
      '{name}’s bedroom, in the light of its photos.',
      'غرفة نوم {name}، في ضوء صورها.',
     'El dormitorio de {name}, con la luz de sus fotos.',),
    kitchen: tri(
      'La cuisine de {name}, photographiée sans mise en scène.',
      '{name}’s kitchen, photographed without staging.',
      'مطبخ {name}، مصورًا دون إخراج.',
     'La cocina de {name}, fotografiada sin puesta en escena.',),
    bathroom: tri(
      'La salle de bain de {name}, en photo réelle.',
      '{name}’s bathroom, in a real photo.',
      'حمام {name}، في صورة حقيقية.',
     'El baño de {name}, en foto real.',),
    entrance: tri(
      'L’entrée et le bâtiment de {name}, pour reconnaître les lieux à l’arrivée.',
      '{name}’s entrance and building, so you recognise the place on arrival.',
      'مدخل {name} ومبناها، لتتعرفوا على المكان عند الوصول.',
     'La entrada y el edificio de {name}, para reconocer el lugar a la llegada.',),
    other: tri(
      'Un espace de vie de {name}, en photo réelle.',
      'A living space of {name}, in a real photo.',
      'فضاء معيشة في {name}، في صورة حقيقية.',
     'Un espacio de vida de {name}, en foto real.',),
  } satisfies Record<RoomKey, Tri>,
  datesTitle: tri('Le tarif dépend de vos dates', 'The rate depends on your dates', 'السعر يتوقف على تواريخكم', 'La tarifa depende de sus fechas'),
  datesText: tri(
    'Aucun tarif n’est affiché pour {name} : il est confirmé par notre administration selon les dates, sans prépaiement en ligne. Envoyez-nous vos dates sur WhatsApp — le message est déjà préparé, complétez simplement l’arrivée, le départ et le nombre de voyageurs.',
    'No rate is displayed for {name}: it is confirmed by our team depending on the dates, with no online prepayment. Send us your dates on WhatsApp — the message is already prepared, just add arrival, departure and number of guests.',
    'لا يُعرض أي سعر لـ{name}: يؤكده فريق الإدارة حسب التواريخ، دون دفع مسبق عبر الإنترنت. أرسلوا لنا تواريخكم عبر واتساب — الرسالة مجهزة، أكملوا فقط الوصول والمغادرة وعدد الضيوف.',
   'No se muestra ninguna tarifa para {name}: la confirma nuestra administración según las fechas, sin pago anticipado en línea. Envíenos sus fechas por WhatsApp — el mensaje ya está preparado, complete simplemente la llegada, la salida y el número de huéspedes.',),
  datesCta: tri('Demander le tarif sur WhatsApp', 'Ask the rate on WhatsApp', 'اطلبوا السعر عبر واتساب', 'Pedir la tarifa por WhatsApp'),
  datesMessage: tri(
    'Bonjour CENTRICO HOSPITALITY, je souhaite connaître le tarif et la disponibilité de {name}.\n• Arrivée : \n• Départ : \n• Voyageurs : \nMerci de me confirmer le prix pour ces dates.',
    'Hello CENTRICO HOSPITALITY, I would like the rate and availability for {name}.\n• Arrival: \n• Departure: \n• Guests: \nPlease confirm the price for these dates.',
    'مرحبًا CENTRICO HOSPITALITY، أود معرفة سعر {name} وتوفرها.\n• الوصول: \n• المغادرة: \n• الضيوف: \nالمرجو تأكيد السعر لهذه التواريخ.',
   'Hola CENTRICO HOSPITALITY, quiero conocer la tarifa y la disponibilidad de {name}.\n• Llegada: \n• Salida: \n• Huéspedes: \nPor favor, confírmenme el precio para estas fechas.',),
  c2Title: tri('Pas encore de note publique — et nous le disons', 'No public rating yet — and we say so', 'لا تقييم منشورًا بعد — ونقول ذلك', 'Aún sin valoración pública — y lo decimos'),
  c2Text: tri(
    '{name} n’a pas de note Booking.com ou Airbnb confirmée à ce jour, contrairement aux autres appartements de la maison. Ce que vous voyez ici, ce sont ses photos réelles et ses détails documentés. Une question avant de réserver ? Écrivez-nous sur WhatsApp avec vos dates, nous répondons en toute transparence.',
    '{name} has no confirmed Booking.com or Airbnb rating to date, unlike the house’s other apartments. What you see here is its real photos and documented details. A question before booking? Message us on WhatsApp with your dates; we will answer transparently.',
    'ليس لدى {name} تقييم مؤكد على Booking.com أو Airbnb حتى الآن، على عكس شقق البيت الأخرى. ما ترونه هنا هو صورها الحقيقية وتفاصيلها الموثقة. سؤال قبل الحجز؟ راسلونا عبر واتساب مع تواريخكم، وسنجيب بكل شفافية.',
   '{name} no tiene ninguna valoración confirmada de Booking.com o Airbnb hasta hoy, a diferencia de los demás apartamentos de la casa. Lo que ve aquí son sus fotos reales y sus detalles documentados. ¿Una pregunta antes de reservar? Escríbanos por WhatsApp con sus fechas; responderemos con total transparencia.',),
  c2Cta: tri('Poser une question sur WhatsApp', 'Ask a question on WhatsApp', 'اطرحوا سؤالًا عبر واتساب', 'Hacer una pregunta por WhatsApp'),
  c2Message: tri(
    'Bonjour CENTRICO HOSPITALITY, j’ai une question sur {name}.\n• Arrivée envisagée : \n• Départ envisagé : \n• Voyageurs : ',
    'Hello CENTRICO HOSPITALITY, I have a question about {name}.\n• Possible arrival: \n• Possible departure: \n• Guests: ',
    'مرحبًا CENTRICO HOSPITALITY، لدي سؤال حول {name}.\n• الوصول المحتمل: \n• المغادرة المحتملة: \n• الضيوف: ',
   'Hola CENTRICO HOSPITALITY, tengo una pregunta sobre {name}.\n• Llegada prevista: \n• Salida prevista: \n• Huéspedes: ',),
  disputedNote: tri(
    'Un détail précis compte pour votre séjour ? Écrivez-nous sur WhatsApp : nous ne confirmerons que ce qui est vérifié pour cet appartement.',
    'Does one specific detail matter for your stay? Message us on WhatsApp: we will only confirm what is verified for this apartment.',
    'هل يهمكم تفصيل محدد لإقامتكم؟ راسلونا عبر واتساب: لن نؤكد إلا ما هو موثق لهذه الشقة.',
   '¿Un detalle concreto es importante para su estancia? Escríbanos por WhatsApp: solo confirmaremos lo verificado para este apartamento.',),
  disputedNoteCta: tri('Demander ce détail', 'Ask about this detail', 'اسألوا عن هذا التفصيل', 'Preguntar por este detalle'),
  facilitiesQualifier: tri(
    'Services de l’établissement {property} — ils ne sont pas nécessairement tous dans cet appartement. Détails confirmés par l’administration selon l’appartement choisi.',
    'Services of the {property} property — they are not necessarily all inside this apartment. Details confirmed by our team for the chosen apartment.',
    'خدمات مؤسسة {property} — ليست بالضرورة كلها داخل هذه الشقة. التفاصيل يؤكدها فريق الإدارة حسب الشقة المختارة.',
   'Servicios del establecimiento {property} — no están necesariamente todos dentro de este apartamento. Detalles confirmados por nuestra administración según el apartamento elegido.',),
  gkStairs: tri(
    'Étage élevé, accessible par les escaliers, sans ascenseur signalé — dites-le-nous si c’est un point important.',
    'Upper floor, reached by stairs, with no lift reported — tell us if that matters.',
    'طابق علوي، يُبلغ بالسلالم، دون مصعد مُعلن — أخبرونا إذا كان ذلك مهمًا.',
   'Planta alta, accesible por las escaleras, sin ascensor señalado — díganos si es importante.',),
  gkBalconyConfirm: tri(
    '',
    '',
    '',
   '',),
  gkNoBathroomPhoto: tri(
    'La salle de bain n’est pas photographiée pour cet appartement — nous ne la remplaçons pas par la photo d’un autre.',
    'The bathroom is not photographed for this apartment — we do not replace it with another apartment’s photo.',
    'الحمام غير مصور لهذه الشقة — ولا نستبدله بصورة شقة أخرى.',
   'El baño no está fotografiado en este apartamento — no lo sustituimos por la foto de otro.',),
  proofNote: tri(
    'Notes relevées le {date} sur les annonces publiques de cet appartement.',
    'Ratings checked on {date} on this apartment’s public listings.',
    'تقييمات تم التحقق منها في {date} على إعلانات هذه الشقة المنشورة.',
   'Valoraciones consultadas el {date} en los anuncios públicos de este apartamento.',),
  proofNoteSplit: tri(
    'Note Booking.com relevée le {bookingDate} ; note Airbnb relevée le {airbnbDate}, sur les annonces publiques de cet appartement.',
    'Booking.com rating checked on {bookingDate}; Airbnb rating checked on {airbnbDate}, on this apartment’s public listings.',
    'تقييم Booking.com تم التحقق منه في {bookingDate}؛ وتقييم Airbnb تم التحقق منه في {airbnbDate}، على إعلانات هذه الشقة المنشورة.',
   'Valoración de Booking.com consultada el {bookingDate}; valoración de Airbnb consultada el {airbnbDate}, en los anuncios públicos de este apartamento.',),
};

/** Layout variant by unit character (documented traits only):
 *  patio = C5 yellow patio; terrace = confirmed terrace (C4);
 *  family = sleeps 5 / two bedrooms; pied-à-terre = the rest. */
function characterVariant(slug: string, capacity: number, bedrooms: number | null, hasTerrace: number): string {
  if (slug === 'centrico-5') return 'v3-unit-patio';
  if (hasTerrace) return 'v3-unit-terrace';
  if (capacity >= 5 || (bedrooms ?? 0) >= 2) return 'v3-unit-family';
  return 'v3-unit-pied';
}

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
  // Provisional building (6/7/8/10/11): meta must not claim Bendiban.
  const district = unit.property_slug && !BUILDING_TO_CONFIRM.has(unit.slug)
    ? buildingEditorial(unit.property_slug)?.district[lang] : undefined;
  const shortName = lang === 'ar'
    ? name.replace(/^سنتريكو (\d+).*$/, 'سنتريكو $1')
    : name.replace(/^(Centrico \d+).*$/, '$1');
  // One primary keyword per unit from verified characteristics
  // (lib/seo-keywords); fallback keeps the previous generic pattern
  // for any future unit without a mapped profile.
  const kw = unitKeyword(unit.slug);
  const cap = unit.capacity;
  const seoTitle = kw
    ? `${shortName} — ${kw.primary[lang].replace(/^./, (c) => c.toUpperCase())} | CENTRICO`
    : lang === 'ar'
      ? `${shortName} — شقة مفروشة في ${district ?? 'طنجة'}، طنجة | CENTRICO`
      : lang === 'en'
        ? `${shortName} — Furnished apartment in ${district ?? 'Tangier'}, Tangier | CENTRICO`
        : lang === 'es'
          ? `${shortName} — Apartamento amueblado en ${district ?? 'Tánger'}, Tánger | CENTRICO`
          : `${shortName} — Appartement meublé à ${district ?? 'Tanger'}, Tanger | CENTRICO`;
  const place = district
    ? { fr: `à ${district}, Tanger`, en: `in ${district}, Tangier`, ar: `في ${district}، طنجة`, es: `en ${district}, Tánger` }
    : { fr: 'à Tanger', en: 'in Tangier', ar: 'في طنجة', es: 'en Tánger' };
  const seoDescription = kw
    ? lang === 'ar'
      ? `${shortName}: ${kw.differentiator.ar} ${place.ar}، حتى ${cap} ضيوف. تحققوا من التوفر واطلبوا مباشرة — الدفع عند الوصول.`
      : lang === 'en'
        ? `${shortName}: ${kw.differentiator.en} ${place.en}, up to ${cap} guests. Check dates and book direct — payment on arrival.`
        : lang === 'es'
          ? `${shortName}: ${kw.differentiator.es} ${place.es}, hasta ${cap} huéspedes. Reserva directa, pago a la llegada.`
          : `${shortName} : ${kw.differentiator.fr} ${place.fr}, jusqu’à ${cap} voyageurs. Vérifiez vos dates, demande directe, paiement à l’arrivée.`
    : tpl(t.unit.metaDescription, { description, property: unit.property_name || '' });
  return pageMetadata({
    lang,
    path: `/appartements/${unit.slug}`,
    title: seoTitle,
    absoluteTitle: true,
    description: seoDescription,
    ogTitle: seoTitle,
    ogDescription: seoDescription,
    keywords: kw ? [kw.primary[lang], ...kw.secondary[lang]] : undefined,
    image: photos[0]?.url,
    imageAlt: photos[0] ? roomCaption(lang, photos[0].room, name) : name,
  });
}

export default async function ApartmentView({ lang, slug }: { lang: Lang; slug: string }) {
  const t = dict(lang);
  const cancApproval = await cancellationApproval().catch(() => null);
  const cancText = cancApproval
    ? overridePendingCancellation(t.common.freeCancellation, cancApproval, lang)
    : t.common.freeCancellation;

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
  const isUnpriced = unit.base_price_mad == null;
  const isC2 = unit.slug === 'centrico-2';
  const hasRatings = unit.booking_rating != null || unit.airbnb_rating != null;
  // Honest WhatsApp-with-dates CTA for «selon les dates» units and C2:
  // the message template carries arrival/departure/guests fields for
  // the guest to complete — never a dead-end price line.
  const waDates = await whatsappLink(tpl((isC2 ? V3.c2Message : V3.datesMessage)[lang], { name }));
  const allPhotos = await getPhotosByUnit();
  const ed = unitEditorial(unit.slug);
  const building = unit.property_slug ? buildingEditorial(unit.property_slug) : null;
  const variant = unitVariant(unit.slug, unit.property_slug || '', unit.bedrooms);
  const character = characterVariant(unit.slug, unit.capacity, unit.bedrooms, unit.has_terrace ?? 0);
  const cover = photos[0];
  // Related rail (quality gate 2026-12-15): deterministic cyclic
  // rotation by unit index so indegree evens out (C10-C15 were
  // near-orphans): next 3 same-property units cyclically + 1
  // cross-property unit, never itself.
  const allUnits = await listUnits();
  const selfIdx = Math.max(0, allUnits.findIndex((u) => u.slug === slug));
  const sameProp = allUnits.filter((u) => u.slug !== slug && u.property_slug === unit.property_slug);
  const crossProp = allUnits.filter((u) => u.slug !== slug && u.property_slug !== unit.property_slug);
  const rotate = <T,>(arr: T[], by: number): T[] =>
    arr.length ? arr.map((_, i) => arr[(i + by) % arr.length]) : arr;
  const unitNo = (x: string) => Number(x.replace(/\D/g, '')) || 0;
  const sameIdx = Math.max(0, sameProp.findIndex((u) => unitNo(u.slug) > unitNo(slug)));
  const others = [
    ...rotate(sameProp, sameIdx).slice(0, 3),
    ...rotate(crossProp, selfIdx).slice(0, 1),
  ];
  const coverOf = (u: (typeof others)[number]) =>
    orderUnitPhotos(u.slug, allPhotos.get(u.id) ?? [])[0]?.url;

  // Room chapters from the documented photo classification, in tour
  // order. A room with no real photo gets no chapter — the gap stays
  // a gap, stated in good-to-know.
  const ROOM_ORDER: RoomKey[] = ['living', 'terrace', 'bedroom', 'kitchen', 'bathroom', 'other', 'entrance'];
  const roomChapters = ROOM_ORDER.flatMap((room) => {
    const photo = photos.find((ph) => ph.room === room);
    return photo ? [{ room, photo }] : [];
  }).slice(0, 5);
  const allClassified = photos.length > 0 && photos.every((ph) => ph.room != null);
  // Immersive tour (feature-flagged, real classified photos only;
  // admin uploads → null → section hidden, Gallery unchanged).
  const tourShortName = lang === 'ar'
    ? name.replace(/^سنتريكو (\d+).*$/, 'سنتريكو $1')
    : name.replace(/^(Centrico \d+).*$/, '$1');
  // Virtual tour on all 17 units (Phase 3, 2026-12-14; lib/tour
  // TOUR_UNITS, IMMERSIVE_TOUR=top5|off rollback); real classified
  // photos only, missing rooms get no card.
  const tour = tourEnabledForUnit(unit.slug) ? buildTour(photos, lang, tourShortName) : null;
  const noBathroomPhoto = allClassified && !photos.some((ph) => ph.room === 'bathroom');

  const disputedEarly = DISPUTED_SPECS[unit.slug] ?? [];
  const faqs = unitFaqs(lang, {
    name,
    propertyName: unit.property_name || '',
    address: property?.address ?? '',
    city: property ? localizeCity(lang, property.city) : t.common.tangier,
    capacity: unit.capacity,
    bedrooms: unit.bedrooms,
    bedroomsDisputed: disputedEarly.includes('bedrooms'),
    hasTerrace: !!unit.has_terrace,
    balconyToConfirm: BALCONY_TO_CONFIRM.has(unit.slug),
    buildingToConfirm: BUILDING_TO_CONFIRM.has(unit.slug),
    priceMad: unit.base_price_mad,
  });
  // Apartment (not LodgingBusiness) per unit; confirmed visible price in Offer, no ratings/geo in
  // markup, disputed specs omitted (Organic Growth V1.0).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Apartment',
    '@id': `${SITE}/appartements/${unit.slug}#apartment`,
    name,
    description: ed ? ed.story[lang] : description,
    url: `${SITE}${p(`/appartements/${unit.slug}`)}`,
    image: photos.slice(0, 4).map((ph) => `${SITE}${ph.url}`),
    occupancy: { '@type': 'QuantitativeValue', maxValue: unit.capacity, unitText: 'guests' },
    petsAllowed: false,
    ...(unit.base_price_mad != null ? { offers: {
      '@type': 'Offer', price: unit.base_price_mad, priceCurrency: 'MAD',
      url: `${SITE}${p(`/appartements/${unit.slug}`)}`,
      priceSpecification: { '@type': 'UnitPriceSpecification', price: unit.base_price_mad, priceCurrency: 'MAD', unitText: 'night' },
    } } : {}),
    ...(unit.bedrooms != null && !disputedEarly.includes('bedrooms')
      ? { numberOfBedrooms: unit.bedrooms } : {}),
    ...(unit.bathrooms != null ? { numberOfBathroomsTotal: unit.bathrooms } : {}),
    ...(unit.size_m2 != null && !disputedEarly.includes('surface')
      ? { floorSize: { '@type': 'QuantitativeValue', value: unit.size_m2, unitCode: 'MTK' } } : {}),
    // Provisional building (6/7/8/10/11): schema must not assert the
    // Bendiban address/containment as fact (senior audit lane C).
    ...(property && !BUILDING_TO_CONFIRM.has(unit.slug)
      ? {
          address: postalAddress({
            address: property.address, city: property.city, postalCode: property.postal_code, lang,
          }),
          containedInPlace: {
            '@type': 'LodgingBusiness',
            '@id': `${SITE}/proprietes/${property.slug}#lodging`,
            name: property.name,
            url: `${SITE}${p(`/proprietes/${property.slug}`)}`,
            telephone: [WHATSAPP_E164, FIXED_E164],
            checkinTime: '14:00',
            checkoutTime: '12:00',
          },
        }
      : {}),
  };
  const crumbs = breadcrumbLd([
    { name: t.common.navHome, path: '/' },
    ...(property ? [{ name: property.name, path: `/proprietes/${property.slug}` }] : []),
    { name, path: `/appartements/${unit.slug}` },
  ], lang);

  const disputed = DISPUTED_SPECS[unit.slug] ?? [];
  // Public cleanup: disputed/unknown specs are omitted, not shown as
  // internal «à confirmer» notes. Verified values only.
  const detailRows: { label: string; value: string }[] = [
    { label: lux(lang, 'guests'), value: String(unit.capacity) },
    ...(unit.bedrooms != null && !disputed.includes('bedrooms') ? [{ label: lux(lang, 'bedrooms'), value: String(unit.bedrooms) }] : []),
    ...(unit.beds != null && !disputed.includes('beds') ? [{ label: lux(lang, 'beds'), value: String(unit.beds) }] : []),
    ...(unit.bathrooms != null ? [{ label: lux(lang, 'bathrooms'), value: String(unit.bathrooms) }] : []),
    ...(unit.size_m2 != null && !disputed.includes('surface') ? [{ label: lux(lang, 'surface'), value: `${unit.size_m2} m²` }] : []),
    ...(unit.floor != null ? [{ label: lux(lang, 'floor'), value: String(unit.floor) }] : []),
    ...(unit.has_terrace ? [{ label: lux(lang, 'terrace'), value: lux(lang, 'yes') }] : []),
    ...(ed ? [{ label: lux(lang, 'bestForLabel'), value: ed.bestFor[lang] }] : []),
  ];
  // Phase 13 (backlog P5): where a verified spec is omitted, give the
  // guest an honest WhatsApp next step instead of a silent gap. This
  // asserts no new fact about the apartment.
  const hasToConfirm = disputed.length > 0
    || BUILDING_TO_CONFIRM.has(unit.slug);

  // Chapter numbering for the content blocks, in render order. Only
  // rendered blocks consume a number, so numbering never skips.
  let blockNo = 0;
  const nextNum = () => String(++blockNo).padStart(2, '0');

  return (
    <Chrome common={t.common} whatsappHref={wa} variant="overlay" lang={lang} currentPath={`/appartements/${slug}`}>
      <PageView event="unit_view" unitSlug={unit.slug} lang={lang} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(webPageLd(lang, `/appartements/${unit.slug}`, name, ed ? ed.story[lang] : description)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faqLd(faqs)) }} />
      <div
        className={`unit-page ${variant} v3-unit-page ${character} v3-booking-accent`}
        style={ed ? ({ '--unit-accent': ed.accent } as React.CSSProperties) : undefined}
      >
        {/* cinematic unit hero — character + rating pills only.
            Specs live in the details grid, price in the booking panel:
            no spec/rating-count/price duplication. */}
        <section className="page-hero unit-hero v3-unit-hero">
          {cover && (
            <Parallax className="ph-media" strength={26}>
              <LuxImage
                src={cover.url}
                alt={roomCaption(lang, cover.room, name)}
                sizes="100vw"
                priority
                className="v3-unit-hero-crop"
              />
            </Parallax>
          )}
          <div className="page-hero-in">
            <nav className="crumbs" aria-label={t.common.breadcrumb}>
              <a href={p('/')}>{t.common.navHome}</a><span aria-hidden="true">/</span>
              {property && <><a href={p(`/proprietes/${property.slug}`)}>{property.name}</a><span aria-hidden="true">/</span></>}
              <span aria-current="page">{name}</span>
            </nav>
            <p className="eyebrow light v3-accent-eyebrow">
              {unit.property_name}
              {building && !BUILDING_TO_CONFIRM.has(unit.slug) ? ` · ${building.district[lang]}` : ''} · {t.common.tangier}
            </p>
            {(() => { const kw = unitKeyword(unit.slug); const short = name.split(' — ')[0]; return <h1>{kw ? `${short} — ${kw.differentiator[lang]}` : name}</h1>; })()}
            {ed && <p className="ph-character v3-accent-rule">{ed.character[lang]}</p>}
            {hasRatings && (
              <div className="unit-badges v3-rating-pills">
                {unit.booking_rating != null && (
                  <span className="unit-badge on-dark v3-rating-pill">
                    <b dir="ltr">{ratingScoreLabel(lang, unit.booking_rating, 'booking')}/10</b> Booking.com{unit.booking_reviews != null ? ` · ${tpl(t.ratings.count, { n: unit.booking_reviews })}` : ` · ${ratingCheckedLabel(lang, unit.ratings_checked_at)}`}
                  </span>
                )}
                {unit.airbnb_rating != null && (
                  <span className="unit-badge on-dark v3-rating-pill">
                    <b dir="ltr">{ratingScoreLabel(lang, unit.airbnb_rating, 'airbnb')}★</b> Airbnb{unit.airbnb_reviews != null ? ` · ${tpl(t.ratings.count, { n: unit.airbnb_reviews })}` : ` · ${ratingCheckedLabel(lang, airbnbRatingCheckedAt(unit.slug, unit.ratings_checked_at))}`}
                  </span>
                )}
              </div>
            )}
          </div>
          {cover && <span className="v3-hero-caption">{roomCaption(lang, cover.room, name)}</span>}
        </section>
        <Marquee items={[name.toUpperCase(), (unit.property_name ?? '').toUpperCase(), 'THE ART OF STAYING', lux(lang, 'tangierMorocco').toUpperCase()]} />

        {tour && (
          <ImmersiveTour
            tour={tour}
            lang={lang}
            unitName={tourShortName}
            whatsappHref={wa}
            priceText={priceLabelLang(lang, unit.base_price_mad)}
          />
        )}

        <section className="section unit-main">
          <div className="wrap detail-grid">
            <div className="unit-content v3-unit-content">
              {/* Gallery counter starts at 1/N (audit 2026-12-12). */}
              <Gallery unitStrings={t.unit} photos={photos} name={name} lang={lang} initialIndex={0} unitSlug={slug} />

              {/* story — documented strengths only */}
              <Reveal variant="up"><div className="unit-story v3-unit-story">
                <p className="eyebrow"><span className="v3-chapter-num" aria-hidden="true">{nextNum()}</span>{lux(lang, 'storyEyebrow')}</p>
                <h2>{t.unit.about}</h2>
                <p className="lead story-lead">{ed ? ed.story[lang] : description}</p>
                <p>
                  {/* Building-to-confirm units (C10/C11): never assert the
                      Bendiban street address — same gate as metadata/schema. */}
                  {property && !BUILDING_TO_CONFIRM.has(unit.slug)
                    ? tpl(t.unit.located, {
                        property: unit.property_name || '',
                        address: property.address,
                        city: localizeCity(lang, property.city),
                      })
                    : tpl(t.unit.locatedNoAddress, { property: unit.property_name || '' })}
                </p>
                {ed && (
                  <p className="v3-signature">
                    <span className="v3-signature-label">{V3.signatureLabel[lang]}</span>
                    <span className="v3-signature-text">{ed.character[lang]}</span>
                    <span className="v3-signature-bestfor">{lux(lang, 'bestForLabel')} — {ed.bestFor[lang]}</span>
                  </p>
                )}
              </div></Reveal>

              {/* room-chapter tour — documented rooms/photos only */}
              {roomChapters.length > 1 && (
                <div className="unit-block mx-io v3-rooms">
                  <p className="eyebrow"><span className="v3-chapter-num" aria-hidden="true">{nextNum()}</span>{V3.roomsEyebrow[lang]}</p>
                  <h3 className="v3-rooms-title">{V3.roomsTitle[lang]}</h3>
                  <ol className="v3-room-chapters">
                    {roomChapters.map(({ room, photo }, i) => (
                      <li key={room} className={`v3-room-chapter mx-io${i % 2 === 1 ? ' v3-room-flip' : ''}`}>
                        <span className="v3-room-media">
                          <LuxImage
                            src={photo.url}
                            alt={roomCaption(lang, room, name)}
                            sizes="(max-width: 860px) 100vw, 420px"
                          />
                          <span className="v3-room-caption">{roomCaption(lang, room, name)}</span>
                        </span>
                        <span className="v3-room-text">
                          <span className="v3-room-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                          <span className="v3-room-name">{ROOM_LABELS[room][lang]}</span>
                          <span className="v3-room-line">{tpl(V3.roomLine[room][lang], { name })}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* details grid — the single home of specs; unknowns and
                  disputed specs stay «à confirmer», visibly marked */}
              <div className="unit-details v3-unit-details mx-io">
                <h3 className="eyebrow v3-block-title"><span className="v3-chapter-num" aria-hidden="true">{nextNum()}</span>{lux(lang, 'detailsTitle')}</h3>
                <dl className="details-grid v3-details-grid">
                  {detailRows.map((row) => (
                    <div
                      className="detail-cell mx-io"
                      key={row.label}
                    >
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
                {hasToConfirm && (
                  <p className="small v3-disputed-note">
                    {V3.disputedNote[lang]}{' '}
                    <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'unit_details_ask', unit: slug, lang }}>
                      {V3.disputedNoteCta[lang]}
                    </TrackLink>
                  </p>
                )}
              </div>

              {/* honest next step for «selon les dates» units and C2 */}
              {(isUnpriced || isC2) && (
                <div className="unit-block mx-io v3-dates-cta">
                  <h3 className="eyebrow v3-block-title"><span className="v3-chapter-num" aria-hidden="true">{nextNum()}</span>{isC2 ? V3.c2Title[lang] : V3.datesTitle[lang]}</h3>
                  <p>{tpl((isC2 ? V3.c2Text : V3.datesText)[lang], { name })}</p>
                  <TrackLink
                    href={waDates}
                    event="whatsapp_click"
                    eventParams={{ location: isC2 ? 'unit_c2_dates' : 'unit_price_dates', unit: slug, lang }}
                    className="btn wa v3-dates-btn"
                  >
                    <WhatsAppIcon size={18} /> {isC2 ? V3.c2Cta[lang] : V3.datesCta[lang]}
                  </TrackLink>
                </div>
              )}

              {facilities.length > 0 && (
                <div className="unit-block mx-io v3-unit-facilities">
                  <h3 className="eyebrow v3-block-title"><span className="v3-chapter-num" aria-hidden="true">{nextNum()}</span>{t.unit.facilitiesTitle}</h3>
                  <ul className="facility-chips v3-facility-chips">
                    {facilities
                      // C2 amenities unconfirmed → no chips; C16 AC
                      // unconfirmed → chip withheld (audit 2026-12-12).
                      .filter((f) => unit.slug !== 'centrico-2')
                      .filter((f) => !(unit.slug === 'centrico-16' && /clim/i.test(f)))
                      .filter((f) => !/sécurité|securite/i.test(f))
                      .filter((f) => unit.has_terrace || !/terrasse/i.test(f))
                      .map((f) => (
                        <li key={f}><span className="chip-ic">{facilityIcon(f, 16)}</span>{localizeFacility(lang, f)}</li>
                      ))}
                  </ul>
                  {property && (
                    <p className="small fac-qualifier v3-fac-qualifier">
                      {tpl(V3.facilitiesQualifier[lang], { property: property.name })}
                    </p>
                  )}
                </div>
              )}

              {hasRatings && (
                <div className="unit-block mx-io v3-unit-ratings-block">
                  <h3 className="eyebrow v3-block-title"><span className="v3-chapter-num" aria-hidden="true">{nextNum()}</span>{t.unit.ratingsTitle}</h3>
                  <div className="unit-ratings v3-unit-ratings">
                    {unit.booking_rating != null && (
                      <div className="unit-rating-card v3-rating-card mx-io">
                        <span className="src">Booking.com</span>
                        <span className="score" dir="ltr">
                          {ratingScoreLabel(lang, unit.booking_rating, 'booking')}<small>/10</small>
                        </span>
                        <p>{tpl(unit.booking_reviews ? t.unit.ratingBooking : t.unit.ratingBookingNoCount, {
                          score: ratingScoreLabel(lang, unit.booking_rating, 'booking'),
                          count: unit.booking_reviews ?? '',
                          date: ratingDateLabel(lang, unit.ratings_checked_at),
                        })}</p>
                      </div>
                    )}
                    {unit.airbnb_rating != null && (
                      <div className="unit-rating-card v3-rating-card mx-io">
                        <span className="src">Airbnb</span>
                        <span className="score" dir="ltr">
                          {ratingScoreLabel(lang, unit.airbnb_rating, 'airbnb')}<small>★</small>
                        </span>
                        <p>{tpl(t.unit.ratingAirbnb, {
                          score: ratingScoreLabel(lang, unit.airbnb_rating, 'airbnb'),
                          count: unit.airbnb_reviews ?? '',
                          date: ratingDateLabel(lang, airbnbRatingCheckedAt(unit.slug, unit.ratings_checked_at)),
                        })}</p>
                      </div>
                    )}
                  </div>
                  <p className="rating-checked v3-proof-note">{unit.booking_rating != null && unit.airbnb_rating != null
                      ? tpl(V3.proofNoteSplit[lang], {
                          bookingDate: ratingDateLabel(lang, unit.ratings_checked_at),
                          airbnbDate: ratingDateLabel(lang, airbnbRatingCheckedAt(unit.slug, unit.ratings_checked_at)),
                        })
                      : tpl(V3.proofNote[lang], { date: ratingDateLabel(lang, unit.airbnb_rating != null ? airbnbRatingCheckedAt(unit.slug, unit.ratings_checked_at) : unit.ratings_checked_at) })}</p>
                </div>
              )}

              <div className="unit-block mx-io prose v3-good-to-know">
                <h3 className="eyebrow v3-block-title"><span className="v3-chapter-num" aria-hidden="true">{nextNum()}</span>{t.unit.goodToKnow}</h3>
                <ul className="v3-accent-list">
                  <li>{tpl(t.unit.gkCheckInOut, { checkin: CHECKIN, checkout: CHECKOUT })}</li>
                  <li>{t.unit.gkPayment}</li>
                  <li>{cancText}</li>
                  {floorElevatorCopy(unit.slug) && <li>{floorElevatorCopy(unit.slug)![lang]}</li>}
                  {amenitiesCopy(unit.slug) && <li>{amenitiesCopy(unit.slug)![lang]}</li>}
                  <li>{t.unit.gkPets}</li>
                  <li>{t.unit.gkParking}</li>
                  <li>{unit.base_price_mad != null ? t.unit.gkPriceIndicative : t.unit.gkPriceOnDates}</li>
                  {unit.property_slug === 'centrico-1' && (unit.floor ?? 0) >= 4 && (
                    <li>{V3.gkStairs[lang]}</li>
                  )}
                  {noBathroomPhoto && <li>{V3.gkNoBathroomPhoto[lang]}</li>}
                  {houseRuleCopy(unit.slug) && <li>{houseRuleCopy(unit.slug)![lang]}</li>}
                  {constructionCopy(unit.slug, todayCasablanca()) && (
                    <li>{constructionCopy(unit.slug, todayCasablanca())![lang]}</li>
                  )}
                  {safetyCopy(unit.slug) && <li>{safetyCopy(unit.slug)![lang]}</li>}
                </ul>
                <div className="note v3-surprise-note">
                  <strong>{t.unit.surpriseStrong}</strong> {t.unit.surpriseText}{' '}
                  <TrackLink href={waSurprises} event="whatsapp_click" eventParams={{ location: 'unit_surprises', unit: slug, lang }}>
                    {t.unit.surpriseLink}
                  </TrackLink>
                </div>
              </div>
            </div>

            <UnitBookingPanel
              strings={{ unit: t.unit, common: t.common, whatsapp: t.whatsapp }}
              unitSlug={unit.slug}
              unitName={name}
              capacity={unit.capacity}
              priceText={priceLabelLang(lang, unit.base_price_mad)}
              priceNote={unit.base_price_mad != null ? (t.common.priceNote) : ''}
              whatsappHref={wa}
              lang={lang}
              initialCheckIn={addDaysIso(todayCasablanca(), 7)}
              initialCheckOut={addDaysIso(todayCasablanca(), 9)}
              ratingText={unit.booking_rating != null
                ? `${ratingScoreLabel(lang, unit.booking_rating, 'booking')}/10 Booking.com${unit.booking_reviews != null ? ` · ${tpl(t.ratings.count, { n: unit.booking_reviews })}` : ` · ${ratingCheckedLabel(lang, unit.ratings_checked_at)}`}`
                : unit.airbnb_rating != null
                  ? `${ratingScoreLabel(lang, unit.airbnb_rating, 'airbnb')}★ Airbnb${unit.airbnb_reviews != null ? ` · ${tpl(t.ratings.count, { n: unit.airbnb_reviews })}` : ` · ${ratingCheckedLabel(lang, airbnbRatingCheckedAt(unit.slug, unit.ratings_checked_at))}`}`
                  : undefined}
            />
          </div>
        </section>

        {/* No map/directions for building-to-confirm units (C10/C11):
            showing the Bendiban map would assert an unproven address. */}
        {property && !BUILDING_TO_CONFIRM.has(unit.slug) && (
          <section className="section tint v3-unit-location">
            <div className="wrap">
              <div className="sec-head mx-io">
                <p className="eyebrow">{t.unit.locationEyebrow}</p>
                <h2>{property.name}, <em>{localizeCity(lang, property.city)}</em></h2>
              </div>
              <DistanceChips lang={lang} />
              <div className="maps maps-single">
                <Reveal><MapCard property={property} whatsappHref={wa} lang={lang} /></Reveal>
              </div>
              <p className="small" style={{ marginTop: 18 }}>
                <a href={p('/guide-idrissia-bendiban')}>
                  {lang === 'ar' ? 'الإدريسية أم بندبان؟ أي شقة تختارون؟' : lang === 'en' ? 'Idrissia or Bendiban? Which apartment to choose' : lang === 'es' ? '¿Idrissia o Bendiban? Qué apartamento elegir' : 'Idrissia ou Bendiban ? Choisir son appartement'}
                </a>
                {' · '}
                <a href={p(`/proprietes/${property.slug}`)}>
                  {lang === 'ar'
                    ? (property.slug === 'centrico-1' ? 'شقق مفروشة في الإدريسية، طنجة' : 'شقق مفروشة في بندبان، طنجة')
                    : lang === 'en'
                      ? (property.slug === 'centrico-1' ? 'Furnished apartments in Idrissia, Tangier' : 'Furnished apartments in Bendiban, Tangier')
                      : property.name}
                </a>
              </p>
            </div>
          </section>
        )}

        <section className="section v3-unit-faq" id="faq">
          <div className="wrap faq-wrap">
            <div className="sec-head mx-io">
              <p className="eyebrow">{t.home.faqEyebrow}</p>
              <h2>{name} — <em>{t.common.tangier}</em></h2>
            </div>
            <FaqList faqs={faqs} lang={lang} location={`unit_${slug}`} />
          </div>
        </section>

        <section className="section v3-related-section">
          <div className="wrap">
            <div className="sec-head mx-io">
              <p className="eyebrow">{t.unit.collectionEyebrow}</p>
              <h2>{t.unit.othersTitleA} <em>{t.unit.othersTitleB}</em></h2>
            </div>
            <div className="index-list v3-related">
              {others.map((u) => (
                <UnitIndexRow key={u.slug} unit={toUnitCard(u)} photo={coverOf(u)} lang={lang} />
              ))}
            </div>
            <div className="cta-row">
              <a className="btn ghost" href={`${p('/')}#collection`}>{t.unit.wholeCollection}</a>
              <a className="btn ghost" href={p(unit.capacity >= 5 ? '/appartements-famille-tanger' : '/appartements-centre-tanger')}>
                {unit.capacity >= 5
                  ? (lang === 'ar' ? 'شقق عائلية في طنجة' : lang === 'en' ? 'Family apartments in Tangier' : lang === 'es' ? 'Apartamentos familiares en Tánger' : 'Appartements famille à Tanger')
                  : (lang === 'ar' ? 'شقق في وسط طنجة' : lang === 'en' ? 'Central apartments in Tangier' : lang === 'es' ? 'Apartamentos céntricos en Tánger' : 'Appartements au centre de Tanger')}
              </a>
              <a className="btn ghost" href={p('/guide-tanger')}>
                {lang === 'ar' ? 'دليل طنجة' : lang === 'en' ? 'Tangier guide' : lang === 'es' ? 'Guía de Tánger' : 'Guide de Tanger'}
              </a>
              <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'unit_bottom', unit: slug, lang }} className="btn wa">
                <WhatsAppIcon size={18} /> WhatsApp
              </TrackLink>
            </div>
          </div>
        </section>
      </div>

    </Chrome>
  );
}
