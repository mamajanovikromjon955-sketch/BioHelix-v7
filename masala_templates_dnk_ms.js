// ============================================================================
// BIOHELIX V10.1.0 — DNK: MILLIY SERTIFIKAT TIPLARI («Aralash» to'plami asosida)
// Yuklanish tartibi: masala_templates_dnk.js -> masala_templates_dnk_ext.js -> SHU FAYL -> masala_engine.js
// Eski bosqichlar o'zgarmaydi; yangi bosqichlar mavjud darajalar oxiriga qo'shiladi:
//   3.10 oqsil ikkilamchi tuzilmasi / oqsil uzunligi → i-RNK, DNK bog'lari
//   6.4  ikki DNK zanjirlari orasidagi karrali nisbatlar zanjiri
//   7.5  ekzon/intron ulushlari jadvali
//   9.8  (H − F) nisbati: H − F = G + 2
//   9.9  vodorod bog'lari teng ikki fragment (uzunlik va T% berilgan)
//   9.10 vodorod bog'lari teng ikki fragment (molyar massa va G–C bog'lar ulushi)
//   9.11 X : Y : Z vodorod bog'lar nisbati tizimi
//   9.12 uzunliklar nisbati va (H + F) yig'indisi
// Har bir savolda `_d` (meta) bor — masala_dnk_ms_selftest.js uni mustaqil tekshiradi.
// ============================================================================
(function () {
  'use strict';
  const BANK = window.MASALA_DNK_BANK;
  if (!BANK || !BANK.levels || BANK.msVersion) return;

  const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const fn = (n) => (typeof n === 'number' && !Number.isInteger(n)) ? String(Math.round(n * 1000) / 1000).replace('.', ',') : String(n);
  const T = (uz, ru, en) => ({ uz: uz, ru: ru || uz, en: en || uz });
  const tx = (lang, t) => (t && (t[lang] || t.uz)) || '';
  const isInt = (x) => Math.abs(x - Math.round(x)) < 1e-9;
  const frac = (x) => { for (let d = 1; d <= 20; d++) { if (isInt(x * d)) { const n = Math.round(x * d); return d === 1 ? String(n) : n + '/' + d; } } return fn(x); };
  const UNIT = { ta: { uz: ' ta', ru: '', en: '' }, nm: { uz: ' nm', ru: ' нм', en: ' nm' }, none: { uz: '', ru: '', en: '' } };
  const show = (v, u, lang) => fn(v) + (UNIT[u] || UNIT.none)[lang];

  function buildOptions(correctText, distractorTexts) {
    const unique = [String(correctText)];
    for (const d of distractorTexts) { const s = String(d); if (s && !unique.includes(s)) unique.push(s); if (unique.length === 4) break; }
    let pad = 1;
    while (unique.length < 4) { const fb = String(correctText).replace(/(\d+)/, (m) => String(parseInt(m, 10) + pad * 12)); unique.push(unique.includes(fb) ? String(correctText) + ' (' + pad + ')' : fb); pad++; }
    const idx = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return { options: idx.map((i) => unique[i]), correctIndex: idx.indexOf(0) };
  }
  // steps: [[uz, ru, en], ...]
  const stepsT = (arr) => arr.map((s, i) => T((i + 1) + '-qadam: ' + s[0], 'Шаг ' + (i + 1) + ': ' + s[1], 'Step ' + (i + 1) + ': ' + s[2]));
  function render(o, lang) {
    const u = o.u || 'ta';
    const ws = (o.w || []).filter((x) => x !== o.a && typeof x === 'number' && isFinite(x) && x > 0).map((x) => show(x, u, lang));
    const r = buildOptions(show(o.a, u, lang), ws);
    const st = stepsT(o.s);
    return { problemText: tx(lang, o.q), options: r.options, correctIndex: r.correctIndex, hint1: o.h1, hint2: tx(lang, T(o.s[0][0], o.s[0][1], o.s[0][2])),
      fullSolution: st.map((x) => tx(lang, x)).join('\n'), _d: o.d };
  }
  function mk(id, title, formula, gen) {
    const p = id.split('.').map(Number);
    return {
      id: id, level: p[0], stage: p[1], title: title, formula: formula,
      getSample(lang) { const o = gen(true); return { problemText: tx(lang, o.q), formula: formula, steps: stepsT(o.s).map((s) => tx(lang, s)), answer: show(o.a, o.u || 'ta', lang) }; },
      generate(lang) { return render(gen(false), lang); }
    };
  }
  const NEW = {}; const add = (lv, st) => { (NEW[lv] = NEW[lv] || []).push(st); };

  // ============================ 3.10 ============================
  // a) ikkilamchi tuzilma: i-aminokislota (i+5)-chi bilan bog'langan; ikki tomonlama bog'langanlar soni = n − 10
  // b) oqsil uzunligi (har bir aminokislota 0,1325 nm) → i-RNK (stop-kodon bilan) → DNK, T ning bir zanjirdagi ulushi
  add(3, mk('3.10', T('3.10-bosqich. Oqsil tuzilmasidan i-RNK va DNK bog‘lari', 'Этап 3.10. От структуры белка к и-РНК и связям ДНК', 'Stage 3.10. From protein structure to mRNA and DNA bonds'),
    'n = (ikki tomonlama bog‘langanlar) + 10;  i-RNK = 3(n + 1);  L = nukleotidlar × 0,34 nm',
    function (fixed) {
      if (fixed || Math.random() < 0.55) {
        const both = fixed ? 889 : ri(30, 120) * 10 - 1; const n = both + 10, m = 3 * (n + 1);
        let pA, pG, pC; for (let t = 0; t < 200; t++) { pA = fixed ? 20 : pick([10, 15, 20, 25, 30]); pG = fixed ? 15 : pick([10, 15, 20, 25, 30]); pC = fixed ? 35 : pick([15, 20, 25, 30, 35]); if (pA + pG + pC < 95 && isInt(m * pA / 100) && isInt(m * pG / 100) && isInt(m * pC / 100)) break; }
        const pU = 100 - pA - pG - pC; const A = m * pA / 100, G = m * pG / 100, C = m * pC / 100, U = m - A - G - C;
        const kind = fixed ? 'L' : pick(['L', 'H', 'pyr']);
        const L = Math.round(m * 0.34 * 100) / 100, H = 2 * (A + U) + 3 * (G + C), pyr = C + U;
        const ans = kind === 'L' ? L : kind === 'H' ? H : pyr;
        const ask = kind === 'L' ? ['i-RNK zanjirining uzunligini (nm) aniqlang.', 'Найдите длину и-РНК (нм).', 'Find the mRNA length (nm).'] : kind === 'H' ? ['i-RNK sinteziga asos bo‘lgan DNK fragmentidagi vodorod bog‘lari sonini aniqlang.', 'Найдите число водородных связей в ДНК-матрице.', 'Find the number of hydrogen bonds in the template DNA.'] : ['i-RNK dagi pirimidin asoslari umumiy sonini aniqlang.', 'Найдите число пиримидиновых оснований в и-РНК.', 'Find the number of pyrimidine bases in the mRNA.'];
        return { u: kind === 'L' ? 'nm' : 'ta',
          q: T(`i-RNK oxiri ${fixed ? 'UGA' : pick(['UGA', 'UAA', 'UAG'])} stop-kodoni bilan tugaydi. Oqsilning ikkilamchi tuzilmasida 1-aminokislota 6-si bilan, 2-si 7-si bilan va hokazo vodorod bog‘lari orqali bog‘langan. ${both} ta aminokislotaning har biri boshqa ikkita aminokislota bilan bog‘langan. i-RNKda A ${pA}%, G ${pG}%, C ${pC}%. ${ask[0]}`,
            `и-РНК заканчивается стоп-кодоном. Во вторичной структуре 1-я аминокислота связана с 6-й, 2-я с 7-й и т.д. ${both} аминокислот связаны с двумя другими. В и-РНК A ${pA}%, G ${pG}%, C ${pC}%. ${ask[1]}`,
            `The mRNA ends with a stop codon. In the secondary structure residue 1 bonds to 6, 2 to 7, etc. ${both} residues are bonded to two others. mRNA: A ${pA}%, G ${pG}%, C ${pC}%. ${ask[2]}`),
          a: ans, w: kind === 'L' ? [Math.round(3 * n * 0.34 * 100) / 100, Math.round((m + 3) * 0.34 * 100) / 100, Math.round(m * 0.68 * 100) / 100] : kind === 'H' ? [H + 3 * (G + C) - 2 * (A + U), 2 * m + G + C, H / 2] : [A + G, m - pyr + U, C],
          h1: 'n = son + 10;  i-RNK = 3(n + 1)',
          s: [[`Ikki tomonlama bog‘lanmaganlar: boshidagi 5 ta va oxiridagi 5 ta; Aminokislotalar: n = ${both} + 10 = ${n}`, `n = ${both} + 10 = ${n}`, `n = ${both} + 10 = ${n}`],
            [`i-RNK nukleotidlari (stop-kodon bilan): 3 × (${n} + 1) = ${m}`, `и-РНК: 3 × (${n} + 1) = ${m}`, `mRNA: 3 × (${n} + 1) = ${m}`],
            kind === 'L' ? [`Uzunlik: ${m} × 0,34 = ${fn(L)} nm`, `${m} × 0,34 = ${fn(L)} нм`, `${m} × 0.34 = ${fn(L)} nm`]
              : kind === 'H' ? [`i-RNK: A = ${A}, U = ${U}, G = ${G}, C = ${C}; DNK: A–T juftlar = A + U = ${A + U}, G–C juftlar = G + C = ${G + C}; H = 2 × ${A + U} + 3 × ${G + C} = ${H}`, `A–T = ${A + U}, G–C = ${G + C}; H = ${H}`, `A–T = ${A + U}, G–C = ${G + C}; H = ${H}`]
                : [`U = ${pU}% → ${U}; C = ${C}; Pirimidinlar: C + U = ${pyr}`, `C + U = ${pyr}`, `C + U = ${pyr}`]],
          d: { t: '310a', both, pA, pG, pC, kind, ans } };
      }
      // b) oqsil uzunligi
      const n = fixed ? 2400 : ri(4, 30) * 100; const len = Math.round(n * 0.1325 * 10000) / 10000; const pairs = 3 * (n + 1);
      let Tt, share, t1; for (let t = 0; t < 300; t++) { Tt = ri(10, 40) * 60; share = pick([20, 25, 30, 40, 60, 75]); t1 = Tt * share / 100; if (isInt(t1) && Tt < pairs / 2) break; }
      const G = pairs - Tt, H = 2 * Tt + 3 * G;
      return { q: T(`Oqsil uzunligi ${fn(len)} nm, har bir aminokislotaga 0,1325 nm to‘g‘ri keladi. i-RNK oxirida bitta stop-kodon bor. DNK fragmentining birinchi zanjiridagi ${t1} ta timin ikkala zanjirdagi jami timinning ${share}% ini tashkil etadi. Fragmentdagi jami vodorod bog‘lari sonini aniqlang.`,
          `Длина белка ${fn(len)} нм (0,1325 нм на аминокислоту), в конце и-РНК один стоп-кодон. ${t1} тиминов первой цепи составляют ${share}% всех тиминов. Найдите число водородных связей.`,
          `A protein is ${fn(len)} nm long (0.1325 nm per residue); the mRNA ends with one stop codon. ${t1} thymines of strand 1 are ${share}% of all thymines. Find the number of hydrogen bonds.`),
        a: H, w: [2 * Tt + 3 * (3 * n - Tt), H - 3, 2 * t1 + 3 * (pairs - t1), pairs + G], h1: 'n = L / 0,1325;  juftlar = 3(n + 1)',
        s: [[`Aminokislotalar: ${fn(len)} / 0,1325 = ${n}`, `n = ${n}`, `n = ${n}`], [`Nukleotid juftlari (stop bilan): 3 × (${n} + 1) = ${pairs}`, `пар = ${pairs}`, `pairs = ${pairs}`],
          [`Jami timin: ${t1} / ${fn(share / 100)} = ${Tt}; A–T juftlar = ${Tt}`, `T = ${Tt}`, `T = ${Tt}`], [`G–C juftlar: ${pairs} − ${Tt} = ${G}; H = 2 × ${Tt} + 3 × ${G} = ${H}`, `H = ${H}`, `H = ${H}`]],
        d: { t: '310b', n, t1, share, ans: H } };
    }));

  // ============================ 6.4 ============================
  // Ikki DNK: zanjirlar orasidagi karrali nisbatlar zanjiri; 2-DNK fosfodiefir bog'lari berilgan
  const NUC = ['A', 'T', 'G', 'C']; const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const NUCN = { A: ['adenin', 'аденин', 'adenine'], T: ['timin', 'тимин', 'thymine'], G: ['guanin', 'гуанин', 'guanine'], C: ['sitozin', 'цитозин', 'cytosine'] };
  function ref(dna, base) { // 1-zanjirdagi base yoki 2-zanjirdagi komplementi
    if (Math.random() < 0.5) return { dna, strand: 1, nuc: base };
    return { dna, strand: 2, nuc: COMP[base] };
  }
  const refTxt = (r, li) => (li === 0 ? `${r.dna}-DNK ning ${r.strand}-zanjiridagi ${NUCN[r.nuc][0]}` : li === 1 ? `${NUCN[r.nuc][1]} ${r.strand}-й цепи ${r.dna}-й ДНК` : `${NUCN[r.nuc][2]} in strand ${r.strand} of DNA ${r.dna}`);
  const ratioTxt = (m, li) => {
    if (m === 1) return li === 0 ? 'soniga teng' : li === 1 ? 'равно' : 'equals';
    if (m > 1) return li === 0 ? `sonidan ${fn(m)} marta ko‘p` : li === 1 ? `больше в ${fn(m)} раза` : `is ${fn(m)} times`;
    return li === 0 ? `sonidan ${fn(1 / m)} marta kam` : li === 1 ? `меньше в ${fn(1 / m)} раза` : `is 1/${fn(1 / m)} of`;
  };
  add(6, mk('6.4', T('6.4-bosqich. Ikki DNK zanjirlari orasidagi nisbatlar zanjiri', 'Этап 6.4. Цепочка отношений между цепями двух ДНК', 'Stage 6.4. Chain of ratios between strands of two DNAs'),
    'har bir son = k·x;  N₂ = F₂ + 2;  H = 2(A+T) + 3(G+C)',
    function (fixed) {
      for (let t = 0; t < 500; t++) {
        const k = {}; const keys = []; [1, 2].forEach((d) => NUC.forEach((b) => { const key = d + b; keys.push(key); k[key] = fixed ? { '1A': 2, '1T': 4, '1G': 5, '1C': 3, '2A': 6, '2T': 2, '2G': 3, '2C': 4 }[key] : ri(1, 8); }));
        // zanjir: tasodifiy tartibda har bir yangi son oldingilaridan biriga bog'lanadi
        const order = fixed ? keys.slice() : keys.slice().sort(() => Math.random() - 0.5); const rel = [];
        for (let i = 1; i < order.length; i++) {
          const x = order[i], y = order[ri(0, i - 1)]; const m = k[x] / k[y];
          const nice = (v) => [2, 4, 5, 10].some((d) => isInt(v * d));
          if (!(m >= 1 ? nice(m) : nice(1 / m))) { rel.length = 0; break; }
          rel.push([x, y, m]);
        }
        if (rel.length !== order.length - 1) continue;
        const u = fixed ? 20 : pick([10, 15, 20, 25, 30, 40]); const v = (key) => k[key] * u;
        const N2 = 2 * NUC.reduce((s, b) => s + v('2' + b), 0), F2 = N2 - 2;
        const kind = fixed ? 'H1' : pick(['H1', 'T2', 'x', 'HF2']);
        const A1 = v('1A') + v('1T'), G1 = v('1G') + v('1C'), A2 = v('2A') + v('2T'), G2 = v('2G') + v('2C');
        const H1 = 2 * A1 + 3 * G1, H2 = 2 * A2 + 3 * G2;
        let ans, ask, w;
        const tgt = pick(['1A', '1G', '1C', '1T']);
        if (kind === 'H1') { ans = H1; ask = ['1-DNK dagi jami vodorod bog‘lari sonini aniqlang.', 'Найдите число водородных связей в 1-й ДНК.', 'Find the number of hydrogen bonds in DNA 1.']; w = [H2, H1 + G1, 2 * G1 + 3 * A1]; }
        else if (kind === 'T2') { ans = A2; ask = ['2-DNK dagi jami timin nukleotidlari sonini aniqlang.', 'Найдите общее число тиминов во 2-й ДНК.', 'Find the total number of thymines in DNA 2.']; w = [v('2T'), v('2A'), G2, A1]; }
        else if (kind === 'HF2') { ans = H2 - F2; ask = ['2-DNK dagi vodorod bog‘lari va fosfodiefir bog‘lari farqini aniqlang.', 'Найдите разность водородных и фосфодиэфирных связей во 2-й ДНК.', 'Find H − phosphodiester bonds in DNA 2.']; w = [H2, G2, G2 + 4]; }
        else { ans = v(tgt); ask = [`1-DNK ning 1-zanjiridagi ${NUCN[tgt[1]][0]} sonini aniqlang.`, `Найдите число ${NUCN[tgt[1]][1]}а в 1-й цепи 1-й ДНК.`, `Find the number of ${NUCN[tgt[1]][2]} in strand 1 of DNA 1.`]; w = [v('1A'), v('1T'), v('1G'), v('1C'), ans * 2]; }
        const R = rel.map(([x, y, m]) => [ref(+x[0], x[1]), ref(+y[0], y[1]), m]);
        const relT = (li) => R.map(([a, b, m]) => (li === 0 ? `${refTxt(a, 0)} soni ${refTxt(b, 0)} ${ratioTxt(m, 0)}` : li === 1 ? `${refTxt(a, 1)} ${ratioTxt(m, 1)}, чем ${refTxt(b, 1)}` : `${refTxt(a, 2)} ${ratioTxt(m, 2)} ${refTxt(b, 2)}`)).join('. ');
        const expr = keys.map((key) => `${key[0]}-DNK 1-zanjir ${key[1]} = ${k[key]}x`).join('; ');
        const sum2 = NUC.reduce((s, b) => s + k['2' + b], 0);
        return { q: T(`Ikki DNK o‘rganildi. ${relT(0)}. 2-DNK da jami ${F2} ta fosfodiefir bog‘ bor. ${ask[0]}`, `Изучены две ДНК. ${relT(1)}. Во 2-й ДНК ${F2} фосфодиэфирных связей. ${ask[1]}`, `Two DNAs were studied. ${relT(2)}. DNA 2 has ${F2} phosphodiester bonds. ${ask[2]}`),
          a: ans, w: w, h1: '2-zanjir nukleotidini 1-zanjirdagi komplementiga almashtiring',
          s: [[`2-zanjirdagi har bir nukleotidni 1-zanjirdagi komplementi bilan almashtiring (2-zanjir A = 1-zanjir T, G = C)`, `Заменим нуклеотиды 2-й цепи комплементами 1-й цепи`, `Replace strand-2 bases by their strand-1 complements`],
            [`Nisbatlar bo‘yicha barcha sonlarni umumiy birlik x orqali yozamiz: ${expr}`, `Выразим все числа через общую единицу x: ${expr}`, `Express all numbers via a common unit x: ${expr}`],
            [`N₂ = ${F2} + 2 = ${N2}; 2-DNK bir zanjiri: ${fn(sum2)}x = ${N2 / 2} → x = ${N2 / 2 / sum2}`, `N₂ = ${N2}; ${fn(sum2)}x = ${N2 / 2} → x = ${N2 / 2 / sum2}`, `N₂ = ${N2}; ${fn(sum2)}x = ${N2 / 2} → x = ${N2 / 2 / sum2}`],
            [`1-DNK: A = T = ${A1}, G = C = ${G1}; 2-DNK: A = T = ${A2}, G = C = ${G2}; Javob: ${ans}`, `ДНК1: A = ${A1}, G = ${G1}; ДНК2: A = ${A2}, G = ${G2}; ответ ${ans}`, `DNA1: A = ${A1}, G = ${G1}; DNA2: A = ${A2}, G = ${G2}; answer ${ans}`]],
          d: { t: '64', k, u, rel, kind, tgt, F2, ans } };
      }
      return null;
    }));

  // ============================ 7.5 ============================
  const PARTS = [['1-ekzon', '1-intron', '2-ekzon', '2-intron', '3-ekzon', '3-intron'], ['экзон 1', 'интрон 1', 'экзон 2', 'интрон 2', 'экзон 3', 'интрон 3'], ['exon 1', 'intron 1', 'exon 2', 'intron 2', 'exon 3', 'intron 3']];
  add(7, mk('7.5', T('7.5-bosqich. Ekzon va intronlar ulushi jadvali', 'Этап 7.5. Таблица долей экзонов и интронов', 'Stage 7.5. Table of exon and intron shares'),
    'N = H / Σ ulush·(1 + G%);  qism N = N·ulush;  H = N + G',
    function (fixed) {
      for (let t = 0; t < 500; t++) {
        const fr = fixed ? [1 / 8, 1 / 16, 1 / 4, 1 / 4, 1 / 4, 1 / 16] : pick([[1 / 8, 1 / 16, 1 / 4, 1 / 4, 1 / 4, 1 / 16], [1 / 4, 1 / 8, 1 / 4, 1 / 8, 1 / 8, 1 / 8], [1 / 5, 1 / 10, 3 / 10, 1 / 10, 1 / 5, 1 / 10], [1 / 6, 1 / 12, 1 / 3, 1 / 12, 1 / 4, 1 / 12]]);
        const g = fixed ? [30, 10, 40, 25, 25, 20] : fr.map(() => pick([10, 15, 20, 25, 30, 35, 40]));
        const N = fixed ? 32000 : pick([12000, 24000, 30000, 36000, 48000, 60000]);
        const Ni = fr.map((f) => N * f); if (!Ni.every((x) => isInt(x) && x % 2 === 0)) continue;
        const Gi = Ni.map((x, i) => x * g[i] / 100), Ai = Ni.map((x, i) => x / 2 - Gi[i]); if (!Gi.every(isInt) || !Ai.every((x) => isInt(x) && x > 0)) continue;
        const H = Ni.reduce((s, x, i) => s + x + Gi[i], 0);
        const exN = Ni[0] + Ni[2] + Ni[4];
        const kind = fixed ? 'intronH' : pick(['intronH', 'diff', 'exonN', 'Aex']);
        const ex = pick([0, 2, 4]), inr = pick([1, 3, 5]);
        let ans, ask, w;
        if (kind === 'intronH') { ans = [1, 3, 5].reduce((s, i) => s + Ni[i] + Gi[i], 0); ask = ['Jami intron qismlardagi vodorod bog‘lari sonini aniqlang.', 'Найдите число водородных связей во всех интронах.', 'Find the hydrogen bonds in all introns.']; w = [H - ans, [0, 2, 4].reduce((s, i) => s + Ni[i] + Gi[i], 0) + 2, ans / 2]; }
        else if (kind === 'diff') { ans = Math.abs(Ai[ex] - Gi[inr]); ask = [`${PARTS[0][ex]}dagi adenin va ${PARTS[0][inr]}dagi sitozin sonlari farqini aniqlang.`, `Разность A (${PARTS[1][ex]}) и C (${PARTS[1][inr]})?`, `Difference between A (${PARTS[2][ex]}) and C (${PARTS[2][inr]})?`]; w = [Ai[ex] + Gi[inr], Math.abs(Gi[ex] - Ai[inr]), Ai[ex]]; }
        else if (kind === 'exonN') { ans = exN; ask = ['Oqsil sinteziga javobgar (ekzon) nukleotidlar sonini aniqlang.', 'Сколько нуклеотидов в экзонах?', 'How many nucleotides are in exons?']; w = [N - exN, exN / 2, N / 2]; }
        else { ans = Ai[ex]; ask = [`${PARTS[0][ex]}dagi adenin nukleotidlari sonini aniqlang.`, `Число A в ${PARTS[1][ex]}?`, `Number of A in ${PARTS[2][ex]}?`]; w = [Gi[ex], Ni[ex] / 2, Ai[ex] * 2]; }
        if (!(ans > 0)) continue;
        const tbl = (li) => PARTS[li].map((p, i) => `${p}: ${frac(fr[i])} qism, G = ${g[i]}%`).join('; ');
        const sumF = fr.reduce((s, f, i) => s + f * (1 + g[i] / 100), 0);
        return { q: T(`DNK molekulasi tuzilishi: ${tbl(0)}. Jami vodorod bog‘lari ${H} ta. ${ask[0]}`, `Строение ДНК: ${tbl(1).replace(/qism/g, 'доля')}. Всего ${H} водородных связей. ${ask[1]}`, `DNA structure: ${tbl(2).replace(/qism/g, 'share')}. Total hydrogen bonds: ${H}. ${ask[2]}`),
          a: ans, w, h1: 'H = N + G (har bir qism uchun)',
          s: [[`Har bir qism uchun H = Nᵢ(1 + Gᵢ%): jami H = N × (${fr.map((f, i) => frac(f) + '·' + fn(1 + g[i] / 100)).join(' + ')}) = N × ${fn(sumF)}`, `H = N × ${fn(sumF)}`, `H = N × ${fn(sumF)}`],
            [`N = ${H} / ${fn(sumF)} = ${N}`, `N = ${N}`, `N = ${N}`],
            [`Qismlar: ${PARTS[0].map((p, i) => p + ' N = ' + Ni[i] + ', G = ' + Gi[i] + ', A = ' + Ai[i]).join('; ')}`, PARTS[1].map((p, i) => p + ': ' + Ni[i]).join('; '), PARTS[2].map((p, i) => p + ': ' + Ni[i]).join('; ')],
            [`Javob: ${ans}`, `Ответ: ${ans}`, `Answer: ${ans}`]],
          d: { t: '75', fr, g, N, kind, ex, inr, ans } };
      }
      return null;
    }));

  // ============================ 9.8 ============================
  const RAT = [[1, 2, 1.5], [2, 1, 4], [3, 1.5, 2], [1, 1.5, 2], [2, 3, 2.5], [1, 3, 2]];
  add(9, mk('9.8', T('9.8-bosqich. H − F = G + 2: uch DNK nisbati', 'Этап 9.8. H − F = G + 2: отношение трёх ДНК', 'Stage 9.8. H − P = G + 2: ratio of three DNAs'),
    'H − F = (N + G) − (N − 2) = G + 2',
    function (fixed) {
      const r = fixed ? [1, 2, 1.5] : pick(RAT); let x, G; for (let t = 0; t < 100; t++) { x = fixed ? 40 : ri(10, 60) * 2; G = r.map((k) => k * x - 2); if (G.every((g) => isInt(g) && g > 0)) break; }
      const gi = fixed ? 2 : ri(0, 2); const kind = fixed ? 'one' : pick(['one', 'all', 'one']); const j = fixed ? 0 : ri(0, 2);
      const ans = kind === 'one' ? 3 * G[j] : 3 * (G[0] + G[1] + G[2]);
      return { q: T(`Uchta DNK molekulasida vodorod bog‘lar va fosfodiefir bog‘lar farqi ${r.map(fn).join(' : ')} nisbatda. ${gi + 1}-DNK da guanin ${G[gi]} ta. ${kind === 'one' ? `${j + 1}-DNK dagi G–C juftlari orasidagi vodorod bog‘lari sonini toping.` : 'Uchala DNK dagi G–C juftlari orasidagi vodorod bog‘lari yig‘indisini toping.'}`,
          `В трёх ДНК разности водородных и фосфодиэфирных связей относятся как ${r.map(fn).join(' : ')}. В ДНК ${gi + 1} гуанинов ${G[gi]}. ${kind === 'one' ? `Найдите водородные связи G–C в ДНК ${j + 1}.` : 'Найдите сумму водородных связей G–C во всех трёх ДНК.'}`,
          `In three DNAs the differences H − P are in ratio ${r.map(fn).join(' : ')}. DNA ${gi + 1} has ${G[gi]} guanines. ${kind === 'one' ? `Find the G–C hydrogen bonds in DNA ${j + 1}.` : 'Find the total G–C hydrogen bonds in all three DNAs.'}`),
        a: ans, w: [G[j] * 2, ans + 6, 3 * (G[0] + G[1] + G[2] + 6), 3 * G[gi]], h1: 'H − F = G + 2',
        s: [[`H = N + G va F = N − 2 bo‘lgani uchun H − F = G + 2`, `H − F = G + 2`, `H − P = G + 2`],
          [`${gi + 1}-DNK: ${G[gi]} + 2 = ${G[gi] + 2} → bu ${fn(r[gi])}x; x = ${x}`, `${G[gi] + 2} = ${fn(r[gi])}x → x = ${x}`, `${G[gi] + 2} = ${fn(r[gi])}x → x = ${x}`],
          [`Guaninlar: ${r.map((k, i) => (i + 1) + '-DNK ' + fn(k) + ' × ' + x + ' − 2 = ' + G[i]).join('; ')}`, `G: ${G.join(', ')}`, `G: ${G.join(', ')}`],
          [`G–C da 3 tadan bog‘: ${kind === 'one' ? '3 × ' + G[j] : '3 × (' + G.join(' + ') + ')'} = ${ans}`, `3 × G = ${ans}`, `3 × G = ${ans}`]],
        d: { t: '98', r, G, gi, j, kind, ans } };
    }));

  // ============================ 9.9 ============================
  add(9, mk('9.9', T('9.9-bosqich. Vodorod bog‘lari teng ikki fragment (uzunlik, T%)', 'Этап 9.9. Два фрагмента с равным числом H-связей (длина, T%)', 'Stage 9.9. Two fragments with equal H bonds (length, T%)'),
    'N₂ = 2L / 0,34;  H₁ = H₂;  A₁ = (H₂ − 3G₁) / 2',
    function (fixed) {
      for (let t = 0; t < 500; t++) {
        const pairs = fixed ? 1200 : ri(8, 40) * 50; const L = Math.round(pairs * 0.34 * 100) / 100; const N2 = 2 * pairs;
        const tp = fixed ? 35 : pick([15, 20, 25, 30, 35, 40]); const T2 = N2 * tp / 100, G2 = N2 / 2 - T2; if (!isInt(T2)) continue;
        const H = 2 * T2 + 3 * G2; const G1 = fixed ? 400 : ri(4, Math.floor(H / 3 / 10) - 2) * 10; const A1 = (H - 3 * G1) / 2; if (!isInt(A1) || A1 <= 0) continue;
        const kind = fixed ? 'T1' : pick(['T1', 'strand1', 'Tsum', 'G1']);
        const ans = kind === 'T1' ? A1 : kind === 'strand1' ? A1 + G1 : kind === 'Tsum' ? A1 + T2 : G1;
        const ask = kind === 'T1' ? ['Birinchi fragmentdagi timin nukleotidlari sonini aniqlang.', 'Найдите число тиминов в первом фрагменте.', 'Find the thymines in fragment 1.'] : kind === 'strand1' ? ['Birinchi fragmentning bitta zanjiridagi nukleotidlar sonini aniqlang.', 'Сколько нуклеотидов в одной цепи первого фрагмента?', 'How many nucleotides are in one strand of fragment 1?'] : kind === 'Tsum' ? ['Ikkala fragmentdagi timinlarning umumiy sonini aniqlang.', 'Найдите общее число тиминов в обоих фрагментах.', 'Find the total thymines in both fragments.'] : ['Birinchi fragmentdagi guanin sonini aniqlang.', 'Найдите число гуанинов в первом фрагменте.', 'Find the guanines in fragment 1.'];
        const givenG = kind === 'G1' ? null : G1 + G2;
        const extra = kind === 'G1' ? [`Birinchi fragmentda ${A1} ta adenin bor.`, `В первом фрагменте ${A1} аденинов.`, `Fragment 1 has ${A1} adenines.`] : [`Ikkala fragmentdagi guaninlar umumiy soni ${givenG} ta.`, `Всего гуанинов в обоих фрагментах ${givenG}.`, `Both fragments together have ${givenG} guanines.`];
        const ansG1 = kind === 'G1' ? (H - 2 * A1) / 3 : G1;
        return { q: T(`Ikkita DNK fragmentidagi vodorod bog‘lari soni teng. Ikkinchi fragment uzunligi ${fn(L)} nm, undagi jami nukleotidlarning ${tp}% i timin. ${extra[0]} ${ask[0]}`, `В двух фрагментах ДНК число водородных связей одинаково. Длина второго ${fn(L)} нм, тиминов ${tp}%. ${extra[1]} ${ask[1]}`, `Two DNA fragments have equal hydrogen bonds. Fragment 2 is ${fn(L)} nm long, ${tp}% thymine. ${extra[2]} ${ask[2]}`),
          a: ans, w: [T2, A1 + T2 + G1, H - G1, N2 / 2, A1 * 2], h1: 'N = 2L / 0,34;  H = 2A + 3G',
          s: [[`2-fragment: juftlar ${fn(L)} / 0,34 = ${pairs}, N = ${N2}; T = A = ${N2} × ${fn(tp / 100)} = ${T2}; G = C = ${pairs} − ${T2} = ${G2}`, `N₂ = ${N2}, T = ${T2}, G = ${G2}`, `N₂ = ${N2}, T = ${T2}, G = ${G2}`],
            [`H₂ = 2 × ${T2} + 3 × ${G2} = ${H} = H₁`, `H = ${H}`, `H = ${H}`],
            kind === 'G1' ? [`1-fragment: G = (${H} − 2 × ${A1}) / 3 = ${ansG1}`, `G₁ = ${ansG1}`, `G₁ = ${ansG1}`] : [`1-fragment: G = ${givenG} − ${G2} = ${G1}; A = T = (${H} − 3 × ${G1}) / 2 = ${A1}`, `G₁ = ${G1}, T₁ = ${A1}`, `G₁ = ${G1}, T₁ = ${A1}`],
            [`Javob: ${ans}`, `Ответ: ${ans}`, `Answer: ${ans}`]],
          d: { t: '99', pairs, tp, G1, A1, kind, ans } };
      }
      return null;
    }));

  // ============================ 9.10 ============================
  const SH = [[3, 5], [1, 2], [2, 3], [3, 4], [9, 13]];
  add(9, mk('9.10', T('9.10-bosqich. Molyar massa va G–C bog‘lar ulushi', 'Этап 9.10. Молярная масса и доля связей G–C', 'Stage 9.10. Molar mass and the G–C bond share'),
    'N = M / 345;  3G = s·H,  2A = (1 − s)·H',
    function (fixed) {
      for (let t = 0; t < 800; t++) {
        const sh = fixed ? [3, 5] : pick(SH); const s = sh[0] / sh[1];
        // A/G = (1−s)/2 : s/3
        const ra = (1 - s) / 2, rg = s / 3; // A = ra·H, G = rg·H; N = 2(A+G) = 2(ra+rg)H
        const H = fixed ? 1830 : ri(10, 120) * 30; if (!isInt(ra * H) || !isInt(rg * H)) continue; const A = Math.round(ra * H), G = Math.round(rg * H);
        const N = 2 * (A + G); const Mm = N * 345;
        const AA = fixed ? 594 : ri(5, Math.floor(H / 2 / 10) - 5) * 10; const GA = (H - 2 * AA) / 3; if (!isInt(GA) || GA <= 0) continue;
        const kind = fixed ? 'GA' : pick(['GA', 'NA', 'HB']);
        const ans = kind === 'GA' ? GA : kind === 'NA' ? 2 * (AA + GA) : H;
        const ask = kind === 'GA' ? ['A fragmentdagi guanin nukleotidlari sonini aniqlang.', 'Найдите число гуанинов во фрагменте A.', 'Find the guanines in fragment A.'] : kind === 'NA' ? ['A fragmentdagi jami nukleotidlar sonini aniqlang.', 'Найдите число нуклеотидов во фрагменте A.', 'Find the nucleotides in fragment A.'] : ['B fragmentdagi vodorod bog‘lari sonini aniqlang.', 'Найдите число водородных связей во фрагменте B.', 'Find the hydrogen bonds in fragment B.'];
        return { q: T(`A va B fragmentlaridagi vodorod bog‘lari soni teng. B fragmentning molyar massasi ${Mm} g/mol (bitta nukleotid 345 g/mol). Ikkala fragmentdagi adeninlar umumiy soni ${A + AA} ta. B fragmentdagi vodorod bog‘larining ${sh[0]}/${sh[1]} qismi G–C juftlari orasida. ${ask[0]}`,
            `Во фрагментах A и B число водородных связей одинаково. Молярная масса B ${Mm} г/моль (345 г/моль на нуклеотид). Всего аденинов в обоих ${A + AA}. ${sh[0]}/${sh[1]} водородных связей B — между G и C. ${ask[1]}`,
            `Fragments A and B have equal hydrogen bonds. B has molar mass ${Mm} g/mol (345 g/mol per nucleotide). Both together have ${A + AA} adenines. ${sh[0]}/${sh[1]} of B’s hydrogen bonds are G–C. ${ask[2]}`),
          a: ans, w: [G, AA, (H - 2 * A) / 3 + 1, N, H - GA], h1: 'N = M / 345',
          s: [[`B: N = ${Mm} / 345 = ${N}; A + G = ${N / 2}`, `N_B = ${N}`, `N_B = ${N}`],
            [`3G = ${sh[0]}/${sh[1]}·H, 2A = ${sh[1] - sh[0]}/${sh[1]}·H → A = ${fn(ra)}H, G = ${fn(rg)}H; ${fn(ra + rg)}H = ${N / 2} → H = ${H}; A = ${A}, G = ${G}`, `H = ${H}; A = ${A}, G = ${G}`, `H = ${H}; A = ${A}, G = ${G}`],
            [`A fragment: A = ${A + AA} − ${A} = ${AA}; G = (${H} − 2 × ${AA}) / 3 = ${GA}`, `A_A = ${AA}, G_A = ${GA}`, `A_A = ${AA}, G_A = ${GA}`],
            [`Javob: ${ans}`, `Ответ: ${ans}`, `Answer: ${ans}`]],
          d: { t: '910', sh, H, AA, kind, ans } };
      }
      return null;
    }));

  // ============================ 9.11 ============================
  add(9, mk('9.11', T('9.11-bosqich. X : Y : Z vodorod bog‘lar nisbati', 'Этап 9.11. Отношение H-связей X : Y : Z', 'Stage 9.11. H-bond ratio X : Y : Z'),
    'H = N + G;  F = N − 2;  N_X + N_Y + N_Z = jami',
    function (fixed) {
      for (let t = 0; t < 2000; t++) {
        const NY = fixed ? 600 : ri(3, 20) * 100; const GY = fixed ? 200 : ri(1, NY / 2 / 10 - 1) * 10; const HY = NY + GY;
        const rx = fixed ? 1.375 : pick([1.125, 1.25, 1.375, 1.5, 1.75, 0.75, 2]); const rz = fixed ? 1.75 : pick([1.5, 1.75, 2, 2.25, 2.5, 1.25]);
        const HX = rx * HY, HZ = rz * HY; if (!isInt(HX) || !isInt(HZ)) continue;
        const NZ = 2 * NY; const GZ = HZ - NZ; if (GZ <= 0 || GZ >= NZ / 2) continue;
        const AX = fixed ? 250 : ri(2, 60) * 10; // X: H = N + G, N = 2(A+G) → H = 2A + 3G → G = (H − 2A)/3
        const GX = (HX - 2 * AX) / 3; if (!isInt(GX) || GX <= 0) continue; const NX = 2 * (AX + GX);
        const tot = NX + NY + NZ; const kind = fixed ? 'CX' : pick(['CX', 'HZ', 'AZ']);
        const ans = kind === 'CX' ? GX : kind === 'HZ' ? HZ : NZ / 2 - GZ;
        const ask = kind === 'CX' ? ['X-DNK dagi sitozin nukleotidlari sonini aniqlang.', 'Найдите число цитозинов в X-ДНК.', 'Find the cytosines in DNA X.'] : kind === 'HZ' ? ['Z-DNK dagi vodorod bog‘lari sonini aniqlang.', 'Найдите водородные связи в Z-ДНК.', 'Find the hydrogen bonds in DNA Z.'] : ['Z-DNK dagi adenin sonini aniqlang.', 'Найдите число аденинов в Z-ДНК.', 'Find the adenines in DNA Z.'];
        return { q: T(`X, Y, Z DNK bo‘laklaridagi vodorod bog‘lari nisbati ${fn(rx)} : 1 : ${fn(rz)}. Y-DNK da guanin ${GY} ta, X-DNK da adenin ${AX} ta. Z-DNK da ${NZ - 2} ta fosfodiefir bog‘ bor. Barcha DNKlarda ${tot} ta nukleotid, Z ning nukleotidlari Y nikidan 2 marta ko‘p. ${ask[0]}`,
            `Водородные связи в X, Y, Z относятся как ${fn(rx)} : 1 : ${fn(rz)}. В Y ${GY} гуанинов, в X ${AX} аденинов, в Z ${NZ - 2} фосфодиэфирных связей. Всего ${tot} нуклеотидов, в Z их вдвое больше, чем в Y. ${ask[1]}`,
            `Hydrogen bonds in X, Y, Z are ${fn(rx)} : 1 : ${fn(rz)}. Y has ${GY} guanines, X has ${AX} adenines, Z has ${NZ - 2} phosphodiester bonds. Total ${tot} nucleotides; Z has twice as many as Y. ${ask[2]}`),
          a: ans, w: [AX, HY, HX, GZ, NX / 2], h1: 'F = N − 2;  H = N + G',
          s: [[`Z: N = ${NZ - 2} + 2 = ${NZ}; Y: N = ${NZ} / 2 = ${NY}; X: N = ${tot} − ${NZ} − ${NY} = ${NX}`, `N_Z = ${NZ}, N_Y = ${NY}, N_X = ${NX}`, `N_Z = ${NZ}, N_Y = ${NY}, N_X = ${NX}`],
            [`H_Y = ${NY} + ${GY} = ${HY}; H_X = ${fn(rx)} × ${HY} = ${HX}; H_Z = ${fn(rz)} × ${HY} = ${HZ}`, `H_Y = ${HY}, H_X = ${HX}, H_Z = ${HZ}`, `H_Y = ${HY}, H_X = ${HX}, H_Z = ${HZ}`],
            [`X: G = C = ${HX} − ${NX} = ${GX}; Z: G = ${HZ} − ${NZ} = ${GZ}, A = ${NZ / 2} − ${GZ} = ${NZ / 2 - GZ}`, `G_X = ${GX}; G_Z = ${GZ}`, `G_X = ${GX}; G_Z = ${GZ}`],
            [`Javob: ${ans}`, `Ответ: ${ans}`, `Answer: ${ans}`]],
          d: { t: '911', NY, GY, rx, rz, AX, kind, ans } };
      }
      return null;
    }));

  // ============================ 9.12 ============================
  const LR = [[1, 1.5, 1.2], [1, 2, 1.5], [1, 1.25, 0.75], [2, 3, 1], [1, 0.5, 1.5]];
  add(9, mk('9.12', T('9.12-bosqich. Uzunliklar nisbati va (H + F) yig‘indisi', 'Этап 9.12. Отношение длин и сумма (H + F)', 'Stage 9.12. Length ratio and the sum (H + P)'),
    'H + F = 2N + G − 2;  F = N − 2',
    function (fixed) {
      for (let t = 0; t < 400; t++) {
        const r = fixed ? [1, 1.5, 1.2] : pick(LR); const N1 = fixed ? 1680 : ri(5, 40) * 40; const G1 = fixed ? 550 : ri(5, Math.floor(N1 / 2 / 10) - 2) * 10;
        const Ns = r.map((k) => k * N1 / r[0]); if (!Ns.every((x) => isInt(x) && x % 2 === 0)) continue;
        const S = 2 * N1 + G1 - 2; const kind = fixed ? 'F' : pick(['F', 'N', 'L']);
        const F = Ns.reduce((s, x) => s + x - 2, 0), N = Ns.reduce((s, x) => s + x, 0), L = Math.round(N / 2 * 0.34 * 100) / 100;
        const ans = kind === 'F' ? F : kind === 'N' ? N : L;
        const ask = kind === 'F' ? ['Uchala DNK dagi jami fosfodiefir bog‘lari sonini aniqlang.', 'Найдите общее число фосфодиэфирных связей.', 'Find the total phosphodiester bonds.'] : kind === 'N' ? ['Uchala DNK dagi jami nukleotidlar sonini aniqlang.', 'Найдите общее число нуклеотидов.', 'Find the total nucleotides.'] : ['Uchala DNK ning umumiy uzunligini (nm) aniqlang.', 'Найдите суммарную длину трёх ДНК (нм).', 'Find the total length of the three DNAs (nm).'];
        return { u: kind === 'L' ? 'nm' : 'ta',
          q: T(`Uzunliklari ${r.map(fn).join(' : ')} nisbatda bo‘lgan uchta DNK fragmenti bor. Birinchi DNK dagi vodorod va fosfodiefir bog‘lar yig‘indisi ${S} ta, guaninlar ${G1} ta. ${ask[0]}`, `Три фрагмента ДНК с длинами ${r.map(fn).join(' : ')}. В первом сумма водородных и фосфодиэфирных связей ${S}, гуанинов ${G1}. ${ask[1]}`, `Three DNA fragments have lengths ${r.map(fn).join(' : ')}. In the first, H + P = ${S} and G = ${G1}. ${ask[2]}`),
          a: ans, w: [N - 2, F + 4, N1 * 3 - 6, Ns[0] - 2, Math.round(N * 0.34 * 100) / 100], h1: 'H + F = 2N + G − 2',
          s: [[`H + F = (N + G) + (N − 2) = 2N + G − 2`, `H + F = 2N + G − 2`, `H + P = 2N + G − 2`], [`N₁ = (${S} − ${G1} + 2) / 2 = ${N1}`, `N₁ = ${N1}`, `N₁ = ${N1}`],
            [`N₂ = ${Ns[1]}, N₃ = ${Ns[2]} (nisbat bo‘yicha); jami N = ${N}`, `N = ${N}`, `N = ${N}`],
            kind === 'F' ? [`F = ${N} − 3 × 2 = ${F}`, `F = ${F}`, `P = ${F}`] : kind === 'N' ? [`Javob: ${N}`, `Ответ: ${N}`, `Answer: ${N}`] : [`L = ${N} / 2 × 0,34 = ${fn(L)} nm`, `L = ${fn(L)} нм`, `L = ${fn(L)} nm`]],
          d: { t: '912', r, N1, G1, kind, ans } };
      }
      return null;
    }));

  // ============================ RO'YXATGA QO'SHISH ============================
  Object.keys(NEW).forEach((key) => {
    const lvl = BANK.levels.find((l) => l.level === Number(key)); if (!lvl) return;
    if (!lvl.legacyStageCount) lvl.legacyStageCount = lvl.stages.length;
    NEW[key].forEach((st) => { if (!BANK.getStageById(st.id)) lvl.stages.push(st); });
  });
  BANK.msVersion = '10.1';
})();
