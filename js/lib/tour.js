// الجولات التعريفية: تسلّط الضوء على عنصر تلو الآخر مع بطاقة شرح، وتنتقل بين الصفحات عند الحاجة.
// تظهر كل جولة تلقائيًا مرة واحدة (يُحفظ ذلك على الجهاز)، ويمكن تخطيها، وإعادتها من صفحة «المساعدة».
import { store } from './storage.js';
import { esc, num } from './dom.js';
import { t } from './i18n.js';
import { play } from './sound.js';
import { TOURS } from './tours.js';

let active = null;
const seenKey = id => `tour:${id}`;
export const tourSeen = id => !!store.get(seenKey(id));

/** يشغّل الجولة مرة واحدة إن لم تُعرض من قبل. */
export function tourOnce(id, delay = 700) {
  if (tourSeen(id) || active) return;
  setTimeout(() => { if (!tourSeen(id) && !active && !document.querySelector('dialog[open]')) startTour(id); }, delay);
}

/** ينتظر ظهور العنصر في الصفحة (بعد الانتقال إليها). */
function waitFor(sel, ms = 3500) {
  return new Promise(res => {
    const t0 = performance.now();
    const tick = () => {
      const el = document.querySelector(sel);
      const r = el?.getBoundingClientRect();
      if (el && r.width && r.height) return res(el);
      if (performance.now() - t0 > ms) return res(null);
      requestAnimationFrame(tick);
    };
    tick();
  });
}

export async function startTour(id) {
  const steps = TOURS[id]?.();
  if (!steps?.length) return;
  active?.end(false);
  const root = document.createElement('div');
  root.className = 'tour';
  root.innerHTML = `<div class="tour-spot" aria-hidden="true"></div>
    <div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tourT" tabindex="-1">
      <div class="tour-step"></div><h3 id="tourT"></h3><p></p>
      <div class="tour-btns"><button class="btn line" data-a="skip"></button><span></span>
        <button class="btn alt" data-a="back"></button><button class="btn" data-a="next"></button></div>
    </div>`;
  document.body.append(root);
  const spot = root.querySelector('.tour-spot'), card = root.querySelector('.tour-card');
  let i = 0, target = null, busy = false;

  const place = () => {
    const pad = 8, vw = root.clientWidth, vh = root.clientHeight;
    if (!target) {
      spot.style.cssText = `left:${vw / 2}px;top:${vh / 2}px;width:0;height:0`;
      card.style.cssText = `left:50%;top:50%;transform:translate(-50%,-50%)`;
      return;
    }
    // الإحداثيات نسبةً إلى طبقة الجولة نفسها: في الصفحات العربية يكون شريط التمرير يسارًا فيزيح أصل العناصر الثابتة
    const o = root.getBoundingClientRect(), b = target.getBoundingClientRect();
    const r = { left: b.left - o.left, top: b.top - o.top, width: b.width, height: b.height, bottom: b.bottom - o.top };
    spot.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
    const cw = Math.min(360, vw - 24), ch = card.offsetHeight;
    const below = r.bottom + pad + 12, above = r.top - pad - 12 - ch;
    const top = below + ch < vh - 8 ? below : above > 8 ? above : Math.max(8, vh - ch - 8);
    const left = Math.min(Math.max(12, r.left + r.width / 2 - cw / 2), vw - cw - 12);
    card.style.cssText = `left:${left}px;top:${top}px;width:${cw}px`;
  };

  const show = async () => {
    busy = true;
    const s = steps[i];
    if (s.route && location.hash.slice(1) !== s.route) { location.hash = s.route; await new Promise(r => setTimeout(r, 350)); }
    target = s.sel ? await waitFor(s.sel) : null;
    if (!active) return; // أُغلقت أثناء الانتظار
    if (target) {
      // تمرير عمودي للصفحة فقط: scrollIntoView قد يزيح حاويات مقصوصة أفقيًا في الصفحات العربية
      const r = target.getBoundingClientRect(), vh = document.documentElement.clientHeight;
      if (r.top < 70 || r.bottom > vh - 90) scrollBy({ top: r.top + r.height / 2 - vh / 2, behavior: 'instant' });
      await new Promise(r => requestAnimationFrame(r));
    }
    root.classList.toggle('centered', !target);
    root.querySelector('.tour-step').textContent = t('tourStep', { n: num(i + 1), of: num(steps.length) });
    root.querySelector('h3').textContent = s.title;
    root.querySelector('p').textContent = s.text;
    const [skip, back, next] = ['skip', 'back', 'next'].map(a => root.querySelector(`[data-a=${a}]`));
    skip.textContent = t('tourSkip');
    skip.hidden = i === steps.length - 1;
    back.textContent = t('tourBack');
    back.hidden = i === 0;
    next.textContent = i === steps.length - 1 ? t('tourDone') : t('tourNext');
    place();
    card.focus({ preventScroll: true });
    busy = false;
  };

  const end = (done = true) => {
    if (!active) return;
    store.set(seenKey(id), done ? 'done' : 'skipped');
    removeEventListener('resize', place);
    removeEventListener('scroll', place, true);
    removeEventListener('keydown', key, true);
    root.remove();
    active = null;
    play(done ? 'success' : 'close');
  };
  const go = d => {
    if (busy) return;
    if (i + d >= steps.length) return end(true);
    i = Math.max(0, i + d); play('tap'); show();
  };
  const key = e => {
    if (e.key === 'Escape') { e.preventDefault(); end(false); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const rtl = document.documentElement.dir === 'rtl';
      go((e.key === 'ArrowLeft') === rtl ? 1 : -1);
    }
  };
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'skip') end(false); else if (a === 'back') go(-1); else if (a === 'next') go(1);
  });
  addEventListener('resize', place);
  addEventListener('scroll', place, true);
  addEventListener('keydown', key, true);
  active = { end };
  play('open');
  show();
}
