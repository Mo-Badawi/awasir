// الخريطة التفاعلية: سحب وتكبير باللمس والفأرة، والضغط على بلد يضيئه بألوان علمه ويفتح بطاقته.
import { data } from '../services/index.js';
import { esc, $, $$, num } from '../lib/dom.js';
import { flagHtml, flagPattern } from '../lib/flag.js';
import { t, pick, lang } from '../lib/i18n.js';
import { play } from '../lib/sound.js';

const NS = 'http://www.w3.org/2000/svg';
const INERT = new Set(['EH']); // مناطق لا تُفتح لها بطاقة
const MIN_W = 4;

export async function render(el, [param]) {
  el.innerHTML = `<p class="loading">${esc(t('loadingMap'))}</p>`;
  const [map, index] = await Promise.all([data.getMap(), data.getCountryIndex()]);
  const L = lang();
  const meta = Object.fromEntries(index.map(c => [c.code, c]));
  const byId = Object.fromEntries(map.countries.map(c => [c.id, c]));

  const chips = [...index].sort((a, b) => (b.ready ? 1 : 0) - (a.ready ? 1 : 0))
    .map(c => `<button class="chip" data-id="${esc(c.code)}">${flagHtml(c.flag)}${esc(pick(c.name))}</button>`).join('');

  el.innerHTML = `
  <div class="mapview" id="mv">
    <svg class="map" id="svg" role="img" aria-label="${esc(t('mapLabel'))}">
      <defs id="defs">
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow id="glowfx" dx="0" dy="0" stdDeviation="1" style="flood-color:var(--c)" flood-opacity=".9"/>
        </filter>
      </defs>
      <g id="lands"></g><g id="marks"></g>
    </svg>
    <div class="maphint" id="hint">${esc(t('mapHint'))}</div>
    <div class="mapctl">
      <button id="zin" aria-label="${esc(t('zoomIn'))}">+</button>
      <button id="zout" aria-label="${esc(t('zoomOut'))}">−</button>
      <button id="zreset" aria-label="${esc(t('zoomReset'))}">⟲</button>
    </div>
    <div class="mapchips"><div class="chips" id="chips">${chips}</div></div>
    <aside class="sheet" id="sheet" aria-live="polite"></aside>
  </div>`;

  const mv = $('#mv', el), svg = $('#svg', el), lands = $('#lands', el), marks = $('#marks', el);
  const defs = $('#defs', el), sheet = $('#sheet', el);

  // رسم البلدان
  const paths = {};
  for (const c of map.countries) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', c.d);
    p.dataset.id = c.id;
    if (meta[c.id]?.ready) p.classList.add('has');
    if (INERT.has(c.id)) p.classList.add('inert');
    const tt = document.createElementNS(NS, 'title');
    tt.textContent = pick(c.n);
    p.append(tt);
    lands.append(p);
    paths[c.id] = p;
  }
  for (const c of index) if (c.flag) defs.append(flagPattern('flag-' + c.code, c.flag));

  // علامة واسم فوق البلدان الجاهزة لتسهيل اكتشافها
  const labels = [];
  for (const c of index.filter(c => c.ready && paths[c.code])) {
    const b = paths[c.code].getBBox();
    const pin = document.createElementNS(NS, 'circle');
    pin.setAttribute('class', 'pin');
    pin.setAttribute('cx', b.x + b.width / 2);
    pin.setAttribute('cy', b.y + b.height / 2);
    const txt = document.createElementNS(NS, 'text');
    txt.setAttribute('class', 'lbl');
    txt.textContent = pick(c.name);
    marks.append(pin, txt);
    labels.push({ pin, txt, b });
  }

  // حالة العرض
  const box = { x: map.box[0], y: map.box[1], w: map.box[2], h: map.box[3] };
  let v = fitAspect({ x: map.start[0], y: map.start[1], w: map.start[2], h: map.start[3] });
  let anim = 0;

  function aspect() { const r = svg.getBoundingClientRect(); return r.height / (r.width || 1); }
  function fitAspect(t) {
    const a = aspect();
    let { x, y, w, h } = t;
    if (h / w > a) { const nw = h / a; x -= (nw - w) / 2; w = nw; } else { const nh = w * a; y -= (nh - h) / 2; h = nh; }
    return { x, y, w, h };
  }
  function clamp(t) {
    const w = Math.min(Math.max(t.w, MIN_W), box.w), h = w * aspect();
    const x = Math.min(Math.max(t.x, box.x - w / 2), box.x + box.w - w / 2);
    const y = Math.min(Math.max(t.y, box.y - h / 2), box.y + box.h - h / 2);
    return { x, y, w, h };
  }
  function apply() {
    v = clamp(v);
    svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
    const px = v.w / (svg.clientWidth || 1); // وحدات الخريطة لكل بكسل
    $('#glowfx', el).setAttribute('stdDeviation', px * 5);
    for (const l of labels) {
      const r = px * 5, fs = px * 14;
      const big = l.b.width / px > 40; // البلد ظاهر بما يكفي فنخفي العلامة
      l.pin.setAttribute('r', r);
      l.pin.style.display = big ? 'none' : '';
      l.txt.setAttribute('x', l.b.x + l.b.width / 2);
      l.txt.setAttribute('y', l.b.y + l.b.height / 2 - r * 1.8);
      l.txt.style.fontSize = fs + 'px';
      l.txt.style.strokeWidth = px * 4 + 'px';
    }
  }
  function flyTo(target, ms = 650) {
    cancelAnimationFrame(anim);
    const from = { ...v }, to = clamp(fitAspect(target));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 0;
    const t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / (ms || 1)), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      v = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: 0 };
      apply();
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  function zoomAt(clientX, clientY, f) {
    const r = svg.getBoundingClientRect();
    const sx = v.x + (clientX - r.left) / r.width * v.w, sy = v.y + (clientY - r.top) / r.height * v.h;
    const nw = Math.min(Math.max(v.w * f, MIN_W), box.w), k = nw / v.w;
    v = { x: sx - (sx - v.x) * k, y: sy - (sy - v.y) * k, w: nw, h: 0 };
    apply();
  }
  const center = () => { const r = svg.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  // السحب والتكبير باللمس والفأرة
  const pts = new Map();
  let downTarget = null, travel = 0, pinch = null;
  svg.addEventListener('pointerdown', e => {
    cancelAnimationFrame(anim);
    svg.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { downTarget = e.target; travel = 0; }
    svg.classList.add('drag');
  });
  svg.addEventListener('pointermove', e => {
    const prev = pts.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    pts.set(e.pointerId, cur);
    const r = svg.getBoundingClientRect();
    if (pts.size === 1) {
      const dx = cur.x - prev.x, dy = cur.y - prev.y;
      travel += Math.abs(dx) + Math.abs(dy);
      v = { ...v, x: v.x - dx / r.width * v.w, y: v.y - dy / r.height * v.h };
      apply();
    } else if (pts.size === 2) {
      travel = 99;
      const [a, b] = [...pts.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y), mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (pinch) {
        zoomAt(mid.x, mid.y, pinch.dist / dist);
        v = { ...v, x: v.x - (mid.x - pinch.mid.x) / r.width * v.w, y: v.y - (mid.y - pinch.mid.y) / r.height * v.h };
        apply();
      }
      pinch = { dist, mid };
    }
  });
  const up = e => {
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size) return;
    svg.classList.remove('drag');
    const id = downTarget?.dataset?.id;
    if (e.type === 'pointerup' && travel < 8 && id) select(id);
    downTarget = null;
  };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(anim); zoomAt(e.clientX, e.clientY, Math.exp(e.deltaY * 0.0015)); }, { passive: false });
  $('#zin', el).onclick = () => zoomAt(...center(), 0.6);
  $('#zout', el).onclick = () => zoomAt(...center(), 1.6);
  $('#zreset', el).onclick = () => { closeSheet(); flyTo({ x: map.start[0], y: map.start[1], w: map.start[2], h: map.start[3] }); };
  $$('#chips .chip', el).forEach(b => b.onclick = () => select(b.dataset.id));

  // اختيار بلد
  let selected = null;
  async function select(id) {
    const c = byId[id];
    if (!c || INERT.has(id)) return;
    $('#hint', el).hidden = true;
    if (selected) { const p = paths[selected]; p.classList.remove('sel', 'pulse'); p.style.fill = ''; }
    selected = id;
    const m = meta[id];
    const p = paths[id];
    mv.style.setProperty('--c', m?.accent || 'var(--accent)');
    p.style.fill = m?.flag ? `url(#flag-${id})` : 'var(--accent)';
    p.classList.add('sel', 'pulse');
    lands.append(p); // إلى الواجهة
    $$('#chips .chip', el).forEach(b => b.classList.toggle('on', b.dataset.id === id));
    history.replaceState(null, '', '#map-' + id.toLowerCase());

    // نقرّب البلد ونتركه ظاهرًا فوق البطاقة
    const b = p.getBBox();
    const pad = Math.max(b.width, b.height) * 0.9 + 6;
    const wide = innerWidth >= 900;
    const tgt = fitAspect({ x: b.x - pad, y: b.y - pad, w: b.width + pad * 2, h: b.height + pad * 2 });
    // البطاقة على يسار الشاشة في العربية وعلى يمينها في غيرها
    if (wide) tgt.x += (L === 'ar' ? -1 : 1) * tgt.w * 0.22; else tgt.y += tgt.h * 0.22;
    play('select');
    flyTo(tgt);
    await openSheet(c, m);
  }

  async function openSheet(c, m) {
    const name = pick(c.n);
    const basics = [
      m?.capital && [t('capital'), pick(m.capital)],
      c.a && [t('area'), t('areaValue', { n: num(Math.round(c.a)) })],
      c.r && [t('continent'), t('region' + c.r)],
    ].filter(Boolean);
    const head = `
      <div class="grab"></div>
      <button class="x" id="sx" aria-label="${esc(t('close'))}">×</button>
      <div class="sh-head">${m?.flag ? flagHtml(m.flag, 'lg') : ''}<div><h2>${esc(name)}</h2>
      ${m?.tagline ? `<span class="muted small">${esc(pick(m.tagline))}</span>` : ''}</div></div>
      <div class="facts" style="margin-top:14px">${basics.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
    play('open');
    if (m?.ready) {
      sheet.innerHTML = head + '<p class="loading">…</p>';
      sheet.classList.add('open');
      const full = await data.getCountry(c.id, L);
      if (selected !== c.id) return;
      const word = full.dialect?.words?.[0];
      sheet.innerHTML = head + `
        <div class="quick">
          <div><span>${esc(t('famousDish'))}</span><b>${esc(full.food?.[0]?.name || '')}</b></div>
          <div><span>${esc(t('dialectWord'))}</span><b lang="ar">${esc(word?.w || '')}</b></div>
          <div><span>${esc(t('mustSee'))}</span><b>${esc(full.places?.[0]?.name || '')}</b></div>
        </div>
        <p>${esc(full.intro?.[0] || '')}</p>
        <a class="btn block" href="#country-${esc(c.id.toLowerCase())}">${esc(t('enterCountry', { name }))}</a>`;
    } else {
      sheet.innerHTML = head + `
        <p style="margin-top:14px">${esc(t('cardMissing', { name }))}</p>
        <p class="muted">${esc(t('cardMissingHelp', { name }))}</p>`;
    }
    sheet.classList.add('open');
    $('#sx', sheet).onclick = () => { play('close'); closeSheet(); };
  }

  function closeSheet() {
    sheet.classList.remove('open');
    if (selected) { const p = paths[selected]; p.classList.remove('sel', 'pulse'); p.style.fill = ''; }
    selected = null;
    $$('#chips .chip', el).forEach(b => b.classList.remove('on'));
    history.replaceState(null, '', '#map');
  }

  const ro = new ResizeObserver(() => { v = fitAspect(v); apply(); });
  ro.observe(svg);
  apply();
  if (param) setTimeout(() => select(param.toUpperCase()), 150);

  return () => { ro.disconnect(); cancelAnimationFrame(anim); };
}
