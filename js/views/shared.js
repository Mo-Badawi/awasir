// أجزاء مشتركة بين الشاشات.
import { esc } from '../lib/dom.js';
import { pick, lang } from '../lib/i18n.js';

/** خيارات قائمة البلدان بلغة المستخدم ومرتبة أبجديًا. */
export function countryOptions(map, selected = '') {
  return [...map.countries]
    .map(c => ({ id: c.id, n: pick(c.n) }))
    .sort((a, b) => a.n.localeCompare(b.n, lang()))
    .map(c => `<option value="${esc(c.id)}"${c.id === selected ? ' selected' : ''}>${esc(c.n)}</option>`).join('');
}

/** هل الصورة صورة مضمّنة آمنة؟ لا نقبل غير ذلك. */
export const safePhoto = p => typeof p === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p);

/** صورة المستخدم أو أول حرف من اسمه. */
export function avatarHtml(u, cls = 'avatar') {
  return `<span class="${cls}">${safePhoto(u?.photo) ? `<img src="${esc(u.photo)}" alt="">` : esc(u?.name ? u.name.trim()[0] : '?')}</span>`;
}
