// node masala_steps_selftest.js — barcha banklardagi yechimlar «qadamma-qadam» ko‘rinishiga xatosiz o‘tishini tekshiradi
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const d = __dirname + '/';
['masala_steps.js','masala_templates_dnk.js','masala_templates_dnk_ext.js','masala_templates_dnk_ms.js','masala_engine.js','masala_templates_genetika.js','masala_templates_genetika2.js','masala_templates_genetika3.js','masala_templates_atf.js','masala_templates_atf2.js','masala_kit.js','masala_templates_mitoz.js','masala_templates_fotosintez.js','masala_templates_oziq.js','masala_templates_ekologiya.js'].forEach(f => require(d + f));
const S = MASALA_STEPS; let n = 0, bad = 0, both = 0, mathOnly = 0, textOnly = 0, steps = 0; const examples = [];
const banks = { DNK: MASALA_DNK_BANK.levels.flatMap(l => l.stages), GEN: MASALA_GENETIKA_BANK.allStages, ATF: MASALA_ATF_BANK.allStages, MIT: MASALA_MITOZ_BANK.allStages, FOTO: MASALA_FOTO_BANK.allStages, OZ: MASALA_OZIQ_BANK.allStages, EKO: MASALA_EKO_BANK.allStages };
const check = (src, label) => { if (src == null || src === '') return; n++; const h = S.html(src, { lang: 'uz' }); const p = S.parse(src);
  if (!h || /undefined|NaN|\[object/.test(h) || !p.length) { bad++; if (bad < 8) console.log('BAD', label, JSON.stringify(src).slice(0, 150)); return; }
  p.forEach(st => { if (st.kind !== 'step') return; steps++; if (st.text.length && st.math.length) both++; else if (st.math.length) mathOnly++; else textOnly++; });
  if (Math.random() < 0.002) examples.push(label + ' ' + JSON.stringify(p).slice(0, 220)); };
for (const k in banks) banks[k].forEach(st => {
  for (const lang of ['uz', 'ru', 'en']) { const sm = st.getSample(lang); check(sm.steps, k + ' sample ' + st.id); for (let i = 0; i < 15; i++) { const q = st.generate(lang); const t = q.fullSolution || (q.question && q.question.fullSolution) || q.solution; check(t, k + ' gen ' + st.id); } }
});
console.log('checked', n, 'bad', bad, '| steps', steps, 'text+math', both, 'mathOnly', mathOnly, 'textOnly', textOnly);
examples.slice(0, 6).forEach(e => console.log(e));
process.exit(bad ? 1 : 0);
