'use client';

import { useState, type FormEvent } from 'react';
import { pushEvent } from './format';
import { WhatsAppIcon } from './Chrome';
import { dict, tpl, type Lang } from '@/lib/i18n';

/** Contact form that composes a WhatsApp message (no dead form, no fake send). */
export default function ContactForm({
  whatsappNumber, lang = 'fr',
}: { whatsappNumber: string; lang?: Lang }) {
  const t = dict(lang);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState(t.contact.subjects[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2 || message.trim().length < 3) {
      setError(t.contact.formError);
      return;
    }
    setError('');
    const text = [
      tpl(t.whatsapp.contactIntro, { name: name.trim() }),
      tpl(t.whatsapp.contactSubject, { subject }),
      message.trim(),
    ].join('\n');
    pushEvent('whatsapp_click', { location: 'contact_form', subject });
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <form className="resa-card" onSubmit={onSubmit} aria-label={t.contact.formAria}>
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
