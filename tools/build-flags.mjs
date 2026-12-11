// يولّد data/countries.json: فهرس البلدان وأعلامها مرسومة بأشكال بسيطة داخل مربع ٠..١.
// التشغيل: node build-flags.mjs
import { writeFileSync } from 'node:fs';
const r=(x,y,w,h,f)=>({t:'rect',x,y,w,h,f});
const c=(cx,cy,rad,f)=>({t:'circle',cx,cy,r:rad,f});
const p=(pts,f)=>({t:'poly',p:pts,f});
const star=(cx,cy,R,f,rot=-90,sx=1)=>{const pts=[];for(let i=0;i<10;i++){const a=(rot+i*36)*Math.PI/180;const rr=i%2?R*0.4:R;pts.push(`${(cx+rr*Math.cos(a)*sx).toFixed(3)},${(cy+rr*Math.sin(a)*1.5).toFixed(3)}`)}return p(pts.join(' '),f)};
const h3=(a,b,c2)=>[r(0,0,1,.34,a),r(0,.333,1,.34,b),r(0,.666,1,.334,c2)];
const v3=(a,b,c2)=>[r(0,0,.34,1,a),r(.333,0,.34,1,b),r(.666,0,.334,1,c2)];
const RED='#CE1126',GRN='#007A3D',BLK='#000000',WHT='#FFFFFF';
const list=[
 {code:'PS',name:'فلسطين',ready:true,accent:'#CE1126',motif:'tatreez',tagline:'أرض الزيتون والبرتقال، ومسرى النبي ﷺ',
  flag:[...h3(BLK,WHT,GRN),p('0,0 0.36,0.5 0,1',RED)]},
 {code:'JO',name:'الأردن',accent:'#CE1126',flag:[...h3(BLK,WHT,GRN),p('0,0 0.5,0.5 0,1',RED),star(.17,.5,.05,WHT)]},
 {code:'SY',name:'سوريا',accent:'#007A3D',flag:[...h3(RED,WHT,BLK),star(.36,.5,.07,GRN),star(.64,.5,.07,GRN)]},
 {code:'LB',name:'لبنان',accent:'#00A651',flag:[r(0,0,1,1,RED),r(0,.25,1,.5,WHT),p('0.5,0.3 0.62,0.66 0.38,0.66','#00A651')]},
 {code:'IQ',name:'العراق',accent:'#007A3D',flag:h3(RED,WHT,BLK)},
 {code:'EG',name:'مصر',accent:'#CE1126',flag:[...h3(RED,WHT,BLK),c(.5,.5,.08,'#C09300')]},
 {code:'YE',name:'اليمن',accent:'#CE1126',flag:h3(RED,WHT,BLK)},
 {code:'SD',name:'السودان',accent:'#007229',flag:[...h3('#D21034',WHT,BLK),p('0,0 0.4,0.5 0,1','#007229')]},
 {code:'LY',name:'ليبيا',accent:'#239E46',flag:[r(0,0,1,.25,'#E70013'),r(0,.25,1,.5,BLK),r(0,.75,1,.25,'#239E46'),c(.48,.5,.12,WHT),c(.52,.5,.1,BLK),star(.6,.5,.05,WHT)]},
 {code:'TN',name:'تونس',accent:'#E70013',flag:[r(0,0,1,1,'#E70013'),c(.5,.5,.25,WHT),c(.52,.5,.19,'#E70013'),c(.56,.5,.155,WHT),star(.55,.5,.1,'#E70013')]},
 {code:'DZ',name:'الجزائر',accent:'#006233',flag:[r(0,0,.5,1,'#006233'),r(.5,0,.5,1,WHT),c(.5,.5,.25,'#D21034'),c(.55,.5,.2,'#FFFFFF'),star(.58,.5,.09,'#D21034')]},
 {code:'MA',name:'المغرب',accent:'#C1272D',flag:[r(0,0,1,1,'#C1272D'),star(.5,.5,.2,'#006233')]},
 {code:'MR',name:'موريتانيا',accent:'#00A95C',flag:[r(0,0,1,1,'#D01C1F'),r(0,.15,1,.7,'#00A95C'),c(.5,.45,.22,'#FFD700'),c(.5,.38,.22,'#00A95C'),star(.5,.33,.08,'#FFD700')]},
 {code:'SA',name:'السعودية',accent:'#006C35',flag:[r(0,0,1,1,'#006C35'),r(.22,.62,.56,.05,WHT),r(.22,.3,.56,.22,'#3A9A63')]},
 {code:'AE',name:'الإمارات',accent:'#00732F',flag:[r(0,0,1,.34,'#00732F'),r(0,.333,1,.34,WHT),r(0,.666,1,.334,BLK),r(0,0,.25,1,'#FF0000')]},
 {code:'KW',name:'الكويت',accent:'#007A3D',flag:[...h3('#007A3D',WHT,'#CE1126'),p('0,0 0.25,0.333 0.25,0.666 0,1',BLK)]},
 {code:'QA',name:'قطر',accent:'#8A1538',flag:[r(0,0,1,1,'#8A1538'),p('0,0 0.3,0 0.38,0.055 0.3,0.11 0.38,0.166 0.3,0.22 0.38,0.277 0.3,0.333 0.38,0.388 0.3,0.444 0.38,0.5 0.3,0.555 0.38,0.611 0.3,0.666 0.38,0.722 0.3,0.777 0.38,0.833 0.3,0.888 0.38,0.944 0.3,1 0,1',WHT)]},
 {code:'BH',name:'البحرين',accent:'#CE1126',flag:[r(0,0,1,1,'#CE1126'),p('0,0 0.25,0 0.38,0.1 0.25,0.2 0.38,0.3 0.25,0.4 0.38,0.5 0.25,0.6 0.38,0.7 0.25,0.8 0.38,0.9 0.25,1 0,1',WHT)]},
 {code:'OM',name:'عُمان',accent:'#DB161B',flag:[r(0,0,1,1,'#DB161B'),r(.3,0,.7,.333,WHT),r(.3,.666,.7,.334,'#008000')]},
 {code:'SO',name:'الصومال',accent:'#4189DD',flag:[r(0,0,1,1,'#4189DD'),star(.5,.5,.2,WHT)]},
 {code:'TR',name:'تركيا',accent:'#E30A17',flag:[r(0,0,1,1,'#E30A17'),c(.38,.5,.25,WHT),c(.43,.5,.2,'#E30A17'),star(.62,.5,.1,WHT)]},
 {code:'PK',name:'باكستان',accent:'#01411C',flag:[r(0,0,1,1,'#01411C'),r(0,0,.25,1,WHT),c(.6,.5,.25,WHT),c(.65,.44,.22,'#01411C'),star(.7,.38,.08,WHT)]},
 {code:'ID',name:'إندونيسيا',accent:'#CE1126',flag:[r(0,0,1,.5,'#CE1126'),r(0,.5,1,.5,WHT)]},
 {code:'MY',name:'ماليزيا',accent:'#010066',flag:[...Array.from({length:14},(_,i)=>r(0,i/14,1,1/14+.002,i%2?WHT:'#CC0001')),r(0,0,.5,8/14,'#010066'),c(.2,.29,.17,'#FFCC00'),c(.24,.29,.14,'#010066'),star(.36,.29,.09,'#FFCC00')]},
 {code:'AZ',name:'أذربيجان',accent:'#00B5E2',flag:[...h3('#00B5E2','#EF3340','#509E2F'),c(.47,.5,.12,WHT),c(.5,.5,.1,'#EF3340'),star(.6,.5,.05,WHT)]},
 {code:'BA',name:'البوسنة والهرسك',accent:'#002395',flag:[r(0,0,1,1,'#002395'),p('0.25,0 0.75,0 0.75,1','#FECB00')]},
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
writeFileSync(new URL('../data/countries.json', import.meta.url), JSON.stringify(list,null,0).replace(/\},\{"code"/g,'},\n{"code"'));
console.log(list.length);
