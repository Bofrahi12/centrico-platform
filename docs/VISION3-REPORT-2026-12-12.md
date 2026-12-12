# CENTRICO HOSPITALITY — VISION 3.0 REPORT (2026-12-12)

**Tagline:** CENTRICO HOSPITALITY — THE ART OF STAYING
**Live:** https://centrico-platform.onrender.com · **Repo:** private `Bofrahi12/centrico-platform` (main)
**Backup:** `~/workspace/backups/centrico-pre-vision3-2026-12-12.tar.gz` (36 MB, before any edit)

## 1. Audit
Two read-only audits first: `docs/VISION3-AUDIT-2026-12-12.md` (447 lines, design/code/bundle) and `docs/VISION3-FUNCTIONAL-AUDIT-2026-12-12.md` (routes/API/data). Admin/DB contents not inspected (owner account claimed by user; code-only review). Top gaps: hero photo reused ×3, 12 equal-weight home sections, buildings differing in copy not experience, unit template sameness with accent unspent, collection = 4 chapters + 7 weak index rows with no filters, motion second-class on mobile, zero depth system, native booking controls, hard-coded rating snapshots, no reservation nav link, disputed C12 bedrooms asserted in index rows (B1), booking consent errors hardcoded FR.

## 2. Design system
Ultra Luxury / Architectural Minimalism / Cinematic Storytelling on the existing ivory–charcoal–bronze–champagne palette, Cormorant + Manrope + IBM Plex Sans Arabic, signature arch identity, THE ART OF STAYING art line (hero, mobile menu, footer). No template, no new heavy library: motion is CSS + IntersectionObserver + view transitions (GSAP/Three.js deliberately not added — nothing earned the weight; no fake 3D/360°/floor plans, depth via layered photography + parallax + arch frames).

## 3. Pages developed
- **Home FR/AR/EN:** word-mask animated hero typography, layered arch/glow depth over real photo, silence/manifesto beat (real C14 terrace, parallax), section numbering 01–10, collection rebuild (below), all prior sections preserved.
- **Collection:** all 11 units as large arch-top editorial cards, asymmetric 12-col grid, hover reveal CTA; filters building/guests/bedrooms/building-level amenities; sorting recommended/capacity/indicative-price (only C1/C2/C4 ranked, banner states the other 8 are «selon les dates» and unranked); live count, empty state, reset; disputed specs «à confirmer».
- **Buildings:** Idrissia monumental/sharp vs Bendiban arch/pied-à-terre; de-duplicated heroes (C4 interior / C17 sunset balcony) with sourced captions; accent spent; per-building sourced proof rows; editorial featured order (Idrissia all 4 chapters; Bendiban C17+C5 chapters + ordered index); orphan-free galleries (count-4/count-7 grids); other-address rich card.
- **11 unit pages:** accent visible everywhere, room-chapter story from documented photo classification (real photo + caption per room, missing room = no chapter), character variants (terrace/patio/family/pied), de-duplicated hero/specs/price/ratings, honest WhatsApp-with-dates CTA for the 8 price-on-request units, C2 honest-absence card, disputed specs marked.
- **Gallery:** directional fade/scale transitions, neighbour preload, wrap-around mosaic, zoom/pan/swipe/focus-trap/room-tour preserved.
- **Navigation:** active-section indicator, scroll-progress hairline, desktop reservation link, magnetic Réserver CTA, animated staggered mobile menu, footer art line + building cards.
- **Contact/Surprises:** cinematic hero band (real photo), occasion chips preselecting the form via query params, date min=today + past-date validation, WhatsApp CTAs; no invented packages/prices.
- **Motion:** text-mask / image-reveal / depth reveal variants, gentle touch parallax (0.45×), magnetic buttons (fine-pointer only), view transitions; reduced-motion and no-JS safe, no scroll hijacking.

## 4. Files changed
New: `components/Collection.tsx`, `components/Magnetic.tsx`, audit docs ×2, this report. Changed: `components/views/HomeView.tsx`, `PropertyView.tsx`, `ApartmentView.tsx`, `ContactView.tsx`, `components/Chrome.tsx`, `Reveal.tsx`, `Gallery.tsx`, `ContactForm.tsx`, `Sections.tsx` (B1), `app/globals.css` (append-only VISION3 + CONSOLIDATION + QA-fix strata, 950→~1,730 lines), `app/api/bookings/route.ts` (error localization only).

## 5. Motion effects added
Hero word-mask reveal, Ken Burns + parallax (existing, kept), text/image/depth reveals, collection card stagger + hover, gallery/lightbox directional transitions, mobile-menu stagger, nav indicator, scroll progress, magnetic CTA, view transitions. All reduced-motion safe.

## 6. Functions preserved
Booking engine (admin approval, pay on arrival, WhatsApp, availability, consent recording, overlap/duplicate guards), admin/iCal/notifications, FR/AR/EN + RTL, all URLs/anchors, sourced ratings, data honesty (Idrissia 1,2,3,4 / Bendiban 5,9,12,14,15,16,17; only C1 685/C2 629/C4 679 indicative), staging noindex, canonicals to centrico.ma.

## 7. Bugs fixed
B1 disputed C12/C14 specs asserted in index rows; booking consent/form/429 errors hardcoded FR → localized FR/AR/EN; hero word-spacing collapse (screenshot-caught); header overflow at 1440/390 (CONTACT/lang overlap, phone clipping, burger pushed out); contact hero contrast; mobile search date-input overlap guard; gallery duplicate preload key; hero photo triple-reuse on building pages.

## 8. Mobile test results
Headless Chrome screenshots actually viewed: home 1440 + 390, AR 390 RTL, Bendiban 1440, Centrico 5 390, contact 390 — before/after QA fixes; no horizontal overflow, burger visible, sticky booking bar intact. Suites: `npm test` 19/19, `test:phase2` 63/63, tsc clean, build clean. User phone verdict still pending (final word).

## 9. Performance results
First Load JS: home 148 kB (baseline ~141.5, +6.5 from Collection/motion islands), shared 103 kB unchanged, unit 145, property 143, contact 143, reservation 135. CSS 110.6 kB raw / 20.1 kB gz. No GSAP/Three.js added. AVIF/WebP responsive images, lazy loading preserved. Lighthouse not run (no binary; local proxy distortion) — bundle/TTFB evidence only.

## 10. Published URL
https://centrico-platform.onrender.com (deploy from private repo main; live verification in coordinator report).

## Remaining / management blockers
Prices/taxes official list, Booking↔Airbnb physical-unit map + iCal, legal/CNDP texts approval, surprises packages approval, C5 bathroom photo, Google rating source/date, domain centrico.ma last, **free Postgres expires 2027-01-10 — decision by 2026-12-31**, nothing collected yet.
