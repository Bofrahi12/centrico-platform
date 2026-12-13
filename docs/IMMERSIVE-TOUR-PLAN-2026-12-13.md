# CENTRICO — Immersive Luxury Apartment Tour: Inspection + Integration Plan
**Date:** 2026-12-13 · **Status:** PLAN ONLY — no code modified, nothing deployed. Awaiting approval.
**Reference:** `~/workspace/user/files/Centrico_tour_prototype_0_oyl6.html` (15.7 KB, built on Centrico 2)
**Platform:** `~/workspace/centrico-platform/` — Next.js 15, live https://centrico.ma, 17 units, FR/AR/EN/ES.

---

## 1. Prototype inspection (what it actually is)

Single self-contained HTML file, vanilla JS, no libraries. Three acts:

1. **Scroll-through stage** (`#tour`, 340vh, sticky 100svh stage): exterior layer
   zooms `scale 1→3.1` + blur/brightness as scroll progress goes 0→0.62, crossfades
   (0.5→0.66) into the salon layer which settles `scale 1.55→1`, blur 9px→0.
   Hero copy fades out, «Le Salon» caption fades in, gold progress hairline on top.
   rAF-throttled passive scroll listener, smoothstep easing. Transform/opacity/filter only.
2. **Room chooser**: 2-col grid of 3:4 room cards (salon/chambre/cuisine/bain),
   gold hairline border, shade gradient, «Entrer →» chip.
3. **Room walk-in overlay**: fixed fullscreen dialog; photo enters at
   `scale(1.28) blur(10px)` → settles to `scale(1)` in 1.15s; dot nav, swipe
   (56px threshold), ←/→/Esc keys, body scroll lock.
4. **End card**: door photo, «Prix à confirmer» (honest), WhatsApp CTA only.

Design tokens match the house: charcoal `#14110d`, ivory `#f3ead9`, champagne
gold `#c9a35c`. Serif is Georgia (platform uses Cormorant — swap on integration).

**Prototype gaps vs production requirements:**
- Images referenced as `img/*.jpg` — **not included in the upload**; the file
  alone renders broken images. Production must use the platform's real photos.
- French only, no RTL, no hreflang/SEO metadata beyond title/description.
- CTA is WhatsApp-only — no connection to the booking engine / apartment ID.
- No `srcset`/WebP, no lazy-load beyond room cards, no focus trap in the
  overlay, dots are 8px (below touch-target guidance), reduced-motion only
  partially handled (scroll-through still animates).
- Hard-coded to Centrico 2; room descriptions are generic copy that must be
  replaced with documented facts per unit (never invent features).

## 2. Platform inspection (what already exists — reuse, don't rebuild)

- **Apartment pages:** `app/appartements/[slug]/page.tsx` (force-dynamic) +
  `components/views/ApartmentView.tsx` (646 lines), mirrored under `app/ar|en|es/`.
  Already contains: hero, `Gallery`, story, details, `UnitBookingPanel`
  (existing booking flow with validation + apartment ID), WhatsApp CTAs via
  `lib/whatsapp.ts` (`whatsappLink()`, number from settings), map, similar units.
- **Gallery** (`components/Gallery.tsx`, 508 lines): mosaic + fullscreen
  lightbox with swipe, zoom, keyboard, focus trap, Esc — the tour overlay can
  reuse its patterns (or extend it) instead of a parallel implementation.
- **Photos:** 138 real own-listing photos in `public/media/units/`
  (`centrico-<n>-<k>.jpg`), each with pre-generated WebP variants
  480/828/1280/1600 served via `components/LuxImage.tsx` (srcset, lazy,
  priority+sync-decode for LCP). No runtime transcoding (Render free constraint).
- **Room classification already done:** `lib/editorial.ts` → `PHOTO_ROOMS`
  maps every photo file to living/bedroom/kitchen/bathroom/terrace/entrance/other,
  with `ROOM_LABELS` in FR/AR/EN/ES and `orderUnitPhotos()`. Per-unit editorial
  character/story/best-for copy exists for all 17 units in 4 languages,
  documented-facts-only.
- **Motion system:** `components/Motion.tsx`, `Reveal.tsx`, reduced-motion
  rules throughout `app/globals.css` (2,376 lines). No GSAP/Lenis — keep it
  that way (bundle + PageSpeed Phase 1 findings: LCP is text, render-blocking
  CSS/fonts are the bottleneck; do not add weight).
- **SEO:** sitemap 124 URLs (`app/sitemap.ts`), canonicals + hreflang ×4,
  JSON-LD. Apartment pages are the indexable surface — the tour must not
  dilute them.

## 3. Photo inventory per unit / room (real photos only)

Source: `PHOTO_ROOMS` classification × files on disk (verified counts match:
C2=12, C3=C4=7, others=8; total 138). ✔ = at least one real photo.

| Unit | Total | Entrance/Ext. | Living | Bedroom | Kitchen | Bathroom | Terrace | Other | Missing for tour |
|---|---|---|---|---|---|---|---|---|---|
| Centrico 1 | 8 | ✔1 | ✔2 | ✔2 | ✔1 | ✔1 | ✔1 | – | — complete |
| Centrico 2 | 12 | ✔2 | ✔2 | ✔2 | ✔1 | ✔1 | ✔2 | 2 | — complete (prototype unit) |
| Centrico 3 | 7 | ✘ | ✔2 | ✔2 | ✔2 | ✔1 | ✘ | – | entrance/exterior |
| Centrico 4 | 7 | ✘ | ✔2 | ✔2 | ✔1 | ✔1 | ✔1 | – | entrance/exterior |
| Centrico 5 | 8 | ✘ | ✔1 | ✔3 | ✔3 | ✘ | ✔1 | – | **bathroom**, entrance |
| Centrico 6 | 8 | ✔2 | ✔2 | ✔1 | ✘ | ✘ | ✔1 | 2 | **kitchen, bathroom** |
| Centrico 7 | 8 | ✘ | ✔1 | ✔1 | ✔3 | ✔1 | ✔1 | 1 | entrance |
| Centrico 8 | 8 | ✘ | ✔3 | ✔2 | ✔2 | ✘ | ✔1 | – | **bathroom**, entrance |
| Centrico 9 | 8 | ✔2 | ✔2 | ✔1 | ✔1 | ✔1 | ✘ | 1 | — complete* |
| Centrico 10 | 8 | ✘ | ✔2 | ✔2 | ✔2 | ✔1 | ✔1 | – | entrance |
| Centrico 11 | 8 | ✘ | ✔2 | ✔1 | ✔2 | ✘ | ✔1 | 2 | **bathroom**, entrance |
| Centrico 12 | 8 | ✘ | ✔1 | ✔2 | ✔3 | ✔1 | ✔1 | – | entrance |
| Centrico 13 | 8 | ✔1 | ✔2 | ✔2 | ✔1 | ✘ | ✔1 | 1 | **bathroom** |
| Centrico 14 | 8 | ✘ | ✔4 | ✔1 | ✔1 | ✔1 | ✔1 | – | entrance |
| Centrico 15 | 8 | ✔2 | ✔1 | ✔2 | ✔2 | ✔1 | ✘ | – | — complete* |
| Centrico 16 | 8 | ✔2 | ✔2 | ✔1 | ✔1 | ✔1 | ✔1 | – | — complete |
| Centrico 17 | 8 | ✔1 | ✔1 | ✔3 | ✔1 | ✔1 | ✔1 | – | — complete |

\* Terrace absent but terrace is an optional room card, not a required stop.

**Key findings:**
- **Living + bedroom: 17/17 units covered.** The core tour works everywhere.
- **Bathroom missing in 5 units** (5, 6, 8, 11, 13) — C5 gap already known.
  These units simply get no bathroom card; never substitute another unit's photo.
- **Kitchen missing in 1 unit** (Centrico 6).
- **Entrance/exterior missing in 9 units** (3, 4, 5, 7, 8, 10, 11, 12, 14).
  This is the scroll-through opener. Options (decision needed, §7):
  (a) open on the unit's terrace/living photo instead («enter through the
  balcony glass» — honest, still cinematic); (b) use the building's real
  entrance photo from a sibling unit of the same building, captioned as the
  building entrance (C1's exterior was already deduped across Idrissia);
  (c) ask management for entrance/exterior photos per building.
  Recommendation: (a) now + (c) in the management ask list; (b) only with
  explicit captioning so no guest is misled.
- No unit has a true façade-to-window aligned pair, so the prototype's
  «through the glass» is a crossfade illusion (zoom+blur), not a matched
  camera move. It reads well; copy must not claim a real walkthrough/360°.

## 4. Integration design (recommended)

**Embedded section on the existing apartment page — no new indexable route.**
Rationale: preserves SEO (one canonical apartment URL, hreflang unchanged,
sitemap unchanged), keeps booking panel/validation/WhatsApp untouched, tour
becomes the emotional centre of the page guests already land on.

- New client component `components/ImmersiveTour.tsx` (+ CSS block in
  `globals.css` using existing tokens/fonts — Cormorant/Manrope/IBM Plex Arabic).
- Server side: `ApartmentView` builds a `tourRooms` prop from existing data —
  `orderUnitPhotos()` + `PHOTO_ROOMS` + `ROOM_LABELS[lang]` + editorial
  character line. Zero schema/DB changes. Admin-uploaded photos (unknown
  filenames) fall back gracefully: tour hides, current Gallery remains.
- Placement: after hero/gallery block, before story/details; booking panel
  and sticky mobile CTA unchanged. Final tour CTA scrolls to the existing
  booking panel anchor (same apartment ID, same validation) with WhatsApp
  (`whatsappLink()` prefilled with unit name) as the alternative — exactly
  the current dual-CTA pattern, incl. «selon les dates» honesty.
- Alternative considered: dedicated `/appartements/[slug]/visite` route ×4
  languages. Rejected for phase 1 (duplicate-content/canonical risk, +68
  routes, splits internal linking). Revisit only if tour becomes a shareable
  campaign asset, with canonical → apartment page.

**Cinematic implementation (port of prototype, production-hardened):**
- Sticky stage, scroll progress via rAF + passive listener; transform/opacity
  only where possible (blur filter is the expensive part — cap blur radius,
  disable on low-end/`prefers-reduced-motion`, test main-thread cost).
- Exterior/entrance (or terrace/living fallback) → zoom → crossfade → living
  room settle; gold progress hairline; localized captions from `ROOM_LABELS`.
- Room cards: only rooms with real photos; 3:4 cards, ivory/charcoal/gold.
- Fullscreen viewer: reuse Gallery lightbox patterns — focus trap, Esc,
  arrows (RTL-aware direction), swipe with click-suppression, ≥44px targets,
  walk-in scale/blur settle, dot nav enlarged, body scroll lock, safe-area insets.
- `prefers-reduced-motion`: static hero image + room cards + instant viewer
  (no scroll-jacking, no zoom/blur).
- AR RTL: layout mirrored, swipe/arrow semantics flipped, Arabic captions
  from existing labels; numbers/dates untouched.

**Performance budget:**
- Images: existing WebP srcset via `LuxImage`; first tour image `priority`
  only if above the fold on that template (else lazy — apartment LCP must not
  regress; PageSpeed Phase 1: home LCP is text, unit LCP is hero image).
- Room images lazy-loaded; viewer preloads next/prev only.
- JS: one small client component, no new dependencies. CSS: scoped block,
  no global resets. Target: no measurable LCP/CLS/TBT regression (lab-measured
  before/after, PSI after deploy only with approval).

## 5. Phased implementation (after approval)

1. **Backup/checkpoint** (source tarball + git state note), feature-flag the
   tour section (env/flag in `lib/flags.ts` pattern) so it can be switched
   off instantly.
2. **Data layer:** `tourRooms` builder + unit tests (room mapping, missing-room
   omission, admin-photo fallback, all 17 units).
3. **Component:** scroll stage + room cards + viewer, FR first on Centrico 2
   (prototype parity), then wire all units/languages.
4. **i18n:** tour strings ×4 (enter, scroll cue, all rooms, CTA) in editorial
   `tri()` style; RTL pass.
5. **QA:** Playwright 320/360/390/430/desktop, FR+AR; keyboard/focus;
   reduced-motion; overflow; console errors; booking CTA reaches panel with
   correct unit; WhatsApp link correct; existing test suites green.
6. **Perf check:** lab Lighthouse before/after on a unit page; image weights.
7. **Report + STOP** — deploy only on explicit approval (standing rule).

**Effort estimate:** ~1 focused build session for component+data+i18n,
+1 QA/perf session. No DB, no new assets, no external services.

## 6. Risks

- **Scroll-jacking feel / 340vh length** on a booking page: may bury price/
  booking content. Mitigate: shorter stage (~220–260vh), skip cue, tour after
  gallery not before price signals; A/B by flag if needed.
- **Blur filter cost** on low-end Android (main-thread/GPU): cap/disable per
  reduced-motion and test on throttled CPU.
- **Missing-room honesty:** cards only for photographed rooms; entrance
  fallback captioning must not imply a photo is the unit's own door.
- **LCP regression** if tour images compete with hero: lazy by default.
- **Admin photo uploads** bypass classification → tour auto-hides, Gallery stays.
- Building assignment for units 6/7/8/10/11 still «à confirmer» — tour copy
  must keep that flag, never assert Bendiban for them.

## 7. Decisions needed from user / management

1. Entrance opener for the 9 units without entrance photos: terrace/living
   opener (recommended) vs building-entrance photo with caption vs wait for
   management photos.
2. Tour placement/length: embedded section (recommended) vs dedicated route;
   stage height 340vh (prototype) vs shorter ~240vh.
3. Management photo asks to add to the existing list: bathroom (5, 6, 8, 11,
   13), kitchen (6), building entrance/exterior per building, C5 bathroom
   already requested.
4. Approve implementation phases 1–6 above (deploy still separate approval).
