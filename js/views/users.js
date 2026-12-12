// المستخدمون (للمشرف العام، مع الخادم): كل الحسابات بأسمائها وبلدانها وبريدها وأدوارها،
// مع البحث والتصفية (الناقص والمكرر المحتمل)، والتعديل والحذف وإرسال رابط تعيين كلمة المرور دون الرجوع إلى صاحب الحساب.
// الصلاحيات تفرضها firestore.rules (config/super)، والواجهة تعرض فقط.
import { auth, data } from '../services/index.js';
import { esc, $, $$, num, toast, openDialog } from '../lib/dom.js';
import { flagHtml } from '../lib/flag.js';
import { t, pick, locale } from '../lib/i18n.js';
import { norm } from '../lib/text.js';
import { play } from '../lib/sound.js';
import { countryItems, pickerHtml, bindPickers } from '../lib/picker.js';
import { avatarHtml } from './shared.js';

const CODE = /^[A-Z]{2}$/;

export async function render(el) {
  if (!auth.isAdmin?.() || !auth.listUsers) { location.hash = 'profile'; return; }
  const head = `<section class="hello" style="padding-bottom:24px"><div class="wrap">
    <h1>${esc(t('usersTitle'))}</h1><p>${esc(t('usersLead'))}</p></div></section>`;

  // لم يُطالَب بالإشراف العام بعد: يطالب به هذا المشرف مرة واحدة
  if (!auth.isSuper()) {
    el.innerHTML = head + `<div class="wrap section" style="max-width:560px"><div class="card">
      ${auth.superClaimed()
        ? `<p style="margin:0">${esc(t('superOnly'))}</p>`
        : `<h2 style="margin-top:0">${esc(t('superClaimTitle'))}</h2><p>${esc(t('superClaimLead'))}</p>
           <button class="btn" id="claim">${esc(t('superClaimBtn'))}</button><p class="msg" id="cmsg" role="alert"></p>`}
    </div></div>`;
    $('#claim', el)?.addEventListener('click', async () => {
      try { await auth.claimSuper(); play('success'); toast(t('superClaimed')); render(el); }
      catch (e) { play('error'); $('#cmsg', el).textContent = t(e.code === 'denied' ? 'rulesNotPublished' : 'genericError'); }
    });
    return;
  }

  el.innerHTML = head + `<p class="loading">…</p>`;
  let users, removed, map;
  try { [{ users, removed }, map] = await Promise.all([auth.listUsers(), data.getMap()]); }
  catch (e) {
    if (!el.isConnected) return;
    el.innerHTML = head + `<div class="wrap section"><p class="msg">${esc(t(e.code === 'denied' ? 'rulesNotPublished' : 'genericError'))}</p></div>`;
    return;
  }
  if (!el.isConnected) return;
  const names = Object.fromEntries(map.countries.map(c => [c.id, pick(c.n)]));
  const items = countryItems(map);
  const meId = auth.current()?.uid;
  const dateFmt = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' });

  // الناقص: بلا اسم أو بلد أو بريد مسجّل. والمكرر المحتمل: الاسم نفسه بعد التطبيع عند أكثر من حساب
  const mark = () => {
    const byName = {};
    for (const u of users) if (u.name) (byName[norm(u.name)] ||= []).push(u);
    for (const u of users) {
      u.incomplete = !u.name || !CODE.test(u.country) || u.guest;
      u.dup = !!u.name && byName[norm(u.name)].length > 1;
    }
  };
  mark();

  const FILTERS = [['all', 'filterAll'], ['dup', 'filterDup'], ['incomplete', 'filterIncomplete'], ['noemail', 'filterNoEmail'], ['admin', 'filterAdmins']];
  el.innerHTML = head + `
  <div class="wrap section" style="max-width:720px">
    <div class="ustats" id="ust"></div>
    <div class="search"><input id="uq" type="search" placeholder="${esc(t('searchUsers'))}" aria-label="${esc(t('searchUsers'))}"></div>
    <div class="chips" id="uf" role="radiogroup">${FILTERS.map(([v, k], i) =>
      `<button type="button" class="chip${i ? '' : ' on'}" role="radio" aria-checked="${!i}" data-v="${v}">${esc(t(k))}</button>`).join('')}</div>
    <p class="hint">${esc(t('usersHelp'))}</p>
    <div class="card" style="padding:0" id="ul"></div>
    <div id="urm"></div>
  </div>`;

  let filter = 'all';
  const draw = () => {
    const q = norm($('#uq', el).value.trim());
    const counts = { all: users.length, dup: users.filter(u => u.dup).length, incomplete: users.filter(u => u.incomplete).length,
      noemail: users.filter(u => !u.emails.length).length, admin: users.filter(u => u.role === 'admin').length };
    $('#ust', el).innerHTML = [['usersCount', counts.all], ['dupCount', counts.dup], ['incompleteCount', counts.incomplete], ['removedCount', removed.length]]
      .map(([k, n]) => `<div><b>${num(n)}</b><span>${esc(t(k))}</span></div>`).join('');
    const list = users.filter(u => (filter === 'all' || (filter === 'admin' ? u.role === 'admin' : filter === 'noemail' ? !u.emails.length : u[filter]))
      && (!q || norm(`${u.name} ${u.emails.join(' ')} ${names[u.country] || ''} ${u.country}`).includes(q)))
      .sort((a, b) => (b.dup - a.dup) || norm(a.name).localeCompare(norm(b.name)) || a.at.localeCompare(b.at));
    $('#ul', el).innerHTML = list.length ? list.map(u => `
      <div class="urow" data-uid="${esc(u.uid)}">
        ${avatarHtml(u, 'avatar sm')}
        <div class="who">
          <b>${esc(u.name || t('guestNoName'))}${u.uid === meId ? ` <span class="tag">${esc(t('you'))}</span>` : ''}</b>
          <span class="small">${u.country ? flagHtml(u.country) + ' ' + esc(names[u.country] || u.country) : `<span class="muted">${esc(t('noCountry'))}</span>`}</span>
          <span class="small" dir="ltr">${u.emails.length ? esc(u.emails.join(', ')) : `<span class="muted" dir="auto">${esc(t('noEmailYet'))}</span>`}</span>
          <span class="tags">
            ${u.role === 'admin' ? `<span class="badge">${esc(t('adminBadge'))}</span>` : ''}
            ${u.dup ? `<span class="badge warn">${esc(t('dupBadge'))}</span>` : ''}
            ${u.incomplete ? `<span class="badge soft">${esc(t('incompleteBadge'))}</span>` : ''}
            ${u.at ? `<span class="small muted">${esc(t('joinedOn', { d: dateFmt.format(new Date(u.at)) }))}</span>` : ''}
          </span>
        </div>
        <div class="uacts">
          <button class="chip" data-a="edit">${esc(t('edit'))}</button>
          ${u.emails.length ? `<button class="chip" data-a="reset">${esc(t('sendReset'))}</button>` : ''}
          ${u.uid === meId ? '' : `<button class="chip danger" data-a="del">${esc(t('delete'))}</button>`}
        </div>
      </div>`).join('') : `<p class="empty" style="padding:16px">${esc(t('noMatch'))}</p>`;
    $('#urm', el).innerHTML = removed.length ? `<details class="set" style="margin-top:16px"><summary>${esc(t('removedTitle', { n: num(removed.length) }))}</summary>
      <p class="hint">${esc(t('removedHelp'))}</p>
      ${removed.map(id => `<div class="srow"><code dir="ltr">${esc(id)}</code><button class="chip" data-restore="${esc(id)}">${esc(t('restore'))}</button></div>`).join('')}</details>` : '';
  };

  $('#ul', el).onclick = e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const u = users.find(x => x.uid === b.closest('[data-uid]').dataset.uid);
    if (b.dataset.a === 'edit') edit(u);
    else if (b.dataset.a === 'reset') reset(u);
    else if (b.dataset.a === 'del') del(u);
  };
  $('#urm', el).onclick = async e => {
    const id = e.target.closest('[data-restore]')?.dataset.restore;
    if (!id) return;
    try { await auth.adminRestoreUser(id); removed = removed.filter(x => x !== id); play('success'); toast(t('restored')); draw(); }
    catch { play('error'); toast(t('genericError')); }
  };

  function edit(u) {
    const d = openDialog(t('editUser'), `
      <form id="uf2" novalidate>
        ${u.emails.length ? `<label>${esc(t('email'))}</label><p class="ro" dir="ltr">${esc(u.emails.join(', '))}</p>` : ''}
        <label for="un">${esc(t('yourName'))}</label><input id="un" name="name" maxlength="60" value="${esc(u.name)}" required>
        <label for="uc">${esc(t('yourCountry'))}</label>${pickerHtml(items, { id: 'uc', name: 'country', value: u.country, placeholder: t('searchCountry') })}
        <label>${esc(t('role'))}</label>
        <div class="segs" role="radiogroup" id="urole">${[['member', 'roleMember'], ['admin', 'adminBadge']].map(([v, k]) =>
          `<button type="button" role="radio" data-v="${v}" class="${u.role === v ? 'on' : ''}" aria-checked="${u.role === v}" ${u.uid === meId ? 'disabled' : ''}>${esc(t(k))}</button>`).join('')}</div>
        ${u.photo ? `<label class="check"><input type="checkbox" name="rmphoto"> ${esc(t('removePhoto'))}</label>` : ''}
        <p class="hint">${esc(t('emailChangeNote'))}</p>
        <p class="msg" id="umsg" role="alert"></p>
        <div class="adm-actions"><button class="btn">${esc(t('save'))}</button><button type="button" class="btn alt" id="ux">${esc(t('cancel'))}</button></div>
      </form>`);
    bindPickers(d, items);
    let role = u.role;
    $$('#urole button', d).forEach(b => b.onclick = () => {
      role = b.dataset.v;
      $$('#urole button', d).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    });
    $('#ux', d).onclick = () => d.close();
    $('#uf2', d).onsubmit = async e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      const patch = { name: f.name, country: f.country, role, ...(f.rmphoto ? { photo: '' } : {}) };
      try {
        await auth.adminUpdateUser(u.uid, patch);
        Object.assign(u, { name: f.name.trim(), country: f.country, role, guest: false }, f.rmphoto ? { photo: '' } : {});
        mark(); play('success'); toast(t('saved')); d.close(); draw();
      } catch (err) {
        play('error');
        $('#umsg', d).textContent = t({ 'name-required': 'nameRequired', 'country-required': 'countryRequired', denied: 'rulesNotPublished' }[err.code] || 'genericError');
      }
    };
  }

  async function reset(u) {
    try { await auth.resetPassword(u.emails[0]); play('success'); toast(t('resetSentTo', { email: u.emails[0] })); }
    catch { play('error'); toast(t('genericError')); }
  }

  function del(u) {
    const d = openDialog(t('areYouSure'), `<p>${esc(t('deleteUserText', { name: u.name || t('guestNoName') }))}</p>
      <p class="hint">${esc(t('deleteUserNote'))}</p>
      <div class="adm-actions"><button class="btn danger" id="ok">${esc(t('deleteUser'))}</button><button class="btn alt" id="no">${esc(t('cancel'))}</button></div>`);
    $('#no', d).onclick = () => d.close();
    $('#ok', d).onclick = async () => {
      $('#ok', d).disabled = true;
      try {
        await auth.adminDeleteUser(u.uid, u.emails);
        users = users.filter(x => x !== u); removed = [...removed, u.uid];
        mark(); play('close'); toast(t('userDeleted')); d.close(); draw();
      } catch (err) { play('error'); toast(t(err.code === 'denied' ? 'rulesNotPublished' : 'genericError')); d.close(); }
    };
  }

  $$('#uf .chip', el).forEach(b => b.onclick = () => {
    filter = b.dataset.v;
    $$('#uf .chip', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    play('toggle'); draw();
  });
  $('#uq', el).oninput = draw;
  draw();
}
