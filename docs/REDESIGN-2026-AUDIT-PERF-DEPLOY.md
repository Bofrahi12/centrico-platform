# CENTRICO 2026 Redesign — Audit Lane C: Performance / Engineering + Deployment

Read-only audit, 2026-12-12. No code edited, nothing deployed. Build figures are
from the existing `.next/` output (built 2026-12-12 20:41, Next 15.5.29,
React 19.3.1, Node ≥22). No Lighthouse claim is made from this VM
(proxy-distorted; measure on the real domain / user's phone).

## 1. Image pipeline — keep, do not replace with next/image

- `next.config.mjs`: `images: { unoptimized: true }`. Runtime AVIF/WebP
  transcoding collapsed the Render free instance (8–20 s CPU per cold image,
  502s, audit 2026-12-12). **A redesign must not re-enable the optimizer**
  unless hosting leaves the free tier.
- Pre-generated variants: `scripts/gen-webp.mjs` (sharp, quality 72, effort 5,
  `.rotate()`, widths 480/828/1280/1600, idempotent by mtime) writes
  `public/media/**/<name>-<w>.webp` next to each source JPEG.
  Current state: **106 JPEG sources, 424 WebP variants (106 × 4, complete),
  `public/media` = 53 MB**, plus one video `surprises.mp4` (5.0 MB).
- `components/LuxImage.tsx` is the contract: for `/media/*.jpg|png` it emits a
  plain `<img>` with `src=<name>-828.webp`, full `srcSet`, caller-supplied
  `sizes` (required prop), `loading=lazy` unless `priority`
  (`eager` + `fetchPriority=high`), `decoding=async`. Non-`/media/` URLs
  (admin uploads via `/api/photos/…`) fall back to plain `<img>`, no variants.
- **Parent contract (CLS-critical):** LuxImage has **no width/height
  attributes**. `.lux-img` only gets `position:absolute; inset:0; 100%×100%`
  inside an enumerated list of parents in `globals.css` (`.img-frame`,
  `.chapter-media`, `.prop-card>`, `.mosaic-*`, `.hg-cell`,
  `.lazy-video-poster`, `.sum-img`, `.index-row .thumb`, `.gallery .thumbs`,
  `.lb-filmstrip`, `.parallax`, `.collage-*`, …). Any new redesign container
  must either be added to that list or define its own aspect-ratio box, or
  images render at natural size and CLS explodes.
- Priority discipline today: hero slide 1 (`Motion.tsx`), apartment/property/
  contact/landing hero, gallery active + lightbox. Keep exactly one
  `priority` image per page (the LCP).
- Known waste / fragility:
  - When the source is narrower than a variant width, gen-webp clamps, so
    `-1280.webp` and `-1600.webp` are often byte-identical duplicates
    (e.g. DGWd4mpsM5U-s1: both 136 KB). Harmless for browsers, inflates the
    53 MB repo/deploy payload. Optional cleanup: skip widths ≥ source width
    and make LuxImage aware — only as a paired change.
  - `AvailabilitySearch.tsx:176` hardcodes `/media/units/<slug>-1-480.webp`
    as the result thumbnail, ignoring the API's `photo` cover field. Breaks
    silently if a unit's first photo isn't `<slug>-1.jpg`. Redesign should
    use `r.unit.photo` through LuxImage instead.
  - Admin-uploaded photos (`/api/photos/[id]`) get no WebP variants and no
    resizing — a redesign that surfaces more uploaded photos inherits
    full-size JPEGs.
  - OG image is a raw JPEG (`/media/units/centrico-16-1.jpg` in
    `app/layout.tsx` + `lib/seo.ts`) — fine for scrapers, keep.
  - Cache: `/media/*` gets `public, max-age=604800, stale-while-revalidate=
    2592000` (7 days; the comment in next.config says "1 day" — stale
    comment). Filenames are stable/not hashed, so **replacing a photo in
    place can serve stale for up to 7 days + SWR window**; rename the file
    (and regenerate variants) when a photo changes.
  - `sharp` is **not in package.json** — it resolves only as Next's
    transitive dependency (0.35.6 in the lockfile). gen-webp is a local-only
    step; if Next ever drops sharp, variant generation breaks. Pin it as a
    devDependency before relying on it in any CI.
- Video: `LazyVideo.tsx` click-to-play facade — the 5 MB MP4 is never
  requested until the guest clicks; poster via LuxImage; aspect-ratio
  16/8 (4/5 mobile) reserved. `MapFacade.tsx` same pattern for Google Maps
  (no third-party iframe/cookies until click). Preserve both facades.

## 2. JS bundle (existing build output)

Per-route client JS (app-build-manifest, gzip = sum of per-file gzip):

| Route | JS raw | JS gzip | Files |
|---|---|---|---|
| `/` (and `/ar`) | 516 KB | ~150 KB | 9 |
| `/appartements/[slug]` | 507 KB | ~146 KB | 8 |
| `/contact` | 499 KB | ~144 KB | 8 |
| `/reservation` | 474 KB | ~135 KB | 7 |
| `/admin` | 364 KB | ~107 KB | 6 |
| root layout alone | 346 KB | ~101 KB | 7 (+143 KB CSS) |

- Shared floor is React/Next runtime: chunks `4bd1b696` (173 KB) +
  `1255-b84741` (174 KB) + webpack/main-app. Nothing to win there without
  dropping React.
- App code above the floor: home adds `1468` (118 KB raw — the big shared
  app chunk: Chrome/Collection/Gallery/forms/dicts), `9766` (30 KB),
  `7652` (18 KB), `6283` (8 KB). 37 `'use client'` files (17 public
  components + admin pages). Public views (`components/views/*`) are server
  components; interactivity is in Chrome (464 lines), Collection (462),
  Gallery (433), ReservationForm (424), ContactForm (292),
  UnitBookingPanel (226), AvailabilitySearch (223), Reveal (207),
  Motion (137), Magnetic/Marquee/SmartCta/TrackLink.
- **Redesign budget rule:** any new client component lands on top of a
  ~150 KB gzip home page. Prefer server components + CSS; if a widget must
  be client, lazy-load it (`next/dynamic`) below the fold. No animation
  library exists today (CSS/IntersectionObserver/rAF only) — adding
  GSAP/Framer would be a deliberate, visible regression; don't.
- CSS: one global sheet, `app/globals.css` = 2,046 lines / 139 KB source →
  built `86ed0e62.css` 128 KB raw / **23.6 KB gzip**, loaded on every page
  via root layout (plus a 19 KB sheet). It is layered (base → v3 overrides,
  same selectors redefined, e.g. `.hero`, `.btn`, `.prop-card`). A redesign
  that appends a fourth layer grows every page; prune superseded rules in
  the same change. 40 inline `style={{}}` objects across components —
  CSP already allows `'unsafe-inline'` for style/script (Next bootstrap);
  don't add new inline-style patterns that would block a future CSP tightening.
- Rendering: **every public page is `force-dynamic`** (home, units,
  properties, landings, guides, contact, reservation, sitemap). Prerender
  manifest contains only `/icon.svg` and `/robots.txt`. TTFB therefore
  depends on DB + Render free-tier cold start (~15 min idle → ~1 min wake;
  warm ~0.1–2 s per prior reports). A redesign cannot fix cold starts;
  ISR/static for editorial pages (guides, landings, policies) is the
  available lever but changes freshness semantics for DB-driven prices/
  photos — needs an explicit decision, not a drive-by.
- Third parties: GA4 loads only with a real ID in admin settings **and**
  after consent (`Analytics.tsx`); placeholder = zero network. First-party
  funnel via `sendBeacon('/api/events')` (`format.tsx`). Keep both gates.

## 3. Fonts

`app/layout.tsx`, `next/font/google` (self-hosted at build, `display:swap`):

| Face | Weights | Preload |
|---|---|---|
| Cormorant Garamond (display, latin) | 500, 600 | yes |
| Cormorant Garamond italic | 500, 600 | **no** (was 51% of transfer) |
| Manrope (sans, latin) | 400, 600, 700, 800 | yes |
| IBM Plex Sans Arabic | 400, 600, 700 | **no** (~103 KB saved on FR/EN/ES) |

Build emits 28 woff2 files / 540 KB total in `.next/static/media`, but only
2 are preloaded (`-p.woff2`, 37 KB + 24 KB). Rules for redesign: do not
preload italic/Arabic, do not add weights/families without removing one,
keep `display:swap` (FOIT would hurt more than the swap shift). Arabic
stack + RTL rules live in globals.css §i18n; `dir` is set server-side from
the middleware language header — redesign must keep logical properties
(`inset-inline-*`, `margin-inline`) or AR breaks.

## 4. CLS risks

Good today: hero `min-height:100svh` with absolute media; aspect-ratio
boxes on chapter/gallery/mosaic/collage/video/summary images; Reveal uses
transform/opacity/clip-path only; hero slideshow mounts only slide 1 up
front, rest after 2.5 s idle (LCP protection), crossfade is opacity-only;
counters server-render final values.

Watch in redesign:
1. New image containers outside the `.lux-img` parent list (§1) — top risk.
2. Font swap: Cormorant vs Georgia fallback metrics differ; huge hero
   `clamp(46px,7.6vw,104px)` headline can reflow on swap. Mitigated by
   preload; don't remove preload.
3. User-initiated injections are exempt from CLS scoring but still feel
   janky: availability results (`aria-live` region), Collection filtering,
   consent bar, sticky booking bar / SmartCta appearing on scroll,
   header `.scrolled` state change. Reserve space / use fixed positioning
   (current pattern) for anything that appears after load.
4. `overflow-x:hidden` on html/body masks horizontal overflow from
   marquee/parallax — keep it or audit every wide element.
5. No-JS: `@media (scripting:none)` guard + safety timeout in Reveal keep
   content visible; a redesign must not hide content behind JS-only states.

## 5. Accessibility / keyboard

Strengths to preserve: skip link (`#contenu`, `Chrome.tsx:289`, `<main
id="contenu">`), global `:focus-visible` outline, mobile menu and gallery
lightbox both implement focus trap + Escape + focus return, `aria-expanded`
burger, `aria-current` nav + language switcher, `aria-pressed` filter/
occasion chips with `role=group` + `aria-labelledby`, `aria-live=polite`
results + result count, `role=alert` form errors with
`aria-invalid`/`aria-describedby` on the contact date field, labelled
forms, carousel `role=region`/`aria-roledescription` with pause on
hover/focus, `prefers-reduced-motion` respected in CSS + Motion + Reveal
(slideshow stays on slide 1, counters final), touch targets ≥44 px
(`.btn` 50 px, small 44 px, inputs 50–52 px, 16 px input font on mobile —
no iOS zoom), alt text from dictionaries/captions (decorative slides
`alt=""` + `aria-hidden`).

Gaps / redesign watchlist:
- **Contrast (computed):** `--muted #7d7263` on ivory = **4.22:1** (fails
  4.5:1 for the 13 px `.small` text and field labels that use it);
  `--bronze #9a7b4f` on ivory = **3.54:1** (eyebrows/links at 11–12 px
  fail; `--bronze-dark #7c6238` = 5.14:1 passes — use it for small text);
  `--champagne #c8a97e` on ivory = 2.0:1 (decorative/large-on-dark only;
  on ink it is 7.52:1). A palette refresh must re-check every small-text
  pairing, including text over photos (hero/property cards rely on
  gradient shade — keep the shade, don't lighten it).
- Landing hero image ships `alt=""` (`LandingView.tsx:88`) — acceptable if
  purely decorative, but the H1 must then carry the meaning alone.
- Gallery mosaic auto-advance + slideshow: verify pause control remains
  reachable by keyboard and `aria-hidden` slides contain no focusables.
- Any new modal/drawer must copy the existing trap pattern, not invent one.
- Language switcher is links (good — works without JS); keep it that way.

## 6. SEO routes / hreflang / sitemap — preservation contract

- URL strategy (`lib/i18n/index.ts`): FR unprefixed (`/`, `/contact`,
  `/appartements/<slug>`), AR/EN/ES prefixed (`/ar/…`, `/en/…`, `/es/…`),
  same slugs. Middleware only stamps `x-centrico-lang` + cookie, **never
  redirects** (explicit URL wins), 308s `www.centrico.ma → centrico.ma`,
  and sets `X-Robots-Tag: noindex, nofollow` on every non-centrico.ma host
  (staging protection that lifts automatically at launch). Matcher skips
  admin/API/_next/media/files-with-extension. **Redesign must not touch
  middleware semantics**; in particular never remove the staging noindex
  and never add locale redirects.
- Metadata: `pageMetadata()` in `lib/i18n/index.ts` emits canonical +
  `alternates.languages` (fr/ar/en/es + `x-default` → FR) + OG locale/
  alternateLocale + Twitter card, per page, in all 4 languages
  (~64 page files call it / `generateMetadata`). Root layout sets
  `metadataBase https://centrico.ma`. Confirmation pages are
  `noindex,nofollow` via meta and deliberately **not** disallowed in
  robots (so crawlers can see the noindex).
- Sitemap (`app/sitemap.ts`, force-dynamic): 25 canonical paths
  (12 static/landing/guide/policy + 2 properties + 11 units) × 4 languages
  = **100 URLs**, each with hreflang alternates, no fabricated
  `lastModified`. Reservation + confirmation are excluded. Adding/removing
  a public page without updating this list (and the other 3 language
  route files) silently desyncs SEO. Units/properties come from DB
  (`server-data`), so inventory changes flow automatically.
- Robots (`app/robots.ts`): allow all, disallow `/admin`, `/api/`;
  AI crawlers explicitly allowed; sitemap + host pinned to centrico.ma.
- Structured data (`lib/seo.ts`): Organization/WebSite/Breadcrumb/FAQ/
  unit+building FAQs, JSON-LD escaped via `jsonLdScript`. Accuracy rules
  are load-bearing: no ratings/reviews/prices/availability/geo in markup,
  disputed specs never stated as fact. Visible FAQ content and FAQ schema
  must stay in sync if sections are redesigned.
- **Known defect to fix opportunistically:** `app/es/guide-tanger`,
  `app/es/guide-idrissia-bendiban`, `app/es/a-propos` pass
  `GUIDE_TANGER.en` / `GUIDE_COMPARE.en` / `ABOUT_CENTRICO.en` to
  `policyMetadata('es', …)` — Spanish pages carry English metadata objects.
- `public/llms.txt` exists; keep it in sync with route changes.

## 7. Booking / availability touchpoints the redesign must not break

Server logic is out of scope for a visual redesign; these are the seams:

- `POST /api/availability` (zod body: checkIn/checkOut/guests/
  propertySlug?/unitSlug?/lang/track/attribution; rate limit 60/min/IP;
  localized errors with `code`) ← `AvailabilitySearch`,
  `UnitBookingPanel`, `ReservationForm` (debounced quote refresh sends
  `track:false`). Response shape consumed by UI: `results[].unit{slug,
  name, propertyName, propertySlug, capacity, verified, photo}`,
  `available`, `conflicts[]` (sanitized strings only — never leak other
  guests' references), `quote{nights,totalMad,priceVerified,minStay,
  breakdown}`. Renaming any field breaks three components.
- `POST /api/bookings` (rate limit 10/hour/IP; consent required;
  phone 9–15 digits; promoCode/addons/marketingConsent/attribution
  optional) ← `ReservationForm`. Success 200/201 with `reference`
  (`CTR-[0-9A-F]{16}`) → client redirects to
  `/reservation/confirmation?ref=&unit=&checkIn=&checkOut=&…`.
  Duplicate submission returns the existing reference (`duplicate:true`).
- Deep-link contract: `/reservation?unit=<slug>&checkIn=&checkOut=&guests=`
  (from UnitBookingPanel sticky bar + AvailabilitySearch results) prefills
  the form via server `searchParams`. Keep param names exactly.
- Semantics that copy must keep honest: default outcome is
  `PENDING_ADMIN_CONFIRMATION` + pay on arrival; instant booking / online
  payment / deposit are feature flags **OFF** (`lib/flags.ts`, owner-only
  flip, audited; payment provider is a labelled mock — Stripe unavailable
  in Morocco). Redesign copy/CTAs must never claim instant confirmation or
  online payment while flags are off. Pending holds block overlapping
  requests; `CONFIRMED/CHECKED_IN` hard-block; date validation is
  Casablanca-today, max 90 nights (`lib/booking.ts`, 1,053 lines — do not
  refactor during a redesign).
- WhatsApp is a parallel booking channel: number from admin settings
  (`lib/whatsapp.ts`, default +212660021117), `wa.me` links built in
  UnitBookingPanel (dates injected), ContactForm (subject/occasion
  injected), SmartCta, Chrome float. Click tracking
  `whatsapp_click` with `location` values (`unit_panel`, `sticky_bar`,
  `contact_form`, `smart_cta_<location>`) feeds the funnel — keep location
  strings stable or analytics history breaks. Attribution is first-touch
  in `sessionStorage` (`ATTRIBUTION_KEY`, `format.tsx`) and rides along
  in availability/booking payloads; don't clear/rename it.
- `GET /api/offers` ← ReservationForm promo/add-on pickers (currently
  `[]` live). `/api/events` beacon, `/api/confirmation` lookup
  (rate-limited), `/api/ical/<token>.ics` export — all untouched by design.
- Admin (`/admin/*`, own CSS, force-dynamic, role-scoped) is a separate
  surface; public redesign should not restyle it via globals.css leakage.
  Note globals.css **is** loaded by root layout for admin too — renaming
  utility classes can break admin pages.

## 8. Tests available

No test runner framework; plain `tsx` suites with `check()` assertions
(~279 checks total; last full run reported 333/333 across 7 suites):

| Command | Suite | Needs |
|---|---|---|
| `npm test` | tests/run.ts — 15 master scenarios (booking lifecycle, holds, duplicates, iCal, WhatsApp) | temp SQLite, self-seeding |
| `npm run test:phase2` | tests/phase2-backend.ts — statuses, payments, privacy, uploads, notifications, migration | temp SQLite |
| `npm run test:ultimate` | tests/ultimate.test.ts — flags OFF, instant gating, mock payments/webhooks, roles, promos, sync jobs | temp SQLite |
| `npm run test:vision5` | tests/vision5.ts — CRM/BI/security/automation | temp SQLite |
| `npm run test:organic` | tests/organic.ts — FAQ/schema builders, sitemap/robots invariants | mostly no DB |
| `npm run test:seo` | tests/seo-addendum.ts — keyword/attribution/About honesty, funnel | temp DB |
| `npm run test:es` | tests/es-seo.ts — ES completeness, sitemap/hreflang, route-file existence | no DB |
| `npm run test:pg` | tests/phase2-pg.ts — Postgres overlap/concurrency/persistence | `TEST_DATABASE_URL` only |

Plus `npx tsc --noEmit` and `npm run build` as gates (per prior reports).
**Gap:** no UI/visual/a11y/perf test exists — redesign QA is manual
(screenshots desktop+mobile × FR/AR/EN/ES, keyboard pass, phone verdict).
The SEO suites assert route files + hreflang exist, so they will catch a
redesign that deletes a language route.

## 9. Deployment path — exact mechanism

### What runs where
- Staging: Render free web service `centrico-platform`
  (centrico-platform.onrender.com, Frankfurt) + Render free Postgres
  `centrico-platform-db`. Render auto-deploys from **public** GitHub repo
  `Bofrahi12/centrico-platform`, branch `main`.
  Build: `npm install --include=dev && npm run build`;
  start: `npx next start -p $PORT -H 0.0.0.0`.
- Production centrico.ma is a later, separate step (deposit, verified
  inventory/prices, domain access). Never deploy there from a redesign lane.
- DB migrations are additive and apply on boot (both backends); seed-on-boot
  is idempotent and never creates an admin. Free Postgres **expires
  2027-01-10, deleted ~2027-01-24** unless upgraded ($6/mo) or migrated to
  Neon — decision deadline 2026-12-31 (DEPLOYMENT.md). A redesign deploy
  does not change this, but don't schedule launch work past it blindly.

### How previous pushes were actually done
There is **no centrico-specific deploy script** in the project (`scripts/`
= backup.sh, gen-webp.mjs, seed.ts) or saved elsewhere in the workspace.
Pushes were made with the GitHub Git Database API family used by
`~/workspace/custom-connectors/custom.legacy-github/bin/gh-push-dir.py`
(surrogate credential `custom.github`, api.github.com only): create a blob
per file → create tree → create commit (parent = current main) →
`PATCH /git/refs/heads/main` (force). Evidence: Ultimate deploy
2026-12-12 20:55 UTC, commit `3a7786a`, **820 files curated** (64 added,
0 deleted vs previous main `d6a4c82`), Render live by 20:58 UTC, remote
tree verified to contain only intended paths; earlier redesign push was
240 files to the old `Bofrahi12/GO-drive-` `centrico-staging` branch
(superseded — do not use).

### ⚠️ The trap: never run gh-push-dir on the project root
`gh-push-dir.py collect()` excludes only `.git`, `node_modules`,
`__pycache__`, `.venv`, exact `.env`, `*.db*`, `*.log`. Run against
`~/workspace/centrico-platform` today it would push **1,792 files**,
including `.next/` (957 files, 343 MB), `docs/` screenshots (18 MB),
root screenshots, `tsconfig.tsbuildinfo` — to a **public** repo. The
820-file pushes were curated first. The exact safe form is:

```bash
# 1. Stage a curated copy (allowlist), e.g.:
#    app/ components/ lib/ public/ db/ scripts/ tests/ docs/*.md
#    package.json package-lock.json next.config.mjs middleware.ts
#    instrumentation.ts tsconfig.json next-env.d.ts .node-version
#    .gitignore .env.example README.md DEPLOYMENT.md ADMIN-MANUAL.md AUDIT.md
#    EXCLUDE: .next/ node_modules/ data/ backups/ *.db* .env*
#             (except .env.example) tsconfig.tsbuildinfo
#             docs/screenshots*/ docs/redesign-screenshots/ root *.png
# 2. Secrets scan the staged tree (below). Any hit = stop.
# 3. Push the staged dir only:
python3 ~/workspace/custom-connectors/custom.legacy-github/bin/gh-push-dir.py \
  push-dir centrico-platform /path/to/staged-curated-dir
# 4. Verify remote main tree via API = intended paths only, then live-check
#    Render (home FR/AR/EN/ES 200, sitemap 100 URLs, /api/availability
#    11 units, unauth admin API 401, staging noindex header present).
```

Note the script's commit message is hardcoded ("Backend … production boot
+ render.yaml") and the ref update is a force PATCH — history is replaced
each push, so **rollback = re-push the previous curated tree**; keep the
previous staged dir / commit SHA (`3a7786a` at audit time) before pushing.
`gh-pages-deploy.py` in the same bin/ is for static GitHub Pages sites
(capimmo/localboost profiles) — **not** applicable to Centrico.

### Secrets-scan rules (before every push, public repo)
Per DEPLOYMENT.md + workspace §10/§12 hard rules (2026-12-09 Chrome-profile
leak): filename blocklist (`.env*` except `.env.example`, `*.pem`, `*.key`,
`id_rsa*`, `.ssh/`, `.aws/`, `.ovid/`, `chrome-profile/`, `Login Data`,
`Cookies`, `History`, `*.db*`, `backups/`, `data/`) **and** content pattern
scan (`AIza`, `sk-`, `ghp_`, `github_pat_`, `service_role`, plus project
secrets: `DATABASE_URL` values, `CRON_SECRET`, `PAYMENT_WEBHOOK_SECRET`,
SMTP password, iCal URLs/tokens, admin credentials, customer data).
Last deploy: filename + pattern scan clean; gitleaks 1 hit = false
positive (`ATTRIBUTION_KEY` storage-key name in `components/format.tsx`).
Env vars live only on Render (`DATABASE_URL`, optional `DATABASE_SSL`,
`CRON_SECRET`, `PAYMENT_PROVIDER`/`PAYMENT_WEBHOOK_SECRET`); GA4/SMTP are
admin-settings values. `.env.example` (1.2 KB) is the only env file allowed
in the repo — verify it contains placeholders only before pushing.

### Pre-deploy gate for a redesign
1. `npm test` + `test:phase2` + `test:ultimate` + `test:vision5` +
   `test:organic` + `test:seo` + `test:es` green; `npx tsc --noEmit`;
   `npm run build` clean; compare per-route JS/CSS vs §2 budget.
2. New/changed photos → `node scripts/gen-webp.mjs`, confirm 4 variants
   per source; renamed files if replacing (cache, §1).
3. Screenshots desktop+mobile FR/AR/EN/ES + keyboard pass; user phone
   verdict before calling it done.
4. Curated staging + secrets scan + tree verify + live verify (above).
   Load test (§11 k6 25→50→100, 0% errors) applies before client delivery,
   not against the free staging instance.
5. Backup before any DB-touching change (`npm run backup` local;
   `pg_dump` for staging — free tier has no backups).

## 10. Redesign do-not-break checklist (summary)

1. Keep `images.unoptimized`, LuxImage + pre-generated WebP, one priority
   image/page, aspect-ratio parents for every image container.
2. Keep JS ≤ current per-route gzip; server components first, no animation
   library, prune globals.css layers instead of appending.
3. Fonts: same 4 faces/weights, italic+Arabic stay non-preloaded.
4. URLs, slugs, hreflang, canonicals, sitemap (100), robots, staging
   noindex, www→apex 308: unchanged. Fix ES metadata `.en` defect.
5. Booking seams: API shapes, `/reservation?unit=&checkIn=&checkOut=&guests=`,
   confirmation redirect, pending+pay-on-arrival honesty, flags OFF,
   WhatsApp links + `whatsapp_click` locations, attribution key.
6. A11y: skip link, focus traps, aria patterns, reduced motion, ≥44 px
   targets; fix muted/bronze small-text contrast (4.22:1 / 3.54:1).
7. Deploy only via curated staging + secrets scan + API tree verify;
   never `gh-push-dir` on the project root; repo is public.
