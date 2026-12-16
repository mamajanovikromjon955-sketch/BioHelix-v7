// ============================================================================
// BIOHELIX V9.7.0 — "FOTOSINTEZ" MASALA YO'NALISHI
// 3 bob: Tenglama va massa/hajm hisoblari / Yorug'lik va qorong'ilik fazalari / O'simlik va muhit.
// Tenglama: 6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O (sof: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂).
// Mr: CO₂ = 44, H₂O = 18, C₆H₁₂O₆ = 180, O₂ = 32; 1 mol gaz = 22,4 L (n.sh.);
// Kalvin sikli: 1 CO₂ ga 3 ATF + 2 NADPH (1 glukoza: 18 ATF, 12 NADPH); 1 ATF = 40 kJ.
// Doimiylar har bir masala matnida beriladi. Javoblar dasturiy hisoblanadi.
// ============================================================================
(function (root) {
  'use strict';
  const K = root.MG_KIT;
  if (!K) return;
  const { R, pick, shuffle, L, Q, TT, M, S, fd, names, withMeta, uniq, nf, LV, CHP, build } = K;

  const MR = 'Mr: CO₂ = 44, H₂O = 18, C₆H₁₂O₆ = 180, O₂ = 32';
  const MRr = 'Mr: CO₂ = 44, H₂O = 18, C₆H₁₂O₆ = 180, O₂ = 32';
  const EQ = '6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O';
  const fl = (x) => fd(x, 2);
  const dist = (list, ans) => uniq(list.map(fl), ans);

  // =================== 1-BOB ===================
  const SUBS = { co2: [TT('karbonat angidrid (CO₂)', 'углекислый газ (CO₂)', 'carbon dioxide (CO₂)'), 6], o2: [TT('kislorod (O₂)', 'кислород (O₂)', 'oxygen (O₂)'), 6], h2o: [TT('sof hosil bo‘lgan suv (6H₂O)', 'вода, образовавшаяся в итоге (6H₂O)', 'water formed (6H₂O)'), 6] };
  function f111(lang) {
    const n = pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]); const key = pick(['co2', 'o2']); const k = SUBS[key][1]; const ans = k * n;
    return withMeta(Q(L(lang, n + ' mol glukoza sintezlanishi uchun fotosintezda (' + EQ + ') ' + (key === 'co2' ? 'necha mol CO₂ sarflanadi?' : 'necha mol O₂ ajraladi?'),
      'Сколько моль ' + (key === 'co2' ? 'CO₂ расходуется' : 'O₂ выделяется') + ' при синтезе ' + n + ' моль глюкозы (' + EQ + ')?',
      'How many moles of ' + (key === 'co2' ? 'CO₂ are consumed' : 'O₂ are released') + ' when ' + n + ' mol of glucose is synthesised (' + EQ + ')?'),
      fl(ans), dist([n, 12 * n, 3 * n, 2 * n, n / 6, 18 * n], fl(ans)), 'Tenglamada glukoza koeffitsiyenti 1, ' + (key === 'co2' ? 'CO₂' : 'O₂') + ' koeffitsiyenti 6', 'mol = 6 × n(glukoza)', '6 × ' + n + ' = ' + fl(ans)), { type: 'mol', n, key, ans: fl(ans) });
  }
  function f112(lang) {
    const N = R(2, 50) * 10; const key = pick(['co2', 'o2', 'h2o_used', 'h2o_net']); const k = { co2: 6, o2: 6, h2o_used: 12, h2o_net: 6 }[key]; const ans = k * N;
    const nm = { co2: L(lang, 'CO₂ molekulalari', 'молекул CO₂ поглощено', 'CO₂ molecules absorbed'), o2: L(lang, 'O₂ molekulalari ajraladi', 'молекул O₂ выделяется', 'O₂ molecules released'), h2o_used: L(lang, 'H₂O molekulalari sarflanadi (fotolizga kiradi)', 'молекул H₂O расходуется', 'H₂O molecules consumed'), h2o_net: L(lang, 'H₂O molekulasi sof sarflanadi (sarflangan − hosil bo‘lgan)', 'молекул H₂O расходуется в итоге (израсходовано − образовано)', 'net H₂O molecules consumed (used − formed)') }[key];
    return withMeta(Q(L(lang, N + ' ta glukoza molekulasi sintezlanganda nechta ' + nm + '? (' + EQ + ')', 'При синтезе ' + N + ' молекул глюкозы: сколько ' + nm + '? (' + EQ + ')', 'When ' + N + ' glucose molecules are synthesised, how many ' + nm + '? (' + EQ + ')'),
      nf(ans), uniq([N, 6 * N, 12 * N, 18 * N, 3 * N].map(nf), nf(ans)), 'Koeffitsiyentlar molekulalar nisbatini beradi', 'son = koeffitsiyent × N', nf(k) + ' × ' + N + ' = ' + nf(ans)), { type: 'molec', N, key, ans: nf(ans) });
  }
  function f121(lang) {
    const g = pick([90, 180, 270, 360, 450, 540, 720, 900, 1800]); const key = pick(['co2', 'o2', 'h2o']); const per = { co2: 264, o2: 192, h2o: 108 }[key]; const ans = g * per / 180;
    const nm = { co2: L(lang, 'CO₂ (sarflandi)', 'CO₂ (расходуется)', 'CO₂ (consumed)'), o2: L(lang, 'O₂ (ajraldi)', 'O₂ (выделяется)', 'O₂ (released)'), h2o: L(lang, 'suv (sof sarf)', 'вода (чистый расход)', 'water (net consumption)') }[key];
    return withMeta(Q(L(lang, 'O‘simlik ' + g + ' g glukoza sintezladi. Necha gramm ' + nm + '? (' + MR + '; sof tenglama 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂)', 'Растение синтезировало ' + g + ' г глюкозы. Сколько граммов: ' + nm + '? (' + MRr + '; суммарно 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂)', 'A plant synthesised ' + g + ' g of glucose. How many grams: ' + nm + '? (' + MRr + '; net 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂)'),
      fl(ans), dist([g, g * 2, ans / 2, g * 44 / 180, ans + 44, ans * 1.5], fl(ans)), 'n(glukoza) = m / 180', 'Moddaning massasi = n × koeff × Mr', 'n = ' + g + ' / 180 = ' + fl(g / 180) + ' mol; ' + per + ' g (1 mol uchun) × ' + fl(g / 180) + ' = ' + fl(ans)), { type: 'mass_fwd', g, key, ans: fl(ans) });
  }
  function f122(lang) {
    const O = pick([96, 192, 288, 384, 480, 576, 960]); const ans = O * 180 / 192;
    return withMeta(Q(L(lang, 'Fotosintezda ' + O + ' g kislorod ajraldi. Necha gramm glukoza sintezlandi? (' + MR + ')', 'При фотосинтезе выделилось ' + O + ' г кислорода. Сколько граммов глюкозы синтезировано? (' + MRr + ')', 'Photosynthesis released ' + O + ' g of oxygen. How many grams of glucose were synthesised? (' + MRr + ')'),
      fl(ans), dist([O, O * 192 / 180, O * 264 / 192, ans * 2, ans / 2], fl(ans)), '6 mol O₂ (192 g) ↔ 1 mol glukoza (180 g)', 'Proporsiya: x / 180 = O / 192', 'x = ' + O + ' × 180 / 192 = ' + fl(ans)), { type: 'mass_rev', O, ans: fl(ans) });
  }
  function f123(lang) {
    const C = pick([132, 264, 396, 528, 660, 792, 1056]); const ans = C * 192 / 264;
    return withMeta(Q(L(lang, 'Barg ' + C + ' g CO₂ ni to‘liq o‘zlashtirdi. Necha gramm O₂ ajraladi? (' + MR + ')', 'Лист полностью усвоил ' + C + ' г CO₂. Сколько граммов O₂ выделится? (' + MRr + ')', 'A leaf fully assimilated ' + C + ' g of CO₂. How many grams of O₂ are released? (' + MRr + ')'),
      fl(ans), dist([C, C * 264 / 192, ans * 2, ans / 2, C * 180 / 264], fl(ans)), '6 CO₂ (264 g) → 6 O₂ (192 g)', 'Proporsiya', 'x = ' + C + ' × 192 / 264 = ' + fl(ans)), { type: 'co2_o2', C, ans: fl(ans) });
  }
  function f131(lang) {
    const n = pick([0.5, 1, 1.5, 2, 2.5, 3]); const V = Math.round(134.4 * n * 10) / 10; const ans = n * 180;
    return withMeta(Q(L(lang, 'Fotosintezda n.sh. da ' + fd(V, 1) + ' L CO₂ o‘zlashtirildi. Necha gramm glukoza sintezlandi? (1 mol gaz = 22,4 L; ' + MR + ')', 'При фотосинтезе усвоено ' + fd(V, 1) + ' л CO₂ (н.у.). Сколько граммов глюкозы синтезировано? (1 моль газа = 22,4 л; ' + MRr + ')', 'Photosynthesis assimilated ' + fd(V, 1) + ' L of CO₂ (STP). How many grams of glucose formed? (1 mol of gas = 22.4 L; ' + MRr + ')'),
      fl(ans), dist([ans * 6, ans / 6, V, ans * 2, ans / 2], fl(ans)), 'n(CO₂) = V / 22,4', '6 mol CO₂ → 1 mol glukoza', 'n(CO₂) = ' + fd(V, 1) + ' / 22,4 = ' + fl(V / 22.4) + ' mol; glukoza = ' + fl(V / 22.4 / 6) + ' mol × 180 = ' + fl(ans)), { type: 'vol_co2', n, V, ans: fl(ans) });
  }
  function f132(lang) {
    const g = pick([45, 90, 135, 180, 270, 360, 540]); const ans = g / 180 * 6 * 22.4;
    return withMeta(Q(L(lang, 'O‘simlik ' + g + ' g glukoza hosil qildi. Ajralgan kislorod hajmi n.sh. da necha litr? (1 mol gaz = 22,4 L)', 'Растение образовало ' + g + ' г глюкозы. Какой объём кислорода (н.у.) выделился, л? (1 моль газа = 22,4 л)', 'A plant formed ' + g + ' g of glucose. What volume of oxygen (STP) was released, in litres? (1 mol of gas = 22.4 L)'),
      fd(ans, 1), uniq([ans / 6, ans * 6, g, ans * 2, ans / 2].map((v) => fd(v, 1)), fd(ans, 1)), 'n(glukoza) = m / 180', 'n(O₂) = 6 × n(glukoza); V = n × 22,4', 'n = ' + fl(g / 180) + '; O₂ = ' + fl(g / 180 * 6) + ' mol; V = ' + fd(ans, 1) + ' L'), { type: 'vol_o2', g, ans: fd(ans, 1) });
  }
  function f133(lang) {
    const n = pick([0.5, 1, 2, 3, 4]); const V = Math.round(134.4 * n * 10) / 10; const what = pick(['o2mass', 'gluc']);
    const ans = what === 'o2mass' ? n * 192 : n * 180;
    return withMeta(Q(L(lang, 'Barg n.sh. da ' + fd(V, 1) + ' L CO₂ yutdi. ' + (what === 'o2mass' ? 'Necha gramm O₂ ajraladi?' : 'Necha gramm glukoza hosil bo‘ladi?') + ' (22,4 L/mol; ' + MR + ')', 'Лист поглотил ' + fd(V, 1) + ' л CO₂ (н.у.). ' + (what === 'o2mass' ? 'Сколько граммов O₂ выделится?' : 'Сколько граммов глюкозы образуется?') + ' (22,4 л/моль; ' + MRr + ')', 'A leaf absorbed ' + fd(V, 1) + ' L of CO₂ (STP). ' + (what === 'o2mass' ? 'How many grams of O₂ are released?' : 'How many grams of glucose form?') + ' (22.4 L/mol; ' + MRr + ')'),
      fl(ans), dist([n * 264, n * 6 * 32 * 6, ans * 2, ans / 2, V], fl(ans)), 'n(CO₂) = V / 22,4; n(O₂) = n(CO₂)', 'm = n × Mr', 'n(CO₂) = ' + fl(V / 22.4) + ' mol → ' + (what === 'o2mass' ? 'O₂ ' + fl(V / 22.4) + ' mol × 32 = ' : 'glukoza ' + fl(V / 22.4 / 6) + ' mol × 180 = ') + fl(ans)), { type: 'vol_mix', n, V, what, ans: fl(ans) });
  }
  function f141(lang) {
    const O = pick([32, 64, 96, 160, 192, 320]); const ans = O * 36 / 32;
    return withMeta(Q(L(lang, 'Ajralgan O₂ ning hammasi suv fotolizidan (2H₂O → 4H⁺ + 4e⁻ + O₂) hosil bo‘ladi. ' + O + ' g O₂ ajralishi uchun necha gramm suv parchalanadi? (Mr: H₂O = 18, O₂ = 32)', 'Весь выделившийся O₂ образуется при фотолизе воды (2H₂O → 4H⁺ + 4e⁻ + O₂). Сколько граммов воды разлагается при выделении ' + O + ' г O₂? (Mr: H₂O = 18, O₂ = 32)', 'All released O₂ comes from water photolysis (2H₂O → 4H⁺ + 4e⁻ + O₂). How many grams of water are split to release ' + O + ' g of O₂? (Mr: H₂O = 18, O₂ = 32)'),
      fl(ans), dist([O, O * 18 / 32, ans * 2, ans / 2, O * 44 / 32], fl(ans)), '2 mol H₂O (36 g) → 1 mol O₂ (32 g)', 'Proporsiya', 'x = ' + O + ' × 36 / 32 = ' + fl(ans)), { type: 'photolysis', O, ans: fl(ans) });
  }
  function f142(lang) {
    const g = pick([15, 30, 45, 60, 90, 135, 180]); const kind = pick(['used', 'formed']); const ans = g / 180 * (kind === 'used' ? 12 : 6) * 18;
    return withMeta(Q(L(lang, g + ' g glukoza sintezlanishida (' + EQ + ') necha gramm suv ' + (kind === 'used' ? 'jami sarflanadi (fotolizga)?' : 'qaytadan hosil bo‘ladi?') + ' (Mr: H₂O = 18, C₆H₁₂O₆ = 180)', 'При синтезе ' + g + ' г глюкозы (' + EQ + ') сколько граммов воды ' + (kind === 'used' ? 'расходуется всего?' : 'образуется вновь?') + ' (Mr: H₂O = 18, C₆H₁₂O₆ = 180)', 'When ' + g + ' g of glucose is synthesised (' + EQ + '), how many grams of water are ' + (kind === 'used' ? 'consumed in total?' : 'formed again?') + ' (Mr: H₂O = 18, C₆H₁₂O₆ = 180)'),
      fl(ans), dist([ans / 2, ans * 2, g, g / 180 * 6 * 18 + g / 180 * 12 * 18, g * 18 / 180], fl(ans)), kind === 'used' ? '12 H₂O' : '6 H₂O', 'm = n(glukoza) × koeff × 18', 'n = ' + fl(g / 180) + ' mol; ' + (kind === 'used' ? 12 : 6) + ' × 18 × ' + fl(g / 180) + ' = ' + fl(ans)), { type: 'water', g, kind, ans: fl(ans) });
  }

  // =================== 2-BOB ===================
  function f211(lang) {
    const O = pick([1, 2, 3, 4, 5, 6, 10, 12]); const what = pick(['h2o', 'nadph', 'e', 'h']); const k = { h2o: 2, nadph: 2, e: 4, h: 4 }[what]; const ans = k * O;
    const nm = { h2o: L(lang, 'mol suv parchalanadi', 'моль воды разлагается', 'mol of water are split'), nadph: L(lang, 'mol NADPH hosil bo‘ladi', 'моль NADPH образуется', 'mol of NADPH are formed'), e: L(lang, 'mol elektron ajraladi', 'моль электронов освобождается', 'mol of electrons are released'), h: L(lang, 'mol H⁺ hosil bo‘ladi', 'моль H⁺ образуется', 'mol of H⁺ are formed') }[what];
    return withMeta(Q(L(lang, 'Yorug‘lik fazasida suv fotolizi: 2H₂O → 4H⁺ + 4e⁻ + O₂. (Har 2 elektron 1 NADPH ni tiklaydi.) ' + O + ' mol O₂ ajralganda necha ' + nm + '?', 'Фотолиз воды: 2H₂O → 4H⁺ + 4e⁻ + O₂ (каждые 2 электрона восстанавливают 1 NADPH). При выделении ' + O + ' моль O₂: сколько ' + nm + '?', 'Water photolysis: 2H₂O → 4H⁺ + 4e⁻ + O₂ (every 2 electrons reduce 1 NADPH). When ' + O + ' mol of O₂ is released, how many ' + nm + '?'),
      S(ans), uniq([O, 2 * O, 4 * O, 6 * O, 8 * O, O / 2], S(ans)), '1 O₂ ← 2 H₂O; elektron 4; NADPH 2', 'Mol = koeff × n(O₂)', k + ' × ' + O + ' = ' + ans), { type: 'photolysis_mol', O, what, ans: S(ans) });
  }
  function f212(lang) {
    const g = pick([1, 2, 3, 4, 5, 10]); const what = pick(['nadph', 'h2o', 'o2']); const k = { nadph: 12, h2o: 12, o2: 6 }[what]; const ans = k * g;
    const nm = { nadph: L(lang, 'NADPH', 'NADPH', 'NADPH'), h2o: L(lang, 'suv fotolizga uchraydi (mol)', 'воды разлагается (моль)', 'water is split (mol)'), o2: L(lang, 'O₂ ajraladi (mol)', 'O₂ выделяется (моль)', 'O₂ is released (mol)') }[what];
    return withMeta(Q(L(lang, g + ' mol glukoza sintezi uchun yorug‘lik fazasida necha mol ' + nm + '? (Kalvin siklida 1 glukoza uchun 12 NADPH kerak; 2 NADPH = 1 O₂ = 2 H₂O)', 'Для синтеза ' + g + ' моль глюкозы в световой фазе: сколько моль ' + nm + '? (в цикле Кальвина на 1 глюкозу нужно 12 NADPH; 2 NADPH = 1 O₂ = 2 H₂O)', 'To synthesise ' + g + ' mol of glucose, how many mol of ' + nm + ' in the light phase? (Calvin cycle needs 12 NADPH per glucose; 2 NADPH = 1 O₂ = 2 H₂O)'),
      S(ans), uniq([g, 2 * g, 6 * g, 12 * g, 18 * g, 24 * g], S(ans)), '1 glukoza = 12 NADPH', '12 NADPH → 6 O₂ → 12 H₂O', k + ' × ' + g + ' = ' + ans), { type: 'light_gluc', g, what, ans: S(ans) });
  }
  function f213(lang) {
    const N = R(2, 40) * 10; const ans = 2 * N;
    return withMeta(Q(L(lang, 'Xloroplastlarda ' + N + ' molekula O₂ ajraldi. Nechta suv molekulasi fotolizga uchragan?', 'В хлоропластах выделилось ' + N + ' молекул O₂. Сколько молекул воды подверглось фотолизу?', N + ' molecules of O₂ were released in chloroplasts. How many water molecules underwent photolysis?'),
      S(ans), uniq([N, 4 * N, N / 2, 6 * N, 3 * N], S(ans)), '2H₂O → O₂', 'suv = 2 × O₂', '2 × ' + N + ' = ' + ans), { type: 'water_molec', N, ans: S(ans) });
  }
  function f221(lang) {
    const N = R(2, 40) * 5; const what = pick(['atf', 'nadph']); const ans = (what === 'atf' ? 3 : 2) * N;
    return withMeta(Q(L(lang, 'Kalvin siklida ' + N + ' ta CO₂ molekulasi biriktirildi (1 CO₂ ga 3 ATF va 2 NADPH sarflanadi). Necha ' + (what === 'atf' ? 'ATF' : 'NADPH') + ' molekulasi sarflandi?', 'В цикле Кальвина связано ' + N + ' молекул CO₂ (на 1 CO₂ идёт 3 ATP и 2 NADPH). Сколько молекул ' + (what === 'atf' ? 'ATP' : 'NADPH') + ' израсходовано?', 'In the Calvin cycle ' + N + ' CO₂ molecules were fixed (each needs 3 ATP and 2 NADPH). How many ' + (what === 'atf' ? 'ATP' : 'NADPH') + ' molecules were used?'),
      S(ans), uniq([N, 2 * N, 3 * N, 6 * N, 5 * N, 18 * N].filter((x) => x !== ans), S(ans)), '1 CO₂ → 3 ATF, 2 NADPH', (what === 'atf' ? '3' : '2') + ' × N', (what === 'atf' ? 3 : 2) + ' × ' + N + ' = ' + ans), { type: 'calvin', N, what, ans: S(ans) });
  }
  function f222(lang) {
    const g = pick([90, 180, 270, 360, 540, 720, 900]); const what = pick(['atf', 'nadph']); const ans = g / 180 * (what === 'atf' ? 18 : 12);
    return withMeta(Q(L(lang, g + ' g glukoza sintezi uchun qorong‘ilik fazasida necha mol ' + (what === 'atf' ? 'ATF' : 'NADPH') + ' sarflanadi? (1 mol glukoza uchun 18 ATF va 12 NADPH; Mr = 180)', 'Сколько моль ' + (what === 'atf' ? 'ATP' : 'NADPH') + ' расходуется в темновой фазе при синтезе ' + g + ' г глюкозы? (на 1 моль глюкозы 18 ATP и 12 NADPH; Mr = 180)', 'How many mol of ' + (what === 'atf' ? 'ATP' : 'NADPH') + ' are used in the dark phase to synthesise ' + g + ' g of glucose? (18 ATP and 12 NADPH per mol of glucose; Mr = 180)'),
      fl(ans), dist([g / 180, ans / 2, ans * 2, g / 180 * 6, g / 180 * 36], fl(ans)), 'n(glukoza) = m / 180', 'Mol = koeff × n(glukoza)', 'n = ' + fl(g / 180) + '; ' + (what === 'atf' ? 18 : 12) + ' × ' + fl(g / 180) + ' = ' + fl(ans)), { type: 'calvin_gluc', g, what, ans: fl(ans) });
  }
  function f223(lang) {
    const n = pick([0.5, 1, 2, 3, 4, 5]); const ans = n * 18 * 40;
    return withMeta(Q(L(lang, n + ' mol glukoza sintezi uchun sarflangan ATF energiyasi necha kJ? (1 mol glukoza uchun 18 ATF; 1 ATF = 40 kJ)', 'Сколько кДж энергии ATP израсходовано на синтез ' + n + ' моль глюкозы? (18 ATP на 1 моль глюкозы; 1 ATP = 40 кДж)', 'How much ATP energy (kJ) is used to synthesise ' + n + ' mol of glucose? (18 ATP per mol of glucose; 1 ATP = 40 kJ)'),
      nf(ans), uniq([n * 18, n * 40, n * 12 * 40, n * 2800, ans * 2].map(nf), nf(ans)), '18 × 40 = 720 kJ / mol', 'E = n × 18 × 40', n + ' × 18 × 40 = ' + nf(ans)), { type: 'atp_energy', n, ans: nf(ans) });
  }
  function f224(lang) {
    const N = R(2, 30) * 5; const ans = 20 * N;
    return withMeta(Q(L(lang, 'Xloroplastda ' + N + ' ta glukoza sintezlandi (18 ATF sarflanib), so‘ng ular mitoxondriyada to‘liq (aerob) parchalandi (38 ATF hosil bo‘ladi). Sof ATF foydasi necha molekula?', 'В хлоропластах синтезировано ' + N + ' молекул глюкозы (затрачено по 18 ATP), затем они полностью (аэробно) расщеплены в митохондриях (по 38 ATP). Какова чистая прибыль ATP (молекул)?', N + ' glucose molecules were synthesised in a chloroplast (18 ATP each) and then fully (aerobically) broken down in mitochondria (38 ATP each). What is the net ATP gain (molecules)?'),
      nf(ans), uniq([38 * N, 18 * N, 56 * N, 2 * N, 36 * N].map(nf), nf(ans)), 'Sof = 38 − 18 = 20 (bitta glukoza uchun)', 'Sof = (38 − 18) × N', '(38 − 18) × ' + N + ' = ' + nf(ans)), { type: 'net_atp', N, ans: nf(ans) });
  }
  function f231(lang) {
    const C = pick([264, 528, 792, 1056]); const what = pick(['atf', 'nadph']); const ans = C / 264 * (what === 'atf' ? 18 : 12);
    return withMeta(Q(L(lang, 'Barg ' + C + ' g CO₂ ni o‘zlashtirdi (Mr = 44). Qorong‘ilik fazasida necha mol ' + (what === 'atf' ? 'ATF' : 'NADPH') + ' sarflanadi? (1 CO₂ ga 3 ATF va 2 NADPH)', 'Лист усвоил ' + C + ' г CO₂ (Mr = 44). Сколько моль ' + (what === 'atf' ? 'ATP' : 'NADPH') + ' расходуется в темновой фазе? (на 1 CO₂ — 3 ATP и 2 NADPH)', 'A leaf assimilated ' + C + ' g of CO₂ (Mr = 44). How many mol of ' + (what === 'atf' ? 'ATP' : 'NADPH') + ' are used in the dark phase? (3 ATP and 2 NADPH per CO₂)'),
      fl(ans), dist([C / 44, C / 44 * (what === 'atf' ? 2 : 3), ans * 2, ans / 2, C / 264], fl(ans)), 'n(CO₂) = m / 44', 'Mol = koeff × n(CO₂)', 'n(CO₂) = ' + fl(C / 44) + ' mol; ' + (what === 'atf' ? 3 : 2) + ' × ' + fl(C / 44) + ' = ' + fl(ans)), { type: 'calvin_mass', C, what, ans: fl(ans) });
  }
  function f232(lang) {
    const V = pick([44.8, 89.6, 134.4, 179.2, 268.8]); const ans = V / 22.4 * 3;
    return withMeta(Q(L(lang, 'Fotosintezda n.sh. da ' + fd(V, 1) + ' L O₂ ajraldi. Shu glukoza sintezi uchun necha mol ATF sarflangan? (22,4 L/mol; 6 mol O₂ ↔ 1 mol glukoza ↔ 18 mol ATF)', 'При фотосинтезе выделилось ' + fd(V, 1) + ' л O₂ (н.у.). Сколько моль ATP израсходовано на синтез глюкозы? (22,4 л/моль; 6 моль O₂ ↔ 1 моль глюкозы ↔ 18 моль ATP)', 'Photosynthesis released ' + fd(V, 1) + ' L of O₂ (STP). How many mol of ATP were used to synthesise this glucose? (22.4 L/mol; 6 mol O₂ ↔ 1 mol glucose ↔ 18 mol ATP)'),
      fl(ans), dist([V / 22.4, V / 22.4 * 6, V / 22.4 * 2, ans / 2, ans * 2], fl(ans)), 'n(O₂) = V / 22,4; glukoza = n(O₂) / 6', 'ATF = 18 × n(glukoza) = 3 × n(O₂)', 'n(O₂) = ' + fl(V / 22.4) + ' → glukoza ' + fl(V / 22.4 / 6) + ' mol → ATF ' + fl(ans)), { type: 'chain_atf', V, ans: fl(ans) });
  }

  // =================== 3-BOB ===================
  function f311(lang) {
    const P = pick([90, 180, 270, 360, 450, 540]); const Rr = pick([36, 45, 72, 90, 108, 135]); if (Rr >= P) return f311(lang);
    const what = pick(['net', 'o2']); const net = P - Rr; const ans = what === 'net' ? net : net / 180 * 192;
    return withMeta(Q(L(lang, 'Barg kun davomida ' + P + ' mg glukoza sintezladi, nafas olishga ' + Rr + ' mg glukoza sarfladi. ' + (what === 'net' ? 'Barg to‘plagan sof glukoza necha mg?' : 'Sof glukoza hisobiga atmosferaga chiqqan sof O₂ massasi necha mg? (180 mg glukozaga 192 mg O₂ to‘g‘ri keladi)') , 'За день лист синтезировал ' + P + ' мг глюкозы, на дыхание израсходовал ' + Rr + ' мг. ' + (what === 'net' ? 'Сколько мг глюкозы накоплено?' : 'Сколько мг чистого O₂ выделено в атмосферу за счёт накопленной глюкозы? (на 180 мг глюкозы — 192 мг O₂)'), 'A leaf synthesised ' + P + ' mg of glucose in a day and used ' + Rr + ' mg for respiration. ' + (what === 'net' ? 'How many mg of glucose accumulated?' : 'How many mg of net O₂ were released to the air (192 mg of O₂ per 180 mg of glucose)?')),
      fl(ans), dist([P, Rr, P + Rr, ans * 2, ans / 2, net * 44 / 180], fl(ans)), 'Sof = sintez − nafas', what === 'o2' ? 'O₂ = sof glukoza × 192 / 180' : 'P − R', 'sof = ' + P + ' − ' + Rr + ' = ' + net + (what === 'o2' ? ' mg → O₂ = ' + net + ' × 192 / 180 = ' + fl(ans) : '')), { type: 'balance', P, Rr, what, ans: fl(ans) });
  }
  function f312(lang) {
    const r = pick([44, 88, 132, 176, 220, 264]); const ans = r / 264 * 180;
    return withMeta(Q(L(lang, 'Kompensatsiya nuqtasida fotosintez va nafas olish tezligi teng. Barg soatiga nafas olish bilan ' + r + ' mg CO₂ chiqarsa, shu paytda fotosintezda soatiga necha mg glukoza hosil bo‘ladi? (6CO₂ = 264, C₆H₁₂O₆ = 180)', 'В точке компенсации скорости фотосинтеза и дыхания равны. Если лист выделяет при дыхании ' + r + ' мг CO₂ в час, сколько мг глюкозы синтезируется в час? (6CO₂ = 264, C₆H₁₂O₆ = 180)', 'At the compensation point photosynthesis equals respiration. If a leaf releases ' + r + ' mg of CO₂ per hour in respiration, how many mg of glucose are made per hour? (6CO₂ = 264, C₆H₁₂O₆ = 180)'),
      fl(ans), dist([r, r * 264 / 180, ans / 2, ans * 2, r * 44 / 180], fl(ans)), 'Fotosintezda yutilgan CO₂ = nafasda chiqqan CO₂ = ' + r + ' mg', '264 mg CO₂ → 180 mg glukoza', 'x = ' + r + ' × 180 / 264 = ' + fl(ans)), { type: 'compensation', r, ans: fl(ans) });
  }
  function f313(lang) {
    const h = pick([8, 10, 12, 14, 16]); const a = pick([10, 15, 20, 25, 30]); const b = pick([2, 3, 4, 5]); const ans = a * h - b * 24;
    if (ans <= 0) return f313(lang);
    return withMeta(Q(L(lang, 'Barg yorug‘likda ' + h + ' soat davomida soatiga ' + a + ' mg glukoza sintezlaydi; sutkaning butun davomida (24 soat) nafas olishga soatiga ' + b + ' mg sarflaydi. Sutkada sof necha mg glukoza to‘planadi?', 'Лист на свету ' + h + ' ч синтезирует по ' + a + ' мг глюкозы в час; дыхание весь день (24 ч) тратит по ' + b + ' мг в час. Сколько мг глюкозы накопится за сутки?', 'A leaf synthesises ' + a + ' mg of glucose per hour for ' + h + ' h in the light and respires ' + b + ' mg per hour all 24 h. How many mg of glucose accumulate per day?'),
      S(ans), uniq([a * h, b * 24, a * h - b * h, a * h - b * (24 - h), a * 24 - b * 24].filter((x) => x !== ans), S(ans)), 'Sintez − nafas (24 soat)', 'a·h − b·24', a + ' × ' + h + ' − ' + b + ' × 24 = ' + ans), { type: 'daily', h, a, b, ans: S(ans) });
  }
  function f321(lang) {
    const N = R(2, 40) * 5; const ans = 20 * N;
    return withMeta(Q(L(lang, 'O‘simlikda ' + N + ' molekula glukoza xloroplastda sintezlanib (18 ATF sarflanadi), shu o‘simlik mitoxondriyasida aerob parchalandi (38 ATF). Qancha sof ATF foyda? Va uning energiyasi necha kJ (1 ATF = 40 kJ)?', 'В растении ' + N + ' молекул глюкозы синтезированы в хлоропластах (18 ATP) и аэробно расщеплены в митохондриях (38 ATP). Чистая прибыль ATP? Ответ — энергия в кДж (1 ATP = 40 кДж).', N + ' glucose molecules are synthesised in chloroplasts (18 ATP each) and broken down aerobically in mitochondria (38 ATP). Give the energy of the net ATP gain in kJ (1 ATP = 40 kJ).'),
      nf(ans * 40), uniq([ans, 38 * N * 40, 18 * N * 40, 56 * N * 40, ans * 2].map(nf), nf(ans * 40)), 'Sof ATF = (38 − 18) × N', 'E = sof ATF × 40', '(38 − 18) × ' + N + ' = ' + ans + ' ATF × 40 = ' + nf(ans * 40) + ' kJ'), { type: 'net_energy', N, ans: nf(ans * 40) });
  }
  function f322(lang) {
    const C = pick([264, 528, 792, 1056]); const ans = C / 264 * 20;
    return withMeta(Q(L(lang, 'O‘simlik ' + C + ' g CO₂ ni o‘zlashtirib glukoza sintezladi; shu glukoza aerob nafas olishda to‘liq yondi. Sof ATF foydasi necha mol? (6CO₂ = 264 g; sintezga 18 ATF, parchalanishda 38 ATF)', 'Растение усвоило ' + C + ' г CO₂ и синтезировало глюкозу; она полностью окислилась при аэробном дыхании. Чистая прибыль ATP (моль)? (6CO₂ = 264 г; синтез — 18 ATP, расщепление — 38 ATP)', 'A plant assimilated ' + C + ' g of CO₂ into glucose, which was then fully oxidised in aerobic respiration. What is the net ATP gain (mol)? (6CO₂ = 264 g; synthesis uses 18 ATP, breakdown gives 38 ATP)'),
      fl(ans), dist([C / 264 * 38, C / 264 * 18, C / 44 * 20, ans * 2, ans / 2], fl(ans)), 'n(glukoza) = m(CO₂) / 264', 'Sof = 20 × n(glukoza)', 'n(glukoza) = ' + fl(C / 264) + ' mol × 20 = ' + fl(ans)), { type: 'net_atp_mass', C, ans: fl(ans) });
  }
  function f323(lang) {
    const V = pick([22.4, 44.8, 67.2, 89.6, 112, 134.4, 179.2]); const what = pick(['atf', 'kj']); const nO = V / 22.4; const atf = nO * 3; const ans = what === 'atf' ? atf : atf * 40;
    return withMeta(Q(L(lang, 'Barg n.sh. da ' + fd(V, 1) + ' L O₂ ajratdi. Shu glukoza sintezi uchun ' + (what === 'atf' ? 'necha mol ATF' : 'necha kJ ATF energiyasi') + ' sarflangan? (22,4 L/mol; 6 mol O₂ ↔ 1 mol glukoza ↔ 18 mol ATF; 1 ATF = 40 kJ)', 'Лист выделил ' + fd(V, 1) + ' л O₂ (н.у.). ' + (what === 'atf' ? 'Сколько моль ATP' : 'Сколько кДж энергии ATP') + ' затрачено на синтез этой глюкозы? (22,4 л/моль; 6 моль O₂ ↔ 1 моль глюкозы ↔ 18 моль ATP; 1 ATP = 40 кДж)', 'A leaf released ' + fd(V, 1) + ' L of O₂ (STP). ' + (what === 'atf' ? 'How many mol of ATP' : 'How many kJ of ATP energy') + ' were spent to synthesise this glucose? (22.4 L/mol; 6 mol O₂ ↔ 1 mol glucose ↔ 18 mol ATP; 1 ATP = 40 kJ)'),
      fl(ans), dist([nO, nO * 6, nO * 18, ans * 2, ans / 2, atf * 20], fl(ans)), 'n(O₂) = V / 22,4; ATF = 3 × n(O₂)', what === 'kj' ? 'E = ATF × 40' : 'ATF = 18 × glukoza', 'n(O₂) = ' + fl(nO) + ' → ATF = ' + fl(atf) + (what === 'kj' ? ' mol × 40 = ' + fl(ans) + ' kJ' : ' mol')), { type: 'olymp_atf', V, what, ans: fl(ans) });
  }

  const T = TT;
  const CHAPTERS = [
    CHP(1, T('1-bob. Fotosintez tenglamasi', 'Глава 1. Уравнение фотосинтеза', 'Chapter 1. Photosynthesis equation'), T('Mol, massa, hajm va suv hisoblari', 'Расчёты по молям, массе, объёму и воде', 'Moles, mass, volume and water'), [
      LV(1, T('Tenglama va mol', 'Уравнение и моли', 'Equation and moles'), T('Eng oddiy: koeffitsiyentlar bo‘yicha mol va molekula', 'Самое простое: моли и молекулы по коэффициентам', 'Easiest: moles and molecules from coefficients'), [
        M('1.1.1', T('Mol hisobi (glukoza → CO₂, O₂)', 'Моли (глюкоза → CO₂, O₂)', 'Moles (glucose → CO₂, O₂)'), '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', f111),
        M('1.1.2', T('Molekulalar soni', 'Число молекул', 'Number of molecules'), 'koeffitsiyent × N', f112)]),
      LV(2, T('Massa hisoblari', 'Расчёты по массе', 'Mass calculations'), T('Gramm → gramm (Mr bilan)', 'Граммы → граммы (через Mr)', 'Grams → grams (using Mr)'), [
        M('1.2.1', T('Glukoza massasidan CO₂, O₂, suv', 'Из массы глюкозы: CO₂, O₂, вода', 'From glucose mass: CO₂, O₂, water'), 'n = m / Mr', f121),
        M('1.2.2', T('O₂ massasidan glukoza massasi', 'Из массы O₂ — масса глюкозы', 'Glucose mass from O₂ mass'), '192 g O₂ ↔ 180 g glukoza', f122),
        M('1.2.3', T('CO₂ massasidan O₂ massasi', 'Из массы CO₂ — масса O₂', 'O₂ mass from CO₂ mass'), '264 g CO₂ → 192 g O₂', f123)]),
      LV(3, T('Gaz hajmi (n.sh.)', 'Объём газов (н.у.)', 'Gas volumes (STP)'), T('22,4 L/mol bilan', 'С 22,4 л/моль', 'Using 22.4 L/mol'), [
        M('1.3.1', T('CO₂ hajmidan glukoza massasi', 'По объёму CO₂ — масса глюкозы', 'Glucose mass from CO₂ volume'), 'n = V / 22,4', f131),
        M('1.3.2', T('Glukozadan ajralgan O₂ hajmi', 'Объём O₂ по массе глюкозы', 'O₂ volume from glucose mass'), 'V = n × 22,4', f132),
        M('1.3.3', T('CO₂ hajmidan O₂ yoki glukoza', 'По объёму CO₂ — O₂ или глюкоза', 'O₂ or glucose from CO₂ volume'), 'V(CO₂) = V(O₂)', f133)]),
      LV(4, T('Suvning roli', 'Роль воды', 'The role of water'), T('Foliz va sof suv sarfi', 'Фотолиз и чистый расход воды', 'Photolysis and net water use'), [
        M('1.4.1', T('O₂ ning manbai — suv fotolizi', 'Источник O₂ — фотолиз воды', 'O₂ source: water photolysis'), '2H₂O → O₂', f141),
        M('1.4.2', T('Sarflangan va hosil bo‘lgan suv', 'Израсходованная и образовавшаяся вода', 'Water used and formed'), '12 H₂O sarf, 6 H₂O hosil', f142)])
    ]),
    CHP(2, T('2-bob. Yorug‘lik va qorong‘ilik fazalari', 'Глава 2. Световая и темновая фазы', 'Chapter 2. Light and dark phases'), T('Fotoliz, NADPH, ATF, Kalvin sikli, energiya', 'Фотолиз, NADPH, ATP, цикл Кальвина, энергия', 'Photolysis, NADPH, ATP, Calvin cycle, energy'), [
      LV(1, T('Yorug‘lik fazasi', 'Световая фаза', 'Light phase'), T('Suv fotolizi, NADPH, elektron', 'Фотолиз воды, NADPH, электроны', 'Water photolysis, NADPH, electrons'), [
        M('2.1.1', T('O₂ dan suv, NADPH, e⁻, H⁺', 'Из O₂: вода, NADPH, e⁻, H⁺', 'From O₂: water, NADPH, e⁻, H⁺'), '2H₂O → 4H⁺ + 4e⁻ + O₂', f211),
        M('2.1.2', T('Glukoza uchun NADPH, suv, O₂', 'На глюкозу: NADPH, вода, O₂', 'Per glucose: NADPH, water, O₂'), '12 NADPH = 6 O₂ = 12 H₂O', f212),
        M('2.1.3', T('O₂ molekulalaridan suv molekulalari', 'Из молекул O₂ — молекулы воды', 'Water molecules from O₂ molecules'), 'suv = 2 × O₂', f213)]),
      LV(2, T('Qorong‘ilik fazasi (Kalvin)', 'Темновая фаза (Кальвин)', 'Dark phase (Calvin)'), T('ATF, NADPH, energiya, sof ATF', 'ATP, NADPH, энергия, чистый ATP', 'ATP, NADPH, energy, net ATP'), [
        M('2.2.1', T('CO₂ molekulalariga ATF va NADPH', 'ATP и NADPH на молекулы CO₂', 'ATP and NADPH per CO₂'), '1 CO₂: 3 ATF + 2 NADPH', f221),
        M('2.2.2', T('Glukoza massasidan ATF va NADPH', 'Из массы глюкозы: ATP и NADPH', 'ATP and NADPH from glucose mass'), '1 glukoza: 18 ATF, 12 NADPH', f222),
        M('2.2.3', T('Sintezga sarflangan ATF energiyasi', 'Энергия ATP, затраченная на синтез', 'ATP energy spent on synthesis'), '18 × 40 = 720 kJ', f223),
        M('2.2.4', T('Sintez + nafas: sof ATF', 'Синтез + дыхание: чистый ATP', 'Synthesis + respiration: net ATP'), '38 − 18 = 20', f224)]),
      LV(3, T('Fazalarni bog‘lash', 'Связь фаз', 'Linking the phases'), T('CO₂ va O₂ dan ATF', 'ATP по CO₂ и O₂', 'ATP from CO₂ and O₂'), [
        M('2.3.1', T('CO₂ massasidan ATF va NADPH', 'Из массы CO₂: ATP и NADPH', 'ATP and NADPH from CO₂ mass'), 'n(CO₂) = m / 44', f231),
        M('2.3.2', T('O₂ hajmidan ATF', 'ATP по объёму O₂', 'ATP from O₂ volume'), 'ATF = 3 × n(O₂)', f232)])
    ]),
    CHP(3, T('3-bob. O‘simlik va muhit (olimpiada)', 'Глава 3. Растение и среда (олимпиада)', 'Chapter 3. Plant and environment (olympiad)'), T('Balans, kompensatsiya nuqtasi, ATF bilan integratsiya', 'Баланс, точка компенсации, интеграция с ATP', 'Balance, compensation point, integration with ATP'), [
      LV(1, T('Fotosintez va nafas balansi', 'Баланс фотосинтеза и дыхания', 'Photosynthesis–respiration balance'), T('Sof to‘planish, kompensatsiya, sutkalik hisob', 'Накопление, компенсация, суточный расчёт', 'Net accumulation, compensation, daily total'), [
        M('3.1.1', T('Sof glukoza va O₂', 'Чистая глюкоза и O₂', 'Net glucose and O₂'), 'sof = sintez − nafas', f311),
        M('3.1.2', T('Kompensatsiya nuqtasi', 'Точка компенсации', 'Compensation point'), 'CO₂(yutilgan) = CO₂(chiqqan)', f312),
        M('3.1.3', T('Sutkalik glukoza balansi', 'Суточный баланс глюкозы', 'Daily glucose balance'), 'a·h − b·24', f313)]),
      LV(2, T('Fotosintez + energiya almashinuvi', 'Фотосинтез + энергетический обмен', 'Photosynthesis + energy metabolism'), T('Sof ATF va energiya (ATF yo‘nalishi bilan bog‘liq)', 'Чистый ATP и энергия (связь с разделом ATP)', 'Net ATP and energy (links to the ATP track)'), [
        M('3.2.1', T('Sof ATF energiyasi (kJ)', 'Энергия чистого ATP (кДж)', 'Net ATP energy (kJ)'), '(38 − 18) × N × 40', f321),
        M('3.2.2', T('CO₂ massasidan sof ATF', 'Чистый ATP по массе CO₂', 'Net ATP from CO₂ mass'), '20 × n(glukoza)', f322),
        M('3.2.3', T('O₂ hajmidan ATF va energiya', 'ATP и энергия по объёму O₂', 'ATP and energy from O₂ volume'), 'ATF = 3 × n(O₂)', f323)])
    ])
  ];

  root.MASALA_FOTO_BANK = build(CHAPTERS, 9000);
})(typeof window !== 'undefined' ? window : globalThis);
