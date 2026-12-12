// يبني ملف الخريطة data/map/world.json من بيانات Natural Earth بدقة 1:10m (world-atlas).
// التشغيل: cd tools && npm install && npm run build:map
//
// المخرجات لكل بلد: id (رمز ISO من حرفين)، n (الاسم بثلاث لغات)، a (المساحة)، r (القارة)،
// d (مسار SVG)، l (نقطة الاسم داخل أكبر جزء من البلد)، f (مربع ذلك الجزء)، s (١ إذا كان البلد أصغر من أن يُرى فيُرسم له نقطة).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature, merge, mesh, neighbors } from 'topojson-client';
import { topology } from 'topojson-server';
import pc from 'polygon-clipping';
import { RIVERS } from './rivers.mjs';
import { presimplify, simplify, quantile } from 'topojson-simplify';
import * as d3geo from 'd3-geo';
const { geoNaturalEarth1, geoPath, geoGraticule10 } = d3geo;
import polylabel from 'polylabel';
import countries from 'i18n-iso-countries';

const require = createRequire(import.meta.url);
for (const l of ['ar', 'en', 'tr']) countries.registerLocale(require(`i18n-iso-countries/langs/${l}.json`));
const wc = require('world-countries');
const facts = Object.fromEntries(wc.map(c => [c.cca2, { a: c.area, r: c.region }]));
facts.PS = { a: 27009, r: 'Asia' };                      // فلسطين التاريخية
facts.MA = { a: 446550 + 266000, r: 'Africa' };          // المغرب مع صحرائه
facts.XK = facts.XK || { a: 10908, r: 'Europe' };
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/countries-10m.json')));

// دمج مناطق في بلد واحد (المفتاح: الرمز الناتج، القيمة: أرقام Natural Earth أو أسماؤه)
const MERGES = {
  PS: ['275', '376'],                                       // فلسطين التاريخية
  MA: ['504', '732'],                                       // المغرب وصحراؤه
  SO: ['706', 'Somaliland'],
  CY: ['196', 'N. Cyprus', 'Cyprus U.N. Buffer Zone', 'Dhekelia', 'Akrotiri'],
  KZ: ['398', 'Baikonur'],
  CU: ['192', 'USNB Guantanamo Bay'],
};
// يابسة تُرسم بلا اسم ولا ضغط
const INERT = new Set(['Siachen Glacier']);
// تُحذف: القارة القطبية الجنوبية وصخور وجزر غير مأهولة
const DROP = new Set(['010', 'Indian Ocean Ter.', 'Coral Sea Is.', 'Spratly Is.', 'Clipperton I.', 'Bajo Nuevo Bank',
  'Serranilla Bank', 'Scarborough Reef', '260', '239', '074', '334']);
const NAME_OVERRIDES = {
  PS: { ar: 'فلسطين', en: 'Palestine', tr: 'Filistin' },
  XK: { ar: 'كوسوفو', en: 'Kosovo', tr: 'Kosova' },
  MA: { ar: 'المغرب', en: 'Morocco', tr: 'Fas' },
  XR: { ar: 'إقليم كردستان', en: 'Kurdistan Region', tr: 'Kürdistan Bölgesi' },
};
const names = (code, fallback) => NAME_OVERRIDES[code] || Object.fromEntries(['ar', 'en', 'tr'].map(l => [l, countries.getName(code, l) || fallback]));

// الجولان سوري: نقصّه من فلسطين ونضمّه إلى سوريا. حدّه الغربي من طبقة المناطق المتنازع عليها في Natural Earth
// (tools/golan.json)، ونمدّ القاطع شرقًا داخل سوريا حتى لا تبقى شظايا على خط وقف إطلاق النار.
const GOLAN = JSON.parse(readFileSync(new URL('./golan.json', import.meta.url))).coordinates;
const GOLAN_EAST = [[[35.84, 32.6], [36.3, 32.6], [36.3, 33.45], [35.84, 33.45], [35.84, 32.6]]];

const W = 2000;
const SIMPLIFY_Q = 0.05;  // نسبة النقاط المُبقاة: كلما كبرت زادت التفاصيل وكبر الملف
const MIN_RING = 0.6;     // أصغر جزيرة تُرسم (مساحة بوحدات الخريطة المربعة)
const DOT = 9;            // بلد أكبر بُعديه أقل من هذا يُرسم له نقطة

// ١) نجمع شكل كل بلد بالطول والعرض من البيانات الكاملة
const full = topo.objects.countries.geometries;
const keyOf = g => g.id || g.properties.name;
const groups = new Map();   // الرمز ← أجزاء Natural Earth
const inertParts = [];
const used = new Set();
for (const [code, keys] of Object.entries(MERGES)) {
  groups.set(code, full.filter(g => keys.includes(keyOf(g))));
  keys.forEach(k => used.add(k));
}
for (const g of full) {
  const k = keyOf(g);
  if (used.has(k) || DROP.has(k)) continue;
  if (INERT.has(k)) { inertParts.push(g); continue; }
  const code = g.id ? countries.numericToAlpha2(g.id) : (k === 'Kosovo' ? 'XK' : null);
  if (!code) { console.warn('skip', k); continue; }
  groups.set(code, [...(groups.get(code) || []), g]);   // جزر تحمل رمز دولتها الأم
}
const geo = new Map([...groups].map(([code, parts]) => [code, merge(topo, parts)]));
const polys = g => g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
// polygon-clipping يدير الحلقة الخارجية عكس عقارب الساعة، وd3 يريدها مع عقارب الساعة على الكرة
// ونحذف الشظايا الصغيرة جدًا (أقل من كيلومتر مربع) التي يتركها القص
const d3wind = mp => mp.map(p => p.map(r => r.slice().reverse()))
  .filter(p => d3geo.geoArea({ type: 'Polygon', coordinates: p }) * 6371 ** 2 > 1);
// ٢) الجولان: من فلسطين إلى سوريا
{
  const cut = pc.union(GOLAN, GOLAN_EAST);
  const piece = pc.intersection(polys(geo.get('PS')), cut);
  geo.set('PS', { type: 'MultiPolygon', coordinates: d3wind(pc.difference(polys(geo.get('PS')), cut)) });
  geo.set('SY', { type: 'MultiPolygon', coordinates: d3wind(pc.union(polys(geo.get('SY')), piece)) });
  const km2 = g => Math.round(d3geo.geoArea(g) * 6371 ** 2);
  console.log('Golan km²≈', km2({ type: 'MultiPolygon', coordinates: d3wind(piece) }), 'PS km²≈', km2(geo.get('PS')));
}
// ٣) الأقاليم: مناطق داخل بلد تُرسم فوقه ولها بطاقتها، والبلد الأم يبقى كاملًا (p: رمزه).
// رمز الإقليم من حرفين من الرموز التي يتركها معيار ISO للاستخدام الخاص (X…)، لأن ملف العضو يحفظ البلد بحرفين.
// إقليم كردستان العراق: محافظات دهوك وأربيل والسليمانية (ومعها حلبجة) من طبقة المحافظات في Natural Earth (tools/kurdistan.json).
const REGIONS = { XR: { parent: 'IQ', file: './kurdistan.json' } };
for (const [code, { parent, file }] of Object.entries(REGIONS)) {
  const src = JSON.parse(readFileSync(new URL(file, import.meta.url)));
  const whole = pc.union(...src.features.map(f => polys(f.geometry)));
  const g = { type: 'MultiPolygon', coordinates: d3wind(pc.intersection(polys(geo.get(parent)), whole)) };
  geo.set(code, g);
  facts[code] = { a: Math.round(d3geo.geoArea(g) * 6371 ** 2), r: facts[parent].r };
  console.log(code, 'km²≈', facts[code].a);
}
const parentOf = id => REGIONS[id]?.parent;

// ٤) طوبولوجيا جديدة تتشارك فيها البلدان حدودها، ثم تبسيطها
const fc = {
  type: 'FeatureCollection',
  features: [...[...geo].map(([id, geometry]) => ({ type: 'Feature', id, geometry })),
    ...inertParts.map(g => ({ type: 'Feature', id: '_inert', geometry: feature(topo, g).geometry }))],
};
const topo2 = topology({ c: fc }, 1e6);
const pre = presimplify(topo2);
const simple = simplify(pre, quantile(pre, SIMPLIFY_Q));
const geoms = simple.objects.c.geometries;

// على طريقة الإدريسي: الجنوب في الأعلى والشرق على اليسار، ومركز العالم عند مكة المكرمة (خط طول ٤٠° شرقًا).
// القلب الأفقي والعمودي معًا يساوي تدوير الخريطة نصف دورة، فتبقى الأشكال صحيحة غير معكوسة.
export const CENTER_LON = 40;
const projection = geoNaturalEarth1().rotate([-CENTER_LON, 0]).reflectX(true).reflectY(true)
  .precision(1.2).fitWidth(W, { type: 'Sphere' });
const path = geoPath(projection).digits(1);

// نُسقط الشكل ثم نحذف الجزر الصغيرة جدًا، مع الإبقاء دائمًا على أكبر جزء
function shape(geo) {
  const polys = geo.geometry.type === 'Polygon' ? [geo.geometry.coordinates] : geo.geometry.coordinates;
  // جزء انقلب اتجاهه بعد التبسيط يغطي الكرة كلها: نتجاهله
  const parts = polys.filter(p => d3geo.geoArea({ type: 'Polygon', coordinates: p }) < 2 * Math.PI)
    .map(p => ({ p, area: path.area({ type: 'Polygon', coordinates: p }) })).sort((a, b) => b.area - a.area);
  const kept = parts.filter((x, i) => i === 0 || x.area >= MIN_RING);
  const g = { type: 'MultiPolygon', coordinates: kept.map(x => x.p) };
  const d = path(g);
  // نقطة الاسم: أبعد نقطة داخل أكبر جزء عن حدوده (بعد القص عند حافة الخريطة)
  const main = largestRing(g);
  const l = polylabel([main], 0.5).map(v => +v.toFixed(1));
  // مربع الجزء الأكبر: إليه تطير الخريطة وعليه يُفرد العلم (فلا تبعدنا ألاسكا أو جزر بعيدة عن البلد الأم)
  const xs = main.map(p => p[0]), ys = main.map(p => p[1]);
  const f = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].map(v => +v.toFixed(1));
  const [[x0, y0], [x1, y1]] = path.bounds(g);
  return { d, l, f, small: Math.max(x1 - x0, y1 - y0) < DOT };
}
// أكبر حلقة في الشكل بعد إسقاطه وقصه، بإحداثيات الخريطة
function largestRing(geom) {
  const rings = [];
  let ring;
  const sink = projection.stream({
    point(x, y) { ring.push([x, y]); }, lineStart() { ring = []; }, lineEnd() { if (ring.length > 2) rings.push(ring); },
    polygonStart() {}, polygonEnd() {}, sphere() {},
  });
  const { geoStream } = d3geo;
  geoStream(geom, sink);
  const area = r => Math.abs(r.reduce((s, [x, y], i) => { const [x2, y2] = r[(i + 1) % r.length]; return s + x * y2 - x2 * y; }, 0) / 2);
  return rings.sort((a, b) => area(b) - area(a))[0];
}

const out = [];
const inert = [];
geoms.forEach((g, i) => {
  if (g.id === '_inert') { inert.push(path(feature(simple, g))); return; }
  const { d, l, f: fb, small } = shape(feature(simple, g));
  if (!d) return;
  const f = facts[g.id] || {};
  out.push({ id: g.id, n: names(g.id), a: f.a, r: f.r, d, l, f: fb, ...(small ? { s: 1 } : {}), ...(parentOf(g.id) ? { p: parentOf(g.id) } : {}), i });
});
// الأقاليم في آخر القائمة لتُرسم فوق بلدانها
out.sort((a, b) => (!!a.p - !!b.p) || a.id.localeCompare(b.id));

// حدود كل جارين على حدة، لتختفي حين يلتقي البلدان في لقاء (انظر js/lib/union.js)
const idx = new Map(out.map((c, k) => [c.i, k]));
const nb = neighbors(geoms);
const borders = [];
for (const [gi, list] of nb.entries()) {
  for (const gj of list) {
    if (gj <= gi || !idx.has(gi) || !idx.has(gj)) continue;
    const d = path(mesh(simple, simple.objects.c, (x, y) => (x === geoms[gi] && y === geoms[gj]) || (x === geoms[gj] && y === geoms[gi])));
    if (!d) continue;
    const [a, b] = [out[idx.get(gi)].id, out[idx.get(gj)].id].sort();
    if (parentOf(a) || parentOf(b)) continue; // حدود الإقليم داخلية: لا تزول ولا تُحسب
    borders.push([a, b, d]);
  }
}
out.forEach(c => delete c.i);

// المسطحات المائية: البحيرات (تُرسم بلون الماء) والأنهار المنتقاة وأسماء البحار والمحيطات.
// z لكل اسم: مستوى التكبير الذي يظهر عنده، بمقياس مستويات خرائط الويب (انظر js/views/map.js).
const ws = JSON.parse(readFileSync(new URL('./water-src.json', import.meta.url)));
const wtopo = topology({
  lakes: { type: 'FeatureCollection', features: ws.lakes.map((l, i) => ({ type: 'Feature', id: i, geometry: l.g })) },
  rivers: { type: 'FeatureCollection', features: ws.rivers.map(r => ({ type: 'Feature', id: r.id, geometry: r.g })) },
}, 1e6);
const wpre = presimplify(wtopo);
const wsim = simplify(wpre, quantile(wpre, 0.12));
const rnd = v => +v.toFixed(1);
const water = { lakes: [], rivers: [], labels: [] };
wsim.objects.lakes.geometries.forEach((g, i) => {
  const f = feature(wsim, g);
  const d = path(f);
  if (!d || path.area(f) < 0.15) return;
  water.lakes.push(d);
  const l = ws.lakes[i];
  if (l.n) {
    const main = largestRing(f.geometry);
    if (main) water.labels.push({ n: l.n, k: 'lake', z: Math.max(l.z, 3.6), p: polylabel([main], 0.3).map(rnd) });
  }
});
const PT_FIX = { 'Arctic Ocean': [60, 84], 'Southern Ocean': [40, -64] };
for (const m of ws.marine) {
  const pt = projection(PT_FIX[m.n.en] || m.p);
  if (pt) water.labels.push({ n: m.n, k: m.k === 'ocean' ? 'ocean' : 'sea', z: m.z, p: pt.map(rnd) });
}
for (const g of wsim.objects.rivers.geometries) {
  const f = feature(wsim, g);
  const d = path(f);
  if (!d) continue;
  const r = RIVERS.find(x => x.id === g.id);
  // الاسم في منتصف أطول جزء من النهر بعد الإسقاط
  const segs = [];
  let seg;
  d3geo.geoStream(f.geometry, projection.stream({
    point(x, y) { seg.push([x, y]); }, lineStart() { seg = []; }, lineEnd() { segs.push(seg); },
    polygonStart() {}, polygonEnd() {}, sphere() {},
  }));
  const len = s => s.reduce((t, p, i) => t + (i ? Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0);
  const main = segs.sort((x, y) => len(y) - len(x))[0];
  let acc = 0, half = len(main) / 2, at = main[0];
  for (let i = 1; i < main.length; i++) { acc += Math.hypot(main[i][0] - main[i - 1][0], main[i][1] - main[i - 1][1]); if (acc >= half) { at = main[i]; break; } }
  water.rivers.push(d);
  water.labels.push({ n: r.n, k: 'river', z: r.z, p: (r.at ? projection(r.at) : at).map(rnd) });
}
water.labels.sort((a, b) => a.z - b.z);

// العرض الابتدائي: العالم العربي وما حوله
const [ax, ay] = projection([-20, 44]);
const [bx, by] = projection([64, -4]);
const [x0, x1, y0, y1] = [Math.min(ax, bx), Math.max(ax, bx), Math.min(ay, by), Math.max(ay, by)];
const [[bx0, by0], [bx1, by1]] = path.bounds({ type: 'Sphere' });

const data = {
  source: 'Natural Earth 1:10m via world-atlas; Natural Earth I projection, south-up (al-Idrisi), centred on 40°E',
  south: 1,
  box: [+bx0.toFixed(1), +by0.toFixed(1), +(bx1 - bx0).toFixed(1), +(by1 - by0).toFixed(1)],
  start: [+x0.toFixed(1), +y0.toFixed(1), +(x1 - x0).toFixed(1), +(y1 - y0).toFixed(1)],
  sphere: path({ type: 'Sphere' }),
  grid: path(geoGraticule10()),
  inert,
  countries: out,
  borders,
  water,
};
mkdirSync(new URL('../data/map/', import.meta.url), { recursive: true });
const file = new URL('../data/map/world.json', import.meta.url);
writeFileSync(file, JSON.stringify(data));
const missing = wc.filter(c => c.unMember && !out.some(o => o.id === c.cca2)).map(c => c.cca2);
console.log('water labels:', water.labels.length, 'lakes:', water.lakes.length, 'rivers:', water.rivers.length);
console.log('borders:', borders.length, 'countries:', out.length, 'dots:', out.filter(c => c.s).map(c => c.id).join(' '), 'missing UN:', missing.join(' ') || 'none',
  'bytes:', JSON.stringify(data).length);
