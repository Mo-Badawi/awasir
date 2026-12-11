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
 * نقش يملأ شكل البلد على الخريطة بعلمه كاملًا، بلا فراغات.
 * العلم يُكبَّر حتى يغطي مربع البلد كله مع الحفاظ على نسبته (ما يزيد يُقص).
 * وإذا كان البلد طوليًا (كفلسطين وتشيلي) يُدار العلم ربع دورة فيُعلَّق بالطول، كما تُعلَّق الأعلام عموديًا.
 * @param {string} id معرّف النقش  @param {string} code رمز البلد  @param {DOMRect} b مربع البلد
 */
export function flagPattern(id, code, b) {
  const p = document.createElementNS(NS, 'pattern');
  p.id = id;
  p.setAttribute('patternUnits', 'userSpaceOnUse');
  for (const [k, v] of Object.entries({ x: b.x, y: b.y, width: b.width, height: b.height })) p.setAttribute(k, v);

  const tall = b.height > b.width * 1.25;
  // مقاسا العلم كما يظهر على الخريطة (٤:٣ أفقيًا، أو ٣:٤ إذا أُدير)
  const ratio = tall ? 3 / 4 : 4 / 3;
  let w = b.width, h = w / ratio;
  if (h < b.height) { h = b.height; w = h * ratio; }
  const cx = b.width / 2, cy = b.height / 2; // محتوى النقش يبدأ من زاوية المربع، فالمركز بالنسبة إليها
  // الصورة نفسها أفقية دائمًا: إذا أُديرت تبادل العرض والارتفاع
  const iw = tall ? h : w, ih = tall ? w : h;

  const img = document.createElementNS(NS, 'image');
  img.setAttribute('href', flagUrl(code));
  img.setAttribute('x', cx - iw / 2); img.setAttribute('y', cy - ih / 2);
  img.setAttribute('width', iw); img.setAttribute('height', ih);
  img.setAttribute('preserveAspectRatio', 'none');
  // ربع دورة مع عقارب الساعة: سارية العلم (يساره) تصير في الأعلى
  if (tall) img.setAttribute('transform', `rotate(90 ${cx} ${cy})`);
  p.append(img);
  return p;
}
