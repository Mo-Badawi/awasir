// تنسيق المواعيد بتوقيت جهاز المستخدم تلقائيًا، وبلغته.
import { locale, lang } from './i18n.js';

export const userTz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export function fmtDate(iso, opts = {}) {
  return new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', ...opts }).format(new Date(iso));
}
export function fmtTime(iso, tz) {
  return new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit', timeZone: tz }).format(new Date(iso));
}
export function tzName(iso) {
  const parts = new Intl.DateTimeFormat(lang(), { timeZoneName: 'long' }).formatToParts(new Date(iso));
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
/** اسم الشهر من «YYYY-MM» بلغة المستخدم، مثل «يناير ٢٠٢٧». */
export function fmtMonth(ym, opts = { month: 'long' }) {
  const [y, m] = String(ym || '').split('-').map(Number);
  if (!y || !m) return '';
  return new Intl.DateTimeFormat(locale(), { ...opts, timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 15)));
}
/** يحوّل موعدًا بتوقيت الجهاز إلى قيمة حقل «datetime-local» والعكس. */
export function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
export const fromLocalInput = v => (v ? new Date(v).toISOString() : '');
