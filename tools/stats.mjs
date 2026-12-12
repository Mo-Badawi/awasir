// أرقام البلدان: المساحة (كم²، بالحدود التي نرسمها على الخريطة)، والسكان (تقديرات تقريبية لعام ٢٠٢٤
// من الأمم المتحدة والبنك الدولي)، والعملة، ومفتاح الاتصال، وفرق التوقيت عن غرينتش، واليوم الوطني (شهر-يوم).
// تُدمج في data/countries.json عبر build-index.mjs، وتُعرض في بطاقة البلد وورقة الخريطة.
const cur = (ar, en, tr, code) => ({ name: { ar, en, tr }, code });
const L = (ar, en, tr) => ({ ar, en, tr });
const AR = L('العربية', 'Arabic', 'Arapça');

export const STATS = {
  PS: { area: 27027, pop: 14.6e6, popNote: L('الفلسطينيون في العالم (٢٠٢٣)', 'Palestinians worldwide (2023)', 'Dünyadaki Filistinliler (2023)'),
        currency: { name: L('لا عملة وطنية اليوم: يُتداول الدينار الأردني وغيره', 'No national currency today; the Jordanian dinar and others circulate', 'Bugün ulusal para yok; Ürdün dinarı ve diğerleri kullanılıyor') },
        dial: '+970', tz: '+2', day: '11-15', langs: AR },
  JO: { area: 89342, pop: 11.6e6, currency: cur('دينار أردني', 'Jordanian dinar', 'Ürdün dinarı', 'JOD'), dial: '+962', tz: '+3', day: '05-25', langs: AR },
  SY: { area: 185180, pop: 24.7e6, currency: cur('ليرة سورية', 'Syrian pound', 'Suriye lirası', 'SYP'), dial: '+963', tz: '+3', day: '04-17', langs: AR },
  LB: { area: 10452, pop: 5.8e6, currency: cur('ليرة لبنانية', 'Lebanese pound', 'Lübnan lirası', 'LBP'), dial: '+961', tz: '+2', day: '11-22', langs: AR },
  // إقليم كردستان العراق: محافظات دهوك وأربيل والسليمانية وحلبجة (أرقام حكومة الإقليم، ٢٠٢٤ تقريبًا).
  // لا يوم وطني له (يُحتفل بنوروز في ٢١ مارس عطلةً رسمية)، ونطاقه على الإنترنت ‎.krd
  XR: { area: 46862, pop: 6.4e6, currency: cur('دينار عراقي', 'Iraqi dinar', 'Irak dinarı', 'IQD'), dial: '+964', tz: '+3', domain: 'krd',
        langs: L('الكردية والعربية', 'Kurdish and Arabic', 'Kürtçe ve Arapça') },
  IQ: { area: 438317, pop: 46.1e6, currency: cur('دينار عراقي', 'Iraqi dinar', 'Irak dinarı', 'IQD'), dial: '+964', tz: '+3', day: '10-03', langs: L('العربية والكردية', 'Arabic and Kurdish', 'Arapça ve Kürtçe') },
  EG: { area: 1002450, pop: 116.5e6, currency: cur('جنيه مصري', 'Egyptian pound', 'Mısır lirası', 'EGP'), dial: '+20', tz: '+2', day: '07-23', langs: AR },
  YE: { area: 527968, pop: 40.6e6, currency: cur('ريال يمني', 'Yemeni rial', 'Yemen riyali', 'YER'), dial: '+967', tz: '+3', day: '05-22', langs: AR },
  SD: { area: 1861484, pop: 50.4e6, currency: cur('جنيه سوداني', 'Sudanese pound', 'Sudan sterlini', 'SDG'), dial: '+249', tz: '+2', day: '01-01', langs: L('العربية والإنجليزية', 'Arabic and English', 'Arapça ve İngilizce') },
  LY: { area: 1759540, pop: 7.4e6, currency: cur('دينار ليبي', 'Libyan dinar', 'Libya dinarı', 'LYD'), dial: '+218', tz: '+2', day: '12-24', langs: AR },
  TN: { area: 163610, pop: 12.3e6, currency: cur('دينار تونسي', 'Tunisian dinar', 'Tunus dinarı', 'TND'), dial: '+216', tz: '+1', day: '03-20', langs: AR },
  DZ: { area: 2381741, pop: 46.8e6, currency: cur('دينار جزائري', 'Algerian dinar', 'Cezayir dinarı', 'DZD'), dial: '+213', tz: '+1', day: '07-05', langs: L('العربية والأمازيغية', 'Arabic and Tamazight', 'Arapça ve Tamazight') },
  MA: { area: 710850, pop: 38.1e6, currency: cur('درهم مغربي', 'Moroccan dirham', 'Fas dirhemi', 'MAD'), dial: '+212', tz: '+1', day: '11-18', langs: L('العربية والأمازيغية', 'Arabic and Amazigh', 'Arapça ve Amazigh dili') },
  MR: { area: 1030700, pop: 5.2e6, currency: cur('أوقية موريتانية', 'Mauritanian ouguiya', 'Moritanya ugiyası', 'MRU'), dial: '+222', tz: '+0', day: '11-28', langs: AR },
  SA: { area: 2149690, pop: 34.0e6, currency: cur('ريال سعودي', 'Saudi riyal', 'Suudi riyali', 'SAR'), dial: '+966', tz: '+3', day: '09-23', langs: AR },
  AE: { area: 83600, pop: 11.0e6, currency: cur('درهم إماراتي', 'UAE dirham', 'BAE dirhemi', 'AED'), dial: '+971', tz: '+4', day: '12-02', langs: AR },
  KW: { area: 17818, pop: 4.9e6, currency: cur('دينار كويتي', 'Kuwaiti dinar', 'Kuveyt dinarı', 'KWD'), dial: '+965', tz: '+3', day: '02-25', langs: AR },
  QA: { area: 11586, pop: 3.0e6, currency: cur('ريال قطري', 'Qatari riyal', 'Katar riyali', 'QAR'), dial: '+974', tz: '+3', day: '12-18', langs: AR },
  BH: { area: 786, pop: 1.6e6, currency: cur('دينار بحريني', 'Bahraini dinar', 'Bahreyn dinarı', 'BHD'), dial: '+973', tz: '+3', day: '12-16', langs: AR },
  OM: { area: 309500, pop: 5.3e6, currency: cur('ريال عُماني', 'Omani rial', 'Umman riyali', 'OMR'), dial: '+968', tz: '+4', day: '11-20', langs: AR },
  SO: { area: 637657, pop: 19.0e6, currency: cur('شلن صومالي', 'Somali shilling', 'Somali şilini', 'SOS'), dial: '+252', tz: '+3', day: '07-01', langs: L('الصومالية والعربية', 'Somali and Arabic', 'Somalice ve Arapça') },
  DJ: { area: 23200, pop: 1.2e6, currency: cur('فرنك جيبوتي', 'Djiboutian franc', 'Cibuti frangı', 'DJF'), dial: '+253', tz: '+3', day: '06-27', langs: L('العربية والفرنسية', 'Arabic and French', 'Arapça ve Fransızca') },
  KM: { area: 1861, pop: 0.87e6, currency: cur('فرنك قمري', 'Comorian franc', 'Komor frangı', 'KMF'), dial: '+269', tz: '+3', day: '07-06', langs: L('القمرية والعربية والفرنسية', 'Comorian, Arabic and French', 'Komorca, Arapça ve Fransızca') },
  TR: { area: 783562, pop: 85.5e6, currency: cur('ليرة تركية', 'Turkish lira', 'Türk lirası', 'TRY'), dial: '+90', tz: '+3', day: '10-29', langs: L('التركية', 'Turkish', 'Türkçe') },
  PK: { area: 796095, pop: 251e6, currency: cur('روبية باكستانية', 'Pakistani rupee', 'Pakistan rupisi', 'PKR'), dial: '+92', tz: '+5', day: '03-23', langs: L('الأردية والإنجليزية', 'Urdu and English', 'Urduca ve İngilizce') },
  ID: { area: 1904569, pop: 283.5e6, currency: cur('روبية إندونيسية', 'Indonesian rupiah', 'Endonezya rupisi', 'IDR'), dial: '+62', tz: '+7', day: '08-17', langs: L('الإندونيسية', 'Indonesian', 'Endonezce') },
  MY: { area: 330803, pop: 35.6e6, currency: cur('رينغيت ماليزي', 'Malaysian ringgit', 'Malezya ringgiti', 'MYR'), dial: '+60', tz: '+8', day: '08-31', langs: L('الملايوية', 'Malay', 'Malayca') },
  AZ: { area: 86600, pop: 10.2e6, currency: cur('مانات أذربيجاني', 'Azerbaijani manat', 'Azerbaycan manatı', 'AZN'), dial: '+994', tz: '+4', day: '05-28', langs: L('الأذربيجانية', 'Azerbaijani', 'Azerbaycan Türkçesi') },
  BA: { area: 51197, pop: 3.2e6, currency: cur('مارك بوسني قابل للتحويل', 'Convertible mark', 'Konvertibl mark', 'BAM'), dial: '+387', tz: '+1', day: '03-01', langs: L('البوسنية والكرواتية والصربية', 'Bosnian, Croatian and Serbian', 'Boşnakça, Hırvatça ve Sırpça') },
};
