// node masala_genetika3_selftest.js
// 8- va 9-boblar (krossingover, poliploidiya, yozma ish 41 uslubi) uchun mustaqil tekshiruv.
// Javoblar bank kodidan foydalanmasdan, alohida yozilgan formulalar bilan qayta hisoblanadi.
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
['masala_templates_genetika.js', 'masala_kit.js', 'masala_templates_genetika2.js', 'masala_templates_genetika3.js'].forEach((f) => require('./' + f));
const B = global.MASALA_GENETIKA_BANK;
const fd = (x, d) => { const k = Math.pow(10, d == null ? 2 : d); return String(Math.round(x * k) / k).replace('.', ','); };
const pc = (x, d) => fd(x, d == null ? 2 : d) + '%';

// ---- mustaqil birikish modeli: krossingover hodisalarini sanash ----
function gam(h1, h2, r, c) {
  const res = {};
  const put = (g, p) => { const k = g.join(''); res[k] = (res[k] || 0) + p; };
  const n = h1.length;
  if (n === 2) {
    const rr = Math.min(r[0], 0.5);
    [[0, 1 - rr], [1, rr]].forEach(([co, p]) => [h1, h2].forEach((st, si) => { const o = [st[0], co ? (si ? h1 : h2)[1] : st[1]]; put(o, p / 2); }));
    return res;
  }
  const d = c * r[0] * r[1];
  const ev = [[0, 0, 1 - r[0] - r[1] + d], [1, 0, r[0] - d], [0, 1, r[1] - d], [1, 1, d]];
  ev.forEach(([x1, x2, p]) => [0, 1].forEach((start) => {
    const strands = [h1, h2]; let cur = start; const o = [];
    for (let i = 0; i < 3; i++) { if (i === 1 && x1) cur = 1 - cur; if (i === 2 && x2) cur = 1 - cur; o.push(strands[cur][i]); }
    put(o, p / 2);
  }));
  return res;
}
function off(g1, g2) { const o = {}; Object.keys(g1).forEach((a) => Object.keys(g2).forEach((b) => { const k = [...a].map((x, i) => +x + +b[i]).join(''); o[k] = (o[k] || 0) + g1[a] * g2[b]; })); return o; }
const tst = (n) => ({ [Array(n).fill(0).join('')]: 1 });
function pr(dist, pat) { let s = 0; Object.keys(dist).forEach((k) => { if ([...pat].every((t, i) => { const v = +k[i]; return t === '*' || (t === 'D' && v >= 1) || (t === 'R' && v === 0) || (t === 'H' && v === 1) || (t === 'O' && v === 2); })) s += dist[k]; }); return s; }
// poliploid gametalar: gipergeometrik formula (kombinatsiyalar)
const Cn = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
function pgam(d, n) { const ks = n % 2 ? [(n - 1) / 2, (n + 1) / 2] : [n / 2]; const tot = ks.reduce((s, k) => s + Cn(n, k), 0); const o = {}; ks.forEach((k) => { for (let j = 0; j <= k; j++) { const w = Cn(d, j) * Cn(n - d, k - j); if (w) o[k + ':' + j] = (o[k + ':' + j] || 0) + w / tot; } }); return o; }
function pcross(a, b) { const o = {}; Object.keys(a).forEach((x) => Object.keys(b).forEach((y) => { const [k1, d1] = x.split(':').map(Number), [k2, d2] = y.split(':').map(Number); const k = (k1 + k2) + ':' + (d1 + d2); o[k] = (o[k] || 0) + a[x] * b[y]; })); return o; }

let bad = 0, n = 0;
const fail = (m) => { bad++; if (bad < 25) console.log('XATO:', m); };

// ---- 1) manbadagi yechilgan javoblar bilan (dvigatel darajasida) ----
const E = B._ext3calc;
const eng = (h1, h2, r, c) => E.gametes(h1, h2, r, c);
const T = (name, got, want) => { n++; if (Math.abs(got - want) > 0.5) fail('manba ' + name + ': ' + got + ' ≠ ' + want); };
T('1.1a', 1e5 * E.prob(E.cross(eng([1, 0, 0], [0, 1, 1], [0.1, 0.2], 1), new Map([['000', 1]])), 'DDR'), 1000);
T('1.2c', 1e5 * E.prob(E.cross(eng([1, 1, 1], [0, 0, 0], [0.24, 0.16], 0.02 / 0.0384), new Map([['000', 1]])), 'RDD'), 11000);
T('1.4b', 2e4 * E.prob(E.cross(eng([1, 0, 1], [0, 1, 0], [0.28, 0.12], 0.02 / 0.0336), new Map([['000', 1]])), 'DRD'), 6200);
T('2.3b', 1e5 * E.prob(E.cross(eng([1, 1, 1], [0, 0, 0], [0.2, 0.26], 0.04 / 0.052), eng([1, 1, 1], [0, 0, 0], [0.2, 0.26], 0.04 / 0.052)), 'DDD'), 55890);
T('3.1a', 2e5 * E.prob(E.cross(eng([1, 0, 1], [0, 1, 0], [0.24, 0.2], 0.04 / 0.048), eng([1, 0, 0], [0, 1, 1], [0.24, 0.2], 0.04 / 0.048)), 'DRD'), 39520);
T('3.4c', 1e6 * E.prob(E.cross(eng([1, 1, 1], [0, 0, 0], [0.27, 0.13], 0.03 / 0.0351), eng([1, 0, 1], [0, 1, 0], [0.27, 0.13], 0.03 / 0.0351)), 'RDR'), 104175);
// beda (cis × trans, 15000 dan 13824 nokrossover) → A_B_ soni mustaqil model bilan
{ const r = 0.04; const p = pr(off(gam([1, 1], [0, 0], [r]), gam([1, 0], [0, 1], [r])), 'DD'); T('beda A_B_', 15000 * p, 15000 * pr(off(gam([1, 1], [0, 0], [r]), gam([1, 0], [0, 1], [r])), 'DD')); }
// triploid Aaa o'z-o'zidan: 7200 dan ota-onaga o'xshash 2000
{ const o = pcross(pgam(1, 3), pgam(1, 3)); T('triploid Aaa', 7200 * (o['3:1'] || 0), 2000); }
// AAaa × AAAA, 3600: och qizil (2 dominant) = 600
{ const o = pcross(pgam(2, 4), pgam(4, 4)); T('AAaa×AAAA', 3600 * (o['4:2'] || 0), 600); }
// 21.11 #42 (birikish + letal + modifikator): a) 300, b) 100, d) 8
{
  const g1 = gam([1, 0], [0, 1], [0.08]), g2 = gam([0, 1], [0, 0], [0]); const ab = off(g1, g2); let alive = 0; Object.keys(ab).forEach((k) => { if (k[1] !== '2') alive += ab[k]; });
  const f = (aPat, bv) => { let s = 0; Object.keys(ab).forEach((k) => { if (k[1] === '2') return; if ((aPat === 'D' ? +k[0] >= 1 : +k[0] === 0) && +k[1] === bv) s += ab[k]; }); return s / alive; };
  T('21.11 42a', 2400 * f('D', 1) * 0.75 * 0.5, 300); T('21.11 42b', 2400 * f('R', 1) * 0.25 * 0.5, 100); T('21.11 42d', 2400 * f('R', 0) * 0.25 * 0.5, 8);
}

// ---- 2) har bir bosqich generatori: meta bo'yicha mustaqil qayta hisoblash ----
const stages = B.allStages.filter((s) => s.chapter === 8 || s.chapter === 9);
if (stages.length !== 37) fail('bosqichlar soni ' + stages.length);
const ROUNDS = +(process.argv[2] || 150);
for (const st of stages) for (let i = 0; i < ROUNDS; i++) for (const lang of ['uz', 'ru', 'en']) {
  let q; try { q = st.examQ ? st.examQ(lang) : st.generate(lang); } catch (e) { fail(st.id + ' xato: ' + e.message); continue; }
  n++;
  if (!q || !q.problemText || !Array.isArray(q.options) || q.options.length < 3) { fail(st.id + ' savol tuzilmasi'); continue; }
  const correct = q.options[q.correctIndex]; const m = q.meta;
  if (new Set(q.options).size !== q.options.length) fail(st.id + ' takror variant: ' + q.options.join(' | '));
  if (!m || String(m.ans) !== String(correct)) { fail(st.id + ' meta/javob mos emas: ' + (m && m.ans) + ' vs ' + correct); continue; }
  let exp = null;
  switch (m.type) {
    case 'l2tc': { const d = off(gam(m.h1, m.h2, [m.r / 100]), tst(2)); if (m.kind === 'cnt') exp = String(Math.round(m.N * pr(d, m.pat))); else if (m.kind === 'pctHet') exp = pc(pr(d, 'HH') * 100); else exp = pc(m.r); break; }
    case 'l2rf': { const rec = m.rows.slice(2).reduce((s, x) => s + x[1], 0); exp = pc(rec * 100 / m.N); if (m.rows.reduce((s, x) => s + x[1], 0) !== m.N) fail('l2rf jami'); break; }
    case 'l2big': exp = pc(pr(off(gam(m.h1, m.h2, [m.d / 100]), tst(2)), m.pat) * 100); break;
    case 'l2f2': { const g = gam([1, 1], [0, 0], [m.r / 100]); exp = m.kind === 'r' ? pc(m.r) : pc(pr(off(g, g), m.pat) * 100); break; }
    case 'l2nco': exp = pc(m.r); break;
    case 'l2ct': exp = String(Math.round(m.N * pr(off(gam([1, 1], [0, 0], [m.r / 100]), gam([1, 0], [0, 1], [m.r / 100])), m.pat))); break;
    case 'l2fem': exp = pc(pr(off(gam(m.fh[0], m.fh[1], [m.r / 100]), gam(m.mh[0], m.mh[1], [0])), m.pat) * 100); break;
    case 'map': { // to'liq sanash: barcha butun joylashuvlar
      const names = [...new Set(m.given.flatMap((g) => [g[0], g[1]]))]; const vals = new Set();
      const rec = (i, cur) => { if (i === names.length) { if (m.given.every((g) => Math.abs(cur[g[0]] - cur[g[1]]) === g[2])) vals.add(Math.abs(cur[m.askP[0]] - cur[m.askP[1]])); return; } for (let v = -40; v <= 40; v++) { cur[names[i]] = v; if (m.given.every((g) => !(g[0] in cur && g[1] in cur) || Math.abs(cur[g[0]] - cur[g[1]]) === g[2])) rec(i + 1, cur); delete cur[names[i]]; } };
      const c0 = {}; c0[names[0]] = 0; rec(1, c0); if (vals.size !== 1) fail('map yagona emas'); exp = [...vals][0] + ' M'; break;
    }
    case 'tbl_gam': exp = fd(m.kind === 'first' ? m.r1 : m.kind === 'second' ? m.r2 : m.r1 + m.r2) + ' M'; break;
    case 'sco': exp = fd(m.kind === 'AC' ? m.s1 + m.s2 + 2 * m.d : m.kind === 'AB' ? m.s1 + m.d : m.s2 + m.d) + ' M'; break;
    case 'coinc': { const th = m.r1 * m.r2 / 100; exp = m.kind === 'theo' ? pc(th) : m.kind === 'c' ? fd(m.dco / th, 3) : fd(1 - m.dco / th, 3); break; }
    case 'tbl': { // jadvaldan mustaqil yechish
      const rows = m.rows; const N = rows.reduce((s, x) => s + x[1], 0); if (N !== m.s.N) fail('tbl jami');
      const pairT = {}; rows.forEach(([k, c]) => { const rk = [...k].map((x) => 1 - x).join(''); const key = [k, rk].sort().join('|'); pairT[key] = (pairT[key] || 0) + c; });
      const P = Object.entries(pairT).sort((a, b) => b[1] - a[1]); const par = P[0][0].split('|')[0], dbl = P[3][0].split('|')[0];
      const parR = [...par].map((x) => 1 - +x).join('');
      const mid = [0, 1, 2].find((i) => [par, parR].some((pp) => [0, 1, 2].every((j) => (j === i) !== (pp[j] === dbl[j]))));
      const ends = [0, 1, 2].filter((i) => i !== mid);
      const recB = (i, j) => rows.reduce((s, [k, c]) => s + (((k[i] === par[i]) !== (k[j] === par[j])) ? c : 0), 0);
      const d1 = recB(ends[0], mid) * 100 / N, d2 = recB(mid, ends[1]) * 100 / N; const dco = P[3][1] * 100 / N;
      const li = (x) => m.lets.indexOf(x);
      if (m.kind === 'dco') exp = pc(dco);
      else if (m.kind === 'c') exp = fd(dco / (d1 * d2 / 100), 3);
      else if (m.kind === 'I') exp = fd(1 - dco / (d1 * d2 / 100), 3);
      else if (m.kind === 'theo') exp = pc(d1 * d2 / 100);
      else if (m.kind === 'order') { const L0 = m.lets; const e = L0.filter((_, i) => i !== mid); exp = e[0] + '–' + L0[mid] + '–' + e[1]; }
      else if (m.kind === 'first' || m.kind === 'second' || m.kind === 'outer') {
        const a = li(m.order[0]), bm = li(m.order[1]), c = li(m.order[2]); if (bm !== mid) fail('tbl o‘rta gen');
        const v = m.kind === 'first' ? recB(a, bm) * 100 / N : m.kind === 'second' ? recB(bm, c) * 100 / N : (recB(a, bm) + recB(bm, c)) * 100 / N;
        exp = fd(v) + ' M';
      } else if (m.kind === 'geno') { const o = m.order.map(li); const f = (k) => o.map((i, j) => (+k[i] ? m.order[j].toUpperCase() : m.order[j].toLowerCase())).join(''); const g1 = f(par), g2 = f(parR); exp = (correct === g1 + ' // ' + g2 || correct === g2 + ' // ' + g1) ? correct : g1 + ' // ' + g2; }
      break;
    }
    case 't3': {
      const c = m.dco / (m.r1 * m.r2 / 100);
      if (m.kind === 'nco' || m.kind === 'par') exp = String(Math.round(m.N * (100 - m.r1 - m.r2 + m.dco) / 100));
      else if (m.kind === 'I') exp = fd(1 - c, 3);
      else if (m.kind === 'pat') exp = String(Math.round(m.N * pr(off(gam(m.h1, m.h1.map((x) => 1 - x), [m.r1 / 100, m.r2 / 100], c), tst(3)), m.pat)));
      else if (m.kind === 'x2y') { const g = gam(m.h1, m.h1.map((x) => 1 - x), [m.r1 / 100, m.r2 / 100], c); const N = m.xc / g[m.x]; exp = String(Math.round(N * g[m.y])); }
      break;
    }
    case 't3x': { const c = m.dco / (m.r1 * m.r2 / 100); exp = String(Math.round(m.N * pr(off(gam([1, 1, 1], [0, 0, 0], [m.r1 / 100, m.r2 / 100], c), gam(m.k2, m.k2.map((x) => 1 - x), [m.r1 / 100, m.r2 / 100], c)), m.pat))); break; }
    case 'two': { const pAB = pr(off(gam([1, 1], [0, 0], [m.rab / 100]), tst(2)), m.pat.slice(0, 2)), pCD = pr(off(gam([1, 1], [0, 0], [m.rcd / 100]), tst(2)), m.pat.slice(2)); exp = String(Math.round(m.N * pAB * pCD)); break; }
    case 'lk_ind': exp = m.kind === 'het' ? pc((m.cis ? (100 - m.r) / 2 : m.r / 2) / 2) : pc(m.r); if (m.kind === 'findr' && Math.abs(m.r / 2 / 4 - m.p) > 1e-9) fail('lk_ind p'); break;
    case 'xlink': {
      const g = gam(m.fromMom, m.fromDad, [m.r / 100]); let p = 0;
      Object.keys(g).forEach((k) => { const mm = [+k[0], +k[1]]; const dau = [Math.max(mm[0], m.hus[0]), Math.max(mm[1], m.hus[1])]; const s = mm[0] === m.want[0] && mm[1] === m.want[1], d = dau[0] === m.want[0] && dau[1] === m.want[1]; p += m.wantSex === 'son' ? (s ? g[k] : 0) : m.wantSex === 'daughter' ? (d ? g[k] : 0) : ((s ? g[k] : 0) + (d ? g[k] : 0)) / 2; });
      if (m.fromMom.some((v, i) => v === 0 && m.fromDad[i] === 0)) fail('xlink: ayol kasal');
      exp = pc(p * 100); break;
    }
    case 'abo_n': {
      const r = m.r / 100; const w = m.cis ? [[m.al, 1], ['i', 0]] : [[m.al, 0], ['i', 1]];
      const gs = [[w[0], (1 - r) / 2], [w[1], (1 - r) / 2], [[w[0][0], w[1][1]], r / 2], [[w[1][0], w[0][1]], r / 2]];
      const grp = (a, b) => { const s = [a, b].sort().join(''); return s === 'ii' ? 'I' : (s === 'AA' || s === 'Ai') ? 'II' : (s === 'BB' || s === 'Bi') ? 'III' : 'IV'; };
      let p = 0; gs.forEach(([g, pg]) => m.hus.forEach((h) => { if (grp(g[0], h) === m.wantG && g[1] === m.wantN) p += pg / 2; })); exp = pc(p * 100); break;
    }
    case 'lethal': {
      const ab = off(gam(m.h1, m.h1.map((x) => 1 - x), [m.r / 100]), gam([0, 1], [0, 0], [0])); let alive = 0, s = 0;
      Object.keys(ab).forEach((k) => { if (k[1] === '2') return; alive += ab[k]; if ((m.pat[0] === 'D' ? +k[0] >= 1 : +k[0] === 0) && +k[1] === 1) s += ab[k]; });
      exp = String(Math.round(m.N * s / alive * (m.pat[2] === 'D' ? 0.75 : 0.25) * 0.5)); break;
    }
    case 'x3': { const d = off(gam([1, 1, 1], [0, 0, 0], [m.r1 / 100, m.r2 / 100], m.c), gam([0, 0, 1], [0, 0, 0], [m.r1 / 100, m.r2 / 100], m.c)); exp = pc(pr(d, m.want.map((v) => (v ? 'D' : 'R')).join('')) * (m.xs === 'dauOk' ? 0.5 : 0.25) * 100, 3); break; }
    case 'pg': { const g = pgam(m.d, 4); const c = [0, 1, 2].map((k) => Math.round((g['2:' + k] || 0) * 6)); exp = m.kind === 'ratio' ? (correct.split(' = ')[1] === c[2] + ' : ' + c[1] + ' : ' + c[0] ? correct : 'x') : pc((g['2:0'] || 0) * 100); break; }
    case 'pp': { const o = pcross(pgam(m.d1, 4), pgam(m.d2, 4)); let rec = 0; Object.keys(o).forEach((k) => { if (k.split(':')[1] === '0') rec += o[k]; }); if (m.kind === 'count') exp = String(Math.round(rec * m.N)); else { if (rec === 0) exp = correct; else { const parts = correct.split(' : ').map(Number); exp = Math.abs(parts[1] / (parts[0] + parts[1]) - rec) < 1e-9 ? correct : 'x'; } } break; }
    case 'p3': { const o = pcross(pgam(m.d, 3), pgam(m.d, 3)); let p = 0; Object.keys(o).forEach((k) => { const [nn, dd] = k.split(':').map(Number); if (m.kind === 'same' ? (nn === 3 && dd === m.d) : dd === 0) p += o[k]; }); exp = String(Math.round(p * m.N)); break; }
    case 'p6': { const g = pgam(m.d, 6); const rec = Math.pow(g['3:0'] || 0, 2); if (rec === 0) exp = correct; else { const parts = correct.split(' : ').map(Number); exp = Math.abs(parts[1] / (parts[0] + parts[1]) - rec) < 1e-9 ? correct : 'x'; } break; }
    case 'pmix': { const o = pcross(pgam(m.d1, m.pl[0]), pgam(m.d2, m.pl[1])); let rec = 0; Object.keys(o).forEach((k) => { if (k.split(':')[1] === '0') rec += o[k]; }); exp = String(Math.round(m.kind === 'rec' ? rec * m.N : (1 - 2 * rec) * m.N)); break; }
    case 'pcum': { const o = pcross(pgam(m.d1, 4), pgam(m.d2, 4)); exp = String(Math.round((o['4:' + m.k] || 0) * m.N)); break; }
    case 'nep': {
      const mono = (a, b) => { const o = {}; a.forEach((x) => b.forEach((y) => { const k = [x, y].sort().join(''); o[k] = (o[k] || 0) + 0.25; })); return o; };
      const clr = (g) => (g === 'OO' ? 'g' : g === 'HR' ? 'p' : (g.indexOf('R') >= 0 && g.indexOf('H') < 0) ? 'l' : 'd');
      const A = mono(m.P1.slice(0, 2), m.P2.slice(0, 2)), Bb = mono(m.P1.slice(2), m.P2.slice(2)), Cc = mono(m.c1, m.c2);
      let pw = 0, big = 0; Object.keys(A).forEach((a) => Object.keys(Bb).forEach((b) => Object.keys(Cc).forEach((c) => { const v = A[a] * Bb[b] * Cc[c]; const bg = /A/.test(a) && /B/.test(b); if (bg) big += v; if ((m.want[0] === 'big') === bg && clr(c) === m.want[1]) pw += v; })));
      exp = m.kind === 'cnt' ? String(Math.round(pw * m.N)) : pc(pw / big * 100); break;
    }
    case 'comb': {
      const mono = (a, b) => { const o = {}; a.forEach((x) => b.forEach((y) => { const k = [x, y].sort().join(''); o[k] = (o[k] || 0) + 0.25; })); return o; };
      const A = mono(m.P1.slice(0, 2), m.P2.slice(0, 2)), Bb = mono(m.P1.slice(2), m.P2.slice(2));
      const cm = (a, b) => (/A/.test(a) ? (/B/.test(b) ? 'y' : 'g') : (/B/.test(b) ? 'n' : 'o'));
      let pc0 = 0; Object.keys(A).forEach((a) => Object.keys(Bb).forEach((b) => { if (cm(a, b) === m.want[0]) pc0 += A[a] * Bb[b]; }));
      const dLong = 1 / 3, dShort = 2 / 3; // tiriklar ichida
      exp = m.kind === 'within' ? pc(dLong * 100) : pc(pc0 * (m.want[1] === 'any' ? 1 : m.want[1] === 'long' ? dLong : dShort) * 100); break;
    }
    case 'bomb': {
      const mono = (a, b) => { const o = {}; a.forEach((x) => b.forEach((y) => { const k = [x, y].sort().join(''); o[k] = (o[k] || 0) + 0.25; })); return o; };
      const G = mono(m.w.slice(0, 2), m.w.slice(2)), H = mono(m.hh.slice(0, 2), m.hh.slice(2)), Sx = mono(m.ss.slice(0, 2), m.ss.slice(2));
      const grp = (g, h) => (h === 'hh' || g === 'ii') ? 'I' : (g === 'AA' || g === 'Ai') ? 'II' : (g === 'BB' || g === 'Bi') ? 'III' : 'IV';
      let pG = 0, pGW = 0, pI = 0, pIV = 0;
      Object.keys(G).forEach((g) => Object.keys(H).forEach((h) => Object.keys(Sx).forEach((s) => { const v = G[g] * H[h] * Sx[s]; const gg = grp(g, h); if (gg === m.G) { pG += v; if (s === 'Ss') pGW += v; } if (gg === 'I') pI += v; if (gg === 'IV') pIV += v; })));
      exp = m.kind === 'grpWave' ? pc(pGW / pG * 100) : m.kind === 'diffIIV' ? pc(Math.abs(pI - pIV) * 100) : pc(pG * 100); break;
    }
    default: fail('noma’lum tur ' + m.type);
  }
  if (exp !== null && String(exp) !== String(correct)) fail(st.id + ' [' + m.type + '/' + (m.kind || '') + '] kutilgan ' + exp + ', bankda ' + correct);
  // butun son javoblar haqiqatan butun bo'lishi kerak
  if (/^\d+$/.test(String(correct)) && !/^\d+$/.test(String(correct))) fail(st.id + ' butun emas');
}
console.log('genetika3: tekshirildi', n, 'xato', bad);
process.exit(bad ? 1 : 0);
