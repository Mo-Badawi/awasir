// قاموس اللهجات: كل الكلمات من كل البلدان، مع إضافة كلمات جديدة.
import { auth, data } from '../services/index.js';
import { esc, $, $$, toast } from '../lib/dom.js';
import { flagHtml } from '../lib/flag.js';

export async function render(el) {
  const [index, map] = await Promise.all([data.getCountryIndex(), data.getMap()]);
  const meta = Object.fromEntries(index.map(c => [c.code, c]));
  const nameOf = code => meta[code]?.name || map.countries.find(c => c.id === code)?.n || '';
  const options = [...map.countries].sort((a, b) => a.n.localeCompare(b.n, 'ar'))
    .map(c => `<option value="${esc(c.id)}">${esc(c.n)}</option>`).join('');
  const me = auth.current();

  el.innerHTML = `
  <section class="hello" style="padding-bottom:24px"><div class="wrap">
    <h1>قاموس اللهجات</h1>
    <p>كلمة واحدة، ومعانٍ كثيرة. ابحث، وأضف كلمات من لهجتك.</p>
  </div></section>
  <div class="wrap section">
    <div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
      <input id="q" type="search" placeholder="ابحث عن كلمة أو معنى" aria-label="ابحث في القاموس"></div>
    <div class="chips" id="cf" style="margin-top:8px"></div>
    <details class="card" id="add" style="margin:12px 0">
      <summary style="cursor:pointer;font-weight:600;min-height:28px">أضف كلمة من لهجتك</summary>
      <form id="f" novalidate>
        <label for="aw">الكلمة</label><input id="aw" name="w" required maxlength="40">
        <label for="am">معناها بالفصحى</label><input id="am" name="m" required maxlength="80">
        <label for="ac">البلد</label><select id="ac" name="country" required><option value="">اختر البلد</option>${options}</select>
        <label for="ae">مثال في جملة (اختياري)</label><input id="ae" name="ex" maxlength="140">
        <p class="hint">${data.shared ? 'ستظهر الكلمة لكل الأعضاء.' : 'تُحفظ الكلمة على جهازك الآن، وتظهر للجميع بعد ربط الخادم.'}</p>
        <button class="btn" style="margin-top:8px">أضف الكلمة</button>
      </form>
    </details>
    <div id="list"></div>
  </div>`;

  if (me?.country) $('#ac', el).value = me.country;
  let words = await data.getWords();
  let q = '', cf = '';
  const norm = s => String(s || '').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

  const drawFilters = () => {
    const codes = [...new Set(words.map(w => w.country))];
    $('#cf', el).innerHTML = `<button class="chip${cf ? '' : ' on'}" data-c="">كل البلدان</button>` +
      codes.map(c => `<button class="chip${cf === c ? ' on' : ''}" data-c="${esc(c)}">${meta[c]?.flag ? flagHtml(meta[c].flag) : ''}${esc(nameOf(c))}</button>`).join('');
    $$('#cf .chip', el).forEach(b => b.onclick = () => { cf = b.dataset.c; drawFilters(); draw(); });
  };
  const draw = () => {
    const nq = norm(q);
    const hits = words.filter(w => (!cf || w.country === cf) && (!nq || norm(`${w.w} ${w.m} ${w.ex || ''}`).includes(nq)));
    $('#list', el).innerHTML = hits.length ? hits.map(w => `
      <div class="word${w.tag === 'قد تُفهم خطأ' ? ' warn' : ''}">
        <span class="w">${esc(w.w)}</span>
        <span class="tag">${meta[w.country]?.flag ? flagHtml(meta[w.country].flag) + ' ' : ''}${esc(nameOf(w.country))}</span>
        <span class="m">${esc(w.m)}</span>
        ${w.mine ? `<button class="chip" data-del="${esc(w.id)}" style="min-height:32px">حذف</button>` : ''}
        ${w.ex ? `<span class="ex"><q>${esc(w.ex)}</q></span>` : ''}
        ${w.mine ? `<span class="ex small">أضافها: ${esc(w.by)}</span>` : ''}
      </div>`).join('') : '<p class="empty">لا نتائج. كن أول من يضيف هذه الكلمة!</p>';
    $$('[data-del]', el).forEach(b => b.onclick = async () => {
      await data.removeWord(b.dataset.del);
      words = await data.getWords(); drawFilters(); draw();
    });
  };
  $('#q', el).oninput = e => { q = e.target.value; draw(); };
  $('#f', el).onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    for (const k in f) f[k] = f[k].trim();
    if (!f.w || !f.m || !f.country) { toast('أكمل الكلمة ومعناها والبلد.'); return; }
    await data.addWord(f, auth.current());
    e.target.reset();
    if (me?.country) $('#ac', el).value = me.country;
    $('#add', el).open = false;
    words = await data.getWords(); drawFilters(); draw();
    toast('أضفنا كلمتك، شكرًا لك!');
  };
  drawFilters(); draw();
}
