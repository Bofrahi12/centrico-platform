# CENTRICO — VISIBLE MOTION PASS (2026-12-12)

**Order:** «طبّق ديكشي اللي تعلمتي، website متحرك» — clearly moving/alive,
still luxury. **Live:** https://centrico-platform.onrender.com
**Backup:** `~/workspace/backups/centrico-pre-motion-2026-12-12-0234.tar.gz` (36 MB)
**Tech:** CSS + IntersectionObserver only. No GSAP/library, no scroll
hijacking, no autoplay video (surprises.mp4 stays click-to-play).

## Motion added
- **Home hero:** 5 real-photo crossfade slideshow (C16 séjour, C14
  terrasse, C4 séjour, C17 terrasse, C5 séjour — room captions FR/AR/EN),
  6 s cycle, 1.7 s crossfade, alternating Ken Burns, parallax kept,
  caption + progress bars (clickable, pause on hover/focus/hidden tab).
  Animated headline (existing word reveal), pulsing art rules, glowing
  arch frame, scroll cue with travelling dot.
- **Marquee band** under hero on home, both buildings and all 11 units:
  brand/building names, pause on hover, static under reduced-motion.
- **Scroll storytelling:** one IO observer (Chrome) reveals section
  heads, proof rows, index rows, facility/step/FAQ items, room
  chapters, detail cells, rating cards, CTA band and footer; chapter
  numbers pop in with spring; stronger left/right reveals; collection
  cards stagger in on scroll (and re-reveal after filter changes via
  MutationObserver); gallery cells settle from scale 1.16.
- **Counters:** real numbers only — 2 addresses, 11 apartments,
  9,1/10 Booking.com Centrico 1 (sourced, labelled). Count up once.
- **Living imagery:** intro collage inset floats, collage/building/unit
  hero/manifesto slow zoom (24–26 s alternate, parallax preserved).
- **Hover/micro:** card lift + image zoom/tilt, building card lift,
  gallery/index/chapter zoom, arrow slides, button shine sweep +
  press scale, chip press, nav indicator glow, WhatsApp pulse,
  search-card focus lift. Fine-pointer only for hover transforms.
- **Unit gallery:** mosaic auto-advances every 5.5 s with progress
  hairline; pauses on hover/focus, lightbox open, hidden tab,
  reduced-motion, and 20 s after any manual navigation.
- **Buildings/units:** hero slow zoom + marquee + reveals above.

## Safety / honesty
- Hidden reveal states exist only under `html.mx-on` (JS + motion
  allowed): no-JS and `prefers-reduced-motion` get the full static
  site; slideshow stays on slide 1, counters show final values.
- No invented stats/prices/photos; ratings keep source labels;
  Idrissia 1,2,3,4 / Bendiban 5,9,12,14,15,16,17 untouched; booking,
  consent, admin (claimed — untouched), iCal, FR/AR(RTL)/EN, URLs and
  staging noindex preserved.

## Verification (local prod build, real Chromium via playwright-core)
- Slideshow caption advanced C16 → C14 after 6.8 s; gallery 2/8 → 3/8
  auto; counters landed 2 | 11 | 9,1/10; filter change re-revealed
  7 Bendiban cards (opacity 1); footer revealed; reduced-motion:
  slide 1 static, mx-on absent.
- Screenshots viewed: home 1440/430/390/360, AR 390 RTL, building
  1440/390, unit 5 1440/390, collection, gallery, footer.
- Zero horizontal overflow at 360/390/430/1440 (measured).
- `npm test` 19/19, `npm run test:phase2` 63/63, `tsc` clean,
  production build clean.
- First Load JS: home 148 → 149 kB (+1), unit 145, building 143,
  contact 143, shared 103 kB unchanged. CSS-only motion otherwise.

## Honest limits
- Slideshow loads 5 hero photos (lazy except first, AVIF/WebP via
  next/image); on very slow connections later slides fade in when ready.
- User phone verdict still pending — final word, as always.
