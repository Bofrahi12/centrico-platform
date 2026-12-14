// Client-safe editorial strings (Phase 2b): room labels + the few LUX
// keys client components use. The full editorial copy (unit/building
// stories) stays server-only in lib/editorial.ts.
import type { Lang } from './i18n/client';

export type RoomKey =
  | 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'terrace' | 'entrance' | 'other';

type Tri = Record<Lang, string>;
const tri = (fr: string, en: string, ar: string, es: string): Tri => ({ fr, en, ar, es });

export const ROOM_LABELS: Record<RoomKey, Tri> = {
  living: tri('Séjour', 'Living room', 'الصالون', 'Salón'),
  bedroom: tri('Chambre', 'Bedroom', 'غرفة النوم', 'Dormitorio'),
  kitchen: tri('Cuisine', 'Kitchen', 'المطبخ', 'Cocina'),
  bathroom: tri('Salle de bain', 'Bathroom', 'الحمام', 'Baño'),
  terrace: tri('Terrasse / balcon', 'Terrace / balcony', 'التراس / البالكون', 'Terraza / balcón'),
  entrance: tri('Entrée & bâtiment', 'Entrance & building', 'المدخل والمبنى', 'Entrada y edificio'),
  other: tri('Espace de vie', 'Living space', 'فضاء المعيشة', 'Espacio de vida'),
};

export function roomCaption(lang: Lang, room: RoomKey | null, unitName: string): string {
  if (!room) return unitName;
  return `${ROOM_LABELS[room][lang]} — ${unitName}`;
}

const LUX_CLIENT = {
  viewAllPhotos: tri('Voir toutes les photos', 'View all photos', 'عرض كل الصور', 'Ver todas las fotos'),
  zoomIn: tri('Zoomer', 'Zoom in', 'تكبير', 'Ampliar'),
  zoomOut: tri('Dézoomer', 'Zoom out', 'تصغير', 'Reducir'),
  fullscreen: tri('Plein écran', 'Full screen', 'ملء الشاشة', 'Pantalla completa'),
  allRooms: tri('Toutes les pièces', 'All rooms', 'كل الغرف', 'Todas las estancias'),
  roomTour: tri('Visite en images, pièce par pièce', 'A room-by-room photo tour', 'جولة بالصور، غرفة بغرفة', 'Visita en fotos, estancia por estancia'),
  apartmentChoice: tri('Appartement (optionnel)', 'Apartment (optional)', 'الشقة (اختياري)', 'Apartamento (opcional)'),
  anyApartment: tri('Sans préférence', 'No preference', 'بدون تفضيل', 'Sin preferencia'),
  occasion: tri('Occasion', 'Occasion', 'المناسبة', 'Ocasión'),
  preferredDate: tri('Date souhaitée (optionnel)', 'Preferred date (optional)', 'التاريخ المفضل (اختياري)', 'Fecha deseada (opcional)'),
} as const;

export type LuxClientKey = keyof typeof LUX_CLIENT;
export function luxClient(lang: Lang, key: LuxClientKey): string {
  return LUX_CLIENT[key][lang];
}
