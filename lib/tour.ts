// Immersive tour data layer (2026-12-13, plan docs/IMMERSIVE-TOUR-PLAN-2026-12-13.md).
//
// Built ONLY from the documented photo classification (lib/editorial
// PHOTO_ROOMS via orderUnitPhotos). Rules:
// - A room with no real photo gets NO card — never substitute another
//   unit's photo (bathroom missing in 5/6/8/11/13, kitchen in 6).
// - Opener: the unit's own entrance photo when it exists; otherwise
//   its terrace/balcony, otherwise a second living photo — honest
//   «through the glass» crossfade, captioned with the real room label.
// - Admin-uploaded photos (unclassified, room=null) disable the tour
//   entirely; the existing Gallery remains the surface.
import { ROOM_LABELS, type OrderedPhoto, type RoomKey } from './editorial';
import type { Lang } from './i18n';

export interface TourRoom {
  room: RoomKey;
  label: string;
  url: string;
  alt: string;
}

export interface TourData {
  opener: TourRoom;
  /** Living-room photo the scroll settles into (distinct from opener when possible). */
  living: TourRoom;
  /** Room cards + fullscreen viewer stops, real photos only. */
  rooms: TourRoom[];
}

/** Card/viewer order: the walk a guest takes through the apartment. */
export const TOUR_ROOM_ORDER: RoomKey[] = [
  'living', 'bedroom', 'kitchen', 'bathroom', 'terrace', 'entrance', 'other',
];

export function buildTour(
  photos: OrderedPhoto[],
  lang: Lang,
  unitName: string,
): TourData | null {
  if (!photos.length || photos.some((p) => p.room == null)) return null;
  const byRoom = new Map<RoomKey, OrderedPhoto[]>();
  for (const p of photos) {
    const list = byRoom.get(p.room!) ?? [];
    list.push(p);
    byRoom.set(p.room!, list);
  }
  const livingPhotos = byRoom.get('living') ?? [];
  if (!livingPhotos.length) return null;

  const toRoom = (room: RoomKey, photo: OrderedPhoto): TourRoom => ({
    room,
    label: ROOM_LABELS[room][lang],
    url: photo.url,
    alt: `${ROOM_LABELS[room][lang]} — ${unitName}`,
  });

  // Opener: entrance → terrace → second living → living itself.
  const openerPick: [RoomKey, OrderedPhoto] | null =
    (byRoom.get('entrance')?.[0] && ['entrance', byRoom.get('entrance')![0]] as [RoomKey, OrderedPhoto]) ||
    (byRoom.get('terrace')?.[0] && ['terrace', byRoom.get('terrace')![0]] as [RoomKey, OrderedPhoto]) ||
    (livingPhotos[1] && ['living', livingPhotos[1]] as [RoomKey, OrderedPhoto]) ||
    ['living', livingPhotos[0]];
  const opener = toRoom(openerPick[0], openerPick[1]);
  const livingPhoto = livingPhotos.find((p) => p.url !== opener.url) ?? livingPhotos[0];
  const living = toRoom('living', livingPhoto);

  const rooms = TOUR_ROOM_ORDER.flatMap((room) => {
    const photo = byRoom.get(room)?.[0];
    return photo ? [toRoom(room, photo)] : [];
  });
  if (rooms.length < 2) return null;
  return { opener, living, rooms };
}

/** Feature flag + rollback (Phase 3 staging, 2026-12-14):
 *  IMMERSIVE_TOUR=off  → no tour anywhere (instant rollback)
 *  IMMERSIVE_TOUR=top5 → previous best-5 allowlist only (rollback)
 *  unset / anything else → tour on all 17 units.
 *  Deploy still gated by explicit user approval. */
export function immersiveTourEnabled(): boolean {
  return process.env.IMMERSIVE_TOUR !== 'off';
}

/** Previous best-5 allowlist (user decision 2026-12-13,
 *  docs/TOUR-TOP5-2026-12-13.md), kept as the top5 rollback mode. */
export const TOUR_TOP5_UNITS: ReadonlySet<string> = new Set([
  'centrico-1', 'centrico-2', 'centrico-15', 'centrico-16', 'centrico-17',
]);

/** Phase 3 expansion (2026-12-14): virtual tour on ALL 17 units,
 *  built only from each unit's real classified photos (147 wired).
 *  Honest gaps stay gaps: entrance photo missing for C5/C7/C8/C10/
 *  C12/C14 (opener falls back to terrace/second living, captioned
 *  with the real room label); a room with no real photo gets no card
 *  and is never substituted with another unit's photo. Admin-uploaded
 *  (unclassified) photos still disable the tour for that unit. */
export const TOUR_UNITS: ReadonlySet<string> = new Set(
  Array.from({ length: 17 }, (_, i) => `centrico-${i + 1}`),
);

export function tourEnabledForUnit(slug: string): boolean {
  if (!immersiveTourEnabled()) return false;
  if (process.env.IMMERSIVE_TOUR === 'top5') return TOUR_TOP5_UNITS.has(slug);
  return TOUR_UNITS.has(slug);
}
