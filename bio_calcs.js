// ============================================================================
// BIOHELIX V8.0 — BIO-KALKULYATORLAR MODULI (bio_calcs.js)
// 1. Energiya almashinuvi kalkulyatori (2 noma'lumli Chala+To'liq va Oddiy rejim)
// 2. Oziq zanjiri va Ekotizim maydoni (Lindeman 10% qoidasi, suv %, m² / ga)
// 3. Mitoz va Meyoz sikli kalkulyatori (G1, S/G2, Profaza–Telofaza n va c)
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

  function fmtNum(val, decimals = 2) {
    if (val === null || val === undefined || isNaN(val)) return '—';
    const r = Math.round(val * Math.pow(10, decimals)) / Math.pow(10, decimals);
    return Number.isInteger(r) ? String(r) : r.toFixed(decimals).replace(/\.?0+$/, '');
  }

  // ==========================================================================
  // 1. ENERGIYA ALMASHINUVI KALKULYATORI (2 NOMA'LUMLI VA ODDIY REJIM)
  // ==========================================================================
  // Biologik tenglamalar (x = chala/anaerob glyukoza, y = to'liq/aerob glyukoza):
  //   1. Jami glyukoza (G_tot)     = x + y
  //   2. Chala glyukoza (x)        = x
  //   3. To'liq glyukoza (y)       = y
  //   4. Sarflangan O2             = 6y
  //   5. Ajralgan CO2              = 6y
  //   6. Sut kislota C3H6O3        = 2x
  //   7. Jami ATF                  = 2x + 38y
  //   8. Glikoliz ATF              = 2x + 2y  (barcha parchalangan glyukoza glikolizdan o'tadi)
  //   9. Kislorodli bosqich ATF    = 36y
  // Energetik balans (1 mol ATF = 40 kJ):
  //   - Glikoliz (1 mol glyukoza): 200 kJ jami -> 80 kJ ATF (2 mol) + 120 kJ issiqlik
  //   - Kislorodli bosqich (1 mol glyukoza): 2600 kJ jami -> 1440 kJ ATF (36 mol) + 1160 kJ issiqlik
  //   - To'liq parchalanish (1 mol glyukoza): 2800 kJ jami -> 1520 kJ ATF (38 mol) + 1280 kJ issiqlik
  // ==========================================================================
  function renderEnergiyaModule(container, lang) {
    if (!container) return;
    const activeLang = lang || (typeof window !== 'undefined' && window.BIOHELIX_LANG) || 'uz';

    const metricDefs = [
      { id: 'm1', key: 'ene_m1_totalGluc', coef: [1, 1], step: '0.1', ph: '5' },
      { id: 'm2', key: 'ene_m2_anaGluc',   coef: [1, 0], step: '0.1', ph: '3' },
      { id: 'm3', key: 'ene_m3_aerGluc',   coef: [0, 1], step: '0.1', ph: '2' },
      { id: 'm4', key: 'ene_m4_o2',        coef: [0, 6], step: '0.1', ph: '12' },
      { id: 'm5', key: 'ene_m5_co2',       coef: [0, 6], step: '0.1', ph: '12' },
      { id: 'm6', key: 'ene_m6_lactate',   coef: [2, 0], step: '0.1', ph: '6' },
      { id: 'm7', key: 'ene_m7_totalAtp',  coef: [2, 38], step: '1',  ph: '82' },
      { id: 'm8', key: 'ene_m8_glycAtp',   coef: [2, 2], step: '1',   ph: '10' },
      { id: 'm9', key: 'ene_m9_oxyAtp',    coef: [0, 36], step: '1',  ph: '72' }
    ];

    let isDualMode = true;

    function buildUI() {
      const modeBadge = isDualMode ? tr('ene_modeDual', activeLang) : tr('ene_modeSimple', activeLang);
      const toggleTargetText = isDualMode
        ? `⇄ ${tr('ene_modeSimple', activeLang)}`
        : `⇄ ${tr('ene_modeDual', activeLang)}`;
      const hintText = isDualMode ? tr('ene_dualHint', activeLang) : tr('ene_simpleHint', activeLang);

      const visibleMetrics = isDualMode
        ? metricDefs
        : metricDefs.filter(m => ['m3', 'm4', 'm5', 'm7', 'm8', 'm9'].includes(m.id));

      const inputsHtml = visibleMetrics.map(m => `
        <div class="col-field-row">
          <label for="ene_${m.id}">${tr(m.key, activeLang)}</label>
          <input type="number" id="ene_${m.id}" class="bio-input ene-inp" data-mid="${m.id}" step="${m.step}" min="0" placeholder="${m.ph}" />
        </div>
      `).join('');

      container.innerHTML = `
        <div class="card-panel">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
            <span style="font-weight:800; color:#0D7A5F; font-size:13.5px;">⚡ ${modeBadge}</span>
            <button id="btnToggleEneMode" class="clear-mini-btn" style="background:#E6F4F0; color:#0D7A5F; border:1px solid #0D7A5F; font-weight:700;">
              ${toggleTargetText}
            </button>
          </div>
          <div class="hint-mini" style="margin-bottom:10px;">${hintText}</div>
          <div class="gen-form-grid">
            ${inputsHtml}
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
              <button id="btnSolveEne" class="primary-action-btn" style="flex:1;">${tr('solveBtn', activeLang)}</button>
              <button id="btnSampleEne" class="clear-mini-btn">${tr('sampleBtn', activeLang)}</button>
              <button id="btnClearEne" class="clear-mini-btn">${tr('clearBtn', activeLang)}</button>
            </div>
          </div>
          <div id="eneResultBox" class="seq-results" style="margin-top:12px;"></div>
        </div>
      `;

      const resBox = container.querySelector('#eneResultBox');

      container.querySelector('#btnToggleEneMode').addEventListener('click', () => {
        isDualMode = !isDualMode;
        buildUI();
      });

      function solveEnergy() {
        const entered = [];
        visibleMetrics.forEach(m => {
          const el = container.querySelector('#ene_' + m.id);
          if (el && el.value !== '') {
            const val = parseFloat(el.value);
            if (!isNaN(val) && val >= 0) {
              entered.push({ def: m, val });
            }
          }
        });

        let x = NaN; // anaerobic glucose (mol)
        let y = NaN; // aerobic glucose (mol)
        let stepExplanation = '';

        if (!isDualMode) {
          // Simple mode: complete aerobic breakdown (x = 0, single known parameter)
          if (entered.length < 1) {
            resBox.innerHTML = `<div class="warn-banner">${tr('invalidInputWarn', activeLang)}</div>`;
            return;
          }
          const item = entered[0];
          const b = item.def.coef[1];
          if (b === 0) {
            resBox.innerHTML = `<div class="warn-banner">${tr('invalidInputWarn', activeLang)}</div>`;
            return;
          }
          x = 0;
          y = item.val / b;
          stepExplanation = activeLang === 'ru'
            ? `Полное аэробное расщепление (x = 0): ${tr(item.def.key, activeLang)} = ${b}·y = ${fmtNum(item.val)} ⇒ y = ${fmtNum(y, 3)} моль глюкозы.`
            : (activeLang === 'en'
              ? `Complete aerobic respiration (x = 0): ${tr(item.def.key, activeLang)} = ${b}·y = ${fmtNum(item.val)} ⇒ y = ${fmtNum(y, 3)} mol glucose.`
              : `To‘liq kislorodli parchalanish (x = 0): ${tr(item.def.key, activeLang)} = ${b}·y = ${fmtNum(item.val)} ⇒ y = ${fmtNum(y, 3)} mol glyukoza.`);
        } else {
          // Dual-unknown mode: solve 2x2 linear system a1*x + b1*y = c1, a2*x + b2*y = c2
          if (entered.length < 2) {
            resBox.innerHTML = `<div class="warn-banner">${tr('twoInputsWarn', activeLang)}</div>`;
            return;
          }
          const eq1 = entered[0];
          const eq2 = entered[1];
          const [a1, b1] = eq1.def.coef;
          const c1 = eq1.val;
          const [a2, b2] = eq2.def.coef;
          const c2 = eq2.val;

          const det = a1 * b2 - a2 * b1;
          if (Math.abs(det) < 1e-9) {
            const depWarn = activeLang === 'ru'
              ? 'Выбранные 2 показателя линейно зависимы (например, O₂ и CO₂ или лактат и x). Выберите другой второй показатель!'
              : (activeLang === 'en'
                ? 'The selected 2 metrics are linearly dependent (e.g., O₂ and CO₂). Please pick another independent metric!'
                : 'Tanlangan 2 ta ko‘rsatkich o‘zaro chiziqli bog‘liq (masalan, O₂ va CO₂). Boshqa mustaqil ko‘rsatkich kiriting!');
            resBox.innerHTML = `<div class="warn-banner">⚠️ ${depWarn}</div>`;
            return;
          }

          x = (c1 * b2 - c2 * b1) / det;
          y = (a1 * c2 - a2 * c1) / det;

          if (x < -1e-6 || y < -1e-6) {
            const negWarn = activeLang === 'ru'
              ? 'Введённые значения дают отрицательный результат (x < 0 или y < 0). Проверьте условие задачи!'
              : (activeLang === 'en'
                ? 'Entered values produce negative glucose moles (x < 0 or y < 0). Check problem numbers!'
                : 'Kiritilgan qiymatlar manfiy natija (x < 0 yoki y < 0) berdi. Masala shartini tekshiring!');
            resBox.innerHTML = `<div class="warn-banner">⚠️ ${negWarn}</div>`;
            return;
          }
          x = Math.max(0, x);
          y = Math.max(0, y);

          const sysTitle = activeLang === 'ru'
            ? 'Система линейных уравнений:'
            : (activeLang === 'en' ? 'Linear system solved:' : 'Yechilgan tenglamalar tizimi:');
          stepExplanation = `
            <strong>${sysTitle}</strong><br>
            1) ${a1}x + ${b1}y = ${fmtNum(c1)}<br>
            2) ${a2}x + ${b2}y = ${fmtNum(c2)}<br>
            ⇒ <b>x</b> (${activeLang === 'ru' ? 'неполный' : (activeLang === 'en' ? 'anaerobic' : 'chala')}) = <b>${fmtNum(x, 3)} mol</b>,
            <b>y</b> (${activeLang === 'ru' ? 'полный' : (activeLang === 'en' ? 'aerobic' : 'to‘liq')}) = <b>${fmtNum(y, 3)} mol</b>
          `;
        }

        // Compute all 9 metrics + kJ energy balance
        const totalGluc = x + y;
        const o2 = 6 * y;
        const co2 = 6 * y;
        const lactate = 2 * x;
        const glycAtp = 2 * (x + y);
        const oxyAtp = 36 * y;
        const totalAtp = glycAtp + oxyAtp;

        const enAtp = totalAtp * 40; // 40 kJ per 1 mol ATP
        const enTotal = x * 200 + y * 2800; // 200 kJ anaerobic, 2800 kJ complete
        const enHeat = enTotal - enAtp; // 120x + 1280y

        const rows = [
          { label: tr('ene_m1_totalGluc', activeLang), val: fmtNum(totalGluc, 3), unit: 'mol', formula: 'x + y' },
          { label: tr('ene_m2_anaGluc', activeLang),   val: fmtNum(x, 3),         unit: 'mol', formula: 'x' },
          { label: tr('ene_m3_aerGluc', activeLang),   val: fmtNum(y, 3),         unit: 'mol', formula: 'y' },
          { label: tr('ene_m4_o2', activeLang),        val: fmtNum(o2, 3),        unit: 'mol', formula: '6y' },
          { label: tr('ene_m5_co2', activeLang),       val: fmtNum(co2, 3),       unit: 'mol', formula: '6y' },
          { label: tr('ene_m6_lactate', activeLang),   val: fmtNum(lactate, 3),   unit: 'mol', formula: '2x' },
          { label: tr('ene_m7_totalAtp', activeLang),  val: fmtNum(totalAtp, 3),  unit: 'mol', formula: '2x + 38y' },
          { label: tr('ene_m8_glycAtp', activeLang),   val: fmtNum(glycAtp, 3),   unit: 'mol', formula: '2(x + y)' },
          { label: tr('ene_m9_oxyAtp', activeLang),    val: fmtNum(oxyAtp, 3),    unit: 'mol', formula: '36y' },
          { label: tr('ene_enAtp', activeLang),        val: fmtNum(enAtp, 1),     unit: 'kJ',  formula: '40 × (2x + 38y)' },
          { label: tr('ene_enHeat', activeLang),       val: fmtNum(enHeat, 1),    unit: 'kJ',  formula: '120x + 1280y' },
          { label: tr('ene_enTotal', activeLang),      val: fmtNum(enTotal, 1),   unit: 'kJ',  formula: '200x + 2800y' }
        ];

        const trHtml = rows.map((r, idx) => `
          <tr style="background:${idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'}; border-bottom:1px solid #E2E8F0;">
            <td style="padding:6px;">${r.label}</td>
            <td style="padding:6px; text-align:right; font-weight:700; color:#0D7A5F;">${r.val}</td>
            <td style="padding:6px; text-align:center; color:#64748B;">${r.unit}</td>
            <td style="padding:6px; text-align:center; font-family:monospace; font-size:11.5px;">${r.formula}</td>
          </tr>
        `).join('');

        resBox.innerHTML = `
          <div class="seq-res-item" style="background:#ECFDF5; border-left:4px solid #0D7A5F; margin-bottom:8px;">
            ${stepExplanation}
          </div>
          <div style="overflow-x:auto;">
            <table class="punnett-grid-table" style="width:100%; border-collapse:collapse; font-size:12.5px;">
              <thead>
                <tr style="background:#0D7A5F; color:#fff;">
                  <th style="padding:6px; text-align:left;">${tr('tbl_param', activeLang)}</th>
                  <th style="padding:6px; text-align:right;">${tr('tbl_value', activeLang)}</th>
                  <th style="padding:6px; text-align:center;">${tr('tbl_unit', activeLang)}</th>
                  <th style="padding:6px; text-align:center;">${tr('tbl_formula', activeLang)}</th>
                </tr>
              </thead>
              <tbody>${trHtml}</tbody>
            </table>
          </div>
        `;
      }

      container.querySelector('#btnSolveEne').addEventListener('click', solveEnergy);
      container.querySelector('#btnSampleEne').addEventListener('click', () => {
        container.querySelectorAll('.ene-inp').forEach(el => { el.value = ''; });
        if (isDualMode) {
          // Sample: Total glucose = 5 mol, Total ATP = 82 mol -> x = 3 mol (anaerobic), y = 2 mol (aerobic)
          container.querySelector('#ene_m1').value = '5';
          container.querySelector('#ene_m7').value = '82';
        } else {
          // Sample: 3 mol aerobic glucose
          container.querySelector('#ene_m3').value = '3';
        }
        solveEnergy();
      });
      container.querySelector('#btnClearEne').addEventListener('click', () => {
        container.querySelectorAll('.ene-inp').forEach(el => { el.value = ''; });
        resBox.innerHTML = '';
      });

      // Pre-fill sample on initial load
      if (isDualMode) {
        container.querySelector('#ene_m1').value = '5';
        container.querySelector('#ene_m7').value = '82';
      } else {
        container.querySelector('#ene_m3').value = '3';
      }
      solveEnergy();
    }

    buildUI();
  }

  // ==========================================================================
  // 2. OZIQ ZANJIRI VA EKOTIZIM MAYDONI (LINDEMAN 10% QOIDASI + SUV % + m²/ga)
  // ==========================================================================
  function renderOziqModule(container, lang) {
    if (!container) return;
    const activeLang = lang || (typeof window !== 'undefined' && window.BIOHELIX_LANG) || 'uz';

    const dirLabel = activeLang === 'ru'
      ? 'Направление расчёта:'
      : (activeLang === 'en' ? 'Calculation direction:' : 'Hisoblash yo‘nalishi:');
    const dirTopToProd = activeLang === 'ru'
      ? 'Конечный консумент → Продуценты и Площадь (м²)'
      : (activeLang === 'en' ? 'Top Consumer → Producers & Area (m²)' : 'Oxirgi konsument → Produtsent va Maydon (m²)');
    const dirProdToTop = activeLang === 'ru'
      ? 'Начальная биомасса продуцентов → Консументы'
      : (activeLang === 'en' ? 'Initial Producer Biomass → Consumers' : 'Boshlang‘ich produtsent massasi → Konsumentlar');
    const initMassLabel = activeLang === 'ru'
      ? 'Начальная биомасса продуцентов (кг):'
      : (activeLang === 'en' ? 'Initial producer biomass (kg):' : 'Boshlang‘ich produtsent massasi (kg):');

    container.innerHTML = `
      <div class="card-panel">
        <div class="gen-form-grid">
          <div class="col-field-row">
            <label>${tr('oziq_levels', activeLang)}</label>
            <select id="ozLevels" class="bio-input">
              <option value="3">${tr('oziq_lvl3', activeLang)}</option>
              <option value="4" selected>${tr('oziq_lvl4', activeLang)}</option>
              <option value="5">${tr('oziq_lvl5', activeLang)}</option>
            </select>
          </div>
          <div class="col-field-row">
            <label>${dirLabel}</label>
            <select id="ozDirection" class="bio-input">
              <option value="top2prod" selected>${dirTopToProd}</option>
              <option value="prod2top">${dirProdToTop}</option>
            </select>
          </div>
          <div class="gen-parents-row">
            <div class="col-field-row">
              <label id="ozMassLbl">${tr('oziq_targetMass', activeLang)}</label>
              <input type="number" id="ozMass" class="bio-input" step="0.1" min="0.001" value="5" placeholder="5" />
            </div>
            <div class="col-field-row">
              <label>${tr('oziq_waterPct', activeLang)}</label>
              <input type="number" id="ozWater" class="bio-input" step="1" min="0" max="99" value="70" placeholder="70" />
            </div>
          </div>
          <div class="col-field-row">
            <label>${tr('oziq_bioDensity', activeLang)}</label>
            <input type="number" id="ozDensity" class="bio-input" step="1" min="0.1" value="500" placeholder="500" />
          </div>
          <div style="display:flex; gap:8px;">
            <button id="btnSolveOz" class="primary-action-btn" style="flex:1;">${tr('solveBtn', activeLang)}</button>
            <button id="btnClearOz" class="clear-mini-btn">${tr('clearBtn', activeLang)}</button>
          </div>
        </div>
        <div id="ozResultBox" class="seq-results" style="margin-top:12px;"></div>
      </div>
    `;

    const lvlSel = container.querySelector('#ozLevels');
    const dirSel = container.querySelector('#ozDirection');
    const massLbl = container.querySelector('#ozMassLbl');
    const massInp = container.querySelector('#ozMass');
    const waterInp = container.querySelector('#ozWater');
    const densInp = container.querySelector('#ozDensity');
    const resBox = container.querySelector('#ozResultBox');

    dirSel.addEventListener('change', () => {
      if (dirSel.value === 'top2prod') {
        massLbl.textContent = tr('oziq_targetMass', activeLang);
        massInp.value = '5';
      } else {
        massLbl.textContent = initMassLabel;
        massInp.value = '5000';
      }
      solveOziq();
    });

    function getLevelName(idx) {
      if (activeLang === 'ru') {
        return idx === 0 ? 'Продуценты (Растения)' : `Консумент ${idx}-го порядка`;
      }
      if (activeLang === 'en') {
        return idx === 0 ? 'Producers (Plants)' : `Consumer Order ${idx}`;
      }
      return idx === 0 ? 'Produtsentlar (O‘simliklar)' : `${idx}-tartib konsument`;
    }

    function solveOziq() {
      const nLevels = parseInt(lvlSel.value, 10) || 4;
      const mass = parseFloat(massInp.value);
      const waterPct = parseFloat(waterInp.value);
      const densityGm2 = parseFloat(densInp.value);

      if (isNaN(mass) || mass <= 0 || isNaN(waterPct) || waterPct < 0 || waterPct >= 100) {
        resBox.innerHTML = `<div class="warn-banner">${tr('invalidInputWarn', activeLang)}</div>`;
        return;
      }

      const dryFrac = (100 - waterPct) / 100;
      const wetMasses = new Array(nLevels).fill(0);
      const dryMasses = new Array(nLevels).fill(0);

      if (dirSel.value === 'top2prod') {
        // Lindeman 10% rule applies to dry matter / energy across trophic levels
        dryMasses[nLevels - 1] = mass * dryFrac;
        wetMasses[nLevels - 1] = mass;
        for (let i = nLevels - 2; i >= 0; i--) {
          dryMasses[i] = dryMasses[i + 1] * 10;
          wetMasses[i] = dryMasses[i] / dryFrac;
        }
      } else {
        dryMasses[0] = mass * dryFrac;
        wetMasses[0] = mass;
        for (let i = 1; i < nLevels; i++) {
          dryMasses[i] = dryMasses[i - 1] * 0.1;
          wetMasses[i] = dryMasses[i] / dryFrac;
        }
      }

      const producerWetKg = wetMasses[0];
      const producerDryKg = dryMasses[0];
      const producerWetGrams = producerWetKg * 1000;

      let areaHtml = '';
      if (!isNaN(densityGm2) && densityGm2 > 0) {
        const reqAreaM2 = producerWetGrams / densityGm2;
        const reqAreaHa = reqAreaM2 / 10000;
        areaHtml = `
          <div class="seq-res-item" style="background:#ECFDF5; border-left:4px solid #0D7A5F; margin-bottom:8px;">
            <div><strong>${tr('oziq_reqAreaM2', activeLang)}</strong> <b style="color:#0D7A5F; font-size:14px;">${fmtNum(reqAreaM2, 2)} m²</b></div>
            <div><strong>${tr('oziq_reqAreaHa', activeLang)}</strong> <b style="color:#065F46;">${fmtNum(reqAreaHa, 4)} ga (ha)</b></div>
            <div style="font-size:11.5px; color:#475569; margin-top:3px;">
              Produtsent: ${fmtNum(producerWetKg, 2)} kg (${fmtNum(producerDryKg, 2)} kg quruq modda, suv = ${waterPct}%)
            </div>
          </div>
        `;
      }

      // Ecological pyramid visual bars + table
      const pyramidColors = ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444'];
      let pyramidRows = '';
      for (let i = nLevels - 1; i >= 0; i--) {
        const widthPct = Math.max(18, Math.round(100 - (i * (75 / Math.max(1, nLevels - 1)))));
        const col = pyramidColors[i % pyramidColors.length];
        pyramidRows += `
          <tr style="background:${i % 2 === 0 ? '#FFFFFF' : '#F8FAFC'}; border-bottom:1px solid #E2E8F0;">
            <td style="padding:6px;">
              <div style="font-weight:700; color:#1E293B;">${getLevelName(i)}</div>
              <div style="height:6px; width:${widthPct}%; background:${col}; border-radius:4px; margin-top:3px;"></div>
            </td>
            <td style="padding:6px; text-align:right; font-weight:700; color:#0D7A5F;">${fmtNum(wetMasses[i], 3)} kg</td>
            <td style="padding:6px; text-align:right; color:#475569;">${fmtNum(dryMasses[i], 3)} kg</td>
          </tr>
        `;
      }

      resBox.innerHTML = `
        ${areaHtml}
        <div style="overflow-x:auto;">
          <table class="punnett-grid-table" style="width:100%; border-collapse:collapse; font-size:12.5px;">
            <thead>
              <tr style="background:#0D7A5F; color:#fff;">
                <th style="padding:6px; text-align:left;">Trofik daraja</th>
                <th style="padding:6px; text-align:right;">${tr('oziq_wetMass', activeLang)}</th>
                <th style="padding:6px; text-align:right;">${tr('oziq_dryMass', activeLang)}</th>
              </tr>
            </thead>
            <tbody>${pyramidRows}</tbody>
          </table>
        </div>
      `;
    }

    container.querySelector('#btnSolveOz').addEventListener('click', solveOziq);
    container.querySelector('#btnClearOz').addEventListener('click', () => {
      massInp.value = '';
      resBox.innerHTML = '';
    });

    solveOziq();
  }

  // ==========================================================================
  // 3. MITOZ VA MEYOZ SIKLI KALKULYATORI (G1, S/G2, PROFAZA–TELOFAZA n VA c)
  // ==========================================================================
  function renderMitozModule(container, lang) {
    if (!container) return;
    const activeLang = lang || (typeof window !== 'undefined' && window.BIOHELIX_LANG) || 'uz';

    container.innerHTML = `
      <div class="card-panel">
        <div class="gen-form-grid">
          <div class="gen-parents-row">
            <div class="col-field-row">
              <label>${tr('mit_init2n', activeLang)}</label>
              <input type="number" id="mitInp2n" class="bio-input" step="2" min="2" value="46" placeholder="46" />
            </div>
            <div class="col-field-row">
              <label>${tr('mit_initC', activeLang)}</label>
              <input type="number" id="mitInpC" class="bio-input" step="2" min="2" value="46" placeholder="46" />
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button id="btnSolveMit" class="primary-action-btn" style="flex:1;">${tr('solveBtn', activeLang)}</button>
            <button id="btnMitHuman" class="clear-mini-btn">Homo sapiens (2n=46)</button>
            <button id="btnMitDros" class="clear-mini-btn">Drosophila (2n=8)</button>
          </div>
        </div>
        <div id="mitResultBox" class="seq-results" style="margin-top:12px;"></div>
      </div>
    `;

    const inp2n = container.querySelector('#mitInp2n');
    const inpC = container.querySelector('#mitInpC');
    const resBox = container.querySelector('#mitResultBox');

    function solveMitosis() {
      const init2n = parseFloat(inp2n.value);
      const initC = parseFloat(inpC.value);

      if (isNaN(init2n) || init2n < 2 || isNaN(initC) || initC < 2) {
        resBox.innerHTML = `<div class="warn-banner">${tr('invalidInputWarn', activeLang)}</div>`;
        return;
      }

      const n = init2n / 2;
      const c = initC / 2;

      const phases = [
        { section: 'INTERFAZA', key: 'mit_ph_g1',      fN: '2n', valN: 2 * n, fC: '2c', valC: 2 * c, bg: '#F8FAFC' },
        { section: 'INTERFAZA', key: 'mit_ph_sg2',     fN: '2n', valN: 2 * n, fC: '4c', valC: 4 * c, bg: '#F1F5F9' },
        { section: 'MITOZ',     key: 'mit_ph_mit_pm',  fN: '2n', valN: 2 * n, fC: '4c', valC: 4 * c, bg: '#ECFDF5' },
        { section: 'MITOZ',     key: 'mit_ph_mit_a',   fN: '4n', valN: 4 * n, fC: '4c', valC: 4 * c, bg: '#D1FAE5' },
        { section: 'MITOZ',     key: 'mit_ph_mit_t',   fN: '2n', valN: 2 * n, fC: '2c', valC: 2 * c, bg: '#ECFDF5' },
        { section: 'MEYOZ I',   key: 'mit_ph_mei1_pm', fN: '2n', valN: 2 * n, fC: '4c', valC: 4 * c, bg: '#EFF6FF' },
        { section: 'MEYOZ I',   key: 'mit_ph_mei1_a',  fN: '2n', valN: 2 * n, fC: '4c', valC: 4 * c, bg: '#DBEAFE' },
        { section: 'MEYOZ I',   key: 'mit_ph_mei1_t',  fN: '1n', valN: 1 * n, fC: '2c', valC: 2 * c, bg: '#EFF6FF' },
        { section: 'MEYOZ II',  key: 'mit_ph_mei2_pm', fN: '1n', valN: 1 * n, fC: '2c', valC: 2 * c, bg: '#FEF3C7' },
        { section: 'MEYOZ II',  key: 'mit_ph_mei2_a',  fN: '2n', valN: 2 * n, fC: '2c', valC: 2 * c, bg: '#FDE68A' },
        { section: 'MEYOZ II',  key: 'mit_ph_mei2_t',  fN: '1n', valN: 1 * n, fC: '1c', valC: 1 * c, bg: '#FEF3C7' }
      ];

      const rowsHtml = phases.map(p => `
        <tr style="background:${p.bg}; border-bottom:1px solid #CBD5E1;">
          <td style="padding:6px; font-weight:600; color:#1E293B;">${tr(p.key, activeLang)}</td>
          <td style="padding:6px; text-align:center; font-weight:700; color:#0D7A5F;">
            ${p.fN} = ${fmtNum(p.valN, 1)}
          </td>
          <td style="padding:6px; text-align:center; font-weight:700; color:#1D4ED8;">
            ${p.fC} = ${fmtNum(p.valC, 1)}
          </td>
        </tr>
      `).join('');

      resBox.innerHTML = `
        <div style="font-weight:800; color:#0D7A5F; margin-bottom:6px; font-size:13px;">
          📊 ${tr('mit_tblTitle', activeLang)} (n = ${fmtNum(n, 1)}, c = ${fmtNum(c, 1)})
        </div>
        <div style="overflow-x:auto;">
          <table class="punnett-grid-table" style="width:100%; border-collapse:collapse; font-size:12.5px;">
            <thead>
              <tr style="background:#0D7A5F; color:#fff;">
                <th style="padding:6px; text-align:left;">${tr('tbl_phase', activeLang)}</th>
                <th style="padding:6px; text-align:center;">${tr('tbl_chrom', activeLang)}</th>
                <th style="padding:6px; text-align:center;">${tr('tbl_dna', activeLang)}</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;
    }

    inp2n.addEventListener('input', () => {
      if (inp2n.value !== '') {
        inpC.value = inp2n.value;
      }
    });

    container.querySelector('#btnSolveMit').addEventListener('click', solveMitosis);
    container.querySelector('#btnMitHuman').addEventListener('click', () => {
      inp2n.value = '46';
      inpC.value = '46';
      solveMitosis();
    });
    container.querySelector('#btnMitDros').addEventListener('click', () => {
      inp2n.value = '8';
      inpC.value = '8';
      solveMitosis();
    });

    solveMitosis();
  }

  if (typeof window !== 'undefined') {
    window.renderEnergiyaModule = renderEnergiyaModule;
    window.renderOziqModule = renderOziqModule;
    window.renderMitozModule = renderMitozModule;
  }
})();
