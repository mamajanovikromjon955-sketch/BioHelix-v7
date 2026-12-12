// ============================================================================
// BIOHELIX V8.8 — "MASALA YECHISHNI O'RGANISH" SHABLONLAR BAZASI (1–10 DARAJA)
// DNK, RNK, Genetik kod va Oqsil biosintezi (33 ta o'rgatuvchi bosqich + 10-daraja)
// ============================================================================

(function () {
  'use strict';

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function fmtNum(n) {
    if (typeof n === 'number' && !Number.isInteger(n)) {
      return String(Math.round(n * 100) / 100).replace('.', ',');
    }
    return String(n);
  }

  function buildOptions(correctText, distractorTexts, lang) {
    const cleanCorrect = String(correctText);
    const unique = [cleanCorrect];
    for (const d of distractorTexts) {
      const s = String(d);
      if (s && !unique.includes(s)) {
        unique.push(s);
      }
      if (unique.length === 4) break;
    }
    let pad = 1;
    while (unique.length < 4) {
      const fallback = cleanCorrect.replace(/(\d+)/, (m) => String(parseInt(m, 10) + pad * 12));
      if (!unique.includes(fallback)) unique.push(fallback);
      else unique.push(cleanCorrect + ' (' + pad + ')');
      pad++;
    }
    // Fisher-Yates shuffle
    const indices = [0, 1, 2, 3];
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const options = indices.map((idx) => unique[idx]);
    const correctIndex = indices.indexOf(0);
    return { options, correctIndex };
  }

  function L(lang, uz, ru, en) {
    if (lang === 'ru') return ru || uz;
    if (lang === 'en') return en || uz;
    return uz;
  }

  // ==================== BARCHA 9 TA O'RGATUVCHI DARAJA VA 33 TA BOSQICH ====================
  const DNK_LEVELS = [
    // ------------------------------------------------------------------------
    // 1-DARAJA: Asosiy tarkibiy birliklar va Chargaff qoidasi (6 bosqich)
    // ------------------------------------------------------------------------
    {
      level: 1,
      title: {
        uz: '1-daraja. Asosiy tarkibiy birliklar va Chargaff qoidasi',
        ru: 'Уровень 1. Основные структурные единицы и правило Чаргаффа',
        en: 'Level 1. Basic Structural Units & Chargaff’s Rule'
      },
      summary: {
        uz: 'A=T, G=C, N=2(A+G), H=2A+3G, F_DNK=N−2, peptid bog‘=n−1',
        ru: 'A=T, G=C, N=2(A+G), H=2A+3G, F_ДНК=N−2, пептидная связь=n−1',
        en: 'A=T, G=C, N=2(A+G), H=2A+3G, F_DNA=N−2, peptide bonds=n−1'
      },
      stages: [
        // 1.1
        {
          id: '1.1',
          level: 1,
          stage: 1,
          title: {
            uz: '1.1-bosqich. Chargaffning asosiy juftlik qoidasi',
            ru: 'Этап 1.1. Основное правило парности Чаргаффа',
            en: 'Stage 1.1. Chargaff’s Base-Pairing Rule'
          },
          formula: 'A = T;  G = C;  N = 2·(A + G);  Purin = A + G',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNK molekulasining ma’lum bir fragmentida adenin (A) nukleotidlari soni 360 ta, guanin (G) nukleotidlari soni esa 540 ta. Ushbu DNK fragmentida timin (T) va sitozin (C) nukleotidlari nechta (a) hamda jami nukleotidlar soni (N) qancha (b)?',
                'В фрагменте молекулы ДНК количество нуклеотидов аденина (A) равно 360, а гуанина (G) — 540. Сколько нуклеотидов тимина (T) и цитозина (C) (а), а также каково общее число нуклеотидов (N) (б)?',
                'In a DNA fragment, adenine (A) nucleotides = 360 and guanine (G) nucleotides = 540. Find thymine (T) and cytosine (C) counts (a) and total nucleotides N (b).'
              ),
              formula: 'A = T,  G = C,  N = A + T + G + C = 2·(A + G)',
              steps: [
                L(lang, '1-qadam: Chargaff qoidasiga ko‘ra qo‘sh zanjirli DNKda A = T = 360 ta va G = C = 540 ta.', '1-й шаг: По правилу Чаргаффа в двуцепочечной ДНК A = T = 360 и G = C = 540.', 'Step 1: By Chargaff’s rule in double-stranded DNA, A = T = 360 and G = C = 540.'),
                L(lang, '2-qadam: Jami nukleotidlar soni N = 2 · (360 + 540) = 2 · 900 = 1800 ta.', '2-й шаг: Общее число нуклеотидов N = 2 · (360 + 540) = 2 · 900 = 1800.', 'Step 2: Total nucleotides N = 2 · (360 + 540) = 2 · 900 = 1800.')
              ],
              answer: L(lang, 'a) T = 360 ta, C = 540 ta; b) 1800 ta', 'а) T = 360, C = 540; б) 1800', 'a) T = 360, C = 540; b) 1800')
            };
          },
          generate(lang) {
            const A = randInt(12, 95) * 10;
            let G = randInt(15, 98) * 10;
            if (G === A) G += 40;
            const N = 2 * (A + G);
            const correct = L(lang, `a) T = ${A}, C = ${G}; b) ${N} ta`, `а) T = ${A}, C = ${G}; б) ${N}`, `a) T = ${A}, C = ${G}; b) ${N}`);
            const d1 = L(lang, `a) T = ${A}, C = ${G}; b) ${A + G} ta`, `а) T = ${A}, C = ${G}; б) ${A + G}`, `a) T = ${A}, C = ${G}; b) ${A + G}`);
            const d2 = L(lang, `a) T = ${G}, C = ${A}; b) ${N} ta`, `а) T = ${G}, C = ${A}; б) ${N}`, `a) T = ${G}, C = ${A}; b) ${N}`);
            const d3 = L(lang, `a) T = ${A}, C = ${G}; b) ${2 * A + 3 * G} ta`, `а) T = ${A}, C = ${G}; б) ${2 * A + 3 * G}`, `a) T = ${A}, C = ${G}; b) ${2 * A + 3 * G}`);
            const { options, correctIndex } = buildOptions(correct, [d1, d2, d3], lang);
            return {
              problemText: L(
                lang,
                `DNK fragmentida adenin (A) nukleotidlari soni ${A} ta, guanin (G) nukleotidlari soni esa ${G} ta. Timin (T) va sitozin (C) nukleotidlari sonini (a) hamda jami nukleotidlar soni N ni (b) toping.`,
                `В фрагменте ДНК аденина (A) — ${A}, гуанина (G) — ${G}. Найдите количество тимина (T) и цитозина (C) (а), а также общее число нуклеотидов N (б).`,
                `In a DNA fragment, adenine (A) = ${A} and guanine (G) = ${G}. Find thymine (T) and cytosine (C) counts (a) and total nucleotides N (b).`
              ),
              options,
              correctIndex,
              hint1: 'A = T,  G = C,  N = 2 · (A + G)',
              hint2: L(lang, `T = ${A}, C = ${G}. Endi purinlar yig‘indisi (${A} + ${G} = ${A + G}) ni 2 ga ko‘paytiring.`, `T = ${A}, C = ${G}. Теперь сумму пуринов (${A} + ${G} = ${A + G}) умножьте на 2.`, `T = ${A}, C = ${G}. Now multiply the purine sum (${A} + ${G} = ${A + G}) by 2.`),
              fullSolution: L(
                lang,
                `Chargaff qoidasiga ko‘ra T = A = ${A} ta, C = G = ${G} ta. Jami nukleotidlar: N = 2 · (${A} + ${G}) = ${N} ta.`,
                `По правилу Чаргаффа T = A = ${A}, C = G = ${G}. Всего нуклеотидов: N = 2 · (${A} + ${G}) = ${N}.`,
                `By Chargaff’s rule, T = A = ${A}, C = G = ${G}. Total nucleotides: N = 2 · (${A} + ${G}) = ${N}.`
              )
            };
          }
        },
        // 1.2
        {
          id: '1.2',
          level: 1,
          stage: 2,
          title: {
            uz: '1.2-bosqich. Qo‘sh zanjirda komplementar nukleotidlarni topish',
            ru: 'Этап 1.2. Нахождение комплементарных нуклеотидов в двойной цепи',
            en: 'Stage 1.2. Finding Complementary Nucleotides from Total N'
          },
          formula: 'C = G = (N − 2·A) / 2',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNKning ma’lum bir fragmentida 2400 ta nukleotid bor. Ushbu fragmentda adenin (A) nukleotidlari soni 420 ta bo‘lsa, sitozin (C) nukleotidlari soni qancha bo‘ladi?',
                'В фрагменте ДНК имеется 2400 нуклеотидов. Если количество аденина (A) равно 420, сколько в нём нуклеотидов цитозина (C)?',
                'A DNA fragment contains 2,400 nucleotides. If adenine (A) = 420, how many cytosine (C) nucleotides are present?'
              ),
              formula: 'A = T;  C = G = (N − 2A) / 2',
              steps: [
                L(lang, '1-qadam: T = A = 420 ta. Qolgan G + C = 2400 − 2·420 = 1560 ta.', '1-й шаг: T = A = 420. Оставшиеся G + C = 2400 − 2·420 = 1560.', 'Step 1: T = A = 420. Remaining G + C = 2400 − 2·420 = 1560.'),
                L(lang, '2-qadam: G = C bo‘lgani uchun C = 1560 / 2 = 780 ta.', '2-й шаг: Так как G = C, то C = 1560 / 2 = 780.', 'Step 2: Since G = C, C = 1560 / 2 = 780.')
              ],
              answer: L(lang, '780 ta', '780', '780')
            };
          },
          generate(lang) {
            const A = randInt(15, 75) * 10;
            const C = randInt(20, 85) * 10;
            const N = 2 * (A + C);
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${C}${unit}`,
              [`${Math.round((N - A) / 2)}${unit}`, `${N - 2 * A}${unit}`, `${A}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNK fragmentida jami ${N} ta nukleotid bor. Unda adenin (A) nukleotidlari ${A} ta bo‘lsa, sitozin (C) nukleotidlari soni nechta?`,
                `В фрагменте ДНК всего ${N} нуклеотидов. Если аденина (A) в нём ${A}, сколько нуклеотидов цитозина (C)?`,
                `A DNA fragment has ${N} total nucleotides. If adenine (A) = ${A}, how many cytosine (C) nucleotides does it have?`
              ),
              options,
              correctIndex,
              hint1: 'C = (N − 2·A) / 2',
              hint2: L(lang, `T = ${A} ta, demak G + C = ${N} − 2·${A} = ${N - 2 * A} ta.`, `T = ${A}, значит G + C = ${N} − 2·${A} = ${N - 2 * A}.`, `T = ${A}, so G + C = ${N} − 2·${A} = ${N - 2 * A}.`),
              fullSolution: L(
                lang,
                `T = A = ${A} ta. G + C = ${N} − ${2 * A} = ${N - 2 * A} ta. C = ${N - 2 * A} / 2 = ${C} ta.`,
                `T = A = ${A}. G + C = ${N} − ${2 * A} = ${N - 2 * A}. C = ${N - 2 * A} / 2 = ${C}.`,
                `T = A = ${A}. G + C = ${N} − ${2 * A} = ${N - 2 * A}. C = ${N - 2 * A} / 2 = ${C}.`
              )
            };
          }
        },
        // 1.3
        {
          id: '1.3',
          level: 1,
          stage: 3,
          title: {
            uz: '1.3-bosqich. Foiz ulushi bo‘yicha nukleotidlar soni',
            ru: 'Этап 1.3. Количество нуклеотидов по процентной доле',
            en: 'Stage 1.3. Nucleotide Count from Percentage Share'
          },
          formula: '%A + %G = 50%;  G = N · (%G / 100)',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNKning ma’lum bir fragmentida 2200 ta nukleotid bor. Ushbu fragmentda adenin (A) 20% ni tashkil etadi. DNKdagi guanin (G) nukleotidlari sonini toping.',
                'В фрагменте ДНК 2200 нуклеотидов. Аденин (A) составляет 20%. Найдите количество нуклеотидов гуанина (G).',
                'A DNA fragment has 2,200 nucleotides. Adenine (A) makes up 20%. Find the number of guanine (G) nucleotides.'
              ),
              formula: '%G = 50% − %A;  G = N · (%G / 100)',
              steps: [
                L(lang, '1-qadam: Qo‘sh zanjirda %A + %G = 50% bo‘lgani uchun %G = 50% − 20% = 30%.', '1-й шаг: В двойной цепи %A + %G = 50%, поэтому %G = 50% − 20% = 30%.', 'Step 1: In double-stranded DNA, %A + %G = 50%, so %G = 50% − 20% = 30%.'),
                L(lang, '2-qadam: G = 2200 · 0,30 = 660 ta.', '2-й шаг: G = 2200 · 0,30 = 660.', 'Step 2: G = 2200 · 0.30 = 660.')
              ],
              answer: L(lang, '660 ta', '660', '660')
            };
          },
          generate(lang) {
            const N = randInt(10, 40) * 100;
            const pctA = pick([10, 15, 20, 30, 35, 40]);
            const pctG = 50 - pctA;
            const G = Math.round(N * pctG / 100);
            const A = Math.round(N * pctA / 100);
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${G}${unit}`,
              [`${Math.round(N * (100 - pctA) / 200)}${unit}`, `${A}${unit}`, `${G * 2}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNK fragmentida ${N} ta nukleotid bo‘lib, shundan adenin (A) ${pctA}% ni tashkil etadi. DNKdagi guanin (G) nukleotidlari sonini aniqlang.`,
                `В фрагменте ДНК ${N} нуклеотидов, из них аденин (A) составляет ${pctA}%. Определите число нуклеотидов гуанина (G).`,
                `A DNA fragment contains ${N} nucleotides, of which adenine (A) is ${pctA}%. Find the count of guanine (G) nucleotides.`
              ),
              options,
              correctIndex,
              hint1: '%G = 50% − %A;  G = N · (%G / 100)',
              hint2: L(lang, `%G = 50% − ${pctA}% = ${pctG}%. Endi ${N} ning ${pctG}% ini hisoblang.`, `%G = 50% − ${pctA}% = ${pctG}%. Теперь вычислите ${pctG}% от ${N}.`, `%G = 50% − ${pctA}% = ${pctG}%. Now calculate ${pctG}% of ${N}.`),
              fullSolution: L(
                lang,
                `%G = 50% − ${pctA}% = ${pctG}%. G = ${N} · ${pctG / 100} = ${G} ta.`,
                `%G = 50% − ${pctA}% = ${pctG}%. G = ${N} · ${pctG / 100} = ${G}.`,
                `%G = 50% − ${pctA}% = ${pctG}%. G = ${N} · ${pctG / 100} = ${G}.`
              )
            };
          }
        },
        // 1.4
        {
          id: '1.4',
          level: 1,
          stage: 4,
          title: {
            uz: '1.4-bosqich. Vodorod bog‘lari sonini hisoblash',
            ru: 'Этап 1.4. Расчёт числа водородных связей',
            en: 'Stage 1.4. Calculating Hydrogen Bonds'
          },
          formula: 'H_jami = 2A + 3G;  H(A–T) = 2A;  H(G–C) = 3G',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNK fragmentida 2200 ta nukleotid bor. Adenin (A) soni 420 ta bo‘lsa, guanin (G) va sitozin (C) orasidagi vodorod bog‘lar sonini toping.',
                'В фрагменте ДНК 2200 нуклеотидов. Если аденина (A) 420, найдите число водородных связей между гуанином (G) и цитозином (C).',
                'A DNA fragment has 2,200 nucleotides. If adenine (A) = 420, find the number of hydrogen bonds between guanine (G) and cytosine (C).'
              ),
              formula: 'G = (N − 2A) / 2;  H(G–C) = 3 · G',
              steps: [
                L(lang, '1-qadam: G = C = (2200 − 2·420) / 2 = 680 ta.', '1-й шаг: G = C = (2200 − 2·420) / 2 = 680.', 'Step 1: G = C = (2200 − 2·420) / 2 = 680.'),
                L(lang, '2-qadam: G va C orasida 3 ta vodorod bog‘i bo‘ladi: H(G–C) = 3 · 680 = 2040 ta.', '2-й шаг: Между G и C образуются 3 водородные связи: H(G–C) = 3 · 680 = 2040.', 'Step 2: G and C form 3 hydrogen bonds per pair: H(G–C) = 3 · 680 = 2040.')
              ],
              answer: L(lang, '2040 ta', '2040', '2040')
            };
          },
          generate(lang) {
            const A = randInt(15, 65) * 10;
            const G = randInt(20, 75) * 10;
            const N = 2 * (A + G);
            const H_total = 2 * A + 3 * G;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${H_total}${unit}`,
              [`${3 * A + 2 * G}${unit}`, `${2 * A + 3 * Math.round((N - A) / 2)}${unit}`, `${3 * G}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNK fragmentida ${N} ta nukleotid bor, shundan adenin (A) soni ${A} ta. Ushbu DNKdagi jami vodorod bog‘lar sonini toping.`,
                `В фрагменте ДНК ${N} нуклеотидов, из них аденина (A) — ${A}. Найдите общее число водородных связей в этой ДНК.`,
                `A DNA fragment contains ${N} nucleotides, of which adenine (A) = ${A}. Find the total number of hydrogen bonds.`
              ),
              options,
              correctIndex,
              hint1: 'G = (N − 2A) / 2;  H = 2A + 3G',
              hint2: L(lang, `T = ${A} ta, G = (${N} − ${2 * A}) / 2 = ${G} ta.`, `T = ${A}, G = (${N} − ${2 * A}) / 2 = ${G}.`, `T = ${A}, G = (${N} − ${2 * A}) / 2 = ${G}.`),
              fullSolution: L(
                lang,
                `G = (${N} − 2·${A}) / 2 = ${G} ta. H = 2·${A} + 3·${G} = ${2 * A} + ${3 * G} = ${H_total} ta.`,
                `G = (${N} − 2·${A}) / 2 = ${G}. H = 2·${A} + 3·${G} = ${2 * A} + ${3 * G} = ${H_total}.`,
                `G = (${N} − 2·${A}) / 2 = ${G}. H = 2·${A} + 3·${G} = ${2 * A} + ${3 * G} = ${H_total}.`
              )
            };
          }
        },
        // 1.5
        {
          id: '1.5',
          level: 1,
          stage: 5,
          title: {
            uz: '1.5-bosqich. Fosfodiefir bog‘lar sonini topish',
            ru: 'Этап 1.5. Нахождение числа фосфодиэфирных связей',
            en: 'Stage 1.5. Finding Phosphodiester Bonds'
          },
          formula: 'F_DNK(qo‘sh zanjir) = N − 2;  F_1-zanjir = (N/2) − 1',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNKning qo‘sh zanjirida 2800 ta nukleotid bor. Ushbu DNKdagi jami fosfodiefir bog‘lar sonini (a) va bitta zanjiridagi fosfodiefir bog‘lar sonini (b) toping.',
                'В двойной цепи ДНК 2800 нуклеотидов. Найдите общее число фосфодиэфирных связей в ДНК (а) и в одной её цепи (б).',
                'Double-stranded DNA has 2,800 nucleotides. Find total phosphodiester bonds in the DNA (a) and in a single strand (b).'
              ),
              formula: 'F_jami = N − 2;  F_1-zanjir = (N/2) − 1',
              steps: [
                L(lang, '1-qadam: Har bir chiziqli zanjirda bog‘lar nukleotidlardan 1 taga kam. Ikki zanjirda: F_jami = 2800 − 2 = 2798 ta.', '1-й шаг: В каждой линейной цепи связей на 1 меньше, чем нуклеотидов. В двух цепях: F_общ = 2800 − 2 = 2798.', 'Step 1: Each linear strand has 1 fewer bond than nucleotides. Across two strands: F_total = 2800 − 2 = 2798.'),
                L(lang, '2-qadam: Bitta zanjirda: F_1-zanjir = 1400 − 1 = 1399 ta.', '2-й шаг: В одной цепи: F_1-цепь = 1400 − 1 = 1399.', 'Step 2: In a single strand: F_1-strand = 1400 − 1 = 1399.')
              ],
              answer: L(lang, 'a) 2798; b) 1399', 'а) 2798; б) 1399', 'a) 2798; b) 1399')
            };
          },
          generate(lang) {
            const half = randInt(30, 190) * 10;
            const N = half * 2;
            const fTotal = N - 2;
            const fSingle = half - 1;
            const correct = L(lang, `a) ${fTotal}; b) ${fSingle}`, `а) ${fTotal}; б) ${fSingle}`, `a) ${fTotal}; b) ${fSingle}`);
            const d1 = L(lang, `a) ${N + 2}; b) ${half + 1}`, `а) ${N + 2}; б) ${half + 1}`, `a) ${N + 2}; b) ${half + 1}`);
            const d2 = L(lang, `a) ${N - 1}; b) ${half}`, `а) ${N - 1}; б) ${half}`, `a) ${N - 1}; b) ${half}`);
            const d3 = L(lang, `a) ${N}; b) ${half}`, `а) ${N}; б) ${half}`, `a) ${N}; b) ${half}`);
            const { options, correctIndex } = buildOptions(correct, [d1, d2, d3], lang);
            return {
              problemText: L(
                lang,
                `DNK qo‘sh zanjirida ${N} ta nukleotid bor. Jami fosfodiefir bog‘lar sonini (a) va bitta zanjirdagi fosfodiefir bog‘lar sonini (b) aniqlang.`,
                `В двойной цепи ДНК ${N} нуклеотидов. Определите общее число фосфодиэфирных связей (а) и число связей в одной цепи (б).`,
                `Double-stranded DNA contains ${N} nucleotides. Determine total phosphodiester bonds (a) and bonds in one strand (b).`
              ),
              options,
              correctIndex,
              hint1: 'F_jami = N − 2;  F_1-zanjir = (N / 2) − 1',
              hint2: L(lang, `Bitta zanjirda ${half} ta nukleotid bor.`, `В одной цепи ${half} нуклеотидов.`, `One strand has ${half} nucleotides.`),
              fullSolution: L(
                lang,
                `a) F_jami = ${N} − 2 = ${fTotal}; b) F_1-zanjir = ${half} − 1 = ${fSingle}.`,
                `а) F_общ = ${N} − 2 = ${fTotal}; б) F_1-цепь = ${half} − 1 = ${fSingle}.`,
                `a) F_total = ${N} − 2 = ${fTotal}; b) F_1-strand = ${half} − 1 = ${fSingle}.`
              )
            };
          }
        },
        // 1.6
        {
          id: '1.6',
          level: 1,
          stage: 6,
          title: {
            uz: '1.6-bosqich. Oqsil tarkibidagi peptid bog‘lar va massa',
            ru: 'Этап 1.6. Пептидные связи и масса белка',
            en: 'Stage 1.6. Peptide Bonds & Protein Molecular Mass'
          },
          formula: 'n_ak = n_peptid + 1;  M_oqsil = n_ak · 120 Da',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'Oqsil tarkibida 65 ta peptid bog‘ bo‘lsa, uning molekulyar massasi (1 aminokislota qoldig‘i = 120 Da) qanchaga teng?',
                'Если в составе белка 65 пептидных связей, чему равна его молекулярная масса (1 остаток аминокислоты = 120 Да)?',
                'If a protein contains 65 peptide bonds, what is its molecular mass (1 amino acid residue = 120 Da)?'
              ),
              formula: 'n_ak = n_peptid + 1;  M = n_ak · 120',
              steps: [
                L(lang, '1-qadam: Chiziqli polipeptidda aminokislotalar soni peptid bog‘lardan 1 taga ko‘p: n_ak = 65 + 1 = 66 ta.', '1-й шаг: В линейном полипептиде аминокислот на 1 больше, чем пептидных связей: n_ак = 65 + 1 = 66.', 'Step 1: In a linear polypeptide, amino acids = peptide bonds + 1: n_aa = 65 + 1 = 66.'),
                L(lang, '2-qadam: M = 66 · 120 = 7920 Da.', '2-й шаг: M = 66 · 120 = 7920 Да.', 'Step 2: M = 66 · 120 = 7920 Da.')
              ],
              answer: '7920 Da'
            };
          },
          generate(lang) {
            const nPep = randInt(24, 149);
            const nAk = nPep + 1;
            const mass = nAk * 120;
            const { options, correctIndex } = buildOptions(
              `${mass} Da`,
              [`${nPep * 120} Da`, `${(nPep - 1) * 120} Da`, `${nAk * 138} Da`],
              lang
            );
            return {
              problemText: L(
                lang,
                `Oqsil tarkibida ${nPep} ta peptid bog‘ bor. 1 ta aminokislota qoldig‘ining o‘rtacha massasi 120 Da bo‘lsa, oqsilning molekulyar massasini toping.`,
                `В белке имеется ${nPep} пептидных связей. Если средняя масса 1 остатка аминокислоты равна 120 Да, найдите молекулярную массу белка.`,
                `A protein has ${nPep} peptide bonds. Taking 1 amino acid residue = 120 Da, find the molecular mass of the protein.`
              ),
              options,
              correctIndex,
              hint1: 'n_ak = n_peptid + 1;  M = n_ak · 120 Da',
              hint2: L(lang, `Aminokislotalar soni: ${nPep} + 1 = ${nAk} ta.`, `Количество аминокислот: ${nPep} + 1 = ${nAk}.`, `Number of amino acids: ${nPep} + 1 = ${nAk}.`),
              fullSolution: L(
                lang,
                `n_ak = ${nPep} + 1 = ${nAk} ta. M = ${nAk} · 120 = ${mass} Da.`,
                `n_ак = ${nPep} + 1 = ${nAk}. M = ${nAk} · 120 = ${mass} Да.`,
                `n_aa = ${nPep} + 1 = ${nAk}. M = ${nAk} · 120 = ${mass} Da.`
              )
            };
          }
        }
      ]
    },

    // ------------------------------------------------------------------------
    // 2-DARAJA: DNK uzunligi, molekulyar massa va teskari bog'lar hisobi (4 bosqich)
    // ------------------------------------------------------------------------
    {
      level: 2,
      title: {
        uz: '2-daraja. DNK uzunligi, molekulyar massa va teskari bog‘lar',
        ru: 'Уровень 2. Длина ДНК, молекулярная масса и обратные связи',
        en: 'Level 2. DNA Length, Molecular Mass & Reverse Bond Calculations'
      },
      summary: {
        uz: 'L = (N/2)·0,34 nm;  M_DNK = N·345 Da;  G = (H − N)/2',
        ru: 'L = (N/2)·0,34 нм;  M_ДНК = N·345 Да;  G = (H − N)/2',
        en: 'L = (N/2)·0.34 nm;  M_DNA = N·345 Da;  G = (H − N)/2'
      },
      stages: [
        // 2.1
        {
          id: '2.1',
          level: 2,
          stage: 1,
          title: {
            uz: '2.1-bosqich. DNK uzunligi (nm) va nukleotidlar/fosfodiefir bog‘lar',
            ru: 'Этап 2.1. Длина ДНК (нм) и нуклеотиды / фосфодиэфирные связи',
            en: 'Stage 2.1. DNA Length (nm) & Nucleotides / Phosphodiester Bonds'
          },
          formula: 'n = L / 0,34;  N = 2n;  F = N − 2',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'Agar DNK uzunligi 183,6 nm ga teng bo‘lib, qo‘shni nukleotidlar orasidagi masofa 0,34 nm bo‘lsa, ushbu DNK fragmentida nechta nukleotid (a) va nechta fosfodiefir bog‘ (b) bor?',
                'Если длина ДНК равна 183,6 нм, а расстояние между соседними нуклеотидами 0,34 нм, сколько нуклеотидов (а) и фосфодиэфирных связей (б) в этом фрагменте?',
                'If a DNA fragment is 183.6 nm long (0.34 nm per base pair), how many nucleotides (a) and phosphodiester bonds (b) does it contain?'
              ),
              formula: 'N = 2 · (L / 0,34);  F = N − 2',
              steps: [
                L(lang, '1-qadam: Bitta zanjirdagi nukleotidlar: n = 183,6 / 0,34 = 540 ta. Jami nukleotidlar: N = 540 · 2 = 1080 ta.', '1-й шаг: Нуклеотидов в одной цепи: n = 183,6 / 0,34 = 540. Всего нуклеотидов: N = 540 · 2 = 1080.', 'Step 1: Base pairs n = 183.6 / 0.34 = 540. Total nucleotides N = 540 · 2 = 1080.'),
                L(lang, '2-qadam: Fosfodiefir bog‘lar: F = 1080 − 2 = 1078 ta.', '2-й шаг: Фосфодиэфирных связей: F = 1080 − 2 = 1078.', 'Step 2: Phosphodiester bonds F = 1080 − 2 = 1078.')
              ],
              answer: L(lang, 'a) 1080 ta; b) 1078 ta', 'а) 1080; б) 1078', 'a) 1080; b) 1078')
            };
          },
          generate(lang) {
            const half = randInt(20, 95) * 10;
            const len = Math.round(half * 0.34 * 100) / 100;
            const N = half * 2;
            const F = N - 2;
            const correct = L(lang, `a) ${N} ta; b) ${F} ta`, `а) ${N}; б) ${F}`, `a) ${N}; b) ${F}`);
            const d1 = L(lang, `a) ${half} ta; b) ${half - 1} ta`, `а) ${half}; б) ${half - 1}`, `a) ${half}; b) ${half - 1}`);
            const d2 = L(lang, `a) ${N} ta; b) ${N + 2} ta`, `а) ${N}; б) ${N + 2}`, `a) ${N}; b) ${N + 2}`);
            const d3 = L(lang, `a) ${N} ta; b) ${N - 1} ta`, `а) ${N}; б) ${N - 1}`, `a) ${N}; b) ${N - 1}`);
            const { options, correctIndex } = buildOptions(correct, [d1, d2, d3], lang);
            return {
              problemText: L(
                lang,
                `DNK fragmentining uzunligi ${fmtNum(len)} nm ga teng (1 juft nukleotid = 0,34 nm). Ushbu DNKda nechta nukleotid (a) va nechta fosfodiefir bog‘ (b) bor?`,
                `Длина фрагмента ДНК равна ${fmtNum(len)} нм (1 пара нуклеотидов = 0,34 нм). Сколько в нём нуклеотидов (а) и фосфодиэфирных связей (б)?`,
                `A DNA fragment is ${fmtNum(len)} nm long (0.34 nm per pair). Find total nucleotides (a) and phosphodiester bonds (b).`
              ),
              options,
              correctIndex,
              hint1: 'n = L / 0,34;  N = 2n;  F = N − 2',
              hint2: L(lang, `Bitta zanjirdagi nukleotidlar: ${fmtNum(len)} / 0,34 = ${half} ta.`, `В одной цепи: ${fmtNum(len)} / 0,34 = ${half} нуклеотидов.`, `Single-strand nucleotides: ${fmtNum(len)} / 0.34 = ${half}.`),
              fullSolution: L(
                lang,
                `n = ${fmtNum(len)} / 0,34 = ${half} ta; N = 2·${half} = ${N} ta; F = ${N} − 2 = ${F} ta.`,
                `n = ${fmtNum(len)} / 0,34 = ${half}; N = 2·${half} = ${N}; F = ${N} − 2 = ${F}.`,
                `n = ${fmtNum(len)} / 0.34 = ${half}; N = 2·${half} = ${N}; F = ${N} − 2 = ${F}.`
              )
            };
          }
        },
        // 2.2
        {
          id: '2.2',
          level: 2,
          stage: 2,
          title: {
            uz: '2.2-bosqich. DNK molekulyar massasi orqali tarkib va bog‘lar',
            ru: 'Этап 2.2. Состав и связи по молекулярной массе ДНК',
            en: 'Stage 2.2. Composition & Bonds from DNA Molecular Mass'
          },
          formula: 'N = M_DNK / 345;  C = M_C / 345;  H = 2A + 3C',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNK massasi 276 000 Da ga teng (1 ta nukleotid massasi 345 Da). Shu DNK fragmentidagi C nukleotidlari massasi 71 760 Da bo‘lsa, DNKda nechta vodorod bog‘ (a) va nechta A nukleotidi (b) bor?',
                'Масса ДНК равна 276 000 Да (масса 1 нуклеотида 345 Да). Масса нуклеотидов C равна 71 760 Да. Сколько водородных связей (а) и нуклеотидов A (б) в ДНК?',
                'DNA mass is 276,000 Da (1 nucleotide = 345 Da) and cytosine (C) mass is 71,760 Da. Find hydrogen bonds (a) and adenine (A) count (b).'
              ),
              formula: 'N = M_DNK / 345;  A = (N − 2C) / 2;  H = 2A + 3C',
              steps: [
                L(lang, '1-qadam: N = 276000 / 345 = 800 ta; C = G = 71760 / 345 = 208 ta.', '1-й шаг: N = 276000 / 345 = 800; C = G = 71760 / 345 = 208.', 'Step 1: N = 276000 / 345 = 800; C = G = 71760 / 345 = 208.'),
                L(lang, '2-qadam: A = (800 − 416) / 2 = 192 ta. H = 2·192 + 3·208 = 1008 ta.', '2-й шаг: A = (800 − 416) / 2 = 192. H = 2·192 + 3·208 = 1008.', 'Step 2: A = (800 − 416) / 2 = 192. H = 2·192 + 3·208 = 1008.')
              ],
              answer: L(lang, 'a) 1008 ta; b) 192 ta', 'а) 1008; б) 192', 'a) 1008; b) 192')
            };
          },
          generate(lang) {
            const A = randInt(12, 45) * 4;
            const C = randInt(14, 50) * 4;
            const N = 2 * (A + C);
            const mDna = N * 345;
            const mC = C * 345;
            const H = 2 * A + 3 * C;
            const correct = L(lang, `a) ${H} ta; b) ${A} ta`, `а) ${H}; б) ${A}`, `a) ${H}; b) ${A}`);
            const d1 = L(lang, `a) ${3 * A + 2 * C} ta; b) ${A} ta`, `а) ${3 * A + 2 * C}; б) ${A}`, `a) ${3 * A + 2 * C}; b) ${A}`);
            const d2 = L(lang, `a) ${H} ta; b) ${C} ta`, `а) ${H}; б) ${C}`, `a) ${H}; b) ${C}`);
            const d3 = L(lang, `a) ${2 * A + 3 * Math.round((N - C) / 2)} ta; b) ${Math.round((N - C) / 2)} ta`, `а) ${2 * A + 3 * Math.round((N - C) / 2)}; б) ${Math.round((N - C) / 2)}`, `a) ${2 * A + 3 * Math.round((N - C) / 2)}; b) ${Math.round((N - C) / 2)}`);
            const { options, correctIndex } = buildOptions(correct, [d1, d2, d3], lang);
            return {
              problemText: L(
                lang,
                `DNK massasi ${mDna} Da ga teng (1 ta nukleotid = 345 Da). Shu DNKdagi C nukleotidlari massasi ${mC} Da bo‘lsa, jami vodorod bog‘lar sonini (a) va A nukleotidlari sonini (b) toping.`,
                `Масса ДНК равна ${mDna} Да (1 нуклеотид = 345 Да), а масса нуклеотидов C — ${mC} Да. Найдите общее число водородных связей (а) и число нуклеотидов A (б).`,
                `DNA mass is ${mDna} Da (1 nucleotide = 345 Da) and C nucleotides weigh ${mC} Da. Find total hydrogen bonds (a) and adenine A count (b).`
              ),
              options,
              correctIndex,
              hint1: 'N = M_DNK / 345;  C = M_C / 345;  A = (N − 2C) / 2;  H = 2A + 3C',
              hint2: L(lang, `N = ${N} ta, C = ${C} ta.`, `N = ${N}, C = ${C}.`, `N = ${N}, C = ${C}.`),
              fullSolution: L(
                lang,
                `N = ${mDna}/345 = ${N}; C = ${mC}/345 = ${C}; A = (${N} − ${2 * C})/2 = ${A}; H = 2·${A} + 3·${C} = ${H}.`,
                `N = ${mDna}/345 = ${N}; C = ${mC}/345 = ${C}; A = (${N} − ${2 * C})/2 = ${A}; H = 2·${A} + 3·${C} = ${H}.`,
                `N = ${mDna}/345 = ${N}; C = ${mC}/345 = ${C}; A = (${N} − ${2 * C})/2 = ${A}; H = 2·${A} + 3·${C} = ${H}.`
              )
            };
          }
        },
        // 2.3
        {
          id: '2.3',
          level: 2,
          stage: 3,
          title: {
            uz: '2.3-bosqich. Vodorod bog‘lar va bitta nukleotiddan N ni tiklash',
            ru: 'Этап 2.3. Восстановление N по водородным связям и одному нуклеотиду',
            en: 'Stage 2.3. Recovering Total N from Hydrogen Bonds & One Base'
          },
          formula: 'G = (H − 2A) / 3;  N = 2A + 2G',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNK molekulasida 3060 ta vodorod bog‘i bor. Adenin (A) soni 420 ta bo‘lsa, umumiy nukleotidlar soni (a) va G+C nukleotidlari umumiy nukleotidlarning necha foizini (b) tashkil etishini toping.',
                'В молекуле ДНК 3060 водородных связей. Если аденина (A) 420, найдите общее число нуклеотидов (а) и процент нуклеотидов G+C (б).',
                'A DNA molecule has 3,060 hydrogen bonds and 420 adenine (A) bases. Find total nucleotides N (a) and the percentage of G+C bases (b).'
              ),
              formula: 'G = (H − 2A) / 3;  N = 2A + 2G;  %(G+C) = (2G / N) · 100%',
              steps: [
                L(lang, '1-qadam: H(A–T) = 2·420 = 840; H(G–C) = 3060 − 840 = 2220 → G = 2220 / 3 = 740 ta.', '1-й шаг: H(A–T) = 2·420 = 840; H(G–C) = 3060 − 840 = 2220 → G = 2220 / 3 = 740.', 'Step 1: H(A–T) = 2·420 = 840; H(G–C) = 3060 − 840 = 2220 → G = 2220 / 3 = 740.'),
                L(lang, '2-qadam: N = 2·420 + 2·740 = 2320 ta. %(G+C) = (1480 / 2320)·100% ≈ 63,8%.', '2-й шаг: N = 2·420 + 2·740 = 2320. %(G+C) = (1480 / 2320)·100% ≈ 63,8%.', 'Step 2: N = 2·420 + 2·740 = 2320. %(G+C) = (1480 / 2320)·100% ≈ 63.8%.')
              ],
              answer: L(lang, 'a) 2320 ta; b) 63,8%', 'а) 2320; б) 63,8%', 'a) 2320; b) 63.8%')
            };
          },
          generate(lang) {
            const mult = randInt(8, 25);
            const A = mult * 20;
            const G = mult * 30;
            const H = 2 * A + 3 * G;
            const N = 2 * (A + G);
            const pctGC = 60;
            const correct = L(lang, `a) ${N} ta; b) ${pctGC}%`, `а) ${N}; б) ${pctGC}%`, `a) ${N}; b) ${pctGC}%`);
            const d1 = L(lang, `a) ${A + G} ta; b) 30%`, `а) ${A + G}; б) 30%`, `a) ${A + G}; b) 30%`);
            const d2 = L(lang, `a) ${N} ta; b) 30%`, `а) ${N}; б) 30%`, `a) ${N}; b) 30%`);
            const d3 = L(lang, `a) ${N + 200} ta; b) 40%`, `а) ${N + 200}; б) 40%`, `a) ${N + 200}; b) 40%`);
            const { options, correctIndex } = buildOptions(correct, [d1, d2, d3], lang);
            return {
              problemText: L(
                lang,
                `DNK molekulasida ${H} ta vodorod bog‘i bor. Adenin (A) soni ${A} ta bo‘lsa, umumiy nukleotidlar soni N ni (a) va G+C nukleotidlari foizini (b) toping.`,
                `В молекуле ДНК ${H} водородных связей. Если аденина (A) — ${A}, найдите общее число нуклеотидов N (а) и долю G+C в процентах (б).`,
                `A DNA molecule has ${H} hydrogen bonds and ${A} adenine (A) bases. Find total nucleotides N (a) and % of G+C bases (b).`
              ),
              options,
              correctIndex,
              hint1: 'G = (H − 2A) / 3;  N = 2A + 2G',
              hint2: L(lang, `G = (${H} − ${2 * A}) / 3 = ${G} ta.`, `G = (${H} − ${2 * A}) / 3 = ${G}.`, `G = (${H} − ${2 * A}) / 3 = ${G}.`),
              fullSolution: L(
                lang,
                `G = (${H} − ${2 * A}) / 3 = ${G} ta; N = 2·(${A} + ${G}) = ${N} ta; %(G+C) = (${2 * G} / ${N})·100% = ${pctGC}%.`,
                `G = (${H} − ${2 * A}) / 3 = ${G}; N = 2·(${A} + ${G}) = ${N}; %(G+C) = (${2 * G} / ${N})·100% = ${pctGC}%.`,
                `G = (${H} − ${2 * A}) / 3 = ${G}; N = 2·(${A} + ${G}) = ${N}; %(G+C) = (${2 * G} / ${N})·100% = ${pctGC}%.`
              )
            };
          }
        },
        // 2.4
        {
          id: '2.4',
          level: 2,
          stage: 4,
          title: {
            uz: '2.4-bosqich. Vodorod bog‘lari foizi bo‘yicha DNK uzunligi',
            ru: 'Этап 2.4. Длина ДНК по проценту водородных связей',
            en: 'Stage 2.4. DNA Length from Hydrogen Bond Percentage'
          },
          formula: 'A = H_AT / 2;  G = H_GC / 3;  L = (A + G) · 0,34 nm',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNK zanjiridagi 840 ta vodorod bog‘ining 40% i adenin va timin orasida joylashgan. DNK uzunligi necha nm?',
                'Из 840 водородных связей ДНК 40% находятся между аденином и тимином. Какова длина ДНК в нм?',
                'Of 840 hydrogen bonds in a DNA molecule, 40% are between A and T. What is the DNA length in nm?'
              ),
              formula: 'A = H_AT / 2;  G = H_GC / 3;  L = (A + G) · 0,34',
              steps: [
                L(lang, '1-qadam: H_AT = 840·0,40 = 336 → A = 168 ta; H_GC = 840·0,60 = 504 → G = 168 ta.', '1-й шаг: H_AT = 840·0,40 = 336 → A = 168; H_GC = 840·0,60 = 504 → G = 168.', 'Step 1: H_AT = 840·0.40 = 336 → A = 168; H_GC = 840·0.60 = 504 → G = 168.'),
                L(lang, '2-qadam: N/2 = 168 + 168 = 336 juft → L = 336 · 0,34 = 114,24 nm.', '2-й шаг: N/2 = 168 + 168 = 336 пар → L = 336 · 0,34 = 114,24 нм.', 'Step 2: Base pairs = 168 + 168 = 336 → L = 336 · 0.34 = 114.24 nm.')
              ],
              answer: '114,24 nm'
            };
          },
          generate(lang) {
            const k = randInt(2, 8);
            const H = 420 * k; // 40% -> 168k (/2 = 84k), 60% -> 252k (/3 = 84k)
            const A = 84 * k;
            const G = 84 * k;
            const pairs = A + G;
            const len = Math.round(pairs * 0.34 * 100) / 100;
            const { options, correctIndex } = buildOptions(
              `${fmtNum(len)} nm`,
              [`${fmtNum(Math.round(len * 2 * 100) / 100)} nm`, `${fmtNum(Math.round((len / 2) * 100) / 100)} nm`, `${fmtNum(Math.round(210 * k * 0.34 * 100) / 100)} nm`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNK molekulasidagi ${H} ta vodorod bog‘ining 40% i adenin va timin orasida joylashgan. DNK uzunligi necha nm?`,
                `Из ${H} водородных связей в молекуле ДНК 40% расположены между аденином и тимином. Чему равна длина ДНК (нм)?`,
                `Of ${H} hydrogen bonds in a DNA molecule, 40% lie between adenine and thymine. Find the DNA length in nm.`
              ),
              options,
              correctIndex,
              hint1: 'H_AT = 0,4·H → A = H_AT / 2;  H_GC = 0,6·H → G = H_GC / 3',
              hint2: L(lang, `A = ${A} ta, G = ${G} ta, jami juftliklar N/2 = ${pairs}.`, `A = ${A}, G = ${G}, всего пар N/2 = ${pairs}.`, `A = ${A}, G = ${G}, total pairs N/2 = ${pairs}.`),
              fullSolution: L(
                lang,
                `H_AT = ${0.4 * H} → A = ${A}; H_GC = ${0.6 * H} → G = ${G}; L = (${A} + ${G}) · 0,34 = ${fmtNum(len)} nm.`,
                `H_AT = ${0.4 * H} → A = ${A}; H_GC = ${0.6 * H} → G = ${G}; L = (${A} + ${G}) · 0,34 = ${fmtNum(len)} нм.`,
                `H_AT = ${0.4 * H} → A = ${A}; H_GC = ${0.6 * H} → G = ${G}; L = (${A} + ${G}) · 0.34 = ${fmtNum(len)} nm.`
              )
            };
          }
        }
      ]
    },

    // ------------------------------------------------------------------------
    // 3-DARAJA: Matritsali sintez: Transkripsiya va Translyatsiya (4 bosqich)
    // ------------------------------------------------------------------------
    {
      level: 3,
      title: {
        uz: '3-daraja. Matritsali sintez: Transkripsiya va Translyatsiya',
        ru: 'Уровень 3. Матричный синтез: Транскрипция и Трансляция',
        en: 'Level 3. Template Synthesis: Transcription & Translation'
      },
      summary: {
        uz: '6 : 3 : 1 qoidasi (N_DNK : N_iRNK : n_ak); stop-kodonlar (UAA, UAG, UGA)',
        ru: 'Правило 6 : 3 : 1 (N_ДНК : N_иРНК : n_ак); стоп-кодоны (UAA, UAG, UGA)',
        en: '6 : 3 : 1 ratio (N_DNA : N_mRNA : n_aa); stop codons (UAA, UAG, UGA)'
      },
      stages: [
        // 3.1
        {
          id: '3.1',
          level: 3,
          stage: 1,
          title: {
            uz: '3.1-bosqich. Nukleotidlar ketma-ketligi va stop-kodonlar',
            ru: 'Этап 3.1. Последовательность нуклеотидов и стоп-кодоны',
            en: 'Stage 3.1. Nucleotide Sequences & Stop Codons'
          },
          formula: 'DNK → i-RNK: A→U, T→A, G→C, C→G;  Stop: UAA, UAG, UGA',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNKning matritsa zanjiridagi ATGGCATAAGTAAAGTCCGACATTACT ketma-ketligidan sintezlangan i-RNK nechta aminokislotani kodlaydi (1) va shu i-RNK tarkibida nechta fosfodiefir bog‘ bor (2)?',
                'Сколько аминокислот кодирует и-РНК, синтезированная с матричной цепи ДНК ATGGCATAAGTAAAGTCCGACATTACT (1), и сколько в ней фосфодиэфирных связей (2)?',
                'How many amino acids are encoded by mRNA transcribed from template DNA ATGGCATAAGTAAAGTCCGACATTACT (1), and how many phosphodiester bonds are in that mRNA (2)?'
              ),
              formula: 'n_ak = tripletlar − stop_kodon;  F_iRNK = N_iRNK − 1',
              steps: [
                L(lang, '1-qadam: 27 ta DNK nukleotididan 27 nukleotidli i-RNK (9 ta triplet) hosil bo‘ladi: oxirgi ACT → UGA (stop-kodon).', '1-й шаг: Из 27 нуклеотидов ДНК образуется 27-нуклеотидная и-РНК (9 триплетов): последний ACT → UGA (стоп-кодон).', 'Step 1: 27 DNA bases yield a 27-nt mRNA (9 triplets); terminal ACT → UGA (stop codon).'),
                L(lang, '2-qadam: Aminokislotalar = 9 − 1 = 8 ta; i-RNKdagi fosfodiefir bog‘lar = 27 − 1 = 26 ta.', '2-й шаг: Аминокислот = 9 − 1 = 8; фосфодиэфирных связей в и-РНК = 27 − 1 = 26.', 'Step 2: Amino acids = 9 − 1 = 8; mRNA phosphodiester bonds = 27 − 1 = 26.')
              ],
              answer: L(lang, '1) 8 ta aminokislota; 2) 26 ta bog‘', '1) 8 аминокислот; 2) 26 связей', '1) 8 amino acids; 2) 26 bonds')
            };
          },
          generate(lang) {
            const triplets = randInt(6, 12);
            const hasStop = pick([true, false]);
            const nRna = triplets * 3;
            const nAk = hasStop ? triplets - 1 : triplets;
            const fRna = nRna - 1;
            const stopDna = pick(['ATT', 'ATC', 'ACT']);
            const bodyCodons = ['TAC', 'CGT', 'GGA', 'TTC', 'AAG', 'CCA', 'GGT', 'ATG', 'CAT', 'GCT', 'AGC', 'TGC'];
            let seq = '';
            for (let i = 0; i < triplets - 1; i++) seq += bodyCodons[i % bodyCodons.length];
            seq += hasStop ? stopDna : 'GGA';

            const correct = L(lang, `1) ${nAk} ta; 2) ${fRna} ta`, `1) ${nAk}; 2) ${fRna}`, `1) ${nAk}; 2) ${fRna}`);
            const d1 = L(lang, `1) ${hasStop ? triplets : triplets - 1} ta; 2) ${fRna} ta`, `1) ${hasStop ? triplets : triplets - 1}; 2) ${fRna}`, `1) ${hasStop ? triplets : triplets - 1}; 2) ${fRna}`);
            const d2 = L(lang, `1) ${nAk} ta; 2) ${nRna - 2} ta`, `1) ${nAk}; 2) ${nRna - 2}`, `1) ${nAk}; 2) ${nRna - 2}`);
            const d3 = L(lang, `1) ${nAk} ta; 2) ${nRna} ta`, `1) ${nAk}; 2) ${nRna}`, `1) ${nAk}; 2) ${nRna}`);
            const { options, correctIndex } = buildOptions(correct, [d1, d2, d3], lang);
            return {
              problemText: L(
                lang,
                `DNK matritsa zanjiridagi ${seq} (${nRna} ta nukleotid) ketma-ketligidan sintezlangan i-RNK nechta aminokislotani kodlaydi (1) va i-RNKda nechta fosfodiefir bog‘ bor (2)?`,
                `Сколько аминокислот кодирует и-РНК, синтезированная с матричной цепи ДНК ${seq} (${nRna} нуклеотидов) (1), и сколько в и-РНК фосфодиэфирных связей (2)?`,
                `How many amino acids does mRNA transcribed from template DNA ${seq} (${nRna} nt) encode (1), and how many phosphodiester bonds are in the mRNA (2)?`
              ),
              options,
              correctIndex,
              hint1: 'DNK: ATT→UAA, ATC→UAG, ACT→UGA (stop-kodonlar);  F_iRNK = N_iRNK − 1',
              hint2: L(lang, `Jami ${triplets} ta triplet bor. Oxirgi triplet: ${seq.slice(-3)}.`, `Всего ${triplets} триплетов. Последний триплет: ${seq.slice(-3)}.`, `Total triplets: ${triplets}. Last triplet: ${seq.slice(-3)}.`),
              fullSolution: L(
                lang,
                `${nRna} nukleotid = ${triplets} triplet. Oxirgi ${seq.slice(-3)} ${hasStop ? 'stop-kodon beradi, shuning uchun ' + nAk + ' ta aminokislota' : 'stop-kodon emas, shuning uchun ' + nAk + ' ta aminokislota'}. F_iRNK = ${nRna} − 1 = ${fRna}.`,
                `${nRna} нуклеотидов = ${triplets} триплетов. Последний ${seq.slice(-3)} ${hasStop ? 'даёт стоп-кодон, поэтому ' + nAk + ' аминокислот' : 'не стоп-кодон, поэтому ' + nAk + ' аминокислот'}. F_иРНК = ${nRna} − 1 = ${fRna}.`,
                `${nRna} nt = ${triplets} triplets. Terminal ${seq.slice(-3)} ${hasStop ? 'gives a stop codon, yielding ' + nAk + ' amino acids' : 'is sense, yielding ' + nAk + ' amino acids'}. F_mRNA = ${nRna} − 1 = ${fRna}.`
              )
            };
          }
        },
        // 3.2
        {
          id: '3.2',
          level: 3,
          stage: 2,
          title: {
            uz: '3.2-bosqich. DNK uzunligidan i-RNK va aminokislotalar soni',
            ru: 'Этап 3.2. Число и-РНК и аминокислот по длине ДНК',
            en: 'Stage 3.2. mRNA & Amino Acid Count from DNA Length'
          },
          formula: 'n_iRNK = L / 0,34;  n_ak = n_iRNK / 3',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'Agar DNK uzunligi 183,6 nm ga teng bo‘lib, qo‘shni nukleotidlar orasidagi masofa 0,34 nm bo‘lsa, ushbu DNK fragmenti nechta aminokislotani kodlaydi?',
                'Если длина ДНК равна 183,6 нм, а расстояние между нуклеотидами 0,34 нм, сколько аминокислот кодирует этот фрагмент ДНК?',
                'If a DNA fragment is 183.6 nm long (0.34 nm per pair), how many amino acids does it encode?'
              ),
              formula: 'n_iRNK = L / 0,34;  n_ak = n_iRNK / 3',
              steps: [
                L(lang, '1-qadam: i-RNK nukleotidlari: n = 183,6 / 0,34 = 540 ta.', '1-й шаг: Нуклеотидов и-РНК: n = 183,6 / 0,34 = 540.', 'Step 1: mRNA nucleotides: n = 183.6 / 0.34 = 540.'),
                L(lang, '2-qadam: Aminokislotalar: n_ak = 540 / 3 = 180 ta.', '2-й шаг: Аминокислот: n_ак = 540 / 3 = 180.', 'Step 2: Amino acids: n_aa = 540 / 3 = 180.')
              ],
              answer: L(lang, '180 ta', '180', '180')
            };
          },
          generate(lang) {
            const nAk = randInt(40, 260);
            const nRna = nAk * 3;
            const len = Math.round(nRna * 0.34 * 100) / 100;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${nAk}${unit}`,
              [`${nAk * 2}${unit}`, `${Math.round(nAk / 2)}${unit}`, `${nRna}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNK fragmentining uzunligi ${fmtNum(len)} nm ga teng (1 juft nukleotid = 0,34 nm). Ushbu gen nechta aminokislotani kodlaydi?`,
                `Длина фрагмента ДНК равна ${fmtNum(len)} нм (1 пара нуклеотидов = 0,34 нм). Сколько аминокислот кодирует этот ген?`,
                `A DNA fragment is ${fmtNum(len)} nm long (0.34 nm per pair). How many amino acids does this gene encode?`
              ),
              options,
              correctIndex,
              hint1: 'n_iRNK = L / 0,34;  n_ak = n_iRNK / 3',
              hint2: L(lang, `i-RNK nukleotidlari soni: ${fmtNum(len)} / 0,34 = ${nRna} ta.`, `Число нуклеотидов и-РНК: ${fmtNum(len)} / 0,34 = ${nRna}.`, `mRNA nucleotides: ${fmtNum(len)} / 0.34 = ${nRna}.`),
              fullSolution: L(
                lang,
                `n_iRNK = ${fmtNum(len)} / 0,34 = ${nRna} ta; n_ak = ${nRna} / 3 = ${nAk} ta.`,
                `n_иРНК = ${fmtNum(len)} / 0,34 = ${nRna}; n_ак = ${nRna} / 3 = ${nAk}.`,
                `n_mRNA = ${fmtNum(len)} / 0.34 = ${nRna}; n_aa = ${nRna} / 3 = ${nAk}.`
              )
            };
          }
        },
        // 3.3
        {
          id: '3.3',
          level: 3,
          stage: 3,
          title: {
            uz: '3.3-bosqich. Oqsil parametrlari bo‘yicha DNK vodorod bog‘lari',
            ru: 'Этап 3.3. Водородные связи ДНК по параметрам белка',
            en: 'Stage 3.3. DNA Hydrogen Bonds from Protein Parameters'
          },
          formula: 'N_DNK = 6 · n_ak;  H = 2A + 3G',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNKning qo‘sh zanjirida G nukleotidlari 40% ni tashkil etadi. DNKdagi gen asosida sintezlangan oqsil 400 ta aminokislotadan iborat bo‘lsa, shu DNK qo‘sh zanjiridagi vodorod bog‘lari sonini toping.',
                'В двойной цепи ДНК нуклеотиды G составляют 40%. Белок, синтезированный с этого гена, состоит из 400 аминокислот. Найдите число водородных связей в ДНК.',
                'In double-stranded DNA, G nucleotides make up 40%. If the encoded protein has 400 amino acids, find total hydrogen bonds in the DNA.'
              ),
              formula: 'N_DNK = 6 · n_ak;  %A = 50% − %G;  H = 2A + 3G',
              steps: [
                L(lang, '1-qadam: N_DNK = 6 · 400 = 2400 ta. G = 2400·0,40 = 960 ta, A = 2400·0,10 = 240 ta.', '1-й шаг: N_ДНК = 6 · 400 = 2400. G = 2400·0,40 = 960, A = 2400·0,10 = 240.', 'Step 1: N_DNA = 6 · 400 = 2400. G = 2400·0.40 = 960, A = 2400·0.10 = 240.'),
                L(lang, '2-qadam: H = 2·240 + 3·960 = 480 + 2880 = 3360 ta.', '2-й шаг: H = 2·240 + 3·960 = 480 + 2880 = 3360.', 'Step 2: H = 2·240 + 3·960 = 480 + 2880 = 3360.')
              ],
              answer: L(lang, '3360 ta', '3360', '3360')
            };
          },
          generate(lang) {
            const nAk = randInt(15, 60) * 10;
            const pctG = pick([15, 20, 25, 30, 35, 40]);
            const pctA = 50 - pctG;
            const N = 6 * nAk;
            const G = Math.round(N * pctG / 100);
            const A = Math.round(N * pctA / 100);
            const H = 2 * A + 3 * G;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${H}${unit}`,
              [`${Math.round(H / 2)}${unit}`, `${3 * A + 2 * G}${unit}`, `${2 * A}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNK qo‘sh zanjirida guanin (G) ${pctG}% ni tashkil etadi. Shu gen asosida sintezlangan oqsilda ${nAk} ta aminokislota bo‘lsa, DNKdagi jami vodorod bog‘lar sonini toping.`,
                `В двойной цепи ДНК гуанин (G) составляет ${pctG}%. Если в синтезированном белке ${nAk} аминокислот, найдите общее число водородных связей в ДНК.`,
                `Guanine (G) makes up ${pctG}% of double-stranded DNA. If the encoded protein has ${nAk} amino acids, find total hydrogen bonds in the DNA.`
              ),
              options,
              correctIndex,
              hint1: 'N_DNK = 6 · n_ak;  %A = 50% − %G;  H = 2A + 3G',
              hint2: L(lang, `N_DNK = 6 · ${nAk} = ${N} ta; G = ${G} ta, A = ${A} ta.`, `N_ДНК = 6 · ${nAk} = ${N}; G = ${G}, A = ${A}.`, `N_DNA = 6 · ${nAk} = ${N}; G = ${G}, A = ${A}.`),
              fullSolution: L(
                lang,
                `N = 6·${nAk} = ${N}; G = ${G}, A = ${A}; H = 2·${A} + 3·${G} = ${H} ta.`,
                `N = 6·${nAk} = ${N}; G = ${G}, A = ${A}; H = 2·${A} + 3·${G} = ${H}.`,
                `N = 6·${nAk} = ${N}; G = ${G}, A = ${A}; H = 2·${A} + 3·${G} = ${H}.`
              )
            };
          }
        },
        // 3.4
        {
          id: '3.4',
          level: 3,
          stage: 4,
          title: {
            uz: '3.4-bosqich. i-RNK fosfodiefir bog‘lari orqali oqsil va DNK',
            ru: 'Этап 3.4. Белок и ДНК по фосфодиэфирным связям и-РНК',
            en: 'Stage 3.4. Protein & DNA from mRNA Phosphodiester Bonds'
          },
          formula: 'N_iRNK = F_iRNK + 1;  n_pep = (N_iRNK / 3) − 1;  L = N_iRNK · 0,34',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'Agar i-RNK molekulasi tarkibida 347 ta fosfodiefir bog‘lar bo‘lsa, ushbu i-RNK asosida sintezlangan oqsildagi peptid bog‘lar soni (a) va gen joylashgan DNK fragmentining uzunligini (b) toping.',
                'Если в молекуле и-РНК 347 фосфодиэфирных связей, найдите число пептидных связей в синтезированном белке (а) и длину гена ДНК (б).',
                'If an mRNA molecule contains 347 phosphodiester bonds, find peptide bonds in the synthesized protein (a) and the length of the coding DNA (b).'
              ),
              formula: 'N_iRNK = F_iRNK + 1;  n_ak = N_iRNK / 3;  n_pep = n_ak − 1',
              steps: [
                L(lang, '1-qadam: N_iRNK = 347 + 1 = 348 ta nukleotid. n_ak = 348 / 3 = 116 ta → n_pep = 116 − 1 = 115 ta.', '1-й шаг: N_иРНК = 347 + 1 = 348 нуклеотидов. n_ак = 348 / 3 = 116 → n_пеп = 116 − 1 = 115.', 'Step 1: N_mRNA = 347 + 1 = 348 nt. n_aa = 348 / 3 = 116 → n_pep = 116 − 1 = 115.'),
                L(lang, '2-qadam: L_DNK = 348 · 0,34 = 118,32 nm.', '2-й шаг: L_ДНК = 348 · 0,34 = 118,32 нм.', 'Step 2: L_DNA = 348 · 0.34 = 118.32 nm.')
              ],
              answer: L(lang, 'a) 115 ta; b) 118,32 nm', 'а) 115; б) 118,32 нм', 'a) 115; b) 118.32 nm')
            };
          },
          generate(lang) {
            const nAk = randInt(60, 220);
            const nRna = nAk * 3;
            const fRna = nRna - 1;
            const nPep = nAk - 1;
            const len = Math.round(nRna * 0.34 * 100) / 100;
            const correct = L(lang, `a) ${nPep} ta; b) ${fmtNum(len)} nm`, `а) ${nPep}; б) ${fmtNum(len)} нм`, `a) ${nPep}; b) ${fmtNum(len)} nm`);
            const d1 = L(lang, `a) ${nAk} ta; b) ${fmtNum(len)} nm`, `а) ${nAk}; б) ${fmtNum(len)} нм`, `a) ${nAk}; b) ${fmtNum(len)} nm`);
            const d2 = L(lang, `a) ${nPep} ta; b) ${fmtNum(Math.round(len * 2 * 100) / 100)} nm`, `а) ${nPep}; б) ${fmtNum(Math.round(len * 2 * 100) / 100)} нм`, `a) ${nPep}; b) ${fmtNum(Math.round(len * 2 * 100) / 100)} nm`);
            const d3 = L(lang, `a) ${nPep - 1} ta; b) ${fmtNum(len)} nm`, `а) ${nPep - 1}; б) ${fmtNum(len)} нм`, `a) ${nPep - 1}; b) ${fmtNum(len)} nm`);
            const { options, correctIndex } = buildOptions(correct, [d1, d2, d3], lang);
            return {
              problemText: L(
                lang,
                `i-RNK molekulasida ${fRna} ta fosfodiefir bog‘ bor. Shu i-RNK asosida sintezlangan oqsildagi peptid bog‘lar sonini (a) va gen joylashgan DNK uzunligini (b) aniqlang.`,
                `В молекуле и-РНК ${fRna} фосфодиэфирных связей. Определите число пептидных связей в белке (а) и длину гена ДНК (б).`,
                `An mRNA molecule has ${fRna} phosphodiester bonds. Find peptide bonds in the resulting protein (a) and the coding DNA length (b).`
              ),
              options,
              correctIndex,
              hint1: 'N_iRNK = F_iRNK + 1;  n_pep = (N_iRNK / 3) − 1;  L = N_iRNK · 0,34',
              hint2: L(lang, `N_iRNK = ${fRna} + 1 = ${nRna} ta; n_ak = ${nAk} ta.`, `N_иРНК = ${fRna} + 1 = ${nRna}; n_ак = ${nAk}.`, `N_mRNA = ${fRna} + 1 = ${nRna}; n_aa = ${nAk}.`),
              fullSolution: L(
                lang,
                `N_iRNK = ${nRna}; n_ak = ${nRna}/3 = ${nAk} → n_pep = ${nPep}; L = ${nRna}·0,34 = ${fmtNum(len)} nm.`,
                `N_иРНК = ${nRna}; n_ак = ${nRna}/3 = ${nAk} → n_пеп = ${nPep}; L = ${nRna}·0,34 = ${fmtNum(len)} нм.`,
                `N_mRNA = ${nRna}; n_aa = ${nRna}/3 = ${nAk} → n_pep = ${nPep}; L = ${nRna}·0.34 = ${fmtNum(len)} nm.`
              )
            };
          }
        }
      ]
    },

    // ------------------------------------------------------------------------
    // 4-DARAJA: Nisbatlar, farqlar va chiziqli tenglamalar sistemasi (4 bosqich)
    // ------------------------------------------------------------------------
    {
      level: 4,
      title: {
        uz: '4-daraja. Nisbatlar, farqlar va chiziqli tenglamalar sistemasi',
        ru: 'Уровень 4. Отношения, разности и системы линейных уравнений',
        en: 'Level 4. Ratios, Differences & Linear Equation Systems'
      },
      summary: {
        uz: 'x = A = T, y = G = C;  N = 2x + 2y;  H = 2x + 3y',
        ru: 'x = A = T, y = G = C;  N = 2x + 2y;  H = 2x + 3y',
        en: 'x = A = T, y = G = C;  N = 2x + 2y;  H = 2x + 3y'
      },
      stages: [
        // 4.1
        {
          id: '4.1',
          level: 4,
          stage: 1,
          title: {
            uz: '4.1-bosqich. Nukleotidlar orasidagi karrali nisbatlar',
            ru: 'Этап 4.1. Кратные отношения между нуклеотидами',
            en: 'Stage 4.1. Multiple Ratios Between Nucleotides'
          },
          formula: '2x + 3y = H;  N / y = k ⇒ 2x + 2y = k·y',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNK qo‘sh zanjirida 198 ta vodorod bog‘i bo‘lib, guanin umumiy nukleotidlardan 3,5 marta kam bo‘lsa, umumiy nukleotidlar soni (a) va G–C hamda A–T orasidagi vodorod bog‘lar farqini (b) aniqlang.',
                'В двойной цепи ДНК 198 водородных связей, а гуанина в 3,5 раза меньше общего числа нуклеотидов. Найдите общее число нуклеотидов (а) и разность связей G–C и A–T (б).',
                'Double-stranded DNA has 198 hydrogen bonds, and guanine is 3.5 times less than total nucleotides. Find total nucleotides (a) and the difference between G–C and A–T hydrogen bonds (b).'
              ),
              formula: '2x + 3y = 198;  (2x + 2y)/y = 3,5 ⇒ x = 0,75y',
              steps: [
                L(lang, '1-qadam: 2x + 2y = 3,5y → x = 0,75y. 2(0,75y) + 3y = 198 → 4,5y = 198 → y = 44 (G), x = 33 (A).', '1-й шаг: 2x + 2y = 3,5y → x = 0,75y. 2(0,75y) + 3y = 198 → 4,5y = 198 → y = 44 (G), x = 33 (A).', 'Step 1: 2x + 2y = 3.5y → x = 0.75y. 2(0.75y) + 3y = 198 → 4.5y = 198 → y = 44 (G), x = 33 (A).'),
                L(lang, '2-qadam: a) N = 2(33 + 44) = 154 ta; b) 3·44 − 2·33 = 132 − 66 = 66 ta.', '2-й шаг: а) N = 2(33 + 44) = 154; б) 3·44 − 2·33 = 132 − 66 = 66.', 'Step 2: a) N = 2(33 + 44) = 154; b) 3·44 − 2·33 = 132 − 66 = 66.')
              ],
              answer: L(lang, 'a) 154 ta; b) 66 ta', 'а) 154; б) 66', 'a) 154; b) 66')
            };
          },
          generate(lang) {
            const m = randInt(2, 12);
            const x = 33 * m;
            const y = 44 * m;
            const H = 2 * x + 3 * y;
            const N = 2 * (x + y);
            const diff = 3 * y - 2 * x;
            const correct = L(lang, `a) ${N} ta; b) ${diff} ta`, `а) ${N}; б) ${diff}`, `a) ${N}; b) ${diff}`);
            const d1 = L(lang, `a) ${H} ta; b) ${y - x} ta`, `а) ${H}; б) ${y - x}`, `a) ${H}; b) ${y - x}`);
            const d2 = L(lang, `a) ${x + y} ta; b) ${diff} ta`, `а) ${x + y}; б) ${diff}`, `a) ${x + y}; b) ${diff}`);
            const d3 = L(lang, `a) ${N} ta; b) ${y - x} ta`, `а) ${N}; б) ${y - x}`, `a) ${N}; b) ${y - x}`);
            const { options, correctIndex } = buildOptions(correct, [d1, d2, d3], lang);
            return {
              problemText: L(
                lang,
                `DNK qo‘sh zanjirida ${H} ta vodorod bog‘i bo‘lib, guanin umumiy nukleotidlardan 3,5 marta kam bo‘lsa, umumiy nukleotidlar soni N ni (a) va G–C hamda A–T vodorod bog‘lari ayirmasini (b) toping.`,
                `В двойной цепи ДНК ${H} водородных связей, а гуанина в 3,5 раза меньше общего числа нуклеотидов. Найдите общее число нуклеотидов N (а) и разность водородных связей G–C и A–T (б).`,
                `Double-stranded DNA has ${H} hydrogen bonds, and guanine is 3.5 times less than total nucleotides. Find total nucleotides N (a) and the difference between G–C and A–T hydrogen bonds (b).`
              ),
              options,
              correctIndex,
              hint1: '2x + 3y = H;  (2x + 2y)/y = 3,5 ⇒ x = 0,75y',
              hint2: L(lang, `4,5y = ${H} → y = ${y} (G), x = ${x} (A).`, `4,5y = ${H} → y = ${y} (G), x = ${x} (A).`, `4.5y = ${H} → y = ${y} (G), x = ${x} (A).`),
              fullSolution: L(
                lang,
                `x = 0,75y → 4,5y = ${H} → G = ${y}, A = ${x}. a) N = ${N}; b) 3·${y} − 2·${x} = ${diff}.`,
                `x = 0,75y → 4,5y = ${H} → G = ${y}, A = ${x}. а) N = ${N}; б) 3·${y} − 2·${x} = ${diff}.`,
                `x = 0.75y → 4.5y = ${H} → G = ${y}, A = ${x}. a) N = ${N}; b) 3·${y} − 2·${x} = ${diff}.`
              )
            };
          }
        },
        // 4.2
        {
          id: '4.2',
          level: 4,
          stage: 2,
          title: {
            uz: '4.2-bosqich. Nukleotidlar yig‘indisi va ayirmasi sistemasi',
            ru: 'Этап 4.2. Система по сумме и разности нуклеотидов',
            en: 'Stage 4.2. System from Nucleotide Sum & Difference'
          },
          formula: '(A + T) − (G + C) = d ⇒ x − y = d/2;  2x + 3y = H',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                '(A + T) − (G + C) = 50 va umumiy vodorod bog‘lar soni 425 bo‘lsa, DNK fragmenti uzunligini (nm) aniqlang.',
                'Если (A + T) − (G + C) = 50, а общее число водородных связей 425, определите длину фрагмента ДНК (нм).',
                'Given (A + T) − (G + C) = 50 and 425 total hydrogen bonds, find the DNA fragment length in nm.'
              ),
              formula: '2x − 2y = 50 ⇒ x = y + 25;  2x + 3y = 425',
              steps: [
                L(lang, '1-qadam: x − y = 25 → x = y + 25. 2(y + 25) + 3y = 425 → 5y = 375 → y = 75, x = 100.', '1-й шаг: x − y = 25 → x = y + 25. 2(y + 25) + 3y = 425 → 5y = 375 → y = 75, x = 100.', 'Step 1: x − y = 25 → x = y + 25. 2(y + 25) + 3y = 425 → 5y = 375 → y = 75, x = 100.'),
                L(lang, '2-qadam: L = (100 + 75) · 0,34 = 175 · 0,34 = 59,5 nm.', '2-й шаг: L = (100 + 75) · 0,34 = 175 · 0,34 = 59,5 нм.', 'Step 2: L = (100 + 75) · 0.34 = 175 · 0.34 = 59.5 nm.')
              ],
              answer: '59,5 nm'
            };
          },
          generate(lang) {
            const diffHalf = randInt(10, 60) * 5;
            const d = diffHalf * 2;
            const y = randInt(40, 200) * 5;
            const x = y + diffHalf;
            const H = 2 * x + 3 * y;
            const pairs = x + y;
            const len = Math.round(pairs * 0.34 * 100) / 100;
            const { options, correctIndex } = buildOptions(
              `${fmtNum(len)} nm`,
              [`${fmtNum(Math.round(len * 2 * 100) / 100)} nm`, `${fmtNum(Math.round(x * 0.34 * 100) / 100)} nm`, `${fmtNum(Math.round((pairs + diffHalf) * 0.34 * 100) / 100)} nm`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNK fragmentida (A + T) − (G + C) = ${d} va umumiy vodorod bog‘lar soni ${H} bo‘lsa, DNK uzunligini (nm) aniqlang.`,
                `В фрагменте ДНК (A + T) − (G + C) = ${d}, а общее число водородных связей равно ${H}. Определите длину ДНК (нм).`,
                `In a DNA fragment, (A + T) − (G + C) = ${d} and total hydrogen bonds = ${H}. Find the DNA length in nm.`
              ),
              options,
              correctIndex,
              hint1: '2x − 2y = d ⇒ x = y + d/2;  2x + 3y = H',
              hint2: L(lang, `x − y = ${diffHalf}, 5y + ${2 * diffHalf} = ${H} → y = ${y}, x = ${x}.`, `x − y = ${diffHalf}, 5y + ${2 * diffHalf} = ${H} → y = ${y}, x = ${x}.`, `x − y = ${diffHalf}, 5y + ${2 * diffHalf} = ${H} → y = ${y}, x = ${x}.`),
              fullSolution: L(
                lang,
                `x = ${x}, y = ${y}. Juftliklar soni = ${pairs}. L = ${pairs} · 0,34 = ${fmtNum(len)} nm.`,
                `x = ${x}, y = ${y}. Число пар = ${pairs}. L = ${pairs} · 0,34 = ${fmtNum(len)} нм.`,
                `x = ${x}, y = ${y}. Base pairs = ${pairs}. L = ${pairs} · 0.34 = ${fmtNum(len)} nm.`
              )
            };
          }
        },
        // 4.3
        {
          id: '4.3',
          level: 4,
          stage: 3,
          title: {
            uz: '4.3-bosqich. Vodorod bog‘lari va nukleotidlar ayirmalari sistemasi',
            ru: 'Этап 4.3. Система разностей водородных связей и нуклеотидов',
            en: 'Stage 4.3. System of Differences Between H-Bonds & Nucleotides'
          },
          formula: 'H − A = d₁;  H − C = d₂ = 2x + 2y = N',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNKda adenindan 1400 taga, sitozindan 1200 taga ko‘p vodorod bog‘i bor bo‘lsa, DNK uzunligini (nm) aniqlang.',
                'В ДНК водородных связей на 1400 больше, чем аденина, и на 1200 больше, чем цитозина. Определите длину ДНК (нм).',
                'In DNA, there are 1,400 more hydrogen bonds than adenine and 1,200 more than cytosine. Find the DNA length in nm.'
              ),
              formula: 'H − x = 1400;  H − y = 1200 ⇒ N = 1200',
              steps: [
                L(lang, '1-qadam: (2x + 3y) − y = 2x + 2y = 1200 → N = 1200 ta (x + y = 600 juft).', '1-й шаг: (2x + 3y) − y = 2x + 2y = 1200 → N = 1200 (x + y = 600 пар).', 'Step 1: (2x + 3y) − y = 2x + 2y = 1200 → N = 1200 (x + y = 600 pairs).'),
                L(lang, '2-qadam: L = 600 · 0,34 = 204 nm.', '2-й шаг: L = 600 · 0,34 = 204 нм.', 'Step 2: L = 600 · 0.34 = 204 nm.')
              ],
              answer: '204 nm'
            };
          },
          generate(lang) {
            const x = randInt(10, 45) * 10;
            const y = x + randInt(5, 30) * 10;
            const H = 2 * x + 3 * y;
            const d1 = H - x;
            const d2 = H - y; // equals N!
            const pairs = x + y;
            const len = Math.round(pairs * 0.34 * 100) / 100;
            const { options, correctIndex } = buildOptions(
              `${fmtNum(len)} nm`,
              [`${fmtNum(Math.round(len * 2 * 100) / 100)} nm`, `${fmtNum(Math.round((d1 / 2) * 0.34 * 100) / 100)} nm`, `${fmtNum(Math.round((len / 2) * 100) / 100)} nm`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNK molekulasida adenindan ${d1} taga, sitozindan esa ${d2} taga ko‘p vodorod bog‘i bor. DNK uzunligini (nm) aniqlang.`,
                `В молекуле ДНК водородных связей на ${d1} больше, чем аденина, и на ${d2} больше, чем цитозина. Определите длину ДНК (нм).`,
                `In a DNA molecule, hydrogen bonds exceed adenine by ${d1} and cytosine by ${d2}. Find the DNA length in nm.`
              ),
              options,
              correctIndex,
              hint1: 'H − C = (2x + 3y) − y = 2x + 2y = N',
              hint2: L(lang, `N = ${d2} ta nukleotid, ya’ni ${pairs} juft nukleotid.`, `N = ${d2} нуклеотидов, то есть ${pairs} пар.`, `N = ${d2} nucleotides, i.e. ${pairs} base pairs.`),
              fullSolution: L(
                lang,
                `H − y = 2x + 2y = N = ${d2}. Juftliklar = ${pairs}. L = ${pairs} · 0,34 = ${fmtNum(len)} nm.`,
                `H − y = 2x + 2y = N = ${d2}. Пар = ${pairs}. L = ${pairs} · 0,34 = ${fmtNum(len)} нм.`,
                `H − y = 2x + 2y = N = ${d2}. Pairs = ${pairs}. L = ${pairs} · 0.34 = ${fmtNum(len)} nm.`
              )
            };
          }
        },
        // 4.4
        {
          id: '4.4',
          level: 4,
          stage: 4,
          title: {
            uz: '4.4-bosqich. DNKning kasr qismi va farq tenglamalari',
            ru: 'Этап 4.4. Дробная часть ДНК и уравнения разности',
            en: 'Stage 4.4. Fractional DNA Transcription & Difference Equations'
          },
          formula: 'n_ak = (N · (p/q)) / 6;  N − n_ak = Δ',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNKning 3/5 qismidan hosil bo‘lgan aminokislotalar va DNK nukleotidlari farqi 1350 ta bo‘lsa, DNK uzunligini (nm) aniqlang.',
                'Если разность между числом нуклеотидов ДНК и числом аминокислот, образованных с 3/5 части ДНК, равна 1350, определите длину ДНК (нм).',
                'If the difference between total DNA nucleotides and amino acids encoded by 3/5 of the DNA is 1,350, find the DNA length in nm.'
              ),
              formula: 'n_ak = (3/5)N / 6 = 0,1N;  N − 0,1N = 1350',
              steps: [
                L(lang, '1-qadam: 0,9N = 1350 → N = 1500 ta nukleotid.', '1-й шаг: 0,9N = 1350 → N = 1500 нуклеотидов.', 'Step 1: 0.9N = 1350 → N = 1500 nucleotides.'),
                L(lang, '2-qadam: L = (1500 / 2) · 0,34 = 750 · 0,34 = 255 nm.', '2-й шаг: L = (1500 / 2) · 0,34 = 750 · 0,34 = 255 нм.', 'Step 2: L = (1500 / 2) · 0.34 = 750 · 0.34 = 255 nm.')
              ],
              answer: '255 nm'
            };
          },
          generate(lang) {
            const k = randInt(8, 30);
            const N = 150 * k; // 3/5 N = 90k -> /6 = 15k -> N - n_ak = 135k
            const delta = 135 * k;
            const pairs = N / 2;
            const len = Math.round(pairs * 0.34 * 100) / 100;
            const { options, correctIndex } = buildOptions(
              `${fmtNum(len)} nm`,
              [`${fmtNum(Math.round(len * 2 * 100) / 100)} nm`, `${fmtNum(Math.round((delta / 2) * 0.34 * 100) / 100)} nm`, `${fmtNum(Math.round((len * 0.9) * 100) / 100)} nm`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNKning 3/5 qismidan sintezlangan aminokislotalar va DNKning jami nukleotidlari soni orasidagi farq ${delta} ta bo‘lsa, DNK uzunligini (nm) aniqlang.`,
                `Разность между общим числом нуклеотидов ДНК и числом аминокислот, синтезированных с 3/5 части ДНК, равна ${delta}. Определите длину ДНК (нм).`,
                `The difference between total DNA nucleotides and amino acids synthesized from 3/5 of the DNA is ${delta}. Find the DNA length in nm.`
              ),
              options,
              correctIndex,
              hint1: 'n_ak = ((3/5)·N) / 6 = 0,1N;  N − 0,1N = Δ',
              hint2: L(lang, `0,9N = ${delta} → N = ${N} ta nukleotid.`, `0,9N = ${delta} → N = ${N} нуклеотидов.`, `0.9N = ${delta} → N = ${N} nucleotides.`),
              fullSolution: L(
                lang,
                `0,9N = ${delta} → N = ${N}; L = (${N}/2) · 0,34 = ${pairs} · 0,34 = ${fmtNum(len)} nm.`,
                `0,9N = ${delta} → N = ${N}; L = (${N}/2) · 0,34 = ${pairs} · 0,34 = ${fmtNum(len)} нм.`,
                `0.9N = ${delta} → N = ${N}; L = (${N}/2) · 0.34 = ${pairs} · 0.34 = ${fmtNum(len)} nm.`
              )
            };
          }
        }
      ]
    },

    // ------------------------------------------------------------------------
    // 5-DARAJA: Teskari transkripsiya va bir zanjirli RNK ↔ DNK o'tishlari (3 bosqich)
    // ------------------------------------------------------------------------
    {
      level: 5,
      title: {
        uz: '5-daraja. Teskari transkripsiya va RNK ↔ DNK o‘tishlari',
        ru: 'Уровень 5. Обратная транскрипция и переходы РНК ↔ ДНК',
        en: 'Level 5. Reverse Transcription & RNA ↔ DNA Conversions'
      },
      summary: {
        uz: '%A_DNK = (%A_RNK + %U_RNK)/2;  A_DNK = A_RNK + U_RNK',
        ru: '%A_ДНК = (%A_РНК + %U_РНК)/2;  A_ДНК = A_РНК + U_РНК',
        en: '%A_DNA = (%A_RNA + %U_RNA)/2;  A_DNA = A_RNA + U_RNA'
      },
      stages: [
        // 5.1
        {
          id: '5.1',
          level: 5,
          stage: 1,
          title: {
            uz: '5.1-bosqich. Teskari transkripsiyada foizlarni o‘tkazish',
            ru: 'Этап 5.1. Перевод процентов при обратной транскрипции',
            en: 'Stage 5.1. Percentage Conversion in Reverse Transcription'
          },
          formula: '%A_DNK = %T_DNK = (%A_RNK + %U_RNK) / 2;  %C_DNK = 50% − %T_DNK',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'i-RNK da U = 19% va A = 25% bo‘lsa, teskari transkripsiya jarayonida hosil bo‘lgan DNK qo‘sh zanjirida C (sitozin) necha foizni tashkil qiladi?',
                'Если в и-РНК U = 19% и A = 25%, сколько процентов составит цитозин (C) в двуцепочечной ДНК при обратной транскрипции?',
                'In mRNA, U = 19% and A = 25%. What percentage of double-stranded DNA formed via reverse transcription is cytosine (C)?'
              ),
              formula: '%T_DNK = (%A_RNK + %U_RNK) / 2;  %C_DNK = 50% − %T_DNK',
              steps: [
                L(lang, '1-qadam: %T_DNK = (25% + 19%) / 2 = 22%.', '1-й шаг: %T_ДНК = (25% + 19%) / 2 = 22%.', 'Step 1: %T_DNA = (25% + 19%) / 2 = 22%.'),
                L(lang, '2-qadam: %C_DNK = 50% − 22% = 28%.', '2-й шаг: %C_ДНК = 50% − 22% = 28%.', 'Step 2: %C_DNA = 50% − 22% = 28%.')
              ],
              answer: '28%'
            };
          },
          generate(lang) {
            const uPct = randInt(12, 34);
            const aPct = uPct + pick([4, 6, 8, 10, 12]);
            const tDna = (uPct + aPct) / 2;
            const cDna = 50 - tDna;
            const { options, correctIndex } = buildOptions(
              `${cDna}%`,
              [`${uPct + aPct}%`, `${tDna}%`, `${uPct}%`],
              lang
            );
            return {
              problemText: L(
                lang,
                `i-RNK molekulasida U = ${uPct}% va A = ${aPct}% bo‘lsa, teskari transkripsiyada hosil bo‘lgan DNK qo‘sh zanjirida C (sitozin) necha foizni tashkil etadi?`,
                `В молекуле и-РНК U = ${uPct}% и A = ${aPct}%. Сколько процентов составит цитозин (C) в двуцепочечной ДНК, полученной обратной транскрипцией?`,
                `In an mRNA molecule, U = ${uPct}% and A = ${aPct}%. What percentage of the reverse-transcribed double-stranded DNA is cytosine (C)?`
              ),
              options,
              correctIndex,
              hint1: '%T_DNK = (%A_RNK + %U_RNK) / 2;  %C_DNK = 50% − %T_DNK',
              hint2: L(lang, `%T_DNK = (${aPct}% + ${uPct}%) / 2 = ${tDna}%.`, `%T_ДНК = (${aPct}% + ${uPct}%) / 2 = ${tDna}%.`, `%T_DNA = (${aPct}% + ${uPct}%) / 2 = ${tDna}%.`),
              fullSolution: L(
                lang,
                `%A_DNK = %T_DNK = (${aPct}% + ${uPct}%) / 2 = ${tDna}%; %C_DNK = 50% − ${tDna}% = ${cDna}%.`,
                `%A_ДНК = %T_ДНК = (${aPct}% + ${uPct}%) / 2 = ${tDna}%; %C_ДНК = 50% − ${tDna}% = ${cDna}%.`,
                `%A_DNA = %T_DNA = (${aPct}% + ${uPct}%) / 2 = ${tDna}%; %C_DNA = 50% − ${tDna}% = ${cDna}%.`
              )
            };
          }
        },
        // 5.2
        {
          id: '5.2',
          level: 5,
          stage: 2,
          title: {
            uz: '5.2-bosqich. Teskari transkripsiyada nukleotidlar va H bog‘lar',
            ru: 'Этап 5.2. Нуклеотиды и водородные связи при обратной транскрипции',
            en: 'Stage 5.2. Nucleotides & H-Bonds in Reverse Transcription'
          },
          formula: 'A_DNK = A_RNK + U_RNK;  G_DNK = G_RNK + C_RNK;  H = 2A + 3G',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'Bitta i-RNK molekulasi tarkibida azotli asoslar quyidagi miqdorda uchraydi: A = 14, C = 32, G = 30, U = 24. Shu i-RNK asosida teskari transkripsiya natijasida sintezlangan DNK qo‘sh zanjiridagi jami vodorod bog‘lar sonini toping.',
                'В молекуле и-РНК содержатся основания: A = 14, C = 32, G = 30, U = 24. Найдите общее число водородных связей в двуцепочечной ДНК, синтезированной обратной транскрипцией.',
                'An mRNA molecule contains A = 14, C = 32, G = 30, U = 24. Find the total hydrogen bonds in double-stranded DNA formed by reverse transcription.'
              ),
              formula: 'A_DNK = T_DNK = A_RNK + U_RNK;  G_DNK = C_DNK = G_RNK + C_RNK',
              steps: [
                L(lang, '1-qadam: DNK qo‘sh zanjirida A = T = 14 + 24 = 38; G = C = 32 + 30 = 62.', '1-й шаг: В двойной цепи ДНК A = T = 14 + 24 = 38; G = C = 32 + 30 = 62.', 'Step 1: In double-stranded DNA, A = T = 14 + 24 = 38; G = C = 32 + 30 = 62.'),
                L(lang, '2-qadam: H = 2·38 + 3·62 = 76 + 186 = 262 ta.', '2-й шаг: H = 2·38 + 3·62 = 76 + 186 = 262.', 'Step 2: H = 2·38 + 3·62 = 76 + 186 = 262.')
              ],
              answer: L(lang, '262 ta', '262', '262')
            };
          },
          generate(lang) {
            const aR = randInt(20, 80);
            const uR = randInt(25, 90);
            const gR = randInt(30, 95);
            const cR = randInt(35, 100);
            const aD = aR + uR;
            const gD = gR + cR;
            const H = 2 * aD + 3 * gD;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${H}${unit}`,
              [`${3 * aD + 2 * gD}${unit}`, `${Math.round(H / 2)}${unit}`, `${2 * (aD + gD)}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `i-RNK molekulasida A = ${aR}, U = ${uR}, G = ${gR}, C = ${cR} ta nukleotid bor. Teskari transkripsiya natijasida hosil bo‘lgan DNK qo‘sh zanjiridagi jami vodorod bog‘lar sonini toping.`,
                `В молекуле и-РНК A = ${aR}, U = ${uR}, G = ${gR}, C = ${cR} нуклеотидов. Найдите общее число водородных связей в двуцепочечной ДНК после обратной транскрипции.`,
                `An mRNA molecule has A = ${aR}, U = ${uR}, G = ${gR}, C = ${cR}. Find total hydrogen bonds in the reverse-transcribed double-stranded DNA.`
              ),
              options,
              correctIndex,
              hint1: 'A_DNK = A_RNK + U_RNK;  G_DNK = G_RNK + C_RNK;  H = 2A + 3G',
              hint2: L(lang, `DNKda A = T = ${aD}, G = C = ${gD}.`, `В ДНК A = T = ${aD}, G = C = ${gD}.`, `In DNA, A = T = ${aD}, G = C = ${gD}.`),
              fullSolution: L(
                lang,
                `A_DNK = ${aR}+${uR} = ${aD}, G_DNK = ${gR}+${cR} = ${gD}. H = 2·${aD} + 3·${gD} = ${H} ta.`,
                `A_ДНК = ${aR}+${uR} = ${aD}, G_ДНК = ${gR}+${cR} = ${gD}. H = 2·${aD} + 3·${gD} = ${H}.`,
                `A_DNA = ${aR}+${uR} = ${aD}, G_DNA = ${gR}+${cR} = ${gD}. H = 2·${aD} + 3·${gD} = ${H}.`
              )
            };
          }
        },
        // 5.3
        {
          id: '5.3',
          level: 5,
          stage: 3,
          title: {
            uz: '5.3-bosqich. DNK zanjiri va i-RNK o‘rtasidagi aralash tenglamalar',
            ru: 'Этап 5.3. Смешанные уравнения между цепью ДНК и и-РНК',
            en: 'Stage 5.3. Mixed Equations Between DNA Strand & mRNA'
          },
          formula: 'T_DNK = A_RNK;  A_DNK = U_RNK;  C_DNK = G_RNK;  G_DNK = C_RNK',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNK fragmentining bir zanjiridan transkripsiya qilingan i-RNK tarkibidagi A soni 100 ta. Shu DNK zanjiridagi C soni shu zanjirdagi T sonidan 1,5 marta ko‘p, A soni esa i-RNKdagi A va G sonlarining o‘rtachasiga teng. i-RNKdagi umumiy nukleotidlarning 25% i C ga to‘g‘ri kelsa, DNK fragmenti uzunligini (nm) aniqlang.',
                'В и-РНК, транскрибированной с одной цепи ДНК, A = 100. В этой цепи ДНК число C в 1,5 раза больше T, а число A равно среднему значению A и G в и-РНК. Если 25% нуклеотидов и-РНК составляет C, найдите длину ДНК (нм).',
                'In mRNA transcribed from one DNA strand, A = 100. In that DNA strand, C is 1.5× T, and A equals the average of A and G in the mRNA. If 25% of mRNA is C, find the DNA length in nm.'
              ),
              formula: 'T_DNK = A_RNK;  C_DNK = 1,5·T_DNK = G_RNK;  N_iRNK = (A+G+U)/0,75',
              steps: [
                L(lang, '1-qadam: T_DNK = 100 → C_DNK = 150 = G_RNK; A_DNK = (100+150)/2 = 125 = U_RNK.', '1-й шаг: T_ДНК = 100 → C_ДНК = 150 = G_РНК; A_ДНК = (100+150)/2 = 125 = U_РНК.', 'Step 1: T_DNA = 100 → C_DNA = 150 = G_mRNA; A_DNA = (100+150)/2 = 125 = U_mRNA.'),
                L(lang, '2-qadam: A+G+U = 375 (75%) → N_iRNK = 375 / 0,75 = 500 ta → L = 500·0,34 = 170 nm.', '2-й шаг: A+G+U = 375 (75%) → N_иРНК = 375 / 0,75 = 500 → L = 500·0,34 = 170 нм.', 'Step 2: A+G+U = 375 (75%) → N_mRNA = 375 / 0.75 = 500 → L = 500·0.34 = 170 nm.')
              ],
              answer: '170 nm'
            };
          },
          generate(lang) {
            const m = randInt(1, 5);
            const aRna = 100 * m;
            const gRna = 150 * m;
            const uRna = 125 * m;
            const sum3 = aRna + gRna + uRna; // 375m = 75%
            const nRna = 500 * m;
            const len = Math.round(nRna * 0.34 * 100) / 100;
            const { options, correctIndex } = buildOptions(
              `${fmtNum(len)} nm`,
              [`${fmtNum(Math.round(len * 3 * 100) / 100)} nm`, `${fmtNum(Math.round((len / 2) * 100) / 100)} nm`, `${fmtNum(Math.round(len * 2 * 100) / 100)} nm`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNKning matritsa zanjiridan sintezlangan i-RNKda A = ${aRna} ta. Shu DNK zanjiridagi C soni T dan 1,5 marta ko‘p, A soni esa i-RNKdagi A va G sonlarining o‘rtachasiga teng. i-RNKning 25% i C bo‘lsa, DNK uzunligini (nm) toping.`,
                `В и-РНК, синтезированной с матричной цепи ДНК, A = ${aRna}. В этой цепи ДНК число C в 1,5 раза больше T, а число A равно среднему A и G в и-РНК. Если C в и-РНК составляет 25%, найдите длину ДНК (нм).`,
                `In mRNA transcribed from a DNA template strand, A = ${aRna}. On that DNA strand, C is 1.5× T, and A is the mean of mRNA A and G. If C is 25% of mRNA, find DNA length in nm.`
              ),
              options,
              correctIndex,
              hint1: 'T_DNK = A_RNK;  C_DNK = G_RNK;  A_DNK = U_RNK',
              hint2: L(lang, `i-RNKda A = ${aRna}, G = ${gRna}, U = ${uRna} (jami ${sum3} ta = 75%).`, `В и-РНК A = ${aRna}, G = ${gRna}, U = ${uRna} (всего ${sum3} = 75%).`, `In mRNA: A = ${aRna}, G = ${gRna}, U = ${uRna} (sum = ${sum3} = 75%).`),
              fullSolution: L(
                lang,
                `A_RNK=${aRna}, G_RNK=${gRna}, U_RNK=${uRna}. N_iRNK = ${sum3}/0,75 = ${nRna} ta. L = ${nRna}·0,34 = ${fmtNum(len)} nm.`,
                `A_РНК=${aRna}, G_РНК=${gRna}, U_РНК=${uRna}. N_иРНК = ${sum3}/0,75 = ${nRna}. L = ${nRna}·0,34 = ${fmtNum(len)} нм.`,
                `A_mRNA=${aRna}, G_mRNA=${gRna}, U_mRNA=${uRna}. N_mRNA = ${sum3}/0.75 = ${nRna}. L = ${nRna}·0.34 = ${fmtNum(len)} nm.`
              )
            };
          }
        }
      ]
    },

    // ------------------------------------------------------------------------
    // 6-DARAJA: DNKning 1- va 2-zanjirlari bo'yicha alohida taqsimot (3 bosqich)
    // ------------------------------------------------------------------------
    {
      level: 6,
      title: {
        uz: '6-daraja. DNKning 1- va 2-zanjirlari bo‘yicha taqsimot',
        ru: 'Уровень 6. Раздельное распределение по 1-й и 2-й цепям ДНК',
        en: 'Level 6. Strand-Specific Distribution (1st & 2nd DNA Strands)'
      },
      summary: {
        uz: 'A₁ = T₂, T₁ = A₂, G₁ = C₂, C₁ = G₂;  (A₁+G₁)+(T₁+C₁) = N/2',
        ru: 'A₁ = T₂, T₁ = A₂, G₁ = C₂, C₁ = G₂;  (A₁+G₁)+(T₁+C₁) = N/2',
        en: 'A₁ = T₂, T₁ = A₂, G₁ = C₂, C₁ = G₂;  (A₁+G₁)+(T₁+C₁) = N/2'
      },
      stages: [
        // 6.1
        {
          id: '6.1',
          level: 6,
          stage: 1,
          title: {
            uz: '6.1-bosqich. Bitta zanjirdagi purin/pirimidin ulushi',
            ru: 'Этап 6.1. Доля пуринов/пиримидинов в одной цепи',
            en: 'Stage 6.1. Purine/Pyrimidine Share on a Single Strand'
          },
          formula: 'N = (Soni / %) · 100;  L = (N/2)·0,34;  n_ak = N/6',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNKning bitta zanjirida 600 ta pirimidin asosi bo‘lib, u umumiy nukleotidlarning 20% ini tashkil qiladi. Shu DNK uzunligini (a) va undan sintezlangan oqsil tarkibidagi monomerlar sonini (b) toping.',
                'В одной цепи ДНК 600 пиримидиновых оснований, что составляет 20% от общего числа нуклеотидов. Найдите длину ДНК (а) и число мономеров в синтезированном белке (б).',
                'One DNA strand has 600 pyrimidine bases, making up 20% of total nucleotides. Find the DNA length (a) and monomer count in the synthesized protein (b).'
              ),
              formula: 'N = 600 / 0,20 = 3000;  L = 1500·0,34;  n_ak = 3000 / 6',
              steps: [
                L(lang, '1-qadam: N = 600 / 0,20 = 3000 ta nukleotid.', '1-й шаг: N = 600 / 0,20 = 3000 нуклеотидов.', 'Step 1: N = 600 / 0.20 = 3000 nucleotides.'),
                L(lang, '2-qadam: a) L = 1500 · 0,34 = 510 nm; b) n_ak = 3000 / 6 = 500 ta.', '2-й шаг: а) L = 1500 · 0,34 = 510 нм; б) n_ак = 3000 / 6 = 500.', 'Step 2: a) L = 1500 · 0.34 = 510 nm; b) n_aa = 3000 / 6 = 500.')
              ],
              answer: L(lang, 'a) 510 nm; b) 500 ta', 'а) 510 нм; б) 500', 'a) 510 nm; b) 500')
            };
          },
          generate(lang) {
            const pct = pick([15, 20, 25, 30]);
            const N = randInt(10, 35) * 120;
            const part = Math.round(N * pct / 100);
            const len = Math.round((N / 2) * 0.34 * 100) / 100;
            const nAk = N / 6;
            const correct = L(lang, `a) ${fmtNum(len)} nm; b) ${nAk} ta`, `а) ${fmtNum(len)} нм; б) ${nAk}`, `a) ${fmtNum(len)} nm; b) ${nAk}`);
            const d1 = L(lang, `a) ${fmtNum(Math.round(len * 2 * 100) / 100)} nm; b) ${nAk * 2} ta`, `а) ${fmtNum(Math.round(len * 2 * 100) / 100)} нм; б) ${nAk * 2}`, `a) ${fmtNum(Math.round(len * 2 * 100) / 100)} nm; b) ${nAk * 2}`);
            const d2 = L(lang, `a) ${fmtNum(len)} nm; b) ${nAk * 2} ta`, `а) ${fmtNum(len)} нм; б) ${nAk * 2}`, `a) ${fmtNum(len)} nm; b) ${nAk * 2}`);
            const d3 = L(lang, `a) ${fmtNum(Math.round((len / 2) * 100) / 100)} nm; b) ${Math.round(nAk / 2)} ta`, `а) ${fmtNum(Math.round((len / 2) * 100) / 100)} нм; б) ${Math.round(nAk / 2)}`, `a) ${fmtNum(Math.round((len / 2) * 100) / 100)} nm; b) ${Math.round(nAk / 2)}`);
            const { options, correctIndex } = buildOptions(correct, [d1, d2, d3], lang);
            return {
              problemText: L(
                lang,
                `DNKning bitta zanjirida ${part} ta pirimidin asosi bo‘lib, bu umumiy nukleotidlarning ${pct}% ini tashkil etadi. DNK uzunligini (a) va sintezlangan oqsildagi aminokislotalar sonini (b) toping.`,
                `В одной цепи ДНК ${part} пиримидиновых оснований, что составляет ${pct}% от всех нуклеотидов. Найдите длину ДНК (а) и число аминокислот в белке (б).`,
                `One DNA strand contains ${part} pyrimidine bases, representing ${pct}% of total nucleotides. Find DNA length (a) and encoded amino acids (b).`
              ),
              options,
              correctIndex,
              hint1: 'N = (Soni / %) · 100;  L = (N / 2) · 0,34;  n_ak = N / 6',
              hint2: L(lang, `N = ${part} / ${pct / 100} = ${N} ta nukleotid.`, `N = ${part} / ${pct / 100} = ${N} нуклеотидов.`, `N = ${part} / ${pct / 100} = ${N} nucleotides.`),
              fullSolution: L(
                lang,
                `N = ${N}; L = (${N}/2)·0,34 = ${fmtNum(len)} nm; n_ak = ${N}/6 = ${nAk} ta.`,
                `N = ${N}; L = (${N}/2)·0,34 = ${fmtNum(len)} нм; n_ак = ${N}/6 = ${nAk}.`,
                `N = ${N}; L = (${N}/2)·0.34 = ${fmtNum(len)} nm; n_aa = ${N}/6 = ${nAk}.`
              )
            };
          }
        },
        // 6.2
        {
          id: '6.2',
          level: 6,
          stage: 2,
          title: {
            uz: '6.2-bosqich. Ikki zanjir o‘rtasidagi nisbatlar sistemasi',
            ru: 'Этап 6.2. Система отношений между двумя цепями ДНК',
            en: 'Stage 6.2. Inter-Strand Ratio System'
          },
          formula: 'G_jami = G₁ + G₂ = C_jami;  T₁ = A₂',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNKning 1-zanjirida G soni shu zanjirdagi A sonidan 1,5 marta, 2-zanjirdagi G sonidan 2 barobar ko‘p. G ko‘p bo‘lgan zanjirdagi A soni G kam bo‘lgan zanjirdagi A sonidan 1,5 marta kam. Qo‘sh zanjirda 360 ta C bo‘lsa, DNKning 1-zanjiridagi T sonini aniqlang.',
                'В 1-й цепи ДНК число G в 1,5 раза больше A этой цепи и в 2 раза больше G 2-й цепи. Число A в цепи с большим G в 1,5 раза меньше A другой цепи. Если в двойной цепи 360 C, найдите T в 1-й цепи.',
                'In DNA strand 1, G is 1.5× A₁ and 2× G₂. A in the G-rich strand is 1.5× less than A in the other strand. If total C = 360, find T₁.'
              ),
              formula: 'G₁ + G₂ = 360;  G₁ = 2G₂;  T₁ = A₂',
              steps: [
                L(lang, '1-qadam: G₁ + G₂ = 360 va G₁ = 2G₂ → G₂ = 120, G₁ = 240.', '1-й шаг: G₁ + G₂ = 360 и G₁ = 2G₂ → G₂ = 120, G₁ = 240.', 'Step 1: G₁ + G₂ = 360 and G₁ = 2G₂ → G₂ = 120, G₁ = 240.'),
                L(lang, '2-qadam: A₁ = 240 / 1,5 = 160; A₂ = 1,5 · 160 = 240 → T₁ = A₂ = 240 ta.', '2-й шаг: A₁ = 240 / 1,5 = 160; A₂ = 1,5 · 160 = 240 → T₁ = A₂ = 240.', 'Step 2: A₁ = 240 / 1.5 = 160; A₂ = 1.5 · 160 = 240 → T₁ = A₂ = 240.')
              ],
              answer: L(lang, '240 ta', '240', '240')
            };
          },
          generate(lang) {
            const g2 = randInt(6, 25) * 15;
            const g1 = 2 * g2;
            const cTotal = g1 + g2;
            const a1 = Math.round(g1 / 1.5);
            const a2 = Math.round(a1 * 1.5);
            const t1 = a2;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${t1}${unit}`,
              [`${a1}${unit}`, `${a1 + a2}${unit}`, `${g2}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNKning 1-zanjirida G soni shu zanjirdagi A dan 1,5 marta, 2-zanjirdagi G dan 2 marta ko‘p. 1-zanjirdagi A soni 2-zanjirdagi A dan 1,5 marta kam. Qo‘sh zanjirda ${cTotal} ta C bo‘lsa, 1-zanjirdagi T sonini toping.`,
                `В 1-й цепи ДНК число G в 1,5 раза больше A этой цепи и в 2 раза больше G 2-й цепи. Число A в 1-й цепи в 1,5 раза меньше A во 2-й цепи. Если в двойной цепи ${cTotal} C, найдите T в 1-й цепи.`,
                `In strand 1, G is 1.5× A₁ and 2× G₂, while A₁ is 1.5× less than A₂. If total C = ${cTotal}, find T₁.`
              ),
              options,
              correctIndex,
              hint1: 'G₁ + G₂ = C_jami;  G₁ = 2·G₂;  T₁ = A₂',
              hint2: L(lang, `G₂ = ${g2}, G₁ = ${g1}, A₁ = ${a1}.`, `G₂ = ${g2}, G₁ = ${g1}, A₁ = ${a1}.`, `G₂ = ${g2}, G₁ = ${g1}, A₁ = ${a1}.`),
              fullSolution: L(
                lang,
                `G₁=${g1}, G₂=${g2}. A₁=${g1}/1,5=${a1}. A₂=1,5·${a1}=${a2} → T₁ = A₂ = ${t1} ta.`,
                `G₁=${g1}, G₂=${g2}. A₁=${g1}/1,5=${a1}. A₂=1,5·${a1}=${a2} → T₁ = A₂ = ${t1}.`,
                `G₁=${g1}, G₂=${g2}. A₁=${g1}/1.5=${a1}. A₂=1.5·${a1}=${a2} → T₁ = A₂ = ${t1}.`
              )
            };
          }
        },
        // 6.3
        {
          id: '6.3',
          level: 6,
          stage: 3,
          title: {
            uz: '6.3-bosqich. Har ikki zanjirdan sintezlangan i-RNKlarni solishtirish',
            ru: 'Этап 6.3. Сравнение и-РНК, синтезированных с обеих цепей ДНК',
            en: 'Stage 6.3. Comparing mRNAs Transcribed from Both DNA Strands'
          },
          formula: 'G_DNK = G_RNK1 + C_RNK1;  A_RNK2 = U_RNK1',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNK fragmentida jami 608 ta G uchrab, uning 1-zanjiridan sintezlangan i-RNKda 268 ta G bor. Shu i-RNKning 48,92% ini pirimidin asoslari tashkil qilib, purin asoslarining 59,88% ini A tashkil qiladi. Shu DNK 2-zanjiridan sintezlangan i-RNK tarkibidagi A sonini aniqlang.',
                'В фрагменте ДНК всего 608 G, а в и-РНК с 1-й цепи — 268 G. Пиримидины этой и-РНК составляют 48,92%, а A составляет 59,88% пуринов. Найдите A в и-РНК, синтезированной со 2-й цепи ДНК.',
                'A DNA fragment has 608 total G, with 268 G in mRNA₁. Pyrimidines make up 48.92% of mRNA₁, and A is 59.88% of its purines. Find A in mRNA₂.'
              ),
              formula: 'C_RNK1 = G_DNK − G_RNK1;  A_RNK2 = U_RNK1',
              steps: [
                L(lang, '1-qadam: C_RNK1 = 608 − 268 = 340 ta. A_RNK1 = 268 · (59,88 / 40,12) = 400 ta.', '1-й шаг: C_РНК1 = 608 − 268 = 340. A_РНК1 = 268 · (59,88 / 40,12) = 400.', 'Step 1: C_mRNA1 = 608 − 268 = 340. A_mRNA1 = 268 · (59.88 / 40.12) = 400.'),
                L(lang, '2-qadam: Pirimidinlar = 668 · (48,92 / 51,08) = 640 → U_RNK1 = 640 − 340 = 300 = A_RNK2.', '2-й шаг: Пиримидины = 668 · (48,92 / 51,08) = 640 → U_РНК1 = 640 − 340 = 300 = A_РНК2.', 'Step 2: Pyrimidines = 668 · (48.92 / 51.08) = 640 → U_mRNA1 = 640 − 340 = 300 = A_mRNA2.')
              ],
              answer: L(lang, '300 ta', '300', '300')
            };
          },
          generate(lang) {
            const m = randInt(1, 3);
            const gTotal = 608 * m;
            const g1 = 268 * m;
            const c1 = 340 * m;
            const a1 = 400 * m;
            const u1 = 300 * m;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${u1}${unit}`,
              [`${a1}${unit}`, `${c1}${unit}`, `${g1}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNK fragmentida jami ${gTotal} ta G bo‘lib, uning 1-zanjiridan sintezlangan i-RNKda ${g1} ta G bor. Shu i-RNKning 48,92% ini pirimidinlar, purinlarning esa 59,88% ini A tashkil etadi. DNKning 2-zanjiridan sintezlangan i-RNKdagi A sonini toping.`,
                `В фрагменте ДНК всего ${gTotal} G, а в и-РНК с 1-й цепи — ${g1} G. Пиримидины этой и-РНК составляют 48,92%, а A составляет 59,88% от пуринов. Найдите число A в и-РНК со 2-й цепи.`,
                `A DNA fragment has ${gTotal} total G, and mRNA₁ has ${g1} G. Pyrimidines are 48.92% of mRNA₁, while A is 59.88% of purines. Find A in mRNA₂.`
              ),
              options,
              correctIndex,
              hint1: 'C_RNK1 = G_DNK − G_RNK1;  A_RNK2 = U_RNK1',
              hint2: L(lang, `C_RNK1 = ${c1}, A_RNK1 = ${a1}, jami pirimidinlar = ${c1 + u1}.`, `C_РНК1 = ${c1}, A_РНК1 = ${a1}, всего пиримидинов = ${c1 + u1}.`, `C_mRNA1 = ${c1}, A_mRNA1 = ${a1}, total pyrimidines = ${c1 + u1}.`),
              fullSolution: L(
                lang,
                `C_RNK1=${c1}, A_RNK1=${a1}, pirimidinlar=${c1 + u1} → U_RNK1 = ${u1} → A_RNK2 = ${u1} ta.`,
                `C_РНК1=${c1}, A_РНК1=${a1}, пиримидины=${c1 + u1} → U_РНК1 = ${u1} → A_РНК2 = ${u1}.`,
                `C_mRNA1=${c1}, A_mRNA1=${a1}, pyrimidines=${c1 + u1} → U_mRNA1 = ${u1} → A_mRNA2 = ${u1}.`
              )
            };
          }
        }
      ]
    },

    // ------------------------------------------------------------------------
    // 7-DARAJA: Intron/Ekzon, Mutatsiyalar va Aminokislota tarkibi (3 bosqich)
    // ------------------------------------------------------------------------
    {
      level: 7,
      title: {
        uz: '7-daraja. Intron/Ekzon, Mutatsiyalar va Aminokislotalar',
        ru: 'Уровень 7. Интроны/Экзоны, Мутации и Аминокислотный состав',
        en: 'Level 7. Introns/Exons, Mutations & Amino Acid Composition'
      },
      summary: {
        uz: 'Ekzon% + Intron% = 100%;  Siklik = 4 xil (Fen, Tir, Gis, Trp), Atsiklik = 16 xil',
        ru: 'Экзон% + Интрон% = 100%;  Циклические = 4 вида, Ациклические = 16 видов',
        en: 'Exon% + Intron% = 100%;  Cyclic = 4 types, Acyclic = 16 types'
      },
      stages: [
        // 7.1
        {
          id: '7.1',
          level: 7,
          stage: 1,
          title: {
            uz: '7.1-bosqich. Intron va ekzon qismlar ishtirokidagi gen uzunligi',
            ru: 'Этап 7.1. Длина гена с учётом интронных и экзонных участков',
            en: 'Stage 7.1. Gene Length with Intron & Exon Regions'
          },
          formula: 'N_ekzon = 6 · n_ak;  N_gen = N_ekzon / (%Ekzon / 100)',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'Ma’lum bir DNKda joylashgan genning 10% i intron (axborotsiz) qism bo‘lib, translyatsiya jarayonida qatnashmaydi. Shu genning translyatsiyada qatnashgan nukleotidlaridan 36 000 Da og‘irlikdagi oqsil sintezlangan (1 ak = 120 Da). Shu DNK uzunligini (nm) aniqlang.',
                '10% гена в ДНК приходится на интроны. С информативной части гена синтезирован белок массой 36 000 Да (1 ак = 120 Да). Определите длину этой ДНК (нм).',
                '10% of a gene consists of introns. The coding exons produce a 36,000 Da protein (1 aa = 120 Da). Find the total DNA length in nm.'
              ),
              formula: 'n_ak = M / 120;  N_ekzon = 6·n_ak;  N_gen = N_ekzon / 0,90',
              steps: [
                L(lang, '1-qadam: n_ak = 36000 / 120 = 300 ta. N_ekzon = 300 · 6 = 1800 ta (90%).', '1-й шаг: n_ак = 36000 / 120 = 300. N_экзон = 300 · 6 = 1800 (90%).', 'Step 1: n_aa = 36000 / 120 = 300. N_exon = 300 · 6 = 1800 (90%).'),
                L(lang, '2-qadam: N_gen = 1800 / 0,90 = 2000 ta → L = 1000 · 0,34 = 340 nm.', '2-й шаг: N_ген = 1800 / 0,90 = 2000 → L = 1000 · 0,34 = 340 нм.', 'Step 2: N_gene = 1800 / 0.90 = 2000 → L = 1000 · 0.34 = 340 nm.')
              ],
              answer: '340 nm'
            };
          },
          generate(lang) {
            const intronPct = pick([10, 20, 25]);
            const exonPct = 100 - intronPct;
            const nGen = randInt(10, 30) * 200;
            const nExon = Math.round(nGen * exonPct / 100);
            const nAk = nExon / 6;
            const mass = nAk * 120;
            const len = Math.round((nGen / 2) * 0.34 * 100) / 100;
            const { options, correctIndex } = buildOptions(
              `${fmtNum(len)} nm`,
              [`${fmtNum(Math.round((nExon / 2) * 0.34 * 100) / 100)} nm`, `${fmtNum(Math.round(len * 2 * 100) / 100)} nm`, `${fmtNum(Math.round((nExon * (1 + intronPct / 100) / 2) * 0.34 * 100) / 100)} nm`],
              lang
            );
            return {
              problemText: L(
                lang,
                `Genning ${intronPct}% i intron (axborotsiz) qismdan iborat. Ekzon qismidan ${mass} Da massali oqsil sintezlangan (1 ak = 120 Da). Gen joylashgan DNK uzunligini (nm) toping.`,
                `${intronPct}% гена составляют интроны. С экзонной части синтезирован белок массой ${mass} Да (1 ак = 120 Да). Найдите длину ДНК гена (нм).`,
                `Introns make up ${intronPct}% of a gene. Its exons encode a ${mass} Da protein (1 aa = 120 Da). Find the total gene DNA length in nm.`
              ),
              options,
              correctIndex,
              hint1: 'N_ekzon = 6 · (M / 120);  N_gen = N_ekzon / (%Ekzon / 100)',
              hint2: L(lang, `n_ak = ${nAk}, N_ekzon = ${nExon} ta (genning ${exonPct}% qismi).`, `n_ак = ${nAk}, N_экзон = ${nExon} (${exonPct}% гена).`, `n_aa = ${nAk}, N_exon = ${nExon} (${exonPct}% of gene).`),
              fullSolution: L(
                lang,
                `n_ak=${nAk}, N_ekzon=${nExon}, N_gen=${nExon}/${exonPct / 100}=${nGen} ta. L = (${nGen}/2)·0,34 = ${fmtNum(len)} nm.`,
                `n_ак=${nAk}, N_экзон=${nExon}, N_ген=${nExon}/${exonPct / 100}=${nGen}. L = (${nGen}/2)·0,34 = ${fmtNum(len)} нм.`,
                `n_aa=${nAk}, N_exon=${nExon}, N_gene=${nExon}/${exonPct / 100}=${nGen}. L = (${nGen}/2)·0.34 = ${fmtNum(len)} nm.`
              )
            };
          }
        },
        // 7.2
        {
          id: '7.2',
          level: 7,
          stage: 2,
          title: {
            uz: '7.2-bosqich. Deletsiya mutatsiyasi ta’sirida DNK va oqsil',
            ru: 'Этап 7.2. Влияние делеции на ДНК и синтезируемый белок',
            en: 'Stage 7.2. Effect of Deletion Mutation on DNA & Protein'
          },
          formula: 'N₁ = N₀ · (1 − %yo‘qolgan/100);  n_ak = N₁ / 6',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNK tarkibida 2700 ta vodorod bog‘i bo‘lib, adenin va timin orasidagi vodorod bog‘lari soni guanin va sitozin orasidagi vodorod bog‘lar sonidan 1,5 marta ko‘p. Mutatsiya natijasida nukleotidlarning 20 foizi yo‘qolgan bo‘lsa, mutatsiyaga uchragan DNKdan sintezlangan oqsil tarkibidagi aminokislotalar sonini toping.',
                'В ДНК 2700 водородных связей, причём связей между A и T в 1,5 раза больше, чем между G и C. В результате мутации потеряно 20% нуклеотидов. Сколько аминокислот будет в синтезированном белке?',
                'DNA has 2,700 hydrogen bonds, with A–T bonds 1.5× G–C bonds. A mutation deletes 20% of nucleotides. How many amino acids will the encoded protein have?'
              ),
              formula: 'H_AT = 1,5·H_GC;  N₀ = 2(A+G);  N₁ = 0,8·N₀;  n_ak = N₁ / 6',
              steps: [
                L(lang, '1-qadam: 2,5·H_GC = 2700 → H_GC = 1080 (G=360), H_AT = 1620 (A=810). N₀ = 2(810+360) = 2340.', '1-й шаг: 2,5·H_GC = 2700 → H_GC = 1080 (G=360), H_AT = 1620 (A=810). N₀ = 2(810+360) = 2340.', 'Step 1: 2.5·H_GC = 2700 → H_GC = 1080 (G=360), H_AT = 1620 (A=810). N₀ = 2(810+360) = 2340.'),
                L(lang, '2-qadam: N₁ = 2340 · 0,80 = 1872 ta → n_ak = 1872 / 6 = 312 ta.', '2-й шаг: N₁ = 2340 · 0,80 = 1872 → n_ак = 1872 / 6 = 312.', 'Step 2: N₁ = 2340 · 0.80 = 1872 → n_aa = 1872 / 6 = 312.')
              ],
              answer: L(lang, '312 ta', '312', '312')
            };
          },
          generate(lang) {
            const m = randInt(1, 4);
            const H = 2700 * m;
            const n0 = 2340 * m;
            const n1 = 1872 * m;
            const nAk = 312 * m;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${nAk}${unit}`,
              [`${390 * m}${unit}`, `${nAk * 2}${unit}`, `${78 * m}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNKda ${H} ta vodorod bog‘i bo‘lib, A–T bog‘lari G–C bog‘laridan 1,5 marta ko‘p. Mutatsiya natijasida nukleotidlarning 20% i yo‘qolgan bo‘lsa, hosil bo‘lgan oqsildagi aminokislotalar sonini toping.`,
                `В ДНК ${H} водородных связей, причём связей A–T в 1,5 раза больше, чем G–C. В результате мутации утрачено 20% нуклеотидов. Найдите число аминокислот в белке.`,
                `DNA has ${H} hydrogen bonds, with A–T bonds 1.5× G–C bonds. If 20% of nucleotides are deleted, find the amino acid count in the resulting protein.`
              ),
              options,
              correctIndex,
              hint1: '2,5 · H_GC = H;  N₀ = 2(A + G);  N₁ = 0,8 · N₀',
              hint2: L(lang, `Dastlabki N₀ = ${n0} ta, mutatsiyadan keyin N₁ = ${n1} ta.`, `Исходное N₀ = ${n0}, после мутации N₁ = ${n1}.`, `Initial N₀ = ${n0}, after mutation N₁ = ${n1}.`),
              fullSolution: L(
                lang,
                `H_GC=${1080 * m} (G=${360 * m}), H_AT=${1620 * m} (A=${810 * m}), N₀=${n0}. N₁=${n0}·0,8=${n1}. n_ak = ${n1}/6 = ${nAk} ta.`,
                `H_GC=${1080 * m} (G=${360 * m}), H_AT=${1620 * m} (A=${810 * m}), N₀=${n0}. N₁=${n0}·0,8=${n1}. n_ак = ${n1}/6 = ${nAk}.`,
                `H_GC=${1080 * m} (G=${360 * m}), H_AT=${1620 * m} (A=${810 * m}), N₀=${n0}. N₁=${n0}·0.8=${n1}. n_aa = ${n1}/6 = ${nAk}.`
              )
            };
          }
        },
        // 7.3
        {
          id: '7.3',
          level: 7,
          stage: 3,
          title: {
            uz: '7.3-bosqich. Siklik (halqali) va atsiklik aminokislotalar',
            ru: 'Этап 7.3. Циклические и ациклические аминокислоты в белке',
            en: 'Stage 7.3. Cyclic & Acyclic Amino Acids in Proteins'
          },
          formula: 'Siklik = 4 xil (Fen, Tir, Gis, Trp);  Atsiklik = 16 xil',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'Ma’lum bir oqsil tarkibidagi aminokislotalar sonining 50% ini atsiklik aminokislotalar tashkil etadi. Bu oqsil tarkibida barcha halqali aminokislotalar uchrab, ular 2 martadan, atsiklik aminokislotalar 1 martadan takrorlansa, oqsilda nechta aminokislota bor?',
                '50% аминокислот белка составляют ациклические аминокислоты. В белке встречаются все циклические аминокислоты по 2 раза, а ациклические — по 1 разу. Сколько всего аминокислот в белке?',
                'Acyclic amino acids make up 50% of a protein. All cyclic amino acids occur twice each, while acyclic ones occur once each. How many total amino acids are in the protein?'
              ),
              formula: 'n_siklik = 4 · k;  n_jami = n_siklik / (%Siklik / 100)',
              steps: [
                L(lang, '1-qadam: Tabiatda 4 xil siklik aminokislota bor (Fen, Tir, Gis, Trp): 4 · 2 = 8 ta.', '1-й шаг: В природе 4 циклические аминокислоты (Фен, Тир, Гис, Три): 4 · 2 = 8.', 'Step 1: There are 4 cyclic amino acids (Phe, Tyr, His, Trp): 4 · 2 = 8.'),
                L(lang, '2-qadam: Ular 50% bo‘lsa, jami aminokislotalar: 8 + 8 = 16 ta.', '2-й шаг: Так как они составляют 50%, всего аминокислот: 8 + 8 = 16.', 'Step 2: Since they are 50%, total amino acids = 8 + 8 = 16.')
              ],
              answer: L(lang, '16 ta', '16', '16')
            };
          },
          generate(lang) {
            const rep = pick([2, 3, 4]);
            const cyclicCount = 4 * rep;
            const total = cyclicCount * 2;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${total}${unit}`,
              [`${cyclicCount + 16}${unit}`, `${5 * rep * 2}${unit}`, `${cyclicCount}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `Oqsil tarkibidagi aminokislotalarning 50% ini atsiklik aminokislotalar tashkil etadi. Oqsilda barcha 4 xil halqali (siklik) aminokislotalar ${rep} martadan takrorlansa, oqsildagi jami aminokislotalar sonini toping.`,
                `50% аминокислот белка составляют ациклические. Все 4 вида циклических аминокислот повторяются по ${rep} раза. Найдите общее число аминокислот в белке.`,
                `Acyclic amino acids are 50% of a protein. If all 4 cyclic amino acids appear ${rep} times each, find the total number of amino acids.`
              ),
              options,
              correctIndex,
              hint1: 'Siklik (halqali) aminokislotalar = 4 xil (Fen, Tir, Gis, Trp)',
              hint2: L(lang, `Halqali aminokislotalar soni: 4 · ${rep} = ${cyclicCount} ta (50%).`, `Циклических аминокислот: 4 · ${rep} = ${cyclicCount} (50%).`, `Cyclic amino acids: 4 · ${rep} = ${cyclicCount} (50%).`),
              fullSolution: L(
                lang,
                `Siklik = 4 · ${rep} = ${cyclicCount} ta (50%). Jami = ${cyclicCount} · 2 = ${total} ta.`,
                `Циклические = 4 · ${rep} = ${cyclicCount} (50%). Всего = ${cyclicCount} · 2 = ${total}.`,
                `Cyclic = 4 · ${rep} = ${cyclicCount} (50%). Total = ${cyclicCount} · 2 = ${total}.`
              )
            };
          }
        }
      ]
    },

    // ------------------------------------------------------------------------
    // 8-DARAJA: Restriktaza fermentlari (EcoRI, BamHI, HaeIII) (2 bosqich)
    // ------------------------------------------------------------------------
    {
      level: 8,
      title: {
        uz: '8-daraja. Restriktaza fermentlari (EcoRI, BamHI)',
        ru: 'Уровень 8. Ферменты рестриктазы (EcoRI, BamHI)',
        en: 'Level 8. Restriction Enzymes (EcoRI, BamHI)'
      },
      summary: {
        uz: 'k kesish = k+1 bo‘lak; EcoRI (8 H, 2 F), BamHI (10 H, 2 F)',
        ru: 'k разрезов = k+1 фрагмент; EcoRI (8 H, 2 F), BamHI (10 H, 2 F)',
        en: 'k cuts = k+1 fragments; EcoRI (8 H, 2 F), BamHI (10 H, 2 F)'
      },
      stages: [
        // 8.1
        {
          id: '8.1',
          level: 8,
          stage: 1,
          title: {
            uz: '8.1-bosqich. Bitta restriktaza ta’sirida bo‘laklanish',
            ru: 'Этап 8.1. Расщепление ДНК одной рестриктазой',
            en: 'Stage 8.1. DNA Cleavage by a Single Restriction Enzyme'
          },
          formula: 'k = bo‘laklar − 1;  ΔH = k · h₀;  H₀ = ΔH / (%kamayish / 100)',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'Ma’lum sharoitda 81,6 nm uzunlikdagi DNK molekulasi BamHI restriktaza fermenti ta’sirida A, B, C, D bo‘laklarga bo‘lindi. Hosil bo‘lgan barcha DNK molekulalaridagi vodorod bog‘lar soni dastlabki vodorod bog‘lar sonidan 5% ga kam bo‘lsa, dastlabki DNK molekulasidagi A–T orasidagi vodorod bog‘lar sonini toping.',
                'ДНК длиной 81,6 нм расщеплена рестриктазой BamHI на фрагменты A, B, C, D. Число водородных связей уменьшилось на 5%. Найдите число связей A–T в исходной ДНК.',
                'An 81.6 nm DNA molecule is cleaved by BamHI into 4 fragments (A, B, C, D), reducing total hydrogen bonds by 5%. Find the initial A–T hydrogen bonds.'
              ),
              formula: 'k = 4 − 1 = 3;  ΔH = 3·10 = 30;  H₀ = 30 / 0,05 = 600',
              steps: [
                L(lang, '1-qadam: 4 bo‘lak uchun 3 marta kesilgan. BamHI 1 kesishda 10 H bog‘ uzadi: ΔH = 30 = 5% → H₀ = 600 ta.', '1-й шаг: Для 4 фрагментов сделано 3 разреза. BamHI разрывает 10 H-связей: ΔH = 30 = 5% → H₀ = 600.', 'Step 1: 4 fragments require 3 cuts. BamHI breaks 10 H-bonds/cut: ΔH = 30 = 5% → H₀ = 600.'),
                L(lang, '2-qadam: x + y = 81,6 / 0,34 = 240 juft; 2x + 3y = 600 → y = 120, x = 120 → H(A–T) = 240 ta.', '2-й шаг: x + y = 81,6 / 0,34 = 240 пар; 2x + 3y = 600 → y = 120, x = 120 → H(A–T) = 240.', 'Step 2: x + y = 81.6 / 0.34 = 240 pairs; 2x + 3y = 600 → y = 120, x = 120 → H(A–T) = 240.')
              ],
              answer: L(lang, '240 ta', '240', '240')
            };
          },
          generate(lang) {
            const m = randInt(1, 3);
            const len = Math.round(81.6 * m * 100) / 100;
            const frags = 3 * m + 1;
            const cuts = 3 * m;
            const dH = cuts * 10;
            const h0 = 600 * m;
            const hAT = 240 * m;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${hAT}${unit}`,
              [`${360 * m}${unit}`, `${hAT - cuts * 4}${unit}`, `${480 * m}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `${fmtNum(len)} nm uzunlikdagi DNK molekulasi BamHI fermenti ta’sirida ${frags} ta bo‘lakka bo‘lindi. Vodorod bog‘lar soni 5% ga kamaygan bo‘lsa, dastlabki DNKdagi A–T vodorod bog‘lari sonini toping.`,
                `ДНК длиной ${fmtNum(len)} нм расщеплена ферментом BamHI на ${frags} фрагментов. Число водородных связей снизилось на 5%. Найдите исходное число связей A–T.`,
                `A ${fmtNum(len)} nm DNA molecule is cut by BamHI into ${frags} fragments, reducing H-bonds by 5%. Find initial A–T hydrogen bonds.`
              ),
              options,
              correctIndex,
              hint1: 'Kesishlar k = bo‘laklar − 1;  BamHI: 1 kesish = 10 H bog‘',
              hint2: L(lang, `k = ${cuts} kesish → ΔH = ${dH} (5%) → H₀ = ${h0}.`, `k = ${cuts} разрезов → ΔH = ${dH} (5%) → H₀ = ${h0}.`, `k = ${cuts} cuts → ΔH = ${dH} (5%) → H₀ = ${h0}.`),
              fullSolution: L(
                lang,
                `k=${cuts}, ΔH=${dH} (5%) → H₀=${h0}. Juftliklar=${240 * m}, x=y=${120 * m} → H(A–T) = ${hAT} ta.`,
                `k=${cuts}, ΔH=${dH} (5%) → H₀=${h0}. Пар=${240 * m}, x=y=${120 * m} → H(A–T) = ${hAT}.`,
                `k=${cuts}, ΔH=${dH} (5%) → H₀=${h0}. Pairs=${240 * m}, x=y=${120 * m} → H(A–T) = ${hAT}.`
              )
            };
          }
        },
        // 8.2
        {
          id: '8.2',
          level: 8,
          stage: 2,
          title: {
            uz: '8.2-bosqich. EcoRI va BamHI birgalikda ta’sir etganda bog‘lar balansi',
            ru: 'Этап 8.2. Баланс связей при совместном действии EcoRI и BamHI',
            en: 'Stage 8.2. Bond Balance with Combined EcoRI & BamHI Cleavage'
          },
          formula: '(x + 1) + (y + 1) = M ⇒ x + y = M − 2;  8x + 10y = ΔH',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                '2 ta DNKning 1-bo‘lagi EcoRI, 2-bo‘lagi BamHI restriktazalari yordamida jami 15 ta bo‘lakka bo‘lindi. Dastlabki va bo‘laklarga bo‘lingan DNKdagi vodorod bog‘lar farqi 116 ta bo‘lsa, nechta A–T o‘rtasidagi vodorod bog‘i kesilgan?',
                '2 фрагмента ДНК расщеплены рестриктазами EcoRI и BamHI в сумме на 15 фрагментов. Разность водородных связей составила 116. Сколько связей A–T было разорвано?',
                '2 DNA pieces are cleaved by EcoRI and BamHI into 15 total fragments, losing 116 hydrogen bonds. How many A–T hydrogen bonds were broken?'
              ),
              formula: 'x + y = 15 − 2 = 13;  8x + 10y = 116;  H_AT = 8x + 4y',
              steps: [
                L(lang, '1-qadam: x + y = 13 va 8x + 10y = 116 → y = 6 (BamHI), x = 7 (EcoRI).', '1-й шаг: x + y = 13 и 8x + 10y = 116 → y = 6 (BamHI), x = 7 (EcoRI).', 'Step 1: x + y = 13 and 8x + 10y = 116 → y = 6 (BamHI), x = 7 (EcoRI).'),
                L(lang, '2-qadam: EcoRI 8 ta A–T, BamHI 4 ta A–T bog‘ uzadi: 7·8 + 6·4 = 56 + 24 = 80 ta.', '2-й шаг: EcoRI разрывает 8 связей A–T, BamHI — 4: 7·8 + 6·4 = 56 + 24 = 80.', 'Step 2: EcoRI breaks 8 A–T bonds, BamHI breaks 4: 7·8 + 6·4 = 56 + 24 = 80.')
              ],
              answer: L(lang, '80 ta', '80', '80')
            };
          },
          generate(lang) {
            const x = randInt(3, 10);
            const y = randInt(3, 10);
            const totalFrags = (x + 1) + (y + 1);
            const dH = 8 * x + 10 * y;
            const atBroken = 8 * x + 4 * y;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${atBroken}${unit}`,
              [`${6 * y}${unit}`, `${8 * y + 4 * x}${unit}`, `${dH - atBroken}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `2 ta DNK bo‘lagidan biri EcoRI, ikkinchisi BamHI fermenti bilan kesilib, jami ${totalFrags} ta bo‘lak hosil bo‘ldi. Jami ${dH} ta vodorod bog‘i uzilgan bo‘lsa, nechta A–T o‘rtasidagi vodorod bog‘i kesilgan?`,
                `2 фрагмента ДНК обработаны рестриктазами EcoRI и BamHI с образованием ${totalFrags} фрагментов и разрывом ${dH} водородных связей. Сколько связей A–T разорвано?`,
                `2 DNA molecules are cut by EcoRI and BamHI into ${totalFrags} fragments, breaking ${dH} H-bonds. How many A–T hydrogen bonds were broken?`
              ),
              options,
              correctIndex,
              hint1: 'x + y = M − 2;  8x + 10y = ΔH;  Uzilgan A–T = 8x + 4y',
              hint2: L(lang, `Kesishlar yig‘indisi: x + y = ${x + y}.`, `Сумма разрезов: x + y = ${x + y}.`, `Total cuts: x + y = ${x + y}.`),
              fullSolution: L(
                lang,
                `x + y = ${x + y} va 8x + 10y = ${dH} → x = ${x} (EcoRI), y = ${y} (BamHI). A–T = 8·${x} + 4·${y} = ${atBroken} ta.`,
                `x + y = ${x + y} и 8x + 10y = ${dH} → x = ${x} (EcoRI), y = ${y} (BamHI). A–T = 8·${x} + 4·${y} = ${atBroken}.`,
                `x + y = ${x + y} and 8x + 10y = ${dH} → x = ${x} (EcoRI), y = ${y} (BamHI). A–T = 8·${x} + 4·${y} = ${atBroken}.`
              )
            };
          }
        }
      ]
    },

    // ------------------------------------------------------------------------
    // 9-DARAJA: Ko'p molekulali sistemalar va plazmid rekombinatsiyasi (4 bosqich)
    // ------------------------------------------------------------------------
    {
      level: 9,
      title: {
        uz: '9-daraja. Ko‘p molekulali DNK va Plazmid rekombinatsiyasi',
        ru: 'Уровень 9. Многомолекулярные системы и рекомбинация плазмид',
        en: 'Level 9. Multi-Molecule DNA Systems & Plasmid Recombination'
      },
      summary: {
        uz: '2–4 ta DNK sistemasi; Plazmid + Transpozon; RNK-polimeraza dinamikasi',
        ru: 'Системы 2–4 ДНК; Плазмида + Транспозон; Динамика РНК-полимеразы',
        en: '2–4 DNA systems; Plasmid + Transposon; RNA Polymerase Dynamics'
      },
      stages: [
        // 9.1
        {
          id: '9.1',
          level: 9,
          stage: 1,
          title: {
            uz: '9.1-bosqich. Ikki DNK molekulasi o‘rtasidagi sistemalar',
            ru: 'Этап 9.1. Системы уравнений для двух молекул ДНК',
            en: 'Stage 9.1. Systems for Two DNA Molecules'
          },
          formula: 'N₁ + N₂ = N_jami;  (%T₁)·N₁ + (%T₂)·N₂ = T_jami',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                '2 ta DNKda 1000 ta nukleotid bor, T yig‘indisi 270 ta. 1-chi DNKda 25% T, 2-chisida 20% G bor bo‘lsa, 1-chi DNK (a) va 2-chi DNK (b) uzunligini (nm) hisoblang.',
                'В 2 молекулах ДНК 1000 нуклеотидов, сумма T равна 270. В 1-й ДНК 25% T, во 2-й — 20% G. Вычислите длину 1-й (а) и 2-й (б) ДНК (нм).',
                'Two DNA molecules contain 1,000 nucleotides total and 270 T bases. DNA 1 has 25% T and DNA 2 has 20% G. Find lengths of DNA 1 (a) and DNA 2 (b) in nm.'
              ),
              formula: 'x + y = 1000;  0,25x + 0,30y = 270',
              steps: [
                L(lang, '1-qadam: 2-DNKda T = 50% − 20% = 30%. 0,25x + 0,30(1000 − x) = 270 → x = 600, y = 400.', '1-й шаг: Во 2-й ДНК T = 50% − 20% = 30%. 0,25x + 0,30(1000 − x) = 270 → x = 600, y = 400.', 'Step 1: In DNA 2, T = 50% − 20% = 30%. 0.25x + 0.30(1000 − x) = 270 → x = 600, y = 400.'),
                L(lang, '2-qadam: a) L₁ = 300 · 0,34 = 102 nm; b) L₂ = 200 · 0,34 = 68 nm.', '2-й шаг: а) L₁ = 300 · 0,34 = 102 нм; б) L₂ = 200 · 0,34 = 68 нм.', 'Step 2: a) L₁ = 300 · 0.34 = 102 nm; b) L₂ = 200 · 0.34 = 68 nm.')
              ],
              answer: L(lang, 'a) 102 nm; b) 68 nm', 'а) 102 нм; б) 68 нм', 'a) 102 nm; b) 68 nm')
            };
          },
          generate(lang) {
            const m = randInt(1, 4);
            const nTotal = 1000 * m;
            const tTotal = 270 * m;
            const l1 = Math.round(300 * m * 0.34 * 100) / 100;
            const l2 = Math.round(200 * m * 0.34 * 100) / 100;
            const correct = L(lang, `a) ${fmtNum(l1)} nm; b) ${fmtNum(l2)} nm`, `а) ${fmtNum(l1)} нм; б) ${fmtNum(l2)} нм`, `a) ${fmtNum(l1)} nm; b) ${fmtNum(l2)} nm`);
            const d1 = L(lang, `a) ${fmtNum(l2)} nm; b) ${fmtNum(l1)} nm`, `а) ${fmtNum(l2)} нм; б) ${fmtNum(l1)} нм`, `a) ${fmtNum(l2)} nm; b) ${fmtNum(l1)} nm`);
            const d2 = L(lang, `a) ${fmtNum(Math.round(l1 * 2 * 100) / 100)} nm; b) ${fmtNum(Math.round(l2 * 2 * 100) / 100)} nm`, `а) ${fmtNum(Math.round(l1 * 2 * 100) / 100)} нм; б) ${fmtNum(Math.round(l2 * 2 * 100) / 100)} нм`, `a) ${fmtNum(Math.round(l1 * 2 * 100) / 100)} nm; b) ${fmtNum(Math.round(l2 * 2 * 100) / 100)} nm`);
            const d3 = L(lang, `a) ${fmtNum(Math.round(200 * m * 0.34 * 100) / 100)} nm; b) ${fmtNum(Math.round(300 * m * 0.34 * 100) / 100)} nm`, `а) ${fmtNum(Math.round(200 * m * 0.34 * 100) / 100)} нм; б) ${fmtNum(Math.round(300 * m * 0.34 * 100) / 100)} нм`, `a) ${fmtNum(Math.round(200 * m * 0.34 * 100) / 100)} nm; b) ${fmtNum(Math.round(300 * m * 0.34 * 100) / 100)} nm`);
            const { options, correctIndex } = buildOptions(correct, [d1, d2, d3], lang);
            return {
              problemText: L(
                lang,
                `2 ta DNKda jami ${nTotal} ta nukleotid bor, T yig‘indisi ${tTotal} ta. 1-DNKda 25% T, 2-DNKda 20% G bo‘lsa, 1-DNK (a) va 2-DNK (b) uzunligini (nm) toping.`,
                `В 2 молекулах ДНК всего ${nTotal} нуклеотидов, сумма T равна ${tTotal}. В 1-й ДНК 25% T, во 2-й — 20% G. Найдите длину 1-й (а) и 2-й (б) ДНК (нм).`,
                `Two DNA molecules have ${nTotal} total nucleotides and ${tTotal} T bases. DNA 1 has 25% T and DNA 2 has 20% G. Find lengths of DNA 1 (a) and DNA 2 (b) in nm.`
              ),
              options,
              correctIndex,
              hint1: 'x + y = N_jami;  2-DNKda %T = 50% − %G = 30%',
              hint2: L(lang, `0,25x + 0,30y = ${tTotal} → x = ${600 * m}, y = ${400 * m}.`, `0,25x + 0,30y = ${tTotal} → x = ${600 * m}, y = ${400 * m}.`, `0.25x + 0.30y = ${tTotal} → x = ${600 * m}, y = ${400 * m}.`),
              fullSolution: L(
                lang,
                `N₁=${600 * m} → L₁=${fmtNum(l1)} nm; N₂=${400 * m} → L₂=${fmtNum(l2)} nm.`,
                `N₁=${600 * m} → L₁=${fmtNum(l1)} нм; N₂=${400 * m} → L₂=${fmtNum(l2)} нм.`,
                `N₁=${600 * m} → L₁=${fmtNum(l1)} nm; N₂=${400 * m} → L₂=${fmtNum(l2)} nm.`
              )
            };
          }
        },
        // 9.2
        {
          id: '9.2',
          level: 9,
          stage: 2,
          title: {
            uz: '9.2-bosqich. Plazmid va transpozon rekombinatsiyasi',
            ru: 'Этап 9.2. Рекомбинация плазмиды и транспозона',
            en: 'Stage 9.2. Plasmid & Transposon Recombination'
          },
          formula: 'ΔN = N_yangi − N₀;  ΔH = H_yangi − H₀;  G_tr = ΔH − ΔN',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'DNKdagi purinlar soni vodorod bog‘larga nisbatan 1700 taga kam bo‘lib, shu DNKga transpozon kelib qo‘shilgandan keyin vodorod bog‘lar soni 3360 tani tashkil qildi (ya’ni 20% ga ortdi), nukleotidlar esa 20,91% ga ortdi. Transpozon tarkibidagi A sonini aniqlang.',
                'Число пуринов в ДНК на 1700 меньше числа водородных связей. После встраивания транспозона число водородных связей достигло 3360 (увеличилось на 20%), а нуклеотидов — на 20,91%. Найдите число A в транспозоне.',
                'Purines in DNA are 1,700 fewer than H-bonds. After transposon insertion, H-bonds reach 3,360 (+20%) and nucleotides increase by 20.91%. Find A in the transposon.'
              ),
              formula: 'H₀ = 3360 / 1,20 = 2800;  N₀ = 2·(2800 − 1700) = 2200',
              steps: [
                L(lang, '1-qadam: H₀ = 2800, N₀ = 2200. N_yangi = 2200 · 1,2091 = 2660 → ΔN = 460, ΔH = 560.', '1-й шаг: H₀ = 2800, N₀ = 2200. N_нов = 2200 · 1,2091 = 2660 → ΔN = 460, ΔH = 560.', 'Step 1: H₀ = 2800, N₀ = 2200. N_new = 2200 · 1.2091 = 2660 → ΔN = 460, ΔH = 560.'),
                L(lang, '2-qadam: Transpozonda G = 560 − 460 = 100 ta; A = (460 − 200)/2 = 130 ta.', '2-й шаг: В транспозоне G = 560 − 460 = 100; A = (460 − 200)/2 = 130.', 'Step 2: In transposon, G = 560 − 460 = 100; A = (460 − 200)/2 = 130.')
              ],
              answer: L(lang, '130 ta', '130', '130')
            };
          },
          generate(lang) {
            const m = randInt(1, 3);
            const hNew = 3360 * m;
            const purDiff = 1700 * m;
            const aTr = 130 * m;
            const gTr = 100 * m;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${aTr}${unit}`,
              [`${gTr}${unit}`, `${aTr * 2}${unit}`, `${2688 * m}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `DNKdagi purinlar soni vodorod bog‘larga nisbatan ${purDiff} taga kam. Transpozon qo‘shilgandan so‘ng vodorod bog‘lar ${hNew} taga yetdi (20% ga ortdi), nukleotidlar esa 20,91% ga ortdi. Transpozondagi A sonini aniqlang.`,
                `Число пуринов в ДНК на ${purDiff} меньше водородных связей. После вставки транспозона водородные связи достигли ${hNew} (+20%), а нуклеотиды выросли на 20,91%. Найдите A в транспозоне.`,
                `Purines in DNA are ${purDiff} less than H-bonds. After transposon insertion, H-bonds reach ${hNew} (+20%) and nucleotides rise by 20.91%. Find A in the transposon.`
              ),
              options,
              correctIndex,
              hint1: 'H₀ = H_yangi / 1,20;  N₀ = 2 · (H₀ − farq)',
              hint2: L(lang, `ΔN = ${460 * m}, ΔH = ${560 * m}.`, `ΔN = ${460 * m}, ΔH = ${560 * m}.`, `ΔN = ${460 * m}, ΔH = ${560 * m}.`),
              fullSolution: L(
                lang,
                `H₀=${2800 * m}, N₀=${2200 * m}; ΔN=${460 * m}, ΔH=${560 * m} → G_tr=${gTr}, A_tr=${aTr} ta.`,
                `H₀=${2800 * m}, N₀=${2200 * m}; ΔN=${460 * m}, ΔH=${560 * m} → G_tr=${gTr}, A_tr=${aTr}.`,
                `H₀=${2800 * m}, N₀=${2200 * m}; ΔN=${460 * m}, ΔH=${560 * m} → G_tr=${gTr}, A_tr=${aTr}.`
              )
            };
          }
        },
        // 9.3
        {
          id: '9.3',
          level: 9,
          stage: 3,
          title: {
            uz: '9.3-bosqich. Transkripsiya dinamikasi va RNK-polimeraza',
            ru: 'Этап 9.3. Динамика транскрипции и РНК-полимераза',
            en: 'Stage 9.3. Transcription Dynamics & RNA Polymerase'
          },
          formula: 'H_AT(jami) = H_AT(uzilgan) / (%uzilgan/100);  Qolgan H_GC = H_GC(jami) − H_GC(uzilgan)',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                '600 ta aminokislotadan iborat polipeptid zanjiriga javobgar gen transkripsiyasida RNK-polimeraza fermenti umumiy genning 66% ini sintezlagan vaqtda A–T o‘rtasidagi jami H bog‘larning 460 tasi (41,88%) uzilgan. Shu vaqtda zanjirdagi G–C o‘rtasidagi qolgan H bog‘lar sonini toping.',
                'При транскрипции гена полипептида из 600 аминокислот РНК-полимераза синтезировала 66% гена, разорвав 460 (41,88%) связей A–T. Найдите оставшиеся связи G–C.',
                'During transcription of a 600-aa polypeptide gene, RNA polymerase synthesizes 66% of the gene and breaks 460 (41.88%) A–T H-bonds. Find the remaining intact G–C H-bonds.'
              ),
              formula: 'N_DNK = 6·600 = 3600 (1800 juft);  Ochilgan juft = 1800 · 0,66 = 1188',
              steps: [
                L(lang, '1-qadam: H_AT(jami) = 460/0,4188 ≈ 1098 (549 juft) → G–C = 1800 − 549 = 1251 juft (H_GC = 3753).', '1-й шаг: H_AT(общ) = 460/0,4188 ≈ 1098 (549 пар) → G–C = 1800 − 549 = 1251 пара (H_GC = 3753).', 'Step 1: H_AT(total) = 460/0.4188 ≈ 1098 (549 pairs) → G–C = 1800 − 549 = 1251 pairs (H_GC = 3753).'),
                L(lang, '2-qadam: Ochilgan G–C = 1188 − 230 = 958 juft (2874 H) → Qolgan H_GC = 3753 − 2874 = 879 ta.', '2-й шаг: Открытые G–C = 1188 − 230 = 958 пар (2874 H) → Осталось H_GC = 3753 − 2874 = 879.', 'Step 2: Opened G–C = 1188 − 230 = 958 pairs (2874 H) → Intact H_GC = 3753 − 2874 = 879.')
              ],
              answer: L(lang, '879 ta', '879', '879')
            };
          },
          generate(lang) {
            const m = randInt(1, 2);
            const nAk = 600 * m;
            const atBroken = 460 * m;
            const gcLeft = 879 * m;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${gcLeft}${unit}`,
              [`${2874 * m}${unit}`, `${3753 * m}${unit}`, `${1276 * m}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `${nAk} ta aminokislotali polipeptid genining transkripsiyasida RNK-polimeraza genning 66% ini o‘qigan vaqtda A–T bog‘larining ${atBroken} tasi (41,88%) uzilgan. G–C o‘rtasidagi uzilmay qolgan H bog‘lar sonini toping.`,
                `При транскрипции гена белка из ${nAk} аминокислот РНК-полимераза прошла 66% гена, разорвав ${atBroken} (41,88%) связей A–T. Найдите число оставшихся связей G–C.`,
                `When RNA polymerase transcribes 66% of a ${nAk}-aa polypeptide gene, ${atBroken} (41.88%) A–T bonds are broken. Find the remaining intact G–C H-bonds.`
              ),
              options,
              correctIndex,
              hint1: 'Jami juftliklar = 3 · n_ak;  Ochilgan juftliklar = 0,66 · (3 · n_ak)',
              hint2: L(lang, `Ochilgan A–T juftlari = ${230 * m}, ochilgan G–C juftlari = ${958 * m}.`, `Открытые пары A–T = ${230 * m}, открытые пары G–C = ${958 * m}.`, `Opened A–T pairs = ${230 * m}, opened G–C pairs = ${958 * m}.`),
              fullSolution: L(
                lang,
                `H_GC(jami)=${3753 * m}, uzilgan H_GC=${2874 * m} → qolgan H_GC = ${gcLeft} ta.`,
                `H_GC(общ)=${3753 * m}, разорвано H_GC=${2874 * m} → осталось H_GC = ${gcLeft}.`,
                `H_GC(total)=${3753 * m}, broken H_GC=${2874 * m} → remaining H_GC = ${gcLeft}.`
              )
            };
          }
        },
        // 9.4
        {
          id: '9.4',
          level: 9,
          stage: 4,
          title: {
            uz: '9.4-bosqich. Kombinatsiyalashgan ko‘p bosqichli masalalar',
            ru: 'Этап 9.4. Комбинированные многошаговые задачи (Олимпиада)',
            en: 'Stage 9.4. Combined Multi-Step Olympiad Problems'
          },
          formula: 'N₁ = 6 · n_ak;  ΔN = (ΔL / 0,34) · 2;  N₀ = N₁ − ΔN',
          getSample(lang) {
            return {
              problemText: L(
                lang,
                'Jigar hujayralarida kimyoviy ta’sir natijasida mutatsiyaga uchrab, DNK fragmentiga nukleotidlar qo‘shilib qoldi. Mutatsiyaga uchragan DNK sintez qilgan gen dastlabki genga nisbatan 81,6 nm uzaygan va undan 500 aminokislota qoldig‘i tutgan yangi oqsil sintezlangan. Dastlabki DNK tarkibidagi nukleotidlarning 26,19% ini A tashkil qiladi, ortgan nukleotidlarning 33,335% ini C tashkil etadi. Mutatsiyaga uchragan DNK tarkibidagi A sonini aniqlang.',
                'В результате мутации фрагмент ДНК удлинился на 81,6 нм, и с него синтезирован белок из 500 аминокислот. В исходной ДНК A составляет 26,19%, а в добавленном участке C составляет 33,335%. Найдите число A в мутировавшей ДНК.',
                'A mutation elongates a DNA fragment by 81.6 nm, encoding a 500-aa protein. Initial DNA has 26.19% A, and the inserted segment has 33.335% C. Find total A in the mutated DNA.'
              ),
              formula: 'N₁ = 3000;  ΔN = 480;  N₀ = 2520;  A_jami = A₀ + A_qo‘sh',
              steps: [
                L(lang, '1-qadam: N₁ = 500·6 = 3000; ΔN = (81,6/0,34)·2 = 480 → N₀ = 2520 ta.', '1-й шаг: N₁ = 500·6 = 3000; ΔN = (81,6/0,34)·2 = 480 → N₀ = 2520.', 'Step 1: N₁ = 500·6 = 3000; ΔN = (81.6/0.34)·2 = 480 → N₀ = 2520.'),
                L(lang, '2-qadam: A₀ = 2520·0,2619 = 660; A_qo‘sh = (480 − 2·160)/2 = 80 → A_jami = 740 ta.', '2-й шаг: A₀ = 2520·0,2619 = 660; A_доб = (480 − 2·160)/2 = 80 → A_общ = 740.', 'Step 2: A₀ = 2520·0.2619 = 660; A_ins = (480 − 2·160)/2 = 80 → A_total = 740.')
              ],
              answer: L(lang, '740 ta', '740', '740')
            };
          },
          generate(lang) {
            const m = randInt(1, 2);
            const nAk = 500 * m;
            const dLen = Math.round(81.6 * m * 100) / 100;
            const aTotal = 740 * m;
            const unit = L(lang, ' ta', '', '');
            const { options, correctIndex } = buildOptions(
              `${aTotal}${unit}`,
              [`${660 * m}${unit}`, `${820 * m}${unit}`, `${80 * m}${unit}`],
              lang
            );
            return {
              problemText: L(
                lang,
                `Mutatsiya natijasida DNK fragmenti ${fmtNum(dLen)} nm ga uzaydi va undan ${nAk} aminokislotali yangi oqsil sintezlandi. Dastlabki DNKning 26,19% ini A, qo‘shilgan nukleotidlarning 33,335% ini C tashkil etsa, mutatsiyaga uchragan DNKdagi jami A sonini toping.`,
                `В результате мутации фрагмент ДНК удлинился на ${fmtNum(dLen)} нм, и с него синтезирован белок из ${nAk} аминокислот. В исходной ДНК A составляет 26,19%, а в добавленной части C — 33,335%. Найдите общее число A в мутировавшей ДНК.`,
                `A mutation lengthens DNA by ${fmtNum(dLen)} nm, producing a ${nAk}-aa protein. Initial DNA has 26.19% A and added bases have 33.335% C. Find total A after mutation.`
              ),
              options,
              correctIndex,
              hint1: 'N₁ = 6 · n_ak;  ΔN = (ΔL / 0,34) · 2;  N₀ = N₁ − ΔN',
              hint2: L(lang, `A₀ = ${660 * m}, qo‘shilgan qismda A = ${80 * m}.`, `A₀ = ${660 * m}, в добавленной части A = ${80 * m}.`, `A₀ = ${660 * m}, added A = ${80 * m}.`),
              fullSolution: L(
                lang,
                `N₁=${3000 * m}, ΔN=${480 * m}, N₀=${2520 * m}; A₀=${660 * m}, A_qo‘sh=${80 * m} → A_jami = ${aTotal} ta.`,
                `N₁=${3000 * m}, ΔN=${480 * m}, N₀=${2520 * m}; A₀=${660 * m}, A_доб=${80 * m} → A_общ = ${aTotal}.`,
                `N₁=${3000 * m}, ΔN=${480 * m}, N₀=${2520 * m}; A₀=${660 * m}, A_add=${80 * m} → A_total = ${aTotal}.`
              )
            };
          }
        }
      ]
    }
  ];

  // ==================== 10-DARAJA: YAKUNIY SINOV MATRITSASI (30 TA SAVOL) ====================
  const EXAM_LEVEL10_MATRIX = [
    '1.4', '1.6',
    '2.1', '2.2', '2.4',
    '3.1', '3.3', '3.4',
    '4.1', '4.2', '4.3', '4.4',
    '5.1', '5.2', '5.2', '5.3',
    '6.1', '6.2', '6.2', '6.3',
    '7.1', '7.1', '7.2', '7.3',
    '8.1', '8.1', '8.2',
    '9.1', '9.2', '9.3'
  ];

  function getStageById(stageId) {
    for (const lvl of DNK_LEVELS) {
      for (const st of lvl.stages) {
        if (st.id === stageId) return st;
      }
    }
    return null;
  }

  function generateLevel10Exam(lang) {
    const list = EXAM_LEVEL10_MATRIX.map((sid, idx) => {
      const st = getStageById(sid);
      const q = st.generate(lang);
      return {
        index: idx + 1,
        stageId: sid,
        level: st.level,
        stageTitle: st.title[lang] || st.title.uz,
        ...q
      };
    });
    // Shuffle exam questions while preserving stage metadata
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  window.MASALA_DNK_BANK = {
    levels: DNK_LEVELS,
    examMatrix: EXAM_LEVEL10_MATRIX,
    getStageById,
    generateLevel10Exam
  };
})();
