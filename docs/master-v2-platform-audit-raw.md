# Centrico Platform — MASTER PROMPT V2 Functional Audit (raw)
Date: 2026-12-11 ~21:54–22:05 UTC. Live: https://centrico-platform.onrender.com
Method: live HTTP probes (all pages below), real availability POSTs, ONE marked
test booking, admin unauth probes, all-media HEAD checks, headless Chromium
390px screenshots viewed (home FR/AR, centrico-1, centrico-15, reservation,
lightbox), code read (lib/seed.ts, lib/db.ts, lib/booking.ts, lib/auth.ts,
lib/ratelimit.ts, lib/whatsapp.ts, middleware, next.config, API routes),
local test suites. No code modified. No admin account created.
Prior docs read: docs/LISTINGS-AUDIT-2026-12-11.md, AUDIT.md, TESTING-REPORT.md.

## Test booking (only one created)
- POST /api/bookings centrico-15, 2027-09-20→22, 2 adults,
  name "TEST MASTER V2 AUDIT - DO NOT APPROVE", phone +212600000001.
- 201 in 0.62s, reference **CTR-275354**, status PENDING_ADMIN_CONFIRMATION /
  "Pending", quote nights=2 totalMad=null priceVerified=false.
- Confirmation page 200, shows reference + "en attente de confirmation",
  explicitly not definitive, payment at arrival, check-in 14:00–23:00 /
  check-out 08:00–12:00.
- Availability after: centrico-15 unavailable ("Non disponible sur ces
  dates"), centrico-16 still available. Pending hold blocks correctly.
- Test name/phone/reference absent from /, /appartements/centrico-15,
  /reservation HTML (no PII leak). Auto-expires (24h hold); do not approve.
- Invalid booking probes created nothing: unknown unit 400 UNIT_NOT_FOUND,
  6 guests in centrico-15 409 CAPACITY, missing fields 400.

## Verified OK
- Pages 200: home FR/AR/EN, both property pages (FR + AR/EN spot),
  all 11 unit pages FR, AR units 1/5/15/17, EN units 2/9/14, reservation
  FR/AR/EN, contact, conditions, confidentialite, annulation, sitemap
  (54 URLs, hreflang), robots. Unknown slug/unit 7/99 → 404.
- lang/dir correct: fr-MA/ltr, ar-MA/rtl, en/ltr. AR/EN unit pages: no
  French leftovers in spot checks.
- Unit→property live correct: Idrissia CENTRICO 1 = 1,2,3,4 (Av Tarik Ibn
  Ziad N°64); Bendiban CENTRICO 2 = 5,9,12,14,15,16,17 (Rue Florencia Lt 74).
  Specs/ratings on pages match seed audit table (e.g. C1 5 guests/2br/4
  beds/70m²/floor2, 9.1/43 Booking, 4.97/98 Airbnb; C15 3/1/3/40m²/floor2,
  9.7 Booking no count, 4.82/22 Airbnb; C2 no ratings shown — unconfirmed).
- Availability POST real: 2 guests → 11 units, correct propertySlug each,
  covers = /media/units/<slug>-1.jpg, quotes C1 1370 / C2 1258 / C4 1358 MAD
  for 2 nights, others null; 5 guests → only 1,2,3,4,17; property filter
  centrico-1 → 4 units, centrico-2 → 7 units; reversed/same-day → 400.
  Conflicts sanitized (no other guests' references).
- WhatsApp: every wa.me link on sampled pages = 212660021117 only,
  prefilled with unit name (unit pages), correct display +212 6 60 02 11 17.
- Admin unauth: /api/admin/{reservations,notifications,overview,sync,
  settings,units,properties,export,calendar,pricing,blocks,
  reservations/CTR-XXXXXX,units/1/photos} GET → 401; POST reservations/
  sync/units → 401. /admin, /admin/login, /admin/setup → 200 shell, no data.
  /api/admin/setup → {"needed":true} before AND after test booking
  (setup still unclaimed; not created by auditor).
  /api/ical/<invalid>.ics → 404, /api/photos/999999 → 404.
- Code integrity: seed assignment/specs/ratings/Airbnb IDs match listings
  audit (C2 Airbnb ID null, BG refs only C14 BG.501238 / C15 BG.537289,
  verified=0, price_verified=0, only C1 685/C2 629/C4 679 indicative);
  applyAuditFixes/applyUnitPhotos idempotent, unverified-only, never
  clobber admin uploads; units 7/10 not in inventory, flagged in settings.
  Booking: createBookingRequest in tx, unit row FOR UPDATE (PG) /
  serialized IMMEDIATE (SQLite), conflict recheck inside tx, never
  auto-confirms, duplicate phone+unit+dates guard, payment row kind='due'
  due_at_arrival only; decideReservation transition table enforced,
  approval rechecks conflicts ignoring self, approval/check-in never touch
  payment_status; recordPayment rejects refund>paid, invalid amount/method,
  payment on rejected/cancelled/expired; WhatsApp source = inquiry
  notification, status still PENDING (message ≠ confirmation, also stated
  in policy pages FR/EN/AR). Public DTOs (components/server-data.tsx)
  strip ical_export_token/audit_note/airbnb_listing_id; grep: those fields
  only in admin routes/pages. Secrets scan of app/components/lib/public/
  docs: clean. Only admin routes without requireAdmin: login/logout/setup
  (by design, rate-limited).
- Photos/links: HEAD all 92 public/media/units/* + 18 other public/media/*
  → all 200 image/jpeg (videos mp4), total media 30.6MB, units dir 19MB,
  each unit page references exactly its own 8 photos (C2: 12) + related
  covers; 74 internal links crawled from 7 pages → all 200; external links
  only centrico.ma canonicals, Google Maps search, Instagram
  @centrico_hospitality_tanger, wa.me. Covers viewed: all 11 are real
  interiors except C12/C14 balcony-view covers, C5 kitchen/dining cover.
- Mobile 390px (screenshots viewed + CDP): no horizontal scroll
  (scrollW=390), 0 console errors, 0 broken images, 0 failed requests on
  home FR/AR, unit 1, unit 15, reservation. Sticky mobile booking bar
  present on unit pages (price + Réserver + WhatsApp). Gallery lightbox
  opens (role=dialog, 1/8, arrows, close), Escape closes. AR home RTL
  layout correct. FAQ + direct-booking benefits + distances (airport
  ~11km, beach ~2.5km, labelled approximate, home only) + Instagram footer
  present FR; FAQ JSON-LD present.
- Security headers live: CSP (default-src 'self', frame-src Google Maps
  only, object-src none, frame-ancestors 'self'), X-Content-Type-Options
  nosniff, X-Frame-Options SAMEORIGIN, Referrer-Policy, Permissions-Policy.
  No guest PII/notes/tokens/Airbnb IDs/BG refs in sampled public HTML;
  no GA4/Ads placeholder IDs or gtag in frontend.
- Rate limits exist and trip per-IP: availability 60/min (429 at 61st),
  booking 10/hour (429 at 11th) — proven with fixed X-Forwarded-For,
  invalid payloads only. BUT see defect D2 (spoofable).
- Tests: `npm test` 19/19 passed; `npm run test:phase2` 54/54 passed
  (was 48 in TESTING-REPORT; audit/photo tests added); `npm run test:pg`
  SKIP — TEST_DATABASE_URL not set (exit 0). No failures.

## Speed (warm; cold not measurable — service already warm)
- Home: 5× curl total 0.66–1.86s, TTFB 0.48–1.56s, HTML 113,694B,
  Cache-Control private/no-store (no CDN HTML caching).
- Availability POST: 0.64–0.67s (first of session 1.44s).
- Unit page: 0.94–1.03s, ~49KB HTML. Media Cache-Control: public,
  max-age=0 (no browser caching of 92 photos / hero.mp4 3.6MB,
  surprises.mp4 5.2MB, preload=metadata). Free-tier spin-down (~15min
  idle, ~1min cold start) and free Postgres expiry 2027-01-10 remain
  known ops risks (TESTING-REPORT).

## Defects / incomplete (severity, evidence)
- D1 HIGH (ops/security): Admin setup still open — GET /api/admin/setup
  {"needed":true}; first visitor to /admin/setup becomes owner. Claim it
  before sharing the URL publicly. (Known pending user step.)
- D2 HIGH (security): Rate limiter trusts first X-Forwarded-For entry
  (lib/ratelimit.ts clientIp) and it is client-spoofable live: rotating
  XFF → 65 availability POSTs, zero 429; fixed XFF → 429 exactly at limit.
  Booking spam, admin login brute-force (10/15min) and setup attempts all
  bypassable by rotating the header. In-memory limiter also resets on
  restart / per-instance.
- D3 MEDIUM (business): Availability is central-calendar only; Booking/
  Airbnb NOT synced (no iCal URLs, numbering map unresolved). Home copy
  "Disponibilités du calendrier central" + "Vérifier" can show available
  for dates sold on Booking/Airbnb → double-booking risk until sync or
  manual admin check (mitigated by pending-confirmation flow, not removed).
- D4 MEDIUM (validation): Past dates accepted (availability 2020-01-10→12
  → 11 available); invalid calendar date 2027-02-31 accepted (200, 0
  nights, quote totalMad=0, all unavailable via min-stay); 365-night stay
  accepted (quote 250,025 MAD). Booking route/lib has no past-date or
  max-stay check and isDate() lets Date.parse roll Feb 31 → Mar 3, so the
  same inputs can create nonsense pending requests (not submitted live —
  one-test-booking limit; code evidence app/api/bookings/route.ts,
  lib/booking.ts isDate/createBookingRequest).
- D5 MEDIUM (SEO/share): Canonical, OG url/image, sitemap, robots Host all
  point to https://centrico.ma (still Coming Soon placeholder) while the
  platform lives on onrender.com; robots allows indexing the staging host.
  Share previews/SEO broken until domain is linked; consider noindex on
  staging until then.
- D6 MEDIUM (mobile UX): LTR header overflow at 390px on every FR page
  sampled: .header-cta/.burger right edge = 403px, burger clipped ~13px
  (visible in screenshots, CDP-measured; scrollW stays 390 via clipping).
  AR RTL header fits. Tap target partially off-screen.
- D7 MEDIUM (content completeness, known unverified): 8/11 units have no
  price ("Selon les dates", booking total null); bathrooms missing for all
  Bendiban units; size missing C9/C12/C14/C16; floor missing C12/C14;
  C2 no ratings; identical generic description on all 11 units; all specs
  verified=0 pending management confirmation; units 7/10 detected on
  Airbnb not in inventory; postal code 90000 unconfirmed.
- D8 LOW/MEDIUM (trust copy): Home hero ratings mix units without labels
  (9.1/10 Booking 43 + 4.8/5 Google 28 + 4.97 Airbnb 98 = C1, plus
  4.94 Airbnb 109 = C3) presented as house ratings. Distances are one
  generic pair for both properties (not per-property).
- D9 LOW (mobile/design): Hero ratings row low contrast over bright bed
  photo (FR + AR screenshots, partially unreadable) despite contrast pass;
  sticky-bar price/subtext truncated with ellipsis ("dès 685 MAD / …");
  lightbox counter overlaps sticky bar, close button overlaps header;
  date inputs render MM/DD/YYYY in en-locale browser; home guests select
  offers 6 voyageurs but max capacity is 5 → availability returns empty.
- D10 LOW (photos): Same building-exterior photo duplicated in 3 galleries
  (centrico-1-3.jpg = centrico-3-3.jpg = centrico-4-7.jpg, identical MD5)
  — contradicts AUDIT.md "zero cross-unit duplicates" (interior-wise true,
  file-wise false). C5 gallery has no bathroom photo (known). Related-
  apartments rail on Bendiban unit pages shows Idrissia units 1–4 first.
- D11 LOW (code): Duplicate-booking response always reports status
  PENDING_ADMIN_CONFIRMATION even if existing reservation is CONFIRMED;
  admin session expiry string-compare (ISO 'T' vs datetime('now') space)
  can keep a session valid up to <24h past expiry on the expiry date;
  recordPayment allowed on PENDING/COMPLETED reservations (may be
  intentional); approval ignores other pending holds (they stay blocking
  until expiry — by design, note for admin UX); confirmation page is
  ref-only access (6-hex ref, shows no PII — acceptable); no HSTS header
  observed; CSP script/style 'unsafe-inline' (Next.js requirement, noted
  in next.config.mjs).
- Incomplete functions (known, honestly labelled in UI/docs): Booking/
  Airbnb iCal sync not connected; email log-only (no SMTP); WhatsApp
  deep-links only (no Business API, no auto-send); GA4/Google Ads IDs are
  placeholders, no gtag loaded (dataLayer pushes only); cancellation/
  payment specifics "à confirmer"; contact form opens WhatsApp (no
  backend inbox); domain centrico.ma + GBP manager access pending;
  free Postgres expires 2027-01-10 (decision by 2026-12-31).
