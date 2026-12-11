// تخزين محلي آمن: قد يكون التخزين معطلًا في بعض المتصفحات المضمّنة، فلا ينهار التطبيق.
const PREFIX = 'awasir:';
const memory = new Map();
export const store = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch { return memory.has(key) ? memory.get(key) : fallback; }
  },
  set(key, value) {
    memory.set(key, value);
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* يبقى في الذاكرة */ }
  },
  remove(key) {
    memory.delete(key);
    try { localStorage.removeItem(PREFIX + key); } catch { /* لا شيء */ }
  },
};
