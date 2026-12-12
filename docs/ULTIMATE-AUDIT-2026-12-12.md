# CENTRICO Ultimate Master — Read-Only Audit (2026-12-12)

Scope: `~/workspace/centrico-platform/` (live staging
https://centrico-platform.onrender.com per prior reports; this lane did not
re-verify live state and edited no code). Inspected: repo structure,
`package.json`, `app/`, `lib/`, `components/`, `db/`, `prisma/`, `tests/`,
and docs `VISION5-REPORT/AUDIT`, `ORGANIC-GROWTH-REPORT`,
`SEO-ADDENDUM-REPORT`, `CHANNEL-MANAGEMENT-2026-12-12`. Every finding below
was verified in code; file pointers are given. No secrets are printed.

Stack: Next.js 15.5 / React 19, App Router, 7 runtime deps (`next`, `react`,
`react-dom`, `pg`, `bcryptjs`, `ical-generator`, `zod`) — `package.json`.
No ORM at runtime, no job queue, no payment SDK, no channel-manager SDK.

---

## 1. Existing functionality (verified)

### Public site / i18n / SEO
- FR unprefixed, AR `/ar` (RTL), EN `/en` — `lib/i18n/index.ts:13-14`
  (`Lang = 'fr'|'ar'|'en'`), `middleware.ts` stamps lang/dir, sets
  `X-Robots-Tag: noindex` on any non-centrico.ma host, 308 www→apex.
- 21 public paths × 3 languages: home, contact, about (`/a-propos`),
  2 guides (`/guide-tanger`, `/guide-idrissia-bendiban`), 3 policies,
  reservation + confirmation, 2 buildings (`/proprietes/[slug]`),
  11 units (`/appartements/[slug]`) — route tree under `app/`, `app/ar/`,
  `app/en/`; shared views in `components/views/`.
- Sitemap with hreflang alternates, no fabricated lastmod (`app/sitemap.ts`);
  canonicals/metadata/JSON-LD via `lib/seo.ts`, keyword map
  `lib/seo-keywords.ts`, `public/llms.txt`, robots. Per SEO-ADDENDUM report:
  63 pages crawled clean. Staging intentionally noindex until domain launch.
- Pre-generated static WebP (480/828/1280/1600), `images.unoptimized`
  (`next.config.mjs`) — deliberate, runtime transcoding collapsed the free
  instance (documented in config comment).

### Booking engine (`lib/booking.ts`, 701 lines — the core)
- Request-only model: `createBookingRequest` always inserts
  `PENDING_ADMIN_CONFIRMATION`, **never auto-confirms**; pending hold
  (default 24 h, setting `pending_hold_hours`, 1–720) with on-read expiry
  sweep (`expirePendingReservations`) → `EXPIRED`, dates freed.
- State machine enforced server-side: Pending→Review/Confirmed/Rejected/
  Cancelled/Expired, Confirmed→Checked-in→Checked-out→Completed
  (`VALID_TRANSITIONS`, `decideReservation`).
- Overlap prevention inside transaction with unit-row `FOR UPDATE` lock
  (Postgres) / serialized SQLite queue: confirmed + checked-in + unexpired
  holds + availability blocks + external iCal reservations
  (`findConflicts`); approval re-checks conflicts ignoring self.
- Pricing: base price (nullable = unverified, quote total `null`),
  seasonal prices with weekend price, discount %, per-season min-stay,
  cleaning fee (`quotePrice`). Consent recorded with policy version
  (`CONSENT_POLICY_VERSION`), duplicate guard on digit-normalized phone
  (`normalizePhone`), strict date validation incl. real-calendar check,
  max stay 90 nights, Casablanca "today".
- Public confirmation reads the DB record by reference only, no guest PII
  (`getPublicReservationByReference`); public booking errors localized
  FR/AR/EN and never leak conflict details (`app/api/bookings/route.ts`).
- Admin manual entry (WhatsApp/walk-in) with optional immediate confirm
  (`app/api/admin/reservations/route.ts` `confirmNow`) — the only
  "instant" path, and it is staff-initiated.

### Payments (manual ledger only)
- `payments` table: kind due/payment/refund (refunds negative), methods
  cash/card/transfer/other (+legacy), recorded-by, date, note;
  `recordPayment` validates amount, blocks payment on rejected/cancelled/
  expired, caps refunds at net paid; `payment_status` derived
  (unpaid/partially_paid/paid_at_arrival/refunded). Pay-on-arrival is the
  stated model everywhere in copy (`lib/i18n/dict.ts`). No gateway, no
  deposit capture, no invoice/receipt generation, no payout reconciliation.

### Channel sync (iCal only, not connected)
- `lib/ical.ts`: per-unit Booking/Airbnb import URLs (admin-entered),
  legacy generic URL fallback, export feed per unit behind
  `ical_export_token` (`app/api/ical/[token]/route.ts`), sync logs,
  conflict detection vs confirmed direct reservations, SSRF guard on the
  entered URL (`lib/security.ts` `validateIcalUrl`: https, no credentials,
  no literal private hosts). Import is **manual** (admin POST
  `app/api/admin/sync/route.ts`); there is no scheduler/cron anywhere in
  the codebase (grep: only comments saying "no cron needed").
- Per `CHANNEL-MANAGEMENT-2026-12-12.md`: not connected — no URLs provided,
  physical-unit map unconfirmed; Airbnb/Booking APIs are partner-only.
  Nothing is simulated. iCal carries dates only, refresh lag hours.

### Admin (11 modules, `components/admin/Sidebar.tsx`)
Overview, Reservations, Clients (CRM), Calendar, Apartments, Properties,
Rates, Statistics, Synchronisation, Notifications, Settings.
- Auth: bcrypt cost 12, hashed session tokens, httpOnly SameSite=Lax
  7-day cookie (`lib/auth.ts`); first-run owner setup permanently
  self-disabling under lock (`createFirstAdmin`); owner-only user
  management with last-owner guard + session revocation on
  deactivate/password reset (`app/api/admin/users/route.ts`).
- Roles: `owner` (Super Admin) / `admin` (Property Manager) / `staff`
  (Réception) — enforced per route: mutations owner+admin, reads all
  roles, users owner-only. CSRF same-origin check on admin mutations
  (`middleware.ts` + `lib/security.ts`), audit log on mutations
  (`admin_audit_logs`), zod validation, rate limits (login 10/15 min,
  booking 10/h, availability 60/min, events 120/min — `lib/ratelimit.ts`).
- Unit/property CRUD + archive (status), photo upload (magic-byte checked,
  5 MB, JPEG/PNG/WebP) stored base64 in DB, reorder/delete; seasonal
  pricing; calendar blocks (blocked/maintenance/manual_emergency);
  CSV export of reservations; settings allowlist (contact, GA4/Ads IDs,
  SMTP host/user/from/port, pending hold) — SMTP password env-only.
- Admin UI bodies are French; nav labels FR/AR/EN toggle only.

### CRM / automation (`lib/crm.ts`, `lib/notify.ts`)
- Clients aggregated from real bookings by normalized phone; returning
  guest (≥2 confirmed stays), history, communication journal (from
  `notification_logs`), admin-curated profile (preferences, internal
  notes, tags, language, follow-up date/note) in `crm_profiles`;
  follow-up-due admin alerts.
- Notifications with honest statuses (logged_only/queued/sent/failed).
  Email sends only when SMTP fully configured (hand-rolled SMTP client,
  STARTTLS/implicit TLS, AUTH LOGIN); flush is manual or piggybacked on
  booking creation. WhatsApp: **no Business API** — pre-arrival and
  post-stay messages are queued as ready text; admin sends via wa.me link
  and marks sent. Tomorrow arrival/departure admin alerts. All sweeps are
  on-read (admin overview/notifications GET), deduped by `dedupe_key`.

### Acquisition tracking (`lib/attribution.ts`, `lib/stats.ts`)
- First-touch attribution: channel (organic/paid/social/email/referral/
  direct/unknown), sanitized UTM source/medium/campaign, landing path
  (no query), referrer host (no full URL); bare "organic" claims without
  search evidence downgraded to unknown server-side. Stored on
  reservations + `analytics_events` (allowlisted events: landing/building/
  unit/guide/about views, availability search, form start, booking
  request, WhatsApp/phone clicks). No IP/UA/cookie-id stored.
- BI from actual records (`businessStats`): requests/confirmed/cancel
  rate, per-unit occupancy past/next 30 d + ADR, recorded revenue,
  avg stay/lead time, returning rate, source + attribution-channel mix,
  organic funnel; `visitors: null` honestly until real GA4.
- GA4 ready-to-connect (`components/Analytics.tsx`): loads only with a
  real measurement ID **and** explicit consent; placeholder renders
  nothing. No GA4/GSC/GBP access exists yet (per ORGANIC report).

### Data layer (`lib/db.ts`, `db/schema.sql`, `db/schema.postgres.sql`)
- Dual backend facade: Postgres (`pg`, pool max 10) when `DATABASE_URL`
  set, else SQLite (`node:sqlite`, WAL). One SQLite-flavoured SQL dialect
  translated for PG (`?`→`$n`, `datetime('now')`, INSERT OR IGNORE,
  RETURNING id). Schema + additive migrations run on DB open under
  advisory lock. 21 tables. Money = integer MAD; dates/timestamps = TEXT.
- Tests: 6 hand-rolled suites (`tests/run.ts`, `phase2-backend.ts`,
  `phase2-pg.ts`, `vision5.ts`, `organic.ts`, `seo-addendum.ts`),
  ~180 check/assert call sites; prior reports cite green runs. No CI
  config in repo, no coverage tooling, no e2e/browser tests.

---

## 2. Missing vs Ultimate prompt

| Ultimate area | State | Evidence / gap |
|---|---|---|
| Hybrid booking (instant-confirm + request) | **Missing** | Website always Pending (`lib/booking.ts` "Never auto-confirms"). No per-unit/per-channel instant-confirm rules, no payment-gated confirmation, no hold-with-deposit. Only staff `confirmNow` exists. This is deliberate today (iCal lag + unconfirmed unit map) — hybrid needs the channel/unit-map blockers solved first. |
| Payments | **Ledger only** | No gateway (no Stripe/CMI/PayZone/etc. in deps or code), no deposit/prepayment, no refund-to-card, no invoices, no tax/fee breakdown snapshot, no channel payout import. `online_future` method enum exists in schema as a placeholder only. |
| Channel sync | **iCal, manual, unconnected** | No channel manager/API, no scheduled sync, no price/availability/content push, no guest/message import. `external_reservations` holds only uid/dates/summary. Activation blocked on management inputs (unit map + URLs) per CHANNEL-MANAGEMENT doc. |
| Admin modules | **Partial** | Present: 11 modules above. Missing: housekeeping/turnover tasks, maintenance tickets (only a calendar block reason), finance/payouts page (payments embedded in reservation detail), promo codes, reviews management (rating snapshots are display-only, not editable), content/landing-page CMS, audit-log viewer UI (log is written, never shown), channel content mapping UI. |
| Roles OWNER/MANAGER/RECEPTION/MARKETING | **3 of 4, coarse** | `owner/admin/staff` only; DB CHECK constraint `role IN ('owner','admin','staff')` (`db/schema.postgres.sql`). **No MARKETING role.** Reception (`staff`) is read-everything (see §4) — no least-privilege scoping; no per-property scoping; no permission matrix beyond read vs mutate vs owner. |
| CRM / automation | **Lightweight** | Profile + follow-ups + manual WhatsApp queue exist. Missing: segments, campaigns/newsletter, abandoned-request recovery, loyalty/repeat-guest offers, automated sending (WhatsApp API / email journeys), review collection on own site, guest messaging inbox, task automation (cleaning/inspection). Automation is on-read only — nothing fires if nobody opens admin. |
| Spanish | **Absent** | `Lang = 'fr'\|'ar'\|'en'` everywhere (`lib/i18n/index.ts`, API zod enums, dict/policy/guide/about records, CRM language enum, Analytics copy, Sidebar). ES = new dict + policy/guide/about translations + `/es` route tree + hreflang/sitemap + error copy. Mechanical but wide. |
| Landing pages | **Partial** | Home/buildings/units/2 guides/about exist. No segment/campaign landings (family, business, long-stay, airport, near-beach/médina, event/seasonal), no landing builder; each new landing = code + 3 (4 with ES) translations + sitemap/keyword-map entry. |
| Acquisition tracking | **Strong base, not connected** | First-touch attribution + funnel + organic BI done. Missing: real GA4/GSC/GBP connection (blocked on access), server-side conversion import to Google Ads (Ads ID setting exists, unused for conversions), call/WhatsApp outcome reconciliation (clicks counted, outcomes manual), multi-touch (first-touch only), consent-mode integration beyond the banner. |

Also absent vs a full Ultimate scope: dynamic pricing/revenue rules
(seasonal table is manual), promo codes (deferred deliberately — prices
unconfirmed, VISION5 report §3), guest account/portal, online check-in/ID
collection, multi-currency display, API/webhooks for third parties.

---

## 3. Critical bugs / correctness risks (verified in code)

No crash-level bug was found by inspection; the items below are real
defects/risks with concrete triggers. (Live behaviour not re-tested.)

1. **iCal fetch follows redirects past the SSRF guard + unbounded body.**
   `lib/ical.ts` `syncChannel` validates the entered URL, then
   `fetch(guard.url)` with default redirect-following and `res.text()`
   with no size cap. A redirect to an internal address, DNS rebinding
   (hostname resolving private), or a multi-hundred-MB response are not
   stopped; only literal private hosts in the original URL are.
2. **SMTP credentials can go plaintext.** `lib/notify.ts` `smtpSend`:
   if the server doesn't offer STARTTLS (and port ≠ 465) it proceeds to
   `AUTH LOGIN` on the clear socket. A misconfigured/hostile SMTP host
   receives base64 credentials unencrypted. Should hard-fail without TLS.
3. **SMTP header injection surface.** `From:`/`To:` are interpolated raw
   from settings (`smtp_from`, admin-set, only length-checked in
   `app/api/admin/settings/route.ts`) and guest email. Admin-only input,
   but a CRLF in `smtp_from` breaks message structure; no validation.
4. **Public confirmation reference is only 24 bits.**
   `CTR-` + 3 random bytes hex (`lib/booking.ts` `newReference`).
   Confirmation page (`components/views/ReservationViews.tsx`) serves
   unit/dates/guests/total to anyone with the reference, with no rate
   limit found on that path. Enumeration is feasible at scale; treat
   reference as a weak bearer token. Lengthen + rate-limit.
5. **CSV formula injection.** `app/api/admin/export/route.ts` quotes
   fields but doesn't neutralize leading `= + - @`; guest name/requests
   are attacker-controlled and the export is opened in Excel by staff.
6. **Login user-enumeration timing.** `lib/auth.ts` `login` skips bcrypt
   when the email doesn't exist — measurable timing difference. No MFA,
   no breached-password check; password policy is length ≥10 only.
7. **CSRF check allows absent Origin** (`lib/security.ts`): deliberate
   (curl/health), relying on SameSite=Lax. Acceptable, but it is a
   single-layer defence for cookie-authenticated mutations; a token
   would be defence-in-depth.
8. **Attribution/events are client-claimed.** Organic claims are
   evidence-checked, but paid/social/referral labels and funnel events
   can be spoofed by any caller (rate-limited 120/min/IP only) —
   BI numbers are indicative, not billing-grade. Already honestly
   framed in `lib/stats.ts`; keep that framing.
9. **Quote is not snapshotted.** Only `total_mad` is stored; nightly
   breakdown, fees, discount and price-verified state at booking time
   are recomputed/lost. Admin can edit `total_mad` afterwards
   (`app/api/admin/reservations/[reference]/route.ts`). Disputes have
   no immutable price record.
10. **On-read automation gaps.** Pending expiry, arrival/departure and
    pre/post-stay sweeps, email flush and iCal sync all wait for a human
    request. If admin doesn't open the dashboard, guest messages queue
    silently and external calendars go stale — by design (no cron), but
    it caps reliability for Ultimate scope.

## 4. Security risks (posture)

Good: bcrypt-12, hashed sessions, httpOnly/Lax/Secure-in-prod cookie,
owner-only user admin + last-owner guard, session revocation, zod on
routes, settings allowlist, SMTP password env-only, CSP/HSTS/nosniff/
frame/referrer/permissions headers (`next.config.mjs`), public errors
don't leak conflicts/PII, photo magic-byte validation, staging noindex.

Risks:
- **Reception over-privilege:** `staff` can read *everything* via GET
  routes, including iCal import URLs + export tokens
  (`app/api/admin/units/route.ts` returns `u.*`;
  `app/api/admin/sync/route.ts` returns URLs + token), CRM internal
  notes/PII (`app/api/admin/clients/route.ts`), revenue stats, SMTP
  settings. iCal URLs are password-equivalent (CHANNEL-MANAGEMENT doc
  says so) yet readable by the lowest role. Also `staff` can mark
  WhatsApp messages "sent" and mark alerts read
  (`app/api/admin/notifications/route.ts` PATCH = any role).
- **Postgres TLS verification off:** `ssl: { rejectUnauthorized: false }`
  (`lib/db.ts` `openPool`) for external hosts — encrypted but not
  authenticated; MITM on the DB connection is not prevented.
- **In-memory rate limiter** (`lib/ratelimit.ts`): per-instance, resets
  on restart, useless across replicas; `clientIp` trusts last XFF hop
  (correct for Render, wrong if the proxy chain changes).
- **CSP allows `'unsafe-inline'`** script/style (Next bootstrap +
  inline styles) and `img-src https:` — XSS impact reduction is limited.
- **No audit-log UI / alerting:** `admin_audit_logs` written but never
  surfaced; failed logins audited, nobody notified.
- **Secrets hygiene in repo:** `.gitignore` covers `.env*`, `data/`,
  `*.db`; a local `data/centrico.db` + `backups/*.db` exist in the
  workspace (ignored, not tracked per gitignore). Backup script is
  SQLite-only; Postgres backup is a doc note (`scripts/backup.sh`).

## 5. DB limitations

- **Prisma schema is stale/decorative:** `prisma/schema.prisma` is not
  used (no prisma dep in `package.json`) and has drifted — missing
  `admin_sessions`, `unit_amenities`, `crm_profiles`,
  `analytics_events`, consent + attribution columns. Anyone following
  its header comment ("prisma migrate deploy") would lose tables.
  Schema truth is triplicated: `db/schema.sql`,
  `db/schema.postgres.sql`, plus DDL strings in `lib/db.ts`.
- **No DB-level overlap constraint:** double-booking prevention is
  application locking only. Direct SQL, a future second writer, or a
  channel-manager import bypassing `findConflicts` can create overlaps.
  Postgres could enforce with an exclusion constraint (needs real
  date/range types).
- **TEXT dates/timestamps, integer MAD:** no timezone-aware types, no
  currency column, no tax/fee line items; string comparison is load-
  bearing across the dialect translator.
- **Photos base64 in DB** (`unit_photos.data_base64`): inflates DB +
  backups, served through Node per request (`app/api/photos/[id]`,
  1-day cache, no CDN/ETag). Fine at 11 units; not at scale.
- **Guests duplicated per booking;** CRM identity = normalized phone
  string key. No unique guest, no merge tool; a changed number = new
  client. `crm_profiles` keyed by phone inherits this.
- **Full-table reads in app code:** `listClients` and `businessStats`
  load all reservations/events and aggregate in JS; availability is
  N+1 per unit. OK at current volume; will degrade linearly.
- **No retention/archival:** `analytics_events`, `notification_logs`,
  `sync_logs`, audit logs grow unbounded; no indexes beyond a handful
  (events by type/date, reservations by unit/dates/status).
- **Free-tier Postgres expiry** is a known operational cliff
  (DEPLOYMENT.md / memory: decide before 2026-12-31); SQLite fallback
  on ephemeral FS would lose data if `DATABASE_URL` ever drops.

## 6. Integration limitations

- Booking.com/Airbnb: iCal only, unconnected, manual trigger, dates-only,
  hours of lag; official APIs partner-only (researched, documented).
- WhatsApp: wa.me deep links + manual send queue; no Business API,
  no inbound webhook, no delivery receipts.
- Email: hand-rolled SMTP, single message/connection, no DKIM/SPF
  management in code, no bounce handling, flush manual/on-booking.
- Analytics/ads: GA4 consent-gated and ID-pending; Google Ads ID stored
  but no conversion upload; no GSC/GBP API; no Meta pixel/CAPI.
- Maps: Google Maps iframe embed only (CSP frame-src); no Places API.
- No webhooks/API keys for third parties; no calendar-manager, PMS,
  pricing-tool, or accounting integration points exist yet.

---

## 7. Recommended phased improvements (file-level)

**Phase 0 — harden what exists (days, no new scope)**
1. Role-scoped reads: strip `ical_*`/`ical_export_token`/`audit_note`
   from staff responses (`app/api/admin/units/route.ts`,
   `app/api/admin/sync/route.ts`); restrict clients/stats/settings GET
   by role; notifications PATCH manual-sent → owner/admin.
2. iCal fetch: `redirect: 'manual'` + re-validate each hop, response
   size cap, content-type check (`lib/ical.ts`, `lib/security.ts`).
3. SMTP: require TLS before AUTH (`lib/notify.ts` `smtpSend`); validate
   `smtp_from` as email, reject CRLF (`app/api/admin/settings/route.ts`).
4. Longer booking reference (≥8 bytes) + rate-limit confirmation
   lookups (`lib/booking.ts` `newReference`,
   `components/views/ReservationViews.tsx`).
5. CSV formula-injection neutralization (`app/api/admin/export/route.ts`);
   constant-time login (dummy bcrypt) in `lib/auth.ts`.
6. Postgres TLS: verify CA where provider allows (`lib/db.ts` `openPool`);
   delete or regenerate `prisma/schema.prisma` to end drift confusion.
7. Snapshot quote breakdown on reservation (new JSON column via
   `lib/db.ts` migration + both `db/schema*.sql`).

**Phase 1 — operational backbone (before any hybrid/instant)**
8. Scheduler (Render cron / external ping with secret): iCal sync,
   pending expiry, notification sweep, email flush — replacing on-read
   triggers (`lib/ical.ts`, `lib/notify.ts`, new `app/api/cron/*`).
9. Roles v2: add `marketing` (DB CHECK migration in `db/schema*.sql` +
   `lib/db.ts`, `lib/auth.ts` role type, `app/api/admin/users/route.ts`,
   `components/admin/UsersSection.tsx`, Sidebar) with a real permission
   matrix (marketing: stats/CRM-read/content; reception: reservations/
   calendar/notifications; manager: +units/pricing/sync; owner: all).
10. Audit-log viewer + failed-login/sync-failure alerting
    (new `app/admin/audit`, reads `admin_audit_logs`).
11. Housekeeping/maintenance task module (new tables + admin page;
    auto-create turnover task on check-out in `decideReservation`).
12. Connect GA4/GSC/GBP once access lands (`components/Analytics.tsx`
    already consent-ready); Ads conversion import from confirmed
    reservations (`lib/stats.ts` attribution already stored).

**Phase 2 — revenue features (need management decisions first)**
13. Channel manager decision + integration (only after unit map signed
    off; replaces/augments `lib/ical.ts`; `external_channels.sync_method`
    already anticipates `channel_manager`/`api`).
14. Hybrid booking: per-unit instant-confirm rules gated on channel
    freshness + verified price (+ deposit if payments land)
    (`lib/booking.ts` `createBookingRequest`, unit settings in
    `app/admin/appartements`).
15. Online payments: gateway choice for Morocco (CMI/PayZone/Stripe
    availability to confirm commercially), deposit + balance, refund
    API, invoice PDF (`lib/booking.ts` payments, new `lib/payments/*`,
    webhook route with signature verification + idempotency keys).
16. Promo codes + direct-booking offers (only on verified prices;
    `lib/booking.ts` `quotePrice`, new `promo_codes` table, admin UI).
17. CRM automation: segments, abandoned-request + repeat-guest
    campaigns, WhatsApp Business API sending (replacing manual queue in
    `lib/notify.ts`), review collection.

**Phase 3 — growth surface**
18. Spanish (`es`): extend `Lang` + dicts (`lib/i18n/*`), `/es` route
    tree mirroring `app/en`, API zod enums, sitemap/hreflang, CRM +
    Analytics + Sidebar copy. Do after Phase 1 role work to avoid
    touching the same files twice.
19. Segment landing pages (family/business/long-stay/airport) as
    data-driven templates reusing `components/views/`, keyword-mapped
    in `lib/seo-keywords.ts`, attribution landing-path already tracked.
20. Scale hygiene: move uploaded photos to object storage/CDN
    (`app/api/photos/[id]` → signed URLs), SQL-side aggregation for
    `lib/stats.ts`/`lib/crm.ts`, event/log retention job, Redis-backed
    rate limiting if multi-instance, CI running the 6 test suites +
    a Postgres-backed run (`tests/phase2-pg.ts`).

**Blockers that are not code:** physical-unit map + iCal URLs, verified
prices/specs, domain launch (centrico.ma), GA4/GSC/GBP access, Postgres
paid-vs-Neon decision, payment-gateway commercial choice. Ultimate
features 13–16 should not start before these land — building them on
unverified inventory/prices would break the platform's honesty rules.
