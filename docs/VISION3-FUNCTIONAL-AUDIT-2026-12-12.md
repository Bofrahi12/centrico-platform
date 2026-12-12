# CENTRICO Vision 3.0 — Functional / Data Audit (2026-12-12)

Read-only audit lane. Method: code inspection of `~/workspace/centrico-platform`
+ live HTTP probes (curl) against https://centrico-platform.onrender.com on
2026-12-12. **No production booking was created** — booking endpoint was only
sent invalid / no-consent payloads (all expected and received 400). No files
were edited except this document.

Data-integrity rule applied throughout: nothing invented. Only Centrico 1
(685 MAD), Centrico 2 (629 MAD) and Centrico 4 (679 MAD) carry prices, all
indicative / `price_verified=0`; the other 8 units are unpriced
(« selon les dates »). All 11 units remain `verified=0` (provisional).

## Summary table

| Area | Verdict | Evidence (short) |
|---|---|---|
| Public routes FR/AR/EN | ✅ PASS | 60/60 routes → 200 (see §1) |
| Sitemap | ⚠️ PASS w/ gaps | 54 URLs, hreflang, but `lastModified=now`, `/reservation` absent, host = centrico.ma placeholder |
| Robots / staging noindex | ✅ PASS | `X-Robots-Tag: noindex, nofollow` on onrender host (middleware) |
| Availability API | ✅ PASS w/ minor gaps | 11 results, capacity/property filtering works; unknown property → 200 empty; schema errors mislabelled `INVALID_DATE` |
| Booking validation | ✅ PASS | No-consent / absent consent / invalid form / bad email / past / reversed → all 400, nothing created |
| Admin protection | ✅ PASS | 11 admin APIs → 401 unauthenticated; setup closed (`needed:false`, page 307 → login) |
| WhatsApp number | ✅ PASS w/ risk | `wa.me/212660021117` everywhere live; but display number is hardcoded in several places vs DB setting |
| Ratings attribution | ⚠️ PASS w/ gaps | Per-unit Booking/Airbnb sourced + dated; Google 4,8/28 has no unit/date and hero date line visually covers it; hardcoded `RATINGS` duplicates DB |
| Amenities (confirmed-only) | ⚠️ PARTIAL | No per-unit amenities exist/rendered; property-level facilities shown on unit pages with qualifier; seeded amenity vocabulary (TV, lave-linge, vue ville) is dead code, never rendered |
| Collection counts | ✅ PASS | Home 4 chapters + 7 index rows = 11; Idrissia 4, Bendiban 7; unit related rail 4 |
| Filters / sorting | ❌ GAP | No collection filter/sort UI at all; only availability search (dates/guests/property), results sorted available-first |
| Surprises / contact form | ⚠️ PASS w/ gaps | Fields present (name, subject, unit, occasion, date, message); no preselection from surprises CTA, date accepts past, no phone/email field |
| Header / nav | ⚠️ PASS w/ gaps | 6 nav links, active states, lang switcher; no desktop Réservation link, Appartements = home anchor, `/appartements` + `/proprietes` index → 404, Surprises never active |
| Prices | ✅ PASS | Only C1 685 / C2 629 / C4 679, labelled indicative; 8 units unpriced; API `priceVerified:false` |

## 1. Public routes (live)

Probed 20 paths × 3 locales = **60 routes, all HTTP 200**:

- FR (unprefixed): `/`, `/contact`, `/conditions`, `/annulation`,
  `/confidentialite`, `/reservation`, `/reservation/confirmation`,
  `/proprietes/centrico-1`, `/proprietes/centrico-2`,
  `/appartements/centrico-{1,2,3,4,5,9,12,14,15,16,17}` (11 units).
- AR: same set under `/ar…`; EN: same set under `/en…`.
- `<html lang dir>` correct live: FR `fr-MA/ltr`, AR `ar-MA/rtl`, EN `en/ltr`.
- Canonical + hreflang present, pointing at `https://centrico.ma…`
  (placeholder domain — intentional while staging; see §2).
- Unknown paths → 404 (`/nonexistent-xyz`, `/ar/nonexistent-xyz`).
- **GAP:** `/appartements` and `/proprietes` (index pages) → **404**. There is
  no listing/index route; the collection lives only as the home `#collection`
  section and per-building pages. Any external link, breadcrumb expectation or
  typed URL to the index dead-ends.

## 2. Sitemap / robots

- `GET /sitemap.xml` → 200, **54 `<loc>`** = 18 pages × 3 locales
  (home, contact, conditions, annulation, confidentialite, 2 properties,
  11 apartments), each with hreflang alternates (216 `hreflang` links).
  No `/admin`, `/api`, or confirmation URLs. Code: `app/sitemap.ts`.
- **GAP:** `/reservation` is **not in the sitemap** (the main conversion page;
  confirmation correctly excluded via `app/robots.ts`).
- **BUG (minor):** `lastModified: new Date()` with `force-dynamic`
  (`app/sitemap.ts:8,28`) — every crawl claims every page changed *now*.
  Fake freshness; use real `updated_at` or drop the field.
- All sitemap/robots/canonical URLs use `https://centrico.ma`, which does not
  yet serve the platform. Live onrender pages correctly carry
  `X-Robots-Tag: noindex, nofollow` (`middleware.ts`), so staging is not
  indexed — but note `sitemap.xml`/`robots.txt` themselves are excluded from
  the middleware matcher and carry no noindex header (harmless, they point at
  centrico.ma).

## 3. Availability API — `POST /api/availability`

Code: `app/api/availability/route.ts`, `lib/booking.ts` (`searchAvailability`,
`validateStayDates`: strict calendar dates, no past check-in, ≥1 night,
≤90 nights, Africa/Casablanca "today").

Live results (2027-01-10 → 2027-01-12):

| Probe | Result |
|---|---|
| guests=2 | 200, **11 results** (all units), all available, `verified:false` on every unit |
| guests=5 | 200, **5 results** (C1, C2, C3, C4, C17 — capacity filter works) |
| guests=6 | 200, 0 results (max capacity is 5) |
| propertySlug=centrico-2 | 200, **7 results** (C5, C9, C12, C14, C15, C16, C17) |
| Quotes (2 nights) | C1 1370 (=2×685), C2 1258 (=2×629), C4 1358 (=2×679), other 8 `totalMad:null`; all `priceVerified:false` |
| Past check-in | 400 `PAST_CHECKIN` (localized EN verified) |
| Reversed dates | 400 `INVALID_RANGE` (localized AR verified) |
| 2027-02-31 | 400 `INVALID_DATE` (no silent rollover) |
| >90 nights | 400 `STAY_TOO_LONG` |
| guests=0 / 31 / `{}` | 400 — but code is `INVALID_DATE` even for guest/schema errors (**mislabelled**, `route.ts:14-15`) |
| Unknown propertySlug | **200 with empty results** (no validation of the slug) |
| GET | 405 |

Conflict details are sanitized (`conflicts: ['Non disponible…']`, no other
guests' references leak). Rate limit 60/min/IP → 429 (FR-only message).

UI side (`components/AvailabilitySearch.tsx`): fields = check-in, check-out,
guests (1–5 select), property (both / CENTRICO 1 / CENTRICO 2). Results are
sorted **available-first only** (client-side); server order is property/id
(`lib/booking.ts:174`). No price/rating/capacity sort, no availability-only
toggle. Result thumbnails hardcode `/media/units/<slug>-1.jpg` instead of the
`photo` field the API already returns — breaks silently (image hidden) for
any future unit whose cover is not `-1.jpg` or admin-uploaded.

## 4. Booking validation — `POST /api/bookings`

Code: `app/api/bookings/route.ts` (zod schema → consent gate → date gate →
`createBookingRequest`). Only invalid/no-consent payloads were sent:

| Probe | Result |
|---|---|
| Valid shape, `consent:false` | 400 `CONSENT_REQUIRED` |
| Valid shape, consent absent | 400 `CONSENT_REQUIRED` |
| Invalid form (empty unit, adults 0, name "A", phone "1") | 400 `INVALID_FORM` |
| Bad email + consent true | 400 `INVALID_FORM` |
| Past dates + consent true | 400 `PAST_CHECKIN` (localized) |
| Reversed dates + consent true | 400 `INVALID_RANGE` |
| GET | 405 |

No booking was created (all rejected before `createBookingRequest`).
Gaps: consent/invalid-form error strings are **hardcoded French** regardless
of `lang` (`route.ts:23-29`), while date errors are localized — AR/EN users
get a French error for the two most common failures. Rate limit 10/hour/IP.
Reservation form fields (`components/ReservationForm.tsx`, live ids):
unit (11 options), check-in, check-out, adults, children, full name, phone,
email (optional), special requests, consent checkbox. Live quote via
availability API; capacity overflow surfaces as "unavailable + capacity
message". Form never claims confirmation (pending admin approval) — correct.

## 5. Admin protection / setup

- `GET /api/admin/{overview,reservations,units,properties,pricing,settings,
  notifications,calendar,sync,export,blocks}` unauthenticated → **401** on
  all 11. Code: `requireAdmin()` in each route (`lib/auth.ts:45`).
- Setup closed: `GET /api/admin/setup` → `{"needed":false}`;
  `GET /admin/setup` → **307 → /admin/login** (`app/admin/setup/page.tsx`);
  `POST /api/admin/setup` with invalid payload → 400 (validation runs before
  the already-configured 409; a valid-format POST was deliberately not sent).
- `GET /admin` and `/admin/login` → 200 HTML shell unauthenticated. This is
  by design (`app/admin/layout.tsx`: layout can't redirect without looping
  the login page; data APIs 401 and the client redirects) — no admin data is
  in the shell, but the dashboard chrome/JS is publicly downloadable.

## 6. WhatsApp number

- Live: every `wa.me/` link on home (17 links), contact, property and unit
  pages resolves to **`212660021117`** only; display `+212 6 60 02 11 17`
  and landline `05 39 43 47 40` present in header/footer/contact.
- Source of truth is split: links use DB setting `whatsapp_number`
  (seeded `+212660021117`, `lib/seed.ts:232`, read in `lib/whatsapp.ts:7`),
  but the **displayed** number is hardcoded in `components/format.tsx:4-7`,
  `lib/i18n/dict.ts` (contact meta, all locales), `lib/booking.ts:149,404`
  (expiry/rejection messages) and JSON-LD telephone in
  `HomeView.tsx`/`ApartmentView.tsx`/`PropertyView.tsx`.
  **Risk:** if management changes the number in admin settings, wa.me links
  change but every printed number stays the old one.
- No WhatsApp Business API is claimed anywhere (`lib/whatsapp.ts` header,
  `lib/notify.ts:49`) — deep links only, message ≠ confirmation. Correct.

## 7. Ratings attribution (`lib/seed.ts`, `lib/editorial.ts`, `components/format.tsx`)

Per-unit snapshots in `AUDIT_UNITS` (`lib/seed.ts:35-97`), checked
2026-12-11, rendered from DB with source + count + check date
(`ApartmentView.tsx:237-270`, `Sections.tsx:69-78,123-127`):

| Unit | Booking.com | Airbnb |
|---|---|---|
| C1 | 9.1 (43) | 4.97 (98) |
| C2 | — none — | — none — |
| C3 | 8.8 (68) | 4.94 (109) |
| C4 | 9.5 (44) | 4.93 (106) |
| C5 | 9.2 (24) | 4.94 (16) |
| C9 | — | 4.8 (15) |
| C12 | — | 4.94 (51) |
| C14 | — | 4.93 (30) |
| C15 | 9.7 (count unknown) | 4.82 (22) |
| C16 | 9.4 (count unknown) | 4.94 (17) |
| C17 | 9.8 (4) | 4.8 (25) |

- ✅ C2 (no confirmed listing) shows **no rating badge/card** live — nothing
  invented. C15/C16 Booking scores render with the no-count wording
  (`ratingBookingNoCount`), count never fabricated.
- ✅ `lib/editorial.ts` repeats no ratings (header contract); its one
  comparative claim — C3 "most-reviewed on Airbnb" — is true against the
  seed (109 > C4 106 > C1 98).
- ⚠️ **Google 4,8/5 · 28 avis** (`components/format.tsx:72`) has **no unit
  attribution and no check date** (`checked:false`). `RatingsGrid` correctly
  omits the date for it, but the home hero proof line
  (`HomeView.tsx:148-157`) prints « Notes publiques relevées le 11/12/2026 »
  once after **all four** ratings including Google — visually dating a
  figure that was never dated in source.
- ⚠️ Home ratings are a **hardcoded copy** (`RATINGS`, `format.tsx:70-75`)
  duplicating DB values for C1/C3. If admin updates unit ratings, home hero
  + ratings grid silently go stale/diverge.
- ⚠️ EN rating notes drop the checked date that FR carries
  (`dict.ts:542-543` vs `83-84`); the grid re-adds it via `heroProofDate`,
  so this is cosmetic inconsistency, not a missing attribution.
- ⚠️ Index rows / chapter badges show score + source but **no review count
  and no date** (`Sections.tsx:69-78,123-127`) — attribution exists, depth
  only on the unit page. Acceptable, but Vision 3.0 should decide if counts
  belong on cards.
- Known seed caveats stay documented in `audit_note` (C2 double identity,
  C9/C12 Booking slug renumbering, C12/C14 spec conflicts, C15 00:00
  checkout error, C16 oldest data) — none leak into public copy. ✅

## 8. Amenities — confirmed-only check

- **There are no per-unit amenities in the product.** The `amenities` /
  `unit_amenities` tables exist and seed a vocabulary — Wi-Fi, Cuisine
  équipée, Climatisation, **TV, Machine à laver, Terrasse, Vue ville**
  (`lib/seed.ts:225`) — but nothing ever links them to units, no admin UI
  edits them, and nothing renders them. Live home HTML contains **zero**
  occurrences of "Machine à laver" / "Vue ville" / "TV". Confirmed-only
  holds publicly, but the seeded vocabulary is dead weight and a future
  trap (someone wiring it up would publish unconfirmed amenities).
- What renders is **property-level** `facilities`:
  - CENTRICO 1: Wi-Fi haut débit, Cuisine équipée, Climatisation,
    Sécurité 24h/24, Surprises romantiques sur demande.
  - CENTRICO 2: Wi-Fi haut débit, Cuisine équipée, Climatisation,
    Terrasse (certains appartements). (`lib/seed.ts:182,188`)
- Home `FacilitiesGrid` keeps building attribution (Idrissia-only items are
  labelled CENTRICO 1) + qualifier « détails confirmés par l'administration
  selon l'appartement » (`Sections.tsx:171-203`). ✅
- Unit pages show the building's facilities as chips under « Équipements &
  services de l'établissement » with the same qualifier
  (`ApartmentView.tsx:219-235`). Live: Idrissia unit = 5 chips, Bendiban
  unit = 3 chips (terrace chip filtered out unless `has_terrace`).
  ⚠️ Reading risk: chips sit on the unit page and can be read as unit
  amenities despite the qualifier — Vision 3.0 needs either confirmed
  per-unit amenities or clearer "building services" framing.
- ⚠️ « Terrasse (certains appartements) » (Bendiban) is filtered off **every**
  Bendiban unit page (none has `has_terrace=1`; only C4 does, in Idrissia),
  while 7 units show balcony/patio photos and render « Balcon / terrasse :
  à confirmer » (`lib/editorial.ts` `BALCONY_TO_CONFIRM`). Honest, but the
  building facility and unit detail currently contradict in tone.
- Disputed specs: C12 bedrooms/beds and C14 beds render « à confirmer » in
  details grid and are hidden in `Specs` (`DISPUTED_SPECS`,
  `lib/editorial.ts:400-403`) — **but `UnitIndexRow` still prints C12's
  bedroom count** (`Sections.tsx:119-121`, no disputed check), so home /
  property / related-rail rows assert the disputed figure the unit page
  refuses to assert. **BUG.**

## 9. Collection — how many units shown where

Live-verified counts (all 11 units active, `verified:false` via API):

| Surface | Shown | Composition |
|---|---|---|
| Home `#collection` | **11** | 4 featured chapters (C4, C17, C5, C1 — `HomeView.tsx:46`) + 7 index rows (the rest) |
| Home stats | 2 addresses / **11 appartements** | DB-driven (`units.length`) |
| Home gallery | 8 photos | `GALLERY_PICKS`, captioned room + unit |
| CENTRICO 1 page | **4** | 2 chapters + 2 index rows (C1–C4) + 4-photo building gallery |
| CENTRICO 2 page | **7** | 2 chapters + 5 index rows (C5, C9, C12, C14, C15, C16, C17) + 7-photo gallery |
| Unit page related rail | 4 | Same building first, never itself (`ApartmentView.tsx:74-78`) |
| Availability search | 11 / 7 / 5 / 0 | By guests/property (see §3) |
| Contact + reservation unit selects | 11 options | All units |
| Sitemap | 11 unit URLs × 3 locales | See §2 |

Distribution matches the corrected audit assignment (Idrissia 1,2,3,4;
Bendiban 5,9,12,14,15,16,17) in code, API and live HTML. Units 6/7/8/10/
11/13 detected in listings are correctly **not** in inventory
(`settings.detected_units_pending`, `lib/seed.ts:169-171`).

## 10. Filters / sorting

- ❌ **No collection filters or sorting exist** — no building / capacity /
  bedrooms / price / rating filter, no sort control, no text search, on
  home, property pages, or anywhere public (grep: only admin reservations
  has `.adm-filters`). Order is fixed: featured 4 hand-picked, rest in
  property/id order.
- The only discovery tool is availability search (dates + guests +
  property), whose results sort available-first with no user control.
- For Vision 3.0 this is the biggest functional gap vs. a booking-site
  expectation: a guest wanting "2 bedrooms, Bendiban, terrace" must scan
  all 11 manually. (Any price sort must handle 8 unpriced units honestly.)

## 11. Surprises / contact form

- Home `#surprises`: click-to-play film (`/media/surprises.mp4`, poster
  only in initial HTML — no autoplay), chips Anniversaire / Occasion
  romantique / Demande sur mesure, CTA → wa.me with prefilled generic
  surprises message (`dict.ts:452`). No invented packages/prices. ✅
- Unit pages: surprises note + wa.me link naming the unit
  (`surprisesUnit`). ✅ Contact page: surprises block + form.
- Contact form fields (live ids `c-name, c-subject, c-unit, c-occasion,
  c-date, c-msg`): name (required ≥2), subject (Réservation / Surprise
  romantique / Question sur un appartement / Modification-annulation /
  Autre), apartment (optional, 11 units + Sans préférence), occasion
  (surprises chips), preferred date (optional), message (required ≥3).
  Submit composes a WhatsApp message and opens wa.me — honestly labelled
  (« ce formulaire prépare votre message… »), no fake send. ✅
- Gaps:
  - Contact surprises CTA (`ContactView.tsx:118`) only anchors to
    `#contact-form` — it does **not preselect** subject=Surprise romantique
    or an occasion, so the highest-intent click lands on a generic form.
  - Preferred-date input has **no `min`** — past dates accepted into the
    WhatsApp message (`ContactForm.tsx:86`).
  - No phone/email field (by design — WhatsApp is the channel), and no
    consent checkbox (nothing is stored server-side; message is user-sent).
  - Home surprises CTA message doesn't capture date/occasion/unit — the
    structured fields exist only on the contact form.

## 12. Header / nav state

Code: `components/Chrome.tsx:75-84`. Live-verified on FR/AR/EN home +
contact:

- Nav (6): Accueil `/`, Centrico 1, Centrico 2, Appartements
  (`/#collection` anchor), Surprises (`/#surprises` anchor), Contact —
  correctly locale-prefixed (`/ar#collection`, `/en/contact`, …).
- Active state (`aria-current="page"`) works for home, both properties,
  contact, and apartment pages (via Appartements match prefix).
  **Surprises never shows active** (`match: ''`).
- Header CTA: language switcher FR/AR/EN (cookie-persisted), mobile number,
  « Réserver » button → `/#disponibilites` (home search anchor, even from
  other pages). **No desktop link to `/reservation`** — the booking form is
  reachable only via unit/search CTAs, footer, and the mobile menu.
- Overlay header on home/property/unit heroes, solid on contact/
  reservation/policy; scrolled state after 40px; burger + focus-trapped
  mobile menu (Esc, Tab trap, WhatsApp + landline in menu foot); floating
  WhatsApp button hides while search/booking panel/sticky bar is on screen.
- Footer: both addresses, fixed + mobile + WhatsApp, Instagram
  `@centrico_hospitality_tanger`, reservation/FAQ/conditions/annulation/
  confidentialite links, language switcher. ✅

## Bugs & gaps list (with locations)

| # | Sev | Finding | Location |
|---|---|---|---|
| B1 | Med | Disputed C12 bedroom count asserted in index rows while unit page says « à confirmer » | `components/Sections.tsx:119-121` vs `lib/editorial.ts:400-403` |
| B2 | Med | No collection filters/sorting/search anywhere public | `components/views/HomeView.tsx` §collection; `PropertyView.tsx` §appartements |
| B3 | Med | `/appartements` and `/proprietes` index routes 404 | no `app/appartements/page.tsx` / `app/proprietes/page.tsx` |
| B4 | Med | Google rating undated/unattributed; hero date line covers it | `components/format.tsx:72`, `HomeView.tsx:148-157` |
| B5 | Med | Home `RATINGS` hardcoded duplicate of DB — will diverge on admin update | `components/format.tsx:70-75` |
| B6 | Med | Displayed WhatsApp/phone hardcoded vs DB setting for links — divergence risk on number change | `components/format.tsx:4-7`, `lib/i18n/dict.ts`, `lib/booking.ts:149,404`, JSON-LD in 3 views |
| B7 | Low | Sitemap `lastModified` always "now"; `/reservation` missing | `app/sitemap.ts:8,13-25` |
| B8 | Low | Availability schema errors mislabelled `INVALID_DATE`; unknown propertySlug → 200 empty | `app/api/availability/route.ts:14-15` |
| B9 | Low | Booking consent/invalid errors FR-only regardless of lang | `app/api/bookings/route.ts:23-29` |
| B10 | Low | Search thumbnails hardcode `<slug>-1.jpg`, ignore API `photo` | `components/AvailabilitySearch.tsx:176` |
| B11 | Low | Contact surprises CTA doesn't preselect subject/occasion; date accepts past | `components/views/ContactView.tsx:118`, `ContactForm.tsx:86` |
| B12 | Low | Seeded amenity vocabulary (TV/lave-linge/vue ville) dead, never linked/rendered — future publish-unconfirmed trap | `lib/seed.ts:225-227` |
| B13 | Low | Property facilities as unit-page chips can read as unit amenities; Bendiban terrace facility filtered off all its unit pages | `components/views/ApartmentView.tsx:219-235` |
| B14 | Low | No desktop nav link to `/reservation`; Surprises nav never active | `components/Chrome.tsx:75-84` |
| B15 | Info | `/admin` shell 200 unauthenticated (by design; APIs 401, no data leak) | `app/admin/layout.tsx` |
| B16 | Info | Canonical/sitemap/robots host = centrico.ma placeholder; staging correctly noindexed | `middleware.ts`, `app/robots.ts`, `app/sitemap.ts` |

## What verified clean

60/60 public routes 200 in 3 locales with correct lang/dir; availability
capacity/property filtering and quote maths exact (685/629/679 indicative,
8 units unpriced, `priceVerified:false`); booking consent + validation gates
all 400 with nothing created; admin APIs 401 and setup permanently closed;
WhatsApp number single and consistent live; per-unit ratings sourced, dated,
counted — and absent where no listing is confirmed (C2); collection counts
11 = 4 + 7 everywhere they appear; no invented prices, amenities, ratings,
packages or availability claims found in code or live HTML.
