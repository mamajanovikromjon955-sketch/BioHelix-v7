// Ishga tushirish:  node masala_atf_selftest.js [pdf-matn-fayli]
// 1) Har bir bosqich namunasi (sample) PDF dagi 1-masala javobiga mos kelishini tekshiradi
//    (pdf-matn-fayli: `pdftotext -layout ATF.pdf atf.txt` natijasi; berilmasa faqat ichki jadval bilan).
// 2) Har bir bosqichning tasodifiy masalalarini (3 til x 150) yaroqliligini tekshiradi.
global.window = global; require('./masala_templates_atf.js');
const fs = require('fs');
const B = MASALA_ATF_BANK; let bad = 0, n = 0;
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
console.log('bosqichlar:', B.allStages.length, ' boblar:', B.chapters.length);

// PDF dan javoblarni to'g'ridan-to'g'ri o'qiymiz
const order = [];
[['A', 20], ['B', 25], ['C', 11], ['D', 10], ['E', 21]].forEach(([p, c]) => { for (let i = 1; i <= c; i++) order.push(p + i); });
if (process.argv[2] && fs.existsSync(process.argv[2])) {
  const txt = fs.readFileSync(process.argv[2], 'utf8').replace(/\r/g, '');
  const ans = []; const re = /Javob:\s*([A-D])\)\s*([\s\S]*?)(?=\n\s*\n|$)/g; let m;
  while ((m = re.exec(txt))) { let t = m[2].replace(/\s+/g, ' ').trim().replace(/\s*\d+-TIP\..*$/, '').replace(/\.$/, ''); ans.push(t); }
  console.log('PDF dan o‘qilgan javoblar:', ans.length, '(kutilgan 87)');
  if (ans.length !== 87) { bad++; console.log('PDF javoblar soni mos emas'); }
  order.forEach((k, i) => { const st = B.byCode[k]; if (ans[i] !== undefined) st.pdfAnswer = ans[i].replace(/-\s+/g, '-').replace(/\s*;\s*/g, '; '); });
}
let pdfOk = 0;
B.allStages.forEach((st) => {
  if (st.src[0] === 'N') return;
  const q = st.sampleQ('uz'), got = q.options[q.correctIndex];
  const a = norm(got).replace(/ marta$/, '').replace(/%$/, ''), b = norm(st.pdfAnswer).replace(/ marta$/, '').replace(/%$/, '');
  if (a === b) pdfOk++; else { bad++; console.log('PDF MOS EMAS', st.src, st.id, '| PDF:', st.pdfAnswer, '| bank:', got, '|', q.problemText.slice(0, 110)); }
});
console.log('PDF namunalari mos:', pdfOk, '/ 87');

function chk(q, tag) {
  n++;
  try {
    if (!q.options || q.options.length !== 4) throw new Error('options!=4');
    if (new Set(q.options).size !== 4) throw new Error('dup ' + q.options.join('|'));
    if (q.correctIndex < 0 || q.correctIndex > 3) throw new Error('idx');
    if (/undefined|NaN|Infinity/.test(q.problemText + q.options.join('|') + q.fullSolution)) throw new Error('undef ' + q.problemText);
    if (q.options.some((o) => /(^|[^a-z])-\d/.test(o))) throw new Error('manfiy variant ' + q.options.join('|'));
    if (!q.fullSolution || !q.hint1) throw new Error('yechim/formula yo‘q');
    const jm = q.fullSolution.match(/Javob:\s*(.*?)\.?\s*$/m);
    if (!jm) throw new Error('Javob qatori yo‘q');
    const strip = (t) => String(t).replace(/\s*(marta|mol|kJ|g|ta ATF|ta)\.?$/, '').replace(/%$/, '').replace(/\.$/, '').trim();
    if (strip(jm[1]) !== strip(q.options[q.correctIndex])) throw new Error('yechim javobi != to‘g‘ri variant: ' + jm[1] + ' vs ' + q.options[q.correctIndex] + ' :: ' + q.problemText.slice(0, 80));
  } catch (e) { bad++; if (bad < 30) console.log('FAIL', tag, e.message); }
}
for (const lang of ['uz', 'ru', 'en']) B.allStages.forEach((st) => { for (let i = 0; i < 150; i++) chk(st.generate(lang), st.src + '/' + lang); chk(st.sampleQ(lang), st.src + ' sample'); });
for (let i = 0; i < 20; i++) { B.examAll('uz', 30).forEach((q) => chk(q, 'examAll')); B.chapters.forEach((c) => B.examChapter(c.id, 'uz', 15).forEach((q) => chk(q, 'examCh'))); }
if (new Set(B.allStages.map((s) => s.id)).size !== B.allStages.length) { bad++; console.log('ID takror'); }
console.log('checked', n, 'bad', bad);
process.exit(bad ? 1 : 0);
