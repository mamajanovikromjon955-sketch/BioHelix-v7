// Ishga tushirish: node masala_genetika2_selftest.js
// 1) Daminov kitobidagi masalalar (239-241, 223, 230, 231, 238, 233, 227) mustaqil formulalar bilan,
// 2) har bir yangi bosqichning tasodifiy savollari meta orqali mustaqil qayta hisoblanadi.
global.window = global;
require('./masala_templates_genetika.js'); require('./masala_templates_genetika2.js');
const B = MASALA_GENETIKA_BANK; let bad = 0, n = 0;
const fail = (m) => { bad++; if (bad < 30) console.log('FAIL', m); };
const eq = (a, b, tag) => { n++; if (Math.abs(a - b) > 1e-9) fail(tag + ': ' + a + ' != ' + b); };
const num = (s) => parseFloat(String(s).replace(',', '.').replace(/[^0-9.\-]/g, ''));
const H = B._ext2calc.holz;
// --- kitob qiymatlari ---
eq(Math.round(H(67, 3) * 10) / 10, 66, 'Q239 H'); // 65.979.. -> 66.0
eq(Math.round(H(20.3, 6.1) * 10) / 10, 15.1, 'Q240 H');
eq(Math.round(H(98, 94) * 10) / 10, 66.7, 'Q241 H');
{ const q = Math.sqrt(0.36); eq(q, 0.6, 'Q230 q'); eq(1 - q, 0.4, 'Q230 p'); }
{ const q = Math.sqrt(0.16); eq(q, 0.4, 'Q238 q'); eq(Math.round(q * q * 100), 16, 'Q238 aa'); eq(Math.round(2 * (1 - q) * q * 100), 48, 'Q238 Aa'); eq(Math.round((1 - q) ** 2 * 100), 36, 'Q238 AA'); }
{ const q = Math.sqrt(9 / 10000); eq(Math.round(q * q * 10000), 9, 'Q223 aa'); eq(Math.round((1 - q) ** 2 * 10000), 9409, 'Q223 AA'); eq(Math.round(2 * (1 - q) * q * 10000), 582, 'Q223 Aa'); }
eq((2 * 1218 + 2100) / (2 * 4200), 0.54, 'Q231 LM'); eq(1218 + 2100 + 882, 4200, 'Q231 N');
eq(7 * (1000000 / 280000), 25, 'Q233 per mln');
eq(100 / 2 ** 4, 6.25, 'Q227 F4 het');
eq(3 / 0.6, 5, 'Q220 retinoblastoma carriers');
// --- generatorlar ---
const cl = (q, tag) => {
  n++; if (!q.options || q.options.length !== 4 || new Set(q.options).size !== 4) return fail(tag + ' options ' + JSON.stringify(q.options));
  if (/undefined|NaN|Infinity/.test(q.problemText + q.options.join('|') + q.fullSolution)) return fail(tag + ' undefined/NaN ' + q.problemText);
};
const fmt1 = (x, d) => String(Math.round(x * 10 ** d) / 10 ** d).replace('.', ',');
for (const lang of ['uz', 'ru', 'en']) for (const st of B.allStages) {
  if (!/^(5\.[23]|7)\./.test(st.id)) continue;
  for (let r = 0; r < 300; r++) {
    const tag = st.id + '/' + lang; let q;
    try { q = st.generate(lang); } catch (e) { fail(tag + ' EXC ' + e.message); continue; }
    cl(q, tag); const m = q.meta, ans = q.options[q.correctIndex]; if (!m) { fail(tag + ' no meta'); continue; }
    switch (m.type) {
      case 'hw_q': { const qq = Math.sqrt(m.k / 100000), pp = 1 - qq; const exp = m.kind === 'q' ? fmt1(qq, 2) : m.kind === 'p' ? fmt1(pp, 2) : fmt1(2 * pp * qq * 100, 2) + '%'; n++; if (ans !== exp) fail(tag + ' hw_q ' + ans + ' vs ' + exp); break; }
      case 'hw_city': { const qq = m.qp / 100; const exp = m.askCarr ? Math.round(2 * (1 - qq) * qq * m.N) : Math.round(qq * qq * m.N); n++; if (+ans !== exp) fail(tag + ' hw_city ' + ans + ' vs ' + exp); const mt = q.problemText.replace(/\s/g, ''); break; }
      case 'hw_foxes': { const qq = m.qp / 100; const exp = m.askHet ? Math.round(2 * (1 - qq) * qq * m.N) : Math.round((1 - qq) ** 2 * m.N); n++; if (+ans !== exp) fail(tag + ' foxes ' + ans + ' vs ' + exp); break; }
      case 'hw_pheno': { const qq = Math.sqrt(m.rec / 100), pp = 1 - qq; const exp = m.kind === 'alleles' ? 'p = ' + Math.round(pp * 100) + '%, q = ' + Math.round(qq * 100) + '%' : Math.round(pp * pp * 100) + ' : ' + Math.round(2 * pp * qq * 100) + ' : ' + m.rec; n++; if (ans !== exp) fail(tag + ' pheno ' + ans + ' vs ' + exp); break; }
      case 'mn': { const p = (2 * m.a + m.mn) / (2 * m.N) * 100; const exp = m.askM ? p : 100 - p; n++; if (Math.abs(num(ans) - exp) > 0.01) fail(tag + ' mn ' + ans + ' vs ' + exp); if (m.a + m.mn + m.b !== m.N) fail(tag + ' mn sum'); break; }
      case 'pen_pop': { n++; if (!Number.isInteger(m.k * 100 / m.pen) && Math.abs(m.k * 100 / m.pen - m.g) > 1e-9) fail(tag + ' pen int'); const exp = m.askAllele ? m.g / 2 : m.g; if (Math.abs(num(ans.split('·')[0]) - exp) > 0.01) fail(tag + ' pen ' + ans + ' vs ' + exp); break; }
      case 'selfing': { const het = 100 / 2 ** m.n; const exp = m.askHet ? het : 100 - het; n++; if (Math.abs(num(ans) - exp) > 1e-3) fail(tag + ' selfing ' + ans + ' vs ' + exp); break; }
      case 'screen': { n++; if (+ans !== m.c * 1000000 / m.Sz) fail(tag + ' screen'); break; }
      case 'holz': { const h = H(m.be, m.ie); const exp = m.askEnv ? 100 - h : h; n++; if (Math.abs(num(ans) - Math.round(exp * 10) / 10) > 1e-9) fail(tag + ' holz ' + ans + ' vs ' + exp); break; }
      case 'holz_cmp': { n++; const best = m.askMax ? Math.max(...m.hs) : Math.min(...m.hs); if (m.hs[m.idx] !== best) fail(tag + ' holz_cmp'); if (new Set(m.hs.map((x) => Math.round(x * 1e6))).size !== m.hs.length) { /* teng H — savol noaniq bo'lishi mumkin */ fail(tag + ' holz_cmp tie ' + m.hs); } break; }
      case 'holz_rev': { n++; if (Math.abs(H(m.be, m.ie) - m.H) > 1e-9 || +num(ans) !== m.be) fail(tag + ' holz_rev ' + m.be + ' ' + m.ie + ' ' + m.H); break; }
      case 'mean': { n++; const sum = m.a.reduce((x, y) => x + y, 0); if (Math.abs(num(ans) - sum / m.a.length) > 0.01) fail(tag + ' mean'); break; }
      case 'amp': { n++; if (+ans !== Math.max(...m.a) - Math.min(...m.a)) fail(tag + ' amp'); break; }
      case 'wmean': { n++; const nn = m.ps.reduce((x, y) => x + y, 0); const s = m.vs.reduce((x, v, i) => x + v * m.ps[i], 0); if (s % nn !== 0 || +ans !== s / nn) fail(tag + ' wmean'); break; }
      case 'mode': { n++; const f = {}; m.a.forEach((x) => { f[x] = (f[x] || 0) + 1; }); const mx = Math.max(...Object.values(f)); const modes = Object.keys(f).filter((k) => f[k] === mx); if (modes.length !== 1 || +ans !== +modes[0]) fail(tag + ' mode'); break; }
      case 'median': { n++; const s = m.a.slice().sort((x, y) => x - y); if (+ans !== s[(s.length - 1) / 2]) fail(tag + ' median'); break; }
      case 'ped_type': { n++; if (!ans) fail(tag + ' ped'); break; }
      case 'ped_risk': { n++; const T = { ar_next: '25%', ar_carrier: '2/3', ad_next: '50%', xr_all: '25%', xr_sons: '50%', xr_father: '100%', xd_sons: '0%', y_sons: '100%' }; if (ans !== T[m.id]) fail(tag + ' ped_risk ' + m.id + ' ' + ans); break; }
      case 'ped_compound': { n++; if (ans !== '1/' + 6 * m.c) fail(tag + ' compound'); break; }
      case 'abo_x': case 'abo_x_n': {
        const bd = B._ext2calc.aboDist(m.m, m.f); const xd = B._ext2calc.xDist(m.fatherSick);
        // mustaqil qayta hisoblash: gametalardan to'g'ridan-to'g'ri
        const g = (s) => (s === 'ii' ? ['i', 'i'] : s === 'IAIB' ? ['IA', 'IB'] : s.match(/I[AB]|i/g)); const grp = (a, b) => { const set = new Set([a, b]); if (set.has('IA') && set.has('IB')) return 'AB'; if (set.has('IA')) return 'A'; if (set.has('IB')) return 'B'; return 'O'; };
        let cb = 0; g(m.m).forEach((x) => g(m.f).forEach((y) => { if (grp(x, y) === m.bg) cb++; }));
        const mom = [['XD', 'XD'], ['XD', 'Xd']].length; // ona XDXd
        const momG = ['XD', 'Xd'], dadG = m.fatherSick ? ['Xd', 'Y'] : ['XD', 'Y']; let cx = 0;
        momG.forEach((a) => dadG.forEach((b) => { const girl = b !== 'Y'; const sick = girl ? (a === 'Xd' && b === 'Xd') : a === 'Xd'; const cls = (girl ? 'girl_' : 'boy_') + (sick ? 'sick' : 'healthy'); if (cls === m.xc) cx++; }));
        n++; if (!cb || !cx) fail(tag + ' zero prob');
        const P = cb * cx / 16; const exp = m.type === 'abo_x' ? P * 100 : m.N * P;
        if (Math.abs(num(ans) - exp) > 0.01) fail(tag + ' abo_x ' + ans + ' vs ' + exp);
        break;
      }
      default: fail(tag + ' unknown meta ' + m.type);
    }
    if (r < 2) { const s = st.getSample(lang); if (!s.steps.length || !s.answer) fail(tag + ' sample'); }
    cl(st.examQ(lang), tag + ' exam');
  }
}
for (let c = 5; c <= 7; c++) { if (c === 6) continue; for (let i = 0; i < 20; i++) { const e = B.examChapter(c, 'uz', 15); if (e.length !== 15) fail('exam len'); e.forEach((q) => cl(q, 'exam' + c)); } }
const ids = B.allStages.map((s) => s.id); if (new Set(ids).size !== ids.length) fail('ID takror');
console.log('checked', n, 'bad', bad, 'stages', B.allStages.length);
process.exit(bad ? 1 : 0);
