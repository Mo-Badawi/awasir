// مزوّد الهوية عبر Firebase Authentication — هيكل جاهز للتنفيذ لاحقًا.
// الخطة: الدخول المجهول أولًا (يعمل داخل متصفح الواتساب)، ثم ربطه بالبريد عند إنشاء الحساب.
// المكتبة تُستورد من: https://www.gstatic.com/firebasejs/<version>/firebase-auth.js
const todo = name => async () => { throw new Error(`auth.${name}: لم يُنفَّذ بعد في مزوّد Firebase`); };

export const auth = {
  supportsAccounts: true,
  current: () => null,
  onChange: () => () => {},
  continueAsGuest: todo('continueAsGuest'), // signInAnonymously
  signUp: todo('signUp'),                   // linkWithCredential(EmailAuthProvider.credential) + حفظ الملف في users/{uid}
  signIn: todo('signIn'),                   // signInWithEmailAndPassword
  updateProfile: todo('updateProfile'),     // تحديث users/{uid}
  signOut: todo('signOut'),
};
