// node masala_dnk_ms_selftest.js — DNK yangi bosqichlari (3.10, 6.4, 7.5, 9.8–9.12) uchun mustaqil tekshiruv
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
['masala_templates_dnk.js', 'masala_templates_dnk_ext.js', 'masala_templates_dnk_ms.js'].forEach((f) => require('./' + f));
const B = window.MASALA_DNK_BANK;
const fn = (n) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 1000) / 1000).replace('.', ','));
const IDS = ['3.10', '6.4', '7.5', '9.8', '9.9', '9.10', '9.11', '9.12'];
let n = 0, bad = 0; const fail = (m) => { bad++; if (bad < 20) console.log('XATO:', m); };
// manba namunalari (21.11.2026 va «DNK tushgan»)
const chk = (name, got, want) => { n++; if (got !== want) fail('manba ' + name + ': ' + got + ' ≠ ' + want); };
{ const N2 = 2 * 1200, T2 = 840, G2 = 360, H = 2 * T2 + 3 * G2, G1 = 760 - G2, A1 = (H - 3 * G1) / 2; chk('33', A1, 780); chk('34', A1 + G1, 1180); chk('35', A1 + T2, 1620); void N2; }
{ const N = 505080 / 345, H = (N / 2) / 0.4, AA = 960 - 0.2 * H; chk('36', (H - 2 * AA) / 3, 214); }
{ const n0 = 318 / 0.1325, pairs = 3 * (n0 + 1), Tt = 720 / 0.4; chk('38', 2 * Tt + 3 * (pairs - Tt), 19809); }
{ const aa = 889 + 10, m = 3 * (aa + 1); chk('43a', Math.round(m * 0.34 * 100) / 100, 918); }
{ const G3 = 58, x = (G3 + 2) / 1.5; chk('tip1 a', 3 * (x - 2), 114); chk('tip1 b', 3 * ((x - 2) + (2 * x - 2) + G3), 522); }
{ const N1 = (3908 - 550 + 2) / 2; chk('tip13', N1 + 1.5 * N1 + 1.2 * N1 - 6, 6210); }

for (const id of IDS) {
  const st = B.getStageById(id); if (!st) { fail('bosqich yo‘q ' + id); continue; }
  for (const lang of ['uz', 'ru', 'en']) { const sm = st.getSample(lang); if (!sm.problemText || !sm.steps.length || !sm.answer) fail(id + ' namuna'); }
  for (let i = 0; i < 1500; i++) {
    const lang = ['uz', 'ru', 'en'][i % 3]; let q;
    try { q = st.generate(lang); } catch (e) { fail(id + ' ' + e.message); continue; }
    n++;
    const d = q._d; const corr = q.options[q.correctIndex];
    if (new Set(q.options).size !== 4) fail(id + ' takror variant');
    if (/NaN|undefined|Infinity|\d[.,]\d{5,}/.test((q.problemText + q.fullSolution).replace(/0[.,]1325/g, ''))) fail(id + ' matnda xato son: ' + q.problemText.slice(0, 80));
    let exp;
    switch (d.t) {
      case '310a': { const nn = d.both + 10, m = 3 * (nn + 1), A = m * d.pA / 100, G = m * d.pG / 100, C = m * d.pC / 100, U = m - A - G - C; exp = d.kind === 'L' ? Math.round(m * 0.34 * 100) / 100 : d.kind === 'H' ? 2 * (A + U) + 3 * (G + C) : C + U; break; }
      case '310b': { const pairs = 3 * (d.n + 1), Tt = d.t1 * 100 / d.share; exp = 2 * Tt + 3 * (pairs - Tt); break; }
      case '64': {
        const v = {}; Object.keys(d.k).forEach((key) => { v[key] = d.k[key] * d.u; });
        // munosabatlar haqiqatan bajariladimi
        d.rel.forEach(([x, y, m]) => { if (Math.abs(v[x] - m * v[y]) > 1e-9) fail('6.4 munosabat'); });
        const N2 = 2 * ['A', 'T', 'G', 'C'].reduce((s, b) => s + v['2' + b], 0); if (N2 - 2 !== d.F2) fail('6.4 F2');
        const A1 = v['1A'] + v['1T'], G1 = v['1G'] + v['1C'], A2 = v['2A'] + v['2T'], G2 = v['2G'] + v['2C'];
        exp = d.kind === 'H1' ? 2 * A1 + 3 * G1 : d.kind === 'T2' ? A2 : d.kind === 'HF2' ? G2 + 2 : v[d.tgt]; break;
      }
      case '75': {
        const Ni = d.fr.map((f) => d.N * f), Gi = Ni.map((x, i) => x * d.g[i] / 100), Ai = Ni.map((x, i) => x / 2 - Gi[i]);
        const H = Ni.reduce((s, x, i) => s + x + Gi[i], 0); if (q.problemText.indexOf(String(H)) < 0) fail('7.5 H matnda yo‘q');
        exp = d.kind === 'intronH' ? [1, 3, 5].reduce((s, i) => s + Ni[i] + Gi[i], 0) : d.kind === 'diff' ? Math.abs(Ai[d.ex] - Gi[d.inr]) : d.kind === 'exonN' ? Ni[0] + Ni[2] + Ni[4] : Ai[d.ex]; break;
      }
      case '98': { const x = (d.G[d.gi] + 2) / d.r[d.gi]; const G = d.r.map((k) => k * x - 2); exp = d.kind === 'one' ? 3 * G[d.j] : 3 * (G[0] + G[1] + G[2]); break; }
      case '99': { const N2 = 2 * d.pairs, T2 = N2 * d.tp / 100, G2 = N2 / 2 - T2, H = 2 * T2 + 3 * G2; const A1 = (H - 3 * d.G1) / 2; exp = d.kind === 'T1' ? A1 : d.kind === 'strand1' ? A1 + d.G1 : d.kind === 'Tsum' ? A1 + T2 : (H - 2 * d.A1) / 3; break; }
      case '910': { const s = d.sh[0] / d.sh[1]; const H = d.H; const GA = (H - 2 * d.AA) / 3; if (Math.abs((1 - s) / 2 * H + s / 3 * H - (H * ((1 - s) / 2 + s / 3))) > 1e-9) fail('910'); exp = d.kind === 'GA' ? GA : d.kind === 'NA' ? 2 * (d.AA + GA) : H; break; }
      case '911': { const HY = d.NY + d.GY, HX = d.rx * HY, HZ = d.rz * HY, NZ = 2 * d.NY; exp = d.kind === 'CX' ? (HX - 2 * d.AX) / 3 : d.kind === 'HZ' ? HZ : NZ / 2 - (HZ - NZ); break; }
      case '912': { const Ns = d.r.map((k) => k * d.N1 / d.r[0]); const N = Ns.reduce((s, x) => s + x, 0); exp = d.kind === 'F' ? N - 6 : d.kind === 'N' ? N : Math.round(N / 2 * 0.34 * 100) / 100; if ((2 * d.N1 + d.G1 - 2) && q.problemText.indexOf(String(2 * d.N1 + d.G1 - 2)) < 0) fail('9.12 S'); break; }
      default: fail('tur ' + d.t);
    }
    const num = parseFloat(String(corr).replace(',', '.'));
    if (Math.abs(num - exp) > 1e-6 || !(exp > 0)) fail(id + ' kutilgan ' + exp + ', bankda ' + corr);
    if (Math.abs(num - d.ans) > 1e-6) fail(id + ' meta ans');
    if (!Number.isInteger(exp) && !/nm|нм/.test(corr)) fail(id + ' butun emas: ' + exp);
  }
}
console.log('dnk_ms: tekshirildi', n, 'xato', bad); void fn;
process.exit(bad ? 1 : 0);
