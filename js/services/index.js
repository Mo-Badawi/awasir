// نقطة الدخول الوحيدة للخدمات. الواجهات لا تعرف من أين تأتي البيانات.
// كل مزوّد يطبّق الواجهة نفسها الموصوفة في docs/architecture.md.
import { BACKEND } from '../config.js';

const providers = {
  local: () => Promise.all([import('./auth/local.js'), import('./data/local.js')]),
  firebase: () => Promise.all([import('./auth/firebase.js'), import('./data/firebase.js')]),
};

const [authMod, dataMod] = await providers[BACKEND]();
export const auth = authMod.auth;
export const data = dataMod.data;
export const backend = BACKEND;
