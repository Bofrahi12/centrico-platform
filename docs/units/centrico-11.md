# Centrico 11 — ملف بيانات الوحدة

> المصادر: `docs/units-add-*-raw.md` (Airbnb العام، قُرئ 2026-12-13)، `management-links-2026-12-13.md` (IDs من الإدارة)، `lib/seed.ts`. قاعدة: المجهول = «à confirmer»؛ لا سعر ولا مساحة مخترعة. التقييم بتاريخ 2026-12-13.

## الهوية والمبنى
- الاسم: Centrico 11 (à vérifier) — Centrico 11: Comfort & Luxury in the Center (Airbnb)
- slug الداخلي: `centrico-11` · العقار في seed: `centrico-2`
- المبنى: **مؤقت Bendiban** — مقتطفات خارجية فقط («Centrico 11 Tanger Bendibane / 4 Florencia St»)؛ صفحة Airbnb نفسها لا تسمي أي مبنى. «Bâtiment à confirmer — affectation provisoire Bendiban».

## المواصفات (Airbnb العام 2026-12-13)
- الضيوف: 3
- غرف النوم: 1
- الأسرّة: 1
- الحمامات: 1
- المساحة: à confirmer (غير منشورة — size_m2=null)
- الطابق: 2، بلا مصعد (Airbnb: «2nd floor WITHOUT ELEVATOR ACCESS»)
- التراس/البالكون: à confirmer (has_terrace=false)
- السعر: غير منشور — NULL «Selon les dates»

## التجهيزات وقواعد الإقامة (من الإعلان)
- مطبخ، WiFi، مكتب، TV، غسالة، تكييف، كاميرات خارجية (قائمة Airbnb قد تكون مختصرة في الاستخراج — à confirmer كاملة).
- لا كاشف دخان ولا CO معلن (Airbnb).
- عائلات / أزواج / أصدقاء نفس الجنس؛ أشغال بناء 01/11–31/12، 10:00–18:00؛ باركينغ ليلي على بعد 2–3 دقائق (Airbnb). تعارض «free parking on premises» مقابل «لا باركينغ أمام المبنى» — à confirmer عند الإدارة.

## الصور (تصنيف بصري من contact sheet معنونة، 2026-12-13)
8 صور من إعلان Airbnb الخاص بالوحدة في `public/media/units/` (MD5 dedup مقابل الموجود = 0 مكررات). ترتيب الغلاف في `UNIT_PHOTO_FILES`: [1,6,2,3,7,4,8,5].

| الملف | الغرفة | ملاحظة |
|---|---|---|
| `centrico-11-1.jpg` | living | صالون بأريكة بلون الصدأ |
| `centrico-11-2.jpg` | bedroom | غرفة بسرير مزدوج |
| `centrico-11-3.jpg` | other | ركن طعام/بار |
| `centrico-11-4.jpg` | kitchen | مطبخ |
| `centrico-11-5.jpg` | terrace | بالكون/إطلالة على الخضرة |
| `centrico-11-6.jpg` | living | صالون (زاوية أخرى) |
| `centrico-11-7.jpg` | other | ركن طعام |
| `centrico-11-8.jpg` | kitchen | مطبخ + غسالة |

## Booking.com
- hotel_id (ملف الإدارة 2026-12-13): 15650866 — معرّف mapping فقط، ليس رابط iCal؛ لا توكنات جلسة محفوظة.
- التقييم: غير مُلتقط — à confirmer.

## Airbnb
- Listing ID: 1589385052289211556
- الرابط: https://www.airbnb.com/rooms/1589385052289211556
- التقييم: 4.8★ / 5 تقييمات (2026-12-13)

## تعارضات ومجهولات — «à confirmer»
- Patio/balcon مدرج في تجهيزات Airbnb — BALCONY_TO_CONFIRM، has_terrace=false. الرمز البريدي في المقتطفات الخارجية متعارض (90000 مقابل 90060) — لا يُنشر.
- السعر الرسمي بالدرهم والمساحة وسياسة الإلغاء والرسوم: à confirmer عند الإدارة.
- الوحدة provisional في المنصة (verified=0، price_verified=0) — كل الحقائق أعلاه من الإعلان العام 2026-12-13 وتنتظر تأكيد الإدارة وخريطة الوحدات الفيزيائية قبل أي iCal.
