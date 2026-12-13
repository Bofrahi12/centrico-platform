# CENTRICO tour — smoothness upgrade (2026-12-13)

User: «وزيد طوروم خصوم صور يدوزو بسلاسة» — develop them further, the
photos must transition smoothly. Tour stays on units 1, 2, 15, 16, 17.

## Root causes of jank in the previous build

1. Scroll progress lived in React state: every scroll frame
   re-rendered the whole tour section (stage + room cards + CTAs).
2. Both full-screen stage layers animated `filter: blur()` +
   `brightness()` — a full-screen repaint per frame, the classic
   low-end Android jank source. The viewer walk-in also blurred.
3. Viewer room change remounted a single layer (hard cut + scale),
   neighbours were preloaded but never `decode()`d, and swipe only
   reacted on release (no finger tracking).

## Changes (`components/ImmersiveTour.tsx`, `app/globals.css`)

- **Zero React re-renders per scroll frame.** One rAF loop writes
  `transform`/`opacity`/`visibility` directly to layer refs;
  geometry is cached (no layout reads per frame); the loop runs
  only while the stage is near the viewport
  (IntersectionObserver) and `will-change` applies only then.
- **Damped glide:** displayed progress eases toward the scroll
  target with frame-rate-independent exponential damping
  (τ ≈ 95 ms), so chunky touch/wheel steps melt into one
  continuous move while still tracking the finger.
- **No animated blur/filter anywhere.** Depth comes from
  transform/opacity only plus a charcoal veil whose opacity peaks
  mid-crossfade. Longer overlapping fade (0.40→0.72), gentler
  push-in (scale 1→2.1) and settle (1.28→1.00), easeInOutCubic.
- **Preload + decode before appearance:** opener/living/first rooms
  warm up 900 px before the stage (exact srcset variant +
  `img.decode()`); viewer neighbours decode ahead; room cards warm
  their viewer image on hover/focus/touch. No pop-in mid-fade.
- **Viewer crossfade:** previous room fades/scales out under the
  new one (0.6 s cubic-bezier), caption rises in. Swipe now
  follows the finger with resistance, advances on distance
  (>48 px) or velocity, otherwise springs back (0.5 s).
- Hidden layers get `visibility:hidden` (compositor carries only
  what is on screen). `prefers-reduced-motion` static fallback
  preserved; hero stays LCP (tour images still lazy, warmed only
  near the viewport); 4 languages + RTL unchanged; booking flow
  untouched.

## Measured frame smoothness (local prod build, CDP Chromium,
390×844 DPR 2, 4× CPU throttle, scripted 3.2 s scroll through the
stage down + up, Centrico 2)

| Metric | Before | After (run 1) | After (run 2) |
|---|---|---|---|
| Scroll down p99 frame | 33.3 ms | 33.4 ms | 33.3 ms |
| Scroll up p99 frame | 49.9 ms | 16.8 ms | 16.8 ms |
| Worst frame | 83 ms | 50 ms | 33 ms |
| Frames >32 ms (down+up) | 12 | 5 | 5 |
| Frames >50 ms | 3 | 0 | 0 |
| Long tasks (>50 ms) | 2 (52, 59 ms) | 1 (51 ms) | 0 |
| Viewer transitions max frame | 50 ms | 50 ms | 50 ms |
| Console errors | 0 | 0 | 0 |

Honest caveat: headless SwiftShader is not a low-end Android GPU;
the removed full-screen blur and per-frame React renders are the
changes that matter most on real phones, and they do not show at
full weight here. User phone verdict remains final.

Screenshots: `docs/tour-smooth-screenshots/` (before/after stage
mid-crossfade + viewer, viewed).

## Verification

- `tsc --noEmit` clean, `next build` clean.
- Full suites **461 passed / 0 failed** (19+66+17+25+42+51+120+
  19+81+21 tour).
- Local AR/EN/ES tour present, C9 (non-tour unit) absent.
- Backup of modified files:
  `~/workspace/backups/centrico-tour-smooth-2026-12-13/`.
