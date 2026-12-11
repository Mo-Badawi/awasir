// نقطة انطلاق التطبيق: الموجّه، وحماية الصفحات، وشريط التنقل، واللغة والمظهر.
import { auth, backend } from './services/index.js';
import { route, resolve } from './lib/router.js';
import { $, $$, esc } from './lib/dom.js';
import { settings, applyTheme } from './lib/settings.js';
import { applyLang, t } from './lib/i18n.js';
import { play } from './lib/sound.js';
import { safePhoto } from './views/shared.js';

route(/^welcome$/, () => import('./views/welcome.js'));
route(/^home$/, () => import('./views/home.js'));
route(/^map$/, () => import('./views/map.js'));
route(/^map-([a-z]{2})$/, () => import('./views/map.js'));
route(/^country-([a-z]{2})$/, () => import('./views/country.js'));
route(/^dictionary$/, () => import('./views/dictionary.js'));
route(/^meetings$/, () => import('./views/meetings.js'));
route(/^profile$/, () => import('./views/profile.js'));

const outlet = $('#view');
const home = () => (auth.current() ? 'home' : 'welcome');

function paintUser(u) {
  const me = $('#me-link');
  if (safePhoto(u?.photo)) me.innerHTML = `<img src="${esc(u.photo)}" alt="">`;
  else me.textContent = u?.name ? u.name.trim()[0] : '?';
  me.title = u?.name || t('guest');
}

async function go() {
  // من لم يدخل بعد يُوجَّه إلى الترحيب، إلا إن فتح رابطًا مباشرًا لبلد أو للخريطة
  const h = location.hash.slice(1);
  const open = /^(country-|map)/.test(h);
  if (!auth.current() && h && h !== 'welcome' && !open) { location.hash = 'welcome'; return; }
  const name = await resolve(outlet, home);
  document.body.classList.toggle('bare', name === 'welcome');
  const top = (name || '').split('-')[0];
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === top || (top === 'country' && a.dataset.r === 'map')));
}

applyTheme();
applyLang();
$('#mode-badge').hidden = backend !== 'local';
paintUser(auth.current());
auth.onChange(paintUser);
// تغيير اللغة يعيد رسم الصفحة الحالية دون إعادة تحميل
settings.onChange((now, before) => {
  if (now.lang !== before.lang) { applyLang(); paintUser(auth.current()); go(); }
});
$('#nav').addEventListener('click', e => { if (e.target.closest('a')) play('tap'); });
addEventListener('hashchange', go);
go();
