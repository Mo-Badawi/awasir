// شاشة الترحيب: إنشاء حساب (الاسم والبلد والبريد وكلمة المرور كلها إلزامية) أو تسجيل دخول، مع اختيار اللغة.
// ومن كان حسابه ناقصًا (ضيف قديم، أو ملف بلا اسم أو بلد) يراها في وضع «أكمل حسابك» ولا يدخل قبل إكماله.
import { auth, data } from '../services/index.js';
import { esc, $, $$ } from '../lib/dom.js';
import { t, lang, LANGS } from '../lib/i18n.js';
import { settings } from '../lib/settings.js';
import { play } from '../lib/sound.js';
import { countryItems, pickerHtml, bindPickers } from '../lib/picker.js';

// رموز أخطاء الحسابات ← نصوص الواجهة
const ERRORS = {
  'backend-unavailable': 'signInPending', 'name-required': 'nameRequired', 'email-in-use': 'emailInUse',
  'bad-credentials': 'badCredentials', 'weak-password': 'weakPassword', 'bad-email': 'badEmail',
  'password-required': 'passwordRequired', network: 'networkError', 'too-many': 'tooMany',
  'country-required': 'countryRequired', removed: 'accountRemoved',
};
const req = label => `${esc(label)} <span class="req" aria-hidden="true">*</span>`;

export async function render(el) {
  const map = await data.getMap().catch(() => ({ countries: [] }));
  const items = countryItems(map);
  const me = auth.current();
  // ناقص: ضيف قديم يُكمل بالبريد (يُربط دخوله فلا يضيع شيء)، أو صاحب بريد يُكمل الاسم والبلد فقط
  const fixGuest = !!me?.incomplete && me.guest;
  const fixInfo = !!me?.incomplete && !me.guest;
  const notice = auth.takeNotice?.();
  el.innerHTML = `
  <section class="welcome">
    <div class="w-hero">
      <div class="segs langs" role="group" aria-label="${esc(t('language'))}">
        ${LANGS.map(l => `<button type="button" data-l="${l.code}" class="${l.code === lang() ? 'on' : ''}" lang="${l.code}">${esc(l.label)}</button>`).join('')}
      </div>
      <img class="w-logo" src="assets/icons/icon-192.png?v=19" width="96" height="96" alt="${esc(t('appName'))}">
      <h1>${esc(t(me?.incomplete ? 'completeTitle' : 'welcomeTitle'))}</h1>
      <p>${esc(t(fixGuest ? 'completeGuestLead' : fixInfo ? 'completeInfoLead' : 'welcomeLead'))}</p>
      <svg class="arcs" viewBox="0 0 260 200" aria-hidden="true" fill="none" stroke-linecap="round">
        <path d="M20 200C40 80 220 80 240 200" stroke="#FFC23D" stroke-width="10"/>
        <path d="M60 200C76 120 184 120 200 200" stroke="#FF6B5B" stroke-width="10"/>
        <path d="M100 200c8-36 52-36 60 0" stroke="#FFFFFF" stroke-width="10"/>
      </svg>
    </div>
    <div class="w-body"><div class="inner">
      <div class="seg" role="tablist" ${fixInfo ? 'hidden' : ''}>
        <button type="button" class="on" data-t="signup" role="tab" aria-selected="true">${esc(t('newAccount'))}</button>
        <button type="button" data-t="signin" role="tab" aria-selected="false">${esc(t('haveAccount'))}</button>
      </div>

      <form id="f-signup" novalidate>
        <p class="hint" style="margin-top:0">${esc(t('allRequired'))}</p>
        <label for="su-name">${req(t('yourName'))}</label>
        <input id="su-name" name="name" autocomplete="name" required maxlength="60" value="${esc(me?.name || '')}" placeholder="${esc(t('namePlaceholder'))}">
        <label for="su-country">${req(t('yourCountry'))}</label>
        ${pickerHtml(items, { id: 'su-country', name: 'country', value: me?.country || '', placeholder: t('searchCountry') })}
        ${fixInfo ? `<label>${esc(t('email'))}</label><p class="ro" dir="ltr">${esc(me.email)}</p>` : `
        <label for="su-email">${req(t('email'))}</label>
        <input id="su-email" name="email" type="email" inputmode="email" autocomplete="email" dir="ltr" required placeholder="name@example.com">
        <label for="su-pass">${req(t('password'))}</label>
        <input id="su-pass" name="password" type="password" autocomplete="new-password" dir="ltr" required minlength="6">
        <p class="hint">${esc(t('passwordHint'))}</p>`}
        <button class="btn block" style="margin-top:14px">${esc(t(fixInfo ? 'saveAndEnter' : me?.incomplete ? 'completeAccount' : 'createAccount'))}</button>
      </form>

      <form id="f-signin" hidden novalidate>
        <label for="si-email">${esc(t('email'))}</label>
        <input id="si-email" name="email" type="email" inputmode="email" autocomplete="email" dir="ltr">
        <label for="si-pass">${esc(t('password'))}</label>
        <input id="si-pass" name="password" type="password" autocomplete="current-password" dir="ltr">
        <button class="btn block" style="margin-top:14px">${esc(t('signIn'))}</button>
        ${auth.resetPassword ? `<button type="button" class="linkbtn" id="forgot">${esc(t('forgotPassword'))}</button>` : ''}
      </form>

      <p class="msg" id="w-msg" role="alert">${notice && ERRORS[notice] ? esc(t(ERRORS[notice])) : ''}</p>
      ${me?.incomplete ? `<button type="button" class="linkbtn" id="w-out">${esc(t('signOut'))}</button>` : ''}
    </div></div>
  </section>`;

  bindPickers(el, items);
  const msg = $('#w-msg', el);
  $$('.langs [data-l]', el).forEach(b => b.onclick = () => { play('toggle'); settings.set({ lang: b.dataset.l }); });
  $$('.seg button', el).forEach(b => b.onclick = () => {
    play('tap');
    $$('.seg button', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    $('#f-signup', el).hidden = b.dataset.t !== 'signup';
    $('#f-signin', el).hidden = b.dataset.t !== 'signin';
    msg.textContent = '';
  });

  const enter = () => { play('success'); location.hash = 'home'; };
  const fail = e => {
    play('error');
    msg.textContent = t(ERRORS[e.code] || 'genericError');
  };
  $('#forgot', el)?.addEventListener('click', async () => {
    try { await auth.resetPassword($('#si-email', el).value); play('success'); msg.textContent = t('resetSent'); } catch (err) { fail(err); }
  });

  $('#f-signup', el).onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    try { await (fixInfo ? auth.completeProfile(f) : auth.signUp(f)); enter(); } catch (err) { fail(err); }
  };
  $('#f-signin', el).onsubmit = async e => {
    e.preventDefault();
    try { await auth.signIn(Object.fromEntries(new FormData(e.target))); enter(); } catch (err) { fail(err); }
  };
  $('#w-out', el)?.addEventListener('click', async () => { await auth.signOut(); play('close'); render(el); });
}
