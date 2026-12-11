// يرفع رقم الإصدار قبل كل نشر، كي لا تعرض المتصفحات نسخة قديمة من أي ملف.
// يكتب في index.html: رقم الإصدار على ملف التنسيق وملف البداية، و«خريطة استيراد» تضيف الرقم نفسه إلى كل ملف JavaScript.
// وملفات البيانات تأخذ الرقم من رابط data/local.js نفسه.
// التشغيل: node tools/release.mjs        (يزيد الرقم واحدًا)
//          node tools/release.mjs 12     (يضبطه على ١٢)
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const file = new URL('index.html', root);
let html = readFileSync(file, 'utf8');

const cur = +(html.match(/app\.js\?v=(\d+)/)?.[1] || 0);
const v = +process.argv[2] || cur + 1;

const list = [];
(function walk(dir) {
  for (const name of readdirSync(new URL(dir, root))) {
    const rel = dir + name;
    if (statSync(new URL(rel, root)).isDirectory()) walk(rel + '/');
    else if (name.endsWith('.js')) list.push(rel);
  }
})('js/');
list.sort();

const map = { imports: Object.fromEntries(list.map(f => ['./' + f, `./${f}?v=${v}`])) };
const block = `<!-- importmap:start -->\n<script type="importmap">\n${JSON.stringify(map, null, 1)}\n</script>\n<!-- importmap:end -->`;

html = html.replace(/css\/app\.css\?v=\d+/, `css/app.css?v=${v}`).replace(/js\/app\.js\?v=\d+/, `js/app.js?v=${v}`);
html = /<!-- importmap:start -->[\s\S]*<!-- importmap:end -->/.test(html)
  ? html.replace(/<!-- importmap:start -->[\s\S]*<!-- importmap:end -->/, block)
  : html.replace('<script type="module"', block + '\n<script type="module"');
writeFileSync(file, html);
console.log('version', v, 'modules', list.length);
