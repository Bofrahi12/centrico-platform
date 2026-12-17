'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { getAttribution, shortMadLabel, trackAvailabilityResult, trackFirstPartyEvent } from './format';
import { WhatsAppIcon } from './Chrome';
import {
  bookingWhatsappMessage, formatDateLang, formatMadLang, guestsLabelLang,
  localePath, nightsLabelLang, tpl, type Lang,
} from '@/lib/i18n/client';
import type { Dict } from '@/lib/i18n/dict';

interface Props {
  strings: { unit: Dict['unit']; common: Dict['common']; whatsapp: Dict['whatsapp'] };
  unitSlug: string;
  unitName: string;
  capacity: number;
  priceText: string;
  priceNote: string;
  whatsappHref: string;
  lang?: Lang;
  /** Sourced rating line for the sticky bar, e.g. «9,2/10 Booking.com». */
  ratingText?: string;
  /** Server-rendered default dates (today+7/+9, Casablanca) so the SSR
   *  panel never shows empty date fields (audit 2026-12-12). */
  initialCheckIn?: string;
  initialCheckOut?: string;
}

type Check =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'available'; nights: number; totalMad: number | null }
  | { state: 'unavailable'; message: string }
  | { state: 'error'; message: string };

function iso(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00`);
  d.setDate(d.getDate() + days);
  return iso(d);
}

/** Mini booking form on the apartment page: real availability check via
 *  /api/availability, then hand-off to /reservation with prefilled params. */
export default function UnitBookingPanel({
  strings, unitSlug, unitName, capacity, priceText, priceNote, whatsappHref, lang = 'fr', ratingText,
  initialCheckIn = '', initialCheckOut = '',
}: Props) {
  const t = strings;
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(Math.min(2, Math.max(1, capacity)));
  const [check, setCheck] = useState<Check>({ state: 'idle' });
  // Date truth (Phase 24): server/client +7/+9 defaults are SUGGESTED
  // until the guest changes a date field or a Verify succeeds.
  // Untouched suggested dates are never sent to WhatsApp and never
  // prefilled into /reservation as if they were chosen.
  const [datesTouched, setDatesTouched] = useState(false);
  const datesIntentional = datesTouched || check.state === 'available';

  useEffect(() => {
    if (checkIn && checkOut) return;
    const now = new Date();
    const inD = new Date(now); inD.setDate(inD.getDate() + 7);
    const outD = new Date(now); outD.setDate(outD.getDate() + 9);
    if (!checkIn) setCheckIn(iso(inD));
    if (!checkOut) setCheckOut(iso(outD));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const today = iso(new Date());
  const nights = checkIn && checkOut && checkOut > checkIn
    ? Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86400000)
    : 0;
  const onCheckIn = (v: string) => {
    setDatesTouched(true);
    setCheckIn(v);
    if (v && (!checkOut || checkOut <= v)) setCheckOut(addDays(v, 2));
    setCheck({ state: 'idle' });
  };
  const reserveHref = `${localePath(lang, '/reservation')}?unit=${encodeURIComponent(unitSlug)}`
    + (datesIntentional && checkIn && checkOut ? `&checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}` : `&guests=${guests}`);
  // WhatsApp carries the chosen dates/guests (audit 2026-12-12): rebuild
  // the message client-side from the number in the server-built href.
  const waNumber = whatsappHref.match(/wa\.me\/(\d+)/)?.[1];
  const waHref = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        bookingWhatsappMessage(lang, t.whatsapp, {
          unitName,
          // Suggested defaults omitted: WhatsApp must not present
          // untouched example dates as the guest's chosen dates.
          checkIn: datesIntentional && checkIn ? checkIn : undefined,
          checkOut: datesIntentional && checkOut ? checkOut : undefined,
          guests,
        }))}`
    : whatsappHref;
  const maxGuests = Math.max(1, Math.min(capacity, 10));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      trackAvailabilityResult('invalid_dates', { unit: unitSlug, lang });
      setCheck({ state: 'error', message: t.unit.panelDateError });
      return;
    }
    setCheck({ state: 'loading' });
    try {
      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkIn, checkOut, guests, lang, track: true, unitSlug, attribution: getAttribution() }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.results) {
        // Stay-date rejections come back localized (lang sent above):
        // show the real reason (past / >90 nights), not a generic failure.
        trackAvailabilityResult(res.status === 429 ? 'rate_limited' : res.status === 400 ? 'invalid_dates' : 'error', { unit: unitSlug, lang });
        setCheck({ state: 'error',
          message: res.status === 400 && data?.error ? data.error : t.unit.panelCheckFailed });
        return;
      }
      const mine = (data.results as { unit: { slug: string }; available: boolean; quote: { nights: number; totalMad: number | null; minStay: number } }[])
        .find((r) => r.unit.slug === unitSlug);
      if (!mine) {
        trackAvailabilityResult('unavailable', { unit: unitSlug, lang });
        setCheck({
          state: 'unavailable',
          message: tpl(t.unit.panelCapacity, { guests: guestsLabelLang(lang, capacity) }),
        });
        return;
      }
      trackAvailabilityResult(mine.available ? 'available' : 'unavailable', { unit: unitSlug, lang });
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
      trackAvailabilityResult('error', { unit: unitSlug, lang });
      setCheck({ state: 'error', message: t.unit.panelConnFailed });
    }
  }

  return (
    <>
    <aside className="booking-panel" id="booking-panel" aria-label={tpl(t.unit.panelAria, { name: unitName })}>
      <div>
        <div className="bp-price">{priceText}</div>
        <p className="small" style={{ marginTop: 6 }}>{priceNote} · {t.unit.panelPriceNoteSuffix}</p>
      </div>
      <div className="divider" />
      <form className="panel-form" onSubmit={onSubmit}>
        {!datesIntentional && checkIn && (
          <p className="suggested-dates" data-dates-state="suggested">
            <span className="suggested-badge">{t.common.suggestedDates}</span>
            <span className="small">{t.common.suggestedDatesNote}</span>
          </p>
        )}
        {/* bp-dates: globals.css stacks this row to 1 column ≤480px —
            without the class the two native date inputs (intrinsic
            min-content ~160px each) overlapped at 390px. */}
        <div className="two bp-dates">
          <div className="field">
            <label htmlFor="u-in">{t.unit.panelCheckIn}</label>
            <input id="u-in" type="date" required min={today} value={checkIn} lang={lang}
              style={{ minWidth: 0 }}
              onChange={(e) => onCheckIn(e.target.value)} />
            {checkIn && <span className="date-readback">{formatDateLang(lang, checkIn)}</span>}
          </div>
          <div className="field">
            <label htmlFor="u-out">{t.unit.panelCheckOut}</label>
            <input id="u-out" type="date" required min={checkIn ? addDays(checkIn, 1) : today} value={checkOut} lang={lang}
              style={{ minWidth: 0 }}
              onChange={(e) => { setDatesTouched(true); setCheckOut(e.target.value); setCheck({ state: 'idle' }); }} />
            {checkOut && (
              <span className="date-readback">
                {formatDateLang(lang, checkOut)}
                {nights > 0 ? ` · ${nightsLabelLang(lang, nights)}` : ''}
              </span>
            )}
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
        {/* One primary action: Verify. Request is demoted to a text
            link until availability is verified (then the primary
            Request button appears in the available box below). */}
        <button type="submit" id="u-verify" className="btn" disabled={check.state === 'loading'}>
          {check.state === 'loading' ? t.unit.panelVerifying : t.unit.panelVerify}
        </button>
        {check.state !== 'available' && (
          <p className="panel-request-demoted">
            <span className="small">{t.unit.panelRequestHint} </span>
            <a className="panel-request-link" href={reserveHref} data-cta="booking_panel" data-cta-unit={unitSlug}>
              {t.unit.panelRequestThis}
            </a>
          </p>
        )}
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
        href={waHref}
        className="btn wa"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackFirstPartyEvent('whatsapp_click', { location: 'unit_panel', unit: unitSlug, lang })}
      >
        <WhatsAppIcon size={18} /> {t.unit.panelWhatsapp}
      </a>
      <p className="small">{t.unit.panelFootnote}</p>
    </aside>

    {/* Smart sticky bar (mobile): carries the panel's dates/guests and
        the unit's sourced rating — never a dead-end CTA. */}
    <div className="sticky-bar">
      <div className="sb-price">
        {/* Short currency form («735 MAD / nuit»): full wording
            truncated at 390px; panel above keeps the full text. */}
        <b>{shortMadLabel(priceText)}</b>
        <small>{ratingText ? `${ratingText} · ` : ''}{priceNote}</small>
      </div>
      {/* Until verified, the sticky CTA scrolls to the booking panel
          (the Verify section) instead of jumping straight to the
          reservation form with suggested dates. Once verified it
          becomes the Request link carrying the verified dates.
          «Demander/Request», not «Réserver/Book»: a request is only
          final once the team confirms (dict reservation copy). */}
      {check.state === 'available' ? (
        <a className="btn small-btn" href={reserveHref} data-cta="sticky_bar" data-cta-unit={unitSlug}>{t.common.request}</a>
      ) : (
        <a className="btn small-btn" href="#booking-panel" data-cta="sticky_bar" data-cta-unit={unitSlug}>{t.unit.panelVerifyShort}</a>
      )}
      <a href={waHref} className="btn wa small-btn" target="_blank" rel="noopener noreferrer"
        aria-label="WhatsApp"
        onClick={() => trackFirstPartyEvent('whatsapp_click', { location: 'sticky_bar', unit: unitSlug, lang })}>
        <WhatsAppIcon size={17} />
      </a>
    </div>
    </>
  );
}
