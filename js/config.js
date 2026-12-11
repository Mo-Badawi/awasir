// إعدادات التطبيق. لتفعيل الخادم: غيّر BACKEND إلى 'firebase' واملأ FIREBASE_CONFIG.
export const BACKEND = 'firebase'; // 'local' | 'firebase'

// من إعدادات مشروع Firebase ← تطبيق الويب. هذه القيم ليست أسرارًا: تظهر في أي موقع يستخدم Firebase،
// والحماية الحقيقية في قواعد Firestore (firestore.rules) ونطاقات الدخول المسموحة.
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAjcqxXAB9zDlAL-IjqTTYwUq425qUoEjg',
  authDomain: 'awasir-416fc.firebaseapp.com',
  projectId: 'awasir-416fc',
  storageBucket: 'awasir-416fc.firebasestorage.app',
  messagingSenderId: '1096842599524',
  appId: '1:1096842599524:web:3b7dbe9960544f1882d371',
};
// نسخة مكتبة Firebase من شبكة Google
export const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/13.5.0';

// المدينة المرجعية لمواعيد اللقاءات (تُعرض إلى جانب توقيت المستخدم)
export const REFERENCE_TZ = { zone: 'Europe/Istanbul', label: 'إسطنبول' };

// صلاحية المشرف قبل ربط الخادم: رمز سري يعرفه صاحب المشروع، ونحفظ هنا بصمته (SHA-256) لا الرمز نفسه.
// هذا قفل للواجهة فقط: تعديلات المشرف تبقى على جهازه حتى ربط الخادم، وبعدها تحمي الصلاحياتِ قواعدُ Firestore (انظر docs/architecture.md).
export const ADMIN_CODE_HASH = '344d8f98457b13aef36920e9f1d8ef43bcc4cccfd12cce49b71d06ff3aca6b2c';
