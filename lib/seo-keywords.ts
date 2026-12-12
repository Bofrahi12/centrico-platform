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
const tri = (fr: string, en: string, ar: string): Tri => ({ fr, en, ar });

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
    ),
    secondary: {
      fr: ['appart hôtel Tanger', 'location courte durée Tanger', 'réservation directe Tanger'],
      en: ['aparthotel Tangier', 'short stay Tangier', 'book direct Tangier'],
      ar: ['شقق فندقية طنجة', 'إقامة قصيرة طنجة', 'حجز مباشر طنجة'],
    },
    intent: 'Transactional — compare all 11 furnished apartments in Tangier and start a direct booking request.',
  },
  {
    path: '/proprietes/centrico-1',
    primary: tri(
      'appartement meublé Idrissia Tanger',
      'furnished apartment Idrissia Tangier',
      'شقة مفروشة الإدريسية طنجة',
    ),
    secondary: {
      fr: ['appartement familial Idrissia', 'deux chambres Tanger', 'appart hôtel Idrissia'],
      en: ['family apartment Idrissia', 'two-bedroom apartment Tangier', 'aparthotel Idrissia'],
      ar: ['شقة عائلية الإدريسية', 'شقة بغرفتين طنجة', 'شقق فندقية الإدريسية'],
    },
    intent: 'Local transactional — furnished two-bedroom apartments in Idrissia for up to 5 guests.',
  },
  {
    path: '/proprietes/centrico-2',
    primary: tri(
      'appartement meublé Bendiban Tanger',
      'furnished apartment Bendiban Tangier',
      'شقة مفروشة بندبان طنجة',
    ),
    secondary: {
      fr: ['pied-à-terre Bendiban', 'appartement une chambre Tanger', 'appart hôtel Bendiban'],
      en: ['pied-à-terre Bendiban', 'one-bedroom apartment Tangier', 'aparthotel Bendiban'],
      ar: ['شقة صغيرة بندبان', 'شقة بغرفة واحدة طنجة', 'شقق فندقية بندبان'],
    },
    intent: 'Local transactional — furnished apartments in Bendiban, mostly one-bedroom for 3 guests plus one large family unit.',
  },
  {
    path: '/a-propos',
    primary: tri(
      'Centrico Hospitality Tanger',
      'Centrico Hospitality Tangier',
      'سنتريكو للضيافة طنجة',
    ),
    secondary: {
      fr: ['qui est Centrico', 'réservation directe paiement à l’arrivée'],
      en: ['about Centrico', 'direct booking pay on arrival'],
      ar: ['من هي سنتريكو', 'حجز مباشر الدفع عند الوصول'],
    },
    intent: 'Informational / entity — who Centrico is, both addresses, booking process and payment policy.',
  },
  {
    path: '/guide-tanger',
    primary: tri(
      'guide de Tanger séjour',
      'Tangier travel guide',
      'دليل طنجة للإقامة',
    ),
    secondary: {
      fr: ['que visiter à Tanger', 'séjour appartement meublé Tanger'],
      en: ['what to visit in Tangier', 'furnished apartment stay Tangier'],
      ar: ['ماذا تزور في طنجة', 'الإقامة في شقة مفروشة طنجة'],
    },
    intent: 'Informational — plan a Tangier stay, then choose a furnished apartment.',
  },
  {
    path: '/guide-idrissia-bendiban',
    primary: tri(
      'Idrissia ou Bendiban Tanger',
      'Idrissia or Bendiban Tangier',
      'الإدريسية أم بندبان طنجة',
    ),
    secondary: {
      fr: ['quel quartier choisir à Tanger', 'appartement Idrissia ou Bendiban'],
      en: ['which district to choose in Tangier', 'Idrissia or Bendiban apartment'],
      ar: ['أي حي تختار في طنجة', 'شقة الإدريسية أو بندبان'],
    },
    intent: 'Comparison — choose between the Idrissia and Bendiban addresses by group size and stay style.',
  },
  {
    path: '/contact',
    primary: tri(
      'contacter Centrico Tanger',
      'contact Centrico Tangier',
      'الاتصال بسنتريكو طنجة',
    ),
    secondary: {
      fr: ['WhatsApp Centrico', 'adresse Centrico Tanger'],
      en: ['Centrico WhatsApp', 'Centrico Tangier address'],
      ar: ['واتساب سنتريكو', 'عنوان سنتريكو طنجة'],
    },
    intent: 'Navigational / contact — phone, WhatsApp, both addresses.',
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
    primary: tri('appartement meublé 2 chambres Idrissia', 'two-bedroom furnished apartment Idrissia', 'شقة مفروشة بغرفتين الإدريسية'),
    secondary: {
      fr: ['appartement familial Tanger 5 voyageurs', 'location courte durée Idrissia'],
      en: ['family apartment Tangier 5 guests', 'short stay Idrissia'],
      ar: ['شقة عائلية طنجة 5 ضيوف', 'إقامة قصيرة الإدريسية'],
    },
    intent: 'Transactional — spacious two-bedroom family stay in Idrissia, up to 5 guests.',
    differentiator: tri('grand deux-chambres familial', 'generous family two-bedroom', 'شقة عائلية واسعة بغرفتين'),
    missingFacts: 'Official direct price (indicative only); floor not published in seed data.',
  },
  {
    slug: 'centrico-2', propertySlug: 'centrico-1',
    primary: tri('appartement meublé coin bureau Idrissia', 'furnished apartment with work corner Idrissia', 'شقة مفروشة بركن عمل الإدريسية'),
    secondary: {
      fr: ['appartement travail Tanger', 'deux chambres Idrissia'],
      en: ['work-friendly apartment Tangier', 'two bedrooms Idrissia'],
      ar: ['شقة للعمل طنجة', 'غرفتا نوم الإدريسية'],
    },
    intent: 'Transactional — two-bedroom Idrissia stay with a work corner, up to 5 guests.',
    differentiator: tri('deux chambres et coin bureau', 'two bedrooms and a work corner', 'غرفتا نوم وركن للعمل'),
    missingFacts: 'Surface disputed (70 vs 45 m²); no confirmed public rating; official direct price.',
  },
  {
    slug: 'centrico-3', propertySlug: 'centrico-1',
    primary: tri('appartement familial 2 chambres Idrissia', 'family two-bedroom apartment Idrissia', 'شقة عائلية بغرفتين الإدريسية'),
    secondary: {
      fr: ['appartement 5 voyageurs Tanger', 'séjour famille Idrissia'],
      en: ['apartment for 5 guests Tangier', 'family stay Idrissia'],
      ar: ['شقة لخمسة ضيوف طنجة', 'إقامة عائلية الإدريسية'],
    },
    intent: 'Transactional — fourth-floor family two-bedroom in Idrissia, up to 5 guests.',
    differentiator: tri('deux-chambres familial au 4e étage', 'fourth-floor family two-bedroom', 'شقة عائلية بغرفتين في الطابق الرابع'),
    missingFacts: 'Official direct price; lift/stairs detail for upper floors needs management wording.',
  },
  {
    slug: 'centrico-4', propertySlug: 'centrico-1',
    primary: tri('appartement meublé avec terrasse Idrissia', 'furnished apartment with terrace Idrissia', 'شقة مفروشة بتراس الإدريسية'),
    secondary: {
      fr: ['appartement terrasse Tanger', 'deux chambres terrasse 5 voyageurs'],
      en: ['terrace apartment Tangier', 'two bedrooms terrace 5 guests'],
      ar: ['شقة بتراس طنجة', 'غرفتا نوم وتراس 5 ضيوف'],
    },
    intent: 'Transactional — two-bedroom with confirmed terrace in Idrissia, up to 5 guests.',
    differentiator: tri('terrasse confirmée au 5e étage', 'confirmed fifth-floor terrace', 'تراس مؤكد في الطابق الخامس'),
    missingFacts: 'Official direct price (indicative only).',
  },
  {
    slug: 'centrico-5', propertySlug: 'centrico-2',
    primary: tri('appartement meublé lumineux Bendiban', 'bright furnished apartment Bendiban', 'شقة مفروشة مشرقة بندبان'),
    secondary: {
      fr: ['pied-à-terre Bendiban 3 voyageurs', 'appartement patio jaune Tanger'],
      en: ['Bendiban pied-à-terre 3 guests', 'yellow patio apartment Tangier'],
      ar: ['شقة صغيرة بندبان 3 ضيوف', 'شقة الفناء الأصفر طنجة'],
    },
    intent: 'Transactional — bright one-bedroom pied-à-terre in Bendiban, up to 3 guests.',
    differentiator: tri('pied-à-terre lumineux au patio jaune', 'bright pied-à-terre with yellow patio', 'شقة صغيرة مشرقة بفناء أصفر'),
    missingFacts: 'No bathroom photo; official direct price.',
  },
  {
    slug: 'centrico-9', propertySlug: 'centrico-2',
    primary: tri('appartement meublé 1 chambre Bendiban', 'one-bedroom furnished apartment Bendiban', 'شقة مفروشة بغرفة واحدة بندبان'),
    secondary: {
      fr: ['pied-à-terre Tanger 3 voyageurs', 'court séjour Bendiban'],
      en: ['Tangier pied-à-terre 3 guests', 'short stay Bendiban'],
      ar: ['شقة صغيرة طنجة 3 ضيوف', 'إقامة قصيرة بندبان'],
    },
    intent: 'Transactional — one-bedroom Bendiban pied-à-terre, up to 3 guests.',
    differentiator: tri('pied-à-terre d’une chambre', 'one-bedroom pied-à-terre', 'شقة صغيرة بغرفة واحدة'),
    missingFacts: 'Surface unknown; official direct price.',
  },
  {
    slug: 'centrico-12', propertySlug: 'centrico-2',
    primary: tri('appartement meublé Bendiban 3 voyageurs', 'furnished apartment Bendiban 3 guests', 'شقة مفروشة بندبان 3 ضيوف'),
    secondary: {
      fr: ['court séjour Bendiban Tanger', 'appartement couple Tanger'],
      en: ['short stay Bendiban Tangier', 'couple apartment Tangier'],
      ar: ['إقامة قصيرة بندبان طنجة', 'شقة للأزواج طنجة'],
    },
    intent: 'Transactional — Bendiban stay for up to 3 guests (bedrooms/beds disputed, not claimed).',
    differentiator: tri('séjour pour trois voyageurs', 'stay for three guests', 'إقامة لثلاثة ضيوف'),
    missingFacts: 'Bedrooms/beds disputed between listings; official direct price.',
  },
  {
    slug: 'centrico-14', propertySlug: 'centrico-2',
    primary: tri('appartement meublé séjour d’angle Bendiban', 'furnished corner apartment Bendiban', 'شقة مفروشة بصالون زاوية بندبان'),
    secondary: {
      fr: ['pied-à-terre Bendiban Tanger', 'appartement 3 voyageurs Tanger'],
      en: ['Bendiban pied-à-terre Tangier', 'apartment for 3 guests Tangier'],
      ar: ['شقة صغيرة بندبان طنجة', 'شقة لثلاثة ضيوف طنجة'],
    },
    intent: 'Transactional — one-bedroom Bendiban stay with corner living room, up to 3 guests.',
    differentiator: tri('séjour d’angle lumineux', 'bright corner living room', 'صالون زاوية مشرق'),
    missingFacts: 'Beds disputed; official direct price.',
  },
  {
    slug: 'centrico-15', propertySlug: 'centrico-2',
    primary: tri('appartement compact meublé Bendiban', 'compact furnished apartment Bendiban', 'شقة مفروشة مدمجة بندبان'),
    secondary: {
      fr: ['studio meublé Tanger court séjour', 'pied-à-terre 40 m² Bendiban'],
      en: ['furnished studio Tangier short stay', '40 m² pied-à-terre Bendiban'],
      ar: ['استوديو مفروش طنجة إقامة قصيرة', 'شقة صغيرة 40 مترًا بندبان'],
    },
    intent: 'Transactional — compact 40 m² Bendiban stay, up to 3 guests.',
    differentiator: tri('format compact de 40 m²', 'compact 40 m² format', 'صيغة مدمجة بمساحة 40 مترًا مربعًا'),
    missingFacts: 'Beds disputed; checkout-time listing conflict; official direct price.',
  },
  {
    slug: 'centrico-16', propertySlug: 'centrico-2',
    primary: tri('appartement meublé baies vitrées Bendiban', 'furnished apartment picture windows Bendiban', 'شقة مفروشة بنوافذ واسعة بندبان'),
    secondary: {
      fr: ['appartement lumineux Tanger', 'pied-à-terre Bendiban 3 voyageurs'],
      en: ['bright apartment Tangier', 'Bendiban pied-à-terre 3 guests'],
      ar: ['شقة مشرقة طنجة', 'شقة صغيرة بندبان 3 ضيوف'],
    },
    intent: 'Transactional — light-filled one-bedroom Bendiban stay, up to 3 guests.',
    differentiator: tri('baies vitrées face au vert', 'picture windows facing the green', 'نوافذ واسعة تطل على الخضرة'),
    missingFacts: 'Surface unknown; air-conditioning confirmation; official direct price.',
  },
  {
    slug: 'centrico-17', propertySlug: 'centrico-2',
    primary: tri('grand appartement familial Bendiban', 'large family apartment Bendiban', 'شقة عائلية كبيرة بندبان'),
    secondary: {
      fr: ['deux chambres Bendiban 5 voyageurs', 'appartement familial Tanger'],
      en: ['two bedrooms Bendiban 5 guests', 'family apartment Tangier'],
      ar: ['غرفتا نوم بندبان 5 ضيوف', 'شقة عائلية طنجة'],
    },
    intent: 'Transactional — large 65 m² two-bedroom family stay in Bendiban, up to 5 guests.',
    differentiator: tri('grand deux-chambres familial de 65 m²', 'large 65 m² family two-bedroom', 'شقة عائلية كبيرة بغرفتين بمساحة 65 مترًا مربعًا'),
    missingFacts: 'Official direct price.',
  },
];

export function unitKeyword(slug: string): UnitKeyword | undefined {
  return UNIT_KEYWORDS.find((u) => u.slug === slug);
}

export function pageKeyword(path: string): PageKeyword | undefined {
  return PAGE_KEYWORDS.find((p) => p.path === path);
}
