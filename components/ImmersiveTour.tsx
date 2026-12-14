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
//
// Smoothness pass (2026-12-13, user: «خصوم صور يدوزو بسلاسة»):
// - Scroll choreography writes styles DIRECTLY to layer refs inside
//   one rAF loop — zero React re-renders per scroll frame (the old
//   setState-per-frame re-rendered the whole section incl. cards).
// - Damped progress: displayed progress eases toward the scroll
//   target (frame-rate-independent exponential damping), so chunky
//   touch scroll / wheel steps melt into a continuous glide.
// - NO animated blur/filter anywhere (full-screen blur repaint is
//   the classic low-end Android jank source). Cinematic depth now
//   comes from transform/opacity only + a charcoal "veil" whose
//   opacity peaks mid-crossfade.
// - Opener/living/room images are preloaded AND decode()d before
//   they can appear (IntersectionObserver, 900px ahead; viewer
//   neighbours; card hover/focus/touch), so no pop-in mid-fade.
// - Viewer rooms crossfade (previous layer fades out under the new
//   one) and swipe drags follow the finger with a spring-back.
// - Hidden layers get visibility:hidden so the compositor only
//   carries what is actually on screen.
import { useCallback, useEffect, useRef, useState } from 'react';
import LuxImage, { webpVariant } from './LuxImage';
import { WhatsAppIcon } from './Chrome';
import type { TourData } from '@/lib/tour';
import './immersive-tour.css';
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
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const easeInOut = (x: number) => { const c = clamp01(x); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };

/** Preload + decode the exact WebP variant the <img srcset sizes=100vw>
 *  will pick, so the bitmap is ready before any crossfade starts. */
function warmImage(url: string) {
  if (!url.startsWith('/media/')) return;
  const img = new Image();
  img.srcset = [480, 828, 1280, 1600].map((w) => `${webpVariant(url, w)} ${w}w`).join(', ');
  img.sizes = '100vw';
  img.src = webpVariant(url, 828);
  img.decode?.().catch(() => { /* decode is best-effort warm-up */ });
}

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
  const [reduced, setReduced] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);
  const [prevViewer, setPrevViewer] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; t: number; dx: number; active: boolean } | null>(null);
  const viewerMediaRef = useRef<HTMLDivElement>(null);
  const prevTimer = useRef<number>(0);

  // Stage layer refs — mutated directly, never through React state.
  const wrapRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLDivElement>(null);
  const livingRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const openerCaptionRef = useRef<HTMLParagraphElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /** Paint one choreography frame. transform/opacity/visibility only. */
  const applyStage = useCallback((p: number) => {
    const opener = openerRef.current;
    const living = livingRef.current;
    if (!opener || !living) return;
    // Opener: slow push-in (scale 1→2.1) while the living room
    // crossfades in over it, settling 1.28→1.00. Long, overlapping
    // fades (0.40→0.72) read as one continuous move, not a cut.
    const push = easeInOut(p / 0.7);
    const fade = smooth((p - 0.4) / 0.32);
    const settle = easeInOut((p - 0.4) / 0.6);
    opener.style.transform = `translate3d(0,0,0) scale(${(1 + push * 1.1).toFixed(4)})`;
    opener.style.opacity = (1 - fade).toFixed(3);
    opener.style.visibility = fade >= 0.999 ? 'hidden' : 'visible';
    living.style.transform = `translate3d(0,0,0) scale(${(1.28 - settle * 0.28).toFixed(4)})`;
    living.style.opacity = fade.toFixed(3);
    living.style.visibility = fade <= 0.001 ? 'hidden' : 'visible';
    // Charcoal veil peaks mid-crossfade — depth without blur.
    if (veilRef.current) {
      veilRef.current.style.opacity = (Math.sin(fade * Math.PI) * 0.3).toFixed(3);
    }
    const intro = 1 - smooth(p / 0.3);
    if (introRef.current) introRef.current.style.opacity = intro.toFixed(3);
    if (openerCaptionRef.current) openerCaptionRef.current.style.opacity = intro.toFixed(3);
    if (captionRef.current) captionRef.current.style.opacity = smooth((p - 0.7) / 0.25).toFixed(3);
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
  }, []);

  // Scroll-through: damped rAF loop, active only while the stage is
  // near the viewport. Geometry is cached (no layout reads per frame).
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (reduced) { applyStage(1); return; }
    let raf = 0;
    let current = -1; // -1 = uninitialised, snap on first frame
    let target = 0;
    let lastT = 0;
    let near = false;
    let geoTop = 0;
    let geoTotal = 1;
    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      geoTop = rect.top + window.scrollY;
      geoTotal = Math.max(1, wrap.offsetHeight - window.innerHeight);
    };
    const readTarget = () => { target = clamp01((window.scrollY - geoTop) / geoTotal); };
    const frame = (t: number) => {
      raf = 0;
      const dt = lastT ? Math.min(64, t - lastT) : 16.7;
      lastT = t;
      if (current < 0) current = target;
      // Frame-rate-independent damping (tau ≈ 95ms): buttery glide
      // that still tracks the finger closely.
      const k = 1 - Math.exp(-dt / 95);
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) current = target;
      applyStage(current);
      if (near || current !== target) raf = requestAnimationFrame(frame);
      else lastT = 0;
    };
    const kick = () => { if (!raf) { lastT = 0; raf = requestAnimationFrame(frame); } };
    const onScroll = () => { readTarget(); kick(); };
    const onResize = () => { measure(); readTarget(); kick(); };
    measure();
    readTarget();
    current = target;
    applyStage(current);
    const io = new IntersectionObserver((entries) => {
      near = entries.some((e) => e.isIntersecting);
      wrap.classList.toggle('it-active', near);
      if (near) { measure(); readTarget(); kick(); }
    }, { rootMargin: '25% 0px 25% 0px' });
    io.observe(wrap);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced, applyStage]);

  // Warm stage + first room bitmaps well before they can appear.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      warmImage(tour.opener.url);
      warmImage(tour.living.url);
      tour.rooms.slice(0, 2).forEach((r) => warmImage(r.url));
    }, { rootMargin: '900px 0px' });
    io.observe(wrap);
    return () => io.disconnect();
  }, [tour]);

  const goTo = useCallback((next: number) => {
    setViewer((v) => {
      if (v == null || v === next) return v;
      setPrevViewer(v);
      window.clearTimeout(prevTimer.current);
      prevTimer.current = window.setTimeout(() => setPrevViewer(null), 600);
      return next;
    });
  }, []);
  const step = useCallback((d: 1 | -1) => {
    setViewer((v) => {
      if (v == null) return v;
      const next = (v + d + tour.rooms.length) % tour.rooms.length;
      setPrevViewer(v);
      window.clearTimeout(prevTimer.current);
      prevTimer.current = window.setTimeout(() => setPrevViewer(null), 600);
      return next;
    });
  }, [tour.rooms.length]);

  const openViewer = (i: number, from: HTMLElement) => {
    returnFocusRef.current = from;
    setPrevViewer(null);
    setViewer(i);
  };
  const closeViewer = useCallback(() => {
    setViewer(null);
    setPrevViewer(null);
    returnFocusRef.current?.focus();
  }, []);

  // Viewer: scroll lock, focus trap, keyboard (RTL-aware arrows),
  // neighbour preload+decode so the next crossfade never pops in.
  useEffect(() => {
    if (viewer == null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector<HTMLElement>('[data-it-close]')?.focus();
    for (const d of [-1, 1]) {
      const n = tour.rooms[(viewer + d + tour.rooms.length) % tour.rooms.length];
      if (n) warmImage(n.url);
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

  // Finger-following swipe: media tracks the drag (resisted), then
  // either advances (distance or velocity) or springs back.
  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, active: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    const media = viewerMediaRef.current;
    if (!drag || !media || reduced) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      drag.active = true;
      media.classList.remove('it-spring');
    }
    drag.dx = dx;
    media.style.transform = `translate3d(${(dx * 0.55).toFixed(1)}px,0,0) scale(0.995)`;
    media.style.opacity = String(1 - Math.min(0.35, Math.abs(dx) / 900));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    const media = viewerMediaRef.current;
    dragRef.current = null;
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dt = Math.max(1, performance.now() - drag.t);
    const velocity = Math.abs(dx) / dt;
    if (media && drag.active) {
      media.classList.add('it-spring');
      media.style.transform = '';
      media.style.opacity = '';
    }
    if (Math.abs(dx) > 48 || (Math.abs(dx) > 24 && velocity > 0.45)) {
      step((dx < 0) !== rtl ? 1 : -1);
    }
  };

  return (
    <section className="it-tour" aria-label={`${S.eyebrow[lang]} — ${unitName}`}>
      <div className={`it-stage-wrap${reduced ? ' it-static' : ''}`} ref={wrapRef}>
        <div className="it-stage">
          <div
            className="it-layer" ref={livingRef} aria-hidden="true"
            style={{ opacity: 0, visibility: 'hidden', transform: 'translate3d(0,0,0) scale(1.28)' }}
          >
            <LuxImage src={tour.living.url} alt={tour.living.alt} sizes="100vw" />
          </div>
          <div className="it-layer" ref={openerRef} aria-hidden="true">
            <LuxImage src={tour.opener.url} alt={tour.opener.alt} sizes="100vw" />
          </div>
          <div className="it-veil" ref={veilRef} aria-hidden="true" style={{ opacity: 0 }} />
          <div className="it-scrim" aria-hidden="true" />
          <div className="it-progress" aria-hidden="true">
            <span ref={progressRef} style={{ transform: 'scaleX(0)' }} />
          </div>
          <div className="it-intro" ref={introRef}>
            <p className="it-eyebrow">{S.eyebrow[lang]}</p>
            <h2 className="it-title">{fill(S.title[lang], unitName)}</h2>
            <p className="it-cue">{S.scrollCue[lang]}<span className="it-cue-line" aria-hidden="true" /></p>
          </div>
          <p className="it-caption" ref={captionRef} style={{ opacity: 0 }}>
            {tour.living.label} — {unitName}
          </p>
          <p className="it-opener-caption" ref={openerCaptionRef}>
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
                onPointerEnter={() => warmImage(room.url)}
                onFocus={() => warmImage(room.url)}
                onTouchStart={() => warmImage(room.url)}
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
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="it-viewer-media" ref={viewerMediaRef}>
            {prevViewer != null && prevViewer !== viewer && (
              <div className="it-viewer-layer it-viewer-out" key={`out-${prevViewer}`} aria-hidden="true">
                <LuxImage src={tour.rooms[prevViewer].url} alt="" sizes="100vw" />
              </div>
            )}
            <div className="it-viewer-layer it-viewer-in" key={`in-${viewer}`}>
              <LuxImage src={tour.rooms[viewer].url} alt={tour.rooms[viewer].alt} sizes="100vw" />
            </div>
          </div>
          <div className="it-scrim" aria-hidden="true" />
          <button type="button" className="it-vbtn it-vclose" data-it-close onClick={closeViewer} aria-label={S.close[lang]}>×</button>
          <button type="button" className="it-vbtn it-vprev" onClick={() => step(-1)} aria-label={S.prev[lang]}>{rtl ? '→' : '←'}</button>
          <button type="button" className="it-vbtn it-vnext" onClick={() => step(1)} aria-label={S.next[lang]}>{rtl ? '←' : '→'}</button>
          <p className="it-viewer-caption" key={`cap-${viewer}`}>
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
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
