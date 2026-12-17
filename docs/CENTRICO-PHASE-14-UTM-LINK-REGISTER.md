# CENTRICO Phase 14 — UTM Link Register (Lane B, docs only)

Date: 2026-12-17 · **DOCS ONLY — nothing in this register is live.**
No Instagram edit, no GBP claim/edit/suggest-edit, no publishing, no ads,
no production change was made or is authorised by this document. Every
link below is **PREPARED** until the account holder / management applies
it and the application is recorded in §7.

Purpose: one governed set of tagged links so that a visit arriving from
Instagram (bio / story / reel / creator) or from a Google Business
Profile can be told apart from organic search and direct traffic in
(a) GA4 `G-X3RQ865EGC` session source/medium/campaign and (b) the
first-party attribution stored on events and reservations
(`lib/attribution.ts`, `components/format.tsx`, `lib/stats.ts`).
Companion doc: `CENTRICO-PHASE-14-BOOKING-ATTRIBUTION-PLAN.md`.

---

## 1. Why the naming convention is what it is (code-verified)

The convention is dictated by the attribution code already in the repo.
Three facts drive everything:

1. **First-party channel is derived from `utm_medium` only**
   (`classifyAttribution`, `lib/attribution.ts`):
   `cpc/ppc/paid/paid-search/paid-social/display` → `paid`;
   `organic/seo` → `organic`; `social/social-media` → `social`;
   `email/newsletter` → `email`; **any other medium → `referral`**;
   no UTM + search referrer → `organic`; no UTM + social referrer host
   → `social`; no UTM + other referrer → `referral`; else `direct`.
2. **`utm_content` and `utm_term` are NOT captured first-party.**
   `captureAttribution()` (`components/format.tsx`) reads only
   `utm_source`, `utm_medium`, `utm_campaign`. The stored attribution is
   `{channel, source, medium, campaign, landingPath, referrerHost}`.
   GA4 does read `utm_content` automatically (session manual ad
   content), so it is kept as a mirror — but **placement/item identity
   must live in `utm_campaign`**, or first-party reporting cannot tell
   a bio click from a story click.
3. **Labels are sanitised**: lowercased, characters outside
   `[a-z0-9._- ]` stripped, spaces → hyphens, max 80 chars
   (`cleanLabel`). Accents, capitals and `+` in a campaign name would be
   silently mangled — so the register uses lowercase ASCII + hyphens
   only, and what is written here is exactly what will be stored.

### Correction to earlier phases (superseded, never applied)

- Phase 13 Instagram package proposed
  `utm_medium=<bio|social|reel|story>&utm_campaign=phase13_direct_booking&utm_content=<item>`.
  Under fact 1, `medium=bio/reel/story` would classify first-party as
  **`referral`, not `social`**, and under fact 2 the item id in
  `utm_content` would be invisible first-party. **Do not use that
  scheme.** It was never applied (no bio link exists today, Phase 13
  audit 2026-12-16), so switching now breaks no data series.
- Phase 5 bio doc proposed `utm_medium=social&utm_campaign=direct_booking`.
  Medium was right; campaign carried no placement. Superseded by §2.
- Phase 13 GBP audit recommended **plain `https://centrico.ma/`, no UTM
  on GBP**. §6 prepares tagged GBP variants for a future management
  decision; it does not overturn that recommendation. Until management
  decides otherwise, plain URL stays.

## 2. Naming convention

```
https://centrico.ma<path>?utm_source=<source>&utm_medium=<medium>&utm_campaign=<campaign>&utm_content=<content>
```

| Parameter | Allowed values | Rule |
|---|---|---|
| `utm_source` | `instagram` · `google-business-profile` | The platform, never the person. Creator identity goes in campaign, not source, so all Instagram traffic aggregates under one source. |
| `utm_medium` | `social` (Instagram) · `referral` (GBP) | Fixed per source. `social` is the only value that yields first-party channel `social` and GA4 Organic Social. `referral` keeps GBP out of both `organic` (SEO) and GA4 Organic Search. |
| `utm_campaign` | `ig-<placement>-<item>[-<lang>]` · `gbp-<profile>` | Carries placement + item because first-party sees nothing else. Placements: `bio`, `story`, `reel`, `post`, `creator`, `dm`, `highlight`. Items: `evergreen`, `s01`–`s10`, `r01`–`r10`, `p01`…, creator handle. Lang suffix `-fr`/`-ar` only when the same item exists in both languages. |
| `utm_content` | mirrors campaign item (`bio`, `s01`, `r04`, handle…) | GA4-only mirror (session manual ad content). Never the sole carrier of identity. |
| `utm_term` | — | **Never used.** Not captured first-party; reserved for paid search, which does not exist. |

Paths (verified against `app/` routes; FR unprefixed, AR under `/ar`,
same slugs — `lib/i18n/index.ts`):

| Destination | FR path | AR path |
|---|---|---|
| Home | `/` | `/ar` |
| Building CENTRICO 1 (Idrissia, C1–C4) | `/proprietes/centrico-1` | `/ar/proprietes/centrico-1` |
| Building CENTRICO 2 (Bendiban, C5–C17) | `/proprietes/centrico-2` | `/ar/proprietes/centrico-2` |
| Apartment N (1–17) | `/appartements/centrico-N` | `/ar/appartements/centrico-N` |
| Family landing | `/appartements-famille-tanger` | `/ar/appartements-famille-tanger` |
| Luxury landing | `/appartements-luxe-tanger` | `/ar/appartements-luxe-tanger` |
| Centre landing | `/appartements-centre-tanger` | `/ar/appartements-centre-tanger` |
| Romantic landing | `/sejour-romantique-tanger` | `/ar/sejour-romantique-tanger` |
| Reservation form | `/reservation` | `/ar/reservation` |
| Contact | `/contact` | `/ar/contact` |
| Tangier guide | `/guide-tanger` | `/ar/guide-tanger` |

Landing-page rule: link to the page that matches the content (unit
story → that unit's page; building reel → building page; generic →
home). Do not deep-link cold traffic straight to `/reservation` except
a story/DM whose explicit subject is dates/booking; the form needs the
apartment context first. Language rule: FR content → FR path, AR
content → `/ar` path; never send AR content to the FR home and rely on
the language switcher.

## 3. Instagram bio links (PREPARED — account holder applies)

Only one bio link set can be live. FR is the recommended primary
(Phase 5/11/13); the AR variant is prepared in case management chooses
an AR-first bio. Website link first, WhatsApp link second (existing
Phase 11 package order; WhatsApp `wa.me` link carries no UTM — it
leaves the site, and a WhatsApp click is an intent signal, never a
booking).

| ID | Use | Exact URL | Status |
|---|---|---|---|
| BIO-FR | Bio website link (primary, recommended) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-bio-evergreen&utm_content=bio` | PREPARED |
| BIO-AR | Bio website link (alternative, AR-first bio only) | `https://centrico.ma/ar?utm_source=instagram&utm_medium=social&utm_campaign=ig-bio-evergreen-ar&utm_content=bio` | PREPARED (alternative — not both) |
| BIO-IDR | Optional 3rd bio link, Idrissia building | `https://centrico.ma/proprietes/centrico-1?utm_source=instagram&utm_medium=social&utm_campaign=ig-bio-idrissia&utm_content=bio-idrissia` | PREPARED (optional) |
| BIO-BEN | Optional 4th bio link, Bendiban building | `https://centrico.ma/proprietes/centrico-2?utm_source=instagram&utm_medium=social&utm_campaign=ig-bio-bendiban&utm_content=bio-bendiban` | PREPARED (optional) |

Notes: `ig-bio-evergreen` never changes while the bio link is live —
renaming it splits the series. If the bio destination ever changes
(e.g. home → family landing), keep the campaign, change only the path,
and log the date in §7 so the break is explainable.

## 4. Story links (link stickers; also highlights)

Story link stickers are the one Instagram surface where a per-item URL
is directly tappable. Default destination home FR; unit/building
stories must swap the path per §2 while keeping the campaign id.
S01–S10 ids match the Phase 13 story concepts.

| ID | Use | Exact URL | Status |
|---|---|---|---|
| STORY-S01 | Story link sticker S01 (home FR default) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s01-fr&utm_content=s01` | PREPARED |
| STORY-S02 | Story link sticker S02 (home FR default) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s02-fr&utm_content=s02` | PREPARED |
| STORY-S03 | Story link sticker S03 (home FR default) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s03-fr&utm_content=s03` | PREPARED |
| STORY-S04 | Story link sticker S04 (home FR default) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s04-fr&utm_content=s04` | PREPARED |
| STORY-S05 | Story link sticker S05 (home FR default) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s05-fr&utm_content=s05` | PREPARED |
| STORY-S06 | Story link sticker S06 (home FR default) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s06-fr&utm_content=s06` | PREPARED |
| STORY-S07 | Story link sticker S07 (home FR default) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s07-fr&utm_content=s07` | PREPARED |
| STORY-S08 | Story link sticker S08 (home FR default) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s08-fr&utm_content=s08` | PREPARED |
| STORY-S09 | Story link sticker S09 (home FR default) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s09-fr&utm_content=s09` | PREPARED |
| STORY-S10 | Story link sticker S10 (home FR default) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s10-fr&utm_content=s10` | PREPARED |
| STORY-AR | AR story link sticker (pattern, example s01) | `https://centrico.ma/ar?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s01-ar&utm_content=s01` | PREPARED (pattern — swap id) |

Worked unit-specific examples (same campaign, matched path):

| ID | Use | Exact URL | Status |
|---|---|---|---|
| STORY-UNIT-FR | Story about one apartment (example: Centrico 4) | `https://centrico.ma/appartements/centrico-4?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s04-fr&utm_content=s04` | PREPARED (pattern — swap unit + id) |
| STORY-UNIT-AR | AR story about one apartment (example: Centrico 17) | `https://centrico.ma/ar/appartements/centrico-17?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-s08-ar&utm_content=s08` | PREPARED (pattern — swap unit + id) |
| STORY-BLDG-FR | Story about Bendiban building | `https://centrico.ma/proprietes/centrico-2?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-bendiban-fr&utm_content=bendiban` | PREPARED |
| STORY-DATES-FR | Story whose subject is dates/booking | `https://centrico.ma/reservation?utm_source=instagram&utm_medium=social&utm_campaign=ig-story-dates-fr&utm_content=dates` | PREPARED |

## 5. Reel / post links and creator campaigns

Reel and post **captions are not clickable** on Instagram. A reel's
tagged URL is therefore used only where a tap exists: story reshare of
the reel (link sticker), DM reply, or a future surface that accepts a
link. Caption copy stays "link in bio" and the bio link (BIO-FR)
carries the attribution; do not paste a long UTM URL into a caption
expecting clicks. R01–R10 ids match the Phase 13 reel concepts.

| ID | Use | Exact URL | Status |
|---|---|---|---|
| REEL-R01 | Reel R01 — story reshare sticker / DM only (caption not clickable) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-reel-r01-fr&utm_content=r01` | PREPARED |
| REEL-R02 | Reel R02 — story reshare sticker / DM only (caption not clickable) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-reel-r02-fr&utm_content=r02` | PREPARED |
| REEL-R03 | Reel R03 — story reshare sticker / DM only (caption not clickable) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-reel-r03-fr&utm_content=r03` | PREPARED |
| REEL-R04 | Reel R04 — story reshare sticker / DM only (caption not clickable) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-reel-r04-fr&utm_content=r04` | PREPARED |
| REEL-R05 | Reel R05 — story reshare sticker / DM only (caption not clickable) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-reel-r05-fr&utm_content=r05` | PREPARED |
| REEL-R06 | Reel R06 — story reshare sticker / DM only (caption not clickable) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-reel-r06-fr&utm_content=r06` | PREPARED |
| REEL-R07 | Reel R07 — story reshare sticker / DM only (caption not clickable) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-reel-r07-fr&utm_content=r07` | PREPARED |
| REEL-R08 | Reel R08 — story reshare sticker / DM only (caption not clickable) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-reel-r08-fr&utm_content=r08` | PREPARED |
| REEL-R09 | Reel R09 — story reshare sticker / DM only (caption not clickable) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-reel-r09-fr&utm_content=r09` | PREPARED |
| REEL-R10 | Reel R10 — story reshare sticker / DM only (caption not clickable) | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-reel-r10-fr&utm_content=r10` | PREPARED |

Creator campaigns: one campaign per creator, handle in campaign +
content, source stays `instagram`. The three rows below are the
creators named in the Phase 13 audit as tagging the wrong handle
(@centrico_tanger instead of @centrico_hospitality_tanger). These links
are **prepared only** — sending them is outreach and needs separate
owner approval (Phase 13 P-12); nothing has been sent.

| ID | Creator | Exact URL | Status |
|---|---|---|---|
| CREATOR-1 | @oulfaxoul | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-creator-oulfaxoul&utm_content=oulfaxoul` | PREPARED — NOT SENT |
| CREATOR-2 | @mimih.officiel | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-creator-mimih.officiel&utm_content=mimih.officiel` | PREPARED — NOT SENT |
| CREATOR-3 | @miss_mfk | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-creator-miss_mfk&utm_content=miss_mfk` | PREPARED — NOT SENT |
| CREATOR-NEW | Any future creator | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-creator-<handle>&utm_content=<handle>` | TEMPLATE — replace `<handle>` (lowercase, as-is incl. dots/underscores), register the exact row here before any use; never send the template itself |

Creator link destination: home by default; if the creator's content is
about one building/unit, swap the path per §2 and keep the campaign.
If a creator posts twice, second post gets `ig-creator-<handle>-2`
(new row), never reuse silently. Paid creator placement, if it ever
exists, is a separate owner decision — these links do not imply payment,
and `utm_medium` stays `social` (never fake `paid-social` for organic
posts; see §8).

DM links (prepared pattern, for manual replies by the account holder):

| ID | Use | Exact URL | Status |
|---|---|---|---|
| DM-FR | DM reply, generic FR | `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=ig-dm-fr&utm_content=dm` | PREPARED |
| DM-AR | DM reply, generic AR | `https://centrico.ma/ar?utm_source=instagram&utm_medium=social&utm_campaign=ig-dm-ar&utm_content=dm` | PREPARED |

## 6. Google Business Profile links (PREPARED ONLY — do not apply)

**Boundary (owner instruction 2026-12-16, Phase 13 GBP audit): the two
Maps/GBP profiles belong to management. Nobody on the website side
claims, edits, or suggest-edits them.** The URLs below exist so that
*if* management decides it wants Maps→site clicks distinguishable from
organic search, the exact strings are ready to hand over. Current
state per Phase 13: Maps 2 shows plain `https://centrico.ma/` ✓;
Maps 1 website field NOT AVAILABLE/unsettled (management screenshot
owed). Phase 13 recommendation was plain URL, no UTM — that stands
until management decides otherwise.

If management approves tagged GBP website URLs, use these (building
page per profile, so each profile's clicks land on its own building;
homepage variants included if management prefers one destination):

| ID | Profile | Exact URL | Status |
|---|---|---|---|
| GBP-1 | Hôtel Centrico 1 (Idrissia) website field | `https://centrico.ma/proprietes/centrico-1?utm_source=google-business-profile&utm_medium=referral&utm_campaign=gbp-centrico-1&utm_content=website` | PREPARED ONLY — management hands, management decision |
| GBP-2 | Hôtel Centrico 2 (Bendiban) website field | `https://centrico.ma/proprietes/centrico-2?utm_source=google-business-profile&utm_medium=referral&utm_campaign=gbp-centrico-2&utm_content=website` | PREPARED ONLY — management hands, management decision |
| GBP-1-HOME | Centrico 1, homepage variant | `https://centrico.ma/?utm_source=google-business-profile&utm_medium=referral&utm_campaign=gbp-centrico-1&utm_content=website` | PREPARED ONLY (variant) |
| GBP-2-HOME | Centrico 2, homepage variant | `https://centrico.ma/?utm_source=google-business-profile&utm_medium=referral&utm_campaign=gbp-centrico-2&utm_content=website` | PREPARED ONLY (variant) |

Why `source=google-business-profile&medium=referral` and not the common
`source=google&medium=organic`: the latter would merge Maps clicks
into organic search in GA4 (Organic Search) **and** into the
first-party `organic` channel that `lib/stats.ts` reports as SEO
performance — polluting the exact baseline the Dec 19 measurement
exists to establish. `referral` keeps GBP visible as its own line in
both systems. Trade-off, stated plainly: GA4 default channel grouping
will show these under Referral, not Organic Search; anyone reading
GA4 must know GBP lives there (see attribution plan §4).

## 7. Governance

Register discipline — a link that is not in this file does not get used.

1. **One row per live link.** Before any link is applied/sent, its row
   exists here with ID, use, exact URL. Templates (`<handle>`, unit
   patterns) are instantiated into a concrete row first.
2. **Status lifecycle:** `PREPARED` → `APPROVED` (owner/management
   decision recorded) → `LIVE` (date + who applied + where) →
   `RETIRED` (date + reason). This document ships with everything
   PREPARED; only the account holder/management moves a row to LIVE.
3. **Never edit a live campaign name.** A renamed campaign is a new
   series. Path may change under the same campaign only with a dated
   log entry here.
4. **Never reuse an item id** (s01, r04…) for different content. New
   content, new id; ids are cheap, merged series are not fixable.
5. **Copy-paste, never retype.** One character off (`social` →
   `socail`) silently creates a new medium → first-party `referral`.
   After applying, tap the live link once and confirm the landing URL
   in the browser bar matches the row character for character.
6. **Lowercase ASCII + hyphens only** in every value (§1 fact 3). No
   spaces, accents, `+`, or uppercase — sanitisation would store
   something different from what was typed.
7. **No personal data, prices, dates or promises in UTM values** — no
   guest names, phone numbers, `599mad`, `promo`, `lastchance`. UTMs
   are visible in the URL bar and stored in analytics; campaign names
   describe placement/content, nothing else.
8. **Change log:** every application/retirement appends a line:
   `YYYY-MM-DD · ID · PREPARED→LIVE · applied by <who> · <where>`.
   (Empty today — nothing applied.)

## 8. Do-not-use list

| Never | Why |
|---|---|
| `utm_medium=bio` / `story` / `reel` / `post` (Phase 13 draft scheme) | First-party channel becomes `referral`, not `social` (§1). Placement belongs in campaign. |
| `utm_medium=organic` on Instagram or GBP links | Fakes SEO: pollutes first-party `organic` reporting and GA4 Organic Search. Organic is earned search only; the code even downgrades unproven organic claims server-side. |
| `utm_medium=cpc/paid/paid-social` without real paid spend | Fakes paid channel. No ads exist; if ads ever run, that is a separate owner-approved register section. |
| UTM parameters on internal links (site → site) | Overwrites/confuses first-touch attribution and GA4 sessions; internal navigation is measured by events, not UTMs. |
| UTMs on OTA / Booking.com / Airbnb links, or OTA links in bio | Leaks the direct-booking route the bio exists to create (Phase 13). |
| URL shorteners / third-party link-in-bio pages | Hide the destination, add a dependency and a redirect that can strip parameters; native Instagram links suffice (Phase 5/13). |
| `utm_term`, or identity only in `utm_content` | Not captured first-party (§1 fact 2) — the click becomes unattributable in first-party reporting. |
| Same campaign for two creators / two items | Merges series that can never be separated afterwards. |
| Applying GBP rows from the website side | Owner prohibition: profiles are management's (§6). Prepared ≠ permission. |
| Sending creator rows without owner approval | Outreach is separately approved (Phase 13 P-12). Prepared ≠ sent. |
| Editing a live link's UTMs to "fix" naming mid-flight | Splits the series; log a new row and retire the old one instead (§7.3). |

## 9. What this register does not do

It creates no traffic and measures nothing by itself. Until BIO-FR is
applied by the account holder, Instagram→site remains unmeasurable
(no bio link today). Measurement procedure, funnel definitions and
caveats live in `CENTRICO-PHASE-14-BOOKING-ATTRIBUTION-PLAN.md`.
No count, click volume or conversion figure is stated or forecast here.
