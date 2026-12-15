// Smart Assistant copy FR/AR/EN/ES (Phase 3 staging, 2026-12-14).
// General-fact answers mirror the site's published dict copy exactly in
// substance: street parking (no private parking), cancellation free
// until 7 days before arrival then first night due, check-in
// 14:00–23:00 / check-out 08:00–12:00, payment on arrival, manual
// confirmation by the team. Prices are always « indicative snapshot /
// selon les dates ». Nothing here invents a service or a price.
import type { Lang } from './i18n/client';

type Tri = Record<Lang, string>;
const tri = (fr: string, en: string, ar: string, es: string): Tri => ({ fr, en, ar, es });

export const A = {
  open: tri('Assistant', 'Assistant', 'المساعد', 'Asistente'),
  title: tri('Assistant CENTRICO', 'CENTRICO Assistant', 'مساعد سنتريكو', 'Asistente CENTRICO'),
  subtitle: tri(
    'Je vous aide à choisir parmi nos 17 appartements, à partir de leurs informations documentées. Tarifs indicatifs, selon les dates ; disponibilité vérifiée sur vos dates, confirmation par notre administration, paiement à l’arrivée.',
    'I help you choose among our 17 apartments, from their documented information. Indicative rates, depending on dates; availability checked on your dates, confirmed by our team, payment on arrival.',
    'أساعدكم على الاختيار بين شققنا الـ17، انطلاقًا من معلوماتها الموثقة. الأسعار إرشادية، حسب التواريخ؛ يُتحقق من التوفر على تواريخكم، ويؤكده فريق الإدارة، والدفع عند الوصول.',
    'Le ayudo a elegir entre nuestros 17 apartamentos, a partir de su información documentada. Tarifas indicativas, según las fechas; disponibilidad comprobada en sus fechas, confirmación de nuestra administración, pago a la llegada.'),
  close: tri('Fermer l’assistant', 'Close the assistant', 'إغلاق المساعد', 'Cerrar el asistente'),
  askLabel: tri('Posez votre question', 'Ask your question', 'اطرحوا سؤالكم', 'Haga su pregunta'),
  askPlaceholder: tri(
    'Ex. : 2 chambres pour 5 voyageurs, parking ? wifi ?',
    'E.g. 2 bedrooms for 5 guests, parking? wifi?',
    'مثال: غرفتان لخمسة ضيوف، موقف؟ واي فاي؟',
    'Ej.: 2 dormitorios para 5 huéspedes, ¿aparcamiento? ¿wifi?'),
  ask: tri('Demander', 'Ask', 'اسألوا', 'Preguntar'),
  filtersTitle: tri('Trouver un appartement', 'Find an apartment', 'ابحثوا عن شقة', 'Encontrar un apartamento'),
  guests: tri('Voyageurs', 'Guests', 'الضيوف', 'Huéspedes'),
  bedrooms: tri('Chambres', 'Bedrooms', 'غرف النوم', 'Dormitorios'),
  any: tri('Sans préférence', 'No preference', 'بدون تفضيل', 'Sin preferencia'),
  budget: tri('Budget max / nuit (Dirham marocain (MAD), indicatif)', 'Max budget / night (Moroccan Dirham (MAD), indicative)', 'الميزانية القصوى / ليلة (درهم مغربي، إرشادية)', 'Presupuesto máx. / noche (Dírham marroquí (MAD), indicativo)'),
  building: tri('Adresse', 'Address', 'العنوان', 'Dirección'),
  idrissia: tri('CENTRICO 1 — Idrissia', 'CENTRICO 1 — Idrissia', 'سنتريكو 1 — الإدريسية', 'CENTRICO 1 — Idrissia'),
  bendiban: tri('CENTRICO 2 — Bendiban', 'CENTRICO 2 — Bendiban', 'سنتريكو 2 — بندبان', 'CENTRICO 2 — Bendiban'),
  results: tri('{n} appartement(s)', '{n} apartment(s)', '{n} شقة', '{n} apartamento(s)'),
  noResults: tri(
    'Aucun appartement documenté ne correspond à ces critères. Élargissez le budget ou écrivez-nous sur WhatsApp.',
    'No documented apartment matches these criteria. Widen the budget or message us on WhatsApp.',
    'لا توجد شقة موثقة تطابق هذه المعايير. وسّعوا الميزانية أو راسلونا عبر واتساب.',
    'Ningún apartamento documentado coincide con estos criterios. Amplíe el presupuesto o escríbanos por WhatsApp.'),
  excludedUnknownPrice: tri(
    '{n} appartement(s) sans tarif publié (« selon les dates ») ne sont pas affichés sous un budget : leur prix est confirmé par l’administration.',
    '{n} apartment(s) with no published rate (“depending on dates”) are not shown under a budget: their price is confirmed by our team.',
    '{n} شقة بدون سعر منشور («حسب التواريخ») لا تظهر تحت ميزانية: يؤكد فريق الإدارة سعرها.',
    '{n} apartamento(s) sin tarifa publicada («según las fechas») no se muestran con un presupuesto: su precio lo confirma nuestra administración.'),
  priceIndicative: tri(
    'dès {price} Dirham marocain (MAD) / nuit — tarif indicatif, selon les dates',
    'from {price} Moroccan Dirham (MAD) / night — indicative rate, depending on dates',
    'ابتداءً من {price} درهم مغربي / ليلة — سعر إرشادي، حسب التواريخ',
    'desde {price} Dírham marroquí (MAD) / noche — tarifa indicativa, según las fechas'),
  priceOnDates: tri(
    'Prix selon les dates — confirmé par l’administration',
    'Price depending on dates — confirmed by our team',
    'السعر حسب التواريخ — يؤكده فريق الإدارة',
    'Precio según las fechas — confirmado por nuestra administración'),
  toConfirm: tri('à confirmer', 'to be confirmed', 'قيد التأكيد', 'por confirmar'),
  priceUnverified: tri(
    'tarif à confirmer par l’administration',
    'rate to be confirmed by our team',
    'السعر قيد تأكيد الإدارة',
    'tarifa por confirmar por la administración'),
  view: tri('Voir', 'View', 'عرض', 'Ver'),
  book: tri('Réserver', 'Book', 'احجزوا', 'Reservar'),
  whatsapp: tri('WhatsApp', 'WhatsApp', 'واتساب', 'WhatsApp'),
  compare: tri('Comparer', 'Compare', 'قارنوا', 'Comparar'),
  comparing: tri('Dans la comparaison', 'In comparison', 'في المقارنة', 'En la comparación'),
  compareTitle: tri('Comparaison', 'Comparison', 'المقارنة', 'Comparación'),
  compareHint: tri(
    'Choisissez jusqu’à 3 appartements avec le bouton « Comparer ».',
    'Pick up to 3 apartments with the “Compare” button.',
    'اختاروا حتى 3 شقق بزر «قارنوا».',
    'Elija hasta 3 apartamentos con el botón «Comparar».'),
  clearCompare: tri('Effacer la comparaison', 'Clear comparison', 'مسح المقارنة', 'Borrar la comparación'),
  capacity: tri('Voyageurs max', 'Max guests', 'الضيوف كحد أقصى', 'Huéspedes máx.'),
  beds: tri('Couchages', 'Beds', 'الأسرّة', 'Camas'),
  bathrooms: tri('Salles de bain', 'Bathrooms', 'الحمامات', 'Baños'),
  surface: tri('Surface', 'Surface', 'المساحة', 'Superficie'),
  floor: tri('Étage', 'Floor', 'الطابق', 'Planta'),
  terrace: tri('Terrasse / balcon', 'Terrace / balcony', 'التراس / البالكون', 'Terraza / balcón'),
  yes: tri('Oui', 'Yes', 'نعم', 'Sí'),
  bestFor: tri('Idéal pour', 'Best for', 'مثالية لـ', 'Ideal para'),
  rating: tri('Notes (instantanés datés)', 'Ratings (dated snapshots)', 'التقييمات (لقطات مؤرخة)', 'Valoraciones (instantáneas fechadas)'),
  noRating: tri('Pas de note publique confirmée', 'No confirmed public rating', 'لا تقييم منشورًا مؤكدًا', 'Sin valoración pública confirmada'),
  datesTitle: tri('Vérifier vos dates', 'Check your dates', 'تحققوا من تواريخكم', 'Comprobar sus fechas'),
  checkIn: tri('Arrivée', 'Check-in', 'الوصول', 'Llegada'),
  checkOut: tri('Départ', 'Check-out', 'المغادرة', 'Salida'),
  checkDates: tri('Vérifier la disponibilité', 'Check availability', 'التحقق من التوفر', 'Comprobar disponibilidad'),
  checking: tri('Vérification…', 'Checking…', 'جارٍ التحقق…', 'Comprobando…'),
  availableOnDates: tri(
    'Disponible sur ces dates selon notre calendrier — demande à confirmer par l’administration.',
    'Available on these dates according to our calendar — request to be confirmed by our team.',
    'متوفرة في هذه التواريخ حسب تقويمنا — طلب يؤكده فريق الإدارة.',
    'Disponible en estas fechas según nuestro calendario — solicitud por confirmar por nuestra administración.'),
  unavailableOnDates: tri(
    'Non disponible sur ces dates selon notre calendrier.',
    'Not available on these dates according to our calendar.',
    'غير متوفرة في هذه التواريخ حسب تقويمنا.',
    'No disponible en estas fechas según nuestro calendario.'),
  datesError: tri(
    'La vérification a échoué. Réessayez, ou écrivez-nous vos dates sur WhatsApp.',
    'The check failed. Try again, or send us your dates on WhatsApp.',
    'فشل التحقق. حاولوا مجددًا، أو أرسلوا لنا تواريخكم عبر واتساب.',
    'La comprobación falló. Inténtelo de nuevo o envíenos sus fechas por WhatsApp.'),
  datesHint: tri(
    'Sans dates, je ne peux pas affirmer une disponibilité : choisissez vos dates, ou demandez sur WhatsApp.',
    'Without dates I cannot state availability: pick your dates, or ask on WhatsApp.',
    'بدون تواريخ لا أستطيع تأكيد التوفر: اختاروا تواريخكم، أو اسألوا عبر واتساب.',
    'Sin fechas no puedo afirmar disponibilidad: elija sus fechas o pregunte por WhatsApp.'),
  totalEstimate: tri(
    'Estimation {n} nuit(s) : {total} Dirham marocain (MAD) (tarif indicatif, selon les dates ; paiement à l’arrivée).',
    'Estimate {n} night(s): {total} Moroccan Dirham (MAD) (indicative rate, depending on dates; payment on arrival).',
    'تقدير {n} ليلة: {total} درهم مغربي (سعر إرشادي، حسب التواريخ؛ الدفع عند الوصول).',
    'Estimación {n} noche(s): {total} Dírham marroquí (MAD) (tarifa indicativa, según las fechas; pago a la llegada).'),
  chips: {
    find: tri('Trouver un appartement', 'Find an apartment', 'ابحثوا عن شقة', 'Encontrar un apartamento'),
    parking: tri('Parking ?', 'Parking?', 'موقف؟', '¿Aparcamiento?'),
    cancellation: tri('Annulation ?', 'Cancellation?', 'الإلغاء؟', '¿Cancelación?'),
    wifi: tri('Wi-Fi ?', 'Wi-Fi?', 'واي فاي؟', '¿Wifi?'),
    dates: tri('Mes dates', 'My dates', 'تواريخي', 'Mis fechas'),
  },
  answers: {
    parking: tri(
      'Parking gratuit dans la rue ; il n’y a pas de parking privé au bâtiment. Écrivez-nous sur WhatsApp avant votre arrivée, nous vous guiderons.',
      'Free street parking; there is no private parking at the building. Message us on WhatsApp before you arrive and we will guide you.',
      'موقف مجاني في الشارع؛ ولا يوجد موقف خاص بالمبنى. راسلونا عبر واتساب قبل وصولكم وسنرشدكم.',
      'Aparcamiento gratuito en la calle; no hay aparcamiento privado en el edificio. Escríbanos por WhatsApp antes de su llegada y le guiaremos.'),
    cancellation: tri(
      'Annulation gratuite jusqu’à 7 jours avant l’arrivée. Passé ce délai, en cas d’annulation tardive ou de non-présentation, la première nuit est due. Le paiement s’effectuant à l’arrivée, ce montant reste dû et est confirmé par l’administration.',
      'Free cancellation up to 7 days before arrival. After that deadline, in the event of late cancellation or no-show, the first night is due. As payment is made on arrival, this amount remains payable and is confirmed by our team.',
      'إلغاء مجاني حتى 7 أيام قبل الوصول. بعد هذا الأجل، في حال الإلغاء المتأخر أو عدم الحضور، تُستحق الليلة الأولى. وبما أن الدفع يتم عند الوصول، يبقى هذا المبلغ مستحقًا ويؤكده فريق الإدارة.',
      'Cancelación gratuita hasta 7 días antes de la llegada. Pasado ese plazo, en caso de cancelación tardía o no presentación, se debe la primera noche. Como el pago se realiza a la llegada, ese importe sigue siendo debido y lo confirma nuestra administración.'),
    checkin: tri(
      'Arrivée entre 14:00 et 23:00, départ entre 08:00 et 12:00. Pour une arrivée en dehors de ces horaires, écrivez-nous sur WhatsApp avant votre séjour.',
      'Check-in between 14:00 and 23:00, check-out between 08:00 and 12:00. For an arrival outside these hours, message us on WhatsApp before your stay.',
      'الوصول بين 14:00 و23:00، والمغادرة بين 08:00 و12:00. للوصول خارج هذه الأوقات، راسلونا عبر واتساب قبل إقامتكم.',
      'Llegada entre las 14:00 y las 23:00, salida entre las 08:00 y las 12:00. Para una llegada fuera de ese horario, escríbanos por WhatsApp antes de su estancia.'),
    payment: tri(
      'Aucun prépaiement en ligne : vous envoyez votre demande, notre administration confirme personnellement, et vous payez à l’arrivée.',
      'No online prepayment: you send your request, our team confirms personally, and you pay on arrival.',
      'لا دفع مسبق عبر الإنترنت: ترسلون طلبكم، ويؤكده فريق الإدارة شخصيًا، وتدفعون عند الوصول.',
      'Sin pago anticipado en línea: usted envía su solicitud, nuestra administración confirma personalmente y paga a la llegada.'),
    buildings: tri(
      'Deux adresses à Tanger : CENTRICO 1 à Idrissia (Av. Tarik Ibn Ziad N°64 — 4 grands deux-chambres pour 5 voyageurs) et CENTRICO 2 à Bendiban (Rue Florencia Lt 74 — 13 appartements, surtout une chambre pour 3 voyageurs, plus 4 grands familiaux ; affectation de certaines unités à confirmer).',
      'Two addresses in Tangier: CENTRICO 1 in Idrissia (Av. Tarik Ibn Ziad No. 64 — 4 large two-bedrooms for 5 guests) and CENTRICO 2 in Bendiban (Rue Florencia Lt 74 — 13 apartments, mostly one bedroom for 3 guests, plus 4 large family units; some units’ assignment to be confirmed).',
      'عنوانان في طنجة: سنتريكو 1 في الإدريسية (شارع طارق بن زياد رقم 64 — 4 شقق واسعة بغرفتين لخمسة ضيوف) وسنتريكو 2 في بندبان (شارع فلورنسيا رقم 74 — 13 شقة، أغلبها بغرفة واحدة لثلاثة ضيوف، إضافة إلى 4 شقق عائلية كبيرة؛ انتماء بعض الوحدات قيد التأكيد).',
      'Dos direcciones en Tánger: CENTRICO 1 en Idrissia (av. Tarik Ibn Ziad n.º 64 — 4 amplios apartamentos de dos dormitorios para 5 huéspedes) y CENTRICO 2 en Bendiban (calle Florencia Lt 74 — 13 apartamentos, en su mayoría de un dormitorio para 3 huéspedes, más 4 amplios familiares; asignación de algunas unidades por confirmar).'),
    pets: tri(
      'Les animaux sont acceptés sur demande, à confirmer par l’administration (une seule annonce le mentionne explicitement). Écrivez-nous sur WhatsApp avant de réserver.',
      'Pets are accepted on request, to be confirmed by our team (only one listing mentions it explicitly). Message us on WhatsApp before booking.',
      'تُقبل الحيوانات عند الطلب، على أن يؤكد فريق الإدارة ذلك (إعلان واحد فقط يذكر ذلك صراحة). راسلونا عبر واتساب قبل الحجز.',
      'Se aceptan mascotas bajo petición, por confirmar por nuestra administración (solo un anuncio lo menciona explícitamente). Escríbanos por WhatsApp antes de reservar.'),
    tour: tri(
      'Chaque fiche appartement propose une visite en photos réelles, pièce par pièce — uniquement les pièces réellement photographiées de cet appartement, sans substitution.',
      'Each apartment page offers a tour in real photos, room by room — only the rooms actually photographed in that apartment, never substituted.',
      'تقدم كل صفحة شقة جولة بصور حقيقية، غرفة بغرفة — فقط الغرف المصورة فعلًا في تلك الشقة، دون أي استبدال.',
      'Cada ficha de apartamento ofrece una visita en fotos reales, estancia por estancia — solo las estancias realmente fotografiadas de ese apartamento, sin sustitución.'),
    unknown: tri(
      'Je n’ai pas cette information dans les données documentées des appartements, et je préfère ne rien inventer. Écrivez-nous sur WhatsApp, notre administration vous répondra.',
      'I don’t have that in the apartments’ documented data, and I’d rather not invent anything. Message us on WhatsApp and our team will answer.',
      'ليست لدي هذه المعلومة في بيانات الشقق الموثقة، وأفضّل ألا أخترع شيئًا. راسلونا عبر واتساب وسيجيبكم فريق الإدارة.',
      'No tengo esa información en los datos documentados de los apartamentos y prefiero no inventar nada. Escríbanos por WhatsApp y nuestra administración le responderá.'),
    amenityListed: tri(
      'Indiqué sur l’annonce Airbnb de ces appartements (relevé le 13/12/2026) : {units}. Pour les autres, ce n’est pas confirmé dans nos données vérifiées — demandez sur WhatsApp.',
      'Listed on the Airbnb listing of these apartments (checked 13 Dec 2026): {units}. For the others it is not confirmed in our verified data — ask on WhatsApp.',
      'مذكور في إعلان Airbnb لهذه الشقق (تم التحقق في 13/12/2026): {units}. أما البقية فغير مؤكد في بياناتنا الموثقة — اسألوا عبر واتساب.',
      'Indicado en el anuncio de Airbnb de estos apartamentos (consultado el 13/12/2026): {units}. Para los demás no está confirmado en nuestros datos verificados — pregunte por WhatsApp.'),
    amenityUnitUnknown: tri(
      'Pour {name}, les équipements ne sont pas documentés dans nos données vérifiées (annonce Airbnb inaccessible lors du relevé). Je ne peux donc rien affirmer : demandez sur WhatsApp.',
      'For {name}, amenities are not documented in our verified data (Airbnb listing inaccessible when checked). I cannot state anything: please ask on WhatsApp.',
      'بالنسبة إلى {name}، التجهيزات غير موثقة في بياناتنا المؤكدة (تعذر الوصول إلى إعلان Airbnb عند التحقق). لا أستطيع تأكيد شيء: اسألوا عبر واتساب.',
      'Para {name}, el equipamiento no está documentado en nuestros datos verificados (anuncio de Airbnb inaccesible al consultarlo). No puedo afirmar nada: pregunte por WhatsApp.'),
    terraceYes: tri(
      'Terrasse confirmée : {units}. Balcon/terrasse photographié mais à confirmer : {toConfirm}.',
      'Confirmed terrace: {units}. Balcony/terrace photographed but to be confirmed: {toConfirm}.',
      'تراس مؤكد: {units}. بالكون/تراس مصور لكنه قيد التأكيد: {toConfirm}.',
      'Terraza confirmada: {units}. Balcón/terraza fotografiado pero por confirmar: {toConfirm}.'),
    elevator: tri(
      'L’accès se fait par les escaliers dans les cas documentés (plusieurs annonces indiquent « 2e étage sans ascenseur »). L’étage de chaque appartement est indiqué sur sa fiche ; quand il est « à confirmer », nous le disons. Une mobilité réduite ? Écrivez-nous sur WhatsApp avant de réserver.',
      'Access is by stairs in the documented cases (several listings state “2nd floor without a lift”). Each apartment’s floor is shown on its page; when it is “to be confirmed”, we say so. Reduced mobility? Message us on WhatsApp before booking.',
      'يتم الوصول عبر السلالم في الحالات الموثقة (عدة إعلانات تذكر «الطابق الثاني دون مصعد»). يُذكر طابق كل شقة في صفحتها؛ وحين يكون «قيد التأكيد» نقول ذلك. حركة محدودة؟ راسلونا عبر واتساب قبل الحجز.',
      'El acceso es por escaleras en los casos documentados (varios anuncios indican «segunda planta sin ascensor»). La planta de cada apartamento se indica en su ficha; cuando está «por confirmar», lo decimos. ¿Movilidad reducida? Escríbanos por WhatsApp antes de reservar.'),
    rating: tri(
      'Voici les appartements les mieux notés sur Airbnb (instantanés datés, relevés le 13/12/2026 — les notes Booking.com datent du 11/12/2026). Centrico 2 n’a pas de note publique confirmée.',
      'Here are the highest-rated apartments on Airbnb (dated snapshots, checked 13 Dec 2026 — Booking.com ratings date from 11 Dec 2026). Centrico 2 has no confirmed public rating.',
      'إليكم الشقق الأعلى تقييمًا على Airbnb (لقطات مؤرخة، تم التحقق في 13/12/2026 — تقييمات Booking.com بتاريخ 11/12/2026). ليس لدى سنتريكو 2 تقييم منشور مؤكد.',
      'Estos son los apartamentos mejor valorados en Airbnb (instantáneas fechadas, consultadas el 13/12/2026 — las valoraciones de Booking.com son del 11/12/2026). Centrico 2 no tiene valoración pública confirmada.'),
    price: tri(
      'Tarifs indicatifs, selon les dates — le prix définitif est confirmé par l’administration. Voici les appartements correspondants, du plus accessible au plus élevé.',
      'Indicative rates, depending on dates — the final price is confirmed by our team. Here are the matching apartments, from lowest to highest.',
      'أسعار إرشادية، حسب التواريخ — يؤكد فريق الإدارة السعر النهائي. إليكم الشقق المطابقة، من الأقل إلى الأعلى.',
      'Tarifas indicativas, según las fechas — el precio final lo confirma nuestra administración. Estos son los apartamentos correspondientes, de menor a mayor.'),
    find: tri(
      'Voici les appartements documentés qui correspondent — tarifs indicatifs, selon les dates.',
      'Here are the documented apartments that match — indicative rates, depending on dates.',
      'إليكم الشقق الموثقة المطابقة — أسعار إرشادية، حسب التواريخ.',
      'Estos son los apartamentos documentados que coinciden — tarifas indicativas, según las fechas.'),
  },
  waMessage: tri(
    'Bonjour CENTRICO HOSPITALITY, je suis intéressé(e) par {name}. Pouvez-vous me confirmer la disponibilité et le prix pour mes dates ?',
    'Hello CENTRICO HOSPITALITY, I am interested in {name}. Could you confirm availability and the price for my dates?',
    'مرحبًا CENTRICO HOSPITALITY، أنا مهتم بـ{name}. هل يمكنكم تأكيد التوفر والسعر لتواريخي؟',
    'Hola CENTRICO HOSPITALITY, me interesa {name}. ¿Podrían confirmarme la disponibilidad y el precio para mis fechas?'),
  waGeneral: tri(
    'Bonjour CENTRICO HOSPITALITY, j’ai une question sur vos appartements à Tanger.',
    'Hello CENTRICO HOSPITALITY, I have a question about your apartments in Tangier.',
    'مرحبًا CENTRICO HOSPITALITY، لدي سؤال حول شققكم في طنجة.',
    'Hola CENTRICO HOSPITALITY, tengo una pregunta sobre sus apartamentos en Tánger.'),
  askWhatsApp: tri('Demander sur WhatsApp', 'Ask on WhatsApp', 'اسألوا عبر واتساب', 'Preguntar por WhatsApp'),
} as const;
