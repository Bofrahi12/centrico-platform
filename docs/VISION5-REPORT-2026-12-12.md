# CENTRICO VISION 5.0 — Report (2026-12-12)

Live: https://centrico-platform.onrender.com · Repo: `Bofrahi12/centrico-platform`
(main, curated push + secrets scan) · Deployed commit: **b87c644**
(this report's live-verification section landed in a follow-up docs
commit) · Backup before work:
`~/workspace/backups/centrico-pre-vision5-2026-12-12.tar.gz`.
Quality target framed as 50,000–80,000+ MAD equivalent scope — not a
valuation claim. Nothing invented; no fake integrations/reviews;
admin credentials untouched; staging noindex kept.

## Per phase

**1. Technical discovery audit** — `docs/VISION5-AUDIT-2026-12-12.md`:
architecture confirmed, 8 genuine gaps named, risks/limits honest
(free instance, in-memory rate limiter, base64 photos, force-dynamic).
Existing confirmed: booking/admin/iCal/SEO/design systems not rebuilt.

**2. Luxury design** — no redesign (Vision 3 + motion + WebP fix already
deployed and phone-verdict pending). Screenshots actually viewed:
home 360/390/430/1440, Centrico 12 at 390, guide 390, admin Clients +
Statistiques desktop. No overflow/broken images seen; hero caption
clips at the right edge on 390 during slideshow (pre-existing, minor).
Equal 11-unit template preserved.

**3. Admin gaps** — Implemented: user management (owner-only create
Property Manager/Réception, deactivate, role, password reset with
session revocation, last-owner guard) in Paramètres; CRM + Statistiques
pages; WhatsApp manual-send queue; FR/AR/EN nav toggle. Already existed
(confirmed): unit/property CRUD + archive (status), photos/galleries,
descriptions, amenities, capacities, seasonal prices/promotions
(discount %/weekend/min-stay), availability blocks, booking
confirm/reject/etc., customer info, history, CSV export. Sourced rating
snapshots display-only in admin (edit deferred — values must come from
a fresh platform check, not free typing). Promo codes deferred:
prices unconfirmed, codes would invent commercial terms.

**4. Booking** — confirmed complete, unchanged: statuses + valid
transitions, transactional overlap prevention (unit row lock),
admin approval, pay on arrival, no online payment, calendar-only
availability wording, confirmation from DB record only.

**5. Channel management** — researched official Airbnb/Booking routes
(partner-only APIs, iCal limits) in
`docs/CHANNEL-MANAGEMENT-2026-12-12.md` with manual workflow +
activation checklist. No credentials exist; nothing simulated.

**6. CRM** — `/admin/clients` + `/api/admin/clients`: profiles from real
bookings merged by normalized phone, returning-guest detection,
history, communication journal, preferences/internal notes/tags/
language, follow-up reminders (+ admin alert when due). New additive
`crm_profiles` table. No new guest PII collected.

**7. SEO + GEO** — original Tangier guide FR/AR/EN (`/guide-tanger`)
targeting appartement meublé/location courte durée, luxury furnished
apartment Tangier, شقق مفروشة طنجة; sitemap + hreflang + footer link;
`public/llms.txt` for AI discovery with honest facts. Structured data
unchanged (= visible content). No fake reviews/backlinks. Staging
noindex verified in headers.

**8. Multilingual** — public complete incl. guide; admin nav FR/AR/EN
toggle (persisted), role labels; admin page bodies remain FR (stated).

**9. Performance/mobile** — no heavy additions: guide is a static-copy
page (127 kB first load, same as policy pages), admin pages are
admin-only bundles, events endpoint is a tiny beacon. Reduced-motion
and static WebP untouched. Lighthouse not re-run this pass (previous:
C4 54 / C12 63 local, proxy-distorted); no perf regression expected —
stated, not claimed as measured.

**10. Security** — CSRF same-origin check on all admin mutations
(middleware, 403 foreign Origin, tested), iCal SSRF guard (https public
hosts only, tested), HSTS header added. Confirmed existing: bcrypt,
hashed sessions, RBAC per route, zod validation, rate limits, audit
logs, env-only secrets, no PII in public responses/events.

**11. Analytics/BI** — `/admin/statistiques` + `/api/admin/stats` from
actual records: requests/confirmed/cancellation rate, per-unit
occupancy (past/next 30 d) + ADR, recorded revenue, avg stay/lead
time, returning rate, source mix, internal funnel (availability
searches, booking requests, WhatsApp/phone clicks via allowlisted
no-PII events). Visitors explicitly unavailable without real GA4.

**12. Automation** — sweep extended: pre-arrival guest message +
post-stay review request queued (WhatsApp logged_only with wa.me
deep link + mark-sent; email only when SMTP configured), CRM
follow-up alerts; all deduped, failure/status honest in the journal.
Existing: approval/rejection/expiry/arrival/departure notifications.
No auto-send claimed anywhere.

**13. QA** — `npm test` 19/19, `test:phase2` 63/63, new
`test:vision5` 17/17, `tsc --noEmit` clean, production build green.
Local prod QA: public pages 200 FR/AR/EN + guide + llms.txt, admin
APIs 200 owner / 401 unauthenticated, staff read-only enforced
(clients PATCH 401, users 401), last-owner guard 409, foreign-Origin
PATCH 403, HSTS + noindex headers present. Screenshots viewed (above).
Not tested: live Postgres migration (additive CREATE TABLE IF NOT
EXISTS, same pattern as prior phases — verified on live boot after
deploy), real SMTP/WhatsApp delivery (not configured), user phone.

**14. Documentation** — this report + audit, CHANNEL-MANAGEMENT,
API-2026-12-12, ARCHITECTURE-2026-12-12 (schema/env/backup/ownership),
ADMIN-MANUAL Vision 5 section. Existing DEPLOYMENT/TESTING docs kept.

## Files changed (main)
New: `lib/crm.ts`, `lib/stats.ts`, `lib/security.ts`,
`lib/i18n/guide.ts`, `app/admin/clients|statistiques/page.tsx`,
`app/api/admin/clients|stats|users/route.ts`, `app/api/events/route.ts`,
`app/guide-tanger` (+ar/en), `components/admin/UsersSection.tsx`,
`public/llms.txt`, `tests/vision5.ts`, docs ×5.
Changed: `lib/db.ts` (additive tables), `lib/notify.ts` (sweep),
`lib/ical.ts` (SSRF guard), `middleware.ts` (CSRF), `next.config.mjs`
(HSTS), notifications API+page (manual queue), Sidebar (nav+i18n),
parametres (users), TrackLink + availability/bookings (events),
sitemap, Chrome footer, db schemas, package.json, ADMIN-MANUAL.

## Live verification (after deploy, 2026-12-12 ~04:40 UTC)
Home/AR/EN, guide FR/AR/EN, reservation, contact, llms.txt, sitemap
all 200; all 11 unit pages 200; WebP image 200; availability API sane
(2 nights, indicative quote labelled unverified); events endpoint 200;
admin clients/stats/users APIs 401 unauthenticated; setup closed
(`{"needed":false}`); CSP + HSTS + `X-Robots-Tag: noindex` present.
Postgres boot migration therefore applied cleanly on the live DB.

## Remaining blockers (honest)
Domain centrico.ma + access; iCal URLs + physical-unit map; real
GA4/Ads IDs; confirmed prices (8 units + C1/C2/C4 indicative) and
disputed specs; SMTP account if email delivery is wanted; WhatsApp
Business API (manual queue until then); **Postgres decision by
2026-12-31** (free tier expires 2027-01-10); deposit/commercial terms;
user phone verdict on design.
