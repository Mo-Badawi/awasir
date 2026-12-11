// مزوّد الهوية المحلي: يعمل قبل ربط الخادم.
// يحفظ الملف الشخصي على جهاز المستخدم فقط، ولا يحفظ كلمات المرور أبدًا.
import { store } from '../../lib/storage.js';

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

  /** @returns {{uid:string,name:string,country:string,email:string,guest:boolean}|null} */
  current() { return store.get(KEY); },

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
