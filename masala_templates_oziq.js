// ============================================================================
// BIOHELIX V9.7.0 — "OZIQ MODDALAR (OVQATLANISH VA ALMASHINUV)" MASALA YO'NALISHI
// 2 bob: Energiya qiymati hisoblari / Almashinuv hisoblari (suv, azot, nafas koeffitsiyenti, asosiy almashinuv).
// Doimiylar har bir masala matnida beriladi: 1 g oqsil va uglevod = 17,2 kJ; 1 g yog‘ = 38,9 kJ; 1 kkal = 4,2 kJ.
// Javoblar dasturiy hisoblanadi (mustaqil selftest bilan tekshiriladi).
// ============================================================================
(function (root) {
  'use strict';
  const K = root.MG_KIT;
  if (!K) return;
  const { R, pick, shuffle, L, Q, TT, M, S, fd, names, withMeta, uniq, nf, LV, CHP, build } = K;

  const KJ = { p: 17.2, c: 17.2, f: 38.9 };
  const CONST = (lang) => L(lang, '(1 g oqsil va uglevod = 17,2 kJ, 1 g yog‘ = 38,9 kJ)', '(1 г белка и углеводов = 17,2 кДж, 1 г жира = 38,9 кДж)', '(1 g protein and carbohydrate = 17.2 kJ, 1 g fat = 38.9 kJ)');
  const NUT = { p: TT('oqsil', 'белок', 'protein'), f: TT('yog‘', 'жир', 'fat'), c: TT('uglevod', 'углевод', 'carbohydrate') };
  const f1 = (x) => fd(x, 1), f2 = (x) => fd(x, 2);
  const dist = (list, ans, g) => uniq(list.map(g || f1), ans);

  // ---------- 1-BOB ----------
  function z111(lang) {
    const k = pick(['p', 'f', 'c']); const m = pick([10, 20, 25, 40, 50, 60, 80, 100, 150, 200, 250]); const ans = m * KJ[k];
    return withMeta(Q(L(lang, m + ' g ' + names(NUT[k], 'uz') + ' organizmda to‘liq oksidlanganda necha kJ energiya ajraladi? ' + CONST(lang), 'Сколько кДж энергии выделяется при полном окислении ' + m + ' г вещества «' + names(NUT[k], 'ru') + '»? ' + CONST(lang), 'How many kJ of energy are released when ' + m + ' g of ' + names(NUT[k], 'en') + ' is completely oxidised? ' + CONST(lang)),
      f1(ans), dist([m, m * 9.3, m * KJ[k === 'f' ? 'c' : 'f'], ans * 2, ans / 2], f1(ans)), 'Energiya = massa × 1 g energiyasi', 'E = m × ' + KJ[k], m + ' × ' + fd(KJ[k], 1) + ' = ' + f1(ans)), { type: 'e1', k, m, ans: f1(ans) });
  }
  function z112(lang) {
    const toKj = Math.random() < 0.5; const kc = pick([100, 150, 200, 250, 300, 400, 500, 800, 1000, 2000]);
    const ans = toKj ? kc * 4.2 : kc;
    const kj = kc * 4.2;
    return withMeta(Q(toKj ? L(lang, 'Mahsulot energiyasi ' + kc + ' kkal. Bu necha kJ? (1 kkal = 4,2 kJ)', 'Энергетическая ценность продукта ' + kc + ' ккал. Сколько это кДж? (1 ккал = 4,2 кДж)', 'A product has ' + kc + ' kcal. How many kJ is this? (1 kcal = 4.2 kJ)')
      : L(lang, 'Mahsulot energiyasi ' + f1(kj) + ' kJ. Bu necha kkal? (1 kkal = 4,2 kJ)', 'Энергетическая ценность продукта ' + f1(kj) + ' кДж. Сколько это ккал? (1 ккал = 4,2 кДж)', 'A product has ' + f1(kj) + ' kJ. How many kcal is this? (1 kcal = 4.2 kJ)'),
      f1(ans), dist([toKj ? kc / 4.2 : kj, toKj ? kc * 4.2 * 2 : kc * 2, kc * 4, kc / 2, kc * 4.2 + 100], f1(ans)), '1 kkal = 4,2 kJ', toKj ? 'kJ = kkal × 4,2' : 'kkal = kJ / 4,2', toKj ? kc + ' × 4,2 = ' + f1(ans) : f1(kj) + ' / 4,2 = ' + f1(ans)), { type: 'conv', kc, toKj, ans: f1(ans) });
  }
  function z121(lang) {
    const p = R(2, 20) * 5, f = R(1, 12) * 5, c = R(4, 40) * 5; const ans = p * KJ.p + f * KJ.f + c * KJ.c;
    return withMeta(Q(L(lang, 'Tushlikda ' + p + ' g oqsil, ' + f + ' g yog‘ va ' + c + ' g uglevod iste’mol qilindi. Jami necha kJ energiya olindi? ' + CONST(lang), 'На обед съедено ' + p + ' г белка, ' + f + ' г жира и ' + c + ' г углеводов. Сколько кДж энергии получено? ' + CONST(lang), 'A lunch contained ' + p + ' g of protein, ' + f + ' g of fat and ' + c + ' g of carbohydrate. How many kJ of energy were obtained? ' + CONST(lang)),
      f1(ans), dist([(p + f + c) * 17.2, (p + f + c) * 38.9, p * KJ.p + f * KJ.p + c * KJ.f, ans + 100, ans - 100, p * KJ.f + f * KJ.p + c * KJ.c], f1(ans)), 'Har bir moddaning energiyasini alohida toping', 'E = p·17,2 + f·38,9 + c·17,2', p + '·17,2 + ' + f + '·38,9 + ' + c + '·17,2 = ' + f1(ans)), { type: 'meal', p, f, c, ans: f1(ans) });
  }
  const PRODUCTS = [['non', 'хлеб', 'bread', 8, 2, 50], ['pishloq', 'сыр', 'cheese', 25, 30, 1], ['guruch', 'рис', 'rice', 7, 1, 78], ['yong‘oq', 'грецкий орех', 'walnut', 15, 65, 7], ['go‘sht', 'мясо', 'meat', 20, 10, 0], ['qand', 'сахар', 'sugar', 0, 0, 100], ['sariyog‘', 'сливочное масло', 'butter', 1, 80, 1], ['loviya', 'фасоль', 'beans', 22, 2, 55], ['tuxum', 'яйцо', 'egg', 13, 11, 1]];
  function z122(lang) {
    const pr = pick(PRODUCTS), mass = pick([100, 200, 250, 300, 400, 500]); const per100 = pr[3] * KJ.p + pr[4] * KJ.f + pr[5] * KJ.c; const ans = per100 * mass / 100;
    return withMeta(Q(L(lang, names(pr, 'uz') + ' tarkibi (100 g da): oqsil ' + pr[3] + ' g, yog‘ ' + pr[4] + ' g, uglevod ' + pr[5] + ' g. ' + mass + ' g ' + names(pr, 'uz') + ' necha kJ energiya beradi? ' + CONST(lang), 'Состав продукта «' + names(pr, 'ru') + '» (в 100 г): белок ' + pr[3] + ' г, жир ' + pr[4] + ' г, углеводы ' + pr[5] + ' г. Сколько кДж даёт ' + mass + ' г? ' + CONST(lang), 'Composition of ' + names(pr, 'en') + ' (per 100 g): protein ' + pr[3] + ' g, fat ' + pr[4] + ' g, carbohydrate ' + pr[5] + ' g. How many kJ do ' + mass + ' g give? ' + CONST(lang)),
      f1(ans), dist([per100, ans * 2, ans / 2, (pr[3] + pr[4] + pr[5]) * mass, ans + per100], f1(ans)), '100 g dagi energiyani toping', 'E = E₁₀₀ × m / 100', '100 g: ' + f1(per100) + ' kJ → ' + mass + ' g: ' + f1(ans)), { type: 'product', per100: [pr[3], pr[4], pr[5]], mass, ans: f1(ans) });
  }
  function z123(lang) {
    const k = pick(['p', 'f', 'c']); const m = pick([10, 20, 25, 40, 50, 100, 150, 200]); const E = m * KJ[k];
    return withMeta(Q(L(lang, 'Faqat ' + names(NUT[k], 'uz') + ' hisobiga ' + f1(E) + ' kJ energiya olish uchun necha gramm ' + names(NUT[k], 'uz') + ' kerak? ' + CONST(lang), 'Сколько граммов вещества «' + names(NUT[k], 'ru') + '» нужно, чтобы получить ' + f1(E) + ' кДж энергии? ' + CONST(lang), 'How many grams of ' + names(NUT[k], 'en') + ' are needed to obtain ' + f1(E) + ' kJ of energy? ' + CONST(lang)),
      S(m), dist([m * 2, m / 2, E / 10, E / 17.2 === m ? m + 5 : E / 17.2, E / 38.9 === m ? m + 7 : E / 38.9].map((v) => Math.round(v * 10) / 10), S(m), (x) => String(x).replace('.', ',')), 'm = E / (1 g energiyasi)', 'm = ' + f1(E) + ' / ' + KJ[k], f1(E) + ' / ' + fd(KJ[k], 1) + ' = ' + m), { type: 'mass_from_e', k, E, m, ans: S(m) });
  }
  function z131(lang) {
    const p = R(2, 15) * 5, f = R(1, 12) * 5, c = R(3, 30) * 5; const tot = p * KJ.p + f * KJ.f + c * KJ.c; const ans = f * KJ.f / tot * 100;
    return withMeta(Q(L(lang, 'Ovqat tarkibida ' + p + ' g oqsil, ' + f + ' g yog‘ va ' + c + ' g uglevod bor. Energiyaning necha foizi yog‘dan olinadi? ' + CONST(lang), 'В пище ' + p + ' г белка, ' + f + ' г жира и ' + c + ' г углеводов. Какой процент энергии даёт жир? ' + CONST(lang), 'A meal has ' + p + ' g of protein, ' + f + ' g of fat and ' + c + ' g of carbohydrate. What percentage of the energy comes from fat? ' + CONST(lang)),
      f1(ans) + '%', dist([f / (p + f + c) * 100, ans / 2, ans * 1.5, p * KJ.p / tot * 100, f * KJ.f / (tot - 100) * 100], f1(ans) + '%', (x) => f1(x) + '%'), 'Jami energiyani toping', 'ulush = yog‘ energiyasi / jami × 100', f1(f * KJ.f) + ' / ' + f1(tot) + ' × 100 = ' + f1(ans) + '%'), { type: 'fat_share', p, f, c, ans: f1(ans) + '%' });
  }
  function z132(lang) {
    const E = pick([8000, 9000, 10000, 11000, 12000, 13000]); const sh = pick([50, 55, 60]); const ans = E * sh / 100 / KJ.c;
    return withMeta(Q(L(lang, 'Sutkalik energiya ehtiyoji ' + nf(E) + ' kJ; shundan ' + sh + '% uglevoddan qoplanadi. Sutkada necha gramm uglevod kerak? (1 g uglevod = 17,2 kJ)', 'Суточная потребность в энергии ' + nf(E) + ' кДж; ' + sh + '% покрывается углеводами. Сколько граммов углеводов нужно в сутки? (1 г углеводов = 17,2 кДж)', 'Daily energy need is ' + nf(E) + ' kJ; ' + sh + '% comes from carbohydrate. How many grams of carbohydrate are needed per day? (1 g = 17.2 kJ)'),
      f1(ans), dist([E / KJ.c, ans * 2, ans / 2, E * sh / 100, E * sh / 100 / KJ.f], f1(ans)), 'Uglevod energiyasi = E × ulush', 'm = E_ugl / 17,2', nf(E) + ' × ' + sh + '% = ' + f1(E * sh / 100) + ' kJ; / 17,2 = ' + f1(ans)), { type: 'carb_need', E, sh, ans: f1(ans) });
  }
  function z133(lang) {
    const a = pick(PRODUCTS.slice(0, 5)), b = pick(PRODUCTS.slice(5)); const ea = a[3] * KJ.p + a[4] * KJ.f + a[5] * KJ.c, eb = b[3] * KJ.p + b[4] * KJ.f + b[5] * KJ.c;
    const q3 = shuffle(PRODUCTS).slice(0, 4); const es = q3.map((x) => x[3] * KJ.p + x[4] * KJ.f + x[5] * KJ.c); const mx = es.indexOf(Math.max.apply(null, es));
    return withMeta(Q(L(lang, 'Mahsulotlar (100 g da oqsil/yog‘/uglevod, g): ' + q3.map((x) => names(x, 'uz') + ' ' + x[3] + '/' + x[4] + '/' + x[5]).join('; ') + '. Qaysi mahsulotning 100 g i eng ko‘p energiya beradi? ' + CONST(lang), 'Продукты (в 100 г белок/жир/углеводы, г): ' + q3.map((x) => names(x, 'ru') + ' ' + x[3] + '/' + x[4] + '/' + x[5]).join('; ') + '. Какой продукт даёт больше всего энергии на 100 г? ' + CONST(lang), 'Products (per 100 g protein/fat/carbohydrate, g): ' + q3.map((x) => names(x, 'en') + ' ' + x[3] + '/' + x[4] + '/' + x[5]).join('; ') + '. Which gives the most energy per 100 g? ' + CONST(lang)),
      names(q3[mx], lang), q3.filter((x, i) => i !== mx).map((x) => names(x, lang)), 'Har biri uchun E = p·17,2 + f·38,9 + c·17,2', 'Eng kattasini tanlang', q3.map((x, i) => names(x, 'uz') + ': ' + f1(es[i]) + ' kJ').join('; ')), { type: 'compare', es, mx });
  }

  // ---------- 2-BOB ----------
  const WATER = { f: 1.07, c: 0.55, p: 0.41 };
  function z211(lang) {
    const k = pick(['f', 'c', 'p']); const m = pick([10, 20, 50, 100, 200]); const ans = m * WATER[k];
    return withMeta(Q(L(lang, m + ' g ' + names(NUT[k], 'uz') + ' oksidlanganda organizmda necha g metabolik suv hosil bo‘ladi? (1 g yog‘dan 1,07 g, uglevoddan 0,55 g, oqsildan 0,41 g suv)', 'Сколько граммов метаболической воды образуется при окислении ' + m + ' г вещества «' + names(NUT[k], 'ru') + '»? (жир — 1,07 г воды на 1 г, углеводы — 0,55 г, белок — 0,41 г)', 'How many grams of metabolic water form when ' + m + ' g of ' + names(NUT[k], 'en') + ' is oxidised? (fat 1.07 g, carbohydrate 0.55 g, protein 0.41 g of water per gram)'),
      f2(ans), dist([m, ans * 2, ans / 2, m * WATER[k === 'f' ? 'c' : 'f'], m * 0.7], f2(ans), f2), 'Suv = massa × koeffitsiyent', 'm × ' + WATER[k], m + ' × ' + fd(WATER[k], 2) + ' = ' + f2(ans)), { type: 'wat', k, m, ans: f2(ans) });
  }
  function z212(lang) {
    const N = pick([4, 6, 8, 10, 12, 14, 16, 20]); const ans = N * 6.25;
    return withMeta(Q(L(lang, 'Sutkada siydik bilan ' + N + ' g azot chiqdi (azot muvozanatida). Organizmda sutkada necha g oqsil parchalangan? (oqsilda azot 16%, ya’ni oqsil massasi = azot × 6,25)', 'За сутки с мочой выделено ' + N + ' г азота (азотистое равновесие). Сколько граммов белка распалось? (в белке 16% азота, т.е. масса белка = азот × 6,25)', 'In a day ' + N + ' g of nitrogen were excreted in urine (nitrogen balance). How many grams of protein were broken down? (protein is 16% nitrogen, so protein = N × 6.25)'),
      f2(ans), dist([N * 16 / 100, N * 16, N / 6.25, N * 0.16 * 6.25 * 2, ans / 2], f2(ans)), 'Oqsilda 16% azot: 100 / 16 = 6,25', 'oqsil = azot × 6,25', N + ' × 6,25 = ' + f2(ans)), { type: 'nitrogen', N, ans: f2(ans) });
  }
  function z213(lang) {
    const prot = pick([50, 62.5, 75, 87.5, 100, 112.5, 125]); const N = prot / 6.25; const out = pick([6, 8, 10, 12, 14, 16]); const bal = N - out;
    return withMeta(Q(L(lang, 'Ovqat bilan sutkada ' + fd(prot, 1) + ' g oqsil qabul qilindi, siydik va najas bilan ' + out + ' g azot chiqdi. Azot balansi qanday (g)? (oqsilda azot 16%: azot = oqsil / 6,25; musbat — organizmda to‘planadi)', 'С пищей поступило ' + fd(prot, 1) + ' г белка, с мочой и калом выделено ' + out + ' г азота. Каков азотистый баланс (г)? (азот = белок / 6,25; плюс — накопление)', 'The daily diet had ' + fd(prot, 1) + ' g of protein; ' + out + ' g of nitrogen were excreted. What is the nitrogen balance (g)? (nitrogen = protein / 6.25; positive means retention)'),
      f2(bal), dist([prot - out, -bal, N + out, bal + 2, prot / 16], f2(bal), f2), 'Kirgan azot = oqsil / 6,25', 'balans = kirgan − chiqqan', f2(N) + ' − ' + out + ' = ' + f2(bal)), { type: 'nbalance', prot, out, ans: f2(bal) });
  }
  const RQ = [['uglevod', 'углеводы', 'carbohydrate', 1.0], ['yog‘', 'жиры', 'fat', 0.7], ['oqsil', 'белки', 'protein', 0.8]];
  function z221(lang) {
    const r = pick(RQ); const O = pick([10, 20, 25, 50, 100, 200]); const C = O * r[3]; const askN = Math.random() < 0.5;
    if (askN) return withMeta(Q(L(lang, 'Odam ' + O + ' L kislorod sarflab, ' + fd(C, 1) + ' L CO₂ chiqardi. Nafas koeffitsiyenti (RQ = CO₂ / O₂) qaysi modda oksidlanganini ko‘rsatadi (uglevod 1,0; oqsil 0,8; yog‘ 0,7). Qaysi modda oksidlangan?', 'Человек потребил ' + O + ' л кислорода и выделил ' + fd(C, 1) + ' л CO₂. Дыхательный коэффициент (RQ = CO₂ / O₂): углеводы 1,0; белки 0,8; жиры 0,7. Какое вещество окислялось?', 'A person used ' + O + ' L of O₂ and exhaled ' + fd(C, 1) + ' L of CO₂. The respiratory quotient RQ = CO₂ / O₂ is 1.0 for carbohydrate, 0.8 for protein, 0.7 for fat. Which nutrient was oxidised?'),
      names(r, lang), RQ.filter((x) => x !== r).map((x) => names(x, lang)).concat([L(lang, 'aralash (RQ = 0,9)', 'смесь (RQ = 0,9)', 'mixture (RQ = 0.9)')]), 'RQ = CO₂ / O₂', 'Jadvaldan solishtiring', 'RQ = ' + fd(C, 1) + ' / ' + O + ' = ' + fd(r[3], 1) + ' → ' + names(r, 'uz')), { type: 'rq_which', O, C, r: r[3], ans: names(r, lang) });
    return withMeta(Q(L(lang, 'Organizmda faqat ' + names(r, 'uz') + ' oksidlanyapti (RQ = ' + fd(r[3], 1) + '). ' + O + ' L O₂ sarflansa, necha litr CO₂ ajraladi?', 'В организме окисляется только вещество «' + names(r, 'ru') + '» (RQ = ' + fd(r[3], 1) + '). Сколько литров CO₂ выделится при потреблении ' + O + ' л O₂?', 'Only ' + names(r, 'en') + ' is oxidised (RQ = ' + fd(r[3], 1) + '). How many litres of CO₂ are released when ' + O + ' L of O₂ is used?'),
      fd(C, 1), uniq([O, O * 0.7, O * 0.8, O * 1.0, O * 1.2, C * 2].map((v) => fd(v, 1)), fd(C, 1)), 'RQ = CO₂ / O₂', 'CO₂ = RQ × O₂', fd(r[3], 1) + ' × ' + O + ' = ' + fd(C, 1)), { type: 'rq_co2', O, r: r[3], ans: fd(C, 1) });
  }
  function z222(lang) {
    const kg = pick([50, 55, 60, 65, 70, 75, 80, 90]); const kc = kg * 24; const toKj = Math.random() < 0.5; const ans = toKj ? kc * 4.2 : kc;
    return withMeta(Q(L(lang, 'Asosiy almashinuv taxminan 1 kkal / (kg·soat). Massasi ' + kg + ' kg bo‘lgan odamning sutkalik asosiy almashinuvi necha ' + (toKj ? 'kJ' : 'kkal') + '? (1 kkal = 4,2 kJ)', 'Основной обмен — около 1 ккал / (кг·ч). Каков суточный основной обмен человека массой ' + kg + ' кг, в ' + (toKj ? 'кДж' : 'ккал') + '? (1 ккал = 4,2 кДж)', 'Basal metabolism is about 1 kcal per kg per hour. What is the daily basal metabolism of a ' + kg + ' kg person in ' + (toKj ? 'kJ' : 'kcal') + '? (1 kcal = 4.2 kJ)'),
      f1(ans), dist([kg, kg * 24 * (toKj ? 1 : 4.2), kg * 4.2, ans * 2, ans / 2], f1(ans)), 'sutka = 24 soat', 'E = massa × 24 (kkal)', kg + ' × 24 = ' + kc + ' kkal' + (toKj ? ' × 4,2 = ' + f1(ans) + ' kJ' : '')), { type: 'bmr', kg, toKj, ans: f1(ans) });
  }
  function z223(lang) {
    const need = pick([9000, 10000, 11000, 12000]); const extra = pick([778, 1556, 2334, 3112, 3890]); const intake = need + extra; const ans = extra / KJ.f;
    return withMeta(Q(L(lang, 'Sutkalik energiya sarfi ' + nf(need) + ' kJ, ovqatdan ' + nf(intake) + ' kJ olindi. Ortiqcha energiya to‘liq yog‘ga aylansa (1 g yog‘ = 38,9 kJ), sutkada necha gramm yog‘ to‘planadi?', 'Суточный расход энергии ' + nf(need) + ' кДж, с пищей получено ' + nf(intake) + ' кДж. Сколько граммов жира отложится за сутки, если весь избыток перейдёт в жир (1 г жира = 38,9 кДж)?', 'Daily energy expenditure is ' + nf(need) + ' kJ, intake ' + nf(intake) + ' kJ. How many grams of fat are stored per day if all the surplus becomes fat (1 g fat = 38.9 kJ)?'),
      f1(ans), dist([extra / KJ.c, intake / KJ.f, ans * 2, ans / 2, extra / 100], f1(ans)), 'Ortiqcha = olingan − sarflangan', 'm = ortiqcha / 38,9', nf(intake) + ' − ' + nf(need) + ' = ' + nf(extra) + ' kJ; / 38,9 = ' + f1(ans)), { type: 'surplus', need, extra, ans: f1(ans) });
  }
  function z231(lang) {
    const g = pick([18, 36, 45, 90, 180, 360]); const what = pick(['o2', 'co2']); const ans = g / 180 * 6 * 22.4;
    return withMeta(Q(L(lang, g + ' g glukoza to‘liq oksidlansa (C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O), n.sh. da necha litr ' + (what === 'o2' ? 'O₂ sarflanadi' : 'CO₂ ajraladi') + '? (Mr = 180; 22,4 L/mol)', 'Сколько литров ' + (what === 'o2' ? 'O₂ расходуется' : 'CO₂ выделяется') + ' (н.у.) при полном окислении ' + g + ' г глюкозы (C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O)? (Mr = 180; 22,4 л/моль)', 'How many litres of ' + (what === 'o2' ? 'O₂ are used' : 'CO₂ are released') + ' (STP) when ' + g + ' g of glucose is fully oxidised (C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O)? (Mr = 180; 22.4 L/mol)'),
      fd(ans, 1), uniq([ans / 6, ans * 6, g, ans * 2, ans / 2].map((v) => fd(v, 1)), fd(ans, 1)), 'n(glukoza) = m / 180', '6 mol gaz × 22,4', 'n = ' + f2(g / 180) + ' mol → 6 × ' + f2(g / 180) + ' × 22,4 = ' + fd(ans, 1) + ' L'), { type: 'gluc_gas', g, what, ans: fd(ans, 1) });
  }
  function z232(lang) {
    const g = pick([64, 128, 256, 384, 512]); const what = pick(['o2', 'co2']); const n = g / 256; const ans = n * (what === 'o2' ? 23 : 16) * 22.4;
    return withMeta(Q(L(lang, g + ' g palmitin kislota (C₁₆H₃₂O₂, Mr = 256) to‘liq oksidlanadi: C₁₆H₃₂O₂ + 23O₂ → 16CO₂ + 16H₂O. N.sh. da necha litr ' + (what === 'o2' ? 'O₂ sarflanadi' : 'CO₂ ajraladi') + '? (22,4 L/mol)', 'Полностью окисляется ' + g + ' г пальмитиновой кислоты (C₁₆H₃₂O₂, Mr = 256): C₁₆H₃₂O₂ + 23O₂ → 16CO₂ + 16H₂O. Сколько литров ' + (what === 'o2' ? 'O₂ расходуется' : 'CO₂ выделяется') + ' (н.у.)? (22,4 л/моль)', g + ' g of palmitic acid (C₁₆H₃₂O₂, Mr = 256) is fully oxidised: C₁₆H₃₂O₂ + 23O₂ → 16CO₂ + 16H₂O. How many litres of ' + (what === 'o2' ? 'O₂ are used' : 'CO₂ are released') + ' (STP)? (22.4 L/mol)'),
      fd(ans, 1), uniq([n * 16 * 22.4 + (what === 'o2' ? 0 : 1), n * 23 * 22.4 + (what === 'o2' ? 1 : 0), n * 6 * 22.4, ans * 2, ans / 2, n * 22.4].map((v) => fd(v, 1)), fd(ans, 1)), 'n = m / 256', (what === 'o2' ? '23' : '16') + ' mol gaz × 22,4', 'n = ' + f2(n) + ' mol → ' + (what === 'o2' ? 23 : 16) + ' × ' + f2(n) + ' × 22,4 = ' + fd(ans, 1)), { type: 'palm_gas', g, what, ans: fd(ans, 1) });
  }
  function z233(lang) {
    const g = pick([18, 36, 90, 180, 360]); const kind = pick(['atp', 'heat']); const n = g / 180; const ans = kind === 'atp' ? n * 38 * 40 : n * (2800 - 38 * 40);
    return withMeta(Q(L(lang, g + ' g glukoza to‘liq (aerob) oksidlandi. 1 mol glukoza 2800 kJ beradi, 38 ATF hosil bo‘ladi (1 ATF = 40 kJ). ' + (kind === 'atp' ? 'ATF da necha kJ energiya to‘planadi?' : 'Necha kJ energiya issiqlik sifatida tarqaladi?') + ' (Mr = 180)', 'Полностью (аэробно) окислено ' + g + ' г глюкозы. 1 моль даёт 2800 кДж, образуется 38 ATP (1 ATP = 40 кДж). ' + (kind === 'atp' ? 'Сколько кДж запасается в ATP?' : 'Сколько кДж рассеивается в виде тепла?') + ' (Mr = 180)', g + ' g of glucose is fully (aerobically) oxidised. 1 mol gives 2800 kJ and 38 ATP (1 ATP = 40 kJ). ' + (kind === 'atp' ? 'How many kJ are stored in ATP?' : 'How many kJ are lost as heat?') + ' (Mr = 180)'),
      f1(ans), dist([n * 2800, n * 38, n * 1520 + n * 1280 + 100, ans * 2, ans / 2, n * (kind === 'atp' ? 1280 : 1520)], f1(ans)), 'n = m / 180', kind === 'atp' ? 'ATF energiyasi = 38 × 40 = 1520 kJ/mol' : 'Issiqlik = 2800 − 1520 = 1280 kJ/mol', 'n = ' + f2(n) + ' mol → ' + f1(ans) + ' kJ'), { type: 'gluc_energy', g, kind, ans: f1(ans) });
  }

  const T = TT;
  const CHAPTERS = [
    CHP(1, T('1-bob. Oziq moddalar energiyasi', 'Глава 1. Энергия питательных веществ', 'Chapter 1. Energy of nutrients'), T('kJ, kkal, ovqat tarkibi, energiya ulushlari', 'кДж, ккал, состав пищи, доли энергии', 'kJ, kcal, food composition, energy shares'), [
      LV(1, T('Bitta modda va birliklar', 'Одно вещество и единицы', 'One nutrient and units'), T('Eng oddiy: massa × energiya, kkal ↔ kJ', 'Самое простое: масса × энергия, ккал ↔ кДж', 'Easiest: mass × energy, kcal ↔ kJ'), [
        M('1.1.1', T('Moddaning energiyasi (g → kJ)', 'Энергия вещества (г → кДж)', 'Energy of a nutrient (g → kJ)'), 'E = m × 17,2 yoki 38,9', z111),
        M('1.1.2', T('kkal va kJ o‘zgartirish', 'Перевод ккал и кДж', 'kcal ↔ kJ conversion'), '1 kkal = 4,2 kJ', z112)]),
      LV(2, T('Ovqat va mahsulotlar', 'Пища и продукты', 'Meals and foods'), T('Aralash ovqat, mahsulot tarkibi, teskari hisob', 'Смешанная пища, состав продукта, обратный расчёт', 'Mixed meals, food composition, reverse calculation'), [
        M('1.2.1', T('Ovqatning jami energiyasi', 'Общая энергия пищи', 'Total energy of a meal'), 'E = Σ m·e', z121),
        M('1.2.2', T('Mahsulot tarkibidan energiya', 'Энергия по составу продукта', 'Energy from food composition'), 'E = E₁₀₀ × m / 100', z122),
        M('1.2.3', T('Energiyadan massani topish', 'Масса по энергии', 'Mass from energy'), 'm = E / e', z123)]),
      LV(3, T('Ulushlar va ehtiyoj', 'Доли и потребность', 'Shares and needs'), T('Foizlar, sutkalik ehtiyoj, solishtirish', 'Проценты, суточная потребность, сравнение', 'Percentages, daily needs, comparison'), [
        M('1.3.1', T('Yog‘ning energiya ulushi (%)', 'Доля жира в энергии (%)', 'Fat share of energy (%)'), 'ulush = E_yog‘ / E_jami', z131),
        M('1.3.2', T('Sutkalik uglevod ehtiyoji', 'Суточная потребность в углеводах', 'Daily carbohydrate need'), 'm = E × ulush / 17,2', z132),
        M('1.3.3', T('Mahsulotlarni solishtirish', 'Сравнение продуктов', 'Comparing foods'), 'eng katta E', z133)])
    ]),
    CHP(2, T('2-bob. Almashinuv hisoblari', 'Глава 2. Расчёты обмена веществ', 'Chapter 2. Metabolism calculations'), T('Metabolik suv, azot, nafas koeffitsiyenti, asosiy almashinuv, oksidlanish', 'Метаболическая вода, азот, дыхательный коэффициент, основной обмен, окисление', 'Metabolic water, nitrogen, RQ, basal metabolism, oxidation'), [
      LV(1, T('Suv va azot', 'Вода и азот', 'Water and nitrogen'), T('Metabolik suv, oqsil va azot balansi', 'Метаболическая вода, белок и азотистый баланс', 'Metabolic water, protein and nitrogen balance'), [
        M('2.1.1', T('Metabolik suv', 'Метаболическая вода', 'Metabolic water'), 'yog‘ 1,07; uglevod 0,55; oqsil 0,41', z211),
        M('2.1.2', T('Azotdan oqsil massasi', 'Масса белка по азоту', 'Protein mass from nitrogen'), 'oqsil = azot × 6,25', z212),
        M('2.1.3', T('Azot balansi', 'Азотистый баланс', 'Nitrogen balance'), 'kirgan − chiqqan', z213)]),
      LV(2, T('Nafas koeffitsiyenti va asosiy almashinuv', 'Дыхательный коэффициент и основной обмен', 'RQ and basal metabolism'), T('RQ, asosiy almashinuv, ortiqcha energiya', 'RQ, основной обмен, избыток энергии', 'RQ, basal metabolism, surplus energy'), [
        M('2.2.1', T('Nafas koeffitsiyenti (RQ)', 'Дыхательный коэффициент (RQ)', 'Respiratory quotient (RQ)'), 'RQ = CO₂ / O₂', z221),
        M('2.2.2', T('Asosiy almashinuv', 'Основной обмен', 'Basal metabolism'), '1 kkal / (kg·soat)', z222),
        M('2.2.3', T('Ortiqcha energiya → yog‘', 'Избыток энергии → жир', 'Surplus energy → fat'), 'm = ortiqcha / 38,9', z223)]),
      LV(3, T('Oksidlanish tenglamalari (olimpiada)', 'Уравнения окисления (олимпиада)', 'Oxidation equations (olympiad)'), T('Gaz hajmlari va energiyaning taqsimlanishi', 'Объёмы газов и распределение энергии', 'Gas volumes and energy distribution'), [
        M('2.3.1', T('Glukoza oksidlanishi: O₂ va CO₂ hajmi', 'Окисление глюкозы: объёмы O₂ и CO₂', 'Glucose oxidation: O₂ and CO₂ volumes'), 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O', z231),
        M('2.3.2', T('Palmitin kislota oksidlanishi', 'Окисление пальмитиновой кислоты', 'Palmitic acid oxidation'), 'C₁₆H₃₂O₂ + 23O₂ → 16CO₂ + 16H₂O', z232),
        M('2.3.3', T('Glukoza energiyasi: ATF va issiqlik', 'Энергия глюкозы: ATP и тепло', 'Glucose energy: ATP and heat'), '1520 kJ ATFda, 1280 kJ issiqlik', z233)])
    ])
  ];

  root.MASALA_OZIQ_BANK = build(CHAPTERS, 10000);
})(typeof window !== 'undefined' ? window : globalThis);
