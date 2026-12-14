# P0 — Checklist de connexion iCal par appartement (Booking.com / Airbnb)

> **État au 2026-12-14 : iCal NON connecté.** Aucune URL d'export Booking/Airbnb
> n'a encore été collée dans l'admin, donc **aucune date externe n'est importée
> et aucune synchronisation n'est active**. Ce document est la procédure exacte
> à suivre par l'administration pour connecter chaque appartement. Ne jamais
> inventer une URL de flux : seules les URLs copiées depuis les comptes
> Booking/Airbnb de Centrico sont valables, et elles sont secrètes (toute
> personne ayant l'URL voit les dates bloquées — ne pas les publier).

## Ce que fait (et ne fait pas) iCal

- Import (OTA → Centrico) : les dates réservées/bloquées sur Booking/Airbnb
  bloquent l'appartement sur centrico.ma. Dates seulement — ni nom de client,
  ni prix, ni statut de paiement.
- Export (Centrico → OTA) : chaque appartement a son URL secrète
  `/api/ical/<token>.ics` (bouton « Copier » dans Admin → Synchronisation).
  Elle contient les réservations **confirmées, client sur place et en attente
  de paiement**, plus les blocages manuels. Les simples demandes en attente de
  confirmation admin ne sont **pas** exportées.
- **Pas en temps réel** : les plateformes relisent les flux avec un délai
  (souvent quelques heures). Un risque de double réservation subsiste entre
  deux synchronisations — vérifier le calendrier avant de confirmer une
  demande sur des dates proches. La synchro instantanée exigerait un channel
  manager payant (hors périmètre actuel).

## Avant de commencer (une seule fois)

1. Se connecter à l'admin Centrico → **Synchronisation** : l'écran affiche
   l'état réel par appartement (Non connecté tant qu'aucune URL n'est collée).
2. Avoir sous la main les accès **Booking.com Extranet** (compte 15750609) et
   le compte **Airbnb hôte** de Centrico.
3. **Vérifier l'identité de chaque annonce avant de coller quoi que ce soit** :
   comparer l'ID Airbnb / le hotel_id Booking du tableau ci-dessous avec
   l'annonce ouverte (photos, capacité, étage). Points de vigilance connus :
   - **Centrico 7 et Centrico 12 : aucun hotel_id Booking (NONE)** dans le
     fichier administration → pas de connexion Booking possible pour ces deux
     unités tant que l'administration n'a pas créé/confirmé leur annonce
     Booking. Airbnb reste connectable.
   - **Centrico 9** : l'ancien slug Booking « centrico-9 » afficherait
     aujourd'hui le n°14 (renumérotation) — correspondance à confirmer par
     l'administration avant tout iCal Booking sur C9/C14.
   - Un hotel_id **12990362** existe dans le fichier administration sans
     attribution — ne l'assigner à aucune unité sans confirmation écrite.
   - Bâtiment provisoire (Bendiban) pour C6, C7, C8, C10, C11 : confirmer
     l'unité physique avant de brancher ses flux.

## Procédure par appartement (répéter pour les 17)

### A. Récupérer l'URL d'export Airbnb → la coller dans Centrico
1. Airbnb (compte hôte) → **Calendrier** → sélectionner l'annonce dont l'ID
   correspond au tableau (l'ID est dans l'URL de l'annonce : `/rooms/<ID>`).
2. **Paramètres de disponibilité** (icône engrenage) → **Synchroniser les
   calendriers** / « Connect calendars » → **Exporter le calendrier**.
3. Copier l'URL `.ics` fournie par Airbnb (ne pas la modifier).
4. Admin Centrico → Synchronisation → appartement correspondant → coller dans
   **« URL iCal Airbnb »** → **Enregistrer les URLs**.

### B. Récupérer l'URL d'export Booking.com → la coller dans Centrico
(sauter pour C7 et C12 : pas de hotel_id)
1. Booking.com Extranet → ouvrir la propriété dont le **hotel_id** correspond
   au tableau → **Tarifs et disponibilités → Calendrier**.
2. **Synchroniser les calendriers** (« Sync calendars ») → section export :
   copier le lien iCal du calendrier de la chambre/unité concernée.
   ⚠️ Si la propriété Booking regroupe plusieurs unités physiques sous une
   seule chambre, un seul flux ne peut pas représenter une seule unité
   Centrico : arrêter et demander à l'administration comment les chambres
   Booking correspondent aux 17 unités avant de coller.
3. Admin Centrico → Synchronisation → coller dans **« URL iCal Booking.com »**
   → **Enregistrer les URLs**.

### C. Donner l'export Centrico aux plateformes (sens inverse)
1. Admin Centrico → Synchronisation → appartement → **Copier** le lien
   d'export (`https://centrico.ma/api/ical/<token>.ics`, token secret propre
   à l'unité — un lien différent par appartement, ne jamais réutiliser celui
   d'une autre unité).
2. Airbnb : même écran **Synchroniser les calendriers** → **Importer un
   calendrier** → coller l'URL, nommer « Centrico direct » → enregistrer.
3. Booking : Extranet → Calendrier → **Synchroniser les calendriers** →
   **Importer un calendrier** → coller l'URL, nommer « Centrico direct » →
   enregistrer. (Sauter pour C7/C12.)

### D. Vérifier la synchronisation (obligatoire, par unité)
1. Dans l'admin Centrico → **Synchroniser cet appartement** : le résultat doit
   afficher le nombre d'événements importés sans erreur ; l'écran liste le
   dernier statut par canal. Un échec crée une alerte (journal + alerte admin)
   et des réessais automatiques — corriger l'URL avant de continuer.
2. Test import : bloquer 2 nuits test sur Airbnb (dates lointaines), relancer
   « Synchroniser cet appartement », vérifier que ces dates sont bloquées dans
   le calendrier admin Centrico, puis débloquer sur Airbnb et resynchroniser.
3. Test export : créer/confirmer une réservation directe test sur des dates
   lointaines, attendre le délai de relecture de la plateforme (quelques
   heures), vérifier que les dates apparaissent bloquées sur Airbnb/Booking,
   puis annuler la réservation test et revérifier après un nouveau délai.
4. Cocher les 4 colonnes du tableau pour l'unité. **Ne déclarer une unité
   « synchronisée » qu'après ces deux tests réussis.**

## Tableau des 17 unités

IDs sources : fichier administration 2026-12-13 (repris dans `lib/seed.ts`).
Colonnes : A = export Airbnb collé, B = export Booking collé,
C = export Centrico importé par les OTA, D = tests de vérification réussis.

| Unité | Bâtiment | Airbnb listing ID | Booking hotel_id | A | B | C | D |
|---|---|---|---|---|---|---|---|
| Centrico 1 | Idrissia | 1030220269655303619 | 11110013 | ☐ | ☐ | ☐ | ☐ |
| Centrico 2 | Idrissia | 1047717781784594152 | 11236947 | ☐ | ☐ | ☐ | ☐ |
| Centrico 3 | Idrissia | 821472724532405067 | 9592037 | ☐ | ☐ | ☐ | ☐ |
| Centrico 4 | Idrissia | 871619374408040223 | 9918367 | ☐ | ☐ | ☐ | ☐ |
| Centrico 5 | Bendiban | 1303694838290505055 | 13201492 | ☐ | ☐ | ☐ | ☐ |
| Centrico 6 | Bendiban (bâtiment provisoire, à confirmer) | 1261691898657848181 | 12903070 | ☐ | ☐ | ☐ | ☐ |
| Centrico 7 | Bendiban (bâtiment provisoire, à confirmer) | 1581268771725546611 | **AUCUN (NONE)** | ☐ | ☐ | ☐ | ☐ |
| Centrico 8 | Bendiban (bâtiment provisoire, à confirmer) | 1581251805480374149 | 15494163 | ☐ | ☐ | ☐ | ☐ |
| Centrico 9 | Bendiban | 1589380787070976491 | 17251971 | ☐ | ☐ | ☐ | ☐ |
| Centrico 10 | Bendiban (bâtiment provisoire, à confirmer) | 1589363304488283977 | 15650107 | ☐ | ☐ | ☐ | ☐ |
| Centrico 11 | Bendiban (bâtiment provisoire, à confirmer) | 1589385052289211556 | 15650866 | ☐ | ☐ | ☐ | ☐ |
| Centrico 12 | Bendiban | 1274098224862567787 | **AUCUN (NONE)** | ☐ | ☐ | ☐ | ☐ |
| Centrico 13 | Bendiban | 1260911509077691156 | 12898028 | ☐ | ☐ | ☐ | ☐ |
| Centrico 14 | Bendiban | 1285649449462996365 | 13071981 | ☐ | ☐ | ☐ | ☐ |
| Centrico 15 | Bendiban | 1306692174033122560 | 13224464 | ☐ | ☐ | ☐ | ☐ |
| Centrico 16 | Bendiban | 1315921820051083140 | 13294618 | ☐ | ☐ | ☐ | ☐ |
| Centrico 17 | Bendiban | 1313221951507494549 | 13272016 | ☐ | ☐ | ☐ | ☐ |

## Exploitation après connexion

- **Fréquence** : synchro manuelle par unité dans l'admin, ou planifiée via
  `POST /api/cron/sync` (en-tête `x-cron-secret`, variable `CRON_SECRET`
  requise ; sans elle l'endpoint est désactivé). Recommandé : toutes les
  30–60 minutes une fois les URLs en place. Les échecs programment des
  réessais (5/30/120 min) puis une alerte définitive.
- **Conflits** : si une date importée chevauche une réservation directe
  confirmée, la synchro crée une **alerte de conflit** (Admin →
  Synchronisation) et **n'annule rien automatiquement**. Traitement manuel :
  1. identifier les deux réservations (directe + plateforme) ;
  2. contacter le client concerné (WhatsApp/e-mail) ;
  3. proposer un appartement alternatif via Admin → Réservations → Détail →
     « Appartement alternatif » (disponibilité revérifiée) ou annuler avec
     motif journalisé ;
  4. acquitter l'alerte une fois le conflit résolu.
- **URL cassée / annonce recréée** : si une plateforme régénère son URL
  d'export, l'ancienne cesse de fonctionner — l'alerte d'échec de synchro est
  le signal ; recoller la nouvelle URL (procédure A/B) et resynchroniser.
- **Jamais** : partager les URLs iCal (import ou export) publiquement, brancher
  le flux d'une unité sur une autre, ou annoncer « synchronisation active »
  pour une unité dont les tests D ne sont pas cochés.
