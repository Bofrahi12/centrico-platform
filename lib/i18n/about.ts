import { FIXED_DISPLAY, WHATSAPP_DISPLAY } from '../contact';
import type { PolicyDoc } from './policy';
import type { Lang } from './index';

// About CENTRICO (SEO Addendum 2026-12-12): one factual entity page
// for guests and AI/search systems. Only verified facts: two
// addresses, 17 units with their real distribution/capacities
// (building of 6/7/8/10/11 provisional, stated as such),
// booking process, payment on arrival, check-in/out windows, no
// on-site parking, approximate distances, contact numbers. No
// invented history, ratings, prices or landmarks.
export const ABOUT_CENTRICO: Record<Lang, PolicyDoc> = {
  fr: {
    metaTitle: 'À propos de CENTRICO Hospitality à Tanger | CENTRICO',
    metaDescription:
      'CENTRICO Hospitality : 17 appartements meublés à Tanger, à Idrissia et Bendiban. Réservation directe, confirmation par l’administration, paiement à l’arrivée.',
    eyebrow: 'La maison Centrico',
    titleA: 'À propos de',
    titleB: 'CENTRICO Hospitality',
    intro:
      'CENTRICO Hospitality accueille ses voyageurs dans des appartements meublés en location courte durée à Tanger, au Maroc — le confort d’un appartement, avec une réservation directe auprès de la maison, sans intermédiaire.',
    blocks: [
      { h: 'Deux adresses, dix-sept appartements' },
      { p: '[CENTRICO 1 — Idrissia](/proprietes/centrico-1), avenue Tarik Ibn Ziad N°64, réunit quatre appartements de deux chambres pour cinq voyageurs chacun : [Centrico 1](/appartements/centrico-1), [Centrico 2](/appartements/centrico-2), [Centrico 3](/appartements/centrico-3) et [Centrico 4](/appartements/centrico-4), dont la terrasse au cinquième étage est la signature de la maison.' },
      { p: '[CENTRICO 2 — Bendiban](/proprietes/centrico-2), rue Florencia Lt 74, décline treize appartements : des pieds-à-terre pour trois voyageurs — [Centrico 5](/appartements/centrico-5), [Centrico 7](/appartements/centrico-7), [Centrico 8](/appartements/centrico-8), [Centrico 9](/appartements/centrico-9), [Centrico 11](/appartements/centrico-11), [Centrico 12](/appartements/centrico-12) (chambres à confirmer), [Centrico 14](/appartements/centrico-14), [Centrico 15](/appartements/centrico-15) et [Centrico 16](/appartements/centrico-16) — plus quatre grands deux-chambres familiaux pour cinq voyageurs : [Centrico 6](/appartements/centrico-6), [Centrico 10](/appartements/centrico-10), [Centrico 13](/appartements/centrico-13) et [Centrico 17](/appartements/centrico-17) (65 m²). Affectation de Centrico 6, 7, 8, 10 et 11 à ce bâtiment à confirmer par l’administration. Chaque appartement a ses photos réelles et son caractère propre.' },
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
        'Parking gratuit dans la rue à Idrissia comme à Bendiban, sans parking privé au bâtiment : écrivez-nous avant votre arrivée, nous vous guiderons.',
        'À titre indicatif, l’aéroport de Tanger est à environ 11 km et la plage de Tanger à environ 2,5 km de nos adresses.',
        'Les tarifs affichés sont indicatifs et selon les dates ; le prix définitif est confirmé par l’administration. Quand aucun tarif n’est confirmé, la fiche indique « prix selon les dates ».',
        'Les notes affichées sur les fiches appartements sont des relevés datés des annonces Booking.com et Airbnb de chaque appartement — jamais une note de la maison.',
      ] },
      { h: 'Nous contacter' },
      { p: 'WhatsApp et mobile : **' + WHATSAPP_DISPLAY + '**. Téléphone fixe : **' + FIXED_DISPLAY + '**. Instagram : **@centrico_hospitality_tanger**. Pour comparer nos deux quartiers, lisez [Idrissia ou Bendiban ?](/guide-idrissia-bendiban) ; pour préparer votre séjour, notre [guide de Tanger](/guide-tanger).' },
      { note: 'Réservation directe : demande en ligne ou WhatsApp, confirmation personnelle par l’administration, paiement à l’arrivée.' },
    ],
  },
  en: {
    metaTitle: 'About CENTRICO Hospitality in Tangier | CENTRICO',
    metaDescription:
      'CENTRICO Hospitality: 17 furnished apartments in Tangier, in Idrissia and Bendiban. Direct booking, team confirmation, payment on arrival.',
    eyebrow: 'The Centrico house',
    titleA: 'About',
    titleB: 'CENTRICO Hospitality',
    intro:
      'CENTRICO Hospitality welcomes guests to furnished short-stay apartments in Tangier, Morocco — the comfort of an apartment, booked directly with the house, with no intermediary.',
    blocks: [
      { h: 'Two addresses, seventeen apartments' },
      { p: '[CENTRICO 1 — Idrissia](/proprietes/centrico-1), Avenue Tarik Ibn Ziad N°64, brings together four two-bedroom apartments for five guests each: [Centrico 1](/appartements/centrico-1), [Centrico 2](/appartements/centrico-2), [Centrico 3](/appartements/centrico-3) and [Centrico 4](/appartements/centrico-4), whose fifth-floor terrace is the house’s signature.' },
      { p: '[CENTRICO 2 — Bendiban](/proprietes/centrico-2), Rue Florencia Lt 74, offers thirteen apartments: pieds-à-terre for three guests — [Centrico 5](/appartements/centrico-5), [Centrico 7](/appartements/centrico-7), [Centrico 8](/appartements/centrico-8), [Centrico 9](/appartements/centrico-9), [Centrico 11](/appartements/centrico-11), [Centrico 12](/appartements/centrico-12) (bedrooms to be confirmed), [Centrico 14](/appartements/centrico-14), [Centrico 15](/appartements/centrico-15) and [Centrico 16](/appartements/centrico-16) — plus four large family two-bedrooms for five guests: [Centrico 6](/appartements/centrico-6), [Centrico 10](/appartements/centrico-10), [Centrico 13](/appartements/centrico-13) and [Centrico 17](/appartements/centrico-17) (65 m²). Assignment of Centrico 6, 7, 8, 10 and 11 to this building to be confirmed by the team. Every apartment has its own real photos and character.' },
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
        'Free street parking in both Idrissia and Bendiban, with no private parking at the building: message us before arrival and we will guide you.',
        'Indicatively, Tangier airport is about 11 km and Tangier beach about 2.5 km from our addresses.',
        'Displayed rates are indicative and depend on dates; the final price is confirmed by our team. When no rate is confirmed, the page says “price according to dates”.',
        'Ratings on apartment pages are dated snapshots from each apartment’s Booking.com and Airbnb listings — never a house rating.',
      ] },
      { h: 'Contact us' },
      { p: 'WhatsApp and mobile: **' + WHATSAPP_DISPLAY + '**. Landline: **' + FIXED_DISPLAY + '**. Instagram: **@centrico_hospitality_tanger**. To compare our two districts, read [Idrissia or Bendiban?](/guide-idrissia-bendiban); to plan your stay, our [Tangier guide](/guide-tanger).' },
      { note: 'Direct booking: online request or WhatsApp, personal confirmation by our team, payment on arrival.' },
    ],
  },
  ar: {
    metaTitle: 'حول سنتريكو للضيافة في طنجة | CENTRICO',
    metaDescription:
      'سنتريكو للضيافة: 17 شقة مفروشة في طنجة، في الإدريسية وبندبان. حجز مباشر، تأكيد من الإدارة، والدفع عند الوصول.',
    eyebrow: 'بيت سنتريكو',
    titleA: 'حول',
    titleB: 'سنتريكو للضيافة',
    intro:
      'تستقبل سنتريكو للضيافة ضيوفها في شقق مفروشة للإقامة القصيرة في طنجة بالمغرب — راحة الشقة، مع حجز مباشر لدى البيت، دون وسيط.',
    blocks: [
      { h: 'عنوانان، سبع عشرة شقة' },
      { p: 'تجمع [CENTRICO 1 — الإدريسية](/proprietes/centrico-1)، بشارع طارق بن زياد رقم 64، أربع شقق بغرفتي نوم لخمسة ضيوف لكل منها: [سنتريكو 1](/appartements/centrico-1)، [سنتريكو 2](/appartements/centrico-2)، [سنتريكو 3](/appartements/centrico-3) و[سنتريكو 4](/appartements/centrico-4) التي يشكّل تراسها في الطابق الخامس بصمة البيت.' },
      { p: 'تقدم [CENTRICO 2 — بندبان](/proprietes/centrico-2)، بشارع فلورنسيا رقم 74، ثلاث عشرة شقة: شقق صغيرة لثلاثة ضيوف — [سنتريكو 5](/appartements/centrico-5)، [سنتريكو 7](/appartements/centrico-7)، [سنتريكو 8](/appartements/centrico-8)، [سنتريكو 9](/appartements/centrico-9)، [سنتريكو 11](/appartements/centrico-11)، [سنتريكو 12](/appartements/centrico-12) (عدد الغرف قيد التأكيد)، [سنتريكو 14](/appartements/centrico-14)، [سنتريكو 15](/appartements/centrico-15) و[سنتريكو 16](/appartements/centrico-16) — إضافة إلى أربع شقق عائلية كبيرة بغرفتين لخمسة ضيوف: [سنتريكو 6](/appartements/centrico-6)، [سنتريكو 10](/appartements/centrico-10)، [سنتريكو 13](/appartements/centrico-13) و[سنتريكو 17](/appartements/centrico-17) (65 مترًا مربعًا). انتماء سنتريكو 6 و7 و8 و10 و11 إلى هذا المبنى قيد تأكيد الإدارة. لكل شقة صورها الحقيقية وطابعها الخاص.' },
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
        'موقف مجاني في الشارع في الإدريسية وبندبان، دون موقف خاص بالمبنى: راسلونا قبل الوصول وسنرشدكم.',
        'على سبيل الإرشاد، يبعد مطار طنجة حوالي 11 كم وشاطئ طنجة حوالي 2.5 كم عن عنوانينا.',
        'الأسعار المعروضة استرشادية وحسب التواريخ؛ وتؤكد الإدارة الثمن النهائي. وعندما لا يكون أي سعر مؤكدًا، تذكر الصفحة «السعر حسب التواريخ».',
        'التقييمات في صفحات الشقق هي لقطات مؤرخة من إعلانات كل شقة على Booking.com وAirbnb — وليست أبدًا تقييمًا للبيت.',
      ] },
      { h: 'تواصلوا معنا' },
      { p: 'واتساب والمحمول: **‎' + WHATSAPP_DISPLAY + '‎**. الهاتف الثابت: **‎' + FIXED_DISPLAY + '‎**. إنستغرام: **@centrico_hospitality_tanger**. لمقارنة حيّينا، اقرأوا [الإدريسية أم بندبان؟](/guide-idrissia-bendiban)؛ ولتحضير إقامتكم، [دليل طنجة](/guide-tanger).' },
      { note: 'حجز مباشر: طلب عبر الإنترنت أو واتساب، تأكيد شخصي من الإدارة، ودفع عند الوصول.' },
    ],
  },
  es: {
    metaTitle: 'Acerca de CENTRICO Hospitality en Tánger | CENTRICO',
    metaDescription:
      'CENTRICO Hospitality: 17 apartamentos amueblados en Tánger, en Idrissia y Bendiban. Reserva directa, confirmación de la administración, pago a la llegada.',
    eyebrow: 'La casa Centrico',
    titleA: 'Acerca de',
    titleB: 'CENTRICO Hospitality',
    intro:
      'CENTRICO Hospitality acoge a sus huéspedes en apartamentos amueblados de corta estancia en Tánger, Marruecos — el confort de un apartamento, con reserva directa con la casa, sin intermediarios.',
    blocks: [
      { h: 'Dos direcciones, diecisiete apartamentos' },
      { p: '[CENTRICO 1 — Idrissia](/proprietes/centrico-1), avenida Tarik Ibn Ziad N.º 64, reúne cuatro apartamentos de dos dormitorios para cinco huéspedes cada uno: [Centrico 1](/appartements/centrico-1), [Centrico 2](/appartements/centrico-2), [Centrico 3](/appartements/centrico-3) y [Centrico 4](/appartements/centrico-4), cuya terraza en la quinta planta es la firma de la casa.' },
      { p: '[CENTRICO 2 — Bendiban](/proprietes/centrico-2), calle Florencia Lt 74, ofrece trece apartamentos: refugios para tres huéspedes — [Centrico 5](/appartements/centrico-5), [Centrico 7](/appartements/centrico-7), [Centrico 8](/appartements/centrico-8), [Centrico 9](/appartements/centrico-9), [Centrico 11](/appartements/centrico-11), [Centrico 12](/appartements/centrico-12) (dormitorios por confirmar), [Centrico 14](/appartements/centrico-14), [Centrico 15](/appartements/centrico-15) y [Centrico 16](/appartements/centrico-16) — además de cuatro amplios apartamentos familiares de dos dormitorios para cinco huéspedes: [Centrico 6](/appartements/centrico-6), [Centrico 10](/appartements/centrico-10), [Centrico 13](/appartements/centrico-13) y [Centrico 17](/appartements/centrico-17) (65 m²). La asignación de Centrico 6, 7, 8, 10 y 11 a este edificio está por confirmar por la administración. Cada apartamento tiene sus fotos reales y su propio carácter.' },
      { h: 'Cómo reservar directamente' },
      { ul: [
        'Elija su apartamento y compruebe sus fechas en línea, o escríbanos por WhatsApp.',
        '[Envíe su solicitud de reserva](/reservation): no se confirma automáticamente.',
        'Nuestra administración verifica la disponibilidad y le confirma personalmente.',
        'Paga a la llegada — no se pide ningún pago anticipado en línea.',
      ] },
      { h: 'Conviene saber antes de llegar' },
      { ul: [
        'Llegada entre las 14:00 y las 23:00, salida entre las 08:00 y las 12:00.',
        'Aparcamiento gratuito en la calle tanto en Idrissia como en Bendiban, sin aparcamiento privado del edificio: escríbanos antes de llegar y le guiaremos.',
        'A título orientativo, el aeropuerto de Tánger está a unos 11 km y la playa de Tánger a unos 2,5 km de nuestras direcciones.',
        'Las tarifas mostradas son orientativas y según las fechas; el precio definitivo lo confirma la administración. Cuando ninguna tarifa está confirmada, la ficha indica «precio según las fechas».',
        'Las valoraciones mostradas en las fichas de los apartamentos son registros fechados de los anuncios de Booking.com y Airbnb de cada apartamento — nunca una nota de la casa.',
      ] },
      { h: 'Contáctenos' },
      { p: 'WhatsApp y móvil: **' + WHATSAPP_DISPLAY + '**. Teléfono fijo: **' + FIXED_DISPLAY + '**. Instagram: **@centrico_hospitality_tanger**. Para comparar nuestros dos barrios, lea [¿Idrissia o Bendiban?](/guide-idrissia-bendiban); para preparar su estancia, nuestra [guía de Tánger](/guide-tanger).' },
      { note: 'Reserva directa: solicitud en línea o WhatsApp, confirmación personal de la administración, pago a la llegada.' },
    ],
  },
};
