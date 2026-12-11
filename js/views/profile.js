// صفحتي: الاسم والبلد، وإنشاء حساب، والخروج.
import { auth, data, backend } from '../services/index.js';
import { esc, $, toast } from '../lib/dom.js';

export async function render(el) {
  const u = auth.current() || {};
  const map = await data.getMap();
  const options = [...map.countries].sort((a, b) => a.n.localeCompare(b.n, 'ar'))
    .map(c => `<option value="${esc(c.id)}"${c.id === u.country ? ' selected' : ''}>${esc(c.n)}</option>`).join('');

  el.innerHTML = `
  <section class="hello" style="padding-bottom:24px"><div class="wrap">
    <h1>${u.name ? esc(u.name) : 'ضيف'}</h1>
    <p>${u.guest ? 'تتصفح دون حساب.' : 'حسابك محفوظ على هذا الجهاز.'}</p>
  </div></section>
  <div class="wrap section" style="max-width:520px">
    <form id="pf" novalidate>
      <label for="pn">اسمك</label><input id="pn" name="name" value="${esc(u.name || '')}" autocomplete="name">
      <label for="pc">بلدك</label><select id="pc" name="country"><option value="">اختر بلدك</option>${options}</select>
      <button class="btn block" style="margin-top:14px">حفظ</button>
    </form>
    ${backend === 'local' ? '<p class="note" style="margin-top:16px">نسخة تجريبية: بياناتك محفوظة على هذا الجهاز فقط. عند ربط الخادم ستُنقل إلى حسابك ويراها الجميع.</p>' : ''}
    ${u.guest ? '<a class="btn line block" style="margin-top:12px" href="#welcome">إنشاء حساب</a>' : ''}
    <button class="btn alt block" id="out" style="margin-top:12px">تسجيل الخروج</button>
  </div>`;

  $('#pf', el).onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    await auth.updateProfile({ name: f.name.trim(), country: f.country, guest: u.guest && !f.name.trim() });
    toast('حُفظت بياناتك.');
    render(el);
  };
  $('#out', el).onclick = async () => { await auth.signOut(); location.hash = 'welcome'; };
}
