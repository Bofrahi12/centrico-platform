'use client';

import { useState, type FormEvent } from 'react';
import { pushEvent } from './format';
import { WhatsAppIcon } from './Chrome';
import { dict, formatDateLang, tpl, type Lang } from '@/lib/i18n';
import { lux } from '@/lib/editorial';

/** Contact form that composes a WhatsApp message (no dead form, no fake send). */
export default function ContactForm({
  whatsappNumber, lang = 'fr', units = [],
}: {
  whatsappNumber: string;
  lang?: Lang;
  units?: { slug: string; name: string; propertyName: string }[];
}) {
  const t = dict(lang);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState(t.contact.subjects[0]);
  const [unit, setUnit] = useState('');
  const [occasion, setOccasion] = useState('');
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function onSubmit(e: FormEvent) {
    e.preventDefault();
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
    pushEvent('whatsapp_click', { location: 'contact_form', subject });
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <form className="resa-card" id="contact-form" onSubmit={onSubmit} aria-label={t.contact.formAria}>
      <div>
        <p className="eyebrow">{t.contact.formEyebrow}</p>
        <h2 style={{ marginTop: 12 }}>{t.contact.formTitle}</h2>
        <p className="small" style={{ marginTop: 8 }}>{t.contact.formNote}</p>
      </div>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="c-name">{t.contact.formName}</label>
          <input id="c-name" type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="c-subject">{t.contact.formSubject}</label>
          <select id="c-subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {t.contact.subjects.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        {units.length > 0 && (
          <div className="field">
            <label htmlFor="c-unit">{lux(lang, 'apartmentChoice')}</label>
            <select id="c-unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="">{lux(lang, 'anyApartment')}</option>
              {units.map((u) => (
                <option key={u.slug} value={u.slug}>{u.name} — {u.propertyName}</option>
              ))}
            </select>
          </div>
        )}
        <div className="field">
          <label htmlFor="c-occasion">{lux(lang, 'occasion')}</label>
          <select id="c-occasion" value={occasion} onChange={(e) => setOccasion(e.target.value)}>
            <option value="">—</option>
            {t.home.surprisesChips.map((chip) => <option key={chip}>{chip}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="c-date">{lux(lang, 'preferredDate')}</label>
          <input id="c-date" type="date" lang={lang} value={date} onChange={(e) => setDate(e.target.value)} />
          {date && <span className="date-readback">{formatDateLang(lang, date)}</span>}
        </div>
        <div className="field full">
          <label htmlFor="c-msg">{t.contact.formMessage}</label>
          <textarea id="c-msg" required placeholder={t.contact.formMessagePlaceholder}
            value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>
      </div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <button type="submit" className="btn wa" style={{ width: '100%' }}>
        <WhatsAppIcon size={18} /> {t.contact.formSubmit}
      </button>
    </form>
  );
}
