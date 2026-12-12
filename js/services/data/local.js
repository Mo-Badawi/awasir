// مزوّد البيانات المحلي: يقرأ المحتوى الثابت من مجلد data/،
// ويحفظ مساهمات المستخدم (الحضور، الكلمات المضافة) على جهازه حتى ربط الخادم.
import { store } from '../../lib/storage.js';

const base = new URL('../../../data/', import.meta.url);
const ver = new URL(import.meta.url).search; // رقم الإصدار من خريطة الاستيراد، كي لا تُعرض بيانات قديمة
const cache = new Map();
async function get(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(new URL(path + ver, base)).then(r => {
      if (!r.ok) throw new Error(`تعذّر تحميل ${path}`);
      return r.json();
    }).catch(e => { cache.delete(path); throw e; }));
  }
  return cache.get(path);
}

// الترتيب: بالموعد إن وُجد، وإلا بالشهر
const byWhen = (a, b) => (a.start || a.ym || '').localeCompare(b.start || b.ym || '');

export const data = {
  /** هل تُشارك البيانات بين الأعضاء؟ */
  shared: false,

  getMap: () => get('map/world.json'),
  getCountryIndex: () => get('countries.json'),
  /** الأسئلة الشائعة (وهي مع نصوص الجولات مادة المساعد الذكي لاحقًا). */
  getHelp: () => get('help.json'),

  /** بطاقة البلد بلغة المستخدم: countries/ps.json للعربية، وcountries/ps.en.json وps.tr.json للغتين الأخريين. */
  async getCountry(code, lang = 'ar') {
    const index = await this.getCountryIndex();
    const meta = index.find(c => c.code === code.toUpperCase());
    if (!meta?.ready) return meta || null;
    const base = `countries/${meta.code.toLowerCase()}`;
    const content = lang === 'ar' ? await get(`${base}.json`) : await get(`${base}.${lang}.json`).catch(() => get(`${base}.json`));
    return { ...meta, ...content };
  },

  /** اللقاءات: الملف الثابت مع تعديلات المشرف المحفوظة على جهازه. */
  async getMeetings() {
    const base = await get('meetings.json');
    const edits = store.get('meetingEdits', { saved: {}, deleted: [] });
    const list = base.meetings.filter(m => !edits.deleted.includes(m.id) && !edits.saved[m.id]);
    const meetings = [...list, ...Object.values(edits.saved)].sort(byWhen);
    // سير اللقاء الافتراضي: من الملف، أو كما عدّله المشرف
    const agenda = edits.agenda || base.agenda;
    return { agenda, meetings, edited: Object.keys(edits.saved).length + edits.deleted.length > 0 || !!edits.agenda };
  },

  /** للمشرف: إضافة لقاء أو تعديله. */
  async saveMeeting(m) {
    const edits = store.get('meetingEdits', { saved: {}, deleted: [] });
    const id = m.id || `${m.ym || 'm'}-${Date.now().toString(36)}`;
    edits.saved[id] = { ...m, id };
    edits.deleted = edits.deleted.filter(x => x !== id);
    store.set('meetingEdits', edits);
    return edits.saved[id];
  },

  /** «أرض واحدة بلا حدود»: متى أُعيدت الخريطة إلى أصلها (محليًا على هذا الجهاز) */
  async getUnity() { return { since: store.get('unitySince', null) }; },
  async setUnity(since) { if (since) store.set('unitySince', since); else store.remove('unitySince'); },

  /** للمشرف: سير اللقاء الافتراضي (الفقرات وأوقاتها). */
  async saveAgenda(list) {
    const edits = store.get('meetingEdits', { saved: {}, deleted: [] });
    edits.agenda = list;
    store.set('meetingEdits', edits);
  },

  /** للمشرف: حذف لقاء. */
  async deleteMeeting(id) {
    const edits = store.get('meetingEdits', { saved: {}, deleted: [] });
    delete edits.saved[id];
    if (!edits.deleted.includes(id)) edits.deleted.push(id);
    store.set('meetingEdits', edits);
  },

  /** للمشرف: التراجع عن كل التعديلات المحلية. */
  async resetMeetings() { store.remove('meetingEdits'); },

  /** للمشرف: ملف اللقاءات كاملًا بعد التعديل، ليُرفع إلى data/meetings.json فيظهر للجميع. */
  async exportMeetings() {
    const { agenda, meetings } = await this.getMeetings();
    return JSON.stringify({ agenda, meetings }, null, 2) + '\n';
  },

  async getNextMeeting() {
    const { meetings } = await this.getMeetings();
    const now = Date.now();
    return meetings.filter(m => m.start && new Date(m.start).getTime() + (m.durationMin || 90) * 6e4 > now)
      .sort((a, b) => new Date(a.start) - new Date(b.start))[0] || null;
  },

  // الحضور يُحفظ مع بلد العضو من ملفه، لتُعرف البلدان المشاركة في اللقاء
  async getRsvp(meetingId, uid) { const r = store.get(`rsvp:${meetingId}:${uid}`); return !!(r?.going ?? r); },
  async setRsvp(meetingId, uid, going, country = '') {
    store.set(`rsvp:${meetingId}:${uid}`, { going: !!going, country, at: new Date().toISOString() });
    return !!going;
  },
  /** بلدان من سجّلوا حضورهم، بلا تكرار. محليًا: من سجّل على هذا الجهاز فقط. */
  async getAttendeeCountries(meetingId) {
    const out = new Set();
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k.startsWith(`awasir:rsvp:${meetingId}:`)) continue;
        const r = store.get(k.slice('awasir:'.length));
        if (r?.going && r.country) out.add(r.country);
      }
    } catch { /* التخزين معطّل */ }
    return [...out];
  },
  /** من سجّلوا حضورهم. محليًا: من سجّل على هذا الجهاز فقط. */
  async getAttendees(meetingId) {
    const me = store.get('session');
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k.startsWith(`awasir:rsvp:${meetingId}:`)) continue;
        const r = store.get(k.slice('awasir:'.length));
        const uid = k.slice(`awasir:rsvp:${meetingId}:`.length);
        if (r?.going) out.push({ uid, name: uid === me?.uid ? me.name || '' : '', country: r.country || '' });
      }
    } catch { /* التخزين معطّل */ }
    return out;
  },
  async getAttendance(meetingId) { return store.get('attendance', {})[meetingId] || null; },
  async saveAttendance(meetingId, present) {
    const all = store.get('attendance', {});
    all[meetingId] = present;
    store.set('attendance', all);
  },
  async getAllAttendance() { return store.get('attendance', {}); },

  /** عدد الحضور غير متاح محليًا: يظهر بعد ربط الخادم. */
  async getAttendeeCount() { return null; },

  /** كل كلمات اللهجات: من بطاقات البلدان ومن إضافات المستخدم. */
  async getWords(lang = 'ar') {
    const index = await this.getCountryIndex();
    const ready = await Promise.all(index.filter(c => c.ready).map(c => this.getCountry(c.code, lang)));
    const fromCountries = ready.flatMap(c => (c.dialect?.words || []).map(w => ({ ...w, country: c.code })));
    return [...store.get('words', []), ...fromCountries];
  },

  async addWord(word, user) {
    const list = store.get('words', []);
    const entry = { ...word, id: 'u' + Date.now(), by: user?.name || '', mine: true, at: new Date().toISOString() };
    list.unshift(entry);
    store.set('words', list);
    return entry;
  },

  async removeWord(id) {
    store.set('words', store.get('words', []).filter(w => w.id !== id));
  },
};
