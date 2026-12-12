# CENTRICO — Design Gap Analysis (2026-12-12)

**Scope:** gap closure from the 2026-12-11 luxury redesign
([`REDESIGN-REPORT-2026-12-11.md`](REDESIGN-REPORT-2026-12-11.md)) to
Aman / Four Seasons-grade apartment-hotel level. This is an analysis only —
no code was changed. Live reference: https://centrico-platform.onrender.com
(staging). Project: `~/workspace/centrico-platform/`.

**Method:** every screenshot in `docs/redesign-screenshots/` was viewed
(home desktop/mobile 360/390/430, home scroll ×3, both buildings desktop,
building Bendiban mobile, units C4/C5/C17 desktop+mobile, C5 AR mobile,
home AR mobile, home EN desktop); code read in full:
`components/views/{HomeView,PropertyView,ApartmentView}.tsx`,
`components/{Sections,Gallery,Chrome,Reveal,LuxImage,AvailabilitySearch,UnitBookingPanel}.tsx`,
`app/globals.css` (778 lines), `app/layout.tsx`, `lib/editorial.ts`,
`components/format.tsx`, `lib/seed.ts` (rating/photo provenance),
`next.config.mjs`, `package.json`.

**Hard rules honoured by every recommendation below**

- No invented data, prices, photos, ratings, amenities or views. Only the
  90 real unit photos, DB specs, and documented editorial facts
  (`lib/editorial.ts`) may be used. Unknowns stay «à confirmer» /
  «selon les dates».
- Booking engine, DB, admin, iCal, notifications: **untouched**. All
  booking-UX changes are presentation of existing API responses only.
- FR / AR (RTL) / EN parity for every change, including Arabic typography
  rules (no letter-spacing/uppercase on Arabic).
- Existing URLs preserved (`/`, `/proprietes/centrico-1|2`,
  `/appartements/<slug>`, `/reservation`, `/ar/…`, `/en/…`, anchors
  `#collection`, `#disponibilites`, …).
- Lightweight motion only: CSS transforms/opacity/clip-path +
  IntersectionObserver, no animation library, no autoplay video,
  `prefers-reduced-motion` disables everything.
- No new heavy dependency is required by anything in this document.

---

## Verdict (brutally honest)

The 2026-12-11 redesign is a **competent luxury-template site**, not yet a
luxury-brand site. It fixed the old site's real sins (façade hero, identical
unit pages, full-size thumbnails, eager iframes) and the foundations are
genuinely good: real photography everywhere, `next/image` AVIF/WebP,
per-unit editorial, sourced ratings, RTL done properly, reduced-motion
respected. **Do not redo those.**

What separates it from Aman/Four Seasons grade is not polish — it is
**identity, hierarchy and restraint**:

1. **It looks like every "luxury hotel" template**: ivory + bronze +
   Cormorant Garamond italic accents + letter-spaced eyebrows + pill
   buttons + 24–28px rounded cards. Aman is recognisable with the logo
   covered; CENTRICO currently is not. There is no signature motif, no
   texture, no typographic idea beyond "serif + italic word in bronze"
   repeated in every single heading (`h2 em` pattern in all views).
2. **The photography is real but not art-directed.** The CENTRICO 1 hero
   (`building-idrissia-desktop.png`) is a terrace over a traffic street —
   parked cars, plastic chairs, satellite dishes. The home hero
   (`centrico-16-1.jpg`) is a green-walled living room cropped so the
   headline fights a window frame. The same C16 photo is simultaneously
   the home hero, the CENTRICO 2 hero and the OG image. Luxury is mostly
   *which* photo, *how* cropped, *how much* darkness — that layer is
   missing.
3. **Everything is the same weight.** Twelve home sections, each with
   eyebrow + big serif title + lead paragraph + grid. Four CTAs compete in
   the hero alone (Explorer / Découvrir / Vérifier / Réserver in header,
   plus WhatsApp float). Aman pages say one thing per screen; this home
   page says twelve things at equal volume, so none of them land.
4. **The two buildings and eleven units have different *copy* but the same
   *experience*.** Accents (`#96683a` vs `#4e7052`, per-unit `--unit-accent`)
   touch only eyebrows/links/prices — invisible in screenshots. Layout
   variants (`variant-residence/pied/grand`) change almost nothing except
   centred text for pied-à-terre. A guest cannot feel Idrissia ≠ Bendiban,
   or C4 ≠ C5, without reading.
5. **Trust data is presented in a way that undermines trust.** The hero
   proof line and ratings grid present **individual listings' scores as
   house scores** (see §11: 9,1/10 Booking and 4,97★ Airbnb are Centrico
   1's; 4,94★/109 is Centrico 3's — none labelled). For a brand whose
   whole pitch is direct-booking honesty, this is the single most
   damaging gap, and it is a design/copy fix, not a data problem.
6. **Native form controls break the spell at the exact moment of money:**
   US-format native date inputs (`12/18/2026` on the French site),
   native selects, in both the hero search and the unit booking panel.
   Four Seasons would never ship a browser-default date field.
7. **Motion is a fade-up and a desktop-only parallax.** No hero movement,
   no page transitions (public site uses plain `<a>` — full reloads, no
   `next/link` prefetch), instant mobile menu, instant FAQ, lightbox cuts.
   On mobile (coarse pointer) parallax is disabled, so the primary device
   gets the *least* cinematic version.

None of this needs a rebuild. It needs: one identity decision, photo
art-direction, section hierarchy cuts, labelled ratings, a custom date
range control, real building/unit differentiation, and a motion/transition
layer. Prioritised in the checklist at the end.

### Scorecard

| # | Area | Now | Target | Gap |
|---|------|-----|--------|-----|
| 1 | Home cinematic identity | Luxury template, 12 equal sections | Recognisable house identity, 1 idea/screen | **High** |
| 2 | Hero photos + motion | Real photo, static, busy crop, reused ×3 | Art-directed, slow crossfade/Ken Burns, calm | **High** |
| 3 | CENTRICO 1 / 2 experiences | Same layout, invisible accent | Two felt worlds, shared system | **High** |
| 4 | 11 unit pages | Same template, 1-paragraph story | Per-unit character you can see | **High** |
| 5 | Gallery | Strong lightbox; mosaic + orphan grid cells | Editorial tour, room chapters | Medium |
| 6 | Info / amenities components | Duplicated specs, identical icons/text | One refined spec system | Medium |
| 7 | Booking UX + smart CTA | Native inputs, competing CTAs, dead-end prices | One calm path, custom calendar | **High** |
| 8 | Scroll storytelling / depth | Fade-up reveals only | Narrative pacing, depth, pinned moments | Medium |
| 9 | Colour / type / spacing / cards | Generic bronze-ivory, pill+round everything | Signature palette/type, restraint | **High** |
| 10 | Mobile-first quality | Works, but hero overflows, price hidden in index | Thumb-first, price always visible | Medium |
| 11 | Ratings tied to listing | **Misattributed house scores** | Every score named to its listing | **Critical** |
| 12 | Navigation / transitions / speed | Full reloads, no transitions, no skeletons | Prefetch + view transitions + measured CWV | Medium |

**Already at target — do not redo:** real-photo-only policy and room
captions (`lib/editorial.ts` `PHOTO_ROOMS`/`orderUnitPhotos`); gallery
lightbox mechanics (zoom/pinch/pan/keyboard/focus-trap/filmstrip in
`components/Gallery.tsx`); `next/image` pipeline + `LuxImage` admin-photo
fallback; click-to-play film (`LazyVideo`) and click-to-load maps
(`MapFacade`); AR/RTL typography rules in `globals.css`; sticky mobile
booking bar + WhatsApp-float collision logic (`Chrome.tsx`); «à confirmer»
/ «selon les dates» honesty; reduced-motion handling; per-unit
character/story/bestFor copy quality in `lib/editorial.ts` (the writing is
better than the layout that presents it).

---

## 1. Home luxury cinematic identity

**CURRENT DESIGN** — `components/views/HomeView.tsx`: hero → intro collage
(`#maison`) → two building cards (`#etablissements`) → 4 featured chapters
+ 7-row index (`#collection`) → surprises film → 8-photo gallery → direct
booking (4 cards + 3 steps) → facilities grid → dark ratings → maps →
FAQ → CTA band. Every section uses the identical `.sec-head` pattern
(eyebrow with bronze rule, `h2` with italic bronze `em`, `.lead`), the
same `--pad`/`--max:1320px` container, alternating ivory / `ivory-2` tint.
Screenshots `home-scroll-buildings.png` / `home-scroll-gallery.png` confirm
the rhythm never changes: it reads as a very long, very even brochure.
Identity assets: letterspaced `CENTRICO` wordmark (`.brand b`), slogan
"Luxury fit into your stay", bronze/ivory palette. Nothing else is ownable.
The intro stats row (`2 adresses · 11 appartements · 9,1/10 Booking`)
mixes a misattributed rating into brand facts (see §11).

**TARGET DESIGN** — Aman-grade: the home page is a *film in chapters*, not
a catalogue. One dominant idea per viewport; long silences (full-bleed
photo, one line of type); the collection is *entered*, not listed. A
signature device derived from the real product — e.g. the **arch / patio
frame** (Bendiban's yellow patio, Idrissia's terrace line) or a fine
double hairline frame used on heroes, cards and the wordmark — so a
screenshot is recognisable without the logo. Section count cut by merging:
direct-booking + facilities + FAQ are supporting content and should be
visually demoted (smaller type, no hero-scale titles), not peers of the
buildings and collection.

**REQUIRED CHANGES** (impact/effort)

- **P1 · High/Medium** — Define one signature motif and apply it in
  `globals.css` tokens + `Chrome.tsx` wordmark + hero/card frames.
  Cheapest credible option: arch-top image masks (`border-radius:
  999px 999px var(--radius-l) var(--radius-l)` on `.collage-main`,
  `.chapter-media`, `.prop-card`) echoing Moroccan architecture already
  present in the photos — no invented imagery, pure CSS. Decide once,
  use everywhere or nowhere.
- **P1 · High/Low** — Demote supporting sections: `#direct`, `#services`,
  `#faq` lose `.sec-head` hero titles; use `.h2-sub` scale, tighter
  padding (`.section` is `clamp(72px,10vw,130px)` for all — introduce
  `.section.compact`). Merge direct-booking steps into the CTA band area.
  Target: home scroll length −25–35% with zero content loss.
- **P1 · High/Low** — One full-bleed "silence" moment between collection
  and surprises: single real photo (C17 sunset balcony `centrico-17-2.jpg`
  or C4 terrace), one italic line, no buttons. This is the cinematic beat
  the page currently lacks; cost is one section reusing `.surprises`
  styles without video.
- **P2 · Medium/Low** — Break the `h2 em` monotony: italic-bronze word in
  at most 3 headings per page; others plain. Editorial restraint is the
  luxury signal.
- **P2 · Medium/Medium** — Intro collage (`intro-collage`, C4-1 + C5-5
  inset) is the best composition on the page — promote its language
  (overlap, offset, frame) to buildings/collection instead of flat grids.

*Already meets target:* section order logic (house → addresses →
collection → experience → proof → practical) is correct; keep it.

## 2. Hero — real photos + smooth motion

**CURRENT DESIGN** — `.hero` (100svh desktop, auto mobile) with
`Parallax strength={30}` over `centrico-16-1.jpg`, gradient overlay
(darkened three times in QA iterations — see tail of `globals.css`),
staggered `heroUp` text entrance, two CTAs, proof line, docked
`.search-card`. Screenshot evidence: headline sits over a bright window
and green wall; the sofa is cropped mid-frame; contrast is achieved by
crushing the photo with overlay + `text-shadow`, so the "cinematic" image
reads muddy. The identical photo is CENTRICO 2's hero
(`BUILDING_EDITORIAL['centrico-2'].heroPhoto`) and the site OG image
(`app/layout.tsx`, `homeMetadata`) — a guest clicking "Centrico 2" sees
the home hero again. No image motion at all: parallax is desktop-only
(`Reveal.tsx` returns early on `pointer: coarse`), so mobile hero is a
static, heavily darkened photo. Hero copy stack (eyebrow, 3-line H1,
slogan, sub, 2 CTAs, 4 ratings, date line, search card) exceeds one
mobile viewport — `home-mobile-390.png` shows search cut mid-field.

**TARGET DESIGN** — One calm, slow, unmistakably *this house* opening:
a 2–3 photo crossfade (real photos only: e.g. C16 living → C4 terrace →
C5 patio) with 8–10s Ken Burns drift (transform scale 1.0→1.06,
opacity crossfade, CSS-only, paused off-screen and under reduced-motion),
headline in a protected dark zone chosen by crop, not by overlay crush.
One primary CTA + search; proof line reduced to correctly labelled scores
(§11) or moved below the fold. Mobile hero fits: title, one CTA, search
peek — ratings never compete with the booking action.

**REQUIRED CHANGES**

- **P0 · High/Low** — Art-direct crops: add `object-position` per hero
  photo (new optional field beside `heroPhoto` in `lib/editorial.ts`),
  chosen so faces of furniture/window mullions don't cross the headline.
  Reduce overlay darkness once crop does the work; remove blanket
  `text-shadow` reliance.
- **P0 · High/Low** — De-duplicate: home hero ≠ CENTRICO 2 hero ≠ OG.
  Home keeps C16 living; CENTRICO 2 hero becomes a Bendiban garden-balcony
  shot (C12/C14 cover or C17-2 sunset); OG can stay C16. One-line changes
  in `lib/editorial.ts` / `HomeView.tsx`.
- **P1 · High/Medium** — CSS crossfade hero (`HeroMedia` client island):
  3 stacked `LuxImage`s, `@keyframes` opacity+scale, `animation-play-state`
  toggled by IntersectionObserver, static first frame under
  `prefers-reduced-motion` and on `saveData`/slow connections. Keep
  `priority` only on frame 1 (LCP), others lazy. No video, no library.
- **P1 · Medium/Low** — Mobile hero budget: hide `.hero-proof` counts
  already done ≤700px; go further — proof line moves under search card on
  mobile, slogan dropped on ≤430px (it duplicates the eyebrow's job),
  H1 `clamp` tightened so search top is visible without scroll.
- **P2 · Medium/Low** — Scroll cue: thin vertical line + "Découvrir"
  micro-label, fades on scroll. Cheap, expected at this level, currently
  absent.

*Already meets target:* no autoplay video; real interior instead of
façade; docked search; staggered text entrance; `sizes=170vw` mobile fix.

## 3. CENTRICO 1 / CENTRICO 2 — independent experiences

**CURRENT DESIGN** — `components/views/PropertyView.tsx` is one template
for both: page-hero → intro-split → building gallery → 2 chapters + index
→ facilities → map → other-address link. Differentiation is copy
(`buildingEditorial`: character/intro/district) + `--unit-accent`
(`#96683a` Idrissia, `#4e7052` Bendiban) applied to eyebrows/links only.
Screenshots prove the problem: `building-idrissia-desktop.png` hero is the
C4 terrace over traffic (cars, plastic chair — the least luxury frame in
the 90 photos, used as a building's first impression);
`building-bendiban-desktop.png` hero is the home hero photo again. Below
the hero both pages are pixel-identical in structure, rhythm and colour.
Neither page shows its own ratings, its own practical character (stairs /
no lift signalled at Idrissia floors 4–5; garden balconies at Bendiban),
or a reason to choose one address over the other. Featured units are
`units.slice(0,2)` — arbitrary order, not editorial choice. Building
gallery = one cover per unit, same `.home-gallery` grid, orphan cells
possible (4 units → grid designed for 8).

**TARGET DESIGN** — Two felt worlds inside one system. **CENTRICO 1
Idrissia = "La résidence"**: warm wood/bronze, larger type, family scale,
terrace as hero moment (interior wood-ceiling shot `centrico-4-1.jpg`,
terrace as second act), chapters for all 4 units (only 4 — no index
needed). **CENTRICO 2 Bendiban = "La collection pied-à-terre"**: garden
green, lighter rhythm, patio/balcony imagery, units grouped by character
(lumière / jardin / patio / grand format), C17 as the grand finale.
Each page: own hero (never reused), own labelled ratings (§11), own
practical truths, own gallery composition, cross-link framed as "the
other address" with a photo, not a text link.

**REQUIRED CHANGES**

- **P0 · High/Low** — Replace Idrissia hero photo: `centrico-4-2.jpg`
  (street terrace) → `centrico-4-1.jpg` (wood-ceiling living) or C1
  living; keep terrace shot inside gallery/chapter where caption explains
  it. Replace Bendiban hero with a garden balcony (see §2). Pure
  `lib/editorial.ts` data change.
- **P1 · High/Medium** — Make accent structural: `.building-centrico-1/2`
  scope sets `--unit-accent` **and** tint background (`--ivory-2` warmed
  vs cooled), eyebrow rule, chapter numbers, price colour, gallery caption
  bar, CTA hover. If a screenshot with text blurred still shows which
  building it is, it works; today it doesn't.
- **P1 · High/Low** — Editorial featured order per building in
  `lib/editorial.ts` (Idrissia: C4, C1, C3, C2; Bendiban: C17, C16, C5,
  then index) replacing `slice(0,2)` in `PropertyView.tsx`. Idrissia shows
  4 chapters, no index list.
- **P1 · Medium/Low** — Per-building proof block: that building's units'
  labelled scores only (§11), plus documented practicals (floors, stairs
  honesty for C3/C4, check-in/out) as a refined spec row (§6), replacing
  the generic facilities repeat.
- **P2 · Medium/Medium** — Distinct gallery compositions: Idrissia =
  2×2 large frames; Bendiban = mosaic of 7 with C17 wide. Fix orphan
  cells by designing grid spans per count (`hg-*` classes assume 8).
- **P2 · Medium/Low** — "Other address" becomes a full-width photo card
  (`.prop-card` reuse) — the current `.link-arrow` text link undersells
  the second building at the exact decision moment.

*Already meets target:* own-units-only galleries and lists; district +
address in hero; breadcrumb/JSON-LD; facilities shown once per page.

## 4. The 11 unit pages — special design + independent content

**CURRENT DESIGN** — `components/views/ApartmentView.tsx`: cinematic hero
(cover photo) → gallery mosaic (same cover again as `.mosaic-main`) →
story (1 editorial paragraph + located line) → details grid → facility
chips → rating cards → good-to-know list → related index. Variants:
`variant-pied` centres hero text; `variant-grand` enlarges H1;
`variant-residence` enlarges story H2. That is the entire differentiation
— `unit-centrico-5-desktop.png` vs `unit-centrico-4-desktop.png` are the
same page with different photos. `--unit-accent` (thoughtfully derived
per unit in `lib/editorial.ts`: C5 patio yellow `#b07d2b`, C9 sea-green
`#3f6b62`…) is visible almost nowhere. Duplication is heavy: specs in hero
(`Specs`), again in details grid; ratings as hero badges, again as cards;
price in hero badge, booking panel and sticky bar; cover photo twice in
the first two screens. Story is one paragraph — the documented material
in `docs/units/*.md` (room-by-room classification) supports much more.
Good-to-know is identical on all 11 pages. Related rail is an index list
with price hidden on mobile. C2 (12 photos, no ratings, no price) and
units with «selon les dates» get the thinnest pages exactly where trust
needs building.

**TARGET DESIGN** — Each unit page feels like *that apartment*: accent
colour present in eyebrow, chapter numbers, price, gallery captions,
booking panel border; hero composition varies by variant in a way you can
see (residence = left-aligned monumental; pied-à-terre = centred intimate
with arch crop; grand = full-bleed with balcony act); story told as
**room chapters** using the real classified photos (Séjour → Terrasse →
Chambre → Cuisine → Salle de bain) with one documented line each — a tour,
not a paragraph; one "signature detail" callout per unit from documented
facts (C4 fifth-floor terrace, C2 work corner + night balcony, C5 yellow
patio, C9 sea-green sofa, C15 40 m² compact, C16 corner windows, C17
sunset balcony…). No invented facts needed — `lib/editorial.ts` already
contains these; they are just not staged.

**REQUIRED CHANGES**

- **P1 · High/Medium** — Room-chapter tour: extend `UnitEditorial` with
  optional `rooms: {room, line: Tri}[]` (documented lines only), render
  alternating photo/text rows reusing `.chapter` styles, photos from
  `orderUnitPhotos` by room. Gallery mosaic stays as overview; tour
  replaces the single story paragraph + located line. Biggest single
  "special design" win; content exists, needs staging.
- **P1 · High/Low** — Spend the accent: `.unit-page` scope applies
  `--unit-accent` to `.ph-character`, `.specs svg`, `.mosaic-caption`
  bar, `.detail-cell dt`, `.unit-rating-card .src` (already), booking
  panel top border/price (already price), sticky-bar price. Verify each
  accent passes contrast on ivory (C5 `#b07d2b`, C12 `#5d7350` are
  borderline for small text — use for large/graphic elements, darken for
  text via `color-mix`).
- **P1 · Medium/Low** — Kill duplication: hero keeps specs **or** details
  grid keeps them — not both. Recommendation: hero = character + rating
  badges + price; details grid becomes the single spec system (§6).
  Rating cards keep full attribution; hero badges shrink to score+source.
  Gallery mosaic main = second photo (terrace/living alternate) so cover
  isn't repeated immediately.
- **P2 · Medium/Medium** — Variant compositions that read at a glance:
  pied = arch-masked hero inset on ivory (not full-bleed) for intimacy;
  residence = full-bleed monumental (current); grand = split hero
  (photo 60% / ivory panel 40% with specs). Same components, three
  compositions, CSS-scoped by existing variant classes.
- **P2 · Medium/Low** — Signature callout component (`.signature`):
  oversized italic line + hairlines, one per unit, from `character` +
  documented detail. Also gives C2/C9/C12/C14 (no Booking rating) a
  trust anchor that isn't a missing badge.
- **P2 · Low/Low** — Related rail: photo cards with price (reuse chapter
  media) instead of index rows; same-building first logic already correct.

*Already meets target:* per-unit character/story/bestFor copy; mood
accents exist; «à confirmer» details; sticky bar; same-building related
logic; per-unit OG/meta from ordered cover.

---

## 5. Gallery — professional experience

**CURRENT DESIGN** — Unit gallery (`components/Gallery.tsx`): mosaic
(1 large + 2 stacked, third cell overlaid "Voir toutes les photos · 8") +
horizontal thumb strip + fullscreen lightbox (zoom/pinch/pan/swipe/
keyboard/focus-trap/filmstrip/fullscreen API). This is the strongest
component on the site. Weaknesses are editorial, not mechanical: mosaic
side cells repeat room captions already on main; thumb strip duplicates
the mosaic (same photos, third presentation); lightbox cuts between
photos (no slide/fade, `.lb-imgwrap` transition is for zoom only);
captions are room+unit only ("Séjour — Centrico 5") with no documented
detail. Home/building gallery (`.home-gallery`, 8 picks): screenshot
`home-scroll-gallery.png` shows the failure — 8th cell orphaned alone on
the last row, captions identical in form, cells link to unit pages with
no indication (looks like a lightbox, behaves like navigation), hover
caption invisible on touch until `hover:none` fallback shows all captions
permanently, cluttering mobile.

**TARGET DESIGN** — Gallery as guided tour: mosaic tells the apartment in
3 frames (living / signature / bedroom), lightbox moves like film
(crossfade+slight scale, caption with one documented detail), home gallery
is a composed editorial spread (no orphans at any breakpoint, clear
"discover this apartment" affordance). Fewer, larger images; captions
earn their place.

**REQUIRED CHANGES**

- **P1 · Medium/Low** — Fix home/building grid composition per count:
  define spans for 4/7/8 items × breakpoints in `globals.css` (`.hg-*`
  currently hardcodes an 8-item desktop pattern that orphans at 8 and
  breaks at 4/7). Verify 360/390/430/768/1280 screenshots.
- **P1 · Medium/Low** — Lightbox transitions: opacity/scale crossfade on
  photo change (CSS class toggle in `Gallery.tsx`, 350ms, reduced-motion
  off); preload adjacent photo (`LuxImage` hidden or `new Image()`).
- **P2 · Medium/Low** — Remove thumb strip when mosaic+lightbox exist, or
  make thumbs the room index (labelled Séjour/Terrasse/Chambre…) jumping
  the mosaic — currently pure duplication costing vertical space above
  the story.
- **P2 · Low/Low** — Caption enrichment from documented facts only
  (e.g. "Terrasse — Centrico 4, 5ᵉ étage") via `lib/editorial.ts`;
  home-gallery cells get unit name + arrow affordance on hover/focus and
  a persistent minimal label on touch instead of full caption bars.

*Already meets target:* lightbox mechanics and accessibility — do not
rebuild; mosaic concept; room-caption system; real photos only.

## 6. Unit info / amenities as refined visual components

**CURRENT DESIGN** — Four competing systems: `.specs` icon line (hero,
chapters), `.details-grid` (8 cells, unit page), `.facility-chips`
(property-level, identical for every unit in a building), `.fac-grid`
(home/building: every facility card uses the **same** sparkle icon
`FAC_ICON` and the **same** sentence `t.sections.facilityText` —
`Sections.tsx` `FacilitiesGrid`). Screenshot `home-scroll-mobile.png`
shows specs as a wrapped text line with tiny icons; details grid values
are serif numerals but labels/values duplicate hero specs verbatim.
Amenities therefore read as filler: identical icon + identical text =
visibly templated, the opposite of refined. Distance chips and direct-
booking cards (`.direct-card`, 4 distinct icons) show the team can do
better — facilities just didn't get the same treatment.

**TARGET DESIGN** — One spec system, used everywhere: hairline-divided
rows or a quiet 4-cell strip (guests / bedrooms / beds / surface) with
large serif numerals and micro-labels; secondary facts (floor, terrace,
bathrooms, best-for) as a second row only on unit pages. Amenities get
**real per-amenity icons** (wifi, kitchen, AC, workspace… — only for
facilities actually in the property record) and **one honest line each**
from documented facts, or no line at all. Property-level vs unit-level
labelling stays explicit (already done in copy — keep).

**REQUIRED CHANGES**

- **P1 · High/Low** — Icon set per facility key in `Sections.tsx`
  (map facility string → inline SVG, fallback sparkle), delete repeated
  `facilityText` sentence; card = icon + name + documented qualifier or
  nothing. If a facility has no documented qualifier, the card shrinks —
  honesty as design.
- **P1 · Medium/Low** — Unify specs: `.spec-strip` component replaces
  `.specs` in chapters/hero and feeds `.details-grid` on unit pages
  (single source, two densities). Remove hero/details duplication (§4).
- **P2 · Medium/Low** — Practical row component (check-in 14:00–23:00,
  check-out 08:00–12:00, pay on arrival, admin confirmation) as hairline
  strip on unit + building pages, replacing identical good-to-know bullet
  list; unit-specific notes (stairs C3/C4, terrace C4) appended only
  where documented.
- **P2 · Low/Low** — `.fac-grid` 1px-gap hairline grid is good; keep,
  but cap at verified facilities + practicals without padding to a
  multiple of 4 with filler cards.

*Already meets target:* non-null-only spec rendering (nothing invented);
property-level labelling; distance chips; direct-booking icon quality.

## 7. Booking UX + smart CTA

**CURRENT DESIGN** — Three entry points, all native controls:
hero `AvailabilitySearch` (2 native date inputs showing `12/18/2026`
US format on FR/AR pages, 2 native selects, defaults silently +7/+9
days), unit `UnitBookingPanel` (same natives, two-step: Vérifier →
available box → Demander), sticky bar (price + Réserver → `/reservation`
skipping the panel check). Results render as text rows (`.result`) with
no photo, unavailable units shown greyed, 8 of 11 units end at
«Selon les dates / tarif confirmé par l'administration» — a dead end
with no next action except generic buttons. CTA competition: header
Réserver + hero Explorer + Découvrir + Vérifier + WhatsApp float +
per-card WhatsApp buttons (`.btn.wa` saturated green, off-palette,
repeated everywhere). "Smart" is absent: dates chosen in hero search are
lost when navigating to a unit; unit panel doesn't know hero dates;
sticky bar doesn't carry dates/guests; no nights/total feedback until
after submit; no calendar showing min-stay or unavailable ranges (API
conflict details correctly never exposed — keep that).

**TARGET DESIGN** — One calm path: **dates once, carried everywhere**
(URL params + sessionStorage, presentation-only), custom two-month range
calendar in brand type (FR/AR/EN month names, RTL-aware), guests stepper,
live nights + indicative total where price exists, honest
«prix confirmé par l'administration» + WhatsApp-with-dates-prefilled
where it doesn't. Results as photo cards sorted available-first with
labelled rating + price state. One primary CTA per screen; WhatsApp
demoted to quiet secondary (outline, bronze) except sticky bar/menu.
Sticky bar becomes smart: shows chosen dates/total when known, scrolls
to panel (with dates) instead of bypassing it.

**REQUIRED CHANGES** (presentation only — `/api/availability` contract
and booking semantics untouched)

- **P0 · High/Medium** — Custom date-range picker component replacing
  native inputs in `AvailabilitySearch.tsx` + `UnitBookingPanel.tsx`
  (+ reservation form if same pattern): popover calendar, keyboard
  accessible, min=today, checkout>checkin enforced visually, nights
  counter, trilingual via existing `lib/i18n` formatters. This single
  change removes the cheapest-looking element on the site.
- **P1 · High/Low** — Carry state: hero search writes
  `?checkIn&checkOut&guests` into unit/reservation links (already done
  for reservation handoff) and sessionStorage; unit panel + sticky bar
  read it. No backend change.
- **P1 · High/Low** — Results redesign: photo thumb (cover via existing
  data — requires API to return slug only, photo resolved client-side
  from a static slug→cover map generated from `lib/editorial.ts`, or
  extend response with existing photo URL field — presentation data,
  not booking logic), character line, labelled rating, price/total or
  honest price-on-request + WhatsApp CTA prefilled with unit+dates.
  Unavailable: collapse to one line ("3 appartements non disponibles
  sur ces dates") with expand — don't merchandise rejection.
- **P1 · Medium/Low** — CTA hierarchy: hero = search is the CTA (drop
  Découvrir button, keep Explorer as text link); `.btn.wa` → outline
  variant on cards/panels, solid green only in sticky bar + mobile menu
  + float. Header Réserver scrolls to search (already) — hide it while
  hero search is in view to avoid duplicate.
- **P2 · Medium/Low** — Panel one-step: when dates valid + available,
  primary button becomes Demander with total; Vérifier state shows
  skeleton shimmer on price, not just disabled button text.
- **P2 · Low/Low** — Default dates: label them as example
  ("Exemple : 2 nuits") or start empty with placeholder — silent +7/+9
  defaults look like real availability to guests.

*Already meets target:* availability honesty (no conflict leakage),
admin-approval + pay-on-arrival copy, results scroll-into-view,
WhatsApp deep links with unit/property context, sticky bar existence.

## 8. Scroll storytelling / parallax / depth

**CURRENT DESIGN** — `Reveal` variants (up/left/right/scale/clip) +
desktop-only hero parallax (`strength 26–30`, scale 1.08 oversize) +
hover image zooms (1.04–1.06, 1.3s). Reveal threshold 0.02 with 12%
rootMargin means most content is already visible before animating —
effectively a gentle fade, not storytelling. No pinned sections, no
scroll-linked progress, no depth layering beyond collage inset, no
section-to-section transitions (hard ivory/tint/dark cuts), chapter
images don't move. Mobile: parallax off, reveals remain — page feels
static on the device most guests use.

**TARGET DESIGN** — Pacing, not effects: alternating density (dense
collection → silent full-bleed → intimate detail), scroll-linked
parallax on chapter/building imagery at very low strength (transform
only, rAF, works on mobile with reduced strength instead of off),
headline lines that reveal by line-mask, one pinned moment (building
cards or surprises film) where content moves over a held image. Depth
via overlap (collage language) and hairline frames, not shadows —
current `--shadow` is heavy for this brand.

**REQUIRED CHANGES**

- **P1 · Medium/Medium** — Generalise `Parallax` to chapter/prop/gallery
  media (strength 12–18), enable on coarse pointers at half strength
  with `will-change` only while in viewport; keep reduced-motion off.
  Measure INP on mid Android before/after.
- **P1 · Medium/Low** — Line-mask headline reveals for H1/H2 (overflow
  hidden spans, translateY 110%→0, stagger 90ms) replacing generic
  fade-up for titles; body keeps fade. CSS + existing Reveal observer.
- **P2 · Medium/Medium** — One pinned sequence: surprises film section
  pins poster while text/chips scroll over (CSS `position: sticky`
  only — no scroll-jacking library). Fallback = current layout.
- **P2 · Low/Low** — Soften depth system: `--shadow` → hairline border +
  `--shadow-soft` everywhere; overlap chapter text card over image edge
  on desktop (negative margin) to create the layered editorial feel.

*Already meets target:* transform/opacity-only motion; reduced-motion
coverage; hover zoom timing/easing (`--ease` cubic-bezier) is right.

---

## 9. Colour / typography / spacing / card system

**CURRENT DESIGN** — Tokens in `globals.css` `:root` (+ second `:root`
appended in redesign block): ivory `#f7f2e9`, ink `#211d18`, bronze
`#9a7b4f`, champagne `#c8a97e`, charcoal `#1c1915`. Type: Cormorant
Garamond 500/600 + italic, Manrope 400–800, IBM Plex Sans Arabic
(`app/layout.tsx`). Everything is rounded: buttons pill 999px, cards
20–28px, inputs 12px, chips pill, badges pill. Spacing: one container
1320px, one section padding, eyebrow+title+lead everywhere. CSS is an
append-only monolith: `.hero`, `.gallery`, `.lightbox`, `.reveal`,
`.search-card` etc. defined 2–3 times with later overrides, plus three
"QA iteration" patch blocks at the tail. It works, but no designer can
reason about it, and the visual result is generic-luxury: bronze-on-ivory
+ Cormorant italic is the default template palette of 2023–2025 hotel
themes. WhatsApp green `#1f7a4d` is the loudest colour on the site.
Arabic pages lose the serif voice entirely (Plex Sans for headings —
correct for legibility, but no display Arabic alternative was considered;
`home-ar-mobile.png` headline reads competent, not luxurious).

**TARGET DESIGN** — Restraint as identity: fewer radii (sharp or 2px on
cards/images, pill only for chips/tags — Aman/Four Seasons are
predominantly square), bronze demoted to hairlines/micro-type, one deep
house colour used in large fields (charcoal-green or deep bronze-brown
derived from Bendiban garden/Idrissia wood — still from real photos),
type scale with real contrast (display 500 light-feeling vs micro
uppercase labels; body Manrope is fine), spacing scale with intentional
silence (some sections 160px+, supporting sections 64px). Arabic display
option evaluated (e.g. Amiri / Marhey-class serif-like Arabic for H1/H2
only, Plex for body) with legibility test on device.

**REQUIRED CHANGES**

- **P1 · High/Low** — Radius discipline: `--radius-l/m/s` → 4/4/2px for
  media/cards/inputs; keep pill for chips/badges/lang-switch. Single
  token change, transforms perceived brand instantly. A/B screenshot
  home+unit before committing — this is the identity decision from §1,
  pair with arch motif or choose one, not both everywhere.
- **P1 · Medium/Low** — Colour discipline: `.btn.wa` outline treatment
  (§7); dark sections use deep house colour not neutral charcoal;
  bronze text only ≥14px/bold or large (contrast: `#9a7b4f` on ivory is
  ~3.5:1 — fails small-text AA; `--bronze-dark #7c6238` for text,
  bronze for graphics).
- **P2 · Medium/Medium** — Consolidate `globals.css`: merge duplicate
  definitions, delete superseded blocks, keep one definition per class.
  No visual change intended; screenshot-diff gate. Prerequisite for
  safe iteration by anyone else.
- **P2 · Medium/Low** — Type scale tokens (`--text-display/h2/h3/lead/
  micro`) replacing ad-hoc clamps; cap heading italic-bronze usage (§1);
  evaluate Arabic display face for headings (subset, swap, weight 600
  only — watch payload).
- **P3 · Low/Low** — Card system: define 3 card types only (media card,
  spec card, proof card) with shared padding/hairline; retire one-off
  paddings (`.fac` 30/26, `.direct-card` 30/26, `.rating` 32/26,
  `.booking-panel` 30…).

*Already meets target:* token foundation exists; font loading via
`next/font` self-hosted swap; Arabic letter-spacing/uppercase removal;
focus-visible styling; selection colour.

## 10. Mobile-first quality

**CURRENT DESIGN** — Responsive and mostly careful: 360/390/430
screenshots exist, header overflow fixed, sticky bar with safe-area,
float collision logic, 16px inputs (no iOS zoom), tap targets ≥44px on
buttons. Gaps visible in screenshots: hero stack overflows first
viewport (search cut, `home-mobile-390.png`); ratings wrap to orphan
second line; AR hero proof line mixes RTL/LTR awkwardly
(`home-ar-mobile.png`: "Google 4,8/5 · Booking.com 9,1/10" reading order
confusing, counts hidden); index rows hide price ≤640px
(`.index-row .idx-price{display:none}`) — mobile guests, the majority,
can't compare prices in the collection list; chapter order on mobile is
image → title → character → specs → price → CTAs, so price/CTA sit far
below the photo (`home-scroll-mobile.png`); home gallery captions always
on (touch) clutter small cells; mobile menu is instant full-screen ink
with serif links — functional, no transition, no focus trap (Escape
handled, Tab not); long home page with no jump navigation.

**TARGET DESIGN** — Thumb-first: hero fits one screen with search peek;
price visible in every list row; sticky context (dates/total) once
chosen; menu slides/fades with focus trap; collection browsable by
swipeable chapter cards or sticky filter chips (Tous / Centrico 1 /
Centrico 2 / 5 voyageurs) — presentation filter over existing data.

**REQUIRED CHANGES**

- **P1 · High/Low** — Index row mobile: price under meta (don't hide),
  thumb 72px stays; test 360px.
- **P1 · Medium/Low** — Mobile hero budget (§2) + proof line single
  labelled score on mobile (best labelled, §11) instead of four wrapping
  scores; AR reading order fixed with `dir` spans per item.
- **P2 · Medium/Low** — Mobile menu transition (opacity/translate,
  300ms) + focus trap reusing lightbox pattern in `Gallery.tsx`;
  menu gains building photo thumbs + ratings micro-proof.
- **P2 · Medium/Medium** — Collection filter chips (client island,
  filters chapters+index by building/capacity from existing props;
  no URL change, `aria-pressed`, works without JS by showing all).
- **P3 · Low/Low** — Chapter mobile reorder: title+price overlay on
  image bottom (gradient), specs+CTA below — price visible with photo.

*Already meets target:* safe-area handling, sticky bar, float hiding,
input font size, header fit, RTL layout mirroring.

## 11. Ratings display tied to the correct listing — CRITICAL

**CURRENT DESIGN** — Two systems. (a) **Unit pages: correct.** Badges +
cards render DB `booking_rating/airbnb_rating` + review counts for that
unit (`ApartmentView.tsx`), sourced from the 2026-12-11 listings audit
(`lib/seed.ts` `AUDIT_UNITS`, with Airbnb listing IDs). (b) **Home:
misattributed.** `RATINGS` in `components/format.tsx` is hardcoded:
Booking.com 9,1/10 · 43, Google 4,8/5 · 28, Airbnb 4,97★ · 98,
Airbnb 4,94★ · 109. Cross-checked against `lib/seed.ts`: **9,1/43 and
4,97/98 are Centrico 1's scores; 4,94/109 is Centrico 3's.** They are
presented in the hero proof line and dark ratings grid as house scores,
labelled only "Note d'une annonce Centrico sur Airbnb" / "d'une autre
annonce" (`lib/i18n/dict.ts` `ratings.notes`) — unnamed, cherry-picked
(C3's Booking score fell to 8,8/68 and is nowhere on home; C17's 9,8/4
and C15's 9,7 are also absent, correctly or not, with no stated rule).
Intro stat repeats "9,1/10 Booking" as a brand fact. `RatingsGrid` adds
★★★★★ under every score including 9,1/10 — five stars for a /10 score
is decoration that reads as a claim. Check date (11/12/2026) is shown —
good — but will silently stale.

**TARGET DESIGN** — Every score named to its listing, everywhere, with
source + count + check date: "9,1/10 Booking.com — Centrico 1, Idrissia
(43 avis, relevé le 11/12/2026)". Home proof = either Google house score
alone + range statement derived from DB ("Nos appartements notés de
4,8★ à 4,97★ sur Airbnb selon l'annonce" — computed, labelled as range),
or 2–3 named exemplar listings. Building pages show their own units'
scores. Unit pages keep current correct system + add check date +
listing name. No star rows under /10 scores; Airbnb ★ only as the
score's own unit. A visible "relevé le" date with an admin reminder
process when stale (>90 days → soften copy automatically by date
comparison, presentation-only).

**REQUIRED CHANGES**

- **P0 · Critical/Low** — Label or remove: hero proof + ratings grid +
  intro stat. Cheapest honest version: hero shows Google 4,8/5 (house)
  + "4,97★ Airbnb — Centrico 1" named; ratings grid cards titled by
  listing. Copy in FR/AR/EN (`dict.ts` notes + `format.tsx` RATINGS
  gains `unit` field). No data change — attribution only.
- **P0 · High/Low** — Remove ★★★★★ decoration from `RatingsGrid`
  (`Sections.tsx`); keep score typography as the visual.
- **P1 · Medium/Low** — Derive home/building ratings from DB unit rows
  (server-data) instead of hardcoded `RATINGS`, so admin corrections
  propagate and selection rule is explicit in code (e.g. highest
  review-count listing per platform, named). Google score stays manual
  with date until GBP data exists.
- **P1 · Medium/Low** — Unit rating cards add check date + "annonce
  Centrico N sur Booking.com/Airbnb" naming; C2 (no ratings) shows
  honest absence line + signature callout (§4) instead of empty space.
- **P2 · Low/Low** — Staleness guard: if check date >90 days, append
  "à revérifier" internally / soften public copy; log in admin manual.

*Already meets target:* unit-level attribution and counts; check date
exists; no invented reviews/testimonials anywhere — keep that line.

## 12. Navigation / transitions / speed

**CURRENT DESIGN** — Public site navigation is plain `<a href>` everywhere
(`Chrome.tsx`, all views; `next/link` only in admin) → full page reload,
no prefetch, header/footer re-render, scroll reset, white flash on slow
connections. No `loading.tsx` skeletons, no view transitions, mobile
menu instant, header state change (transparent→solid at 40px) is the
only nav motion; no active-page indication in `.main-nav`; anchor jumps
use CSS smooth scroll (fine) but `#collection` etc. land under fixed
header mitigated by `scroll-margin-top` (good). Speed foundations are
strong (next/image AVIF/WebP, lazy below fold, click-to-load maps/film,
self-hosted fonts) but unmeasured in this analysis: hero `priority`
image + 3 font families (Cormorant 500/600×2 styles, Manrope 4 weights,
Plex Arabic 3 weights) on every page including FR pages loading Arabic
font CSS; `LuxImage` `sizes` wrong in places (`.index-row .thumb` 110px
requests `720px` variant — `Sections.tsx` `UnitIndexRow`; gallery thumbs
`160px` for 104px slots); home ships 8 gallery + 4 chapter + 7 index +
collage + prop images (lazy, but DOM/HTML heavy); `globals.css` 778 lines
unminified-by-hand (Next minifies — fine). Render staging cold-start
risk exists for first hit; not measured here, do not claim numbers.

**TARGET DESIGN** — App-feel navigation: `next/link` prefetch for
internal routes, View Transitions API crossfade (progressive
enhancement, reduced-motion off) with shared-element feel on unit
cover→hero where feasible, skeleton states for reservation/search
results, active nav state, header shrink on scroll. Measured budget:
LCP <2.5s / CLS <0.1 / INP <200ms on mid Android 4G, verified with
Lighthouse + real device, hero image ≤200KB AVIF at mobile size.

**REQUIRED CHANGES**

- **P1 · High/Low** — Migrate public internal links to `next/link`
  (Chrome, views, Sections; keep TrackLink behaviour for WhatsApp/phone
  externals). Prefetch makes unit/building navigation feel instant;
  URLs unchanged. Test AR/EN locale paths + anchor links.
- **P1 · Medium/Low** — View transitions: CSS `@view-transition` +
  Next experimental flag evaluation, fade/slide 250ms, disabled under
  reduced-motion; fallback = current behaviour. Do after next/link.
- **P2 · Medium/Low** — Fix `sizes` audit (index thumb 110/78px, gallery
  thumbs, hg cells, chapter media) — direct bandwidth/LCP win, grep
  `sizes=` across components.
- **P2 · Medium/Low** — Font payload: subset/weights audit (Manrope 800
  used? Cormorant italic 600?), `preload` only display+body for current
  locale; Arabic font only on AR routes if Next font config allows
  per-locale loading without layout shift.
- **P2 · Low/Low** — Active nav state (`aria-current` + bronze underline)
  from `currentPath` already passed to `Chrome`; header padding shrink
  when `.scrolled`.
- **P3 · Low/Low** — `loading.tsx` skeleton for `/reservation` and unit
  route (ivory blocks, no spinner); measure CWV before/after each phase
  and record in docs — no unmeasured "faster" claims.

*Already meets target:* image pipeline, lazy media, map/video facades,
scroll-margin anchors, skip link, security/cache headers
(`next.config.mjs`).

---

## Prioritised implementation checklist

Order = trust first, then identity, then experience, then motion/speed.
Each phase: screenshot gate (desktop 1440 + mobile 390 + AR mobile)
before/after, FR/AR/EN check, reduced-motion check, booking flow smoke
test (availability only — no test bookings in prod DB), no URL changes.

### Phase 0 — Trust & first impression (days, mostly copy/data/CSS)

- [ ] §11 Label every home/intro rating to its listing or remove it
      (`format.tsx` RATINGS + `dict.ts` notes FR/AR/EN); delete ★★★★★ row.
- [ ] §3 Replace Idrissia hero photo (street terrace → interior);
      §2 de-duplicate home / CENTRICO 2 / OG hero photos.
- [ ] §2 Hero `object-position` art direction; mobile hero fits one
      screen (proof line under search, slogan off ≤430px).
- [ ] §10 Index-row price visible on mobile.
- [ ] §5 Fix home/building gallery orphan cells at 4/7/8 items ×
      breakpoints.

### Phase 1 — Identity decision (one design choice, applied everywhere)

- [ ] §1/§9 Choose signature: arch motif **or** sharp-radius system
      (recommend sharp radii + arch only on collage/pied heroes);
      apply tokens, screenshot A/B, commit.
- [ ] §9 Bronze contrast discipline; WhatsApp outline treatment (§7).
- [ ] §1 Demote `#direct/#services/#faq` (compact sections), merge
      steps; italic-bronze headings ≤3/page; add full-bleed silence
      moment before surprises.
- [ ] §6 Facility icons per amenity + delete repeated facility sentence;
      unify spec strip component.

### Phase 2 — Buildings & units become experiences

- [ ] §3 Structural building accents (tint, captions, prices, CTAs);
      editorial featured order; Idrissia 4 chapters; per-building
      labelled proof + practicals; other-address photo card.
- [ ] §4 Room-chapter tour per unit (documented lines in
      `lib/editorial.ts`); spend `--unit-accent`; kill spec/rating/price
      duplication; signature callout; variant compositions.
- [ ] §11 Derive home/building ratings from DB with named selection
      rule; unit cards gain check date; C2 honest-absence treatment.

### Phase 3 — Booking path

- [ ] §7 Custom trilingual date-range picker (search + panel +
      reservation), nights/total live feedback, keyboard/RTL tested.
- [ ] §7 Carry dates/guests across search → unit → panel → sticky bar
      → reservation (URL + sessionStorage, presentation only).
- [ ] §7 Results as photo cards, unavailable collapsed, price-on-request
      WhatsApp-with-dates CTA; CTA hierarchy (one primary/screen).
- [ ] §10 Collection filter chips; mobile menu transition + focus trap.

### Phase 4 — Motion, navigation, speed (measured)

- [ ] §2 Hero crossfade/Ken Burns (CSS, IO-paused, reduced-motion safe,
      LCP frame priority only).
- [ ] §8 Parallax generalised (mobile half-strength), line-mask
      headlines, one sticky pinned moment; shadow→hairline depth.
- [ ] §5 Lightbox crossfade + adjacent preload; thumb strip → room index.
- [ ] §12 `next/link` migration + active nav + header shrink; view
      transitions (progressive); `sizes`/font payload audit; skeletons.
- [ ] §12 Lighthouse + real-device CWV recorded before/after; budget
      LCP <2.5s, CLS <0.1, INP <200ms (mid Android, 4G).
- [ ] §9 `globals.css` consolidation with screenshot-diff gate
      (do last, or first if a second developer joins).

### Explicitly not doing

- No autoplay hero video, no animation library, no stock/AI photos,
  no invented amenities/prices/ratings/testimonials, no booking/DB/
  admin changes, no URL changes, no commission or payment claims,
  no cross-unit photo reuse beyond labelled building/home galleries.

---

*Analysis only — no code, data or live site was modified. Screenshot
evidence: `docs/redesign-screenshots/` (2026-12-11). Rating attribution
cross-checked `components/format.tsx` vs `lib/seed.ts` `AUDIT_UNITS` vs
`docs/LISTINGS-AUDIT-2026-12-11.md`.*
