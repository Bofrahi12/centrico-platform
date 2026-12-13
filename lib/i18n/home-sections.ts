// Homepage gap sections (Ultimate 2026-12-12): featured apartments,
// Tangier guide teaser, guest experiences. Copy in FR/AR/EN/ES.
// Honesty rule: guest experiences are ONLY the sourced platform ratings
// (components/format RATINGS, checked 11/12/2026) — no invented quotes,
// no aggregate house rating.
import type { Lang } from './index';

export interface HomeSectionsCopy {
  featuredEyebrow: string;
  featuredTitleA: string;
  featuredTitleB: string;
  featuredLead: string;
  featuredNote: string;
  guideEyebrow: string;
  guideTitleA: string;
  guideTitleB: string;
  guideLead: string;
  guideCardTitle: string;
  guideCardText: string;
  compareCardTitle: string;
  compareCardText: string;
  guideCta: string;
  landingsLabel: string;
  experiencesEyebrow: string;
  experiencesTitleA: string;
  experiencesTitleB: string;
  experiencesLead: string;
  experiencesNote: string;
}

export const HOME_SECTIONS: Record<Lang, HomeSectionsCopy> = {
  fr: {
    featuredEyebrow: 'Sélection de la maison',
    featuredTitleA: 'Nos appartements',
    featuredTitleB: 'en vedette',
    featuredLead:
      'Quatre adresses dans l’adresse : la terrasse signature d’Idrissia, le grand format de Bendiban, le patio jaune et le grand deux-chambres familial. Photos réelles, notes sourcées quand elles existent.',
    featuredNote:
      'La collection complète — dix-sept appartements — se parcourt juste en dessous, avec filtres et tri.',
    guideEyebrow: 'Guide local',
    guideTitleA: 'Tanger, avant',
    guideTitleB: 'de réserver',
    guideLead:
      'Médina et kasbah, corniche, cap Spartel et grottes d’Hercule : nos repères pour organiser le séjour, et la comparaison honnête de nos deux quartiers pour choisir la bonne adresse.',
    guideCardTitle: 'Guide de Tanger',
    guideCardText:
      'Les lieux qui comptent, le rythme de la ville et comment choisir un appartement meublé pour le séjour.',
    compareCardTitle: 'Idrissia ou Bendiban ?',
    compareCardText:
      'Quatre grands deux-chambres pour cinq voyageurs, ou neuf pieds-à-terre et quatre grands familiaux : le choix selon votre voyage.',
    guideCta: 'Lire le guide',
    landingsLabel: 'Choisir selon votre séjour',
    experiencesEyebrow: 'Expériences voyageurs',
    experiencesTitleA: 'Ce que nos voyageurs',
    experiencesTitleB: 'ont noté',
    experiencesLead:
      'Pas de témoignages inventés : uniquement les notes publiques de nos annonces Booking.com et Airbnb, avec leur source, leur nombre d’avis et leur date de relevé.',
    experiencesNote:
      'Chaque note appartient à l’appartement indiqué, jamais à la maison entière. Vérifiez-les sur la plateforme de votre choix.',
  },
  en: {
    featuredEyebrow: 'The house selection',
    featuredTitleA: 'Our featured',
    featuredTitleB: 'apartments',
    featuredLead:
      'Four addresses within the address: Idrissia’s signature terrace, Bendiban’s large format, the yellow patio and the generous family two-bedroom. Real photos, sourced ratings where they exist.',
    featuredNote:
      'The full collection — seventeen apartments — follows just below, with filters and sorting.',
    guideEyebrow: 'Local guide',
    guideTitleA: 'Tangier, before',
    guideTitleB: 'you book',
    guideLead:
      'Medina and kasbah, corniche, Cap Spartel and the Hercules Caves: our landmarks for planning the stay, plus the honest comparison of our two districts to choose the right address.',
    guideCardTitle: 'Tangier guide',
    guideCardText:
      'The places that matter, the rhythm of the city and how to choose a furnished apartment for the stay.',
    compareCardTitle: 'Idrissia or Bendiban?',
    compareCardText:
      'Four generous two-bedrooms for five guests, or nine pieds-à-terre and four large family apartments: the choice depends on your trip.',
    guideCta: 'Read the guide',
    landingsLabel: 'Choose by your stay',
    experiencesEyebrow: 'Guest experiences',
    experiencesTitleA: 'What our guests',
    experiencesTitleB: 'rated',
    experiencesLead:
      'No invented testimonials: only the public ratings of our Booking.com and Airbnb listings, with their source, review count and check date.',
    experiencesNote:
      'Each rating belongs to the apartment named, never to the house as a whole. Verify them on the platform of your choice.',
  },
  ar: {
    featuredEyebrow: 'اختيار البيت',
    featuredTitleA: 'شققنا',
    featuredTitleB: 'المميزة',
    featuredLead:
      'أربعة عناوين داخل العنوان: تراس الإدريسية البصمة، والصيغة الكبيرة في بندبان، والفناء الأصفر، والشقة العائلية الواسعة بغرفتين. صور حقيقية وتقييمات موثقة المصدر حيث توجد.',
    featuredNote:
      'المجموعة الكاملة — سبع عشرة شقة — تأتي مباشرة في الأسفل، مع عوامل التصفية والترتيب.',
    guideEyebrow: 'دليل محلي',
    guideTitleA: 'طنجة، قبل',
    guideTitleB: 'الحجز',
    guideLead:
      'المدينة القديمة والقصبة، الكورنيش، رأس سبارطيل ومغارة هرقل: معالمنا لتنظيم الإقامة، والمقارنة الصادقة بين حيّينا لاختيار العنوان المناسب.',
    guideCardTitle: 'دليل طنجة',
    guideCardText:
      'الأماكن التي تهم، وإيقاع المدينة، وكيف تختارون شقة مفروشة للإقامة.',
    compareCardTitle: 'الإدريسية أم بندبان؟',
    compareCardText:
      'أربع شقق واسعة بغرفتين لخمسة ضيوف، أو تسع شقق صغيرة وأربع شقق عائلية كبيرة: الاختيار حسب رحلتكم.',
    guideCta: 'اقرأوا الدليل',
    landingsLabel: 'اختاروا حسب إقامتكم',
    experiencesEyebrow: 'تجارب الضيوف',
    experiencesTitleA: 'ما قيّمه',
    experiencesTitleB: 'ضيوفنا',
    experiencesLead:
      'لا شهادات مخترعة: فقط التقييمات المنشورة لإعلاناتنا على Booking.com وAirbnb، مع مصدرها وعدد آرائها وتاريخ التحقق منها.',
    experiencesNote:
      'كل تقييم يخص الشقة المذكورة، وليس البيت بأكمله أبدًا. تحققوا منها على المنصة التي تختارونها.',
  },
  es: {
    featuredEyebrow: 'La selección de la casa',
    featuredTitleA: 'Nuestros apartamentos',
    featuredTitleB: 'destacados',
    featuredLead:
      'Cuatro direcciones dentro de la dirección: la terraza firma de Idrissia, el formato grande de Bendiban, el patio amarillo y el amplio apartamento familiar de dos dormitorios. Fotos reales y valoraciones con fuente cuando existen.',
    featuredNote:
      'La colección completa — diecisiete apartamentos — se recorre justo debajo, con filtros y ordenación.',
    guideEyebrow: 'Guía local',
    guideTitleA: 'Tánger, antes',
    guideTitleB: 'de reservar',
    guideLead:
      'Medina y alcazaba, paseo marítimo, cabo Espartel y cuevas de Hércules: nuestros lugares para organizar la estancia, y la comparación honesta de nuestros dos barrios para elegir la dirección adecuada.',
    guideCardTitle: 'Guía de Tánger',
    guideCardText:
      'Los lugares que importan, el ritmo de la ciudad y cómo elegir un apartamento amueblado para la estancia.',
    compareCardTitle: '¿Idrissia o Bendiban?',
    compareCardText:
      'Cuatro amplios apartamentos de dos dormitorios para cinco huéspedes, o nueve refugios y cuatro amplios apartamentos familiares: la elección según su viaje.',
    guideCta: 'Leer la guía',
    landingsLabel: 'Elija según su estancia',
    experiencesEyebrow: 'Experiencias de huéspedes',
    experiencesTitleA: 'Lo que valoraron',
    experiencesTitleB: 'nuestros huéspedes',
    experiencesLead:
      'Sin testimonios inventados: solo las valoraciones públicas de nuestros anuncios de Booking.com y Airbnb, con su fuente, su número de opiniones y su fecha de consulta.',
    experiencesNote:
      'Cada valoración pertenece al apartamento indicado, nunca a la casa entera. Verifíquelas en la plataforma que elija.',
  },
};
