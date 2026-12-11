// مزوّد البيانات عبر Firestore — هيكل جاهز للتنفيذ لاحقًا.
// المجموعات المقترحة:
//   countries/{code}            بطاقة البلد (نفس شكل data/countries/ps.json)
//   meetings/{id}               { ym, title{ar,en,tr}, desc, start, durationMin, status, link, summary, countries[], joined[], agenda?[] }
//   config/agenda               { list[] }  ← سير اللقاء الافتراضي، ولكل لقاء أن يحمل سيره الخاص في agenda
//   meetings/{id}/rsvps/{uid}   { going, country, at }  ← العدد عبر استعلام تجميعي count()
//                               والبلدان المشاركة: البلدان المختلفة لمن going=true (getAttendeeCountries)
//   words/{id}                  { w, m, ex, country, by, uid, at }
//   users/{uid}                 { name, country, role }
// المحتوى الثابت (الخريطة) يبقى ملفًا في data/map ولا يحتاج قاعدة بيانات.
import { data as local } from './local.js';
const todo = name => async () => { throw new Error(`data.${name}: لم يُنفَّذ بعد في مزوّد Firebase`); };

export const data = {
  shared: true,
  getMap: local.getMap,
  getHelp: local.getHelp,
  getCountryIndex: todo('getCountryIndex'),
  getCountry: todo('getCountry'),
  getMeetings: todo('getMeetings'),
  getNextMeeting: todo('getNextMeeting'),
  saveMeeting: todo('saveMeeting'),         // للمشرف فقط: setDoc(meetings/{id})
  deleteMeeting: todo('deleteMeeting'),     // للمشرف فقط: deleteDoc(meetings/{id})
  saveAgenda: todo('saveAgenda'),           // للمشرف فقط: setDoc(config/agenda, { list })
  getRsvp: todo('getRsvp'),
  setRsvp: todo('setRsvp'),
  getAttendeeCount: todo('getAttendeeCount'),
  getAttendeeCountries: todo('getAttendeeCountries'), // getDocs(where('going','==',true)) ثم البلدان بلا تكرار
  getWords: todo('getWords'),
  addWord: todo('addWord'),
  removeWord: todo('removeWord'),
};
