# CENTRICO LIVE AUDIT — Lane A: Hero + Motion System

Date: 2026-12-13 · Target: https://centrico-platform.onrender.com (FR `/` + EN `/en`)
Method: Playwright (Chromium 1243) via local proxy bridge, desktop 1440×900 + mobile 390×844.
Measured, not described: init-script sampler (80 ms) recording computed transform/opacity/
animation-delay from document start, before/after scroll states, mouse-move magnetic test,
`prefers-reduced-motion` emulation, JS-disabled context. Read-only; no code changed.
Screenshots: `docs/live-audit-2026-12-13-screenshots/a-*.png` (22 files).
Caveat: timings pass through the VM egress proxy (FCP 2,508 ms, DCL 1,815 ms, load 3,221 ms
on a warm run) — absolute load times are proxy-distorted; animation parameters/deltas are not.

## 🔴 HEADLINE BUG — image clip reveals deadlock: property photos invisible live

**INCOMPLETE/BROKEN.** The `.reveal-image` variant never reveals for most elements.
After a slow full-page scroll (0→20,500 px): reveal-image **2/7 revealed** (one of the two
was my manual unclip), vs reveal-text 13/13, reveal-up 16/16, reveal-left 2/2,
reveal-right 1/1, reveal-scale 1/1, mx-io 34/41 (rest below final scroll position).

Still clipped after full scroll (document Y): maison collage 1362, featured chapters
4735 / 5305 / 5750 / 6347 — plus both #etablissements property cards in the
slow-scroll run. Visually: giant empty beige voids where the two building cards and the
four featured-apartment photos should be (`a-etablissements-slow-scroll.png`,
`a-featured-slow-scroll.png` — text column floats next to blank space).

Root cause proven live: `.v3-reveal-image` starts at `clip-path: inset(0 100% 0 0)`
(globals.css:1313). Chromium's IntersectionObserver clips the intersection rectangle by
the target's own clip-path, so a fully-clipped element reports
`isIntersecting:false, intersectionRatio:0` **even centered in the viewport**
(measured: rect y=458, h=628, ratio 0). Reveal.tsx's observer therefore never fires —
deadlock. Manually setting `clipPath=inset(0)` made the site's own observer add `.in`
within 1.2 s, confirming the mechanism. The 2,600 ms safety fallback in Reveal.tsx only
rescues elements already in the viewport 2.6 s after mount (that's why maison sometimes
appears). Fix direction (not applied): observe a wrapper/parent, or start clip at
`inset(0 99.9% 0 0)`, or drop clip-path from the observed element.
Files: `components/Reveal.tsx` (IO + fallback), `app/globals.css:1302-1316`,
usage `components/views/HomeView.tsx:336,367` + featured chapters (Sections/Collection).

## Hero (FR + EN identical system)

| Feature | Verdict | Measured evidence |
|---|---|---|
| H1 "THE ART OF STAYING" | **VERIFIED** | Exactly 1 `<h1>` on FR and EN, `aria-label="THE ART OF STAYING"`, 128 px at 1440 (60.45 px at 390). Minor: `innerText` reads "THEART OFSTAYING" (word spans eat spaces; aria-label covers AT, copy/paste & some scrapers get glued words). |
| Word-mask stagger | **VERIFIED** | 4 words, each `.v3-word` overflow-hidden mask + `.v3-word-in` from `translateY(112%)` (=140.49 px) opacity 0; animation `v3WordUp` 1.05 s, delays **0.18 / 0.29 / 0.40 / 0.51 s** (0.11 s stagger). Sampler caught words at opacity 0→~1 with per-word lag (t=4,902 ms: opacities 0.999997 / 0.999602 / 0.997365 / 0.990696). Done ≈1.56 s after CSS applies. |
| Slow zoom / Ken Burns | **VERIFIED** | Active slide img `mxKen` 13 s ease-in-out infinite alternate; scale **1.070 → 1.089 (7.2 s) → 1.149 (11.4 s) → 1.177 (13.7 s)** with translate drift −21.6→+18.8 px. ≥4 s window delta ≈ +0.06 scale. |
| Slideshow crossfade | **VERIFIED** | 5 slides, 5 progress bars, caption updates (SÉJOUR — CENTRICO 16 → TERRASSE/BALCON — CENTRICO 14); active index advanced 0→1 on the 6 s interval; CSS crossfade 1.7 s opacity; only slide 1 mounts initially (LCP protection), rest lazy-mount. |
| Overlay | **VERIFIED** | `::after` vertical gradient rgba(20,17,13,.55)→.34@34%→.66@68%→.88; `::before` champagne radial glow top-right + left darkening. Text legible in screenshots. |
| Animated wordmark | **INCOMPLETE** | `.r26-wordmark` CENTRICO with rules renders and fades/rises, but its signature letter-spacing animation `r26WordmarkIn` (.72em→.52em) **never runs**: computed `animation-name: heroUp` and letter-spacing constant **7.28 px** in every sample. Cause: `.r26-hero .r26-hero-in>*{animation:heroUp…}` (globals.css:2083, specificity 0-2-0) overrides `.r26-wordmark{animation-name:r26WordmarkIn}` (0-1-0). |
| Magnetic CTA | **VERIFIED** | Both hero CTAs + header CTA wrapped in `.v3-magnetic`. Mouse to CTA edge: transform `matrix(1,0,0,1,0,0)` → **translate(10px, 5.8px)** (capped at max=10), vars `--v3-magnetic-x:10.0px`; on leave returns to (0,0), class removed. Header CTA: (10px, 4.2px). |
| Scroll indicator | **VERIFIED, placement flaw** | `.scroll-cue` "DÉCOUVRIR" → #maison; dot `mxCueDot` 2.4 s infinite, translateY 0→44 px with opacity cycle (sampled 6.7 px@.44, 36.4 px@1.0, 44 px@0). But at 1440×900 its box is y=856–934: **bottom 34 px cut off below the fold** because hero section is 1,174 px tall (>100svh; search card extends it). |
| Entrance sequence | **VERIFIED** | `heroUp` 1.1 s, delays by `--hero-i`: eyebrow 0 s, wordmark 0.12 s, H1 words 0.18–0.51 s, support 0.36 s, sub 0.48 s, CTAs 0.60 s, proof 0.72 s → full sequence ≈1.82 s. Exception: `.hero-search` has `animation:none` — booking bar pops in unanimated. |
| EN hero | **VERIFIED** | Same system: eyebrow "LUXURY APARTHOTEL · TANGIER", support "Discover a More Refined Stay in Tangier", CTAs EXPLORE/DISCOVER, same word delays. |
| Mobile hero 390 | **VERIFIED w/ notes** | H1 60.45 px, CTAs full-width stacked (354×52), no horizontal overflow (scrollW=390). Hero section 1,593 px = 1.9 viewports (proof + search below fold). Slide caption crowded against right edge under lang pill. |

Files: `components/views/HomeView.tsx:264-320` (hero markup, HeroWords),
`components/Motion.tsx` (HeroSlideshow, Counter), `components/Magnetic.tsx`,
`app/globals.css` hero strata (~1748-1790 slideshow, 990-993 word-mask, 2078-2110 r26 hero).

## Scroll motion

| Feature | Verdict | Measured evidence |
|---|---|---|
| mx-io reveals | **VERIFIED** | Hidden state only under `html.mx-on`: opacity 0, translateY(36px). Tested galerie rail card, direct step, services fac, faq item: before op 0 → after entering viewport op 1, transform none, class `mx-in` (0.95 s transition). Chapter numbers `.v3-num` pop scale(.3) rotate(-14deg)→none. Collection cards stagger `mxCardIn` delay `--v3-i*75ms`. |
| Reveal.tsx text/up/left/right/scale | **VERIFIED** | 13/13, 16/16, 2/2, 1/1, 1/1 revealed on full scroll; e.g. surprises scale from opacity 0 / scale(.965)+17.4 px. |
| Image mask/clip reveals | **BROKEN** | See headline bug. 5/7 dead; clip stays `inset(0 100% 0 0 round 28px)`. Gallery `.hg-cell` clip variant: 0 elements with `.reveal-clip` on home (rail replaced it). |
| Parallax | **INCOMPLETE (very subtle)** | Hero slideshow `--parallax-y`: **−4.6 px @scroll 0 → +5.4 @300 → +25.4 @900 → +32.6 @1600** (≈0.023 ratio; scale 1.06 base). Present and smooth but barely perceptible; collage/silence images use `mxSlowZoom` (20-26 s scale 1.14→1.04) instead of scroll parallax. `components/Reveal.tsx` Parallax + globals.css:1751,1856. |
| Compact-on-scroll header | **VERIFIED** | Fixed header 84 px transparent overlay → **68 px**, class `scrolled v3-header-scrolled`, bg rgba(247,242,233,.94) at scroll ≥300 (threshold 40 px, Chrome.tsx). Brand subtitle collapses, wordmark 22 px. Scrollspy active nav verified (APPARTEMENTS underlined in rail screenshot). |
| Counters | **VERIFIED** | 3 counters animate on view (1.6 s ease-out): sampled `1 / 5 / 2,6` → `2 / 11 / 9,1` final **2 addresses, 11 apartments, 9,1/10** labelled "EXEMPLE · BOOKING.COM · 43 AVIS · CENTRICO 1". Values match inventory (2 properties, 11 units) and hero proof line (9,1/10 · 43 avis). `components/Motion.tsx` Counter, HomeView.tsx:331-333. |
| Editorial rail | **VERIFIED** | `#galerie` rail: `scroll-snap-type:x mandatory`, cards snap-align start, 8 arch cards (520 px), scrollWidth 4,624 / client 1,176. Next button: scrollLeft 0→**580**→1,096; progress fill scaleX 0→**0.1682**→0.3179; prev returns to 580. Buttons labelled FR. `components/EditorialRail.tsx`, globals.css:2166+. |
| Marquee | **VERIFIED** | `mxMarquee` 38 s linear infinite; translateX −1,311.9→−1,446.3 px in 2 s (≈67 px/s). Pauses on hover/focus (CSS). |
| Page transitions | **VERIFIED (cross-document)** | Live CSS contains `@view-transition{navigation:auto}` + `::view-transition-old/new(root){animation-duration:.45s}` (globals.css:792-793); nav click to /proprietes/centrico-1 is a **full document navigation** (window marker destroyed, nav entry `navigate`), so the crossfade is eligible and fires in Chromium. Not frame-captured mid-fade. |
| Anchor transitions | **VERIFIED** | `scroll-behavior:smooth`; click #collection: scrollY 0→411→4,713→6,295→6,792→6,907 (lands 72 px above section top 6,979 = header offset). |

Reveal inventory per section (hidden before scroll): maison 3, etablissements 3,
silence 1, featured 9, collection 12, surprises 2, galerie 9, direct 8, services 10,
experiences 5, localisation 3, guide 3, faq 8, cta 2 — motion coverage is dense
(81 reveal elements total, 87 running animations at rest on load).

## Reduced motion + No-JS

| Mode | Verdict | Evidence |
|---|---|---|
| prefers-reduced-motion | **VERIFIED — exemplary** | `html.mx-on` never added; words opacity 1 / transform none / animation none immediately; hero img animation none, transform `none` stable over 3 s; marquee + cue animations none; scroll-behavior auto; **0/81 reveals hidden, 0 running animations**; counters render final values. Screenshot `a-reduced-motion-hero.png` fully composed. |
| No-JS | **VERIFIED** | Content fully visible: H1 words opacity 1, 0/81 reveals hidden (`@media (scripting:none)` guards), counters final (2/11/9,1), hero image present, single slide opacity 1, 14,474 chars body text. Note: hero img still Ken-Burns animated via pure CSS (`mxKen`) without JS — motion present, content not hidden. |

## Generic-looking sections (vs the editorial hero/rail/chapters)

- **#services** "Tout est prévu, simplement" — facilities icon grid, 0 images; standard amenity grid.
- **#direct** "Pourquoi réserver en direct ?" — 4 plain cards on tint; generic benefits row.
- **#experiences** ratings band — dark section but content is rating cards, no imagery.
- **#faq** — standard accordion list (8 items) on tint.
- **#guide** — 5 guide cards, conventional blog-card grid.
- **#collection** — 11 apartment cards in a uniform grid (motion stagger helps; layout itself is standard listing grid). Also the longest section (4,704 px of the 21,200 px page).
- Alternating ivory/tint section rhythm (maison→etablissements→featured→collection…)
  reads templated in the lower half; the distinctive beats are hero, marquee,
  v3-silence manifesto, featured chapters (when their images render), and the arch rail.

## Summary verdicts

- VERIFIED: H1 + word stagger, Ken Burns + slideshow, overlay, magnetic CTAs,
  entrance sequence, mx-io reveals, text/up reveals, compact header + scrollspy,
  counters (values correct), editorial rail, marquee, view-transition + smooth anchors,
  reduced-motion, no-JS, EN parity, mobile hero.
- INCOMPLETE: wordmark letter-spacing animation overridden by specificity;
  scroll cue clipped below fold at 900 px viewport height; hero-search unanimated;
  parallax present but ~0.023 ratio (near-imperceptible); H1 innerText word-gluing.
- BROKEN: `.reveal-image` clip reveals deadlock (IO + own clip-path) — building cards
  and featured photos invisible live. Highest-priority fix in this lane.
