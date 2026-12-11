// أجزاء مشتركة بين الشاشات.
import { esc } from '../lib/dom.js';

/** هل الصورة صورة مضمّنة آمنة؟ لا نقبل غير ذلك. */
export const safePhoto = p => typeof p === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p);

/** صورة المستخدم أو أول حرف من اسمه. */
export function avatarHtml(u, cls = 'avatar') {
  return `<span class="${cls}">${safePhoto(u?.photo) ? `<img src="${esc(u.photo)}" alt="">` : esc(u?.name ? u.name.trim()[0] : '?')}</span>`;
}
