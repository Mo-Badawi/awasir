// يبني ملف الخريطة data/map/world.json من بيانات Natural Earth بدقة 1:10m (world-atlas).
// التشغيل: cd tools && npm install && npm run build:map
//
// المخرجات لكل بلد: id (رمز ISO من حرفين)، n (الاسم بثلاث لغات)، a (المساحة)، r (القارة)،
// d (مسار SVG)، l (نقطة الاسم داخل أكبر جزء من البلد)، s (١ إذا كان البلد أصغر من أن يُرى فيُرسم له نقطة).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature, merge } from 'topojson-client';
import { presimplify, simplify, quantile } from 'topojson-simplify';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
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
};
const names = (code, fallback) => NAME_OVERRIDES[code] || Object.fromEntries(['ar', 'en', 'tr'].map(l => [l, countries.getName(code, l) || fallback]));

const W = 2000;
const SIMPLIFY_Q = 0.05;  // نسبة النقاط المُبقاة: كلما كبرت زادت التفاصيل وكبر الملف
const MIN_RING = 0.6;     // أصغر جزيرة تُرسم (مساحة بوحدات الخريطة المربعة)
const DOT = 9;            // بلد أكبر بُعديه أقل من هذا يُرسم له نقطة

const pre = presimplify(topo);
const simple = simplify(pre, quantile(pre, SIMPLIFY_Q));
const geoms = simple.objects.countries.geometries;
const keyOf = g => g.id || g.properties.name;

const projection = geoNaturalEarth1().precision(1.2).fitWidth(W, { type: 'Sphere' });
const path = geoPath(projection).digits(1);

// نُسقط الشكل ثم نحذف الجزر الصغيرة جدًا، مع الإبقاء دائمًا على أكبر جزء
function shape(geo) {
  const polys = geo.geometry.type === 'Polygon' ? [geo.geometry.coordinates] : geo.geometry.coordinates;
  const parts = polys.map(p => ({ p, area: path.area({ type: 'Polygon', coordinates: p }) })).sort((a, b) => b.area - a.area);
  const kept = parts.filter((x, i) => i === 0 || x.area >= MIN_RING);
  const g = { type: 'MultiPolygon', coordinates: kept.map(x => x.p) };
  const d = path(g);
  // نقطة الاسم: أبعد نقطة داخل أكبر جزء عن حدوده
  const big = projectRings(parts[0].p);
  const l = polylabel(big, 0.5).map(v => +v.toFixed(1));
  const [[x0, y0], [x1, y1]] = path.bounds(g);
  return { d, l, small: Math.max(x1 - x0, y1 - y0) < DOT };
}
function projectRings(poly) {
  return poly.map(ring => ring.map(pt => projection(pt)).filter(Boolean));
}

const out = [];
const used = new Set();
function add(code, geo, extra = {}) {
  const { d, l, small } = shape(geo);
  if (!d) return;
  const f = facts[code] || {};
  out.push({ id: code, n: names(code), a: f.a, r: f.r, d, l, ...(small ? { s: 1 } : {}), ...extra });
}
for (const [code, keys] of Object.entries(MERGES)) {
  const parts = geoms.filter(g => keys.includes(keyOf(g)));
  parts.forEach(g => used.add(keyOf(g)));
  add(code, { type: 'Feature', geometry: merge(simple, parts) });
}
const inert = [];
const byCode = new Map();
for (const g of geoms) {
  const k = keyOf(g);
  if (used.has(k) || DROP.has(k)) continue;
  if (INERT.has(k)) { inert.push(path(feature(simple, g))); continue; }
  const code = g.id ? countries.numericToAlpha2(g.id) : (k === 'Kosovo' ? 'XK' : null);
  if (!code) { console.warn('skip', k); continue; }
  // جزر تحمل رمز دولتها الأم: نجمعها في شكل واحد
  const list = byCode.get(code) || [];
  list.push(g);
  byCode.set(code, list);
}
for (const [code, list] of byCode) add(code, { type: 'Feature', geometry: merge(simple, list) });
out.sort((a, b) => a.id.localeCompare(b.id));

// العرض الابتدائي: العالم العربي وما حوله
const [x0, y0] = projection([-20, 44]);
const [x1, y1] = projection([64, -4]);
const [[bx0, by0], [bx1, by1]] = path.bounds({ type: 'Sphere' });

const data = {
  source: 'Natural Earth 1:10m via world-atlas; Natural Earth I projection',
  box: [+bx0.toFixed(1), +by0.toFixed(1), +(bx1 - bx0).toFixed(1), +(by1 - by0).toFixed(1)],
  start: [+x0.toFixed(1), +y0.toFixed(1), +(x1 - x0).toFixed(1), +(y1 - y0).toFixed(1)],
  sphere: path({ type: 'Sphere' }),
  grid: path(geoGraticule10()),
  inert,
  countries: out,
};
mkdirSync(new URL('../data/map/', import.meta.url), { recursive: true });
const file = new URL('../data/map/world.json', import.meta.url);
writeFileSync(file, JSON.stringify(data));
const missing = wc.filter(c => c.unMember && !out.some(o => o.id === c.cca2)).map(c => c.cca2);
console.log('countries:', out.length, 'dots:', out.filter(c => c.s).map(c => c.id).join(' '), 'missing UN:', missing.join(' ') || 'none',
  'bytes:', JSON.stringify(data).length);
