# CENTRICO 2026 Redesign — Frontend Architecture Audit (Lane A)

Date: 2026-12-12 · Scope: read-only audit, no code edited
Project: `~/workspace/centrico-platform` (Next.js 15.5, React 19, no animation library)
Live: centrico-platform.onrender.com

Files audited: `app/globals.css` (2,046 lines), `app/layout.tsx`,
`components/Chrome.tsx`, `Motion.tsx`, `Reveal.tsx`, `Magnetic.tsx`,
`Marquee.tsx`, `LuxImage.tsx`, `Sections.tsx`, `Collection.tsx`,
`Gallery.tsx`, `AvailabilitySearch.tsx`,
`components/views/HomeView.tsx`, `ApartmentView.tsx`, `PropertyView.tsx`
(plus `lib/i18n/dict.ts` hero strings and `lib/editorial.ts` accents where
they decide what the frontend renders).

---

## 1. Verdict

**This is a refinement, not a rebuild.** The 2026 brief's palette, editorial
typography, cinematic hero, staggered entrance, mask reveals, parallax,
compact-on-scroll header, reduced-motion and mobile safeguards are already
substantially present — built in dated strata inside one append-only
`globals.css`. A redesign that rewrites this would destroy working,
screenshot-verified behaviour (header fit at 390px, RTL, Arabic type,
no-JS visibility, gallery/lightbox, booking surfaces) for no visual gain.

What is genuinely missing or wrong against the brief, in priority order:

1. **Hero hierarchy is inverted.** `THE ART OF STAYING` is a decorative,
   `aria-hidden`, 11–14px eyebrow (`.hero-art`); the H1 is the localized
   line ("Découvrez un séjour plus raffiné à Tanger"), and a third line
   ("Luxury fit into your stay", `.slogan`) competes with both. The brief
   wants the opposite: THE ART OF STAYING as headline, localized line as
   support.
2. **No horizontal editorial scroll** anywhere except thumbnail strips,
   room chips and the marquee.
3. **No card tilt.** The CSS comment at globals.css:1863 says "hover lift /
   zoom / tilt" but only lift + image zoom exist; there is no
   `perspective`/`rotateX`/`rotateY` in the codebase.
4. **Mobile hero is not full-screen** (`@media(max-width:700px){.hero{min-height:0}}`,
   globals.css:557) and the docked search + CTAs + ratings proof make the
   desktop hero taller than `100svh` in practice — "cinematic full-screen"
   is diluted by conversion furniture.
5. **Gold is not yet "sparing."** Champagne/bronze appears on eyebrows,
   rules, arch frames, pills, marquee dots, nav indicators, scroll
   progress, stat rules, button shine — plus three infinite pulse
   animations (`mxArchGlow`, `mxRulePulse`, `mxStatRule`, `mxWaPulse`).
   Infinite pulsing gold reads promotional, not quiet-luxury.
6. **Two parallel reveal systems** (`.reveal`/Reveal.tsx IO and
   `html.mx-on .mx-io` observer owned by Chrome.tsx) and an append-only
   stylesheet with duplicated selectors (`.hero`, `.search-card`,
   `.mx-slide-ui` top set three times at globals.css:1960–1969, `.v3-card`
   animation declared then cancelled) make every new change a specificity
   risk.

Everything else in the brief is present and should be **reused, tuned,
and extended in one new final CSS stratum** — not replaced.

---

## 2. Current design system

### 2.1 Tokens (globals.css:2–15, 477–486, 785+, 1971)

| Token | Value | Notes |
|---|---|---|
| `--ivory` / `--paper` / `--ivory-2` / `--stone` | `#f7f2e9` / `#fbf8f1` / `#efe7d8` / `#e3d9c8` | Warm ivory/cream — brief satisfied |
| `--ink` / `--ink-2` / `--muted` | `#211d18` / `#4a4339` / `#7d7263` | Warm charcoal-brown, not neutral black |
| `--charcoal` / `--charcoal-2` | `#1c1915` / `#26221c` | Added in luxury stratum; used sparingly (mobile menu, footer is `--ink`) |
| `--bronze` / `--bronze-dark` / `--champagne` / `--bronze-soft` | `#9a7b4f` / `#7c6238` / `#c8a97e` / `#b08d57` | Champagne-gold family — brief satisfied, usage too frequent (§1.5) |
| `--hairline` | `rgba(154,123,79,.35)` | Editorial hairlines |
| `--unit-accent` | per-unit/building, set inline from `lib/editorial.ts` | Accents include greens (`#3f6b62`, `#5d7350`, `#4e7052`) and terracotta (`#8c5a44`) — deliberate per-unit identity, but they dilute the ivory/charcoal/champagne system on cards/chapters |
| `--pad` / `--max` | `clamp(20px,5vw,72px)` / `1320px` (header widened to 1520px at globals.css:761) | Header and body columns no longer share one measure |
| `--radius-l/m/s`, `--shadow`, `--shadow-soft`, `--ease` | 28/20/14px, warm shadows, `cubic-bezier(.22,1,.36,1)` | One easing curve everywhere — good |
| Arch radius | `170–220px 170–220px var(--radius-l) var(--radius-l)` on `.v3-card-media`, `.hero-arch`, `.v3-menu-brand`, `.v3-footer-building`, `.v3-other-card` | The house signature; keep |

Gaps: no fluid type scale tokens (every component repeats its own
`clamp()`), no spacing scale, no z-index scale (header 60, menu 70,
lightbox 90, consent 120, WA float 55, sticky bar 56 — by accretion),
no motion-duration tokens (0.3s–1.7s chosen per rule).

### 2.2 Typography (`app/layout.tsx`, globals.css:341–381)

- Display: **Cormorant Garamond** 500/600 (`--font-display`), italic as a
  separate non-preloaded instance (`--font-display-italic` → `--serif-italic`,
  globals.css:1971) for `em`, numerals, character lines.
- Sans: **Manrope** 400/600/700/800. Arabic: **IBM Plex Sans Arabic**
  400/600/700, `preload:false`, with letter-spacing/uppercase correctly
  stripped for `html[lang^="ar"]` (joining letters) and larger line-height.
- Editorial devices already in use: numbered eyebrows (`.v3-eyebrow` +
  `.v3-num` italic serif numerals 01–11 on home), `.eyebrow` with 38px
  rule, italic champagne `em` inside H1/H2, `.chapter-character` /
  `.ph-character` italic character lines, outlined footer wordmark
  (`.v3-footer-art`, `-webkit-text-stroke`), letter-spaced uppercase
  micro-labels (`.18em–.52em`).
- Type sizes: hero H1 `clamp(46px,7.6vw,104px)`, section H2
  `clamp(38px,5.6vw,64px)`, page-hero H1 `clamp(44px,7.4vw,96px)`.
- Gap: `.hero-art{letter-spacing:.52em;white-space:nowrap}` is the widest
  tracked line on the site; at 360px it survives only via the 700px
  override (`.34em`, 26px rules). Any hero rework must re-verify 360px
  in FR/EN/ES/AR.

### 2.3 Layout patterns

- Home (`HomeView.tsx`, 669 lines): hero → marquee → intro split with
  collage → two building `.prop-card`s (second offset 48px) → full-bleed
  `.v3-silence` manifesto → featured `UnitChapter`s (alternating
  `.chapter`/`.flip`) → `Collection` asymmetric 12-col grid
  (`SPANS=[7,5,4,4,4,5,7,4,4,4,12]`, Collection.tsx:221) → surprises film
  → `.home-gallery` mosaic → direct-booking / facilities / experiences /
  maps / guide cards / FAQ. Eleven numbered sections is long; the
  editorial rhythm is strong but the page asks a lot of scrolling.
- Property (`PropertyView.tsx`): `.page-hero.building-hero` (parallax,
  character line, meta chips) → marquee → intro split → proof list →
  gallery grid composed by photo count (4/7) → unit chapters + index rows
  → facilities → FAQ → location + other-building card + search.
  Idrissia ("residence", square frame) vs Bendiban ("pied-à-terre", arch
  frame) treatments are a real, tasteful differentiation — keep.
- Apartment (`ApartmentView.tsx`): `.page-hero.unit-hero` → marquee →
  `detail-grid` (Gallery + story + room chapters + details + facilities +
  ratings | sticky `UnitBookingPanel`) → location → FAQ → related index
  rows. Mobile sticky booking bar (`.sticky-bar`, ≤960px) hides the WA
  float via `body:has(.sticky-bar)`.
- Chrome (`Chrome.tsx`, 464 lines, client): fixed header (overlay →
  solid/scrolled), active-section nav indicator, scroll-progress hairline,
  language switcher (FR/AR/EN/ES), magnetic Réserver button, full-screen
  staggered mobile menu (focus trap, Escape, scroll lock), footer with
  outlined art line + building cards, WA float that hides over search /
  booking panel / sticky bar (IO-driven).
- Sections (`Sections.tsx`, server components): `UnitChapter`,
  `UnitIndexRow`, `FacilitiesGrid`, `RatingsGrid`, `MapCard`,
  `DirectBooking`, `FaqSection/List`, `DistanceChips`, `Specs`,
  `PriceLine`. **Bug to fix in passing:** `UnitChapter` passes
  `sizes="220px"` to a ~700px-wide chapter image (Sections.tsx:69; the
  same value is correct for the index thumb at :118) — featured chapters
  download an undersized WebP variant and render soft.

### 2.4 Images (`LuxImage.tsx`)

Plain `<img>` with pre-generated static WebP `srcset` (480/828/1280/1600),
`loading`/`fetchPriority` by `priority` prop, absolute-fill
(`.lux-img{position:absolute;inset:0}`) so **every parent must reserve
space** (aspect-ratio/min-height) or CLS follows. This replaced
next/image after the optimizer collapsed the Render instance — do not
reintroduce runtime transcoding. Non-`/media/` URLs (admin uploads) fall
back to a plain img with no srcset.

---

## 3. Motion already present (inventory)

No library; CSS + IntersectionObserver + rAF-throttled passive scroll
listeners, transform/opacity/clip-path only. This discipline is correct
and must be the constraint for all new motion.

| Primitive | Where | Behaviour | Reduced-motion / no-JS |
|---|---|---|---|
| `Reveal` variants `up/left/right/scale/clip` | Reveal.tsx; used across Home/Property/Apartment | IO threshold 0.02, 2.6s safety reveal, `delay` prop | `.in` added immediately; `@media(scripting:none)` forces visible |
| `Reveal variant="text"` (`.v3-text-mask/.v3-text-line`) | Reveal.tsx:111; **only used in ContactView** | Line-mask headline rise, padding protects Arabic ascenders | Static via CSS stratum |
| `Reveal variant="image"` (clip wipe + inner settle) | Reveal.tsx:120; **only ContactView** | `clip-path:inset(0 100% 0 0)` → 0, inner scale 1.1→1, RTL mirrored | Static |
| `Reveal variant="depth"` (`--v3-depth-y`) | Reveal.tsx:84; **only ContactView** | Scroll-linked drift, coarse-pointer factor 0.45, data-saver halved | No listeners |
| `Parallax` (`--parallax-y`, child scale 1.08) | Reveal.tsx:180; Home hero (30) + silence (36), Property/Apartment heroes (26) | rAF, IO-gated to near-viewport, gentle on touch | No listeners |
| `HeroSlideshow` + Ken Burns (`mxKen`) | Motion.tsx; 5 real photos, 6s crossfade 1.7s, caption + progress bars, lazy-mount slides 2–5 after 2.5s, pause on hover/focus/hidden tab | Slide 1 server-rendered + `priority`; reduced-motion = static slide 1, manual bars work |
| `Counter` | Motion.tsx:96; home stats | Counts up once at 35% visibility, tabular nums | Final value server-rendered |
| `Marquee` (`mxMarquee` 38s) | Marquee.tsx; home/property/apartment | Duplicate track aria-hidden, edge mask, pause hover/focus | Static, `transform:none` |
| `Magnetic` (`--v3-magnetic-x/y`, max 10px) | Magnetic.tsx; **only header Réserver** (Chrome.tsx:325) | Fine-pointer + hover only, resets on focus | Fully inert |
| Hero word-mask (`HeroWords`, `.v3-word-in`, `--v3-w` stagger 0.11s) | HomeView.tsx:102, globals.css:990 | Each H1 word rises in its own clipped box | `animation:none`, visible |
| Hero child stagger (`heroUp`, nth-child delays .12–.48s) | globals.css:87 | Eyebrow/art/H1/slogan/sub fade-up | `animation:none` — but nth-child coupling breaks silently if hero DOM order changes |
| `.mx-io` reveal system | Chrome.tsx:213 observer + globals.css:1807 | Section heads/cards/rows/footer rise 36px; chapter numerals pop (scale/rotate); collection cards stagger via `--v3-i × 75ms` (`mxCardIn`, backwards fill) | Observer never installed; hidden state only under `html.mx-on` |
| Mobile menu stagger (`v3MenuIn`, `--v3-stagger`) | Chrome.tsx + globals.css:1225 | Brand, links, lang, foot rise in sequence | Covered by v3 reduced-motion stratum |
| Gallery motion | Gallery.tsx: mosaic auto-advance 5.5s (paused hover/focus/lightbox/offscreen/hidden/reduced, 20s after manual nav), directional enter animations, lightbox zoom/pinch/pan/swipe, filmstrip | Auto-advance off under reduced-motion |
| Hover language | globals.css:1863 (fine pointers): card lift −9px, image zoom 1.07–1.14 + 0.35° rotate, arrow slide, button shine sweep + lift, chip lift | `@media(hover:hover) and (pointer:fine)` gated |
| Ambient loops | `mxFloat` collage inset, `mxSlowZoom` collage/page-hero/silence media, scroll-cue dot, arch/rule/stat/WA pulses | All killed in the mx reduced-motion block (globals.css:1927) |
| View transitions | globals.css:791 cross-document, progressive | Disabled under reduced-motion |
| Compact header | `.v3-header-scrolled .v3-header-in{padding:10px}` + solid ivory blur + progress hairline | Padding transition only; brand/nav/lang unchanged |

Assessment: entrance, mask, parallax and stagger are **done** — the gap
is *distribution* (text/image/depth reveals and Magnetic are built but
barely used outside Contact/header) and the two missing primitives
(horizontal rail, tilt).

---

## 4. Gap matrix vs the 2026 brief

| Brief item | Status | Evidence / gap |
|---|---|---|
| Warm ivory/cream | ✅ Done | `--ivory #f7f2e9`, `--paper`, `--ivory-2` (§2.1) |
| Charcoal | ✅ Done | `--ink #211d18`, `--charcoal #1c1915`; dark sections, footer, menu, marquee |
| Champagne gold sparingly | ⚠️ Partial | Palette right, frequency wrong: gold on nearly every micro-element + 4 infinite pulses; per-unit green/terracotta accents compete |
| Editorial typography | ✅ Done | Cormorant + Manrope + IBM Plex Arabic, numbered eyebrows, italic character lines, arch signature |
| Cinematic full-screen hero | ⚠️ Partial | 100svh + slideshow + Ken Burns + parallax + arch on desktop; mobile `min-height:0`; search/CTAs/proof crowd the frame; page-heroes are tall but not full-screen |
| THE ART OF STAYING headline + localized supporting line | ❌ Inverted | Art line is aria-hidden eyebrow; localized line is H1; third slogan line competes (§1.1) |
| Staggered entrance | ✅ Done | Hero words, hero children, menu, collection cards, gallery cells (`delay=(i%4)*90`) |
| Mask reveals | ⚠️ Built, underused | `text`/`image` variants exist, used only in ContactView; home section heads use plain `.mx-io` rise |
| Parallax | ✅ Done | Hero, silence, building/unit heroes; depth variant underused; collage float+zoom+clip stack slightly busy |
| Compact-on-scroll header | ⚠️ Minimal | Padding 16→10px + solid bg; brand sub-line, nav size, lang pill unchanged; scroll handler not rAF-throttled and calls `setScrolled` on every scroll event |
| Horizontal editorial scroll | ❌ Absent | Only thumbs/chips/filmstrip/marquee scroll horizontally |
| Card tilt (desktop) | ❌ Absent | Lift/zoom only; no perspective anywhere |
| Mobile-first | ⚠️ Mobile-safe, desktop-first code | Max-width cascade (1520→360), verified 360/390/430 fixes, ≥44px targets, safe-area insets, backdrop-filter dropped ≤700px; but new work must not add more max-width strata |
| Reduced-motion | ✅ Strong | Every stratum ships its own block; JS primitives check `matchMedia`; no-JS guards. Risk is regression by new code, not current state |
| No CLS / overflow | ⚠️ Mostly | Aspect-ratios reserve media; `overflow-x:hidden` on html/body masks rather than proves; known shift sources in §5 |

---

## 5. CLS, overflow and performance risks (current)

1. **AvailabilitySearch hydration shift.** Dates are set in `useEffect`
   (AvailabilitySearch.tsx:47) and `.date-readback` spans render only
   once dates exist, growing each `.field` and the whole search card
   inside the hero after first paint. `.v3-date-readback{min-height:24px}`
   exists (globals.css:1583) but the component uses plain
   `date-readback` — the reserve is never applied.
2. **Results insertion** expands the hero search card and then
   `scrollIntoView`s — intentional, but it is layout shift by design;
   keep it user-triggered only (it is) and never auto-run.
3. **Font swap.** `display:swap` on Cormorant/Manrope; hero H1 is the
   LCP-adjacent text and will reflow on swap. Mitigated by clamp sizes
   and word masks; a `size-adjust` fallback metric would close it.
4. **Counter width.** Tabular nums help, but `9,1/10` counting from 0
   still changes width; stats row is flex-wrap, low impact.
5. **Header padding transition** is `position:fixed`, so no page CLS,
   but animating padding reflows header contents every frame; transform
   would be cheaper.
6. **Overflow masking.** `html,body{overflow-x:hidden}` plus
   `.mx-marquee{overflow:hidden}`, `.v3-footer{overflow:hidden}` and
   nowrap lines (`.hero-art`, `.v3-footer-art`, `.mx-slide-caption`)
   mean real overflow would be invisible in QA unless `scrollWidth` is
   measured. The 390px header overflow (fixed, globals.css:455) and ES
   header overflow (fixed, globals.css:2040) show this class of bug
   recurs with each language/label change.
7. **Double IO systems.** Reveal instances + Chrome's `.mx-io`
   MutationObserver both watch overlapping subtrees; collection filter
   changes remount the grid (`key={signature}`) and replay stagger —
   acceptable, but each new animated element must pick **one** system.
8. **Ambient animation cost.** Slideshow Ken Burns + parallax +
   arch glow + rule pulse + marquee + WA pulse can run simultaneously
   on the home first viewport. Transform/opacity only, but paint-heavy
   on low-end phones; backdrop-filter is already disabled ≤700px.

---

## 6. Implementation plan (precise)

Principles: (a) one new append-only stratum at the end of
`globals.css` — `REDESIGN-2026` — no edits to earlier strata except the
two one-line fixes flagged; (b) reuse existing primitives before adding
any; (c) no new dependency (no GSAP/Framer — the CSS/IO system is the
architecture); (d) every new effect ships with its reduced-motion and
no-JS state in the same commit; (e) new CSS mobile-first (`min-width`)
inside the new stratum only.

### Phase 0 — Tokens & gold discipline (CSS only)

File: `app/globals.css` (new stratum).

- Add tokens: `--gold:var(--champagne)`, `--dur-1:.35s;--dur-2:.7s;
  --dur-3:1.1s`, `--z-header:60;--z-menu:70;--z-lightbox:90` (document,
  don't refactor old values), fluid type tokens `--fs-hero`, `--fs-h2`
  mirroring current clamps for new components only.
- Quiet the pulses: remove infinite animation from `.hero-arch`,
  `.v3-silence-arch`, `.hero-art-rule`, `.stat::before` (keep static
  champagne); keep `mxWaPulse` (conversion) but slow to 5s. Gold then
  appears as: eyebrow rules, arch hairline, italic `em`, active nav
  indicator, marquee dot, price/character accents — sparing by count.
- Cap unit accents: in the new stratum, `.v3-card` and `.chapter` keep
  `--unit-accent` for character/price/hover only; eyebrows and rules
  return to bronze/champagne so the system reads ivory/charcoal/gold
  first, unit colour second. (No `lib/editorial.ts` change.)

### Phase 1 — Hero hierarchy (the headline change)

Files: `components/views/HomeView.tsx` (hero block :257–311),
`app/globals.css` (new stratum), `lib/i18n/dict.ts` (no new strings
needed — reuse `home.heroTitleA/B`, `home.heroSub`, `home.heroEyebrow`).

- Restructure `.hero-in` to:
  1. `.eyebrow.light` — localized location line (unchanged).
  2. `<h1 class="hero-title" dir="ltr">` — **THE ART / OF STAYING** on
     two lines, reusing `HeroWords` word-mask spans (`--v3-w` stagger)
     so the mask reveal is inherited, not rebuilt. Serif, ivory, with
     *STAYING* in italic champagne (`em` + `--serif-italic`).
     `aria-label="THE ART OF STAYING"`.
  3. `.hero-support` — localized supporting line = existing
     `heroTitleA + heroTitleB` ("Découvrez un séjour plus raffiné à
     Tanger" / EN / AR / ES equivalents), set as a serif italic line
     under the H1. This keeps localized keywords in the hero for SEO
     while the brand headline leads. RTL: support line follows page
     direction; H1 stays `dir="ltr"` aligned to inline-start.
  4. `.hero-sub` — keep, trimmed by CSS `max-width` only (no copy edit
     in this lane).
  5. Remove `.slogan` ("Luxury fit into your stay") from the hero — it
     already lives in JSON-LD and footer; three competing lines become
     two. (If the slogan must stay visible, demote it into the
     trust-strip row, not the title stack.)
  6. `.hero-ctas` wrapped in existing `Magnetic` (reuse; desktop only
     by construction), `.hero-proof` unchanged.
- Replace fragile `.hero-in>*:nth-child(n)` stagger with explicit
  `--hero-i` custom property per child in the new stratum
  (`.hero-in>*{animation-delay:calc(var(--hero-i,0)*.12s)}`), set inline
  in HomeView. Same timing, DOM-order-proof.
- Full-screen: `.hero{min-height:100svh}` at all widths; on ≤700px the
  search card moves **below** the fold line visually by keeping it in
  flow after a `100svh` title block (`.hero-in{min-height:calc(100svh -
  header)}` pattern) — or, if conversion data says search must stay in
  the first viewport, keep current flow but restore
  `min-height:100svh` so the photo always fills the screen behind it.
  Decide with the owner; do not silently move the search.
- Type: `.hero-title{font-size:clamp(54px,11vw,148px);line-height:.98;
  letter-spacing:.01em}` desktop; verify 360px ("STAYING" at 54px
  Cormorant ≈ 230px + padding fits; "THE ART" shorter). Arabic pages
  keep the Latin H1 (brand line, as today) with Arabic support line —
  no letter-spacing on Arabic text.
- LandingView hero (`.landing-hero`, globals.css:2022) gets the same
  support-line treatment for consistency; Property/Apartment heroes
  keep building/unit names as H1 (correct — THE ART is the home brand
  headline, marquee/footer carry it elsewhere).

### Phase 2 — Distribute existing mask/depth reveals

Files: `HomeView.tsx`, `PropertyView.tsx`, `ApartmentView.tsx`,
`Sections.tsx` (markup only; primitives unchanged).

- Section H2s: wrap in `<Reveal variant="text">` (already built) instead
  of relying on `.sec-head.mx-io` block rise — keep `.mx-io` on the
  eyebrow/lead or drop it from `.sec-head` to avoid double animation.
  Pick one system per element (§5.7).
- Building cards (`.prop-card`) and featured chapter media
  (`.chapter-media`): `<Reveal variant="image">` for the clip wipe;
  remove `variant="left/right"` there.
- Intro collage: keep clip reveal, drop `mxFloat` on `.collage-inset`
  (Phase 0 quieting) — one motion per element.
- Fix `Sections.tsx:69` `sizes="220px"` → `sizes="(max-width:860px)
  100vw, 720px"` (one-line fix, sharper featured chapters).

### Phase 3 — Horizontal editorial rail (new, one component)

New file: `components/EditorialRail.tsx` (client, ~80 lines).
Files touched: `HomeView.tsx` (one section), `globals.css` (new stratum).

- Where: replace the `.home-gallery` mosaic grid **or** insert between
  featured chapters and collection as "La collection en images". Prefer
  replacing the mosaic: same real photos/captions (`GALLERY_PICKS`),
  editorial rail instead of grid, no content loss. Keep mosaic on
  PropertyView (count-composed grids work there).
- Mechanics: native `overflow-x:auto` + `scroll-snap-type:x mandatory`,
  cards `flex:0 0 min(78vw,520px)` mobile / `min(42vw,560px)` desktop,
  arch radius on media, caption + unit name under each card, hairline
  progress bar driven by scroll listener (rAF, transform scaleX —
  same pattern as Chrome's `--v3-scroll-progress`), prev/next buttons
  (≥44px, `scrollBy` one card, `behavior` respects reduced-motion).
  No scroll hijacking, no wheel interception, keyboard scrollable
  (`tabIndex=0`, aria-label localized), RTL: native overflow handles
  direction; buttons scroll by signed delta based on `dir`.
- Entrance: cards use existing `.mx-io` stagger via `--v3-i`; rail
  itself `Reveal variant="up"`.
- Reduced-motion: snap becomes `proximity`, buttons jump instantly,
  progress still updates (it's positional, not decorative).

### Phase 4 — Card tilt (new, small wrapper)

New file: `components/Tilt.tsx` (~60 lines, modelled on `Magnetic.tsx`).
Files touched: `Collection.tsx` (wrap `.v3-card-media`),
`HomeView.tsx` (wrap `.prop-card` media or card), `globals.css`.

- Pointermove on fine-pointer+hover only; writes `--tilt-x/--tilt-y`
  (max ±4deg) via rAF; CSS: parent `perspective:900px`, media
  `transform:rotateX(var(--tilt-y)) rotateY(var(--tilt-x))` with
  `.5s var(--ease)` transition, `.16s` while active (mirror Magnetic).
- Apply to the **media element**, not `.v3-card`, so it never fights
  `mxCardIn` entrance or the −9px hover lift on the card.
- Inert for touch/coarse/reduced-motion (no listeners), resets on
  leave/focusin. No glare/shine layer — gold discipline.
- Do not tilt: index rows, gallery cells, booking surfaces, anything
  containing form controls.

### Phase 5 — Header compacting + CLS fixes

Files: `Chrome.tsx`, `AvailabilitySearch.tsx`, `globals.css`.

- Header: rAF-throttle the scroll handler (pattern already in
  Reveal.tsx); only `setScrolled` on boolean change. Compact state in
  new stratum: `.v3-header-scrolled .brand span{opacity:0;height:0}`
  (sub-line collapses), `.brand b{font-size:22px}` desktop /
  `18px` mobile, nav font 11px, header-in padding 8px block. Animate
  `transform`/`opacity` where possible; padding transition stays but
  shortens to `.35s`. Verify 360/390/430 + ES labels again after.
- AvailabilitySearch: apply existing reserve — add `v3-date-readback`
  class (or `min-height:24px` on `.date-readback` in new stratum) and
  render the readback span always (empty until dates set) so hydration
  fills reserved space instead of growing the card. Same for
  `.search-note` if its content changes height.
- Overflow proof: add a QA script/check (not runtime code) measuring
  `document.documentElement.scrollWidth <= innerWidth` at
  360/390/430/768/1024/1440 in FR/AR/EN/ES on home/property/unit —
  because `overflow-x:hidden` hides failures (§5.6).

### Reuse vs add summary

| Reuse as-is | Tune (CSS/markup) | Add new |
|---|---|---|
| Reveal (all variants), Parallax, Magnetic, Marquee, Motion slideshow/counter, LuxImage, Collection filters/grid, Gallery/lightbox, Chrome menu/footer/WA logic, arch identity, tokens, Arabic type rules | Hero hierarchy + stagger, gold frequency, header compact state, reveal distribution, `sizes` fix, readback reserve | `EditorialRail.tsx`, `Tilt.tsx`, one `REDESIGN-2026` CSS stratum, `--hero-i/--tilt-*` custom properties |

Explicitly **not** adding: animation library, smooth-scroll hijack
(Lenis etc. — breaks anchor/scroll-margin behaviour already tuned),
autoplay hero video, new fonts, runtime image optimization.

---

## 7. Acceptance checks for the implementation lane

1. Hero: THE ART OF STAYING is the H1 (one H1 per page), localized
   support line visible in FR/EN/AR/ES, no slogan line in title stack,
   word-mask stagger intact, 360px no overflow, Arabic support line
   unspaced and RTL-correct.
2. Widths 360/390/430/768/1024/1440 × 4 languages × home/property/unit:
   `scrollWidth <= innerWidth`, header fits (incl. ES), burger/lang/
   brand never clipped.
3. Reduced-motion (emulated): hero static slide 1, no marquee/ken-burns/
   pulse/float, reveals visible immediately, rail buttons instant,
   tilt/magnetic inert, gallery no auto-advance.
4. No-JS: all reveal/mx-io content visible, hero slide 1 + final
   counter values render, search form still submittable path intact.
5. CLS: hero search card height identical before/after hydration;
   no shift from counters, header compacting, or rail progress.
6. Keyboard: rail focusable + arrow-scrollable, tilt never traps focus,
   menu/lightbox traps unchanged, focus-visible outlines intact.
7. Performance: hero LCP image still `priority` slide 1 only; featured
   chapter images load ≥720px variant after `sizes` fix; no new
   render-blocking assets; backdrop-filter still off ≤700px.
8. Booking surfaces untouched functionally: availability search,
   collection filters, gallery, sticky bar, WA float hide logic —
   visual stratum only.

---

## 8. Risks / decisions for the owner

- **Search position on mobile hero** (Phase 1): full-screen title first
  vs search in first viewport is a conversion decision, not a design
  one. Current layout keeps search visible; brief's "cinematic
  full-screen" pushes it down. Needs owner call before implementation.
- **H1 language**: THE ART OF STAYING as Latin H1 on AR/FR/ES pages is
  a brand choice already implied by the brief; localized support line
  carries SEO/clarity. Meta titles unchanged.
- **Stylesheet debt**: 2,046-line append-only globals.css with duplicate
  selectors will keep biting. Recommend the new stratum be the last
  append; schedule a separate, screenshot-diffed consolidation
  (dedupe `.hero`, `.search-card`, `.mx-slide-ui`, `.v3-card`) after
  the redesign ships — not during it.
- **Unit accent colours** (greens/terracotta) vs strict
  ivory/charcoal/champagne: Phase 0 contains them; removing them
  entirely is an owner/brand call.
