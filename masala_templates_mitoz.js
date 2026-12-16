// ============================================================================
// BIOHELIX V9.7.0 — "MITOZ VA MEYOZ" MASALA YO'NALISHI
// 3 bob: Hujayra sikli va mitoz / Meyoz va gametogenez / O'simliklar va aralash.
// Soddadan murakkabga. Hujayra formulalari: 2n4c = 2n xromosoma, 4c DNK
// (DNK molekulalari soni = c-koeffitsiyent × n). Javoblar dasturiy hisoblanadi.
// ============================================================================
(function (root) {
  'use strict';
  const K = root.MG_KIT;
  if (!K) return;
  const { R, pick, shuffle, L, Q, TT, M, S, fd, names, withMeta, uniq, nf, LV, CHP, build } = K;

  const ORG = [
    ['odam', 'человек', 'human', 46], ['drozofila pashshasi', 'дрозофила', 'fruit fly', 8], ['no‘xat', 'горох', 'pea', 14],
    ['makkajo‘xori', 'кукуруза', 'maize', 20], ['mushuk', 'кошка', 'cat', 38], ['ot', 'лошадь', 'horse', 64], ['it', 'собака', 'dog', 78],
    ['quyon', 'кролик', 'rabbit', 44], ['sichqon', 'мышь', 'mouse', 40], ['pomidor', 'томат', 'tomato', 24], ['piyoz', 'лук', 'onion', 16],
    ['baqa', 'лягушка', 'frog', 26], ['qoramol', 'корова', 'cattle', 60], ['javdar', 'рожь', 'rye', 14]
  ];
  const PLANTS = [ORG[2], ORG[3], ORG[9], ORG[10], ORG[13]];
  const orgTxt = (o, lang) => names(o, lang) + ' (2n = ' + o[3] + ')';
  const orgS = (o, lang) => L(lang, 'Organizm: ', 'Организм: ', 'Organism: ') + orgTxt(o, lang);

  // faza: [chr, chd, dna] koeffitsiyentlar (n ga ko'paytiriladi), formula
  const PH = {
    g1: { nm: TT('G₁ davri', 'период G₁', 'G₁ phase'), chr: 2, chd: 0, dna: 2, f: '2n2c', cell: 'som' },
    g2: { nm: TT('G₂ davri (S dan keyin)', 'период G₂ (после S)', 'G₂ phase (after S)'), chr: 2, chd: 4, dna: 4, f: '2n4c', cell: 'som' },
    m_pro: { nm: TT('mitoz profazasi', 'профаза митоза', 'mitotic prophase'), chr: 2, chd: 4, dna: 4, f: '2n4c', cell: 'som' },
    m_meta: { nm: TT('mitoz metafazasi', 'метафаза митоза', 'mitotic metaphase'), chr: 2, chd: 4, dna: 4, f: '2n4c', cell: 'som' },
    m_ana: { nm: TT('mitoz anafazasi', 'анафаза митоза', 'mitotic anaphase'), chr: 4, chd: 0, dna: 4, f: '4n4c', cell: 'som' },
    m_telo: { nm: TT('mitoz tugagach (qiz hujayra)', 'конец митоза (дочерняя клетка)', 'end of mitosis (daughter cell)'), chr: 2, chd: 0, dna: 2, f: '2n2c', cell: 'som' },
    a1_pro: { nm: TT('meyoz I profazasi', 'профаза мейоза I', 'meiosis I prophase'), chr: 2, chd: 4, dna: 4, f: '2n4c', cell: 'gen' },
    a1_meta: { nm: TT('meyoz I metafazasi', 'метафаза мейоза I', 'meiosis I metaphase'), chr: 2, chd: 4, dna: 4, f: '2n4c', cell: 'gen' },
    a1_ana: { nm: TT('meyoz I anafazasi', 'анафаза мейоза I', 'meiosis I anaphase'), chr: 2, chd: 4, dna: 4, f: '2n4c', cell: 'gen' },
    a1_telo: { nm: TT('meyoz I tugagach (har bir hujayra)', 'конец мейоза I (каждая клетка)', 'end of meiosis I (each cell)'), chr: 1, chd: 2, dna: 2, f: 'n2c', cell: 'gen' },
    a2_pro: { nm: TT('meyoz II profazasi', 'профаза мейоза II', 'meiosis II prophase'), chr: 1, chd: 2, dna: 2, f: 'n2c', cell: 'gen' },
    a2_meta: { nm: TT('meyoz II metafazasi', 'метафаза мейоза II', 'meiosis II metaphase'), chr: 1, chd: 2, dna: 2, f: 'n2c', cell: 'gen' },
    a2_ana: { nm: TT('meyoz II anafazasi', 'анафаза мейоза II', 'meiosis II anaphase'), chr: 2, chd: 0, dna: 2, f: '2n2c', cell: 'gen' },
    a2_telo: { nm: TT('meyoz II tugagach (gameta)', 'конец мейоза II (гамета)', 'end of meiosis II (gamete)'), chr: 1, chd: 0, dna: 1, f: 'nc', cell: 'gen' }
  };
  const KIND = {
    chr: [TT('xromosomalar soni', 'число хромосом', 'number of chromosomes'), 'chr'],
    chd: [TT('xromatidalar soni', 'число хроматид', 'number of chromatids'), 'chd'],
    dna: [TT('DNK molekulalari soni', 'число молекул ДНК', 'number of DNA molecules'), 'dna']
  };
  const FORMS = ['2n2c', '2n4c', '4n4c', 'n2c', 'nc', '4n2c'];
  const cellTxt = (o, ph, lang) => (PH[ph].cell === 'som'
    ? L(lang, 'Somatik hujayra (' + orgTxt(o, lang) + ')', 'Соматическая клетка (' + orgTxt(o, lang) + ')', 'A somatic cell (' + orgTxt(o, lang) + ')')
    : L(lang, 'Jinsiy hujayra ildizi, meyozga kirgan (' + orgTxt(o, lang) + ')', 'Предшественник гамет, вступивший в мейоз (' + orgTxt(o, lang) + ')', 'A germ-line cell entering meiosis (' + orgTxt(o, lang) + ')'));
  const countDist = (n, ans) => uniq([n, 2 * n, 3 * n, 4 * n, 6 * n, 8 * n, n / 2], ans).filter((x) => +x > 0 && Number.isInteger(+x));

  // ---- umumiy faza savoli: kind (chr|chd|dna), faza ro'yxati ----
  function phaseGen(phases, kinds) {
    return function (lang) {
      const o = pick(ORG), n = o[3] / 2; let ph, kd;
      for (let t = 0; t < 50; t++) { ph = pick(phases); kd = pick(kinds); if (kd !== 'chd' || PH[ph].chd > 0) break; }
      if (kd === 'chd' && PH[ph].chd === 0) kd = 'chr';
      const ans = PH[ph][kd] * n;
      const q = L(lang,
        cellTxt(o, ph, lang) + ' ' + names(PH[ph].nm, lang) + ' bosqichida. ' + names(KIND[kd][0], 'uz').replace(/^./, (c) => c.toUpperCase()) + ' nechta?',
        cellTxt(o, ph, lang) + ' на стадии «' + names(PH[ph].nm, 'ru') + '». Чему равно ' + names(KIND[kd][0], 'ru') + '?',
        cellTxt(o, ph, lang) + ' at the stage «' + names(PH[ph].nm, 'en') + '». What is the ' + names(KIND[kd][0], 'en') + '?');
      return withMeta(Q(q, S(ans), countDist(n, ans), 'n = 2n / 2 = ' + n + '; faza formulasi ' + PH[ph].f,
        'Formula: ' + PH[ph].f + ' → xromosoma = ' + PH[ph].chr + 'n, DNK molekulalari = ' + PH[ph].dna + 'n',
        'n = ' + o[3] + ' / 2 = ' + n + '. ' + names(PH[ph].nm, 'uz') + ': ' + PH[ph].f + ' → ' + names(KIND[kd][0], 'uz') + ' = ' + PH[ph][kd] + ' × ' + n + ' = ' + ans), { type: 'phase', D: o[3], ph, kd, ans: S(ans) });
    };
  }

  // =================== 1-BOB ===================
  const CELLS = [
    ['somatik hujayra', 'соматическая клетка', 'somatic cell', 2], ['spermatozoid', 'сперматозоид', 'sperm', 1], ['tuxum hujayra', 'яйцеклетка', 'egg cell', 1],
    ['zigota', 'зигота', 'zygote', 2], ['qutb tanachasi', 'полярное тельце', 'polar body', 1], ['spermatida', 'сперматида', 'spermatid', 1],
    ['birlamchi spermatotsit', 'сперматоцит I порядка', 'primary spermatocyte', 2], ['birlamchi ootsit', 'ооцит I порядка', 'primary oocyte', 2]
  ];
  function m111(lang) {
    const o = pick(ORG), c = pick(CELLS); const ans = o[3] / 2 * c[3];
    return withMeta(Q(L(lang, orgS(o, lang) + '. Uning ' + names(c, 'uz') + 'sida xromosomalar soni nechta?', 'Организм: ' + orgTxt(o, lang) + '. Сколько хромосом в клетке «' + names(c, 'ru') + '»?', 'Organism: ' + orgTxt(o, lang) + '. How many chromosomes are in its ' + names(c, 'en') + '?'),
      S(ans), countDist(o[3] / 2, ans).concat([o[3] * 2]).filter((x) => +x !== ans), 'Jinsiy hujayralar — n; qolganlari — 2n', 'n = 2n / 2', 'n = ' + o[3] + ' / 2 = ' + o[3] / 2 + '; ' + names(c, 'uz') + ' — ' + (c[3] === 1 ? 'n' : '2n') + ' = ' + ans), { type: 'cell', D: o[3], mult: c[3], ans: S(ans) });
  }
  const POLY = [['bug‘doy', 'пшеница', 'wheat', 6, 7], ['kartoshka', 'картофель', 'potato', 4, 12], ['paxta', 'хлопчатник', 'cotton', 4, 13], ['qulupnay', 'земляника', 'strawberry', 8, 7], ['suli', 'овёс', 'oat', 6, 7]];
  function m112(lang) {
    const p = pick(POLY), x = p[4], k = p[3], tot = x * k; const askG = Math.random() < 0.6;
    const ans = askG ? tot / 2 : x;
    return withMeta(Q(L(lang, names(p, 'uz') + ' — poliploid o‘simlik (' + k + 'x = ' + tot + '; x — xromosomalarning asosiy to‘plami). ' + (askG ? 'Uning gametasida nechta xromosoma bor?' : 'Asosiy xromosoma soni x nechaga teng?'),
      names(p, 'ru') + ' — полиплоид (' + k + 'x = ' + tot + '; x — основное число хромосом). ' + (askG ? 'Сколько хромосом в гамете?' : 'Чему равно основное число x?'),
      names(p, 'en') + ' is a polyploid (' + k + 'x = ' + tot + '; x is the base chromosome number). ' + (askG ? 'How many chromosomes are in its gamete?' : 'What is the base number x?')),
      S(ans), uniq([tot, tot / k, tot / 2 + x, x * 2, tot * 2, tot / 4], S(ans)), askG ? 'Gameta — ploidlikning yarmi' : 'x = jami / ploidlik', askG ? 'tot / 2' : 'tot / k',
      askG ? tot + ' / 2 = ' + ans : tot + ' / ' + k + ' = ' + ans), { type: 'poly', tot, k, askG, ans: S(ans) });
  }
  function m121(lang) {
    const ph = pick(['g1', 'g2', 'm_pro', 'm_meta', 'm_ana', 'm_telo']); const ans = PH[ph].f;
    const q = L(lang, 'Somatik hujayrada «' + names(PH[ph].nm, 'uz') + '» bosqichi. Xromosoma va DNK formulasi (n — xromosomalar to‘plami, c — DNK miqdori) qanday?', 'Соматическая клетка на стадии «' + names(PH[ph].nm, 'ru') + '». Какова формула (n — набор хромосом, c — количество ДНК)?', 'A somatic cell at «' + names(PH[ph].nm, 'en') + '». What is its formula (n = chromosome set, c = DNA amount)?');
    return withMeta(Q(q, ans, uniq(shuffle(FORMS), ans).slice(0, 5), 'G₁: 2n2c; S dan keyin DNK ikki hissa', 'Anafazada xromatidlar ajraladi: xromosoma soni 2 marta oshadi', names(PH[ph].nm, 'uz') + ' → ' + ans), { type: 'formula', ph, ans });
  }
  function m122(lang) { return phaseGen(['g1', 'g2'], ['dna', 'chd', 'chr'])(lang); }
  function m123(lang) {
    const x = pick([4, 6, 8, 10, 12]); const ph = pick(['g1', 'g2', 'm_ana', 'm_telo', 'a1_telo', 'a2_ana', 'a2_telo']);
    const cm = +PH[ph].f.match(/(\d*)c$/)[1] || 1; const ans = x * cm / 2; const gam = ph === 'a2_telo';
    const q = L(lang, 'Somatik hujayrada G₁ davrida DNK massasi ' + x + ' pg. «' + names(PH[ph].nm, 'uz') + '» bosqichida bir hujayradagi DNK massasi necha pg?', 'Масса ДНК соматической клетки в G₁ — ' + x + ' пг. Какова масса ДНК одной клетки на стадии «' + names(PH[ph].nm, 'ru') + '» (пг)?', 'A somatic cell has ' + x + ' pg of DNA in G₁. What is the DNA mass of one cell at «' + names(PH[ph].nm, 'en') + '» (pg)?');
    return withMeta(Q(q, fd(ans, 2), uniq([x, 2 * x, x / 2, x / 4, 4 * x].map((v) => fd(v, 2)), fd(ans, 2)), 'G₁ = 2c = ' + x + ' pg → c = ' + x / 2 + ' pg', 'Formula: ' + PH[ph].f, 'c = ' + x + ' / 2 = ' + x / 2 + ' pg; ' + PH[ph].f + ' → ' + cm + 'c = ' + fd(ans, 2) + ' pg'), { type: 'mass', x, ph, ans: fd(ans, 2), gam });
  }
  const m131 = phaseGen(['m_pro', 'm_meta', 'm_ana', 'm_telo'], ['chr']);
  const m132 = phaseGen(['g2', 'm_pro', 'm_meta'], ['chd']);
  const m133 = phaseGen(['g1', 'g2', 'm_pro', 'm_ana', 'm_telo'], ['dna']);
  function m134(lang) {
    const o = pick(ORG), n = o[3] / 2; const ans = L(lang, 'Mitoz anafazasi', 'Анафаза митоза', 'Mitotic anaphase');
    const ds = [L(lang, 'Mitoz metafazasi', 'Метафаза митоза', 'Mitotic metaphase'), L(lang, 'Mitoz profazasi', 'Профаза митоза', 'Mitotic prophase'), L(lang, 'Mitoz tugagach (qiz hujayra)', 'Конец митоза (дочерняя клетка)', 'End of mitosis (daughter cell)'), L(lang, 'G₁ davri', 'Период G₁', 'G₁ phase')];
    return withMeta(Q(L(lang, orgS(o, lang) + '. Somatik hujayra bo‘linishida xromosomalar soni ' + 4 * n + 'ga yetdi. Bu qaysi bosqich?', orgS(o, lang) + '. В делящейся соматической клетке число хромосом достигло ' + 4 * n + '. Какая это стадия?', orgS(o, lang) + '. In a dividing somatic cell the chromosome number reached ' + 4 * n + '. Which stage is it?'),
      ans, ds, 'Xromosomalar soni 2 marta oshadigan yagona bosqich', 'Anafazada xromatidlar mustaqil xromosomaga aylanadi', '4n = ' + 4 * n + ' → faqat anafaza (4n4c)'), { type: 'which', D: o[3], ans });
  }
  function m141(lang) {
    const k = R(2, 9); const ans = Math.pow(2, k);
    return withMeta(Q(L(lang, 'Bitta hujayra ketma-ket ' + k + ' marta mitoz yo‘li bilan bo‘lindi. Nechta hujayra hosil bo‘ldi?', 'Одна клетка последовательно разделилась митозом ' + k + ' раз. Сколько клеток образовалось?', 'One cell divided by mitosis ' + k + ' times in a row. How many cells resulted?'),
      S(ans), uniq([2 * k, k * k, Math.pow(2, k - 1), Math.pow(2, k + 1), 2 * ans], S(ans)), 'Har bir bo‘linishda hujayralar soni 2 marta ko‘payadi', '2ᵏ', '2^' + k + ' = ' + ans), { type: 'pow', k, m: 1, ans: S(ans) });
  }
  function m142(lang) {
    const k = R(3, 10); const N = Math.pow(2, k);
    return withMeta(Q(L(lang, 'Bitta hujayradan mitoz yo‘li bilan ' + N + ' ta hujayra hosil bo‘ldi. Hujayra necha marta ketma-ket bo‘lingan?', 'Из одной клетки митозом образовалось ' + N + ' клеток. Сколько раз подряд делились клетки?', 'One cell produced ' + N + ' cells by mitosis. How many consecutive divisions took place?'),
      S(k), uniq([k - 1, k + 1, N / 2, N / 4, 2 * k], S(k)), '2ᵏ = ' + N, 'N ni 2 ga ketma-ket bo‘ling', N + ' = 2^' + k + ' → ' + k + ' marta'), { type: 'log', k, N, ans: S(k) });
  }
  function m143(lang) {
    const o = pick(ORG), k = R(2, 6); const cells = Math.pow(2, k); const ans = cells * o[3];
    return withMeta(Q(L(lang, orgS(o, lang) + '. Zigotadan ' + k + ' marta mitoz bo‘linishdan keyin (hujayralar G₁ davrida) embrion hujayralaridagi jami xromosomalar soni nechta?', orgS(o, lang) + '. После ' + k + ' митотических делений зиготы (клетки в G₁) сколько всего хромосом во всех клетках зародыша?', orgS(o, lang) + '. After ' + k + ' mitotic divisions of the zygote (cells in G₁), how many chromosomes are there in all embryo cells in total?'),
      S(ans), uniq([cells, cells * o[3] / 2, 2 * ans, k * o[3], (cells - 1) * o[3]], S(ans)), 'Hujayralar soni 2ᵏ', 'Jami = hujayralar × 2n', cells + ' × ' + o[3] + ' = ' + ans), { type: 'tot_chr', D: o[3], k, ans: S(ans) });
  }
  function m144(lang) {
    const m = pick([2, 3, 4, 5, 6, 8, 10]), k = R(2, 6); const ans = m * Math.pow(2, k);
    return withMeta(Q(L(lang, 'Ko‘payish zonasida ' + m + ' ta hujayra bor. Ularning har biri ' + k + ' marta ketma-ket mitoz bilan bo‘lindi. Jami nechta hujayra bo‘ladi?', 'В зоне размножения ' + m + ' клеток. Каждая из них поделилась митозом ' + k + ' раз подряд. Сколько всего клеток получится?', 'There are ' + m + ' cells in the multiplication zone. Each divided by mitosis ' + k + ' times in a row. How many cells in total?'),
      S(ans), uniq([m * k * 2, m * k, m * Math.pow(2, k - 1), m + Math.pow(2, k), 2 * ans], S(ans)), 'Har bir hujayradan 2ᵏ avlod', 'Jami = m × 2ᵏ', m + ' × 2^' + k + ' = ' + ans), { type: 'pow', k, m, ans: S(ans) });
  }
  function m145(lang) {
    const o = pick(ORG), k = R(2, 5); const cells = Math.pow(2, k); const ans = cells * 2 * o[3];
    return withMeta(Q(L(lang, orgS(o, lang) + '. Zigota ' + k + ' marta mitoz yo‘li bilan bo‘lindi, so‘ng hamma hujayralar G₂ davriga o‘tdi. Hamma hujayralardagi DNK molekulalari soni nechta?', orgS(o, lang) + '. Зигота поделилась митозом ' + k + ' раз, затем все клетки перешли в G₂. Сколько всего молекул ДНК во всех клетках?', orgS(o, lang) + '. The zygote divided by mitosis ' + k + ' times and then all cells entered G₂. How many DNA molecules are there in all cells?'),
      S(ans), uniq([cells * o[3], cells * 4 * o[3], 2 * o[3] * k, 2 * o[3], cells * o[3] * 3], S(ans)), 'G₂: 2n4c — 4n molekula = 2·2n', 'Jami = 2ᵏ × (2 × 2n)', cells + ' × 2 × ' + o[3] + ' = ' + ans), { type: 'dna_g2', D: o[3], k, ans: S(ans) });
  }

  // =================== 2-BOB ===================
  const m211 = phaseGen(['a1_pro', 'a1_meta', 'a1_ana', 'a1_telo'], ['chr']);
  const m212 = phaseGen(['a1_pro', 'a1_meta', 'a1_ana', 'a1_telo'], ['chd']);
  const m213 = phaseGen(['a1_pro', 'a1_meta', 'a1_ana', 'a1_telo', 'g2'], ['dna']);
  function m214(lang) {
    const o = pick(ORG), n = o[3] / 2; const kind = pick(['biv', 'chd']);
    const ans = kind === 'biv' ? n : 4 * n;
    const q = kind === 'biv'
      ? L(lang, orgS(o, lang) + '. Meyoz I profazasida (konyugatsiyadan keyin) hujayrada nechta bivalent (tetrada) hosil bo‘ladi?', orgS(o, lang) + '. Сколько бивалентов (тетрад) образуется в профазе мейоза I после конъюгации?', orgS(o, lang) + '. How many bivalents (tetrads) form in prophase I after synapsis?')
      : L(lang, orgS(o, lang) + '. Meyoz I metafazasida hamma bivalentlarda jami nechta xromatida bor? (Har bir bivalent — 4 xromatida)', orgS(o, lang) + '. Сколько хроматид во всех бивалентах в метафазе мейоза I? (Каждый бивалент — 4 хроматиды)', orgS(o, lang) + '. How many chromatids are in all bivalents in metaphase I? (Each bivalent has 4 chromatids)');
    return withMeta(Q(q, S(ans), uniq([n, 2 * n, 4 * n, 8 * n, o[3]], S(ans)), 'Bivalent = bir juft gomologik xromosoma', kind === 'biv' ? 'Bivalentlar soni = n' : 'Har bir bivalent 4 xromatida', kind === 'biv' ? 'n = ' + o[3] + ' / 2 = ' + n : '4 × n = 4 × ' + n + ' = ' + ans), { type: 'biv', D: o[3], kind, ans: S(ans) });
  }
  const m221 = phaseGen(['a2_pro', 'a2_meta', 'a2_ana', 'a2_telo'], ['chr']);
  function m222(lang) {
    const ph = pick(['a1_pro', 'a1_ana', 'a1_telo', 'a2_meta', 'a2_ana', 'a2_telo']); const ans = PH[ph].f;
    return withMeta(Q(L(lang, 'Jinsiy hujayra meyozining «' + names(PH[ph].nm, 'uz') + '» bosqichida xromosoma va DNK formulasi qanday?', 'Какова формула хромосом и ДНК на стадии «' + names(PH[ph].nm, 'ru') + '» мейоза?', 'What is the chromosome–DNA formula at «' + names(PH[ph].nm, 'en') + '» of meiosis?'),
      ans, uniq(shuffle(FORMS), ans).slice(0, 5), 'Meyoz I dan keyin: n2c; meyoz II dan keyin: nc', 'Meyoz II anafazasida xromatidlar ajraladi (2n2c)', names(PH[ph].nm, 'uz') + ' → ' + ans), { type: 'formula', ph, ans });
  }
  function m223(lang) {
    const o = pick(ORG), n = o[3] / 2; const askCh = Math.random() < 0.5;
    const q = askCh
      ? L(lang, orgS(o, lang) + '. Bitta birlamchi jinsiy hujayra meyozdan o‘tdi. Hosil bo‘lgan gametalardan birida nechta xromosoma bor?', orgS(o, lang) + '. Одна первичная половая клетка прошла мейоз. Сколько хромосом в одной из образовавшихся гамет?', orgS(o, lang) + '. One primary germ cell underwent meiosis. How many chromosomes are in one resulting gamete?')
      : L(lang, orgS(o, lang) + '. Meyoz tugagach hosil bo‘lgan jami haploid hujayralar soni nechta? (bitta spermatotsitdan)', orgS(o, lang) + '. Сколько гаплоидных клеток образуется после мейоза из одного сперматоцита?', orgS(o, lang) + '. How many haploid cells result from meiosis of one spermatocyte?');
    const ans = askCh ? n : 4;
    return withMeta(Q(q, S(ans), askCh ? countDist(n, ans) : ['1', '2', '8', '3'], 'Meyozda xromosoma soni 2 marta kamayadi', askCh ? 'n = 2n / 2' : 'Ikkita bo‘linish → 4 hujayra', askCh ? 'n = ' + o[3] + ' / 2 = ' + n : '1 → 2 → 4 hujayra'), { type: 'gam', D: o[3], askCh, ans: S(ans) });
  }
  function m224(lang) {
    const set = ['m_pro', 'm_ana', 'a1_meta', 'a1_telo', 'a2_meta', 'a2_ana', 'a2_telo', 'g1'];
    let a, b, r; for (let t = 0; t < 100; t++) { a = pick(set); b = pick(set); r = PH[a].chr / PH[b].chr; if (a !== b && [0.5, 1, 2, 4].indexOf(r) >= 0) break; }
    const ans = fd(r, 2);
    return withMeta(Q(L(lang, 'Xromosomalar soni «' + names(PH[a].nm, 'uz') + '» bosqichida «' + names(PH[b].nm, 'uz') + '» bosqichidagidan necha marta ko‘p? (bir xil organizm)', 'Во сколько раз число хромосом на стадии «' + names(PH[a].nm, 'ru') + '» больше, чем на стадии «' + names(PH[b].nm, 'ru') + '»? (один организм)', 'How many times larger is the chromosome number at «' + names(PH[a].nm, 'en') + '» than at «' + names(PH[b].nm, 'en') + '»? (same organism)'),
      ans, uniq(['0,5', '1', '2', '4', '8'], ans).slice(0, 5), PH[a].f + ' va ' + PH[b].f, 'Xromosoma = koeffitsiyent × n', PH[a].chr + 'n / ' + PH[b].chr + 'n = ' + ans), { type: 'ratio', a, b, ans });
  }
  function m231(lang) {
    const N = R(2, 40) * 5; const ans = 4 * N;
    return withMeta(Q(L(lang, 'Urug‘donda ' + N + ' ta birlamchi spermatotsit meyozdan o‘tdi. Nechta spermatozoid hosil bo‘ladi?', 'В семеннике ' + N + ' сперматоцитов I порядка прошли мейоз. Сколько сперматозоидов образуется?', N + ' primary spermatocytes underwent meiosis. How many sperm cells form?'),
      S(ans), uniq([N, 2 * N, 8 * N, N / 4, 3 * N], S(ans)), 'Bitta spermatotsit → 4 spermatozoid', '4 × N', '4 × ' + N + ' = ' + ans), { type: 'spermato', N, ans: S(ans) });
  }
  function m232(lang) {
    const N = R(2, 40) * 5; const what = pick(['egg', 'polar', 'all']);
    const ans = what === 'egg' ? N : what === 'polar' ? 3 * N : 4 * N;
    const ask = { egg: L(lang, 'nechta yetuk tuxum hujayra', 'сколько зрелых яйцеклеток', 'how many mature egg cells'), polar: L(lang, 'nechta qutb tanachasi', 'сколько полярных телец', 'how many polar bodies'), all: L(lang, 'jami nechta haploid hujayra (tuxum + qutb tanachalari)', 'сколько всего гаплоидных клеток (яйцеклетки + полярные тельца)', 'how many haploid cells in total (eggs + polar bodies)') }[what];
    return withMeta(Q(L(lang, 'Tuxumdonda ' + N + ' ta birlamchi ootsit meyozni tugatdi. Hosil bo‘ladi: ' + ask + '?', 'В яичнике ' + N + ' ооцитов I порядка завершили мейоз. Образуется: ' + ask + '?', N + ' primary oocytes completed meiosis. Result: ' + ask + '?'),
      S(ans), uniq([N, 2 * N, 3 * N, 4 * N, N / 2], S(ans)), 'Bitta ootsit → 1 tuxum + 3 qutb tanachasi', 'Tuxum = N; qutb = 3N', 'tuxum ' + N + ', qutb tanachalari ' + 3 * N + ', jami ' + 4 * N), { type: 'oo', N, what, ans: S(ans) });
  }
  function m233(lang) {
    const isSp = Math.random() < 0.5; const m = R(2, 30) * (isSp ? 4 : 1); const ans = isSp ? m / 4 : m;
    return withMeta(Q(isSp ? L(lang, m + ' ta spermatozoid hosil bo‘lishi uchun nechta birlamchi spermatotsit meyozdan o‘tishi kerak?', 'Сколько сперматоцитов I порядка должно пройти мейоз, чтобы образовалось ' + m + ' сперматозоидов?', 'How many primary spermatocytes must undergo meiosis to produce ' + m + ' sperm cells?')
      : L(lang, m + ' ta yetuk tuxum hujayra hosil bo‘lishi uchun nechta birlamchi ootsit kerak?', 'Сколько ооцитов I порядка нужно, чтобы образовалось ' + m + ' зрелых яйцеклеток?', 'How many primary oocytes are needed to produce ' + m + ' mature egg cells?'),
      S(ans), uniq([m, m * 4, m / 2, m * 2, m / 4], S(ans)), isSp ? '1 spermatotsit → 4 sperma' : '1 ootsit → 1 tuxum', isSp ? 'm / 4' : 'm / 1', isSp ? m + ' / 4 = ' + ans : S(ans)), { type: 'rev_gam', m, isSp, ans: S(ans) });
  }
  function m234(lang) {
    const a = R(2, 12), b = R(2, 12); const what = pick(['func', 'all']);
    const ans = what === 'func' ? 4 * a + b : 4 * a + 4 * b;
    return withMeta(Q(L(lang, a + ' ta birlamchi spermatotsit va ' + b + ' ta birlamchi ootsit meyozdan o‘tdi. ' + (what === 'func' ? 'Urug‘lantirishga qodir jami nechta gameta (spermatozoid + yetuk tuxum) hosil bo‘ladi?' : 'Jami nechta haploid hujayra (qutb tanachalari bilan) hosil bo‘ladi?'),
      a + ' первичных сперматоцитов и ' + b + ' первичных ооцитов прошли мейоз. ' + (what === 'func' ? 'Сколько всего функциональных гамет (сперматозоиды + зрелые яйцеклетки)?' : 'Сколько всего гаплоидных клеток (с полярными тельцами)?'),
      a + ' primary spermatocytes and ' + b + ' primary oocytes underwent meiosis. ' + (what === 'func' ? 'How many functional gametes (sperm + mature eggs) result?' : 'How many haploid cells in total (including polar bodies)?')),
      S(ans), uniq([4 * a + 4 * b, 4 * a + b, a + b, 4 * (a + b) + b, 2 * a + b], S(ans)), 'Spermatotsit → 4 gameta; ootsit → 1 gameta + 3 qutb', what === 'func' ? '4a + b' : '4a + 4b', what === 'func' ? '4 × ' + a + ' + ' + b + ' = ' + ans : '4 × ' + a + ' + 4 × ' + b + ' = ' + ans), { type: 'mix_gam', a, b, what, ans: S(ans) });
  }
  function m241(lang) {
    const o = pick(ORG.filter((x) => x[3] <= 64)); const n = o[3] / 2; const ans = Math.pow(2, n);
    return withMeta(Q(L(lang, orgS(o, lang) + '. Krossingoverni hisobga olmaganda organizm necha xil gameta hosil qiladi (xromosomalarning mustaqil tarqalishi)?', orgS(o, lang) + '. Сколько типов гамет образует организм без учёта кроссинговера (независимое расхождение хромосом)?', orgS(o, lang) + '. How many gamete types does the organism form without crossing over (independent assortment)?'),
      nf(ans), uniq([n * n, 2 * n, o[3], Math.pow(2, n - 1), Math.pow(2, n + 1)].map(nf), nf(ans)), 'n juft xromosoma — har biridan 2 xil variant', '2ⁿ', 'n = ' + n + ' → 2^' + n + ' = ' + nf(ans)), { type: 'gam_types', D: o[3], ans: S(ans) });
  }
  function m242(lang) {
    const o = pick(ORG.filter((x) => x[3] <= 64)); const n = o[3] / 2; const ans = Math.pow(4, n);
    return withMeta(Q(L(lang, orgS(o, lang) + '. Krossingoverni hisobga olmaganda ota-onaning bir juft gametasi qo‘shilganda zigotaning xromosoma jihatidan nechta xil kombinatsiyasi bo‘lishi mumkin?', orgS(o, lang) + '. Сколько разных хромосомных комбинаций зиготы возможно при слиянии гамет родителей (без кроссинговера)?', orgS(o, lang) + '. How many different chromosome combinations of the zygote are possible when parental gametes fuse (no crossing over)?'),
      nf(ans), uniq([Math.pow(2, n), n * n * 2, Math.pow(3, n), 2 * Math.pow(2, n), Math.pow(4, n - 1)].map(nf), nf(ans)), 'Ota 2ⁿ × ona 2ⁿ', '(2ⁿ)² = 4ⁿ', '2^' + n + ' × 2^' + n + ' = 4^' + n + ' = ' + nf(ans)), { type: 'zyg_comb', D: o[3], ans: S(ans) });
  }
  function m243(lang) {
    const o = pick(ORG.filter((x) => x[3] <= 24)); const n = o[3] / 2; const den = Math.pow(2, n);
    return withMeta(Q(L(lang, orgS(o, lang) + '. Bola barcha ' + n + ' ta xromosomasini faqat onadan olish ehtimoli qancha (krossingoversiz, bitta gametada)?', orgS(o, lang) + '. Какова вероятность, что гамета получит все ' + n + ' хромосом только от матери (без кроссинговера)?', orgS(o, lang) + '. What is the probability that a gamete receives all ' + n + ' chromosomes from the mother only (no crossing over)?'),
      '1/' + nf(den), uniq(['1/' + nf(den / 2), '1/' + nf(den * 2), '1/' + nf(n * n), '1/' + nf(2 * n)], '1/' + nf(den)), 'Har bir xromosoma uchun ehtimol 1/2', '(1/2)ⁿ', '(1/2)^' + n + ' = 1/' + nf(den)), { type: 'prob', D: o[3], ans: '1/' + nf(den) });
  }

  // =================== 3-BOB ===================
  const PCELLS = [
    ['mikrospora', 'микроспора', 'microspore', 1], ['sperma (changchi urug‘ hujayrasi)', 'спермий', 'sperm cell of pollen', 1], ['embrion xalta yadrolaridan biri', 'одно ядро зародышевого мешка', 'one embryo-sac nucleus', 1],
    ['zigota', 'зигота', 'zygote', 2], ['endosperm hujayrasi', 'клетка эндосперма', 'endosperm cell', 3], ['markaziy hujayra (2 ta qutb yadrosi bilan)', 'центральная клетка (2 полярных ядра)', 'central cell (2 polar nuclei)', 2], ['nutsellus hujayrasi', 'клетка нуцеллуса', 'nucellus cell', 2]
  ];
  function m311(lang) {
    const o = pick(PLANTS), c = pick(PCELLS); const ans = o[3] / 2 * c[3];
    return withMeta(Q(L(lang, orgS(o, lang) + '. Uning ' + names(c, 'uz') + 'da xromosomalar soni nechta?', orgS(o, lang) + '. Сколько хромосом в клетке «' + names(c, 'ru') + '»?', orgS(o, lang) + '. How many chromosomes are in the ' + names(c, 'en') + '?'),
      S(ans), uniq([o[3] / 2, o[3], o[3] * 3 / 2, o[3] * 2, o[3] / 4], S(ans)), 'Gametofit hujayralari — n; endosperm — 3n; sporofit — 2n', 'n = 2n / 2', 'n = ' + o[3] / 2 + ' → ' + c[3] + 'n = ' + ans), { type: 'plant_cell', D: o[3], mult: c[3], ans: S(ans) });
  }
  function m312(lang) {
    const N = R(2, 30) * 5; const ans = 8 * N;
    return withMeta(Q(L(lang, 'Changdonda ' + N + ' ta mikrosporotsit meyozdan o‘tdi (har bir mikrospora keyin mitoz bilan vegetativ va generativ hujayra beradi, generativ hujayra yana bo‘linib 2 ta sperma hosil qiladi). Jami nechta sperma hosil bo‘ladi?',
      'В пыльнике ' + N + ' микроспороцитов прошли мейоз (каждая микроспора митозом даёт вегетативную и генеративную клетку, генеративная делится на 2 спермия). Сколько всего спермиев образуется?',
      N + ' microsporocytes underwent meiosis (each microspore divides to a vegetative and a generative cell; the generative cell gives 2 sperm cells). How many sperm cells form?'),
      S(ans), uniq([4 * N, 2 * N, 16 * N, 6 * N, N], S(ans)), 'Mikrosporotsit → 4 mikrospora', 'Har mikrospora → 2 sperma', '4 × 2 × ' + N + ' = ' + ans), { type: 'sperm_pollen', N, ans: S(ans) });
  }
  function m313(lang) {
    const N = R(2, 20) * 5; const ans = 8 * N;
    return withMeta(Q(L(lang, 'Urug‘kurtakda ' + N + ' ta megasporotsit meyozdan o‘tdi. Har biridan bitta megaspora saqlanib, 3 marta mitoz bo‘lindi (embrion xalta, 8 yadro). Jami nechta haploid yadro hosil bo‘ladi?',
      'В семязачатках ' + N + ' мегаспороцитов прошли мейоз. Из каждого сохранилась одна мегаспора и 3 раза поделилась митозом (зародышевый мешок, 8 ядер). Сколько всего гаплоидных ядер?',
      N + ' megasporocytes underwent meiosis. One megaspore of each survived and divided 3 times by mitosis (embryo sac, 8 nuclei). How many haploid nuclei form in total?'),
      S(ans), uniq([4 * N, 2 * N, 7 * N, 32 * N, N], S(ans)), 'Megasporotsit → 4 megaspora, 3 tasi nobud bo‘ladi', '3 mitoz → 2³ = 8 yadro', N + ' × 8 = ' + ans), { type: 'embryo_sac', N, ans: S(ans) });
  }
  function m314(lang) {
    const o = pick(PLANTS), N = R(2, 12) * 5; const ans = N * 5 * (o[3] / 2);
    return withMeta(Q(L(lang, orgS(o, lang) + '. ' + N + ' ta urug‘ qo‘sh urug‘lanish bilan hosil bo‘ldi. Hamma urug‘lardagi zigota va endosperm yadrolaridagi jami xromosomalar soni nechta? (zigota 2n, endosperm 3n)', orgS(o, lang) + '. ' + N + ' семян образовалось при двойном оплодотворении. Сколько всего хромосом в ядрах зигот и эндоспермов всех семян? (зигота 2n, эндосперм 3n)', orgS(o, lang) + '. ' + N + ' seeds formed by double fertilisation. How many chromosomes are there in all zygote and endosperm nuclei together? (zygote 2n, endosperm 3n)'),
      S(ans), uniq([N * 3 * (o[3] / 2), N * 2 * (o[3] / 2), N * 4 * (o[3] / 2), N * 6 * (o[3] / 2), N * 5 * o[3]], S(ans)), 'Zigota 2n + endosperm 3n = 5n', 'Jami = N × 5n', N + ' × 5 × ' + o[3] / 2 + ' = ' + ans), { type: 'double_fert', D: o[3], N, ans: S(ans) });
  }
  function m321(lang) {
    const o = pick(ORG), n = o[3] / 2, N = pick([10, 20, 50, 100, 200]); const ph = pick(['g1', 'g2', 'm_ana', 'a1_telo', 'a2_ana', 'a2_telo']);
    const ans = N * PH[ph].dna * n;
    return withMeta(Q(L(lang, orgS(o, lang) + '. ' + N + ' ta hujayra bir vaqtda «' + names(PH[ph].nm, 'uz') + '» bosqichida. Ularda jami nechta DNK molekulasi bor?', orgS(o, lang) + '. ' + N + ' клеток одновременно находятся на стадии «' + names(PH[ph].nm, 'ru') + '». Сколько всего молекул ДНК в них?', orgS(o, lang) + '. ' + N + ' cells are at «' + names(PH[ph].nm, 'en') + '» at the same time. How many DNA molecules do they contain in total?'),
      nf(ans), uniq([N * n, N * 2 * n, N * 4 * n, N * PH[ph].dna, N * o[3] * 8].map(nf), nf(ans)), PH[ph].f + ': DNK = ' + PH[ph].dna + 'n', 'Jami = N × koeffitsiyent × n', N + ' × ' + PH[ph].dna + ' × ' + n + ' = ' + nf(ans)), { type: 'tot_dna', D: o[3], N, ph, ans: S(ans) });
  }
  function m322(lang) {
    const j = R(2, 4), k = R(1, 3); const sp = Math.pow(2, k); const ans = 4 * sp; const o = pick(ORG);
    return withMeta(Q(L(lang, orgS(o, lang) + '. Zigotadan ' + j + ' marta mitoz bilan ' + Math.pow(2, j) + ' ta hujayra hosil bo‘ldi. Ulardan ' + sp + ' tasi birlamchi spermatotsitga aylanib, meyozdan o‘tdi. Nechta spermatozoid hosil bo‘ladi?',
      orgS(o, lang) + '. Из зиготы митозом ' + j + ' раз образовалось ' + Math.pow(2, j) + ' клеток. ' + sp + ' из них стали сперматоцитами I порядка и прошли мейоз. Сколько сперматозоидов образуется?',
      orgS(o, lang) + '. A zygote divided ' + j + ' times by mitosis to give ' + Math.pow(2, j) + ' cells. ' + sp + ' of them became primary spermatocytes and underwent meiosis. How many sperm cells form?'),
      S(ans), uniq([sp, 2 * sp, 8 * sp, 4 * Math.pow(2, j), sp * 3], S(ans)), 'Mitozdan faqat hujayralar soni ko‘payadi', 'Har bir spermatotsit — 4 sperma', sp + ' × 4 = ' + ans), { type: 'chain', sp, ans: S(ans) });
  }
  function m323(lang) {
    const x = pick([6, 8, 10, 12]), a = R(2, 20) * 2, b = R(1, 15);
    const ans = a * x / 2 + b * x;
    return withMeta(Q(L(lang, 'Somatik hujayrada G₁ davrida DNK massasi ' + x + ' pg. ' + a + ' ta spermatozoid va ' + b + ' ta zigota (G₁ davrida) birga necha pg DNK saqlaydi?', 'Масса ДНК соматической клетки в G₁ — ' + x + ' пг. Сколько пг ДНК содержат вместе ' + a + ' сперматозоидов и ' + b + ' зигот (в G₁)?', 'A somatic cell has ' + x + ' pg DNA in G₁. How many pg of DNA do ' + a + ' sperm cells and ' + b + ' zygotes (in G₁) contain together?'),
      fd(ans, 1), uniq([a * x + b * x, (a + b) * x / 2, a * x / 2, b * x, (a + b) * x].map((v) => fd(v, 1)), fd(ans, 1)), 'Gameta — x/2; zigota — x', 'Jami = a·x/2 + b·x', a + ' × ' + x / 2 + ' + ' + b + ' × ' + x + ' = ' + fd(ans, 1)), { type: 'mass_mix', x, a, b, ans: fd(ans, 1) });
  }
  function m331(lang) {
    const n = R(3, 40); const sc = pick(['g2', 'ana', 'a2', 'a1']); let q, ans, hint;
    if (sc === 'g2') { q = L(lang, 'G₂ davridagi hujayrada ' + 4 * n + ' ta xromatida bor. Gametada nechta xromosoma bo‘ladi?', 'В клетке в G₂ ' + 4 * n + ' хроматид. Сколько хромосом в гамете этого организма?', 'A G₂ cell has ' + 4 * n + ' chromatids. How many chromosomes does a gamete of this organism have?'); ans = n; hint = 'G₂: xromatidlar 4n'; }
    else if (sc === 'ana') { q = L(lang, 'Mitoz anafazasida hujayrada ' + 4 * n + ' ta xromosoma bor. Organizmning somatik hujayrasida (G₁) nechta xromosoma bor?', 'В анафазе митоза в клетке ' + 4 * n + ' хромосом. Сколько хромосом в соматической клетке (G₁) этого организма?', 'In mitotic anaphase a cell has ' + 4 * n + ' chromosomes. How many chromosomes are in a somatic (G₁) cell?'); ans = 2 * n; hint = 'Anafaza: 4n'; }
    else if (sc === 'a2') { q = L(lang, 'Meyoz II anafazasida hujayrada ' + 2 * n + ' ta xromosoma bor. Gametada nechta xromosoma bo‘ladi?', 'В анафазе мейоза II в клетке ' + 2 * n + ' хромосом. Сколько хромосом в гамете?', 'In meiosis II anaphase a cell has ' + 2 * n + ' chromosomes. How many chromosomes will a gamete have?'); ans = n; hint = 'Meyoz II anafazasi: 2n'; }
    else { q = L(lang, 'Meyoz I metafazasida hujayrada ' + 4 * n + ' ta DNK molekulasi bor. Organizmning somatik hujayrasida (G₁) nechta xromosoma bor?', 'В метафазе мейоза I в клетке ' + 4 * n + ' молекул ДНК. Сколько хромосом в соматической клетке (G₁)?', 'In metaphase I a cell has ' + 4 * n + ' DNA molecules. How many chromosomes are in a somatic (G₁) cell?'); ans = 2 * n; hint = 'Meyoz I metafazasi: 2n4c'; }
    return withMeta(Q(q, S(ans), uniq([n, 2 * n, 4 * n, 8 * n, n / 2], S(ans)).filter((x) => +x > 0), hint, 'Avval n ni toping', 'n = ' + n + ' → javob ' + ans), { type: 'rev', sc, n, ans: S(ans) });
  }
  function m332(lang) {
    const o = pick(ORG), n = o[3] / 2, N = pick([10, 20, 50, 100]); const ph = pick(['g1', 'g2', 'm_ana', 'a1_telo', 'a2_ana', 'a2_telo']);
    const X = N * PH[ph].chr * n, Y = N * PH[ph].dna * n; const ans = PH[ph].f;
    return withMeta(Q(L(lang, orgS(o, lang) + '. Bir xil bosqichdagi ' + N + ' ta hujayrada jami ' + nf(X) + ' ta xromosoma va ' + nf(Y) + ' ta DNK molekulasi bor. Hujayralarning xromosoma-DNK formulasi qanday?', orgS(o, lang) + '. В ' + N + ' клетках одной стадии всего ' + nf(X) + ' хромосом и ' + nf(Y) + ' молекул ДНК. Какова формула клеток?', orgS(o, lang) + '. ' + N + ' cells at the same stage contain ' + nf(X) + ' chromosomes and ' + nf(Y) + ' DNA molecules in total. What is their formula?'),
      ans, uniq(shuffle(FORMS), ans).slice(0, 5), 'Avval bitta hujayradagi sonni toping: jami / N', 'Xromosoma / n va DNK / n koeffitsiyentlari', 'Bitta hujayrada: ' + X / N + ' xromosoma = ' + PH[ph].chr + 'n; ' + Y / N + ' DNK = ' + PH[ph].dna + 'n → ' + ans), { type: 'which_formula', D: o[3], N, X, Y, ans });
  }

  // =================== BANK ===================
  const T = TT;
  const CHAPTERS = [
    CHP(1, T('1-bob. Hujayra sikli va mitoz', 'Глава 1. Клеточный цикл и митоз', 'Chapter 1. Cell cycle and mitosis'), T('n, 2n, c, interfaza, mitoz fazalari, hujayralar soni', 'n, 2n, c, интерфаза, фазы митоза, число клеток', 'n, 2n, c, interphase, mitotic phases, cell counts'), [
      LV(1, T('n va 2n — xromosoma to‘plami', 'n и 2n — набор хромосом', 'n and 2n — chromosome sets'), T('Eng oddiy: qaysi hujayrada nechta xromosoma', 'Самое простое: сколько хромосом в клетке', 'Easiest: chromosomes per cell type'), [
        M('1.1.1', T('Hujayra turi bo‘yicha xromosoma soni', 'Число хромосом по типу клетки', 'Chromosomes by cell type'), 'jinsiy hujayra n; somatik 2n', m111),
        M('1.1.2', T('Poliploid organizmlar (x, 6x, 4x)', 'Полиплоиды (x, 6x, 4x)', 'Polyploid organisms (x, 6x, 4x)'), 'gameta = ploidlik / 2', m112)]),
      LV(2, T('Interfaza va formulalar', 'Интерфаза и формулы', 'Interphase and formulas'), T('2n2c, 2n4c, 4n4c va DNK massasi', '2n2c, 2n4c, 4n4c и масса ДНК', '2n2c, 2n4c, 4n4c and DNA mass'), [
        M('1.2.1', T('Bosqich → formula (2n4c ...)', 'Стадия → формула (2n4c ...)', 'Stage → formula (2n4c ...)'), 'G₁: 2n2c; G₂: 2n4c', m121),
        M('1.2.2', T('G₁ va G₂: xromosoma, xromatida, DNK', 'G₁ и G₂: хромосомы, хроматиды, ДНК', 'G₁ and G₂: chromosomes, chromatids, DNA'), 'DNK molekulalari = koeffitsiyent × n', m122),
        M('1.2.3', T('DNK massasi (pg) bosqichlarda', 'Масса ДНК (пг) по стадиям', 'DNA mass (pg) by stage'), 'm = c-koeffitsiyent × (x/2)', m123)]),
      LV(3, T('Mitoz fazalari', 'Фазы митоза', 'Phases of mitosis'), T('Profaza, metafaza, anafaza, telofaza hisoblari', 'Расчёты по профазе, метафазе, анафазе, телофазе', 'Prophase to telophase calculations'), [
        M('1.3.1', T('Mitoz fazalarida xromosomalar soni', 'Число хромосом в фазах митоза', 'Chromosomes in mitotic phases'), 'anafazada 4n', m131),
        M('1.3.2', T('Xromatidlar soni', 'Число хроматид', 'Number of chromatids'), 'xromatida = 4n (2n4c)', m132),
        M('1.3.3', T('DNK molekulalari soni', 'Число молекул ДНК', 'Number of DNA molecules'), 'DNK = c-koeff × n', m133),
        M('1.3.4', T('Soni bo‘yicha bosqichni aniqlash', 'Определение стадии по числу', 'Identify the stage from the number'), '4n — anafaza', m134)]),
      LV(4, T('Hujayralar soni va jami miqdorlar', 'Число клеток и суммарные количества', 'Cell numbers and totals'), T('2ᵏ, logarifm, jami xromosoma va DNK', '2ᵏ, логарифм, суммарные хромосомы и ДНК', '2ᵏ, logarithm, total chromosomes and DNA'), [
        M('1.4.1', T('k marta mitoz → 2ᵏ hujayra', 'k митозов → 2ᵏ клеток', 'k mitoses → 2ᵏ cells'), '2ᵏ', m141),
        M('1.4.2', T('Hujayralar sonidan bo‘linishlar soni', 'Число делений по числу клеток', 'Divisions from cell count'), 'k = log₂N', m142),
        M('1.4.3', T('Boshlang‘ich m ta hujayra', 'Исходные m клеток', 'Starting with m cells'), 'm × 2ᵏ', m144),
        M('1.4.4', T('Hamma hujayralardagi jami xromosoma', 'Всего хромосом во всех клетках', 'Total chromosomes in all cells'), '2ᵏ × 2n', m143),
        M('1.4.5', T('G₂ davrida jami DNK molekulalari', 'Всего молекул ДНК в G₂', 'Total DNA molecules in G₂'), '2ᵏ × 4n', m145)])
    ]),
    CHP(2, T('2-bob. Meyoz va gametogenez', 'Глава 2. Мейоз и гаметогенез', 'Chapter 2. Meiosis and gametogenesis'), T('Meyoz I va II, spermato- va ovogenez, gameta xilma-xilligi', 'Мейоз I и II, сперматогенез и оогенез, разнообразие гамет', 'Meiosis I and II, gametogenesis, gamete diversity'), [
      LV(1, T('Meyoz I', 'Мейоз I', 'Meiosis I'), T('Xromosoma, xromatida, DNK, bivalent', 'Хромосомы, хроматиды, ДНК, бивалент', 'Chromosomes, chromatids, DNA, bivalent'), [
        M('2.1.1', T('Meyoz I: xromosomalar soni', 'Мейоз I: число хромосом', 'Meiosis I: chromosomes'), 'meyoz I oxirida n', m211),
        M('2.1.2', T('Meyoz I: xromatidlar soni', 'Мейоз I: число хроматид', 'Meiosis I: chromatids'), 'n2c: 2n xromatida', m212),
        M('2.1.3', T('Meyoz I: DNK molekulalari', 'Мейоз I: молекулы ДНК', 'Meiosis I: DNA molecules'), '2n4c → n2c', m213),
        M('2.1.4', T('Bivalent va tetradalar', 'Бивалент и тетрады', 'Bivalents and tetrads'), 'bivalent = n; har biri 4 xromatida', m214)]),
      LV(2, T('Meyoz II va yakun', 'Мейоз II и итог', 'Meiosis II and result'), T('n2c, 2n2c, nc va solishtirish', 'n2c, 2n2c, nc и сравнение', 'n2c, 2n2c, nc and comparison'), [
        M('2.2.1', T('Meyoz II: xromosomalar soni', 'Мейоз II: число хромосом', 'Meiosis II: chromosomes'), 'anafaza II da 2n', m221),
        M('2.2.2', T('Meyoz bosqichlari formulalari', 'Формулы стадий мейоза', 'Meiosis formulas'), 'n2c → 2n2c → nc', m222),
        M('2.2.3', T('Meyoz natijasi', 'Результат мейоза', 'Result of meiosis'), '1 → 4 hujayra, n', m223),
        M('2.2.4', T('Bosqichlarni solishtirish (necha marta)', 'Сравнение стадий (во сколько раз)', 'Comparing stages (how many times)'), 'xromosoma koeffitsiyentlari nisbati', m224)]),
      LV(3, T('Gametogenez', 'Гаметогенез', 'Gametogenesis'), T('Sperma va tuxum hujayralar soni', 'Число сперматозоидов и яйцеклеток', 'Counting sperm and eggs'), [
        M('2.3.1', T('Spermatogenez', 'Сперматогенез', 'Spermatogenesis'), '1 → 4 spermatozoid', m231),
        M('2.3.2', T('Ovogenez va qutb tanachalari', 'Оогенез и полярные тельца', 'Oogenesis and polar bodies'), '1 → 1 tuxum + 3 qutb', m232),
        M('2.3.3', T('Teskari: nechta boshlang‘ich hujayra kerak', 'Обратная: сколько исходных клеток нужно', 'Reverse: how many starting cells'), 'N/4 yoki N/1', m233),
        M('2.3.4', T('Aralash: sperma + tuxum', 'Смешанные: сперма + яйцеклетки', 'Mixed: sperm + eggs'), '4a + b', m234)]),
      LV(4, T('Gametalar xilma-xilligi', 'Разнообразие гамет', 'Gamete diversity'), T('2ⁿ, 4ⁿ va ehtimol', '2ⁿ, 4ⁿ и вероятность', '2ⁿ, 4ⁿ and probability'), [
        M('2.4.1', T('Gameta turlari: 2ⁿ', 'Типы гамет: 2ⁿ', 'Gamete types: 2ⁿ'), '2ⁿ', m241),
        M('2.4.2', T('Zigota kombinatsiyalari: 4ⁿ', 'Комбинации зиготы: 4ⁿ', 'Zygote combinations: 4ⁿ'), '(2ⁿ)²', m242),
        M('2.4.3', T('Barcha xromosoma bir ota-onadan', 'Все хромосомы от одного родителя', 'All chromosomes from one parent'), '(1/2)ⁿ', m243)])
    ]),
    CHP(3, T('3-bob. O‘simliklar va aralash masalalar', 'Глава 3. Растения и смешанные задачи', 'Chapter 3. Plants and mixed problems'), T('Gulli o‘simliklar, jami miqdorlar, teskari va olimpiada masalalari', 'Цветковые, суммарные количества, обратные и олимпиадные задачи', 'Flowering plants, totals, reverse and olympiad problems'), [
      LV(1, T('Gulli o‘simlik hayot sikli', 'Жизненный цикл цветкового растения', 'Flowering plant life cycle'), T('Mikrospora, embrion xalta, qo‘sh urug‘lanish', 'Микроспора, зародышевый мешок, двойное оплодотворение', 'Microspore, embryo sac, double fertilisation'), [
        M('3.1.1', T('O‘simlik hujayralarida xromosoma soni', 'Число хромосом в клетках растения', 'Chromosomes in plant cells'), 'n, 2n, 3n', m311),
        M('3.1.2', T('Changdondagi sperma soni', 'Число спермиев в пыльнике', 'Sperm count in the anther'), '1 mikrosporotsit → 8 sperma', m312),
        M('3.1.3', T('Embrion xalta yadrolari', 'Ядра зародышевого мешка', 'Embryo-sac nuclei'), '1 megasporotsit → 8 yadro', m313),
        M('3.1.4', T('Qo‘sh urug‘lanishdan jami xromosoma', 'Всего хромосом после двойного оплодотворения', 'Total chromosomes after double fertilisation'), '2n + 3n = 5n', m314)]),
      LV(2, T('Aralash hisoblar', 'Смешанные расчёты', 'Mixed calculations'), T('Jami DNK, ketma-ket jarayonlar, massa', 'Суммарная ДНК, цепочки процессов, масса', 'Total DNA, process chains, mass'), [
        M('3.2.1', T('N hujayradagi jami DNK molekulalari', 'Всего молекул ДНК в N клетках', 'Total DNA molecules in N cells'), 'N × koeff × n', m321),
        M('3.2.2', T('Mitoz + meyoz zanjiri', 'Цепочка митоз + мейоз', 'Mitosis + meiosis chain'), '2ᵏ → ×4', m322),
        M('3.2.3', T('Jami DNK massasi (pg)', 'Суммарная масса ДНК (пг)', 'Total DNA mass (pg)'), 'gameta x/2; zigota x', m323)]),
      LV(3, T('Olimpiada darajasi (teskari masalalar)', 'Олимпиадный уровень (обратные задачи)', 'Olympiad level (reverse problems)'), T('Natijadan boshlang‘ich sonni va formulani topish', 'По результату найти исходное число и формулу', 'From the result back to n and the formula'), [
        M('3.3.1', T('Teskari: n yoki 2n ni topish', 'Обратная: найти n или 2n', 'Reverse: find n or 2n'), 'koeffitsiyentdan n', m331),
        M('3.3.2', T('Jami sonlardan hujayra formulasi', 'Формула клеток по суммарным числам', 'Cell formula from totals'), 'jami / (N · n)', m332)])
    ])
  ];

  root.MASALA_MITOZ_BANK = Object.assign(build(CHAPTERS, 8000), { _PH: PH });
})(typeof window !== 'undefined' ? window : globalThis);
