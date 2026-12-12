# CENTRICO Ultimate — Backend Implementation Report (2026-12-12)

Scope: backend lane only. Frontend i18n/views/public routes were not edited
(another lane owns ES/design); two minimal new admin pages were added
(`/admin/paiements`, `/admin/marketing`) reusing the existing admin shell.
Backup before work: `~/workspace/backups/centrico-pre-ultimate-2026-12-12.tar.gz`.

**Guardrail held:** admin approval + pay on arrival remain the live
default. Instant booking and online payment are complete, tested,
**disabled-by-default** capabilities behind owner-controlled feature
flags. No real provider credentials exist; the only provider implemented
is a clearly-labelled mock/test one. Nothing here was tested with real
money or real channel data, and nothing claims otherwise.

## 1. Hardening (audit §3/§4 items)

- **Role-scoped reads:** reception (`staff`) no longer receives iCal
  import URLs / export tokens / audit notes (`GET /api/admin/units`),
  CRM clients/internal notes (`/api/admin/clients` is manager+),
  revenue aggregates (overview redacts, `/api/admin/stats` refuses
  staff), SMTP settings, or the sync surface. Reservation detail strips
  `internal_notes` + payment ledger for reception. WhatsApp
  "mark manual sent" is manager+ (audit recommendation).
- **iCal SSRF:** `fetchIcalSafely` follows redirects manually (max 3),
  re-validates the SSRF guard on every hop, caps the body at 2 MB while
  streaming, rejects HTML/JSON error pages, requires `BEGIN:VCALENDAR`.
  URL guard widened (CGNAT, benchmarking, documentation ranges,
  non-decimal IPv4 spellings) and now also enforced at **save** time in
  `PATCH /api/admin/units/[id]`.
- **SMTP:** AUTH is refused on a plaintext socket — implicit TLS (465)
  or STARTTLS required. Single escape hatch `SMTP_ALLOW_PLAINTEXT=1`,
  ignored in production (local test servers). `smtp_from` must be a bare
  email; host/user reject CR/LF (header injection), validated in
  settings API and again in the SMTP client.
- **Confirmation reference:** 24-bit → **64-bit** (`CTR-<16 hex>`),
  existing references keep working. New rate-limited lookup API
  `GET /api/confirmation?reference=` (30/min/IP); the lookup helper
  accepts an IP budget.
- **CSV formula injection:** `csvCell` neutralizes leading `= + - @`
  (and tab/CR) before quoting in the reservations export.
- **Login timing:** dummy bcrypt compare for unknown emails.
- **Postgres TLS:** external hosts always SSL; verification on with
  `DATABASE_SSL_CA` (PEM) or `DATABASE_SSL=verify` /
  `sslmode=verify-full`; without a CA it stays encrypted-but-unverified
  with a boot warning, so Render's external endpoint keeps working.
  Internal hostname/localhost: no SSL. Documented in DEPLOYMENT.md.

## 2. Roles v2

`owner`=OWNER, `admin`=MANAGER, `staff`=RECEPTION, **`marketing`=MARKETING**
(new). Single permission matrix in `lib/permissions.ts`, enforced
server-side in every admin route via `requirePermission`.
Marketing: leads/campaigns/analytics read + campaign management; **no**
reservation read/mutation, pricing, revenue, or guest PII. Manager:
operations/pricing/sync/payments; **not** user management or flag flips.
Owner: everything. DB CHECK widened on both backends; user admin API
accepts the new role.

## 3. Hybrid booking architecture

- `feature_flags` table seeded **OFF**: `instant_booking_enabled`,
  `online_payment_enabled`, `deposit_enabled`. Read: all admin roles;
  write: owner only, audited (`/api/admin/flags`).
- New statuses **AWAITING_PAYMENT** and **NO_SHOW** (state machine,
  labels, expiry sweep, conflict holds, admin decisions
  `no_show`/`awaiting_payment`/`back_to_pending`).
- Instant path in `createBookingRequest` fires **only** when flag ON +
  availability verified inside the unit-row-locked transaction +
  `priceVerified` with a priced total + rules pass (capacity, min-stay,
  channel-sync freshness when iCal URLs exist) + payment satisfied:
  pay-on-arrival terms → `CONFIRMED`; deposit/full required + usable
  provider → `AWAITING_PAYMENT` + payment intent (webhook confirms,
  expiry frees dates); deposit required but **no provider → manual
  pending fallback** (never an unpaid instant confirmation).
  Flags OFF = manual pending exactly as before (existing suites prove it).
- **Alternative-unit offer** fields + admin flow
  (`offer_alternative` checks capacity/conflicts; `accept_alternative`
  re-checks under both unit locks and moves the booking; offer surfaced
  on the public confirmation lookup).
- **Quote snapshot** persisted (`quote_snapshot_json`: nightly breakdown,
  cleaning, subtotal, discount, add-ons, total, priceVerified, mode,
  cancellation rules) — disputes now have an immutable price record.
- **Promo codes + add-on services**: models, server-side validation/
  pricing (promo discounts only a priced quote; used-count incremented
  in-transaction), admin CRUD `/api/admin/promos`, `/api/admin/addons`
  (catalogue starts empty — no invented prices). Booking API accepts
  `promoCode`, `addons`, `marketingConsent`.
- **Cancellation rules config** (settings: free days, late %, no-show %;
  neutral 0 defaults until management sets policy). Fees computed and
  recorded in history on cancel/no-show; never auto-charged.
- Transactions/locks unchanged and shared by instant + manual paths;
  double-booking tests cover instant-confirmed dates.

## 4. Payment system architecture

- `payment_intents` (deposit/full/balance/arrival, idempotency key,
  expiry), ledger `payments` extended (intent/provider refs, `online`
  method), balances + `deposit_paid`/`paid_online` payment statuses
  (booking status and payment status stay separate), refund records
  (manual + webhook), `receipts` with numbered printable view
  (`/api/admin/payments/receipts/[id]?format=html`; issued for manual
  and online payments/refunds, idempotent per payment).
- Provider adapter interface (`lib/payment-intents.ts`) + **mock/test
  provider only**, labelled everywhere, disabled in production unless
  flag ON + webhook secret configured — and even then moves no real
  money. Research recommendation stands: CMI-platform acquirer /
  PayZone / ChariPay after a merchant contract; **Stripe unavailable
  in Morocco**. Declaring a real provider in env without an implemented
  adapter reports exactly that instead of pretending.
- Webhook `POST /api/payments/webhook/[provider]`: HMAC-SHA256 over the
  raw body (`x-payment-signature`, env secret, constant-time compare),
  idempotency via `UNIQUE(provider,event_id)` (bad-signature deliveries
  are logged without burning the event id, so provider retries work),
  amount/currency/intent checked server-side, every outcome recorded in
  `payment_webhook_events`. Paid-but-flag-turned-off bookings return to
  PENDING for the admin decision.
- Admin Payments module: API `/api/admin/payments` + page
  `/admin/paiements` (provider/flag state, totals, intents, balances,
  receipts).

## 5. Channel sync architecture

- `sync_jobs` (manual/scheduled/api triggers, attempts, backoff
  5/30/120 min, next-retry), `sync_alerts` (failure/conflict alerts with
  acknowledgement), existing `sync_logs` kept. Manual trigger unchanged
  in spirit (now job-recorded).
- Scheduled sync: `POST /api/cron/sync` protected by `CRON_SECRET`
  (timing-safe compare; **disabled 503 when unset**). One call expires
  holds, retries due jobs, syncs configured units, runs
  notification/automation sweep, flushes SMTP queue.
- Mapping-completeness checks (`lib/channel.ts`, in sync API): per-unit
  Booking/Airbnb URL + listing-ref presence and what's missing — the
  checklist that must clear before sync (or instant) can be trusted.
- iCal remains the only real sync; no API/channel-manager sync is
  simulated. Beds24 remains the cheapest true-API option per research.

## 6. Overview, Marketing, automation

- Overview API: arrivals/departures **today** (Casablanca), pending
  requests list, awaiting-payment/no-show counts, occupancy today +
  month, revenue (manager+ only), flag state.
- Marketing module: API `/api/admin/marketing` + page
  `/admin/marketing` — leads by channel/campaign, recent leads **without
  guest PII**, declared UTM campaigns (`marketing_campaigns`, CRUD)
  joined to observed attribution, funnel + conversion. Visitors stay
  honestly `null` without GA4.
- Automation queue (`automation_jobs`, logged): acknowledgment for fresh
  pendings (wa.me manual queue / SMTP-if-configured, never claimed
  sent), **abandoned follow-up only with explicit marketing consent**
  (no-consent jobs logged `skipped`, no message queued),
  returning-guest promo **suggestion to admin** (never auto-sent).
  Marketing consent fields on reservations + CRM profiles; booking API
  accepts explicit opt-in. WhatsApp remains wa.me/manual; email remains
  SMTP-if-configured, both honestly labelled.

## 7. DB migrations

Additive/safe on both backends, run on DB open (`lib/db.ts`):
11 new tables, additive columns, CHECK widening (SQLite table rebuilds
with full-column DDL so no data drops; Postgres constraint swap via
`pg_constraint` inspection, idempotent), flags seeded OFF.
`db/schema.sql` + `db/schema.postgres.sql` updated for fresh installs;
`prisma/schema.prisma` brought back in sync as a documentation mirror
(header now warns it is not the runtime truth and `prisma migrate`
must not be run against live DBs). Verified against a copy of the
local DB (11 units, owner preserved, flags OFF) and the legacy-DB
migration test in phase2.

## Tests

- New `tests/ultimate.test.ts` (`npm run test:ultimate`): **43 pass** —
  flags OFF default, manual default, instant blocked unverified /
  confirmed verified / deposit-without-provider fallback /
  awaiting-payment + signed webhook confirm + deposit_paid, bad
  signature + amount mismatch rejection, webhook idempotency, intent
  idempotency, flags-OFF intent refusal, roles matrix, marketing role
  DB check, CSV/iCal-SSRF/redirect/body/HTML, SMTP plaintext refusal
  (credentials never on wire), promo+add-on pricing, alternative
  offer/accept, cancellation/no-show fees, sync jobs/retry/mapping/
  alerts, consent-gated automation, marketing PII absence, receipts.
- Existing suites all green: run 19, phase2-backend 63, vision5 17,
  organic 21, seo-addendum 42. Two assertions updated for intentional
  hardening (reference length regex ×2, SMTP plaintext opt-in in the
  fake-SMTP test). `test:pg` needs a Postgres `DATABASE_URL` (not run).
- `tsc --noEmit` + `npm run build`: green (build initially collided with
  a concurrent frontend-lane build sharing `.next`; rerun serialized
  passed, including /es routes and the new admin/API routes).

## Blocked / remains (not code)

- Management decisions: enable instant/deposit/online at all; deposit %;
  cancellation/no-show policy numbers; promo/add-on catalogue + prices.
- Verified prices per unit (instant + charging gate) and physical-unit
  map + iCal URLs (sync + instant freshness gate).
- Merchant contract + KYB (acquirer/PayZone/ChariPay) and the provider's
  webhook spec before a real adapter can be implemented/tested.
- `CRON_SECRET` + a scheduler to call `/api/cron/sync`; GA4 ID for real
  visitor numbers; Postgres CA (`DATABASE_SSL_CA`) for verified TLS;
  domain launch (centrico.ma) before acquirer site review.
- Frontend wiring (other lane): flag toggles UI, promo/add-on pickers on
  the booking form, alternative-offer guest surface, sidebar entries for
  Paiements/Marketing, marketing-role nav scoping.
