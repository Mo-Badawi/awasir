// سير اللقاء: عرض الفقرات وتقسيم الوقت، ومحرر المشرف لها.
// الفقرة: { name{ar,en,tr}, short?{…}, min, desc?{…}, hl? } — hl تبرز الفقرة الرئيسية.
import { esc, $, $$, num } from '../lib/dom.js';
import { t, pick, LANGS } from '../lib/i18n.js';
import { play } from '../lib/sound.js';

export const totalMin = list => list.reduce((s, a) => s + (+a.min || 0), 0);

/** شريط الفقرات بنسب أوقاتها، ثم قائمتها مكتوبة. */
export function agendaHtml(list) {
  return `
    <p class="muted">${esc(t('minutesSplit', { n: num(totalMin(list)) }))}</p>
    <div class="agenda">${list.map(a => `<div class="${a.hl ? 'hl' : ''}" style="flex:${a.min}" title="${esc(pick(a.name))}"><b>${num(a.min)}</b>${a.min >= 10 ? `<span>${esc(pick(a.short || a.name))}</span>` : ''}</div>`).join('')}</div>
    <div class="list small" style="gap:4px">${list.map(a => `<div><b>${esc(pick(a.name))}</b> · ${esc(t('minutesN', { n: num(a.min) }))}${a.desc ? ` — <span class="muted">${esc(pick(a.desc))}</span>` : ''}</div>`).join('')}</div>`;
}

/**
 * محرر الفقرات داخل العنصر box. يُرجع get() للقائمة بعد التعديل (أو null مع رسالة إن نقص شيء).
 * الترتيب بالسهمين، والحذف بزر، والإضافة في الأسفل، والمجموع يُحسب أثناء الكتابة.
 */
export function agendaEditor(box, initial) {
  let rows = initial.map(a => ({ ...a, _orig: a }));
  const field = (i, key, l) => `<input data-i="${i}" data-k="${key}" data-l="${l}" lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}" maxlength="80"
      value="${esc(rows[i][key]?.[l] || '')}" placeholder="${esc(LANGS.find(x => x.code === l).label)}"${l === 'ar' && key === 'name' ? ' required' : ''}>`;
  const paint = () => {
    box.innerHTML = `
      <div class="ag-rows">${rows.map((r, i) => `
        <div class="ag-row${r.hl ? ' hl' : ''}">
          <div class="ag-top">
            <span class="ag-n">${num(i + 1)}</span>
            ${field(i, 'name', 'ar')}
            <label class="ag-min"><input type="number" data-i="${i}" data-k="min" min="1" max="180" value="${esc(r.min || '')}" aria-label="${esc(t('meetingDuration'))}"><span>${esc(t('minShort'))}</span></label>
          </div>
          <details><summary>${esc(t('agendaMore'))}</summary>
            <div class="ag-langs">${field(i, 'name', 'en')}${field(i, 'name', 'tr')}</div>
            <div class="ag-langs">${LANGS.map(l => field(i, 'desc', l.code)).join('')}</div>
            <p class="hint">${esc(t('agendaDescHint'))}</p>
          </details>
          <div class="ag-tools">
            <button type="button" class="chip" data-up="${i}" ${i ? '' : 'disabled'} aria-label="${esc(t('moveUp'))}">↑</button>
            <button type="button" class="chip" data-down="${i}" ${i < rows.length - 1 ? '' : 'disabled'} aria-label="${esc(t('moveDown'))}">↓</button>
            <button type="button" class="chip${r.hl ? ' on' : ''}" data-hl="${i}" aria-pressed="${!!r.hl}">★ ${esc(t('agendaMain'))}</button>
            <button type="button" class="chip danger" data-rm="${i}">${esc(t('delete'))}</button>
          </div>
        </div>`).join('')}</div>
      <div class="ag-foot"><button type="button" class="btn line" data-add>＋ ${esc(t('agendaAdd'))}</button>
        <b id="agTotal">${esc(t('minutesSplit', { n: num(totalMin(rows)) }))}</b></div>`;
    $$('input[data-k]', box).forEach(inp => inp.oninput = () => {
      const r = rows[inp.dataset.i];
      if (inp.dataset.k === 'min') r.min = Math.max(0, Math.min(180, +inp.value || 0));
      else r[inp.dataset.k] = { ...(r[inp.dataset.k] || {}), [inp.dataset.l]: inp.value };
      $('#agTotal', box).textContent = t('minutesSplit', { n: num(totalMin(rows)) });
    });
    const move = (i, d) => { [rows[i], rows[i + d]] = [rows[i + d], rows[i]]; play('tap'); paint(); };
    $$('[data-up]', box).forEach(b => b.onclick = () => move(+b.dataset.up, -1));
    $$('[data-down]', box).forEach(b => b.onclick = () => move(+b.dataset.down, 1));
    $$('[data-hl]', box).forEach(b => b.onclick = () => { const r = rows[b.dataset.hl]; r.hl = !r.hl; play('toggle'); paint(); });
    $$('[data-rm]', box).forEach(b => b.onclick = () => { rows.splice(+b.dataset.rm, 1); play('close'); paint(); });
    $('[data-add]', box).onclick = () => {
      rows.push({ name: {}, min: 10 }); play('tap'); paint();
      $$('.ag-row', box).at(-1).querySelector('input').focus();
    };
  };
  paint();
  return {
    get() {
      const clean = o => { const x = {}; for (const [k, v] of Object.entries(o || {})) if (v?.trim()) x[k] = v.trim(); return Object.keys(x).length ? x : undefined; };
      const out = [];
      for (const r of rows) {
        const name = clean(r.name);
        if (!name?.ar) return { error: t('agendaNeedName') };
        if (!(r.min > 0)) return { error: t('agendaNeedMin') };
        // الاسم المختصر للشريط يبقى ما دام الاسم لم يتغير
        const short = r._orig && r._orig.name?.ar === name.ar ? r._orig.short : undefined;
        const a = { name, ...(short ? { short } : {}), min: r.min };
        const desc = clean(r.desc);
        if (desc) a.desc = desc;
        if (r.hl) a.hl = true;
        out.push(a);
      }
      if (!out.length) return { error: t('agendaEmpty') };
      return { list: out };
    },
  };
}
