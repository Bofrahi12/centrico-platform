// Organic Growth V1.0 — structured-data builders + unique FAQ generators.
// Accuracy rules: only facts visible on the page / verified in the DB or
// editorial layer; no ratings, reviews, prices, availability or geo
// coordinates in markup (coordinates are not verified — omitted);
// disputed specs never enter schema or FAQ answers as fact.
import { localeUrl, type Lang } from './i18n';
import { FIXED_E164, WHATSAPP_E164 } from './contact';
import { MAPS_PROFILES } from './maps-profiles';
export { MAPS_PROFILES, mapsProfileLd } from './maps-profiles';

export const SITE = 'https://centrico.ma';
export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;
export const PHONE_E164 = WHATSAPP_E164;
/** Confirmed flat nightly range across all 17 units (visible on site). */
export const PRICE_RANGE = '599-873 MAD';
export { FIXED_E164 };

/** Serialize JSON-LD safely for inline <script>: escape <, >, & so
 *  admin-editable DB strings can never break out of the script tag. */
export function jsonLdScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export interface PostalInput {
  address: string; city: string; postalCode?: string | null; lang?: Lang;
}
export function postalAddress(p: PostalInput) {
  const locality = p.city === 'Tanger'
    ? (p.lang === 'en' ? 'Tangier' : p.lang === 'ar' ? 'طنجة' : p.lang === 'es' ? 'Tánger' : 'Tanger')
    : p.city;
  // postalCode deliberately omitted: records disagree (90000 vs 90060,
  // docs/units/*) — schema must not assert a disputed code. Re-add once
  // management confirms the official code.
  return {
    '@type': 'PostalAddress',
    streetAddress: p.address,
    addressLocality: locality,
    addressCountry: 'MA',
  };
}

export function organizationLd(lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'Centrico Hospitality',
    alternateName: ['CENTRICO', 'Centrico Tanger', 'سنتريكو للضيافة'],
    slogan: 'Luxury fit into your stay',
    url: localeUrl(lang, '/'),
    logo: `${SITE}/apple-icon.png`,
    image: `${SITE}/media/units/centrico-16-1.jpg`,
    description: lang === 'ar'
      ? 'سنتريكو للضيافة: 17 شقة مفروشة للإقامة القصيرة في طنجة، في الإدريسية وبندبان. حجز مباشر، تأكيد من الإدارة، والدفع عند الوصول.'
      : lang === 'en'
        ? 'CENTRICO Hospitality: 17 furnished short-stay apartments in Tangier, in Idrissia and Bendiban. Direct booking, team confirmation, payment on arrival.'
        : lang === 'es'
          ? 'CENTRICO Hospitality: 17 apartamentos amueblados de corta estancia en Tánger, en Idrissia y Bendiban. Reserva directa, confirmación de la administración, pago a la llegada.'
          : 'CENTRICO Hospitality : 17 appartements meublés en location courte durée à Tanger, à Idrissia et Bendiban. Réservation directe, confirmation par l’administration, paiement à l’arrivée.',
    telephone: [PHONE_E164, FIXED_E164],
    areaServed: { '@type': 'City', name: 'Tangier' },
    contactPoint: [
      { '@type': 'ContactPoint', telephone: PHONE_E164, contactType: 'reservations', availableLanguage: ['fr', 'ar', 'en', 'es'] },
      { '@type': 'ContactPoint', telephone: FIXED_E164, contactType: 'customer service', availableLanguage: ['fr', 'ar', 'en', 'es'] },
    ],
    sameAs: ['https://www.instagram.com/centrico_hospitality_tanger', MAPS_PROFILES['centrico-1'].url, MAPS_PROFILES['centrico-2'].url],
  };
}

export function websiteLd(lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'Centrico Hospitality',
    url: SITE,
    inLanguage: lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en' : lang === 'es' ? 'es-ES' : 'fr-MA',
    publisher: { '@id': ORG_ID },
  };
}

export function webPageLd(lang: Lang, path: string, name: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${localeUrl(lang, path)}#webpage`,
    url: localeUrl(lang, path),
    name,
    description,
    inLanguage: lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en' : lang === 'es' ? 'es-ES' : 'fr-MA',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORG_ID },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[], lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: localeUrl(lang, it.path),
    })),
  };
}

export interface Faq { q: string; a: string }
export function faqLd(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question', name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

type Tri = Record<Lang, string>;
const tri = (fr: string, en: string, ar: string, es: string): Tri => ({ fr, en, ar, es });

export interface UnitFaqInput {
  name: string; propertyName: string; address: string; city: string;
  capacity: number; bedrooms: number | null; bedroomsDisputed: boolean;
  hasTerrace: boolean; balconyToConfirm: boolean;
  /** Building assignment provisional — where-answer must say so. */
  buildingToConfirm?: boolean;
  priceMad: number | null;
}
/** Unit-unique FAQs built only from that unit's verified fields. */
export function unitFaqs(lang: Lang, u: UnitFaqInput): Faq[] {
  // Short name in questions («Centrico 1», not the full display suffix).
  const shortName = u.name.replace(/\s+—\s+.*$/, '');
  const L = {
    capQ: tri(`Combien de voyageurs ${shortName} peut-il accueillir ?`,
      `How many guests can ${shortName} host?`,
      `كم عدد الضيوف الذين يمكن أن تستقبلهم ${shortName}؟`, `¿Cuántos huéspedes puede acoger ${shortName}?`),
    capA: tri(
      `${shortName} accueille jusqu’à ${u.capacity} voyageurs${u.bedrooms != null && !u.bedroomsDisputed ? `, avec ${u.bedrooms} chambre${u.bedrooms > 1 ? 's' : ''}` : ''}. La capacité exacte est vérifiée par notre administration lors de la confirmation.`,
      `${shortName} hosts up to ${u.capacity} guests${u.bedrooms != null && !u.bedroomsDisputed ? `, with ${u.bedrooms} bedroom${u.bedrooms > 1 ? 's' : ''}` : ''}. Exact capacity is checked by our team when confirming.`,
      `تستقبل ${shortName} ما يصل إلى ${u.capacity} ضيوف${u.bedrooms != null && !u.bedroomsDisputed ? `، مع ${u.bedrooms} غرفة نوم` : ''}. تتحقق الإدارة من الطاقة الاستيعابية الدقيقة عند التأكيد.`, `${shortName} acoge hasta ${u.capacity} huéspedes${u.bedrooms != null && !u.bedroomsDisputed ? `, con ${u.bedrooms} dormitorio${u.bedrooms > 1 ? 's' : ''}` : ''}. La capacidad exacta la verifica nuestra administración al confirmar.`),
    whereQ: tri(`Où se trouve ${shortName} à Tanger ?`,
      `Where is ${shortName} in Tangier?`,
      `أين تقع ${shortName} في طنجة؟`, `¿Dónde está ${shortName} en Tánger?`),
    whereA: u.buildingToConfirm ? tri(
      `${shortName} se trouve à Tanger ; l’adresse exacte vous est confirmée par notre administration lors de la confirmation. L’aéroport de Tanger est à environ 11 km et la plage de Tanger à environ 2,5 km (distances approximatives).`,
      `${shortName} is in Tangier; the exact address is confirmed by our team when your booking is confirmed. Tangier airport is about 11 km away and Tangier beach about 2.5 km (approximate distances).`,
      `تقع ${shortName} في طنجة؛ وتؤكد الإدارة العنوان الدقيق عند تأكيد الحجز. يبعد مطار طنجة حوالي 11 كم وشاطئ طنجة حوالي 2.5 كم (مسافات تقريبية).`, `${shortName} está en Tánger; la dirección exacta la confirma nuestra administración al confirmar la reserva. El aeropuerto de Tánger está a unos 11 km y la playa de Tánger a unos 2,5 km (distancias aproximadas).`)
    : tri(
      `${shortName} se trouve à ${u.propertyName}, ${u.address}, ${u.city}. L’aéroport de Tanger est à environ 11 km et la plage de Tanger à environ 2,5 km (distances approximatives).`,
      `${shortName} is at ${u.propertyName}, ${u.address}, ${u.city}. Tangier airport is about 11 km away and Tangier beach about 2.5 km (approximate distances).`,
      `تقع ${shortName} في ${u.propertyName}، ${u.address}، ${u.city}. يبعد مطار طنجة حوالي 11 كم وشاطئ طنجة حوالي 2.5 كم (مسافات تقريبية).`, `${shortName} está en ${u.propertyName}, ${u.address}, ${u.city}. El aeropuerto de Tánger está a unos 11 km y la playa de Tánger a unos 2,5 km (distancias aproximadas).`),
    bookQ: tri(`Comment réserver ${shortName} en direct, et quand paie-t-on ?`,
      `How do I book ${shortName} direct, and when do I pay?`,
      `كيف أحجز ${shortName} مباشرة، ومتى أدفع؟`, `¿Cómo reservo ${shortName} directamente y cuándo pago?`),
    bookA: tri(
      `Envoyez une demande de réservation directe ou écrivez-nous sur WhatsApp : notre administration vérifie la disponibilité et confirme personnellement. Aucun prépaiement en ligne — vous payez à l’arrivée. Arrivée 14:00–23:00, départ 08:00–12:00.`,
      `Send a direct booking request or message us on WhatsApp: our team checks availability and confirms personally. No online prepayment — you pay on arrival. Check-in 14:00–23:00, check-out 08:00–12:00.`,
      `أرسلوا طلب حجز مباشر أو راسلونا عبر واتساب: تتحقق الإدارة من التوفر وتؤكد شخصيًا. لا دفع مسبق عبر الإنترنت — تدفعون عند الوصول. الوصول 14:00–23:00 والمغادرة 08:00–12:00.`, `Envíe una solicitud de reserva directa o escríbanos por WhatsApp: nuestra administración verifica la disponibilidad y confirma personalmente. Sin pago anticipado en línea — paga a la llegada. Llegada 14:00–23:00, salida 08:00–12:00.`),
    priceQ: tri(`Quel est le prix de ${shortName} ?`,
      `What is the price of ${shortName}?`,
      `ما هو سعر ${shortName}؟`, `¿Cuál es el precio de ${shortName}?`),
    priceA: u.priceMad != null
      ? tri(`${shortName} est proposé au tarif confirmé de ${u.priceMad} Dirham marocain (MAD) par nuit.`,
          `${shortName} has a confirmed rate of ${u.priceMad} Moroccan Dirham (MAD) per night.`,
          `سعر ${shortName} المؤكد هو ${u.priceMad} درهم مغربي لليلة.`, `${shortName} tiene una tarifa confirmada de ${u.priceMad} Dírham marroquí (MAD) por noche.`)
      : tri(`Le prix de ${shortName} dépend des dates : demandez-nous vos dates sur WhatsApp ou via le formulaire, notre administration vous confirme le tarif exact. Aucun prépaiement en ligne.`,
          `The price of ${shortName} depends on your dates: send us your dates on WhatsApp or via the form and our team confirms the exact rate. No online prepayment.`,
          `يعتمد سعر ${shortName} على التواريخ: أرسلوا تواريخكم عبر واتساب أو النموذج وتؤكد الإدارة السعر الدقيق. لا دفع مسبق عبر الإنترنت.`, `El precio de ${shortName} depende de las fechas: envíenos sus fechas por WhatsApp o mediante el formulario y nuestra administración le confirmará la tarifa exacta. Sin pago anticipado en línea.`),
    parkQ: tri(`Y a-t-il un parking pour ${shortName} ?`,
      `Is there parking at ${shortName}?`,
      `هل يوجد موقف سيارات لدى ${shortName}؟`, `¿Hay aparcamiento para ${shortName}?`),
    parkA: u.buildingToConfirm ? tri(
      `Parking gratuit dans la rue ; pas de parking privé au bâtiment. Écrivez-nous avant votre arrivée, nous vous guiderons.`,
      `Free street parking; no private parking at the building. Message us before arrival and we will guide you.`,
      `موقف مجاني في الشارع؛ لا موقف خاص بالمبنى. راسلونا قبل الوصول وسنرشدكم.`, `Aparcamiento gratuito en la calle; sin aparcamiento privado del edificio. Escríbanos antes de llegar y le guiaremos.`)
    : tri(
      `Parking gratuit dans la rue à ${u.propertyName} ; pas de parking privé au bâtiment. Écrivez-nous avant votre arrivée, nous vous guiderons.`,
      `Free street parking at ${u.propertyName}; no private parking at the building. Message us before arrival and we will guide you.`,
      `موقف مجاني في الشارع لدى ${u.propertyName}؛ لا موقف خاص بالمبنى. راسلونا قبل الوصول وسنرشدكم.`, `Aparcamiento gratuito en la calle en ${u.propertyName}; sin aparcamiento privado del edificio. Escríbanos antes de llegar y le guiaremos.`),
    terrQ: tri(`${shortName} a-t-il une terrasse ou un balcon ?`,
      `Does ${shortName} have a terrace or balcony?`,
      `هل لدى ${shortName} تراس أو بالكون؟`, `¿Tiene ${shortName} terraza o balcón?`),
    terrA: u.hasTerrace
      ? tri(`Oui, ${shortName} dispose d’une terrasse, visible sur ses photos réelles.`,
          `Yes, ${shortName} has a terrace, shown in its real photos.`,
          `نعم، لدى ${shortName} تراس يظهر في صورها الحقيقية.`, `Sí, ${shortName} dispone de una terraza, visible en sus fotos reales.`)
      : u.balconyToConfirm
        ? tri(`Les photos de ${shortName} montrent un balcon ou une terrasse ; demandez-nous sur WhatsApp si cet espace extérieur est important pour vos dates.`,
            `${shortName}’s photos show a balcony or terrace; ask us on WhatsApp if this outdoor space matters for your dates.`,
            `تُظهر صور ${shortName} بالكونًا أو تراسًا؛ اسألونا عبر واتساب إذا كانت هذه المساحة الخارجية مهمة لتواريخكم.`, `Las fotos de ${shortName} muestran un balcón o una terraza; pregúntenos por WhatsApp si este espacio exterior es importante para sus fechas.`)
        : tri(`Aucune terrasse confirmée pour ${shortName} : référez-vous à ses photos réelles et demandez-nous sur WhatsApp si le dehors compte pour votre séjour.`,
            `No confirmed terrace for ${shortName}: check its real photos and ask us on WhatsApp if outdoor space matters for your stay.`,
            `لا يوجد تراس مؤكد لدى ${shortName}: راجعوا صورها الحقيقية واسألونا عبر واتساب إذا كانت المساحة الخارجية مهمة لإقامتكم.`, `Ninguna terraza confirmada para ${shortName}: consulte sus fotos reales y pregúntenos por WhatsApp si el espacio exterior es importante para su estancia.`),
  };
  return [
    { q: L.capQ[lang], a: L.capA[lang] },
    { q: L.whereQ[lang], a: L.whereA[lang] },
    { q: L.bookQ[lang], a: L.bookA[lang] },
    { q: L.priceQ[lang], a: L.priceA[lang] },
    { q: L.terrQ[lang], a: L.terrA[lang] },
    { q: L.parkQ[lang], a: L.parkA[lang] },
  ];
}

export interface BuildingFaqInput {
  name: string; district: string; address: string; city: string;
  unitNames: string[]; maxGuests: number; otherName: string; otherDistrict: string;
}
/** Building-unique FAQs (Idrissia vs Bendiban facts only). */
export function buildingFaqs(lang: Lang, b: BuildingFaqInput): Faq[] {
  const list = b.unitNames.join(', ');
  const L = {
    whereQ: tri(`Où se trouve ${b.name} (${b.district}) à Tanger ?`,
      `Where is ${b.name} (${b.district}) in Tangier?`,
      `أين تقع ${b.name} (${b.district}) في طنجة؟`, `¿Dónde está ${b.name} (${b.district}) en Tánger?`),
    whereA: tri(
      `${b.name} est situé ${b.address}, ${b.city}, dans le quartier ${b.district}. L’aéroport de Tanger est à environ 11 km et la plage de Tanger à environ 2,5 km (distances approximatives).`,
      `${b.name} is at ${b.address}, ${b.city}, in the ${b.district} district. Tangier airport is about 11 km away and Tangier beach about 2.5 km (approximate distances).`,
      `تقع ${b.name} في ${b.address}، ${b.city}، بحي ${b.district}. يبعد مطار طنجة حوالي 11 كم وشاطئ طنجة حوالي 2.5 كم (مسافات تقريبية).`, `${b.name} está en ${b.address}, ${b.city}, en el barrio de ${b.district}. El aeropuerto de Tánger está a unos 11 km y la playa de Tánger a unos 2,5 km (distancias aproximadas).`),
    unitsQ: tri(`Quels appartements trouve-t-on à ${b.name} ?`,
      `Which apartments are at ${b.name}?`,
      `ما هي الشقق الموجودة في ${b.name}؟`, `¿Qué apartamentos hay en ${b.name}?`),
    unitsA: tri(
      `${b.name === 'CENTRICO 2' ? `${b.name} propose des appartements meublés : ${list}.` : `${b.name} compte ${b.unitNames.length} appartements meublés : ${list}.`} Selon l’appartement, ils accueillent jusqu’à ${b.maxGuests} voyageurs ; chaque fiche indique sa capacité (confirmée lors de la demande) et ses photos réelles.`,
      `${b.name === 'CENTRICO 2' ? `${b.name} offers furnished apartments: ${list}.` : `${b.name} has ${b.unitNames.length} furnished apartments: ${list}.`} Depending on the apartment they host up to ${b.maxGuests} guests; each page shows its capacity (confirmed when you enquire) and real photos.`,
      `${b.name === 'CENTRICO 2' ? `تضم ${b.name} شققًا مفروشة: ${list}.` : `تضم ${b.name} ${b.unitNames.length} شقق مفروشة: ${list}.`} تستقبل حسب الشقة ما يصل إلى ${b.maxGuests} ضيوف؛ وتُظهر كل صفحة طاقتها الاستيعابية (تُؤكد عند الطلب) وصورها الحقيقية.`, `${b.name === 'CENTRICO 2' ? `${b.name} ofrece apartamentos amueblados: ${list}.` : `${b.name} cuenta con ${b.unitNames.length} apartamentos amueblados: ${list}.`} Según el apartamento, acogen hasta ${b.maxGuests} huéspedes; cada ficha indica su capacidad (confirmada al solicitar) y sus fotos reales.`),
    diffQ: tri(`Quelle différence entre ${b.name} (${b.district}) et ${b.otherName} (${b.otherDistrict}) ?`,
      `What is the difference between ${b.name} (${b.district}) and ${b.otherName} (${b.otherDistrict})?`,
      `ما الفرق بين ${b.name} (${b.district}) و${b.otherName} (${b.otherDistrict})؟`, `¿Qué diferencia hay entre ${b.name} (${b.district}) y ${b.otherName} (${b.otherDistrict})?`),
    diffA: tri(
      `CENTRICO 1, à Idrissia, réunit quatre grands appartements de deux chambres pour cinq voyageurs, dont l’appartement-terrasse du cinquième étage. CENTRICO 2, à Bendiban, propose des appartements : surtout des pieds-à-terre d’une chambre pour trois voyageurs, et des appartements de tailles variées, dont Centrico 17 (65 m²). Dans les deux cas : réservation directe, confirmation par l’administration, paiement à l’arrivée.`,
      `CENTRICO 1, in Idrissia, brings together four generous two-bedroom apartments for five guests, including the fifth-floor terrace apartment. CENTRICO 2, in Bendiban, offers furnished apartments: mostly one-bedroom apartments for three guests, and apartments in varied sizes, including Centrico 17 (65 m²). Either way: direct booking, team confirmation, payment on arrival.`,
      `تجمع سنتريكو 1، في الإدريسية، أربع شقق واسعة بغرفتي نوم لخمسة ضيوف، منها شقة التراس في الطابق الخامس. وتقدم سنتريكو 2، في بندبان، شققًا مفروشة: أغلبها شقق صغيرة بغرفة واحدة لثلاثة ضيوف، وشقق بأحجام متنوعة، منها سنتريكو 17 (65 مترًا مربعًا). وفي الحالتين: حجز مباشر، تأكيد من الإدارة، دفع عند الوصول.`, `CENTRICO 1, en Idrissia, reúne cuatro amplios apartamentos de dos dormitorios para cinco huéspedes, entre ellos el apartamento-terraza de la quinta planta. CENTRICO 2, en Bendiban, ofrece apartamentos amueblados: sobre todo refugios de un dormitorio para tres huéspedes, y apartamentos de tamaños variados, entre ellos Centrico 17 (65 m²). En ambos casos: reserva directa, confirmación de la administración, pago a la llegada.`),
    bookQ: tri(`Comment réserver à ${b.name} en direct ?`,
      `How do I book at ${b.name} direct?`,
      `كيف أحجز في ${b.name} مباشرة؟`, `¿Cómo reservo en ${b.name} directamente?`),
    bookA: tri(
      `Choisissez vos dates sur cette page ou écrivez-nous sur WhatsApp : notre administration vérifie la disponibilité et confirme personnellement. Aucun prépaiement en ligne, paiement à l’arrivée. Arrivée 14:00–23:00, départ 08:00–12:00. Parking gratuit dans la rue, pas de parking privé au bâtiment.`,
      `Pick your dates on this page or message us on WhatsApp: our team checks availability and confirms personally. No online prepayment, payment on arrival. Check-in 14:00–23:00, check-out 08:00–12:00. Free street parking, no private parking at the building.`,
      `اختاروا تواريخكم في هذه الصفحة أو راسلونا عبر واتساب: تتحقق الإدارة من التوفر وتؤكد شخصيًا. لا دفع مسبق عبر الإنترنت، الدفع عند الوصول. الوصول 14:00–23:00 والمغادرة 08:00–12:00. موقف مجاني في الشارع، ولا موقف خاص بالمبنى.`, `Elija sus fechas en esta página o escríbanos por WhatsApp: nuestra administración verifica la disponibilidad y confirma personalmente. Sin pago anticipado en línea, pago a la llegada. Llegada 14:00–23:00, salida 08:00–12:00. Aparcamiento gratuito en la calle, sin aparcamiento privado del edificio.`),
  };
  return [
    { q: L.whereQ[lang], a: L.whereA[lang] },
    { q: L.unitsQ[lang], a: L.unitsA[lang] },
    { q: L.diffQ[lang], a: L.diffA[lang] },
    { q: L.bookQ[lang], a: L.bookA[lang] },
  ];
}
