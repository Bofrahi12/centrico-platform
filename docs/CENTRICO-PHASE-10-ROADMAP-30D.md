# CENTRICO — Phase 10 Roadmap (30 days)

**Status: DOCS ONLY — plan, not execution.** Nothing published,
deployed, messaged or spent by this document. Every external step is
gated by `CENTRICO-PHASE-10-OWNER-APPROVAL-CHECKLIST.md` (item IDs
P10-*). Standing truths: manual confirmation, pay on arrival, prices
599–873 MAD/night, WhatsApp 0660021117, 17 units Idrissia/Bendiban,
no fake reviews/scarcity/ratings, GBP management-only.

Companion docs: social calendar (30 items), conversion backlog
(P1–P12), weekly KPI dashboard, owner approval checklist.
Baseline: GSC 36 clicks / 1,117 impressions / CTR 3.2% / pos ~5
(3mo to 2026-12-14, mobile 29/36); GA4 live 2026-12-16 consent-gated;
**72h baseline closes 2026-12-19 — no targets before then.**

## Week 1 — Baseline, query & funnel truth, staging fixes

Goal: know where we stand before changing anything public.

| Work | Detail | Evidence out | Gate |
|---|---|---|---|
| 72h baseline read (Dec 19) | GA4 + first-party funnel first complete window: sessions by channel, `unit_view`, `whatsapp_click`, `booking_form_start`, `booking_request`; consent rate | Dated baseline row in KPI dashboard; zero vs NOT MEASURABLE YET kept distinct | None (read-only) |
| GSC query/page review | Queries + landing pages vs baseline; indexed count of 124 (5 priority verified); mobile share | Query table with windows named | None (read-only) |
| Funnel drop-off read | view→WhatsApp / view→form / form→request by lang + unit; counts, not rates, at low volume | Which backlog item the data supports first | None (read-only) |
| Staging fixes built + evidenced | Backlog P4 WhatsApp total/default-date marker, P5 «ask us» microcopy, P6 hero price anchor, P8 summary placeholder — staging only, ×4 languages, approved mobile design preserved | Before/after screenshots + test notes per fix | Build free on staging; **prod release = P10-H1 per item** |
| Approval pack to management | Checklist P10-A…I with exact wording/numbers needing facts (SLA, cancellation, Lt, phones, iCal/WhatsApp/SMTP) | Decision log started | Management decides; silence ≠ approval |

Exit criteria: dated baseline exists; every staging fix has evidence;
no production change made without its own approval.

## Week 2 — Page SEO, local package, social preparation

Goal: everything public-facing prepared and approved, nothing rushed live.

| Work | Detail | Evidence out | Gate |
|---|---|---|---|
| Page SEO from real queries | Titles/meta/internal links on pages GSC actually shows (location, family, romantic landings); hreflang ×4 checked; staging first | Query→page map, before/after CTR baseline noted | Staging free; prod = P10-H1 |
| Local package (website-side only) | Maps links/`hasMap`/`sameAs` already live — verify intact; NAP consistency site vs social drafts; Lt/postal/phone facts applied only if management supplied them | Consistency checklist | ⛔ GBP untouched (P10-D1); facts = P10-G1…G3 |
| Social prep | Batch shoot (both entrances, labelled C1–C4/C6/C13/C17 + Bendiban sample); edit R01–R06/S01–S04/K01–K02/N01–N02/E01 masters + captions ×lang; UTM links built | Ready-to-post pack, each item price/number re-checked | Filming permission + P10-B5 |
| Profile corrections ready | Bio link/text/typo (P10-B1/B2), Facebook existence answer (P10-C1) | Before screenshots | Management account action |
| Integration inputs chased | iCal feeds, WhatsApp config, SMTP credentials via secure channel; test plan per unit/channel | NOT CONFIGURED → configured-not-activated states | P10-E1…E3; activation separate |

Exit criteria: SEO changes staged with evidence; social pack approved
or explicitly pending; no account created, no post published yet
unless P10-B5 approved early — then Week 3 rhythm simply starts sooner.

## Week 3 — Approved publish, monitor, improve

Goal: only approved items go live; measurement from day one.

| Work | Detail | Evidence out | Gate |
|---|---|---|---|
| Publish approved releases | Staging-evidenced fixes + SEO, one approval per release, backup + rollback ready; post-release: 17 prices, booking flow, Thierry record | Release notes with before/after | P10-H1 each |
| Social rhythm starts | Calendar Week 1–2 items (IG + WhatsApp Status; FB only if P10-C2 done); per-item `utm_content`; bio link live before first "link in bio" | Dated post log (item, platform, link) | P10-B5 (+B1) |
| Monitor | Daily light check: requests, WhatsApp clicks, errors; weekly KPI snapshot Monday | Snapshot #1 vs baseline, windows named | None |
| Improve from evidence | Fix the largest measured drop-off first (backlog order re-ranked by data, not opinion); SLA/cancellation copy published the day facts land | Change log tied to KPI rows | P10-F1/F2 facts first |
| `booking_confirmed` if approved | Implement per design, staging test (one event, no PII, dedupe), then release | Test evidence | P10-A1 + secret |

Exit criteria: everything live was approved; first weekly snapshot
filled honestly (UNAVAILABLE where access is owner-only).

## Week 4 — Compare, keep the best, plan next month

Goal: decide with numbers what continues.

| Work | Detail | Evidence out | Gate |
|---|---|---|---|
| 30-day comparison | KPI dashboard vs 2026-12-16 baseline + Dec 19 72h baseline; GSC window mismatch stated; counts beside rates | Dated comparison table | None |
| Best-content verdict | Social items ranked by attributed sessions → WhatsApp → requests (not views); units/langs ranked by views→requests | Keep / repeat / drop list | None |
| Funnel verdict | Which backlog items moved their stage; expected vs actual filled from measurement | Backlog Actual column completed | None |
| Targets proposal | First targets, as ranges from the Dec 19 baseline, for owner approval — none retro-fitted to results | Proposal doc | Owner approves |
| Next-month plan | Calendar v2 from best formats; remaining approvals (ads P10-I1 only if bio link + measurement + landings proven); hosting/DB decision closed before 2026-12-31 deadline | Month-2 plan + decision log | P10-H2, P10-I1 |

Exit criteria: comparison published internally with confidence levels;
next month starts from evidence, not from a new guess.

## Hard gates across all 30 days

- **No production deploy** without its own explicit approval (P10-H1);
  staging evidence, backup, secrets scan, rollback every time.
- **No social publish** before P10-B5; no Facebook before P10-C1/C2;
  no creator/guest message before P10-B6/I2.
- **GBP management-only** (P10-D1 ⛔) — website-side linking only.
- **No invented facts:** SLA, cancellation, Lt number, postal code,
  phone roles, disputed specs, availability, scarcity, reviews,
  ratings — published only when management supplies/approves them.
- **No ads spend** before P10-I1; **no integration activation**
  (iCal/WhatsApp/SMTP) before §E tests pass.
- Requests ≠ confirmed in every report; WhatsApp click = intent;
  zero ≠ unavailable in every KPI cell.
