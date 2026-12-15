# CENTRICO — Lane A: Performance + SEO (staging, 2026-12-15)

Staging only. No push/deploy, no prod/DNS/price changes, `lib/seed.ts`
untouched. Coordinator merges/deploys. Builds on
`docs/OFFICIAL-WEBSITE-READINESS-2026-12-15.md` issues.

## Performance

Root causes confirmed locally: every public page SSR'd
(`private, no-store`), `headers()` + DB in the root layout, the Smart
Assistant's 17-unit DTO set serialized into every page (incl.
`/conditions`: 41.9 KB of 59.5 KB HTML was inline script payload) and
its dialog bundle in First Load; the same 3 catalog queries
(properties/units/photos) ran on every page render.

Implemented (safe, availability-preserving):

1. **Assistant lazy-load** — layout now renders only a launcher button
   (no DB). Dialog chunk (42.8 KB raw / 14.9 KB gzip JS + dialog CSS)
   and unit DTOs load on hover/focus/touch intent or click via new
   `GET /api/assistant?lang=` (rate-limited, `private, no-store`,
   `SMART_ASSISTANT=off` kill switch covers launcher + API).
   Availability inside the dialog still comes only from
   `POST /api/availability`. Focus return, Esc/focus-trap unchanged.
2. **Catalog display cache** — `components/server-data.tsx` caches
   properties/units/photos in-process 30 s (promise-shared, no
   stampede, failures not cached). Display only: availability search,
   quotes and booking creation read fresh via `lib/booking` (never
   imports server-data), so cached data cannot make a blocked unit
   look available or change a charged price. Admin unit/property/
   photo mutations bust the cache immediately.
3. **Routes** — removed copy-paste `force-dynamic` from guide/about
   pages (×4 locales; static editorial, like conditions already).
   Layout `headers()` still makes them dynamic today; ISR still needs
   the locale route-group phase (not attempted here). Sitemap stays
   force-dynamic (build-time DB unreachable — lane B decision) but
   now sends `s-maxage=3600, stale-while-revalidate`; robots.txt
   cached 1 day.
4. Layout DB is now only the GA4 setting (already 5 s-cached);
   assistant WhatsApp number moved to the on-open API response.

### Before/after (local prod build, copied SQLite DB, median of 5)

| Page | HTML before | HTML after | Δ |
|---|---|---|---|
| `/` | 244,719 B | 222,727 B | −9.0% |
| `/es` | 244,849 B | 223,347 B | −8.8% |
| `/appartements/centrico-2` | 143,853 B | 121,967 B | −15.2% |
| `/contact` | 83,548 B | 61,108 B | −26.9% |
| `/guide-tanger` | 59,412 B | 36,892 B | −37.9% |
| `/conditions` | 59,480 B | 36,962 B | −37.9% |

Local median response times also fell (e.g. home 71→60 ms, unit
42→27 ms, guide 18→13 ms) but shared-CPU noise makes HTML bytes the
trustworthy metric; defensible CWV still needs PSI median-of-3 after
deploy. First Load JS reported by Next is unchanged at kB rounding
(shared 103 kB, home 136 kB); the assistant chunk + dialog CSS are
verified absent from initial `<script>`/CSS tags and load on intent.

## SEO

- **FR home canonical**: HTML canonical/hreflang rendered
  `https://centrico.ma` while sitemap loc/hreflang said
  `https://centrico.ma/`. Root form is now slash-less everywhere
  (canonical, hreflang, sitemap, JSON-LD org/website/breadcrumb/
  lodging, llms.txt home link). Verified: 124/124 sitemap URLs,
  canonical == loc, 5 hreflang each, 620 sitemap alternates.
- **Brand suffix**: one form `| CENTRICO` on every absolute title in
  FR/AR/EN/ES (home, 16 landings, contact, reservation, about,
  guides, policy, unit, property) + layout title template. Was:
  CENTRICO / CENTRICO Hospitality / CENTRICO Tanger|Tangier|Tánger /
  سنتريكو طنجة / Centrico Hospitality {city}. Unit titles >65 chars
  keep the existing rule (suffix dropped, keywords protected).
- **ES meta**: unit description template tail shortened — ES unit
  descriptions max 173 → 144 chars; ES centre landing 160 → ≤158.
  All static descriptions in all locales now ≤160 (crawl-verified on
  all 124 URLs). Bonus fact fix: guide-compare meta said Bendiban
  "7 apartments" in all locales (11-unit era) → 13, 5 provisional
  flagged.
- **Image alts (535 FR unit-page imgs, 181 empty)**: audit shows every
  meaningful photo already has a localized alt; empty alts are
  decorative duplicates (gallery thumbs/filmstrip in aria-labelled
  buttons, neighbour preloads, inactive hero slides, search thumbs).
  `LuxImage` now renders `aria-hidden` for `alt=""` (async decoding
  already), search thumb likewise. Crawl: 0 empty-alt imgs without
  aria-hidden on all 124 URLs.
- **llms.txt**: verified facts only — free street parking/no private
  (was stale), cancellation free ≤7 days / first night after,
  indicative prices with Booking.com as authoritative source + final
  price confirmed by admin (no invented amounts, stale per-unit
  price list removed), deposit terms confirmed personally (no amount
  quoted), Bendiban works notice to 31 Dec 2026, all routes as
  markdown links (24).
- **Sitemap/robots**: 124 locs, reservation/confirmation excluded,
  admin/api disallowed, AI crawlers allowed, staging noindex header
  untouched.

## Tests

- New `tests/lane-a-perf-seo.ts` (`npm run test:lane-a-perf-seo`):
  64/64.
- `tsc --noEmit` clean; `next build` clean (all routes ƒ dynamic
  except robots/icon static, as before).
- Existing suites green: assistant 9, es 120, seo 42, safe 18,
  mgmt 31, correction2 16, senior lane-a 19, senior lane-c 81,
  lane-b 17, run 19, ultimate 51, organic 25, tour 23.
- Local smoke: `/api/assistant?lang=es` → 17 units; invalid lang →
  FR fallback; `POST /api/availability` → 17 results; launcher
  present in SSR HTML, assistant DTO absent.

## Remaining (owner/coordinator)

- PSI median-of-3 after staging deploy; locale route-group ISR phase
  if SSR TTFB still dominates; GSC/GBP access (final phase).
- llms.txt is cached 1 week by header — expect slow propagation.
