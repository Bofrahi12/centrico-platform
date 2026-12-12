# Manuel administrateur — CENTRICO HOSPITALITY

## ⚠️ Premier accès après le déploiement Phase 2 (2026-12-11) — À FAIRE IMMÉDIATEMENT
Le déploiement Phase 2 a basculé le staging sur une **nouvelle base
PostgreSQL** : tout compte admin créé sur l'ancienne base éphémère a disparu
et la configuration initiale est **rouverte**.
1. Ouvrez **https://centrico-platform.onrender.com/admin** — la page
   « Première configuration » s'affiche.
2. Créez le compte propriétaire (e-mail + mot de passe de **10 caractères
   minimum**) **avant de partager le lien avec qui que ce soit** : la
   première personne qui remplit ce formulaire devient propriétaire, puis la
   page se désactive définitivement.
3. Ne partagez jamais le mot de passe. Rôles : `owner` / `admin` (gestion
   complète), `staff` (lecture + suivi). Chaque action est journalisée.

## ⚠️ Échéance base de données — décision avant le 2026-12-31
La base PostgreSQL staging est une offre **gratuite Render créée le
2026-12-11 qui expire le 2027-01-10** (suppression définitive ~2027-01-24).
Avant le **2026-12-31**, il faut choisir : (1) passer en payant
`basic-256mb` — **6 $/mois**, aucune migration ; ou (2) migrer vers Neon
gratuit (compte à créer, 0 $). Ne rien faire = données staging perdues en
janvier. Détails : `DEPLOYMENT.md`.

## Quotidien
- **Vue d'ensemble** : demandes en attente, arrivées/départs du jour,
  clients sur place, occupation, revenus du mois vs mois précédent, taux
  d'annulation, alertes de synchronisation, appartements à vérifier.
- **Centre de notifications** : nouvelles demandes, arrivées/départs de
  demain, échecs de synchronisation, état réel des e-mails. Sans SMTP
  configuré, les e-mails sont **journalisés sans envoi** (`logged_only`) —
  le système ne prétend jamais un envoi non effectué.
- **Réservations** : cycle de vie complet —
  **Pending** (en attente, blocage temporaire des dates) → **Approved**
  (approuvée, dates verrouillées) / **Rejected** / **Cancelled** /
  **Expired** (blocage expiré, libéré automatiquement) → **Checked-in**
  (client arrivé) → **Checked-out** → **Completed** (séjour clôturé).
  Une demande n'est JAMAIS confirmée automatiquement ; les transitions
  invalides sont refusées et tout l'historique est conservé.
  Enregistrez les réservations WhatsApp et walk-in ici (« Nouvelle
  réservation manuelle ») pour garder un calendrier central unique.
- **Paiements (à l'arrivée)** : « Enregistrer le paiement » (montant,
  méthode espèces/carte/virement, date) et remboursements. Statuts :
  non payé / partiellement payé / **payé à l'arrivée** (solde 0) /
  remboursé. Une réservation approuvée n'est **jamais** marquée payée
  automatiquement.
- **Notes internes** : champ privé par réservation (jamais visible côté
  public), demandes spéciales du client, ajustement du total.
- **Calendrier** : vue mensuelle par appartement ; cliquez une case vide
  pour bloquer des dates (maintenance, urgence). Couleurs : confirmé /
  en attente / externe (Booking/Airbnb) / bloqué.

## Catalogue
- **Appartements** : vérifiez chaque unité (capacité, lits, prix) puis
  cochez « Vérifié » et « Prix vérifié ». Les 11 unités initiales sont
  **provisoires** ; seuls C1 (685), C2 (629), C4 (679 MAD) ont un prix
  indicatif non vérifié, les autres affichent « Selon les dates ».
- **Photos** : téléversement direct (stockées en base, servies via
  `/api/photos/…`), réordonnancement et suppression dans la fiche
  appartement. Formats image réels uniquement, taille limitée.
- **Propriétés** : CENTRICO 1 (Idrissia) et CENTRICO 2 (Bendiban),
  extensible.
- **Tarifs** : prix saisonniers, week-end, remises, séjour minimum par
  période. Le prix de base se modifie dans Appartements.

## Synchronisation Booking/Airbnb (iCal) — NON CONNECTÉE à ce jour
- **État actuel : Booking.com et Airbnb ne sont PAS connectés** (aucune URL
  d'export fournie). L'écran Synchronisation l'affiche honnêtement.
- Pour connecter : dans chaque appartement, collez l'URL iCal d'export
  **Booking.com** et/ou **Airbnb** de l'unité ; copiez l'URL d'export
  CENTRICO de l'unité dans Booking/Airbnb. Puis « Synchroniser ».
- iCal = dates uniquement, mise à jour différée (quelques heures), PAS
  temps réel. Échecs et conflits sont listés et signalés dans les
  notifications. En cas de doute, bloquez manuellement.
- Évolution recommandée : channel manager officiel (accès API de vos
  comptes) — remplace iCal, ajoute la synchronisation des prix.

## Paramètres
- **Expiration des demandes en attente** (`pending_hold_hours`, défaut
  24 h) : passé ce délai sans décision, la demande expire et les dates se
  libèrent.
- Numéro WhatsApp, contacts, règles de réservation/annulation.
- IDs Google Analytics/Ads : remplacez les placeholders par vos vrais IDs
  (jamais inventés).
- **SMTP** (hôte, port, utilisateur, expéditeur) + mot de passe dans la
  variable d'environnement `SMTP_PASSWORD` (jamais en base) : sans cela,
  aucun e-mail ne part — tout reste journalisé honnêtement.

## Données personnelles
Les coordonnées clients et notes internes ne sont visibles que dans
l'administration. Respectez la loi 09-08 / CNDP : ne conservez que le
nécessaire, ne partagez pas.

## Vision 5.0 additions (2026-12-12)

- **Clients (CRM)** — every guest aggregated by phone number (all formats
  merged): booking history, confirmed stays, nights, totals, money
  recorded, communication journal. Edit preferences, internal notes
  (never public), tags, language and a follow-up reminder date; due
  follow-ups raise an alert in Notifications.
- **Statistiques** — occupancy per apartment (past/next 30 days), average
  nightly rate from priced confirmed stays, cancellation rate, average
  stay/lead time, returning-guest rate, source mix, internal funnel
  (searches → requests, WhatsApp/phone clicks). Visitors stay
  "indisponibles" until a real GA4 ID is entered — nothing is estimated.
- **Comptes administrateurs** (Paramètres, owner only) — create
  Property Manager (full operations) or Réception (read + notifications)
  accounts, deactivate, reset passwords (sessions revoked). The last
  active owner cannot be removed.
- **Messages WhatsApp à envoyer manuellement** (Notifications) —
  pre-arrival and post-stay messages are prepared automatically but
  never sent alone (no WhatsApp Business API): open the wa.me link,
  send, then "Marquer envoyé". E-mail copies only leave when SMTP is
  really configured; the journal always shows the true status.
- **Navigation language** — FR/AR/EN toggle at the bottom of the sidebar
  (nav labels; page bodies remain French for now).

## Ultimate backend additions (2026-12-12)

- **Rôles** : OWNER (propriétaire, tout + utilisateurs + interrupteurs
  instant/paiement), MANAGER (opérations, prix, sync, paiements),
  RECEPTION (lecture réservations/calendrier/notifications — jamais les
  URL iCal, les notes internes CRM ni les revenus), MARKETING (leads,
  campagnes, conversion — jamais les réservations ni les prix).
  Création des comptes : Paramètres → Utilisateurs (propriétaire).
- **Confirmation immédiate / paiement en ligne : DÉSACTIVÉS par défaut.**
  Validation manuelle + paiement à l'arrivée restent la règle. Les trois
  interrupteurs (instant, paiement en ligne, acompte) ne se basculent que
  par le propriétaire (Paramètres → « Modes de réservation & paiement »,
  confirmation explicite, bascule journalisée) et seulement quand prix
  vérifiés + prestataire de paiement réel (acquéreur CMI / PayZone /
  ChariPay — Stripe indisponible au Maroc) sont en place. Le prestataire
  « mock » actuel est un test : aucun argent réel.
- **Nouveaux écrans** : `/admin/paiements` (intentions, soldes, reçus
  imprimables), `/admin/marketing` (leads par canal/campagne, conversion).
  Codes promo : Marketing → « Codes promo ». Services additionnels :
  Paiements → « Services additionnels » (les services actifs apparaissent
  dans le formulaire public ; catalogue vide au départ, prix à définir par
  la direction — rien n'est inventé). Le formulaire public accepte aussi
  un code promo et un consentement marketing explicite (séparé).
- **Langue du client** : la langue de réservation (FR/AR/EN/ES) est
  enregistrée et tous les messages client (accusé, confirmation, refus,
  expiration, avant-arrivée, après-séjour) partent dans cette langue.
  Les alertes admin restent en français.
- **Réservations** : statuts « En attente de paiement » et « No-show »,
  proposition d'appartement alternatif depuis la fiche réservation,
  frais d'annulation/no-show calculés uniquement selon les règles
  configurées dans les paramètres (0 tant que rien n'est configuré).
- **Synchronisation** : jobs avec réessais automatiques, alertes à
  acquitter, checklist de correspondance des appartements. Sync planifiée
  possible via `POST /api/cron/sync` + secret `CRON_SECRET` (voir
  DEPLOYMENT.md) ; déclenchement manuel toujours disponible.
