# Centrico 17 — ملف بيانات الوحدة

> المصادر: `docs/LISTINGS-AUDIT-2026-12-11.md`، `docs/audit-airbnb-raw-2026-12-11.md`، `docs/audit-booking-raw-2026-12-11.md`، `docs/CENTRICO-ACTIONS-2026-12-11.md`، `lib/seed.ts`. قاعدة: بيانات Booking/Airbnb هي المرجع؛ عند التعارض يُعلَّم التعارض ولا يُحسم صامتاً؛ المجهول = «à confirmer». التقييمات بتاريخ 2026-12-11 ما لم يُذكر غير ذلك.

## الهوية والمبنى
- الاسم: Centrico 17 (à vérifier) — Centrico 17 (Airbnb/Booking ex-12)
- slug الداخلي: `centrico-17` · العقار في seed: `centrico-2`
- المبنى والعنوان: CENTRICO 2 (بندبيان / Bendiban) — Rue Florencia Lt 74, Tanger

## الوصف (من بيانات المنصات)
- عنوان الإعلان على المنصات بصيغة قالبية «Centrico 17: Comfort & Luxury in the Centre / Confort & Luxe au Centre» (Airbnb/Booking عبر التدقيق) — الأوصاف شبه متطابقة بين الوحدات ولا تميّز هذه الوحدة بخصائص خاصة (LISTINGS-AUDIT).
- وصف seed العام (غير خاص بالوحدة): «Appartement de luxe à Tanger — photos réelles. Informations à confirmer par l'administration.»
- وصف خاص موثّق بهذه الوحدة: à confirmer (لا نص خاص موثوق في المصادر؛ لا يُخترع).

## المواصفات
- الضيوف: 5
- غرف النوم: 2
- الأسرّة: 4
- الحمامات: 1 (Airbnb وBooking) — seed: bathrooms=null، à confirmer
- المساحة: 65 m² (Booking)
- الطابق: 2، بلا مصعد (Airbnb)
- التراس/البالكون: تراس خاص مذكور على Booking؛ seed has_terrace=false؛ صورة بالكون موجودة (centrico-17-2.jpg) — تعارض à confirmer.

## التجهيزات
- مطبخ، WiFi 82 Mbps، مكتب، باركينغ (انظر تعارض الموقف)، HDTV 50" Netflix، غسالة، تكييف، كاميرات، إطلالة مدينة (Booking). لا كاشف دخان/CO معلن (Airbnb).

## قواعد الإقامة
- عائلات / أزواج / أصدقاء غير مختلطين (Airbnb). مسجد بجانب الشقة، شارع مزدحم (Airbnb). أشغال بناء 01/11–15/12/2026، 10:00–18:00 (Airbnb).

## الدخول والمغادرة والسياسات
- الدخول: 14:00–23:00 · المغادرة: 08:00–12:00 (إعدادات الموقع في seed.ts: checkin_window/checkout_window). صيغ المنصات متضاربة في بعض الوحدات (حتى 23:30 أو 00:00، مغادرة 00:00 في Centrico 15) — الأوقات الرسمية à confirmer عند الإدارة.
- الحيوانات: on request — à confirmer (انظر التعارضات أدناه).
- موقف السيارات: لا موقف أمام المبنى / on-site (انظر التعارضات أدناه).
- الدفع: عند الوصول، الوسائل à confirmer.

## الصور (تصنيف بصري مؤكد 2026-12-11)
الصور في `public/media/units/` (8 صورة). صُنّفت من أوراق تماس معنونة بأسماء الملفات؛ تصنيف فقط، بلا صور AI وبلا خلط بين الوحدات.

| الملف | الغرفة | ملاحظة |
|---|---|---|
| `centrico-17-1.jpg` | living room | صالون مفتوح على المطبخ، غرفة ظاهرة في الخلف |
| `centrico-17-2.jpg` | terrace-balcony | بالكون بكرسيين وإطلالة مدينة عند الغروب |
| `centrico-17-3.jpg` | bedroom | غرفة بسرير مزدوج وخزانة مفتوحة |
| `centrico-17-4.jpg` | bedroom | غرفة بسريرين فرديين |
| `centrico-17-5.jpg` | bathroom | حمام بدوش |
| `centrico-17-6.jpg` | entrance-building | واجهة المبنى من الشارع (لافتة Centrico، مئذنة مسجد بجانبه) |
| `centrico-17-7.jpg` | bedroom | غرفة بسرير مزدوج (زاوية أخرى لنفس غرفة الصورة 3 على الأرجح) |
| `centrico-17-8.jpg` | kitchen | مطبخ، غسالة وفرن ظاهرين |

- تغطية ناقصة: لا مدخل داخلي؛ باقي الفئات مغطاة (صالون، غرفة مزدوجة + غرفة فرديين، مطبخ، حمام، بالكون، واجهة مبنى).

## Booking.com
- المعرّف/الحالة: صفحة ex-12 بعد إعادة الترقيم. رابط Booking مباشر وproperty ID: غير متاحين للتحقق
- الرابط/الدليل: أدلة شركاء: https://www.laterooms.com/hotel/tangier/centrico-12-tanger-bendiban/ · https://www.bedandbreakfast.eu/en/a/JblZjYQvGKPX/centrico-17-confort-luxe-au-centre
- التقييم: 9.8/10، 4 مراجعات فقط (2026-12-11 عبر شركاء)

## Airbnb
- Listing ID: 1313221951507494549
- الرابط: https://www.airbnb.com.sg/rooms/1313221951507494549
- التقييم: 4.8★ / 25 تقييم (2026-12-11)

## تعارضات ومجهولات — «à confirmer»
- كانت مصنّفة إدريسية في قاعدة البيانات القديمة — الصحيح بندبيان.
- دخول Booking: 14:00–23:30 — يختلف عن 14:00–23:00 في الموقع، à confirmer. دفع نقداً، لا وديعة، حجز فوري (bedandbreakfast).
- مطابقة الترقيم: 17 على Booking = slug 12 القديم، بينما Airbnb عنده 12 و17 منفصلين — à confirmer قبل iCal.
- الموقف: لا موقف أمام المبنى (واقع/سياق المستخدم + وصف Airbnb لبندبيان: موقف شارع ليلي على بعد 2–3 دقائق) مقابل «free parking on site / on premises» في أغلب إعلانات Booking/Airbnb — تعارض à confirmer وتصحيحه عند الإدارة.
- الحيوانات: «on request / à confirmer» (سياق الموقع) مقابل ممنوعة على Booking في أغلب الوحدات (ومسموحة في Centrico 14 فقط) — صيغة واحدة à confirmer.
- الدفع: عند الوصول (الموقع)، الوسائل à confirmer — المنصات تعرض صيغاً متضاربة (نقداً فقط / نقداً + أونلاين / «cash not accepted» عند شريك للصفحة المجمّعة).
- العنوان/الرمز البريدي: صيغ متعددة لنفس المبنى (Idrissia: 64 Av. Tariq Ibn Ziad بـ90060/90000؛ Bendiban: Rue Florencia Lt 74, 90000 مقابل 4 Florencia, 90060) — الصيغة الرسمية à confirmer. seed يعتمد 90000 للمبنيين.
- لا كاشف دخان ولا CO معلن في إعلانات Airbnb المفحوصة (2026-12-11) — التركيب/الإعلان عند الإدارة.
- سياسة الإلغاء والرسوم والحد الأدنى لليالي: غير قابلة للتحقق علناً — à confirmer (seed: «À confirmer par l'administration»).
- السعر الرسمي بالدرهم: à confirmer (قائمة أسعار الإدارة لم تُسلَّم بعد)؛ الأسعار المرصودة على المنصات مؤرخة ولا تُعتمد كسعر موقع.
- الوحدة provisional في المنصة (verified=0) — كل الحقائق أعلاه من الإعلانات العامة 2026-12-11 وتنتظر تأكيد الإدارة.
