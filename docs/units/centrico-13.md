# Centrico 13 — ملف بيانات الوحدة

> المصادر: `docs/units-add-*-raw.md` (Airbnb العام، قُرئ 2026-12-13)، `management-links-2026-12-13.md` (IDs من الإدارة)، `lib/seed.ts`. قاعدة: المجهول = «à confirmer»؛ لا سعر ولا مساحة مخترعة. التقييم بتاريخ 2026-12-13.

## الهوية والمبنى
- الاسم: Centrico 13 (à vérifier) — Centrico 13: Comfort & Luxury in the Center (Airbnb)
- slug الداخلي: `centrico-13` · العقار في seed: `centrico-2`
- المبنى: **Bendiban مؤكد على صفحة Airbnb نفسها** («In Bendiban with transit at the door» + «Bendiban district, Florencia Street») — تبقى الوحدة verified=0 حتى تأكيد الإدارة الكامل.

## المواصفات (Airbnb العام 2026-12-13)
- الضيوف: 5
- غرف النوم: 2
- الأسرّة: 3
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
8 صور من إعلان Airbnb الخاص بالوحدة في `public/media/units/` (MD5 dedup مقابل الموجود = 0 مكررات). ترتيب الغلاف في `UNIT_PHOTO_FILES`: [1,2,6,8,5,4,3,7].

| الملف | الغرفة | ملاحظة |
|---|---|---|
| `centrico-13-1.jpg` | living | صالون مفتوح على المطبخ |
| `centrico-13-2.jpg` | living | صالون بأريكة زاوية |
| `centrico-13-3.jpg` | terrace | فناء/بالكون بجدار أصفر وكرسيين |
| `centrico-13-4.jpg` | other | ركن طعام |
| `centrico-13-5.jpg` | kitchen | مطبخ + غسالة |
| `centrico-13-6.jpg` | bedroom | غرفة بسرير مزدوج |
| `centrico-13-7.jpg` | entrance | مدخل المبنى |
| `centrico-13-8.jpg` | bedroom | غرفة بسريرين منفصلين |

## Booking.com
- hotel_id (ملف الإدارة 2026-12-13): 12898028 — معرّف mapping فقط، ليس رابط iCal؛ لا توكنات جلسة محفوظة.
- التقييم: غير مُلتقط — à confirmer.

## Airbnb
- Listing ID: 1260911509077691156
- الرابط: https://www.airbnb.com/rooms/1260911509077691156
- التقييم: 4.87★ / 38 تقييم (2026-12-13)

## تعارضات ومجهولات — «à confirmer»
- Balcon privé مدرج في Airbnb — BALCONY_TO_CONFIRM، has_terrace=false حتى التأكيد.
- السعر الرسمي بالدرهم والمساحة وسياسة الإلغاء والرسوم: à confirmer عند الإدارة.
- الوحدة provisional في المنصة (verified=0، price_verified=0) — كل الحقائق أعلاه من الإعلان العام 2026-12-13 وتنتظر تأكيد الإدارة وخريطة الوحدات الفيزيائية قبل أي iCal.
