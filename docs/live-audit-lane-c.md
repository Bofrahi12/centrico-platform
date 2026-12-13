# CENTRICO — Live Audit Lane C: responsiveness, performance, benchmark

**Date:** 2026-12-13 (00:23–00:35 UTC) · **Target:** https://centrico-platform.onrender.com (live, read-only; no code changed, nothing deployed)
**Method:** Playwright (playwright-core from `~/workspace/n8n/node_modules`, Chromium 1243 headless) via local proxy-bridge `127.0.0.1:18080`; widths 360/390/430/768/1024/1440 × home FR `/`, AR `/ar`, EN `/en`, ES `/es` + unit `/appartements/centrico-1` (30 loads). Overflow = `max(doc,body).scrollWidth − innerWidth` after load + scroll-through; broken images = `complete && naturalWidth===0`; LCP/CLS via PerformanceObserver (buffered). curl for TTFB/asset weights. Screenshots in `docs/live-audit-2026-12-13-screenshots/` (prefix `c-`), all viewed.

**Rig caveats (apply to every timing below):** shared 1.5-CPU VM, load average peaked ~7.5 with other audit lanes' Chromiums running (24–32 chrome processes), egress proxy + TLS MITM in path, SwiftShader software rendering. Chromium renderer crashed repeatedly under contention (FR home 768/1024/1440 and EN 1024 first pass; re-probed individually — see §1 notes). Timings are **lab-on-a-contended-rig, not field CWV and not Lighthouse** (Lighthouse is not installed on this VM; fallback method used per brief). Relative findings (overflow, weights, formats, CLS) are trustworthy; absolute LCP/TTFB are upper bounds.

---

## 1. Responsive sweep

### 1.1 Horizontal overflow (px beyond viewport)

| Page | 360 | 390 | 430 | 768 | 1024 | 1440 |
|---|---|---|---|---|---|---|
| FR home | 0 | 0¹ | **2** | 0² | 0³ | 0⁴ |
| AR home | 0 | 0 | **2** | 0 | 0 | 0 |
| EN home | 0 | 0 | **2** | 0 | 0³ | 0 |
| ES home | 0 | 0 | **2** | 0 | 0 | 0⁵ |
| FR unit centrico-1 | **64** | **34** | 0 | 0 | 0 | 0 |

¹ FR 390 first pass hit `ERR_INSUFFICIENT_RESOURCES` (rig memory) — images verified live by curl (200). ² FR 768 body scrollWidth 782 at measure time = `.reveal-left` mid-transition (translateX −36px), transient. ³ See header-clip finding below — scrollWidth reads 0 only because `html,body{overflow-x:hidden}` (globals.css:15) masks it. ⁴ FR 1440 crashed in sweep; visually verified + ES/EN/AR 1440 all 0. ⁵ ES 1440 re-probed: 0 culprits.

**Findings, worst first:**

1. **Unit page mobile overflow — real, user-visible.** `body.scrollWidth` is pinned at **424px** at both 360 and 390. Culprits (measured rects): `.gallery.v3-gallery` is **406px wide** (left 18 → right 424) regardless of viewport — a fixed/min width in the room-tour gallery; and the header burger `.burger.v3-burger` sits at left 348 → **right 392**, i.e. 2px off-screen at 390 and **32px off-screen at 360** (burger half-clipped on small Androids). `overflow-x:hidden` prevents sideways scrolling, so the symptom is clipped content, not a scrollbar. Files: `components/Gallery.tsx`, `components/views/ApartmentView.tsx`, `components/Chrome.tsx`, gallery/header rules in `app/globals.css`.
2. **Header overflows at 1024 (tablet / small laptop).** The Réserver pill ends at **x=1052 in a 1024 viewport** (FR, +28px clipped); EN "Book" ends at 1028 (+4px). Logo + 6 nav items + 4-language pill + "RÉSERVATION" text link + "RÉSERVER" pill simply don't fit ≤~1100px. The duplicate Réservation/Réserver (BOOKING/BOOK in EN) is the first thing to cut. Files: `components/Chrome.tsx`, header rules in `app/globals.css`.
3. **Home +2px at 430, all four languages.** `.intro-collage` / `.v3-image-reveal-inner` measure 433px wide, left −2 (reveal scale/translate residue). Cosmetic, masked by overflow-x:hidden, but it means the collage bleeds 2px at exactly the large-phone width. Files: `components/views/HomeView.tsx` (intro section), `app/globals.css`.
4. **Collection-card rating badge truncates at 390.** The arch-top card image clips the badge pill: "9,5/10 Booking.com · 44…" cut at the right edge, and the "CENTRICO 1 · IDRISSIA" label loses its left edge to the arch curve ("RICO 1 · IDRISSIA"). Seen on every card in `c-fr-home-390-full.png` (slices 6/9). Files: `components/Collection.tsx`, card rules in `app/globals.css`.
5. **Anchor-jump blank sections (reveal risk).** `.reveal{opacity:0}` until IntersectionObserver fires (threshold 0.02, rootMargin bottom 12%); the safety fallback only checks viewport position 2.6s after mount (`components/Reveal.tsx`). Measured: instant jump to `#etablissements` at 390 → 2 of 3 in-view reveals still not `.in` after 1.8s; screenshot `c-fr-home-390-etablissements.png` shows heading + intro over a blank beige void where the property cards are. Smooth-scroll anchor navigation usually drags elements through the viewport so IO fires, but fast jumps / find-in-page / restored scroll can land on invisible content. This also made the full-page capture (`c-fr-home-390-full.png`) show ~1,400px blank bands — capture artifact in that case, real risk in the anchor case.
6. **Mobile hero image is visibly blurred — root cause measured.** At 390×844 the hero slideshow loads the **480w variant (natural 389×259)** because `sizes="100vw"`, then `object-fit:cover` on a portrait viewport scales it to ~1266px wide ≈ **3.3× upscale**, plus Ken Burns transform scale 1.12–1.17 on top. Desktop is fine (1600w at 1440). Fix direction: portrait-aware `sizes` (e.g. `(max-aspect-ratio:1/1) 180vw, 100vw`) or a portrait crop variant. Files: `components/LuxImage.tsx`, hero in `components/views/HomeView.tsx`, `.hero-media` in `app/globals.css`. Evidence: `c-fr-home-390-top.png`, `c-ar-home-390-top.png` (same blur), settled shot `c-fr-home-390-top-settled.png`.
7. **AR hero H1 loses the serif.** "THE ART OF STAYING" renders in IBM Plex Sans Arabic (60.45px @390) instead of Cormorant Garamond (55.8px FR @360) — the Latin wordmark headline changes character in AR. RTL layout itself is correct (mirrored header, right-aligned ratings, `dir=rtl`, `lang=ar-MA`). Files: `app/layout.tsx` (font wiring), `app/globals.css` `html[lang^="ar"]` rules.
8. **No broken images anywhere** (all `broken` counts in raw runs were rig `ERR_INSUFFICIENT_RESOURCES`, spot-verified 200 via curl). No console errors on clean runs. No clipped headings/buttons except the card badge (#4); AR button `scrollWidth>clientWidth` readings are shine/magnetic pseudo-element artifacts — visually fine in `c-ar-home-390-top.png`.
9. **Page length:** home scrollHeight ≈ **29–30k px mobile / ~21k desktop**; unit ≈ 12.4k mobile / 9.5k desktop. Thirteen numbered home sections (01–12 + manifeste + CTA). This is the single biggest structural difference vs the references (§3).

### 1.2 Screenshots taken & viewed

`c-{fr,ar,en,es}-home-{1440,390}-top.png`, `c-fr-unit-centrico-1-{1440,390}-top.png`, `c-fr-home-390-full.png` (390×29,682), `c-fr-home-390-top-settled.png`, `c-fr-home-390-etablissements.png`, `c-ref-aman-1440-top.png`. (Four Seasons / Six Senses returned 403 and Mr & Mrs Smith a Cloudflare challenge from this rig; those bot-wall shots were deleted, not kept as evidence.)

---

## 2. Performance (fallback method — no Lighthouse on this VM)

### 2.1 Network timings (curl, through egress proxy; Render + Cloudflare in front)

| Request | TTFB | Total | Wire size |
|---|---|---|---|
| FR home HTML ×3 | 0.82 / 1.00 / 1.48 s | 0.92–1.72 s | 43.6 KB brotli (196.4 KB raw) |
| Unit centrico-1 HTML ×2 | 0.88 / 1.10 s | 0.88–1.11 s | 26.0 KB brotli (102.8 KB raw) |
| AR / EN / ES home HTML | 1.54 / 1.07 / 0.89 s | — | 211 / 193 / 197 KB raw |

HTML is `Cache-Control: private, no-cache, no-store`, `cf-cache-status: DYNAMIC` — every visit pays full SSR TTFB (~0.8–1.5s from here; a Moroccan phone on 4G to Render's region will differ, but sub-second TTFB is not happening with no-store HTML). This TTFB floor, not asset weight, is the LCP ceiling.

### 2.2 Asset weights (live, compressed wire sizes)

| Asset class | Home | Notes |
|---|---|---|
| JS (9 chunks, modern browsers) | **≈158 KB** transfer (195 KB incl. `nomodule` polyfills 39.6 KB, skipped by modern browsers) | Largest: 54.4 + 46.7 + 31.7 KB chunks |
| CSS (2 files) | **≈26.7 KB** | globals.css is 2,235 lines / append-only strata |
| Fonts | **102 KB** (3 woff2) FR/EN/ES mobile; **211 KB** (8 files) AR desktop | Cormorant Garamond + Manrope + IBM Plex Sans Arabic (`app/layout.tsx`) |
| Images | 100% WebP, pre-generated 480/828/1280/1600 variants, srcset everywhere | Hero 1600w = 76.5 KB (good); some 1600w slides 110–223 KB |
| Total transfer (load + scroll-through) | EN home 390: **644 KB** · unit 390: **566 KB** · AR home 1440: **1.57 MB** | Images dominate desktop (1.17 MB / 19 files) |

### 2.3 Loading behaviour

- **Lazy loading:** 35/36 home images `loading=lazy`, 1 eager + `fetchpriority=high` + preload link for the hero (correct). Unit: 21/23 lazy. Map is click-to-load facade (no iframe until asked) — good.
- **No width/height attributes on any image** (36/36 home, 23/23 unit). CLS is nevertheless measured tiny (max **0.0078** across 24 loads, median ~0.0005) because parents carry aspect-ratio/fixed frames (`.lux-img` fills positioned parent). Risk is latent: any new image slot without a framed parent shifts. File: `components/LuxImage.tsx`.
- **LCP element is hero text** (`.hero-sub` / eyebrow / `.v3-word-in`), not the hero image — the slideshow images sit under overlay/animation and don't win LCP. Rig LCP: min 2.04s, median 3.37s, max 5.89s (24 loads) — inflated by contention + proxy; treat as "TTFB-bound, image not the bottleneck" rather than a score.
- **CLS risk elements:** none observed shifting >0.01. Fonts are self-hosted woff2 with fallback metrics (next/font), hero is fixed-height, sticky bars are fixed. Reveal animations are transform/opacity/clip-path only.
- **Caching:** `/media/*` `max-age=604800, stale-while-revalidate=2592000` (7d + 30d SWR) — sensible for stable filenames. HTML no-store (above) is the weak point; static `_next` chunks are hashed.
- **No video on home/unit** (0 `<video>` tags) — hero is a 5-slide photo slideshow with Ken Burns + parallax. Cheaper than Aman-style video hero; also less cinematic (§3).

**Performance verdict:** asset discipline is genuinely good (WebP variants, lazy, preload hero, map facade, nomodule polyfills). The costs are (a) SSR TTFB with uncacheable HTML, (b) 158 KB JS + 102–211 KB fonts for a brochure+booking site, (c) desktop image weight from 1600w slideshow slides, (d) blurred mobile hero from wrong `sizes` (§1.1#6).

---

## 3. Benchmark vs premium references

**Evidence basis, honestly:** Aman homepage loaded directly in this rig (`c-ref-aman-1440-top.png`: ivory field, hamburger+Menu+search left, ĀMAN wordmark centred, single square black "Reserve" right; hero media had not painted within 6s on this rig, so hero claims for Aman come from secondary sources). Four Seasons homepage text fetched live 2026-12-13 via browser.open (featured-property cards: name + one evocative line + "View property", no prices on cards). Six Senses and Mr & Mrs Smith blocked this rig (403 / Cloudflare); their rows use dated secondary sources found via browser.search (design-system measurements dated 2026-08-03 for Four Seasons, 2026-12-01 for Mr & Mrs Smith; Colorlib/StartDesigns/Mediaboom roundups). Nothing below is asserted from memory alone.

| Dimension | CENTRICO (measured) | Aman | Four Seasons | Six Senses | Mr & Mrs Smith |
|---|---|---|---|---|---|
| Hero | Full-bleed real interior slideshow (5 slides), arch outline, eyebrow + wordmark rule + giant serif H1 + italic sub + paragraph + 2 CTAs + 4 ratings + date note + slide caption + vertical side text + scroll cue | Cinematic video, **no headline text, no CTA** (Colorlib); floating header, sticky bottom booking bar | Full-bleed photo, minimal centred copy, one action; hero 80px→40px, min-height 760 (measured design tokens) | Nature photography, story-led, calm (roundups; agency case study) | Editorial hero, search-led "find and book" (measured sections) |
| Typography | Cormorant Garamond 500 display (55.8px @360) + Manrope body + Plex Arabic; gold italic accents | Lyon Display serif body (measured in rig); whisper-light wordmark | Saol Display 300 @60–80px uppercase; Helvetica 10–12px tracked labels; Garamond body; **zero border-radius** | Soft, nature-led (secondary) | Signifier 300 @66px headings, Circular body, **pill buttons** (measured 2026-12-01) |
| Chrome / header | Logo + 6 nav + 4-lang pill + Réservation + Réserver (clips at 1024) | Menu + search + centred wordmark + Reserve — 4 elements total (seen) | Sticky nav, booking always visible (roundups) | "Check availability" + login + destinations (search snippet of live site) | Member benefits + search (measured sections) |
| Booking bar | Real availability card under hero (dates/guests/property + Vérifier) + trust strip + sticky mobile bar (Vérifier + WhatsApp) | Sticky bottom booking bar, integrated quietly | Destination/date/guest fields, 52px, square, labelled (tokens) | Availability check on site, simplified path (2019 relaunch notes) | Search-first; prices displayed, benefits upfront |
| Cards | Arch-top photo, rating badge (truncates @390), editorial name, specs line, price or "Selon les dates", Demander pill | Destination photography dominates, minimal interface (Mediaboom) | Name + 1 line + View property, **no price, no specs, no rating badge** (live fetch) | Experience/story cards | Curated hotel cards, editorial reviews |
| Motion | Ken Burns, parallax, magnetic buttons, tilt, marquee, numbered reveals, counters — a lot | Slow cinematic video; stillness as brand | Subtle; reduced-motion = immediate swaps (tokens) | Story-inspired varied layouts per section (agency) | Restrained, content-first (designer case study) |
| Page length | ~21k px desktop home, 13 sections | ~13.7k px (measured scrollHeight) | Long but card-rail driven | Modular story sections | Search/collection driven |
| Palette | Ivory/charcoal/gold, pill buttons, arch motif | Warm neutrals, sand | Pure black/white, **no accent colour**, square everything | Natural/soft, purple mark historically | Black/white + deep red #740316 |

### Honest gaps (where CENTRICO is behind, and where it isn't)

**Behind:**
1. **Restraint.** Every reference hero carries 1–3 elements; CENTRICO's carries ~10 (two eyebrows, wordmark, H1, sub, paragraph, 2 CTAs, 4 ratings, date, caption, side text, scroll cue) and the ratings row wraps awkwardly at 1440 (4th rating + date drop to a second line). The references sell stillness; CENTRICO explains itself. This is the #1 premium gap.
2. **Header discipline.** Aman: 4 elements. CENTRICO: 13, duplicating Réservation/Réserver, and it physically clips at 1024.
3. **Photography treatment.** References let one sharp image carry the screen. CENTRICO's mobile hero is a 3.3× upscale blur, and desktop slides include a TV showing an Arabic UI and neighbouring buildings — real, but not art-directed. (Real-photo honesty is a stated CENTRICO rule; the gap is crop/variant choice, not authenticity.)
4. **Card noise.** Four Seasons cards: name + one line. CENTRICO cards stack badge + label + name + tagline + specs + "à confirmer" caveats + price note box + button. Some of that is honest-data necessity (unconfirmed specs/prices), but visually it reads marketplace, not maison.
5. **Motion quantity.** Marquee + magnetic + tilt + parallax + counters + Ken Burns + reveals is template-showcase energy; references use one slow gesture. The marquee in particular (✦-separated scrolling slogans, twice per page) is the most "generated-template" tell on the site.
6. **Length.** 13 numbered sections / 30k px mobile asks more scrolling than any reference home; several sections repeat the same proof (ratings appear in hero, stats, ratings grid; addresses three times in localisation).

**At or ahead:**
- Real availability booking card + sticky mobile bar + WhatsApp path is more conversion-complete than Aman's reserve-only chrome and matches the sticky-bar pattern references use.
- Multilingual depth (FR/AR-RTL/EN/ES) exceeds what most single-property references attempt; RTL is correctly mirrored.
- Sourced ratings with review counts and check date ("notes relevées le 11/12/2026") is more honest than reference-style award badges.
- Performance hygiene (WebP variants, lazy, facade map) is better than typical luxury-site weight; Aman hero media didn't even paint in 6s on this rig.

---

## 4. Generic-template sections on CENTRICO home

Named from the live page + `components/views/HomeView.tsx` section inventory (01–12 + manifeste + CTA). "Generic" = could be pasted onto any aparthotel site unchanged.

| Section | Why it reads generic | Evidence |
|---|---|---|
| Marquee (×2, hero + unit) | ✦ scrolling slogan ticker is the signature of AI/template landing pages; repeats brand name the header already shows | `c-fr-home-390-full.png` slice 1; `components/Marquee.tsx` |
| 01 La maison — stats row (2 / 11 / 9,1/10 counters) | Animated counter stats are template furniture; "11" renders as "I I" in Cormorant and looks like a typo | full-page slice 1 |
| 05 Surprises romantiques | Romance-package section with stock-style framing; every aparthotel template has one (content may be real — presentation is the tell) | HomeView `#surprises` |
| 06 Galerie "La maison, en vraie lumière" | Photo-grid gallery section duplicating unit galleries; heading formula (eyebrow + serif + gold italic) repeats 13× | HomeView `#galerie` |
| 07 Pourquoi réserver en direct ? | Direct-booking benefits grid — OTA-era boilerplate, same 3–4 points everywhere | HomeView `#direct`, `Sections.tsx` DirectBooking |
| 08 Services & informations pratiques | Icon-in-circle amenity list (Cuisine équipée / Climatisation / Terrasse…) — pure template component | full-page slice 12 |
| 09 Expériences (dark section) | Dark "experiences" band with destination clichés; the one dark section every luxury template includes | HomeView `#experiences` |
| 10 Localisation map cards | Beige click-to-load map placeholder + address repeated 3×; functional, visually dead | full-page slice 15 |
| 12 FAQ + final CTA band | Accordion FAQ and "Votre séjour commence ici" CTA closer — standard template ending, fine for SEO, zero brand voice | HomeView `#faq`, `.cta-section` |
| Numbered eyebrows 01–12 | The numbered-eyebrow system itself: elegant once, mechanical by section 9; references don't enumerate | all slices |

**Not generic (keep):** hero concept ("THE ART OF STAYING" + arch), manifeste/silence section, featured apartments with editorial names ("La terrasse du cinquième étage, signature d'Idrissia"), sourced ratings, guide local content, booking card + trust strip.

---

## 5. Files needing improvement (precise, in priority order)

| # | File(s) | Fix |
|---|---|---|
| 1 | `components/Gallery.tsx`, `components/views/ApartmentView.tsx`, `app/globals.css` (gallery rules) | Unit gallery fixed 406px width → fluid `width:100%` within wrap; verify 360/390 |
| 2 | `components/Chrome.tsx`, `app/globals.css` (header) | Header fits ≤1024: drop duplicate Réservation link, collapse nav earlier; burger must end ≤ viewport at 360 |
| 3 | `components/LuxImage.tsx` + hero usage in `components/views/HomeView.tsx` | Portrait-aware `sizes` for full-bleed cover images (mobile hero blur); add width/height or aspect-ratio attrs to remove latent CLS risk |
| 4 | `components/Reveal.tsx`, `app/globals.css` `.reveal` | Reveal safety: also reveal on scroll-rest/anchor landing (e.g. check on scrollend + interval), lower threshold for tall image cards |
| 5 | `components/Collection.tsx`, `app/globals.css` (card badge) | Rating badge + property label must not clip under arch radius at ≤430 |
| 6 | `components/views/HomeView.tsx` | Hero element diet (ratings row wrap at 1440; drop one eyebrow/wordmark), intro-collage 433px at 430, consider cutting/merging generic sections (§4) |
| 7 | `app/layout.tsx`, `app/globals.css` AR rules | AR Latin display text (H1) should keep Cormorant; font subset weight (AR 211 KB) |
| 8 | `components/Marquee.tsx` | Reconsider marquee entirely (benchmark §3) — or once per page max |
| 9 | `app/globals.css` (2,235 lines, append-only strata) | Consolidate; 26.7 KB CSS with layered overrides is how 1024/430 edge cases hide |
| 10 | Server/cache config (Render + Next headers in `next.config.mjs`) | HTML no-store → TTFB floor; evaluate ISR/`s-maxage` for home/unit shells if booking data allows |

*Raw data: `/tmp/centrico-sweep.json` (30 records), `/tmp/centrico-probe-c.json` (culprits/hero/refs) on this VM — ephemeral; screenshots persisted in `docs/live-audit-2026-12-13-screenshots/c-*.png`.*
