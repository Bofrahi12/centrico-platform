'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { displayName, getAttribution, pushEvent, shortMadLabel, trackFirstPartyEvent, trackFormValidationError } from './format';
import LuxImage from './LuxImage';
import {
  formatDateLang, formatMadLang, guestsLabelLang, localePath,
  localizeUnitName, nightsLabelLang, tpl, type Lang,
} from '@/lib/i18n/client';
import type { Dict } from '@/lib/i18n/dict';

export interface ResaUnit {
  slug: string; name: string; propertyName: string; capacity: number;
  basePriceMad: number | null; photo: string | null;
}

interface Props {
  strings: { reservation: Dict['reservation']; common: Dict['common'] };
  units: ResaUnit[];
  initial: { unit: string; checkIn: string; checkOut: string; guests: number };
  lang?: Lang;
}

interface QuoteState {
  status: 'idle' | 'loading' | 'available' | 'unavailable' | 'unknown';
  nights: number | null;
  totalMad: number | null;
  message?: string;
}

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
/** Strict calendar date (2027-02-31 is not a date — Date rolls it over). */
const isDate = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 &&
    d.getUTCDate() === Number(m[3]);
};

/** Booking-request form → POST /api/bookings. A request is PENDING admin
 *  confirmation; this UI never claims a confirmed reservation. */
export default function ReservationForm({ strings, units, initial, lang = 'fr' }: Props) {
  const t = strings;
  const p = (path: string) => localePath(lang, path);
  const router = useRouter();
  const [unitSlug, setUnitSlug] = useState(
    units.some((u) => u.slug === initial.unit) ? initial.unit : (units[0]?.slug ?? ''),
  );
  // URL dates are untrusted: a past, impossible or reversed range (stale
  // shared link) falls back to the +7/+9 defaults instead of rendering a
  // form the server can only reject. Valid URL dates pass through.
  const todayIso = iso(new Date());
  const urlCheckInValid = isDate(initial.checkIn) && initial.checkIn >= todayIso;
  const initialCheckIn = urlCheckInValid ? initial.checkIn : addDays(todayIso, 7);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(
    urlCheckInValid && isDate(initial.checkOut) && initial.checkOut > initialCheckIn
      ? initial.checkOut : addDays(initialCheckIn, 2));
  const [adults, setAdults] = useState(Math.max(1, Math.min(initial.guests || 2, 10)));
  const [children, setChildren] = useState(0);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [consent, setConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoOpen, setPromoOpen] = useState(false);
  // Date truth (Phase 24): prefilled dates — defaults OR URL params —
  // are SUGGESTED until the guest personally changes a date field.
  // The form cannot tell whether URL dates were verified upstream
  // (panel/search) or came from a stale shared link, so it labels
  // them suggested until touched. Submit stays allowed; the summary,
  // sticky bar and date fields carry the suggested label meanwhile.
  const [datesTouched, setDatesTouched] = useState(false);
  // Add-on picker: catalogue is management-created (ships empty); the
  // section renders only when active services exist. Prices shown are
  // the server prices; the server re-prices at submission regardless.
  const [addons, setAddons] = useState<
    { id: number; name: string; description: string; priceMad: number;
      priceUnit: 'per_stay' | 'per_night' | 'per_guest' }[]>([]);
  const [selectedAddons, setSelectedAddons] = useState<Set<number>>(new Set());
  useEffect(() => {
    let alive = true;
    fetch('/api/offers').then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (alive && Array.isArray(d?.addons)) setAddons(d.addons); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [quote, setQuote] = useState<QuoteState>({ status: 'idle', nights: null, totalMad: null });
  const formStarted = useRef(false);
  const onFormStart = () => {
    if (formStarted.current) return;
    formStarted.current = true;
    trackFirstPartyEvent('booking_form_start', { unit: unitSlug, lang });
  };

  const unit = useMemo(() => units.find((u) => u.slug === unitSlug), [units, unitSlug]);
  const capacity = Math.max(1, unit?.capacity ?? 10);
  // Capacity-capped selectors (audit 2026-12-12): adults 1..capacity,
  // children 0..capacity-1, total never exceeds the unit's capacity.
  useEffect(() => {
    setAdults((a) => Math.min(Math.max(1, a), capacity));
    setChildren((c) => Math.min(c, Math.max(0, capacity - Math.min(adults, capacity))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capacity]);
  const guests = adults + children;
  const today = iso(new Date());

  // Raising adults must re-cap children: adults=capacity with children>0
  // otherwise leaves guests > capacity (select shows a value outside its
  // options) and the request only fails at the server with CAPACITY.
  useEffect(() => {
    setChildren((c) => Math.min(c, Math.max(0, capacity - adults)));
  }, [adults, capacity]);

  const quoteSeq = useRef(0);
  const quoteAbort = useRef<AbortController | null>(null);
  const refreshQuote = useCallback(async () => {
    const seq = ++quoteSeq.current;
    // Superseded quote fetches are aborted, not just ignored: a slow
    // earlier response must never overwrite (or delay) the current one.
    quoteAbort.current?.abort();
    const controller = new AbortController();
    quoteAbort.current = controller;
    if (!unitSlug || !isDate(checkIn) || !isDate(checkOut) || checkOut <= checkIn) {
      setQuote({ status: 'idle', nights: null, totalMad: null });
      return;
    }
    setQuote((q) => ({ ...q, status: 'loading' }));
    try {
      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ checkIn, checkOut, guests: Math.max(1, guests), lang, track: false, unitSlug }),
      });
      const data = await res.json().catch(() => null);
      // A slow earlier response must not overwrite the quote for the
      // dates/guests now on screen (live API answers in seconds).
      if (seq !== quoteSeq.current) return;
      if (!res.ok || !data?.results) {
        // Localized stay-date rejection (past / >90 nights / reversed):
        // show it and block submit until the dates change, instead of a
        // silent "to verify" that only fails after the full form.
        if (res.status === 400 && data?.error &&
            ['PAST_CHECKIN', 'INVALID_RANGE', 'STAY_TOO_LONG', 'INVALID_DATE'].includes(data.code)) {
          setQuote({ status: 'unavailable', nights: null, totalMad: null, message: data.error });
        } else {
          setQuote({ status: 'unknown', nights: null, totalMad: null });
        }
        return;
      }
      const mine = (data.results as {
        unit: { slug: string }; available: boolean;
        quote: { nights: number; totalMad: number | null; minStay: number };
      }[]).find((r) => r.unit.slug === unitSlug);
      if (!mine) {
        setQuote({
          status: 'unavailable', nights: null, totalMad: null,
          message: unit
            ? tpl(t.reservation.capacityMax, { guests: guestsLabelLang(lang, unit.capacity) })
            : undefined,
        });
        return;
      }
      setQuote({
        status: mine.available ? 'available' : 'unavailable',
        nights: mine.quote.nights,
        totalMad: mine.quote.totalMad,
        message: mine.available
          ? undefined
          : mine.quote.nights < mine.quote.minStay
            ? tpl(t.reservation.minStay, { nights: nightsLabelLang(lang, mine.quote.minStay) })
            : t.reservation.unavailableDates,
      });
    } catch (err) {
      // An aborted (superseded) fetch is not an error state.
      if ((err as { name?: string })?.name === 'AbortError') return;
      if (seq === quoteSeq.current)
        setQuote({ status: 'unknown', nights: null, totalMad: null });
    }
  }, [unitSlug, checkIn, checkOut, guests, unit, lang, t]);

  useEffect(() => {
    const timer = setTimeout(refreshQuote, 350);
    return () => clearTimeout(timer);
  }, [refreshQuote]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!unitSlug) { trackFormValidationError('missing_unit', { lang }); setError(t.reservation.errApartment); return; }
    if (!isDate(checkIn) || !isDate(checkOut) || checkOut <= checkIn || checkIn < today ||
        (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000 > 90) {
      trackFormValidationError('invalid_dates', { unit: unitSlug, lang }); setError(t.reservation.errDates); return;
    }
    if (fullName.trim().length < 2) { trackFormValidationError('missing_name', { unit: unitSlug, lang }); setError(t.reservation.errName); return; }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 9 || phoneDigits.length > 15) { trackFormValidationError('invalid_phone', { unit: unitSlug, lang }); setError(t.reservation.errPhone); return; }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      trackFormValidationError('invalid_email', { unit: unitSlug, lang }); setError(t.reservation.errEmail); return;
    }
    if (!consent) { trackFormValidationError('missing_consent', { unit: unitSlug, lang }); setError(t.reservation.errConsent); return; }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          unitSlug, checkIn, checkOut, adults, children, lang,
          fullName: fullName.trim(), phone: phone.trim(),
          ...(email.trim() ? { email: email.trim() } : {}),
          specialRequests: specialRequests.trim(),
          consent,
          marketingConsent,
          ...(promoCode.trim() ? { promoCode: promoCode.trim() } : {}),
          ...(selectedAddons.size
            ? { addons: [...selectedAddons].map((id) => ({ id, quantity: 1 })) } : {}),
          attribution: getAttribution(),
        }),
      });
      const data = await res.json().catch(() => null);
      if ((res.status === 201 || res.status === 200) && data?.reference) {
        pushEvent('booking_request', {
          unit: unitSlug, check_in: checkIn, check_out: checkOut,
          guests, nights: data.quote?.nights ?? quote.nights,
          total_mad: data.quote?.totalMad ?? quote.totalMad,
        });
        const qs = new URLSearchParams({
          ref: data.reference, unit: unitSlug, checkIn, checkOut,
          guests: String(guests),
          ...(data.quote?.nights ? { nights: String(data.quote.nights) } : {}),
          ...(data.quote?.totalMad != null ? { total: String(data.quote.totalMad) } : {}),
        });
        router.push(`${p('/reservation/confirmation')}?${qs.toString()}`);
        return;
      }
      // Never surface raw conflict details (they may cite other references).
      // API error strings are FR (admin language); show localized generics.
      if (res.status === 400 && data?.error && ['PAST_CHECKIN','INVALID_RANGE','STAY_TOO_LONG','INVALID_DATE','PROMO_INVALID','PROMO_EXPIRED','PROMO_NOT_STARTED','PROMO_MIN_NIGHTS','PROMO_EXHAUSTED','ADDON_INVALID'].includes(data.code)) {
        setError(data.error); // server message already localized via lang
      } else if (res.status === 409 && data?.code === 'CAPACITY') {
        setError(tpl(t.reservation.capacityMax, {
          guests: guestsLabelLang(lang, data.capacity ?? capacity),
        }));
      } else if (res.status === 409 && data?.code === 'MIN_STAY') {
        setError(tpl(t.reservation.minStay, {
          nights: nightsLabelLang(lang, data.minStay ?? 1),
        }));
      } else if (res.status === 409 && data?.code === 'UNAVAILABLE') {
        setError(t.reservation.errUnavailable);
      } else if (res.status === 429) {
        setError(t.reservation.errRate);
      } else {
        setError(t.reservation.errSend);
      }
      trackFormValidationError(
        res.status === 429 ? 'rate_limited'
        : data?.code === 'CAPACITY' ? 'capacity'
        : data?.code === 'MIN_STAY' ? 'min_stay'
        : data?.code === 'UNAVAILABLE' ? 'unavailable'
        : typeof data?.code === 'string' && data.code.startsWith('PROMO') ? 'promo'
        : data?.code === 'ADDON_INVALID' ? 'addon'
        : res.status === 400 ? 'invalid_dates' : 'server_error',
        { unit: unitSlug, lang });
      refreshQuote();
    } catch {
      trackFormValidationError('network_error', { unit: unitSlug, lang });
      setError(t.reservation.errConn);
    } finally {
      setSubmitting(false);
    }
  }

  const unitDisplayName = unit ? localizeUnitName(lang, displayName(unit.name)) : '';
  // Client-side estimate mirroring server pricing (per stay/night/guest);
  // the server snapshot at submission is the authoritative total.
  const addonsTotalMad = addons
    .filter((a) => selectedAddons.has(a.id))
    .reduce((sum, a) => sum + a.priceMad *
      (a.priceUnit === 'per_night' ? (quote.nights ?? 0)
        : a.priceUnit === 'per_guest' ? guests : 1), 0);

  return (
    <div className="resa-grid">
      <form className="resa-card" onSubmit={onSubmit} onFocus={onFormStart} aria-label={t.reservation.formAria}>
        <div>
          <p className="eyebrow">{t.reservation.formEyebrow}</p>
          <h2 style={{ marginTop: 12 }}>{t.reservation.formTitle}</h2>
          <p className="small" style={{ marginTop: 8 }}>
            {t.reservation.formIntroA} <strong>{t.reservation.formIntroStrong}</strong>
            {t.reservation.formIntroB}
          </p>
        </div>

        <div className="form-grid">
          <div className="field full">
            <label htmlFor="r-unit">{t.reservation.apartment}</label>
            <select id="r-unit" value={unitSlug} onChange={(e) => setUnitSlug(e.target.value)} required>
              {[...units].sort((a, b) => (parseInt(a.slug.replace(/\D/g, ''), 10) || 0) - (parseInt(b.slug.replace(/\D/g, ''), 10) || 0)).map((u) => (
                <option key={u.slug} value={u.slug}>
                  {tpl(t.reservation.apartmentOption, {
                    name: localizeUnitName(lang, displayName(u.name)),
                    property: u.propertyName,
                    guests: guestsLabelLang(lang, u.capacity),
                    price: u.basePriceMad != null ? `${formatMadLang(lang, u.basePriceMad)} · ${t.common.priceNote}` : '—',
                  })}
                </option>
              ))}
            </select>
          </div>
          {!datesTouched && (
            <div className="field full suggested-dates" data-dates-state="suggested">
              <span className="suggested-badge">{t.common.suggestedDates}</span>
              <span className="small">{t.common.suggestedDatesNote}</span>
            </div>
          )}
          <div className="field">
            <label htmlFor="r-in">{t.reservation.checkIn}</label>
            <input id="r-in" type="date" required min={today} value={checkIn} lang={lang}
              onChange={(e) => {
                setDatesTouched(true);
                setCheckIn(e.target.value);
                if (e.target.value && (!checkOut || checkOut <= e.target.value)) {
                  setCheckOut(addDays(e.target.value, 2));
                }
              }} />
            {checkIn && <span className="date-readback">{formatDateLang(lang, checkIn)}</span>}
          </div>
          <div className="field">
            <label htmlFor="r-out">{t.reservation.checkOut}</label>
            <input id="r-out" type="date" required min={checkIn ? addDays(checkIn, 1) : today} value={checkOut} lang={lang} onChange={(e) => { setDatesTouched(true); setCheckOut(e.target.value); }} />
            {checkOut && <span className="date-readback">{formatDateLang(lang, checkOut)}</span>}
          </div>
          <div className="field">
            <label htmlFor="r-adults">{t.reservation.adults}</label>
            <select id="r-adults" value={adults} onChange={(e) => setAdults(Number(e.target.value))}>
              {Array.from({ length: capacity }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="r-children">{t.reservation.children}</label>
            <select id="r-children" value={children} onChange={(e) => setChildren(Number(e.target.value))}>
              {Array.from({ length: Math.max(1, capacity - adults + 1) }, (_, i) => i).map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="r-name">{t.reservation.fullName}</label>
            <input id="r-name" type="text" required autoComplete="name" placeholder={t.reservation.fullNamePlaceholder}
              value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="r-phone">{t.reservation.phone}</label>
            <input id="r-phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="+212 6 …" dir="ltr"
              value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="field full">
            <label htmlFor="r-email">{t.reservation.email}</label>
            <input id="r-email" type="email" autoComplete="email" placeholder={t.reservation.emailPlaceholder} dir="ltr"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field full">
            <label htmlFor="r-notes">{t.reservation.notes}</label>
            <textarea id="r-notes" maxLength={1000}
              placeholder={t.reservation.notesPlaceholder}
              value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} />
          </div>
          <div className="field full">
            <details className="promo-disclosure" data-promo-disclosure
              open={promoOpen}
              onToggle={(e) => setPromoOpen((e.currentTarget as HTMLDetailsElement).open)}>
              <summary>{t.reservation.promoToggle}</summary>
              <label htmlFor="r-promo">{t.reservation.promoCode}</label>
              <input id="r-promo" type="text" maxLength={40} autoComplete="off"
                value={promoCode} onChange={(e) => setPromoCode(e.target.value)} />
              <span className="small">{t.reservation.promoHint}</span>
            </details>
          </div>
          {addons.length > 0 && (
            <div className="field full">
              <span>{t.reservation.addonsTitle}</span>
              {addons.map((a) => (
                <label key={a.id} className="consent">
                  <input type="checkbox" checked={selectedAddons.has(a.id)}
                    onChange={(e) => setSelectedAddons((prev) => {
                      const next = new Set(prev);
                      if (e.target.checked) next.add(a.id); else next.delete(a.id);
                      return next;
                    })} />
                  <span>
                    {a.name} — {formatMadLang(lang, a.priceMad)}{' '}
                    {a.priceUnit === 'per_night' ? t.reservation.addonPerNight
                      : a.priceUnit === 'per_guest' ? t.reservation.addonPerGuest
                      : t.reservation.addonPerStay}
                    {a.description ? <> · {a.description}</> : null}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        <label className="consent">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>
            {t.reservation.consentA}{' '}
            <a href={p('/confidentialite')} target="_blank" rel="noopener">{t.reservation.consentPrivacy}</a>{' '}
            {t.reservation.consentAnd}{' '}
            <a href={p('/conditions')} target="_blank" rel="noopener">{t.reservation.consentConditions}</a>.
          </span>
        </label>

        <label className="consent">
          <input type="checkbox" checked={marketingConsent}
            onChange={(e) => setMarketingConsent(e.target.checked)} />
          <span>{t.reservation.marketingConsent}</span>
        </label>

        {error && <div className="form-error" role="alert">{error}</div>}
        {quote.status === 'unavailable' && quote.message && !error && (
          <div className="form-error" role="alert">{quote.message} {t.reservation.modifyDates}</div>
        )}

        {/* Cancellation truth next to the submit button: the exact
            PENDING wording (common.freeCancellation, unchanged) plus
            the localized /annulation page. No deadline/fee is stated
            until management approves one. */}
        <p className="small cancel-note" data-cancellation-note>
          {t.common.freeCancellation}.{' '}
          <a href={p('/annulation')} target="_blank" rel="noopener">{t.common.footerCancellation}</a>
        </p>
        <button type="submit" id="resa-submit" className="btn"
          disabled={submitting || quote.status === 'unavailable'} style={{ width: '100%' }}>
          {submitting ? t.reservation.submitting : t.reservation.submit}
        </button>
        <p className="small" style={{ textAlign: 'center' }}>{t.reservation.submitNote}</p>
      </form>

      <aside className="summary-card" aria-label={t.reservation.summaryAria}>
        {unit?.photo && (
          <div className="sum-img"><LuxImage src={unit.photo} alt={unitDisplayName} sizes="(max-width: 960px) 100vw, 420px" /></div>
        )}
        <div>
          <p className="eyebrow light">{t.reservation.summaryEyebrow}</p>
          <h2 style={{ marginTop: 10 }}>{unit ? unitDisplayName : t.reservation.summaryChoose}</h2>
          {unit && (
            <p className="small" style={{ color: 'rgba(247,242,233,.7)' }}>
              {tpl(t.reservation.summaryPropertyCity, { property: unit.propertyName })}
            </p>
          )}
        </div>
        {!datesTouched && (
          <div className="sum-row" data-dates-state="suggested">
            <span>{t.common.suggestedDates}</span><strong>{t.common.datesToConfirm}</strong>
          </div>
        )}
        <div className="sum-row"><span>{t.reservation.sumCheckIn}</span><strong>{checkIn ? formatDateLang(lang, checkIn) : '—'}</strong></div>
        <div className="sum-row"><span>{t.reservation.sumCheckOut}</span><strong>{checkOut ? formatDateLang(lang, checkOut) : '—'}</strong></div>
        <div className="sum-row"><span>{t.reservation.sumGuests}</span><strong>{guestsLabelLang(lang, guests)}</strong></div>
        <div className="sum-row">
          <span>{t.reservation.sumDuration}</span>
          <strong>{quote.nights != null ? nightsLabelLang(lang, quote.nights) : '—'}</strong>
        </div>
        <div className="sum-row">
          <span>{t.reservation.sumAvailability}</span>
          <strong>
            {quote.status === 'loading' && t.reservation.availChecking}
            {quote.status === 'available' && t.reservation.availYes}
            {quote.status === 'unavailable' && t.reservation.availNo}
            {(quote.status === 'idle' || quote.status === 'unknown') && t.reservation.availUnknown}
          </strong>
        </div>
        {addonsTotalMad > 0 && (
          <div className="sum-row"><span>{t.reservation.sumAddons}</span>
            <strong>{formatMadLang(lang, addonsTotalMad)}</strong></div>
        )}
        <div className={`sum-total${quote.status === 'loading' && quote.totalMad != null ? ' is-updating' : ''}`}
          aria-busy={quote.status === 'loading'} data-quote-state={quote.status}>
          <span>{t.reservation.sumTotal}
            {quote.status === 'loading' && quote.totalMad != null
              ? <> · <span className="updating-label">{t.common.updatingQuote}</span></> : null}
          </span>
          <b aria-live="polite">{quote.totalMad != null
            ? formatMadLang(lang, quote.totalMad + addonsTotalMad)
            : quote.status === 'loading'
              ? t.reservation.availChecking
              : '—'}</b>
        </div>
        <p className="small" style={{ color: 'rgba(247,242,233,.65)' }}>
          {quote.totalMad != null
            ? tpl(t.reservation.sumNoteIndicative, { note: t.common.priceNote })
            : t.reservation.sumNoteOnDates}
        </p>
      </aside>

      {/* Mobile sticky total bar (Phase 24): total + nights stay
          visible while scrolling the long form; the CTA scrolls to
          the real submit/consent section — it never submits past
          the consent checkboxes. A stale total is dimmed and
          labelled updating while a new quote loads. */}
      <div className="resa-sticky" data-resa-sticky data-quote-state={quote.status}
        data-dates-state={datesTouched ? 'selected' : 'suggested'}>
        <div className="sb-price">
          <b className={quote.status === 'loading' && quote.totalMad != null ? 'is-updating' : undefined}
            aria-live="polite">
            {/* Short currency form («1 240 MAD»): full wording
                truncated at 390px; summary card keeps full text. */}
            {quote.totalMad != null
              ? shortMadLabel(formatMadLang(lang, quote.totalMad + addonsTotalMad))
              : quote.status === 'loading' ? t.reservation.availChecking : '—'}
          </b>
          <small>
            {quote.nights != null ? `${nightsLabelLang(lang, quote.nights)} · ` : ''}
            {quote.status === 'loading' && quote.totalMad != null
              ? t.common.updatingQuote
              : !datesTouched ? t.common.suggestedDates : t.reservation.sumTotal}
          </small>
        </div>
        <a className="btn small-btn" href="#resa-submit" data-cta="reservation_form" data-cta-unit={unitSlug}>
          {t.reservation.stickyCta}
        </a>
      </div>
    </div>
  );
}
