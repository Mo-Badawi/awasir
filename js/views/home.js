// الرئيسية: اللقاء القادم بعدّ تنازلي، وبلد مميز، وكلمة الأسبوع، وقواعد المجتمع.
import { auth, data } from '../services/index.js';
import { esc, $, num, toast } from '../lib/dom.js';
import { fmtDate, fmtTime, tzName, until, weekNo, userTz } from '../lib/time.js';
import { flagHtml } from '../lib/flag.js';
import { REFERENCE_TZ } from '../config.js';

export async function render(el) {
  const user = auth.current();
  const [next, index, words] = await Promise.all([
    data.getNextMeeting(), data.getCountryIndex(), data.getWords(),
  ]);
  const featured = index.find(c => c.ready);
  const pool = words.filter(w => !w.mine);
  const wotw = pool.length ? pool[weekNo() % pool.length] : null;
  const countryName = code => index.find(c => c.code === code)?.name || '';

  el.innerHTML = `
  <section class="hello"><div class="wrap">
    <h1>${user?.name ? `أهلًا يا ${esc(user.name)}` : 'أهلًا بك'}</h1>
    <p>البيت الرقمي للقائنا الشهري ونشاطنا الأسبوعي.</p>
  </div></section>

  <section class="next"><div class="wrap">${next ? meetingCard(next) : '<div class="card"><p class="muted">لا يوجد لقاء محدد بعد.</p></div>'}</div></section>

  <section class="section"><div class="wrap grid">
    ${featured ? `
    <a class="feature" href="#country-${esc(featured.code.toLowerCase())}" style="--c:${esc(featured.accent)}">
      <span class="strip">${flagHtml(featured.flag, 'fill')}</span>
      <span class="t"><span class="tag">بلد هذا الشهر</span>
        <h2 style="margin:6px 0 2px">${esc(featured.name)}</h2>
        <span class="muted small">${esc(featured.tagline)}</span></span>
    </a>` : ''}
    ${wotw ? `
    <div class="card wotw">
      <span class="tag">كلمة الأسبوع · ${esc(countryName(wotw.country))}</span>
      <div class="w">${esc(wotw.w)}</div>
      <p style="margin:0"><b>${esc(wotw.m)}</b></p>
      ${wotw.ex ? `<p class="muted small" style="margin:4px 0 0">«${esc(wotw.ex)}»</p>` : ''}
      <a href="#dictionary" class="small">افتح القاموس</a>
    </div>` : ''}
  </div></section>

  <section class="section" style="padding-top:0"><div class="wrap">
    <h2>قواعد مجتمعنا</h2>
    <ul class="rules">
      <li>لا خلافات مذهبية أو فقهية.</li>
      <li>لا سياسة حادة.</li>
      <li>الكاميرا اختيارية.</li>
      <li>نضحك من المواقف، لا من الشعوب.</li>
    </ul>
  </div></section>`;

  // نُصلح شكل الشريط الملوّن في بطاقة البلد
  const strip = $('.feature .flag', el);
  if (strip) Object.assign(strip.style, { width: '100%', height: '100%', borderRadius: 0, boxShadow: 'none' });

  if (!next) return;
  const tick = () => {
    const t = until(next.start);
    const box = $('#count', el);
    if (!box) return;
    box.innerHTML = [['d', 'يوم'], ['h', 'ساعة'], ['m', 'دقيقة'], ['s', 'ثانية']]
      .map(([k, l]) => `<div><b>${num(t[k])}</b><span>${l}</span></div>`).join('');
  };
  tick();
  const timer = setInterval(tick, 1000);

  const btn = $('#rsvp', el);
  let going = await data.getRsvp(next.id, user?.uid);
  const paint = () => {
    btn.textContent = going ? 'سأحضر ✓' : 'سأحضر';
    btn.className = going ? 'btn block' : 'btn gold block';
    btn.setAttribute('aria-pressed', going);
  };
  paint();
  btn.onclick = async () => {
    going = await data.setRsvp(next.id, user?.uid, !going);
    paint();
    toast(going ? 'سجّلنا حضورك، نراك في اللقاء!' : 'ألغينا تسجيل حضورك.');
  };
  const count = await data.getAttendeeCount(next.id);
  if (count != null) $('#attendees', el).textContent = `${num(count)} سيحضرون`;

  return () => clearInterval(timer);
}

function meetingCard(m) {
  const sameTz = userTz() === REFERENCE_TZ.zone;
  return `
  <div class="card">
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <span class="tag">اللقاء القادم</span>
      ${m.status === 'proposed' ? '<span class="status">موعد مقترح</span>' : ''}
    </div>
    <h2 style="margin:8px 0 4px">${esc(m.title)}</h2>
    <p class="when" style="margin:0">${esc(fmtDate(m.start))}، الساعة ${esc(fmtTime(m.start))}</p>
    <p class="muted small" style="margin:0">بتوقيتك: ${esc(tzName(m.start))}${sameTz ? '' : ` · ${esc(fmtTime(m.start, REFERENCE_TZ.zone))} بتوقيت ${esc(REFERENCE_TZ.label)}`}</p>
    <div class="count" id="count" aria-live="off"></div>
    <button class="btn gold block" id="rsvp" aria-pressed="false">سأحضر</button>
    <p class="hint" id="attendees" style="text-align:center"></p>
    <a href="#meetings" class="small">برنامج اللقاء والأشهر القادمة</a>
  </div>`;
}
