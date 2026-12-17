// node masala_yozma_selftest.js
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
['masala_templates_dnk.js','masala_templates_dnk_ext.js','masala_templates_dnk_ms.js','masala_templates_genetika.js','masala_kit.js','masala_templates_genetika2.js','masala_templates_genetika3.js','masala_templates_atf.js','masala_templates_atf2.js','masala_templates_fotosintez.js','masala_templates_mitoz.js','masala_yozma.js'].forEach((f) => require('./' + f));
const T = MasalaYozma._t; let bad = 0, n = 0, nums = 0, tot = 0;
// har bir ro'yxatdagi bosqich banklarda mavjudmi
{ const ids = { gen: MASALA_GENETIKA_BANK.allStages.map((x) => String(x.id)), dnk: MASALA_DNK_BANK.levels.flatMap((l) => l.stages.map((x) => String(x.id))) };
  T.TASKS.forEach((t) => t.bands.forEach((b0) => (Array.isArray(b0[0]) ? b0 : [b0]).forEach((b) => { if (Array.isArray(b[1])) b[1].forEach((id) => { if (!ids[b[0]] || ids[b[0]].indexOf(id) < 0) { bad++; console.log('bosqich topilmadi', b[0], id); } }); }))); }
for (let i = 0; i < 300; i++) for (const lang of ['uz', 'ru', 'en']) {
  const v = T.buildVariant(lang); n++;
  if (v.length !== 3) { bad++; console.log('task count'); continue; }
  v.forEach((t, ti) => {
    const want = T.TASKS[ti].bands.length;
    if (t.bands.length !== want) { bad++; console.log('band count', t.no, t.bands.length); }
    t.bands.forEach((b) => {
      tot++; if (T.isNumeric(b.correct)) nums++;
      b.user = b.correct; if (!T.isRight(b, b.user)) { bad++; console.log('own answer rejected', b.correct); }
      b.user = '___'; if (T.isRight(b, b.user)) { bad++; console.log('garbage accepted'); }
      b.user = ''; if (T.isRight(b, b.user)) { bad++; console.log('empty accepted'); }
    });
  });
  // to'liq to'g'ri + to'liq usul = 75
  v.forEach((t) => t.bands.forEach((b) => { b.user = b.correct; b.mScore = 1; }));
  const s = T.score(v); if (Math.abs(s.total - 75) > 1e-9) { bad++; console.log('max score', s.total); }
  v.forEach((t) => t.bands.forEach((b) => { b.user = ''; b.mScore = 0; }));
  if (T.score(v).total !== 0) { bad++; console.log('zero score'); }
}
console.log('variants', n, 'bands', tot, 'numeric', nums, 'bad', bad);
process.exit(bad ? 1 : 0);
