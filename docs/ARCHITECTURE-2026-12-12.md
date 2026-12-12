# Architecture, schema, ownership (2026-12-12)

## Stack
Next.js 15 (App Router) + React 19, TypeScript, zero heavy client
libraries (motion = CSS + IntersectionObserver, reduced-motion safe).
PostgreSQL in staging/production (`DATABASE_URL`), SQLite locally —
one async facade (`lib/db.ts`) translates a single SQL dialect and runs
additive, idempotent migrations on boot under an advisory lock.
Static pre-generated WebP images (no runtime transcoding).

## Modules
- `lib/booking.ts` — state machine, transactional overlap prevention,
  pricing/seasonal quotes, payments, dashboard aggregates, photos.
- `lib/notify.ts` — notification log with honest delivery statuses,
  SMTP client (env password), on-read automation sweep (arrival/
  departure alerts, pre-arrival + post-stay guest message queue,
  CRM follow-up alerts; all deduped).
- `lib/crm.ts` — clients aggregated by normalized phone + profiles.
- `lib/stats.ts` — BI from actual records + internal funnel events.
- `lib/ical.ts` — Booking/Airbnb iCal import/export + conflicts.
- `lib/auth.ts` — bcrypt, hashed session tokens, RBAC.
- `lib/security.ts` — CSRF origin check, iCal SSRF guard.
- `lib/i18n/` — FR/AR/EN dictionaries, policy + guide content.

## Schema (additive only; see db/schema*.sql)
properties, accommodation_units, unit_photos, amenities/unit_amenities,
guests, reservations (+status history), availability_blocks,
seasonal_prices, payments, external_channels/reservations, sync_logs,
admin_users/sessions/audit_logs, notification_logs, settings,
crm_profiles (Vision 5), analytics_events (Vision 5, no PII).

## Deployment / env / backup
See DEPLOYMENT.md. Env: `DATABASE_URL`, `DATABASE_PATH`,
`DATABASE_SSL`, one-time `ADMIN_EMAIL`/`ADMIN_PASSWORD` (remove after
seed), `SMTP_PASSWORD` (only when SMTP configured). GA4/Ads IDs are
admin settings and stay placeholders until real IDs are provided —
nothing loads before then. Backup: `npm run backup` (SQLite);
Postgres: scheduled `pg_dump` + restore drill (free tier has no
backups — decision by 2026-12-31, expiry 2027-01-10).

## Ownership / no lock-in
Standard open stack, no proprietary services in the code path: the app
runs on any Node host with Postgres or SQLite; data exports via CSV
(admin) and pg_dump; content/photos are files in the repo/DB. Moving
hosts = move repo + database + env vars. Domain centrico.ma and the
Booking/Airbnb/GA4 accounts remain management's to provide.
