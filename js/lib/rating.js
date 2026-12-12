// تقييم العضو حسب الحضور: من اللقاءات التي أخذ فيها المشرف الحضور منذ انضمام العضو.
// في سجل اللقاء: true حضر، false سجّل «سأحضر» ولم يحضر، وغياب اسمه يعني أنه لم يسجّل ولم يحضر.
// من سجّل ولم يحضر يُخصم عليه نصف لقاء، لأن تسجيله أخذ مكانًا ووعدًا.
import { esc } from './dom.js';
import { t } from './i18n.js';

/**
 * @param {string} uid
 * @param {string} joinedAt  تاريخ الانضمام (ISO)، أو فارغ
 * @param {{id:string,start?:string}[]} meetings
 * @param {Record<string, Record<string, boolean>>} attendance
 */
export function ratingFor(uid, joinedAt, meetings, attendance) {
  const joined = joinedAt ? Date.parse(joinedAt) : 0;
  let held = 0, came = 0, noShow = 0;
  for (const m of meetings) {
    const a = attendance[m.id];
    if (!a) continue;
    // لقاء قبل انضمامه لا يُحسب عليه، إلا إن كان له فيه سجل
    if (!(uid in a) && m.start && Date.parse(m.start) < joined) continue;
    held++;
    if (a[uid] === true) came++;
    else if (a[uid] === false) noShow++;
  }
  const score = held ? Math.max(0, came - noShow / 2) / held : null;
  return { held, came, noShow, score, stars: score == null ? null : Math.round(score * 5) };
}

/** نجوم من خمس، مع وصف نصي لقارئات الشاشة. */
export function starsHtml(r) {
  if (!r || r.stars == null) return `<span class="stars none">${esc(t('noRatingYet'))}</span>`;
  const label = t('ratingLabel', { came: r.came, held: r.held });
  return `<span class="stars" role="img" aria-label="${esc(label)}" title="${esc(label)}">${'★'.repeat(r.stars)}<i>${'★'.repeat(5 - r.stars)}</i></span>`;
}

/** سطر قصير: «حضر ٣ من ٤ · سجّل ولم يحضر ١». */
export function ratingText(r, num = String) {
  if (!r?.held) return t('noRatingYet');
  return t('ratingLabel', { came: num(r.came), held: num(r.held) }) + (r.noShow ? ` · ${t('noShows', { n: num(r.noShow) })}` : '');
}
