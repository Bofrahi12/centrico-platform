// Seed: verified facts only. All 17 units are PROVISIONAL (verified=0),
// all 17 prices confirmed by owner/team 2026-12-16.
// ensureSeeded() is idempotent and runs on server boot (instrumentation.ts)
// so a fresh/ephemeral staging database comes up populated. It never creates
// an admin user — first admin is created via /admin/setup (first run only)
// or scripts/seed.ts with ADMIN_EMAIL/ADMIN_PASSWORD env vars.
import { randomBytes } from 'node:crypto';
import { setSetting, tx, type Db } from './db';
import { ensurePhase2Schema } from './notify';
import { PHOTO_ROOMS, ROOM_LABELS } from './editorial';
import { FIXED_DIGITS, WHATSAPP_DISPLAY, WHATSAPP_E164 } from './contact';

// ---------------------------------------------------------------------------
// Listings audit 2026-12-11 (docs/LISTINGS-AUDIT-2026-12-11.md, read-only
// audit of Centrico's public Booking.com/Airbnb listings). Corrections:
//   Idrissia (property centrico-1) = units 1, 2, 3, 4 ONLY
//   Bendiban (property centrico-2) = units 5, 6, 7, 8, 9, 10, 11, 12, 13,
//   14, 15, 16, 17 (13 units; building of 6/7/8/10/11 is PROVISIONAL —
//   «bâtiment à confirmer», see their audit notes; 13 = Bendiban
//   confirmed on its Airbnb page 2026-12-13)
// (previous DB assignment was wrong for 2/5/12/15/17), plus capacity /
// bedrooms / beds / surface and public rating snapshots per unit.
// Everything stays verified=0 / «à vérifier»: source is public listings,
// management confirmation is still required. applyAuditFixes() is idempotent
// and only touches unverified rows, so admin-verified data is never clobbered
// and existing bookings/admin accounts are untouched.
// ---------------------------------------------------------------------------
export interface AuditUnit {
  slug: string; propertySlug: 'centrico-1' | 'centrico-2';
  capacity: number; bedrooms: number; beds: number; bathrooms: number; sizeM2: number | null;
  bookingRating: number | null; bookingReviews: number | null;
  airbnbRating: number | null; airbnbReviews: number | null;
  airbnbListingId: string | null; bookingRef: string | null;
  /** Booking extranet hotel_id (management file 2026-12-13; null = NONE
   *  on Booking for C7/C12). Mapping only — never an iCal URL. */
  bookingHotelId: string | null;
  /** Date the public rating snapshot was checked (per unit). */
  ratingsCheckedAt: string;
  floor: number | null; terrace: boolean;
  note: string;
}
const SRC = 'Audit annonces publiques 2026-12-11 — à confirmer par l’administration.';
const SRC13 = 'Annonce Airbnb publique relevée le 2026-12-13, IDs Airbnb/Booking fournis par l’administration le 2026-12-13 — à confirmer par l’administration.';
// Rating-date split (verification audit 2026-12-13): Airbnb scores/counts
// for the 16 accessible listings were re-checked live 2026-12-13 and
// matched; Booking.com was not re-checked that day. Units with a Booking
// rating keep ratingsCheckedAt=2026-12-11 (the Booking date) and the UI
// dates Airbnb separately via lib/disclosures; Airbnb-only units
// (6,7,8,9,10,11,12,13,14) store 2026-12-13.
const PROV_BENDIBAN = 'Bâtiment à confirmer — affectation provisoire Bendiban.';
export const AUDIT_UNITS: AuditUnit[] = [
  { slug: 'centrico-1', propertySlug: 'centrico-1', capacity: 5, bedrooms: 2, beds: 4, bathrooms: 1, sizeM2: 70,
    bookingRating: 9.1, bookingReviews: 43, airbnbRating: 4.97, airbnbReviews: 98,
    airbnbListingId: '1030220269655303619', bookingRef: null, bookingHotelId: '11110013', ratingsCheckedAt: '2026-12-11', note: `Idrissia, 2e étage. ${SRC}`, floor: 2, terrace: false, },
  { slug: 'centrico-2', propertySlug: 'centrico-1', capacity: 5, bedrooms: 2, beds: 4, bathrooms: 1, sizeM2: 70,
    bookingRating: null, bookingReviews: null, airbnbRating: 4.9, airbnbReviews: 123,
    airbnbListingId: '1047717781784594152', bookingRef: null, bookingHotelId: '11236947', ratingsCheckedAt: '2026-12-11',
    floor: 3, terrace: false,
    note: `Idrissia, 3e étage (était classé Bendiban). Identité double sur Booking (page individuelle Idrissia + page groupée Bendiban) ; ID Airbnb 1047717781784594152 fourni par l’administration le 2026-12-13 (Airbnb 4,9/123 relevée 2026-12-15 et 2026-12-16). ${SRC}` },
  { slug: 'centrico-3', propertySlug: 'centrico-1', capacity: 5, bedrooms: 2, beds: 4, bathrooms: 1, sizeM2: 70,
    bookingRating: 8.8, bookingReviews: 68, airbnbRating: 4.94, airbnbReviews: 109,
    airbnbListingId: '821472724532405067', bookingRef: null, bookingHotelId: '9592037', ratingsCheckedAt: '2026-12-11',
    floor: 4, terrace: false,
    note: `Idrissia, 4e étage (escaliers, pas d’ascenseur signalé). Note Booking en baisse (9,3 → 8,8). ${SRC}` },
  { slug: 'centrico-4', propertySlug: 'centrico-1', capacity: 5, bedrooms: 2, beds: 4, bathrooms: 1, sizeM2: 70,
    bookingRating: 9.5, bookingReviews: 44, airbnbRating: 4.93, airbnbReviews: 106,
    airbnbListingId: '871619374408040223', bookingRef: null, bookingHotelId: '9918367', ratingsCheckedAt: '2026-12-11',
    floor: 5, terrace: true,
    note: `Idrissia, 5e étage, terrasse. ${SRC}` },
  { slug: 'centrico-5', propertySlug: 'centrico-2', capacity: 3, bedrooms: 1, beds: 2, bathrooms: 1, sizeM2: 50,
    bookingRating: 9.2, bookingReviews: 24, airbnbRating: 4.94, airbnbReviews: 16,
    airbnbListingId: '1303694838290505055', bookingRef: null, bookingHotelId: '13201492', ratingsCheckedAt: '2026-12-11',
    floor: 2, terrace: false,
    note: `Bendiban, 2e étage (était classé Idrissia). ${SRC}` },
  { slug: 'centrico-6', propertySlug: 'centrico-2', capacity: 5, bedrooms: 2, beds: 4, bathrooms: 1, sizeM2: 70,
    bookingRating: null, bookingReviews: null, airbnbRating: 4.96, airbnbReviews: 46,
    airbnbListingId: '1261691898657848181', bookingRef: null, bookingHotelId: '12903070', ratingsCheckedAt: '2026-12-13',
    floor: 2, terrace: false,
    note: `${PROV_BENDIBAN} 2e étage sans ascenseur (Airbnb) ; balcon mentionné sur un miroir Airbnb seulement — à confirmer. 2 chambres / 4 lits / 70 m² (Booking, relayé 2026-12-15, URL en attente). Prix non publié («selon les dates»). ${SRC13}` },
  { slug: 'centrico-7', propertySlug: 'centrico-2', capacity: 3, bedrooms: 1, beds: 2, bathrooms: 1, sizeM2: null,
    bookingRating: null, bookingReviews: null, airbnbRating: 5.0, airbnbReviews: 4,
    airbnbListingId: '1581268771725546611', bookingRef: null, bookingHotelId: null, ratingsCheckedAt: '2026-12-13',
    floor: 2, terrace: false,
    note: `${PROV_BENDIBAN} Ancien titre Airbnb «Centrico 7 Tanger Bendiban» (preuve historique) ; page actuelle sans adresse. 2e étage sans ascenseur (ancien instantané : 3e — à confirmer). Aucun hotel_id Booking (NONE, fichier administration). Prix non publié («selon les dates»). ${SRC13}` },
  { slug: 'centrico-8', propertySlug: 'centrico-2', capacity: 3, bedrooms: 1, beds: 2, bathrooms: 1, sizeM2: 45,
    bookingRating: null, bookingReviews: null, airbnbRating: 4.8, airbnbReviews: 5,
    airbnbListingId: '1581251805480374149', bookingRef: null, bookingHotelId: '15494163', ratingsCheckedAt: '2026-12-13',
    floor: 2, terrace: false,
    note: `${PROV_BENDIBAN} 2e étage sans ascenseur (Airbnb) ; patio/balcon listé sur Airbnb — à confirmer. 1 chambre / 2 lits / 45 m² (Booking, relayé 2026-12-15, URL en attente). Prix non publié («selon les dates»). ${SRC13}` },
  { slug: 'centrico-9', propertySlug: 'centrico-2', capacity: 3, bedrooms: 1, beds: 2, bathrooms: 1, sizeM2: null,
    bookingRating: null, bookingReviews: null, airbnbRating: 4.8, airbnbReviews: 15,
    airbnbListingId: '1589380787070976491', bookingRef: null, bookingHotelId: '17251971', ratingsCheckedAt: '2026-12-13',
    floor: 2, terrace: false,
    note: `Bendiban, 2e étage. Sur Booking, l’ancien slug centrico-9 affiche aujourd’hui le n°14 (renumérotation) — correspondance à confirmer avant tout iCal. ${SRC}` },
  { slug: 'centrico-10', propertySlug: 'centrico-2', capacity: 5, bedrooms: 2, beds: 4, bathrooms: 1, sizeM2: null,
    bookingRating: null, bookingReviews: null, airbnbRating: 4.92, airbnbReviews: 12,
    airbnbListingId: '1589363304488283977', bookingRef: null, bookingHotelId: '15650107', ratingsCheckedAt: '2026-12-13',
    floor: 2, terrace: false,
    note: `${PROV_BENDIBAN} 2e étage sans ascenseur (Airbnb) ; patio/balcon listé sur Airbnb — à confirmer. Prix non publié («selon les dates»). ${SRC13}` },
  { slug: 'centrico-11', propertySlug: 'centrico-2', capacity: 3, bedrooms: 1, beds: 1, bathrooms: 1, sizeM2: null,
    bookingRating: null, bookingReviews: null, airbnbRating: 4.8, airbnbReviews: 5,
    airbnbListingId: '1589385052289211556', bookingRef: null, bookingHotelId: '15650866', ratingsCheckedAt: '2026-12-13',
    floor: 2, terrace: false,
    note: `${PROV_BENDIBAN} Extraits externes «Florencia» seulement ; page Airbnb sans adresse. 2e étage sans ascenseur (Airbnb) ; patio/balcon listé — à confirmer. Prix non publié («selon les dates»). ${SRC13}` },
  { slug: 'centrico-12', propertySlug: 'centrico-2', capacity: 3, bedrooms: 1, beds: 2, bathrooms: 1, sizeM2: null,
    bookingRating: null, bookingReviews: null, airbnbRating: 4.94, airbnbReviews: 51,
    airbnbListingId: '1274098224862567787', bookingRef: null, bookingHotelId: null, ratingsCheckedAt: '2026-12-13',
    floor: 2, terrace: false,
    note: `Bendiban (était classé Idrissia). 1 chambre, lit double + lit d’enfant (Airbnb, relayé par l’utilisateur 2026-12-15, URL en attente) — conflit résolu. Slug Booking centrico-12 affiche aujourd’hui le n°17. ${SRC}` },
  { slug: 'centrico-13', propertySlug: 'centrico-2', capacity: 5, bedrooms: 2, beds: 4, bathrooms: 1, sizeM2: 75,
    bookingRating: null, bookingReviews: null, airbnbRating: 4.87, airbnbReviews: 38,
    airbnbListingId: '1260911509077691156', bookingRef: null, bookingHotelId: '12898028', ratingsCheckedAt: '2026-12-13',
    floor: 2, terrace: false,
    note: `Bendiban confirmé sur la page Airbnb («In Bendiban… Florencia Street») ; reste verified=0. 2e étage sans ascenseur ; balcon privé listé sur Airbnb — à confirmer. 2 chambres / 4 lits / environ 75 m² (Booking, relayé 2026-12-15, URL en attente). Prix non publié («selon les dates»). ${SRC13}` },
  { slug: 'centrico-14', propertySlug: 'centrico-2', capacity: 3, bedrooms: 1, beds: 2, bathrooms: 1, sizeM2: null,
    bookingRating: null, bookingReviews: null, airbnbRating: 4.93, airbnbReviews: 30,
    airbnbListingId: '1285649449462996365', bookingRef: 'BG.501238', bookingHotelId: '13071981', ratingsCheckedAt: '2026-12-13',
    floor: 2, terrace: false,
    note: `Bendiban. Lits : 2 (Airbnb) / 3 (Booking) — valeur prudente 2, à confirmer. Politique confirmée 2026-12-16 : animaux strictement interdits. Réf. partenaire observée BG.501238 (non vérifiée). ${SRC}` },
  { slug: 'centrico-15', propertySlug: 'centrico-2', capacity: 3, bedrooms: 1, beds: 3, bathrooms: 1, sizeM2: 40,
    bookingRating: 9.7, bookingReviews: null, airbnbRating: 4.82, airbnbReviews: 22,
    airbnbListingId: '1306692174033122560', bookingRef: 'BG.537289', bookingHotelId: '13224464', ratingsCheckedAt: '2026-12-11',
    floor: 2, terrace: false,
    note: `Bendiban, 2e étage (était classé Idrissia). 1 chambre / 40 m² confirmés (Booking, relayé 2026-12-15, URL en attente) ; lits toujours à confirmer. Départ affiché 00:00 sur Booking (erreur à corriger par l’administration). Réf. partenaire observée BG.537289 (non vérifiée). ${SRC}` },
  { slug: 'centrico-16', propertySlug: 'centrico-2', capacity: 3, bedrooms: 1, beds: 2, bathrooms: 1, sizeM2: 50,
    bookingRating: null, bookingReviews: null, airbnbRating: 4.94, airbnbReviews: 17,
    airbnbListingId: '1315921820051083140', bookingRef: null, bookingHotelId: '13294618', ratingsCheckedAt: '2026-12-11',
    floor: 2, terrace: false,
    note: `Bendiban, 2e étage. 1 chambre / 2 lits / 50 m² (Booking, relayé 2026-12-15, URL en attente). Note Booking vue via partenaire (donnée la plus ancienne de l’audit). ${SRC}` },
  { slug: 'centrico-17', propertySlug: 'centrico-2', capacity: 5, bedrooms: 2, beds: 4, bathrooms: 1, sizeM2: 65,
    bookingRating: 9.8, bookingReviews: 4, airbnbRating: 4.8, airbnbReviews: 25,
    airbnbListingId: '1313221951507494549', bookingRef: null, bookingHotelId: '13272016', ratingsCheckedAt: '2026-12-11',
    floor: 2, terrace: false,
    note: `Bendiban, 2e étage (était classé Idrissia). ${SRC}` },
];

// Real per-unit photos (user order 2026-12-11): downloaded from Centrico's
// OWN public listings — Airbnb listing pages (8 photos each, JSON-LD order,
// cover first; C15/C16 cover reordered to the living-room shot) and, for
// Centrico 2 (no confirmed Airbnb listing), its Booking-partner page on
// gites.fr (12 of 26 photos; one shows the «CENTRICO 2» door). Contact
// sheets visually verified: consistent interiors per unit (one shared
// building-exterior duplicate later deduped — see UNIT_PHOTO_FILES). Files: public/media/units/<slug>-<n>.jpg (optimized JPEG).
// Photo numbers wired per unit (cover = first). The Idrissia building-
// exterior shot was byte-identical in three galleries (centrico-1-3 =
// centrico-3-3 = centrico-4-7, same MD5 — MASTER V2 audit D10): kept only
// in centrico-1's gallery, removed from centrico-3 (was #3) and centrico-4
// (was #7), and those two duplicate files deleted from public/media/units.
// Counts: C1=8, C2=12, C3=7, C4=7, others=8 → 90 wired photos (was 92).
// 2026-12-13: +6 units (6,7,8,10,11,13) × 8 own-listing Airbnb photos
// (MD5 dedup vs existing = 0 duplicates; cover order per contact sheet)
// → 138 wired photos total.
// 2026-12-13 (Booking galleries via partner mirrors, identity verified by
// ex-name/address/rating + perceptual match with existing own photos):
// +9 missing-room photos → 147 wired. Bathroom C5/C6/C8/C11/C13, kitchen
// C6, entrance (own numbered door) C3/C4/C11. Entrance still missing
// C5/C7/C8/C10/C12/C14 (no own-door/exterior photo in accessible
// galleries; C7/C12 have no Booking listing). Shared building-lobby /
// exterior shots deliberately NOT duplicated across units.
export const UNIT_PHOTO_FILES: Record<string, number[]> = {
  'centrico-1': [1, 2, 3, 4, 5, 6, 7, 8],
  'centrico-2': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  'centrico-3': [1, 2, 4, 5, 6, 7, 8, 9],
  'centrico-4': [1, 2, 3, 4, 5, 6, 8, 9],
  'centrico-5': [1, 2, 3, 4, 5, 6, 7, 8, 9],
  'centrico-6': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  'centrico-7': [1, 2, 3, 4, 5, 6, 7, 8],
  'centrico-8': [2, 4, 7, 5, 8, 3, 6, 1, 9],
  'centrico-9': [1, 2, 3, 4, 5, 6, 7, 8],
  'centrico-10': [3, 5, 4, 7, 1, 6, 8, 2],
  'centrico-11': [1, 6, 2, 3, 7, 4, 8, 5, 9, 10],
  'centrico-12': [1, 2, 3, 4, 5, 6, 7, 8],
  'centrico-13': [1, 2, 6, 8, 5, 4, 3, 7, 9],
  'centrico-14': [1, 2, 3, 4, 5, 6, 7, 8],
  'centrico-15': [1, 2, 3, 4, 5, 6, 7, 8],
  'centrico-16': [1, 2, 3, 4, 5, 6, 7, 8],
  'centrico-17': [1, 2, 3, 4, 5, 6, 7, 8],
};
export const UNIT_PHOTO_COUNTS: Record<string, number> = Object.fromEntries(
  Object.entries(UNIT_PHOTO_FILES).map(([slug, files]) => [slug, files.length]));

/** Point unit_photos at the real listing photos. Idempotent; never clobbers
 *  admin-uploaded photos (data_base64) or an already-applied set. */
export async function applyUnitPhotos(db: Db): Promise<void> {
  for (const [slug, files] of Object.entries(UNIT_PHOTO_FILES)) {
    const unit = await db.prepare('SELECT id, name FROM accommodation_units WHERE slug = ?')
      .get(slug) as { id: number; name: string } | undefined;
    if (!unit) continue;
    const existing = await db.prepare(
      'SELECT url, alt, data_base64 FROM unit_photos WHERE unit_id = ? ORDER BY sort_order, id')
      .all(unit.id) as any[];
    if (existing.some((p) => p.data_base64)) continue; // admin uploads win
    const wanted = files.map((n) => `/media/units/${slug}-${n}.jpg`);
    const altFor = (n: number) => {
      const room = PHOTO_ROOMS[slug]?.[n];
      const short = unit.name.replace(' (à vérifier)', '').split(' — ')[0];
      return room ? `${ROOM_LABELS[room].fr} — ${short}, photo réelle` : `${short} — photo réelle`;
    };
    if (existing.length === wanted.length && existing.every((p, i) => p.url === wanted[i])) {
      // Quality gate 2026-12-15: refresh generic seed alt text to
      // room-specific alt (documented classification only).
      for (let i = 0; i < wanted.length; i++) {
        const want = altFor(files[i]);
        if ((existing[i] as any).alt !== want)
          await db.prepare('UPDATE unit_photos SET alt = ? WHERE unit_id = ? AND url = ?')
            .run(want, unit.id, wanted[i]);
      }
      continue;
    }
    await db.prepare('DELETE FROM unit_photos WHERE unit_id = ?').run(unit.id);
    const ins = db.prepare('INSERT INTO unit_photos(unit_id,url,alt,sort_order) VALUES(?,?,?,?)');
    for (let i = 0; i < wanted.length; i++)
      await ins.run(unit.id, wanted[i], altFor(files[i]), i);
  }
}

/** Apply audit corrections to unverified unit rows. Idempotent. */
export async function applyAuditFixes(db: Db): Promise<void> {
  const props = await db.prepare('SELECT id, slug FROM properties').all() as any[];
  const propId = new Map(props.map((p) => [p.slug, p.id]));
  if (!propId.has('centrico-1') || !propId.has('centrico-2')) return;
  for (const u of AUDIT_UNITS) {
    await db.prepare(`UPDATE accommodation_units SET
        property_id = ?, capacity = ?, bedrooms = ?, beds = ?,
        bathrooms = COALESCE(bathrooms, ?),
        size_m2 = COALESCE(?, size_m2),
        booking_rating = ?, booking_reviews = ?,
        airbnb_rating = ?, airbnb_reviews = ?,
        airbnb_listing_id = ?, booking_ref = ?, booking_hotel_id = ?,
        ratings_checked_at = ?, audit_note = ?,
        floor = ?, has_terrace = ?,
        updated_at = datetime('now')
      WHERE slug = ? AND verified = 0`)
      .run(propId.get(u.propertySlug), u.capacity, u.bedrooms, u.beds, u.bathrooms, u.sizeM2,
        u.bookingRating, u.bookingReviews, u.airbnbRating, u.airbnbReviews,
        u.airbnbListingId, u.bookingRef, u.bookingHotelId, u.ratingsCheckedAt,
        u.note, u.floor, u.terrace ? 1 : 0, u.slug);
  }
  // 2026-12-13: units 6,7,8,10,11,13 added (17 total). Building of
  // 6/7/8/10/11 stays PROVISIONAL Bendiban — surfaced for management
  // until the physical-unit map confirms it. Upsert (not INSERT OR
  // IGNORE) so the live DB note actually updates.
  await db.prepare(`INSERT INTO settings(key,value) VALUES('detected_units_pending',?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value`)
    .run('17 unités en inventaire (Idrissia 4 : 1,2,3,4 — Bendiban 13 : 5,6,7,8,9,10,11,12,13,14,15,16,17). Bâtiment à confirmer pour 6,7,8,10,11 (affectation provisoire Bendiban) ; 13 = Bendiban confirmé sur Airbnb. Prix des 6 nouvelles non publiés («selon les dates») ; surfaces inconnues. Booking hotel_id absent pour 7 et 12 (NONE) ; hotel_id 12990362 non attribué dans le fichier administration.');
}

/** Units added 2026-12-13 (6,7,8,10,11,13): insert-missing on every
 *  boot so the LIVE database (already seeded with 11) gains them —
 *  fresh-DB tuples alone would not. Idempotent: INSERT OR IGNORE on
 *  the UNIQUE slug (→ ON CONFLICT DO NOTHING on Postgres); existing
 *  rows, bookings, admin edits and export tokens are never touched.
 *  Specs/ratings/IDs/photos are then filled by applyAuditFixes() +
 *  applyUnitPhotos() in the same boot. All verified=0, price NULL
 *  («selon les dates»). */
export const NEW_UNIT_SLUGS_20261213 = [
  'centrico-6', 'centrico-7', 'centrico-8',
  'centrico-10', 'centrico-11', 'centrico-13',
] as const;
export async function applyNewUnits(db: Db): Promise<void> {
  const props = await db.prepare('SELECT id, slug FROM properties').all() as any[];
  const propId = new Map(props.map((p) => [p.slug, p.id]));
  if (!propId.has('centrico-1') || !propId.has('centrico-2')) return;
  for (const slug of NEW_UNIT_SLUGS_20261213) {
    const u = AUDIT_UNITS.find((a) => a.slug === slug);
    if (!u) continue;
    const n = slug.replace('centrico-', '');
    await db.prepare(`INSERT OR IGNORE INTO accommodation_units
      (property_id,slug,name,description,capacity,bedrooms,beds,bathrooms,size_m2,base_price_mad,
       price_verified,min_stay,verified,ical_export_token)
      VALUES(?,?,?,?,?,?,?,?,?,NULL,0,1,0,?)`)
      .run(propId.get(u.propertySlug), slug, `Centrico ${n} (à vérifier)`,
        'Appartement de luxe à Tanger — photos réelles. Informations à confirmer par l\'administration.',
        u.capacity, u.bedrooms, u.beds, u.bathrooms, u.sizeM2,
        randomBytes(16).toString('hex'));
  }
}

/** Apartment audit 2026-12-12 truth fixes, idempotent, runs every boot:
 *  «Sécurité 24h/24» is unattested and romantic surprises are an
 *  on-request service (not a building facility) — strip both from the
 *  stored property facilities so the live DB stops claiming them.
 *  Bookings, guests and admin accounts are never touched. */
export async function applyTruthFixes(db: Db): Promise<void> {
  // Undocumented proximity/centre claims in the seeded marketing
  // descriptions («quelques minutes de la plage et de la médina»):
  // replace ONLY the exact seeded strings — admin edits are untouched.
  const DESCRIPTION_FIXES: Record<string, string> = {
    'Appart-hôtel de luxe au cœur de Tanger, quartier Idrissia. Appartements spacieux et lumineux, décorés avec soin, à quelques minutes de la plage et de la médina.': 'Appart-hôtel à Idrissia, Tanger : quatre appartements meublés de deux chambres, jusqu’à cinq voyageurs chacun. Réservation directe, confirmation par l’administration, paiement à l’arrivée.',
    'Appart-hôtel à Bendiban, Tanger : treize appartements meublés, surtout d’une chambre pour trois voyageurs, et des appartements de tailles variées. Réservation directe, confirmation par l’administration, paiement à l’arrivée.': 'Appart-hôtel à Bendiban, Tanger : appartements meublés, surtout d’une chambre pour trois voyageurs, dont trois deux-chambres familiaux pour cinq voyageurs (Centrico 6, Centrico 13 et Centrico 17). Avec les quatre deux-chambres d’Idrissia (Centrico 1 à 4), CENTRICO compte sept deux-chambres familiaux. Réservation directe, confirmation par l’administration, paiement à l’arrivée.',
    'Résidence moderne dans le quartier Bendiban, appartements confort et luxe au centre de Tanger.': 'Appart-hôtel à Bendiban, Tanger : appartements meublés, surtout d’une chambre pour trois voyageurs, dont trois deux-chambres familiaux pour cinq voyageurs (Centrico 6, Centrico 13 et Centrico 17). Avec les quatre deux-chambres d’Idrissia (Centrico 1 à 4), CENTRICO compte sept deux-chambres familiaux. Réservation directe, confirmation par l’administration, paiement à l’arrivée.',
    // 2026-12-13 (11 → 17 units): live DB carries the «sept» string.
    'Appart-hôtel à Bendiban, Tanger : sept appartements meublés, surtout d’une chambre pour trois voyageurs, plus un grand deux-chambres familial. Réservation directe, confirmation par l’administration, paiement à l’arrivée.': 'Appart-hôtel à Bendiban, Tanger : appartements meublés, surtout d’une chambre pour trois voyageurs, dont trois deux-chambres familiaux pour cinq voyageurs (Centrico 6, Centrico 13 et Centrico 17). Avec les quatre deux-chambres d’Idrissia (Centrico 1 à 4), CENTRICO compte sept deux-chambres familiaux. Réservation directe, confirmation par l’administration, paiement à l’arrivée.',
    'Appart-hôtel à Bendiban, Tanger : treize appartements meublés, surtout d’une chambre pour trois voyageurs, plus quatre grands deux-chambres familiaux (affectation de certaines unités à confirmer). Réservation directe, confirmation par l’administration, paiement à l’arrivée.': 'Appart-hôtel à Bendiban, Tanger : appartements meublés, surtout d’une chambre pour trois voyageurs, dont trois deux-chambres familiaux pour cinq voyageurs (Centrico 6, Centrico 13 et Centrico 17). Avec les quatre deux-chambres d’Idrissia (Centrico 1 à 4), CENTRICO compte sept deux-chambres familiaux. Réservation directe, confirmation par l’administration, paiement à l’arrivée.',
    // Phase 21: exact Bendiban count unproven (C10/C11 building) — neutralise stored description.
    'Appart-hôtel à Bendiban, Tanger : treize appartements meublés, surtout d’une chambre pour trois voyageurs, dont trois deux-chambres familiaux pour cinq voyageurs (Centrico 6, Centrico 13 et Centrico 17). Avec les quatre deux-chambres d’Idrissia (Centrico 1 à 4), CENTRICO compte sept deux-chambres familiaux. Réservation directe, confirmation par l’administration, paiement à l’arrivée.': 'Appart-hôtel à Bendiban, Tanger : appartements meublés, surtout d’une chambre pour trois voyageurs, dont trois deux-chambres familiaux pour cinq voyageurs (Centrico 6, Centrico 13 et Centrico 17). Avec les quatre deux-chambres d’Idrissia (Centrico 1 à 4), CENTRICO compte sept deux-chambres familiaux. Réservation directe, confirmation par l’administration, paiement à l’arrivée.',
  };
  const props = await db.prepare('SELECT id, facilities, description FROM properties').all() as any[];
  for (const prop of props) {
    const fixedDescription = DESCRIPTION_FIXES[prop.description];
    if (fixedDescription) {
      await db.prepare('UPDATE properties SET description = ? WHERE id = ?')
        .run(fixedDescription, prop.id);
    }
    let list: unknown;
    try { list = JSON.parse(prop.facilities); } catch { continue; }
    if (!Array.isArray(list)) continue;
    const cleaned = list.filter((f) =>
      typeof f === 'string' && !/sécurité|securite|surprise/i.test(f));
    if (cleaned.length !== list.length) {
      await db.prepare('UPDATE properties SET facilities = ? WHERE id = ?')
        .run(JSON.stringify(cleaned), prop.id);
    }
  }
}



/** Indicative nightly prices (MAD), corrected 2026-12-14 on user order
 *  to Booking.com observed nightly rates for January 2027 (standard
 *  rate, rounded): C1 620 (Genius 513), C2 735, C3 735 (Genius 661),
 *  C4 735, C5 702, C8 661, C9 744, C11 744, C13 744, C14 744,
 *  C15 669, C16 669, C17 599. FINAL OWNER POLICY 2026-12-14:
 *  Booking.com is the authoritative price source for all 17 units;
 *  Airbnb prices must never replace Booking.com prices.
 *  OWNER ADDENDUM 2026-12-15 (staging first, no prod deploy): C10 =
 *  700 MAD/night management-approved rate. It supersedes the former
 *  1436, which was an Airbnb 16–18 Jul-2027 peak observation (the only
 *  available period then) — never a Booking.com or base rate; later
 *  Booking.com evidence showed C10 from 893 (Sep, summer higher).
 *  Booking.com stays authoritative generally; the management rate is
 *  the explicit approved exception for C10. C6 873 verified 2026-12-16
 *  via exact Airbnb listing (1-3 May 2027);
 *  C7/C12 658 verified 2026-12-16 via exact Airbnb listings
 *  (657.50 MAD/night x2 = 1,315 MAD, 12-14 Jan 2027) (see PRICE_SOURCE_STATUS and
 *  docs/PRICING-RECONCILIATION-C6-C7-C10-C12-2026-12-15.md). Values
 *  All 17 published prices confirmed by owner/team 2026-12-16. */
export const BOOKING_PRICE_SNAPSHOT: Record<string, number | null> = {
  'centrico-1': 620, 'centrico-2': 735, 'centrico-3': 735,
  'centrico-4': 735, 'centrico-5': 702, 'centrico-6': 873,
  'centrico-7': 658, 'centrico-8': 661, 'centrico-9': 744,
  'centrico-10': 700, 'centrico-11': 744, 'centrico-12': 658,
  'centrico-13': 744, 'centrico-14': 744, 'centrico-15': 669,
  'centrico-16': 669, 'centrico-17': 599,
};

/** Final owner price policy 2026-12-14: Booking.com authoritative,
 *  plus owner addendum 2026-12-15 (C10 management rate, staging
 *  first). Per-unit source date + verification status; Airbnb is
 *  never a replacement source. C6: Booking.com from 714 (May) was
 *  observed later, but the displayed 669 is NOT yet reconciled to it
 *  (no price change without owner approval). C7/C12: no Booking.com
 *  listing. C10: Booking.com from 893 (Sep) observed later, but the
 *  explicit management-approved 700 governs. */
export type PriceSourceStatus =
  | 'verified-booking'
  | 'verified-airbnb'
  | 'management-approved'
  | 'unverified-booking-observed-not-applied'
  | 'unverified-no-booking-price';
export const PRICE_SOURCE_STATUS: Record<string, { source: string; observed: string; status: PriceSourceStatus }> =
  Object.fromEntries(Object.keys(BOOKING_PRICE_SNAPSHOT).map((slug) => [slug,
    slug === 'centrico-10'
      ? { source: 'Management-approved rate 700 MAD/night (owner addendum 2026-12-15, staging first); Booking.com from 893 (Sep) observed, former Airbnb Jul-2027 1436 superseded', observed: '2026-12-15', status: 'management-approved' as const }
      : slug === 'centrico-6'
        ? { source: 'Owner/team final flat price 873 MAD/night', observed: '2026-12-16', status: 'management-approved' as const }
        : ['centrico-7', 'centrico-12'].includes(slug)
          ? { source: 'Owner/team final flat price 658 MAD/night', observed: '2026-12-16', status: 'management-approved' as const }
          : { source: 'Booking.com Jan-2027 nightly (standard, rounded)', observed: '2026-12-14', status: 'verified-booking' as const }]));

/** Management-confirmed facts relayed by the user 2026-12-13:
 *  cancellation conditions confirmed by administration at booking
 *  (2026-12-16: no deadline/fee is owner-approved for publication;
 *  payment at arrival, no online prepayment), parking free on the street (copy-only,
 *  lib/i18n), prices = Booking.com prices per final owner policy 2026-12-14 (snapshot in BOOKING_PRICE_SNAPSHOT; see docs/PRICE-POLICY-BOOKING-2026-12-14.md).
 *  Idempotent; only replaces placeholder/unset settings so admin edits
 *  are never clobbered. */
export async function applyManagementFacts(db: Db): Promise<void> {
  const policy = 'Les conditions d’annulation sont confirmées par l’administration lors de la réservation. Le paiement s’effectue à l’arrivée, sans prépaiement en ligne.';
  await db.prepare(`INSERT INTO settings(key,value) VALUES('cancellation_policy',?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
      WHERE settings.value LIKE 'À confirmer%'
         OR settings.value LIKE '%les conditions applicables sont précisées par l’administration%'
         OR settings.value LIKE '%Annulation gratuite jusqu%7 jours%'`).run(policy);
  await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('cancellation_free_days','7')").run();
  await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('cancellation_late_fee_mode','first_night')").run();
  // One-time 2026-12-14 Booking-price correction: apply to every unit
  // once (marker setting), then never clobber later admin edits.
  const corrected = await db.prepare(
    "SELECT value FROM settings WHERE key = 'price_correction_2026_12_14'").get() as { value: string } | undefined;
  if (!corrected) {
    for (const [slug, price] of Object.entries(BOOKING_PRICE_SNAPSHOT)) {
      if (price == null) continue;
      await db.prepare(`UPDATE accommodation_units
          SET base_price_mad = ?, price_verified = 0, updated_at = datetime('now')
          WHERE slug = ?`).run(price, slug);
    }
    await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('price_correction_2026_12_14','booking-jan2027')").run();
  }
  // One-time 2026-12-14 correction 2 (historical, superseded as policy
  // by final owner decision 2026-12-14: Booking.com authoritative;
  // C10 later superseded by the 2026-12-15 management rate below).
  const corrected2 = await db.prepare(
    "SELECT value FROM settings WHERE key = 'price_correction_2026_12_14_v2'").get() as { value: string } | undefined;
  if (!corrected2) {
    for (const slug of ['centrico-6', 'centrico-7', 'centrico-10', 'centrico-12']) {
      await db.prepare(`UPDATE accommodation_units
          SET base_price_mad = ?, price_verified = 0, updated_at = datetime('now')
          WHERE slug = ?`).run(BOOKING_PRICE_SNAPSHOT[slug], slug);
    }
    await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('price_correction_2026_12_14_v2','airbnb-c6-c7-c10-c12')").run();
  }
  // Final owner policy 2026-12-14: Booking.com authoritative. One-time
  // reconciliation to BOOKING_PRICE_SNAPSHOT (staging first; production
  // already carries these values, no prod deploy in this change).
  const corrected3 = await db.prepare(
    "SELECT value FROM settings WHERE key = 'price_policy_booking_2026_12_14'").get() as { value: string } | undefined;
  if (!corrected3) {
    for (const [slug, price] of Object.entries(BOOKING_PRICE_SNAPSHOT)) {
      if (price == null) continue;
      await db.prepare(`UPDATE accommodation_units
          SET base_price_mad = ?, price_verified = 0, updated_at = datetime('now')
          WHERE slug = ?`).run(price, slug);
    }
    await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('price_policy_booking_2026_12_14','booking-authoritative')").run();
  }
  // Owner addendum 2026-12-15: C10 management-approved 700 MAD/night,
  // STAGING FIRST — this marker applies on the next boot of whichever
  // environment receives this code, so production must only receive
  // it via an explicitly approved deploy (none in this change; prod
  // still shows the former Airbnb-Jul 1436 until then). One-time, so
  // later admin edits are never clobbered. No other unit is touched.
  // price_verified stays 0: the base rate is management-approved, but
  // display remains indicative until the seasonal grid is confirmed.
  const c10Management = await db.prepare(
    "SELECT value FROM settings WHERE key = 'price_c10_management_2026_12_15'").get() as { value: string } | undefined;
  if (!c10Management) {
    await db.prepare(`UPDATE accommodation_units
        SET base_price_mad = ?, price_verified = 0, updated_at = datetime('now')
        WHERE slug = 'centrico-10'`).run(BOOKING_PRICE_SNAPSHOT['centrico-10']);
    await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('price_c10_management_2026_12_15','management-700-staging-first')").run();
  }
  // 2026-12-16 exact Airbnb evidence (staging first): C6 873
  // (1-3 May 2027), C7/C12 658 (657.50x2=1315, 12-14 Jan 2027).
  const airbnbExact = await db.prepare(
    "SELECT value FROM settings WHERE key = 'price_airbnb_exact_2026_12_16'").get() as { value: string } | undefined;
  if (!airbnbExact) {
    for (const slug of ['centrico-6', 'centrico-7', 'centrico-12']) {
      await db.prepare(`UPDATE accommodation_units
          SET base_price_mad = ?, price_verified = 0, updated_at = datetime('now')
          WHERE slug = ?`).run(BOOKING_PRICE_SNAPSHOT[slug], slug);
    }
    await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('price_airbnb_exact_2026_12_16','c6-873-c7c12-658-staging-first')").run();
  }
  // Authorized production correction 2026-12-16: Jan-2027 Booking
  // standard base prices, C10 700, C6/C7/C12 NULL (Tarif à confirmer).
  // Seasonal/date logic lives in lib/pricing-seasonal.ts.
  const prodCorrection = await db.prepare(
    "SELECT value FROM settings WHERE key = 'price_production_correction_2026_12_16'").get() as { value: string } | undefined;
  if (!prodCorrection) {
    for (const [slug, price] of Object.entries(BOOKING_PRICE_SNAPSHOT)) {
      await db.prepare(`UPDATE accommodation_units
          SET base_price_mad = ?, price_verified = 0, updated_at = datetime('now')
          WHERE slug = ?`).run(price, slug);
    }
    await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('price_production_correction_2026_12_16','jan2027-booking-c10-700-c6c7c12-confirm')").run();
  }
  // Owner final 2026-12-16: staging flat 17 prices on production all dates.
  const flatFinal = await db.prepare(
    "SELECT value FROM settings WHERE key = 'price_flat_final_2026_12_16'").get() as { value: string } | undefined;
  if (!flatFinal) {
    for (const [slug, price] of Object.entries(BOOKING_PRICE_SNAPSHOT)) {
      await db.prepare(`UPDATE accommodation_units
          SET base_price_mad = ?, price_verified = 0, updated_at = datetime('now')
          WHERE slug = ?`).run(price, slug);
    }
    await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('price_flat_final_2026_12_16','staging-17-flat-all-dates')").run();
  }
  // Final correction v2 2026-12-16 staging->production.
  const finalCorrection = await db.prepare(
    "SELECT value FROM settings WHERE key = 'price_final_correction_2026_12_16_v2'").get() as { value: string } | undefined;
  if (!finalCorrection) {
    for (const [slug, price] of Object.entries(BOOKING_PRICE_SNAPSHOT)) {
      await db.prepare(`UPDATE accommodation_units
          SET base_price_mad = ?, price_verified = 0, updated_at = datetime('now')
          WHERE slug = ?`).run(price, slug);
    }
    await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('price_final_correction_2026_12_16_v2','jan-booking-c10-700-c6c7c12-confirm-c3-aug2688')").run();
  }
  // Owner/team final v3 2026-12-16: staging 17 flat prices all dates.
  const flatFinalV3 = await db.prepare(
    "SELECT value FROM settings WHERE key = 'price_flat_final_2026_12_16_v3'").get() as { value: string } | undefined;
  if (!flatFinalV3) {
    for (const [slug, price] of Object.entries(BOOKING_PRICE_SNAPSHOT)) {
      await db.prepare(`UPDATE accommodation_units
          SET base_price_mad = ?, price_verified = 0, updated_at = datetime('now')
          WHERE slug = ?`).run(price, slug);
    }
    await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('price_flat_final_2026_12_16_v3','owner-team-staging-17-flat-all-dates')").run();
  }
  // Owner/team confirmation 2026-12-16: all 17 published prices are
  // correct/approved; remove outdated unverified warnings in admin too.
  const pricesConfirmed = await db.prepare(
    "SELECT value FROM settings WHERE key = 'price_confirmed_17_2026_12_16'").get() as { value: string } | undefined;
  if (!pricesConfirmed) {
    for (const [slug, price] of Object.entries(BOOKING_PRICE_SNAPSHOT)) {
      await db.prepare(`UPDATE accommodation_units
          SET base_price_mad = ?, price_verified = 1, updated_at = datetime('now')
          WHERE slug = ?`).run(price, slug);
    }
    await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('price_confirmed_17_2026_12_16','owner-team-all-17-confirmed')").run();
  }
}


export async function ensureSeeded(): Promise<void> {
  await ensurePhase2Schema();
  const token = () => randomBytes(16).toString('hex');
  // One locked transaction: concurrent first-boots cannot double-seed
  // (advisory lock on Postgres, serialized IMMEDIATE tx on SQLite).
  await tx(async (db) => {
  // Idempotent Phase 2 defaults (also applied to pre-existing databases).
  await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('pending_hold_hours','24')").run();
  await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('smtp_port','587')").run();

  const existing = await db.prepare('SELECT COUNT(*) AS n FROM properties').get() as { n: number };
  if (existing.n === 0) {
    const p1 = await db.prepare(`INSERT INTO properties(slug,name,address,city,postal_code,description,facilities,photo,verified)
      VALUES(?,?,?,?,?,?,?,?,1)`).run(
      'centrico-1', 'CENTRICO 1', 'Av Tarik Ibn Ziad N°64, Idrissia', 'Tanger', '90000',
      'Appart-hôtel à Idrissia, Tanger : quatre appartements meublés de deux chambres, jusqu’à cinq voyageurs chacun. Réservation directe, confirmation par l’administration, paiement à l’arrivée.',
      JSON.stringify(['Wi-Fi haut débit', 'Cuisine équipée', 'Climatisation']),
      '/media/DSpymrjjEJn-s1.jpg');
    const p2 = await db.prepare(`INSERT INTO properties(slug,name,address,city,postal_code,description,facilities,photo,verified)
      VALUES(?,?,?,?,?,?,?,?,1)`).run(
      'centrico-2', 'CENTRICO 2', 'Rue Florencia Lt 74, Bendiban', 'Tanger', '90000',
      'Appart-hôtel à Bendiban, Tanger : appartements meublés, surtout d’une chambre pour trois voyageurs, dont trois deux-chambres familiaux pour cinq voyageurs (Centrico 6, Centrico 13 et Centrico 17). Avec les quatre deux-chambres d’Idrissia (Centrico 1 à 4), CENTRICO compte sept deux-chambres familiaux. Réservation directe, confirmation par l’administration, paiement à l’arrivée.',
      JSON.stringify(['Wi-Fi haut débit', 'Cuisine équipée', 'Climatisation', 'Terrasse (certains appartements)']),
      '/media/DTEXS4cjNRn-s1.jpg');
    const P1 = Number(p1.lastInsertRowid), P2 = Number(p2.lastInsertRowid);

    // [slug, name, property, capacity, bedrooms, beds, bathrooms, size, price|null, photo]
    // Assignment/specs corrected by the 2026-12-11 listings audit (public
    // Booking/Airbnb listings): Idrissia = 1,2,3,4 ; Bendiban = 5,9,12,14,
    // 15,16,17. 2026-12-13: +6,7,8,10,11,13 (Airbnb public specs; building
    // of 6/7/8/10/11 provisional Bendiban, 13 Bendiban confirmed) → 17.
    // Still PROVISIONAL (verified=0) until management confirms.
    // Only C1/C2/C4 carry indicative prices (685/629/679 MAD,
    // price_verified=0); the other 14 have NO price («selon les dates»).
    const units: any[] = [
      ['centrico-1', 'Centrico 1 — Confort & Luxe au Centre', P1, 5, 2, 4, 1, 70, 685, '/media/DSpymrjjEJn-s3.jpg'],
      ['centrico-2', 'Centrico 2 — Confort & Luxe au Centre', P1, 5, 2, 4, 1, 70, 629, '/media/DTEXS4cjNRn-s2.jpg'],
      ['centrico-3', 'Centrico 3 — Idrissia', P1, 5, 2, 4, 1, 70, null, '/media/DTV9fHaDhpH-s1.jpg'],
      ['centrico-4', 'Centrico 4 — Terrasse', P1, 5, 2, 4, 1, 70, 679, '/media/DTV9fHaDhpH-s2.jpg'],
      ['centrico-5', 'Centrico 5 (à vérifier)', P2, 3, 1, 2, 1, 50, null, '/media/DGWd4mpsM5U-s1.jpg'],
      ['centrico-6', 'Centrico 6 (à vérifier)', P2, 5, 2, 4, 1, 70, null, '/media/units/centrico-6-1.jpg'],
      ['centrico-7', 'Centrico 7 (à vérifier)', P2, 3, 1, 2, 1, null, null, '/media/units/centrico-7-1.jpg'],
      ['centrico-8', 'Centrico 8 (à vérifier)', P2, 3, 1, 2, 1, 45, null, '/media/units/centrico-8-1.jpg'],
      ['centrico-9', 'Centrico 9 (à vérifier)', P2, 3, 1, 2, 1, null, null, '/media/DTV9fHaDhpH-s3.jpg'],
      ['centrico-10', 'Centrico 10 (à vérifier)', P2, 5, 2, 4, 1, null, null, '/media/units/centrico-10-1.jpg'],
      ['centrico-11', 'Centrico 11 (à vérifier)', P2, 3, 1, 1, 1, null, null, '/media/units/centrico-11-1.jpg'],
      ['centrico-12', 'Centrico 12 (à vérifier)', P2, 3, 1, 2, 1, null, null, '/media/ig-p1-s3-living.jpg'],
      ['centrico-13', 'Centrico 13 (à vérifier)', P2, 5, 2, 4, 1, 75, null, '/media/units/centrico-13-1.jpg'],
      ['centrico-14', 'Centrico 14 (à vérifier)', P2, 3, 1, 2, 1, null, null, '/media/ig-p1-s1-kitchen.jpg'],
      ['centrico-15', 'Centrico 15 (à vérifier)', P2, 3, 1, 3, 1, 40, null, '/media/booking-507937677-dining.jpg'],
      ['centrico-16', 'Centrico 16 (à vérifier)', P2, 3, 1, 2, 1, 50, null, '/media/DSpymrjjEJn-s4.jpg'],
      ['centrico-17', 'Centrico 17 (à vérifier)', P2, 5, 2, 4, 1, 65, null, '/media/poster-bedroom.jpg'],
    ];
    const insUnit = db.prepare(`INSERT INTO accommodation_units
      (property_id,slug,name,description,capacity,bedrooms,beds,bathrooms,size_m2,base_price_mad,
       price_verified,min_stay,verified,ical_export_token)
      VALUES(?,?,?,?,?,?,?,?,?,?,0,1,0,?)`);
    const insPhoto = db.prepare('INSERT INTO unit_photos(unit_id,url,alt,sort_order) VALUES(?,?,?,0)');
    for (const [slug, name, prop, cap, br, beds, ba, size, price, photo] of units) {
      const r = await insUnit.run(prop, slug, name,
        'Appartement de luxe à Tanger — photos réelles. Informations à confirmer par l\'administration.',
        cap, br, beds, ba, size, price, token());
      await insPhoto.run(Number(r.lastInsertRowid), photo, name);
    }

    const amenities = ['Wi-Fi', 'Cuisine équipée', 'Climatisation', 'TV', 'Machine à laver', 'Terrasse', 'Vue ville'];
    const insAm = db.prepare('INSERT OR IGNORE INTO amenities(name) VALUES(?)');
    for (const a of amenities) await insAm.run(a);

    await db.prepare(`INSERT INTO external_channels(name,sync_method,status) VALUES
      ('booking_com','ical','not_configured'),('airbnb','ical','not_configured')`).run();

    // Legacy settings seeded from the canonical lib/contact.ts values;
    // no longer editable in admin (display/link single source).
    await setSetting('whatsapp_number', WHATSAPP_E164, db);
    await setSetting('phone_display', WHATSAPP_DISPLAY, db);
    await setSetting('phone_fixed', '0' + FIXED_DIGITS.slice(3), db);
    await setSetting('currency', 'MAD', db);
    await setSetting('timezone', 'Africa/Casablanca', db);
    await setSetting('checkin_window', '14:00–23:00', db);
    await setSetting('checkout_window', '08:00–12:00', db);
    await setSetting('cancellation_policy', 'Les conditions d’annulation sont confirmées par l’administration lors de la réservation. Le paiement s’effectue à l’arrivée, sans prépaiement en ligne.', db);
    await setSetting('cancellation_free_days', '7', db);
    await setSetting('cancellation_late_fee_mode', 'first_night', db);
    await setSetting('ga4_id', 'G-XXXXXXXXXX', db);
    await setSetting('google_ads_id', 'AW-XXXXXXXXXX', db);
    console.log('Seeded 2 properties, 17 provisional units (verified=0).');
  } else {
    console.log('Database already seeded, skipping.');
  }
  // Audit 2026-12-11 corrections: fresh DBs get ratings/IDs/notes, existing
  // DBs get assignment/specs fixed in place (unverified rows only).
  await applyNewUnits(db);
  await applyAuditFixes(db);
  await applyTruthFixes(db);
  await applyManagementFacts(db);
  await applyUnitPhotos(db);
  }, { lockKey: 727_274 });
}
