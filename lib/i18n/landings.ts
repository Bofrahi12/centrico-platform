// Segment landing pages (Ultimate 2026-12-12): Luxury / Family /
// Romantic / Central apartments in Tangier, in FR/AR/EN/ES.
//
// Genuine-content rule: every claim below is a verified fact already
// published elsewhere on this site (unit counts, capacities, addresses,
// documented photo character, check-in/out, pay-on-arrival, no on-site
// parking, approximate airport/beach distances, surprises on request).
// No invented landmarks, prices, ratings or proximity claims. Each page
// links real units from the live inventory; ratings render from the DB
// with source + count, never as a house aggregate.
import type { Lang } from './index';

export interface LandingCopy {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  titleA: string;
  titleB: string;
  intro: string;
  sections: { h: string; p: string }[];
  unitsTitle: string;
  unitsLead: string;
  faqs: { q: string; a: string }[];
  navLabel: string;
}

export interface Landing {
  slug: string;
  heroPhoto: string;
  heroAltUnit: string;
  units: string[];
  copy: Record<Lang, LandingCopy>;
}

export const LANDINGS: Landing[] = [
  {
    slug: 'appartements-luxe-tanger',
    heroPhoto: '/media/units/centrico-4-1.jpg',
    heroAltUnit: 'Centrico 4',
    units: ['centrico-4', 'centrico-17', 'centrico-1', 'centrico-16'],
    copy: {
      fr: {
        metaTitle: 'Appartements de luxe à Tanger | CENTRICO Hospitality',
        metaDescription:
          'Appartements meublés de luxe à Tanger : terrasse signature à Idrissia, grand format à Bendiban, photos réelles, notes Booking.com et Airbnb sourcées, réservation directe et paiement à l’arrivée.',
        eyebrow: 'La collection signature',
        titleA: 'Appartements de luxe',
        titleB: 'à Tanger',
        intro:
          'Le luxe, chez Centrico, n’est pas un décor : c’est l’espace d’un vrai appartement, la lumière de ses pièces et le calme d’une adresse privée. Dix-treize appartements meublés à Idrissia et Bendiban, chacun photographié tel qu’il est — voici ceux qui portent le mieux la signature de la maison.',
        sections: [
          {
            h: 'La terrasse signature d’Idrissia',
            p: 'Au cinquième étage de CENTRICO 1, avenue Tarik Ibn Ziad, Centrico 4 déploie une longue terrasse le long d’un séjour au plafond de bois. Deux chambres, cinq voyageurs, 70 m² : les matins dehors, les soirées dans la chaleur du bois. C’est l’appartement que nos voyageurs photographient le plus — et le seul dont la terrasse est confirmée sans réserve.',
          },
          {
            h: 'Le grand format de Bendiban',
            p: 'Rue Florencia, Centrico 17 est le plus grand appartement de Bendiban : 65 m², deux chambres, cinq voyageurs, et un balcon photographié au coucher du soleil face à la ville. À côté, Centrico 16 mise sur la lumière : des baies vitrées d’angle ouvrent le séjour sur le vert, prolongées par le balcon et sa table pour deux.',
          },
          {
            h: 'Un service à taille humaine',
            p: 'Réservation directe, sans intermédiaire : vous envoyez votre demande, notre administration vérifie la disponibilité et confirme personnellement, vous payez à l’arrivée — aucun prépaiement en ligne. Arrivée entre 14:00 et 23:00, départ entre 08:00 et 12:00. Les surprises romantiques se préparent sur demande, et chaque note affichée est sourcée, datée et rattachée à son appartement.',
          },
        ],
        unitsTitle: 'Les appartements signature',
        unitsLead: 'Photos réelles et capacités indiquées, confirmées lors de la demande. Tarifs indicatifs selon les dates, prix définitif confirmé par l’administration.',
        faqs: [
          { q: 'Quel est l’appartement le plus luxueux de la collection ?', a: 'Centrico 4, à Idrissia, est notre signature : longue terrasse au cinquième étage, séjour au plafond de bois, deux chambres pour cinq voyageurs. À Bendiban, Centrico 17 (65 m²) est le grand format de la maison.' },
          { q: 'Les notes affichées sont-elles vérifiables ?', a: 'Oui. Chaque note vient de l’annonce Booking.com ou Airbnb de l’appartement concerné, relevée le 11/12/2026, avec son nombre d’avis. Nous ne publions ni note de la maison, ni témoignage inventé.' },
          { q: 'Comment réserver un appartement de luxe à Tanger en direct ?', a: 'Vérifiez vos dates en ligne ou écrivez-nous sur WhatsApp : notre administration confirme personnellement votre demande et vous payez à l’arrivée, sans prépaiement en ligne.' },
          { q: 'Peut-on demander une surprise romantique ?', a: 'Oui, sur demande via WhatsApp, dans les deux maisons. Le contenu et le tarif de la surprise sont confirmés par l’administration avant votre arrivée.' },
        ],
        navLabel: 'Appartements de luxe',
      },
      en: {
        metaTitle: 'Luxury Apartments in Tangier | CENTRICO Hospitality',
        metaDescription:
          'Luxury furnished apartments in Tangier: signature terrace in Idrissia, large format in Bendiban, real photos, sourced Booking.com and Airbnb ratings, direct booking and payment on arrival.',
        eyebrow: 'The signature collection',
        titleA: 'Luxury apartments',
        titleB: 'in Tangier',
        intro:
          'Luxury at Centrico is not a décor: it is the space of a real apartment, the light in its rooms and the calm of a private address. Seventeen furnished apartments in Idrissia and Bendiban, each photographed as it is — here are the ones that carry the house’s signature best.',
        sections: [
          {
            h: 'Idrissia’s signature terrace',
            p: 'On the fifth floor of CENTRICO 1, Avenue Tarik Ibn Ziad, Centrico 4 unfolds a long terrace alongside a wood-ceilinged living room. Two bedrooms, five guests, 70 m²: mornings outside, evenings in the warmth of timber. It is the apartment our guests photograph most — and the only one whose terrace is confirmed without reservation.',
          },
          {
            h: 'Bendiban’s large format',
            p: 'On Rue Florencia, Centrico 17 is Bendiban’s largest apartment: 65 m², two bedrooms, five guests, and a balcony photographed at sunset facing the city. Beside it, Centrico 16 bets on light: corner picture windows open the living room onto the green, extended by the balcony and its table for two.',
          },
          {
            h: 'Human-scale service',
            p: 'Direct booking, no intermediary: you send your request, our team checks availability and confirms personally, you pay on arrival — no online prepayment. Check-in 14:00–23:00, check-out 08:00–12:00. Romantic surprises are prepared on request, and every rating shown is sourced, dated and tied to its apartment.',
          },
        ],
        unitsTitle: 'The signature apartments',
        unitsLead: 'Real photos and stated capacities, confirmed when you enquire. Indicative rates depending on dates, final price confirmed by our team.',
        faqs: [
          { q: 'Which is the most luxurious apartment in the collection?', a: 'Centrico 4 in Idrissia is our signature: a long fifth-floor terrace, a wood-ceilinged living room, two bedrooms for five guests. In Bendiban, Centrico 17 (65 m²) is the house’s large format.' },
          { q: 'Can the ratings shown be verified?', a: 'Yes. Each rating comes from that apartment’s Booking.com or Airbnb listing, checked on 11 Dec 2026, with its review count. We publish no house rating and no invented testimonial.' },
          { q: 'How do I book a luxury apartment in Tangier direct?', a: 'Check your dates online or message us on WhatsApp: our team confirms your request personally and you pay on arrival, with no online prepayment.' },
          { q: 'Can I request a romantic surprise?', a: 'Yes, on request via WhatsApp, in both houses. The content and price of the surprise are confirmed by our team before you arrive.' },
        ],
        navLabel: 'Luxury apartments',
      },
      ar: {
        metaTitle: 'شقق فاخرة في طنجة | CENTRICO Hospitality',
        metaDescription:
          'شقق مفروشة فاخرة في طنجة: تراس بصمة في الإدريسية، صيغة كبيرة في بندبان، صور حقيقية، تقييمات Booking.com وAirbnb موثقة المصدر، حجز مباشر ودفع عند الوصول.',
        eyebrow: 'مجموعة البصمة',
        titleA: 'شقق فاخرة',
        titleB: 'في طنجة',
        intro:
          'الفخامة لدى سنتريكو ليست ديكورًا: إنها فضاء شقة حقيقية، وضوء غرفها، وهدوء عنوان خاص. سبع عشرة شقة مفروشة في الإدريسية وبندبان، كل منها مصورة كما هي — وهذه هي التي تحمل بصمة البيت على أفضل وجه.',
        sections: [
          {
            h: 'تراس الإدريسية البصمة',
            p: 'في الطابق الخامس من سنتريكو 1، بشارع طارق بن زياد، تمد سنتريكو 4 تراسًا طويلًا بمحاذاة صالون بسقف خشبي. غرفتا نوم، خمسة ضيوف، 70 مترًا مربعًا: صباحات في الخارج وأمسيات في دفء الخشب. إنها الشقة التي يصورها ضيوفنا أكثر — والوحيدة التي تراسها مؤكد دون تحفظ.',
          },
          {
            h: 'الصيغة الكبيرة في بندبان',
            p: 'في شارع فلورنسيا، سنتريكو 17 هي أكبر شقة في بندبان: 65 مترًا مربعًا، غرفتا نوم، خمسة ضيوف، وبالكون مصور عند الغروب يطل على المدينة. وبجانبها، تراهن سنتريكو 16 على الضوء: نوافذ واسعة في الزاوية تفتح الصالون على الخضرة، يمدها البالكون وطاولته لشخصين.',
          },
          {
            h: 'خدمة على مقاس الإنسان',
            p: 'حجز مباشر دون وسيط: ترسلون طلبكم، تتحقق الإدارة من التوفر وتؤكد شخصيًا، وتدفعون عند الوصول — دون دفع مسبق عبر الإنترنت. الوصول بين 14:00 و23:00 والمغادرة بين 08:00 و12:00. تُهيَّأ المفاجآت الرومانسية عند الطلب، وكل تقييم معروض موثق المصدر ومؤرخ ومرتبط بشقته.',
          },
        ],
        unitsTitle: 'شقق البصمة',
        unitsLead: 'صور حقيقية وطاقة استيعابية مذكورة، تُؤكد عند الطلب. أسعار إرشادية حسب التواريخ، والثمن النهائي تؤكده الإدارة.',
        faqs: [
          { q: 'ما هي أفخم شقة في المجموعة؟', a: 'سنتريكو 4 في الإدريسية هي بصمتنا: تراس طويل في الطابق الخامس، صالون بسقف خشبي، غرفتا نوم لخمسة ضيوف. وفي بندبان، سنتريكو 17 (65 مترًا مربعًا) هي الصيغة الكبيرة للبيت.' },
          { q: 'هل يمكن التحقق من التقييمات المعروضة؟', a: 'نعم. كل تقييم يأتي من إعلان الشقة المعنية على Booking.com أو Airbnb، تم التحقق منه في 11/12/2026، مع عدد آرائه. لا ننشر أي تقييم للبيت ولا أي شهادة مخترعة.' },
          { q: 'كيف أحجز شقة فاخرة في طنجة مباشرة؟', a: 'تحققوا من تواريخكم عبر الإنترنت أو راسلونا عبر واتساب: تؤكد الإدارة طلبكم شخصيًا وتدفعون عند الوصول، دون دفع مسبق عبر الإنترنت.' },
          { q: 'هل يمكن طلب مفاجأة رومانسية؟', a: 'نعم، عند الطلب عبر واتساب، في البيتين. محتوى المفاجأة وسعرها تؤكدهما الإدارة قبل وصولكم.' },
        ],
        navLabel: 'شقق فاخرة',
      },
      es: {
        metaTitle: 'Apartamentos de lujo en Tánger | CENTRICO Hospitality',
        metaDescription:
          'Apartamentos amueblados de lujo en Tánger: terraza firma en Idrissia, formato grande en Bendiban, fotos reales, valoraciones de Booking.com y Airbnb con fuente, reserva directa y pago a la llegada.',
        eyebrow: 'La colección firma',
        titleA: 'Apartamentos de lujo',
        titleB: 'en Tánger',
        intro:
          'El lujo, en Centrico, no es un decorado: es el espacio de un apartamento de verdad, la luz de sus habitaciones y la calma de una dirección privada. Diecisiete apartamentos amueblados en Idrissia y Bendiban, cada uno fotografiado tal como es — estos son los que mejor llevan la firma de la casa.',
        sections: [
          {
            h: 'La terraza firma de Idrissia',
            p: 'En la quinta planta de CENTRICO 1, avenida Tarik Ibn Ziad, Centrico 4 despliega una larga terraza junto a un salón con techo de madera. Dos dormitorios, cinco huéspedes, 70 m²: mañanas al aire libre, noches en el calor de la madera. Es el apartamento que más fotografían nuestros huéspedes — y el único cuya terraza está confirmada sin reservas.',
          },
          {
            h: 'El formato grande de Bendiban',
            p: 'En la calle Florencia, Centrico 17 es el apartamento más grande de Bendiban: 65 m², dos dormitorios, cinco huéspedes y un balcón fotografiado al atardecer frente a la ciudad. A su lado, Centrico 16 apuesta por la luz: ventanales esquineros abren el salón al verde, prolongados por el balcón y su mesa para dos.',
          },
          {
            h: 'Un servicio a escala humana',
            p: 'Reserva directa, sin intermediarios: envía su solicitud, nuestra administración verifica la disponibilidad y confirma personalmente, y paga a la llegada — sin pago anticipado en línea. Llegada entre las 14:00 y las 23:00, salida entre las 08:00 y las 12:00. Las sorpresas románticas se preparan bajo petición, y cada valoración mostrada tiene fuente, fecha y apartamento propio.',
          },
        ],
        unitsTitle: 'Los apartamentos firma',
        unitsLead: 'Fotos reales y capacidades indicadas, confirmadas al solicitar. Tarifas orientativas según las fechas, precio definitivo confirmado por la administración.',
        faqs: [
          { q: '¿Cuál es el apartamento más lujoso de la colección?', a: 'Centrico 4, en Idrissia, es nuestra firma: larga terraza en la quinta planta, salón con techo de madera, dos dormitorios para cinco huéspedes. En Bendiban, Centrico 17 (65 m²) es el formato grande de la casa.' },
          { q: '¿Se pueden verificar las valoraciones mostradas?', a: 'Sí. Cada valoración procede del anuncio de Booking.com o Airbnb del apartamento correspondiente, consultado el 11/12/2026, con su número de opiniones. No publicamos ninguna nota de la casa ni testimonios inventados.' },
          { q: '¿Cómo reservo directamente un apartamento de lujo en Tánger?', a: 'Compruebe sus fechas en línea o escríbanos por WhatsApp: nuestra administración confirma personalmente su solicitud y paga a la llegada, sin pago anticipado en línea.' },
          { q: '¿Puedo pedir una sorpresa romántica?', a: 'Sí, bajo petición por WhatsApp, en ambas casas. El contenido y la tarifa de la sorpresa los confirma la administración antes de su llegada.' },
        ],
        navLabel: 'Apartamentos de lujo',
      },
    },
  },
  {
    slug: 'appartements-famille-tanger',
    heroPhoto: '/media/units/centrico-1-1.jpg',
    heroAltUnit: 'Centrico 1',
    units: ['centrico-1', 'centrico-3', 'centrico-4', 'centrico-17', 'centrico-2'],
    copy: {
      fr: {
        metaTitle: 'Appartements familiaux à Tanger | CENTRICO Hospitality',
        metaDescription:
          'Appartements familiaux meublés à Tanger : cinq deux-chambres pour cinq voyageurs à Idrissia et Bendiban, cuisine équipée, réservation directe, paiement à l’arrivée.',
        eyebrow: 'Séjourner en famille',
        titleA: 'Appartements familiaux',
        titleB: 'à Tanger',
        intro:
          'En famille, on ne cherche pas une chambre : on cherche un lieu de vie. Nos cinq appartements de deux chambres accueillent jusqu’à cinq voyageurs, avec un séjour où l’on se retrouve, une cuisine équipée et deux vraies chambres séparées — à Idrissia comme à Bendiban.',
        sections: [
          {
            h: 'Idrissia, l’adresse des familles',
            p: 'CENTRICO 1, avenue Tarik Ibn Ziad, réunit quatre grands deux-chambres pour cinq voyageurs chacun (surface de Centrico 2 à confirmer). Centrico 1 combine chambre double et chambre aux lits jumeaux — la configuration que les familles demandent le plus. Centrico 2 ajoute un coin bureau pour les parents qui travaillent, Centrico 3 est le plus commenté de la collection sur Airbnb, et Centrico 4 ouvre sa longue terrasse au cinquième étage. Les étages élevés se rejoignent par les escaliers, sans ascenseur signalé : dites-le-nous si c’est un point important.',
          },
          {
            h: 'Bendiban, le grand format familial',
            p: 'Pour les familles qui préfèrent Bendiban, Centrico 17 offre 65 m², deux chambres et cinq voyageurs, avec un balcon photographié au coucher du soleil et une chambre aux lits jumeaux. C’est le pendant familial des pieds-à-terre d’une chambre de la même adresse, rue Florencia.',
          },
          {
            h: 'Le pratique, sans surprise',
            p: 'Arrivée entre 14:00 et 23:00, départ entre 08:00 et 12:00. Aucun prépaiement en ligne : vous payez à l’arrivée, après confirmation personnelle de notre administration. Pas de parking sur place — écrivez-nous avant l’arrivée, nous vous guiderons. Les animaux sont acceptés sur demande, à confirmer. L’aéroport de Tanger est à environ 11 km et la plage à environ 2,5 km, à titre indicatif.',
          },
        ],
        unitsTitle: 'Nos deux-chambres familiaux',
        unitsLead: 'Cinq appartements, cinq voyageurs chacun. Capacités indiquées (confirmées lors de la demande), photos réelles, tarifs indicatifs selon les dates.',
        faqs: [
          { q: 'Combien de voyageurs accueillent les appartements familiaux ?', a: 'Jusqu’à cinq voyageurs chacun, avec deux chambres séparées. La capacité exacte est vérifiée par notre administration lors de la confirmation.' },
          { q: 'Y a-t-il des lits jumeaux pour les enfants ?', a: 'Centrico 1 et Centrico 17 disposent d’une chambre aux lits jumeaux, visible sur leurs photos réelles. Pour les autres appartements, demandez-nous la configuration exacte sur WhatsApp avant de réserver.' },
          { q: 'Les appartements familiaux ont-ils une cuisine ?', a: 'Oui, la cuisine équipée fait partie des services de nos deux établissements ; les détails sont confirmés par l’administration selon l’appartement choisi.' },
          { q: 'Faut-il payer à l’avance pour une réservation familiale ?', a: 'Non. Aucun prépaiement en ligne : votre demande est confirmée personnellement par l’administration et vous payez à l’arrivée.' },
        ],
        navLabel: 'Appartements familiaux',
      },
      en: {
        metaTitle: 'Family Apartments in Tangier | CENTRICO Hospitality',
        metaDescription:
          'Furnished family apartments in Tangier: five two-bedrooms for five guests in Idrissia and Bendiban, equipped kitchen, direct booking, payment on arrival.',
        eyebrow: 'Staying as a family',
        titleA: 'Family apartments',
        titleB: 'in Tangier',
        intro:
          'As a family, you are not looking for a room: you are looking for a place to live. Our five two-bedroom apartments host up to five guests, with a living room to gather in, an equipped kitchen and two real separate bedrooms — in Idrissia and Bendiban alike.',
        sections: [
          {
            h: 'Idrissia, the family address',
            p: 'CENTRICO 1, Avenue Tarik Ibn Ziad, brings together four generous two-bedrooms for five guests each (Centrico 2 surface to be confirmed). Centrico 1 combines a double room with a twin bedroom — the layout families ask for most. Centrico 2 adds a work corner for working parents, Centrico 3 is the most reviewed of the collection on Airbnb, and Centrico 4 opens its long fifth-floor terrace. Upper floors are reached by stairs, with no lift reported: tell us if that matters to you.',
          },
          {
            h: 'Bendiban, the family large format',
            p: 'For families who prefer Bendiban, Centrico 17 offers 65 m², two bedrooms and five guests, with a balcony photographed at sunset and a twin bedroom. It is the family counterpart to the one-bedroom pieds-à-terre at the same address, Rue Florencia.',
          },
          {
            h: 'The practical side, no surprises',
            p: 'Check-in 14:00–23:00, check-out 08:00–12:00. No online prepayment: you pay on arrival, after personal confirmation by our team. No on-site parking — message us before arrival and we will guide you. Pets are welcome on request, to be confirmed. Tangier airport is about 11 km away and the beach about 2.5 km, indicatively.',
          },
        ],
        unitsTitle: 'Our family two-bedrooms',
        unitsLead: 'Five apartments, five guests each. Stated capacities (confirmed when you enquire), real photos, indicative rates depending on dates.',
        faqs: [
          { q: 'How many guests do the family apartments host?', a: 'Up to five guests each, with two separate bedrooms. Exact capacity is checked by our team when confirming.' },
          { q: 'Are there twin beds for children?', a: 'Centrico 1 and Centrico 17 have a twin bedroom, shown in their real photos. For the other apartments, ask us for the exact layout on WhatsApp before booking.' },
          { q: 'Do the family apartments have a kitchen?', a: 'Yes, the equipped kitchen is among the services of both our properties; details are confirmed by our team for the chosen apartment.' },
          { q: 'Do I pay in advance for a family booking?', a: 'No. No online prepayment: your request is confirmed personally by our team and you pay on arrival.' },
        ],
        navLabel: 'Family apartments',
      },
      ar: {
        metaTitle: 'شقق عائلية في طنجة | CENTRICO Hospitality',
        metaDescription:
          'شقق عائلية مفروشة في طنجة: خمس شقق بغرفتين لخمسة ضيوف في الإدريسية وبندبان، مطبخ مجهز، حجز مباشر، دفع عند الوصول.',
        eyebrow: 'الإقامة مع العائلة',
        titleA: 'شقق عائلية',
        titleB: 'في طنجة',
        intro:
          'مع العائلة، لا تبحثون عن غرفة: تبحثون عن مكان للعيش. شققنا الخمس بغرفتي نوم تستقبل ما يصل إلى خمسة ضيوف، مع صالون تلتقون فيه ومطبخ مجهز وغرفتي نوم منفصلتين حقيقيتين — في الإدريسية كما في بندبان.',
        sections: [
          {
            h: 'الإدريسية، عنوان العائلات',
            p: 'تجمع سنتريكو 1، بشارع طارق بن زياد، أربع شقق واسعة بغرفتين لخمسة ضيوف لكل منها (مساحة سنتريكو 2 قيد التأكيد). تجمع سنتريكو 1 بين غرفة مزدوجة وغرفة بسريرين منفصلين — التوزيع الذي تطلبه العائلات أكثر. تضيف سنتريكو 2 ركنًا للعمل للوالدين العاملين، وسنتريكو 3 هي الأكثر تعليقًا في المجموعة على Airbnb، وسنتريكو 4 تفتح تراسها الطويل في الطابق الخامس. الطوابق العلوية تُبلغ بالسلالم، دون مصعد مُعلن: أخبرونا إذا كان ذلك مهمًا لكم.',
          },
          {
            h: 'بندبان، الصيغة العائلية الكبيرة',
            p: 'للعائلات التي تفضل بندبان، تقدم سنتريكو 17 مساحة 65 مترًا مربعًا وغرفتي نوم وخمسة ضيوف، مع بالكون مصور عند الغروب وغرفة بسريرين منفصلين. إنها النظير العائلي للشقق الصغيرة بغرفة واحدة في العنوان نفسه، بشارع فلورنسيا.',
          },
          {
            h: 'الجانب العملي، دون مفاجآت',
            p: 'الوصول بين 14:00 و23:00 والمغادرة بين 08:00 و12:00. لا دفع مسبق عبر الإنترنت: تدفعون عند الوصول، بعد تأكيد شخصي من الإدارة. لا موقف سيارات في عين المكان — راسلونا قبل الوصول وسنرشدكم. الحيوانات الأليفة مرحب بها عند الطلب، قيد التأكيد. يبعد مطار طنجة حوالي 11 كم والشاطئ حوالي 2.5 كم، على سبيل الإرشاد.',
          },
        ],
        unitsTitle: 'شققنا العائلية بغرفتين',
        unitsLead: 'خمس شقق، خمسة ضيوف لكل منها. طاقة استيعابية مذكورة (تُؤكد عند الطلب)، صور حقيقية، أسعار إرشادية حسب التواريخ.',
        faqs: [
          { q: 'كم عدد الضيوف الذين تستقبلهم الشقق العائلية؟', a: 'ما يصل إلى خمسة ضيوف لكل منها، مع غرفتي نوم منفصلتين. تتحقق الإدارة من الطاقة الاستيعابية الدقيقة عند التأكيد.' },
          { q: 'هل توجد أسرّة منفصلة للأطفال؟', a: 'لدى سنتريكو 1 وسنتريكو 17 غرفة بسريرين منفصلين، ظاهرة في صورهما الحقيقية. لبقية الشقق، اسألونا عن التوزيع الدقيق عبر واتساب قبل الحجز.' },
          { q: 'هل لدى الشقق العائلية مطبخ؟', a: 'نعم، المطبخ المجهز من خدمات مؤسستينا؛ والتفاصيل تؤكدها الإدارة حسب الشقة المختارة.' },
          { q: 'هل يجب الدفع مسبقًا لحجز عائلي؟', a: 'لا. لا دفع مسبق عبر الإنترنت: تؤكد الإدارة طلبكم شخصيًا وتدفعون عند الوصول.' },
        ],
        navLabel: 'شقق عائلية',
      },
      es: {
        metaTitle: 'Apartamentos familiares en Tánger | CENTRICO Hospitality',
        metaDescription:
          'Apartamentos familiares amueblados en Tánger: cinco apartamentos de dos dormitorios para cinco huéspedes en Idrissia y Bendiban, cocina equipada, reserva directa, pago a la llegada.',
        eyebrow: 'Alojarse en familia',
        titleA: 'Apartamentos familiares',
        titleB: 'en Tánger',
        intro:
          'En familia no se busca una habitación: se busca un lugar donde vivir. Nuestros cinco apartamentos de dos dormitorios acogen hasta cinco huéspedes, con un salón donde reunirse, una cocina equipada y dos dormitorios separados de verdad — tanto en Idrissia como en Bendiban.',
        sections: [
          {
            h: 'Idrissia, la dirección de las familias',
            p: 'CENTRICO 1, avenida Tarik Ibn Ziad, reúne cuatro amplios apartamentos de dos dormitorios para cinco huéspedes cada uno (superficie de Centrico 2 por confirmar). Centrico 1 combina dormitorio doble y dormitorio de camas gemelas — la distribución que más piden las familias. Centrico 2 añade un rincón de trabajo para los padres que trabajan, Centrico 3 es el más comentado de la colección en Airbnb y Centrico 4 abre su larga terraza en la quinta planta. A las plantas altas se llega por las escaleras, sin ascensor señalado: díganos si es importante para usted.',
          },
          {
            h: 'Bendiban, el formato familiar grande',
            p: 'Para las familias que prefieren Bendiban, Centrico 17 ofrece 65 m², dos dormitorios y cinco huéspedes, con un balcón fotografiado al atardecer y un dormitorio de camas gemelas. Es la contrapartida familiar de los refugios de un dormitorio de la misma dirección, calle Florencia.',
          },
          {
            h: 'Lo práctico, sin sorpresas',
            p: 'Llegada entre las 14:00 y las 23:00, salida entre las 08:00 y las 12:00. Sin pago anticipado en línea: paga a la llegada, tras la confirmación personal de nuestra administración. Sin aparcamiento en el establecimiento — escríbanos antes de llegar y le guiaremos. Las mascotas se admiten bajo petición, por confirmar. El aeropuerto de Tánger está a unos 11 km y la playa a unos 2,5 km, a título orientativo.',
          },
        ],
        unitsTitle: 'Nuestros apartamentos familiares de dos dormitorios',
        unitsLead: 'Cinco apartamentos, cinco huéspedes cada uno. Capacidades indicadas (confirmadas al solicitar), fotos reales, tarifas orientativas según las fechas.',
        faqs: [
          { q: '¿Cuántos huéspedes acogen los apartamentos familiares?', a: 'Hasta cinco huéspedes cada uno, con dos dormitorios separados. La capacidad exacta la verifica nuestra administración al confirmar.' },
          { q: '¿Hay camas gemelas para los niños?', a: 'Centrico 1 y Centrico 17 disponen de un dormitorio de camas gemelas, visible en sus fotos reales. Para los demás apartamentos, pregúntenos la distribución exacta por WhatsApp antes de reservar.' },
          { q: '¿Los apartamentos familiares tienen cocina?', a: 'Sí, la cocina equipada forma parte de los servicios de nuestros dos establecimientos; los detalles los confirma la administración según el apartamento elegido.' },
          { q: '¿Hay que pagar por adelantado una reserva familiar?', a: 'No. Sin pago anticipado en línea: su solicitud la confirma personalmente la administración y paga a la llegada.' },
        ],
        navLabel: 'Apartamentos familiares',
      },
    },
  },
  {
    slug: 'sejour-romantique-tanger',
    heroPhoto: '/media/poster-romantic.jpg',
    heroAltUnit: 'Centrico',
    units: ['centrico-4', 'centrico-5', 'centrico-12', 'centrico-16'],
    copy: {
      fr: {
        metaTitle: 'Séjour romantique à Tanger | CENTRICO Hospitality',
        metaDescription:
          'Séjour romantique à Tanger en appartement meublé : terrasse signature, balcons face au jardin, surprises romantiques sur demande, réservation directe et paiement à l’arrivée.',
        eyebrow: 'Notre signature',
        titleA: 'Séjour romantique',
        titleB: 'à Tanger',
        intro:
          'Une demande, un anniversaire, ou simplement l’envie de marquer le séjour : à Tanger, entre deux mers, nos appartements se prêtent aux parenthèses à deux. Et notre équipe peut préparer une surprise romantique dans votre appartement, sur simple demande.',
        sections: [
          {
            h: 'Les surprises, notre signature',
            p: 'C’est le service qui nous distingue : sur demande via WhatsApp, notre équipe prépare une surprise romantique dans votre appartement avant votre arrivée. Anniversaire, occasion romantique ou demande sur mesure — dites-nous l’occasion et la date, nous nous occupons du reste. Le contenu et le tarif sont confirmés par l’administration avant le séjour, sans mauvaise surprise.',
          },
          {
            h: 'Les appartements du moment à deux',
            p: 'Centrico 4 et sa longue terrasse au cinquième étage d’Idrissia pour les soirées dehors. À Bendiban, Centrico 5 et son patio au mur jaune, Centrico 12 et ses deux fauteuils de balcon face au jardin, Centrico 16 et ses baies vitrées face au vert. Des pieds-à-terre d’une chambre pour trois voyageurs au plus — à taille de couple, avec un vrai séjour et une cuisine équipée.',
          },
          {
            h: 'Réserver en direct, en toute simplicité',
            p: 'Vérifiez vos dates en ligne ou écrivez-nous sur WhatsApp : notre administration confirme personnellement, vous payez à l’arrivée, aucun prépaiement en ligne. Arrivée entre 14:00 et 23:00, départ entre 08:00 et 12:00. Pour préparer le reste du séjour, notre guide de Tanger couvre la médina, la kasbah, la corniche et le cap Spartel.',
          },
        ],
        unitsTitle: 'Nos appartements pour deux',
        unitsLead: 'Terrasse confirmée, balcons et patio photographiés tels quels. Surprise romantique sur demande dans chacun.',
        faqs: [
          { q: 'Comment demander une surprise romantique ?', a: 'Écrivez-nous sur WhatsApp avec votre occasion et votre date : notre équipe prépare la surprise dans votre appartement et l’administration vous confirme le contenu et le tarif avant l’arrivée.' },
          { q: 'Quel appartement choisir pour un séjour en couple ?', a: 'Centrico 4 pour la terrasse signature d’Idrissia ; à Bendiban, Centrico 5 (patio jaune), Centrico 12 (balcon face au jardin) ou Centrico 16 (baies vitrées face au vert).' },
          { q: 'Les balcons sont-ils confirmés ?', a: 'Seule la terrasse de Centrico 4 est confirmée sans réserve. Les balcons des autres appartements sont visibles sur leurs photos réelles et leur confirmation exacte est en cours auprès de l’administration — demandez-nous pour vos dates.' },
          { q: 'Peut-on arriver tard pour une occasion spéciale ?', a: 'L’arrivée se fait entre 14:00 et 23:00. Pour une arrivée en dehors de ces horaires, écrivez-nous à l’avance : elle reste soumise à l’accord de l’administration.' },
        ],
        navLabel: 'Séjour romantique',
      },
      en: {
        metaTitle: 'Romantic Stay in Tangier | CENTRICO Hospitality',
        metaDescription:
          'Romantic stay in Tangier in a furnished apartment: signature terrace, garden balconies, romantic surprises on request, direct booking and payment on arrival.',
        eyebrow: 'Our signature',
        titleA: 'Romantic stay',
        titleB: 'in Tangier',
        intro:
          'A proposal, a birthday, or simply the wish to mark the stay: in Tangier, between two seas, our apartments lend themselves to time for two. And our team can prepare a romantic surprise in your apartment, on simple request.',
        sections: [
          {
            h: 'The surprises, our signature',
            p: 'It is the service that sets us apart: on request via WhatsApp, our team prepares a romantic surprise in your apartment before you arrive. Birthday, romantic occasion or tailor-made request — tell us the occasion and the date, we take care of the rest. Content and price are confirmed by our team before the stay, with no unwelcome surprises.',
          },
          {
            h: 'The apartments for two',
            p: 'Centrico 4 and its long fifth-floor terrace in Idrissia for evenings outside. In Bendiban, Centrico 5 and its yellow-walled patio, Centrico 12 and its two balcony armchairs facing the garden, Centrico 16 and its picture windows facing the green. One-bedroom pieds-à-terre for up to three guests — couple-sized, with a real living room and an equipped kitchen.',
          },
          {
            h: 'Book direct, simply',
            p: 'Check your dates online or message us on WhatsApp: our team confirms personally, you pay on arrival, no online prepayment. Check-in 14:00–23:00, check-out 08:00–12:00. To plan the rest of the stay, our Tangier guide covers the medina, the kasbah, the corniche and Cap Spartel.',
          },
        ],
        unitsTitle: 'Our apartments for two',
        unitsLead: 'Confirmed terrace, balconies and patio photographed as they are. Romantic surprise on request in each.',
        faqs: [
          { q: 'How do I request a romantic surprise?', a: 'Message us on WhatsApp with your occasion and date: our team prepares the surprise in your apartment and confirms the content and price before you arrive.' },
          { q: 'Which apartment for a couple’s stay?', a: 'Centrico 4 for Idrissia’s signature terrace; in Bendiban, Centrico 5 (yellow patio), Centrico 12 (garden balcony) or Centrico 16 (picture windows facing the green).' },
          { q: 'Are the balconies confirmed?', a: 'Only Centrico 4’s terrace is confirmed without reservation. The other apartments’ balconies are visible in their real photos and exact confirmation is pending with our team — ask us for your dates.' },
          { q: 'Can we arrive late for a special occasion?', a: 'Check-in is 14:00–23:00. For arrival outside these hours, message us in advance: it remains subject to our team’s agreement.' },
        ],
        navLabel: 'Romantic stay',
      },
      ar: {
        metaTitle: 'إقامة رومانسية في طنجة | CENTRICO Hospitality',
        metaDescription:
          'إقامة رومانسية في طنجة في شقة مفروشة: تراس بصمة، بالكونات تطل على الحديقة، مفاجآت رومانسية عند الطلب، حجز مباشر ودفع عند الوصول.',
        eyebrow: 'بصمتنا',
        titleA: 'إقامة رومانسية',
        titleB: 'في طنجة',
        intro:
          'طلب يد، أو عيد ميلاد، أو ببساطة الرغبة في جعل الإقامة مميزة: في طنجة، بين بحرين، تصلح شققنا لوقت لشخصين. ويمكن لفريقنا تحضير مفاجأة رومانسية في شقتكم، عند الطلب ببساطة.',
        sections: [
          {
            h: 'المفاجآت، بصمتنا',
            p: 'إنها الخدمة التي تميزنا: عند الطلب عبر واتساب، يهيئ فريقنا مفاجأة رومانسية في شقتكم قبل وصولكم. عيد ميلاد أو مناسبة رومانسية أو طلب على المقاس — أخبرونا بالمناسبة والتاريخ ونتكفل بالباقي. المحتوى والسعر تؤكدهما الإدارة قبل الإقامة، دون مفاجآت غير سارة.',
          },
          {
            h: 'شقق اللحظات لشخصين',
            p: 'سنتريكو 4 وتراسها الطويل في الطابق الخامس بالإدريسية لأمسيات في الخارج. وفي بندبان، سنتريكو 5 وفناؤها ذو الجدار الأصفر، وسنتريكو 12 وكرسيا بالكونها المطلان على الحديقة، وسنتريكو 16 ونوافذها الواسعة المطلة على الخضرة. شقق صغيرة بغرفة واحدة لثلاثة ضيوف كحد أقصى — على مقاس الأزواج، مع صالون حقيقي ومطبخ مجهز.',
          },
          {
            h: 'الحجز المباشر، ببساطة',
            p: 'تحققوا من تواريخكم عبر الإنترنت أو راسلونا عبر واتساب: تؤكد الإدارة شخصيًا، وتدفعون عند الوصول، دون دفع مسبق عبر الإنترنت. الوصول بين 14:00 و23:00 والمغادرة بين 08:00 و12:00. ولتحضير بقية الإقامة، يغطي دليلنا لطنجة المدينة القديمة والقصبة والكورنيش ورأس سبارطيل.',
          },
        ],
        unitsTitle: 'شققنا لشخصين',
        unitsLead: 'تراس مؤكد، وبالكونات وفناء مصورة كما هي. مفاجأة رومانسية عند الطلب في كل منها.',
        faqs: [
          { q: 'كيف أطلب مفاجأة رومانسية؟', a: 'راسلونا عبر واتساب مع مناسبتكم وتاريخكم: يهيئ فريقنا المفاجأة في شقتكم وتؤكد الإدارة المحتوى والسعر قبل وصولكم.' },
          { q: 'أي شقة لإقامة زوجين؟', a: 'سنتريكو 4 لتراس الإدريسية البصمة؛ وفي بندبان، سنتريكو 5 (الفناء الأصفر) أو سنتريكو 12 (بالكون الحديقة) أو سنتريكو 16 (النوافذ الواسعة على الخضرة).' },
          { q: 'هل البالكونات مؤكدة؟', a: 'تراس سنتريكو 4 وحده مؤكد دون تحفظ. بالكونات الشقق الأخرى ظاهرة في صورها الحقيقية والتأكيد الدقيق قيد الإنجاز لدى الإدارة — اسألونا عن تواريخكم.' },
          { q: 'هل يمكن الوصول متأخرًا لمناسبة خاصة؟', a: 'الوصول بين 14:00 و23:00. للوصول خارج هذه الأوقات، راسلونا مسبقًا: يبقى خاضعًا لموافقة الإدارة.' },
        ],
        navLabel: 'إقامة رومانسية',
      },
      es: {
        metaTitle: 'Estancia romántica en Tánger | CENTRICO Hospitality',
        metaDescription:
          'Estancia romántica en Tánger en apartamento amueblado: terraza firma, balcones frente al jardín, sorpresas románticas bajo petición, reserva directa y pago a la llegada.',
        eyebrow: 'Nuestra firma',
        titleA: 'Estancia romántica',
        titleB: 'en Tánger',
        intro:
          'Una pedida, un cumpleaños o simplemente las ganas de hacer especial la estancia: en Tánger, entre dos mares, nuestros apartamentos se prestan a los paréntesis para dos. Y nuestro equipo puede preparar una sorpresa romántica en su apartamento, con solo pedirla.',
        sections: [
          {
            h: 'Las sorpresas, nuestra firma',
            p: 'Es el servicio que nos distingue: bajo petición por WhatsApp, nuestro equipo prepara una sorpresa romántica en su apartamento antes de su llegada. Cumpleaños, ocasión romántica o petición a medida — díganos la ocasión y la fecha, nos ocupamos del resto. El contenido y la tarifa los confirma la administración antes de la estancia, sin sorpresas desagradables.',
          },
          {
            h: 'Los apartamentos para dos',
            p: 'Centrico 4 y su larga terraza en la quinta planta de Idrissia para las noches al aire libre. En Bendiban, Centrico 5 y su patio de pared amarilla, Centrico 12 y sus dos sillones de balcón frente al jardín, Centrico 16 y sus ventanales frente al verde. Refugios de un dormitorio para hasta tres huéspedes — a tamaño de pareja, con un salón de verdad y cocina equipada.',
          },
          {
            h: 'Reservar directamente, con sencillez',
            p: 'Compruebe sus fechas en línea o escríbanos por WhatsApp: nuestra administración confirma personalmente, paga a la llegada, sin pago anticipado en línea. Llegada entre las 14:00 y las 23:00, salida entre las 08:00 y las 12:00. Para preparar el resto de la estancia, nuestra guía de Tánger cubre la medina, la alcazaba, el paseo marítimo y el cabo Espartel.',
          },
        ],
        unitsTitle: 'Nuestros apartamentos para dos',
        unitsLead: 'Terraza confirmada, balcones y patio fotografiados tal cual. Sorpresa romántica bajo petición en cada uno.',
        faqs: [
          { q: '¿Cómo pido una sorpresa romántica?', a: 'Escríbanos por WhatsApp con su ocasión y su fecha: nuestro equipo prepara la sorpresa en su apartamento y la administración le confirma el contenido y la tarifa antes de la llegada.' },
          { q: '¿Qué apartamento elegir para una estancia en pareja?', a: 'Centrico 4 por la terraza firma de Idrissia; en Bendiban, Centrico 5 (patio amarillo), Centrico 12 (balcón frente al jardín) o Centrico 16 (ventanales frente al verde).' },
          { q: '¿Los balcones están confirmados?', a: 'Solo la terraza de Centrico 4 está confirmada sin reservas. Los balcones de los demás apartamentos se ven en sus fotos reales y su confirmación exacta está en curso con la administración — pregúntenos para sus fechas.' },
          { q: '¿Se puede llegar tarde para una ocasión especial?', a: 'La llegada es entre las 14:00 y las 23:00. Para llegar fuera de estos horarios, escríbanos con antelación: queda sujeto al acuerdo de la administración.' },
        ],
        navLabel: 'Estancia romántica',
      },
    },
  },
  {
    slug: 'appartements-centre-tanger',
    heroPhoto: '/media/units/centrico-16-1.jpg',
    heroAltUnit: 'Centrico 16',
    units: ['centrico-1', 'centrico-5', 'centrico-16', 'centrico-17'],
    copy: {
      fr: {
        metaTitle: 'Appartements au centre de Tanger | CENTRICO Hospitality',
        metaDescription:
          'Appartements meublés à Tanger, à Idrissia et Bendiban : deux adresses, dix-sept appartements, réservation directe, confirmation personnelle et paiement à l’arrivée.',
        eyebrow: 'Deux adresses en ville',
        titleA: 'Appartements au centre',
        titleB: 'de Tanger',
        intro:
          'Séjourner à Tanger, c’est choisir son quartier. Centrico vous accueille à deux adresses de la ville — Idrissia, avenue Tarik Ibn Ziad, et Bendiban, rue Florencia — avec dix-sept appartements meublés, du pied-à-terre d’une chambre au grand deux-chambres familial.',
        sections: [
          {
            h: 'Idrissia — CENTRICO 1',
            p: 'Avenue Tarik Ibn Ziad N°64, quatre grands appartements de deux chambres pour cinq voyageurs chacun, dont la terrasse signature du cinquième étage. C’est l’adresse des familles et des séjours qui prennent leur temps, avec cuisine équipée et séjour généreux dans chaque appartement.',
          },
          {
            h: 'Bendiban — CENTRICO 2',
            p: 'Rue Florencia Lt 74, treize appartements à taille humaine : surtout des pieds-à-terre d’une chambre pour trois voyageurs — balcons face au jardin, baies vitrées face au vert, patio au mur jaune — plus quatre grands deux-chambres familiaux pour cinq voyageurs (affectation de certaines unités à confirmer). L’adresse des courts séjours et des couples.',
          },
          {
            h: 'Ce qu’il faut savoir, en toute honnêteté',
            p: 'Nous ne promettons ni distances inventées ni parking que nous n’avons pas : pas de parking sur place aux deux adresses, écrivez-nous avant l’arrivée et nous vous guiderons. À titre indicatif, l’aéroport de Tanger est à environ 11 km et la plage à environ 2,5 km. Arrivée 14:00–23:00, départ 08:00–12:00, réservation directe confirmée personnellement, paiement à l’arrivée.',
          },
        ],
        unitsTitle: 'Un aperçu des deux adresses',
        unitsLead: 'Quatre appartements, deux quartiers. La collection complète compte dix-sept appartements.',
        faqs: [
          { q: 'Où se trouvent les appartements Centrico à Tanger ?', a: 'À deux adresses : CENTRICO 1, avenue Tarik Ibn Ziad N°64 à Idrissia, et CENTRICO 2, rue Florencia Lt 74 à Bendiban. Chaque fiche indique l’adresse exacte et la carte.' },
          { q: 'Idrissia ou Bendiban, quel quartier choisir ?', a: 'Idrissia pour les grands deux-chambres familiaux (cinq voyageurs) ; Bendiban pour les pieds-à-terre d’une chambre (trois voyageurs) et un grand format familial. Notre guide comparatif détaille le choix.' },
          { q: 'Y a-t-il un parking au centre ?', a: 'Pas de parking sur place, ni à Idrissia ni à Bendiban. Écrivez-nous avant votre arrivée, nous vous guiderons vers les options à proximité.' },
          { q: 'À quelle distance sont l’aéroport et la plage ?', a: 'À titre indicatif, l’aéroport de Tanger est à environ 11 km et la plage de Tanger à environ 2,5 km de nos adresses. Les temps de trajet varient selon le trafic.' },
        ],
        navLabel: 'Appartements au centre',
      },
      en: {
        metaTitle: 'Central Apartments in Tangier | CENTRICO Hospitality',
        metaDescription:
          'Furnished apartments in Tangier, in Idrissia and Bendiban: two addresses, seventeen apartments, direct booking, personal confirmation and payment on arrival.',
        eyebrow: 'Two city addresses',
        titleA: 'Central apartments',
        titleB: 'in Tangier',
        intro:
          'Staying in Tangier means choosing your district. Centrico welcomes you at two city addresses — Idrissia, Avenue Tarik Ibn Ziad, and Bendiban, Rue Florencia — with seventeen furnished apartments, from one-bedroom pieds-à-terre to the large family two-bedroom.',
        sections: [
          {
            h: 'Idrissia — CENTRICO 1',
            p: 'Avenue Tarik Ibn Ziad N°64: four generous two-bedroom apartments for five guests each, including the fifth-floor signature terrace. It is the address for families and unhurried stays, with an equipped kitchen and a generous living room in every apartment.',
          },
          {
            h: 'Bendiban — CENTRICO 2',
            p: 'Rue Florencia Lt 74: thirteen human-scale apartments, mostly one-bedroom pieds-à-terre for three guests — garden balconies, picture windows facing the green, a yellow-walled patio — plus four large family two-bedrooms for five guests (some units’ assignment to be confirmed). The address for short stays and couples.',
          },
          {
            h: 'What to know, honestly',
            p: 'We promise neither invented distances nor parking we do not have: no on-site parking at either address — message us before arrival and we will guide you. Indicatively, Tangier airport is about 11 km away and the beach about 2.5 km. Check-in 14:00–23:00, check-out 08:00–12:00, direct booking confirmed personally, payment on arrival.',
          },
        ],
        unitsTitle: 'A glimpse of both addresses',
        unitsLead: 'Four apartments, two districts. The full collection counts seventeen apartments.',
        faqs: [
          { q: 'Where are the Centrico apartments in Tangier?', a: 'At two addresses: CENTRICO 1, Avenue Tarik Ibn Ziad N°64 in Idrissia, and CENTRICO 2, Rue Florencia Lt 74 in Bendiban. Each page shows the exact address and map.' },
          { q: 'Idrissia or Bendiban, which district to choose?', a: 'Idrissia for the generous family two-bedrooms (five guests); Bendiban for one-bedroom pieds-à-terre (three guests) and large family formats. Our comparison guide details the choice.' },
          { q: 'Is there parking in the centre?', a: 'No on-site parking in Idrissia or Bendiban. Message us before arrival and we will guide you to nearby options.' },
          { q: 'How far are the airport and the beach?', a: 'Indicatively, Tangier airport is about 11 km and Tangier beach about 2.5 km from our addresses. Journey times vary with traffic.' },
        ],
        navLabel: 'Central apartments',
      },
      ar: {
        metaTitle: 'شقق في وسط طنجة | CENTRICO Hospitality',
        metaDescription:
          'شقق مفروشة في طنجة، في الإدريسية وبندبان: عنوانان، سبع عشرة شقة، حجز مباشر، تأكيد شخصي ودفع عند الوصول.',
        eyebrow: 'عنوانان في المدينة',
        titleA: 'شقق في وسط',
        titleB: 'طنجة',
        intro:
          'الإقامة في طنجة تعني اختيار حيكم. تستقبلكم سنتريكو في عنوانين بالمدينة — الإدريسية، بشارع طارق بن زياد، وبندبان، بشارع فلورنسيا — مع سبع عشرة شقة مفروشة، من الشقة الصغيرة بغرفة واحدة إلى الشقة العائلية الكبيرة بغرفتين.',
        sections: [
          {
            h: 'الإدريسية — سنتريكو 1',
            p: 'شارع طارق بن زياد رقم 64: أربع شقق واسعة بغرفتي نوم لخمسة ضيوف لكل منها، منها تراس البصمة في الطابق الخامس. إنها عنوان العائلات والإقامات على مهل، مع مطبخ مجهز وصالون واسع في كل شقة.',
          },
          {
            h: 'بندبان — سنتريكو 2',
            p: 'شارع فلورنسيا رقم 74: ثلاث عشرة شقة على مقاس الإنسان، أغلبها شقق صغيرة بغرفة واحدة لثلاثة ضيوف — بالكونات على الحديقة، ونوافذ واسعة على الخضرة، وفناء بجدار أصفر — إضافة إلى أربع شقق عائلية كبيرة بغرفتين لخمسة ضيوف (انتماء بعض الوحدات قيد التأكيد). عنوان الإقامات القصيرة والأزواج.',
          },
          {
            h: 'ما يجب معرفته، بكل صدق',
            p: 'لا نعد بمسافات مخترعة ولا بموقف لا نملكه: لا موقف سيارات في عين المكان في العنوانين — راسلونا قبل الوصول وسنرشدكم. على سبيل الإرشاد، يبعد مطار طنجة حوالي 11 كم والشاطئ حوالي 2.5 كم. الوصول 14:00–23:00 والمغادرة 08:00–12:00، حجز مباشر يؤكد شخصيًا، ودفع عند الوصول.',
          },
        ],
        unitsTitle: 'لمحة عن العنوانين',
        unitsLead: 'أربع شقق وحيّان. المجموعة الكاملة تضم سبع عشرة شقة.',
        faqs: [
          { q: 'أين تقع شقق سنتريكو في طنجة؟', a: 'في عنوانين: سنتريكو 1، شارع طارق بن زياد رقم 64 في الإدريسية، وسنتريكو 2، شارع فلورنسيا رقم 74 في بندبان. كل صفحة تُظهر العنوان الدقيق والخريطة.' },
          { q: 'الإدريسية أم بندبان، أي حي تختارون؟', a: 'الإدريسية للشقق العائلية الواسعة بغرفتين (خمسة ضيوف)؛ وبندبان للشقق الصغيرة بغرفة واحدة (ثلاثة ضيوف) وصيغة عائلية كبيرة. دليلنا المقارن يفصّل الاختيار.' },
          { q: 'هل يوجد موقف سيارات في الوسط؟', a: 'لا موقف سيارات في عين المكان، لا في الإدريسية ولا في بندبان. راسلونا قبل الوصول وسنرشدكم إلى الخيارات القريبة.' },
          { q: 'ما مسافة المطار والشاطئ؟', a: 'على سبيل الإرشاد، يبعد مطار طنجة حوالي 11 كم وشاطئ طنجة حوالي 2.5 كم عن عنوانينا. تختلف أوقات التنقل حسب حركة المرور.' },
        ],
        navLabel: 'شقق في الوسط',
      },
      es: {
        metaTitle: 'Apartamentos céntricos en Tánger | CENTRICO Hospitality',
        metaDescription:
          'Apartamentos amueblados en Tánger, en Idrissia y Bendiban: dos direcciones, diecisiete apartamentos, reserva directa, confirmación personal y pago a la llegada.',
        eyebrow: 'Dos direcciones en la ciudad',
        titleA: 'Apartamentos céntricos',
        titleB: 'en Tánger',
        intro:
          'Alojarse en Tánger es elegir barrio. Centrico le acoge en dos direcciones de la ciudad — Idrissia, avenida Tarik Ibn Ziad, y Bendiban, calle Florencia — con diecisiete apartamentos amueblados, del refugio de un dormitorio al amplio apartamento familiar de dos dormitorios.',
        sections: [
          {
            h: 'Idrissia — CENTRICO 1',
            p: 'Avenida Tarik Ibn Ziad N.º 64: cuatro amplios apartamentos de dos dormitorios para cinco huéspedes cada uno, entre ellos la terraza firma de la quinta planta. Es la dirección de las familias y de las estancias sin prisa, con cocina equipada y salón generoso en cada apartamento.',
          },
          {
            h: 'Bendiban — CENTRICO 2',
            p: 'Calle Florencia Lt 74: trece apartamentos a escala humana, sobre todo refugios de un dormitorio para tres huéspedes — balcones frente al jardín, ventanales frente al verde, patio de pared amarilla — además de cuatro amplios apartamentos familiares de dos dormitorios para cinco huéspedes (asignación de algunas unidades por confirmar). La dirección de las cortas estancias y las parejas.',
          },
          {
            h: 'Lo que conviene saber, con honestidad',
            p: 'No prometemos distancias inventadas ni un aparcamiento que no tenemos: sin aparcamiento en el establecimiento en ninguna de las dos direcciones — escríbanos antes de llegar y le guiaremos. A título orientativo, el aeropuerto de Tánger está a unos 11 km y la playa a unos 2,5 km. Llegada 14:00–23:00, salida 08:00–12:00, reserva directa confirmada personalmente, pago a la llegada.',
          },
        ],
        unitsTitle: 'Un vistazo a ambas direcciones',
        unitsLead: 'Cuatro apartamentos, dos barrios. La colección completa cuenta con diecisiete apartamentos.',
        faqs: [
          { q: '¿Dónde están los apartamentos Centrico en Tánger?', a: 'En dos direcciones: CENTRICO 1, avenida Tarik Ibn Ziad N.º 64 en Idrissia, y CENTRICO 2, calle Florencia Lt 74 en Bendiban. Cada ficha indica la dirección exacta y el mapa.' },
          { q: '¿Idrissia o Bendiban, qué barrio elegir?', a: 'Idrissia para los amplios apartamentos familiares de dos dormitorios (cinco huéspedes); Bendiban para los refugios de un dormitorio (tres huéspedes) y un formato familiar grande. Nuestra guía comparativa detalla la elección.' },
          { q: '¿Hay aparcamiento en el centro?', a: 'Sin aparcamiento en el establecimiento, ni en Idrissia ni en Bendiban. Escríbanos antes de llegar y le guiaremos hacia las opciones cercanas.' },
          { q: '¿A qué distancia están el aeropuerto y la playa?', a: 'A título orientativo, el aeropuerto de Tánger está a unos 11 km y la playa de Tánger a unos 2,5 km de nuestras direcciones. Los tiempos de trayecto varían según el tráfico.' },
        ],
        navLabel: 'Apartamentos céntricos',
      },
    },
  },
];

export const LANDING_SLUGS = LANDINGS.map((l) => l.slug);

export function landingBySlug(slug: string): Landing | undefined {
  return LANDINGS.find((l) => l.slug === slug);
}
