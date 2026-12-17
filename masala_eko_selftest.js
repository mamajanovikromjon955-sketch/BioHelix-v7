// node masala_eko_selftest.js — Ekologiya bankini mustaqil formulalar bilan tekshiradi
global.window = global;
require('./masala_templates_genetika.js'); require('./masala_kit.js'); require('./masala_templates_ekologiya.js');
const B = global.MASALA_EKO_BANK; let n = 0, bad = 0;
const num = (x) => parseFloat(String(x).replace(/\s/g, '').replace(',', '.'));
function expect(m) {
  switch (m.type) {
    case 'level': return m.k;
    case 'step': return m.E * 0.1;
    case 'down': return m.E * Math.pow(0.1, m.k - 1);
    case 'up': return m.target * Math.pow(10, m.k - 1);
    case 'sumchain': { let s = 0; for (let i = 0; i < m.k; i++) s += m.E * Math.pow(0.1, i); return s; }
    case 'loss': return m.E - m.E * Math.pow(0.1, m.k - 1);
    case 'dbl': return m.N * Math.pow(2, m.t);
    case 'popchg': return m.N + m.B + m.I - m.D - m.E;
    case 'mark': return m.M * m.C / m.Rr;
    case 'dens': return m.N / m.A;
    case 'bio': return m.c0 * Math.pow(10, m.lv - 1);
    case 'npp': return m.GPP - m.Rv;
    case 'mass_chain': return m.E * Math.pow(0.1, m.k - 1) / m.kjPerKg;
    case 'need_chain': return m.m * m.kjPerKg * Math.pow(10, m.k - 1);
    case 'eff': return m.E * Math.pow(m.eff / 100, m.k - 1);
    case 'dblminus': return m.pop0 * Math.pow(2, m.g) - m.eat;
    case 'uneaten': return m.top * 1000 / (1 - m.fr[0] / m.fr[1]) / 1000;
    case 'ordk': return m.P / Math.pow(10, m.k - 1);
    case 'hetero': return m.ask === 'sumPT' ? 1001 * m.x : m.ask === 'prod' ? 1000 * m.x : m.x;
    case 'nutr': return (m.E / m.kj) / (m.pct / 100) * 100 / 1000;
    case 'chicks': return m.nb * (m.b - m.a) * 10;
    case 'fox': return m.W * m.fr[0] / m.fr[1] / 10;
    case 'seal': return ((m.S - m.d) / 2 === undefined ? 0 : (m.target - (m.S - m.d) / 2) * 10);
  }
  return undefined;
}
for (const st of B.allStages) for (const lang of ['uz', 'ru', 'en']) for (let i = 0; i < 200; i++) {
  const q = st.generate(lang); n++;
  const m = q.meta; const corr = q.options[q.correctIndex];
  if (!m) { bad++; continue; }
  const e = expect(m);
  if (e === undefined) { bad++; console.log('tip?', m.type); continue; }
  const tol = Math.max(0.011, Math.abs(e) * 1e-9);
  if (Math.abs(num(corr) - e) > tol) { bad++; if (bad < 10) console.log(st.id, m.type, corr, 'kutilgan', e); }
  if (new Set(q.options).size !== 4 || /NaN|undefined|Infinity/.test(JSON.stringify(q))) { bad++; console.log('muammo', st.id, JSON.stringify(q.options)); }
}
for (const st of B.allStages) for (const lang of ['uz', 'ru', 'en']) { const s = st.getSample(lang); n++; if (!s || !s.problemText) bad++; const ex = st.examQ(lang); n++; if (!ex || ex.options.length !== 4) bad++; }
console.log('checked', n, 'bad', bad, 'stages', B.allStages.length);
process.exit(bad ? 1 : 0);
