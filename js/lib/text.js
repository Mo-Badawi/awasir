// توحيد النص للبحث: يتجاهل الحركات والهمزات والتاء المربوطة وحالة الأحرف وعلامات الحروف اللاتينية والتركية.
export function norm(s) {
  return String(s || '').toLowerCase()
    .replace(/ı/g, 'i')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[ً-ْٰـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ').trim();
}
