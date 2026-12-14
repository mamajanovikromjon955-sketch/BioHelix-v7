// ============================================================================
// BIOHELIX V9.0 — "GENETIKA" MASALA SHABLONLARI (mavzu -> daraja -> bosqich)
// Yadro: genotip normallashtirish, gametalar, Pennet katagi, fenotip sxemalari,
// bosqichlar (gameta / Pennet / matnli test) va 1-bob yakuniy imtihon matritsasi.
// Javob doim dasturiy hisoblanadi (qo'lda yozilgan javob yo'q).
// ============================================================================
(function (root) {
  'use strict';

  // ---------- umumiy yordamchilar ----------
  const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const L = (lang, uz, ru, en) => (lang === 'ru' ? (ru || uz) : lang === 'en' ? (en || uz) : uz);
  const fmt = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const SUP = { H: 'ᴴ', h: 'ʰ', D: 'ᴰ', d: 'ᵈ', A: 'ᴬ', a: 'ᵃ', B: 'ᴮ', b: 'ᵇ' };

  // ---------- allel belgilari (tokenlar) ----------
  // 'A','a','B','b'... ; 'X^H','X^h','Y' ; 'I^A','I^B','i'
  const tokOf = (s) => String(s).match(/X\^[A-Za-z]|I\^[AB]|Y|[A-Za-z]/g) || [];
  const plain = (t) => (t[1] === '^' ? t[0] + (SUP[t[2]] || '^' + t[2]) : t);
  const html = (t) => (t[1] === '^' ? t[0] + '<sup>' + t[2] + '</sup>' : t);
  const plainStr = (toks) => toks.map(plain).join('');
  const htmlStr = (toks) => toks.map(html).join('');
  function keyOf(t) { if (t === 'i' || t === 'I^A' || t === 'I^B') return 'I'; if (t === 'Y' || t.indexOf('X^') === 0) return 'S'; return t.toUpperCase(); }
  function rankOf(t) { if (t === 'I^A') return 0; if (t === 'I^B') return 1; if (t === 'i') return 2; if (t === 'Y') return 9; const c = t[t.length - 1]; return c === c.toUpperCase() ? 0 : 1; }
  function groupBy(tokens) { const g = {}; tokens.forEach((t) => { (g[keyOf(t)] = g[keyOf(t)] || []).push(t); }); return g; }
  function orderOf() {
    const ks = [];
    Array.prototype.slice.call(arguments).forEach((g) => g.forEach((t) => { const k = keyOf(t); if (ks.indexOf(k) < 0) ks.push(k); }));
    if (ks.indexOf('S') >= 0) { ks.splice(ks.indexOf('S'), 1); ks.push('S'); }
    return ks;
  }
  // Tartibga qaramasdan to'g'ri qabul qilish: aA = Aa, BbAa = AaBb
  function canonTokens(tokens, order) {
    const g = groupBy(tokens);
    const keys = order.concat(Object.keys(g).filter((k) => order.indexOf(k) < 0).sort());
    let out = [];
    keys.forEach((k) => { out = out.concat((g[k] || []).slice().sort((a, b) => rankOf(a) - rankOf(b))); });
    return out;
  }
  const canon = (tokens, order) => canonTokens(tokens, order).join(' ');
  function gametesOf(tokens, order) {
    const g = groupBy(tokens);
    let res = [[]];
    order.forEach((k) => {
      const al = Array.from(new Set(g[k] || [])).sort((a, b) => rankOf(a) - rankOf(b));
      const nx = []; res.forEach((r) => al.forEach((a) => nx.push(r.concat([a])))); res = nx;
    });
    return res;
  }
  function crossOf(father, mother, order) {
    const cols = gametesOf(father, order), rows = gametesOf(mother, order);
    const cells = rows.map((r) => cols.map((c) => canonTokens(r.concat(c), order)));
    return { rows, cols, cells };
  }
  function keypadFor(order, tokens) {
    const out = [];
    order.forEach((k) => {
      if (k === 'I') out.push('I^A', 'I^B', 'i');
      else if (k === 'S') {
        const xs = Array.from(new Set(tokens.filter((t) => t.indexOf('X^') === 0).map((t) => t[2].toUpperCase())));
        xs.forEach((c) => out.push('X^' + c, 'X^' + c.toLowerCase()));
        out.push('Y');
      } else out.push(k, k.toLowerCase());
    });
    return out;
  }

  // ---------- fenotip sxemalari ----------
  const domCount = (toks, k) => toks.filter((t) => keyOf(t) === k && rankOf(t) === 0).length;
  function sexIdx(toks) { // 0 qiz sog'lom, 1 qiz kasal, 2 o'g'il sog'lom, 3 o'g'il kasal
    const female = toks.indexOf('Y') < 0;
    const healthy = toks.some((t) => t.indexOf('X^') === 0 && rankOf(t) === 0);
    return (female ? 0 : 2) + (healthy ? 0 : 1);
  }
  const SEXLAB = [['qiz, sog‘lom', 'девочка, здорова', 'girl, healthy'], ['qiz, kasal', 'девочка, больна', 'girl, affected'],
    ['o‘g‘il, sog‘lom', 'мальчик, здоров', 'boy, healthy'], ['o‘g‘il, kasal', 'мальчик, болен', 'boy, affected']];
  const triLab = (i) => 'A' + ((i & 4) ? 'a' : '_') + 'B' + ((i & 2) ? 'b' : '_') + 'C' + ((i & 1) ? 'c' : '_');
  const triName = (i) => ((i & 4) ? 'aa' : 'A_') + ((i & 2) ? 'bb' : 'B_') + ((i & 1) ? 'cc' : 'C_');
  const SCH = {
    mono: { classes: ['A_', 'aa'], f: (t) => (domCount(t, 'A') ? 0 : 1) },
    inc1: { classes: ['AA', 'Aa', 'aa'], f: (t) => 2 - domCount(t, 'A') },
    di: { classes: ['A_B_', 'A_bb', 'aaB_', 'aabb'], f: (t) => (domCount(t, 'A') ? 0 : 2) + (domCount(t, 'B') ? 0 : 1) },
    tri: { classes: [0, 1, 2, 3, 4, 5, 6, 7].map(triName), f: (t) => (domCount(t, 'A') ? 0 : 4) + (domCount(t, 'B') ? 0 : 2) + (domCount(t, 'C') ? 0 : 1) },
    blood: { classes: ['I (0)', 'II (A)', 'III (B)', 'IV (AB)'], f: (t) => { const a = t.indexOf('I^A') >= 0, b = t.indexOf('I^B') >= 0; return a && b ? 3 : a ? 1 : b ? 2 : 0; } },
    c97: { classes: ['A_B_', 'A_bb + aaB_ + aabb'], f: (t) => (domCount(t, 'A') && domCount(t, 'B') ? 0 : 1) },
    c961: { classes: ['A_B_', 'A_bb + aaB_', 'aabb'], f: (t) => { const a = domCount(t, 'A') > 0, b = domCount(t, 'B') > 0; return a && b ? 0 : (!a && !b ? 2 : 1); } },
    e934: { classes: ['A_B_', 'aaB_', 'A_bb + aabb'], f: (t) => (!domCount(t, 'B') ? 2 : domCount(t, 'A') ? 0 : 1) },
    e1231: { classes: ['A_B_ + A_bb', 'aaB_', 'aabb'], f: (t) => (domCount(t, 'A') ? 0 : domCount(t, 'B') ? 1 : 2) },
    e133: { classes: ['A_B_ + A_bb + aabb', 'aaB_'], f: (t) => (!domCount(t, 'A') && domCount(t, 'B') ? 1 : 0) },
    p151: { classes: ['A_B_ + A_bb + aaB_', 'aabb'], f: (t) => (domCount(t, 'A') + domCount(t, 'B') ? 0 : 1) },
    pcum: { classes: ['4 ta dominant', '3 ta', '2 ta', '1 ta', '0 ta'], f: (t) => 4 - domCount(t, 'A') - domCount(t, 'B') },
    sex1: { classes: SEXLAB.map((x) => x[0]), lab: SEXLAB, f: sexIdx },
    sexAuto: { classes: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ((i < 4) ? 'A_ ' : 'aa ') + SEXLAB[i % 4][0]),
      lab: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [((i < 4) ? 'A_ ' : 'aa ') + SEXLAB[i % 4][0], ((i < 4) ? 'A_ ' : 'aa ') + SEXLAB[i % 4][1], ((i < 4) ? 'A_ ' : 'aa ') + SEXLAB[i % 4][2]]),
      f: (t) => (domCount(t, 'A') ? 0 : 4) + sexIdx(t) }
  };
  const clsLabel = (sch, i, lang) => (SCH[sch].lab ? L(lang, SCH[sch].lab[i][0], SCH[sch].lab[i][1], SCH[sch].lab[i][2]) : SCH[sch].classes[i]);
  function countsOf(sch, cells) {
    const c = SCH[sch].classes.map(() => 0);
    cells.forEach((row) => row.forEach((t) => { c[SCH[sch].f(t)]++; }));
    return c;
  }
  function ratioOf(counts, keep) {
    let nz = counts.filter((x) => x > 0);
    if (!keep) nz = nz.slice().sort((a, b) => b - a);
    const g = nz.reduce((a, b) => gcd(a, b), 0) || 1;
    return nz.map((x) => x / g).join(' : ');
  }
  const RATIO_LIB = ['3 : 1', '1 : 2 : 1', '1 : 1', '9 : 3 : 3 : 1', '1 : 1 : 1 : 1', '3 : 3 : 1 : 1', '9 : 7', '9 : 6 : 1', '9 : 4 : 3', '12 : 3 : 1', '13 : 3', '15 : 1', '1 : 4 : 6 : 4 : 1', '6 : 3 : 3 : 2 : 1 : 1', '2 : 1 : 1'];
  const sig = (r) => r.split(' : ').map(Number).sort((a, b) => a - b).join(',');

  // ---------- variantlar yig'ish ----------
  function buildOpts(correct, distract) {
    const u = [String(correct)];
    shuffle(distract).forEach((d) => { d = String(d); if (d && u.indexOf(d) < 0 && u.length < 4) u.push(d); });
    let p = 1;
    while (u.length < 4) { const f = String(correct).replace(/(\d+)/, (m) => String(parseInt(m, 10) + p * 7)); u.push(u.indexOf(f) < 0 ? f : String(correct) + ' (' + p + ')'); p++; }
    const idx = shuffle([0, 1, 2, 3]);
    return { options: idx.map((i) => u[i]), correctIndex: idx.indexOf(0) };
  }
  function Q(problemText, correct, distract, hint1, hint2, fullSolution) {
    const o = buildOpts(correct, distract);
    return { problemText, options: o.options, correctIndex: o.correctIndex, hint1: hint1 || '', hint2: hint2 || '', fullSolution: fullSolution || '' };
  }
  const numD = (c, s) => [c + s, c - s, c * 2, Math.round(c / 2), c + 2 * s, c - 2 * s].filter((x) => x > 0 && x !== c);
  const ratioD = (c) => RATIO_LIB.filter((r) => sig(r) !== sig(c) && !(c === '1 : 2 : 1' && r === '2 : 1 : 1'));

  // ---------- Pennet topshirig'i (jadval + yakuniy savol) ----------
  function punnettQuestion(sch, order, cr, qtype, lang, hideTarget) {
    const total = cr.rows.length * cr.cols.length;
    const counts = countsOf(sch, cr.cells);
    if (qtype === 'pheno') {
      const r = ratioOf(counts, sch === 'inc1' || sch === 'pcum');
      return Q(L(lang, 'Avlodda fenotipik nisbat qanday?', 'Каково расщепление по фенотипу?', 'What is the phenotype ratio?'), r, ratioD(r),
        L(lang, 'Fenotip sinflarini sanang: ' + SCH[sch].classes.map((c, i) => c + ' = ' + counts[i]).join('; '), 'Посчитайте классы.', 'Count the phenotype classes.'), '',
        SCH[sch].classes.map((c, i) => c + ' = ' + counts[i]).join('; ') + ' → ' + r);
    }
    if (qtype === 'pct') {
      const cand = counts.map((c, i) => i).filter((i) => counts[i] > 0);
      const i = pick(cand);
      const p = counts[i] * 100 / total;
      const lib = [6.25, 12.5, 18.75, 25, 37.5, 50, 56.25, 75, 100, 0].filter((x) => x !== p);
      const lab = clsLabel(sch, i, lang);
      return Q(L(lang, '«' + lab + '» fenotipli avlod necha foizni tashkil etadi?', 'Сколько процентов потомков имеют фенотип «' + lab + '»?', 'What percent of offspring show «' + lab + '»?'),
        fmt(p) + '%', lib.map((x) => fmt(x) + '%'), L(lang, 'Foiz = (sinf kataklari / jami kataklar) × 100%', 'Доля = (клетки класса / все клетки) × 100%', 'Share = class cells / all cells × 100%'), '',
        counts[i] + ' / ' + total + ' = ' + fmt(p) + '%');
    }
    // 'count': aniq genotip katagi soni
    const map = {};
    cr.cells.forEach((row) => row.forEach((t) => { const k = plainStr(t); map[k] = (map[k] || 0) + 1; }));
    let keys = Object.keys(map);
    let target = pick(keys);
    if (hideTarget) { const rec = keys.filter((k) => k === k.toLowerCase()); if (rec.length) target = rec[0]; }
    const c = map[target];
    return Q(L(lang, 'Jadvalda «' + target + '» genotipli nechta katak bor?', 'Сколько клеток с генотипом «' + target + '» в таблице?', 'How many cells have genotype «' + target + '»?'),
      String(c), numD(c, 1).map(String), L(lang, 'Jadvaldagi mos kataklarni sanang.', 'Посчитайте нужные клетки.', 'Count the matching cells.'), '',
      target + ' — ' + c + ' / ' + total);
  }

  function gridText(cr) {
    return cr.cells.map((row) => row.map(plainStr).join(' | ')).join('\n');
  }

  // ---------- bosqich yaratuvchilar ----------
  function applyRand(tokens) { // harflarni almashtirish (A,B,C -> boshqa harflar)
    const pool = shuffle(['A', 'B', 'C', 'D', 'E', 'F']);
    const map = {}; let n = 0;
    return tokens.map((t) => { const k = t.toUpperCase(); if (!map[k]) map[k] = pool[n++]; return rankOf(t) === 0 ? map[k] : map[k].toLowerCase(); });
  }

  function linkedNote(lang, g) { return g; }

  function gameteTask(def, lang, forced) {
    let tokens = tokOf(forced || pick(def.genos));
    if (def.rand && !forced) tokens = applyRand(tokens);
    const order = orderOf(tokens);
    const gs = gametesOf(tokens, order);
    const task = { kind: 'gamete', genotype: tokens, order, keys: keypadFor(order, tokens), expected: gs.map((g) => canon(g, order)), expectedG: gs, def };
    if (def.linked) {
      const rf = pick([8, 12, 16, 20, 24]); const cis = Math.random() < 0.5;
      const gA = cis ? ['A', 'B'] : ['A', 'b'];
      const non = cis ? [['A', 'B'], ['a', 'b']] : [['A', 'b'], ['a', 'B']];
      const cro = cis ? [['A', 'b'], ['a', 'B']] : [['A', 'B'], ['a', 'b']];
      task.genotype = tokOf('AaBb'); task.order = ['A', 'B']; task.keys = ['A', 'a', 'B', 'b'];
      task.expectedG = non.concat(cro); task.expected = task.expectedG.map((g) => canon(g, task.order));
      task.linkText = (cis ? 'AB//ab' : 'Ab//aB') + ', ' + L(lang, 'krossingover ', 'кроссинговер ', 'crossing over ') + rf + '%';
      const t = pick(cis ? ['AB', 'ab', 'Ab', 'aB'] : ['Ab', 'aB', 'AB', 'ab']); const isNon = non.some((g) => g.join('') === t);
      const val = isNon ? (100 - rf) / 2 : rf / 2;
      task.question = Q(L(lang, '«' + t + '» gametasi necha foiz hosil bo‘ladi?', 'Сколько % гамет «' + t + '»?', 'What % of gametes are «' + t + '»?'), fmt(val) + '%',
        [fmt((100 - rf) / 2) + '%', fmt(rf / 2) + '%', fmt(rf) + '%', fmt(100 - rf) + '%', '25%'],
        L(lang, 'Krossoversiz gameta = (100 − k)/2, krossoverli = k/2', 'Некроссоверная = (100−k)/2, кроссоверная = k/2', 'Non-crossover = (100−k)/2, crossover = k/2'), '', t + ' = ' + fmt(val) + '%');
    }
    task.title = def.title;
    task.solution = L(lang, 'Gametalar: ', 'Гаметы: ', 'Gametes: ') + task.expectedG.map(plainStr).join(', ') + '  (2^' + Math.round(Math.log(task.expectedG.length) / Math.LN2) + ' = ' + task.expectedG.length + ')';
    return task;
  }

  function punnettTask(def, lang, forced) {
    const pr = forced || pick(def.pairs);
    const father = tokOf(pr[0]), mother = tokOf(pr[1]);
    const order = orderOf(father, mother);
    const cr = crossOf(father, mother, order);
    const sch = Array.isArray(def.scheme) ? pick(def.scheme) : def.scheme;
    const task = { kind: 'punnett', mode: def.mode, scheme: sch, father, mother, order, rows: cr.rows, cols: cr.cols, cells: cr.cells, def,
      keys: keypadFor(order, father.concat(mother)), hidden: [], title: def.title };
    if (def.mode === 'sparse') {
      const all = []; cr.cells.forEach((row, r) => row.forEach((c, k) => all.push(r + ',' + k)));
      task.hidden = shuffle(all).slice(0, R(def.hideMin || 6, def.hideMax || 8));
    }
    const qt = def.q === 'mix' ? pick(['pheno', 'pct', 'count']) : def.q;
    task.question = punnettQuestion(sch, order, cr, qt, lang, def.mode === 'sparse');
    if (def.mode === 'sparse') { const m = task.question.problemText; task.question.problemText = m; }
    task.solution = L(lang, 'Jadval:\n', 'Таблица:\n', 'Table:\n') + gridText(cr);
    task.parents = plainStr(father) + ' × ' + plainStr(mother);
    return task;
  }

  function attachExam(st) { // gameta/Pennet bosqichlarini test savoliga aylantirish
    st.examQ = function (lang) {
      if (st.kind === 'gamete') {
        const t = gameteTask(st, lang);
        const correct = t.expectedG.map(plainStr);
        const setStr = (a) => '{' + a.join(', ') + '}';
        const dist = [];
        if (correct.length > 1) dist.push(setStr(correct.slice(0, correct.length - 1)));
        const first = t.genotype.map(plain).join('');
        dist.push(setStr(correct.concat([first])));
        dist.push(setStr(correct.map((g, i) => (i === 0 ? t.genotype.slice(0, 2).map(plain).join('') + g.slice(1) : g))));
        dist.push(setStr([first]));
        dist.push(setStr(correct.concat(correct.map((g) => g.split('').reverse().join('')).filter((g) => correct.indexOf(g) < 0).slice(0, 1))));
        const q = Q(L(lang, '«' + plainStr(t.genotype) + '»' + (t.linkText ? ' (' + t.linkText + ')' : '') + ' organizm hosil qiladigan gametalar to‘plamini tanlang:', 'Выберите набор гамет организма «' + plainStr(t.genotype) + '»:', 'Choose the gamete set of «' + plainStr(t.genotype) + '»:'),
          setStr(correct), dist, L(lang, 'Har bir juftdan bittadan allel olinadi.', 'Из каждой пары берётся один аллель.', 'One allele from each pair.'), '', t.solution);
        if (root.MG_EXPLAIN) q.detail = root.MG_EXPLAIN.gamete(t, lang);
        return q;
      }
      const t = punnettTask(st, lang);
      const q = t.question;
      q.problemText = L(lang, 'P: ' + t.parents + '. ', 'P: ' + t.parents + '. ', 'P: ' + t.parents + '. ') + q.problemText;
      q.hint2 = L(lang, 'Pennet katagi:\n', 'Решётка Пеннета:\n', 'Punnett square:\n') + gridText({ cells: t.cells });
      q.fullSolution = q.fullSolution + '\n' + gridText({ cells: t.cells });
      if (root.MG_EXPLAIN) q.detail = root.MG_EXPLAIN.punnett(t, lang);
      return q;
    };
    return st;
  }

  function sampleOf(st, lang) {
    if (st.kind === 'mcq') {
      const q = st.generate(lang);
      return { formula: st.formula, problemText: q.problemText, steps: [q.hint1, q.hint2, q.fullSolution].filter(Boolean), answer: q.options[q.correctIndex] };
    }
    if (st.kind === 'gamete') {
      const t = gameteTask(st, lang, st.sample || st.genos[st.genos.length - 1]);
      const g = groupBy(t.genotype);
      const steps = t.order.map((k) => L(lang, 'Juft «' + htmlStr(g[k]).replace(/<[^>]+>/g, '') + '»: gametaga bitta allel tushadi → ' + Array.from(new Set(g[k])).map(plain).join(' yoki '),
        'Пара «' + g[k].map(plain).join('') + '»: в гамету попадает один аллель → ' + Array.from(new Set(g[k])).map(plain).join(' или '), 'Pair «' + g[k].map(plain).join('') + '»: one allele per gamete → ' + Array.from(new Set(g[k])).map(plain).join(' or ')));
      steps.push(t.solution);
      return { formula: st.formula, problemText: L(lang, '«' + plainStr(t.genotype) + '» genotipli organizm gametalarini yozing.', 'Запишите гаметы организма «' + plainStr(t.genotype) + '».', 'Write the gametes of «' + plainStr(t.genotype) + '».'), steps, answer: t.expectedG.map(plainStr).join(', ') };
    }
    const t = punnettTask(st, lang, st.sample || st.pairs[0]);
    const steps = [
      L(lang, 'Ota gametalari (ustunlar): ' + t.cols.map(plainStr).join(', '), 'Гаметы отца (столбцы): ' + t.cols.map(plainStr).join(', '), 'Father gametes (columns): ' + t.cols.map(plainStr).join(', ')),
      L(lang, 'Ona gametalari (satrlar): ' + t.rows.map(plainStr).join(', '), 'Гаметы матери (строки): ' + t.rows.map(plainStr).join(', '), 'Mother gametes (rows): ' + t.rows.map(plainStr).join(', ')),
      L(lang, 'Har bir katak = satr gametasi + ustun gametasi:', 'Каждая клетка = гамета строки + гамета столбца:', 'Each cell = row gamete + column gamete:') + '\n' + gridText(t),
      t.question.fullSolution
    ];
    return { formula: st.formula, problemText: 'P: ' + t.parents + '  → ' + L(lang, 'Pennet katagini to‘ldiring.', 'Заполните решётку Пеннета.', 'Fill the Punnett square.'), steps, answer: t.question.options[t.question.correctIndex] };
  }

  function mk(base) {
    const st = Object.assign({ need: base.kind === 'punnett' ? 2 : 3 }, base);
    st.getSample = (lang) => sampleOf(st, lang);
    if (st.kind === 'gamete') st.generate = (lang) => gameteTask(st, lang);
    if (st.kind === 'punnett') st.generate = (lang) => punnettTask(st, lang);
    if (st.kind === 'mcq') st.examQ = st.generate;
    else attachExam(st);
    return st;
  }
  const TT = (uz, ru, en) => ({ uz, ru, en });
  const G = (id, title, formula, genos, o) => mk(Object.assign({ id, kind: 'gamete', title, formula, genos }, o || {}));
  const P = (id, title, formula, mode, pairs, scheme, q, o) => mk(Object.assign({ id, kind: 'punnett', title, formula, mode, pairs, scheme, q }, o || {}));
  const M = (id, title, formula, gen) => mk({ id, kind: 'mcq', title, formula, generate: gen });

  root.MG_CORE = { R, pick, shuffle, L, fmt, gcd, tokOf, plain, html, plainStr, htmlStr, keyOf, rankOf, orderOf, canon, canonTokens, gametesOf, crossOf, keypadFor, SCH, countsOf, ratioOf, clsLabel, buildOpts, Q, numD, ratioD, RATIO_LIB, punnettQuestion, gameteTask, punnettTask, G, P, M, TT, mk, gridText, domCount };
})(typeof window !== 'undefined' ? window : globalThis);

// ============================================================================
// 2-QISM: MATNLI MASALA GENERATORLARI (PDF qo'llanmalardagi tiplar asosida) VA BANK
// ============================================================================
(function (root) {
  'use strict';
  const C = root.MG_CORE;
  const { R, pick, shuffle, L, fmt, tokOf, plain, plainStr, orderOf, crossOf, countsOf, ratioOf, SCH, clsLabel, Q, numD, ratioD, RATIO_LIB, G, P, M, TT, domCount, gametesOf, canon } = C;
  const S = String;
  const pc = (x) => fmt(x) + '%';
  const crossStr = (a, b) => crossOf(tokOf(a), tokOf(b), orderOf(tokOf(a), tokOf(b)));
  const nameSet = (set, lang) => set[lang === 'ru' ? 1 : lang === 'en' ? 2 : 0];

  // ---------- 1-bob ----------
  function g_monoGameteCount(lang) {
    const g = pick(['AA', 'Aa', 'aa', 'BB', 'Bb', 'bb', 'Dd', 'DD']); const n = g[0] === g[1] ? 1 : 2;
    return Q(L(lang, '«' + g + '» genotipli organizm necha xil gameta hosil qiladi?', 'Сколько типов гамет образует организм «' + g + '»?', 'How many gamete types does «' + g + '» produce?'),
      n + L(lang, ' xil', ' типа', ' type(s)'), [1, 2, 3, 4].filter((x) => x !== n).map((x) => x + L(lang, ' xil', ' типа', ' type(s)')),
      L(lang, 'Gomozigota (AA, aa) — 1 xil, geterozigota (Aa) — 2 xil gameta.', 'Гомозигота — 1 тип, гетерозигота — 2 типа.', 'Homozygote — 1 type, heterozygote — 2 types.'), '',
      g + ' → ' + (n === 1 ? g[0] : g[0] + ' / ' + g[1]));
  }
  function g_mendel(lang) {
    const k = pick([30, 40, 50, 60, 75, 90, 100, 120, 150]); const v = R(0, 3);
    if (v === 0) return Q(L(lang, 'Geterozigota o‘simliklar (Aa × Aa) chatishtirilganda ' + 3 * k + ' ta dominant belgili o‘simlik olindi. Jami o‘simliklar soni?', 'При скрещивании Aa × Aa получено ' + 3 * k + ' растений с доминантным признаком. Сколько всего растений?', 'Aa × Aa gave ' + 3 * k + ' dominant plants. How many plants in total?'),
      S(4 * k), numD(4 * k, k), '3/4 = ' + 3 * k, '', '3/4 = ' + 3 * k + ' → 1/4 = ' + k + ' → ' + 4 * k);
    if (v === 1) return Q(L(lang, 'Aa × Aa chatishtirishdan ' + 3 * k + ' ta dominant belgili o‘simlik olindi. Retsessiv (aa) o‘simliklar nechta?', 'Aa × Aa: ' + 3 * k + ' доминантных. Сколько рецессивных (aa)?', 'Aa × Aa: ' + 3 * k + ' dominant. How many recessive (aa)?'),
      S(k), numD(k, Math.max(1, k / 2)), L(lang, 'Nisbat 3 : 1', 'Расщепление 3 : 1', 'Ratio 3 : 1'), '', ' ' + 3 * k + ' / 3 = ' + k);
    if (v === 2) return Q(L(lang, 'Aa × aa chatishtirishdan ' + 2 * k + ' ta avlod olindi. Nechtasi retsessiv (aa)?', 'Aa × aa: получено ' + 2 * k + ' потомков. Сколько aa?', 'Aa × aa gave ' + 2 * k + ' offspring. How many aa?'),
      S(k), numD(k, Math.max(1, k / 2)), L(lang, 'Tahliliy chatishtirishda nisbat 1 : 1', 'Анализирующее скрещивание 1 : 1', 'Test cross 1 : 1'), '', '1 : 1 → ' + k);
    return Q(L(lang, 'Aa × Aa nikohdan olingan ' + 3 * k + ' ta dominant fenotipli avlodning nechtasi geterozigota (Aa)?', 'Из ' + 3 * k + ' доминантных потомков Aa × Aa сколько гетерозигот?', 'Of ' + 3 * k + ' dominant offspring of Aa × Aa, how many are Aa?'),
      S(2 * k), numD(2 * k, k), '1 AA : 2 Aa', '', '2/3 × ' + 3 * k + ' = ' + 2 * k);
  }
  function g_parents(lang) {
    const k = pick([250, 300, 400, 500, 600]); const two = Math.random() < 0.6; const N = two ? 4 * k : 2 * k;
    const ans = two ? 'Aa × Aa' : 'Aa × aa';
    return Q(L(lang, 'Ekilgan ' + N + ' ta urug‘dan ' + k + ' tasi retsessiv belgili o‘simlik bo‘ldi. Ota-ona genotipi?', 'Из ' + N + ' семян ' + k + ' растений с рецессивным признаком. Генотипы родителей?', 'Of ' + N + ' seeds, ' + k + ' plants were recessive. Parent genotypes?'),
      ans, ['Aa × Aa', 'Aa × aa', 'AA × Aa', 'AA × aa'].filter((x) => x !== ans), L(lang, 'Retsessiv ulushi: ' + k + '/' + N, 'Доля рецессивных: ' + k + '/' + N, 'Recessive share: ' + k + '/' + N), '',
      k + '/' + N + ' = ' + (two ? '1/4 → 3 : 1' : '1/2 → 1 : 1') + ' → ' + ans);
  }
  function g_prob(lang) {
    const n = pick([1, 2, 3]); const t = pick(['healthy', 'ill2']);
    if (t === 'ill2') return Q(L(lang, 'Sog‘lom ota-ona (Aa × Aa) nikohidan tug‘ilgan ikki farzandning ham albinos (aa) bo‘lish ehtimoli?', 'Вероятность, что оба ребёнка от Aa × Aa — альбиносы (aa)?', 'Probability that both children of Aa × Aa are albino (aa)?'),
      '6,25%', ['25%', '12,5%', '18,75%', '56,25%'], '(1/4) × (1/4)', '', '1/16 = 6,25%');
    const p = Math.pow(0.75, n) * 100;
    return Q(L(lang, 'Sog‘lom ota-ona (Aa × Aa) nikohidan ' + n + ' ta farzand tug‘ilsa, hammasining sog‘lom (A_) bo‘lish ehtimoli?', 'Вероятность, что все ' + n + ' детей от Aa × Aa здоровы (A_)?', 'Probability that all ' + n + ' children of Aa × Aa are healthy (A_)?'),
      pc(p), ['25%', '75%', '56,25%', '42,19%', '6,25%'].filter((x) => x !== pc(p)), L(lang, 'Mustaqil hodisalar ehtimoli ko‘paytiriladi: (3/4)ⁿ', 'Вероятности независимых событий перемножаются: (3/4)ⁿ', 'Independent probabilities multiply: (3/4)ⁿ'), '', '(3/4)^' + n + ' = ' + pc(p));
  }
  function g_incomplete(lang) {
    const k = pick([150, 300, 400, 500, 600]); const v = R(0, 1);
    if (v === 0) return Q(L(lang, 'Och antotsian (Jj) g‘ozalar o‘zaro chatishtirildi: ' + 2 * k + ' ta o‘simlik och rangli bo‘ldi. To‘q antotsianli (JJ) o‘simliklar nechta?', 'Jj × Jj: ' + 2 * k + ' растений светлые (Jj). Сколько тёмных (JJ)?', 'Jj × Jj: ' + 2 * k + ' plants are light (Jj). How many dark (JJ)?'),
      S(k), numD(k, Math.max(1, k / 2)), '1 JJ : 2 Jj : 1 jj', '', '2 qism = ' + 2 * k + ' → 1 qism = ' + k);
    return Q(L(lang, 'Namozshomgul: qizil (AA) × oq (aa) → F1 pushti. F2 da ' + 4 * k + ' ta o‘simlik olindi. Pushti gulli o‘simliklar nechta?', 'Ночная красавица: F2 — ' + 4 * k + ' растений. Сколько розовых?', 'Four-o’clock: F2 has ' + 4 * k + ' plants. How many pink?'),
      S(2 * k), numD(2 * k, k), '1 : 2 : 1', '', '1/2 × ' + 4 * k + ' = ' + 2 * k);
  }
  const LET = 'ABCDEFG';
  function g_gameteN(lang, minN, maxN) {
    const n = R(minN, maxN); const parts = []; let h = 0; const toks = [];
    for (let i = 0; i < n; i++) { const t = pick(['XX', 'Xx', 'xx']); const c = LET[i]; const gen = t === 'Xx' ? c + c.toLowerCase() : t === 'XX' ? c + c : c.toLowerCase() + c.toLowerCase(); if (t === 'Xx') h++; parts.push(gen); }
    if (h === 0) { parts[0] = LET[0] + LET[0].toLowerCase(); h = 1; }
    const g = parts.join(''); const hom = parts.findIndex((p) => p[0] === p[1]);
    if (Math.random() < 0.5 || hom < 0) {
      const v = Math.pow(2, h);
      return Q(L(lang, '«' + g + '» genotipli organizm necha xil gameta hosil qiladi?', 'Сколько типов гамет у «' + g + '»?', 'How many gamete types does «' + g + '» form?'), v + L(lang, ' xil', ' типов', ' types'),
        [Math.pow(2, h + 1), Math.pow(2, h - 1), Math.pow(2, n), h * 2 + 2].filter((x) => x !== v && x >= 1).map((x) => x + L(lang, ' xil', ' типов', ' types')),
        'N = 2ⁿ, n = ' + L(lang, 'geterozigota juftlar soni', 'число гетерозиготных пар', 'number of heterozygous pairs'), '', 'n = ' + h + ' → 2^' + h + ' = ' + v);
    }
    const tk = tokOf(g); const ord = orderOf(tk); const valid = gametesOf(tk, ord).map((x) => x.join(''));
    const bad = valid[0].split(''); const hp = parts[hom]; bad[hom] = hp[0] === hp[0].toUpperCase() ? hp[0].toLowerCase() : hp[0].toUpperCase();
    const badS = bad.join(''); const opts = shuffle(valid).slice(0, 3);
    return Q(L(lang, '«' + g + '» genotipli organizmda qaysi gameta hosil bo‘lmaydi?', 'Какая гамета НЕ образуется у «' + g + '»?', 'Which gamete can NOT form in «' + g + '»?'), badS, opts,
      L(lang, 'Gomozigota juftdan faqat bitta xil allel tushadi.', 'От гомозиготной пары — только один аллель.', 'A homozygous pair gives one allele only.'), '', L(lang, 'Hosil bo‘ladi: ', 'Образуются: ', 'Forms: ') + valid.join(', '));
  }
  const TRAITS = [{ uz: ['sariq silliq', 'sariq burishgan', 'yashil silliq', 'yashil burishgan'], ru: ['жёлтые гладкие', 'жёлтые морщинистые', 'зелёные гладкие', 'зелёные морщинистые'], en: ['yellow smooth', 'yellow wrinkled', 'green smooth', 'green wrinkled'] },
    { uz: ['qizil dumaloq', 'qizil noksimon', 'pushti dumaloq', 'pushti noksimon'], ru: ['красные круглые', 'красные грушевидные', 'розовые круглые', 'розовые грушевидные'], en: ['red round', 'red pear-shaped', 'pink round', 'pink pear-shaped'] }];
  function g_di(lang) {
    const k = pick([50, 75, 100, 125, 150]); const N = 16 * k; const tr = pick(TRAITS); const nm = tr[lang === 'ru' ? 'ru' : lang === 'en' ? 'en' : 'uz']; const w = [9, 3, 3, 1]; const i = R(0, 3);
    const v = R(0, 3);
    if (v === 0) return Q(L(lang, 'Digeterozigota (AaBb × AaBb) o‘simliklardan ' + N + ' ta urug‘ olindi. «' + nm[i] + '» urug‘lar nechta?', 'AaBb × AaBb: получено ' + N + ' семян. Сколько «' + nm[i] + '»?', 'AaBb × AaBb gave ' + N + ' seeds. How many «' + nm[i] + '»?'),
      S(w[i] * k), numD(w[i] * k, k).concat([9 * k, 3 * k, k].filter((x) => x !== w[i] * k)), '9 : 3 : 3 : 1  (1 qism = ' + k + ')', '', N + ' / 16 = ' + k + ' → ' + w[i] + ' × ' + k + ' = ' + w[i] * k);
    if (v === 1) return Q(L(lang, 'AaBb × AaBb nikohdan faqat bitta belgi bo‘yicha dominant bo‘lgan avlod ulushi qancha?', 'Доля потомков AaBb × AaBb, доминантных только по одному признаку?', 'Share of AaBb × AaBb offspring dominant for exactly one trait?'),
      '37,5%', ['18,75%', '56,25%', '25%', '6,25%'], '3 A_bb + 3 aaB_', '', '(3+3)/16 = 37,5%');
    if (v === 2) return Q(L(lang, 'AaBb × AaBb: digeterozigota (AaBb) avlod ulushi?', 'AaBb × AaBb: доля дигетерозигот?', 'AaBb × AaBb: share of double heterozygotes?'),
      '25%', ['6,25%', '12,5%', '50%', '37,5%'], '(1/2) × (1/2)', '', '4/16 = 25%');
    return Q(L(lang, 'AAbb × aaBB → F1 → F2. F2 da ota-ona fenotipiga o‘xshamagan (rekombinant) avlod ulushi?', 'AAbb × aaBB → F2. Доля рекомбинантов?', 'AAbb × aaBB → F2. Share of recombinant phenotypes?'),
      '62,5%', ['37,5%', '56,25%', '25%', '18,75%'], 'A_bb = 3/16, aaB_ = 3/16', '', '1 − 6/16 = 10/16 = 62,5%');
  }
  const DIPAIRS = [['AaBb', 'AaBb'], ['AaBb', 'Aabb'], ['AaBb', 'aaBb'], ['AABb', 'AaBb'], ['AaBB', 'AaBb'], ['Aabb', 'aaBb'], ['AaBb', 'aabb']];
  function g_diProb(lang) {
    const pr = pick(DIPAIRS); const cr = crossStr(pr[0], pr[1]); const cnt = countsOf('di', cr.cells); const tot = cr.rows.length * cr.cols.length;
    const idx = pick(cnt.map((c, i) => i).filter((i) => cnt[i] > 0)); const p = cnt[idx] * 100 / tot; const lib = [6.25, 12.5, 18.75, 25, 37.5, 50, 56.25, 75, 100].filter((x) => x !== p);
    return Q(L(lang, pr[0] + ' × ' + pr[1] + ' chatishtirilganda «' + SCH.di.classes[idx] + '» fenotipli avlod ulushi?', pr[0] + ' × ' + pr[1] + ': доля потомков «' + SCH.di.classes[idx] + '»?', pr[0] + ' × ' + pr[1] + ': share of «' + SCH.di.classes[idx] + '» offspring?'),
      pc(p), lib.map(pc), L(lang, 'Har bir belgini alohida hisoblab, ehtimollarni ko‘paytiring.', 'Считайте каждый признак отдельно и перемножьте.', 'Compute each trait separately and multiply.'), '', cnt[idx] + '/' + tot + ' = ' + pc(p));
  }
  const RPAIRS = ['AaBb × aabb', 'AaBb × Aabb', 'AaBb × AaBb', 'Aabb × aaBb', 'AaBb × AaBB', 'AABb × aabb', 'AaBb × aaBb', 'AaBB × aaBb'];
  const rOf = (s) => { const [a, b] = s.split(' × '); const cr = crossStr(a, b); return ratioOf(countsOf('di', cr.cells)); };
  function g_ratioParents(lang) {
    const t = pick(['AaBb × aabb', 'AaBb × Aabb', 'AaBb × AaBb', 'AaBb × aaBb']); const r = rOf(t);
    const opts = RPAIRS.filter((x) => rOf(x) !== r);
    return Q(L(lang, 'Diduragay chatishtirishda avlodda fenotipik nisbat ' + r + ' bo‘ldi (to‘liq dominantlik). Ota-ona genotipi?', 'Расщепление по фенотипу ' + r + '. Генотипы родителей?', 'Phenotype ratio ' + r + '. Parent genotypes?'),
      t, opts, L(lang, 'Har bir belgi bo‘yicha alohida nisbatni toping: 3:1 → Aa×Aa; 1:1 → Aa×aa.', 'Найдите расщепление по каждому признаку отдельно.', 'Find the ratio for each trait separately.'), '', t + ' → ' + r);
  }
  function g_analysisCount(lang) {
    const k = pick([10, 20, 25, 30, 40, 50]); const g = pick(['AaBb', 'Aabb', 'aaBb', 'aabb']);
    return Q(L(lang, 'AaBb × aabb tahliliy chatishtirishdan ' + 4 * k + ' ta avlod olindi. «' + g + '» genotipli avlodlar nechta?', 'AaBb × aabb: получено ' + 4 * k + ' потомков. Сколько с генотипом «' + g + '»?', 'AaBb × aabb gave ' + 4 * k + ' offspring. How many are «' + g + '»?'),
      S(k), numD(k, Math.max(1, k / 2)), '1 : 1 : 1 : 1', '', '1/4 × ' + 4 * k + ' = ' + k);
  }
  function g_triProb(lang) {
    const pr = pick([['AaBbCc', 'AaBbCc'], ['AaBbCc', 'aabbcc'], ['AaBbCc', 'AaBbcc'], ['AabbCc', 'AaBbcc']]); const cr = crossStr(pr[0], pr[1]);
    const cnt = countsOf('tri', cr.cells); const tot = cr.rows.length * cr.cols.length; const idx = pick(cnt.map((c, i) => i).filter((i) => cnt[i] > 0)); const p = cnt[idx] * 100 / tot;
    const lib = [1.56, 3.13, 6.25, 12.5, 14.06, 18.75, 25, 37.5].filter((x) => x !== p);
    return Q(L(lang, pr[0] + ' × ' + pr[1] + ' → «' + SCH.tri.classes[idx] + '» ulushi?', pr[0] + ' × ' + pr[1] + ' → доля «' + SCH.tri.classes[idx] + '»?', pr[0] + ' × ' + pr[1] + ' → share of «' + SCH.tri.classes[idx] + '»?'),
      pc(p), [1.56, 3.13, 6.25, 12.5, 14.06, 18.75, 25, 37.5, 42.19, 50].filter((x) => x !== p).map(pc), L(lang, 'Uch belgi mustaqil: ehtimollar ko‘paytiriladi.', 'Три признака независимы: вероятности перемножаются.', 'Three independent traits: multiply.'), '', cnt[idx] + '/' + tot + ' = ' + pc(p));
  }
  function g_formulas(lang) {
    const n = R(2, 5); const v = pick([0, 1, 2, 3]);
    const tx = [['gameta xillari soni', 'типов гамет', 'gamete types', 2], ['genotip xillari soni', 'типов генотипов', 'genotype classes', 3], ['fenotip xillari soni (to‘liq dominantlik)', 'фенотипов (полное доминирование)', 'phenotype classes (full dominance)', 2], ['Pennet katagidagi kombinatsiyalar soni', 'комбинаций в решётке Пеннета', 'combinations in the Punnett square', 4]][v];
    const val = Math.pow(tx[3], n);
    return Q(L(lang, n + ' juft geterozigota genli organizm o‘z-o‘zidan changlansa: ' + tx[0] + '?', n + ' гетерозиготных пар, самоопыление: ' + tx[2] + '?', n + ' heterozygous pairs, selfing: ' + tx[2] + '?'),
      S(val), [Math.pow(2, n), Math.pow(3, n), Math.pow(4, n), Math.pow(2, n + 1), n * 2].filter((x) => x !== val).map(S), '2ⁿ, 3ⁿ, 4ⁿ', '', tx[3] + '^' + n + ' = ' + val);
  }
  function sexLetter() { return pick([['H', 'gemofiliya', 'гемофилия', 'hemophilia'], ['D', 'daltonizm', 'дальтонизм', 'color blindness']]); }
  function g_sexMcq(lang) {
    const lt = sexLetter(); const c = lt[0]; const M1 = pick(['X^' + c + 'X^' + c, 'X^' + c + 'X^' + c.toLowerCase(), 'X^' + c.toLowerCase() + 'X^' + c.toLowerCase()]);
    const F1 = pick(['X^' + c + 'Y', 'X^' + c.toLowerCase() + 'Y']); const cr = crossStr(F1, M1);
    const cells = []; cr.cells.forEach((row) => row.forEach((t) => cells.push(t)));
    const sick = (t) => SCH.sex1.f(t) % 2 === 1; const male = (t) => t.indexOf('Y') >= 0;
    const v = pick(['m', 'f', 'all', 'sf']); let tot, num, lab;
    if (v === 'm') { const a = cells.filter(male); tot = a.length; num = a.filter(sick).length; lab = L(lang, 'o‘g‘illar ichida kasallar ulushi', 'доля больных среди мальчиков', 'share affected among sons'); }
    else if (v === 'f') { const a = cells.filter((t) => !male(t)); tot = a.length; num = a.filter(sick).length; lab = L(lang, 'qizlar ichida kasallar ulushi', 'доля больных среди девочек', 'share affected among daughters'); }
    else if (v === 'all') { tot = cells.length; num = cells.filter(sick).length; lab = L(lang, 'barcha bolalar ichida kasallar ulushi', 'доля больных среди всех детей', 'share affected among all children'); }
    else { tot = cells.length; num = cells.filter((t) => !male(t) && sick(t)).length; lab = L(lang, 'barcha bolalar ichida kasal qiz tug‘ilish ehtimoli', 'вероятность рождения больной девочки', 'probability of an affected daughter among all children'); }
    const p = num * 100 / tot;
    return Q(L(lang, lt[1] + ' (' + c.toLowerCase() + ') — X-xromosomaga birikkan retsessiv gen. Ona: ' + plainStr(tokOf(M1)) + ', ota: ' + plainStr(tokOf(F1)) + '. ' + lab + '?',
      lt[2] + ' (' + c.toLowerCase() + ') — рецессивный ген в X. Мать: ' + plainStr(tokOf(M1)) + ', отец: ' + plainStr(tokOf(F1)) + '. ' + lab + '?', lt[3] + ' (' + c.toLowerCase() + ') — X-linked recessive. Mother: ' + plainStr(tokOf(M1)) + ', father: ' + plainStr(tokOf(F1)) + '. ' + lab + '?'),
      pc(p), [0, 25, 50, 75, 100, 12.5].filter((x) => x !== p).map(pc), L(lang, 'Pennet katagini tuzing (qizlar: XX, o‘g‘illar: XY).', 'Постройте решётку Пеннета (девочки XX, мальчики XY).', 'Draw the Punnett square (girls XX, boys XY).'), C.gridText(cr),
      num + '/' + tot + ' = ' + pc(p) + '\n' + C.gridText(cr));
  }
  function g_sexAutoMcq(lang) {
    const aut = pick([['aa', 'Aa'], ['Aa', 'Aa'], ['aa', 'AA']]); const sx = pick([['X^HY', 'X^HX^h'], ['X^hY', 'X^HX^h'], ['X^HY', 'X^hX^h']]);
    const f = aut[0] + sx[0], m = aut[1] + sx[1]; const tf = tokOf(f), tm = tokOf(m); const ord = orderOf(tf, tm); const cr = crossOf(tf, tm, ord);
    const q = C.punnettQuestion('sexAuto', ord, cr, 'pct', lang);
    q.problemText = L(lang, 'P: ' + plainStr(tm) + ' × ' + plainStr(tf) + ' (A — autosoma, X — jinsiy xromosoma). ', 'P: ' + plainStr(tm) + ' × ' + plainStr(tf) + '. ', 'P: ' + plainStr(tm) + ' × ' + plainStr(tf) + '. ') + q.problemText;
    q.hint2 = C.gridText(cr); q.fullSolution = q.fullSolution + '\n' + C.gridText(cr);
    return q;
  }

  // ---------- 2-bob: qon guruhlari ----------
  const BG = ['I^AI^A', 'I^AI^B', 'I^Ai', 'I^BI^B', 'I^Bi', 'ii'];
  const GN = ['I', 'II', 'III', 'IV'];
  function b_groups(lang) {
    const a = pick(BG), b = pick(BG); const cr = crossOf(tokOf(a), tokOf(b), ['I']); const cnt = countsOf('blood', cr.cells);
    const present = [0, 1, 2, 3].filter((i) => cnt[i] > 0); const s = (ids) => ids.map((i) => GN[i]).join(', ');
    const subs = []; for (let m = 1; m < 16; m++) { const ids = [0, 1, 2, 3].filter((i) => m & (1 << i)); if (s(ids) !== s(present)) subs.push(s(ids)); }
    return Q(L(lang, 'Ota-ona genotipi ' + plainStr(tokOf(a)) + ' × ' + plainStr(tokOf(b)) + '. Farzandlarda qaysi qon guruhlari bo‘lishi mumkin?', 'Родители ' + plainStr(tokOf(a)) + ' × ' + plainStr(tokOf(b)) + '. Какие группы крови возможны у детей?', 'Parents ' + plainStr(tokOf(a)) + ' × ' + plainStr(tokOf(b)) + '. Which blood groups are possible in children?'),
      s(present), subs, L(lang, 'Gametalarni yozing, 2×2 jadval tuzing.', 'Запишите гаметы, постройте решётку 2×2.', 'Write the gametes, build a 2×2 square.'), C.gridText(cr), C.gridText(cr) + '\n→ ' + s(present));
  }
  function b_parents(lang) {
    const v = R(0, 2);
    if (v === 0) return Q(L(lang, 'Ota-onalar II va III qon guruhli, birinchi farzandi I guruhli. Ota-ona genotiplari?', 'Родители со II и III группой, первый ребёнок — I группа. Генотипы?', 'Parents have groups II and III, first child has group I. Genotypes?'),
      plainStr(tokOf('I^Ai')) + ' × ' + plainStr(tokOf('I^Bi')), [plainStr(tokOf('I^AI^A')) + ' × ' + plainStr(tokOf('I^BI^B')), plainStr(tokOf('I^Ai')) + ' × ' + plainStr(tokOf('I^BI^B')), plainStr(tokOf('I^AI^A')) + ' × ' + plainStr(tokOf('I^Bi'))],
      L(lang, 'I guruh (ii) uchun ikkala ota-onada ham i alleli bo‘lishi shart.', 'Для группы I (ii) оба родителя несут i.', 'Group I (ii) needs i from both parents.'), '', 'ii ← i + i');
    if (v === 1) return Q(L(lang, 'Oilada I, II, III va IV qon guruhli to‘rt farzand bor. Ota-ona genotiplari?', 'В семье дети с I, II, III и IV группами. Генотипы родителей?', 'Four children have groups I, II, III and IV. Parent genotypes?'),
      plainStr(tokOf('I^Ai')) + ' × ' + plainStr(tokOf('I^Bi')), [plainStr(tokOf('I^AI^B')) + ' × ' + plainStr(tokOf('ii')), plainStr(tokOf('I^AI^A')) + ' × ' + plainStr(tokOf('I^BI^B')), plainStr(tokOf('I^AI^B')) + ' × ' + plainStr(tokOf('I^Ai'))],
      L(lang, 'I guruh uchun i, IV guruh uchun I^A va I^B kerak.', 'Для I нужен i, для IV — I^A и I^B.', 'Group I needs i; IV needs I^A and I^B.'), '', 'I^Ai × I^Bi → 1 : 1 : 1 : 1');
    return Q(L(lang, 'Ona IV guruh (I^A I^B), ota II guruh. Farzandlardan biri III guruhli. Otaning genotipi?', 'Мать IV группы, отец II группы; у ребёнка III группа. Генотип отца?', 'Mother group IV, father group II; a child has group III. Father’s genotype?'),
      plainStr(tokOf('I^Ai')), [plainStr(tokOf('I^AI^A')), plainStr(tokOf('I^AI^B')), plainStr(tokOf('ii'))], L(lang, 'III guruh I^B ni onadan oladi, otadan i kerak.', 'I^B от матери, i от отца.', 'I^B from mother, i from father.'), '', 'I^B (ona) + i (ota)');
  }
  function b_prob(lang) {
    const a = pick(BG), b = pick(BG), ra = pick(['Rr', 'rr', 'RR']), rb = pick(['Rr', 'rr']);
    const cr = crossOf(tokOf(a), tokOf(b), ['I']); const cnt = countsOf('blood', cr.cells); const tot = cr.rows.length * cr.cols.length;
    const rcr = crossOf(tokOf(ra), tokOf(rb), ['R']); const rcells = []; rcr.cells.forEach((r) => r.forEach((t) => rcells.push(t))); const rp = rcells.filter((t) => domCount(t, 'R') > 0).length;
    const plus = Math.random() < 0.5; const rShare = (plus ? rp : rcells.length - rp) / rcells.length;
    if (rShare === 0) return b_prob(lang);
    const g = pick([0, 1, 2, 3].filter((i) => cnt[i] > 0)); const p = cnt[g] / tot * rShare * 100;
    return Q(L(lang, 'Ota: ' + plainStr(tokOf(a)) + ' ' + ra + ', ona: ' + plainStr(tokOf(b)) + ' ' + rb + '. ' + GN[g] + ' guruhli, rezus-' + (plus ? 'musbat' : 'manfiy') + ' farzand tug‘ilish ehtimoli?', 'Родители: ' + plainStr(tokOf(a)) + ' ' + ra + ' и ' + plainStr(tokOf(b)) + ' ' + rb + '. Вероятность ребёнка с группой ' + GN[g] + ', резус ' + (plus ? '+' : '−') + '?', 'Parents: ' + plainStr(tokOf(a)) + ' ' + ra + ' and ' + plainStr(tokOf(b)) + ' ' + rb + '. Probability of group ' + GN[g] + ', Rh' + (plus ? '+' : '−') + '?'),
      pc(p), [0, 6.25, 12.5, 18.75, 25, 37.5, 50, 75, 100].filter((x) => x !== p).map(pc), L(lang, 'ABO va rezus mustaqil: ehtimollarni ko‘paytiring.', 'ABO и резус независимы: перемножьте.', 'ABO and Rh are independent: multiply.'), '', cnt[g] + '/' + tot + ' × ' + fmt(rShare) + ' = ' + pc(p));
  }

  // ---------- 3-bob: genlarning o'zaro ta'siri ----------
  const CST = {
    c97: { type: ['komplementarlik (9 : 7)', 'комплементарность (9 : 7)', 'complementarity (9 : 7)'], names: [['qizil gulli', 'с красными цветками', 'red-flowered'], ['oq gulli', 'с белыми цветками', 'white-flowered']] },
    c961: { type: ['komplementarlik (9 : 6 : 1)', 'комплементарность (9 : 6 : 1)', 'complementarity (9 : 6 : 1)'], names: [['gardishsimon mevali', 'с дисковидными плодами', 'disc-shaped fruit'], ['sharsimon mevali', 'с шаровидными плодами', 'spherical fruit'], ['cho‘zinchoq mevali', 'с удлинёнными плодами', 'elongated fruit']] },
    e934: { type: ['retsessiv epistaz (9 : 3 : 4)', 'рецессивный эпистаз (9 : 3 : 4)', 'recessive epistasis (9 : 3 : 4)'], names: [['kulrang', 'серые', 'grey'], ['qora', 'чёрные', 'black'], ['oq', 'белые', 'white']] },
    e1231: { type: ['dominant epistaz (12 : 3 : 1)', 'доминантный эпистаз (12 : 3 : 1)', 'dominant epistasis (12 : 3 : 1)'], names: [['oq', 'белые', 'white'], ['sariq', 'жёлтые', 'yellow'], ['yashil', 'зелёные', 'green']] },
    e133: { type: ['dominant epistaz (13 : 3)', 'доминантный эпистаз (13 : 3)', 'dominant epistasis (13 : 3)'], names: [['oq', 'белые', 'white'], ['rangli', 'окрашенные', 'coloured']] },
    p151: { type: ['nokumulyativ polimeriya (15 : 1)', 'некумулятивная полимерия (15 : 1)', 'non-cumulative polygeny (15 : 1)'], names: [['uchburchak mevali', 'с треугольными плодами', 'triangular fruit'], ['tuxumsimon mevali', 'с яйцевидными плодами', 'ovoid fruit']] }
  };
  const CKEYS = Object.keys(CST);
  function c_numbers(lang) {
    const s = pick(CKEYS); const k = pick([50, 75, 100, 125, 150]); const cr = crossStr('AaBb', 'AaBb'); const cnt = countsOf(s, cr.cells); const i = R(0, cnt.length - 1);
    const nm = (j) => nameSet(CST[s].names[j], lang);
    return Q(L(lang, 'AaBb × AaBb chatishtirishdan ' + 16 * k + ' ta o‘simlik olindi. Genlar ta’siri: ' + nameSet(CST[s].type, lang) + '. «' + nm(i) + '» o‘simliklar nechta?', 'AaBb × AaBb: ' + 16 * k + ' растений. Тип взаимодействия: ' + nameSet(CST[s].type, lang) + '. Сколько «' + nm(i) + '»?', 'AaBb × AaBb gave ' + 16 * k + ' plants. Interaction: ' + nameSet(CST[s].type, lang) + '. How many «' + nm(i) + '»?'),
      S(cnt[i] * k), cnt.map((c) => c * k).concat(numD(cnt[i] * k, k)), L(lang, '1 qism = jami / 16', '1 часть = всего / 16', '1 part = total / 16'), '', cnt.map((c, j) => nm(j) + ' = ' + c * k).join('; '));
  }
  function c_ratioType(lang) {
    const s = pick(CKEYS); const k = pick([10, 20, 50, 100]); const cr = crossStr('AaBb', 'AaBb'); const cnt = countsOf(s, cr.cells);
    const opts = shuffle(CKEYS.filter((x) => x !== s)).slice(0, 3).map((x) => nameSet(CST[x].type, lang));
    return Q(L(lang, 'AaBb × AaBb dan F2 da: ' + cnt.map((c, j) => c * k + ' ta ' + nameSet(CST[s].names[j], lang)).join(', ') + '. Genlar ta’siri turi?', 'F2 от AaBb × AaBb: ' + cnt.map((c, j) => c * k + ' ' + nameSet(CST[s].names[j], lang)).join(', ') + '. Тип взаимодействия?', 'F2 of AaBb × AaBb: ' + cnt.map((c, j) => c * k + ' ' + nameSet(CST[s].names[j], lang)).join(', ') + '. Type of interaction?'),
      nameSet(CST[s].type, lang), opts, L(lang, 'Sonlarni 16 qismga nisbatlang.', 'Приведите числа к 16 частям.', 'Reduce the numbers to 16 parts.'), '', ratioOf(cnt));
  }
  function c_analysis(lang) {
    const s = pick(CKEYS); const cr = crossStr('AaBb', 'aabb'); const r = ratioOf(countsOf(s, cr.cells));
    return Q(L(lang, 'F1 (AaBb) tahliliy chatishtirildi (aabb). Genlar ta’siri: ' + nameSet(CST[s].type, lang) + '. Avlodda fenotipik nisbat?', 'F1 (AaBb) × aabb. Тип: ' + nameSet(CST[s].type, lang) + '. Расщепление?', 'F1 (AaBb) × aabb. Type: ' + nameSet(CST[s].type, lang) + '. Phenotype ratio?'),
      r, ratioD(r), '1 AaBb : 1 Aabb : 1 aaBb : 1 aabb', '', 'AaBb, Aabb, aaBb, aabb → ' + r);
  }
  function c_cumul(lang) {
    const n = pick([2, 3]); const d = pick([1, 2, 3, 5]); const mn = pick([10, 16, 20, 24, 100, 150]); const mx = mn + 2 * n * d; const k = R(1, 2 * n - 1);
    if (Math.random() < 0.6) return Q(L(lang, 'Kumulyativ polimeriya (' + n + ' juft gen): eng kichik qiymat ' + mn + ', eng katta ' + mx + '. ' + k + ' ta dominant allelli genotipning qiymati?', 'Кумулятивная полимерия (' + n + ' пар): минимум ' + mn + ', максимум ' + mx + '. Значение при ' + k + ' доминантных аллелях?', 'Cumulative polygeny (' + n + ' pairs): min ' + mn + ', max ' + mx + '. Value with ' + k + ' dominant alleles?'),
      S(mn + k * d), numD(mn + k * d, d).concat([mx]), 'Δ = (max − min) / 2n = ' + d, '', 'Δ = ' + d + ' → ' + mn + ' + ' + k + ' × ' + d + ' = ' + (mn + k * d));
    const comb = (nn, kk) => { let r = 1; for (let i = 1; i <= kk; i++) r = r * (nn - kk + i) / i; return Math.round(r); }; const p = comb(2 * n, k) / Math.pow(4, n) * 100;
    return Q(L(lang, 'Kumulyativ polimeriya, ' + n + ' juft gen. Trigeterozigota/digeterozigota o‘z-o‘zidan changlansa, F2 da aniq ' + k + ' ta dominant allelli avlod ulushi?', 'Кумулятивная полимерия, ' + n + ' пар. Доля F2 с ровно ' + k + ' доминантными аллелями?', 'Cumulative polygeny, ' + n + ' pairs. Share of F2 with exactly ' + k + ' dominant alleles?'),
      pc(p), [1.56, 6.25, 12.5, 15.63, 18.75, 23.44, 25, 31.25, 37.5].filter((x) => x !== p).map(pc), 'C(2n, k) / 4ⁿ', '', 'C(' + 2 * n + ',' + k + ') / ' + Math.pow(4, n) + ' = ' + pc(p));
  }
  function c_bombay(lang) {
    const f = tokOf('HhI^Ai'), m = tokOf('HhI^Bi'); const cr = crossOf(f, m, ['H', 'I']); const cnt = [0, 0, 0, 0]; let tot = 0;
    cr.cells.forEach((row) => row.forEach((t) => { tot++; const hh = t.filter((x) => x === 'h').length === 2; cnt[hh ? 0 : SCH.blood.f(t)]++; }));
    const g = pick([0, 1, 2, 3]); const p = cnt[g] * 100 / tot;
    return Q(L(lang, 'Ota Hh ' + plainStr(tokOf('I^Ai')) + ', ona Hh ' + plainStr(tokOf('I^Bi')) + ' (Bombey fenomeni: hh bo‘lsa Iᴬ, Iᴮ namoyon bo‘lmaydi). ' + GN[g] + ' qon guruhli bola ehtimoli?', 'Отец Hh ' + plainStr(tokOf('I^Ai')) + ', мать Hh ' + plainStr(tokOf('I^Bi')) + ' (Бомбейский феномен: hh подавляет Iᴬ, Iᴮ). Вероятность группы ' + GN[g] + '?', 'Father Hh ' + plainStr(tokOf('I^Ai')) + ', mother Hh ' + plainStr(tokOf('I^Bi')) + ' (Bombay: hh hides Iᴬ, Iᴮ). Probability of group ' + GN[g] + '?'),
      pc(p), [6.25, 12.5, 18.75, 25, 37.5, 43.75, 56.25].filter((x) => x !== p).map(pc), L(lang, 'hh (1/4) har doim I guruh beradi.', 'hh (1/4) всегда даёт I группу.', 'hh (1/4) always gives group I.'), '', cnt.map((c, i) => GN[i] + ' = ' + c + '/16').join('; '));
  }

  // ---------- 4-bob: krossingover, pleyotropiya, penetrantlik ----------
  function k_pct(lang) {
    const rf = pick([8, 10, 12, 16, 20, 24]); const cis = Math.random() < 0.5; const male = Math.random() < 0.2;
    if (male) return Q(L(lang, 'Erkak drozofila AB//ab (genlar orasi ' + rf + ' morganida) retsessiv urg‘ochi bilan chatishtirildi. AB gametali… avlodlar ulushi?', 'Самец дрозофилы AB//ab (расстояние ' + rf + ' М) × ab//ab. Доля потомков AB//ab?', 'Male Drosophila AB//ab (' + rf + ' cM) × ab//ab. Share of AB//ab offspring?'),
      '50%', [pc((100 - rf) / 2), pc(rf / 2), pc(100 - rf)], L(lang, 'Erkak drozofilada krossingover bo‘lmaydi.', 'У самцов дрозофилы кроссинговера нет.', 'No crossing over in male Drosophila.'), '', '50% AB//ab : 50% ab//ab');
    const nonC = cis ? ['AB', 'ab'] : ['Ab', 'aB']; const all = ['AB', 'ab', 'Ab', 'aB']; const t = pick(all); const isNon = nonC.indexOf(t) >= 0; const v = isNon ? (100 - rf) / 2 : rf / 2;
    return Q(L(lang, (cis ? 'AB//ab' : 'Ab//aB') + ' genotipli organizmda krossingover ' + rf + '%. «' + t + '» gametasi necha foiz?', (cis ? 'AB//ab' : 'Ab//aB') + ', кроссинговер ' + rf + '%. Сколько % гамет «' + t + '»?', (cis ? 'AB//ab' : 'Ab//aB') + ', crossing over ' + rf + '%. What % of gametes are «' + t + '»?'),
      pc(v), [pc((100 - rf) / 2), pc(rf / 2), pc(rf), pc(100 - rf), '25%'], L(lang, 'Krossoversiz: (100 − k)/2; krossoverli: k/2.', 'Некроссоверные: (100−k)/2; кроссоверные: k/2.', 'Non-crossover: (100−k)/2; crossover: k/2.'), '', t + ' = ' + pc(v));
  }
  function k_rf(lang) {
    const rf = pick([8, 10, 12, 16, 20, 24, 25]); const T = pick([1000, 2000, 2500, 4000]); const c = T * rf / 100; const c1 = Math.round(c * R(42, 58) / 100), c2 = c - c1;
    const n1 = Math.round((T - c) * R(48, 52) / 100), n2 = T - c - n1;
    return Q(L(lang, 'AB//ab × ab//ab chatishtirishdan: ' + n1 + ' ta AB, ' + n2 + ' ta ab, ' + c1 + ' ta Ab, ' + c2 + ' ta aB avlod olindi. Krossingover foizi?', 'AB//ab × ab//ab: ' + n1 + ' AB, ' + n2 + ' ab, ' + c1 + ' Ab, ' + c2 + ' aB. Процент кроссинговера?', 'AB//ab × ab//ab gave ' + n1 + ' AB, ' + n2 + ' ab, ' + c1 + ' Ab, ' + c2 + ' aB. Crossover %?'),
      pc(rf), [rf + 4, rf - 3, rf * 2, 100 - rf, Math.round(rf / 2)].filter((x) => x > 0 && x !== rf).map(pc), 'RF = (krossover / jami) × 100%', '', '(' + c1 + ' + ' + c2 + ') / ' + T + ' × 100 = ' + pc(rf));
  }
  function k_f2(lang) {
    const rf = pick([10, 16, 20, 30]); const v = pick(['test', 'cis', 'trans']);
    if (v === 'test') return Q(L(lang, 'Sis-holatdagi digeterozigota (AB//ab, krossingover ' + rf + '%) tahliliy chatishtirilsa, ab//ab avlod ulushi?', 'AB//ab (кроссинговер ' + rf + '%) × ab//ab. Доля ab//ab?', 'AB//ab (' + rf + '% crossing over) × ab//ab. Share of ab//ab?'),
      pc((100 - rf) / 2), [pc(rf / 2), pc(rf), pc(100 - rf), '25%'], '(100 − k) / 2', '', 'ab = ' + pc((100 - rf) / 2));
    const pab = v === 'cis' ? (100 - rf) / 200 : rf / 200; const p = pab * pab * 100;
    return Q(L(lang, (v === 'cis' ? 'AB//ab' : 'Ab//aB') + ' × ' + (v === 'cis' ? 'AB//ab' : 'Ab//aB') + ' (krossingover ' + rf + '%). Retsessiv gomozigota (ab//ab) ulushi?', (v === 'cis' ? 'AB//ab' : 'Ab//aB') + ' × то же, кроссинговер ' + rf + '%. Доля ab//ab?', (v === 'cis' ? 'AB//ab' : 'Ab//aB') + ' selfed, ' + rf + '% crossing over. Share of ab//ab?'),
      pc(p), [pc(p * 2), pc(Math.pow((100 - rf) / 200, 2) * 100 === p ? 6.25 : Math.pow((100 - rf) / 200, 2) * 100), pc(Math.pow(rf / 200, 2) * 100 === p ? 25 : Math.pow(rf / 200, 2) * 100), '25%', '6,25%'], L(lang, 'ab//ab = P(ab) × P(ab)', 'ab//ab = P(ab) × P(ab)', 'ab//ab = P(ab) × P(ab)'), '', 'P(ab) = ' + fmt(pab) + ' → ' + pc(p));
  }
  function k_cells(lang) {
    const rf = pick([8, 10, 12, 16, 20, 24]);
    return Q(L(lang, 'Genlar orasida krossingover foizi ' + rf + '% bo‘lsa, meyozda hujayralarning necha foizida krossingover sodir bo‘lgan?', 'Кроссинговер между генами ' + rf + '%. В каком % клеток в мейозе он произошёл?', 'Crossing over between genes is ' + rf + '%. In what % of meiocytes did it occur?'),
      pc(rf * 2), [pc(rf), pc(rf / 2), pc(rf * 4), pc(100 - rf)], L(lang, 'Bitta hujayrada 4 gametadan 2 tasi krossover.', 'В одной клетке 2 из 4 гамет — кроссоверные.', 'In one cell, 2 of 4 gametes are crossovers.'), '', rf + ' × 2 = ' + rf * 2 + '%');
  }
  function p_lethal(lang) {
    const k = pick([100, 150, 200, 250, 300]); const v = R(0, 2);
    if (v === 0) return Q(L(lang, 'Kalta oyoqli tovuqlar (Aa × Aa; AA — letal) chatishtirilganda ' + 3 * k + ' ta jo‘ja tirik chiqdi. Kalta oyoqli bo‘lmaganlari nechta?', 'Aa × Aa (AA летален): вылупилось ' + 3 * k + ' цыплят. Сколько с нормальными ногами (aa)?', 'Aa × Aa (AA lethal): ' + 3 * k + ' chicks hatched. How many have normal legs (aa)?'),
      S(k), numD(k, Math.max(1, k / 2)), L(lang, 'Tiriklar 2 Aa : 1 aa', 'Живые: 2 Aa : 1 aa', 'Survivors: 2 Aa : 1 aa'), '', '3 qism = ' + 3 * k + ' → 1 qism = ' + k);
    if (v === 1) return Q(L(lang, 'Aa × Aa (AA — letal). ' + 4 * k + ' ta zigotadan nechtasi nobud bo‘ladi?', 'Aa × Aa (AA летален): из ' + 4 * k + ' зигот сколько погибнет?', 'Aa × Aa (AA lethal): of ' + 4 * k + ' zygotes, how many die?'),
      S(k), numD(k, Math.max(1, k / 2)), '1 AA : 2 Aa : 1 aa', '', '1/4 × ' + 4 * k + ' = ' + k);
    return Q(L(lang, 'Sariq sichqonlar (Aa × Aa, AA letal). Tirik avlodda fenotipik nisbat?', 'Жёлтые мыши Aa × Aa (AA летален). Расщепление среди живых?', 'Yellow mice Aa × Aa (AA lethal). Phenotype ratio among survivors?'), '2 : 1', ['3 : 1', '1 : 2 : 1', '1 : 1', '1 : 2'], '1 AA (o‘ladi) : 2 Aa : 1 aa', '', '2 Aa : 1 aa = 2 : 1');
  }
  function p_lethal2(lang) {
    if (Math.random() < 0.5) return Q(L(lang, 'Talassemiya (A) chala dominant, AA — letal; o‘roqsimon anemiya (b), bb — letal. AaBb × AaBb: tirik farzandlardan sog‘lom (aaBB) ulushi?', 'Талассемия (AA летален) и серповидноклеточная анемия (bb летален), AaBb × AaBb. Доля здоровых aaBB среди живых?', 'Thalassemia (AA lethal) and sickle cell (bb lethal), AaBb × AaBb. Share of healthy aaBB among survivors?'),
      '11,1%', ['6,25%', '25%', '33,3%', '12,5%'], '(1/3) × (1/3)', '', 'tiriklar: 3 × 3 = 9 → 1/9 = 11,1%');
    return Q(L(lang, 'Aa × Aa (AA — letal). Tirik qolganlar orasida sog‘lom (aa) ulushi?', 'Aa × Aa (AA летален). Доля aa среди выживших?', 'Aa × Aa (AA lethal). Share of aa among survivors?'), '33,3%', ['25%', '50%', '66,7%', '75%'], '2 Aa : 1 aa', '', '1/3 = 33,3%');
  }
  function p_pene(lang) {
    const p = pick([60, 70, 75, 80, 85, 90, 95]);
    if (Math.random() < 0.7) return Q(L(lang, 'Albinizm (aa) genining penetrantligi ' + p + '%. Aa × Aa nikohdan albinos bola tug‘ilish ehtimoli?', 'Пенетрантность альбинизма (aa) ' + p + '%. Вероятность ребёнка-альбиноса у Aa × Aa?', 'Albinism (aa) has ' + p + '% penetrance. Probability of an albino child from Aa × Aa?'),
      pc(25 * p / 100), [pc(25), pc(75), pc(25 * (100 - p) / 100), pc(p)], 'P = 25% × penetrantlik', '', '25% × ' + p + '% = ' + pc(25 * p / 100));
    return Q(L(lang, 'rr × rr nikohdan barcha bolalar rr. Gen penetrantligi ' + p + '% bo‘lsa, belgi namoyon bo‘lgan bolalar ulushi?', 'rr × rr: все дети rr; пенетрантность ' + p + '%. Доля проявивших признак?', 'rr × rr: all children rr; penetrance ' + p + '%. Share showing the trait?'), pc(p), [pc(100 - p), '100%', '50%', '25%'], L(lang, 'Genotip 100% rr; fenotip = penetrantlik.', 'Генотип 100% rr; проявление = пенетрантность.', 'Genotype 100% rr; expression = penetrance.'), '', '100% × ' + p + '% = ' + p + '%');
  }
  function p_pene2(lang) {
    const N = pick([400, 800, 1200]); const p = pick([60, 80, 90, 70]); const v = Math.round(N * 0.25 * p / 100);
    return Q(L(lang, 'Aa × Aa nikohdan ' + N + ' ta bola tug‘ildi. aa genotipining penetrantligi ' + p + '%. Belgi namoyon bo‘lgan bolalar soni?', 'Aa × Aa: ' + N + ' детей, пенетрантность aa ' + p + '%. Сколько проявили признак?', 'Aa × Aa: ' + N + ' children, penetrance of aa ' + p + '%. How many show the trait?'),
      S(v), numD(v, Math.round(N / 20)).concat([N / 4]), L(lang, 'aa = 1/4, so‘ng penetrantlik.', 'aa = 1/4, затем пенетрантность.', 'aa = 1/4, then penetrance.'), '', N + ' × 1/4 × ' + p + '% = ' + v);
  }

  // ---------- BANK ----------
  const LV = (level, title, summary, stages) => ({ level, title, summary, stages });
  const T = TT;
  const gm = (lang) => g_gameteN(lang, 3, 6);
  const pairsAll = [['Aa', 'Aa'], ['Aa', 'aa'], ['AA', 'Aa'], ['AA', 'aa'], ['aa', 'Aa'], ['Aa', 'AA']];
  const sexPairs = [['X^HY', 'X^HX^H'], ['X^HY', 'X^HX^h'], ['X^HY', 'X^hX^h'], ['X^hY', 'X^HX^H'], ['X^hY', 'X^HX^h'], ['X^hY', 'X^hX^h']];
  const bloodPairs = [['I^Ai', 'I^Bi'], ['I^AI^B', 'ii'], ['I^Ai', 'I^Ai'], ['I^AI^B', 'I^AI^B'], ['I^Bi', 'I^Bi'], ['ii', 'I^Ai'], ['ii', 'I^Bi'], ['I^AI^A', 'ii']];
  const CH = [
    { id: 1, title: T('1-bob. Gametalar va avlod', 'Глава 1. Гаметы и потомство', 'Chapter 1. Gametes and offspring'), summary: T('Mono-, di-, triduragay, jinsga birikkan irsiyat (asosiy bob • 10 daraja)', 'Моно-, ди-, тригибридное, сцепленное с полом наследование (10 уровней)', 'Mono-, di-, trihybrid, sex-linked inheritance (10 levels)'),
      levels: [
        LV(1, T('Monoduragay gametalar', 'Моногибридные гаметы', 'Monohybrid gametes'), T('AA, Aa, aa', 'AA, Aa, aa', 'AA, Aa, aa'), [
          G('1.1.1', T('Gomozigota: AA, aa → 1 xil', 'Гомозигота: AA, aa → 1 тип', 'Homozygous: AA, aa → 1 type'), 'AA → A;  aa → a', ['AA', 'aa'], { rand: true }),
          G('1.1.2', T('Geterozigota: Aa → 2 xil', 'Гетерозигота: Aa → 2 типа', 'Heterozygous: Aa → 2 types'), 'Aa → A va a', ['Aa'], { rand: true }),
          G('1.1.3', T('Aralash: AA, Aa, aa', 'Смешанные: AA, Aa, aa', 'Mixed: AA, Aa, aa'), 'N = 2ⁿ', ['AA', 'Aa', 'aa'], { rand: true, sample: 'Aa' }),
          M('1.1.4', T('Matnli: gameta xillari', 'Текстовые: типы гамет', 'Word: gamete types'), 'N = 2ⁿ', g_monoGameteCount)]),
        LV(2, T('Monoduragay avlod (2×2)', 'Моногибридное потомство (2×2)', 'Monohybrid offspring (2×2)'), T('Pennet 2×2, genotip va fenotip nisbati', 'Решётка 2×2, расщепление', '2×2 square, ratios'), [
          P('1.2.1', T('AA × aa (gametalar tayyor)', 'AA × aa (гаметы даны)', 'AA × aa (gametes given)'), 'F1 = 100% Aa', 'given', [['AA', 'aa'], ['aa', 'AA']], 'mono', 'count'),
          P('1.2.2', T('Tahliliy: Aa × aa', 'Анализирующее: Aa × aa', 'Test cross: Aa × aa'), '1 : 1', 'given', [['Aa', 'aa'], ['aa', 'Aa']], 'mono', 'pct'),
          P('1.2.3', T('Aa × Aa — to‘liq dominantlik', 'Aa × Aa — полное доминирование', 'Aa × Aa — complete dominance'), '3 : 1 (1 AA : 2 Aa : 1 aa)', 'given', [['Aa', 'Aa']], 'mono', 'pheno'),
          P('1.2.4', T('Aa × Aa — chala dominantlik', 'Aa × Aa — неполное доминирование', 'Aa × Aa — incomplete dominance'), '1 : 2 : 1', 'given', [['Aa', 'Aa']], 'inc1', 'pheno'),
          P('1.2.5', T('Turli ota-onalar', 'Разные родители', 'Different parents'), 'AA × Aa, Aa × aa ...', 'given', pairsAll, ['mono', 'inc1'], 'mix'),
          P('1.2.6', T('To‘liq mustaqil: gameta + katak', 'Полностью самостоятельно', 'Fully independent'), 'gameta → katak', 'full', pairsAll, ['mono', 'inc1'], 'mix'),
          M('1.2.7', T('Matnli: son va nisbat', 'Текстовые: числа и доли', 'Word: counts & ratios'), '3 : 1; 1 : 1', g_mendel),
          M('1.2.8', T('Ota-ona genotipini topish', 'Генотипы родителей', 'Find parent genotypes'), 'k / N', g_parents),
          M('1.2.9', T('Ehtimollik', 'Вероятность', 'Probability'), '(3/4)ⁿ', g_prob),
          M('1.2.10', T('Chala dominantlik: sonlar', 'Неполное доминирование: числа', 'Incomplete dominance: counts'), '1 : 2 : 1', g_incomplete)]),
        LV(3, T('Diduragay gametalar', 'Дигибридные гаметы', 'Dihybrid gametes'), T('AaBb → 4 tur, AABb → 2 tur', 'AaBb → 4, AABb → 2', 'AaBb → 4, AABb → 2'), [
          G('1.3.1', T('AaBb → 4 xil', 'AaBb → 4 типа', 'AaBb → 4 types'), 'AB, Ab, aB, ab', ['AaBb'], { rand: true }),
          G('1.3.2', T('Bitta juft gomozigota → 2 xil', 'Одна пара гомозиготна → 2 типа', 'One homozygous pair → 2 types'), 'AABb → AB, Ab', ['AABb', 'AaBB', 'aaBb', 'Aabb'], { rand: true }),
          G('1.3.3', T('Aralash diduragay', 'Смешанные дигибриды', 'Mixed dihybrids'), 'N = 2ⁿ', ['AaBb', 'AABb', 'AaBB', 'aaBb', 'Aabb', 'AABB', 'aabb'], { sample: 'AABb' }),
          M('1.3.4', T('Matnli: 2ⁿ va hosil bo‘lmaydigan gameta', 'Текстовые: 2ⁿ и невозможные гаметы', 'Word: 2ⁿ & impossible gametes'), 'N = 2ⁿ', gm)]),
        LV(4, T('Diduragay avlod (4×4)', 'Дигибридное потомство (4×4)', 'Dihybrid offspring (4×4)'), T('O‘quvchi jadvalni to‘liq mustaqil to‘ldiradi', 'Решётка заполняется самостоятельно', 'Student fills the square alone'), [
          P('1.4.1', T('4×4: AaBb × AaBb (genotip savoli)', '4×4: AaBb × AaBb', '4×4: AaBb × AaBb'), '9 : 3 : 3 : 1', 'full', [['AaBb', 'AaBb']], 'di', 'count'),
          P('1.4.2', T('4×4: fenotipik nisbat', '4×4: расщепление', '4×4: phenotype ratio'), '9 : 3 : 3 : 1', 'full', [['AaBb', 'AaBb']], 'di', 'pheno'),
          P('1.4.3', T('4×4: foiz savoli', '4×4: проценты', '4×4: percentages'), '(3/4)(3/4) = 9/16', 'full', [['AaBb', 'AaBb']], 'di', 'pct'),
          M('1.4.4', T('Matnli: 9:3:3:1 sonlar', 'Текстовые: числа 9:3:3:1', 'Word: 9:3:3:1 counts'), '9 : 3 : 3 : 1', g_di),
          M('1.4.5', T('Ko‘paytirish qoidasi', 'Правило умножения', 'Multiplication rule'), 'P = P₁ × P₂', g_diProb)]),
        LV(5, T('Murakkab ota-onalar va tahlil', 'Сложные родители и анализ', 'Complex parents & test cross'), T('AaBb × aabb, AaBb × Aabb...', 'AaBb × aabb, AaBb × Aabb...', 'AaBb × aabb, AaBb × Aabb...'), [
          P('1.5.1', T('Tahliliy: AaBb × aabb', 'Анализирующее: AaBb × aabb', 'Test cross: AaBb × aabb'), '1 : 1 : 1 : 1', 'given', [['aabb', 'AaBb'], ['AaBb', 'aabb']], 'di', 'pheno'),
          P('1.5.2', T('Murakkab (qisman tayyor)', 'Сложные (частично готово)', 'Complex (partly filled)'), 'AaBb × Aabb ...', 'partial', [['AaBb', 'Aabb'], ['AaBb', 'AaBB'], ['AABb', 'AaBb'], ['AaBb', 'aaBb']], 'di', 'mix'),
          P('1.5.3', T('AaBb × AaBb (qisman tayyor)', 'AaBb × AaBb (частично)', 'AaBb × AaBb (partly)'), '9 : 3 : 3 : 1', 'partial', [['AaBb', 'AaBb']], 'di', 'mix'),
          M('1.5.4', T('Nisbatdan ota-ona genotipi', 'Генотипы по расщеплению', 'Parents from ratio'), '1:1:1:1 → AaBb × aabb', g_ratioParents),
          M('1.5.5', T('Tahliliy chatishtirish: sonlar', 'Анализирующее: числа', 'Test cross: counts'), '1 : 1 : 1 : 1', g_analysisCount)]),
        LV(6, T('Triduragay gametalar', 'Тригибридные гаметы', 'Trihybrid gametes'), T('AaBbCc → 8 tur', 'AaBbCc → 8 типов', 'AaBbCc → 8 types'), [
          G('1.6.1', T('AaBbCc → 8 xil', 'AaBbCc → 8 типов', 'AaBbCc → 8 types'), 'N = 2³ = 8', ['AaBbCc'], { rand: true }),
          G('1.6.2', T('Ikki juft geterozigota → 4 xil', 'Две гетерозиготные пары → 4', 'Two heterozygous pairs → 4'), 'N = 2²', ['AaBbcc', 'AABbCc', 'aaBbCc', 'AaBBCc'], { rand: true }),
          G('1.6.3', T('Aralash triduragay', 'Смешанные тригибриды', 'Mixed trihybrids'), 'N = 2ⁿ', ['AaBbCc', 'AaBbcc', 'AABbCc', 'AABBCc', 'aabbCc'], { sample: 'AaBbCc' }),
          M('1.6.4', T('Matnli: 2ⁿ', 'Текстовые: 2ⁿ', 'Word: 2ⁿ'), 'N = 2ⁿ', (lang) => g_gameteN(lang, 4, 7))]),
        LV(7, T('Triduragay avlod (siyrak 8×8)', 'Тригибридное потомство (8×8)', 'Trihybrid offspring (sparse 8×8)'), T('64 katakdan 6–8 tasi bo‘sh', 'Из 64 клеток пусты 6–8', '6–8 of 64 cells empty'), [
          M('1.7.1', T('Ko‘paytirish qoidasi (3 belgi)', 'Правило умножения (3 признака)', 'Multiplication (3 traits)'), '(3/4)³ = 27/64', g_triProb),
          P('1.7.2', T('Siyrak 8×8: «aabbcc nechta?»', 'Разреженная 8×8', 'Sparse 8×8'), '27 : 9 : 9 : 9 : 3 : 3 : 3 : 1', 'sparse', [['AaBbCc', 'AaBbCc']], 'tri', 'count', { hideMin: 6, hideMax: 8 }),
          P('1.7.3', T('Siyrak 8×8: foiz savoli', 'Разреженная 8×8: проценты', 'Sparse 8×8: percentages'), '64 kombinatsiya', 'sparse', [['AaBbCc', 'AaBbCc']], 'tri', 'pct', { hideMin: 6, hideMax: 8 }),
          M('1.7.4', T('Formulalar: 2ⁿ, 3ⁿ, 4ⁿ', 'Формулы: 2ⁿ, 3ⁿ, 4ⁿ', 'Formulas: 2ⁿ, 3ⁿ, 4ⁿ'), '2ⁿ, 3ⁿ, 4ⁿ', g_formulas)]),
        LV(8, T('Jinsga birikkan irsiyat', 'Наследование, сцепленное с полом', 'Sex-linked inheritance'), T('X^H X^h × X^H Y', 'X^H X^h × X^H Y', 'X^H X^h × X^H Y'), [
          G('1.8.1', T('Jinsiy xromosoma gametalari', 'Гаметы половых хромосом', 'Sex-chromosome gametes'), 'X^H X^h → X^H, X^h;  X^H Y → X^H, Y', ['X^HX^h', 'X^HY', 'X^hX^h', 'X^hY', 'X^HX^H'], { sample: 'X^HX^h' }),
          P('1.8.2', T('X^H X^h × X^H Y (gametalar tayyor)', 'X^H X^h × X^H Y', 'X^H X^h × X^H Y'), 'qizlar sog‘lom, o‘g‘illarning 1/2 kasal', 'given', [['X^HY', 'X^HX^h']], 'sex1', 'pheno'),
          P('1.8.3', T('Kriss-kross irsiyat', 'Крест-накрест', 'Criss-cross inheritance'), 'X^h X^h × X^H Y', 'given', sexPairs, 'sex1', 'mix'),
          P('1.8.4', T('To‘liq mustaqil', 'Полностью самостоятельно', 'Fully independent'), 'gameta → katak', 'full', sexPairs, 'sex1', 'mix'),
          M('1.8.5', T('Matnli: gemofiliya, daltonizm', 'Текстовые: гемофилия, дальтонизм', 'Word: hemophilia, color blindness'), 'XX / XY', g_sexMcq)]),
        LV(9, T('Autosoma + jinsiy xromosoma', 'Аутосома + половая хромосома', 'Autosome + sex chromosome'), T('AaX^H X^h × aaX^H Y (4×2)', 'AaX^H X^h × aaX^H Y (4×2)', 'AaX^H X^h × aaX^H Y (4×2)'), [
          G('1.9.1', T('AaX^H X^h va aaX^H Y gametalari', 'Гаметы AaX^H X^h и aaX^H Y', 'Gametes of AaX^H X^h and aaX^H Y'), '2² = 4 xil;  2¹ = 2 xil', ['AaX^HX^h', 'aaX^HY', 'AaX^HY', 'aaX^HX^h', 'AAX^hY'], { sample: 'AaX^HX^h' }),
          P('1.9.2', T('4×2 jadval (gametalar tayyor)', 'Решётка 4×2 (гаметы даны)', '4×2 square (gametes given)'), 'AaX^H X^h × aaX^H Y', 'given', [['aaX^HY', 'AaX^HX^h']], 'sexAuto', 'pct'),
          P('1.9.3', T('Qisman tayyor', 'Частично готово', 'Partly filled'), 'birinchi qator + ustun', 'partial', [['aaX^HY', 'AaX^HX^h'], ['AaX^hY', 'AaX^HX^h']], 'sexAuto', 'mix'),
          P('1.9.4', T('To‘liq mustaqil', 'Полностью самостоятельно', 'Fully independent'), 'gameta → katak', 'full', [['aaX^HY', 'AaX^HX^h'], ['AaX^HY', 'aaX^HX^h'], ['AaX^hY', 'AaX^HX^h']], 'sexAuto', 'mix'),
          M('1.9.5', T('Matnli: autosoma + X', 'Текстовые: аутосома + X', 'Word: autosome + X'), 'P₁ × P₂', g_sexAutoMcq)])
      ] },
    { id: 2, title: T('2-bob. Qon guruhlari va Rezus-faktor', 'Глава 2. Группы крови и резус', 'Chapter 2. Blood groups & Rh'), summary: T('I^A, I^B, i allellari, gametalar, 2×2 jadval, guruh nomi', 'Аллели I^A, I^B, i, гаметы, решётка 2×2', 'I^A, I^B, i alleles, gametes, 2×2 square'),
      levels: [
        LV(1, T('Qon guruhi gametalari', 'Гаметы групп крови', 'Blood-group gametes'), T('I^A I^B, I^A i, ii', 'I^A I^B, I^A i, ii', 'I^A I^B, I^A i, ii'), [G('2.1.1', T('I^A, I^B, i gametalari', 'Гаметы I^A, I^B, i', 'I^A, I^B, i gametes'), 'I^A I^B → I^A, I^B', ['I^AI^B', 'I^Ai', 'I^Bi', 'ii', 'I^AI^A', 'I^BI^B'], { sample: 'I^Ai' })]),
        LV(2, T('2×2 jadval va fenotip', 'Решётка 2×2 и фенотип', '2×2 square & phenotype'), T('Fenotip — qon guruhi nomi bilan', 'Фенотип — группа крови', 'Phenotype = blood group'), [
          P('2.2.1', T('Gametalar tayyor', 'Гаметы даны', 'Gametes given'), 'I^A i × ii', 'given', [['ii', 'I^Ai'], ['ii', 'I^Bi'], ['I^AI^A', 'ii'], ['I^BI^B', 'ii']], 'blood', 'pct'),
          P('2.2.2', T('Turli ota-onalar', 'Разные родители', 'Different parents'), 'I^A i × I^B i → 1:1:1:1', 'given', bloodPairs, 'blood', 'pheno'),
          P('2.2.3', T('To‘liq mustaqil', 'Полностью самостоятельно', 'Fully independent'), 'gameta → katak', 'full', bloodPairs, 'blood', 'mix')]),
        LV(3, T('Matnli masalalar', 'Текстовые задачи', 'Word problems'), T('Qon guruhi, rezus-omil', 'Группа крови, резус', 'Blood group, Rh'), [
          M('2.3.1', T('Qaysi guruhlar tug‘iladi?', 'Какие группы возможны?', 'Which groups are possible?'), '2×2 jadval', b_groups),
          M('2.3.2', T('Ota-ona genotipini topish', 'Генотипы родителей', 'Find parent genotypes'), 'I guruh = ii', b_parents),
          M('2.3.3', T('ABO + rezus-omil', 'ABO + резус', 'ABO + Rh'), 'P = P(ABO) × P(Rh)', b_prob)])
      ] },
    { id: 3, title: T('3-bob. Genlarning o‘zaro ta’siri', 'Глава 3. Взаимодействие генов', 'Chapter 3. Gene interaction'), summary: T('Komplementarlik, epistaz, polimeriya (4×4, 9:7, 9:6:1, 9:3:4, 12:3:1, 13:3, 15:1)', 'Комплементарность, эпистаз, полимерия', 'Complementarity, epistasis, polygeny'),
      levels: [
        LV(1, T('Gametalar', 'Гаметы', 'Gametes'), T('AaBb gametalari', 'Гаметы AaBb', 'AaBb gametes'), [G('3.1.1', T('AaBb → 4 xil', 'AaBb → 4 типа', 'AaBb → 4 types'), 'AB, Ab, aB, ab', ['AaBb'], { sample: 'AaBb' })]),
        LV(2, T('4×4 jadval va nisbatlar', 'Решётка 4×4 и расщепления', '4×4 square & ratios'), T('Har bir ta’sir turi uchun alohida jadval', 'Отдельная решётка для каждого типа', 'One square per interaction'), [
          P('3.2.1', T('Komplementarlik 9 : 7', 'Комплементарность 9 : 7', 'Complementarity 9 : 7'), 'A_B_ = qizil, qolganlari oq', 'given', [['AaBb', 'AaBb']], 'c97', 'pheno'),
          P('3.2.2', T('Komplementarlik 9 : 6 : 1', 'Комплементарность 9 : 6 : 1', 'Complementarity 9 : 6 : 1'), 'A_B_ / A_bb + aaB_ / aabb', 'given', [['AaBb', 'AaBb']], 'c961', 'pheno'),
          P('3.2.3', T('Retsessiv epistaz 9 : 3 : 4', 'Рецессивный эпистаз 9 : 3 : 4', 'Recessive epistasis 9 : 3 : 4'), 'bb — epistatik', 'given', [['AaBb', 'AaBb']], 'e934', 'pheno'),
          P('3.2.4', T('Dominant epistaz 12 : 3 : 1', 'Доминантный эпистаз 12 : 3 : 1', 'Dominant epistasis 12 : 3 : 1'), 'A_ — epistatik', 'given', [['AaBb', 'AaBb']], 'e1231', 'pheno'),
          P('3.2.5', T('Dominant epistaz 13 : 3', 'Доминантный эпистаз 13 : 3', 'Dominant epistasis 13 : 3'), 'faqat aaB_ rangli', 'given', [['AaBb', 'AaBb']], 'e133', 'pheno'),
          P('3.2.6', T('Nokumulyativ polimeriya 15 : 1', 'Некумулятивная полимерия 15 : 1', 'Non-cumulative polygeny 15 : 1'), 'aabb — 1/16', 'given', [['AaBb', 'AaBb']], 'p151', 'pheno'),
          P('3.2.7', T('To‘liq mustaqil (aralash turlar)', 'Самостоятельно (разные типы)', 'Independent (mixed types)'), 'gameta → katak', 'full', [['AaBb', 'AaBb']], ['c97', 'c961', 'e934', 'e1231', 'e133', 'p151'], 'pct')]),
        LV(3, T('Matnli masalalar', 'Текстовые задачи', 'Word problems'), T('Sonlar, ta’sir turi, tahlil', 'Числа, тип, анализ', 'Counts, type, test cross'), [
          M('3.3.1', T('Sonlarni hisoblash', 'Подсчёт чисел', 'Counting offspring'), '1 qism = jami / 16', c_numbers),
          M('3.3.2', T('Nisbatdan ta’sir turi', 'Тип по расщеплению', 'Type from ratio'), '9:7, 9:6:1, 12:3:1 ...', c_ratioType),
          M('3.3.3', T('Tahliliy chatishtirish', 'Анализирующее скрещивание', 'Test cross'), 'AaBb × aabb', c_analysis)]),
        LV(4, T('Polimeriya va Bombey', 'Полимерия и Бомбей', 'Polygeny & Bombay'), T('Kumulyativ ta’sir', 'Кумулятивное действие', 'Cumulative action'), [
          P('3.4.1', T('Kumulyativ polimeriya 1:4:6:4:1', 'Кумулятивная полимерия 1:4:6:4:1', 'Cumulative polygeny 1:4:6:4:1'), 'dominant allellar soni', 'given', [['AaBb', 'AaBb']], 'pcum', 'pheno'),
          M('3.4.2', T('Polimeriya: qiymatlar', 'Полимерия: значения', 'Polygeny: values'), 'Δ = (max − min)/2n', c_cumul),
          M('3.4.3', T('Bombey fenomeni', 'Бомбейский феномен', 'Bombay phenomenon'), 'hh → I guruh', c_bombay)])
      ] },
    { id: 4, title: T('4-bob. Krossingover, pleyotropiya, penetrantlik', 'Глава 4. Кроссинговер, плейотропия, пенетрантность', 'Chapter 4. Crossing over, pleiotropy, penetrance'), summary: T('Birikkan irsiylanish, foizlar, letal genlar, penetrantlik', 'Сцепление, проценты, летальные гены, пенетрантность', 'Linkage, percentages, lethal genes, penetrance'),
      levels: [
        LV(1, T('Birikkan gametalar', 'Сцепленные гаметы', 'Linked gametes'), T('4 tur gameta + foiz', '4 типа гамет + проценты', '4 gamete types + percent'), [
          G('4.1.1', T('4 tur gameta (krossoverli/krossoversiz)', '4 типа гамет', '4 gamete types'), 'k% → krossoverli k/2 dan', ['AaBb'], { linked: true, sample: 'AaBb' }),
          M('4.1.2', T('Gametalar foizi', 'Проценты гамет', 'Gamete percentages'), '(100 − k)/2; k/2', k_pct)]),
        LV(2, T('Krossingover hisoblari', 'Расчёты кроссинговера', 'Crossing-over calculations'), T('RF, F2, hujayralar foizi', 'RF, F2, % клеток', 'RF, F2, % cells'), [
          M('4.2.1', T('Krossingover foizi', 'Процент кроссинговера', 'Crossover percentage'), 'RF = krossover / jami × 100', k_rf),
          M('4.2.2', T('Retsessiv gomozigota ulushi', 'Доля рецессивных гомозигот', 'Recessive homozygote share'), 'P(ab)²', k_f2),
          M('4.2.3', T('Krossingover bo‘lgan hujayralar', 'Клетки с кроссинговером', 'Cells with crossing over'), '2 × k', k_cells)]),
        LV(3, T('Pleyotropiya va letal genlar', 'Плейотропия и летальные гены', 'Pleiotropy & lethal genes'), T('2 : 1 nisbat', 'Соотношение 2 : 1', '2 : 1 ratio'), [
          M('4.3.1', T('Letal gen: 2 : 1', 'Летальный ген: 2 : 1', 'Lethal gene: 2 : 1'), '1 AA : 2 Aa : 1 aa', p_lethal),
          M('4.3.2', T('Ikki letal gen', 'Два летальных гена', 'Two lethal genes'), '(1/3)(1/3)', p_lethal2)]),
        LV(4, T('Penetrantlik', 'Пенетрантность', 'Penetrance'), T('Genning namoyon bo‘lish foizi', 'Процент проявления гена', 'Expression percentage'), [
          M('4.4.1', T('Penetrantlik: ehtimollik', 'Пенетрантность: вероятность', 'Penetrance: probability'), 'P × penetrantlik', p_pene),
          M('4.4.2', T('Penetrantlik: sonlar', 'Пенетрантность: числа', 'Penetrance: counts'), 'N × 1/4 × p', p_pene2)])
      ] }
  ];

  const allStages = [];
  CH.forEach((ch) => ch.levels.forEach((lv) => lv.stages.forEach((st) => { st.chapter = ch.id; st.level = lv.level; allStages.push(st); })));
  const getStageById = (id) => allStages.find((s) => s.id === id) || null;
  const EXAM1 = { 1: 2, 2: 3, 3: 3, 4: 4, 5: 4, 6: 3, 7: 3, 8: 4, 9: 4 };
  function exam1(lang) {
    const list = [];
    Object.keys(EXAM1).forEach((lv) => {
      const sts = CH[0].levels[lv - 1].stages;
      const sh = shuffle(sts);
      for (let i = 0; i < EXAM1[lv]; i++) { const st = sh[i % sh.length]; list.push(Object.assign({ stageId: st.id, level: +lv, stageTitle: st.title[lang] || st.title.uz }, st.examQ(lang))); }
    });
    return shuffle(list).map((q, i) => Object.assign(q, { index: i + 1 }));
  }
  function examChapter(chId, lang, n) {
    const ch = CH.find((c) => c.id === chId); const sts = []; ch.levels.forEach((lv) => lv.stages.forEach((s) => sts.push(s)));
    const out = []; const sh = shuffle(sts);
    for (let i = 0; i < n; i++) { const st = sh[i % sh.length]; out.push(Object.assign({ index: i + 1, stageId: st.id, level: st.level, stageTitle: st.title[lang] || st.title.uz }, st.examQ(lang))); }
    return out;
  }
  root.MASALA_GENETIKA_BANK = { chapters: CH, getStageById, allStages, exam1, examChapter, levelCode: (ch, lv) => ch * 100 + lv };
})(typeof window !== 'undefined' ? window : globalThis);

// ============================================================================
// 3-QISM: BATAFSIL TUSHUNTIRISH (0 dan boshlovchilar uchun) — gameta, Pennet, matnli masalalar
// ============================================================================
(function (root) {
  'use strict';
  const C = root.MG_CORE, BANK = root.MASALA_GENETIKA_BANK;
  const { L, tokOf, plainStr, keyOf, rankOf, SCH, clsLabel, gcd } = C;
  const bold = (s) => '**' + s + '**';
  function pairsOf(tokens, order) {
    const g = {}; tokens.forEach((t) => { (g[keyOf(t)] = g[keyOf(t)] || []).push(t); });
    return order.map((k) => (g[k] || []).slice().sort((a, b) => rankOf(a) - rankOf(b)));
  }
  const uniq = (a) => Array.from(new Set(a));
  const SCHEME_NOTE = {
    mono: ['«A_» belgisi — AA yoki Aa degani: dominant harf bor, shuning uchun dominant belgi ko‘rinadi. Faqat «aa» da retsessiv belgi ko‘rinadi.', '«A_» — это AA или Aa: проявляется доминантный признак; рецессивный — только у aa.', '«A_» means AA or Aa: the dominant trait shows; the recessive shows only in aa.'],
    inc1: ['Chala dominantlikda geterozigota (Aa) oraliq belgi beradi, shuning uchun 3 xil fenotip bor: AA, Aa va aa — har biri alohida sinf.', 'При неполном доминировании Aa даёт промежуточный признак: три фенотипа AA, Aa, aa.', 'With incomplete dominance Aa is intermediate: three phenotypes AA, Aa, aa.'],
    di: ['Ikki belgi mustaqil o‘qiladi: har bir belgi uchun A_ yoki aa, B_ yoki bb. 4 ta fenotip sinfi: A_B_ (ikkalasi dominant), A_bb, aaB_, aabb (ikkalasi retsessiv).', 'Два признака независимы: 4 фенотипа A_B_, A_bb, aaB_, aabb.', 'Two independent traits: 4 phenotypes A_B_, A_bb, aaB_, aabb.'],
    tri: ['Uch belgi mustaqil: har biri A_/aa, B_/bb, C_/cc. Jami 8 ta fenotip sinfi.', 'Три независимых признака: 8 фенотипов.', 'Three independent traits: 8 phenotypes.'],
    blood: ['Qon guruhi: ii → I; IᴬIᴬ yoki Iᴬi → II; IᴮIᴮ yoki Iᴮi → III; IᴬIᴮ → IV (Iᴬ va Iᴮ kodominant — ikkalasi ham ko‘rinadi, i esa ikkalasiga nisbatan retsessiv).', 'Группа крови: ii → I; IᴬIᴬ, Iᴬi → II; IᴮIᴮ, Iᴮi → III; IᴬIᴮ → IV.', 'Blood group: ii → I; IᴬIᴬ, Iᴬi → II; IᴮIᴮ, Iᴮi → III; IᴬIᴮ → IV.'],
    c97: ['Komplementarlik 9 : 7 — belgi FAQAT ikkala dominant gen (A va B) birga bo‘lganda paydo bo‘ladi (A_B_). Boshqa barcha genotiplar (A_bb, aaB_, aabb) bir xil fenotip beradi.', 'Комплементарность 9 : 7 — признак есть только при A_B_; остальные генотипы дают одинаковый фенотип.', 'Complementarity 9 : 7 — the trait appears only with A_B_; all others look alike.'],
    c961: ['Komplementarlik 9 : 6 : 1 — A_B_ bitta fenotip; faqat bitta dominant gen (A_bb yoki aaB_) ikkinchi fenotip; aabb uchinchi fenotip.', 'Комплементарность 9 : 6 : 1 — A_B_; одиночный доминант (A_bb, aaB_); aabb.', 'Complementarity 9 : 6 : 1 — A_B_; single dominant (A_bb, aaB_); aabb.'],
    e934: ['Retsessiv epistaz 9 : 3 : 4 — bb bo‘lsa B geni ishlamaydi (bostiriladi), shuning uchun A_bb va aabb bir xil fenotip beradi (4 qism). Qolganlari: A_B_ (9) va aaB_ (3).', 'Рецессивный эпистаз 9 : 3 : 4 — bb подавляет действие, A_bb и aabb одинаковы (4).', 'Recessive epistasis 9 : 3 : 4 — bb masks the effect; A_bb and aabb look alike (4).'],
    e1231: ['Dominant epistaz 12 : 3 : 1 — A harfi bor bo‘lsa (A_B_ va A_bb) boshqa gen bostiriladi: bitta fenotip (12 qism). Qolgan ikkitasi: aaB_ (3) va aabb (1).', 'Доминантный эпистаз 12 : 3 : 1 — A_ подавляет (12); aaB_ (3); aabb (1).', 'Dominant epistasis 12 : 3 : 1 — A_ masks (12); aaB_ (3); aabb (1).'],
    e133: ['Dominant epistaz 13 : 3 — faqat aaB_ da belgi (rang) paydo bo‘ladi (3 qism), qolgan 13 qism rangsiz.', 'Доминантный эпистаз 13 : 3 — окраска только у aaB_ (3), остальные 13 бесцветны.', 'Dominant epistasis 13 : 3 — colour only in aaB_ (3); the other 13 are colourless.'],
    p151: ['Nokumulyativ polimeriya 15 : 1 — kamida bitta dominant allel bo‘lsa belgi bor (15 qism), faqat aabb da belgi yo‘q (1 qism).', 'Некумулятивная полимерия 15 : 1 — признак есть при любом доминантном аллеле (15); нет только у aabb (1).', 'Non-cumulative polygeny 15 : 1 — trait present with any dominant allele (15); absent only in aabb (1).'],
    pcum: ['Kumulyativ polimeriya — belgi darajasi dominant allellar SONIGA bog‘liq: 4 ta, 3 ta, 2 ta, 1 ta, 0 ta dominant allel — beshta daraja (1 : 4 : 6 : 4 : 1).', 'Кумулятивная полимерия — признак зависит от ЧИСЛА доминантных аллелей: 4,3,2,1,0 (1 : 4 : 6 : 4 : 1).', 'Cumulative polygeny — depends on the NUMBER of dominant alleles: 4,3,2,1,0 (1 : 4 : 6 : 4 : 1).'],
    sex1: ['Qiz — XX, o‘g‘il — XY. Gen X da yotadi, Y da juftligi yo‘q. Xᴴ dominant (sog‘lom), Xʰ retsessiv (kasal). Qiz kasal bo‘lishi uchun ikkala X da Xʰ kerak; o‘g‘ilda bitta X bo‘lgani uchun bitta Xʰ ham kasal qiladi. O‘g‘il X ni faqat onadan, Y ni otadan oladi.', 'Девочки XX, мальчики XY. Ген в X без пары в Y. У девочек болезнь при Xʰ Xʰ, у мальчиков — при одном Xʰ. Мальчик получает X от матери.', 'Girls XX, boys XY. The gene sits on X with no partner on Y. Girls are affected only as XʰXʰ; boys with a single Xʰ. A boy gets his X from his mother.'],
    sexAuto: ['Autosoma geni (A, a) va jinsiy xromosoma geni (Xᴴ, Xʰ) mustaqil. Har bir katak ikkala belgini birga ko‘rsatadi: masalan «A_ qiz, sog‘lom».', 'Аутосомный (A, a) и половой (Xᴴ, Xʰ) гены независимы; каждая клетка показывает оба.', 'Autosomal (A, a) and X-linked (Xᴴ, Xʰ) genes are independent; each cell shows both.']
  };

  function explainGamete(t, lang) {
    const tk = t.genotype, order = t.order; const prs = pairsOf(tk, order); const S = [];
    S.push(L(lang, '📖 **Belgilar bilan tanishamiz.** Har bir harf — genning bitta varianti (allel). Bosh harf (A) — dominant, kichik harf (a) — retsessiv. Harflar JUFT bo‘lib yoziladi, chunki xromosomalar juft: biri otadan, biri onadan.', '📖 **Обозначения.** Каждая буква — вариант гена (аллель): заглавная — доминантный, строчная — рецессивный. Буквы идут ПАРАМИ: одна хромосома от отца, одна от матери.', '📖 **Notation.** Each letter is a variant (allele) of a gene: capital = dominant, lowercase = recessive. Letters come in PAIRS: one chromosome from each parent.'));
    if (order.indexOf('S') >= 0) S.push(L(lang, '⚧ Jinsiy xromosomalar: ayolda XX (ikkita X), erkakda XY (X va Y). «Xᴴ» yozuvi — X xromosomadagi H geni (indeks harfi). Y xromosomada bu genning juftligi yo‘q.', '⚧ У женщин XX, у мужчин XY. «Xᴴ» — ген H на X-хромосоме; на Y пары нет.', '⚧ Females XX, males XY. «Xᴴ» = gene H on the X chromosome; Y has no partner.'));
    if (order.indexOf('I') >= 0) S.push(L(lang, '🩸 Qon guruhi uchta allel bilan yoziladi: Iᴬ, Iᴮ va i. Ikkitasi tanlanadi (masalan, Iᴬi).', '🩸 Группа крови: три аллеля Iᴬ, Iᴮ, i; берутся два.', '🩸 Blood group: three alleles Iᴬ, Iᴮ, i; two are taken.'));
    S.push(L(lang, '✂️ **1-qadam. Genotipni juftlarga ajrating:** ' + prs.map(plainStr).join('  |  ') + '. Har bir juft — bitta belgi. Jami ' + prs.length + ' ta juft.', '✂️ **Шаг 1. Разбейте генотип на пары:** ' + prs.map(plainStr).join('  |  ') + '. Всего пар: ' + prs.length + '.', '✂️ **Step 1. Split the genotype into pairs:** ' + prs.map(plainStr).join('  |  ') + '. ' + prs.length + ' pair(s).'));
    S.push(L(lang, '🧬 **2-qadam. Gameta nima?** Bu jinsiy hujayra (spermiy yoki tuxum). Meyozda juft xromosomalar ajraladi, shuning uchun gametaga har bir juftdan faqat BITTA harf tushadi. Demak, har bir gametada ' + prs.length + ' ta harf bo‘ladi.', '🧬 **Шаг 2. Что такое гамета?** Половая клетка. В мейозе пары расходятся, поэтому в гамету попадает по ОДНОЙ букве из каждой пары: в каждой гамете ' + prs.length + ' букв(ы).', '🧬 **Step 2. What is a gamete?** A sex cell. In meiosis pairs separate, so a gamete gets ONE letter from each pair: ' + prs.length + ' letter(s) per gamete.'));
    S.push(L(lang, '🔍 **3-qadam. Har bir juft nimani beradi?**\n', '🔍 **Шаг 3. Что даёт каждая пара?**\n', '🔍 **Step 3. What does each pair give?**\n') + prs.map((p) => {
      const u = uniq(p);
      return u.length === 1 ? '• ' + plainStr(p) + L(lang, ' — gomozigota (ikkala harf bir xil) → faqat ' + plainStr([u[0]]) + ': 1 variant', ' — гомозигота → только ' + plainStr([u[0]]) + ': 1 вариант', ' — homozygous → only ' + plainStr([u[0]]) + ': 1 option')
        : '• ' + plainStr(p) + L(lang, ' — geterozigota (harflar har xil) → ' + u.map((x) => plainStr([x])).join(' yoki ') + ': 2 variant', ' — гетерозигота → ' + u.map((x) => plainStr([x])).join(' или ') + ': 2 варианта', ' — heterozygous → ' + u.map((x) => plainStr([x])).join(' or ') + ': 2 options');
    }).join('\n'));
    let cur = [''];
    const lines = prs.map((p, i) => {
      const u = uniq(p); const nx = []; cur.forEach((c) => u.forEach((x) => nx.push(c + plainStr([x])))); cur = nx;
      return L(lang, (i === 0 ? 'Birinchi juftdan: ' : (i + 1) + '-juftni qo‘shamiz (oldingi har bir variantga yangi juftning har bir varianti yoziladi): '), (i === 0 ? 'Первая пара: ' : 'Добавляем пару ' + (i + 1) + ' (к каждому прежнему варианту — каждый новый): '), (i === 0 ? 'First pair: ' : 'Add pair ' + (i + 1) + ' (each old option × each new option): ')) + cur.join(', ');
    });
    S.push(L(lang, '🌳 **4-qadam. Variantlarni birlashtiramiz:**\n', '🌳 **Шаг 4. Объединяем варианты:**\n', '🌳 **Step 4. Combine the options:**\n') + lines.join('\n'));
    const het = prs.filter((p) => uniq(p).length === 2).length;
    S.push(L(lang, '🔢 **5-qadam. Tekshirish formulasi N = 2ⁿ.** Bu yerda n — geterozigota juftlar soni (gomozigota juftlar variantni ko‘paytirmaydi). Bizda n = ' + het + ', demak N = 2^' + het + ' = ' + Math.pow(2, het) + ' xil gameta. Sanog‘imiz ham ' + t.expectedG.length + ' ta chiqdi — mos keladi ✔.', '🔢 **Шаг 5. Проверка N = 2ⁿ,** n — число гетерозиготных пар. Здесь n = ' + het + ', N = ' + Math.pow(2, het) + '. Совпадает ✔.', '🔢 **Step 5. Check N = 2ⁿ,** n = number of heterozygous pairs. Here n = ' + het + ', N = ' + Math.pow(2, het) + ' ✔.'));
    if (t.linkText) S.push(L(lang, '🔗 **Birikkan genlar:** ' + t.linkText + '. Bir xromosomadagi genlar odatda birga o‘tadi, shuning uchun 4 xil gameta teng EMAS. Krossingover k% bo‘lsa: krossoverli har bir gameta k/2 %, krossoversiz har bir gameta (100 − k)/2 %. «//» belgisi — ikkala gen bitta xromosomada ekanini bildiradi.', '🔗 **Сцепленные гены:** при кроссинговере k% кроссоверные гаметы по k/2 %, некроссоверные по (100−k)/2 %.', '🔗 **Linked genes:** with crossing over k%, each crossover gamete is k/2 %, each non-crossover (100−k)/2 %.') + (t.question ? '\n' + t.question.fullSolution : ''));
    S.push(L(lang, '✅ **Javob:** ' + t.expectedG.map(plainStr).join(', ') + '. Harflar tartibi muhim emas (Aa = aA), odatda bosh harf oldin yoziladi.', '✅ **Ответ:** ' + t.expectedG.map(plainStr).join(', ') + '. Порядок букв не важен.', '✅ **Answer:** ' + t.expectedG.map(plainStr).join(', ') + '. Letter order does not matter.'));
    return S;
  }

  function explainPunnett(t, lang) {
    const S = []; const ord = t.order; const NR = t.rows.length, NC = t.cols.length;
    const sch = t.scheme; const counts = C.countsOf(sch, t.cells); const total = NR * NC;
    S.push(L(lang, '📖 **Belgilar.** P — ota-onalar, × — chatishtirish, F₁ — ularning bolalari (birinchi avlod), ♂ — ota, ♀ — ona. Bu masalada: P: ♂ ' + plainStr(t.father) + ' × ♀ ' + plainStr(t.mother) + '. Pennet katagi — barcha mumkin bo‘lgan bolalarni ko‘rsatuvchi jadval.', '📖 **Обозначения.** P — родители, × — скрещивание, F₁ — дети, ♂ — отец, ♀ — мать. Здесь P: ♂ ' + plainStr(t.father) + ' × ♀ ' + plainStr(t.mother) + '. Решётка Пеннета показывает всех возможных детей.', '📖 **Notation.** P = parents, × = cross, F₁ = children, ♂ father, ♀ mother. Here P: ♂ ' + plainStr(t.father) + ' × ♀ ' + plainStr(t.mother) + '. The Punnett square lists all possible children.'));
    const gm = (tk, gs) => {
      const prs = pairsOf(tk, ord); const het = prs.filter((p) => uniq(p).length === 2).length;
      return plainStr(tk) + ' → ' + prs.map(plainStr).join(' | ') + ' → ' + gs.map(plainStr).join(', ') + '  (N = 2^' + het + ' = ' + gs.length + ')';
    };
    S.push(L(lang, '✂️ **1-qadam. Har bir ota-onaning gametalarini topamiz** (har juftdan bitta harf; gomozigota juft bitta variant beradi, geterozigota — ikkita):\n♂ ' + gm(t.father, t.cols) + '\n♀ ' + gm(t.mother, t.rows), '✂️ **Шаг 1. Гаметы родителей** (по одной букве из пары):\n♂ ' + gm(t.father, t.cols) + '\n♀ ' + gm(t.mother, t.rows), '✂️ **Step 1. Gametes of each parent** (one letter from each pair):\n♂ ' + gm(t.father, t.cols) + '\n♀ ' + gm(t.mother, t.rows)));
    S.push(L(lang, '▦ **2-qadam. Jadval chizamiz.** Ustunlarga ota gametalarini (' + NC + ' ta), satrlarga ona gametalarini (' + NR + ' ta) yozamiz. Urug‘lanishda har bir ona gametasi har bir ota gametasi bilan uchrashishi mumkin, shuning uchun kataklar soni = ' + NR + ' × ' + NC + ' = ' + total + '. Har bir katak — bitta mumkin bo‘lgan bola, hammasi teng ehtimolli (1/' + total + ').', '▦ **Шаг 2. Рисуем таблицу.** Столбцы — гаметы отца (' + NC + '), строки — матери (' + NR + '). Клеток ' + NR + ' × ' + NC + ' = ' + total + '; каждая — один возможный ребёнок, вероятность 1/' + total + '.', '▦ **Step 2. Draw the table.** Columns = father gametes (' + NC + '), rows = mother gametes (' + NR + '). Cells = ' + NR + ' × ' + NC + ' = ' + total + '; each is one possible child, probability 1/' + total + '.'));
    const raw = plainStr(t.rows[0].concat(t.cols[0])); const can = plainStr(t.cells[0][0]);
    let ex = L(lang, '✍️ **3-qadam. Katakni to‘ldirish.** Katak = satr gametasi + ustun gametasi. Masalan, 1-katak: ' + plainStr(t.rows[0]) + ' (ona) + ' + plainStr(t.cols[0]) + ' (ota) = ' + raw + (raw !== can ? ' → harflarni juftlab, bosh harfni oldinga yozamiz: ' + can : '') + '.', '✍️ **Шаг 3. Заполняем клетку:** гамета строки + гамета столбца. 1-я клетка: ' + plainStr(t.rows[0]) + ' + ' + plainStr(t.cols[0]) + ' = ' + raw + (raw !== can ? ' → группируем по парам, заглавная первой: ' + can : '') + '.', '✍️ **Step 3. Fill a cell:** row gamete + column gamete. Cell 1: ' + plainStr(t.rows[0]) + ' + ' + plainStr(t.cols[0]) + ' = ' + raw + (raw !== can ? ' → group by pairs, capital first: ' + can : '') + '.');
    outer: for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const rw = plainStr(t.rows[r].concat(t.cols[c])), cn = plainStr(t.cells[r][c]); if (rw !== cn && (r || c)) { ex += L(lang, '\nYana namuna: ' + plainStr(t.rows[r]) + ' + ' + plainStr(t.cols[c]) + ' = ' + rw + ' → ' + cn + ' (bir juftning harflari yonma-yon, bosh harf oldin: aA = Aa).', '\nЕщё пример: ' + rw + ' → ' + cn + ' (буквы одной пары вместе, заглавная первой).', '\nAnother example: ' + rw + ' → ' + cn + ' (letters of one pair together, capital first).'); break outer; } }
    S.push(ex);
    S.push(L(lang, '📋 **Tayyor jadval** (har bir qatorda bir satr):\n', '📋 **Готовая таблица:**\n', '📋 **Finished table:**\n') + C.gridText(t));
    const tally = {}; t.cells.forEach((row) => row.forEach((c) => { const k = plainStr(c); tally[k] = (tally[k] || 0) + 1; }));
    S.push(L(lang, '🔢 **4-qadam. Genotiplarni sanaymiz** (bir xil kataklarni birga hisoblaymiz):\n', '🔢 **Шаг 4. Считаем генотипы:**\n', '🔢 **Step 4. Count genotypes:**\n') + Object.keys(tally).map((k) => '• ' + k + ' — ' + tally[k] + L(lang, ' ta katak', ' клеток', ' cells')).join('\n') + L(lang, '\nJami: ' + total + ' ta katak.', '\nВсего: ' + total + '.', '\nTotal: ' + total + '.'));
    S.push(L(lang, '🎨 **5-qadam. Fenotipni aniqlaymiz.** ', '🎨 **Шаг 5. Фенотип.** ', '🎨 **Step 5. Phenotype.** ') + L(lang, SCHEME_NOTE[sch][0], SCHEME_NOTE[sch][1], SCHEME_NOTE[sch][2]));
    const members = SCH[sch].classes.map(() => ({})); t.cells.forEach((row) => row.forEach((c) => { const i = SCH[sch].f(c); const k = plainStr(c); members[i][k] = (members[i][k] || 0) + 1; }));
    S.push(L(lang, '🗂 **Sinflar bo‘yicha taqsimot:**\n', '🗂 **Классы:**\n', '🗂 **Classes:**\n') + SCH[sch].classes.map((_, i) => counts[i] ? '• ' + clsLabel(sch, i, lang) + ' = ' + counts[i] + ' ta (' + Object.keys(members[i]).map((k) => k + '×' + members[i][k]).join(', ') + ')' : '').filter(Boolean).join('\n'));
    const nz = counts.filter((x) => x > 0); const g = nz.reduce((a, b) => gcd(a, b), 0) || 1;
    const keepOrder = sch === 'inc1' || sch === 'pcum';
    const shown = keepOrder ? nz : nz.slice().sort((a, b) => b - a);
    S.push(L(lang, '⚖️ **6-qadam. Nisbat.** Sinflardagi kataklar soni: ' + shown.join(', ') + '. ' + (g > 1 ? 'Hammasini umumiy bo‘luvchi ' + g + ' ga bo‘lamiz: ' + shown.map((x) => x / g).join(' : ') + '.' : 'Umumiy bo‘luvchi yo‘q (1), nisbat shu holicha: ' + shown.join(' : ') + '.'), '⚖️ **Шаг 6. Соотношение:** ' + shown.join(', ') + (g > 1 ? ' ÷ ' + g + ' = ' + shown.map((x) => x / g).join(' : ') : '') + '.', '⚖️ **Step 6. Ratio:** ' + shown.join(', ') + (g > 1 ? ' ÷ ' + g + ' = ' + shown.map((x) => x / g).join(' : ') : '') + '.'));
    if (t.question) S.push(L(lang, '❓ **7-qadam. Savolga javob:** ' + t.question.problemText + '\n', '❓ **Шаг 7. Ответ на вопрос:** ' + t.question.problemText + '\n', '❓ **Step 7. Answer:** ' + t.question.problemText + '\n') + t.question.fullSolution + '\n✅ ' + L(lang, 'Javob: ', 'Ответ: ', 'Answer: ') + t.question.options[t.question.correctIndex]);
    return S;
  }

  const WHY = {
    '1.1.4': ['Gameta — jinsiy hujayra; unda har bir allel juftidan faqat BITTASI bo‘ladi.', 'Gomozigota juft (AA, aa): ikkala harf bir xil → gameta faqat shu harfni oladi → 1 xil gameta.', 'Geterozigota juft (Aa): harflar har xil → gameta A yoki a oladi → 2 xil gameta (50% / 50%).'],
    '1.2.7': ['Aa × Aa dan bolalar: 1 AA : 2 Aa : 1 aa — jami 4 qism (jadvaldagi 4 katak).', 'Dominant belgi AA va Aa da ko‘rinadi → 1 + 2 = 3 qism; retsessiv aa → 1 qism. Shuning uchun nisbat 3 : 1.', 'Shartda bitta guruhning soni berilsa: «1 qism = nechta?» ni toping (guruh sonini uning qismlariga bo‘ling), keyin kerakli guruhning qismlariga ko‘paytiring.', 'Tahliliy chatishtirish (Aa × aa): 1 Aa : 1 aa — har biri jami yarmi.', 'Dominantlar ichida geterozigota: 3 qismdan (1 AA + 2 Aa) 2 qismi Aa → 2/3.'],
    '1.2.8': ['Ota-ona genotipini topishda avlodagi retsessiv (aa) ulushiga qarang.', 'Ulushi 1/4 → ikkala ota-ona Aa (Aa × Aa: 3 : 1). Ulushi 1/2 → Aa × aa (1 : 1). Ulushi 0 → kamida bitta ota-ona AA.', 'Retsessiv belgili bola (aa) tug‘ilgan bo‘lsa, har bir ota-onada kamida bittadan «a» allel bo‘lishi shart (bola bittasini otadan, bittasini onadan oladi).'],
    '1.2.9': ['Aa × Aa dan bola: A_ (sog‘lom) ehtimoli 3/4, aa (kasal) ehtimoli 1/4 — buni Pennet katagidan olamiz (4 katakdan 3 tasi A_).', 'Bir nechta mustaqil hodisaning birga sodir bo‘lish ehtimoli — ehtimollar KO‘PAYTMASI («va» so‘zi = ×).', 'Har bir farzandning genotipi oldingisiga bog‘liq emas, shuning uchun ikkinchi bolaning ehtimoli ham o‘sha 1/4 yoki 3/4.'],
    '1.2.10': ['Chala dominantlikda geterozigota oraliq belgi beradi, shuning uchun fenotip va genotip nisbati bir xil: 1 AA : 2 Aa : 1 aa (25% : 50% : 25%).', 'Shartdagi guruhga mos QISMLARNI aniqlang (AA — 1 qism, Aa — 2 qism, aa — 1 qism), 1 qism sonini toping va kerakli guruhga ko‘paytiring.'],
    '1.3.4': ['Gameta turlari soni N = 2ⁿ, bu yerda n — geterozigota juftlar soni. Gomozigota juftlar (AA, cc ...) turlar sonini oshirmaydi.', 'Masalan AaBBCc: Aa va Cc geterozigota, BB gomozigota → n = 2 → N = 4.', '«Qaysi gameta hosil bo‘lmaydi?» savolida gomozigota juftning ikkinchi (boshqa) harfi bo‘lgan gameta noto‘g‘ri: AA dan faqat A tushadi, «a» tushmaydi.'],
    '1.4.4': ['AaBb × AaBb da 4 × 4 = 16 ta katak chiqadi: A_B_ — 9, A_bb — 3, aaB_ — 3, aabb — 1.', 'Jami avlod sonini 16 ga bo‘lib «1 qism» ni topamiz, so‘ng kerakli fenotipning qismlariga (9, 3 yoki 1) ko‘paytiramiz.', 'Faqat bitta belgi bo‘yicha dominant: A_bb + aaB_ = 3 + 3 = 6 qism → 6/16 = 37,5%.', 'Rekombinant (ota-onaga o‘xshamagan): AAbb × aaBB dan F₂ da ota-ona fenotipi A_bb (3) va aaB_ (3) — qolgan 10 qism yangi.'],
    '1.4.5': ['Ko‘paytirish qoidasi: har bir belgini ALOHIDA hisoblab, ehtimollarni ko‘paytiramiz.', 'Misol: AaBb × Aabb da aaB_ ni topamiz. A belgisi: Aa × Aa → aa ehtimoli 1/4. B belgisi: Bb × bb → B_ ehtimoli 1/2. Birga: 1/4 × 1/2 = 1/8.', 'Natijani foizga o‘tkazish: kasr × 100 (1/8 = 12,5%).'],
    '1.5.4': ['Nisbatdan ota-onani topish uchun har bir belgini ALOHIDA tahlil qilamiz: 3 : 1 → Aa × Aa; 1 : 1 → Aa × aa; 1 (ajralish yo‘q) → kamida bitta ota-ona gomozigota.', 'Keyin belgilarni birlashtiramiz: (1:1) × (1:1) = 1:1:1:1 → AaBb × aabb. (3:1) × (1:1) = 3:3:1:1 → AaBb × Aabb. (3:1) × (3:1) = 9:3:3:1 → AaBb × AaBb.'],
    '1.5.5': ['AaBb × aabb: AaBb 4 xil gameta beradi (AB, Ab, aB, ab), aabb esa faqat ab. Shu sababli 4 xil bola chiqadi va ular TENG: 1 : 1 : 1 : 1.', 'Har bir genotip soni = jami ÷ 4.'],
    '1.6.4': ['N = 2ⁿ: n — geterozigota juftlar soni. Uch juft bo‘lsa va uchalasi geterozigota (AaBbCc) → 2³ = 8.', 'Gomozigota juftlar sonni oshirmaydi: AaBbcc → n = 2 → 4 xil.', '«Qaysi gameta hosil bo‘lmaydi» — gomozigota juftning boshqa harfini olgan gameta.'],
    '1.7.1': ['Uch belgi mustaqil, shuning uchun 64 katakli jadval o‘rniga ehtimollarni ko‘paytirish mumkin: 3/4 × 3/4 × 3/4 = 27/64 (A_B_C_).', 'Tahliliy AaBbCc × aabbcc: 8 xil teng bola, har biri 1/8 = 12,5%.', 'Kerakli sinf ehtimoli = (shu sinfdagi kataklar soni) ÷ 64.'],
    '1.7.4': ['n juft geterozigota (o‘z-o‘zidan changlanish): gametalar 2ⁿ; genotip sinflari 3ⁿ (har juft AA, Aa, aa — 3 variant); fenotip sinflari 2ⁿ (to‘liq dominantlikda har belgi 2 variant); Pennet kataklari 4ⁿ = 2ⁿ × 2ⁿ.', 'Misol n = 3: gameta 8, genotip 27, fenotip 8, katak 64.'],
    '1.8.5': ['Avval ota va onaning gametalarini yozamiz: ayolda XX → har bir gameta bitta X; erkakda XY → X yoki Y.', 'Pennet katagi: qiz — XX (ikkinchi X otadan), o‘g‘il — XY (X onadan, Y otadan).', 'Kasallik retsessiv Xʰ da: qiz uchun ikkala X da Xʰ kerak, o‘g‘il uchun bitta Xʰ yetarli.', 'Savoldagi «o‘g‘illar ICHIDA» yoki «qizlar ICHIDA» degani — faqat shu guruhni 100% deb olamiz; «barcha bolalar ichida» bo‘lsa — jami kataklar 100%.'],
    '1.9.5': ['Autosoma geni (A) va jinsiy xromosoma geni (X) alohida xromosomalarda, shuning uchun mustaqil.', 'Pennet katagi 4 × 2: onadan 4 gameta (AXᴴ, AXʰ, aXᴴ, aXʰ), otadan 2 (aXᴴ, aY). Yoki har belgini alohida hisoblab ehtimollarni ko‘paytiring.', 'Natijada har bir katak ikkala belgini beradi: masalan «aa va o‘g‘il, kasal».'],
    '2.3.1': ['Gametalarni yozing: IᴬIᴮ → Iᴬ, Iᴮ; Iᴬi → Iᴬ, i; ii → i.', '2 × 2 jadval tuzing, so‘ng genotipni guruhga aylantiring: ii → I; IᴬIᴬ yoki Iᴬi → II; IᴮIᴮ yoki Iᴮi → III; IᴬIᴮ → IV.'],
    '2.3.2': ['Teskari masala: bolaning guruhidan ota-ona allellarini topamiz.', 'I guruh bola = ii → ikkala ota-onada ham i alleli bor (ular boshqa guruhlarda bo‘lsa — geterozigota: Iᴬi, Iᴮi).', 'IV guruh = IᴬIᴮ → bir ota-onada Iᴬ, ikkinchisida Iᴮ bo‘lishi shart. Hamma 4 guruh chiqishi uchun Iᴬi × Iᴮi kerak.'],
    '2.3.3': ['ABO tizimi va rezus-omil alohida xromosomalarda, shuning uchun mustaqil: ehtimollarni KO‘PAYTIRAMIZ.', 'ABO bo‘yicha guruh ehtimoli — 2×2 jadvaldan; rezus: Rr × rr → 1/2 musbat (Rr), 1/2 manfiy (rr); Rr × Rr → 3/4 musbat, 1/4 manfiy.'],
    '3.3.1': ['AaBb × AaBb dan 16 ta katak chiqadi. Genlar ta’siri turiga qarab bu 16 katak sinflarga bo‘linadi (9:7, 9:6:1, 9:3:4, 12:3:1, 13:3 yoki 15:1).', 'Jami o‘simlik sonini 16 ga bo‘ling («1 qism»), keyin kerakli sinf qismlariga ko‘paytiring.'],
    '3.3.2': ['Teskari masala: berilgan sonlarni eng kichik songa yoki umumiy bo‘luvchiga bo‘lib nisbatga keltiring (jami 16 qism chiqishi kerak).', 'Hosil bo‘lgan nisbatni qoidalar bilan solishtiring: 9:7 — komplementarlik; 9:6:1 — komplementarlik (3 fenotip); 9:3:4 — retsessiv epistaz; 12:3:1 — dominant epistaz; 13:3 — dominant epistaz; 15:1 — polimeriya.'],
    '3.3.3': ['Tahliliy chatishtirish AaBb × aabb: har doim 4 teng genotip: 1 AaBb : 1 Aabb : 1 aaBb : 1 aabb.', 'Endi har bir genotipni ta’sir turi qoidasi bo‘yicha fenotipga ajratamiz va bir xil fenotiplarni qo‘shamiz (masalan, komplementarlik 9:7 da AaBb — bir fenotip, qolgan uchtasi — ikkinchi: 1 : 3).'],
    '3.4.2': ['Kumulyativ polimeriyada har bir dominant allel belgini bir xil miqdorga (Δ) oshiradi.', 'Δ = (maksimum − minimum) ÷ (dominant allellarning eng ko‘p soni = 2n). Qiymat = minimum + (dominant allellar soni) × Δ.', 'F₂ da aniq k ta dominant allelli bolalar ulushi = C(2n, k) ÷ 4ⁿ (C — «nechta usul bilan tanlash»).'],
    '3.4.3': ['Bombey fenomeni: hh bo‘lsa Iᴬ va Iᴮ genlari ishlamaydi, fenotip har doim I guruh.', 'Hh × Hh dan hh ehtimoli 1/4 — bu bolalar qanday ABO genotipda bo‘lsa ham I guruh. Qolgan 3/4 da (H_) guruh odatdagidek ABO qoidasi bo‘yicha.', 'Umumiy ehtimol = (hh bo‘lib I bo‘lganlar) + (H_ va ABO bo‘yicha shu guruh).'],
    '4.1.2': ['Birikkan genlar: krossingover k% bo‘lsa, krossoverli ikki gametaning har biri k/2 %, krossoversiz ikki gametaning har biri (100 − k)/2 %.', 'Sis (AB//ab): krossoversiz — AB va ab. Trans (Ab//aB): krossoversiz — Ab va aB.', 'Erkak drozofilada krossingover bo‘lmaydi — faqat 2 xil gameta, har biri 50%.'],
    '4.2.1': ['Krossingover foizi = (krossover bolalar ÷ jami bolalar) × 100.', 'Krossover bolalar — ota-ona fenotipiga o‘xshamagan, SONI KAM ikki guruh. Soni ko‘p ikki guruh — krossoversiz.'],
    '4.2.2': ['ab//ab bolasi uchun ikkala ota-onadan ham «ab» gametasi kerak. Ehtimol = P(ab) × P(ab).', 'Sis holatida P(ab) = (100 − k)/200, trans holatida P(ab) = k/200 (k — krossingover %).', 'Tahliliy chatishtirishda (× ab//ab) faqat bitta ota-onadan P(ab) ga bog‘liq.'],
    '4.2.3': ['Bitta krossingover bo‘lgan hujayrada 4 ta gametadan faqat 2 tasi krossover bo‘ladi (yarmi).', 'Shuning uchun krossover gametalar % = krossingover bo‘lgan hujayralar % ÷ 2, yoki hujayralar % = 2 × k.'],
    '4.3.1': ['Letal (o‘ldiruvchi) gen: AA zigota embrion davrida nobud bo‘ladi. Aa × Aa: 1 AA (o‘ladi) : 2 Aa : 1 aa.', 'Tirik qolganlar 3 qism: 2 qism Aa, 1 qism aa → nisbat 2 : 1 (3 : 1 EMAS).', 'Shartdagi son TIRIK bolalar soni ekanini, tuxum/zigota soni emasligini tekshiring: tirik = 3 qism, jami zigota = 4 qism.'],
    '4.3.2': ['Ikki letal gen mustaqil: har bir belgi bo‘yicha tirik qolish 3 qism (4 dan 1 tasi o‘ladi), shundan sog‘lom (normal) 1 qism → 1/3.', 'Ikki belgi birga: 1/3 × 1/3 = 1/9 ≈ 11,1%.'],
    '4.4.1': ['Penetrantlik — genotipi bor organizmlarning ichida belgi haqiqatan ko‘ringanlar ulushi (foizda).', 'Ehtimol = (genotip ehtimoli) × (penetrantlik ÷ 100). Aa × Aa da aa ehtimoli 25%; masalan penetrantlik 80% bo‘lsa 25% × 0,8 = 20%.'],
    '4.4.2': ['Avval genotipi bor bolalar sonini topamiz: jami × 1/4 (aa).', 'Keyin ulardan belgi ko‘rinadiganlari: shu sonni penetrantlikka (÷ 100) ko‘paytiramiz.']
  };

  const lastQ = (prob) => { const s = String(prob || '').split(/(?<=[.?!])\s+/).filter(Boolean); for (let i = s.length - 1; i >= 0; i--) if (/\?|toping|aniqlang/i.test(s[i])) return s[i]; return s[s.length - 1] || ''; };
  function explainMcq(st, q, lang) {
    const S = []; const ME = root.MasalaExplain;
    S.push(L(lang, '📌 **Masala nimani so‘rayapti?**  ', '📌 **Что требуется найти?**  ', '📌 **What is asked?**  ') + lastQ(q.problemText));
    const nums = ME ? Array.from(new Set(ME.numsOf(q.problemText))) : [];
    if (nums.length) S.push(L(lang, '🔢 **Masalada berilgan sonlar:** ' + nums.join(', ') + ' (🔵).', '🔢 **Числа из условия:** ' + nums.join(', ') + ' (🔵).', '🔢 **Numbers given:** ' + nums.join(', ') + ' (🔵).'));
    if (WHY[st.id] && lang === 'uz') S.push('🧭 **Yechish usuli — nima uchun aynan shunday?**\n' + WHY[st.id].map((x) => '• ' + x).join('\n'));
    else if (lang !== 'uz') S.push(L(lang, '', '🧭 **Метод:** ' + (q.hint1 || ''), '🧭 **Method:** ' + (q.hint1 || '')));
    if (q.hint1 && lang === 'uz') S.push('📐 **Qoida / formula:** ' + q.hint1 + (q.hint2 ? '\n' + q.hint2 : ''));
    S.push(L(lang, '🧮 **Hisoblash — qadam-baqadam** (son rangi qayerdan kelganini bildiradi):', '🧮 **Вычисление по шагам:**', '🧮 **Step-by-step calculation:**'));
    String(q.fullSolution || '').split('\n').forEach((ln) => ln.split(/(?<=[.;])\s+(?=[A-ZА-Яa-zа-я0-9(])/).forEach((p) => { p = p.trim(); if (p) S.push(L(lang, 'Qadam ', 'Шаг ', 'Step ') + (S.filter((x) => /^(Qadam|Шаг|Step) \d/.test(x)).length + 1) + ': ' + p); }));
    S.push(L(lang, '✅ **Javob:** ', '✅ **Ответ:** ', '✅ **Answer:** ') + q.options[q.correctIndex]);
    S.push(L(lang, '🔁 **O‘zingizni tekshiring:** javobni masala shartiga qaytarib qo‘ying — shart bajarilsa, yechim to‘g‘ri.', '🔁 **Проверка:** подставьте ответ в условие.', '🔁 **Check:** substitute the answer back.'));
    return S;
  }

  root.MG_EXPLAIN = { gamete: explainGamete, punnett: explainPunnett, mcq: explainMcq, WHY };
  BANK.detailOf = function (st, obj, lang) {
    if (obj && obj.detail) return obj.detail;
    if (st.kind === 'gamete') return explainGamete(obj, lang);
    if (st.kind === 'punnett') return explainPunnett(obj, lang);
    return explainMcq(st, obj, lang);
  };
  BANK.sample = function (st, lang) {
    if (st.kind === 'mcq') { const q = st.generate(lang); return { formula: st.formula, problemText: q.problemText, steps: explainMcq(st, q, lang), answer: q.options[q.correctIndex] }; }
    const t = st.kind === 'gamete' ? C.gameteTask(st, lang, st.sample || st.genos[st.genos.length - 1]) : C.punnettTask(st, lang, st.sample || st.pairs[0]);
    if (st.kind === 'gamete') return { formula: st.formula, problemText: L(lang, '«' + plainStr(t.genotype) + '»' + (t.linkText ? ' (' + t.linkText + ')' : '') + ' genotipli organizm hosil qiladigan barcha gametalarni yozing.', 'Запишите все гаметы организма «' + plainStr(t.genotype) + '».', 'Write all gametes of «' + plainStr(t.genotype) + '».'), steps: explainGamete(t, lang), answer: t.expectedG.map(plainStr).join(', ') };
    return { formula: st.formula, problemText: 'P: ♂ ' + plainStr(t.father) + ' × ♀ ' + plainStr(t.mother) + '. ' + L(lang, 'Pennet katagini to‘ldiring va savolga javob bering: ', 'Заполните решётку и ответьте: ', 'Fill the square and answer: ') + t.question.problemText, steps: explainPunnett(t, lang), answer: t.question.options[t.question.correctIndex] };
  };
  BANK.sampleDetail = function (st, lang) {
    if (st.kind === 'mcq') { const q = st.generate(lang); return { steps: explainMcq(st, q, lang), problem: q.problemText }; }
    const t = st.kind === 'gamete' ? C.gameteTask(st, lang, st.sample || st.genos[st.genos.length - 1]) : C.punnettTask(st, lang, st.sample || st.pairs[0]);
    return { steps: st.kind === 'gamete' ? explainGamete(t, lang) : explainPunnett(t, lang), problem: '' };
  };
})(typeof window !== 'undefined' ? window : globalThis);
