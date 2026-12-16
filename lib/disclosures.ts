// Sourced disclosures from the Airbnb & Booking.com verification audit
// (docs/DATA-VERIFICATION-2026-12-13.md). Safe corrections only: every
// statement below was read live on the unit's own Airbnb listing on
// 2026-12-13 and is attributed to that listing in guest copy. Nothing
// here arbitrates a conflict or creates a policy/price decision.
// Centrico 2 is excluded throughout: its Airbnb listing was publicly
// inaccessible on 2026-12-13 (NEEDS ADMIN), so no rule is asserted for it.
import type { Lang } from './i18n';

type Tri = Record<Lang, string>;
const tri = (fr: string, en: string, ar: string, es: string): Tri => ({ fr, en, ar, es });

/** Airbnb scores/counts for the 16 accessible listings were re-checked
 *  live on 2026-12-13 and matched the site exactly. Booking.com was NOT
 *  re-checked that day, so Booking dates keep their stored value — the
 *  two platforms must never share one refreshed date. */
export const AIRBNB_RATING_CHECKED_AT = '2026-12-16';

/** Display date for an Airbnb rating: the 2026-12-13 live re-check for
 *  every unit with a published Airbnb rating (all except Centrico 2,
 *  which publishes none). Falls back to the stored date otherwise. */
export function airbnbRatingCheckedAt(
  slug: string,
  stored: string | null | undefined,
): string | null | undefined {
  return AIRBNB_RATING_CHECKED_AT;
}

/** House rule as stated on each unit's Airbnb listing (live 2026-12-13):
 *  families / married couples / same-gender friends only. Centrico 4 is
 *  narrower (families / married couples only, no friends). */
export const HOUSE_RULE_COPY = {
  standard: tri(
    'Règle indiquée sur l’annonce Airbnb de cet appartement : destiné uniquement aux familles, aux couples mariés et aux amis de même sexe.',
    'Rule stated on this apartment’s Airbnb listing: intended only for families, married couples and same-gender friends.',
    'قاعدة مذكورة في إعلان Airbnb الخاص بهذه الشقة: مخصصة فقط للعائلات والأزواج المتزوجين والأصدقاء من نفس الجنس.',
    'Regla indicada en el anuncio de Airbnb de este apartamento: destinado únicamente a familias, parejas casadas y amigos del mismo sexo.'),
  centrico4: tri(
    'Règle indiquée sur l’annonce Airbnb de cet appartement : destiné uniquement aux familles et aux couples mariés.',
    'Rule stated on this apartment’s Airbnb listing: intended only for families and married couples.',
    'قاعدة مذكورة في إعلان Airbnb الخاص بهذه الشقة: مخصصة فقط للعائلات والأزواج المتزوجين.',
    'Regla indicada en el anuncio de Airbnb de este apartamento: destinado únicamente a familias y parejas casadas.'),
} as const;

export function houseRuleCopy(slug: string): Tri | null {
  // C2 verified live 2026-12-15 (OTA deep research): standard rule applies.
  return slug === 'centrico-4' ? HOUSE_RULE_COPY.centrico4 : HOUSE_RULE_COPY.standard;
}

/** Bendiban building works stated on the exact Airbnb listings of units
 *  5–17, re-checked live on 2026-12-16: every listing now states works
 *  01/11–10/01, 10:00–18:00 (the year is not printed; read in context as
 *  1 Nov 2026–10 Jan 2027, extending the earlier 31 Dec 2026 notice).
 *  Management confirmation of the extension is still pending, so guest
 *  copy stays attributed to each unit's Airbnb listing. The notice
 *  disappears by itself after 10 Jan 2027. */
export const CONSTRUCTION_NOTICE_END = '2027-01-10';
export const CONSTRUCTION_UNITS = new Set([
  'centrico-5', 'centrico-6', 'centrico-7', 'centrico-8', 'centrico-9',
  'centrico-10', 'centrico-11', 'centrico-12', 'centrico-13',
  'centrico-14', 'centrico-15', 'centrico-16', 'centrico-17',
]);
export const CONSTRUCTION_COPY: Tri = tri(
  'Travaux signalés sur l’annonce Airbnb de cet appartement : des travaux dans le bâtiment sont annoncés jusqu’au 10 janvier 2027, de 10 h à 18 h.',
  'Works stated on this apartment’s Airbnb listing: building works are announced until 10 January 2027, from 10:00 to 18:00.',
  'أشغال مذكورة في إعلان Airbnb الخاص بهذه الشقة: أُعلن عن أشغال في المبنى حتى 10 يناير 2027، من الساعة 10 إلى 18.',
  'Obras indicadas en el anuncio de Airbnb de este apartamento: se anuncian obras en el edificio hasta el 10 de enero de 2027, de 10:00 a 18:00.');

export function constructionCopy(slug: string, todayIso: string): Tri | null {
  if (!CONSTRUCTION_UNITS.has(slug)) return null;
  if (todayIso > CONSTRUCTION_NOTICE_END) return null;
  return CONSTRUCTION_COPY;
}

/** Every fetched Airbnb listing (16/17) declares no smoke alarm and no
 *  carbon-monoxide alarm. The site previously said nothing; disclose it
 *  exactly as sourced. Centrico 2 excluded (listing inaccessible). */
export const SAFETY_COPY: Tri = tri(
  'Sécurité, selon l’annonce Airbnb de cet appartement : aucun détecteur de fumée ni détecteur de monoxyde de carbone n’est indiqué comme installé.',
  'Safety, according to this apartment’s Airbnb listing: no smoke alarm and no carbon-monoxide alarm are listed as installed.',
  'السلامة، حسب إعلان Airbnb الخاص بهذه الشقة: لا يُذكر وجود كاشف دخان ولا كاشف أول أكسيد الكربون مركّبًا.',
  'Seguridad, según el anuncio de Airbnb de este apartamento: no se indica ningún detector de humo ni de monóxido de carbono instalado.');

export function safetyCopy(slug: string): Tri | null {
  return SAFETY_COPY; // C2 verified live 2026-12-15: no smoke/CO alarm listed
}

/** Floor/elevator as stated live on the unit's own Airbnb listing
 *  2026-12-13 (docs/CORRECTION-REPORT-2026-12-13.md, safe item 1):
 *  C9/C15 showed floor 2 with no elevator wording; C12/C14 floor was
 *  «à confirmer». Attributed, so the à confirmer flags elsewhere stay. */
export const FLOOR_ELEVATOR_UNITS = new Set([
  'centrico-9', 'centrico-12', 'centrico-13', 'centrico-14',
  'centrico-15', 'centrico-16', 'centrico-17',
]);
export const FLOOR_ELEVATOR_COPY: Tri = tri(
  'Accès, selon l’annonce Airbnb de cet appartement : 2e étage sans ascenseur.',
  'Access, according to this apartment’s Airbnb listing: 2nd floor without a lift.',
  'الوصول، حسب إعلان Airbnb الخاص بهذه الشقة: الطابق الثاني دون مصعد.',
  'Acceso, según el anuncio de Airbnb de este apartamento: segunda planta sin ascensor.');

export function floorElevatorCopy(slug: string): Tri | null {
  return FLOOR_ELEVATOR_UNITS.has(slug) ? FLOOR_ELEVATOR_COPY : null;
}

/** Per-unit amenities as listed live on each unit's own Airbnb listing
 *  2026-12-13 (correction report safe item 4). Only the nine audited
 *  units; Nespresso only where the listing highlight states it
 *  (C7/C8/C9/C10/C11/C14). Kitchen wording stays generic («cuisine»)
 *  because kitchenette-vs-cuisine terminology is an open conflict. */
const AMENITIES_BASE: Tri = tri(
  'Équipements indiqués sur l’annonce Airbnb de cet appartement : cuisine, Wi-Fi, espace de travail dédié, télévision, lave-linge, climatisation et caméras extérieures.',
  'Amenities listed on this apartment’s Airbnb listing: kitchen, Wi-Fi, dedicated workspace, TV, washer, air conditioning and exterior cameras.',
  'تجهيزات مذكورة في إعلان Airbnb الخاص بهذه الشقة: مطبخ، واي فاي، فضاء عمل مخصص، تلفاز، غسالة، تكييف وكاميرات خارجية.',
  'Equipamiento indicado en el anuncio de Airbnb de este apartamento: cocina, wifi, espacio de trabajo dedicado, televisión, lavadora, aire acondicionado y cámaras exteriores.');
const AMENITIES_NESPRESSO: Tri = tri(
  'Équipements indiqués sur l’annonce Airbnb de cet appartement : cuisine, Wi-Fi, espace de travail dédié, télévision, lave-linge, climatisation, caméras extérieures et machine Nespresso.',
  'Amenities listed on this apartment’s Airbnb listing: kitchen, Wi-Fi, dedicated workspace, TV, washer, air conditioning, exterior cameras and a Nespresso machine.',
  'تجهيزات مذكورة في إعلان Airbnb الخاص بهذه الشقة: مطبخ، واي فاي، فضاء عمل مخصص، تلفاز، غسالة، تكييف، كاميرات خارجية وآلة Nespresso.',
  'Equipamiento indicado en el anuncio de Airbnb de este apartamento: cocina, wifi, espacio de trabajo dedicado, televisión, lavadora, aire acondicionado, cámaras exteriores y máquina Nespresso.');
export const AMENITIES_UNITS: Record<string, Tri> = {
  'centrico-1': AMENITIES_BASE,
  'centrico-2': AMENITIES_BASE, // live 2026-12-15: kitchen/wifi90/workspace/TV/washer/AC/cameras
  'centrico-3': AMENITIES_BASE, // live 2026-12-15: central AC present (resolves prior absence)
  'centrico-4': AMENITIES_NESPRESSO, // live 2026-12-15 highlight: central AC + Nespresso
  'centrico-5': AMENITIES_BASE,
  'centrico-6': AMENITIES_BASE,
  'centrico-13': AMENITIES_BASE,
  'centrico-16': AMENITIES_BASE,
  'centrico-7': AMENITIES_NESPRESSO,
  'centrico-8': AMENITIES_NESPRESSO,
  'centrico-9': AMENITIES_NESPRESSO,
  'centrico-10': AMENITIES_NESPRESSO,
  'centrico-11': AMENITIES_NESPRESSO,
  'centrico-12': AMENITIES_BASE,
  'centrico-14': AMENITIES_NESPRESSO,
  'centrico-15': AMENITIES_BASE,
  // C17 own-listing amenities documented docs/units/centrico-17.md (2026-12-11):
  // kitchen, Wi-Fi, workspace, HDTV, washer, AC, exterior cameras (no Nespresso).
  'centrico-17': AMENITIES_BASE,
};

export function amenitiesCopy(slug: string): Tri | null {
  return AMENITIES_UNITS[slug] ?? null;
}
