# CENTRICO Phase 15 Lane B — Arabic-first language SEO action plan

Date: 2026-12-17 · Docs only. Production read-only; no code, deployment,
external send, spend, doorway page, or keyword stuffing in this lane.
Companion: `docs/CENTRICO-PHASE-15-KEYWORD-TO-URL-MAP.csv` (31 rows).

## Guardrails (unchanged)

- Preserve every successful title/H1 below. No retitling to chase a query.
- Prices C1–C17 stay 620/735/735/735/702/873/658/661/744/700/744/658/744/
  744/669/669/599 MAD/night (range 599–873). Manual/personal confirmation,
  pay on arrival, no online prepayment, pets prohibited.
- Lt 54/74 remains unresolved — this plan proposes no address change
  (live pages currently show Lt 74; that is an observation, not a ruling).
- C10/C11 building unproven: never assign them Idrissia/Bendiban in copy,
  anchors, schema, or maps. Disputed specs stay omitted/neutral.
- No invented volume, rank, rating, availability, or cancellation promise.
  Cancellation stays "confirmed by administration at booking" (pending).

## Evidence base

- Owner phone (Tangier, 2026-12-17): `appartement tanger luxe` = centrico.ma
  **#2** after Mubawab. Phone truth outranks tool samples.
- Tool sample 2026-12-17 (`CENTRICO-KEYWORD-RANKING-REAL-RESEARCH-2026-12-17.md`):
  FR sample #1 for `centrico tanger`, Idrissia, Bendiban directe, romantique,
  pay-arrival; **Arabic absent 0/6 sampled**; EN/ES qualified queries absent.
  "Absent in sample" is not a rank number.
- GSC baseline 2026-12-16: 36 clicks / 1,117 impressions / avg position 5,
  brand-heavy (`centrico tanger` 3/150). Only 7 of 133 mapped keywords were
  real-GSC; the rest are unvalidated seed. CSV `evidence_status` keeps
  `owner_phone` / `gsc` / `tool_sample` / `seed_unvalidated` separate.
- Live sample fetched 2026-12-17 ~02:00 UTC: `/ar`, `/ar/proprietes/centrico-1`,
  `/ar/proprietes/centrico-2`, `/ar/appartements-famille-tanger`,
  `/ar/appartements/centrico-1`, `/`, `/en`, `/es`. Live titles/copy match code.

## Audit — Arabic pages (code + live agree)

| URL | Title (preserve) | H1 (preserve) | On-page target coverage |
|---|---|---|---|
| `/ar` | شقق مفروشة في طنجة للكراء باليوم \| CENTRICO | شقق مفروشة في طنجة | Meta: كراء باليوم، الإدريسية وبندبان، حجز شقة مباشرة، الدفع عند الوصول بلا دفع مسبق. Hero sub: 599–873 درهمًا لليلة، حجز مباشر، تأكيد من الإدارة. 11 FAQs incl. «هل يمكن كراء شقة مفروشة باليوم في طنجة؟» and «كم ثمن كراء شقة مفروشة باليوم في طنجة؟» (599–873, variants الدريسية/بنديبان). Source: `lib/i18n/dict.ts` ar.home. |
| `/ar/proprietes/centrico-1` | CENTRICO 1 — شقق مفروشة في الإدريسية طنجة \| CENTRICO | CENTRICO 1 — الإدريسية | Meta template in `components/views/PropertyView.tsx` `propertyMetadata`: count + district + حجز مباشر بلا دفع مسبق — الدفع عند الوصول. 4 building FAQs (`lib/seo.ts` `buildingFaqs`) incl. «كيف أحجز في CENTRICO 1 مباشرة؟». |
| `/ar/proprietes/centrico-2` | CENTRICO 2 — شقق مفروشة في بندبان طنجة \| CENTRICO | CENTRICO 2 — بندبان | Same template/FAQ pattern for Bendiban. No lot-number claim added by this plan. |
| `/ar/appartements-famille-tanger` | شقق عائلية للكراء اليومي في طنجة \| CENTRICO | شقق عائلية في طنجة | Meta: دفع عند الوصول وبلا دفع مسبق، سبع شقق بغرفتين لخمسة ضيوف في الإدريسية وبندبان. Sections name C1–C4 + C6/C13/C17; FAQ «هل يجب الدفع مسبقًا لحجز عائلي؟». Source: `lib/i18n/landings.ts`. |
| `/ar/appartements/{slug}` (sample centrico-1) | سنتريكو 1 — شقة مفروشة بغرفتين الإدريسية \| CENTRICO | سنتريكو 1 — شقة عائلية واسعة بغرفتين | Per-unit primary from `lib/seo-keywords.ts`; meta differentiator + حتى N ضيوف + الدفع عند الوصول; 6 unit FAQs (`lib/seo.ts` `unitFaqs`) incl. price, direct booking, pets/parking via good-to-know. C10/C11: district omitted in title/meta/card (gate verified in `ApartmentView.tsx`/`HomeView.tsx`). |
| `/ar/guide-idrissia-bendiban`, `/ar/guide-tanger` | الإدريسية أم بندبان؟ شقة في طنجة / دليل طنجة: الإقامة في شقة مفروشة | الإدريسية أم بندبان، أي شقة تختارون؟ / طنجة، على إيقاعكم | Guide-compare AR already carries price-per-night + بلا دفع مسبق block and contextual anchors `[CENTRICO 1](/proprietes/centrico-1)`. Guide AR meta: شقة مفروشة للإيجار قصير المدة; body: الحجز المباشر بدون دفع مسبق. Sources: `lib/i18n/guide-compare.ts`, `lib/i18n/guide.ts`. |

Technical i18n is already correct — do not rebuild it: FR unprefixed,
`/ar|/en|/es` prefixes, self-canonical + reciprocal hreflang fr/ar/en/es +
x-default (`lib/i18n/index.ts` `pageMetadata`/`languageAlternates`),
`<html lang="ar-MA" dir="rtl">` server-side (`app/layout.tsx` +
`middleware.ts`), IBM Plex Sans Arabic, Arabic CTAs (تحققوا من التوفر /
احجزوا / WhatsApp), FAQ + LodgingBusiness + Breadcrumb JSON-LD in Arabic
(`lib/seo.ts`). Arabic absence is therefore an authority/indexing/anchor
problem, not a missing-translation problem. Adding more Arabic keyword copy
to titles/H1/meta would be stuffing risk with no evidence of benefit.

### The one real on-page gap: generic Arabic anchors

Titles, H1s, metas, and FAQs already contain the target phrases, but many
internal-link anchors pointing at the money pages do not:

- Apartment → property link anchor is only `CENTRICO 1` / `CENTRICO 2`
  (`components/views/ApartmentView.tsx`, location section ~line 680).
- Landing "others" anchors are Latin: `CENTRICO 1 · Idrissia`,
  `CENTRICO 2 · Bendiban` even in Arabic (`components/views/LandingView.tsx`
  ~lines 188–193); home property-card CTA is generic اكتشفوا
  (`HomeView.tsx` ~line 411, `t.common.discover`).
- Family landing anchor is short شقق عائلية (`landings.ts` ar `navLabel`,
  reused on home guide-landings nav, landing others, and breadcrumb),
  while its title carries the full شقق عائلية للكراء اليومي في طنجة.
  Apartment bottom CTA already does it right: شقق عائلية في طنجة
  (capacity ≥ 5 units only, `ApartmentView.tsx` ~line 709).
- Exact-phrase counts in code (lib/components/app): للإيجار اليومي 0
  (Moroccan كراء forms used instead: للكراء اليومي 6, للكراء باليوم 2),
  حجز مباشرة 0 but حجز مباشر 20 + meta حجز شقة مباشرة, بدون دفع مسبق 1
  vs بلا دفع مسبق 8, الدفع عند الوصول 43. These are natural-register
  variants, not defects; at most one synonym bridge is justified (R4).

## FR — protect wins, expand carefully

Protect (no change, monitor only): homepage title/H1 (carries luxe #2 phone,
Bendiban directe #1 sample, Idrissia #1 sample, pay-arrival #1 sample,
`centrico tanger` GSC brand), romantic landing title/H1 (#1 sample),
Idrissia property title/H1. Expand targets are existing pages only:
courte durée → `/` + centre landing; familial/par nuit → family landing
(seven two-bedrooms, prices, pay-arrival already present; Avito wins the
sample with individual listings, so trust/proof is the lever, not copy);
apparthôtel → hero eyebrow «Apparthôtel de luxe» and property copy already
carry it — no title change; prix par nuit → guide/FAQ 599–873 MAD answer
already live, no 600 DH price-war promise.

## EN / ES — qualified intents only

EN (`/en` title Furnished Apartments in Tangier, H1 Furnished apartments
in Tangier): furnished / direct booking / pay on arrival / family / short
stay are already in meta, intro, direct-booking section, and FAQs
(incl. «How much is a furnished apartment in Tangier per night?» 599–873).
Sample-absent vs City Housing/EdenStay/Restinia etc. — authority and
distribution problem; no copy rewrite justified. ES (`/es` Apartamentos
amueblados en Tánger): amueblados / por días / reserva directa / pago a la
llegada already in meta, intro, FAQ price answer, and centre-landing meta.
Lowest priority; `hotel barato` is explicitly **not** a target (CSV reject
row) — never promise barato.

## Recommendations

### R1 — ONE safest staging implementation candidate: Arabic contextual apartment→property anchors

- Evidence: Arabic 0/6 absent in tool sample while FR district queries win;
  AR property titles already exact-match district intent.
- Current: `components/views/ApartmentView.tsx` location section
  (~lines 674–682, inside the `!BUILDING_TO_CONFIRM.has(unit.slug)` gate):
  guide anchor الإدريسية أم بندبان؟ أي شقة تختارون؟ then
  `<a href={p(\`/proprietes/${property.slug}\`)}>{property.name}</a>`
  — anchor is just `CENTRICO 1`/`CENTRICO 2` in every language.
- Proposed change (staging, AR only, hrefs/titles/H1 untouched): replace
  that one anchor's Arabic text with, by `property.slug`:
  centrico-1 → «شقق مفروشة في الإدريسية، طنجة» ·
  centrico-2 → «شقق مفروشة في بندبان، طنجة».
  FR/EN/ES anchor text unchanged. No new claim: district + furnished +
  Tangier are already the property pages' own titles. The existing
  C10/C11 gate means unproven-building units never render this link.
- Benefit: ~15 Arabic apartment pages send descriptive district anchors to
  the two AR property pages that target شقق مفروشة الإدريسية/بندبان طنجة;
  helps users and crawlers with zero title/H1/price/policy risk.
- Risk: low. Anchor repetition across unit pages is normal site navigation
  (same pattern as the existing شقق عائلية في طنجة CTA); keep it to this
  one link per page — do not also stuff breadcrumb/footer anchors.
- Validation: staging render of `/ar/appartements/centrico-1` and one
  Bendiban unit (anchor text + href `/ar/proprietes/centrico-{1,2}`, RTL
  screenshot), `/ar/appartements/centrico-10` and `centrico-11` (link
  absent), FR unit page unchanged; then GSC AR impressions at next
  measurement (2026-12-19 checkpoint, then weekly).
- Approval: staging approval required; production only on explicit owner
  publish order.

### R2 — Arabic family anchor lengthening (only after R1 validates)

- Evidence: family query absent in sample; family title already full-form.
- Current: `lib/i18n/landings.ts` ar family `navLabel: 'شقق عائلية'`
  (line ~279), reused by `HomeView.tsx` guide-landings nav,
  `LandingView.tsx` others nav + breadcrumb name.
- Proposed change: ar `navLabel` → «شقق عائلية للكراء اليومي في طنجة».
  No other language, no title/H1/meta change.
- Benefit: home + 3 sibling landings link to the family page with its exact
  target phrase. Risk: breadcrumb/schema name lengthens; check mobile wrap.
- Validation: staging `/ar` guide nav + `/ar/appartements-luxe-tanger`
  others nav + family breadcrumb, RTL screenshots.
- Approval: staging approval required; separate from R1 so effects stay
  attributable.

### R3 — GSC indexing requests for Arabic priority URLs (no code)

- Evidence: GSC verified/sitemap only 2026-12-16; baseline brand-heavy,
  homepage-only clicks; Arabic pages exist and are hreflang-complete.
- Current: `/ar`, `/ar/proprietes/centrico-1`, `/ar/proprietes/centrico-2`,
  `/ar/appartements-famille-tanger`, `/ar/guide-idrissia-bendiban`.
- Proposed change: owner requests indexing for those five URLs in GSC
  (URL Inspection → Request indexing), nothing on-site.
- Benefit: fastest legitimate lever if AR URLs are simply not yet indexed/
  trusted. Risk: none to site; quota-limited, so five URLs only.
- Validation: record request date; compare GSC pages/queries + owner-phone
  Arabic checks at 2026-12-19 and weekly; do not claim rank from sample.
- Approval: owner action (his GSC account); no staging needed.

### R4 — Optional single synonym bridge for للإيجار اليومي (defer)

- Evidence: seed-unvalidated target; exact phrase absent, كراء register is
  the natural Moroccan form already ranking-intended in title/FAQ.
- Current: `/ar/guide-tanger` meta already says للإيجار قصير المدة;
  `/ar` FAQ answers use للكراء اليومي/بالكراء باليوم forms.
- Proposed change (only if GSC later shows إيجار-variant impressions):
  append one natural sentence to the AR guide-compare price block
  (`lib/i18n/guide-compare.ts` ar, «ثمن الكراء بالليلة…» paragraph):
  «سواء بحثتم عن الكراء باليوم أو الإيجار اليومي في طنجة، يبقى الحجز
  مباشرة مع الإدارة والدفع عند الوصول.» No title/meta/H1 change.
- Benefit: covers MSA searchers without touching winning surfaces.
  Risk: reads as synonym-stuffing if added without GSC evidence — hence defer.
- Validation: GSC query evidence first; staging proofread by Arabic reader.
- Approval: owner approval required; do not bundle with R1.

### R5 — FR family expansion via existing unit links (staging, later)

- Evidence: `appartement familial Tanger location par nuit` absent in
  sample, Avito ahead; FR wins elsewhere prove the domain can rank locally.
- Current: `/appartements-famille-tanger` already lists seven two-bedrooms
  (C1–C4, C6, C13, C17) with prices; unit pages link to it only via the
  bottom CTA `Appartements famille à Tanger` (capacity ≥ 5).
- Proposed change: none to copy now. If staged later, mirror R1 logic in FR
  only on the seven family unit pages' existing CTA anchor →
  «Appartements familiaux à Tanger, location par nuit». Titles/H1 untouched.
- Benefit: descriptive anchors to the exact FR family intent.
  Risk: touching a winning language's pages — keep separate, measure first.
- Validation: staging FR unit + family landing; GSC FR family impressions.
- Approval: staging approval required; after Arabic R1 measurement.

### R6 — EN/ES: monitor, do not rewrite

- Evidence: EN/ES qualified queries absent in sample; on-page qualifiers
  (direct/pay-arrival/short stay/family; amueblados/por días/reserva
  directa/pago a la llegada) already present in meta/FAQ/intro.
- Current: `/en`, `/en/appartements-famille-tanger`,
  `/en/appartements-centre-tanger`, `/es`, `/es/appartements-centre-tanger`
  titles/H1s as in CSV.
- Proposed change: none. Distribution (Instagram/creator UTM, Phase 14)
  and time, not copy. Never target `hotel barato` / cheap claims.
- Benefit: avoids diluting FR/AR focus. Risk: none.
- Validation: GSC by language at weekly checkpoint; revisit only with
  real EN/ES impressions.
- Approval: none (monitor).

### R7 — Explicit non-actions

- No new Arabic/FR/EN/ES landing or doorway pages; no retitling homepage,
  luxe, romantic, Idrissia, Bendiban, or family pages; no FAQ duplication
  (home/building/unit/landing FAQs already answer price, direct booking,
  pay-on-arrival, pets, parking); no address/lot, bedroom, bed, balcony,
  or cancellation claims beyond current verified copy; no GBP/Maps claim
  or edit (management's profiles, website-side linking only).

## Measurement

2026-12-19 checkpoint vs 2026-12-16 GSC baseline (36/1,117/pos 5):
non-brand impressions, AR pages indexed, queries by language; owner-phone
recheck of `appartement tanger luxe` (#2) plus the six Arabic sampled
queries in Tangier. Success = Arabic impressions/indexing appearing and
FR wins held — no rank or volume promise. CSV priorities: P1 = protect
wins + Arabic district/family/home; P2 = qualified expansion; P3 = seed/
generic monitor; reject = do not target.
