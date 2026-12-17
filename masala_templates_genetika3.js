// ============================================================================
// BIOHELIX V10.1.0 — GENETIKA: KROSSINGOVER (MILLIY SERTIFIKAT DARAJASI) VA POLIPLOIDIYA
// Manba: foydalanuvchi yuborgan «Aralash» to'plami (krossingover I–V variantlar, qo'sh krossingover,
// tiplarga ajratilgan 20 masala, poliploidiya, milliy sertifikat 41–43 namunalari). Masala matnlari
// qayta yozilgan; sonlar har safar yangidan tanlanadi va javob dasturiy hisoblanadi.
// masala_templates_genetika2.js dan KEYIN yuklanadi. Yangi 8- va 9-boblar ro'yxat oxiriga qo'shiladi,
// eski bosqich raqamlari o'zgarmaydi. Har bir savolda `meta` bor — selftest uni mustaqil tekshiradi.
// ============================================================================
(function (root) {
  'use strict';
  const C = root.MG_CORE;
  const B = root.MASALA_GENETIKA_BANK;
  if (!C || !B || B._ext3) return;
  const { R, pick, shuffle, L, Q, TT, M } = C;
  const S = String;

  // ---------- umumiy yordamchilar ----------
  const fd = (x, d) => { const k = Math.pow(10, d == null ? 2 : d); return S(Math.round(x * k) / k).replace('.', ','); };
  const pc = (x, d) => fd(x, d == null ? 2 : d) + '%';            // x — foizda
  const isInt = (x) => Math.abs(x - Math.round(x)) < 1e-6;
  const withMeta = (q, meta) => { q.meta = meta; return q; };
  const uniqS = (arr, ans) => { const o = []; arr.forEach((x) => { const s = S(x); if (s !== S(ans) && o.indexOf(s) < 0 && !/NaN|Infinity|^-/.test(s)) o.push(s); }); return o; };
  const LET = [['A', 'B', 'D'], ['A', 'B', 'C'], ['K', 'L', 'M'], ['P', 'Q', 'R'], ['E', 'F', 'G']];
  const up = (x) => x.toUpperCase(), lo = (x) => x.toLowerCase();
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);

  // ---------- BIRIKISH DVIGATELI ----------
  // haplotip: 0/1 massivi (1 — dominant allel), lokuslar xromosomadagi tartibda.
  // r: intervallar bo'yicha xarita masofalari (ulushda), c: koinsidensiya koeffitsiyenti (3 lokus uchun).
  function gametes(h1, h2, r, c) {
    const out = new Map();
    const add = (g, p) => { if (p <= 1e-12) return; const k = g.join(''); out.set(k, (out.get(k) || 0) + p); };
    if (h1.length === 1) { add(h1, 0.5); add(h2, 0.5); return out; }
    if (h1.length === 2) {
      const rr = Math.min(r[0], 0.5);
      add(h1, (1 - rr) / 2); add(h2, (1 - rr) / 2); add([h1[0], h2[1]], rr / 2); add([h2[0], h1[1]], rr / 2); return out;
    }
    const d = (c == null ? 1 : c) * r[0] * r[1];
    const nco = 1 - r[0] - r[1] + d, s1 = r[0] - d, s2 = r[1] - d;
    add(h1, nco / 2); add(h2, nco / 2);
    add([h1[0], h2[1], h2[2]], s1 / 2); add([h2[0], h1[1], h1[2]], s1 / 2);
    add([h1[0], h1[1], h2[2]], s2 / 2); add([h2[0], h2[1], h1[2]], s2 / 2);
    add([h1[0], h2[1], h1[2]], d / 2); add([h2[0], h1[1], h2[2]], d / 2);
    return out;
  }
  const joinG = (g1, g2) => { const o = new Map(); for (const [a, pa] of g1) for (const [b, pb] of g2) o.set(a + b, (o.get(a + b) || 0) + pa * pb); return o; };
  const testerG = (n) => new Map([[Array(n).fill(0).join(''), 1]]);
  function cross(gA, gB) {
    const o = new Map();
    for (const [a, pa] of gA) for (const [b, pb] of gB) { const k = [...a].map((x, i) => (+x) + (+b[i])).join(''); o.set(k, (o.get(k) || 0) + pa * pb); }
    return o;
  }
  // naqsh: D — dominant fenotip, R — retsessiv, H — geterozigota, O — dominant gomozigota, * — farqi yo'q
  function prob(dist, pat) {
    let s = 0;
    for (const [k, p] of dist) {
      let ok = true;
      for (let i = 0; i < pat.length; i++) { const v = +k[i], t = pat[i]; if ((t === 'D' && v < 1) || (t === 'R' && v !== 0) || (t === 'H' && v !== 1) || (t === 'O' && v !== 2)) { ok = false; break; } }
      if (ok) s += p;
    }
    return s;
  }
  // naqshni harflar bilan yozish: 'DRD' + [A,B,D] → A_bbD_
  const patTxt = (pat, lets) => [...pat].map((t, i) => (t === 'D' ? up(lets[i]) + '_' : t === 'R' ? lo(lets[i]) + lo(lets[i]) : t === 'H' ? up(lets[i]) + lo(lets[i]) : t === 'O' ? up(lets[i]) + up(lets[i]) : '')).join('');
  const hapTxt = (h, lets) => h.map((v, i) => (v ? up(lets[i]) : lo(lets[i]))).join(' ');
  const genoTxt = (h1, h2, lets) => hapTxt(h1, lets) + ' // ' + hapTxt(h2, lets);
  const gamTxt = (k, lets) => [...k].map((v, i) => (+v ? up(lets[i]) : lo(lets[i]))).join('');

  const TXT = {
    link3: (lang, lets, order) => L(lang,
      lets.join(', ') + ' genlari bitta autosomada ' + order + ' tartibida to‘liqsiz birikkan (dominantlik to‘liq). ',
      'Гены ' + lets.join(', ') + ' находятся в одной аутосоме в порядке ' + order + ' и сцеплены неполностью (доминирование полное). ',
      'Genes ' + lets.join(', ') + ' lie on one autosome in the order ' + order + ' and are incompletely linked (complete dominance). '),
    test: (lang) => L(lang, 'Trigeterozigota tahliliy chatishtirildi (retsessiv trigomozigota bilan). ', 'Тригетерозиготу скрестили анализирующе (с рецессивной тригомозиготой). ', 'The triheterozygote was test-crossed (with the recessive trihomozygote). '),
    genoIs: (lang, g) => L(lang, 'Uning genotipi: ' + g + '. ', 'Его генотип: ' + g + '. ', 'Its genotype: ' + g + '. ')
  };
  const ordTxt = (lets) => lets.join('–');

  // =====================================================================
  // 8.1  IKKI BIRIKKAN GEN
  // =====================================================================
  function g811(lang) { // tahliliy chatishtirish: cis / trans, sinf soni yoki foizi
    const lets = pick(LET).slice(0, 2); const r = pick([4, 6, 8, 10, 12, 16, 18, 20, 24, 30, 36, 40]);
    const cis = Math.random() < 0.6; const h1 = cis ? [1, 1] : [1, 0], h2 = cis ? [0, 0] : [0, 1];
    let N = pick([400, 800, 1000, 2000, 4000, 5000]); while (!isInt(N * r / 200)) N *= 2;
    const dist = cross(gametes(h1, h2, [r / 100]), testerG(2));
    const kind = pick(['cnt', 'cnt', 'pctHet', 'pctRec']);
    const head = L(lang,
      lets.join(' va ') + ' genlari bitta autosomada joylashgan, ular orasidagi masofa ' + r + ' M. Genotipi ' + genoTxt(h1, h2, lets) + ' bo‘lgan digeterozigota retsessiv gomozigota bilan chatishtirilib, ' + N + ' ta avlod olindi. ',
      'Гены ' + lets.join(' и ') + ' в одной аутосоме, расстояние ' + r + ' М. Дигетерозиготу ' + genoTxt(h1, h2, lets) + ' скрестили с рецессивной гомозиготой, получено ' + N + ' потомков. ',
      'Genes ' + lets.join(' and ') + ' are on one autosome, ' + r + ' cM apart. The dihybrid ' + genoTxt(h1, h2, lets) + ' was crossed with the recessive homozygote; ' + N + ' offspring. ');
    let ask, ans, wr, sol;
    if (kind === 'cnt') {
      const pat = pick(['HH', 'HR', 'RH', 'RR']); const p = prob(dist, pat); ans = Math.round(N * p);
      const recomb = (pat === 'HR' || pat === 'RH') === cis;
      ask = L(lang, patTxt(pat, lets) + ' genotipli avlodlar nechta?', 'Сколько потомков с генотипом ' + patTxt(pat, lets) + '?', 'How many offspring have genotype ' + patTxt(pat, lets) + '?');
      wr = [N * r / 200, N * (100 - r) / 200, N / 4, N * r / 100, N * (100 - r) / 100];
      sol = L(lang, 'Gameta ' + gamTxt(pat.replace(/H/g, '1').replace(/R/g, '0'), lets) + (recomb ? ' krossover: r / 2 = ' + r + ' / 2 = ' + fd(r / 2) + '%' : ' krossoversiz: (100 − r) / 2 = (100 − ' + r + ') / 2 = ' + fd((100 - r) / 2) + '%') + '; Soni: ' + N + ' × ' + fd(p * 100) + '% = ' + ans,
        'Гамета ' + (recomb ? 'кроссоверная: r / 2 = ' + fd(r / 2) + '%' : 'некроссоверная: (100 − r) / 2 = ' + fd((100 - r) / 2) + '%') + '; ' + N + ' × ' + fd(p * 100) + '% = ' + ans,
        'Gamete ' + (recomb ? 'recombinant: r / 2 = ' + fd(r / 2) + '%' : 'parental: (100 − r) / 2 = ' + fd((100 - r) / 2) + '%') + '; ' + N + ' × ' + fd(p * 100) + '% = ' + ans);
      return withMeta(Q(head + ask, S(ans), uniqS(wr, ans), L(lang, 'Krossover gametalar ulushi r/2 dan', 'Доля каждой кроссоверной гаметы r/2', 'Each recombinant gamete is r/2'), 'N × ulush', sol), { type: 'l2tc', r, h1, h2, N, kind, pat, ans: S(ans) });
    }
    if (kind === 'pctHet') {
      const p = prob(dist, 'HH') * 100; ans = pc(p);
      ask = L(lang, 'Avlodning necha foizi digeterozigota?', 'Какой процент потомков дигетерозиготен?', 'What percent of offspring are dihybrid?');
      sol = L(lang, 'Digeterozigota ' + gamTxt('11', lets) + ' gametadan: ' + (cis ? '(100 − ' + r + ') / 2' : r + ' / 2') + ' = ' + ans, 'Из гаметы ' + gamTxt('11', lets) + ': ' + ans, 'From gamete ' + gamTxt('11', lets) + ': ' + ans);
      return withMeta(Q(head + ask, ans, uniqS([pc(r / 2), pc((100 - r) / 2), pc(25), pc(r), pc(100 - r)], ans), '', '', sol), { type: 'l2tc', r, h1, h2, N, kind, pat: 'HH', ans });
    }
    ans = pc(r);
    ask = L(lang, 'Avlodning necha foizi krossover (rekombinant) formalar?', 'Какой процент потомков рекомбинантны?', 'What percent of offspring are recombinant?');
    return withMeta(Q(head + ask, ans, uniqS([pc(r / 2), pc(100 - r), pc((100 - r) / 2), pc(2 * r)], ans), '', '', L(lang, 'Rekombinantlar ulushi = masofa: ' + r + ' M = ' + ans, 'Доля рекомбинантов = расстояние: ' + ans, 'Recombinant share = distance: ' + ans)),
      { type: 'l2tc', r, h1, h2, N, kind, ans });
  }

  function g812(lang) { // 4 sinf sonidan krossingover %
    const lets = pick(LET).slice(0, 2); const N = pick([400, 500, 800, 1000, 1200, 2000]); const r = pick([6, 8, 10, 12, 15, 18, 20, 22, 25, 30]);
    const rec = Math.round(N * r / 100), par = N - rec;
    const e1 = R(0, 4), e2 = R(0, 6);
    const recA = Math.floor(rec / 2) + e1, recB = rec - recA, parA = Math.floor(par / 2) + e2, parB = par - parA;
    const cis = Math.random() < 0.5;
    const rows = cis ? [['11', parA], ['00', parB], ['10', recA], ['01', recB]] : [['10', parA], ['01', parB], ['11', recA], ['00', recB]];
    const sh = shuffle(rows.slice());
    const ans = pc(rec * 100 / N);
    const tbl = sh.map((x) => patTxt(x[0].replace(/1/g, 'D').replace(/0/g, 'R'), lets) + ' — ' + x[1]).join('; ');
    const q = L(lang, 'Digeterozigota F₁ retsessiv gomozigota bilan tahliliy chatishtirildi (genlar bitta xromosomada). Avlodda: ' + tbl + '. Krossingover foizini aniqlang.',
      'Дигетерозиготу F₁ скрестили с рецессивной гомозиготой (гены в одной хромосоме). Потомство: ' + tbl + '. Найдите процент кроссинговера.',
      'The F₁ dihybrid was test-crossed (genes on one chromosome). Offspring: ' + tbl + '. Find the crossover percentage.');
    const sol = L(lang, 'Kam sonli sinflar — krossoverlar: ' + recA + ' + ' + recB + ' = ' + rec + '; Krossingover: ' + rec + ' / ' + N + ' × 100% = ' + ans,
      'Малочисленные классы — кроссоверы: ' + recA + ' + ' + recB + ' = ' + rec + '; ' + rec + ' / ' + N + ' × 100% = ' + ans,
      'Minor classes are recombinants: ' + recA + ' + ' + recB + ' = ' + rec + '; ' + rec + ' / ' + N + ' × 100% = ' + ans);
    return withMeta(Q(q, ans, uniqS([pc(par * 100 / N), pc(rec * 50 / N), pc(recA * 100 / N), pc(rec * 100 / par)], ans), L(lang, 'Kam sonli ikki sinf — rekombinantlar', 'Два малых класса — рекомбинанты', 'The two minor classes are recombinants'), 'r = rek / N × 100%', sol),
      { type: 'l2rf', rows, N, ans });
  }

  function g813(lang) { // masofa 50 M dan katta bo'lsa
    const lets = pick([['L', 'M'], ['A', 'B'], ['K', 'N']]); const big = Math.random() < 0.55;
    const d = big ? pick([52, 55, 60, 65, 70, 75, 80]) : pick([6, 10, 14, 18, 24, 30, 36, 44]);
    const r = Math.min(d, 50); const cis = Math.random() < 0.7;
    const h1 = cis ? [1, 1] : [1, 0], h2 = cis ? [0, 0] : [0, 1];
    const pat = pick(['HR', 'RH', 'HH', 'RR']);
    const p = prob(cross(gametes(h1, h2, [d / 100]), testerG(2)), pat) * 100; const ans = pc(p);
    const q = L(lang, lets[0] + ' va ' + lets[1] + ' genlari bitta xromosomada ' + d + ' xarita birligi masofada joylashgan. ' + genoTxt(h1, h2, lets) + ' × ' + lo(lets[0]) + lo(lets[1]) + ' // ' + lo(lets[0]) + lo(lets[1]) + ' chatishtirilsa, ' + patTxt(pat, lets) + ' genotipli avlod ulushi necha foiz?',
      'Гены ' + lets.join(' и ') + ' в одной хромосоме на расстоянии ' + d + ' единиц карты. При скрещивании ' + genoTxt(h1, h2, lets) + ' × рецессив какова доля ' + patTxt(pat, lets) + '?',
      'Genes ' + lets.join(' and ') + ' are ' + d + ' map units apart. In ' + genoTxt(h1, h2, lets) + ' × recessive, what share is ' + patTxt(pat, lets) + '?');
    const sol = big ? L(lang, 'Masofa 50 M dan katta: rekombinatsiya chastotasi 50% dan oshmaydi (genlar mustaqildek); Har bir gameta: 50% / 2 = 25% → ' + ans, 'Расстояние > 50 М: частота рекомбинации не больше 50%; каждая гамета 25% → ' + ans, 'Distance > 50 cM: recombination is capped at 50%; each gamete 25% → ' + ans)
      : L(lang, 'Masofa ' + d + ' M: krossover gameta r/2 = ' + fd(d / 2) + '%, krossoversiz (100 − r)/2 = ' + fd((100 - d) / 2) + '% → ' + ans, 'r/2 = ' + fd(d / 2) + '%, (100 − r)/2 = ' + fd((100 - d) / 2) + '% → ' + ans, 'r/2 = ' + fd(d / 2) + '%, (100 − r)/2 = ' + fd((100 - d) / 2) + '% → ' + ans);
    return withMeta(Q(q, ans, uniqS([pc(d / 2), pc((100 - d) / 2), pc(25), pc(d), pc(Math.abs(50 - d / 2))], ans), L(lang, 'r 50% dan oshmaydi', 'r не больше 50%', 'r never exceeds 50%'), '', sol), { type: 'l2big', d, h1, h2, pat, ans });
  }

  function g814(lang) { // F2: digeterozigota × digeterozigota (krossingover ikkala jinsda)
    const lets = pick(LET).slice(0, 2); const r = pick([2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 30]);
    const pR = Math.pow((100 - r) / 2, 2) / 100; // aabb %
    const g = gametes([1, 1], [0, 0], [r / 100]); const dist = cross(g, g);
    const kind = pick(['r', 'AAbb', 'Aabb', 'A_B_']);
    const head = L(lang, 'Genlari bitta xromosomada joylashgan digeterozigotalar (' + genoTxt([1, 1], [0, 0], lets) + ') o‘zaro chatishtirildi, krossingover ikkala jinsda bo‘ladi. Avlodda ' + patTxt('RR', lets) + ' ' + pc(pR) + ' ni tashkil etdi. ',
      'Дигетерозиготы ' + genoTxt([1, 1], [0, 0], lets) + ' скрестили между собой, кроссинговер у обоих полов. ' + patTxt('RR', lets) + ' составили ' + pc(pR) + '. ',
      'Dihybrids ' + genoTxt([1, 1], [0, 0], lets) + ' were intercrossed, crossing over in both sexes. ' + patTxt('RR', lets) + ' made up ' + pc(pR) + '. ');
    const base = L(lang, patTxt('RR', lets) + ' = (' + gamTxt('00', lets) + ')²: √' + fd(pR / 100, 4) + ' = ' + fd((100 - r) / 200, 3) + '; Krossingover: 100% − 2 × ' + fd((100 - r) / 2) + '% = ' + r + '%',
      '(' + gamTxt('00', lets) + ')² → ' + fd((100 - r) / 200, 3) + '; r = 100% − 2 × ' + fd((100 - r) / 2) + '% = ' + r + '%', '(' + gamTxt('00', lets) + ')² → ' + fd((100 - r) / 200, 3) + '; r = 100% − 2 × ' + fd((100 - r) / 2) + '% = ' + r + '%');
    if (kind === 'r') {
      const ans = pc(r);
      return withMeta(Q(head + L(lang, 'Krossingover foizini toping.', 'Найдите процент кроссинговера.', 'Find the crossover %.'), ans, uniqS([pc(100 - r), pc(r / 2), pc(Math.sqrt(pR) * 10), pc(2 * r)], ans), '', '', base), { type: 'l2f2', r, kind, ans });
    }
    const pat = kind === 'AAbb' ? 'OR' : kind === 'Aabb' ? 'HR' : 'DD';
    const p = prob(dist, pat) * 100; const ans = pc(p);
    return withMeta(Q(head + L(lang, patTxt(pat, lets) + ' genotipli avlod necha foiz?', 'Доля ' + patTxt(pat, lets) + ' (%)?', 'Share of ' + patTxt(pat, lets) + ' (%)?'), ans,
      uniqS([pc(r / 2), pc(r * r / 400 * 2), pc(pR), pc(56.25), pc(18.75), pc(p * 2)], ans), '', '', base + '; ' + patTxt(pat, lets) + ' = ' + ans), { type: 'l2f2', r, kind, pat, ans });
  }

  function g815(lang) { // nokrossover avlod ulushidan r
    const r = pick([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 30]); const nco = Math.pow(100 - r, 2) / 100; const ans = pc(r);
    const q = L(lang, 'Dominant genlarni faqat otasidan olgan digeterozigota erkak va urg‘ochi o‘zaro chatishtirildi (genlar bitta autosomada, krossingover ikkala jinsda). Avlodning ' + pc(nco) + ' i nokrossover (ikkala gametasi krossoversiz) organizmlar. Krossingover foizini aniqlang.',
      'Дигетерозиготные самец и самка (доминантные гены от отца) скрещены; кроссинговер у обоих полов. ' + pc(nco) + ' потомков — некроссоверные. Найдите процент кроссинговера.',
      'Dihybrid male and female (dominant genes from the father) were crossed; crossing over in both sexes. ' + pc(nco) + ' of offspring are non-crossovers. Find the crossover %.');
    const sol = L(lang, 'Nokrossover = (1 − r)²: √' + fd(nco / 100, 4) + ' = ' + fd(1 - r / 100, 2) + '; r = 1 − ' + fd(1 - r / 100, 2) + ' = ' + ans, '(1 − r)² → 1 − r = ' + fd(1 - r / 100, 2) + '; r = ' + ans, '(1 − r)² → 1 − r = ' + fd(1 - r / 100, 2) + '; r = ' + ans);
    return withMeta(Q(q, ans, uniqS([pc(100 - nco), pc(100 - r), pc(r / 2), pc(2 * r)], ans), '', '', sol), { type: 'l2nco', r, ans });
  }

  function g816(lang) { // cis × trans, nokrossover soni berilgan
    const lets = pick(LET).slice(0, 2);
    let r, N, ncoN, pat, p, cnt;
    for (let t = 0; t < 200; t++) {
      r = pick([2, 4, 6, 8, 10, 12, 20]); N = pick([10000, 15000, 20000, 40000, 50000]);
      ncoN = N * Math.pow(1 - r / 100, 2); pat = pick(['DD', 'DR', 'RD', 'RR']);
      p = prob(cross(gametes([1, 1], [0, 0], [r / 100]), gametes([1, 0], [0, 1], [r / 100])), pat); cnt = N * p;
      if (isInt(ncoN) && isInt(cnt)) break;
    }
    const ans = Math.round(cnt);
    const q = L(lang, genoTxt([1, 1], [0, 0], lets) + ' va ' + genoTxt([1, 0], [0, 1], lets) + ' digeterozigotalar chatishtirildi (to‘liqsiz birikish, krossingover ikkala o‘simlikda bir xil). F₁ da ' + N + ' ta o‘simlik, ulardan ' + Math.round(ncoN) + ' tasi nokrossover. ' + patTxt(pat, lets) + ' fenotipli o‘simliklar nechta?',
      'Скрестили ' + genoTxt([1, 1], [0, 0], lets) + ' и ' + genoTxt([1, 0], [0, 1], lets) + ' (кроссинговер одинаков у обоих). Из ' + N + ' растений F₁ ' + Math.round(ncoN) + ' некроссоверные. Сколько растений с фенотипом ' + patTxt(pat, lets) + '?',
      genoTxt([1, 1], [0, 0], lets) + ' × ' + genoTxt([1, 0], [0, 1], lets) + ' (same crossing over in both). Of ' + N + ' F₁ plants ' + Math.round(ncoN) + ' are non-crossovers. How many have phenotype ' + patTxt(pat, lets) + '?');
    const sol = L(lang, 'Nokrossover = (1 − r)² × N: (1 − r)² = ' + Math.round(ncoN) + ' / ' + N + ' = ' + fd(Math.pow(1 - r / 100, 2), 4) + '; r = ' + r + '%; 1-o‘simlik gametalari: ' + gamTxt('11', lets) + ', ' + gamTxt('00', lets) + ' — ' + fd((100 - r) / 2) + '%, ' + gamTxt('10', lets) + ', ' + gamTxt('01', lets) + ' — ' + fd(r / 2) + '%; 2-o‘simlikda aksincha; Pennet katagidan ' + patTxt(pat, lets) + ' = ' + fd(p * 100, 4) + '% → ' + N + ' × ' + fd(p, 6) + ' = ' + ans,
      '(1 − r)² = ' + fd(Math.pow(1 - r / 100, 2), 4) + ' → r = ' + r + '%; ' + patTxt(pat, lets) + ' = ' + fd(p * 100, 4) + '% → ' + ans, '(1 − r)² = ' + fd(Math.pow(1 - r / 100, 2), 4) + ' → r = ' + r + '%; ' + patTxt(pat, lets) + ' = ' + fd(p * 100, 4) + '% → ' + ans);
    return withMeta(Q(q, S(ans), uniqS([Math.round(N * 9 / 16), Math.round(N * 3 / 16), Math.round(N / 4), Math.round(N * r / 200), Math.round(ans * 1.1)], ans), L(lang, 'Avval r ni toping', 'Сначала найдите r', 'Find r first'), '', sol),
      { type: 'l2ct', r, N, pat, ans: S(ans) });
  }

  function g817(lang) { // krossingover faqat urg'ochida
    const lets = pick(LET).slice(0, 2); const r = pick([8, 10, 12, 16, 17, 18, 20, 24, 30]);
    const fCis = Math.random() < 0.5, mCis = Math.random() < 0.5;
    const fh = fCis ? [[1, 1], [0, 0]] : [[1, 0], [0, 1]], mh = mCis ? [[1, 1], [0, 0]] : [[1, 0], [0, 1]];
    const pat = pick(['DD', 'DR', 'RD', 'RR']);
    const p = prob(cross(gametes(fh[0], fh[1], [r / 100]), gametes(mh[0], mh[1], [0])), pat) * 100; const ans = pc(p);
    const q = L(lang, 'Drozofilada krossingover faqat urg‘ochilarda bo‘ladi (' + r + '%). Urg‘ochi ' + genoTxt(fh[0], fh[1], lets) + ' erkak ' + genoTxt(mh[0], mh[1], lets) + ' bilan chatishtirildi. ' + patTxt(pat, lets) + ' fenotipli avlod necha foiz?',
      'У дрозофилы кроссинговер только у самок (' + r + '%). Самка ' + genoTxt(fh[0], fh[1], lets) + ' × самец ' + genoTxt(mh[0], mh[1], lets) + '. Доля фенотипа ' + patTxt(pat, lets) + '?',
      'In Drosophila crossing over occurs only in females (' + r + '%). Female ' + genoTxt(fh[0], fh[1], lets) + ' × male ' + genoTxt(mh[0], mh[1], lets) + '. Share of phenotype ' + patTxt(pat, lets) + '?');
    const sol = L(lang, 'Urg‘ochi gametalari: krossoversiz ' + fd((100 - r) / 2) + '%, krossover ' + fd(r / 2) + '% dan; Erkak faqat 2 xil gameta beradi: 50% dan; Pennet katagidan ' + patTxt(pat, lets) + ' = ' + ans,
      'Гаметы самки: ' + fd((100 - r) / 2) + '% и ' + fd(r / 2) + '%; самец — 2 гаметы по 50%; ' + patTxt(pat, lets) + ' = ' + ans, 'Female gametes: ' + fd((100 - r) / 2) + '% and ' + fd(r / 2) + '%; male — two gametes 50% each; ' + patTxt(pat, lets) + ' = ' + ans);
    return withMeta(Q(q, ans, uniqS([pc(50 - r / 2), pc(25), pc(r / 4), pc(r / 2), pc(75), pc(p + r / 2)], ans), '', '', sol), { type: 'l2fem', r, fh, mh, pat, ans });
  }

  // =====================================================================
  // 8.2  GENETIK XARITA
  // =====================================================================
  function g821(lang) { // juft masofalardan xarita
    const pool = ['P', 'R', 'S', 'D', 'K', 'M', 'T']; let res = null;
    for (let t = 0; t < 400 && !res; t++) {
      const n = pick([4, 4, 5]); const names = shuffle(pool.slice()).slice(0, n);
      const pos = {}; names.forEach((x) => { pos[x] = R(0, 30); });
      if (new Set(Object.values(pos)).size !== n) continue;
      const pairs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([names[i], names[j], Math.abs(pos[names[i]] - pos[names[j]])]);
      const given = shuffle(pairs.slice()).slice(0, n + 1); const rest = pairs.filter((p) => given.indexOf(p) < 0);
      if (!rest.length) continue;
      const askP = pick(rest);
      // bog'langanlik: BFS tartibi (har bir keyingi gen oldingilardan biriga bog'langan)
      const ord = [names[0]];
      while (ord.length < n) {
        const nx = names.find((x) => ord.indexOf(x) < 0 && given.some((g) => (g[0] === x && ord.indexOf(g[1]) >= 0) || (g[1] === x && ord.indexOf(g[0]) >= 0)));
        if (!nx) break; ord.push(nx);
      }
      if (ord.length < n) continue;
      // yagonalikni tekshirish: barcha mumkin bo'lgan joylashuvlar (har bir gen uchun ±)
      const sols = []; const rec = (i, cur) => {
        if (i === n) { if (given.every((g) => Math.abs(cur[g[0]] - cur[g[1]]) === g[2])) sols.push(Math.abs(cur[askP[0]] - cur[askP[1]])); return; }
        const x = ord[i]; const link = given.find((g) => (g[0] === x && g[1] in cur) || (g[1] === x && g[0] in cur));
        const other = link[0] === x ? link[1] : link[0];
        [cur[other] + link[2], cur[other] - link[2]].forEach((v) => {
          cur[x] = v; const ok = given.every((g) => !(g[0] in cur && g[1] in cur) || Math.abs(cur[g[0]] - cur[g[1]]) === g[2]);
          if (ok) rec(i + 1, cur); delete cur[x];
        });
      };
      const cur0 = {}; cur0[ord[0]] = 0; rec(1, cur0);
      if (!sols.length || new Set(sols).size !== 1 || sols[0] === 0) continue;
      res = { names, given, askP, ans: sols[0] };
    }
    const g = res.given.map((x) => x[0] + '–' + x[1] + ': ' + x[2] + ' M').join('; ');
    const ans = res.ans + ' M';
    const q = L(lang, 'Tahliliy chatishtirishlarda genlar orasidagi masofalar aniqlandi: ' + g + '. Genlar xromosomada chiziqli joylashganini hisobga olib, ' + res.askP[0] + ' dan ' + res.askP[1] + ' gacha masofani (M) toping.',
      'Получены расстояния между генами: ' + g + '. Учитывая линейное расположение генов, найдите расстояние ' + res.askP[0] + '–' + res.askP[1] + ' (М).',
      'Map distances were found: ' + g + '. Using the linear order of genes, find the distance ' + res.askP[0] + '–' + res.askP[1] + ' (cM).');
    const sol = L(lang, 'Genlarni bitta to‘g‘ri chiziqqa joylashtiring va barcha shartlarni tekshiring; ' + res.askP[0] + '–' + res.askP[1] + ' = ' + ans, 'Расположите гены на прямой и проверьте все условия; ' + res.askP[0] + '–' + res.askP[1] + ' = ' + ans, 'Place genes on a line and check all conditions; ' + res.askP[0] + '–' + res.askP[1] + ' = ' + ans);
    const w = res.given.map((x) => x[2]).concat([res.ans + 2, res.ans - 2, res.ans * 2]);
    return withMeta(Q(q, ans, uniqS(w.filter((x) => x > 0).map((x) => x + ' M'), ans), L(lang, 'Chiziq chizib, nuqtalarni joylang', 'Нарисуйте прямую', 'Draw a line'), '', sol), { type: 'map', given: res.given, askP: res.askP, ans });
  }

  function threeSetup(opts) { // 3 lokusli umumiy sozlama
    let lets, r1, r2, dco, c;
    for (let t = 0; t < 500; t++) {
      lets = pick(LET); r1 = pick(opts.r1 || [8, 10, 12, 14, 15, 16, 18, 20, 22, 24, 25, 26, 28, 30]); r2 = pick(opts.r2 || [6, 8, 10, 12, 14, 15, 16, 18, 20, 22]);
      dco = pick(opts.dco || [0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 2, 2.4, 3, 4]);
      c = dco / (r1 * r2 / 100);
      if (c > 0 && c <= 1.0001 && dco < Math.min(r1, r2)) break;
    }
    return { lets, r1, r2, dco, c };
  }

  function g822(lang) { // gametalar foizi jadvalidan masofa
    const s = threeSetup({}); const perm = shuffle([0, 1, 2]); const order = perm.map((i) => s.lets[i]);
    const cis = Math.random() < 0.5; const h1 = cis ? [1, 1, 1] : [1, 0, 1], h2 = h1.map((x) => 1 - x);
    const gm = gametes(h1, h2, [s.r1 / 100, s.r2 / 100], s.c);
    // jadval harflar (alifbo) tartibida
    const rows = []; for (const [k, p] of gm) { const byLet = s.lets.map((L0) => k[order.indexOf(L0)]).join(''); rows.push([byLet, p * 100]); }
    const tb = shuffle(rows).map((x) => gamTxt(x[0], s.lets) + ' — ' + fd(x[1], 2) + '%').join('; ');
    const kind = pick(['first', 'second', 'outer']);
    const pair = kind === 'first' ? [order[0], order[1]] : kind === 'second' ? [order[1], order[2]] : [order[0], order[2]];
    const val = kind === 'first' ? s.r1 : kind === 'second' ? s.r2 : s.r1 + s.r2; const ans = fd(val) + ' M';
    const q = L(lang, 'Trigeterozigota organizm quyidagi gametalarni hosil qildi: ' + tb + '. ' + pair[0] + ' va ' + pair[1] + ' genlari orasidagi xaritadagi masofani (M) aniqlang (qo‘sh krossingover ham hisobga olinadi).',
      'Тригетерозигота образовала гаметы: ' + tb + '. Найдите расстояние ' + pair[0] + '–' + pair[1] + ' (М), учитывая двойной кроссинговер.',
      'A triheterozygote produced gametes: ' + tb + '. Find the map distance ' + pair[0] + '–' + pair[1] + ' (cM), counting double crossovers.');
    const sol = L(lang, 'Eng ko‘p ikki sinf — krossoversiz, eng kam ikki sinf — qo‘sh krossover: ' + fd(s.dco) + '%; Qo‘sh krossoverda o‘rnini almashtirgan gen o‘rtada: tartib ' + ordTxt(order) + '; ' + pair[0] + '–' + pair[1] + ' = yakka krossover + qo‘sh krossover: ' + ans,
      'Наибольшие классы — некроссоверы, наименьшие — двойные: ' + fd(s.dco) + '%; порядок ' + ordTxt(order) + '; ' + pair[0] + '–' + pair[1] + ' = ' + ans, 'Largest classes are parental, smallest are doubles: ' + fd(s.dco) + '%; order ' + ordTxt(order) + '; ' + pair[0] + '–' + pair[1] + ' = ' + ans);
    return withMeta(Q(q, ans, uniqS([fd(s.r1 - s.dco) + ' M', fd(s.r2 - s.dco) + ' M', fd(s.r1 + s.r2 - 2 * s.dco) + ' M', fd(s.r1) + ' M', fd(s.r2) + ' M', fd(s.r1 + s.r2) + ' M', fd(s.dco) + ' M'], ans), '', '', sol),
      { type: 'tbl_gam', r1: s.r1, r2: s.r2, dco: s.dco, kind, ans });
  }

  function g823(lang) { // yakka % va qo'sh % → masofa
    const s1 = pick([2.5, 3.9, 4, 5, 6, 8, 10, 12, 15, 17.5]), s2 = pick([3, 5, 7.5, 8, 10, 12.1, 12.5, 14, 16]), d = pick([0.2, 0.5, 0.8, 1, 1.2, 1.5, 2, 2.5]);
    const lets = pick(LET); const kind = pick(['AC', 'AB', 'BC']);
    const val = kind === 'AC' ? s1 + s2 + 2 * d : kind === 'AB' ? s1 + d : s2 + d; const ans = fd(val) + ' M';
    const pr = kind === 'AC' ? [lets[0], lets[2]] : kind === 'AB' ? [lets[0], lets[1]] : [lets[1], lets[2]];
    const q = L(lang, ordTxt(lets) + ' tartibida joylashgan genlarda ' + lets[0] + '–' + lets[1] + ' oralig‘ida yakka krossingover ' + fd(s1) + '%, ' + lets[1] + '–' + lets[2] + ' oralig‘ida ' + fd(s2) + '%, qo‘sh krossingover ' + fd(d) + '%. ' + pr[0] + ' va ' + pr[1] + ' genlari orasidagi masofani (M) toping.',
      'Гены в порядке ' + ordTxt(lets) + ': одиночный кроссинговер ' + lets[0] + '–' + lets[1] + ' ' + fd(s1) + '%, ' + lets[1] + '–' + lets[2] + ' ' + fd(s2) + '%, двойной ' + fd(d) + '%. Найдите расстояние ' + pr.join('–') + ' (М).',
      'Genes in order ' + ordTxt(lets) + ': single crossover ' + lets[0] + '–' + lets[1] + ' ' + fd(s1) + '%, ' + lets[1] + '–' + lets[2] + ' ' + fd(s2) + '%, double ' + fd(d) + '%. Find distance ' + pr.join('–') + ' (cM).');
    const sol = kind === 'AC' ? L(lang, 'Chetki genlar masofasi = ikkala yakka + 2 × qo‘sh: ' + fd(s1) + ' + ' + fd(s2) + ' + 2 × ' + fd(d) + ' = ' + ans, 'Крайние: ' + fd(s1) + ' + ' + fd(s2) + ' + 2 × ' + fd(d) + ' = ' + ans, 'Outer: ' + fd(s1) + ' + ' + fd(s2) + ' + 2 × ' + fd(d) + ' = ' + ans)
      : L(lang, 'Qo‘shni genlar masofasi = yakka + qo‘sh: ' + fd(kind === 'AB' ? s1 : s2) + ' + ' + fd(d) + ' = ' + ans, 'Соседние: ' + fd(kind === 'AB' ? s1 : s2) + ' + ' + fd(d) + ' = ' + ans, 'Adjacent: ' + fd(kind === 'AB' ? s1 : s2) + ' + ' + fd(d) + ' = ' + ans);
    return withMeta(Q(q, ans, uniqS([s1 + s2, s1 + s2 + d, s1, s2, s1 + d, s2 + d, s1 + s2 + 2 * d].map((x) => fd(x) + ' M'), ans), '', '', sol), { type: 'sco', s1, s2, d, kind, ans });
  }

  function g824(lang) { // nazariy qo'sh, koinsidensiya, interferensiya
    const s = threeSetup({}); const kind = pick(['theo', 'c', 'I']);
    const given = pick(['MM', 'outer', 'pct']);
    let cond;
    if (given === 'MM') cond = L(lang, s.lets[0] + '–' + s.lets[1] + ' masofa ' + s.r1 + ' M, ' + s.lets[1] + '–' + s.lets[2] + ' masofa ' + s.r2 + ' M', s.lets[0] + '–' + s.lets[1] + ' = ' + s.r1 + ' М, ' + s.lets[1] + '–' + s.lets[2] + ' = ' + s.r2 + ' М', s.lets[0] + '–' + s.lets[1] + ' = ' + s.r1 + ' cM, ' + s.lets[1] + '–' + s.lets[2] + ' = ' + s.r2 + ' cM');
    else if (given === 'outer') cond = L(lang, s.lets[0] + '–' + s.lets[1] + ' masofa ' + s.r1 + ' M, ' + s.lets[0] + '–' + s.lets[2] + ' masofa ' + (s.r1 + s.r2) + ' M', s.lets[0] + '–' + s.lets[1] + ' = ' + s.r1 + ' М, ' + s.lets[0] + '–' + s.lets[2] + ' = ' + (s.r1 + s.r2) + ' М', s.lets[0] + '–' + s.lets[1] + ' = ' + s.r1 + ' cM, ' + s.lets[0] + '–' + s.lets[2] + ' = ' + (s.r1 + s.r2) + ' cM');
    else cond = L(lang, s.lets[0] + '–' + s.lets[1] + ' masofa ' + s.r1 + ' M, ' + s.lets[1] + '–' + s.lets[2] + ' oralig‘ida yakka krossingover ' + fd(s.r2 - s.dco) + '%', s.lets[0] + '–' + s.lets[1] + ' = ' + s.r1 + ' М, одиночный ' + s.lets[1] + '–' + s.lets[2] + ' = ' + fd(s.r2 - s.dco) + '%', s.lets[0] + '–' + s.lets[1] + ' = ' + s.r1 + ' cM, single ' + s.lets[1] + '–' + s.lets[2] + ' = ' + fd(s.r2 - s.dco) + '%');
    const theo = s.r1 * s.r2 / 100;
    const head = L(lang, 'Genlar ' + ordTxt(s.lets) + ' tartibida: ' + cond + ', amaliy qo‘sh krossingover ' + fd(s.dco) + '%. ', 'Порядок генов ' + ordTxt(s.lets) + ': ' + cond + ', фактический двойной кроссинговер ' + fd(s.dco) + '%. ', 'Gene order ' + ordTxt(s.lets) + ': ' + cond + ', observed double crossover ' + fd(s.dco) + '%. ');
    const pre = given === 'outer' ? L(lang, s.lets[1] + '–' + s.lets[2] + ' = ' + (s.r1 + s.r2) + ' − ' + s.r1 + ' = ' + s.r2 + ' M; ', s.r2 + ' М; ', s.r2 + ' cM; ') : given === 'pct' ? L(lang, s.lets[1] + '–' + s.lets[2] + ' masofa = ' + fd(s.r2 - s.dco) + ' + ' + fd(s.dco) + ' = ' + s.r2 + ' M; ', s.r2 + ' М; ', s.r2 + ' cM; ') : '';
    let ans, ask, w, sol;
    if (kind === 'theo') { ans = pc(theo); ask = L(lang, 'Nazariy qo‘sh krossingover foizini toping.', 'Найдите теоретический двойной кроссинговер (%).', 'Find the theoretical double crossover (%).'); w = [pc(s.dco), pc(s.r1 + s.r2), pc(theo * 2), pc(s.r1 * s.r2)]; sol = pre + L(lang, 'Nazariy qo‘sh = ' + s.r1 + '% × ' + s.r2 + '% = ' + fd(s.r1 / 100) + ' × ' + fd(s.r2 / 100) + ' = ' + ans, 'Теор. = ' + fd(s.r1 / 100) + ' × ' + fd(s.r2 / 100) + ' = ' + ans, 'Theor. = ' + fd(s.r1 / 100) + ' × ' + fd(s.r2 / 100) + ' = ' + ans); }
    else if (kind === 'c') { ans = fd(s.c, 3); ask = L(lang, 'Koinsidensiya koeffitsiyentini toping.', 'Найдите коэффициент коинциденции.', 'Find the coefficient of coincidence.'); w = [fd(1 - s.c, 3), fd(theo / s.dco, 3), fd(s.dco / 100, 3), fd(s.c / 2, 3)]; sol = pre + L(lang, 'Nazariy qo‘sh = ' + fd(theo) + '%; Koinsidensiya = amaliy / nazariy: ' + fd(s.dco) + ' / ' + fd(theo) + ' = ' + ans, 'Теор. = ' + fd(theo) + '%; C = ' + fd(s.dco) + ' / ' + fd(theo) + ' = ' + ans, 'Theor. = ' + fd(theo) + '%; C = ' + fd(s.dco) + ' / ' + fd(theo) + ' = ' + ans); }
    else { ans = fd(1 - s.c, 3); ask = L(lang, 'Interferensiya koeffitsiyentini toping.', 'Найдите коэффициент интерференции.', 'Find the interference coefficient.'); w = [fd(s.c, 3), fd(theo / s.dco, 3), fd(1 - s.dco / 100, 3)]; sol = pre + L(lang, 'Nazariy qo‘sh = ' + fd(theo) + '%; Koinsidensiya: ' + fd(s.dco) + ' / ' + fd(theo) + ' = ' + fd(s.c, 3) + '; Interferensiya: 1 − ' + fd(s.c, 3) + ' = ' + ans, 'C = ' + fd(s.c, 3) + '; I = 1 − C = ' + ans, 'C = ' + fd(s.c, 3) + '; I = 1 − C = ' + ans); }
    return withMeta(Q(head + ask, ans, uniqS(w, ans), L(lang, 'Nazariy qo‘sh = r₁ × r₂', 'Теор. двойной = r₁ × r₂', 'Theoretical double = r₁ × r₂'), 'C = amaliy / nazariy; I = 1 − C', sol), { type: 'coinc', r1: s.r1, r2: s.r2, dco: s.dco, kind, ans });
  }

  // =====================================================================
  // 8.3  UCH NUQTALI TAHLILIY CHATISHTIRISH (JADVAL)
  // =====================================================================
  function tableSetup() {
    for (let t = 0; t < 800; t++) {
      const s = threeSetup({}); const N = pick([1000, 2000, 2500, 4000, 5000, 5400, 8000, 10000]);
      const perm = shuffle([0, 1, 2]); const order = perm.map((i) => s.lets[i]);
      const h1 = pick([[1, 1, 1], [1, 0, 1], [1, 1, 0], [0, 1, 1]]), h2 = h1.map((x) => 1 - x);
      const gm = gametes(h1, h2, [s.r1 / 100, s.r2 / 100], s.c);
      let ok = true; const pairs = [];
      const seen = new Set();
      for (const [k] of gm) {
        if (seen.has(k)) continue; const rk = [...k].map((x) => 1 - +x).join(''); seen.add(k); seen.add(rk);
        const tot = (gm.get(k) + (gm.get(rk) || 0)) * N; if (!isInt(tot) || Math.round(tot) % 2) { ok = false; break; }
        pairs.push([k, rk, Math.round(tot)]);
      }
      if (!ok || pairs.length !== 4) continue;
      if (!(pairs[3][2] < pairs[1][2] && pairs[3][2] < pairs[2][2] && pairs[0][2] > pairs[1][2] && pairs[0][2] > pairs[2][2] && pairs[1][2] !== pairs[2][2])) continue;
      const rows = [];
      pairs.forEach(([k, rk, tot]) => { const e = tot > 40 ? R(0, Math.min(8, Math.floor(tot / 10))) : 0; rows.push([k, tot / 2 + e]); rows.push([rk, tot / 2 - e]); });
      const byLet = (k) => s.lets.map((L0) => k[order.indexOf(L0)]).join('');
      return Object.assign(s, { N, order, h1, h2, pairs, rows: shuffle(rows.map((x) => [byLet(x[0]), x[1]])) });
    }
    return null;
  }
  const tableTxt = (s) => s.rows.map((x) => gamTxt(x[0], s.lets) + ' — ' + x[1]).join('; ');
  function tableHead(lang, s) {
    return L(lang, s.lets.join(', ') + ' genlari bitta autosomada to‘liqsiz birikkan. Trigeterozigota retsessiv trigomozigota bilan tahliliy chatishtirildi; avlod fenotiplari (jami ' + s.N + '): ' + tableTxt(s) + '. ',
      'Гены ' + s.lets.join(', ') + ' сцеплены неполностью. Анализирующее скрещивание тригетерозиготы; фенотипы потомков (всего ' + s.N + '): ' + tableTxt(s) + '. ',
      'Genes ' + s.lets.join(', ') + ' are incompletely linked. Test-cross of a triheterozygote; offspring phenotypes (total ' + s.N + '): ' + tableTxt(s) + '. ');
  }
  function tableSolveTxt(lang, s) {
    return L(lang, 'Eng ko‘p ikki sinf — krossoversiz (' + s.pairs[0][2] + '), eng kam ikki sinf — qo‘sh krossover (' + s.pairs[3][2] + '); Qo‘sh krossoverda faqat o‘rtadagi gen o‘rnini almashtiradi: tartib ' + ordTxt(s.order),
      'Наибольшие классы — некроссоверы (' + s.pairs[0][2] + '), наименьшие — двойные (' + s.pairs[3][2] + '); средний ген меняется в двойных: порядок ' + ordTxt(s.order),
      'Largest classes are parental (' + s.pairs[0][2] + '), smallest are doubles (' + s.pairs[3][2] + '); the middle gene switches in doubles: order ' + ordTxt(s.order));
  }
  function g831(lang) {
    const s = tableSetup(); const d = s.pairs[3][2]; const ans = pc(d * 100 / s.N);
    return withMeta(Q(tableHead(lang, s) + L(lang, 'Qo‘sh krossingover foizini aniqlang.', 'Найдите процент двойного кроссинговера.', 'Find the double crossover %.'), ans,
      uniqS([pc(s.pairs[1][2] * 100 / s.N), pc(s.pairs[2][2] * 100 / s.N), pc(d * 50 / s.N), pc((s.pairs[1][2] + d) * 100 / s.N)], ans), L(lang, 'Eng kam sonli ikki sinf', 'Два наименьших класса', 'The two smallest classes'), '', tableSolveTxt(lang, s) + '; ' + d + ' / ' + s.N + ' × 100% = ' + ans),
      { type: 'tbl', kind: 'dco', s: { r1: s.r1, r2: s.r2, dco: s.dco, N: s.N }, rows: s.rows, lets: s.lets, ans });
  }
  function g832(lang) {
    const s = tableSetup(); const mid = s.order[1];
    const opts = s.lets.map((m) => { const ends = s.lets.filter((x) => x !== m); return ends[0] + '–' + m + '–' + ends[1]; });
    const ans = opts[s.lets.indexOf(mid)];
    return withMeta(Q(tableHead(lang, s) + L(lang, 'Genlarning xromosomadagi joylashish tartibini aniqlang.', 'Определите порядок генов в хромосоме.', 'Determine the gene order.'), ans,
      opts.filter((x) => x !== ans).concat([L(lang, 'Genlar mustaqil irsiylanadi', 'Гены наследуются независимо', 'Genes assort independently')]), L(lang, 'Qo‘sh krossoverni krossoversiz sinf bilan solishtiring', 'Сравните двойные с некроссоверами', 'Compare doubles with parentals'), '', tableSolveTxt(lang, s) + ' → ' + ans),
      { type: 'tbl', kind: 'order', s: { r1: s.r1, r2: s.r2, dco: s.dco, N: s.N }, rows: s.rows, order: s.order, lets: s.lets, ans });
  }
  function g833(lang) {
    const s = tableSetup(); const kind = pick(['first', 'second', 'outer']);
    const pair = kind === 'first' ? [s.order[0], s.order[1]] : kind === 'second' ? [s.order[1], s.order[2]] : [s.order[0], s.order[2]];
    const v = kind === 'first' ? s.r1 : kind === 'second' ? s.r2 : s.r1 + s.r2; const ans = fd(v) + ' M';
    const sco1 = s.pairs[1][2], sco2 = s.pairs[2][2], d = s.pairs[3][2];
    return withMeta(Q(tableHead(lang, s) + L(lang, pair[0] + ' va ' + pair[1] + ' genlari orasidagi masofani (M) aniqlang.', 'Найдите расстояние ' + pair.join('–') + ' (М).', 'Find distance ' + pair.join('–') + ' (cM).'), ans,
      uniqS([s.r1, s.r2, s.r1 + s.r2, s.r1 - s.dco, s.r2 - s.dco, s.r1 + s.r2 - 2 * s.dco, s.dco].map((x) => fd(x) + ' M'), ans), L(lang, 'Masofa = (yakka + qo‘sh) / N × 100', 'Расстояние = (одиночные + двойные) / N × 100', 'Distance = (singles + doubles) / N × 100'), '',
      tableSolveTxt(lang, s) + L(lang, '; Shu oraliqdagi yakka krossoverlar va qo‘sh krossoverlar yig‘indisi / ' + s.N + ' × 100 = ' + ans, '; (одиночные + двойные) / ' + s.N + ' × 100 = ' + ans, '; (singles + doubles) / ' + s.N + ' × 100 = ' + ans)),
      { type: 'tbl', kind, s: { r1: s.r1, r2: s.r2, dco: s.dco, N: s.N }, rows: s.rows, order: s.order, lets: s.lets, sco: [sco1, sco2, d], ans });
  }
  function g834(lang) {
    const s = tableSetup(); const kind = pick(['c', 'I', 'theo']); const theo = s.r1 * s.r2 / 100;
    let ans, ask;
    if (kind === 'c') { ans = fd(s.c, 3); ask = L(lang, 'Koinsidensiya koeffitsiyentini toping.', 'Найдите коэффициент коинциденции.', 'Find the coefficient of coincidence.'); }
    else if (kind === 'I') { ans = fd(1 - s.c, 3); ask = L(lang, 'Interferensiya koeffitsiyentini toping.', 'Найдите интерференцию.', 'Find the interference.'); }
    else { ans = pc(theo); ask = L(lang, 'Nazariy qo‘sh krossingover foizini toping.', 'Найдите теоретический двойной кроссинговер.', 'Find the theoretical double crossover.'); }
    return withMeta(Q(tableHead(lang, s) + ask, ans, uniqS([fd(s.c, 3), fd(1 - s.c, 3), pc(theo), pc(s.dco), fd(theo / s.dco, 3)], ans), '', '',
      tableSolveTxt(lang, s) + L(lang, '; Masofalar: ' + s.r1 + ' M va ' + s.r2 + ' M; Nazariy qo‘sh: ' + fd(s.r1 / 100) + ' × ' + fd(s.r2 / 100) + ' = ' + fd(theo) + '%; Koinsidensiya: ' + fd(s.dco) + ' / ' + fd(theo) + ' = ' + fd(s.c, 3) + '; Interferensiya: 1 − C = ' + fd(1 - s.c, 3),
        '; r₁ = ' + s.r1 + ', r₂ = ' + s.r2 + '; теор. = ' + fd(theo) + '%; C = ' + fd(s.c, 3) + '; I = ' + fd(1 - s.c, 3), '; r₁ = ' + s.r1 + ', r₂ = ' + s.r2 + '; theor. = ' + fd(theo) + '%; C = ' + fd(s.c, 3) + '; I = ' + fd(1 - s.c, 3))),
      { type: 'tbl', kind, s: { r1: s.r1, r2: s.r2, dco: s.dco, N: s.N }, rows: s.rows, lets: s.lets, ans });
  }
  function g835(lang) {
    const s = tableSetup();
    const fmt = (h) => h.map((v, i) => (v ? up(s.order[i]) : lo(s.order[i]))).join('');
    const ans = fmt(s.h1) + ' // ' + fmt(s.h2);
    const alt = [[1, 1, 1], [1, 0, 1], [1, 1, 0], [0, 1, 1]].filter((h) => h.join('') !== s.h1.join('') && h.join('') !== s.h2.join('')).map((h) => fmt(h) + ' // ' + fmt(h.map((x) => 1 - x)));
    return withMeta(Q(tableHead(lang, s) + L(lang, 'Tahliliy chatishtirilgan trigeterozigotaning genotipini (genlar tartibi bilan) aniqlang.', 'Определите генотип тригетерозиготы (с порядком генов).', 'Determine the triheterozygote genotype (with gene order).'), ans,
      uniqS(alt, ans), L(lang, 'Krossoversiz sinflar ota-ona xromosomalarini ko‘rsatadi', 'Некроссоверы показывают хромосомы родителя', 'Parental classes show the parent chromosomes'), '', tableSolveTxt(lang, s) + L(lang, '; Krossoversiz sinflar → ', '; некроссоверы → ', '; parental classes → ') + ans),
      { type: 'tbl', kind: 'geno', s: { r1: s.r1, r2: s.r2, dco: s.dco, N: s.N }, rows: s.rows, order: s.order, lets: s.lets, h1: s.h1, ans });
  }

  // =====================================================================
  // 8.4  TRIGETEROZIGOTA: MASOFA VA SON (TAHLILIY)
  // =====================================================================
  function setup3tc(phaseFree) {
    for (let t = 0; t < 600; t++) {
      const s = threeSetup({}); const N = pick([1000, 2000, 3000, 5000, 8000, 10000, 20000, 100000]);
      const h1 = phaseFree ? pick([[1, 1, 1], [1, 0, 1], [1, 1, 0], [1, 0, 0]]) : [1, 1, 1]; const h2 = h1.map((x) => 1 - x);
      const dist = cross(gametes(h1, h2, [s.r1 / 100, s.r2 / 100], s.c), testerG(3));
      let ok = true; for (const [, p] of dist) if (!isInt(p * N)) { ok = false; break; }
      if (ok) return Object.assign(s, { N, h1, h2, dist });
    }
    return null;
  }
  const phaseWords = (lang, h1, lets) => {
    if (h1.every((x) => x === 1)) return L(lang, 'dominant genlari bitta xromosomada', 'доминантные гены в одной хромосоме', 'dominant genes on one chromosome');
    const dom = lets.filter((_, i) => h1[i] === 1);
    return L(lang, dom.join(' va ') + ' dominant genlari bitta xromosomada', 'доминантные ' + dom.join(' и ') + ' в одной хромосоме', 'dominant ' + dom.join(' and ') + ' on one chromosome');
  };
  function distCond(lang, s, mode) {
    const l = s.lets;
    if (mode === 'outer') return L(lang, l[0] + '–' + l[1] + ' masofa ' + s.r1 + ' M, ' + l[0] + '–' + l[2] + ' masofa ' + (s.r1 + s.r2) + ' M', l[0] + '–' + l[1] + ' = ' + s.r1 + ' М, ' + l[0] + '–' + l[2] + ' = ' + (s.r1 + s.r2) + ' М', l[0] + '–' + l[1] + ' = ' + s.r1 + ' cM, ' + l[0] + '–' + l[2] + ' = ' + (s.r1 + s.r2) + ' cM');
    if (mode === 'pct') return L(lang, l[0] + '–' + l[1] + ' masofa ' + s.r1 + ' M, ' + l[1] + '–' + l[2] + ' oralig‘ida yakka krossingover ' + fd(s.r2 - s.dco) + '%', l[0] + '–' + l[1] + ' = ' + s.r1 + ' М, одиночный ' + l[1] + '–' + l[2] + ' = ' + fd(s.r2 - s.dco) + '%', l[0] + '–' + l[1] + ' = ' + s.r1 + ' cM, single ' + l[1] + '–' + l[2] + ' = ' + fd(s.r2 - s.dco) + '%');
    return L(lang, l[0] + '–' + l[1] + ' masofa ' + s.r1 + ' M, ' + l[1] + '–' + l[2] + ' masofa ' + s.r2 + ' M', l[0] + '–' + l[1] + ' = ' + s.r1 + ' М, ' + l[1] + '–' + l[2] + ' = ' + s.r2 + ' М', l[0] + '–' + l[1] + ' = ' + s.r1 + ' cM, ' + l[1] + '–' + l[2] + ' = ' + s.r2 + ' cM');
  }
  function gamSol(lang, s) {
    const nco = 100 - s.r1 - s.r2 + s.dco;
    return L(lang, 'Qo‘sh krossover: ' + fd(s.dco) + '% (har bir gameta ' + fd(s.dco / 2, 3) + '%); Yakka I: ' + s.r1 + ' − ' + fd(s.dco) + ' = ' + fd(s.r1 - s.dco) + '%; Yakka II: ' + s.r2 + ' − ' + fd(s.dco) + ' = ' + fd(s.r2 - s.dco) + '%; Krossoversiz: 100 − ' + s.r1 + ' − ' + s.r2 + ' + ' + fd(s.dco) + ' = ' + fd(nco) + '%',
      'Двойные: ' + fd(s.dco) + '%; одиночные I: ' + fd(s.r1 - s.dco) + '%; одиночные II: ' + fd(s.r2 - s.dco) + '%; некроссоверы: ' + fd(nco) + '%',
      'Doubles: ' + fd(s.dco) + '%; singles I: ' + fd(s.r1 - s.dco) + '%; singles II: ' + fd(s.r2 - s.dco) + '%; parentals: ' + fd(nco) + '%');
  }
  function g841(lang) {
    const s = setup3tc(true); const mode = pick(['MM', 'outer', 'pct']);
    const nco = (100 - s.r1 - s.r2 + s.dco) / 100; const ans = Math.round(s.N * nco);
    const q = TXT.link3(lang, s.lets, ordTxt(s.lets)) + L(lang, distCond(lang, s, mode) + ', amaliy qo‘sh krossingover ' + fd(s.dco) + '%. Trigeterozigota (' + phaseWords(lang, s.h1, s.lets) + ') tahliliy chatishtirilib, F₁ da ' + s.N + ' ta avlod olindi. Nechtasi nokrossover formalar?',
      distCond(lang, s, mode) + ', двойной кроссинговер ' + fd(s.dco) + '%. Тригетерозиготу (' + phaseWords(lang, s.h1, s.lets) + ') скрестили анализирующе, получили ' + s.N + ' потомков. Сколько некроссоверных?',
      distCond(lang, s, mode) + ', double crossover ' + fd(s.dco) + '%. The triheterozygote (' + phaseWords(lang, s.h1, s.lets) + ') was test-crossed: ' + s.N + ' offspring. How many are non-crossovers?');
    return withMeta(Q(q, S(ans), uniqS([s.N * (100 - s.r1 - s.r2) / 100, s.N * (100 - s.r1 - s.r2 + 2 * s.dco) / 100, ans / 2, s.N * s.r1 / 100, s.N * (100 - s.dco) / 100].map(Math.round), ans), L(lang, 'Krossoversiz = 100 − r₁ − r₂ + qo‘sh', 'Некроссоверы = 100 − r₁ − r₂ + двойные', 'Parentals = 100 − r₁ − r₂ + doubles'), '',
      gamSol(lang, s) + '; ' + s.N + ' × ' + fd(nco, 4) + ' = ' + ans), { type: 't3', kind: 'nco', r1: s.r1, r2: s.r2, dco: s.dco, N: s.N, ans: S(ans) });
  }
  function g842(lang) {
    const s = setup3tc(true);
    const classes = []; for (const [k, p] of s.dist) classes.push([k, p]);
    const x = pick(classes.filter((c) => c[0] !== s.h1.join('') && c[0] !== s.h2.join(''))); let y = pick(classes.filter((c) => c[0] !== x[0]));
    const xc = Math.round(x[1] * s.N), ans = Math.round(y[1] * s.N);
    const gt = (k) => patTxt([...k].map((v) => (+v ? 'H' : 'R')).join(''), s.lets);
    const q = TXT.link3(lang, s.lets, ordTxt(s.lets)) + L(lang, distCond(lang, s, 'MM') + ', amaliy qo‘sh krossingover ' + fd(s.dco) + '%. Trigeterozigota ' + genoTxt(s.h1, s.h2, s.lets) + ' tahliliy chatishtirildi. F₁ da ' + gt(x[0]) + ' genotipli organizmlar ' + xc + ' ta bo‘lsa, ' + gt(y[0]) + ' genotipli organizmlar nechta?',
      distCond(lang, s, 'MM') + ', двойной ' + fd(s.dco) + '%. Анализирующее скрещивание ' + genoTxt(s.h1, s.h2, s.lets) + '. Если ' + gt(x[0]) + ' — ' + xc + ', сколько ' + gt(y[0]) + '?',
      distCond(lang, s, 'MM') + ', double ' + fd(s.dco) + '%. Test-cross of ' + genoTxt(s.h1, s.h2, s.lets) + '. If ' + gt(x[0]) + ' = ' + xc + ', how many ' + gt(y[0]) + '?');
    const sol = gamSol(lang, s) + L(lang, '; ' + gt(x[0]) + ' ulushi ' + fd(x[1] * 100, 3) + '% → N = ' + xc + ' / ' + fd(x[1], 5) + ' = ' + s.N + '; ' + gt(y[0]) + ': ' + s.N + ' × ' + fd(y[1] * 100, 3) + '% = ' + ans,
      '; доля ' + gt(x[0]) + ' ' + fd(x[1] * 100, 3) + '% → N = ' + s.N + '; ' + gt(y[0]) + ' = ' + ans, '; share of ' + gt(x[0]) + ' ' + fd(x[1] * 100, 3) + '% → N = ' + s.N + '; ' + gt(y[0]) + ' = ' + ans);
    return withMeta(Q(q, S(ans), uniqS([xc, s.N - xc, Math.round(xc * 2), Math.round(s.N * s.dco / 200), Math.round(ans * 2)], ans), L(lang, 'Avval jami avlod sonini toping', 'Сначала найдите общее число', 'First find the total'), '', sol),
      { type: 't3', kind: 'x2y', r1: s.r1, r2: s.r2, dco: s.dco, h1: s.h1, x: x[0], xc, y: y[0], ans: S(ans) });
  }
  function g843(lang) {
    const s = setup3tc(true);
    const pat = pick(['DRD', 'RDD', 'DDR', 'RRD', 'DRR', 'RDR', 'DDD', 'RRR', 'HHH']); const p = prob(s.dist, pat); const ans = Math.round(p * s.N);
    const q = TXT.link3(lang, s.lets, ordTxt(s.lets)) + L(lang, distCond(lang, s, pick(['MM', 'outer'])) + ', amaliy qo‘sh krossingover ' + fd(s.dco) + '%. Trigeterozigota (' + phaseWords(lang, s.h1, s.lets) + ') tahliliy chatishtirilib ' + s.N + ' ta avlod olindi. ' + patTxt(pat, s.lets) + ' fenotipli avlodlar nechta?',
      'Тригетерозигота (' + phaseWords(lang, s.h1, s.lets) + '), двойной ' + fd(s.dco) + '%; ' + distCond(lang, s, 'MM') + '. Из ' + s.N + ' потомков сколько с фенотипом ' + patTxt(pat, s.lets) + '?',
      'Triheterozygote (' + phaseWords(lang, s.h1, s.lets) + '), double ' + fd(s.dco) + '%; ' + distCond(lang, s, 'MM') + '. Of ' + s.N + ' offspring, how many are ' + patTxt(pat, s.lets) + '?');
    return withMeta(Q(q, S(ans), uniqS([s.N * s.dco / 200, s.N * (s.r1 - s.dco) / 200, s.N * (s.r2 - s.dco) / 200, s.N * (100 - s.r1 - s.r2 + s.dco) / 200, s.N / 8].map(Math.round), ans), L(lang, 'Ota-ona xromosomalarini yozib, gameta sinflarini aniqlang', 'Запишите хромосомы родителя', 'Write the parent chromosomes'), '',
      L(lang, 'Genotip: ' + genoTxt(s.h1, s.h2, s.lets) + '; ', 'Генотип: ' + genoTxt(s.h1, s.h2, s.lets) + '; ', 'Genotype: ' + genoTxt(s.h1, s.h2, s.lets) + '; ') + gamSol(lang, s) + '; ' + patTxt(pat, s.lets) + ' = ' + fd(p * 100, 3) + '% → ' + s.N + ' × ' + fd(p, 5) + ' = ' + ans),
      { type: 't3', kind: 'pat', r1: s.r1, r2: s.r2, dco: s.dco, h1: s.h1, N: s.N, pat, ans: S(ans) });
  }
  function g844(lang) {
    const s = setup3tc(true); const kind = pick(['par', 'Ipar']);
    const par = Math.round(s.N * (100 - s.r1 - s.r2 + s.dco) / 100);
    const q = TXT.link3(lang, s.lets, ordTxt(s.lets)) + L(lang, distCond(lang, s, pick(['MM', 'outer'])) + ', amaliy qo‘sh krossingover ' + fd(s.dco) + '%. Trigeterozigota (' + phaseWords(lang, s.h1, s.lets) + ') tahliliy chatishtirilib ' + s.N + ' ta avlod olindi. ',
      distCond(lang, s, 'MM') + ', двойной ' + fd(s.dco) + '%. Анализирующее скрещивание (' + phaseWords(lang, s.h1, s.lets) + '), ' + s.N + ' потомков. ',
      distCond(lang, s, 'MM') + ', double ' + fd(s.dco) + '%. Test-cross (' + phaseWords(lang, s.h1, s.lets) + '), ' + s.N + ' offspring. ');
    if (kind === 'par') {
      return withMeta(Q(q + L(lang, 'Fenotipi ota-onalarga (tahliliy chatishtirishdagi ikkala ota-onaga) o‘xshash avlodlar nechta?', 'Сколько потомков похожи на родителей по фенотипу?', 'How many offspring resemble the parents?'), S(par),
        uniqS([s.N - par, Math.round(par / 2), Math.round(s.N * (100 - s.r1 - s.r2) / 100), Math.round(s.N * s.dco / 100)], par), '', '', gamSol(lang, s) + '; ' + s.N + ' × ' + fd(par / s.N, 4) + ' = ' + par), { type: 't3', kind: 'par', r1: s.r1, r2: s.r2, dco: s.dco, N: s.N, ans: S(par) });
    }
    const theo = s.r1 * s.r2 / 100; const I = fd(1 - s.c, 3);
    return withMeta(Q(q + L(lang, 'Interferensiya qiymatini aniqlang.', 'Найдите интерференцию.', 'Find the interference.'), I, uniqS([fd(s.c, 3), fd(theo / 100, 3), fd(s.dco / theo, 2), fd(1 - s.dco / 100, 3)], I), '', '',
      L(lang, 'Nazariy qo‘sh: ' + fd(s.r1 / 100) + ' × ' + fd(s.r2 / 100) + ' = ' + fd(theo) + '%; Koinsidensiya: ' + fd(s.dco) + ' / ' + fd(theo) + ' = ' + fd(s.c, 3) + '; Interferensiya: 1 − ' + fd(s.c, 3) + ' = ' + I, 'Теор. = ' + fd(theo) + '%; C = ' + fd(s.c, 3) + '; I = ' + I, 'Theor. = ' + fd(theo) + '%; C = ' + fd(s.c, 3) + '; I = ' + I)),
      { type: 't3', kind: 'I', r1: s.r1, r2: s.r2, dco: s.dco, ans: I });
  }

  // =====================================================================
  // 8.5  TRIGETEROZIGOTA × TRIGETEROZIGOTA
  // =====================================================================
  function g85(lang, diff) {
    let s, h1, h2, pat, p, N, k2;
    for (let t = 0; t < 900; t++) {
      s = threeSetup({ dco: [1, 2, 3, 4, 0.5, 1.5] }); N = pick([10000, 100000, 200000, 1000000]);
      h1 = [1, 1, 1]; k2 = diff ? pick([[1, 0, 1], [1, 0, 0], [1, 1, 0]]) : [1, 1, 1]; h2 = k2.map((x) => 1 - x);
      pat = pick(diff ? ['DRD', 'RDR', 'DDD', 'RRR', 'OOO', 'RDD', 'DDR'] : ['RRR', 'DDD', 'DRR', 'RDD', 'OOO', 'HHH']);
      const dist = cross(gametes(h1, [0, 0, 0], [s.r1 / 100, s.r2 / 100], s.c), gametes(k2, h2, [s.r1 / 100, s.r2 / 100], s.c));
      p = prob(dist, pat); if (isInt(p * N) && p > 0) break;
    }
    const ans = Math.round(p * N);
    const pA = genoTxt([1, 1, 1], [0, 0, 0], s.lets), pB = genoTxt(k2, h2, s.lets);
    const q = TXT.link3(lang, s.lets, ordTxt(s.lets)) + L(lang, distCond(lang, s, 'MM') + ', amaliy qo‘sh krossingover ' + fd(s.dco) + '%. ' + (diff ? pA + ' va ' + pB + ' trigeterozigotalar chatishtirildi' : pA + ' trigeterozigota o‘z-o‘zidan changlandi') + ', F₁ da ' + N + ' ta avlod olindi. ' + patTxt(pat, s.lets) + ' fenotipli (genotipli) avlodlar nechta?',
      distCond(lang, s, 'MM') + ', двойной ' + fd(s.dco) + '%. ' + (diff ? pA + ' × ' + pB : pA + ' — самоопыление') + ', F₁ = ' + N + '. Сколько ' + patTxt(pat, s.lets) + '?',
      distCond(lang, s, 'MM') + ', double ' + fd(s.dco) + '%. ' + (diff ? pA + ' × ' + pB : pA + ' selfed') + ', F₁ = ' + N + '. How many ' + patTxt(pat, s.lets) + '?');
    const g1 = gametes([1, 1, 1], [0, 0, 0], [s.r1 / 100, s.r2 / 100], s.c);
    const sol = gamSol(lang, s) + L(lang, '; 1-ota-ona gametalari: ' + [...g1].map(([k, v]) => gamTxt(k, s.lets) + ' ' + fd(v * 100, 3) + '%').join(', ') + (diff ? '; 2-ota-ona (' + pB + ') uchun gametalar shu ulushlarda, lekin o‘z xromosomalariga ko‘ra' : '') + '; Pennet katagidan ' + patTxt(pat, s.lets) + ' = ' + fd(p * 100, 4) + '% → ' + N + ' × ' + fd(p, 6) + ' = ' + ans,
      '; ' + patTxt(pat, s.lets) + ' = ' + fd(p * 100, 4) + '% → ' + ans, '; ' + patTxt(pat, s.lets) + ' = ' + fd(p * 100, 4) + '% → ' + ans);
    return withMeta(Q(q, S(ans), uniqS([Math.round(N * 27 / 64), Math.round(N / 64), Math.round(ans * 1.2), Math.round(ans * 0.8), Math.round(N * p * p)], ans), L(lang, 'Har ikki ota-ona gametalarini alohida hisoblang', 'Посчитайте гаметы обоих родителей', 'Compute gametes of both parents'), '', sol),
      { type: 't3x', r1: s.r1, r2: s.r2, dco: s.dco, k2, N, pat, ans: S(ans) });
  }
  const g851 = (lang) => g85(lang, false), g852 = (lang) => g85(lang, true);

  // =====================================================================
  // 8.6  IKKI BIRIKISH GURUHI VA MUSTAQIL GEN
  // =====================================================================
  function g861(lang) { // AB/ab ; CD/cd × aabbccdd
    let rab, rcd, N, pat, p;
    for (let t = 0; t < 400; t++) {
      rab = pick([8, 10, 12, 16, 20, 24, 26, 30, 32]); rcd = pick([10, 12, 16, 18, 20, 21, 25, 30]); N = pick([10000, 16000, 20000, 32000, 40000]);
      pat = [pick('DR'), pick('DR'), pick('DR'), pick('DR')].join('');
      const gg = joinG(gametes([1, 1], [0, 0], [rab / 100]), gametes([1, 1], [0, 0], [rcd / 100]));
      p = prob(cross(gg, testerG(4)), pat); if (isInt(p * N)) break;
    }
    const lets = ['A', 'B', 'C', 'D']; const ans = Math.round(p * N);
    const q = L(lang, 'A va B genlari bitta autosomada (masofa ' + rab + ' M), C va D genlari boshqa autosomada (masofa ' + rcd + ' M) to‘liqsiz birikkan. Barcha genlar bo‘yicha geterozigota (dominant genlari bitta gametada) organizm retsessiv tetragomozigota bilan chatishtirilib, ' + N + ' ta avlod olindi. ' + patTxt(pat, lets) + ' fenotipli avlodlar nechta?',
      'A и B в одной аутосоме (' + rab + ' М), C и D в другой (' + rcd + ' М). Тетрагетерозиготу (доминантные гены в одной гамете) скрестили с рецессивной тетрагомозиготой, ' + N + ' потомков. Сколько ' + patTxt(pat, lets) + '?',
      'A and B on one autosome (' + rab + ' cM), C and D on another (' + rcd + ' cM). The tetraheterozygote (dominants in one gamete) × recessive: ' + N + ' offspring. How many are ' + patTxt(pat, lets) + '?');
    const pAB = prob(cross(gametes([1, 1], [0, 0], [rab / 100]), testerG(2)), pat.slice(0, 2)), pCD = prob(cross(gametes([1, 1], [0, 0], [rcd / 100]), testerG(2)), pat.slice(2));
    const sol = L(lang, 'A–B juftligi: ' + patTxt(pat.slice(0, 2), lets) + ' = ' + fd(pAB * 100) + '%; C–D juftligi: ' + patTxt(pat.slice(2), ['C', 'D']) + ' = ' + fd(pCD * 100) + '%; Juftliklar mustaqil: ' + fd(pAB, 3) + ' × ' + fd(pCD, 3) + ' × ' + N + ' = ' + ans,
      'A–B: ' + fd(pAB * 100) + '%; C–D: ' + fd(pCD * 100) + '%; ' + fd(pAB, 3) + ' × ' + fd(pCD, 3) + ' × ' + N + ' = ' + ans, 'A–B: ' + fd(pAB * 100) + '%; C–D: ' + fd(pCD * 100) + '%; ' + fd(pAB, 3) + ' × ' + fd(pCD, 3) + ' × ' + N + ' = ' + ans);
    return withMeta(Q(q, S(ans), uniqS([N / 16, ans * 2, Math.round(ans / 2), Math.round(N * rab * rcd / 40000), Math.round(N * (100 - rab) * (100 - rcd) / 40000)].map(Math.round), ans), L(lang, 'Ikki juftlikni alohida hisoblab ko‘paytiring', 'Перемножьте вероятности двух групп', 'Multiply the two linkage groups'), '', sol),
      { type: 'two', rab, rcd, N, pat, ans: S(ans) });
  }
  function g862(lang) { // birikkan juftlik + mustaqil gen
    const kind = pick(['het', 'findr']);
    if (kind === 'het') {
      const r = pick([4, 6, 8, 10, 12, 16, 20]); const cis = Math.random() < 0.6;
      const p = (cis ? (100 - r) / 2 : r / 2) * 0.5; const ans = pc(p);
      const q = L(lang, 'A va B genlari bitta autosomada (masofa ' + r + ' M), C geni boshqa autosomada. Barcha belgilari bo‘yicha geterozigota organizm (' + (cis ? 'dominant genlari faqat otasidan' : 'A ni otasidan, B ni onasidan olgan') + ') tahliliy chatishtirildi. Avlodning necha foizi uchala gen bo‘yicha geterozigota?',
        'A и B в одной аутосоме (' + r + ' М), C — в другой. Тригетерозиготу (' + (cis ? 'доминантные от отца' : 'A от отца, B от матери') + ') скрестили анализирующе. Какой % тригетерозиготен?',
        'A and B on one autosome (' + r + ' cM), C on another. The triheterozygote (' + (cis ? 'dominants from father' : 'A from father, B from mother') + ') was test-crossed. What % are triheterozygous?');
      const sol = L(lang, 'AB gameta: ' + (cis ? '(100 − ' + r + ') / 2 = ' + fd((100 - r) / 2) : r + ' / 2 = ' + fd(r / 2)) + '%; C gameta: 50%; ' + fd(cis ? (100 - r) / 2 : r / 2) + '% × 0,5 = ' + ans, 'AB: ' + fd(cis ? (100 - r) / 2 : r / 2) + '% × 0,5 = ' + ans, 'AB: ' + fd(cis ? (100 - r) / 2 : r / 2) + '% × 0.5 = ' + ans);
      return withMeta(Q(q, ans, uniqS([pc(12.5), pc(r / 4), pc((100 - r) / 4), pc(r / 2), pc((100 - r) / 2)], ans), '', '', sol), { type: 'lk_ind', kind, r, cis, ans });
    }
    const r = pick([8, 12, 16, 20, 24, 28, 32, 36]); const p = r / 2 / 4; const lets = ['A', 'B', 'D'];
    const ans = pc(r);
    const q = L(lang, 'A va B genlari bitta autosomada chala birikkan, D geni boshqa xromosomada. ' + genoTxt([1, 0], [0, 1], ['A', 'B']) + ' Dd urg‘ochi va ' + genoTxt([0, 0], [0, 0], ['A', 'B']) + ' Dd erkak chatishtirildi. Avlodning ' + pc(p) + ' i aabbdd bo‘ldi. Krossingover foizini aniqlang.',
      'A и B сцеплены, D в другой хромосоме. Самка ' + genoTxt([1, 0], [0, 1], ['A', 'B']) + ' Dd × самец ab // ab Dd. Потомков aabbdd ' + pc(p) + '. Найдите % кроссинговера.',
      'A and B are linked, D on another chromosome. Female ' + genoTxt([1, 0], [0, 1], ['A', 'B']) + ' Dd × male ab // ab Dd. aabbdd = ' + pc(p) + '. Find crossover %.');
    const sol = L(lang, 'dd ehtimoli: 1/4; ab gameta (krossover): ' + fd(p) + '% / 0,25 = ' + fd(r / 2) + '%; Krossingover: 2 × ' + fd(r / 2) + ' = ' + ans, 'dd = 1/4; ab = ' + fd(r / 2) + '%; r = ' + ans, 'dd = 1/4; ab = ' + fd(r / 2) + '%; r = ' + ans);
    return withMeta(Q(q, ans, uniqS([pc(r / 2), pc(p * 2), pc(p * 4), pc(100 - r)], ans), '', '', sol), { type: 'lk_ind', kind, r, p, ans, lets });
  }

  // =====================================================================
  // 8.7  ODAMDA BIRIKISH (X-xromosoma, qon guruhi)
  // =====================================================================
  const XT = [
    [['gemofiliya', 'гемофилия', 'haemophilia'], ['daltonizm', 'дальтонизм', 'colour blindness']],
    [['shapko‘rlik', 'куриная слепота', 'night blindness'], ['daltonizm', 'дальтонизм', 'colour blindness']]
  ];
  const nm = (a, lang) => a[lang === 'ru' ? 1 : lang === 'en' ? 2 : 0];
  function g871(lang) {
    const tr = pick(XT); const r = pick([8, 9, 10, 12, 20, 30, 40]);
    // ayolning onasi va otasi orqali faza
    const momHas = pick([[1, 0], [0, 1], [1, 1]]);
    const dadHas = pick([[0, 0], [0, 1], [1, 0]].filter((d) => !(d[0] && momHas[0]) && !(d[1] && momHas[1])));
    // allel = 1 → sog'lom (dominant), 0 → kasal
    const fromMom = momHas.map((x) => 1 - x), fromDad = dadHas.map((x) => 1 - x); // onasi kasal bo'lsa (gomozigota) — kasal allel o'tadi
    const husHas = pick([[0, 0], [1, 0], [0, 1], [1, 1]]); const hus = husHas.map((x) => 1 - x);
    const desc = (has) => { const a = []; if (has[0]) a.push(nm(tr[0], lang)); if (has[1]) a.push(nm(tr[1], lang)); return a.length ? a.join(L(lang, ' va ', ' и ', ' and ')) + L(lang, ' bilan kasal', '', '') : L(lang, 'sog‘lom', 'здоров(а)', 'healthy'); };
    const wantSex = pick(['son', 'daughter', 'all']); const want = pick([[1, 1], [0, 0], [1, 0], [0, 1]]);
    const g = gametes(fromMom, fromDad, [r / 100]);
    let p = 0;
    for (const [k, pk] of g) {
      const m = [+k[0], +k[1]];
      const son = m; const dau = [Math.max(m[0], hus[0]), Math.max(m[1], hus[1])];
      const okS = son[0] === want[0] && son[1] === want[1], okD = dau[0] === want[0] && dau[1] === want[1];
      if (wantSex === 'son') p += okS ? pk : 0; else if (wantSex === 'daughter') p += okD ? pk : 0; else p += (okS ? pk / 2 : 0) + (okD ? pk / 2 : 0);
    }
    const ans = pc(p * 100);
    const wDesc = (w) => { const a = []; if (!w[0]) a.push(nm(tr[0], lang)); if (!w[1]) a.push(nm(tr[1], lang)); return a.length ? a.join(L(lang, ' va ', ' и ', ' and ')) + L(lang, ' bilan kasal', ' (болен)', ' (affected)') : L(lang, 'ikkala belgi bo‘yicha sog‘lom', 'здоров по обоим признакам', 'healthy for both'); };
    const target = wantSex === 'son' ? L(lang, 'o‘g‘il bolalarning necha foizi ', 'какой % сыновей ', 'what % of sons ') : wantSex === 'daughter' ? L(lang, 'qiz bolalarning necha foizi ', 'какой % дочерей ', 'what % of daughters ') : L(lang, 'barcha farzandlarning necha foizi ', 'какой % всех детей ', 'what % of all children ');
    const q = L(lang, cap(nm(tr[0], lang)) + ' va ' + nm(tr[1], lang) + ' retsessiv genlari X-xromosomada ' + r + ' M masofada joylashgan. Onasi ' + desc(momHas) + ', otasi ' + desc(dadHas) + ' bo‘lgan, o‘zi sog‘lom ayol ' + desc(husHas) + ' erkakka turmushga chiqdi. Bu oilada ' + target + wDesc(want) + ' bo‘ladi?',
      'Рецессивные гены (' + nm(tr[0], lang) + ', ' + nm(tr[1], lang) + ') в X-хромосоме на расстоянии ' + r + ' М. Здоровая женщина (мать: ' + desc(momHas) + ', отец: ' + desc(dadHas) + ') вышла замуж за мужчину (' + desc(husHas) + '). ' + target + '— ' + wDesc(want) + '?',
      'Recessive genes (' + nm(tr[0], lang) + ', ' + nm(tr[1], lang) + ') are on the X, ' + r + ' cM apart. A healthy woman (mother: ' + desc(momHas) + ', father: ' + desc(dadHas) + ') marries a man (' + desc(husHas) + '). ' + target + 'are ' + wDesc(want) + '?');
    const xs = (h) => 'X' + h.map((v, i) => (v ? up('ab'[i]) : 'ab'[i])).join('');
    const sol = L(lang, 'Ayol onasidan ' + xs(fromMom) + ', otasidan ' + xs(fromDad) + ' oladi; Ayol gametalari: krossoversiz ' + fd((100 - r) / 2) + '% dan, krossover ' + fd(r / 2) + '% dan; Erkak: ' + xs(hus) + 'Y; O‘g‘illar X ni faqat onasidan oladi, qizlar otasidan ham; Javob: ' + ans,
      'От матери ' + xs(fromMom) + ', от отца ' + xs(fromDad) + '; гаметы: ' + fd((100 - r) / 2) + '% и ' + fd(r / 2) + '%; муж ' + xs(hus) + 'Y; ответ ' + ans, 'From mother ' + xs(fromMom) + ', from father ' + xs(fromDad) + '; gametes ' + fd((100 - r) / 2) + '% and ' + fd(r / 2) + '%; husband ' + xs(hus) + 'Y; answer ' + ans);
    return withMeta(Q(q, ans, uniqS([pc(r / 2), pc((100 - r) / 2), pc(25), pc(50), pc(r / 4), pc((100 - r) / 4), pc(0)], ans), L(lang, 'Ayolning xromosomalarini ota-onasidan aniqlang', 'Определите хромосомы женщины по её родителям', 'Find the woman’s chromosomes from her parents'), '', sol),
      { type: 'xlink', r, fromMom, fromDad, hus, wantSex, want, ans });
  }

  function g872(lang) { // tirnoq displaziyasi (N) + ABO birikkan
    const r = pick([6, 8, 10, 12, 14, 20]);
    const womanGrp = pick(['II', 'III']); const al = womanGrp === 'II' ? 'A' : 'B';
    const cis = Math.random() < 0.6; // ayolning otasi I guruh: otasidan i va (cis: normal tirnoq) ...
    // ayol: I^al N // i n (cis) yoki I^al n // i N (trans)
    const hus = pick([['i', 'i'], ['B', 'i'], ['A', 'i'], ['B', 'B']]);
    const wantG = pick(['I', 'II', 'III', 'IV']); const wantN = pick([0, 1]);
    const gw = cis ? [[al, 1], ['i', 0]] : [[al, 0], ['i', 1]];
    const wg = [[gw[0], (100 - r) / 200], [gw[1], (100 - r) / 200], [[gw[0][0], gw[1][1]], r / 200], [[gw[1][0], gw[0][1]], r / 200]];
    const grp = (a, b) => { const s = [a, b].sort().join(''); if (s === 'ii') return 'I'; if (s === 'AA' || s === 'Ai') return 'II'; if (s === 'BB' || s === 'Bi') return 'III'; return 'IV'; };
    let p = 0; wg.forEach(([g, pg]) => hus.forEach((h) => { if (grp(g[0], h) === wantG && g[1] === wantN) p += pg / 2; }));
    const ans = pc(p * 100);
    const gname = (g) => L(lang, g + ' qon guruhli', g + ' группа крови', 'blood group ' + g);
    const husTxt = L(lang, 'tirnoqlari normal, ' + (hus.join('') === 'ii' ? 'I' : hus.join('') === 'Bi' ? 'III (geterozigota)' : hus.join('') === 'Ai' ? 'II (geterozigota)' : 'III (gomozigota)') + ' qon guruhli erkak', 'мужчина с нормальными ногтями, группа ' + (hus.join('') === 'ii' ? 'I' : hus.join('') === 'Bi' ? 'III (гетерозигота)' : hus.join('') === 'Ai' ? 'II (гетерозигота)' : 'III (гомозигота)'), 'a man with normal nails, group ' + (hus.join('') === 'ii' ? 'I' : hus.join('') === 'Bi' ? 'III (heterozygous)' : hus.join('') === 'Ai' ? 'II (heterozygous)' : 'III (homozygous)'));
    const q = L(lang, 'Tirnoq displaziyasi autosoma-dominant gen (N) orqali irsiylanadi va qon guruhi geni (Iᴬ, Iᴮ, i) bilan bitta xromosomada ' + r + ' M masofada joylashgan. ' + womanGrp + ' qon guruhli, tirnoq displaziyasi bor ayolning otasi I qon guruhli, tirnoqlari ' + (cis ? 'normal' : 'displaziyali') + '. U ' + husTxt + 'ga turmushga chiqdi. ' + gname(wantG) + ', tirnoqlari ' + (wantN ? 'displaziyali' : 'normal') + ' farzand tug‘ilish ehtimoli (%) qancha?',
      'Дисплазия ногтей (N, доминант) сцеплена с геном групп крови на расстоянии ' + r + ' М. Женщина с ' + womanGrp + ' группой и дисплазией; её отец — I группа, ногти ' + (cis ? 'нормальные' : 'с дисплазией') + '. Муж: ' + husTxt + '. Вероятность ребёнка: ' + gname(wantG) + ', ногти ' + (wantN ? 'с дисплазией' : 'нормальные') + '?',
      'Nail-patella (N, dominant) is ' + r + ' cM from the ABO gene. A woman with group ' + womanGrp + ' and the disorder; her father is group I with ' + (cis ? 'normal' : 'affected') + ' nails. Husband: ' + husTxt + '. Probability of a child with ' + gname(wantG) + ' and ' + (wantN ? 'affected' : 'normal') + ' nails?');
    const gt = (g) => 'I' + (g[0] === 'i' ? '⁰' : g[0] === 'A' ? 'ᴬ' : 'ᴮ') + (g[1] ? 'N' : 'n');
    const sol = L(lang, 'Otasidan i va ' + (cis ? 'n' : 'N') + ' o‘tgan: ayol ' + gt(gw[0]) + ' // ' + gt(gw[1]) + '; Gametalar: ' + gt(gw[0]) + ', ' + gt(gw[1]) + ' — ' + fd((100 - r) / 2) + '% dan; krossover gametalar — ' + fd(r / 2) + '% dan; Erkak gametalari: ' + hus.map((h) => 'I' + (h === 'i' ? '⁰' : h === 'A' ? 'ᴬ' : 'ᴮ') + 'n').join(', ') + '; Kerakli kombinatsiyalar yig‘indisi: ' + ans,
      'Женщина: ' + gt(gw[0]) + ' // ' + gt(gw[1]) + '; гаметы ' + fd((100 - r) / 2) + '% и ' + fd(r / 2) + '%; ответ ' + ans, 'Woman: ' + gt(gw[0]) + ' // ' + gt(gw[1]) + '; gametes ' + fd((100 - r) / 2) + '% and ' + fd(r / 2) + '%; answer ' + ans);
    return withMeta(Q(q, ans, uniqS([pc(r / 2), pc((100 - r) / 2), pc(r / 4), pc((100 - r) / 4), pc(25), pc(0)], ans), '', '', sol), { type: 'abo_n', r, al, cis, hus, wantG, wantN, ans });
  }

  // =====================================================================
  // 8.8  MURAKKAB: BIRIKISH + LETAL + MODIFIKATOR + X (yozma ish 42 uslubida)
  // =====================================================================
  function g881(lang) { // A–B birikkan (BB letal), D (to'liq dominant), H (modifikator)
    let r, N, h1, pat, p, ans;
    for (let t = 0; t < 400; t++) {
      r = pick([4, 6, 8, 10, 12, 16, 20]); N = pick([1200, 2400, 4800, 6000, 9600, 12000]);
      h1 = pick([[1, 0], [1, 1]]);
      const g1 = gametes(h1, h1.map((x) => 1 - x), [r / 100]); const g2 = gametes([0, 1], [0, 0], [0]);
      const ab = cross(g1, g2); let alive = 0; for (const [k, v] of ab) if (k[1] !== '2') alive += v;
      // D: Dd × Dd ; H: Hh × hh
      pat = [pick(['D', 'R']), 'H', pick(['D', 'R']), pick(['D', 'R'])];
      let pAB = 0; for (const [k, v] of ab) if (k[1] !== '2' && (pat[0] === 'D' ? +k[0] >= 1 : +k[0] === 0) && +k[1] === 1) pAB += v;
      pAB /= alive; const pD = pat[2] === 'D' ? 0.75 : 0.25, pH = pat[3] === 'D' ? 0.5 : 0.5;
      p = pAB * pD * pH; if (isInt(p * N)) { ans = Math.round(p * N); break; }
    }
    const desc = L(lang, (pat[0] === 'D' ? 'ovoz qopqoqlari normal' : 'ovoz qopqoqlari kasal') + ', aniridiyali, ' + (pat[3] === 'D' ? 'to‘q ' : 'och ') + (pat[2] === 'D' ? 'kulrang' : 'malla'),
      (pat[0] === 'D' ? 'норм. голосовые складки' : 'больные голосовые складки') + ', с аниридией, ' + (pat[3] === 'D' ? 'тёмно-' : 'светло-') + (pat[2] === 'D' ? 'серые' : 'рыжие'),
      (pat[0] === 'D' ? 'normal vocal folds' : 'affected vocal folds') + ', aniridia, ' + (pat[3] === 'D' ? 'dark ' : 'light ') + (pat[2] === 'D' ? 'grey' : 'chestnut'));
    const q = L(lang, 'Otlarda ovoz qopqoqlarining normal bo‘lishi (A) kasallik (a) ustidan dominant. Aniridiya geni B: BB embrionda nobud bo‘ladi, Bb — aniridiya, bb — sog‘lom. A va B bitta autosomada ' + r + ' M masofada. Tana rangi: kulrang (D) malla (d) ustidan dominant; H — rangni to‘q, h — och qiladi (modifikator). D va H mustaqil. 1-ot: barcha genlar bo‘yicha geterozigota, ' + (h1[1] ? 'A va B allellari bitta xromosomada' : 'A alleli b alleli bilan bitta xromosomada') + '; 2-ot: aa Bb Dd hh. Tirik tug‘ilgan ' + N + ' ta qulun ichida «' + desc + '» qulunlar nechta?',
      'У лошадей A — норма, a — болезнь голосовых складок; B — аниридия (BB летален, Bb — аниридия, bb — норма). A и B в одной аутосоме на ' + r + ' М. D (серый) > d (рыжий); H — тёмный, h — светлый оттенок. 1-я лошадь — гетерозигота по всем генам (' + (h1[1] ? 'A и B в одной хромосоме' : 'A и b в одной хромосоме') + '), 2-я — aa Bb Dd hh. Среди ' + N + ' живых жеребят сколько «' + desc + '»?',
      'In horses A (normal) > a (disease); B — aniridia (BB lethal, Bb aniridia, bb normal); A and B are ' + r + ' cM apart. D (grey) > d (chestnut); H dark, h light shade. Horse 1 heterozygous for all (' + (h1[1] ? 'A with B' : 'A with b') + '), horse 2 aa Bb Dd hh. Of ' + N + ' live foals, how many are “' + desc + '”?');
    const sol = L(lang, '1-ot gametalari: krossoversiz ' + fd((100 - r) / 2) + '% dan, krossover ' + fd(r / 2) + '% dan; 2-ot (aB, ab) — 50% dan; BB nobud bo‘ladi — qolganlar ichida ulush olinadi; D: Dd × Dd → ' + (pat[2] === 'D' ? '3/4' : '1/4') + '; H: Hh × hh → 1/2; ' + N + ' × ' + fd(p, 5) + ' = ' + ans,
      'BB гибнут — считаем среди живых; D: ' + (pat[2] === 'D' ? '3/4' : '1/4') + '; H: 1/2; ' + N + ' × ' + fd(p, 5) + ' = ' + ans, 'BB die — compute among survivors; D: ' + (pat[2] === 'D' ? '3/4' : '1/4') + '; H: 1/2; ' + N + ' × ' + fd(p, 5) + ' = ' + ans);
    return withMeta(Q(q, S(ans), uniqS([Math.round(N / 8), Math.round(N * 3 / 16), Math.round(ans * 4 / 3), Math.round(ans * 0.75), Math.round(N / 16)], ans), L(lang, 'Letal genotipni chiqarib tashlang', 'Исключите летальный генотип', 'Remove the lethal genotype'), '', sol),
      { type: 'lethal', r, h1, N, pat: pat.join(''), ans: S(ans) });
  }

  function g882(lang) { // 3 birikkan gen (I va C) + X-gen
    let r1, r2, c, want, p, xs;
    for (let t = 0; t < 300; t++) {
      r1 = pick([10, 12, 16, 20, 24]); r2 = pick([10, 12, 16, 20]); c = pick([0.5, 0.4, 0.6, 1, 0.8]);
      want = [pick([0, 1]), pick([0, 1]), pick([0, 1])]; xs = pick(['sonAff', 'sonOk', 'dauOk']);
      const gw = gametes([1, 1, 1], [0, 0, 0], [r1 / 100, r2 / 100], c); // ayol (dominantlar onasidan, cis)
      const gm = gametes([0, 0, 1], [0, 0, 0], [r1 / 100, r2 / 100], c); // erkak aa bb Dd
      const d = cross(gw, gm); p = prob(d, want.map((v, i) => (i === 0 ? (v ? 'D' : 'R') : i === 1 ? (v ? 'D' : 'R') : (v ? 'D' : 'R'))).join(''));
      p *= xs === 'sonAff' ? 0.25 : xs === 'sonOk' ? 0.25 : 0.5; // X: ayol XᴴXʰ, erkak XᴴY
      if (p > 0) break;
    }
    const ans = pc(p * 100, 3);
    const tr = (i, v) => [[L(lang, 'teri dog‘lari bor', 'пятна на коже', 'skin spots'), L(lang, 'dog‘lar yo‘q', 'без пятен', 'no spots')], [L(lang, 'harakati normal', 'движения в норме', 'normal gait'), L(lang, 'harakati buzilgan', 'нарушение походки', 'impaired gait')], [L(lang, 'talassemiya yo‘q', 'без талассемии', 'no thalassaemia'), L(lang, 'talassemiya', 'талассемия', 'thalassaemia')]][i][v ? 0 : 1];
    const xDesc = xs === 'sonAff' ? L(lang, 'muskul distrofiyasi bilan kasal o‘g‘il', 'сын с мышечной дистрофией', 'a son with muscular dystrophy') : xs === 'sonOk' ? L(lang, 'muskul distrofiyasi bo‘yicha sog‘lom o‘g‘il', 'сын без мышечной дистрофии', 'a son without muscular dystrophy') : L(lang, 'muskul distrofiyasi bo‘yicha sog‘lom qiz', 'дочь без мышечной дистрофии', 'a daughter without muscular dystrophy');
    const q = L(lang, 'Neyrofibromatoz (A, dominant), Erb miopatiyasi (b, retsessiv) va talassemiya (d, retsessiv) genlari bitta autosomada A–B–D tartibida: A–B ' + r1 + ' M, B–D ' + r2 + ' M, koinsidensiya ' + fd(c, 2) + '. Muskul distrofiyasi — X-retsessiv (h). Barcha genlar bo‘yicha geterozigota ayol (dominant genlarni onasidan olgan) va aa bb Dd XᴴY erkak turmush qurdi. Farzand ' + tr(0, want[0]) + ', ' + tr(1, want[1]) + ', ' + tr(2, want[2]) + ', ' + xDesc + ' bo‘lish ehtimoli (%) qancha?',
      'Нейрофиброматоз (A), миопатия Эрба (b), талассемия (d) в одной аутосоме A–B–D: ' + r1 + ' М и ' + r2 + ' М, коинциденция ' + fd(c, 2) + '. Мышечная дистрофия — X-рецессив (h). Женщина гетерозиготна по всем генам (доминанты от матери), муж aa bb Dd XᴴY. Вероятность: ' + tr(0, want[0]) + ', ' + tr(1, want[1]) + ', ' + tr(2, want[2]) + ', ' + xDesc + '?',
      'Neurofibromatosis (A), Erb myopathy (b) and thalassaemia (d) on one autosome A–B–D: ' + r1 + ' and ' + r2 + ' cM, coincidence ' + fd(c, 2) + '. Muscular dystrophy is X-recessive (h). The woman is heterozygous for all (dominants from her mother); husband aa bb Dd XᴴY. Probability of ' + tr(0, want[0]) + ', ' + tr(1, want[1]) + ', ' + tr(2, want[2]) + ', ' + xDesc + '?');
    const dco = c * r1 * r2 / 100;
    const sol = L(lang, 'Qo‘sh krossover: ' + fd(c, 2) + ' × ' + r1 + '% × ' + r2 + '% = ' + fd(dco, 3) + '%; Ayol: ABD // abd, gametalar 8 xil; Erkak: abD va abd — 50% dan; X: XᴴXʰ × XᴴY → ' + (xs === 'dauOk' ? 'sog‘lom qiz 1/2' : 'o‘g‘il (kasal yoki sog‘lom) 1/4') + '; Ko‘paytirish: ' + ans,
      'Двойные: ' + fd(dco, 3) + '%; X: ' + (xs === 'dauOk' ? '1/2' : '1/4') + '; ответ ' + ans, 'Doubles: ' + fd(dco, 3) + '%; X: ' + (xs === 'dauOk' ? '1/2' : '1/4') + '; answer ' + ans);
    return withMeta(Q(q, ans, uniqS([pc(p * 200, 3), pc(p * 50, 3), pc(p * 400, 3), pc(12.5), pc(6.25)], ans), '', '', sol), { type: 'x3', r1, r2, c, want, xs, ans });
  }

  // =====================================================================
  // 9.1  POLIPLOIDIYA
  // =====================================================================
  const subsets = (arr, k) => { const out = []; const rec = (i, cur) => { if (cur.length === k) { out.push(cur.slice()); return; } for (let j = i; j < arr.length; j++) { cur.push(arr[j]); rec(j + 1, cur); cur.pop(); } }; rec(0, []); return out; };
  // genotip: dominant allellar soni d, ploidlik n → gametalar (dominantlar soni bo'yicha ulush)
  function polyGam(d, n) {
    const al = []; for (let i = 0; i < n; i++) al.push(i < d ? 1 : 0);
    const ks = n % 2 ? [(n - 1) / 2, (n + 1) / 2] : [n / 2];
    const out = new Map(); let tot = 0;
    ks.forEach((k) => subsets(al, k).forEach((s) => { const key = k + ':' + s.reduce((a, b) => a + b, 0); out.set(key, (out.get(key) || 0) + 1); tot++; }));
    for (const [k, v] of out) out.set(k, v / tot);
    return out;
  }
  const polyCross = (g1, g2) => { const o = new Map(); for (const [a, pa] of g1) for (const [b, pb] of g2) { const [ka, da] = a.split(':').map(Number), [kb, db] = b.split(':').map(Number); const key = (ka + kb) + ':' + (da + db); o.set(key, (o.get(key) || 0) + pa * pb); } return o; };
  const polyName = (d, n, L0) => { let s = ''; for (let i = 0; i < n; i++) s += i < d ? up(L0) : lo(L0); return s; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const ratioTxt = (p) => { // dominant : retsessiv
    for (let den = 1; den <= 4000; den++) { const num = p * den; if (isInt(num)) { const a = Math.round(num), b = den - a; const g = gcd(a, b) || 1; return (a / g) + ' : ' + (b / g); } }
    return fd(p * 100) + '%';
  };
  function g911(lang) { // tetraploid gametalari
    const d = pick([1, 2, 3]); const L0 = pick(['A', 'B', 'D']); const g = polyGam(d, 4);
    const kind = pick(['ratio', 'rec']);
    const fr = [0, 1, 2].map((k) => g.get('2:' + k) || 0);
    const cnt = fr.map((x) => Math.round(x * 6));
    const nm2 = [lo(L0) + lo(L0), up(L0) + lo(L0), up(L0) + up(L0)];
    const head = L(lang, 'Autotetraploid o‘simlik genotipi ' + polyName(d, 4, L0) + '. Meyozda faqat diploid gametalar hosil bo‘ladi (xromosomalar tasodifiy juftlashadi). ', 'Автотетраплоид ' + polyName(d, 4, L0) + '. Образуются только диплоидные гаметы. ', 'An autotetraploid ' + polyName(d, 4, L0) + ' forms only diploid gametes. ');
    const sol = L(lang, '4 ta xromosomadan 2 tadan tanlash: C(4,2) = 6 kombinatsiya; ' + nm2.slice().reverse().map((x, i) => x + ' — ' + cnt[2 - i]).join(', '), 'Выбор 2 из 4: 6 сочетаний; ' + nm2.slice().reverse().map((x, i) => x + ' — ' + cnt[2 - i]).join(', '), 'Choose 2 of 4: 6 combinations; ' + nm2.slice().reverse().map((x, i) => x + ' — ' + cnt[2 - i]).join(', '));
    if (kind === 'ratio') {
      const ans = nm2[2] + ' : ' + nm2[1] + ' : ' + nm2[0] + ' = ' + cnt[2] + ' : ' + cnt[1] + ' : ' + cnt[0];
      const alt = [[1, 2, 1], [1, 4, 1], [1, 1, 0], [0, 1, 1], [1, 3, 0], [3, 3, 0], [0, 3, 3], [2, 1, 1]].map((c) => nm2[2] + ' : ' + nm2[1] + ' : ' + nm2[0] + ' = ' + c.join(' : '));
      return withMeta(Q(head + L(lang, 'Gametalar nisbatini aniqlang.', 'Найдите соотношение гамет.', 'Find the gamete ratio.'), ans, uniqS(alt, ans), '', '', sol), { type: 'pg', d, kind, ans });
    }
    const ans = pc(fr[0] * 100); return withMeta(Q(head + L(lang, nm2[0] + ' gametalar necha foiz?', 'Доля гамет ' + nm2[0] + '?', 'Share of ' + nm2[0] + ' gametes?'), ans, uniqS([pc(25), pc(50), pc(100 / 6 * 2), pc(0), pc(100 / 6), pc(50 / 3)], ans), '', '', sol), { type: 'pg', d, kind, ans });
  }
  function g912(lang) { // tetraploid × tetraploid
    const d1 = pick([1, 2, 3]), d2 = pick([1, 2, 3, 0]); const L0 = pick(['A', 'B']);
    const off = polyCross(polyGam(d1, 4), polyGam(d2, 4)); let rec = 0; for (const [k, v] of off) if (+k.split(':')[1] === 0) rec += v;
    const kind = pick(['ratio', 'count']); const N = pick([720, 1440, 3600, 7200, 10800]);
    const head = L(lang, 'Autotetraploid ' + polyName(d1, 4, L0) + ' va ' + polyName(d2, 4, L0) + ' o‘simliklar chatishtirildi (faqat diploid gametalar, ' + up(L0) + ' to‘liq dominant). ', 'Скрестили автотетраплоиды ' + polyName(d1, 4, L0) + ' и ' + polyName(d2, 4, L0) + ' (диплоидные гаметы, полное доминирование). ', 'Autotetraploids ' + polyName(d1, 4, L0) + ' × ' + polyName(d2, 4, L0) + ' (diploid gametes, complete dominance). ');
    const g1 = polyGam(d1, 4), g2 = polyGam(d2, 4);
    const sol = L(lang, '1-o‘simlik ' + lo(L0) + lo(L0) + ' gametasi: ' + fd((g1.get('2:0') || 0) * 6, 0) + '/6; 2-o‘simlik: ' + fd((g2.get('2:0') || 0) * 6, 0) + '/6; Retsessiv avlod: ' + fd(rec * 36, 0) + '/36', 'Гаметы ' + lo(L0) + lo(L0) + ': ' + fd((g1.get('2:0') || 0) * 6, 0) + '/6 и ' + fd((g2.get('2:0') || 0) * 6, 0) + '/6; рецессивы ' + fd(rec * 36, 0) + '/36', lo(L0) + lo(L0) + ' gametes: ' + fd((g1.get('2:0') || 0) * 6, 0) + '/6 and ' + fd((g2.get('2:0') || 0) * 6, 0) + '/6; recessives ' + fd(rec * 36, 0) + '/36');
    if (kind === 'ratio' || rec === 0) {
      const ans = rec === 0 ? L(lang, 'hammasi dominant', 'все доминантные', 'all dominant') : ratioTxt(1 - rec);
      return withMeta(Q(head + L(lang, 'Avlodda fenotipik nisbat (dominant : retsessiv) qanday?', 'Расщепление по фенотипу (дом. : рец.)?', 'Phenotype ratio (dominant : recessive)?'), ans, uniqS(['35 : 1', '3 : 1', '11 : 1', '5 : 1', '1 : 1', '17 : 1', '8 : 1', L(lang, 'hammasi dominant', 'все доминантные', 'all dominant')], ans), '', '', sol), { type: 'pp', d1, d2, kind: 'ratio', ans });
    }
    const ans = Math.round(rec * N);
    return withMeta(Q(head + L(lang, 'F₁ da ' + N + ' ta o‘simlik olindi. Retsessiv belgililar nechta?', 'Из ' + N + ' растений F₁ сколько рецессивных?', 'Of ' + N + ' F₁ plants, how many are recessive?'), S(ans), uniqS([N / 4, N / 36, N / 6, N / 12, N / 18].map(Math.round), ans), '', '', sol + ' → ' + N + ' × ' + fd(rec, 4) + ' = ' + ans), { type: 'pp', d1, d2, kind: 'count', N, ans: S(ans) });
  }
  function g913(lang) { // triploid o'z-o'zidan changlanish (barcha gametalar yashovchan)
    const d = pick([1, 2]); const L0 = pick(['A', 'D']); const N = pick([3600, 7200, 10800, 14400]);
    const g = polyGam(d, 3); const off = polyCross(g, g); const kind = pick(['same', 'rec']);
    let p = 0; for (const [k, v] of off) { const [n, dd] = k.split(':').map(Number); if (kind === 'same' ? (n === 3 && dd === d) : dd === 0) p += v; }
    const ans = Math.round(p * N);
    const q = L(lang, 'Triploid ' + polyName(d, 3, L0) + ' o‘simlik o‘z-o‘zidan changlandi (n va 2n gametalarning barchasi yashovchan). F₁ da ' + N + ' ta o‘simlik olindi. ' + (kind === 'same' ? 'Nechtasi genotip jihatdan ota-onaga o‘xshaydi?' : 'Nechtasi retsessiv belgili?'),
      'Триплоид ' + polyName(d, 3, L0) + ' самоопылён (все гаметы n и 2n жизнеспособны), F₁ = ' + N + '. ' + (kind === 'same' ? 'Сколько совпадают с родителем по генотипу?' : 'Сколько рецессивных?'),
      'Triploid ' + polyName(d, 3, L0) + ' selfed (all n and 2n gametes viable), F₁ = ' + N + '. ' + (kind === 'same' ? 'How many have the parent’s genotype?' : 'How many are recessive?'));
    const gl = [...g].map(([k, v]) => { const [n, dd] = k.split(':').map(Number); return polyName(dd, n, L0) + ' ' + fd(v * 6, 0) + '/6'; }).join(', ');
    const sol = L(lang, 'Gametalar (1 va 2 xromosomali): ' + gl + '; Kerakli juftliklar yig‘indisi: ' + fd(p * 36, 0) + '/36; ' + N + ' × ' + fd(p * 36, 0) + '/36 = ' + ans, 'Гаметы: ' + gl + '; ' + fd(p * 36, 0) + '/36 → ' + ans, 'Gametes: ' + gl + '; ' + fd(p * 36, 0) + '/36 → ' + ans);
    return withMeta(Q(q, S(ans), uniqS([N / 4, N / 36, N / 6, N / 9, N * 5 / 18, N / 3].map(Math.round), ans), L(lang, 'Gametalar: 3 ta 1 xromosomali va 3 ta 2 xromosomali', 'Гаметы: 3 моно- и 3 дисомные', 'Gametes: 3 with one and 3 with two chromosomes'), '', sol), { type: 'p3', d, kind, N, ans: S(ans) });
  }
  function g914(lang) { // geksaploid
    const d = pick([3, 2, 4, 1]); const L0 = pick(['A', 'B']); const g = polyGam(d, 6); const off = polyCross(g, g);
    let rec = 0; for (const [k, v] of off) if (+k.split(':')[1] === 0) rec += v;
    const ans = ratioTxt(1 - rec);
    const q = L(lang, 'Aa genotipli o‘simlikning geksaploid formasi (' + polyName(d, 6, L0) + ') o‘z-o‘zidan changlandi (gametalar triploid, ' + up(L0) + ' to‘liq dominant). F₁ da fenotipik nisbat (dominant : retsessiv) qanday?',
      'Гексаплоид ' + polyName(d, 6, L0) + ' самоопылён (гаметы триплоидные). Расщепление по фенотипу (дом. : рец.)?', 'The hexaploid ' + polyName(d, 6, L0) + ' was selfed (triploid gametes). Phenotype ratio (dominant : recessive)?');
    const ga = (g.get('3:0') || 0);
    const sol = L(lang, '6 tadan 3 tadan tanlash: C(6,3) = 20; ' + lo(L0) + lo(L0) + lo(L0) + ' gameta: ' + fd(ga * 20, 0) + '/20; Retsessiv: (' + fd(ga * 20, 0) + '/20)² = ' + fd(rec * 400, 0) + '/400 → ' + ans, 'C(6,3) = 20; ' + lo(L0).repeat(3) + ' = ' + fd(ga * 20, 0) + '/20; → ' + ans, 'C(6,3) = 20; ' + lo(L0).repeat(3) + ' = ' + fd(ga * 20, 0) + '/20; → ' + ans);
    return withMeta(Q(q, ans, uniqS(['399 : 1', '35 : 1', '19 : 1', '3 : 1', '99 : 1', '63 : 1', L(lang, 'hammasi dominant', 'все доминантные', 'all dominant')], ans), '', '', sol), { type: 'p6', d, ans });
  }
  function g915(lang) { // har xil ploidli o'simliklar chatishtirildi
    const pl = pick([[3, 4], [3, 2], [4, 2], [5, 4], [3, 3], [4, 4]]); const d1 = R(1, pl[0] - 1), d2 = R(1, pl[1] - 1); const L0 = pick(['D', 'A']);
    const N = pick([2160, 3000, 3600, 7200, 12000]);
    const g1 = polyGam(d1, pl[0]), g2 = polyGam(d2, pl[1]); const off = polyCross(g1, g2);
    let rec = 0; for (const [k, v] of off) if (+k.split(':')[1] === 0) rec += v;
    const kind = pick(['rec', 'diff']); let ans;
    if (kind === 'rec') ans = Math.round(rec * N); else ans = Math.round((1 - 2 * rec) * N);
    if (!isInt(rec * N)) return g915(lang);
    const q = L(lang, pl[0] + 'n (' + polyName(d1, pl[0], L0) + ') va ' + pl[1] + 'n (' + polyName(d2, pl[1], L0) + ') o‘simliklar chatishtirildi (barcha gametalar yashovchan, dominant genlar soni belgiga ta’sir qilmaydi). Avlodda ' + N + ' ta o‘simlik olindi. ' + (kind === 'rec' ? 'Retsessiv belgililar nechta?' : 'Dominant belgililar retsessivlardan nechtaga ko‘p?'),
      'Скрестили ' + pl[0] + 'n (' + polyName(d1, pl[0], L0) + ') и ' + pl[1] + 'n (' + polyName(d2, pl[1], L0) + '), все гаметы жизнеспособны. Из ' + N + ' потомков ' + (kind === 'rec' ? 'сколько рецессивных?' : 'на сколько доминантных больше, чем рецессивных?'),
      pl[0] + 'n (' + polyName(d1, pl[0], L0) + ') × ' + pl[1] + 'n (' + polyName(d2, pl[1], L0) + '), all gametes viable. Of ' + N + ' offspring, ' + (kind === 'rec' ? 'how many are recessive?' : 'how many more dominant than recessive?'));
    const rg = (g) => fd((g.get(Math.floor(0) + '') || 0), 0);
    const pr = (g) => { let s = 0; for (const [k, v] of g) if (+k.split(':')[1] === 0) s += v; return s; };
    void rg;
    const sol = L(lang, '1-o‘simlikning retsessiv gametalari: ' + fd(pr(g1), 4) + '; 2-o‘simlikniki: ' + fd(pr(g2), 4) + '; Retsessiv avlod: ' + fd(rec, 5) + ' × ' + N + ' = ' + Math.round(rec * N) + (kind === 'diff' ? '; Farq: ' + N + ' − 2 × ' + Math.round(rec * N) + ' = ' + ans : ''),
      'Рецессивные гаметы: ' + fd(pr(g1), 4) + ' и ' + fd(pr(g2), 4) + '; ' + Math.round(rec * N) + (kind === 'diff' ? '; разность ' + ans : ''), 'Recessive gametes: ' + fd(pr(g1), 4) + ' and ' + fd(pr(g2), 4) + '; ' + Math.round(rec * N) + (kind === 'diff' ? '; difference ' + ans : ''));
    return withMeta(Q(q, S(ans), uniqS([N / 4, N / 36, N / 12, N / 2, Math.round(rec * N * 2), N - Math.round(rec * N)].map(Math.round), ans), '', '', sol), { type: 'pmix', pl, d1, d2, N, kind, ans: S(ans) });
  }
  function g916(lang) { // kumulyativ ta'sir + tetraploid
    const d1 = pick([2, 1, 3]), d2 = pick([4, 2, 0, 3]); const N = pick([1800, 3600, 7200]);
    const off = polyCross(polyGam(d1, 4), polyGam(d2, 4)); const k = pick([0, 1, 2, 3, 4]);
    let p = 0; for (const [key, v] of off) if (+key.split(':')[1] === k) p += v;
    if (p === 0 && Math.random() < 0.7) return g916(lang);
    const names = L(lang, '4 ta dominant — to‘q qizil, 3 ta — qizil, 2 ta — och qizil, 1 ta — pushti, 0 — oq', '4 доминантных — тёмно-красные, 3 — красные, 2 — светло-красные, 1 — розовые, 0 — белые', '4 dominant — dark red, 3 — red, 2 — light red, 1 — pink, 0 — white');
    const cls = [L(lang, 'oq', 'белых', 'white'), L(lang, 'pushti', 'розовых', 'pink'), L(lang, 'och qizil', 'светло-красных', 'light red'), L(lang, 'qizil', 'красных', 'red'), L(lang, 'to‘q qizil', 'тёмно-красных', 'dark red')][k];
    const ans = Math.round(p * N);
    const q = L(lang, 'Bug‘doy donining rangi kumulyativ ta’sirga ega (' + names + '). Autotetraploid ' + polyName(d1, 4, 'A') + ' va ' + polyName(d2, 4, 'A') + ' o‘simliklar chatishtirilib (faqat diploid gametalar), F₁ da ' + N + ' ta o‘simlik olindi. ' + cls + ' o‘simliklar nechta?',
      'Окраска зерна кумулятивна (' + names + '). Автотетраплоиды ' + polyName(d1, 4, 'A') + ' × ' + polyName(d2, 4, 'A') + ' (диплоидные гаметы), F₁ = ' + N + '. Сколько ' + cls + '?',
      'Grain colour is cumulative (' + names + '). Autotetraploids ' + polyName(d1, 4, 'A') + ' × ' + polyName(d2, 4, 'A') + ' (diploid gametes), F₁ = ' + N + '. How many ' + cls + '?');
    const sol = L(lang, 'Gametalar (AA : Aa : aa) har bir o‘simlik uchun 6 ta kombinatsiyadan; Avlodda ' + k + ' ta dominant allel ulushi: ' + fd(p * 36, 0) + '/36; ' + N + ' × ' + fd(p * 36, 0) + '/36 = ' + ans, 'Доля генотипов с ' + k + ' доминантными: ' + fd(p * 36, 0) + '/36 → ' + ans, 'Share with ' + k + ' dominant alleles: ' + fd(p * 36, 0) + '/36 → ' + ans);
    return withMeta(Q(q, S(ans), uniqS([N / 6, N * 4 / 6, N / 36, N / 2, N / 4, 0].map(Math.round), ans), '', '', sol), { type: 'pcum', d1, d2, k, N, ans: S(ans) });
  }

  // =====================================================================
  // 9.2  YOZMA ISH 41 USLUBI: MUSTAQIL GENLAR + O'ZARO TA'SIR
  // =====================================================================
  const mono = (p1, p2) => { const o = {}; [p1[0], p1[1]].forEach((a) => [p2[0], p2[1]].forEach((b) => { const k = [a, b].sort().join(''); o[k] = (o[k] || 0) + 0.25; })); return o; };
  function g921(lang) { // komplementarlik (A_B_ yirik) + rang ko'p allel (R, H kodominant, O retsessiv)
    const clr = (g) => { if (g === 'OO') return 'g'; if (g === 'HR') return 'p'; if (g.indexOf('R') >= 0 && g.indexOf('H') < 0) return 'l'; return 'd'; };
    const cand = [['A', 'A', 'B', 'B'], ['A', 'A', 'B', 'b'], ['A', 'a', 'B', 'B'], ['A', 'a', 'B', 'b']];
    const sizeP = (x, y) => { const a = mono([x[0], x[1]], [y[0], y[1]]), b = mono([x[2], x[3]], [y[2], y[3]]); let big = 0; Object.keys(a).forEach((ka) => Object.keys(b).forEach((kb) => { if (ka.indexOf('A') >= 0 && kb.indexOf('B') >= 0) big += a[ka] * b[kb]; })); return big; };
    let res = null;
    for (let t = 0; t < 300 && !res; t++) {
      const P1 = pick(cand), P2 = pick(cand); const c1 = pick([['R', 'R'], ['R', 'O']]), c2 = pick([['H', 'H'], ['H', 'O']]);
      const N = pick([5120, 10240, 20480, 4096, 8192]);
      const cd = mono(c1, c2); const pG = cd.OO || 0; const pSmall = 1 - sizeP(P1, P2);
      const hint = N * pSmall * pG; if (!pG || !pSmall || !isInt(hint)) continue;
      // yagonalik: boshqa ota-ona juftliklari xuddi shu nisbatni bermasin
      let same = 0; cand.forEach((x) => cand.forEach((y) => [['R', 'R'], ['R', 'O']].forEach((a) => [['H', 'H'], ['H', 'O']].forEach((b) => { const v = (1 - sizeP(x, y)) * (mono(a, b).OO || 0); if (Math.abs(v - pSmall * pG) < 1e-12) same++; }))));
      const sym = (P1.join('') === P2.join('')) ? 1 : 2; if (same > sym) continue;
      const want = pick([['big', 'p'], ['big', 'l'], ['small', 'l'], ['big', 'd'], ['small', 'p']]); const kind = pick(['cnt', 'pctBig']);
      let pw = 0; const sz = mono([P1[0], P1[1]], [P2[0], P2[1]]), sb = mono([P1[2], P1[3]], [P2[2], P2[3]]);
      Object.keys(sz).forEach((ka) => Object.keys(sb).forEach((kb) => Object.keys(cd).forEach((kc) => { const big = ka.indexOf('A') >= 0 && kb.indexOf('B') >= 0; if ((want[0] === 'big') === big && clr(kc) === want[1]) pw += sz[ka] * sb[kb] * cd[kc]; })));
      const val = kind === 'cnt' ? N * pw : (pw / sizeP(P1, P2)) * 100;
      if (kind === 'cnt' && !isInt(val)) continue; if (kind === 'pctBig' && want[0] !== 'big') continue;
      res = { P1, P2, c1, c2, N, hint, want, kind, ans: kind === 'cnt' ? S(Math.round(val)) : pc(val) };
    }
    if (!res) return g921(lang);
    const cn = { p: L(lang, 'pushti', 'розовые', 'pink'), l: L(lang, 'och qizil', 'светло-красные', 'light red'), d: L(lang, 'to‘q qizil', 'тёмно-красные', 'dark red'), g: L(lang, 'yashil', 'зелёные', 'green') };
    const bigW = (b) => (b === 'big' ? L(lang, 'qopqog‘i yirik', 'крышка крупная', 'large lid') : L(lang, 'qopqog‘i kichik', 'крышка мелкая', 'small lid'));
    const q = L(lang, 'Nepentesda ko‘zacha qopqog‘ining yirikligi A va B genlarining komplementar ta’siriga bog‘liq (A_B_ — yirik, qolganlari — kichik). Rang geni allellari: RR, RO — och qizil; HH, HO — to‘q qizil; HR — pushti (kodominant); OO — yashil. Genlar mustaqil. Qopqog‘i yirik, och qizil o‘simlik qopqog‘i yirik, to‘q qizil o‘simlik bilan chatishtirildi. F₁ da ' + res.N + ' ta avlod, ulardan ' + Math.round(res.hint) + ' tasi qopqog‘i kichik, yashil. ' + (res.kind === 'cnt' ? cap(bigW(res.want[0])) + ', ' + cn[res.want[1]] + ' o‘simliklar nechta?' : 'Qopqog‘i yirik o‘simliklarning necha foizi ' + cn[res.want[1]] + '?'),
      'У непентеса крупная крышка — при A_B_ (комплементарность), иначе мелкая. Окраска: RR, RO — светло-красные; HH, HO — тёмно-красные; HR — розовые; OO — зелёные. Скрещены крупное светло-красное и крупное тёмно-красное растения. В F₁ ' + res.N + ', из них ' + Math.round(res.hint) + ' мелких зелёных. ' + (res.kind === 'cnt' ? 'Сколько: ' + bigW(res.want[0]) + ', ' + cn[res.want[1]] + '?' : 'Какой % крупных — ' + cn[res.want[1]] + '?'),
      'In Nepenthes a large lid needs A_B_ (complementation). Colour: RR, RO light red; HH, HO dark red; HR pink; OO green. Large light-red × large dark-red. F₁ = ' + res.N + ', of which ' + Math.round(res.hint) + ' are small and green. ' + (res.kind === 'cnt' ? 'How many are ' + bigW(res.want[0]) + ', ' + cn[res.want[1]] + '?' : 'What % of large-lidded plants are ' + cn[res.want[1]] + '?'));
    const sol = L(lang, 'Kichik yashil ulushi: ' + Math.round(res.hint) + ' / ' + res.N + ' = ' + fd(res.hint / res.N, 5) + '; Bu faqat ota-onalar ' + res.P1.join('') + ' × ' + res.P2.join('') + ' va ' + res.c1.join('') + ' × ' + res.c2.join('') + ' bo‘lganda chiqadi; Pennet katagidan kerakli sinf: ' + res.ans,
      'Доля мелких зелёных ' + fd(res.hint / res.N, 5) + ' → родители ' + res.P1.join('') + res.c1.join('') + ' × ' + res.P2.join('') + res.c2.join('') + '; ответ ' + res.ans, 'Small green share ' + fd(res.hint / res.N, 5) + ' → parents ' + res.P1.join('') + res.c1.join('') + ' × ' + res.P2.join('') + res.c2.join('') + '; answer ' + res.ans);
    const nAns = parseFloat(String(res.ans).replace(',', '.'));
    const w = res.kind === 'cnt' ? [Math.round(res.N * 9 / 64), Math.round(res.N * 3 / 16), Math.round(nAns * 2), Math.round(nAns / 2), Math.round(res.hint)].map(S) : [pc(50), pc(12.5), pc(75), pc(nAns / 2), pc(33.33)];
    return withMeta(Q(q, res.ans, uniqS(w, res.ans), L(lang, 'Avval ota-ona genotiplarini toping', 'Сначала найдите генотипы родителей', 'Find the parents first'), '', sol),
      { type: 'nep', P1: res.P1, P2: res.P2, c1: res.c1, c2: res.c2, N: res.N, want: res.want, kind: res.kind, ans: res.ans });
  }
  function g922(lang) { // toj shakli (A_B_ yong'oqsimon...) + letal D (DD nobud)
    const P1 = pick([['A', 'a', 'B', 'b'], ['A', 'a', 'B', 'B'], ['A', 'A', 'B', 'b']]), P2 = pick([['a', 'a', 'B', 'b'], ['A', 'a', 'b', 'b'], ['A', 'a', 'B', 'b'], ['a', 'a', 'b', 'b']]);
    const comb = (ka, kb) => (ka.indexOf('A') >= 0 ? (kb.indexOf('B') >= 0 ? 'y' : 'g') : (kb.indexOf('B') >= 0 ? 'n' : 'o'));
    const want = pick([['y', 'long'], ['g', 'any'], ['n', 'any'], ['o', 'short'], ['y', 'short']]);
    const a = mono([P1[0], P1[1]], [P2[0], P2[1]]), b = mono([P1[2], P1[3]], [P2[2], P2[3]]), dd = mono(['D', 'd'], ['D', 'd']);
    let alive = 0, pw = 0; let combP = 0;
    Object.keys(a).forEach((ka) => Object.keys(b).forEach((kb) => Object.keys(dd).forEach((kd) => { if (kd === 'DD') return; const v = a[ka] * b[kb] * dd[kd]; alive += v; const cm = comb(ka, kb) === want[0]; if (cm) combP += v; if (cm && (want[1] === 'any' || (want[1] === 'long' ? kd === 'dd' : kd === 'Dd'))) pw += v; })));
    const kind = want[1] === 'long' ? 'within' : 'all';
    const val = kind === 'within' ? pw / combP * 100 : pw / alive * 100; if (!isFinite(val) || val === 0) return g922(lang);
    const ans = pc(val);
    const cn = { y: L(lang, 'yong‘oqsimon', 'ореховидный', 'walnut'), g: L(lang, 'gulsimon', 'розовидный', 'rose'), n: L(lang, 'no‘xatsimon', 'гороховидный', 'pea'), o: L(lang, 'oddiy', 'простой', 'single') };
    const gt = (p) => p.join('').replace(/(.)(.)(.)(.)/, '$1$2$3$4');
    const q = L(lang, 'Tovuqlarda toj shakli: A_B_ — yong‘oqsimon, A_bb — gulsimon, aaB_ — no‘xatsimon, aabb — oddiy. D geni tumshuqni qisqa qiladi; DD jo‘jalar tuxumdan chiqolmay nobud bo‘ladi, dd — uzun tumshuq. ' + gt(P1) + 'Dd tovuq ' + gt(P2) + 'Dd xo‘roz bilan chatishtirildi. ' + (kind === 'within' ? cn[want[0]] + ' tojli jo‘jalarning necha foizi uzun tumshuqli?' : 'Tirik jo‘jalarning necha foizi ' + cn[want[0]] + ' tojli' + (want[1] === 'short' ? ', qisqa tumshuqli' : '') + '?'),
      'Форма гребня: A_B_ — ореховидный, A_bb — розовидный, aaB_ — гороховидный, aabb — простой. D — короткий клюв, DD гибнут, dd — длинный. Курица ' + gt(P1) + 'Dd × петух ' + gt(P2) + 'Dd. ' + (kind === 'within' ? 'Какой % цыплят с гребнем «' + cn[want[0]] + '» имеет длинный клюв?' : 'Какой % живых цыплят — «' + cn[want[0]] + '»' + (want[1] === 'short' ? ', короткий клюв' : '') + '?'),
      'Comb: A_B_ walnut, A_bb rose, aaB_ pea, aabb single. D short beak; DD die in the egg; dd long beak. Hen ' + gt(P1) + 'Dd × rooster ' + gt(P2) + 'Dd. ' + (kind === 'within' ? 'What % of ' + cn[want[0]] + '-combed chicks have long beaks?' : 'What % of live chicks are ' + cn[want[0]] + (want[1] === 'short' ? ' with short beaks' : '') + '?'));
    const sol = L(lang, 'Toj: ' + gt(P1) + ' × ' + gt(P2) + ' → ' + cn[want[0]] + ' ulushi Pennet katagidan; D: Dd × Dd → DD (nobud), Dd 2/3, dd 1/3 (tiriklar ichida); Javob: ' + ans, 'Гребень по решётке; D среди живых: Dd 2/3, dd 1/3; ответ ' + ans, 'Comb from the Punnett square; D among survivors: Dd 2/3, dd 1/3; answer ' + ans);
    return withMeta(Q(q, ans, uniqS([pc(25), pc(33.33), pc(66.67), pc(val * 0.75), pc(val * 1.5), pc(18.75), pc(37.5)], ans), '', '', sol), { type: 'comb', P1, P2, want, kind, ans });
  }
  function g923(lang) { // Bombey + chala dominantlik (soch)
    const w = pick([['B', 'i', 'A', 'i'], ['B', 'i', 'A', 'B'], ['A', 'i', 'B', 'i'], ['A', 'B', 'A', 'i']]);
    const hh = pick([['H', 'h', 'H', 'h'], ['H', 'h', 'H', 'H'], ['H', 'h', 'h', 'h']]); const ss = pick([['S', 's', 'S', 's'], ['S', 's', 'S', 'S'], ['S', 'S', 's', 's']]);
    const grp = (g, h) => { if (h === 'hh') return 'I'; const s = g.split('').sort().join(''); if (s === 'ii') return 'I'; if (s === 'AA' || s === 'Ai') return 'II'; if (s === 'BB' || s === 'Bi') return 'III'; return 'IV'; };
    const ga = mono([w[0], w[1]], [w[2], w[3]]), gh = mono([hh[0], hh[1]], [hh[2], hh[3]]), gs = mono([ss[0], ss[1]], [ss[2], ss[3]]);
    const kind = pick(['grpWave', 'diffIIV', 'grp']); const G = pick(['I', 'II', 'III', 'IV']);
    let pG = 0, pGW = 0, pI = 0, pIV = 0;
    Object.keys(ga).forEach((ka) => Object.keys(gh).forEach((kh) => Object.keys(gs).forEach((ks) => { const v = ga[ka] * gh[kh] * gs[ks]; const g = grp(ka, kh); if (g === G) { pG += v; if (ks === 'Ss') pGW += v; } if (g === 'I') pI += v; if (g === 'IV') pIV += v; })));
    let ans, ask;
    if (kind === 'grpWave') { if (!pG) return g923(lang); ans = pc(pGW / pG * 100); ask = L(lang, G + ' qon guruhli farzandlarning necha foizi to‘lqinsimon sochli?', 'Какой % детей с ' + G + ' группой имеет волнистые волосы?', 'What % of group-' + G + ' children have wavy hair?'); }
    else if (kind === 'diffIIV') { ans = pc(Math.abs(pI - pIV) * 100); ask = L(lang, 'I (universal donor) va IV (universal retsipiyent) qon guruhli farzandlar ulushi necha foizga farq qiladi?', 'На сколько % различаются доли детей с I и IV группами?', 'By how many % do group I and group IV children differ?'); }
    else { ans = pc(pG * 100); ask = L(lang, G + ' qon guruhli farzandlar necha foiz?', 'Какой % детей с ' + G + ' группой?', 'What % of children have group ' + G + '?'); }
    const gName = (a, b) => 'I' + (a === 'i' ? '⁰' : a === 'A' ? 'ᴬ' : 'ᴮ') + 'I' + (b === 'i' ? '⁰' : b === 'A' ? 'ᴬ' : 'ᴮ');
    const q = L(lang, 'Bombey fenomeni: hh genotipda qon guruhi genlari namoyon bo‘lmaydi (I guruh). Sochning jingalakligi (SS) silliqligi (ss) ustidan chala dominant, Ss — to‘lqinsimon. Ayol: ' + gName(w[0], w[1]) + ' ' + hh[0] + hh[1] + ' ' + ss[0] + ss[1] + '; erkak: ' + gName(w[2], w[3]) + ' ' + hh[2] + hh[3] + ' ' + ss[2] + ss[3] + '. ' + ask,
      'Бомбейский феномен: при hh группа крови I. Курчавые волосы (SS) неполностью доминируют, Ss — волнистые. Жена: ' + gName(w[0], w[1]) + ' ' + hh[0] + hh[1] + ' ' + ss[0] + ss[1] + '; муж: ' + gName(w[2], w[3]) + ' ' + hh[2] + hh[3] + ' ' + ss[2] + ss[3] + '. ' + ask,
      'Bombay phenomenon: hh shows group I. Curly hair (SS) is incompletely dominant, Ss wavy. Wife: ' + gName(w[0], w[1]) + ' ' + hh[0] + hh[1] + ' ' + ss[0] + ss[1] + '; husband: ' + gName(w[2], w[3]) + ' ' + hh[2] + hh[3] + ' ' + ss[2] + ss[3] + '. ' + ask);
    const sol = L(lang, 'Qon guruhi va H genini birga hisoblang: hh bo‘lsa — I guruh; Soch: ' + ss[0] + ss[1] + ' × ' + ss[2] + ss[3] + ' → Ss ulushi ' + fd((gs.Ss || 0) * 100) + '%; Javob: ' + ans, 'hh → I группа; Ss = ' + fd((gs.Ss || 0) * 100) + '%; ответ ' + ans, 'hh → group I; Ss = ' + fd((gs.Ss || 0) * 100) + '%; answer ' + ans);
    return withMeta(Q(q, ans, uniqS([pc(25), pc(50), pc(18.75), pc(37.5), pc(12.5), pc(6.25), pc(43.75)], ans), '', '', sol), { type: 'bomb', w, hh, ss, kind, G, ans });
  }

  // =====================================================================
  // BANKKA QO'SHISH
  // =====================================================================
  const LV = (level, title, summary, stages) => ({ level, title, summary, stages });
  B.chapters.push({
    id: 8,
    title: TT('8-bob. Krossingover: milliy sertifikat darajasi', 'Глава 8. Кроссинговер: уровень нацсертификата', 'Chapter 8. Crossing over: national certificate level'),
    summary: TT('Ikki va uch nuqtali birikish, qo‘sh krossingover, xarita, interferensiya, odamda birikish', 'Двух- и трёхточечное сцепление, двойной кроссинговер, карты, интерференция', 'Two- and three-point linkage, double crossovers, maps, interference'),
    levels: [
      LV(1, TT('Ikki birikkan gen', 'Два сцепленных гена', 'Two linked genes'), TT('Tahliliy chatishtirish, F₂, cis × trans, faqat urg‘ochida krossingover', 'Анализирующее, F₂, cis × trans', 'Test-cross, F₂, cis × trans'), [
        M('8.1.1', TT('Tahliliy chatishtirish: sinf soni', 'Анализирующее: число в классе', 'Test-cross: class count'), 'krossover gameta = r/2', g811),
        M('8.1.2', TT('Avlod sonlaridan krossingover %', 'Процент кроссинговера по потомкам', 'Crossover % from offspring'), 'r = rekombinantlar / N', g812),
        M('8.1.3', TT('Masofa 50 M dan katta bo‘lsa', 'Расстояние больше 50 М', 'Distance over 50 cM'), 'r ≤ 50%', g813),
        M('8.1.4', TT('F₂: retsessiv ulushdan r va genotiplar', 'F₂: r по доле рецессивов', 'F₂: r from recessive share'), 'aabb = ((1 − r)/2)²', g814),
        M('8.1.5', TT('Nokrossover ulushidan krossingover', 'r по доле некроссоверов', 'r from non-crossover share'), 'nokrossover = (1 − r)²', g815),
        M('8.1.6', TT('Cis × trans digeterozigotalar', 'Цис × транс дигетерозиготы', 'Cis × trans dihybrids'), '(1 − r)² · N → r → Pennet', g816),
        M('8.1.7', TT('Krossingover faqat urg‘ochida', 'Кроссинговер только у самок', 'Crossing over only in females'), 'erkak: 2 gameta', g817)
      ]),
      LV(2, TT('Genetik xarita', 'Генетическая карта', 'Genetic map'), TT('Juft masofalar, gametalar foizi, interferensiya', 'Пары расстояний, доли гамет, интерференция', 'Pairwise distances, gamete shares, interference'), [
        M('8.2.1', TT('Juft masofalardan xarita', 'Карта по парным расстояниям', 'Map from pairwise distances'), 'genlar bitta chiziqda', g821),
        M('8.2.2', TT('Gametalar foizidan masofa', 'Расстояние по долям гамет', 'Distance from gamete shares'), 'yakka + qo‘sh', g822),
        M('8.2.3', TT('Yakka va qo‘sh krossingoverdan masofa', 'Расстояние по одиночным и двойным', 'Distance from singles and doubles'), 'chetki = s₁ + s₂ + 2q', g823),
        M('8.2.4', TT('Nazariy qo‘sh, koinsidensiya, interferensiya', 'Теор. двойной, коинциденция, интерференция', 'Theoretical double, coincidence, interference'), 'C = amaliy / (r₁·r₂)', g824)
      ]),
      LV(3, TT('Uch nuqtali tahliliy chatishtirish (jadval)', 'Трёхточечное анализирующее (таблица)', 'Three-point test-cross (table)'), TT('Jadvaldan tartib, masofa, qo‘sh krossingover', 'Порядок, расстояния, двойные по таблице', 'Order, distances, doubles from a table'), [
        M('8.3.1', TT('Jadvaldan qo‘sh krossingover', 'Двойной кроссинговер по таблице', 'Double crossover from a table'), 'eng kam ikki sinf', g831),
        M('8.3.2', TT('Genlar tartibi', 'Порядок генов', 'Gene order'), 'qo‘shda o‘rtadagi gen almashadi', g832),
        M('8.3.3', TT('Jadvaldan masofa', 'Расстояние по таблице', 'Distance from a table'), '(yakka + qo‘sh) / N', g833),
        M('8.3.4', TT('Jadvaldan koinsidensiya va interferensiya', 'Коинциденция и интерференция по таблице', 'Coincidence and interference from a table'), 'C = q / (r₁·r₂)', g834),
        M('8.3.5', TT('Trigeterozigota genotipi (faza)', 'Генотип тригетерозиготы (фаза)', 'Triheterozygote genotype (phase)'), 'krossoversiz sinflar', g835)
      ]),
      LV(4, TT('Trigeterozigota: masofadan son', 'Тригетерозигота: от расстояний к числам', 'Triheterozygote: numbers from distances'), TT('Tahliliy chatishtirishda sinflar soni', 'Число потомков в классах', 'Class counts in a test-cross'), [
        M('8.4.1', TT('Nokrossover formalar soni', 'Число некроссоверов', 'Number of non-crossovers'), '100 − r₁ − r₂ + q', g841),
        M('8.4.2', TT('Bir sinf sonidan boshqa sinf', 'От одного класса к другому', 'From one class to another'), 'N = son / ulush', g842),
        M('8.4.3', TT('Fenotip sinfi soni (faza bilan)', 'Число фенотипа (с фазой)', 'Phenotype count (with phase)'), 'faza → gametalar', g843),
        M('8.4.4', TT('Ota-onaga o‘xshash va interferensiya', 'Родительские классы и интерференция', 'Parental classes and interference'), 'I = 1 − C', g844)
      ]),
      LV(5, TT('Trigeterozigota × trigeterozigota', 'Тригетерозигота × тригетерозигота', 'Triheterozygote × triheterozygote'), TT('O‘z-o‘zidan changlanish va har xil fazalar', 'Самоопыление и разные фазы', 'Selfing and different phases'), [
        M('8.5.1', TT('O‘z-o‘zidan changlanish', 'Самоопыление', 'Selfing'), 'gametalar² → Pennet', g851),
        M('8.5.2', TT('Har xil fazadagi trigeterozigotalar', 'Тригетерозиготы в разных фазах', 'Triheterozygotes in different phases'), 'ikki xil gameta to‘plami', g852)
      ]),
      LV(6, TT('Ikki birikish guruhi va mustaqil gen', 'Две группы сцепления и независимый ген', 'Two linkage groups and an independent gene'), TT('To‘rt gen va birikkan + mustaqil', 'Четыре гена; сцепленные + независимый', 'Four genes; linked + independent'), [
        M('8.6.1', TT('Ikki juft birikkan gen (4 gen)', 'Две пары сцепленных генов', 'Two linked pairs (4 genes)'), 'P(A–B) × P(C–D)', g861),
        M('8.6.2', TT('Birikkan juftlik + mustaqil gen', 'Сцепленная пара + независимый ген', 'Linked pair + independent gene'), 'ko‘paytirish qoidasi', g862)
      ]),
      LV(7, TT('Odamda birikish', 'Сцепление у человека', 'Linkage in humans'), TT('X-xromosomadagi ikki gen, qon guruhi bilan birikish', 'Два гена в X, сцепление с группой крови', 'Two X-linked genes, linkage with ABO'), [
        M('8.7.1', TT('X-xromosomadagi ikki gen', 'Два гена в X-хромосоме', 'Two X-linked genes'), 'ayol fazasi — ota-onasidan', g871),
        M('8.7.2', TT('Tirnoq displaziyasi + qon guruhi', 'Дисплазия ногтей + группа крови', 'Nail-patella + blood group'), 'birikkan gametalar', g872)
      ]),
      LV(8, TT('Murakkab: birikish + letal + X (yozma ish 42)', 'Сложные: сцепление + летальность + X', 'Complex: linkage + lethal + X'), TT('Yozma ish 42-topshiriq uslubida', 'В стиле задания 42', 'Written task 42 style'), [
        M('8.8.1', TT('Birikish + letal gen + modifikator', 'Сцепление + летальный ген + модификатор', 'Linkage + lethal + modifier'), 'tiriklar ichida ulush', g881),
        M('8.8.2', TT('Uch birikkan gen + X-gen', 'Три сцепленных гена + X-ген', 'Three linked genes + X gene'), 'q = C × r₁ × r₂', g882)
      ])
    ]
  });
  B.chapters.push({
    id: 9,
    title: TT('9-bob. Poliploidiya va yozma ish 41 uslubi', 'Глава 9. Полиплоидия и задание 41', 'Chapter 9. Polyploidy and written task 41'),
    summary: TT('Tetra-, tri-, geksaploid gametalari; ko‘p allellik, letal gen va Bombey bilan aralash masalalar', 'Гаметы полиплоидов; множественные аллели, летальность, Бомбей', 'Polyploid gametes; multiple alleles, lethality, Bombay'),
    levels: [
      LV(1, TT('Poliploidiya', 'Полиплоидия', 'Polyploidy'), TT('Gametalar, nisbatlar va sonlar', 'Гаметы, расщепления и числа', 'Gametes, ratios and counts'), [
        M('9.1.1', TT('Tetraploid gametalari', 'Гаметы тетраплоида', 'Tetraploid gametes'), 'C(4,2) = 6', g911),
        M('9.1.2', TT('Tetraploid × tetraploid', 'Тетраплоид × тетраплоид', 'Tetraploid × tetraploid'), 'aa gametalar ko‘paytmasi', g912),
        M('9.1.3', TT('Triploid o‘z-o‘zidan changlanishi', 'Самоопыление триплоида', 'Selfing a triploid'), 'n va 2n gametalar', g913),
        M('9.1.4', TT('Geksaploid: 399 : 1 va boshqalar', 'Гексаплоид', 'Hexaploid'), 'C(6,3) = 20', g914),
        M('9.1.5', TT('Har xil ploidli o‘simliklar', 'Разная плоидность', 'Different ploidy'), 'retsessiv gametalar ko‘paytmasi', g915),
        M('9.1.6', TT('Kumulyativ ta’sir + tetraploid', 'Кумулятивное действие + тетраплоид', 'Cumulative effect + tetraploid'), 'dominant allellar soni', g916)
      ]),
      LV(2, TT('Yozma ish 41 uslubi: genlarning o‘zaro ta’siri', 'Задание 41: взаимодействие генов', 'Task 41: gene interaction'), TT('Komplementarlik + ko‘p allel, letal gen, Bombey', 'Комплементарность + множественные аллели, летальность, Бомбей', 'Complementation + multiple alleles, lethality, Bombay'), [
        M('9.2.1', TT('Komplementarlik + ko‘p allel (kodominant)', 'Комплементарность + множественные аллели', 'Complementation + multiple alleles'), 'nisbatdan ota-onani topish', g921),
        M('9.2.2', TT('Toj shakli + letal gen', 'Форма гребня + летальный ген', 'Comb shape + lethal gene'), 'DD nobud → 2/3 : 1/3', g922),
        M('9.2.3', TT('Bombey fenomeni + chala dominantlik', 'Бомбейский феномен + неполное доминирование', 'Bombay + incomplete dominance'), 'hh → I guruh', g923)
      ])
    ]
  });
  B.chapters.forEach((ch) => ch.levels.forEach((lv) => lv.stages.forEach((st) => { st.chapter = ch.id; st.level = lv.level; if (B.allStages.indexOf(st) < 0) B.allStages.push(st); })));
  B._ext3 = true;
  B._ext3calc = { gametes, cross, prob, polyGam, polyCross };
})(typeof window !== 'undefined' ? window : globalThis);
