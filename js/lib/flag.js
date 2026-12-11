// أعلام البلدان: صور SVG حقيقية من مكتبة flag-icons (رخصة MIT) في assets/flags بنسبة ٤:٣.
const NS = 'http://www.w3.org/2000/svg';
const CODE = /^[a-z]{2}$/;

/** رابط صورة العلم، أو سلسلة فارغة إن لم يكن الرمز صالحًا. */
export function flagUrl(code) {
  const c = String(code || '').toLowerCase();
  return CODE.test(c) ? `assets/flags/${c}.svg` : '';
}

/** عنصر عَلَم صغير يُدرج في الصفحة. */
export function flagEl(code, cls = '') {
  const img = document.createElement('img');
  img.className = ('flag ' + cls).trim();
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  const src = flagUrl(code);
  if (src) img.src = src;
  return img;
}
export const flagHtml = (code, cls) => flagUrl(code) ? flagEl(code, cls).outerHTML : '';

/**
 * نقش يملأ شكل البلد على الخريطة بعلمه. يُغطّي العلم مربع البلد كاملًا
 * مع الحفاظ على نسبته، فلا يتمدد.
 * @param {string} id معرّف النقش  @param {string} code رمز البلد  @param {DOMRect} b مربع البلد
 */
export function flagPattern(id, code, b) {
  const p = document.createElementNS(NS, 'pattern');
  p.id = id;
  p.setAttribute('patternUnits', 'userSpaceOnUse');
  for (const [k, v] of Object.entries({ x: b.x, y: b.y, width: b.width, height: b.height })) p.setAttribute(k, v);
  const img = document.createElementNS(NS, 'image');
  img.setAttribute('href', flagUrl(code));
  // محتوى النقش يبدأ من زاوية المربع نفسه، فالصورة عند ٠،٠
  img.setAttribute('width', b.width); img.setAttribute('height', b.height);
  img.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  p.append(img);
  return p;
}
