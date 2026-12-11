// اتجاه الخريطة: تُبنى الخريطة على طريقة الإدريسي (الجنوب في الأعلى)، والاتجاه المعتاد
// (الشمال في الأعلى) هو نصف دورة حول مركز الخريطة، فنقلب الإحداثيات على الجهاز دون ملف ثانٍ.
const memo = new WeakMap();

/** الخريطة بالاتجاه المطلوب: south=true للإدريسي كما بُنيت، وfalse للاتجاه المعتاد. */
export function oriented(map, south) {
  if (!!map.south === !!south) return map;
  if (memo.has(map)) return memo.get(map);
  const [bx, by, bw, bh] = map.box;
  const sx = 2 * bx + bw, sy = 2 * by + bh; // x′ = sx − x ، y′ = sy − y
  const r = n => Math.round(n * 10) / 10;
  const pt = ([x, y]) => [r(sx - x), r(sy - y)];
  const rect = ([x, y, w, h]) => [r(sx - x - w), r(sy - y - h), w, h];
  const d = s => s && s.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (_, x, y) => `${r(sx - x)},${r(sy - y)}`);
  const out = {
    ...map,
    south: map.south ? 0 : 1,
    start: rect(map.start),
    sphere: d(map.sphere),
    grid: d(map.grid),
    inert: (map.inert || []).map(d),
    countries: map.countries.map(c => ({ ...c, d: d(c.d), l: c.l && pt(c.l), f: c.f && rect(c.f) })),
    borders: (map.borders || []).map(([a, b, p]) => [a, b, d(p)]),
    water: map.water && {
      lakes: map.water.lakes.map(d),
      rivers: map.water.rivers.map(d),
      labels: map.water.labels.map(w => ({ ...w, p: pt(w.p) })),
    },
  };
  memo.set(map, out);
  return out;
}

/** يقلب مربع العرض الحالي ليبقى المكان نفسه في الوسط بعد تبديل الاتجاه. */
export function flipView(map, v) {
  const [bx, by, bw, bh] = map.box;
  return { x: 2 * bx + bw - v.x - v.w, y: 2 * by + bh - v.y - v.h, w: v.w, h: v.h };
}
