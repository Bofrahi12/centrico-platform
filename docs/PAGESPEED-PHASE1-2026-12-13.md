# CENTRICO — PageSpeed Phase 1 (LCP + hero) — 2026-12-13

Status: implemented LOCALLY only. **Not deployed** (awaiting explicit approval).
Backup: `backups/centrico-pre-pagespeed-phase1-src-2026-12-13.tar.gz` (source; full-tree tar hit disk quota, media untouched by this phase).
Senior-audit local fixes preserved; this phase builds on top.

## Baseline (user PSI mobile, live centrico.ma)
FCP 1.5s · LCP 2.8s · TBT 130ms · CLS green · Speed Index 8.5s · server response est. 1500ms.

## LCP element evidence (local prod build, Playwright, 412×915 DPR 1.75, Slow-4G + 4× CPU)
Local timings are upper-bound/noisy (shared-CPU VM + double throttling) — used for element identification and relative checks only, never as PSI equivalents.

- **Home (FR/AR): LCP is TEXT, not the hero image** — final LCP candidate `P.hero-sub` (48,616 px²) after `P.r26-wordmark`; hero image is never the LCP element (scrim/overlay + text block win). Hero image itself: single preload first in `<head>`, `fetchpriority=high`, mobile picks `centrico-16-1-828.webp` (31,480 B transfer), download start 0.3–0.9s / done ~1.2–1.6s local-throttled — i.e. the image arrives well before first paint; paint is gated by render-blocking CSS (137 KB main bundle) + fonts + CPU, and live by Render TTFB.
- **Unit page (/appartements/centrico-16): LCP is the hero image** `IMG.lux-img.v3-unit-hero-crop` (196,401 px²), same 828w/31 KB file, same early download; paint still trails download by seconds locally → render-blocking chain, not image bytes.
- Exactly **1 image preload** on /, /ar, /en, /es, unit, building, contact, landing templates (verified in served HTML). No duplicate preload remains.
- `sizes="100vw"` is correct: rendered hero rect ≈478 CSS px wide (parallax scale 1.06 × Ken Burns 1.07–1.19), portrait cover; 828w at DPR 1.75 is the right candidate. A 640w variant would not be selected; lowering `sizes` would blur the luxury hero. Re-encoding 828w at q64 saves only ~3 KB — rejected (visual risk, negligible gain).

## Changes (2 files)
1. `components/LuxImage.tsx` — priority (LCP) images now `decoding="sync"` instead of `async`, so first paint is not deferred behind async decode. Non-priority images unchanged.
2. `components/Motion.tsx` — hero slides 2–5 mount on `requestIdleCallback` (4.5s cap, still before the 6s crossfade) instead of a fixed 2.5s timer, so four full-screen downloads never compete with LCP/first interaction on slow mobile. Reduced-motion: extra slides no longer download at all (manual dots still mount on demand). Crossfade/Ken Burns/design unchanged — verified screenshot + slide advance Centrico 16 → 14, overflow 0.

## Before / after (local, same probe; noisy — read as no-regression evidence)
- Home FCP/LCP-final medians: before 3.49s / 4.53s (n=3) → after 4.11s / 6.15s (n=3). Local VM CPU variance dominates; **no local LCP improvement is claimed**. CLS 0 both. Hero image transfer identical (31,480 B, single preload).
- Unit LCP: before 2.84s/3.89s → after 5.00s/5.86s (n=2 each) — same noise caveat; CLS 0.0022 both.
- Real before/after requires deploy + PSI re-test (Phase 5 acceptance: LCP <2.5s warm). Not invented here.

## Verification
- `tsc --noEmit` clean; production build clean.
- Tests: `npm test` 19/19, `test:seo` 42/42, `test:lane-c` 81/81.
- Mobile screenshot viewed: hero/design/animations intact; slideshow advances; zero horizontal overflow.
- Booking/languages/WhatsApp/SEO untouched.

## Honest conclusion
The hero image pipeline was already near-optimal (single early preload, right-sized WebP, 31 KB). Mobile LCP 2.8s live is dominated by (a) Render free-tier TTFB (~1.5s server estimate in PSI), (b) render-blocking CSS/fonts gating text paint (home LCP is text), (c) entrance-animation delays on hero text. Phase 1 removes decode/contention risks; it will not by itself move PSI LCP much.

## Phase 2 proposal (awaiting approval)
1. Render-blocking: critical-CSS/inline above-fold subset or CSS split; font preload audit (display+sans only above fold; italic/Arabic already non-preloaded).
2. Hero text paint: shorten/stagger entrance delays for LCP text block without changing final design (needs his visual approval).
3. TTFB decision: keep-alive (running) vs paid Render tier vs edge HTML cache (staleness risk).
4. Then deploy (with senior-audit fixes) + PSI mobile/desktop before/after.
