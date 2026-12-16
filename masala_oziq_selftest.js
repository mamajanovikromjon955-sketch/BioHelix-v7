// node masala_oziq_selftest.js — Oziq moddalar bankini mustaqil formulalar bilan tekshiradi
global.window = global;
require('./masala_templates_genetika.js'); require('./masala_kit.js'); require('./masala_templates_oziq.js');
const B = global.MASALA_OZIQ_BANK; let n = 0, bad = 0;
const KJ = { p: 17.2, c: 17.2, f: 38.9 };
const fd = (x, d) => (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d).replace('.', ',');
function expect(m) {
  switch (m.type) {
    case 'e1': return fd(m.m * KJ[m.k], 1);
    case 'conv': return fd(m.toKj ? m.kc * 4.2 : m.kc, 1);
    case 'meal': return fd(m.p * 17.2 + m.f * 38.9 + m.c * 17.2, 1);
    case 'product': return fd((m.per100[0] * 17.2 + m.per100[1] * 38.9 + m.per100[2] * 17.2) * m.mass / 100, 1);
    case 'mass_from_e': return String(m.m).replace('.', ',');
    case 'fat_share': { const t = m.p * 17.2 + m.f * 38.9 + m.c * 17.2; return fd(m.f * 38.9 / t * 100, 1) + '%'; }
    case 'carb_need': return fd(m.E * m.sh / 100 / 17.2, 1);
    case 'compare': return null;
    case 'wat': return fd(m.m * { f: 1.07, c: 0.55, p: 0.41 }[m.k], 2);
    case 'nitrogen': return fd(m.N * 6.25, 2);
    case 'nbalance': return fd(m.prot / 6.25 - m.out, 2);
    case 'rq_co2': return fd(m.O * m.r, 1);
    case 'rq_which': return null;
    case 'bmr': return fd(m.kg * 24 * (m.toKj ? 4.2 : 1), 1);
    case 'surplus': return fd(m.extra / 38.9, 1);
    case 'gluc_gas': return fd(m.g / 180 * 6 * 22.4, 1);
    case 'palm_gas': return fd(m.g / 256 * (m.what === 'o2' ? 23 : 16) * 22.4, 1);
    case 'gluc_energy': return fd(m.g / 180 * (m.kind === 'atp' ? 1520 : 1280), 1);
  }
  return undefined;
}
for (const st of B.allStages) for (const lang of ['uz', 'ru', 'en']) for (let i = 0; i < 200; i++) {
  const q = st.generate(lang); n++;
  const m = q.meta; const corr = q.options[q.correctIndex];
  if (!m) { bad++; console.log('meta yo‘q', st.id); continue; }
  const e = expect(m);
  if (e === undefined) { bad++; console.log('noma’lum tip', m.type); continue; }
  const num = (x) => parseFloat(String(x).replace(',', '.').replace('%', ''));
  if (e !== null && Math.abs(num(corr) - num(e)) > 1e-9) { bad++; if (bad < 10) console.log(st.id, m.type, corr, 'kutilgan', e); }
  if (m.type === 'compare') { const mx = m.es.indexOf(Math.max.apply(null, m.es)); if (mx !== m.mx) bad++; }
  if (new Set(q.options).size !== 4) { bad++; console.log('takror', st.id); }
}
for (const st of B.allStages) { for (const lang of ['uz', 'ru', 'en']) { const s = st.getSample(lang); n++; if (!s || !s.problemText) { bad++; } const ex = st.examQ(lang); n++; if (!ex || ex.options.length !== 4) bad++; } }
console.log('checked', n, 'bad', bad, 'stages', B.allStages.length);
process.exit(bad ? 1 : 0);
