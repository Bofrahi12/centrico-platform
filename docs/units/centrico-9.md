# Centrico 9 — ملف بيانات الوحدة

> المصادر: `docs/LISTINGS-AUDIT-2026-12-11.md`، `docs/audit-airbnb-raw-2026-12-11.md`، `docs/audit-booking-raw-2026-12-11.md`، `docs/CENTRICO-ACTIONS-2026-12-11.md`، `lib/seed.ts`. قاعدة: بيانات Booking/Airbnb هي المرجع؛ عند التعارض يُعلَّم التعارض ولا يُحسم صامتاً؛ المجهول = «à confirmer». التقييمات بتاريخ 2026-12-11 ما لم يُذكر غير ذلك.

## الهوية والمبنى
- الاسم: Centrico 9 (à vérifier) — Centrico 9 (Airbnb)
- slug الداخلي: `centrico-9` · العقار في seed: `centrico-2`
- المبنى والعنوان: CENTRICO 2 (بندبيان / Bendiban) — Rue Florencia Lt 74, Tanger

## الوصف (من بيانات المنصات)
- عنوان الإعلان على المنصات بصيغة قالبية «Centrico 9: Comfort & Luxury in the Centre / Confort & Luxe au Centre» (Airbnb/Booking عبر التدقيق) — الأوصاف شبه متطابقة بين الوحدات ولا تميّز هذه الوحدة بخصائص خاصة (LISTINGS-AUDIT).
- وصف seed العام (غير خاص بالوحدة): «Appartement de luxe à Tanger — photos réelles. Informations à confirmer par l'administration.»
- وصف خاص موثّق بهذه الوحدة: à confirmer (لا نص خاص موثوق في المصادر؛ لا يُخترع).

## المواصفات
- الضيوف: 3
- غرف النوم: 1
- الأسرّة: 2
- الحمامات: 1 (Airbnb) — seed: bathrooms=null، à confirmer
- المساحة: à confirmer (غير مذكورة في المصادر؛ seed size=null)
- الطابق: 2، بلا مصعد (Airbnb)
- التراس/البالكون: غير مذكور (seed has_terrace=false)؛ لا صورة بالكون — à confirmer.

## التجهيزات
- مطبخ، WiFi (بلا سرعة مذكورة)، مكتب، باركينغ (انظر تعارض الموقف)، TV، غسالة، تكييف، كاميرات. لا كاشف دخان/CO معلن (Airbnb).

## قواعد الإقامة
- عائلات / أزواج / أصدقاء غير مختلطين (Airbnb). أشغال بناء 01/11–15/12/2026، 10:00–18:00 (Airbnb).

## الدخول والمغادرة والسياسات
- الدخول: 14:00–23:00 · المغادرة: 08:00–12:00 (إعدادات الموقع في seed.ts: checkin_window/checkout_window). صيغ المنصات متضاربة في بعض الوحدات (حتى 23:30 أو 00:00، مغادرة 00:00 في Centrico 15) — الأوقات الرسمية à confirmer عند الإدارة.
- الحيوانات: on request — à confirmer (انظر التعارضات أدناه).
- موقف السيارات: لا موقف أمام المبنى / on-site (انظر التعارضات أدناه).
- الدفع: عند الوصول، الوسائل à confirmer.

## الصور (تصنيف بصري مؤكد 2026-12-11)
الصور في `public/media/units/` (8 صورة). صُنّفت من أوراق تماس معنونة بأسماء الملفات؛ تصنيف فقط، بلا صور AI وبلا خلط بين الوحدات.

| الملف | الغرفة | ملاحظة |
|---|---|---|
| `centrico-9-1.jpg` | living room | صالون بأريكة خضراء مزرقة، المطبخ في الخلف |
| `centrico-9-2.jpg` | other | ممر/جدار تلفاز، غرفة النوم ظاهرة في الخلف |
| `centrico-9-3.jpg` | bathroom | حمام بدوش زجاجي |
| `centrico-9-4.jpg` | living room | صالون بأريكة زاوية، المطبخ على اليسار |
| `centrico-9-5.jpg` | kitchen | مطبخ + طاولة أكل، غسالة ظاهرة |
| `centrico-9-6.jpg` | bedroom | غرفة بسرير مزدوج |
| `centrico-9-7.jpg` | entrance-building | استقبال/مكتب مكتوب عليه «Centrico 2» |
| `centrico-9-8.jpg` | entrance-building | درج داخلي (سلالم المبنى) |

- تغطية ناقصة: لا صورة تراس/بالكون؛ الصالون والغرفة والمطبخ والحمام والاستقبال والدرج مغطاة.

## Booking.com
- المعرّف/الحالة: لا صفحة Booking حالية بهذا الرقم — slug «centrico-9-tanger-bendiban» يعرض اليوم Centrico 14 (إعادة ترقيم +5)
- الرابط/الدليل: دليل: https://www.laterooms.com/hotel/tangier/centrico-9-tanger-bendiban/ (يعرض 14)
- التقييم: لا تقييم Booking حالي بهذا الرقم — à confirmer: هل 9 على Airbnb هي نفس شقة 14 على Booking؟

## Airbnb
- Listing ID: 1589380787070976491
- الرابط: https://www.airbnb.com/rooms/1589380787070976491
- التقييم: 4.8★ / 15 تقييم (2026-12-11)

## تعارضات ومجهولات — «à confirmer»
- **تعارض ترقيم**: Airbnb يُبقي 9 و14 إعلانين متميزين؛ Booking أعاد ترقيم 9→14. مطابقة الشقة الفعلية بين المنصتين à confirmer قبل أي ربط iCal.
- الموقف: لا موقف أمام المبنى (واقع/سياق المستخدم + وصف Airbnb لبندبيان: موقف شارع ليلي على بعد 2–3 دقائق) مقابل «free parking on site / on premises» في أغلب إعلانات Booking/Airbnb — تعارض à confirmer وتصحيحه عند الإدارة.
- الحيوانات: «on request / à confirmer» (سياق الموقع) مقابل ممنوعة على Booking في أغلب الوحدات (ومسموحة في Centrico 14 فقط) — صيغة واحدة à confirmer.
- الدفع: عند الوصول (الموقع)، الوسائل à confirmer — المنصات تعرض صيغاً متضاربة (نقداً فقط / نقداً + أونلاين / «cash not accepted» عند شريك للصفحة المجمّعة).
- العنوان/الرمز البريدي: صيغ متعددة لنفس المبنى (Idrissia: 64 Av. Tariq Ibn Ziad بـ90060/90000؛ Bendiban: Rue Florencia Lt 74, 90000 مقابل 4 Florencia, 90060) — الصيغة الرسمية à confirmer. seed يعتمد 90000 للمبنيين.
- لا كاشف دخان ولا CO معلن في إعلانات Airbnb المفحوصة (2026-12-11) — التركيب/الإعلان عند الإدارة.
- سياسة الإلغاء والرسوم والحد الأدنى لليالي: غير قابلة للتحقق علناً — à confirmer (seed: «À confirmer par l'administration»).
- السعر الرسمي بالدرهم: à confirmer (قائمة أسعار الإدارة لم تُسلَّم بعد)؛ الأسعار المرصودة على المنصات مؤرخة ولا تُعتمد كسعر موقع.
- الوحدة provisional في المنصة (verified=0) — كل الحقائق أعلاه من الإعلانات العامة 2026-12-11 وتنتظر تأكيد الإدارة.
