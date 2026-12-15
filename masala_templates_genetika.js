// ============================================================================
// BIOHELIX V9.3.0 — "GENETIKA" MASALA SHABLONLARI (mavzu -> daraja -> bosqich)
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
        q._task = t;
        return q;
      }
      const t = punnettTask(st, lang);
      const q = t.question;
      q.problemText = L(lang, 'P: ' + t.parents + '. ', 'P: ' + t.parents + '. ', 'P: ' + t.parents + '. ') + q.problemText;
      q.hint2 = L(lang, 'Pennet katagi:\n', 'Решётка Пеннета:\n', 'Punnett square:\n') + gridText({ cells: t.cells });
      q.fullSolution = q.fullSolution + '\n' + gridText({ cells: t.cells });
      q._task = t;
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
      return { formula: st.formula, problemText: L(lang, '«' + plainStr(t.genotype) + '» genotipli organizm gametalarini yozing.', 'Запишите гаметы организма «' + plainStr(t.genotype) + '».', 'Write the gametes of «' + plainStr(t.genotype) + '».'), steps, answer: t.expectedG.map(plainStr).join(', '), task: t };
    }
    const t = punnettTask(st, lang, st.sample || st.pairs[0]);
    const steps = [
      L(lang, 'Ota gametalari (ustunlar): ' + t.cols.map(plainStr).join(', '), 'Гаметы отца (столбцы): ' + t.cols.map(plainStr).join(', '), 'Father gametes (columns): ' + t.cols.map(plainStr).join(', ')),
      L(lang, 'Ona gametalari (satrlar): ' + t.rows.map(plainStr).join(', '), 'Гаметы матери (строки): ' + t.rows.map(plainStr).join(', '), 'Mother gametes (rows): ' + t.rows.map(plainStr).join(', ')),
      L(lang, 'Har bir katak = satr gametasi + ustun gametasi:', 'Каждая клетка = гамета строки + гамета столбца:', 'Each cell = row gamete + column gamete:') + '\n' + gridText(t),
      t.question.fullSolution
    ];
    return { formula: st.formula, problemText: 'P: ' + t.parents + '  → ' + L(lang, 'Pennet katagini to‘ldiring.', 'Заполните решётку Пеннета.', 'Fill the Punnett square.'), steps, answer: t.question.options[t.question.correctIndex], task: t };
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

  // ---------- V9.3 KENGAYTMALAR: 3.5-3.6, 4.5-4.7, 5-BOB, 6-BOB ----------
  function g3_5_1_tri_epistasis(lang) {
    const mode = pick(['potato', 'onion', 'chicken']);
    if (mode === 'potato') {
      const k = pick([10, 20, 30, 50]);
      const tot = 64 * k, w = 19 * k;
      return Q(
        L(lang,
          'Kartoshka tugunagi rangi 3 juft noallel gen bilan boshqariladi (fenotipik ajralish 27 qizil : 9 pushti : 9 ko‘k : 19 oq). AaBbCc × AaBbCc dan jami ' + tot + ' ta tugunak olinsa, oq tugunaklar nechta?',
          'Цвет клубней картофеля (3 пары неаллельных генов, расщепление 27 красных : 9 розовых : 9 синих : 19 белых). Из ' + tot + ' клубней при AaBbCc × AaBbCc сколько белых?',
          'Potato tuber color (3 non-allelic gene pairs, ratio 27 red : 9 pink : 9 blue : 19 white). Out of ' + tot + ' tubers from AaBbCc × AaBbCc, how many are white?'
        ),
        S(w), numD(w, Math.max(1, 9 * k)),
        '27 : 9 : 9 : 19 (jami 64 qism)', '',
        tot + ' × (19 / 64) = ' + w
      );
    }
    if (mode === 'onion') {
      const k = pick([10, 20, 40]);
      const tot = 64 * k, r = 9 * k;
      return Q(
        L(lang,
          'Piyoz boshi rangi 3 juft gen ta’sirida 52 oq : 9 qizil : 3 sariq nisbatda ajraladi. Jami ' + tot + ' ta piyoz olinsa, qizil piyozlar soni nechta?',
          'Окраска луковиц (3 пары генов, расщепление 52 белых : 9 красных : 3 жёлтых). Из ' + tot + ' луковиц сколько красных?',
          'Onion bulb color (3 gene pairs, ratio 52 white : 9 red : 3 yellow). Out of ' + tot + ' bulbs, how many are red?'
        ),
        S(r), numD(r, Math.max(1, 3 * k)),
        '52 : 9 : 3 (jami 64 qism)', '',
        tot + ' × (9 / 64) = ' + r
      );
    }
    const k = pick([20, 40, 60, 100]);
    const tot = 16 * k, col = 3 * k;
    return Q(
      L(lang,
        'Tovuqlarda pat rangini C geni yuzaga chiqaradi, ingibitor I geni bo‘g‘adi (13 oq : 3 rangli). CcIi × CcIi dan ' + tot + ' ta jo‘jada rangli patlilar nechta?',
        'У кур окраску даёт ген C, ингибитор I подавляет (13 белых : 3 окрашенных). Из ' + tot + ' цыплят при CcIi × CcIi сколько окрашенных?',
        'In chickens, C produces color and inhibitor I suppresses it (13 white : 3 colored). Out of ' + tot + ' chicks from CcIi × CcIi, how many are colored?'
      ),
      S(col), numD(col, Math.max(1, 13 * k)),
      '13 oq : 3 rangli (C_ii)', '',
      tot + ' × (3 / 16) = ' + col
    );
  }

  function g3_5_2_modifier_dup(lang) {
    if (Math.random() < 0.55) {
      const k = pick([10, 20, 40, 80]);
      const tot = 16 * k, sev = 3 * k;
      return Q(
        L(lang,
          'Modifikator gen: B_ — braxidaktiliya, N — kuchaytiruvchi modifikator (B_NN og‘ir = 3/16, B_Nn o‘rtacha = 6/16, B_nn yengil = 3/16, bb__ sog‘lom = 4/16). BbNn × BbNn dan ' + tot + ' ta farzandda og‘ir shakl (B_NN) nechta?',
          'Модификатор: B_ — брахидактилия, N — усиливающий модификатор (B_NN тяжёлая 3/16). Из ' + tot + ' потомков BbNn × BbNn сколько с тяжёлой формой (B_NN)?',
          'Modifier gene: B_ brachydactyly, N enhancer modifier (B_NN severe 3/16). Out of ' + tot + ' offspring from BbNn × BbNn, how many have severe form (B_NN)?'
        ),
        S(sev), numD(sev, Math.max(1, 6 * k)),
        'B_NN = 3/16', '',
        tot + ' × (3 / 16) = ' + sev
      );
    }
    const k = pick([20, 30, 50, 100]);
    const tot = 8 * k, part3 = 3 * k;
    return Q(
      L(lang,
        'Duplikat komplementarlikda (3 : 5 fenotipik nisbat) jami ' + tot + ' ta avlod olindi. 3 ulushga to‘g‘ri keluvchi individlar soni nechta?',
        'При дупликатном комплементарном действии (отношение 3 : 5) получено ' + tot + ' потомков. Сколько особей в доле «3»?',
        'Under duplicate complementarity (3 : 5 ratio) out of ' + tot + ' offspring, how many belong to the «3» share?'
      ),
      S(part3), numD(part3, Math.max(1, 5 * k)),
      '3 : 5 (jami 8 qism)', '',
      tot + ' × (3 / 8) = ' + part3
    );
  }

  function g3_6_1_viability(lang) {
    const k = pick([20, 40, 50, 100]);
    const tot = 6 * k, het = 4 * k;
    return Q(
      L(lang,
        'Zigota yashovchanligi: AA (50%), Aa (100%), aa (50%) → 0,5 : 2 : 0,5 = 1 : 4 : 1 nisbat. Aa × Aa dan tirik qolgan ' + tot + ' ta organizmdan nechtasi Aa genotipli?',
        'Жизнеспособность зигот: AA (50%), Aa (100%), aa (50%) → 1 : 4 : 1. Из ' + tot + ' выживших при Aa × Aa сколько особей Aa?',
        'Zygote viability: AA (50%), Aa (100%), aa (50%) → 1 : 4 : 1. Out of ' + tot + ' survivors from Aa × Aa, how many are Aa?'
      ),
      S(het), numD(het, Math.max(1, k)),
      '1 AA : 4 Aa : 1 aa (jami 6 qism)', '',
      tot + ' × (4 / 6) = ' + het
    );
  }

  function g3_6_2_chi_square(lang) {
    const cases = [
      { o1: 55, o2: 45, e1: 50, e2: 50, ans: '1', d: ['2', '0,5', '4', '1,5'] },
      { o1: 110, o2: 90, e1: 100, e2: 100, ans: '2', d: ['1', '4', '0,5', '3'] },
      { o1: 80, o2: 40, e1: 90, e2: 30, ans: '4,44', d: ['1,11', '3,33', '2,22', '5,56'] },
      { o1: 160, o2: 40, e1: 150, e2: 50, ans: '2,67', d: ['1,33', '0,67', '4', '3,5'] }
    ];
    const c = pick(cases);
    return Q(
      L(lang,
        'Kuzatilgan (O) sonlar ' + c.o1 + ' va ' + c.o2 + ', kutilgan (E) sonlar ' + c.e1 + ' va ' + c.e2 + '. Pirsonning χ² (xi-kvadrat) mezonini toping.',
        'Наблюдаемые (O): ' + c.o1 + ' и ' + c.o2 + ', ожидаемые (E): ' + c.e1 + ' и ' + c.e2 + '. Вычислите критерий χ² Пирсона.',
        'Observed (O): ' + c.o1 + ' and ' + c.o2 + ', expected (E): ' + c.e1 + ' and ' + c.e2 + '. Calculate Pearson’s χ².'
      ),
      c.ans, c.d,
      'χ² = Σ[(O − E)² / E]', '',
      'χ² = ' + c.ans
    );
  }

  function g4_5_1_x_co(lang) {
    const rf = pick([10, 12, 16, 20]);
    const nonCoHalf = (100 - rf) / 2;
    return Q(
      L(lang,
        'Gemofiliya (h) va daltonizm (d) genlari X-xromosomada birikkan, krossingover ' + rf + '%. XᴴᴰXʰᵈ (sis) × XᴴᴰY nikohda o‘g‘illarning necha foizi ikkala belgi (XʰᵈY) bilan tug‘iladi?',
        'Гемофилия (h) и дальтонизм (d) сцеплены в X-хромосоме, кроссинговер ' + rf + '%. XᴴᴰXʰᵈ (цис) × XᴴᴰY: какой % сыновей родится XʰᵈY?',
        'Hemophilia (h) and color blindness (d) are X-linked, crossover ' + rf + '%. XᴴᴰXʰᵈ (cis) × XᴴᴰY: what % of sons are XʰᵈY?'
      ),
      pc(nonCoHalf), [pc(rf / 2), pc(rf), pc(100 - rf), '25%'],
      'Nokrossover gameta = (100 − k) / 2', '',
      '(100 − ' + rf + ') / 2 = ' + pc(nonCoHalf)
    );
  }

  function g4_6_interference(lang) {
    const d1 = pick([10, 20]), d2 = pick([20, 30]), coefC = pick([0.5, 0.8]);
    const expPct = (d1 / 100) * (d2 / 100) * 100;
    const obsPct = Math.round(expPct * coefC * 100) / 100;
    const interf = Math.round((1 - coefC) * 100) / 100;
    return Q(
      L(lang,
        'A—B—C genlar tartibida A–B = ' + d1 + '%, B–C = ' + d2 + '%, kuzatilgan qo‘sh krossingover ' + fmt(obsPct) + '%. Interferensiya koeffitsienti (I) nechaga teng?',
        'Порядок генов A—B—C: A–B = ' + d1 + '%, B–C = ' + d2 + '%, наблюдаемый двойной кроссинговер ' + fmt(obsPct) + '%. Чему равна интерференция (I)?',
        'Gene order A—B—C: A–B = ' + d1 + '%, B–C = ' + d2 + '%, observed DCO ' + fmt(obsPct) + '%. What is interference (I)?'
      ),
      fmt(interf), [fmt(coefC), fmt(Math.max(0.1, interf - 0.2)), '0,25', '0,75'].filter((x) => x !== fmt(interf)).slice(0, 4),
      'I = 1 − (Kuzatilgan QK / Nazariy QK)', '',
      'C = ' + fmt(coefC) + ' → I = 1 − ' + fmt(coefC) + ' = ' + fmt(interf)
    );
  }

  function g4_7_map(lang) {
    const ab = pick([8, 10, 12]), bc = pick([14, 16, 18]), ac = ab + bc;
    return Q(
      L(lang,
        'Krossingover chastotalari: A–B = ' + ab + '%, B–C = ' + bc + '%, A–C = ' + ac + '%. Xromosoma xaritasida chekka genlar orasidagi masofa (cM) nechaga teng?',
        'Частоты кроссинговера: A–B = ' + ab + '%, B–C = ' + bc + '%, A–C = ' + ac + '%. Расстояние между крайними генами на карте (cM)?',
        'Crossover frequencies: A–B = ' + ab + '%, B–C = ' + bc + '%, A–C = ' + ac + '%. Distance between outer genes on map (cM)?'
      ),
      ac + ' cM', [ab + ' cM', bc + ' cM', (ac + 4) + ' cM', (bc - ab) + ' cM'],
      'A—B—C: A–C = A–B + B–C', '',
      ab + ' + ' + bc + ' = ' + ac + ' cM'
    );
  }

  function g5_1_hw_het(lang) {
    const qVal = pick([0.1, 0.2, 0.3, 0.4]);
    const pVal = Math.round((1 - qVal) * 100) / 100;
    const hetPct = Math.round(2 * pVal * qVal * 1000) / 10;
    const recPct = Math.round(qVal * qVal * 1000) / 10;
    return Q(
      L(lang,
        'Xardi-Vaynberg muvozanatidagi populyatsiyada retsessiv (aa) belgi ' + fmt(recPct) + '% uchraydi. Geterozigota (Aa) organizmlar ulushi necha foiz?',
        'В равновесной популяции по Харди — Вайнбергу рецессивный признак (aa) составляет ' + fmt(recPct) + '%. Какова доля гетерозигот (Aa) в %?',
        'In a Hardy-Weinberg equilibrium population, recessive trait (aa) is ' + fmt(recPct) + '%. What is the % of heterozygotes (Aa)?'
      ),
      pc(hetPct), ['50%', '25%', pc(Math.round(pVal * pVal * 1000) / 10), '36%'].filter((x) => x !== pc(hetPct)).slice(0, 4),
      'p + q = 1; 2pq', '',
      'q = ' + fmt(qVal) + ', p = ' + fmt(pVal) + ' → 2pq = ' + pc(hetPct)
    );
  }

  function g5_2_hw_carriers(lang) {
    const qVal = pick([0.01, 0.02, 0.05]);
    const pVal = Math.round((1 - qVal) * 100) / 100;
    const pop = 10000;
    const carriers = Math.round(2 * pVal * qVal * pop);
    return Q(
      L(lang,
        'Retsessiv allel chastotasi q = ' + fmt(qVal) + '. ' + pop + ' kishilik muvozanatdagi populyatsiyada geterozigota tashuvchilar (Aa) soni nechta?',
        'Частота рецессивного аллеля q = ' + fmt(qVal) + '. В равновесной популяции из ' + pop + ' человек сколько носителей (Aa)?',
        'Recessive allele frequency q = ' + fmt(qVal) + '. In an equilibrium population of ' + pop + ', how many carriers (Aa)?'
      ),
      S(carriers), numD(carriers, Math.max(10, Math.round(pop * qVal * qVal))),
      'N × 2pq', '',
      pop + ' × 2 × ' + fmt(pVal) + ' × ' + fmt(qVal) + ' = ' + carriers
    );
  }

  function g6_1_mult_alleles(lang) {
    if (Math.random() < 0.5) {
      return Q(
        L(lang,
          'Ota IV (IᴬIᴮ, Dd), ona I (ii, dd). II qon guruhli, rezus-manfiy (Iᴬidd) bola tug‘ilish ehtimoli necha foiz?',
          'Отец IV (IᴬIᴮ, Dd), мать I (ii, dd). Вероятность ребёнка II группы, Rh− (Iᴬidd) в %?',
          'Father IV (IᴬIᴮ, Dd), mother I (ii, dd). Probability of group II, Rh− (Iᴬidd) child in %?'
        ),
        '25%', ['50%', '12,5%', '75%', '0%'],
        'P(Iᴬi) × P(dd)', '',
        '0,5 × 0,5 = 25%'
      );
    }
    const tot = pick([80, 120, 160, 200]);
    const him = tot / 4;
    return Q(
      L(lang,
        'Quyonlarda ko‘p allellik (C > cᶜʰ > cʰ > c). cᶜʰc × cʰc chatishtirishdan olingan ' + tot + ' ta quyonchadan nechtasi gimolay (cʰc) rangli bo‘ladi?',
        'Множественный аллелизм у кроликов (C > cᶜʰ > cʰ > c). При cᶜʰc × cʰc из ' + tot + ' крольчат сколько гималайских (cʰc)?',
        'Multiple alleles in rabbits (C > cᶜʰ > cʰ > c). From cᶜʰc × cʰc out of ' + tot + ' bunnies, how many are Himalayan (cʰc)?'
      ),
      S(him), numD(him, Math.max(1, tot / 2)),
      '1 cᶜʰcʰ : 1 cᶜʰc : 1 cʰc : 1 cc', '',
      tot + ' × (1 / 4) = ' + him
    );
  }

  function g6_2_zw(lang) {
    const tot = pick([100, 200, 400]);
    const barred = tot / 2;
    return Q(
      L(lang,
        'Tovuqlarda ZW (urg‘ochi) va ZZ (erkak). Chipor rang (B) Z-xromosomada dominant. ZᴮZᵇ × ZᵇW dan ' + tot + ' ta jo‘jada chipor patlilar nechta?',
        'У кур ZW (самки) и ZZ (самцы), полосатость B доминантна в Z. Из ' + tot + ' цыплят при ZᴮZᵇ × ZᵇW сколько полосатых?',
        'In chickens ZW (female) and ZZ (male), barring B is dominant on Z. Out of ' + tot + ' chicks from ZᴮZᵇ × ZᵇW, how many are barred?'
      ),
      S(barred), numD(barred, Math.max(1, tot / 4)),
      'ZᴮZᵇ × ZᵇW → 50% chipor', '',
      tot + ' / 2 = ' + barred
    );
  }

  function g6_3_endosperm(lang) {
    return Q(
      L(lang,
        'Makkajo‘xorida endosperm rangi: sariq (Y) oq (y) ustidan dominant. Ona (yy) × changchi (YY) changlanishda triploid endosperm (3n) genotipi qanday?',
        'Эндосперм кукурузы: жёлтый (Y) доминирует над белым (y). При опылении матери (yy) отцом (YY) генотип триплоидного эндосперма (3n)?',
        'Corn endosperm: yellow (Y) dominant over white (y). Mother (yy) × pollen (YY): genotype of triploid endosperm (3n)?'
      ),
      'Yyy', ['YYY', 'YYy', 'yyy', 'Yy'],
      'Markaziy hujayra (yy) + spermiy (Y) = Yyy', '',
      'yy + Y = Yyy (3n)'
    );
  }

  const LV = (level, title, summary, stages) => ({ level, title, summary, stages });
  const T = TT;
  const gm = (lang) => g_gameteN(lang, 3, 6);
  const pairsAll = [['Aa', 'Aa'], ['Aa', 'aa'], ['AA', 'Aa'], ['AA', 'aa'], ['aa', 'Aa'], ['Aa', 'AA']];
  const sexPairs = [['X^HY', 'X^HX^H'], ['X^HY', 'X^HX^h'], ['X^HY', 'X^hX^h'], ['X^hY', 'X^HX^H'], ['X^hY', 'X^HX^h'], ['X^hY', 'X^hX^h']];
  const bloodPairs = [['I^Ai', 'I^Bi'], ['I^AI^B', 'ii'], ['I^Ai', 'I^Ai'], ['I^AI^B', 'I^AI^B'], ['I^Bi', 'I^Bi'], ['ii', 'I^Ai'], ['ii', 'I^Bi'], ['I^AI^A', 'ii']];
  const CH = [
    { id: 1, title: T('1-bob. Gametalar va avlod', 'Глава 1. Гаметы и потомство', 'Chapter 1. Gametes and offspring'), summary: T('Mono-, di-, triduragay, jinsga birikkan irsiyat (asosiy bob • 10 daraja)', 'Моно-, ди-, тригибридное, сцепленное с полом наследование (10 уровней)', 'Mono-, di-, trihybrid, sex-linked inheritance (10 levels)'),
      levels: [
        LV(1, T('1-daraja', '1-й уровень', 'Level 1'), T('AA, Aa, aa', 'AA, Aa, aa', 'AA, Aa, aa'), [
          G('1.1.1', T('1-bosqich', '1-й этап', 'Stage 1'), 'AA → A;  Aa → A, a', ['AA', 'Aa', 'aa'], { rand: true, sample: 'Aa' }),
          M('1.1.2', T('2-bosqich', '2-й этап', 'Stage 2'), 'N = 2ⁿ', g_monoGameteCount)]),
        LV(2, T('2-daraja', '2-й уровень', 'Level 2'), T('2×2 Pennet katagi', 'Решётка 2×2', '2×2 square'), [
          P('1.2.1', T('1-bosqich', '1-й этап', 'Stage 1'), '3 : 1; 1 : 2 : 1; 1 : 1', 'full', pairsAll, ['mono', 'inc1'], 'mix', { sample: ['Aa', 'Aa'] }),
          M('1.2.2', T('2-bosqich', '2-й этап', 'Stage 2'), '3 : 1; 1 : 1', g_mendel),
          M('1.2.3', T('3-bosqich', '3-й этап', 'Stage 3'), 'k / N', g_parents),
          M('1.2.4', T('4-bosqich', '4-й этап', 'Stage 4'), '(3/4)ⁿ', g_prob),
          M('1.2.5', T('5-bosqich', '5-й этап', 'Stage 5'), '1 : 2 : 1', g_incomplete)]),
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
          M('3.4.3', T('Bombey fenomeni', 'Бомбейский феномен', 'Bombay phenomenon'), 'hh → I guruh', c_bombay)]),
        LV(5, T('3.5 Murakkab noallel ta’sirlar', '3.5 Сложные неаллельные взаимодействия', '3.5 Complex non-allelic interactions'), T('27:9:9:19, 52:9:3, 13:3, modifikator, 3:5', '27:9:9:19, 52:9:3, 13:3, модификатор, 3:5', '27:9:9:19, 52:9:3, 13:3, modifier, 3:5'), [
          M('3.5.1', T('Triduragay epistaz (27:9:9:19 / 52:9:3 / 13:3)', 'Тригибридный эпистаз', 'Trihybrid epistasis'), '64 / 16 qism', g3_5_1_tri_epistasis),
          M('3.5.2', T('Modifikator genlar va duplikat (3:5)', 'Модификаторы и дубликаты (3:5)', 'Modifiers & duplicates (3:5)'), '3/16 va 3/8', g3_5_2_modifier_dup)
        ]),
        LV(6, T('3.6 Yashovchanlik va χ² mezoni', '3.6 Жизнеспособность и критерий χ²', '3.6 Viability & χ² test'), T('0,5:2:0,5 = 1:4:1 va Pirson χ²', '1:4:1 и критерий χ² Пирсона', '1:4:1 and Pearson χ²'), [
          M('3.6.1', T('Zigota yashovchanlik foizlari', 'Жизнеспособность зигот', 'Zygote viability %'), '1 : 4 : 1', g3_6_1_viability),
          M('3.6.2', T('Pirsonning χ² (xi-kvadrat) mezoni', 'Критерий χ² Пирсона', 'Pearson χ² criterion'), 'χ² = Σ[(O − E)² / E]', g3_6_2_chi_square)
        ])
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
          M('4.4.2', T('Penetrantlik: sonlar', 'Пенетрантность: числа', 'Penetrance: counts'), 'N × 1/4 × p', p_pene2)]),
        LV(5, T('4.5 X-xromosoma krossingoveri', '4.5 Кроссинговер в X-хромосоме', '4.5 X-chromosome crossing over'), T('Gemofiliya + daltonizm', 'Гемофилия + дальтонизм', 'Hemophilia + color blindness'), [
          M('4.5.1', T('X-xromosomadagi 2 gen krossingoveri', '2 гена в X-хромосоме', '2 X-linked genes'), '(100 − k) / 2', g4_5_1_x_co)
        ]),
        LV(6, T('4.6 Interferensiya (I)', '4.6 Интерференция (I)', '4.6 Interference (I)'), T('Qo‘sh krossingover va I = 1 − C', 'Двойной кроссинговер и I = 1 − C', 'DCO and I = 1 − C'), [
          M('4.6.1', T('Uch nuqtali krossingover va interferensiya', 'Интерференция при кроссинговере', 'Crossover interference'), 'I = 1 − C', g4_6_interference)
        ]),
        LV(7, T('4.7 Xromosoma xaritasi', '4.7 Хромосомная карта', '4.7 Chromosome map'), T('A—B—C masofalar (cM)', 'Расстояния A—B—C (cM)', 'Distances A—B—C (cM)'), [
          M('4.7.1', T('Xromosoma xaritasini tuzish', 'Построение хромосомной карты', 'Constructing chromosome map'), 'A–C = A–B + B–C', g4_7_map)
        ])
      ] }    ,
    { id: 5, title: T('5-bob. Populyatsion genetika (Xardi-Vaynberg)', 'Глава 5. Популяционная генетика (Харди — Вайнберг)', 'Chapter 5. Population genetics (Hardy-Weinberg)'), summary: T('p + q = 1, p² + 2pq + q² = 1, geterozigota tashuvchilar', 'p + q = 1, p² + 2pq + q² = 1, носители', 'p + q = 1, p² + 2pq + q² = 1, carriers'),
      levels: [
        LV(1, T('Xardi-Vaynberg hisoblari', 'Расчёты Харди — Вайнберга', 'Hardy-Weinberg calculations'), T('2pq va tashuvchilar soni', '2pq и число носителей', '2pq and carrier counts'), [
          M('5.1.1', T('Geterozigotalar ulushi (%)', 'Доля гетерозигот (%)', 'Heterozygote share (%)'), '2pq × 100%', g5_1_hw_het),
          M('5.1.2', T('Retsessiv gen tashuvchilar', 'Носители рецессивного гена', 'Recessive allele carriers'), 'N × 2pq', g5_2_hw_carriers)
        ])
      ]
    },
    { id: 6, title: T('6-bob. Ko‘p allellik, ZW/ZZ, Endosperm (3n)', 'Глава 6. Множественный аллелизм, ZW/ZZ, Эндосперм', 'Chapter 6. Multiple alleles, ZW/ZZ, Endosperm'), summary: T('ABO + Rh, quyon mo‘ynasi, qushlar ZW/ZZ, triploid endosperm', 'ABO + Rh, кролики, ZW/ZZ, эндосперм 3n', 'ABO + Rh, rabbits, ZW/ZZ, triploid endosperm'),
      levels: [
        LV(1, T('Maxsus irsiylanish turlari', 'Особые типы наследования', 'Special inheritance types'), T('Ko‘p allellik, ZW/ZZ, 3n', 'Множественный аллелизм, ZW/ZZ, 3n', 'Multiple alleles, ZW/ZZ, 3n'), [
          M('6.1.1', T('Ko‘p allellik (ABO + Rh / quyon)', 'Множественный аллелизм', 'Multiple alleles'), 'Iᴬ, Iᴮ, i / C > cᶜʰ > cʰ > c', g6_1_mult_alleles),
          M('6.2.1', T('Jinsga bog‘liq irsiylanish (ZW / ZZ)', 'Наследование ZW / ZZ', 'ZW / ZZ inheritance'), 'ZᴮZᵇ × ZᵇW', g6_2_zw),
          M('6.3.1', T('Triploid endosperm (3n)', 'Триплоидный эндосперм (3n)', 'Triploid endosperm (3n)'), '2n + n = 3n', g6_3_endosperm)
        ])
      ]
    }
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
