# CENTRICO Ultimate — Frontend / SEO Audit (read-only)

Date: 2026-12-12 · Scope: `~/workspace/centrico-platform/` (Next.js 15.5, React 19, App Router)
Method: source inspection only. No code edited. No live-site check in this lane.
Every finding below is grounded in a named file; line counts are as inspected.

---

## 1. Executive summary

- The public site is genuinely trilingual (FR default unprefixed, AR `/ar`, EN `/en`)
  with one shared view layer, typed dictionaries, per-language metadata + hreflang,
  a 63-URL sitemap with alternates, and structured data on every public page type.
- **Spanish (ES) does not exist anywhere** (no `/es` route, no `es` string in
  `app/ components/ lib/ middleware.ts public/llms.txt`). Adding it is a
  well-bounded but wide change: the type system helps (`Record<Lang, …>` forces
  most surfaces), but there are **five separate `tri(fr,en,ar)` helper copies**,
  **seven component-local string tables**, and **18 nested `lang === 'ar' ? … :
  lang === 'en' ? … : fr` ternaries** that will silently fall back to French
  for `es` if not converted. That silent-fallback class is the main ES risk.
- Homepage covers most of the Ultimate prompt structure. Missing/weak vs prompt:
  no distinct **featured** section (all 11 units in one collection, editorial
  rank only), no **guest experiences / testimonial** section (deliberately:
  only sourced platform ratings, no invented reviews), **guide** is only two
  small links in the location section + footer (no guide teaser section).
  Romantic/surprises, why-direct, buildings, search, FAQ, CTA, footer all present.
- Acquisition tracking is first-party and allowlisted (10 events), with
  first-touch attribution (channel/UTM/referrer-host/landing path, sessionStorage)
  attached to events and to booking requests. GA4 is consent-gated and inert
  until a real ID is set in admin settings. Gaps: no search-result click,
  collection filter/sort, gallery, FAQ-open, language-switch, map, or
  confirmation-view events; `booking_request` client push is dataLayer-only
  (server records it separately); no scroll-depth / outbound-Instagram event.
- **Guest notifications are French-only today, for every language** — booking
  `lang` is used for API error copy and analytics but is **not persisted** on
  the reservation/guest, so approval/rejection/pre-arrival/post-stay messages
  cannot be localized (FR/AR/EN or ES) without a schema + template change.
  This is a pre-existing gap ES would inherit, not an ES-only gap.

---

## 2. i18n architecture as built

### 2.1 URL strategy & routing

- FR unprefixed (`/`, `/contact`, `/appartements/centrico-15`), AR/EN prefixed
  with **identical French slugs** (`/ar/appartements/…`, `/en/proprietes/…`).
  Defined in `lib/i18n/index.ts` (`localePath`, `stripLocale`, `localeUrl`).
- Routes are **physical duplicated folders**, not a `[lang]` segment:
  12 public route files × 3 languages = 36 `page.tsx` (home, contact, a-propos,
  conditions, annulation, confidentialite, guide-tanger,
  guide-idrissia-bendiban, proprietes/[slug], appartements/[slug], reservation,
  reservation/confirmation). Each is an ~8-line shim: `metadata = xMetadata('fr')`,
  `<XView lang='fr' />`, `dynamic = 'force-dynamic'`.
- All rendering lives in `components/views/` (`HomeView`, `ApartmentView`,
  `PropertyView`, `ContactView`, `PolicyView`, `ReservationViews`) — one view,
  `lang: Lang` prop. This is the strongest part of the design: a 4th language
  needs shims + strings, not new views.
- `middleware.ts` (57 lines): stamps `x-centrico-lang` header from the URL
  prefix so `app/layout.tsx` renders `<html lang dir>` server-side; sets the
  `centrico-lang` cookie (1 y); **never redirects** (explicit URL always wins;
  no Accept-Language negotiation); www→apex 308; `X-Robots-Tag: noindex` on any
  non-`centrico.ma` host (staging protection). Matcher excludes admin/API/media/
  files-with-extension. The cookie is **write-only** — nothing reads it for
  routing (verified by grep; only middleware + `Chrome.tsx` switcher set it).
- Language switcher (`components/Chrome.tsx` `LanguageSwitcher`): links to the
  same canonical path in each `LANGS` entry, preserves query+hash after mount
  (unit/dates on `/reservation`), sets cookie on click, `hrefLang`/`lang`/
  `aria-current` correct. Rendered in header, mobile menu, footer.

### 2.2 String storage — four parallel systems (the ES cost driver)

1. **Main dictionary** `lib/i18n/dict.ts` (1,353 lines): `fr` object is the
   reference; `export type Dict = typeof fr`; `en: Dict` and `ar: Dict` are
   compile-checked complete. 13 sections: meta, common, specs, ratings, search,
   sections, home, unit, property, reservation, confirmation, contact, whatsapp.
   Adding `es: Dict` is type-enforced — a missing key fails the build. Good.
2. **PolicyDoc documents** `lib/i18n/policy.ts` (489), `about.ts` (110),
   `guide.ts` (92), `guide-compare.ts` (102): each `Record<Lang, PolicyDoc>`
   (conditions / annulation / confidentialite / a-propos / guide-tanger /
   guide-idrissia-bendiban). Type-enforced too.
3. **`tri(fr, en, ar)` helpers — five independent copies**, each
   `type Tri = Record<Lang, string>`:
   `lib/editorial.ts` (~89 `tri(` calls: room labels, 11 unit
   character/story/bestFor, 2 building district/character/intro, ~30 `lux()`
   UI strings), `lib/seo.ts` (23: unit/building FAQ generators),
   `lib/seo-keywords.ts` (29: per-page + per-unit primary/secondary/
   differentiator), `components/views/PropertyView.tsx` (14),
   `components/views/ApartmentView.tsx` (24). Because `Tri = Record<Lang,…>`,
   widening `Lang` makes every `tri()` call a compile error until the helper
   signature grows a 4th argument — noisy but safe (nothing ships half-done).
4. **Component-local tables** (deliberate, to keep dicts out of client bundles):
   `Chrome.tsx` V3, `HomeView.tsx` V3_HOME, `ContactView.tsx` V3,
   `ContactForm.tsx` V3, `Collection.tsx` STR (~39 keys × 3, plus its own
   `CollectionLang = 'fr'|'ar'|'en'` type and its own number/score formatting),
   `Analytics.tsx` COPY (`Record<Lang,…>`, type-enforced). The V3/STR tables are
   plain objects keyed fr/en/ar indexed as `V3[lang]` — **not** `Record<Lang,…>`
   in most cases, so `es` would be `undefined` at runtime unless the compiler
   catches the index type. Highest silent-breakage risk.
5. **Inline ternaries**: 18 occurrences of
   `lang === 'ar' ? … : lang === 'en' ? … : <fr>` across `lib/booking.ts`,
   `lib/i18n/index.ts`, `lib/seo.ts`, `Chrome.tsx`, `HomeView.tsx`,
   `PropertyView.tsx`, `PolicyView.tsx`, `ApartmentView.tsx`, `Collection.tsx`
   (footer/nav/guide labels, JSON-LD locality + inLanguage, score separator,
   stay-date messages). Every one silently serves French to a Spanish visitor.

### 2.3 Formatting (dates / currency / numbers)

- `lib/i18n/index.ts`: `intlLocale` (fr-FR / ar-MA / en-GB), `htmlLang`
  (fr-MA / ar-MA / en), `ogLocale` (fr_MA / ar_MA / en_US), `dirOf` (ar=rtl).
- `formatMadLang`: AR `1 234 درهم`, EN `MAD 1,234`, FR `1 234 MAD` — branchy,
  ES needs its own branch (e.g. `1.234 MAD` via es-ES grouping; decide
  `MAD` suffix vs `dírhams` wording with management — do not invent).
- `formatDateLang`: `Intl.DateTimeFormat(intlLocale, …timeZone:'UTC')` on
  date-only ISO — ES works automatically once `intlLocale('es')` exists.
- `priceLabelLang`, `scoreLabel` (EN dot, others comma — ES comma is correct
  by falling into the else branch), `guestsLabelLang`/`nightsLabelLang`
  (dict-driven, ES dict covers), `localizeUnitName` (suffix map
  Partial<Record<Lang>> — ES entries needed or French suffix leaks),
  `localizePropertyDescription` / `localizeFacility` /
  `localizeUnitDescription` (Partial maps — ES entries needed, else stored FR
  text leaks), `localizeCity` (dict `common.tangier` — ES "Tánger").
- Duplicated formatters that bypass the above: `components/format.tsx`
  (`formatMad`, `formatDateFr`, `priceLabel`, `guestsLabel`, `nightsLabel` —
  FR-only legacy, still exported; check callers before ES), `Collection.tsx`
  local `amount()`/score logic, `HomeView` Counter `separator={lang==='en'?'.':','}`.
- Native date inputs get `lang={lang}` (`AvailabilitySearch`, `ReservationForm`,
  `UnitBookingPanel`) — ES picker follows automatically.
- Fonts: Cormorant Garamond + Manrope (latin subsets) + IBM Plex Sans Arabic
  (not preloaded). Spanish diacritics (á é í ó ú ñ ¡ ¿) are in the latin
  subset — **no font change needed**. `app/globals.css` (1,998 lines) has
  `[dir=rtl]` and `html[lang^=ar]` rules only; ES (ltr) needs none.

### 2.4 Metadata / hreflang / structured data

- `pageMetadata()` in `lib/i18n/index.ts` is the single builder: canonical =
  self per language, `alternates.languages` = `languageAlternates(path)`
  (fr/ar/en + x-default→FR), OG locale + alternateLocale from `LANGS`,
  Twitter card, optional keywords/noindex. Every view exports a
  `xMetadata(lang)` using it. Widening `languageAlternates` + `LANGS` updates
  **every page's hreflang at once** — clean.
- `app/layout.tsx` `generateMetadata`: per-lang site title/template/description
  from dict, `metadataBase https://centrico.ma`, OG image, robots index/follow.
- JSON-LD: home (Organization, WebSite, LodgingBusiness w/ 2 departments,
  FAQPage from dict FAQs), unit (Apartment + LodgingBusiness, Breadcrumb,
  FAQPage from `lib/seo.ts unitFaqs`), building (LodgingBusiness + Apartment
  list, Breadcrumb, FAQ), contact (Organization, ContactPage, Breadcrumb),
  guide/about (Article/AboutPage + Breadcrumb + Organization). Accuracy rules
  documented in `lib/seo.ts` header (no ratings/prices/geo in markup).
  ES impact: `organizationLd` description ternary + `availableLanguage:
  ['fr','ar','en']` ×2, `websiteLd`/`PolicyView` inLanguage ternaries,
  `postalAddress` locality ternary, HomeView department locality ternary,
  FAQ generators (`tri`). All enumerated in §6.
- Sitemap `app/sitemap.ts`: 21 canonical paths (8 static + 2 buildings +
  11 units from DB) × `LANGS` = **63 URLs**, each with hreflang alternates,
  no fabricated `lastModified`, reservation/confirmation excluded. ES = +21
  URLs automatically once `LANGS` grows — **but only correct if /es pages
  actually exist**; ship routes and LANGS change together.
- `app/robots.ts`: allow all + explicit AI-crawler rules, disallow /admin /api/,
  sitemap URL. Language-agnostic; no ES change.
- `public/llms.txt`: states "Site languages: French (default), Arabic (/ar),
  English (/en)" + key-page URLs — needs ES line at launch.
- Keywords: `lib/seo-keywords.ts` feeds unit metadata (`unitKeyword`);
  home keywords in dict. ES needs its own keyword sets (search-intent wording,
  e.g. "apartamentos amueblados Tánger" — to be written, not machine-mirrored).

### 2.5 Booking flow language handling

- `AvailabilitySearch` → `POST /api/availability` with `lang`; route validates
  `z.enum(['fr','ar','en'])`, localizes errors (own `MESSAGES` Record + own
  `type Lang`), records `availability_search` event with lang.
- `ReservationForm` → `POST /api/bookings` with `lang`; route
  `z.enum(['fr','ar','en'])`, `errorLang()` = payload lang else first supported
  Accept-Language tag else FR; localized error map (rate/invalid/consent +
  conflict/capacity/min-stay) + `lib/booking.ts stayDateMessage`
  (`Record<…, {fr,ar,en}>`). **The `lang` field is then stripped**
  (`const { lang: _lang, ...bookingInput }`) — used for errors + the
  `booking_request` analytics event only.
- Confirmation view is dict-localized, `robots: noindex,nofollow`, WhatsApp/
  phone TrackLinks. WhatsApp deep-link messages are dict-localized
  (`bookingWhatsappMessageLang`, dict `whatsapp` section) — ES dict covers.
- **Notifications: French-only, all languages.** Guest email on new request,
  approve/reject/cancel (`lib/booking.ts`), pending-expired guest email,
  pre-arrival + post-stay WhatsApp/email queue (`lib/notify.ts`
  `runNotificationSweep`) are hard-coded FR strings. No guest/reservation
  language column exists (`lib/db.ts`: only `crm_profiles.language` free-text
  and `analytics_events.lang`; admin clients API restricts language to
  `z.enum(['fr','ar','en',''])`). Admin-facing alerts are FR by design (fine).
  ES done properly = persist booking lang + template all guest messages in
  4 languages (fixing AR/EN at the same time), or explicitly accept FR guest
  emails for ES bookers — a management decision, flagged in §7.

---

## 3. Homepage vs Ultimate prompt structure

`components/views/HomeView.tsx` (588 lines), sections in order:

| Prompt element | Present? | Evidence / gap |
|---|---|---|
| Nav | ✅ | `Chrome.tsx`: Home, Centrico 1·Idrissia, Centrico 2·Bendiban, Apartments (#collection), Surprises (#surprises), Contact + language switcher + phone + Réservation link + Réserver CTA + mobile menu. Active-section indicator on home. No Guide/About in nav (footer only). |
| Hero | ✅ | Real-photo slideshow (5 captioned slides), eyebrow, H1 (dict), slogan, sub, 2 CTAs, sourced rating proof strip (4 ratings + check date), scroll cue. |
| Search | ✅ | Docked `AvailabilitySearch` in hero (dates/guests/property, live results w/ totals, reserve deep-links) + trust strip (pay on arrival / no prepayment / check-in-out). |
| Featured | ⚠️ partial | No dedicated featured section. All 11 units render in one filterable/sortable `Collection`; "featured" exists only as editorial rank head (`SELECTED` = C4, C17, C5, C1) + recommended sort. `Sections.UnitChapter` (featured-chapter component) is used on building pages, not home. |
| Buildings | ✅ | Two property cards (photo, district, address, character, description, unit count, max guests, Discover + WhatsApp) → `/proprietes/[slug]`. |
| Why (book direct) | ✅ | `DirectBooking`: 4 dict items (direct contact, pay on arrival, personal confirmation, surprises) + 3-step how-it-works. Plus brand intro/manifesto, services/facilities grid (verified facilities + practical info). |
| Guest experiences | ❌ | No testimonial/experience section. Deliberate honesty rule: no invented reviews. Only sourced ratings (below). A real section needs real, attributable guest quotes — content dependency, not code. |
| Verified reviews | ✅ (ratings) | `RatingsGrid`: 4 dated snapshots (Booking 9,1/43 C1; Booking 9,5/44 C4; Airbnb 4,97/98; Airbnb 4,94/109, checked 11/12/2026, `components/format.tsx RATINGS`), source + count + unit + date shown; also hero proof strip. No review text, no aggregateRating schema (correct). |
| Romantic | ✅ | `#surprises`: click-to-play film (`LazyVideo`, poster), copy, 3 chips, WhatsApp CTA (tracked). Also in nav + footer + direct-booking items. |
| Guide | ⚠️ weak | No guide section/teaser on home. Only 2 text links at the end of the location section (Idrissia-or-Bendiban, Tangier guide) + footer links. Guide pages exist (§4) but home does not merchandise them. |
| FAQ | ✅ | 7 dict FAQs, native details/summary, FAQPage JSON-LD mirroring visible copy. |
| CTA | ✅ | CTA band (check availability / WhatsApp / phone, tracked) + `SmartCta` mobile bar + floating WhatsApp (auto-hides over search/panels). |
| Footer | ✅ | Brand + language switcher, both buildings w/ addresses, contact (fixed/mobile/WhatsApp/Instagram), info links (reservation, apartments, surprises, FAQ, about, both guides, conditions, cancellation, privacy), hours/payment line. |

Also present beyond prompt: marquee, manifesto/silence beat, 8-photo captioned
gallery linking to units, location section (distance chips airport ~11 km /
beach ~2,5 km + 2 map facades + addresses).

Homepage SEO notes: absolute title from dict, keywords, OG image
`centrico-16-1.jpg`, 4 JSON-LD blocks, H1 once, section H2s numbered 01–10.
Internal linking: buildings, all 11 units (collection + gallery), guides
(weak, above), contact/reservation via chrome. No breadcrumb on home (correct).

---

## 4. Existing landing / guide pages

Public page inventory (×3 languages each; FR paths shown):

| Path | Type | Notes |
|---|---|---|
| `/` | Home/collection | §3 |
| `/proprietes/centrico-1`, `/proprietes/centrico-2` | Building landing | Hero, editorial intro, featured chapters + index rows, gallery, proof/ratings per address, practicals, other-address cross-link, FAQ (building-unique), JSON-LD. Strongest landing pages after home. |
| `/appartements/centrico-{1,2,3,4,5,9,12,14,15,16,17}` | Unit landing ×11 | Gallery w/ room tour, editorial character/story/bestFor, specs (disputed = à confirmer), booking panel + sticky bar, facilities, surprises block, location/map, similar units, FAQ (unit-unique), keyword-targeted metadata (`seo-keywords.ts`). |
| `/guide-tanger` | Guide (Article) | Medina/kasbah, corniche, Cap Spartel/Hercules, choosing an apartment, practical notes; internal links to buildings/reservation/compare guide. ~6 H2 blocks/lang. |
| `/guide-idrissia-bendiban` | Comparison guide (Article) | Idrissia vs Bendiban decision content (`guide-compare.ts`). |
| `/a-propos` | About/entity (AboutPage) | Brand/entity page, ratings-attribution honesty note. |
| `/contact` | Contact (ContactPage) | Contact lines, WhatsApp form (builds wa.me message; no server submit), surprises block, maps. |
| `/reservation` | Booking request | `index:false` in `reservationMetadata`, excluded from sitemap. Form + summary + quote. |
| `/reservation/confirmation` | Confirmation | `noindex,nofollow`, reference display, WhatsApp/phone CTAs. |
| `/conditions`, `/annulation`, `/confidentialite` | Policy | PolicyDoc rendering, «à confirmer» items preserved in all languages. |

Gaps vs a full acquisition set (observation, not invention): no
apartments-index landing (`/appartements` list page — collection lives only as
home anchor `#collection`, so nav "Appartements" = home anchor), no
occasion/segment landings (family, couple/romantic, business, long-stay),
no neighbourhood pages beyond the compare guide, no blog/journal. Whether
Ultimate wants these is a prompt/management call; each new page type ×4
languages multiplies the §6 string work, so decide before ES translation starts.

---

## 5. Acquisition tracking present

### 5.1 Pipeline

- `components/format.tsx`: `captureAttribution()` (first-touch, sessionStorage
  `centrico-attribution-v1`; explicit campaign/search landing replaces plain
  direct), `pushEvent()` (dataLayer push + `gtag('event')` if loaded),
  `trackFirstPartyEvent()` (pushEvent + `sendBeacon` POST `/api/events`).
- `lib/attribution.ts`: channel classification (organic/paid/social/email/
  referral/direct/unknown), UTM wins over referrer, organic requires search
  evidence (bare client claim downgraded to unknown server-side), sanitized
  labels, landing **path only**, referrer **host only**, no PII/IP/UA/cookie-id.
- `app/api/events/route.ts`: zod strict body, `lang: z.enum(['fr','ar','en'])`,
  rate-limited 120/min/IP; `lib/stats.ts recordEvent` allowlist-gated insert
  into `analytics_events` (event, unit_slug, lang, location, channel, source,
  medium, campaign, landing_path, referrer_host).
- Attribution is also persisted on the reservation row at booking
  (`lib/booking.ts` insert: channel/source/medium/campaign/landing/referrer)
  — revenue-side attribution exists, not just clicks.
- GA4 (`components/Analytics.tsx` + `app/layout.tsx`): renders only if admin
  setting `ga4_id` is a real `G-…` ID; gtag loads only after consent cookie
  `centrico-consent=granted`; decline = nothing loads. Consent copy in
  FR/EN/AR (`Record<Lang,…>`). No GTM, no Meta pixel, no Ads conversion tag
  in code (dataLayer is Ads-ready by comment only).

### 5.2 Events actually emitted (allowlist = 10)

| Event | Where | Params |
|---|---|---|
| `landing_view` | Home, Contact (`PageView`) | lang |
| `building_view` | PropertyView | unit=building slug, lang |
| `unit_view` | ApartmentView | unit, lang |
| `guide_view` | PolicyView (both guides) | lang |
| `about_view` | PolicyView (a-propos) | lang |
| `availability_search` | Server, `/api/availability` (track:true) | unit?, lang, attribution |
| `booking_form_start` | ReservationForm first interaction | unit, lang |
| `booking_request` | Server `/api/bookings` (recorded) + client `pushEvent` (dataLayer/GA4 only, with value params) | unit, lang, attribution |
| `whatsapp_click` | TrackLink/direct calls: header? no — mobile menu, footer, floating, smart CTA, property card, surprises, CTA band, map, contact (hero/page/cta/form), unit panel/sticky/bottom/surprises, confirmation | location (+unit/property/subject sometimes), lang sometimes |
| `phone_click` | Header, mobile menu, footer ×2, CTA band, property bottom, contact, confirmation | location |

### 5.3 Tracking gaps (verified absences)

- No events for: collection filter/sort/reset, search-result click
  (Discover/Demander in `AvailabilitySearch` results), gallery open/room-chip,
  FAQ open, language switch, map load/directions click, Instagram outbound,
  hero CTA clicks, nav clicks, reservation-page view (no `PageView` in
  ReservationViews), confirmation view, contact-form start (only its WhatsApp
  submit click), scroll depth, video play (`LazyVideo`).
- Inconsistent params: several `whatsapp_click`/`phone_click` call sites omit
  `lang` (Chrome header/footer/menu, Sections map, HomeView cards/CTA,
  ContactView, confirmation) — first-party rows then store `lang=''` unless
  the beacon payload includes it; language-segmented funnel reporting is
  therefore partial today. ES launch should fix param discipline in the same pass.
- `booking_request` client push carries richer params (value etc. — see
  `ReservationForm.tsx:173`) than the server-recorded row; GA4 and first-party
  numbers will not reconcile 1:1. Document, or align.
- Policy pages (conditions/annulation/confidentialite) emit no view event
  (only guide/about do) — fine if intentional.
- `/api/events` lang enum + `analytics_events.lang` (TEXT, no constraint):
  ES events are **rejected 400** until the enum grows — silent data loss if
  routes ship before the enum.

---

## 6. Adding Spanish (ES) properly — file-by-file plan

Assumptions (state before building): ES = `/es` prefix, same French slugs
(consistent with AR/EN), `es` hreflang (consider `es-ES` given Spain proximity —
decide once; htmlLang/ogLocale/intlLocale follow), x-default stays FR,
no auto-redirect (consistent), MAD pricing unchanged (no EUR conversion —
that would be a pricing decision, not i18n).

### 6.1 Core (do first, everything keys off this)

1. `lib/i18n/index.ts`
   - `Lang = 'fr'|'ar'|'en'|'es'`; `LANGS = ['fr','ar','en','es']` (order =
     switcher order); `isLang` + `'es'`; `stripLocale` regex `/^\/(ar|en|es)(\/.*)?$/`;
     `localePath` already generic (non-FR prefix) — no change.
   - `htmlLang`: es→`es` (or `es-ES`); `ogLocale`: `es_ES`; `intlLocale`:
     `es-ES`; `dirOf`: ltr (default branch OK).
   - `LANG_LABELS.es = 'Español'`, `LANG_SHORT.es = 'ES'`.
   - `languageAlternates`: add `es: localeUrl('es', path)` (x-default stays FR).
   - `DICTS` + `es` import. `formatMadLang` ES branch; `priceLabelLang` ES
     branch («desde … / noche»); `scoreLabel` OK as-is; `localizeUnitName`
     base + suffixMap ES entries; `PROPERTY_DESCRIPTIONS` ES ×2;
     `UNIT_GENERIC_DESCRIPTION.es`; `FACILITIES` ES ×6.
   - ⚠️ Ship this **together with** routes (§6.3): the moment `LANGS` includes
     `es`, sitemap emits 21 `/es` URLs and every page's hreflang advertises
     them — 404s if routes lag.
2. `middleware.ts` — no code change needed (uses `stripLocale`); verify matcher
   + cookie flow with `/es`. (Optional: none.)
3. `app/layout.tsx` — no change (dict-driven; latin font subsets cover ES).

### 6.2 String content (the bulk of the work)

4. `lib/i18n/dict.ts` — add full `es: Dict` (~450 lines mirroring FR section
   sizes: meta/common/specs/ratings/search/sections/home incl. 7 FAQs +
   directItems + steps/unit/property/reservation/confirmation/contact/
   whatsapp). Type-enforced completeness. Translate from FR reference;
   preserve every «à confirmer» hedge and sourced-rating wording.
5. `lib/i18n/policy.ts` — ES `CONDITIONS`, `ANNULATION`, `CONFIDENTIALITE`
   PolicyDocs (legal copy: management review advised; keep {mobile}/{fixed}/
   {checkin} placeholders + internal link paths unchanged).
6. `lib/i18n/about.ts`, `lib/i18n/guide.ts`, `lib/i18n/guide-compare.ts` —
   ES PolicyDoc each (metaTitle/metaDescription = ES SEO titles; keep
   `[label](/path)` targets, translate labels).
7. `lib/editorial.ts` — widen `tri(fr,en,ar,es)`; add ES to ~89 calls
   (room labels, 11 units × character/story/bestFor, 2 buildings ×
   district/character/intro, ~30 `lux()` strings). Compile errors enumerate them.
8. `lib/seo.ts` — widen `tri`; ES unit FAQs (6 Q/A templates) + building FAQs
   (4); `organizationLd` ES description + `availableLanguage` + `'es'` ×2
   (only claim ES availability if team can actually answer in Spanish —
   management confirm); `websiteLd` inLanguage ES; `postalAddress` locality
   `Tánger`.
9. `lib/seo-keywords.ts` — widen `tri`; ES primary/secondary/differentiator
   for 7 page entries + 11 units; `secondary: Record<Lang,string[]>` ES arrays.
10. `components/views/PropertyView.tsx`, `ApartmentView.tsx` — widen local
    `tri` (14 + 24 calls) + inline ternaries (locality, labels).
11. Component-local tables — add `es` key to each: `Chrome.tsx` V3,
    `HomeView.tsx` V3_HOME, `ContactView.tsx` V3, `ContactForm.tsx` V3,
    `Collection.tsx` STR + `CollectionLang` type + its `amount()`/score
    locale branches, `Analytics.tsx` COPY (consent banner ES).
12. Inline ternaries (18 sites, §2.2.5) — convert each to ES-aware form;
    files: `Chrome.tsx` (nav building labels — ES can reuse "Centrico 1 ·
    Idrissia" form; footer about/guide labels), `HomeView.tsx` (guide link
    labels, JSON-LD locality ×2, Counter separator), `PolicyView.tsx`
    (inLanguage ×2), `Collection.tsx` (score/number), `lib/booking.ts`
    `stayDateMessage` (add `es` to record + selector), `lib/seo.ts` (above).
    Recommended pattern: replace nested ternaries with a small
    `Record<Lang,string>` or dict key so the compiler guards the next language.

### 6.3 Routes (12 new shim files, copy EN pattern, `'es'`)

13. `app/es/page.tsx`, `app/es/contact/page.tsx`, `app/es/a-propos/page.tsx`,
    `app/es/conditions/page.tsx`, `app/es/annulation/page.tsx`,
    `app/es/confidentialite/page.tsx`, `app/es/guide-tanger/page.tsx`,
    `app/es/guide-idrissia-bendiban/page.tsx`,
    `app/es/proprietes/[slug]/page.tsx`, `app/es/appartements/[slug]/page.tsx`,
    `app/es/reservation/page.tsx`, `app/es/reservation/confirmation/page.tsx`.
    Policy shims must pass `GUIDE_TANGER.es` etc. (mirror EN files exactly).

### 6.4 Booking flow / APIs / notifications

14. `app/api/availability/route.ts` — enum + `type Lang` + `MESSAGES` ES +
    Accept-Language tag check.
15. `app/api/bookings/route.ts` — enum + `type Lang` + `ERRORS` ES +
    localized conflict/capacity/min-stay map ES + `errorLang` tag check.
16. `app/api/events/route.ts` — lang enum + `'es'` (else ES analytics 400).
17. `lib/booking.ts` — `STAY_DATE_MESSAGES` ES (see 12). Guest-notification
    decision (§2.5/§7): proper = add `lang` column (reservations or guests)
    in `lib/db.ts` schema/migration, persist payload lang in
    `createReservation`, template guest emails in `lib/booking.ts` +
    `lib/notify.ts` sweep (pre-arrival/post-stay) for fr/ar/en/es.
    Minimum = document FR-only guest email as accepted limitation.
18. `app/api/admin/clients/route.ts` — language enum + `'es'` (CRM tagging);
    admin UI language select if present (check `app/admin/clients`).
    Admin itself stays FR — no ES admin.

### 6.5 SEO surfaces

19. `app/sitemap.ts` — no code change (LANGS-driven); verify 84 URLs
    (21×4) + alternates incl. es + x-default after build.
20. `public/llms.txt` — add Spanish line + `/es` key pages.
21. `app/robots.ts` — no change.
22. Metadata verification per page type in ES: title/description/OG locale
    `es_ES`/canonical self/hreflang set {fr,ar,en,es,x-default} reciprocal
    on **all** language versions (FR/AR/EN pages must gain the es alternate —
    automatic via `languageAlternates`, verify in rendered HTML).

### 6.6 Tests & QA gates

23. `tests/organic.ts`, `tests/seo-addendum.ts` — extend invariants: sitemap
    includes es alternates, no `/es/reservation` in sitemap, hreflang helper
    returns 5 entries. Add a dict-completeness check is free via TS build.
24. Build must pass `tsc` (Dict/Tri/Record enforcement is the safety net —
    do not weaken types to `Partial<>` to "ship faster"; that reintroduces
    silent FR leakage).
25. Manual QA matrix: /es home, building, unit, guide, reservation,
    confirmation, contact — switcher round-trip FR→ES→AR keeping path+query,
    date/currency/price labels, WhatsApp prefill in Spanish, booking error
    copy in Spanish (invalid dates, capacity), consent banner ES (with test
    GA4 ID), `<html lang dir>` = es/ltr, no French strings visible
    (grep rendered HTML for known FR markers), sitemap fetch, hreflang
    reciprocity spot-check.
26. Tracking QA: ES page_view/whatsapp_click rows land with `lang='es'`
    (after §6.4.16); fix missing-`lang` call sites (§5.3) in same pass.

### 6.7 Explicitly not required for ES

- No slug translation (consistent with AR/EN keeping FR slugs; translated
  slugs would be a separate SEO decision + redirect map).
- No RTL/CSS work, no new font, no currency conversion, no EUR pricing,
  no admin translation, no DB content migration (DB descriptions stay FR
  source with ES map entries in `lib/i18n/index.ts`, same as AR/EN today —
  note: admin-edited descriptions will still leak FR on /es, as they do
  today on /ar and /en).

---

## 7. Decisions needed from management (blockers, not code)

1. **Spanish service claim**: can the team answer WhatsApp/email in Spanish?
   Gates `availableLanguage` schema, ES WhatsApp prefill promise, and whether
   ES is marketing-only or full-service.
2. **Guest notifications**: fund the 4-language template + lang persistence
   (§6.4.17), or accept FR guest emails for ES (and current AR/EN) bookers?
3. **hreflang variant**: `es` vs `es-ES` (and matching htmlLang/ogLocale).
4. **Homepage prompt gaps**: featured section? guest-experiences section
   (needs real attributable quotes)? guide teaser section? Decide before ES
   copy is written, or pay translation twice.
5. **New landing types** (§4: apartments index, segment/occasion pages) —
   before or after ES? Each multiplies translation scope ×4.
6. **GA4/Ads**: real GA4 ID + consent copy approval (ES included) if
   acquisition reporting beyond first-party is wanted at ES launch.

---

## 8. Priority order (recommended)

1. P0 — ES core + dict + routes + API enums, shipped atomically (§6.1–6.4
   minus notifications): type system guarantees no missing strings.
2. P0 — hreflang/sitemap/llms verification (§6.5) before announcing /es.
3. P1 — tracking param discipline (`lang` on every click event) + ES event QA.
4. P1 — guest-notification language persistence + templates (fixes AR/EN too).
5. P2 — homepage featured/guide-teaser sections (copy in 4 languages once).
6. P2 — extra tracking events (§5.3) if funnel questions demand them.
