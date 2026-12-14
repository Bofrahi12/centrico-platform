# CENTRICO Phase 4 — Backup, Version Control & Staging Plan (2026-12-14)

## Branch & commit
- Branch: `centrico-final-staging` on public repo `Bofrahi12/centrico-platform`,
  created from production `main` (`50c4ff6`) — **main not overwritten**.
- Commit: see branch head on GitHub (message documents Phase 2B + LCP fix +
  Phase 3). Curated files only; secrets scan clean before commit
  (`.env*` except `.env.example`, databases, backups, node_modules, .next,
  screenshot bulk and Lighthouse JSON excluded; they remain in local backup).

## Backup
- `~/workspace/backups/centrico-phase4-staging-2026-12-14.tar.gz` (193 MB)
- sha256 `4cf9afdfbb42c7ab1212777c260f4528b8a9589607579015bec250ba9eb5c889`
- Restore verified 2026-12-14: extracted to temp, 1,400 files,
  `components/SmartAssistant.tsx` + `lib/assistant.ts` present (RESTORE_OK).
- Note: source+media+docs backup; production Postgres data is NOT in it
  (separate pg_dump needed before any production change).

## Configurations
### Production (untouched)
- https://centrico.ma (www → apex), Cloudflare DNS, Render free web service
  `srv-dce29159el5s738houl0` (Frankfurt) deploying from `main`, Render free
  Postgres (expires 2027-01-10, decision by 2026-12-31).
- Contains: senior-audit fixes, PageSpeed Phase 1+2, tour top-5 smooth,
  safe corrections, management facts, Booking photos (147).
- Does NOT contain: Phase 2B dictionary split, LCP hero fix,
  Smart Assistant, 17-unit tours (all staging-only on this branch).

### Staging (this branch)
- Local production builds on localhost ports (3100–3600) with copied SQLite DB.
- Non-centrico.ma hosts automatically get `X-Robots-Tag: noindex`.
- Rollback flags: `SMART_ASSISTANT=off`, `IMMERSIVE_TOUR=top5|off`.
- Guest email `logged_only` (SMTP unconfigured); admin notification sent.

## Safe separate staging deployment plan (phone testing) — PLAN ONLY
Goal: user tests from phone without touching production.

Option A (recommended): second Render free web service
1. New service `centrico-staging` from same repo, branch
   `centrico-final-staging`, build `npm install --include=dev && npm run build`,
   start `npx next start -p $PORT -H 0.0.0.0`, region Frankfurt. Cost $0
   (free tier sleeps ~15 min idle, ~1 min wake; build minutes shared).
2. Database: separate free Postgres OR SQLite ephemeral (seed-on-boot;
   test bookings only). Never point staging at production DB.
   Recommended: new free Postgres so booking/admin tests persist;
   note its own 30-day expiry.
3. Env: `NODE_ENV=production`, staging `DATABASE_URL`, no production
   secrets, GA4/Ads placeholders stay, SMTP unset (logged_only).
4. Protection: noindex automatic on onrender.com host; optionally add
   basic-auth via middleware env flag before sharing link; do not link
   from production site; robots already disallow non-canonical host use.
5. Verify: home FR/AR/EN/ES, 17 units, assistant, tours, booking test +
   cleanup, mobile widths, Lighthouse/PSI on the public staging URL
   (finally PSI-testable), then report before any production approval.
6. Rollback/teardown: delete staging service + DB; production unaffected.
   Promotion later = merge branch to main only on explicit approval,
   after pg_dump backup of production DB.

Option B: Cloudflare Tunnel / ngrok from local build — $0, instant, but
depends on this VM staying up, URL changes, weaker isolation. Not recommended
for client-facing review.

Option C: Contabo server staging subdomain — only after SSH access granted;
best long-term (also solves TTFB + DB expiry), needs server hardening first.

## Waiting
Explicit user approval required before: creating staging service,
any production deployment, DNS/hosting changes.
