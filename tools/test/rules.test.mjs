// اختبارات قواعد Firestore على المحاكي المحلي (لا تلمس مشروعًا حقيقيًا).
// التشغيل من جذر المستودع:
//   npx firebase-tools emulators:exec --only firestore --project demo-awasir "node --test tools/test/rules.test.mjs"
import { test, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, collection, serverTimestamp, setLogLevel } from 'firebase/firestore';

let env;
before(async () => {
  setLogLevel('error');
  env = await initializeTestEnvironment({
    projectId: 'demo-awasir',
    firestore: { rules: readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  // بيانات أولية دون قواعد: مشرف وعضو ولقاء وكلمة
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/admin1'), { name: 'مشرف', country: 'PS', role: 'admin', guest: false });
    await setDoc(doc(db, 'users/ali'), { name: 'علي', country: 'TN', role: 'member', guest: false });
    await setDoc(doc(db, 'meetings/m1'), { title: { ar: 'لقاء' }, ym: '2027-01' });
    await setDoc(doc(db, 'words/w1'), { w: 'زاكي', m: 'لذيذ', country: 'PS', by: 'علي', uid: 'ali', at: new Date() });
  });
});
// حساب بالبريد (الافتراضي) أو دخول مجهول (anon) أو زائر بلا دخول (null)
const as = (uid, { anon = false, email = `${uid}@ex.com` } = {}) => (uid
  ? env.authenticatedContext(uid, { email, firebase: { sign_in_provider: anon ? 'anonymous' : 'password' } })
  : env.unauthenticatedContext()).firestore();
const member = (name, country) => ({ name, country, guest: false, role: 'member', at: serverTimestamp() });

test('العضو الجديد ينشئ ملفه كاملًا عضوًا، ولا يمنح نفسه الإشراف', async () => {
  await assertSucceeds(setDoc(doc(as('n1'), 'users/n1'), member('نور', 'JO')));
  await assertFails(setDoc(doc(as('n2'), 'users/n2'), { ...member('نور', 'JO'), role: 'admin' }));
  await assertFails(setDoc(doc(as('n3'), 'users/other'), member('نور', 'JO')));
});

test('لا ملف دون اسم وبلد، ولا ملف بدخول مجهول', async () => {
  await assertFails(setDoc(doc(as('n1'), 'users/n1'), member('', 'JO')));
  await assertFails(setDoc(doc(as('n1'), 'users/n1'), member('نور', '')));
  await assertFails(setDoc(doc(as('n1'), 'users/n1'), member('نور', 'J')));
  await assertFails(setDoc(doc(as('g1', { anon: true }), 'users/g1'), member('ضيف', 'JO')));
  await assertFails(setDoc(doc(as('g1', { anon: true }), 'meetings/m1/rsvps/g1'), { going: true, country: 'JO', at: serverTimestamp() }));
  await assertFails(updateDoc(doc(as('ali'), 'users/ali'), { name: '' }));
});

test('فهرس البريد: كلٌّ يسجّل بريده هو فقط، والبريد لا يتكرر لحسابين', async () => {
  await assertSucceeds(setDoc(doc(as('ali'), 'emails/ali@ex.com'), { uid: 'ali', at: serverTimestamp() }));
  await assertSucceeds(setDoc(doc(as('ali'), 'emails/ali@ex.com'), { uid: 'ali', at: serverTimestamp() })); // تكرار الكتابة لصاحبه
  await assertFails(setDoc(doc(as('zaid', { email: 'ali@ex.com' }), 'emails/ali@ex.com'), { uid: 'zaid', at: serverTimestamp() }));
  await assertFails(setDoc(doc(as('ali'), 'emails/other@ex.com'), { uid: 'ali', at: serverTimestamp() }));
  await assertSucceeds(setDoc(doc(as('a2', { email: 'Mixed@Ex.com' }), 'emails/mixed@ex.com'), { uid: 'a2', at: serverTimestamp() }));
  await assertSucceeds(getDoc(doc(as('ali'), 'emails/ali@ex.com')));
  await assertFails(getDoc(doc(as('zaid'), 'emails/ali@ex.com')));
  await assertFails(getDoc(doc(as('admin1'), 'emails/ali@ex.com'))); // المشرف العادي لا يرى البريد
  await assertFails(deleteDoc(doc(as('ali'), 'emails/ali@ex.com')));
});

test('المشرف العام: يطالب به مشرف مرة واحدة، ثم يدير كل المستخدمين', async () => {
  await assertFails(setDoc(doc(as('ali'), 'config/super'), { uid: 'ali', at: serverTimestamp() }));
  await assertFails(setDoc(doc(as('admin1'), 'config/super'), { uid: 'ali', at: serverTimestamp() }));
  await assertSucceeds(setDoc(doc(as('admin1'), 'config/super'), { uid: 'admin1', at: serverTimestamp() }));
  await assertFails(setDoc(doc(as('admin1'), 'config/super'), { uid: 'admin1', at: serverTimestamp() })); // مرة واحدة
  await setDoc(doc(as('ali'), 'emails/ali@ex.com'), { uid: 'ali', at: serverTimestamp() });
  await assertSucceeds(getDocs(collection(as('admin1'), 'emails')));
  await assertFails(getDocs(collection(as('ali'), 'emails')));
  await assertSucceeds(updateDoc(doc(as('admin1'), 'users/ali'), { name: 'علي المعدَّل', country: 'DZ', role: 'admin' }));
  await assertFails(updateDoc(doc(as('admin1'), 'users/ali'), { name: '' }));
  await assertSucceeds(setDoc(doc(as('ali'), 'meetings/m1/rsvps/ali'), { going: true, country: 'TN', at: serverTimestamp() }));
  // الحذف: الملف والبريد والحضور، وعلامة تمنع العودة
  const sup = as('admin1');
  await assertSucceeds(setDoc(doc(sup, 'removed/ali'), { at: serverTimestamp(), by: 'admin1' }));
  await assertSucceeds(deleteDoc(doc(sup, 'users/ali')));
  await assertSucceeds(deleteDoc(doc(sup, 'emails/ali@ex.com')));
  await assertSucceeds(deleteDoc(doc(sup, 'meetings/m1/rsvps/ali')));
  await assertSucceeds(getDoc(doc(as('ali'), 'removed/ali')));
  await assertFails(setDoc(doc(as('ali'), 'users/ali'), member('علي', 'TN')));
  await assertSucceeds(deleteDoc(doc(sup, 'removed/ali'))); // الاستعادة
  await assertSucceeds(setDoc(doc(as('ali'), 'users/ali'), member('علي', 'TN')));
});

test('إعادة الخريطة إلى أصلها: للمشرف العام وحده، ويقرؤها الجميع', async () => {
  await assertFails(setDoc(doc(as('admin1'), 'config/unity'), { since: '2027-01-01T00:00:00Z', at: serverTimestamp() }));
  await setDoc(doc(as('admin1'), 'config/super'), { uid: 'admin1', at: serverTimestamp() });
  await assertSucceeds(setDoc(doc(as('admin1'), 'config/unity'), { since: '2027-01-01T00:00:00Z', at: serverTimestamp() }));
  await assertSucceeds(setDoc(doc(as('admin1'), 'config/unity'), { since: null, at: serverTimestamp() }));
  await assertFails(setDoc(doc(as('admin1'), 'config/unity'), { since: 5, at: serverTimestamp() }));
  await assertFails(setDoc(doc(as('ali'), 'config/unity'), { since: null, at: serverTimestamp() }));
  await assertSucceeds(getDoc(doc(as(null), 'config/unity')));
});

test('غير المشرف العام لا يحذف ولا يعدّل غيره', async () => {
  await assertFails(deleteDoc(doc(as('admin1'), 'users/ali')));
  await assertFails(setDoc(doc(as('admin1'), 'removed/ali'), { at: serverTimestamp(), by: 'admin1' }));
  await assertFails(deleteDoc(doc(as('ali'), 'meetings/m1/rsvps/admin1')));
});

test('العضو يعدّل اسمه وبلده، لا دوره ولا ملف غيره', async () => {
  await assertSucceeds(updateDoc(doc(as('ali'), 'users/ali'), { name: 'علي بن محمد', country: 'DZ' }));
  await assertFails(updateDoc(doc(as('ali'), 'users/ali'), { role: 'admin' }));
  await assertFails(updateDoc(doc(as('ali'), 'users/admin1'), { name: 'x' }));
  await assertFails(updateDoc(doc(as('ali'), 'users/ali'), { email: 'a@b.c' }));
});

test('المشرف يغيّر الأدوار فقط', async () => {
  await assertSucceeds(updateDoc(doc(as('admin1'), 'users/ali'), { role: 'admin' }));
  await assertFails(updateDoc(doc(as('admin1'), 'users/ali'), { name: 'غيره' }));
  await assertFails(updateDoc(doc(as('admin1'), 'users/ali'), { role: 'king' }));
});

test('الملفات لا تُقرأ دون دخول', async () => {
  await assertFails(getDoc(doc(as(null), 'users/ali')));
  await assertSucceeds(getDoc(doc(as('ali'), 'users/admin1')));
});

test('اللقاءات: يقرؤها الجميع ويكتبها المشرف وحده', async () => {
  await assertSucceeds(getDoc(doc(as(null), 'meetings/m1')));
  await assertFails(setDoc(doc(as('ali'), 'meetings/m2'), { title: { ar: 'لقائي' } }));
  await assertFails(deleteDoc(doc(as('ali'), 'meetings/m1')));
  await assertSucceeds(setDoc(doc(as('admin1'), 'meetings/m2'), { title: { ar: 'جديد' }, ym: '2027-02' }));
  await assertSucceeds(deleteDoc(doc(as('admin1'), 'meetings/m1')));
  await assertFails(setDoc(doc(as('ali'), 'config/agenda'), { list: [] }));
  await assertSucceeds(setDoc(doc(as('admin1'), 'config/agenda'), { list: [] }));
});

test('الحضور: كلٌّ يسجّل حضوره هو فقط', async () => {
  await assertSucceeds(setDoc(doc(as('ali'), 'meetings/m1/rsvps/ali'), { going: true, country: 'TN', at: serverTimestamp() }));
  await assertFails(setDoc(doc(as('ali'), 'meetings/m1/rsvps/admin1'), { going: true, country: 'TN' }));
  await assertFails(setDoc(doc(as('ali'), 'meetings/m1/rsvps/ali'), { going: 'yes', country: 'TN' }));
  await assertFails(setDoc(doc(as(null), 'meetings/m1/rsvps/x'), { going: true, country: 'TN' }));
  await assertFails(setDoc(doc(as('ali'), 'meetings/nope/rsvps/ali'), { going: true, country: 'TN', at: serverTimestamp() }));
});

test('القاموس: الكلمة باسم صاحبها، ويحذفها هو أو مشرف، ولا تعديل', async () => {
  const w = { w: 'برشا', m: 'كثير', country: 'TN', by: 'علي', uid: 'ali', at: serverTimestamp() };
  await assertSucceeds(addDoc(collection(as('ali'), 'words'), w));
  await assertFails(addDoc(collection(as('ali'), 'words'), { ...w, uid: 'admin1' }));
  await assertFails(addDoc(collection(as('ali'), 'words'), { ...w, w: '' }));
  await assertFails(updateDoc(doc(as('ali'), 'words/w1'), { m: 'تغيير' }));
  await assertFails(deleteDoc(doc(as('zaid'), 'words/w1')));
  await assertSucceeds(deleteDoc(doc(as('admin1'), 'words/w1')));
  await assertFails(getDoc(doc(as(null), 'words/w1')));
});

test('سجل الحضور والغياب: يكتبه المشرف ويقرؤه الأعضاء', async () => {
  await assertSucceeds(setDoc(doc(as('admin1'), 'attendance/m1'), { present: { ali: true, zaid: false }, at: serverTimestamp() }));
  await assertSucceeds(getDoc(doc(as('ali'), 'attendance/m1')));
  await assertFails(getDoc(doc(as(null), 'attendance/m1')));
  await assertFails(setDoc(doc(as('ali'), 'attendance/m1'), { present: { ali: true } }));
  await assertFails(setDoc(doc(as('admin1'), 'attendance/m1'), { present: 'all', at: serverTimestamp() }));
  await assertFails(setDoc(doc(as('admin1'), 'attendance/m1'), { present: {}, note: 'x' }));
  await assertSucceeds(deleteDoc(doc(as('admin1'), 'attendance/m1')));
});

test('كل ما عدا ذلك مغلق', async () => {
  await assertFails(setDoc(doc(as('admin1'), 'secrets/x'), { a: 1 }));
  await assertFails(getDoc(doc(as('ali'), 'config/other')));
});
