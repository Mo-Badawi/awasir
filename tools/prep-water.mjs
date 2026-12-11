// يجهّز tools/water-src.json من ملفات Natural Earth الخام (المسطحات المائية والأنهار والبحيرات)،
// فيبقى منها ما تحتاجه الخريطة فقط. يُشغَّل مرة عند تحديث المصدر:
//   node prep-water.mjs <مجلد ملفات geojson>
// الملفات: ne_10m_geography_marine_polys، ne_10m_rivers_lake_centerlines، ne_50m_lakes
// من github.com/nvkelso/natural-earth-vector (ملك عام).
import { readFileSync, writeFileSync } from 'node:fs';
import { RIVERS } from './rivers.mjs';
import polylabel from 'polylabel';
import { geoArea } from 'd3-geo';

const dir = process.argv[2];
if (!dir) { console.error('usage: node prep-water.mjs <dir>'); process.exit(1); }
const load = f => JSON.parse(readFileSync(`${dir}/${f}.geojson`, 'utf8'));
const r4 = v => Math.round(v * 1e3) / 1e3;
const round = c => (typeof c[0] === 'number' ? [r4(c[0]), r4(c[1])] : c.map(round));
const names = p => ({ ar: p.name_ar || p.name, en: p.name_en || p.name, tr: p.name_tr || p.name });
// الخليج: «الخليج العربي» بالعربية كما في المصدر، و«الخليج» بالإنجليزية
const MARINE_FIX = { 'Persian Gulf': { en: 'The Gulf' } };

// نقطة الاسم: أبعد نقطة عن الشاطئ داخل أكبر أجزاء المسطح المائي
function labelPoint(g) {
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const main = polys.sort((a, b) => geoArea({ type: 'Polygon', coordinates: b }) - geoArea({ type: 'Polygon', coordinates: a }))[0];
  return polylabel(main, 0.05).slice(0, 2).map(r4);
}
// البحار والمحيطات والخلجان: الاسم ومستوى الظهور والشكل (لحساب نقطة الاسم)
const KINDS = new Set(['ocean', 'sea', 'gulf', 'bay', 'strait', 'channel', 'sound', 'lagoon', 'fjord', 'inlet', 'reef']);
const marine = load('ne_10m_geography_marine_polys').features
  .filter(f => KINDS.has((f.properties.featurecla || '').toLowerCase()) && f.properties.min_label <= 5 && f.properties.name)
  .map(f => ({ n: { ...names(f.properties), ...MARINE_FIX[f.properties.name] }, z: f.properties.min_label, k: f.properties.featurecla.toLowerCase(), p: labelPoint(f.geometry) }));

// البحيرات الكبيرة (تُرسم بلون الماء فوق اليابسة)
// مع بحيرات منطقتنا ولو كانت صغيرة: طبريا والبحر الميت وناصر والحبانية
const OUR_LAKES = new Set(['Sea of Galilee', 'Dead Sea', 'Lake Nasser', 'Lake Habbaniyah', 'Lake Tharthar']);
const LAKE_FIX = {
  'Lake Tharthar': { ar: 'بحيرة الثرثار', tr: 'Sersar Gölü' },
  'Dead Sea': { tr: 'Lut Gölü' },
  'Sea of Galilee': { z: 5 },
  'Lake Nasser': { z: 5 },
};
const lakeName = p => {
  const n = names(p), fix = LAKE_FIX[p.name] || {};
  if (!/göl|deniz|rezervuar|baraj|lagün/i.test(n.tr)) n.tr += ' Gölü';
  return { ...n, ...(fix.ar ? { ar: fix.ar } : {}), ...(fix.tr ? { tr: fix.tr } : {}) };
};
const seen = new Set();
const lakes = load('ne_50m_lakes').features
  .filter(f => /Lake|Reservoir/.test(f.properties.featurecla) && ((f.properties.scalerank <= 2 && f.properties.min_label <= 5) || OUR_LAKES.has(f.properties.name)))
  .map(f => {
    const p = f.properties, first = p.name && !seen.has(p.name);
    if (p.name) seen.add(p.name);
    return { n: first ? lakeName(p) : null, z: LAKE_FIX[p.name]?.z ?? p.min_label ?? 4, g: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) } };
  });

// الأنهار: القائمة المنتقاة في rivers.mjs فقط، تُجمع أجزاؤها بأسمائها المحلية المختلفة
const byName = new Map(RIVERS.flatMap(r => r.parts.map(p => [p, r.id])));
const lines = new Map();
for (const f of load('ne_10m_rivers_lake_centerlines').features) {
  const id = byName.get(f.properties.name);
  if (!id || !f.geometry) continue;
  const parts = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates;
  lines.set(id, [...(lines.get(id) || []), ...parts.map(round)]);
}
const rivers = RIVERS.filter(r => lines.has(r.id)).map(r => ({ id: r.id, g: { type: 'MultiLineString', coordinates: lines.get(r.id) } }));
const missing = RIVERS.filter(r => !lines.has(r.id)).map(r => r.id);

writeFileSync(new URL('./water-src.json', import.meta.url), JSON.stringify({ marine, lakes, rivers }));
console.log('marine', marine.length, 'lakes', lakes.length, 'rivers', rivers.length, 'missing', missing.join(' ') || 'none');
