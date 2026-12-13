# CENTRICO — Live Visual + Technical Audit vs 2026 Luxury Redesign Spec
**Date:** 2026-12-13 · **Site:** https://centrico-platform.onrender.com · **Read-only audit — nothing modified/deployed**
**Evidence:** Playwright measured tests (computed styles, before/after scroll/hover, mouse/touch/keyboard, reduced-motion + no-JS contexts), 61 screenshots in `docs/live-audit-2026-12-13-screenshots/` (desktop 1440 + mobile 390/360, all viewed). Lane reports: `live-audit-lane-a.md` (hero/motion), `live-audit-lane-b.md` (cards/gallery/mobile/booking), `live-audit-lane-c.md` (responsive/perf/benchmark).
**Caveats:** timings proxy/shared-CPU distorted (upper bounds); animation parameters, overflow, weights, CLS trustworthy. No Lighthouse on VM — fallback numbers. Benchmark: Aman loaded directly; Four Seasons/Six Senses/Mr & Mrs Smith bot-blocked this rig, used live text fetch + dated secondary sources, stated per claim.

---

## 🔴 CRITICAL FINDING — property photos invisible live (reveal deadlock)
`.reveal-image` starts `clip-path:inset(0 100% 0 0)` (globals.css:1313). Chromium's IntersectionObserver clips intersection by the target's own clip-path → Reveal.tsx's observer never fires. Proven live: element centered in viewport `isIntersecting:false, ratio:0`; manual unclip → site's own IO added `.in` in 1.2s. After slow full-page scroll: reveal-image **2/7** (one manual) vs text 13/13, up 16/16. **Both building cards (#etablissements) and the 4 featured-chapter photos are empty beige voids for real visitors** (`a-etablissements-slow-scroll.png`, `a-featured-slow-scroll.png`). The 2.6s fallback only rescues in-viewport-at-mount elements. This alone fails the redesign's core promise until fixed (observe wrapper / 99.9% clip / move clip off observed element — `components/Reveal.tsx`, `app/globals.css`).

## 1. Cinematic hero — VERIFIED implemented, with defects
- Single H1 "THE ART OF STAYING", 128px desktop / 60.45px mobile, EN parity; word-mask stagger delays 0.18/0.29/0.40/0.51s, 1.05s rise from translateY 140.49px.
- Ken Burns scale 1.070→1.177 over ~11s; 5-slide crossfade 6s interval, progress bars + room captions; dual overlay gradients.
- Magnetic CTAs translate capped (10px, 5.8px), reset on leave (header CTA too). Entrance eyebrow 0s → proof 0.72s, total ≈1.82s.
- **Defects:** wordmark letter-spacing animation dead (CSS specificity: `.r26-hero-in>*` overrides `r26WordmarkIn`; constant 7.28px); scroll cue 34px below fold at 1440×900 (hero 1,174px); `.hero-search` unanimated; mobile hero 1,593px = 1.9 viewports, caption crowded; mobile hero image blurred (sizes=100vw picks 480w, cover-upscale ~3.3×); H1 innerText glues words (aria-label correct).

## 2. Motion system — mostly VERIFIED
- Scroll reveals: opacity 0/translateY36→1/none across galerie/direct/services/faq; 13/13 text, 16/16 up; chapter-number pop.
- Image clip reveals: **BROKEN** (critical finding above).
- Parallax: present but ~0.023 ratio (−4.6→+32.6px / 1,600px scroll) — near-imperceptible.
- Compact header 84→68px, transparent→ivory .94, scrollspy active. Counters animate to **2 / 11 / 9,1/10** (correct, labelled Booking 43 avis). Editorial rail snap-mandatory, next 0→580→1096px, progress scaleX 0→0.168→0.318. Marquee 67px/s. `@view-transition{navigation:auto}` live (0.45s crossfade eligible). Smooth anchors with header offset.
- **Reduced-motion exemplary:** 0/81 hidden, 0 running animations, static hero. **No-JS fully visible.**

## 3. Cards + gallery — VERIFIED, 3 defects
- Cards: hover image scale 1→1.12 rotate(.35deg) 1.4s, CTA opacity 0→1 (+focus-within), shadow depth, 3D tilt ±3.2° (perspective 900px, resets), filters work (11→4).
- Gallery: auto-advance 5.5s + progress, pause on manual, directional enters, thumbs, room chips filter. Lightbox: dialog/aria-modal, focus trap (12 tabs), Esc + focus return, arrows, zoom scale(2) button/double-click/double-tap, swipe.
- **Broken:** lightbox pan-while-zoomed freezes after first real-mouse move (no draggable=false/setPointerCapture, `Gallery.tsx:359-378`); mosaic touch swipe missing; dead CSS — card hover lift overridden (globals.css:1812 vs 1865), tilt easing overridden (2157 vs 2216).
- Cards incomplete vs spec: street address 0/11, numeric price 3/11 (8× "Selon les dates" — honest, awaiting management prices), Centrico 2 no rating pill, arch mask clips building label + rating pill.

## 4. Mobile nav + booking — VERIFIED, defects
- Nav: burger 44×44, stagger menu .65s, 68px links, focus trap, Esc + focus return, no h-overflow 390/360, CTA visible without hover. Sticky bar 69px, Réserver 109×44 carrying dates/guests, WA 55×44.
- Booking: defaults/readback, availability result, validation, WhatsApp href correct + live-updating; form native validation blocks empty submit (no booking submitted in audit).
- **Defects:** booking-panel date fields overlap at 390px; menu WA/call footer below fold; ×-close loses focus; sticky bar always-on duplicating panel; rail prev/next never disabled; reservation guests can exceed capacity in UI.

## 5. Benchmark vs premium hospitality (Aman / Four Seasons / Six Senses / Mr & Mrs Smith)
Ahead: booking completeness, 4-language RTL depth, sourced ratings, asset hygiene (WebP/lazy/CLS). Behind on **restraint**: hero ~10 elements vs references' 1–3; header 13 items vs Aman's 4; card noise vs Four Seasons name+one-line; motion quantity (marquee/magnetic/tilt) vs references' calm; page length 29–30k px mobile / 13 sections.

## 6. Generic-template sections (screenshot refs in lane reports)
#services icon grid · #direct 4-card benefits · #experiences rating cards · #faq accordion · #guide blog cards · #collection uniform 11-card grid (4,704px) · marquee · counter stats · surprises · dark experiences · map cards · numbered eyebrows · alternating ivory/tint lower-half rhythm. Distinctive: hero, silence manifesto, featured chapters (when images render), arch rail.

## 7. Missing / incomplete animation vs spec
Image clip reveals (broken) · wordmark letter-spacing (dead) · parallax (imperceptible) · card hover lift (dead CSS) · tilt easing (dead CSS) · mosaic swipe · lightbox pan · hero-search entrance · scroll cue below fold. Custom cursor: correctly absent (decision holds). Magnetic/compact header/counters/horizontal editorial/3D tilt: present and measured.

## 8. Responsive + performance
- **Defects:** unit page mobile overflow (body 424px, `.gallery.v3-gallery` 406px fixed; burger 32px off-screen at 360); header clips at 1024 (Réserver +28px); mobile hero blur (above); rating badge truncates at 390; blank reveals after anchor jump; home +2px at 430; AR H1 loses Cormorant. No broken images/console errors on clean runs.
- **Performance:** TTFB 0.82–1.48s (HTML no-store — LCP ceiling); JS ≈158KB, CSS ≈26.7KB, fonts 102KB (AR desktop 211KB); 100% WebP srcset, 35/36 lazy + hero preload; transfer 644KB home mobile / 1.57MB AR desktop; **CLS max 0.0078 excellent**; LCP element hero text, rig median 3.37s (upper bound).

## Files needing improvement (priority)
1. `components/Reveal.tsx` + `app/globals.css:1313` — reveal deadlock (P0, photos invisible)
2. `components/Gallery.tsx` — pan freeze, mosaic swipe, 406px overflow
3. `app/globals.css` cascade — dead lift/tilt/wordmark rules (1812/1865, 2157/2216)
4. `components/Chrome.tsx` — 1024 header clip, menu footer/focus
5. `components/LuxImage.tsx` — hero sizes blur
6. Unit booking panel — 390px date overlap; `Collection.tsx` arch clipping; `HomeView.tsx`/`Sections.tsx` generic sections + hero density; `EditorialRail.tsx` disabled states; `ReservationForm.tsx` capacity guard; cache config for HTML TTFB.

## Verdict
Motion engineering is genuinely Vertex-grade in most measured systems (hero stagger, magnetic, rail, lightbox, reduced-motion/no-JS discipline) and the luxury identity (ivory/charcoal/champagne, Cormorant, arch signature) is real. But **as live today it does not yet meet the spec**: the P0 reveal deadlock hides the property photography that the whole redesign exists to showcase, several animations are dead CSS, mobile unit pages overflow, and the lower half still reads generic-template with more density/noise than premium references. Fix P0 + cascade deaths + mobile overflow, then restraint pass — in that order.
