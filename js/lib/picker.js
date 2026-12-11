// قائمة منسدلة للبلدان قابلة للبحث: تكتب جزءًا من الاسم بأي من اللغات الثلاث فتظهر البلدان المطابقة.
// تتبع نمط «combobox» في إرشادات الوصول: الأسهم للتنقل، و«إدخال» للاختيار، و«هروب» للإغلاق.
import { esc } from './dom.js';
import { flagHtml } from './flag.js';
import { pick, lang } from './i18n.js';
import { norm } from './text.js';

let seq = 0;

/** عناصر القائمة من بيانات الخريطة، مرتبة أبجديًا بلغة المستخدم. */
export function countryItems(map) {
  return map.countries
    .map(c => ({ id: c.id, label: pick(c.n), keys: norm(`${c.n.ar} ${c.n.en} ${c.n.tr} ${c.id}`) }))
    .sort((a, b) => a.label.localeCompare(b.label, lang()));
}

/**
 * HTML القائمة. تُفعَّل بعد إدراجها بـ bindPickers.
 * @param {{id?:string,name?:string,value?:string,placeholder:string,label?:string}} o
 */
export function pickerHtml(items, o) {
  const cur = items.find(i => i.id === o.value);
  const list = `pk${++seq}`;
  return `<div class="picker${cur ? ' has' : ''}">
    ${o.name ? `<input type="hidden" name="${esc(o.name)}" value="${esc(cur?.id || '')}">` : ''}
    <div class="pk-field">
      <span class="pk-flag">${cur ? flagHtml(cur.id) : searchIcon}</span>
      <input ${o.id ? `id="${esc(o.id)}"` : ''} class="pk-input" type="text" role="combobox" autocomplete="off" spellcheck="false"
        aria-autocomplete="list" aria-expanded="false" aria-controls="${list}" ${o.label ? `aria-label="${esc(o.label)}"` : ''}
        placeholder="${esc(o.placeholder)}" value="${esc(cur?.label || '')}">
      <span class="pk-caret" aria-hidden="true">▾</span>
    </div>
    <ul class="pk-list" role="listbox" id="${list}" hidden></ul>
  </div>`;
}
const searchIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';

/** يفعّل كل القوائم داخل العنصر. onPick(id) يُستدعى عند الاختيار. */
export function bindPickers(root, items, onPick) {
  for (const box of root.querySelectorAll('.picker:not([data-ready])')) bind(box, items, onPick);
}

/** يضبط القيمة المختارة من الخارج (مثلًا بعد تفريغ النموذج). */
export function setPicker(box, id) { box?._set?.(id); }

function bind(box, items, onPick) {
  box.dataset.ready = '1';
  const input = box.querySelector('.pk-input'), list = box.querySelector('.pk-list');
  const hidden = box.querySelector('input[type=hidden]'), flag = box.querySelector('.pk-flag');
  let value = hidden?.value || '', shown = [], active = -1;
  const byId = Object.fromEntries(items.map(i => [i.id, i]));

  const set = id => {
    value = id && byId[id] ? id : '';
    if (hidden) hidden.value = value;
    input.value = value ? byId[value].label : '';
    flag.innerHTML = value ? flagHtml(value) : searchIcon;
    box.classList.toggle('has', !!value);
  };
  box._set = set;

  const render = () => {
    const q = norm(input.value === byId[value]?.label ? '' : input.value);
    const starts = [], has = [];
    for (const i of items) {
      if (!q) { starts.push(i); continue; }
      if (i.keys.split(' ').some(w => w.startsWith(q)) || i.keys.startsWith(q)) starts.push(i);
      else if (i.keys.includes(q)) has.push(i);
    }
    shown = [...starts, ...has];
    active = shown.length ? Math.max(0, shown.findIndex(i => i.id === value)) : -1;
    list.innerHTML = shown.length
      ? shown.map((i, n) => `<li role="option" id="${list.id}-${n}" data-id="${esc(i.id)}" aria-selected="${i.id === value}">${flagHtml(i.id)}<span>${esc(i.label)}</span></li>`).join('')
      : `<li class="pk-none" aria-disabled="true">—</li>`;
    mark();
  };
  const mark = () => {
    list.querySelectorAll('[role=option]').forEach((li, n) => li.classList.toggle('on', n === active));
    const li = list.children[active];
    if (li && li.getAttribute('role') === 'option') { input.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  };
  const open = () => { if (!list.hidden) return; list.hidden = false; input.setAttribute('aria-expanded', 'true'); render(); };
  const close = () => {
    list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant');
    input.value = value ? byId[value].label : (onPick ? input.value : '');
  };
  const choose = id => {
    set(id); close();
    box.dispatchEvent(new CustomEvent('pick', { detail: id, bubbles: true }));
    onPick?.(id);
  };

  input.addEventListener('focus', () => { input.select(); open(); });
  input.addEventListener('click', open);
  input.addEventListener('input', () => { list.hidden = false; input.setAttribute('aria-expanded', 'true'); render(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); open();
      if (shown.length) { active = (active + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length; mark(); }
    } else if (e.key === 'Enter') {
      if (!list.hidden && shown[active]) { e.preventDefault(); choose(shown[active].id); }
    } else if (e.key === 'Escape') { if (!list.hidden) { e.preventDefault(); close(); } }
  });
  // نختار عند «click» لا عند بدء اللمس، كي يبقى تمرير القائمة بالإصبع ممكنًا
  let pressing = false;
  input.addEventListener('blur', () => setTimeout(() => { if (!pressing && !box.contains(document.activeElement)) close(); }, 200));
  list.addEventListener('pointerdown', () => { pressing = true; });
  list.addEventListener('pointercancel', () => { pressing = false; input.focus({ preventScroll: true }); });
  list.addEventListener('mousedown', e => e.preventDefault());
  list.addEventListener('click', e => {
    pressing = false;
    const li = e.target.closest('[role=option]');
    if (li) choose(li.dataset.id); else input.focus({ preventScroll: true });
  });
}
