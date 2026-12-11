// الترجمة: نصوص الواجهة من ملفات js/i18n/<lang>.js، والمحتوى من حقول {ar, en, tr}.
import { settings } from './settings.js';
import ar from '../i18n/ar.js';
import en from '../i18n/en.js';
import tr from '../i18n/tr.js';

const DICTS = { ar, en, tr };
export const LANGS = [
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
  { code: 'tr', label: 'Türkçe' },
];

export const lang = () => settings.get('lang');
export const dir = () => (lang() === 'ar' ? 'rtl' : 'ltr');
/** اللغة لتنسيق الأرقام والتواريخ: أرقام عربية مشرقية في الواجهة العربية. */
export const locale = () => ({ ar: 'ar-u-nu-arab', en: 'en-GB', tr: 'tr-TR' })[lang()];

/** نص من الواجهة، مع تعويض {name} بالقيم. */
export function t(key, vars) {
  let s = DICTS[lang()]?.[key] ?? DICTS.ar[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  return s;
}

/** يختار القيمة بلغة المستخدم من حقل مترجم، ويرجع إلى العربية إن لم تتوفر. */
export const pick = v => (v && typeof v === 'object' && !Array.isArray(v) ? (v[lang()] ?? v.ar ?? '') : (v ?? ''));

export function applyLang() {
  document.documentElement.lang = lang();
  document.documentElement.dir = dir();
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
}
