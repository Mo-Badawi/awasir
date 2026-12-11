# أواصر

البيت الرقمي لفعالية التبادل الثقافي: خريطة تفاعلية للبلدان، وبطاقة لكل بلد، وقاموس لهجات، وجدول اللقاءات الشهرية.

## التشغيل محليًا
لا يحتاج المشروع إلى أدوات بناء. يكفي خادم ملفات بسيط من مجلد المشروع:

```bash
python3 -m http.server 8080
# ثم افتح http://localhost:8080
```

(فتح `index.html` مباشرة من القرص لا يعمل، لأن المتصفح يمنع تحميل الوحدات والملفات عبر `file://`.)

## النشر على GitHub Pages
من إعدادات المستودع: **Settings ← Pages ← Deploy from a branch ← main / (root)**.

## هيكل المشروع
```
index.html            الهيكل العام وشريط التنقل
css/app.css           التنسيق كله
js/app.js             الموجّه وحماية الصفحات
js/config.js          اختيار مزوّد البيانات (محلي أو Firebase)
js/services/          طبقة الخدمات: auth و data بمزوّدَين
js/views/             الشاشات: welcome, home, map, country, dictionary, meetings, profile
js/lib/               أدوات: الأعلام، والوقت، والتخزين، والموجّه، واللغات، والإعدادات، والأصوات
js/i18n/              نصوص الواجهة: ar.js و en.js و tr.js
data/countries.json   فهرس البلدان وأعلامها
data/countries/ps.json  بطاقة فلسطين بالعربية (نموذج لبقية البلدان)، ومعها ps.en.json و ps.tr.json
data/meetings.json    هيكل اللقاء والبرنامج الشهري
data/map/world.json   مسارات الخريطة (مولّدة)
tools/                سكربتات توليد الخريطة والأعلام (Node، للتطوير فقط)
docs/architecture.md  البنية وطريقة ربط الخادم
```

## إضافة بلد جديد
1. انسخ `data/countries/ps.json` إلى `data/countries/<رمز البلد>.json` واملأه، ثم ترجمته إلى `<رمز>.en.json` و`<رمز>.tr.json` (إن غابت الترجمة يظهر المحتوى العربي).
2. في `data/countries.json` اجعل `"ready": true` للبلد، وأضف `tagline`.
3. يظهر البلد تلقائيًا مميزًا على الخريطة، ويدخل كلامه في القاموس وفي كلمة الأسبوع.

## إعادة توليد الخريطة
```bash
cd tools && npm install && npm run build:map
```
