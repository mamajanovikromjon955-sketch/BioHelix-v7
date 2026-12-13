// ============================================================================
// BIOHELIX V8.9 — MASALA BANKINI KENGAYTIRISH (DNK test to'plami asosida)
// Eski shablonlar (1.1–9.4) O'ZGARTIRILMAGAN. Bu fayl ularga 16 ta yangi bosqich qo'shadi.
// Yuklanish tartibi: masala_templates_dnk.js -> masala_templates_dnk_ext.js -> masala_engine.js
// ============================================================================
(function () {
  'use strict';
  const BANK = window.MASALA_DNK_BANK;
  if (!BANK || !BANK.levels) return;

  const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const fn = (n) => (typeof n === 'number' && !Number.isInteger(n)) ? String(Math.round(n * 100) / 100).replace('.', ',') : String(n);
  const T = (uz, ru, en) => ({ uz: uz, ru: ru || uz, en: en || uz });
  const tx = (lang, t) => (t && (t[lang] || t.uz)) || '';
  const nm2 = (n1) => Math.round(n1 * 34) / 100;           // n × 0,34
  const UNIT = {
    ta: { uz: ' ta', ru: '', en: '' }, nm: { uz: ' nm', ru: ' нм', en: ' nm' }, pct: { uz: '%', ru: '%', en: '%' },
    kJ: { uz: ' kJ', ru: ' кДж', en: ' kJ' }, mol: { uz: ' mol', ru: ' моль', en: ' mol' }, none: { uz: '', ru: '', en: '' }
  };
  const show = (v, u, lang) => (typeof v === 'function') ? v(lang) : fn(v) + (UNIT[u] || UNIT.none)[lang];

  function buildOptions(correctText, distractorTexts) {
    const unique = [String(correctText)];
    for (const d of distractorTexts) {
      const s = String(d);
      if (s && !unique.includes(s)) unique.push(s);
      if (unique.length === 4) break;
    }
    let pad = 1;
    while (unique.length < 4) {
      const fb = String(correctText).replace(/(\d+)/, (m) => String(parseInt(m, 10) + pad * 12));
      unique.push(unique.includes(fb) ? String(correctText) + ' (' + pad + ')' : fb);
      pad++;
    }
    const idx = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return { options: idx.map((i) => unique[i]), correctIndex: idx.indexOf(0) };
  }

  function render(o, lang) {
    const u = o.u || 'ta';
    const ws = (o.w || []).filter((x) => x !== o.a && (typeof x !== 'number' || (isFinite(x) && x > 0))).map((x) => show(x, u, lang));
    const r = buildOptions(show(o.a, u, lang), ws);
    return { problemText: tx(lang, o.q), options: r.options, correctIndex: r.correctIndex,
      hint1: o.h1, hint2: tx(lang, o.h2), fullSolution: tx(lang, o.f), _d: o.d };
  }

  function mk(id, title, formula, sample, variants) {
    const p = id.split('.').map(Number);
    return {
      id: id, level: p[0], stage: p[1], title: title, formula: formula,
      getSample(lang) {
        return { problemText: tx(lang, sample.q), formula: sample.f, steps: sample.s.map((s) => tx(lang, s)), answer: tx(lang, sample.a) };
      },
      generate(lang) { return render(pick(variants)(), lang); }
    };
  }
  const SEQ = (n) => { let s = ''; for (let i = 0; i < n; i++) s += 'ATGC'[ri(0, 3)]; return s; };
  const MR = { A: 'U', T: 'A', G: 'C', C: 'G' };
  const toMrna = (s) => s.split('').map((c) => MR[c]).join('');

  const NEW = {};   // darajaga qo'shiladigan yangi bosqichlar: { '1': [..], '2': [..], ... }
  const add = (lv, st) => { (NEW[lv] = NEW[lv] || []).push(st); };

  // ============================ 1.7 ============================
  add(1, mk('1.7',
    T('1.7-bosqich. Fosfodiefir bog‘lari va foiz ↔ son o‘tishlari', 'Этап 1.7. Фосфодиэфирные связи и переход проценты ↔ числа', 'Stage 1.7. Phosphodiester Bonds and Percent ↔ Count Conversions'),
    'F = N − 2;  N = F + 2;  H = N + G = 2A + 3G',
    { q: T('DNK fragmentida 898 ta fosfodiefir bog‘i bor. Adenin (A) nukleotidlari 15% bo‘lsa, jami vodorod bog‘lar sonini toping.',
           'В фрагменте ДНК 898 фосфодиэфирных связей. Если аденина (A) 15%, найдите общее число водородных связей.',
           'A DNA fragment has 898 phosphodiester bonds. If adenine (A) is 15%, find the total number of hydrogen bonds.'),
      f: 'N = F + 2;  G% = 50% − A%;  H = N + G',
      s: [T('1-qadam: N = 898 + 2 = 900 ta.', '1-й шаг: N = 898 + 2 = 900.', 'Step 1: N = 898 + 2 = 900.'),
          T('2-qadam: G = 50% − 15% = 35%; G = 900 · 0,35 = 315 ta.', '2-й шаг: G = 50% − 15% = 35%; G = 900 · 0,35 = 315.', 'Step 2: G = 50% − 15% = 35%; G = 900 · 0.35 = 315.'),
          T('3-qadam: H = N + G = 900 + 315 = 1215 ta.', '3-й шаг: H = N + G = 900 + 315 = 1215.', 'Step 3: H = N + G = 900 + 315 = 1215.')],
      a: T('1215 ta', '1215', '1215') },
    [
      function () {
        const A = ri(10, 40) * 10, G = ri(10, 50) * 10, N = 2 * (A + G), F = N - 2, V = 2 * A + 3 * G;
        return { q: T(`DNK fragmentida ${F} ta fosfodiefir bog‘i bor. Adenin (A) nukleotidlari ${A} ta bo‘lsa, jami vodorod bog‘lar sonini toping.`,
            `В фрагменте ДНК ${F} фосфодиэфирных связей. Если аденина (A) ${A}, найдите общее число водородных связей.`,
            `A DNA fragment has ${F} phosphodiester bonds. If adenine (A) = ${A}, find the total number of hydrogen bonds.`),
          a: V, w: [2 * A + 3 * (G - 1), 3 * A + 2 * G, N + A], h1: 'N = F + 2;  G = N/2 − A;  H = 2A + 3G',
          h2: T(`N = ${F} + 2 = ${N}; G = ${N}/2 − ${A} = ${G}.`, `N = ${F} + 2 = ${N}; G = ${N}/2 − ${A} = ${G}.`, `N = ${F} + 2 = ${N}; G = ${N}/2 − ${A} = ${G}.`),
          f: T(`N = ${F}+2 = ${N}; G = ${N / 2}−${A} = ${G}; H = 2·${A}+3·${G} = ${V} ta.`, `N = ${F}+2 = ${N}; G = ${N / 2}−${A} = ${G}; H = 2·${A}+3·${G} = ${V}.`, `N = ${F}+2 = ${N}; G = ${N / 2}−${A} = ${G}; H = 2·${A}+3·${G} = ${V}.`),
          d: { t: '17a', F: F, A: A, ans: V } };
      },
      function () {
        const N = pick([800, 1000, 1200, 1400, 1600, 2000]), p = pick([10, 15, 20, 25, 30, 35]);
        const F = N - 2, A = N * p / 100, G = N * (50 - p) / 100, V = N + G;
        return { q: T(`DNK fragmentida ${F} ta fosfodiefir bog‘i bor. Adenin (A) nukleotidlari ${p}% bo‘lsa, jami vodorod bog‘lar sonini toping.`,
            `В фрагменте ДНК ${F} фосфодиэфирных связей. Если аденина (A) ${p}%, найдите общее число водородных связей.`,
            `A DNA fragment has ${F} phosphodiester bonds. If adenine (A) is ${p}%, find the total number of hydrogen bonds.`),
          a: V, w: [F + G, N + A, N + G + 2], h1: 'N = F + 2;  G% = 50% − A%;  H = N + G',
          h2: T(`N = ${N}; G = ${50 - p}% → ${G} ta.`, `N = ${N}; G = ${50 - p}% → ${G}.`, `N = ${N}; G = ${50 - p}% → ${G}.`),
          f: T(`N = ${F}+2 = ${N}; G = 50%−${p}% = ${50 - p}% → ${G} ta; H = ${N}+${G} = ${V} ta.`, `N = ${F}+2 = ${N}; G = 50%−${p}% = ${50 - p}% → ${G}; H = ${N}+${G} = ${V}.`, `N = ${F}+2 = ${N}; G = 50%−${p}% = ${50 - p}% → ${G}; H = ${N}+${G} = ${V}.`),
          d: { t: '17b', F: F, p: p, ans: V } };
      },
      function () {
        const N = pick([1000, 1200, 1500, 2000, 2400]), p = pick([10, 15, 20, 25, 30]), A = N * p / 100, G = 50 - p;
        return { u: 'pct', q: T(`DNK fragmentida ${N} ta nukleotid mavjud. Adenin (A) nukleotidlari ${A} ta bo‘lsa, guanin (G) nukleotidlari necha foizni tashkil qiladi?`, `В фрагменте ДНК ${N} нуклеотидов. Если аденина (A) ${A}, сколько процентов составляет гуанин (G)?`, `A DNA fragment has ${N} nucleotides. If adenine (A) = ${A}, what percent is guanine (G)?`),
          a: G, w: [p, 100 - 2 * p, 50 + p], h1: 'A% = A/N · 100%;  G% = 50% − A%', h2: T(`A = ${A} → ${A}/${N} · 100% = ${p}%; T = ${p}%.`, `A = ${A} → ${p}%; T = ${p}%.`, `A = ${A} → ${p}%; T = ${p}%.`),
          f: T(`A% = ${A}/${N} · 100% = ${p}%; G% = 50% − ${p}% = ${G}%.`, `A% = ${p}%; G% = 50% − ${p}% = ${G}%.`, `A% = ${p}%; G% = 50% − ${p}% = ${G}%.`), d: { t: '17c', N: N, A: A, ans: G } };
      }
    ]));

  // ============================ 2.5 ============================
  add(2, mk('2.5',
    T('2.5-bosqich. Zanjir ketma-ketligi, N va F bo‘yicha DNK uzunligi', 'Этап 2.5. Длина ДНК по последовательности цепи, N и F', 'Stage 2.5. DNA Length from Strand Sequence, N and F'),
    'L = (N/2) · 0,34 nm;  N = F + 2;  F = N − 2',
    { q: T('DNK fragmentida 698 ta fosfodiefir bog‘i bor bo‘lsa, DNK uzunligini toping.', 'В фрагменте ДНК 698 фосфодиэфирных связей. Найдите длину ДНК.', 'A DNA fragment has 698 phosphodiester bonds. Find the DNA length.'),
      f: 'N = F + 2;  L = (N/2) · 0,34',
      s: [T('1-qadam: N = 698 + 2 = 700 ta.', '1-й шаг: N = 698 + 2 = 700.', 'Step 1: N = 698 + 2 = 700.'),
          T('2-qadam: bitta zanjirda 700 / 2 = 350 ta nukleotid.', '2-й шаг: в одной цепи 700 / 2 = 350 нуклеотидов.', 'Step 2: one strand has 700 / 2 = 350 nucleotides.'),
          T('3-qadam: L = 350 · 0,34 = 119 nm.', '3-й шаг: L = 350 · 0,34 = 119 нм.', 'Step 3: L = 350 · 0.34 = 119 nm.')],
      a: T('119 nm', '119 нм', '119 nm') },
    [
      function () {
        const n = ri(8, 14), s = SEQ(n), L = nm2(n);
        return { u: 'nm', q: T(`DNK fragmentining 1-zanjirida ${s} nukleotidlar ketma-ketligi mavjud. DNK uzunligini toping (nm).`, `В 1-й цепи фрагмента ДНК последовательность ${s}. Найдите длину ДНК (нм).`, `The 1st strand of a DNA fragment has the sequence ${s}. Find the DNA length (nm).`),
          a: L, w: [nm2(2 * n), nm2(n - 1), nm2(n + 1)], h1: 'L = (bitta zanjirdagi nukleotidlar) · 0,34',
          h2: T(`Bitta zanjirda ${n} ta nukleotid bor.`, `В одной цепи ${n} нуклеотидов.`, `One strand has ${n} nucleotides.`),
          f: T(`${n} · 0,34 = ${fn(L)} nm (DNK uzunligi bitta zanjirga qarab hisoblanadi).`, `${n} · 0,34 = ${fn(L)} нм (длина ДНК считается по одной цепи).`, `${n} · 0.34 = ${fn(L)} nm (DNA length is counted along one strand).`),
          d: { t: '25a', n: n, ans: L } };
      },
      function () {
        const n1 = ri(30, 150) * 10, N = 2 * n1, L = nm2(n1);
        return { u: 'nm', q: T(`DNK fragmentida ${N} ta nukleotid bor. DNK uzunligini toping (nm).`, `В фрагменте ДНК ${N} нуклеотидов. Найдите длину ДНК (нм).`, `A DNA fragment has ${N} nucleotides. Find the DNA length (nm).`),
          a: L, w: [nm2(N), nm2(n1 - 1), nm2(n1) * 10], h1: 'L = (N/2) · 0,34', h2: T(`Bitta zanjirda ${N}/2 = ${n1} ta nukleotid.`, `В одной цепи ${N}/2 = ${n1}.`, `One strand: ${N}/2 = ${n1}.`),
          f: T(`L = ${n1} · 0,34 = ${fn(L)} nm.`, `L = ${n1} · 0,34 = ${fn(L)} нм.`, `L = ${n1} · 0.34 = ${fn(L)} nm.`), d: { t: '25b', N: N, ans: L } };
      },
      function () {
        const n1 = ri(100, 450), N = 2 * n1, F = N - 2, L = nm2(n1);
        return { u: 'nm', q: T(`DNK fragmentida ${F} ta fosfodiefir bog‘i bor bo‘lsa, DNK uzunligini toping (nm).`, `В фрагменте ДНК ${F} фосфодиэфирных связей. Найдите длину ДНК (нм).`, `A DNA fragment has ${F} phosphodiester bonds. Find the DNA length (nm).`),
          a: L, w: [nm2(F), nm2(n1 - 1), nm2(N)], h1: 'N = F + 2;  L = (N/2) · 0,34', h2: T(`N = ${F} + 2 = ${N}.`, `N = ${F} + 2 = ${N}.`, `N = ${F} + 2 = ${N}.`),
          f: T(`N = ${N}; bitta zanjirda ${n1} ta; L = ${n1} · 0,34 = ${fn(L)} nm.`, `N = ${N}; в одной цепи ${n1}; L = ${n1} · 0,34 = ${fn(L)} нм.`, `N = ${N}; one strand ${n1}; L = ${n1} · 0.34 = ${fn(L)} nm.`), d: { t: '25c', F: F, ans: L } };
      },
      function () {
        const n1 = ri(50, 300) * 2, N = 2 * n1, F = N - 2, L = nm2(n1);
        return { q: T(`DNK fragmentining uzunligi ${fn(L)} nm. Shu fragmentdagi fosfodiefir bog‘lar sonini toping.`, `Длина фрагмента ДНК — ${fn(L)} нм. Найдите число фосфодиэфирных связей.`, `A DNA fragment is ${fn(L)} nm long. Find the number of phosphodiester bonds.`),
          a: F, w: [N, n1 - 1, N - 1], h1: 'n₁ = L / 0,34;  N = 2n₁;  F = N − 2', h2: T(`Bitta zanjirda ${fn(L)} / 0,34 = ${n1} ta nukleotid.`, `В одной цепи ${fn(L)} / 0,34 = ${n1}.`, `One strand: ${fn(L)} / 0.34 = ${n1}.`),
          f: T(`n₁ = ${n1}; N = ${N}; F = ${N} − 2 = ${F} ta.`, `n₁ = ${n1}; N = ${N}; F = ${N} − 2 = ${F}.`, `n₁ = ${n1}; N = ${N}; F = ${N} − 2 = ${F}.`), d: { t: '25d', L: L, ans: F } };
      }
    ]));

  // ============================ 2.6 ============================
  add(2, mk('2.6',
    T('2.6-bosqich. Uzunlik va qo‘shimcha shart bo‘yicha bog‘lar', 'Этап 2.6. Связи по длине и дополнительному условию', 'Stage 2.6. Bonds from Length and an Extra Condition'),
    'n₁ = L/0,34;  A + C = n₁;  H = N + G;  F = N − 2;  H − F = G + 2',
    { q: T('DNK fragmentining uzunligi 170 nm. A va C nukleotidlari 2:3 nisbatda bo‘lsa, DNKdagi vodorod bog‘lar sonini toping.', 'Длина фрагмента ДНК — 170 нм. Если A и C относятся как 2:3, найдите число водородных связей.', 'A DNA fragment is 170 nm long. If A and C are in the ratio 2:3, find the number of hydrogen bonds.'),
      f: 'n₁ = L/0,34;  A + C = n₁;  H = 2A + 3G',
      s: [T('1-qadam: bitta zanjirda 170 / 0,34 = 500 ta nukleotid; A + C = 500.', '1-й шаг: в одной цепи 170 / 0,34 = 500; A + C = 500.', 'Step 1: one strand has 170 / 0.34 = 500; A + C = 500.'),
          T('2-qadam: 2x + 3x = 500 ⇒ x = 100; A = 200, C = G = 300.', '2-й шаг: 2x + 3x = 500 ⇒ x = 100; A = 200, C = G = 300.', 'Step 2: 2x + 3x = 500 ⇒ x = 100; A = 200, C = G = 300.'),
          T('3-qadam: H = 2·200 + 3·300 = 1300 ta.', '3-й шаг: H = 2·200 + 3·300 = 1300.', 'Step 3: H = 2·200 + 3·300 = 1300.')],
      a: T('1300 ta', '1300', '1300') },
    [
      function () {
        const r = pick([[2, 3], [3, 2], [1, 4], [3, 7], [2, 5], [3, 5]]), x = ri(20, 80), n1 = (r[0] + r[1]) * x, A = r[0] * x, C = r[1] * x, N = 2 * n1, V = 2 * A + 3 * C, L = nm2(n1);
        return { q: T(`DNK fragmentining uzunligi ${fn(L)} nm. A va C nukleotidlari ${r[0]}:${r[1]} nisbatda bo‘lsa, DNKdagi vodorod bog‘lar sonini toping.`, `Длина фрагмента ДНК — ${fn(L)} нм. Если A и C относятся как ${r[0]}:${r[1]}, найдите число водородных связей.`, `A DNA fragment is ${fn(L)} nm long. If A and C are in the ratio ${r[0]}:${r[1]}, find the number of hydrogen bonds.`),
          a: V, w: [3 * A + 2 * C, N + A, n1 + C], h1: 'A + C = n₁;  A = px, C = qx;  H = 2A + 3C', h2: T(`n₁ = ${fn(L)}/0,34 = ${n1}; x = ${n1}/${r[0] + r[1]} = ${x}.`, `n₁ = ${fn(L)}/0,34 = ${n1}; x = ${x}.`, `n₁ = ${fn(L)}/0.34 = ${n1}; x = ${x}.`),
          f: T(`n₁ = ${n1}; x = ${x}; A = ${A}, C = G = ${C}; H = 2·${A} + 3·${C} = ${V} ta.`, `n₁ = ${n1}; x = ${x}; A = ${A}, C = G = ${C}; H = 2·${A} + 3·${C} = ${V}.`, `n₁ = ${n1}; x = ${x}; A = ${A}, C = G = ${C}; H = 2·${A} + 3·${C} = ${V}.`), d: { t: '26a', L: L, p: r[0], q: r[1], ans: V } };
      },
      function () {
        const r = pick([[3, 2], [2, 3], [1, 4], [3, 7]]), x = ri(20, 80), n1 = (r[0] + r[1]) * x, Cc = r[1] * x, N = 2 * n1, V = N + Cc, F = N - 2, L = nm2(n1);
        return { q: T(`DNK fragmentining uzunligi ${fn(L)} nm. T va C nukleotidlari ${r[0]}:${r[1]} nisbatda bo‘lsa, DNKdagi jami bog‘lar (vodorod + fosfodiefir) sonini toping.`, `Длина фрагмента ДНК — ${fn(L)} нм. Если T и C относятся как ${r[0]}:${r[1]}, найдите общее число связей (водородные + фосфодиэфирные).`, `A DNA fragment is ${fn(L)} nm long. If T and C are in the ratio ${r[0]}:${r[1]}, find the total number of bonds (hydrogen + phosphodiester).`),
          a: V + F, w: [V, F, V + F + 2], h1: 'H = N + G;  F = N − 2;  jami = H + F', h2: T(`n₁ = ${n1}; N = ${N}; G = ${Cc}.`, `n₁ = ${n1}; N = ${N}; G = ${Cc}.`, `n₁ = ${n1}; N = ${N}; G = ${Cc}.`),
          f: T(`H = ${N} + ${Cc} = ${V}; F = ${N} − 2 = ${F}; jami = ${V + F} ta.`, `H = ${N} + ${Cc} = ${V}; F = ${N} − 2 = ${F}; всего = ${V + F}.`, `H = ${N} + ${Cc} = ${V}; F = ${N} − 2 = ${F}; total = ${V + F}.`), d: { t: '26b', L: L, p: r[0], q: r[1], ans: V + F } };
      },
      function () {
        const G = ri(10, 50) * 10, n1 = ri(30, 90) * 10 + G, N = 2 * n1, V = N + G, F = N - 2, k = G + 2, L = nm2(n1);
        return { q: T(`DNK fragmentining uzunligi ${fn(L)} nm. Vodorod va fosfodiefir bog‘lar farqi ${k} ga teng bo‘lsa, jami bog‘lar sonini toping.`, `Длина фрагмента ДНК — ${fn(L)} нм. Разность числа водородных и фосфодиэфирных связей равна ${k}. Найдите общее число связей.`, `A DNA fragment is ${fn(L)} nm long. The difference between hydrogen and phosphodiester bonds is ${k}. Find the total number of bonds.`),
          a: V + F, w: [V, F, V + F + 2], h1: 'H − F = G + 2;  H = N + G;  F = N − 2', h2: T(`G = ${k} − 2 = ${G}; N = ${N}.`, `G = ${k} − 2 = ${G}; N = ${N}.`, `G = ${k} − 2 = ${G}; N = ${N}.`),
          f: T(`G = ${G}; N = ${N}; H = ${V}; F = ${F}; jami = ${V + F} ta.`, `G = ${G}; N = ${N}; H = ${V}; F = ${F}; всего = ${V + F}.`, `G = ${G}; N = ${N}; H = ${V}; F = ${F}; total = ${V + F}.`), d: { t: '26c', L: L, k: k, ans: V + F } };
      }
    ]));

  // ============================ 3.5 ============================
  add(3, mk('3.5',
    T('3.5-bosqich. Zanjirdan i-RNK ketma-ketligi va uratsil soni', 'Этап 3.5. Последовательность и-РНК по цепи; число урацила', 'Stage 3.5. mRNA Sequence from a Strand; Uracil Count'),
    'A→U,  T→A,  G→C,  C→G  (matritsa zanjirga komplementar)',
    { q: T('DNK fragmentining 1-zanjirida AATCCGTAG nukleotidlar ketma-ketligi mavjud. Shu zanjirdan sintezlangan i-RNK ketma-ketligini toping.', 'В 1-й цепи фрагмента ДНК последовательность AATCCGTAG. Найдите последовательность и-РНК, синтезированной на этой цепи.', 'The 1st strand of a DNA fragment is AATCCGTAG. Find the mRNA sequence synthesized from this strand.'),
      f: 'A→U,  T→A,  G→C,  C→G',
      s: [T('1-qadam: i-RNK matritsa zanjirga komplementar sintezlanadi.', '1-й шаг: и-РНК синтезируется комплементарно матричной цепи.', 'Step 1: mRNA is synthesized complementary to the template strand.'),
          T('2-qadam: A→U, A→U, T→A, C→G, C→G, G→C, T→A, A→U, G→C.', '2-й шаг: A→U, A→U, T→A, C→G, C→G, G→C, T→A, A→U, G→C.', 'Step 2: A→U, A→U, T→A, C→G, C→G, G→C, T→A, A→U, G→C.')],
      a: T('UUAGGCAUC', 'UUAGGCAUC', 'UUAGGCAUC') },
    [
      function () {
        let s, a, w;
        for (let k = 0; k < 40; k++) {
          s = SEQ(ri(9, 12)); a = toMrna(s);
          w = [s.replace(/T/g, 'U'), s.split('').map((c) => ({ A: 'T', T: 'A', G: 'C', C: 'G' }[c])).join(''), a.split('').reverse().join('')];
          if (new Set([a].concat(w)).size === 4) break;
        }
        return { u: 'none', q: T(`DNK fragmentining 1-zanjirida ${s} nukleotidlar ketma-ketligi mavjud. Shu zanjirdan sintezlangan i-RNK ketma-ketligini toping.`, `В 1-й цепи фрагмента ДНК последовательность ${s}. Найдите последовательность и-РНК, синтезированной на этой цепи.`, `The 1st strand of a DNA fragment is ${s}. Find the mRNA sequence synthesized from this strand.`),
          a: function () { return a; }, w: w.map((x) => function () { return x; }), h1: 'A→U,  T→A,  G→C,  C→G', h2: T('i-RNK da timin (T) bo‘lmaydi, uning o‘rnida uratsil (U) turadi.', 'В и-РНК нет тимина (T), вместо него урацил (U).', 'mRNA has no thymine (T); uracil (U) is used instead.'),
          f: T(`${s} → ${a}`, `${s} → ${a}`, `${s} → ${a}`), d: { t: '35a', s: s, ans: a } };
      },
      function () {
        const s = SEQ(ri(15, 24)), nA = s.split('A').length - 1, nT = s.split('T').length - 1, nG = s.split('G').length - 1;
        return { q: T(`DNK fragmentining 1-zanjirida ${s} nukleotidlar ketma-ketligi mavjud. Shu zanjirdan sintezlangan i-RNK tarkibida uratsil (U) nechta?`, `В 1-й цепи фрагмента ДНК последовательность ${s}. Сколько урацила (U) в и-РНК, синтезированной на этой цепи?`, `The 1st strand of a DNA fragment is ${s}. How many uracil (U) nucleotides are in the mRNA synthesized from it?`),
          a: nA, w: [nT, nG, nA + nT], h1: 'U i-RNK da matritsadagi A ga komplementar', h2: T('Zanjirdagi A larni sanang.', 'Посчитайте A в цепи.', 'Count the A nucleotides in the strand.'),
          f: T(`Zanjirda A lar soni = ${nA}, demak i-RNK da U = ${nA} ta.`, `A в цепи = ${nA}, значит U в и-РНК = ${nA}.`, `A in the strand = ${nA}, so U in the mRNA = ${nA}.`), d: { t: '35b', s: s, ans: nA } };
      }
    ]));

  // ============================ 3.6 ============================
  add(3, mk('3.6',
    T('3.6-bosqich. N, i-RNK, aminokislotalar va uzunlik o‘rtasidagi bog‘liqlik', 'Этап 3.6. Связь N, и-РНК, аминокислот и длины', 'Stage 3.6. Linking N, mRNA, Amino Acids and Length'),
    'n(i-RNK) = N/2;  AK = n(i-RNK)/3 = N/6;  L = n(i-RNK) · 0,34',
    { q: T('DNK fragmentida 300 ta nukleotid bor. Shu DNKdan sintezlangan i-RNK nukleotidlari soni (a) va uzunligini (b) toping.', 'В фрагменте ДНК 300 нуклеотидов. Найдите число нуклеотидов (а) и длину (б) синтезированной и-РНК.', 'A DNA fragment has 300 nucleotides. Find the number of nucleotides (a) and the length (b) of the mRNA synthesized from it.'),
      f: 'n(i-RNK) = N/2;  L = n(i-RNK) · 0,34',
      s: [T('1-qadam: i-RNK DNKning faqat bitta zanjiridan ko‘chiriladi: 300 / 2 = 150 ta.', '1-й шаг: и-РНК копируется только с одной цепи: 300 / 2 = 150.', 'Step 1: mRNA copies only one strand: 300 / 2 = 150.'),
          T('2-qadam: L = 150 · 0,34 = 51 nm.', '2-й шаг: L = 150 · 0,34 = 51 нм.', 'Step 2: L = 150 · 0.34 = 51 nm.')],
      a: T('a) 150 ta; b) 51 nm', 'а) 150; б) 51 нм', 'a) 150; b) 51 nm') },
    [
      function () {
        const N = 2 * ri(50, 300), m = N / 2, L = nm2(m);
        const mk2 = (x, y) => function (l) { return l === 'uz' ? `a) ${fn(x)} ta; b) ${fn(y)} nm` : l === 'ru' ? `а) ${fn(x)}; б) ${fn(y)} нм` : `a) ${fn(x)}; b) ${fn(y)} nm`; };
        return { u: 'none', q: T(`DNK fragmentida ${N} ta nukleotid bor. Shu DNKdan sintezlangan i-RNK nukleotidlari soni (a) va uzunligini (b) toping.`, `В фрагменте ДНК ${N} нуклеотидов. Найдите число нуклеотидов (а) и длину (б) синтезированной и-РНК.`, `A DNA fragment has ${N} nucleotides. Find the number of nucleotides (a) and the length (b) of the mRNA synthesized from it.`),
          a: mk2(m, L), w: [mk2(N, nm2(N)), mk2(m, nm2(N)), mk2(N, L)], h1: 'n(i-RNK) = N / 2;  L = n · 0,34', h2: T(`i-RNK bitta zanjirdan: ${N}/2 = ${m}.`, `и-РНК с одной цепи: ${N}/2 = ${m}.`, `mRNA from one strand: ${N}/2 = ${m}.`),
          f: T(`a) ${N}/2 = ${m} ta; b) ${m} · 0,34 = ${fn(L)} nm.`, `а) ${N}/2 = ${m}; б) ${m} · 0,34 = ${fn(L)} нм.`, `a) ${N}/2 = ${m}; b) ${m} · 0.34 = ${fn(L)} nm.`), d: { t: '36a', N: N, ans: L } };
      },
      function () {
        const k = ri(40, 400), N = 6 * k;
        return { q: T(`DNK fragmenti tarkibida ${N} ta nukleotid bo‘lsa, shu fragment asosida sintezlangan oqsil tarkibidagi aminokislotalar sonini toping.`, `В фрагменте ДНК ${N} нуклеотидов. Найдите число аминокислот в белке, синтезированном по этому фрагменту.`, `A DNA fragment has ${N} nucleotides. Find the number of amino acids in the protein synthesized from it.`),
          a: k, w: [N / 3, N / 2, N / 12], h1: 'AK = N / 6 (DNKda 1 AK ga 6 nukleotid)', h2: T(`i-RNK: ${N}/2 = ${N / 2} ta; har 3 nukleotid = 1 AK.`, `и-РНК: ${N}/2 = ${N / 2}; каждые 3 нуклеотида = 1 АК.`, `mRNA: ${N}/2 = ${N / 2}; every 3 nucleotides = 1 AA.`),
          f: T(`${N} / 6 = ${k} ta aminokislota.`, `${N} / 6 = ${k} аминокислот.`, `${N} / 6 = ${k} amino acids.`), d: { t: '36b', N: N, ans: k } };
      },
      function () {
        const k = ri(40, 400), m = 3 * k;
        return { q: T(`i-RNK tarkibida ${m} ta nukleotid bo‘lsa, shu i-RNK asosida sintezlangan oqsil tarkibidagi aminokislotalar sonini toping.`, `В составе и-РНК ${m} нуклеотидов. Найдите число аминокислот в синтезированном белке.`, `An mRNA has ${m} nucleotides. Find the number of amino acids in the protein synthesized from it.`),
          a: k, w: [m / 6, m, m * 3], h1: 'AK = n(i-RNK) / 3', h2: T('1 aminokislota = 1 triplet = 3 nukleotid.', '1 аминокислота = 1 триплет = 3 нуклеотида.', '1 amino acid = 1 triplet = 3 nucleotides.'),
          f: T(`${m} / 3 = ${k} ta.`, `${m} / 3 = ${k}.`, `${m} / 3 = ${k}.`), d: { t: '36c', m: m, ans: k } };
      },
      function () {
        const k = ri(40, 400);
        return { q: T(`Oqsil tarkibida ${k} ta aminokislota bo‘lsa, shu oqsilni kodlovchi DNK tarkibidagi azot asoslari (nukleotidlar) sonini toping.`, `Белок состоит из ${k} аминокислот. Найдите число азотистых оснований (нуклеотидов) в кодирующей его ДНК.`, `A protein has ${k} amino acids. Find the number of nitrogenous bases (nucleotides) in the DNA encoding it.`),
          a: 6 * k, w: [3 * k, 2 * k, 12 * k], h1: 'N = 6 · AK', h2: T('1 AK = 3 nukleotid (bitta zanjirda), 2 ta zanjirda 6 ta.', '1 АК = 3 нуклеотида в одной цепи, в двух цепях — 6.', '1 AA = 3 nucleotides per strand, 6 in both strands.'),
          f: T(`${k} · 3 = ${3 * k} (bitta zanjir); ${3 * k} · 2 = ${6 * k} ta.`, `${k} · 3 = ${3 * k} (одна цепь); ${3 * k} · 2 = ${6 * k}.`, `${k} · 3 = ${3 * k} (one strand); ${3 * k} · 2 = ${6 * k}.`), d: { t: '36d', k: k, ans: 6 * k } };
      },
      function () {
        const r = pick([[2, 3], [3, 2], [2, 5], [1, 4]]), x = ri(20, 80), A = r[0] * x, C = r[1] * x, V = 2 * A + 3 * C, m = (r[0] + r[1]) * x, L = nm2(m);
        return { u: 'nm', q: T(`DNK fragmentida ${V} ta vodorod bog‘i bor. A va C nukleotidlari ${r[0]}:${r[1]} nisbatda bo‘lsa, shu DNKdan sintezlangan i-RNK uzunligini toping (nm).`, `В фрагменте ДНК ${V} водородных связей. Если A и C относятся как ${r[0]}:${r[1]}, найдите длину синтезированной и-РНК (нм).`, `A DNA fragment has ${V} hydrogen bonds. If A and C are in the ratio ${r[0]}:${r[1]}, find the length of the mRNA synthesized from it (nm).`),
          a: L, w: [nm2(2 * m), nm2(V), nm2(m - x)], h1: 'H = 2A + 3C;  n(i-RNK) = A + C', h2: T(`A = ${r[0]}x, C = ${r[1]}x: ${2 * r[0] + 3 * r[1]}x = ${V} ⇒ x = ${x}.`, `A = ${r[0]}x, C = ${r[1]}x: ${2 * r[0] + 3 * r[1]}x = ${V} ⇒ x = ${x}.`, `A = ${r[0]}x, C = ${r[1]}x: ${2 * r[0] + 3 * r[1]}x = ${V} ⇒ x = ${x}.`),
          f: T(`x = ${x}; A + C = ${m} = n(i-RNK); L = ${m} · 0,34 = ${fn(L)} nm.`, `x = ${x}; A + C = ${m} = n(и-РНК); L = ${m} · 0,34 = ${fn(L)} нм.`, `x = ${x}; A + C = ${m} = n(mRNA); L = ${m} · 0.34 = ${fn(L)} nm.`), d: { t: '36e', p: r[0], q: r[1], V: V, ans: L } };
      }
    ]));

  // ============================ 3.7 ============================
  add(3, mk('3.7',
    T('3.7-bosqich. Peptid bog‘lar: ajralgan suv va sarflangan energiya', 'Этап 3.7. Пептидные связи: выделившаяся вода и затраченная энергия', 'Stage 3.7. Peptide Bonds: Water Released and Energy Spent'),
    'peptid bog‘ = AK − 1;  suv (mol) = peptid bog‘lar soni;  E = (AK − 1) · e',
    { q: T('Purin asoslari T nukleotidlaridan 2,5 marta ko‘p, vodorod bog‘lari soni 1560 ta bo‘lgan DNK asosida oqsil sintezlash uchun necha kJ energiya sarflanadi? (1 ta peptid bog‘ uchun 160 kJ)', 'В ДНК пуринов в 2,5 раза больше, чем T, а водородных связей 1560. Сколько кДж энергии потрачено на синтез белка по этой ДНК? (160 кДж на 1 пептидную связь)', 'In a DNA the purines are 2.5 times more than T and there are 1560 hydrogen bonds. How many kJ are spent synthesizing the protein? (160 kJ per peptide bond)'),
      f: 'G = 1,5T;  H = 6,5T;  N = 5T;  AK = N/6;  E = (AK − 1) · 160',
      s: [T('1-qadam: A + G = 2,5T, A = T ⇒ G = 1,5T; H = 2T + 4,5T = 6,5T = 1560 ⇒ T = 240, G = 360.', '1-й шаг: A + G = 2,5T, A = T ⇒ G = 1,5T; H = 6,5T = 1560 ⇒ T = 240, G = 360.', 'Step 1: A + G = 2.5T, A = T ⇒ G = 1.5T; H = 6.5T = 1560 ⇒ T = 240, G = 360.'),
          T('2-qadam: N = 2(240 + 360) = 1200; AK = 1200 / 6 = 200; peptid bog‘ = 199.', '2-й шаг: N = 1200; АК = 1200 / 6 = 200; пептидных связей 199.', 'Step 2: N = 1200; AA = 1200 / 6 = 200; peptide bonds = 199.'),
          T('3-qadam: E = 199 · 160 = 31840 kJ.', '3-й шаг: E = 199 · 160 = 31840 кДж.', 'Step 3: E = 199 · 160 = 31840 kJ.')],
      a: T('31840 kJ', '31840 кДж', '31840 kJ') },
    [
      function () {
        const m = 3 * ri(40, 300), AK = m / 3, w = AK - 1;
        return { u: 'mol', q: T(`DNKning bitta zanjiridan ${m} ta nukleotidli i-RNK sintezlanib, undan oqsil hosil bo‘ldi. Peptid bog‘lar hosil bo‘lishida necha mol suv ajraladi? (1 peptid bog‘ = 1 mol H₂O)`, `С одной цепи ДНК синтезирована и-РНК из ${m} нуклеотидов, затем белок. Сколько моль воды выделится при образовании пептидных связей? (1 связь = 1 моль H₂O)`, `An mRNA of ${m} nucleotides was made from one DNA strand and a protein was built from it. How many moles of water are released forming the peptide bonds? (1 bond = 1 mol H₂O)`),
          a: w, w: [AK, AK + 1, m - 1], h1: 'AK = n/3;  suv (mol) = AK − 1', h2: T(`AK = ${m}/3 = ${AK}.`, `АК = ${m}/3 = ${AK}.`, `AA = ${m}/3 = ${AK}.`),
          f: T(`AK = ${AK}; peptid bog‘ = ${AK} − 1 = ${w}; suv = ${w} mol.`, `АК = ${AK}; связей = ${AK} − 1 = ${w}; вода = ${w} моль.`, `AA = ${AK}; bonds = ${AK} − 1 = ${w}; water = ${w} mol.`), d: { t: '37a', m: m, ans: w } };
      },
      function () {
        const e = pick([120, 150, 160]), r = pick([2.5, 3]);
        let T0, G, V, AK;
        if (r === 2.5) { T0 = 6 * ri(10, 50); G = 1.5 * T0; V = 6.5 * T0; AK = (2 * (T0 + G)) / 6; }
        else { T0 = ri(100, 400); G = 2 * T0; V = 8 * T0; AK = T0; }
        const E = (AK - 1) * e, rr = fn(r);
        return { u: 'kJ', q: T(`Purin asoslari T nukleotidlaridan ${rr} marta ko‘p, vodorod bog‘lari soni ${V} ta bo‘lgan DNK asosida oqsil sintezlash uchun necha kJ energiya sarflanadi? (1 ta peptid bog‘ uchun ${e} kJ)`,
            `В ДНК пуринов в ${rr} раза больше, чем T, а водородных связей ${V}. Сколько кДж энергии потрачено на синтез белка по этой ДНК? (${e} кДж на 1 пептидную связь)`,
            `In a DNA the purines are ${rr} times more than T and there are ${V} hydrogen bonds. How many kJ are spent synthesizing the protein? (${e} kJ per peptide bond)`),
          a: E, w: [AK * e, (AK - 2) * e, (AK + 1) * e], h1: 'A + G = r·T;  H = 2T + 3G;  AK = N/6;  E = (AK − 1)·e', h2: T(`G = ${fn(r - 1)}·T; T = ${T0}, G = ${G}.`, `G = ${fn(r - 1)}·T; T = ${T0}, G = ${G}.`, `G = ${fn(r - 1)}·T; T = ${T0}, G = ${G}.`),
          f: T(`T = ${T0}, G = ${G}; N = ${2 * (T0 + G)}; AK = ${AK}; peptid bog‘ = ${AK - 1}; E = ${AK - 1} · ${e} = ${E} kJ.`, `T = ${T0}, G = ${G}; N = ${2 * (T0 + G)}; АК = ${AK}; связей ${AK - 1}; E = ${AK - 1} · ${e} = ${E} кДж.`, `T = ${T0}, G = ${G}; N = ${2 * (T0 + G)}; AA = ${AK}; bonds ${AK - 1}; E = ${AK - 1} · ${e} = ${E} kJ.`), d: { t: '37b', r: r, V: V, e: e, ans: E } };
      }
    ]));

  // ============================ 3.8 ============================
  add(3, mk('3.8',
    T('3.8-bosqich. Oqsil va DNK parametrlari o‘rtasida tenglama', 'Этап 3.8. Уравнение между параметрами белка и ДНК', 'Stage 3.8. Equation Linking Protein and DNA Parameters'),
    'N = 6x;  A = x;  G = (peptid bog‘) + k;  H = 2A + 3G',
    { q: T('DNKdagi A lar soni shu DNK asosida sintezlangan oqsildagi aminokislotalarga teng. DNKdagi G lar soni oqsildagi peptid bog‘lar sonidan 301 taga ko‘p bo‘lsa, DNKdagi vodorod bog‘lar sonini toping.', 'Число A в ДНК равно числу аминокислот синтезированного белка. G в ДНК на 301 больше числа пептидных связей. Найдите число водородных связей.', 'The number of A in a DNA equals the amino acids of the protein made from it. G is 301 more than the peptide bonds. Find the number of hydrogen bonds.'),
      f: 'AK = x;  N = 6x;  2A + 2G = N',
      s: [T('1-qadam: AK = x desak, N = 6x, A = x, peptid bog‘ = x − 1, G = x + 300.', '1-й шаг: АК = x, N = 6x, A = x, пептидных связей x − 1, G = x + 300.', 'Step 1: AA = x, N = 6x, A = x, peptide bonds x − 1, G = x + 300.'),
          T('2-qadam: 2x + 2(x + 300) = 6x ⇒ x = 300; A = 300, G = 600.', '2-й шаг: 2x + 2(x + 300) = 6x ⇒ x = 300; A = 300, G = 600.', 'Step 2: 2x + 2(x + 300) = 6x ⇒ x = 300; A = 300, G = 600.'),
          T('3-qadam: H = 2·300 + 3·600 = 2400 ta.', '3-й шаг: H = 2·300 + 3·600 = 2400.', 'Step 3: H = 2·300 + 3·600 = 2400.')],
      a: T('2400 ta', '2400', '2400') },
    [
      function () {
        const x = ri(20, 200) * 5, k = x + 1, V = 8 * x;
        return { q: T(`DNKdagi A lar soni shu DNK asosida sintezlangan oqsildagi aminokislotalarga teng. DNKdagi G lar soni oqsildagi peptid bog‘lar sonidan ${k} taga ko‘p bo‘lsa, DNKdagi vodorod bog‘lar sonini toping.`, `Число A в ДНК равно числу аминокислот синтезированного белка. G в ДНК на ${k} больше числа пептидных связей. Найдите число водородных связей.`, `The number of A in a DNA equals the amino acids of the protein made from it. G is ${k} more than the peptide bonds. Find the number of hydrogen bonds.`),
          a: V, w: [2 * x + 3 * (x + k), 3 * x + 2 * 2 * x, 6 * x + 2 * x], h1: 'N = 6·AK;  A = AK;  G = (AK − 1) + k', h2: T(`AK = x: 2x + 2(x − 1 + ${k}) = 6x.`, `АК = x: 2x + 2(x − 1 + ${k}) = 6x.`, `AA = x: 2x + 2(x − 1 + ${k}) = 6x.`),
          f: T(`2x + 2(x + ${k - 1}) = 6x ⇒ x = ${x}; A = ${x}, G = ${2 * x}; H = 2·${x} + 3·${2 * x} = ${V} ta.`, `2x + 2(x + ${k - 1}) = 6x ⇒ x = ${x}; A = ${x}, G = ${2 * x}; H = ${V}.`, `2x + 2(x + ${k - 1}) = 6x ⇒ x = ${x}; A = ${x}, G = ${2 * x}; H = ${V}.`), d: { t: '38a', k: k, ans: V } };
      },
      function () {
        const x = ri(20, 200) * 5, k = x + 1, L = nm2(3 * x);
        return { u: 'nm', q: T(`DNKdagi A lar soni shu DNK asosida sintezlangan oqsildagi aminokislotalarga teng. DNKdagi G lar soni oqsildagi peptid bog‘lar sonidan ${k} taga ko‘p bo‘lsa, DNK uzunligini toping (nm).`, `Число A в ДНК равно числу аминокислот синтезированного белка. G в ДНК на ${k} больше числа пептидных связей. Найдите длину ДНК (нм).`, `The number of A in a DNA equals the amino acids of the protein made from it. G is ${k} more than the peptide bonds. Find the DNA length (nm).`),
          a: L, w: [nm2(6 * x), nm2(x), nm2(2 * x)], h1: 'N = 6x;  L = (N/2) · 0,34', h2: T(`2x + 2(x − 1 + ${k}) = 6x ⇒ x = ${x}.`, `2x + 2(x − 1 + ${k}) = 6x ⇒ x = ${x}.`, `2x + 2(x − 1 + ${k}) = 6x ⇒ x = ${x}.`),
          f: T(`x = ${x}; N = ${6 * x}; L = ${3 * x} · 0,34 = ${fn(L)} nm.`, `x = ${x}; N = ${6 * x}; L = ${3 * x} · 0,34 = ${fn(L)} нм.`, `x = ${x}; N = ${6 * x}; L = ${3 * x} · 0.34 = ${fn(L)} nm.`), d: { t: '38b', k: k, ans: L } };
      }
    ]));

  // ============================ 4.5 ============================
  add(4, mk('4.5',
    T('4.5-bosqich. Nisbat (p:q) bo‘yicha N va vodorod bog‘lar', 'Этап 4.5. N и водородные связи по отношению p:q', 'Stage 4.5. N and Hydrogen Bonds from a Ratio p:q'),
    'A = px,  C = G = qx;  N = 2(p + q)x;  H = (2p + 3q)x',
    { q: T('DNK fragmentida 1300 ta vodorod bog‘i bor. A va C nukleotidlari 2:3 nisbatda bo‘lsa, jami nukleotidlar sonini toping.', 'В фрагменте ДНК 1300 водородных связей. Если A и C относятся как 2:3, найдите общее число нуклеотидов.', 'A DNA fragment has 1300 hydrogen bonds. If A and C are in the ratio 2:3, find the total number of nucleotides.'),
      f: 'A = 2x, C = G = 3x;  H = 13x;  N = 10x',
      s: [T('1-qadam: A = 2x, C = G = 3x; H = 2·2x + 3·3x = 13x.', '1-й шаг: A = 2x, C = G = 3x; H = 13x.', 'Step 1: A = 2x, C = G = 3x; H = 13x.'),
          T('2-qadam: 13x = 1300 ⇒ x = 100.', '2-й шаг: 13x = 1300 ⇒ x = 100.', 'Step 2: 13x = 1300 ⇒ x = 100.'),
          T('3-qadam: N = 2A + 2C = 4x + 6x = 1000 ta.', '3-й шаг: N = 4x + 6x = 1000.', 'Step 3: N = 4x + 6x = 1000.')],
      a: T('1000 ta', '1000', '1000') },
    [
      function () {
        const r = pick([[2, 5], [3, 2], [1, 3], [3, 4]]), x = ri(20, 100), N = 2 * (r[0] + r[1]) * x, F = N - 2, A = r[0] * x, C = r[1] * x, V = 2 * A + 3 * C;
        return { q: T(`DNK fragmentida ${F} ta fosfodiefir bog‘i bor. A va C nukleotidlari ${r[0]}:${r[1]} nisbatda bo‘lsa, jami vodorod bog‘lar sonini toping.`, `В фрагменте ДНК ${F} фосфодиэфирных связей. Если A и C относятся как ${r[0]}:${r[1]}, найдите число водородных связей.`, `A DNA fragment has ${F} phosphodiester bonds. If A and C are in the ratio ${r[0]}:${r[1]}, find the number of hydrogen bonds.`),
          a: V, w: [N + A, 3 * A + 2 * C, F + C], h1: 'N = F + 2;  A + C = N/2;  H = N + G', h2: T(`N = ${N}; A + C = ${N / 2} = ${r[0] + r[1]}x ⇒ x = ${x}.`, `N = ${N}; A + C = ${N / 2} = ${r[0] + r[1]}x ⇒ x = ${x}.`, `N = ${N}; A + C = ${N / 2} = ${r[0] + r[1]}x ⇒ x = ${x}.`),
          f: T(`N = ${N}; x = ${x}; A = ${A}, G = ${C}; H = ${N} + ${C} = ${V} ta.`, `N = ${N}; x = ${x}; A = ${A}, G = ${C}; H = ${N} + ${C} = ${V}.`, `N = ${N}; x = ${x}; A = ${A}, G = ${C}; H = ${N} + ${C} = ${V}.`), d: { t: '45a', F: F, p: r[0], q: r[1], ans: V } };
      },
      function () {
        const r = pick([[2, 3], [3, 2], [2, 5], [1, 4], [3, 5]]), x = ri(20, 120), V = (2 * r[0] + 3 * r[1]) * x, N = 2 * (r[0] + r[1]) * x;
        return { q: T(`DNK fragmentida ${V} ta vodorod bog‘i bor. A va C nukleotidlari ${r[0]}:${r[1]} nisbatda bo‘lsa, jami nukleotidlar sonini toping.`, `В фрагменте ДНК ${V} водородных связей. Если A и C относятся как ${r[0]}:${r[1]}, найдите общее число нуклеотидов.`, `A DNA fragment has ${V} hydrogen bonds. If A and C are in the ratio ${r[0]}:${r[1]}, find the total number of nucleotides.`),
          a: N, w: [N / 2, N + 2 * x, N - 2], h1: 'H = (2p + 3q)x;  N = 2(p + q)x', h2: T(`${2 * r[0] + 3 * r[1]}x = ${V} ⇒ x = ${x}.`, `${2 * r[0] + 3 * r[1]}x = ${V} ⇒ x = ${x}.`, `${2 * r[0] + 3 * r[1]}x = ${V} ⇒ x = ${x}.`),
          f: T(`x = ${x}; N = 2(${r[0]} + ${r[1]}) · ${x} = ${N} ta.`, `x = ${x}; N = 2(${r[0]} + ${r[1]}) · ${x} = ${N}.`, `x = ${x}; N = 2(${r[0]} + ${r[1]}) · ${x} = ${N}.`), d: { t: '45b', V: V, p: r[0], q: r[1], ans: N } };
      },
      function () {
        const r = pick([[1, 3], [2, 3], [1, 2], [3, 4]]), y = ri(20, 100), G = r[1] * y, k = G + 2, N = 2 * (r[0] + r[1]) * y;
        return { q: T(`DNK fragmentida vodorod va fosfodiefir bog‘lar ayirmasi ${k} ga teng. T va G nukleotidlari ${r[0]}:${r[1]} nisbatda bo‘lsa, jami nukleotidlar sonini toping.`, `В фрагменте ДНК разность водородных и фосфодиэфирных связей равна ${k}. Если T и G относятся как ${r[0]}:${r[1]}, найдите общее число нуклеотидов.`, `In a DNA fragment the difference between hydrogen and phosphodiester bonds is ${k}. If T and G are in the ratio ${r[0]}:${r[1]}, find the total number of nucleotides.`),
          a: N, w: [N / 2, N + 2, 2 * G], h1: 'H − F = G + 2', h2: T(`G = ${k} − 2 = ${G}; T = ${r[0] * y}.`, `G = ${k} − 2 = ${G}; T = ${r[0] * y}.`, `G = ${k} − 2 = ${G}; T = ${r[0] * y}.`),
          f: T(`G = ${G} = C; T = A = ${r[0] * y}; N = 2(${r[0] * y} + ${G}) = ${N} ta.`, `G = ${G} = C; T = A = ${r[0] * y}; N = 2(${r[0] * y} + ${G}) = ${N}.`, `G = ${G} = C; T = A = ${r[0] * y}; N = 2(${r[0] * y} + ${G}) = ${N}.`), d: { t: '45c', k: k, p: r[0], q: r[1], ans: N } };
      },
      function () {
        const kk = pick([1.5, 1.25, 1.2]), N = 400 * ri(3, 12), G = (kk - 1) * N / 2, V = N + G, A = N / 2 - G;
        return { q: T(`DNK fragmentida T + G + C yig‘indisi A + C yig‘indisidan ${fn(kk)} marta ko‘p. DNKda ${N} ta nukleotid bo‘lsa, vodorod bog‘lar sonini toping.`, `В фрагменте ДНК сумма T + G + C в ${fn(kk)} раза больше суммы A + C. Всего ${N} нуклеотидов. Найдите число водородных связей.`, `In a DNA fragment T + G + C is ${fn(kk)} times A + C. It has ${N} nucleotides. Find the number of hydrogen bonds.`),
          a: V, w: [3 * A + 2 * G, N + A, N + 2 * G], h1: 'A + C = N/2;  T + G + C = A + 2G;  H = N + G', h2: T(`A + C = ${N / 2}; A + 2G = ${fn(kk)} · ${N / 2} = ${fn(kk * N / 2)}.`, `A + C = ${N / 2}; A + 2G = ${fn(kk * N / 2)}.`, `A + C = ${N / 2}; A + 2G = ${fn(kk * N / 2)}.`),
          f: T(`G = ${fn(kk * N / 2)} − ${N / 2} = ${G}; H = ${N} + ${G} = ${V} ta.`, `G = ${fn(kk * N / 2)} − ${N / 2} = ${G}; H = ${N} + ${G} = ${V}.`, `G = ${fn(kk * N / 2)} − ${N / 2} = ${G}; H = ${N} + ${G} = ${V}.`), d: { t: '45d', k: kk, N: N, ans: V } };
      }
    ]));

  // ============================ 4.6 ============================
  add(4, mk('4.6',
    T('4.6-bosqich. V + F va V − F tenglamalar sistemasi', 'Этап 4.6. Система V + F и V − F', 'Stage 4.6. System of V + F and V − F'),
    'V + F = S;  V − F = D;  V = (S + D)/2;  F = (S − D)/2;  V − F = G + 2',
    { q: T('DNK fragmentida vodorod va fosfodiefir bog‘lar yig‘indisi 2698 ga, ayirmasi 302 ga teng. Jami vodorod bog‘lar sonini toping.', 'В фрагменте ДНК сумма водородных и фосфодиэфирных связей равна 2698, разность — 302. Найдите число водородных связей.', 'In a DNA fragment the sum of hydrogen and phosphodiester bonds is 2698 and their difference is 302. Find the number of hydrogen bonds.'),
      f: 'V = (S + D) / 2',
      s: [T('1-qadam: V + F = 2698 va V − F = 302.', '1-й шаг: V + F = 2698 и V − F = 302.', 'Step 1: V + F = 2698 and V − F = 302.'),
          T('2-qadam: tenglamalarni qo‘shamiz: 2V = 3000.', '2-й шаг: сложим: 2V = 3000.', 'Step 2: add them: 2V = 3000.'),
          T('3-qadam: V = 1500 ta.', '3-й шаг: V = 1500.', 'Step 3: V = 1500.')],
      a: T('1500 ta', '1500', '1500') },
    [
      function () {
        const A = ri(10, 40) * 10, G = ri(10, 50) * 10, N = 2 * (A + G), V = N + G, F = N - 2;
        return { q: T(`DNK fragmentida vodorod va fosfodiefir bog‘lar yig‘indisi ${V + F} ga, ayirmasi ${V - F} ga teng. Jami vodorod bog‘lar sonini toping.`, `В фрагменте ДНК сумма водородных и фосфодиэфирных связей равна ${V + F}, разность — ${V - F}. Найдите число водородных связей.`, `In a DNA fragment the sum of hydrogen and phosphodiester bonds is ${V + F} and their difference is ${V - F}. Find the number of hydrogen bonds.`),
          a: V, w: [F, (V + F) / 2 + 1, V + G], h1: '2V = S + D', h2: T(`2V = ${V + F} + ${V - F} = ${2 * V}.`, `2V = ${V + F} + ${V - F} = ${2 * V}.`, `2V = ${V + F} + ${V - F} = ${2 * V}.`),
          f: T(`2V = ${V + F} + ${V - F} = ${2 * V} ⇒ V = ${V} ta.`, `2V = ${V + F} + ${V - F} = ${2 * V} ⇒ V = ${V}.`, `2V = ${V + F} + ${V - F} = ${2 * V} ⇒ V = ${V}.`), d: { t: '46a', S: V + F, D: V - F, ans: V } };
      },
      function () {
        const A = ri(10, 40) * 10, G = ri(10, 40) * 10, N = 2 * (A + G), V = N + G, F = N - 2;
        return { q: T(`DNK fragmentida vodorod va fosfodiefir bog‘lar yig‘indisi ${V + F} ga, ayirmasi ${V - F} ga teng. Adenin (A) nukleotidlari sonini toping.`, `В фрагменте ДНК сумма водородных и фосфодиэфирных связей равна ${V + F}, разность — ${V - F}. Найдите число аденина (A).`, `In a DNA fragment the sum of hydrogen and phosphodiester bonds is ${V + F} and their difference is ${V - F}. Find the number of adenine (A).`),
          a: A, w: [G, N / 2, 2 * A], h1: 'F = (S − D)/2;  N = F + 2;  G = V − N;  A = N/2 − G', h2: T(`V = ${V}, F = ${F}, N = ${N}.`, `V = ${V}, F = ${F}, N = ${N}.`, `V = ${V}, F = ${F}, N = ${N}.`),
          f: T(`V = ${V}; F = ${F}; N = ${N}; G = ${V} − ${N} = ${G}; A = ${N / 2} − ${G} = ${A} ta.`, `V = ${V}; F = ${F}; N = ${N}; G = ${V} − ${N} = ${G}; A = ${N / 2} − ${G} = ${A}.`, `V = ${V}; F = ${F}; N = ${N}; G = ${V} − ${N} = ${G}; A = ${N / 2} − ${G} = ${A}.`), d: { t: '46b', S: V + F, D: V - F, ans: A } };
      },
      function () {
        const r = pick([2, 3, 4]), z = ri(20, 100), A = z, G = r * z, k = G + 2, V = 2 * A + 3 * G;
        return { q: T(`DNK fragmentida vodorod va fosfodiefir bog‘lar farqi ${k} ga teng. A va G nukleotidlari 1:${r} nisbatda bo‘lsa, jami vodorod bog‘lar sonini toping.`, `В фрагменте ДНК разность водородных и фосфодиэфирных связей равна ${k}. Если A и G относятся как 1:${r}, найдите число водородных связей.`, `In a DNA fragment the difference between hydrogen and phosphodiester bonds is ${k}. If A and G are in the ratio 1:${r}, find the number of hydrogen bonds.`),
          a: V, w: [2 * G + 3 * A, 2 * A + 3 * z, V - A], h1: 'H − F = G + 2;  H = 2A + 3G', h2: T(`G = ${k} − 2 = ${G}; A = ${G}/${r} = ${A}.`, `G = ${k} − 2 = ${G}; A = ${G}/${r} = ${A}.`, `G = ${k} − 2 = ${G}; A = ${G}/${r} = ${A}.`),
          f: T(`G = ${G}, A = ${A}; H = 2·${A} + 3·${G} = ${V} ta.`, `G = ${G}, A = ${A}; H = 2·${A} + 3·${G} = ${V}.`, `G = ${G}, A = ${A}; H = 2·${A} + 3·${G} = ${V}.`), d: { t: '46c', k: k, r: r, ans: V } };
      },
      function () {
        const A = ri(10, 40) * 10, G = ri(10, 50) * 10, N = 2 * (A + G), F = N - 2, V = 2 * A + 3 * G, k = F - 2 * A;
        return { q: T(`DNK fragmentida fosfodiefir bog‘lar soni A va T nukleotidlar yig‘indisidan ${k} taga ko‘p, vodorod bog‘lar esa ${V} ta. Adenin (A) sonini toping.`, `В фрагменте ДНК фосфодиэфирных связей на ${k} больше суммы A и T, водородных связей ${V}. Найдите число аденина (A).`, `In a DNA fragment phosphodiester bonds exceed the sum of A and T by ${k}; there are ${V} hydrogen bonds. Find the number of adenine (A).`),
          a: A, w: [G, 2 * A, A + G], h1: 'F − (A + T) = G + C − 2 = 2G − 2;  H = 2A + 3G', h2: T(`2G − 2 = ${k} ⇒ G = ${G}.`, `2G − 2 = ${k} ⇒ G = ${G}.`, `2G − 2 = ${k} ⇒ G = ${G}.`),
          f: T(`G = (${k} + 2)/2 = ${G}; 2A = ${V} − 3·${G} = ${2 * A} ⇒ A = ${A} ta.`, `G = (${k} + 2)/2 = ${G}; 2A = ${V} − 3·${G} = ${2 * A} ⇒ A = ${A}.`, `G = (${k} + 2)/2 = ${G}; 2A = ${V} − 3·${G} = ${2 * A} ⇒ A = ${A}.`), d: { t: '46d', k: k, V: V, ans: A } };
      }
    ]));

  // ============================ 4.7 ============================
  add(4, mk('4.7',
    T('4.7-bosqich. Jami bog‘lar va peptid bog‘lar farqi', 'Этап 4.7. Всего связей и разность с пептидными', 'Stage 4.7. Total Bonds vs Peptide Bonds'),
    '2A = 3G ⇒ G = N/5;  jami = H + F = 2N − 2 + G;  peptid = N/6 − 1',
    { q: T('DNKda A va T orasidagi vodorod bog‘lar soni G va C orasidagi vodorod bog‘lar soniga teng, nukleotidlar 3000 ta. DNKdagi jami bog‘lar soni undan sintezlangan oqsildagi peptid bog‘lardan nechtaga ko‘p?', 'В ДНК число водородных связей между A и T равно числу связей между G и C; нуклеотидов 3000. На сколько общее число связей в ДНК больше числа пептидных связей белка?', 'In a DNA the hydrogen bonds between A–T equal those between G–C; there are 3000 nucleotides. By how many does the total number of bonds exceed the peptide bonds of the protein?'),
      f: '2A = 3G;  N = 5G;  H = N + G;  F = N − 2',
      s: [T('1-qadam: 2A = 3G, N = 2A + 2G = 5G = 3000 ⇒ G = 600, A = 900.', '1-й шаг: 2A = 3G, N = 5G = 3000 ⇒ G = 600, A = 900.', 'Step 1: 2A = 3G, N = 5G = 3000 ⇒ G = 600, A = 900.'),
          T('2-qadam: H = 3000 + 600 = 3600; F = 2998; jami = 6598.', '2-й шаг: H = 3600; F = 2998; всего 6598.', 'Step 2: H = 3600; F = 2998; total = 6598.'),
          T('3-qadam: AK = 3000 / 6 = 500; peptid bog‘ = 499; farq = 6598 − 499 = 6099.', '3-й шаг: АК = 500; пептидных связей 499; разность 6099.', 'Step 3: AA = 500; peptide bonds = 499; difference = 6099.')],
      a: T('6099 ta', '6099', '6099') },
    [
      function () {
        const N = 30 * ri(40, 150), G = N / 5, V = N + G, F = N - 2, tot = V + F, pep = N / 6 - 1;
        return { q: T(`DNKda A va T orasidagi vodorod bog‘lar soni G va C orasidagi vodorod bog‘lar soniga teng, nukleotidlar ${N} ta. DNKdagi jami bog‘lar soni undan sintezlangan oqsildagi peptid bog‘lardan nechtaga ko‘p?`, `В ДНК число водородных связей между A и T равно числу связей между G и C; нуклеотидов ${N}. На сколько общее число связей в ДНК больше числа пептидных связей белка?`, `In a DNA the hydrogen bonds between A–T equal those between G–C; there are ${N} nucleotides. By how many does the total number of bonds exceed the peptide bonds of the protein?`),
          a: tot - pep, w: [tot - pep - 1, V - pep, tot + pep], h1: '2A = 3G ⇒ G = N/5;  jami = (N + G) + (N − 2);  peptid = N/6 − 1', h2: T(`G = ${N}/5 = ${G}; A = ${3 * G / 2}.`, `G = ${N}/5 = ${G}; A = ${3 * G / 2}.`, `G = ${N}/5 = ${G}; A = ${3 * G / 2}.`),
          f: T(`H = ${N} + ${G} = ${V}; F = ${F}; jami = ${tot}; peptid = ${N / 6} − 1 = ${pep}; farq = ${tot - pep} ta.`, `H = ${V}; F = ${F}; всего = ${tot}; пептидных = ${pep}; разность = ${tot - pep}.`, `H = ${V}; F = ${F}; total = ${tot}; peptide = ${pep}; difference = ${tot - pep}.`), d: { t: '47a', N: N, ans: tot - pep } };
      },
      function () {
        const N = 30 * ri(40, 150), G = N / 5, V = N + G, F = N - 2, pep = N / 6 - 1;
        return { q: T(`DNKda A va T orasidagi vodorod bog‘lar soni G va C orasidagi vodorod bog‘lar soniga teng, nukleotidlar ${N} ta. DNKdagi fosfodiefir bog‘lar soni undan sintezlangan oqsildagi peptid bog‘lardan nechtaga ko‘p?`, `В ДНК число водородных связей между A и T равно числу связей между G и C; нуклеотидов ${N}. На сколько число фосфодиэфирных связей в ДНК больше числа пептидных связей белка?`, `In a DNA the hydrogen bonds between A–T equal those between G–C; there are ${N} nucleotides. By how many do the phosphodiester bonds exceed the peptide bonds of the protein?`),
          a: F - pep, w: [V - pep, F - pep - 1, F + pep], h1: 'F = N − 2;  peptid = N/6 − 1', h2: T(`F = ${N} − 2 = ${F}; AK = ${N / 6}.`, `F = ${N} − 2 = ${F}; АК = ${N / 6}.`, `F = ${N} − 2 = ${F}; AA = ${N / 6}.`),
          f: T(`F = ${F}; peptid = ${pep}; farq = ${F - pep} ta.`, `F = ${F}; пептидных = ${pep}; разность = ${F - pep}.`, `F = ${F}; peptide = ${pep}; difference = ${F - pep}.`), d: { t: '47b', N: N, ans: F - pep } };
      }
    ]));

  // ============================ 3.9 ============================
  add(3, mk('3.9',
    T('3.9-bosqich. Molekulaning foiz qismi oqsil sintezida ishtirok etganda', 'Этап 3.9. Когда в синтезе белка участвует часть молекулы (в %)', 'Stage 3.9. When Only a Percentage of the Molecule Is Used in Protein Synthesis'),
    'n₁ = L/0,34;  n(ishtirok) = n₁ · p₁% · p₂%;  AK = n/3;  massa = AK · 120',
    { q: T('Uzunligi 306 nm bo‘lgan DNKning 1-zanjiri nukleotidlarining 80% i orqali i-RNK, so‘ng i-RNK nukleotidlarining 70% i asosida oqsil sintezlandi. Oqsil massasini toping (1 AK = 120 D).', 'По 80% нуклеотидов 1-й цепи ДНК длиной 306 нм синтезирована и-РНК, затем по 70% нуклеотидов и-РНК — белок. Найдите массу белка (1 АК = 120 Да).', 'From 80% of the nucleotides of strand 1 of a 306 nm DNA an mRNA was made, then a protein from 70% of the mRNA nucleotides. Find the protein mass (1 AA = 120 Da).'),
      f: 'n₁ = L/0,34;  n = n₁ · 0,8 · 0,7;  AK = n/3;  M = AK · 120',
      s: [T('1-qadam: 1-zanjirda 306 / 0,34 = 900 ta nukleotid.', '1-й шаг: в 1-й цепи 306 / 0,34 = 900 нуклеотидов.', 'Step 1: strand 1 has 306 / 0.34 = 900 nucleotides.'),
          T('2-qadam: i-RNK: 900 · 0,8 = 720; oqsilga: 720 · 0,7 = 504 ta nukleotid.', '2-й шаг: и-РНК: 720; на белок: 504.', 'Step 2: mRNA: 720; used for protein: 504.'),
          T('3-qadam: AK = 504 / 3 = 168; massa = 168 · 120 = 20160 D.', '3-й шаг: АК = 168; масса = 20160 Да.', 'Step 3: AA = 168; mass = 168 · 120 = 20160 Da.')],
      a: T('20160 D', '20160 Да', '20160 Da') },
    [
      function () {
        const c = pick([[80, 70], [50, 100], [60, 50], [80, 50], [90, 60]]), n1 = 300 * ri(1, 6), L = nm2(n1), n = n1 * c[0] * c[1] / 10000, AK = n / 3, M = AK * 120;
        return { u: 'none', q: T(`Uzunligi ${fn(L)} nm bo‘lgan DNKning 1-zanjiri nukleotidlarining ${c[0]}% i orqali i-RNK, so‘ng i-RNK nukleotidlarining ${c[1]}% i asosida oqsil sintezlandi. Oqsil massasini toping (1 AK = 120 D).`, `По ${c[0]}% нуклеотидов 1-й цепи ДНК длиной ${fn(L)} нм синтезирована и-РНК, затем по ${c[1]}% нуклеотидов и-РНК — белок. Найдите массу белка (1 АК = 120 Да).`, `From ${c[0]}% of the nucleotides of strand 1 of a ${fn(L)} nm DNA an mRNA was made, then a protein from ${c[1]}% of the mRNA nucleotides. Find the protein mass (1 AA = 120 Da).`),
          a: M, w: [n * 40, M * 2, (n1 / 3) * 120], h1: 'n₁ = L/0,34;  n = n₁·p₁·p₂;  AK = n/3;  M = AK·120', h2: T(`n₁ = ${n1}; i-RNK = ${n1 * c[0] / 100}; oqsilga = ${n}.`, `n₁ = ${n1}; и-РНК = ${n1 * c[0] / 100}; на белок = ${n}.`, `n₁ = ${n1}; mRNA = ${n1 * c[0] / 100}; for protein = ${n}.`),
          f: T(`n = ${n1} · ${c[0] / 100} · ${c[1] / 100} = ${n}; AK = ${AK}; M = ${AK} · 120 = ${M} D.`, `n = ${n}; АК = ${AK}; M = ${M} Да.`, `n = ${n}; AA = ${AK}; M = ${M} Da.`), d: { t: '39a', L: L, p1: c[0], p2: c[1], ans: M } };
      },
      function () {
        const p = pick([50, 60, 80, 100]), n1 = 300 * ri(1, 6), L = nm2(n1), n = n1 * p / 100, w = n / 3 - 1;
        return { u: 'mol', q: T(`Uzunligi ${fn(L)} nm bo‘lgan DNKning 1-zanjiri nukleotidlarining ${p}% i orqali i-RNK, so‘ng shu i-RNK asosida oqsil sintezlandi. Peptid bog‘lari hosil bo‘lishida necha mol suv ajraladi?`, `По ${p}% нуклеотидов 1-й цепи ДНК длиной ${fn(L)} нм синтезирована и-РНК, затем белок. Сколько моль воды выделится при образовании пептидных связей?`, `From ${p}% of the nucleotides of strand 1 of a ${fn(L)} nm DNA an mRNA was made, then a protein. How many moles of water are released forming peptide bonds?`),
          a: w, w: [n / 3, n1 / 3 - 1, n - 1], h1: 'n = n₁·p%;  AK = n/3;  suv = AK − 1', h2: T(`n₁ = ${n1}; n = ${n}; AK = ${n / 3}.`, `n₁ = ${n1}; n = ${n}; АК = ${n / 3}.`, `n₁ = ${n1}; n = ${n}; AA = ${n / 3}.`),
          f: T(`AK = ${n / 3}; suv = ${n / 3} − 1 = ${w} mol.`, `АК = ${n / 3}; вода = ${w} моль.`, `AA = ${n / 3}; water = ${w} mol.`), d: { t: '39b', L: L, p: p, ans: w } };
      },
      function () {
        const q = pick([40, 50, 60, 75, 80]), AK = 4 * ri(10, 60), M = AK * 120, mr = AK * 3 * 100 / q, N = 2 * mr;
        return { q: T(`Massasi ${M} D bo‘lgan oqsil sintezi uchun i-RNK nukleotidlarining ${q}% i sarflandi (1 AK = 120 D). Shu i-RNK sintezlangan DNKdagi nukleotidlar sonini toping.`, `На синтез белка массой ${M} Да израсходовано ${q}% нуклеотидов и-РНК (1 АК = 120 Да). Найдите число нуклеотидов в ДНК, с которой синтезирована эта и-РНК.`, `${q}% of the mRNA nucleotides were used to build a protein of mass ${M} Da (1 AA = 120 Da). Find the number of nucleotides in the DNA this mRNA was made from.`),
          a: N, w: [mr, 2 * AK * 3, N / 2 + 2], h1: 'AK = M/120;  n(ishlatilgan) = 3·AK;  n(i-RNK) = n·100/q;  N = 2·n(i-RNK)', h2: T(`AK = ${AK}; ishlatilgan = ${3 * AK}.`, `АК = ${AK}; использовано = ${3 * AK}.`, `AA = ${AK}; used = ${3 * AK}.`),
          f: T(`AK = ${AK}; ${3 * AK} = ${q}% ⇒ i-RNK = ${mr}; DNK: N = 2 · ${mr} = ${N} ta.`, `АК = ${AK}; ${3 * AK} = ${q}% ⇒ и-РНК = ${mr}; ДНК: N = ${N}.`, `AA = ${AK}; ${3 * AK} = ${q}% ⇒ mRNA = ${mr}; DNA: N = ${N}.`), d: { t: '39c', M: M, q: q, ans: N } };
      }
    ]));

  // ============================ 5.4 ============================
  function mrnaData() {
    const n = pick([600, 900, 1200, 1500]), p = pick([10, 15, 20, 25, 30]), rest = n * (100 - p) / 100, G = n * p / 100;
    const a = 10 * ri(5, Math.floor(rest / 30)), c = 10 * ri(5, Math.floor(rest / 30)), u = rest - a - c;
    return { n: n, p: p, G: G, A: a, C: c, U: u, rest: rest };
  }
  add(5, mk('5.4',
    T('5.4-bosqich. i-RNK tarkibi bo‘yicha uzunlik, DNK bog‘lari va peptid bog‘lar', 'Этап 5.4. Длина, связи ДНК и пептидные связи по составу и-РНК', 'Stage 5.4. Length, DNA Bonds and Peptide Bonds from mRNA Composition'),
    'n = (C + A + U) / (1 − G%);  G(DNK) = G(i-RNK) + C(i-RNK);  H = N + G;  peptid = n/3 − 1',
    { q: T('i-RNK tarkibida G lar 15%, C lar 300 ta, A lar 150 ta va U lar 400 ta. (a) i-RNK uzunligini va (b) shu i-RNKga mos qo‘sh zanjirli DNKdagi vodorod bog‘lar sonini toping.', 'В и-РНК G — 15%, C — 300, A — 150, U — 400. Найдите (а) длину и-РНК и (б) число водородных связей в соответствующей двухцепочечной ДНК.', 'An mRNA has 15% G, 300 C, 150 A and 400 U. Find (a) the mRNA length and (b) the number of hydrogen bonds in the matching double-stranded DNA.'),
      f: 'n = (C + A + U)/(100% − G%);  L = n · 0,34;  G(DNK) = G + C (i-RNK)',
      s: [T('1-qadam: C + A + U = 850 ta = 85%, demak n = 850 / 0,85 = 1000; G = 150.', '1-й шаг: C + A + U = 850 = 85%, значит n = 1000; G = 150.', 'Step 1: C + A + U = 850 = 85%, so n = 1000; G = 150.'),
          T('2-qadam: L = 1000 · 0,34 = 340 nm.', '2-й шаг: L = 340 нм.', 'Step 2: L = 340 nm.'),
          T('3-qadam: DNKda N = 2000, G(DNK) = G(i-RNK) + C(i-RNK) = 150 + 300 = 450; H = N + G = 2450.', '3-й шаг: N = 2000, G(ДНК) = 150 + 300 = 450; H = 2450.', 'Step 3: N = 2000, G(DNA) = 150 + 300 = 450; H = 2450.')],
      a: T('a) 340 nm; b) 2450 ta', 'а) 340 нм; б) 2450', 'a) 340 nm; b) 2450') },
    [
      function () {
        const d = mrnaData(), L = nm2(d.n);
        return { u: 'nm', q: T(`i-RNK tarkibida G lar ${d.p}%, C lar ${d.C} ta, A lar ${d.A} ta va U lar ${d.U} ta. i-RNK uzunligini toping (nm).`, `В и-РНК G — ${d.p}%, C — ${d.C}, A — ${d.A}, U — ${d.U}. Найдите длину и-РНК (нм).`, `An mRNA has ${d.p}% G, ${d.C} C, ${d.A} A and ${d.U} U. Find the mRNA length (nm).`),
          a: L, w: [nm2(d.rest), nm2(2 * d.n), nm2(d.n - d.G)], h1: 'C + A + U = (100% − G%)', h2: T(`C + A + U = ${d.rest} ta = ${100 - d.p}%.`, `C + A + U = ${d.rest} = ${100 - d.p}%.`, `C + A + U = ${d.rest} = ${100 - d.p}%.`),
          f: T(`n = ${d.rest} / ${fn((100 - d.p) / 100)} = ${d.n}; L = ${d.n} · 0,34 = ${fn(L)} nm.`, `n = ${d.rest} / ${fn((100 - d.p) / 100)} = ${d.n}; L = ${d.n} · 0,34 = ${fn(L)} нм.`, `n = ${d.rest} / ${fn((100 - d.p) / 100)} = ${d.n}; L = ${d.n} · 0.34 = ${fn(L)} nm.`), d: { t: '54a', p: d.p, C: d.C, A: d.A, U: d.U, ans: L } };
      },
      function () {
        const d = mrnaData(), N = 2 * d.n, Gd = d.G + d.C, V = N + Gd;
        return { q: T(`i-RNK tarkibida G lar ${d.p}%, C lar ${d.C} ta, A lar ${d.A} ta va U lar ${d.U} ta. Shu i-RNK sintezlangan qo‘sh zanjirli DNKdagi vodorod bog‘lar sonini toping.`, `В и-РНК G — ${d.p}%, C — ${d.C}, A — ${d.A}, U — ${d.U}. Найдите число водородных связей в двухцепочечной ДНК, на которой она синтезирована.`, `An mRNA has ${d.p}% G, ${d.C} C, ${d.A} A and ${d.U} U. Find the number of hydrogen bonds in the double-stranded DNA it was made from.`),
          a: V, w: [N + Gd / 2, N + d.G, N + d.C], h1: 'N = 2n;  G(DNK) = G(i-RNK) + C(i-RNK);  H = N + G', h2: T(`n = ${d.n}; N = ${N}; G(DNK) = ${d.G} + ${d.C} = ${Gd}.`, `n = ${d.n}; N = ${N}; G(ДНК) = ${d.G} + ${d.C} = ${Gd}.`, `n = ${d.n}; N = ${N}; G(DNA) = ${d.G} + ${d.C} = ${Gd}.`),
          f: T(`H = ${N} + ${Gd} = ${V} ta. (DNK ning ikkala zanjirida G va C lar yig‘indisi i-RNKdagi G + C ning ikki baravariga teng, shuning uchun G(DNK) = G + C.)`, `H = ${N} + ${Gd} = ${V}. (В обеих цепях сумма G и C вдвое больше, чем G + C в и-РНК, поэтому G(ДНК) = G + C.)`, `H = ${N} + ${Gd} = ${V}. (Both strands together hold twice the mRNA's G + C, so G(DNA) = G + C.)`), d: { t: '54b', p: d.p, G: d.G, C: d.C, A: d.A, U: d.U, ans: V } };
      },
      function () {
        const d = mrnaData(), pep = d.n / 3 - 1;
        return { q: T(`i-RNK tarkibida G lar ${d.p}%, C lar ${d.C} ta, A lar ${d.A} ta va U lar ${d.U} ta. Shu i-RNK asosida sintezlangan oqsildagi peptid bog‘lar sonini toping.`, `В и-РНК G — ${d.p}%, C — ${d.C}, A — ${d.A}, U — ${d.U}. Найдите число пептидных связей в синтезированном белке.`, `An mRNA has ${d.p}% G, ${d.C} C, ${d.A} A and ${d.U} U. Find the number of peptide bonds in the protein made from it.`),
          a: pep, w: [d.n / 3, d.n - 1, d.rest / 3 - 1], h1: 'n = (C + A + U)/(100% − G%);  AK = n/3;  peptid = AK − 1', h2: T(`n = ${d.n}; AK = ${d.n / 3}.`, `n = ${d.n}; АК = ${d.n / 3}.`, `n = ${d.n}; AA = ${d.n / 3}.`),
          f: T(`n = ${d.n}; AK = ${d.n / 3}; peptid bog‘ = ${pep} ta.`, `n = ${d.n}; АК = ${d.n / 3}; пептидных связей = ${pep}.`, `n = ${d.n}; AA = ${d.n / 3}; peptide bonds = ${pep}.`), d: { t: '54c', p: d.p, C: d.C, A: d.A, U: d.U, ans: pep } };
      },
      function () {
        const d = mrnaData(), N = 2 * d.n, Gd = d.G + d.C, tot = (N + Gd) + (N - 2);
        return { q: T(`i-RNK tarkibida G lar ${d.p}%, C lar ${d.C} ta, A lar ${d.A} ta va U lar ${d.U} ta. Shu i-RNK sintezlangan qo‘sh zanjirli DNKdagi jami bog‘lar (vodorod + fosfodiefir) sonini toping.`, `В и-РНК G — ${d.p}%, C — ${d.C}, A — ${d.A}, U — ${d.U}. Найдите общее число связей (водородные + фосфодиэфирные) в соответствующей ДНК.`, `An mRNA has ${d.p}% G, ${d.C} C, ${d.A} A and ${d.U} U. Find the total number of bonds (hydrogen + phosphodiester) in the matching DNA.`),
          a: tot, w: [tot - Gd / 2, N + Gd, tot + 2], h1: 'jami = H + F = (N + G) + (N − 2)', h2: T(`N = ${N}; G(DNK) = ${Gd}.`, `N = ${N}; G(ДНК) = ${Gd}.`, `N = ${N}; G(DNA) = ${Gd}.`),
          f: T(`H = ${N + Gd}; F = ${N - 2}; jami = ${tot} ta.`, `H = ${N + Gd}; F = ${N - 2}; всего = ${tot}.`, `H = ${N + Gd}; F = ${N - 2}; total = ${tot}.`), d: { t: '54d', p: d.p, G: d.G, C: d.C, A: d.A, U: d.U, ans: tot } };
      }
    ]));

  // ============================ 7.4 ============================
  add(7, mk('7.4',
    T('7.4-bosqich. Splaysing: ekzon va intronlar bo‘yicha oqsil va DNK bog‘lari', 'Этап 7.4. Сплайсинг: белок и связи ДНК по экзонам и интронам', 'Stage 7.4. Splicing: Protein and DNA Bonds from Exons and Introns'),
    'pro-i-RNK = Σekzon + Σintron;  N(DNK) = 2·pro;  AK = Σekzon/3',
    { q: T('Pro-i-RNKda 3 ta ekzon (200, 200, 500 nukleotid) va 2 ta intron (80, 40 nukleotid) bor. Shu i-RNK asosida sintezlangan oqsildagi peptid bog‘lar DNKdagi fosfodiefir bog‘lardan nechtaga kam?', 'В про-и-РНК 3 экзона (200, 200, 500 нуклеотидов) и 2 интрона (80, 40). На сколько пептидных связей белка меньше, чем фосфодиэфирных связей ДНК?', 'A pre-mRNA has 3 exons (200, 200, 500 nt) and 2 introns (80, 40 nt). By how many are the protein’s peptide bonds fewer than the DNA’s phosphodiester bonds?'),
      f: 'N = 2(Σekzon + Σintron);  F = N − 2;  AK = Σekzon/3;  peptid = AK − 1',
      s: [T('1-qadam: pro-i-RNK = 900 + 120 = 1020 ta; DNKda N = 2040, F = 2038.', '1-й шаг: про-и-РНК = 900 + 120 = 1020; в ДНК N = 2040, F = 2038.', 'Step 1: pre-mRNA = 900 + 120 = 1020; DNA N = 2040, F = 2038.'),
          T('2-qadam: oqsil faqat ekzonlardan: 900 / 3 = 300 AK; peptid bog‘ = 299.', '2-й шаг: белок — только по экзонам: 900 / 3 = 300 АК; связей 299.', 'Step 2: the protein uses exons only: 900 / 3 = 300 AA; peptide bonds = 299.'),
          T('3-qadam: 2038 − 299 = 1739 ta.', '3-й шаг: 2038 − 299 = 1739.', 'Step 3: 2038 − 299 = 1739.')],
      a: T('1739 ta', '1739', '1739') },
    [
      function () {
        const k = pick([3, 4]), ex = [], inn = [];
        for (let i = 0; i < k; i++) ex.push(ri(2, 25) * 30);
        for (let i = 0; i < k - 1; i++) inn.push(ri(4, 20) * 10);
        const sE = ex.reduce((a, b) => a + b, 0), sI = inn.reduce((a, b) => a + b, 0), pro = sE + sI, N = 2 * pro, F = N - 2, AK = sE / 3, pep = AK - 1;
        const list = (a) => a.join(', ');
        return { q: T(`Pro-i-RNKda ${k} ta ekzon (${list(ex)} nukleotid) va ${k - 1} ta intron (${list(inn)} nukleotid) bor. Shu i-RNK asosida sintezlangan oqsildagi peptid bog‘lar DNKdagi fosfodiefir bog‘lardan nechtaga kam?`, `В про-и-РНК ${k} экзона (${list(ex)} нуклеотидов) и ${k - 1} интрона (${list(inn)}). На сколько пептидных связей белка меньше, чем фосфодиэфирных связей ДНК?`, `A pre-mRNA has ${k} exons (${list(ex)} nt) and ${k - 1} introns (${list(inn)} nt). By how many are the protein’s peptide bonds fewer than the DNA’s phosphodiester bonds?`),
          a: F - pep, w: [N - pep, F - (pro / 3 - 1), F - AK], h1: 'F = 2·pro − 2;  peptid = Σekzon/3 − 1', h2: T(`pro-i-RNK = ${sE} + ${sI} = ${pro}; oqsil faqat ${sE} ta nukleotiddan.`, `про-и-РНК = ${sE} + ${sI} = ${pro}; белок — только по ${sE} нуклеотидам.`, `pre-mRNA = ${sE} + ${sI} = ${pro}; the protein uses only ${sE} nt.`),
          f: T(`N = ${N}; F = ${F}; AK = ${sE}/3 = ${AK}; peptid = ${pep}; farq = ${F - pep} ta.`, `N = ${N}; F = ${F}; АК = ${sE}/3 = ${AK}; пептидных = ${pep}; разность = ${F - pep}.`, `N = ${N}; F = ${F}; AA = ${sE}/3 = ${AK}; peptide = ${pep}; difference = ${F - pep}.`), d: { t: '74a', ex: ex, inn: inn, ans: F - pep } };
      },
      function () {
        const k = pick([3, 4]), ex = [], inn = [];
        for (let i = 0; i < k; i++) ex.push(ri(2, 25) * 30);
        for (let i = 0; i < k - 1; i++) inn.push(ri(4, 20) * 10);
        const sE = ex.reduce((a, b) => a + b, 0), sI = inn.reduce((a, b) => a + b, 0), pro = sE + sI, N = 2 * pro, F = N - 2;
        const list = (a) => a.join(', ');
        return { q: T(`Pro-i-RNKda ${k} ta ekzon (${list(ex)} nukleotid) va ${k - 1} ta intron (${list(inn)} nukleotid) bor. Shu i-RNK sintezlangan DNK dagi fosfodiefir bog‘lar sonini toping.`, `В про-и-РНК ${k} экзона (${list(ex)} нуклеотидов) и ${k - 1} интрона (${list(inn)}). Найдите число фосфодиэфирных связей в ДНК, на которой она синтезирована.`, `A pre-mRNA has ${k} exons (${list(ex)} nt) and ${k - 1} introns (${list(inn)} nt). Find the number of phosphodiester bonds in the DNA it was made from.`),
          a: F, w: [pro - 1, N, N - 1], h1: 'DNK da N = 2·pro (introndan ham nusxa olinadi)', h2: T(`pro-i-RNK = ${pro}; N = ${N}.`, `про-и-РНК = ${pro}; N = ${N}.`, `pre-mRNA = ${pro}; N = ${N}.`),
          f: T(`N = 2 · ${pro} = ${N}; F = ${N} − 2 = ${F} ta.`, `N = 2 · ${pro} = ${N}; F = ${N} − 2 = ${F}.`, `N = 2 · ${pro} = ${N}; F = ${N} − 2 = ${F}.`), d: { t: '74b', ex: ex, inn: inn, ans: F } };
      }
    ]));

  // ============================ 8.3 ============================
  add(8, mk('8.3',
    T('8.3-bosqich. Kesishlar soni va bo‘laklar (BamHI + EcoRI)', 'Этап 8.3. Число разрезов и фрагментов (BamHI + EcoRI)', 'Stage 8.3. Number of Cuts and Fragments (BamHI + EcoRI)'),
    'bo‘laklar = DNK lar soni + kesishlar;  BamHI: 10 H bog‘/kesish;  EcoRI: 8 H bog‘/kesish',
    { q: T('2 ta DNK fragmenti BamHI va EcoRI bilan kesilganda 8 ta bo‘lak hosil bo‘ldi va 56 ta vodorod bog‘i uzildi. BamHI necha marta kesgan? (BamHI — 10, EcoRI — 8 ta vodorod bog‘ni uzadi)', 'Два фрагмента ДНК разрезаны BamHI и EcoRI на 8 частей, разорвано 56 водородных связей. Сколько раз разрезал BamHI? (BamHI рвёт 10, EcoRI — 8 связей)', 'Two DNA fragments were cut by BamHI and EcoRI into 8 pieces and 56 hydrogen bonds were broken. How many cuts did BamHI make? (BamHI breaks 10, EcoRI 8 bonds per cut)'),
      f: 'kesishlar = bo‘laklar − DNK lar;  x + y = k;  10x + 8y = H',
      s: [T('1-qadam: kesishlar = 8 − 2 = 6 (x + y = 6).', '1-й шаг: разрезов 8 − 2 = 6 (x + y = 6).', 'Step 1: cuts = 8 − 2 = 6 (x + y = 6).'),
          T('2-qadam: 10x + 8y = 56 ⇒ 10x + 8(6 − x) = 56 ⇒ 2x = 8.', '2-й шаг: 10x + 8(6 − x) = 56 ⇒ 2x = 8.', 'Step 2: 10x + 8(6 − x) = 56 ⇒ 2x = 8.'),
          T('3-qadam: x = 4 marta (BamHI).', '3-й шаг: x = 4 (BamHI).', 'Step 3: x = 4 (BamHI).')],
      a: T('4 marta', '4', '4') },
    [
      function () {
        const d = pick([2, 3, 4]), cuts = ri(3, 12), P = d + cuts;
        return { u: 'none', q: T(`${d} ta chiziqli DNK molekulasi restriktaza fermentlari bilan kesilganda ${P} ta bo‘lak hosil bo‘ldi. Fermentlar jami necha marta kesgan?`, `${d} линейные молекулы ДНК разрезаны рестриктазами на ${P} фрагментов. Сколько всего разрезов сделано?`, `${d} linear DNA molecules were cut by restriction enzymes into ${P} pieces. How many cuts were made in total?`),
          a: cuts, w: [P, P - 1, P + d], h1: 'bo‘laklar = DNK lar + kesishlar', h2: T(`Har bir kesish bo‘laklar sonini 1 taga oshiradi.`, `Каждый разрез добавляет один фрагмент.`, `Each cut adds one piece.`),
          f: T(`kesishlar = ${P} − ${d} = ${cuts}.`, `разрезов = ${P} − ${d} = ${cuts}.`, `cuts = ${P} − ${d} = ${cuts}.`), d: { t: '83a', d: d, P: P, ans: cuts } };
      },
      function () {
        const d = pick([2, 3]), x = ri(1, 6), y = ri(1, 6), P = d + x + y, H = 10 * x + 8 * y;
        return { u: 'none', q: T(`${d} ta DNK fragmenti BamHI va EcoRI bilan kesilganda ${P} ta bo‘lak hosil bo‘ldi va ${H} ta vodorod bog‘i uzildi. BamHI necha marta kesgan? (BamHI — 10, EcoRI — 8 ta vodorod bog‘ni uzadi)`, `${d} фрагментов ДНК разрезаны BamHI и EcoRI на ${P} частей, разорвано ${H} водородных связей. Сколько раз разрезал BamHI? (BamHI рвёт 10, EcoRI — 8 связей)`, `${d} DNA fragments were cut by BamHI and EcoRI into ${P} pieces and ${H} hydrogen bonds were broken. How many cuts did BamHI make? (BamHI breaks 10, EcoRI 8 bonds per cut)`),
          a: x, w: [y, x + y, H / 10], h1: 'x + y = P − d;  10x + 8y = H', h2: T(`x + y = ${P} − ${d} = ${x + y}.`, `x + y = ${P} − ${d} = ${x + y}.`, `x + y = ${P} − ${d} = ${x + y}.`),
          f: T(`x + y = ${x + y}; 10x + 8(${x + y} − x) = ${H} ⇒ 2x = ${H - 8 * (x + y)} ⇒ x = ${x}.`, `x + y = ${x + y}; 10x + 8(${x + y} − x) = ${H} ⇒ 2x = ${H - 8 * (x + y)} ⇒ x = ${x}.`, `x + y = ${x + y}; 10x + 8(${x + y} − x) = ${H} ⇒ 2x = ${H - 8 * (x + y)} ⇒ x = ${x}.`), d: { t: '83b', d: d, P: P, H: H, ans: x } };
      }
    ]));

  // ============================ 9.5 ============================
  add(9, mk('9.5',
    T('9.5-bosqich. Halqasimon DNK (plazmid): F = N', 'Этап 9.5. Кольцевая ДНК (плазмида): F = N', 'Stage 9.5. Circular DNA (Plasmid): F = N'),
    'Plazmidda F = N;  k marta kesilsa k bo‘lak va 2k fosfodiefir bog‘i uziladi;  H = N + G',
    { q: T('Plazmid orqali 300 ta aminokislotali oqsil sintezlandi. Plazmidda vodorod va fosfodiefir bog‘lar jami 4140 ta bo‘lsa, G nukleotidlari DNK nukleotidlarining necha foizini tashkil qiladi?', 'По плазмиде синтезирован белок из 300 аминокислот. Водородных и фосфодиэфирных связей в плазмиде всего 4140. Сколько процентов нуклеотидов составляет G?', 'A protein of 300 amino acids was made from a plasmid. The plasmid has 4140 hydrogen plus phosphodiester bonds in total. What percent of nucleotides is G?'),
      f: 'N = 6·AK;  F = N (halqa);  G = H − N',
      s: [T('1-qadam: N = 300 · 6 = 1800; plazmidda F = N = 1800.', '1-й шаг: N = 1800; в плазмиде F = N = 1800.', 'Step 1: N = 1800; in a plasmid F = N = 1800.'),
          T('2-qadam: H = 4140 − 1800 = 2340; G = H − N = 540.', '2-й шаг: H = 2340; G = H − N = 540.', 'Step 2: H = 2340; G = H − N = 540.'),
          T('3-qadam: 540 / 1800 · 100% = 30%.', '3-й шаг: 540 / 1800 · 100% = 30%.', 'Step 3: 540 / 1800 · 100% = 30%.')],
      a: T('30%', '30%', '30%') },
    [
      function () {
        const m = 50 * ri(2, 10), N = 6 * m, p = pick([20, 25, 30, 35]), G = N * p / 100, V = N + G;
        return { u: 'pct', q: T(`Plazmid orqali ${m} ta aminokislotali oqsil sintezlandi. Plazmidda vodorod va fosfodiefir bog‘lar jami ${V + N} ta bo‘lsa, G nukleotidlari DNK nukleotidlarining necha foizini tashkil qiladi?`, `По плазмиде синтезирован белок из ${m} аминокислот. Водородных и фосфодиэфирных связей в плазмиде всего ${V + N}. Сколько процентов нуклеотидов составляет G?`, `A protein of ${m} amino acids was made from a plasmid. The plasmid has ${V + N} hydrogen plus phosphodiester bonds in total. What percent of nucleotides is G?`),
          a: p, w: [p + 5, p - 5, 50 - p], h1: 'N = 6·AK;  F = N;  G = H − N', h2: T(`N = ${N}; F = ${N}; H = ${V + N} − ${N} = ${V}.`, `N = ${N}; F = ${N}; H = ${V + N} − ${N} = ${V}.`, `N = ${N}; F = ${N}; H = ${V + N} − ${N} = ${V}.`),
          f: T(`G = ${V} − ${N} = ${G}; ${G} / ${N} · 100% = ${p}%.`, `G = ${V} − ${N} = ${G}; ${G} / ${N} · 100% = ${p}%.`, `G = ${V} − ${N} = ${G}; ${G} / ${N} · 100% = ${p}%.`), d: { t: '95a', m: m, S: V + N, ans: p } };
      },
      function () {
        const c = pick([[3, 1], [4, 2], [5, 1], [6, 2], [8, 1]]), k = c[0], q = c[1], N = 2 * k * 100 / q;
        return { q: T(`Halqasimon plazmid BamHI bilan ${k} ta teng bo‘lakka ajratildi va fosfodiefir bog‘lari ${q}% ga kamaydi. Plazmidda nechta nukleotid bor?`, `Кольцевая плазмида разрезана BamHI на ${k} равных фрагмента, число фосфодиэфирных связей уменьшилось на ${q}%. Сколько нуклеотидов в плазмиде?`, `A circular plasmid was cut by BamHI into ${k} equal pieces and the phosphodiester bonds fell by ${q}%. How many nucleotides does the plasmid have?`),
          a: N, w: [N / 2, N * 2, k * 100 / q], h1: '${k} bo‘lak = ${k} kesish;  har kesishda 2 ta F uziladi;  N = F'.replace(/\$\{k\}/g, k), h2: T(`${k} · 2 = ${2 * k} ta fosfodiefir bog‘i uzilgan.`, `${k} · 2 = ${2 * k} фосфодиэфирных связей разорвано.`, `${k} · 2 = ${2 * k} phosphodiester bonds broken.`),
          f: T(`${2 * k} = ${q}% ⇒ F = ${2 * k} · 100 / ${q} = ${N}; plazmidda N = F = ${N} ta.`, `${2 * k} = ${q}% ⇒ F = ${N}; в плазмиде N = F = ${N}.`, `${2 * k} = ${q}% ⇒ F = ${N}; in a plasmid N = F = ${N}.`), d: { t: '95b', k: k, q: q, ans: N } };
      },
      function () {
        const c = pick([[8, 4], [6, 3], [10, 5], [12, 4], [4, 2], [9, 3]]), k = c[0], q = c[1], V = 10 * k * 100 / q, A = V / 5, AT = 2 * A;
        return { q: T(`Halqasimon plazmid BamHI bilan ${k} ta bo‘lakka ajratildi va vodorod bog‘lari ${q}% ga kamaydi. DNKdagi G lar soni A lar soniga teng bo‘lsa, A va T orasidagi vodorod bog‘lar soni nechta? (BamHI har kesishda 10 ta vodorod bog‘ni uzadi)`, `Кольцевая плазмида разрезана BamHI на ${k} фрагментов, число водородных связей уменьшилось на ${q}%. Если G = A, сколько водородных связей между A и T? (BamHI рвёт 10 связей за разрез)`, `A circular plasmid was cut by BamHI into ${k} pieces and the hydrogen bonds fell by ${q}%. If G = A, how many hydrogen bonds are between A and T? (BamHI breaks 10 bonds per cut)`),
          a: AT, w: [3 * A, V, 2 * V / 5 + 100], h1: 'V = 10k·100/q;  A = G ⇒ V = 5A;  H(A–T) = 2A', h2: T(`${k} · 10 = ${10 * k} ta H bog‘ uzilgan = ${q}%.`, `${k} · 10 = ${10 * k} связей = ${q}%.`, `${k} · 10 = ${10 * k} bonds = ${q}%.`),
          f: T(`V = ${10 * k} · 100 / ${q} = ${V}; 5A = ${V} ⇒ A = ${A}; H(A–T) = 2 · ${A} = ${AT} ta.`, `V = ${V}; 5A = ${V} ⇒ A = ${A}; H(A–T) = ${AT}.`, `V = ${V}; 5A = ${V} ⇒ A = ${A}; H(A–T) = ${AT}.`), d: { t: '95c', k: k, q: q, ans: AT } };
      }
    ]));

  // ============================ 9.6 ============================
  add(9, mk('9.6',
    T('9.6-bosqich. Reduplikatsiya: uzilgan va hosil bo‘lgan bog‘lar', 'Этап 9.6. Редупликация: разорванные и образованные связи', 'Stage 9.6. Replication: Broken and Formed Bonds'),
    'yangi A = A(ona DNK);  uzilgan H = V(ona);  hosil bo‘lgan H = 2·V(ona)',
    { q: T('DNK fragmentidagi jami nukleotidlar G dan 5 marta ko‘p. DNK 100% reduplikatsiyaga uchrab, 600 ta yangi A nukleotidi sintezlandi. Nechta vodorod bog‘i uzilgan?', 'Общее число нуклеотидов ДНК в 5 раз больше числа G. При 100% редупликации синтезировано 600 новых нуклеотидов A. Сколько водородных связей разорвано?', 'Total nucleotides of a DNA are 5 times its G. In 100% replication 600 new A nucleotides were synthesized. How many hydrogen bonds were broken?'),
      f: 'A(ona) = yangi A;  N = kG ⇒ 2A + 2G = kG;  V = 2A + 3G',
      s: [T('1-qadam: yangi zanjirlar ona zanjirlarga komplementar, shuning uchun A(ona DNK) = 600.', '1-й шаг: новые цепи комплементарны материнским, поэтому A(мат. ДНК) = 600.', 'Step 1: new strands are complementary to the old ones, so A(parent DNA) = 600.'),
          T('2-qadam: 2·600 + 2G = 5G ⇒ G = 400.', '2-й шаг: 2·600 + 2G = 5G ⇒ G = 400.', 'Step 2: 2·600 + 2G = 5G ⇒ G = 400.'),
          T('3-qadam: ona DNKdagi barcha bog‘lar uziladi: V = 2·600 + 3·400 = 2400 ta.', '3-й шаг: рвутся все связи материнской ДНК: V = 2400.', 'Step 3: all parent bonds break: V = 2·600 + 3·400 = 2400.')],
      a: T('2400 ta', '2400', '2400') },
    [
      function () {
        const k = pick([3, 4, 5, 6]), G = 20 * ri(4, 30), A = (k - 2) * G / 2, V = 2 * A + 3 * G, N = k * G, askF = Math.random() < 0.5;
        return { q: T(`DNK fragmentidagi jami nukleotidlar G dan ${k} marta ko‘p. DNK 100% reduplikatsiyaga uchrab, ${A} ta yangi A nukleotidi sintezlandi. Nechta vodorod bog‘i ${askF ? 'hosil bo‘lgan' : 'uzilgan'}?`, `Общее число нуклеотидов ДНК в ${k} раз больше числа G. При 100% редупликации синтезировано ${A} новых нуклеотидов A. Сколько водородных связей ${askF ? 'образовано' : 'разорвано'}?`, `Total nucleotides of a DNA are ${k} times its G. In 100% replication ${A} new A nucleotides were synthesized. How many hydrogen bonds were ${askF ? 'formed' : 'broken'}?`),
          a: askF ? 2 * V : V, w: askF ? [V, 4 * V, V + N] : [2 * V, V / 2, N], h1: 'A(ona) = yangi A;  2A + 2G = N;  uzilgan = V;  hosil bo‘lgan = 2V', h2: T(`A = ${A}; ${2 * A} + 2G = ${k}G ⇒ G = ${G}.`, `A = ${A}; ${2 * A} + 2G = ${k}G ⇒ G = ${G}.`, `A = ${A}; ${2 * A} + 2G = ${k}G ⇒ G = ${G}.`),
          f: T(`G = ${G}; V = 2·${A} + 3·${G} = ${V}. Uzilgan = ${V}; hosil bo‘lgan = 2 · ${V} = ${2 * V} ta.`, `G = ${G}; V = ${V}. Разорвано = ${V}; образовано = ${2 * V}.`, `G = ${G}; V = ${V}. Broken = ${V}; formed = ${2 * V}.`), d: { t: '96a', k: k, A: A, askF: askF, ans: askF ? 2 * V : V } };
      },
      function () {
        const kk = pick([2.5, 4, 5]), m = 4 * ri(15, 100), mr = 3 * m, N = kk * mr, a = ri(Math.floor(N * 0.1), Math.floor(N * 0.22)), g = N / 2 - a;
        return { q: T(`Reduplikatsiya natijasida hosil bo‘lgan ikkita yangi DNKda jami ${2 * a} ta A va ${2 * g} ta G bor. Yangi DNKlardan biridan i-RNK, so‘ng oqsil sintezlandi. i-RNK nukleotidlari DNK nukleotidlaridan ${fn(kk)} marta kam bo‘lsa, oqsildagi peptid bog‘lar sonini toping.`, `В двух новых ДНК после редупликации всего ${2 * a} нуклеотидов A и ${2 * g} G. С одной из них синтезирована и-РНК, затем белок. Нуклеотидов в и-РНК в ${fn(kk)} раза меньше, чем в ДНК. Найдите число пептидных связей.`, `Two new DNAs formed by replication hold ${2 * a} A and ${2 * g} G in total. mRNA and then a protein were made from one of them. The mRNA has ${fn(kk)} times fewer nucleotides than the DNA. Find the number of peptide bonds.`),
          a: m - 1, w: [m, 3 * m - 1, N / 6 - 1], h1: 'bitta DNKda A = Σ/2, G = Σ/2;  N = 2(A + G);  n(i-RNK) = N/k;  peptid = n/3 − 1', h2: T(`Bitta DNKda A = ${a}, G = ${g}; N = ${N}.`, `В одной ДНК A = ${a}, G = ${g}; N = ${N}.`, `One DNA: A = ${a}, G = ${g}; N = ${N}.`),
          f: T(`N = 2(${a} + ${g}) = ${N}; n(i-RNK) = ${N} / ${fn(kk)} = ${mr}; AK = ${m}; peptid bog‘ = ${m - 1} ta.`, `N = ${N}; n(и-РНК) = ${mr}; АК = ${m}; пептидных связей = ${m - 1}.`, `N = ${N}; n(mRNA) = ${mr}; AA = ${m}; peptide bonds = ${m - 1}.`), d: { t: '96b', a2: 2 * a, g2: 2 * g, k: kk, ans: m - 1 } };
      }
    ]));

  // ============================ 9.7 ============================
  add(9, mk('9.7',
    T('9.7-bosqich. Ikki DNK: foizlar, jami son va uzunlik nisbati', 'Этап 9.7. Две ДНК: проценты, общее число и отношение длин', 'Stage 9.7. Two DNAs: Percentages, Totals and Length Ratio'),
    'N₁ + N₂ = N;  C_i = (50% − A_i%) · N_i;  H_i = N_i + G_i',
    { q: T('Ikkita DNKda jami 2400 ta nukleotid bor. 1-DNKda A 20%, 2-DNKda A 30%. Ikkala DNKda jami 630 ta C bo‘lsa, 1-DNKdagi vodorod bog‘lar sonini toping.', 'В двух ДНК всего 2400 нуклеотидов. В 1-й ДНК A — 20%, во 2-й — 30%. Всего C — 630. Найдите число водородных связей в 1-й ДНК.', 'Two DNAs hold 2400 nucleotides in total. A is 20% in DNA 1 and 30% in DNA 2. There are 630 C in total. Find the hydrogen bonds of DNA 1.'),
      f: 'x + y = 2400;  0,3x + 0,2y = 630;  H₁ = x + G₁',
      s: [T('1-qadam: C₁ = 50% − 20% = 30%, C₂ = 50% − 30% = 20%.', '1-й шаг: C₁ = 30%, C₂ = 20%.', 'Step 1: C₁ = 50% − 20% = 30%, C₂ = 50% − 30% = 20%.'),
          T('2-qadam: 0,3x + 0,2(2400 − x) = 630 ⇒ 0,1x = 150 ⇒ x = 1500.', '2-й шаг: 0,3x + 0,2(2400 − x) = 630 ⇒ x = 1500.', 'Step 2: 0.3x + 0.2(2400 − x) = 630 ⇒ x = 1500.'),
          T('3-qadam: G₁ = 1500 · 0,3 = 450; H₁ = 1500 + 450 = 1950 ta.', '3-й шаг: G₁ = 450; H₁ = 1500 + 450 = 1950.', 'Step 3: G₁ = 450; H₁ = 1500 + 450 = 1950.')],
      a: T('1950 ta', '1950', '1950') },
    [
      function () {
        const p = pick([[20, 30], [10, 25], [15, 35], [30, 20], [25, 10]]), N1 = 100 * ri(5, 20), N2 = 100 * ri(5, 20), C1 = N1 * (50 - p[0]) / 100, C2 = N2 * (50 - p[1]) / 100, V1 = N1 + C1, V2 = N2 + C2, N = N1 + N2;
        return { q: T(`Ikkita DNKda jami ${N} ta nukleotid bor. 1-DNKda A ${p[0]}%, 2-DNKda A ${p[1]}%. Ikkala DNKda jami ${C1 + C2} ta C bo‘lsa, 1-DNKdagi vodorod bog‘lar sonini toping.`, `В двух ДНК всего ${N} нуклеотидов. В 1-й ДНК A — ${p[0]}%, во 2-й — ${p[1]}%. Всего C — ${C1 + C2}. Найдите число водородных связей в 1-й ДНК.`, `Two DNAs hold ${N} nucleotides in total. A is ${p[0]}% in DNA 1 and ${p[1]}% in DNA 2. There are ${C1 + C2} C in total. Find the hydrogen bonds of DNA 1.`),
          a: V1, w: [V2, V1 + V2, N1 + N1 * p[0] / 100], h1: 'x + y = N;  (50−p₁)%·x + (50−p₂)%·y = C;  H₁ = x + G₁', h2: T(`C₁ = ${50 - p[0]}%·x, C₂ = ${50 - p[1]}%·y.`, `C₁ = ${50 - p[0]}%·x, C₂ = ${50 - p[1]}%·y.`, `C₁ = ${50 - p[0]}%·x, C₂ = ${50 - p[1]}%·y.`),
          f: T(`x + y = ${N}; ${fn((50 - p[0]) / 100)}x + ${fn((50 - p[1]) / 100)}y = ${C1 + C2} ⇒ x = ${N1}; G₁ = ${C1}; H₁ = ${N1} + ${C1} = ${V1} ta.`, `x + y = ${N}; ... ⇒ x = ${N1}; G₁ = ${C1}; H₁ = ${V1}.`, `x + y = ${N}; ... ⇒ x = ${N1}; G₁ = ${C1}; H₁ = ${V1}.`), d: { t: '97a', N: N, p1: p[0], p2: p[1], C: C1 + C2, ans: V1 } };
      },
      function () {
        const r = pick([[1, 2], [2, 3], [1, 3], [3, 2]]), u = 100 * ri(3, 10), N1 = r[0] * u, N2 = r[1] * u, g = pick([[30, 20], [35, 25], [20, 40], [25, 30]]), G1 = N1 * g[0] / 100, G2 = N2 * g[1] / 100, V = N1 + G1 + N2 + G2, N = N1 + N2;
        return { q: T(`Ikkita DNK uzunliklari ${r[0]}:${r[1]} nisbatda, ularda jami ${N} ta nukleotid bor. 1-DNKda G ${g[0]}%, 2-DNKda G ${g[1]}% bo‘lsa, ikkala DNKdagi jami vodorod bog‘lar sonini toping.`, `Длины двух ДНК относятся как ${r[0]}:${r[1]}, всего ${N} нуклеотидов. В 1-й ДНК G — ${g[0]}%, во 2-й — ${g[1]}%. Найдите общее число водородных связей в обеих ДНК.`, `Two DNAs have lengths in the ratio ${r[0]}:${r[1]} and ${N} nucleotides in total. G is ${g[0]}% in DNA 1 and ${g[1]}% in DNA 2. Find the total number of hydrogen bonds in both DNAs.`),
          a: V, w: [N1 + G1, N + G1, N + G1 + G2 + 2], h1: 'N₁ : N₂ = uzunliklar nisbati;  H = N + G', h2: T(`N₁ = ${N1}, N₂ = ${N2}.`, `N₁ = ${N1}, N₂ = ${N2}.`, `N₁ = ${N1}, N₂ = ${N2}.`),
          f: T(`N₁ = ${N1}, N₂ = ${N2}; G₁ = ${G1}, G₂ = ${G2}; H = (${N1} + ${G1}) + (${N2} + ${G2}) = ${V} ta.`, `N₁ = ${N1}, N₂ = ${N2}; G₁ = ${G1}, G₂ = ${G2}; H = ${V}.`, `N₁ = ${N1}, N₂ = ${N2}; G₁ = ${G1}, G₂ = ${G2}; H = ${V}.`), d: { t: '97b', N: N, r: r, g1: g[0], g2: g[1], ans: V } };
      }
    ]));

  // ============================ RO'YXATGA QO'SHISH ============================
  Object.keys(NEW).forEach((key) => {
    const lvl = BANK.levels.find((l) => l.level === Number(key));
    if (!lvl) return;
    if (!lvl.legacyStageCount) lvl.legacyStageCount = lvl.stages.length;   // eski bosqichlar soni (progress muvofiqligi uchun)
    NEW[key].forEach((st) => { if (!BANK.getStageById(st.id)) lvl.stages.push(st); });
  });

  // 10-daraja imtihoni: takrorlangan 4 ta o'rniga yangi bosqichlar (jami hamon 30 ta savol)
  const M = BANK.examMatrix;
  if (Array.isArray(M) && M.length === 30 && !M.includes('5.4')) { M[14] = '5.4'; M[18] = '4.6'; M[21] = '7.4'; M[25] = '8.3'; }
  BANK.extVersion = '8.9';
})();
