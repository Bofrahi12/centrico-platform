# CENTRICO — World-Class Audit & Improvement Plan (Step 1+2)
**Date:** 2026-12-14 · **Site:** https://centrico.ma · **Scope:** audit + plan ONLY — no code changed, nothing deployed.
**Checkpoint:** local tree is not a git repo; production HEAD per deploy reports = commit `67ede1a` (Booking photos, 2026-12-14 00:26 UTC) on `Bofrahi12/centrico-platform` main. Backups exist under `~/workspace/backups/centrico-*2026-12-13*`. Before any Step-3 work: fresh source backup + record remote HEAD.

## 1. What exists today (verified)
- **Stack:** Next.js 15.5 / React 19 / TypeScript, Postgres (Render free, expires 2027-01-10), SQLite local/tests. Minimal deps (pg, zod, bcryptjs, ical-generator). No CMS, no heavy animation/3D libraries — good.
- **Hosting:** Render free web service behind Cloudflare proxy on centrico.ma (verified live: `Server: cloudflare`, `x-render-origin-server: Render`, HSTS, CSP, X-Frame-Options, nosniff, Referrer/Permissions-Policy). Sleeps when idle; keep-alive cron mitigates.
- **Live check 2026-12-14 ~01:00 UTC:** `/ /ar /en /es` 200 (HTML 214–234 KB, 1.5–3.9 s total via proxy), unit page 200 (113 KB), sitemap 200 with **124 URLs**, robots.txt 200, llms.txt 200 with **17 Markdown links**, no `x-robots-tag` (indexable).
- **Inventory:** 17 apartments (Idrissia 1–4, Bendiban 5–17; building for 6/7/8/10/11 provisional «à confirmer»), 147 wired real photos (163 JPEGs in media, max 1440px — no 4K originals), WebP 480/828/1280/1600 variants, room classification per photo.
- **Booking:** real availability vs confirmed/blocked/maintenance, seasonal pricing, capacity/min-stay guards, `CTR-` + 16-hex references, confirmation lookup fixed + regression-tested, duplicate guard, manual admin approval (never auto-confirm), payment at arrival, cancellation free ≥7 days → first night due. **No iCal/channel sync connected** (module built, honest «NON connecté»); management file gave listing IDs, not `.ics` links. **Guest email = `logged_only`** (SMTP unconfigured); admin in-app notification works.
- **Prices:** Airbnb snapshot 2026-12-13, 16/17 units 474–688 MAD/night indicative («selon les dates»); C10 no price. Ratings sourced/dated, never cross-labelled.
- **Experience:** ivory/charcoal/champagne identity, Cormorant+Manrope+IBM Plex Arabic, hero slideshow, editorial cards, immersive scroll tour on top-5 units (1/2/15/16/17) with smooth transform/opacity transitions, fullscreen viewer, swipe, reduced-motion fallback, feature-flag rollback.
- **SEO/GEO:** unique titles/descriptions, canonicals, hreflang FR/AR/EN/ES + x-default, LodgingBusiness/Apartment schema (no fake aggregate ratings), keyword landings, guide/about pages, llms.txt. **Not yet:** GSC sitemap submission, GBP access/link, real GA4 (placeholder `G-XXXXXXXXXX` in code), Bing.
- **Quality evidence tonight:** 525+ tests green across suites, regression PASS booking/dates/a11y/llms, mobile 320–430 verified (burger fixed at 320), contrast ≥5.14:1 on flagged elements, 0 console errors in sweeps.
- **Performance baseline (user PSI mobile 2026-12-13):** FCP 1.5s, **LCP 2.8s**, TBT 130ms, CLS green, **Speed Index 8.5s**, server ~1.5s. Phase-1 finding: home LCP is **text**, hero image already optimal (31 KB, single preload); bottleneck = Render TTFB + render-blocking CSS (163 KB globals.css) + fonts. HTML payload 214+ KB is also heavy.

## 2. Honest scores /10
| Area | Score | Why |
|---|---|---|
| Visual design | **8.0** | Distinct luxury identity, real photography, editorial layout. Held back: photo ceiling 1440px, some generic lower sections, no original brand imagery/video. |
| UX | **7.5** | Clear search→unit→booking, WhatsApp alternative, 4 languages. Friction: manual-confirmation wait, price «indicatif», provisional flags visible. |
| Mobile | **8.0** | 320–430 tested, sticky CTA, swipe viewer, RTL. Held back: long pages, tour scroll length, low-end Android unproven on real device. |
| Booking | **8.0** | Reliable engine, references, validation, admin. Missing: iCal sync, guest email, online payment/deposit, real-time availability honesty gap vs OTAs. |
| Performance | **6.0** | LCP 2.8s / SI 8.5s mobile; Render free TTFB + sleep; 163 KB CSS, 214 KB HTML. CLS/TBT good. Lighthouse 90+ mobile unrealistic on current hosting. |
| SEO/GEO | **7.5** | Technical base strong (124 URLs, hreflang, schema, llms). Zero distribution yet: no GSC, no GBP, no backlinks/reviews engine, domain days old. |
| Trust | **8.0** | Sourced ratings, honest disclosures (house rules, works, detectors, parking), no invented claims. Legal identity placeholders remain. |
| Accessibility | **7.5** | Contrast fixed, keyboard/focus/labels tested, reduced-motion. Gaps: small language links, sticky bar covering footer, no full WCAG audit. |
| Security | **8.0** | CSP/HSTS/headers, admin auth+roles, rate limiting, secrets scans, curated deploys. Gaps: CSP `unsafe-inline`, no WAF rules tuned, DB backup/restore drill on prod unproven. |
| Conversion | **6.5** | Strong product, weak funnel instrumentation: placeholder analytics, no GBP/Ads, no remarketing, manual confirmation latency, no deposit to lock bookings. |
| **Overall** | **7.6** | A premium, honest, working platform — distribution, speed of infrastructure, and funnel closure are the gaps, not design. |

## 3. Prioritized plan (impact ÷ effort)
### P0 — unblock revenue & reliability (admin-dependent)
1. **Contabo migration** once SSH key added by technician: read-only spec check → staging on their VPS → DB migration off Render free (solves sleep/TTFB + Postgres expiry 2027-01-10) → cutover with rollback. *Biggest single performance + cost win.*
2. **Measurement:** real GA4 ID + GSC Domain property + sitemap submit + Bing; GBP access → website link, photos, services. Without this, conversion work is blind.
3. **SMTP** for guest/admin email (currently logged-only) + WhatsApp notification template for new requests; measure admin response time.
4. **iCal:** obtain per-unit `.ics` exports (Booking Extranet/Airbnb host) → connect existing module, label sync honestly as periodic, never real-time. Until then manual approval stays the double-booking guard.
5. **Commercial close:** deposit + written agreement (8,000 DH intended quote) before admin handover.

### P1 — performance & conversion (our control)
6. **PageSpeed Phase 2:** critical-CSS extraction/inline above-fold, font subset/preload audit, HTML payload diet (214 KB → target <120 KB), hero-text entrance-delay trim (visual approval), cache headers verification through Cloudflare, PSI before/after. Target LCP <2.5s warm; 90+ Lighthouse only after Contabo/paid tier.
7. **Booking funnel polish:** price-confidence copy (direct = Airbnb price, no platform fees — only if management confirms), urgency without fake scarcity, abandoned-request follow-up with consent, deposit option design (CMI/PayZone/ChariPay — Stripe unavailable in Morocco) behind flags.
8. **Smart assistant MVP (rule-based, verified data only):** FR/AR/EN/ES chat widget answering from structured unit data (capacity, amenities, parking, cancellation, check-in), apartment finder by guests/dates → booking panel, WhatsApp handoff with context. No LLM free-text claims; every answer templated from DB fields; unknown → «à confirmer» + WhatsApp. LLM layer only later with retrieval over the same verified corpus + guardrails.
9. **Apartment experience completion:** tour expansion beyond top-5 as photos complete (C3/C4/C6/C11 now closer), room-by-room nav on all 17, map facade already present — verify pins per building, reviews block per unit with source/date.

### P2 — art direction & delight (guard performance)
10. **Luxury refinement, not redesign:** typography scale/rhythm audit, section spacing, footer, loading transitions, page-transition fade (View Transitions API, progressive), magnetic buttons desktop-only (exists — audit), parallax restraint. **3D/WebGL: not recommended now** — no 3D assets of the buildings, photo tour already delivers the story; revisit only with real scans/models and a perf budget. Optional: lightweight architectural line-art SVG animation for brand moments.
11. **Content/GEO:** Tangier guides expansion, FAQ schema, review-generation flow (post-stay WhatsApp ask → Google), llms-full, entity consistency (name/address/phone) once postal/building confirmed.
12. **Accessibility/security hardening:** WCAG 2.2 AA sweep, touch targets ≥44px everywhere, CSP nonce migration to drop `unsafe-inline`, prod backup/restore drill, uptime + error alerting.

### QA gate for every phase
Staging first → 320/360/375/390/430/tablet/desktop + AR RTL screenshots → booking E2E (create/confirm/refresh/invalid/duplicate) → full test suites → PSI mobile+desktop before/after → report → **explicit user approval before production deploy** (standing rule).

## 4. Admin blockers (cannot be solved by code)
Contabo SSH access · GBP access · `.ics` links · beds C12/C14/C15 + building 6–11 confirmation · C10 price/dates · original 4K + missing entrance photos (C5/C7/C8/C10/C12/C14) · legal identity/CNDP · deposit + written agreement · Ads budget/account.

## 5. Approval asks
A. Approve P1 order (PageSpeed Phase 2 → assistant MVP → tour expansion) while P0 waits on admin?
B. Hero-text delay trim for LCP (small visual change)?
C. Assistant: rule-based MVP first (recommended) vs wait for LLM?
D. Deposit/online-payment exploration now or after first direct bookings?
