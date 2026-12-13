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
export const AIRBNB_RATING_CHECKED_AT = '2026-12-13';

/** Display date for an Airbnb rating: the 2026-12-13 live re-check for
 *  every unit with a published Airbnb rating (all except Centrico 2,
 *  which publishes none). Falls back to the stored date otherwise. */
export function airbnbRatingCheckedAt(
  slug: string,
  stored: string | null | undefined,
): string | null | undefined {
  return slug === 'centrico-2' ? stored : AIRBNB_RATING_CHECKED_AT;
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
  if (slug === 'centrico-2') return null; // listing inaccessible — NEEDS ADMIN
  return slug === 'centrico-4' ? HOUSE_RULE_COPY.centrico4 : HOUSE_RULE_COPY.standard;
}

/** Bendiban building works stated on the Airbnb listings of units 5–17:
 *  1 Nov–31 Dec 2026, 10:00–18:00 (extended from 15 Dec). Shown only
 *  while the notice is current; it disappears by itself after 31 Dec. */
export const CONSTRUCTION_NOTICE_END = '2026-12-31';
export const CONSTRUCTION_UNITS = new Set([
  'centrico-5', 'centrico-6', 'centrico-7', 'centrico-8', 'centrico-9',
  'centrico-10', 'centrico-11', 'centrico-12', 'centrico-13',
  'centrico-14', 'centrico-15', 'centrico-16', 'centrico-17',
]);
export const CONSTRUCTION_COPY: Tri = tri(
  'Travaux signalés sur l’annonce Airbnb de cet appartement : des travaux dans le bâtiment sont annoncés jusqu’au 31 décembre 2026, de 10 h à 18 h.',
  'Works stated on this apartment’s Airbnb listing: building works are announced until 31 December 2026, from 10:00 to 18:00.',
  'أشغال مذكورة في إعلان Airbnb الخاص بهذه الشقة: أُعلن عن أشغال في المبنى حتى 31 دجنبر 2026، من الساعة 10 إلى 18.',
  'Obras indicadas en el anuncio de Airbnb de este apartamento: se anuncian obras en el edificio hasta el 31 de diciembre de 2026, de 10:00 a 18:00.');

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
  return slug === 'centrico-2' ? null : SAFETY_COPY;
}
