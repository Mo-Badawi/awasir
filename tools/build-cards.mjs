// يولّد بطاقات البلدان من tools/cards/<رمز>.mjs إلى data/countries/<رمز>.json و<رمز>.en.json و<رمز>.tr.json
// في ملف المصدر يُكتب كل نص مترجم بالدالة L(عربي، إنجليزي، تركي)، وما بقي (الكلمة باللهجة ومثالها
// ونطقها بالحروف اللاتينية) يُكتب مرة واحدة ويتكرر في اللغات الثلاث.
// التشغيل: node build-cards.mjs [رمز...] ثم node build-index.mjs
import { readdirSync, writeFileSync } from 'node:fs';

const dir = new URL('./cards/', import.meta.url);
const only = process.argv.slice(2).map(s => s.toLowerCase());
const files = readdirSync(dir).filter(f => f.endsWith('.mjs') && !f.startsWith('_') && (!only.length || only.includes(f.slice(0, 2))));

const LANGS = ['ar', 'en', 'tr'];
const isL = v => v && typeof v === 'object' && v.__l;
const pickAll = (v, i) => {
  if (isL(v)) return v.__l[i] ?? v.__l[0];
  if (Array.isArray(v)) return v.map(x => pickAll(x, i));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([, x]) => x != null).map(([k, x]) => [k, pickAll(x, i)]));
  return v;
};
// في العربية لا حاجة إلى النطق اللاتيني
const dropLat = v => Array.isArray(v) ? v.map(dropLat)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !/^(lat|sayLat|replyLat)$/.test(k)).map(([k, x]) => [k, dropLat(x)])) : v;

let n = 0;
for (const f of files) {
  const { default: card } = await import(new URL(f, dir));
  const code = f.slice(0, 2);
  LANGS.forEach((l, i) => {
    let out = pickAll(card, i);
    if (l === 'ar') out = dropLat(out);
    const name = l === 'ar' ? `${code}.json` : `${code}.${l}.json`;
    writeFileSync(new URL(`../data/countries/${name}`, import.meta.url), JSON.stringify(out, null, 1) + '\n');
  });
  n++;
}
console.log('cards', n);
