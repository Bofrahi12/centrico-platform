# CENTRICO — Mobile LCP diagnosis (STAGING ONLY) 2026-12-14

No deploy, no DNS/hosting change, no source edits. Server under test:
pre-Phase-3 production build at http://127.0.0.1:3100/ (not rebuilt/restarted).
VM: 4 vCPU (nproc=4, shared). Load avg recorded per run below.

## 1. Exact LCP element

**It is hero TEXT, not the hero image** — in every Lighthouse run (old + new)
and every Playwright PerformanceObserver run:

- Selector: `main#contenu > section.hero > div.hero-in > p.r26-wordmark`
- Snippet: `<p class="r26-wordmark" dir="ltr" aria-hidden="true" style="--hero-i:1">CENTRICO</p>`
- Mobile rect: x=18, y=157, **376×18 px** (412×823 viewport, DSF 1.75);
  LCP entry size ≈15,364–16,284. Desktop rect 1185×23.
- LCP progression (unthrottled mobile, median run): `B "CENTRICO"` (header
  brand, 105×17, size 2,226) at FCP 1,176ms → `P.r26-wordmark` at 1,404ms.
  The hero `<img>` (centrico-16-1-828.webp, eager, fetchpriority=high,
  preloaded) **never becomes an LCP candidate**, despite covering the
  viewport — it sits in `.mx-slide` (opacity/transition + Ken Burns
  transform + gradient overlays). Preloading it further cannot fix LCP.
- Screenshots: `docs/phase3-screenshots/lcp-mobile.png` (412×823, viewed)
  and `lcp-mobile-annotated.png` (red outline = the LCP element: the small
  letterspaced "CENTRICO" line above "THE ART OF STAYING").

The element is animated: `animation: r26WordmarkIn 1.1s … both;
animation-delay: calc(var(--hero-i)*.06s)` = 60ms delay, keyframes
opacity 0→1, translateY(18px)→0, letter-spacing .5em→.34em (mobile).
Lighthouse flags it as a non-composited animation (letter-spacing).

## 2. Three fresh mobile Lighthouse tests (identical conditions)

Lighthouse 13.8.0, headless Chromium (Playwright chromium-1243),
form-factor=mobile, simulated throttling (Slow 4G, CPU ×4), cold cache,
URL http://127.0.0.1:3100/ , 01:28:48–01:30 UTC. JSONs: /tmp/centrico-lh2/mobile-{1,2,3}.json

| Run | Load avg before | Score | FCP | LCP | TBT (INP proxy) | CLS | SI | TTI | obs FCP | obs LCP |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1.15 | 54 | 1.39s | 4.19s | 3,026ms | 0 | 4.08s | 5.79s | 1,400 | 1,630 |
| 2 | 3.10 | 55 | 1.40s | 4.12s | 3,322ms | 0 | 3.92s | 5.79s | 1,302 | 1,513 |
| 3 | 5.52 | 44 | 1.49s | 5.09s | 7,483ms | 0 | 7.10s | 10.62s | 2,585 | 2,903 |
| **Median** | — | **54** | **1.40s** | **4.19s** | **3,322ms** | **0** | **4.08s** | **5.79s** | **1,400** | **1,630** |

INP is a field metric, not measurable in lab navigation; TBT is the proxy.
Median LCP 4.19s reproduces the prior 4.15s (score 57→54, TBT worse) —
run 3 coincided with a load spike (5.52 on 4 vCPU); runs 1–2 at lower load
still give LCP ≈4.1–4.2s, so the result is **not** explained away by CPU
contention. Desktop same build (prior): 96 / FCP 0.61 / LCP 0.95 / TBT 130.

## 3. Delay breakdown (where the 4.15–4.19s goes)

Lighthouse `lcp-breakdown-insight` (median of prior 3 runs): TTFB subpart
79ms, **element render delay 1,278ms**, resource load delay/duration **0ms**
(text LCP — no resource to load). Simulated LCP 4,148ms = Lantern
extrapolating that render delay onto Slow-4G + 4× CPU. Fresh runs:
render delay 1,475–1,556ms (runs 1–2), TTFB subpart 38–74ms.

Observed (unthrottled mobile viewport, Playwright, median of 3, load ~1.7):
TTFB 93ms → preloaded fonts done ~195ms → hero image done 291ms → both CSS
sheets done ~314ms → **FCP 1,176ms → LCP 1,404ms**. All critical resources
finish by ~320ms; ~860ms of the pre-FCP time is main-thread rendering, and
LCP lands a further ~228ms after FCP.

Component quantification:
- **Server/TTFB: not the local problem.** 34–103ms observed; simulated
  TTFB 459–518ms is Lantern's added RTT. (Live Render ~1.5s per user's PSI
  is a separate, real, live-only cost.)
- **Hero image load: not LCP.** Done ~245–317ms observed; blocking it
  entirely gave FCP 988 / LCP 1,192 (single run) — no regression.
- **Fonts: not blocking.** Cormorant normal + Manrope preloaded (done
  ~195ms); Cormorant *italic* (39KB) is not preloaded and finishes
  ~980–1,090ms, suspiciously near FCP — but blocking it (×2) and blocking
  all fonts (×1) did **not** improve FCP (1,104–1,684 / 1,088). font-display
  is swap everywhere. Low priority.
- **CSS render-blocking:** 2 sheets, 157KB raw / 29.5KB transfer;
  render-blocking-insight est. savings 419–479ms simulated; unused CSS
  15KiB (59% of main sheet). Real but secondary to layout cost below.
- **Style & layout: the dominant cause.** CDP trace (unthrottled mobile):
  first `UpdateLayoutTree` 223ms (1,624 elements) + first `Layout` **685ms**
  (2,740 layout objects, full layout) before FCP; Paint 185ms total.
  Lighthouse main-thread (simulated): Style & Layout 3,450ms of 7,983ms
  total (prior median), 4,131–4,185ms in fresh runs 1–2 — the largest
  category, ahead of Script Evaluation 1,500–1,850ms. Page is ~1,500 DOM
  nodes, 35,218px tall at 412px wide, zero `content-visibility` in CSS —
  the browser styles/lays out the entire 43-screen page before first paint.
- **JS execution:** bootup-time 1,673–2,058ms simulated; worst long task
  1,348ms simulated (prior). Blocking all JS (single run): FCP 908 /
  LCP 1,056 vs median 1,176 / 1,404 — JS/hydration costs ~270–350ms
  observed, but a 592ms layout long task remains with no JS at all.
- **Entrance animation (render delay after FCP):** LCP−FCP = 212–400ms
  across runs. Diagnostic with animations disabled via CSS interception
  (×2, verified computed animation:none): LCP element becomes `p.hero-sub`
  and LCP = FCP exactly (1,268 / 1,564ms) — the opacity-0 hero animations
  suppress/delay the LCP candidate. A crude `content-visibility` injection
  (×2) was inconclusive (FCP 1,000 / 1,316; wrong intrinsic sizes halve
  document height) — needs proper per-section intrinsic sizes to judge.

Applied-throttling cross-check (CDP CPU ×4 + 150ms/1.6Mbps, ×3, load
1.9–2.4): FCP median 2,428ms, **LCP median 3,028ms**, TBT-observed median
~1,418ms, CLS 0. Real throttled rendering is bad but ~1.1s better than
Lantern's simulated 4.15s — simulation overstates; the underlying render
delay is real. Unthrottled desktop LCP 1,692–1,704ms observed (same text
element) vs mobile 1,392–1,440ms: the page is render-bound everywhere,
mobile throttling multiplies it.

**Dominant cause, with evidence:** element render delay caused by
(1) full-page style/layout of a 1,500-node / 35k-px document with 157KB CSS
before first paint (~900ms observed unthrottled, ×4 under mobile CPU
throttling), plus (2) opacity-0 entrance animations gating the LCP text
candidate (~230–400ms observed). Not server, not hero image, not fonts.

## 4. PSI / WebPageTest

Staging is localhost — PSI cannot reach it. PSI API for live
https://centrico.ma/ (mobile) attempted once → **HTTP 429** quota exceeded
(no API key), saved /tmp/centrico-lh2/psi-live.json. WebPageTest not run
(requires account/API key). Controlled local Lighthouse + applied-throttling
Playwright is the alternative; limits: shared-CPU variance (load 1.15–5.52
during runs), localhost network ≠ Render, simulated ≠ field INP/LCP.
Live baseline remains user's PSI 2026-12-13: FCP 1.5 / LCP 2.8 / TBT 130 /
SI 8.5, server ~1.5s.

## 5. Ranked fix recommendations (no code changed here)

1. **Stop animating the LCP/above-fold text from opacity 0.** Remove or
   shorten (<300ms, transform-only) the hero entrance animations
   (`r26WordmarkIn`, `heroUp`, word-up) at least for wordmark/H1/sub.
   Measured effect of disabling: LCP = FCP, −230–400ms observed, more
   under throttling. Also drop letter-spacing from keyframes
   (non-composited, forces layout each frame).
2. **Cut initial style/layout.** `content-visibility:auto` with correct
   `contain-intrinsic-size` per below-fold section (or defer rendering
   below-fold sections), trim DOM (1,500 nodes / 35k px), split the 157KB
   CSS (59% unused on home) and inline critical hero CSS. Target: first
   Layout 685ms → <200ms observed. This is the biggest lever for both
   FCP and LCP under 4× CPU.
3. **Defer hydration of below-fold client components** (bootup ~1.7–2.1s
   simulated; JS block test ≈ −270ms FCP / −350ms LCP observed).
4. **Slideshow images:** hero preload is fine and not LCP; compress/replace
   lazy slides (image-delivery est. savings 161KiB; centrico-4 slide
   110KB) and delay loading slides 2–5 until after LCP/idle — they compete
   for bandwidth/CPU on Slow 4G (317KB images total).
5. **Fonts (minor):** preload Cormorant italic or drop a weight; measured
   FCP effect ≈0 locally, but it is 39KB arriving late on Slow 4G.
6. **Live only:** Render free-tier TTFB ~1.5s (user PSI) will dominate live
   LCP once render delay is fixed; paid instance / CDN caching of HTML is
   the live-side decision. Local TTFB 34–103ms proves app code is fast.

Artifacts: /tmp/centrico-lh2/{mobile-1,2,3}.json, probe.jsonl,
probe2.jsonl, probe3.jsonl, trace-mobile-trace-1.json, psi-live.json;
screenshots docs/phase3-screenshots/lcp-mobile{,-annotated}.png.
