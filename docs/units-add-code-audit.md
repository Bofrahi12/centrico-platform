# Units-add code audit — 11 → 17 (add Centrico 6, 7, 8, 10, 11, 13)

Read-only audit, 2026-12-13. No code changed. Line numbers = working tree at audit time.

## 0. Verdict / gate

- The 11 units are **not defined in one place**. A unit exists in up to **6 layers**:
  DB seed (`lib/seed.ts` ×3 structures), editorial (`lib/editorial.ts` ×2),
  SEO keywords (`lib/seo-keywords.ts`), photos (`public/media/units/` + WebP),
  per-unit doc (`docs/units/centrico-<n>.md`), and count copy in 4 languages.
- **Critical trap:** adding rows to the seed arrays alone does **nothing on the
  live Postgres DB** — fresh-seed insert is gated on `properties` being empty,
  and the every-boot functions only `UPDATE` existing slugs. A new idempotent
  *insert-missing* step is required (§3, §9.2).
- **Blocked on management facts, not code:** building (Idrissia/Bendiban),
  capacity/bedrooms/beds/bathrooms/size/floor/terrace, price, and real photos
  for 6/7/8/10/11/13 are still unconfirmed (`management-links-2026-12-13.md`).
  Per-building copy («quatre»/«sept», §7.3) cannot be rewritten until the
  distribution is known. Do not invent specs: `capacity` is `NOT NULL`, so a
  placeholder capacity would be a published false claim.
- If inserted `status='active'` (like the current 11), a unit immediately
  appears in collection, sitemap, availability, reservation/contact pickers
  and is bookable-by-request — even with no price/photos/editorial.
  `status='inactive'` hides it everywhere public but then visible count ≠ 17
  and sitemap stays 100. Decide explicitly; the patterns below assume
  **confirmed + active**, matching the 11→17 count change.

Current inventory: Idrissia (property slug `centrico-1`) = units **1,2,3,4**;
Bendiban (property slug `centrico-2`) = **5,9,12,14,15,16,17**. All
`verified=0`, `price_verified=0`; only C1/C2/C4 priced (685/629/679 MAD).

## 1. How the 11 units are defined

### 1.1 `lib/seed.ts` — three structures (the source of truth for DB rows)

1. **`AUDIT_UNITS: AuditUnit[]`** (L33–86) — one object per unit:
   `{slug, propertySlug:'centrico-1'|'centrico-2', capacity, bedrooms, beds,
   bathrooms, sizeM2|null, bookingRating/Reviews, airbnbRating/Reviews,
   airbnbListingId|null, bookingRef|null, floor|null, terrace:boolean, note}`.
   Applied every boot by `applyAuditFixes()` (L140–165) as
   `UPDATE accommodation_units SET … WHERE slug=? AND verified=0`.
   ⚠️ It **overwrites** capacity/bedrooms/beds/ratings/`airbnb_listing_id`/
   `booking_ref`/floor/terrace on every boot for unverified rows — admin edits
   to those fields are clobbered until `verified=1`. `ratings_checked_at` is
   hardcoded `'2026-12-11'` (L152) — new units need this parameterised or
   they inherit a false check date.
2. **Fresh-DB tuple array** inside `ensureSeeded()` (L231–243):
   `[slug, name, propertyId, capacity, bedrooms, beds, bathrooms, size,
   price|null, legacyPhoto]`, inserted only when `properties` is empty
   (L205), with `verified=0, price_verified=0, min_stay=1` and a random
   `ical_export_token`. Name pattern: `Centrico N (à vérifier)` for
   provisional units (suffix stripped guest-facing by `guestUnitName`,
   `lib/i18n/index.ts`). The legacy single photo is then replaced by
   `applyUnitPhotos()`.
3. **`UNIT_PHOTO_FILES: Record<slug, number[]>`** (L102–114) — photo file
   numbers wired per unit, cover first; `UNIT_PHOTO_COUNTS` derived (L115).
   `applyUnitPhotos()` (L120–138) rewrites `unit_photos` to
   `/media/units/<slug>-<n>.jpg` idempotently; admin-uploaded photos
   (`data_base64`) always win and stop the rewrite for that unit.

Also in `ensureSeeded()`: the 2 properties with count-bearing FR descriptions
(L213, L219: «quatre appartements…» / «sept appartements…»), and
`applyTruthFixes()` (L172–198) which rewrites property descriptions on the
live DB **only on exact match** of the old seeded strings (`DESCRIPTION_FIXES`
L175–178) — a new description will not propagate live unless a
current→new exact-string mapping is added there.
`settings.detected_units_pending` is written with `INSERT OR IGNORE`
(L163–165) — it will **not** update/clear on the live DB by editing the
string; needs an explicit `UPDATE`/delete once units are added. It is shown
in Admin → Appartements (`app/api/admin/units/route.ts` GET).

### 1.2 Schema — `db/schema.sql` + `db/schema.postgres.sql` (+ `prisma/schema.prisma` mirror)

`accommodation_units` (postgres L27–57): `property_id FK, slug UNIQUE, name,
description, capacity, bedrooms, beds, bathrooms, size_m2, base_price_mad
(NULL = «selon les dates»), price_verified, min_stay, cleaning_fee_mad,
status active|inactive, verified, ical_import_url, ical_booking_url,
ical_airbnb_url, ical_export_token UNIQUE, audit_note, booking_rating/reviews,
airbnb_rating/reviews, airbnb_listing_id, booking_ref, ratings_checked_at,
floor, has_terrace`. `unit_photos(unit_id FK CASCADE, url, alt, sort_order,
data_base64, mime_type, size_bytes)`. Prisma file is documentation-only
(not runtime; header says never `prisma migrate deploy`).

### 1.3 Editorial — `lib/editorial.ts`

- `PHOTO_ROOMS: Record<slug, Record<photoNo, RoomKey>>` (L32–44) — visual
  room classification; drives gallery ordering/captions (`orderUnitPhotos`
  L54–90; unknown slug/photo ⇒ stored order, no crash).
- `UNIT_EDITORIAL: Record<slug, {accent, character, story, bestFor}>`
  (L108–264), each text a `tri(fr,en,ar,es)`. Missing entry ⇒
  `unitEditorial()` returns `null` and the unit page falls back generic —
  but `tests/es-seo.ts:89` asserts the count, so 6 entries are required.
- `BUILDING_EDITORIAL` (L288–322): per-building character/intro with
  quatre/sept counts (§7.3).
- Optional per unit: `DISPUTED_SPECS` (L412–419), `BALCONY_TO_CONFIRM`
  (L423–426).

### 1.4 SEO keywords — `lib/seo-keywords.ts`

`UNIT_KEYWORDS: UnitKeyword[]` (L207–352): `{slug, propertySlug,
primary:tri, secondary:Record<Lang,string[]>, intent, differentiator:tri,
missingFacts}`. Consumed by `components/views/ApartmentView.tsx:179`
(meta title/keywords/description; generic fallback if absent).
Primaries must be **unique per language** and not collide with
`PAGE_KEYWORDS` primaries (asserted in tests, §8) — 6 new units need 6
genuinely distinct, fact-based primaries ×4 languages. `PAGE_KEYWORDS[0]`
intent mentions «all 11» (L36).

### 1.5 Per-unit docs — `docs/units/centrico-<n>.md` (11 files)

Identity/building, specs, photo classification table, Booking/Airbnb IDs +
ratings, conflicts. Editorial copy is sourced from these; create 6 new ones
in the same format before writing editorial/keyword copy.

### 1.6 Everything else is DB-driven (no per-unit code)

`listUnits()` (`lib/booking.ts:196–203`, active units+properties,
`ORDER BY p.id, u.id`) feeds home collection, building pages, apartment
pages (`/appartements/[slug]`, dynamic — no `generateStaticParams` list),
reservation/contact pickers, availability search, sitemap. Collection
filters/sort (`components/Collection.tsx`) and admin lists are generic.
Curated exceptions (optional to extend, safe fallback = append):
`SELECTED` featured 4 (`components/views/HomeView.tsx:56`),
`FEATURED_ORDER` + `GALLERY_PICK` (`components/views/PropertyView.tsx:118–145`),
landing `units: string[]` selections (`lib/i18n/landings.ts:40,180,320,460`).

⚠️ **Ordering:** `ORDER BY p.id, u.id` — live-inserted units get the highest
ids, so within their building they sort **after C17**, not numerically
(6 after 17). Fresh DBs seeded from a numerically-ordered tuple array would
differ from live. Either accept append-order, or change ordering everywhere
(`lib/booking.ts:201`, `app/api/admin/units/route.ts:21`,
`app/api/admin/sync/route.ts:21`, `app/api/admin/calendar/route.ts:12`,
`lib/channel.ts:122`) — slug lexical sort is wrong (`centrico-12` <
`centrico-6`); needs a numeric extraction that works in both SQLite/PG.

## 2. Photos — naming + WebP generation

- Files: `public/media/units/centrico-<unit>-<n>.jpg`, n from 1, cover = the
  first number listed in `UNIT_PHOTO_FILES` (gaps allowed: C3 has no `-3`,
  C4 has no `-7` after exterior dedup). Current: **90 JPG** (C1=8, C2=12,
  C3=7, C4=7, others=8) + **360 WebP** = 450 files, 42 MB.
- `scripts/gen-webp.mjs` (39 lines): walks all of `public/media/`
  recursively, for each JPG/PNG emits `<stem>-480/828/1280/1600.webp`
  (quality 72, clamped to source width, skips up-to-date). Run manually:
  `node scripts/gen-webp.mjs` — **not** wired into `package.json` scripts
  or the Render build. It imports `sharp`, which is **not a declared
  dependency** (transitive via Next; present in `node_modules` 0.35.6) —
  works today, fragile if Next drops it.
- Consumption: `components/LuxImage.tsx` builds srcset by convention
  (`<src>-<w>.webp`, default `-828.webp`); runtime transcoding is off
  (`next.config.mjs:26`). **A JPG without its 4 WebP variants = broken
  images.** `components/AvailabilitySearch.tsx:173` falls back to
  `/media/units/<slug>-1-480.webp`, so photo `-1` must exist per unit.
- Pattern for 6 units × ~8 photos: +48 JPG +192 WebP ≈ +240 files in the
  deploy tree (§10). Dedup check across units (MD5) before wiring, as done
  for the Idrissia exterior. Real photos of that unit only — never another
  unit's, never generated (standing rule).

## 3. DB migration-on-boot (live Postgres) — mechanism + trap

Boot chain: `instrumentation.ts:register()` (nodejs runtime) →
`lib/seed.ts:ensureSeeded()` → `ensurePhase2Schema()` (`lib/db.ts:657`,
re-exported via `lib/notify.ts:10`) → one locked transaction
(`tx(..., {lockKey: 727_274})`, PG advisory xact lock / SQLite IMMEDIATE).

Schema layer (`lib/db.ts`): `DATABASE_URL` set ⇒ Postgres (`pg` pool),
unset ⇒ SQLite `data/centrico.db`. On first DB open, `ready()` (L737–760)
runs under advisory lock 727_272: executes `db/schema.postgres.sql`
(all `CREATE TABLE IF NOT EXISTS`) then `migratePostgres()` (L619–650):
`ADD COLUMN IF NOT EXISTS` for `PHASE2_COLUMNS` (L186–232, incl.
`ical_booking_url`, `ical_airbnb_url`, `airbnb_listing_id`, `booking_ref`,
ratings, floor, terrace) + `ULTIMATE_COLUMNS`, `CREATE TABLE/INDEX IF NOT
EXISTS`, CHECK widening, flag seeds. SQLite mirror: `migrateSqlite()`
(L552–588) with guarded `ALTER TABLE` + table rebuilds. **Additive only,
idempotent, every boot** — this is the established pattern for any new
column (e.g. `booking_hotel_id`, §5).

Seed layer trap, restated precisely: in `ensureSeeded()` the unit/property
INSERTs run **only if `SELECT COUNT(*) FROM properties` = 0** (L204–205).
On live staging (properties exist) it logs «already seeded» and then runs
only `applyAuditFixes` (UPDATE by slug — no-op for absent slugs),
`applyTruthFixes`, `applyUnitPhotos` (skips absent units). Therefore:

- Editing `AUDIT_UNITS`/tuple array/`UNIT_PHOTO_FILES` changes **fresh**
  DBs (local dev, tests) but **not live**.
- Required: a new every-boot idempotent step inside the same transaction,
  e.g. `applyNewUnits20261213(db)`: for each of the 6, look up property id
  by slug, `INSERT INTO accommodation_units(...,verified,ical_export_token)
  VALUES(...,0,?) ON CONFLICT(slug) DO NOTHING` (valid in both PG and
  SQLite; note `lib/db.ts` PG facade appends `RETURNING id` to INSERTs and
  translates `INSERT OR IGNORE` → `ON CONFLICT DO NOTHING` — either form
  works, test on both backends), then let `applyAuditFixes` +
  `applyUnitPhotos` fill specs/photos in the same boot. Never touch
  existing rows/bookings/admins; `DO NOTHING` guarantees admin edits and
  the export token survive reboots.
- Same step (or a follow-up) must `UPDATE settings SET value=… WHERE
  key='detected_units_pending'` (clear/replace the pending note), and
  `applyTruthFixes` needs current→new description mappings if property
  descriptions change (§1.1).
- Backup first: free Render Postgres has **no backups** — manual `pg_dump`
  before deploy (`DEPLOYMENT.md`); `npm run backup` covers local SQLite.
  Free PG expires 2027-01-10 (decision deadline 2026-12-31) — unrelated
  but do not schedule this past it blindly.

Alternative considered: create the 6 via Admin UI («+ Ajouter un
appartement», POST `/api/admin/units`). Works on live with zero code, but
fresh/test DBs would not have them (tests asserting 17 would fail), specs/
IDs/photos would be manual, and `airbnb_listing_id`/`booking_ref` cannot be
set via admin at all (§5). Code-seed is the consistent pattern.

## 4. Admin mapping fields (Airbnb / Booking IDs)

Existing columns: `airbnb_listing_id` (public listing ID), `booking_ref`
(**observed partner ref `BG.*`, unverified** — only C14 `BG.501238`,
C15 `BG.537289` set), `ical_booking_url`, `ical_airbnb_url`,
`ical_import_url` (legacy), `ical_export_token` (our export
`/api/ical/<token>.ics`).

- **Editable in admin:** only the iCal URLs — Admin → Appartements edit form
  (`app/admin/appartements/page.tsx:45,72–73`, fields ~L320–335) and
  Admin → Synchronisation (`app/admin/synchronisation/page.tsx:72–73,128–140`),
  both via `PATCH /api/admin/units/[id]` (`app/api/admin/units/[id]/route.ts`,
  zod `.strict()`, SSRF-validated). Reception role never receives them
  (`units:secrets` permission, `app/api/admin/units/route.ts:30–32`).
- **Read-only display:** `airbnb_listing_id` / `booking_ref` shown in the
  units table (`app/admin/appartements/page.tsx:213–214`); **no form field,
  no API field** — they can only be set from seed (`AUDIT_UNITS`) today,
  and `applyAuditFixes` overwrites them every boot while `verified=0`.
- **No column for Booking `hotel_id`** (the IDs in
  `management-links-2026-12-13.md`, account 15750609). Options:
  (a) reuse `booking_ref` — changes its semantics (BG.* partner ref ≠
  hotel_id), breaks `tests/phase2-backend.ts:74–76` and the «Réf. Booking
  observée (non vérifiée)» label; (b) **recommended:** new additive column
  `booking_hotel_id TEXT` via `PHASE2_COLUMNS` (`lib/db.ts`) +
  `db/schema.sql` + `db/schema.postgres.sql` + `prisma/schema.prisma`
  mirror + seed field + admin display. Same question for C2's now-known
  Airbnb ID `1047717781784594152` (seed currently `null`, test asserts null).
- Mapping completeness: `lib/channel.ts:mappingCompleteness()` (L118–148)
  flags per active unit missing iCal URLs / `booking_ref` /
  `airbnb_listing_id`; surfaced in Admin → Synchronisation. New units will
  (correctly) show incomplete until real `.ics` export URLs are pasted —
  the management file's multicalendar/extranet links are **not** iCal and
  must never be stored as such (session tokens were deliberately not saved).

Known IDs for the 6 (from `management-links-2026-12-13.md`, unverified
against physical units): C6 Airbnb `1261691898657848181`, Booking `12903070`;
C7 `1581268771725546611`, Booking **NONE**; C8 `1581251805480374149`,
`15494163`; C10 `1589363304488283977`, `15650107`; C11 `1589385052289211556`,
`15650866`; C13 `1260911509077691156`, `12898028`. (C12 also NONE on
Booking; one unlabeled hotel_id `12990362` and an unlabeled
C7/C8/C11/C12/C16/C17 list remain unexplained — do not guess.)

## 5. Sitemap / SEO

- `app/sitemap.ts`: dynamic, DB-driven — 12 static paths + properties +
  `listUnits()` slugs, ×4 languages (FR unprefixed, `/ar`, `/en`, `/es`)
  with hreflang alternates, no fabricated `lastModified`. Today
  12+2+11 = **25 canonical ×4 = 100 URLs** (comment L8–9). With 17 active
  units: **31 ×4 = 124 URLs**, automatically — only the comment and tests
  (§8) need updating. Inactive units are excluded (`listUnits` activeOnly).
- Unit pages: `/appartements/centrico-<n>` (+`/ar|en|es`) exist as soon as
  the row is active; meta from `UNIT_KEYWORDS` if present, else generic
  fallback (`ApartmentView.tsx:176–207`). JSON-LD/FAQ builders in
  `lib/seo.ts` are per-unit generic except the house description «11…»
  (L50–55) and building FAQ quatre/sept (L206–208).
- `public/llms.txt`: unit list hardcoded (L8–11, L22–23: «existing units
  only: 1,2,3,4,5,9,12,14,15,16,17») — rewrite for 17 + distribution.
- `lib/seo-keywords.ts`: +6 `UNIT_KEYWORDS`, fix L36 intent; building
  intents (L55, L72) describe quatre/sept composition.
- Ratings: only publish sourced snapshots with check date (DB fields);
  `components/format.tsx` `RATINGS` proof strip is a curated 4 (C1/C4/C1/C3)
  — no change required.

## 6. Counters & copy mentioning 11 (→17) and quatre/sept

### 6.1 Dynamic counters — auto-update, no edit

Home stat `Counter value={units.length}` + collection eyebrow
`· {units.length}` (`components/views/HomeView.tsx:336,469`); collection
«{shown}/{total}» (`components/Collection.tsx:371`); building meta/chips
`units.length` (`components/views/PropertyView.tsx:170–175,331,442–444`);
admin dashboard `totalApartments` = `COUNT(*)` (`lib/booking.ts:922`,
`app/admin/page.tsx:60`); sync «configured/total»
(`app/admin/synchronisation/page.tsx`, `lib/channel.ts`); gallery counter.
⚠️ `HomeView.tsx:615` `<span className="v3-num">11</span>` is a **section
number** (01–12), not a unit count — do not change. Same for «11 km»
airport, phone `…02 11 17`, rating dates `11/12/2026`.

### 6.2 Hardcoded total «11 / onze / eleven / once / إحدى عشرة» — edit all

| File | Lines | What |
|---|---|---|
| `lib/seed.ts` | 1, 274 | comments + «Seeded 2 properties, 11 provisional units» log |
| `lib/i18n/dict.ts` | 135, 142 (FR), 602, 609 (EN), 1055, 1062 (AR), 1511, 1518 (ES) | ogDescription + intro lead, ×4 langs |
| `lib/i18n/about.ts` | 6, 14, 21, 47, 54, 80, 87, 113, 120 | metaDescription + heading ×4 (body §6.3) |
| `lib/i18n/home-sections.ts` | 39, 68, 97, 126 | featuredNote «collection complète — onze…» ×4 |
| `lib/i18n/landings.ts` | 50, 83, 116, 149 (luxe intro ×4); 465, 470, 486, 498, 503, 519, 531, 536, 552, 564, 569, 585 (centre landing ×4) | meta/intro/unitsLead |
| `lib/seo.ts` | 50, 52, 54, 55 | house JSON-LD description ×4 |
| `lib/seo-keywords.ts` | 36 | homepage intent |
| `components/views/HomeView.tsx` | 55, 463 | comments only |
| `components/Collection.tsx` | 3 | comment only |
| `app/sitemap.ts` | 8–9 | comment (25→31 paths, 100→124 URLs) |
| `public/llms.txt` | 8–11, 22–23 | unit enumeration |
| `README.md` | 12, 28 | «11 provisional units» |
| `ADMIN-MANUAL.md` | 54 | «Les 11 unités initiales…» |
| `management-links-2026-12-13.md` | 50 | status note (root file, see §10) |

Word forms for 17: FR «dix-sept», EN «seventeen», ES «diecisiete»,
AR «سبع عشرة شقة» (check grammar against «إحدى عشرة شقة» pattern).

### 6.3 Per-building quatre/sept (4 Idrissia / 7 Bendiban) — blocked on distribution

Every one of these must be rewritten once it is known which building each
of 6/7/8/10/11/13 belongs to (and their bedroom/capacity profile — several
say «quatre **deux-chambres**» / «sept, surtout **une chambre**… plus un
grand deux-chambres», which may stop being true):

- `lib/seed.ts:176–177` (truth-fix targets), `213, 219` (seeded property
  descriptions) + `lib/i18n/index.ts:193–200` `PROPERTY_DESCRIPTIONS` EN/AR/ES.
- `lib/editorial.ts:294–302` (Idrissia character/intro), `311–319` (Bendiban,
  incl. «Six pieds-à-terre et un grand familial»).
- `lib/i18n/about.ts:22–23, 55–56, 88–89, 121–122` (unit-by-unit enumeration
  with links — add the 6 links in the right building paragraph).
- `lib/i18n/guide-compare.ts:12,20–22,27–29` FR, `43,51–53,58–60` EN,
  `74,82–84,89–91` AR, `105,113–115,120–122` ES (meta + body + bullets).
- `lib/i18n/home-sections.ts:50,79,108,137` («Quatre grands deux-chambres…
  ou six pieds-à-terre et un grand familial» ×4).
- `lib/i18n/landings.ts:194,227,260,293` (famille landing, Idrissia quatre
  ×4; also `units` selection L180 + «Cinq appartements» unitsLead
  L206/239/272/305 if selection grows), `474,478,507,511,540,544,573,577`
  (centre landing building paragraphs ×4).
- `lib/seo.ts:206–208` building FAQ ×4; `lib/seo-keywords.ts:55,72` intents.
- `components/views/PropertyView.tsx:59–65` practicals, `70–73`
  featuredNoteIdrissia «Les quatre appartements…» ×4, comments L111–117.
- `public/llms.txt:8–11`.

## 7. Tests asserting 11 (must move to 17 / new distribution)

| File:line | Assertion | Change |
|---|---|---|
| `tests/phase2-backend.ts:43–45` | 2 props, `units.length===11`, unique slugs/names =11 | →17 |
| `tests/phase2-backend.ts:58–60` | Idrissia `1,2,3,4`, Bendiban `12,14,15,16,17,5,9` (sorted join) | new distribution strings |
| `tests/phase2-backend.ts:68–77` | ratings/IDs; `centrico-2.airbnb_listing_id == null`; only 2 `booking_ref`; **every** unit `ratings_checked_at==='2026-12-11'` + audit_note | C2 ID if filled; new units' dates/notes; booking_ref count if semantics change |
| `tests/phase2-backend.ts:97–102` | photo rows =11 slugs, total 90, per-unit counts (C2=12, C3/C4=7, else 8) | →17 slugs, new total (90+Σnew), per-unit map |
| `tests/phase2-backend.ts:110–111` | «all 11 units bathrooms=1» (label; asserts every row) | label + new units must have bathrooms=1 or adjust |
| `tests/phase2-backend.ts:179` | `stats.totalApartments===11` | →17 |
| `tests/phase2-pg.ts:30–31` | PG seed 2 props / 11 units | →17 (needs `TEST_DATABASE_URL`) |
| `tests/seo-addendum.ts:22–30` | `UNIT_KEYWORDS.length===11`; Idrissia/Bendiban slug arrays | →17 + distribution; primaries unique (auto) |
| `tests/seo-addendum.ts:89` | about text includes `'11'` (FR/EN/AR loop) | →`'17'` |
| `tests/es-seo.ts:89` | `Object.keys(UNIT_EDITORIAL).length===11` | →17 |
| `tests/es-seo.ts:130–137` | sitemap 25 paths / 100 URLs (hardcoded `? 11 : 0`) | 31 / 124 |
| `tests/ultimate.test.ts:347` | `mapping.totalUnits >= 11` | passes as-is; optionally →17 |

Suites: `npm test` (run.ts), `test:phase2`, `test:pg`, `test:vision5`,
`test:organic`, `test:seo`, `test:es`, `test:ultimate` (`package.json`
scripts) + `npx tsc --noEmit` + `npm run build`. Note phase2/ultimate
suites seed a fresh temp DB via `scripts/seed.ts`, so the fresh-DB tuple
array (§1.1.2) must include the 6 or counts diverge fresh-vs-live.

## 8. Exact pattern to add the 6 units (checklist)

Prerequisite data per unit (management-confirmed, recorded in
`docs/units/centrico-<n>.md`): building, capacity, bedrooms, beds,
bathrooms, size_m2, floor, terrace/balcony status, official price or
explicit «selon les dates» (NULL), real photos (cover first), rating
snapshots + check date if published, Airbnb ID / Booking hotel_id
confirmation. Until then: **do not seed active**.

1. **Photos:** save optimized JPGs as `public/media/units/centrico-<n>-<i>.jpg`
   (i=1..k, cover first), MD5-dedup vs existing 90, visually classify rooms,
   run `node scripts/gen-webp.mjs`, verify 4 WebP per JPG.
2. **`lib/seed.ts`:**
   - +6 `AUDIT_UNITS` entries (real specs/IDs; `bookingRef` only if BG.*
     observed; parameterise `ratings_checked_at` per unit).
   - +6 fresh-DB tuples (name `Centrico N (à vérifier)`, price NULL unless
     confirmed, legacy photo = own `/media/units/centrico-<n>-1.jpg`).
   - +6 `UNIT_PHOTO_FILES` entries; update counts comment (90→new total).
   - New `applyNewUnits…(db)` insert-missing step (§3) called in
     `ensureSeeded()` tx **before** `applyAuditFixes`/`applyUnitPhotos`;
     clear/update `detected_units_pending`; property-description
     truth-fix mappings if descriptions change; log line 11→17.
   - Optional `booking_hotel_id`: column via `PHASE2_COLUMNS` + both
     schemas + prisma mirror + seed field + admin display (§4).
3. **`lib/editorial.ts`:** +6 `PHOTO_ROOMS`, +6 `UNIT_EDITORIAL`
   (accent/character/story/bestFor ×4 langs, documented facts only);
   `BUILDING_EDITORIAL` counts; `DISPUTED_SPECS`/`BALCONY_TO_CONFIRM` as needed.
4. **`lib/seo-keywords.ts`:** +6 `UNIT_KEYWORDS` (unique primaries ×4,
   differentiator, honest `missingFacts`); L36 intent; building intents.
5. **Copy 11→17 + quatre/sept:** every row of §6.2 and §6.3, ×4 languages;
   `public/llms.txt`; README/ADMIN-MANUAL.
6. **Optional curation:** `HomeView SELECTED`, `PropertyView
   FEATURED_ORDER/GALLERY_PICK`, landing `units[]` (+famille «Cinq…» lead
   if grown). Fallbacks already append unknown units safely.
7. **Tests:** §7 table; add assertions for the 6 slugs' building/IDs/photos
   and insert-missing idempotency (boot twice ⇒ still 17, token unchanged,
   verified row untouched — mirror the existing audit-migration test
   `tests/phase2-backend.ts:78–92`).
8. **Verify locally:** full suites + tsc + build; fresh SQLite seed ⇒ 17;
   re-boot existing local DB ⇒ 17 (insert-missing path); sitemap 124;
   availability 17; each new unit page FR/AR/EN/ES 200 with photos;
   admin units/sync/calendar show 17.

## 9. Deploy process (curated allowlist — public repo)

There is **no centrico-specific deploy script** (`scripts/` = `backup.sh`,
`gen-webp.mjs`, `seed.ts`). Staging = Render free web service
`centrico-platform` (Frankfurt, auto-deploy from **public** GitHub repo
`Bofrahi12/centrico-platform`, branch `main`; build
`npm install --include=dev && npm run build`, start
`npx next start -p $PORT -H 0.0.0.0`) + Render free Postgres
`centrico-platform-db` via `DATABASE_URL` (`DEPLOYMENT.md`,
`docs/REDESIGN-2026-AUDIT-PERF-DEPLOY.md` §9).

Push mechanism: stage a **curated copy**, secrets-scan it, then
`python3 ~/workspace/custom-connectors/custom.legacy-github/bin/gh-push-dir.py push-dir centrico-platform <staged-dir>`
(GitHub Git Database API: blob per file → tree → commit → force-PATCH
`refs/heads/main`; history is replaced each push, so **rollback = re-push
the previous staged tree** — keep it + its SHA).

- ⚠️ **Never run `gh-push-dir.py` on the project root:** its `collect()`
  excludes only `.git`, `node_modules`, `__pycache__`, `.venv`, exact
  `.env`, `*.db*`, `*.log` — root push would publish `.next/`, `data/`,
  `backups/`, screenshots, `tsconfig.tsbuildinfo` to a public repo.
  (`gh-pages-deploy.py` is for static Pages sites, not Centrico.)
- **Allowlist** (as used for the 810/820-file pushes): `app/ components/
  lib/ public/ db/ scripts/ tests/ prisma/` + `docs/*.md` +
  `docs/units/*.md` + root `package.json package-lock.json next.config.mjs
  middleware.ts instrumentation.ts tsconfig.json next-env.d.ts
  .node-version .gitignore .env.example README.md DEPLOYMENT.md
  ADMIN-MANUAL.md AUDIT.md`. Exclude: `.next/ node_modules/ data/
  backups/ *.db* .env*` (except `.env.example`, placeholders only)
  `tsconfig.tsbuildinfo docs/*screenshots*/` root `*.png`.
  Decide explicitly on root `management-links-2026-12-13.md` (contains
  listing/hotel IDs; not in the historical allowlist — default exclude)
  and on this audit file (`docs/*.md` ⇒ included).
  New unit photos ride along automatically under `public/` (+~240 files).
- **Secrets scan before every push** (public repo, §10 hard rules):
  filename blocklist (`.env*` except example, `*.pem`, `*.key`, `id_rsa*`,
  `.ssh/`, `.aws/`, `.ovid/`, `chrome-profile/`, `Login Data`, `Cookies`,
  `History`, `*.db*`, `backups/`, `data/`) + content scan (`AIza`, `sk-`,
  `ghp_`, `github_pat_`, `service_role`, `DATABASE_URL` values,
  `CRON_SECRET`, SMTP/payment secrets, iCal URLs/tokens, admin/customer
  data). Any hit = stop. List + review every staged path before pushing.
- **Pre-push gate:** all test suites green (§7), `tsc --noEmit`, build
  clean, WebP variants present, `pg_dump` of staging taken.
- **Post-push verify:** remote `main` tree via GitHub API = intended paths
  only; Render deploy live; home FR/AR/EN/ES 200; **sitemap 124 URLs**;
  availability API **17 units**; new unit pages 200 ×4 langs; unauth admin
  API 401; staging `x-robots-tag: noindex` present; boot log shows
  insert-missing applied once and second boot is a no-op (still 17).
  User phone verdict before showing Centrico. Production `centrico.ma`
  is a separate later step (deposit + verified inventory + domain).
