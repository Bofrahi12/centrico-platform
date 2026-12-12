'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { displayName } from './format';
import {
  dict, formatDateLang, formatMadLang, guestsLabelLang, localePath,
  localizeUnitName, nightsLabelLang, tpl, type Lang,
} from '@/lib/i18n';

interface Result {
  unit: { slug: string; name: string; propertyName?: string; propertySlug?: string; capacity: number; verified: boolean };
  available: boolean;
  quote: { nights: number; totalMad: number | null; priceVerified: boolean; minStay: number };
}

function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Live availability search against POST /api/availability. Conflict details
 *  from the API are never shown publicly — only available / not available. */
export default function AvailabilitySearch({ lang = 'fr' }: { lang?: Lang }) {
  const t = dict(lang);
  const p = (path: string) => localePath(lang, path);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [propertySlug, setPropertySlug] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<Result[] | null>(null);
  const [searched, setSearched] = useState<{ checkIn: string; checkOut: string; guests: number } | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const now = new Date();
    const inD = new Date(now); inD.setDate(inD.getDate() + 7);
    const outD = new Date(now); outD.setDate(outD.getDate() + 9);
    setCheckIn(iso(inD));
    setCheckOut(iso(outD));
  }, []);

  const today = iso(new Date());

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setError(t.search.dateError);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkIn, checkOut, guests, lang, ...(propertySlug ? { propertySlug } : {}) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.results) {
        // Date-validation errors come back localized (lang sent above);
        // anything else shows the localized generic.
        setError(res.status === 400 && data?.error ? data.error : t.search.searchFailed);
        setResults(null);
        return;
      }
      const sorted = [...(data.results as Result[])].sort(
        (a, b) => Number(b.available) - Number(a.available),
      );
      setResults(sorted);
      setSearched({ checkIn, checkOut, guests });
      // Bring the results to the guest instead of leaving them below
      // the fold (respecting reduced-motion).
      requestAnimationFrame(() => {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        resultsRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      });
    } catch {
      setError(t.search.connFailed);
      setResults(null);
    } finally {
      setLoading(false);
    }
  }

  const availableCount = results?.filter((r) => r.available).length ?? 0;

  return (
    <div className="search-card" id="disponibilites">
      <form onSubmit={onSubmit} aria-label={t.search.aria}>
        <div className="search-grid">
          <div className="field">
            <label htmlFor="s-in">{t.search.checkIn}</label>
            <input id="s-in" type="date" required min={today} value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-out">{t.search.checkOut}</label>
            <input id="s-out" type="date" required min={checkIn || today} value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-guests">{t.search.guests}</label>
            <select id="s-guests" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{guestsLabelLang(lang, n)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="s-prop">{t.search.property}</label>
            <select id="s-prop" value={propertySlug} onChange={(e) => setPropertySlug(e.target.value)}>
              <option value="">{t.search.bothProperties}</option>
              <option value="centrico-1">CENTRICO 1 — Idrissia</option>
              <option value="centrico-2">CENTRICO 2 — Bendiban</option>
            </select>
          </div>
          <button type="submit" className="btn" disabled={loading}>
            {loading ? t.search.searching : t.search.verify}
          </button>
        </div>
        <div className="search-note">
          {t.search.notes.map((n) => <span key={n}>{n}</span>)}
        </div>
      </form>

      {error && <div className="form-error" role="alert" style={{ marginTop: 18 }}>{error}</div>}

      {results && searched && (
        <div aria-live="polite" ref={resultsRef} className="search-results">
          <p style={{ marginTop: 22 }}>
            <strong>
              {availableCount === 1
                ? t.search.availOne
                : availableCount > 1
                  ? tpl(t.search.availMany, { n: availableCount })
                  : t.search.availNone}
            </strong>{' '}
            {tpl(t.search.fromTo, {
              from: formatDateLang(lang, searched.checkIn),
              to: formatDateLang(lang, searched.checkOut),
              guests: guestsLabelLang(lang, searched.guests),
            })}
            {availableCount === 0 && t.search.tryOther}
          </p>
          <div className="results">
            {results.map((r) => (
              <article key={r.unit.slug} className={`result ${r.available ? '' : 'unavailable'}`}>
                <div className="r-main">
                  <span className={`badge ${r.available ? 'ok' : 'no'}`}>
                    {r.available ? t.search.available : t.search.unavailable}
                  </span>
                  <h3 style={{ marginTop: 8 }}>{localizeUnitName(lang, displayName(r.unit.name))}</h3>
                  <p className="r-meta">
                    {r.unit.propertyName} · {tpl(t.search.upToMeta, { guests: guestsLabelLang(lang, r.unit.capacity) })} · {nightsLabelLang(lang, r.quote.nights)}
                    {r.quote.minStay > 1 ? ` · ${tpl(t.search.minStay, { nights: nightsLabelLang(lang, r.quote.minStay) })}` : ''}
                  </p>
                </div>
                <div className="r-price">
                  {r.quote.totalMad != null ? (
                    <>
                      <div className="r-total">{formatMadLang(lang, r.quote.totalMad)}</div>
                      <div className="small">{t.search.totalStay} · {t.common.priceNote}</div>
                    </>
                  ) : (
                    <>
                      <div className="r-total" style={{ fontSize: 24 }}>{t.common.priceOnDates}</div>
                      <div className="small">{t.common.priceConfirmedAdmin}</div>
                    </>
                  )}
                </div>
                <div className="r-actions">
                  <a className="btn ghost small-btn" href={p(`/appartements/${r.unit.slug}`)}>{t.common.discover}</a>
                  {r.available && (
                    <a
                      className="btn small-btn"
                      href={`${p('/reservation')}?unit=${encodeURIComponent(r.unit.slug)}&checkIn=${searched.checkIn}&checkOut=${searched.checkOut}&guests=${searched.guests}`}
                    >
                      {t.common.request}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
          <p className="small" style={{ marginTop: 14 }}>{t.search.footnote}</p>
        </div>
      )}
    </div>
  );
}
