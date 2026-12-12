# CENTRICO Vision 3.0 — Read-Only Audit (2026-12-12)

**Scope/method.** Code-and-docs audit only. Read: `REDESIGN-REPORT-2026-12-11.md`,
`DESIGN-GAP-ANALYSIS-2026-12-12.md` (12 areas), `SECOND-AUDIT-2026-12-12.md`;
inspected `app/`, `components/`, `lib/` (incl. `lib/i18n`, `lib/editorial.ts`,
`lib/seed.ts`), `app/globals.css`, `next.config.mjs`, `middleware.ts`,
`public/media`, and the existing `.next` build output. Backup confirmed present:
`~/workspace/backups/centrico-pre-vision3-2026-12-12.tar.gz` (37.7 MB). Live site:
https://centrico-platform.onrender.com (staging, `noindex`, canonicals to
centrico.ma). **No file was edited except this report. No admin/DB contents were
inspected** — the admin account is claimed by the user; everything below about
admin/DB is code-only inference. No Vision 3.0 spec document exists in the repo
(grep: 0 hits), so "target" = the Aman/Four Seasons-grade bar set by the
2026-12-12 gap analysis plus the Vision3 areas named in the task.

**Data rules held throughout:** Idrissia (property `centrico-1`) = units
**1, 2, 3, 4**; Bendiban (property `centrico-2`) = units **5, 9, 12, 14, 15, 16,
17**. Prices mostly unverified (seed: only C1/C2/C4 indicative 685/629/679 MAD,
`price_verified=0`; 8 units «selon les dates»; all units `verified=0`). No
invented facts, prices, photos, ratings, or amenities anywhere below.

## Verdict in one paragraph

The platform is a sound, honest, trilingual booking site wearing a competent
luxury template — and the second audit (2026-12-12) already closed the trust
holes (rating attribution, disputed specs hidden, consent recorded, booking
reference leak, date readbacks, smart CTAs, arch motif, Ken Burns, view
transitions). What remains between this and Vision 3.0 is not more features; it
is **identity, hierarchy, and staging**: 12 equal-weight home sections, two
buildings and eleven units that differ in copy but not in felt experience,
native date/select controls at the money moment, no 3D/depth system at all,
full-reload navigation, and a CSS monolith (950 lines, 4+ override strata) that
makes every visual change risky. Foundations to keep untouched are listed in
§Preservation. Nothing below requires a rebuild, a new heavy dependency, or
invented data.

---

## Current state per Vision3 area

### 1. Home
`components/views/HomeView.tsx` (438 lines, server component). 12 sections:
cinematic hero (real C16 living-room photo, desktop parallax + 14s Ken Burns,
scroll cue, vertical «Tanger · Maroc», trust strip, docked
`AvailabilitySearch`) → intro collage (`#maison`, arch-framed) → 2 building
cards (`#etablissements`, arch-top) → collection (`#collection`: 4 featured
chapters C4/C17/C5/C1 + 7 index rows) → surprises film (click-to-play) →
8-photo gallery → direct booking → facilities → dark ratings → maps
(click-to-load) → FAQ → CTA band, plus `SmartCta` mobile bar. Every section
uses the same `.sec-head` pattern (letterspaced eyebrow + serif `h2` with
italic-bronze `em` + lead) at the same `clamp(72px,10vw,130px)` padding.
**Gap:** no hierarchy (supporting content — direct/services/FAQ — is peer-sized
with buildings/collection), no full-bleed "silence" beat, `h2 em` monotony,
hero photo `centrico-16-1.jpg` is simultaneously home hero, CENTRICO 2 hero
(`lib/editorial.ts` `heroPhoto`), and OG image (`homeMetadata` + root layout).
Hero copy stack (eyebrow/H1/slogan/sub/2 CTAs/proof line/search) still exceeds
one mobile viewport. Identity = ivory/bronze/Cormorant/pills + new arch frame
on collage/prop-cards only — recognisable as "luxury template", not yet as
CENTRICO.

### 2. Buildings (CENTRICO 1 Idrissia / CENTRICO 2 Bendiban)
One template (`PropertyView.tsx`, 266 lines) for both: page-hero → intro-split
(arch image) → own-units gallery → featured chapters + index → facilities →
map → other-address text link → on-page `AvailabilitySearch` preselected to the
building (second-audit fix) + `SmartCta`. Differentiation = copy
(`buildingEditorial` character/intro/district) + `--unit-accent`
(`#96683a` Idrissia / `#4e7052` Bendiban) touching eyebrows/links/prices only.
Featured units are `units.slice(0, 2)` — arbitrary, not editorial. Idrissia
hero is still `centrico-4-2.jpg` (terrace over traffic street); Bendiban hero
is the home hero photo again. Gallery grid classes `hg-0..7` assume 8 items;
Idrissia has 4 units, Bendiban 7 → orphan-cell risk per breakpoint. No
per-building labelled ratings block, no practicals row (stairs/no-lift honesty
for Idrissia floors 4–5, garden balconies at Bendiban), other-address is a
text link at the exact decision moment.
**Gap:** a guest cannot feel Idrissia ≠ Bendiban without reading. Accent must
become structural (tint, captions, chapter numerals, CTA hover), heroes
de-duplicated/art-directed, editorial featured order, Idrissia = 4 chapters
(no index), other-address = photo card.

### 3. The 11 units
`ApartmentView.tsx` (343 lines), one template, 3 data-driven variants
(`unitVariant`: residence = Idrissia 2BR, pied = Bendiban 1BR, grand = C17)
that change little beyond centred/enlarged hero text. Per-unit assets exist and
are good: trilingual character/story/bestFor + mood accent in
`lib/editorial.ts` (412 lines), room-classified photos
(`PHOTO_ROOMS`/`orderUnitPhotos`), sourced rating badges + cards with check
date, details grid with «à confirmer» unknowns, `DISPUTED_SPECS` (C12
bedrooms/beds, C14 beds) hidden/«à confirmer», balcony «à confirmer» rows,
property-level facility chips with icons + qualifier, booking panel + smart
sticky bar carrying dates/guests/rating, related rail same-building-first.
Duplication remains: specs in hero **and** details grid; ratings as hero
badges **and** cards; price in hero/panel/sticky; cover photo in hero **and**
mosaic main. Story = 1 paragraph; documented room material supports a tour.
`--unit-accent` is visible almost nowhere. Good-to-know identical on all 11.
C2 (12 photos, no ratings) and the 8 «selon les dates» units get the thinnest
pages where trust needs building. Gallery (`Gallery.tsx`, 333 lines) is the
strongest component: mosaic + room-filter chips + prev/next + aria-live
counter, lightbox with zoom/pinch/pan/swipe/keyboard/focus-trap/filmstrip/
fullscreen, neighbour preload. Captions are room+unit only.
**Gap:** room-chapter tour (Séjour → Terrasse → Chambre → Cuisine → Salle de
bain, documented lines only), accent spent structurally, kill duplication,
signature callout per unit, variant compositions that read at a glance
(pied = arch inset, residence = monumental, grand = split), related = photo
cards, honest-absence treatment for C2.

### 4. Collection
Home: 4 editorial chapters (`SELECTED = [C4, C17, C5, C1]`, documented
rationale in code) + 7 index rows (price now visible on mobile, 220px thumbs,
rating in meta — second-audit fixes). Building pages reuse chapter/index.
**No filter/sort/search over the collection** (no chips by building/capacity/
guests; grep confirms no client filter island). Index rows are text rows, not
photo cards. No "enter the collection" moment; it is listed, not staged.
**Gap:** filter chips (Tous / Centrico 1 / Centrico 2 / 5 voyageurs,
presentation-only, no-JS shows all), chapter mobile reorder (title+price on
image), price-state honesty preserved in every row (indicative vs «selon les
dates»).

### 5. Motion
CSS + IntersectionObserver + rAF parallax only; **no animation library, no
autoplay video** (deps: next/react/pg/bcryptjs/ical-generator/zod only).
`Reveal.tsx` (84 lines): variants up/left/right/scale/clip, threshold 0.02 +
12% rootMargin (most content visible before animating = gentle fade),
2.6s safety fallback, `prefers-reduced-motion` disables, `@media
(scripting:none)` guard so no-JS never hides content. Hero: Ken Burns
(scale 1.14→1.05, 14s) + staggered `heroUp` + scroll cue. `Parallax`
(strength 26–30, heroes only) **returns early on `pointer: coarse`** — mobile,
the primary device, gets the least cinematic version. Cross-document view
transitions (`@view-transition`, 0.45s, reduced-motion safe). Hover zooms
1.04–1.06/1.3s. Menu/FAQ/lightbox transitions minimal; lightbox cuts between
photos (pan transition fixed, no crossfade).
**Gap:** no hero crossfade sequence (single frame), parallax not generalised
to chapters/cards, no line-mask headline reveals, no pinned/sticky sequence,
mobile motion second-class. All fixable CSS/IO-only; measure INP before/after.

### 6. 3D / depth
**There is no 3D anything**: grep for three/webgl/canvas/rotateX/rotateY/
perspective/translateZ/preserve-3d/tilt across app/components/lib = 0 hits
(only false positives in copy). Depth today = overlap (intro collage inset,
offset second prop-card), arch frames, gradients, `--shadow: 0 24px 60px`
(heavy for this brand), hairlines in places. Radius system is soft-template:
`--radius-l/m/s = 28/20/14px`, pill buttons/chips/badges, 22–28px cards.
**Gap / decision needed:** Vision3 "3D/depth" should be staged depth, not a
WebGL library (bundle + INP + reduced-motion cost, and real photos must stay
real): layered parallax planes (photo / frame / type at different rates),
overlap compositions, hairline-frame depth replacing heavy shadow, arch motif
extended or sharp-radius discipline chosen (one identity decision, not both
everywhere), subtle pointer-tilt on chapter/prop cards desktop-only with
reduced-motion/coarse-pointer off. Any true 3D (e.g. room tour) needs real
capture assets that do not exist — do not fake it.

### 7. Booking
Semantics are correct and must not move: request → `PENDING_ADMIN_CONFIRMATION`
→ admin approves manually, pay on arrival, no online prepayment, no
auto-confirm, overlap/duplicate/capacity/min-stay guards, 409 leaks no other
guest references, consent required server-side and stored
(`consent_at`/`consent_version`). E2E-verified in second audit (availability,
capacity, past-date 400, duplicate 409, invalid 400; suites 19/19 + 63/63).
UX surfaces: hero/building `AvailabilitySearch` (220 lines), unit
`UnitBookingPanel` (203) + smart sticky bar, `/reservation`
`ReservationForm` (334) with summary card, confirmation with arrival box.
State carried search → reservation and panel → reservation via query params;
sticky bar carries panel dates/guests. **Not carried:** hero-search dates into
unit pages/panel (no sessionStorage; grep = 0), so dates are re-typed.
Controls are native `<input type="date">` + native `<select>` in all three
surfaces — mitigated by localized readback lines (weekday/day/month/year +
nights), `lang` attr, checkout auto-bump, local-date `iso()`; but the picker
itself is still browser-default at the money moment. Results are text rows
(no photo, unavailable units shown greyed rather than collapsed), 8/11 units
end at «selon les dates / tarif confirmé par l'administration» with no
WhatsApp-with-dates next action. CTA competition: header Réserver + hero
Explorer/Découvrir/Vérifier + WhatsApp float + saturated-green `.btn.wa`
repeated on cards.
**Gap:** custom trilingual date-range picker (keyboard/RTL tested) or a
deliberate decision to keep native+readback; dates-once-carried-everywhere;
results as photo cards, unavailable collapsed, price-on-request =
WhatsApp prefilled with unit+dates; one primary CTA per screen, WhatsApp
demoted to outline except sticky/menu/float. Presentation only — API contract
and semantics untouched.

### 8. Services / reviews
Facilities: per-facility icons + qualifier + property attribution (second
audit), filler sentence removed; still property-record-driven, identical set
per building, no documented per-amenity line beyond qualifier. Direct-booking
4 cards + 3 steps, distance chips, FAQ (7 questions) + FAQPage schema.
Reviews: `RATINGS` in `components/format.tsx` now attributed per listing
(Booking 9,1/10·43 = Centrico 1; Airbnb 4,97★·98 = Centrico 1; Airbnb
4,94★·109 = Centrico 3; Google 4,8/5·28 house, no check date — correctly
unstamped), decorative 5-star row removed, unit cards show checked date.
Still **hardcoded snapshots** (checked 2026-12-11) — will silently stale; not
derived from DB unit rows; no staleness guard. No invented testimonials
anywhere — keep that line. «Sécurité 24h/24»-type claims await management
attestation (second-audit lanes).
**Gap:** derive home/building ratings from DB with a named selection rule,
>90-day staleness softening, per-building proof blocks, services demoted
visually on home (compact section), amenity lines only where documented.

### 9. Surprises
Home: click-to-play film (`/media/surprises.mp4`, 5.17 MB, poster
`poster-romantic.jpg`, occasion chips, WhatsApp CTA). Contact: surprises band
with real poster photo + chips + CTA to form; `ContactForm` (99 lines) now has
apartment select (11 units), occasion, preferred date + readback, composed
into the WhatsApp message. Reservation notes placeholder mentions surprises;
unit pages have a surprises WhatsApp link. No packages/prices invented —
correct, because scope (both buildings? price?) is unconfirmed by management.
**Gap:** surprises is a film + chips, not an experience: no occasion-led
staging (anniversaire / demande / sur mesure as three editorial beats using
the one real poster/film — no new imagery without real assets), no pinned
scroll moment, not present as a choice inside the booking flow beyond a notes
placeholder. Do not invent packages, prices, or inclusions.

### 10. Navigation
Public site is plain `<a href>` everywhere (`next/link` only in admin —
verified by grep): full reloads, no prefetch, header/footer re-render, white
flash on slow connections; cross-document view transitions soften this where
supported. Header: transparent→solid at scroll, active underline +
`aria-current` (second audit), language switcher FR/AR/EN, skip link,
scroll-margin anchors. Mobile menu: full-screen, focus trap + initial focus +
Escape (second audit), instant appearance (no transition), no photo/rating
micro-proof. No `loading.tsx` skeletons anywhere. Footer complete (addresses,
contact, policies, Instagram, language). WhatsApp float hides over
search/booking/sticky (IO logic in `Chrome.tsx`), focusable-when-hidden fixed.
**Gap:** `next/link` migration for internal routes (URLs unchanged, keep
TrackLink externals), menu transition, header shrink, skeletons for
reservation/unit, shared-element feel cover→hero if view transitions allow.

### 11. Mobile
Careful baseline: 360/390/430 QA'd, safe-area sticky bars, 16px inputs (no
iOS zoom), ≥44px targets, float collision logic, RTL mirroring, price visible
in index rows, smart CTAs on home/building/unit. Remaining: hero stack
overflows first viewport (search cut), proof line wraps/AR reading order,
chapter price/CTA far below photo, home-gallery captions always-on on touch
clutter small cells, parallax off on coarse pointers, long home with no jump
navigation or collection filters, native date picker locale-dependent.
User's real-phone verdict is still pending — local/headless QA is not
acceptance (both prior reports say this; it remains true).
**Gap:** mobile hero budget (title + one CTA + search peek; single labelled
score), thumb-first collection, half-strength mobile parallax, caption
discipline on touch.

### 12. Languages
FR unprefixed / AR `/ar` (RTL) / EN `/en`, middleware stamps lang + cookie,
never redirects (explicit URL wins). `lib/i18n/dict.ts` 1,350 lines / 76 KB
(all three dictionaries in one module), `policy.ts` 489 lines, `index.ts` 272
(localePath, hreflang alternates incl. x-default→FR, pageMetadata,
formatters). Editorial copy trilingual (`Tri`) in `lib/editorial.ts`.
Arabic: IBM Plex Sans Arabic (400/600/700), letter-spacing/uppercase removed,
`dir` spans for scores; headings lose the serif voice (no Arabic display face
evaluated). Fonts all loaded on every page: Cormorant Garamond 500/600 ×
normal/italic + Manrope 400/600/700/800 + Plex Arabic 400/600/700 via
`next/font` self-hosted swap. Client components import `dict(lang)` from the
barrel, so **all three dictionaries ship to the browser** (see bundle §).
**Gap:** per-language dictionary split (biggest single JS win, deferred in
second audit to avoid destabilising i18n), Arabic display-face evaluation
(H1/H2 only, subset, legibility test), font weight audit (Manrope 800?
Cormorant italic 600?), AR proof-line reading order.

### 13. Performance / SEO
Strong foundations: `next/image` AVIF/WebP with deviceSizes 360–1920,
`LuxImage` admin-photo fallback, lazy below fold, priority hero only
(`sizes=170vw` mobile fix), click-to-play film, click-to-load maps, CSP +
security headers, media cache headers, staging `X-Robots-Tag: noindex` until
host = centrico.ma (middleware, automatic), canonicals/hreflang/OG per page,
JSON-LD (LodgingBusiness home/building/unit, BreadcrumbList, FAQPage;
amenityFeature per-department after second audit), sitemap (all public pages
× 3 langs + alternates, `force-dynamic`), robots disallowing admin/api/
confirmation. Weaknesses: full-reload navigation (no prefetch), all-language
dict in client bundle, 3 font families every page, home DOM heavy (8 gallery
+ 4 chapters + 7 index + collage + prop images, lazy but HTML-heavy),
gallery thumbs `sizes=160px` for ~104px slots, Render free-tier cold start
(~29s measured pre-redesign; warm 0.67–1.69s) and first-hit image-optimizer
generation (hero 1080w 9.0s first hit, then cached) — hosting facts, not code
faults. No Lighthouse/CWV numbers recorded for current build (proxy-distorted
locally; do not claim scores). GA4/Ads: dataLayer pushes only, no gtag until
real IDs + consent (legal gate).
**Gap:** dict split, `next/link` prefetch, `sizes` audit, font payload,
measured CWV budget (LCP <2.5s / CLS <0.1 / INP <200ms mid-Android 4G)
recorded before/after each Vision3 phase; domain/GBP/deposit remain the
indexing gate — do not flip noindex before centrico.ma serves the platform.

### 14. Data
Code-level only (DB not inspected). Seed (`lib/seed.ts`, 251 lines) encodes
the assignment rule (Idrissia 1,2,3,4 / Bendiban 5,9,12,14,15,16,17),
provisional everything (`verified=0`, `price_verified=0`), indicative prices
C1/C2/C4 only, rating snapshots + Airbnb IDs from 2026-12-11 audit,
corrections applied only to unverified rows (admin-verified data never
clobbered). Public DTOs sanitized (`server-data.tsx` strips
`ical_export_token` etc.). Photos: 90 real unit JPEGs in
`public/media/units/` (18.6 MB; C2×12, C3/C4×7, others ×8) + 16 top-level
JPEGs (2.53 MB: posters, IG/Booking-sourced) + `surprises.mp4` 5.17 MB;
`hero.mp4` deleted. C5 has no bathroom photo. Seed cover fields for
C12/C14/C17 point at IG/poster files, but display covers come from
`orderUnitPhotos` over DB `unit_photos` — which rows the live DB actually
holds cannot be verified from code. Unresolved by design, flagged
«à confirmer»: Booking↔Airbnb renumbering/physical-unit map, C2 identity +
no Airbnb, C12/C14 specs, C15 00:00 checkout, parking/pets/payment
contradictions, Bendiban works notice to 15/12/2026, possible extra units
6/7/10/11/13, smoke/CO detectors, building/unit slug collision
(`centrico-1|2` both property and unit), hard-coded rating snapshots.
iCal/channel sync not connected (needs management map + URLs; double-booking
risk if linked by unit number). Free Postgres expires 2027-01-10; decision
due 2026-12-31.
**Gap:** Vision3 must not paper over any of this — every new surface inherits
«à confirmer» / «selon les dates» / named-rating attribution, and inventory
claims («onze appartements») stay provisional until management confirms.

---

## Bundle / build baseline (measured from existing `.next`, 2026-12-12 00:40 build)

Method: gzip-9 sum of files listed per route in `.next/app-build-manifest.json`
(JS + CSS; fonts/images excluded — they load on demand). Comparable to Next's
First Load JS reporting (redesign report: shared 103 kB, home 140 kB, unit
142 kB — matches this method).

| Route | Raw JS+CSS | Gzip JS+CSS | Files |
|---|---|---|---|
| Shared layout (`/layout`) | 435,605 B | 117,354 B | 7 |
| Home `/` (= `/ar`, `/en`) | 479,113 B | **141,500 B** | 9 |
| Building `/proprietes/[slug]` | 477,170 B | 140,570 B | 9 |
| Unit `/appartements/[slug]` | 484,085 B | **142,513 B** | 9 |
| Contact | 473,232 B | 138,952 B | 8 |
| Reservation (+ confirmation) | 458,648 B | 133,321 B | 8 |
| Policy pages | 432,570 B | 124,305 B | 6 |

- CSS: 2 files, 92,311 B raw / 16,776 B gzip (globals 65,065 raw + admin/other
  18,572 raw; `app/globals.css` source 950 lines / 69,002 B).
- Largest JS chunks: framework 219,012 raw / 68,766 gz; `1255` 174,134 /
  46,583 gz; `4bd1b696` 173,020 / 54,229 gz; polyfills 112,594 / 39,373 gz
  (not in app-route manifests above).
- **i18n chunk `7808`: 81,202 B raw / 21,361 B gzip** — contains all three
  dictionaries (EN + AR strings verified present in the same chunk). This is
  ~15% of home First Load and the biggest single Vision3 JS win: split per
  language → expect roughly −14 kB gzip on every public route (estimate from
  chunk composition, not measured — verify after split).
- Fonts in `.next/static/media`: ~20 woff2 files, largest 39,304 B; total
  static dir 1,738,322 B raw / 873,605 B gzip across 114 files (includes admin
  routes — not a per-page weight).
- Media: `public/` 26 MB total; 90 unit JPEGs 18,561,768 B (largest
  `centrico-15-8.jpg` 499,778 B); surprises.mp4 5,172,888 B (click-to-play,
  never initial load). Hero AVIF via optimizer measured in redesign report:
  640w 11,794 B / 828w 17,884 B / 1080w 28,022 B / 1920w 48,715 B.
- Dependencies: 7 runtime (next 15.5, react 19, pg, bcryptjs, ical-generator,
  zod). No animation/3D/UI library. Vision3 budget rule: keep it that way;
  any addition must beat the dict-split saving.

## CSS structure (the risk multiplier)

`app/globals.css`: 950 lines / 69 KB, ~689 selector blocks / ~573 unique
selectors, only 1 `!important`. Append-only strata: base system (1–382) →
polish pass (383–469) → luxury redesign (470–759, second `:root`) → QA
iterations 1–3 (760–779) → second-audit layer (780–950, third `:root`, arch
frame at 944–950). Core selectors defined 3–6 times (`.prop-card` ×6,
`.chapter-media` ×5, `.hero-in`/`.brand b`/`.booking-panel` ×4). It works,
but no one can reason about cascade order safely; every Vision3 visual change
risks a regression three strata down. Consolidation (one definition per
class, screenshot-diff gate) is a prerequisite for safe iteration — do it
first if Vision3 is a large visual programme, or last if changes are surgical;
do not interleave it with redesign commits.

---

## Prioritized required changes (Vision3)

**P0 — trust & first impression (before any new staging)**
1. De-duplicate heroes: home ≠ CENTRICO 2 ≠ OG; replace Idrissia street-terrace
   hero (`centrico-4-2.jpg`) with interior (`centrico-4-1.jpg`/C1 living);
   per-hero `object-position` art direction; reduce overlay crush.
2. Mobile hero budget: title + one CTA + search peek in first viewport;
   single labelled score on mobile; AR proof-line `dir` spans.
3. Ratings derived from DB with named selection rule + >90-day staleness
   softening (kill hard-coded snapshot drift).
4. Gallery grid composition per count (4/7/8 × breakpoints) — no orphans.

**P1 — identity decision (one choice, applied everywhere)**
5. Choose: arch motif extended **or** sharp-radius discipline (recommend
   sharp radii + arch only on collage/pied heroes); bronze contrast discipline
   (text ≥ AA via `--bronze-dark`); WhatsApp outline treatment; deep house
   colour for dark sections; italic-bronze headings ≤3/page.
6. Home hierarchy: demote `#direct/#services/#faq` (compact sections), merge
   steps into CTA band, one full-bleed silence moment before surprises;
   target scroll length −25–35%, zero content loss.
7. Facility/spec unification: one spec-strip system, documented amenity lines
   or nothing, practicals hairline row.

**P2 — buildings & units become experiences**
8. Structural building accents + editorial featured order + Idrissia 4
   chapters + per-building labelled proof/practicals + other-address photo card.
9. Unit room-chapter tour (documented lines), accent spent, duplication
   killed, signature callout, variant compositions, related photo cards,
   C2 honest-absence.
10. Collection filter chips + chapter mobile reorder.

**P3 — booking path**
11. Dates once, carried everywhere (URL + sessionStorage, presentation only);
    results as photo cards, unavailable collapsed, WhatsApp-with-dates for
    price-on-request; CTA hierarchy (one primary/screen).
12. Custom trilingual date-range picker — or explicit recorded decision to
    keep native + readback (mobile UX / a11y argument in second audit).

**P4 — motion, depth, navigation, speed (measured)**
13. Hero crossfade (CSS, IO-paused, LCP frame priority only, saveData-aware);
    parallax generalised incl. mobile half-strength; line-mask headlines;
    one sticky pinned moment (surprises); shadow→hairline depth; staged
    layered depth instead of WebGL (see §6).
14. `next/link` migration + menu transition + header shrink + skeletons.
15. Per-language dict split; `sizes`/font audit; CWV recorded before/after
    each phase against budget; CSS consolidation with screenshot-diff gate.

**Explicitly not doing:** autoplay hero video, animation/3D libraries,
stock/AI photos, invented amenities/prices/ratings/testimonials/packages,
booking/DB/admin semantic changes, URL changes, commission/payment claims,
cross-unit photo reuse beyond labelled building/home galleries, flipping
noindex before centrico.ma + GBP + deposit + verified inventory/prices.

## Risks / preservation list (do not break)

- **Booking semantics:** PENDING + manual admin approval, pay on arrival, no
  prepayment/auto-confirm, overlap/duplicate/capacity/min-stay guards, generic
  409 (no reference leak), consent stored, rate limits, admin 401 unauthenticated.
- **Data honesty:** assignment Idrissia 1,2,3,4 / Bendiban 5,9,12,14,15,16,17;
  `verified=0`/`price_verified=0` until management confirms; «à confirmer» /
  «selon les dates»; DISPUTED_SPECS hidden; named rating attribution + check
  dates; Google score unstamped; 90 real photos, no cross-unit reuse, C5
  bathroom gap stays a gap.
- **URLs/i18n:** FR unprefixed, `/ar`, `/en`, anchors (`#collection`,
  `#disponibilites`, …), hreflang/canonical/OG, Arabic typography rules
  (no letter-spacing/uppercase), middleware never redirects.
- **Accessibility/motion:** reduced-motion disables everything, no-JS reveal
  guard, focus traps (lightbox/menu) + focus return, aria-live counter,
  skip link, focus-visible, ≥44px targets, 16px inputs.
- **Performance:** next/image AVIF/WebP + LuxImage fallback, click-to-play
  film, click-to-load maps, priority hero only, CSP/security/cache headers,
  staging noindex until centrico.ma.
- **Admin/DB (code-only knowledge):** admin claimed by user — never create/
  reset accounts, never seed over verified rows, never link iCal by unit
  number without management's physical-unit map, Postgres expiry decision by
  2026-12-31. Booking.com/Airbnb listings are source of truth; do not edit them.
- **Process risks:** CSS strata regressions (screenshot gate 1440 + 390 + AR
  mobile per phase); dict split destabilising i18n (deferred once already —
  isolate it); hero crossfade hurting LCP (priority frame 1 only); parallax
  on mobile hurting INP (measure); user phone verdict pending — no Vision3
  phase is "accepted" on headless QA alone.

*Read-only audit. Only this file was written. Admin/DB contents were not
inspected; live-DB photo rows, prices, and settings cannot be confirmed from
code. Bundle numbers measured from the existing `.next` build (2026-12-12
00:40), not a fresh build.*
