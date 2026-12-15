# P3 QUALITY
# P2/P3 hardening — staging only (2026-12-15)

Scope: assess + implement only safe low-risk fixes, with tests.
No production deploy, no push, no design change, no new integration.
Tests: `npm run test:p2p3` (10 checks), `test:assistant` (9),
`test:organic` (25), `test:lane-a` (19). Note: a concurrent lane was
editing `lib/booking.ts` during this pass; `tsc --noEmit` showed one
error in that lane's in-flight code (`NotificationEvent | undefined`,
booking.ts:963) — not from this change set, left untouched.

## Implemented (safe)

### Headers / CSP (`next.config.mjs`)
- Added `Cross-Origin-Opener-Policy: same-origin` and
  `X-Permitted-Cross-Domain-Policies: none`. No popup/OAuth flow
  exists; WhatsApp links and the Maps iframe are unaffected.
- CSP: explicit `worker-src 'self'` + `manifest-src 'self'`
  (previously inherited from `default-src`).
- HSTS already `max-age=31536000; includeSubDomains`. `preload`
  deliberately NOT added: it is effectively irreversible and commits
  every subdomain — owner decision, after confirming all subdomains
  are HTTPS-ready.

### CSP `unsafe-inline` — assessed, NOT removed
`script-src`/`style-src` keep `'unsafe-inline'`. Removing it today
would break the site: Next.js inline bootstrap/RSC payload scripts,
JSON-LD `<script>` blocks on every view, and 94 inline `style={{}}`
props. Proper fix is a nonce rollout, in order:
1. Middleware generates a per-request nonce, sets CSP there
   (`script-src 'self' 'nonce-…' 'strict-dynamic'`), passes nonce via
   request header; root layout reads it for JSON-LD scripts.
2. Verify GTM/GA4 still loads under `strict-dynamic` (it injects
   further scripts; test with a real GA4 ID + consent granted).
3. `style-src`: Next/font and React inline styles need
   `'unsafe-inline'` or hashed styles; React `style` props cannot
   carry nonces. Realistic end state: nonce scripts + keep
   `style-src 'unsafe-inline'` (much lower risk than script), or a
   CSS refactor moving the 94 inline styles to classes.
4. Ship first as `Content-Security-Policy-Report-Only` with a
   report endpoint, watch violations on staging, then enforce.
Until then the residual risk is XSS-via-injection only; there is no
known injection sink (React escaping, JSON-LD via `jsonLdScript`,
policy HTML is first-party copy).

### Rate limiting (`lib/ratelimit.ts`, photo/iCal routes)
- In-memory limiter is per-process: N instances = N× limit, restart
  resets buckets. Acceptable on the current single Render instance.
  Before scaling out: shared store (Redis/Upstash) or platform
  limiting. Documented in code; numbers were not raised to compensate.
- Fixed unbounded growth: buckets were never deleted, so rotating
  source IPs grew the map forever. Now swept hourly + hard cap
  10,000 keys with oldest-first eviction.
- `clientIp` trusts only the last XFF hop (Render appends it). Behind
  any other proxy/CDN this assumption must be revisited.
- New limits on previously unlimited public endpoints:
  `GET /api/photos/[id]` 600/min/IP (gallery pages load many; stops
  scraping + base64 DB decode abuse), strict numeric id, mime
  allowlist (jpeg/png/webp, stored value never reflected), ETag/304,
  SWR cache. `GET /api/ical/[token]` 120/min/IP (OTA pollers share
  IPs and poll a few times/hour/unit — cannot break real sync),
  `Cache-Control: private, no-store` (token URL is the credential;
  previously no cache header, so shared caches could store it),
  nosniff. 429s carry `Retry-After: 60`.
- Remaining: other routes' 429s lack `Retry-After` (cosmetic);
  login/setup/reset/booking/availability/events/webhook/cron/offers/
  assistant/confirmation were already limited.

### Media cache (non-hashed filenames)
`/media/*` was `max-age=2592000, stale-while-revalidate=2592000`
(30d+30d) despite a comment saying 1 day: a replaced photo at the
same URL could stay stale ~60 days. Now 7d + 7d SWR, never
`immutable`. Long-term: content-hash or version filenames
(`centrico-3-1.<hash>.webp`) at generation time, then immutable
1y caching is safe. That touches seed photo paths + LuxImage
convention — proposal only, not done here.

### 28–30 MB JPG derivatives — proposal only
Measured: 163 JPGs = 29.6 MB, 652 WebP variants = 40.2 MB,
`public/` = 77 MB total (incl. 5.2 MB surprises.mp4). Browsers are
served WebP via LuxImage srcset; JPGs are (a) sources for
`scripts/gen-webp.mjs`, (b) OG/Twitter images, (c) DB photo URLs
that LuxImage rewrites to WebP. So JPG weight costs deploy size /
cold-start disk, not visitor bandwidth. Proposal (needs its own
change + visual QA): move JPG sources out of `public/` to
`assets-src/media/` (not deployed), keep only the handful of OG
JPGs public, point gen-webp at the source dir, and keep DB URLs
unchanged (they name the WebP stem). Risk: any direct JPG link /
crawler image index entry 404s — check Search Console image
traffic first. Not implemented: touches seed paths and deploy shape.

### Assistant unverified flags
DTO had `priceMad` with no verification status: C6 (Booking 714
observed, 669 displayed, not reconciled), C7/C12 (no Booking
listing) looked identical to verified-booking snapshots. Added
`priceUnverified` (from `PRICE_SOURCE_STATUS` in lib/seed) to the
DTO and an explicit « tarif à confirmer par l’administration »
suffix (FR/EN/AR/ES) on assistant cards + comparison table.
Existing flags already correct: building-to-confirm (6/7/8/10/11),
disputed specs, terrace-to-confirm, indicative-price labelling.
Also fixed a pre-existing parse bug found by the assistant test:
"5 voyageurs" captured the noun as the number, so guest-count
filtering from free text silently never applied.

### Funnel windows / event forgery / CTA tracking / UTC drift
- Forgery (fixed): `booking_request`, `availability_search` and
  `payment_start` were accepted by public `POST /api/events`, so
  anyone could inflate the funnel. They are now server-only
  (`trusted: true` from bookings/availability routes after the real
  action). Client `pushEvent` dataLayer behaviour unchanged.
  `unitSlug`/`location` grouping keys are now shape-validated;
  junk is dropped instead of stored.
- Windows (labelled, one ratio fixed): event counts are rolling
  30×24h on UTC timestamps, while reservation totals in the same
  payloads (growth/stats/marketing) are all-time — dividing one by
  the other was meaningless. Payloads now carry
  `windowDays`/`windowTimezone`, and growth adds
  `bookingRequests30d` for same-window ratios. Admin UI copy should
  say "30 j (UTC, glissant)" vs "total" where both appear.
- UTC drift (fixed): "today" for arrivals/departures/occupancy/
  follow-ups/dashboard used UTC date; now Africa/Casablanca
  (`todayCasablanca`) in growth/stats/crm/booking dashboard.
  `created_at` (UTC text) is now parsed with explicit `Z` in growth
  age/24h math instead of relying on server-local timezone.
  Event-window SQL still uses UTC `datetime('now','-30 days')` —
  consistent as a rolling window; switching to Casablanca calendar
  days is a reporting-definition change for management to choose.
- CTA tracking gaps (fixed): assistant-card WhatsApp clicks now
  carry the unit slug (was location-only); SmartCta
  check-availability button now emits an event (was untracked).
  Remaining known gaps: header has no WhatsApp CTA to track
  (phone only, tracked); assistant "Réserver"/"Voir" clicks and
  collection card clicks are not first-party events (dataLayer
  only where TrackLink is used). PageView fires once per mount;
  React StrictMode double-invoke is dev-only.

### CSS payload / readability / axe
- `app/globals.css` 155,952 B raw / ~33 KB gzip, plus
  smart-assistant 6.3 KB, immersive-tour 7.3 KB,
  assistant-launcher 1.1 KB, admin 10.8 KB (admin-only). One global
  sheet for all 4 languages + all page types: splitting per-route
  is a design-system refactor, not a safe drive-by. Cheap wins if
  wanted later: purge unused selectors with coverage data, split
  admin/assistant/tour (already separate), minify is handled by Next.
- Readability: body 16px/1.65 is good; 49 declarations at
  8–11px (eyebrows, badges, labels — mostly uppercase tracked
  microcopy, by design). Contrast computed: muted #7d7263 on ivory
  4.22:1 (fails AA 4.5 for small text — used for `.small`, field
  labels, meta), bronze #9a7b4f on ivory 3.54:1 (decorative rules/
  large text only — check any small text use), bronze-dark 5.14:1,
  champagne on ink 7.52:1, white on WhatsApp green 5.32:1.
  Fixing muted/bronze is a palette decision (design change) —
  flagged, not changed. Suggested: darken `--muted` one step
  (≈#6f6455 → ~4.9:1) after owner visual approval.
- axe: not installed and no new dependency added in this lane.
  Manual checks done: assistant dialog has role/aria-modal/labelledby,
  Esc + focus trap, aria-pressed compare toggles, decorative images
  aria-hidden with real alt once per photo, focus-visible outline
  present. Recommend adding `@axe-core/playwright` (or pa11y) to CI
  against staging home/unit/reservation/assistant-open states;
  expect findings on the contrast items above and 11px labels.

### npm audit
Could not run: the registry audit endpoint is blocked by egress
policy (`403 policy_denied` on POST /-/npm/v1/security/audits/quick).
Dependency surface is small (next 15.5.29, react 19.3.1, pg, zod,
bcryptjs, ical-generator; dev: tsx/typescript/@types). Run
`npm audit` from an unrestricted network before launch and pin
`next` updates promptly — it is the only internet-facing framework
dependency. `sharp` is used by scripts/gen-webp.mjs but is not in
package.json (transitive via next) — declare it as a devDependency
when that script is next touched, so a Next upgrade cannot silently
break variant generation.

Missing photos: entrance C5/C7/C8/C10/C12/C14; terrace C3/C9/C15. No stock/OTA substitutes.