// Keyword-to-page mapping (SEO Addendum 2026-12-12).
//
// One primary keyword per indexable page. Unit primaries are derived
// only from verified characteristics (district, capacity, bedrooms,
// confirmed terrace, documented photo/editorial character). Disputed
// specs (C2 surface, C12 bedrooms/beds, C14/C15 beds) and unconfirmed
// balconies are never used as keyword claims. No search volumes are
// asserted anywhere — none have been measured for this property.

import type { Lang } from './i18n';

type Tri = Record<Lang, string>;
const tri = (fr: string, en: string, ar: string, es: string): Tri => ({ fr, en, ar, es });

export interface PageKeyword {
  path: string;
  primary: Tri;
  secondary: Record<Lang, string[]>;
  intent: string;
}

export const PAGE_KEYWORDS: PageKeyword[] = [
  {
    path: '/',
    primary: tri(
      'appartements meublés à Tanger',
      'furnished apartments in Tangier',
      'شقق مفروشة للإقامة في طنجة',
     'apartamentos amueblados en Tánger',),
    secondary: {
      fr: ['appart hôtel Tanger', 'location courte durée Tanger', 'réservation directe Tanger'],
      en: ['aparthotel Tangier', 'short stay Tangier', 'book direct Tangier'],
      ar: ['شقق فندقية طنجة', 'إقامة قصيرة طنجة', 'حجز مباشر طنجة'],
      es: ['apartahotel Tánger', 'corta estancia Tánger', 'reserva directa Tánger'],
    },
    intent: 'Transactional — compare all 17 furnished apartments in Tangier and start a direct booking request.',
  },
  {
    path: '/proprietes/centrico-1',
    primary: tri(
      'appartement meublé Idrissia Tanger',
      'furnished apartment Idrissia Tangier',
      'شقة مفروشة الإدريسية طنجة',
     'apartamento amueblado Idrissia Tánger',),
    secondary: {
      fr: ['appartement familial Idrissia', 'deux chambres Tanger', 'appart hôtel Idrissia'],
      en: ['family apartment Idrissia', 'two-bedroom apartment Tangier', 'aparthotel Idrissia'],
      ar: ['شقة عائلية الإدريسية', 'شقة بغرفتين طنجة', 'شقق فندقية الإدريسية'],
      es: ['apartamento familiar Idrissia', 'apartamento de dos dormitorios Tánger', 'apartahotel Idrissia'],
    },
    intent: 'Local transactional — furnished two-bedroom apartments in Idrissia for up to 5 guests.',
  },
  {
    path: '/proprietes/centrico-2',
    primary: tri(
      'appartement meublé Bendiban Tanger',
      'furnished apartment Bendiban Tangier',
      'شقة مفروشة بندبان طنجة',
     'apartamento amueblado Bendiban Tánger',),
    secondary: {
      fr: ['pied-à-terre Bendiban', 'appartement une chambre Tanger', 'appart hôtel Bendiban'],
      en: ['pied-à-terre Bendiban', 'one-bedroom apartment Tangier', 'aparthotel Bendiban'],
      ar: ['شقة صغيرة بندبان', 'شقة بغرفة واحدة طنجة', 'شقق فندقية بندبان'],
      es: ['refugio Bendiban', 'apartamento de un dormitorio Tánger', 'apartahotel Bendiban'],
    },
    intent: 'Local transactional — 13 furnished apartments at the Bendiban address (some units’ assignment to be confirmed), mostly one-bedroom for 3 guests plus four large family two-bedrooms.',
  },
  {
    path: '/a-propos',
    primary: tri(
      'Centrico Hospitality Tanger',
      'Centrico Hospitality Tangier',
      'سنتريكو للضيافة طنجة',
     'Centrico Hospitality Tánger',),
    secondary: {
      fr: ['qui est Centrico', 'réservation directe paiement à l’arrivée'],
      en: ['about Centrico', 'direct booking pay on arrival'],
      ar: ['من هي سنتريكو', 'حجز مباشر الدفع عند الوصول'],
      es: ['acerca de Centrico', 'reserva directa pago a la llegada'],
    },
    intent: 'Informational / entity — who Centrico is, both addresses, booking process and payment policy.',
  },
  {
    path: '/guide-tanger',
    primary: tri(
      'guide de Tanger séjour',
      'Tangier travel guide',
      'دليل طنجة للإقامة',
     'guía de viaje de Tánger',),
    secondary: {
      fr: ['que visiter à Tanger', 'séjour appartement meublé Tanger'],
      en: ['what to visit in Tangier', 'furnished apartment stay Tangier'],
      ar: ['ماذا تزور في طنجة', 'الإقامة في شقة مفروشة طنجة'],
      es: ['qué visitar en Tánger', 'estancia en apartamento amueblado Tánger'],
    },
    intent: 'Informational — plan a Tangier stay, then choose a furnished apartment.',
  },
  {
    path: '/guide-idrissia-bendiban',
    primary: tri(
      'Idrissia ou Bendiban Tanger',
      'Idrissia or Bendiban Tangier',
      'الإدريسية أم بندبان طنجة',
     'Idrissia o Bendiban Tánger',),
    secondary: {
      fr: ['quel quartier choisir à Tanger', 'appartement Idrissia ou Bendiban'],
      en: ['which district to choose in Tangier', 'Idrissia or Bendiban apartment'],
      ar: ['أي حي تختار في طنجة', 'شقة الإدريسية أو بندبان'],
      es: ['qué barrio elegir en Tánger', 'apartamento Idrissia o Bendiban'],
    },
    intent: 'Comparison — choose between the Idrissia and Bendiban addresses by group size and stay style.',
  },
  {
    path: '/contact',
    primary: tri(
      'contacter Centrico Tanger',
      'contact Centrico Tangier',
      'الاتصال بسنتريكو طنجة',
     'contacto Centrico Tánger',),
    secondary: {
      fr: ['WhatsApp Centrico', 'adresse Centrico Tanger'],
      en: ['Centrico WhatsApp', 'Centrico Tangier address'],
      ar: ['واتساب سنتريكو', 'عنوان سنتريكو طنجة'],
      es: ['WhatsApp Centrico', 'dirección Centrico Tánger'],
    },
    intent: 'Navigational / contact — phone, WhatsApp, both addresses.',
  },

  {
    path: '/appartements-luxe-tanger',
    primary: tri(
      'appartements de luxe à Tanger',
      'luxury apartments in Tangier',
      'شقق فاخرة في طنجة',
      'apartamentos de lujo en Tánger',
    ),
    secondary: {
      fr: ['appart hôtel de luxe Tanger', 'séjour haut de gamme Tanger'],
      en: ['luxury aparthotel Tangier', 'premium stay Tangier'],
      ar: ['شقق فندقية فاخرة طنجة', 'إقامة راقية طنجة'],
      es: ['apartahotel de lujo Tánger', 'estancia premium Tánger'],
    },
    intent: 'Transactional — luxury furnished apartments in Tangier with real photos and sourced ratings.',
  },
  {
    path: '/appartements-famille-tanger',
    primary: tri(
      'appartements familiaux à Tanger',
      'family apartments in Tangier',
      'شقق عائلية في طنجة',
      'apartamentos familiares en Tánger',
    ),
    secondary: {
      fr: ['appartement familial 5 voyageurs Tanger', 'deux chambres famille Tanger'],
      en: ['family apartment 5 guests Tangier', 'two-bedroom family Tangier'],
      ar: ['شقة عائلية 5 ضيوف طنجة', 'شقة بغرفتين للعائلات طنجة'],
      es: ['apartamento familiar 5 huéspedes Tánger', 'dos dormitorios familia Tánger'],
    },
    intent: 'Transactional — two-bedroom family apartments for up to 5 guests in Tangier.',
  },
  {
    path: '/sejour-romantique-tanger',
    primary: tri(
      'séjour romantique à Tanger',
      'romantic stay in Tangier',
      'إقامة رومانسية في طنجة',
      'estancia romántica en Tánger',
    ),
    secondary: {
      fr: ['week-end romantique Tanger', 'surprise romantique appartement Tanger'],
      en: ['romantic weekend Tangier', 'romantic surprise apartment Tangier'],
      ar: ['عطلة رومانسية طنجة', 'مفاجأة رومانسية شقة طنجة'],
      es: ['fin de semana romántico Tánger', 'sorpresa romántica apartamento Tánger'],
    },
    intent: 'Transactional — romantic apartment stay in Tangier with surprises on request.',
  },
  {
    path: '/appartements-centre-tanger',
    primary: tri(
      'appartements au centre de Tanger',
      'central apartments in Tangier',
      'شقق في وسط طنجة',
      'apartamentos céntricos en Tánger',
    ),
    secondary: {
      fr: ['appartement Idrissia Bendiban Tanger', 'location courte durée centre Tanger'],
      en: ['Idrissia Bendiban apartment Tangier', 'short stay central Tangier'],
      ar: ['شقة الإدريسية بندبان طنجة', 'إقامة قصيرة وسط طنجة'],
      es: ['apartamento Idrissia Bendiban Tánger', 'corta estancia centro Tánger'],
    },
    intent: 'Transactional — furnished apartments at the Idrissia and Bendiban addresses in Tangier.',
  },
];

export interface UnitKeyword {
  slug: string;
  propertySlug: 'centrico-1' | 'centrico-2';
  primary: Tri;
  secondary: Record<Lang, string[]>;
  intent: string;
  /** Short verified differentiator used in the meta description. */
  differentiator: Tri;
  /** Verified facts still missing/disputed for this unit (honest list). */
  missingFacts: string;
}

export const UNIT_KEYWORDS: UnitKeyword[] = [
  {
    slug: 'centrico-1', propertySlug: 'centrico-1',
    primary: tri('appartement meublé 2 chambres Idrissia', 'two-bedroom furnished apartment Idrissia', 'شقة مفروشة بغرفتين الإدريسية', 'apartamento amueblado de 2 dormitorios Idrissia'),
    secondary: {
      fr: ['appartement familial Tanger 5 voyageurs', 'location courte durée Idrissia'],
      en: ['family apartment Tangier 5 guests', 'short stay Idrissia'],
      ar: ['شقة عائلية طنجة 5 ضيوف', 'إقامة قصيرة الإدريسية'],
      es: ['apartamento familiar Tánger 5 huéspedes', 'corta estancia Idrissia'],
    },
    intent: 'Transactional — spacious two-bedroom family stay in Idrissia, up to 5 guests.',
    differentiator: tri('grand deux-chambres familial', 'generous family two-bedroom', 'شقة عائلية واسعة بغرفتين', 'amplio apartamento familiar de dos dormitorios'),
    missingFacts: 'Official direct price (indicative only); floor not published in seed data.',
  },
  {
    slug: 'centrico-2', propertySlug: 'centrico-1',
    primary: tri('appartement meublé coin bureau Idrissia', 'furnished apartment with work corner Idrissia', 'شقة مفروشة بركن عمل الإدريسية', 'apartamento amueblado con rincón de trabajo Idrissia'),
    secondary: {
      fr: ['appartement travail Tanger', 'deux chambres Idrissia'],
      en: ['work-friendly apartment Tangier', 'two bedrooms Idrissia'],
      ar: ['شقة للعمل طنجة', 'غرفتا نوم الإدريسية'],
      es: ['apartamento para trabajar Tánger', 'dos dormitorios Idrissia'],
    },
    intent: 'Transactional — two-bedroom Idrissia stay with a work corner, up to 5 guests.',
    differentiator: tri('deux chambres et coin bureau', 'two bedrooms and a work corner', 'غرفتا نوم وركن للعمل', 'dos dormitorios y rincón de trabajo'),
    missingFacts: 'Surface disputed (70 vs 45 m²); no confirmed public rating; official direct price.',
  },
  {
    slug: 'centrico-3', propertySlug: 'centrico-1',
    primary: tri('appartement familial 2 chambres Idrissia', 'family two-bedroom apartment Idrissia', 'شقة عائلية بغرفتين الإدريسية', 'apartamento familiar de 2 dormitorios Idrissia'),
    secondary: {
      fr: ['appartement 5 voyageurs Tanger', 'séjour famille Idrissia'],
      en: ['apartment for 5 guests Tangier', 'family stay Idrissia'],
      ar: ['شقة لخمسة ضيوف طنجة', 'إقامة عائلية الإدريسية'],
      es: ['apartamento para 5 huéspedes Tánger', 'estancia familiar Idrissia'],
    },
    intent: 'Transactional — fourth-floor family two-bedroom in Idrissia, up to 5 guests.',
    differentiator: tri('deux-chambres familial au 4e étage', 'fourth-floor family two-bedroom', 'شقة عائلية بغرفتين في الطابق الرابع', 'apartamento familiar de dos dormitorios en la 4.ª planta'),
    missingFacts: 'Official direct price; lift/stairs detail for upper floors needs management wording.',
  },
  {
    slug: 'centrico-4', propertySlug: 'centrico-1',
    primary: tri('appartement meublé avec terrasse Idrissia', 'furnished apartment with terrace Idrissia', 'شقة مفروشة بتراس الإدريسية', 'apartamento amueblado con terraza Idrissia'),
    secondary: {
      fr: ['appartement terrasse Tanger', 'deux chambres terrasse 5 voyageurs'],
      en: ['terrace apartment Tangier', 'two bedrooms terrace 5 guests'],
      ar: ['شقة بتراس طنجة', 'غرفتا نوم وتراس 5 ضيوف'],
      es: ['apartamento con terraza Tánger', 'dos dormitorios terraza 5 huéspedes'],
    },
    intent: 'Transactional — two-bedroom with confirmed terrace in Idrissia, up to 5 guests.',
    differentiator: tri('terrasse confirmée au 5e étage', 'confirmed fifth-floor terrace', 'تراس مؤكد في الطابق الخامس', 'terraza confirmada en la 5.ª planta'),
    missingFacts: 'Official direct price (indicative only).',
  },
  {
    slug: 'centrico-5', propertySlug: 'centrico-2',
    primary: tri('appartement meublé lumineux Bendiban', 'bright furnished apartment Bendiban', 'شقة مفروشة مشرقة بندبان', 'apartamento amueblado luminoso Bendiban'),
    secondary: {
      fr: ['pied-à-terre Bendiban 3 voyageurs', 'appartement patio jaune Tanger'],
      en: ['Bendiban pied-à-terre 3 guests', 'yellow patio apartment Tangier'],
      ar: ['شقة صغيرة بندبان 3 ضيوف', 'شقة الفناء الأصفر طنجة'],
      es: ['refugio Bendiban 3 huéspedes', 'apartamento patio amarillo Tánger'],
    },
    intent: 'Transactional — bright one-bedroom pied-à-terre in Bendiban, up to 3 guests.',
    differentiator: tri('pied-à-terre lumineux au patio jaune', 'bright pied-à-terre with yellow patio', 'شقة صغيرة مشرقة بفناء أصفر', 'refugio luminoso con patio amarillo'),
    missingFacts: 'No bathroom photo; official direct price.',
  },
  {
    slug: 'centrico-6', propertySlug: 'centrico-2',
    primary: tri('appartement meublé 2 chambres 5 voyageurs Tanger', 'two-bedroom furnished apartment 5 guests Tangier', 'شقة مفروشة بغرفتين 5 ضيوف طنجة', 'apartamento amueblado de 2 dormitorios 5 huéspedes Tánger'),
    secondary: {
      fr: ['appartement familial Tanger centre', 'deux chambres court séjour Tanger'], en: ['family apartment central Tangier', 'two-bedroom short stay Tangier'], ar: ['شقة عائلية وسط طنجة', 'إقامة قصيرة بغرفتين طنجة'], es: ['apartamento familiar centro Tánger', 'corta estancia de dos dormitorios Tánger'],
    },
    intent: 'Transactional — two-bedroom stay for up to 5 guests in Tangier (building assignment provisional, not claimed).',
    differentiator: tri('deux chambres familiales', 'family two-bedroom', 'شقة عائلية بغرفتين', 'apartamento familiar de dos dormitorios'),
    missingFacts: 'Building assignment provisional (Bendiban to be confirmed); surface unknown; balcony mirror-only mention; official direct price.',
  },
  {
    slug: 'centrico-7', propertySlug: 'centrico-2',
    primary: tri('appartement meublé cuisine rouge Tanger', 'furnished apartment red kitchen Tangier', 'شقة مفروشة بمطبخ أحمر طنجة', 'apartamento amueblado cocina roja Tánger'),
    secondary: {
      fr: ['pied-à-terre Tanger 3 voyageurs', 'appartement une chambre centre Tanger'], en: ['Tangier pied-à-terre 3 guests', 'one-bedroom apartment central Tangier'], ar: ['شقة صغيرة طنجة 3 ضيوف', 'شقة بغرفة واحدة وسط طنجة'], es: ['refugio Tánger 3 huéspedes', 'apartamento de un dormitorio centro Tánger'],
    },
    intent: 'Transactional — one-bedroom pied-à-terre for up to 3 guests (building assignment provisional, not claimed).',
    differentiator: tri('pied-à-terre à la cuisine rouge', 'pied-à-terre with red kitchen', 'شقة صغيرة بمطبخ أحمر', 'refugio de cocina roja'),
    missingFacts: 'Building assignment provisional (Bendiban historical title only); surface unknown; no Booking hotel_id (NONE); official direct price.',
  },
  {
    slug: 'centrico-8', propertySlug: 'centrico-2',
    primary: tri('appartement meublé balcon jardin Tanger', 'furnished apartment garden balcony Tangier', 'شقة مفروشة ببالكون على الحديقة طنجة', 'apartamento amueblado balcón al jardín Tánger'),
    secondary: {
      fr: ['pied-à-terre balcon Tanger', 'appartement 3 voyageurs centre Tanger'], en: ['balcony pied-à-terre Tangier', 'apartment for 3 guests central Tangier'], ar: ['شقة صغيرة ببالكون طنجة', 'شقة لثلاثة ضيوف وسط طنجة'], es: ['refugio con balcón Tánger', 'apartamento para 3 huéspedes centro Tánger'],
    },
    intent: 'Transactional — one-bedroom stay for up to 3 guests with garden-facing balcony photo (building provisional).',
    differentiator: tri('séjour ouvert et balcon jardin', 'open living room and garden balcony', 'صالون مفتوح وبالكون على الحديقة', 'salón abierto y balcón al jardín'),
    missingFacts: 'Building assignment provisional (Bendiban to be confirmed); surface unknown; balcony status to confirm; official direct price.',
  },
  {
    slug: 'centrico-9', propertySlug: 'centrico-2',
    primary: tri('appartement meublé 1 chambre Bendiban', 'one-bedroom furnished apartment Bendiban', 'شقة مفروشة بغرفة واحدة بندبان', 'apartamento amueblado de 1 dormitorio Bendiban'),
    secondary: {
      fr: ['pied-à-terre Tanger 3 voyageurs', 'court séjour Bendiban'],
      en: ['Tangier pied-à-terre 3 guests', 'short stay Bendiban'],
      ar: ['شقة صغيرة طنجة 3 ضيوف', 'إقامة قصيرة بندبان'],
      es: ['refugio Tánger 3 huéspedes', 'corta estancia Bendiban'],
    },
    intent: 'Transactional — one-bedroom Bendiban pied-à-terre, up to 3 guests.',
    differentiator: tri('pied-à-terre d’une chambre', 'one-bedroom pied-à-terre', 'شقة صغيرة بغرفة واحدة', 'refugio de un dormitorio'),
    missingFacts: 'Surface unknown; official direct price.',
  },
  {
    slug: 'centrico-10', propertySlug: 'centrico-2',
    primary: tri('grand appartement meublé 5 voyageurs Tanger', 'large furnished apartment 5 guests Tangier', 'شقة مفروشة كبيرة 5 ضيوف طنجة', 'gran apartamento amueblado 5 huéspedes Tánger'),
    secondary: {
      fr: ['deux chambres famille Tanger', 'appartement séjour généreux Tanger'], en: ['two bedrooms family Tangier', 'apartment generous living room Tangier'], ar: ['غرفتا نوم عائلة طنجة', 'شقة بصالون واسع طنجة'], es: ['dos dormitorios familia Tánger', 'apartamento salón generoso Tánger'],
    },
    intent: 'Transactional — two-bedroom family stay for up to 5 guests (building assignment provisional, not claimed).',
    differentiator: tri('grand séjour, deux chambres', 'large living room, two bedrooms', 'صالون كبير وغرفتا نوم', 'salón amplio, dos dormitorios'),
    missingFacts: 'Building assignment provisional (Bendiban to be confirmed); surface unknown; balcony status to confirm; official direct price.',
  },
  {
    slug: 'centrico-11', propertySlug: 'centrico-2',
    primary: tri('appartement meublé séjour chaleureux Tanger', 'furnished apartment warm living room Tangier', 'شقة مفروشة بصالون دافئ طنجة', 'apartamento amueblado salón cálido Tánger'),
    secondary: {
      fr: ['pied-à-terre une chambre Tanger', 'court séjour 3 voyageurs Tanger'], en: ['one-bedroom pied-à-terre Tangier', 'short stay 3 guests Tangier'], ar: ['شقة صغيرة بغرفة واحدة طنجة', 'إقامة قصيرة 3 ضيوف طنجة'], es: ['refugio de un dormitorio Tánger', 'corta estancia 3 huéspedes Tánger'],
    },
    intent: 'Transactional — one-bedroom stay for up to 3 guests (building assignment provisional, not claimed).',
    differentiator: tri('séjour aux tons chauds', 'warm-toned living room', 'صالون بألوان دافئة', 'salón de tonos cálidos'),
    missingFacts: 'Building assignment provisional (external Florencia snippets only); surface unknown; balcony status to confirm; official direct price.',
  },
  {
    slug: 'centrico-12', propertySlug: 'centrico-2',
    primary: tri('appartement meublé Bendiban 3 voyageurs', 'furnished apartment Bendiban 3 guests', 'شقة مفروشة بندبان 3 ضيوف', 'apartamento amueblado Bendiban 3 huéspedes'),
    secondary: {
      fr: ['court séjour Bendiban Tanger', 'appartement couple Tanger'],
      en: ['short stay Bendiban Tangier', 'couple apartment Tangier'],
      ar: ['إقامة قصيرة بندبان طنجة', 'شقة للأزواج طنجة'],
      es: ['corta estancia Bendiban Tánger', 'apartamento para parejas Tánger'],
    },
    intent: 'Transactional — Bendiban stay for up to 3 guests (bedrooms/beds disputed, not claimed).',
    differentiator: tri('séjour avec terrasse photographiée', 'stay with photographed terrace', 'إقامة بتراس مصوّر', 'estancia con terraza fotografiada'),
    missingFacts: 'Bedrooms/beds disputed between listings; official direct price.',
  },
  {
    slug: 'centrico-13', propertySlug: 'centrico-2',
    primary: tri('appartement meublé 2 chambres Bendiban', 'two-bedroom furnished apartment Bendiban', 'شقة مفروشة بغرفتين بندبان', 'apartamento amueblado de 2 dormitorios Bendiban'),
    secondary: {
      fr: ['appartement familial Bendiban 5 voyageurs', 'deux chambres lits jumeaux Tanger'], en: ['family apartment Bendiban 5 guests', 'two bedrooms twin beds Tangier'], ar: ['شقة عائلية بندبان 5 ضيوف', 'غرفتا نوم بسريرين منفصلين طنجة'], es: ['apartamento familiar Bendiban 5 huéspedes', 'dos dormitorios camas gemelas Tánger'],
    },
    intent: 'Transactional — two-bedroom Bendiban family stay for up to 5 guests (Bendiban confirmed on Airbnb).',
    differentiator: tri('deux chambres familiales, lits jumeaux', 'family two-bedroom, twin beds', 'شقة عائلية بغرفتين بسريرين منفصلين', 'apartamento familiar de dos dormitorios, camas gemelas'),
    missingFacts: 'Surface unknown; balcony status to confirm; official direct price.',
  },
  {
    slug: 'centrico-14', propertySlug: 'centrico-2',
    primary: tri('appartement meublé séjour d’angle Bendiban', 'furnished corner apartment Bendiban', 'شقة مفروشة بصالون زاوية بندبان', 'apartamento amueblado esquinero Bendiban'),
    secondary: {
      fr: ['pied-à-terre Bendiban Tanger', 'appartement 3 voyageurs Tanger'],
      en: ['Bendiban pied-à-terre Tangier', 'apartment for 3 guests Tangier'],
      ar: ['شقة صغيرة بندبان طنجة', 'شقة لثلاثة ضيوف طنجة'],
      es: ['refugio Bendiban Tánger', 'apartamento para 3 huéspedes Tánger'],
    },
    intent: 'Transactional — one-bedroom Bendiban stay with corner living room, up to 3 guests.',
    differentiator: tri('séjour d’angle lumineux', 'bright corner living room', 'صالون زاوية مشرق', 'salón esquinero luminoso'),
    missingFacts: 'Beds disputed; official direct price.',
  },
  {
    slug: 'centrico-15', propertySlug: 'centrico-2',
    primary: tri('appartement compact meublé Bendiban', 'compact furnished apartment Bendiban', 'شقة مفروشة مدمجة بندبان', 'apartamento compacto amueblado Bendiban'),
    secondary: {
      fr: ['studio meublé Tanger court séjour', 'pied-à-terre 40 m² Bendiban'],
      en: ['furnished studio Tangier short stay', '40 m² pied-à-terre Bendiban'],
      ar: ['استوديو مفروش طنجة إقامة قصيرة', 'شقة صغيرة 40 مترًا بندبان'],
      es: ['estudio amueblado Tánger corta estancia', 'refugio de 40 m² Bendiban'],
    },
    intent: 'Transactional — compact 40 m² Bendiban stay, up to 3 guests.',
    differentiator: tri('format compact de 40 m²', 'compact 40 m² format', 'صيغة مدمجة بمساحة 40 مترًا مربعًا', 'formato compacto de 40 m²'),
    missingFacts: 'Beds disputed; checkout-time listing conflict; official direct price.',
  },
  {
    slug: 'centrico-16', propertySlug: 'centrico-2',
    primary: tri('appartement meublé baies vitrées Bendiban', 'furnished apartment picture windows Bendiban', 'شقة مفروشة بنوافذ واسعة بندبان', 'apartamento amueblado ventanales Bendiban'),
    secondary: {
      fr: ['appartement lumineux Tanger', 'pied-à-terre Bendiban 3 voyageurs'],
      en: ['bright apartment Tangier', 'Bendiban pied-à-terre 3 guests'],
      ar: ['شقة مشرقة طنجة', 'شقة صغيرة بندبان 3 ضيوف'],
      es: ['apartamento luminoso Tánger', 'refugio Bendiban 3 huéspedes'],
    },
    intent: 'Transactional — light-filled one-bedroom Bendiban stay, up to 3 guests.',
    differentiator: tri('baies vitrées face au vert', 'picture windows facing the green', 'نوافذ واسعة تطل على الخضرة', 'ventanales frente al verde'),
    missingFacts: 'Surface unknown; air-conditioning confirmation; official direct price.',
  },
  {
    slug: 'centrico-17', propertySlug: 'centrico-2',
    primary: tri('grand appartement familial Bendiban', 'large family apartment Bendiban', 'شقة عائلية كبيرة بندبان', 'gran apartamento familiar Bendiban'),
    secondary: {
      fr: ['deux chambres Bendiban 5 voyageurs', 'appartement familial Tanger'],
      en: ['two bedrooms Bendiban 5 guests', 'family apartment Tangier'],
      ar: ['غرفتا نوم بندبان 5 ضيوف', 'شقة عائلية طنجة'],
      es: ['dos dormitorios Bendiban 5 huéspedes', 'apartamento familiar Tánger'],
    },
    intent: 'Transactional — large 65 m² two-bedroom family stay in Bendiban, up to 5 guests.',
    differentiator: tri('grand deux-chambres familial de 65 m²', 'large 65 m² family two-bedroom', 'شقة عائلية كبيرة بغرفتين بمساحة 65 مترًا مربعًا', 'gran apartamento familiar de dos dormitorios y 65 m²'),
    missingFacts: 'Official direct price.',
  },
];

export function unitKeyword(slug: string): UnitKeyword | undefined {
  return UNIT_KEYWORDS.find((u) => u.slug === slug);
}

export function pageKeyword(path: string): PageKeyword | undefined {
  return PAGE_KEYWORDS.find((p) => p.path === path);
}
