# CENTRICO HOSPITALITY — Luxury Redesign Implementation (Phases 2–10, local only)

Implemented 2026-12-11 from `docs/REDESIGN-AUDIT-2026-12-11.md`.
**Not deployed.** Backup: `~/workspace/backups/centrico-pre-luxury-redesign-2026-12-11.tar.gz`.
No admin created; Booking/Airbnb untouched; no data invented.

## What changed

- **Design system** (`app/globals.css`, +~300 lines redesign layer, polish-pass
  hero override consolidated): ivory/charcoal/bronze tokens, hairlines,
  refined type scale, per-unit `--unit-accent`, premium cards, luxury footer.
- **Editorial model** (`lib/editorial.ts`, new): per-unit character/story/
  best-for in FR/EN/AR from `docs/units/*.md` documented facts only;
  room classification for all 90 photos; photo ordering
  (living→terrace→bedroom→kitchen→bathroom, interleaved, entrance last;
  admin uploads keep stored order); building editorial (Idrissia
  "the residence" vs Bendiban "the pied-à-terre collection"); shared
  trilingual UI copy.
- **Performance**: `next/image` everywhere (`components/LuxImage.tsx`,
  AVIF/WebP, sizes, lazy; admin `/api/photos` fallback), hero video removed
  (real interior photo, priority), surprises film click-to-play
  (`LazyVideo`, 5 MB never auto-fetched), maps click-to-load
  (`MapFacade`, zero iframes in initial HTML), font weights trimmed
  (Cormorant 500/600+italic, Manrope 400/600/700/800, Plex Arabic 400/600/700).
- **Home**: cinematic hero (Centrico 16 living room, parallax), headline
  EN "Discover a More Refined Stay in Tangier" / FR «Découvrez un séjour
  plus raffiné à Tanger» / AR «اكتشفوا إقامة أرقى في طنجة», CTAs
  Explore Our Apartments + Discover CENTRICO (localized), one sourced
  proof line with check date, docked search (mobile: fully usable,
  WhatsApp float hides while search/booking/sticky bar on screen),
  brand intro collage, two distinct building cards, selected apartments
  (C4/C17/C5/C1) + collection index, surprises, captioned real-photo
  gallery, direct-booking benefits, verified facilities, sourced ratings
  with date, location/distances, FAQ, booking CTA.
- **Buildings**: own hero from own units (Idrissia terrace C4-2, Bendiban
  C16-1), accent, character, intro, stats, captioned gallery of own units
  only, facilities shown once (dedupe), unit chapters/index, map, other
  address, BreadcrumbList JSON-LD.
- **Units**: cinematic hero (cover, building/district, specs, sourced
  rating badges, indicative price / «selon les dates»), mood accent +
  data-driven variant (residence / pied-à-terre centered / grand),
  gallery v2, story, details grid (unknowns «à confirmer»), facility
  chips (property-level, labelled), sourced rating cards, good-to-know,
  surprises note, booking panel, sticky mobile bar, related same-building
  first (never itself), BreadcrumbList.
- **Gallery v2** (`components/Gallery.tsx`): editorial mosaic + view-all,
  room captions, fullscreen lightbox, click/double-tap zoom, pinch zoom,
  drag pan, swipe, keyboard, focus trap + return, filmstrip, counter.
- **Motion**: Reveal variants (up/left/right/scale/clip) + parallax
  transforms, rAF-throttled, disabled on reduced-motion/coarse pointers;
  reveal safety fallback so content is never left hidden.
- **Conversion**: search results scroll into view; WhatsApp float never
  overlaps search/booking/sticky bar; header fit fixed at 1440.
- **SEO**: OG image = real interior, per-unit OG from ordered cover with
  room alt, BreadcrumbList on building/unit, canonical/hreflang/sitemap/
  staging noindex unchanged.

## Preserved (verified)

Booking semantics (PENDING + admin approval, 24 h hold, overlap, pay on
arrival, no auto-confirm/online payment), WhatsApp trilingual deep links
+ tracking, availability sanitization + reservation handoff, i18n
routing/hreflang/Arabic typography, admin/iCal/notifications/photo
upload (untouched code paths), FAQ/benefits/lightbox/sticky bar,
security headers/CSP/rate limits, staging `X-Robots-Tag: noindex`.

## Verification

- `npm test` 19/19, `npm run test:phase2` 63/63, `npx tsc --noEmit` clean,
  production build clean (First Load JS shared 103 kB).
- Local prod server (throwaway SQLite): 23 routes 200 (home FR/AR/EN,
  both buildings, all 11 units, AR/EN unit, reservation, contact,
  conditions, sitemap, robots); availability API 11 results;
  unauthenticated admin API 401; zero autoplay, zero initial iframes.
- Screenshots viewed + iterated (header overflow, hero contrast,
  prop-card contrast, clip-reveal invisibility, gallery captions):
  `docs/redesign-screenshots/` (17 PNGs: home desktop/360/390/430/AR/EN,
  buildings, centrico-5 desktop/mobile/AR, centrico-4, centrico-17,
  scroll gallery/buildings/mobile). CDP probes: 0 console errors,
  0 broken images.

## Remaining / for QA-deploy phase

- User phone verdict (360/390/430 real device) before showing Centrico.
- Lighthouse relative check; first-hit image-optimizer generation
  (~0.4 s/size locally, cached after) — consider warming hero sizes.
- Management blockers unchanged: claim admin owner, verified prices
  (8 units «selon les dates»), conflicts (C12/C14/C2/C15…), centrico.ma
  domain, PG expiry decision 2026-12-31.
- Date inputs still show browser-locale format (MM/DD/YYYY in headless
  Chromium); real FR/MA devices localize natively.
