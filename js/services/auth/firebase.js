// مزوّد الهوية عبر Firebase Authentication — هيكل جاهز للتنفيذ لاحقًا.
// الخطة: الدخول المجهول أولًا (يعمل داخل متصفح الواتساب)، ثم ربطه بالبريد عند إنشاء الحساب.
// المكتبة تُستورد من: https://www.gstatic.com/firebasejs/<version>/firebase-auth.js
const todo = name => async () => { throw new Error(`auth.${name}: لم يُنفَّذ بعد في مزوّد Firebase`); };

export const auth = {
  supportsAccounts: true,
  current: () => null,
  // الأدوار في users/{uid}.role: 'admin' أو 'member'. لا يغيّرها إلا مشرف، وتفرض ذلك قواعد Firestore:
  //   match /meetings/{id} { allow read: if true; allow write: if get(/databases/$(db)/documents/users/$(request.auth.uid)).data.role == 'admin'; }
  //   match /users/{uid} { allow update: if request.auth.uid == uid && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role'])
  //                                      || isAdmin(); }
  isAdmin: () => false,
  unlockAdmin: todo('unlockAdmin'),          // لا رمز في Firebase: الدور يُقرأ من users/{uid}
  dropAdmin: todo('dropAdmin'),
  listMembers: todo('listMembers'),          // للمشرف: كل الأعضاء مع أدوارهم
  setRole: todo('setRole'),                  // للمشرف: setRole(uid, 'admin' | 'member')
  onChange: () => () => {},
  continueAsGuest: todo('continueAsGuest'), // signInAnonymously
  signUp: todo('signUp'),                   // linkWithCredential(EmailAuthProvider.credential) + حفظ الملف في users/{uid}
  signIn: todo('signIn'),                   // signInWithEmailAndPassword
  updateProfile: todo('updateProfile'),     // تحديث users/{uid}
  signOut: todo('signOut'),
};
