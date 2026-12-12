// يولّد data/countries.json: فهرس البلدان (الاسم والعاصمة واللون المميز والأرقام) بثلاث لغات.
// البلد «جاهز» إن وُجدت بطاقته data/countries/<رمز>.json، وشعاره (tagline) يُقرأ من بطاقته بلغاتها الثلاث.
// صور الأعلام في assets/flags من مكتبة flag-icons (رخصة MIT)، ويحدّثها: node build-index.mjs --flags
// التشغيل: node build-index.mjs
import { writeFileSync, copyFileSync, readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { STATS } from './stats.mjs';

// ينسخ أعلام كل بلدان الخريطة (نسبة ٤:٣) من الحزمة إلى assets/flags
function copyFlags() {
  const require = createRequire(import.meta.url);
  const dir = require.resolve('flag-icons/package.json').replace('package.json', 'flags/4x3/');
  const map = JSON.parse(readFileSync(new URL('../data/map/world.json', import.meta.url)));
  for (const { id, p } of map.countries) {
    if (p) continue; // علم الإقليم مرسوم في assets/flags نفسها (xr.svg) لأن المكتبة لا تحويه
    const f = dir + id.toLowerCase() + '.svg';
    if (existsSync(f)) copyFileSync(f, new URL(`../assets/flags/${id.toLowerCase()}.svg`, import.meta.url));
    else console.warn('no flag', id);
  }
}
const list=[
 {code:'PS',name:'فلسطين',accent:'#CE1126',motif:'tatreez'},
 {code:'JO',name:'الأردن',accent:'#CE1126'},
 {code:'SY',name:'سوريا',accent:'#007A3D'},
 {code:'LB',name:'لبنان',accent:'#00A651'},
 {code:'IQ',name:'العراق',accent:'#007A3D'},
 {code:'XR',name:'إقليم كردستان',accent:'#278E43',parent:'IQ'},
 {code:'EG',name:'مصر',accent:'#CE1126'},
 {code:'YE',name:'اليمن',accent:'#CE1126'},
 {code:'SD',name:'السودان',accent:'#007229'},
 {code:'LY',name:'ليبيا',accent:'#239E46'},
 {code:'TN',name:'تونس',accent:'#E70013'},
 {code:'DZ',name:'الجزائر',accent:'#006233'},
 {code:'MA',name:'المغرب',accent:'#C1272D'},
 {code:'MR',name:'موريتانيا',accent:'#00A95C'},
 {code:'SA',name:'السعودية',accent:'#006C35'},
 {code:'AE',name:'الإمارات',accent:'#00732F'},
 {code:'KW',name:'الكويت',accent:'#007A3D'},
 {code:'QA',name:'قطر',accent:'#8A1538'},
 {code:'BH',name:'البحرين',accent:'#CE1126'},
 {code:'OM',name:'عُمان',accent:'#DB161B'},
 {code:'SO',name:'الصومال',accent:'#4189DD'},
 {code:'DJ',name:'جيبوتي',accent:'#12AD2B'},
 {code:'KM',name:'جزر القمر',accent:'#3A75C4'},
 {code:'TR',name:'تركيا',accent:'#E30A17'},
 {code:'PK',name:'باكستان',accent:'#01411C'},
 {code:'ID',name:'إندونيسيا',accent:'#CE1126'},
 {code:'MY',name:'ماليزيا',accent:'#010066'},
 {code:'AZ',name:'أذربيجان',accent:'#00B5E2'},
 {code:'BA',name:'البوسنة والهرسك',accent:'#002395'},
];
// الأسماء والعواصم بالعربية والإنجليزية والتركية
const I18N = {
  PS: ['Palestine', 'Filistin', 'القدس', 'Jerusalem', 'Kudüs'],
  JO: ['Jordan', 'Ürdün', 'عمّان', 'Amman', 'Amman'],
  SY: ['Syria', 'Suriye', 'دمشق', 'Damascus', 'Şam'],
  LB: ['Lebanon', 'Lübnan', 'بيروت', 'Beirut', 'Beyrut'],
  IQ: ['Iraq', 'Irak', 'بغداد', 'Baghdad', 'Bağdat'],
  XR: ['Kurdistan Region', 'Kürdistan Bölgesi', 'أربيل', 'Erbil', 'Erbil'],
  EG: ['Egypt', 'Mısır', 'القاهرة', 'Cairo', 'Kahire'],
  YE: ['Yemen', 'Yemen', 'صنعاء', "Sana'a", 'Sana'],
  SD: ['Sudan', 'Sudan', 'الخرطوم', 'Khartoum', 'Hartum'],
  LY: ['Libya', 'Libya', 'طرابلس', 'Tripoli', 'Trablus'],
  TN: ['Tunisia', 'Tunus', 'تونس', 'Tunis', 'Tunus'],
  DZ: ['Algeria', 'Cezayir', 'الجزائر', 'Algiers', 'Cezayir'],
  MA: ['Morocco', 'Fas', 'الرباط', 'Rabat', 'Rabat'],
  MR: ['Mauritania', 'Moritanya', 'نواكشوط', 'Nouakchott', 'Nouakchott'],
  SA: ['Saudi Arabia', 'Suudi Arabistan', 'الرياض', 'Riyadh', 'Riyad'],
  AE: ['United Arab Emirates', 'Birleşik Arap Emirlikleri', 'أبوظبي', 'Abu Dhabi', 'Abu Dabi'],
  KW: ['Kuwait', 'Kuveyt', 'مدينة الكويت', 'Kuwait City', 'Kuveyt'],
  QA: ['Qatar', 'Katar', 'الدوحة', 'Doha', 'Doha'],
  BH: ['Bahrain', 'Bahreyn', 'المنامة', 'Manama', 'Manama'],
  OM: ['Oman', 'Umman', 'مسقط', 'Muscat', 'Maskat'],
  SO: ['Somalia', 'Somali', 'مقديشو', 'Mogadishu', 'Mogadişu'],
  DJ: ['Djibouti', 'Cibuti', 'جيبوتي', 'Djibouti', 'Cibuti'],
  KM: ['Comoros', 'Komorlar', 'موروني', 'Moroni', 'Moroni'],
  TR: ['Türkiye', 'Türkiye', 'أنقرة', 'Ankara', 'Ankara'],
  PK: ['Pakistan', 'Pakistan', 'إسلام آباد', 'Islamabad', 'İslamabad'],
  ID: ['Indonesia', 'Endonezya', 'جاكرتا', 'Jakarta', 'Cakarta'],
  MY: ['Malaysia', 'Malezya', 'كوالالمبور', 'Kuala Lumpur', 'Kuala Lumpur'],
  AZ: ['Azerbaijan', 'Azerbaycan', 'باكو', 'Baku', 'Bakü'],
  BA: ['Bosnia and Herzegovina', 'Bosna-Hersek', 'سراييفو', 'Sarajevo', 'Saraybosna'],
};
const card = (code, l) => {
  const f = new URL(`../data/countries/${code.toLowerCase()}${l === 'ar' ? '' : '.' + l}.json`, import.meta.url);
  return existsSync(f) ? JSON.parse(readFileSync(f)) : null;
};
for (const c of list) {
  const [en, tr, cap, capEn, capTr] = I18N[c.code];
  c.name = { ar: c.name, en, tr };
  c.capital = { ar: cap, en: capEn, tr: capTr };
  const ar = card(c.code, 'ar');
  if (ar) {
    c.ready = true;
    c.tagline = Object.fromEntries(['ar', 'en', 'tr'].map(l => [l, (card(c.code, l) || ar).tagline || ar.tagline]));
  }
  if (STATS[c.code]) c.stats = STATS[c.code];
}
if (process.argv.includes('--flags')) copyFlags();
writeFileSync(new URL('../data/countries.json', import.meta.url), JSON.stringify(list,null,0).replace(/\},\{"code"/g,'},\n{"code"'));
console.log(list.length);
