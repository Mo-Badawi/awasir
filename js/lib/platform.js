// منصات اللقاء: زووم وجوجل ميت وجيتسي وغيرها.
// جيتسي وحده يولّد رابطًا حقيقيًا دون حساب أو خادم: الغرفة تُنشأ عند أول دخول.
// زووم وميت يحتاجان حساب المشرف، فنفتح له صفحة إنشاء اللقاء ويلصق الرابط، ونتحقق من شكله.

export const PLATFORMS = [
  { id: 'zoom', name: 'Zoom', create: 'https://zoom.us/meeting/schedule', re: /^https:\/\/([\w-]+\.)?zoom\.us\/(j|my|w|s)\/[\w.?=&%-]+/i },
  { id: 'meet', name: 'Google Meet', create: 'https://meet.google.com/new', re: /^https:\/\/meet\.google\.com\/[a-z]{3,4}-[a-z]{4}-[a-z]{3}\b/i },
  { id: 'jitsi', name: 'Jitsi Meet', re: /^https:\/\/meet\.jit\.si\/[\w-]{6,}/i },
  { id: 'other', name: '', re: /^https:\/\/[^\s"'<>]+$/i },
];
export const platformOf = id => PLATFORMS.find(p => p.id === id) || PLATFORMS[3];

/** يعرف المنصة من الرابط الملصوق. */
export function detectPlatform(link) {
  return (PLATFORMS.find(p => p.id !== 'other' && p.re.test(link || '')) || PLATFORMS[3]).id;
}

/** هل الرابط صالح لهذه المنصة؟ («أخرى» تقبل أي رابط https). */
export function validFor(id, link) {
  return platformOf(id).re.test(link || '') && /^https:\/\/[^\s"'<>]+$/i.test(link || '');
}

/** رابط جيتسي جديد باسم يصعب تخمينه، مثل https://meet.jit.si/Awasir-2027-01-k3f9q2xa7m */
export function jitsiLink(ym = '') {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  const id = [...bytes].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
  return `https://meet.jit.si/Awasir-${ym ? ym + '-' : ''}${id}`;
}

/** اسم المنصة للعرض: من الحقل platform، وإلا من الرابط. */
export function platformName(m) {
  const p = platformOf(m.platform || detectPlatform(m.link));
  return p.name;
}
