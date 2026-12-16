import type { PolicyDoc } from './policy';
import type { Lang } from './index';

// Original comparison guide (Organic Growth V1.0). Verified facts only:
// unit counts/capacities from the DB/editorial layer, addresses as seeded,
// airport 11 km / beach 2.5 km approximate distances, no invented
// landmarks, prices, ratings or neighbourhood claims.
export const GUIDE_COMPARE: Record<Lang, PolicyDoc> = {
  fr: {
    metaTitle: 'Idrissia ou Bendiban ? Appartement à Tanger | CENTRICO',
    metaDescription:
      'Idrissia (4 deux-chambres) ou Bendiban (13 appartements) ? Adresses, capacités, réservation directe à Tanger, paiement à l’arrivée.',
    eyebrow: 'Guide local',
    titleA: 'Idrissia ou Bendiban,',
    titleB: 'quel appartement choisir ?',
    intro:
      'Centrico Hospitality accueille ses voyageurs à deux adresses de Tanger — Idrissia (parfois écrit Drissia) et Bendiban (Ben Dibane). Même exigence, deux caractères : voici comment choisir entre un appartement meublé à Idrissia et un pied-à-terre à Bendiban, selon votre voyage.',
    blocks: [
      { h: 'CENTRICO 1 — Idrissia, les grands deux-chambres' },
      { p: '[CENTRICO 1](/proprietes/centrico-1), avenue Tarik Ibn Ziad N°64 à Idrissia, réunit quatre appartements, chacun avec deux chambres pour cinq voyageurs. C’est l’adresse des familles et des séjours qui prennent leur temps : un séjour où l’on vit vraiment, une cuisine équipée, et pour l’un d’eux — [Centrico 4](/appartements/centrico-4) — une longue terrasse au cinquième étage, signature de la maison.' },
      { ul: [
        'Quatre appartements de deux chambres, jusqu’à 5 voyageurs chacun.',
        'Idéal en famille ou entre amis : deux chambres séparées, séjour généreux.',
        'Tarifs confirmés affichés sur les fiches des 17 appartements.',
      ] },
      { h: 'CENTRICO 2 — Bendiban, la collection pied-à-terre' },
      { p: '[CENTRICO 2](/proprietes/centrico-2), rue Florencia Lt 74 à Bendiban, décline treize appartements : surtout des pieds-à-terre d’une chambre pour trois voyageurs — Baies vitrées et patio au mur jaune — et des appartements de tailles variées — dont [Centrico 17](/appartements/centrico-17), 65 m².' },
      { ul: [
        'Treize appartements, chacun avec son caractère et ses photos réelles.',
        'Idéal en couple ou à trois, pour un court séjour à Tanger.',
        'Bendiban compte aussi trois deux-chambres familiaux pour cinq voyageurs : Centrico 6, Centrico 13 et Centrico 17.',
      ] },
      { h: 'Ce qui ne change pas, d’une adresse à l’autre' },
      { p: 'La réservation directe fonctionne de la même façon : vous [envoyez votre demande](/reservation) ou vous écrivez sur WhatsApp, notre administration vérifie la disponibilité et confirme personnellement, et vous payez à l’arrivée — aucun prépaiement en ligne. Arrivée entre 14:00 et 23:00, départ entre 08:00 et 12:00. Parking gratuit dans la rue à Idrissia comme à Bendiban, sans parking privé au bâtiment : écrivez-nous avant votre arrivée, nous vous guiderons. À titre indicatif, l’aéroport de Tanger est à environ 11 km et la plage de Tanger à environ 2,5 km de nos adresses.' },
      { h: 'Alors, lequel pour vous ?' },
      { p: 'Vous voyagez à quatre ou cinq, ou vous voulez deux vraies chambres : commencez par [Idrissia](/proprietes/centrico-1). Vous êtes deux ou trois et cherchez un cocon pour quelques nuits : regardez [Bendiban](/proprietes/centrico-2). Une occasion à marquer ? Nos surprises romantiques se préparent sur demande, dans les deux maisons. Et pour découvrir la ville entre deux nuits, lisez notre [guide de Tanger](/guide-tanger).' },
      { h: 'Prix par nuit et réservation sans prépaiement' },
      { p: 'Nos 17 appartements confirmés vont de 599 à 873 MAD la nuit selon l’appartement, tarif affiché sur chaque fiche. Pour réserver un appartement à Tanger sans prépaiement : envoyez votre demande en ligne ou sur WhatsApp, l’administration confirme personnellement la disponibilité, et vous payez à l’arrivée — apparthôtel à Tanger, paiement à l’arrivée, aucun prépaiement en ligne.' },
      { note: 'Vérifiez vos dates en ligne ou écrivez-nous sur WhatsApp : confirmation personnelle par notre administration, paiement à l’arrivée.' },
    ],
  },
  en: {
    metaTitle: 'Idrissia or Bendiban? Tangier Apartment | CENTRICO',
    metaDescription:
      'Idrissia (4 two-bedrooms) or Bendiban (13 apartments)? Addresses, capacities, direct booking in Tangier, payment on arrival.',
    eyebrow: 'Local guide',
    titleA: 'Idrissia or Bendiban,',
    titleB: 'which apartment to choose?',
    intro:
      'Centrico Hospitality welcomes guests at two Tangier addresses. The same standard, two characters: here is how to choose between a furnished apartment in Idrissia and a pied-à-terre in Bendiban, depending on your trip.',
    blocks: [
      { h: 'CENTRICO 1 — Idrissia, the generous two-bedrooms' },
      { p: '[CENTRICO 1](/proprietes/centrico-1), Avenue Tarik Ibn Ziad N°64 in Idrissia, brings together four apartments, each with two bedrooms for five guests. It is the address for families and unhurried stays: a living room you truly live in, an equipped kitchen, and for one of them — [Centrico 4](/appartements/centrico-4) — a long fifth-floor terrace, the house’s signature.' },
      { ul: [
        'Four two-bedroom apartments, up to 5 guests each.',
        'Ideal for families or friends: two separate bedrooms, a generous living room.',
        'Confirmed rates shown on the 17 apartment pages.',
      ] },
      { h: 'CENTRICO 2 — Bendiban, the pied-à-terre collection' },
      { p: '[CENTRICO 2](/proprietes/centrico-2), Rue Florencia Lt 74 in Bendiban, offers thirteen apartments: mostly one-bedroom pieds-à-terre for three guests — picture windows and a yellow-walled patio — and apartments in varied sizes — including [Centrico 17](/appartements/centrico-17), 65 m².' },
      { ul: [
        'Thirteen apartments, each with its own character and real photos.',
        'Ideal for couples or three guests, for a short stay in Tangier.',
        'Bendiban also has three family two-bedrooms for five guests: Centrico 6, Centrico 13 and Centrico 17.',
      ] },
      { h: 'What stays the same at both addresses' },
      { p: 'Direct booking works the same way: you [send your request](/reservation) or message us on WhatsApp, our team checks availability and confirms personally, and you pay on arrival — no online prepayment. Check-in 14:00–23:00, check-out 08:00–12:00. Free street parking in both Idrissia and Bendiban, with no private parking at the building: message us before arrival and we will guide you. Indicatively, Tangier airport is about 11 km and Tangier beach about 2.5 km from our addresses.' },
      { h: 'So, which one for you?' },
      { p: 'Travelling as four or five, or wanting two real bedrooms: start with [Idrissia](/proprietes/centrico-1). Two or three of you looking for a cocoon for a few nights: look at [Bendiban](/proprietes/centrico-2). An occasion to mark? Our romantic surprises are prepared on request, in both houses. And to explore the city between nights, read our [Tangier guide](/guide-tanger).' },
      { h: 'Price per night and booking with no prepayment' },
      { p: 'Our 17 confirmed apartments range from 599 to 873 MAD per night depending on the apartment, with the rate shown on each page. To book a Tangier apartment with pay on arrival and no prepayment: send your request online or on WhatsApp, our team confirms availability personally, and you pay on arrival.' },
      { note: 'Check your dates online or message us on WhatsApp: personal confirmation by our team, payment on arrival.' },
    ],
  },
  ar: {
    metaTitle: 'الإدريسية أم بندبان؟ شقة في طنجة | CENTRICO',
    metaDescription:
      'الإدريسية (4 شقق بغرفتين) أم بندبان (13 شقة)؟ العناوين والطاقة الاستيعابية والحجز المباشر في طنجة، والدفع عند الوصول.',
    eyebrow: 'دليل محلي',
    titleA: 'الإدريسية أم بندبان،',
    titleB: 'أي شقة تختارون؟',
    intro:
      'تستقبل Centrico Hospitality ضيوفها في عنوانين بطنجة. نفس المستوى، وطابعان مختلفان: إليكم كيف تختارون بين شقة مفروشة في الإدريسية وشقة صغيرة في بندبان، حسب رحلتكم.',
    blocks: [
      { h: 'سنتريكو 1 — الإدريسية، الشقق الواسعة بغرفتين' },
      { p: 'تجمع [CENTRICO 1](/proprietes/centrico-1)، بشارع طارق بن زياد رقم 64 في الإدريسية، أربع شقق، كل منها بغرفتي نوم لخمسة ضيوف. إنها عنوان العائلات والإقامات على مهل: صالون تعيشون فيه حقًا، ومطبخ مجهز، ولإحداها — [سنتريكو 4](/appartements/centrico-4) — تراس طويل في الطابق الخامس، بصمة البيت.' },
      { ul: [
        'أربع شقق بغرفتي نوم، حتى 5 ضيوف لكل منها.',
        'مثالية للعائلات أو الأصدقاء: غرفتا نوم منفصلتان وصالون واسع.',
        'أسعار مؤكدة في صفحات الشقق الـ17.',
      ] },
      { h: 'سنتريكو 2 — بندبان، مجموعة الشقق الصغيرة' },
      { p: 'تقدم [CENTRICO 2](/proprietes/centrico-2)، بشارع فلورنسيا رقم 74 في بندبان، ثلاث عشرة شقة: أغلبها شقق صغيرة بغرفة واحدة لثلاثة ضيوف — نوافذ واسعة وفناء بجدار أصفر — وشقق بأحجام متنوعة — منها [سنتريكو 17](/appartements/centrico-17) بمساحة 65 مترًا مربعًا.' },
      { ul: [
        'ثلاث عشرة شقة، لكل منها طابعها وصورها الحقيقية.',
        'مثالية للأزواج أو لثلاثة ضيوف، لإقامة قصيرة في طنجة.',
        'تضم بندبان أيضًا ثلاث شقق عائلية بغرفتين لخمسة ضيوف: سنتريكو 6 وسنتريكو 13 وسنتريكو 17.',
      ] },
      { h: 'ما لا يتغير بين العنوانين' },
      { p: 'يعمل الحجز المباشر بالطريقة نفسها: [ترسلون طلبكم](/reservation) أو تراسلوننا عبر واتساب، تتحقق الإدارة من التوفر وتؤكد شخصيًا، وتدفعون عند الوصول — دون دفع مسبق عبر الإنترنت. الوصول بين 14:00 و23:00، والمغادرة بين 08:00 و12:00. موقف مجاني في الشارع في الإدريسية وبندبان، دون موقف خاص بالمبنى: راسلونا قبل الوصول وسنرشدكم. على سبيل الإرشاد، يبعد مطار طنجة حوالي 11 كم وشاطئ طنجة حوالي 2.5 كم عن عنوانينا.' },
      { h: 'إذن، أيهما لكم؟' },
      { p: 'تسافرون أربعة أو خمسة، أو تريدون غرفتي نوم حقيقيتين: ابدأوا بـ[الإدريسية](/proprietes/centrico-1). أنتم اثنان أو ثلاثة وتبحثون عن ملاذ لبضع ليالٍ: انظروا إلى [بندبان](/proprietes/centrico-2). مناسبة تريدون الاحتفاء بها؟ تُهيَّأ مفاجآتنا الرومانسية عند الطلب، في البيتين. ولاكتشاف المدينة بين الليالي، اقرأوا [دليل طنجة](/guide-tanger).' },
      { h: 'ثمن الكراء بالليلة والحجز بلا دفع مسبق' },
      { p: 'تتراوح أسعار شققنا الـ17 المؤكدة بين 599 و873 درهمًا لليلة حسب الشقة، والسعر ظاهر في صفحة كل شقة. لحجز شقة في طنجة بلا دفع مسبق: أرسلوا طلبكم عبر الإنترنت أو واتساب، تؤكد الإدارة التوفر شخصيًا، وتدفعون عند الوصول — شقق مفروشة في الإدريسية وبندبان (بنديبان) للكراء اليومي.' },
      { note: 'تحققوا من تواريخكم عبر الإنترنت أو راسلونا عبر واتساب: تأكيد شخصي من الإدارة، ودفع عند الوصول.' },
    ],
  },
  es: {
    metaTitle: '¿Idrissia o Bendiban? Apartamento en Tánger | CENTRICO',
    metaDescription:
      '¿Idrissia (4 de dos dormitorios) o Bendiban (13 apartamentos)? Direcciones, capacidades, reserva directa en Tánger, pago a la llegada.',
    eyebrow: 'Guía local',
    titleA: 'Idrissia o Bendiban,',
    titleB: '¿qué apartamento elegir?',
    intro:
      'Centrico Hospitality acoge a sus huéspedes en dos direcciones de Tánger, Marruecos — el barrio Idrissia de Tánger y Bendiban, Tánger (no Fnideq ni Casablanca). La misma exigencia, dos caracteres: así puede elegir entre un apartamento amueblado en Idrissia y un refugio en Bendiban, según su viaje.',
    blocks: [
      { h: 'CENTRICO 1 — Idrissia, los amplios apartamentos de dos dormitorios' },
      { p: '[CENTRICO 1](/proprietes/centrico-1), avenida Tarik Ibn Ziad N.º 64 en Idrissia, reúne cuatro apartamentos, cada uno con dos dormitorios para cinco huéspedes. Es la dirección de las familias y de las estancias sin prisa: un salón donde vivir de verdad, una cocina equipada y, para uno de ellos — [Centrico 4](/appartements/centrico-4) — una larga terraza en la quinta planta, firma de la casa.' },
      { ul: [
        'Cuatro apartamentos de dos dormitorios, hasta 5 huéspedes cada uno.',
        'Ideal en familia o con amigos: dos dormitorios separados, salón generoso.',
        'Tarifas confirmadas mostradas en las fichas de los 17 apartamentos.',
      ] },
      { h: 'CENTRICO 2 — Bendiban, la colección refugio' },
      { p: '[CENTRICO 2](/proprietes/centrico-2), calle Florencia Lt 74 en Bendiban, ofrece trece apartamentos: sobre todo refugios de un dormitorio para tres huéspedes — ventanales y patio de pared amarilla — y apartamentos de tamaños variados — entre ellos [Centrico 17](/appartements/centrico-17), de 65 m².' },
      { ul: [
        'Trece apartamentos, cada uno con su carácter y sus fotos reales.',
        'Ideal en pareja o para tres, para una corta estancia en Tánger.',
        'Bendiban también tiene tres apartamentos familiares de dos dormitorios para cinco huéspedes: Centrico 6, Centrico 13 y Centrico 17.',
      ] },
      { h: 'Lo que no cambia, de una dirección a otra' },
      { p: 'La reserva directa funciona igual: usted [envía su solicitud](/reservation) o escribe por WhatsApp, nuestra administración verifica la disponibilidad y confirma personalmente, y paga a la llegada — sin pago anticipado en línea. Llegada entre las 14:00 y las 23:00, salida entre las 08:00 y las 12:00. Aparcamiento gratuito en la calle tanto en Idrissia como en Bendiban, sin aparcamiento privado del edificio: escríbanos antes de llegar y le guiaremos. A título orientativo, el aeropuerto de Tánger está a unos 11 km y la playa de Tánger a unos 2,5 km de nuestras direcciones.' },
      { h: 'Entonces, ¿cuál es para usted?' },
      { p: 'Viaja con cuatro o cinco personas, o quiere dos dormitorios de verdad: empiece por [Idrissia](/proprietes/centrico-1). Son dos o tres y buscan un refugio para unas noches: miren [Bendiban](/proprietes/centrico-2). ¿Una ocasión que celebrar? Nuestras sorpresas románticas se preparan bajo petición, en ambas casas. Y para descubrir la ciudad entre noche y noche, lea nuestra [guía de Tánger](/guide-tanger).' },
      { h: 'Precio por noche y reserva sin pago anticipado' },
      { p: 'Nuestros 17 apartamentos confirmados van de 599 a 873 MAD por noche según el apartamento, con la tarifa en cada ficha. Para el alquiler por días en Tánger con reserva directa: envíe su solicitud en línea o por WhatsApp, la administración confirma personalmente y paga a la llegada, sin pago anticipado.' },
      { note: 'Compruebe sus fechas en línea o escríbanos por WhatsApp: confirmación personal de nuestra administración, pago a la llegada.' },
    ],
  },
};
