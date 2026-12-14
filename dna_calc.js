// ============================================================================
// BIOHELIX V9.1 — DNK, RNK VA OQSIL KALKULYATORI (dna_calc.js)
// 1. Ko'rsatkichlar bo'sh holatda boshlanadi; bitta ko'rsatkich yozilsa,
//    hisoblash mumkin bo'lgan barcha ko'rsatkichlar avtomatik chiqadi.
//    v9.1: 2-, 3-ko'rsatkich kiritilsa avvalgilari O'CHMAYDI — kiritilganlarning hammasi
//    birgalikda tenglamalar tizimi sifatida yechiladi; zid qiymatlar ogohlantiriladi.
// 2. Vodorod (V) va fosfodiefir (F) bog'lar ayirmasi hamda boshqa bog'lanishlar.
// 3. Harfli zanjir tahlili (Komplementar DNK, i-RNK, t-RNK antikodonlari, oqsil).
// ============================================================================
(function (global) {
  'use strict';

  function tr(key, lang) {
    if (typeof global.t === 'function') return global.t(key, lang);
    return key;
  }

  function fmt(v, dec = 2) {
    if (v === null || v === undefined || !isFinite(v)) return '';
    const m = Math.pow(10, dec);
    const r = Math.round(v * m) / m;
    return Number.isInteger(r) ? String(r) : r.toFixed(dec).replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
  }

  const CODON_TABLE = {
    UUU: 'Phe', UUC: 'Phe', UUA: 'Leu', UUG: 'Leu',
    CUU: 'Leu', CUC: 'Leu', CUA: 'Leu', CUG: 'Leu',
    AUU: 'Ile', AUC: 'Ile', AUA: 'Ile', AUG: 'Met (Start)',
    GUU: 'Val', GUC: 'Val', GUA: 'Val', GUG: 'Val',
    UCU: 'Ser', UCC: 'Ser', UCA: 'Ser', UCG: 'Ser',
    CCU: 'Pro', CCC: 'Pro', CCA: 'Pro', CCG: 'Pro',
    ACU: 'Thr', ACC: 'Thr', ACA: 'Thr', ACG: 'Thr',
    GCU: 'Ala', GCC: 'Ala', GCA: 'Ala', GCG: 'Ala',
    UAU: 'Tyr', UAC: 'Tyr', UAA: 'STOP', UAG: 'STOP',
    CAU: 'His', CAC: 'His', CAA: 'Gln', CAG: 'Gln',
    AAU: 'Asn', AAC: 'Asn', AAA: 'Lys', AAG: 'Lys',
    GAU: 'Asp', GAC: 'Asp', GAA: 'Glu', GAG: 'Glu',
    UGU: 'Cys', UGC: 'Cys', UGA: 'STOP', UGG: 'Trp',
    CGU: 'Arg', CGC: 'Arg', CGA: 'Arg', CGG: 'Arg',
    AGU: 'Ser', AGC: 'Ser', AGA: 'Arg', AGG: 'Arg',
    GGU: 'Gly', GGC: 'Gly', GGA: 'Gly', GGG: 'Gly'
  };

  function renderDNAModule(container, lang) {
    if (!container) return;
    const activeLang = lang || global.BIOHELIX_LANG || 'uz';

    const L = (uz, ru, en) => (activeLang === 'ru' ? ru : (activeLang === 'en' ? en : uz));

    const fields = [
      { id: 'A', label: tr('dna_f_A', activeLang), ph: '' },
      { id: 'T', label: tr('dna_f_T', activeLang), ph: '' },
      { id: 'G', label: tr('dna_f_G', activeLang), ph: '' },
      { id: 'C', label: tr('dna_f_C', activeLang), ph: '' },
      { id: 'N', label: tr('dna_f_N', activeLang), ph: '' },
      { id: 'N2', label: tr('dna_f_N2', activeLang), ph: '' },
      { id: 'L', label: tr('dna_f_L', activeLang), ph: '' },
      { id: 'massDNA', label: tr('dna_f_massDNA', activeLang), ph: '' },
      { id: 'H', label: tr('dna_f_H', activeLang), ph: '' },
      { id: 'P2', label: tr('dna_f_P2', activeLang), ph: '' },
      { id: 'P1', label: tr('dna_f_P1', activeLang), ph: '' },
      { id: 'diffHP', label: L('Vodorod va jami fosfodiefir bog‘lar ayirmasi (|V − F|)', 'Разность водородных и всех фосфодиэфирных связей (|H − F|)', 'Hydrogen vs total phosphodiester bonds diff (|H − F|)'), ph: '' },
      { id: 'diffHP1', label: L('Vodorod va 1 zanjir fosfodiefir bog‘lar ayirmasi (|V − F₁|)', 'Разность водородных и фосфодиэфирных связей 1 цепи (|H − F₁|)', 'Hydrogen vs 1-strand phosphodiester bonds diff (|H − F₁|)'), ph: '' },
      { id: 'diffNP', label: L('Nukleotidlar va jami fosfodiefir bog‘lar ayirmasi (N − F)', 'Разность нуклеотидов и фосфодиэфирных связей (N − F)', 'Nucleotides vs total phosphodiester bonds diff (N − F)'), ph: '' },
      { id: 'diffH_Pep', label: L('Vodorod va peptid bog‘lar ayirmasi (V − Peptid)', 'Разность водородных и пептидных связей (H − Пептид)', 'Hydrogen vs peptide bonds diff (H − Peptide)'), ph: '' },
      { id: 'purine', label: L('Purin asoslari yig‘indisi (A + G)', 'Сумма пуриновых оснований (A + G)', 'Purine bases sum (A + G)'), ph: '' },
      { id: 'pyrim', label: L('Pirimidin asoslari yig‘indisi (T + S)', 'Сумма пиримидиновых оснований (T + C)', 'Pyrimidine bases sum (T + C)'), ph: '' },
      { id: 'h2oDNA', label: L('DNK sintezida ajralgan H₂O molekulalari (F)', 'Выделено H₂O при синтезе цепи ДНК (F)', 'H₂O released in DNA synthesis (F)'), ph: '' },
      { id: 'mRNA', label: tr('dna_f_mRNA', activeLang), ph: '' },
      { id: 'codon', label: tr('dna_f_codon', activeLang), ph: '' },
      { id: 'AA', label: tr('dna_f_AA', activeLang), ph: '' },
      { id: 'pep', label: tr('dna_f_pep', activeLang), ph: '' },
      { id: 'massProt', label: L('Oqsil massasi (Da)', 'Масса белка (Da)', 'Protein mass (Da)'), ph: '' },
      { id: 'h2oPep', label: L('Peptid bog‘larda ajralgan H₂O', 'Выделено H₂O при трансляции', 'H₂O released in translation'), ph: '' },
      { id: 'tRNA', label: L('t-RNK molekulalari soni', 'Число молекул т-РНК', 'tRNA molecules count'), ph: '' },
      { id: 'turns', label: L('DNK qo‘sh spirali o‘ramlari soni', 'Число витков спирали ДНК', 'DNA double-helix turns'), ph: '' },
      { id: 'pctAT', label: L('A + T ulushi (%)', 'Доля A + T (%)', 'A + T share (%)'), ph: '' },
      { id: 'pctGC', label: L('G + C ulushi (%)', 'Доля G + C (%)', 'G + C share (%)'), ph: '' },
      { id: 'massRNA', label: L('i-RNK massasi (Da)', 'Масса и-РНК (Da)', 'mRNA mass (Da)'), ph: '' }
    ];

    container.innerHTML = `
      <div class="subtab-bar">
        <button type="button" class="subtab-btn active" id="dnaTabNumBtn">${tr('dna_tabNum', activeLang)}</button>
        <button type="button" class="subtab-btn" id="dnaTabSeqBtn">${tr('dna_tabSeq', activeLang)}</button>
      </div>

      <div id="dnaPaneNum">
        <div class="card-panel">
          <div class="info-strip-row" style="flex-wrap:wrap; gap:6px;">
            <span class="hint-mini">${L('Istalgan ko‘rsatkichni kiriting — hisoblanadiganlari avtomatik chiqadi. Keyingi ko‘rsatkichni kiritsangiz, oldingilari o‘chmaydi: hammasi birga hisobga olinadi.', 'Введите любой показатель — вычисляемые появятся автоматически. Следующие показатели не стирают предыдущие: учитываются все вместе.', 'Enter any metric — derivable ones appear automatically. Entering another metric keeps the previous ones: all are used together.')}</span>
            <div style="display:flex; align-items:center; gap:6px;">
              <label style="font-size:11.5px; font-weight:700;">${tr('dna_akWeight', activeLang)}</label>
              <select id="dnaAkMassSel" class="bio-input" style="width:auto; padding:4px 8px; font-size:12px;">
                <option value="110" selected>110 Da</option>
                <option value="120">120 Da</option>
                <option value="138">138 Da</option>
              </select>
              <button type="button" id="btnClearDNA" class="clear-mini-btn">${tr('clearBtn', activeLang)}</button>
            </div>
          </div>

          <div class="dna-bottom-single-col" style="margin-top:8px;">
            ${fields.map(f => `
              <div class="col-field-row">
                <label for="dna_${f.id}">${f.label}</label>
                <input id="dna_${f.id}" type="number" step="any" min="0" placeholder="${f.ph}" class="bio-input" />
              </div>
            `).join('')}
          </div>
          <div id="dnaStatus" class="calc-status hidden"></div>
          <button type="button" id="dnaHowBtn" class="game-mini-btn secondary" style="margin-top:8px; width:100%;">📖 ${L('Qanday hisoblandi? (yechim yo‘li)', 'Как посчитано? (ход решения)', 'How was it calculated? (steps)')}</button>
          <div id="dnaHowBox" class="calc-how-box hidden"></div>
        </div>
      </div>

      <div id="dnaPaneSeq" class="hidden">
        <div class="card-panel">
          <div class="col-field-row">
            <label>${L('DNK zanjiri (A, T, G, S/C harflarini kiriting):', 'Цепь ДНК (введите A, T, G, C):', 'DNA strand (enter A, T, G, C):')}</label>
            <input id="dnaSeqInput" type="text" class="bio-input" placeholder="" />
          </div>
          <div style="display:flex; gap:8px; margin-top:8px;">
            <button type="button" id="btnAnalyzeSeq" class="primary-action-btn" style="flex:1;">${tr('solveBtn', activeLang)}</button>
            <button type="button" id="btnSampleSeq" class="clear-mini-btn">${tr('sampleBtn', activeLang)}</button>
          </div>
          <div id="dnaSeqOutput" class="seq-results" style="margin-top:10px;"></div>
        </div>
      </div>
    `;

    const tabNum = container.querySelector('#dnaTabNumBtn');
    const tabSeq = container.querySelector('#dnaTabSeqBtn');
    const paneNum = container.querySelector('#dnaPaneNum');
    const paneSeq = container.querySelector('#dnaPaneSeq');

    tabNum.addEventListener('click', () => {
      tabNum.classList.add('active');
      tabSeq.classList.remove('active');
      paneNum.classList.remove('hidden');
      paneSeq.classList.add('hidden');
    });
    tabSeq.addEventListener('click', () => {
      tabSeq.classList.add('active');
      tabNum.classList.remove('active');
      paneSeq.classList.remove('hidden');
      paneNum.classList.add('hidden');
    });

    const akSel = container.querySelector('#dnaAkMassSel');
    const statusEl = container.querySelector('#dnaStatus');
    const howBtn = container.querySelector('#dnaHowBtn');
    const howBox = container.querySelector('#dnaHowBox');
    const inputOf = (id) => container.querySelector('#dna_' + id);

    // Foydalanuvchi o'zi kiritgan ko'rsatkichlar (id -> son). Hisoblanganlar bu yerga kirmaydi.
    const given = new Map();
    let lastOut = {};

    // ---- Har bir ko'rsatkich "a·A + b·G = c" ko'rinishidagi tenglama beradi (A = T soni, G = C soni) ----
    // S = A + G (bitta zanjirdagi purinlar soni = N/2)
    function equationFor(id, v, ak) {
      const S = (s) => [1, 1, s];
      switch (id) {
        case 'A': case 'T': return [1, 0, v];
        case 'G': case 'C': return [0, 1, v];
        case 'N': return S(v / 2);
        case 'N2': case 'mRNA': case 'purine': case 'pyrim': return S(v);
        case 'L': return S(v / 0.34);
        case 'massDNA': return S(v / 690);
        case 'P2': case 'h2oDNA': return S((v + 2) / 2);
        case 'P1': return S(v + 1);
        case 'codon': case 'AA': case 'tRNA': return S(3 * v);
        case 'pep': case 'h2oPep': return S(3 * (v + 1));
        case 'massProt': return S(3 * v / ak);
        case 'turns': return S(10 * v);
        case 'massRNA': return S(v / 345);
        case 'H': return [2, 3, v];
        case 'diffHP': return [0, 1, v - 2];            // H − F = G + 2
        case 'diffHP1': return [1, 2, v - 1];           // H − F₁ = A + 2G + 1
        case 'diffH_Pep': return [5, 8, 3 * (v - 1)];   // H − peptid = (5A + 8G)/3 + 1
        case 'pctAT': { const p = v / 100; return [1 - p, -p, 0]; }   // A/(A+G) = p
        case 'pctGC': { const g = v / 100; return [g, g - 1, 0]; }    // G/(A+G) = g
        default: return null;                            // diffNP — doimo 2, tenglama bermaydi
      }
    }

    function solveGiven(ak) {
      const eqs = [];
      given.forEach((v, id) => { const e = equationFor(id, v, ak); if (e) eqs.push({ id, a: e[0], b: e[1], c: e[2] }); });
      const res = { A: null, G: null, S: null, ratio: null, conflicts: [] };
      let base = null, full = false;
      const small = 1e-9;
      for (const e of eqs) {
        if (Math.abs(e.a) < small && Math.abs(e.b) < small) continue;
        if (!base) { base = e; continue; }
        if (!full) {
          const det = base.a * e.b - base.b * e.a;
          const sc = (Math.abs(base.a) + Math.abs(base.b)) * (Math.abs(e.a) + Math.abs(e.b));
          if (Math.abs(det) > 1e-9 * sc) {
            res.A = (base.c * e.b - base.b * e.c) / det;
            res.G = (base.a * e.c - base.c * e.a) / det;
            full = true;
          }
        }
      }
      if (full) {
        res.S = res.A + res.G;
        if (res.A < -1e-9 || res.G < -1e-9) res.conflicts.push(L('Kiritilgan ko‘rsatkichlardan manfiy son chiqdi — qiymatlarni tekshiring.', 'Из введённых показателей получилось отрицательное число — проверьте значения.', 'A negative count resulted — please check the values.'));
        eqs.forEach((e) => {
          const lhs = e.a * res.A + e.b * res.G;
          const tol = 1e-6 + 0.002 * (Math.abs(e.a * res.A) + Math.abs(e.b * res.G) + Math.abs(e.c));
          if (Math.abs(lhs - e.c) > tol) res.conflicts.push(e.id);
        });
        return res;
      }
      if (base) {
        const { a, b, c } = base;
        if (Math.abs(b) < small) res.A = c / a;
        else if (Math.abs(a) < small) res.G = c / b;
        else if (Math.abs(a - b) < small && Math.abs(c) > small) res.S = c / a;
        else if (Math.abs(c) < small) { const d = a - b; if (Math.abs(d) > small) res.ratio = -b / d; }   // A / (A + G)
        // Bir xil yo'nalishdagi (proporsional) qo'shimcha tenglamalar bir-biriga zid emasligini tekshirish
        eqs.forEach((e) => {
          if (e === base) return;
          const cross = base.a * e.b - base.b * e.a;
          if (Math.abs(cross) > 1e-9) return;
          const k = Math.abs(base.a) > small ? e.a / base.a : e.b / base.b;
          if (Math.abs(e.c - k * base.c) > 1e-6 + 0.002 * Math.abs(e.c)) res.conflicts.push(e.id);
        });
      }
      return res;
    }

    function deriveOutputs(sol, ak) {
      const out = {};
      let { A, G, S } = sol;
      if (A !== null && G !== null) S = A + G;
      if (A !== null) { out.A = A; out.T = A; }
      if (G !== null) { out.G = G; out.C = G; }
      if (G !== null && A === null) out.diffHP = G + 2;
      if (sol.ratio !== null && A === null && G === null) {
        out.pctAT = sol.ratio * 100;
        out.pctGC = (1 - sol.ratio) * 100;
      }
      if (S !== null && S > 0) {
        const N = 2 * S;
        const codon = S / 3;
        const pep = Math.max(0, codon - 1);
        const P2 = Math.max(0, N - 2);
        const P1 = Math.max(0, S - 1);
        Object.assign(out, {
          N, N2: S, L: S * 0.34, massDNA: N * 345, P2, P1, diffNP: Math.max(0, N - P2), h2oDNA: P2,
          mRNA: S, codon, AA: codon, pep, h2oPep: pep, tRNA: codon, massProt: codon * ak, massRNA: S * 345, turns: N / 20
        });
        if (A !== null && G !== null) {
          const H = 2 * A + 3 * G;
          Object.assign(out, {
            H, diffHP: Math.abs(H - P2), diffHP1: Math.abs(H - P1), diffH_Pep: Math.abs(H - pep),
            purine: A + G, pyrim: A + G, pctAT: (2 * A / N) * 100, pctGC: (2 * G / N) * 100
          });
        }
      }
      return out;
    }

    // ---- "Qanday hisoblandi?" — har bir natija uchun formula va son qo'yilgan hisob ----
    function howLines(out, ak) {
      const f = (x) => fmt(x, 3);
      const o = out, hasAG = o.A !== undefined && o.G !== undefined;
      const lines = [];
      const add = (id, label, text) => { if (o[id] !== undefined && !given.has(id)) lines.push([label, text]); };
      add('A', 'A', L('A = T (komplementarlik: A faqat T bilan juftlashadi)', 'A = T (комплементарность)', 'A = T (complementarity)') + ' → ' + f(o.A));
      add('G', 'G', L('G = C (G faqat C bilan juftlashadi)', 'G = C', 'G = C') + ' → ' + f(o.G));
      add('N', 'N', hasAG ? 'N = 2·(A + G) = 2·(' + f(o.A) + ' + ' + f(o.G) + ') = ' + f(o.N) : L('kiritilgan ma’lumotdan teskari hisoblab topildi: N = 2·(A + G)', 'найдено обратным расчётом: N = 2·(A + G)', 'found by reverse calculation: N = 2·(A + G)'));
      add('N2', 'N/2', 'N / 2 = ' + f(o.N) + ' / 2 = ' + f(o.N2) + L(' (bitta zanjirdagi nukleotidlar)', ' (нуклеотидов в одной цепи)', ' (nucleotides in one strand)'));
      add('L', 'L', 'L = (N/2)·0,34 = ' + f(o.N2) + '·0,34 = ' + f(o.L) + ' nm');
      add('massDNA', 'M(DNK)', 'M = N·345 = ' + f(o.N) + '·345 = ' + f(o.massDNA) + ' Da');
      add('H', 'H', 'H = 2·A + 3·G = 2·' + f(o.A) + ' + 3·' + f(o.G) + ' = ' + f(o.H));
      add('P2', 'F', 'F = N − 2 = ' + f(o.N) + ' − 2 = ' + f(o.P2));
      add('P1', 'F₁', 'F₁ = N/2 − 1 = ' + f(o.N2) + ' − 1 = ' + f(o.P1));
      add('diffHP', '|H − F|', hasAG ? '|H − F| = |' + f(o.H) + ' − ' + f(o.P2) + '| = ' + f(o.diffHP) + L('  (aslida H − F = G + 2)', '  (на деле H − F = G + 2)', '  (in fact H − F = G + 2)') : 'H − F = G + 2 = ' + f(o.G) + ' + 2 = ' + f(o.diffHP));
      add('diffHP1', '|H − F₁|', '|H − F₁| = |' + f(o.H) + ' − ' + f(o.P1) + '| = ' + f(o.diffHP1));
      add('diffNP', 'N − F', 'N − F = N − (N − 2) = 2');
      add('diffH_Pep', 'H − peptid', '|H − peptid| = |' + f(o.H) + ' − ' + f(o.pep) + '| = ' + f(o.diffH_Pep));
      add('purine', 'A + G', 'A + G = ' + f(o.A) + ' + ' + f(o.G) + ' = ' + f(o.purine) + L(' (purinlar)', ' (пурины)', ' (purines)'));
      add('pyrim', 'T + C', 'T + C = ' + f(o.A) + ' + ' + f(o.G) + ' = ' + f(o.pyrim) + L(' (pirimidinlar; T = A, C = G bo‘lgani uchun A + G ga teng)', ' (пиримидины; равно A + G)', ' (pyrimidines; equals A + G)'));
      add('h2oDNA', 'H₂O (DNK)', L('har bir fosfodiefir bog‘ hosil bo‘lganda 1 molekula suv ajraladi → F = ', 'на каждую фосфодиэфирную связь 1 H₂O → F = ', 'one H₂O per phosphodiester bond → F = ') + f(o.h2oDNA));
      add('mRNA', 'i-RNK', L('i-RNK DNKning bitta zanjiridan nusxa olinadi: N/2 = ', 'и-РНК копируется с одной цепи: N/2 = ', 'mRNA copies one strand: N/2 = ') + f(o.mRNA));
      add('codon', 'Kodonlar', L('3 nukleotid = 1 kodon: (N/2)/3 = ', '3 нуклеотида = 1 кодон: (N/2)/3 = ', '3 nucleotides = 1 codon: (N/2)/3 = ') + f(o.codon));
      add('AA', 'Aminokislota', L('1 kodon = 1 aminokislota → ', '1 кодон = 1 аминокислота → ', '1 codon = 1 amino acid → ') + f(o.AA));
      add('pep', 'Peptid bog‘', L('peptid bog‘ = aminokislotalar − 1 = ', 'пептидных связей = аминокислот − 1 = ', 'peptide bonds = amino acids − 1 = ') + f(o.AA) + ' − 1 = ' + f(o.pep));
      add('h2oPep', 'H₂O (oqsil)', L('har bir peptid bog‘ hosil bo‘lganda 1 suv ajraladi → ', 'на каждую пептидную связь 1 H₂O → ', 'one H₂O per peptide bond → ') + f(o.h2oPep));
      add('tRNA', 't-RNK', L('har bir kodonga 1 ta t-RNK keladi → ', 'на каждый кодон приходит 1 т-РНК → ', 'one tRNA per codon → ') + f(o.tRNA));
      add('massProt', 'M(oqsil)', 'M = AK·' + ak + ' = ' + f(o.AA) + '·' + ak + ' = ' + f(o.massProt) + ' Da');
      add('massRNA', 'M(i-RNK)', 'M = (N/2)·345 = ' + f(o.mRNA) + '·345 = ' + f(o.massRNA) + ' Da');
      add('turns', 'O‘ramlar', L('1 o‘ramda 10 juft = 20 nukleotid: N/20 = ', 'в 1 витке 10 пар = 20 нуклеотидов: N/20 = ', '1 turn = 10 pairs = 20 nucleotides: N/20 = ') + f(o.turns));
      add('pctAT', 'A + T %', hasAG ? '(A + T)/N·100 = ' + f(o.A + o.A) + '/' + f(o.N) + '·100 = ' + f(o.pctAT) + '%' : L('A + T ulushi = 100% − G + C ulushi', 'доля A + T = 100% − доля G + C', 'A + T share = 100% − G + C share'));
      add('pctGC', 'G + C %', hasAG ? '(G + C)/N·100 = ' + f(o.G + o.G) + '/' + f(o.N) + '·100 = ' + f(o.pctGC) + '%' : L('G + C ulushi = 100% − A + T ulushi', 'доля G + C = 100% − доля A + T', 'G + C share = 100% − A + T share'));
      return lines;
    }

    function labelOf(id) { const fd = fields.find((x) => x.id === id); return fd ? fd.label : id; }
    function shortLabel(id) { return id; }

    function refreshHow() {
      if (!howBox || howBox.classList.contains('hidden')) return;
      const ak = parseFloat(akSel.value) || 110;
      const lines = howLines(lastOut, ak);
      howBox.innerHTML = lines.length
        ? lines.map((ln) => `<div class="calc-how-row"><strong>${ln[0]}:</strong> ${ln[1]}</div>`).join('')
        : `<div class="hint-mini">${L('Hozircha hisoblangan natija yo‘q.', 'Пока нет вычисленных результатов.', 'No computed results yet.')}</div>`;
    }

    function recompute() {
      const ak = parseFloat(akSel.value) || 110;
      // 1) Hisoblangan (foydalanuvchi kiritmagan) maydonlarni tozalash — kiritilganlar joyida qoladi
      fields.forEach((f) => {
        if (given.has(f.id)) return;
        const el = inputOf(f.id);
        if (el) { el.value = ''; el.classList.remove('computed-highlight'); }
      });
      fields.forEach((f) => { const el = inputOf(f.id); if (el) el.classList.toggle('user-given', given.has(f.id)); });
      if (given.size === 0) { lastOut = {}; statusEl.innerHTML = ''; statusEl.className = 'calc-status hidden'; refreshHow(); return; }

      const sol = solveGiven(ak);
      const out = deriveOutputs(sol, ak);
      lastOut = out;
      fields.forEach((f) => {
        if (given.has(f.id)) return;
        if (Object.prototype.hasOwnProperty.call(out, f.id)) setVal(f.id, out[f.id]);
      });

      const names = Array.from(given.keys()).join(', ');
      if (sol.conflicts.length) {
        const bad = sol.conflicts.filter((x) => fields.some((f) => f.id === x)).join(', ');
        statusEl.className = 'calc-status warn';
        statusEl.innerHTML = '⚠️ ' + L('Kiritilgan ko‘rsatkichlar bir-biriga zid: ', 'Введённые показатели противоречат друг другу: ', 'The entered metrics contradict each other: ') + (bad || names) + '. ' + L('Qiymatlarni tekshiring.', 'Проверьте значения.', 'Please check the values.');
      } else {
        const solved = sol.A !== null && sol.G !== null;
        statusEl.className = 'calc-status ok';
        statusEl.innerHTML = '✅ ' + L('Kiritilgan: ', 'Введено: ', 'Entered: ') + '<strong>' + names + '</strong> — ' + (solved
          ? L('hammasi birga hisobga olindi.', 'учтены все вместе.', 'all used together.')
          : L('yana bir ko‘rsatkich kiritsangiz, ko‘proq natija chiqadi.', 'введите ещё один показатель — результатов станет больше.', 'enter one more metric to get more results.'));
      }
      refreshHow();
    }

    function setVal(id, num) {
      const el = inputOf(id);
      if (!el) return;
      if (num === null || num === undefined || !isFinite(num) || num < 0) { el.value = ''; el.classList.remove('computed-highlight'); return; }
      el.value = fmt(num, 3);
      el.classList.add('computed-highlight');
    }

    fields.forEach((f) => {
      const inp = inputOf(f.id);
      if (!inp) return;
      inp.addEventListener('input', () => {
        const raw = String(inp.value || '').trim();
        const val = parseFloat(raw);
        if (raw === '' || isNaN(val) || val < 0) given.delete(f.id);
        else given.set(f.id, val);
        inp.classList.remove('computed-highlight');
        recompute();
      });
    });

    akSel.addEventListener('change', recompute);

    container.querySelector('#btnClearDNA').addEventListener('click', () => {
      given.clear();
      fields.forEach((f) => { const el = inputOf(f.id); if (el) { el.value = ''; el.classList.remove('computed-highlight', 'user-given'); } });
      recompute();
    });

    howBtn.addEventListener('click', () => {
      howBox.classList.toggle('hidden');
      howBtn.textContent = howBox.classList.contains('hidden')
        ? '📖 ' + L('Qanday hisoblandi? (yechim yo‘li)', 'Как посчитано? (ход решения)', 'How was it calculated? (steps)')
        : '🔽 ' + L('Yechim yo‘lini yopish', 'Скрыть ход решения', 'Hide the steps');
      refreshHow();
    });

    // Sequence analysis
    const seqInp = container.querySelector('#dnaSeqInput');
    const seqOut = container.querySelector('#dnaSeqOutput');

    function analyzeSequence() {
      const raw = (seqInp.value || '').toUpperCase().replace(/S/g, 'C').replace(/[^ATGC]/g, '');
      if (!raw) {
        seqOut.innerHTML = `<div class="warn-banner">${tr('invalidInputWarn', activeLang)}</div>`;
        return;
      }
      const compMap = { A: 'T', T: 'A', G: 'C', C: 'G' };
      const rnaMap = { A: 'U', T: 'A', G: 'C', C: 'G' };
      const antiMap = { A: 'U', U: 'A', G: 'C', C: 'G' };

      const compDNA = raw.split('').map(b => compMap[b]).join('');
      const mrna = raw.split('').map(b => rnaMap[b]).join('');
      const trna = mrna.split('').map(b => antiMap[b]).join('');

      const codons = [];
      const aas = [];
      for (let i = 0; i + 2 < mrna.length; i += 3) {
        const c = mrna.slice(i, i + 3);
        codons.push(c);
        aas.push(CODON_TABLE[c] || '?');
      }

      seqOut.innerHTML = `
        <div class="seq-res-item"><strong>5' → 3' DNK:</strong> <code>${raw}</code></div>
        <div class="seq-res-item"><strong>3' → 5' Komplementar DNK:</strong> <code>${compDNA}</code></div>
        <div class="seq-res-item"><strong>i-RNK (Transkripsiya):</strong> <code>${mrna}</code></div>
        <div class="seq-res-item"><strong>t-RNK Antikodonlar:</strong> <code>${trna}</code></div>
        <div class="seq-res-item"><strong>Kodonlar (${codons.length}):</strong> <code>${codons.join(' - ') || '—'}</code></div>
        <div class="seq-res-item"><strong>Aminokislotalar:</strong> <b>${aas.join(' → ') || '—'}</b></div>
      `;
    }

    container.querySelector('#btnAnalyzeSeq').addEventListener('click', analyzeSequence);
    container.querySelector('#btnSampleSeq').addEventListener('click', () => {
      seqInp.value = 'TACGGCATGTTCGAAATC';
      analyzeSequence();
    });
  }

  global.renderDNAModule = renderDNAModule;
})(typeof window !== 'undefined' ? window : this);
