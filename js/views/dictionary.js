// قاموس اللهجات: كل الكلمات من كل البلدان، مع إضافة كلمات جديدة.
import { auth, data } from '../services/index.js';
import { esc, $, $$, toast } from '../lib/dom.js';
import { flagHtml } from '../lib/flag.js';
import { t, pick, lang } from '../lib/i18n.js';
import { play } from '../lib/sound.js';
import { countryOptions } from './shared.js';

const norm = s => String(s || '').toLowerCase().replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

export async function render(el) {
  const [index, map] = await Promise.all([data.getCountryIndex(), data.getMap()]);
  const meta = Object.fromEntries(index.map(c => [c.code, c]));
  const nameOf = code => pick(meta[code]?.name) || pick(map.countries.find(c => c.id === code)?.n);
  const me = auth.current();

  el.innerHTML = `
  <section class="hello" style="padding-bottom:24px"><div class="wrap">
    <h1>${esc(t('dictTitle'))}</h1>
    <p>${esc(t('dictLead'))}</p>
  </div></section>
  <div class="wrap section">
    <div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
      <input id="q" type="search" placeholder="${esc(t('searchWords'))}" aria-label="${esc(t('searchWords'))}"></div>
    <div class="chips" id="cf" style="margin-top:8px"></div>
    <details class="card" id="add" style="margin:12px 0">
      <summary style="cursor:pointer;font-weight:600;min-height:28px">${esc(t('addWordTitle'))}</summary>
      <form id="f" novalidate>
        <label for="aw">${esc(t('word'))}</label><input id="aw" name="w" required maxlength="40" lang="ar" dir="auto">
        <label for="am">${esc(t('meaning'))}</label><input id="am" name="m" required maxlength="80" dir="auto">
        <label for="ac">${esc(t('country'))}</label><select id="ac" name="country" required><option value="">${esc(t('chooseCountry'))}</option>${countryOptions(map, me?.country)}</select>
        <label for="ae">${esc(t('exampleOptional'))}</label><input id="ae" name="ex" maxlength="140" lang="ar" dir="auto">
        <p class="hint">${esc(t(data.shared ? 'wordShared' : 'wordLocal'))}</p>
        <button class="btn" style="margin-top:8px">${esc(t('addWord'))}</button>
      </form>
    </details>
    <div id="list"></div>
  </div>`;

  let words = await data.getWords(lang());
  let q = '', cf = '';

  const drawFilters = () => {
    const codes = [...new Set(words.map(w => w.country))];
    $('#cf', el).innerHTML = `<button class="chip${cf ? '' : ' on'}" data-c="">${esc(t('allCountries'))}</button>` +
      codes.map(c => `<button class="chip${cf === c ? ' on' : ''}" data-c="${esc(c)}">${meta[c]?.flag ? flagHtml(meta[c].flag) : ''}${esc(nameOf(c))}</button>`).join('');
    $$('#cf .chip', el).forEach(b => b.onclick = () => { play('tap'); cf = b.dataset.c; drawFilters(); draw(); });
  };
  const draw = () => {
    const nq = norm(q);
    const hits = words.filter(w => (!cf || w.country === cf) && (!nq || norm(`${w.w} ${w.lat || ''} ${w.m} ${w.ex || ''}`).includes(nq)));
    $('#list', el).innerHTML = hits.length ? hits.map(w => `
      <div class="word${w.tag === 'tricky' ? ' warn' : ''}">
        <span class="w" lang="ar">${esc(w.w)}</span>
        <span class="tag">${meta[w.country]?.flag ? flagHtml(meta[w.country].flag) + ' ' : ''}${esc(nameOf(w.country))}</span>
        ${w.lat ? `<span class="lat">${esc(w.lat)}</span>` : ''}
        <span class="m">${esc(w.m)}</span>
        ${w.mine ? `<button class="chip" data-del="${esc(w.id)}" style="min-height:32px">${esc(t('delete'))}</button>` : ''}
        ${w.ex ? `<span class="ex"><q lang="ar">${esc(w.ex)}</q></span>` : ''}
        ${w.mine ? `<span class="ex small">${esc(t('addedBy', { name: w.by || t('guest') }))}</span>` : ''}
      </div>`).join('') : `<p class="empty">${esc(t('noWordResults'))}</p>`;
    $$('[data-del]', el).forEach(b => b.onclick = async () => {
      play('close');
      await data.removeWord(b.dataset.del);
      words = await data.getWords(lang()); drawFilters(); draw();
    });
  };
  $('#q', el).oninput = e => { q = e.target.value; draw(); };
  $('#add', el).addEventListener('toggle', e => play(e.target.open ? 'open' : 'close'));
  $('#f', el).onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    for (const k in f) f[k] = f[k].trim();
    if (!f.w || !f.m || !f.country) { play('error'); toast(t('wordIncomplete')); return; }
    await data.addWord(f, auth.current());
    e.target.reset();
    if (me?.country) $('#ac', el).value = me.country;
    $('#add', el).open = false;
    words = await data.getWords(lang()); drawFilters(); draw();
    play('success');
    toast(t('wordAdded'));
  };
  drawFilters(); draw();
}
