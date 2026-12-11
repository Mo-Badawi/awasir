// تحميل مكتبات Firebase وتهيئة التطبيق مرة واحدة، لمزوّدَي الهوية والبيانات معًا.
// المكتبات تُحمَّل من شبكة Google (gstatic) عند تفعيل الخادم فقط، فلا يدفع المزوّد المحلي ثمنها.
import { FIREBASE_CONFIG, FIREBASE_SDK } from '../../config.js';

const [{ initializeApp }, A, F] = await Promise.all([
  import(`${FIREBASE_SDK}/firebase-app.js`),
  import(`${FIREBASE_SDK}/firebase-auth.js`),
  import(`${FIREBASE_SDK}/firebase-firestore.js`),
]);

export const app = initializeApp(FIREBASE_CONFIG);
export const fauth = A.getAuth(app);
fauth.useDeviceLanguage();

// نسخة محلية من البيانات على الجهاز: تسرّع الفتح وتعمل دون اتصال، وإن رفضها المتصفح نكتفي بالذاكرة
let db;
try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
catch { db = F.getFirestore(app); }
export { db };

// المحاكيات المحلية للاختبار فقط: http://localhost:<port>/?emu
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has('emu')) {
  A.connectAuthEmulator(fauth, 'http://127.0.0.1:9099', { disableWarnings: true });
  F.connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

export { A, F };
