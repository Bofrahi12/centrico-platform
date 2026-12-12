# CENTRICO 2026 redesign — Audit B : contenu / données (FR · AR · EN · ES)

> **Lecture seule.** Aucun code modifié par cet audit. Périmètre : `lib/seed.ts`,
> `lib/i18n/*` (dict, policy, about, landings, guide, guide-compare,
> home-sections, notifications, index), `lib/editorial.ts`, `lib/seo.ts`,
> `components/*` + `components/views/*` (surfaces publiques), `lib/flags.ts`,
> chemins invité de `lib/booking.ts` / `lib/notify.ts`.
> Référence de vérité appliquée : Idrissia = 1,2,3,4 · Bendiban = 5,9,12,14,15,16,17 ;
> confirmation manuelle + paiement à l'arrivée uniquement ; prix indicatifs
> C1/C2/C4 seulement ; jamais une note Booking étiquetée Google.
> Sévérités : **P0** = faux affiché au visiteur · **P1** = incohérence visible /
> sur-affirmation · **P2** = fuite de langue, duplication, hygiène.

---

## 1. P0 — Note Booking.com étiquetée « Google » sur la home (4 langues)

Le tableau des notes de la home croise deux listes par **index**, et elles ne
sont plus alignées depuis le retrait du snapshot Google :

- `components/format.tsx:179-184` — `RATINGS` = [Booking 9,1 C1/43,
  **Booking 9,5 C4/44**, Airbnb 4,97 C1/98, Airbnb 4,94 C3/109]. Le commentaire
  `format.tsx:175-178` dit que le snapshot Google non daté a été retiré.
- `lib/i18n/dict.ts:80-85` (FR), `:548-553` (EN), `:1001-1006` (AR),
  `:1456-1461` (ES) — `ratings.notes` = [Booking, **« Note moyenne des avis
  Google »**, Airbnb, autre Airbnb]. La note Google n'a jamais été retirée du dict.
- `components/Sections.tsx:219-227` — `RatingsGrid` affiche
  `r.source` (= Booking.com) **et** `t.ratings.notes[i]` sous la même carte.

**Résultat visiteur (FR/EN/AR/ES)** : la carte « 9,5 /10 · Booking.com ·
Centrico 4 » porte le texte « Note moyenne des avis Google. (44 avis) » +
date de relevé. C'est exactement le cas interdit : une note Booking présentée
comme Google, avec un nombre d'avis (44) qui est celui de Booking C4.

**Fix** : réaligner `ratings.notes` sur `RATINGS` (remplacer l'item [1] par la
note Booking C4 dans les 4 langues) **et** supprimer le couplage par index :
porter la note localisée dans l'objet rating (clé `noteKey`) pour qu'un futur
retrait/ajout ne puisse plus décaler les étiquettes. Ajouter un test
`notes[i]` contient `RATINGS[i].source`.

### P2 liés, même bloc
- Dates dupliquées/absentes selon la langue : FR/ES datent les notes [0],[2],[3]
  **et** `Sections.tsx:227` ré-affiche `heroProofDate`
  (`lib/editorial.ts:334-338`) → date en double. EN/AR ne datent que [0] ;
  [2],[3] ne sont datées que par la ligne séparée. Harmoniser : une seule
  source de date par carte.
- `home-sections.ts:57,86,115,144` promet « source, nombre d'avis **et date**
  pour chaque note » — faux pour les surfaces du §2.

---

## 2. Ratings — inventaire seed vs surfaces

### 2.1 Valeurs seed (`lib/seed.ts:33-85`, `ratings_checked_at='2026-12-11'` l.155)

| Unité | Bâtiment | Booking /10 (avis) | Airbnb ★ (avis) |
|---|---|---|---|
| C1 | Idrissia | 9.1 (43) | 4.97 (98) |
| C2 | Idrissia | — | — |
| C3 | Idrissia | 8.8 (68) | 4.94 (109) |
| C4 | Idrissia | 9.5 (44) | 4.93 (106) |
| C5 | Bendiban | 9.2 (24) | 4.94 (16) |
| C9 | Bendiban | — | 4.8 (15) |
| C12 | Bendiban | — | 4.94 (51) |
| C14 | Bendiban | — | 4.93 (30) |
| C15 | Bendiban | 9.7 (**null**) | 4.82 (22) |
| C16 | Bendiban | 9.4 (**null**) | 4.94 (17) |
| C17 | Bendiban | 9.8 (4) | 4.8 (25) |

Distribution conforme à la référence (Idrissia 1-4, Bendiban 5,9,12,14,15,16,17)
dans le seed, `about.ts:22-23/55-56/88-89/121-122`, `PropertyView.tsx:119-125`,
`editorial.ts` (building intros). Aucun `aggregateRating` JSON-LD nulle part
(vérifié par grep) — bon point, à conserver.

### 2.2 Incohérences d'affichage

1. **P1 — Notes sans nombre d'avis ni date sur la plupart des surfaces.**
   C15 (9,7) et C16 (9,4) n'ont pas de count Booking. Surfaces qui affichent
   la note seule, sans count **et sans date de relevé** :
   `Collection.tsx:404-418` (pill, count omis si null), `Sections.tsx:70-78`
   (chapter) et `:132-136` (index row), `ApartmentView.tsx:373-383` (hero
   pills) et `:572-576` (sticky bar). Seules les cartes détaillées
   (`ApartmentView.tsx:508-533`, variante `ratingBookingNoCount`
   `dict.ts:280/744/1197/1656`) et la preuve bâtiment
   (`PropertyView.tsx:391-395`, `proofNoCount`) sont honnêtes.
   **Fix** : soit dater chaque pill (« relevé 11/12/2026 » en micro-texte /
   aria-label), soit ne montrer en pill que les notes avec count. Ne pas
   laisser 9,7/9,4 — les deux plus hautes notes Booking après C17 — sans
   le contexte « nombre d'avis inconnu ».
2. **P1 — Sélection home non représentative, non dite.** Hero + grille home
   (`HomeView.tsx:288-296,324`, `format.tsx:179-184`) ne montrent que
   C1/C4/C1/C3 — les meilleures notes d'Idrissia ; aucune note Bendiban,
   pas la 8,8 de C3 Booking. Étiquetées par unité (honnête), mais le stat
   `HomeView.tsx:324` + `dict.ts:151/618/1071/1527` (« 9,1/10 Booking.com ·
   43 avis · Centrico 1 ») se lit comme note de la maison dans un bandeau
   de stats maison (2 adresses / 11 appartements / 9,1). **Fix** : libellé
   explicite « exemple : Centrico 1 » ou retirer le stat.
3. **P2 — Précision incohérente** : `String(4.8)` rend « 4,8★ » (C9, C17)
   contre « 4,97★ » ailleurs (toutes surfaces via `scoreLabel`,
   `lib/i18n/index.ts:171-173`). Formater Airbnb à 2 décimales, Booking à 1.
4. **P2 — C3 « le plus commenté » traduit « le mieux noté » en AR/ES.**
   FR/EN disent most-reviewed (vrai : 109 avis Airbnb, max de la collection) ;
   AR « الأكثر تقييمًا » et ES « el más valorado » disent **meilleure note**
   (faux : 4,94 < 4,97 de C1). Occurrences : `editorial.ts:140-148`,
   `landings.ts:194/227/260/293`, `PropertyView.tsx:70-73`.
   **Fix** AR « الأكثر تعليقًا/آراءً », ES « el más comentado ».
5. **P2 — Date figée en dur partout** (11/12/2026) : dict, editorial,
   landings, about, `ApartmentView.tsx:145`, `PropertyView.tsx:45-48`,
   alors que la DB porte `ratings_checked_at`. Un re-relevé admin ne
   mettra pas les textes à jour → date fausse silencieuse. **Fix** :
   interpoler la date DB ou un seul constante partagée.

---

## 3. Specs appartements — manques et disputes

### 3.1 État seed (`lib/seed.ts:33-85` + `editorial.ts:402-416` DISPUTED/BALCONY)

| Unité | Cap. | Ch. | Lits | Sdb | m² | Étage | Terrasse/balcon | Prix |
|---|---|---|---|---|---|---|---|---|
| C1 | 5 | 2 | 4 | 1 | 70 | 2 | balcon à confirmer | 685 |
| C2 | 5 | 2 | 4 | 1 | 70 **disputé** (45?) | 3 | balcon à confirmer | 629 |
| C3 | 5 | 2 | 4 | 1 | 70 | 4 | — | — |
| C4 | 5 | 2 | 4 | 1 | 70 | 5 | **terrasse confirmée** | 679 |
| C5 | 3 | 1 | 2 | 1 | 50 | 2 | patio à confirmer | — |
| C9 | 3 | 1 | 2 | 1 | **null** | 2 | — | — |
| C12 | 3 | **disputé** 1/2 | **disputé** | 1 | **null** | **null** | balcon à confirmer | — |
| C14 | 3 | 1 | **disputé** 2/3 | 1 | **null** | **null** | balcon à confirmer | — |
| C15 | 3 | 1 | **disputé** 3 vs 2+canapé | 1 | 40 | 2 | — | — |
| C16 | 3 | 1 | 2 | 1 | **null** | 2 | balcon à confirmer | — |
| C17 | 5 | 2 | 4 | 1 | 65 | 2 | balcon à confirmer | — |

Rendu fiche : `ApartmentView.tsx:312-328` affiche « à confirmer » pour
chambres/lits/surface/étage manquants ou disputés — correct et quadrilingue
(`editorial.ts:365` `toConfirm`). Filtre chambres : C12 disputé ne satisfait
aucun filtre (`Collection.tsx:254-255`) — correct.

### 3.2 Incohérences

1. **P1 — C2 compté « 70 m² » dans la landing famille** alors que sa surface
   est disputée et masquée partout ailleurs (`HomeView.tsx:171`,
   `ApartmentView.tsx:319`, `Sections.tsx:44`) :
   `landings.ts:194` FR, `:227` EN, `:260` AR, `:293` ES — « quatre grands
   deux-chambres **de 70 m²** … chacun ». **Fix** : « quatre grands
   deux-chambres pour cinq voyageurs » sans surface, ou « 70 m² (C2 à confirmer) ».
2. **P1 — C12 présenté comme une-chambre** dans les textes de synthèse alors
   que chambres disputées (1 Airbnb / 2 ancien Booking, `seed.ts:66`) :
   `about.ts:23/56/89/122` (liste Bendiban « pieds-à-terre d'une chambre :
   C5, C9, **C12**, C14, C15, C16 »), `PropertyView.tsx:63-66`,
   `editorial.ts` intro Bendiban, `seo.ts:203-206` (hedgé « surtout », OK).
   **Fix** : sortir C12 de la liste 1-chambre ou ajouter « (chambres à confirmer) ».
3. **P1 — « Sept pieds-à-terre » à Bendiban** : `home-sections.ts:50/79/108/137`
   compte 7 pieds-à-terre, mais C17 est un grand deux-chambres familial —
   contradiction avec about/PropertyView/editorial. **Fix** : « six
   pieds-à-terre et un grand familial » (sous réserve du point 2 pour C12).
4. **P1 — « Capacités vérifiées »** (`landings.ts:66/99/132/165` luxe,
   `:206/239/272/305` famille ; `seo.ts:196-198` « capacité vérifiée »)
   alors que le seed pose `verified=0` pour les 11 unités et
   `price_verified=0` (`seed.ts:1-3,246-248`) : rien n'est confirmé par
   l'administration. **Fix** : « capacités indiquées, confirmées lors de la
   demande » — ou attendre la vérification admin.
5. **P2 — Manques silencieux sur les cartes** : surface absente (C9/C12/C14/C16)
   et étage absent (C12/C14) sont simplement omis dans `Collection.tsx:425-443`
   et `Sections.tsx:31-45`, alors que chambres/lits disputés y affichent
   « à confirmer ». Deux traitements pour la même incertitude. **Fix** :
   aligner (mention « surface : à confirmer » ou omission assumée partout,
   fiche incluse).
6. **P2 — Salle de bain = 1 affirmée pour les 11**, y compris C5 dont la
   fiche dit honnêtement « salle de bain non photographiée »
   (`ApartmentView.tsx:140-143,258`). Cohérent en soi, mais la spec vient
   des annonces, pas d'une vérification — à confirmer avec le reste (§3.2.4).
7. **P2 — Animaux généralisés** : le seed ne documente « animaux acceptés »
   que sur C14 (`seed.ts:71`) ; le site dit « animaux sur demande (à
   confirmer) » pour toute la maison (`dict.ts:38/123/214` + équivalents,
   `policy.ts:63/125/187/249`). Le hedge « à confirmer » sauve l'honnêteté,
   mais la politique devrait dire « selon l'appartement ».

---

## 4. Prix — conforme dans l'ensemble, 3 trous

**Conforme** : seuls C1 685 / C2 629 / C4 679 MAD portent un prix
(`seed.ts:233-243`), toujours « dès … / nuit » + « tarif indicatif, selon
les dates » (`lib/i18n/index.ts:160-167`, `dict.ts:41-44` + EN/AR/ES,
`Collection.tsx:92-95/446-449`, `Sections.tsx:48-55/140-141`,
`ApartmentView.tsx:544/566-567`, `seo.ts:141-149`). Les 8 autres :
« Selon les dates » + « tarif confirmé par l'administration », jamais de
chiffre inventé. Totaux recherche/panneau/réservation étiquetés indicatifs
(`AvailabilitySearch.tsx:190-199`, `UnitBookingPanel.tsx:181-183`,
`ReservationForm.tsx:411-420`). Tri prix honnête : non-tarifés non classés,
note explicite (`Collection.tsx:81/371`).

**Trous** :
1. **P1 — Addons sans étiquette** : `ReservationForm.tsx:337-342` affiche
   nom + prix admin tels quels, sans « indicatif / à confirmer », et le
   total les additionne au total indicatif (`:411-414`). Nom/description
   stockés en FR → fuite de langue en AR/EN/ES (voir §6).
2. **P2 — Frais de ménage invisibles** : `lib/booking.ts:269` ajoute
   `cleaning_fee_mad` au total sans ligne affichée nulle part côté visiteur.
   Si un frais est configuré, le total ne se décompose pas. **Fix** :
   ligne « frais de ménage » dans recherche/panneau/résumé, ou 0 garanti.
3. **P2 — `components/format.tsx:48-53`** `priceLabel`/`PRICE_NOTE` FR en dur,
   doublon mort de `priceLabelLang` — risque de réutilisation FR-only dans
   le redesign. Supprimer ou déprécier explicitement.

---

## 5. Confirmation / annulation / paiement

**Conforme (état live)** : aucun claim public d'instantané ou de paiement en
ligne. Au contraire, négation explicite et quadrilingue partout : FAQ
« confirmée immédiatement ? Non » (`dict.ts:212` + EN/AR/ES), conditions
§1-3 (`policy.ts:40-48` + traductions), annulation (`policy.ts:278-403`),
notifications d'accusé (`notifications.ts:37-55`), SEO FAQ (`seo.ts:135-139`).
Flags `instant_booking_enabled / online_payment_enabled / deposit_enabled`
= OFF par défaut (`lib/flags.ts:34-38`).

**Risques** :
1. **P1 — Le jour où un flag passe ON, tout le copy devient faux** :
   le chemin instant existe (`lib/booking.ts:500-518,609-621` email
   « paiement en attente » quadrilingue) mais aucun texte public ne le
   conditionne ; le template de confirmation dit toujours « paiement à
   l'arrivée » (`notifications.ts:57-73`) même après acompte en ligne.
   **Fix redesign** : copy conditionné aux flags, ou interdire le flip
   sans passe contenu. À trancher avec la direction avant tout flip.
2. **P2 — Annulation : délais/frais/no-show « à confirmer »** dans les
   4 langues (`policy.ts:298/329/361/391`) et FAQ (`dict.ts:215` + éq.) —
   honnête, mais la page ne donne **aucun** délai concret ; les règles
   backend par défaut sont neutres (0 %, `lib/flags.ts:99-135`) sans être
   dites. Décision direction requise (voir §7).
3. **P2 — « Libre au calendrier — à confirmer »** (`dict.ts:380/842` + éq.)
   est correct, mais `AvailabilitySearch` badge « available » + bouton
   Demander peut se lire comme disponibilité garantie ; la footnote
   (`dict.ts:115-117`) rattrape. Garder le hedge dans le redesign.

---

## 6. Fuites de langue (AR/EN/ES)

Parité dict vérifiée par script : **414 clés × 4 langues, aucun manquant,
placeholders alignés** (sauf singuliers AR sans `{n}`, corrects en arabe).
Fuites restantes :

1. **P1 — Emails invité : nom d'unité brut FR + « (à vérifier) » interne.**
   `lib/booking.ts:605` et `lib/notify.ts:115,129,195,214` passent
   `u.name` non nettoyé aux templates quadrilingues → un invité AR/EN/ES
   reçoit « Centrico 5 (à vérifier) », un invité FR aussi. Le nettoyage
   existe côté web (`components/format.tsx:14-17`, `server-data.tsx:32`)
   mais pas côté email. **Fix** : `displayName` + `localizeUnitName` dans
   les vars de notification.
2. **P1 — Contenu DB FR affiché tel quel** : descriptions/noms/facilities
   admin, addons (§4.1), fallback documenté `lib/i18n/index.ts:175-179`
   (« anything the admin writes falls back unchanged »). Assumé, mais le
   redesign doit prévoir des champs par langue ou un avertissement admin.
   Cas concret déjà présent : facilities localisées seulement pour 6
   chaînes connues (`index.ts:230-245`), dont « Sécurité 24h/24 » — retirée
   du seed par `applyTruthFixes` (`seed.ts:176-205`) mais re-localisable si
   ré-ajoutée en admin, sans garde dans `FacilitiesGrid`
   (`Sections.tsx:180-211`, aucun filtre sécurité/surprise, contrairement
   à `ApartmentView.tsx:490` et aux JSON-LD).
3. **P2 — Placeholder email AR en anglais** : `dict.ts:1253`
   `you@example.com` (FR `vous@exemple.com`, ES `usted@ejemplo.com`).
4. **P2 — Alt photo FR** : seed `« … — photo réelle de l'appartement »`
   (`seed.ts:135`) resservi en fallback galerie toutes langues
   (`Gallery.tsx:123`) quand la pièce n'est pas classée (uploads admin).
5. **P2 — JSON-LD** : slogan EN « Luxury fit into your stay » et
   `areaServed: Tangier` en dur toutes langues (`lib/seo.ts:49,64`) ;
   adresse postale `streetAddress` FR (« Av Tarik Ibn Ziad N°64, Idrissia »)
   dans les 4 langues (`seo.ts:28-40`) — acceptable en schema, à assumer.
6. **P2 — En-têtes de fichiers périmés** : `dict.ts:1-3` « all three »,
   `policy.ts:1` « FR, AR and EN » — ES oublié dans les commentaires.

---

## 7. Légal — placeholders présents, identité absente

**Présent et quadrilingue** (`lib/i18n/policy.ts`, parité vérifiée bloc par
bloc) : moyens de paiement sur place, pièces d'identité, conditions animaux,
caution/état des lieux, contenu+tarif surprises, délais/frais d'annulation,
modalités si réservation non honorée, durée d'archivage, statut déclaration
CNDP, date de mise à jour — tous « à confirmer par l'administration »
(`policy.ts:48,56,63,65,70,74,86,298,306,446,453,463` + EN/AR/ES).
Loi 09-08 citée, droits d'accès/rectification/opposition présents.

**Absent, sans même un placeholder** (aucune occurrence dans lib/components/app) :
raison sociale / forme juridique, RC, ICE, identifiant fiscal, capital,
email de contact, directeur de la publication, hébergeur, mentions légales
dédiées. Le « responsable du traitement » n'est que « Centrico Hospitality »
+ adresses + téléphones (`policy.ts:418-420` + éq.).
**Fix** : ajouter les champs en « à confirmer » dès maintenant (même honnêteté
que le reste), les remplir à la réunion direction — ne rien inventer.
Décisions direction liées : délais/frais d'annulation concrets (§5.2),
moyens de paiement acceptés sur place, caution, pièces d'identité.

---

## 8. Divers contenu

- **P2 — Distances identiques pour les deux adresses** : aéroport ~11 km,
  plage ~2,5 km, répétées ~15 fois (dict, about, landings, guide-compare,
  seo) toujours hedgées « environ / à titre indicatif ». Plausible mais non
  vérifié par adresse ; le redesign devrait sourcer ou garder le hedge.
- **P2 — Horaires** arrivée 14:00–23:00 / départ 08:00–12:00 cohérents
  partout (seed, format, dict, policy, notifications). Le départ 00:00
  erroné de C15 sur Booking est noté en interne (`seed.ts:75`), jamais
  affiché — correct.
- **P2 — Téléphones/adresses** cohérents : +212 6 60 02 11 17,
  05 39 43 47 40, Av Tarik Ibn Ziad N°64 Idrissia, Rue Florencia Lt 74
  Bendiban, code postal 90000 (seed) — aucune variante contradictoire trouvée.
- **P2 — « Apparthôtel / appart-hôtel »** orthographe mixte
  (`dict.ts:7` vs `policy.ts:31`) ; « CENTRICO 1/2 » (bâtiments) vs
  « Centrico 1…17 » (unités) — collision de nom bâtiment/unité assumée
  mais source de confusion C1-bâtiment vs C1-appartement dans les textes
  (about, guide-compare). Le redesign devrait trancher une convention.

---

## 9. Priorités fix (ordre suggéré)

1. **P0** Réaligner `ratings.notes` ↔ `RATINGS` + découpler l'index (§1).
2. **P1** Landing famille 70 m²×4 ; C12 hors liste 1-chambre ; « sept
   pieds-à-terre » ; « capacités vérifiées » (§3.2.1-4).
3. **P1** Pills rating sans count/date (C15/C16) ; stat home 9,1 (§2.2.1-2).
4. **P1** Nom d'unité nettoyé/localisé dans les emails invité (§6.1).
5. **P1** Garde-fou copy ↔ flags instant/paiement (§5.1) avant tout flip.
6. **P1** Mentions légales : placeholders identité (§7) + décisions
   annulation/paiement/caution à la réunion direction.
7. **P2** AR/ES « plus commenté », précision 4,80, date ratings depuis DB,
   addons étiquetés, frais de ménage affichés, placeholder email AR,
   suppression `format.tsx` priceLabel FR, en-têtes de fichiers.

*Audit réalisé en lecture seule le 2026-12-12. Aucun fichier de code modifié ;
seul ce rapport a été écrit.*
