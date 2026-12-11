// اللقاءات: هيكل اللقاء، والبرنامج الشهري، والأرشيف.
import { data } from '../services/index.js';
import { esc, num } from '../lib/dom.js';
import { fmtDate, fmtTime, tzName } from '../lib/time.js';
import { t, pick } from '../lib/i18n.js';

export async function render(el) {
  const { agenda, meetings } = await data.getMeetings();
  const now = Date.now();
  const total = agenda.reduce((s, a) => s + a.min, 0);
  const past = meetings.filter(m => m.start && new Date(m.start).getTime() + m.durationMin * 6e4 < now);
  const upcoming = meetings.filter(m => !past.includes(m));
  const weekly = [['weekly1', 'weekly1d'], ['weekly2', 'weekly2d'], ['weekly3', 'weekly3d'], ['weekly4', 'weekly4d']];

  el.innerHTML = `
  <section class="hello" style="padding-bottom:24px"><div class="wrap">
    <h1>${esc(t('navMeetings'))}</h1>
    <p>${esc(t('meetingsLead'))}</p>
  </div></section>
  <div class="wrap section">
    <h2>${esc(t('howItGoes'))}</h2>
    <p class="muted">${esc(t('minutesSplit', { n: num(total) }))}</p>
    <div class="agenda">${agenda.map(a => `<div class="${a.hl ? 'hl' : ''}" style="flex:${a.min}" title="${esc(pick(a.name))}"><b>${num(a.min)}</b>${a.min >= 10 ? esc(pick(a.short)) : ''}</div>`).join('')}</div>
    <div class="list small" style="gap:4px">${agenda.map(a => `<div><b>${esc(pick(a.name))}</b> · ${esc(t('minutesN', { n: num(a.min) }))}${a.desc ? ` — <span class="muted">${esc(pick(a.desc))}</span>` : ''}</div>`).join('')}</div>

    <h2 style="margin-top:32px">${esc(t('program'))}</h2>
    <div class="program">${upcoming.map(m => `
      <div class="row">
        <span class="mo">${esc(pick(m.month))}</span>
        <div><b>${esc(pick(m.title))}</b>
          ${m.start ? `<div class="small">${esc(t('dateAtTime', { date: fmtDate(m.start), time: fmtTime(m.start) }))} <span class="muted">(${esc(tzName(m.start))})</span> ${m.status === 'proposed' ? `<span class="status">${esc(t('proposed'))}</span>` : ''}</div>` : `<div class="small muted">${esc(t('dateLater'))}</div>`}
          ${m.desc ? `<div class="small muted">${esc(pick(m.desc))}</div>` : ''}
        </div>
      </div>`).join('')}</div>

    <h2 style="margin-top:32px">${esc(t('archive'))}</h2>
    ${past.length ? `<div class="list">${past.map(m => `<div class="item"><h3>${esc(pick(m.title))}</h3><div class="meta">${esc(fmtDate(m.start))}</div><p style="margin:0">${esc(pick(m.summary) || t('noSummary'))}</p></div>`).join('')}</div>`
      : `<p class="note">${esc(t('archiveEmpty'))}</p>`}

    <h2 style="margin-top:32px">${esc(t('weeklyTitle'))}</h2>
    <div class="grid">${weekly.map(([h, d]) => `<div class="item"><h3>${esc(t(h))}</h3><p style="margin:0">${esc(t(d))}</p></div>`).join('')}</div>
  </div>`;
}
