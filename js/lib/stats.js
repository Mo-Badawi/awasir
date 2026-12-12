// أرقام البلد من الفهرس (data/countries.json ← tools/stats.mjs): المساحة والسكان والعملة وغيرها.
import { t, pick, lang, locale } from './i18n.js';
import { num } from './dom.js';

/** عدد السكان بصيغة مختصرة: «١١٦٫٥ مليون» */
export const popText = n => new Intl.NumberFormat(locale(), { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 1 }).format(n);
export const areaText = n => t('areaValue', { n: num(Math.round(n)) });
const dayText = md => {
  const [m, d] = md.split('-').map(Number);
  return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(Date.UTC(2000, m - 1, d));
};
const tzText = off => `${lang() === 'ar' ? 'غرينتش' : 'UTC'}${off === '+0' ? '' : ' ' + off.replace(/\d+/, x => num(+x))}`;

/** أزواج [العنوان، القيمة] لعرضها في شبكة الحقائق. full: كل الحقول، وإلا الأساسية فقط. */
export function statRows(meta, { full = true } = {}) {
  const s = meta?.stats;
  const rows = [meta?.capital && [t('capital'), pick(meta.capital)]];
  if (s) {
    rows.push([t('area'), areaText(s.area)]);
    rows.push([s.popNote ? pick(s.popNote) : t('population'), popText(s.pop)]);
    if (full) {
      rows.push([t('currency'), pick(s.currency.name) + (s.currency.code ? ` (${s.currency.code})` : '')]);
      rows.push([t('officialLangs'), pick(s.langs)]);
      if (s.day) rows.push([t('nationalDay'), dayText(s.day)]);
      rows.push([t('timeZone'), tzText(s.tz)]);
      rows.push([t('callingCode'), `\u2066${s.dial}\u2069`]);
      rows.push([t('webDomain'), `\u2066.${s.domain || meta.code.toLowerCase()}\u2069`]);
    }
  }
  return rows.filter(Boolean);
}
