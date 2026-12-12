// مزوّد البيانات عبر Firestore: البيانات المشتركة بين كل الأعضاء.
// المجموعات (وقواعد حمايتها في firestore.rules):
//   meetings/{id}               { ym, title{ar,en,tr}, desc, start, durationMin, status, link, summary, countries[], joined[], agenda?[] }
//   meetings/{id}/rsvps/{uid}   { going, country, at }  ← العدد بتجميع count()، والبلدان المشاركة من going=true
//   config/agenda               { list[] }  ← سير اللقاء المعتاد
//   config/unity                { since, at } ← إعادة الخريطة إلى أصلها: لا تُحسب اللقاءات المنتهية قبل since
//   attendance/{meetingId}      { present: {uid: true|false}, at }  ← يأخذه المشرف: true حضر، false سجّل ولم يحضر
//   words/{id}                  { w, m, ex, lat, country, by, uid, at }
//   users/{uid}                 { name, country, photo, role, guest, at }
// المحتوى الثابت (الخريطة وبطاقات البلدان والمساعدة) يبقى ملفات في data/ كما في المزوّد المحلي.
import { data as local } from './local.js';
import { fauth, db, F } from '../firebase/sdk.js';

const me = () => fauth.currentUser?.uid || null;
const byWhen = (a, b) => (a.start || a.ym || '').localeCompare(b.start || b.ym || '');
// Firestore يرفض القيم undefined: نحذفها قبل الحفظ
const clean = o => JSON.parse(JSON.stringify(o));
const rsvpRef = (meetingId, uid) => F.doc(db, 'meetings', meetingId, 'rsvps', uid);
// أسماء الأعضاء وبلدانهم مرة واحدة لكل عرض، فقائمة الحضور قد تضم المئات
let peopleCache = null;
const people = async () => {
  if (!peopleCache || peopleCache.t < Date.now() - 6e4) {
    const s = await F.getDocs(F.query(F.collection(db, 'users'), F.limit(2000)));
    peopleCache = { t: Date.now(), map: Object.fromEntries(s.docs.map(d => [d.id, d.data()])) };
  }
  return peopleCache.map;
};
const going = meetingId => F.query(F.collection(db, 'meetings', meetingId, 'rsvps'), F.where('going', '==', true));

export const data = {
  shared: true,
  getMap: local.getMap,
  getCountryIndex: local.getCountryIndex,
  getCountry: local.getCountry,
  getHelp: local.getHelp,

  /**
   * اللقاءات وسير اللقاء من الخادم. وقبل أن ينقل المشرف البرنامج إليه أول مرة
   * نعرض ملف data/meetings.json، مع seeded=false ليظهر للمشرف زر النقل.
   */
  async getMeetings() {
    const [snap, ag] = await Promise.all([
      F.getDocs(F.collection(db, 'meetings')),
      F.getDoc(F.doc(db, 'config', 'agenda')),
    ]);
    if (snap.empty) {
      const file = await local.getMeetings();
      return { ...file, edited: false, seeded: false };
    }
    const meetings = snap.docs.map(d => ({ ...d.data(), id: d.id })).sort(byWhen);
    const agenda = ag.exists() ? ag.data().list : (await local.getMeetings()).agenda;
    return { agenda, meetings, edited: false, seeded: true };
  },

  /** للمشرف: ينقل برنامج data/meetings.json وسير اللقاء إلى الخادم (مرة واحدة). */
  async seedMeetings() {
    const file = await local.getMeetings();
    const batch = F.writeBatch(db);
    for (const m of file.meetings) batch.set(F.doc(db, 'meetings', m.id), clean(m));
    batch.set(F.doc(db, 'config', 'agenda'), { list: clean(file.agenda) });
    await batch.commit();
  },

  async getNextMeeting() {
    const { meetings } = await this.getMeetings();
    const now = Date.now();
    return meetings.filter(m => m.start && new Date(m.start).getTime() + (m.durationMin || 90) * 6e4 > now)
      .sort((a, b) => new Date(a.start) - new Date(b.start))[0] || null;
  },

  /** للمشرف فقط (تفرضه القواعد). */
  async saveMeeting(m) {
    const id = m.id || `${m.ym || 'm'}-${Date.now().toString(36)}`;
    const out = clean({ ...m, id });
    await F.setDoc(F.doc(db, 'meetings', id), out);
    return out;
  },
  async deleteMeeting(id) {
    await F.deleteDoc(F.doc(db, 'meetings', id));
    await F.deleteDoc(F.doc(db, 'attendance', id)).catch(() => {});
  },
  async saveAgenda(list) { await F.setDoc(F.doc(db, 'config', 'agenda'), { list: clean(list) }); },

  /** «أرض واحدة بلا حدود»: متى أُعيدت الخريطة إلى أصلها (null: لم تُعد) */
  async getUnity() {
    const s = await F.getDoc(F.doc(db, 'config', 'unity')).catch(() => null);
    return { since: s?.exists() ? s.data().since || null : null };
  },
  /** للمشرف العام (تفرضه القواعد): since وقتٌ بصيغة ISO لإعادة الخريطة، أو null لاسترجاع الوحدة كلها */
  async setUnity(since) { await F.setDoc(F.doc(db, 'config', 'unity'), { since: since || null, at: F.serverTimestamp() }); },

  async getRsvp(meetingId, uid = me()) {
    if (!uid) return false;
    const s = await F.getDoc(rsvpRef(meetingId, uid));
    return !!s.data()?.going;
  },
  async setRsvp(meetingId, uid = me(), isGoing, country = '') {
    await F.setDoc(rsvpRef(meetingId, uid), { going: !!isGoing, country: country || '', at: F.serverTimestamp() });
    return !!isGoing;
  },
  async getAttendeeCount(meetingId) {
    const s = await F.getCountFromServer(going(meetingId));
    return s.data().count;
  },
  /** البلدان المختلفة لمن سجّلوا «سأحضر». */
  async getAttendeeCountries(meetingId) {
    const s = await F.getDocs(going(meetingId));
    return [...new Set(s.docs.map(d => d.data().country).filter(Boolean))];
  },

  /** من سجّلوا «سأحضر» بأسمائهم وبلدانهم (للمشرف). */
  async getAttendees(meetingId) {
    const [s, users] = await Promise.all([F.getDocs(going(meetingId)), people()]);
    return s.docs.map(d => ({ uid: d.id, name: users[d.id]?.name || '', country: d.data().country || users[d.id]?.country || '' }));
  },
  /** سجل الحضور والغياب لِلقاء، أو null إن لم يُؤخذ بعد. */
  async getAttendance(meetingId) {
    const s = await F.getDoc(F.doc(db, 'attendance', meetingId));
    return s.exists() ? (s.data().present || {}) : null;
  },
  /** للمشرف: present = {uid: true|false}. */
  async saveAttendance(meetingId, present) {
    await F.setDoc(F.doc(db, 'attendance', meetingId), { present, at: F.serverTimestamp() });
  },
  /** كل سجلات الحضور: {meetingId: {uid: bool}}، ومنها يُحسب تقييم كل عضو. */
  async getAllAttendance() {
    const s = await F.getDocs(F.collection(db, 'attendance'));
    return Object.fromEntries(s.docs.map(d => [d.id, d.data().present || {}]));
  },

  /** خريطة الأعضاء: عدد الأعضاء من كل بلد. */
  async getMemberCounts() {
    const s = await F.getDocs(F.collection(db, 'users'));
    const out = {};
    for (const d of s.docs) { const c = d.data().country; if (c) out[c] = (out[c] || 0) + 1; }
    return out;
  },

  /** كلمات الأعضاء من الخادم، ثم كلمات بطاقات البلدان. */
  async getWords(lang = 'ar') {
    const [snap, fromFiles] = await Promise.all([
      F.getDocs(F.query(F.collection(db, 'words'), F.orderBy('at', 'desc'), F.limit(500))),
      local.getWords(lang),
    ]);
    const uid = me();
    const mine = snap.docs.map(d => ({ ...d.data(), id: d.id, mine: d.data().uid === uid, at: d.data().at?.toDate?.().toISOString() || '' }));
    // كلمات المزوّد المحلي المحفوظة على الجهاز لا تُعرض هنا: نأخذ كلمات البطاقات فقط
    return [...mine, ...fromFiles.filter(w => !w.mine)];
  },

  async addWord(word, user) {
    const entry = clean({
      w: word.w?.trim(), m: word.m?.trim(), ex: word.ex?.trim() || undefined, lat: word.lat?.trim() || undefined,
      country: word.country || '', by: user?.name || '', uid: me(),
    });
    const ref = await F.addDoc(F.collection(db, 'words'), { ...entry, at: F.serverTimestamp() });
    return { ...entry, id: ref.id, mine: true };
  },
  async removeWord(id) { await F.deleteDoc(F.doc(db, 'words', id)); },

  // التصدير والتراجع خاصان بالمزوّد المحلي
  exportMeetings: local.exportMeetings,
  resetMeetings: async () => {},
};
