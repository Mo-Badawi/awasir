// المساعدة: إعادة الجولات التعريفية، والأسئلة الشائعة، ومكان المساعد الذكي القادم.
import { auth, data } from '../services/index.js';
import { esc, $$ } from '../lib/dom.js';
import { t, pick } from '../lib/i18n.js';
import { startTour, tourSeen } from '../lib/tour.js';

export async function render(el) {
  const admin = auth.isAdmin?.();
  const { faq } = await data.getHelp();
  const list = faq.filter(f => !f.admin || admin);
  const tour = (id, title, sub) => `
    <button class="tour-card-btn" data-tour="${id}">
      <span class="ico" aria-hidden="true">▶</span>
      <span><b>${esc(title)}</b><span class="small muted">${esc(sub)}</span></span>
      ${tourSeen(id) ? `<span class="tag">${esc(t('tourSeenTag'))}</span>` : ''}
    </button>`;

  el.innerHTML = `
  <section class="hello" style="padding-bottom:24px"><div class="wrap">
    <h1>${esc(t('helpTitle'))}</h1>
    <p>${esc(t('helpLead'))}</p>
  </div></section>
  <div class="wrap section">
    <h2>${esc(t('toursTitle'))}</h2>
    <div class="list">
      ${tour('member', t('tourMember'), t('tourMemberSub'))}
      ${admin ? tour('admin', t('tourAdmin'), t('tourAdminSub')) : ''}
    </div>

    <h2 style="margin-top:28px">${esc(t('faqTitle'))}</h2>
    <div class="faq">${list.map(f => `
      <details class="card${f.admin ? ' adm' : ''}"><summary>${f.admin ? `<span class="badge">${esc(t('adminBadge'))}</span> ` : ''}${esc(pick(f.q))}</summary><p>${esc(pick(f.a))}</p></details>`).join('')}
    </div>

    <div class="card bot-soon">
      <span class="ico" aria-hidden="true">✦</span>
      <div><b>${esc(t('botSoon'))}</b><p class="small muted" style="margin:4px 0 0">${esc(t('botSoonSub'))}</p></div>
    </div>
  </div>`;
  $$('[data-tour]', el).forEach(b => b.onclick = () => startTour(b.dataset.tour));
}
