# CENTRICO — Senior Developer Audit & Improvement (2026-12-13)

Live audited: https://centrico.ma (17 units, FR/AR/EN/ES, domain launched today).
**Rule 8 honoured: nothing deployed/pushed. All fixes are local, tested, commit-ready.
Deploy requires the user's explicit approval.**
Backup: `~/workspace/backups/centrico-pre-senior-audit-src-2026-12-13.tar.gz`
(source; media covered by pre-add6units backup). Lane reports:
`senior-audit-lane-a.md` (booking/date/forms), `senior-audit-lane-b.md`
(frontend/UX/mobile, 23 screenshots), `senior-audit-lane-c.md` (SEO/perf/data/i18n).

## Architecture (verified)
Next.js 15 + TypeScript, Postgres (Render) / SQLite local behind repository layer,
booking engine with transactional overlap prevention, manual admin confirmation,
pay on arrival, instant-booking/online-payment flags OFF, iCal module unconnected,
admin RBAC + CRM + BI, pre-generated WebP image variants (no runtime transcoding),
4 languages with RTL Arabic. Identity ivory/beige/charcoal/champagne preserved.

## Critical bugs found & fixed locally
1. **A1 Confirmation page never found any booking** — view matched legacy
   `CTR-[A-F0-9]{6}`, references are `CTR-<16 hex>`; every guest saw "no
   reference", WhatsApp CTA carried no reference. Fixed `parseBookingReference()`,
   E2E verified. **Live guests affected until deploy.**
2. **B1 Burger menu unreachable at 360px** (9.5px visible; AR mirrored) — small
   phones had no visible menu. Fixed, geometry-verified FR+AR.
3. **C1 Provisional units 6/7/8/10/11 asserted Bendiban address** in JSON-LD/meta/
   cards — now omitted/flagged «à confirmer» everywhere.
4. **C2 Disputed postal code 90000 asserted** in schema/display/maps/llms — omitted
   until management confirms (90000 vs 90060).
5. Booking/date: adults↑ didn't re-cap children; bad URL dates rendered as-is
   (past/reversed/impossible); same-day checkout allowed in 3 forms; unit panel hid
   localized rejection reason; quote-fetch race + silent date rejection; admin
   notification now includes guests+phone.
6. Frontend: header overlap 1024/1280 (Réserver clipped); sticky-bar price
   truncated; mobile-menu CTAs below fold; lightbox ghosting/caption; `--muted`
   contrast 4.22→5.25:1; sub-24px touch targets; gallery thumb semantics; hero
   slideshow touch-pause (WCAG 2.2.2).
7. SEO/data: rating check-date hardcoded 11/12 for units checked 13/12 (now
   per-unit); «à Tanger, Tanger» ×20; «Dix-treize» typo; family landing count;
   duplicate LCP preload on unit pages; title-suffix guard; 16 meta trims;
   og:image on policy pages; hero alts; llms.txt currency.
8. **PageSpeed follow-up (user PSI mobile 19:07 GMT):** llms.txt bare URLs →
   17 Markdown links (Lighthouse llms audit); `.v3-num` bronze #9a7b4f (3.54:1)
   → bronze-dark #7c6238 (5.14:1 on ivory; dark sections already 7.29:1);
   media cache 7d→30d + icons/llms.txt 7d cache headers. Image `sizes` audited
   correct; render-blocking = Next CSS/fonts (italic+Arabic already non-preloaded).

## Verified correct (evidence)
Live crawl: 124/124 sitemap URLs 200, 134/134 internal paths 200, 0 console
errors, 0 failed requests, 0 horizontal overflow (48-load sweep 360–1440),
titles/descriptions 124 unique, canonical+hreflang fr/ar/en/es+x-default 124/124,
`index,follow` with **no X-Robots-Tag on centrico.ma**, 368 JSON-LD blocks parse,
zero fake aggregateRating/Offer/price, 1 H1 ×124, WebP 100%, lazy 91%,
dict parity 414 keys ×4, zero FR leaks. Booking: localized 400/409 validation
FR/AR/EN/ES, availability blocks pending/confirmed/admin/external, checkout day
free, payload→DB `PENDING_ADMIN_CONFIRMATION` + admin notification `sent`,
guest email honestly `logged_only` (SMTP unconfigured), WhatsApp links correct.
Units 12/14/15 missing specs correctly flagged «à confirmer»; seed Airbnb/Booking
IDs match management file for all 17 (test-locked). Addresses/ratings sourced.

## Performance
User PSI mobile (Moto G Power, Lighthouse 13.7): FCP 1.5s, LCP 2.8s, TBT 130ms,
CLS green, Speed Index 8.5s red, server response ~1500ms savings = Render free
cold/TTFB (hosting tier, not code). Home JS ≈197KB gzip, CSS ≈27KB, TTFB ≈0.92s
warm dynamic. Lab CWV locally not evidence-grade (proxy-distorted); CrUX watch
after indexing. Biggest lever = Render paid tier / keep-alive already running.

## Tests (integration run by coordinator)
tsc clean; production build clean; npm test 19/19, lane-a 19/19, phase2 66/66,
seo 42/42, es 120/120, ultimate 51/51, lane-c 81/81. Zero failures.

## Modified files (local only)
Lane A: lib/booking.ts, components/views/ReservationViews.tsx + booking/search
components, tests/senior-audit-lane-a.ts, package.json script.
Lane B: app/globals.css (append-only ~70 lines + v3-num contrast),
components/Gallery.tsx, components/Motion.tsx, screenshots.
Lane C: SEO/metadata lib + views, llms.txt, tests/senior-audit-lane-c.ts.
Coordinator: next.config.mjs cache headers, public/llms.txt links, this report.
(Exact per-file lists in lane reports.)

## Remaining — management confirmation / decisions
Deploy approval (A1+B1 urgent for live guests); SMTP credentials (guest emails
never sent, admin dashboard-only alerts); building assignment 6/7/8/10/11;
official postal code; C12 bedrooms/beds, C14/C15 beds, C2 surface, balconies;
official prices; pets/cancellation/deposit policies; real `.ics` iCal links;
GBP/Bing verification; Search Console sitemap submission; Render tier decision
(cold-start LCP) + free Postgres decision before 2026-12-31; admin backdating
policy (past check-ins rejected).

## Deploy-approval request
Approve deploy and the coordinator will: curated push + secrets scan → Render
deploy → live-verify confirmation page, 360px menu, llms.txt, contrast, cache
headers, 17 units ×4 languages on centrico.ma. Until then live site is unchanged.

## PageSpeed Optimization — IMPLEMENTATION PLAN (awaiting user approval, no further code changes)
Evidence: user PSI mobile 13 Dec 19:07 GMT (Moto G Power, Lighthouse 13.7):
FCP 1.5s green, LCP 2.8s orange, TBT 130ms green, CLS green, Speed Index 8.5s red,
server-response savings ~1500ms, cache 22KiB, image delivery 51KiB,
render-blocking, legacy JS 12KiB, unused CSS 15KiB, unused JS 21KiB,
main-thread -2.5s, llms.txt audit fail, .v3-num contrast.
Already applied locally BEFORE this plan-first instruction (not deployed):
llms.txt Markdown links, .v3-num contrast, cache headers. Everything below waits.

1. LCP element: identify per template (home hero slide 1 / unit cover); ensure
   single preload fetchpriority=high, responsive WebP srcset 480/828/1280/1600
   with correct sizes (mobile not downloading 1600w), no duplicate preload
   (unit dup already fixed locally), hero decode async, poster-first.
2. Lazy-load: below-fold images loading=lazy + content-visibility where safe;
   gallery/rail thumbs deferred; maps iframe lazy (verify); no lazy on LCP.
3. Render-blocking: audit CSS/font chain; font-display swap (verify), preload
   only display+sans subsets used above fold, italic/Arabic stay non-preloaded;
   critical CSS only if measured win, no FOUC/CLS regression.
4. Unused CSS/JS: verify per-route with coverage before removing anything;
   split admin-only code from public bundles; legacy JS via browserslist target
   check; remove only proven-dead rules (regression screenshots + tests).
5. Long tasks/main thread: profile hydration, defer non-critical motion init
   (IntersectionObserver already), transform/opacity-only animations audit,
   no layout-thrash scroll handlers (rAF-throttled already — verify).
6. Caching headers: media 30d + icons/llms 7d (done locally); verify _next
   static immutable; HTML no-store stays (dynamic booking) — document why.
7. Contrast: .v3-num done locally (5.14:1, palette preserved); re-audit all
   bronze/champagne text on ivory/dark, fix via bronze-dark token only.
8. llms.txt: Markdown H1 + real links done locally; verify Lighthouse llms
   audit passes after deploy; keep facts honest/17 units.
9. Server/TTFB: Render free cold start is the 1500ms — options: keep-alive
   (running), paid tier, or edge cache for anonymous HTML (risk: availability
   staleness — needs decision). No code fix claimed for hosting tier.
10. Testing: PSI mobile+desktop before/after on centrico.ma home + unit +
    building, same conditions, report deltas; local Lighthouse only relative.
    Acceptance: LCP <2.5s mobile warm, CLS <0.1, TBT <200ms, no visual/booking
    regression, suites green. Deploy only on explicit approval.
