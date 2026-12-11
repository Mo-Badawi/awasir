// صفحة البلد: نظرة عامة، المطبخ، العادات، اللهجة، ما يشتهر به، الدروس.
import { data } from '../services/index.js';
import { esc, $, $$, openDialog, num } from '../lib/dom.js';
import { flagHtml } from '../lib/flag.js';

const TABS = [
  ['overview', 'نظرة عامة'],
  ['food', 'المطبخ'],
  ['customs', 'عادات وتقاليد'],
  ['dialect', 'اللهجة'],
  ['famous', 'تشتهر بـ'],
  ['lessons', 'دروس'],
];

export async function render(el, [code]) {
  const c = await data.getCountry(code);
  if (!c) { el.innerHTML = '<p class="empty">لم نجد هذا البلد.</p>'; return; }
  if (!c.ready) {
    el.innerHTML = `<div class="wrap section"><h1>${esc(c.name)}</h1><p class="muted">لم تُضف بطاقة هذا البلد بعد.</p><a class="btn" href="#map">عودة إلى الخريطة</a></div>`;
    return;
  }
  document.title = `${c.name} · أواصر`;

  el.innerHTML = `
  <section class="hero" style="--c:${esc(c.accent)}">
    <div class="stripes">${flagHtml(c.flag, 'fill')}</div>
    <div class="shade"></div>
    <a class="back" href="#map-${esc(c.code.toLowerCase())}">→ الخريطة</a>
    <div class="wrap">
      <h1>${esc(c.name)}</h1>
      <p>${esc(c.tagline)}</p>
    </div>
    ${c.motif === 'tatreez' ? '<div class="motif-tatreez" aria-hidden="true"></div>' : ''}
  </section>
  <nav class="ctabs" aria-label="أقسام البلد"><div class="wrap"><div class="chips" role="tablist">
    ${TABS.map(([k, l], i) => `<button class="chip${i ? '' : ' on'}" role="tab" data-k="${k}" aria-selected="${!i}">${l}</button>`).join('')}
  </div></div></nav>
  <div class="wrap section" id="pane" style="--c:${esc(c.accent)}"></div>`;

  const heroFlag = $('.hero .flag', el);
  Object.assign(heroFlag.style, { width: '100%', height: '100%', borderRadius: 0, boxShadow: 'none', opacity: .9 });

  const pane = $('#pane', el);
  const show = k => {
    $$('.ctabs .chip', el).forEach(b => { b.classList.toggle('on', b.dataset.k === k); b.setAttribute('aria-selected', b.dataset.k === k); });
    pane.innerHTML = VIEWS[k](c);
    BIND[k]?.(pane, c);
  };
  $$('.ctabs .chip', el).forEach(b => b.onclick = () => {
    show(b.dataset.k);
    const top = $('.ctabs', el).offsetTop;
    if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
  });
  show('overview');
  return () => { document.title = 'أواصر'; };
}

const H = (t, sub = '') => `<h2 style="margin-top:8px">${esc(t)}</h2>${sub ? `<p class="muted">${esc(sub)}</p>` : ''}`;
const paras = arr => (arr || []).map(p => `<p>${esc(p)}</p>`).join('');
const items = (arr, f) => `<div class="grid">${(arr || []).map(f).join('')}</div>`;

const VIEWS = {
  overview: c => `
    ${paras(c.intro)}
    <div class="facts" style="margin:18px 0 28px">${(c.facts || []).map(f => `<div><span>${esc(f.k)}</span><b>${esc(f.v)}</b></div>`).join('')}</div>
    ${H('مناطقها', 'لكل منطقة طابعها ولهجتها وأكلها.')}
    <div style="margin-bottom:28px">${(c.regions || []).map(r => `<div class="region"><b>${esc(r.name)}</b><span>${esc(r.desc)}</span></div>`).join('')}</div>
    ${H('أماكن لا تفوتك')}
    ${items(c.places, p => `<div class="item"><h3>${esc(p.name)}</h3><div class="meta">${esc(p.city)}</div><p style="margin:0">${esc(p.desc)}</p></div>`)}
    <div style="height:28px"></div>
    ${H('أعلام من أهلها')}
    ${(c.people || []).map(p => `<div class="person"><span class="av" aria-hidden="true">${esc(p.name.replace(/^(الإمام|الشيخ)\s+/, '')[0])}</span><div><h3 style="margin:0">${esc(p.name)}</h3><div class="muted small">${esc(p.years)}</div><p style="margin:4px 0 0">${esc(p.desc)}</p></div></div>`).join('')}`,

  food: c => `
    ${H('على سفرة ' + c.name, c.foodIntro)}
    ${items(c.food, f => `<div class="item"><h3>${esc(f.name)}</h3><div class="meta">${esc(f.region)}${f.when ? ` · ${esc(f.when)}` : ''}</div><p style="margin:0">${esc(f.desc)}</p></div>`)}`,

  customs: c => `
    ${H('عادات وتقاليد')}
    <div class="list">${(c.traditions || []).map(t => `<div class="item"><h3>${esc(t.title)}</h3><p style="margin:0">${esc(t.body)}</p></div>`).join('')}</div>
    <div style="height:28px"></div>
    ${H('أغانٍ شعبية', 'تسمعها في الأعراس وحلقات الدبكة.')}
    ${items(c.songs, s => `<div class="item"><h3>${esc(s.name)}</h3><p style="margin:0">${esc(s.desc)}</p></div>`)}`,

  dialect: c => {
    const d = c.dialect || {};
    const tags = [...new Set((d.words || []).map(w => w.tag).filter(Boolean))];
    return `
    ${H('لهجة أهلها')}
    ${paras(d.intro)}
    <div class="variants" style="margin:16px 0 8px">${(d.variants || []).map(v => `<div class="v"><span class="tag">${esc(v.name)}</span><div class="say">${esc(v.say)}</div><p class="small" style="margin:0">${esc(v.desc)}</p></div>`).join('')}</div>
    ${d.funFact ? `<p class="note">${esc(d.funFact)}</p>` : ''}

    <div class="card quiz" id="quiz" style="margin:24px 0;border-top:4px solid var(--c)"></div>

    ${H('قاموس الكلمات', 'كلمات يومية، وأخرى قد تُفهم خطأ إن سمعتها أول مرة.')}
    <div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
      <input id="wq" type="search" placeholder="ابحث عن كلمة أو معنى" aria-label="ابحث في الكلمات"></div>
    <div class="chips" id="wtags" style="margin-top:8px"><button class="chip on" data-t="">الكل</button>${tags.map(t => `<button class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div id="words"></div>

    <div style="height:28px"></div>
    ${H('قل وردّ', 'عبارات المجاملة اليومية وردودها.')}
    ${(d.phrases || []).map(p => `<div class="phrase"><span class="a">${esc(p.say)}</span><span class="arrow">←</span><span class="b">${esc(p.reply)}</span><span class="when">${esc(p.when)}</span></div>`).join('')}

    <div style="height:28px"></div>
    ${H('أمثال شعبية')}
    ${items(d.proverbs, p => `<div class="proverb"><p>«${esc(p.p)}»</p><span class="muted">${esc(p.m)}</span></div>`)}`;
  },

  famous: c => `
    ${H(c.name + ' تشتهر بـ')}
    ${items(c.famousFor, f => `<div class="item"><h3>${esc(f.name)}</h3><div class="meta">${esc(f.place)}</div><p style="margin:0">${esc(f.desc)}</p></div>`)}`,

  lessons: c => `
    ${H('دروس قصيرة', 'اقرأ درسًا في دقائق، ثم شاركه في المجموعة.')}
    <div class="list">${(c.lessons || []).map((l, i) => `
      <button class="item lesson" data-i="${i}">
        <span class="meta"><span class="tag">${num(l.minutes)} دقائق</span></span>
        <h3>${esc(l.title)}</h3><p class="muted" style="margin:0">${esc(l.summary)}</p>
      </button>`).join('')}</div>`,
};

const BIND = {
  dialect(pane, c) {
    const words = c.dialect?.words || [];
    const list = $('#words', pane);
    let q = '', tag = '';
    const norm = s => String(s || '').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    const draw = () => {
      const nq = norm(q);
      const hits = words.filter(w => (!tag || w.tag === tag) && (!nq || norm(w.w + ' ' + w.m + ' ' + (w.ex || '')).includes(nq)));
      list.innerHTML = hits.length ? hits.map(w => `
        <div class="word${w.tag === 'قد تُفهم خطأ' ? ' warn' : ''}">
          <span class="w">${esc(w.w)}</span><span class="tag">${esc(w.tag || '')}</span>
          <span class="m">${esc(w.m)}</span>
          ${w.ex ? `<span class="ex"><q>${esc(w.ex)}</q>${w.note ? ` · ${esc(w.note)}` : ''}</span>` : ''}
        </div>`).join('') : '<p class="empty">لا نتائج.</p>';
    };
    $('#wq', pane).oninput = e => { q = e.target.value; draw(); };
    $$('#wtags .chip', pane).forEach(b => b.onclick = () => {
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
      <span class="tag">اختبر نفسك · السؤال ${num(i + 1)} من ${num(N)}</span>
      <div class="q">ماذا تعني «${esc(w.w)}»؟</div>
      <div class="opts">${opts.map((o, k) => `<button data-k="${k}">${esc(o.m)}</button>`).join('')}</div>`;
    $$('.opts button', box).forEach(b => b.onclick = () => {
      const pick = opts[+b.dataset.k];
      const ok = pick === w;
      if (ok) score++;
      $$('.opts button', box).forEach(x => { x.disabled = true; if (opts[+x.dataset.k] === w) x.classList.add('ok'); });
      if (!ok) b.classList.add('no');
      setTimeout(() => (++i < N ? ask() : end()), 1100);
    });
  };
  const end = () => {
    const msg = score === N ? 'ممتاز! صرت تحكي مثل أهلها.' : score >= 3 ? 'منيح كتير! شوية تدريب وبتصير أستاذ.' : 'بداية طيبة، اقرأ القاموس وجرّب مرة أخرى.';
    box.innerHTML = `
      <div class="bar"><i style="width:100%"></i></div>
      <div class="q">نتيجتك ${num(score)} من ${num(N)}</div>
      <p>${esc(msg)}</p>
      <button class="btn" id="again">جولة جديدة</button>`;
    $('#again', box).onclick = start;
  };
  start();
}
