// يرسم العَلَم من وصف بسيط (مستطيلات ومضلعات داخل مربع وحدة 0..1).
const COLOR = /^#[0-9a-f]{3,8}$/i;
const NUMS = /^[\d.\s,]+$/;
const NS = 'http://www.w3.org/2000/svg';

function shapes(spec, parent) {
  for (const s of spec || []) {
    const fill = COLOR.test(s.f) ? s.f : '#888';
    let el;
    if (s.t === 'rect') {
      el = document.createElementNS(NS, 'rect');
      for (const k of ['x', 'y', 'w', 'h']) el.setAttribute(k === 'w' ? 'width' : k === 'h' ? 'height' : k, +s[k] || 0);
    } else if (s.t === 'circle') {
      // المربع يُعرض بنسبة ٣:٢، فنمدّ الدائرة عموديًا لتبدو مستديرة
      el = document.createElementNS(NS, 'ellipse');
      el.setAttribute('cx', +s.cx || 0); el.setAttribute('cy', +s.cy || 0);
      el.setAttribute('rx', +s.r || 0); el.setAttribute('ry', (+s.r || 0) * 1.5);
    } else if (s.t === 'poly' && NUMS.test(s.p)) {
      el = document.createElementNS(NS, 'polygon');
      el.setAttribute('points', s.p);
    } else continue;
    el.setAttribute('fill', fill);
    parent.append(el);
  }
}

/** عنصر عَلَم صغير يُدرج في الصفحة. */
export function flagEl(spec, cls = '') {
  const span = document.createElement('span');
  span.className = 'flag ' + cls;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 1 1');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  shapes(spec, svg);
  span.append(svg);
  return span;
}
export const flagHtml = (spec, cls) => flagEl(spec, cls).outerHTML;

/** نقش يملأ شكل البلد على الخريطة بألوان علمه. */
export function flagPattern(id, spec) {
  const p = document.createElementNS(NS, 'pattern');
  p.id = id;
  p.setAttribute('patternContentUnits', 'objectBoundingBox');
  p.setAttribute('width', 1);
  p.setAttribute('height', 1);
  shapes(spec, p);
  return p;
}
