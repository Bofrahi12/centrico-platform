# CENTRICO — Immersive Tour Implementation (2026-12-13)

**Status: implemented + tested LOCAL ONLY. NOT deployed — awaiting explicit user approval.**
Plan: `docs/IMMERSIVE-TOUR-PLAN-2026-12-13.md` (recommended decisions approved by user).

## What was built
Embedded immersive section on every existing apartment page (after hero/marquee,
before gallery/story/booking) — **no new route**, canonical/hreflang/sitemap untouched.

1. **Cinematic stage (240vh, sticky 100dvh):** opener photo (unit's own entrance,
   else terrace/balcony, else second living) zooms + capped blur (≤6px) and
   crossfades into the living room, which settles from scale 1.35/blur 5px.
   Gold progress hairline, localized intro («Entrez dans Centrico 2» / «ادخلوا
   إلى سنتريكو 16»…), honest room captions. rAF + passive scroll, transform/
   opacity/filter only.
2. **Room cards:** only rooms with real classified photos (3:4, ivory/charcoal/
   champagne). Missing rooms get **no card** — bathroom absent in 5/6/8/11/13,
   kitchen absent in 6; never substituted. Verified per unit in tests.
3. **Fullscreen viewer:** walk-in scale/blur settle, swipe (56px), keyboard
   (Esc, RTL-aware arrows), focus trap + focus return, 44px dot targets,
   counter, body scroll lock, neighbour preload only.
4. **End CTA:** honest price line («dès 629 MAD / nuit» / «Selon les dates»),
   Reserve scrolls to the **existing booking panel** (same apartment, same
   validation, focus moved to first field) + WhatsApp alternative.
5. **4 languages + RTL**, Arabic captions from existing `ROOM_LABELS`.
6. **Performance:** existing WebP srcset via `LuxImage`, all tour images lazy
   (apartment hero remains LCP), no new dependencies, one client component.
7. **Reduced motion:** static stage (living photo, no scroll-jacking/zoom/blur),
   instant viewer, auto scroll behavior.
8. **Feature flag:** `IMMERSIVE_TOUR=off` env disables instantly. Admin-uploaded
   (unclassified) photos auto-hide the tour; Gallery remains.

## Files
- `lib/tour.ts` (new) — data builder + flag
- `components/ImmersiveTour.tsx` (new) — stage/cards/viewer/CTA, strings ×4
- `components/views/ApartmentView.tsx` — wire tour (short unit name), nothing else changed
- `app/globals.css` — appended `it-` block (~66 lines), no existing rules touched
- `tests/immersive-tour.ts` (new) + `test:tour` script in `package.json`
- Backup of modified files: `docs/tour-backup-2026-12-13/` (full-tree tar hit
  disk quota; modified-files checkpoint saved instead)
- Screenshots: `docs/tour-screenshots/` (12 PNGs, viewed)

## Verification (actual, local prod build, copied DB)
- **Data tests 20/20:** all 17 units build; living+bedroom everywhere; missing
  bathroom/kitchen cards absent; opener entrance vs terrace/living fallback
  correct for the 9 no-entrance units; every photo belongs to its own unit;
  admin-photo fallback hides tour; labels FR/AR/EN/ES.
- **Browser QA 23/23** (CDP Chromium): FR 320/360/390 + desktop 1440, AR RTL 390,
  EN/ES smoke; zero horizontal overflow; zero console errors; stage intro/
  crossfade/living-settle screenshots viewed; viewer open/ArrowRight/Esc/focus-
  return; AR ArrowLeft advances; Reserve CTA reaches booking panel; C5 has no
  bathroom card at 320/360; reduced-motion static stage.
- **Full suites 460 passed / 0 failed** (19+66+17+25+42+51+120+19+81+20),
  `tsc --noEmit` clean, `next build` clean.
- Visual fixes after first screenshot pass: short unit name in tour (long
  marketing name overflowed title/caption), caption lifted above mobile sticky
  bar, stronger top scrim + eyebrow shadow, gentler blur caps.

## Notes / honest limits
- No unit has a matched façade→window pair: the «through the glass» moment is a
  zoom+blur crossfade illusion, captioned with real room labels — copy never
  claims a real walkthrough/360°.
- Stage sits between hero and gallery, so the page is longer; flag allows
  instant rollback. LCP unchanged by design (lazy images) — PSI before/after
  only measurable after an approved deploy.
- Management photo asks unchanged: bathroom (5, 6, 8, 11, 13), kitchen (6),
  building entrance/exterior.

**Next step: user approval to deploy (separate from implementation approval).**
