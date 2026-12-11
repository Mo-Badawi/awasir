// نصوص الجولات التعريفية بثلاث لغات. لكل خطوة: الصفحة (route) والعنصر المضاء (sel) والعنوان والشرح.
// إن لم يوجد العنصر (مثلًا لا لقاء قادم) تظهر البطاقة في وسط الشاشة.
// هذه النصوص مع data/help.json هي مادة «المساعد الذكي» المنتظر حين يُضاف.
import { pick } from './i18n.js';

const S = (route, sel, title, text) => ({ route, sel, title: pick(title), text: pick(text) });

export const TOURS = {
  member: () => [
    S('home', null,
      { ar: 'أهلًا بك في أواصر!', en: 'Welcome to Awasir!', tr: 'Awasir’e hoş geldin!' },
      { ar: 'هذا بيتنا الرقمي: لقاء شهري عبر الإنترنت ونشاط أسبوعي خفيف. جولة سريعة من دقيقة تعرّفك بكل شيء، ويمكنك تخطيها متى شئت.', en: 'This is our digital home: a monthly online meeting and a light weekly activity. A one-minute tour shows you around; skip it any time.', tr: 'Burası dijital evimiz: ayda bir çevrim içi buluşma ve haftalık hafif bir etkinlik. Bir dakikalık tur her şeyi gösterir; istediğin an geçebilirsin.' }),
    S('home', '#count',
      { ar: 'اللقاء القادم', en: 'The next meeting', tr: 'Sıradaki buluşma' },
      { ar: 'موعد اللقاء يظهر بتوقيت بلدك تلقائيًا، مع عدّ تنازلي حتى يبدأ.', en: 'The meeting time is shown in your own time zone, with a countdown until it starts.', tr: 'Buluşma saati kendi saat diliminde gösterilir, başlayana kadar geri sayımla.' }),
    S('home', '#rsvp',
      { ar: 'زر «سأحضر»', en: 'The “I’ll attend” button', tr: '“Katılacağım” düğmesi' },
      { ar: 'اضغطه إن كنت ستحضر. يُسجَّل حضورك مع بلدك، فيعرف المنظمون البلدان المشاركة في كل لقاء.', en: 'Tap it if you’re coming. Your attendance is saved with your country, so the organisers know which countries take part.', tr: 'Geleceksen dokun. Katılımın ülkenle birlikte kaydedilir; böylece düzenleyiciler hangi ülkelerin katıldığını bilir.' }),
    S('map', '.mapsearch .picker',
      { ar: 'الخريطة', en: 'The map', tr: 'Harita' },
      { ar: 'ابحث عن أي بلد بالعربية أو الإنجليزية أو التركية، أو اضغط عليه في الخريطة فيضيء بعلمه وتظهر بطاقته. كبّر بإصبعين لترى أسماء البحار والأنهار.', en: 'Search any country in Arabic, English or Turkish, or tap it on the map: it lights up with its flag and shows its card. Pinch to zoom and see seas and rivers.', tr: 'Herhangi bir ülkeyi Arapça, İngilizce veya Türkçe ara ya da haritada dokun: bayrağıyla parlar ve kartı açılır. Denizleri ve nehirleri görmek için iki parmakla yakınlaştır.' }),
    S('map', '#orient',
      { ar: 'خريطة الإدريسي', en: 'The al-Idrisi map', tr: 'İdrisî haritası' },
      { ar: 'خريطتنا على طريقة الإدريسي: الجنوب في الأعلى ونحن في المركز. اضغط البوصلة لتبدّل إلى الاتجاه المعتاد والعكس.', en: 'Our map follows al-Idrisi: south is up and we are at the centre. Tap the compass to switch to the usual orientation and back.', tr: 'Haritamız İdrisî usulünde: güney yukarıda, biz merkezdeyiz. Alışılmış yöne geçmek ve geri dönmek için pusulaya dokun.' }),
    S('map', '#hint',
      { ar: 'أرض واحدة بلا حدود', en: 'One land, no borders', tr: 'Sınırsız tek bir toprak' },
      { ar: 'بعد كل لقاء تزول الحدود بين البلدان التي التقت فيه، حتى تصير بلادنا أرضًا واحدة.', en: 'After each meeting, the borders between the countries that met disappear, until our lands become one.', tr: 'Her buluşmadan sonra buluşan ülkeler arasındaki sınırlar kalkar; ta ki topraklarımız bir olana dek.' }),
    S('dictionary', '#add',
      { ar: 'قاموس اللهجات', en: 'The dialect dictionary', tr: 'Lehçe sözlüğü' },
      { ar: 'كلمة واحدة ومعانٍ مختلفة! ابحث في كلمات اللهجات، وأضف كلمة من لهجتك من هنا.', en: 'One word, many meanings! Search the dialect words and add one from your own dialect here.', tr: 'Bir kelime, birçok anlam! Lehçe kelimelerinde ara, kendi lehçenden bir kelimeyi buradan ekle.' }),
    S('meetings', '.program',
      { ar: 'برنامج اللقاءات', en: 'The meetings programme', tr: 'Buluşma programı' },
      { ar: 'هنا موضوع كل شهر وموعده، وسير اللقاء، وأرشيف اللقاءات السابقة وملخصاتها.', en: 'Each month’s topic and time, the meeting agenda, and an archive of past meetings with summaries.', tr: 'Her ayın konusu ve saati, buluşmanın akışı ve geçmiş buluşmaların özetleriyle arşivi burada.' }),
    S('profile', '#helpbox',
      { ar: 'حسابك والمساعدة', en: 'Your profile and help', tr: 'Hesabın ve yardım' },
      { ar: 'من «حسابي» تغيّر اسمك وبلدك ولغتك ومظهر التطبيق. وإن نسيت شيئًا فالجولات والأسئلة الشائعة هنا دائمًا، ومن زر «؟» أعلى الصفحة.', en: 'In “Profile” you change your name, country, language and theme. If you forget something, the tours and FAQ are always here, and behind the “?” button at the top.', tr: '“Hesabım”da adını, ülkeni, dilini ve görünümü değiştirirsin. Bir şeyi unutursan turlar ve SSS hep burada ve üstteki “?” düğmesinde.' }),
  ],

  admin: () => [
    S('meetings', null,
      { ar: 'أهلًا بك مشرفًا', en: 'Welcome, admin', tr: 'Hoş geldin, yönetici' },
      { ar: 'جولة قصيرة في أدوات الإشراف: إنشاء اللقاءات وتعديلها، وسير اللقاء، والدول المشاركة، والنشر.', en: 'A short tour of the admin tools: creating and editing meetings, the agenda, participating countries and publishing.', tr: 'Yönetici araçlarında kısa bir tur: buluşma oluşturma ve düzenleme, akış, katılan ülkeler ve yayınlama.' }),
    S('meetings', '#new',
      { ar: 'لقاء جديد', en: 'New meeting', tr: 'Yeni buluşma' },
      { ar: 'أنشئ لقاء: العنوان بثلاث لغات، والموعد بتوقيتك (يُعرض لكل عضو بتوقيته)، والحالة مقترح أو مؤكد، ورابط الاجتماع، وبلدا فقرة «بلدي».', en: 'Create a meeting: a title in three languages, the time in your zone (each member sees their own), proposed or confirmed, the call link and the two “My Country” countries.', tr: 'Buluşma oluştur: üç dilde başlık, kendi saatinle zaman (her üye kendi saatini görür), önerilen veya kesin durum, toplantı bağlantısı ve “Benim Ülkem” ülkeleri.' }),
    S('meetings', '[data-edit]',
      { ar: 'التعديل والحذف', en: 'Edit and delete', tr: 'Düzenle ve sil' },
      { ar: 'لكل لقاء زرا تعديل وحذف. بعد انتهاء اللقاء افتح «تعديل»، واكتب ملخصه للأرشيف، وأكّد «الدول المشاركة» (تُملأ من سجلات الحضور) فتزول الحدود بينها على الخريطة.', en: 'Every meeting has edit and delete. After a meeting, open “Edit”, write its summary for the archive and confirm the “Participating countries” (filled from attendance); their borders then vanish from the map.', tr: 'Her buluşmada düzenle ve sil var. Buluşmadan sonra “Düzenle”yi aç, arşiv için özetini yaz ve “Katılan ülkeler”i onayla (katılım kayıtlarından dolar); sınırları haritadan kalkar.' }),
    S('meetings', '#editAgenda',
      { ar: 'سير اللقاء', en: 'The agenda', tr: 'Akış' },
      { ar: 'رتّب فقرات اللقاء ودقائقها، وأضف أو احذف فقرات. ولكل لقاء أن يكون له سير خاص من نموذجه، مثلًا بلا فقرة تعارف.', en: 'Order the segments and their minutes, add or remove segments. Any meeting can also have its own agenda from its form, e.g. without an introductions round.', tr: 'Bölümleri ve dakikalarını sırala, bölüm ekle ya da sil. Her buluşmanın formundan kendi akışı da olabilir; örneğin tanışma bölümü olmadan.' }),
    S('meetings', '#export',
      { ar: 'النشر للجميع', en: 'Publishing to everyone', tr: 'Herkese yayınlama' },
      { ar: 'قبل ربط الخادم تبقى تعديلاتك على جهازك. لتظهر للجميع: صدّر الملف وضعه مكان data/meetings.json في المستودع. بعد ربط الخادم تُحفظ مباشرة.', en: 'Until the server is connected, your edits stay on this device. To show them to everyone, export the file and replace data/meetings.json in the repository. Once the server is connected they save directly.', tr: 'Sunucu bağlanana kadar düzenlemelerin bu cihazda kalır. Herkese göstermek için dosyayı dışa aktar ve depodaki data/meetings.json ile değiştir. Sunucu bağlandığında doğrudan kaydedilir.' }),
    S('profile', '#adminbox',
      { ar: 'إدارة الإشراف', en: 'Managing admin access', tr: 'Yönetici erişimi' },
      { ar: 'من هنا تُنهي صلاحية الإشراف على هذا الجهاز. وبعد ربط الخادم تعيّن المشرفين الجدد من صفحة الأعضاء. ويمكنك إعادة هذه الجولة من «المساعدة» متى شئت.', en: 'From here you end admin access on this device. After the server is connected you’ll appoint new admins from the members page. Replay this tour from “Help” any time.', tr: 'Buradan bu cihazdaki yönetici erişimini sonlandırırsın. Sunucu bağlandıktan sonra yeni yöneticileri üyeler sayfasından atarsın. Bu turu “Yardım”dan istediğin zaman tekrarla.' }),
  ],
};
