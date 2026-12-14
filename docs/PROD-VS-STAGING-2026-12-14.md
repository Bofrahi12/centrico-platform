# CENTRICO — Production vs Staging Comparison (2026-12-14)

Read-only comparison performed 2026-12-14 ~15:33 UTC. No production
modification, no deploy, no DNS change, no deletion. Production booking
submission was NOT tested (inspect only); staging availability was tested
live. Parallel C17-pilot and business-audit agents were running during this
comparison, so staging may change after this snapshot.

## Versions compared

| | Production | Staging |
|---|---|---|
| URL | https://centrico.ma/ | https://centrico-staging.onrender.com/ |
| Git | `main` @ `50c4ff6` | `centrico-final-staging` @ `e9f73a9` |
| Hosting | Render free + Postgres (expires 2027-01-10), Cloudflare DNS | Render free separate service, ephemeral SQLite `/tmp` |
| Indexing | indexable | `x-robots-tag: noindex, nofollow` (verified live) |
| Contains | up to Phase 2, tour top-5 | + Phase 2B dictionary split, LCP hero fix, Smart Assistant, 17-unit tours |

## Side-by-side

| Area | Production | Staging | Verdict |
|---|---|---|---|
| Homepage | 200, 216,943 B HTML, 38 imgs, title «Appartements meublés à Tanger» | 200, 244,322 B, 38 imgs, same title/design | Same design/content; staging HTML larger (assistant payload) |
| 17 apartment pages | 17/17 HTTP 200, CTA «Réserver Centrico N» correct per unit | 17/17 HTTP 200, CTA correct per unit | Identical identity/prices/CTAs |
| Images per unit | top-5 units (1,2,15,16,17) 30–36 imgs; others 23–25 | all 17 units 30–36 imgs | Staging-only: tour room cards on 12 extra units |
| Virtual tour | best 5 only (1,2,15,16,17) | all 17, real classified photos, missing room = no card | Staging-only expansion, verified |
| Smart Assistant | absent (0 markers) | present all pages, FR/AR/EN/ES, rule-based on real data, never invents (evidence pack) | Staging-only |
| Booking form/backend | same engine code (manual admin approval, PENDING_ADMIN_CONFIRMATION, payment at arrival); not submission-tested here | live availability POST 2027-02-01→03 returned results + indicative quotes (C1 1,376 MAD/2n, priceVerified=false); invalid dates → 400 | Same backend logic; staging DB ephemeral, production DB real |
| Availability calendar | internal DB only; iCal NOT connected (no `.ics` links from management) | same | Incomplete in BOTH — manual confirmation is the double-booking guard |
| Admin dashboard | `/admin` 200, APIs 401 unauthenticated | `/admin` 200, APIs 401 unauthenticated | Identical surface; no prod login attempted |
| WhatsApp | wa.me/212660021117 | wa.me/212660021117 | Identical official number |
| Email notifications | admin notification sent; guest email `logged_only` (SMTP unconfigured) | same code, same limitation | Incomplete in BOTH |
| Languages | FR/AR/EN/ES home 200, AR RTL | FR/AR/EN/ES home 200, AR RTL | Identical |
| SEO/schema | canonical + hreflang fr/ar/en/es/x-default → centrico.ma; 8 ld+json home, 6 per unit | identical canonical/hreflang pointing to centrico.ma (correct for staging) + noindex header | Identical; staging correctly non-indexable |
| Sitemap/robots/llms | 124 URLs; robots disallow /admin /api/ | same 124 URL set (order differs only); robots.txt + llms.txt byte-identical | Identical |
| Security headers | CSP, HSTS, nosniff, frame SAMEORIGIN | identical set | Identical |
| Performance | PSI mobile (user, 13 Dec): LCP 2.8s, TBT 130ms, SI 8.5s; HTML TTFB ~1.3s in this check | local Lighthouse median mobile 69–70, LCP 1.38s, CLS 0; desktop 86–96; public PSI blocked by 429 quota | Staging LCP fix real locally; live proof needs PSI after transfer |
| 404 page | `/appartements` → 404, 10 KB, branded title | `/appartements` → 404, 34 KB, generic Next title «404: This page could not be found.» | Minor staging regression in 404 metadata (assistant payload + title) — fix before transfer |

## Identical
Design system, 17 units, prices (Airbnb indicative snapshot, C10 none),
booking engine + statuses, admin, WhatsApp number, 4 languages, SEO/schema,
sitemap/robots/llms, security headers, house rules/cancellation/parking copy.

## Staging-only (transfer candidates)
1. Smart Assistant (17 units, 4 languages, no-invention guardrails,
   rollback `SMART_ASSISTANT=off`) — `lib/assistant.ts`, `components/AssistantMount.tsx`.
2. 17-unit immersive tours (rollback `IMMERSIVE_TOUR=top5|off`) — `lib/tour.ts`,
   `components/views/ApartmentView.tsx`.
3. Phase 2B dictionary split (First Load JS home 159→136 KB).
4. LCP hero fix (no opacity gate/delay; local LCP 4.19s→1.38s).

## Production-only
Real Postgres data (bookings/admin), custom domain + Cloudflare, indexability,
keep-alive cron, branded 404 title. Nothing functional is production-only in code.

## Broken / incomplete in BOTH
- Guest confirmation emails not sent (SMTP unconfigured) — `lib/notify.ts`.
- iCal sync not connected: no Airbnb/Booking `.ics` links supplied —
  `lib/ical.ts`, `app/api/admin/sync` exist but have nothing to sync.
- Missing business data: C10 price; beds C12/C14/C15 conflict; building
  C6/C7/C8/C10/C11 provisional; 11 surfaces unknown; entrance photos
  C5/C7/C8/C10/C12/C14; no 4K originals.
- Free Postgres expires 2027-01-10 (decide by 2026-12-31); Render free sleeps.
- Deposit/written agreement with Centrico unconfirmed; GBP/GSC access pending.

## Safest path to a real direct-booking platform
1. Keep staging as the test bed; fix the 404-title nit there.
2. Management blockers first (they gate trust, not code): deposit + written
   terms, beds/building/C10 confirmations, `.ics` links, SMTP credentials,
   GBP invite, Contabo SSH.
3. On explicit approval: merge `centrico-final-staging` → `main` in one
   curated push (secrets scan), `pg_dump` backup before, deploy Render only,
   live-verify 17 units/assistant/tours/booking/confirmation, PSI mobile+desktop,
   rollback flags ready.
4. Then operations: connect iCal per unit, enable SMTP guest emails, decide
   Postgres/hosting before 2026-12-31, submit GSC/Bing sitemap.
Until step 2 lands, the platform safely takes booking *requests* with manual
admin confirmation — it must not claim synced availability or sent emails.
