'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { pushEvent } from './format';
import { WhatsAppIcon } from './Chrome';
import {
  dict, formatMadLang, guestsLabelLang, localePath, nightsLabelLang, tpl, type Lang,
} from '@/lib/i18n';

interface Props {
  unitSlug: string;
  unitName: string;
  capacity: number;
  priceText: string;
  priceNote: string;
  whatsappHref: string;
  lang?: Lang;
}

type Check =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'available'; nights: number; totalMad: number | null }
  | { state: 'unavailable'; message: string }
  | { state: 'error'; message: string };

function iso(d: Date): string { return d.toISOString().slice(0, 10); }

/** Mini booking form on the apartment page: real availability check via
 *  /api/availability, then hand-off to /reservation with prefilled params. */
export default function UnitBookingPanel({
  unitSlug, unitName, capacity, priceText, priceNote, whatsappHref, lang = 'fr',
}: Props) {
  const t = dict(lang);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [check, setCheck] = useState<Check>({ state: 'idle' });

  useEffect(() => {
    const now = new Date();
    const inD = new Date(now); inD.setDate(inD.getDate() + 7);
    const outD = new Date(now); outD.setDate(outD.getDate() + 9);
    setCheckIn(iso(inD));
    setCheckOut(iso(outD));
  }, []);

  const today = iso(new Date());
  const maxGuests = Math.max(1, Math.min(capacity, 10));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setCheck({ state: 'error', message: t.unit.panelDateError });
      return;
    }
    setCheck({ state: 'loading' });
    try {
      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkIn, checkOut, guests, lang }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.results) {
        setCheck({ state: 'error', message: t.unit.panelCheckFailed });
        return;
      }
      const mine = (data.results as { unit: { slug: string }; available: boolean; quote: { nights: number; totalMad: number | null; minStay: number } }[])
        .find((r) => r.unit.slug === unitSlug);
      if (!mine) {
        setCheck({
          state: 'unavailable',
          message: tpl(t.unit.panelCapacity, { guests: guestsLabelLang(lang, capacity) }),
        });
        return;
      }
      if (mine.available) {
        setCheck({ state: 'available', nights: mine.quote.nights, totalMad: mine.quote.totalMad });
      } else {
        setCheck({
          state: 'unavailable',
          message: mine.quote.nights < mine.quote.minStay
            ? tpl(t.unit.panelMinStay, { nights: nightsLabelLang(lang, mine.quote.minStay) })
            : t.unit.panelUnavailable,
        });
      }
    } catch {
      setCheck({ state: 'error', message: t.unit.panelConnFailed });
    }
  }

  return (
    <aside className="booking-panel" aria-label={tpl(t.unit.panelAria, { name: unitName })}>
      <div>
        <div className="bp-price">{priceText}</div>
        <p className="small" style={{ marginTop: 6 }}>{priceNote} · {t.unit.panelPriceNoteSuffix}</p>
      </div>
      <div className="divider" />
      <form className="panel-form" onSubmit={onSubmit}>
        <div className="two">
          <div className="field">
            <label htmlFor="u-in">{t.unit.panelCheckIn}</label>
            <input id="u-in" type="date" required min={today} value={checkIn}
              onChange={(e) => { setCheckIn(e.target.value); setCheck({ state: 'idle' }); }} />
          </div>
          <div className="field">
            <label htmlFor="u-out">{t.unit.panelCheckOut}</label>
            <input id="u-out" type="date" required min={checkIn || today} value={checkOut}
              onChange={(e) => { setCheckOut(e.target.value); setCheck({ state: 'idle' }); }} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="u-guests">{t.unit.panelGuests}</label>
          <select id="u-guests" value={guests} onChange={(e) => { setGuests(Number(e.target.value)); setCheck({ state: 'idle' }); }}>
            {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{guestsLabelLang(lang, n)}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn" disabled={check.state === 'loading'}>
          {check.state === 'loading' ? t.unit.panelVerifying : t.unit.panelVerify}
        </button>
      </form>

      {check.state === 'available' && (
        <div className="form-ok" role="status">
          <strong>{tpl(t.unit.panelAvailableFor, { nights: nightsLabelLang(lang, check.nights) })}</strong>
          {check.totalMad != null
            ? <> — {tpl(t.unit.panelTotalEstimated, { total: formatMadLang(lang, check.totalMad) })} ({t.common.priceNote}).</>
            : <> — {t.unit.panelPriceOnDates}</>}
          <a
            className="btn"
            style={{ width: '100%', marginTop: 14 }}
            href={`${localePath(lang, '/reservation')}?unit=${encodeURIComponent(unitSlug)}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`}
          >
            {t.unit.panelRequestThis}
          </a>
        </div>
      )}
      {(check.state === 'unavailable' || check.state === 'error') && (
        <div className="form-error" role="alert">{check.message}</div>
      )}

      <div className="divider" />
      <a
        href={whatsappHref}
        className="btn wa"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => pushEvent('whatsapp_click', { location: 'unit_panel', unit: unitSlug })}
      >
        <WhatsAppIcon size={18} /> {t.unit.panelWhatsapp}
      </a>
      <p className="small">{t.unit.panelFootnote}</p>
    </aside>
  );
}
