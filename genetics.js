// ============================================================================
// BIOHELIX V8.0 — CHUQURLASHTIRILGAN GENETIKA MODULI (genetics.js)
// 1. Universal Pennet katagi (1, 2, 3 belgili 8x8, Jinsiy X/Y, Avlod N, Filtr)
// 2. Birikkan irsiylanish / Krossingover (2/3 gen, Sis/Trans, 6 ko'rsatkich)
// 3. Qon guruhlari AB0 + Rh (Ota-ona -> Farzand va Teskari qidiruv)
// 4. Epistaz, Komplementarlik va Polimeriya (8 ta shablon + rangli 4x4 jadval)
// 5. Xardi-Vaynberg qonuni (3 bosqichli kiritish + to'liq tahlil jadvali)
// 100% UZ / EN / RU sinxron (i18n.js -> t() funksiyasi bilan)
// ============================================================================

(function () {
  'use strict';

  function tr(key, lang) {
    if (typeof window !== 'undefined' && typeof window.t === 'function') {
      return window.t(key, lang);
    }
    return key;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatSuper(geno) {
    return escapeHtml(geno).replace(/\^([A-Za-z0-9+\-]+)/g, '<sup>$1</sup>');
  }

  // Normalize superscripts like XᴴXʰ -> X^HX^h for internal parsing, and restore for display
  const SUPER_TO_CARET = {
    'ᴴ': '^H', 'ʰ': '^h', 'ᴰ': '^D', 'ᵈ': '^d',
    'ᴬ': '^A', 'ᴮ': '^B', '⁺': '^+', '⁻': '^-'
  };
  const CARET_TO_SUPER = {
    '^H': 'ᴴ', '^h': 'ʰ', '^D': 'ᴰ', '^d': 'ᵈ',
    '^A': 'ᴬ', '^B': 'ᴮ', '^+': '⁺', '^-': '⁻'
  };

  function normalizeGenotypeInput(raw) {
    let s = (raw || '').trim().replace(/\s+/g, '');
    Object.keys(SUPER_TO_CARET).forEach(ch => {
      s = s.split(ch).join(SUPER_TO_CARET[ch]);
    });
    return s;
  }

  function prettifyGenotype(internal) {
    let s = internal;
    Object.keys(CARET_TO_SUPER).forEach(k => {
      s = s.split(k).join(CARET_TO_SUPER[k]);
    });
    return s;
  }

  // Parse autosomal (Aa, AaBb, AaBbCc) or sex-linked (X^HX^h, X^hY, X^HX^hAa) genotypes into allele pairs
  function parseGenotypeLoci(rawInput) {
    const s = normalizeGenotypeInput(rawInput);
    if (!s) return [];

    const tokens = [];
    let i = 0;
    while (i < s.length) {
      if ((s[i] === 'X' || s[i] === 'Y') && i + 1 < s.length && s[i + 1] === '^') {
        let tok = s[i] + '^';
        i += 2;
        while (i < s.length && /[A-Za-z0-9+\-]/.test(s[i])) {
          tok += s[i];
          i++;
        }
        tokens.push(tok);
      } else if (s[i] === 'Y') {
        tokens.push('Y');
        i++;
      } else if (/[A-Za-z]/.test(s[i])) {
        let tok = s[i];
        i++;
        if (i < s.length && s[i] === '^') {
          tok += '^';
          i++;
          while (i < s.length && /[A-Za-z0-9+\-]/.test(s[i])) {
            tok += s[i];
            i++;
          }
        }
        tokens.push(tok);
      } else {
        i++;
      }
    }

    const loci = [];
    for (let j = 0; j + 1 < tokens.length; j += 2) {
      loci.push([tokens[j], tokens[j + 1]]);
    }
    return loci;
  }

  function generateGametesFromLoci(loci) {
    if (!loci || loci.length === 0) return [];
    let results = [''];
    for (let i = 0; i < loci.length; i++) {
      const [a1, a2] = loci[i];
      const next = [];
      for (const prefix of results) {
        next.push(prefix + a1);
        next.push(prefix + a2);
      }
      results = next;
    }
    // Unique gametes while preserving biological order
    const seen = new Set();
    const unique = [];
    for (const g of results) {
      if (!seen.has(g)) {
        seen.add(g);
        unique.push(g);
      }
    }
    return unique;
  }

  function splitGameteTokens(gamete) {
    const tokens = [];
    let i = 0;
    while (i < gamete.length) {
      if ((gamete[i] === 'X' || gamete[i] === 'Y') && i + 1 < gamete.length && gamete[i + 1] === '^') {
        let tok = gamete[i] + '^';
        i += 2;
        while (i < gamete.length && /[A-Za-z0-9+\-]/.test(gamete[i])) {
          tok += gamete[i];
          i++;
        }
        tokens.push(tok);
      } else if (gamete[i] === 'Y') {
        tokens.push('Y');
        i++;
      } else {
        let tok = gamete[i];
        i++;
        if (i < gamete.length && gamete[i] === '^') {
          tok += '^';
          i++;
          while (i < gamete.length && /[A-Za-z0-9+\-]/.test(gamete[i])) {
            tok += gamete[i];
            i++;
          }
        }
        tokens.push(tok);
      }
    }
    return tokens;
  }

  function combineTwoGametes(gF, gM) {
    const tF = splitGameteTokens(gF);
    const tM = splitGameteTokens(gM);
    const len = Math.min(tF.length, tM.length);
    let child = '';
    for (let i = 0; i < len; i++) {
      const a = tF[i];
      const b = tM[i];
      // Canonical ordering: X before Y; dominant uppercase before recessive lowercase
      if (a === 'Y' && b.startsWith('X')) {
        child += b + a;
      } else if (b === 'Y' && a.startsWith('X')) {
        child += a + b;
      } else if (a.startsWith('X^') && b.startsWith('X^')) {
        const supA = a.slice(2);
        const supB = b.slice(2);
        if (supA === supA.toLowerCase() && supB === supB.toUpperCase() && supA !== supB) {
          child += b + a;
        } else {
          child += a + b;
        }
      } else {
        const isAUpper = a[0] === a[0].toUpperCase() && a[0] !== a[0].toLowerCase();
        const isBUpper = b[0] === b[0].toUpperCase() && b[0] !== b[0].toLowerCase();
        if (!isAUpper && isBUpper) {
          child += b + a;
        } else {
          child += a + b;
        }
      }
    }
    return child;
  }

  function getPhenotypeLabel(internalGeno, lang) {
    const tokens = splitGameteTokens(internalGeno);
    const parts = [];
    for (let i = 0; i + 1 < tokens.length; i += 2) {
      const a = tokens[i];
      const b = tokens[i + 1];
      if (a.startsWith('X') || b.startsWith('X') || a === 'Y' || b === 'Y') {
        const isMale = (a === 'Y' || b === 'Y');
        const sexStr = isMale ? (lang === 'ru' ? '♂' : (lang === 'en' ? '♂' : '♂')) : '♀';
        const hasDom = (a.includes('^') && a.split('^')[1] === a.split('^')[1].toUpperCase()) ||
                       (b.includes('^') && b.split('^')[1] === b.split('^')[1].toUpperCase());
        const domAllele = a.includes('^') ? a.split('^')[1].toUpperCase() : (b.includes('^') ? b.split('^')[1].toUpperCase() : 'H');
        parts.push(hasDom ? `${sexStr} ${domAllele}_` : `${sexStr} ${domAllele.toLowerCase()}`);
      } else {
        const letter = a[0];
        const hasDom = (a[0] === a[0].toUpperCase()) || (b[0] === b[0].toUpperCase());
        parts.push(hasDom ? `${letter.toUpperCase()}_` : `${letter.toLowerCase()}${letter.toLowerCase()}`);
      }
    }
    return parts.join(' ');
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) {
      const tmp = b;
      b = a % b;
      a = tmp;
    }
    return a || 1;
  }

  function gcdArray(arr) {
    return arr.reduce((acc, v) => gcd(acc, v));
  }

  // Helper: Render a visual Punnett square grid for any gamete arrays gF & gM
  function buildPunnettTableHtml(gF, gM, filterNorm, lang) {
    if (!gF || !gM || !gF.length || !gM.length) return '';
    let html = `<div class="punnett-scroll-box" style="overflow-x:auto; margin-top:10px;">
      <table class="punnett-grid-table" style="width:100%; border-collapse:collapse; text-align:center; font-size:12px;">
        <thead>
          <tr>
            <th style="background:#0D7A5F; color:#fff; padding:6px;">♀ \\ ♂</th>`;
    for (const gm of gM) {
      html += `<th style="background:#0D7A5F; color:#fff; padding:6px;">${formatSuper(prettifyGenotype(gm))}</th>`;
    }
    html += `</tr></thead><tbody>`;

    for (const gf of gF) {
      html += `<tr><th style="background:#E6F4F0; color:#0D7A5F; padding:6px; font-weight:700;">${formatSuper(prettifyGenotype(gf))}</th>`;
      for (const gm of gM) {
        const childInternal = combineTwoGametes(gf, gm);
        const childPretty = prettifyGenotype(childInternal);
        const pheno = getPhenotypeLabel(childInternal, lang);
        const isMatch = filterNorm && (childInternal.toLowerCase() === filterNorm.toLowerCase());
        const isRec = childInternal === childInternal.toLowerCase();
        let cellStyle = isRec
          ? 'background:#FEF3C7; color:#92400E; border:1px solid #CBD5E1; padding:5px;'
          : 'background:#FFFFFF; color:#1E293B; border:1px solid #CBD5E1; padding:5px;';
        if (isMatch) {
          cellStyle = 'background:#0D7A5F; color:#FFFFFF; font-weight:700; border:2px solid #064E3B; padding:5px;';
        }
        html += `<td style="${cellStyle}">${formatSuper(childPretty)}<div style="font-size:10px; opacity:0.8;">${formatSuper(pheno)}</div></td>`;
      }
      html += `</tr>`;
    }
    html += `</tbody></table></div>`;
    return html;
  }

  // ==========================================================================
  // 1. UNIVERSAL PUNNETT SQUARE (1, 2, 3 TRAITS + OPTIONAL SEX CHROMOSOMES)
  // ==========================================================================
  function initPunnettModule(pane, lang) {
    const sexLabel = lang === 'ru'
      ? 'Сцепленные с полом гены (необязательно, напр. XᴴXʰ / XʰY):'
      : (lang === 'en'
        ? 'Sex-linked genes (optional, e.g. XᴴXʰ / XʰY):'
        : 'Jinsga birikkan genlar (ixtiyoriy, masalan: XᴴXʰ / XʰY):');

    pane.innerHTML = `
      <div class="landscape-hint-bar">${tr('gen_landscapeTip', lang)}</div>
      <div class="gen-form-grid">
        <div class="col-field-row">
          <label>${tr('gen_traitCount', lang)}</label>
          <select id="punTraitMode" class="bio-input">
            <option value="1">${tr('gen_trait1', lang)}</option>
            <option value="2" selected>${tr('gen_trait2', lang)}</option>
            <option value="3">${tr('gen_trait3', lang)}</option>
            <option value="sex">${tr('gen_sexMode', lang)}</option>
          </select>
        </div>
        <div class="gen-parents-row">
          <div class="col-field-row">
            <label>${tr('gen_p1', lang)}</label>
            <input type="text" id="punP1" class="bio-input" value="AaBb" placeholder="AaBb" />
          </div>
          <div class="col-field-row">
            <label>${tr('gen_p2', lang)}</label>
            <input type="text" id="punP2" class="bio-input" value="AaBb" placeholder="AaBb" />
          </div>
        </div>
        <div class="gen-parents-row">
          <div class="col-field-row">
            <label>♀ ${sexLabel}</label>
            <input type="text" id="punSexP1" class="bio-input" value="" placeholder="XᴴXʰ (ixtiyoriy)" />
          </div>
          <div class="col-field-row">
            <label>♂ ${sexLabel}</label>
            <input type="text" id="punSexP2" class="bio-input" value="" placeholder="XʰY (ixtiyoriy)" />
          </div>
        </div>
        <div class="gen-parents-row">
          <div class="col-field-row">
            <label>${tr('gen_offspringN', lang)}</label>
            <input type="number" id="punOffspringN" class="bio-input" min="1" placeholder="" />
          </div>
          <div class="col-field-row">
            <label>${tr('gen_filterGeno', lang)}</label>
            <input type="text" id="punFilterGeno" class="bio-input" placeholder="" />
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button id="btnSolvePunnett" class="primary-action-btn" style="flex:1;">${tr('solveBtn', lang)}</button>
          <button id="btnClearPunnett" class="clear-mini-btn">${tr('clearBtn', lang)}</button>
        </div>
      </div>
      <div id="punResultBox" class="seq-results" style="margin-top:12px;"></div>
    `;

    const modeSel = pane.querySelector('#punTraitMode');
    const p1Inp = pane.querySelector('#punP1');
    const p2Inp = pane.querySelector('#punP2');
    const sex1Inp = pane.querySelector('#punSexP1');
    const sex2Inp = pane.querySelector('#punSexP2');
    const nInp = pane.querySelector('#punOffspringN');
    const filterInp = pane.querySelector('#punFilterGeno');
    const resBox = pane.querySelector('#punResultBox');

    modeSel.addEventListener('change', () => {
      const m = modeSel.value;
      if (m === '1') {
        p1Inp.value = 'Aa';
        p2Inp.value = 'Aa';
        sex1Inp.value = '';
        sex2Inp.value = '';
      } else if (m === '2') {
        p1Inp.value = 'AaBb';
        p2Inp.value = 'AaBb';
        sex1Inp.value = '';
        sex2Inp.value = '';
      } else if (m === '3') {
        p1Inp.value = 'AaBbCc';
        p2Inp.value = 'AaBbCc';
        sex1Inp.value = '';
        sex2Inp.value = '';
      } else if (m === 'sex') {
        p1Inp.value = '';
        p2Inp.value = '';
        sex1Inp.value = 'XᴴXʰ';
        sex2Inp.value = 'XʰY';
      }
      solvePunnett();
    });

    function solvePunnett() {
      const comb1 = `${(p1Inp.value || '').trim()}${(sex1Inp.value || '').trim()}`;
      const comb2 = `${(p2Inp.value || '').trim()}${(sex2Inp.value || '').trim()}`;
      const loci1 = parseGenotypeLoci(comb1);
      const loci2 = parseGenotypeLoci(comb2);
      if (loci1.length === 0 || loci2.length === 0 || loci1.length !== loci2.length) {
        resBox.innerHTML = `<div class="warn-banner">${tr('invalidInputWarn', lang)}</div>`;
        return;
      }

      const gF = generateGametesFromLoci(loci1);
      const gM = generateGametesFromLoci(loci2);
      const totalCells = gF.length * gM.length;
      const totalN = parseFloat(nInp.value);
      const hasN = !isNaN(totalN) && totalN > 0;

      const filterNorm = normalizeGenotypeInput(filterInp.value);
      const genoCounts = {};
      const phenoCounts = {};
      let filteredMatchCount = 0;

      for (const gf of gF) {
        for (const gm of gM) {
          const childInternal = combineTwoGametes(gf, gm);
          const childPretty = prettifyGenotype(childInternal);
          const pheno = getPhenotypeLabel(childInternal, lang);
          genoCounts[childPretty] = (genoCounts[childPretty] || 0) + 1;
          phenoCounts[pheno] = (phenoCounts[pheno] || 0) + 1;
          if (filterNorm && (childInternal.toLowerCase() === filterNorm.toLowerCase())) {
            filteredMatchCount++;
          }
        }
      }

      const tableHtml = buildPunnettTableHtml(gF, gM, filterNorm, lang);

      const gVals = Object.values(genoCounts);
      const gDiv = gcdArray(gVals);
      const genoRatioStr = Object.entries(genoCounts)
        .map(([k, v]) => `${prettifyGenotype(k)} (${v / gDiv})`)
        .join(' : ');

      const pVals = Object.values(phenoCounts);
      const pDiv = gcdArray(pVals);
      const phenoRatioStr = Object.entries(phenoCounts)
        .map(([k, v]) => `${k} (${v / pDiv})`)
        .join(' : ');

      let filterBanner = '';
      if (filterNorm) {
        const pct = ((filteredMatchCount / totalCells) * 100).toFixed(2);
        const estN = hasN ? ` | N = ${((filteredMatchCount / totalCells) * totalN).toFixed(1)}` : '';
        filterBanner = `
          <div class="seq-res-item" style="border-left:4px solid #0D7A5F; background:#ECFDF5;">
            <strong>${tr('gen_filteredCount', lang)}</strong> <code>${formatSuper(prettifyGenotype(filterNorm))}</code> →
            <b>${filteredMatchCount} / ${totalCells}</b> (${pct}%${estN})
          </div>`;
      }

      let statsTable = `
        <div style="overflow-x:auto; margin-top:10px;">
          <table class="punnett-grid-table" style="width:100%; border-collapse:collapse; font-size:12px;">
            <thead>
              <tr style="background:#1E293B; color:#fff;">
                <th style="padding:6px; text-align:left;">${tr('tbl_genotype', lang)}</th>
                <th style="padding:6px; text-align:left;">${tr('tbl_phenotype', lang)}</th>
                <th style="padding:6px; text-align:center;">${tr('tbl_ratio', lang)}</th>
                <th style="padding:6px; text-align:center;">${tr('tbl_percent', lang)}</th>
                ${hasN ? `<th style="padding:6px; text-align:center;">${tr('tbl_count', lang)}</th>` : ''}
              </tr>
            </thead>
            <tbody>`;

      Object.entries(genoCounts).forEach(([gKey, cnt]) => {
        const pct = ((cnt / totalCells) * 100).toFixed(2);
        const expN = hasN ? ((cnt / totalCells) * totalN).toFixed(1) : '';
        const ph = getPhenotypeLabel(normalizeGenotypeInput(gKey), lang);
        const isHighlighted = filterNorm && normalizeGenotypeInput(gKey).toLowerCase() === filterNorm.toLowerCase();
        statsTable += `
          <tr style="${isHighlighted ? 'background:#D1FAE5; font-weight:700;' : 'background:#fff;'} border-bottom:1px solid #E2E8F0;">
            <td style="padding:5px 6px;">${formatSuper(gKey)}</td>
            <td style="padding:5px 6px;">${formatSuper(ph)}</td>
            <td style="padding:5px 6px; text-align:center;">${cnt}/${totalCells}</td>
            <td style="padding:5px 6px; text-align:center;">${pct}%</td>
            ${hasN ? `<td style="padding:5px 6px; text-align:center; color:#0D7A5F; font-weight:700;">${expN}</td>` : ''}
          </tr>`;
      });
      statsTable += `</tbody></table></div>`;

      resBox.innerHTML = `
        <div class="seq-res-item"><strong>${tr('gen_gametesF', lang)}</strong> ${gF.map(x => formatSuper(prettifyGenotype(x))).join(', ')}</div>
        <div class="seq-res-item"><strong>${tr('gen_gametesM', lang)}</strong> ${gM.map(x => formatSuper(prettifyGenotype(x))).join(', ')}</div>
        <div class="seq-res-item"><strong>${tr('gen_genoRatio', lang)}</strong> ${formatSuper(genoRatioStr)}</div>
        <div class="seq-res-item"><strong>${tr('gen_phenoRatio', lang)}</strong> ${formatSuper(phenoRatioStr)}</div>
        ${filterBanner}
        ${tableHtml}
        ${statsTable}
      `;
    }

    pane.querySelector('#btnSolvePunnett').addEventListener('click', solvePunnett);
    [p1Inp, p2Inp, sex1Inp, sex2Inp, filterInp, nInp].forEach(el => el.addEventListener('input', solvePunnett));
    pane.querySelector('#btnClearPunnett').addEventListener('click', () => {
      nInp.value = '';
      filterInp.value = '';
      sex1Inp.value = '';
      sex2Inp.value = '';
      resBox.innerHTML = '';
    });

    solvePunnett();
  }

  // ==========================================================================
  // 2. LINKED GENES / CROSSING-OVER + PUNNETT SQUARE
  // ==========================================================================
  function initCrossingOverModule(pane, lang) {
    pane.innerHTML = `
      <div class="gen-form-grid">
        <div class="gen-parents-row">
          <div class="col-field-row">
            <label>${tr('gen_linkGenes', lang)}</label>
            <select id="coGeneCount" class="bio-input">
              <option value="2" selected>${tr('gen_link2', lang)}</option>
              <option value="3">${tr('gen_link3', lang)}</option>
            </select>
          </div>
          <div class="col-field-row">
            <label>${tr('gen_cisTrans', lang)}</label>
            <select id="coCisTrans" class="bio-input">
              <option value="cis" selected>${tr('gen_cis', lang)}</option>
              <option value="trans">${tr('gen_trans', lang)}</option>
            </select>
          </div>
        </div>
        <div class="gen-parents-row">
          <div class="col-field-row">
            <label>♀ Genotip:</label>
            <input type="text" id="coGenoF" class="bio-input" value="AaBb" placeholder="AaBb" />
          </div>
          <div class="col-field-row">
            <label>♂ Genotip (analizator):</label>
            <input type="text" id="coGenoM" class="bio-input" value="aabb" placeholder="aabb" />
          </div>
        </div>
        <div class="gen-parents-row">
          <div class="col-field-row">
            <label>${tr('gen_coPercent', lang)}</label>
            <input type="number" id="coPctAB" class="bio-input" step="0.1" min="0" max="50" placeholder="" />
          </div>
          <div class="col-field-row" id="coDistBCWrap" style="display:none;">
            <label>${tr('gen_coDistBC', lang)}</label>
            <input type="number" id="coPctBC" class="bio-input" step="0.1" min="0" max="50" placeholder="" />
          </div>
        </div>
        <div class="gen-parents-row">
          <div class="col-field-row">
            <label>${tr('gen_coTotalN', lang)}</label>
            <input type="number" id="coTotalN" class="bio-input" min="1" placeholder="" />
          </div>
          <div class="col-field-row">
            <label>${tr('gen_coCrossN', lang)}</label>
            <input type="number" id="coCrossN" class="bio-input" min="0" placeholder="" />
          </div>
        </div>
        <div class="gen-parents-row">
          <div class="col-field-row">
            <label>${tr('gen_coNonCrossN', lang)}</label>
            <input type="number" id="coNonCrossN" class="bio-input" min="0" placeholder="" />
          </div>
          <div class="col-field-row">
            <label>${tr('gen_coRecN', lang)}</label>
            <input type="number" id="coRecN" class="bio-input" min="0" placeholder="" />
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button id="btnSolveCO" class="primary-action-btn" style="flex:1;">${tr('solveBtn', lang)}</button>
          <button id="btnSampleCO" class="clear-mini-btn">${tr('sampleBtn', lang)}</button>
          <button id="btnClearCO" class="clear-mini-btn">${tr('clearBtn', lang)}</button>
        </div>
      </div>
      <div id="coResultBox" class="seq-results" style="margin-top:12px;"></div>
    `;

    const geneSel = pane.querySelector('#coGeneCount');
    const cisSel = pane.querySelector('#coCisTrans');
    const distBCWrap = pane.querySelector('#coDistBCWrap');
    const genoFInp = pane.querySelector('#coGenoF');
    const genoMInp = pane.querySelector('#coGenoM');
    const inpPct = pane.querySelector('#coPctAB');
    const inpBC = pane.querySelector('#coPctBC');
    const inpN = pane.querySelector('#coTotalN');
    const inpCross = pane.querySelector('#coCrossN');
    const inpNonCross = pane.querySelector('#coNonCrossN');
    const inpRec = pane.querySelector('#coRecN');
    const resBox = pane.querySelector('#coResultBox');

    geneSel.addEventListener('change', () => {
      distBCWrap.style.display = geneSel.value === '3' ? 'flex' : 'none';
    });

    function solveCrossingOver() {
      const isCis = cisSel.value === 'cis';
      const is3 = geneSel.value === '3';

      let p = parseFloat(inpPct.value);
      let pBC = parseFloat(inpBC.value);
      let N = parseFloat(inpN.value);
      let C = parseFloat(inpCross.value);
      let NC = parseFloat(inpNonCross.value);
      let R = parseFloat(inpRec.value);

      const hasP = !isNaN(p) && p >= 0 && p <= 50;
      const hasBC = !isNaN(pBC) && pBC >= 0 && pBC <= 50;
      const hasN = !isNaN(N) && N > 0;
      const hasC = !isNaN(C) && C >= 0;
      const hasNC = !isNaN(NC) && NC >= 0;
      const hasR = !isNaN(R) && R >= 0;

      let solvedP = hasP ? p : null;
      let solvedN = hasN ? N : null;
      let solvedC = hasC ? C : null;
      let solvedNC = hasNC ? NC : null;
      let solvedR = hasR ? R : null;

      if (solvedC !== null && solvedNC !== null && solvedN === null) solvedN = solvedC + solvedNC;
      if (solvedN !== null && solvedC !== null && solvedNC === null) solvedNC = solvedN - solvedC;
      if (solvedN !== null && solvedNC !== null && solvedC === null) solvedC = solvedN - solvedNC;
      if (solvedP !== null && solvedN !== null) {
        if (solvedC === null) solvedC = (solvedP / 100) * solvedN;
        if (solvedNC === null) solvedNC = solvedN - solvedC;
      }
      if (solvedP === null && solvedC !== null && solvedN !== null && solvedN > 0) solvedP = (solvedC / solvedN) * 100;
      if (solvedP === null && solvedNC !== null && solvedN !== null && solvedN > 0) solvedP = ((solvedN - solvedNC) / solvedN) * 100;
      if (solvedP !== null && solvedC !== null && solvedN === null && solvedP > 0) {
        solvedN = (solvedC * 100) / solvedP;
        solvedNC = solvedN - solvedC;
      }
      if (solvedP !== null && solvedNC !== null && solvedN === null && solvedP < 100) {
        solvedN = (solvedNC * 100) / (100 - solvedP);
        solvedC = solvedN - solvedNC;
      }
      if (solvedR !== null) {
        if (solvedP !== null && solvedN === null) {
          const frac = isCis ? (100 - solvedP) / 200 : solvedP / 200;
          if (frac > 0) {
            solvedN = solvedR / frac;
            solvedC = (solvedP / 100) * solvedN;
            solvedNC = solvedN - solvedC;
          }
        } else if (solvedN !== null && solvedP === null) {
          const frac = solvedR / solvedN;
          solvedP = isCis ? (100 - 200 * frac) : (200 * frac);
          solvedC = (solvedP / 100) * solvedN;
          solvedNC = solvedN - solvedC;
        }
      }
      if (solvedP !== null && solvedN !== null && solvedR === null) {
        const frac = isCis ? (100 - solvedP) / 200 : solvedP / 200;
        solvedR = frac * solvedN;
      }

      if (solvedP === null && solvedN === null && solvedC === null && solvedNC === null && solvedR === null) {
        resBox.innerHTML = `<div class="warn-banner">${tr('invalidInputWarn', lang)}</div>`;
        return;
      }

      const pVal = solvedP !== null ? solvedP : 20;
      const nonCrossPct = 100 - pVal;
      const eachParentPct = (nonCrossPct / 2).toFixed(2);
      const eachCrossPct = (pVal / 2).toFixed(2);

      const gameteBreakdown = isCis
        ? `AB = ${eachParentPct}%, ab = ${eachParentPct}% (Nokrossover) | Ab = ${eachCrossPct}%, aB = ${eachCrossPct}% (Krossover)`
        : `Ab = ${eachParentPct}%, aB = ${eachParentPct}% (Nokrossover) | AB = ${eachCrossPct}%, ab = ${eachCrossPct}% (Krossover)`;

      let mapHtml = '';
      if (is3) {
        const dAB = pVal;
        const dBC = hasBC ? pBC : 10;
        const dAC = +(dAB + dBC).toFixed(2);
        const doubleCO = +((dAB / 100) * (dBC / 100) * 100).toFixed(3);
        mapHtml = `<div class="seq-res-item" style="background:#EFF6FF; border-left:4px solid #2563EB;"><strong>🧬 A — B — C: A–B = ${dAB.toFixed(1)} cM, B–C = ${dBC.toFixed(1)} cM, A–C = ${dAC} cM | Qo‘sh krossingover ≈ ${doubleCO}%</strong></div>`;
      }

      const lociF = parseGenotypeLoci(genoFInp.value || 'AaBb');
      const lociM = parseGenotypeLoci(genoMInp.value || 'aabb');
      const gF = generateGametesFromLoci(lociF);
      const gM = generateGametesFromLoci(lociM);
      const punnettHtml = buildPunnettTableHtml(gF, gM, '', lang);

      resBox.innerHTML = `
        ${mapHtml}
        <table class="punnett-grid-table" style="width:100%; border-collapse:collapse; font-size:12.5px;">
          <thead>
            <tr style="background:#0D7A5F; color:#fff;">
              <th style="padding:6px; text-align:left;">${tr('tbl_param', lang)}</th>
              <th style="padding:6px; text-align:right;">${tr('tbl_value', lang)}</th>
            </tr>
          </thead>
          <tbody>
            <tr style="background:#fff; border-bottom:1px solid #E2E8F0;">
              <td style="padding:6px;">${tr('gen_coPercent', lang)}</td>
              <td style="padding:6px; text-align:right; font-weight:700; color:#0D7A5F;">${solvedP !== null ? solvedP.toFixed(2) + ' % (cM)' : '—'}</td>
            </tr>
            <tr style="background:#F8FAFC; border-bottom:1px solid #E2E8F0;">
              <td style="padding:6px;">${tr('gen_coTotalN', lang)}</td>
              <td style="padding:6px; text-align:right; font-weight:700;">${solvedN !== null ? Math.round(solvedN) : '—'}</td>
            </tr>
            <tr style="background:#fff; border-bottom:1px solid #E2E8F0;">
              <td style="padding:6px;">${tr('gen_coCrossN', lang)}</td>
              <td style="padding:6px; text-align:right; font-weight:700;">${solvedC !== null ? Math.round(solvedC) : '—'}</td>
            </tr>
            <tr style="background:#F8FAFC; border-bottom:1px solid #E2E8F0;">
              <td style="padding:6px;">${tr('gen_coNonCrossN', lang)}</td>
              <td style="padding:6px; text-align:right; font-weight:700;">${solvedNC !== null ? Math.round(solvedNC) : '—'}</td>
            </tr>
            <tr style="background:#fff;">
              <td style="padding:6px;">${tr('gen_coRecN', lang)}</td>
              <td style="padding:6px; text-align:right; font-weight:700; color:#B45309;">${solvedR !== null ? Math.round(solvedR) : '—'}</td>
            </tr>
          </tbody>
        </table>
        <div class="seq-res-item" style="margin-top:8px;">
          <strong>${tr('gen_coStepsTitle', lang)}</strong><br>
          • Gametalar: <b>${gameteBreakdown}</b>
        </div>
        ${punnettHtml}
      `;
    }

    pane.querySelector('#btnSolveCO').addEventListener('click', solveCrossingOver);
    pane.querySelector('#btnSampleCO').addEventListener('click', () => {
      inpPct.value = '20';
      inpBC.value = '12';
      inpN.value = '1000';
      inpCross.value = '';
      inpNonCross.value = '';
      inpRec.value = '';
      solveCrossingOver();
    });
    pane.querySelector('#btnClearCO').addEventListener('click', () => {
      [inpPct, inpBC, inpN, inpCross, inpNonCross, inpRec].forEach(el => { el.value = ''; });
      resBox.innerHTML = '';
    });
  }

  // ==========================================================================
  // 3. AB0 & OPTIONAL RHESUS BLOOD GROUPS + PUNNETT SQUARE
  // ==========================================================================
  function initBloodGroupModule(pane, lang) {
    const aboGenotypesByPheno = {
      'I': [['i', 'i']],
      'II': [['I^A', 'I^A'], ['I^A', 'i']],
      'III': [['I^B', 'I^B'], ['I^B', 'i']],
      'IV': [['I^A', 'I^B']]
    };

    const aboSpecificMap = {
      'ii': ['i', 'i'],
      'IAIA': ['I^A', 'I^A'],
      'IAi': ['I^A', 'i'],
      'IBIB': ['I^B', 'I^B'],
      'IBi': ['I^B', 'i'],
      'IAIB': ['I^A', 'I^B']
    };

    function getABOPheno(a, b) {
      const pair = [a, b].sort().join('');
      if (pair === 'ii') return 'I (0)';
      if (pair === 'I^AI^A' || pair === 'I^Ai') return 'II (A)';
      if (pair === 'I^BI^B' || pair === 'I^Bi') return 'III (B)';
      return 'IV (AB)';
    }

    function getABOGroupCode(a, b) {
      const pair = [a, b].sort().join('');
      if (pair === 'ii') return 'I';
      if (pair === 'I^AI^A' || pair === 'I^Ai') return 'II';
      if (pair === 'I^BI^B' || pair === 'I^Bi') return 'III';
      return 'IV';
    }

    const optRhLabel = lang === 'ru' ? 'Резус (необязательно)' : (lang === 'en' ? 'Rh factor (optional)' : 'Rezus omil (ixtiyoriy)');
    const noRhOptionText = lang === 'ru' ? 'Не указывать (только AB0)' : (lang === 'en' ? 'None (ABO only)' : 'Kiritilmasin (faqat AB0)');

    pane.innerHTML = `
      <div class="gen-form-grid">
        <div class="col-field-row">
          <select id="bloodDirMode" class="bio-input">
            <option value="forward" selected>${tr('gen_bloodModeForward', lang)}</option>
            <option value="reverse">${tr('gen_bloodModeReverse', lang)}</option>
          </select>
        </div>

        <div id="bloodForwardBox">
          <div class="gen-parents-row">
            <div class="col-field-row">
              <label>${tr('gen_bgP1', lang)}</label>
              <select id="bgM_abo" class="bio-input">
                <option value="ii">I (0) — ii</option>
                <option value="IAi" selected>II (A) — Iᴬi</option>
                <option value="IAIA">II (A) — IᴬIᴬ</option>
                <option value="IBi">III (B) — Iᴮi</option>
                <option value="IBIB">III (B) — IᴮIᴮ</option>
                <option value="IAIB">IV (AB) — IᴬIᴮ</option>
              </select>
            </div>
            <div class="col-field-row">
              <label>${tr('gen_bgP2', lang)}</label>
              <select id="bgF_abo" class="bio-input">
                <option value="ii">I (0) — ii</option>
                <option value="IAi">II (A) — Iᴬi</option>
                <option value="IAIA">II (A) — IᴬIᴬ</option>
                <option value="IBi" selected>III (B) — Iᴮi</option>
                <option value="IBIB">III (B) — IᴮIᴮ</option>
                <option value="IAIB">IV (AB) — IᴬIᴮ</option>
              </select>
            </div>
          </div>
          <div class="gen-parents-row" style="margin-top:8px;">
            <div class="col-field-row">
              <label>${tr('gen_rhP1', lang)} (${optRhLabel})</label>
              <select id="bgM_rh" class="bio-input">
                <option value="none" selected>${noRhOptionText}</option>
                <option value="dd">Rh− (dd)</option>
                <option value="Dd">Rh+ (Dd)</option>
                <option value="DD">Rh+ (DD)</option>
              </select>
            </div>
            <div class="col-field-row">
              <label>${tr('gen_rhP2', lang)} (${optRhLabel})</label>
              <select id="bgF_rh" class="bio-input">
                <option value="none" selected>${noRhOptionText}</option>
                <option value="dd">Rh− (dd)</option>
                <option value="Dd">Rh+ (Dd)</option>
                <option value="DD">Rh+ (DD)</option>
              </select>
            </div>
          </div>
        </div>

        <div id="bloodReverseBox" style="display:none;">
          <div class="gen-parents-row">
            <div class="col-field-row">
              <label>${tr('gen_childKnownGroup', lang)}</label>
              <select id="revChildABO" class="bio-input">
                <option value="I">I (0)</option>
                <option value="II">II (A)</option>
                <option value="III">III (B)</option>
                <option value="IV" selected>IV (AB)</option>
              </select>
            </div>
            <div class="col-field-row">
              <label>${tr('gen_childKnownRh', lang)} (${optRhLabel})</label>
              <select id="revChildRh" class="bio-input">
                <option value="none" selected>${noRhOptionText}</option>
                <option value="Rh+">Rh+</option>
                <option value="Rh-">Rh−</option>
              </select>
            </div>
          </div>
          <div class="gen-parents-row" style="margin-top:8px;">
            <div class="col-field-row">
              <label>${tr('gen_knownParent', lang)}</label>
              <select id="revKnownRole" class="bio-input">
                <option value="mother" selected>${tr('gen_parentMother', lang)}</option>
                <option value="father">${tr('gen_parentFather', lang)}</option>
              </select>
            </div>
            <div class="col-field-row">
              <label>${tr('gen_bgP1', lang)}</label>
              <select id="revKnownABO" class="bio-input">
                <option value="I">I (0)</option>
                <option value="II" selected>II (A)</option>
                <option value="III">III (B)</option>
                <option value="IV">IV (AB)</option>
              </select>
            </div>
          </div>
          <div class="col-field-row" style="margin-top:8px;">
            <label>${tr('gen_rhP1', lang)} (${optRhLabel})</label>
            <select id="revKnownRh" class="bio-input">
              <option value="none" selected>${noRhOptionText}</option>
              <option value="Rh-">Rh−</option>
              <option value="Rh+">Rh+</option>
            </select>
          </div>
        </div>

        <button id="btnSolveBlood" class="primary-action-btn">${tr('solveBtn', lang)}</button>
      </div>
      <div id="bloodResultBox" class="seq-results" style="margin-top:12px;"></div>
    `;

    const dirSel = pane.querySelector('#bloodDirMode');
    const fwdBox = pane.querySelector('#bloodForwardBox');
    const revBox = pane.querySelector('#bloodReverseBox');
    const resBox = pane.querySelector('#bloodResultBox');

    dirSel.addEventListener('change', () => {
      const isFwd = dirSel.value === 'forward';
      fwdBox.style.display = isFwd ? 'block' : 'none';
      revBox.style.display = isFwd ? 'none' : 'block';
      solveBlood();
    });

    function solveBlood() {
      if (dirSel.value === 'forward') {
        const mAlleles = aboSpecificMap[pane.querySelector('#bgM_abo').value];
        const fAlleles = aboSpecificMap[pane.querySelector('#bgF_abo').value];
        const rhMVal = pane.querySelector('#bgM_rh').value;
        const rhFVal = pane.querySelector('#bgF_rh').value;
        const useRh = (rhMVal !== 'none' && rhFVal !== 'none');

        const aboCounts = {};
        for (const a of mAlleles) {
          for (const b of fAlleles) {
            const ph = getABOPheno(a, b);
            aboCounts[ph] = (aboCounts[ph] || 0) + 1;
          }
        }

        const gF = mAlleles.map(a => useRh ? `${a}${rhMVal[0]}` : a);
        const gM = fAlleles.map(b => useRh ? `${b}${rhFVal[0]}` : b);

        let rows = '';
        if (!useRh) {
          Object.entries(aboCounts).forEach(([aboPh, cntA]) => {
            const prob = ((cntA / 4) * 100).toFixed(2);
            rows += `
              <tr style="background:#fff; border-bottom:1px solid #E2E8F0;">
                <td style="padding:6px; font-weight:700;">${formatSuper(aboPh)}</td>
                <td style="padding:6px; text-align:right; color:#0D7A5F; font-weight:700;">${prob}%</td>
              </tr>`;
          });
          resBox.innerHTML = `
            <table class="punnett-grid-table" style="width:100%; border-collapse:collapse; font-size:13px; margin-top:8px;">
              <thead>
                <tr style="background:#0D7A5F; color:#fff;">
                  <th style="padding:6px; text-align:left;">${tr('tbl_phenotype', lang)}</th>
                  <th style="padding:6px; text-align:right;">${tr('tbl_percent', lang)}</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
            ${buildPunnettTableHtml(mAlleles, fAlleles, '', lang)}
          `;
        } else {
          const mRh = rhMVal.split('');
          const fRh = rhFVal.split('');
          const rhCounts = { 'Rh+': 0, 'Rh−': 0 };
          for (const r1 of mRh) {
            for (const r2 of fRh) {
              if (r1 === 'D' || r2 === 'D') rhCounts['Rh+']++;
              else rhCounts['Rh−']++;
            }
          }
          const hasConflict = (rhMVal === 'dd' && rhFVal !== 'dd');
          const conflictHtml = hasConflict
            ? `<div class="warn-banner">${tr('gen_rhConflictWarn', lang)}</div>`
            : `<div class="seq-res-item" style="border-left:4px solid #0D7A5F;">${tr('gen_rhSafeMsg', lang)}</div>`;

          Object.entries(aboCounts).forEach(([aboPh, cntA]) => {
            Object.entries(rhCounts).forEach(([rhPh, cntR]) => {
              if (cntR === 0) return;
              const prob = ((cntA / 4) * (cntR / 4) * 100).toFixed(2);
              rows += `
                <tr style="background:#fff; border-bottom:1px solid #E2E8F0;">
                  <td style="padding:6px; font-weight:700;">${formatSuper(aboPh)} ${rhPh}</td>
                  <td style="padding:6px; text-align:right; color:#0D7A5F; font-weight:700;">${prob}%</td>
                </tr>`;
            });
          });

          resBox.innerHTML = `
            ${conflictHtml}
            <table class="punnett-grid-table" style="width:100%; border-collapse:collapse; font-size:13px; margin-top:8px;">
              <thead>
                <tr style="background:#0D7A5F; color:#fff;">
                  <th style="padding:6px; text-align:left;">${tr('tbl_phenotype', lang)}</th>
                  <th style="padding:6px; text-align:right;">${tr('tbl_percent', lang)}</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
            ${buildPunnettTableHtml(gF, gM, '', lang)}
          `;
        }
      } else {
        const childABO = pane.querySelector('#revChildABO').value;
        const childRh = pane.querySelector('#revChildRh').value;
        const knownABO = pane.querySelector('#revKnownABO').value;
        const knownRh = pane.querySelector('#revKnownRh').value;

        const allGroups = ['I', 'II', 'III', 'IV'];
        const groupDisplay = { 'I': 'I (0)', 'II': 'II (A)', 'III': 'III (B)', 'IV': 'IV (AB)' };
        const possibleABO = [];
        const impossibleABO = [];

        for (const candGroup of allGroups) {
          let canProduce = false;
          const matchingGenos = [];
          for (const gKnown of aboGenotypesByPheno[knownABO]) {
            for (const gCand of aboGenotypesByPheno[candGroup]) {
              for (const a of gKnown) {
                for (const b of gCand) {
                  if (getABOGroupCode(a, b) === childABO) {
                    canProduce = true;
                    const prettyCand = prettifyGenotype(gCand.join(''));
                    if (!matchingGenos.includes(prettyCand)) matchingGenos.push(prettyCand);
                  }
                }
              }
            }
          }
          if (canProduce) possibleABO.push(`${groupDisplay[candGroup]} [${matchingGenos.join(', ')}]`);
          else impossibleABO.push(groupDisplay[candGroup]);
        }

        let rhHtml = '';
        if (childRh !== 'none' && knownRh !== 'none') {
          const rhGenos = { 'Rh+': [['D', 'D'], ['D', 'd']], 'Rh-': [['d', 'd']], 'Rh−': [['d', 'd']] };
          const possibleRh = [];
          const impossibleRh = [];
          for (const candRh of ['Rh+', 'Rh−']) {
            let ok = false;
            for (const gK of rhGenos[knownRh]) {
              for (const gC of rhGenos[candRh]) {
                for (const r1 of gK) {
                  for (const r2 of gC) {
                    const resRh = (r1 === 'D' || r2 === 'D') ? 'Rh+' : 'Rh−';
                    if (resRh === childRh) ok = true;
                  }
                }
              }
            }
            if (ok) possibleRh.push(candRh);
            else impossibleRh.push(candRh);
          }
          rhHtml = `<br>• Rh (+): <b>${possibleRh.join(', ')}</b> | Rh (−): <b>${impossibleRh.join(', ')}</b>`;
        }

        resBox.innerHTML = `
          <div class="seq-res-item" style="background:#ECFDF5; border-left:4px solid #0D7A5F;">
            <strong>✅ ${tr('gen_possibleParentRes', lang)}</strong><br>
            • AB0: <b>${possibleABO.length ? formatSuper(possibleABO.join(' | ')) : '—'}</b>${rhHtml}
          </div>
          <div class="warn-banner" style="margin-top:8px;">
            <strong>⛔ ${tr('gen_impossibleParentRes', lang)}</strong><br>
            • AB0: <b>${impossibleABO.length ? impossibleABO.join(', ') : '—'}</b>
          </div>
        `;
      }
    }

    pane.querySelector('#btnSolveBlood').addEventListener('click', solveBlood);
    solveBlood();
  }

  // ==========================================================================
  // 4. EPISTASIS, COMPLEMENTARITY & POLYMERIA + GENOTYPE PUNNETT
  // ==========================================================================
  function initInteractionModule(pane, lang) {
    const templates = {
      '13:3': {
        labelKey: 'gen_tpl_13_3',
        note: {
          uz: 'Dominant ingibitor gen (I) ikkinchi gen (C) ta’sirini bo‘g‘adi. I_C_, I_cc va iicc — bir xil fenotip (13), faqat iiC_ — boshqa fenotip (3).',
          en: 'Dominant inhibitor allele (I) suppresses color gene (C).',
          ru: 'Доминантный ген-ингибитор (I) подавляет действие гена (C).'
        },
        classify: (A, B) => (!A && B)
          ? { idx: 1, name: 'iiC_ (3/16)', bg: '#DBEAFE', fg: '#1E40AF' }
          : { idx: 0, name: 'I_C_ / I_cc / iicc (13/16)', bg: '#FEF3C7', fg: '#92400E' }
      },
      '12:3:1': {
        labelKey: 'gen_tpl_12_3_1',
        note: {
          uz: 'Dominant epistaz: W geni rangni yashiradi (12), wwY_ — (3), wwyy — (1).',
          en: 'Dominant epistasis: W masks color (12), wwY_ (3), wwyy (1).',
          ru: 'Доминантный эпистаз: ген W подавляет окраску (12), wwY_ (3), wwyy (1).'
        },
        classify: (A, B) => {
          if (A) return { idx: 0, name: 'W_Y_ / W_yy (12/16)', bg: '#F1F5F9', fg: '#334155' };
          if (B) return { idx: 1, name: 'wwY_ (3/16)', bg: '#FEF08A', fg: '#854D0E' };
          return { idx: 2, name: 'wwyy (1/16)', bg: '#DCFCE7', fg: '#166534' };
        }
      },
      '9:3:4': {
        labelKey: 'gen_tpl_9_3_4',
        note: {
          uz: 'Retsessiv epistaz: aa gomozigota B genining namoyon bo‘lishini to‘sadi (aaB_ va aabb — 4/16).',
          en: 'Recessive epistasis: aa masks B (aaB_ and aabb = 4/16).',
          ru: 'Рецессивный эпистаз: гомозигота aa подавляет ген B (4/16).'
        },
        classify: (A, B) => {
          if (A && B) return { idx: 0, name: 'A_B_ (9/16)', bg: '#D1FAE5', fg: '#065F46' };
          if (A && !B) return { idx: 1, name: 'A_bb (3/16)', bg: '#E0E7FF', fg: '#3730A3' };
          return { idx: 2, name: 'aaB_ / aabb (4/16)', bg: '#FCE7F3', fg: '#9D174D' };
        }
      },
      '9:7': {
        labelKey: 'gen_tpl_9_7',
        note: {
          uz: 'Komplementarlik: ikkala dominant gen (A_B_) birga bo‘lsa belgi namoyon bo‘ladi (9:7).',
          en: 'Complementarity: A_B_ required (9:7).',
          ru: 'Комплементарность: нужны оба доминантных аллеля A_B_ (9:7).'
        },
        classify: (A, B) => (A && B)
          ? { idx: 0, name: 'A_B_ (9/16)', bg: '#F3E8FF', fg: '#6B21A8' }
          : { idx: 1, name: 'A_bb / aaB_ / aabb (7/16)', bg: '#F8FAFC', fg: '#475569' }
      },
      '9:6:1': {
        labelKey: 'gen_tpl_9_6_1',
        note: {
          uz: 'Komplementarlik: A_B_ (9), A_bb va aaB_ (6), aabb (1).',
          en: 'Complementarity: 9 : 6 : 1.',
          ru: 'Комплементарность: 9 : 6 : 1.'
        },
        classify: (A, B) => {
          if (A && B) return { idx: 0, name: 'A_B_ (9/16)', bg: '#FFEDD5', fg: '#9A3412' };
          if (A || B) return { idx: 1, name: 'A_bb / aaB_ (6/16)', bg: '#FEF9C3', fg: '#854D0E' };
          return { idx: 2, name: 'aabb (1/16)', bg: '#DCFCE7', fg: '#166534' };
        }
      },
      '15:1': {
        labelKey: 'gen_tpl_15_1',
        note: {
          uz: 'Polimeriya (15:1): kamida bitta dominant allel belgi beradi (15/16).',
          en: 'Polymeria (15:1).',
          ru: 'Полимерия (15:1).'
        },
        classify: (A, B) => (A || B)
          ? { idx: 0, name: 'A₁_ / A₂_ (15/16)', bg: '#CCFBF1', fg: '#115E59' }
          : { idx: 1, name: 'a₁a₁a₂a₂ (1/16)', bg: '#FEE2E2', fg: '#991B1B' }
      },
      '1:4:6:4:1': {
        labelKey: 'gen_tpl_1_4_6_4_1',
        note: {
          uz: 'Kumulyativ polimeriya: dominant allellar soniga qarab 1 : 4 : 6 : 4 : 1.',
          en: 'Cumulative polymeria: 1 : 4 : 6 : 4 : 1.',
          ru: 'Кумулятивная полимерия: 1 : 4 : 6 : 4 : 1.'
        },
        classify: (_A, _B, domCount) => {
          const palette = [
            { idx: 4, name: '0 dom (1/16)', bg: '#F8FAFC', fg: '#334155' },
            { idx: 3, name: '1 dom (4/16)', bg: '#FEF3C7', fg: '#92400E' },
            { idx: 2, name: '2 dom (6/16)', bg: '#FDE68A', fg: '#78350F' },
            { idx: 1, name: '3 dom (4/16)', bg: '#D97706', fg: '#FFFFFF' },
            { idx: 0, name: '4 dom (1/16)', bg: '#78350F', fg: '#FFFFFF' }
          ];
          return palette[domCount];
        }
      },
      '9:3:3:1': {
        labelKey: 'gen_tpl_9_3_3_1',
        note: {
          uz: 'Mendel III qonuni: 9 : 3 : 3 : 1.',
          en: 'Mendel 3rd Law: 9 : 3 : 3 : 1.',
          ru: 'III закон Менделя: 9 : 3 : 3 : 1.'
        },
        classify: (A, B) => {
          if (A && B) return { idx: 0, name: 'A_B_ (9/16)', bg: '#D1FAE5', fg: '#065F46' };
          if (A && !B) return { idx: 1, name: 'A_bb (3/16)', bg: '#DBEAFE', fg: '#1E40AF' };
          if (!A && B) return { idx: 2, name: 'aaB_ (3/16)', bg: '#FEF3C7', fg: '#92400E' };
          return { idx: 3, name: 'aabb (1/16)', bg: '#FEE2E2', fg: '#991B1B' };
        }
      }
    };

    const optionsHtml = Object.entries(templates)
      .map(([key, obj]) => `<option value="${key}">${tr(obj.labelKey, lang)}</option>`)
      .join('');

    pane.innerHTML = `
      <div class="gen-form-grid">
        <div class="col-field-row">
          <label>${tr('gen_interSelect', lang)}</label>
          <select id="interTplSel" class="bio-input">${optionsHtml}</select>
        </div>
        <div class="gen-parents-row">
          <div class="col-field-row">
            <label>♀ Genotip:</label>
            <input type="text" id="interGenoF" class="bio-input" value="AaBb" placeholder="AaBb" />
          </div>
          <div class="col-field-row">
            <label>♂ Genotip:</label>
            <input type="text" id="interGenoM" class="bio-input" value="AaBb" placeholder="AaBb" />
          </div>
        </div>
      </div>
      <div id="interResultBox" class="seq-results" style="margin-top:12px;"></div>
    `;

    const sel = pane.querySelector('#interTplSel');
    const gFInp = pane.querySelector('#interGenoF');
    const gMInp = pane.querySelector('#interGenoM');
    const resBox = pane.querySelector('#interResultBox');

    function renderTemplate() {
      const tpl = templates[sel.value];
      const loci1 = parseGenotypeLoci(gFInp.value || 'AaBb');
      const loci2 = parseGenotypeLoci(gMInp.value || 'AaBb');
      const gametesF = generateGametesFromLoci(loci1.length ? loci1 : parseGenotypeLoci('AaBb'));
      const gametesM = generateGametesFromLoci(loci2.length ? loci2 : parseGenotypeLoci('AaBb'));
      const noteText = tpl.note[lang] || tpl.note.uz;

      let gridHtml = `<div class="punnett-scroll-box" style="overflow-x:auto; margin-top:10px;">
        <table class="punnett-grid-table" style="width:100%; border-collapse:collapse; text-align:center; font-size:12px;">
          <thead>
            <tr>
              <th style="background:#0D7A5F; color:#fff; padding:6px;">♀ \\ ♂</th>
              ${gametesM.map(g => `<th style="background:#0D7A5F; color:#fff; padding:6px;">${prettifyGenotype(g)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>`;

      const summaryMap = {};
      const total = gametesF.length * gametesM.length;
      for (const gf of gametesF) {
        gridHtml += `<tr><th style="background:#E6F4F0; color:#0D7A5F; padding:6px;">${prettifyGenotype(gf)}</th>`;
        for (const gm of gametesM) {
          const geno = combineTwoGametes(gf, gm);
          const hasA = /[A-Z]/.test(geno.slice(0, 2));
          const hasB = /[A-Z]/.test(geno.slice(2, 4));
          const domCount = (geno.match(/[A-Z]/g) || []).length;
          const cls = tpl.classify(hasA, hasB, domCount);

          summaryMap[cls.name] = (summaryMap[cls.name] || 0) + 1;
          gridHtml += `<td style="background:${cls.bg}; color:${cls.fg}; border:1px solid #CBD5E1; padding:6px; font-weight:700;">
            ${prettifyGenotype(geno)}<div style="font-size:10px; font-weight:500;">${cls.name}</div>
          </td>`;
        }
        gridHtml += `</tr>`;
      }
      gridHtml += `</tbody></table></div>`;

      const ratioSummary = Object.entries(summaryMap)
        .map(([k, v]) => `${k}: <b>${v}/${total}</b> (${((v / total) * 100).toFixed(2)}%)`)
        .join(' &nbsp;|&nbsp; ');

      resBox.innerHTML = `
        <div class="seq-res-item" style="background:#F0FDF4; border-left:4px solid #0D7A5F;">
          <strong>${tr('gen_ruleNote', lang)}</strong> ${noteText}
        </div>
        <div class="seq-res-item" style="margin-top:6px;">
          <strong>${tr('gen_phenoRatio', lang)}</strong> ${ratioSummary}
        </div>
        ${gridHtml}
      `;
    }

    sel.addEventListener('change', renderTemplate);
    gFInp.addEventListener('input', renderTemplate);
    gMInp.addEventListener('input', renderTemplate);
    renderTemplate();
  }

  // ==========================================================================
  // 5. HARDY-WEINBERG LAW + GENOTYPE PUNNETT SQUARE
  // ==========================================================================
  function initHardyWeinbergModule(pane, lang) {
    pane.innerHTML = `
      <div class="gen-form-grid">
        <div class="col-field-row">
          <label>${tr('gen_hwMode', lang)}</label>
          <select id="hwStageSel" class="bio-input">
            <option value="1" selected>${tr('gen_hwStage1', lang)}</option>
            <option value="2">${tr('gen_hwStage2', lang)}</option>
            <option value="3">${tr('gen_hwStage3', lang)}</option>
          </select>
        </div>

        <div id="hwBox1" class="gen-parents-row">
          <div class="col-field-row">
            <label>${tr('gen_hwFreqP', lang)}</label>
            <input type="number" id="hwInpP" class="bio-input" step="0.01" min="0" max="1" placeholder="" />
          </div>
          <div class="col-field-row">
            <label>${tr('gen_hwFreqQ', lang)}</label>
            <input type="number" id="hwInpQ" class="bio-input" step="0.01" min="0" max="1" placeholder="" />
          </div>
        </div>

        <div id="hwBox2" class="gen-parents-row" style="display:none;">
          <div class="col-field-row">
            <label>AA (%):</label>
            <input type="number" id="hwPctAA" class="bio-input" step="0.1" min="0" max="100" placeholder="" />
          </div>
          <div class="col-field-row">
            <label>Aa (%):</label>
            <input type="number" id="hwPctAa" class="bio-input" step="0.1" min="0" max="100" placeholder="" />
          </div>
          <div class="col-field-row">
            <label>aa (%):</label>
            <input type="number" id="hwPctaa" class="bio-input" step="0.1" min="0" max="100" placeholder="" />
          </div>
        </div>

        <div id="hwBox3" class="gen-parents-row" style="display:none;">
          <div class="col-field-row">
            <label>${tr('gen_hwTotalN', lang)}</label>
            <input type="number" id="hwCountN" class="bio-input" min="1" placeholder="" />
          </div>
          <div class="col-field-row">
            <label>${tr('gen_hwRecCount', lang)}</label>
            <input type="number" id="hwCountaa" class="bio-input" min="0" placeholder="" />
          </div>
        </div>

        <div class="col-field-row" id="hwOptNWrap">
          <label>${tr('gen_hwTotalN', lang)}</label>
          <input type="number" id="hwOptN" class="bio-input" min="1" placeholder="" />
        </div>

        <div class="gen-parents-row">
          <div class="col-field-row">
            <label>Pennet uchun ♀ Genotip:</label>
            <input type="text" id="hwGenoF" class="bio-input" value="Aa" placeholder="Aa" />
          </div>
          <div class="col-field-row">
            <label>Pennet uchun ♂ Genotip:</label>
            <input type="text" id="hwGenoM" class="bio-input" value="Aa" placeholder="Aa" />
          </div>
        </div>

        <div style="display:flex; gap:8px;">
          <button id="btnSolveHW" class="primary-action-btn" style="flex:1;">${tr('solveBtn', lang)}</button>
          <button id="btnClearHW" class="clear-mini-btn">${tr('clearBtn', lang)}</button>
        </div>
      </div>
      <div id="hwResultBox" class="seq-results" style="margin-top:12px;"></div>
    `;

    const stageSel = pane.querySelector('#hwStageSel');
    const b1 = pane.querySelector('#hwBox1');
    const b2 = pane.querySelector('#hwBox2');
    const b3 = pane.querySelector('#hwBox3');
    const optNWrap = pane.querySelector('#hwOptNWrap');
    const hwGenoF = pane.querySelector('#hwGenoF');
    const hwGenoM = pane.querySelector('#hwGenoM');
    const resBox = pane.querySelector('#hwResultBox');

    stageSel.addEventListener('change', () => {
      const s = stageSel.value;
      b1.style.display = s === '1' ? 'flex' : 'none';
      b2.style.display = s === '2' ? 'flex' : 'none';
      b3.style.display = s === '3' ? 'flex' : 'none';
      optNWrap.style.display = s === '3' ? 'none' : 'flex';
    });

    function solveHW() {
      const stage = stageSel.value;
      let p = NaN;
      let q = NaN;
      let N = parseFloat(pane.querySelector('#hwOptN').value);
      if (isNaN(N) || N <= 0) N = 1000;

      if (stage === '1') {
        const valP = parseFloat(pane.querySelector('#hwInpP').value);
        const valQ = parseFloat(pane.querySelector('#hwInpQ').value);
        if (!isNaN(valP) && valP >= 0 && valP <= 1) {
          p = valP;
          q = +(1 - p).toFixed(6);
        } else if (!isNaN(valQ) && valQ >= 0 && valQ <= 1) {
          q = valQ;
          p = +(1 - q).toFixed(6);
        }
      } else if (stage === '2') {
        const pctAA = parseFloat(pane.querySelector('#hwPctAA').value);
        const pctAa = parseFloat(pane.querySelector('#hwPctAa').value);
        const pctaa = parseFloat(pane.querySelector('#hwPctaa').value);
        if (!isNaN(pctaa) && pctaa >= 0 && pctaa <= 100) {
          q = Math.sqrt(pctaa / 100);
          p = 1 - q;
        } else if (!isNaN(pctAA) && pctAA >= 0 && pctAA <= 100) {
          p = Math.sqrt(pctAA / 100);
          q = 1 - p;
        } else if (!isNaN(pctAa) && pctAa >= 0 && pctAa <= 50) {
          const disc = 1 - 4 * (pctAa / 200);
          if (disc >= 0) {
            p = (1 + Math.sqrt(disc)) / 2;
            q = 1 - p;
          }
        }
      } else if (stage === '3') {
        const totN = parseFloat(pane.querySelector('#hwCountN').value);
        const recN = parseFloat(pane.querySelector('#hwCountaa').value);
        if (!isNaN(totN) && totN > 0 && !isNaN(recN) && recN >= 0 && recN <= totN) {
          N = totN;
          q = Math.sqrt(recN / totN);
          p = 1 - q;
        }
      }

      const gF = generateGametesFromLoci(parseGenotypeLoci(hwGenoF.value || 'Aa'));
      const gM = generateGametesFromLoci(parseGenotypeLoci(hwGenoM.value || 'Aa'));
      const punnettHtml = buildPunnettTableHtml(gF, gM, '', lang);

      if (isNaN(p) || isNaN(q) || p < 0 || p > 1 || q < 0 || q > 1) {
        resBox.innerHTML = `<div class="warn-banner">${tr('invalidInputWarn', lang)}</div>${punnettHtml}`;
        return;
      }

      const fAA = p * p;
      const fAa = 2 * p * q;
      const faa = q * q;
      const domTotalPct = ((fAA + fAa) * 100).toFixed(2);

      resBox.innerHTML = `
        <div class="seq-res-item" style="background:#ECFDF5; border-left:4px solid #0D7A5F;">
          <strong>p + q = 1:</strong> p (A) = <b>${p.toFixed(4)}</b> (${(p * 100).toFixed(2)}%) &nbsp;|&nbsp;
          q (a) = <b>${q.toFixed(4)}</b> (${(q * 100).toFixed(2)}%)
        </div>
        <table class="punnett-grid-table" style="width:100%; border-collapse:collapse; font-size:12.5px; margin-top:8px;">
          <thead>
            <tr style="background:#0D7A5F; color:#fff;">
              <th style="padding:6px; text-align:left;">${tr('tbl_genotype', lang)}</th>
              <th style="padding:6px; text-align:center;">${tr('tbl_formula', lang)}</th>
              <th style="padding:6px; text-align:center;">${tr('tbl_percent', lang)}</th>
              <th style="padding:6px; text-align:right;">${tr('tbl_count', lang)} (N=${Math.round(N)})</th>
            </tr>
          </thead>
          <tbody>
            <tr style="background:#fff; border-bottom:1px solid #E2E8F0;">
              <td style="padding:6px; font-weight:700;">AA</td>
              <td style="padding:6px; text-align:center;">p² = ${fAA.toFixed(4)}</td>
              <td style="padding:6px; text-align:center;">${(fAA * 100).toFixed(2)}%</td>
              <td style="padding:6px; text-align:right; font-weight:700;">${Math.round(fAA * N)}</td>
            </tr>
            <tr style="background:#F8FAFC; border-bottom:1px solid #E2E8F0;">
              <td style="padding:6px; font-weight:700;">Aa</td>
              <td style="padding:6px; text-align:center;">2pq = ${fAa.toFixed(4)}</td>
              <td style="padding:6px; text-align:center;">${(fAa * 100).toFixed(2)}%</td>
              <td style="padding:6px; text-align:right; font-weight:700; color:#0D7A5F;">${Math.round(fAa * N)}</td>
            </tr>
            <tr style="background:#fff; border-bottom:1px solid #E2E8F0;">
              <td style="padding:6px; font-weight:700;">aa</td>
              <td style="padding:6px; text-align:center;">q² = ${faa.toFixed(4)}</td>
              <td style="padding:6px; text-align:center;">${(faa * 100).toFixed(2)}%</td>
              <td style="padding:6px; text-align:right; font-weight:700; color:#B45309;">${Math.round(faa * N)}</td>
            </tr>
            <tr style="background:#F0FDF4;">
              <td style="padding:6px; font-weight:700;">${tr('gen_hwDomCount', lang)}</td>
              <td style="padding:6px; text-align:center;">p² + 2pq</td>
              <td style="padding:6px; text-align:center; font-weight:700;">${domTotalPct}%</td>
              <td style="padding:6px; text-align:right; font-weight:700;">${Math.round((fAA + fAa) * N)}</td>
            </tr>
          </tbody>
        </table>
        ${punnettHtml}
      `;
    }

    pane.querySelector('#btnSolveHW').addEventListener('click', solveHW);
    [hwGenoF, hwGenoM].forEach(el => el.addEventListener('input', solveHW));
    pane.querySelector('#btnClearHW').addEventListener('click', () => {
      ['#hwInpP', '#hwInpQ', '#hwPctAA', '#hwPctAa', '#hwPctaa', '#hwCountN', '#hwCountaa', '#hwOptN'].forEach(id => {
        const el = pane.querySelector(id);
        if (el) el.value = '';
      });
      resBox.innerHTML = '';
    });
  }

  function renderGenetikaModule(container, lang) {
    if (!container) return;
    const activeLang = lang || (typeof window !== 'undefined' && window.BIOHELIX_LANG) || 'uz';

    container.innerHTML = `
      <div class="card-panel">
        <div class="gen-subtabs-scroll subtab-bar" style="display:flex; gap:6px; overflow-x:auto; padding-bottom:6px; margin-bottom:10px;">
          <button class="gen-tab-btn subtab-btn active" data-gtab="punnett">${tr('gen_tabPunnett', activeLang)}</button>
          <button class="gen-tab-btn subtab-btn" data-gtab="cross">${tr('gen_tabCross', activeLang)}</button>
          <button class="gen-tab-btn subtab-btn" data-gtab="blood">${tr('gen_tabBlood', activeLang)}</button>
          <button class="gen-tab-btn subtab-btn" data-gtab="inter">${tr('gen_tabInter', activeLang)}</button>
          <button class="gen-tab-btn subtab-btn" data-gtab="hw">${tr('gen_tabHW', activeLang)}</button>
        </div>

        <div id="gpane_punnett" class="gpane"></div>
        <div id="gpane_cross" class="gpane hidden"></div>
        <div id="gpane_blood" class="gpane hidden"></div>
        <div id="gpane_inter" class="gpane hidden"></div>
        <div id="gpane_hw" class="gpane hidden"></div>
      </div>
    `;

    const tabBtns = container.querySelectorAll('.gen-tab-btn');
    const panes = {
      punnett: container.querySelector('#gpane_punnett'),
      cross: container.querySelector('#gpane_cross'),
      blood: container.querySelector('#gpane_blood'),
      inter: container.querySelector('#gpane_inter'),
      hw: container.querySelector('#gpane_hw')
    };

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.gtab;
        tabBtns.forEach(b => b.classList.toggle('active', b === btn));
        Object.entries(panes).forEach(([k, el]) => {
          el.classList.toggle('hidden', k !== target);
        });
      });
    });

    initPunnettModule(panes.punnett, activeLang);
    initCrossingOverModule(panes.cross, activeLang);
    initBloodGroupModule(panes.blood, activeLang);
    initInteractionModule(panes.inter, activeLang);
    initHardyWeinbergModule(panes.hw, activeLang);
  }

  if (typeof window !== 'undefined') {
    window.renderGenetikaModule = renderGenetikaModule;
  }
})();

/* v8.2: genotip kiritiladigan Pennet jadvali */
(function(){const old=window.renderGenetikaModule;if(!old)return;
const prod=ls=>ls.reduce((a,l)=>a.flatMap(x=>l.map(y=>[...x,y])),[[]]);
function auto(s){const a=s.replace(/\s/g,'').match(/[A-Za-z]\d?/g)||[];if(a.length%2||a.length>8||a.join('')!==s.replace(/\s/g,''))throw 0;const p=[];for(let i=0;i<a.length;i+=2){if(a[i].toUpperCase()!==a[i+1].toUpperCase())throw 0;p.push([a[i],a[i+1]])}return p}
function sex(s){s=s.replace(/\s/g,'');if(!s)return null;const a=s.match(/X[A-WZa-wz0-9]*|Y/g);if(!a||a.length!==2||a.join('')!==s)throw 0;return a}
const dom=a=>a[0]===a[0].toUpperCase();
const order=(x,y)=>!dom(x)&&dom(y)?[y,x]:[x,y];
function normal(s,x){const A=auto(s),X=sex(x);if(!A.length&&!X)throw 0;const L=X?[...A,X]:A;return prod(L).map(g=>({a:g.slice(0,A.length),x:X?g[A.length]:'',p:1/2**L.length}))}
function linked(s,r){const h=s.replace(/\s/g,'').split('/').map(t=>t.match(/[A-Za-z]\d?/g)||[]);if(h.length!==2||h[0].length!==2||h[1].length!==2)throw 0;const[u,v]=h;return[[u,(1-r)/2],[v,(1-r)/2],[[u[0],v[1]],r/2],[[v[0],u[1]],r/2]].map(([a,p])=>({a,p,x:''}))}
const label=g=>g.a.join('')+(g.x?' '+g.x:'');
const T={none:['Genotiplar'],c97:['Komplementar 9:7',(a,b)=>a&&b?'I':'II'],r934:['Retsessiv epistaz 9:3:4 (aa bosadi)',(a,b)=>!a?'III':b?'I':'II'],d1231:['Dominant epistaz 12:3:1',(a,b)=>a?'I':b?'II':'III'],d133:['Dominant epistaz 13:3',(a,b)=>!a&&b?'II':'I'],p151:['Nokumulyativ polimeriya 15:1',(a,b)=>a||b?'I':'II'],cum:['Kumulyativ polimeriya 1:4:6:4:1']};
function widget(pane,kind){const cr=kind==='cross',it=kind==='inter';const d=document.createElement('div');d.className='card-panel pnw';
const inp=(c,l,v)=>`<label style="display:block;margin:6px 0">${l}<input class="bio-input ${c}" value="${v}" autocapitalize="off" autocomplete="off" spellcheck="false"></label>`;
d.innerHTML=`<h3>Pennet jadvali (genotipni yozing)</h3>`+(it?`<select class="bio-input t">${Object.entries(T).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select>`:'')+inp('m','♀ Ona genotipi',cr?'AB/ab':'AaBb')+inp('f','♂ Ota genotipi',cr?'ab/ab':'AaBb')+(cr?inp('r','Krossingover, % (0–50)','20'):inp('xm','♀ Jinsga birikkan genlar (ixtiyoriy, masalan XHXh)','')+inp('xf','♂ Jinsga birikkan genlar (ixtiyoriy, masalan XhY)',''))+`<button type="button" class="subtab-btn active go">Hisoblash</button><div class="out" style="overflow-x:auto;margin-top:8px"></div>`;
pane.appendChild(d);const q=c=>d.querySelector('.'+c);
if(it)q('t').onchange=()=>{const t=q('t').value;q('m').value=q('f').value=t==='cum'?'A1a1A2a2':t.startsWith('d')||t.startsWith('r')?'IiAa':t==='p151'?'A1a1A2a2':'AaBb'};
q('go').onclick=()=>{try{let G,H;if(cr){const v=+q('r').value;if(!(v>=0&&v<=50))throw 0;G=linked(q('m').value,v/100);H=linked(q('f').value,v/100)}else{G=normal(q('m').value,q('xm').value);H=normal(q('f').value,q('xf').value);if(G[0].a.length!==H[0].a.length||!G[0].x!==!H[0].x)throw 0}
G=G.filter(g=>g.p>0);H=H.filter(g=>g.p>0);const t=it?q('t').value:'none',sum={};
const td=s=>`<td style="border:1px solid #14b8a6;padding:5px;text-align:center;white-space:nowrap">${s}</td>`;
let h=`<table style="border-collapse:collapse;font-size:12px"><tr>${td('♀ \\ ♂')}${H.map(g=>td('<b>'+label(g)+'</b>')).join('')}</tr>`;
G.forEach(g=>{h+='<tr>'+td('<b>'+label(g)+'</b>');H.forEach(k=>{let n;if(cr)n=[g.a.join(''),k.a.join('')].sort().join('/');else{const a=g.a.map((x,i)=>{if(x.toUpperCase()!==k.a[i].toUpperCase())throw 0;return order(x,k.a[i])});n=a.map(z=>z.join('')).join('');if(g.x){const s=[g.x,k.x].sort((x,y)=>(x==='Y')-(y==='Y'));n+=' '+s.join('')}
if(t!=='none'){if(a.length!==2)throw 0;const ph=t==='cum'?a.flat().filter(dom).length+' ta dominant':T[t][1](dom(a[0][0]),dom(a[1][0]))+'-fenotip';n+='<br><small>'+ph+'</small>';sum[ph]=(sum[ph]||0)+g.p*k.p;h+=td(n);return}}
const key=n;sum[key]=(sum[key]||0)+g.p*k.p;h+=td(n+(cr?'<br><small>'+(g.p*k.p*100).toFixed(1)+'%</small>':''))});h+='</tr>'});
q('out').innerHTML=h+'</table><p>'+Object.entries(sum).map(([k,v])=>`<b>${k}</b>: ${+(v*100).toFixed(2)}%`).join(' · ')+'</p>'}catch(e){q('out').textContent='Genotip xato. Namuna: AaBb, AaBbCc, XHXh / XhY; krossingoverda AB/ab. Ikkala ota-onada genlar bir xil tartibda bo‘lsin.'}}}
window.renderGenetikaModule=function(c,l){old(c,l);['punnett','cross','inter'].forEach(k=>{const p=c&&c.querySelector('#gpane_'+k);if(p)widget(p,k)})};
})();

/* v8.4: RU/EN tarjima */
(function(){const D=[["Ikkala ota-onada genlar bir xil tartibda bo‘lsin.", "Порядок генов у родителей должен совпадать.", "Use the same gene order for both parents."], ["Jinsga birikkan genlar (ixtiyoriy, masalan", "Сцепленные с полом гены (необязательно, напр.", "Sex-linked genes (optional, e.g."], ["Retsessiv epistaz 9:3:4 (aa bosadi)", "Рецессивный эпистаз 9:3:4 (aa подавляет)", "Recessive epistasis 9:3:4 (aa masks)"], ["Pennet jadvali (genotipni yozing)", "Решётка Пеннета (введите генотип)", "Punnett square (type the genotype)"], ["Qayta boshlash uchun bosing", "Нажмите, чтобы начать заново", "Tap to restart"], ["Nokumulyativ polimeriya", "Некумулятивная полимерия", "Non-cumulative polymery"], ["Kumulyativ polimeriya", "Кумулятивная полимерия", "Cumulative polymery"], ["Genotip xato. Namuna:", "Ошибка генотипа. Пример:", "Invalid genotype. Example:"], ["Dominant epistaz", "Доминантный эпистаз", "Dominant epistasis"], ["Yurishlar tugadi", "Ходы закончились", "Out of moves"], ["krossingoverda", "для кроссинговера", "for crossing over"], ["Qayta boshlash", "Заново", "Restart"], ["O‘yinni ochish", "Открыть игру", "Open game"], ["Krossingover,", "Кроссинговер,", "Crossing over,"], ["Transkripsiya", "Транскрипция", "Transcription"], ["Ona genotipi", "Генотип матери", "Mother genotype"], ["Ota genotipi", "Генотип отца", "Father genotype"], ["Komplementar", "Комплементарность", "Complementary"], ["Fagotsit Ovi", "Охота фагоцита", "Phagocyte Hunt"], ["Replikatsiya", "Репликация", "Replication"], ["O‘yin tugadi", "Игра окончена", "Game over"], ["Populyatsiya", "Популяция", "Population"], ["ta dominant", "доминантных", "dominant"], ["Evolyutsiya", "Эволюция", "Evolution"], ["Genotiplar", "Генотипы", "Genotypes"], ["Hujayralar", "Клетки", "Cells"], ["Aralashtir", "Перемешать", "Shuffle"], ["Hisoblash", "Рассчитать", "Calculate"], ["-fenotip", "-фенотип", "-phenotype"], ["Molekula", "Молекула", "Molecule"], ["Organoid", "Органоид", "Organelle"], ["Organizm", "Организм", "Organism"], ["Ekotizim", "Экосистема", "Ecosystem"], ["Biosfera", "Биосфера", "Biosphere"], ["Bosqich", "Этап", "Stage"], ["O‘lcham", "Размер", "Size"], ["1-uslub", "Стиль 1", "Style 1"], ["Hujayra", "Клетка", "Cell"], ["To‘qima", "Ткань", "Tissue"], ["Sistema", "Система", "System"], ["Rekord", "Рекорд", "Best"], ["Daraja", "Уровень", "Level"], ["Yurish", "Ходы", "Moves"], ["Seriya", "Серия", "Streak"], ["Himoya", "Защита", "Shield"], ["Qator", "Ряд", "Row"], ["Organ", "Орган", "Organ"], ["Ball", "Счёт", "Score"], ["Atom", "Атом", "Atom"], ["DNK", "ДНК", "DNA"], ["Jon", "Жизни", "Lives"], ["mkm", "мкм", "µm"], ["ATF", "АТФ", "ATP"]];const m=new Map(D.map(r=>[r[0],r]));const re=new RegExp(D.map(r=>r[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
window.hdT=s=>{const i={ru:1,en:2}[window.BIOHELIX_LANG||window.currentLang];return i?String(s).replace(re,k=>m.get(k)[i]):s};
if(!window.MutationObserver||!document.documentElement)return;
const fix=()=>document.querySelectorAll('.hd,.pnw').forEach(el=>{const w=document.createTreeWalker(el,4);let n;while(n=w.nextNode()){if(n.parentNode.nodeName==='STYLE')continue;const t=window.hdT(n.nodeValue);if(t!==n.nodeValue)n.nodeValue=t}});
new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true,characterData:true});})();
