// ============================================================================
// BIOHELIX V8.0 — VIRTUAL LABORATORIYA (7 TA TAJRIBA + OSMOS GRAFIGI),
// SISTEMATIKA (3 TILLIK) VA FOTOSINTEZ + 52 TA IRSIY BELGI VA PENNET KATAGI
// 100% UZ / EN / RU sinxron (i18n.js -> I18N, HEREDITARY_TRAITS_52, t() bilan)
// ============================================================================

(function () {
  'use strict';

  function tr(key, lang) {
    if (typeof window !== 'undefined' && typeof window.t === 'function') {
      return window.t(key, lang);
    }
    return key;
  }

  function getActiveLang(lang) {
    return lang || (typeof window !== 'undefined' && window.BIOHELIX_LANG) || 'uz';
  }

  // ==========================================================================
  // 1. 7 TA 3D VIRTUAL LABORATORIYA VA OSMOS / PLAZMOLIZ DINAMIK GRAFIGI
  // ==========================================================================
  const LAB_EXPERIMENTS = [
    {
      id: 'osmosis',
      titleKey: 'lab_exp1',
      p1: {
        labelKey: 'lab_osm_concLbl',
        min: 0, max: 10, val: 5.0, step: 0.1
      },
      p2: {
        label: { uz: 'Harorat (°C)', ru: 'Температура (°C)', en: 'Temperature (°C)' },
        min: 5, max: 45, val: 22, step: 1
      }
    },
    {
      id: 'enzyme',
      titleKey: 'lab_exp2',
      p1: {
        label: { uz: 'Muhit harorati (°C)', ru: 'Температура (°C)', en: 'Temperature (°C)' },
        min: 0, max: 80, val: 37, step: 1
      },
      p2: {
        label: { uz: 'Muhit pH darajasi', ru: 'Уровень pH', en: 'pH level' },
        min: 2, max: 12, val: 7.0, step: 0.5
      }
    },
    {
      id: 'photo_lab',
      titleKey: 'lab_exp3',
      p1: {
        label: { uz: 'Yorug‘lik intensivligi (%)', ru: 'Интенсивность света (%)', en: 'Light intensity (%)' },
        min: 0, max: 100, val: 75, step: 5
      },
      p2: {
        label: { uz: 'Suvdagi CO₂ miqdori (%)', ru: 'Концентрация CO₂ (%)', en: 'Dissolved CO₂ (%)' },
        min: 10, max: 100, val: 60, step: 5
      }
    },
    {
      id: 'microscope',
      titleKey: 'lab_exp4',
      p1: {
        label: { uz: 'Kattalashtirish (1: 100×, 2: 400×, 3: 1000×)', ru: 'Увеличение (1: 100×, 2: 400×, 3: 1000×)', en: 'Magnification (1: 100×, 2: 400×, 3: 1000×)' },
        min: 1, max: 3, val: 2, step: 1
      },
      p2: {
        label: { uz: 'Mitoz bosqichi (1: Pro, 2: Meta, 3: Ana, 4: Telo)', ru: 'Фаза митоза (1: Про, 2: Мета, 3: Ана, 4: Тело)', en: 'Mitosis phase (1: Pro, 2: Meta, 3: Ana, 4: Telo)' },
        min: 1, max: 4, val: 2, step: 1
      }
    },
    {
      id: 'gel',
      titleKey: 'lab_exp5',
      p1: {
        label: { uz: 'Etanol / Kuchlanish (%)', ru: 'Концентрация этанола / Напряжение (%)', en: 'Ethanol / Voltage (%)' },
        min: 10, max: 100, val: 80, step: 5
      },
      p2: {
        label: { uz: 'Tajriba vaqti (daqiqa)', ru: 'Время опыта (мин)', en: 'Run time (min)' },
        min: 5, max: 60, val: 30, step: 5
      }
    },
    {
      id: 'transpiration',
      titleKey: 'lab_exp6',
      p1: {
        label: { uz: 'Shamol tezligi (m/s)', ru: 'Скорость ветра (м/с)', en: 'Wind speed (m/s)' },
        min: 0, max: 10, val: 4, step: 1
      },
      p2: {
        label: { uz: 'Havo namligi (%)', ru: 'Влажность воздуха (%)', en: 'Air humidity (%)' },
        min: 10, max: 95, val: 40, step: 5
      }
    },
    {
      id: 'heart',
      titleKey: 'lab_exp7',
      p1: {
        label: { uz: 'Jismoniy yuklama / Adrenalin (%)', ru: 'Нагрузка / Адреналин (%)', en: 'Workload / Adrenaline (%)' },
        min: 0, max: 100, val: 25, step: 5
      },
      p2: {
        label: { uz: 'Kaliy ionlari (K⁺) darajasi', ru: 'Уровень ионов K⁺', en: 'Potassium (K⁺) level' },
        min: 0, max: 10, val: 3, step: 1
      }
    }
  ];

  function renderLaboratoriyaModule(container, lang) {
    if (!container) return;
    const activeLang = getActiveLang(lang);
    let activeExpIdx = 0;
    let animFrameId = null;

    // Osmosis dynamic time-series buffer
    let osmTime = 0;
    let osmCurrentDeltaM = 0; // % change in cell mass
    let osmHistory = []; // array of { t, dm }

    function resetOsmosisSeries(conc) {
      osmTime = 0;
      osmCurrentDeltaM = 0;
      osmHistory = [{ t: 0, dm: 0 }];
    }

    container.innerHTML = `
      <div class="card-panel">
        <div class="col-field-row">
          <label for="labSelect">${tr('lab_selectLbl', activeLang)}</label>
          <select id="labSelect" class="bio-input">
            ${LAB_EXPERIMENTS.map((e, i) => `<option value="${i}">${tr(e.titleKey, activeLang)}</option>`).join('')}
          </select>
        </div>

        <div id="osmosisQuickBar" style="margin-top:8px; padding:8px 10px; background:#F0FDF4; border:1px solid #BBF7D0; border-radius:10px;">
          <div style="font-weight:800; font-size:12.5px; color:#065F46; margin-bottom:6px;">
            🧪 ${tr('lab_osm_title', activeLang)}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="clear-mini-btn osm-preset-btn" data-conc="0.1" style="background:#DBEAFE; color:#1E40AF; border:1px solid #93C5FD; font-weight:700;">
              ${tr('lab_osm_hypo', activeLang)}
            </button>
            <button type="button" class="clear-mini-btn osm-preset-btn" data-conc="0.9" style="background:#DCFCE7; color:#166534; border:1px solid #86EFAC; font-weight:700;">
              ${tr('lab_osm_iso', activeLang)}
            </button>
            <button type="button" class="clear-mini-btn osm-preset-btn" data-conc="5.0" style="background:#FEE2E2; color:#991B1B; border:1px solid #FCA5A5; font-weight:700;">
              ${tr('lab_osm_hyper', activeLang)}
            </button>
          </div>
          <div id="osmStateBadge" style="margin-top:6px; font-size:12px; font-weight:700; color:#0D7A5F;">
            ${tr('lab_osm_statePlasm', activeLang)}
          </div>
        </div>

        <div class="lab-canvas-stage" style="margin-top:8px;">
          <canvas id="lab3dCanvas" style="width:100%; height:300px; display:block; border-radius:18px; box-shadow:0 14px 30px #0006;"></canvas>
        </div>

        <div id="osmChartWrap" style="margin-top:10px; background:#0F172A; border-radius:12px; padding:8px 10px; border:1px solid #1E293B;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <span style="font-size:12px; font-weight:700; color:#E2E8F0;">📈 ${tr('lab_osm_chartTitle', activeLang)}</span>
            <span id="osmDeltaReadout" style="font-size:12px; font-weight:800; color:#34D399;">Δm = 0.0%</span>
          </div>
          <canvas id="osmChartCanvas" style="width:100%; height:135px; display:block;"></canvas>
        </div>

        <div class="gen-parents-row" style="margin-top:10px;">
          <div class="col-field-row">
            <label id="labP1Label" for="labP1Range"></label>
            <div style="display:flex; align-items:center; gap:8px;">
              <input id="labP1Range" type="range" class="lab-slider" style="flex:1;" />
              <span id="labP1Val" class="lab-val-badge"></span>
            </div>
          </div>
          <div class="col-field-row">
            <label id="labP2Label" for="labP2Range"></label>
            <div style="display:flex; align-items:center; gap:8px;">
              <input id="labP2Range" type="range" class="lab-slider" style="flex:1;" />
              <span id="labP2Val" class="lab-val-badge"></span>
            </div>
          </div>
        </div>

        <div style="margin-top:8px; display:flex; justify-content:flex-end;">
          <button type="button" id="btnResetLabExp" class="clear-mini-btn">${tr('lab_startBtn', activeLang)}</button>
        </div>

        <div class="seq-res-item" style="margin-top:10px;">
          <strong>${tr('lab_obsTitle', activeLang)}</strong>
          <div id="labObsText" style="margin-top:4px; font-size:12.5px; line-height:1.45;">—</div>
        </div>
      </div>
    `;

    const sel = container.querySelector('#labSelect');
    const osmQuickBar = container.querySelector('#osmosisQuickBar');
    const osmStateBadge = container.querySelector('#osmStateBadge');
    const osmChartWrap = container.querySelector('#osmChartWrap');
    const osmDeltaReadout = container.querySelector('#osmDeltaReadout');
    const osmChartCanvas = container.querySelector('#osmChartCanvas');
    const osmChartCtx = osmChartCanvas.getContext('2d');

    const p1Range = container.querySelector('#labP1Range');
    const p2Range = container.querySelector('#labP2Range');
    const p1Label = container.querySelector('#labP1Label');
    const p2Label = container.querySelector('#labP2Label');
    const p1Val = container.querySelector('#labP1Val');
    const p2Val = container.querySelector('#labP2Val');
    const obsText = container.querySelector('#labObsText');
    const canvas = container.querySelector('#lab3dCanvas');
    const ctx = canvas.getContext('2d');

    function setupExperiment(idx) {
      activeExpIdx = idx;
      const exp = LAB_EXPERIMENTS[idx];
      p1Label.textContent = exp.p1.labelKey ? tr(exp.p1.labelKey, activeLang) : (exp.p1.label[activeLang] || exp.p1.label.uz);
      p1Range.min = exp.p1.min;
      p1Range.max = exp.p1.max;
      p1Range.step = exp.p1.step;
      p1Range.value = exp.p1.val;

      p2Label.textContent = exp.p2.label[activeLang] || exp.p2.label.uz;
      p2Range.min = exp.p2.min;
      p2Range.max = exp.p2.max;
      p2Range.step = exp.p2.step;
      p2Range.value = exp.p2.val;

      const isOsm = exp.id === 'osmosis';
      osmQuickBar.style.display = isOsm ? 'block' : 'none';
      osmChartWrap.style.display = isOsm ? 'block' : 'none';
      if (isOsm) {
        resetOsmosisSeries(exp.p1.val);
      }
      updateReadout();
    }

    function updateReadout() {
      const v1 = parseFloat(p1Range.value);
      const v2 = parseFloat(p2Range.value);
      p1Val.textContent = LAB_EXPERIMENTS[activeExpIdx].id === 'osmosis' ? `${v1.toFixed(1)}%` : v1;
      p2Val.textContent = v2;
      const id = LAB_EXPERIMENTS[activeExpIdx].id;

      if (id === 'osmosis') {
        if (v1 > 0.95) {
          osmStateBadge.textContent = tr('lab_osm_statePlasm', activeLang);
          osmStateBadge.style.color = '#DC2626';
          obsText.textContent = activeLang === 'ru'
            ? `Гипертонический раствор (${v1.toFixed(1)}% NaCl > 0.9%): вода выходит из вакуоли в наружный раствор (экзосмос), протопласт отходит от клеточной стенки — наблюдается плазмолиз (Δm < 0).`
            : (activeLang === 'en'
              ? `Hypertonic solution (${v1.toFixed(1)}% NaCl > 0.9%): water exits the central vacuole via exosmosis, causing protoplast shrinkage away from the cell wall — plasmolysis (Δm < 0).`
              : `Gipertonik eritma (${v1.toFixed(1)}% NaCl > 0.9%): suv vakuoladan tashqi eritmaga chiqadi (ekzoosmos), sitoplazma hujayra qobig‘idan ajraladi — plazmoliz kuzatiladi (Δm < 0).`);
        } else if (v1 < 0.85) {
          osmStateBadge.textContent = tr('lab_osm_stateTurgor', activeLang);
          osmStateBadge.style.color = '#2563EB';
          obsText.textContent = activeLang === 'ru'
            ? `Гипотонический раствор (${v1.toFixed(1)}% NaCl < 0.9%): вода поступает в клетку (эндосмос), центральная вакуоль расширяется и повышает тургорное давление (деплазмолиз, Δm > 0).`
            : (activeLang === 'en'
              ? `Hypotonic solution (${v1.toFixed(1)}% NaCl < 0.9%): water enters the cell via endosmosis, expanding the vacuole and increasing turgor pressure (deplasmolysis, Δm > 0).`
              : `Gipotonik eritma (${v1.toFixed(1)}% NaCl < 0.9%): suv hujayra ichiga kiradi (endoosmos), vakuola kengayib turgor bosimi ortadi (deplazmoliz, Δm > 0).`);
        } else {
          osmStateBadge.textContent = tr('lab_osm_stateIso', activeLang);
          osmStateBadge.style.color = '#059669';
          obsText.textContent = activeLang === 'ru'
            ? `Изотонический раствор (~0.9% NaCl): осмотическое давление внутри клетки и в среде равно, поток воды сбалансирован (Δm ≈ 0%).`
            : (activeLang === 'en'
              ? `Isotonic solution (~0.9% NaCl): intracellular and extracellular osmotic pressures are equal; net water flux is zero (Δm ≈ 0%).`
              : `Izotonik eritma (~0.9% NaCl): hujayra ichi va tashqi muhit osmotik bosimi teng, suv almashinuvi dinamik muvozanatda (Δm ≈ 0%).`);
        }
      } else if (id === 'enzyme') {
        if (v1 > 55) {
          obsText.textContent = activeLang === 'ru'
            ? `При ${v1}°C белковый фермент каталаза денатурирует! Расщепление H₂O₂ прекратилось.`
            : (activeLang === 'en'
              ? `At ${v1}°C, catalase protein undergoes thermal denaturation! H₂O₂ decomposition stops.`
              : `${v1}°C haroratda oqsil tabiatli katalaza fermenti denaturatsiyaga uchradi! Reaksiya to‘xtadi.`);
        } else if (v1 >= 34 && v1 <= 40 && v2 >= 6.5 && v2 <= 7.5) {
          obsText.textContent = activeLang === 'ru'
            ? `Оптимум (${v1}°C, pH ${v2}): каталаза максимально ускоряет расщепление 2H₂O₂ → 2H₂O + O₂↑!`
            : (activeLang === 'en'
              ? `Optimal conditions (${v1}°C, pH ${v2}): catalase maximizes 2H₂O₂ → 2H₂O + O₂↑ bubble release!`
              : `Optimum sharoit (${v1}°C, pH ${v2}): katalaza 2H₂O₂ → 2H₂O + O₂↑ reaksiyasini maksimal tezlatmoqda!`);
        } else {
          obsText.textContent = activeLang === 'ru'
            ? `Умеренная активность фермента (${v1}°C, pH ${v2}): пузырьки O₂ выделяются медленнее.`
            : (activeLang === 'en'
              ? `Moderate enzyme activity (${v1}°C, pH ${v2}): oxygen bubbles evolve at a slower rate.`
              : `O‘rtacha ferment faolligi (${v1}°C, pH ${v2}): kislorod pufakchalari sekinroq ajralmoqda.`);
        }
      } else if (id === 'photo_lab') {
        const rate = Math.round((v1 * v2) / 100);
        obsText.textContent = activeLang === 'ru'
          ? `Интенсивность фотосинтеза: ${rate} пуз./мин O₂. Увеличение света и CO₂ ускоряет синтез глюкозы.`
          : (activeLang === 'en'
            ? `Photosynthesis rate: ${rate} O₂ bubbles/min. Higher light intensity and CO₂ boost glucose synthesis.`
            : `Fotosintez jadalligi: ${rate} pufakcha/daq O₂. Yorug‘lik va CO₂ ortishi organik modda sintezini tezlatadi.`);
      } else if (id === 'microscope') {
        const mags = ['100×', '400×', '1000×'];
        const stagesUz = [
          'Profaza (2n 4c): Xromosomalar spirallashadi, yadro qobig‘i eriydi.',
          'Metafaza (2n 4c): Xromosomalar hujayra ekvatorida bir tekis tiziladi.',
          'Anafaza (4n 4c): Xromatidlar qutblarga tortiladi.',
          'Telofaza (har birida 2n 2c): Ikki yangi qiz yadro shakllanadi.'
        ];
        const stagesRu = [
          'Профаза (2n 4c): Спирализация хромосом, растворение ядерной оболочки.',
          'Метафаза (2n 4c): Выстраивание хромосом по экватору клетки.',
          'Анафаза (4n 4c): Расхождение сестринских хроматид к полюсам.',
          'Телофаза (2n 2c в каждой): Формирование двух дочерних ядер.'
        ];
        const stagesEn = [
          'Prophase (2n 4c): Chromosomes condense and nuclear envelope breaks down.',
          'Metaphase (2n 4c): Chromosomes align along the equatorial metaphase plate.',
          'Anaphase (4n 4c): Sister chromatids separate toward opposite poles.',
          'Telophase (2n 2c each): Two daughter nuclei re-form.'
        ];
        const stArr = activeLang === 'ru' ? stagesRu : (activeLang === 'en' ? stagesEn : stagesUz);
        obsText.textContent = `${mags[v1 - 1]} | ${stArr[v2 - 1]}`;
      } else if (id === 'gel') {
        const dist = Math.round((v1 / 100) * (v2 / 60) * 100);
        obsText.textContent = activeLang === 'ru'
          ? `При добавлении охлаждённого этанола (${v1}%) нити ДНК осаждаются на границе фаз (выход ~${dist}%).`
          : (activeLang === 'en'
            ? `Adding cold ethanol (${v1}%) precipitates white genomic DNA strands out of aqueous lysate (~${dist}% yield).`
            : `Sovutilgan etanol (${v1}%) qo‘shilganda lizis eritmasidan oq ipchalar ko‘rinishida DNK cho‘kmaga tushadi (~${dist}% chiqish).`);
      } else if (id === 'transpiration') {
        const trRate = Math.max(1, Math.round(v1 * 8 + (100 - v2) * 0.6));
        obsText.textContent = activeLang === 'ru'
          ? `Скорость транспирации: ${trRate} мм/мин. Ветер и сухой воздух усиливают испарение воды через устьица.`
          : (activeLang === 'en'
            ? `Transpiration rate: ${trRate} mm/min. Higher wind speed and lower humidity accelerate stomatal water loss.`
            : `Suv bug‘lanish tezligi: ${trRate} mm/daq. Shamol kuchayib, havo namligi kamayganda barg og‘izchalari orqali transpiratsiya tezlashadi.`);
      } else if (id === 'heart') {
        const bpm = Math.max(35, Math.min(185, Math.round(70 + v1 * 1.1 - v2 * 3.5)));
        obsText.textContent = activeLang === 'ru'
          ? `Частота сердечных сокращений: ${bpm} уд./мин. Адреналин учащает ритм, а избыток ионов K⁺ замедляет.`
          : (activeLang === 'en'
            ? `Heart rate: ${bpm} bpm. Adrenaline accelerates pacemaker firing, whereas elevated K⁺ slows conduction.`
            : `Yurak qisqarishlari soni: ${bpm} zarba/daq. Adrenalin yurak urishini tezlatadi, ortiqcha K⁺ esa sekinlashtiradi.`);
      }
    }

    container.querySelectorAll('.osm-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = parseFloat(btn.dataset.conc);
        p1Range.value = c;
        resetOsmosisSeries(c);
        updateReadout();
      });
    });

    container.querySelector('#btnResetLabExp').addEventListener('click', () => {
      setupExperiment(activeExpIdx);
    });

    function drawOsmosisChart(conc, temp) {
      if (!document.getElementById('osmChartCanvas')) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = osmChartCanvas.getBoundingClientRect();
      if (rect.width > 0 && osmChartCanvas.width !== Math.round(rect.width * dpr)) {
        osmChartCanvas.width = Math.round(rect.width * dpr);
        osmChartCanvas.height = Math.round(rect.height * dpr);
      }
      const w = osmChartCanvas.width / dpr;
      const h = osmChartCanvas.height / dpr;
      if (w <= 0 || h <= 0) return;

      // Target equilibrium delta-mass (%) relative to isotonic 0.9% NaCl
      // Hypotonic (0.1%) -> up to +24%, Isotonic (0.9%) -> 0%, Hypertonic (5.0%..10%) -> down to -36%
      let targetDm = 0;
      if (conc < 0.9) {
        targetDm = ((0.9 - conc) / 0.9) * 26;
      } else if (conc > 0.9) {
        targetDm = -Math.min(38, ((conc - 0.9) / 9.1) * 42);
      }
      const rateFactor = 0.025 * (0.7 + temp / 45);
      osmCurrentDeltaM += (targetDm - osmCurrentDeltaM) * rateFactor;
      osmTime += 0.25;
      osmHistory.push({ t: osmTime, dm: osmCurrentDeltaM });
      if (osmHistory.length > 140) {
        osmHistory.shift();
      }

      const sign = osmCurrentDeltaM > 0.2 ? '+' : '';
      osmDeltaReadout.textContent = `Δm = ${sign}${osmCurrentDeltaM.toFixed(1)}%`;
      osmDeltaReadout.style.color = osmCurrentDeltaM > 0.5 ? '#60A5FA' : (osmCurrentDeltaM < -0.5 ? '#F87171' : '#34D399');

      osmChartCtx.save();
      osmChartCtx.scale(dpr, dpr);
      osmChartCtx.clearRect(0, 0, w, h);

      const padL = 36, padR = 12, padT = 12, padB = 18;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const zeroY = padT + plotH * 0.45; // +30% top, -40% bottom

      // Horizontal grid & labels (+20%, 0%, -20%, -35%)
      const ticks = [
        { val: 20, lbl: '+20%' },
        { val: 0, lbl: '0%' },
        { val: -20, lbl: '-20%' },
        { val: -35, lbl: '-35%' }
      ];
      osmChartCtx.font = '10px sans-serif';
      ticks.forEach(tk => {
        const y = zeroY - (tk.val / 35) * (plotH * 0.5);
        osmChartCtx.strokeStyle = tk.val === 0 ? 'rgba(148, 163, 184, 0.55)' : 'rgba(51, 65, 85, 0.6)';
        osmChartCtx.lineWidth = tk.val === 0 ? 1.4 : 1;
        osmChartCtx.beginPath();
        osmChartCtx.moveTo(padL, y);
        osmChartCtx.lineTo(w - padR, y);
        osmChartCtx.stroke();

        osmChartCtx.fillStyle = '#94A3B8';
        osmChartCtx.fillText(tk.lbl, 4, y + 3);
      });

      // Plot curve
      if (osmHistory.length > 1) {
        osmChartCtx.strokeStyle = osmCurrentDeltaM > 0.5 ? '#38BDF8' : (osmCurrentDeltaM < -0.5 ? '#FB7185' : '#34D399');
        osmChartCtx.lineWidth = 2.5;
        osmChartCtx.beginPath();
        osmHistory.forEach((pt, idx) => {
          const x = padL + (idx / Math.max(1, osmHistory.length - 1)) * plotW;
          const y = zeroY - (pt.dm / 35) * (plotH * 0.5);
          if (idx === 0) osmChartCtx.moveTo(x, y);
          else osmChartCtx.lineTo(x, y);
        });
        osmChartCtx.stroke();

        // Current point dot
        const lastX = padL + plotW;
        const lastY = zeroY - (osmCurrentDeltaM / 35) * (plotH * 0.5);
        osmChartCtx.fillStyle = '#FFFFFF';
        osmChartCtx.beginPath();
        osmChartCtx.arc(lastX, lastY, 3.8, 0, Math.PI * 2);
        osmChartCtx.fill();
      }

      osmChartCtx.restore();
    }

    let animTick = 0;
    function renderLoop() {
      if (!document.getElementById('lab3dCanvas')) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && (canvas.width !== Math.round(rect.width * dpr))) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Background 3D laboratory chamber
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#0B3B2E');
      bgGrad.addColorStop(1, '#135E4A');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 3D xona: perspektiva poli, nur va suzuvchi zarralar
      ctx.strokeStyle = '#5eead433'; ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * w * 0.04, h * 0.62); ctx.lineTo(w / 2 + i * w * 0.16, h); ctx.stroke(); }
      for (let i = 0; i < 7; i++) { const y = h * (0.62 + 0.38 * Math.pow((i + (animTick % 1)) / 7, 2)); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      const glow = ctx.createRadialGradient(w / 2, h * 0.3, 5, w / 2, h * 0.3, w * 0.6);
      glow.addColorStop(0, '#99f6e455'); glow.addColorStop(1, '#99f6e400');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) { const z = 0.3 + (i % 7) / 10; ctx.fillStyle = `rgba(204,251,241,${z * 0.5})`; ctx.beginPath(); ctx.arc((i * 83) % w, h - ((i * 47 + animTick * 20 * z) % h), z * 3, 0, 7); ctx.fill(); }
      const v1 = parseFloat(p1Range.value);
      const v2 = parseFloat(p2Range.value);
      const id = LAB_EXPERIMENTS[activeExpIdx].id;
      animTick += 0.04;

      if (id === 'osmosis') {
        drawOsmosisChart(v1, v2);

        // Plant cell wall + shrinking/swelling protoplast synced with osmCurrentDeltaM
        const shrink = Math.min(38, Math.max(-8, -osmCurrentDeltaM * 0.95));
        ctx.strokeStyle = '#6EE7B7';
        ctx.lineWidth = 6;
        ctx.strokeRect(w * 0.22, h * 0.14, w * 0.56, h * 0.72);

        // Protoplast membrane
        ctx.fillStyle = 'rgba(52, 211, 153, 0.36)';
        ctx.strokeStyle = '#A7F3D0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(
          w * 0.22 + 6 + shrink,
          h * 0.14 + 6 + shrink * 0.65,
          w * 0.56 - 12 - shrink * 2,
          h * 0.72 - 12 - shrink * 1.3,
          24
        );
        ctx.fill();
        ctx.stroke();

        // Central vacuole
        ctx.fillStyle = 'rgba(96, 165, 250, 0.58)';
        ctx.beginPath();
        ctx.ellipse(
          w * 0.5,
          h * 0.5,
          Math.max(16, w * 0.18 - shrink * 0.85),
          Math.max(12, h * 0.19 - shrink * 0.6),
          0, 0, Math.PI * 2
        );
        ctx.fill();

        // Animated water molecules crossing membrane
        ctx.fillStyle = '#BAE6FD';
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2 + animTick * 0.3;
          const dir = v1 > 0.95 ? 1 : (v1 < 0.85 ? -1 : 0);
          const wave = dir === 0 ? Math.sin(animTick * 2 + i) * 5 : ((animTick * 18 * dir + i * 7) % 26);
          const dist = w * 0.26 + wave;
          const wx = w * 0.5 + Math.cos(angle) * dist;
          const wy = h * 0.5 + Math.sin(angle) * (dist * 0.6);
          ctx.beginPath();
          ctx.arc(wx, wy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (id === 'enzyme' || id === 'photo_lab') {
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 3;
        ctx.strokeRect(w * 0.35, h * 0.15, w * 0.3, h * 0.72);
        ctx.fillStyle = id === 'enzyme' ? 'rgba(251, 191, 36, 0.28)' : 'rgba(16, 185, 129, 0.32)';
        ctx.fillRect(w * 0.35 + 2, h * 0.32, w * 0.3 - 4, h * 0.55 - 2);

        const activeRate = id === 'enzyme'
          ? (v1 > 55 ? 0 : Math.max(2, 22 - Math.abs(v1 - 37) * 0.5))
          : Math.max(1, (v1 * v2) / 450);

        ctx.fillStyle = '#E0F2FE';
        for (let i = 0; i < Math.round(activeRate); i++) {
          const bx = w * 0.4 + ((i * 29) % (w * 0.2));
          const by = h * 0.82 - (((animTick * 28 + i * 37) % (h * 0.48)));
          ctx.beginPath();
          ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (id === 'microscope') {
        const r = Math.min(w, h) * 0.4;
        ctx.fillStyle = '#ECFDF5';
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, r, 0, Math.PI * 2);
        ctx.fill();

        const scale = 0.7 + v1 * 0.25;
        ctx.strokeStyle = '#047857';
        ctx.lineWidth = 4;
        const spread = v2 === 3 ? 24 : (v2 === 4 ? 34 : 0);
        for (let i = -2; i <= 2; i++) {
          const offset = Math.sin(animTick + i) * 2;
          ctx.beginPath();
          ctx.moveTo(w * 0.5 - spread * scale + offset, h * 0.5 + i * 11 * scale);
          ctx.lineTo(w * 0.5 - (spread - 10) * scale + offset, h * 0.5 + i * 11 * scale);
          ctx.moveTo(w * 0.5 + spread * scale - offset, h * 0.5 + i * 11 * scale);
          ctx.lineTo(w * 0.5 + (spread - 10) * scale - offset, h * 0.5 + i * 11 * scale);
          ctx.stroke();
        }
      } else if (id === 'gel') {
        // DNA precipitation / electrophoresis visualization
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 3;
        ctx.strokeRect(w * 0.34, h * 0.14, w * 0.32, h * 0.72);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.fillRect(w * 0.34 + 2, h * 0.46, w * 0.32 - 4, h * 0.40 - 2);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
        ctx.fillRect(w * 0.34 + 2, h * 0.22, w * 0.32 - 4, h * 0.24);

        // White DNA strands precipitating at interphase
        const strands = Math.round((v1 / 100) * (v2 / 60) * 18);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.8;
        for (let i = 0; i < strands; i++) {
          const sx = w * 0.38 + ((i * 19) % (w * 0.24));
          const sy = h * 0.45 - ((i * 7 + Math.sin(animTick + i) * 3) % 28);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(sx + 6, sy - 6, sx - 2, sy - 12);
          ctx.stroke();
        }
      } else if (id === 'transpiration') {
        ctx.strokeStyle = '#A7F3D0';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(w * 0.2, h * 0.65);
        ctx.lineTo(w * 0.78, h * 0.65);
        ctx.stroke();
        const shift = ((animTick * (v1 + 1) * (100 - v2) * 0.12) % (w * 0.45));
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(w * 0.22 + shift, h * 0.65 - 2.5, w * 0.55 - shift, 5);
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.ellipse(w * 0.22, h * 0.42, 34, 18, -0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (id === 'heart') {
        const bpm = Math.max(35, Math.min(185, Math.round(70 + v1 * 1.1 - v2 * 3.5)));
        const beat = Math.pow(Math.sin(animTick * (bpm / 45)), 8);
        const rad = 28 + beat * 9;
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(w * 0.25, h * 0.5, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = w * 0.44; x < w * 0.92; x += 3) {
          const phase = ((x * 0.08 + animTick * (bpm / 25)) % (Math.PI * 2));
          const spike = phase < 0.4 ? -Math.sin(phase * 7.8) * 32 : 0;
          const y = h * 0.5 + spike;
          if (x === w * 0.44) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.restore();
      animFrameId = requestAnimationFrame(renderLoop);
    }

    sel.addEventListener('change', () => setupExperiment(parseInt(sel.value, 10)));
    p1Range.addEventListener('input', updateReadout);
    p2Range.addEventListener('input', updateReadout);

    setupExperiment(0);
    renderLoop();
  }

  // ==========================================================================
  // 2. SISTEMATIKA (O'SIMLIK VA HAYVONLAR TAKSONOMIYASI — 3 TILLIK)
  // ==========================================================================
  const TAXONOMY_DB = [
    {
      kingdom: 'plant',
      rank: { uz: 'Bo‘lim / Sinf', ru: 'Отдел / Класс', en: 'Division / Class' },
      name: {
        uz: 'Yashil suvo‘tlar (Xlamidomonada, Ulotriks, Spirogira)',
        ru: 'Зелёные водоросли (Хламидомонада, Улотрикс, Спирогира)',
        en: 'Green Algae (Chlamydomonas, Ulothrix, Spirogyra)'
      },
      formula: {
        uz: 'Tuban o‘simliklar • Xromatofor',
        ru: 'Низшие растения • Хроматофор',
        en: 'Thallophytes • Chromatophore'
      },
      traits: {
        uz: 'To‘qima va organlarga bo‘linmagan (tallom). Xlorofill xromatoforda joylashgan. Zoosporalar va kon’yugatsiya yo‘li bilan ko‘payadi.',
        ru: 'Тело не расчленено на ткани и органы (таллом). Хлорофилл в хроматофоре. Размножаются зооспорами и конъюгацией.',
        en: 'Body is a thallus lacking true tissues/organs. Chlorophyll housed in chromatophores. Reproduces via zoospores and conjugation.'
      }
    },
    {
      kingdom: 'plant',
      rank: { uz: 'Bo‘lim', ru: 'Отдел', en: 'Division' },
      name: {
        uz: 'Yo‘sintoifa (Funariya, Sfagnum)',
        ru: 'Моховидные (Кукушкин лён, Сфагнум)',
        en: 'Bryophytes (Funaria, Sphagnum)'
      },
      formula: {
        uz: 'Sporali yuksak o‘simliklar',
        ru: 'Высшие споровые растения',
        en: 'Non-vascular spore plants'
      },
      traits: {
        uz: 'Poya va bargga ega, ildizi yo‘q (rizoidli). Hayot siklida gametofit ustunlik qiladi. Urchiqsimon sporangiy ko‘sakchasi bor.',
        ru: 'Имеют стебель и листья, корни отсутствуют (ризоиды). В жизненном цикле преобладает гаметофит.',
        en: 'Possess stems and leaves but lack true roots (rhizoids). Gametophyte generation dominates the life cycle.'
      }
    },
    {
      kingdom: 'plant',
      rank: { uz: 'Bo‘lim', ru: 'Отдел', en: 'Division' },
      name: {
        uz: 'Qirqquloqtoifa (Erkak qirqquloq, Suv qirqqulog‘i)',
        ru: 'Папоротниковидные (Щитовник мужской, Сальвиния)',
        en: 'Pteridophytes (Dryopteris, Salvinia)'
      },
      formula: {
        uz: 'Sporali yuksak o‘simliklar',
        ru: 'Высшие споровые растения',
        en: 'Vascular spore plants'
      },
      traits: {
        uz: 'Ildizpoya, poya va patsimon qirqilgan barglarga (vayya) ega. Sporofit ustunlik qiladi; o‘simtasi (gametofit) yuraksimon.',
        ru: 'Имеют корневище, стебель и перистые листья (вайи). Преобладает спорофит; заросток сердцевидный.',
        en: 'Possess rhizomes, stems, and pinnate fronds. Sporophyte dominates; prothallus (gametophyte) is heart-shaped.'
      }
    },
    {
      kingdom: 'plant',
      rank: { uz: 'Bo‘lim', ru: 'Отдел', en: 'Division' },
      name: {
        uz: 'Ochiq urug‘lilar (Qarag‘ay, Archa, Sekvoyya, Ginkgo)',
        ru: 'Голосеменные (Сосна, Можжевельник, Секвойя, Гинкго)',
        en: 'Gymnosperms (Pine, Juniper, Sequoia, Ginkgo)'
      },
      formula: {
        uz: 'Urug‘li • Qubba (shishka)',
        ru: 'Семенные • Шишка',
        en: 'Seed plants • Cones'
      },
      traits: {
        uz: 'Mevasi va guli yo‘q, urug‘kurtaklari qubba tangachalarida ochiq joylashadi. Shamol yordamida changlanadi; qo‘sh urug‘lanish kuzatilmaydi.',
        ru: 'Нет цветков и плодов, семязачатки лежат открыто на чешуях шишек. Опыляются ветром; двойного оплодотворения нет.',
        en: 'Lack flowers and fruits; ovules lie exposed on cone scales. Wind-pollinated; no double fertilization.'
      }
    },
    {
      kingdom: 'plant',
      rank: { uz: 'Oila (Ikki urug‘pallali)', ru: 'Семейство (Двудольные)', en: 'Family (Dicotyledons)' },
      name: {
        uz: 'Ra’nodoshlar (Olma, O‘rik, Na’matak, Qulupnay)',
        ru: 'Розоцветные (Яблоня, Абрикос, Шиповник, Клубника)',
        en: 'Rosaceae (Apple, Apricot, Dog Rose, Strawberry)'
      },
      formula: {
        uz: 'Gk₅ Gt₅ Ch∞ U₁ yoki U∞',
        ru: 'Ч₅ Л₅ Т∞ П₁ или П∞',
        en: 'K₅ C₅ A∞ G₁ or G∞'
      },
      traits: {
        uz: 'Barglari yonbargchali. Guli to‘g‘ri, 5 a’zoli, qo‘sh gulqo‘rg‘onli. Mevasi — olma, danakli yoki yig‘ma yong‘oqcha.',
        ru: 'Листья с прилистниками. Цветок правильный, 5-членный, с двойным околоцветником. Плод — яблоко, костянка или многоорешек.',
        en: 'Leaves with stipules. Actinomorphic 5-merous flowers with double perianth. Fruit is pome, drupe, or achene aggregate.'
      }
    },
    {
      kingdom: 'plant',
      rank: { uz: 'Oila (Ikki urug‘pallali)', ru: 'Семейство (Двудольные)', en: 'Family (Dicotyledons)' },
      name: {
        uz: 'Dukkakdoshlar (No‘xat, Loviya, Beda, Yantoq)',
        ru: 'Бобовые (Горох, Фасоль, Люцерна, Верблюжья колючка)',
        en: 'Fabaceae (Pea, Bean, Alfalfa, Camelthorn)'
      },
      formula: {
        uz: 'Gk(₅) Gt₁₊₂₊(₂) Ch(₉)₊₁ U₁',
        ru: 'Ч(₅) Л₁₊₂₊(₂) Т(₉)₊₁ П₁',
        en: 'K(₅) C₁₊₂₊(₂) A(₉)₊₁ G₁'
      },
      traits: {
        uz: 'Ildizida tuganak bakteriyalar (azot to‘plovchi) yashaydi. Gultojbarglari: yelkan, eshkak, qayiqcha. Mevasi — dukkak.',
        ru: 'На корнях клубеньковые азотфиксирующие бактерии. Лепестки: парус, вёсла, лодочка. Плод — боб.',
        en: 'Root nodules house nitrogen-fixing bacteria. Corolla has banner, wings, and keel. Fruit is a legume pod.'
      }
    },
    {
      kingdom: 'plant',
      rank: { uz: 'Oila (Ikki urug‘pallali)', ru: 'Семейство (Двудольные)', en: 'Family (Dicotyledons)' },
      name: {
        uz: 'Ituzumdoshlar (Kartoshka, Pomidor, Baqlajon, Tamaki)',
        ru: 'Паслёновые (Картофель, Томат, Баклажан, Табак)',
        en: 'Solanaceae (Potato, Tomato, Eggplant, Tobacco)'
      },
      formula: {
        uz: 'Gk(₅) Gt(₅) Ch₅ U₁',
        ru: 'Ч(₅) Л(₅) Т₅ П₁',
        en: 'K(₅) C(₅) A₅ G₁'
      },
      traits: {
        uz: 'Gulqo‘rg‘oni tutashgan 5 a’zoli. Tarkibida solanin alkaloidi uchraydi. Mevasi — rezavor yoki ko‘sakcha.',
        ru: 'Сростнолепестный 5-членный цветок. Содержат алкалоид соланин. Плод — ягода или коробочка.',
        en: 'Sympetalous 5-merous flower. Often contain solanine alkaloids. Fruit is a berry or capsule.'
      }
    },
    {
      kingdom: 'plant',
      rank: { uz: 'Oila (Ikki urug‘pallali)', ru: 'Семейство (Двудольные)', en: 'Family (Dicotyledons)' },
      name: {
        uz: 'Karamguldoshlar / Butguldoshlar (Karam, Rediska, Jag‘-jag‘)',
        ru: 'Крестоцветные / Капустные (Капуста, Редис, Пастушья сумка)',
        en: 'Brassicaceae (Cabbage, Radish, Shepherd’s Purse)'
      },
      formula: {
        uz: 'Gk₄ Gt₄ Ch₄₊₂ U₁',
        ru: 'Ч₄ Л₄ Т₄₊₂ П₁',
        en: 'K₄ C₄ A₄₊₂ G₁'
      },
      traits: {
        uz: 'Gultojbarglari xoch shaklida joylashgan, 4 ta uzun va 2 ta kalta changchili. Mevasi — qo‘zoq yoki qo‘zoqcha.',
        ru: 'Лепестки расположены крест-накрест, 4 длинные и 2 короткие тычинки. Плод — стручок или стручочек.',
        en: 'Cross-shaped 4 petals, tetradynamous stamens (4 long + 2 short). Fruit is a silique or silicle.'
      }
    },
    {
      kingdom: 'plant',
      rank: { uz: 'Oila (Ikki urug‘pallali)', ru: 'Семейство (Двудольные)', en: 'Family (Dicotyledons)' },
      name: {
        uz: 'Murakkabguldoshlar (Kungaboqar, Qoqio‘t, Moychechak)',
        ru: 'Сложноцветные / Астровые (Подсолнечник, Одуванчик, Ромашка)',
        en: 'Asteraceae (Sunflower, Dandelion, Chamomile)'
      },
      formula: {
        uz: 'To‘pguli — Savatcha • Ch(₅) U₁',
        ru: 'Соцветие — Корзинка • Т(₅) П₁',
        en: 'Inflorescence — Capitulum • A(₅) G₁'
      },
      traits: {
        uz: 'Mayda gullari savatcha to‘pgulga yig‘ilgan (tilsimon, naychasimon, voronkasimon). Mevasi — uchmali pista.',
        ru: 'Мелкие цветки собраны в соцветие корзинка (язычковые, трубчатые, воронковидные). Плод — семянка.',
        en: 'Florets packed into a capitulum head (ligulate, tubular, funnel-shaped). Fruit is an achene.'
      }
    },
    {
      kingdom: 'plant',
      rank: { uz: 'Oila (Bir urug‘pallali)', ru: 'Семейство (Однодольные)', en: 'Family (Monocotyledons)' },
      name: {
        uz: 'Bug‘doydoshlar / Boshoqdoshlar (Bug‘doy, Sholi, Makkajo‘xori)',
        ru: 'Злаковые / Мятликовые (Пшеница, Рис, Кукуруза)',
        en: 'Poaceae (Wheat, Rice, Maize)'
      },
      formula: {
        uz: 'Gg₂₊₂ Ch₃ U₁',
        ru: 'О₂₊₂ Т₃ П₁',
        en: 'P₂₊₂ A₃ G₁'
      },
      traits: {
        uz: 'Popuk ildiz tizimli, poyasi bo‘g‘imli somonpoya. Bargi parallel tomirlangan, qinli. Mevasi — don.',
        ru: 'Мочковатая корневая система, стебель — соломина. Листья с параллельным жилкованием и влагалищем. Плод — зерновка.',
        en: 'Fibrous root system, hollow jointed culm stem, parallel-veined sheathing leaves. Fruit is a caryopsis (grain).'
      }
    },
    {
      kingdom: 'plant',
      rank: { uz: 'Oila (Bir urug‘pallali)', ru: 'Семейство (Однодольные)', en: 'Family (Monocotyledons)' },
      name: {
        uz: 'Loladoshlar (Lola, Boychechak, Piyoz, Sarimsoq)',
        ru: 'Лилейные (Тюльпан, Гусиный лук, Лук, Чеснок)',
        en: 'Liliaceae (Tulip, Gagea, Onion, Garlic)'
      },
      formula: {
        uz: 'Og₃₊₃ Ch₃₊₃ U₁',
        ru: 'О₃₊₃ Т₃₊₃ П₁',
        en: 'P₃₊₃ A₃₊₃ G₁'
      },
      traits: {
        uz: 'Oddiy gultojsimon gulqo‘rg‘onli (3+3). Piyozbosh yoki ildizpoyali ko‘p yillik o‘tlar. Mevasi — ko‘sakcha yoki rezavor.',
        ru: 'Простой венчиковидный околоцветник (3+3). Многолетние луковичные или корневищные травы. Плод — коробочка или ягода.',
        en: 'Simple petaloid perianth (3+3). Perennial bulbous or rhizomatous herbs. Fruit is a capsule or berry.'
      }
    },
    {
      kingdom: 'animal',
      rank: { uz: 'Tip', ru: 'Тип', en: 'Phylum' },
      name: {
        uz: 'Sodda hayvonlar (Amyoba, Yevglena, Tufelka)',
        ru: 'Простейшие (Амёба, Эвглена, Инфузория-туфелька)',
        en: 'Protozoa (Amoeba, Euglena, Paramecium)'
      },
      formula: {
        uz: 'Bir hujayrali eukariotlar',
        ru: 'Одноклеточные эукариоты',
        en: 'Unicellular eukaryotes'
      },
      traits: {
        uz: 'Qisqaruvchi vakuola orqali osmoregulyatsiya, soxta oyoq, xivchin yoki kiprikchalar bilan harakatlanadi. Tufelkada 2 ta yadro (makro va mikronukleus) bor.',
        ru: 'Осморегуляция через сократительную вакуоль; движение ложноножками, жгутиками или ресничками. У туфельки 2 ядра.',
        en: 'Osmoregulation via contractile vacuoles; locomotion by pseudopodia, flagella, or cilia. Paramecium has 2 nuclei.'
      }
    },
    {
      kingdom: 'animal',
      rank: { uz: 'Tip', ru: 'Тип', en: 'Phylum' },
      name: {
        uz: 'Bo‘shliqichlilar (Gidra, Aureliya meduzasi, Aktiniya)',
        ru: 'Кишечнополостные (Гидра, Медуза аурелия, Актиния)',
        en: 'Cnidaria (Hydra, Aurelia jellyfish, Sea anemone)'
      },
      formula: {
        uz: '2 qavatli • Radial simmetriya',
        ru: 'Двухслойные • Лучевая симметрия',
        en: 'Diploblastic • Radial symmetry'
      },
      traits: {
        uz: 'Ektoderma va endodermadan iborat; otuvchi hujayralari (knidotsit) mavjud. Diffuz nerv tizimi va gastral bo‘shliqqa ega.',
        ru: 'Состоят из эктодермы и энтодермы; имеют стрекательные клетки. Диффузная нервная система и гастральная полость.',
        en: 'Composed of ectoderm and endoderm with stinging cnidocytes. Diffuse nerve net and gastrovascular cavity.'
      }
    },
    {
      kingdom: 'animal',
      rank: { uz: 'Tip', ru: 'Тип', en: 'Phylum' },
      name: {
        uz: 'Yassi va To‘garak chuvalchanglar (Planariya, Askarida)',
        ru: 'Плоские и Круглые черви (Планария, Аскарида)',
        en: 'Platyhelminthes & Nematoda (Planaria, Ascaris)'
      },
      formula: {
        uz: '3 qavatli • Bilateral simmetriya',
        ru: 'Трёхслойные • Двусторонняя симметрия',
        en: 'Triploblastic • Bilateral symmetry'
      },
      traits: {
        uz: 'Yassi chuvalchanglarda tana bo‘shlig‘i yo‘q (parenxima); to‘garak chuvalchanglarda birlamchi tana bo‘shlig‘i va anal teshigi paydo bo‘lgan.',
        ru: 'У плоских червей полости тела нет (паренхима); у круглых появляется первичная полость тела и анальное отверстие.',
        en: 'Flatworms are acoelomate (parenchyma); roundworms possess a pseudocoelom and complete digestive tract.'
      }
    },
    {
      kingdom: 'animal',
      rank: { uz: 'Tip', ru: 'Тип', en: 'Phylum' },
      name: {
        uz: 'Halqali chuvalchanglar (Yomg‘ir chuvalchangi, Zuluk)',
        ru: 'Кольчатые черви (Дождевой червь, Пиявка)',
        en: 'Annelida (Earthworm, Leech)'
      },
      formula: {
        uz: 'Selom • Yopiq qon aylanish',
        ru: 'Целом • Замкнутая кровеносная система',
        en: 'Coelom • Closed circulatory system'
      },
      traits: {
        uz: 'Ikkilamchi tana bo‘shlig‘i (selom), metanefridiy ayirish tizimi, qorin nerv zanjiri va yopiq qon aylanish tizimi mavjud.',
        ru: 'Вторичная полость тела (целом), метанефридии, брюшная нервная цепочка и замкнутая кровеносная система.',
        en: 'True coelom, metanephridia, ventral nerve cord, and closed circulatory system.'
      }
    },
    {
      kingdom: 'animal',
      rank: { uz: 'Tip', ru: 'Тип', en: 'Phylum' },
      name: {
        uz: 'Mollyuskalar (Chuchuk suv shillig‘i, Baqachanoq, Kalmar)',
        ru: 'Моллюски (Прудовик, Беззубка, Кальмар)',
        en: 'Mollusca (Pond snail, Mussel, Squid)'
      },
      formula: {
        uz: 'Mantiya • Ochiq qon aylanish',
        ru: 'Мантия • Незамкнутая кровеносная',
        en: 'Mantle • Open circulation'
      },
      traits: {
        uz: 'Tanasi bosh, tana va oyoqdan iborat; mantiya bo‘shlig‘i va ohak chig‘anoqqa ega. Yuragi kamera (bo‘lmacha va qorincha)larga bo‘lingan.',
        ru: 'Тело состоит из головы, туловища и ноги; есть мантия и известковая раковина. Сердце камерное.',
        en: 'Body divided into head, visceral mass, and foot; mantle cavity and calcareous shell. Chambered heart.'
      }
    },
    {
      kingdom: 'animal',
      rank: { uz: 'Tip', ru: 'Тип', en: 'Phylum' },
      name: {
        uz: 'Bo‘g‘imoyoqlilar (Qisqichbaqa, O‘rgimchak, Hasharotlar)',
        ru: 'Членистоногие (Рак, Паук, Насекомые)',
        en: 'Arthropoda (Crayfish, Spider, Insects)'
      },
      formula: {
        uz: 'Xitin • Malpigi naychalari',
        ru: 'Хитин • Мальпигиевы сосуды',
        en: 'Chitin • Malpighian tubules'
      },
      traits: {
        uz: 'Eng ko‘p sonli tip. Xitin qoplam, bo‘g‘imli oyoqlar, yuragi orqa tomonda. Hasharotlarda 3 juft oyoq, traxeya bilan nafas olish va metamorfoz rivojlangan.',
        ru: 'Самый многочисленный тип. Хитиновый покров, членистые конечности, сердце на спинной стороне. У насекомых 3 пары ног и трахеи.',
        en: 'Largest animal phylum. Chitinous exoskeleton, jointed appendages, dorsal heart. Insects have 3 pairs of legs and tracheae.'
      }
    },
    {
      kingdom: 'animal',
      rank: { uz: 'Sinf (Xordalilar)', ru: 'Класс (Хордовые)', en: 'Class (Chordata)' },
      name: {
        uz: 'Baliqlar (Karp, Akula, Losos)',
        ru: 'Рыбы (Карп, Акула, Лосось)',
        en: 'Fishes (Carp, Shark, Salmon)'
      },
      formula: {
        uz: '2 kamerali yurak • Jabra',
        ru: '2-камерное сердце • Жабры',
        en: '2-chambered heart • Gills'
      },
      traits: {
        uz: 'Yuragida faqat venoz qon bo‘ladi; 1 ta qon aylanish doirasi. Yon chiziq organi suv oqimini sezadi.',
        ru: 'В сердце только венозная кровь; 1 круг кровообращения. Боковая линия воспринимает движение воды.',
        en: 'Heart pumps venous blood in a single circulatory loop. Lateral line system detects water vibrations.'
      }
    },
    {
      kingdom: 'animal',
      rank: { uz: 'Sinf (Xordalilar)', ru: 'Класс (Хордовые)', en: 'Class (Chordata)' },
      name: {
        uz: 'Suvda ham quruqlikda yashovchilar (Baqa, Triton)',
        ru: 'Земноводные / Амфибии (Лягушка, Тритон)',
        en: 'Amphibians (Frog, Newt)'
      },
      formula: {
        uz: '3 kamerali yurak • O‘pka va teri',
        ru: '3-камерное сердце • Лёгкие и кожа',
        en: '3-chambered heart • Lungs & skin'
      },
      traits: {
        uz: '2 ta qon aylanish doirasi paydo bo‘lgan; yurak qorinchasida aralash qon. Lichinkasi (itbaliq) jabra bilan nafas oladi.',
        ru: 'Появились 2 круга кровообращения; в желудочке смешанная кровь. Личинка (головастик) дышит жабрами.',
        en: 'Two circulatory circuits with mixed ventricular blood. Larvae (tadpoles) respire via gills.'
      }
    },
    {
      kingdom: 'animal',
      rank: { uz: 'Sinf (Xordalilar)', ru: 'Класс (Хордовые)', en: 'Class (Chordata)' },
      name: {
        uz: 'Sudralib yuruvchilar (Kaltakesak, Ilon, Toshbaqa, Timsoh)',
        ru: 'Пресмыкающиеся / Рептилии (Ящерица, Змея, Черепаха, Крокодил)',
        en: 'Reptiles (Lizard, Snake, Turtle, Crocodile)'
      },
      formula: {
        uz: 'Amniot • Muguz tangacha',
        ru: 'Амниоты • Роговая чешуя',
        en: 'Amniotes • Keratin scales'
      },
      traits: {
        uz: 'Quruqlikda ko‘payishga moslashgan (tuxum po‘stlog‘i). Yuragi 3 kamerali (chala to‘siqli; timsohda 4 kamerali). Sovuqqonli.',
        ru: 'Размножение на суше (яйцо с оболочками). Сердце 3-камерное с неполной перегородкой (у крокодила 4-камерное). Холоднокровные.',
        en: 'Terrestrial amniotic eggs. 3-chambered heart with partial septum (4-chambered in crocodiles). Ectothermic.'
      }
    },
    {
      kingdom: 'animal',
      rank: { uz: 'Sinf (Xordalilar)', ru: 'Класс (Хордовые)', en: 'Class (Chordata)' },
      name: {
        uz: 'Qushlar (Kabutar, Burgut, Tuyaqush, Pingvin)',
        ru: 'Птицы (Голубь, Орёл, Страус, Пингвин)',
        en: 'Birds / Aves (Pigeon, Eagle, Ostrich, Penguin)'
      },
      formula: {
        uz: '4 kamerali yurak • Issiqqonli',
        ru: '4-камерное сердце • Теплокровные',
        en: '4-chambered heart • Endothermic'
      },
      traits: {
        uz: 'Pat qoplami, havo xaltachalari orqali ikki martalik nafas olish, o‘ng aorta yoyi saqlangan, siydik pufagi yo‘q.',
        ru: 'Перьевой покров, двойное дыхание с воздушными мешками, правая дуга аорты, мочевой пузырь отсутствует.',
        en: 'Feathers, double respiration via air sacs, right aortic arch, and no urinary bladder.'
      }
    },
    {
      kingdom: 'animal',
      rank: { uz: 'Sinf (Xordalilar)', ru: 'Класс (Хордовые)', en: 'Class (Chordata)' },
      name: {
        uz: 'Sutemizuvchilar (Odamsimon maymun, Kit, Ko‘rshapalak)',
        ru: 'Млекопитающие (Человекообразные обезьяны, Кит, Летучая мышь)',
        en: 'Mammals (Great apes, Whale, Bat)'
      },
      formula: {
        uz: '4 kamerali yurak • Diafragma',
        ru: '4-камерное сердце • Диафрагма',
        en: '4-chambered heart • Diaphragm'
      },
      traits: {
        uz: 'Jun qoplami, sut bezlari, alveolyar o‘pka, diafragma, 3 ta eshitish suyakchasi va chap aorta yoyi rivojlangan.',
        ru: 'Волосяной покров, молочные железы, альвеолярные лёгкие, диафрагма, 3 слуховые косточки и левая дуга аорты.',
        en: 'Hair/fur, mammary glands, alveolar lungs, muscular diaphragm, 3 middle-ear ossicles, and left aortic arch.'
      }
    }
  ];

  function renderSistematikaModule(container, lang) {
    if (!container) return;
    const activeLang = getActiveLang(lang);
    let filterKingdom = 'all';

    container.innerHTML = `
      <div class="subtab-bar" style="grid-template-columns: repeat(3, 1fr);">
        <button type="button" class="subtab-btn active" data-k="all">${tr('sis_all', activeLang)}</button>
        <button type="button" class="subtab-btn" data-k="plant">${tr('sis_plants', activeLang)}</button>
        <button type="button" class="subtab-btn" data-k="animal">${tr('sis_animals', activeLang)}</button>
      </div>

      <div class="col-field-row" style="margin-bottom:10px;">
        <input id="sisSearchInput" type="text" placeholder="${tr('sis_searchPh', activeLang)}" class="bio-input" />
      </div>

      <div id="sisListBox" class="seq-results"></div>
    `;

    const listBox = container.querySelector('#sisListBox');
    const searchInp = container.querySelector('#sisSearchInput');

    function renderTaxa() {
      const q = searchInp.value.trim().toLowerCase();
      const filtered = TAXONOMY_DB.filter(item => {
        if (filterKingdom !== 'all' && item.kingdom !== filterKingdom) return false;
        const n = (item.name[activeLang] || item.name.uz).toLowerCase();
        const r = (item.rank[activeLang] || item.rank.uz).toLowerCase();
        const tStr = (item.traits[activeLang] || item.traits.uz).toLowerCase();
        const fStr = (item.formula[activeLang] || item.formula.uz).toLowerCase();
        if (!q) return true;
        return n.includes(q) || r.includes(q) || tStr.includes(q) || fStr.includes(q);
      });

      listBox.innerHTML = filtered.map(item => `
        <div class="card-panel" style="padding:11px 13px; margin-bottom:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px; flex-wrap:wrap;">
            <span class="dt-category">${item.rank[activeLang] || item.rank.uz}</span>
            <code style="font-size:11px; color:#047857; font-weight:800;">${item.formula[activeLang] || item.formula.uz}</code>
          </div>
          <strong style="display:block; font-size:14px; color:#0F2922; margin-bottom:4px;">${item.name[activeLang] || item.name.uz}</strong>
          <p style="font-size:12px; color:#4A6B62; line-height:1.45; margin:0;">${item.traits[activeLang] || item.traits.uz}</p>
        </div>
      `).join('');
    }

    container.querySelectorAll('[data-k]').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('[data-k]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterKingdom = btn.dataset.k;
        renderTaxa();
      });
    });

    searchInp.addEventListener('input', renderTaxa);
    renderTaxa();
  }

  // ==========================================================================
  // 3. FOTOSINTEZ KALKULYATORI & ODAMDAGI 52 TA IRSIY BELGI + PENNET KATAGI
  // ==========================================================================
  function getTraits52() {
    if (typeof window !== 'undefined' && Array.isArray(window.HEREDITARY_TRAITS_52)) {
      return window.HEREDITARY_TRAITS_52;
    }
    return [];
  }

  function renderFotosintezModule(container, lang) {
    if (!container) return;
    const activeLang = getActiveLang(lang);
    const traitsList = getTraits52();

    const photoLabels = {
      uz: {
        f_glucMol: 'Sintezlangan glyukoza (mol)',
        f_glucMass: 'Sintezlangan glyukoza massasi (g)',
        f_co2Mol: 'Yutilgan CO₂ miqdori (mol)',
        f_co2Lit: 'Yutilgan CO₂ hajmi (litr, n.sh.)',
        f_o2Mol: 'Ajralgan O₂ miqdori (mol)',
        f_o2Lit: 'Ajralgan O₂ hajmi (litr, n.sh.)',
        f_h2oMol: 'Fotolizga uchragan H₂O (mol)',
        f_atpUsed: 'Qorong‘ulik bosqichida sarflangan ATF (mol)',
        f_nadph: 'Sarflangan NADF·H₂ (mol)'
      },
      ru: {
        f_glucMol: 'Синтезированная глюкоза (моль)',
        f_glucMass: 'Масса глюкозы (г)',
        f_co2Mol: 'Поглощено CO₂ (моль)',
        f_co2Lit: 'Объём CO₂ (литр, н.у.)',
        f_o2Mol: 'Выделено O₂ (моль)',
        f_o2Lit: 'Объём O₂ (литр, н.у.)',
        f_h2oMol: 'Фотолиз воды H₂O (моль)',
        f_atpUsed: 'Затрачено АТФ в темновой фазе (моль)',
        f_nadph: 'Затрачено НАДФ·Н₂ (моль)'
      },
      en: {
        f_glucMol: 'Synthesized glucose (mol)',
        f_glucMass: 'Glucose mass (g)',
        f_co2Mol: 'CO₂ absorbed (mol)',
        f_co2Lit: 'CO₂ volume (liters, STP)',
        f_o2Mol: 'O₂ released (mol)',
        f_o2Lit: 'O₂ volume (liters, STP)',
        f_h2oMol: 'Water split in photolysis H₂O (mol)',
        f_atpUsed: 'ATP used in Calvin cycle (mol)',
        f_nadph: 'NADPH used (mol)'
      }
    }[activeLang] || {};

    const factors = {
      glucMol: 1,
      glucMass: 180,
      co2Mol: 6,
      co2Lit: 6 * 22.4,
      o2Mol: 6,
      o2Lit: 6 * 22.4,
      h2oMol: 12,
      atpUsed: 18,
      nadph: 12
    };
    const keys = Object.keys(factors);

    let activeCat = 'all';
    let selectedTrait = traitsList[0] || null;

    container.innerHTML = `
      <div class="subtab-bar">
        <button type="button" class="subtab-btn active" id="fotTab1">${tr('fot_tabCalc', activeLang)}</button>
        <button type="button" class="subtab-btn" id="fotTab2">${tr('fot_tabTraits', activeLang)}</button>
      </div>

      <div id="fotPane1">
        <div class="card-panel">
          <div class="info-strip-row">
            <span class="hint-mini">${tr('fot_hint', activeLang)}</span>
            <button type="button" id="btnClearFot" class="clear-mini-btn">${tr('clearBtn', activeLang)}</button>
          </div>
          <div class="dna-bottom-single-col">
            ${keys.map(k => `
              <div class="col-field-row">
                <label for="fot_${k}">${photoLabels['f_' + k] || k}</label>
                <input id="fot_${k}" type="number" min="0" step="any" placeholder="—" class="bio-input" />
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div id="fotPane2" class="hidden">
        <div class="card-panel" style="margin-bottom:10px;">
          <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:6px; margin-bottom:8px;">
            <button type="button" class="subtab-btn active trait-cat-btn" data-cat="all">${tr('trait_filterAll', activeLang)}</button>
            <button type="button" class="subtab-btn trait-cat-btn" data-cat="autosomal">${tr('trait_filterAuto', activeLang)}</button>
            <button type="button" class="subtab-btn trait-cat-btn" data-cat="x_linked">${tr('trait_filterX', activeLang)}</button>
            <button type="button" class="subtab-btn trait-cat-btn" data-cat="y_linked">${tr('trait_filterY', activeLang)}</button>
          </div>

          <div class="col-field-row" style="margin-bottom:8px;">
            <input id="traitSearchInput" type="text" placeholder="${tr('trait_searchPh', activeLang)}" class="bio-input" />
          </div>

          <div id="traitPunnettCard" style="background:#F0FDF4; border:1px solid #86EFAC; border-radius:12px; padding:10px; margin-bottom:10px;"></div>

          <div id="traitsCardsList" style="max-height:360px; overflow-y:auto; display:flex; flex-direction:column; gap:6px;"></div>
        </div>
      </div>
    `;

    // Tab switching
    const tab1 = container.querySelector('#fotTab1');
    const tab2 = container.querySelector('#fotTab2');
    const pane1 = container.querySelector('#fotPane1');
    const pane2 = container.querySelector('#fotPane2');

    tab1.addEventListener('click', () => {
      tab1.classList.add('active');
      tab2.classList.remove('active');
      pane1.classList.remove('hidden');
      pane2.classList.add('hidden');
    });

    tab2.addEventListener('click', () => {
      tab2.classList.add('active');
      tab1.classList.remove('active');
      pane2.classList.remove('hidden');
      pane1.classList.add('hidden');
    });

    // Photosynthesis calculator logic
    keys.forEach(k => {
      const inp = container.querySelector('#fot_' + k);
      inp.addEventListener('input', () => {
        const val = parseFloat(inp.value);
        if (isNaN(val) || val < 0) {
          if (inp.value === '') {
            keys.forEach(other => {
              const el = container.querySelector('#fot_' + other);
              el.value = '';
              el.classList.remove('computed-highlight');
            });
          }
          return;
        }
        const glucMoles = val / factors[k];
        keys.forEach(other => {
          if (other === k) {
            inp.classList.remove('computed-highlight');
            return;
          }
          const out = container.querySelector('#fot_' + other);
          out.value = String(Math.round(glucMoles * factors[other] * 1000) / 1000);
          out.classList.add('computed-highlight');
        });
      });
    });

    container.querySelector('#btnClearFot').addEventListener('click', () => {
      keys.forEach(k => {
        const el = container.querySelector('#fot_' + k);
        el.value = '';
        el.classList.remove('computed-highlight');
      });
    });

    // 52 Traits + Interactive Punnett Square
    const punnettCard = container.querySelector('#traitPunnettCard');
    const cardsList = container.querySelector('#traitsCardsList');
    const searchInp = container.querySelector('#traitSearchInput');

    function getCatBadgeLabel(cat) {
      if (cat === 'autosomal') return tr('trait_filterAuto', activeLang).replace(/\s*\(\d+\)/, '');
      if (cat === 'x_linked') return tr('trait_filterX', activeLang).replace(/\s*\(\d+\)/, '');
      return tr('trait_filterY', activeLang).replace(/\s*\(\d+\)/, '');
    }

    function getInhBadgeLabel(inh) {
      if (inh === 'dominant') return tr('trait_type_dominant', activeLang);
      if (inh === 'recessive') return tr('trait_type_recessive', activeLang);
      return tr('trait_type_holandric', activeLang);
    }

    function formatAllelePair(g1, g2) {
      const domOrder = ['A', 'D', 'Xᴰ', 'Xᴴ', 'X', 'Y⁺', 'Y', 'a', 'd', 'Xᵈ', 'Xʰ'];
      const i1 = domOrder.indexOf(g1);
      const i2 = domOrder.indexOf(g2);
      if (i1 !== -1 && i2 !== -1) {
        return i1 <= i2 ? `${g1}${g2}` : `${g2}${g1}`;
      }
      return [g1, g2].sort().join('');
    }

    function getGenotypeOptions(trait) {
      const cat = trait.category;
      const inh = trait.inheritance;
      const domTxt = tr('trait_type_dominant', activeLang);
      const recTxt = tr('trait_type_recessive', activeLang);
      const carrierTxt = activeLang === 'ru' ? 'Носитель' : (activeLang === 'en' ? 'Carrier' : 'Tashuvchi');
      const healthyTxt = activeLang === 'ru' ? 'Норма' : (activeLang === 'en' ? 'Normal' : 'Normal');

      if (cat === 'autosomal') {
        if (inh === 'dominant') {
          return {
            mother: [
              { val: 'AA', label: `AA (${domTxt})`, gametes: ['A', 'A'] },
              { val: 'Aa', label: `Aa (${domTxt}, geterozigota)`, gametes: ['A', 'a'] },
              { val: 'aa', label: `aa (${recTxt} / ${healthyTxt})`, gametes: ['a', 'a'] }
            ],
            father: [
              { val: 'AA', label: `AA (${domTxt})`, gametes: ['A', 'A'] },
              { val: 'Aa', label: `Aa (${domTxt}, geterozigota)`, gametes: ['A', 'a'] },
              { val: 'aa', label: `aa (${recTxt} / ${healthyTxt})`, gametes: ['a', 'a'] }
            ],
            classify: (g1, g2) => {
              const pair = formatAllelePair(g1, g2);
              const hasDom = pair.includes('A');
              return {
                geno: pair,
                expressed: hasDom,
                label: hasDom ? domTxt : `${recTxt} (${healthyTxt})`
              };
            }
          };
        } else {
          // autosomal recessive
          return {
            mother: [
              { val: 'AA', label: `AA (${healthyTxt})`, gametes: ['A', 'A'] },
              { val: 'Aa', label: `Aa (${carrierTxt})`, gametes: ['A', 'a'] },
              { val: 'aa', label: `aa (${recTxt})`, gametes: ['a', 'a'] }
            ],
            father: [
              { val: 'AA', label: `AA (${healthyTxt})`, gametes: ['A', 'A'] },
              { val: 'Aa', label: `Aa (${carrierTxt})`, gametes: ['A', 'a'] },
              { val: 'aa', label: `aa (${recTxt})`, gametes: ['a', 'a'] }
            ],
            classify: (g1, g2) => {
              const pair = formatAllelePair(g1, g2);
              const expressed = pair === 'aa';
              return {
                geno: pair,
                expressed,
                label: expressed ? recTxt : (pair === 'Aa' ? `${healthyTxt} (${carrierTxt})` : healthyTxt)
              };
            }
          };
        }
      } else if (cat === 'x_linked') {
        if (inh === 'recessive') {
          return {
            mother: [
              { val: 'XAXA', label: `XᴴXᴴ (${healthyTxt})`, gametes: ['Xᴴ', 'Xᴴ'] },
              { val: 'XAXa', label: `XᴴXʰ (${carrierTxt})`, gametes: ['Xᴴ', 'Xʰ'] },
              { val: 'XaXa', label: `XʰXʰ (${recTxt})`, gametes: ['Xʰ', 'Xʰ'] }
            ],
            father: [
              { val: 'XAY', label: `XᴴY (${healthyTxt})`, gametes: ['Xᴴ', 'Y'] },
              { val: 'XaY', label: `XʰY (${recTxt})`, gametes: ['Xʰ', 'Y'] }
            ],
            classify: (g1, g2) => {
              const isMale = g2 === 'Y';
              if (isMale) {
                const expressed = g1 === 'Xʰ';
                return {
                  geno: `${g1}Y`,
                  expressed,
                  label: expressed ? `♂ ${recTxt}` : `♂ ${healthyTxt}`
                };
              } else {
                const pair = formatAllelePair(g1, g2);
                const expressed = pair === 'XʰXʰ';
                const isCar = pair === 'XᴴXʰ';
                return {
                  geno: pair,
                  expressed,
                  label: expressed ? `♀ ${recTxt}` : (isCar ? `♀ ${carrierTxt}` : `♀ ${healthyTxt}`)
                };
              }
            }
          };
        } else {
          // x_linked dominant
          return {
            mother: [
              { val: 'XDXD', label: `XᴰXᴰ (${domTxt})`, gametes: ['Xᴰ', 'Xᴰ'] },
              { val: 'XDXd', label: `XᴰXᵈ (${domTxt})`, gametes: ['Xᴰ', 'Xᵈ'] },
              { val: 'XdXd', label: `XᵈXᵈ (${healthyTxt})`, gametes: ['Xᵈ', 'Xᵈ'] }
            ],
            father: [
              { val: 'XDY', label: `XᴰY (${domTxt})`, gametes: ['Xᴰ', 'Y'] },
              { val: 'XdY', label: `XᵈY (${healthyTxt})`, gametes: ['Xᵈ', 'Y'] }
            ],
            classify: (g1, g2) => {
              const isMale = g2 === 'Y';
              if (isMale) {
                const expressed = g1 === 'Xᴰ';
                return {
                  geno: `${g1}Y`,
                  expressed,
                  label: expressed ? `♂ ${domTxt}` : `♂ ${healthyTxt}`
                };
              } else {
                const pair = formatAllelePair(g1, g2);
                const expressed = pair.includes('Xᴰ');
                return {
                  geno: pair,
                  expressed,
                  label: expressed ? `♀ ${domTxt}` : `♀ ${healthyTxt}`
                };
              }
            }
          };
        }
      } else {
        // y_linked (holandric)
        return {
          mother: [
            { val: 'XX', label: `XX (${healthyTxt})`, gametes: ['X', 'X'] }
          ],
          father: [
            { val: 'XY+', label: `XY⁺ (${domTxt} / Y-birikkan)`, gametes: ['X', 'Y⁺'] },
            { val: 'XY-', label: `XY (${healthyTxt})`, gametes: ['X', 'Y'] }
          ],
          classify: (g1, g2) => {
            if (g2 === 'Y⁺') {
              return { geno: 'XY⁺', expressed: true, label: `♂ ${recTxt === 'Retsessiv' ? 'Golandrik (100%)' : tr('trait_type_holandric', activeLang)}` };
            }
            if (g2 === 'Y') {
              return { geno: 'XY', expressed: false, label: `♂ ${healthyTxt}` };
            }
            return { geno: 'XX', expressed: false, label: `♀ ${healthyTxt}` };
          }
        };
      }
    }

    function renderSelectedTraitPunnett(trait) {
      if (!trait) {
        punnettCard.innerHTML = '';
        return;
      }
      const tName = trait.name[activeLang] || trait.name.uz;
      const tDesc = trait.desc[activeLang] || trait.desc.uz;
      const cfg = getGenotypeOptions(trait);

      const defaultMotherIdx = cfg.mother.length > 1 ? 1 : 0;
      const defaultFatherIdx = 0;

      punnettCard.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
          <strong style="font-size:13.5px; color:#065F46;">#${trait.id}. ${tName}</strong>
          <span style="font-size:11px; padding:2px 7px; border-radius:999px; background:#0D7A5F; color:#fff; font-weight:700;">
            ${getCatBadgeLabel(trait.category)} • ${getInhBadgeLabel(trait.inheritance)}
          </span>
        </div>
        <p style="font-size:12px; color:#1E293B; margin:0 0 8px 0; line-height:1.4;">${tDesc}</p>

        <div style="font-weight:800; font-size:12px; color:#0D7A5F; margin-bottom:6px;">🧬 ${tr('trait_punnettTitle', activeLang)}</div>
        <div class="gen-parents-row" style="margin-bottom:8px;">
          <div class="col-field-row">
            <label style="font-size:11.5px;">${tr('trait_motherGeno', activeLang)}</label>
            <select id="trMotherSel" class="bio-input" style="padding:6px 8px; font-size:12px;">
              ${cfg.mother.map((opt, idx) => `<option value="${idx}" ${idx === defaultMotherIdx ? 'selected' : ''}>${opt.label}</option>`).join('')}
            </select>
          </div>
          <div class="col-field-row">
            <label style="font-size:11.5px;">${tr('trait_fatherGeno', activeLang)}</label>
            <select id="trFatherSel" class="bio-input" style="padding:6px 8px; font-size:12px;">
              ${cfg.father.map((opt, idx) => `<option value="${idx}" ${idx === defaultFatherIdx ? 'selected' : ''}>${opt.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div id="trPunnettOutput"></div>
      `;

      const mSel = punnettCard.querySelector('#trMotherSel');
      const fSel = punnettCard.querySelector('#trFatherSel');
      const outDiv = punnettCard.querySelector('#trPunnettOutput');

      function computeTraitCross() {
        const mOpt = cfg.mother[parseInt(mSel.value, 10) || 0];
        const fOpt = cfg.father[parseInt(fSel.value, 10) || 0];
        const gM = mOpt.gametes;
        const gF = fOpt.gametes;

        let expressedCount = 0;
        const cells = [];
        for (let r = 0; r < gM.length; r++) {
          const rowCells = [];
          for (let c = 0; c < gF.length; c++) {
            const res = cfg.classify(gM[r], gF[c]);
            if (res.expressed) expressedCount++;
            rowCells.push(res);
          }
          cells.push(rowCells);
        }

        const total = gM.length * gF.length;
        const expPct = Math.round((expressedCount / total) * 100);
        const unexpPct = 100 - expPct;

        const headerCols = gF.map(gf => `<th style="padding:5px; background:#0D7A5F; color:#fff;">♂ ${gf}</th>`).join('');
        const bodyRows = cells.map((row, rIdx) => {
          const tds = row.map(cell => `
            <td style="padding:6px; text-align:center; border:1px solid #CBD5E1; background:${cell.expressed ? '#FEF3C7' : '#FFFFFF'};">
              <div style="font-weight:800; color:${cell.expressed ? '#B45309' : '#0F2922'};">${cell.geno}</div>
              <div style="font-size:10.5px; color:#475569;">${cell.label}</div>
            </td>
          `).join('');
          return `<tr><th style="padding:5px; background:#E6F4F0; color:#065F46; border:1px solid #CBD5E1;">♀ ${gM[rIdx]}</th>${tds}</tr>`;
        }).join('');

        const probSummary = activeLang === 'ru'
          ? `Вероятность проявления признака: <b>${expPct}%</b> (${expressedCount}/${total}) | Без проявления: <b>${unexpPct}%</b> (${total - expressedCount}/${total})`
          : (activeLang === 'en'
            ? `Trait expression probability: <b>${expPct}%</b> (${expressedCount}/${total}) | Unaffected: <b>${unexpPct}%</b> (${total - expressedCount}/${total})`
            : `Belgi yuzaga chiqish ehtimoli: <b>${expPct}%</b> (${expressedCount}/${total}) | Yuzaga chiqmasligi: <b>${unexpPct}%</b> (${total - expressedCount}/${total})`);

        outDiv.innerHTML = `
          <div style="overflow-x:auto;">
            <table style="width:100%; border-collapse:collapse; font-size:12px;">
              <thead>
                <tr>
                  <th style="padding:5px; background:#065F46; color:#fff;">♀ \\ ♂</th>
                  ${headerCols}
                </tr>
              </thead>
              <tbody>${bodyRows}</tbody>
            </table>
          </div>
          <div style="margin-top:6px; font-size:12px; color:#0F2922;">${probSummary}</div>
        `;
      }

      mSel.addEventListener('change', computeTraitCross);
      fSel.addEventListener('change', computeTraitCross);
      computeTraitCross();
    }

    function renderTraitsList() {
      const q = searchInp.value.trim().toLowerCase();
      const filtered = traitsList.filter(item => {
        if (activeCat !== 'all' && item.category !== activeCat) return false;
        if (!q) return true;
        const n = (item.name[activeLang] || item.name.uz).toLowerCase();
        const d = (item.desc[activeLang] || item.desc.uz).toLowerCase();
        return n.includes(q) || d.includes(q) || String(item.id) === q;
      });

      if (filtered.length > 0 && (!selectedTrait || !filtered.some(x => x.id === selectedTrait.id))) {
        selectedTrait = filtered[0];
        renderSelectedTraitPunnett(selectedTrait);
      }

      cardsList.innerHTML = filtered.map(item => {
        const isSel = selectedTrait && selectedTrait.id === item.id;
        const catColor = item.category === 'autosomal' ? '#0D7A5F' : (item.category === 'x_linked' ? '#2563EB' : '#7C3AED');
        return `
          <div class="trait-row-card" data-tid="${item.id}" style="cursor:pointer; padding:8px 10px; border-radius:10px; border:1.5px solid ${isSel ? '#0D7A5F' : '#E2E8F0'}; background:${isSel ? '#ECFDF5' : '#FFFFFF'};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong style="font-size:12.5px; color:#0F2922;">${item.id}. ${item.name[activeLang] || item.name.uz}</strong>
              <span style="font-size:10px; padding:2px 6px; border-radius:999px; background:${catColor}18; color:${catColor}; font-weight:700; white-space:nowrap;">
                ${getInhBadgeLabel(item.inheritance)}
              </span>
            </div>
            <div style="font-size:11.5px; color:#475569; margin-top:2px;">${item.desc[activeLang] || item.desc.uz}</div>
          </div>
        `;
      }).join('');

      cardsList.querySelectorAll('.trait-row-card').forEach(card => {
        card.addEventListener('click', () => {
          const tid = parseInt(card.dataset.tid, 10);
          const found = traitsList.find(x => x.id === tid);
          if (found) {
            selectedTrait = found;
            renderSelectedTraitPunnett(selectedTrait);
            renderTraitsList();
          }
        });
      });
    }

    container.querySelectorAll('.trait-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.trait-cat-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCat = btn.dataset.cat;
        renderTraitsList();
      });
    });

    searchInp.addEventListener('input', renderTraitsList);

    renderSelectedTraitPunnett(selectedTrait);
    renderTraitsList();
  }

  if (typeof window !== 'undefined') {
    window.renderLaboratoriyaModule = renderLaboratoriyaModule;
    window.renderSistematikaModule = renderSistematikaModule;
    window.renderFotosintezModule = renderFotosintezModule;
  }
})();
