# CENTRICO — Mobile Performance Report (Phase 7, lane A)

Date: 2026-12-16 · Real curl measurements from this VM (not a phone, not
field data). No Lighthouse run: no browser/Lighthouse available in this lane,
and lab scores would not equal field Core Web Vitals anyway — CWV status is
NOT VERIFIED here. Nothing below is presented as LCP/INP/CLS.

## Measured (curl, compressed, 3 runs each unless noted)

| URL | HTTP | TTFB range | Total range | HTML download |
|---|---|---|---|---|
| centrico.ma/ | 200 | 0.79–1.29s | 0.95–1.59s | 51,359 B (234 KB raw) |
| centrico.ma/ar | 200 | 0.65–1.34s | 0.83–1.66s | 55,221 B |
| centrico.ma/appartements/centrico-17 | 200 | 0.65–1.16s | 0.73–1.26s | ~31,048 B |
| centrico.ma/reservation | 200 | 0.63–1.29s | 0.65–1.43s | ~11,834 B |
| centrico-staging.onrender.com/ | 200 | 0.96–1.34s | 1.23–1.64s | 51,223 B |
| centrico-staging.onrender.com/reservation | 200 | 0.64–1.14s | 0.72–1.23s | 11,773 B |
| POST /api/availability (staging/prod) | 200 | — | 4.74–12.68s | 3,500–7,268 B |

TTFB ~0.6–1.3s is the dominant page cost (server/DB render); HTML itself is
small once compressed. Availability API latency is the worst measured item —
see CENTRICO-BOOKING-CONVERSION-REPORT.md (BLOCKED / approval).

## Assets (production home, referenced files measured individually)

- JS+CSS referenced: 208,812 B compressed total. JS ≈181 KB incl.
  polyfills 39,627 B (noModule — modern phones skip it, so effective JS
  ≈141 KB); largest chunks 54,359 B + 46,708 B. All scripts async.
- CSS: 25,733 B + 2,071 B, render-blocking stylesheets in head (Next default).
- Hero image: preloaded WebP srcset 480/828/1280/1600w, sizes=100vw,
  fetchPriority=high, eager; centrico-16-1 variants 13 KB (480w) /
  31 KB (828w) / 62 KB (1280w) / 75 KB (1600w) vs 149 KB JPG.
  38 <img> on home, 37 lazy + 1 eager (hero). Unit photos: 147 JPGs
  (28.5 MB total, median 163 KB) + 588 WebP variants (38.0 MB, median
  54 KB) on disk; browsers receive WebP via LuxImage srcset.
- Fonts: next/font self-hosted, display:swap; Cormorant Garamond 500/600 +
  Manrope 400/600/700/800 preloaded by Next; italic display and IBM Plex
  Sans Arabic preload:false (load on use — FR/EN/ES phones skip Arabic font).
  No font preload links observed in prod HTML head beyond Next defaults.
- No third-party embeds on load: Maps is click-to-load facade, video
  click-to-play, GA4 consent-gated, assistant dialog lazy-loaded
  (launcher CSS only in first load).

## Mobile UX checks (code/CSS, app/globals.css + components)

- Breakpoints: nav→burger ≤1020px, header CTA hidden ≤560px, hero/search/
  grids collapse 960/900/860/700/560/460/430/380px; overflow-x hidden.
- Tap targets: .btn min-height 50px (small 44px), fields 52px, burger
  44×44, language/footer/menu links ≥44px, chips/sort 44px.
- Form font 16px ≤700px (inputs/selects already; textarea added Phase 7 —
  IMPLEMENTED ON STAGING) prevents iOS focus zoom.
- Floating elements: WhatsApp bottom-end, assistant bottom-start, both
  safe-area aware; WhatsApp hides when apartment sticky bar or smart CTA
  is present; assistant raises above sticky bar ≤860px. Black-gold design,
  floating assistant + WhatsApp preserved (no change this lane).
- RTL: dir from layout per language; logical CSS properties used for
  chrome/hero/forms/floats; Arabic font stack + letter-spacing resets.
- Reduced motion + scripting:none fallbacks present for reveal animations.

## Classifications

- VERIFIED: timings/sizes above; asset strategy; tap-target/breakpoint/
  float-overlap rules in code.
- IMPLEMENTED ON STAGING: textarea 16px only (perf-adjacent UX).
- READY FOR OWNER APPROVAL: availability-API parallelization; any JS-bundle
  or TTFB work (hosting/DB decisions are owner's; none made here).
- BLOCKED: field CWV / Lighthouse — no browser or field data in this lane.
- NOT VERIFIED: real-device LCP/INP/CLS, 360/390px visual rendering,
  slow-4G behaviour. Owner's phone remains the verdict.
