# Centrico 16 — ملف بيانات الوحدة

> المصادر: `docs/LISTINGS-AUDIT-2026-12-11.md`، `docs/audit-airbnb-raw-2026-12-11.md`، `docs/audit-booking-raw-2026-12-11.md`، `docs/CENTRICO-ACTIONS-2026-12-11.md`، `lib/seed.ts`. قاعدة: بيانات Booking/Airbnb هي المرجع؛ عند التعارض يُعلَّم التعارض ولا يُحسم صامتاً؛ المجهول = «à confirmer». التقييمات بتاريخ 2026-12-11 ما لم يُذكر غير ذلك.

## الهوية والمبنى
- الاسم: Centrico 16 (à vérifier) — Centrico 16 (Airbnb/Booking)
- slug الداخلي: `centrico-16` · العقار في seed: `centrico-2`
- المبنى والعنوان: CENTRICO 2 (بندبيان / Bendiban) — Rue Florencia Lt 74, Tanger

## الوصف (من بيانات المنصات)
- عنوان الإعلان على المنصات بصيغة قالبية «Centrico 16: Comfort & Luxury in the Centre / Confort & Luxe au Centre» (Airbnb/Booking عبر التدقيق) — الأوصاف شبه متطابقة بين الوحدات ولا تميّز هذه الوحدة بخصائص خاصة (LISTINGS-AUDIT).
- وصف seed العام (غير خاص بالوحدة): «Appartement de luxe à Tanger — photos réelles. Informations à confirmer par l'administration.»
- وصف خاص موثّق بهذه الوحدة: à confirmer (لا نص خاص موثوق في المصادر؛ لا يُخترع).

## المواصفات
- الضيوف: 3
- غرف النوم: 1
- الأسرّة: 2
- الحمامات: 1 (Airbnb وBooking) — seed: bathrooms=null، à confirmer
- المساحة: à confirmer (غير مذكورة؛ seed size=null)
- الطابق: 2، بلا مصعد (Airbnb حالياً؛ قديماً طابق 3 — تغيّر à confirmer)
- التراس/البالكون: تراس شمسي مذكور على Booking؛ seed has_terrace=false؛ صورة بالكون موجودة (centrico-16-3.jpg) — تعارض à confirmer.

## التجهيزات
- مطبخ، WiFi 86 Mbps، مكتب، باركينغ (انظر تعارض الموقف)، TV، غسالة + مجفف، كاميرات. التكييف غير مذكور في نص Airbnb المسترجع — à confirmer. لا كاشف دخان/CO معلن (Airbnb).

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
| `centrico-16-1.jpg` | living room | صالون بنوافذ واسعة وإطلالة خضراء |
| `centrico-16-2.jpg` | bedroom | غرفة بسرير مزدوج وباب بالكون |
| `centrico-16-3.jpg` | terrace-balcony | بالكون بكرسيين وطاولة وإطلالة خضراء |
| `centrico-16-4.jpg` | living room | صالون بأريكة زاوية، المطبخ في الخلف |
| `centrico-16-5.jpg` | bathroom | حمام بدوش زجاجي |
| `centrico-16-6.jpg` | kitchen | مطبخ، غسالة وفرن ظاهرين |
| `centrico-16-7.jpg` | entrance-building | استقبال/مكتب مكتوب عليه «Centrico 2» |
| `centrico-16-8.jpg` | entrance-building | خارج المبنى/الشارع (لافتة Centrico 2 على البناية) |

- تغطية ناقصة: تغطية كاملة: صالون، غرفة، مطبخ، حمام، بالكون، استقبال + خارج المبنى. لا نقص.

## Booking.com
- المعرّف/الحالة: BG.562265 (معرّف شريك مرصود في التدقيق؛ seed booking_ref=null — à confirmer). رابط Booking مباشر: غير متاح للتحقق
- الرابط/الدليل: دليل شريك: https://hotel-menara.com/accommodation/tanger2/centrico-16-tanger-bendiban/562265
- التقييم: 9.4/10 (hotel-menara، زحف 2026-08-20 — أقدم دليل Booking بين الوحدات؛ عدد المراجعات غير ظاهر)

## Airbnb
- Listing ID: 1315921820051083140
- الرابط: https://www.airbnb.com/rooms/1315921820051083140
- التقييم: 4.94★ / 17 تقييم (2026-12-11)

## تعارضات ومجهولات — «à confirmer»
- دليل Booking الأقدم (أغسطس 2026) — قابلية الحجز اليوم à confirmer من الإدارة.
- الموقف: لا موقف أمام المبنى (واقع/سياق المستخدم + وصف Airbnb لبندبيان: موقف شارع ليلي على بعد 2–3 دقائق) مقابل «free parking on site / on premises» في أغلب إعلانات Booking/Airbnb — تعارض à confirmer وتصحيحه عند الإدارة.
- الحيوانات: «on request / à confirmer» (سياق الموقع) مقابل ممنوعة على Booking في أغلب الوحدات (ومسموحة في Centrico 14 فقط) — صيغة واحدة à confirmer.
- الدفع: عند الوصول (الموقع)، الوسائل à confirmer — المنصات تعرض صيغاً متضاربة (نقداً فقط / نقداً + أونلاين / «cash not accepted» عند شريك للصفحة المجمّعة).
- العنوان/الرمز البريدي: صيغ متعددة لنفس المبنى (Idrissia: 64 Av. Tariq Ibn Ziad بـ90060/90000؛ Bendiban: Rue Florencia Lt 74, 90000 مقابل 4 Florencia, 90060) — الصيغة الرسمية à confirmer. seed يعتمد 90000 للمبنيين.
- لا كاشف دخان ولا CO معلن في إعلانات Airbnb المفحوصة (2026-12-11) — التركيب/الإعلان عند الإدارة.
- سياسة الإلغاء والرسوم والحد الأدنى لليالي: غير قابلة للتحقق علناً — à confirmer (seed: «À confirmer par l'administration»).
- السعر الرسمي بالدرهم: à confirmer (قائمة أسعار الإدارة لم تُسلَّم بعد)؛ الأسعار المرصودة على المنصات مؤرخة ولا تُعتمد كسعر موقع.
- الوحدة provisional في المنصة (verified=0) — كل الحقائق أعلاه من الإعلانات العامة 2026-12-11 وتنتظر تأكيد الإدارة.
