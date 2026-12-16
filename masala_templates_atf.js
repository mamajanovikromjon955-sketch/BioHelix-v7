// ============================================================================
// BIOHELIX V9.4.0 — "ENERGIYA ALMASHINUVI (ATF)" MASALA SHABLONLARI
// Manba: «ATF: 87 ta Tip Masalalar va Eng Sodda Yechimlar» (BioPro darslari, A.S.U asosida)
// Tuzilma: bob -> daraja -> bosqich. 87 ta tip + 2 ta kirish bosqichi (N1, N2) = 89 bosqich.
// Har bir bosqich: namuna (PDF dagi 1-masala ma'lumotlari bilan) + tasodifiy mashq generatori.
// Javob doim dasturiy hisoblanadi (qo'lda yozilgan javob yo'q).
// ============================================================================
(function (root) {
  'use strict';

  const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rd = (n) => Math.round(n * 1e6) / 1e6;
  const fmt = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
  const fmt1 = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
  const S = String;
  const TT = (uz, ru, en) => ({ uz: uz, ru: ru || uz, en: en || uz });
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- variantlar yig'ish ----------
  function bump(c, p) {
    const m = c.match(/-?\d+(?:,\d+)?/);
    if (!m) return c + ' (' + p + ')';
    const v = parseFloat(m[0].replace(',', '.'));
    const step = Math.max(1, Math.round(Math.abs(v) * 0.2));
    return c.replace(m[0], fmt(v + p * step));
  }
  const asStr = (x, f) => (typeof x === 'number' ? (f || fmt)(x) : S(x));
  function buildOpts(correct, dis, f) {
    const c = asStr(correct, f);
    const u = [c];
    (dis || []).forEach((d) => { d = asStr(d, f); if (d && d.indexOf('NaN') < 0 && d.indexOf('Infinity') < 0 && u.indexOf(d) < 0 && u.length < 4) u.push(d); });
    let p = 1;
    while (u.length < 4) {
      const g = bump(c, (p % 2 ? 1 : -1) * Math.ceil(p / 2));
      if (u.indexOf(g) < 0 && !/(^|[^a-z])-\d/.test(g)) u.push(g);
      p++;
      if (p > 60) u.push(c + ' (' + p + ')');
    }
    const idx = shuffle([0, 1, 2, 3]);
    return { options: idx.map((i) => u[i]), correctIndex: idx.indexOf(0) };
  }
  function Q(text, correct, dis, steps, f) {
    const o = buildOpts(correct, dis, f);
    return { problemText: text, options: o.options, correctIndex: o.correctIndex, hint1: '', hint2: (steps && steps[0]) || '', fullSolution: (steps || []).join('\n') };
  }
  function nd(ans, extras) {
    const ex = shuffle((extras || []).map(rd)).filter((x) => x > 0 && x !== ans && isFinite(x));
    const step = Math.max(1, Math.round(ans * 0.25));
    const g = shuffle([ans * 2, ans / 2, ans * 3, ans + step, ans - step, ans * 1.5, ans + 10, ans / 4].map(rd)).filter((x) => x > 0 && x !== ans && isFinite(x));
    return ex.concat(g);
  }

  // ============================================================================
  // 1. TAYANCH KATALOG: 1 mol glukozaga to'g'ri keladigan kattaliklar
  // ============================================================================
  const PH = {};
  function defPH(scope, key, c, u, g, a, noun) { PH[scope + '.' + key] = { scope: scope, key: key, c: c, u: u, g: g, a: a, noun: noun }; }
  defPH('an', 'glu_mol', 1, 'mol', (n) => n + ' mol glukoza chala parchalandi', 'parchalangan glukoza miqdorini (mol)', 'glukoza');
  defPH('an', 'glu_g', 180, 'g', (n) => n + ' g glukoza chala parchalandi', 'parchalangan glukoza massasini (g)', 'glukoza massasi');
  defPH('an', 'lac_mol', 2, 'mol', (n) => n + ' mol sut kislota hosil bo‘ldi', 'hosil bo‘lgan sut kislota miqdorini (mol)', 'sut kislota');
  defPH('an', 'atf', 2, 'mol', (n) => n + ' mol ATF hosil bo‘ldi', 'hosil bo‘lgan ATF miqdorini (mol)', 'ATF');
  defPH('an', 'adf', 2, 'mol', (n) => n + ' mol ADF sarflandi', 'sarflangan ADF miqdorini (mol)', 'ADF');
  defPH('an', 'p', 2, 'mol', (n) => n + ' mol H₃PO₄ sarflandi', 'sarflangan fosfat kislota miqdorini (mol)', 'H₃PO₄');
  defPH('an', 'h2o', 2, 'mol', (n) => 'fosforlanishda ' + n + ' mol suv hosil bo‘ldi', 'fosforlanishda hosil bo‘lgan suv miqdorini (mol)', 'suv');
  defPH('an', 'E', 200, 'kJ', (n) => n + ' kJ umumiy energiya ajralib chiqdi', 'ajralib chiqqan umumiy energiyani (kJ)', 'umumiy energiya');
  defPH('an', 'atfE', 80, 'kJ', (n) => 'ATF da ' + n + ' kJ energiya to‘plandi', 'ATF da to‘plangan energiyani (kJ)', 'ATF dagi energiya');
  defPH('an', 'heat', 120, 'kJ', (n) => n + ' kJ energiya issiqlik sifatida tarqaldi', 'issiqlik sifatida tarqalgan energiyani (kJ)', 'issiqlik');
  defPH('an', 'd_ha', 40, 'kJ', (n) => 'issiqlik sifatida tarqalgan energiya va ATF da saqlangan energiya farqi ' + n + ' kJ bo‘ldi', 'parchalangan glukoza miqdorini (mol)', 'issiqlik va ATF farqi');
  defPH('ae', 'lac', 2, 'mol', (n) => n + ' mol sut kislota parchalandi', 'parchalangan sut kislota miqdorini (mol)', 'sut kislota');
  defPH('ae', 'atf', 36, 'mol', (n) => n + ' mol ATF hosil bo‘ldi', 'hosil bo‘lgan ATF miqdorini (mol)', 'ATF');
  defPH('ae', 'atfE', 1440, 'kJ', (n) => 'ATF da ' + n + ' kJ energiya to‘plandi', 'ATF da to‘plangan energiyani (kJ)', 'ATF dagi energiya');
  defPH('ae', 'heat', 1160, 'kJ', (n) => n + ' kJ energiya issiqlik sifatida tarqaldi', 'issiqlik sifatida tarqalgan energiyani (kJ)', 'issiqlik');
  defPH('ae', 'E', 2600, 'kJ', (n) => n + ' kJ umumiy energiya ajralib chiqdi', 'ajralib chiqqan umumiy energiyani (kJ)', 'umumiy energiya');
  defPH('ae', 'co2', 6, 'mol', (n) => n + ' mol CO₂ hosil bo‘ldi', 'hosil bo‘lgan CO₂ miqdorini (mol)', 'CO₂');
  defPH('ae', 'h2o', 42, 'mol', (n) => n + ' mol H₂O hosil bo‘ldi', 'hosil bo‘lgan suv miqdorini (mol)', 'H₂O');
  defPH('ae', 'd_ah', 280, 'kJ', (n) => 'mitoxondriyada ATF da yig‘ilgan energiya issiqlik energiyasidan ' + n + ' kJ ga ko‘p bo‘ldi', 'ATF da to‘plangan energiya va tarqalib ketgan issiqlik farqini (kJ)', 'ATF energiyasi va issiqlik farqi');
  defPH('ae', 'd_wa', 6, 'mol', (n) => 'hosil bo‘lgan suv va ATF molekulalari farqi ' + n + ' ga teng bo‘ldi', 'hosil bo‘lgan suv va ATF molekulalari farqini (mol)', 'suv va ATF farqi');
  defPH('ae', 'sum', 84, 'mol', (n) => 'hosil bo‘lgan CO₂, H₂O va ATF miqdorlari yig‘indisi ' + n + ' mol bo‘ldi', 'hosil bo‘lgan CO₂, H₂O va ATF miqdorlari yig‘indisini (mol)', 'CO₂ + H₂O + ATF yig‘indisi');
  defPH('ae', 'd_tot', 160, 'kJ', (n) => 'ATF energiyasi va umumiy issiqlik farqi ' + n + ' kJ bo‘ldi', 'ATF energiyasi va umumiy issiqlik farqini (kJ)', 'ATF energiyasi va issiqlik farqi');
  defPH('fu', 'glu', 1, 'mol', (n) => n + ' mol glukoza to‘liq parchalandi', 'parchalangan glukoza miqdorini (mol)', 'glukoza');
  defPH('fu', 'atf', 38, 'mol', (n) => 'jami ' + n + ' mol ATF hosil bo‘ldi', 'hosil bo‘lgan ATF miqdorini (mol)', 'ATF');
  defPH('fu', 'h2o', 44, 'mol', (n) => 'jami ' + n + ' mol H₂O hosil bo‘ldi', 'parchalangan glukoza miqdorini (mol)', 'H₂O');
  defPH('ph', 'glu', 1, 'mol', (n) => n + ' mol glukoza sintezlandi', 'sintezlangan glukoza miqdorini (mol)', 'glukoza');
  defPH('ph', 'atf', 18, 'mol', (n) => 'stromada ' + n + ' mol ATF sarflandi', 'stromada sarflangan ATF miqdorini (mol)', 'ATF');
  defPH('ph', 'E', 720, 'kJ', (n) => 'ATF dan ' + n + ' kJ energiya sarflandi', 'ATF dan sarflangan energiyani (kJ)', 'ATF energiyasi');

  const PRE = {
    an: 'Energiya almashinuvining anaerob (chala parchalanish) bosqichida',
    ae: 'Energiya almashinuvining aerob (3-bosqich, mitoxondriya) bosqichida',
    fu: 'Glukozaning to‘liq parchalanishida',
    ph: 'Fotosintezda'
  };

  // Mutanosiblik asosidagi umumiy generator: berilgan kattalik -> so'ralgan kattalik
  function LIN(o) {
    return function (lang, sample) {
      const gs = o.gs, as = o.as || o.gs;
      const G = PH[gs + '.' + o.g], A = PH[as + '.' + o.a];
      const k = sample ? o.sk : pick(o.ks || [1, 2, 3, 4, 5, 6, 8, 10]);
      const gv = rd(G.c * k);
      const ans = rd(A.c * k);
      const text = o.text ? o.text(fmt(gv), A) : (PRE[gs] + ' ' + G.g(fmt(gv)) + '. ' + cap(A.a) + ' aniqlang.');
      const extras = Object.keys(PH).filter((key) => PH[key].scope === as && PH[key].u === A.u).map((key) => rd(PH[key].c * k)).concat(G.u === A.u ? [gv] : []).filter((v) => v !== ans);
      const st = [];
      if (G.c === 1 && G.noun === 'glukoza') st.push('1-qadam. Berilgan glukoza miqdori: ' + fmt(gv) + ' mol.');
      else st.push('1-qadam. 1 mol glukozaga ' + fmt(G.c) + ' ' + G.u + ' (' + G.noun + ') to‘g‘ri keladi. Demak glukoza = ' + fmt(gv) + ' ÷ ' + fmt(G.c) + ' = ' + fmt(k) + ' mol.');
      if (A.c === 1 && A.noun === 'glukoza') st.push('2-qadam. Glukoza miqdori = ' + fmt(k) + ' mol.');
      else st.push('2-qadam. 1 mol glukozadan ' + fmt(A.c) + ' ' + A.u + ' (' + A.noun + ') hosil bo‘ladi. ' + fmt(k) + ' × ' + fmt(A.c) + ' = ' + fmt(ans) + ' ' + A.u + '.');
      st.push('Javob: ' + fmt(ans) + ' ' + A.u + '.');
      return Q(text, ans, nd(ans, extras), st);
    };
  }

  // ============================================================================
  // 2. KIRISH BOSQICHLARI va A-BLOK
  // ============================================================================
  function gN1(lang, sample) {
    const subs = [['glukoza', 180], ['sut kislota', 90], ['suv', 18]];
    let sub, dir, n;
    if (sample) { sub = subs[0]; dir = 0; n = 3; } else { sub = pick(subs); dir = R(0, 1); n = pick([1, 2, 3, 4, 5, 6, 8, 10, 0.5, 1.5, 2.5]); }
    const M = sub[1], m = rd(n * M);
    const others = subs.filter((s) => s !== sub).map((s) => s[1]);
    if (dir === 0) {
      return Q(fmt(m) + ' g ' + sub[0] + ' necha mol bo‘ladi?', n, nd(n, others.map((M2) => m / M2)),
        ['1-qadam. ' + sub[0] + 'ning 1 moli ' + M + ' g keladi.', '2-qadam. mol = massa ÷ ' + M + ' = ' + fmt(m) + ' ÷ ' + M + ' = ' + fmt(n) + '.', 'Javob: ' + fmt(n) + ' mol.']);
    }
    return Q(fmt(n) + ' mol ' + sub[0] + ' necha gramm keladi?', m, nd(m, others.map((M2) => n * M2)),
      ['1-qadam. ' + sub[0] + 'ning 1 moli ' + M + ' g keladi.', '2-qadam. massa = mol × ' + M + ' = ' + fmt(n) + ' × ' + M + ' = ' + fmt(m) + '.', 'Javob: ' + fmt(m) + ' g.']);
  }
  function gN2(lang, sample) {
    const v = sample ? 0 : R(0, 2);
    const n = sample ? 6 : R(2, 15);
    if (v === 0) {
      return Q(fmt(n) + ' mol ATF hosil bo‘lgan bo‘lsa, ATF da necha kJ energiya to‘plangan?', n * 40, nd(n * 40, [n * 80, n * 20, n]),
        ['1-qadam. 1 ATF ↔ 40 kJ energiya.', '2-qadam. ' + n + ' × 40 = ' + n * 40 + ' kJ.', 'Javob: ' + n * 40 + ' kJ.']);
    }
    if (v === 1) {
      return Q('ATF da ' + n * 40 + ' kJ energiya to‘plangan bo‘lsa, necha mol ATF hosil bo‘lgan?', n, nd(n, [n * 40, n * 80, n / 2]),
        ['1-qadam. 1 ATF ↔ 40 kJ energiya.', '2-qadam. ' + n * 40 + ' ÷ 40 = ' + n + ' mol ATF.', 'Javob: ' + n + ' mol.']);
    }
    return Q(n + ' mol ATF hosil bo‘lishi uchun necha mol ADF va necha mol H₃PO₄ kerak? (ADF; H₃PO₄)', n + '; ' + n, [n + '; ' + 2 * n, 2 * n + '; ' + n, n + '; ' + (n + 2)],
      ['1-qadam. ADF + H₃PO₄ → ATF + H₂O: 1 ATF uchun 1 ADF va 1 H₃PO₄ kerak.', '2-qadam. ' + n + ' ATF uchun ' + n + ' ADF va ' + n + ' H₃PO₄.', 'Javob: ' + n + '; ' + n + '.']);
  }

  function gA13(lang, sample) {
    const gv = sample ? 700 : pick([100, 150, 200, 250, 300, 350, 450, 500, 600, 700, 800, 900, 1000, 1500]);
    const ans = rd(gv / 5);
    return Q('Glikolizda ' + gv + ' g sut kislota hosil bo‘lgan bo‘lsa, fosforlanishdan hosil bo‘lgan suv massasini (g) aniqlang.', ans, nd(ans, [gv / 2, gv * 5, gv / 10]),
      ['1-qadam. 1 mol sut kislota 90 g, 1 mol suv 18 g. Sut kislota suvdan 90 ÷ 18 = 5 marta og‘ir (1 mol sut kislotaga 1 mol suv to‘g‘ri keladi).', '2-qadam. Suv massasi = ' + gv + ' ÷ 5 = ' + fmt(ans) + ' g.', 'Javob: ' + fmt(ans) + ' g.']);
  }
  function gA15(lang, sample) {
    const items = [['glukoza', 1, 'glukoza'], ['hosil bo‘lgan sut kislota', 2, 'sut kislota'], ['hosil bo‘lgan ATF', 2, 'ATF'], ['fosforlanishdan hosil bo‘lgan suv', 2, 'suv']];
    let sel, x, ask;
    if (sample) { sel = [items[0], items[3]]; x = 9; ask = 'E'; } else { sel = shuffle(items).slice(0, R(2, 3)); x = R(2, 12); ask = pick(['E', 'atfE', 'heat']); }
    const coef = sel.reduce((s, i) => s + i[1], 0), sum = coef * x;
    const A = { E: [200, 'ajralib chiqqan umumiy energiyani (kJ)'], atfE: [80, 'ATF da to‘plangan energiyani (kJ)'], heat: [120, 'issiqlik sifatida tarqalgan energiyani (kJ)'] }[ask];
    const ans = A[0] * x;
    return Q('Anaerob bosqichda ' + (sample ? 'parchalangan glukoza va hosil bo‘lgan suv molekulalari' : sel.map((i) => (i[1] === 1 ? 'parchalangan ' : '') + i[2]).join(' va ') + ' miqdorlari') + ' soni yig‘indisi ' + sum + ' mol bo‘lsa, ' + A[1] + ' aniqlang.', ans,
      nd(ans, [sum * A[0], 200 * x, 80 * x, 120 * x]),
      ['1-qadam. Glukoza = x mol deb olamiz: ' + sel.map((i) => i[2] + ' = ' + (i[1] === 1 ? '' : i[1]) + 'x').join(', ') + '.',
        '2-qadam. Yig‘indi: ' + sel.map((i) => (i[1] === 1 ? '' : i[1]) + 'x').join(' + ') + ' = ' + coef + 'x = ' + sum + ' → x = ' + x + ' mol.',
        '3-qadam. Energiya = x × ' + A[0] + ' = ' + x + ' × ' + A[0] + ' = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gA16(lang, sample) {
    const x = sample ? 2 : R(1, 6), a = sample ? 50 : pick([10, 20, 30, 40, 50, 60, 90]);
    const tot = a + 200 * x, atfE = 80 * x;
    return Q('Glukozaning chala parchalanishidan umumiy ' + tot + ' kJ energiya ajralib chiqdi. ATF da to‘plangan energiya ' + atfE + ' kJ bo‘lsa, 1-bosqichda hosil bo‘lgan issiqlik miqdorini (kJ) aniqlang.', a,
      nd(a, [tot - atfE, tot - 120 * x, 200 * x - atfE, a + 40]),
      ['1-qadam. 1 mol glukozadan ATF da 80 kJ to‘planadi: glukoza = ' + atfE + ' ÷ 80 = ' + x + ' mol.', '2-qadam. II bosqichda ' + x + ' × 200 = ' + 200 * x + ' kJ ajraladi.', '3-qadam. I bosqich = umumiy − II bosqich = ' + tot + ' − ' + 200 * x + ' = ' + a + ' kJ.', 'Javob: ' + a + ' kJ.']);
  }
  function gA17(lang, sample) {
    const x = sample ? 3 : R(2, 6), a = sample ? 60 : pick([20, 30, 40, 50, 60, 80]);
    const h = 120 * x, tot = a + 200 * x, ans = a + 40 * x;
    return Q('Glikolizda ' + h + ' kJ energiya issiqlik sifatida tarqalib, anaerob sharoitda umumiy ' + tot + ' kJ energiya hosil bo‘lgan bo‘lsa, anaerob sharoitda hosil bo‘lgan issiqlik va sitoplazmada ATF da to‘plangan energiya farqini (kJ) aniqlang.', ans,
      nd(ans, [40 * x, a, tot - 80 * x, h - 80 * x + 40]),
      ['1-qadam. Glikoliz issiqligi ' + h + ' kJ → glukoza = ' + h + ' ÷ 120 = ' + x + ' mol.', '2-qadam. II bosqich: umumiy ' + 200 * x + ' kJ, ATF da ' + 80 * x + ' kJ. I bosqich = ' + tot + ' − ' + 200 * x + ' = ' + a + ' kJ.', '3-qadam. Jami anaerob issiqlik = ' + a + ' + ' + h + ' = ' + (a + h) + ' kJ.', '4-qadam. Farq = ' + (a + h) + ' − ' + 80 * x + ' = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gA18(lang, sample) {
    let n, p;
    if (sample) { n = 20; p = 25; } else { do { n = pick([20, 40, 50, 60, 80, 100]); p = pick([10, 20, 25, 40, 50, 60, 75, 80]); } while ((n * p) % 100 !== 0); }
    const part = n * p / 100, ans = 2 * part;
    return Q('Hujayralarga yetib borgan ' + n + ' mol glukozaning ' + p + '% i chala parchalandi. Hosil bo‘lgan ATF molekulalar sonini aniqlang.', ans, nd(ans, [part, 2 * n, 2 * (n - part)]),
      ['1-qadam. Chala parchalangan glukoza = ' + n + ' × ' + p + '% = ' + part + ' mol.', '2-qadam. 1 mol glukozadan 2 ATF: ' + part + ' × 2 = ' + ans + '.', 'Javob: ' + ans + ' ta ATF.']);
  }
  function gA20(lang, sample) {
    const n = sample ? 18 : pick([6, 9, 12, 15, 18, 24, 30]);
    const who = sample ? 'Sprinter muskullarida' : pick(['Sprinter muskullarida', 'Yuguruvchi sportchi muskullarida', 'Shtangachi muskullarida']);
    const ans = 80 * n;
    return Q(who + ' qisqa vaqt ichida ' + n + ' mol glukoza chala parchalandi. Muskul ishi uchun foydalanish mumkin bo‘lgan energiyani (kJ) aniqlang.', ans, nd(ans, [200 * n, 120 * n, 40 * n]),
      ['1-qadam. Muskul ishi uchun faqat ATF dagi energiya ishlatiladi, issiqlik ish bajarmaydi.', '2-qadam. 1 mol glukozadan 80 kJ ATF energiyasi: ' + n + ' × 80 = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }

  // ============================================================================
  // 3. B-BLOK: to'liq parchalanish
  // ============================================================================
  function gB10(lang, sample) {
    const k = sample ? 2 : R(1, 6), d = 36 * k, lac = 2 * k, E = 2600 * k;
    return Q('Energiya almashinuvining 3-bosqichida hosil bo‘lgan suv va CO₂ molekulalari soni farqi ' + d + ' ga teng bo‘lsa, parchalangan sut kislota soni va ajralib chiqqan umumiy energiyani (kJ) aniqlang. (mol; kJ)', lac + '; ' + E,
      [2 * lac + '; ' + 2 * E, (lac + 2) + '; ' + (E + 1300), lac + '; ' + (E + 200), 3 * lac + '; ' + 3 * E],
      ['1-qadam. 2 mol sut kislotada: H₂O − CO₂ = 42 − 6 = 36 mol farq.', '2-qadam. Farq ' + d + ' bo‘lsa, ' + d + ' ÷ 36 = ' + k + ' marta ko‘p: sut kislota = 2 × ' + k + ' = ' + lac + ' mol.', '3-qadam. Umumiy energiya = 2600 × ' + k + ' = ' + E + ' kJ.', 'Javob: ' + lac + '; ' + E + '.']);
  }
  function gB18(lang, sample) {
    let n, p;
    if (sample) { n = 10; p = 40; } else { do { n = pick([10, 20, 25, 30, 50]); p = pick([20, 25, 40, 50, 60, 75, 80]); } while ((n * p) % 100 !== 0); }
    const lac = n * p / 100, ans = 580 * lac;
    return Q('Glukoza parchalanishida II bosqichda ' + n + ' mol H₃PO₄ ADF ga bog‘landi. Hosil bo‘lgan sut kislotaning ' + p + '% i III bosqichda mitoxondriyada parchalandi. Aerob sharoitda hosil bo‘lgan issiqlik energiyasini (kJ) aniqlang.', ans,
      nd(ans, [580 * n, 1160 * lac, 1300 * lac, 720 * lac]),
      ['1-qadam. II bosqichda nechta H₃PO₄ sarflansa, shuncha mol sut kislota hosil bo‘ladi: ' + n + ' mol.', '2-qadam. III bosqichga o‘tgani = ' + n + ' × ' + p + '% = ' + lac + ' mol.', '3-qadam. 2 mol sut kislotadan 1160 kJ issiqlik (1 mol dan 580 kJ): ' + lac + ' × 580 = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gB19(lang, sample) {
    const L = sample ? 4 : pick([4, 8, 12, 16]), heat = 580 * L, ans = heat / 80;
    return Q('Aerob bosqichda ' + L + ' mol sut kislota parchalandi. Ushbu jarayonda issiqlik tarzida ajralgan energiya miqdoricha energiyani ATF da to‘plash uchun necha mol glukoza chala parchalanishi kerak?', ans,
      nd(ans, [heat / 200, heat / 120, heat / 40]),
      ['1-qadam. ' + L + ' mol sut kislotadan aerob bosqichda issiqlik = ' + L + ' × 580 = ' + heat + ' kJ.', '2-qadam. Chala parchalanishda 1 mol glukozadan ATF da 80 kJ to‘planadi.', '3-qadam. ' + heat + ' ÷ 80 = ' + ans + ' mol glukoza.', 'Javob: ' + ans + ' mol.']);
  }
  function gB20(lang, sample) {
    const y = sample ? 5 : R(2, 8), a = sample ? 40 : pick([20, 30, 40, 50, 60]);
    const atf = 38 * y, ans = a + 2800 * y;
    return Q('Energiya almashinuvining birinchi bosqichida ' + a + ' kJ energiya ajralgan, jami ' + atf + ' ta ATF hosil bo‘lgan bo‘lsa, uch bosqichda ajralgan energiyaning jami miqdorini (kJ) hisoblang.', ans,
      nd(ans, [2800 * y, a + 2600 * y, a + 200 * y, a + 1520 * y]),
      ['1-qadam. Jami ATF ÷ 38 = glukoza: ' + atf + ' ÷ 38 = ' + y + ' mol.', '2-qadam. II + III bosqichlar: ' + y + ' × 2800 = ' + 2800 * y + ' kJ.', '3-qadam. I bosqich energiyasini qo‘shamiz: ' + 2800 * y + ' + ' + a + ' = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gB21(lang, sample) {
    const y = sample ? 6 : R(2, 8), a1 = sample ? 68 : R(20, 90);
    const tot = a1 + 2800 * y, atf = 38 * y, A = 80 * y, B = 120 * y;
    const ans = 'a-' + A + '; b-' + B;
    return Q('Energiya almashinuvining uch bosqichida ajralgan energiyaning jami miqdori ' + tot + ' kJ ni tashkil etgan va bu jarayonda ' + atf + ' ta ATF hosil bo‘lgan bo‘lsa, ikkinchi bosqichda ATF da to‘plangan (a) va issiqlik tarzida ajralgan (b) energiya miqdorini (kJ) aniqlang.', ans,
      ['a-' + B + '; b-' + A, 'a-' + 1440 * y + '; b-' + 1160 * y, 'a-' + 40 * y + '; b-' + 60 * y, 'a-' + A + '; b-' + 2800 * y],
      ['1-qadam. Glukoza = ' + atf + ' ÷ 38 = ' + y + ' mol.', '2-qadam. II bosqichda 1 mol glukozadan ATF da 80 kJ: a = ' + y + ' × 80 = ' + A + ' kJ.', '3-qadam. II bosqichda issiqlik 120 kJ: b = ' + y + ' × 120 = ' + B + ' kJ.', '(Tekshirish: I bosqich = ' + tot + ' − ' + y + ' × 2800 = ' + a1 + ' kJ ≥ 0 ✓)', 'Javob: ' + ans + '.']);
  }
  function gB22(lang, sample) {
    const x = sample ? 2.5 : pick([1, 2, 2.5, 4, 5]), r = sample ? 250 : pick([100, 200, 250, 400, 500]);
    const atfE = 80 * x, big = 2800 * x, ans = rd(big / r);
    return Q('Uglevod katabolizmida birinchi bosqich bilan kislorodli va kislorodsiz bosqichlar 1:' + r + ' nisbatda energiya ajratdi. Glikoliz bosqichida ' + fmt(atfE) + ' kJ energiya ATF da to‘plangan bo‘lsa, dastlabki bosqichda qancha energiya ajralgan (kJ)?', ans,
      nd(ans, [big, big * r, 2600 * x / r, 200 * x / r]),
      ['1-qadam. Glikolizda ATF da ' + fmt(atfE) + ' kJ: glukoza = ' + fmt(atfE) + ' ÷ 80 = ' + fmt(x) + ' mol.', '2-qadam. Kislorodli + kislorodsiz bosqichlar = ' + fmt(x) + ' × 2800 = ' + fmt(big) + ' kJ.', '3-qadam. I bosqich bundan ' + r + ' marta kichik: ' + fmt(big) + ' ÷ ' + r + ' = ' + fmt(ans) + ' kJ.', 'Javob: ' + fmt(ans) + ' kJ.']);
  }
  function gB23(lang, sample) {
    const y = sample ? 4 : R(2, 6), a = sample ? 25 : pick([10, 20, 25, 40, 50, 75]);
    const tot = 2800 * y + a, pct = Math.round(a / tot * 10000) / 100;
    return Q('Energiya almashinuvining 3 bosqichida hosil bo‘lgan jami energiya miqdori ' + tot + ' kJ. Glikoliz bosqichida ajralgan issiqlik energiyasi ' + 120 * y + ' kJ bo‘lsa, 1-bosqichda hosil bo‘lgan energiya umumiy energiyaning necha foizini tashkil qiladi?', pct,
      [rd(pct * 10), rd(pct * 5), rd(pct / 10), rd(pct * 2), rd(pct * 1.5), rd(pct * 3)].map((v) => Math.round(v * 100) / 100),
      ['1-qadam. Glikoliz issiqligi ' + 120 * y + ' kJ → glukoza = ' + 120 * y + ' ÷ 120 = ' + y + ' mol.', '2-qadam. II + III bosqichlar = ' + y + ' × 2800 = ' + 2800 * y + ' kJ.', '3-qadam. I bosqich = ' + tot + ' − ' + 2800 * y + ' = ' + a + ' kJ.', '4-qadam. Foiz = ' + a + ' ÷ ' + tot + ' × 100% ≈ ' + fmt(pct) + '%.', 'Javob: ' + fmt(pct) + '.']);
  }
  function gB24(lang, sample) {
    const y = sample ? 2 : R(1, 5), a = sample ? 60 : pick([20, 30, 40, 60, 80]);
    const heat = a + 120 * y, atfE = 1440 * y, ans = a + 2800 * y;
    return Q('Glukozaning to‘liq parchalanishida anaerob sharoitda ' + heat + ' kJ issiqlik ajraldi. Aerob sharoitda ' + atfE + ' kJ energiya ATF da to‘plandi. Ushbu jarayonlarda ajralgan umumiy energiyani (kJ) aniqlang.', ans,
      nd(ans, [2800 * y, heat + 2600 * y, heat + atfE, a + 2600 * y]),
      ['1-qadam. Aerob ATF energiyasi ' + atfE + ' kJ → glukoza = ' + atfE + ' ÷ 1440 = ' + y + ' mol.', '2-qadam. II bosqich issiqligi = ' + y + ' × 120 = ' + 120 * y + ' kJ, demak I bosqich = ' + heat + ' − ' + 120 * y + ' = ' + a + ' kJ.', '3-qadam. Jami energiya = ' + a + ' + ' + y + ' × 2800 = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gB25(lang, sample) {
    let m, y, d;
    if (sample) { y = 0.7; d = 42; } else { y = pick([0.5, 0.7, 1, 1.5, 2, 2.5]); d = R(2, Math.floor(80 * y) - 6); }
    m = 0;
    const D = rd(1080 * y), atf2 = rd(80 * y), a = rd(atf2 - d), ans = rd(a + 1280 * y);
    return Q('Glukozaning to‘liq parchalanishi jarayonining II bosqichida ATF da zaxiralangan energiya III bosqichda issiqlik sifatida tarqalgan energiyadan ' + fmt(D) + ' kJ ga kam, I bosqichda ajralgan energiyadan ' + d + ' kJ ga ko‘p ekanligi ma’lum. Umumiy issiqlik sifatida qancha (kJ) energiya ajralib chiqqan?', ans,
      nd(ans, [rd(1280 * y), rd(a + 1160 * y), rd(atf2 + 1280 * y), rd(a + 120 * y)]),
      ['1-qadam. III bosqich issiqligi 1160y, II bosqich ATF energiyasi 80y. Farq: 1160y − 80y = 1080y = ' + fmt(D) + ' → y = ' + fmt(y) + ' mol.', '2-qadam. II bosqichdagi ATF energiyasi = 80 × ' + fmt(y) + ' = ' + fmt(atf2) + ' kJ.', '3-qadam. I bosqich ' + d + ' kJ ga kichik: a = ' + fmt(atf2) + ' − ' + d + ' = ' + fmt(a) + ' kJ.', '4-qadam. Jami issiqlik = a + 1280y = ' + fmt(a) + ' + ' + fmt(rd(1280 * y)) + ' = ' + fmt(ans) + ' kJ.', 'Javob: ' + fmt(ans) + ' kJ.']);
  }

  // ============================================================================
  // 4. C-BLOK: ADF <-> ATF muvozanati
  // ============================================================================
  function gC1(lang, sample) {
    const d = sample ? 8 : pick([4, 6, 8, 10, 12, 16, 20]), ans = d / 2;
    return Q('Sitoplazmada ADF miqdori ATF miqdoridan ' + d + ' molga ko‘p edi. Glukozaning chala parchalanishi natijasida ADF va ATF o‘zaro tenglashdi. Hosil bo‘lgan ATF miqdorini (mol) aniqlang.', ans, nd(ans, [d, d / 4, 2 * d, d + 2]),
      ['1-qadam. n mol ATF hosil bo‘lsa: ADF n ga kamayadi, ATF n ga ko‘payadi → farq 2n ga qisqaradi.', '2-qadam. Farq yo‘qolishi kerak: 2n = ' + d + ' → n = ' + ans + '.', 'Javob: ' + ans + ' mol.']);
  }
  function gC2(lang, sample) {
    let k, m, g, x, n;
    if (sample) { k = 5; m = 2; g = 5; n = 10; x = 10; } else {
      const combos = [[5, 2], [4, 2], [3, 1], [5, 1], [6, 2], [7, 3], [4, 1]];
      for (let tries = 0; tries < 300; tries++) {
        const c = pick(combos); k = c[0]; m = c[1]; g = R(2, 8); n = 2 * g; x = n * (m + 1) / (k - m);
        if (Number.isInteger(x) && x > 0) break;
      }
      if (!Number.isInteger(x)) { k = 5; m = 2; g = 5; n = 10; x = 10; }
    }
    return Q('Energiya almashinuvining anaerob bosqichida sitoplazmadagi dastlabki ADF va ATF nisbati ' + k + ':1 edi. ' + g * 180 + ' g glukoza parchalangandan so‘ng ' + m + ':1 bo‘lib qoldi. Dastlabki ATF sonini toping.', x, nd(x, [n, k * x, x + n, n * 2]),
      ['1-qadam. ' + g * 180 + ' g = ' + g + ' mol glukoza → n = ' + g + ' × 2 = ' + n + ' mol ATF hosil bo‘ladi.', '2-qadam. Dastlab ADF = ' + k + 'x, ATF = x. Keyin: (' + k + 'x − ' + n + ') / (x + ' + n + ') = ' + m + ' / 1.', '3-qadam. ' + k + 'x − ' + n + ' = ' + m + 'x + ' + m * n + ' → ' + (k - m) + 'x = ' + (m + 1) * n + ' → x = ' + x + '.', 'Javob: ' + x + '.']);
  }
  function gC3(lang, sample) {
    const L = sample ? 20 : pick([10, 20, 30, 40]), r = sample ? 3 : pick([2, 3, 5]);
    const n = 18 * L, x = n * (r + 1) / (r - 1);
    return Q('Mitoxondriyada ADF va ATF o‘zaro 1:1 nisbatda edi. ' + L + ' mol sut kislota parchalanishi natijasida bu nisbat 1:' + r + ' ga teng bo‘lib qoldi. Dastlabki ADF miqdorini (mol) aniqlang.', x, nd(x, [n, 2 * n, x / 2, n * (r + 1)]),
      ['1-qadam. Mitoxondriyada ' + L + ' mol sut kislotadan n = ' + L + ' × 18 = ' + n + ' mol ATF hosil bo‘ladi.', '2-qadam. Dastlab ikkalasi ham x: (x − ' + n + ') / (x + ' + n + ') = 1 / ' + r + '.', '3-qadam. ' + r + 'x − ' + r * n + ' = x + ' + n + ' → ' + (r - 1) + 'x = ' + (r + 1) * n + ' → x = ' + x + '.', 'Javob: ' + x + ' mol.']);
  }
  function gC4(lang, sample) {
    const g = sample ? 1 : R(1, 5), k = sample ? 3 : pick([2, 3, 4, 5]);
    const used = 36 * g, last = used / (k - 1), ans = k * last;
    return Q('Energiya almashinuvining 3-bosqichida ajralib chiqqan umumiy energiya miqdori ' + 2600 * g + ' kJ ga teng bo‘lsa va bu jarayonda mitoxondriyadagi ADF ' + k + ' marta kamaygan bo‘lsa, dastlabki ADF miqdorini aniqlang.', ans, nd(ans, [used, last, (k + 1) * last, used * 2]),
      ['1-qadam. ' + 2600 * g + ' kJ = ' + g + ' mol glukoza → sarflangan ADF = ' + g + ' × 36 = ' + used + ' mol.', '2-qadam. ADF ' + k + ' marta kamaygan: oxirida x qolgan, dastlab ' + k + 'x bo‘lgan; sarflangani ' + k + 'x − x = ' + (k - 1) + 'x = ' + used + ' → x = ' + last + '.', '3-qadam. Dastlabki ADF = ' + k + ' × ' + last + ' = ' + ans + '.', 'Javob: ' + ans + '.']);
  }
  function gC5(lang, sample) {
    const y = sample ? 2 : R(1, 5), k = sample ? 5 : pick([2, 3, 4, 5, 7]);
    const atf = 36 * y, x = atf / (k - 1);
    return Q('Energiya almashinuvining aerob bosqichida ATF da to‘plangan energiya va tarqalib ketgan issiqlik energiyasi farqi ' + 280 * y + ' kJ bo‘lsa va mitoxondriyadagi ATF miqdori ' + k + ' marta ortgan bo‘lsa, dastlabki ATF ni aniqlang.', x, nd(x, [atf, k * x, atf / k, 2 * x]),
      ['1-qadam. 1440y − 1160y = 280y = ' + 280 * y + ' → y = ' + y + ' mol glukoza.', '2-qadam. Mitoxondriyada hosil bo‘lgan ATF = ' + y + ' × 36 = ' + atf + '.', '3-qadam. ATF ' + k + ' marta ortgan (x → ' + k + 'x), qo‘shilgani ' + (k - 1) + 'x = ' + atf + ' → x = ' + x + '.', 'Javob: ' + x + '.']);
  }
  function gC6(lang, sample) {
    const c = sample ? 18 : pick([6, 12, 18, 24, 30]), k = sample ? 5 : pick([2, 3, 4, 5, 7]);
    const atf = 6 * c, x = atf / (k - 1);
    return Q('Energiya almashinuvining 3-bosqichida ATF miqdori ' + k + ' marta ortgan va ' + c + ' mol CO₂ ajralib chiqqan bo‘lsa, dastlabki ATF miqdorini aniqlang.', x, nd(x, [atf, c, k * x, atf / k]),
      ['1-qadam. Mitoxondriyada hosil bo‘lgan ATF = 6 × CO₂ = 6 × ' + c + ' = ' + atf + '.', '2-qadam. ATF ' + k + ' marta ortgan: qo‘shilgani ' + (k - 1) + 'x = ' + atf + ' → x = ' + x + '.', 'Javob: ' + x + '.']);
  }
  function gC7(lang, sample) {
    let x, y;
    if (sample) { x = 18; y = 2; } else { do { x = pick([6, 9, 12, 18, 36]); y = R(1, 4); } while ((36 * y) % x !== 0); }
    const D = 36 * y, add = 36 * y, k = (x + add) / x;
    return Q('Energiya almashinuvining 3-bosqichida mitoxondriyada zahira sifatida saqlanayotgan ' + x + ' ta ATF necha marta ortganda mitoxondriyadan ajralib chiqqan CO₂ va H₂O molekulasi farqi ' + D + ' taga yetadi?', k, nd(k, [k - 1, k + 1, add / x, y]),
      ['1-qadam. Mitoxondriyada suv va CO₂ farqi 36y: 36y = ' + D + ' → y = ' + y + ' mol glukoza.', '2-qadam. Yangi ATF = ' + y + ' × 36 = ' + add + '. Jami = ' + x + ' + ' + add + ' = ' + (x + add) + '.', '3-qadam. Necha marta ortgani = ' + (x + add) + ' ÷ ' + x + ' = ' + k + '.', 'Javob: ' + k + ' marta.'], (n) => fmt(n) + ' marta');
  }
  function gC8(lang, sample) {
    let a, b;
    if (sample) { a = 2; b = 3; } else { do { a = pick([2, 3, 4, 5]); b = pick([2, 3, 4, 5, 6]); } while ((a * (b - 1)) % (a - 1) !== 0 || a * (b - 1) / (a - 1) < 2); }
    const ans = a * (b - 1) / (a - 1);
    return Q('Mitoxondriyada X mol ADF sarflandi va ADF miqdori ' + a + ' marta kamayib, ATF miqdori ' + b + ' marta ko‘paydi. Dastlab ADF miqdori ATF miqdoridan necha marta ko‘p bo‘lgan?', ans, nd(ans, [a, b, a * b, b - 1]),
      ['1-qadam. Sarflangan ADF = hosil bo‘lgan ATF = X.', '2-qadam. ADF ' + a + ' marta kamaygan: sarflangan X = ' + (a - 1) + ' ulush, dastlab ADF = ' + fmt(a / (a - 1)) + 'X.', '3-qadam. ATF ' + b + ' marta ortgan: qo‘shilgan X = ' + (b - 1) + ' ulush, dastlab ATF = ' + fmt(1 / (b - 1)) + 'X.', '4-qadam. Nisbat = ' + fmt(a / (a - 1)) + 'X ÷ ' + fmt(1 / (b - 1)) + 'X = ' + fmt(ans) + '.', 'Javob: ' + fmt(ans) + ' marta.'], (n) => fmt(n) + ' marta');
  }
  // C-9: PDF shartida «1/3» yozilgan, lekin yechimida 1/4 (y va 3y) bilan hisoblangan va javob (22) 1/4 ga mos.
  // Bu yerda ichki nomuvofiqlik bartaraf etilgan: namunada 1/4 ishlatiladi (javob PDF dagi bilan bir xil).
  function gC9(lang, sample) {
    let y, m, p, ok = false;
    if (sample) { y = 2; m = 3; p = 5; } else {
      for (let t = 0; t < 400 && !ok; t++) {
        y = R(1, 5); m = pick([2, 3, 4]); p = pick([2, 3, 4, 5, 6]);
        ok = (((2 * m + 38) * y) % (p - 1) === 0);
      }
      if (!ok) { y = 2; m = 3; p = 5; }
    }
    const x = m * y, tot = 2 * x + 38 * y, a = tot / (p - 1), D = (1080 - 80 * m) * y, q = sample ? 3 : pick([2, 3, 4]);
    return Q('Glukozaning 1/' + (m + 1) + ' qismi to‘la, qolgan qismi chala parchalandi. Natijada hujayradagi umumiy ADF miqdori ' + p + ' marta kamaydi, ATF miqdori ' + q + ' marta ortdi. Mitoxondriyada hosil bo‘lgan issiqlik energiyasi va sitoplazmada hosil bo‘lgan ATF energiyasi farqi ' + D + ' kJ bo‘lsa, jarayon so‘ngida hujayradagi umumiy ADF miqdorini aniqlang.', a, nd(a, [tot, p * a, tot / p, x + y]),
      ['1-qadam. To‘liq = y, chala = ' + m + 'y (glukozaning 1/' + (m + 1) + ' qismi to‘la).', '2-qadam. Mitoxondriya issiqligi = 1160y; sitoplazma ATF energiyasi = 80(' + m + 'y + y) = ' + 80 * (m + 1) + 'y. Farq: ' + (1160 - 80 * (m + 1)) + 'y = ' + D + ' → y = ' + y + ', chala = ' + x + '.', '3-qadam. Jami hosil bo‘lgan ATF = 2 × ' + x + ' + 38 × ' + y + ' = ' + tot + '.', '4-qadam. ADF ' + p + ' marta kamaygan (' + p + 'a → a): sarflangani ' + (p - 1) + 'a = ' + tot + ' → a = ' + a + '.', 'Javob: ' + a + '.']);
  }
  function gC10(lang, sample) {
    let c, y;
    if (sample) { c = 4; y = 2; } else { c = pick([4, 8, 10, 20]); y = R(1, c); }
    const m = 36 * y, pct = rd(y / c * 100);
    return Q('Hujayrada glukoza parchalanishida sitoplazmadagi 3:1 nisbatdagi ADF va ATF 1:3 nisbatga aylandi. Mitoxondriyada esa 3:1 nisbatdan 1:1 nisbatga qadar o‘zgardi. Sitoplazmada dastlabki ATF ' + c + ' molni, mitoxondriyada esa ' + m + ' molni tashkil etgan bo‘lsa, glukozaning necha % qismi to‘liq parchalangan?', pct, [25, 50, 75, 100, 12.5, 40, 60, 10, 20].filter((v) => v !== pct),
      ['1-qadam. Sitoplazmada 3:1 (' + 3 * c + ' va ' + c + ') → 1:3 (' + c + ' va ' + 3 * c + '): hosil bo‘lgan ATF = ' + 2 * c + ' mol → jami glukoza x + y = ' + 2 * c + ' ÷ 2 = ' + c + ' mol.', '2-qadam. Mitoxondriyada 3:1 (' + 3 * m + ' va ' + m + ') → 1:1 (' + 2 * m + ' va ' + 2 * m + '): hosil bo‘lgan ATF = ' + m + ' → to‘liq glukoza y = ' + m + ' ÷ 36 = ' + y + ' mol.', '3-qadam. Foiz = ' + y + ' ÷ ' + c + ' × 100% = ' + fmt(pct) + '%.', 'Javob: ' + fmt(pct) + '%.'], (n) => fmt(n) + '%');
  }
  function gC11(lang, sample) {
    let y, set;
    const sets = [[3, 2, 2], [3, 1, 2], [2, 2, 3], [5, 3, 5], [3, 3, 4]];
    if (sample) { y = 4; set = sets[0]; } else { y = R(2, 5); set = pick(sets); }
    const kc = set[0], m = set[1], km = set[2];
    const cyto = 2 * (m + 1) * y, a0 = cyto / (kc - 1), cytoEnd = kc * a0, left = 36 * y / (km - 1), sum = cytoEnd + left, ans = 1080 * y;
    const rat = (m === 1) ? '1:1' : '1:' + m;
    return Q('Energiya almashinuvida to‘la va chala parchalangan glukoza ' + rat + ' nisbatda. Natijada sitoplazmadagi ATF soni ' + kc + ' marta ortdi, mitoxondriyadagi ADF soni ' + km + ' marta kamaydi. Jarayon yakunida sitoplazmadagi umumiy ATF va mitoxondriyada ortib qolgan ADF yig‘indisi ' + fmt(sum) + ' mol bo‘lsa, shu vaqt davomida xloroplastda hosil bo‘lgan ATF sonini aniqlang.', ans, nd(ans, [sum, 36 * y, 540 * y, 30 * y]),
      ['1-qadam. To‘liq = y, chala = ' + m + 'y. Sitoplazmada ATF hosil bo‘ldi: 2(' + m + 'y + y) = ' + fmt(cyto / y) + 'y.', '2-qadam. ATF ' + kc + ' marta ortgan (a → ' + kc + 'a): qo‘shilgani ' + (kc - 1) + 'a = ' + fmt(cyto / y) + 'y → a = ' + fmt(a0 / y) + 'y; yakunda ' + fmt(cytoEnd / y) + 'y.', '3-qadam. Mitoxondriyada ADF sarfi 36y; ' + km + ' marta kamaygani uchun ortib qolgani = 36y ÷ ' + (km - 1) + ' = ' + fmt(left / y) + 'y.', '4-qadam. Yig‘indi: ' + fmt(cytoEnd / y) + 'y + ' + fmt(left / y) + 'y = ' + fmt(sum / y) + 'y = ' + fmt(sum) + ' → y = ' + y + '.', '5-qadam. Xloroplast ATF = 1080y = 1080 × ' + y + ' = ' + ans + '.', 'Javob: ' + ans + '.']);
  }

  // ============================================================================
  // 5. D-BLOK: fotosintez ko'prigi
  // ============================================================================
  function gD1(lang, sample) {
    const k = sample ? 2 : R(1, 5), ans = 'a-' + 18 * k + '; b-' + 24 * k + '; c-' + 6 * k;
    return Q('Fotosintez jarayonida ' + k + ' mol glukoza hosil bo‘lgan bo‘lsa: a - tilakoidda hosil bo‘lgan ATF, b - fotolizga uchragan suv, c - hosil bo‘lgan O₂ miqdorini (mol) aniqlang.', ans,
      ['a-' + 18 * k + '; b-' + 12 * k + '; c-' + 6 * k, 'a-' + 36 * k + '; b-' + 24 * k + '; c-' + 12 * k, 'a-' + 18 * k + '; b-' + 24 * k + '; c-' + 12 * k, 'a-' + 24 * k + '; b-' + 18 * k + '; c-' + 6 * k],
      ['1-qadam. 1 mol glukoza uchun: 18 ATF, 24 H₂O fotolizi, 6 O₂.', '2-qadam. ' + k + ' mol uchun hammasini ' + k + ' ga ko‘paytiramiz: a = ' + 18 * k + ', b = ' + 24 * k + ', c = ' + 6 * k + '.', 'Javob: ' + ans + '.']);
  }
  function gD3(lang, sample) {
    const j = sample ? 50 : pick([10, 20, 25, 50, 100, 150]), kg = rd(j * 180 / 1000), ans = 24 * j;
    return Q('Daraxt barglarida jami ' + fmt(kg) + ' kg glukoza sintezlanish jarayonida fotolizga uchragan suv molekulalari sonini (mol) hisoblang.', ans, nd(ans, [12 * j, 6 * j, 18 * j, 24 * kg]),
      ['1-qadam. ' + fmt(kg) + ' kg = ' + fmt(kg * 1000) + ' g glukoza → ' + fmt(kg * 1000) + ' ÷ 180 = ' + j + ' mol.', '2-qadam. 1 mol glukoza sintezida 24 mol suv fotolizga uchraydi: ' + j + ' × 24 = ' + ans + ' mol.', 'Javob: ' + ans + ' mol.']);
  }
  function gD4(lang, sample) {
    const j = sample ? 14 : R(3, 20), c = 30 * j, ans = 40 * j;
    return Q('Yorug‘lik energiyasi hisobiga kungaboqar o‘simlik hujayrasida ' + c + ' ta ATF sintezlangan bo‘lsa, shu vaqtning o‘zida aerob sharoitda sintezlangan ATF molekulalarida yig‘ilgan energiya miqdorini (kJ) toping.', ans, nd(ans, [40 * c, c, 30 * ans, 36 * j]),
      ['1-qadam. Xloroplast ATF = 30 × mitoxondriya ATF.', '2-qadam. Mitoxondriyada ' + c + ' ÷ 30 = ' + j + ' ta ATF.', '3-qadam. Har bir ATF da 40 kJ: ' + j + ' × 40 = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  // D-5: PDF shartida «32 mol farq» berilgan, lekin 1/4 holatda farq 26y (y=2 da 52). Javob (43200) saqlanadi,
  // faqat farq soni (52) shartga muvofiqlashtirilgan.
  function gD5(lang, sample) {
    let m, y;
    if (sample) { m = 3; y = 2; } else { m = pick([2, 3, 4]); y = R(1, 5); }
    const diff = (30 - (m + 1)) * y, left = 540 * y, ans = left * 40;
    return Q('Energiya almashinuvida glukozaning 1/' + (m + 1) + ' qismi to‘la, qolgan qismi chala parchalandi. Shu vaqtda xloroplastda hosil bo‘lgan ATF ning 1/2 qismi glukoza sinteziga sarflandi. Sintezlangan glukoza parchalangan glukozadan ' + diff + ' molga ko‘p bo‘lsa, xloroplastda ortib qolgan ATF energiyasini (kJ) toping.', ans, nd(ans, [left, 1080 * y * 40, 2 * ans, left * 18]),
      ['1-qadam. To‘liq = y, chala = ' + m + 'y, jami parchalangan = ' + (m + 1) + 'y.', '2-qadam. Xloroplast ATF = 1080y; yarmi (540y) sintezga ketdi → sintezlangan glukoza = 540y ÷ 18 = 30y.', '3-qadam. Farq: 30y − ' + (m + 1) + 'y = ' + (30 - m - 1) + 'y = ' + diff + ' → y = ' + y + '.', '4-qadam. Ortib qolgan ATF = 540 × ' + y + ' = ' + left + ' mol; energiyasi = ' + left + ' × 40 = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gD6(lang, sample) {
    const sets = [[50, 6, 4], [50, 10, 2], [50, 5, 5], [50, 3, 9], [100, 12, 4], [100, 10, 5], [100, 20, 2], [100, 15, 3]];
    const s = sample ? sets[0] : pick(sets);
    const pp = s[0], r = s[1], c = s[2], ans = c + ':1';
    return Q('O‘simlik hujayrasida sintezlangan va parchalangan glukoza ' + r + ':1 nisbatda. Fotosintezning yorug‘lik bosqichida hosil bo‘lgan ATF ning ' + pp + '% i glukoza sinteziga sarflangan bo‘lsa, chala va to‘la parchalangan glukoza nisbatini aniqlang.', ans, shuffle([(c + 1) + ':1', (c - 1) + ':1', '1:' + c, (c * 2) + ':1', (c + 2) + ':1', '3:1', '2:1', '5:1']).filter((v) => v !== ans),
      ['1-qadam. To‘la = y bo‘lsa, xloroplast ATF = 1080y; ' + pp + '% i = ' + 1080 * pp / 100 + 'y sintezga ketgan.', '2-qadam. Sintezlangan glukoza = ' + 1080 * pp / 100 + 'y ÷ 18 = ' + 60 * pp / 100 + 'y.', '3-qadam. Sintezlangan : parchalangan = ' + r + ':1 → jami parchalangan = ' + 60 * pp / 100 + 'y ÷ ' + r + ' = ' + (60 * pp / 100 / r) + 'y.', '4-qadam. Chala = ' + (60 * pp / 100 / r) + 'y − y = ' + c + 'y → chala : to‘la = ' + c + ':1.', 'Javob: ' + ans + '.']);
  }
  function gD7(lang, sample) {
    const m = sample ? 3 : R(1, 4), y = sample ? 0.5 : pick([0.5, 1, 1.5, 2, 2.5, 3]);
    const a = rd(2 * y * (m + 1)), ans = 30 * y;
    return Q('Qorong‘ulik bosqichida yorug‘lik bosqichida hosil bo‘lgan ATF ning yarmi sarflandi. Glukoza 1:' + m + ' nisbatda to‘liq va chala parchalanib, glukoza parchalanishidan anaerob sharoitda ' + fmt(a) + ' mol ATF hosil qilgan bo‘lsa, stromada necha mol C₆H₁₂O₆ sintezlangan?', ans, nd(ans, [60 * y, 15 * y, 1080 * y, 540 * y]),
      ['1-qadam. Anaerob bosqichda ' + fmt(a) + ' mol ATF → jami parchalangan x + y = ' + fmt(a) + ' ÷ 2 = ' + fmt(a / 2) + ' mol.', '2-qadam. 1:' + m + ' nisbatda: to‘liq y = ' + fmt(a / 2) + ' ÷ ' + (m + 1) + ' = ' + fmt(y) + ' mol.', '3-qadam. Xloroplast ATF = 1080 × ' + fmt(y) + ' = ' + fmt(1080 * y) + '; yarmi ' + fmt(540 * y) + ' sintezga ketdi.', '4-qadam. Glukoza = ' + fmt(540 * y) + ' ÷ 18 = ' + fmt(ans) + ' mol.', 'Javob: ' + fmt(ans) + ' mol.']);
  }
  function gD8(lang, sample) {
    let y, s;
    if (sample) { y = 5; s = 12; } else { y = R(2, 8); s = y + R(2, 12); }
    const ans = 6 * (s - y);
    return Q('O‘simlik hujayrasida ' + y + ' mol glukoza to‘liq parchalandi, shu vaqtda xloroplastda ' + s + ' mol glukoza sintezlandi. Fotolizda hosil bo‘lgan O₂ mitoxondriyada sarflangan O₂ dan necha molga ko‘p?', ans, nd(ans, [6 * s, 6 * y, s - y, 6 * (s + y)]),
      ['1-qadam. Fotolizda O₂ = 6 × sintezlangan glukoza = 6 × ' + s + ' = ' + 6 * s + ' mol.', '2-qadam. Mitoxondriyada sarflangan O₂ = 6 × ' + y + ' = ' + 6 * y + ' mol.', '3-qadam. Farq = ' + 6 * s + ' − ' + 6 * y + ' = ' + ans + ' mol.', 'Javob: ' + ans + ' mol.']);
  }
  function gD9(lang, sample) {
    const n = sample ? 45 : R(6, 60), ans = n + '; ' + n;
    return Q('Tilakoidlarda ' + n + ' mol ADF sarflandi. Hosil bo‘lgan ATF va H₂O miqdorini (mol) aniqlang. (ATF; H₂O)', ans, [n + '; ' + 2 * n, 2 * n + '; ' + n, n + '; ' + (n + 15)],
      ['1-qadam. Fotofosforlanish: ADF + H₃PO₄ → ATF + H₂O.', '2-qadam. Har 1 mol ADF dan 1 mol ATF va 1 mol suv: ' + n + ' mol ADF → ' + n + ' mol ATF va ' + n + ' mol H₂O.', 'Javob: ' + ans + '.']);
  }

  // ============================================================================
  // 6. E-BLOK: aralash (x — chala, y — to'liq)
  // ============================================================================
  function gE1(lang, sample) {
    const n = sample ? 10 : R(8, 14), y = sample ? 3 : R(2, 5), x = n - y, ans = 120 * x;
    return Q(n + ' mol glukozaning bir qismi to‘la va bir qismi chala parchalanishi natijasida ' + 6 * y + ' mol CO₂ hosil bo‘lgan bo‘lsa, chala parchalanish jarayonida hosil bo‘lgan issiqlik energiyasini (kJ) toping.', ans, nd(ans, [120 * n, 120 * y, 1280 * y, 200 * x]),
      ['1-qadam. CO₂ faqat to‘liq parchalanishdan chiqadi: 6y = ' + 6 * y + ' → y = ' + y + ' mol.', '2-qadam. Chala parchalangan x = ' + n + ' − ' + y + ' = ' + x + ' mol.', '3-qadam. Issiqlik = ' + x + ' × 120 = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gE2(lang, sample) {
    const n = sample ? 10 : R(8, 14), y = sample ? 5 : R(2, 6), H = 2 * n + 42 * y;
    return Q(n + ' mol glukoza chala va to‘la parchalanib ' + H + ' mol H₂O hosil bo‘ldi. To‘la parchalangan glukoza molini toping.', y, nd(y, [n - y, H / 44, (H - 2 * n) / 44, (H - 2 * n) / 36]),
      ['1-qadam. Hammasi chala bo‘lsa: ' + n + ' × 2 = ' + 2 * n + ' mol suv chiqar edi.', '2-qadam. Ortiqcha suv: ' + H + ' − ' + 2 * n + ' = ' + (H - 2 * n) + ' mol.', '3-qadam. Har 1 mol to‘liq parchalangan glukoza 42 mol qo‘shimcha suv beradi: y = ' + (H - 2 * n) + ' ÷ 42 = ' + y + '.', 'Javob: ' + y + ' mol.']);
  }
  function gE3(lang, sample) {
    const n = sample ? 10 : R(8, 14), y = sample ? 4 : R(2, 6), x = n - y, A = 2 * n + 36 * y;
    return Q(n + ' mol glukoza chala va to‘la parchalanib ' + A + ' ta ATF hosil bo‘ldi. Chala parchalangan glukoza molini toping.', x, nd(x, [y, A / 38, (A - 2 * n) / 38, x + 1]),
      ['1-qadam. Hammasi chala bo‘lsa ' + 2 * n + ' ta ATF chiqar edi. Ortiqcha ATF: ' + A + ' − ' + 2 * n + ' = ' + (A - 2 * n) + '.', '2-qadam. Har 1 mol to‘liq glukoza 36 ta qo‘shimcha ATF beradi: y = ' + (A - 2 * n) + ' ÷ 36 = ' + y + '.', '3-qadam. Chala: x = ' + n + ' − ' + y + ' = ' + x + '.', 'Javob: ' + x + ' mol.']);
  }
  function gE4(lang, sample) {
    const n = sample ? 14 : R(8, 16), y = sample ? 6 : R(2, 7), H = 120 * n + 1160 * y;
    return Q('Energiya almashinuvida ' + n + ' mol glukoza chala va to‘liq parchalandi, shu vaqtda ' + H + ' kJ issiqlik energiyasi chiqqan bo‘lsa, to‘liq parchalangan glukoza molini toping.', y, nd(y, [n - y, H / 1280, H / 1160, (H - 120 * n) / 1280]),
      ['1-qadam. Hammasi chala bo‘lsa ' + n + ' × 120 = ' + 120 * n + ' kJ issiqlik chiqar edi. Ortiqchasi: ' + H + ' − ' + 120 * n + ' = ' + (H - 120 * n) + ' kJ.', '2-qadam. Har 1 mol to‘liq glukoza 1160 kJ qo‘shimcha issiqlik beradi: y = ' + (H - 120 * n) + ' ÷ 1160 = ' + y + '.', 'Javob: ' + y + ' mol.']);
  }
  function gE5(lang, sample) {
    let n, y;
    if (sample) { n = 10; y = 2; } else { do { n = pick([8, 10, 12]); y = R(1, 4); } while (1440 * y - 80 * n <= 0 || y >= n); }
    const D = 1440 * y - 80 * n, x = n - y, ans = 18 * x;
    return Q('Energiya almashinuvida ' + n + ' mol glukoza chala va to‘liq parchalandi. Aerob va anaerob bosqichdagi ATF energiyasi farqi ' + D + ' kJ bo‘lsa, to‘liq parchalanmagan glukoza molekulalarini hosil qilish uchun necha mol ATF kerak?', ans, nd(ans, [18 * y, 18 * n, x, 36 * x]),
      ['1-qadam. Anaerob ATF energiyasi = 80 × ' + n + ' = ' + 80 * n + ' kJ (x + y = ' + n + ').', '2-qadam. Aerob ATF energiyasi = ' + 80 * n + ' + ' + D + ' = ' + 1440 * y + ' kJ → y = ' + 1440 * y + ' ÷ 1440 = ' + y + ' mol to‘liq.', '3-qadam. To‘liq parchalanmagan x = ' + n + ' − ' + y + ' = ' + x + ' mol. Uni sintezlash uchun ' + x + ' × 18 = ' + ans + ' mol ATF.', 'Javob: ' + ans + '.']);
  }
  function gE6(lang, sample) {
    let n, y;
    if (sample) { n = 8; y = 3; } else { do { n = pick([8, 10, 12, 16]); y = R(1, n - 1); } while (1160 * y - 120 * n <= 0); }
    const D = 1160 * y - 120 * n, x = n - y, pct = rd(x / n * 100);
    return Q(n + ' mol glukoza chala va to‘la parchalanishi natijasida mitoxondriyadan ajralgan issiqlik energiyasi sitoplazmadan ajralib chiqqan issiqlik energiyasidan ' + D + ' kJ ga ko‘p bo‘lsa, chala parchalangan glukoza % ini toping.', pct, [rd(y / n * 100), 50, 60, 37.5, 62.5, 25, 75, 80].filter((v) => v !== pct),
      ['1-qadam. Sitoplazma issiqligi = 120 × ' + n + ' = ' + 120 * n + ' kJ.', '2-qadam. Mitoxondriya issiqligi = ' + 120 * n + ' + ' + D + ' = ' + 1160 * y + ' kJ → y = ' + 1160 * y + ' ÷ 1160 = ' + y + ' mol to‘liq.', '3-qadam. Chala x = ' + n + ' − ' + y + ' = ' + x + ' mol. Foiz = ' + x + ' ÷ ' + n + ' × 100% = ' + fmt(pct) + '%.', 'Javob: ' + fmt(pct) + '%.'], (v) => fmt(v) + '%');
  }
  function gE7(lang, sample) {
    const y = sample ? 6 : R(2, 8), x = sample ? 5 : R(1, 8), A = 2 * x + 38 * y, ans = x + y;
    return Q('Energiya almashinuvi bosqichida ' + 6 * y + ' mol CO₂ va ' + A + ' ta ATF hosil bo‘ldi. Jami parchalangan glukoza miqdorini (mol) aniqlang.', ans, nd(ans, [y, x, A / 38, A / 2]),
      ['1-qadam. 6y = ' + 6 * y + ' → y = ' + y + ' mol to‘liq.', '2-qadam. To‘liq parchalanishdan ' + y + ' × 38 = ' + 38 * y + ' ATF. Qolgan ' + A + ' − ' + 38 * y + ' = ' + 2 * x + ' ATF chala parchalanishdan: x = ' + x + ' mol.', '3-qadam. Jami = ' + y + ' + ' + x + ' = ' + ans + ' mol.', 'Javob: ' + ans + ' mol.']);
  }
  function gE8(lang, sample) {
    const x = sample ? 6 : R(2, 9), y = sample ? 4 : R(2, 6), A = 2 * x + 38 * y, W = 2 * x + 44 * y;
    return Q('Noma’lum miqdordagi glukoza chala va to‘la parchalanishi natijasida ' + A + ' ta ATF va ' + W + ' mol H₂O hosil bo‘lgan bo‘lsa, chala parchalangan glukoza molini toping.', x, nd(x, [y, W / 44, A / 38, x + y]),
      ['1-qadam. Suv va ATF farqi: ' + W + ' − ' + A + ' = ' + (W - A) + ' = 6y → y = ' + y + ' mol to‘liq.', '2-qadam. 2x + 38 × ' + y + ' = ' + A + ' → 2x = ' + (A - 38 * y) + ' → x = ' + x + ' mol chala.', 'Javob: ' + x + ' mol.']);
  }
  function gE9(lang, sample) {
    const x = sample ? 5 : R(1, 8), y = sample ? 5 : R(1, 8), ans = 200 * x + 2800 * y;
    return Q('Glukoza to‘la va chala parchalanishi natijasida ' + 2 * x + ' mol sut kislota va ' + 6 * y + ' mol CO₂ hosil bo‘ldi. Ushbu jarayonda ajralib chiqqan energiyani (kJ) toping.', ans, nd(ans, [200 * x + 2600 * y, 2800 * (x + y), 200 * (x + y), 2800 * y]),
      ['1-qadam. Qolgan sut kislota = 2x = ' + 2 * x + ' → x = ' + x + ' mol chala.', '2-qadam. CO₂ = 6y = ' + 6 * y + ' → y = ' + y + ' mol to‘liq.', '3-qadam. Energiya = ' + x + ' × 200 + ' + y + ' × 2800 = ' + 200 * x + ' + ' + 2800 * y + ' = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gE10(lang, sample) {
    const x = sample ? 2 : R(1, 6), y = sample ? 3 : R(1, 6), H = 120 * x + 1280 * y, A = 2 * x + 38 * y, pct = rd(y / (x + y) * 100);
    return Q('Noma’lum massali glukoza parchalanganda ' + H + ' kJ issiqlik energiyasi va ' + A + ' ta ATF chiqdi. Glukozaning necha foizi to‘liq parchalangan?', pct, [rd(x / (x + y) * 100), 40, 60, 80, 20, 50, 30, 70].filter((v) => v !== pct),
      ['1-qadam. Tenglamalar: 120x + 1280y = ' + H + ' va 2x + 38y = ' + A + '.', '2-qadam. Ikkinchisini 60 ga ko‘paytiramiz: 120x + 2280y = ' + 60 * A + '. Undan birinchisini ayiramiz: 1000y = ' + (60 * A - H) + ' → y = ' + y + '.', '3-qadam. 2x + 38 × ' + y + ' = ' + A + ' → x = ' + x + '. Jami ' + (x + y) + ' mol.', '4-qadam. To‘liq foizi = ' + y + ' ÷ ' + (x + y) + ' × 100% = ' + fmt(pct) + '%.', 'Javob: ' + fmt(pct) + '%.'], (v) => fmt(v));
  }
  function gE11(lang, sample) {
    let y, d;
    if (sample) { y = 3; d = 4; } else { y = R(2, 6); d = pick([2, 4, 6]); }
    const x = y + d, D = 32 * y - 2 * d, ans = 120 * (x + y);
    return Q('Energiya almashinuvi jarayonida chala parchalangan glukoza to‘la parchalangan glukozadan ' + d + ' molga ko‘p. Mitoxondriyada hosil bo‘lgan ATF soni sitoplazmada hosil bo‘lgan ATF sonidan ' + D + ' taga ko‘p bo‘lsa, sitoplazmada hosil bo‘lgan issiqlik energiyasini (kJ) toping.', ans, nd(ans, [120 * x, 120 * y, 1280 * y, 200 * (x + y)]),
      ['1-qadam. x = y + ' + d + '. Sitoplazma ATF = 2(x + y) = 2(2y + ' + d + ') = 4y + ' + 2 * d + '.', '2-qadam. Mitoxondriya ATF = 36y. Farq: 36y − (4y + ' + 2 * d + ') = ' + D + ' → 32y = ' + (D + 2 * d) + ' → y = ' + y + ', x = ' + x + '.', '3-qadam. Sitoplazma issiqligi = 120 × (x + y) = 120 × ' + (x + y) + ' = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gE12(lang, sample) {
    let y, e;
    if (sample) { y = 4; e = 2; } else { y = R(2, 6); e = R(1, 3); }
    const x = 2 * y + e, Ssum = 120 * x + 1520 * y, d = 2 * e, ans = 18 * x;
    return Q('Chala parchalanish natijasida ajralgan issiqlik energiyasi va to‘la parchalanish natijasida hosil bo‘lgan ATF energiyasi yig‘indisi ' + Ssum + ' kJ. Sitoplazmada hosil bo‘lgan suv va to‘la parchalanishdan hosil bo‘lgan CO₂ moli farqi ' + d + ' mol bo‘lsa, chala parchalangan glukoza sintezi uchun sarflanadigan ATF sonini toping.', ans, nd(ans, [18 * y, 18 * (x + y), x, 36 * x]),
      ['1-qadam. 120x + 1520y = ' + Ssum + ' (to‘liq glukozaning ATF energiyasi 80 + 1440 = 1520 kJ).', '2-qadam. Sitoplazma suvi 2(x + y), CO₂ = 6y: 2x + 2y − 6y = ' + d + ' → x = 2y + ' + e + '.', '3-qadam. Qo‘yamiz: 120(2y + ' + e + ') + 1520y = ' + Ssum + ' → 1760y = ' + (Ssum - 120 * e) + ' → y = ' + y + ', x = ' + x + '.', '4-qadam. Sintez uchun ATF = ' + x + ' × 18 = ' + ans + '.', 'Javob: ' + ans + '.']);
  }
  function gE13(lang, sample) {
    const pairs = [[5, 2], [4, 1], [10, 4], [5, 1], [10, 2], [8, 2], [5, 4], [2, 1]];
    const pr = sample ? pairs[0] : pick(pairs), x = pr[0], y = pr[1], r = rd(19 * y / x), ans = 'a-' + (x + y) + '; b-' + 2800 * y;
    return Q('Glukoza molekulasining chala parchalangan qismi to‘la parchalangan qismidan ' + (x - y) + ' birlikka ortiq. To‘liq parchalangan qismidan hosil bo‘lgan ATF soni chala parchalangan qismidan hosil bo‘lgan ATF sonidan ' + fmt(r) + ' marta ko‘p. Jami parchalangan glukoza molekulalar sonini (a) va to‘liq parchalanishidan hosil bo‘lgan energiya miqdorini (kJ) (b) aniqlang.', ans,
      ['a-' + (x + y) + '; b-' + 2600 * y, 'a-' + (x + y - 1) + '; b-' + 2800 * (y + 1), 'a-' + (x + y) + '; b-' + 2800 * x, 'a-' + (x - y) + '; b-' + 2800 * y],
      ['1-qadam. To‘liq ATF = 38y, chala ATF = 2x. Shart: 38y = ' + fmt(r) + ' × 2x → x = ' + fmt(rd(19 / r)) + 'y.', '2-qadam. Shartga ko‘ra x − y = ' + (x - y) + ' → ' + fmt(rd(19 / r - 1)) + 'y = ' + (x - y) + ' → y = ' + y + ', x = ' + x + '.', '3-qadam. a = ' + x + ' + ' + y + ' = ' + (x + y) + ' mol; b = ' + y + ' × 2800 = ' + 2800 * y + ' kJ.', 'Javob: ' + ans + '.']);
  }
  function gE14(lang, sample) {
    const n = sample ? 10 : R(8, 15), y = sample ? 4 : R(2, 6), x = n - y, pct = rd(x / n * 100);
    return Q(n + ' mol glukoza molekulasi chala va to‘la parchalanishi natijasida ' + 6 * y + ' mol CO₂ ajralib chiqsa, chala parchalangan glukoza % ini toping.', pct, [rd(y / n * 100), 40, 60, 30, 20, 50, 70, 80].filter((v) => v !== pct),
      ['1-qadam. 6y = ' + 6 * y + ' → y = ' + y + ' mol to‘liq.', '2-qadam. Chala x = ' + n + ' − ' + y + ' = ' + x + ' mol.', '3-qadam. Foiz = ' + x + ' ÷ ' + n + ' × 100% = ' + fmt(pct) + '%.', 'Javob: ' + fmt(pct) + '%.'], (v) => fmt(v) + '%');
  }
  function gE15(lang, sample) {
    let n, y;
    if (sample) { n = 6; y = 2; } else { n = pick([4, 5, 6, 8, 10]); y = R(1, n - 1); }
    const A = 2 * n + 36 * y, ans = 18 * y;
    return Q(180 * n + ' g glukozaning ma’lum bir qismi chala, boshqa bir qismi esa to‘liq parchalandi. Natijada ' + A + ' mol ATF hosil bo‘lgan bo‘lsa, to‘liq parchalangan glukozani hosil qilish uchun qancha ATF sarflangan?', ans, nd(ans, [18 * (n - y), 18 * n, 36 * y, y]),
      ['1-qadam. ' + 180 * n + ' ÷ 180 = ' + n + ' mol glukoza. Hammasi chala bo‘lsa ' + 2 * n + ' ATF chiqar edi; ortiqchasi ' + A + ' − ' + 2 * n + ' = ' + (A - 2 * n) + '.', '2-qadam. y = ' + (A - 2 * n) + ' ÷ 36 = ' + y + ' mol to‘liq glukoza.', '3-qadam. Uni sintezlash uchun ' + y + ' × 18 = ' + ans + ' mol ATF.', 'Javob: ' + ans + '.']);
  }
  function gE16(lang, sample) {
    const a = sample ? 4 : pick([2, 4, 6, 8, 10]), y = a / 2, ans = 60 * y;
    return Q('Anaerob bosqichda hosil bo‘lgan ATF soni ' + a + ' ta bo‘lsa, shu vaqtda xloroplastda hosil bo‘lgan glukoza molekulalarini (mol) toping.', ans, nd(ans, [1080 * y, 18 * y, 30 * y, 120 * y]),
      ['1-qadam. To‘liq parchalanishning anaerob bosqichida ' + a + ' ATF → y = ' + a + ' ÷ 2 = ' + y + ' mol glukoza.', '2-qadam. Xloroplast ATF = 1080y; hammasi sintezga ketsa glukoza = 1080y ÷ 18 = 60y = ' + ans + ' mol.', 'Javob: ' + ans + ' mol.']);
  }
  function gE17(lang, sample) {
    let n, y, a;
    if (sample) { n = 10; y = 4; a = 50; } else { n = pick([8, 10, 12]); y = R(2, 5); a = pick([20, 30, 40, 50, 60]); }
    const x = n - y, A = 2 * n + 36 * y, ans = a + 200 * x + 2800 * y;
    return Q(n + ' mol glukoza chala va to‘la parchalandi. 1-bosqichda ' + a + ' kJ energiya ajraldi. Jami hosil bo‘lgan ATF ' + A + ' ta bo‘lsa, uch bosqichda ajralgan jami energiyani (kJ) aniqlang.', ans, nd(ans, [a + 2800 * n, 200 * x + 2800 * y, a + 200 * n + 2600 * y + 200, a + 200 * n]),
      ['1-qadam. Hammasi chala bo‘lsa ' + 2 * n + ' ATF; ortiqcha ' + (A - 2 * n) + ' → y = ' + (A - 2 * n) + ' ÷ 36 = ' + y + ' mol to‘liq, x = ' + x + ' mol chala.', '2-qadam. Jami energiya = a + 200x + 2800y = ' + a + ' + ' + x + ' × 200 + ' + y + ' × 2800.', '3-qadam. = ' + a + ' + ' + 200 * x + ' + ' + 2800 * y + ' = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gE18(lang, sample) {
    let fn, pn, M, q;
    if (sample) { fn = 6; pn = 30; M = 7200; q = 80; } else { fn = pick([3, 4, 5, 6, 8]); pn = pick([30, 40, 50, 60]); M = pick([3600, 5400, 7200, 9000]); q = pick([60, 70, 80, 90]); }
    const N = fn * 180 * 100 / pn, G = N + M, F = fn * 180 + M * (100 - q) / 100, ans = fn * 1280;
    return Q('Nerv va muskul hujayralarida jami ' + G + ' g glukoza parchalandi. Nerv hujayrasida glukozaning ' + pn + '% i to‘liq, muskul hujayrasida glukozaning ' + q + '% i chala parchalandi. Jami to‘liq parchalangan glukoza ' + F + ' g ni tashkil etadi. Nerv hujayrasida to‘liq parchalanishdan ajralgan issiqlik energiyasini (kJ) toping.', ans, nd(ans, [fn * 2800, fn * 1160, (F / 180) * 1280, fn * 1520]),
      ['1-qadam. Nervdagi jami glukoza N, muskuldagi M: N + M = ' + G + '.', '2-qadam. Muskulda to‘liq = ' + (100 - q) + '% (' + fmt((100 - q) / 100) + 'M). Tenglama: ' + fmt(pn / 100) + 'N + ' + fmt((100 - q) / 100) + 'M = ' + F + '.', '3-qadam. Ikki tenglamani yechamiz: N = ' + N + ' g.', '4-qadam. Nervda to‘liq parchalangan = ' + N + ' × ' + pn + '% = ' + fn * 180 + ' g = ' + fn + ' mol.', '5-qadam. Issiqlik = ' + fn + ' × 1280 = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gE19(lang, sample) {
    let n, p, y, m;
    if (sample) { n = 10; p = 20; m = 8; y = 6; } else {
      do { n = pick([10, 20, 25, 40, 50]); p = pick([10, 20, 25, 40, 50]); } while ((n * p) % 100 !== 0 || n - n * p / 100 < 3);
      m = n - n * p / 100; y = R(1, m - 1);
    }
    const gly = n * p / 100, x = m - y, A = 2 * m + 36 * y;
    return Q('Odam organizmiga ' + n + ' mol glukoza yetib bordi. Uning ' + p + '% i jigarda glikogenga aylantirildi, qolgan qismi chala va to‘liq parchalandi. Jami ' + A + ' mol ATF hosil bo‘lgan bo‘lsa, chala parchalangan glukoza molini aniqlang.', x, nd(x, [y, gly, m, A / 38]),
      ['1-qadam. Glikogenga ketgan: ' + n + ' × ' + p + '% = ' + gly + ' mol. Parchalanishga ' + n + ' − ' + gly + ' = ' + m + ' mol qoldi.', '2-qadam. Hammasi chala bo‘lsa ' + 2 * m + ' ATF; ortiqchasi ' + A + ' − ' + 2 * m + ' = ' + (A - 2 * m) + '.', '3-qadam. y = ' + (A - 2 * m) + ' ÷ 36 = ' + y + ' mol to‘liq. Chala x = ' + m + ' − ' + y + ' = ' + x + '.', 'Javob: ' + x + ' mol.']);
  }
  function gE20(lang, sample) {
    let n, f;
    if (sample) { n = 4; f = 50; } else { n = pick([4, 8, 12]); f = pick([25, 50, 75]); }
    const y = n * f / 100, x = n - y, A = 2 * x + 38 * y, ans = 200 * x + 2800 * y;
    return Q('Jadval bo‘yicha X ni aniqlang. (Oqquyruqda glukozaning ' + f + '% i to‘liq parchalangan. Jadvalda Oqquyruq: ATF = ' + A + ' mol, Umumiy energiya = X kJ).', ans, nd(ans, [2800 * n, 200 * n, 2800 * y, 200 * y + 2800 * x]),
      ['1-qadam. To‘liq y = ' + f + '%, chala x = ' + (100 - f) + '%. Jami ATF = 2x + 38y = ' + A + '.', '2-qadam. Jami glukoza n bo‘lsa: ' + fmt((2 * (100 - f) + 38 * f) / 100) + 'n = ' + A + ' → n = ' + n + ' mol; y = ' + y + ', x = ' + x + '.', '3-qadam. X = ' + x + ' × 200 + ' + y + ' × 2800 = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gE21(lang, sample) {
    const e = sample ? 12 : pick([8, 12, 15, 16]), t = sample ? 10 : pick([5, 10, 15, 20]);
    const tot = e * t, ans = Math.round(tot * 180 / 1520 * 10) / 10;
    return Q('Sog‘lom odam 1 daqiqa mashq bajarganida qo‘l muskullari ' + e + ' kJ energiya sarflaydi. Agar muskul qon orqali glukoza bilan to‘liq ta’minlansa, ' + t + ' daqiqa mashq bajarish uchun qo‘l muskullariga necha g glukoza kerak?', ans,
      [Math.round(tot * 180 / 1440 * 10) / 10, Math.round(tot * 180 / 2800 * 10) / 10, Math.round(tot * 180 / 1280 * 10) / 10, Math.round(tot * 180 / 80 * 10) / 10, Math.round(tot * 90 / 1520 * 10) / 10],
      ['1-qadam. ' + t + ' daqiqada jami ' + t + ' × ' + e + ' = ' + tot + ' kJ ATF energiyasi sarflanadi (muskul faqat ATF energiyasini ishlatadi).', '2-qadam. 1 mol (180 g) glukoza to‘liq parchalansa 1520 kJ ATF energiyasi beradi (80 + 1440).', '3-qadam. Proporsiya: ' + tot + ' × 180 ÷ 1520 ≈ ' + fmt1(ans) + ' g.', 'Javob: ' + fmt1(ans) + ' g.'], fmt1);
  }

  // ============================================================================
  // 7. BOSQICH OBYEKTLARI
  // ============================================================================
  function mkStage(src, title, formula, gen, pdfAnswer) {
    const st = { src: src, title: title, formula: formula, kind: 'mcq', need: 3, pdfAnswer: pdfAnswer };
    const run = (lang, sample) => { const q = gen(lang, sample); q.hint1 = formula; return q; };
    st.generate = (lang) => run(lang, false);
    st.sampleQ = (lang) => run(lang, true);
    st.examQ = st.generate;
    st.getSample = (lang) => { const q = run(lang, true); return { formula: formula, problemText: q.problemText, steps: q.fullSolution.split('\n'), answer: q.options[q.correctIndex] }; };
    return st;
  }
  const D = {};
  const add = (src, title, formula, gen, ans) => { D[src] = mkStage(src, title, formula, gen, ans); };
  const lin = (src, title, formula, spec, ans) => add(src, title, formula, LIN(spec), ans);
  const T = TT;

  add('N1', T('Mol va massa (180, 90, 18 g)', 'Моль и масса (180, 90, 18 г)', 'Moles and mass (180, 90, 18 g)'), 'n = m ÷ M; m = n × M. Glukoza 180 g/mol, sut kislota 90 g/mol, suv 18 g/mol.', gN1, '3');
  add('N2', T('ATF, ADF, H₃PO₄ va 40 kJ', 'АТФ, АДФ, H₃PO₄ и 40 кДж', 'ATP, ADP, H₃PO₄ and 40 kJ'), 'ADF + H₃PO₄ → ATF + H₂O. 1 ATF ↔ 1 ADF ↔ 1 H₃PO₄ ↔ 40 kJ.', gN2, '240');

  lin('A1', T('Glukoza → sut kislota', 'Глюкоза → молочная кислота', 'Glucose → lactic acid'), '1 mol C₆H₁₂O₆ (180 g) → 2 mol C₃H₆O₃. Har 1 mol glukozadan 2 mol sut kislota.', { gs: 'an', g: 'glu_g', a: 'lac_mol', sk: 3 }, '6');
  lin('A2', T('Glukoza → ATF, ADF, H₃PO₄', 'Глюкоза → АТФ, АДФ, H₃PO₄', 'Glucose → ATP, ADP, H₃PO₄'), '1 mol C₆H₁₂O₆ → 2 ATF; buning uchun 2 ADF va 2 H₃PO₄ sarflanadi.', { gs: 'an', g: 'glu_mol', a: 'atf', sk: 5 }, '10');
  lin('A3', T('Glukoza → umumiy energiya', 'Глюкоза → общая энергия', 'Glucose → total energy'), '1 mol C₆H₁₂O₆ (180 g) → 200 kJ umumiy energiya (II bosqichda).', { gs: 'an', g: 'glu_g', a: 'E', sk: 5 }, '1000');
  lin('A4', T('Glukoza → ATF energiyasi', 'Глюкоза → энергия АТФ', 'Glucose → ATP energy'), '1 mol C₆H₁₂O₆ → 80 kJ ATF da to‘planadi (2 ATF × 40 kJ).', { gs: 'an', g: 'glu_g', a: 'atfE', sk: 2 }, '160');
  lin('A5', T('Glukoza → issiqlik', 'Глюкоза → тепло', 'Glucose → heat'), '1 mol C₆H₁₂O₆ → 120 kJ issiqlik (200 dan 80 kJ ATF ga ketadi).', { gs: 'an', g: 'glu_g', a: 'heat', sk: 2 }, '240');
  lin('A6', T('Glukoza → fosforlanish suvi', 'Глюкоза → вода фосфорилирования', 'Glucose → phosphorylation water'), '1 mol C₆H₁₂O₆ → 2 mol H₂O (36 g). Qancha ATF hosil bo‘lsa, shuncha suv chiqadi.', { gs: 'an', g: 'glu_mol', a: 'h2o', sk: 4 }, '8');
  lin('A7', T('Umumiy energiya → glukoza', 'Общая энергия → глюкоза', 'Total energy → glucose'), '200 kJ → 1 mol glukoza (180 g). Energiyani 200 ga bo‘lsak, glukoza moli chiqadi.', { gs: 'an', g: 'E', a: 'glu_g', sk: 3 }, '540');
  lin('A8', T('Umumiy energiya → ATF', 'Общая энергия → АТФ', 'Total energy → ATP'), '200 kJ ↔ 2 ATF ↔ 2 C₃H₆O₃. Har 100 kJ umumiy energiyaga 1 ATF to‘g‘ri keladi.', { gs: 'an', g: 'E', a: 'atf', sk: 2 }, '4');
  lin('A9', T('Issiqlik → glukoza', 'Тепло → глюкоза', 'Heat → glucose'), '120 kJ issiqlik → 1 mol glukoza → 2 mol C₃H₆O₃.', { gs: 'an', g: 'heat', a: 'glu_mol', sk: 5 }, '5');
  lin('A10', T('Issiqlik ↔ ATF energiyasi', 'Тепло ↔ энергия АТФ', 'Heat ↔ ATP energy'), 'Issiqlik : ATF energiyasi = 120 : 80 = 3 : 2.', { gs: 'an', g: 'heat', a: 'atfE', sk: 2 }, '160');
  lin('A11', T('ATF energiyasi → ADF va H₃PO₄', 'Энергия АТФ → АДФ и H₃PO₄', 'ATP energy → ADP and H₃PO₄'), '40 kJ = 1 ATF = 1 ADF = 1 H₃PO₄.', { gs: 'an', g: 'atfE', a: 'p', sk: 5, text: (gv) => 'Glikolizda ' + gv + ' kJ energiya ATF da to‘plangan bo‘lsa, sarflangan fosfat kislota miqdorini (mol) aniqlang.' }, '10');
  lin('A12', T('Issiqlik → hosil bo‘lgan suv', 'Тепло → вода', 'Heat → water'), '120 kJ issiqlik ↔ 2 mol H₂O (har 60 kJ issiqlikka 1 mol suv).', { gs: 'an', g: 'heat', a: 'h2o', sk: 4, text: (gv) => 'Anaerob bosqichda ' + gv + ' kJ energiya issiqlik sifatida ajralib chiqqan bo‘lsa, hosil bo‘lgan suv molekulalari sonini toping.' }, '8');
  add('A13', T('Sut kislota massasi → suv massasi', 'Масса молочной кислоты → масса воды', 'Lactic acid mass → water mass'), '1 mol C₃H₆O₃ (90 g) ↔ 1 mol H₂O (18 g): suv massasi sut kislotadan 5 marta kichik.', gA13, '140');
  lin('A14', T('Issiqlik va ATF energiyasi farqi', 'Разность тепла и энергии АТФ', 'Heat vs ATP energy difference'), '120x − 80x = 40x. Har 1 mol glukozada issiqlik ATF energiyasidan 40 kJ ga ko‘p.', { gs: 'an', g: 'd_ha', a: 'glu_mol', sk: 3, text: (gv) => 'Anaerob bosqichda issiqlik sifatida tarqalib ketgan energiya va ATF da saqlanib qolgan energiya farqi ' + gv + ' kJ bo‘lsa, parchalangan glukoza molekulalar sonini toping.' }, '3');
  add('A15', T('Yig‘indi shartlari', 'Условия суммы', 'Sum conditions'), 'Glukoza = x, H₂O = 2x, C₃H₆O₃ = 2x, ATF = 2x. Yig‘indidan tenglama tuzamiz.', gA15, '1800');
  add('A16', T('I bosqich energiyasi (a)', 'Энергия I этапа (a)', 'Stage I energy (a)'), 'Anaerob jami energiya = I bosqich (a) + II bosqich (200x). I bosqichda ATF hosil bo‘lmaydi, hammasi issiqlik.', gA16, '50');
  add('A17', T('I bosqich + farq masalalari', 'Задачи на I этап и разность', 'Stage I + difference'), 'Jami issiqlik = a + 120x; ATF energiyasi = 80x.', gA17, '180');
  add('A18', T('Foiz va nisbat', 'Проценты и доли', 'Percent and ratio'), 'Jami glukozaning faqat ko‘rsatilgan foizi chala parchalanadi.', gA18, '10');
  lin('A19', T('Fotosintez ko‘prigi (anaerob ATF → sintez)', 'Мост к фотосинтезу', 'Photosynthesis bridge'), '1 mol glukoza sintezi uchun stromada 18 ATF (720 kJ), 6 CO₂ va 24 NADF·H sarflanadi.', { gs: 'an', g: 'atf', as: 'ph', a: 'atf', sk: 6, ks: [2, 3, 4, 5, 6, 8, 10], text: (gv) => 'Anaerob sharoitda ' + gv + ' mol ATF hosil bo‘lgan bo‘lsa, shu parchalangan glukozani fotosintezda hosil qilish uchun necha mol ATF sarflangan?' }, '108');
  add('A20', T('Amaliy kontekst: muskul ishi', 'Практика: работа мышц', 'Practical: muscle work'), 'Muskul ish bajarishi uchun faqat ATF dagi energiyadan foydalanadi (1 mol glukoza → 80 kJ).', gA20, '1440');

  lin('B1', T('Sut kislota → ATF (mol)', 'Молочная кислота → АТФ (моль)', 'Lactic acid → ATP (mol)'), '2 mol C₃H₆O₃ → 36 mol ATF (1 mol sut kislotadan 18 ATF).', { gs: 'ae', g: 'lac', a: 'atf', sk: 2 }, '72');
  lin('B2', T('Sut kislota → ATF energiyasi', 'Молочная кислота → энергия АТФ', 'Lactic acid → ATP energy'), '2 mol C₃H₆O₃ → 1440 kJ (1 mol sut kislotadan 720 kJ ATF energiyasi).', { gs: 'ae', g: 'lac', a: 'atfE', sk: 2 }, '2880');
  lin('B3', T('Sut kislota → issiqlik', 'Молочная кислота → тепло', 'Lactic acid → heat'), '2 mol C₃H₆O₃ → 1160 kJ issiqlik (1 mol sut kislotadan 580 kJ).', { gs: 'ae', g: 'lac', a: 'heat', sk: 3 }, '3480');
  lin('B4', T('Sut kislota → umumiy energiya', 'Молочная кислота → общая энергия', 'Lactic acid → total energy'), '2 mol C₃H₆O₃ → 2600 kJ umumiy energiya (1 mol sut kislotadan 1300 kJ).', { gs: 'ae', g: 'lac', a: 'E', sk: 4 }, '10400');
  lin('B5', T('Sut kislota → mahsulotlar yig‘indisi', 'Молочная кислота → сумма продуктов', 'Lactic acid → sum of products'), '2 mol C₃H₆O₃ → 6 CO₂ + 42 H₂O + 36 ATF = 84 mol yangi modda.', { gs: 'ae', g: 'lac', a: 'sum', sk: 3, text: (gv) => gv + ' mol sut kislota to‘liq parchalanganda mitoxondriyada hosil bo‘lgan CO₂, H₂O va ATF miqdorlari yig‘indisini (mol) aniqlang.' }, '252');
  lin('B6', T('Energiya → sut kislota (teskari)', 'Энергия → молочная кислота (обратная)', 'Energy → lactic acid (reverse)'), '580 kJ issiqlik = 1 mol; 720 kJ ATF = 1 mol; 1300 kJ umumiy = 1 mol sut kislota.', { gs: 'ae', g: 'heat', a: 'lac', sk: 2, text: (gv) => 'Energiya almashinuvining aerob bosqichida ' + gv + ' kJ issiqlik energiyasi ajralgan bo‘lsa, parchalangan sut kislota molini aniqlang.' }, '4');
  lin('B7', T('CO₂ → umumiy energiya', 'CO₂ → общая энергия', 'CO₂ → total energy'), '6 mol CO₂ ↔ 2600 kJ (aerob bosqichda).', { gs: 'ae', g: 'co2', a: 'E', sk: 2, text: (gv) => 'Energiya almashinuvining aerob bosqichida ' + gv + ' mol CO₂ hosil bo‘lgan bo‘lsa, ajralib chiqqan umumiy energiyani (kJ) aniqlang.' }, '5200');
  lin('B8', T('H₂O → umumiy energiya', 'H₂O → общая энергия', 'H₂O → total energy'), '42 mol H₂O ↔ 2600 kJ (aerob bosqichda).', { gs: 'ae', g: 'h2o', a: 'E', sk: 3, text: (gv) => 'Energiya almashinuvining aerob bosqichida ' + gv + ' mol H₂O hosil bo‘lgan bo‘lsa, ajralib chiqqan umumiy energiyani (kJ) aniqlang.' }, '7800');
  lin('B9', T('Aerob issiqlik ↔ ATF energiyasi', 'Аэробное тепло ↔ энергия АТФ', 'Aerobic heat ↔ ATP energy'), '1160 kJ (issiqlik) ↔ 1440 kJ (ATF).', { gs: 'ae', g: 'heat', a: 'atfE', sk: 3, text: (gv) => 'Energiya almashinuvining 3-bosqichida ' + gv + ' kJ energiya issiqlik sifatida tarqalgan bo‘lsa, ATF da to‘plangan energiyani (kJ) aniqlang.' }, '4320');
  add('B10', T('H₂O va CO₂ farqi', 'Разность H₂O и CO₂', 'H₂O and CO₂ difference'), '2 mol C₃H₆O₃ da: 42 − 6 = 36 mol farq (1 mol sut kislotada 18 mol farq).', gB10, '4; 5200');
  lin('B11', T('H₂O → ATF energiyasi va issiqlik farqi', 'H₂O → разность энергии АТФ и тепла', 'H₂O → ATP energy vs heat'), '42 mol H₂O ↔ (1440 − 1160) = 280 kJ farq.', { gs: 'ae', g: 'h2o', a: 'd_ah', sk: 2, text: (gv) => 'Energiya almashinuvining 3-bosqichida ' + gv + ' mol suv hosil bo‘lgan bo‘lsa, ATF da to‘plangan energiya va issiqlik sifatida tarqalgan energiya farqini (kJ) aniqlang.' }, '560');
  lin('B12', T('Issiqlik → H₂O va ATF farqi', 'Тепло → разность H₂O и АТФ', 'Heat → H₂O vs ATP difference'), '1160 kJ ↔ (42 − 36) = 6 mol farq.', { gs: 'ae', g: 'heat', a: 'd_wa', sk: 2, text: (gv) => 'Energiya almashinuvining 3-bosqichida ' + gv + ' kJ issiqlik energiyasi ajralgan bo‘lsa, hosil bo‘lgan suv va ATF molekulalari farqini (mol) aniqlang.' }, '12');
  lin('B13', T('Glukoza → jami ATF va H₃PO₄', 'Глюкоза → всего АТФ и H₃PO₄', 'Glucose → total ATP and H₃PO₄'), '1 mol C₆H₁₂O₆ to‘liq parchalansa → 38 ATF (= 38 H₃PO₄, 38 ADF).', { gs: 'fu', g: 'glu', a: 'atf', sk: 1.5, ks: [0.5, 1, 1.5, 2, 2.5, 3, 4, 5], text: (gv) => gv + ' mol glukozaning to‘liq parchalanishidan necha mol ATF hosil bo‘ladi? (xloroplast hisobga olinmasin)' }, '57');
  lin('B14', T('Jami H₂O → glukoza', 'Всего H₂O → глюкоза', 'Total H₂O → glucose'), '1 mol C₆H₁₂O₆ to‘liq parchalansa → 44 mol H₂O (2 sitoplazmada + 42 mitoxondriyada).', { gs: 'fu', g: 'h2o', a: 'glu', sk: 0.2, ks: [0.1, 0.2, 0.25, 0.5, 1, 1.5, 2, 3], text: (gv) => 'Glukozaning to‘liq parchalanishidan ' + gv + ' mol H₂O hosil bo‘ldi. Parchalangan glukoza miqdorini (mol) aniqlang.' }, '0,2');
  lin('B15', T('Sitoplazma ↔ mitoxondriya ko‘prigi', 'Мост цитоплазма ↔ митохондрия', 'Cytoplasm ↔ mitochondria bridge'), 'Sitoplazmada 2 mol ADF sarflansa (1 mol glukoza), mitoxondriyada 36 ATF, 42 H₂O, 6 CO₂, 1160 kJ issiqlik hosil bo‘ladi.', { gs: 'an', g: 'adf', as: 'ae', a: 'h2o', sk: 0.5, ks: [0.5, 1, 1.5, 2, 3, 4, 5], text: (gv) => 'Glukozaning to‘liq parchalanishida sitoplazmada ' + gv + ' mol ADF sarflangan bo‘lsa, mitoxondriyada hosil bo‘lgan H₂O ni (mol) hisoblang.' }, '21');
  lin('B16', T('Aerob ATF energiyasi va issiqlik farqi', 'Разность энергии АТФ и тепла (аэроб)', 'Aerobic ATP energy vs heat'), '2 mol C₃H₆O₃ → 1440 − 1160 = 280 kJ (1 mol sut kislotada farq 140 kJ).', { gs: 'ae', g: 'd_ah', a: 'lac', sk: 0.1, ks: [0.1, 0.2, 0.5, 1, 1.5, 2, 3], text: (gv) => 'Mitoxondriyada ATF da yig‘ilgan energiya aerob bosqichda ajralgan issiqlik energiyasidan ' + gv + ' kJ ga ko‘p bo‘lsa, aerob bosqichda parchalangan C₃H₆O₃ miqdorini (mol) aniqlang.' }, '0,2');
  lin('B17', T('Mitoxondriya ATF energiyasi va umumiy issiqlik farqi', 'Энергия АТФ митохондрий и общее тепло', 'Mitochondrial ATP energy vs total heat'), '1 mol C₆H₁₂O₆ (6 mol CO₂) da: mitoxondriya ATF (1440) − umumiy issiqlik (120 + 1160 = 1280) = 160 kJ.', { gs: 'ae', g: 'co2', a: 'd_tot', sk: 1.5, ks: [1, 1.5, 2, 3, 4, 5, 6], text: (gv) => 'Mitoxondriyada ' + gv + ' mol CO₂ hosil bo‘lgan bo‘lsa, mitoxondriyada ATF da to‘plangan energiya umumiy ajralib chiqqan issiqlik energiyasidan necha kJ ga farq qiladi?' }, '240');
  add('B18', T('Sut kislotaning bir qismi parchalandi (%)', 'Часть молочной кислоты расщеплена (%)', 'Part of lactic acid broken down (%)'), 'II bosqichda nechta H₃PO₄ sarflansa, shuncha mol sut kislota hosil bo‘ladi.', gB18, '2320');
  add('B19', T('«Energiyasicha» ko‘prik (aerob ↔ chala)', 'Мост «столько же энергии» (аэроб ↔ гликолиз)', '“Same amount of energy” bridge'), 'Avval aerob bosqichdagi energiyani topamiz, keyin chala parchalanish koeffitsiyentiga (80 yoki 200) bo‘lamiz.', gB19, '29');
  add('B20', T('I bosqich energiyasi + jami ATF', 'Энергия I этапа + всего АТФ', 'Stage I energy + total ATP'), 'Jami ATF ÷ 38 = y (glukoza moli). Jami energiya = a + 2800y.', gB20, '14040');
  add('B21', T('Jami energiya + jami ATF → bosqichlar bo‘yicha', 'Общая энергия + АТФ → по этапам', 'Total energy + ATP → by stages'), 'y = jami ATF ÷ 38; II bosqich: ATF da 80y, issiqlik 120y.', gB21, 'a-480; b-720');
  add('B22', T('I bosqichni nisbat orqali topish', 'I этап через соотношение', 'Stage I via ratio'), 'Avval II yoki III bosqichdan glukoza (y) ni topamiz, keyin nisbat bo‘yicha I bosqich (a) ni hisoblaymiz.', gB22, '28');
  add('B23', T('I bosqichning ulushini (%) topish', 'Доля I этапа (%)', 'Share of stage I (%)'), 'p = [a ÷ (a + 2800y)] × 100%.', gB23, '0,22');
  add('B24', T('Anaerob issiqlik + aerob ATF → umumiy energiya', 'Анаэробное тепло + аэробный АТФ → общая энергия', 'Anaerobic heat + aerobic ATP → total'), 'y = aerob ATF energiyasi ÷ 1440; a = anaerob issiqlik − 120y; jami E = a + 2800y.', gB24, '5660');
  add('B25', T('II-ATF ↔ III-issiqlik ↔ I bosqich bog‘lanishi', 'Связь II-АТФ ↔ III-тепло ↔ I этап', 'II-ATP ↔ III-heat ↔ stage I link'), 'II-ATF = 80y; III-issiqlik = 1160y. Farqi: 1160y − 80y = 1080y.', gB25, '910');

  add('C1', T('Farq berilgan → tenglashdi', 'Задана разность → уравнялись', 'Difference given → equalised'), 'Farq = 2n (ADF n ga kamayadi, ATF n ga ko‘payadi — o‘rtadagi farq 2n ga qisqaradi).', gC1, '4');
  add('C2', T('Nisbat → nisbat (chala, glukoza orqali)', 'Соотношение → соотношение (гликолиз)', 'Ratio → ratio (glycolysis)'), 'n = 2 × glukoza. Dastlabki kx va x dan: (kx − n) / (x + n) = yangi nisbat.', gC2, '10');
  add('C3', T('Nisbat → nisbat (mitoxondriya, sut kislota)', 'Соотношение → соотношение (митохондрия)', 'Ratio → ratio (mitochondria)'), 'Mitoxondriyada hosil bo‘lgan ATF: n = 18 × sut kislota yoki n = 6 × CO₂.', gC3, '720');
  add('C4', T('«n marta», modda orqali', '«в n раз», через вещество', '“n times”, via substance'), 'ADF k marta kamaysa: oxirgi = x, dastlabki = kx, sarflangani = (k − 1)x. ATF k marta ortsa: dastlabki = y, hosil bo‘lgani = (k − 1)y.', gC4, '54');
  add('C5', T('«n marta», energiya orqali', '«в n раз», через энергию', '“n times”, via energy'), '1440y (ATF energiyasi) − 1160y (issiqlik) = 280y (farq).', gC5, '18');
  add('C6', T('«n marta», CO₂ orqali', '«в n раз», через CO₂', '“n times”, via CO₂'), 'Mitoxondriyada hosil bo‘lgan ATF = 6 × CO₂.', gC6, '27');
  add('C7', T('Teskari savol: «necha marta ortadi?»', 'Обратный вопрос: «во сколько раз вырастет?»', 'Reverse: “how many times does it grow?”'), 'Necha marta ortgani (k) = (dastlabki ATF + hosil bo‘lgan ATF) ÷ dastlabki ATF.', gC7, '5 marta');
  add('C8', T('Sarflangan ADF / H₃PO₄ + «n marta»', 'Израсходованный АДФ / H₃PO₄ + «в n раз»', 'Spent ADP / H₃PO₄ + “n times”'), 'Sarflangan ADF = sarflangan H₃PO₄ = hosil bo‘lgan ATF (n).', gC8, '4 marta');
  add('C9', T('Hujayradagi jami ADF/ATF o‘zgarishi', 'Изменение АДФ/АТФ во всей клетке', 'Whole-cell ADP/ATP change'), 'Butun hujayrada jami hosil bo‘lgan ATF = 2x + 38y.', gC9, '22');
  add('C10', T('Sitoplazma va mitoxondriyada alohida muvozanat', 'Отдельный баланс цитоплазмы и митохондрий', 'Separate cytoplasm and mitochondria balance'), 'Sitoplazma va mitoxondriyani alohida hisoblaymiz: sitoplazmada 2(x + y), mitoxondriyada 36y ATF hosil bo‘ladi.', gC10, '50%');
  add('C11', T('Muvozanat + aralash parchalanish + xloroplast', 'Баланс + смешанное расщепление + хлоропласт', 'Balance + mixed breakdown + chloroplast'), 'Sitoplazma ATF hosil = 2(x + y); mitoxondriya ADF sarf = 36y; xloroplast ATF = 1080y.', gC11, '4320');

  add('D1', T('Blanka: tilakoid va stroma koeffitsiyentlari', 'Бланк: коэффициенты тилакоида и стромы', 'Blank: thylakoid and stroma coefficients'), '1 mol glukoza uchun: 18 ATF, 24 NADF·H (24 H₂O fotoliz), 6 CO₂ (va 6 O₂), 12 H₂O (radikallardan).', gD1, 'a-36; b-48; c-12');
  lin('D2', T('Glukoza ↔ 18 ATF / 24 NADF·H / 6 CO₂', 'Глюкоза ↔ 18 АТФ / 24 НАДФ·H / 6 CO₂', 'Glucose ↔ 18 ATP / 24 NADPH / 6 CO₂'), '1 mol C₆H₁₂O₆ ↔ 18 ATF ↔ 24 NADF·H ↔ 6 CO₂.', { gs: 'ph', g: 'glu', a: 'atf', sk: 4, text: (gv) => 'Stromada ' + gv + ' mol glukoza sintezlash uchun necha mol ATF sarflanadi?' }, '72');
  add('D3', T('Fotoliz zanjiri', 'Цепь фотолиза', 'Photolysis chain'), '24 H₂O → 24 H· (→ 24 NADF·H) + 24 ·OH (→ 12 H₂O + 6 O₂).', gD3, '1200');
  add('D4', T('Xloroplast ATF ↔ mitoxondriya ATF', 'АТФ хлоропласта ↔ АТФ митохондрии', 'Chloroplast ATP ↔ mitochondrial ATP'), 'Xloroplast ATF = 30 × mitoxondriya ATF = 1080y.', gD4, '560');
  add('D5', T('Xloroplast ATF ning bir qismi sarflandi → ortig‘i', 'Часть АТФ хлоропласта израсходована → остаток', 'Part of chloroplast ATP spent → remainder'), 'Xloroplast ATF = 1080y; sarflangan ATF = qism × 1080y; sintezlangan glukoza = sarflangan ATF ÷ 18.', gD5, '43200');
  add('D6', T('Sintezlangan : parchalangan glukoza nisbati', 'Соотношение синтезированной и расщеплённой глюкозы', 'Synthesised : broken-down glucose ratio'), '18 × sintezlangan glukoza = (foiz) × 1080y.', gD6, '4:1');
  add('D7', T('Anaerob ATF → xloroplast → sintezlangan glukoza', 'Анаэробный АТФ → хлоропласт → глюкоза', 'Anaerobic ATP → chloroplast → glucose'), 'Anaerob (sitoplazma) ATF = 2(x + y) → y topiladi → xloroplast ATF = 1080y.', gD7, '15');
  add('D8', T('Fotoliz O₂ ↔ mitoxondriya O₂', 'O₂ фотолиза ↔ O₂ митохондрий', 'Photolysis O₂ ↔ mitochondrial O₂'), 'Fotoliz O₂ = 6 × sintezlangan glukoza; mitoxondriya O₂ = 6y = CO₂.', gD8, '42');
  add('D9', T('Tilakoid va stromada ADF/ATF', 'АДФ/АТФ в тилакоиде и строме', 'ADP/ATP in thylakoid and stroma'), 'Tilakoid: 18 ADF → 18 ATF + 18 H₂O; stroma: 18 ATF → 18 ADF + 18 H₃PO₄.', gD9, '45; 45');
  lin('D10', T('Fotosintez energiyasi (720 kJ)', 'Энергия фотосинтеза (720 кДж)', 'Photosynthesis energy (720 kJ)'), '1 mol C₆H₁₂O₆ sintezi = 18 ATF × 40 kJ = 720 kJ.', { gs: 'ph', g: 'glu', a: 'E', sk: 5, text: (gv) => 'Stromada ' + gv + ' mol glukoza sintezlandi. Buning uchun ATF dan necha kJ energiya sarflangan?' }, '3600');

  add('E1', T('Jami glukoza + CO₂', 'Всего глюкозы + CO₂', 'Total glucose + CO₂'), '6y = CO₂ → y topiladi → x = jami − y (CO₂ faqat to‘liq parchalanishdan chiqadi).', gE1, '840');
  add('E2', T('Jami glukoza + H₂O', 'Всего глюкозы + H₂O', 'Total glucose + H₂O'), '2x + 44y = H₂O va x + y = jami.', gE2, '5');
  add('E3', T('Jami glukoza + ATF', 'Всего глюкозы + АТФ', 'Total glucose + ATP'), '2x + 38y = ATF va x + y = jami.', gE3, '6');
  add('E4', T('Jami glukoza + issiqlik', 'Всего глюкозы + тепло', 'Total glucose + heat'), '120x + 1280y = jami issiqlik (I bosqich hisobga olinmasa).', gE4, '6');
  add('E5', T('Aerob va anaerob ATF energiyasi', 'Аэробная и анаэробная энергия АТФ', 'Aerobic and anaerobic ATP energy'), 'Aerob ATF energiyasi = 1440y; anaerob (sitoplazma) ATF energiyasi = 80(x + y).', gE5, '144');
  add('E6', T('Nisbat yoki foiz berilgan', 'Задано соотношение или процент', 'Ratio or percentage given'), 'x = mk, y = nk qilib bitta noma’lumga keltiramiz.', gE6, '62,5%');
  add('E7', T('ATF + CO₂ → jami glukoza', 'АТФ + CO₂ → всего глюкозы', 'ATP + CO₂ → total glucose'), '6y = CO₂ → y topiladi; 2x + 38y = ATF → x topiladi.', gE7, '11');
  add('E8', T('ATF + H₂O', 'АТФ + H₂O', 'ATP + H₂O'), 'Jami H₂O − jami ATF = (2x + 44y) − (2x + 38y) = 6y. Ayirma har doim 6y ga teng.', gE8, '6');
  add('E9', T('Sut kislota + CO₂', 'Молочная кислота + CO₂', 'Lactic acid + CO₂'), 'Qolgan sut kislota = 2x; CO₂ = 6y.', gE9, '15000');
  add('E10', T('Issiqlik + ATF (klassik sistema)', 'Тепло + АТФ (классическая система)', 'Heat + ATP (classic system)'), '120x + 1280y = issiqlik; 2x + 38y = ATF.', gE10, '60');
  add('E11', T('Farq sharti (mitoxondriya ↔ sitoplazma)', 'Условие разности (митохондрия ↔ цитоплазма)', 'Difference (mitochondria ↔ cytoplasm)'), 'Mitoxondriya ATF = 36y; sitoplazma ATF = 2(x + y).', gE11, '1200');
  add('E12', T('Yig‘indi sharti', 'Условие суммы', 'Sum condition'), 'Har ikki kattalikni x va y orqali yozib qo‘shamiz.', gE12, '180');
  add('E13', T('«Marta» sharti', 'Условие «в … раз»', '“times” condition'), 'A = k × B ko‘rinishidagi shart tenglamaga aylantiriladi.', gE13, 'a-7; b-5600');
  add('E14', T('Foiz topish', 'Нахождение процента', 'Finding a percentage'), 'To‘liq % = [y ÷ (x + y)] × 100%; chala % = [x ÷ (x + y)] × 100%.', gE14, '60%');
  add('E15', T('Assimilyatsiya ATF (18 ta / 1 mol glukoza)', 'АТФ ассимиляции (18 на 1 моль глюкозы)', 'Assimilation ATP (18 per mol glucose)'), 'Sintez uchun ATF = 18 × (o‘sha glukoza moli).', gE15, '36');
  add('E16', T('Xloroplast ATF orqali bog‘langan', 'Связь через АТФ хлоропласта', 'Linked via chloroplast ATP'), 'Xloroplast ATF = 1080y; agar hammasi sintezga ketsa: glukoza = 1080y ÷ 18 = 60y.', gE16, '120');
  add('E17', T('Uch bosqich (I bosqich = a) + aralash', 'Три этапа (I этап = a) + смешанное', 'Three stages (stage I = a) + mixed'), 'Jami E = a + 200(x + y) + 2600y.', gE17, '12450');
  add('E18', T('Ko‘p hujayra / to‘qima', 'Несколько клеток / тканей', 'Multiple cells / tissues'), 'Har bir to‘qima uchun alohida belgilash kiritib, umumiy massa/mol bilan tenglaymiz.', gE18, '7680');
  add('E19', T('Glikogen va zaxira qatnashadi', 'С участием гликогена и запаса', 'Glycogen and reserves involved'), 'Avval zaxiraga (glikogenga) ketgan qismini ayirib tashlaymiz, qolganiga x + y formulasini qo‘llaymiz.', gE19, '2');
  add('E20', T('Jadval ko‘rinishidagi masalalar (X, Y, Z)', 'Задачи в виде таблицы (X, Y, Z)', 'Table-style problems (X, Y, Z)'), 'Jadvaldagi har bir ustun — alohida organizm. Uning o‘ziga ikki tenglama tuzamiz.', gE20, '6000');
  add('E21', T('Amaliy kontekst (sport, ovqatlanish, kunlik energiya)', 'Практика (спорт, питание, суточная энергия)', 'Practical (sport, nutrition, daily energy)'), 'Muskul ishi uchun faqat ATF energiyasi ishlatiladi: 1 mol glukoza (to‘liq) → 1520 kJ.', gE21, '14,2');

  // ============================================================================
  // 8. TUZILMA: bob -> daraja (oddiydan murakkabga) -> bosqich
  // ============================================================================
  const LV = (level, title, summary, srcs) => ({ level: level, title: title, summary: summary, srcs: srcs });
  const LAYOUT = [
    { id: 1, title: T('1-bob. Chala parchalanish (glikoliz)', 'Глава 1. Неполное расщепление (гликолиз)', 'Chapter 1. Incomplete breakdown (glycolysis)'),
      summary: T('2 ATF, 200 kJ = 80 (ATF) + 120 (issiqlik)', '2 АТФ, 200 кДж = 80 (АТФ) + 120 (тепло)', '2 ATP, 200 kJ = 80 (ATP) + 120 (heat)'),
      levels: [
        LV(1, T('Asoslar va birinchi hisoblar', 'Основы и первые расчёты', 'Basics and first calculations'), T('Mol, ATF, glukoza → mahsulotlar', 'Моль, АТФ, глюкоза → продукты', 'Mole, ATP, glucose → products'), ['N1', 'N2', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6']),
        LV(2, T('Teskari masalalar', 'Обратные задачи', 'Reverse problems'), T('Energiya/issiqlik → glukoza va boshqalar', 'Энергия/тепло → глюкоза и др.', 'Energy/heat → glucose etc.'), ['A7', 'A8', 'A9', 'A10', 'A11', 'A12', 'A13']),
        LV(3, T('Tenglama, foiz va I bosqich', 'Уравнения, проценты и I этап', 'Equations, percent and stage I'), T('x orqali tenglama, I bosqich (a), amaliy masala', 'Уравнения с x, I этап (a), практика', 'Equations in x, stage I (a), practice'), ['A14', 'A15', 'A18', 'A20', 'A16', 'A17'])
      ] },
    { id: 2, title: T('2-bob. To‘liq parchalanish (aerob)', 'Глава 2. Полное расщепление (аэробное)', 'Chapter 2. Complete breakdown (aerobic)'),
      summary: T('36 ATF, 2600 kJ = 1440 + 1160; jami 38 ATF, 2800 kJ', '36 АТФ, 2600 кДж = 1440 + 1160; всего 38 АТФ, 2800 кДж', '36 ATP, 2600 kJ = 1440 + 1160; total 38 ATP, 2800 kJ'),
      levels: [
        LV(1, T('Sut kislota → aerob mahsulotlar', 'Молочная кислота → аэробные продукты', 'Lactic acid → aerobic products'), T('Bir bosqichli hisoblar', 'Расчёты в один шаг', 'One-step calculations'), ['B13', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6']),
        LV(2, T('CO₂, H₂O va issiqlik orqali', 'Через CO₂, H₂O и тепло', 'Via CO₂, H₂O and heat'), T('Mahsulot ↔ energiya, farqlar', 'Продукт ↔ энергия, разности', 'Product ↔ energy, differences'), ['B7', 'B8', 'B9', 'B10', 'B11', 'B12']),
        LV(3, T('Teskari, farq va foiz', 'Обратные, разности и проценты', 'Reverse, differences and percent'), T('Jami H₂O, ko‘prik, foiz', 'Всего H₂O, мосты, проценты', 'Total H₂O, bridges, percent'), ['B14', 'B15', 'B16', 'B17', 'B18', 'B19']),
        LV(4, T('Uch bosqich birgalikda', 'Все три этапа вместе', 'All three stages together'), T('I bosqich (a) + jami ATF va energiya', 'I этап (a) + всего АТФ и энергия', 'Stage I (a) + total ATP and energy'), ['B20', 'B21', 'B22', 'B23', 'B24', 'B25'])
      ] },
    { id: 3, title: T('3-bob. ADF ↔ ATF muvozanati va fotosintez', 'Глава 3. Баланс АДФ ↔ АТФ и фотосинтез', 'Chapter 3. ADP ↔ ATP balance and photosynthesis'),
      summary: T('Nisbat, «n marta», xloroplast: 18 ATF, 24 NADF·H, 1080y', 'Соотношения, «в n раз», хлоропласт: 18 АТФ, 24 НАДФ·H, 1080y', 'Ratios, “n times”, chloroplast: 18 ATP, 24 NADPH, 1080y'),
      levels: [
        LV(1, T('ADF ↔ ATF: nisbat va «n marta»', 'АДФ ↔ АТФ: соотношения и «в n раз»', 'ADP ↔ ATP: ratio and “n times”'), T('Tenglashish, nisbatdan nisbatga, kamayish/ortish', 'Уравнивание, соотношения, уменьшение/рост', 'Equalising, ratios, decrease/increase'), ['C1', 'C2', 'C3', 'C4', 'C5', 'C6']),
        LV(2, T('ADF ↔ ATF: murakkab muvozanat', 'АДФ ↔ АТФ: сложный баланс', 'ADP ↔ ATP: complex balance'), T('Teskari savol, butun hujayra, xloroplast', 'Обратный вопрос, вся клетка, хлоропласт', 'Reverse question, whole cell, chloroplast'), ['C7', 'C8', 'C9', 'C10', 'C11']),
        LV(3, T('Fotosintez ko‘prigi', 'Мост к фотосинтезу', 'Photosynthesis bridge'), T('Tilakoid, stroma, fotoliz, xloroplast ↔ mitoxondriya', 'Тилакоид, строма, фотолиз, хлоропласт ↔ митохондрия', 'Thylakoid, stroma, photolysis, chloroplast ↔ mitochondria'), ['A19', 'D1', 'D2', 'D3', 'D4', 'D8', 'D9', 'D10'])
      ] },
    { id: 4, title: T('4-bob. Aralash masalalar (chala + to‘liq + xloroplast)', 'Глава 4. Смешанные задачи (гликолиз + полное + хлоропласт)', 'Chapter 4. Mixed problems (glycolysis + complete + chloroplast)'),
      summary: T('x — chala, y — to‘liq: tenglamalar sistemasi', 'x — неполное, y — полное: системы уравнений', 'x — incomplete, y — complete: systems of equations'),
      levels: [
        LV(1, T('Bitta shart bo‘yicha x va y', 'x и y по одному условию', 'x and y from one condition'), T('CO₂, H₂O, ATF, issiqlik orqali', 'Через CO₂, H₂O, АТФ, тепло', 'Via CO₂, H₂O, ATP, heat'), ['E1', 'E2', 'E3', 'E4', 'E14', 'E9']),
        LV(2, T('Ikki shart va foiz', 'Два условия и проценты', 'Two conditions and percent'), T('Sistema, foiz, glikogen, sintez', 'Система, проценты, гликоген, синтез', 'System, percent, glycogen, synthesis'), ['E7', 'E8', 'E10', 'E15', 'E19', 'E20']),
        LV(3, T('Farq, yig‘indi, «marta» va xloroplast', 'Разность, сумма, «в … раз» и хлоропласт', 'Difference, sum, “times” and chloroplast'), T('Murakkab shartlar, uch bosqich, amaliy', 'Сложные условия, три этапа, практика', 'Complex conditions, three stages, practice'), ['E5', 'E6', 'E11', 'E12', 'E13', 'E16', 'E17', 'E21']),
        LV(4, T('Eng murakkab: to‘qimalar va xloroplast sintezi', 'Самые сложные: ткани и синтез в хлоропласте', 'Hardest: tissues and chloroplast synthesis'), T('Ko‘p to‘qima, qisman sarf, nisbatlar', 'Несколько тканей, частичный расход, соотношения', 'Multi-tissue, partial use, ratios'), ['E18', 'D5', 'D6', 'D7'])
      ] }
  ];

  const CH = LAYOUT.map((ch) => ({
    id: ch.id, title: ch.title, summary: ch.summary,
    levels: ch.levels.map((lv) => ({
      level: lv.level, title: lv.title, summary: lv.summary,
      stages: lv.srcs.map((src, i) => {
        const st = D[src];
        if (!st) throw new Error('ATF bank: stage ' + src + ' yo‘q');
        st.id = ch.id + '.' + lv.level + '.' + (i + 1);
        st.chapter = ch.id; st.level = lv.level;
        return st;
      })
    }))
  }));

  const allStages = [];
  CH.forEach((ch) => ch.levels.forEach((lv) => lv.stages.forEach((st) => allStages.push(st))));
  const getStageById = (id) => allStages.find((s) => s.id === id) || null;
  const mkExam = (sts, lang, n) => {
    const out = [], sh = shuffle(sts);
    for (let i = 0; i < n; i++) { const st = sh[i % sh.length]; out.push(Object.assign({ index: i + 1, stageId: st.id, level: st.level, stageTitle: st.title[lang] || st.title.uz }, st.examQ(lang))); }
    return out;
  };
  function examChapter(chId, lang, n) {
    const ch = CH.find((c) => c.id === chId); const sts = [];
    ch.levels.forEach((lv) => lv.stages.forEach((s) => sts.push(s)));
    return mkExam(sts, lang, n);
  }
  function examAll(lang, n) {
    const tot = n || 30, per = Math.ceil(tot / CH.length), out = [];
    CH.forEach((ch) => { const sts = []; ch.levels.forEach((lv) => lv.stages.forEach((s) => sts.push(s))); mkExam(sts, lang, per).forEach((q) => out.push(q)); });
    return shuffle(out).slice(0, tot).map((q, i) => Object.assign(q, { index: i + 1 }));
  }

  root.MASALA_ATF_BANK = {
    chapters: CH, allStages: allStages, getStageById: getStageById, examChapter: examChapter, examAll: examAll,
    levelCode: (ch, lv) => 7000 + ch * 100 + lv, byCode: D,
    // kengaytma fayllar (masala_templates_atf2.js) uchun umumiy yordamchilar
    _h: { R: R, pick: pick, shuffle: shuffle, rd: rd, fmt: fmt, fmt1: fmt1, TT: TT, Q: Q, nd: nd, mkStage: mkStage, LV: LV, CH: CH, allStages: allStages }
  };
})(typeof window !== 'undefined' ? window : globalThis);
