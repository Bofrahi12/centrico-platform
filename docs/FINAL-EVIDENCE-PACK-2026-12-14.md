# CENTRICO — Final Evidence Pack (STAGING ONLY, 2026-12-14)

Production untouched: no deploy, no DNS/hosting change, no live data
modified. All evidence below was produced fresh on 2026-12-14 against a
local production build with a copied SQLite DB; every test booking row
was deleted afterwards (residual diff 0).

## 9. Exact staging URL + version reviewed

- Staging URL: `http://127.0.0.1:3600` (home), unit pages
  `http://127.0.0.1:3600/appartements/centrico-N` (N=1..17).
  Localhost only — not publicly accessible, PSI cannot reach it.
- Build: Next.js 15.5.29 production build, BUILD_ID
  `XS92B6j106wnSnWR5XRhV`, built 2026-12-14 ~14:04 UTC, `tsc --noEmit` clean.
- Source tree is NOT a git repo locally (deploys push via API).
  Production HEAD per deploy reports: commit `50c4ff6` (PageSpeed
  Phase 2, parent `67ede1a`) on `Bofrahi12/centrico-platform` main.
  This staging bundle = production `50c4ff6` + UNCOMMITTED local diff:
  Phase 2B dictionary split, LCP hero fix, Phase 3 Smart Assistant +
  17-unit tours. Source manifest hash (app+components+lib ts/tsx/css):
  `13a54df608efbde6c7b4406a43326034d03d0b588053f21533f882ca30546f33`.
- Rollback flags: `SMART_ASSISTANT=off`, `IMMERSIVE_TOUR=top5|off`.

## 1. All 17 apartments — IDs, photos, facilities, tour status

<!-- Fragment: CENTRICO 17-unit evidence table (staging only, 2026-12-14).
     Sources: lib/seed.ts (AUDIT_UNITS, UNIT_PHOTO_FILES), lib/editorial.ts
     (PHOTO_ROOMS, BUILDING_TO_CONFIRM, BALCONY_TO_CONFIRM, DISPUTED_SPECS),
     lib/disclosures.ts (AMENITIES_UNITS, FLOOR_ELEVATOR_UNITS,
     CONSTRUCTION_UNITS, house/safety copy), lib/tour.ts (TOUR_UNITS,
     TOUR_ROOM_ORDER), staging page HTML http://127.0.0.1:3600/appartements/centrico-N.
     All 17 units remain verified=0 / provisional until management confirms
     (lib/seed.ts header); prices indicative (Airbnb snapshot, C10 none). -->

| Unité (slug) | Bâtiment | Photos propres | Tour — pièces (cartes) | Équipements vérifiés (source) | Statut tour | Photos / infos manquantes |
|---|---|---|---|---|---|---|
| centrico-1 (Centrico 1) | CENTRICO 1 · Idrissia | 8 | 6 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon, Entrée & bâtiment | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation | Actif staging — « Visite immersive », CTA « Réserver Centrico 1 » ✓ | Balcon à confirmer ; pas de disclosure équipements par unité |
| centrico-2 (Centrico 2) | CENTRICO 1 · Idrissia | 12 | 7 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon, Entrée & bâtiment, Espace de vie | — (masqués, non confirmés) | Actif staging — « Visite immersive », CTA « Réserver Centrico 2 » ✓ | Surface disputée (70 vs 45 m²) ; annonce Airbnb inaccessible le 2026-12-13 → ni note, ni règle maison, ni sécurité, ni équipements ; chips équipements masqués (non confirmés) ; balcon à confirmer ; double identité Booking |
| centrico-3 (Centrico 3) | CENTRICO 1 · Idrissia | 8 | 5 : Séjour, Chambre, Cuisine, Salle de bain, Entrée & bâtiment | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation | Actif staging — « Visite immersive », CTA « Réserver Centrico 3 » ✓ | Photo terrasse/balcon manquante ; 4e étage, ascenseur non signalé ; pas de disclosure équipements par unité |
| centrico-4 (Centrico 4) | CENTRICO 1 · Idrissia | 8 | 6 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon, Entrée & bâtiment | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation | Actif staging — « Visite immersive », CTA « Réserver Centrico 4 » ✓ | Pas de disclosure équipements par unité (règle maison plus stricte : familles/couples mariés uniquement) |
| centrico-5 (Centrico 5) | CENTRICO 2 · Bendiban | 9 | 5 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 5 » ✓ | Photo entrée manquante ; balcon à confirmer ; pas de disclosure équipements par unité |
| centrico-6 (Centrico 6) | CENTRICO 2 · Bendiban (à confirmer) | 10 | 7 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon, Entrée & bâtiment, Espace de vie | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [A] base + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 6 » ✓ | Bâtiment provisoire (à confirmer) ; balcon mentionné sur un miroir Airbnb seulement ; surface non publiée |
| centrico-7 (Centrico 7) | CENTRICO 2 · Bendiban (à confirmer) | 8 | 6 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon, Espace de vie | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [A] base + Nespresso + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 7 » ✓ | Bâtiment provisoire ; photo entrée manquante ; étage 2 (ancien instantané : 3) à confirmer ; balcon à confirmer ; surface non publiée ; aucun hotel_id Booking |
| centrico-8 (Centrico 8) | CENTRICO 2 · Bendiban (à confirmer) | 9 | 5 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [A] base + Nespresso + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 8 » ✓ | Bâtiment provisoire ; photo entrée manquante ; patio/balcon à confirmer ; surface non publiée |
| centrico-9 (Centrico 9) | CENTRICO 2 · Bendiban | 8 | 6 : Séjour, Chambre, Cuisine, Salle de bain, Entrée & bâtiment, Espace de vie | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [A] base + Nespresso + [D] 2e étage sans ascenseur (Airbnb) + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 9 » ✓ | Photo terrasse/balcon manquante ; correspondance slug Booking (renumérotation n°14) à confirmer avant iCal ; surface non publiée |
| centrico-10 (Centrico 10) | CENTRICO 2 · Bendiban (à confirmer) | 8 | 5 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [A] base + Nespresso + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 10 » ✓ | Bâtiment provisoire ; photo entrée manquante ; aucun prix Airbnb relevé (« Selon les dates ») ; patio/balcon à confirmer ; surface non publiée |
| centrico-11 (Centrico 11) | CENTRICO 2 · Bendiban (à confirmer) | 10 | 7 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon, Entrée & bâtiment, Espace de vie | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [A] base + Nespresso + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 11 » ✓ | Bâtiment provisoire ; balcon/patio à confirmer ; surface non publiée |
| centrico-12 (Centrico 12) | CENTRICO 2 · Bendiban | 8 | 5 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [A] base + [D] 2e étage sans ascenseur (Airbnb) + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 12 » ✓ | Photo entrée manquante ; chambres/lits disputés (Airbnb 1/1 vs ancienne page Booking 2 ch.) ; étage seed=null (disclosure Airbnb attribuée : 2e sans ascenseur) ; balcon à confirmer ; surface non publiée ; aucun hotel_id Booking |
| centrico-13 (Centrico 13) | CENTRICO 2 · Bendiban | 9 | 7 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon, Entrée & bâtiment, Espace de vie | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 13 » ✓ | Balcon privé à confirmer ; surface non publiée ; pas de disclosure équipements par unité |
| centrico-14 (Centrico 14) | CENTRICO 2 · Bendiban | 8 | 5 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [A] base + Nespresso + [D] 2e étage sans ascenseur (Airbnb) + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 14 » ✓ | Photo entrée manquante ; lits disputés (2 Airbnb / 3 Booking) ; étage seed=null (disclosure Airbnb attribuée : 2e sans ascenseur) ; balcon à confirmer ; surface non publiée |
| centrico-15 (Centrico 15) | CENTRICO 2 · Bendiban | 8 | 5 : Séjour, Chambre, Cuisine, Salle de bain, Entrée & bâtiment | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [A] base + [D] 2e étage sans ascenseur (Airbnb) + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 15 » ✓ | Photo terrasse/balcon manquante ; lits disputés (3 vs 2 + canapé-lit) |
| centrico-16 (Centrico 16) | CENTRICO 2 · Bendiban | 8 | 6 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon, Entrée & bâtiment | [P] Wi-Fi haut débit, Cuisine équipée (Climatisation masquée) + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 16 » ✓ | Climatisation non confirmée (chip masqué) ; balcon à confirmer ; surface non publiée ; pas de disclosure équipements par unité |
| centrico-17 (Centrico 17) | CENTRICO 2 · Bendiban | 8 | 6 : Séjour, Chambre, Cuisine, Salle de bain, Terrasse/balcon, Entrée & bâtiment | [P] Wi-Fi haut débit, Cuisine équipée, Climatisation + [D] travaux bâtiment → 31/12/2026 | Actif staging — « Visite immersive », CTA « Réserver Centrico 17 » ✓ | Balcon à confirmer ; pas de disclosure équipements par unité |

**Légende équipements**
- **[P]** Chips niveau établissement rendus sur la page staging (Wi-Fi haut débit, Cuisine équipée, Climatisation) — `lib/seed.ts` `ensureSeeded()` (facilities des 2 propriétés), affichés avec la mention « services de l'établissement — ils ne sont pas nécessairement tous dans cet appartement » (`components/views/ApartmentView.tsx`). Exceptions volontaires vérifiées dans le HTML staging : C2 = aucun chip (équipements non confirmés, annonce Airbnb inaccessible) ; C16 = Climatisation masquée (non confirmée) ; le chip « Terrasse (certains appartements) » de Bendiban n'est rendu pour aucune unité 5–17 (`has_terrace` non confirmé, filtre ApartmentView).
- **[A] base** Équipements relevés en direct sur l'annonce Airbnb propre à l'unité le 2026-12-13 (`lib/disclosures.ts` `AMENITIES_UNITS`, 9 unités auditées seulement : 6, 7, 8, 9, 10, 11, 12, 14, 15) : cuisine, Wi-Fi, espace de travail dédié, télévision, lave-linge, climatisation, caméras extérieures ; **+ Nespresso** uniquement où l'annonce le mentionne (7, 8, 9, 10, 11, 14). Les 8 autres unités n'ont pas de disclosure équipements par unité — seuls les chips [P] s'appliquent.
- **[D]** Disclosures attribuées Airbnb 2026-12-13 (`lib/disclosures.ts`) : 2e étage sans ascenseur (9, 12, 14, 15) ; travaux dans le bâtiment 10 h–18 h jusqu'au 31/12/2026 (5–17) ; règle maison + absence de détecteurs fumée/CO pour toutes sauf C2 (exclue, annonce inaccessible ; C4 règle plus stricte).

**Vérification photos (2026-12-14, staging http://127.0.0.1:3600)**
- Comptes identiques sur les 3 sources pour les 17 unités : `UNIT_PHOTO_FILES` (lib/seed.ts) = clés `PHOTO_ROOMS` (lib/editorial.ts) = tableau `photos` du HTML de chaque page `/appartements/centrico-N` (URLs toutes propres à l'unité, aucune photo d'une autre unité). **Total 147 photos.**
- Par unité : C1=8, C2=12, C3=8, C4=8, C5=9, C6=10, C7=8, C8=9, C9=8, C10=8, C11=10, C12=8, C13=9, C14=8, C15=8, C16=8, C17=8. Aucun écart.
- Cartes tour = pièces distinctes classées (lib/tour.ts : une pièce sans photo réelle n'a pas de carte, jamais de substitution) : 7 cartes C2/C6/C11/C13, 6 cartes C1/C4/C7/C9/C16/C17, 5 cartes C3/C5/C8/C10/C12/C14/C15.
- Photos manquantes (pièces cœur) : entrée C5/C7/C8/C10/C12/C14 ; terrasse/balcon C3/C9/C15. Séjour, chambre, cuisine et salle de bain sont photographiés pour les 17.
- Chaque page staging (FR) contient « Visite immersive — Centrico N » et le CTA « Réserver Centrico N » de sa propre unité (×2 dans le HTML : aria-label + panneau).
- Note cosmétique (captures 390 px) : la pastille flottante « Assistant » recouvre partiellement le titre « Entrez dans Centrico N » de la section tour au premier écran — le titre et le CTA sticky « Réserver » restent lisibles.

## 2. Screenshots — each apartment page (17/17)

`docs/final-evidence/screenshots/centrico-1-390.png` …
`centrico-17-390.png` — FR, 390×844 headless Chromium, 17 unique
hashes. Spot-checked visually C2/C5/C12/C17: correct unit H1 +
building, tour section at first screen, sticky price + Réserver +
WhatsApp bar. Cosmetic: floating Assistant pill partially overlaps
the tour heading at 390px; heading/CTA remain readable.

## 3. Booking evidence (staging, cleaned up)

Full detail: `docs/final-evidence/booking-evidence.md`.
- POST centrico-2 2027-03-10→12 → 201, unique reference
  `CTR-62689621CD2D9D9C`, PENDING_ADMIN_CONFIRMATION, 2 nights,
  1,338 MAD indicative (`priceVerified:false`), payment on arrival.
- Duplicate resubmit → 200, same reference, `duplicate:true`.
- Confirmation API + page retrieve correct unit/dates/total;
  unknown reference → 404, malformed → 400, honest no-reference page.
- Admin notification row `admin_dashboard/new_request/sent`;
  guest email `logged_only` (SMTP unconfigured — NOT sent, disclosed).
- All test rows deleted; residual diff 0; post-delete lookup 404.

## 4. Smart Assistant conversations (AR/FR/EN/ES)

Full verbatim transcripts (10 difficult questions × 4 languages +
compare tables): `docs/final-evidence/assistant-transcripts.md`.
Highlights: C10 price never invented («Prix selon les dates»);
availability tomorrow refused without dates in all 4 languages;
pool/spa → honest unknown + WhatsApp; private parking corrected to
free street parking; beds C12/C14/C15 = «à confirmer», never asserted;
capacity-5 filter = exactly 8 units; Wi-Fi = exactly the 9 documented
units with attribution.
Honest routing gaps (no invention, UX only): FR «Combien de lits…?»
misroutes to price; EN/AR/ES beds free-text doesn't answer beds
(compare table does); EN «located» misroutes to pets; AR spelled-out
«خمسة ضيوف» not parsed; unit-specific answers list all 17 cards.

## 5. No fabricated information — method + checks

- Assistant is rule-based over the real DB + verified disclosures
  (`lib/assistant.ts`, `lib/disclosures.ts`); no LLM generation.
- Prices: Airbnb snapshot 2026-12-13, labelled indicative; C10 null.
- Availability only via existing API; never asserted without dates.
- Disputed specs (beds 12/14/15, building 6/7/8/10/11, C2 surface,
  C16 AC) render «à confirmer» / withheld, verified in HTML + cards.
- Photos: 147 own-unit only, counts identical across seed/editorial/
  page HTML; missing room = no tour card, never substituted.
- Ratings platform-labelled with check dates; none cross-labelled.

## 6. Lighthouse — exact URL, date, reports

URL `http://127.0.0.1:3600/`, 2026-12-14, Lighthouse 13.8.0.
JSON: `docs/final-evidence/lighthouse/mobile-run{1,2,3}.json`,
`desktop-run{1,2}.json`; summary `lighthouse-summary.md`.
- Mobile ×3: performance 69/70/69, **median 69**; FCP=LCP median
  **1,381 ms**; TBT median 3,007 ms; **CLS 0** all runs; SI 3,477 ms;
  accessibility **100**, best-practices **100**, SEO 58 (staging
  noindex + late-streamed meta-description audit; tag exists).
- Desktop clean run: performance **86**, FCP=LCP 629 ms, TBT 291 ms,
  CLS 0.0033, a11y 100, BP 100. (First desktop attempts crashed in
  FullPageScreenshot; partial JSON kept and labelled.)
- TBT/score are shared-VM + 4× CPU-throttle distorted, NOT
  PSI-comparable (live PSI field TBT 130 ms, 2026-12-13). CLS/LCP
  are the meaningful signals; live LCP will add Render TTFB ~1.5 s.

## 7. Security + accessibility

- Headers on /, unit, /reservation: CSP, HSTS, X-Frame-Options,
  nosniff, Referrer-Policy, Permissions-Policy (minor:
  `X-Powered-By: Next.js` present).
- Admin APIs unauthenticated → **401** (overview, reservations,
  notifications, units, clients, export, POST reservations);
  `/admin` shell contains no data.
- Link crawl: 209 internal links, **0 broken**.
- Accessibility Lighthouse **100** mobile + desktop; one non-scoring
  `label-content-name-mismatch` (brand link). Tour/gallery images
  `alt=""` next to room labels (acceptable, descriptive alt better).

## 8. Remaining issues / missing business information

Management: Contabo SSH (kills Render TTFB/sleep + Postgres free
expiry 2027-01-10); GBP access + GSC/Bing sitemap; per-unit `.ics`;
beds C12/C14/C15 + building 6–11 + C10 price + direct-rate
confirmation; SMTP (guest email logged-only); entrance photos
C5/C7/C8/C10/C12/C14, terrace C3/C9/C15, 4K originals (max 1440px),
bed types/most surfaces; deposit + written agreement (8,000 DH
intended, unconfirmed); OTA-side Airbnb parking flag + C15 checkout
00:00. Code/UX: assistant routing gaps (§4), Assistant pill overlap
at 390px, meta-description streaming, X-Powered-By header.
All 17 units remain `verified=0` pending management confirmation.

## Recommendation

GO for production deployment of Phase 2B + LCP fix + Phase 3 on
explicit approval, then immediate PSI mobile+desktop re-test.
Nothing in this pack was deployed. **Waiting explicit approval.**
