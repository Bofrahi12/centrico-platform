'use client';

// Premium gallery v2 + Vision 3.0 transitions: editorial mosaic
// (1 large + 2 stacked + "view all"), fullscreen lightbox with
// click/double-tap zoom, pinch zoom, drag pan, keyboard navigation,
// focus trap + focus return, room captions and a filmstrip. Photo
// changes crossfade/scale in the navigation direction (v3- classes,
// reduced-motion safe via the CSS lane); next/prev neighbours are
// preloaded at lightbox size in both mosaic and lightbox. Real photos
// only; captions come from the documented room classification
// (lib/editorial). Images via next/image with sizes.
import {
  useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent,
} from 'react';
import LuxImage from './LuxImage';
import { displayName, trackFirstPartyEvent } from './format';
import { ROOM_LABELS, luxClient as lux, roomCaption, type RoomKey } from '@/lib/editorial-client';
import type { OrderedPhoto } from '@/lib/editorial';
import { localizeUnitName, tpl, type Lang } from '@/lib/i18n/client';
import type { Dict } from '@/lib/i18n/dict';

export interface GalleryPhoto { url: string; alt: string; room?: OrderedPhoto['room'] }

export default function Gallery({
  photos, name, lang = 'fr', initialIndex = 0, unitSlug, unitStrings,
}: { photos: GalleryPhoto[]; name: string; lang?: Lang; initialIndex?: number; unitSlug?: string; unitStrings: Dict['unit'] }) {
  const [active, setActive] = useState(() =>
    photos.length ? Math.min(Math.max(initialIndex, 0), photos.length - 1) : 0);
  // Navigation direction for the v3 fade/scale transition classes.
  const [dir, setDir] = useState<1 | -1>(1);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [roomFilter, setRoomFilter] = useState<RoomKey | 'all'>('all');
  const thumbsRef = useRef<HTMLDivElement>(null);
  // Visible-motion pass: mosaic auto-advance (paused by hover/focus,
  // lightbox, hidden tab, reduced-motion, and for 20s after any
  // manual navigation so the guest always wins).
  const lastInteract = useRef(0);
  const hoverRef = useRef(false);
  const [autoCycle, setAutoCycle] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const t = { unit: unitStrings };
  const total = photos.length;

  const rootRef = useRef<HTMLDivElement>(null);
  const inViewRef = useRef(true);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchDist = useRef<number | null>(null);
  const dragStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const swipeX = useRef<number | null>(null);
  // Mosaic swipe: start point of the active pointer on the main image
  // plus a click-suppression flag so a swipe never also opens the
  // lightbox (tap-to-open stays intact below the threshold).
  const mosaicSwipe = useRef<{ id: number; x: number; y: number; fired: boolean } | null>(null);
  const suppressMosaicClickUntil = useRef(0);

  const resetZoom = useCallback(() => { setZoom(1); setPan({ x: 0, y: 0 }); }, []);
  // Room chips truly filter navigation: next/prev/auto-advance cycle
  // only through the selected room's photos ('all' = whole gallery).
  const visibleIdx = roomFilter === 'all'
    ? photos.map((_, i) => i)
    : photos.flatMap((ph, i) => (ph.room === roomFilter ? [i] : []));
  const stepIn = useCallback((a: number, d: number) => {
    if (visibleIdx.length === 0) return a;
    const pos = visibleIdx.indexOf(a);
    if (pos === -1) return visibleIdx[0];
    return visibleIdx[(pos + d + visibleIdx.length) % visibleIdx.length];
  }, [visibleIdx.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = useCallback((d: number) => {
    lastInteract.current = Date.now();
    setDir(d >= 0 ? 1 : -1);
    setActive((a) => stepIn(a, d));
    resetZoom();
  }, [stepIn, resetZoom]);
  const goTo = useCallback((i: number) => {
    lastInteract.current = Date.now();
    setDir(i >= active ? 1 : -1);
    setActive(i);
    resetZoom();
  }, [active, resetZoom]);

  const openAt = useCallback((i: number, trigger?: HTMLElement | null) => {
    returnFocusRef.current = trigger ?? (document.activeElement as HTMLElement | null);
    trackFirstPartyEvent('gallery_open', { lang, unit: unitSlug, location: 'unit_gallery' });
    goTo(i);
    setOpen(true);
  }, [goTo, lang, unitSlug]);

  const close = useCallback(() => {
    setOpen(false);
    resetZoom();
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    returnFocusRef.current?.focus?.();
  }, [resetZoom]);

  // Keyboard + focus trap + body lock while the lightbox is open.
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>('.lb-close')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'Tab' && dialog) {
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])'),
        ).filter((el) => !el.hasAttribute('disabled'));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, go, close]);

  const current = photos[Math.min(active, Math.max(total - 1, 0))] as GalleryPhoto | undefined;
  const caption = roomCaption(lang, current?.room ?? null, name);
  const alt = current?.room
    ? caption
    : localizeUnitName(lang, displayName(current?.alt || name));
  const counter = tpl(t.unit.galleryCounter, { n: active + 1, total });
  const mosaicSide = total > 1
    ? [1, 2].slice(0, Math.min(2, total - 1)).map((off) => {
        const idx = (active + off) % total;
        return { photo: photos[idx], idx };
      })
    : [];
  // Neighbours preloaded at lightbox size so opening / stepping is
  // instant; deduped when total is 2 (next === prev).
  const neighbourIdx = total > 1
    ? Array.from(new Set([(active + 1) % total, (active - 1 + total) % total]))
    : [];

  const roomsPresent = Array.from(
    new Set(photos.map((ph) => ph.room).filter(Boolean)),
  ) as RoomKey[];
  const pickRoom = (room: RoomKey | 'all') => {
    setRoomFilter(room);
    if (room !== 'all') {
      const idx = photos.findIndex((ph) => ph.room === room);
      if (idx >= 0) goTo(idx);
    }
  };

  // Keep the active thumb visible in the strip — but never on mount:
  // scrollIntoView would yank the whole page down to the gallery.
  const firstThumbSync = useRef(true);
  useEffect(() => {
    if (firstThumbSync.current) { firstThumbSync.current = false; return; }
    thumbsRef.current
      ?.querySelector<HTMLElement>('button.active')
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [active]);

  // Pause auto-advance while the gallery is offscreen (IO gate).
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { inViewRef.current = e.isIntersecting; }),
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (total < 2 || open) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible' || hoverRef.current) return;
      if (!inViewRef.current) return;
      if (Date.now() - lastInteract.current < 20000) return;
      setDir(1);
      setActive((a) => stepIn(a, 1));
      setAutoCycle((c) => c + 1);
    }, 5500);
    return () => window.clearInterval(id);
  }, [total, open, autoCycle, stepIn]);

  // Early return AFTER all hooks (rules of hooks).
  if (total === 0 || !current) return null;

  const toggleZoom = () => {
    if (zoom > 1) resetZoom();
    else setZoom(2);
  };

  const onPointerDown = (e: RPointerEvent) => {
    // Capture the pointer on the stage: without it the browser starts
    // a native image drag on the first real-mouse move, pointermove
    // stops firing, and pan freezes after one step. Capture also
    // keeps move/up flowing to the stage outside its bounds.
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values());
      pinchDist.current = Math.hypot(a.x - b.x, a.y - b.y);
      dragStart.current = null;
      swipeX.current = null;
    } else if (zoom > 1) {
      dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    } else {
      swipeX.current = e.clientX;
    }
  };
  const onPointerMove = (e: RPointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    // Mouse released outside capture (missed pointerup): end the drag
    // instead of panning on hover.
    if (e.pointerType === 'mouse' && e.buttons === 0 && dragStart.current) {
      dragStart.current = null;
      pointers.current.delete(e.pointerId);
      return;
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinchDist.current) {
      const [a, b] = Array.from(pointers.current.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      setZoom((z) => Math.min(3.5, Math.max(1, z * (d / pinchDist.current!))));
      pinchDist.current = d;
    } else if (dragStart.current) {
      setPan({
        x: dragStart.current.panX + (e.clientX - dragStart.current.x),
        y: dragStart.current.panY + (e.clientY - dragStart.current.y),
      });
    }
  };
  const onPointerUp = (e: RPointerEvent) => {
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ }
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchDist.current = null;
    // One finger left after a pinch: rebase the pan drag on it so
    // panning continues from the current pan instead of jumping.
    if (pointers.current.size === 1 && zoom > 1) {
      const [rest] = Array.from(pointers.current.values());
      dragStart.current = { x: rest.x, y: rest.y, panX: pan.x, panY: pan.y };
      return;
    }
    if (dragStart.current) { dragStart.current = null; return; }
    if (swipeX.current != null && zoom === 1) {
      const dx = e.clientX - swipeX.current;
      if (Math.abs(dx) > 56) go(dx < 0 ? 1 : -1);
    }
    swipeX.current = null;
  };

  // Mosaic main-image swipe (touch + mouse drag): horizontal-dominant
  // movement past the threshold steps prev/next via go() — which also
  // stamps lastInteract, pausing auto-advance for 20s. A plain tap
  // (below threshold) still opens the lightbox; the click that follows
  // a fired swipe is suppressed. touch-action:pan-y (inline below)
  // leaves vertical page scroll to the browser while horizontal
  // moves keep arriving as pointer events.
  const onMosaicPointerDown = (e: RPointerEvent) => {
    if (total < 2 || !e.isPrimary) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
    mosaicSwipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY, fired: false };
  };
  const onMosaicPointerMove = (e: RPointerEvent) => {
    const s = mosaicSwipe.current;
    if (!s || s.id !== e.pointerId || s.fired) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      s.fired = true;
      suppressMosaicClickUntil.current = Date.now() + 400;
      go(dx < 0 ? 1 : -1);
    }
  };
  const onMosaicPointerEnd = (e: RPointerEvent) => {
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ }
    if (mosaicSwipe.current?.id === e.pointerId) mosaicSwipe.current = null;
  };

  const requestFullscreen = () => {
    const el = dialogRef.current;
    if (el && document.fullscreenEnabled && !document.fullscreenElement) {
      void el.requestFullscreen().catch(() => undefined);
    }
  };

  return (
    <div
      ref={rootRef}
      className="gallery v3-gallery"
      // min-content of the nowrap chips/thumbs rows must never widen
      // the gallery past its column on mobile (406px overflow audit).
      style={{ minWidth: 0, maxWidth: '100%' }}
      role="group"
      aria-label={tpl(t.unit.galleryAria, { name })}
      onMouseEnter={() => { hoverRef.current = true; }}
      onMouseLeave={() => { hoverRef.current = false; }}
      onFocus={() => { hoverRef.current = true; }}
      onBlur={() => { hoverRef.current = false; }}
    >
      {roomsPresent.length > 1 && (
        <div className="room-tour" style={{ minWidth: 0, maxWidth: '100%' }}>
          <span className="room-tour-label">{lux(lang, 'roomTour')}</span>
          <div className="room-chips" role="group" aria-label={lux(lang, 'roomTour')}>
            <button type="button" className={roomFilter === 'all' ? 'active' : ''}
              aria-pressed={roomFilter === 'all'} onClick={() => pickRoom('all')}>
              {lux(lang, 'allRooms')}
            </button>
            {roomsPresent.map((room) => (
              <button key={room} type="button" className={roomFilter === room ? 'active' : ''}
                aria-pressed={roomFilter === room} onClick={() => pickRoom(room)}>
                {ROOM_LABELS[room][lang]}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="mosaic" style={{ minWidth: 0, maxWidth: '100%' }}>
        <button
          type="button"
          className="mosaic-main"
          style={{ minWidth: 0, touchAction: 'pan-y' }}
          aria-label={`${t.unit.galleryOpen} — ${caption}`}
          onPointerDown={onMosaicPointerDown}
          onPointerMove={onMosaicPointerMove}
          onPointerUp={onMosaicPointerEnd}
          onPointerCancel={onMosaicPointerEnd}
          onDragStart={(e) => e.preventDefault()}
          onClick={(e) => {
            if (Date.now() < suppressMosaicClickUntil.current) return;
            openAt(active, e.currentTarget);
          }}
        >
          <span
            key={current.url}
            className={`v3-mosaic-frame ${dir === 1 ? 'v3-enter-next' : 'v3-enter-prev'}`}
          >
            <LuxImage
              src={current.url}
              alt={alt}
              sizes="(max-width: 960px) 100vw, 780px"
              // No priority: the unit hero already preloads this same
              // cover at 100vw — a second high-priority preload with
              // different sizes double-downloads the LCP image.
            />
          </span>
          {neighbourIdx.map((idx) => (
            <span key={`preload-${photos[idx].url}`} className="lb-preload v3-preload" aria-hidden="true">
              <LuxImage src={photos[idx].url} alt="" sizes="(max-width: 960px) 100vw, 780px" />
            </span>
          ))}
          <span className="mosaic-caption">{caption}</span>
          <span className="gallery-count" dir="ltr" aria-live="polite">{counter}</span>
          {total > 1 && (
            <span className="mx-gallery-progress" aria-hidden="true">
              <span key={`${active}-${autoCycle}`} className="mx-gallery-fill" />
            </span>
          )}
          <span className="gallery-zoom" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3M11 8v6M8 11h6" />
            </svg>
          </span>
        </button>
        {total > 1 && (
          <>
            <button type="button" className="mosaic-nav prev" aria-label={t.unit.galleryPrev}
              onClick={() => go(-1)}>‹</button>
            <button type="button" className="mosaic-nav next" aria-label={t.unit.galleryNext}
              onClick={() => go(1)}>›</button>
          </>
        )}
        {mosaicSide.length > 0 && (
          <div className="mosaic-side">
            {mosaicSide.map(({ photo, idx }, i) => {
              const cap = roomCaption(lang, photo.room ?? null, name);
              return (
                <button
                  key={`${photo.url}-${idx}`}
                  type="button"
                  className="mosaic-cell"
                  aria-label={`${t.unit.galleryOpen} — ${cap}`}
                  onClick={(e) => openAt(idx, e.currentTarget)}
                >
                  <LuxImage src={photo.url} alt={cap} sizes="(max-width: 960px) 50vw, 380px" />
                  <span className="mosaic-caption small-cap">{cap}</span>
                  {i === mosaicSide.length - 1 && total > 3 && (
                    <span className="mosaic-more">{lux(lang, 'viewAllPhotos')} · {total}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Thumbs use role="group": role="listitem" on a button would
          override its button semantics for assistive tech (lane B). */}
      {total > 1 && (
        <div className="thumbs" role="group" ref={thumbsRef} style={{ minWidth: 0, maxWidth: '100%' }} aria-label={tpl(t.unit.galleryAria, { name })}>
          {photos.map((photo, i) => (
            <button
              key={`${photo.url}-${i}`}
              type="button"
              className={`${i === active ? 'active' : ''} ${roomFilter !== 'all' && photo.room !== roomFilter ? 'dim' : ''}`}
              aria-label={`${tpl(t.unit.galleryPhotoAria, { n: i + 1, name })} — ${roomCaption(lang, photo.room ?? null, name)}`}
              aria-pressed={i === active}
              onClick={() => goTo(i)}
            >
              <LuxImage src={photo.url} alt="" sizes="160px" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div
          ref={dialogRef}
          className="lightbox v3-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={tpl(t.unit.galleryAria, { name })}
        >
          <div
            className={`lb-stage ${zoom > 1 ? 'zoomed' : ''}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            // LuxImage renders a plain <img> with no draggable prop:
            // block the native HTML5 image drag here (it steals the
            // pointer stream and freezes pan after the first move).
            onDragStart={(e) => e.preventDefault()}
            onDoubleClick={toggleZoom}
          >
            <div
              className="lb-imgwrap v3-lb-imgwrap"
              style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
            >
              <div
                key={current.url}
                className={`v3-lb-frame ${dir === 1 ? 'v3-lb-enter-next' : 'v3-lb-enter-prev'}`}
              >
                <LuxImage src={current.url} alt={alt} sizes="100vw" priority />
              </div>
              {/* preload neighbours so lightbox navigation is instant */}
              {neighbourIdx.map((idx) => (
                <span key={`lb-preload-${photos[idx].url}`} className="lb-preload v3-preload" aria-hidden="true">
                  <LuxImage src={photos[idx].url} alt="" sizes="(max-width: 960px) 100vw, 1280px" />
                </span>
              ))}
            </div>
          </div>

          <div className="lb-top">
            <span className="lb-caption">{caption}</span>
            <span className="lb-count" dir="ltr" aria-live="polite">{counter}</span>
            <div className="lb-tools">
              <button
                type="button" className="lb-tool"
                aria-label={zoom > 1 ? lux(lang, 'zoomOut') : lux(lang, 'zoomIn')}
                onClick={toggleZoom}
              >
                {zoom > 1 ? '−' : '+'}
              </button>
              <button
                type="button" className="lb-tool"
                aria-label={lux(lang, 'fullscreen')}
                onClick={requestFullscreen}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                </svg>
              </button>
              <button type="button" className="lb-close" aria-label={t.unit.galleryClose} onClick={close}>×</button>
            </div>
          </div>

          {total > 1 && (
            <>
              <button type="button" className="lb-nav prev" aria-label={t.unit.galleryPrev} onClick={() => go(-1)}>‹</button>
              <button type="button" className="lb-nav next" aria-label={t.unit.galleryNext} onClick={() => go(1)}>›</button>
              <div className="lb-filmstrip">
                {photos.map((photo, i) => (
                  <button
                    key={`${photo.url}-${i}`}
                    type="button"
                    className={i === active ? 'active' : ''}
                    aria-label={tpl(t.unit.galleryPhotoAria, { n: i + 1, name })}
                    aria-pressed={i === active}
                    onClick={() => goTo(i)}
                  >
                    <LuxImage src={photo.url} alt="" sizes="96px" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
