'use client';

// Smart Assistant dialog (Phase 3 staging, 2026-12-14) — rule-based,
// no external AI/API. Data arrives as sanitized DTOs from
// components/AssistantMount.tsx (real DB rows + editorial/disclosures).
// Availability is shown ONLY from POST /api/availability for chosen
// dates; prices always labelled indicative snapshot / selon les dates;
// booking = existing /reservation with the unit preselected (or the
// on-page booking panel when already on that unit's page), manual
// confirmation, payment on arrival. WhatsApp handoff via wa.me with a
// prefilled localized message (existing whatsappLink pattern).
// Accessible dialog: role=dialog aria-modal, Esc, focus trap, focus
// return, scroll lock; mobile-first bottom sheet; RTL via logical CSS.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import LuxImage from './LuxImage';
import { WhatsAppIcon } from './Chrome';
import { trackFirstPartyEvent } from './format';
import {
  filterUnits, parseQuery, unitsWithAmenity,
  type AssistantFilters, type AssistantUnit, type BuildingKey,
} from '@/lib/assistant';
import { A } from '@/lib/assistant-copy';
import { localePath, tpl, type Lang } from '@/lib/i18n/client';
import './smart-assistant.css';

interface Answer { text: string; slugs: string[] | null }
interface Avail { available: boolean; nights: number; totalMad: number | null }

const fill = (s: string, vars: Record<string, string | number>) => tpl(s, vars);

export default function SmartAssistant({
  lang, units, whatsappNumber, initialOpen = false, onClose,
}: {
  lang: Lang;
  units: AssistantUnit[];
  whatsappNumber: string;
  /** Lane A perf: mounted by AssistantLauncher already open, after
   *  the lazy chunk + /api/assistant data arrive. onClose unmounts
   *  back to the launcher (which restores focus to its button), so
   *  the dialog renders no launcher button of its own. */
  initialOpen?: boolean;
  onClose?: () => void;
}) {
  const [open, setOpen] = useState(initialOpen);
  const [filters, setFilters] = useState<AssistantFilters>({});
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [question, setQuestion] = useState('');
  const [compare, setCompare] = useState<string[]>([]);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [avail, setAvail] = useState<Record<string, Avail> | null>(null);
  const [availState, setAvailState] = useState<'idle' | 'loading' | 'error'>('idle');
  const dialogRef = useRef<HTMLDivElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const datesRef = useRef<HTMLDivElement>(null);

  const bySlug = useMemo(() => new Map(units.map((u) => [u.slug, u])), [units]);
  const filtered = useMemo(() => filterUnits(units, filters), [units, filters]);
  const displayed = answer?.slugs
    ? answer.slugs.map((s) => bySlug.get(s)).filter((u): u is AssistantUnit => !!u)
    : filtered.units;

  const waHref = useCallback((message: string) =>
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
  [whatsappNumber]);

  const close = useCallback(() => {
    setOpen(false);
    if (onClose) onClose();
    else openBtnRef.current?.focus();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector<HTMLElement>('[data-sa-close]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = [...dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, select, [tabindex]:not([tabindex="-1"])')]
          .filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const names = (list: AssistantUnit[]) => list.map((u) => u.name).join(', ');

  const ask = useCallback((raw: string) => {
    const q = raw.trim();
    if (!q) return;
    const parsed = parseQuery(q);
    trackFirstPartyEvent('assistant_query', { topic: parsed.topic, lang });
    const nextFilters = { ...filters, ...parsed.filters };
    setFilters(nextFilters);
    const match = filterUnits(units, nextFilters).units;
    const unit = parsed.unitSlug ? bySlug.get(parsed.unitSlug) : undefined;
    switch (parsed.topic) {
      case 'parking': setAnswer({ text: A.answers.parking[lang], slugs: null }); break;
      case 'cancellation': setAnswer({ text: A.answers.cancellation[lang], slugs: null }); break;
      case 'checkin': setAnswer({ text: A.answers.checkin[lang], slugs: null }); break;
      case 'payment': setAnswer({ text: A.answers.payment[lang], slugs: null }); break;
      case 'buildings': setAnswer({ text: A.answers.buildings[lang], slugs: match.map((u) => u.slug) }); break;
      case 'pets': setAnswer({ text: A.answers.pets[lang], slugs: null }); break;
      case 'tour': setAnswer({ text: A.answers.tour[lang], slugs: unit ? [unit.slug] : null }); break;
      case 'availability':
        setAnswer({ text: A.datesHint[lang], slugs: match.map((u) => u.slug) });
        datesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        break;
      case 'amenities': {
        if (unit) {
          setAnswer({
            text: unit.amenitiesText ?? fill(A.answers.amenityUnitUnknown[lang], { name: unit.name }),
            slugs: [unit.slug],
          });
        } else {
          const list = unitsWithAmenity(units, parsed.amenity ?? 'general');
          setAnswer({
            text: fill(A.answers.amenityListed[lang], { units: names(list) }),
            slugs: list.map((u) => u.slug),
          });
        }
        break;
      }
      case 'terrace': {
        const yes = units.filter((u) => u.terrace === 'yes');
        const tc = units.filter((u) => u.terrace === 'toConfirm');
        setAnswer({
          text: fill(A.answers.terraceYes[lang], { units: names(yes), toConfirm: names(tc) }),
          slugs: [...yes, ...tc].map((u) => u.slug),
        });
        break;
      }
      case 'elevator':
        setAnswer({ text: A.answers.elevator[lang], slugs: unit ? [unit.slug] : null });
        break;
      case 'houseRules': {
        const list = unit ? [unit] : units.filter((u) => u.houseRuleText);
        setAnswer({
          text: unit
            ? (unit.houseRuleText ?? fill(A.answers.amenityUnitUnknown[lang], { name: unit.name }))
            : (units.find((u) => u.slug === 'centrico-4')?.houseRuleText ?? A.answers.unknown[lang]),
          slugs: list.map((u) => u.slug),
        });
        break;
      }
      case 'safety':
        setAnswer({
          text: unit
            ? (unit.safetyText ?? fill(A.answers.amenityUnitUnknown[lang], { name: unit.name }))
            : (units.find((u) => u.safetyText)?.safetyText ?? A.answers.unknown[lang]),
          slugs: unit ? [unit.slug] : null,
        });
        break;
      case 'construction': {
        const list = units.filter((u) => u.constructionText);
        setAnswer({
          text: list[0]?.constructionText ?? A.answers.unknown[lang],
          slugs: list.map((u) => u.slug),
        });
        break;
      }
      case 'rating': {
        const top = [...units].filter((u) => u.airbnbRating != null)
          .sort((a, b) => (b.airbnbRating ?? 0) - (a.airbnbRating ?? 0)
            || (b.airbnbReviews ?? 0) - (a.airbnbReviews ?? 0)).slice(0, 5);
        setAnswer({ text: A.answers.rating[lang], slugs: top.map((u) => u.slug) });
        break;
      }
      case 'price': {
        const sorted = [...match].sort((a, b) =>
          (a.priceMad ?? Number.POSITIVE_INFINITY) - (b.priceMad ?? Number.POSITIVE_INFINITY));
        setAnswer({ text: A.answers.price[lang], slugs: sorted.map((u) => u.slug) });
        break;
      }
      case 'unit':
        setAnswer(unit
          ? { text: unit.character ?? unit.name, slugs: [unit.slug] }
          : { text: A.answers.unknown[lang], slugs: null });
        break;
      case 'find':
        setAnswer({ text: A.answers.find[lang], slugs: match.map((u) => u.slug) });
        break;
      default:
        setAnswer({ text: A.answers.unknown[lang], slugs: null });
    }
  }, [bySlug, filters, lang, units]);

  const checkDates = async () => {
    if (!checkIn || !checkOut || checkOut <= checkIn) { setAvailState('error'); return; }
    setAvailState('loading');
    try {
      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checkIn, checkOut, guests: filters.guests ?? 2, lang, track: false,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.results) throw new Error('availability');
      const map: Record<string, Avail> = {};
      for (const r of data.results) {
        map[r.unit.slug] = {
          available: !!r.available,
          nights: r.quote?.nights ?? 0,
          totalMad: r.quote?.totalMad ?? null,
        };
      }
      setAvail(map);
      setAvailState('idle');
      trackFirstPartyEvent('assistant_availability', { lang });
    } catch {
      setAvailState('error');
    }
  };

  const toggleCompare = (slug: string) =>
    setCompare((c) => c.includes(slug) ? c.filter((s) => s !== slug)
      : c.length >= 3 ? c : [...c, slug]);

  const bookAction = (u: AssistantUnit) => {
    // Already on this unit's page → its own booking panel (preselected
    // by construction), same pattern as the immersive tour CTA.
    const here = window.location.pathname.replace(/^\/(ar|en|es)(?=\/)/, '');
    if (here === `/appartements/${u.slug}`) {
      close();
      const panel = document.querySelector('.booking-panel');
      panel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(
        () => panel?.querySelector<HTMLElement>('input, select, button')?.focus({ preventScroll: true }), 650);
      return;
    }
    const params = new URLSearchParams({ unit: u.slug });
    if (filters.guests) params.set('guests', String(Math.min(filters.guests, u.capacity)));
    if (checkIn && checkOut && checkOut > checkIn) {
      params.set('checkIn', checkIn); params.set('checkOut', checkOut);
    }
    window.location.href = `${localePath(lang, '/reservation')}?${params}`;
  };

  const specLine = (u: AssistantUnit) => {
    const tc = A.toConfirm[lang];
    const parts = [
      `${u.capacity} ${A.guests[lang].toLowerCase()}`,
      u.bedrooms != null && !u.disputed.includes('bedrooms')
        ? `${u.bedrooms} ${A.bedrooms[lang].toLowerCase()}` : `${A.bedrooms[lang]} : ${tc}`,
      ...(u.sizeM2 != null && !u.disputed.includes('surface') ? [`${u.sizeM2} m²`] : []),
      u.building === 'idrissia' ? A.idrissia[lang] : A.bendiban[lang],
      ...(u.buildingToConfirm ? [tc] : []),
    ];
    return parts.join(' · ');
  };

  const ratingLine = (u: AssistantUnit) => {
    const fmt = (v: number, d: number) =>
      lang === 'en' ? v.toFixed(d) : v.toFixed(d).replace('.', ',');
    const parts: string[] = [];
    if (u.bookingRating != null)
      parts.push(`${fmt(u.bookingRating, 1)}/10 Booking.com${u.bookingReviews != null ? ` (${u.bookingReviews})` : ''}`);
    if (u.airbnbRating != null)
      parts.push(`${fmt(u.airbnbRating, 2)}★ Airbnb${u.airbnbReviews != null ? ` (${u.airbnbReviews})` : ''}`);
    return parts.length ? parts.join(' · ') : A.noRating[lang];
  };

  const compareUnits = compare.map((s) => bySlug.get(s)).filter((u): u is AssistantUnit => !!u);
  const compareRows: { label: string; value: (u: AssistantUnit) => string }[] = [
    { label: A.building[lang], value: (u) => `${u.building === 'idrissia' ? A.idrissia[lang] : A.bendiban[lang]}${u.buildingToConfirm ? ` (${A.toConfirm[lang]})` : ''}` },
    { label: A.capacity[lang], value: (u) => String(u.capacity) },
    { label: A.bedrooms[lang], value: (u) => u.bedrooms != null && !u.disputed.includes('bedrooms') ? String(u.bedrooms) : A.toConfirm[lang] },
    { label: A.beds[lang], value: (u) => u.beds != null && !u.disputed.includes('beds') ? String(u.beds) : A.toConfirm[lang] },
    { label: A.bathrooms[lang], value: (u) => u.bathrooms != null ? String(u.bathrooms) : A.toConfirm[lang] },
    { label: A.surface[lang], value: (u) => u.sizeM2 != null && !u.disputed.includes('surface') ? `${u.sizeM2} m²` : A.toConfirm[lang] },
    { label: A.floor[lang], value: (u) => u.floor != null ? String(u.floor) : A.toConfirm[lang] },
    { label: A.terrace[lang], value: (u) => u.terrace === 'yes' ? A.yes[lang] : u.terrace === 'toConfirm' ? A.toConfirm[lang] : '—' },
    { label: A.budget[lang], value: (u) => u.priceMad != null ? fill(A.priceIndicative[lang], { price: u.priceMad }) + (u.priceUnverified ? ` (${A.priceUnverified[lang]})` : '') : A.priceOnDates[lang] },
    { label: A.rating[lang], value: ratingLine },
    { label: A.bestFor[lang], value: (u) => u.bestFor ?? '—' },
  ];

  const chip = (label: string, q: string) => (
    <button type="button" className="sa-chip" onClick={() => ask(q)}>{label}</button>
  );

  return (
    <>
      {!onClose && (
        <button
          type="button" ref={openBtnRef} className="sa-open"
          aria-haspopup="dialog" aria-expanded={open}
          onClick={() => { setOpen(true); trackFirstPartyEvent('assistant_open', { lang }); }}
        >
          <span className="sa-open-dot" aria-hidden="true" />
          {A.open[lang]}
        </button>
      )}

      {open && (
        <div className="sa-backdrop" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div
            className="sa-dialog" role="dialog" aria-modal="true"
            aria-labelledby="sa-title" ref={dialogRef}
          >
            <div className="sa-head">
              <div>
                <h2 id="sa-title">{A.title[lang]}</h2>
                <p>{A.subtitle[lang]}</p>
              </div>
              <button type="button" className="sa-close" data-sa-close
                onClick={close} aria-label={A.close[lang]}>×</button>
            </div>

            <div className="sa-body">
              <form
                className="sa-ask"
                onSubmit={(e) => { e.preventDefault(); ask(question); }}
              >
                <label className="sa-sr" htmlFor="sa-q">{A.askLabel[lang]}</label>
                <input
                  id="sa-q" type="text" value={question} autoComplete="off"
                  placeholder={A.askPlaceholder[lang]}
                  onChange={(e) => setQuestion(e.target.value)}
                />
                <button type="submit" className="sa-btn">{A.ask[lang]}</button>
              </form>

              <div className="sa-chips" role="group" aria-label={A.askLabel[lang]}>
                {chip(A.chips.find[lang], lang === 'ar' ? 'شقة' : lang === 'en' ? 'apartment for 2 guests' : lang === 'es' ? 'apartamento para 2 huéspedes' : 'appartement pour 2 voyageurs')}
                {chip(A.chips.parking[lang], 'parking')}
                {chip(A.chips.cancellation[lang], lang === 'ar' ? 'إلغاء' : lang === 'es' ? 'cancelación' : lang === 'en' ? 'cancellation' : 'annulation')}
                {chip(A.chips.wifi[lang], 'wifi')}
                <button type="button" className="sa-chip"
                  onClick={() => datesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
                  {A.chips.dates[lang]}
                </button>
              </div>

              {answer && (
                <div className="sa-answer" role="status">
                  <p>{answer.text}</p>
                  <a className="sa-answer-wa" href={waHref(A.waGeneral[lang])}
                    target="_blank" rel="noopener noreferrer"
                    onClick={() => trackFirstPartyEvent('whatsapp_click', { location: 'assistant_answer', lang })}>
                    <WhatsAppIcon size={16} /> {A.askWhatsApp[lang]}
                  </a>
                </div>
              )}

              <fieldset className="sa-filters">
                <legend>{A.filtersTitle[lang]}</legend>
                <label>{A.guests[lang]}
                  <select
                    value={filters.guests ?? ''}
                    onChange={(e) => { setAnswer(null); setFilters({ ...filters, guests: e.target.value ? Number(e.target.value) : null }); }}
                  >
                    <option value="">{A.any[lang]}</option>
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </label>
                <label>{A.bedrooms[lang]}
                  <select
                    value={filters.bedrooms ?? ''}
                    onChange={(e) => { setAnswer(null); setFilters({ ...filters, bedrooms: e.target.value ? Number(e.target.value) : null }); }}
                  >
                    <option value="">{A.any[lang]}</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                  </select>
                </label>
                <label>{A.budget[lang]}
                  <select
                    value={filters.maxBudgetMad ?? ''}
                    onChange={(e) => { setAnswer(null); setFilters({ ...filters, maxBudgetMad: e.target.value ? Number(e.target.value) : null }); }}
                  >
                    <option value="">{A.any[lang]}</option>
                    {[500, 550, 600, 650, 700].map((n) => <option key={n} value={n}>{n} MAD</option>)}
                  </select>
                </label>
                <label>{A.building[lang]}
                  <select
                    value={filters.building ?? ''}
                    onChange={(e) => { setAnswer(null); setFilters({ ...filters, building: (e.target.value || null) as BuildingKey | null }); }}
                  >
                    <option value="">{A.any[lang]}</option>
                    <option value="idrissia">{A.idrissia[lang]}</option>
                    <option value="bendiban">{A.bendiban[lang]}</option>
                  </select>
                </label>
              </fieldset>

              <div className="sa-dates" ref={datesRef}>
                <h3>{A.datesTitle[lang]}</h3>
                <div className="sa-dates-row">
                  <label>{A.checkIn[lang]}
                    <input type="date" value={checkIn} onChange={(e) => { setCheckIn(e.target.value); setAvail(null); }} />
                  </label>
                  <label>{A.checkOut[lang]}
                    <input type="date" value={checkOut} min={checkIn || undefined}
                      onChange={(e) => { setCheckOut(e.target.value); setAvail(null); }} />
                  </label>
                  <button type="button" className="sa-btn" onClick={checkDates}
                    disabled={availState === 'loading'}>
                    {availState === 'loading' ? A.checking[lang] : A.checkDates[lang]}
                  </button>
                </div>
                {availState === 'error' && <p className="sa-error" role="alert">{A.datesError[lang]}</p>}
              </div>

              <p className="sa-count">{fill(A.results[lang], { n: displayed.length })}</p>
              {!answer?.slugs && filtered.excludedUnknownPrice > 0 && (
                <p className="sa-note">
                  {fill(A.excludedUnknownPrice[lang], { n: filtered.excludedUnknownPrice })}
                </p>
              )}
              {displayed.length === 0 && <p className="sa-note">{A.noResults[lang]}</p>}

              <ul className="sa-cards">
                {displayed.map((u) => {
                  const av = avail?.[u.slug];
                  return (
                    <li key={u.slug} className="sa-card">
                      {u.photo && (
                        <span className="sa-card-media">
                          <LuxImage src={u.photo} alt={u.name} sizes="(max-width: 640px) 96px, 128px" />
                        </span>
                      )}
                      <div className="sa-card-main">
                        <h3>{u.name}</h3>
                        <p className="sa-spec">{specLine(u)}</p>
                        {u.character && <p className="sa-char">{u.character}</p>}
                        <p className="sa-price">
                          {u.priceMad != null
                            ? fill(A.priceIndicative[lang], { price: u.priceMad }) +
                              (u.priceUnverified ? ` (${A.priceUnverified[lang]})` : '')
                            : A.priceOnDates[lang]}
                        </p>
                        <p className="sa-rating">{ratingLine(u)}</p>
                        {av && (
                          <p className={av.available ? 'sa-avail ok' : 'sa-avail no'}>
                            {av.available ? A.availableOnDates[lang] : A.unavailableOnDates[lang]}
                            {av.available && av.totalMad != null && (
                              <> {fill(A.totalEstimate[lang], { n: av.nights, total: av.totalMad })}</>
                            )}
                          </p>
                        )}
                        <div className="sa-card-actions">
                          <a className="sa-link" href={localePath(lang, `/appartements/${u.slug}`)}>
                            {A.view[lang]}
                          </a>
                          <button type="button" className="sa-btn small" onClick={() => bookAction(u)}>
                            {A.book[lang]} {u.name}
                          </button>
                          <a className="sa-link wa"
                            href={waHref(fill(A.waMessage[lang], { name: u.name }))}
                            target="_blank" rel="noopener noreferrer"
                            onClick={() => trackFirstPartyEvent('whatsapp_click', { location: 'assistant_card', unit: u.slug, lang })}>
                            <WhatsAppIcon size={15} /> {A.whatsapp[lang]}
                          </a>
                          <button type="button" className="sa-link"
                            aria-pressed={compare.includes(u.slug)}
                            onClick={() => toggleCompare(u.slug)}>
                            {compare.includes(u.slug) ? A.comparing[lang] : A.compare[lang]}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="sa-compare">
                <h3>{A.compareTitle[lang]}</h3>
                {compareUnits.length < 2
                  ? <p className="sa-note">{A.compareHint[lang]}</p>
                  : (
                    <>
                      <div className="sa-table-wrap">
                        <table>
                          <thead>
                            <tr><th scope="col"><span className="sa-sr">{A.compareTitle[lang]}</span></th>
                              {compareUnits.map((u) => <th key={u.slug} scope="col">{u.name}</th>)}
                            </tr>
                          </thead>
                          <tbody>
                            {compareRows.map((row) => (
                              <tr key={row.label}>
                                <th scope="row">{row.label}</th>
                                {compareUnits.map((u) => <td key={u.slug}>{row.value(u)}</td>)}
                              </tr>
                            ))}
                            <tr>
                              <th scope="row"><span className="sa-sr">{A.book[lang]}</span></th>
                              {compareUnits.map((u) => (
                                <td key={u.slug}>
                                  <button type="button" className="sa-btn small" onClick={() => bookAction(u)}>
                                    {A.book[lang]}
                                  </button>
                                </td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <button type="button" className="sa-link" onClick={() => setCompare([])}>
                        {A.clearCompare[lang]}
                      </button>
                    </>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
