// ============================================================================
// BIOHELIX V9.6.0 — GENETIKA YO'NALISHI KENGAYTMASI (A. O. Daminov, 2010,
// "Genetikadan masalalar to'plami", tibbiyot oliygohlari uchun).
// masala_templates_genetika.js dan KEYIN yuklanadi. Eski bosqich raqamlari
// o'zgarmaydi: yangi darajalar 5-bobning oxiriga, yangi 7-bob esa ro'yxat oxiriga
// qo'shiladi. Javob doim dasturiy hisoblanadi; har bir savolda `meta` bor
// (selftest uni mustaqil formula bilan qayta tekshiradi).
//   5.2  Tibbiy populyatsiya masalalari (q² dan q, tashuvchilar, fenotipdan chastota)
//   5.3  MN kodominantlik, penetrantlik, o'z-o'zidan changlanish, skrining
//   7.1  Egizaklar usuli (Xolsinger formulasi)
//   7.2  Variatsion statistika (o'rtacha, amplituda, moda, median)
//   7.3  Shajara (genealogik) usuli
//   7.4  Qon guruhi + jinsga birikkan belgi (aralash)
// ============================================================================
(function (root) {
  'use strict';
  const C = root.MG_CORE;
  const B = root.MASALA_GENETIKA_BANK;
  if (!C || !B || B._ext2) return;
  const { R, pick, shuffle, L, Q, TT, M } = C;
  const S = String;

  const fd = (x, d) => { const k = Math.pow(10, d); return S(Math.round(x * k) / k).replace('.', ','); };
  const pc = (x, d) => fd(x, d == null ? 2 : d) + '%';
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const frac = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? S(n) : n + '/' + d; };
  const withMeta = (q, meta) => { q.meta = meta; return q; };
  const names = (arr, lang) => (Array.isArray(arr) ? arr[lang === 'ru' ? 1 : lang === 'en' ? 2 : 0] : (arr[lang] || arr.uz));

  // касалликлар номлари [uz, ru, en]
  const REC_DIS = [
    ['alkaptonuriya', 'алкаптонурия', 'alkaptonuria'], ['fenilketonuriya', 'фенилкетонурия', 'phenylketonuria'],
    ['sistinuriya', 'цистинурия', 'cystinuria'], ['fruktozuriya', 'фруктозурия', 'fructosuria'],
    ['to‘liq albinizm', 'полный альбинизм', 'complete albinism'], ['kar-soqovlik', 'глухонемота', 'deaf-mutism']
  ];

  // =====================================================================
  // 5.2  TIBBIY POPULYATSIYA MASALALARI
  // =====================================================================
  function g52_1(lang) {
    const qp = pick([1, 2, 3, 4, 5, 10]); const q = qp / 100, p = 1 - q;
    const k = qp * qp * 10; // 100 000 tug'ilgandan k tasi kasal (q² · 100 000)
    const dis = names(pick(REC_DIS), lang === 'uz' ? 'uz' : lang);
    const kind = pick(['q', 'p', 'het']);
    const head = L(lang,
      'Autosoma-retsessiv ' + dis + ' har 100 000 tug‘ilgan chaqaloqdan ' + k + ' tasida uchraydi (Xardi-Vaynberg muvozanati). ',
      'Аутосомно-рецессивное заболевание (' + dis + ') встречается у ' + k + ' из 100 000 новорождённых (равновесие Харди — Вайнберга). ',
      'An autosomal recessive disease (' + dis + ') occurs in ' + k + ' of 100 000 newborns (Hardy-Weinberg equilibrium). ');
    let q1, ans, dist, hint, sol;
    if (kind === 'q') {
      ans = fd(q, 2); dist = [fd(p, 2), fd(q * q, 4), fd(2 * q, 2), fd(k / 100000, 4)];
      q1 = L(lang, 'Retsessiv gen chastotasi q ni toping.', 'Найдите частоту рецессивного гена q.', 'Find the recessive allele frequency q.');
      hint = 'q² = ' + k + ' / 100 000'; sol = 'q² = ' + k + ' / 100 000 = ' + fd(q * q, 4) + ' → q = ' + fd(q, 2);
    } else if (kind === 'p') {
      ans = fd(p, 2); dist = [fd(q, 2), fd(p * p, 4), fd(1 - q * q, 4), fd(2 * p * q, 4)];
      q1 = L(lang, 'Dominant allel chastotasi p ni toping.', 'Найдите частоту доминантного аллеля p.', 'Find the dominant allele frequency p.');
      hint = 'q = √q², p = 1 − q'; sol = 'q² = ' + fd(q * q, 4) + ' → q = ' + fd(q, 2) + '; p = 1 − q = ' + fd(p, 2);
    } else {
      ans = pc(2 * p * q * 100, 2); dist = [pc(q * 100, 2), pc(2 * q * 100, 2), pc(p * p * 100, 2), pc(q * q * 100, 2)];
      q1 = L(lang, 'Geterozigota tashuvchilar (Aa) ulushi necha foiz?', 'Какова доля гетерозиготных носителей (Aa) в %?', 'What percentage are heterozygous carriers (Aa)?');
      hint = 'q = √q²; 2pq'; sol = 'q = ' + fd(q, 2) + ', p = ' + fd(p, 2) + ' → 2pq = 2 × ' + fd(p, 2) + ' × ' + fd(q, 2) + ' = ' + pc(2 * p * q * 100, 2);
    }
    return withMeta(Q(head + q1, ans, dist, hint, 'q² = ' + k + ' / 100 000', sol), { type: 'hw_q', k, kind, ans });
  }

  function g52_2(lang) {
    const qp = pick([1, 2, 3, 4, 5]); const q = qp / 100, p = 1 - q;
    const N = pick([500000, 1000000, 2000000, 4000000, 8000000]);
    const inc = qp * qp; // 10 000 ta kishida
    const sick = Math.round(q * q * N), carr = Math.round(2 * p * q * N);
    const dis = names(pick(REC_DIS), lang);
    const askCarr = Math.random() < 0.6;
    const head = L(lang,
      'Autosoma-retsessiv ' + dis + ' 10 000 kishidan ' + inc + ' tasida uchraydi. Aholisi ' + N.toLocaleString('ru-RU') + ' bo‘lgan shaharda ',
      'Аутосомно-рецессивное заболевание (' + dis + ') встречается у ' + inc + ' из 10 000 человек. В городе с населением ' + N.toLocaleString('ru-RU') + ' ',
      'An autosomal recessive disease (' + dis + ') occurs in ' + inc + ' of 10 000 people. In a city of ' + N.toLocaleString('ru-RU') + ' ');
    const ans = askCarr ? carr : sick;
    const ask = askCarr
      ? L(lang, 'geterozigota tashuvchilar (Aa) soni qancha?', 'сколько гетерозиготных носителей (Aa)?', 'how many heterozygous carriers (Aa) are there?')
      : L(lang, 'kasal (aa) odamlar soni qancha?', 'сколько больных (aa)?', 'how many affected (aa) people are there?');
    const dist = askCarr ? [sick, Math.round(q * N), Math.round(2 * q * N), Math.round(p * p * N)] : [carr, Math.round(q * N), Math.round(q * q * N * 2), Math.round(p * p * N)];
    return withMeta(Q(head + ask, S(ans), dist.filter((x) => x !== ans).map(S), 'q² = ' + inc + ' / 10 000', askCarr ? 'N × 2pq' : 'N × q²',
      'q² = ' + inc + ' / 10 000 = ' + fd(q * q, 4) + ' → q = ' + fd(q, 2) + ', p = ' + fd(p, 2) + '; ' + (askCarr ? '2pq × N = ' + fd(2 * p * q, 4) + ' × ' + N + ' = ' + carr : 'q² × N = ' + fd(q * q, 4) + ' × ' + N + ' = ' + sick)),
      { type: 'hw_city', qp, N, askCarr, ans });
  }

  function g52_3(lang) { // tulkilar (Daminov 223): resessiv son berilgan, dominantlar ichida AA va Aa
    const qp = pick([1, 2, 3, 4, 5]); const q = qp / 100, p = 1 - q;
    const N = pick([10000, 20000, 40000]);
    const aa = Math.round(q * q * N), AA = Math.round(p * p * N), Aa = N - aa - AA;
    const askHet = Math.random() < 0.5;
    const head = L(lang,
      'Hududda ' + N + ' ta tulki ovlandi: ' + (N - aa) + ' tasi malla (dominant), ' + aa + ' tasi oq (retsessiv). Populyatsiya muvozanatda. Malla tulkilar orasida ',
      'В охотничьем районе добыто ' + N + ' лис: ' + (N - aa) + ' рыжих (доминантный признак) и ' + aa + ' белых (рецессивный). Популяция в равновесии. Среди рыжих лис ',
      N + ' foxes were caught: ' + (N - aa) + ' red (dominant) and ' + aa + ' white (recessive). The population is in equilibrium. Among red foxes ');
    const ask = askHet
      ? L(lang, 'nechtasi geterozigotali (Aa)?', 'сколько гетерозиготных (Aa)?', 'how many are heterozygous (Aa)?')
      : L(lang, 'nechtasi gomozigotali (AA)?', 'сколько гомозиготных (AA)?', 'how many are homozygous (AA)?');
    const ans = askHet ? Aa : AA;
    const dist = askHet ? [AA, aa, Math.round(q * N), 2 * Aa] : [Aa, aa, Math.round(p * N), Math.round(p * N * 0.5)];
    return withMeta(Q(head + ask, S(ans), dist.filter((x) => x !== ans && x > 0).map(S), 'q² = ' + aa + ' / ' + N, 'AA = p² · N; Aa = 2pq · N',
      'q² = ' + aa + ' / ' + N + ' = ' + fd(q * q, 4) + ' → q = ' + fd(q, 2) + ', p = ' + fd(p, 2) + '; AA = ' + fd(p * p, 4) + ' × ' + N + ' = ' + AA + '; Aa = ' + fd(2 * p * q, 4) + ' × ' + N + ' = ' + Aa),
      { type: 'hw_foxes', qp, N, askHet, ans });
  }

  function g52_4(lang) { // fenotip foizidan allel va genotip chastotalari (Daminov 226, 230, 238)
    const rec = pick([4, 9, 16, 25, 36, 49, 64]); const q = Math.sqrt(rec) / 10, p = 1 - q;
    const domPheno = Math.random() < 0.4; // dominant fenotip % berilgan (Diego sistemasi)
    const given = domPheno ? 100 - rec : rec;
    const kind = pick(['alleles', 'genos']);
    const head = domPheno
      ? L(lang, 'Populyatsiyada dominant belgili (AA va Aa) shaxslar ' + given + '% ni tashkil etadi (muvozanat). ', 'В популяции особи с доминантным признаком (AA и Aa) составляют ' + given + '% (равновесие). ', 'Individuals with the dominant trait (AA and Aa) make up ' + given + '% of the population (equilibrium). ')
      : L(lang, 'Populyatsiyada retsessiv belgili (aa) shaxslar ' + given + '% ni tashkil etadi (muvozanat). ', 'В популяции особи с рецессивным признаком (aa) составляют ' + given + '% (равновесие). ', 'Individuals with the recessive trait (aa) make up ' + given + '% of the population (equilibrium). ');
    let ans, dist, ask, sol;
    const pp = Math.round(p * 100), qq = Math.round(q * 100);
    if (kind === 'alleles') {
      ans = 'p = ' + pp + '%, q = ' + qq + '%'; dist = ['p = ' + qq + '%, q = ' + pp + '%', 'p = ' + Math.round(p * p * 100) + '%, q = ' + rec + '%', 'p = ' + (100 - rec) + '%, q = ' + rec + '%', 'p = ' + Math.round(p * 50) + '%, q = ' + Math.round(100 - p * 50) + '%'];
      ask = L(lang, 'A va a allellar chastotasini (p va q) toping.', 'Найдите частоты аллелей A и a (p и q).', 'Find allele frequencies A and a (p and q).');
      sol = 'q² = ' + rec + '% = ' + fd(rec / 100, 2) + ' → q = ' + qq + '%, p = 100 − ' + qq + ' = ' + pp + '%';
    } else {
      const AA = Math.round(p * p * 100), Aa = Math.round(2 * p * q * 100);
      ans = AA + ' : ' + Aa + ' : ' + rec; dist = [rec + ' : ' + Aa + ' : ' + AA, pp + ' : ' + qq + ' : ' + rec, AA + ' : ' + (100 - AA - rec + 1) + ' : ' + (rec - 1), Aa + ' : ' + AA + ' : ' + rec];
      ask = L(lang, 'AA : Aa : aa genotiplar chastotasini (%) toping.', 'Найдите частоты генотипов AA : Aa : aa (%).', 'Find genotype frequencies AA : Aa : aa (%).');
      sol = 'q² = ' + rec + '% → q = ' + qq + '%, p = ' + pp + '%; AA = p² = ' + AA + '%, Aa = 2pq = ' + Aa + '%, aa = ' + rec + '%';
    }
    return withMeta(Q(head + ask, ans, dist.filter((x) => x !== ans), domPheno ? 'aa = 100% − dominant fenotip' : 'q² = aa ulushi', 'q = √q²; p = 1 − q', sol), { type: 'hw_pheno', rec, kind, ans });
  }

  // =====================================================================
  // 5.3  KODOMINANTLIK, PENETRANTLIK, SELFING, SKRINING
  // =====================================================================
  function g53_1(lang) { // MN qon guruhi: genotip sonlaridan allel chastotasi (Daminov 219, 231)
    let N, a, b;
    for (let t = 0; t < 400; t++) { N = pick([1000, 2000, 4000]); a = R(5, 70) * N / 100; b = R(5, 70) * N / 100; if (a + b < N && ((N + a - b) * 100) % (2 * N) === 0) break; }
    const mn = N - a - b; const pM = (2 * a + mn) / (2 * N) * 100, pN = 100 - pM;
    const askM = Math.random() < 0.6;
    const head = L(lang,
      'MN qon guruhi (LᴹLᴹ = MM, LᴹLᴺ = MN, LᴺLᴺ = NN, kodominantlik). ' + N + ' kishi tekshirildi: MM — ' + a + ', MN — ' + mn + ', NN — ' + b + '. ',
      'Система групп крови MN (LᴹLᴹ = MM, LᴹLᴺ = MN, LᴺLᴺ = NN, кодоминирование). Обследовано ' + N + ' человек: MM — ' + a + ', MN — ' + mn + ', NN — ' + b + '. ',
      'MN blood group system (LᴹLᴹ = MM, LᴹLᴺ = MN, LᴺLᴺ = NN, codominance). ' + N + ' people tested: MM — ' + a + ', MN — ' + mn + ', NN — ' + b + '. ');
    const ans = pc(askM ? pM : pN, 2).replace(',00', '');
    const ask = askM ? L(lang, 'Lᴹ allelining chastotasi necha foiz?', 'Какова частота аллеля Lᴹ (%)?', 'What is the frequency of allele Lᴹ (%)?') : L(lang, 'Lᴺ allelining chastotasi necha foiz?', 'Какова частота аллеля Lᴺ (%)?', 'What is the frequency of allele Lᴺ (%)?');
    const cl = (x) => pc(x, 2).replace(',00', '');
    const dist = [cl(askM ? pN : pM), cl(a / N * 100), cl(mn / N * 100), cl((a + mn) / N * 100), cl(b / N * 100)];
    const num = askM ? '(2 × ' + a + ' + ' + mn + ')' : '(2 × ' + b + ' + ' + mn + ')';
    return withMeta(Q(head + ask, ans, dist.filter((x) => x !== ans), 'Har bir kishida 2 ta allel: jami 2N', 'f = (2 · homozigota + MN) / 2N',
      'f = ' + num + ' / (2 × ' + N + ') = ' + ans), { type: 'mn', N, a, mn, b, askM, ans });
  }

  const PEN = [[20, 5], [25, 4], [30, 10], [40, 10], [50, 8], [60, 5], [80, 5], [50, 4], [60, 10], [20, 10]]; // [penetrantlik %, genotip chastotasi 100000 da]
  function g53_2(lang) { // penetrantlik + dominant kasallik (Daminov 220)
    const [pen, g] = pick(PEN); const k = g * pen / 100;
    const dis = pick([['retinoblastoma', 'ретинобластома', 'retinoblastoma'], ['Marfan sindromi', 'синдром Марфана', 'Marfan syndrome'], ['neyrofibromatoz', 'нейрофиброматоз', 'neurofibromatosis']]);
    const askAllele = Math.random() < 0.4;
    const head = L(lang,
      'Autosoma-dominant ' + names(dis, lang) + ' (penetrantligi ' + pen + '%) aholining har 100 000 kishisidan ' + fd(k, 2) + ' tasida namoyon bo‘ladi. ',
      'Аутосомно-доминантное заболевание (' + names(dis, lang) + ', пенетрантность ' + pen + '%) проявляется у ' + fd(k, 2) + ' из 100 000 человек. ',
      'An autosomal dominant disease (' + names(dis, lang) + ', penetrance ' + pen + '%) appears in ' + fd(k, 2) + ' of 100 000 people. ');
    let ans, dist, ask, sol;
    if (!askAllele) {
      ans = S(g); dist = [S(k), S(Math.round(k * pen / 10) / 10 || k + 1), S(g * 2), S(Math.round(100000 * pen / 100 / 10))];
      ask = L(lang, 'Gen tashuvchilar (AA yoki Aa) 100 000 kishida nechta bo‘ladi?', 'Сколько носителей гена (AA или Aa) приходится на 100 000 человек?', 'How many gene carriers (AA or Aa) are there per 100 000 people?');
      sol = 'Tashuvchilar = kasallar / penetrantlik = ' + fd(k, 2) + ' / ' + fd(pen / 100, 2) + ' = ' + g;
    } else {
      ans = fd(g / 2, 2) + ' · 10⁻⁵'; dist = [fd(g, 2) + ' · 10⁻⁵', fd(k / 2, 2) + ' · 10⁻⁵', fd(k, 2) + ' · 10⁻⁵', fd(g * 2, 2) + ' · 10⁻⁵'];
      ask = L(lang, 'Kasallik genining (A) chastotasi q ni toping (kam uchraydigan gen: tashuvchilar ≈ 2q).', 'Найдите частоту гена (A) q (редкий ген: носители ≈ 2q).', 'Find the frequency q of the gene (A) (rare gene: carriers ≈ 2q).');
      sol = 'Tashuvchilar = ' + fd(k, 2) + ' / ' + fd(pen / 100, 2) + ' = ' + g + ' / 100 000 ≈ 2q → q = ' + fd(g / 2, 2) + ' · 10⁻⁵';
    }
    return withMeta(Q(head + ask, ans, dist.filter((x) => x !== ans), 'Kasallar = tashuvchilar × penetrantlik', 'Tashuvchilar = kasallar / penetrantlik', sol), { type: 'pen_pop', pen, g, k, askAllele, ans });
  }

  function g53_3(lang) { // o'z-o'zidan changlanish: geterozigotalik (Daminov 227)
    const n = R(2, 5); const het = 100 / Math.pow(2, n), hom = 100 - het;
    const askHet = Math.random() < 0.5;
    const head = L(lang,
      'Boshlang‘ich o‘simlik geterozigota (Aa), faqat o‘z-o‘zidan changlanadi. ',
      'Исходное растение гетерозиготно (Aa), размножается только самоопылением. ',
      'The founder plant is heterozygous (Aa) and reproduces only by self-pollination. ');
    const ask = askHet
      ? L(lang, 'F' + n + ' avlodda geterozigotalar (Aa) necha foiz?', 'Сколько процентов гетерозигот (Aa) в поколении F' + n + '?', 'What percentage are heterozygous (Aa) in generation F' + n + '?')
      : L(lang, 'F' + n + ' avlodda gomozigotalar (AA + aa) necha foiz?', 'Сколько процентов гомозигот (AA + aa) в поколении F' + n + '?', 'What percentage are homozygous (AA + aa) in generation F' + n + '?');
    const cl = (x) => fd(x, 4) + '%';
    const ans = cl(askHet ? het : hom);
    const dist = askHet ? [cl(100 / Math.pow(2, n - 1)), cl(100 / Math.pow(2, n + 1)), cl(hom), cl(100 / n)] : [cl(het), cl(100 - 100 / Math.pow(2, n - 1)), cl(100 - 100 / Math.pow(2, n + 1)), cl(50)];
    return withMeta(Q(head + ask, ans, dist.filter((x) => x !== ans), 'Har avlodda Aa ulushi 2 marta kamayadi', 'Aa = 100% / 2ⁿ',
      'Aa(F' + n + ') = 100% / 2^' + n + ' = ' + cl(het) + '; AA + aa = ' + cl(hom)), { type: 'selfing', n, askHet, ans });
  }

  function g53_4(lang) { // skrining: tanlanmadan 1 mln ga ko'chirish (Daminov 233)
    const Sz = pick([100000, 125000, 200000, 250000, 500000]); const mult = 1000000 / Sz; const c = R(2, 12); const per = c * mult;
    const head = L(lang,
      'Tibbiy ko‘rikda ' + Sz.toLocaleString('ru-RU') + ' kishidan autosoma-retsessiv kasallik bilan ' + c + ' ta bemor aniqlandi. ',
      'При медосмотре ' + Sz.toLocaleString('ru-RU') + ' человек выявлено ' + c + ' больных аутосомно-рецессивным заболеванием. ',
      'A medical screening of ' + Sz.toLocaleString('ru-RU') + ' people found ' + c + ' patients with an autosomal recessive disease. ');
    const ask = L(lang, '1 000 000 aholiga nisbatan bemorlar soni (kutiladigan) nechta?', 'Сколько больных ожидается на 1 000 000 населения?', 'How many patients are expected per 1 000 000 people?');
    return withMeta(Q(head + ask, S(per), [per * 2, c, Math.round(per / 2), per + c * 10].filter((x) => x !== per && x > 0).map(S), 'Nisbat: 1 000 000 / tekshirilgan', 'Bemorlar × (1 000 000 / tekshirilgan)',
      per + ' = ' + c + ' × (1 000 000 / ' + Sz + ') = ' + c + ' × ' + mult), { type: 'screen', Sz, c, ans: S(per) });
  }

  // =====================================================================
  // 7.1  EGIZAKLAR USULI (XOLSINGER)
  // =====================================================================
  const TWIN_REAL = [ // Daminov 239–242: [uz, ru, en, BE %, IE %]
    ['tutqanoq', 'эпилепсия', 'epilepsy', 67, 3], ['revmatizm', 'ревматизм', 'rheumatism', 20.3, 6.1], ['qizamiq', 'корь', 'measles', 98, 94],
    ['g‘ilay ko‘z', 'косоглазие', 'strabismus', 32, 3], ['sil', 'туберкулёз', 'tuberculosis', 37, 15], ['quyon lab', 'заячья губа', 'cleft lip', 33, 5],
    ['ko‘k yo‘tal', 'коклюш', 'whooping cough', 97, 93], ['poliomielit', 'полиомиелит', 'poliomyelitis', 36, 6], ['bronxial astma', 'бронхиальная астма', 'bronchial asthma', 19, 4.8],
    ['paratit', 'эпидемический паротит', 'mumps', 82, 74], ['gipertoniya', 'гипертония', 'hypertension', 26.2, 10], ['tepki', 'косолапость', 'clubfoot', 50, 38]];
  const holz = (be, ie) => (be - ie) / (100 - ie) * 100;
  function twinRow() {
    if (Math.random() < 0.6) return pick(TWIN_REAL);
    const ie = pick([2, 4, 5, 8, 10, 12, 15, 20, 25]); const be = Math.min(99, ie + R(5, 60));
    return ['kasallik', 'заболевание', 'disease', be, ie];
  }
  function t71_1(lang) {
    const r = twinRow(); const be = r[3], ie = r[4]; const H = holz(be, ie); const env = 100 - H;
    const askEnv = Math.random() < 0.4;
    const dis = r[0] === 'kasallik' ? L(lang, 'belgi', 'признак', 'trait') : names(r, lang);
    const head = L(lang,
      'Monozigota egizaklarda ' + dis + ' bo‘yicha konkordantlik ' + fd(be, 1) + '%, dizigota egizaklarda ' + fd(ie, 1) + '%. ',
      'Конкордантность по признаку «' + dis + '» у монозиготных близнецов — ' + fd(be, 1) + '%, у дизиготных — ' + fd(ie, 1) + '%. ',
      'Concordance for ' + dis + ' is ' + fd(be, 1) + '% in monozygotic and ' + fd(ie, 1) + '% in dizygotic twins. ');
    const ask = askEnv
      ? L(lang, 'Belgining necha foizi muhitga bog‘liq (Xolsinger formulasi)?', 'Какой процент признака зависит от среды (формула Хольцингера)?', 'What percentage depends on environment (Holzinger formula)?')
      : L(lang, 'Belgining necha foizi irsiyatga bog‘liq (Xolsinger formulasi)?', 'Какой процент признака зависит от наследственности (формула Хольцингера)?', 'What percentage is hereditary (Holzinger formula)?');
    const ans = pc(askEnv ? env : H, 1);
    const dist = askEnv ? [pc(H, 1), pc(be - ie, 1), pc((be - ie) / be * 100, 1), pc(100 - (be - ie), 1)] : [pc(env, 1), pc(be - ie, 1), pc((be - ie) / be * 100, 1), pc(be / ie, 1)];
    return withMeta(Q(head + ask, ans, dist.filter((x) => x !== ans), 'H = (BE − IE) / (100 − IE) × 100', 'Muhit = 100% − H',
      'H = (' + fd(be, 1) + ' − ' + fd(ie, 1) + ') / (100 − ' + fd(ie, 1) + ') × 100 = ' + pc(H, 1) + '; muhit = 100 − ' + fd(H, 1) + ' = ' + pc(env, 1)), { type: 'holz', be, ie, askEnv, ans });
  }
  function t71_2(lang) { // eng irsiy belgi qaysi
    const pool = shuffle(TWIN_REAL).slice(0, 4); const hs = pool.map((r) => holz(r[3], r[4]));
    const askMax = Math.random() < 0.6; const idx = hs.indexOf(askMax ? Math.max.apply(null, hs) : Math.min.apply(null, hs));
    const rows = pool.map((r) => names(r, lang) + ': BE ' + fd(r[3], 1) + '%, IE ' + fd(r[4], 1) + '%').join('; ');
    const head = L(lang, 'Egizaklarda konkordantlik (BE — monozigota, IE — dizigota): ' + rows + '. ', 'Конкордантность у близнецов (МЗ — монозиготные, ДЗ — дизиготные): ' + pool.map((r) => names(r, lang) + ': МЗ ' + fd(r[3], 1) + '%, ДЗ ' + fd(r[4], 1) + '%').join('; ') + '. ', 'Twin concordance (MZ, DZ): ' + pool.map((r) => names(r, lang) + ': MZ ' + fd(r[3], 1) + '%, DZ ' + fd(r[4], 1) + '%').join('; ') + '. ');
    const ask = askMax ? L(lang, 'Qaysi belgi eng ko‘p irsiyatga bog‘liq?', 'Какой признак сильнее всего зависит от наследственности?', 'Which trait is the most hereditary?') : L(lang, 'Qaysi belgi eng ko‘p muhitga bog‘liq?', 'Какой признак сильнее всего зависит от среды?', 'Which trait depends most on environment?');
    return withMeta(Q(head + ask, names(pool[idx], lang), pool.filter((r, i) => i !== idx).map((r) => names(r, lang)), 'Har biri uchun H ni hisoblang', 'H = (BE − IE) / (100 − IE) × 100',
      pool.map((r, i) => names(r, lang) + ': H = ' + pc(hs[i], 1)).join('; ')), { type: 'holz_cmp', hs, idx, askMax });
  }
  function t71_3(lang) { // BE ni topish
    let ie, H, be;
    for (let t = 0; t < 300; t++) { ie = pick([5, 10, 20, 25, 40, 50]); H = pick([20, 40, 50, 60, 80]); be = ie + H * (100 - ie) / 100; if (Number.isInteger(be) && be < 100) break; }
    const head = L(lang, 'Belgining irsiyatga bog‘liqligi H = ' + H + '%, dizigota egizaklarda konkordantlik ' + ie + '%. ', 'Доля наследственности признака H = ' + H + '%, конкордантность у дизиготных близнецов ' + ie + '%. ', 'Heritability H = ' + H + '%, concordance in dizygotic twins ' + ie + '%. ');
    const ask = L(lang, 'Monozigota egizaklardagi konkordantlik (BE) necha foiz?', 'Какова конкордантность у монозиготных близнецов (МЗ), %?', 'What is the concordance in monozygotic twins (MZ), %?');
    const ans = be + '%';
    return withMeta(Q(head + ask, ans, [(be + 10) + '%', (be - 10 > 0 ? be - 10 : be + 20) + '%', (ie + H) + '%', H + '%'].filter((x) => x !== ans), 'BE = IE + H · (100 − IE) / 100', 'H/100 × (100 − IE) ni qo‘shing',
      'BE = ' + ie + ' + ' + H + ' × (100 − ' + ie + ') / 100 = ' + be + '%'), { type: 'holz_rev', ie, H, be });
  }

  // =====================================================================
  // 7.2  VARIATSION STATISTIKA
  // =====================================================================
  const TRAITS = [['bo‘y (sm)', 'рост (см)', 'height (cm)', 160, 188], ['vazn (kg)', 'масса (кг)', 'weight (kg)', 48, 80], ['yangi tug‘ilgan chaqaloq vazni (g)', 'масса новорождённого (г)', 'newborn weight (g)', 2800, 4100]];
  function seriesWithMean(n, lo, hi) { // yig'indisi n ga bo'linadigan qator
    const a = []; for (let i = 0; i < n - 1; i++) a.push(R(lo, hi));
    let s = a.reduce((x, y) => x + y, 0); let last = lo; for (let v = lo; v <= hi; v++) if ((s + v) % n === 0) { last = v; if (Math.random() < 0.4) break; }
    a.push(last); return a;
  }
  function t72_1(lang) {
    const tr = pick(TRAITS); const n = R(5, 8); const a = seriesWithMean(n, tr[3], tr[4]); const sum = a.reduce((x, y) => x + y, 0); const m = sum / n;
    const head = L(lang, n + ' ta talabaning ' + tr[0] + ': ' + a.join(', ') + '. ', 'Показатель «' + tr[1] + '» у ' + n + ' студентов: ' + a.join(', ') + '. ', n + ' students — ' + tr[2] + ': ' + a.join(', ') + '. ');
    const ask = L(lang, 'O‘rtacha qiymatni (M) toping.', 'Найдите среднее значение (M).', 'Find the mean (M).');
    const ans = fd(m, 2);
    const sorted = a.slice().sort((x, y) => x - y); const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    return withMeta(Q(head + ask, ans, [fd(m + 1, 2), fd(m - 2, 2), fd(median === m ? m + 3 : median, 2), fd((Math.max.apply(null, a) + Math.min.apply(null, a)) / 2 === m ? m + 4 : (Math.max.apply(null, a) + Math.min.apply(null, a)) / 2, 2)].filter((x) => x !== ans), 'M = Σv / n', 'Barcha qiymatlarni qo‘shing va n ga bo‘ling',
      'Σv = ' + sum + '; n = ' + n + ' → M = ' + sum + ' / ' + n + ' = ' + ans), { type: 'mean', a, ans });
  }
  function t72_2(lang) {
    const tr = pick(TRAITS); const n = R(6, 9); const a = []; for (let i = 0; i < n; i++) a.push(R(tr[3], tr[4]));
    const mx = Math.max.apply(null, a), mn = Math.min.apply(null, a); if (mx === mn) a.push(mx + 5);
    const MX = Math.max.apply(null, a), MN = Math.min.apply(null, a); const amp = MX - MN;
    const head = L(lang, tr[0] + ' bo‘yicha qator: ' + a.join(', ') + '. ', 'Ряд по показателю «' + tr[1] + '»: ' + a.join(', ') + '. ', 'Series for ' + tr[2] + ': ' + a.join(', ') + '. ');
    const ask = L(lang, 'Variatsion qator amplitudasi (lim: max − min) nimaga teng?', 'Чему равна амплитуда вариационного ряда (max − min)?', 'What is the amplitude of the variation series (max − min)?');
    const ans = S(amp);
    return withMeta(Q(head + ask, ans, [MX, MN, MX + MN, amp + 1, amp * 2].filter((x) => x !== amp).map(S), 'Eng katta va eng kichik qiymatni toping', 'amplituda = max − min', 'max = ' + MX + ', min = ' + MN + ' → ' + MX + ' − ' + MN + ' = ' + amp), { type: 'amp', a: a.slice(), ans });
  }
  function t72_3(lang) { // vaznli o'rtacha: variatsion qator (v, p)
    let v0, vs, ps, n, sum;
    for (let t = 0; t < 500; t++) {
      v0 = R(10, 60); const k = R(3, 5); vs = []; ps = []; for (let i = 0; i < k; i++) { vs.push(v0 + i); ps.push(R(1, 9)); }
      n = ps.reduce((x, y) => x + y, 0); sum = vs.reduce((x, v, i) => x + v * ps[i], 0); if (sum % n === 0) break;
    }
    const m = sum / n;
    const head = L(lang, 'Variatsion qator: variantalar (v) — ' + vs.join(', ') + '; chastotalar (p) — ' + ps.join(', ') + '. ', 'Вариационный ряд: варианты (v) — ' + vs.join(', ') + '; частоты (p) — ' + ps.join(', ') + '. ', 'Variation series: values (v) — ' + vs.join(', ') + '; frequencies (p) — ' + ps.join(', ') + '. ');
    const ask = L(lang, 'O‘rtacha qiymat M = Σ(v·p)/n ni toping.', 'Найдите среднее M = Σ(v·p)/n.', 'Find the mean M = Σ(v·p)/n.');
    const plain = vs.reduce((x, y) => x + y, 0) / vs.length;
    const ans = S(m);
    return withMeta(Q(head + ask, ans, [fd(plain, 2) === ans ? m + 1 : fd(plain, 2), m + 1, m - 1, Math.round(sum / vs.length)].map(S).filter((x) => x !== ans), 'n = Σp; Σ(v · p)', 'Har bir v ni o‘z p siga ko‘paytiring',
      'n = ' + ps.join(' + ') + ' = ' + n + '; Σ(v·p) = ' + vs.map((v, i) => v + '×' + ps[i]).join(' + ') + ' = ' + sum + ' → M = ' + sum + ' / ' + n + ' = ' + m), { type: 'wmean', vs, ps, ans });
  }
  function t72_4(lang) {
    const n = pick([7, 9, 11]); const a = []; const base = R(3, 8) * 10; for (let i = 0; i < n; i++) a.push(base + R(0, 6));
    const modeV = pick(a); let cnt = a.filter((x) => x === modeV).length; if (cnt < 2) { a[0] = modeV; a[1] = modeV; }
    const freq = {}; a.forEach((x) => { freq[x] = (freq[x] || 0) + 1; }); const mxf = Math.max.apply(null, Object.keys(freq).map((k) => freq[k]));
    const modes = Object.keys(freq).filter((k) => freq[k] === mxf).map(Number);
    const sorted = a.slice().sort((x, y) => x - y); const median = sorted[(n - 1) / 2];
    const askMode = modes.length === 1 && Math.random() < 0.5;
    const head = L(lang, 'Qator: ' + shuffle(a).join(', ') + '. ', 'Ряд: ' + shuffle(a).join(', ') + '. ', 'Series: ' + shuffle(a).join(', ') + '. ');
    const ask = askMode ? L(lang, 'Moda (eng ko‘p uchraydigan variant) nimaga teng?', 'Чему равна мода (наиболее частое значение)?', 'What is the mode (most frequent value)?') : L(lang, 'Mediana (tartiblangan qatorning o‘rtasidagi qiymat) nimaga teng?', 'Чему равна медиана (середина упорядоченного ряда)?', 'What is the median (middle of the ordered series)?');
    const ans = S(askMode ? modes[0] : median);
    const dist = askMode ? [median, sorted[0], sorted[n - 1], Math.round(a.reduce((x, y) => x + y, 0) / n)] : [modes[0], sorted[0], sorted[n - 1], Math.round(a.reduce((x, y) => x + y, 0) / n)];
    return withMeta(Q(head + ask, ans, dist.map(S).filter((x) => x !== ans), askMode ? 'Qaysi son ko‘p marta takrorlangan?' : 'Avval o‘sish tartibida joylang', askMode ? 'Chastotalarni sanang' : 'O‘rtadagi (' + ((n + 1) / 2) + '-chi) qiymat', 'Tartiblangan: ' + sorted.join(', ') + (askMode ? ' → moda = ' + ans : ' → mediana = ' + ans)), { type: askMode ? 'mode' : 'median', a: a.slice(), ans });
  }

  // =====================================================================
  // 7.3  SHAJARA (GENEALOGIK) USULI
  // =====================================================================
  const INH = {
    ad: TT('Autosoma-dominant', 'Аутосомно-доминантное', 'Autosomal dominant'),
    ar: TT('Autosoma-retsessiv', 'Аутосомно-рецессивное', 'Autosomal recessive'),
    xr: TT('X-xromosomaga birikkan retsessiv', 'Сцепленное с X-хромосомой рецессивное', 'X-linked recessive'),
    xd: TT('X-xromosomaga birikkan dominant', 'Сцепленное с X-хромосомой доминантное', 'X-linked dominant'),
    y: TT('Y-xromosomaga birikkan (golandrik)', 'Y-сцепленное (голандрическое)', 'Y-linked (holandric)')
  };
  const PED = {
    ad: TT('Belgi har bir avlodda uchraydi; kasal ota-onadan sog‘lom bola ham tug‘ilgan; o‘g‘il va qizlar teng kasallanadi; kasal ota o‘g‘liga ham, qiziga ham beradi.',
      'Признак встречается в каждом поколении; у больных родителей есть здоровые дети; мальчики и девочки болеют одинаково; больной отец передаёт признак и сыновьям, и дочерям.',
      'The trait appears in every generation; affected parents also have healthy children; sons and daughters are equally affected; an affected father passes it to both sons and daughters.'),
    ar: TT('Sog‘lom ota-onadan kasal bola tug‘ilgan; belgi avlodlarni «sakrab» o‘tadi; o‘g‘il va qizlar teng kasallanadi; qarindosh nikohlarda ko‘proq uchraydi.',
      'У здоровых родителей родился больной ребёнок; признак «перескакивает» через поколения; мальчики и девочки болеют одинаково; чаще при родственных браках.',
      'Healthy parents have an affected child; the trait skips generations; sons and daughters are equally affected; more common in consanguineous marriages.'),
    xr: TT('Belgi asosan erkaklarda uchraydi; sog‘lom ona (tashuvchi) o‘g‘illariga beradi; kasal otadan o‘g‘ilga o‘tmaydi; kasal ota qizlari orqali nevaralariga o‘tadi.',
      'Признак встречается преимущественно у мужчин; здоровая мать-носитель передаёт его сыновьям; от больного отца сыну не передаётся; через дочерей передаётся внукам.',
      'The trait occurs mainly in males; a healthy carrier mother passes it to sons; it is never passed from father to son; it reaches grandsons through daughters.'),
    xd: TT('Kasal ota barcha qizlariga beradi, o‘g‘illariga bermaydi; kasal ona bolalarining yarmiga beradi; ayollar erkaklarga qaraganda ko‘proq kasallanadi.',
      'Больной отец передаёт признак всем дочерям и ни одному сыну; больная мать — половине детей; женщины болеют чаще мужчин.',
      'An affected father passes it to all daughters and no sons; an affected mother to half of the children; females are affected more often than males.'),
    y: TT('Belgi faqat erkaklarda uchraydi; kasal ota barcha o‘g‘illariga beradi; qizlarda belgi yo‘q va ular nevaralarga bermaydi.',
      'Признак только у мужчин; больной отец передаёт его всем сыновьям; у дочерей признака нет и внукам они его не передают.',
      'The trait occurs only in males; an affected father passes it to all sons; daughters are never affected and do not pass it on.')
  };
  function t73_1(lang) {
    const key = pick(Object.keys(PED)); const others = shuffle(Object.keys(INH).filter((k) => k !== key)).slice(0, 3);
    const head = L(lang, 'Shajarani tahlil qilishda quyidagilar aniqlandi: ', 'При анализе родословной установлено: ', 'Pedigree analysis shows: ');
    const ask = L(lang, ' Belgi qanday tipda irsiylanadi?', ' Каков тип наследования признака?', ' What is the mode of inheritance?');
    return withMeta(Q(head + names(PED[key], lang) + ask, names(INH[key], lang), others.map((k) => names(INH[k], lang)), 'Belgi jinsga bog‘liqmi? Avlodlarda qanday o‘tadi?', 'Kasal ota → o‘g‘il / qiz; sog‘lom ota-onadan kasal bola',
      names(INH[key], lang)), { type: 'ped_type', key, ans: names(INH[key], lang) });
  }
  function t73_2(lang) { // oddiy xavf hisoblari
    const V = [
      { id: 'ar_next', uz: 'Ikkala ota-ona sog‘lom, lekin ularning bitta farzandi autosoma-retsessiv kasallik bilan tug‘ilgan. Keyingi bola kasal bo‘lish ehtimoli necha foiz?', ru: 'Оба родителя здоровы, но у них родился ребёнок с аутосомно-рецессивным заболеванием. Какова вероятность (%) рождения следующего больного ребёнка?', en: 'Both parents are healthy but have a child with an autosomal recessive disease. What is the probability (%) that the next child is affected?', ans: '25%', d: ['50%', '75%', '12,5%', '0%'], sol: 'Ota-ona Aa × Aa → aa = 1/4 = 25%' },
      { id: 'ar_carrier', uz: 'Sog‘lom ota-onaning kasal (aa) farzandi bor. Ularning sog‘lom farzandi geterozigota (Aa) tashuvchi bo‘lish ehtimoli qancha?', ru: 'У здоровых родителей есть больной (aa) ребёнок. Какова вероятность, что их здоровый ребёнок — гетерозиготный носитель (Aa)?', en: 'Healthy parents have an affected (aa) child. What is the probability that their healthy child is a heterozygous carrier (Aa)?', ans: '2/3', d: ['1/2', '1/3', '1/4', '3/4'], sol: 'Aa × Aa → AA : 2 Aa : aa; sog‘lom bolalar: 1 AA + 2 Aa → 2/3' },
      { id: 'ad_next', uz: 'Otasi kasal (Aa), onasi sog‘lom (aa) bo‘lgan oilada autosoma-dominant kasallikning bolada namoyon bo‘lish ehtimoli necha foiz?', ru: 'Отец болен (Aa), мать здорова (aa). Вероятность (%) проявления аутосомно-доминантного заболевания у ребёнка?', en: 'Father is affected (Aa), mother healthy (aa). Probability (%) that a child shows the autosomal dominant disease?', ans: '50%', d: ['25%', '75%', '100%', '0%'], sol: 'Aa × aa → 1 Aa : 1 aa → 50%' },
      { id: 'xr_all', uz: 'Ona gemofiliya geni tashuvchisi (XᴴXʰ), ota sog‘lom (XᴴY). Kasal bola (XʰY) tug‘ilish ehtimoli barcha bolalar orasida necha foiz?', ru: 'Мать — носительница гемофилии (XᴴXʰ), отец здоров (XᴴY). Вероятность (%) рождения больного ребёнка (XʰY) среди всех детей?', en: 'Mother is a hemophilia carrier (XᴴXʰ), father healthy (XᴴY). Probability (%) of an affected child (XʰY) among all children?', ans: '25%', d: ['50%', '12,5%', '75%', '100%'], sol: 'XᴴXʰ × XᴴY → XʰY = 1/4 = 25%' },
      { id: 'xr_sons', uz: 'Ona gemofiliya geni tashuvchisi (XᴴXʰ), ota sog‘lom (XᴴY). O‘g‘il bolalarning necha foizi kasal bo‘ladi?', ru: 'Мать — носительница гемофилии (XᴴXʰ), отец здоров (XᴴY). Какой процент сыновей будет болен?', en: 'Mother is a hemophilia carrier (XᴴXʰ), father healthy (XᴴY). What percentage of sons will be affected?', ans: '50%', d: ['25%', '100%', '0%', '75%'], sol: 'O‘g‘illar: XᴴY va XʰY = 1 : 1 → 50%' },
      { id: 'xr_father', uz: 'Daltonik ota (XᵈY) va sog‘lom gomozigota ona (XᴰXᴰ). Qizlarining necha foizi daltonizm tashuvchisi bo‘ladi?', ru: 'Отец — дальтоник (XᵈY), мать здорова и гомозиготна (XᴰXᴰ). Какой процент дочерей будут носительницами дальтонизма?', en: 'Father is colour-blind (XᵈY), mother healthy homozygous (XᴰXᴰ). What percentage of daughters are carriers?', ans: '100%', d: ['50%', '25%', '0%', '75%'], sol: 'Qizlar otadan Xᵈ, onadan Xᴰ oladi → barchasi XᴰXᵈ' },
      { id: 'xd_sons', uz: 'Kasal ota (XᴬY), sog‘lom ona (XᵃXᵃ), X-dominant belgi. O‘g‘illarining necha foizi kasal bo‘ladi?', ru: 'Отец болен (XᴬY), мать здорова (XᵃXᵃ), признак X-доминантный. Какой процент сыновей будет болен?', en: 'Affected father (XᴬY), healthy mother (XᵃXᵃ), X-linked dominant trait. What percentage of sons will be affected?', ans: '0%', d: ['50%', '100%', '25%', '75%'], sol: 'O‘g‘il Y ni otadan, Xᵃ ni onadan oladi → hammasi sog‘lom' },
      { id: 'y_sons', uz: 'Y-xromosomaga birikkan (golandrik) belgisi bor ota. Uning o‘g‘illarining necha foizida belgi bo‘ladi?', ru: 'У отца Y-сцепленный (голандрический) признак. У какого процента сыновей будет этот признак?', en: 'A father has a Y-linked (holandric) trait. What percentage of his sons will have it?', ans: '100%', d: ['50%', '25%', '0%', '75%'], sol: 'Y xromosoma otadan barcha o‘g‘illarga o‘tadi' }
    ];
    const v = pick(V);
    return withMeta(Q(L(lang, v.uz, v.ru, v.en), v.ans, v.d, 'Ota-ona genotipini yozing', 'Pennet katagidan foydalaning', v.sol), { type: 'ped_risk', id: v.id, ans: v.ans });
  }
  function t73_3(lang) { // murakkab xavf: 2/3 · (1/c) · 1/4
    const c = pick([20, 25, 30, 40, 50, 60, 100]); const den = 6 * c;
    const head = L(lang,
      'Autosoma-retsessiv kasallik bilan kasallangan bolaning sog‘lom opasi populyatsiyada tashuvchilar chastotasi 1 : ' + c + ' bo‘lgan odamga turmushga chiqdi. ',
      'Здоровая сестра больного аутосомно-рецессивным заболеванием вышла замуж за человека из популяции, где частота носителей 1 : ' + c + '. ',
      'The healthy sister of a patient with an autosomal recessive disease marries a person from a population with carrier frequency 1 : ' + c + '. ');
    const ask = L(lang, 'Ularning kasal bolasi bo‘lish ehtimoli qancha?', 'Какова вероятность рождения у них больного ребёнка?', 'What is the probability that they have an affected child?');
    const ans = '1/' + den;
    return withMeta(Q(head + ask, ans, ['1/' + (4 * c), '1/' + (3 * c), '1/' + (2 * c), '1/' + (12 * c), '1/' + (8 * c)].filter((x) => x !== ans), 'P = P(opa tashuvchi) × P(er tashuvchi) × 1/4', 'Opa tashuvchi bo‘lish ehtimoli 2/3',
      'P = 2/3 × 1/' + c + ' × 1/4 = 2 / (3 · ' + c + ' · 4) = 1/' + den), { type: 'ped_compound', c, ans });
  }

  // =====================================================================
  // 7.4  QON GURUHI + JINSGA BIRIKKAN BELGI (aralash, Daminov 98, 106)
  // =====================================================================
  const ABO = { 'IAIA': 'A', 'IAi': 'A', 'IBIB': 'B', 'IBi': 'B', 'IAIB': 'AB', 'ii': 'O' };
  const ABO_GR = { O: 'I', A: 'II', B: 'III', AB: 'IV' };
  const abo2 = (g) => (g === 'ii' ? ['i', 'i'] : g === 'IAIB' ? ['IA', 'IB'] : g.match(/I[AB]|i/g));
  function aboDist(m, f) { // fenotip -> ehtimollik (x/4)
    const cnt = { O: 0, A: 0, B: 0, AB: 0 };
    abo2(m).forEach((x) => abo2(f).forEach((y) => { const g = [x, y].sort().join(''); const gg = g === 'IAIB' ? 'IAIB' : g === 'IAi' ? 'IAi' : g === 'IBi' ? 'IBi' : g === 'IAIA' ? 'IAIA' : g === 'IBIB' ? 'IBIB' : 'ii'; cnt[ABO[gg]]++; }));
    return cnt;
  }
  function xDist(fatherSick) { // 4 ta kombinatsiya: [sinf nomi, soni]
    return fatherSick
      ? { girl_sick: 1, girl_healthy: 1, boy_sick: 1, boy_healthy: 1 }
      : { girl_sick: 0, girl_healthy: 2, boy_sick: 1, boy_healthy: 1 };
  }
  const XLAB = {
    girl_sick: TT('kasal qiz', 'больная девочка', 'affected girl'), girl_healthy: TT('sog‘lom qiz', 'здоровая девочка', 'healthy girl'),
    boy_sick: TT('kasal o‘g‘il', 'больной мальчик', 'affected boy'), boy_healthy: TT('sog‘lom o‘g‘il', 'здоровый мальчик', 'healthy boy')
  };
  const GLAB = (g, lang) => L(lang, g + ' (' + ABO_GR[g] + ') qon guruhli', 'с группой крови ' + ABO_GR[g] + ' (' + g + ')', 'with blood group ' + ABO_GR[g] + ' (' + g + ')');
  const GENO_TXT = { 'IAIA': 'IᴬIᴬ', 'IAi': 'Iᴬi', 'IBIB': 'IᴮIᴮ', 'IBi': 'Iᴮi', 'IAIB': 'IᴬIᴮ', 'ii': 'ii' };
  function t74_gen() {
    for (let t = 0; t < 200; t++) {
      const m = pick(Object.keys(ABO)), f = pick(Object.keys(ABO)); const fatherSick = Math.random() < 0.3;
      const bd = aboDist(m, f); const xd = xDist(fatherSick);
      const bg = pick(Object.keys(bd).filter((k) => bd[k] > 0)); const xc = pick(Object.keys(xd).filter((k) => xd[k] > 0));
      const num = bd[bg] * xd[xc]; const den = 16;
      if (num > 0) return { m, f, fatherSick, bg, xc, num, den, bd, xd };
    }
    return null;
  }
  function t74_1(lang) {
    const s = t74_gen(); const trait = pick([['daltonizm', 'дальтонизм', 'colour blindness', 'D'], ['gemofiliya', 'гемофилия', 'haemophilia', 'H']]); const T = names(trait, lang); const L0 = trait[3];
    const mom = 'X' + L0 + 'X' + L0.toLowerCase(), dad = s.fatherSick ? 'X' + L0.toLowerCase() + 'Y' : 'X' + L0 + 'Y';
    const head = L(lang,
      'Ona: ' + ABO_GR[ABO[s.m]] + ' qon guruhi (' + GENO_TXT[s.m] + '), ' + T + ' tashuvchisi (' + mom + '). Ota: ' + ABO_GR[ABO[s.f]] + ' qon guruhi (' + GENO_TXT[s.f] + '), ' + (s.fatherSick ? 'kasal' : 'sog‘lom') + ' (' + dad + '). ',
      'Мать: группа крови ' + ABO_GR[ABO[s.m]] + ' (' + GENO_TXT[s.m] + '), носительница (' + T + ', ' + mom + '). Отец: группа крови ' + ABO_GR[ABO[s.f]] + ' (' + GENO_TXT[s.f] + '), ' + (s.fatherSick ? 'болен' : 'здоров') + ' (' + dad + '). ',
      'Mother: blood group ' + ABO_GR[ABO[s.m]] + ' (' + GENO_TXT[s.m] + '), carrier (' + T + ', ' + mom + '). Father: blood group ' + ABO_GR[ABO[s.f]] + ' (' + GENO_TXT[s.f] + '), ' + (s.fatherSick ? 'affected' : 'healthy') + ' (' + dad + '). ');
    const ask = L(lang, GLAB(s.bg, lang) + ' ' + names(XLAB[s.xc], lang) + ' tug‘ilish ehtimoli necha foiz?', 'Какова вероятность (%) рождения ребёнка ' + GLAB(s.bg, lang) + ': ' + names(XLAB[s.xc], lang) + '?', 'What is the probability (%) of a child ' + GLAB(s.bg, lang) + ': ' + names(XLAB[s.xc], lang) + '?');
    const ans = fd(s.num / s.den * 100, 2) + '%';
    const pB = s.bd[s.bg] / 4, pX = s.xd[s.xc] / 4;
    const dist = [fd((pB + pX) * 100, 2) + '%', fd(pB * 100, 2) + '%', fd(pX * 100, 2) + '%', fd(pB * pX * 200, 2) + '%', fd(pB * pX * 50, 2) + '%'];
    return withMeta(Q(head + ask, ans, dist.filter((x) => x !== ans), 'Belgilar mustaqil: ehtimolliklar ko‘paytiriladi', 'Qon guruhi (autosoma) va X-birikkan belgini alohida hisoblang',
      'P(' + s.bg + ') = ' + s.bd[s.bg] + '/4; P(' + names(XLAB[s.xc], lang) + ') = ' + s.xd[s.xc] + '/4 → ' + s.bd[s.bg] + '/4 × ' + s.xd[s.xc] + '/4 = ' + frac(s.num, s.den) + ' = ' + ans), { type: 'abo_x', m: s.m, f: s.f, fatherSick: s.fatherSick, bg: s.bg, xc: s.xc, ans });
  }
  function t74_2(lang) { // sonlar
    const s = t74_gen(); const N = pick([32, 48, 64, 96, 160]); const cnt = N * s.num / s.den; if (!Number.isInteger(cnt)) return t74_2(lang);
    const trait = pick([['daltonizm', 'дальтонизм', 'colour blindness', 'D'], ['gemofiliya', 'гемофилия', 'haemophilia', 'H']]); const L0 = trait[3]; const T = names(trait, lang);
    const mom = 'X' + L0 + 'X' + L0.toLowerCase(), dad = s.fatherSick ? 'X' + L0.toLowerCase() + 'Y' : 'X' + L0 + 'Y';
    const head = L(lang,
      'Ona ' + GENO_TXT[s.m] + ' ' + mom + ', ota ' + GENO_TXT[s.f] + ' ' + dad + ' (' + T + ' — X ga birikkan retsessiv belgi). Bunday oilada ' + N + ' ta bola tug‘ilsa, ',
      'Мать ' + GENO_TXT[s.m] + ' ' + mom + ', отец ' + GENO_TXT[s.f] + ' ' + dad + ' (' + T + ' — рецессивный признак, сцепленный с X). Если в такой семье родится ' + N + ' детей, ',
      'Mother ' + GENO_TXT[s.m] + ' ' + mom + ', father ' + GENO_TXT[s.f] + ' ' + dad + ' (' + T + ' is X-linked recessive). Out of ' + N + ' children, ');
    const ask = L(lang, 'nechtasi ' + GLAB(s.bg, lang) + ' ' + names(XLAB[s.xc], lang) + ' bo‘lishi kutiladi?', 'сколько ожидается детей ' + GLAB(s.bg, lang) + ': ' + names(XLAB[s.xc], lang) + '?', 'how many are expected to be ' + GLAB(s.bg, lang) + ': ' + names(XLAB[s.xc], lang) + '?');
    const ans = S(cnt);
    return withMeta(Q(head + ask, ans, [cnt * 2, Math.round(cnt / 2) || cnt + 1, N / 4, N / 2, cnt + N / 8].map(S).filter((x) => x !== ans && x !== '0'), 'Ehtimollik = (guruh) × (X-belgi)', 'Soni = N × ehtimollik',
      'P = ' + s.bd[s.bg] + '/4 × ' + s.xd[s.xc] + '/4 = ' + frac(s.num, s.den) + ' → ' + N + ' × ' + frac(s.num, s.den) + ' = ' + cnt), { type: 'abo_x_n', m: s.m, f: s.f, fatherSick: s.fatherSick, bg: s.bg, xc: s.xc, N, ans });
  }

  // =====================================================================
  // BANKKA QO'SHISH
  // =====================================================================
  const LV = (level, title, summary, stages) => ({ level, title, summary, stages });
  const CH = B.chapters;
  const ch5 = CH.find((c) => c.id === 5);
  ch5.levels.push(
    LV(2, TT('5.2 Tibbiy populyatsiya masalalari', '5.2 Медицинские задачи по популяциям', '5.2 Medical population problems'), TT('q² dan q, tashuvchilar soni, fenotipdan chastota', 'q из q², число носителей, частоты по фенотипу', 'q from q², carrier counts, frequencies from phenotype'), [
      M('5.2.1', TT('Kasallik chastotasidan q, p, 2pq', 'q, p, 2pq по частоте болезни', 'q, p, 2pq from disease incidence'), 'q² = kasallar ulushi', g52_1),
      M('5.2.2', TT('Shahar aholisida tashuvchilar va bemorlar', 'Носители и больные в городе', 'Carriers and patients in a city'), 'N × 2pq; N × q²', g52_2),
      M('5.2.3', TT('Malla va oq tulkilar (AA / Aa soni)', 'Рыжие и белые лисы (число AA / Aa)', 'Red and white foxes (AA / Aa counts)'), 'AA = p²N; Aa = 2pqN', g52_3),
      M('5.2.4', TT('Fenotip foizidan allel va genotip chastotasi', 'Частоты аллелей и генотипов по % фенотипа', 'Allele and genotype frequencies from phenotype %'), 'q = √(aa); p = 1 − q', g52_4)
    ]),
    LV(3, TT('5.3 Kodominantlik, penetrantlik va skrining', '5.3 Кодоминирование, пенетрантность и скрининг', '5.3 Codominance, penetrance & screening'), TT('MN tizimi, penetrantli dominant gen, selfing, 1 mln ga nisbat', 'Система MN, доминантный ген с пенетрантностью, самоопыление, на 1 млн', 'MN system, dominant gene with penetrance, selfing, per million'), [
      M('5.3.1', TT('MN qon guruhi: allel chastotasi', 'Группы крови MN: частота аллеля', 'MN blood groups: allele frequency'), 'f = (2·gomozigota + MN) / 2N', g53_1),
      M('5.3.2', TT('Penetrantli dominant gen chastotasi', 'Частота доминантного гена с пенетрантностью', 'Dominant gene frequency with penetrance'), 'tashuvchilar = kasallar / penetrantlik', g53_2),
      M('5.3.3', TT('O‘z-o‘zidan changlanish: Aa ulushi', 'Самоопыление: доля Aa', 'Self-pollination: Aa share'), 'Aa = 100% / 2ⁿ', g53_3),
      M('5.3.4', TT('Skrining natijasini 1 mln ga nisbatlash', 'Пересчёт результатов скрининга на 1 млн', 'Scaling screening to 1 million'), 'bemorlar × (1 000 000 / tekshirilgan)', g53_4)
    ])
  );
  CH.push({
    id: 7,
    title: TT('7-bob. Tibbiy genetika (Daminov)', 'Глава 7. Медицинская генетика (Даминов)', 'Chapter 7. Medical genetics (Daminov)'),
    summary: TT('Egizaklar usuli, variatsion statistika, shajara, qon guruhi + X-birikkan belgi', 'Близнецовый метод, вариационная статистика, родословные, группы крови + признаки, сцепленные с X', 'Twin method, variation statistics, pedigrees, blood groups + X-linked traits'),
    levels: [
      LV(1, TT('Egizaklar usuli', 'Близнецовый метод', 'Twin method'), TT('Xolsinger formulasi: irsiyat va muhit ulushi', 'Формула Хольцингера: доли наследственности и среды', 'Holzinger formula: heredity vs environment'), [
        M('7.1.1', TT('Irsiyat va muhit ulushi (Xolsinger)', 'Доля наследственности и среды (Хольцингер)', 'Heredity and environment shares (Holzinger)'), 'H = (BE − IE) / (100 − IE) × 100', t71_1),
        M('7.1.2', TT('Kasalliklarni solishtirish', 'Сравнение заболеваний', 'Comparing diseases'), 'H ni hisoblab solishtiring', t71_2),
        M('7.1.3', TT('Teskari masala: BE ni topish', 'Обратная задача: найти МЗ', 'Reverse problem: find MZ'), 'BE = IE + H(100 − IE)/100', t71_3)
      ]),
      LV(2, TT('Variatsion statistika', 'Вариационная статистика', 'Variation statistics'), TT('O‘rtacha, amplituda, moda, mediana', 'Среднее, амплитуда, мода, медиана', 'Mean, amplitude, mode, median'), [
        M('7.2.1', TT('O‘rtacha qiymat (M)', 'Среднее значение (M)', 'Mean (M)'), 'M = Σv / n', t72_1),
        M('7.2.2', TT('Variatsion qator amplitudasi', 'Амплитуда вариационного ряда', 'Amplitude of the series'), 'max − min', t72_2),
        M('7.2.3', TT('Vaznli o‘rtacha (v va p)', 'Взвешенное среднее (v и p)', 'Weighted mean (v and p)'), 'M = Σ(v·p) / n', t72_3),
        M('7.2.4', TT('Moda va mediana', 'Мода и медиана', 'Mode and median'), 'eng ko‘p uchraydigan; o‘rtadagi', t72_4)
      ]),
      LV(3, TT('Shajara (genealogik) usuli', 'Генеалогический метод', 'Pedigree (genealogical) method'), TT('Irsiylanish tipi va xavf hisobi', 'Тип наследования и расчёт риска', 'Mode of inheritance and risk'), [
        M('7.3.1', TT('Shajaradan irsiylanish tipini aniqlash', 'Определение типа наследования по родословной', 'Inheritance type from a pedigree'), 'AD / AR / X-R / X-D / Y', t73_1),
        M('7.3.2', TT('Oilada kasal bola ehtimoli', 'Вероятность больного ребёнка в семье', 'Risk of an affected child'), 'Pennet katagi', t73_2),
        M('7.3.3', TT('Murakkab xavf: opa + populyatsiya', 'Составной риск: сестра + популяция', 'Compound risk: sibling + population'), '2/3 × 1/c × 1/4', t73_3)
      ]),
      LV(4, TT('Qon guruhi + jinsga birikkan belgi', 'Группа крови + признак, сцепленный с полом', 'Blood group + sex-linked trait'), TT('Ikki belgili aralash masalalar', 'Смешанные задачи по двум признакам', 'Mixed two-trait problems'), [
        M('7.4.1', TT('Guruh va daltonizm / gemofiliya ehtimoli', 'Вероятность: группа крови и дальтонизм / гемофилия', 'Probability: blood group and colour blindness / haemophilia'), 'P = P(guruh) × P(X-belgi)', t74_1),
        M('7.4.2', TT('Bolalar soni kutilishi', 'Ожидаемое число детей', 'Expected number of children'), 'N × P', t74_2)
      ])
    ]
  });

  CH.forEach((ch) => ch.levels.forEach((lv) => lv.stages.forEach((st) => { st.chapter = ch.id; st.level = lv.level; if (B.allStages.indexOf(st) < 0) B.allStages.push(st); })));
  B._ext2 = true;
  B._ext2calc = { holz, aboDist, xDist, ABO };
})(typeof window !== 'undefined' ? window : globalThis);
