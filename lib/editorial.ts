// Editorial layer for the luxury redesign (2026-12-11).
//
// DATA INTEGRITY: every fact below comes from docs/units/centrico-<n>.md
// (visual photo classification + listing facts) or the DB/seed specs.
// Nothing is invented: no prices, ratings, surfaces, floors, amenities or
// views beyond what those files document. Where sources conflict
// (bedrooms/beds/floor/terrace for C12/C14/C16/C17…), the copy avoids the
// disputed claim and the details grid keeps «à confirmer» for unknowns.
// Ratings are never repeated here — they render from the DB with source,
// count and check date.
import type { Lang } from './i18n';

type Tri = Record<Lang, string>;
const tri = (fr: string, en: string, ar: string, es: string): Tri => ({ fr, en, ar, es });

/* ------------------------------------------------------------------ rooms */
export type RoomKey =
  | 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'terrace' | 'entrance' | 'other';

export const ROOM_LABELS: Record<RoomKey, Tri> = {
  living: tri('Séjour', 'Living room', 'الصالون', 'Salón'),
  bedroom: tri('Chambre', 'Bedroom', 'غرفة النوم', 'Dormitorio'),
  kitchen: tri('Cuisine', 'Kitchen', 'المطبخ', 'Cocina'),
  bathroom: tri('Salle de bain', 'Bathroom', 'الحمام', 'Baño'),
  terrace: tri('Terrasse / balcon', 'Terrace / balcony', 'التراس / البالكون', 'Terraza / balcón'),
  entrance: tri('Entrée & bâtiment', 'Entrance & building', 'المدخل والمبنى', 'Entrada y edificio'),
  other: tri('Espace de vie', 'Living space', 'فضاء المعيشة', 'Espacio de vida'),
};

/** Room classification per photo file number, from docs/units/*.md tables
 *  (visual classification confirmed 2026-12-11). Key = unit slug. */
export const PHOTO_ROOMS: Record<string, Record<number, RoomKey>> = {
  'centrico-1': { 1: 'living', 2: 'terrace', 3: 'entrance', 4: 'bedroom', 5: 'bedroom', 6: 'bathroom', 7: 'kitchen', 8: 'living' },
  'centrico-2': { 1: 'living', 2: 'terrace', 3: 'bedroom', 4: 'bedroom', 5: 'entrance', 6: 'bathroom', 7: 'kitchen', 8: 'other', 9: 'living', 10: 'other', 11: 'entrance', 12: 'terrace' },
  'centrico-3': { 1: 'living', 2: 'bedroom', 4: 'living', 5: 'bedroom', 6: 'kitchen', 7: 'bathroom', 8: 'kitchen', 9: 'entrance' },
  'centrico-4': { 1: 'living', 2: 'terrace', 3: 'bedroom', 4: 'kitchen', 5: 'bathroom', 6: 'bedroom', 8: 'living', 9: 'entrance' },
  'centrico-5': { 1: 'kitchen', 2: 'living', 3: 'bedroom', 4: 'kitchen', 5: 'terrace', 6: 'kitchen', 7: 'bedroom', 8: 'bedroom', 9: 'bathroom' },
  // 2026-12-13 units: visual classification from the labelled contact sheet.
  'centrico-6': { 1: 'living', 2: 'bedroom', 3: 'other', 4: 'entrance', 5: 'entrance', 6: 'living', 7: 'terrace', 8: 'other', 9: 'bathroom', 10: 'kitchen' },
  'centrico-7': { 1: 'living', 2: 'bedroom', 3: 'terrace', 4: 'kitchen', 5: 'kitchen', 6: 'kitchen', 7: 'bathroom', 8: 'other' },
  'centrico-8': { 1: 'terrace', 2: 'living', 3: 'kitchen', 4: 'living', 5: 'bedroom', 6: 'kitchen', 7: 'living', 8: 'bedroom', 9: 'bathroom' },
  'centrico-9': { 1: 'living', 2: 'other', 3: 'bathroom', 4: 'living', 5: 'kitchen', 6: 'bedroom', 7: 'entrance', 8: 'entrance' },
  'centrico-10': { 1: 'kitchen', 2: 'terrace', 3: 'living', 4: 'bedroom', 5: 'living', 6: 'kitchen', 7: 'bedroom', 8: 'bathroom' },
  'centrico-11': { 1: 'living', 2: 'bedroom', 3: 'other', 4: 'kitchen', 5: 'terrace', 6: 'living', 7: 'other', 8: 'kitchen', 9: 'bathroom', 10: 'entrance' },
  'centrico-12': { 1: 'terrace', 2: 'living', 3: 'kitchen', 4: 'bedroom', 5: 'bathroom', 6: 'bedroom', 7: 'kitchen', 8: 'kitchen' },
  'centrico-13': { 1: 'living', 2: 'living', 3: 'terrace', 4: 'other', 5: 'kitchen', 6: 'bedroom', 7: 'entrance', 8: 'bedroom', 9: 'bathroom' },
  'centrico-14': { 1: 'terrace', 2: 'living', 3: 'kitchen', 4: 'bedroom', 5: 'bathroom', 6: 'living', 7: 'living', 8: 'living' },
  'centrico-15': { 1: 'living', 2: 'bedroom', 3: 'kitchen', 4: 'kitchen', 5: 'bathroom', 6: 'bedroom', 7: 'entrance', 8: 'entrance' },
  'centrico-16': { 1: 'living', 2: 'bedroom', 3: 'terrace', 4: 'living', 5: 'bathroom', 6: 'kitchen', 7: 'entrance', 8: 'entrance' },
  'centrico-17': { 1: 'living', 2: 'terrace', 3: 'bedroom', 4: 'bedroom', 5: 'bathroom', 6: 'entrance', 7: 'bedroom', 8: 'kitchen' },
};

export interface OrderedPhoto { url: string; alt: string; room: RoomKey | null }

/** Order a unit's real photos cover→living→terrace→bedroom→kitchen→
 *  bathroom→other→entrance, using the documented classification.
 *  Admin-uploaded photos (unknown filenames) keep their stored order —
 *  admin uploads always win over the editorial layer. */
export function orderUnitPhotos(
  slug: string,
  photos: { url: string; alt: string }[],
): OrderedPhoto[] {
  const rooms = PHOTO_ROOMS[slug];
  const parsed = photos.map((p, i) => {
    const m = p.url.match(new RegExp(`${slug}-(\\d+)\\.jpg$`));
    const room = m && rooms ? rooms[Number(m[1])] ?? null : null;
    return { ...p, room, i };
  });
  if (!rooms || parsed.some((p) => p.room === null)) {
    return parsed.map(({ url, alt, room }) => ({ url, alt, room }));
  }
  const rank: Record<RoomKey, number> = {
    living: 0, terrace: 1, bedroom: 2, kitchen: 3, bathroom: 4, other: 5, entrance: 6,
  };
  // A terrace/balcony cover shot (C12, C14) stays the cover — it is the
  // unit's documented signature image.
  const coverFirst = parsed[0]?.room === 'terrace';
  // Interleave rooms: first photo of each room (in rank order) comes
  // before second photos of any room, so the mosaic never repeats a
  // room and the tour reads living → terrace → bedroom → kitchen…
  const seen = new Map<RoomKey, number>();
  const withRound = parsed.map((ph) => {
    const round = seen.get(ph.room!) ?? 0;
    seen.set(ph.room!, round + 1);
    return { ...ph, round };
  });
  return withRound
    .sort((a, b) => {
      if (coverFirst) {
        if (a.i === 0) return -1;
        if (b.i === 0) return 1;
      }
      return a.round - b.round || rank[a.room!] - rank[b.room!] || a.i - b.i;
    })
    .map(({ url, alt, room }) => ({ url, alt, room }));
}

export function roomCaption(lang: Lang, room: RoomKey | null, unitName: string): string {
  if (!room) return unitName;
  return `${ROOM_LABELS[room][lang]} — ${unitName}`;
}

/* ------------------------------------------------------------------ units */
export interface UnitEditorial {
  /** Mood accent derived from the unit's own photos (sofa, wood, wall…). */
  accent: string;
  /** One-line character statement, documented facts only. */
  character: Tri;
  /** Short story paragraph, documented strengths only. */
  story: Tri;
  /** Who it suits, derived strictly from capacity/bedrooms/specs. */
  bestFor: Tri;
}

export const UNIT_EDITORIAL: Record<string, UnitEditorial> = {
  'centrico-1': {
    accent: '#8a6a42',
    character: tri(
      'Le grand deux-chambres d’Idrissia, au deuxième étage.',
      'Idrissia’s generous two-bedroom, on the second floor.',
      'الشقة الواسعة بغرفتين في الإدريسية، في الطابق الثاني.',
     'El amplio apartamento de dos dormitorios de Idrissia, en la segunda planta.',),
    story: tri(
      '70 m², deux chambres et un séjour ouvert sur la cuisine : Centrico 1 est pensé pour vivre à plusieurs, jusqu’à cinq voyageurs. Le balcon photographié accueille deux fauteuils face à la rue, et la chambre aux lits jumeaux complète la chambre double — une configuration rare pour les familles comme pour les séjours entre amis.',
      '70 m², two bedrooms and a living room opening onto the kitchen: Centrico 1 is made for living together, for up to five guests. The photographed balcony seats two facing the street, and the twin bedroom complements the double room — a layout families and friends alike will appreciate.',
      '70 مترًا مربعًا وغرفتا نوم وصالون مفتوح على المطبخ: صُممت سنتريكو 1 للعيش الجماعي، وتتسع لما يصل إلى خمسة ضيوف. يستقبل البالكون الظاهر في الصور كرسيين يطلان على الشارع، وتكمل غرفة السريرين المنفصلين الغرفة المزدوجة — توزيع يناسب العائلات والأصدقاء على حد سواء.',
     '70 m², dos dormitorios y un salón abierto a la cocina: Centrico 1 está pensado para vivir en compañía, hasta cinco huéspedes. El balcón fotografiado acoge dos sillones frente a la calle, y el dormitorio de camas gemelas complementa el dormitorio doble — una distribución que apreciarán familias y amigos.',),
    bestFor: tri('Familles jusqu’à 5, grand deux-chambres d’Idrissia', 'Families up to 5, generous Idrissia two-bedroom', 'العائلات حتى 5، شقة الإدريسية الواسعة بغرفتين', 'Familias hasta 5, amplio dos dormitorios de Idrissia'),
  },
  'centrico-2': {
    accent: '#6e6250',
    character: tri(
      'Deux chambres, un coin bureau et le balcon la nuit.',
      'Two bedrooms, a work corner and the balcony by night.',
      'غرفتا نوم وركن للعمل والبالكون ليلًا.',
     'Dos dormitorios, un rincón de trabajo y el balcón de noche.',),
    story: tri(
      'Au troisième étage d’Idrissia, Centrico 2 déploie deux chambres pour cinq voyageurs. Ses photos montrent un coin bureau dédié — précieux pour travailler au calme — et un balcon photographié à la tombée de la nuit, face aux lumières de la ville.',
      'On Idrissia’s third floor, Centrico 2 offers two bedrooms for five guests. Its photos show a dedicated work corner — precious for working in peace — and a balcony photographed at nightfall, facing the city lights.',
      'في الطابق الثالث بالإدريسية، تقدم سنتريكو 2 غرفتي نوم لخمسة ضيوف. تُظهر صورها ركنًا مخصصًا للعمل — مثاليًا للعمل بهدوء — وبالكونًا مصورًا عند حلول الليل، في مواجهة أضواء المدينة.',
     'En la tercera planta de Idrissia, Centrico 2 ofrece dos dormitorios para cinco huéspedes. Sus fotos muestran un rincón de trabajo dedicado — precioso para trabajar en paz — y un balcón fotografiado al caer la noche, frente a las luces de la ciudad.',),
    bestFor: tri('Séjours en famille ou télétravail à Tanger', 'Family stays or working from Tangier', 'الإقامات العائلية أو العمل عن بُعد من طنجة', 'Estancias familiares o teletrabajo desde Tánger'),
  },
  'centrico-3': {
    accent: '#7c6a52',
    character: tri(
      'Le deux-chambres du quatrième étage, le plus commenté.',
      'The fourth-floor two-bedroom, the most reviewed.',
      'شقة الطابق الرابع بغرفتين، الأكثر تعليقًا.',
     'El apartamento de dos dormitorios de la cuarta planta, el más comentado.',),
    story: tri(
      '70 m², deux chambres, cinq voyageurs : Centrico 3 partage l’ampleur des appartements d’Idrissia, au quatrième étage (escaliers, sans ascenseur signalé). C’est l’appartement qui compte le plus d’avis Airbnb de la collection — l’expérience des voyageurs y parle d’elle-même.',
      '70 m², two bedrooms, five guests: Centrico 3 shares the generosity of the Idrissia apartments, on the fourth floor (stairs, no lift reported). It is the most-reviewed apartment of the collection on Airbnb — guest experience speaks for itself.',
      '70 مترًا مربعًا وغرفتا نوم وخمسة ضيوف: تشارك سنتريكو 3 رحابة شقق الإدريسية، في الطابق الرابع (سلالم، دون مصعد مُعلن). وهي الشقة الأكثر تعليقًا في المجموعة على Airbnb — تجربة الضيوف تتحدث عن نفسها.',
     '70 m², dos dormitorios, cinco huéspedes: Centrico 3 comparte la generosidad de los apartamentos de Idrissia, en la cuarta planta (escaleras, sin ascensor señalado). Es el apartamento con más opiniones de la colección en Airbnb — la experiencia de los huéspedes habla por sí sola.',),
    bestFor: tri('Familles jusqu’à 5, deux-chambres du 4e étage', 'Families up to 5, fourth-floor two-bedroom', 'العائلات حتى 5، شقة بغرفتين في الطابق الرابع', 'Familias hasta 5, dos dormitorios en la 4.ª planta'),
  },
  'centrico-4': {
    accent: '#96683a',
    character: tri(
      'La terrasse du cinquième étage, signature d’Idrissia.',
      'The fifth-floor terrace, Idrissia’s signature.',
      'تراس الطابق الخامس، بصمة الإدريسية.',
     'La terraza de la quinta planta, la firma de Idrissia.',),
    story: tri(
      'Centrico 4 est l’appartement-terrasse de la maison : au cinquième étage, une longue terrasse court le long du séjour au plafond de bois. 70 m², deux chambres et cinq voyageurs — le matin dehors, le soir dans un séjour qui garde la chaleur du bois.',
      'Centrico 4 is the house’s terrace apartment: on the fifth floor, a long terrace runs alongside the wood-ceilinged living room. 70 m², two bedrooms and five guests — mornings outside, evenings in a living room warmed by timber.',
      'سنتريكو 4 هي شقة التراس في البيت: في الطابق الخامس، يمتد تراس طويل بمحاذاة الصالون ذي السقف الخشبي. 70 مترًا مربعًا وغرفتا نوم وخمسة ضيوف — صباحات في الخارج، وأمسيات في صالون يحتفظ بدفء الخشب.',
     'Centrico 4 es el apartamento-terraza de la casa: en la quinta planta, una larga terraza acompaña el salón de techo de madera. 70 m², dos dormitorios y cinco huéspedes — mañanas al aire libre, noches en un salón arropado por la madera.',),
    bestFor: tri('Amoureux des terrasses, jusqu’à 5 voyageurs', 'Terrace lovers, up to 5 guests', 'عشاق التراسات، حتى 5 ضيوف', 'Amantes de la terraza, hasta 5 huéspedes'),
  },
  'centrico-5': {
    accent: '#b07d2b',
    character: tri(
      'Le pied-à-terre lumineux de Bendiban, patio jaune à l’appui.',
      'Bendiban’s bright pied-à-terre, with its yellow patio.',
      'شقة بندبان المشرقة، بفنائها الأصفر.',
     'El luminoso refugio de Bendiban, con su patio amarillo.',),
    story: tri(
      '50 m² au deuxième étage de Bendiban : un séjour à la banquette d’angle ouvert par une porte vitrée, une cuisine où la bouilloire et la machine à café attendent sur le plan de travail, et ce patio intérieur au mur jaune, photographié avec ses deux chaises. Un cocon pour trois voyageurs, au cœur de la ville.',
      '50 m² on Bendiban’s second floor: a corner-sofa living room opening through a glass door, a kitchen where kettle and coffee machine wait on the counter, and that inner patio with its yellow wall, photographed with its two chairs. A cocoon for three guests, in the heart of the city.',
      '50 مترًا مربعًا في الطابق الثاني ببندبان: صالون بأريكة زاوية ينفتح بباب زجاجي، ومطبخ تنتظر فيه الغلاية وآلة القهوة على سطح العمل، وذلك الفناء الداخلي بجدار أصفر، مصورًا بكرسييه. ملاذ دافئ لثلاثة ضيوف، في قلب المدينة.',
     '50 m² en la segunda planta de Bendiban: un salón con sofá esquinero que se abre por una puerta de cristal, una cocina donde el hervidor y la cafetera esperan en la encimera, y ese patio interior de pared amarilla, fotografiado con sus dos sillas. Un refugio para tres huéspedes, en el corazón de la ciudad.',),
    bestFor: tri('Couples et séjours à trois, patio jaune', 'Couples and stays for three, yellow patio', 'الأزواج والإقامات لثلاثة، فناء أصفر', 'Parejas y estancias para tres, patio amarillo'),
  },
  'centrico-9': {
    accent: '#3f6b62',
    character: tri(
      'Le séjour au canapé vert d’eau, esprit atelier.',
      'The living room with the sea-green sofa, atelier spirit.',
      'الصالون ذو الأريكة الخضراء المزرقة، بروح المشغل.',
     'El salón del sofá verde mar, espíritu de taller.',),
    story: tri(
      'Centrico 9 se reconnaît à son séjour : un canapé vert d’eau, la cuisine en arrière-plan, et ce mur de télévision qui structure l’espace. Une chambre, trois voyageurs, au deuxième étage de Bendiban — l’adresse des séjours simples et soignés.',
      'Centrico 9 is recognised by its living room: a sea-green sofa, the kitchen behind, and a television wall that structures the space. One bedroom, three guests, on Bendiban’s second floor — the address for simple, well-kept stays.',
      'تُعرَف سنتريكو 9 بصالونها: أريكة خضراء مزرقة، والمطبخ في الخلف، وجدار تلفاز ينظم الفضاء. غرفة نوم واحدة وثلاثة ضيوف، في الطابق الثاني ببندبان — عنوان الإقامات البسيطة والمتقنة.',
     'Centrico 9 se reconoce por su salón: un sofá verde mar, la cocina detrás y una pared de televisión que estructura el espacio. Un dormitorio, tres huéspedes, en la segunda planta de Bendiban — la dirección para estancias sencillas y bien cuidadas.',),
    bestFor: tri('Couples et séjours à trois, canapé vert d’eau', 'Couples and stays for three, sea-green sofa', 'الأزواج والإقامات لثلاثة، أريكة خضراء مائية', 'Parejas y estancias para tres, sofá verde agua'),
  },
  'centrico-12': {
    accent: '#5d7350',
    character: tri(
      'Le balcon face au jardin (à confirmer), pour trois voyageurs.',
      'The balcony facing the garden (to be confirmed), for three guests.',
      'البالكون المطل على الحديقة (قيد التأكيد)، لثلاثة ضيوف.',
     'El balcón frente al jardín (por confirmar), para tres huéspedes.',),
    story: tri(
      'La première photo de Centrico 12 dit l’essentiel : deux fauteuils sur le balcon photographié (à confirmer), face au jardin et à la ville. À l’intérieur, une chambre avec lit double et lit d’enfant, un séjour à la banquette d’angle et une cuisine avec table de repas pour trois voyageurs, à Bendiban.',
      'Centrico 12’s first photo says it all: two armchairs on the photographed balcony (to be confirmed), facing the garden and the city. Inside, one bedroom with a double bed and a child bed, a corner-sofa living room and a kitchen with a dining table for three guests, in Bendiban.',
      'تقول الصورة الأولى لسنتريكو 12 كل شيء: كرسيان على البالكون المصور (قيد التأكيد)، في مواجهة الحديقة والمدينة. وفي الداخل، غرفة نوم واحدة بسرير مزدوج وسرير أطفال، وصالون بأريكة زاوية ومطبخ بطاولة طعام لثلاثة ضيوف، في بندبان.',
     'La primera foto de Centrico 12 lo dice todo: dos sillones en el balcón fotografiado (por confirmar), frente al jardín y la ciudad. Dentro, un dormitorio con cama doble y cama infantil, un salón con sofá esquinero y una cocina con mesa de comedor para tres huéspedes, en Bendiban.',),
    bestFor: tri('Couples et séjours à trois, balcon jardin (à confirmer)', 'Couples and stays for three, garden balcony (to confirm)', 'الأزواج والإقامات لثلاثة، بالكون على الحديقة (للتأكيد)', 'Parejas y estancias para tres, balcón al jardín (a confirmar)'),
  },
  'centrico-14': {
    accent: '#66755a',
    character: tri(
      'Séjour d’angle et balcon jardin (à confirmer), à Bendiban.',
      'Corner living room and garden balcony (to be confirmed), in Bendiban.',
      'صالون زاوية وبالكون على الحديقة (قيد التأكيد)، في بندبان.',
     'Salón esquinero y balcón al jardín (por confirmar), en Bendiban.',),
    story: tri(
      'Centrico 14 s’ouvre sur son balcon photographié (à confirmer) — deux fauteuils face au jardin — puis sur un séjour généreux à la banquette d’angle, ouvert sur la cuisine. Trois voyageurs y trouvent l’équilibre entre dehors et dedans, au cœur de Bendiban.',
      'Centrico 14 opens onto its photographed balcony (to be confirmed) — two armchairs facing the garden — then onto a generous corner-sofa living room, open to the kitchen. Three guests find the balance between outside and in, in the heart of Bendiban.',
      'تنفتح سنتريكو 14 على بالكونها المصور (قيد التأكيد) — كرسيان في مواجهة الحديقة — ثم على صالون واسع بأريكة زاوية، مفتوح على المطبخ. يجد ثلاثة ضيوف التوازن بين الخارج والداخل، في قلب بندبان.',
     'Centrico 14 se abre a su balcón fotografiado (por confirmar) — dos sillones frente al jardín — y luego a un generoso salón con sofá esquinero, abierto a la cocina. Tres huéspedes encuentran el equilibrio entre el exterior y el interior, en el corazón de Bendiban.',),
    bestFor: tri('Couples et séjours à trois, séjour d’angle', 'Couples and stays for three, corner living room', 'الأزواج والإقامات لثلاثة، صالون زاوية', 'Parejas y estancias para tres, salón esquinero'),
  },
  'centrico-15': {
    accent: '#8c5a44',
    character: tri(
      'Le compact bien pensé : 40 m² à Bendiban.',
      'The well-thought compact: 40 m² in Bendiban.',
      'الشقة المدمجة المدروسة: 40 مترًا مربعًا في بندبان.',
     'El compacto bien pensado: 40 m² en Bendiban.',),
    story: tri(
      '40 m² au deuxième étage de Bendiban, et tout y est : séjour à la banquette d’angle, cuisine avec table de repas, chambre double. Centrico 15 prouve qu’un petit appartement peut être un grand séjour.',
      '40 m² on Bendiban’s second floor, and everything is there: corner-sofa living room, kitchen with dining table, double bedroom. Centrico 15 proves a small apartment can make a great stay.',
      '40 مترًا مربعًا في الطابق الثاني ببندبان، وكل شيء موجود: صالون بأريكة زاوية، ومطبخ بطاولة طعام، وغرفة مزدوجة. تثبت سنتريكو 15 أن الشقة الصغيرة يمكن أن تصنع إقامة كبيرة.',
     '40 m² en la segunda planta de Bendiban, y está todo: salón con sofá esquinero, cocina con mesa de comedor, dormitorio doble. Centrico 15 demuestra que un apartamento pequeño puede ofrecer una gran estancia.',),
    bestFor: tri('Séjours à trois, en toute simplicité', 'Stays for three, in all simplicity', 'إقامات لثلاثة أشخاص، بكل بساطة', 'Estancias para tres, con total sencillez'),
  },
  'centrico-16': {
    accent: '#4e7052',
    character: tri(
      'Les grandes baies vitrées face au vert.',
      'Wide picture windows facing the green.',
      'النوافذ الواسعة المطلة على الخضرة.',
     'Amplios ventanales frente al verde.',),
    story: tri(
      '50 m², une chambre, deux lits : Centrico 16 est l’appartement-lumière de Bendiban : des baies vitrées d’angle ouvrent le séjour sur la verdure, et le balcon photographié prolonge cette vue avec sa table et ses deux chaises. Une chambre, trois voyageurs, au deuxième étage.',
      '50 m², one bedroom, two beds: Centrico 16 is Bendiban’s apartment of light: corner picture windows open the living room onto the greenery, and the photographed balcony extends that view with its table and two chairs. One bedroom, three guests, on the second floor.',
      '50 مترًا مربعًا وغرفة نوم واحدة وسريران: سنتريكو 16 هي شقة الضوء في بندبان: نوافذ زاوية واسعة تفتح الصالون على الخضرة، ويطيل البالكون المصور هذا المنظر بطاولته وكرسييه. غرفة نوم واحدة وثلاثة ضيوف، في الطابق الثاني.',
     '50 m², un dormitorio, dos camas: Centrico 16 es el apartamento de la luz de Bendiban: ventanales esquineros abren el salón al verdor, y el balcón fotografiado prolonga esa vista con su mesa y dos sillas. Un dormitorio, tres huéspedes, en la segunda planta.',),
    bestFor: tri('Amoureux de lumière, jusqu’à 3 voyageurs', 'Light lovers, up to 3 guests', 'عشاق الضوء، حتى 3 ضيوف', 'Amantes de la luz, hasta 3 huéspedes'),
  },
  'centrico-17': {
    accent: '#a06a3c',
    character: tri(
      'Le grand appartement de Bendiban, balcon photographié au couchant (à confirmer).',
      'Bendiban’s large apartment, balcony photographed at sunset (to be confirmed).',
      'شقة بندبان الكبيرة، بالكون مصور عند الغروب (قيد التأكيد).',
     'El gran apartamento de Bendiban, balcón fotografiado al atardecer (por confirmar).',),
    story: tri(
      '65 m², deux chambres, cinq voyageurs : Centrico 17 est le grand format de Bendiban. Son balcon photographié au couchant, face à la ville (à confirmer), et sa chambre aux lits jumeaux en font l’adresse des familles qui veulent Bendiban sans renoncer à l’espace.',
      '65 m², two bedrooms, five guests: Centrico 17 is Bendiban’s large format. Its balcony photographed at sunset, facing the city (to be confirmed), and its twin bedroom make it the address for families who want Bendiban without giving up space.',
      '65 مترًا مربعًا وغرفتا نوم وخمسة ضيوف: سنتريكو 17 هي الصيغة الكبيرة في بندبان. بالكونها المصور عند الغروب، في مواجهة المدينة (قيد التأكيد)، وغرفتها ذات السريرين المنفصلين يجعلانها عنوان العائلات التي تريد بندبان دون التخلي عن المساحة.',
     '65 m², dos dormitorios, cinco huéspedes: Centrico 17 es el formato grande de Bendiban. Su balcón fotografiado al atardecer, frente a la ciudad (por confirmar), y su dormitorio de camas gemelas lo convierten en la dirección de las familias que quieren Bendiban sin renunciar al espacio.',),
    bestFor: tri('Familles jusqu’à 5, grand séjour deux chambres', 'Families up to 5, large living room, two bedrooms', 'العائلات حتى 5، صالون كبير وغرفتا نوم', 'Familias hasta 5, salón amplio y dos dormitorios'),
  },

  // 2026-12-13 units (Airbnb public facts; building of 6/7/8/10/11
  // provisional — editorial deliberately does not claim a district).
  'centrico-6': {
    accent: '#8a6a42',
    character: tri(
      'Deux chambres pour cinq voyageurs, au deuxième étage.',
      'Two bedrooms for five guests, on the second floor.',
      'غرفتا نوم لخمسة ضيوف، في الطابق الثاني.',
     'Dos dormitorios para cinco huéspedes, en la segunda planta.',),
    story: tri(
      '70 m², deux chambres, quatre lits : Centrico 6 accueille jusqu’à cinq voyageurs, avec un séjour lumineux et un coin repas photographiés tels quels. Au deuxième étage, sans ascenseur — les photos réelles montrent l’appartement, pièce par pièce.',
      '70 m², two bedrooms, four beds: Centrico 6 hosts up to five guests, with a bright living room and dining corner photographed as they are. On the second floor, without a lift — the real photos show the apartment, room by room.',
      '70 مترًا مربعًا وغرفتا نوم وأربعة أسرّة: تستقبل سنتريكو 6 ما يصل إلى خمسة ضيوف، مع صالون مشرق وركن للطعام مصورين كما هما. في الطابق الثاني، دون مصعد — الصور الحقيقية تُظهر الشقة، غرفة بغرفة.',
     '70 m², dos dormitorios, cuatro camas: Centrico 6 acoge hasta cinco huéspedes, con un salón luminoso y un rincón de comedor fotografiados tal cual. En la segunda planta, sin ascensor — las fotos reales muestran el apartamento, estancia por estancia.',),
    bestFor: tri('Familles jusqu’à 5, deux chambres et quatre lits', 'Families up to 5, two bedrooms and four beds', 'العائلات حتى 5، غرفتا نوم وأربعة أسرّة', 'Familias hasta 5, dos dormitorios y cuatro camas'),
  },
  'centrico-7': {
    accent: '#9a4a3a',
    character: tri(
      'Le pied-à-terre à la cuisine rouge, pour trois voyageurs.',
      'The pied-à-terre with the red kitchen, for three guests.',
      'الشقة الصغيرة ذات المطبخ الأحمر، لثلاثة ضيوف.',
     'El refugio de la cocina roja, para tres huéspedes.',),
    story: tri(
      'Une chambre, trois voyageurs, et une cuisine au plafond rouge que les photos ne cachent pas : Centrico 7 a du caractère. Balcon photographié face au vert (à confirmer), séjour ouvert, au deuxième étage sans ascenseur.',
      'One bedroom, three guests, and a red-ceilinged kitchen the photos do not hide: Centrico 7 has character. Balcony photographed facing the green (to be confirmed), open living room, on the second floor without a lift.',
      'غرفة نوم واحدة وثلاثة ضيوف ومطبخ بسقف أحمر لا تخفيه الصور: لسنتريكو 7 طابع خاص. بالكون مصور في مواجهة الخضرة (قيد التأكيد)، وصالون مفتوح، في الطابق الثاني دون مصعد.',
     'Un dormitorio, tres huéspedes y una cocina de techo rojo que las fotos no esconden: Centrico 7 tiene carácter. Balcón fotografiado frente al verde (por confirmar), salón abierto, en la segunda planta sin ascensor.',),
    bestFor: tri('Couples et séjours à trois, une chambre', 'Couples and stays for three, one bedroom', 'الأزواج والإقامات لثلاثة، غرفة نوم واحدة', 'Parejas y estancias para tres, un dormitorio'),
  },
  'centrico-8': {
    accent: '#4e7052',
    character: tri(
      'Séjour ouvert et balcon face au jardin (à confirmer), pour trois voyageurs.',
      'Open living room and garden-facing balcony (to be confirmed), for three guests.',
      'صالون مفتوح وبالكون على الحديقة (قيد التأكيد)، لثلاثة ضيوف.',
     'Salón abierto y balcón al jardín (por confirmar), para tres huéspedes.',),
    story: tri(
      '45 m², une chambre, deux lits : Centrico 8 ouvre son séjour sur la cuisine et son balcon photographié face au jardin (à confirmer). Trois voyageurs, au deuxième étage sans ascenseur — chaque pièce en photo réelle.',
      '45 m², one bedroom, two beds: Centrico 8 opens its living room onto the kitchen and its balcony photographed facing the garden (to be confirmed). Three guests, on the second floor without a lift — every room in real photos.',
      '45 مترًا مربعًا وغرفة نوم واحدة وسريران: تفتح سنتريكو 8 صالونها على المطبخ وبالكونها المصور في مواجهة الحديقة (قيد التأكيد). ثلاثة ضيوف، في الطابق الثاني دون مصعد — كل غرفة بصورة حقيقية.',
     '45 m², un dormitorio, dos camas: Centrico 8 abre su salón a la cocina y su balcón fotografiado frente al jardín (por confirmar). Tres huéspedes, en la segunda planta sin ascensor — cada estancia en fotos reales.',),
    bestFor: tri('Couples et séjours à trois, séjour ouvert', 'Couples and stays for three, open living room', 'الأزواج والإقامات لثلاثة، صالون مفتوح', 'Parejas y estancias para tres, salón abierto'),
  },
  'centrico-10': {
    accent: '#5a6e4e',
    character: tri(
      'Jusqu’à cinq voyageurs, séjour généreux (chambres à confirmer).',
      'Up to five guests, generous living room (bedrooms to be confirmed).',
      'حتى خمسة ضيوف، وصالون واسع (عدد الغرف قيد التأكيد).',
     'Hasta cinco huéspedes, salón generoso (dormitorios por confirmar).',),
    story: tri(
      'Centrico 10 reçoit jusqu’à cinq voyageurs (nombre de chambres à confirmer), autour d’un grand séjour photographié sous plusieurs angles. Balcon photographié face au vert (à confirmer), cuisine équipée, au deuxième étage sans ascenseur.',
      'Centrico 10 hosts up to five guests (bedroom count to be confirmed), around a large living room photographed from several angles. Balcony photographed facing the green (to be confirmed), equipped kitchen, on the second floor without a lift.',
      'تستقبل سنتريكو 10 ما يصل إلى خمسة ضيوف (عدد الغرف قيد التأكيد)، حول صالون كبير مصور من زوايا متعددة. بالكون مصور على الخضرة (قيد التأكيد)، ومطبخ مجهز، في الطابق الثاني دون مصعد.',
     'Centrico 10 acoge hasta cinco huéspedes (número de dormitorios por confirmar), en torno a un amplio salón fotografiado desde varios ángulos. Balcón fotografiado frente al verde (por confirmar), cocina equipada, en la segunda planta sin ascensor.',),
    bestFor: tri('Familles jusqu’à 5, grand séjour au 2e étage', 'Families up to 5, large living room on the 2nd floor', 'العائلات حتى 5، صالون كبير في الطابق الثاني', 'Familias hasta 5, salón amplio en la 2.ª planta'),
  },
  'centrico-11': {
    accent: '#a05a3c',
    character: tri(
      'Séjour aux tons chauds, une chambre pour trois voyageurs.',
      'Warm-toned living room, one bedroom for three guests.',
      'صالون بألوان دافئة، وغرفة نوم لثلاثة ضيوف.',
     'Salón de tonos cálidos, un dormitorio para tres huéspedes.',),
    story: tri(
      'Le canapé rouille de Centrico 11 donne le ton : un séjour chaleureux, une chambre, trois voyageurs. Coin repas et cuisine photographiés tels quels, au deuxième étage sans ascenseur.',
      'Centrico 11’s rust-coloured sofa sets the tone: a warm living room, one bedroom, three guests. Dining corner and kitchen photographed as they are, on the second floor without a lift.',
      'أريكة سنتريكو 11 بلون الصدأ تحدد الطابع: صالون دافئ وغرفة نوم واحدة وثلاثة ضيوف. ركن الطعام والمطبخ مصوران كما هما، في الطابق الثاني دون مصعد.',
     'El sofá color óxido de Centrico 11 marca el tono: un salón cálido, un dormitorio, tres huéspedes. Rincón de comedor y cocina fotografiados tal cual, en la segunda planta sin ascensor.',),
    bestFor: tri('Couples et séjours à trois, balcon face au jardin (à confirmer)', 'Couples and stays for three, garden-facing balcony (to be confirmed)', 'الأزواج والإقامات لثلاثة، بالكون يطل على الحديقة (قيد التأكيد)', 'Parejas y estancias para tres, balcón frente al jardín (por confirmar)'),
  },
  'centrico-13': {
    accent: '#8c6a3c',
    character: tri(
      'Deux chambres à Bendiban, pour cinq voyageurs.',
      'Two bedrooms in Bendiban, for five guests.',
      'غرفتا نوم في بندبان، لخمسة ضيوف.',
     'Dos dormitorios en Bendiban, para cinco huéspedes.',),
    story: tri(
      'Environ 75 m² à Bendiban : Centrico 13 accueille jusqu’à cinq voyageurs dans deux chambres et quatre lits — dont une aux lits jumeaux photographiée telle quelle. Séjour ouvert sur la cuisine, au deuxième étage sans ascenseur.',
      'About 75 m² in Bendiban: Centrico 13 hosts up to five guests in two bedrooms with four beds — including a twin bedroom photographed as it is. Living room open to the kitchen, on the second floor without a lift.',
      'حوالي 75 مترًا مربعًا في بندبان: تستقبل سنتريكو 13 ما يصل إلى خمسة ضيوف في غرفتي نوم وأربعة أسرّة — منها غرفة بسريرين منفصلين مصورة كما هي. صالون مفتوح على المطبخ، في الطابق الثاني دون مصعد.',
     'Unos 75 m² en Bendiban: Centrico 13 acoge hasta cinco huéspedes en dos dormitorios con cuatro camas — incluido uno de camas gemelas fotografiado tal cual. Salón abierto a la cocina, en la segunda planta sin ascensor.',),
    bestFor: tri('Familles jusqu’à 5, deux chambres à Bendiban', 'Families up to 5, two bedrooms in Bendiban', 'العائلات حتى 5، غرفتا نوم في بندبان', 'Familias hasta 5, dos dormitorios en Bendiban'),
  },
};

export function unitEditorial(slug: string): UnitEditorial | null {
  return UNIT_EDITORIAL[slug] ?? null;
}

/** Layout variant, data-driven: Idrissia 2BR / Bendiban 1BR / large Bendiban. */
export function unitVariant(slug: string, propertySlug: string, bedrooms: number | null): string {
  if (propertySlug === 'centrico-1') return 'variant-residence';
  if ((bedrooms ?? 1) >= 2) return 'variant-grand';
  return 'variant-pied';
}

/* --------------------------------------------------------------- buildings */
export interface BuildingEditorial {
  accent: string;
  /** District name shown next to CENTRICO 1 / 2. */
  district: Tri;
  character: Tri;
  intro: Tri;
  /** Hero photo: a real photo from one of this building's own units. */
  heroPhoto: string;
  heroUnitSlug: string;
  cardPhoto: string;
}

export const BUILDING_EDITORIAL: Record<string, BuildingEditorial> = {
  'centrico-1': {
    accent: '#96683a',
    district: tri('Idrissia', 'Idrissia', 'الإدريسية', 'Idrissia'),
    character: tri(
      'La résidence — quatre grands deux-chambres.',
      'The residence — four generous two-bedrooms.',
      'الإقامة — أربع شقق واسعة بغرفتين.',
     'La residencia — cuatro amplios apartamentos de dos dormitorios.',),
    intro: tri(
      'Avenue Tarik Ibn Ziad, à Idrissia, CENTRICO 1 réunit quatre grands appartements, chacun avec deux chambres pour cinq voyageurs. C’est l’adresse des familles et des séjours qui prennent leur temps — jusqu’à la terrasse du cinquième étage, signature de la maison.',
      'On Avenue Tarik Ibn Ziad, in Idrissia, CENTRICO 1 brings together four generous apartments, each with two bedrooms for five guests. It is the address for families and unhurried stays — up to the fifth-floor terrace, the house’s signature.',
      'في شارع طارق بن زياد، بالإدريسية، تجمع سنتريكو 1 أربع شقق واسعة، كل منها بغرفتي نوم لخمسة ضيوف. إنها عنوان العائلات والإقامات على مهل — حتى تراس الطابق الخامس، بصمة البيت.',
     'En la avenida Tarik Ibn Ziad, en Idrissia, CENTRICO 1 reúne cuatro amplios apartamentos, cada uno con dos dormitorios para cinco huéspedes. Es la dirección de las familias y de las estancias sin prisa — hasta la terraza de la quinta planta, firma de la casa.',),
    heroPhoto: '/media/units/centrico-4-2.jpg',
    heroUnitSlug: 'centrico-4',
    cardPhoto: '/media/units/centrico-4-1.jpg',
  },
  'centrico-2': {
    accent: '#4e7052',
    district: tri('Bendiban', 'Bendiban', 'بندبان', 'Bendiban'),
    character: tri(
      'Neuf pieds-à-terre et quatre grands familiaux — treize appartements à taille humaine.',
      'Nine pieds-à-terre and four large family apartments — thirteen human-scale apartments.',
      'تسع شقق صغيرة أنيقة وأربع شقق عائلية كبيرة — ثلاث عشرة شقة على مقاس الإنسان.',
     'Nueve refugios y cuatro amplios apartamentos familiares — trece apartamentos a escala humana.',),
    intro: tri(
      'Rue Florencia, à Bendiban, CENTRICO 2 décline treize appartements : des pieds-à-terre pour trois voyageurs, et quatre grands deux-chambres familiaux — affectation de certaines unités à confirmer. Balcons face au jardin, baies vitrées face au vert, patio au mur jaune — chaque appartement y a son caractère.',
      'On Rue Florencia, in Bendiban, CENTRICO 2 offers thirteen apartments: pieds-à-terre for three guests, and four large family two-bedrooms — some units’ building assignment to be confirmed. Balconies facing the garden, picture windows facing the green, a yellow-walled patio — every apartment has its own character.',
      'في شارع فلورنسيا، ببندبان، تقدم سنتريكو 2 ثلاث عشرة شقة: شقق صغيرة لثلاثة ضيوف، وأربع شقق عائلية كبيرة بغرفتين — انتماء بعض الوحدات إلى هذا المبنى قيد التأكيد. بالكونات تطل على الحديقة، ونوافذ واسعة تطل على الخضرة، وفناء بجدار أصفر — لكل شقة طابعها الخاص.',
     'En la calle Florencia, en Bendiban, CENTRICO 2 ofrece trece apartamentos: refugios para tres huéspedes y cuatro amplios apartamentos familiares de dos dormitorios — la asignación de algunas unidades a este edificio está por confirmar. Balcones frente al jardín, ventanales frente al verde, patio de pared amarilla — cada apartamento tiene su carácter.',),
    heroPhoto: '/media/units/centrico-16-1.jpg',
    heroUnitSlug: 'centrico-16',
    cardPhoto: '/media/units/centrico-17-2.jpg',
  },
};

export function buildingEditorial(slug: string): BuildingEditorial | null {
  return BUILDING_EDITORIAL[slug] ?? null;
}

/* ------------------------------------------------------------ shared copy */
export const LUX = {
  exploreApartments: tri('Explorer nos appartements', 'Explore Our Apartments', 'اكتشفوا شققنا', 'Explorar nuestros apartamentos'),
  discoverCentrico: tri('Découvrir CENTRICO', 'Discover CENTRICO', 'اكتشفوا سنتريكو', 'Descubrir CENTRICO'),
  heroProofDate: tri(
    'Notes Booking.com relevées le 11/12/2026 · notes Airbnb relevées le 13/12/2026',
    'Booking.com ratings checked on 11 Dec 2026 · Airbnb ratings checked on 13 Dec 2026',
    'تقييمات Booking.com تم التحقق منها في 11/12/2026 · تقييمات Airbnb تم التحقق منها في 13/12/2026',
   'Valoraciones de Booking.com consultadas el 11/12/2026 · valoraciones de Airbnb consultadas el 13/12/2026',),
  galleryEyebrow: tri('En images', 'In pictures', 'بالصور', 'En imágenes'),
  galleryTitleA: tri('La maison,', 'The house,', 'البيت،', 'La casa,'),
  galleryTitleB: tri('en vraie lumière', 'in real light', 'في ضوء حقيقي', 'con luz real'),
  galleryLead: tri(
    'Uniquement des photos réelles de nos appartements — chaque image est légendée avec sa pièce et son appartement.',
    'Only real photos of our apartments — every image is captioned with its room and apartment.',
    'صور حقيقية لشققنا فقط — كل صورة مرفقة بتعليق يذكر غرفتها وشقتها.',
   'Solo fotos reales de nuestros apartamentos — cada imagen lleva su pie con la estancia y el apartamento.',),
  viewAllPhotos: tri('Voir toutes les photos', 'View all photos', 'عرض كل الصور', 'Ver todas las fotos'),
  zoomIn: tri('Zoomer', 'Zoom in', 'تكبير', 'Ampliar'),
  zoomOut: tri('Dézoomer', 'Zoom out', 'تصغير', 'Reducir'),
  fullscreen: tri('Plein écran', 'Full screen', 'ملء الشاشة', 'Pantalla completa'),
  playVideo: tri('Lire la vidéo', 'Play the video', 'تشغيل الفيديو', 'Reproducir el vídeo'),
  loadMap: tri('Afficher la carte', 'Show the map', 'عرض الخريطة', 'Mostrar el mapa'),
  mapPrivacy: tri(
    'La carte Google Maps ne se charge qu’à votre demande.',
    'The Google map only loads when you ask for it.',
    'لا تُحمَّل خريطة Google إلا عند طلبكم.',
   'El mapa de Google solo se carga cuando usted lo pide.',),
  storyEyebrow: tri('Le caractère', 'The character', 'الطابع', 'El carácter'),
  detailsTitle: tri('Détails de l’appartement', 'Apartment details', 'تفاصيل الشقة', 'Detalles del apartamento'),
  bestForLabel: tri('Idéal pour', 'Best for', 'مثالية لـ', 'Ideal para'),
  toConfirm: tri('à confirmer', 'to be confirmed', 'قيد التأكيد', 'por confirmar'),
  guests: tri('Voyageurs', 'Guests', 'الضيوف', 'Huéspedes'),
  bedrooms: tri('Chambres', 'Bedrooms', 'غرف النوم', 'Dormitorios'),
  beds: tri('Couchages', 'Beds', 'الأسرّة', 'Camas'),
  bathrooms: tri('Salles de bain', 'Bathrooms', 'الحمامات', 'Baños'),
  surface: tri('Surface', 'Surface', 'المساحة', 'Superficie'),
  floor: tri('Étage', 'Floor', 'الطابق', 'Planta'),
  terrace: tri('Terrasse', 'Terrace', 'التراس', 'Terraza'),
  yes: tri('Oui', 'Yes', 'نعم', 'Sí'),
  buildingGalleryTitle: tri('L’adresse en images', 'The address in pictures', 'العنوان بالصور', 'La dirección en imágenes'),
  buildingGalleryLead: tri(
    'Photos réelles des appartements de cette adresse uniquement.',
    'Real photos from this address’s apartments only.',
    'صور حقيقية من شقق هذا العنوان فقط.',
   'Fotos reales únicamente de los apartamentos de esta dirección.',),
  apartmentsCount: tri('{n} appartements', '{n} apartments', '{n} شقق', '{n} apartamentos'),
  upToGuests: tri('jusqu’à {n} voyageurs', 'up to {n} guests', 'حتى {n} ضيوف', 'hasta {n} huéspedes'),
  realPhotos: tri('Photos réelles', 'Real photos', 'صور حقيقية', 'Fotos reales'),
  selectedEyebrow: tri('Sélection de la maison', 'The house selection', 'اختيار البيت', 'La selección de la casa'),
  /* gap-closure 2026-12-12 */
  scrollCue: tri('Découvrir', 'Scroll', 'اكتشفوا', 'Descubrir'),
  allRooms: tri('Toutes les pièces', 'All rooms', 'كل الغرف', 'Todas las estancias'),
  roomTour: tri('Visite en images, pièce par pièce', 'A room-by-room photo tour', 'جولة بالصور، غرفة بغرفة', 'Visita en fotos, estancia por estancia'),
  tangierMorocco: tri('Tanger · Maroc', 'Tangier · Morocco', 'طنجة · المغرب', 'Tánger · Marruecos'),
  apartmentChoice: tri('Appartement (optionnel)', 'Apartment (optional)', 'الشقة (اختياري)', 'Apartamento (opcional)'),
  anyApartment: tri('Sans préférence', 'No preference', 'بدون تفضيل', 'Sin preferencia'),
  occasion: tri('Occasion', 'Occasion', 'المناسبة', 'Ocasión'),
  preferredDate: tri('Date souhaitée (optionnel)', 'Preferred date (optional)', 'التاريخ المفضل (اختياري)', 'Fecha deseada (opcional)'),
  arrivalTitle: tri('Préparer votre arrivée', 'Preparing your arrival', 'التحضير لوصولكم', 'Preparar su llegada'),
  balcony: tri('Balcon / terrasse', 'Balcony / terrace', 'البالكون / التراس', 'Balcón / terraza'),
  addressLabel: tri('Adresse', 'Address', 'العنوان', 'Dirección'),
  ratingCheckedShort: tri('relevé le 11/12/2026', 'checked 11 Dec 2026', 'تم التحقق في 11/12/2026', 'consultada el 11/12/2026'),
} as const;

export type LuxKey = keyof typeof LUX;
export function lux(lang: Lang, key: LuxKey): string {
  return LUX[key][lang];
}


/** Specs disputed between Booking/Airbnb (second audit A3): rendered
 *  «à confirmer», never as settled fact, until management confirms. */
export const DISPUTED_SPECS: Record<string, ('bedrooms' | 'beds' | 'surface')[]> = {
  // C12 resolved 2026-12-15 (management relayed: 1BR, double + child bed, Airbnb).
  'centrico-14': ['beds'],
  // C15 beds: 3 shown as fact vs 2 + sofa-bed in sources (audit 2026-12-12).
  'centrico-15': ['beds'],
  // C2 surface: 70 m² (individual page) vs 45 m² (grouped page).
  'centrico-2': ['surface'],
  // 2026-12-15 reconciliation: Booking-side mirrors say 1BR for C10
  // (Airbnb/site 2BR) — à confirmer. C8 resolved 2026-12-15
  // (management relayed Booking: 1BR / 2 beds / 45 m²).
  'centrico-10': ['bedrooms'],
};

/** Units whose photos/docs show a balcony/patio but has_terrace is not
 *  confirmed in the DB (second audit A2): show «à confirmer», not silence. */
/** Units whose building assignment is provisional (2026-12-13):
 *  guest copy must not present Bendiban as confirmed fact for them. */
export const BUILDING_TO_CONFIRM = new Set([
  'centrico-6', 'centrico-7', 'centrico-8', 'centrico-10', 'centrico-11',
]);

export const BALCONY_TO_CONFIRM = new Set([
  'centrico-1', 'centrico-2', 'centrico-5', 'centrico-12',
  'centrico-14', 'centrico-16', 'centrico-17',
  // 2026-12-13 units: balcony/patio listed or photographed, has_terrace
  // unconfirmed (C6: mirror-only mention).
  'centrico-6', 'centrico-7', 'centrico-8',
  'centrico-10', 'centrico-11', 'centrico-13',
]);
