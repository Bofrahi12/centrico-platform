# CENTRICO Phase 15 — Google Maps / Local SEO Audit (Lane C)

Date: 2026-12-17 · **READ-ONLY PUBLIC AUDIT + PREPARE-ONLY. ⛔ The two
Google Business Profiles are management's: never claim, edit, suggest-edit,
import, access, review, message, or add a manager from the website side —
and do not re-offer to.** Owner boundary 2026-12-16 stands. No code change,
deployment, external edit, message, review or spend was made or is
authorised here. Every correction below is **PENDING OWNER ACTION** =
executed, if at all, by management in their own GBP/OTA/Instagram accounts
after owner approval. Frozen: site Bendiban address **Rue Florencia Lt 74**
(Maps Lt 54 unresolved — not changed), C10/C11 building unproven, prices
preserved, manual confirmation + pay on arrival, pets prohibited,
cancellation pending (no 7-day promise). Builds on Phase 11
`CENTRICO-PHASE-11-MAPS-CORRECTION-PACKAGE.md`, Phase 13
`CENTRICO-PHASE-13-GBP-AUDIT.md`, Phase 14 UTM register; website-side
linking (`hasMap`/`sameAs`/geo + visible Maps links ×4 languages +
llms.txt, `lib/maps-profiles.ts`) is already live and verified again
2026-12-17.

**Evidence limits:** public text search cannot see GBP description, photos,
hours, attributes, services, Q&A, posts, review replies, Insights or
dashboard duplicates — those stay NOT AVAILABLE, never guessed. Aggregator
mirrors lag Google and are secondary evidence only. Maps ratings stay on
Maps: centrico.ma schema carries no `aggregateRating` and no Maps rating
is copied into site/social copy.

## 1. Public profiles — dated observations

### 1.1 Hôtel Centrico 1 — Idrissia — 4.8★ / 29 reviews (brief-observed 2026-12-16)

- **2026-12-17 public recheck sample** (text search): Google Hotels entity
  (crawled ~20 days earlier) shows «N 64, Av. Tariq Ibn Ziad, Tangier
  90000» and phone +212 6 60 02 11 17; location sub-scores 4.0/2.7/4.5/4.0
  (Google-computed, **not** the profile rating — never copy). The snippet
  did **not** display the 4.8/29 rating, so that figure remains
  brief-observed 2026-12-16, **not re-verified 2026-12-17** — do not quote
  it as today's value.
- Website field: still NOT AVAILABLE in public evidence (Phase 13: a
  secondary snippet attributed centrico.ma + category Hotel; unsettled
  without a management screenshot). Category Hotel (secondary snippet:
  primary Hotel, secondary Hotel & Lodging).
- Site truth: CENTRICO 1, Av Tarik Ibn Ziad N°64, Idrissia — C1–C4, four
  2-bedroom furnished apartments, up to 5 guests; no postal code published
  (90000 vs 90060 unresolved).

### 1.2 Hôtel Centrico 2 — Bendiban — 4.5★ / 43 reviews (brief-observed 2026-12-16)

- **2026-12-17 public recheck sample:** a Google-mirror page (crawled
  ~2 days earlier) still shows **4.50 / 43 reviews**, address **«B LOT,
  B LT 54, 54 Florencia St, Tangier 90000»**, phone +212 6 60 02 11 17,
  website centrico.ma, category Hotel in Tangier; a second secondary
  snippet gives primary Hotel / secondary Hotel & Lodging, phone
  +212660021117, website https://centrico.ma/. Mirror lag means this
  corroborates, but does not replace, the 2026-12-16 observation.
- **Core conflict unchanged:** Maps **Lt 54** vs site/Instagram/OTA
  **Rue Florencia Lt 74**. Neither side is changed by this audit; only a
  management document/entrance-photo verification settles it (rec M-1).
- Site truth: CENTRICO 2, Rue Florencia Lt 74, Bendiban — 13 apartments
  C5–C17 (mostly 1-bedroom/3 guests; 2-bedroom family C6/C13/C17), with
  C10/C11 building assignment unproven and unpublished as such.

## 2. NAP / phone consistency

| Field | Site (source of truth) | Maps 1 | Maps 2 | Elsewhere | Status |
|---|---|---|---|---|---|
| Name | CENTRICO 1 / CENTRICO 2 (Centrico Hospitality) | Hôtel Centrico 1 | Hôtel Centrico 2 | IG @centrico_hospitality_tanger; OTA former names persist | Acceptable variants; no keyword renaming |
| Address Idrissia | Av Tarik Ibn Ziad N°64, Idrissia, Tanger (no postal) | N 64, Av. Tariq Ibn Ziad, 90000 | — | OTA mirrors 90060; IG «Lt 64» format drift | Postal BLOCKED |
| Address Bendiban | Rue Florencia **Lt 74**, Bendiban, Tanger (no postal) | — | **Lt 54**, 54 Florencia St, 90000 | IG Lt 74 («Flenrencia» typo, Phase 13); Trip/Nordvity Lt 74 90000 | **Lt conflict BLOCKED** |
| WhatsApp/mobile | +212660021117 (0660021117) | ✓ shown | ✓ shown | IG bio ✓ | Consistent — primary everywhere |
| Landline | 0539434740 (+212539434740), `lib/contact.ts` | not in public sample | not in public sample | Site header/footer/schema ✓ | Management may add as secondary; never replace mobile |
| Third number | **not on site** | not shown | not shown | **+212655103556** in IG business info + old captions; role **unverified** | BLOCKED — do not publish, add to Maps, or delete until management states its role in writing |
| Website | centrico.ma | NOT AVAILABLE (unsettled) | centrico.ma ✓ | IG bio: no link (Phase 14 package prepared) | Maps 1 = open route gap |

Stale numbers in old captions/mirrors (+212663004373, +212539426073 —
Phase 13) are cleanup items for the account holders, not website work.

## 3. Website / UTM — prepare-only, one decision needed

Two prepared options exist and conflict; management picks **one** per
profile, website side changes nothing:

- **Option A (Phase 13):** plain `https://centrico.ma/` on both profiles —
  homepage carries both buildings, price range, manual confirmation,
  pay-on-arrival; no UTM on GBP.
- **Option B (Phase 14 UTM register, PREPARED ONLY):** building deep links
  with attribution —
  `https://centrico.ma/proprietes/centrico-1?utm_source=google-business-profile&utm_medium=referral&utm_campaign=gbp-centrico-1&utm_content=website`
  and the `centrico-2` / `gbp-centrico-2` twin (homepage variants also
  registered). First-party attribution reads `utm_medium`/`utm_campaign`,
  so `referral` + `gbp-<profile>` keeps Maps traffic separable from
  organic search in GA4 + first-party reporting.

Recommendation (estimate, management decision): Option B if management
will actually read the attribution monthly; Option A if not — an unread
UTM is just a longer URL. Either way: one website URL per profile, no
booking/Reserve-with-Google link (it would imply instant confirmation /
prepayment, which the product does not offer), no OTA link.

## 4. Categories, descriptions, Idrissia/Bendiban relevance

- **Categories:** one primary per building — Hotel today (secondary
  evidence); Aparthotel only if GBP offers it in Morocco and management
  prefers it. Secondary categories only if literally true for that
  building. Never 17 unit profiles, never one merged profile, never a
  star-class claim (mirror «4-star»/«5-star» claims are unverified).
  Relevance comes from the real district in name/address/description —
  Idrissia (Av. Tarik Ibn Ziad, four family 2-bedrooms) vs Bendiban (Rue
  Florencia, thirteen varied units) — not from keyword-stuffed names.
- **Descriptions (paste-ready FR, management hands, owner text approval):**
  - Centrico 1: «CENTRICO 1 — quatre appartements meublés de deux chambres
    à Idrissia, Av Tarik Ibn Ziad N°64, Tanger. Réservation directe sur
    centrico.ma, confirmation personnelle par l'administration, paiement à
    l'arrivée. WhatsApp 0660021117. Animaux non admis.»
  - Centrico 2: same pattern, «treize appartements meublés à Bendiban, Rue
    Florencia Lt [verified], Tanger…» — **blocked until M-1 settles the
    lot**; do not paste Lt 54 or Lt 74 into GBP before verification.
  - Honesty rules: no prices, no ratings, no instant confirmation, no
    availability claim, no postal code before verification, no 24h
    reception claim (OTA mirrors claim it; unverified), pets not allowed
    is confirmed and may be stated.
- **Attributes/hours/photos/Q&A/posts/review replies:** NOT AVAILABLE
  publicly. Prepared guidance only: pets-not-allowed attribute ready to
  set; parking only with a free-street-parking qualifier or omitted;
  hours = verified check-in 14:00–23:00 / check-out 08:00–12:00 values
  only; photos = real media, entrance/signage per building (also evidences
  the lot), labelled units of that building only; review replies in
  management's voice, no incentives, no fake reviews.

## 5. Local schema already live (website side — verified 2026-12-17)

- Building pages: `LodgingBusiness` with address (Lt 74 preserved, postal
  omitted), geo from the profile's own Maps URL (35.7614532,-5.8030825 /
  35.7588365,-5.8220992), `hasMap` + `sameAs` to the exact profile URL,
  telephones, `petsAllowed:false`, check-in/out, amenityFeature
  (Wi-Fi/kitchen/AC), `containsPlace` excluding C10/C11.
- Home: Organization `sameAs` = Instagram + both Maps profiles; both
  buildings as `department` with their own hasMap/sameAs/geo/address.
- llms.txt links both profiles; visible «Voir sur Google Maps» /
  «Itinéraire Google Maps» links ×4 languages. No `aggregateRating`
  anywhere. Remaining website-side item: only after M-1/M-2 verification
  may schema/llms add postal code or a corrected lot — then staging-first
  on explicit owner order.

## 6. Duplicate / fragmentation risk

No duplicate Maps profile for either building was found in the 2026-12-16
or 2026-12-17 public samples — that is **not proof of absence**: only the
profile owner sees duplicates, suspensions and suggested edits in the GBP
dashboard (rec M-9). Fragmentation lives in OTA/aggregator mirrors and
Google Hotels per-unit entities (OTA-fed, USD prices, former names,
24h/pets/parking/star claims) competing with the direct MAD route;
correction route is management's OTA extranets, never new listings, never
suggested edits from outside accounts, never a third-party «GBP
optimisation» service, never Bing GBP-import.

## 7. Correction package — PENDING OWNER ACTION (management hands only)

Order: verify M-1/M-2/M-3 first, then edit one profile at a time,
screenshot before/after each field, send owner the after-screenshots;
website side then re-checks public NAP read-only. Each rec: evidence/
current · exact URL/file · change · benefit · risk · validation ·
approval.

| ID | Evidence / current | Exact URL / file | Change | Benefit | Risk | Validation | Approval |
|---|---|---|---|---|---|---|---|
| M-1 | Maps 2 Lt 54 (2026-12-16 + mirror 2026-12-17) vs site Lt 74 | GBP Hôtel Centrico 2 address field; site `lib/maps-profiles.ts` comment | Management verifies lot by document/entrance photo, sets GBP address to verified form «Rue Florencia Lt [verified], Bendiban, Tanger»; site changes only if truth differs from Lt 74 | Guests/AI stop splitting on two lots; wrong-door risk down | Google may review/revert address edits — report exact message, no repeated resubmission | After-screenshot + public recheck; then schema/llms if needed | PENDING OWNER ACTION (management verification + owner approval) |
| M-2 | Postal 90000 (Maps) vs 90060 (OTA/IG) vs omitted (site schema) | Both GBP profiles; `lib/seo.ts` `postalAddress` | Confirm official code per building; same code GBP + IG; only then site schema | One NAP everywhere | Wrong code poisons citations | Document evidence; public recheck | PENDING OWNER ACTION |
| M-3 | +212655103556 role unverified (IG business info); landline absent from Maps sample | IG business info; both GBP phone fields | Management states third number's role in writing: if dead, account holder removes from IG, never add to Maps; if live, label role, site mobile stays primary. Optionally add landline 0539434740 as secondary on GBP | No wrong-number arrivals | Deleting a live line / publishing a dead one | Written statement; after-screenshots | PENDING OWNER ACTION |
| M-4 | Maps 2 website = centrico.ma ✓; Maps 1 website NOT AVAILABLE publicly | GBP website fields; Phase 14 UTM register | Management screenshots Maps 1 field; set chosen Option A or B (§3) if missing/OTA; keep Maps 2 aligned to same option | Idrissia guests reach direct booking from Maps | Deep-link confusion if Option B unread — see §3 | Screenshot + click test; GA4/first-party source check after 28 days | PENDING OWNER ACTION (management choice A/B) |
| M-5 | Description/photos/hours/attributes NOT AVAILABLE; prepared texts §4 | Both GBP profiles | Paste §4 descriptions (C2 after M-1), pets attribute, parking qualifier or omit, verified hours only, real labelled photos incl. entrance | Profile answers match site facts (manual confirmation, pay arrival, pets) | Copying OTA 24h/star claims — prohibited | Before/after screenshots per field | PENDING OWNER ACTION |
| M-6 | Category Hotel (secondary evidence) both profiles | GBP category fields | Keep Hotel, or Aparthotel if offered + preferred; secondaries only if literally true; no unit/merged profiles | Correct local relevance per building/district | Category change can trigger re-verification | After-screenshot; public recheck | PENDING OWNER ACTION |
| M-7 | OTA mirrors: 24h desk, parking unqualified, pets-allowed filter hit, star claims, former names, stale phones/prices | Management OTA extranets (Booking/Airbnb/Trip/etc.) | Correct each mirror to verified truth (pets prohibited, street parking, hours, NAP, no star claim) | AI/Maps answers stop inheriting mirror errors | Extranet edits may re-feed Google Hotels slowly | Dated public sample after edits | PENDING OWNER ACTION (management OTA accounts) |
| M-8 | IG NAP drift: no bio link, «Flenrencia», «Lt 64», third phone | Instagram account holder; Phase 14 bio/UTM package | Apply prepared bio link (UTM) + spelling/format fixes after M-3 | Social → direct route + NAP consistency | None material | Profile screenshot; link click | PENDING OWNER ACTION (account holder) |
| M-9 | Duplicates/Insights invisible publicly; ratings 4.8/29 + 4.5/43 dated 2026-12-16 | GBP dashboard (management only) | Dashboard duplicate/suspension check + Insights export (searches, calls, directions, website clicks; 28d + 3mo) shared with owner | Only real measure of Maps value; settles duplicate risk | None; read-only for management | Export files dated | PENDING OWNER ACTION |
| M-10 | Citations beyond Google absent/unverified | Bing Places (manual, **no GBP import**), Apple Business, Foursquare, OpenStreetMap; Tripadvisor check-and-claim | Only after M-1/M-2/M-3: identical verified NAP sheet per building, claim existing listings, never duplicate | Consistent local entity across answer engines | Creating duplicates if done before verification | Listing URLs logged | PENDING OWNER ACTION, blocked on M-1…M-3 |

**NOT RECOMMENDED (do not do):** claiming/editing/suggest-editing/importing
either GBP from the website side; creating unit or merged profiles;
copying Maps ratings (4.8/4.5) into site/social/schema; incentivised or
fake reviews; Reserve-with-Google / instant-booking links; publishing
Lt 54, a postal code, the third phone, 24h reception or a star class
before verification; any ranking/call/booking-volume promise — impact of
M-1…M-10 is **estimate only**, measured by M-9 Insights before/after in
28-day windows with a same-season caveat.

## 8. Frozen until verification returns

Site keeps Lt 74, no postal code, WhatsApp 0660021117 + landline
0539434740 only; Maps profiles untouched by us; no rating, price, 24h,
pets-allowed or star claim copied from any mirror. Nothing here authorises
claiming, editing, accessing or messaging either profile, or publishing
any correction before management verification + explicit owner approval.
