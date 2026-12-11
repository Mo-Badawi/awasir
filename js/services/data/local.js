// مزوّد البيانات المحلي: يقرأ المحتوى الثابت من مجلد data/،
// ويحفظ مساهمات المستخدم (الحضور، الكلمات المضافة) على جهازه حتى ربط الخادم.
import { store } from '../../lib/storage.js';

const base = new URL('../../../data/', import.meta.url);
const cache = new Map();
async function get(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(new URL(path, base)).then(r => {
      if (!r.ok) throw new Error(`تعذّر تحميل ${path}`);
      return r.json();
    }).catch(e => { cache.delete(path); throw e; }));
  }
  return cache.get(path);
}

export const data = {
  /** هل تُشارك البيانات بين الأعضاء؟ */
  shared: false,

  getMap: () => get('map/world.json'),
  getCountryIndex: () => get('countries.json'),

  /** بطاقة البلد بلغة المستخدم: countries/ps.json للعربية، وcountries/ps.en.json وps.tr.json للغتين الأخريين. */
  async getCountry(code, lang = 'ar') {
    const index = await this.getCountryIndex();
    const meta = index.find(c => c.code === code.toUpperCase());
    if (!meta?.ready) return meta || null;
    const base = `countries/${meta.code.toLowerCase()}`;
    const content = lang === 'ar' ? await get(`${base}.json`) : await get(`${base}.${lang}.json`).catch(() => get(`${base}.json`));
    return { ...meta, ...content };
  },

  getMeetings: () => get('meetings.json'),

  async getNextMeeting() {
    const { meetings } = await this.getMeetings();
    const now = Date.now();
    return meetings.filter(m => m.start && new Date(m.start).getTime() + (m.durationMin || 90) * 6e4 > now)
      .sort((a, b) => new Date(a.start) - new Date(b.start))[0] || null;
  },

  async getRsvp(meetingId, uid) { return !!store.get(`rsvp:${meetingId}:${uid}`); },
  async setRsvp(meetingId, uid, going) { store.set(`rsvp:${meetingId}:${uid}`, !!going); return !!going; },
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
