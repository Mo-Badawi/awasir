// إعدادات التطبيق. لتفعيل الخادم: غيّر BACKEND إلى 'firebase' واملأ FIREBASE_CONFIG.
export const BACKEND = 'local'; // 'local' | 'firebase'

export const FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  appId: '',
};

// المدينة المرجعية لمواعيد اللقاءات (تُعرض إلى جانب توقيت المستخدم)
export const REFERENCE_TZ = { zone: 'Europe/Istanbul', label: 'إسطنبول' };
