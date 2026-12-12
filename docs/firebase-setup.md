# تشغيل الخادم (Firebase)

الكود جاهز ومختبر على المحاكي. يبقى إنشاء المشروع في لوحة Firebase وملء الإعدادات. الخطة المجانية (Spark) تكفي، ولا تحتاج بطاقة دفع.

## ١. إنشاء المشروع
1. افتح console.firebase.google.com ← «إضافة مشروع» ← الاسم `awasir`.
2. لا حاجة إلى Google Analytics.

## ٢. تطبيق الويب والإعدادات
1. من صفحة المشروع اضغط رمز الويب `</>` ← الاسم `awasir` ← لا تفعّل Hosting.
2. ستظهر `firebaseConfig`. انسخ قيمها إلى `FIREBASE_CONFIG` في `js/config.js`.
3. هذه القيم ليست سرًّا؛ تُرسل لكل متصفح على أي حال. الحماية الحقيقية في قواعد Firestore.

## ٣. التسجيل (Authentication)
1. Build ← Authentication ← Get started.
2. Sign-in method: فعّل **Anonymous** و**Email/Password** (دون Email link).
3. Settings ← Authorized domains: أضف `mo-badawi.github.io`. (`localhost` موجود مسبقًا.)
4. اختياري: Templates ← اختر العربية لغةً لرسالة استعادة كلمة المرور.

## ٤. قاعدة البيانات (Firestore)
1. Build ← Firestore Database ← Create database.
2. الموقع: `eur3` (أوروبا) لقربه من أغلب الأعضاء. لا يمكن تغييره لاحقًا.
3. ابدأ بـ **production mode**.
4. تبويب Rules: الصق محتوى `firestore.rules` كاملًا ← Publish.
   أو من الطرفية: `npx firebase-tools deploy --only firestore:rules --project <معرّف المشروع>`.

## ٥. التفعيل
1. في `js/config.js` اجعل `BACKEND = 'firebase'`.
2. `node tools/release.mjs <الرقم التالي>` ثم انشر.

## ٦. المشرف الأول
1. افتح الموقع وأنشئ حسابك بالبريد.
2. في «حسابي» يظهر «معرّفك» مع زر نسخ.
3. في لوحة Firestore افتح `users/<معرّفك>` وغيّر `role` من `member` إلى `admin`.
4. أعد تحميل الموقع: صرت مشرفًا. بعدها تعيّن المشرفين الآخرين من «حسابي ← الأعضاء».

## ٧. نقل البرنامج
في صفحة «اللقاءات» يظهر للمشرف زر «انقل البرنامج إلى الخادم» ما دامت مجموعة `meetings` فارغة. اضغطه مرة واحدة، فتُنسخ لقاءات `data/meetings.json` إلى Firestore، ومن بعدها تُعدَّل من التطبيق ويراها الجميع فورًا.

## شكل البيانات
| المسار | المحتوى | من يكتب |
|---|---|---|
| `users/{uid}` | name, country, photo, guest, role, at | صاحبه (عدا role)، والمشرف يغيّر role |
| `meetings/{id}` | اللقاء كاملًا | المشرف |
| `meetings/{id}/rsvps/{uid}` | going, country, at | صاحبه |
| `attendance/{meetingId}` | present {uid: bool}, at | المشرف (ويقرؤه الأعضاء) |
| `config/agenda` | السير المعتاد للقاء | المشرف |
| `words/{id}` | كلمة في القاموس | صاحبها ينشئ ويحذف، والمشرف يحذف |

البريد الإلكتروني لا يُحفظ في Firestore، بل في Authentication وحده، فلا يراه الأعضاء.

## الاختبار المحلي
- قواعد الحماية: `cd tools && npm install && npm run test:rules` (يشغّل محاكي Firestore ويحتاج Java).
- التطبيق على المحاكي: `npx firebase-tools emulators:start --only auth,firestore --project demo-awasir`، ثم افتح الموقع على `localhost` مع `?emu` في الرابط، و`BACKEND = 'firebase'`.
