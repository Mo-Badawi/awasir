// اختبارات قواعد Firestore على المحاكي المحلي (لا تلمس مشروعًا حقيقيًا).
// التشغيل من جذر المستودع:
//   npx firebase-tools emulators:exec --only firestore --project demo-awasir "node --test tools/test/rules.test.mjs"
import { test, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, collection, serverTimestamp, setLogLevel } from 'firebase/firestore';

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
const as = uid => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();

test('الضيف ينشئ ملفه عضوًا، ولا يمنح نفسه الإشراف', async () => {
  await assertSucceeds(setDoc(doc(as('g1'), 'users/g1'), { name: '', country: '', guest: true, role: 'member', at: serverTimestamp() }));
  await assertFails(setDoc(doc(as('g2'), 'users/g2'), { name: '', country: '', guest: true, role: 'admin' }));
  await assertFails(setDoc(doc(as('g3'), 'users/other'), { name: '', country: '', role: 'member' }));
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
