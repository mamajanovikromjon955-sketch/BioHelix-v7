// ============================================================================
// BIOHELIX V9.7.0 — "EKOLOGIYA VA EKOTIZIM" MASALA YO'NALISHI
// 3 bob: Oziq zanjiri va 10% qoidasi / Populyatsiya hisoblari / Olimpiada aralash masalalari.
// Barcha doimiylar masala matnida beriladi. Javoblar dasturiy hisoblanadi (selftest mustaqil tekshiradi).
// ============================================================================
(function (root) {
  'use strict';
  const K = root.MG_KIT;
  if (!K) return;
  const { R, pick, shuffle, L, Q, TT, M, fd, names, withMeta, uniq, nf, LV, CHP, build } = K;
  const f1 = (x) => fd(x, 1), f2 = (x) => fd(x, 2), f0 = (x) => fd(x, 0);
  const RULE = (lang) => L(lang, '(har bir keyingi trofik darajaga energiyaning 10% i o‘tadi)', '(на следующий трофический уровень переходит 10% энергии)', '(10% of the energy passes to each next trophic level)');
  const CHAINS = [
    [TT('o‘t', 'трава', 'grass'), TT('chigirtka', 'кузнечик', 'grasshopper'), TT('qurbaqa', 'лягушка', 'frog'), TT('ilon', 'змея', 'snake'), TT('burgut', 'орёл', 'eagle')],
    [TT('fitoplankton', 'фитопланктон', 'phytoplankton'), TT('zooplankton', 'зоопланктон', 'zooplankton'), TT('mayda baliq', 'мелкая рыба', 'small fish'), TT('yirik baliq', 'крупная рыба', 'large fish'), TT('qarg‘a', 'чайка', 'gull')],
    [TT('makkajo‘xori', 'кукуруза', 'maize'), TT('sichqon', 'мышь', 'mouse'), TT('tulki', 'лиса', 'fox'), TT('bo‘ri', 'волк', 'wolf'), TT('ayiq', 'медведь', 'bear')],
    [TT('daraxt bargi', 'листья дерева', 'tree leaves'), TT('hasharot', 'насекомое', 'insect'), TT('chumchuq', 'воробей', 'sparrow'), TT('qirg‘iy', 'ястреб', 'hawk'), TT('burgut', 'орёл', 'eagle')]
  ];
  const chainTxt = (ch, k, lang) => ch.slice(0, k).map((x) => names(x, lang)).join(' → ');
  const NLV = ['', 'I (produsent)', 'II', 'III', 'IV', 'V'];

  // ---------- 1-BOB ----------
  function e111(lang) {
    const ch = pick(CHAINS), k = R(2, 5); const a = ch[k - 1];
    return withMeta(Q(L(lang, 'Oziq zanjiri: ' + chainTxt(ch, 5, 'uz') + '. «' + names(a, 'uz') + '» nechanchi trofik darajada turadi? (produsent — 1-daraja)', 'Пищевая цепь: ' + chainTxt(ch, 5, 'ru') + '. На каком трофическом уровне находится «' + names(a, 'ru') + '»? (продуцент — 1-й уровень)', 'Food chain: ' + chainTxt(ch, 5, 'en') + '. Which trophic level is "' + names(a, 'en') + '" on? (producer = level 1)'),
      String(k), uniq([1, 2, 3, 4, 5].map(String), String(k)).slice(0, 4), 'Birinchi bo‘g‘in produsent', 'Zanjirdagi o‘rnini sanang', '«' + names(a, 'uz') + '» — ' + k + '-bo‘g‘in'), { type: 'level', k, ans: String(k) });
  }
  function e112(lang) {
    const E = pick([1000, 2000, 5000, 10000, 20000, 50000]); const ans = E / 10;
    return withMeta(Q(L(lang, 'Produsentlar energiyasi ' + nf(E) + ' kJ. 10% qoidasi bo‘yicha 1-darajali iste’molchiga necha kJ o‘tadi? ' + RULE(lang), 'Энергия продуцентов — ' + nf(E) + ' кДж. Сколько кДж перейдёт консументам I порядка по правилу 10%? ' + RULE(lang), 'Producers hold ' + nf(E) + ' kJ. By the 10% rule, how much passes to primary consumers? ' + RULE(lang)),
      f0(ans), uniq([E / 100, E, E * 0.9, ans * 2, E / 5].map(f0), f0(ans)), '10% = 0,1', 'E₂ = E₁ × 0,1', nf(E) + ' × 0,1 = ' + f0(ans)), { type: 'step', E, k: 1, ans: f0(ans) });
  }
  function e121(lang) {
    const ch = pick(CHAINS), k = R(3, 5), E = pick([10000, 20000, 50000, 100000, 200000, 1000000]); const ans = E / Math.pow(10, k - 1); const a = ch[k - 1];
    return withMeta(Q(L(lang, 'Zanjir: ' + chainTxt(ch, 5, 'uz') + '. Produsentlarda ' + nf(E) + ' kJ energiya bor. «' + names(a, 'uz') + '»ga necha kJ energiya yetib boradi? ' + RULE(lang), 'Цепь: ' + chainTxt(ch, 5, 'ru') + '. Энергия продуцентов — ' + nf(E) + ' кДж. Сколько энергии достигнет «' + names(a, 'ru') + '»? ' + RULE(lang), 'Chain: ' + chainTxt(ch, 5, 'en') + '. Producers hold ' + nf(E) + ' kJ. How much energy reaches "' + names(a, 'en') + '"? ' + RULE(lang)),
      f1(ans), uniq([ans * 10, ans / 10, E / Math.pow(10, k), E / Math.pow(10, k - 2), E * 0.9].map(f1), f1(ans)), 'Har bir o‘tishda ÷10', k - 1 + ' marta ÷10', nf(E) + ' / 10^' + (k - 1) + ' = ' + f1(ans)), { type: 'down', E, k, ans: f1(ans) });
  }
  function e122(lang) {
    const k = R(3, 5), target = pick([10, 20, 50, 100, 200, 500, 1000]); const ans = target * Math.pow(10, k - 1); const ch = pick(CHAINS); const a = ch[k - 1];
    return withMeta(Q(L(lang, 'Zanjir: ' + chainTxt(ch, 5, 'uz') + '. «' + names(a, 'uz') + '» uchun ' + nf(target) + ' kJ energiya kerak. Produsentlarda kamida necha kJ energiya bo‘lishi lozim? ' + RULE(lang), 'Цепь: ' + chainTxt(ch, 5, 'ru') + '. Для «' + names(a, 'ru') + '» нужно ' + nf(target) + ' кДж. Сколько кДж минимум должно быть у продуцентов? ' + RULE(lang), 'Chain: ' + chainTxt(ch, 5, 'en') + '. "' + names(a, 'en') + '" needs ' + nf(target) + ' kJ. How much energy must producers hold at least? ' + RULE(lang)),
      nf(ans), uniq([target * Math.pow(10, k), target * Math.pow(10, k - 2), target * k * 10, target / Math.pow(10, k - 1) + 1, ans * 10].map(nf), nf(ans)), 'Teskari hisob: ×10', k - 1 + ' marta ×10', nf(target) + ' × 10^' + (k - 1) + ' = ' + nf(ans)), { type: 'up', target, k, ans: nf(ans) });
  }
  function e123(lang) {
    const k = R(3, 5), mass = pick([1, 2, 5, 10, 20]); const ans = mass * Math.pow(10, k - 1);
    return withMeta(Q(L(lang, 'Biomassa piramidasida har keyingi daraja biomassasi oldingisining 10% iga teng. Zanjir ' + k + ' bo‘g‘inli. Oxirgi bo‘g‘in biomassasi ' + mass + ' kg bo‘lsa, produsentlar biomassasi necha kg bo‘lishi kerak?', 'В пирамиде биомасс биомасса каждого следующего уровня — 10% предыдущего. Цепь из ' + k + ' звеньев. Биомасса последнего звена — ' + mass + ' кг. Какова биомасса продуцентов, кг?', 'In a biomass pyramid each level has 10% of the previous biomass. The chain has ' + k + ' links; the last link has ' + mass + ' kg. What is the producers\' biomass (kg)?'),
      nf(ans), uniq([mass * Math.pow(10, k), mass * Math.pow(10, k - 2), mass * k * 10, ans / 2].map(nf), nf(ans)), '×10 har bir bo‘g‘inga', k - 1 + ' marta ×10', mass + ' × 10^' + (k - 1) + ' = ' + nf(ans)), { type: 'up', target: mass, k, ans: nf(ans) });
  }
  function e131(lang) {
    const k = R(3, 5), E = pick([100000, 200000, 500000, 1000000]); const lvl = R(2, k); const ans = E / Math.pow(10, lvl - 1);
    const total = Array.from({ length: k }, (_, i) => E / Math.pow(10, i)).reduce((a, b) => a + b, 0);
    return withMeta(Q(L(lang, 'Produsentlar energiyasi ' + nf(E) + ' kJ, zanjir ' + k + ' bo‘g‘inli. Barcha ' + k + ' bo‘g‘indagi umumiy energiya (kJ) qancha? ' + RULE(lang), 'Энергия продуцентов — ' + nf(E) + ' кДж, цепь из ' + k + ' звеньев. Какова суммарная энергия всех ' + k + ' звеньев (кДж)? ' + RULE(lang), 'Producers hold ' + nf(E) + ' kJ, the chain has ' + k + ' links. What is the total energy of all ' + k + ' links (kJ)? ' + RULE(lang)),
      nf(total), uniq([E * k, E * 1.1, total - E / Math.pow(10, k - 1), E / Math.pow(10, k - 1), total * 10].map(nf), nf(total)), 'Har bir bo‘g‘inni alohida hisoblang', 'E, E/10, E/100, ... yig‘indisi', Array.from({ length: k }, (_, i) => nf(E / Math.pow(10, i))).join(' + ') + ' = ' + nf(total)), { type: 'sumchain', E, k, ans: nf(total) });
  }
  function e132(lang) {
    const k = pick([3, 4, 5]); const E = pick([20000, 50000, 100000, 500000]); const lose = E - E / Math.pow(10, k - 1);
    return withMeta(Q(L(lang, 'Produsentlarda ' + nf(E) + ' kJ energiya bor, zanjir ' + k + ' bo‘g‘inli. Produsentdan oxirgi bo‘g‘ingacha jami necha kJ energiya yo‘qoladi (issiqlik va boshqalar)? ' + RULE(lang), 'Продуценты содержат ' + nf(E) + ' кДж, цепь из ' + k + ' звеньев. Сколько кДж теряется от продуцентов до последнего звена? ' + RULE(lang), 'Producers hold ' + nf(E) + ' kJ, the chain has ' + k + ' links. How many kJ are lost from producers to the last link? ' + RULE(lang)),
      nf(lose), uniq([E / Math.pow(10, k - 1), E, lose + E / 10, E * 0.9, lose / 10].map(nf), nf(lose)), 'Yo‘qotish = boshlang‘ich − oxirgi', 'E − E/10^(k−1)', nf(E) + ' − ' + nf(E / Math.pow(10, k - 1)) + ' = ' + nf(lose)), { type: 'loss', E, k, ans: nf(lose) });
  }

  // ---------- 2-BOB ----------
  function p211(lang) {
    const N = pick([20, 50, 100, 200, 500, 1000]), t = R(2, 6); const ans = N * Math.pow(2, t);
    return withMeta(Q(L(lang, 'Bakteriya populyatsiyasi har soatda ikki baravar ko‘payadi. Boshida ' + nf(N) + ' ta hujayra bor edi. ' + t + ' soatdan keyin nechta bo‘ladi?', 'Популяция бактерий удваивается каждый час. Сначала было ' + nf(N) + ' клеток. Сколько их будет через ' + t + ' ч?', 'A bacterial population doubles every hour. It started with ' + nf(N) + ' cells. How many will there be after ' + t + ' hours?'),
      nf(ans), uniq([N * t * 2, N * t, N * Math.pow(2, t - 1), N * Math.pow(2, t + 1), N * t * t].map(nf), nf(ans)), 'N = N₀ · 2^t', '2^' + t + ' = ' + Math.pow(2, t), nf(N) + ' × ' + Math.pow(2, t) + ' = ' + nf(ans)), { type: 'dbl', N, t, ans: nf(ans) });
  }
  function p212(lang) {
    const N = pick([200, 500, 1000, 2000, 5000]), B = R(1, 20) * 10, D = R(1, 15) * 10, I = R(0, 6) * 10, E = R(0, 6) * 10; const ans = N + B + I - D - E;
    return withMeta(Q(L(lang, 'Populyatsiya soni ' + nf(N) + ' ta. Bir yilda ' + B + ' ta tug‘ildi, ' + D + ' ta nobud bo‘ldi, ' + I + ' ta kelib qo‘shildi (immigratsiya), ' + E + ' ta ketdi (emigratsiya). Yil oxirida populyatsiya soni qancha?', 'Численность популяции — ' + nf(N) + '. За год родилось ' + B + ', погибло ' + D + ', иммигрировало ' + I + ', эмигрировало ' + E + '. Какова численность в конце года?', 'A population has ' + nf(N) + ' individuals. In a year ' + B + ' were born, ' + D + ' died, ' + I + ' immigrated and ' + E + ' emigrated. What is the population at year end?'),
      nf(ans), uniq([N + B - D, N + B + D + I + E, N - B + D, ans + 2 * E, ans - 2 * I + 10].map(nf), nf(ans)), 'N₁ = N₀ + T + I − O − E', 'Qo‘shiladigan va ayiriladiganlarni ajrating', nf(N) + ' + ' + B + ' + ' + I + ' − ' + D + ' − ' + E + ' = ' + nf(ans)), { type: 'popchg', N, B, D, I, E, ans: nf(ans) });
  }
  function p221(lang) {
    const M_ = pick([20, 30, 40, 50, 60, 80, 100]), C = pick([20, 30, 40, 50, 60, 80]), Rr = pick([2, 4, 5, 8, 10]); const ans = M_ * C / Rr;
    return withMeta(Q(L(lang, 'Ko‘lda baliqlar sonini aniqlash uchun ' + M_ + ' ta baliq belgilanib qo‘yib yuborildi. Keyingi tutishda ' + C + ' ta baliq ushlandi, ularning ' + Rr + ' tasi belgili chiqdi. Ko‘ldagi baliqlar soni taxminan nechta? (N = M · C / R)', 'Для оценки численности рыб в озере пометили ' + M_ + ' рыб и выпустили. При повторном отлове поймано ' + C + ' рыб, из них ' + Rr + ' с меткой. Какова примерная численность рыб? (N = M · C / R)', 'To estimate fish numbers, ' + M_ + ' fish were marked and released. In a second catch of ' + C + ', ' + Rr + ' were marked. Estimate the population. (N = M · C / R)'),
      nf(ans), uniq([M_ + C - Rr, M_ * C, ans * 2, ans / 2, M_ * Rr / C].map((v) => nf(Math.round(v * 10) / 10)), nf(ans)), 'Belgilangan ulush bir xil', 'N = M · C / R', M_ + ' × ' + C + ' / ' + Rr + ' = ' + nf(ans)), { type: 'mark', M: M_, C, Rr, ans: nf(ans) });
  }
  function p222(lang) {
    const A = pick([2, 4, 5, 10, 20, 25, 50]), N = R(2, 40) * 10; const d = N / A;
    return withMeta(Q(L(lang, 'Maydoni ' + A + ' ga bo‘lgan o‘rmonda ' + nf(N) + ' ta kiyik yashaydi. Populyatsiya zichligi (ta/ga) qancha?', 'На участке леса площадью ' + A + ' га живёт ' + nf(N) + ' оленей. Какова плотность популяции (особей/га)?', 'A forest of ' + A + ' ha supports ' + nf(N) + ' deer. What is the population density (individuals per ha)?'),
      f1(d), uniq([N * A, A / N, d * 2, d / 2, N + A].map(f1), f1(d)), 'zichlik = son / maydon', 'D = N / A', nf(N) + ' / ' + A + ' = ' + f1(d)), { type: 'dens', A, N, ans: f1(d) });
  }
  function p231(lang) {
    const c0 = pick([1, 2, 3, 5]), lv = R(2, 4); const ans = c0 * Math.pow(10, lv - 1);
    return withMeta(Q(L(lang, 'Zaharli modda har bir trofik darajada 10 baravar to‘planadi (biomagnifikatsiya). Fitoplanktonda konsentratsiya ' + c0 + ' birlik. ' + lv + '-trofik darajadagi organizmda qancha bo‘ladi?', 'Токсин накапливается в 10 раз на каждом трофическом уровне (биомагнификация). У фитопланктона концентрация — ' + c0 + ' ед. Какой она будет у организма ' + lv + '-го уровня?', 'A toxin accumulates ×10 at each trophic level (biomagnification). Phytoplankton have ' + c0 + ' units. What is the concentration at trophic level ' + lv + '?'),
      nf(ans), uniq([c0 * Math.pow(10, lv), c0 * Math.pow(10, lv - 2), c0 * lv * 10, ans / 2].map(nf), nf(ans)), 'Har bosqichda ×10', lv - 1 + ' marta ×10', c0 + ' × 10^' + (lv - 1) + ' = ' + nf(ans)), { type: 'bio', c0, lv, ans: nf(ans) });
  }
  function p232(lang) {
    const GPP = pick([2000, 3000, 5000, 8000, 10000, 15000]), Rr = R(1, 9) * GPP / 10 | 0; const Rv = Math.round(GPP * pick([0.2, 0.3, 0.4, 0.5, 0.6])); const ans = GPP - Rv;
    return withMeta(Q(L(lang, 'Ekotizimda yalpi birlamchi mahsuldorlik (GPP) ' + nf(GPP) + ' kJ/m², produsentlar nafasiga ' + nf(Rv) + ' kJ/m² sarflanadi. Sof birlamchi mahsuldorlik (NPP = GPP − R) qancha?', 'Валовая первичная продукция (GPP) экосистемы — ' + nf(GPP) + ' кДж/м², на дыхание продуцентов тратится ' + nf(Rv) + ' кДж/м². Чему равна чистая первичная продукция (NPP = GPP − R)?', 'Gross primary production (GPP) is ' + nf(GPP) + ' kJ/m² and producers\' respiration uses ' + nf(Rv) + ' kJ/m². What is net primary production (NPP = GPP − R)?'),
      nf(ans), uniq([GPP + Rv, Rv, GPP * Rv / 100, ans / 10, Math.round(ans / 2)].map(nf), nf(ans)), 'NPP = GPP − R', 'Nafasga sarf chiqarib tashlanadi', nf(GPP) + ' − ' + nf(Rv) + ' = ' + nf(ans)), { type: 'npp', GPP, Rv, ans: nf(ans) });
  }

  // ---------- 3-BOB ----------
  function o311(lang) {
    const ch = pick(CHAINS), E = pick([1000000, 2000000, 5000000, 10000000]), k = R(3, 4); const x = E / Math.pow(10, k - 1);
    const kjPerKg = pick([100, 200, 250, 500]); const ans = x / kjPerKg;
    return withMeta(Q(L(lang, 'Zanjir: ' + chainTxt(ch, 5, 'uz') + '. Produsentlarda ' + nf(E) + ' kJ energiya bor. 1 kg «' + names(ch[k - 1], 'uz') + '» tanasida ' + nf(kjPerKg) + ' kJ energiya saqlanadi. Zanjirning oxirgi (' + k + '-) bo‘g‘inida necha kg «' + names(ch[k - 1], 'uz') + '» biomassasi hosil bo‘lishi mumkin? ' + RULE(lang), 'Цепь: ' + chainTxt(ch, 5, 'ru') + '. Энергия продуцентов — ' + nf(E) + ' кДж. В 1 кг «' + names(ch[k - 1], 'ru') + '» запасено ' + nf(kjPerKg) + ' кДж. Сколько кг биомассы «' + names(ch[k - 1], 'ru') + '» (звено ' + k + ') может образоваться? ' + RULE(lang), 'Chain: ' + chainTxt(ch, 5, 'en') + '. Producers hold ' + nf(E) + ' kJ. 1 kg of "' + names(ch[k - 1], 'en') + '" stores ' + nf(kjPerKg) + ' kJ. How many kg of "' + names(ch[k - 1], 'en') + '" biomass (link ' + k + ') can form? ' + RULE(lang)),
      f1(ans), uniq([E / kjPerKg, x * kjPerKg, ans * 10, ans / 10, E / Math.pow(10, k) / kjPerKg].map(f1), f1(ans)), 'Avval energiyani, keyin massani toping', 'E_k = E / 10^(k−1); m = E_k / (kJ/kg)', nf(E) + ' / 10^' + (k - 1) + ' = ' + nf(x) + ' kJ; / ' + nf(kjPerKg) + ' = ' + f1(ans) + ' kg'), { type: 'mass_chain', E, k, kjPerKg, ans: f1(ans) });
  }
  function o312(lang) {
    const k = R(3, 5), m = pick([2, 5, 10, 20, 50]), kjPerKg = pick([1000, 2000, 4000]); const need = m * kjPerKg * Math.pow(10, k - 1);
    return withMeta(Q(L(lang, k + ' bo‘g‘inli zanjirning oxirgi bo‘g‘inida ' + m + ' kg biomassa hosil bo‘lishi kerak (1 kg da ' + nf(kjPerKg) + ' kJ energiya). Produsentlarda kamida qancha energiya (kJ) kerak? ' + RULE(lang), 'В цепи из ' + k + ' звеньев в последнем звене должно образоваться ' + m + ' кг биомассы (в 1 кг ' + nf(kjPerKg) + ' кДж). Сколько кДж минимум нужно продуцентам? ' + RULE(lang), 'In a chain of ' + k + ' links the last link must form ' + m + ' kg of biomass (1 kg holds ' + nf(kjPerKg) + ' kJ). How many kJ must producers hold at least? ' + RULE(lang)),
      nf(need), uniq([m * kjPerKg * Math.pow(10, k), m * kjPerKg * Math.pow(10, k - 2), m * Math.pow(10, k - 1), need / 10, need * 10].map(nf), nf(need)), 'Oxirgi bo‘g‘in energiyasi = m × kJ/kg', 'Produsent = oxirgi × 10^(k−1)', m + ' × ' + nf(kjPerKg) + ' = ' + nf(m * kjPerKg) + ' kJ; × 10^' + (k - 1) + ' = ' + nf(need)), { type: 'need_chain', m, k, kjPerKg, ans: nf(need) });
  }
  function o321(lang) {
    const k = R(3, 5), eff = pick([5, 10, 20]); const E = pick([100000, 500000, 1000000]); const ans = E * Math.pow(eff / 100, k - 1);
    return withMeta(Q(L(lang, 'Ma’lum ekotizimda har trofik o‘tishda energiyaning ' + eff + '% i o‘tadi. Produsentlarda ' + nf(E) + ' kJ bor. ' + k + '-bo‘g‘inga necha kJ yetib boradi?', 'В этой экосистеме на каждом переходе передаётся ' + eff + '% энергии. У продуцентов ' + nf(E) + ' кДж. Сколько кДж дойдёт до звена ' + k + '?', 'In this ecosystem ' + eff + '% of energy passes at each step. Producers hold ' + nf(E) + ' kJ. How much reaches link ' + k + '?'),
      f2(ans), uniq([E * Math.pow(0.1, k - 1), ans * 2, ans / 2, E * eff / 100 * (k - 1), E * Math.pow(eff / 100, k)].map(f2), f2(ans)), 'Har o‘tishda × ulush', 'E · (p)^(k−1)', nf(E) + ' × ' + (eff / 100) + '^' + (k - 1) + ' = ' + f2(ans)), { type: 'eff', E, k, eff, ans: f2(ans) });
  }
  function o322(lang) {
    const prod = pick([100, 200, 400, 800]), g = R(2, 4); const eat = pick([10, 20]); const pop0 = pick([100, 200, 500]); const ans = pop0 * Math.pow(2, g) - eat;
    return withMeta(Q(L(lang, 'Quyonlar populyatsiyasi har avlodda ikki baravar ko‘payadi. Dastlab ' + pop0 + ' ta. ' + g + ' avloddan keyin ' + eat + ' tasi yirtqichlarga yem bo‘ldi. Populyatsiyada nechta quyon qoladi?', 'Популяция зайцев удваивается каждое поколение. Сначала было ' + pop0 + '. Через ' + g + ' поколений ' + eat + ' съели хищники. Сколько зайцев осталось?', 'A hare population doubles each generation, starting with ' + pop0 + '. After ' + g + ' generations ' + eat + ' were eaten by predators. How many hares remain?'),
      nf(ans), uniq([pop0 * Math.pow(2, g), pop0 * g * 2 - eat, pop0 * Math.pow(2, g - 1) - eat, ans + 2 * eat, pop0 * Math.pow(2, g + 1) - eat].map(nf), nf(ans)), 'Avval ko‘payish, keyin yo‘qotish', 'N = N₀·2^g − yeb ketilgan', pop0 + ' × ' + Math.pow(2, g) + ' − ' + eat + ' = ' + nf(ans)), { type: 'dblminus', pop0, g, eat, ans: nf(ans) });
  }

  const T = TT;
  const CHAPTERS = [
    CHP(1, T('1-bob. Oziq zanjiri va 10% qoidasi', 'Глава 1. Пищевая цепь и правило 10%', 'Chapter 1. Food chain and the 10% rule'), T('Trofik daraja, energiya va biomassa o‘tishi', 'Трофические уровни, перенос энергии и биомассы', 'Trophic levels, energy and biomass transfer'), [
      LV(1, T('Trofik darajalar', 'Трофические уровни', 'Trophic levels'), T('Zanjirda o‘rinni aniqlash, bir qadam', 'Положение в цепи, один шаг', 'Position in the chain, one step'), [
        M('1.1.1', T('Trofik darajani aniqlash', 'Определение трофического уровня', 'Finding the trophic level'), '1 — produsent', e111),
        M('1.1.2', T('Bir bosqichli 10% qoidasi', 'Правило 10% на один шаг', 'One-step 10% rule'), 'E₂ = 0,1·E₁', e112)]),
      LV(2, T('Zanjir bo‘ylab hisob', 'Расчёт по цепи', 'Calculation along the chain'), T('Pastga va yuqoriga, biomassa', 'Вниз и вверх, биомасса', 'Down and up, biomass'), [
        M('1.2.1', T('Zanjirning k-bo‘g‘iniga energiya', 'Энергия до k-го звена', 'Energy to link k'), 'E / 10^(k−1)', e121),
        M('1.2.2', T('Produsentlar energiyasini topish', 'Энергия продуцентов по звену', 'Producer energy from a link'), 'E · 10^(k−1)', e122),
        M('1.2.3', T('Biomassa piramidasi', 'Пирамида биомасс', 'Biomass pyramid'), 'm · 10^(k−1)', e123)]),
      LV(3, T('Umumiy va yo‘qotilgan energiya', 'Общая и потерянная энергия', 'Total and lost energy'), T('Barcha bo‘g‘inlar yig‘indisi va yo‘qotish', 'Сумма по звеньям и потери', 'Sum over links and losses'), [
        M('1.3.1', T('Barcha bo‘g‘inlar energiyasi yig‘indisi', 'Сумма энергии всех звеньев', 'Total energy of all links'), 'E + E/10 + ...', e131),
        M('1.3.2', T('Yo‘qotilgan energiya', 'Потерянная энергия', 'Lost energy'), 'E − E/10^(k−1)', e132)])
    ]),
    CHP(2, T('2-bob. Populyatsiya hisoblari', 'Глава 2. Расчёты популяций', 'Chapter 2. Population calculations'), T('Ko‘payish, son o‘zgarishi, zichlik, belgilash usuli, biomagnifikatsiya', 'Рост, изменение численности, плотность, метод мечения, биомагнификация', 'Growth, change, density, mark-recapture, biomagnification'), [
      LV(1, T('Populyatsiya soni', 'Численность популяции', 'Population size'), T('Ikki baravar ko‘payish va son o‘zgarishi', 'Удвоение и изменение численности', 'Doubling and change in numbers'), [
        M('2.1.1', T('Eksponensial ko‘payish', 'Экспоненциальный рост', 'Exponential growth'), 'N = N₀·2^t', p211),
        M('2.1.2', T('Tug‘ilish, o‘lim, migratsiya', 'Рождаемость, смертность, миграция', 'Births, deaths, migration'), 'N₁ = N₀ + T + I − O − E', p212)]),
      LV(2, T('Baholash usullari', 'Методы оценки', 'Estimation methods'), T('Belgilab-qayta tutish va zichlik', 'Метод мечения и плотность', 'Mark-recapture and density'), [
        M('2.2.1', T('Belgilab qayta tutish usuli', 'Метод мечения и повторного отлова', 'Mark-recapture'), 'N = M·C / R', p221),
        M('2.2.2', T('Populyatsiya zichligi', 'Плотность популяции', 'Population density'), 'D = N / A', p222)]),
      LV(3, T('Mahsuldorlik va ifloslanish', 'Продуктивность и загрязнение', 'Productivity and pollution'), T('Biomagnifikatsiya, GPP va NPP', 'Биомагнификация, GPP и NPP', 'Biomagnification, GPP and NPP'), [
        M('2.3.1', T('Biomagnifikatsiya', 'Биомагнификация', 'Biomagnification'), 'c · 10^(k−1)', p231),
        M('2.3.2', T('Sof birlamchi mahsuldorlik', 'Чистая первичная продукция', 'Net primary production'), 'NPP = GPP − R', p232)])
    ]),
    CHP(3, T('3-bob. Olimpiada aralash masalalari', 'Глава 3. Олимпиадные задачи', 'Chapter 3. Olympiad mixed problems'), T('Energiya va massani birga hisoblash, o‘zgaruvchan samaradorlik', 'Совместный расчёт энергии и массы, переменная эффективность', 'Energy and mass together, variable efficiency'), [
      LV(1, T('Energiya va biomassa', 'Энергия и биомасса', 'Energy and biomass'), T('Zanjirda energiyadan massaga o‘tish', 'От энергии к массе по цепи', 'From energy to mass along the chain'), [
        M('3.1.1', T('Oxirgi bo‘g‘in biomassasi', 'Биомасса последнего звена', 'Biomass of the last link'), 'm = E_k / (kJ/kg)', o311),
        M('3.1.2', T('Kerakli produsent energiyasi', 'Нужная энергия продуцентов', 'Required producer energy'), 'E = m·(kJ/kg)·10^(k−1)', o312)]),
      LV(2, T('Murakkab hollar', 'Сложные случаи', 'Complex cases'), T('Boshqa samaradorlik va populyatsiya + yirtqich', 'Другая эффективность и популяция + хищник', 'Other efficiency and population + predator'), [
        M('3.2.1', T('Samaradorligi o‘zgaruvchan zanjir', 'Цепь с другой эффективностью', 'Chain with other efficiency'), 'E · p^(k−1)', o321),
        M('3.2.2', T('Ko‘payish va yirtqich', 'Рост и хищники', 'Growth and predation'), 'N₀·2^g − yeb ketilgan', o322)])
    ])
  ];

  root.MASALA_EKO_BANK = build(CHAPTERS, 11000);
})(typeof window !== 'undefined' ? window : globalThis);
