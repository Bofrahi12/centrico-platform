// i18n core for the public site.
// URL strategy: French is the default and stays UNPREFIXED (/, /contact,
// /appartements/centrico-15 …) so every existing FR URL keeps working exactly.
// Arabic, English and Spanish live under clean prefixes: /ar/…, /en/…, /es/… (same slugs).
// middleware.ts stamps the language onto the request (x-centrico-lang) so the
// root layout can render <html lang dir> correctly server-side, and persists
// the visitor's choice in the `centrico-lang` cookie. No auto-redirect: an
// explicit URL always wins, so FR links never bounce elsewhere.

import type { Metadata } from 'next';
import { fr, en, ar, es, type Dict } from './dict';
export { confirmationStatusKey, type ConfirmationStatusKey } from './dict';

export type Lang = 'fr' | 'ar' | 'en' | 'es';
export const LANGS: Lang[] = ['fr', 'ar', 'en', 'es'];
export const DEFAULT_LANG: Lang = 'fr';
export const LANG_COOKIE = 'centrico-lang';
export const LANG_HEADER = 'x-centrico-lang';
export const SITE_URL = 'https://centrico.ma';

export const DICTS: Record<Lang, Dict> = { fr, ar, en, es };
export function dict(lang: Lang): Dict {
  return DICTS[lang];
}
export function isLang(v: string | null | undefined): v is Lang {
  return v === 'fr' || v === 'ar' || v === 'en' || v === 'es';
}
export function dirOf(lang: Lang): 'rtl' | 'ltr' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}
export function htmlLang(lang: Lang): string {
  return lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en' : lang === 'es' ? 'es-ES' : 'fr-MA';
}
export function ogLocale(lang: Lang): string {
  return lang === 'ar' ? 'ar_MA' : lang === 'en' ? 'en_US' : lang === 'es' ? 'es_ES' : 'fr_MA';
}
/** BCP-47 tag for Intl formatting (Moroccan conventions for fr/ar). */
export function intlLocale(lang: Lang): string {
  return lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en-GB' : lang === 'es' ? 'es-ES' : 'fr-FR';
}

export const LANG_LABELS: Record<Lang, string> = {
  fr: 'Français',
  ar: 'العربية',
  en: 'English',
  es: 'Español',
};
export const LANG_SHORT: Record<Lang, string> = { fr: 'FR', ar: 'عربي', en: 'EN', es: 'ES' };

/** Prefix an unprefixed canonical path for a language. FR stays untouched. */
export function localePath(lang: Lang, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === 'fr') return clean;
  return clean === '/' ? `/${lang}` : `/${lang}${clean}`;
}

/** Strip a language prefix, returning the canonical (FR) path. */
export function stripLocale(pathname: string): { lang: Lang; path: string } {
  const m = pathname.match(/^\/(ar|en|es)(\/.*)?$/);
  if (m) return { lang: m[1] as Lang, path: m[2] || '/' };
  return { lang: 'fr', path: pathname || '/' };
}

/** Absolute URL for a canonical path in a language.
 *  Root form is `https://centrico.ma` (no trailing slash) everywhere:
 *  Next.js metadata rendering strips the slash from canonical/hreflang
 *  hrefs, so the sitemap/JSON-LD must use the same form or the FR home
 *  canonical disagrees with its sitemap loc (readiness audit
 *  2026-12-15). Internal links still use '/' via localePath. */
export function localeUrl(lang: Lang, path: string): string {
  const p = localePath(lang, path);
  return p === '/' ? SITE_URL : `${SITE_URL}${p}`;
}

/** hreflang alternates (fr/ar/en/es + x-default → FR) for a canonical path. */
export function languageAlternates(path: string): Record<string, string> {
  return {
    fr: localeUrl('fr', path),
    ar: localeUrl('ar', path),
    en: localeUrl('en', path),
    es: localeUrl('es', path),
    'x-default': localeUrl('fr', path),
  };
}

/** Fill {placeholders} in a dictionary template. */
export function tpl(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    vars[k] != null ? String(vars[k]) : `{${k}}`,
  );
}

interface PageMetaOpts {
  lang: Lang;
  /** Canonical unprefixed path, e.g. '/appartements/centrico-15'. */
  path: string;
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  image?: string | null;
  imageAlt?: string;
  keywords?: string[];
  index?: boolean;
  ogType?: 'website' | 'article';
  /** Bypass the layout title template (long unit/building titles). */
  absoluteTitle?: boolean;
}

/** Per-language metadata: canonical, hreflang alternates, OG locale. */
export function pageMetadata(o: PageMetaOpts): Metadata {
  const url = localeUrl(o.lang, o.path);
  // Senior audit lane C: absolute titles over 65 chars lose the brand
  // suffix rather than truncating the keyword-bearing part in SERPs.
  const title = o.absoluteTitle && o.title.length > 65
    ? o.title.replace(/\s*\|\s*CENTRICO$/, '')
    : o.title;
  return {
    title: o.absoluteTitle ? { absolute: title } : title,
    description: o.description,
    ...(o.keywords ? { keywords: o.keywords } : {}),
    alternates: { canonical: url, languages: languageAlternates(o.path) },
    openGraph: {
      type: o.ogType ?? 'website',
      locale: ogLocale(o.lang),
      alternateLocale: LANGS.filter((l) => l !== o.lang).map(ogLocale),
      siteName: 'Centrico Hospitality',
      title: o.ogTitle || title,
      description: o.ogDescription || o.description,
      url,
      images: o.image ? [{ url: o.image, alt: o.imageAlt || o.title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: o.ogTitle || title,
      description: o.ogDescription || o.description,
      ...(o.image ? { images: [o.image] } : {}),
    },
    ...(o.index === false ? { robots: { index: false, follow: true } } : {}),
  };
}

/* ---------------- localized formatting ---------------- */

export function formatMadLang(lang: Lang, amount: number): string {
  const n = new Intl.NumberFormat(intlLocale(lang)).format(amount);
  if (lang === 'ar') return `${n} درهم مغربي`;
  if (lang === 'en') return `${n} Moroccan Dirham (MAD)`;
  if (lang === 'es') return `${n} Dírham marroquí (MAD)`;
  return `${n.replace(/ | /g, ' ')} Dirham marocain (MAD)`;
}

export function formatDateLang(lang: Lang, iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const d = new Date(`${iso}T12:00:00Z`);
  // Strict calendar day: 2027-02-31 must not silently display as 3 Mar
  // (Date rollover) next to an empty/invalid date input.
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 ||
      d.getUTCDate() !== Number(m[3])) return iso;
  return new Intl.DateTimeFormat(intlLocale(lang), {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(d);
}

export function guestsLabelLang(lang: Lang, n: number): string {
  const t = dict(lang).specs;
  return n === 1 ? t.guestOne : tpl(t.guestMany, { n });
}
export function nightsLabelLang(lang: Lang, n: number): string {
  const t = dict(lang).specs;
  return n === 1 ? t.nightOne : tpl(t.nightMany, { n });
}

/** «environ 685 Dirham marocain (MAD) / nuit» / «about 685 Moroccan Dirham (MAD) / night» / «حوالي 685 درهم مغربي / ليلة» / «unos 685 Dírham marroquí (MAD) / noche». */
export function priceLabelLang(lang: Lang, basePriceMad: number | null): string {
  if (basePriceMad == null) return dict(lang).common.priceOnDates;
  const amount = formatMadLang(lang, basePriceMad);
  if (lang === 'ar') return `حوالي ${amount} / ليلة`;
  if (lang === 'en') return `about ${amount} / night`;
  if (lang === 'es') return `unos ${amount} / noche`;
  return `environ ${amount} / nuit`;
}

/** Rating score with the decimal separator of the language (9,1 / 9.1 / 9,1). */
/** Rating snapshot date label per language (ISO yyyy-mm-dd from DB).
 *  Units checked 2026-12-13 must not read 11/12 (senior audit lane C). */
export function ratingDateLabel(lang: Lang, iso: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return '11/12/2026';
  if (lang === 'en') {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${Number(m[3])} ${months[Number(m[2]) - 1]} ${m[1]}`;
  }
  return `${m[3]}/${m[2]}/${m[1]}`;
}
export function ratingCheckedLabel(lang: Lang, iso: string | null | undefined): string {
  const d = ratingDateLabel(lang, iso);
  return lang === 'ar' ? `تم التحقق في ${d}`
    : lang === 'en' ? `checked ${d}`
    : lang === 'es' ? `consultada el ${d}`
    : `relevé le ${d}`;
}

export function scoreLabel(lang: Lang, scoreFr: string): string {
  return lang === 'en' ? scoreFr.replace(',', '.') : scoreFr;
}

/** Rating precision: Booking 1 decimal, Airbnb 2 (4,80 not 4,8). */
export function ratingScoreLabel(lang: Lang, value: number, source: 'booking' | 'airbnb'): string {
  const fixed = value.toFixed(source === 'airbnb' ? 2 : 1);
  return lang === 'en' ? fixed : fixed.replace('.', ',');
}

/** Guest-facing unit name: strip internal «(à vérifier)», then localize. */
export function guestUnitName(lang: Lang, stored: string): string {
  return localizeUnitName(lang, stored.replace(/\s*\(à vérifier\)\s*$/i, '').trim());
}

/* ---------------- localized DB content ----------------
 * Property/unit descriptions, names and facilities are stored in French in
 * the DB (admin-editable). Known seeded strings are mapped to AR/EN here;
 * anything the admin writes later falls back to the stored text unchanged
 * (never machine-translated, never invented). */

const PROPERTY_DESCRIPTIONS: Record<string, Partial<Record<Lang, string>>> = {
  'centrico-1': {
    en: 'Aparthotel in Idrissia, Tangier: four furnished two-bedroom apartments, each for up to five guests. Direct booking, team confirmation, payment on arrival.',
    ar: 'شقق فندقية في الإدريسية بطنجة: أربع شقق مفروشة بغرفتي نوم، كل منها لما يصل إلى خمسة ضيوف. حجز مباشر، تأكيد من الإدارة، والدفع عند الوصول.',
    es: 'Apartahotel en Idrissia, Tánger: cuatro apartamentos amueblados de dos dormitorios, cada uno para hasta cinco huéspedes. Reserva directa, confirmación del equipo y pago a la llegada.',
  },
  'centrico-2': {
    en: 'Aparthotel in Bendiban, Tangier: thirteen furnished apartments, mostly one-bedroom for three guests, plus four large family two-bedrooms (some units’ assignment to be confirmed). Direct booking, team confirmation, payment on arrival.',
    ar: 'شقق فندقية في بندبان بطنجة: ثلاث عشرة شقة مفروشة، أغلبها بغرفة واحدة لثلاثة ضيوف، إضافة إلى أربع شقق عائلية كبيرة بغرفتين (انتماء بعض الوحدات قيد التأكيد). حجز مباشر، تأكيد من الإدارة، والدفع عند الوصول.',
    es: 'Apartahotel en Bendiban, Tánger: trece apartamentos amueblados, en su mayoría de un dormitorio para tres huéspedes, además de cuatro amplios apartamentos familiares de dos dormitorios (asignación de algunas unidades por confirmar). Reserva directa, confirmación del equipo y pago a la llegada.',
  },
};

export function localizePropertyDescription(lang: Lang, slug: string, stored: string): string {
  if (lang === 'fr') return stored;
  return PROPERTY_DESCRIPTIONS[slug]?.[lang] || stored;
}

const UNIT_GENERIC_DESCRIPTION: Record<Lang, string> = {
  fr: 'Appartement de luxe à Tanger — photos réelles.',
  en: 'Luxury apartment in Tangier — real photos.',
  ar: 'شقة فاخرة في طنجة — صور حقيقية.',
  es: 'Apartamento de lujo en Tánger — fotos reales.',
};

export function localizeUnitDescription(lang: Lang, cleanedStored: string): string {
  if (cleanedStored === UNIT_GENERIC_DESCRIPTION.fr) return UNIT_GENERIC_DESCRIPTION[lang];
  return cleanedStored;
}

/** «Centrico 1 — Confort & Luxe au Centre» → localized display name. */
export function localizeUnitName(lang: Lang, displayStored: string): string {
  if (lang === 'fr') return displayStored;
  const m = displayStored.match(/^Centrico\s+(\d+)\s*(?:—\s*(.+))?$/i);
  if (!m) return displayStored;
  const num = m[1];
  const suffix = (m[2] || '').trim();
  const base = lang === 'ar' ? `سنتريكو ${num}` : `Centrico ${num}`;
  if (!suffix) return base;
  const suffixMap: Record<string, Partial<Record<Lang, string>>> = {
    'Confort & Luxe au Centre': {
      en: 'Comfort & Luxury in the Centre',
      ar: 'راحة وفخامة في قلب المدينة',
      es: 'Confort y lujo en el centro',
    },
    Idrissia: { en: 'Idrissia', ar: 'الإدريسية', es: 'Idrissia' },
    Terrasse: { en: 'Terrace', ar: 'شرفة', es: 'Terraza' },
  };
  const localized = suffixMap[suffix]?.[lang];
  return localized ? `${base} — ${localized}` : `${base} — ${suffix}`;
}

const FACILITIES: Record<string, Partial<Record<Lang, string>>> = {
  'Wi-Fi haut débit': { en: 'High-speed Wi-Fi', ar: 'واي فاي عالي السرعة', es: 'Wi-Fi de alta velocidad' },
  'Cuisine équipée': { en: 'Fitted kitchen', ar: 'مطبخ مجهز', es: 'Cocina equipada' },
  Climatisation: { en: 'Air conditioning', ar: 'تكييف الهواء', es: 'Aire acondicionado' },
  'Sécurité 24h/24': { en: '24/7 security', ar: 'أمن على مدار الساعة', es: 'Seguridad 24 h' },
  'Surprises romantiques sur demande': {
    en: 'Romantic surprises on request',
    ar: 'مفاجآت رومانسية عند الطلب',
    es: 'Sorpresas románticas bajo petición',
  },
  'Terrasse (certains appartements)': {
    en: 'Terrace (selected apartments)',
    ar: 'شرفة (في بعض الشقق)',
    es: 'Terraza (en algunos apartamentos)',
  },
};

export function localizeFacility(lang: Lang, stored: string): string {
  if (lang === 'fr') return stored;
  return FACILITIES[stored]?.[lang] || stored;
}

/** City name as stored («Tanger») localized for display. */
export function localizeCity(lang: Lang, stored: string): string {
  if (/^tanger$/i.test(stored.trim())) return dict(lang).common.tangier;
  return stored;
}

/* ---------------- localized WhatsApp messages ---------------- */

export interface BookingMessageOpts {
  propertyName?: string;
  unitName?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  totalMad?: number | null;
  reference?: string;
}

/** Guest-facing WhatsApp booking message in the visitor's language.
 *  (lib/whatsapp.ts keeps the FR builder for admin/legacy use.) */
export function bookingWhatsappMessageLang(lang: Lang, opts: BookingMessageOpts): string {
  const w = dict(lang).whatsapp;
  const lines = [w.bookingIntro];
  if (opts.propertyName) lines.push(tpl(w.property, { value: opts.propertyName }));
  if (opts.unitName) lines.push(tpl(w.apartment, { value: opts.unitName }));
  if (opts.checkIn) lines.push(tpl(w.checkIn, { value: formatDateLang(lang, opts.checkIn) }));
  if (opts.checkOut) lines.push(tpl(w.checkOut, { value: formatDateLang(lang, opts.checkOut) }));
  if (opts.guests) lines.push(tpl(w.guests, { value: opts.guests }));
  if (opts.totalMad != null) {
    const amount = lang === 'ar'
      ? new Intl.NumberFormat(intlLocale(lang)).format(opts.totalMad)
      : opts.totalMad;
    lines.push(tpl(w.estimate, { value: amount }));
  }
  if (opts.reference) lines.push(tpl(w.reference, { value: opts.reference }));
  lines.push(w.bookingOutro);
  return lines.join('\n');
}
