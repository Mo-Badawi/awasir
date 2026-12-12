// «أرض واحدة بلا حدود»: كل لقاء انتهى يربط بلدانه (بلدا الفقرة والبلدان المشاركة) في كيان واحد،
// والحدود بين بلدين في الكيان نفسه تختفي من الخريطة. الربط متعدٍّ: ما التقى بالواسطة يتحد أيضًا.

/** هل انتهى اللقاء؟ بموعده ومدته إن وُجد الموعد، وإلا بانقضاء شهره. */
export function meetingEnded(m, now = Date.now()) {
  if (m.start) return new Date(m.start).getTime() + (m.durationMin || 90) * 6e4 < now;
  if (!m.ym) return false;
  const [y, mo] = m.ym.split('-').map(Number);
  return new Date(y, mo, 1).getTime() < now; // أول الشهر التالي
}

/** بلدان اللقاء كلها: بلدا الفقرة ثم المشاركون، بلا تكرار. */
export const meetingCountries = m => [...new Set([...(m.countries || []), ...(m.joined || [])])];

/** يجمع البلدان في كيانات (اتحاد ومجموعات منفصلة). يُرجع: الرمز ← ممثّل الكيان، لكل بلد ارتبط بغيره.
 *  parentOf: الإقليم ← بلده الأم (كردستان العراق ← العراق)، فيُحسب الإقليم بلده الأم. */
export function unions(meetings, now = Date.now(), parentOf = {}) {
  const parent = new Map();
  const find = x => { while (parent.get(x) !== x) { parent.set(x, parent.get(parent.get(x))); x = parent.get(x); } return x; };
  const add = x => { if (!parent.has(x)) parent.set(x, x); };
  for (const m of meetings) {
    if (!meetingEnded(m, now)) continue;
    const list = [...new Set(meetingCountries(m).map(c => parentOf[c] || c))];
    if (list.length < 2) continue;
    list.forEach(add);
    for (const c of list.slice(1)) parent.set(find(c), find(list[0]));
  }
  return new Map([...parent.keys()].map(c => [c, find(c)]));
}

/** الحدود التي زالت: كل حدّ بين بلدين في الكيان نفسه. borders: [[أ، ب، مسار], …] */
export function goneBorders(borders, groups) {
  return borders.filter(([a, b]) => groups.has(a) && groups.get(a) === groups.get(b));
}
