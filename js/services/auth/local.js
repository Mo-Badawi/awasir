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
  current() { return store.get(KEY); },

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

  async continueAsGuest() {
    const s = { uid: uid(), name: '', country: '', email: '', guest: true };
    store.set(KEY, s); emit(); return s;
  },

  async signUp({ name, email, country }) {
    if (!name?.trim()) throw new AuthError('name-required', 'اكتب اسمك.');
    const s = { uid: this.current()?.uid || uid(), name: name.trim(), email: (email || '').trim(), country: country || '', guest: false, localOnly: true };
    store.set(KEY, s); emit(); return s;
  },

  async signIn() {
    throw new AuthError('backend-unavailable', 'تسجيل الدخول يعمل بعد ربط الخادم. تابع الآن دون حساب، وستبقى بياناتك على جهازك.');
  },

  async updateProfile(patch) {
    const s = { ...this.current(), ...patch };
    store.set(KEY, s); emit(); return s;
  },

  async signOut() { store.remove(KEY); emit(); },
};
