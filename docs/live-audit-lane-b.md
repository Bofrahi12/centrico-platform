# CENTRICO LIVE AUDIT — Lane B: apartment cards, gallery, mobile nav + booking

- **Date:** 2026-12-13 (00:24–00:36 UTC) · **Target:** https://centrico-platform.onrender.com (FR home `/`, unit `/appartements/centrico-1`, collection on home `#collection`, plus `/reservation` form check)
- **Method:** Playwright (playwright-core from `~/workspace/n8n/node_modules`, Chromium `~/.cache/ms-playwright/chromium-1243`) via local proxy bridge; desktop 1440×900 fine-pointer, mobile 390×844 and 360×780 touch emulation. Computed-style/transform measurements, real mouse/touch/keyboard input, screenshots viewed.
- **Read-only:** no code changes, no deploys, **no booking submitted**. Only POSTs observed were `/api/availability` (availability check) and `/api/events` (analytics). Validation was tested with empty/invalid fields only.
- **Screenshots:** `docs/live-audit-2026-12-13-screenshots/b-*.png` (25 files, prefix `b-`).
- Code references are for file attribution only (`~/workspace/centrico-platform/`).

## Verdict summary

| Area | Verdict |
|---|---|
| Collection cards hover (image zoom, CTA reveal, shadow, tilt) | **VERIFIED** with 2 dead sub-effects (card lift, tilt transition) |
| Featured chapters | **VERIFIED** content/hover; **INCOMPLETE** first-paint (blank photo area) |
| Card content completeness | **INCOMPLETE** (no street address; numeric price on 3/11; rating missing 1/11) |
| Gallery auto-advance + progress, nav, thumbs, room filter | **VERIFIED** |
| Gallery mosaic swipe (touch) | **MISSING** |
| Lightbox open/close/keyboard/focus trap/zoom/swipe | **VERIFIED** |
| Lightbox pan while zoomed (real mouse) | **MISSING/broken** (freezes after first move) |
| Editorial rail buttons/progress/keyboard | **VERIFIED** (minor: end buttons never disabled) |
| Mobile nav open/close/focus/Esc | **VERIFIED** (minor: menu footer below fold; focus lost on close-button) |
| Mobile sticky booking bar | **VERIFIED** docked; **INCOMPLETE** (always-on, duplicates panel, no body padding) |
| Mobile date inputs in booking panel | **INCOMPLETE** (fields overlap each other at 390px) |
| Booking panel + WhatsApp hrefs | **VERIFIED** |
| Reservation form fields/validation | **VERIFIED** (native validation; no submit performed) |

---

## 1. Apartment cards — home featured + collection (desktop 1440)

### 1.1 Collection cards (`.v3-card`, 11 cards in `#collection`)

Measured on first card (Centrico 4 — Terrasse, 660×680px at 1440):

| Feature | Status | Measured evidence |
|---|---|---|
| Image scale on hover | VERIFIED | `img` transform `none` → `matrix(1.12, 0.0068, -0.0068, 1.12, 0, 0)` = scale(1.12) rotate(.35deg); transition `transform 1.4s cubic-bezier(0.22,1,0.36,1)`; returns to ~1.0 on leave |
| 3D tilt (fine pointer) | VERIFIED | Mouse at 90%/10% of media → `--tilt-x:3.20deg; --tilt-y:3.20deg`, child `matrix3d(...)` rotateX/rotateY, `perspective:900px`, class `r26-tilt-active` added; opposite corner −3.20/−3.20deg; reset to `0.00deg` on leave. Max is ±4deg by design (`components/Tilt.tsx`) |
| Tilt smoothing transition | **MISSING (dead CSS)** | Tilt child computed `transition: box-shadow 0.6s …` only — the `transform .5s`/`.16s` transitions from `.r26-tilt>*` / `.r26-tilt-active>*` (globals.css:2157-2159) are overridden by the later equal-specificity `.v3-card-media{transition:box-shadow .6s}` (globals.css:2216). Tilt therefore tracks the mouse with no easing |
| Shadow/depth on hover | VERIFIED | Media `box-shadow: none` → `rgba(33,29,24,0.16) 0 24px 60px` |
| Card lift `translateY(-9px)` | **MISSING (dead CSS)** | Card computed transform stays `none` on hover. `.v3-card:hover{transform:translateY(-9px)}` (globals.css:1865) loses to `html.mx-on .mx-io.mx-in{transform:none}` (globals.css:1812, higher specificity), despite the comment at globals.css:1822 claiming "hover lift stays free" |
| CTA reveal | VERIFIED | `.v3-card-cta` opacity `0`, `translateY(14px)` → opacity `1`, transform `none`, 0.45s; also reveals on `:focus-within` (keyboard focus: CTA opacity 1, image ~scale(1.07), 2px gold outline `rgb(133,104,63)`) |
| Filters/sort (collection) | VERIFIED | 13 chips (building/guests/bedrooms/amenities); clicking "CENTRICO 1 · Idrissia" → count `11 / 11` → `4 / 11 appartements`, 4 cards; sort select: Recommandés / Capacité / Tarif indicatif croissant |

Screenshots: `b-desktop-1440-home-card-hover.png`, `b-desktop-1440-card-tilt-corner.png`, `b-desktop-1440-collection-filter.png`.

### 1.2 Card content completeness (all 11 collection cards)

| Field | Status | Evidence |
|---|---|---|
| Photo | VERIFIED | 11/11 `img` loaded (`naturalWidth>0`), real alt text e.g. "Centrico 4 — Terrasse — Idrissia, Tanger" |
| Name | VERIFIED | 11/11 (h3) |
| Address | **INCOMPLETE** | Only building label ("CENTRICO 1 · IDRISSIA" / "CENTRICO 2 · BENDIBAN"); street address (Av Tarik Ibn Ziad N°64 / Rue Florencia Lt 74) appears on **0/11** cards (it exists on unit page + footer) |
| Capacity/specs | VERIFIED (with honest gaps) | All show guests/bedrooms/beds; m² on 7/11; Centrico 12/14/15 show "Chambres/Couchages : à confirmer" + "Certaines caractéristiques sont en cours de confirmation" |
| Rating + source | INCOMPLETE | 10/11 show sourced pill (e.g. "9,5/10 Booking.com · 44 avis / 4,93★ Airbnb · 106 avis"); **Centrico 2 has no rating pill**; Centrico 15/16 show "relevé le 11/12/2026" instead of a Booking review count |
| Price label | INCOMPLETE | Numeric "dès … MAD / nuit + tarif indicatif, selon les dates" on only **3/11** (C4 679, C1 685, C2 629); other 8 show "Selon les dates / tarif confirmé par l'administration" |
| CTA | VERIFIED | 11/11 "Découvrir →" (media link) + "DEMANDER" button |

### 1.3 Featured chapters (`#featured`, 4 units: C4, C17, C5, C1)

- **VERIFIED:** richer than cards — rating+source, "IDÉAL POUR", guests/bedrooms/beds/bathroom/m²/floor (+Terrasse on C4), price or "Selon les dates", dual CTA "Demander" (`/reservation?unit=…`) + "Découvrir →". Hover image scale `none` → `matrix(1.09,…)` (≈1.09). No tilt on chapters (tilt is on collection/property cards only).
- **INCOMPLETE first paint:** on scroll-into-view + 1.5s, chapter photo area was blank ivory and all 4 chapter `img`s reported `naturalWidth=0` (lazy/reveal not yet in); photo appeared ~1.2s later. A fast scroller sees empty half-chapters. Screenshots: `b-desktop-1440-featured.png` (blank) vs `b-desktop-1440-featured-hover.png` (loaded).
- Featured duplicates collection content (same 4 units, same photos/prices repeated lower on the same page) — see §5.

---

## 2. Gallery, lightbox, editorial rail (unit Centrico 1, 8 photos)

### 2.1 Mosaic gallery

| Feature | Status | Evidence |
|---|---|---|
| Auto-advance | VERIFIED | Counter `1 / 8` → `2 / 8` after ~2.5s of observation (5.5s cycle); progress fill `.mx-gallery-fill` `animation: mxFill 5.5s`, scaleX 0.509 → 0.906 → 0.999 → reset 0.036 on advance |
| Progress pause after manual nav | VERIFIED | After next/prev/thumb/room click, fill scaleX = 0 (auto paused; code: 20s after interaction, also paused on hover/focus/offscreen — `components/Gallery.tsx:158-182`) |
| Prev/next buttons | VERIFIED | `2/8 → 3/8 → 2/8`; frame class flips `v3-enter-next`/`v3-enter-prev`, animation `v3EnterNext/Prev 0.55s` (directional transition evidence) |
| Thumbnails | VERIFIED | 8 thumbs, active index tracks, click jumps (→ `3 / 8`) |
| Room chips filter | VERIFIED | 7 chips (Toutes les pièces, Séjour, Terrasse/balcon, Chambre, Cuisine, Salle de bain, Entrée & bâtiment); "Séjour" → counter back to `1 / 8`, 6 thumbs dimmed, nav cycles only that room's photos (lightbox ArrowRight jumped `1/8 → 7/8`, the second Séjour photo) |
| Mosaic touch swipe | **MISSING** | CDP touch swipe left on `.mosaic-main` at 390px: counter stayed `1 / 8`, no lightbox. Swipe handlers exist only on the lightbox stage (`Gallery.tsx:192-229,360-363`); mosaic is a plain button — mobile users must tap arrows/thumbs or open lightbox to swipe |
| Layout nits (screenshot) | INCOMPLETE | Room-chip row clipped at right edge (last chip off-screen, scrollable); 8th thumbnail half-cut; "VOIR TOUTES LES PHOTOS · 8" overlays the side-cell caption. `b-desktop-1440-unit-gallery.png` |

### 2.2 Lightbox

| Feature | Status | Evidence |
|---|---|---|
| Open | VERIFIED | Click mosaic → `role=dialog aria-modal=true`, counter/caption, filmstrip 8, tools Zoomer/Plein écran/Fermer + prev/next; body overflow `hidden`; focus lands on `.lb-close` ("Fermer") |
| Keyboard | VERIFIED | ArrowRight `1/8 → 2/8` (unfiltered), ArrowLeft back; Escape closes |
| Focus trap | VERIFIED | 12× Tab stayed inside dialog (close → prev → next → filmstrip 1-8 → zoom → fullscreen …) |
| Focus return | VERIFIED | After Escape, focus back on `.mosaic-main` trigger; body overflow restored |
| Zoom | VERIFIED | Button, double-click (desktop) and double-tap (mobile) all → stage class `zoomed`, wrap `translate(0,0) scale(2)`, label flips to "Dézoomer"; zoom-out restores |
| Swipe (zoom=1) | VERIFIED | Mouse drag left `2/8 → 3/8`; mobile touch swipe `1/8 → 2/8` |
| **Pan while zoomed** | **MISSING/broken (real input)** | Real mouse drag 150px: wrap froze at first step `translate(-15px,-8px) scale(2)` (repeat test: `-25px,-12px` then no further movement across 6 moves). Synthetic PointerEvents dispatched on the stage pan correctly 1:1 (−30…−150px), proving the handler logic works but real pointer input is hijacked — no `draggable={false}` / `-webkit-user-drag:none` / `setPointerCapture` on the lightbox image (`Gallery.tsx:359-378`, globals.css:715-718 has `touch-action:none` only). Native image-drag is the likely culprit |
| Pinch zoom | INCOMPLETE (not tested) | Code present (`Gallery.tsx:203-210`, clamp 1–3.5); not exercised with two-touch in this lane |
| Fullscreen button | INCOMPLETE (not tested) | Present with label "Plein écran"; headless fullscreen not verified |
| Visual | INCOMPLETE | Overlay is translucent — booking panel/page text shows through behind the photo; filmstrip sits at the very bottom edge. `b-desktop-1440-lightbox-open.png`, `b-desktop-1440-lightbox-zoom.png`, `b-mobile-390-lightbox.png` |

### 2.3 Editorial rail (home, "La collection en images")

- **VERIFIED:** 8 rail cards with room+unit captions; track `overflow-x:auto`, `scroll-snap-type: x mandatory`, scrollWidth 4624 / clientWidth 1176; Next button scrollLeft `0 → 580`, progress fill scaleX `0 → 0.168`; Prev returns `1160 → 580`; track is keyboard-focusable (`tabIndex=0`, `role=region`, aria-label) and ArrowRight on track scrolls `580 → 1160`.
- **INCOMPLETE:** ArrowRight while focus is on the Next *button* does nothing (only track handles arrows); Prev/Next are never `disabled` at the ends (Prev enabled at scrollLeft 0). `b-desktop-1440-editorial-rail.png`. (`components/EditorialRail.tsx:62,73`)

---

## 3. Mobile — nav, booking bar, touch (390×844 + 360×780)

### 3.1 Nav

| Feature | Status | Evidence |
|---|---|---|
| Burger | VERIFIED | 44×44px, `aria-label="Ouvrir le menu"`, `aria-expanded` false→true; header 80px → 68px when scrolled |
| Open animation | VERIFIED | Menu container itself has no animation (opacity 1 immediately); links animate `v3MenuIn 0.65s` staggered (delay 0.06s+, sampled opacity 0.876 / translateY 3.2px mid-flight → settled 1/0) |
| Menu content | VERIFIED | `role=dialog aria-modal=true`, 7 links × 68px tall (Accueil, Centrico 1·Idrissia, Centrico 2·Bendiban, Appartements, Surprises, Contact, Réservation), language switcher, WhatsApp + call footer |
| Menu footer reachability | **INCOMPLETE** | At 390×844 and 360×780 the WhatsApp/call footer buttons are below the fold (green sliver visible at bottom edge) — menu content taller than viewport. `b-mobile-390-nav-open.png`, `b-mobile-360-nav-open.png` |
| Focus handling | VERIFIED / minor gap | Open → focus on close button (48×48); Tab cycles inside menu; Escape closes and focus returns to burger. Closing via the × button loses focus to `body` (no return) |
| Horizontal overflow | VERIFIED | None at 390 or 360 on home and unit (`scrollWidth == innerWidth`) |

### 3.2 Sticky booking bar + inputs (unit page)

| Feature | Status | Evidence |
|---|---|---|
| Docked bar | VERIFIED | `.sticky-bar` fixed, bottom 0, height 69px, full width at top / scrolled 1600px / page bottom; content "dès 685 MAD / nuit · 9,1/10 Booking.com · 43 avis · tarif indicatif" + Réserver + WhatsApp icon. Hidden on desktop (`display:none` at 1440) |
| Bar CTAs | VERIFIED | Réserver 109×44px → `/reservation?unit=centrico-1&checkIn=2026-12-20&checkOut=2026-12-22&guests=2` (carries panel state); WhatsApp 55×44px → `wa.me/212660021117` with unit prefilled |
| Bar behaviour gaps | INCOMPLETE | Bar is always-on (even at page top and while the booking panel itself is on screen — duplicated CTA, see `b-mobile-390-unit-booking.png`); `body padding-bottom: 0` so footer/bottom content can sit hidden behind the 69px bar (`b-mobile-390-unit-bottom.png`); rating text truncates ("tarif i…") |
| WA float conflict | VERIFIED | Floating WhatsApp button suppressed on unit page (opacity 0, height 0) while sticky bar present |
| Date/guests inputs | **INCOMPLETE** | Targets good (date 169×56px, guests 292×52px, submit 52px, font 16px = no iOS zoom) **but the two date fields overlap each other** at 390px (2×169px + gap > ~292px panel inner width; Départ field covers Arrivée's calendar icon). `b-mobile-390-unit-booking.png` |
| No hover-dependence | VERIFIED | Card CTA "Découvrir →" opacity 1 on touch (vs 0 on desktop pre-hover); card width 351px at 390 |
| Touch targets | VERIFIED (1 exception) | In-viewport scan: only sub-44px target was the card title link (219×30px). Burger 44, close 48, gallery nav 46×46, thumbs 63px tall, menu links 68, sticky CTAs 44 tall |
| 360px | VERIFIED | Home + unit: no h-overflow, burger 44×44, nav opens; sticky bar present scrolled. `b-mobile-360-unit-scrolled.png` |

---

## 4. Booking form

### 4.1 Unit booking panel (`.booking-panel`, Centrico 1)

- **VERIFIED fields:** Arrivée/Départ date inputs (required, `min` = today / check-in, FR readback "dim. 20 déc. 2026 · 2 nuits"), Voyageurs select 1–5 (= capacity), defaults prefilled check-in +7d / +9d, 2 guests. Price header "dès 685 MAD / nuit · tarif indicatif, selon les dates · paiement à l'arrivée".
- **VERIFIED availability check:** submit → POST `/api/availability` only → result "Libre au calendrier pour 2 nuits — à confirmer par l'administration — total estimé 1 370 MAD (tarif indicatif, selon les dates)" + "Demander cet appartement" CTA. `b-desktop-1440-booking-availability-result.png`
- **VERIFIED validation:** checkout before check-in → `#u-out` `:invalid` (min constraint); cleared dates → both `:invalid`, native message, no POST. Note: native validation bubble language follows browser locale (English in this test browser) — the panel's own error string (`panelDateError`, `UnitBookingPanel.tsx:93`) only shows if JS validation runs.
- **VERIFIED WhatsApp href:** `https://wa.me/212660021117?text=…` decodes to "Bonjour CENTRICO HOSPITALITY, je souhaite réserver : • Appartement : Centrico 1 — Confort & Luxe au Centre • Arrivée : dim. 20 déc. 2026 • Départ : mer. 23 déc. 2026 • Voyageurs : 2 — Merci de me confirmer la disponibilité." and updates live when dates change. Number matches displayed "+212 6 60 02 11 17" and `tel:+212660021117`. Footer/generic WA links carry unit only (no dates) — correct for their context.
- Date inputs display MM/DD/YYYY (browser locale format) while readback below is FR — minor inconsistency, see §5.

### 4.2 Reservation form (`/reservation`)

- **VERIFIED fields:** Appartement select (11 units with building + capacity, preselected centrico-1), Arrivée/Départ (prefilled), Adultes 1–5, Enfants 0–3, Nom complet*, Téléphone (WhatsApp)*, E-mail (facultatif), Demandes particulières, Code promo, consent checkbox + marketing opt-in, submit "Envoyer ma demande"; summary card shows unit, dates, 2 nuits, "Libre au calendrier — à confirmer", total estimé 1 370 MAD. `b-desktop-1440-reservation-form.png`
- **VERIFIED validation (no submit):** empty submit blocked natively — `r-name`/`r-phone` `:invalid`, focus moved to `r-name`, **no POST to `/api/bookings`** (only `/api/availability` quote + `/api/events`). Consent checkbox has no `required` attribute (enforced in JS, `ReservationForm.tsx:171`).
- **INCOMPLETE:** Adultes (max 5) + Enfants (max 3) can exceed a 3-guest unit's capacity in the UI; rejection only happens at submit/server (`ReservationForm.tsx:212`). Not submitted in this lane, so server message unverified live.

---

## 5. Generic-template sections / visual sameness

1. **Arch-mask clipping (cards, desktop + mobile):** the large top border-radius crops card overlay text — building label reads "…CO 1 · IDRISSIA", rating pill's right edge ("44 avis") is cut by the arch. Looks like a template mask applied without safe-area padding. `b-desktop-1440-home-card-hover.png`, `b-mobile-390-home-card.png`
2. **"Selon les dates" × 8/11 cards** + identical "tarif confirmé par l'administration" pill + "DEMANDER" — the collection grid reads as placeholder pricing for most units; only 3 cards carry a real number.
3. **Featured = collection duplication:** the same 4 units (same cover photo, same price line) appear as chapters then again as cards on one page; chapter text is richer but the repetition is template-like.
4. **Formulaic captions everywhere:** rail/gallery captions are all "Pièce — Centrico N" generated strings; side-cell caption + "VOIR TOUTES LES PHOTOS" stack awkwardly.
5. **Lightbox translucency:** page content (booking panel, headings) ghosts through the overlay instead of a clean dark stage.
6. **Mobile menu overflow:** brand block + 7×68px links + language pill push the WhatsApp/call footer off-screen at common phone heights — the two conversion buttons are the part that gets cut.
7. **Sticky bar duplication:** bar + panel + WA float logic is sound, but bar staying visible over the panel itself (and at page top) is template behaviour, not contextual.
8. **Date format mismatch:** MM/DD/YYYY inside inputs vs French readback directly underneath.

## 6. Precise files needing improvement (priority order)

1. `components/Gallery.tsx` (lightbox stage ~359-378) + `app/globals.css:715-718` — fix pan: `draggable={false}` / `-webkit-user-drag:none` on lightbox image and/or `setPointerCapture` in `onPointerDown`; add mosaic swipe (pointer handlers on `.mosaic-main`) for touch.
2. `app/globals.css:1812 vs 1865` — card hover lift dead: scope reveal rule so `.v3-card:hover` translateY wins (or drop the lift rule/comment).
3. `app/globals.css:2157-2159 vs 2216` — tilt transition dead: merge `transition: transform .16s ease-out, box-shadow .6s …` into the `.v3-card-media` rule or raise tilt selector specificity.
4. `components/UnitBookingPanel.tsx` + panel CSS in `app/globals.css` — mobile date fields overlap (169px×2 in ~292px): allow shrink (`min-width:0`, smaller padding/font) or stack at ≤400px.
5. `components/Collection.tsx:397-445` + card CSS (`globals.css:1071-1098`) — arch safe-area: inset building label/rating pill from the radius; add street address line; decide price display for the 8 "Selon les dates" units.
6. `components/Chrome.tsx:344-390` + menu CSS — mobile menu footer below fold (reduce link height/brand block or make menu scrollable); return focus to burger on ×-close too.
7. `components/UnitBookingPanel.tsx:212-226` (sticky bar) — hide bar while booking panel is in view (IO), add bottom safe padding to page/footer.
8. `components/views/HomeView.tsx:431-457` + `components/Sections.tsx:59` (UnitChapter) — featured photo blank on arrival (eager-load first chapter image / reveal earlier); consider de-duplicating featured vs collection.
9. `components/EditorialRail.tsx:62-73` — disable prev/next at ends; optional arrow-key support on buttons.
10. `components/ReservationForm.tsx:258-310` — cap Adultes+Enfants to selected unit capacity in UI; `required` on consent checkbox for native semantics.

## 7. Screenshot index (`docs/live-audit-2026-12-13-screenshots/`)

Desktop 1440: `b-desktop-1440-home-card-hover.png`, `b-desktop-1440-card-tilt-corner.png`, `b-desktop-1440-collection-filter.png`, `b-desktop-1440-featured.png`, `b-desktop-1440-featured-hover.png`, `b-desktop-1440-editorial-rail.png`, `b-desktop-1440-unit-gallery.png`, `b-desktop-1440-lightbox-open.png`, `b-desktop-1440-lightbox-zoom.png`, `b-desktop-1440-unit-booking.png`, `b-desktop-1440-booking-validation.png`, `b-desktop-1440-booking-availability-result.png`, `b-desktop-1440-reservation-form.png`, `b-desktop-1440-reservation-validation.png`
Mobile 390: `b-mobile-390-home-top.png`, `b-mobile-390-nav-open.png`, `b-mobile-390-home-card.png`, `b-mobile-390-unit-top.png`, `b-mobile-390-unit-scrolled-sticky.png`, `b-mobile-390-unit-booking.png`, `b-mobile-390-unit-bottom.png`, `b-mobile-390-lightbox.png`, `b-mobile-390-after-sticky-tap.png`
Mobile 360: `b-mobile-360-nav-open.png`, `b-mobile-360-unit-scrolled.png`

*No console/page errors were captured during the desktop+mobile runs. Load times (domcontentloaded + settle): home ~7.4s, unit ~3.4-4.0s in this environment (proxy + parallel lanes; indicative only).*
