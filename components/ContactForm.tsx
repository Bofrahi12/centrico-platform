'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { trackFirstPartyEvent } from './format';
import { WhatsAppIcon } from './Chrome';
import { formatDateLang, tpl, type Lang } from '@/lib/i18n/client';
import type { Dict } from '@/lib/i18n/dict';
import { luxClient as lux } from '@/lib/editorial-client';

/** Vision 3.0 local strings (dict untouched by this lane). */
const V3 = {
  fr: {
    occasionChipsLabel: 'Votre occasion',
    preselected: 'Votre surprise est présélectionnée — dites-nous la date et nous nous occupons du reste.',
    pastDate: 'La date souhaitée est déjà passée : choisissez une date à venir.',
  },
  en: {
    occasionChipsLabel: 'Your occasion',
    preselected: 'Your surprise is pre-selected — tell us the date and we will take care of the rest.',
    pastDate: 'The preferred date has already passed: please choose an upcoming date.',
  },
  ar: {
    occasionChipsLabel: 'مناسبتكم',
    preselected: 'تم اختيار مفاجأتكم مسبقاً — أخبرونا بالتاريخ ونتكفل بالباقي.',
    pastDate: 'التاريخ المفضل قد مضى: يرجى اختيار تاريخ قادم.',
  },
  es: {
    occasionChipsLabel: 'Su ocasión',
    preselected: 'Su sorpresa está preseleccionada — díganos la fecha y nos ocupamos del resto.',
    pastDate: 'La fecha deseada ya ha pasado: elija una fecha futura.',
  },
} as const;

/** Stable occasion slugs accepted in ?occasion=… (order = surprisesChips). */
export const OCCASION_SLUGS = ['anniversaire', 'romantique', 'sur-mesure'] as const;

const OCCASION_ALIASES: Record<string, number> = {
  anniversaire: 0, birthday: 0, cumpleanos: 0, cumpleaños: 0,
  romantique: 1, romantic: 1, 'occasion-romantique': 1, 'romantic-occasion': 1, romantica: 1, 'ocasion-romantica': 1,
  'sur-mesure': 2, 'tailor-made': 2, custom: 2, bespoke: 2, 'a-medida': 2,
};

const SUBJECT_ALIASES: Record<string, number> = {
  reservation: 0, booking: 0, reserva: 0,
  surprises: 1, surprise: 1, sorpresa: 1, sorpresas: 1, 'surprise-romantique': 1, 'romantic-surprise': 1,
  appartement: 2, apartment: 2, question: 2, apartamento: 2, pregunta: 2,
  modification: 3, annulation: 3, change: 3, cancellation: 3, modificacion: 3, cancelacion: 3,
  autre: 4, other: 4, otra: 4, otro: 4,
};

/** Today in Africa/Casablanca as YYYY-MM-DD (matches booking "today"). */
function todayIso(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca' }).format(new Date());
  } catch {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
}

function isValidFutureDate(value: string, today: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return false;
  return value >= today;
}

/** Contact form that composes a WhatsApp message (no dead form, no fake send).
 *
 *  Vision 3.0 preselection: the surprises CTA / occasion chips link to
 *  /contact?subject=surprises&occasion=anniversaire|romantique|sur-mesure
 *  #contact-form (unit=<slug> and date=YYYY-MM-DD also accepted). On the
 *  contact page itself, chip clicks are intercepted so the form updates
 *  in place, scrolls into view and takes focus — no reload, and the href
 *  still works without JS. */
export default function ContactForm({
  strings, whatsappNumber, lang = 'fr', units = [],
}: {
  strings: { contact: Dict['contact']; whatsapp: Dict['whatsapp']; surprisesChips: Dict['home']['surprisesChips'] };
  whatsappNumber: string;
  lang?: Lang;
  units?: { slug: string; name: string; propertyName: string }[];
}) {
  const t = { contact: strings.contact, whatsapp: strings.whatsapp, home: { surprisesChips: strings.surprisesChips } };
  const v3 = V3[lang];
  const today = useMemo(todayIso, []);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState(t.contact.subjects[0]);
  const [unit, setUnit] = useState('');
  const [occasion, setOccasion] = useState('');
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [preselected, setPreselected] = useState(false);

  // Apply ?subject=&occasion=&unit=&date= once on mount (validated —
  // unknown values are ignored, past/invalid dates dropped).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let applied = false;
    const subjectParam = params.get('subject')?.toLowerCase();
    if (subjectParam) {
      const idx = SUBJECT_ALIASES[subjectParam];
      const exact = t.contact.subjects.find((s) => s.toLowerCase() === subjectParam);
      if (idx !== undefined && t.contact.subjects[idx]) { setSubject(t.contact.subjects[idx]); applied = true; }
      else if (exact) { setSubject(exact); applied = true; }
    }
    const occasionParam = params.get('occasion')?.toLowerCase();
    if (occasionParam) {
      const idx = OCCASION_ALIASES[occasionParam];
      const exact = t.home.surprisesChips.find((c) => c.toLowerCase() === occasionParam);
      if (idx !== undefined && t.home.surprisesChips[idx]) {
        setOccasion(t.home.surprisesChips[idx]);
        setSubject(t.contact.subjects[1]);
        applied = true;
      } else if (exact) {
        setOccasion(exact);
        setSubject(t.contact.subjects[1]);
        applied = true;
      }
    }
    const unitParam = params.get('unit');
    if (unitParam && units.some((u) => u.slug === unitParam)) { setUnit(unitParam); applied = true; }
    const dateParam = params.get('date');
    if (dateParam && isValidFutureDate(dateParam, todayIso())) { setDate(dateParam); applied = true; }
    if (applied) setPreselected(true);
    // Mount-only: dict/units are stable for the page's language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // In-page surprises chips / CTA (data-v3-* on the contact page): update
  // the form in place instead of reloading, keep the URL shareable.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const link = target?.closest<HTMLAnchorElement>('a[data-v3-contact-subject], a[data-v3-occasion]');
      if (!link) return;
      const subjectKey = link.dataset.v3ContactSubject?.toLowerCase();
      const occasionKey = link.dataset.v3Occasion?.toLowerCase();
      let applied = false;
      if (subjectKey && SUBJECT_ALIASES[subjectKey] !== undefined) {
        setSubject(t.contact.subjects[SUBJECT_ALIASES[subjectKey]]);
        applied = true;
      }
      if (occasionKey && OCCASION_ALIASES[occasionKey] !== undefined) {
        setOccasion(t.home.surprisesChips[OCCASION_ALIASES[occasionKey]]);
        setSubject(t.contact.subjects[1]);
        applied = true;
      }
      if (!applied) return;
      e.preventDefault();
      setPreselected(true);
      setError('');
      const url = new URL(link.href);
      window.history.replaceState(null, '', `${url.pathname}${url.search}#contact-form`);
      const form = document.getElementById('contact-form');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      form?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      window.setTimeout(
        () => document.getElementById('c-name')?.focus({ preventScroll: true }),
        reduced ? 0 : 450,
      );
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  function pickOccasion(chip: string) {
    if (occasion === chip) {
      setOccasion('');
      return;
    }
    setOccasion(chip);
    // An occasion is a surprise: preselect that subject too.
    setSubject(t.contact.subjects[1]);
    setPreselected(true);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (date && !isValidFutureDate(date, todayIso())) {
      setError(v3.pastDate);
      document.getElementById('c-date')?.focus();
      return;
    }
    if (name.trim().length < 2 || message.trim().length < 3) {
      setError(t.contact.formError);
      return;
    }
    setError('');
    const chosen = units.find((u) => u.slug === unit);
    const text = [
      tpl(t.whatsapp.contactIntro, { name: name.trim() }),
      tpl(t.whatsapp.contactSubject, { subject }),
      ...(chosen ? [`${lux(lang, 'apartmentChoice')}: ${chosen.name} — ${chosen.propertyName}`] : []),
      ...(occasion ? [`${lux(lang, 'occasion')}: ${occasion}`] : []),
      ...(date ? [`${lux(lang, 'preferredDate')}: ${formatDateLang(lang, date)}`] : []),
      message.trim(),
    ].join('\n');
    trackFirstPartyEvent('whatsapp_click', { location: 'contact_form', subject, lang });
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  const dateInvalid = Boolean(date) && !isValidFutureDate(date, today);

  return (
    <form className="resa-card v3-contact-form" id="contact-form" onSubmit={onSubmit} aria-label={t.contact.formAria}>
      <div className="v3-contact-form-head">
        <p className="eyebrow">{t.contact.formEyebrow}</p>
        <h2 style={{ marginTop: 12 }}>{t.contact.formTitle}</h2>
        <p className="small" style={{ marginTop: 8 }}>{t.contact.formNote}</p>
        {preselected && (
          <p className="v3-preselected-note" role="status">{v3.preselected}</p>
        )}
      </div>
      <div className="form-grid v3-form-grid">
        <div className="field v3-field">
          <label htmlFor="c-name">{t.contact.formName}</label>
          <input id="c-name" type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field v3-field">
          <label htmlFor="c-subject">{t.contact.formSubject}</label>
          <select id="c-subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {t.contact.subjects.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        {units.length > 0 && (
          <div className="field v3-field">
            <label htmlFor="c-unit">{lux(lang, 'apartmentChoice')}</label>
            <select id="c-unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="">{lux(lang, 'anyApartment')}</option>
              {units.map((u) => (
                <option key={u.slug} value={u.slug}>{u.name} — {u.propertyName}</option>
              ))}
            </select>
          </div>
        )}
        <div className="field v3-field">
          <label htmlFor="c-occasion">{lux(lang, 'occasion')}</label>
          <select id="c-occasion" value={occasion} onChange={(e) => setOccasion(e.target.value)}>
            <option value="">—</option>
            {t.home.surprisesChips.map((chip) => <option key={chip}>{chip}</option>)}
          </select>
        </div>
        <div className="field full v3-field v3-occasion-field">
          <span className="v3-occasion-label" id="c-occasion-chips-label">{v3.occasionChipsLabel}</span>
          <div className="v3-occasion-chips" role="group" aria-labelledby="c-occasion-chips-label">
            {t.home.surprisesChips.map((chip) => {
              const active = occasion === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  className={`v3-occasion-chip ${active ? 'v3-occasion-chip-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => pickOccasion(chip)}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>
        <div className="field v3-field">
          <label htmlFor="c-date">{lux(lang, 'preferredDate')}</label>
          <input
            id="c-date"
            type="date"
            lang={lang}
            min={today}
            value={date}
            aria-invalid={dateInvalid || undefined}
            aria-describedby={dateInvalid ? 'c-date-error' : undefined}
            onChange={(e) => { setDate(e.target.value); if (error === v3.pastDate) setError(''); }}
          />
          {date && !dateInvalid && <span className="date-readback v3-date-readback">{formatDateLang(lang, date)}</span>}
          {dateInvalid && <span className="v3-field-error" id="c-date-error" role="alert">{v3.pastDate}</span>}
        </div>
        <div className="field full v3-field">
          <label htmlFor="c-msg">{t.contact.formMessage}</label>
          <textarea id="c-msg" required placeholder={t.contact.formMessagePlaceholder}
            value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>
      </div>
      {error && <div className="form-error v3-form-error" role="alert">{error}</div>}
      <button type="submit" className="btn wa v3-contact-submit" style={{ width: '100%' }}>
        <WhatsAppIcon size={18} /> {t.contact.formSubmit}
      </button>
    </form>
  );
}
