# CENTRICO VISION 5.0 — Technical discovery audit (2026-12-12)

Backup before any edit: `~/workspace/backups/centrico-pre-vision5-2026-12-12.tar.gz`
(63 MB, excludes node_modules/.next). Baseline suites before changes:
`npm test` 19/19, `npm run test:phase2` 63/63.

Read first: APARTMENT-AUDIT-PERF (static WebP, no runtime transcoding,
booking P1/P2, LH C4 54 / C12 63 local), VISION3-REPORT, MOTION-REPORT,
SECOND-AUDIT. This audit does not re-litigate those; it maps what exists
against the Vision 5.0 spec and names only genuine gaps.

## Architecture (confirmed in code)

- Next.js 15.5 / React 19, App Router, server components + client islands.
  FR unprefixed, AR `/ar` (RTL), EN `/en`; middleware stamps lang/dir and
  sets `X-Robots-Tag: noindex` on every non-centrico.ma host (staging).
- DB: dual-backend facade `lib/db.ts` — Postgres (`pg`, pool max 10) when
  `DATABASE_URL` set, SQLite (`node:sqlite`, serialized queue) locally.
  One SQL dialect translated for PG; schema + additive migrations run on
  DB open under an advisory lock. Transactions: PG client + `FOR UPDATE`
  row locks; SQLite `BEGIN IMMEDIATE`.
- Booking `lib/booking.ts`: pending → admin approve/reject/cancel →
  check-in/out → completed, expired pendings auto-released (on-read
  sweep), transactional overlap check (confirmed + unexpired holds +
  blocks + external iCal), duplicate guard on digit-normalized phone,
  consent recorded with policy version, pay-on-arrival payment records
  (due/payment/refund, refunds negative, status derived).
- Admin: bcrypt (cost 12), hashed session tokens, httpOnly SameSite=Lax
  cookie (7 d), roles owner/admin/staff enforced per API route
  (mutations owner/admin, reads all roles), audit log on mutations,
  login rate limit 10/15 min/IP (last XFF hop trusted).
- iCal `lib/ical.ts`: per-unit Booking/Airbnb import URLs (admin-entered,
  none configured), export token feed, sync logs, conflict detection.
  Not connected — correctly, no credentials/unit map exist.
- Notifications `lib/notify.ts`: honest statuses logged_only/queued/
  sent/failed; SMTP only when fully configured (password in env);
  tomorrow arrival/departure admin alerts, deduped.
- SEO: sitemap with hreflang alternates, canonicals to centrico.ma,
  JSON-LD per department, OG, robots disallowing admin/api/confirmation.
  Analytics: dataLayer pushes only, placeholder IDs, nothing loads.
- Images: 424 pre-generated static WebP variants, optimizer disabled,
  7-day cache + SWR. CSP + nosniff/frame/referrer/permissions headers.

## Genuine gaps vs Vision 5.0 spec (build list)

1. **CRM absent.** `guests` rows are per-booking duplicates; no profile
   aggregation by normalized phone, no preferences/internal notes/
   follow-up reminders, no clients UI. Communication history exists in
   `notification_logs` but is not joined per guest.
2. **BI thin.** Overview has counts, month occupancy, recorded revenue,
   cancellation rate. Missing: per-unit occupancy/ADR, source mix,
   lead time, average stay, repeat-guest rate, internal conversion
   events (availability searches → requests), honest "visitors
   unavailable without GA4" labelling in a stats view.
3. **No user management.** Roles exist but there is no way to create a
   Property Manager (admin) or Reception (staff) account, deactivate
   one, or reset a password — Super Admin (owner) function missing.
4. **Automation partial.** No pre-arrival guest message, no post-stay
   review request, no follow-up-due alerts, no manual-send queue UI
   (WhatsApp deep link + "sent manually" marking) in notifications.
5. **No local guide / llms.txt.** Target themes (appartement meublé
   Tanger, location courte durée, شقق مفروشة طنجة…) have no dedicated
   original content page; AI-discovery file absent.
6. **Security hardening:** no CSRF origin check on admin mutations
   (SameSite=Lax is the only layer); iCal import fetches admin-entered
   URLs server-side with no SSRF guard (private/localhost targets);
   no HSTS header.
7. **Admin strings FR-only** (nav at minimum can be FR/AR/EN).
8. **Promotions/reviews:** seasonal pricing already carries
   discount_percent + weekend price (= promotions mechanism); sourced
   rating snapshots are displayed but not editable in admin UI
   (fields exist in DB). Promo codes do not exist — deferred with
   reason (pricing truth unconfirmed; codes on unverified prices
   would invent commercial terms).

## Confirmed NOT gaps (do not rebuild)

Booking state machine + overlap prevention + approval + pay-on-arrival;
unit/property CRUD, photo upload/reorder/delete, seasonal pricing,
calendar blocks, CSV export; FR/AR/EN public completeness + RTL;
structured data matching visible content; rate limiting on public
endpoints; audit logs; backup script (SQLite) + documented pg_dump;
design system + motion + reduced-motion; static WebP performance fix.

## Risks / limits (honest)

- Render free: cold starts, single instance, in-memory rate limiter
  (resets on restart, not multi-instance safe).
- Free Postgres expires 2027-01-10; decision by 2026-12-31.
- Photos uploaded via admin live as base64 in DB (5 MB cap each) —
  fine at this scale, watch DB size; static media is in repo (53 MB).
- `force-dynamic` everywhere: correct for live DB state, costs TTFB.
- iCal, when connected, is delayed (hours) and dates-only; double
  booking window remains — admin approval is the real guard.
- No cron: sweeps run on-read (admin overview/notifications, booking).
  Guest messages therefore queue when admin next opens the panel —
  labelled as such, never claimed as instant automation.
- Scalability: 11 units, low traffic — current stack is ample; the
  first real bottleneck is the free instance, not the code.
