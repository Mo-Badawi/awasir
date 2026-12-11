// شاشة الترحيب: إنشاء حساب، أو تسجيل دخول، أو المتابعة دون حساب.
import { auth, data } from '../services/index.js';
import { esc, $, $$ } from '../lib/dom.js';

export async function render(el) {
  const map = await data.getMap().catch(() => ({ countries: [] }));
  const options = [...map.countries].sort((a, b) => a.n.localeCompare(b.n, 'ar'))
    .map(c => `<option value="${esc(c.id)}">${esc(c.n)}</option>`).join('');
  el.innerHTML = `
  <section class="welcome">
    <div class="w-hero">
      <h1>أهلًا بك في أواصر</h1>
      <p>أمة واحدة ولهجات كثيرة. هنا نلتقي كل شهر، ونتعرف على بلاد بعضنا: أكلها وعاداتها وكلماتها الغريبة.</p>
      <button class="btn gold" id="skip-top" style="margin-top:8px">تخطَّ الآن وادخل ←</button>
      <svg class="arcs" viewBox="0 0 260 200" aria-hidden="true" fill="none" stroke-linecap="round">
        <path d="M20 200C40 80 220 80 240 200" stroke="#F4B860" stroke-width="10"/>
        <path d="M60 200C76 120 184 120 200 200" stroke="#E4572E" stroke-width="10"/>
        <path d="M100 200c8-36 52-36 60 0" stroke="#7FC4D3" stroke-width="10"/>
      </svg>
    </div>
    <div class="w-body"><div class="inner">
      <div class="seg" role="tablist">
        <button type="button" class="on" data-t="signup" role="tab" aria-selected="true">حساب جديد</button>
        <button type="button" data-t="signin" role="tab" aria-selected="false">لديّ حساب</button>
      </div>

      <form id="f-signup" novalidate>
        <label for="su-name">اسمك</label>
        <input id="su-name" name="name" autocomplete="name" required placeholder="كما تحب أن يناديك الأعضاء">
        <label for="su-country">بلدك</label>
        <select id="su-country" name="country"><option value="">اختر بلدك</option>${options}</select>
        <label for="su-email">بريدك الإلكتروني</label>
        <input id="su-email" name="email" type="email" inputmode="email" autocomplete="email" dir="ltr" placeholder="name@example.com">
        <label for="su-pass">كلمة المرور</label>
        <input id="su-pass" name="password" type="password" autocomplete="new-password" dir="ltr">
        ${auth.supportsAccounts ? '' : '<p class="hint">الحسابات قيد التجهيز: نحفظ اسمك وبلدك على جهازك الآن، ولا نحفظ كلمة المرور.</p>'}
        <button class="btn block" style="margin-top:14px">إنشاء الحساب</button>
      </form>

      <form id="f-signin" hidden novalidate>
        <label for="si-email">بريدك الإلكتروني</label>
        <input id="si-email" name="email" type="email" inputmode="email" autocomplete="email" dir="ltr">
        <label for="si-pass">كلمة المرور</label>
        <input id="si-pass" name="password" type="password" autocomplete="current-password" dir="ltr">
        <button class="btn block" style="margin-top:14px">تسجيل الدخول</button>
      </form>

      <p class="msg" id="w-msg" role="alert"></p>
      <div class="or">أو</div>
      <button class="btn gold block" id="skip">تابع دون حساب</button>
      <p class="hint" style="text-align:center">يمكنك إنشاء حسابك لاحقًا من صفحتك الشخصية.</p>
    </div></div>
  </section>`;

  const msg = $('#w-msg', el);
  $$('.seg button', el).forEach(b => b.onclick = () => {
    $$('.seg button', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    $('#f-signup', el).hidden = b.dataset.t !== 'signup';
    $('#f-signin', el).hidden = b.dataset.t !== 'signin';
    msg.textContent = '';
  });

  const enter = () => { location.hash = 'home'; };
  const fail = e => { msg.textContent = e.message || 'حدث خطأ، حاول مرة أخرى.'; };

  $('#f-signup', el).onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    try { await auth.signUp(f); enter(); } catch (err) { fail(err); }
  };
  $('#f-signin', el).onsubmit = async e => {
    e.preventDefault();
    try { await auth.signIn(Object.fromEntries(new FormData(e.target))); enter(); } catch (err) { fail(err); }
  };
  const skip = async () => { await auth.continueAsGuest(); enter(); };
  $('#skip', el).onclick = skip;
  $('#skip-top', el).onclick = skip;
}
