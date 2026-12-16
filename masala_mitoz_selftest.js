// Ishga tushirish: node masala_mitoz_selftest.js
// Har bir bosqich tasodifiy savollari meta orqali MUSTAQIL qayta hisoblanadi
// (formuladan: 'kn mc' → xromosoma = k·n, DNK molekulalari = m·n, xromatida = DNK agar DNK > xromosoma).
global.window = global;
require('./masala_templates_genetika.js'); require('./masala_kit.js'); require('./masala_templates_mitoz.js');
const B = MASALA_MITOZ_BANK; let bad = 0, n = 0;
const fail = (m) => { bad++; if (bad < 30) console.log('FAIL', m); };
const num = (s) => parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));
const fparse = (f) => { const m = f.match(/^(\d*)n(\d*)c$/); const k = +(m[1] || 1), c = +(m[2] || 1); return { chr: k, dna: c, chd: c > k ? c : 0 }; };
const PHF = {}; Object.keys(B._PH).forEach((k) => { PHF[k] = fparse(B._PH[k].f); const p = B._PH[k]; if (PHF[k].chr !== p.chr || PHF[k].dna !== p.dna || PHF[k].chd !== p.chd) fail('PH jadval nomuvofiq ' + k); });
// ma'lum biologik faktlar (darslikdan) — jadvalni mustaqil tasdiqlash
const FACT = { g1: '2n2c', g2: '2n4c', m_ana: '4n4c', m_telo: '2n2c', a1_meta: '2n4c', a1_telo: 'n2c', a2_meta: 'n2c', a2_ana: '2n2c', a2_telo: 'nc' };
Object.keys(FACT).forEach((k) => { n++; if (B._PH[k].f !== FACT[k]) fail('fakt ' + k); });
const cl = (q, tag) => { n++; if (!q.options || q.options.length !== 4 || new Set(q.options).size !== 4) return fail(tag + ' options ' + JSON.stringify(q.options)); if (/undefined|NaN|Infinity/.test(q.problemText + q.options.join('|') + q.fullSolution)) fail(tag + ' undef ' + q.problemText); };
for (const lang of ['uz', 'ru', 'en']) for (const st of B.allStages) for (let r = 0; r < 200; r++) {
  const tag = st.id + '/' + lang; let q;
  try { q = st.generate(lang); } catch (e) { fail(tag + ' EXC ' + e.message); continue; }
  cl(q, tag); const m = q.meta, ans = q.options[q.correctIndex]; n++;
  if (!m) { fail(tag + ' no meta'); continue; }
  const eq = (exp) => { if (String(ans) !== String(exp)) fail(tag + ' ' + m.type + ' ' + ans + ' vs ' + exp + ' :: ' + q.problemText.slice(0, 90)); };
  switch (m.type) {
    case 'phase': { const f = PHF[m.ph]; eq(f[m.kd] * m.D / 2); break; }
    case 'cell': eq(m.D / 2 * m.mult); break;
    case 'poly': eq(m.askG ? m.tot / 2 : m.tot / m.k); break;
    case 'formula': eq(B._PH[m.ph].f); break;
    case 'mass': eq(String(Math.round(m.x * fparse(B._PH[m.ph].f).dna / 2 * 100) / 100).replace('.', ',')); break;
    case 'which': eq('Mitoz anafazasi'.length ? ans : ''); if (!/anafaza|Анафаза|anaphase/i.test(ans)) fail(tag + ' which'); break;
    case 'pow': eq(m.m * 2 ** m.k); break;
    case 'log': eq(Math.log2(m.N)); break;
    case 'tot_chr': eq(2 ** m.k * m.D); break;
    case 'dna_g2': eq(2 ** m.k * 2 * m.D); break;
    case 'biv': eq(m.kind === 'biv' ? m.D / 2 : 4 * (m.D / 2)); break;
    case 'gam': eq(m.askCh ? m.D / 2 : 4); break;
    case 'ratio': eq(String(PHF[m.a].chr / PHF[m.b].chr).replace('.', ',')); break;
    case 'spermato': eq(4 * m.N); break;
    case 'oo': eq(m.what === 'egg' ? m.N : m.what === 'polar' ? 3 * m.N : 4 * m.N); break;
    case 'rev_gam': eq(m.isSp ? m.m / 4 : m.m); break;
    case 'mix_gam': eq(m.what === 'func' ? 4 * m.a + m.b : 4 * m.a + 4 * m.b); break;
    case 'gam_types': if (num(ans) !== 2 ** (m.D / 2)) fail(tag + ' gam_types'); break;
    case 'zyg_comb': if (num(ans) !== 4 ** (m.D / 2)) fail(tag + ' zyg_comb'); break;
    case 'prob': eq('1/' + String(2 ** (m.D / 2)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')); break;
    case 'plant_cell': eq(m.D / 2 * m.mult); break;
    case 'sperm_pollen': eq(8 * m.N); break;
    case 'embryo_sac': eq(8 * m.N); break;
    case 'double_fert': eq(m.N * 5 * m.D / 2); break;
    case 'tot_dna': { const f = PHF[m.ph]; if (num(ans) !== m.N * f.dna * m.D / 2) fail(tag + ' tot_dna'); break; }
    case 'chain': eq(4 * m.sp); break;
    case 'mass_mix': { const e = m.a * m.x / 2 + m.b * m.x; if (Math.abs(num(ans) - e) > 1e-9) fail(tag + ' mass_mix'); break; }
    case 'rev': eq(m.sc === 'g2' ? m.n : m.sc === 'a2' ? m.n : 2 * m.n); break;
    case 'which_formula': { const k1 = m.X / (m.N * m.D / 2), k2 = m.Y / (m.N * m.D / 2); const f = (k1 === 1 ? '' : k1) + 'n' + (k2 === 1 ? '' : k2) + 'c'; eq(f); break; }
    default: fail(tag + ' unknown ' + m.type);
  }
  if (r < 2) { const s = st.getSample(lang); if (!s.steps.length || !s.answer) fail(tag + ' sample'); }
  cl(st.examQ(lang), tag + ' exam');
}
for (let c = 1; c <= 3; c++) for (let i = 0; i < 20; i++) { const e = B.examChapter(c, 'uz', 15); if (e.length !== 15) fail('exam len'); e.forEach((q) => cl(q, 'exam' + c)); }
const ids = B.allStages.map((s) => s.id); if (new Set(ids).size !== ids.length) fail('ID takror');
console.log('checked', n, 'bad', bad, 'stages', B.allStages.length);
process.exit(bad ? 1 : 0);
