// Client-safe i18n helpers (Phase 2b): NO dictionary import, so client
// bundles never ship the four FR/AR/EN/ES dictionaries. Copy reaches
// client components as server-passed string slices (props).
import type { Dict } from './dict';

export type Lang = 'fr' | 'ar' | 'en' | 'es';
export const LANGS: Lang[] = ['fr', 'ar', 'en', 'es'];
export const LANG_COOKIE = 'centrico-lang';
export const LANG_LABELS: Record<Lang, string> = {
  fr: 'Français', ar: 'العربية', en: 'English', es: 'Español',
};
export const LANG_SHORT: Record<Lang, string> = { fr: 'FR', ar: 'عربي', en: 'EN', es: 'ES' };

export function localePath(lang: Lang, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === 'fr') return clean;
  return clean === '/' ? `/${lang}` : `/${lang}${clean}`;
}

export function tpl(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    vars[k] != null ? String(vars[k]) : `{${k}}`,
  );
}

export function intlLocale(lang: Lang): string {
  return lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en-GB' : lang === 'es' ? 'es-ES' : 'fr-FR';
}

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
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 ||
      d.getUTCDate() !== Number(m[3])) return iso;
  return new Intl.DateTimeFormat(intlLocale(lang), {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(d);
}

// Tiny label tables (mirrors dict.specs guest/night wording exactly).
const GUEST = {
  fr: ['1 voyageur', '{n} voyageurs'], en: ['1 guest', '{n} guests'],
  ar: ['ضيف واحد', '{n} ضيوف'], es: ['1 huésped', '{n} huéspedes'],
} as const;
const NIGHT = {
  fr: ['1 nuit', '{n} nuits'], en: ['1 night', '{n} nights'],
  ar: ['ليلة واحدة', '{n} ليالٍ'], es: ['1 noche', '{n} noches'],
} as const;
export function guestsLabelLang(lang: Lang, n: number): string {
  return n === 1 ? GUEST[lang][0] : tpl(GUEST[lang][1], { n });
}
export function nightsLabelLang(lang: Lang, n: number): string {
  return n === 1 ? NIGHT[lang][0] : tpl(NIGHT[lang][1], { n });
}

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
      en: 'Comfort & Luxury in the Centre', ar: 'راحة وفخامة في قلب المدينة',
      es: 'Confort y lujo en el centro',
    },
    Idrissia: { en: 'Idrissia', ar: 'الإدريسية', es: 'Idrissia' },
    Terrasse: { en: 'Terrace', ar: 'شرفة', es: 'Terraza' },
  };
  const localized = suffixMap[suffix]?.[lang];
  return localized ? `${base} — ${localized}` : `${base} — ${suffix}`;
}

export interface BookingMessageOpts {
  propertyName?: string; unitName?: string; checkIn?: string; checkOut?: string;
  guests?: number; totalMad?: number | null; reference?: string;
}

/** WhatsApp booking message; `w` is the server-passed dict.whatsapp slice. */
export function bookingWhatsappMessage(
  lang: Lang, w: Dict['whatsapp'], opts: BookingMessageOpts,
): string {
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
