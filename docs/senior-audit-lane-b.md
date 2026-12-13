# CENTRICO Senior Audit — Lane B: Frontend / UX / Mobile / Nav

Date: 2026-12-13 (evening UTC). Scope: components/views, nav/header/footer,
cards, gallery, `app/globals.css`, mobile layout, sticky CTA, accessibility.
**No deploy/push.** Booking-form logic and SEO lib files untouched.

## Method / evidence

- Live Playwright (Chromium via local proxy bridge) against https://centrico.ma:
  19 page types (home FR/AR/EN/ES, property FR/AR, units 1/6/13-AR/17-ES,
  landing, contact FR/AR, reservation ±unit, guide, à-propos, conditions, 404)
  at 1440px with console/pageerror/failed-request capture + in-page a11y probes.
- Overflow sweep: 8 page types × 360/390/430/768/1024/1440 = 48 loads.
- Interactions (390px): burger menu, collection filter, FAQ, gallery
  mosaic→lightbox→arrow→Esc, sticky bar, AR unit, tab order, contrast samples.
- Link crawl: hrefs harvested from 19 live pages (all 4 languages) →
  316 unique hrefs; 134 unique internal paths status-checked live.
- Screenshots viewed (23, list below). Fixes verified in an isolated local
  copy (dev server) and by injecting the new CSS stratum into live pages and
  re-measuring geometry + screenshots. `npx tsc --noEmit` clean.
- Note: a first local-prod sweep was invalidated mid-run when another lane
  rebuilt `.next` (ChunkLoadError); those results were discarded, live is the
  evidence base. Other lanes were actively editing views/Gallery during this
  audit — see Coordination.

## Headline numbers (live, before fixes)

| Check | Result |
|---|---|
| Sitemap URLs | 124 (17 units × 4 langs + pages) |
| Internal paths crawled | 134 / 134 → HTTP 200, 0 broken |
| Page types audited | 19 (18×200, 404 page correct) |
| Console errors/warnings | 0 on all 18 real pages (404 logs its own 404) |
| Failed requests | 0 |
| Horizontal overflow (scrollWidth > innerWidth) | 0 / 48 sweep loads |
| Images | home 38 (37 lazy, 1 eager hero), unit 23 (21 lazy, 2 eager), 0 missing alt, 0 broken; empty alt only on decorative thumbs/preloads inside labelled buttons |
| Form inputs unlabelled | 0 (home 5, contact 6, reservation 12, unit 3) |
| Buttons/links without accessible name | 0 |
| Duplicate ids / broken same-page anchors / empty hrefs | 0 / 0 / 0 |
| H1 count / heading-order skips | 1 / 0 on every page type |
| html lang/dir | fr-MA/ltr, ar-MA/rtl, en/ltr, es-ES/ltr — all correct |
| Collection filter | 17 → 4 cards (CENTRICO 1), aria-pressed correct |
| Gallery | lightbox opens, focus→close btn, ArrowRight 2/8→3/8, Esc closes, focus returns to mosaic; mosaic next 3/8→4/8 |
| Menu | opens, focus→close, Esc closes, focus returns to burger |
| Sticky bar (unit, ≤768) | fixed bottom, h69, price+rating+Réserver+WhatsApp; WA float hidden while sticky present |
| Anchor #collection | section top 72px vs header 68px — not hidden under header |
| Tab order | skip-link → brand → lang FR/AR/EN/ES → burger → slide bars; 2px solid focus outline everywhere sampled |

## Findings table

| # | Issue | Evidence | Severity | Fix (local) | Test |
|---|---|---|---|---|---|
| B2 | **Burger menu unreachable at 360px** (and clipped at 390, AR mirrored) | Live 360: burger left 350 / right 394 → 9.5px visible; AR 360 left −34. Brand 114 + lang switch 190 + burger 44 + gaps/padding > 360. Screenshot `unit1-360.png` (no burger), `home-ar-390.png` (clipped) | **Critical** | `globals.css` ≤560: header padding-inline 14, gaps 8, brand 17px/0.14em, lang links min-width 36 (44 tall). Append-only stratum | Local copy: burger 315–359 @360 FR, 1–45 @360 AR, 322–366 @390; no header overlaps; `fixed-home-360.png`, `fixed-unit-390.png` |
| B3 | **Header nav overlaps language switcher 1021–1400px** | Live 1024: Contact 657–712 vs FR 695–739 (17px overlap). 1280: Contact 839–899 vs FR 854–898, Réserver right 1282 (clipped). Screenshot pre-fix in audit log | High | ≤1400: nav gap 14, header padding-inline 24, lang min-width 36, secondary nav (Surprises/Contact, still in menu+footer) hidden | Injected-CSS live measure: 1024 nav r622 < lang 701; 1280 nav r773 < lang 846, Réserver r1256; AR1280 no overlap; `fixed-home-1280.png` viewed clean |
| B4 | Sticky-bar price truncated at 360–390 | `unit1-360.png`: "dès 685 MAD / …" ellipsis | Medium | ≤560: price 18px, rating 10.5px, button padding-inline 14/12, gap 8 | Local copy 390: price text clientW=scrollW=206, truncated=false; `fixed-unit-390.png` shows full "dès 685 MAD / nuit" |
| B5 | Mobile-menu WhatsApp/call CTAs below fold | Live 390×844 menu screenshot: green sliver only. Injected-CSS measure before compaction: WA bottom 847, call 911 vs vh 844 | Medium | ≤560 menu compaction: padding-top 64, brand card smaller + tagline hidden, links 26px/1.15 min-h44, foot buttons min-h50 | Live+CSS: WA 713–765, call 777–829 < 844; `fixed-menu-390.png` viewed, both CTAs visible |
| B6 | Lightbox: page ghosted through 97% backdrop (sticky bar readable behind filmstrip); caption truncated "Chambre — Cent…" at 390 | `lightbox-390.png` | Low | Opaque backdrop `#100d0a`; ≤700 caption wraps, tools 44px, tighter gaps | Live+CSS: bg rgb(16,13,10), caption full 2 lines h33; `fixed-lightbox-390.png` viewed |
| B1 | `--muted` #7d7263 contrast 4.22:1 on ivory, 4.44:1 on paper (small text needs 4.5:1); used in 26 places (field labels, small print, card address…) | Token math vs `--ivory/--paper/--ivory-2` | Medium (a11y) | `--muted:#6f6353` → 5.25 / 5.52 / 4.77:1, same warm-grey family | Computed ratios; local copy computed style `--muted:#6f6353` |
| B7 | Touch targets < 24px (WCAG 2.5.8 AA): hero slide bars 44×22; footer nav links ~25px tall dense grid; `.link-arrow` 27px | In-page probe: small-target counts 16–43/page, mostly footer/inline links (inline text links are exempt; footer nav is not) | Low | Slide bars h32; footer f-links min-height 36 + gap 4 (building cards excluded); link-arrow padding-block 10 | CSS only; geometry of header/menu re-verified, no overflow introduced (scrollW=iw in verify runs) |
| B8 | Gallery thumbs: `role="listitem"` on `<button>` overrides button semantics; parent `role="list"` | Code read `components/Gallery.tsx` | Low (a11y) | Parent `role="group"`, button role removed (aria-label/aria-pressed kept) | tsc clean |
| B9 | Hero slideshow auto-advance (6s) had no touch pause mechanism (hover/focus only); manual slide tap didn't stop rotation (WCAG 2.2.2) | Code read `components/Motion.tsx`; gallery already pauses 20s after manual nav | Low (a11y) | `manualPause` state: manual navigation stops auto-advance permanently for the visit; progress fill shows paused | tsc clean; logic mirrors existing paused path |
| — | Identity: ivory/beige/charcoal/champagne preserved in all screenshots; arch motif, serif display; animation is present but reduced-motion guards exist throughout (25 keyframes, all major ones disabled under `prefers-reduced-motion`; no-JS guards present) | Screenshots + CSS grep | OK | No change | — |
| — | Images: srcSet 480/828/1280/1600 + sizes everywhere sampled; hero priority/eager exactly 1 per page (unit 2: hero + gallery cover — Gallery priority already being addressed by perf lane, see Coordination); aspect-ratio containers → low CLS risk; LuxImage has no width/height attrs but fills absolute-positioned frames | Live probe + code | OK | No change | — |
| — | AR RTL: dir=rtl, nav/header mirrored, sticky text Arabic with Latin price, arrows flipped via CSS, lang switch order reversed correctly | `home-ar-390.png`, `unit-ar-390.png`, probe | OK (except B2 clipping, fixed) | — | — |
| — | SmartCta: hidden while availability search on screen (by design, no duplicate CTA), WA float suppressed when SmartCta/sticky in | `home-smartcta-360.png` (search visible, no bar), sticky probe waVis 0/hidden | OK | No change | — |

## Changed files (local only, no deploy)

1. `app/globals.css` — appended "SENIOR AUDIT LANE B 2026-12-13" stratum
   (~70 lines: B1–B7). No existing rules edited.
2. `components/Gallery.tsx` — thumbs role fix (B8), 3 lines.
3. `components/Motion.tsx` — hero manual-pause (B9), ~8 lines.
4. `docs/senior-audit-lane-b.md` (this file) +
   `docs/senior-audit-lane-b-screenshots/` (23 PNGs).

## Screenshots (docs/senior-audit-lane-b-screenshots/)

Live before fixes: `home-fr-desktop-1440.png`, `home-ar-desktop-1440.png`,
`home-390.png`, `home-ar-390.png`, `home-768.png`, `home-1024.png`,
`unit1-desktop-1440.png`, `unit1-390.png`, `unit1-360.png` (burger missing),
`unit-ar-390.png`, `unit1-sticky-scrolled-390.png`, `contact-390.png`,
`reservation-390.png`, `menu-390.png` (CTAs below fold), `lightbox-390.png`
(ghosting + truncated caption), `home-smartcta-360.png`,
`collection-filter-360.png`.
After fixes (local copy / live+injected CSS): `fixed-home-360.png`,
`fixed-unit-390.png`, `fixed-home-1024.png`, `fixed-home-1280.png`,
`fixed-menu-390.png`, `fixed-lightbox-390.png`.

## Tests

- `npx tsc --noEmit` — clean (run twice, after Gallery/Motion edits).
- Playwright verify runs above (geometry assertions, not just screenshots).
- `npm test` not run: it is the backend booking suite (temp DB), unrelated
  to these frontend changes and other lanes were using the machine.
- Full production build not run: another lane was rebuilding `.next`
  concurrently; build should be run once by whoever integrates/deploys.

## Remaining issues / coordination

1. **Deploy needed for B2–B9 to reach guests** — burger at 360 is the
   urgent one (small Android phones currently have no visible menu button;
   language switcher + footer links still work as fallback navigation).
2. Gallery cover `priority` duplication (unit pages: 2 eager images) was
   already being edited by another lane at 19:12 UTC (comment in
   Gallery.tsx) — left to them; my B8 edit is in the thumbs block only,
   check for merge overlap there.
3. Views (Home/Apartment/Property/Collection/Sections) were being edited
   by other lanes during this audit (mtimes 19:12–19:14); I made no edits
   there. Re-run the 360/1024/1280 header checks after integration.
4. Inline text links in guide/à-propos/policy body copy are 18–22px tall —
   WCAG-exempt as inline links, left as-is for editorial rhythm.
5. Hero proof ratings at 390 sit partly under the floating WhatsApp button
   (first viewport only; button hides near search/sticky). Cosmetic, left.
6. `--bronze` #9a7b4f on ivory is 3.54:1 — used only for large serif
   italics/numerals/icons (large-text threshold 3:1), acceptable; do not
   use it for small body text.
7. Local verification was partially hampered by machine memory pressure
   (renderer crashes, /tmp tmpfs 93% full from the isolated copy — cleaned
   up). Desktop 1440 post-fix geometry could not be re-measured cleanly
   (one unstyled load); 1440 was clean pre-fix and my ≤1400 rules do not
   apply there, but the integrator should eyeball 1440 once.
