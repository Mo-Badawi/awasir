// نقطة انطلاق التطبيق: الموجّه، وحماية الصفحات، وشريط التنقل.
import { auth, backend } from './services/index.js';
import { route, resolve } from './lib/router.js';
import { $, $$ } from './lib/dom.js';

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
  me.textContent = u?.name ? u.name.trim()[0] : '؟';
  me.title = u?.name || 'ضيف';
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

$('#mode-badge').hidden = backend !== 'local';
paintUser(auth.current());
auth.onChange(paintUser);
addEventListener('hashchange', go);
go();
