// مزوّد الهوية عبر Firebase Authentication.
// العضوية بحساب كامل: الاسم والبلد والبريد وكلمة المرور كلها إلزامية، ولا دخول مجهولًا بعد اليوم.
// من بقي ضيفًا من قبل يُطلب منه إكمال حسابه، فيُربط دخوله المجهول بالبريد ولا يضيع شيء مما فعله.
// الملف الشخصي في users/{uid}، والبريد مفتاحٌ في فهرس emails/{البريد بحروف صغيرة} فلا يتكرر،
// ولا يقرؤه إلا صاحبه والمشرف العام. الأدوار في users/{uid}.role، والمشرف العام صاحب config/super.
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
  'auth/operation-not-allowed': 'backend-unavailable', 'auth/requires-recent-login': 'relogin',
  'permission-denied': 'denied',
};
const wrap = async fn => {
  try { return await fn(); } catch (e) { throw e instanceof AuthError ? e : new AuthError(CODES[e.code] || 'generic', e.message); }
};

const userRef = uid => F.doc(db, 'users', uid);
const emailRef = email => F.doc(db, 'emails', email.trim().toLowerCase());
const PROFILE_KEYS = ['name', 'country', 'photo', 'guest'];
const CODE = /^[A-Z]{2}$/;
let profile = null;
let superUid = '';
/** سبب آخر خروج قسري ('removed' إن حذف المشرف العام الحساب) لتعرضه شاشة الترحيب */
let notice = '';

// شروط الملف الكامل
function check({ name, country, email, password }, { needEmail = true } = {}) {
  if (!name?.trim()) throw new AuthError('name-required');
  if (!CODE.test(country || '')) throw new AuthError('country-required');
  if (needEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email?.trim() || '')) throw new AuthError('bad-email');
  if (needEmail && !password) throw new AuthError('password-required');
}
// فهرس البريد: يكتبه صاحب الحساب لبريده (ولا يمنع الدخول إن تعذّر)
async function indexEmail(user) {
  if (!user?.email) return;
  try { await F.setDoc(emailRef(user.email), { uid: user.uid, at: F.serverTimestamp() }); } catch { /* قبل نشر القواعد الجديدة */ }
}
const listeners = new Set();
const emit = () => listeners.forEach(fn => fn(profile));

// الملف الشخصي = حساب Authentication + وثيقة users/{uid}
async function load(user) {
  if (!user) { profile = null; return null; }
  let d = {};
  try { const s = await F.getDoc(userRef(user.uid)); d = s.exists() ? s.data() : {}; } catch { /* دون اتصال: نكمل بما في الحساب */ }
  // حساب حذفه المشرف العام: نُخرجه
  const gone = await F.getDoc(F.doc(db, 'removed', user.uid)).then(x => x.exists()).catch(() => false);
  if (gone) { notice = 'removed'; profile = null; await A.signOut(fauth).catch(() => {}); return null; }
  superUid = await F.getDoc(F.doc(db, 'config', 'super')).then(x => x.data()?.uid || '').catch(() => '');
  profile = {
    uid: user.uid, email: user.email || '', name: d.name || '', country: d.country || '', photo: d.photo || '',
    role: d.role === 'admin' ? 'admin' : 'member', guest: user.isAnonymous,
    at: d.at?.toDate?.().toISOString() || '',
  };
  // ناقص: ضيف قديم بلا بريد، أو ملف بلا اسم أو بلد. يُوجَّه إلى إكماله قبل أي صفحة
  profile.incomplete = user.isAnonymous || !profile.name || !CODE.test(profile.country);
  return profile;
}
async function save(patch) {
  const u = fauth.currentUser;
  const clean = Object.fromEntries(Object.entries(patch).filter(([k, v]) => PROFILE_KEYS.includes(k) && v !== undefined));
  const ref = userRef(u.uid);
  const snap = await F.getDoc(ref).catch(() => null);
  if (snap?.exists()) await F.updateDoc(ref, clean);
  else await F.setDoc(ref, { name: '', country: '', guest: false, ...clean, role: 'member', at: F.serverTimestamp() });
}

await fauth.authStateReady();
await load(fauth.currentUser);
A.onAuthStateChanged(fauth, async u => {
  if ((u?.uid || null) === (profile?.uid || null) && (!u || u.isAnonymous === profile?.guest)) return;
  await load(u); emit();
});

export const auth = {
  supportsAccounts: true,
  current: () => profile,
  isAdmin: () => profile?.role === 'admin',
  /** المشرف العام: صاحب الإدارة الكاملة للمستخدمين */
  isSuper: () => !!profile && profile.role === 'admin' && superUid === profile.uid,
  superClaimed: () => !!superUid,
  /** رسالة الخروج القسري الأخيرة ثم تُمحى */
  takeNotice: () => { const n = notice; notice = ''; return n; },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  /** إنشاء حساب بالأربعة كلها. الضيف القديم يُربط دخوله بالبريد فتبقى بياناته. */
  signUp: ({ name, email, country, password }) => wrap(async () => {
    check({ name, email, country, password });
    const cred = A.EmailAuthProvider.credential(email.trim(), password);
    const cur = fauth.currentUser;
    const { user } = cur?.isAnonymous ? await A.linkWithCredential(cur, cred) : await A.createUserWithEmailAndPassword(fauth, email.trim(), password);
    await user.getIdToken(true); // ليعرف الخادم أن الدخول صار بالبريد
    await indexEmail(user);
    await save({ name: name.trim(), country, guest: false });
    await load(user); emit(); return profile;
  }),

  signIn: ({ email, password }) => wrap(async () => {
    if (!email?.trim()) throw new AuthError('bad-email');
    if (!password) throw new AuthError('password-required');
    const { user } = await A.signInWithEmailAndPassword(fauth, email.trim(), password);
    if (!await load(user)) { emit(); throw new AuthError(auth.takeNotice() || 'generic'); }
    await indexEmail(user);
    emit(); return profile;
  }),

  /** إكمال ملف حساب له بريد: الاسم والبلد */
  completeProfile: ({ name, country }) => wrap(async () => {
    check({ name, country }, { needEmail: false });
    await save({ name: name.trim(), country, guest: false });
    await indexEmail(fauth.currentUser);
    await load(fauth.currentUser); emit(); return profile;
  }),

  /** رابط إعادة تعيين كلمة المرور إلى البريد. */
  resetPassword: email => wrap(async () => {
    if (!email?.trim()) throw new AuthError('bad-email');
    await A.sendPasswordResetEmail(fauth, email.trim());
  }),

  updateProfile: patch => wrap(async () => {
    const next = { ...profile, ...patch };
    check(next, { needEmail: false });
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

  // ===== المشرف العام =====
  /** يطالب المشرف بالإشراف العام، مرة واحدة فقط في عمر المشروع */
  claimSuper: () => wrap(async () => {
    await F.setDoc(F.doc(db, 'config', 'super'), { uid: profile.uid, at: F.serverTimestamp() });
    superUid = profile.uid; emit();
  }),

  /** كل المستخدمين بكل بياناتهم: الملف والبريد (من الفهرس) والدور، والمحذوفون */
  listUsers: () => wrap(async () => {
    const [us, es, rs] = await Promise.all([
      F.getDocs(F.query(F.collection(db, 'users'), F.limit(3000))),
      F.getDocs(F.query(F.collection(db, 'emails'), F.limit(3000))),
      F.getDocs(F.query(F.collection(db, 'removed'), F.limit(3000))),
    ]);
    const mail = {};
    es.docs.forEach(d => { (mail[d.data().uid] ||= []).push(d.id); });
    const users = us.docs.map(d => {
      const x = d.data();
      return { uid: d.id, name: x.name || '', country: x.country || '', photo: x.photo || '', role: x.role || 'member',
        guest: !!x.guest, at: x.at?.toDate?.().toISOString() || '', emails: mail[d.id] || [] };
    });
    return { users, removed: rs.docs.map(d => d.id) };
  }),

  /** يعدّل المشرف العام ملف أي مستخدم: الاسم والبلد والدور، وحذف الصورة */
  adminUpdateUser: (uid, patch) => wrap(async () => {
    const clean = {};
    if (patch.name !== undefined) clean.name = String(patch.name).trim();
    if (patch.country !== undefined) clean.country = patch.country;
    if (patch.role !== undefined) clean.role = patch.role === 'admin' ? 'admin' : 'member';
    if (patch.photo === '') clean.photo = F.deleteField();
    check({ name: clean.name ?? 'x', country: clean.country ?? 'XX' }, { needEmail: false });
    await F.updateDoc(userRef(uid), { ...clean, guest: false });
    if (uid === profile?.uid) { await load(fauth.currentUser); emit(); }
  }),

  /** يحذف المشرف العام مستخدمًا: ملفه وبريده من الفهرس وتسجيلات حضوره، ويمنعه من العودة بالحساب نفسه.
   *  حساب الدخول نفسه يبقى في Firebase Authentication (حذفه يحتاج خادمًا)، ويُحذف من لوحتها إن شاء. */
  adminDeleteUser: (uid, emails = []) => wrap(async () => {
    if (uid === profile?.uid) throw new AuthError('self');
    const meetings = await F.getDocs(F.collection(db, 'meetings')).catch(() => null);
    const b = F.writeBatch(db);
    b.set(F.doc(db, 'removed', uid), { at: F.serverTimestamp(), by: profile.uid });
    b.delete(userRef(uid));
    emails.forEach(e => b.delete(emailRef(e)));
    meetings?.docs.forEach(m => b.delete(F.doc(db, 'meetings', m.id, 'rsvps', uid)));
    await b.commit();
  }),

  /** يعيد المشرف العام حسابًا محذوفًا: يستطيع صاحبه إنشاء ملفه من جديد */
  adminRestoreUser: uid => wrap(async () => { await F.deleteDoc(F.doc(db, 'removed', uid)); }),

  /** للمشرف: setRole(uid, 'admin' | 'member') */
  setRole: (uid, role) => wrap(async () => {
    await F.updateDoc(userRef(uid), { role: role === 'admin' ? 'admin' : 'member' });
    if (uid === profile?.uid) { profile = { ...profile, role }; emit(); }
  }),
};
