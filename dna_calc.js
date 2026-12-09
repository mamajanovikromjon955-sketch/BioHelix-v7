// ============================================================================
// BIOHELIX V8.0 — DNK, RNK VA OQSIL KALKULYATORI (dna_calc.js)
// 1. Ko'rsatkichlar bo'sh holatda boshlanadi; bitta ko'rsatkich yozilsa,
//    hisoblash mumkin bo'lgan barcha ko'rsatkichlar avtomatik chiqadi.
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
            <span class="hint-mini">${L('Istalgan bitta ko‘rsatkichni kiriting — hisoblanadigan ko‘rsatkichlar avtomatik chiqadi.', 'Введите любой один показатель — вычисляемые показатели появятся автоматически.', 'Enter any single metric — all derivable metrics will populate automatically.')}</span>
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

    function clearComputedMarks(exceptId = null) {
      fields.forEach(f => {
        if (f.id === exceptId) return;
        const el = container.querySelector('#dna_' + f.id);
        if (el) {
          el.value = '';
          el.classList.remove('computed-highlight');
        }
      });
    }

    function setVal(id, num, sourceId) {
      if (id === sourceId) return;
      const el = container.querySelector('#dna_' + id);
      if (!el) return;
      if (num === null || num === undefined || !isFinite(num) || num < 0) {
        el.value = '';
        el.classList.remove('computed-highlight');
        return;
      }
      el.value = fmt(num, 3);
      el.classList.add('computed-highlight');
    }

    function solveFrom(sourceId, rawVal) {
      const trimmed = String(rawVal || '').trim();
      if (trimmed === '') {
        clearComputedMarks(null);
        return;
      }
      const val = parseFloat(trimmed);
      if (isNaN(val) || val < 0) {
        clearComputedMarks(sourceId);
        return;
      }

      const akMass = parseFloat(akSel.value) || 110;
      let N = null;
      let A = null, T = null, G = null, C = null;

      // Also check if user entered a second complementary base if only one base was entered first
      const curA = parseFloat(container.querySelector('#dna_A').value);
      const curT = parseFloat(container.querySelector('#dna_T').value);
      const curG = parseFloat(container.querySelector('#dna_G').value);
      const curC = parseFloat(container.querySelector('#dna_C').value);

      if (sourceId === 'A' || sourceId === 'T') {
        A = T = val;
        if (sourceId !== 'G' && !isNaN(curG) && curG >= 0) { G = C = curG; N = 2 * (A + G); }
        else if (sourceId !== 'C' && !isNaN(curC) && curC >= 0) { G = C = curC; N = 2 * (A + G); }
      } else if (sourceId === 'G' || sourceId === 'C') {
        G = C = val;
        if (sourceId !== 'A' && !isNaN(curA) && curA >= 0) { A = T = curA; N = 2 * (A + G); }
        else if (sourceId !== 'T' && !isNaN(curT) && curT >= 0) { A = T = curT; N = 2 * (A + G); }
      } else if (sourceId === 'N') {
        N = val;
      } else if (sourceId === 'N2' || sourceId === 'mRNA' || sourceId === 'purine' || sourceId === 'pyrim') {
        N = val * 2;
      } else if (sourceId === 'L') {
        N = (val / 0.34) * 2;
      } else if (sourceId === 'massDNA') {
        N = val / 345;
      } else if (sourceId === 'P2' || sourceId === 'h2oDNA') {
        N = val + 2;
      } else if (sourceId === 'P1') {
        N = (val + 1) * 2;
      } else if (sourceId === 'codon' || sourceId === 'AA' || sourceId === 'tRNA') {
        N = val * 6;
      } else if (sourceId === 'pep' || sourceId === 'h2oPep') {
        N = (val + 1) * 6;
      } else if (sourceId === 'massProt') {
        N = (val / akMass) * 6;
      } else if (sourceId === 'turns') {
        N = val * 20;
      } else if (sourceId === 'massRNA') {
        N = (val / 345) * 2;
      } else if (sourceId === 'diffHP') {
        // |V - F| = |(2A + 3G) - (N - 2)| = G + 2 (when V >= F) => G = val - 2
        if (val >= 2) {
          G = C = val - 2;
        }
      } else if (sourceId === 'diffNP') {
        // N - F = N - (N - 2) = 2 (constant structural invariant for double-stranded DNA)
        clearComputedMarks(sourceId);
        setVal('diffNP', 2, sourceId);
        return;
      } else if (sourceId === 'pctAT') {
        const at = Math.max(0, Math.min(100, val));
        clearComputedMarks(sourceId);
        setVal('pctGC', 100 - at, sourceId);
        return;
      } else if (sourceId === 'pctGC') {
        const gc = Math.max(0, Math.min(100, val));
        clearComputedMarks(sourceId);
        setVal('pctAT', 100 - gc, sourceId);
        return;
      }

      if (A !== null && N !== null && G === null) {
        G = C = Math.max(0, (N - 2 * A) / 2);
      }
      if (G !== null && N !== null && A === null) {
        A = T = Math.max(0, (N - 2 * G) / 2);
      }

      const out = {};
      if (A !== null) { out.A = A; out.T = T; }
      if (G !== null) { out.G = G; out.C = C; }

      if (N !== null && N > 0) {
        const n2 = N / 2;
        const mRNA = n2;
        const codon = mRNA / 3;
        const AA = codon;
        const pep = Math.max(0, AA - 1);
        const P2 = Math.max(0, N - 2);
        const P1 = Math.max(0, n2 - 1);

        out.N = N;
        out.N2 = n2;
        out.L = n2 * 0.34;
        out.massDNA = N * 345;
        out.P2 = P2;
        out.P1 = P1;
        out.diffNP = Math.max(0, N - P2);
        out.h2oDNA = P2;
        out.mRNA = mRNA;
        out.codon = codon;
        out.AA = AA;
        out.pep = pep;
        out.h2oPep = pep;
        out.tRNA = codon;
        out.massProt = AA * akMass;
        out.massRNA = mRNA * 345;
        out.turns = N / 20;

        if (A !== null && G !== null) {
          const H = 2 * A + 3 * G;
          out.H = H;
          out.diffHP = Math.abs(H - P2);
          out.diffHP1 = Math.abs(H - P1);
          out.diffH_Pep = Math.abs(H - pep);
          out.purine = A + G;
          out.pyrim = T + C;
          out.pctAT = ((A + T) / N) * 100;
          out.pctGC = ((G + C) / N) * 100;
        }
      }

      clearComputedMarks(sourceId);
      fields.forEach(f => {
        if (f.id === sourceId) return;
        if (Object.prototype.hasOwnProperty.call(out, f.id)) {
          setVal(f.id, out[f.id], sourceId);
        }
      });
    }

    fields.forEach(f => {
      const inp = container.querySelector('#dna_' + f.id);
      if (!inp) return;
      inp.addEventListener('input', () => {
        solveFrom(f.id, inp.value);
      });
    });

    akSel.addEventListener('change', () => {
      const activeInp = fields.map(f => container.querySelector('#dna_' + f.id)).find(el => el && el.value.trim() !== '' && !el.classList.contains('computed-highlight'));
      if (activeInp) {
        const id = activeInp.id.replace('dna_', '');
        solveFrom(id, activeInp.value);
      }
    });

    container.querySelector('#btnClearDNA').addEventListener('click', () => {
      fields.forEach(f => {
        const el = container.querySelector('#dna_' + f.id);
        if (el) {
          el.value = '';
          el.classList.remove('computed-highlight');
        }
      });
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
