// مزوّد الهوية المحلي: يعمل قبل ربط الخادم.
// يحفظ الملف الشخصي على جهاز المستخدم فقط، ولا يحفظ كلمات المرور أبدًا.
import { store } from '../../lib/storage.js';
import { ADMIN_CODE_HASH } from '../../config.js';

const KEY = 'session';
const listeners = new Set();
const emit = () => listeners.forEach(fn => fn(auth.current()));
const uid = () => 'local-' + Math.random().toString(36).slice(2, 10);

export class AuthError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

export const auth = {
  /** هل يدعم هذا المزوّد الحسابات الحقيقية؟ */
  supportsAccounts: false,

  /** @returns {{uid:string,name:string,country:string,email:string,guest:boolean,role?:'admin'|'member'}|null} */
  current() {
    const s = store.get(KEY);
    return s && { ...s, incomplete: !s.name || !/^[A-Z]{2}$/.test(s.country || '') || !s.email };
  },
  takeNotice: () => '',

  /** هل المستخدم الحالي مشرف؟ */
  isAdmin() { return this.current()?.role === 'admin'; },

  /** يفعّل صلاحية المشرف على هذا الجهاز إذا طابق الرمز. */
  async unlockAdmin(code) {
    const bytes = new TextEncoder().encode(String(code || '').trim());
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
    if (hash !== ADMIN_CODE_HASH) throw new AuthError('bad-admin-code', 'الرمز غير صحيح.');
    const s = { ...(this.current() || { uid: uid(), name: '', country: '', email: '', guest: true }), role: 'admin' };
    store.set(KEY, s); emit(); return s;
  },

  /** يلغي صلاحية المشرف على هذا الجهاز. */
  async dropAdmin() {
    const s = { ...this.current(), role: 'member' };
    store.set(KEY, s); emit(); return s;
  },

  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  async signUp({ name, email, country, password }) {
    if (!name?.trim()) throw new AuthError('name-required', 'اكتب اسمك.');
    if (!/^[A-Z]{2}$/.test(country || '')) throw new AuthError('country-required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email?.trim() || '')) throw new AuthError('bad-email');
    if (!password) throw new AuthError('password-required');
    const s = { uid: this.current()?.uid || uid(), name: name.trim(), email: email.trim(), country, guest: false, localOnly: true, role: this.current()?.role };
    store.set(KEY, s); emit(); return s;
  },

  async completeProfile({ name, country }) {
    if (!name?.trim()) throw new AuthError('name-required');
    if (!/^[A-Z]{2}$/.test(country || '')) throw new AuthError('country-required');
    return this.updateProfile({ name: name.trim(), country });
  },

  async signIn() {
    throw new AuthError('backend-unavailable', 'تسجيل الدخول يعمل بعد ربط الخادم. تابع الآن دون حساب، وستبقى بياناتك على جهازك.');
  },

  async updateProfile(patch) {
    const s = { ...this.current(), ...patch };
    if (!s.name?.trim()) throw new AuthError('name-required');
    if (!/^[A-Z]{2}$/.test(s.country || '')) throw new AuthError('country-required');
    store.set(KEY, s); emit(); return s;
  },

  async signOut() { store.remove(KEY); emit(); },
};
