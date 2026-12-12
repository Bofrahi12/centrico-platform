# Centrico 1 — ملف بيانات الوحدة

> المصادر: `docs/LISTINGS-AUDIT-2026-12-11.md`، `docs/audit-airbnb-raw-2026-12-11.md`، `docs/audit-booking-raw-2026-12-11.md`، `docs/CENTRICO-ACTIONS-2026-12-11.md`، `lib/seed.ts`. قاعدة: بيانات Booking/Airbnb هي المرجع؛ عند التعارض يُعلَّم التعارض ولا يُحسم صامتاً؛ المجهول = «à confirmer». التقييمات بتاريخ 2026-12-11 ما لم يُذكر غير ذلك.

## الهوية والمبنى
- الاسم: Centrico 1 — Confort & Luxe au Centre
- slug الداخلي: `centrico-1` · العقار في seed: `centrico-1`
- المبنى والعنوان: CENTRICO 1 (الإدريسية / Idrissia) — Av Tarik Ibn Ziad N°64, Tanger

## الوصف (من بيانات المنصات)
- عنوان الإعلان على المنصات بصيغة قالبية «Centrico 1: Comfort & Luxury in the Centre / Confort & Luxe au Centre» (Airbnb/Booking عبر التدقيق) — الأوصاف شبه متطابقة بين الوحدات ولا تميّز هذه الوحدة بخصائص خاصة (LISTINGS-AUDIT).
- وصف seed العام (غير خاص بالوحدة): «Appartement de luxe à Tanger — photos réelles. Informations à confirmer par l'administration.»
- وصف خاص موثّق بهذه الوحدة: à confirmer (لا نص خاص موثوق في المصادر؛ لا يُخترع).

## المواصفات
- الضيوف: 5
- غرف النوم: 2
- الأسرّة: 4 (سرير مزدوج كبير + سريران فرديان + أريكة سرير — Booking/gites)
- الحمامات: 1 (Airbnb وBooking)
- المساحة: 70 m² (Booking)
- الطابق: 2، بلا مصعد (Airbnb)
- التراس/البالكون: تراس مذكور على Booking؛ seed: has_terrace=false — تعارض مصطلحات à confirmer. صورة بالكون موجودة (centrico-1-2.jpg).

## التجهيزات
- إطلالة مدينة، مطبخ، WiFi 89 Mbps، مكتب، باركينغ مجاني (انظر تعارض الموقف)، HDTV 50" Netflix، غسالة، كاميرات خارجية. لا كاشف دخان/CO معلن (Airbnb).

## قواعد الإقامة
- عائلات / أزواج متزوجون / أصدقاء غير مختلطين فقط (Airbnb)؛ غير مذكورة على Booking.

## الدخول والمغادرة والسياسات
- الدخول: 14:00–23:00 · المغادرة: 08:00–12:00 (إعدادات الموقع في seed.ts: checkin_window/checkout_window). صيغ المنصات متضاربة في بعض الوحدات (حتى 23:30 أو 00:00، مغادرة 00:00 في Centrico 15) — الأوقات الرسمية à confirmer عند الإدارة.
- الحيوانات: on request — à confirmer (انظر التعارضات أدناه).
- موقف السيارات: لا موقف أمام المبنى / on-site (انظر التعارضات أدناه).
- الدفع: عند الوصول، الوسائل à confirmer.

## الصور (تصنيف بصري مؤكد 2026-12-11)
الصور في `public/media/units/` (8 صورة). صُنّفت من أوراق تماس معنونة بأسماء الملفات؛ تصنيف فقط، بلا صور AI وبلا خلط بين الوحدات.

| الملف | الغرفة | ملاحظة |
|---|---|---|
| `centrico-1-1.jpg` | living room | صالون + طاولة أكل، تلفاز وباب بالكون في الخلف |
| `centrico-1-2.jpg` | terrace-balcony | بالكون بكرسيين وإطلالة على الشارع |
| `centrico-1-3.jpg` | entrance-building | واجهة المبنى من الشارع (لافتة Centrico) |
| `centrico-1-4.jpg` | bedroom | غرفة بسرير مزدوج |
| `centrico-1-5.jpg` | bedroom | غرفة بسريرين فرديين |
| `centrico-1-6.jpg` | bathroom | حمام بدوش زجاجي |
| `centrico-1-7.jpg` | kitchen | مطبخ مفتوح (طاولة أكل في المقدمة، غسالة ظاهرة) |
| `centrico-1-8.jpg` | living room | صالون مفتوح على المطبخ |

- تغطية ناقصة: لا مدخل داخلي (باب الشقة) في الصور؛ باقي الفئات مغطاة (صالون، غرفتان، مطبخ، حمام، بالكون، واجهة مبنى).

## Booking.com
- المعرّف/الحالة: غير متاح للتحقق علناً (لا رابط Booking مباشر ولا property ID — audit-booking-raw)
- الرابط/الدليل: دليل شريك: https://en.planetofhotels.com/morocco/tangier/centrico-tanger-idrissia-1
- التقييم: 9.1/10، 43 مراجعة (Planet of Hotels، تحديث 2026-12-10، شوهد 2026-12-11)

## Airbnb
- Listing ID: 1030220269655303619
- الرابط: https://www.airbnb.co.uk/rooms/1030220269655303619
- التقييم: 4.97★ / 98 تقييم (2026-12-11)، Guest favourite / Top 10%

## تعارضات ومجهولات — «à confirmer»
- وصف Airbnb قصير جداً (فقرة + ملاحظتان) — LISTINGS-AUDIT.
- سعر مرصود: متوسط $51/ليلة، نطاق $51–$71 (شريك Booking، 2026-12-11، بلا تواريخ إقامة)؛ Airbnb مقتطف بحث قديم الزحف: 54€/ليلة. سعر seed الإرشادي 685 MAD غير مؤكد (price_verified=0).
- صور Booking عبر الشركاء: 30 صورة؛ هنا 8 صور محلية مصنّفة أدناه.
- الموقف: لا موقف أمام المبنى (واقع/سياق المستخدم + وصف Airbnb لبندبيان: موقف شارع ليلي على بعد 2–3 دقائق) مقابل «free parking on site / on premises» في أغلب إعلانات Booking/Airbnb — تعارض à confirmer وتصحيحه عند الإدارة.
- الحيوانات: «on request / à confirmer» (سياق الموقع) مقابل ممنوعة على Booking في أغلب الوحدات (ومسموحة في Centrico 14 فقط) — صيغة واحدة à confirmer.
- الدفع: عند الوصول (الموقع)، الوسائل à confirmer — المنصات تعرض صيغاً متضاربة (نقداً فقط / نقداً + أونلاين / «cash not accepted» عند شريك للصفحة المجمّعة).
- العنوان/الرمز البريدي: صيغ متعددة لنفس المبنى (Idrissia: 64 Av. Tariq Ibn Ziad بـ90060/90000؛ Bendiban: Rue Florencia Lt 74, 90000 مقابل 4 Florencia, 90060) — الصيغة الرسمية à confirmer. seed يعتمد 90000 للمبنيين.
- لا كاشف دخان ولا CO معلن في إعلانات Airbnb المفحوصة (2026-12-11) — التركيب/الإعلان عند الإدارة.
- سياسة الإلغاء والرسوم والحد الأدنى لليالي: غير قابلة للتحقق علناً — à confirmer (seed: «À confirmer par l'administration»).
- السعر الرسمي بالدرهم: à confirmer (قائمة أسعار الإدارة لم تُسلَّم بعد)؛ الأسعار المرصودة على المنصات مؤرخة ولا تُعتمد كسعر موقع.
- الوحدة provisional في المنصة (verified=0) — كل الحقائق أعلاه من الإعلانات العامة 2026-12-11 وتنتظر تأكيد الإدارة.
