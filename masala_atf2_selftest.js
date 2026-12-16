// Ishga tushirish:  node masala_atf2_selftest.js [Husniddin-ATF3-savollar.json]
// 1) Husniddin tiplari: namunadagi sonlar PDF dagi shart bilan mos va javob PDF variantlari orasida.
// 2) Kitob tiplari: namuna javobi kitobdagi kalit bilan teng.
// 3) Har bir bosqichda 200 ta tasodifiy masala: 4 ta variant, takrorsiz, NaN/manfiy yo'q, "Javob:" qatori to'g'ri variant bilan mos.
const fs = require('fs'), path = require('path');
global.window = {};
const d = __dirname;
['masala_templates_atf.js', 'masala_templates_atf2.js'].forEach((f) => require(path.join(d, f)));
const B = window.MASALA_ATF_BANK;
const items = JSON.parse(fs.readFileSync(process.argv[2] || path.join(d, '_h3_items.json'), 'utf8'));
const HMAP = { H1: 1, H2: 11, H3: 21, H4: 31, H5: 41, H6: 46, H7: 51, H8: 61, H9: 71, H10: 81, H11: 91, H12: 101, H14: 131, H15: 171, H16: 191, H17: 201, H18: 211, H20: 231, H21: 241, H22: 251, H23: 261, H24: 281, H25: 291, H27: 311, H28: 321, H29: 331, H30: 341, H31: 351, H32: 391 };
const nums = (s) => (String(s).replace(/(\d)\s?,\s?(\d)/g, '$1.$2').replace(/¼/g, '1/4').replace(/½/g, '1/2').match(/\d+(?:\.\d+)?/g) || []);
const byId = {}; B.allStages.forEach((s) => { byId[s.src] = s; });
let bad = 0, n = 0;
const fail = (m) => { bad++; console.log('XATO:', m); };

const counts = B.chapters.map((c) => [c.id, c.levels.length, c.levels.reduce((a, l) => a + l.stages.length, 0)]);
console.log('tuzilma:', JSON.stringify(counts));
const ids = new Set(); B.allStages.forEach((s) => { if (ids.has(s.id)) fail('ID takror ' + s.id); ids.add(s.id); });
console.log('jami bosqich:', B.allStages.length);

let hOk = 0;
Object.keys(HMAP).forEach((src) => {
  const st = byId[src]; if (!st) return fail('bosqich yo‘q ' + src);
  const raw = items[String(HMAP[src])]; if (!raw) return fail('PDF savol yo‘q ' + HMAP[src]);
  const stem = raw.split(/\sA\s?\)/)[0].replace(/(\d) (\d{3})(?!\d)/g, '$1$2').replace(/(CO|H|O)2/g, '$1');
  const optm = raw.match(/A\s?\)\s*(.*?)\s*B\s?\)\s*(.*?)\s*C\s?\)\s*(.*?)\s*D\s?\)\s*(.*?)(?:\s*Yechim|\s*Yechish|\s+\d+\s?mol|$)/);
  const q = st.sampleQ('uz'), text = q.problemText, ans = q.options[q.correctIndex];
  const mine = new Set(nums(text));
  const miss = nums(stem).filter((t) => !mine.has(t));
  if (miss.length) fail(src + ' (PDF №' + HMAP[src] + ') matnda yo‘q sonlar: ' + miss.join(','));
  if (!optm) { fail(src + ' PDF variantlari o‘qilmadi'); return; }
  const opts = optm.slice(1, 5).map((o) => nums(o).join('|'));
  const a = nums(ans).join('|');
  if (opts.indexOf(a) < 0) fail(src + ' javobi PDF variantlarida yo‘q: ' + ans + ' ∉ ' + optm.slice(1, 5).join(' / '));
  else hOk++;
  if (String(st.pdfAnswer).length && nums(st.pdfAnswer).join('|') !== a) fail(src + ' pdfAnswer (' + st.pdfAnswer + ') ≠ namuna javobi (' + ans + ')');
});
console.log('Husniddin namunalari mos: ' + hOk + ' / ' + Object.keys(HMAP).length);

let kOk = 0, kTot = 0;
B.allStages.filter((s) => /^K[AB]/.test(s.src)).forEach((st) => {
  kTot++;
  const q = st.sampleQ('uz'), ans = q.options[q.correctIndex];
  if (nums(ans).join('|') === nums(st.pdfAnswer).join('|')) kOk++; else fail(st.src + ' kitob kaliti ' + st.pdfAnswer + ' ≠ ' + ans);
});
console.log('Kitob namunalari mos: ' + kOk + ' / ' + kTot);

const newStages = B.allStages.filter((s) => /^(K[AB]|H)/.test(s.src));
newStages.forEach((st) => {
  for (let i = 0; i < 200; i++) {
    n++;
    let q; try { q = st.generate('uz'); } catch (e) { fail(st.src + ' xato: ' + e.message); break; }
    const o = q.options;
    if (!q.problemText || /NaN|undefined|Infinity/.test(q.problemText + o.join('') + q.fullSolution)) { fail(st.src + ' NaN/undefined: ' + q.problemText.slice(0, 80)); break; }
    if (o.length !== 4 || new Set(o).size !== 4) { fail(st.src + ' variantlar: ' + o.join(' / ')); break; }
    if (o.some((x) => /^-\d/.test(String(x)))) { fail(st.src + ' manfiy variant: ' + o.join(' / ')); break; }
    const last = q.fullSolution.split('\n').filter((l) => /^Javob:/.test(l)).pop() || '';
    const miss = nums(o[q.correctIndex]).filter((t) => nums(last).indexOf(t) < 0);
    if (!last || miss.length) { fail(st.src + ' "Javob:" qatori variant bilan mos emas: ' + o[q.correctIndex] + ' / ' + last); break; }
  }
});
const ex = B.examChapter(5, 'uz', 15); if (ex.length !== 15) fail('5-bob imtihoni');
const ea = B.examAll('uz', 30); if (ea.length !== 30) fail('umumiy imtihon');
console.log('yangi bosqich:', newStages.length, '| tekshirilgan masala:', n, '| xatolar:', bad);
process.exit(bad ? 1 : 0);
