// يولّد data/countries.json: فهرس البلدان (الاسم والعاصمة واللون المميز) بثلاث لغات.
// صور الأعلام في assets/flags من مكتبة flag-icons (رخصة MIT)، ويحدّثها: node build-index.mjs --flags
// التشغيل: node build-index.mjs
import { writeFileSync, copyFileSync, readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';

// ينسخ أعلام كل بلدان الخريطة (نسبة ٤:٣) من الحزمة إلى assets/flags
function copyFlags() {
  const require = createRequire(import.meta.url);
  const dir = require.resolve('flag-icons/package.json').replace('package.json', 'flags/4x3/');
  const map = JSON.parse(readFileSync(new URL('../data/map/world.json', import.meta.url)));
  for (const { id } of map.countries) {
    const f = dir + id.toLowerCase() + '.svg';
    if (existsSync(f)) copyFileSync(f, new URL(`../assets/flags/${id.toLowerCase()}.svg`, import.meta.url));
    else console.warn('no flag', id);
  }
}
const list=[
 {code:'PS',name:'فلسطين',ready:true,accent:'#CE1126',motif:'tatreez',tagline:'أرض الزيتون والبرتقال، ومسرى النبي ﷺ'},
 {code:'JO',name:'الأردن',accent:'#CE1126'},
 {code:'SY',name:'سوريا',accent:'#007A3D'},
 {code:'LB',name:'لبنان',accent:'#00A651'},
 {code:'IQ',name:'العراق',accent:'#007A3D'},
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
  TR: ['Türkiye', 'Türkiye', 'أنقرة', 'Ankara', 'Ankara'],
  PK: ['Pakistan', 'Pakistan', 'إسلام آباد', 'Islamabad', 'İslamabad'],
  ID: ['Indonesia', 'Endonezya', 'جاكرتا', 'Jakarta', 'Cakarta'],
  MY: ['Malaysia', 'Malezya', 'كوالالمبور', 'Kuala Lumpur', 'Kuala Lumpur'],
  AZ: ['Azerbaijan', 'Azerbaycan', 'باكو', 'Baku', 'Bakü'],
  BA: ['Bosnia and Herzegovina', 'Bosna-Hersek', 'سراييفو', 'Sarajevo', 'Saraybosna'],
};
const TAGLINES = {
  PS: { en: 'Land of olives and oranges, and the destination of the Prophet’s ﷺ Night Journey', tr: 'Zeytinin ve portakalın yurdu, Peygamber’in ﷺ İsra yolculuğunun durağı' },
};
for (const c of list) {
  const [en, tr, cap, capEn, capTr] = I18N[c.code];
  c.name = { ar: c.name, en, tr };
  c.capital = { ar: cap, en: capEn, tr: capTr };
  if (c.tagline) c.tagline = { ar: c.tagline, ...TAGLINES[c.code] };
}
if (process.argv.includes('--flags')) copyFlags();
writeFileSync(new URL('../data/countries.json', import.meta.url), JSON.stringify(list,null,0).replace(/\},\{"code"/g,'},\n{"code"'));
console.log(list.length);
