// يبني ملف الخريطة data/map/world.json من بيانات Natural Earth (world-atlas).
// التشغيل: cd tools && npm install && npm run build:map
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature, merge } from 'topojson-client';
import { presimplify, simplify, quantile } from 'topojson-simplify';
import { geoMercator, geoPath } from 'd3-geo';
import countries from 'i18n-iso-countries';

const require = createRequire(import.meta.url);
for (const l of ['ar', 'en', 'tr']) countries.registerLocale(require(`i18n-iso-countries/langs/${l}.json`));
const facts = Object.fromEntries(require('world-countries').map(c => [c.cca2, { a: c.area, r: c.region }]));
// فلسطين التاريخية: نحو ٢٧ ألف كم²
facts.PS = { a: 27009, r: 'Asia' };
facts.XK = facts.XK || { a: 10908, r: 'Europe' };
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/countries-50m.json')));

// دمج مناطق في دولة واحدة (المفتاح: الرمز الناتج، القيمة: أرقام Natural Earth أو أسماؤه)
const MERGES = {
  PS: ['275', '376'],                 // فلسطين التاريخية
  SO: ['706', 'Somaliland'],
  CY: ['196', 'N. Cyprus'],
};
const DROP = new Set(['010', 'Siachen Glacier', 'Indian Ocean Ter.']); // القارة القطبية الجنوبية ومناطق صغيرة
const NAME_OVERRIDES = {
  PS: { ar: 'فلسطين', en: 'Palestine', tr: 'Filistin' },
  XK: { ar: 'كوسوفو', en: 'Kosovo', tr: 'Kosova' },
  EH: { ar: 'الصحراء الغربية', en: 'Western Sahara', tr: 'Batı Sahra' },
};
const names = (code, fallback) => NAME_OVERRIDES[code] || Object.fromEntries(['ar', 'en', 'tr'].map(l => [l, countries.getName(code, l) || fallback]));
const info = code => ({ ...(facts[code] || {}) });

const W = 2000;
const SIMPLIFY_Q = 0.08; // كلما صغر الرقم زادت التفاصيل وكبر الملف

const pre = presimplify(topo);
const simple = simplify(pre, quantile(pre, SIMPLIFY_Q));
const geoms = simple.objects.countries.geometries;
const keyOf = g => g.id || g.properties.name;

const projection = geoMercator().fitWidth(W, { type: 'Sphere' });
// قص المنطقة بين خطي عرض ٨٤ شمالًا و٥٦ جنوبًا
const [, top] = projection([0, 84]);
const [, bottom] = projection([0, -56]);
const path = geoPath(projection).digits(1);

const out = [];
const used = new Set();
for (const [code, keys] of Object.entries(MERGES)) {
  const parts = geoms.filter(g => keys.includes(keyOf(g)));
  parts.forEach(g => used.add(keyOf(g)));
  out.push({ id: code, n: names(code), ...info(code), d: path(merge(simple, parts)) });
}
for (const g of geoms) {
  const k = keyOf(g);
  if (used.has(k) || DROP.has(k)) continue;
  const code = g.id ? countries.numericToAlpha2(g.id) : (k === 'Kosovo' ? 'XK' : null);
  if (!code) { console.warn('skip', k); continue; }
  const d = path(feature(simple, g));
  if (!d) continue;
  out.push({ id: code, n: names(code, g.properties.name), ...info(code), d });
}
// بعض الجزر الصغيرة تحمل رمز دولتها الأم: ندمج مساراتها في عنصر واحد
const byCode = new Map();
for (const c of out) {
  const prev = byCode.get(c.id);
  if (prev) prev.d += c.d; else byCode.set(c.id, c);
}
out.length = 0;
out.push(...byCode.values());
out.sort((a, b) => a.id.localeCompare(b.id));

// العرض الابتدائي: العالم العربي وما حوله
const [x0, y0] = projection([-20, 44]);
const [x1, y1] = projection([64, -6]);

const data = {
  source: 'Natural Earth 1:50m via world-atlas',
  box: [0, +top.toFixed(1), W, +(bottom - top).toFixed(1)],
  start: [+x0.toFixed(1), +y0.toFixed(1), +(x1 - x0).toFixed(1), +(y1 - y0).toFixed(1)],
  countries: out,
};
mkdirSync(new URL('../data/map/', import.meta.url), { recursive: true });
const file = new URL('../data/map/world.json', import.meta.url);
writeFileSync(file, JSON.stringify(data));
console.log('countries:', out.length, 'bytes:', JSON.stringify(data).length);
