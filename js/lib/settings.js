// إعدادات المستخدم: اللغة والمظهر والصوت. تُحفظ على الجهاز، ويُبلَّغ المشتركون عند تغيّرها.
import { store } from './storage.js';

const KEY = 'settings';
// العربية لغة البداية لأغلب الأعضاء، والتركية لمن جهازه بالتركية. والإنجليزية تُختار يدويًا.
const detectLang = () => ((navigator.language || '').toLowerCase().startsWith('tr') ? 'tr' : 'ar');
const DEFAULTS = { lang: null, theme: 'system', sound: true, volume: 0.6, mapSouth: true }; // mapSouth: خريطة الإدريسي
let state = { ...DEFAULTS, ...store.get(KEY, {}) };
if (!state.lang) state.lang = detectLang();
const listeners = new Set();

export const settings = {
  get: k => state[k],
  all: () => ({ ...state }),
  set(patch) {
    const before = state;
    state = { ...state, ...patch };
    store.set(KEY, state);
    applyTheme();
    listeners.forEach(fn => fn(state, before));
  },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

/** المظهر: light أو dark يُفرض على الصفحة، وsystem يتبع إعداد الجهاز. */
export function applyTheme() {
  const root = document.documentElement;
  if (state.theme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', state.theme);
  const dark = state.theme === 'dark' || (state.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#162024' : '#FFFFFF');
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
