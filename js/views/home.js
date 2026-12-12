// الرئيسية: اللقاء القادم بعدّ تنازلي، وبلد مميز، وكلمة الأسبوع، وقواعد المجتمع.
import { auth, data } from '../services/index.js';
import { esc, $, num, toast } from '../lib/dom.js';
import { fmtDate, fmtTime, tzName, until, weekNo, userTz } from '../lib/time.js';
import { flagHtml } from '../lib/flag.js';
import { t, pick, lang } from '../lib/i18n.js';
import { play } from '../lib/sound.js';
import { tourOnce } from '../lib/tour.js';
import { REFERENCE_TZ } from '../config.js';
import { platformName } from '../lib/platform.js';

export async function render(el) {
  const user = auth.current();
  const [next, index] = await Promise.all([data.getNextMeeting(), data.getCountryIndex()]);
  // بلد الشهر يتبدّل كل شهر بين البطاقات الجاهزة، وكلمة الأسبوع من بطاقة بلد يتبدّل كل أسبوع،
  // فلا نحمّل إلا بطاقة واحدة بدل القاموس كله
  const ready = index.filter(c => c.ready);
  const now = new Date();
  const featured = ready.length ? ready[(now.getFullYear() * 12 + now.getMonth()) % ready.length] : null;
  const wc = ready.length ? ready[(weekNo() * 7) % ready.length] : null;
  const card = wc ? await data.getCountry(wc.code, lang()).catch(() => null) : null;
  const pool = (card?.dialect?.words || []).map(w => ({ ...w, country: wc.code }));
  const wotw = pool.length ? pool[Math.floor(weekNo() / ready.length) % pool.length] : null;
  const countryName = code => pick(index.find(c => c.code === code)?.name);

  el.innerHTML = `
  <section class="hello"><div class="wrap">
    <h1>${esc(user?.name ? t('helloName', { name: user.name }) : t('hello'))}</h1>
    <p>${esc(t('homeLead'))}</p>
  </div></section>

  <section class="next"><div class="wrap">${next ? meetingCard(next) : `<div class="card"><p class="muted">${esc(t('noMeeting'))}</p></div>`}</div></section>

  <section class="section"><div class="wrap grid">
    ${featured ? `
    <a class="feature" href="#country-${esc(featured.code.toLowerCase())}">
      <span class="strip">${flagHtml(featured.code)}</span>
      <span class="t"><span class="tag">${esc(t('countryOfMonth'))}</span>
        <h2 style="margin:6px 0 2px">${esc(pick(featured.name))}</h2>
        <span class="muted small">${esc(pick(featured.tagline))}</span></span>
    </a>` : ''}
    ${wotw ? `
    <div class="card wotw">
      <span class="tag">${esc(t('wordOfWeek'))} · ${esc(countryName(wotw.country))}</span>
      <div class="w" lang="ar">${esc(wotw.w)}</div>
      ${wotw.lat ? `<span class="lat">${esc(wotw.lat)}</span>` : ''}
      <p style="margin:0"><b>${esc(wotw.m)}</b></p>
      ${wotw.ex ? `<p class="muted small" style="margin:4px 0 0" lang="ar">«${esc(wotw.ex)}»</p>` : ''}
      <a href="#dictionary" class="small">${esc(t('openDictionary'))}</a>
    </div>` : ''}
  </div></section>

  <section class="section" style="padding-top:0"><div class="wrap">
    <h2>${esc(t('rulesTitle'))}</h2>
    <ul class="rules">${['rule1', 'rule2', 'rule3', 'rule4'].map(k => `<li>${esc(t(k))}</li>`).join('')}</ul>
  </div></section>`;

  if (!next) return;
  const tick = () => {
    const tm = until(next.start);
    const box = $('#count', el);
    if (!box) return;
    if (Date.parse(next.start) <= Date.now()) { box.innerHTML = `<p class="live">● ${esc(t('liveNow'))}</p>`; return; }
    box.innerHTML = [['d', 'days'], ['h', 'hours'], ['m', 'minutes'], ['s', 'seconds']]
      .map(([k, l]) => `<div><b>${num(tm[k])}</b><span>${esc(t(l))}</span></div>`).join('');
  };
  tick();
  const timer = setInterval(tick, 1000);

  tourOnce('member');
  const btn = $('#rsvp', el);
  let going = await data.getRsvp(next.id, user?.uid);
  const paint = () => {
    if (!btn.isConnected) return; // انتقل المستخدم إلى صفحة أخرى
    btn.textContent = going ? t('attendingYes') : t('attending');
    btn.className = going ? 'btn block' : 'btn gold block';
    btn.setAttribute('aria-pressed', going);
  };
  paint();
  btn.onclick = async () => {
    going = await data.setRsvp(next.id, user?.uid, !going, auth.current()?.country || '');
    refreshCount();
    paint();
    play(going ? 'success' : 'close');
    toast(t(going ? 'rsvpSaved' : 'rsvpCancelled'));
  };
  // عدد الحضور (مع الخادم)، ويُحدَّث بعد كل ضغطة
  const refreshCount = async () => {
    const count = await data.getAttendeeCount(next.id).catch(() => null);
    const box = $('#attendees', el); // قد يكون المستخدم انتقل إلى صفحة أخرى قبل وصول العدد
    if (count != null && box) box.textContent = t('attendeesCount', { n: num(count) });
  };
  await refreshCount();

  return () => clearInterval(timer);
}

function meetingCard(m) {
  const sameTz = userTz() === REFERENCE_TZ.zone;
  return `
  <div class="card">
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <span class="tag">${esc(t('nextMeeting'))}</span>
      ${m.status === 'proposed' ? `<span class="status">${esc(t('proposedDate'))}</span>` : ''}
    </div>
    <h2 style="margin:8px 0 4px">${esc(pick(m.title))}</h2>
    <p class="when" style="margin:0">${esc(t('dateAtTime', { date: fmtDate(m.start), time: fmtTime(m.start) }))}</p>
    <p class="muted small" style="margin:0">${esc(t('yourTime', { tz: tzName(m.start) }))}${sameTz ? '' : ` · ${esc(t('refTime', { time: fmtTime(m.start, REFERENCE_TZ.zone), city: t('istanbul') }))}`}</p>
    <div class="count" id="count" aria-live="off"></div>
    <button class="btn gold block" id="rsvp" aria-pressed="false">${esc(t('attending'))}</button>
    ${/^https:\/\/[^\s"'<>]+$/i.test(m.link || '') ? `<a class="btn line block" style="margin-top:8px" href="${esc(m.link)}" target="_blank" rel="noopener">${esc(platformName(m) ? t('joinVia', { p: platformName(m) }) : t('joinLink'))} ↗</a>` : ''}
    <p class="hint" id="attendees" style="text-align:center"></p>
    <a href="#meetings" class="small">${esc(t('programLink'))}</a>
  </div>`;
}
