// مزوّد البيانات عبر Firestore — هيكل جاهز للتنفيذ لاحقًا.
// المجموعات المقترحة:
//   countries/{code}            بطاقة البلد (نفس شكل data/countries/ps.json)
//   meetings/{id}               { title, start, durationMin, status, summary, countries[] }
//   meetings/{id}/rsvps/{uid}   { going, at }  ← العدد عبر استعلام تجميعي count()
//   words/{id}                  { w, m, ex, country, by, uid, at }
//   users/{uid}                 { name, country, role }
// المحتوى الثابت (الخريطة) يبقى ملفًا في data/map ولا يحتاج قاعدة بيانات.
import { data as local } from './local.js';
const todo = name => async () => { throw new Error(`data.${name}: لم يُنفَّذ بعد في مزوّد Firebase`); };

export const data = {
  shared: true,
  getMap: local.getMap,
  getCountryIndex: todo('getCountryIndex'),
  getCountry: todo('getCountry'),
  getMeetings: todo('getMeetings'),
  getNextMeeting: todo('getNextMeeting'),
  getRsvp: todo('getRsvp'),
  setRsvp: todo('setRsvp'),
  getAttendeeCount: todo('getAttendeeCount'),
  getWords: todo('getWords'),
  addWord: todo('addWord'),
  removeWord: todo('removeWord'),
};
