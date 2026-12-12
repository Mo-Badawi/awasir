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
import { norm } from '../lib/text.js';
import { PLATFORMS, platformOf, detectPlatform, validFor, jitsiLink, platformName } from '../lib/platform.js';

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
      ${m.start ? `<button class="chip gold" data-att="${esc(m.id)}">${esc(t('attendanceBtn'))}<span data-cnt="${esc(m.id)}"></span></button>` : ''}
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
          ${safeLink(m.link) ? `<a class="small" href="${esc(safeLink(m.link))}" target="_blank" rel="noopener">${esc(platformName(m) ? t('joinVia', { p: platformName(m) }) : t('joinLink'))} ↗</a>` : ''}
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
  $$('[data-att]', el).forEach(b => b.onclick = () => attendanceDialog(byId[b.dataset.att], names));
  // عدد من سجّلوا «سأحضر» على زر الحضور (مع الخادم)
  $$('[data-cnt]', el).forEach(async s => {
    const n = await data.getAttendeeCount?.(s.dataset.cnt).catch(() => null);
    if (n != null) s.textContent = ` (${num(n)})`;
  });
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
  let plat = v.platform || (v.link ? detectPlatform(v.link) : 'zoom');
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
      <label>${esc(t('meetingPlatform'))}</label>
      <div class="segs" role="radiogroup" id="plat">
        ${PLATFORMS.map(p => `<button type="button" role="radio" data-v="${p.id}" class="${plat === p.id ? 'on' : ''}" aria-checked="${plat === p.id}">${esc(p.name || t('otherPlatform'))}</button>`).join('')}
      </div>
      <p class="hint" id="phint"></p>
      <div class="jrow"><a class="btn line" id="pcreate" target="_blank" rel="noopener" hidden></a>
        <button type="button" class="btn line" id="pgen" hidden>${esc(t('generateLink'))}</button></div>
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
    // الأولوية للحضور الفعلي إن أخذه المشرف، وإلا فبلدان من سجّلوا «سأحضر»
    const list = await attendedCountries(m.id);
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
  // المنصة: زووم وميت يُنشأ اللقاء في حساب المشرف ثم يُلصق الرابط، وجيتسي يولّد رابطًا هنا مباشرة
  const linkIn = $('[name=link]', d);
  const paintPlat = () => {
    const p = platformOf(plat);
    $('#phint', d).textContent = t('platformHint_' + plat);
    const c = $('#pcreate', d);
    c.hidden = !p.create;
    if (p.create) { c.href = p.create; c.textContent = t('createOn', { p: p.name }) + ' ↗'; }
    $('#pgen', d).hidden = plat !== 'jitsi';
    linkIn.placeholder = { zoom: 'https://zoom.us/j/…', meet: 'https://meet.google.com/abc-defg-hij', jitsi: 'https://meet.jit.si/…' }[plat] || 'https://…';
  };
  paintPlat();
  $$('#plat button', d).forEach(b => b.onclick = () => {
    plat = b.dataset.v;
    $$('#plat button', d).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    play('toggle'); paintPlat();
  });
  $('#pgen', d).onclick = () => {
    linkIn.value = jitsiLink($('[name=ym]', d).value);
    play('success'); toast(t('linkGenerated'));
  };
  // لصق رابط يختار منصته تلقائيًا
  linkIn.addEventListener('change', () => {
    const found = detectPlatform(linkIn.value.trim());
    if (found !== 'other' && found !== plat) $(`#plat [data-v=${found}]`, d).click();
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
    if (f.link && !validFor(plat, f.link.trim())) { play('error'); msg.textContent = t('badLinkFor', { p: platformOf(plat).name }); return; }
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
      status, link: f.link?.trim() || undefined, platform: f.link?.trim() ? plat : undefined,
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

/** بلدان من حضروا فعلًا (من سجل المشرف)، وإلا فبلدان من سجّلوا «سأحضر». */
async function attendedCountries(meetingId) {
  const att = await data.getAttendance?.(meetingId).catch(() => null);
  if (att && Object.values(att).some(Boolean)) {
    const [list, members] = await Promise.all([data.getAttendees(meetingId), auth.listMembers?.() || []]);
    const country = Object.fromEntries([...members, ...list].map(p => [p.uid, p.country]));
    return [...new Set(Object.keys(att).filter(u => att[u]).map(u => country[u]).filter(Boolean))];
  }
  return await data.getAttendeeCountries?.(meetingId) || [];
}

/**
 * قائمة الحضور للمشرف: من سجّلوا «سأحضر» بأسمائهم وبلدانهم، ومع بدء اللقاء يأخذ الحضور والغياب،
 * ويضيف من حضر دون أن يسجّل. ومن سجّل ولم يُعلَّم حاضرًا يُحفظ غائبًا، فيظهر ذلك في تقييمه.
 */
async function attendanceDialog(m, names) {
  const d = openDialog(t('attendanceOf', { title: pick(m.title) }), `<p class="loading">…</p>`);
  d.classList.add('wide');
  const body = $('.d-body', d);
  const [list, saved, members] = await Promise.all([
    data.getAttendees(m.id), data.getAttendance(m.id), auth.listMembers ? auth.listMembers().catch(() => []) : [],
  ]);
  const started = Date.parse(m.start) <= Date.now() + 15 * 6e4; // يُفتح قبل الموعد بربع ساعة
  const byUid = Object.fromEntries(members.map(p => [p.uid, p]));
  const rsvp = new Set(list.map(p => p.uid));
  // الصفوف: المسجَّلون، ثم من أُضيف حاضرًا دون تسجيل
  const rows = [...list];
  for (const uid of Object.keys(saved || {})) if (!rsvp.has(uid)) rows.push({ uid, name: byUid[uid]?.name || '', country: byUid[uid]?.country || '', walkIn: true });
  const state = { ...(saved || {}) };
  const label = p => p.name || byUid[p.uid]?.name || t('guestNoName');
  rows.sort((a, b) => label(a).localeCompare(label(b), 'ar'));

  body.innerHTML = `
    <p class="small" id="asum"></p>
    <p class="hint">${esc(t(started ? 'attendanceHint' : 'attendanceLater'))}</p>
    <div class="att-tools">
      <div class="search"><input id="aq" type="search" placeholder="${esc(t('searchMembers'))}" aria-label="${esc(t('searchMembers'))}"></div>
      ${started ? `<button type="button" class="chip" id="allin">${esc(t('markAllPresent'))}</button>` : ''}
      <button type="button" class="chip" id="acopy">${esc(t('copyList'))}</button>
    </div>
    <div class="card att-list" style="padding:0" id="al"></div>
    ${started && members.length ? `
    <label for="wq" style="margin-top:14px">${esc(t('addWalkIn'))}</label>
    <div class="search"><input id="wq" type="search" placeholder="${esc(t('searchMembers'))}" autocomplete="off"></div>
    <div id="wl" class="chips" style="margin-top:6px"></div>` : ''}
    <p class="msg" id="amsg" role="alert"></p>
    <div class="adm-actions" style="margin-top:12px">
      ${started ? `<button class="btn" id="asave">${esc(t('saveAttendance'))}</button>` : ''}
      <button type="button" class="btn alt" id="ax">${esc(t(started ? 'cancel' : 'close'))}</button></div>`;

  const summary = () => {
    const present = rows.filter(p => state[p.uid] === true).length;
    const absent = rows.filter(p => rsvp.has(p.uid) && state[p.uid] === false).length;
    $('#asum', d).textContent = t('attendanceSummary', { n: num(list.length), p: num(present), a: num(absent) });
  };
  const draw = () => {
    const q = norm($('#aq', d).value.trim());
    const shown = rows.filter(p => !q || norm(label(p)).includes(q));
    $('#al', d).innerHTML = shown.length ? shown.map(p => `
      <div class="mem">
        ${p.country ? flagHtml(p.country) : '<span class="flag"></span>'}
        <div class="who"><b>${esc(label(p))}</b>
          <span class="small muted">${esc(names[p.country] || '')}${p.walkIn ? ` · ${esc(t('walkIn'))}` : ''}</span></div>
        ${started ? `<div class="segs att" role="radiogroup" aria-label="${esc(label(p))}">
          ${[[true, 'present'], [false, 'absent']].map(([v, k]) => `<button type="button" role="radio" data-u="${esc(p.uid)}" data-v="${v}" class="${state[p.uid] === v ? 'on ' + k : ''}" aria-checked="${state[p.uid] === v}">${esc(t(k))}</button>`).join('')}
        </div>` : ''}
      </div>`).join('') : `<p class="note" style="margin:12px">${esc(t(list.length ? 'noMatch' : 'noRsvpsYet'))}</p>`;
    $$('#al [data-u]', d).forEach(b => b.onclick = () => {
      state[b.dataset.u] = b.dataset.v === 'true';
      play('toggle'); draw();
    });
    summary();
  };
  $('#aq', d).oninput = draw;
  $('#ax', d).onclick = () => d.close();
  $('#acopy', d).onclick = async () => {
    const txt = rows.map((p, i) => `${i + 1}. ${label(p)}${names[p.country] ? ` (${names[p.country]})` : ''}${state[p.uid] === true ? ' ✓' : ''}`).join('\n');
    try { await navigator.clipboard.writeText(`${pick(m.title)}\n${txt}`); play('success'); toast(t('copied')); }
    catch { play('error'); toast(t('genericError')); }
  };
  const all = $('#allin', d);
  if (all) all.onclick = () => { for (const p of rows) state[p.uid] = true; play('success'); draw(); };
  const wq = $('#wq', d);
  if (wq) wq.oninput = () => {
    const q = norm(wq.value.trim());
    const have = new Set(rows.map(p => p.uid));
    const found = q ? members.filter(p => !have.has(p.uid) && p.name && norm(p.name).includes(q)).slice(0, 8) : [];
    $('#wl', d).innerHTML = found.map(p => `<button type="button" class="chip" data-w="${esc(p.uid)}">${p.country ? flagHtml(p.country) : ''}${esc(p.name)} ＋</button>`).join('');
    $$('[data-w]', d).forEach(b => b.onclick = () => {
      const p = byUid[b.dataset.w];
      rows.push({ uid: p.uid, name: p.name, country: p.country, walkIn: true });
      state[p.uid] = true; wq.value = ''; $('#wl', d).innerHTML = '';
      play('success'); draw();
    });
  };
  const sv = $('#asave', d);
  if (sv) sv.onclick = async () => {
    // من سجّل ولم يُعلَّم حاضرًا = غائب، ومن أُضيف ثم أُلغي لا يُحفظ
    const present = {};
    for (const p of rows) {
      if (state[p.uid] === true) present[p.uid] = true;
      else if (rsvp.has(p.uid)) present[p.uid] = false;
    }
    sv.disabled = true;
    try { await data.saveAttendance(m.id, present); play('success'); toast(t('attendanceSaved')); d.close(); }
    catch { sv.disabled = false; play('error'); $('#amsg', d).textContent = t('genericError'); }
  };
  draw();
}
