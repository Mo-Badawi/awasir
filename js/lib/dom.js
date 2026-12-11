// أدوات صغيرة للتعامل مع الصفحة.
import { locale, t } from './i18n.js';
import { play } from './sound.js';
const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** يهرّب أي نص قبل إدخاله في قالب HTML. كل ما يأتي من البيانات يمر من هنا. */
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => MAP[c]);
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

let toastTimer;
export function toast(text, ms = 3200) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/** يفتح نافذة منبثقة بعنوان ومحتوى HTML جاهز (مُهرَّب مسبقًا). */
export function openDialog(title, bodyHtml) {
  const d = document.createElement('dialog');
  d.innerHTML = `<div class="d-head"><h2>${esc(title)}</h2><button class="close" aria-label="${esc(t('close'))}">×</button></div><div class="d-body">${bodyHtml}</div>`;
  document.body.append(d);
  d.querySelector('.close').onclick = () => d.close();
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.showModal();
  play('open');
  return d;
}

export const num = (n, opts) => new Intl.NumberFormat(locale(), opts).format(n);
