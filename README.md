# CENTRICO HOSPITALITY — Direct Booking Platform (Phase 2)

Direct-booking system for Centrico Hospitality, Tangier: trilingual public
website, real availability/booking engine, secure admin dashboard, WhatsApp
booking channel, notification center, iCal channel-sync module.

**Staging:** https://centrico-platform.onrender.com (Render free web service,
Frankfurt). Production `centrico.ma` is NOT connected — domain linking is the
last step, after client approval/deposit/verified inventory.

## Verified facts only
2 properties (CENTRICO 1 Idrissia, CENTRICO 2 Bendiban), 17 **provisional**
units (`verified=0`), indicative prices only where known (C1 685 / C2 629 /
C4 679 MAD, `price_verified=0`; other units have no price and show
«Selon les dates»). WhatsApp +212 6 60 02 11 17. Payment at arrival only.
Check-in 14:00–23:00, check-out 08:00–12:00. Nothing is invented: no fake
reviews, stock, prices or integrations.

## Run locally
```bash
npm install --no-audit
npm run dev        # http://localhost:3000  (admin: /admin → first-run setup)
npm test           # 19-scenario suite (temp DB)
npm run test:phase2  # 48-scenario Phase 2 backend suite
npm run build && npm start
npm run backup     # SQLite backup (local backend only)
```
Seed-on-boot creates the 2 properties + 17 provisional units and **never**
creates an admin: the first admin is created at `/admin/setup` (first run
only, then permanently disabled), or via `npm run seed` with
`ADMIN_EMAIL`/`ADMIN_PASSWORD` env vars.

## Architecture
- Next.js 15 + TypeScript (App Router), server components + API routes.
- **Trilingual:** FR unprefixed (`/`, `/appartements/…`), AR `/ar/…` (RTL,
  `lang=ar-MA dir=rtl`), EN `/en/…`. Sitemap with hreflang alternates.
- **Database:** async dual-backend facade (`lib/db.ts`). `DATABASE_URL` set →
  PostgreSQL via `pg` (staging/production); unset → SQLite (`node:sqlite`,
  local dev + tests). Schema/migrations apply automatically on DB open,
  idempotently; seed-on-boot is advisory-locked on Postgres.
- **Reservation statuses:** Pending → Approved / Rejected / Cancelled /
  Expired; Approved → Checked-in → Checked-out → Completed. Invalid
  transitions are rejected; full status history is recorded. Requests never
  auto-confirm; pending holds expire after a configurable window
  (default 24 h, Admin → Paramètres).
- **Payments:** payment records (payment/refund, method, date, note);
  `payment_status` = unpaid / partially_paid / paid_at_arrival / refunded.
  Approval/check-in never mark a booking paid — payment is recorded at
  arrival. Balance = total − net paid.
- **Double-booking prevention:** availability rechecked inside transactions
  at submit and at approval, serialized per unit (Postgres
  `SELECT … FOR UPDATE`); concurrent overlapping requests/approvals cannot
  both succeed.
- **Notifications:** notification center in admin (pending count, unread
  alerts, sync failures, tomorrow arrivals/departures). Email is
  **log-only until SMTP is configured** (Admin → Paramètres:
  host/port/user/from + `SMTP_PASSWORD` env var); statuses are honest:
  `logged_only` ≠ sent, `queued`, `sent` (SMTP accepted), `failed`.
- **Channel sync:** per-unit Booking.com + Airbnb iCal import URLs entered by
  admin, plus a per-unit iCal export URL to give the platforms. iCal is
  delayed and dates-only — NOT real-time. **Booking.com and Airbnb are NOT
  connected yet** (no export URLs provided). Official channel manager/API is
  the documented upgrade. No scraping, ever.
- **Photos:** admin upload stored in DB, served via `/api/photos/<id>`,
  reorder/delete in Admin → Appartements.
- **WhatsApp:** prefilled deep links (floating, per-apartment, confirmation).
  A WhatsApp message is not a confirmed reservation; admin registers it
  centrally. No WhatsApp Business API is configured — nothing auto-sends.
- **Security:** bcrypt passwords, hashed session tokens, RBAC
  (owner/admin/staff), rate limiting on public endpoints, zod validation,
  audit logs, security headers + CSP, guest PII/internal notes/iCal tokens
  never exposed on public pages/APIs. Moroccan Law 09-08 / CNDP: collect
  only booking-necessary data; client completes CNDP formalities pre-launch.

## Persistence warning
Staging runs on a **free Render Postgres created 2026-12-11 that expires
2027-01-10** (deleted ~2027-01-24 after grace) unless upgraded
($6/mo) or migrated to Neon free. **Decision deadline: 2026-12-31.**
See `DEPLOYMENT.md` and `docs/persistence-options.md`.

## Docs
- `TESTING-REPORT.md` — the 12 E2E tests, suites, security checks, evidence.
- `AUDIT.md` — audit, missing data, integration status.
- `DEPLOYMENT.md` — staging/production, env vars, persistence, backups.
- `ADMIN-MANUAL.md` — administrator guide (FR) + first-run setup.
