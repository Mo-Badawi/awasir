// موجّه بسيط يعتمد على وسم الرابط (#map، #country-ps ...).
const routes = [];
let cleanup = null;
export function route(pattern, load) { routes.push({ pattern, load }); }

export async function resolve(outlet, fallback) {
  const hash = location.hash.slice(1) || fallback();
  for (const r of routes) {
    const m = hash.match(r.pattern);
    if (!m) continue;
    if (typeof cleanup === 'function') cleanup();
    cleanup = null;
    const view = await r.load();
    // حاوية جديدة لكل صفحة: الصفحة السابقة إن تأخرت بياناتها تجد حاويتها منفصلة (isConnected = false) فلا تكتب فوق اللاحقة
    const host = document.createElement('div');
    host.style.display = 'contents';
    outlet.replaceChildren(host);
    window.scrollTo(0, 0);
    cleanup = await view.render(host, m.slice(1));
    return hash;
  }
  location.hash = fallback();
}
