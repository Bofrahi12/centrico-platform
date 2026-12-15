# FINAL REMAINING GAPS — 2026-12-15
STAGING ONLY, production untouched. Status per finding in linked reports.

# CENTRICO — Gaps evidence pack (docs-only draft, 2026-12-15)

> Scope: compiled ONLY from existing reports in `~/workspace/centrico-platform/docs/`,
> `DEPLOYMENT.md`, and `~/memory/topics/centrico.md`. No code/prod change, no new
> live check, no invented fact. Where reports disagree, the newest dated report wins
> and the superseded value is shown as history.
> Verdict inherited from `MASTER-AUDIT-2026-12-15.md`: **READY FOR OWNER REVIEW —
> no P0 technical blocker; production untouched by this lane; stop before prod.**
> Staging head `b3c6cf7` (management specs) + master-audit fixes; production
> `main 11dd8f7` (`RELEASE-GATE-RUNBOOK-2026-12-15.md`).

---

## 1. P0 — Owner-gated items and their blocking effect

P0 here = owner/management-gated, **not** technical (`MASTER-AUDIT-2026-12-15.md` §P0:
"None technical. Owner-gated: production release approval; deposit/RIB; Thierry
availability blocking."). Each item below states what it blocks, what it does NOT
block, and the exact evidence.

### 1.1 Production release approval (currency fix + management specs + policy C2 fix)

- **Awaiting:** explicit owner approval to publish staging → production
  (`OWNER-QUESTIONNAIRE-2026-12-15.md` Q2). Contents: explicit Moroccan-dirham
  labels (`CURRENCY-CORRECTION-2026-12-15.md`), management-relayed specs
  C6/C8/C12/C13/C15/C16 (`MANAGEMENT-FACTS-2026-12-15-specs.md`, staging commit
  `b3c6cf7`, live-verified on staging), policy house-rule/safety C2 exemption
  removed ×4 languages (`LEGAL-TRUST-PLACEHOLDERS-2026-12-15.md`), master-audit
  fixes (C10 "two bedrooms" leak qualified, C6 Bendiban bestFor removed, llms.txt
  refreshed — `MASTER-AUDIT-2026-12-15.md` Lane A/B).
- **Blocking effect:** until approved, production keeps (a) bare «درهم»/MAD labels
  that a browser translator rendered «درهم إماراتي» on the owner's phone
  (no AED string exists in code — `CURRENCY-CORRECTION-2026-12-15.md`), and
  (b) pre-specs data (e.g. prod C8 has no 45 m² — `DATA-MATRIX-C1-C17-2026-12-15.md`).
  Master audit lists this as "prod currency label lag until release" (P1).
- **Does NOT block:** staging review/testing; the already-live 2026-12-15 02:26 UTC
  release (source-reconciliation + OTA disclosures, C10 = 700 MAD live, main
  `11dd8f7`, backup branch `backup-prod-2026-12-15-release2` —
  `RELEASE-EVIDENCE-2026-12-15-disclosures.md`).
- **Release procedure on approval only** (`RELEASE-GATE-RUNBOOK-2026-12-15.md`):
  re-read main HEAD → backup branch → DB backup attempt (honest result) →
  reviewed commit/file list → secrets scan, stop on hit → merge staging→main,
  no force → monitor Render LIVE → smoke FR/AR/EN/ES home, 17 units, C10 700,
  C8 45 m², C12 double+child, currency labels, assistant, sitemap, admin login →
  Thierry booking Approved 1,470 intact → rollback = restore backup branch.
  No DNS/SMTP/WhatsApp/iCal/price change inside the release.
- **Standing rule:** choice already shown to owner; do not re-ask unprompted,
  do not deploy without the explicit word (memory topic, 2026-12-15 entry).

### 1.2 Guest deposit / RIB (Thierry + general policy) — OWNER_REQUIRED

- **Missing:** deposit amount or %, RIB, payment deadline/method — for Thierry
  specifically and as site policy (`OWNER-QUESTIONNAIRE-2026-12-15.md` Q5;
  `FULL-TEST-2026-12-14-night.md`: "deposit amount/method/RIB pending";
  `LEGAL-TRUST-PLACEHOLDERS-2026-12-15.md`: deposit/caution «à confirmer»,
  payment methods «à confirmer»).
- **Blocking effect:** the confirmation email already sent to Thierry promised
  deposit details "soon" (memory topic, 2026-12-14 night entry) — that promise
  cannot be fulfilled, and no guest can be asked to secure a booking, until
  management supplies amount + RIB + deadline. Site copy must stay «à confirmer»;
  `deposit_enabled` / instant-booking / online-payment flags stay OFF (pay on
  arrival + manual admin approval is the live default — `DEPLOYMENT.md`
  "Ultimate backend flags"). Master audit also flags: "awaiting-payment checkout
  UI hard gate before instant/deposit flags" (P1) — flags must not flip before
  that UI gate exists.
- **Does NOT block:** taking new booking *requests* (PENDING_ADMIN_CONFIRMATION),
  admin approval, pay-on-arrival stays.

### 1.3 Thierry Dupont booking — availability blocking on OTAs — OWNER_REQUIRED

- **Facts:** first direct booking, Centrico 3, 1–3 Aug 2027, ref
  `CTR-DA9A58B8F7B8487E`, organic Google, CONFIRMED, total corrected to Booking
  price 735 × 2 = **1,470 MAD, unpaid**; intact/untouched at last release smoke
  (`RELEASE-EVIDENCE-2026-12-15-disclosures.md`). He has no WhatsApp; reply
  watch is by email (memory topic).
- **Missing:** management confirmation of availability + blocking those dates on
  Airbnb and Booking.com; seasonal rate check for Aug 2027 (1,470 uses base
  735 — summer rate may differ, see §2 seasonal); deposit amount + RIB (§1.2).
  `FULL-TEST-2026-12-14-night.md`: "Thierry dates 1–3 Aug 2027 unavailable on
  Airbnb+Booking: management must confirm/block" — i.e. the OTAs do not yet
  protect these dates.
- **Blocking effect:** double-booking risk on C3 for 1–3 Aug 2027 until blocked
  on both OTAs (no iCal sync — deferred to final phase; manual admin check is
  the only protection, memory topic 2026-12-13). Also blocks closing the guest
  loop (deposit instructions) and confirming the final summer total.
- **Does NOT block:** anything else on the site; booking row itself is safe and
  must be re-verified intact after any release (runbook step 8).

### 1.4 Management deposit taken + written terms (commercial, separate from §1.2)

- Owner reported 2026-12-14 evening he already took a deposit from management
  («Xdit dija 3rbon»); **amount and written-vs-oral terms still unconfirmed**
  (asked, awaiting answer — memory topic). Intended quote 8,000 DH is not
  agreed/collected on record; 5% commission was a proposal only, NOT agreed.
- **Blocking effect:** no collected amount / remaining balance can be recorded;
  written terms still required before admin handover
  (`OWNER-QUESTIONNAIRE-2026-12-15.md` Q5: "written terms + deposit taken from
  management: amount?"). Does not block development (role boundary: website
  only, placeholders for missing legal/admin info).

---

## 2. P1 — Data flags table (C10 / C14 / C15 / C6 / C7 / C12 / seasonal / C7 floor)

Source of truth for current staging values: `DATA-MATRIX-C1-C17-2026-12-15.md`
(newest, 2026-12-15) + `PRICING-RECONCILIATION-C6-C7-C10-C12-2026-12-15.md` +
`MANAGEMENT-FACTS-2026-12-15-specs.md`. Price policy (owner, final 2026-12-14):
**Booking.com is the authoritative direct-price source; Airbnb never replaces
Booking** (`PRICE-POLICY-BOOKING-2026-12-14.md`). All 17 prices display
indicative («tarif indicatif, selon les dates», `price_verified=0`) until
management confirms the direct seasonal grid. No unit is fully verified
(no official Booking direct access — partner mirrors only).

| Flag | Staging value now | Evidence / conflict | Status | Owner decision needed |
|---|---|---|---|---|
| **C10 price** | **700 MAD/night** | Management-approved rate (owner addendum 2026-12-15), live on prod since release2. Superseded: 1,436 = Airbnb 16–18 Jul-2027 peak observation, never a base. Booking observed from 893 (Sep, summer higher) — evidence only, not the approved rate | `management-approved` | None for base; seasonal variation still unset (below) |
| **C10 bedrooms** | 2 BR shown «à confirmer» | Airbnb 2BR/5 guests vs Booking-side partner 1BR+living; "two bedrooms" leak in character/story/bestFor/H1/landings fixed staging (qualified, seven confirmed) | Disputed | 1 or 2 bedrooms? (Q3) |
| **C10 building / surface / balcony** | Bendiban provisional; surface unknown (70 m² partner-only, unpublished); balcony à confirmer | Building map C6/C7/C8/C10/C11 provisional Bendiban | Provisional | Building map + surface (Q3) |
| **C14 beds** | 2 beds shown, disputed | Airbnb 3g/1BR/2 beds vs Booking partner 3 beds incl. sofa; pets-allowed outlier on partner vs site on-request | Disputed | Beds 2 or 3? + surface unknown, entrance photo missing |
| **C15 beds** | 3 beds shown, disputed; 1BR / 40 m² (management-relayed Booking, already displayed) | Airbnb 3 beds vs Booking partner 2 beds+sofa; partner check-out 00:00 is a public error to fix in extranet | Disputed (beds only) | Beds 3 or 2+sofa? Terrace photo missing |
| **C6 price** | 669 MAD/night, unchanged | Booking observed **from 714 (May, 1,072 summer)** later; displayed 669 predates it and was NOT reconciled without approval | `unverified-booking-observed-not-applied` | Approve reconciling 669 → Booking-based value, or set management rate (Q4) |
| **C6 specs** | 2BR / 4 beds / 70 m² applied staging (management-relayed Booking, source URL pending); building + balcony provisional | Relayed 2026-12-15, not independently verified; message ended «المصادر:» with no URLs (Q1) | Relayed, URLs pending | Source URLs + building confirm |
| **C7 price** | 658 MAD/night, unchanged | **No Booking.com listing at all** (hotel_id NONE); single-channel (Airbnb 5.0/4) | `unverified-no-booking-price` | Management rate, or keep flagged; decide whether to create Booking listing |
| **C7 floor** | Floor **2** displayed (2nd floor, no lift — Airbnb live, re-confirmed 2026-12-15 `OTA-DEEP-RESEARCH-2026-12-15.md`) | Stale Airbnb snapshot said **3rd floor** (crawl ~125 days old at 2026-12-13 check); current live page says 2nd. Master audit keeps "C7 floor 2-vs-3 flag" as P2/P3 recorded item | Current = 2 (live evidence); stale = 3 | Physical confirm floor + lift status; until then do not present the stale 3 anywhere |
| **C7 other** | 3g/1BR/2 beds; surface unknown (unsupported "40 m²" editorial removed staging); building provisional; balcony à confirmer; entrance photo missing | Old Airbnb title said Bendiban; current title names no building/street | Provisional | Building + surface (Q3) |
| **C12 price** | 658 MAD/night, unchanged | **No Booking.com listing** (hotel_id NONE) despite a historical partner page still circulating (renumber trap: old "Centrico 12" = now C17) | `unverified-no-booking-price` | Management rate, or keep flagged (Q4) |
| **C12 specs** | 1BR, double bed + child bed (2 beds) applied staging (management-relayed Airbnb) — bedrooms/beds dispute **resolved** in newest matrix; surface still unknown; balcony à confirmer; floor 2 (Airbnb live, seed aligned) | Supersedes `SOURCE-RECONCILIATION-2026-12-15.md` (earlier same day: Airbnb 1BR/1 bed vs old Booking 2BR/3 beds, «à confirmer») | Relayed-resolved, URL pending | Source URL (Q1) + surface + entrance photo |
| **Seasonal grid (all 17)** | **Not set — base rates only, indicative** | Summer is higher (C6 from 714 May → 1,072 summer; C10 from 893 Sep, summer higher; ex-C10 Airbnb Jul peak 1,436). No seasonal prices/discounts/taxes/fees invented; cleaning fee default 0 | OWNER_REQUIRED | Management seasonal rate grid for all 17 (Q4); until then Aug-2027-type totals (Thierry) rest on base rate |

Context rows (same matrix, not asked but adjacent): C2 surface 70 stored/disputed
(70 vs 45, never displayed); surfaces unknown C7/C9/C10/C11/C12/C14; building
provisional C6/C7/C8/C10/C11; C11 sleeping 3 guests/1 bed unexplained;
C8 bedrooms dispute resolved by relayed specs (1BR/2/45 m²); C13 ~75 m²
(«environ/about/حوالي/unos»); C16 1BR/2/50 m² relayed. Bed types unknown all 17.

---

## 3. Hosting / Postgres — options, costs, expiry, decision, migration/backup

### 3.1 Current state and hard dates

- Production centrico.ma + staging run on Render free web service (Frankfurt;
  spins down ~15 min idle, ~1 min wake; TTFB ~1.0–1.6 s — performance ceiling,
  `BUSINESS-READINESS-AUDIT-2026-12-14.md` C9) + Render free Postgres
  `centrico-platform-db` (PG 17, Frankfurt, created 2026-12-11, internal
  connection string) — `DEPLOYMENT.md`, `docs/p0-lane1-db-plan.md`.
- **Free Postgres expires 2027-01-10** (30 days after creation): becomes
  inaccessible, then after a 14-day grace period Render **permanently deletes
  it and all data (~2027-01-24)** unless upgraded. **Decision deadline
  2026-12-31** (creation + 20 days). Doing nothing = database deleted in January,
  including the Thierry booking row.
- Free tier has **no backups**. A manual `pg_dump` is due before the decision
  takes effect, whatever is chosen. Known gap: the 2026-12-15 release2 DB
  backup was **NOT taken** — no pg_dump / external PG access from the VM
  (documented limitation, `RELEASE-EVIDENCE-2026-12-15-disclosures.md`).
  Source/media backup exists (`centrico-phase4-staging-2026-12-14.tar.gz`,
  restore-verified) but explicitly does **not** contain production Postgres data.
- App needs **no code change** for any option: dual backend (`DATABASE_URL` set
  → Postgres via `pg`; unset → SQLite), schema + guarded migrations on boot.
  External hosts: SSL with certificate verification by default since 2026-12-14
  (set `DATABASE_SSL_CA` or consciously opt out — first connect otherwise fails
  loudly). Doc/code mismatch to align at decision: pool cap doc 5 vs code 10.

### 3.2 Options (costs as recorded in reports — re-verify at purchase)

| Option | Cost (recorded) | Migration | Backups / ops | Risks / fits when |
|---|---|---|---|---|
| **Render Postgres paid** `basic-256mb` | **$6/mo + $0.30/GB-mo** storage (`basic-1gb` $19/mo in persistence investigation); needs payment method on Render account | **Zero** — upgrade in place, same connection string, expiry removed | Provider-managed (3-day PITR on Hobby per investigation; verify retention); lowest ops | Recurring cost; single provider. Fits "just make it persistent and safe" |
| **Neon free** | **$0, no expiry, no card** (1 GB/project, 100 CU-hours/mo, scale-to-zero wakes in ~hundreds of ms — 2026-12-11 investigation; re-verify limits) | `pg_dump` from Render external URL → restore to Neon → swap `DATABASE_URL` (+ `DATABASE_SSL_CA` if needed) → redeploy. Owner/management must create the Neon account | Provider snapshots/branching per plan (verify); low ops | Free-tier caps, external latency. Fits hard zero budget |
| **Contabo VPS (self-hosted PG + possibly web)** | Included in a VPS already rented for mail/portal; plan price **not recorded — verify, do not assume** | Install/secure Postgres, dump/restore, swap `DATABASE_URL`; web move only after read-only spec check + full test, Render stays fallback, mail untouched | **Self-managed**: scheduled pg_dump + off-site copy + restore drills; highest ops (patching, monitoring, disk, failover) | **SSH access still pending** — public key sent to technician, awaiting IP/port/username in authorized_keys (no password via WhatsApp). Single point of failure; public DB port must never be plaintext (TLS + firewall/IP allowlist) |
| Rejected in investigation | Supabase free $0 (pauses ~7 days low activity — site goes dark; Pro $25/mo); Turso free (archived after 10 days inactivity); Railway ($1 credit, trial deletion); Render persistent disk ($7/mo web + $0.25/GB-mo, zero code change but SQLite-in-prod, no PITR) | — | — | Pause/archive behaviour breaks an unattended booking site (`docs/persistence-options.md`) |

Web-tier note: paid Render web ($7/mo class) or Contabo also removes spin-down/
TTFB ceiling; DB decision and web decision are separable but share the
2026-12-31 deadline conversation. No purchase/DNS/migration without explicit
owner approval (standing gate).

### 3.3 Migration + backup checklist (when management decides — not executed)

From `docs/p0-lane1-db-plan.md`, condensed:
1. **Backup first:** `pg_dump` (external URL, CA or one-off explicit opt-out),
   store off-provider, verify restore into a scratch DB.
2. Provision target, least-privilege DB/user, note connection limit + TLS CA.
3. Freeze window off-peak (booking holds are time-sensitive).
4. `pg_dump -Fc` → `pg_restore`; do not mix partial restore with boot DDL.
5. Verify row counts (reservations/guests/payments/notification_logs/units/
   photos), spot-check refs/statuses (Thierry 1,470), identity sequences.
6. Swap `DATABASE_URL` (+ `DATABASE_SSL_CA`), redeploy, check boot logs + /admin.
7. Smoke: PG tests, concurrent-pair + approval checks, one manual booking +
   approval + cancellation on staging, availability timing.
8. Rollback: keep old DB untouched until smoke passes; rollback = old
   `DATABASE_URL` + redeploy (reconcile any writes in the window manually).
9. After: recurring backups + off-site copy, renewal reminder, update
   `DEPLOYMENT.md` (host/plan/pool/TLS) in the same change.
Daily production standard (`DEPLOYMENT.md`): `pg_dump` daily + off-site copy;
SQLite `npm run backup` is dev-only.

---

## 4. Google GBP / GSC / GA4 checklist

Status: **BLOCKED on management access** — no GBP manager access, no GSC/Bing
submission recorded, no real GA4 ID (`PHOTOS-SEO-2026-12-15.md`,
`ORGANIC-GROWTH-REPORT-2026-12-12.md` §J, `BUSINESS-READINESS-AUDIT-2026-12-14.md`
C5). Site side is ready: sitemap 124 URLs, robots allow + /admin,/api disallow,
staging noindex verified, canonicals to centrico.ma, hreflang FR/AR/EN/ES +
x-default, schema without disputed postal/specs, llms.txt; admin settings hold
`ga4_id`/`google_ads_id` placeholders (consent-gated loader renders nothing for
a placeholder); dataLayer funnel events already fire. Owner reported Centrico
added him to Google Business but profile does not show and no invite email was
found — **GBP manager access is NOT obtained** (memory topic 2026-12-13).
Meta Ads budget proposed 50 MAD/day, **not approved** (Q8) — do not spend.

### 4.1 GBP (Google Business Profile) — OWNER_REQUIRED first
- [ ] Management answers eligibility gate (`GBP-LOCAL-SEO-PLAN-2026-12-12.md` §7):
      staffed reception/in-person presence per building + hours? exterior
      signage? legal/signage name? postal-code document per address? parking
      truth (site: free street, not private)? who owns the existing Idrissia
      Google entity ("Hôtel Centrico 1", N°64 Av. Tariq Ibn Ziad — likely
      exists, ownership unverified; its amenity list reportedly claims parking,
      contradicting the site)?
- [ ] Outcomes: both staffed → two profiles (Idrissia/Bendiban), each linking to
      its building page with UTM (`utm_source=google&utm_medium=organic&
      utm_campaign=gbp-idrissia|gbp-bendiban`); one staffed → one profile;
      none → **no GBP for the apartments** (Google: holiday homes/vacant
      apartments ineligible; suspension risk) — consider Vacation Rentals via
      connectivity partner instead. Never create duplicates/fake profiles;
      claim the existing Idrissia entity, audit duplicates/wrong pins first.
- [ ] NAP verbatim = site (resolve 90000 vs 90060 first, §5); category =
      closest aparthotel/furnished-apartment option, never "hotel" implying
      un-offered services; **no parking attribute**; no pool/spa/breakfast
      unless confirmed; hours = check-in 14:00–23:00 / check-out 08:00–12:00
      wording, no invented reception hours; phone primary +212 6 60 02 11 17.
- [ ] Real photos per building only (own units; entrance/exterior when supplied,
      §6); weekly post per listing; seed Q&A from site FAQs; honest review flow
      (ask every guest the same neutral way, no incentives/gating/fake reviews,
      reply to all); never copy OTA ratings into GBP/schema. Undated Google
      snapshot 4,8/5, 28 avis stays unpublished until sourced/dated/profile-split.
- [ ] Grant manager access to owner account; track calls/directions/website
      clicks weekly vs confirmed direct bookings.

### 4.2 GSC + Bing
- [ ] GSC: add **Domain property `centrico.ma`**, verify by DNS TXT (Cloudflare
      zone access exists; mail/MX/TXT untouched rule applies), submit
      `https://centrico.ma/sitemap.xml`, inspect `/`, both buildings, one unit
      per building, both guides; request indexing; check hreflang/canonical
      after 7 days. (Sitemap submission not yet done — memory topic 2026-12-13.)
- [ ] Bing Webmaster Tools: import from GSC, submit sitemap; Bing Places same
      NAP as GBP/site.

### 4.3 GA4 (+ Ads IDs)
- [ ] Create GA4 property (Africa/Casablanca, MAD), web stream centrico.ma;
      paste real `G-…` ID into Admin → Paramètres → `ga4_id` (settings value,
      never frontend code); accept consent on site; verify Realtime + funnel
      events in DebugView (`availability_search`, `booking_request`,
      `whatsapp_click`, `phone_click`, `landing_view`, `building_view`,
      `unit_view`, `guide_view`, `booking_form_start`); mark `booking_request`
      key event; link Search Console; create Ads conversions
      (`whatsapp_click`, `booking_request`) only if Ads approved.
- [ ] **Legal precondition:** entering GA4/Ads IDs activates advertising
      cookies/events — privacy/cookie policy + consent mechanism must be updated
      in the same change (current policy says no advertising cookies;
      `booking_request` carries reference+dates+total). Legal review before
      activation (second-audit D7). Visitors stay honestly `null` until GA4.

---

## 5. Legal / NAP — OWNER_REQUIRED (nothing invented, placeholders live)

Pages `/conditions`, `/confidentialite`, `/annulation`, `/a-propos`, `/contact`
(FR/AR/EN/ES via `lib/i18n/policy.ts`) carry honest «à confirmer» placeholders
(`LEGAL-TRUST-PLACEHOLDERS-2026-12-15.md`). Master audit: "legal mentions empty
(8 fields + patente + CNDP)" (P1). Role boundary: owner develops the website
only; missing legal info = marked placeholders, never blocks development,
never invented.

| # | OWNER_REQUIRED item | Current state on site | Blocks |
|---|---|---|---|
| 1 | Raison sociale / legal name + legal form | Trade name "Centrico Hospitality" only; no contracting entity identified | Mentions légales, CGV, payment-provider KYB (CMI/PayZone/ChariPay), GBP claim proof |
| 2 | ICE | Not supplied, not published | Mentions légales / invoicing |
| 3 | RC | Not supplied, not published | Mentions légales |
| 4 | IF (identifiant fiscal) | Not supplied, not published | Mentions légales |
| 5 | Patente | Not supplied, not published | Mentions légales |
| 6 | Legal representative / directeur de publication | Not supplied | Mentions légales |
| 7 | Official contact email for rights requests | None public (contact@centrico.ma is admin-alert recipient; SMTP sending blocked on credentials) | Privacy rights channel (law 09-08 referenced) |
| 8 | Hébergeur identity line | Not published | Mentions légales |
| 9 | CNDP declaration number/status | Not supplied; privacy references Moroccan law 09-08; retention/purge + rights procedure incomplete | Paid traffic / GA4-Ads activation, pre-launch checklist |
| 10 | Official NAP — Idrissia address + postal | Av Tarik Ibn Ziad N°64, Idrissia; postal **90000 vs 90060 disputed**, omitted from schema deliberately | GBP/citations/schema consistency, local SEO |
| 11 | Official NAP — Bendiban address + postal | Rue Florencia Lt 74 vs 4 Florencia St; 90000 vs 90060 disputed | Same as above; OTA NAP corrections management-side |
| 12 | Deposit/caution policy + RIB | «À confirmer» (§1.2) | Guest deposit collection, Thierry loop |
| 13 | Payment methods on site | «À confirmer»; pay on arrival live; online payment OFF, mock provider only, Stripe unavailable in Morocco | Online prepayment (final phase) |
| 14 | ID documents required at check-in | «À confirmer» | Check-in procedure copy |
| 15 | Pets policy final | Site "on request à confirmer" vs partner mostly not allowed (C14 allowed) — CONFLICT | Policy copy, OTA flag corrections |
| 16 | Check-in/out final windows | Site 14–23 / 08–12 vs partner ends 00:00/23:30, starts 15:00 (C6/C13); C15 partner check-out 00:00 error | Policy copy, GBP hours, extranet fixes |
| 17 | Cancellation (settled — for reference) | Free until 7 days before arrival; late/no-show first night due; pay on arrival; deployed ×4 languages. OTA cancellation terms unextracted | OTA-side alignment only |

Trust disclosures that must stay until evidence changes: no smoke/CO alarm
listed 17/17; Bendiban construction notice to 31 Dec 2026 10:00–18:00
(date-gated, auto-expires; recheck late Dec — Airbnb extended 15→20→31);
house rules families/married/same-gender friends (C4 narrower; C2 exemption
removed staging); parking free on street, not private (OTA "on premises/on
site" flags are errors for management to fix); ratings per-unit sourced/dated,
never transferred.

---

## 6. Missing photos (management upload, originals)

147 own-listing photos wired, WebP 480/828/1280/1600, room-specific alts,
0 duplicates/missing files; bathroom + kitchen complete 17/17; max real
quality 1440px (no 4K claim — originals needed from management)
(`PHOTOS-SEO-2026-12-15.md`, `OWNER-APPROVAL-PACKAGE-2026-12-15.md` §5).

- **Entrance/exterior missing:** C5, C7, C8, C10, C12, C14 (6 units)
- **Terrace missing:** C3, C9, C15 (3 units)
- Rules: own-unit real photos only, never another unit's or generated photos;
  entrance/exterior shots also serve GBP verification proof (§4.1).
  P2 housekeeping: `public/` 77M/820 files incl. 28M JPG originals to trim.

---

## 7. Consolidated owner questionnaire (from OWNER-QUESTIONNAIRE-2026-12-15.md)

1. Source URLs for relayed specs (C6/C8/C13/C15/C16 Booking, C12 Airbnb).
2. Approve production release (currency + specs + policy C2)? → §1.1
3. C10 bedrooms? Building map C6/C7/C8/C10/C11? C11 sleeping? C14/C15 beds?
   Surfaces C7/C9/C10/C11/C12/C14? Balcony terms? C2 surface 70 or 45? → §2
4. Prices C6/C7/C12 + seasonal grid all 17. → §2
5. Guest deposit %/amount + RIB + deadline; written terms + management deposit
   amount taken. → §1.2–1.4
6. Legal identity + official NAP/postal + pets + check-in/out. → §5
7. Hosting/Postgres decision by **2026-12-31** (expiry 2027-01-10); Contabo SSH. → §3
8. GBP manager access, GSC/Bing, GA4/Ads IDs; Meta budget (50 MAD/day proposed,
   not approved). → §4
9. Missing entrance/terrace originals. → §6
10. Final phase: SMTP contact@centrico.ma credentials (secure entry only),
    WhatsApp Business API provider, per-unit iCal .ics (Airbnb IDs C1–C17 +
    Booking hotel_ids for 15 on file; C7/C12 NONE; current links are NOT .ics).

*End of draft — docs only, no production/code/DNS/hosting change made or implied.*


## P1 technical
# CENTRICO — P1-tech (2026-12-15, staging code only, not pushed/deployed by this lane)

## SETUP_DISABLED verification (read-only)
`GET /api/admin/setup` → HTTP 200 `{"needed":false}` on BOTH
https://centrico-staging.onrender.com and https://centrico.ma
(2026-12-15 ~03:05 and ~03:11 UTC). First-owner setup is not open on
either environment. Caveat: GET alone cannot distinguish
`SETUP_DISABLED=1` from "admin already exists" (both return
needed:false by design in app/api/admin/setup/route.ts); proving the
env var itself would need a POST attempt or host env access, neither
done (read-only lane). Owner/technician: confirm SETUP_DISABLED=1 in
Render env for staging (ephemeral DB) — prod admin existing is enough
there, but setting it is harmless defence in depth.

## 1. Guest notification fallback (no e-mail)
`lib/notify.ts notifyGuest()`: valid e-mail → e-mail channel
(queued only if SMTP configured, else logged_only); no/invalid e-mail
→ WhatsApp MANUAL queue (`logged_only`, guest's normalized phone,
ready text + wa.me link in Notifications, admin marks sent — no
WhatsApp Business API, none claimed); no usable phone → admin
dashboard alert with the intended message (never queued to the house
number). Wired into booking creation (pending/confirmed/awaiting),
approve/reject/cancel, expiry, and admin awaiting-payment. Pending
ack dedupe key matches the automation sweep (`ack:<id>:wa`), so no
double queue.

## 2. AWAITING_PAYMENT hard checkout gate
`lib/payment-intents.ts checkoutGate()/assertFlagEnableAllowed()`:
ready = usable provider + adapter producing a checkout URL. Mock is
hard-refused in production (previously allowed with a secret), so
deposit/online flags cannot be enabled in prod until a real acquirer
adapter (CMI/PayZone/ChariPay) exists. Enforced server-side in
PATCH /api/admin/flags (409 CHECKOUT_NOT_READY; UI mirrors/disables),
instant booking creation (falls back to manual pending), admin
"Attente paiement" (refused untouched without payment flag + ready
checkout + priced total; otherwise creates/reuses an open intent and
notifies the guest with the link), and admin intent creation.
Confirmation page now renders the open intent's checkout button +
amount + deadline from the DB record (4 languages, mock labelled,
no-prepayment line suppressed while awaiting); guest awaiting
messages carry the absolute checkout link.

## 3. WhatsApp display single source of truth
New `lib/contact.ts` (WHATSAPP_DIGITS/FIXED_DIGITS → display/E164/tel
derived). wa.me links, header/footer/contact display, tel:, JSON-LD,
meta descriptions, about page, guest templates ({whatsapp}), seed
settings all derive from it; legacy DB settings
whatsapp_number/phone_display/phone_fixed are ignored and no longer
editable in admin (read-only canonical display in Paramètres).
Test scans lib/app/components: no number literal outside contact.ts.
To change the public number: edit lib/contact.ts only.

## Tests
- `npm run test:p1-tech` 31/31 (new tests/p1-tech.ts)
- ultimate 51/51 · p0-email 35/35 · npm test 19/19 · phase2 66/66 ·
  lane-a 19/19 · organic 25/25 · seo 42/42 · es 120/120 · assistant 9/9
- vision5 16/17: `bi: funnel conversion` fails (stats/growth UTC
  drift, untouched by this lane; pre-existing P2/P3 note)
- `npx tsc --noEmit` clean · `npm run build` PASS
- No prod/deploy/push/prices/design change. Coordinator pushes.

## P2/P3
# P2/P3 hardening — staging only (2026-12-15)

Scope: assess + implement only safe low-risk fixes, with tests.
No production deploy, no push, no design change, no new integration.
Tests: `npm run test:p2p3` (10 checks), `test:assistant` (9),
`test:organic` (25), `test:lane-a` (19). Note: a concurrent lane was
editing `lib/booking.ts` during this pass; `tsc --noEmit` showed one
error in that lane's in-flight code (`NotificationEvent | undefined`,
booking.ts:963) — not from this change set, left untouched.

## Implemented (safe)

### Headers / CSP (`next.config.mjs`)
- Added `Cross-Origin-Opener-Policy: same-origin` and
  `X-Permitted-Cross-Domain-Policies: none`. No popup/OAuth flow
  exists; WhatsApp links and the Maps iframe are unaffected.
- CSP: explicit `worker-src 'self'` + `manifest-src 'self'`
  (previously inherited from `default-src`).
- HSTS already `max-age=31536000; includeSubDomains`. `preload`
  deliberately NOT added: it is effectively irreversible and commits
  every subdomain — owner decision, after confirming all subdomains
  are HTTPS-ready.

### CSP `unsafe-inline` — assessed, NOT removed
`script-src`/`style-src` keep `'unsafe-inline'`. Removing it today
would break the site: Next.js inline bootstrap/RSC payload scripts,
JSON-LD `<script>` blocks on every view, and 94 inline `style={{}}`
props. Proper fix is a nonce rollout, in order:
1. Middleware generates a per-request nonce, sets CSP there
   (`script-src 'self' 'nonce-…' 'strict-dynamic'`), passes nonce via
   request header; root layout reads it for JSON-LD scripts.
2. Verify GTM/GA4 still loads under `strict-dynamic` (it injects
   further scripts; test with a real GA4 ID + consent granted).
3. `style-src`: Next/font and React inline styles need
   `'unsafe-inline'` or hashed styles; React `style` props cannot
   carry nonces. Realistic end state: nonce scripts + keep
   `style-src 'unsafe-inline'` (much lower risk than script), or a
   CSS refactor moving the 94 inline styles to classes.
4. Ship first as `Content-Security-Policy-Report-Only` with a
   report endpoint, watch violations on staging, then enforce.
Until then the residual risk is XSS-via-injection only; there is no
known injection sink (React escaping, JSON-LD via `jsonLdScript`,
policy HTML is first-party copy).

### Rate limiting (`lib/ratelimit.ts`, photo/iCal routes)
- In-memory limiter is per-process: N instances = N× limit, restart
  resets buckets. Acceptable on the current single Render instance.
  Before scaling out: shared store (Redis/Upstash) or platform
  limiting. Documented in code; numbers were not raised to compensate.
- Fixed unbounded growth: buckets were never deleted, so rotating
  source IPs grew the map forever. Now swept hourly + hard cap
  10,000 keys with oldest-first eviction.
- `clientIp` trusts only the last XFF hop (Render appends it). Behind
  any other proxy/CDN this assumption must be revisited.
- New limits on previously unlimited public endpoints:
  `GET /api/photos/[id]` 600/min/IP (gallery pages load many; stops
  scraping + base64 DB decode abuse), strict numeric id, mime
  allowlist (jpeg/png/webp, stored value never reflected), ETag/304,
  SWR cache. `GET /api/ical/[token]` 120/min/IP (OTA pollers share
  IPs and poll a few times/hour/unit — cannot break real sync),
  `Cache-Control: private, no-store` (token URL is the credential;
  previously no cache header, so shared caches could store it),
  nosniff. 429s carry `Retry-After: 60`.
- Remaining: other routes' 429s lack `Retry-After` (cosmetic);
  login/setup/reset/booking/availability/events/webhook/cron/offers/
  assistant/confirmation were already limited.

### Media cache (non-hashed filenames)
`/media/*` was `max-age=2592000, stale-while-revalidate=2592000`
(30d+30d) despite a comment saying 1 day: a replaced photo at the
same URL could stay stale ~60 days. Now 7d + 7d SWR, never
`immutable`. Long-term: content-hash or version filenames
(`centrico-3-1.<hash>.webp`) at generation time, then immutable
1y caching is safe. That touches seed photo paths + LuxImage
convention — proposal only, not done here.

### 28–30 MB JPG derivatives — proposal only
Measured: 163 JPGs = 29.6 MB, 652 WebP variants = 40.2 MB,
`public/` = 77 MB total (incl. 5.2 MB surprises.mp4). Browsers are
served WebP via LuxImage srcset; JPGs are (a) sources for
`scripts/gen-webp.mjs`, (b) OG/Twitter images, (c) DB photo URLs
that LuxImage rewrites to WebP. So JPG weight costs deploy size /
cold-start disk, not visitor bandwidth. Proposal (needs its own
change + visual QA): move JPG sources out of `public/` to
`assets-src/media/` (not deployed), keep only the handful of OG
JPGs public, point gen-webp at the source dir, and keep DB URLs
unchanged (they name the WebP stem). Risk: any direct JPG link /
crawler image index entry 404s — check Search Console image
traffic first. Not implemented: touches seed paths and deploy shape.

### Assistant unverified flags
DTO had `priceMad` with no verification status: C6 (Booking 714
observed, 669 displayed, not reconciled), C7/C12 (no Booking
listing) looked identical to verified-booking snapshots. Added
`priceUnverified` (from `PRICE_SOURCE_STATUS` in lib/seed) to the
DTO and an explicit « tarif à confirmer par l’administration »
suffix (FR/EN/AR/ES) on assistant cards + comparison table.
Existing flags already correct: building-to-confirm (6/7/8/10/11),
disputed specs, terrace-to-confirm, indicative-price labelling.
Also fixed a pre-existing parse bug found by the assistant test:
"5 voyageurs" captured the noun as the number, so guest-count
filtering from free text silently never applied.

### Funnel windows / event forgery / CTA tracking / UTC drift
- Forgery (fixed): `booking_request`, `availability_search` and
  `payment_start` were accepted by public `POST /api/events`, so
  anyone could inflate the funnel. They are now server-only
  (`trusted: true` from bookings/availability routes after the real
  action). Client `pushEvent` dataLayer behaviour unchanged.
  `unitSlug`/`location` grouping keys are now shape-validated;
  junk is dropped instead of stored.
- Windows (labelled, one ratio fixed): event counts are rolling
  30×24h on UTC timestamps, while reservation totals in the same
  payloads (growth/stats/marketing) are all-time — dividing one by
  the other was meaningless. Payloads now carry
  `windowDays`/`windowTimezone`, and growth adds
  `bookingRequests30d` for same-window ratios. Admin UI copy should
  say "30 j (UTC, glissant)" vs "total" where both appear.
- UTC drift (fixed): "today" for arrivals/departures/occupancy/
  follow-ups/dashboard used UTC date; now Africa/Casablanca
  (`todayCasablanca`) in growth/stats/crm/booking dashboard.
  `created_at` (UTC text) is now parsed with explicit `Z` in growth
  age/24h math instead of relying on server-local timezone.
  Event-window SQL still uses UTC `datetime('now','-30 days')` —
  consistent as a rolling window; switching to Casablanca calendar
  days is a reporting-definition change for management to choose.
- CTA tracking gaps (fixed): assistant-card WhatsApp clicks now
  carry the unit slug (was location-only); SmartCta
  check-availability button now emits an event (was untracked).
  Remaining known gaps: header has no WhatsApp CTA to track
  (phone only, tracked); assistant "Réserver"/"Voir" clicks and
  collection card clicks are not first-party events (dataLayer
  only where TrackLink is used). PageView fires once per mount;
  React StrictMode double-invoke is dev-only.

### CSS payload / readability / axe
- `app/globals.css` 155,952 B raw / ~33 KB gzip, plus
  smart-assistant 6.3 KB, immersive-tour 7.3 KB,
  assistant-launcher 1.1 KB, admin 10.8 KB (admin-only). One global
  sheet for all 4 languages + all page types: splitting per-route
  is a design-system refactor, not a safe drive-by. Cheap wins if
  wanted later: purge unused selectors with coverage data, split
  admin/assistant/tour (already separate), minify is handled by Next.
- Readability: body 16px/1.65 is good; 49 declarations at
  8–11px (eyebrows, badges, labels — mostly uppercase tracked
  microcopy, by design). Contrast computed: muted #7d7263 on ivory
  4.22:1 (fails AA 4.5 for small text — used for `.small`, field
  labels, meta), bronze #9a7b4f on ivory 3.54:1 (decorative rules/
  large text only — check any small text use), bronze-dark 5.14:1,
  champagne on ink 7.52:1, white on WhatsApp green 5.32:1.
  Fixing muted/bronze is a palette decision (design change) —
  flagged, not changed. Suggested: darken `--muted` one step
  (≈#6f6455 → ~4.9:1) after owner visual approval.
- axe: not installed and no new dependency added in this lane.
  Manual checks done: assistant dialog has role/aria-modal/labelledby,
  Esc + focus trap, aria-pressed compare toggles, decorative images
  aria-hidden with real alt once per photo, focus-visible outline
  present. Recommend adding `@axe-core/playwright` (or pa11y) to CI
  against staging home/unit/reservation/assistant-open states;
  expect findings on the contrast items above and 11px labels.

### npm audit
Could not run: the registry audit endpoint is blocked by egress
policy (`403 policy_denied` on POST /-/npm/v1/security/audits/quick).
Dependency surface is small (next 15.5.29, react 19.3.1, pg, zod,
bcryptjs, ical-generator; dev: tsx/typescript/@types). Run
`npm audit` from an unrestricted network before launch and pin
`next` updates promptly — it is the only internet-facing framework
dependency. `sharp` is used by scripts/gen-webp.mjs but is not in
package.json (transitive via next) — declare it as a devDependency
when that script is next touched, so a Next upgrade cannot silently
break variant generation.
