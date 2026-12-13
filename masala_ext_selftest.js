// Ishga tushirish:  node masala_ext_selftest.js
// Yangi bosqichlarning har bir tasodifiy masalasini shartdan mustaqil yo'l bilan qayta yechib tekshiradi.
global.window = {};
require('./masala_templates_dnk.js'); require('./masala_templates_dnk_ext.js');
const B = window.MASALA_DNK_BANK, nm = (n) => Math.round(n * 34) / 100;
const solvers = {
  '17a': d => { const N = d.F + 2, G = N / 2 - d.A; return 2 * d.A + 3 * G; },
  '17b': d => { const N = d.F + 2, G = N * (50 - d.p) / 100; return N + G; },
  '17c': d => (d.N / 2 - d.A) / d.N * 100,
  '39a': d => { const n1 = Math.round(d.L / 0.34); return (n1 * d.p1 / 100 * d.p2 / 100) / 3 * 120; },
  '39b': d => { const n1 = Math.round(d.L / 0.34); return n1 * d.p / 100 / 3 - 1; },
  '39c': d => { const AK = d.M / 120; return 2 * (3 * AK * 100 / d.q); },
  '25a': d => nm(d.n), '25b': d => nm(d.N / 2), '25c': d => nm((d.F + 2) / 2), '25d': d => 2 * Math.round(d.L / 0.34) - 2,
  '26a': d => { const n1 = Math.round(d.L / 0.34), x = n1 / (d.p + d.q); return 2 * d.p * x + 3 * d.q * x; },
  '26b': d => { const n1 = Math.round(d.L / 0.34), x = n1 / (d.p + d.q), N = 2 * n1; return (N + d.q * x) + (N - 2); },
  '26c': d => { const n1 = Math.round(d.L / 0.34), N = 2 * n1, G = d.k - 2; return (N + G) + (N - 2); },
  '35a': d => d.s.split('').map(c => ({ A: 'U', T: 'A', G: 'C', C: 'G' }[c])).join(''),
  '35b': d => d.s.split('').filter(c => c === 'A').length,
  '36a': d => nm(d.N / 2), '36b': d => d.N / 6, '36c': d => d.m / 3, '36d': d => 6 * d.k,
  '36e': d => { const x = d.V / (2 * d.p + 3 * d.q); return nm((d.p + d.q) * x); },
  '37a': d => d.m / 3 - 1,
  '37b': d => { // T,G ni V va r dan qayta topamiz
    const T0 = d.V / (2 + 3 * (d.r - 1)), G = (d.r - 1) * T0, N = 2 * (T0 + G); return (N / 6 - 1) * d.e; },
  '38a': d => { /* 2x+2(x-1+k)=6x */ const x = (2 * d.k - 2) / 2; return 2 * x + 3 * (2 * x); },
  '38b': d => { const x = (2 * d.k - 2) / 2; return nm(3 * x); },
  '45a': d => { const N = d.F + 2, x = (N / 2) / (d.p + d.q); return N + d.q * x; },
  '45b': d => { const x = d.V / (2 * d.p + 3 * d.q); return 2 * (d.p + d.q) * x; },
  '45c': d => { const G = d.k - 2, y = G / d.q; return 2 * (d.p * y + G); },
  '45d': d => { const G = d.k * d.N / 2 - d.N / 2; return d.N + G; },
  '46a': d => (d.S + d.D) / 2,
  '46b': d => { const F = (d.S - d.D) / 2, N = F + 2, V = (d.S + d.D) / 2, G = V - N; return N / 2 - G; },
  '46c': d => { const G = d.k - 2, A = G / d.r; return 2 * A + 3 * G; },
  '46d': d => { const G = (d.k + 2) / 2; return (d.V - 3 * G) / 2; },
  '47a': d => { const G = d.N / 5, tot = (d.N + G) + (d.N - 2); return tot - (d.N / 6 - 1); },
  '47b': d => (d.N - 2) - (d.N / 6 - 1),
  '54a': d => nm((d.C + d.A + d.U) / (1 - d.p / 100)),
  '54b': d => { const n = (d.C + d.A + d.U) / (1 - d.p / 100); return 2 * n + (d.G + d.C); },
  '54c': d => ((d.C + d.A + d.U) / (1 - d.p / 100)) / 3 - 1,
  '54d': d => { const n = (d.C + d.A + d.U) / (1 - d.p / 100); return (2 * n + d.G + d.C) + (2 * n - 2); },
  '74a': d => { const sE = d.ex.reduce((a, b) => a + b), sI = d.inn.reduce((a, b) => a + b); return (2 * (sE + sI) - 2) - (sE / 3 - 1); },
  '74b': d => 2 * (d.ex.reduce((a, b) => a + b) + d.inn.reduce((a, b) => a + b)) - 2,
  '83a': d => d.P - d.d,
  '83b': d => { const c = d.P - d.d; return (d.H - 8 * c) / 2; },
  '95a': d => { const N = 6 * d.m, V = d.S - N; return (V - N) / N * 100; },
  '95b': d => 2 * d.k * 100 / d.q,
  '95c': d => { const V = 10 * d.k * 100 / d.q; return 2 * (V / 5); },
  '96a': d => { const G = 2 * d.A / (d.k - 2), V = 2 * d.A + 3 * G; return d.askF ? 2 * V : V; },
  '96b': d => { const a = d.a2 / 2, g = d.g2 / 2, N = 2 * (a + g); return N / d.k / 3 - 1; },
  '97a': d => { // x+y=N ; (50-p1)x + (50-p2)y = 100*C  -> x
    const x = (100 * d.C - (50 - d.p2) * d.N) / ((50 - d.p1) - (50 - d.p2)); return x + x * (50 - d.p1) / 100; },
  '97b': d => { const u = d.N / (d.r[0] + d.r[1]), N1 = d.r[0] * u, N2 = d.r[1] * u; return N1 + N1 * d.g1 / 100 + N2 + N2 * d.g2 / 100; }
};
const newIds = ['1.7','2.5','2.6','3.5','3.6','3.7','3.8','3.9','4.5','4.6','4.7','5.4','7.4','8.3','9.5','9.6','9.7'];
let bad = 0, checked = 0, perStage = {};
for (const id of newIds) {
  const st = B.getStageById(id); if (!st) { console.log('YO‘Q:', id); bad++; continue; }
  for (const lang of ['uz', 'ru', 'en']) {
    const s = st.getSample(lang); if (!s.problemText || !s.answer || !s.steps.length) { console.log('sample bo‘sh', id, lang); bad++; }
    for (let i = 0; i < 400; i++) {
      const q = st.generate(lang);
      const all = JSON.stringify(q);
      if (/NaN|undefined|Infinity|\[object/.test(all)) { console.log('XATO matn', id, lang, all.slice(0, 200)); bad++; break; }
      if (q.options.length !== 4 || new Set(q.options).size !== 4) { console.log('variantlar takror', id, q.options); bad++; break; }
      if (!(q.correctIndex >= 0 && q.correctIndex < 4)) { console.log('correctIndex xato', id); bad++; break; }
      if (lang === 'uz' && q._d && solvers[q._d.t]) {
        let exp = solvers[q._d.t](q._d), shown = q.options[q.correctIndex];
        if (q._d.t === '36a') { const mm = String(shown).match(/(?:b\)|б\))\s*([\d,]+)/); shown = mm ? mm[1] : shown; }
        const okNum = typeof exp === 'number' ? Math.abs(parseFloat(String(shown).replace(',', '.').replace(/[^\d.\-]/g, '')) - exp) < 0.006 : String(shown) === exp;
        checked++; perStage[id] = (perStage[id] || 0) + 1;
        if (!okNum) { console.log('JAVOB MOS EMAS', id, q._d.t, 'kutilgan:', exp, 'ko‘rsatilgan:', shown); bad++; break; }
        const ds = q.options.filter((o, k) => k !== q.correctIndex);
        if (ds.some(o => String(o) === String(shown))) { console.log('noto‘g‘ri variant javobga teng', id); bad++; break; }
      }
    }
  }
}
// eski bosqichlar: 33 ta, o'zgarmaganmi
const old = ['1.1','1.2','1.3','1.4','1.5','1.6','2.1','2.2','2.3','2.4','3.1','3.2','3.3','3.4','4.1','4.2','4.3','4.4','5.1','5.2','5.3','6.1','6.2','6.3','7.1','7.2','7.3','8.1','8.2','9.1','9.2','9.3','9.4'];
old.forEach(id => { const st = B.getStageById(id); if (!st) { console.log('ESKI YO‘Q', id); bad++; } else { const q = st.generate('uz'); if (q.options.length !== 4) { console.log('eski buzilgan', id); bad++; } } });
const ex = B.generateLevel10Exam('uz');
console.log('imtihon savollari:', ex.length, '| tekshirilgan masala:', checked, '| xatolar:', bad);
console.log(JSON.stringify(perStage));
process.exit(bad ? 1 : 0);
