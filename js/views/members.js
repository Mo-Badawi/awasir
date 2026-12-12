// الأعضاء والأدوار (للمشرف، مع الخادم): يجعل المشرفُ من يشاء مشرفًا أو يعيده عضوًا.
import { auth, data } from '../services/index.js';
import { esc, $, $$, num, toast } from '../lib/dom.js';
import { flagHtml } from '../lib/flag.js';
import { t, pick } from '../lib/i18n.js';
import { norm } from '../lib/text.js';
import { play } from '../lib/sound.js';
import { ratingFor, starsHtml, ratingText } from '../lib/rating.js';

export async function render(el) {
  if (!auth.isAdmin?.() || !auth.listMembers) { location.hash = 'profile'; return; }
  el.innerHTML = `<p class="loading">…</p>`;
  const [members, map, { meetings }, attendance] = await Promise.all([
    auth.listMembers(), data.getMap(), data.getMeetings(), data.getAllAttendance?.() || {},
  ]);
  // تقييم كل عضو بحضوره منذ انضمامه
  for (const m of members) m.r = ratingFor(m.uid, m.at, meetings, attendance);
  const taken = Object.keys(attendance).length;
  if (!el.isConnected) return;
  const names = Object.fromEntries(map.countries.map(c => [c.id, pick(c.n)]));
  const meId = auth.current()?.uid;
  // المشرفون أولًا ثم بالأسماء، والضيوف بلا أسماء في الآخر
  members.sort((a, b) => (b.role === 'admin') - (a.role === 'admin') || (!a.name) - (!b.name) || a.name.localeCompare(b.name));

  el.innerHTML = `
  <section class="hello" style="padding-bottom:24px"><div class="wrap">
    <h1>${esc(t('membersTitle'))}</h1>
    <p>${esc(t('membersLead'))}</p>
  </div></section>
  <div class="wrap section" style="max-width:640px">
    <div class="search"><input id="mq" type="search" placeholder="${esc(t('searchMembers'))}" aria-label="${esc(t('searchMembers'))}"></div>
    <div class="h-row"><p class="small muted" style="margin:0">${esc(t('membersCount', { n: num(members.length) }))} · ${esc(t('meetingsTaken', { n: num(taken) }))}</p>
      <div class="segs" role="radiogroup" id="msort">
        ${[['name', 'sortByName'], ['rating', 'sortByRating']].map(([v, k], i) => `<button type="button" role="radio" data-v="${v}" class="${i ? '' : 'on'}" aria-checked="${!i}">${esc(t(k))}</button>`).join('')}
      </div></div>
    <p class="hint">${esc(t('ratingHelp'))}</p>
    <div class="card" style="padding:0" id="ml"></div>
  </div>`;

  const draw = () => {
    const q = norm($('#mq', el).value.trim());
    const list = members.filter(m => !q || norm(m.name).includes(q));
    if (sort === 'rating') list.sort((a, b) => (b.r.score ?? -1) - (a.r.score ?? -1) || b.r.came - a.r.came || a.r.noShow - b.r.noShow);
    $('#ml', el).innerHTML = list.map(m => `
      <div class="mem">
        ${m.country ? flagHtml(m.country) : '<span class="flag"></span>'}
        <div class="who"><b>${esc(m.name || t('guestNoName'))}${m.uid === meId ? ` <span class="tag">${esc(t('you'))}</span>` : ''}</b>
          <span class="small muted">${esc(names[m.country] || '')}</span>
          <span class="rate">${starsHtml(m.r)}${m.r.held ? ` <span class="small muted">${esc(ratingText(m.r, num))}</span>` : ''}</span></div>
        ${m.role === 'admin' ? `<span class="badge">${esc(t('adminBadge'))}</span>` : ''}
        <button class="chip${m.role === 'admin' ? ' danger' : ''}" data-uid="${esc(m.uid)}">${esc(t(m.role === 'admin' ? 'makeMember' : 'makeAdmin'))}</button>
      </div>`).join('');
    $$('[data-uid]', el).forEach(b => b.onclick = async () => {
      const m = members.find(x => x.uid === b.dataset.uid);
      const role = m.role === 'admin' ? 'member' : 'admin';
      b.disabled = true;
      try { await auth.setRole(m.uid, role); m.role = role; play('success'); toast(t('roleChanged')); }
      catch { play('error'); toast(t('genericError')); }
      if (m.uid === meId && role !== 'admin') { location.hash = 'profile'; return; }
      draw();
    });
  };
  let sort = 'name';
  $$('#msort button', el).forEach(b => b.onclick = () => {
    sort = b.dataset.v;
    $$('#msort button', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    play('toggle'); draw();
  });
  $('#mq', el).oninput = draw;
  draw();
}
