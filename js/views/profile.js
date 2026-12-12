// حسابي: الصورة والاسم والبلد، والإعدادات (اللغة، المظهر، الصوت)، والخروج.
import { auth, data, backend } from '../services/index.js';
import { esc, $, $$, toast, num } from '../lib/dom.js';
import { t, LANGS } from '../lib/i18n.js';
import { settings } from '../lib/settings.js';
import { play } from '../lib/sound.js';
import { startTour, tourSeen } from '../lib/tour.js';
import { avatarHtml } from './shared.js';
import { ratingFor, starsHtml, ratingText } from '../lib/rating.js';
import { countryItems, pickerHtml, bindPickers } from '../lib/picker.js';

const MAX_SIDE = 256; // نصغّر الصورة لتبقى خفيفة (نحو ٢٠ ك.ب) وتصلح للحفظ في قاعدة البيانات لاحقًا

export async function render(el) {
  const u = auth.current() || {};
  const s = settings.all();
  const map = await data.getMap();
  const items = countryItems(map);
  const seg = (name, value, opts) => `<div class="segs" role="radiogroup" data-set="${name}">${opts.map(([v, label]) =>
    `<button type="button" role="radio" data-v="${esc(v)}" class="${v === value ? 'on' : ''}" aria-checked="${v === value}">${esc(label)}</button>`).join('')}</div>`;

  el.innerHTML = `
  <section class="hello" style="padding-bottom:72px"><div class="wrap">
    <h1>${esc(t('navProfile'))}</h1>
    <p>${esc(t(u.guest ? 'browsingGuest' : backend === 'local' ? 'savedOnDevice' : 'savedOnServer'))}</p>
  </div></section>
  <div class="wrap" style="max-width:560px;padding-bottom:32px">
    <div class="profile-head">
      ${avatarHtml(u)}
      <div>
        <b style="font:700 20px var(--display)">${esc(u.name || t('guest'))}</b>
        <div class="photo-actions">
          <label class="btn alt" style="margin:0;cursor:pointer">${esc(t(u.photo ? 'changePhoto' : 'addPhoto'))}
            <input type="file" id="photo" accept="image/*" hidden></label>
          ${u.photo ? `<button class="btn alt" id="rmphoto">${esc(t('removePhoto'))}</button>` : ''}
        </div>
      </div>
    </div>

    <div class="set" id="myrate" hidden></div>

    <form id="pf" class="set" novalidate>
      <h2>${esc(t('profileInfo'))}</h2>
      ${u.email ? `<label>${esc(t('email'))}</label><p class="ro" dir="ltr">${esc(u.email)}</p>` : ''}
      <label for="pn">${esc(t('yourName'))}</label><input id="pn" name="name" value="${esc(u.name || '')}" autocomplete="name">
      <label for="pc">${esc(t('yourCountry'))}</label>${pickerHtml(items, { id: 'pc', name: 'country', value: u.country, placeholder: t('searchCountry') })}
      <button class="btn block" style="margin:14px 0">${esc(t('save'))}</button>
    </form>

    <div class="set">
      <h2>${esc(t('settings'))}</h2>
      <div class="srow"><span class="lbl">${esc(t('language'))}</span>${seg('lang', s.lang, LANGS.map(l => [l.code, l.label]))}</div>
      <div class="srow"><span class="lbl">${esc(t('appearance'))}</span>${seg('theme', s.theme, [['light', t('themeLight')], ['dark', t('themeDark')], ['system', t('themeSystem')]])}</div>
      <div class="srow"><span class="lbl">${esc(t('sounds'))}<span class="sub">${esc(t('soundsSub'))}</span></span>
        <label class="switch"><input type="checkbox" id="snd" ${s.sound ? 'checked' : ''} aria-label="${esc(t('sounds'))}"><span></span></label></div>
      <div class="srow" id="volrow" ${s.sound ? '' : 'hidden'}><label class="lbl" for="vol" style="margin:0">${esc(t('volume'))}</label>
        <input type="range" id="vol" min="0" max="1" step="0.05" value="${s.volume}"></div>
      ${auth.isAdmin?.() && auth.listUsers ? `<div class="srow"><span class="lbl">${esc(t('usersMenu'))}<span class="sub">${esc(t('usersMenuSub'))}</span></span>
        <a class="btn" href="#users" id="usersbtn">${esc(t('open'))}</a></div>` : ''}
    </div>

    ${auth.isAdmin?.() ? `
    <div class="set" id="adminbox">
      <h2>${esc(t('adminArea'))} <span class="badge">${esc(t('adminBadge'))}</span></h2>
      <div class="srow"><span class="lbl">${esc(t('manageMeetings'))}<span class="sub">${esc(t('manageMeetingsSub'))}</span></span>
        <a class="btn" href="#meetings">${esc(t('open'))}</a></div>
      <div class="srow"><span class="lbl">${esc(t('membersRoles'))}<span class="sub">${esc(t('membersRolesSub'))}</span></span>
        ${auth.listMembers && backend !== 'local' ? `<a class="btn" href="#members">${esc(t('open'))}</a>` : `<span class="tag">${esc(t('afterServer'))}</span>`}</div>
      ${backend === 'local' ? `<div class="srow"><span class="lbl">${esc(t('dropAdmin'))}<span class="sub">${esc(t('dropAdminSub'))}</span></span>
        <button class="btn alt" id="dropadm">${esc(t('dropAdminBtn'))}</button></div>` : ''}
    </div>` : backend !== 'local' ? `
    <details class="set adm-login">
      <summary>${esc(t('adminLogin'))}</summary>
      <p class="small muted" style="margin:6px 0">${esc(t('adminServerSub'))}</p>
      <div class="uidrow"><code dir="ltr" id="uid">${esc(u.uid || '')}</code><button type="button" class="btn alt" id="copyuid">${esc(t('copy'))}</button></div>
    </details>` : `
    <details class="set adm-login">
      <summary>${esc(t('adminLogin'))}</summary>
      <form id="admf" novalidate style="padding-bottom:14px">
        <p class="small muted" style="margin:6px 0 0">${esc(t('adminLoginSub'))}</p>
        <label for="admc">${esc(t('adminCode'))}</label>
        <input id="admc" name="code" type="password" autocomplete="off" dir="ltr" required>
        <button class="btn block" style="margin-top:10px">${esc(t('adminUnlock'))}</button>
      </form>
    </details>`}

    <div class="set" id="helpbox">
      <h2>${esc(t('helpTitle'))}</h2>
      <a class="srow linkrow" href="#help"><span class="lbl">${esc(t('helpRow'))}<span class="sub">${esc(t('helpRowSub'))}</span></span><span aria-hidden="true">‹</span></a>
      <button class="srow linkrow" id="replay"><span class="lbl">${esc(t('tourMember'))}<span class="sub">${esc(t('tourMemberSub'))}</span></span><span aria-hidden="true">▶</span></button>
    </div>
    ${backend === 'local' ? `<p class="note" style="margin-top:16px">${esc(t('betaNote'))}</p>` : ''}
    ${u.guest ? `<a class="btn line block" style="margin-top:12px" href="#welcome">${esc(t('createAccount'))}</a>` : ''}
    <button class="btn alt block" id="out" style="margin-top:12px">${esc(t('signOut'))}</button>
  </div>`;

  bindPickers(el, items);
  // التزامي بالحضور: يظهر للأعضاء حين يكون المشرف قد أخذ الحضور في لقاء واحد على الأقل
  if (data.shared && !u.guest && data.getAllAttendance) {
    Promise.all([data.getMeetings(), data.getAllAttendance()]).then(([{ meetings }, att]) => {
      const r = ratingFor(u.uid, u.at, meetings, att);
      const box = $('#myrate', el);
      if (!box || !r.held) return;
      box.hidden = false;
      box.innerHTML = `<h2>${esc(t('myRating'))}</h2><p style="margin:0">${starsHtml(r)}</p>
        <p class="small muted" style="margin:4px 0 0">${esc(ratingText(r, num))}</p><p class="hint">${esc(t('ratingHelpMember'))}</p>`;
    }).catch(() => {});
  }
  // الإعدادات تُطبّق فورًا
  $$('[data-set]', el).forEach(g => $$('button', g).forEach(b => b.onclick = () => {
    $$('button', g).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    settings.set({ [g.dataset.set]: b.dataset.v });
    play('toggle');
  }));
  $('#snd', el).onchange = e => {
    settings.set({ sound: e.target.checked });
    $('#volrow', el).hidden = !e.target.checked;
    play('toggle');
  };
  $('#vol', el).onchange = e => { settings.set({ volume: +e.target.value }); play('success'); };

  $('#pf', el).onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const name = f.name.trim();
    try { await auth.updateProfile({ name, country: f.country }); }
    catch (err) { play('error'); toast(t(err.code === 'country-required' ? 'countryRequired' : err.code === 'name-required' ? 'nameRequired' : 'genericError')); return; }
    play('success');
    toast(t('saved'));
    render(el);
  };

  $('#photo', el).onchange = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const photo = await shrink(file);
      await auth.updateProfile({ photo });
      play('success');
      toast(t('photoSaved'));
      render(el);
    } catch {
      play('error');
      toast(t('photoError'));
    }
  };
  $('#rmphoto', el)?.addEventListener('click', async () => {
    await auth.updateProfile({ photo: '' });
    play('close');
    render(el);
  });
  $('#admf', el)?.addEventListener('submit', async e => {
    e.preventDefault();
    try {
      await auth.unlockAdmin($('#admc', el).value);
      play('success'); toast(t('adminWelcome')); await render(el);
      if (!tourSeen('admin')) setTimeout(() => startTour('admin'), 900);
    } catch { play('error'); toast(t('badAdminCode')); }
  });
  $('#replay', el).onclick = () => startTour('member');
  $('#copyuid', el)?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(u.uid); toast(t('copied')); } catch { getSelection().selectAllChildren($('#uid', el)); }
  });
  $('#dropadm', el)?.addEventListener('click', async () => { await auth.dropAdmin(); play('close'); render(el); });
  $('#out', el).onclick = async () => { await auth.signOut(); play('close'); location.hash = 'welcome'; };
}

/** يقص الصورة مربعًا من وسطها ويصغّرها، ويعيدها صورة مضمّنة بصيغة JPEG. */
async function shrink(file) {
  if (!file.type.startsWith('image/')) throw new Error('not an image');
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = url; });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const size = Math.min(MAX_SIDE, side);
    const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
    canvas.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally { URL.revokeObjectURL(url); }
}
