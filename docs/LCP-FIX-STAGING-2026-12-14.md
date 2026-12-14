# CENTRICO — LCP fix STAGING ONLY (2026-12-14)

**NOT deployed. No git push (this tree has no git repo), no Render deploy,
no DNS/hosting change, centrico.ma untouched. Waiting for explicit approval
before any production publish** (Phase 2B + Phase 3 + this LCP fix together,
or any subset the owner chooses).

Staging under test: production build of current staging source
(Phase 2B + Phase 3 Smart Assistant/tours ×17 + LCP fix) in an isolated
copy `~/workspace/centrico-lcp-build/` (symlinked `node_modules`, copied
SQLite DB), served at **http://127.0.0.1:3300/**.
Disk before work: 40G free. Backup of the only modified file:
`~/workspace/backups/centrico-lcp-fix-staging-2026-12-14/app/globals.css`
(md5 verified against pre-edit file).

## What changed (1 file, append-only CSS stratum)

`app/globals.css` (+31 lines at end, nothing else touched — no layout,
copy, prices, specs, booking, languages/RTL, admin, or secrets):

- New `@keyframes heroRiseLcp`: transform-only `translateY(14px) → none`.
  No opacity, no letter-spacing in keyframes.
- `.r26-hero .r26-hero-in > *` (eyebrow, **wordmark = old LCP element**,
  H1, support, **hero-sub**, CTAs, proof): `heroRiseLcp .28s`, stagger
  `calc(var(--hero-i) * .03s)` (max .18s). Replaces 1.1s `heroUp`
  opacity-0 + `r26WordmarkIn` (opacity + letter-spacing .72em→.52em).
- H1 word-mask `.v3-word-in`: opacity 1 from first paint, same .28s
  transform-only rise (was opacity 0 + translateY(112%), 1.05s + delays).
- `.hero-search`: same .28s rise, .18s delay (was 1.1s opacity-0, .45s).
- `prefers-reduced-motion` and `scripting:none`: animation none,
  opacity 1, transform none (unchanged guarantees).
- Final visual state identical: transform none, opacity 1, static
  letter-spacing rules untouched. Verified: hero support box
  302.23×63.28px on both Phase-3 build (3200) and LCP build (3300);
  mobile hero screenshot viewed —
  `docs/lcp-fix-screenshots/hero-mobile-412-after.png`.

Slides 2–5 (diagnosis fix 4): already idle-mount in
`components/Motion.tsx` (requestIdleCallback, 4.5s cap) — no change needed.

## Skipped, with evidence

- **content-visibility (diagnosis fix 2): NOT applied.** Injected
  experiment (per-section `contain-intrinsic-size` from measured 412px FR
  heights): observed FCP median 1,016ms vs ~1,112ms without, doc height
  exact at 412px FR (35,218px), `#collection` anchor landed, CLS ≈0.00003.
  But section heights vary by width/language (e.g. `#collection`
  13,019–14,460px across 320–430px × FR/AR/EN/ES; doc height
  34,583–37,701px), so one intrinsic size per section misplaces anchors/
  scrollbar by hundreds of px for most visitors (AR anchor top varied
  191–224px in the experiment). ~0.1s observed gain is not worth that
  risk now that LCP = FCP; revisit only with per-breakpoint sizes +
  anchor/reveal QA, as its own approved phase.
- Fonts preload italic, JS hydration deferral: untouched (diagnosis:
  minor / larger refactor). TBT remains the main lab weakness (below).

## Lighthouse mobile ×3 — before / after (identical conditions)

Lighthouse 13.8.0, headless Chromium (Playwright chromium-1243),
form-factor=mobile, simulated throttling (Slow 4G, CPU ×4), cold cache,
performance only. Before = diagnosis median, pre-Phase-3 build
http://127.0.0.1:3100/ (`docs/LCP-DIAGNOSIS-2026-12-14.md`).
After = http://127.0.0.1:3300/ (includes Phase 2B + Phase 3, so this is
not a pure one-variable A/B vs the diagnosis baseline; same-code control
below isolates the fix). Load avg (1m) before each after-run:
2.66 / 2.67 / 4.06 (shared VM; a first ×3 batch at load ~1.9–2.1 gave
the same median: score 70, FCP 1.39s, LCP 1.39s, TBT 2,865ms, SI 3.01s).

| Median | Score | FCP | LCP | TBT | CLS | SI | TTI | obs FCP | obs LCP |
|---|---|---|---|---|---|---|---|---|---|
| Before (3100, diagnosis) | 54 | 1.40s | **4.19s** | 3,322ms | 0 | 4.08s | 5.79s | 1,400ms | 1,630ms |
| After (3300, LCP fix) | **70** | 1.39s | **1.39s** | 2,888ms | 0 | 3.33s | 5.04s | 1,189ms | 1,189ms |

After runs: 69/1.40/1.40, 71/1.38/1.38, 70/1.39/1.39 (score/FCP/LCP).
**LCP element after: `main#contenu > section.hero > div.hero-in >
p.hero-sub`** (was `p.r26-wordmark`); **LCP = FCP exactly** in every
Lighthouse and Playwright run — the opacity gate is gone, this is not
noise. Element render delay subpart ~1,031–1,187ms (remaining full-page
style/layout cost), TTFB subpart 90–111ms local.

Same-code control (Phase 3 build without LCP fix, http://127.0.0.1:3200/,
×3, load spiked 4.8→7.4 during runs): cleanest run score 56, FCP 1.48s,
LCP 4.22s, element `p.r26-wordmark`; median 47 / 1.43s / 4.78s is
load-distorted and quoted only to show the element/gate persist without
the fix. TBT stays ~2.9s simulated in both — shared-VM + 4× CPU
distortion; do not compare to PSI field TBT (user PSI live: 130ms).
Live LCP after publish will also carry Render TTFB (~1.5s per user PSI),
which local lab cannot measure.

## Functional retest (3300, headless Chromium)

- 37/37 checks PASS, **0 JS/console/HTTP errors**, horizontal overflow 0:
  home FR/AR(RTL)/EN/ES; home widths 320/360/375/390/430;
  **all 17 apartment pages** `/appartements/centrico-1..17` (200, correct
  unit name); Centrico 5 at 320/360/375/390/430;
  `/reservation?unit=centrico-15` at 320/390/430; AR Centrico 12 (RTL);
  contact FR/AR.
- Smart Assistant present (`sa-open`) FR/AR/EN/ES + unit page, absent on
  `/admin`. Tour booking CTA "Réserver Centrico 5" present.
- Booking flow (staging DB copy only): `POST /api/bookings` Centrico 1,
  2 nights → 201, reference issued, status PENDING_ADMIN_CONFIRMATION,
  pay on arrival, quote 1,376 MAD indicative; confirmation page 200
  showing the reference; **test reservation + guest rows deleted**
  (verified 0 remaining; main DB never contained the test reference).
- `npx tsc --noEmit` OK; `next build` OK (home First Load JS 135 kB).
  Suites: assistant 9/9, tour 23/23, safe 18/18, mgmt 30/30,
  correction2 16/16, es 120/120.

Note: the VM restarted once mid-measurement; local servers were
restarted (3200/3300, both 200) and the after ×3 was re-run — median
reproduced exactly. Port 3100 (old diagnosis server) was not restarted.

## Rollback

Restore the one file and rebuild staging:
`cp ~/workspace/backups/centrico-lcp-fix-staging-2026-12-14/app/globals.css
~/workspace/centrico-platform/app/globals.css`
(or delete the final `LCP FIX STAGING 2026-12-14` stratum).
Phase 3 rollback flags unchanged: `SMART_ASSISTANT=off`,
`IMMERSIVE_TOUR=top5|off`.

## Approval needed (single decision)

Publish Phase 2B + Phase 3 + this LCP fix to centrico.ma production?
Nothing above is live until the owner says yes.

## Independent verification rerun (2026-12-14 ~02:02 UTC, staging only)

Lighthouse 13.8.0 mobile simulated x3 on http://127.0.0.1:3300/ (load
2.17/3.21/3.16): runs 69/70/70, **median score 70, FCP 1.40s, LCP 1.40s
(= FCP every run), TBT 2,752ms, CLS 0, SI 3.11s** — confirms the claimed
54->70 / 4.19->1.39s within noise. Functional spot-check: FR/AR(RTL)/EN/ES,
reservation, confirmation, contact 200; 17/17 unit pages 200; availability
API 17 results; assistant + tour CTA present. Screenshot viewed:
docs/lcp-fix-screenshots/hero-mobile-412-verify.png — design unchanged.
A content-visibility stratum briefly added during verification was removed
again (anchor-risk evidence stands); source globals.css matches the 3300
build source except a trailing blank line. Nothing deployed.
