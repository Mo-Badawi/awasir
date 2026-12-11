// اللقاءات: هيكل اللقاء، والبرنامج الشهري، والأرشيف. والمشرف يضيف اللقاءات ويعدّلها ويحذفها.
import { auth, data } from '../services/index.js';
import { esc, $, $$, num, toast, openDialog } from '../lib/dom.js';
import { fmtDate, fmtTime, fmtMonth, tzName, userTz, toLocalInput, fromLocalInput } from '../lib/time.js';
import { flagHtml } from '../lib/flag.js';
import { t, pick, LANGS } from '../lib/i18n.js';
import { play } from '../lib/sound.js';
import { countryItems, pickerHtml, bindPickers, setPicker } from '../lib/picker.js';
import { meetingEnded } from '../lib/union.js';
import { agendaHtml, agendaEditor, totalMin } from './agenda.js';

/** عنوان الشهر: من «ym» إن وُجد، وإلا من الحقل المترجم القديم. */
export const monthOf = m => (m.ym ? fmtMonth(m.ym) : pick(m.month));
const safeLink = u => (/^https:\/\/[^\s"'<>]+$/i.test(u || '') ? u : '');

export async function render(el) {
  const [{ agenda, meetings, edited, seeded }, map] = await Promise.all([data.getMeetings(), data.getMap()]);
  const admin = auth.isAdmin?.();
  const names = Object.fromEntries(map.countries.map(c => [c.id, pick(c.n)]));
  const now = Date.now();
  const past = meetings.filter(m => m.start && meetingEnded(m, now)).reverse();
  const upcoming = meetings.filter(m => !past.includes(m));
  const weekly = [['weekly1', 'weekly1d'], ['weekly2', 'weekly2d'], ['weekly3', 'weekly3d'], ['weekly4', 'weekly4d']];

  const tools = m => admin ? `<div class="adm-tools">
      <button class="chip" data-edit="${esc(m.id)}">${esc(t('edit'))}</button>
      <button class="chip danger" data-del="${esc(m.id)}">${esc(t('delete'))}</button></div>` : '';
  const countriesLine = m => (m.countries || []).filter(c => names[c]).length
    ? `<div class="small">${esc(t('myCountrySegment'))}: ${m.countries.filter(c => names[c]).map(c => `${flagHtml(c)} ${esc(names[c])}`).join(' · ')}</div>` : '';
  // البلدان المشاركة: أعلام فقط، مع أسمائها عند التمرير
  const joinedLine = m => (m.joined || []).filter(c => names[c]).length
    ? `<div class="small joined">${esc(t('joinedCountries'))}: ${m.joined.filter(c => names[c]).map(c => `<span title="${esc(names[c])}">${flagHtml(c)}</span>`).join('')}</div>` : '';

  el.innerHTML = `
  <section class="hello" style="padding-bottom:24px"><div class="wrap">
    <h1>${esc(t('navMeetings'))}</h1>
    <p>${esc(t('meetingsLead'))}</p>
  </div></section>
  <div class="wrap section">
    ${admin ? `
    <div class="admbar card">
      <div><span class="badge">${esc(t('adminBadge'))}</span>
        <p class="small muted" style="margin:6px 0 0">${esc(t(data.shared ? 'adminShared' : 'adminLocal'))}</p></div>
      <div class="adm-actions">
        ${seeded === false ? `<button class="btn gold" id="seed">${esc(t('seedMeetings'))}</button>` : ''}
        <button class="btn" id="new">＋ ${esc(t('newMeeting'))}</button>
        ${data.shared ? '' : `<button class="btn alt" id="export">${esc(t('exportMeetings'))}</button>`}
        ${edited && !data.shared ? `<button class="btn line" id="reset">${esc(t('resetMeetings'))}</button>` : ''}
      </div>
    </div>` : ''}

    <h2>${esc(t('program'))}</h2>
    <div class="program">${upcoming.length ? upcoming.map(m => `
      <div class="row">
        <span class="mo">${esc(monthOf(m))}</span>
        <div><b>${esc(pick(m.title))}</b>
          ${m.start ? `<div class="small">${esc(t('dateAtTime', { date: fmtDate(m.start), time: fmtTime(m.start) }))} <span class="muted">(${esc(tzName(m.start))})</span> ${m.status === 'proposed' ? `<span class="status">${esc(t('proposed'))}</span>` : `<span class="status ok">${esc(t('confirmed'))}</span>`}</div>` : `<div class="small muted">${esc(t('dateLater'))}</div>`}
          ${m.desc ? `<div class="small muted">${esc(pick(m.desc))}</div>` : ''}
          ${countriesLine(m)}${joinedLine(m)}
          ${m.agenda?.length ? `<details class="m-agenda"><summary>${esc(t('thisAgenda', { n: num(totalMin(m.agenda)) }))}</summary>${agendaHtml(m.agenda)}</details>` : ''}
          ${safeLink(m.link) ? `<a class="small" href="${esc(safeLink(m.link))}" target="_blank" rel="noopener">${esc(t('joinLink'))} ↗</a>` : ''}
          ${tools(m)}
        </div>
      </div>`).join('') : `<p class="note">${esc(t('noMeeting'))}</p>`}</div>

    <h2 style="margin-top:32px">${esc(t('archive'))}</h2>
    ${past.length ? `<div class="list">${past.map(m => `<div class="item"><h3>${esc(pick(m.title))}</h3><div class="meta">${esc(fmtDate(m.start))}</div><p style="margin:0">${esc(pick(m.summary) || t('noSummary'))}</p>${countriesLine(m)}${joinedLine(m)}${tools(m)}</div>`).join('')}</div>`
      : `<p class="note">${esc(t('archiveEmpty'))}</p>`}

    <div class="h-row" style="margin-top:32px"><h2>${esc(t('howItGoes'))}</h2>
      ${admin ? `<button class="chip" id="editAgenda">${esc(t('editAgenda'))}</button>` : ''}</div>
    <p class="small muted" style="margin-top:0">${esc(t('agendaDefaultNote'))}</p>
    ${agendaHtml(agenda)}

    <h2 style="margin-top:32px">${esc(t('weeklyTitle'))}</h2>
    <div class="grid">${weekly.map(([h, d]) => `<div class="item"><h3>${esc(t(h))}</h3><p style="margin:0">${esc(t(d))}</p></div>`).join('')}</div>
  </div>`;

  if (!admin) return;
  const again = () => render(el);
  const byId = Object.fromEntries(meetings.map(m => [m.id, m]));
  $('#new', el).onclick = () => editor(null, map, agenda, again);
  $$('[data-edit]', el).forEach(b => b.onclick = () => editor(byId[b.dataset.edit], map, agenda, again));
  $('#editAgenda', el).onclick = () => {
    const d = openDialog(t('editAgenda'), `<p class="hint">${esc(t('agendaDefaultHelp'))}</p><div id="ag"></div>
      <p class="msg" id="agmsg" role="alert"></p>
      <div class="adm-actions" style="margin-top:12px"><button class="btn" id="agsave">${esc(t('save'))}</button><button class="btn alt" id="agx">${esc(t('cancel'))}</button></div>`);
    d.classList.add('wide');
    const ed = agendaEditor($('#ag', d), agenda);
    $('#agx', d).onclick = () => d.close();
    $('#agsave', d).onclick = async () => {
      const r = ed.get();
      if (r.error) { play('error'); $('#agmsg', d).textContent = r.error; return; }
      await data.saveAgenda(r.list);
      play('success'); toast(t('agendaSaved')); d.close(); again();
    };
  };
  $$('[data-del]', el).forEach(b => b.onclick = () => confirmDelete(byId[b.dataset.del], again));
  const sd = $('#seed', el);
  if (sd) sd.onclick = () => confirmBox(t('seedConfirm'), t('seedMeetings'), async () => {
    await data.seedMeetings(); toast(t('seedDone')); again();
  });
  const ex = $('#export', el);
  if (ex) ex.onclick = async () => {
    const blob = new Blob([await data.exportMeetings()], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'meetings.json' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    play('success'); toast(t('exported'));
  };
  const rs = $('#reset', el);
  if (rs) rs.onclick = () => confirmBox(t('resetConfirm'), t('resetMeetings'), async () => { await data.resetMeetings(); again(); });
}

/** نافذة تأكيد صغيرة. */
function confirmBox(text, okLabel, onOk) {
  const d = openDialog(t('areYouSure'), `<p>${esc(text)}</p>
    <div class="adm-actions"><button class="btn danger" id="ok">${esc(okLabel)}</button><button class="btn alt" id="no">${esc(t('cancel'))}</button></div>`);
  $('#no', d).onclick = () => d.close();
  $('#ok', d).onclick = async () => { await onOk(); d.close(); play('close'); };
}

function confirmDelete(m, done) {
  confirmBox(t('deleteMeetingConfirm', { title: pick(m.title) }), t('delete'), async () => {
    await data.deleteMeeting(m.id); toast(t('meetingDeleted')); done();
  });
}

/** نموذج إضافة لقاء أو تعديله. */
function editor(m, map, baseAgenda, done) {
  const items = countryItems(map);
  const v = m || { durationMin: 90, status: 'proposed', countries: [] };
  const tr3 = (field, label, area, required) => `
    <fieldset class="tri"><legend>${esc(label)}</legend>
      ${LANGS.map(l => `<label class="sub">${esc(l.label)}${l.code === 'ar' && required ? ' *' : ''}
        ${area ? `<textarea name="${field}.${l.code}" lang="${l.code}" dir="${l.code === 'ar' ? 'rtl' : 'ltr'}" maxlength="600">${esc(v[field]?.[l.code] || '')}</textarea>`
          : `<input name="${field}.${l.code}" lang="${l.code}" dir="${l.code === 'ar' ? 'rtl' : 'ltr'}" maxlength="120" value="${esc(v[field]?.[l.code] || '')}"${l.code === 'ar' && required ? ' required' : ''}>`}
      </label>`).join('')}
    </fieldset>`;
  const d = openDialog(t(m ? 'editMeeting' : 'newMeeting'), `
    <form id="mf" class="mform" novalidate>
      ${tr3('title', t('meetingTitle'), false, true)}
      <label>${esc(t('meetingWhen'))}<input type="datetime-local" name="start" value="${esc(toLocalInput(v.start))}"></label>
      <p class="hint">${esc(t('meetingWhenHint', { tz: userTz() }))}</p>
      <div class="two">
        <label>${esc(t('meetingMonth'))}<input type="month" name="ym" value="${esc(v.ym || toLocalInput(v.start).slice(0, 7))}"></label>
        <label>${esc(t('meetingDuration'))}<input type="number" name="durationMin" min="15" max="300" step="5" value="${esc(v.durationMin || 90)}"></label>
      </div>
      <label>${esc(t('meetingStatus'))}</label>
      <div class="segs" role="radiogroup" id="st">
        ${['proposed', 'confirmed'].map(s => `<button type="button" role="radio" data-v="${s}" class="${v.status === s ? 'on' : ''}" aria-checked="${v.status === s}">${esc(t(s))}</button>`).join('')}
      </div>
      <label>${esc(t('meetingLink'))}<input type="url" name="link" dir="ltr" placeholder="https://…" value="${esc(v.link || '')}"></label>
      <label>${esc(t('myCountrySegment'))}</label>
      <div class="two">
        ${pickerHtml(items, { name: 'c1', value: v.countries?.[0], placeholder: t('firstCountry') })}
        ${pickerHtml(items, { name: 'c2', value: v.countries?.[1], placeholder: t('secondCountry') })}
      </div>
      <label>${esc(t('joinedCountries'))}</label>
      <p class="hint">${esc(t('joinedHint'))}</p>
      <div class="chips joined-edit" id="jl"></div>
      <div class="jrow" id="jbox">${pickerHtml(items, { placeholder: t('addCountry') })}
        ${m?.id ? `<button type="button" class="btn line" id="fromrsvp">${esc(t('fromAttendees'))}</button>` : ''}</div>
      ${tr3('desc', t('meetingDesc'), true)}
      <label>${esc(t('agendaOfMeeting'))}</label>
      <div class="segs" role="radiogroup" id="agmode">
        ${['default', 'custom'].map(s => `<button type="button" role="radio" data-v="${s}" class="${(m?.agenda ? 'custom' : 'default') === s ? 'on' : ''}" aria-checked="${(m?.agenda ? 'custom' : 'default') === s}">${esc(t(s === 'default' ? 'agendaUseDefault' : 'agendaCustom'))}</button>`).join('')}
      </div>
      <div id="agbox" class="agbox"${m?.agenda ? '' : ' hidden'}></div>
      <details${v.summary ? ' open' : ''}><summary>${esc(t('meetingSummary'))}</summary>${tr3('summary', t('meetingSummaryHint'), true)}</details>
      <p class="msg" id="mmsg" role="alert"></p>
      <div class="adm-actions" style="margin-top:12px"><button class="btn">${esc(t('save'))}</button><button type="button" class="btn alt" id="cx">${esc(t('cancel'))}</button></div>
    </form>`);
  d.classList.add('wide');
  // البلدان المشاركة: تُضاف من القائمة أو من سجلات الحضور، وتُحذف بالضغط عليها
  const names = Object.fromEntries(items.map(i => [i.id, i.label]));
  let joined = [...(v.joined || [])];
  const paintJoined = () => {
    $('#jl', d).innerHTML = joined.map(c => `<button type="button" class="chip on" data-j="${esc(c)}" aria-label="${esc(t('remove'))}: ${esc(names[c] || c)}">${flagHtml(c)}${esc(names[c] || c)} ×</button>`).join('');
    $$('[data-j]', d).forEach(b => b.onclick = () => { joined = joined.filter(x => x !== b.dataset.j); play('close'); paintJoined(); });
  };
  const addJoined = list => { for (const c of list) if (c && !joined.includes(c)) joined.push(c); paintJoined(); };
  paintJoined();
  bindPickers($('#jbox', d), items, id => { addJoined([id]); play('tap'); setTimeout(() => setPicker($('#jbox .picker', d), ''), 0); });
  const fr = $('#fromrsvp', d);
  if (fr) fr.onclick = async () => {
    const list = await data.getAttendeeCountries?.(m.id) || [];
    if (!list.length) { toast(t('noAttendees')); return; }
    addJoined(list); play('success');
  };
  bindPickers(d, items);
  // سير هذا اللقاء: الافتراضي، أو نسخة منه يعدّلها المشرف (مثلًا بلا فقرة تعارف)
  let agMode = m?.agenda ? 'custom' : 'default', agEd = null;
  const agBox = $('#agbox', d);
  const showAg = () => {
    agBox.hidden = agMode !== 'custom';
    if (agMode === 'custom' && !agEd) agEd = agendaEditor(agBox, m?.agenda || baseAgenda);
  };
  showAg();
  $$('#agmode button', d).forEach(b => b.onclick = () => {
    agMode = b.dataset.v;
    $$('#agmode button', d).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    play('toggle'); showAg();
  });
  let status = v.status || 'proposed';
  $$('#st button', d).forEach(b => b.onclick = () => {
    status = b.dataset.v;
    $$('#st button', d).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    play('toggle');
  });
  $('#cx', d).onclick = () => d.close();
  // الشهر يتبع الموعد تلقائيًا
  $('[name=start]', d).oninput = e => { if (e.target.value) $('[name=ym]', d).value = e.target.value.slice(0, 7); };
  $('#mf', d).onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const tri = k => {
      const o = {};
      for (const l of LANGS) { const s = (f[`${k}.${l.code}`] || '').trim(); if (s) o[l.code] = s; }
      return Object.keys(o).length ? o : undefined;
    };
    const title = tri('title');
    const msg = $('#mmsg', d);
    if (!title?.ar) { play('error'); msg.textContent = t('needTitle'); return; }
    if (!f.ym && !f.start) { play('error'); msg.textContent = t('needMonth'); return; }
    if (f.link && !safeLink(f.link.trim())) { play('error'); msg.textContent = t('badLink'); return; }
    let agendaList;
    if (agMode === 'custom') {
      const r = agEd.get();
      if (r.error) { play('error'); msg.textContent = r.error; return; }
      agendaList = r.list;
    }
    const start = fromLocalInput(f.start);
    const out = {
      ...(m?.id ? { id: m.id } : {}),
      ym: start ? toLocalInput(start).slice(0, 7) : f.ym,
      title, desc: tri('desc'), summary: tri('summary'),
      start: start || undefined,
      durationMin: Math.min(300, Math.max(15, +f.durationMin || 90)),
      status, link: f.link?.trim() || undefined,
      countries: [f.c1, f.c2].filter(Boolean),
      joined: joined.length ? joined : undefined,
      agenda: agendaList,
    };
    for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
    await data.saveMeeting(out);
    play('success');
    toast(t('meetingSaved'));
    d.close();
    done();
  };
}
