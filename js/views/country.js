// صفحة البلد: نظرة عامة، المطبخ، العادات، اللهجة، ما يشتهر به، الدروس.
import { data } from '../services/index.js';
import { esc, $, $$, openDialog, num } from '../lib/dom.js';
import { flagHtml } from '../lib/flag.js';
import { t, pick, lang } from '../lib/i18n.js';
import { play } from '../lib/sound.js';
import { statRows } from '../lib/stats.js';

const TABS = ['overview', 'food', 'customs', 'dialect', 'famous', 'lessons'];
const HAS = { overview: c => true, food: c => c.food?.length, customs: c => c.traditions?.length, dialect: c => c.dialect, famous: c => c.famousFor?.length, lessons: c => c.lessons?.length };

export async function render(el, [code]) {
  const raw = await data.getCountry(code, lang());
  if (!raw) { el.innerHTML = `<p class="empty">${esc(t('countryNotFound'))}</p>`; return; }
  const c = { ...raw, name: pick(raw.name), tagline: pick(raw.tagline) };
  if (!c.ready) {
    el.innerHTML = `<div class="wrap section"><h1>${esc(c.name)}</h1><p class="muted">${esc(t('cardMissing', { name: c.name }))}</p><a class="btn" href="#map">${esc(t('backToMap'))}</a></div>`;
    return;
  }
  document.title = `${c.name} · ${t('appName')}`;
  // الإقليم (مثل كردستان العراق) يدلّ على بلده الأم
  const parent = c.parent && (await data.getCountryIndex()).find(x => x.code === c.parent);

  el.innerHTML = `
  <section class="hero" style="--c:${esc(c.accent)}">
    <div class="stripes">${flagHtml(c.code)}</div>
    <div class="shade"></div>
    <a class="back" href="#map-${esc(c.code.toLowerCase())}">${esc(t('backArrowMap'))}</a>
    <div class="wrap">
      <h1>${esc(c.name)}</h1>
      <p>${esc(c.tagline)}</p>
      ${parent ? `<a class="partof" href="#country-${esc(parent.code.toLowerCase())}">${flagHtml(parent.code)}${esc(t('partOf', { name: pick(parent.name) }))}</a>` : ''}
    </div>
    ${c.motif === 'tatreez' ? '<div class="motif-tatreez" aria-hidden="true"></div>' : ''}
  </section>
  <nav class="ctabs" aria-label="${esc(t('countrySections'))}"><div class="wrap"><div class="chips" role="tablist">
    ${TABS.filter(k => HAS[k](c)).map((k, i) => `<button class="chip${i ? '' : ' on'}" role="tab" data-k="${k}" aria-selected="${!i}">${esc(t('tab_' + k))}</button>`).join('')}
  </div></div></nav>
  <div class="wrap section" id="pane" style="--c:${esc(c.accent)}"></div>`;

  const heroFlag = $('.hero .flag', el);
  Object.assign(heroFlag.style, { borderRadius: 0, boxShadow: 'none', opacity: .9 });

  const pane = $('#pane', el);
  const show = k => {
    $$('.ctabs .chip', el).forEach(b => { b.classList.toggle('on', b.dataset.k === k); b.setAttribute('aria-selected', b.dataset.k === k); });
    pane.innerHTML = VIEWS[k](c);
    BIND[k]?.(pane, c);
  };
  $$('.ctabs .chip', el).forEach(b => b.onclick = () => {
    play('tap');
    show(b.dataset.k);
    const top = $('.ctabs', el).offsetTop;
    if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
  });
  show('overview');
  return () => { document.title = t('appName'); };
}

const H = (title, sub = '') => `<h2 style="margin-top:8px">${esc(title)}</h2>${sub ? `<p class="muted">${esc(sub)}</p>` : ''}`;
const paras = arr => (arr || []).map(p => `<p>${esc(p)}</p>`).join('');
const items = (arr, f) => `<div class="grid">${(arr || []).map(f).join('')}</div>`;
const lat = v => (v ? `<span class="lat">${esc(v)}</span>` : '');
const arrow = () => (lang() === 'ar' ? '←' : '→');

const VIEWS = {
  overview: c => `
    ${paras(c.intro)}
    <div class="facts" style="margin:18px 0 6px">${[...statRows(c), ...(c.facts || []).map(f => [f.k, f.v])].map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>
    ${c.stats ? `<p class="muted small" style="margin:0 0 28px">${esc(t('statsNote'))}</p>` : '<div style="height:22px"></div>'}
    ${H(t('regions'), t('regionsSub'))}
    <div style="margin-bottom:28px">${(c.regions || []).map(r => `<div class="region"><b>${esc(r.name)}</b><span>${esc(r.desc)}</span></div>`).join('')}</div>
    ${H(t('placesTitle'))}
    ${items(c.places, p => `<div class="item"><h3>${esc(p.name)}</h3><div class="meta">${esc(p.city)}</div><p style="margin:0">${esc(p.desc)}</p></div>`)}
    <div style="height:28px"></div>
    ${H(t('peopleTitle'))}
    ${(c.people || []).map(p => `<div class="person"><span class="av" aria-hidden="true">${esc((p.initial || p.name)[0])}</span><div><h3 style="margin:0">${esc(p.name)}</h3><div class="muted small">${esc(p.years)}</div><p style="margin:4px 0 0">${esc(p.desc)}</p></div></div>`).join('')}`,

  food: c => `
    ${H(t('foodTitle', { name: c.name }), c.foodIntro)}
    ${items(c.food, f => `<div class="item"><h3>${esc(f.name)}</h3><div class="meta">${esc(f.region)}${f.when ? ` · ${esc(f.when)}` : ''}</div><p style="margin:0">${esc(f.desc)}</p></div>`)}`,

  customs: c => `
    ${H(t('tab_customs'))}
    <div class="list">${(c.traditions || []).map(x => `<div class="item"><h3>${esc(x.title)}</h3><p style="margin:0">${esc(x.body)}</p></div>`).join('')}</div>
    <div style="height:28px"></div>
    ${H(t('songsTitle'), t('songsSub'))}
    ${items(c.songs, s => `<div class="item"><h3>${esc(s.name)}</h3><p style="margin:0">${esc(s.desc)}</p></div>`)}`,

  dialect: c => {
    const d = c.dialect || {};
    const tags = [...new Set((d.words || []).map(w => w.tag).filter(Boolean))];
    return `
    ${H(t('dialectTitle'))}
    ${paras(d.intro)}
    <div class="variants" style="margin:16px 0 8px">${(d.variants || []).map(v => `<div class="v"><span class="tag">${esc(v.name)}</span><div class="say" lang="ar">${esc(v.say)}</div>${lat(v.lat)}<p class="small" style="margin:0">${esc(v.desc)}</p></div>`).join('')}</div>
    ${d.funFact ? `<p class="note">${esc(d.funFact)}</p>` : ''}

    <div class="card quiz" id="quiz" style="margin:24px 0;border-top:4px solid var(--c)"></div>

    ${H(t('wordsTitle'), t('wordsSub'))}
    <div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
      <input id="wq" type="search" placeholder="${esc(t('searchWords'))}" aria-label="${esc(t('searchWords'))}"></div>
    <div class="chips" id="wtags" style="margin-top:8px"><button class="chip on" data-t="">${esc(t('all'))}</button>${tags.map(g => `<button class="chip" data-t="${esc(g)}">${esc(t('tag_' + g))}</button>`).join('')}</div>
    <div id="words"></div>

    <div style="height:28px"></div>
    ${H(t('phrasesTitle'), t('phrasesSub'))}
    ${(d.phrases || []).map(p => `<div class="phrase"><span class="a" lang="ar">${esc(p.say)}${lat(p.sayLat)}</span><span class="arrow">${arrow()}</span><span class="b" lang="ar">${esc(p.reply)}${lat(p.replyLat)}</span><span class="when">${esc(p.when)}</span></div>`).join('')}

    <div style="height:28px"></div>
    ${H(t('proverbsTitle'))}
    ${items(d.proverbs, p => `<div class="proverb"><p lang="ar">«${esc(p.p)}»</p>${lat(p.lat)}<span class="muted">${esc(p.m)}</span></div>`)}`;
  },

  famous: c => `
    ${H(t('famousTitle', { name: c.name }))}
    ${items(c.famousFor, f => `<div class="item"><h3>${esc(f.name)}</h3><div class="meta">${esc(f.place)}</div><p style="margin:0">${esc(f.desc)}</p></div>`)}`,

  lessons: c => `
    ${H(t('lessonsTitle'), t('lessonsSub'))}
    <div class="list">${(c.lessons || []).map((l, i) => `
      <button class="item lesson" data-i="${i}">
        <span class="meta"><span class="tag">${esc(t('minutesN', { n: num(l.minutes) }))}</span></span>
        <h3>${esc(l.title)}</h3><p class="muted" style="margin:0">${esc(l.summary)}</p>
      </button>`).join('')}</div>`,
};

const norm = s => String(s || '').toLowerCase().replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

const BIND = {
  dialect(pane, c) {
    const words = c.dialect?.words || [];
    const list = $('#words', pane);
    let q = '', tag = '';
    const draw = () => {
      const nq = norm(q);
      const hits = words.filter(w => (!tag || w.tag === tag) && (!nq || norm(`${w.w} ${w.lat || ''} ${w.m} ${w.ex || ''}`).includes(nq)));
      list.innerHTML = hits.length ? hits.map(w => `
        <div class="word${w.tag === 'tricky' ? ' warn' : ''}">
          <span class="w" lang="ar">${esc(w.w)}</span><span class="tag">${esc(w.tag ? t('tag_' + w.tag) : '')}</span>
          ${lat(w.lat)}
          <span class="m">${esc(w.m)}</span>
          ${w.ex ? `<span class="ex"><q lang="ar" dir="rtl">${esc(w.ex)}</q>${w.note ? ` · ${esc(w.note)}` : ''}</span>` : ''}
        </div>`).join('') : `<p class="empty">${esc(t('noResults'))}</p>`;
    };
    $('#wq', pane).oninput = e => { q = e.target.value; draw(); };
    $$('#wtags .chip', pane).forEach(b => b.onclick = () => {
      play('tap');
      tag = b.dataset.t;
      $$('#wtags .chip', pane).forEach(x => x.classList.toggle('on', x === b));
      draw();
    });
    draw();
    quiz($('#quiz', pane), words);
  },
  lessons(pane, c) {
    $$('.lesson', pane).forEach(b => b.onclick = () => {
      const l = c.lessons[+b.dataset.i];
      const body = (l.body || []).map(s => typeof s === 'string'
        ? `<p>${esc(s)}</p>`
        : `<h3 style="margin-top:16px">${esc(s.h)}</h3>${(s.p || []).map(x => `<p>${esc(x)}</p>`).join('')}`).join('');
      openDialog(l.title, `<div style="--c:${esc(c.accent)}">${body}</div>`);
    });
  },
};

// اختبار سريع: ماذا تعني هذه الكلمة؟
function quiz(box, words) {
  const pool = words.filter(w => w.m);
  if (pool.length < 4) { box.remove(); return; }
  const N = 5;
  let qs, i, score;
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const start = () => {
    qs = shuffle(pool).slice(0, N).map(w => ({ w, opts: shuffle([w, ...shuffle(pool.filter(x => x.m !== w.m)).slice(0, 3)]) }));
    i = 0; score = 0; ask();
  };
  const ask = () => {
    const { w, opts } = qs[i];
    box.innerHTML = `
      <div class="bar"><i style="width:${(i / N) * 100}%"></i></div>
      <span class="tag">${esc(t('quizTag', { i: num(i + 1), n: num(N) }))}</span>
      <div class="q">${esc(t('quizQ'))} <span class="ar" lang="ar">«${esc(w.w)}»</span>${w.lat ? ` <span class="lat" style="display:inline">(${esc(w.lat)})</span>` : ''}</div>
      <div class="opts">${opts.map((o, k) => `<button data-k="${k}">${esc(o.m)}</button>`).join('')}</div>`;
    $$('.opts button', box).forEach(b => b.onclick = () => {
      const ok = opts[+b.dataset.k] === w;
      if (ok) score++;
      play(ok ? 'success' : 'error');
      $$('.opts button', box).forEach(x => { x.disabled = true; if (opts[+x.dataset.k] === w) x.classList.add('ok'); });
      if (!ok) b.classList.add('no');
      setTimeout(() => (++i < N ? ask() : end()), 1100);
    });
  };
  const end = () => {
    box.innerHTML = `
      <div class="bar"><i style="width:100%"></i></div>
      <div class="q">${esc(t('quizScore', { s: num(score), n: num(N) }))}</div>
      <p>${esc(t(score === N ? 'quizPerfect' : score >= 3 ? 'quizGood' : 'quizTry'))}</p>
      <button class="btn" id="again">${esc(t('quizAgain'))}</button>`;
    $('#again', box).onclick = () => { play('tap'); start(); };
  };
  start();
}
