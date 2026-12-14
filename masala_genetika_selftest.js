global.window = global; require('./masala_explain.js'); require('./masala_templates_genetika.js');
const B = MASALA_GENETIKA_BANK; let bad = 0, n = 0;
function chk(q, tag) { n++; try {
  if (!q.options || q.options.length !== 4) throw new Error('options!=4 ' + JSON.stringify(q.options));
  if (new Set(q.options).size !== 4) throw new Error('dup options ' + JSON.stringify(q.options) + ' :: ' + q.problemText);
  if (q.correctIndex < 0 || q.correctIndex > 3) throw new Error('bad idx');
  if (/undefined|NaN/.test(q.problemText + q.options.join('|') + q.fullSolution)) throw new Error('undefined/NaN: ' + q.problemText + ' | ' + q.options.join('|'));
} catch (e) { bad++; if (bad < 25) console.log('FAIL', tag, e.message); } }
for (const lang of ['uz', 'ru', 'en']) for (const st of B.allStages) for (let r = 0; r < 60; r++) {
  const tag = st.id + '/' + lang;
  try {
    if (st.kind === 'mcq') chk(st.generate(lang), tag);
    else { const t = st.generate(lang); if (t.question) chk(t.question, tag + ' q'); if (r < 3) { const s = st.getSample(lang); if (!s.steps.length) throw new Error('no steps'); } }
    chk(st.examQ(lang), tag + ' exam');
  } catch (e) { bad++; if (bad < 25) console.log('EXC', tag, e.stack.split('\n').slice(0, 3).join(' ')); }
}
for (let i = 0; i < 20; i++) { const e = B.exam1('uz'); if (e.length !== 30) { console.log('exam1 len', e.length); bad++; } e.forEach((q) => chk(q, 'exam1')); }
let dn = 0;
for (const lang of ['uz', 'ru', 'en']) for (const st of B.allStages) for (let r = 0; r < 15; r++) {
  const o = st.kind === 'mcq' ? st.generate(lang) : st.generate(lang);
  const d = B.detailOf(st, o, lang); dn++;
  const txt = d.join('\n');
  if (!Array.isArray(d) || d.length < 3 || /undefined|NaN|\[object/.test(txt)) { bad++; if (bad < 25) console.log('DETAIL FAIL', st.id, lang, txt.slice(0, 200)); }
  const e = st.examQ(lang); if (st.kind !== 'mcq' && !e.detail) { bad++; console.log('exam detail missing', st.id); }
  const sm = B.sample(st, lang); if (!sm.steps.length || /undefined|NaN/.test(sm.steps.join(''))) { bad++; console.log('SAMPLE FAIL', st.id, lang); }
}
let miss = B.allStages.filter((s) => s.kind === 'mcq' && !MG_EXPLAIN.WHY[s.id]).map((s) => s.id); if (miss.length) console.log('WHY missing:', miss);
console.log('details checked', dn);
console.log('checked', n, 'bad', bad, 'stages', B.allStages.length);
