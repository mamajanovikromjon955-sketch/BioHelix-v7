// node masala_explain_selftest.js — «Yechimni batafsil tushuntir» modulini barcha bosqichlarda tekshiradi.
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'); const d = __dirname;
['masala_steps.js', 'masala_templates_dnk.js', 'masala_templates_dnk_ext.js', 'masala_templates_dnk_ms.js', 'masala_engine.js', 'masala_templates_genetika.js', 'masala_templates_genetika2.js', 'masala_templates_genetika3.js', 'masala_templates_atf.js', 'masala_kit.js', 'masala_templates_mitoz.js', 'masala_templates_fotosintez.js', 'masala_templates_oziq.js', 'masala_templates_ekologiya.js', 'masala_templates_atf2.js', 'masala_explain.js', 'masala_explain_ext.js', 'masala_explain_ext2.js'].forEach((f) => require(path.join(d, f)));
const ME = window.MASALA_EXPLAIN, D = window.MASALA_DNK_BANK, B = window.MASALA_GENETIKA_BANK, A = window.MASALA_ATF_BANK;
let n = 0, bad = 0;
function check(html, label) {
  n++;
  const plain = html.replace(/<[^>]+>/g, ' ');
  if (!html || html.length < 400 || /undefined|NaN|\[object/.test(plain)) { bad++; console.log('XATO:', label, '\n', plain.slice(0, 300)); }
}
D.levels.forEach((l) => l.stages.forEach((s) => {
  if (!ME.DNK_CARDS[s.id]) { bad++; console.log('DNK karta yo‘q:', s.id); }
  const sm = s.getSample('uz');
  check(ME.panelHtml({ domain: 'dnk', stageId: s.id, formula: sm.formula, q: { problemText: sm.problemText, fullSolution: sm.steps.join('\n'), hint1: sm.formula } }), 'DNK namuna ' + s.id);
  for (let i = 0; i < 40; i++) { const q = s.generate('uz'); check(ME.panelHtml({ domain: 'dnk', stageId: s.id, formula: s.formula, q }), 'DNK ' + s.id); }
}));
B.allStages.forEach((s) => {
  const key = s.id.split('.').slice(0, 2).join('.');
  if (!ME.GEN_CARDS[key]) { bad++; console.log('GEN karta yo‘q:', key); }
  const sm = s.getSample('uz');
  check(ME.panelHtml({ domain: 'gen', stageId: s.id, formula: sm.formula, task: sm.task || null, q: { problemText: sm.problemText, fullSolution: sm.steps.join('\n'), hint1: sm.formula } }), 'GEN namuna ' + s.id);
  for (let i = 0; i < 30; i++) {
    const t = s.generate('uz');
    check(ME.panelHtml({ domain: 'gen', stageId: s.id, formula: s.formula, task: s.kind === 'mcq' ? null : t, q: s.kind === 'mcq' ? t : (t.question || {}) }), 'GEN ' + s.id);
    const e = s.examQ('uz'); check(ME.panelHtml({ domain: 'gen', stageId: s.id, task: e._task || null, q: e }), 'GEN imtihon ' + s.id);
  }
});
A.allStages.forEach((s) => {
  const key = s.id.split('.').slice(0, 2).join('.');
  if (!ME.ATF_CARDS[key]) { bad++; console.log('ATF karta yo‘q:', key); }
  const sm = s.getSample('uz');
  check(ME.panelHtml({ domain: 'atf', stageId: s.id, formula: sm.formula, q: { problemText: sm.problemText, fullSolution: sm.steps.join('\n'), hint1: sm.formula } }), 'ATF namuna ' + s.id);
  for (let i = 0; i < 30; i++) { const q = s.generate('uz'); check(ME.panelHtml({ domain: 'atf', stageId: s.id, formula: s.formula, q: q }), 'ATF ' + s.id); const e = s.examQ('uz'); check(ME.panelHtml({ domain: 'atf', stageId: s.id, q: e }), 'ATF imtihon ' + s.id); }
});
[['mit', 'MASALA_MITOZ_BANK'], ['foto', 'MASALA_FOTO_BANK'], ['oziq', 'MASALA_OZIQ_BANK'], ['eko', 'MASALA_EKO_BANK']].forEach(([dom, bn]) => {
  window[bn].allStages.forEach((s) => {
    const key = s.id.split('.').slice(0, 2).join('.');
    if (!ME.EXT_CARDS[dom][key]) { bad++; console.log(dom + ' karta yo‘q:', key); }
    const sm = s.getSample('uz');
    check(ME.panelHtml({ domain: dom, stageId: s.id, formula: sm.formula, q: { problemText: sm.problemText, fullSolution: sm.steps.join('\n'), hint1: sm.formula } }), dom + ' namuna ' + s.id);
    for (let i = 0; i < 20; i++) { const q = s.generate('uz'); check(ME.panelHtml({ domain: dom, stageId: s.id, formula: s.formula, q: q }), dom + ' ' + s.id); const e = s.examQ('uz'); check(ME.panelHtml({ domain: dom, stageId: s.id, q: e }), dom + ' imtihon ' + s.id); }
  });
});
console.log(bad ? ('XATOLAR: ' + bad + ' / ' + n) : ('HAMMASI YAXSHI: ' + n + ' ta tushuntirish tekshirildi'));
process.exit(bad ? 1 : 0);
