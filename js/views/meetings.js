// اللقاءات: هيكل اللقاء، والبرنامج الشهري، والأرشيف.
import { data } from '../services/index.js';
import { esc, num } from '../lib/dom.js';
import { fmtDate, fmtTime, tzName } from '../lib/time.js';

export async function render(el) {
  const { agenda, meetings } = await data.getMeetings();
  const now = Date.now();
  const total = agenda.reduce((s, a) => s + a.min, 0);
  const past = meetings.filter(m => m.start && new Date(m.start).getTime() + m.durationMin * 6e4 < now);
  const upcoming = meetings.filter(m => !past.includes(m));

  el.innerHTML = `
  <section class="hello" style="padding-bottom:24px"><div class="wrap">
    <h1>اللقاءات</h1>
    <p>لقاء رئيسي كل شهر عبر الإنترنت، ونشاط خفيف كل أسبوع في المجموعة.</p>
  </div></section>
  <div class="wrap section">
    <h2>كيف يمضي اللقاء؟</h2>
    <p class="muted">${num(total)} دقيقة، مقسّمة هكذا:</p>
    <div class="agenda">${agenda.map(a => `<div class="${a.hl ? 'hl' : ''}" style="flex:${a.min}" title="${esc(a.name)}"><b>${num(a.min)}</b>${a.min >= 10 ? esc(a.short || a.name) : ''}</div>`).join('')}</div>
    <div class="list small" style="gap:4px">${agenda.map(a => `<div><b>${esc(a.name)}</b> · ${num(a.min)} دقائق${a.desc ? ` — <span class="muted">${esc(a.desc)}</span>` : ''}</div>`).join('')}</div>

    <h2 style="margin-top:32px">البرنامج</h2>
    <div class="program">${upcoming.map(m => `
      <div class="row">
        <span class="mo">${esc(m.month)}</span>
        <div><b>${esc(m.title)}</b>
          ${m.start ? `<div class="small">${esc(fmtDate(m.start))}، ${esc(fmtTime(m.start))} <span class="muted">(${esc(tzName(m.start))})</span> ${m.status === 'proposed' ? '<span class="status">مقترح</span>' : ''}</div>` : '<div class="small muted">الموعد يُعلن لاحقًا</div>'}
          ${m.desc ? `<div class="small muted">${esc(m.desc)}</div>` : ''}
        </div>
      </div>`).join('')}</div>

    <h2 style="margin-top:32px">الأرشيف</h2>
    ${past.length ? `<div class="list">${past.map(m => `<div class="item"><h3>${esc(m.title)}</h3><div class="meta">${esc(fmtDate(m.start))}</div><p style="margin:0">${esc(m.summary || 'لا يوجد ملخص بعد.')}</p></div>`).join('')}</div>`
      : '<p class="note">لم يُعقد أي لقاء بعد. بعد كل لقاء يُضاف هنا موضوعه وملخصه.</p>'}

    <h2 style="margin-top:32px">النشاط الأسبوعي</h2>
    <div class="grid">
      <div class="item"><h3>كلمة الأسبوع</h3><p style="margin:0">كلمة من لهجة أحد الأعضاء، ويخمّن الباقون معناها.</p></div>
      <div class="item"><h3>رسالة صوتية باللهجة</h3><p style="margin:0">جملة قصيرة بلهجتك، ويترجمها غيرك.</p></div>
      <div class="item"><h3>صورة من بلدي</h3><p style="margin:0">صورة لمكان أو طبق، مع سطر يحكي قصتها.</p></div>
      <div class="item"><h3>مثل الأسبوع</h3><p style="margin:0">مثل شعبي، ومقابله في بلاد الآخرين.</p></div>
    </div>
  </div>`;
}
