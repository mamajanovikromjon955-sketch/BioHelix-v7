// ============================================================================
// BIOHELIX V9.5.0 — ATF masalalar banki KENGAYTMASI (masala_templates_atf.js dan KEYIN yuklanadi)
// Manbalar:
//   [K] «ATF — nazariya va masalalar to‘plami» (BIOPRO darslari, A.S.U, 2026) — 1–3-bo‘lim (229 masala)
//   [H] «Uchtepa ATM Biologiya — Husniddin ATF-3» (2024–2025, 40 ta to‘plam × 10 savol)
// Qo‘shilgan: 28 ta kitob tipi (2-bob 5-daraja; 4-bob 5–7-darajalar) + 29 ta Husniddin tipi (yangi 5-bob).
// Eski bosqich raqamlari O‘ZGARMAYDI (yangi darajalar oxiriga qo‘shiladi) — saqlangan natijalar buzilmaydi.
// Har bir bosqich: namuna (manbadagi ma’lum masala) + tasodifiy generator (javob dasturiy hisoblanadi).
// ============================================================================
(function (root) {
  'use strict';
  const B = root.MASALA_ATF_BANK;
  if (!B || !B._h || B._ext2) return;
  const h = B._h, R = h.R, pick = h.pick, rd = h.rd, fmt = h.fmt, Q = h.Q, nd = h.nd, T = h.TT, shuffle = h.shuffle;
  const D2 = {};
  const add = (src, title, formula, gen, ans) => { D2[src] = h.mkStage(src, T(title), formula, gen, ans); };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const pct = (v) => fmt(v) + '%';
  function pool(fn) { const c = []; fn(c); return c; }
  function xyPool(cond, xr, yr) { return pool((c) => { for (let x = 1; x <= xr; x++) for (let y = 1; y <= yr; y++) if (!cond || cond(x, y)) c.push([x, y]); }); }
  const isInt = (v) => Math.abs(v - Math.round(v)) < 1e-9;
  const dec1 = (v) => isInt(v * 10);
  const ST = {
    glu: 'x = chala parchalangan glukoza (mol), y = to‘liq parchalangan glukoza (mol).',
    tab: 'Sitoplazma ATF = 2(x + y); mitoxondriya ATF = 36y; xloroplast ATF = 1080y; H₂O = 2x + 44y; CO₂ = 6y; issiqlik = 120x + 1280y.'
  };

  // ============================================================================
  // [K] KITOB 2026 — AEROB BOSQICH: ADF/ATF o‘zgarishi va xloroplast ko‘prigi
  // ============================================================================
  function gKA1(l, s) {
    let L, k, t;
    if (s) { L = 4; k = 3; t = 4; } else { do { L = pick([2, 4, 6, 8, 10]); k = pick([2, 3, 4, 5]); t = pick([2, 3, 4, 5, 6]); } while ((18 * L * k) % (k - 1) !== 0 || (18 * L) % (t - 1) !== 0); }
    const d = 18 * L, a0 = d * k / (k - 1), b0 = d / (t - 1), ans = a0 - b0;
    return Q('Energiya almashinuvining 3-bosqichida ' + L + ' mol sut kislota parchalanganda mitoxondriyadagi ADF miqdori ' + k + ' marta kamaygan va ATF miqdori ' + t + ' marta ortgan. Dastlabki ADF va ATF farqini aniqlang.', ans, nd(ans, [a0, b0, a0 + b0, d]),
      ['1-qadam. 2 mol sut kislota → 36 ATF (36 ADF sarflanadi). ' + L + ' mol → ' + d + ' ATF hosil bo‘ladi, ' + d + ' ADF sarflanadi.', '2-qadam. ADF ' + k + ' marta kamaydi: a − a/' + k + ' = ' + d + ' → dastlabki ADF a = ' + a0 + '.', '3-qadam. ATF ' + t + ' marta ortdi: b + ' + d + ' = ' + t + 'b → dastlabki ATF b = ' + b0 + '.', '4-qadam. Farq = ' + a0 + ' − ' + b0 + ' = ' + ans + '.', 'Javob: ' + ans + '.']);
  }
  function gKA2(l, s) {
    let b0, t; if (s) { b0 = 24; t = 4; } else { b0 = pick([6, 8, 10, 12, 18, 20, 24, 30, 36]); t = pick([2, 3, 4, 5, 6, 7]); }
    const N = b0 * (t - 1);
    return Q('Energiya almashinuvining 3-bosqichida ' + N + ' ta ADF fosforlanishi natijasida ATF miqdori ' + t + ' marta ortgan bo‘lsa, dastlabki ATF miqdorini aniqlang.', b0, nd(b0, [N, N * t, N / t, N + b0]),
      ['1-qadam. ' + N + ' ADF fosforlansa, ATF ham ' + N + ' taga ortadi.', '2-qadam. ATF ' + t + ' marta ortdi: b + ' + N + ' = ' + t + 'b → ' + (t - 1) + 'b = ' + N + '.', '3-qadam. b = ' + N + ' ÷ ' + (t - 1) + ' = ' + b0 + '.', 'Javob: ' + b0 + '.']);
  }
  function gKA3(l, s) {
    let y, k; if (s) { y = 2; k = 5; } else { do { y = R(1, 6); k = pick([2, 3, 4, 5, 6]); } while ((36 * y * k) % (k - 1) !== 0); }
    const D = 280 * y, c = 36 * y, a0 = c * k / (k - 1);
    return Q('Energiya almashinuvi aerob bosqichida ATF da to‘plangan energiya va tarqalib ketgan issiqlik energiyasi farqi ' + D + ' kJ bo‘lsa va mitoxondriyadagi ADF miqdori ' + k + ' marta kamaygan bo‘lsa, dastlabki ADF ni aniqlang.', a0, nd(a0, [c, c * k, 36 * y * (k + 1) / k, 72 * y]),
      ['1-qadam. Aerob bosqichda ATF energiyasi 1440y, issiqlik 1160y; farq = 280y = ' + D + ' → y = ' + y + ' mol.', '2-qadam. Mitoxondriyada ' + c + ' ADF sarflandi (36 ADF / 1 mol).', '3-qadam. ADF ' + k + ' marta kamaydi: a − a/' + k + ' = ' + c + '.', '4-qadam. a = ' + c + ' × ' + k + ' ÷ ' + (k - 1) + ' = ' + a0 + '.', 'Javob: ' + a0 + '.']);
  }
  function gKA4(l, s) {
    let y, k; if (s) { y = 2; k = 3; } else { do { y = R(1, 6); k = pick([2, 3, 4, 5, 6]); } while ((36 * y * k) % (k - 1) !== 0); }
    const H = 1160 * y, c = 36 * y, a0 = c * k / (k - 1);
    return Q('Energiya almashinuvi 3-bosqichida ADF miqdori ' + k + ' marta kamaygan va ' + H + ' kJ issiqlik energiyasi ajralib chiqqan bo‘lsa, dastlabki ADF miqdorini aniqlang.', a0, nd(a0, [c, c * k, 18 * y * k / (k - 1), H / 20]),
      ['1-qadam. Aerob bosqichda 1 mol glukozaga 1160 kJ issiqlik: y = ' + H + ' ÷ 1160 = ' + y + ' mol.', '2-qadam. Sarflangan ADF = 36y = ' + c + '.', '3-qadam. ADF ' + k + ' marta kamaydi: a − a/' + k + ' = ' + c + ' → a = ' + c + ' × ' + k + ' ÷ ' + (k - 1) + '.', 'Javob: ' + a0 + '.']);
  }
  function gKA5(l, s) {
    let y, a; if (s) { y = 5; a = 40; } else { y = R(2, 8); a = pick([20, 40, 60, 80]); }
    const A = 38 * y, ans = 200 * y - a;
    return Q('Energiya almashinuvining birinchi bosqichida ' + a + ' kJ energiya ajralgan, jami bosqichda ' + A + ' ta ATF hosil bo‘lgan bo‘lsa, birinchi va ikkinchi bosqichda ajralib chiqqan umumiy energiya farqini (kJ) aniqlang.', ans, nd(ans, [200 * y + a, 200 * y, 2800 * y - a, 2600 * y - a]),
      ['1-qadam. Jami ATF = 38y → y = ' + A + ' ÷ 38 = ' + y + ' mol glukoza.', '2-qadam. II bosqichda ajralgan energiya = 200y = ' + 200 * y + ' kJ; I bosqichda ' + a + ' kJ.', '3-qadam. Farq = ' + 200 * y + ' − ' + a + ' = ' + ans + '.', 'Javob: ' + ans + ' kJ.']);
  }
  function gKA6(l, s) {
    const m = s ? 35 : pick([20, 25, 35, 40, 45, 50, 60, 70]), E = 30 * m;
    return Q('Xloroplastda hosil bo‘lgan ATF energiyasi ' + E + ' kJ ekanligi ma’lum. Shundan kelib chiqib mitoxondriyada hosil bo‘lgan ATF energiyasini (kJ) aniqlang.', m, nd(m, [E, E * 30, E / 36, E / 18]),
      ['1-qadam. Xloroplast ATF = 30 × mitoxondriya ATF (energiya ham shu nisbatda).', '2-qadam. Mitoxondriya ATF energiyasi = ' + E + ' ÷ 30 = ' + m + '.', 'Javob: ' + m + ' kJ.']);
  }
  function gKA7(l, s) {
    const y = s ? 2 : R(1, 8), C = 1080 * y;
    return Q('Xloroplastda ' + C + ' mol ATF hosil bo‘lganligi ma’lum bo‘lsa, mitoxondriyada hosil bo‘lgan CO₂ miqdorini (mol) aniqlang.', 6 * y, nd(6 * y, [C / 30, C / 36, C / 18, y]),
      ['1-qadam. Xloroplast ATF = 30 × mitoxondriya ATF → mitoxondriyada ' + C + ' ÷ 30 = ' + 36 * y + ' ATF.', '2-qadam. Mitoxondriyada 36 ATF ↔ 6 CO₂ (1 mol glukoza): y = ' + 36 * y + ' ÷ 36 = ' + y + ' mol.', '3-qadam. CO₂ = 6y = ' + 6 * y + ' mol.', 'Javob: ' + 6 * y + ' mol.']);
  }

  // ============================================================================
  // [K] KITOB 2026 — ARALASH (3-bo‘lim)
  // ============================================================================
  const P_ALL = xyPool(null, 7, 5);
  function gKB1(l, s) {
    const p = s ? [2, 3] : pick(P_ALL), x = p[0], y = p[1], n = x + y;
    return Q('Energiya almashinuvida ' + n + ' mol glukoza chala va to‘liq parchalandi. Mitoxondriyada ' + 1160 * y + ' kJ issiqlik energiyasi ajraldi. Chala parchalangan glukoza miqdorini (mol) aniqlang.', x, nd(x, [y, n, 1160 * y / 580, n * 2]),
      ['1-qadam. Mitoxondriyada issiqlik 1160 kJ / 1 mol to‘liq glukoza: y = ' + 1160 * y + ' ÷ 1160 = ' + y + '.', '2-qadam. Chala x = ' + n + ' − ' + y + ' = ' + x + '.', 'Javob: ' + x + ' mol.']);
  }
  function gKB2(l, s) {
    const p = s ? [3, 2] : pick(P_ALL), x = p[0], y = p[1], n = x + y;
    return Q('Energiya almashinuvida ' + n + ' mol glukoza chala va to‘liq parchalandi. Aerob sharoitda ' + 36 * y + ' mol ATF ajralib chiqdi. Chala parchalangan glukoza miqdorini (mol) aniqlang.', x, nd(x, [y, n, 2 * y, n * 2]),
      ['1-qadam. Aerob (mitoxondriya) ATF = 36y → y = ' + 36 * y + ' ÷ 36 = ' + y + '.', '2-qadam. Chala x = ' + n + ' − ' + y + ' = ' + x + '.', 'Javob: ' + x + ' mol.']);
  }
  function gKB3(l, s) {
    const p = s ? [2, 3] : pick(P_ALL), x = p[0], y = p[1], n = x + y;
    return Q('Energiya almashinuvida ' + n + ' mol glukoza chala va to‘liq parchalandi. Energiya almashinuvi jarayonida oksidlanishdan ' + 6 * y + ' mol H₂O hosil bo‘ldi. Chala parchalangan glukozani hosil qilish uchun fotosintezda qancha ATF sarflangan?', 18 * x, nd(18 * x, [18 * y, 18 * n, 6 * x, 36 * y]),
      ['1-qadam. Oksidlanishdan H₂O = 6y → y = ' + 6 * y + ' ÷ 6 = ' + y + ' mol.', '2-qadam. Chala x = ' + n + ' − ' + y + ' = ' + x + ' mol.', '3-qadam. 1 mol glukoza sintezi 18 ATF: ' + x + ' × 18 = ' + 18 * x + '.', 'Javob: ' + 18 * x + '.']);
  }
  function gKB4(l, s) {
    const p = s ? [1, 3] : pick(P_ALL), x = p[0], y = p[1], n = x + y;
    return Q('Energiya almashinuvida ' + n + ' mol glukoza chala va to‘liq parchalandi. Aerob bosqichda fosforlanishdan ' + 36 * y + ' mol H₂O hosil bo‘lgan bo‘lsa, chala parchalangan glukoza hisobiga qancha issiqlik (kJ) ajralib chiqqan?', 120 * x, nd(120 * x, [120 * y, 120 * n, 80 * x, 200 * x]),
      ['1-qadam. Fosforlanishdan H₂O = 36y → y = ' + 36 * y + ' ÷ 36 = ' + y + '.', '2-qadam. Chala x = ' + n + ' − ' + y + ' = ' + x + '.', '3-qadam. Chala glukozadan issiqlik: 120x = ' + 120 * x + ' kJ.', 'Javob: ' + 120 * x + ' kJ.']);
  }
  function gKB5(l, s) {
    const p = s ? [4, 2] : pick(P_ALL), x = p[0], y = p[1], n = x + y;
    return Q('Energiya almashinuvida ' + n + ' mol glukoza chala va to‘liq parchalandi. Aerob bosqichda ' + 42 * y + ' mol H₂O hosil bo‘lgan bo‘lsa, chala parchalangan glukoza hisobiga qancha kJ energiya zaxiralangan?', 80 * x, nd(80 * x, [80 * y, 120 * x, 80 * n, 1440 * y]),
      ['1-qadam. Aerob bosqichda H₂O = 42y → y = ' + 42 * y + ' ÷ 42 = ' + y + '.', '2-qadam. Chala x = ' + n + ' − ' + y + ' = ' + x + '.', '3-qadam. ATF da zaxiralangan: 80x = ' + 80 * x + ' kJ.', 'Javob: ' + 80 * x + ' kJ.']);
  }
  function gKB6(l, s) {
    const p = s ? [3, 2] : pick(xyPool(null, 7, 5)), x = p[0], y = p[1];
    return Q('Sebarga o‘simligida glikolizda ' + 120 * (x + y) + ' kJ issiqlik energiyasi ajralib chiqdi. Shu vaqtda xloroplastlarda ' + 1080 * y + ' mol ATF hosil bo‘ldi. Chala parchalangan glukoza miqdorini (g) aniqlang.', 180 * x, nd(180 * x, [180 * y, 180 * (x + y), 90 * x, 180 * x / 2]),
      ['1-qadam. Xloroplast ATF = 1080y → y = ' + 1080 * y + ' ÷ 1080 = ' + y + ' mol.', '2-qadam. Glikoliz issiqligi 120(x + y) = ' + 120 * (x + y) + ' → x + y = ' + (x + y) + ' → x = ' + x + ' mol.', '3-qadam. Massa = ' + x + ' × 180 = ' + 180 * x + ' g.', 'Javob: ' + 180 * x + ' g.']);
  }
  function gKB7(l, s) {
    const p = s ? [4, 2] : pick(xyPool(null, 8, 5)), x = p[0], y = p[1];
    return Q('Kartoshka barg hujayralarida glukozaning chala va to‘liq parchalanishi natijasida sitoplazmada ' + 80 * (x + y) + ' kJ energiya zaxiralandi. Xloroplastlarida shu vaqtda ' + 60 * y + ' mol glukoza sintezlangani ma’lum bo‘ldi. Chala parchalangan glukoza miqdorini (mol) aniqlang.', x, nd(x, [y, x + y, 60 * y / 18, 2 * x]),
      ['1-qadam. Xloroplast ATF = 1080y; hammasi sintezga ketsa glukoza = 1080y ÷ 18 = 60y = ' + 60 * y + ' → y = ' + y + '.', '2-qadam. Sitoplazmada ATF energiyasi 80(x + y) = ' + 80 * (x + y) + ' → x + y = ' + (x + y) + '.', '3-qadam. x = ' + (x + y) + ' − ' + y + ' = ' + x + '.', 'Javob: ' + x + ' mol.']);
  }
  function gKB8(l, s) {
    let x, y, f; if (s) { x = 3; y = 2; f = 50; } else { x = R(1, 6); y = R(1, 4); f = pick([25, 50, 75]); }
    const A = 2 * x + 38 * y, S = 60 * y * f / 100, ans = 2 * x + 44 * y;
    return Q('O‘simlik hujayrasida energiya almashinuvida glukozaning chala va to‘liq parchalanishi hisobiga ' + A + ' mol ATF hosil bo‘ldi. Xloroplastlarda hosil bo‘lgan ATF ning ' + f + '% qismi stromada sarflanishidan ' + S + ' mol glukoza sintezlandi. Glukozaning chala va to‘la parchalanishidan hosil bo‘lgan H₂O miqdorini (mol) aniqlang.', ans, nd(ans, [2 * x + 38 * y, 44 * y, 2 * (x + y), 42 * y]),
      ['1-qadam. Sintezga ketgan ATF = ' + S + ' × 18 = ' + 18 * S + ' = ' + f + '% × 1080y → y = ' + y + ' mol.', '2-qadam. Jami ATF 2x + 38y = ' + A + ' → x = (' + A + ' − ' + 38 * y + ') ÷ 2 = ' + x + '.', '3-qadam. H₂O = 2x + 44y = ' + 2 * x + ' + ' + 44 * y + ' = ' + ans + '.', 'Javob: ' + ans + ' mol.']);
  }
  function gKB9(l, s) {
    const p = s ? [2, 2] : pick(xyPool((x, y) => 2 * y > x, 6, 6)), x = p[0], y = p[1], ans = 4 * y - 2 * x;
    return Q('Glukozaning chala va to‘la parchalanishi natijasida ' + (120 * x + 1280 * y) + ' kJ issiqlik va ' + (2 * x + 38 * y) + ' mol ATF hosil bo‘ldi. Oksidlanishdan hosil bo‘lgan H₂O va glikolizda sarflangan ADF miqdorlari farqini aniqlang.', ans, nd(ans, [6 * y, 2 * (x + y), 36 * y, 6 * y + 2 * (x + y)]),
      ['1-qadam. 2x + 38y = ' + (2 * x + 38 * y) + ' va 120x + 1280y = ' + (120 * x + 1280 * y) + ' tenglamalar sistemasi → y = ' + y + ', x = ' + x + '.', '2-qadam. Oksidlanishdan H₂O = 6y = ' + 6 * y + '; glikolizda ADF = 2(x + y) = ' + 2 * (x + y) + '.', '3-qadam. Farq = ' + 6 * y + ' − ' + 2 * (x + y) + ' = ' + ans + '.', 'Javob: ' + ans + '.']);
  }
  function gKB10(l, s) {
    const p = s ? [2, 3] : pick(xyPool(null, 6, 5)), x = p[0], y = p[1];
    return Q('O‘simlik hujayrasida glukozaning chala va to‘la parchalanishi natijasida ' + (2 * x + 38 * y) + ' mol ATF va ' + (2 * x + 44 * y) + ' mol H₂O hosil bo‘ldi. Xloroplastlarda hosil bo‘lgan ATF ning hisobiga qancha (g) glukoza sintezlanadi?', 10800 * y, nd(10800 * y, [180 * 6 * y, 1080 * y, 180 * 36 * y, 3600 * y]),
      ['1-qadam. H₂O − ATF = 6y → y = ' + 6 * y + ' ÷ 6 = ' + y + ' mol.', '2-qadam. Xloroplast ATF = 1080y = ' + 1080 * y + '; 18 ATF → 1 mol glukoza: ' + 60 * y + ' mol.', '3-qadam. Massa = ' + 60 * y + ' × 180 = ' + 10800 * y + ' g.', 'Javob: ' + 10800 * y + ' g.']);
  }
  const P11 = xyPool((x, y) => (18 * y) % x === 0 && 38 * y > 2 * x && 18 * y / x <= 40, 12, 6);
  function gKB11(l, s) {
    const p = s ? [3, 2] : pick(P11), x = p[0], y = p[1], k = 18 * y / x, d = 38 * y - 2 * x;
    return Q('Energiya almashinuvi jarayonida glukoza chala va to‘la parchalandi. Mitoxondriyada hosil bo‘lgan ATF miqdori chala parchalanishdan hosil bo‘lgan ATF miqdoridan ' + k + ' marta ko‘p. To‘la parchalanishdan hosil bo‘lgan ATF miqdori chala parchalanishdan hosil bo‘lgan ATF miqdoridan ' + d + ' molga ko‘p. Aerob bosqichda hosil bo‘lgan CO₂ miqdorini (mol) aniqlang.', 6 * y, nd(6 * y, [y, 36 * y, x, 2 * x]),
      ['1-qadam. Mitoxondriya ATF 36y = ' + k + ' × 2x → ' + k * 2 + 'x = 36y.', '2-qadam. To‘liq ATF − chala ATF: 38y − 2x = ' + d + '. Birinchidan x = ' + fmt(18 * y / k / y) + 'y ni qo‘ysak y = ' + y + ', x = ' + x + '.', '3-qadam. CO₂ = 6y = ' + 6 * y + ' mol.', 'Javob: ' + 6 * y + ' mol.']);
  }
  const P12 = xyPool((x, y) => (19 * y) % x === 0 && 19 * y / x <= 60 && 34 * y > 2 * x, 10, 5);
  function gKB12(l, s) {
    const p = s ? [1, 2] : pick(P12), x = p[0], y = p[1], k = 19 * y / x, d = 36 * y - 2 * (x + y);
    return Q('Energiya almashinuvi jarayonida glukoza chala va to‘la parchalandi. To‘liq parchalanishdan hosil bo‘lgan ATF miqdori chala parchalanishdan hosil bo‘lgan ATF dan ' + k + ' marta ko‘p. Aerob bosqichda hosil bo‘lgan ATF miqdori glikolizda hosil bo‘lgan ATF miqdoridan ' + d + ' molga ko‘p bo‘lsa, to‘la parchalanishdan hosil bo‘lgan issiqlikni (kJ) aniqlang.', 1280 * y, nd(1280 * y, [1160 * y, 2800 * y, 1520 * y, 120 * x]),
      ['1-qadam. 38y = ' + k + ' × 2x → x = ' + fmt(19 * y / k / y) + 'y.', '2-qadam. Aerob ATF − glikoliz ATF: 36y − 2(x + y) = ' + d + ' → y = ' + y + ', x = ' + x + '.', '3-qadam. To‘la parchalanishdan issiqlik = 1280y = ' + 1280 * y + ' kJ.', 'Javob: ' + 1280 * y + ' kJ.']);
  }
  const P13 = xyPool((x, y) => (38 * y) % (x + y) === 0 && 38 * y > 2 * (x + y) && 38 * y / (x + y) <= 40, 8, 6);
  function gKB13(l, s) {
    const p = s ? [2, 2] : pick(P13), x = p[0], y = p[1], k = 19 * y / (x + y), d = 38 * y - 2 * (x + y);
    return Q('Energiya almashinuvi jarayonida glukoza chala va to‘la parchalandi. To‘liq parchalanishdan hosil bo‘lgan ATF miqdori glikolizda hosil bo‘lgan ATF dan ' + fmt(k) + ' marta ko‘p. Glikolizda hosil bo‘lgan H₂O miqdori to‘la parchalanishdan hosil bo‘lgan ATF dan ' + d + ' molga kam bo‘lsa, aerob bosqichda hosil bo‘lgan issiqlik miqdorini (kJ) aniqlang.', 1160 * y, nd(1160 * y, [1280 * y, 1440 * y, 2600 * y, 120 * (x + y)]),
      ['1-qadam. Glikolizda ATF ham, H₂O ham 2(x + y). 38y = ' + fmt(k) + ' × 2(x + y).', '2-qadam. 2(x + y) = 38y − ' + d + ' → birgalikda y = ' + y + ', x = ' + x + '.', '3-qadam. Aerob bosqich issiqligi = 1160y = ' + 1160 * y + ' kJ.', 'Javob: ' + 1160 * y + ' kJ.']);
  }
  function gKB18(l, s) {
    const p = s ? [8, 5] : pick(xyPool(null, 10, 7)), x = p[0], y = p[1];
    return Q('Glukoza parchalanganda ' + (2 * x + 38 * y) + ' ta ATF hosil bo‘ldi. To‘liq parchalangan glukoza molekulalarini hosil qilish uchun o‘simlik ' + 18 * y + ' mol ATF sarflagan bo‘lsa, necha mol glukoza parchalangan?', x + y, nd(x + y, [x, y, 18 * y, 2 * x + 38 * y]),
      ['1-qadam. To‘liq glukozani sintez qilishga 18y ATF: y = ' + 18 * y + ' ÷ 18 = ' + y + '.', '2-qadam. 2x + 38y = ' + (2 * x + 38 * y) + ' → x = (' + (2 * x + 38 * y) + ' − ' + 38 * y + ') ÷ 2 = ' + x + '.', '3-qadam. Jami = ' + x + ' + ' + y + ' = ' + (x + y) + '.', 'Javob: ' + (x + y) + ' mol.']);
  }
  function gKB19(l, s) {
    let x, y, k; if (s) { x = 1; y = 9; k = 3; } else { x = R(1, 3); k = pick([1, 2, 3]); y = 3 * k * x; }
    const Tt = 1280 * y + 80 * x;
    return Q('Glukoza to‘liq parchalanganda issiqlik sifatida tarqalib ketgan energiya va chala parchalanishi natijasida ATF da to‘plangan energiya yig‘indisi ' + Tt + ' kJ bo‘lsa va shu jarayonda chala parchalangan glukoza hosil bo‘lishida qatnashgan ATF molidan ' + k + ' marta ko‘p CO₂ hosil bo‘lgan. Shu vaqtda fotosintezning yorug‘lik bosqichida hosil bo‘lgan ATF molini toping.', 1080 * y, nd(1080 * y, [1080 * x, 18 * x, 6 * y, 1080 * (x + y)]),
      ['1-qadam. Chala glukoza sintezi uchun ATF = 18x; CO₂ = 6y = ' + k + ' × 18x → y = ' + 3 * k + 'x.', '2-qadam. 1280y + 80x = ' + Tt + ' → x = ' + x + ', y = ' + y + '.', '3-qadam. Yorug‘lik bosqichida (xloroplast) ATF = 1080y = ' + 1080 * y + '.', 'Javob: ' + 1080 * y + '.']);
  }
  const P20 = pool((c) => { [[1, 4, '1/4'], [1, 3, '1/3'], [1, 5, '1/5'], [1, 2, '1/2']].forEach((q) => { [[1, 2, '1/2'], [2, 3, '2/3'], [3, 4, '3/4'], [1, 3, '1/3']].forEach((g) => { for (let y = 1; y <= 6; y++) { const n = y * q[1], S = 60 * y * g[0] / g[1]; if (isInt(S) && S > n) c.push({ y: y, q: q, g: g, n: n, S: S }); } }); }); });
  function gKB20(l, s) {
    const c = s ? { y: 3, q: [1, 4, '1/4'], g: [2, 3, '2/3'], n: 12, S: 120 } : pick(P20), y = c.y, x = c.n - y, d = c.S - c.n, left = 1080 * y * (c.g[1] - c.g[0]) / c.g[1] * 40;
    return Q('Energiya almashinuvi jarayonida glukoza molekulasining ' + c.q[2] + ' qismi to‘la, qolgan qismi chala parchalandi. Shu vaqtda xloroplastda fotosintez yorug‘lik bosqichida hosil bo‘lgan ATF ning ' + c.g[2] + ' qismi glukoza sinteziga sarflandi. Sintezlangan glukoza parchalangan glukozadan ' + d + ' molga ko‘p bo‘lsa, xloroplastda ortib qolgan ATF energiyasini (kJ) toping.', left, nd(left, [1080 * y * 40, 18 * c.S * 40, left / 40, left * 2]),
      ['1-qadam. To‘liq y = ' + c.q[2] + ' ≈ ' + y + ' mol, chala x = ' + x + ' mol; jami ' + c.n + ' mol.', '2-qadam. Sintezlangan glukoza S = (' + c.g[2] + ' × 1080y) ÷ 18 = ' + c.S + ' mol; S − ' + c.n + ' = ' + d + ' ✓.', '3-qadam. Ortib qolgan ATF = (1 − ' + c.g[2] + ') × ' + 1080 * y + ' = ' + left / 40 + '.', '4-qadam. Energiya = ' + left / 40 + ' × 40 = ' + left + ' kJ.', 'Javob: ' + left + ' kJ.']);
  }
  const P21 = pool((c) => { [[3, 5, 7], [3, 3, 4], [3, 5, 4], [2, 3, 4], [3, 3, 7], [1, 5, 4]].forEach((q) => { for (let y = 1; y <= 12; y++) { const r = q[0], a = q[1], b = q[2]; const cy = 2 * (r + 1) * y * a / (a - 1), mr = 36 * y / (b - 1); if (isInt(cy) && isInt(mr)) c.push({ y: y, r: r, a: a, b: b, cy: cy, mr: mr }); } }); });
  function gKB21(l, s) {
    const c = s ? { y: 2, r: 3, a: 5, b: 7, cy: 20, mr: 12 } : pick(P21), sum = c.cy + c.mr;
    return Q('Energiya almashinuvida to‘la va chala parchalangan glukoza 1:' + c.r + ' nisbatda. Natijada sitoplazmadagi ATF soni ' + c.a + ' marta ortdi, mitoxondriyadagi ADF soni ' + c.b + ' marta kamaydi. Jarayon yakunida sitoplazmadagi umumiy ATF va mitoxondriyada ortib qolgan ADF yig‘indisi ' + sum + ' mol bo‘lsa, shu vaqt davomida xloroplastda hosil bo‘lgan ATF sonini aniqlang.', 1080 * c.y, nd(1080 * c.y, [36 * c.y, 540 * c.y, 2160 * c.y, 30 * sum]),
      ['1-qadam. y = to‘la, x = ' + c.r + 'y chala. Sitoplazmada hosil bo‘lgan ATF = 2(x + y) = ' + 2 * (c.r + 1) + 'y.', '2-qadam. Sitoplazma ATF ' + c.a + ' marta ortdi: dastlabki c, c·(' + c.a + ' − 1) = ' + 2 * (c.r + 1) + 'y; oxirgi ATF = ' + fmt(2 * (c.r + 1) * c.a / (c.a - 1)) + 'y.', '3-qadam. Mitoxondriya ADF ' + c.b + ' marta kamaydi: sarflangan 36y; qolgan ADF = 36y ÷ ' + (c.b - 1) + ' = ' + fmt(36 / (c.b - 1)) + 'y.', '4-qadam. Yig‘indi = ' + sum + ' → y = ' + c.y + '.', '5-qadam. Xloroplast ATF = 1080y = ' + 1080 * c.y + '.', 'Javob: ' + 1080 * c.y + '.']);
  }
  function gKB22(l, s) {
    const X = s ? 120 : pick([40, 80, 120, 160, 200]), xn = X / 10, ATF = 24.1 * X, ans = 140 * X;
    return Q('Odam organizmida 10 kunlik iste’mol qilingan jami glukoza miqdori X mol. Bundan 20% miqdori nerv impulslari hosil bo‘lishiga sarflandi (nerv to‘qimasida glukozaning ½ qismi chala, qolgan qismi to‘la parchalandi), 60% qismi muskullarda ish harakat uchun sarflandi (muskulda sut kislotaning 1/8 qismi parchalanmay qoldi), 5% glukoza jigarda glikogen sinteziga sarflandi. 10% glukoza hujayralarda assimilyatsiyaga sarflandi. Qolgan qismi qonda saqlanib qolmoqda. Shu kuni glukozadan hosil bo‘lgan jami ATF soni ' + fmt(ATF) + ' ta bo‘lsa, nerv hujayralarida hosil bo‘lgan jami issiqlik energiyasini (kJ) aniqlang.', ans, nd(ans, [70 * X, 1280 * xn, 120 * xn, 2800 * xn]),
      ['1-qadam. Nerv: 0,2X, shundan chala va to‘liq 0,1X dan. Muskul: 0,6X glukoza avval hammasi sut kislotagacha (chala), 1/8 qismi shunday qoladi: x = 0,075X, y = 0,525X.', '2-qadam. ATF = (2·0,1X + 38·0,1X) + (2·0,075X + 38·0,525X) = 4X + 20,1X = 24,1X = ' + fmt(ATF) + ' → X = ' + X + ' mol.', '3-qadam. Nervda x = y = ' + xn + ' mol. Issiqlik = 120·' + xn + ' + 1280·' + xn + ' = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gKB23(l, s) {
    const X = s ? 20 : pick([20, 40, 60, 80]), D = 402 * X, ans = 0.25 * X;
    return Q('X mol glukozaning 10 % miqdori nerv sistemasida, 50 % miqdori muskul to‘qimasida parchalandi. 5% miqdori jigarda glikogen sinteziga, 10 % miqdori hujayralarda assimilyatsiyaga sarflandi, qolgan qismi qonda saqlanib qoldi. Nerv sistemasida glukozaning 1/2 qismi to‘la, muskullarda 2/5 qismi chala parchalandi. Natijada nerv sistemasidan hosil bo‘lgan issiqlik energiyasi va muskullarda hosil bo‘lgan ATF energiyasi farqi ' + D + ' kJ bo‘lsa, qonda ortib qolgan glukoza molini toping.', ans, nd(ans, [X, 0.1 * X, 0.5 * X, 0.05 * X]),
      ['1-qadam. Nerv: 0,1X → x = y = 0,05X; issiqlik = 120·0,05X + 1280·0,05X = 70X.', '2-qadam. Muskul: 0,5X → x = 0,2X, y = 0,3X; ATF energiyasi = 80·0,5X + 1440·0,3X = 472X.', '3-qadam. 472X − 70X = 402X = ' + D + ' → X = ' + X + ' mol.', '4-qadam. Qonda qolgan = 100% − (10 + 50 + 5 + 10)% = 25% → ' + fmt(ans) + ' mol.', 'Javob: ' + fmt(ans) + ' mol.']);
  }
  function gKB24(l, s) {
    let n, y; if (s) { n = 10; y = 2; } else { n = pick([8, 10, 12]); y = R(1, n - 3); }
    const x = n - y, D = 40 * n + 240 * y;
    return Q('Energiya almashinuvi jarayonida ' + n + ' mol glukozaning chala va to‘la parchalanishi natijasida sitoplazmada hosil bo‘lgan issiqlik energiyasi va mitoxondriyada hosil bo‘lgan ATF energiyasi yig‘indisi chala parchalanishda hosil bo‘lgan ATF energiyasi va to‘la parchalanishda hosil bo‘lgan issiqlik energiyasi yig‘indisidan ' + D + ' kJ ga farq qilsa, fotosintez jarayonida chala parchalangan glukoza sintezi uchun sarflangan ATF miqdorini aniqlang.', 18 * x, nd(18 * x, [18 * y, 18 * n, 36 * x, 54 * x]),
      ['1-qadam. Birinchi yig‘indi: 120(x + y) + 1440y; ikkinchi: 80x + 1280y.', '2-qadam. Ayirma = 40x + 280y = ' + D + ', x + y = ' + n + ' → y = ' + y + ', x = ' + x + '.', '3-qadam. Chala glukoza sintezi uchun ATF = 18x = ' + 18 * x + '.', 'Javob: ' + 18 * x + '.']);
  }
  function gKB25(l, s) {
    const p = s ? [2, 4] : pick(xyPool(null, 6, 6)), x = p[0], y = p[1];
    return Q('Glukoza molekulalari to‘liq va to‘liqsiz parchalandi. To‘liq parchalanishidan hosil bo‘lgan issiqlik energiyasi va to‘liqsiz parchalanishi natijasida hosil bo‘lgan ATF energiyasi yig‘indisi umumiy hosil bo‘lgan energiyadan ' + (120 * x + 1520 * y) + ' kJ ga kam bo‘lsa, hosil bo‘lgan CO₂ sonini aniqlang. Umumiy ' + (2 * x + 44 * y) + ' mol suv hosil bo‘lgan.', 6 * y, nd(6 * y, [y, 2 * x, 44 * y, 6 * x]),
      ['1-qadam. Umumiy energiya 200x + 2800y; ajratilgan qism 1280y + 80x. Ayirma = 120x + 1520y = ' + (120 * x + 1520 * y) + '.', '2-qadam. Umumiy suv: 2x + 44y = ' + (2 * x + 44 * y) + '. Ikki tenglamadan x = ' + x + ', y = ' + y + '.', '3-qadam. CO₂ = 6y = ' + 6 * y + '.', 'Javob: ' + 6 * y + '.']);
  }

  // ============================================================================
  // [H] HUSNIDDIN ATF-3 (OLIMPIADA)
  // ============================================================================
  const stepsXY = (x, y) => ['x = ' + x + ' mol (chala), y = ' + y + ' mol (to‘liq).'];
  // H1: chala = to‘la + d; mito ATF − sitoplazma ATF = D; xloroplastda hosil bo‘lgan glukoza = umumiy + e; foiz
  function gH1(l, s) {
    let y, d, f; if (s) { y = 3; d = 4; f = 40; } else { do { y = R(2, 7); d = pick([2, 4, 6]); f = pick([20, 30, 40, 50, 60]); } while (36 * y - 2 * (2 * y + d) <= 0 || 60 * y * f / 100 <= 2 * y + d); }
    const x = y + d, n = x + y, S = 60 * y * f / 100, D = 36 * y - 2 * n, e = S - n;
    return Q('O‘simlik hujayrasida energiya almashinuvi jarayonida chala parchalangan glukoza miqdori to‘la parchalangan glukoza miqdoridan ' + d + ' molga ko‘p. Mitoxondriyada hosil bo‘lgan ATF soni sitoplazmada hosil bo‘lgan ATF sonidan ' + D + ' taga ko‘p. Shu vaqtda xloroplastda hosil bo‘lgan glukoza miqdori umumiy parchalangan glukoza miqdoridan ' + e + ' molga ko‘p bo‘lsa, xloroplastda sintezlangan ATF ning necha % miqdori glukoza sinteziga sarflanganligini aniqlang.', f, nd(f, [f / 2, f * 2, 100 - f, f + 10]),
      ['1-qadam. To‘liq y, chala x = y + ' + d + '. Mitoxondriya ATF − sitoplazma ATF: 36y − 2(x + y) = ' + D + ' → y = ' + y + ', x = ' + x + '.', '2-qadam. Parchalangan jami ' + n + ' mol → xloroplastda hosil bo‘lgan glukoza = ' + n + ' + ' + e + ' = ' + S + ' mol.', '3-qadam. Sintezga ketgan ATF = ' + S + ' × 18 = ' + 18 * S + '; xloroplast ATF = 1080y = ' + 1080 * y + '.', '4-qadam. Foiz = ' + 18 * S + ' ÷ ' + 1080 * y + ' × 100% = ' + f + '%.', 'Javob: ' + f + '%.'], pct);
  }
  const H2P = [{ t: '20% glukoza molekulasi to‘la', v: 0.2, u: 5 }, { t: '30% glukoza molekulasi to‘la', v: 0.3, u: 10 }, { t: '40% glukoza molekulasi to‘la', v: 0.4, u: 5 }, { t: 'glukoza molekulasining 1/2 qismi to‘la', v: 0.5, u: 2 }, { t: 'glukoza molekulasining 1/3 qismi to‘la', v: 1 / 3, u: 3 }, { t: 'glukoza molekulasining 1/4 qismi to‘la', v: 0.25, u: 4 }];
  function gH2(l, s) {
    let pp, n, f, ask; if (s) { pp = H2P[1]; n = 30; f = 40; ask = 0; } else { pp = pick(H2P); n = pp.u * R(2, 8); f = pick([20, 30, 40, 50]); ask = R(0, 4); }
    const y = Math.round(pp.v * n), x = n - y, S = 60 * y * f / 100, k = rd(S / n), A = 2 * n + 1080 * y;
    const asks = [['fotosintez jarayonida sarflangan CO₂ va energiya almashinuvida hosil bo‘lgan CO₂ necha molga farq qilishini aniqlang.', 6 * S - 6 * y, 'CO₂ farqi = 6S − 6y = ' + 6 * S + ' − ' + 6 * y], ['to‘la parchalangan glukoza molini aniqlang.', y, 'y = ' + y], ['fotosintez bosqichida hosil bo‘lgan glukoza molini aniqlang.', S, 'S = ' + S], ['mitoxondriyada fosforlanish jarayonida hosil bo‘lgan suv molini aniqlang.', 36 * y, 'H₂O = 36y = ' + 36 * y], ['sitoplazmada hosil bo‘lgan issiqlik energiyasi miqdorini (kJ) aniqlang.', 120 * n, 'Sitoplazma issiqligi = 120(x + y) = ' + 120 * n]];
    const a = asks[ask];
    return Q('O‘simlik hujayrasida energiya almashinuvi jarayonida ' + pp.t + ', qolgan qismi chala parchalandi. Shu vaqtda xloroplastda hosil bo‘lgan ATF ning ' + f + '% miqdori glukoza sinteziga sarflandi. Hosil bo‘lgan glukoza parchalangan glukoza molidan ' + fmt(k) + ' marta ko‘p. Anaerob bosqichda hosil bo‘lgan umumiy ATF soni ' + A + ' ta bo‘lsa, ' + a[0], a[1], nd(a[1], [6 * S, 6 * y, S + y, n]),
      ['1-qadam. Anaerob (O₂ siz) ATF = sitoplazma 2(x + y) + xloroplast 1080y. Jami glukoza n, y = ' + y + ' bo‘lganda: 2n + 1080y = ' + A + ' → n = ' + n + ', y = ' + y + ', x = ' + x + '.', '2-qadam. Sintezlangan glukoza S = ' + f + '% × 1080y ÷ 18 = ' + S + ' mol (= ' + fmt(k) + ' × ' + n + ').', '3-qadam. ' + a[2] + '.', 'Javob: ' + fmt(a[1]) + '.']);
  }
  function gH3(l, s) {
    const p = s ? [5, 3] : pick(xyPool((x, y) => 1080 * y - 80 * x > 0, 9, 6)), x = p[0], y = p[1];
    const W = 2 * x + 32 * y, E = 1080 * y - 80 * x;
    return Q('Energiya almashinuvi jarayonida oksidlanish natijasida hosil bo‘lgan suv moli fosforlanish natijasida hosil bo‘lgan suv molidan ' + W + ' molga kam. Sitoplazmada hosil bo‘lgan ATF energiyasi mitoxondriyada hosil bo‘lgan issiqlik energiyasidan ' + E + ' kJ ga farq qilsa, to‘la parchalangan glukozani sintezlashga ketgan ATF molini aniqlang.', 18 * y, nd(18 * y, [18 * x, 18 * (x + y), 36 * y, y]),
      ['1-qadam. Fosforlanishdan suv: 2(x + y) + 36y; oksidlanishdan 6y. Farq = 2x + 32y = ' + W + '.', '2-qadam. Mitoxondriya issiqligi 1160y − sitoplazma ATF energiyasi 80(x + y) = ' + E + ' → 1080y − 80x = ' + E + '.', '3-qadam. Ikki tenglamadan y = ' + y + ', x = ' + x + '.', '4-qadam. To‘liq glukozani sintez qilishga ATF = 18y = ' + 18 * y + '.', 'Javob: ' + 18 * y + '.']);
  }
  const P4 = pool((c) => { for (let x = 1; x <= 12; x++) for (let y = 1; y <= 6; y++) { if (40 * y - 2 * x <= 0) continue; [20, 30, 40, 50, 60].forEach((f) => { const S = 60 * y * f / 100, n = x + y; if (S > n && dec1(S / n)) c.push({ x: x, y: y, f: f, S: S, k: rd(S / n) }); }); } });
  function gH4(l, s) {
    const c = s ? { x: 2, y: 3, f: 20, S: 36, k: 7.2 } : pick(P4), A = 2 * c.x + 38 * c.y, W = 40 * c.y - 2 * c.x;
    return Q('O‘simlik hujayrasida glukoza molekulasi chala va to‘la parchalanishi natijasida jami ' + A + ' ta ATF hosil bo‘ldi. Sitoplazma va mitoxondriyada hosil bo‘lgan suv moli farqi ' + W + ' ga teng. Shu vaqtda xloroplastda hosil bo‘lgan glukoza umumiy parchalangan glukozadan ' + fmt(c.k) + ' marta ko‘p bo‘lsa, xloroplastda hosil bo‘lgan ATF ning necha % miqdori glukoza sinteziga sarflanganini aniqlang.', c.f, nd(c.f, [c.f / 2, c.f * 2, 100 - c.f, c.f + 10]),
      ['1-qadam. ATF: 2x + 38y = ' + A + '. Suv farqi: mitoxondriya 42y − sitoplazma 2(x + y) = 40y − 2x = ' + W + '.', '2-qadam. Qo‘shib: 78y = ' + (A + W) + ' → y = ' + c.y + ', x = ' + c.x + '.', '3-qadam. Hosil bo‘lgan glukoza S = ' + fmt(c.k) + ' × ' + (c.x + c.y) + ' = ' + c.S + ' mol → sintezga ' + 18 * c.S + ' ATF.', '4-qadam. Foiz = ' + 18 * c.S + ' ÷ ' + 1080 * c.y + ' × 100% = ' + c.f + '%.', 'Javob: ' + c.f + '%.'], pct);
  }
  const P5 = xyPool((x, y) => dec1(12 * (x + y) / (x + 3 * y)), 12, 12);
  function gH5(l, s) {
    const p = s ? [3, 9] : pick(P5), x = p[0], y = p[1], k = rd(12 * (x + y) / (x + 3 * y)), H = 120 * x + 1280 * y;
    return Q('Noma’lum miqdordagi glukoza sintezi uchun kerak bo‘ladigan NADF·H miqdori, shu glukozani chala parchalanishida ishtirok etadigan fosfat kislota soni va to‘liq parchalanganda hosil bo‘ladigan karbonat angidrid soni yig‘indisidan ' + fmt(k) + ' marta ko‘p bo‘ladi. Shu glukoza chala va to‘liq parchalanganda issiqlik energiyasi ' + H + ' kJ bo‘lsa, chala parchalangan glukoza massasini (g) toping.', 180 * x, nd(180 * x, [180 * y, 180 * (x + y), 90 * x, 360 * x]),
      ['1-qadam. Glukoza x + y mol: NADF·H = 24(x + y); fosfat kislota (chala) = 2x; CO₂ (to‘liq) = 6y.', '2-qadam. 24(x + y) = ' + fmt(k) + ' × (2x + 6y). Bu tenglamadan x : y = ' + x / gcd(x, y) + ' : ' + y / gcd(x, y) + '.', '3-qadam. Issiqlik 120x + 1280y = ' + H + ' → x = ' + x + ', y = ' + y + '.', '4-qadam. Chala glukoza massasi = ' + x + ' × 180 = ' + 180 * x + ' g.', 'Javob: ' + 180 * x + ' g.']);
  }
  function gH6(l, s) {
    let m, y; if (s) { m = 3; y = 2; } else { m = pick([1, 2, 3, 4, 6, 12]); y = R(1, 4); }
    const x = m * y, k = 12 * (m + 1) / m, H = 120 * x + 1280 * y, ans = 720 * (x + y);
    const mt = m === 1 ? 'To‘la parchalangan glukoza miqdori esa chala parchalangan glukoza miqdoriga teng bo‘ladi.' : 'To‘la parchalangan glukoza miqdori esa chala parchalangan glukoza miqdoridan ' + m + ' marta kam bo‘ladi.';
    return Q('Noma’lum miqdordagi glukoza sintezi uchun kerak bo‘ladigan NADF·H ning miqdori, shu glukozani chala parchalanishida ishtirok etadigan fosfat kislota sonidan ' + k + ' marta katta bo‘ladi. ' + mt + ' Chala va to‘la parchalanganda issiqlik sifatida ' + H + ' kJ energiya ajralgan bo‘lsa, jami glukoza sintezi uchun sarflanadigan energiyani (kJ) toping.', ans, nd(ans, [720 * x, 720 * y, 18 * (x + y), 1280 * y + 120 * x]),
      ['1-qadam. NADF·H = 24(x + y); fosfat kislota = 2x. 24(x + y) = ' + k + ' × 2x ' + (m === 1 ? '→ x = y.' : '→ x = ' + m + 'y (shartga mos).'), '2-qadam. Issiqlik 120x + 1280y = ' + H + ' → y = ' + y + ', x = ' + x + '.', '3-qadam. Sintez uchun ATF = 18(x + y) = ' + 18 * (x + y) + ' → energiya = ' + 18 * (x + y) + ' × 40 = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  const P7 = xyPool((x, y) => dec1(18 * y / (x + y)), 8, 8);
  function gH7(l, s) {
    const p = s ? [2, 4] : pick(P7), x = p[0], y = p[1], n = x + y, anaer = R(0, 1) === 1 && !s;
    const A = 2 * n + 1080 * y, H = 120 * x + 1280 * y, a = rd(18 * y / n), b = anaer ? 120 * n : 1160 * y, G = 10800 * y;
    const ans = 'a-' + fmt(a) + '; b-' + b;
    return Q('Glukoza to‘liq va to‘liqsiz parchalandi. O₂ ishtirokisiz jami ' + A + ' ta ATF molekulasi sintezlandi. Jami ajralgan issiqlik energiyasi ' + H + ' kJ. Xloroplastlarda sintezlangan ATF lar ' + G + ' g glukoza sintezi uchun yetarli hisoblanadi. a) mitoxondriyada hosil bo‘lgan ATF lar sitoplazmada hosil bo‘lgan ATF lardan necha marta ko‘p? b) ' + (anaer ? 'anaerob' : 'aerob') + ' bosqichda ajralgan issiqlik energiyasini (kJ) toping.', ans,
      ['a-' + fmt(a) + '; b-' + (anaer ? 1160 * y : 120 * n), 'a-' + fmt(rd(a + 1)) + '; b-' + b, 'a-' + fmt(rd(a * 2)) + '; b-' + (b + 1160), 'a-' + fmt(rd(Math.max(1, a - 1))) + '; b-' + 2800 * y],
      ['1-qadam. Xloroplast ATF = G ÷ 180 × 18 = ' + 1080 * y + ' → y = ' + y + ' mol. O₂ siz ATF = sitoplazma + xloroplast: ' + A + ' − ' + 1080 * y + ' = ' + 2 * n + ' → x + y = ' + n + ', x = ' + x + '.', '2-qadam. Issiqlik tekshiruvi: 120x + 1280y = ' + H + ' ✓.', '3-qadam. a = 36y ÷ 2(x + y) = ' + 36 * y + ' ÷ ' + 2 * n + ' = ' + fmt(a) + '.', '4-qadam. b = ' + (anaer ? '120(x + y) = ' : '1160y = ') + b + ' kJ.', 'Javob: ' + ans + '.'], (v) => String(v));
  }
  const P8 = xyPool((x, y) => x > y && (12 * y) % (x + y) === 0, 16, 10);
  function gH8(l, s) {
    const p = s ? [8, 4] : pick(P8), x = p[0], y = p[1], k = 12 * y / (x + y), ans = 2 * x + 44 * y;
    return Q('Energiya almashinuvi jarayonida chala parchalangan glukoza miqdori to‘la parchalangan glukoza miqdoridan ' + (x - y) + ' molga ko‘p. Mitoxondriyada hosil bo‘lgan ATF energiyasi sitoplazmada hosil bo‘lgan issiqlik energiyasidan ' + k + ' marta ko‘p bo‘lsa, hosil bo‘lgan umumiy suv molini aniqlang.', ans, nd(ans, [2 * x + 42 * y, 44 * y, 2 * (x + y), 2 * x + 38 * y]),
      ['1-qadam. x = y + ' + (x - y) + '. Mitoxondriya ATF energiyasi 1440y = ' + k + ' × 120(x + y).', '2-qadam. 12y = ' + k + '(x + y) → y = ' + y + ', x = ' + x + '.', '3-qadam. Umumiy suv = 2x + 44y = ' + 2 * x + ' + ' + 44 * y + ' = ' + ans + '.', 'Javob: ' + ans + ' mol.']);
  }
  function gH9(l, s) {
    const p = s ? [4, 6] : pick(xyPool(null, 8, 8)), x = p[0], y = p[1];
    const d = 38 * y - 2 * x, ans = 1440 * y - 120 * (x + y);
    return Q('Energiya almashinuvi jarayonida umumiy hosil bo‘lgan sut kislotaning ' + 2 * x + ' moli parchalanmadi. Parchalangan sut kislota va sitoplazmada hosil bo‘lgan suv moli yig‘indisi mitoxondriyada fosforlanishdan hosil bo‘lgan suv va ajralib chiqqan CO₂ moli yig‘indisidan ' + d + ' molga kam bo‘lsa, mitoxondriyada hosil bo‘lgan ATF energiyasi va sitoplazmada hosil bo‘lgan issiqlik energiyasi farqini (kJ) aniqlang.', ans, nd(ans, [1440 * y, 120 * (x + y), 1160 * y - 80 * (x + y), 1440 * y + 120 * (x + y)]),
      ['1-qadam. Parchalanmay qolgan sut kislota = 2x = ' + 2 * x + ' → x = ' + x + ' mol.', '2-qadam. Parchalangan sut kislota 2y; sitoplazma suvi 2(x + y); mitoxondriya fosforlanish suvi 36y; CO₂ 6y. (36y + 6y) − (2y + 2x + 2y) = ' + d + ' → 38y − 2x = ' + d + ' → y = ' + y + '.', '3-qadam. ATF energiyasi 1440y = ' + 1440 * y + '; sitoplazma issiqligi 120(x + y) = ' + 120 * (x + y) + '.', '4-qadam. Farq = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  const P10 = pool((c) => { [[0.3, 10], [0.4, 5], [0.5, 2], [0.25, 4]].forEach((q) => { for (let u = 1; u <= 5; u++) { const n = q[1] * u, y = Math.round(q[0] * n), x = n - y; if (y < 2 || x < 1) continue; for (let c0 = 10; c0 <= 80; c0 += 10) for (let dl = 40; dl <= 200; dl += 20) { const m0 = c0 + dl, kk = (m0 - 36 * y) / (c0 + 2 * n); if (m0 > 36 * y && kk > 0 && dec1(kk) && c0 + 2 * n > 0) c.push({ p: q[0], n: n, y: y, x: x, c0: c0, dl: dl, m0: m0, k: rd(kk) }); } } }); });
  function gH10(l, s) {
    const c = s ? { p: 0.3, n: 10, y: 3, x: 7, c0: 20, dl: 140, m0: 160, k: 1.3 } : pick(P10), v = rd(36 * c.y / c.m0 * 100), co = 6 * c.y;
    const pt = c.p === 0.25 ? 'Glukozaning 1/4 qismi to‘la' : c.p === 0.5 ? 'Glukozaning 1/2 qismi to‘la' : 'Glukozaning ' + Math.round(c.p * 100) + '% qismi to‘la';
    return Q('Energiya almashinuvi jarayonida dastlabki hujayra sitoplazmasidagi ATF soni mitoxondriyadagi ADF sonidan ' + c.dl + ' molga kam. ' + pt + ', qolgan qismi chala parchalanishi natijasida sitoplazmadagi ATF soni mitoxondriyadagi ADF sonidan ' + fmt(c.k) + ' marta kam bo‘lib qolgani ma’lum bo‘lsa, mitoxondriyadagi jami ADF ning necha % miqdori fosforlanganligini aniqlang. (Oksidlanish jarayonida jami ' + co + ' mol CO₂ hosil bo‘lgan.)', v, nd(v, [v + 10, v - 10, rd(36 * c.y / (c.m0 - 36 * c.y) * 100), 100 - v]),
      ['1-qadam. CO₂ = 6y = ' + co + ' → y = ' + c.y + '; to‘la ' + Math.round(c.p * 100) + '% → jami ' + c.n + ' mol, chala x = ' + c.x + '.', '2-qadam. Sitoplazmada yangi ATF 2(x + y) = ' + 2 * c.n + '; mitoxondriyada sarflangan ADF 36y = ' + 36 * c.y + '.', '3-qadam. Dastlabki sitoplazma ATF = c, mitoxondriya ADF = c + ' + c.dl + '. (c + ' + 2 * c.n + ') × ' + fmt(c.k) + ' = c + ' + c.dl + ' − ' + 36 * c.y + ' → c = ' + c.c0 + ', ADF = ' + c.m0 + '.', '4-qadam. Fosforlangan ulushi = ' + 36 * c.y + ' ÷ ' + c.m0 + ' × 100% = ' + fmt(v) + '%.', 'Javob: ' + fmt(v) + '%.'], pct);
  }
  const PH11 = pool((c) => { [[0.4, 5], [0.3, 10], [0.5, 2], [0.2, 5]].forEach((q) => { for (let u = 1; u <= 8; u++) { const n = q[1] * u, y = Math.round(q[0] * n), x = n - y, P = 2 * x + 38 * y; if (y >= 1 && x >= 1 && (P * 4) % 3 === 0 && P % 2 === 0) c.push({ p: q[0], n: n, y: y, x: x, P: P }); } }); });
  function gH11(l, s) {
    const c = s ? { p: 0.4, n: 15, y: 6, x: 9, P: 246 } : pick(PH11), ans = c.P * 4 / 3;
    return Q('Noma’lum miqdordagi glukozaning ' + Math.round(c.p * 100) + '% miqdori to‘la, qolgan qismi chala parchalandi. Natijada hujayradagi jami ADF miqdori 4 marta kamaydi, ATF miqdori 3 marta ko‘paydi. Jami hosil bo‘lgan suv va CO₂ moli ' + c.P + ' taga farq qilsa, dastlabki ADF miqdorini aniqlang.', ans, nd(ans, [c.P, c.P / 2, c.P * 4, c.P * 2]),
      ['1-qadam. H₂O − CO₂ = (2x + 44y) − 6y = 2x + 38y = ' + c.P + ' (bu hosil bo‘lgan ATF soni ham).', '2-qadam. Sarflangan ADF = hosil bo‘lgan ATF = ' + c.P + '. ADF 4 marta kamaydi: a − a/4 = ' + c.P + '.', '3-qadam. a = ' + c.P + ' × 4 ÷ 3 = ' + ans + '.', 'Javob: ' + ans + '.']);
  }
  const P12b = pool((c) => { [2, 3, 4, 5, 7].forEach((k) => { for (let y = 1; y <= 8; y++) { const un = 36 * y / (k - 1); if (!isInt(un)) continue; for (let x = 1; x <= 8; x++) { const r = un / x; if (isInt(r) && r >= 2 && r <= 24) c.push({ k: k, y: y, x: x, r: r, un: un }); } } }); });
  function gH12(l, s) {
    const c = s ? { k: 4, y: 4, x: 3, r: 16, un: 48 } : pick(P12b);
    return Q('Noma’lum glukoza chala va to‘la parchalanishi natijasida mitoxondriyadagi ADF soni ' + c.k + ' marta kamaydi. Chala parchalangan glukoza molekulalar soni sarflanmay qolgan ADF sonidan ' + c.r + ' marta kam bo‘lsa, umumiy parchalangan glukoza sintezi uchun ketgan ATF sonini aniqlang. (Shu vaqtda xloroplastlarda ' + 1080 * c.y + ' mol ATF hosil bo‘ldi.)', 18 * (c.x + c.y), nd(18 * (c.x + c.y), [18 * c.y, 18 * c.x, 36 * (c.x + c.y), 1080 * c.y / 18]),
      ['1-qadam. Xloroplast ATF = 1080y = ' + 1080 * c.y + ' → y = ' + c.y + ' mol. Mitoxondriyada sarflangan ADF = 36y = ' + 36 * c.y + '.', '2-qadam. ADF ' + c.k + ' marta kamaydi: sarflangan = dastlabki × (' + c.k + ' − 1)/' + c.k + ' → qolgan ADF = ' + 36 * c.y + ' ÷ ' + (c.k - 1) + ' = ' + c.un + '.', '3-qadam. Chala glukoza x = ' + c.un + ' ÷ ' + c.r + ' = ' + c.x + ' mol.', '4-qadam. Umumiy parchalangan glukoza sintezi uchun ATF = 18(x + y) = 18 × ' + (c.x + c.y) + ' = ' + 18 * (c.x + c.y) + '.', 'Javob: ' + 18 * (c.x + c.y) + '.']);
  }
  function gH14(l, s) {
    const y = s ? 2 : pick([3, 6, 9]), x = 3 * y, D = 840 * y, ans = 66 * y;
    return Q('Energiya almashinuvi jarayonida glukozaning 1/4 qismi to‘la, qolgan qismi chala parchalandi. Natijada hujayradagi umumiy ADF miqdori 4 marta kamaydi, ATF miqdori 3 marta ortdi. Mitoxondriyada hosil bo‘lgan issiqlik energiyasi va sitoplazmada hosil bo‘lgan ATF energiyasi farqi ' + D + ' kJ bo‘lsa, jarayon so‘ngida hujayradagi umumiy ATF miqdorini aniqlang.', ans, nd(ans, [44 * y, 22 * y, 88 * y, 132]),
      ['1-qadam. Chala x = 3y. Mitoxondriya issiqligi 1160y − sitoplazma ATF energiyasi 80(x + y) = 1160y − 320y = 840y = ' + D + ' → y = ' + y + ', x = ' + x + '.', '2-qadam. Hosil bo‘lgan ATF = 2x + 38y = ' + 44 * y + '.', '3-qadam. ATF 3 marta ortdi: dastlabki b, 3b = b + ' + 44 * y + ' → b = ' + 22 * y + '.', '4-qadam. Oxirgi ATF = 3 × ' + 22 * y + ' = ' + ans + '.', 'Javob: ' + ans + '.']);
  }
  const P23 = pool((c) => { [4, 6, 8, 10, 12].forEach((L) => { for (let dl = 20; dl <= 200; dl += 20) for (let k = 2; k <= 20; k++) { const num = 18 * L * (k + 1) - k * dl, den = k - 1; if (num > 0 && num % den === 0) { const b0 = num / den; if (b0 >= 20) c.push({ L: L, dl: dl, k: k, b0: b0 }); } } }); });
  function gH23(l, s) {
    const c = s ? { L: 10, dl: 80, k: 15, b0: 120 } : pick(P23), ans = 40 * c.b0;
    return Q('Energiya almashinuvi jarayonida mitoxondriyadagi dastlabki ADF soni ATF sonidan ' + c.dl + ' taga ko‘p. ' + c.L + ' mol sut kislota parchalanishidan so‘ng ATF soni ADF sonidan ' + c.k + ' marta ko‘p bo‘lsa, dastlabki ATF dagi energiya miqdorini (kJ) aniqlang.', ans, nd(ans, [c.b0, 40 * (c.b0 + c.dl), 40 * (c.b0 + 18 * c.L), 40 * c.b0 + 720 * c.L]),
      ['1-qadam. 2 mol sut kislota → 36 ADF sarflanadi, 36 ATF hosil bo‘ladi. ' + c.L + ' mol → ' + 18 * c.L + '.', '2-qadam. Dastlabki ATF = b, ADF = b + ' + c.dl + '. Oxirida ATF = b + ' + 18 * c.L + ', ADF = b + ' + c.dl + ' − ' + 18 * c.L + '.', '3-qadam. b + ' + 18 * c.L + ' = ' + c.k + ' × (b + ' + (c.dl - 18 * c.L) + ') → b = ' + c.b0 + '.', '4-qadam. Energiya = ' + c.b0 + ' × 40 = ' + ans + ' kJ.', 'Javob: ' + ans + ' kJ.']);
  }
  function gH24(l, s) {
    const p = s ? [5, 5] : pick(xyPool(null, 8, 8)), x = p[0], y = p[1], ans = 1080 * y - 2 * (x + y);
    return Q('Energiya almashinuvi jarayonida jami ' + (2 * x + 38 * y) + ' ta ATF va ' + 6 * y + ' ta CO₂ hosil bo‘lgan bo‘lsa, sitoplazmada hosil bo‘lgan ATF va shu vaqtda xloroplastda hosil bo‘lgan ATF soni farqini aniqlang.', ans, nd(ans, [1080 * y, 1080 * y + 2 * (x + y), 36 * y, 2 * (x + y)]),
      ['1-qadam. 6y = ' + 6 * y + ' → y = ' + y + '. 2x + 38y = ' + (2 * x + 38 * y) + ' → x = ' + x + '.', '2-qadam. Sitoplazma ATF = 2(x + y) = ' + 2 * (x + y) + '; xloroplast ATF = 1080y = ' + 1080 * y + '.', '3-qadam. Farq = ' + 1080 * y + ' − ' + 2 * (x + y) + ' = ' + ans + '.', 'Javob: ' + ans + '.']);
  }
  function gH25(l, s) {
    let n, y, ask; if (s) { n = 10; y = 4; ask = 0; } else { n = pick([8, 10, 12, 15]); y = R(1, n - 2); ask = R(0, 1); }
    const x = n - y, d = 12 * y;
    return Q('Energiya almashinuvi jarayonida ' + n + ' mol glukoza parchalandi. Natijada chala va to‘la parchalanish natijasida hosil bo‘lgan ATF soni CO₂ va H₂O soni yig‘indisidan ' + d + ' taga kam bo‘lsa, ' + (ask === 0 ? 'to‘la' : 'chala') + ' parchalangan glukoza molini aniqlang.', ask === 0 ? y : x, nd(ask === 0 ? y : x, [x, y, n, d / 6]),
      ['1-qadam. x + y = ' + n + '. CO₂ + H₂O = 6y + (2x + 44y) = 2x + 50y; ATF = 2x + 38y.', '2-qadam. Farq = 12y = ' + d + ' → y = ' + y + ' mol (to‘la).', '3-qadam. x = ' + n + ' − ' + y + ' = ' + x + ' mol (chala).', 'Javob: ' + (ask === 0 ? y : x) + ' mol.']);
  }
  function gH27(l, s) {
    const p = s ? [4, 2] : pick(xyPool((x, y) => x + 37 * y > 0, 8, 6)), x = p[0], y = p[1];
    return Q('Umumiy parchalangan glukoza va jami hosil bo‘lgan ATF moli farqi ' + (x + 37 * y) + ' ta. Issiqlik sifatida ajralib chiqqan energiya miqdori ' + (120 * x + 1280 * y) + ' kJ bo‘lsa, to‘la parchalangan glukoza sinteziga ketgan ATF miqdorini aniqlang.', 18 * y, nd(18 * y, [18 * x, 18 * (x + y), 36 * y, y]),
      ['1-qadam. ATF − glukoza = (2x + 38y) − (x + y) = x + 37y = ' + (x + 37 * y) + '.', '2-qadam. Issiqlik 120x + 1280y = ' + (120 * x + 1280 * y) + '. Ikki tenglamadan y = ' + y + ', x = ' + x + '.', '3-qadam. To‘la glukoza sintezi uchun ATF = 18y = ' + 18 * y + '.', 'Javob: ' + 18 * y + '.']);
  }
  const P28 = pool((c) => { for (let y = 1; y <= 8; y++) [2, 3, 4].forEach((dd) => { const x = y + dd, D = 36 * y - 2 * (x + y), P = 2 * x + 38 * y; if (D <= 0) return; [2, 3, 4].forEach((k) => { if ((P * k) % (k - 1) === 0) c.push({ x: x, y: y, d: dd, D: D, P: P, k: k }); }); }); });
  function gH28(l, s) {
    const c = s ? { x: 5, y: 2, d: 3, D: 58, P: 86, k: 3 } : pick(P28), ans = c.P * c.k / (c.k - 1);
    return Q('Energiya almashinuvi jarayonida chala parchalangan glukoza miqdori to‘la parchalangan glukoza miqdoridan ' + c.d + ' molga ko‘p. Mitoxondriyada hosil bo‘lgan ATF soni sitoplazmada hosil bo‘lgan ATF sonidan ' + c.D + ' taga ko‘p. Shu vaqtda umumiy ADF miqdori ' + c.k + ' marta kamaygan bo‘lsa, dastlabki ADF sonini aniqlang.', ans, nd(ans, [c.P, 2 * c.P, 36 * c.y, c.P * (c.k + 1) / c.k]),
      ['1-qadam. x = y + ' + c.d + '. 36y − 2(x + y) = ' + c.D + ' → y = ' + c.y + ', x = ' + c.x + '.', '2-qadam. Hosil bo‘lgan ATF = sarflangan ADF = 2x + 38y = ' + c.P + '.', '3-qadam. ADF ' + c.k + ' marta kamaydi: a − a/' + c.k + ' = ' + c.P + ' → a = ' + c.P + ' × ' + c.k + ' ÷ ' + (c.k - 1) + ' = ' + ans + '.', 'Javob: ' + ans + '.']);
  }
  function gH29(l, s) {
    const p = s ? [7, 3] : pick(xyPool((x, y) => (100 * y) % (x + y) === 0 && y < 6 * x, 14, 6)), x = p[0], y = p[1];
    const A = 2 * x + 38 * y, a = 100 * y / (x + y), b = 120 * x + 1280 * y, ans = 'a)' + fmt(a) + '% b)' + b;
    return Q('Glukoza chala va to‘liq parchalandi va natijada ' + A + ' mol ATF hosil bo‘ldi. Agar xloroplastda ' + 1080 * y + ' ATF hosil bo‘lgan bo‘lsa, necha % glukoza to‘liq parchalandi (a) va necha kJ energiya issiqlik sifatida tarqaldi (b)?', ans,
      ['a)' + fmt(100 - a) + '% b)' + b, 'a)' + fmt(a) + '% b)' + (b + 1160), 'a)' + fmt(Math.min(90, a + 10)) + '% b)' + (b - 1160), 'a)' + fmt(100 - a) + '% b)' + (b + 120)],
      ['1-qadam. Xloroplast ATF = 1080y = ' + 1080 * y + ' → y = ' + y + ' mol.', '2-qadam. 2x + 38y = ' + A + ' → x = ' + x + ' mol.', '3-qadam. To‘liq foizi = ' + y + ' ÷ ' + (x + y) + ' × 100% = ' + fmt(a) + '%.', '4-qadam. Issiqlik = 120x + 1280y = ' + b + ' kJ.', 'Javob: ' + ans + '.'], (v) => String(v));
  }
  const P30 = pool((c) => { for (let y2 = 1; y2 <= 8; y2++) { const y = y2 / 2; for (let x = 1; x <= 20; x++) { const r = 1080 * y / (2 * (x + y)); if (!isInt(r) || r < 5 || r > 60) continue; [20, 25, 30, 40, 50].forEach((f) => { const S = 60 * y * f / 100; if (isInt(S) && S >= 1 && 2 * x - 38 * y > 0) c.push({ x: x, y: y, r: r, f: f, S: S }); }); } } });
  function gH30(l, s) {
    const c = s ? { x: 13, y: 0.5, r: 20, f: 20, S: 6 } : pick(P30), ans = 2 * c.x - 38 * c.y;
    return Q('Noma’lum miqdordagi glukoza to‘liq va to‘liqsiz parchalandi. Agar sitoplazmada sintezlangan umumiy ATF soni xloroplastda hosil bo‘lgan ATF sonidan ' + c.r + ' marta kam bo‘lsa, to‘liqsiz glukoza parchalanganda hosil bo‘lgan suv molekulalar soni va to‘liq parchalanganda sarflangan ADF miqdori farqini toping. (Xloroplastda hosil bo‘lgan ATF ning ' + c.f + ' foizidan ' + c.S + ' mol glukoza sintezlangan.)', ans, nd(ans, [2 * c.x, 38 * c.y, 2 * c.x + 38 * c.y, c.x]),
      ['1-qadam. Sintezga ketgan ATF = ' + c.S + ' × 18 = ' + 18 * c.S + ' = ' + c.f + '% → xloroplast ATF = ' + 100 * 18 * c.S / c.f + ' = 1080y → y = ' + fmt(c.y) + ' mol.', '2-qadam. Sitoplazma ATF = 2(x + y) = ' + 1080 * c.y + ' ÷ ' + c.r + ' = ' + 1080 * c.y / c.r + ' → x + y = ' + fmt(540 * c.y / c.r) + ' → x = ' + c.x + ' mol.', '3-qadam. Chala glukozadan suv = 2x = ' + 2 * c.x + '; to‘liq parchalanishda sarflangan ADF = 38y = ' + fmt(38 * c.y) + '.', '4-qadam. Farq = ' + 2 * c.x + ' − ' + fmt(38 * c.y) + ' = ' + fmt(ans) + '.', 'Javob: ' + fmt(ans) + '.']);
  }
  function ratioStr(a, b) { const g = gcd(a, b); return (a / g) + ':' + (b / g); }
  function gH31(l, s) {
    let r, f; if (s) { r = 6; f = 40; } else { do { r = pick([2, 3, 4, 5, 6, 8, 9, 12]); f = pick([20, 25, 30, 40, 50, 60, 75]); } while (3 * f - 5 * r <= 0); }
    const a = 3 * f - 5 * r, b = 5 * r, ans = ratioStr(a, b);
    const dis = [ratioStr(b, a), ratioStr(a + b, b), ratioStr(a, a + b), ratioStr(a + b, a)].filter((v) => v !== ans);
    return Q('O‘simlik sitoplazmasida sintezlangan va parchalangan glukoza moli ' + r + ':1 nisbatda. Fotosintez yorug‘lik bosqichida hosil bo‘lgan ATF ning ' + f + '% miqdori glukoza sinteziga sarflangan bo‘lsa, chala va to‘la parchalangan glukoza nisbatini aniqlang.', ans, dis,
      ['1-qadam. Sintezlangan S = ' + f + '% × 1080y ÷ 18 = ' + fmt(0.6 * f) + 'y. Parchalangan x + y = S ÷ ' + r + ' = ' + fmt(rd(0.6 * f / r)) + 'y.', '2-qadam. x = ' + fmt(rd(0.6 * f / r - 1)) + 'y → x : y = ' + ans + '.', 'Javob: ' + ans + '.'], (v) => String(v));
  }
  function gH15(l, s) {
    let c; if (s) c = { x: 7, y: 5, k: 2.25, S: 90 }; else { let t = 0; do { const x = R(2, 9), y = R(2, 7), k = pick([1.5, 2, 2.25, 3, 1.2]), S = k * 10 * (x + y) / 3; c = { x: x, y: y, k: k, S: S }; t++; } while (!(isInt(c.S) && c.S > 0 && 18 * c.S <= 1080 * c.y) && t < 500); }
    const x = c.x, y = c.y, A = 2 * x + 38 * y, W = 40 * y - 2 * x, ans = 1080 * y - 18 * c.S;
    return Q('X mol glukoza to‘liq va to‘liqsiz parchalanishi natijasida aerob va anaerob bosqichdagi suv molekulalari farqi ' + W + ', umumiy hosil bo‘lgan ATF soni ' + A + ' taga teng bo‘ldi. Shu vaqt davomida fotosintezning qorong‘ilik bosqichi uchun sarflangan NADF·H molekulalari soni anaerob bosqichda to‘plangan ATF energiyasidan ' + fmt(c.k) + ' marta ko‘p bo‘lsa, xloroplastda ortib qolgan ATF miqdorini aniqlang.', ans, nd(ans, [1080 * y, 18 * c.S, 1080 * y + 18 * c.S, ans / 2]),
      ['1-qadam. 2x + 38y = ' + A + ' va (42y − 2(x + y)) = 40y − 2x = ' + W + ' → y = ' + y + ', x = ' + x + '.', '2-qadam. Anaerob ATF energiyasi = 80(x + y) = ' + 80 * (x + y) + '. NADF·H = ' + fmt(c.k) + ' × ' + 80 * (x + y) + ' = ' + 24 * c.S + ' = 24S → S = ' + c.S + ' mol glukoza.', '3-qadam. Sintezga ATF = 18S = ' + 18 * c.S + '; xloroplast ATF = 1080y = ' + 1080 * y + '.', '4-qadam. Ortib qolgan = ' + 1080 * y + ' − ' + 18 * c.S + ' = ' + ans + '.', 'Javob: ' + ans + '.']);
  }
  function gH16(l, s) {
    let x, y; if (s) { x = 5; y = 3; } else { do { y = R(2, 6); x = R(1, 12); } while (x + y > 10 * y || 1440 * y - 120 * (x + y) <= 0); }
    const n = x + y, S = 6 * n, A = 2 * n + 1080 * y, D = 1440 * y - 120 * n, ans = 1080 * y - 18 * S;
    return Q('O‘simlik hujayrasida fotosintez yorug‘lik bosqichida hosil bo‘lgan ATF ning noma’lum qismi glukoza sinteziga sarflandi. Shu vaqtda parchalangan va sintezlangan glukoza nisbati 1:6, jami anaerob bosqichda hosil bo‘lgan ATF soni ' + A + ' ta. Mitoxondriyada hosil bo‘lgan ATF energiyasi sitoplazmada hosil bo‘lgan issiqlik energiyasidan ' + D + ' kJ ga ko‘p bo‘lsa, xloroplastda ortib qolgan ATF sonini aniqlang.', ans, nd(ans, [1080 * y, 18 * S, 1080 * y + 18 * S, 36 * y]),
      ['1-qadam. Anaerob (O₂ siz) ATF = 2(x + y) + 1080y = ' + A + '. Mitoxondriya ATF energiyasi − sitoplazma issiqligi: 1440y − 120(x + y) = ' + D + '.', '2-qadam. Ikki tenglamadan x + y = ' + n + ', y = ' + y + ', x = ' + x + '.', '3-qadam. Sintezlangan glukoza S = 6 × ' + n + ' = ' + S + ' mol → ATF sarfi = 18S = ' + 18 * S + '.', '4-qadam. Ortib qolgan = 1080y − 18S = ' + 1080 * y + ' − ' + 18 * S + ' = ' + ans + '.', 'Javob: ' + ans + '.']);
  }
  function gH17(l, s) {
    let S, y; if (s) { S = 80; y = 10; } else { S = pick([40, 60, 80, 100, 120, 140]); y = R(1, Math.floor(0.55 * S) - 1); }
    const Dd = 0.55 * S, x = Dd - y, d = 6 * S - 6 * y, ans = 80 * x;
    return Q('O‘simlik hujayrasining xloroplastlarida fotosintez jarayoni qorong‘ulik bosqichida glukoza sintezi uchun sarflangan NADF·H va CO₂ yig‘indisi ' + 30 * S + ' ta. Jami sintezlangan glukozaning 20% qismi hujayra assimilyatsiyasiga, 1/4 qismi zaxiraga, qolgan qismi dissimilyatsiyaga sarflandi. Dissimilyatsiyada hosil bo‘lgan CO₂ soni fotosintezda umumiy glukoza sinteziga sarflangan CO₂ sonidan ' + d + ' taga kam bo‘lsa, chala parchalanish natijasida hosil bo‘lgan ATF energiyasini (kJ) aniqlang.', ans, nd(ans, [80 * Dd, 1440 * y, 80 * y, 2 * ans]),
      ['1-qadam. Sintezga 24S + 6S = 30S = ' + 30 * S + ' → S = ' + S + ' mol.', '2-qadam. Dissimilyatsiyaga 100 − 20 − 25 = 55% → ' + fmt(Dd) + ' mol glukoza parchalangan (x + y).', '3-qadam. Fotosintezdagi CO₂ = 6S = ' + 6 * S + '; dissimilyatsiya CO₂ = 6y = ' + (6 * S - d) + ' → y = ' + y + ', x = ' + fmt(Dd) + ' − ' + y + ' = ' + fmt(x) + '.', '4-qadam. Chala parchalanishdan ATF energiyasi = 80x = ' + fmt(ans) + ' kJ.', 'Javob: ' + fmt(ans) + ' kJ.']);
  }
  const P18 = pool((c) => { [[0.3, 10], [0.4, 5], [0.5, 2], [0.25, 4]].forEach((q) => { for (let u = 1; u <= 4; u++) { const n = q[1] * u, y = Math.round(q[0] * n); if (y < 2) continue; [40, 50, 60, 75].forEach((f) => { const S = 60 * y * f / 100, k = S / n; if (dec1(k) && k > 1) c.push({ p: q[0], n: n, y: y, x: n - y, f: f, S: S, k: rd(k) }); }); } }); });
  function gH18(l, s) {
    const c = s ? { p: 0.3, n: 20, y: 6, x: 14, f: 60, S: 216, k: 10.8 } : pick(P18), Tt = 2700 * c.y, b = Tt - 1080 * c.y + 18 * c.S - (2 * c.x + 38 * c.y), ans = 'a-' + c.f + '%; b-' + b;
    const alt = c.f === 40 ? 60 : 40;
    return Q('O‘simlik hujayrasida jami ADF miqdori ' + Tt + ' mol. Fotosintez jarayonida ADF ning 40% miqdori yorug‘lik bosqichida ATF sinteziga sarflandi. Shu vaqtda o‘simlik hujayrasida sintezlangan va parchalangan glukoza nisbati ' + fmt(c.k) + ' : 1 bo‘lsa, xloroplastda hosil bo‘lgan ATF ning necha % miqdori glukoza sinteziga sarflanganini (a) va jarayon yakunida hujayrada qancha ADF qolganligini (b) aniqlang. (Glukozaning ' + Math.round(c.p * 100) + '% qismi to‘la, qolgan qismi chala parchalangan.)', ans,
      ['a-' + alt + '%; b-' + (Tt - 1080 * c.y), 'a-' + c.f + '%; b-' + (Tt - 1080 * c.y), 'a-' + c.f + '%; b-' + (b + 2 * c.x + 38 * c.y), 'a-' + alt + '%; b-' + b],
      ['1-qadam. Yorug‘lik bosqichida ATF = 40% × ' + Tt + ' = ' + 0.4 * Tt + ' = 1080y → y = ' + c.y + ' mol; to‘la ' + Math.round(c.p * 100) + '% → jami n = ' + c.n + ', chala x = ' + c.x + '.', '2-qadam. Sintezlangan glukoza S = ' + fmt(c.k) + ' × ' + c.n + ' = ' + c.S + ' mol → sintezga ATF = 18S = ' + 18 * c.S + '.', '3-qadam. a = ' + 18 * c.S + ' ÷ ' + 1080 * c.y + ' × 100% = ' + c.f + '%.', '4-qadam. ADF: ' + Tt + ' − ' + 1080 * c.y + ' (yorug‘lik) + ' + 18 * c.S + ' (stromada qaytgan) − ' + (2 * c.x + 38 * c.y) + ' (energiya almashinuvida sarflangan) = ' + b + '.', 'Javob: ' + ans + '.'], (v) => String(v));
  }
  function gH20(l, s) {
    const p = s ? [6, 4] : pick(xyPool(null, 9, 7)), x = p[0], y = p[1];
    const ans = fmt(1280 * y) + ', ' + fmt(80 * x);
    return Q('Energiya almashinuvi jarayonida glukoza chala va to‘la parchalanishi natijasida umumiy hosil bo‘lgan ATF va suv molekulalari soni farqi ' + 6 * y + ' ta. Chala parchalanish natijasida hosil bo‘lgan issiqlik energiyasi va to‘la parchalanish natijasida hosil bo‘lgan ATF energiyasi yig‘indisi ' + (120 * x + 1520 * y) + ' kJ bo‘lsa, to‘la parchalanish jarayonida hosil bo‘lgan issiqlik energiyasi miqdorini va chala parchalanishda hosil bo‘lgan ATF energiyasini (kJ) aniqlang.', ans,
      [fmt(1160 * y) + ', ' + fmt(80 * x), fmt(1280 * y) + ', ' + fmt(120 * x), fmt(1520 * y) + ', ' + fmt(80 * x), fmt(1280 * y) + ', ' + fmt(80 * (x + y))],
      ['1-qadam. Suv − ATF = (2x + 44y) − (2x + 38y) = 6y = ' + 6 * y + ' → y = ' + y + '.', '2-qadam. 120x + 1520y = ' + (120 * x + 1520 * y) + ' → x = ' + x + '.', '3-qadam. To‘la parchalanishdan issiqlik = 1280y = ' + 1280 * y + ' kJ; chala parchalanishdan ATF energiyasi = 80x = ' + 80 * x + ' kJ.', 'Javob: ' + ans + '.'], (v) => String(v));
  }
  function gH21(l, s) {
    const p = s ? [6, 4] : pick(xyPool((x, y) => 36 * y - 2 * (x + y) > 0, 9, 7)), x = p[0], y = p[1];
    return Q('Energiya almashinuvi jarayonida noma’lum miqdordagi glukoza molekulasining bir qismi chala, bir qismi to‘la parchalanishi natijasida jami ' + (120 * x + 1280 * y) + ' kJ issiqlik energiyasi ajralib chiqdi. Mitoxondriya va sitoplazmada hosil bo‘lgan ATF lar soni farqi ' + (36 * y - 2 * (x + y)) + ' mol bo‘lsa, chala parchalangan glukozani fotosintez bosqichida hosil bo‘lishiga sarflangan ATF miqdorini aniqlang.', 18 * x, nd(18 * x, [18 * y, 18 * (x + y), 36 * x, 54 * x]),
      ['1-qadam. Issiqlik: 120x + 1280y = ' + (120 * x + 1280 * y) + '. ATF farqi: 36y − 2(x + y) = ' + (36 * y - 2 * (x + y)) + '.', '2-qadam. Sistemadan x = ' + x + ' mol (chala), y = ' + y + ' mol (to‘liq).', '3-qadam. Chala glukoza sintezi uchun ATF = 18x = ' + 18 * x + '.', 'Javob: ' + 18 * x + '.']);
  }
  function gH22(l, s) {
    const p = s ? [6, 8] : pick(xyPool(null, 10, 9)), x = p[0], y = p[1], n = x + y;
    return Q('Energiya almashinuvida ' + 180 * n + ' g glukoza to‘liq va chala parchalanganda sitoplazmada chiqqan issiqlik energiyasi va mitoxondriyada ATF da to‘plangan energiya yig‘indisi ' + (120 * n + 1440 * y) + ' kJ bo‘lsa, to‘la parchalangan glukoza molini aniqlang.', y, nd(y, [x, n, 2 * y, y + 1]),
      ['1-qadam. ' + 180 * n + ' ÷ 180 = ' + n + ' mol glukoza: x + y = ' + n + '.', '2-qadam. Sitoplazma issiqligi 120(x + y) + mitoxondriya ATF energiyasi 1440y = ' + (120 * n + 1440 * y) + '.', '3-qadam. 120 × ' + n + ' + 1440y = ' + (120 * n + 1440 * y) + ' → 1440y = ' + 1440 * y + ' → y = ' + y + ' mol.', 'Javob: ' + y + ' mol.']);
  }
  function gH32(l, s) {
    let a, b, c, ask; if (s) { a = 30; b = 45; c = 60; ask = 0; } else { a = 10 * R(1, 5); b = 5 * R(3, 12); c = 4 * R(3, 10); ask = R(0, 2); }
    const fa = a / 10, fb = b / 5, fc = 3 * c / 4, tot = a + b + c, full = fa + fb + fc, chala = tot - full;
    const asks = [['A va C hujayralarning aerob bosqichida issiqlik sifatida tarqalgan energiya miqdorini (kJ) aniqlang.', 1160 * (fa + fc)], ['umumiy chala parchalangan glukoza molini aniqlang.', chala], ['B va C hujayralarning aerob bosqichida ATF da to‘plangan energiya miqdorini (kJ) aniqlang.', 1440 * (fb + fc)]];
    const q = asks[ask];
    return Q('Yaguarning uchta (A, B, C) hujayrasida glukoza molekulalari to‘liq va to‘liqsiz parchalandi. A hujayrada glukozaning 1/10 qismi to‘liq, B hujayrada glukozaning 4/5 qismi chala, C hujayrada glukozaning 3/4 qismi to‘liq parchalandi. B hujayraning glikoliz bosqichida ' + 120 * b + ' kJ energiya issiqlik sifatida tarqaldi. Agar uchta hujayrada jami ' + 180 * tot + ' g glukoza mavjud bo‘lib, ularda to‘liq parchalangan jami glukozalarning miqdori ' + 180 * full + ' g ni tashkil etsa, ' + q[0], q[1], nd(q[1], [1160 * full, 1440 * full, 1160 * (fb + fc), 120 * tot]),
      ['1-qadam. Glikoliz hamma glukozada boradi: B hujayrada 120 × b = ' + 120 * b + ' → b = ' + b + ' mol. Jami ' + tot + ' mol → a + c = ' + (a + c) + '.', '2-qadam. To‘liq: a/10 + b/5 + 3c/4 = ' + full + ' → a = ' + a + ', c = ' + c + ' mol.', '3-qadam. To‘liq glukoza: A — ' + fa + ', B — ' + fb + ', C — ' + fc + ' mol; chala jami = ' + fmt(chala) + ' mol.', '4-qadam. ' + (ask === 0 ? '1160 × (' + fa + ' + ' + fc + ')' : ask === 1 ? tot + ' − ' + full : '1440 × (' + fb + ' + ' + fc + ')') + ' = ' + fmt(q[1]) + '.', 'Javob: ' + fmt(q[1]) + '.']);
  }

  // ============================================================================
  // RO‘YXATGA OLISH
  // ============================================================================
  const FA = 'ADF/ATF ni «n marta» sharti bilan: a − a/k = sarflangan; b + hosil = t·b.';
  add('KA7', 'Xloroplast ATF → mitoxondriya CO₂', '', gKA7, '12'); add('KA6', 'Xloroplast ATF energiyasi → mitoxondriya (1 : 30)', 'Xloroplast ATF = 30 × mitoxondriya ATF.', gKA6, '35');
  add('KA5', 'I bosqich (a) + jami ATF: I va II bosqich energiyasi farqi', 'Jami ATF = 38y → y; II bosqich = 200y.', gKA5, '960');
  add('KA2', 'ADF fosforlanishi → dastlabki ATF', FA, gKA2, '24'); add('KA4', 'ADF «k marta» kamaydi + issiqlik → dastlabki ADF', FA, gKA4, '108');
  add('KA3', 'ATF–issiqlik farqi + ADF «k marta» → dastlabki ADF', FA, gKA3, '90'); add('KA1', 'Sut kislota + ADF kamayishi + ATF ortishi → farq', FA, gKA1, '84');
  add('KB1', 'n mol + mitoxondriya issiqligi → chala', 'Mitoxondriya issiqligi = 1160y.', gKB1, '2'); add('KB2', 'n mol + aerob ATF → chala', 'Aerob ATF = 36y.', gKB2, '3');
  add('KB3', 'n mol + oksidlanish H₂O → chala sintezi ATF', 'Oksidlanishdan H₂O = 6y; sintez 18 ATF/mol.', gKB3, '36'); add('KB4', 'n mol + fosforlanish H₂O → chala issiqligi', 'Fosforlanishdan H₂O = 36y; chala issiqligi 120x.', gKB4, '120');
  add('KB5', 'n mol + aerob H₂O → chala ATF energiyasi', 'Aerob H₂O = 42y; chala ATF energiyasi 80x.', gKB5, '320'); add('KB6', 'Glikoliz issiqligi + xloroplast ATF → chala massasi', 'Glikoliz issiqligi 120(x + y); xloroplast ATF 1080y.', gKB6, '540');
  add('KB7', 'Sitoplazma ATF energiyasi + sintezlangan glukoza', 'Sitoplazma ATF energiyasi 80(x + y); sintez 60y.', gKB7, '4'); add('KB8', 'Jami ATF + sintez foizi → jami H₂O', 'Sintezga ketgan ATF = f × 1080y; glukoza = ATF ÷ 18.', gKB8, '94');
  add('KB9', 'Issiqlik + ATF → oksidlanish H₂O − glikoliz ADF', '120x + 1280y va 2x + 38y sistemasi.', gKB9, '4'); add('KB10', 'ATF va H₂O → xloroplastdagi sintez massasi', 'H₂O − ATF = 6y; xloroplast ATF = 1080y.', gKB10, '32400');
  add('KB18', 'Jami ATF + sintez ATF → jami glukoza', 'To‘liq glukoza sintezi 18y ATF.', gKB18, '13'); add('KB11', '«Marta» va farq (mitoxondriya ATF) → CO₂', '36y = k·2x; 38y − 2x = d.', gKB11, '12');
  add('KB12', '«Marta» va farq (aerob ATF) → to‘la issiqligi', '38y = k·2x; 36y − 2(x + y) = d.', gKB12, '2560'); add('KB13', '«Marta» va suv farqi → aerob issiqligi', '38y = k·2(x + y); 2(x + y) = 38y − d.', gKB13, '2320');
  add('KB19', 'Yig‘indi + CO₂ / ATF nisbati → yorug‘lik bosqichi ATF', '1280y + 80x = T; 6y = k·18x.', gKB19, '9720'); add('KB20', 'Kasr qism + sintez ulushi → ortib qolgan ATF energiyasi', 'Sintezlangan S = ulush × 1080y ÷ 18; qolgani × 40 kJ.', gKB20, '43200');
  add('KB24', '10 mol, yig‘indilar farqi → chala sintezi ATF', '40x + 280y = D.', gKB24, '144'); add('KB25', 'Energiya yig‘indisi va H₂O → CO₂', '120x + 1520y = D; 2x + 44y = suv.', gKB25, '24');
  add('KB21', 'Nisbat + ADF/ATF o‘zgarishi → xloroplast ATF', 'a·2(x + y)/(a − 1) + 36y/(b − 1) = yig‘indi.', gKB21, '2160'); add('KB22', 'Nerv va muskul (glikogen, assimilyatsiya, qon): jami ATF → issiqlik', 'Muskulda hammasi avval chala, so‘ng sut kislotaning 7/8 qismi to‘liq.', gKB22, '16800');
  add('KB23', 'Nerv va muskul: issiqlik − ATF energiyasi farqi → qondagi glukoza', 'Qolgan qism = 100% − sarflangan foizlar.', gKB23, '5');
  add('H25', 'Jami n mol; ATF va (CO₂ + H₂O) farqi', 'ATF − (CO₂ + H₂O) farqi = 12y.', gH25, '4'); add('H24', 'Jami ATF + CO₂ → sitoplazma va xloroplast ATF farqi', 'CO₂ = 6y; sitoplazma 2(x + y); xloroplast 1080y.', gH24, '5380');
  add('H22', 'Massa + (sitoplazma issiqligi + mitoxondriya ATF energiyasi) → y', '120(x + y) + 1440y.', gH22, '8'); add('H27', 'Glukoza va ATF farqi + issiqlik → sintez ATF', 'ATF − glukoza = x + 37y.', gH27, '36');
  add('H20', 'ATF va suv farqi + chala issiqligi, to‘la ATF energiyasi', 'Suv − ATF = 6y; 120x + 1520y.', gH20, '5120, 480'); add('H8', 'x − y farqi + mitoxondriya ATF energiyasi «marta» sitoplazma issiqligi', '1440y = k·120(x + y).', gH8, '192');
  add('H3', 'Oksidlanish va fosforlanish suvi farqi + energiya farqi', '2x + 32y va 1080y − 80x.', gH3, '54'); add('H4', 'ATF + suv farqi + «marta» → sintezga ketgan ATF %', 'Suv farqi 40y − 2x; S = k·(x + y).', gH4, '20');
  add('H29', 'ATF + xloroplast ATF → to‘la % va issiqlik', 'y = xloroplast ATF ÷ 1080.', gH29, 'a)30% b)4680'); add('H28', 'x − y farqi + mitoxondriya/sitoplazma farqi + ADF kamayishi', 'ADF0 = P·k ÷ (k − 1).', gH28, '129');
  add('H21', 'Issiqlik + mitoxondriya/sitoplazma ATF farqi → chala sintezi', 'Ikki tenglama: 120x + 1280y va 36y − 2(x + y).', gH21, '108'); add('H9', 'Parchalanmagan sut kislota + suv/CO₂ shartlari → ATF energiyasi va issiqlik farqi', '2x = parchalanmagan sut kislota.', gH9, '7440');
  add('H5', 'NADF·H ↔ fosfat + CO₂ «marta» + issiqlik → chala massasi', 'NADF·H = 24(x + y); fosfat 2x; CO₂ 6y.', gH5, '540'); add('H6', 'NADF·H ↔ fosfat «marta» + to‘la/chala nisbat → sintez energiyasi', 'Sintez energiyasi = 18(x + y) × 40.', gH6, '5760');
  add('H7', 'O₂ siz jami ATF + issiqlik + xloroplast sintezi (a, b)', 'O₂ siz ATF = sitoplazma + xloroplast.', gH7, 'a-12; b-4640'); add('H1', 'Chala − to‘la, mitoxondriya − sitoplazma ATF → sintez %', 'S = umumiy + e; foiz = 18S ÷ 1080y.', gH1, '40%');
  add('H2', 'Foiz to‘la + sintez ulushi + anaerob ATF (jami)', 'Anaerob ATF = 2n + 1080y.', gH2, '1242'); add('H30', 'Sitoplazma/xloroplast ATF nisbati + sintez ulushi', 'Xloroplast ATF = 1080y.', gH30, '7');
  add('H31', 'Sintezlangan : parchalangan nisbati + sintez ulushi → chala : to‘la', 'x : y = (0,6f − r) : r.', gH31, '3:1'); add('H12', 'Mitoxondriya ADF «k marta» kamayishi + qolgan ADF/chala nisbati', 'Qolgan ADF = 36y ÷ (k − 1).', gH12, '126');
  add('H11', 'To‘la foizi + ADF kamayishi, ATF ortishi + (H₂O − CO₂) farqi', 'H₂O − CO₂ = 2x + 38y = hosil bo‘lgan ATF.', gH11, '328'); add('H14', '1/4 to‘la; ADF/ATF o‘zgarishi + mito issiqlik − sitoplazma ATF energiyasi', 'Oxirgi ATF = 1,5 × hosil bo‘lgan ATF.', gH14, '132');
  add('H23', 'Mitoxondriya ADF/ATF + sut kislota → dastlabki ATF energiyasi', 'L mol sut kislota → 18L ATF.', gH23, '4800'); add('H10', 'Dastlabki ATF/ADF farqi + oxirgi nisbat → fosforlangan ADF %', '36y ÷ dastlabki ADF × 100%.', gH10, '67,5%');
  add('H15', 'Suv farqi + ATF + NADF·H «marta» → xloroplastda ortib qolgan ATF', 'NADF·H = 24S.', gH15, '3780'); add('H16', 'Parchalangan : sintezlangan 1:6 + anaerob ATF → ortib qolgan ATF', 'S = 6(x + y).', gH16, '2376');
  add('H17', 'Qorong‘ulik: NADF·H + CO₂ yig‘indisi, assimilyatsiya, zaxira, dissimilyatsiya', '30S; dissimilyatsiya 55%.', gH17, '2720'); add('H18', 'Jami ADF + yorug‘lik ulushi + nisbat → sintez % va qolgan ADF', 'Xloroplast ATF = 0,4 × jami ADF.', gH18, 'a-60%; b-13352');
  add('H32', 'Uch hujayra (A, B, C): kasrli to‘liq/chala ulushlar', 'Glikoliz hamma glukozada: 120 × (hujayra glukozasi).', gH32, '55680');

  // ============================================================================
  // TUZILMA: yangi darajalar (eski bosqichlar o‘zgarmaydi) va yangi 5-bob
  // ============================================================================
  const LV = h.LV;
  const NEW = [
    { ch: 2, lv: LV(5, T('Kitob 2026: ADF/ATF o‘zgarishi va xloroplast ko‘prigi', 'Книга 2026: изменение АДФ/АТФ и мост к хлоропласту', 'Book 2026: ADP/ATP change and chloroplast bridge'), T('3-bosqich + «n marta» + xloroplast ↔ mitoxondriya', 'III этап + «в n раз» + хлоропласт ↔ митохондрия', 'Stage III + “n times” + chloroplast ↔ mitochondria'), ['KA7', 'KA6', 'KA5', 'KA2', 'KA4', 'KA3', 'KA1']) },
    { ch: 4, lv: LV(5, T('Kitob 2026: n mol glukoza → x va y', 'Книга 2026: n моль глюкозы → x и y', 'Book 2026: n mol glucose → x and y'), T('Jami glukoza + bitta shart', 'Всего глюкозы + одно условие', 'Total glucose + one condition'), ['KB1', 'KB2', 'KB3', 'KB4', 'KB5', 'KB6', 'KB7']) },
    { ch: 4, lv: LV(6, T('Kitob 2026: ikki shart va «marta» sharti', 'Книга 2026: два условия и «в … раз»', 'Book 2026: two conditions and “times”'), T('Sistema, ATF/H₂O/issiqlik, farq va nisbat', 'Система, АТФ/H₂O/тепло, разность и отношение', 'System, ATP/H₂O/heat, difference and ratio'), ['KB8', 'KB9', 'KB10', 'KB18', 'KB11', 'KB12', 'KB13']) },
    { ch: 4, lv: LV(7, T('Kitob 2026: murakkab (xloroplast, ADF/ATF, to‘qimalar)', 'Книга 2026: сложные (хлоропласт, АДФ/АТФ, ткани)', 'Book 2026: hard (chloroplast, ADP/ATP, tissues)'), T('Kasr qism, nisbat, ko‘p to‘qima, qon va glikogen', 'Доли, отношения, несколько тканей, кровь и гликоген', 'Fractions, ratios, multi-tissue, blood and glycogen'), ['KB19', 'KB20', 'KB24', 'KB25', 'KB21', 'KB22', 'KB23']) }
  ];
  const CH5 = {
    id: 5, title: T('5-bob. Olimpiada darajasi (Husniddin ATF-3)', 'Глава 5. Олимпиадный уровень (Хусниддин АТФ-3)', 'Chapter 5. Olympiad level (Husniddin ATF-3)'),
    summary: T('40 ta to‘plamdagi murakkab shartlar: ADF/ATF, xloroplast, ko‘p to‘qima', 'Сложные условия из 40 сборников: АДФ/АТФ, хлоропласт, несколько тканей', 'Hard conditions from 40 sets: ADP/ATP, chloroplast, multi-tissue'),
    levels: [
      LV(1, T('Ikki shartli oddiy tizimlar', 'Простые системы с двумя условиями', 'Simple two-condition systems'), T('x va y ni ikki tenglamadan topish', 'Найти x и y из двух уравнений', 'Find x and y from two equations'), ['H25', 'H24', 'H22', 'H27', 'H20', 'H8']),
      LV(2, T('Farq, issiqlik va ATF shartlari', 'Условия разности, тепла и АТФ', 'Difference, heat and ATP conditions'), T('Suv farqi, issiqlik, ADF kamayishi, foiz', 'Разность воды, тепло, уменьшение АДФ, проценты', 'Water difference, heat, ADP decrease, percent'), ['H3', 'H4', 'H29', 'H28', 'H21', 'H9']),
      LV(3, T('Xloroplast va sintez bog‘lanishi', 'Связь с хлоропластом и синтезом', 'Link to the chloroplast and synthesis'), T('NADF·H, O₂ siz ATF, sintezga ketgan ulush', 'НАДФ·H, АТФ без O₂, доля на синтез', 'NADPH, O₂-free ATP, share used for synthesis'), ['H5', 'H6', 'H7', 'H1', 'H2', 'H30']),
      LV(4, T('ADF/ATF dinamikasi va nisbatlar', 'Динамика АДФ/АТФ и соотношения', 'ADP/ATP dynamics and ratios'), T('«n marta», dastlabki va oxirgi holat', '«в n раз», начальное и конечное состояние', '“n times”, initial and final state'), ['H31', 'H12', 'H11', 'H14', 'H23', 'H10']),
      LV(5, T('Olimpiada: eng murakkab', 'Олимпиада: самые сложные', 'Olympiad: hardest'), T('Ko‘p bosqichli, kasr va to‘qimali masalalar', 'Многоэтапные задачи с долями и тканями', 'Multi-step problems with fractions and tissues'), ['H15', 'H16', 'H17', 'H18', 'H32'])
    ]
  };

  function attach(ch, lv) {
    lv.stages = lv.srcs.map((src, i) => {
      const st = D2[src]; if (!st) throw new Error('ATF2: bosqich yo‘q ' + src);
      st.id = ch.id + '.' + lv.level + '.' + (i + 1); st.chapter = ch.id; st.level = lv.level; return st;
    });
    delete lv.srcs; return lv;
  }
  NEW.forEach((n) => {
    const ch = h.CH.find((c) => c.id === n.ch);
    const lv = n.lv; lv.srcs = lv.srcs || n.lv.srcs;
    ch.levels.push(attach(ch, { level: lv.level, title: lv.title, summary: lv.summary, srcs: lv.srcs }));
  });
  // LV() qaytargan obyektda srcs bor; yuqorida nusxa olindi
  const ch5 = { id: CH5.id, title: CH5.title, summary: CH5.summary, levels: [] };
  CH5.levels.forEach((lv) => ch5.levels.push(attach(ch5, { level: lv.level, title: lv.title, summary: lv.summary, srcs: lv.srcs })));
  h.CH.push(ch5);
  h.CH.forEach((ch) => ch.levels.forEach((lv) => lv.stages.forEach((st) => { if (h.allStages.indexOf(st) < 0) h.allStages.push(st); })));
  Object.keys(D2).forEach((k) => { B.byCode[k] = D2[k]; });
  B._ext2 = true;
})(typeof window !== 'undefined' ? window : globalThis);
