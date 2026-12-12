import type { PolicyDoc } from './policy';
import type { Lang } from './index';

// About CENTRICO (SEO Addendum 2026-12-12): one factual entity page
// for guests and AI/search systems. Only verified facts: two
// addresses, 11 units with their real distribution/capacities,
// booking process, payment on arrival, check-in/out windows, no
// on-site parking, approximate distances, contact numbers. No
// invented history, ratings, prices or landmarks.
export const ABOUT_CENTRICO: Record<Lang, PolicyDoc> = {
  fr: {
    metaTitle: 'À propos de CENTRICO Hospitality à Tanger | CENTRICO',
    metaDescription:
      'CENTRICO Hospitality : 11 appartements meublés à Tanger, à Idrissia et Bendiban. Réservation directe, confirmation par l’administration, paiement à l’arrivée.',
    eyebrow: 'La maison Centrico',
    titleA: 'À propos de',
    titleB: 'CENTRICO Hospitality',
    intro:
      'CENTRICO Hospitality accueille ses voyageurs dans des appartements meublés en location courte durée à Tanger, au Maroc — le confort d’un appartement, avec une réservation directe auprès de la maison, sans intermédiaire.',
    blocks: [
      { h: 'Deux adresses, onze appartements' },
      { p: '[CENTRICO 1 — Idrissia](/proprietes/centrico-1), avenue Tarik Ibn Ziad N°64, réunit quatre appartements de deux chambres pour cinq voyageurs chacun : [Centrico 1](/appartements/centrico-1), [Centrico 2](/appartements/centrico-2), [Centrico 3](/appartements/centrico-3) et [Centrico 4](/appartements/centrico-4), dont la terrasse au cinquième étage est la signature de la maison.' },
      { p: '[CENTRICO 2 — Bendiban](/proprietes/centrico-2), rue Florencia Lt 74, décline sept appartements : des pieds-à-terre d’une chambre pour trois voyageurs — [Centrico 5](/appartements/centrico-5), [Centrico 9](/appartements/centrico-9), [Centrico 12](/appartements/centrico-12), [Centrico 14](/appartements/centrico-14), [Centrico 15](/appartements/centrico-15) et [Centrico 16](/appartements/centrico-16) — plus un grand deux-chambres familial de 65 m² pour cinq voyageurs, [Centrico 17](/appartements/centrico-17). Chaque appartement a ses photos réelles et son caractère propre.' },
      { h: 'Comment réserver en direct' },
      { ul: [
        'Choisissez votre appartement et vérifiez vos dates en ligne, ou écrivez-nous sur WhatsApp.',
        '[Envoyez votre demande de réservation](/reservation) : elle n’est pas confirmée automatiquement.',
        'Notre administration vérifie la disponibilité et vous confirme personnellement.',
        'Vous payez à l’arrivée — aucun prépaiement en ligne n’est demandé.',
      ] },
      { h: 'Bon à savoir avant l’arrivée' },
      { ul: [
        'Arrivée entre 14:00 et 23:00, départ entre 08:00 et 12:00.',
        'Il n’y a pas de parking sur place, ni à Idrissia ni à Bendiban : écrivez-nous avant votre arrivée, nous vous guiderons.',
        'À titre indicatif, l’aéroport de Tanger est à environ 11 km et la plage de Tanger à environ 2,5 km de nos adresses.',
        'Les tarifs affichés sont indicatifs et selon les dates ; le prix définitif est confirmé par l’administration. Quand aucun tarif n’est confirmé, la fiche indique « prix selon les dates ».',
        'Les notes affichées sur les fiches appartements sont des relevés datés des annonces Booking.com et Airbnb de chaque appartement — jamais une note de la maison.',
      ] },
      { h: 'Nous contacter' },
      { p: 'WhatsApp et mobile : **+212 6 60 02 11 17**. Téléphone fixe : **05 39 43 47 40**. Instagram : **@centrico_hospitality_tanger**. Pour comparer nos deux quartiers, lisez [Idrissia ou Bendiban ?](/guide-idrissia-bendiban) ; pour préparer votre séjour, notre [guide de Tanger](/guide-tanger).' },
      { note: 'Réservation directe : demande en ligne ou WhatsApp, confirmation personnelle par l’administration, paiement à l’arrivée.' },
    ],
  },
  en: {
    metaTitle: 'About CENTRICO Hospitality in Tangier | CENTRICO',
    metaDescription:
      'CENTRICO Hospitality: 11 furnished apartments in Tangier, in Idrissia and Bendiban. Direct booking, team confirmation, payment on arrival.',
    eyebrow: 'The Centrico house',
    titleA: 'About',
    titleB: 'CENTRICO Hospitality',
    intro:
      'CENTRICO Hospitality welcomes guests to furnished short-stay apartments in Tangier, Morocco — the comfort of an apartment, booked directly with the house, with no intermediary.',
    blocks: [
      { h: 'Two addresses, eleven apartments' },
      { p: '[CENTRICO 1 — Idrissia](/proprietes/centrico-1), Avenue Tarik Ibn Ziad N°64, brings together four two-bedroom apartments for five guests each: [Centrico 1](/appartements/centrico-1), [Centrico 2](/appartements/centrico-2), [Centrico 3](/appartements/centrico-3) and [Centrico 4](/appartements/centrico-4), whose fifth-floor terrace is the house’s signature.' },
      { p: '[CENTRICO 2 — Bendiban](/proprietes/centrico-2), Rue Florencia Lt 74, offers seven apartments: one-bedroom pieds-à-terre for three guests — [Centrico 5](/appartements/centrico-5), [Centrico 9](/appartements/centrico-9), [Centrico 12](/appartements/centrico-12), [Centrico 14](/appartements/centrico-14), [Centrico 15](/appartements/centrico-15) and [Centrico 16](/appartements/centrico-16) — plus one large 65 m² family two-bedroom for five guests, [Centrico 17](/appartements/centrico-17). Every apartment has its own real photos and character.' },
      { h: 'How direct booking works' },
      { ul: [
        'Choose your apartment and check your dates online, or message us on WhatsApp.',
        '[Send your booking request](/reservation): it is not confirmed automatically.',
        'Our team checks availability and confirms with you personally.',
        'You pay on arrival — no online prepayment is requested.',
      ] },
      { h: 'Good to know before arrival' },
      { ul: [
        'Check-in 14:00–23:00, check-out 08:00–12:00.',
        'There is no on-site parking in Idrissia or Bendiban: message us before arrival and we will guide you.',
        'Indicatively, Tangier airport is about 11 km and Tangier beach about 2.5 km from our addresses.',
        'Displayed rates are indicative and depend on dates; the final price is confirmed by our team. When no rate is confirmed, the page says “price according to dates”.',
        'Ratings on apartment pages are dated snapshots from each apartment’s Booking.com and Airbnb listings — never a house rating.',
      ] },
      { h: 'Contact us' },
      { p: 'WhatsApp and mobile: **+212 6 60 02 11 17**. Landline: **05 39 43 47 40**. Instagram: **@centrico_hospitality_tanger**. To compare our two districts, read [Idrissia or Bendiban?](/guide-idrissia-bendiban); to plan your stay, our [Tangier guide](/guide-tanger).' },
      { note: 'Direct booking: online request or WhatsApp, personal confirmation by our team, payment on arrival.' },
    ],
  },
  ar: {
    metaTitle: 'حول سنتريكو للضيافة في طنجة | CENTRICO',
    metaDescription:
      'سنتريكو للضيافة: 11 شقة مفروشة في طنجة، في الإدريسية وبندبان. حجز مباشر، تأكيد من الإدارة، والدفع عند الوصول.',
    eyebrow: 'بيت سنتريكو',
    titleA: 'حول',
    titleB: 'سنتريكو للضيافة',
    intro:
      'تستقبل سنتريكو للضيافة ضيوفها في شقق مفروشة للإقامة القصيرة في طنجة بالمغرب — راحة الشقة، مع حجز مباشر لدى البيت، دون وسيط.',
    blocks: [
      { h: 'عنوانان، إحدى عشرة شقة' },
      { p: 'تجمع [CENTRICO 1 — الإدريسية](/proprietes/centrico-1)، بشارع طارق بن زياد رقم 64، أربع شقق بغرفتي نوم لخمسة ضيوف لكل منها: [سنتريكو 1](/appartements/centrico-1)، [سنتريكو 2](/appartements/centrico-2)، [سنتريكو 3](/appartements/centrico-3) و[سنتريكو 4](/appartements/centrico-4) التي يشكّل تراسها في الطابق الخامس بصمة البيت.' },
      { p: 'تقدم [CENTRICO 2 — بندبان](/proprietes/centrico-2)، بشارع فلورنسيا رقم 74، سبع شقق: شقق صغيرة بغرفة واحدة لثلاثة ضيوف — [سنتريكو 5](/appartements/centrico-5)، [سنتريكو 9](/appartements/centrico-9)، [سنتريكو 12](/appartements/centrico-12)، [سنتريكو 14](/appartements/centrico-14)، [سنتريكو 15](/appartements/centrico-15) و[سنتريكو 16](/appartements/centrico-16) — إضافة إلى شقة عائلية كبيرة بغرفتين بمساحة 65 مترًا مربعًا لخمسة ضيوف، [سنتريكو 17](/appartements/centrico-17). لكل شقة صورها الحقيقية وطابعها الخاص.' },
      { h: 'كيف يعمل الحجز المباشر' },
      { ul: [
        'اختاروا شقتكم وتحققوا من تواريخكم عبر الإنترنت، أو راسلونا عبر واتساب.',
        '[أرسلوا طلب الحجز](/reservation): لا يُؤكَّد تلقائيًا.',
        'تتحقق الإدارة من التوفر وتؤكد لكم شخصيًا.',
        'تدفعون عند الوصول — لا يُطلب أي دفع مسبق عبر الإنترنت.',
      ] },
      { h: 'من المفيد معرفته قبل الوصول' },
      { ul: [
        'الوصول بين 14:00 و23:00، والمغادرة بين 08:00 و12:00.',
        'لا يوجد موقف سيارات في عين المكان، لا في الإدريسية ولا في بندبان: راسلونا قبل الوصول وسنرشدكم.',
        'على سبيل الإرشاد، يبعد مطار طنجة حوالي 11 كم وشاطئ طنجة حوالي 2.5 كم عن عنوانينا.',
        'الأسعار المعروضة استرشادية وحسب التواريخ؛ وتؤكد الإدارة الثمن النهائي. وعندما لا يكون أي سعر مؤكدًا، تذكر الصفحة «السعر حسب التواريخ».',
        'التقييمات في صفحات الشقق هي لقطات مؤرخة من إعلانات كل شقة على Booking.com وAirbnb — وليست أبدًا تقييمًا للبيت.',
      ] },
      { h: 'تواصلوا معنا' },
      { p: 'واتساب والمحمول: **‎+212 6 60 02 11 17‎**. الهاتف الثابت: **‎05 39 43 47 40‎**. إنستغرام: **@centrico_hospitality_tanger**. لمقارنة حيّينا، اقرأوا [الإدريسية أم بندبان؟](/guide-idrissia-bendiban)؛ ولتحضير إقامتكم، [دليل طنجة](/guide-tanger).' },
      { note: 'حجز مباشر: طلب عبر الإنترنت أو واتساب، تأكيد شخصي من الإدارة، ودفع عند الوصول.' },
    ],
  },
};
