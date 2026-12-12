import { L } from './_l.mjs';
export default {
  tagline: L('سبع إمارات بين الصحراء والبحر، من الغوص على اللؤلؤ إلى أبراج اليوم', 'Seven emirates between desert and sea, from pearl diving to today’s towers', 'Çölle deniz arasında yedi emirlik; inci dalgıçlığından bugünün kulelerine'),
  intro: [
    L('الإمارات اتحاد من سبع إمارات قام سنة ١٩٧١: أبوظبي ودبي والشارقة وعجمان وأم القيوين ورأس الخيمة والفجيرة. أرضها صحراء رملية وواحات، وتحدّها جبال الحجر في الشرق.',
      'The UAE is a federation of seven emirates formed in 1971: Abu Dhabi, Dubai, Sharjah, Ajman, Umm al-Quwain, Ras al-Khaimah and Fujairah. Its land is sand desert and oases, bordered by the Hajar mountains in the east.',
      'BAE, 1971’de kurulan yedi emirliğin birliğidir: Abu Dabi, Dubai, Şarika, Acman, Ümmülkayveyn, Re’sü’l-Hayme ve Füceyre. Toprakları kum çölü ve vahalardır; doğuda Hacer dağlarıyla sınırlanır.'),
    L('عاش أهلها قديمًا على الغوص على اللؤلؤ وصيد السمك والتجارة ورعي الإبل، وما زالوا يحفظون تراث الصقارة والهجن والقهوة، مع مدن حديثة يسكنها ناس من كل العالم.',
      'Its people once lived from pearl diving, fishing, trade and camel herding, and they still keep the heritage of falconry, camel racing and coffee, alongside modern cities home to people from all over the world.',
      'Halkı eskiden inci dalgıçlığı, balıkçılık, ticaret ve deve çobanlığıyla geçinirdi; bugün de doğancılık, deve yarışı ve kahve mirasını, dünyanın her yerinden insanların yaşadığı modern şehirlerle birlikte yaşatırlar.'),
  ],
  facts: [
    { k: L('الطبق الوطني', 'National dish', 'Millî yemek'), v: L('الهريس والمجبوس', 'Harees and machboos', 'Herîs ve mecbus') },
    { k: L('الطائر الرمز', 'National bird', 'Millî kuş'), v: L('الصقر', 'The falcon', 'Doğan') },
    { k: L('المناخ', 'Climate', 'İklim'), v: L('صحراوي حار رطب على الساحل، ومعتدل شتاءً', 'Hot, humid desert on the coast, pleasant in winter', 'Kıyıda sıcak ve nemli çöl, kışın ılıman') },
    { k: L('أعلى قمة', 'Highest peak', 'En yüksek zirve'), v: L('جبل جيس في رأس الخيمة، نحو ١٩٣٤ مترًا', 'Jebel Jais in Ras al-Khaimah, about 1,934 m', 'Re’sü’l-Hayme’de Cebel Cis, yaklaşık 1.934 m') },
  ],
  regions: [
    { name: L('أبوظبي', 'Abu Dhabi', 'Abu Dabi'), desc: L('العاصمة على جزيرة، وواحة العين بأفلاجها، ورمال ليوا العالية.', 'The capital on an island, the al-Ain oasis with its falaj channels, and the high dunes of Liwa.', 'Ada üzerindeki başkent, felec kanallarıyla Ayn vahası ve Liva’nın yüksek kumulları.') },
    { name: L('دبي والإمارات الشمالية', 'Dubai and the northern emirates', 'Dubai ve kuzey emirlikleri'), desc: L('دبي وخورها، والشارقة بمتاحفها، وعجمان وأم القيوين ورأس الخيمة.', 'Dubai and its creek, Sharjah with its museums, Ajman, Umm al-Quwain and Ras al-Khaimah.', 'Koyuyla Dubai, müzeleriyle Şarika, Acman, Ümmülkayveyn ve Re’sü’l-Hayme.') },
    { name: L('الفجيرة والساحل الشرقي', 'Fujairah and the east coast', 'Füceyre ve doğu kıyısı'), desc: L('جبال وشواطئ على خليج عُمان والمحيط الهندي.', 'Mountains and beaches on the Gulf of Oman and the Indian Ocean.', 'Umman Körfezi ve Hint Okyanusu’nda dağlar ve kumsallar.') },
  ],
  places: [
    { name: L('جامع الشيخ زايد الكبير', 'Sheikh Zayed Grand Mosque', 'Şeyh Zayed Büyük Camii'), city: L('أبوظبي', 'Abu Dhabi', 'Abu Dabi'), desc: L('جامع أبيض بقباب كثيرة وصحن من الرخام المزخرف بالزهور.', 'A white mosque of many domes with a marble courtyard inlaid with flowers.', 'Çok kubbeli beyaz cami; çiçek desenli mermer avlusuyla.') },
    { name: L('حيّ الفهيدي', 'Al-Fahidi district', 'Fehidi mahallesi'), city: L('دبي', 'Dubai', 'Dubai'), desc: L('بيوت قديمة من الجص والمرجان، وأبراج الهواء «البراجيل» التي كانت تبرّد البيوت.', 'Old houses of gypsum and coral, with barjeel wind towers that once cooled homes.', 'Alçı ve mercandan eski evler ve bir zamanlar evleri serinleten “barcil” rüzgâr kuleleri.') },
    { name: L('واحة العين', 'Al-Ain oasis', 'Ayn vahası'), city: L('العين', 'Al-Ain', 'Ayn'), desc: L('آلاف النخيل تسقيها الأفلاج، وهي قنوات مائية قديمة تحت الأرض وفوقها.', 'Thousands of palms watered by the falaj, ancient channels above and below ground.', 'Yer altı ve üstündeki eski su kanalları felecle sulanan binlerce hurma ağacı.') },
    { name: L('مسجد البدية', 'Al-Bidyah Mosque', 'Bidye Camii'), city: L('الفجيرة', 'Fujairah', 'Füceyre'), desc: L('أقدم مسجد قائم في الإمارات، صغير من الطين والحجر بأربع قباب.', 'The oldest standing mosque in the UAE, small, of mud and stone with four domes.', 'BAE’nin ayakta kalan en eski camisi; dört kubbeli, küçük, kerpiç ve taştan.') },
  ],
  people: [
    { name: L('أحمد بن ماجد', 'Ahmad ibn Majid', 'Ahmed bin Mâcid'), years: L('القرن التاسع الهجري', '9th century AH', 'h. 9. yüzyıl'), desc: L('ملّاح من جلفار (رأس الخيمة)، لُقّب «أسد البحار»، وكتب في علم البحر والنجوم.', 'A navigator from Julfar (Ras al-Khaimah), called “Lion of the Seas”, who wrote on seafaring and the stars.', 'Cülfar’lı (Re’sü’l-Hayme) denizci; “Denizlerin Aslanı” denildi, denizcilik ve yıldızlar üzerine yazdı.'), initial: L('م', 'M', 'M') },
    { name: L('الماجدي بن ظاهر', 'Al-Majidi ibn Dhahir', 'el-Mâcidî bin Zâhir'), years: L('القرن الحادي عشر الهجري', '11th century AH', 'h. 11. yüzyıl'), desc: L('من أقدم شعراء النبطي في الإمارات، ما زالت أبياته تُروى.', 'One of the earliest Nabati poets of the Emirates, whose verses are still recited.', 'Emirliklerin en eski Nebatî şairlerinden; dizeleri hâlâ okunur.'), initial: L('ظ', 'D', 'Z') },
  ],
  foodIntro: L('الأكل الإماراتي من البحر والنخل: سمك وأرز وتمر، وقهوة بالهيل والزعفران.', 'Emirati food comes from the sea and the palm: fish, rice and dates, with cardamom and saffron coffee.', 'Emirlik mutfağı denizden ve hurmadan gelir: balık, pirinç ve hurma; kakuleli, safranlı kahve.'),
  food: [
    { name: L('الهريس', 'Harees', 'Herîs'), region: L('كل الإمارات', 'All emirates', 'Tüm emirlikler'), when: L('رمضان والأعياد', 'Ramadan and Eid', 'Ramazan ve bayram'), desc: L('قمح ولحم يُطبخان ساعات ويُضربان حتى يصيرا كالعجين، ويُسقى بالسمن.', 'Wheat and meat cooked for hours and beaten into a smooth paste, drizzled with ghee.', 'Buğday ve et saatlerce pişirilip hamur kıvamına gelene dek dövülür, üstüne sade yağ.') },
    { name: L('المجبوس', 'Machboos', 'Mecbus'), region: L('كل الإمارات', 'All emirates', 'Tüm emirlikler'), desc: L('أرز بالبهارات واللومي، مع اللحم أو الدجاج أو السمك.', 'Spiced rice with dried lime, with meat, chicken or fish.', 'Kuru limonlu baharatlı pilav; et, tavuk ya da balıkla.') },
    { name: L('اللقيمات', 'Luqaimat', 'Lukaymat'), region: L('كل البيوت', 'Every home', 'Her ev'), when: L('رمضان', 'Ramadan', 'Ramazan'), desc: L('كرات عجين مقلية مقرمشة يُصبّ عليها دبس التمر.', 'Crisp fried dough balls drizzled with date syrup.', 'Üstüne hurma pekmezi dökülen çıtır kızarmış hamur topları.') },
    { name: L('البلاليط', 'Balaleet', 'Belalit'), region: L('كل البيوت', 'Every home', 'Her ev'), when: L('الفطور', 'breakfast', 'kahvaltı'), desc: L('شعيرية حلوة بالزعفران والهيل، فوقها عجّة بيض.', 'Sweet vermicelli with saffron and cardamom, topped with an omelette.', 'Safran ve kakuleli tatlı şehriye; üstünde omlet.') },
    { name: L('القهوة والتمر', 'Coffee and dates', 'Kahve ve hurma'), region: L('كل المجالس', 'Every majlis', 'Her meclis'), desc: L('أول ما يُقدّم للضيف، والقهوة العربية مسجّلة تراثًا إنسانيًّا.', 'The first thing offered to guests; Arabic coffee is listed as intangible heritage.', 'Misafire ilk sunulan; Arap kahvesi somut olmayan miras listesindedir.') },
  ],
  traditions: [
    { title: L('الصقارة', 'Falconry', 'Doğancılık'), body: L('تربية الصقور وتدريبها على الصيد، فن قديم يتوارثه الآباء والأبناء.', 'Raising and training falcons to hunt, an old art passed from father to son.', 'Doğan yetiştirip avcılık için eğitmek; babadan oğula geçen eski bir sanat.') },
    { title: L('سباقات الهجن', 'Camel racing', 'Deve yarışları'), body: L('سباقات الإبل في الشتاء، يجتمع لها الناس من كل الإمارات.', 'Camel races in winter that draw people from all the emirates.', 'Kışın yapılan, tüm emirliklerden insanların toplandığı deve yarışları.') },
    { title: L('السدو', 'Al-Sadu', 'Sadu'), body: L('نسيج بدوي بالخيوط الملوّنة من صوف الغنم والإبل، تصنع منه النساء الخيام والسجاد.', 'Bedouin weaving in coloured threads of sheep and camel wool, used by women for tents and rugs.', 'Koyun ve deve yününden renkli ipliklerle Bedevi dokuması; kadınlar çadır ve halı yapar.') },
  ],
  songs: [
    { name: L('العيالة', 'Al-‘ayyala', 'Ayyala'), desc: L('صفّان من الرجال يحملون العصي ويتمايلون على الطبول وأبيات الشعر.', 'Two rows of men holding canes, swaying to drums and poetry.', 'Değnek tutan iki sıra erkek, davul ve şiir eşliğinde salınır.') },
    { name: L('اليولة', 'Al-yowla', 'Yovla'), desc: L('عرض فردي يرمي فيه الشاب البندقية أو العصا في الهواء ويلتقطها بمهارة.', 'A solo display in which a young man spins a rifle or cane into the air and catches it skilfully.', 'Gencin tüfeği ya da değneği havaya atıp ustalıkla yakaladığı gösteri.') },
  ],
  famousFor: [
    { name: L('اللؤلؤ', 'Pearls', 'İnci'), place: L('الخليج', 'The Gulf', 'Körfez'), desc: L('كان الغواصون يبقون أشهرًا في البحر يجمعون المحار بحثًا عن اللؤلؤ.', 'Divers once spent months at sea gathering oysters in search of pearls.', 'Dalgıçlar inci için istiridye toplamak üzere aylarca denizde kalırdı.') },
    { name: L('تمور ليوا', 'Liwa dates', 'Liva hurması'), place: L('ليوا', 'Liwa', 'Liva'), desc: L('مهرجان سنوي للرطب يتسابق فيه المزارعون بأجمل تمورهم.', 'An annual fresh-date festival where farmers compete with their finest fruit.', 'Çiftçilerin en güzel hurmalarıyla yarıştığı yıllık taze hurma festivali.') },
    { name: L('الصقور', 'Falcons', 'Doğanlar'), place: L('كل الإمارات', 'All emirates', 'Tüm emirlikler'), desc: L('لها مستشفيات خاصة، وتُحمل على اليد في المجالس.', 'They have their own hospitals and are carried on the hand in gatherings.', 'Kendilerine özel hastaneleri vardır, meclislerde elde taşınır.') },
  ],
  dialect: {
    intro: [L('الإماراتية لهجة خليجية فيها الجيم تُنطق أحيانًا ياءً: «جيت» تصير «ييت»، وفيها كلمات من البحر والبادية.',
      'Emirati is a Gulf dialect in which jim is sometimes said as y: jeet becomes yeet; it is rich in words of the sea and the desert.',
      'Emirlik lehçesi bir Körfez lehçesidir; cim bazen “y” okunur: “cit” “yit” olur; deniz ve çöl kelimeleriyle zengindir.')],
    variants: [
      { name: L('المدن', 'Towns', 'Şehirler'), say: 'شحالك؟ عساك بخير', lat: 'shhalik? ‘asak bkheir', desc: L('«شحالك» كيف حالك.', '“Shhalik” is how are you.', '“Şhalik” nasılsın demektir.') },
      { name: L('البادية', 'The desert', 'Çöl'), say: 'يزاك الله خير', lat: 'yizak allah khair', desc: L('الجيم ياء: «جزاك» تصير «يزاك».', 'Jim becomes y: jazak becomes yizak.', 'Cim “y” olur: “cezak” “yizak” olur.') },
    ],
    funFact: L('«هب» في الإمارات تعني «ليس»: «هب زين» أي ليس جيدًا.', 'In the Emirates “hub” means “not”: hub zein, “not good”.', 'Emirliklerde “hub” “değil” demektir: “hub zeyn”, iyi değil.'),
    words: [
      { w: 'شحالك', lat: 'shhalik', m: L('كيف حالك', 'how are you', 'nasılsın'), ex: 'شحالك اليوم؟', tag: 'daily' },
      { w: 'وايد', lat: 'waayed', m: L('كثير', 'a lot', 'çok'), ex: 'شكرًا وايد', tag: 'daily' },
      { w: 'الحين', lat: 'al-heen', m: L('الآن', 'now', 'şimdi'), ex: 'ييت الحين', tag: 'daily' },
      { w: 'أبا', lat: 'aba', m: L('أريد', 'I want', 'istiyorum'), ex: 'أبا قهوة', tag: 'daily' },
      { w: 'زين', lat: 'zein', m: L('جيد', 'good', 'iyi'), ex: 'زين ما سوّيت', tag: 'daily' },
      { w: 'سيده', lat: 'seedah', m: L('مستقيم، على طول', 'straight ahead', 'dümdüz'), ex: 'روح سيده', tag: 'daily' },
      { w: 'فديتك', lat: 'fadeitak', m: L('يا عزيزي', 'my dear', 'canım'), ex: 'هلا فديتك', tag: 'feelings' },
      { w: 'الربع', lat: 'ar-rab‘', m: L('الأصحاب', 'the guys, friends', 'arkadaşlar'), ex: 'يا الربع تعالوا', tag: 'daily' },
      { w: 'عيل', lat: '‘ayal', m: L('إذن', 'so then', 'öyleyse'), ex: 'عيل نمشي', tag: 'daily' },
      { w: 'ترى', lat: 'tara', m: L('اعلم أن، انتبه', 'you know, mind you', 'bak, haberin olsun'), ex: 'ترى الدوام بكرة', tag: 'daily' },
      { w: 'هب', lat: 'hub', m: L('ليس', 'not', 'değil'), ex: 'هب زين', tag: 'tricky', note: L('ليست من «الهبوب»، بل نفي', 'not “wind”, it is negation', '“esmek” değil, olumsuzluk') },
    ],
    phrases: [
      { say: 'مرحبا الساع', sayLat: 'marhaba as-saa‘', reply: 'مرحبتين', replyLat: 'marhabtein', when: L('ترحيب إماراتي حار', 'a warm Emirati welcome', 'sıcak bir Emirlik karşılaması') },
      { say: 'شحالك؟', sayLat: 'shhalik?', reply: 'بخير، الله يسلمك', replyLat: 'bkheir, allah ysalmak', when: L('السؤال عن الحال', 'asking how someone is', 'hatır sormak') },
      { say: 'يزاك الله خير', sayLat: 'yizak allah khair', reply: 'وإياك', replyLat: 'w-iyyaak', when: L('الشكر', 'thanks', 'teşekkür') },
    ],
    proverbs: [
      { p: 'كل عود فيه دخان', lat: 'kill ‘oud fih dukhan', m: L('لا أحد بلا عيب', 'every stick gives some smoke: no one is flawless', 'her çubuğun dumanı vardır: kusursuz kimse yok') },
      { p: 'الحرّ تكفيه الإشارة', lat: 'al-hurr tekfeeh el-ishara', m: L('الكريم يفهم بالتلميح', 'a free man needs only a hint', 'arifler bir işaretle anlar') },
      { p: 'من عاشر القوم أربعين يوم صار منهم', lat: 'min ‘aashar al-gaum arba‘in yoom saar minhum', m: L('الصحبة تغيّر الطباع', 'live forty days with a people and you become one of them', 'bir toplulukla kırk gün yaşayan onlardan olur') },
    ],
  },
};
