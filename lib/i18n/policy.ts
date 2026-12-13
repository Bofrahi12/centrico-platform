// Legal / policy page copy in FR (reference), AR (MSA) and EN.
// Blocks: h2 heading, p paragraph, ul list, note highlighted paragraph,
// small fine print. Inline links use [label](/path) and **bold** markers,
// rendered by components/views/PolicyView.tsx. Placeholders {checkin},
// {checkout}, {fixed}, {mobile} are substituted at render time.
// Every «à confirmer par l’administration» item is preserved in all languages.

export type PolicyBlock =
  | { h: string }
  | { p: string }
  | { ul: string[] }
  | { note: string }
  | { small: string };

export interface PolicyDoc {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  titleA: string;
  titleB: string;
  intro: string;
  blocks: PolicyBlock[];
}

import type { Lang } from './index';

export const CONDITIONS: Record<Lang, PolicyDoc> = {
  fr: {
    metaTitle: 'Conditions de séjour',
    metaDescription:
      'Conditions de séjour chez Centrico Hospitality, appart-hôtel de luxe à Tanger : réservation, arrivée, paiement à l’arrivée, animaux, stationnement.',
    eyebrow: 'Conditions',
    titleA: 'Conditions de',
    titleB: 'séjour',
    intro:
      'Les présentes conditions s’appliquent aux demandes de réservation envoyées sur ce site pour les établissements CENTRICO 1 (Idrissia) et CENTRICO 2 (Bendiban), à Tanger.',
    blocks: [
      { h: '1. Demande et confirmation' },
      {
        p: 'L’envoi du formulaire constitue une **demande de réservation**, et non une réservation définitive. Votre séjour n’est confirmé qu’après validation par notre administration, qui vous contacte par téléphone ou WhatsApp. Conservez votre référence de demande (format CTR-XXXXXX). Un message WhatsApp ne vaut pas confirmation tant que l’administration ne l’a pas validée.',
      },
      { h: '2. Tarifs' },
      {
        p: 'Les tarifs affichés sur ce site sont **indicatifs et varient selon les dates** (« tarif indicatif, selon les dates »). Lorsque aucun tarif n’est affiché (« Selon les dates »), le prix vous est communiqué par l’administration. Le prix définitif de votre séjour est celui confirmé par l’administration avant votre arrivée.',
      },
      { h: '3. Paiement' },
      {
        p: 'Aucun prépaiement n’est demandé en ligne. Le paiement de votre séjour s’effectue **à l’arrivée**. Les moyens de paiement acceptés sur place sont **à confirmer par l’administration** lors de la confirmation.',
      },
      { h: '4. Arrivée et départ' },
      {
        ul: [
          'Enregistrement (check-in) : {checkin}.',
          'Départ (check-out) : {checkout}.',
          'Une arrivée en dehors de ces horaires doit être demandée à l’avance et reste soumise à l’accord de l’administration.',
          'Les pièces d’identité demandées à l’arrivée sont **à confirmer par l’administration**.',
        ],
      },
      { h: '5. Occupation et respect des lieux' },
      {
        ul: [
          'Le nombre de voyageurs ne peut dépasser la capacité indiquée pour l’appartement réservé.',
          'Règle indiquée sur les annonces Airbnb de nos appartements (à l’exception de Centrico 2, à confirmer par l’administration) : séjour destiné uniquement aux familles, aux couples mariés et aux amis de même sexe ; pour Centrico 4, aux familles et aux couples mariés uniquement.',
          'Sécurité, selon les annonces Airbnb de nos appartements (à l’exception de Centrico 2, à confirmer par l’administration) : aucun détecteur de fumée ni détecteur de monoxyde de carbone n’est indiqué comme installé.',
          'Les animaux sont acceptés **sur demande** préalable ; les conditions éventuelles sont à confirmer par l’administration.',
          '**Parking gratuit dans la rue** ; il n’y a pas de parking privé au bâtiment.',
          'Le voyageur s’engage à respecter l’appartement, son mobilier et le voisinage. Toute dégradation pourra être facturée ; les modalités (caution éventuelle, état des lieux) sont **à confirmer par l’administration**.',
        ],
      },
      { h: '6. Surprises romantiques et services sur demande' },
      {
        p: 'Les surprises romantiques et attentions particulières sont proposées sur demande via WhatsApp. Leur contenu, leur disponibilité et leur tarif sont **à confirmer par l’administration** avant votre arrivée.',
      },
      { h: '7. Annulation et modification' },
      {
        p: 'Voir notre [politique d’annulation et de modification](/annulation). Annulation gratuite jusqu’à 7 jours avant l’arrivée. Passé ce délai, en cas d’annulation tardive ou de non-présentation, la première nuit est due. Le paiement s’effectuant à l’arrivée, ce montant reste dû et est confirmé par l’administration.',
      },
      { h: '8. Données personnelles' },
      {
        p: 'Le traitement de vos données est décrit dans notre [politique de confidentialité](/confidentialite), conformément à la loi marocaine 09-08.',
      },
      { h: '9. Contact' },
      {
        p: 'Centrico Hospitality — CENTRICO 1, Av Tarik Ibn Ziad N°64, Idrissia, Tanger · CENTRICO 2, Rue Florencia Lt 74, Bendiban, Tanger. Téléphone fixe : {fixed} · WhatsApp : {mobile}.',
      },
      { h: '10. Mentions légales' },
      {
        p: 'Raison sociale et forme juridique : à confirmer par l’administration. Registre de commerce (RC) : à confirmer. Identifiant commun de l’entreprise (ICE) : à confirmer. Identifiant fiscal : à confirmer. Capital social : à confirmer. Directeur de la publication : à confirmer. Email de contact : à confirmer. Hébergeur du site : à confirmer.',
      },
      {
        small:
          'Les informations marquées « à confirmer par l’administration » seront précisées lors de la confirmation de votre réservation ; elles ne constituent pas un engagement contractuel en l’état.',
      },
    ],
  },
  en: {
    metaTitle: 'Terms of Stay',
    metaDescription:
      'Terms of stay at Centrico Hospitality, a luxury aparthotel in Tangier: booking, arrival, payment on arrival, pets, parking.',
    eyebrow: 'Terms',
    titleA: 'Terms of',
    titleB: 'stay',
    intro:
      'These terms apply to booking requests sent through this website for the CENTRICO 1 (Idrissia) and CENTRICO 2 (Bendiban) properties in Tangier.',
    blocks: [
      { h: '1. Request and confirmation' },
      {
        p: 'Submitting the form is a **booking request**, not a final booking. Your stay is confirmed only once our team has validated it and contacted you by phone or WhatsApp. Please keep your request reference (format CTR-XXXXXX). A WhatsApp message does not count as confirmation until our team has validated it.',
      },
      { h: '2. Rates' },
      {
        p: 'The rates shown on this website are **indicative and vary depending on dates** (“indicative rate, depending on dates”). Where no rate is shown (“Depending on dates”), the price will be given to you by our team. The final price of your stay is the one confirmed by our team before you arrive.',
      },
      { h: '3. Payment' },
      {
        p: 'No prepayment is requested online. Payment for your stay is made **on arrival**. The payment methods accepted on site are **to be confirmed by our team** at the time of confirmation.',
      },
      { h: '4. Arrival and departure' },
      {
        ul: [
          'Check-in: {checkin}.',
          'Check-out: {checkout}.',
          'Arrival outside these hours must be requested in advance and remains subject to our team’s agreement.',
          'The identity documents requested on arrival are **to be confirmed by our team**.',
        ],
      },
      { h: '5. Occupancy and care of the property' },
      {
        ul: [
          'The number of guests may not exceed the capacity stated for the booked apartment.',
          'Rule stated on our apartments’ Airbnb listings (except Centrico 2, to be confirmed by our team): stays are intended only for families, married couples and same-gender friends; for Centrico 4, for families and married couples only.',
          'Safety, according to our apartments’ Airbnb listings (except Centrico 2, to be confirmed by our team): no smoke alarm and no carbon-monoxide alarm are listed as installed.',
          'Pets are welcome **on prior request**; any conditions are to be confirmed by our team.',
          '**Free street parking**; there is no private parking at the building.',
          'Guests undertake to respect the apartment, its furnishings and the neighbours. Any damage may be charged; the arrangements (any deposit, inventory) are **to be confirmed by our team**.',
        ],
      },
      { h: '6. Romantic surprises and services on request' },
      {
        p: 'Romantic surprises and special touches are offered on request via WhatsApp. Their content, availability and price are **to be confirmed by our team** before you arrive.',
      },
      { h: '7. Cancellation and changes' },
      {
        p: 'See our [cancellation and change policy](/annulation). Free cancellation up to 7 days before arrival. After that deadline, in the event of late cancellation or no-show, the first night is due. As payment is made on arrival, this amount remains payable and is confirmed by our team.',
      },
      { h: '8. Personal data' },
      {
        p: 'How your data is processed is described in our [privacy policy](/confidentialite), in accordance with Moroccan Law 09-08.',
      },
      { h: '9. Contact' },
      {
        p: 'Centrico Hospitality — CENTRICO 1, Av Tarik Ibn Ziad N°64, Idrissia, Tangier · CENTRICO 2, Rue Florencia Lt 74, Bendiban, Tangier. Landline: {fixed} · WhatsApp: {mobile}.',
      },
      { h: '10. Legal information' },
      {
        p: 'Legal name and form: to be confirmed by our team. Trade register (RC): to be confirmed. Common business identifier (ICE): to be confirmed. Tax identifier: to be confirmed. Share capital: to be confirmed. Publishing director: to be confirmed. Contact email: to be confirmed. Website host: to be confirmed.',
      },
      {
        small:
          'Information marked “to be confirmed by our team” will be specified when your booking is confirmed; as it stands, it does not constitute a contractual commitment.',
      },
    ],
  },
  ar: {
    metaTitle: 'شروط الإقامة',
    metaDescription:
      'شروط الإقامة لدى سنتريكو للضيافة، شقق فندقية فاخرة في طنجة: الحجز، والوصول، والدفع عند الوصول، والحيوانات الأليفة، وموقف السيارات.',
    eyebrow: 'الشروط',
    titleA: 'شروط',
    titleB: 'الإقامة',
    intro:
      'تنطبق هذه الشروط على طلبات الحجز المرسلة عبر هذا الموقع لمؤسستي سنتريكو 1 (الإدريسية) وسنتريكو 2 (بندبان) في طنجة.',
    blocks: [
      { h: '1. الطلب والتأكيد' },
      {
        p: 'إرسال النموذج يشكل **طلب حجز**، لا حجزًا نهائيًا. ولا تُؤكد إقامتكم إلا بعد مصادقة فريق الإدارة، الذي يتصل بكم بالهاتف أو عبر واتساب. احتفظوا بمرجع طلبكم (على صيغة CTR-XXXXXX). ولا تُعد رسالة واتساب تأكيدًا ما لم يصادق عليها فريق الإدارة.',
      },
      { h: '2. الأسعار' },
      {
        p: 'الأسعار المعروضة على هذا الموقع **استرشادية وتتغير حسب التواريخ** («سعر استرشادي، حسب التواريخ»). وعندما لا يُعرض أي سعر («حسب التواريخ»)، يبلغكم فريق الإدارة بالثمن. والثمن النهائي لإقامتكم هو الذي يؤكده فريق الإدارة قبل وصولكم.',
      },
      { h: '3. الدفع' },
      {
        p: 'لا يُطلب أي دفع مسبق عبر الإنترنت. ويتم دفع ثمن إقامتكم **عند الوصول**. أما وسائل الدفع المقبولة في عين المكان فهي **قيد تأكيد فريق الإدارة** عند التأكيد.',
      },
      { h: '4. الوصول والمغادرة' },
      {
        ul: [
          'تسجيل الوصول: {checkin}.',
          'المغادرة: {checkout}.',
          'يجب طلب الوصول خارج هذه الأوقات مسبقًا، ويبقى خاضعًا لموافقة فريق الإدارة.',
          'وثائق الهوية المطلوبة عند الوصول **قيد تأكيد فريق الإدارة**.',
        ],
      },
      { h: '5. الإشغال واحترام المكان' },
      {
        ul: [
          'لا يجوز أن يتجاوز عدد الضيوف السعة المذكورة للشقة المحجوزة.',
          'قاعدة مذكورة في إعلانات Airbnb الخاصة بشققنا (باستثناء سنتريكو 2، قيد تأكيد فريق الإدارة): الإقامة مخصصة فقط للعائلات والأزواج المتزوجين والأصدقاء من نفس الجنس؛ وبالنسبة لسنتريكو 4، للعائلات والأزواج المتزوجين فقط.',
          'السلامة، حسب إعلانات Airbnb الخاصة بشققنا (باستثناء سنتريكو 2، قيد تأكيد فريق الإدارة): لا يُذكر وجود كاشف دخان ولا كاشف أول أكسيد الكربون مركّبًا.',
          'الحيوانات الأليفة مرحب بها **عند الطلب** المسبق؛ والشروط المحتملة قيد تأكيد فريق الإدارة.',
          '**موقف مجاني في الشارع**؛ لا يوجد موقف خاص بالمبنى.',
          'يلتزم الضيف باحترام الشقة وأثاثها والجيران. وقد تُفوتر أي أضرار؛ والإجراءات (الكفالة المحتملة، ومحضر المعاينة) **قيد تأكيد فريق الإدارة**.',
        ],
      },
      { h: '6. المفاجآت الرومانسية والخدمات عند الطلب' },
      {
        p: 'تُقترح المفاجآت الرومانسية واللمسات الخاصة عند الطلب عبر واتساب. ومحتواها وتوفرها وسعرها **قيد تأكيد فريق الإدارة** قبل وصولكم.',
      },
      { h: '7. الإلغاء والتعديل' },
      {
        p: 'انظروا [سياسة الإلغاء والتعديل](/annulation) لدينا. الإلغاء مجاني حتى 7 أيام قبل الوصول. وبعد هذا الأجل، في حال الإلغاء المتأخر أو عدم الحضور، تُستحق الليلة الأولى. وبما أن الدفع يتم عند الوصول، يبقى هذا المبلغ مستحقاً وتؤكده الإدارة.',
      },
      { h: '8. المعطيات الشخصية' },
      {
        p: 'توصف معالجة معطياتكم في [سياسة الخصوصية](/confidentialite) لدينا، وفقًا للقانون المغربي 09-08.',
      },
      { h: '9. الاتصال' },
      {
        p: 'سنتريكو للضيافة — سنتريكو 1، شارع طارق بن زياد رقم 64، الإدريسية، طنجة · سنتريكو 2، شارع فلورنسيا، القطعة 74، بندبان، طنجة. الهاتف الثابت: {fixed} · واتساب: {mobile}.',
      },
      { h: '10. المعلومات القانونية' },
      {
        p: 'الاسم القانوني والشكل القانوني: قيد تأكيد فريق الإدارة. السجل التجاري (RC): قيد التأكيد. المعرف المشترك للمقاولة (ICE): قيد التأكيد. المعرف الجبائي: قيد التأكيد. رأس المال: قيد التأكيد. مدير النشر: قيد التأكيد. البريد الإلكتروني للاتصال: قيد التأكيد. مستضيف الموقع: قيد التأكيد.',
      },
      {
        small:
          'ستُحدد المعلومات الموسومة بـ«قيد تأكيد فريق الإدارة» عند تأكيد حجزكم؛ وهي في حالتها الراهنة لا تشكل التزامًا تعاقديًا.',
      },
    ],
  },
  es: {
    metaTitle: 'Condiciones de estancia',
    metaDescription:
      'Condiciones de estancia en Centrico Hospitality, apartahotel de lujo en Tánger: reserva, llegada, pago a la llegada, mascotas, aparcamiento.',
    eyebrow: 'Condiciones',
    titleA: 'Condiciones de',
    titleB: 'estancia',
    intro:
      'Estas condiciones se aplican a las solicitudes de reserva enviadas a través de este sitio para los establecimientos CENTRICO 1 (Idrissia) y CENTRICO 2 (Bendiban), en Tánger.',
    blocks: [
      { h: '1. Solicitud y confirmación' },
      {
        p: 'El envío del formulario constituye una **solicitud de reserva**, no una reserva definitiva. Su estancia solo se confirma tras la validación de nuestra administración, que le contactará por teléfono o WhatsApp. Conserve su referencia de solicitud (formato CTR-XXXXXX). Un mensaje de WhatsApp no equivale a una confirmación mientras la administración no lo haya validado.',
      },
      { h: '2. Tarifas' },
      {
        p: 'Las tarifas mostradas en este sitio son **orientativas y varían según las fechas** («tarifa orientativa, según las fechas»). Cuando no se muestra ninguna tarifa («Según las fechas»), el precio se lo comunica la administración. El precio definitivo de su estancia es el confirmado por la administración antes de su llegada.',
      },
      { h: '3. Pago' },
      {
        p: 'No se pide ningún pago anticipado en línea. El pago de su estancia se realiza **a la llegada**. Los medios de pago aceptados en el establecimiento están **por confirmar por la administración** en el momento de la confirmación.',
      },
      { h: '4. Llegada y salida' },
      {
        ul: [
          'Registro (check-in): {checkin}.',
          'Salida (check-out): {checkout}.',
          'La llegada fuera de estos horarios debe solicitarse con antelación y queda sujeta al acuerdo de la administración.',
          'Los documentos de identidad solicitados a la llegada están **por confirmar por la administración**.',
        ],
      },
      { h: '5. Ocupación y cuidado del lugar' },
      {
        ul: [
          'El número de huéspedes no puede superar la capacidad indicada para el apartamento reservado.',
          'Regla indicada en los anuncios de Airbnb de nuestros apartamentos (excepto Centrico 2, por confirmar por la administración): la estancia está destinada únicamente a familias, parejas casadas y amigos del mismo sexo; para Centrico 4, solo a familias y parejas casadas.',
          'Seguridad, según los anuncios de Airbnb de nuestros apartamentos (excepto Centrico 2, por confirmar por la administración): no se indica ningún detector de humo ni de monóxido de carbono instalado.',
          'Las mascotas se admiten **bajo petición** previa; las posibles condiciones están por confirmar por la administración.',
          '**Aparcamiento gratuito en la calle**; no hay aparcamiento privado del edificio.',
          'El huésped se compromete a respetar el apartamento, su mobiliario y al vecindario. Cualquier deterioro podrá facturarse; las modalidades (posible fianza, inventario) están **por confirmar por la administración**.',
        ],
      },
      { h: '6. Sorpresas románticas y servicios bajo petición' },
      {
        p: 'Las sorpresas románticas y los detalles especiales se ofrecen bajo petición por WhatsApp. Su contenido, disponibilidad y tarifa están **por confirmar por la administración** antes de su llegada.',
      },
      { h: '7. Cancelación y modificación' },
      {
        p: 'Consulte nuestra [política de cancelación y modificación](/annulation). Cancelación gratuita hasta 7 días antes de la llegada. Pasado ese plazo, en caso de cancelación tardía o no presentación, se deberá la primera noche. Como el pago se realiza a la llegada, este importe queda pendiente y lo confirma la administración.',
      },
      { h: '8. Datos personales' },
      {
        p: 'El tratamiento de sus datos se describe en nuestra [política de privacidad](/confidentialite), conforme a la ley marroquí 09-08.',
      },
      { h: '9. Contacto' },
      {
        p: 'Centrico Hospitality — CENTRICO 1, Av. Tarik Ibn Ziad N.º 64, Idrissia, Tánger · CENTRICO 2, calle Florencia Lt 74, Bendiban, Tánger. Teléfono fijo: {fixed} · WhatsApp: {mobile}.',
      },
      { h: '10. Información legal' },
      {
        p: 'Razón social y forma jurídica: por confirmar por la administración. Registro mercantil (RC): por confirmar. Identificador común de empresa (ICE): por confirmar. Identificador fiscal: por confirmar. Capital social: por confirmar. Director de publicación: por confirmar. Email de contacto: por confirmar. Alojamiento del sitio: por confirmar.',
      },
      {
        small:
          'La información marcada «por confirmar por la administración» se precisará al confirmar su reserva; en su estado actual no constituye un compromiso contractual.',
      },
    ],
  },
};

export const ANNULATION: Record<Lang, PolicyDoc> = {
  fr: {
    metaTitle: 'Politique d’annulation et de modification',
    metaDescription:
      'Politique d’annulation et de modification des réservations Centrico Hospitality, Tanger. Paiement à l’arrivée, aucun prépaiement en ligne.',
    eyebrow: 'Votre réservation',
    titleA: 'Annulation &',
    titleB: 'modification',
    intro:
      'Aucun prépaiement n’est demandé sur ce site : votre séjour est réglé à l’arrivée. Voici comment annuler ou modifier une demande.',
    blocks: [
      { h: 'Demande en attente de confirmation' },
      {
        p: 'Une demande envoyée sur ce site n’est définitive qu’après confirmation par notre administration. Tant qu’elle n’est pas confirmée, vous pouvez l’annuler à tout moment, sans frais, en nous écrivant sur WhatsApp au {mobile} ou par téléphone au {fixed}, en indiquant votre référence de demande (format CTR-XXXXXX).',
      },
      { h: 'Réservation confirmée' },
      {
        p: 'Pour annuler ou modifier une réservation confirmée (changement de dates, d’appartement ou de nombre de voyageurs), contactez-nous dès que possible sur WhatsApp au {mobile} ou par téléphone au {fixed}, avec votre référence de réservation. Toute modification reste soumise à la disponibilité de l’appartement.',
      },
      {
        note: '**Annulation gratuite jusqu’à 7 jours avant l’arrivée. Passé ce délai, en cas d’annulation tardive ou de non-présentation, la première nuit est due. Le paiement s’effectuant à l’arrivée, ce montant reste dû et est confirmé par l’administration.**',
      },
      { h: 'Réservations via d’autres plateformes' },
      {
        p: 'Si vous avez réservé via une plateforme tierce (par exemple Booking.com ou Airbnb), les conditions d’annulation de cette plateforme s’appliquent et l’annulation doit être effectuée depuis votre compte sur cette plateforme.',
      },
      { h: 'Notre engagement' },
      {
        p: 'Si, exceptionnellement, nous ne pouvions pas honorer une réservation confirmée, notre administration vous contacterait au plus tôt pour vous proposer une solution (autre appartement de la collection ou autres dates). Les modalités précises sont **à confirmer par l’administration**.',
      },
    ],
  },
  en: {
    metaTitle: 'Cancellation and Change Policy',
    metaDescription:
      'Cancellation and change policy for Centrico Hospitality bookings, Tangier. Payment on arrival, no online prepayment.',
    eyebrow: 'Your booking',
    titleA: 'Cancellation &',
    titleB: 'changes',
    intro:
      'No prepayment is requested on this website: your stay is paid for on arrival. Here is how to cancel or change a request.',
    blocks: [
      { h: 'Request awaiting confirmation' },
      {
        p: 'A request sent through this website becomes final only once our team has confirmed it. Until it is confirmed, you may cancel it at any time, free of charge, by messaging us on WhatsApp at {mobile} or calling {fixed}, quoting your request reference (format CTR-XXXXXX).',
      },
      { h: 'Confirmed booking' },
      {
        p: 'To cancel or change a confirmed booking (different dates, apartment or number of guests), contact us as soon as possible on WhatsApp at {mobile} or by phone at {fixed}, with your booking reference. Any change remains subject to the apartment’s availability.',
      },
      {
        note: '**Free cancellation up to 7 days before arrival. After that deadline, in the event of late cancellation or no-show, the first night is due. As payment is made on arrival, this amount remains payable and is confirmed by our team.**',
      },
      { h: 'Bookings through other platforms' },
      {
        p: 'If you booked through a third-party platform (for example Booking.com or Airbnb), that platform’s cancellation terms apply and the cancellation must be made from your account on that platform.',
      },
      { h: 'Our commitment' },
      {
        p: 'If, exceptionally, we were unable to honour a confirmed booking, our team would contact you as early as possible to offer a solution (another apartment in the collection or other dates). The precise arrangements are **to be confirmed by our team**.',
      },
    ],
  },
  ar: {
    metaTitle: 'سياسة الإلغاء والتعديل',
    metaDescription:
      'سياسة إلغاء وتعديل حجوزات سنتريكو للضيافة في طنجة. الدفع عند الوصول، ولا دفع مسبق عبر الإنترنت.',
    eyebrow: 'حجزكم',
    titleA: 'الإلغاء',
    titleB: 'والتعديل',
    intro:
      'لا يُطلب أي دفع مسبق على هذا الموقع: تُسدد إقامتكم عند الوصول. وإليكم كيفية إلغاء طلب أو تعديله.',
    blocks: [
      { h: 'طلب في انتظار التأكيد' },
      {
        p: 'لا يصبح الطلب المرسل عبر هذا الموقع نهائيًا إلا بعد تأكيد فريق الإدارة. وما دام غير مؤكد، يمكنكم إلغاؤه في أي وقت دون رسوم، بمراسلتنا عبر واتساب على {mobile} أو بالهاتف على {fixed}، مع ذكر مرجع طلبكم (على صيغة CTR-XXXXXX).',
      },
      { h: 'حجز مؤكد' },
      {
        p: 'لإلغاء حجز مؤكد أو تعديله (تغيير التواريخ أو الشقة أو عدد الضيوف)، اتصلوا بنا في أقرب وقت عبر واتساب على {mobile} أو بالهاتف على {fixed}، مع مرجع حجزكم. ويبقى أي تعديل خاضعًا لتوفر الشقة.',
      },
      {
        note: '**الإلغاء مجاني حتى 7 أيام قبل الوصول. وبعد هذا الأجل، في حال الإلغاء المتأخر أو عدم الحضور، تُستحق الليلة الأولى. وبما أن الدفع يتم عند الوصول، يبقى هذا المبلغ مستحقاً وتؤكده الإدارة.**',
      },
      { h: 'الحجوزات عبر منصات أخرى' },
      {
        p: 'إذا حجزتم عبر منصة خارجية (مثل Booking.com أو Airbnb)، تنطبق شروط إلغاء تلك المنصة، ويجب إجراء الإلغاء من حسابكم عليها.',
      },
      { h: 'التزامنا' },
      {
        p: 'إذا تعذر علينا، استثناءً، الوفاء بحجز مؤكد، سيتصل بكم فريق الإدارة في أقرب وقت لاقتراح حل (شقة أخرى من المجموعة أو تواريخ أخرى). والإجراءات الدقيقة **قيد تأكيد فريق الإدارة**.',
      },
    ],
  },
  es: {
    metaTitle: 'Política de cancelación y modificación',
    metaDescription:
      'Política de cancelación y modificación de las reservas de Centrico Hospitality, Tánger. Pago a la llegada, sin pago anticipado en línea.',
    eyebrow: 'Su reserva',
    titleA: 'Cancelación y',
    titleB: 'modificación',
    intro:
      'No se pide ningún pago anticipado en este sitio: su estancia se paga a la llegada. Así puede cancelar o modificar una solicitud.',
    blocks: [
      { h: 'Solicitud en espera de confirmación' },
      {
        p: 'Una solicitud enviada a través de este sitio solo es definitiva tras la confirmación de nuestra administración. Mientras no esté confirmada, puede cancelarla en cualquier momento, sin gastos, escribiéndonos por WhatsApp al {mobile} o por teléfono al {fixed}, indicando su referencia de solicitud (formato CTR-XXXXXX).',
      },
      { h: 'Reserva confirmada' },
      {
        p: 'Para cancelar o modificar una reserva confirmada (cambio de fechas, de apartamento o de número de huéspedes), contáctenos lo antes posible por WhatsApp al {mobile} o por teléfono al {fixed}, con su referencia de reserva. Toda modificación queda sujeta a la disponibilidad del apartamento.',
      },
      {
        note: '**Cancelación gratuita hasta 7 días antes de la llegada. Pasado ese plazo, en caso de cancelación tardía o no presentación, se deberá la primera noche. Como el pago se realiza a la llegada, este importe queda pendiente y lo confirma la administración.**',
      },
      { h: 'Reservas a través de otras plataformas' },
      {
        p: 'Si ha reservado a través de una plataforma externa (por ejemplo Booking.com o Airbnb), se aplican las condiciones de cancelación de esa plataforma y la cancelación debe realizarse desde su cuenta en ella.',
      },
      { h: 'Nuestro compromiso' },
      {
        p: 'Si, excepcionalmente, no pudiéramos cumplir una reserva confirmada, nuestra administración le contactaría lo antes posible para proponerle una solución (otro apartamento de la colección u otras fechas). Las modalidades precisas están **por confirmar por la administración**.',
      },
    ],
  },
};

export const CONFIDENTIALITE: Record<Lang, PolicyDoc> = {
  fr: {
    metaTitle: 'Politique de confidentialité',
    metaDescription:
      'Politique de confidentialité de Centrico Hospitality (Tanger) — traitement des données personnelles conformément à la loi marocaine 09-08.',
    eyebrow: 'Vos données',
    titleA: 'Politique de',
    titleB: 'confidentialité',
    intro:
      'Centrico Hospitality (Tanger, Maroc) traite vos données personnelles conformément à la loi marocaine n° 09-08 relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel.',
    blocks: [
      { h: 'Responsable du traitement' },
      {
        p: 'Centrico Hospitality — CENTRICO 1, Av Tarik Ibn Ziad N°64, Idrissia, Tanger ; CENTRICO 2, Rue Florencia Lt 74, Bendiban, Tanger. Téléphone fixe : {fixed} · WhatsApp : {mobile}.',
      },
      { h: 'Données que nous collectons' },
      { p: 'Lorsque vous envoyez une demande de réservation sur ce site, nous collectons uniquement :' },
      {
        ul: [
          'votre nom complet ;',
          'votre numéro de téléphone (utilisé pour vous confirmer la demande, notamment via WhatsApp) ;',
          'votre adresse e-mail, si vous la renseignez (facultatif) ;',
          'les détails de votre séjour demandé : appartement, dates, nombre de voyageurs et demandes particulières éventuelles.',
        ],
      },
      { p: 'Aucune donnée de paiement n’est collectée sur ce site : le paiement de votre séjour s’effectue à l’arrivée.' },
      { h: 'Finalités' },
      {
        ul: [
          'traiter et confirmer votre demande de réservation ;',
          'vous contacter au sujet de votre séjour (confirmation, arrivée, modification) ;',
          'gérer notre calendrier de réservations et nos obligations légales et comptables.',
        ],
      },
      { p: 'Vos données ne sont ni vendues ni cédées à des tiers à des fins publicitaires.' },
      { h: 'Base légale et consentement' },
      {
        p: 'Le traitement repose sur votre consentement, recueilli lors de l’envoi du formulaire de demande, et sur l’exécution des mesures précontractuelles prises à votre demande (loi 09-08).',
      },
      { h: 'Durée de conservation' },
      {
        p: 'Vos données sont conservées le temps nécessaire au traitement de votre demande et de votre séjour, puis archivées selon nos obligations légales. La durée d’archivage précise est **à confirmer par l’administration**.',
      },
      { h: 'Vos droits' },
      {
        p: 'Conformément à la loi 09-08, vous disposez d’un droit d’accès, de rectification et d’opposition au traitement de vos données personnelles. Pour exercer ces droits, contactez-nous par téléphone au {fixed} ou sur WhatsApp au {mobile}, en précisant votre référence de demande si vous en avez une. Vous pouvez également saisir la Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP).',
      },
      {
        note: 'Le statut de déclaration du traitement auprès de la CNDP est **à confirmer par l’administration**.',
      },
      { h: 'Cookies et services tiers' },
      {
        p: 'Ce site n’utilise pas de cookies publicitaires. Un cookie de préférence de langue peut être déposé pour mémoriser la langue que vous avez choisie. Les cartes intégrées sont fournies par Google Maps : leur affichage peut entraîner le dépôt de cookies par Google, selon sa propre politique de confidentialité. Les liens WhatsApp vous redirigent vers le service WhatsApp (Meta), soumis à ses conditions. Des événements de mesure d’audience anonymes (clics WhatsApp / téléphone / demande de réservation) peuvent être enregistrés pour améliorer notre service, sans identification personnelle.',
      },
      { h: 'Sécurité' },
      {
        p: 'L’accès à vos données est limité à l’administration de Centrico Hospitality, dans le cadre de la gestion des réservations.',
      },
      { small: 'Dernière mise à jour : à confirmer par l’administration.' },
    ],
  },
  en: {
    metaTitle: 'Privacy Policy',
    metaDescription:
      'Privacy policy of Centrico Hospitality (Tangier) — personal data processing in accordance with Moroccan Law 09-08.',
    eyebrow: 'Your data',
    titleA: 'Privacy',
    titleB: 'policy',
    intro:
      'Centrico Hospitality (Tangier, Morocco) processes your personal data in accordance with Moroccan Law No. 09-08 on the protection of individuals with regard to the processing of personal data.',
    blocks: [
      { h: 'Data controller' },
      {
        p: 'Centrico Hospitality — CENTRICO 1, Av Tarik Ibn Ziad N°64, Idrissia, Tangier; CENTRICO 2, Rue Florencia Lt 74, Bendiban, Tangier. Landline: {fixed} · WhatsApp: {mobile}.',
      },
      { h: 'Data we collect' },
      { p: 'When you send a booking request through this website, we collect only:' },
      {
        ul: [
          'your full name;',
          'your phone number (used to confirm your request, in particular via WhatsApp);',
          'your email address, if you provide it (optional);',
          'the details of your requested stay: apartment, dates, number of guests and any special requests.',
        ],
      },
      { p: 'No payment data is collected on this website: payment for your stay is made on arrival.' },
      { h: 'Purposes' },
      {
        ul: [
          'to process and confirm your booking request;',
          'to contact you about your stay (confirmation, arrival, changes);',
          'to manage our booking calendar and our legal and accounting obligations.',
        ],
      },
      { p: 'Your data is neither sold nor transferred to third parties for advertising purposes.' },
      { h: 'Legal basis and consent' },
      {
        p: 'Processing is based on your consent, obtained when you submit the request form, and on pre-contractual measures taken at your request (Law 09-08).',
      },
      { h: 'Retention period' },
      {
        p: 'Your data is kept for as long as necessary to process your request and your stay, then archived in line with our legal obligations. The precise archiving period is **to be confirmed by our team**.',
      },
      { h: 'Your rights' },
      {
        p: 'In accordance with Law 09-08, you have the right to access, rectify and object to the processing of your personal data. To exercise these rights, contact us by phone at {fixed} or on WhatsApp at {mobile}, quoting your request reference if you have one. You may also contact the National Commission for the Control of Personal Data Protection (CNDP).',
      },
      {
        note: 'The status of the processing declaration with the CNDP is **to be confirmed by our team**.',
      },
      { h: 'Cookies and third-party services' },
      {
        p: 'This website does not use advertising cookies. A language-preference cookie may be set to remember the language you have chosen. Embedded maps are provided by Google Maps: displaying them may cause Google to set cookies, under its own privacy policy. WhatsApp links redirect you to the WhatsApp service (Meta), subject to its terms. Anonymous audience-measurement events (WhatsApp / phone / booking-request clicks) may be recorded to improve our service, without personal identification.',
      },
      { h: 'Security' },
      { p: 'Access to your data is limited to the Centrico Hospitality team, for booking management purposes.' },
      { small: 'Last updated: to be confirmed by our team.' },
    ],
  },
  ar: {
    metaTitle: 'سياسة الخصوصية',
    metaDescription:
      'سياسة خصوصية سنتريكو للضيافة (طنجة) — معالجة المعطيات الشخصية وفقًا للقانون المغربي 09-08.',
    eyebrow: 'معطياتكم',
    titleA: 'سياسة',
    titleB: 'الخصوصية',
    intro:
      'تعالج سنتريكو للضيافة (طنجة، المغرب) معطياتكم الشخصية وفقًا للقانون المغربي رقم 09-08 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي.',
    blocks: [
      { h: 'المسؤول عن المعالجة' },
      {
        p: 'سنتريكو للضيافة — سنتريكو 1، شارع طارق بن زياد رقم 64، الإدريسية، طنجة؛ سنتريكو 2، شارع فلورنسيا، القطعة 74، بندبان، طنجة. الهاتف الثابت: {fixed} · واتساب: {mobile}.',
      },
      { h: 'المعطيات التي نجمعها' },
      { p: 'عندما ترسلون طلب حجز عبر هذا الموقع، لا نجمع سوى:' },
      {
        ul: [
          'اسمكم الكامل؛',
          'رقم هاتفكم (يُستخدم لتأكيد طلبكم، ولا سيما عبر واتساب)؛',
          'بريدكم الإلكتروني، إن أدخلتموه (اختياري)؛',
          'تفاصيل إقامتكم المطلوبة: الشقة والتواريخ وعدد الضيوف وأي طلبات خاصة.',
        ],
      },
      { p: 'لا تُجمع أي معطيات دفع على هذا الموقع: يتم دفع ثمن إقامتكم عند الوصول.' },
      { h: 'الأغراض' },
      {
        ul: [
          'معالجة طلب الحجز وتأكيده؛',
          'الاتصال بكم بشأن إقامتكم (التأكيد والوصول والتعديل)؛',
          'تدبير تقويم حجوزاتنا والتزاماتنا القانونية والمحاسبية.',
        ],
      },
      { p: 'لا تُباع معطياتكم ولا تُنقل إلى أطراف ثالثة لأغراض إعلانية.' },
      { h: 'الأساس القانوني والموافقة' },
      {
        p: 'تستند المعالجة إلى موافقتكم، التي تُجمع عند إرسال نموذج الطلب، وإلى تنفيذ الإجراءات ما قبل التعاقد المتخذة بناءً على طلبكم (القانون 09-08).',
      },
      { h: 'مدة الحفظ' },
      {
        p: 'تُحفظ معطياتكم للمدة اللازمة لمعالجة طلبكم وإقامتكم، ثم تُحفظ في الأرشيف وفق التزاماتنا القانونية. ومدة الأرشفة الدقيقة **قيد تأكيد فريق الإدارة**.',
      },
      { h: 'حقوقكم' },
      {
        p: 'وفقًا للقانون 09-08، لكم حق الولوج إلى معطياتكم الشخصية وتصحيحها والتعرض على معالجتها. ولممارسة هذه الحقوق، اتصلوا بنا بالهاتف على {fixed} أو عبر واتساب على {mobile}، مع ذكر مرجع طلبكم إن كان لديكم. ويمكنكم أيضًا التوجه إلى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي (CNDP).',
      },
      {
        note: 'وضعية التصريح بالمعالجة لدى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي **قيد تأكيد فريق الإدارة**.',
      },
      { h: 'ملفات تعريف الارتباط وخدمات الأطراف الثالثة' },
      {
        p: 'لا يستخدم هذا الموقع ملفات تعريف ارتباط إعلانية. وقد يوضع ملف تعريف ارتباط لتفضيل اللغة لتذكر اللغة التي اخترتموها. والخرائط المدمجة توفرها خرائط Google: وقد يؤدي عرضها إلى وضع ملفات تعريف ارتباط من طرف Google، وفق سياسة الخصوصية الخاصة بها. وروابط واتساب تحيلكم إلى خدمة واتساب (Meta)، الخاضعة لشروطها. وقد تُسجل أحداث قياس جمهور مجهولة الهوية (نقرات واتساب / الهاتف / طلب الحجز) لتحسين خدمتنا، دون تعريف شخصي.',
      },
      { h: 'الأمن' },
      { p: 'الولوج إلى معطياتكم مقتصر على فريق إدارة سنتريكو للضيافة، في إطار تدبير الحجوزات.' },
      { small: 'آخر تحديث: قيد تأكيد فريق الإدارة.' },
    ],
  },
  es: {
    metaTitle: 'Política de privacidad',
    metaDescription:
      'Política de privacidad de Centrico Hospitality (Tánger) — tratamiento de datos personales conforme a la ley marroquí 09-08.',
    eyebrow: 'Sus datos',
    titleA: 'Política de',
    titleB: 'privacidad',
    intro:
      'Centrico Hospitality (Tánger, Marruecos) trata sus datos personales conforme a la ley marroquí n.º 09-08 relativa a la protección de las personas físicas en lo que respecta al tratamiento de datos de carácter personal.',
    blocks: [
      { h: 'Responsable del tratamiento' },
      {
        p: 'Centrico Hospitality — CENTRICO 1, Av. Tarik Ibn Ziad N.º 64, Idrissia, Tánger; CENTRICO 2, calle Florencia Lt 74, Bendiban, Tánger. Teléfono fijo: {fixed} · WhatsApp: {mobile}.',
      },
      { h: 'Datos que recogemos' },
      { p: 'Cuando envía una solicitud de reserva a través de este sitio, recogemos únicamente:' },
      {
        ul: [
          'su nombre completo;',
          'su número de teléfono (utilizado para confirmar su solicitud, en particular por WhatsApp);',
          'su dirección de correo electrónico, si la facilita (opcional);',
          'los detalles de la estancia solicitada: apartamento, fechas, número de huéspedes y posibles peticiones especiales.',
        ],
      },
      { p: 'No se recogen datos de pago en este sitio: el pago de su estancia se realiza a la llegada.' },
      { h: 'Finalidades' },
      {
        ul: [
          'tramitar y confirmar su solicitud de reserva;',
          'contactarle en relación con su estancia (confirmación, llegada, modificación);',
          'gestionar nuestro calendario de reservas y nuestras obligaciones legales y contables.',
        ],
      },
      { p: 'Sus datos no se venden ni se ceden a terceros con fines publicitarios.' },
      { h: 'Base legal y consentimiento' },
      {
        p: 'El tratamiento se basa en su consentimiento, recogido al enviar el formulario de solicitud, y en la ejecución de las medidas precontractuales adoptadas a petición suya (ley 09-08).',
      },
      { h: 'Plazo de conservación' },
      {
        p: 'Sus datos se conservan el tiempo necesario para tramitar su solicitud y su estancia, y después se archivan según nuestras obligaciones legales. El plazo exacto de archivo está **por confirmar por la administración**.',
      },
      { h: 'Sus derechos' },
      {
        p: 'Conforme a la ley 09-08, tiene derecho de acceso, rectificación y oposición al tratamiento de sus datos personales. Para ejercer estos derechos, contáctenos por teléfono al {fixed} o por WhatsApp al {mobile}, indicando su referencia de solicitud si tiene una. También puede acudir a la Comisión Nacional de control de la protección de Datos de carácter Personal (CNDP).',
      },
      {
        note: 'El estado de la declaración del tratamiento ante la CNDP está **por confirmar por la administración**.',
      },
      { h: 'Cookies y servicios de terceros' },
      {
        p: 'Este sitio no utiliza cookies publicitarias. Puede depositarse una cookie de preferencia de idioma para recordar el idioma que ha elegido. Los mapas integrados los proporciona Google Maps: su visualización puede implicar el depósito de cookies por parte de Google, según su propia política de privacidad. Los enlaces de WhatsApp le redirigen al servicio WhatsApp (Meta), sujeto a sus condiciones. Pueden registrarse eventos anónimos de medición de audiencia (clics de WhatsApp / teléfono / solicitud de reserva) para mejorar nuestro servicio, sin identificación personal.',
      },
      { h: 'Seguridad' },
      {
        p: 'El acceso a sus datos está limitado a la administración de Centrico Hospitality, en el marco de la gestión de reservas.',
      },
      { small: 'Última actualización: por confirmar por la administración.' },
    ],
  },
};
