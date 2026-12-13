'use client';

// Immersive luxury apartment tour (2026-12-13) — embedded section on
// the existing apartment page, ported from the approved prototype
// (scroll exterior→glass→living crossfade, room cards, fullscreen
// walk-in viewer) and production-hardened: real classified photos
// only (lib/tour), WebP srcset via LuxImage, lazy room images (the
// apartment hero stays the LCP), 4 languages + RTL, focus trap,
// swipe/keyboard, prefers-reduced-motion static fallback.
// Final CTA scrolls to the EXISTING booking panel (same apartment,
// same validation); WhatsApp stays the alternative. No new route,
// no SEO surface change.
import { useCallback, useEffect, useRef, useState } from 'react';
import LuxImage, { webpVariant } from './LuxImage';
import { WhatsAppIcon } from './Chrome';
import type { TourData } from '@/lib/tour';
import type { Lang } from '@/lib/i18n';

type Tri = Record<Lang, string>;
const tri = (fr: string, en: string, ar: string, es: string): Tri => ({ fr, en, ar, es });

const S = {
  eyebrow: tri('Visite immersive', 'Immersive tour', 'جولة غامرة', 'Visita inmersiva'),
  title: tri('Entrez dans {name}', 'Step inside {name}', 'ادخلوا إلى {name}', 'Entre en {name}'),
  scrollCue: tri('Faites défiler pour entrer', 'Scroll to enter', 'مرروا للدخول', 'Desplácese para entrar'),
  chooseRoom: tri('Choisissez une pièce', 'Choose a room', 'اختاروا غرفة', 'Elija una estancia'),
  enter: tri('Entrer', 'Enter', 'ادخلوا', 'Entrar'),
  close: tri('Fermer', 'Close', 'إغلاق', 'Cerrar'),
  prev: tri('Pièce précédente', 'Previous room', 'الغرفة السابقة', 'Estancia anterior'),
  next: tri('Pièce suivante', 'Next room', 'الغرفة التالية', 'Estancia siguiente'),
  reserve: tri('Réserver {name}', 'Book {name}', 'احجزوا {name}', 'Reservar {name}'),
  whatsapp: tri('Demander sur WhatsApp', 'Ask on WhatsApp', 'اسألوا عبر واتساب', 'Preguntar por WhatsApp'),
  realPhotos: tri(
    'Photos réelles de cet appartement, pièce par pièce.',
    'Real photos of this apartment, room by room.',
    'صور حقيقية لهذه الشقة، غرفة بغرفة.',
    'Fotos reales de este apartamento, estancia por estancia.'),
};
const fill = (s: string, name: string) => s.replace('{name}', name);
const smooth = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

export default function ImmersiveTour({
  tour, lang, unitName, whatsappHref, priceText,
}: {
  tour: TourData;
  lang: Lang;
  unitName: string;
  whatsappHref: string;
  priceText: string;
}) {
  const rtl = lang === 'ar';
  const stageRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const swipeX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Scroll-through: rAF-throttled passive listener, transform/opacity
  // + capped blur only. Skipped entirely under reduced motion.
  useEffect(() => {
    if (reduced) { setProgress(1); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      setProgress(p);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const openViewer = (i: number, from: HTMLElement) => {
    returnFocusRef.current = from;
    setViewer(i);
  };
  const closeViewer = useCallback(() => {
    setViewer(null);
    returnFocusRef.current?.focus();
  }, []);
  const step = useCallback((d: 1 | -1) => {
    setViewer((v) => (v == null ? v : (v + d + tour.rooms.length) % tour.rooms.length));
  }, [tour.rooms.length]);

  // Viewer: scroll lock, focus trap, keyboard (RTL-aware arrows),
  // neighbour preload at viewer size only.
  useEffect(() => {
    if (viewer == null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector<HTMLElement>('[data-it-close]')?.focus();
    for (const d of [-1, 1]) {
      const n = tour.rooms[(viewer + d + tour.rooms.length) % tour.rooms.length];
      if (n && n.url.startsWith('/media/')) {
        const img = new Image();
        // Highest real quality for this screen without forcing the
        // largest file on mobile: pick by viewport × DPR (sources cap
        // at 1440px wide; the 1600 descriptor is the clamped original).
        const need = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
        img.src = webpVariant(n.url, need > 1280 ? 1600 : need > 828 ? 1280 : 828);
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeViewer();
      else if (e.key === 'ArrowRight') step(rtl ? -1 : 1);
      else if (e.key === 'ArrowLeft') step(rtl ? 1 : -1);
      else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, a[href], [tabindex]:not([tabindex="-1"])');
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
  }, [viewer, closeViewer, step, rtl, tour.rooms]);

  const goBooking = () => {
    const panel = document.querySelector('.booking-panel');
    if (!panel) return;
    panel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(
      () => panel.querySelector<HTMLElement>('input, select, button')?.focus({ preventScroll: true }),
      reduced ? 0 : 650);
  };

  // Stage choreography (prototype parity, gentler): opener zooms +
  // blurs away 0→0.62, living crossfades in 0.42→0.72 and settles.
  const p = progress;
  const openerStyle: React.CSSProperties = reduced ? { opacity: 0 } : {
    transform: `scale(${1 + smooth(p / 0.62) * 1.6})`,
    filter: `blur(${(smooth(p / 0.62) * 6).toFixed(1)}px) brightness(${1 - smooth(p / 0.62) * 0.25})`,
    opacity: 1 - smooth((p - 0.42) / 0.3),
  };
  const livingStyle: React.CSSProperties = reduced ? { opacity: 1 } : {
    transform: `scale(${1.35 - smooth((p - 0.42) / 0.58) * 0.35})`,
    filter: `blur(${((1 - smooth((p - 0.42) / 0.58)) * 5).toFixed(1)}px)`,
    opacity: smooth((p - 0.42) / 0.3),
  };
  const introOpacity = reduced ? 0 : 1 - smooth(p / 0.3);
  const captionOpacity = reduced ? 1 : smooth((p - 0.68) / 0.25);

  return (
    <section className="it-tour" aria-label={`${S.eyebrow[lang]} — ${unitName}`}>
      <div className={`it-stage-wrap${reduced ? ' it-static' : ''}`} ref={stageRef}>
        <div className="it-stage">
          <div className="it-layer" style={livingStyle} aria-hidden={p < 0.5}>
            <LuxImage src={tour.living.url} alt={tour.living.alt} sizes="100vw" />
          </div>
          <div className="it-layer" style={openerStyle} aria-hidden={p >= 0.5}>
            <LuxImage src={tour.opener.url} alt={tour.opener.alt} sizes="100vw" />
          </div>
          <div className="it-scrim" aria-hidden="true" />
          <div className="it-progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${reduced ? 1 : p})` }} />
          </div>
          <div className="it-intro" style={{ opacity: introOpacity }} aria-hidden={introOpacity < 0.05}>
            <p className="it-eyebrow">{S.eyebrow[lang]}</p>
            <h2 className="it-title">{fill(S.title[lang], unitName)}</h2>
            <p className="it-cue">{S.scrollCue[lang]}<span className="it-cue-line" aria-hidden="true" /></p>
          </div>
          <p className="it-caption" style={{ opacity: captionOpacity }}>
            {tour.living.label} — {unitName}
          </p>
          <p className="it-opener-caption" style={{ opacity: introOpacity }}>
            {tour.opener.label} — {unitName}
          </p>
        </div>
      </div>

      <div className="it-rooms wrap">
        <p className="it-eyebrow it-rooms-eyebrow">{S.chooseRoom[lang]}</p>
        <p className="it-rooms-note">{S.realPhotos[lang]}</p>
        <ul className="it-cards">
          {tour.rooms.map((room, i) => (
            <li key={room.room}>
              <button
                type="button"
                className="it-card"
                onClick={(e) => openViewer(i, e.currentTarget)}
                aria-label={`${S.enter[lang]} — ${room.label}, ${unitName}`}
              >
                <span className="it-card-media">
                  <LuxImage src={room.url} alt={room.alt} sizes="(max-width: 720px) 50vw, 320px" />
                </span>
                <span className="it-card-shade" aria-hidden="true" />
                <span className="it-card-label">{room.label}</span>
                <span className="it-card-enter">{S.enter[lang]} {rtl ? '←' : '→'}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="it-end">
          <p className="it-end-price">{priceText}</p>
          <div className="it-end-ctas">
            <button type="button" className="btn it-reserve" onClick={goBooking}>
              {fill(S.reserve[lang], unitName)}
            </button>
            <a className="btn wa" href={whatsappHref} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={18} /> {S.whatsapp[lang]}
            </a>
          </div>
        </div>
      </div>

      {viewer != null && (
        <div
          className="it-viewer"
          role="dialog"
          aria-modal="true"
          aria-label={`${tour.rooms[viewer].label} — ${unitName}`}
          ref={dialogRef}
          onPointerDown={(e) => { swipeX.current = e.clientX; }}
          onPointerUp={(e) => {
            if (swipeX.current == null) return;
            const dx = e.clientX - swipeX.current;
            swipeX.current = null;
            if (Math.abs(dx) > 56) step((dx < 0) !== rtl ? 1 : -1);
          }}
        >
          <div className="it-viewer-media" key={tour.rooms[viewer].url}>
            <LuxImage src={tour.rooms[viewer].url} alt={tour.rooms[viewer].alt} sizes="100vw" />
          </div>
          <div className="it-scrim" aria-hidden="true" />
          <button type="button" className="it-vbtn it-vclose" data-it-close onClick={closeViewer} aria-label={S.close[lang]}>×</button>
          <button type="button" className="it-vbtn it-vprev" onClick={() => step(-1)} aria-label={S.prev[lang]}>{rtl ? '→' : '←'}</button>
          <button type="button" className="it-vbtn it-vnext" onClick={() => step(1)} aria-label={S.next[lang]}>{rtl ? '←' : '→'}</button>
          <p className="it-viewer-caption">
            {tour.rooms[viewer].label} — {unitName}
            <span className="it-viewer-count" dir="ltr">{viewer + 1} / {tour.rooms.length}</span>
          </p>
          <div className="it-dots">
            {tour.rooms.map((room, i) => (
              <button
                key={room.room}
                type="button"
                className={`it-dot${i === viewer ? ' it-dot-on' : ''}`}
                aria-label={`${room.label} — ${unitName}`}
                aria-current={i === viewer || undefined}
                onClick={() => setViewer(i)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
