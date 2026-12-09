// ============================================================================
// BIOHELIX V8.0 — DNK, RNK VA OQSIL KALKULYATORI (dna_calc.js)
// 1. 23 ko'rsatkichli universal sonli kalkulyator (A, T, G, C, N, L, Massa, V, F, |V-F|, i-RNK, Kodon, AK, Peptid)
// 2. Harfli zanjir tahlili (Komplementar DNK, i-RNK, t-RNK antikodonlari, 64 kodonli oqsil sintezi, nuqtaviy mutatsiya)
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

    const fields = [
      { id: 'A', label: tr('dna_f_A', activeLang), ph: '300' },
      { id: 'T', label: tr('dna_f_T', activeLang), ph: '300' },
      { id: 'G', label: tr('dna_f_G', activeLang), ph: '200' },
      { id: 'C', label: tr('dna_f_C', activeLang), ph: '200' },
      { id: 'N', label: tr('dna_f_N', activeLang), ph: '1000' },
      { id: 'N2', label: tr('dna_f_N2', activeLang), ph: '500' },
      { id: 'L', label: tr('dna_f_L', activeLang), ph: '170' },
      { id: 'massDNA', label: tr('dna_f_massDNA', activeLang), ph: '345000' },
      { id: 'H', label: tr('dna_f_H', activeLang), ph: '1200' },
      { id: 'P2', label: tr('dna_f_P2', activeLang), ph: '998' },
      { id: 'P1', label: tr('dna_f_P1', activeLang), ph: '499' },
      { id: 'diffHP', label: tr('dna_f_diffHP', activeLang), ph: '202' },
      { id: 'mRNA', label: tr('dna_f_mRNA', activeLang), ph: '500' },
      { id: 'codon', label: tr('dna_f_codon', activeLang), ph: '166' },
      { id: 'AA', label: tr('dna_f_AA', activeLang), ph: '166' },
      { id: 'pep', label: tr('dna_f_pep', activeLang), ph: '165' },
      { id: 'massProt', label: activeLang === 'ru' ? 'Масса белка (Da)' : (activeLang === 'en' ? 'Protein mass (Da)' : 'Oqsil massasi (Da)'), ph: '18260' },
      { id: 'h2oPep', label: activeLang === 'ru' ? 'Выделено H₂O при трансляции (моль)' : (activeLang === 'en' ? 'H₂O released in translation' : 'Peptid bog‘larda ajralgan H₂O'), ph: '165' },
      { id: 'tRNA', label: activeLang === 'ru' ? 'Число молекул т-РНК' : (activeLang === 'en' ? 'tRNA molecules count' : 't-RNK molekulalari soni'), ph: '166' },
      { id: 'turns', label: activeLang === 'ru' ? 'Число витков спирали ДНК' : (activeLang === 'en' ? 'DNA double-helix turns' : 'DNK qo‘sh spirali o‘ramlari soni'), ph: '50' },
      { id: 'pctAT', label: activeLang === 'ru' ? 'Доля A + T (%)' : (activeLang === 'en' ? 'A + T share (%)' : 'A + T ulushi (%)'), ph: '60' },
      { id: 'pctGC', label: activeLang === 'ru' ? 'Доля G + C (%)' : (activeLang === 'en' ? 'G + C share (%)' : 'G + C ulushi (%)'), ph: '40' },
      { id: 'massRNA', label: activeLang === 'ru' ? 'Масса и-РНК (Da)' : (activeLang === 'en' ? 'mRNA mass (Da)' : 'i-RNK massasi (Da)'), ph: '172500' }
    ];

    container.innerHTML = `
      <div class="subtab-bar">
        <button type="button" class="subtab-btn active" id="dnaTabNumBtn">${tr('dna_tabNum', activeLang)}</button>
        <button type="button" class="subtab-btn" id="dnaTabSeqBtn">${tr('dna_tabSeq', activeLang)}</button>
      </div>

      <div id="dnaPaneNum">
        <div class="card-panel">
          <div class="info-strip-row" style="flex-wrap:wrap; gap:6px;">
            <span class="hint-mini">${tr('dna_hint', activeLang)}</span>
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
            <label>${activeLang === 'ru' ? 'Матричная (смысловая) цепь ДНК (A, T, G, C):' : (activeLang === 'en' ? 'Template DNA strand (A, T, G, C):' : 'DNK zanjiri (A, T, G, S/C harflarini kiriting):')}</label>
            <input id="dnaSeqInput" type="text" class="bio-input" value="TACGGCATGTTCGAAATC" placeholder="TACGGCATGTTCGAAATC" />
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
    let lastEditedId = null;

    function solveFrom(sourceId, rawVal) {
      const val = parseFloat(rawVal);
      if (isNaN(val) || val < 0) {
        if (rawVal === '') {
          fields.forEach(f => {
            const el = container.querySelector('#dna_' + f.id);
            el.value = '';
            el.classList.remove('computed-highlight');
          });
        }
        return;
      }

      const akMass = parseFloat(akSel.value) || 110;
      let N = null;
      let A = null, T = null, G = null, C = null;

      const curA = parseFloat(container.querySelector('#dna_A').value);
      const curT = parseFloat(container.querySelector('#dna_T').value);
      const curG = parseFloat(container.querySelector('#dna_G').value);
      const curC = parseFloat(container.querySelector('#dna_C').value);

      if (sourceId === 'A' || sourceId === 'T') {
        A = T = val;
        if (!isNaN(curG) && sourceId !== 'G') { G = C = curG; N = 2 * (A + G); }
        else if (!isNaN(curC) && sourceId !== 'C') { G = C = curC; N = 2 * (A + G); }
      } else if (sourceId === 'G' || sourceId === 'C') {
        G = C = val;
        if (!isNaN(curA) && sourceId !== 'A') { A = T = curA; N = 2 * (A + G); }
        else if (!isNaN(curT) && sourceId !== 'T') { A = T = curT; N = 2 * (A + G); }
      } else if (sourceId === 'N') {
        N = val;
      } else if (sourceId === 'N2' || sourceId === 'mRNA') {
        N = val * 2;
      } else if (sourceId === 'L') {
        N = (val / 0.34) * 2;
      } else if (sourceId === 'massDNA') {
        N = val / 345;
      } else if (sourceId === 'P2') {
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
      } else if (sourceId === 'pctAT') {
        const at = Math.max(0, Math.min(100, val));
        setVal('pctGC', 100 - at, sourceId);
        return;
      } else if (sourceId === 'pctGC') {
        const gc = Math.max(0, Math.min(100, val));
        setVal('pctAT', 100 - gc, sourceId);
        return;
      } else if (sourceId === 'H') {
        // H = 2A + 3G; if A or G is known, solve exact pair
        if (!isNaN(curA) && curA >= 0) {
          A = T = curA;
          G = C = Math.max(0, (val - 2 * A) / 3);
          N = 2 * (A + G);
        } else if (!isNaN(curG) && curG >= 0) {
          G = C = curG;
          A = T = Math.max(0, (val - 3 * G) / 2);
          N = 2 * (A + G);
        }
      } else if (sourceId === 'diffHP') {
        // |H - F| = |(2A+3G) - (2A+2G-2)| = G + 2 (when H >= F) => G = val - 2
        if (val >= 2) {
          G = C = val - 2;
          if (!isNaN(curA)) { A = T = curA; N = 2 * (A + G); }
        }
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
        out.N = N;
        out.N2 = n2;
        out.L = n2 * 0.34;
        out.massDNA = N * 345;
        out.P2 = Math.max(0, N - 2);
        out.P1 = Math.max(0, n2 - 1);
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
          out.diffHP = Math.abs(H - out.P2);
          out.pctAT = ((A + T) / N) * 100;
          out.pctGC = ((G + C) / N) * 100;
        }
      }

      fields.forEach(f => {
        if (f.id === sourceId) {
          container.querySelector('#dna_' + f.id).classList.remove('computed-highlight');
          return;
        }
        if (Object.prototype.hasOwnProperty.call(out, f.id)) {
          setVal(f.id, out[f.id], sourceId);
        }
      });
    }

    function setVal(id, num, sourceId) {
      if (id === sourceId) return;
      const el = container.querySelector('#dna_' + id);
      if (!el) return;
      el.value = fmt(num, 2);
      el.classList.add('computed-highlight');
    }

    fields.forEach(f => {
      const inp = container.querySelector('#dna_' + f.id);
      inp.addEventListener('input', () => {
        lastEditedId = f.id;
        solveFrom(f.id, inp.value);
      });
    });

    akSel.addEventListener('change', () => {
      if (lastEditedId) {
        const el = container.querySelector('#dna_' + lastEditedId);
        if (el && el.value !== '') solveFrom(lastEditedId, el.value);
      }
    });

    container.querySelector('#btnClearDNA').addEventListener('click', () => {
      lastEditedId = null;
      fields.forEach(f => {
        const el = container.querySelector('#dna_' + f.id);
        el.value = '';
        el.classList.remove('computed-highlight');
      });
    });

    // Sequence Analyzer
    const seqInput = container.querySelector('#dnaSeqInput');
    const seqOut = container.querySelector('#dnaSeqOutput');

    function analyzeSequence() {
      const clean = (seqInput.value || '').toUpperCase().replace(/S/g, 'C').replace(/[^ATGC]/g, '');
      if (!clean) {
        seqOut.innerHTML = `<div class="warn-banner">${tr('invalidInputWarn', activeLang)}</div>`;
        return;
      }
      const compMap = { A: 'T', T: 'A', G: 'C', C: 'G' };
      const rnaMap = { A: 'U', T: 'A', G: 'C', C: 'G' };
      const trnaMap = { A: 'U', U: 'A', G: 'C', C: 'G' };

      const compDNA = clean.split('').map(b => compMap[b]).join('');
      const mRNA = clean.split('').map(b => rnaMap[b]).join('');
      const codons = [];
      const anticodons = [];
      const aminos = [];

      for (let i = 0; i + 2 < mRNA.length; i += 3) {
        const cod = mRNA.slice(i, i + 3);
        codons.push(cod);
        anticodons.push(cod.split('').map(b => trnaMap[b]).join(''));
        const aa = CODON_TABLE[cod] || '?';
        aminos.push(aa);
        if (aa === 'STOP') break;
      }

      const countA = (clean.match(/A/g) || []).length + (compDNA.match(/A/g) || []).length;
      const countG = (clean.match(/G/g) || []).length + (compDNA.match(/G/g) || []).length;
      const hbonds = 2 * countA + 3 * countG;

      seqOut.innerHTML = `
        <div class="seq-res-item"><strong>1. DNK (5'→3'):</strong> <code>${clean}</code> (${clean.length} nukleotid)</div>
        <div class="seq-res-item"><strong>2. Komplementar DNK (3'→5'):</strong> <code>${compDNA}</code></div>
        <div class="seq-res-item"><strong>3. i-RNK (Transkripsiya):</strong> <code>${codons.join(' - ') || mRNA}</code></div>
        <div class="seq-res-item"><strong>4. t-RNK antikodonlari:</strong> <code>${anticodons.join(' - ') || '—'}</code></div>
        <div class="seq-res-item" style="background:#ECFDF5; border-left:4px solid #0D7A5F;">
          <strong>5. Polipeptid (Oqsil zanjiri):</strong> <b>${aminos.join(' — ') || '—'}</b>
        </div>
        <div class="seq-res-item">
          <strong>6. Bog‘lar (2 zanjir):</strong> Vodorod (V) = <b>${hbonds}</b> | Fosfodiefir (F) = <b>${Math.max(0, clean.length * 2 - 2)}</b>
        </div>
      `;
    }

    container.querySelector('#btnAnalyzeSeq').addEventListener('click', analyzeSequence);
    container.querySelector('#btnSampleSeq').addEventListener('click', () => {
      seqInput.value = 'TACGGCATGTTCGAAATC';
      analyzeSequence();
    });
    analyzeSequence();
  }

  global.renderDNAModule = renderDNAModule;
})(typeof window !== 'undefined' ? window : this);
