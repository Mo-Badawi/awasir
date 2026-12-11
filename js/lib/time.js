// تنسيق المواعيد بتوقيت جهاز المستخدم تلقائيًا.
const L = 'ar-u-nu-arab';
export const userTz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export function fmtDate(iso, opts = {}) {
  return new Intl.DateTimeFormat(L, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', ...opts }).format(new Date(iso));
}
export function fmtTime(iso, tz) {
  return new Intl.DateTimeFormat(L, { hour: 'numeric', minute: '2-digit', timeZone: tz }).format(new Date(iso));
}
export function tzName(iso) {
  const parts = new Intl.DateTimeFormat('ar', { timeZoneName: 'long' }).formatToParts(new Date(iso));
  return parts.find(p => p.type === 'timeZoneName')?.value || userTz();
}
export function until(iso) {
  let ms = Math.max(0, new Date(iso) - Date.now());
  const d = Math.floor(ms / 864e5); ms -= d * 864e5;
  const h = Math.floor(ms / 36e5); ms -= h * 36e5;
  const m = Math.floor(ms / 6e4); ms -= m * 6e4;
  return { d, h, m, s: Math.floor(ms / 1000), done: new Date(iso) <= Date.now() };
}
/** رقم الأسبوع في السنة، لاختيار «كلمة الأسبوع». */
export function weekNo(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 1);
  return Math.floor((date - start) / 6048e5);
}
