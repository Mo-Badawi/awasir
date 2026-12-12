// مزوّد الهوية عبر Firebase Authentication.
// «تابع دون حساب» = دخول مجهول (يعمل داخل متصفح الواتساب)، وإنشاء الحساب يربط الدخول المجهول بالبريد وكلمة المرور
// فلا يضيع شيء مما فعله الضيف. الملف الشخصي في users/{uid}، والبريد يبقى في Authentication وحدها ولا يُنشر للأعضاء.
// الأدوار في users/{uid}.role ('admin' | 'member')، لا يغيّرها إلا مشرف، وتفرض ذلك firestore.rules.
import { fauth, db, A, F } from '../firebase/sdk.js';

export class AuthError extends Error {
  constructor(code, message) { super(message || code); this.code = code; }
}
// رموز أخطاء Firebase ← رموزنا (تُترجم في الواجهة)
const CODES = {
  'auth/email-already-in-use': 'email-in-use', 'auth/credential-already-in-use': 'email-in-use',
  'auth/invalid-credential': 'bad-credentials', 'auth/wrong-password': 'bad-credentials', 'auth/user-not-found': 'bad-credentials',
  'auth/invalid-login-credentials': 'bad-credentials',
  'auth/weak-password': 'weak-password', 'auth/invalid-email': 'bad-email', 'auth/missing-email': 'bad-email',
  'auth/missing-password': 'password-required', 'auth/network-request-failed': 'network', 'auth/too-many-requests': 'too-many',
  'auth/operation-not-allowed': 'backend-unavailable',
};
const wrap = async fn => {
  try { return await fn(); } catch (e) { throw e instanceof AuthError ? e : new AuthError(CODES[e.code] || 'generic', e.message); }
};

const userRef = uid => F.doc(db, 'users', uid);
const PROFILE_KEYS = ['name', 'country', 'photo', 'guest'];
let profile = null;
const listeners = new Set();
const emit = () => listeners.forEach(fn => fn(profile));

// الملف الشخصي = حساب Authentication + وثيقة users/{uid}
async function load(user) {
  if (!user) { profile = null; return null; }
  let d = {};
  try { const s = await F.getDoc(userRef(user.uid)); d = s.exists() ? s.data() : {}; } catch { /* دون اتصال: نكمل بما في الحساب */ }
  profile = {
    uid: user.uid, email: user.email || '', name: d.name || '', country: d.country || '', photo: d.photo || '',
    role: d.role === 'admin' ? 'admin' : 'member', guest: user.isAnonymous,
    at: d.at?.toDate?.().toISOString() || '',
  };
  return profile;
}
async function save(patch) {
  const u = fauth.currentUser;
  const clean = Object.fromEntries(Object.entries(patch).filter(([k, v]) => PROFILE_KEYS.includes(k) && v !== undefined));
  const ref = userRef(u.uid);
  const snap = await F.getDoc(ref).catch(() => null);
  if (snap?.exists()) await F.updateDoc(ref, clean);
  else await F.setDoc(ref, { name: '', country: '', guest: u.isAnonymous, ...clean, role: 'member', at: F.serverTimestamp() });
}

await fauth.authStateReady();
await load(fauth.currentUser);
A.onAuthStateChanged(fauth, async u => {
  if ((u?.uid || null) === (profile?.uid || null) && (!u || u.isAnonymous === profile.guest)) return;
  await load(u); emit();
});

export const auth = {
  supportsAccounts: true,
  current: () => profile,
  isAdmin: () => profile?.role === 'admin',
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  continueAsGuest: () => wrap(async () => {
    const { user } = fauth.currentUser ? { user: fauth.currentUser } : await A.signInAnonymously(fauth);
    await save({ guest: true });
    await load(user); emit(); return profile;
  }),

  /** إنشاء حساب: إن كان ضيفًا نربط دخوله بالبريد فتبقى بياناته، وإلا ننشئ حسابًا جديدًا. */
  signUp: ({ name, email, country, password }) => wrap(async () => {
    if (!name?.trim()) throw new AuthError('name-required');
    if (!email?.trim()) throw new AuthError('bad-email');
    if (!password) throw new AuthError('password-required');
    const cred = A.EmailAuthProvider.credential(email.trim(), password);
    const cur = fauth.currentUser;
    const { user } = cur?.isAnonymous ? await A.linkWithCredential(cur, cred) : await A.createUserWithEmailAndPassword(fauth, email.trim(), password);
    await save({ name: name.trim(), country: country || '', guest: false });
    await load(user); emit(); return profile;
  }),

  signIn: ({ email, password }) => wrap(async () => {
    if (!email?.trim()) throw new AuthError('bad-email');
    if (!password) throw new AuthError('password-required');
    const { user } = await A.signInWithEmailAndPassword(fauth, email.trim(), password);
    await load(user); emit(); return profile;
  }),

  /** رابط إعادة تعيين كلمة المرور إلى البريد. */
  resetPassword: email => wrap(async () => {
    if (!email?.trim()) throw new AuthError('bad-email');
    await A.sendPasswordResetEmail(fauth, email.trim());
  }),

  updateProfile: patch => wrap(async () => {
    await save(patch);
    profile = { ...profile, ...Object.fromEntries(Object.entries(patch).filter(([k]) => PROFILE_KEYS.includes(k))) };
    emit(); return profile;
  }),

  signOut: () => wrap(async () => { await A.signOut(fauth); profile = null; emit(); }),

  // الإشراف مع الخادم: لا رمز سري؛ الدور يعيّنه مشرف من صفحة الأعضاء
  unlockAdmin: async () => { throw new AuthError('use-server-roles'); },
  dropAdmin: async () => { throw new AuthError('use-server-roles'); },

  /** للمشرف: كل الأعضاء مع أدوارهم (دون البريد). */
  listMembers: () => wrap(async () => {
    const snap = await F.getDocs(F.query(F.collection(db, 'users'), F.limit(1000)));
    return snap.docs.map(d => ({ uid: d.id, name: d.data().name || '', country: d.data().country || '', role: d.data().role || 'member', guest: !!d.data().guest, at: d.data().at?.toDate?.().toISOString() || '' }));
  }),

  /** للمشرف: setRole(uid, 'admin' | 'member') */
  setRole: (uid, role) => wrap(async () => {
    await F.updateDoc(userRef(uid), { role: role === 'admin' ? 'admin' : 'member' });
    if (uid === profile?.uid) { profile = { ...profile, role }; emit(); }
  }),
};
