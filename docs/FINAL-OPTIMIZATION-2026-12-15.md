# CENTRICO — Final Optimization & Organic Growth Preparation (2026-12-15)

Staging only. Production read-only, no DNS, no production deploy, no
production price change. Gmail SMTP, WhatsApp Business API and iCal NOT
activated (final phase). Booking.com remains authoritative pricing
source, with one explicit management rate below.

Lane reports: `LANE-A-PERF-SEO-2026-12-15.md`,
`ORGANIC-PSI-SCREENSHOTS-LANE-C-2026-12-15.md`,
`PRICING-RECONCILIATION-C6-C7-C10-C12-2026-12-15.md`.

## 1. Performance

Root causes: every public page SSR (`private, no-store`), `headers()` +
DB in root layout, Smart Assistant 17-unit DTOs serialized into every
page (41.9 KB of 59.5 KB on /conditions) + dialog bundle in First Load,
same 3 catalog queries per render.

Implemented on staging (availability-preserving):

- Assistant lazy-load: layout renders launcher only (no DB); dialog
  chunk (42.8 KB raw / 14.9 KB gzip + CSS) and DTOs load on intent/click
  via rate-limited `GET /api/assistant?lang=` (`private, no-store`,
  `SMART_ASSISTANT=off` kill switch). Availability still only from
  `POST /api/availability`.
- Catalog display cache 30 s in-process (promise-shared, failures not
  cached, admin mutations bust). Display only — availability/quotes/
  booking read fresh via `lib/booking`, never server-data.
- Removed copy-paste `force-dynamic` from guide/about ×4 locales.
  Layout `headers()` still forces dynamic; ISR needs locale route-group
  phase. Sitemap stays force-dynamic + `s-maxage=3600, SWR`; robots 1 d.
- Layout DB now only GA4 setting (5 s cache).

Before/after HTML (local prod build, median of 5): home 244,719 →
222,727 B (−9.0%); /es −8.8%; unit C2 143,853 → 121,967 (−15.2%);
contact −26.9%; guide/conditions −37.9%. Assistant chunk/CSS verified
absent from initial tags. Local times fell but shared-CPU noise — bytes
are the trustworthy metric.

PSI: BLOCKED honestly. PSI API unauthenticated staging mobile returned
HTTP 429 quota limit 0/day after ~154 s; no key in scope; not retried.
No PSI medians claimed. Local Lighthouse fallback (proxy-distorted,
relative only, CLS trustworthy), staging home ×3 medians: mobile perf
47, a11y 100, CLS 0.005, FCP/LCP 3.28 s; desktop perf 75, a11y 100,
CLS 0.003, FCP/LCP 1.77 s. SEO 58 = staging noindex (correct).
After staging deploy, PSI median-of-3 still required with key/phone.

## 2. SEO completion

- FR home canonical slash-less everywhere (canonical, hreflang, sitemap,
  JSON-LD, llms.txt): 124/124 URLs canonical == loc, 5 hreflang each,
  620 alternates.
- Brand suffix unified `| CENTRICO` all locales/titles.
- ES meta shortened: unit descriptions max 173 → 144 chars; all static
  descriptions ≤160 all locales (124-URL crawl). Guide-compare Bendiban
  count fixed 7 → 13 (5 provisional flagged).
- 535 image alts reviewed: meaningful photos already localized; 181
  empty are decorative duplicates — now `aria-hidden`; crawl 0
  empty-alt without aria-hidden on 124 URLs.
- llms.txt verified facts only: free street parking, cancellation
  ≤7 d free / first night after, indicative prices Booking.com source,
  deposit terms confirmed personally (no amount), Bendiban works to
  31 Dec 2026, 24 markdown route links. Cached 1 week — slow propagation.
- Sitemap 124 locs, reservation/confirmation excluded; robots disallows
  admin/api, AI crawlers allowed; staging noindex untouched.

## 3. Pricing integrity + C10 owner addendum

Booking.com authoritative. 13 verified-booking (C1 620, C2 735, C3 735,
C4 735, C5 702, C8 661, C9 744, C11 744, C13 744, C14 744, C15 669,
C16 669, C17 599 MAD/night, Jan-2027 standard rounded, Genius rejected
as base).

C10: audit showed 1,436 because on 2026-12-14 correction 2 filled
no-Booking-price units from Airbnb and C10's only available Airbnb
period was 16–18 Jul-2027 peak at 1,435.50/night → 1,436 indicative,
later flagged unverified. Booking evidence: from 893 (Sep, summer
higher). Owner/management approved rate: **700 MAD/night — applied
STAGING ONLY** (`lib/seed.ts` snapshot + `management-approved` status +
one-time marker `price_c10_management_2026_12_15`, never clobbers admin
edits; `price_verified` stays 0, display indicative). Quote verified:
C10 2n = 1,400, 7n = 4,900; synthetic booking stored total 1,400.
Production still shows 1,436 until explicit approved deploy. No other
price changed.

C6 displayed 669 unchanged, Booking observed from 714 (May) flagged
`unverified-booking-observed-not-applied` pending owner approval.
C7/C12 displayed 658 unchanged, no Booking listing, unverified.
Seasonal grid still missing — not invented.

## 4. Organic growth preparation

17 pages: unique titles/meta/keywords/editorial, 147 real photos,
schema clean, provisional units omit address. Unique prose thin
(story ~35–55 words) — template duplication main risk; deepen only
from documented facts. Defects logged: weak/duplicated H1s C5–C17,
C13 meta "à Bendiban à Bendiban", C6/C12 capacity repeat, generic DB
photo alt, bestFor duplicates, related-rail indegree skew (C10–C15
near-orphans; rotate rail cyclically + cross-building link recommended,
not implemented this pass). Missing content: arrival logistics,
separate Idrissia/Bendiban pages, practical stay/FAQ from real guest
questions — all gated on management facts. Local SEO: resolve postal
code/building/GBP access first; two GBP listings with UTM; NAP audit;
neutral review asks; earned links only; GSC/Bing sitemap + measurement.
No invented NAP/reviews/backlinks.

## 5. Screenshots

Before: `docs/final-optimization-screenshots/before-{home,unit-centrico-3}-{mobile,desktop}.png`
(390×844, 1440×900, staging, visually verified). After screenshots to
be taken post-deploy on staging (visual change is launcher-only; layout
unchanged by design).

## 6. Tests

Lane A new `tests/lane-a-perf-seo.ts` 64/64; pricing-integrity 17/17;
management-facts 31/31; assistant 9/9; phase2-backend 66/66; es 120;
seo 42; safe 18; correction2 16; senior lane-a 19, lane-c 81; lane-b
17; run 19; ultimate 51; organic 25; tour 23. `tsc --noEmit` clean,
`next build` clean. Secrets scan before push (see commit record).

## 7. Blockers (owner/management)

PSI key/phone run; C6 price decision; C7/C12 management rates; seasonal
grid; deposit policy + RIB; SMTP credentials (secure); WhatsApp API
provider/token; iCal final phase; GBP/GSC access; postal code/NAP;
building 6/7/8/10/11 + beds 12/14/15 confirms; hosting/Postgres
decision by 2026-12-31 (free PG expires 2027-01-10); ISR route-group
phase if SSR TTFB dominates; production deploy approval (incl. C10 700).

## 8. Production release + rollback plan (no deploy made)

Release only on explicit owner approval: (1) backup prod DB + record
main SHA; (2) curated secrets-scanned push staging→main (never whole
directory); (3) verify home FR/AR/EN/ES, 17 units, C10 700, sitemap
124, availability, assistant launcher/API, admin login, noindex absent
prod; (4) PSI median-of-3 prod. Rollback: re-push previous curated
tree / reset main to recorded SHA; C10 marker is one-time and admin
edits preserved — price rollback via admin edit if needed. DNS/hosting
unchanged.
