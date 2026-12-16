// Ishga tushirish: node masala_foto_selftest.js
// Mustaqil tekshiruv: mol usuli (tenglama koeffitsiyentlari + Mr), massa usuliga bog'liq emas.
global.window = global;
require('./masala_templates_genetika.js'); require('./masala_kit.js'); require('./masala_templates_fotosintez.js');
const B = MASALA_FOTO_BANK; let bad = 0, n = 0;
const fail = (m) => { bad++; if (bad < 30) console.log('FAIL', m); };
const num = (s) => parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));
const MR = { co2: 44, h2o: 18, glu: 180, o2: 32 }, VM = 22.4;
// tenglama: 6 CO2 + 12 H2O -> 1 glu + 6 O2 + 6 H2O ; atomlar balansini tekshiramiz
const atoms = (c, h, o) => ({ c, h, o });
{ const L = { c: 6, h: 24, o: 6 * 2 + 12 }; const Rr = { c: 6, h: 12 + 12, o: 6 + 12 + 6 }; n++; if (L.c !== Rr.c || L.h !== Rr.h || L.o !== Rr.o) fail('tenglama balansi'); }
const cl = (q, tag) => { n++; if (!q.options || q.options.length !== 4 || new Set(q.options).size !== 4) return fail(tag + ' options ' + JSON.stringify(q.options)); if (/undefined|NaN|Infinity/.test(q.problemText + q.options.join('|') + q.fullSolution)) fail(tag + ' undef ' + q.problemText); };
const close = (a, b) => Math.abs(a - b) < 0.011;
for (const lang of ['uz', 'ru', 'en']) for (const st of B.allStages) for (let r = 0; r < 200; r++) {
  const tag = st.id + '/' + lang; let q;
  try { q = st.generate(lang); } catch (e) { fail(tag + ' EXC ' + e.message); continue; }
  cl(q, tag); const m = q.meta, ans = num(q.options[q.correctIndex]); n++;
  if (!m) { fail(tag + ' no meta'); continue; }
  const chk = (exp) => { if (!close(ans, exp)) fail(tag + ' ' + m.type + ' ' + ans + ' vs ' + exp + ' :: ' + q.problemText.slice(0, 100)); };
  switch (m.type) {
    case 'mol': chk(6 * m.n); break;
    case 'molec': chk({ co2: 6, o2: 6, h2o_used: 12, h2o_net: 6 }[m.key] * m.N); break;
    case 'mass_fwd': { const nGlu = m.g / MR.glu; chk(nGlu * { co2: 6 * MR.co2, o2: 6 * MR.o2, h2o: 6 * MR.h2o }[m.key]); break; }
    case 'mass_rev': chk(m.O / (6 * MR.o2) * MR.glu); break;
    case 'co2_o2': chk(m.C / MR.co2 * MR.o2); break;
    case 'vol_co2': chk(m.V / VM / 6 * MR.glu); break;
    case 'vol_o2': chk(m.g / MR.glu * 6 * VM); break;
    case 'vol_mix': { const nc = m.V / VM; chk(m.what === 'o2mass' ? nc * MR.o2 : nc / 6 * MR.glu); break; }
    case 'photolysis': chk(m.O / MR.o2 * 2 * MR.h2o); break;
    case 'water': chk(m.g / MR.glu * (m.kind === 'used' ? 12 : 6) * MR.h2o); break;
    case 'photolysis_mol': chk({ h2o: 2, nadph: 2, e: 4, h: 4 }[m.what] * m.O); break;
    case 'light_gluc': chk({ nadph: 12, h2o: 12, o2: 6 }[m.what] * m.g); break;
    case 'water_molec': chk(2 * m.N); break;
    case 'calvin': chk((m.what === 'atf' ? 3 : 2) * m.N); break;
    case 'calvin_gluc': chk(m.g / MR.glu * (m.what === 'atf' ? 18 : 12)); break;
    case 'atp_energy': chk(m.n * 18 * 40); break;
    case 'net_atp': chk((38 - 18) * m.N); break;
    case 'calvin_mass': chk(m.C / MR.co2 * (m.what === 'atf' ? 3 : 2)); break;
    case 'chain_atf': chk(m.V / VM / 6 * 18); break;
    case 'balance': chk(m.what === 'net' ? m.P - m.Rr : (m.P - m.Rr) / MR.glu * 6 * MR.o2); break;
    case 'compensation': chk(m.r / (6 * MR.co2) * MR.glu); break;
    case 'daily': chk(m.a * m.h - m.b * 24); break;
    case 'net_energy': chk((38 - 18) * m.N * 40); break;
    case 'net_atp_mass': chk(m.C / (6 * MR.co2) * 20); break;
    case 'olymp_atf': { const atf = m.V / VM / 6 * 18; chk(m.what === 'atf' ? atf : atf * 40); break; }
    default: fail(tag + ' unknown ' + m.type);
  }
  if (r < 2) { const s = st.getSample(lang); if (!s.steps.length || !s.answer) fail(tag + ' sample'); }
  cl(st.examQ(lang), tag + ' exam');
}
for (let c = 1; c <= 3; c++) for (let i = 0; i < 20; i++) B.examChapter(c, 'uz', 15).forEach((q) => cl(q, 'exam' + c));
const ids = B.allStages.map((s) => s.id); if (new Set(ids).size !== ids.length) fail('ID takror');
console.log('checked', n, 'bad', bad, 'stages', B.allStages.length);
process.exit(bad ? 1 : 0);
