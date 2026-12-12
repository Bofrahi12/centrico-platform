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
const tri = (fr: string, en: string, ar: string): Tri => ({ fr, en, ar });

/* ------------------------------------------------------------------ rooms */
export type RoomKey =
  | 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'terrace' | 'entrance' | 'other';

export const ROOM_LABELS: Record<RoomKey, Tri> = {
  living: tri('Séjour', 'Living room', 'الصالون'),
  bedroom: tri('Chambre', 'Bedroom', 'غرفة النوم'),
  kitchen: tri('Cuisine', 'Kitchen', 'المطبخ'),
  bathroom: tri('Salle de bain', 'Bathroom', 'الحمام'),
  terrace: tri('Terrasse / balcon', 'Terrace / balcony', 'التراس / البالكون'),
  entrance: tri('Entrée & bâtiment', 'Entrance & building', 'المدخل والمبنى'),
  other: tri('Espace de vie', 'Living space', 'فضاء المعيشة'),
};

/** Room classification per photo file number, from docs/units/*.md tables
 *  (visual classification confirmed 2026-12-11). Key = unit slug. */
export const PHOTO_ROOMS: Record<string, Record<number, RoomKey>> = {
  'centrico-1': { 1: 'living', 2: 'terrace', 3: 'entrance', 4: 'bedroom', 5: 'bedroom', 6: 'bathroom', 7: 'kitchen', 8: 'living' },
  'centrico-2': { 1: 'living', 2: 'terrace', 3: 'bedroom', 4: 'bedroom', 5: 'entrance', 6: 'bathroom', 7: 'kitchen', 8: 'other', 9: 'living', 10: 'other', 11: 'entrance', 12: 'terrace' },
  'centrico-3': { 1: 'living', 2: 'bedroom', 4: 'living', 5: 'bedroom', 6: 'kitchen', 7: 'bathroom', 8: 'kitchen' },
  'centrico-4': { 1: 'living', 2: 'terrace', 3: 'bedroom', 4: 'kitchen', 5: 'bathroom', 6: 'bedroom', 8: 'living' },
  'centrico-5': { 1: 'kitchen', 2: 'living', 3: 'bedroom', 4: 'kitchen', 5: 'terrace', 6: 'kitchen', 7: 'bedroom', 8: 'bedroom' },
  'centrico-9': { 1: 'living', 2: 'other', 3: 'bathroom', 4: 'living', 5: 'kitchen', 6: 'bedroom', 7: 'entrance', 8: 'entrance' },
  'centrico-12': { 1: 'terrace', 2: 'living', 3: 'kitchen', 4: 'bedroom', 5: 'bathroom', 6: 'bedroom', 7: 'kitchen', 8: 'kitchen' },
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
    ),
    story: tri(
      '70 m², deux chambres et un séjour ouvert sur la cuisine : Centrico 1 est pensé pour vivre à plusieurs, jusqu’à cinq voyageurs. Le balcon photographié accueille deux fauteuils face à la rue, et la chambre aux lits jumeaux complète la chambre double — une configuration rare pour les familles comme pour les séjours entre amis.',
      '70 m², two bedrooms and a living room opening onto the kitchen: Centrico 1 is made for living together, for up to five guests. The photographed balcony seats two facing the street, and the twin bedroom complements the double room — a layout families and friends alike will appreciate.',
      '70 مترًا مربعًا وغرفتا نوم وصالون مفتوح على المطبخ: صُممت سنتريكو 1 للعيش الجماعي، وتتسع لما يصل إلى خمسة ضيوف. يستقبل البالكون الظاهر في الصور كرسيين يطلان على الشارع، وتكمل غرفة السريرين المنفصلين الغرفة المزدوجة — توزيع يناسب العائلات والأصدقاء على حد سواء.',
    ),
    bestFor: tri('Familles et groupes jusqu’à 5 voyageurs', 'Families and groups of up to 5 guests', 'العائلات والمجموعات حتى 5 ضيوف'),
  },
  'centrico-2': {
    accent: '#6e6250',
    character: tri(
      'Deux chambres, un coin bureau et le balcon la nuit.',
      'Two bedrooms, a work corner and the balcony by night.',
      'غرفتا نوم وركن للعمل والبالكون ليلًا.',
    ),
    story: tri(
      'Au troisième étage d’Idrissia, Centrico 2 déploie deux chambres pour cinq voyageurs. Ses photos montrent un coin bureau dédié — précieux pour travailler au calme — et un balcon photographié à la tombée de la nuit, face aux lumières de la ville.',
      'On Idrissia’s third floor, Centrico 2 offers two bedrooms for five guests. Its photos show a dedicated work corner — precious for working in peace — and a balcony photographed at nightfall, facing the city lights.',
      'في الطابق الثالث بالإدريسية، تقدم سنتريكو 2 غرفتي نوم لخمسة ضيوف. تُظهر صورها ركنًا مخصصًا للعمل — مثاليًا للعمل بهدوء — وبالكونًا مصورًا عند حلول الليل، في مواجهة أضواء المدينة.',
    ),
    bestFor: tri('Séjours en famille ou télétravail à Tanger', 'Family stays or working from Tangier', 'الإقامات العائلية أو العمل عن بُعد من طنجة'),
  },
  'centrico-3': {
    accent: '#7c6a52',
    character: tri(
      'Le deux-chambres du quatrième étage, le plus commenté.',
      'The fourth-floor two-bedroom, the most reviewed.',
      'شقة الطابق الرابع بغرفتين، الأكثر تقييمًا.',
    ),
    story: tri(
      '70 m², deux chambres, cinq voyageurs : Centrico 3 partage l’ampleur des appartements d’Idrissia, au quatrième étage (escaliers, sans ascenseur signalé). C’est l’appartement qui compte le plus d’avis Airbnb de la collection — l’expérience des voyageurs y parle d’elle-même.',
      '70 m², two bedrooms, five guests: Centrico 3 shares the generosity of the Idrissia apartments, on the fourth floor (stairs, no lift reported). It is the most-reviewed apartment of the collection on Airbnb — guest experience speaks for itself.',
      '70 مترًا مربعًا وغرفتا نوم وخمسة ضيوف: تشارك سنتريكو 3 رحابة شقق الإدريسية، في الطابق الرابع (سلالم، دون مصعد مُعلن). وهي الشقة الأكثر تقييمًا في المجموعة على Airbnb — تجربة الضيوف تتحدث عن نفسها.',
    ),
    bestFor: tri('Familles et groupes jusqu’à 5 voyageurs', 'Families and groups of up to 5 guests', 'العائلات والمجموعات حتى 5 ضيوف'),
  },
  'centrico-4': {
    accent: '#96683a',
    character: tri(
      'La terrasse du cinquième étage, signature d’Idrissia.',
      'The fifth-floor terrace, Idrissia’s signature.',
      'تراس الطابق الخامس، بصمة الإدريسية.',
    ),
    story: tri(
      'Centrico 4 est l’appartement-terrasse de la maison : au cinquième étage, une longue terrasse court le long du séjour au plafond de bois. 70 m², deux chambres et cinq voyageurs — le matin dehors, le soir dans un séjour qui garde la chaleur du bois.',
      'Centrico 4 is the house’s terrace apartment: on the fifth floor, a long terrace runs alongside the wood-ceilinged living room. 70 m², two bedrooms and five guests — mornings outside, evenings in a living room warmed by timber.',
      'سنتريكو 4 هي شقة التراس في البيت: في الطابق الخامس، يمتد تراس طويل بمحاذاة الصالون ذي السقف الخشبي. 70 مترًا مربعًا وغرفتا نوم وخمسة ضيوف — صباحات في الخارج، وأمسيات في صالون يحتفظ بدفء الخشب.',
    ),
    bestFor: tri('Amoureux des terrasses, jusqu’à 5 voyageurs', 'Terrace lovers, up to 5 guests', 'عشاق التراسات، حتى 5 ضيوف'),
  },
  'centrico-5': {
    accent: '#b07d2b',
    character: tri(
      'Le pied-à-terre lumineux de Bendiban, patio jaune à l’appui.',
      'Bendiban’s bright pied-à-terre, with its yellow patio.',
      'شقة بندبان المشرقة، بفنائها الأصفر.',
    ),
    story: tri(
      '50 m² au deuxième étage de Bendiban : un séjour à la banquette d’angle ouvert par une porte vitrée, une cuisine où la bouilloire et la machine à café attendent sur le plan de travail, et ce patio intérieur au mur jaune, photographié avec ses deux chaises. Un cocon pour trois voyageurs, au cœur de la ville.',
      '50 m² on Bendiban’s second floor: a corner-sofa living room opening through a glass door, a kitchen where kettle and coffee machine wait on the counter, and that inner patio with its yellow wall, photographed with its two chairs. A cocoon for three guests, in the heart of the city.',
      '50 مترًا مربعًا في الطابق الثاني ببندبان: صالون بأريكة زاوية ينفتح بباب زجاجي، ومطبخ تنتظر فيه الغلاية وآلة القهوة على سطح العمل، وذلك الفناء الداخلي بجدار أصفر، مصورًا بكرسييه. ملاذ دافئ لثلاثة ضيوف، في قلب المدينة.',
    ),
    bestFor: tri('Couples et séjours à trois', 'Couples and stays for three', 'الأزواج والإقامات لثلاثة أشخاص'),
  },
  'centrico-9': {
    accent: '#3f6b62',
    character: tri(
      'Le séjour au canapé vert d’eau, esprit atelier.',
      'The living room with the sea-green sofa, atelier spirit.',
      'الصالون ذو الأريكة الخضراء المزرقة، بروح المشغل.',
    ),
    story: tri(
      'Centrico 9 se reconnaît à son séjour : un canapé vert d’eau, la cuisine en arrière-plan, et ce mur de télévision qui structure l’espace. Une chambre, trois voyageurs, au deuxième étage de Bendiban — l’adresse des séjours simples et soignés.',
      'Centrico 9 is recognised by its living room: a sea-green sofa, the kitchen behind, and a television wall that structures the space. One bedroom, three guests, on Bendiban’s second floor — the address for simple, well-kept stays.',
      'تُعرَف سنتريكو 9 بصالونها: أريكة خضراء مزرقة، والمطبخ في الخلف، وجدار تلفاز ينظم الفضاء. غرفة نوم واحدة وثلاثة ضيوف، في الطابق الثاني ببندبان — عنوان الإقامات البسيطة والمتقنة.',
    ),
    bestFor: tri('Couples et séjours à trois', 'Couples and stays for three', 'الأزواج والإقامات لثلاثة أشخاص'),
  },
  'centrico-12': {
    accent: '#5d7350',
    character: tri(
      'Le balcon face au jardin, pour trois voyageurs.',
      'The balcony facing the garden, for three guests.',
      'البالكون المطل على الحديقة، لثلاثة ضيوف.',
    ),
    story: tri(
      'La première photo de Centrico 12 dit l’essentiel : deux fauteuils sur le balcon, face au jardin et à la ville. À l’intérieur, un séjour à la banquette d’angle et une cuisine avec table de repas pour trois voyageurs, à Bendiban.',
      'Centrico 12’s first photo says it all: two armchairs on the balcony, facing the garden and the city. Inside, a corner-sofa living room and a kitchen with a dining table for three guests, in Bendiban.',
      'تقول الصورة الأولى لسنتريكو 12 كل شيء: كرسيان على البالكون، في مواجهة الحديقة والمدينة. وفي الداخل، صالون بأريكة زاوية ومطبخ بطاولة طعام لثلاثة ضيوف، في بندبان.',
    ),
    bestFor: tri('Couples et séjours à trois', 'Couples and stays for three', 'الأزواج والإقامات لثلاثة أشخاص'),
  },
  'centrico-14': {
    accent: '#66755a',
    character: tri(
      'Séjour d’angle et balcon jardin, à Bendiban.',
      'Corner living room and garden balcony, in Bendiban.',
      'صالون زاوية وبالكون على الحديقة، في بندبان.',
    ),
    story: tri(
      'Centrico 14 s’ouvre sur son balcon — deux fauteuils face au jardin — puis sur un séjour généreux à la banquette d’angle, ouvert sur la cuisine. Trois voyageurs y trouvent l’équilibre entre dehors et dedans, au cœur de Bendiban.',
      'Centrico 14 opens onto its balcony — two armchairs facing the garden — then onto a generous corner-sofa living room, open to the kitchen. Three guests find the balance between outside and in, in the heart of Bendiban.',
      'تنفتح سنتريكو 14 على بالكونها — كرسيان في مواجهة الحديقة — ثم على صالون واسع بأريكة زاوية، مفتوح على المطبخ. يجد ثلاثة ضيوف التوازن بين الخارج والداخل، في قلب بندبان.',
    ),
    bestFor: tri('Couples et séjours à trois', 'Couples and stays for three', 'الأزواج والإقامات لثلاثة أشخاص'),
  },
  'centrico-15': {
    accent: '#8c5a44',
    character: tri(
      'Le compact bien pensé : 40 m² à Bendiban.',
      'The well-thought compact: 40 m² in Bendiban.',
      'الشقة المدمجة المدروسة: 40 مترًا مربعًا في بندبان.',
    ),
    story: tri(
      '40 m² au deuxième étage de Bendiban, et tout y est : séjour à la banquette d’angle, cuisine avec table de repas, chambre double. Centrico 15 prouve qu’un petit appartement peut être un grand séjour.',
      '40 m² on Bendiban’s second floor, and everything is there: corner-sofa living room, kitchen with dining table, double bedroom. Centrico 15 proves a small apartment can make a great stay.',
      '40 مترًا مربعًا في الطابق الثاني ببندبان، وكل شيء موجود: صالون بأريكة زاوية، ومطبخ بطاولة طعام، وغرفة مزدوجة. تثبت سنتريكو 15 أن الشقة الصغيرة يمكن أن تصنع إقامة كبيرة.',
    ),
    bestFor: tri('Séjours à trois, en toute simplicité', 'Stays for three, in all simplicity', 'إقامات لثلاثة أشخاص، بكل بساطة'),
  },
  'centrico-16': {
    accent: '#4e7052',
    character: tri(
      'Les grandes baies vitrées face au vert.',
      'Wide picture windows facing the green.',
      'النوافذ الواسعة المطلة على الخضرة.',
    ),
    story: tri(
      'Centrico 16 est l’appartement-lumière de Bendiban : des baies vitrées d’angle ouvrent le séjour sur la verdure, et le balcon photographié prolonge cette vue avec sa table et ses deux chaises. Une chambre, trois voyageurs, au deuxième étage.',
      'Centrico 16 is Bendiban’s apartment of light: corner picture windows open the living room onto the greenery, and the photographed balcony extends that view with its table and two chairs. One bedroom, three guests, on the second floor.',
      'سنتريكو 16 هي شقة الضوء في بندبان: نوافذ زاوية واسعة تفتح الصالون على الخضرة، ويطيل البالكون المصور هذا المنظر بطاولته وكرسييه. غرفة نوم واحدة وثلاثة ضيوف، في الطابق الثاني.',
    ),
    bestFor: tri('Amoureux de lumière, jusqu’à 3 voyageurs', 'Light lovers, up to 3 guests', 'عشاق الضوء، حتى 3 ضيوف'),
  },
  'centrico-17': {
    accent: '#a06a3c',
    character: tri(
      'Le grand appartement de Bendiban, balcon au couchant.',
      'Bendiban’s large apartment, balcony at sunset.',
      'شقة بندبان الكبيرة، بالكون عند الغروب.',
    ),
    story: tri(
      '65 m², deux chambres, cinq voyageurs : Centrico 17 est le grand format de Bendiban. Son balcon photographié au couchant, face à la ville, et sa chambre aux lits jumeaux en font l’adresse des familles qui veulent Bendiban sans renoncer à l’espace.',
      '65 m², two bedrooms, five guests: Centrico 17 is Bendiban’s large format. Its balcony photographed at sunset, facing the city, and its twin bedroom make it the address for families who want Bendiban without giving up space.',
      '65 مترًا مربعًا وغرفتا نوم وخمسة ضيوف: سنتريكو 17 هي الصيغة الكبيرة في بندبان. بالكونها المصور عند الغروب، في مواجهة المدينة، وغرفتها ذات السريرين المنفصلين يجعلانها عنوان العائلات التي تريد بندبان دون التخلي عن المساحة.',
    ),
    bestFor: tri('Familles et groupes jusqu’à 5 voyageurs', 'Families and groups of up to 5 guests', 'العائلات والمجموعات حتى 5 ضيوف'),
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
    district: tri('Idrissia', 'Idrissia', 'الإدريسية'),
    character: tri(
      'La résidence — quatre grands deux-chambres.',
      'The residence — four generous two-bedrooms.',
      'الإقامة — أربع شقق واسعة بغرفتين.',
    ),
    intro: tri(
      'Avenue Tarik Ibn Ziad, à Idrissia, CENTRICO 1 réunit quatre grands appartements, chacun avec deux chambres pour cinq voyageurs. C’est l’adresse des familles et des séjours qui prennent leur temps — jusqu’à la terrasse du cinquième étage, signature de la maison.',
      'On Avenue Tarik Ibn Ziad, in Idrissia, CENTRICO 1 brings together four generous apartments, each with two bedrooms for five guests. It is the address for families and unhurried stays — up to the fifth-floor terrace, the house’s signature.',
      'في شارع طارق بن زياد، بالإدريسية، تجمع سنتريكو 1 أربع شقق واسعة، كل منها بغرفتي نوم لخمسة ضيوف. إنها عنوان العائلات والإقامات على مهل — حتى تراس الطابق الخامس، بصمة البيت.',
    ),
    heroPhoto: '/media/units/centrico-4-2.jpg',
    heroUnitSlug: 'centrico-4',
    cardPhoto: '/media/units/centrico-4-1.jpg',
  },
  'centrico-2': {
    accent: '#4e7052',
    district: tri('Bendiban', 'Bendiban', 'بندبان'),
    character: tri(
      'La collection pied-à-terre — sept appartements à taille humaine.',
      'The pied-à-terre collection — seven human-scale apartments.',
      'مجموعة الشقق الصغيرة الأنيقة — سبع شقق على مقاس الإنسان.',
    ),
    intro: tri(
      'Rue Florencia, à Bendiban, CENTRICO 2 décline sept appartements : des pieds-à-terre d’une chambre pour trois voyageurs, et un grand deux-chambres de 65 m². Balcons face au jardin, baies vitrées face au vert, patio au mur jaune — chaque appartement y a son caractère.',
      'On Rue Florencia, in Bendiban, CENTRICO 2 offers seven apartments: one-bedroom pieds-à-terre for three guests, and one large 65 m² two-bedroom. Balconies facing the garden, picture windows facing the green, a yellow-walled patio — every apartment has its own character.',
      'في شارع فلورنسيا، ببندبان، تقدم سنتريكو 2 سبع شقق: شقق صغيرة بغرفة واحدة لثلاثة ضيوف، وشقة كبيرة بغرفتين بمساحة 65 مترًا مربعًا. بالكونات تطل على الحديقة، ونوافذ واسعة تطل على الخضرة، وفناء بجدار أصفر — لكل شقة طابعها الخاص.',
    ),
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
  exploreApartments: tri('Explorer nos appartements', 'Explore Our Apartments', 'اكتشفوا شققنا'),
  discoverCentrico: tri('Découvrir CENTRICO', 'Discover CENTRICO', 'اكتشفوا سنتريكو'),
  heroProofDate: tri(
    'Notes publiques relevées le 11/12/2026',
    'Public ratings checked on 11 Dec 2026',
    'تقييمات منشورة تم التحقق منها في 11/12/2026',
  ),
  galleryEyebrow: tri('En images', 'In pictures', 'بالصور'),
  galleryTitleA: tri('La maison,', 'The house,', 'البيت،'),
  galleryTitleB: tri('en vraie lumière', 'in real light', 'في ضوء حقيقي'),
  galleryLead: tri(
    'Uniquement des photos réelles de nos appartements — chaque image est légendée avec sa pièce et son appartement.',
    'Only real photos of our apartments — every image is captioned with its room and apartment.',
    'صور حقيقية لشققنا فقط — كل صورة مرفقة بتعليق يذكر غرفتها وشقتها.',
  ),
  viewAllPhotos: tri('Voir toutes les photos', 'View all photos', 'عرض كل الصور'),
  zoomIn: tri('Zoomer', 'Zoom in', 'تكبير'),
  zoomOut: tri('Dézoomer', 'Zoom out', 'تصغير'),
  fullscreen: tri('Plein écran', 'Full screen', 'ملء الشاشة'),
  playVideo: tri('Lire la vidéo', 'Play the video', 'تشغيل الفيديو'),
  loadMap: tri('Afficher la carte', 'Show the map', 'عرض الخريطة'),
  mapPrivacy: tri(
    'La carte Google Maps ne se charge qu’à votre demande.',
    'The Google map only loads when you ask for it.',
    'لا تُحمَّل خريطة Google إلا عند طلبكم.',
  ),
  storyEyebrow: tri('Le caractère', 'The character', 'الطابع'),
  detailsTitle: tri('Détails de l’appartement', 'Apartment details', 'تفاصيل الشقة'),
  bestForLabel: tri('Idéal pour', 'Best for', 'مثالية لـ'),
  toConfirm: tri('à confirmer', 'to be confirmed', 'قيد التأكيد'),
  guests: tri('Voyageurs', 'Guests', 'الضيوف'),
  bedrooms: tri('Chambres', 'Bedrooms', 'غرف النوم'),
  beds: tri('Couchages', 'Beds', 'الأسرّة'),
  bathrooms: tri('Salles de bain', 'Bathrooms', 'الحمامات'),
  surface: tri('Surface', 'Surface', 'المساحة'),
  floor: tri('Étage', 'Floor', 'الطابق'),
  terrace: tri('Terrasse', 'Terrace', 'التراس'),
  yes: tri('Oui', 'Yes', 'نعم'),
  buildingGalleryTitle: tri('L’adresse en images', 'The address in pictures', 'العنوان بالصور'),
  buildingGalleryLead: tri(
    'Photos réelles des appartements de cette adresse uniquement.',
    'Real photos from this address’s apartments only.',
    'صور حقيقية من شقق هذا العنوان فقط.',
  ),
  apartmentsCount: tri('{n} appartements', '{n} apartments', '{n} شقق'),
  upToGuests: tri('jusqu’à {n} voyageurs', 'up to {n} guests', 'حتى {n} ضيوف'),
  realPhotos: tri('Photos réelles', 'Real photos', 'صور حقيقية'),
  selectedEyebrow: tri('Sélection de la maison', 'The house selection', 'اختيار البيت'),
  /* gap-closure 2026-12-12 */
  scrollCue: tri('Découvrir', 'Scroll', 'اكتشفوا'),
  allRooms: tri('Toutes les pièces', 'All rooms', 'كل الغرف'),
  roomTour: tri('Visite en images, pièce par pièce', 'A room-by-room photo tour', 'جولة بالصور، غرفة بغرفة'),
  tangierMorocco: tri('Tanger · Maroc', 'Tangier · Morocco', 'طنجة · المغرب'),
  apartmentChoice: tri('Appartement (optionnel)', 'Apartment (optional)', 'الشقة (اختياري)'),
  anyApartment: tri('Sans préférence', 'No preference', 'بدون تفضيل'),
  occasion: tri('Occasion', 'Occasion', 'المناسبة'),
  preferredDate: tri('Date souhaitée (optionnel)', 'Preferred date (optional)', 'التاريخ المفضل (اختياري)'),
  arrivalTitle: tri('Préparer votre arrivée', 'Preparing your arrival', 'التحضير لوصولكم'),
  balcony: tri('Balcon / terrasse', 'Balcony / terrace', 'البالكون / التراس'),
  addressLabel: tri('Adresse', 'Address', 'العنوان'),
} as const;

export type LuxKey = keyof typeof LUX;
export function lux(lang: Lang, key: LuxKey): string {
  return LUX[key][lang];
}


/** Specs disputed between Booking/Airbnb (second audit A3): rendered
 *  «à confirmer», never as settled fact, until management confirms. */
export const DISPUTED_SPECS: Record<string, ('bedrooms' | 'beds' | 'surface')[]> = {
  'centrico-12': ['bedrooms', 'beds'],
  'centrico-14': ['beds'],
  // C15 beds: 3 shown as fact vs 2 + sofa-bed in sources (audit 2026-12-12).
  'centrico-15': ['beds'],
  // C2 surface: 70 m² (individual page) vs 45 m² (grouped page).
  'centrico-2': ['surface'],
};

/** Units whose photos/docs show a balcony/patio but has_terrace is not
 *  confirmed in the DB (second audit A2): show «à confirmer», not silence. */
export const BALCONY_TO_CONFIRM = new Set([
  'centrico-1', 'centrico-2', 'centrico-5', 'centrico-12',
  'centrico-14', 'centrico-16', 'centrico-17',
]);
