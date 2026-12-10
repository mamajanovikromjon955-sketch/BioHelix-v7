// ============================================================================
// BIOHELIX V8.0 — 60 FPS 3D BIOLOGIK O'YINLAR (5–8-O'YINLAR: THREE.JS)
// 5) Bio-Detektiv (3D Dalillar)   6) Mikro-Dunyo: Fagotsit Ovi
// 7) Bio-Blok (3D Organoidlar)   8) Neyron Ritmi (3D Akson Impulslari)
// ============================================================================

(function () {
  'use strict';

  function tr(key, lang) {
    if (typeof t === 'function') return t(key, lang);
    const d = (window.I18N && window.I18N[lang || window.BIOHELIX_LANG || 'uz']) || {};
    return d[key] || key;
  }

  function createCanvasTexture(drawFn, w = 256, h = 256) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function showRulesModal(title, ruleText, lang) {
    if (typeof window.openBioInfoModal === 'function') {
      window.openBioInfoModal(
        `${title} — ${tr('rulesBtn', lang)}`,
        `<div style="font-size:13.5px; line-height:1.55; color:#1E293B;">${ruleText}</div>`
      );
    }
  }

  // ==========================================================================
  // 5-O'YIN: BIO-DETEKTIV (3D DALILLAR TAHLILI)
  // ==========================================================================
  function renderGame5_BioDetective(mount, initLang) {
    let lang = initLang || window.BIOHELIX_LANG || 'uz';
    const GAME_KEY = 'biodetective';

    const CASES = [
      {
        id: 1,
        title: {
          uz: '1-ish: Laboratoriyadagi Sirli Qon Tomchisi',
          en: 'Case 1: Mystery Blood Drop in the Lab',
          ru: 'Дело 1: Загадочная капля крови в лаборатории'
        },
        clues: [
          {
            key: 'blood',
            icon: '🩸',
            name: { uz: 'Qon guruhi namunasi', en: 'Blood Typing Plate', ru: 'Планшет группы крови' },
            detail: {
              uz: 'Anti-A zardobida agglyutinatsiya (cho‘kma) KUZATILDI (+), Anti-B da esa YO‘Q (−), Anti-Rh da (+). Demak, qon guruhi: A (II) Rh⁺.',
              en: 'Agglutination (+) observed in Anti-A serum, NONE (−) in Anti-B, and (+) in Anti-Rh. Blood type: A (II) Rh⁺.',
              ru: 'Агглютинация (+) в сыворотке Анти-А, НЕТ (−) в Анти-В, (+) в Анти-Rh. Группа крови: A (II) Rh⁺.'
            },
            badge: 'A (II) Rh+'
          },
          {
            key: 'dna',
            icon: '🧬',
            name: { uz: 'DNK elektroforez geli', en: 'DNA Electrophoresis Gel', ru: 'Гель электрофореза ДНК' },
            detail: {
              uz: 'Jinoyat joyidagi DNK izi 3 ta marker chizig‘i (120 bp, 340 bp, 580 bp) bo‘yicha faqat «B-namuna» profili bilan 100% mos keladi.',
              en: 'Crime scene DNA bands (120 bp, 340 bp, 580 bp) match 100% exclusively with Suspect B profile.',
              ru: 'Полосы ДНК с места события (120, 340, 580 п.н.) на 100% совпадают только с профилем Б.'
            },
            badge: 'STR: 120-340-580'
          },
          {
            key: 'slide',
            icon: '🔬',
            name: { uz: 'Mikroskop slaydi', en: 'Microscope Slide', ru: 'Микропрепарат' },
            detail: {
              uz: 'Slaydda o‘roqsimon (yarim oy shaklidagi) eritrotsitlar ko‘rindi — bu betta-globin genidagi nuqtali mutatsiya belgisidir.',
              en: 'Sickle-shaped (crescent) erythrocytes seen under lens — hallmark of a point mutation in the beta-globin gene.',
              ru: 'Видны серповидные эритроциты — признак точечной мутации в гене бета-глобина.'
            },
            badge: 'HbS • Mutatsiya'
          }
        ],
        question: {
          uz: 'Barcha 3D dalillar tahliliga ko‘ra to‘g‘ri ilmiy xulosani tanlang:',
          en: 'Based on all 3D evidence, select the accurate scientific conclusion:',
          ru: 'На основе всех 3D-улик выберите верный научный вывод:'
        },
        options: {
          uz: [
            'Gumonlanuvchi B: A(II) Rh⁺ qon guruhi va HbS gen mutatsiyasiga ega',
            'Gumonlanuvchi A: 0(I) Rh⁻ qon guruhi va sog‘lom eritrotsitlar',
            'Gumonlanuvchi C: B(III) Rh⁺ qon guruhi va virusli infeksiya'
          ],
          en: [
            'Suspect B: Blood type A(II) Rh⁺ carrying the HbS gene mutation',
            'Suspect A: Blood type O(I) Rh⁻ with normal discoid red cells',
            'Suspect C: Blood type B(III) Rh⁺ with acute viral infection'
          ],
          ru: [
            'Подозреваемый Б: группа крови A(II) Rh⁺ с мутацией гена HbS',
            'Подозреваемый А: группа крови O(I) Rh⁻ и нормальные эритроциты',
            'Подозреваемый В: группа крови B(III) Rh⁺ и вирусная инфекция'
          ]
        },
        correctIdx: 0
      },
      {
        id: 2,
        title: {
          uz: '2-ish: Issiqxonadagi O‘simliklar Kasalligi',
          en: 'Case 2: Greenhouse Crop Blight',
          ru: 'Дело 2: Болезнь растений в теплице'
        },
        clues: [
          {
            key: 'blood',
            icon: '🧪',
            name: { uz: 'Xlorofill ekstrakti', en: 'Chlorophyll Extract', ru: 'Экстракт хлорофилла' },
            detail: {
              uz: 'Barg hujayralarida magniy (Mg²⁺) ionlari keskin kamaygani sababli xlorofill sintezi to‘xtagan va barglar sarg‘aygan (xloroz).',
              en: 'Severe Magnesium (Mg²⁺) deficiency halted chlorophyll synthesis, causing interveinal leaf yellowing (chlorosis).',
              ru: 'Дефицит ионов магния (Mg²⁺) остановил синтез хлорофилла, вызвав пожелтение листьев (хлороз).'
            },
            badge: 'Mg²⁺ ↓ Xloroz'
          },
          {
            key: 'dna',
            icon: '🧬',
            name: { uz: 'Patogen PCR testi', en: 'Pathogen PCR Test', ru: 'ПЦР-тест патогена' },
            detail: {
              uz: 'PCR tahlilida hech qanday virus RNKsi yoki bakterial DNK topilmadi — demak, bu yuqumli infeksiya emas!',
              en: 'PCR test detected zero viral RNA or bacterial DNA — ruling out any infectious pathogen!',
              ru: 'ПЦР-анализ не выявил ни вирусной РНК, ни бактериальной ДНК — инфекция исключена!'
            },
            badge: 'PCR: Manfiy (−)'
          },
          {
            key: 'slide',
            icon: '🔬',
            name: { uz: 'Barg kesmasi slaydi', en: 'Leaf Cross-Section Slide', ru: 'Срез листа под микроскопом' },
            detail: {
              uz: 'Xloroplastlar och yashil rangda, kraxmal donachalari esa deyarli hosil bo‘lmagan; zamburug‘ gifalari yo‘q.',
              en: 'Chloroplasts appear pale with minimal starch grains; no fungal hyphae present.',
              ru: 'Хлоропласты бледные, зёрен крахмала почти нет; гифы грибов отсутствуют.'
            },
            badge: 'Kraxmal ↓'
          }
        ],
        question: {
          uz: '3D tahlil asosida o‘simliklar kasalligining asl sababi nima?',
          en: 'What is the true root cause of the plant condition?',
          ru: 'Какова истинная причина заболевания растений?'
        },
        options: {
          uz: [
            'Tuproqda magniy (Mg²⁺) yetishmovchiligi tufayli xloroz rivojlangan',
            'Tamaki mozaikasi virusi (TMV) barglarni zararlagan',
            'Zamburug‘ sporalari o‘tkazuvchi naylarni to‘sib qo‘ygan'
          ],
          en: [
            'Magnesium (Mg²⁺) mineral deficiency causing non-infectious chlorosis',
            'Tobacco Mosaic Virus (TMV) infecting leaf mesophyll',
            'Fungal spores blocking xylem vascular bundles'
          ],
          ru: [
            'Неинфекционный хлороз из-за нехватки магния (Mg²⁺) в почве',
            'Вирус табачной мозаики (ВТМ) поразил клетки листа',
            'Споры грибов закупорили сосуды ксилемы'
          ]
        },
        correctIdx: 0
      },
      {
        id: 3,
        title: {
          uz: '3-ish: Sportchining Tez Charchash Sababi',
          en: 'Case 3: Athlete Rapid Fatigue Mystery',
          ru: 'Дело 3: Причина быстрой утомляемости спортсмена'
        },
        clues: [
          {
            key: 'blood',
            icon: '🩸',
            name: { uz: 'Biokimyoviy qon tahlili', en: 'Biochemical Blood Panel', ru: 'Биохимический анализ' },
            detail: {
              uz: 'Qonda sut kislotasi (laktat) me’yordan 4 barobar yuqori, gemoglobin esa normal (148 g/l). Demak, anaerob glikoliz ustunlik qilmoqda.',
              en: 'Blood lactate is 4× above normal while hemoglobin is normal (148 g/L), indicating excessive anaerobic glycolysis.',
              ru: 'Уровень лактата в 4 раза выше нормы при нормальном гемоглобине (148 г/л) — преобладает анаэробный гликолиз.'
            },
            badge: 'Laktat 4× ↑'
          },
          {
            key: 'dna',
            icon: '🧬',
            name: { uz: 'Mitoxondrial DNK (mtDNK)', en: 'Mitochondrial DNA (mtDNA)', ru: 'Митохондриальная ДНК' },
            detail: {
              uz: 'Sitoxrom-c-oksidaza fermentini kodlovchi mtDNK qismida faollik pasaygani aniqlandi.',
              en: 'Reduced expression found in the mtDNA region encoding cytochrome c oxidase.',
              ru: 'Выявлено снижение активности участка мтДНК, кодирующего цитохром-с-оксидазу.'
            },
            badge: 'mtDNK • Komplex IV'
          },
          {
            key: 'slide',
            icon: '🔬',
            name: { uz: 'Muskul biopsiya slaydi', en: 'Muscle Biopsy Slide', ru: 'Биопсия мышечной ткани' },
            detail: {
              uz: 'Elektron mikroskopiyada mitoxondriya kristalarining zichligi kamaygan, ATF sintezi sekinlashgan.',
              en: 'Electron microscopy reveals reduced mitochondrial cristae density and slowed ATP synthesis.',
              ru: 'Электронная микроскопия показала снижение плотности крист митохондрий и синтеза АТФ.'
            },
            badge: 'ATF ↓ • Kristalar'
          }
        ],
        question: {
          uz: 'Ilmiy dalillarni birlashtirib asosiy biologik xulosani toping:',
          en: 'Synthesize the forensic clues to identify the core biological conclusion:',
          ru: 'Объедините улики и выберите главный биологический вывод:'
        },
        options: {
          uz: [
            'Aerob bosqich (mitoxondriya) susayib, ATF yetishmovchiligi va laktat to‘planishi yuz bergan',
            'Eritrotsitlar soni kamayib, kislorod tashish butunlay to‘xtagan',
            'Oshqozonda oqsillar parchalanishi tezlashib ketgan'
          ],
          en: [
            'Impaired mitochondrial aerobic respiration caused ATP deficit and lactate buildup',
            'Severe erythrocyte loss completely halted oxygen transport',
            'Accelerated gastric protein digestion caused muscle cramps'
          ],
          ru: [
            'Ослабление аэробного этапа в митохондриях вызвало дефицит АТФ и накопление лактата',
            'Снижение числа эритроцитов полностью остановило перенос кислорода',
            'Ускоренное расщепление белков в желудке вызвало усталость'
          ]
        },
        correctIdx: 0
      },
      {
        id: 4,
        title: {
          uz: '4-ish: Qadimgi Qo‘lyozmadagi Ekologik Halokat',
          en: 'Case 4: Ecological Collapse in a Closed Lake',
          ru: 'Дело 4: Экологическая катастрофа в закрытом озере'
        },
        clues: [
          {
            key: 'blood',
            icon: '💧',
            name: { uz: 'Suv kimyoviy namunasi', en: 'Water Chemistry Vial', ru: 'Проба воды озера' },
            detail: {
              uz: 'Suvda nitrat va fosfat o‘g‘itlari 12 barobar ortgan, erigan kislorod (O₂) esa 1.2 mg/l gacha tushib ketgan (gipoksiya).',
              en: 'Nitrates and phosphates spiked 12×, while dissolved oxygen (O₂) dropped to 1.2 mg/L (hypoxia).',
              ru: 'Нитраты и фосфаты выросли в 12 раз, а растворённый кислород (O₂) упал до 1.2 мг/л (гипоксия).'
            },
            badge: 'NO₃⁻ ↑ • O₂ ↓'
          },
          {
            key: 'dna',
            icon: '🧬',
            name: { uz: 'Suv DNK (eDNA) tahlili', en: 'Environmental DNA (eDNA)', ru: 'Анализ эДНК воды' },
            detail: {
              uz: 'eDNA tahlilida ko‘k-yashil suvo‘tlar (sianobakteriyalar) DNKsi 94% ulushni egallagan.',
              en: 'eDNA sequencing shows cyanobacteria (blue-green algae) account for 94% of total biomass DNA.',
              ru: 'Секвенирование эДНК показало, что 94% биомассы составляют цианобактерии.'
            },
            badge: 'Sianobakteriya 94%'
          },
          {
            key: 'slide',
            icon: '🔬',
            name: { uz: 'Plankton mikroskop slaydi', en: 'Plankton Microscope Slide', ru: 'Слайд планктона' },
            detail: {
              uz: 'Suv yuzasini qalin suvo‘t pardasi qoplab, quyosh nurini to‘sgan; aerob bakteriyalar o‘lgan suvo‘tlarni parchalab O₂ ni tugatgan.',
              en: 'Dense algal bloom blocked sunlight; aerobic decomposers consumed remaining O₂ breaking down dead algae.',
              ru: 'Плотное «цветение» перекрыло свет; аэробные редуценты исчерпали O₂ при разложении водорослей.'
            },
            badge: 'Evtrofikatsiya'
          }
        ],
        question: {
          uz: 'Ko‘ldagi baliqlar nobud bo‘lishiga olib kelgan ekologik jarayon nima?',
          en: 'Which ecological process caused the mass fish die-off in the lake?',
          ru: 'Какой экологический процесс привёл к массовой гибели рыбы?'
        },
        options: {
          uz: [
            'Mineral o‘g‘itlar oqib tushishi natijasida yuzaga kelgan Evtrofikatsiya va kislorod tanqisligi',
            'Suv haroratining mutlaq nol darajagacha muzlab qolishi',
            'Yirtqich baliqlarning barcha o‘simlikxo‘r baliqlarni yeb bitirishi'
          ],
          en: [
            'Eutrophication triggered by fertilizer runoff leading to severe oxygen depletion',
            'Sudden freezing of the entire lake to absolute zero',
            'Over-predation by apex carnivorous fish species'
          ],
          ru: [
            'Эвтрофикация из-за стока удобрений, приведшая к острому дефициту кислорода',
            'Внезапное промерзание озера до абсолютного нуля',
            'Уничтожение всех растительноядных рыб хищниками'
          ]
        },
        correctIdx: 0
      }
    ];

    let caseIdx = 0;
    let level = 1;
    let score = 0;
    let best = Game3DManager.getBest(GAME_KEY);
    let selectedClueIdx = 0;
    let inspectedSet = new Set([0]);
    let caseSolved = false;
    let feedbackMsg = '';
    let feedbackOk = true;

    // 3D aylantirish holati
    let rotY = 0.4;
    let rotX = 0.25;
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;

    mount.innerHTML = `
      <div class="game-wrapper-card">
        <div class="game-hud-bar">
          <div class="game-hud-stats">
            <span class="hud-pill"><span id="g5LblScore">${tr('game_score', lang)}</span>: <strong id="g5Score">0</strong></span>
            <span class="hud-pill"><span id="g5LblBest">${tr('game_best', lang)}</span>: <strong id="g5Best">${best}</strong></span>
            <span class="hud-pill"><span id="g5LblLvl">${tr('game_level', lang)}</span>: <strong id="g5Lvl">1/${CASES.length}</strong></span>
          </div>
          <div class="game-hud-actions">
            <button type="button" id="g5BtnRuleModal" class="game-mini-btn secondary">📜 ${tr('rulesBtn', lang)}</button>
            <button type="button" id="g5BtnStart" class="game-mini-btn" style="background:#059669; color:#fff;">▶ Start</button>
            <button type="button" id="g5BtnRestart" class="game-mini-btn">${tr('restartBtn', lang)}</button>
          </div>
        </div>
        <div id="g5RuleBanner" class="game-rule-banner">${tr('game_5_rule', lang)}</div>

        <div class="game-3d-stage" id="g5Stage" style="height:265px;">
          <canvas id="g5Canvas" class="game-3d-canvas"></canvas>
          <div style="position:absolute; top:8px; left:10px; right:10px; display:flex; justify-content:space-between; pointer-events:none;">
            <span id="g5CaseBadge" style="background:rgba(6,30,24,0.78); color:#34D399; font-size:11px; font-weight:800; padding:4px 9px; border-radius:999px; border:1px solid rgba(52,211,153,0.4);"></span>
            <span id="g5SpinHint" style="background:rgba(6,30,24,0.78); color:#E2EFE9; font-size:10.5px; font-weight:700; padding:4px 8px; border-radius:999px;">👆 360°</span>
          </div>
        </div>

        <div class="quest-panel-box">
          <div class="quest-objects-bar" id="g5ClueTabs"></div>
          <div id="g5ClueDetail" style="background:#ECFDF5; border:1px solid rgba(13,122,95,0.25); border-radius:10px; padding:8px 10px; font-size:12px; color:#064E3B; line-height:1.45; margin-bottom:8px;"></div>
          <div id="g5QuestionText" style="font-size:12.5px; font-weight:800; color:#0F172A; margin-bottom:6px;"></div>
          <div id="g5OptionsList" style="display:flex; flex-direction:column; gap:6px;"></div>
          <div id="g5FeedbackBox" class="hidden" style="margin-top:8px; padding:8px 10px; border-radius:10px; font-size:12px; font-weight:700;"></div>
          <button type="button" id="g5BtnNextCase" class="primary-action-btn hidden" style="margin-top:8px;">➔</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('g5Canvas');
    const stageEl = document.getElementById('g5Stage');
    const renderer = Game3DManager.createWebGLRenderer(canvas);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x082820);

    const camera = new THREE.PerspectiveCamera(44, stageEl.clientWidth / stageEl.clientHeight, 0.1, 100);
    camera.position.set(0, 2.3, 4.4);
    camera.lookAt(0, 0.35, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    const keyLight = new THREE.DirectionalLight(0xa7f3d0, 1.1);
    keyLight.position.set(3.5, 6, 5);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x38bdf8, 0.85, 14);
    rimLight.position.set(-3, 2.5, -2.5);
    scene.add(rimLight);

    // Laboratoriya stoli va 3D dalil guruhi
    const labTable = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.25, 0.22, 40),
      new THREE.MeshStandardMaterial({ color: 0x0f4c3c, roughness: 0.35, metalness: 0.25 })
    );
    labTable.position.y = -0.55;
    scene.add(labTable);

    const ringGlow = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.03, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x34d399 })
    );
    ringGlow.rotation.x = Math.PI / 2;
    ringGlow.position.y = -0.42;
    scene.add(ringGlow);

    const evidenceGroup = new THREE.Group();
    evidenceGroup.position.y = 0.45;
    scene.add(evidenceGroup);

    let activeTex = null;

    function clearEvidence3D() {
      while (evidenceGroup.children.length > 0) {
        const child = evidenceGroup.children[0];
        evidenceGroup.remove(child);
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (child.material.map) child.material.map.dispose();
          child.material.dispose();
        }
      }
      if (activeTex) {
        activeTex.dispose();
        activeTex = null;
      }
    }

    function buildEvidenceMesh(clueIdx, cIdx) {
      clearEvidence3D();
      const currentCase = CASES[cIdx];
      const clue = currentCase.clues[clueIdx];

      activeTex = createCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = clueIdx === 0 ? '#7F1D1D' : clueIdx === 1 ? '#0F172A' : '#064E3B';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, w - 16, h - 16);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 28px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(clue.badge, w / 2, 52);

        if (clueIdx === 0) {
          // Qon / kimyoviy test namunasi quduqchalari
          const wells = ['#EF4444', '#3B82F6', '#F59E0B'];
          wells.forEach((col, i) => {
            ctx.beginPath();
            ctx.arc(54 + i * 74, 145, 26, 0, Math.PI * 2);
            ctx.fillStyle = col;
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 3;
            ctx.stroke();
          });
        } else if (clueIdx === 1) {
          // DNK elektroforez chiziqlari
          ctx.fillStyle = '#38BDF8';
          [95, 135, 175, 205].forEach((yPos, i) => {
            ctx.fillRect(45 + (i % 2) * 85, yPos, 72, 10);
          });
        } else {
          // Mikroskop ko'rish maydoni
          ctx.beginPath();
          ctx.arc(w / 2, 148, 62, 0, Math.PI * 2);
          ctx.fillStyle = '#ECFDF5';
          ctx.fill();
          ctx.fillStyle = '#DC2626';
          ctx.beginPath();
          ctx.arc(110, 140, 14, 0.2, Math.PI * 1.3);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(148, 158, 13, 0.5, Math.PI * 1.6);
          ctx.fill();
        }
      });

      if (clueIdx === 0) {
        // 3D Petri idishi / Test plansheti
        const dish = new THREE.Mesh(
          new THREE.CylinderGeometry(1.15, 1.15, 0.24, 36),
          new THREE.MeshStandardMaterial({ map: activeTex, roughness: 0.25, metalness: 0.15 })
        );
        evidenceGroup.add(dish);

        const colors = [0xef4444, 0x3b82f6, 0xf59e0b];
        colors.forEach((c, idx) => {
          const drop = new THREE.Mesh(
            new THREE.SphereGeometry(0.24, 20, 20),
            new THREE.MeshStandardMaterial({ color: c, roughness: 0.2 })
          );
          drop.scale.set(1, 0.55, 1);
          drop.position.set((idx - 1) * 0.58, 0.16, 0);
          evidenceGroup.add(drop);
        });
      } else if (clueIdx === 1) {
        // 3D DNK qo'sh spiral + Gel bloki
        const gelBox = new THREE.Mesh(
          new THREE.BoxGeometry(1.85, 0.16, 1.25),
          new THREE.MeshStandardMaterial({ map: activeTex, roughness: 0.3 })
        );
        gelBox.position.y = -0.35;
        evidenceGroup.add(gelBox);

        for (let i = 0; i < 10; i++) {
          const angle = i * 0.62;
          const y = -0.15 + i * 0.12;
          const b1 = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 14, 14),
            new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.35 })
          );
          b1.position.set(Math.cos(angle) * 0.48, y, Math.sin(angle) * 0.48);
          const b2 = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 14, 14),
            new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35 })
          );
          b2.position.set(-Math.cos(angle) * 0.48, y, -Math.sin(angle) * 0.48);
          evidenceGroup.add(b1, b2);
        }
      } else {
        // 3D Mikroskop slayd oynachasi va linza halqasi
        const slide = new THREE.Mesh(
          new THREE.BoxGeometry(2.1, 0.1, 1.05),
          new THREE.MeshStandardMaterial({ map: activeTex, roughness: 0.2, metalness: 0.1 })
        );
        evidenceGroup.add(slide);

        const lens = new THREE.Mesh(
          new THREE.TorusGeometry(0.45, 0.06, 16, 36),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.2 })
        );
        lens.rotation.x = Math.PI / 2;
        lens.position.y = 0.14;
        evidenceGroup.add(lens);
      }
    }

    function renderCaseUI() {
      const c = CASES[caseIdx];
      document.getElementById('g5Lvl').textContent = `${caseIdx + 1}/${CASES.length}`;
      document.getElementById('g5CaseBadge').textContent = c.title[lang] || c.title.uz;

      const tabsEl = document.getElementById('g5ClueTabs');
      tabsEl.innerHTML = c.clues.map((cl, idx) => {
        const isSel = idx === selectedClueIdx;
        const isDone = inspectedSet.has(idx);
        return `
          <button type="button" class="quest-obj-btn ${isDone ? 'solved' : ''}" data-clue="${idx}"
            style="${isSel ? 'outline:2px solid #0D7A5F; font-weight:900;' : ''}">
            ${cl.icon} ${cl.name[lang] || cl.name.uz} ${isDone ? '✓' : ''}
          </button>
        `;
      }).join('');

      tabsEl.querySelectorAll('[data-clue]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedClueIdx = parseInt(btn.getAttribute('data-clue'), 10);
          inspectedSet.add(selectedClueIdx);
          buildEvidenceMesh(selectedClueIdx, caseIdx);
          renderCaseUI();
        });
      });

      const activeClue = c.clues[selectedClueIdx];
      document.getElementById('g5ClueDetail').innerHTML =
        `<strong>${activeClue.icon} ${activeClue.name[lang] || activeClue.name.uz}:</strong> ${activeClue.detail[lang] || activeClue.detail.uz}`;

      document.getElementById('g5QuestionText').textContent = c.question[lang] || c.question.uz;

      const opts = c.options[lang] || c.options.uz;
      const optListEl = document.getElementById('g5OptionsList');
      optListEl.innerHTML = opts.map((optText, idx) => `
        <button type="button" class="qkey-btn" data-opt="${idx}"
          style="text-align:left; padding:9px 11px; font-size:12px; line-height:1.35; ${caseSolved && idx === c.correctIdx ? 'background:#D1FAE5; border-color:#059669; color:#065F46;' : ''}">
          ${String.fromCharCode(65 + idx)}) ${optText}
        </button>
      `).join('');

      optListEl.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (caseSolved) return;
          const chosen = parseInt(btn.getAttribute('data-opt'), 10);
          const fbEl = document.getElementById('g5FeedbackBox');
          fbEl.classList.remove('hidden');

          if (chosen === c.correctIdx) {
            caseSolved = true;
            const bonus = inspectedSet.size === 3 ? 150 : 100;
            score += bonus;
            best = Game3DManager.saveScore(GAME_KEY, score);
            document.getElementById('g5Score').textContent = score;
            document.getElementById('g5Best').textContent = best;

            feedbackOk = true;
            feedbackMsg = lang === 'en'
              ? `✅ Case Solved! +${bonus} pts (3D evidence verified).`
              : lang === 'ru'
                ? `✅ Дело раскрыто! +${bonus} очков.`
                : `✅ Ish muvaffaqiyatli yechildi! +${bonus} ochko.`;

            fbEl.style.background = '#D1FAE5';
            fbEl.style.color = '#065F46';
            fbEl.textContent = feedbackMsg;

            const nextBtn = document.getElementById('g5BtnNextCase');
            nextBtn.classList.remove('hidden');
            nextBtn.textContent = caseIdx < CASES.length - 1
              ? (lang === 'en' ? 'Next Case ➔' : lang === 'ru' ? 'Следующее дело ➔' : 'Keyingi ish ➔')
              : (lang === 'en' ? '🏆 Complete Investigation' : lang === 'ru' ? '🏆 Завершить расследование' : '🏆 Tergovni yakunlash');
            renderCaseUI();
          } else {
            score = Math.max(0, score - 25);
            document.getElementById('g5Score').textContent = score;
            feedbackOk = false;
            feedbackMsg = lang === 'en'
              ? '❌ Scientific mismatch! Rotate and inspect all 3D clues carefully (−25 pts).'
              : lang === 'ru'
                ? '❌ Неверный вывод! Изучите все 3D-улики внимательнее (−25 очков).'
                : '❌ Ilmiy xulosa mos kelmadi! Barcha 3D dalillarni aylantirib tekshiring (−25 ochko).';
            fbEl.style.background = '#FEE2E2';
            fbEl.style.color = '#991B1B';
            fbEl.textContent = feedbackMsg;
          }
        });
      });
    }

    function resetDetective() {
      caseIdx = 0;
      level = 1;
      score = 0;
      selectedClueIdx = 0;
      inspectedSet = new Set([0]);
      caseSolved = false;
      document.getElementById('g5Score').textContent = '0';
      document.getElementById('g5FeedbackBox').classList.add('hidden');
      document.getElementById('g5BtnNextCase').classList.add('hidden');
      buildEvidenceMesh(0, 0);
      renderCaseUI();
    }

    document.getElementById('g5BtnNextCase').addEventListener('click', () => {
      if (caseIdx < CASES.length - 1) {
        caseIdx++;
        level = caseIdx + 1;
        selectedClueIdx = 0;
        inspectedSet = new Set([0]);
        caseSolved = false;
        document.getElementById('g5FeedbackBox').classList.add('hidden');
        document.getElementById('g5BtnNextCase').classList.add('hidden');
        buildEvidenceMesh(0, caseIdx);
        renderCaseUI();
      } else {
        const fbEl = document.getElementById('g5FeedbackBox');
        fbEl.classList.remove('hidden');
        fbEl.style.background = '#FEF3C7';
        fbEl.style.color = '#92400E';
        fbEl.textContent = `${tr('game_win', lang)} ${tr('game_score', lang)}: ${score} | ${tr('game_best', lang)}: ${best}`;
        document.getElementById('g5BtnNextCase').classList.add('hidden');
      }
    });

    document.getElementById('g5BtnRuleModal').addEventListener('click', () => {
      showRulesModal(tr('game_5_title', lang), tr('game_5_rule', lang), lang);
    });

    document.getElementById('g5BtnStart').addEventListener('click', () => { resetDetective(); });
    document.getElementById('g5BtnRestart').addEventListener('click', resetDetective);

    // Touch va sichqoncha bilan 3D dalilni aylantirish
    const onPointerDown = (e) => {
      isDragging = true;
      const pt = e.touches ? e.touches[0] : e;
      prevX = pt.clientX;
      prevY = pt.clientY;
    };
    const onPointerMove = (e) => {
      if (!isDragging) return;
      const pt = e.touches ? e.touches[0] : e;
      rotY += (pt.clientX - prevX) * 0.015;
      rotX = Math.max(-0.6, Math.min(0.85, rotX + (pt.clientY - prevY) * 0.012));
      prevX = pt.clientX;
      prevY = pt.clientY;
    };
    const onPointerUp = () => { isDragging = false; };

    stageEl.addEventListener('mousedown', onPointerDown);
    stageEl.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    stageEl.addEventListener('touchstart', onPointerDown, { passive: true });
    stageEl.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    const onResize = () => {
      if (!stageEl.clientWidth) return;
      camera.aspect = stageEl.clientWidth / stageEl.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
    };
    window.addEventListener('resize', onResize);

    resetDetective();

    Game3DManager.register('game_5', {
      update(dt, now) {
        if (!isDragging) {
          rotY += dt * 0.65;
        }
        evidenceGroup.rotation.y = rotY;
        evidenceGroup.rotation.x = rotX;
        evidenceGroup.position.y = 0.45 + Math.sin(now * 0.003) * 0.06;
        renderer.render(scene, camera);
      },
      onLangChange(newLang) {
        lang = newLang;
        document.getElementById('g5LblScore').textContent = tr('game_score', lang);
        document.getElementById('g5LblBest').textContent = tr('game_best', lang);
        document.getElementById('g5LblLvl').textContent = tr('game_level', lang);
        document.getElementById('g5BtnRuleModal').textContent = `📜 ${tr('rulesBtn', lang)}`;
        document.getElementById('g5BtnRestart').textContent = tr('restartBtn', lang);
        document.getElementById('g5RuleBanner').textContent = tr('game_5_rule', lang);
        renderCaseUI();
      },
      dispose() {
        window.removeEventListener('mouseup', onPointerUp);
        window.removeEventListener('touchend', onPointerUp);
        window.removeEventListener('resize', onResize);
        clearEvidence3D();
        Game3DManager.disposeThree(scene, renderer);
      }
    });
  }

  // ==========================================================================
  // 6-O'YIN: MIKRO-DUNYO: FAGOTSIT OVI (3D HUJAYRA MUHITI)
  // ==========================================================================
  function renderGame6_MicroHunt(mount, initLang) {
    let lang = initLang || window.BIOHELIX_LANG || 'uz';
    const GAME_KEY = 'microhunt';

    let score = 0;
    let best = Game3DManager.getBest(GAME_KEY);
    let level = 1;
    let hp = 3;
    let started = false;
    let gameOver = false;

    let playerX = 0;
    let playerY = 0;
    let targetX = 0;
    let targetY = 0;
    let pulseScale = 1;

    mount.innerHTML = `
      <div class="game-wrapper-card">
        <div class="game-hud-bar">
          <div class="game-hud-stats">
            <span class="hud-pill"><span id="g6LblScore">${tr('game_score', lang)}</span>: <strong id="g6Score">0</strong></span>
            <span class="hud-pill"><span id="g6LblBest">${tr('game_best', lang)}</span>: <strong id="g6Best">${best}</strong></span>
            <span class="hud-pill"><span id="g6LblLvl">${tr('game_level', lang)}</span>: <strong id="g6Lvl">1</strong></span>
            <span class="hud-pill">❤️ <strong id="g6Hp">3</strong></span>
          </div>
          <div class="game-hud-actions">
            <button type="button" id="g6BtnRuleModal" class="game-mini-btn secondary">📜 ${tr('rulesBtn', lang)}</button>
            <button type="button" id="g6BtnStart" class="game-mini-btn" style="background:#059669; color:#fff;">▶ Start</button>
            <button type="button" id="g6BtnRestart" class="game-mini-btn">${tr('restartBtn', lang)}</button>
          </div>
        </div>
        <div id="g6RuleBanner" class="game-rule-banner">${tr('game_6_rule', lang)}</div>

        <div class="game-3d-stage" id="g6Stage">
          <canvas id="g6Canvas" class="game-3d-canvas"></canvas>
          <div id="g6Overlay" class="game-overlay-banner hidden">
            <h4 id="g6OverTitle">${tr('game_over', lang)}</h4>
            <p id="g6OverSub"></p>
            <button type="button" id="g6OverRestart" class="primary-action-btn" style="max-width:180px;">${tr('restartBtn', lang)}</button>
          </div>
        </div>

        <div class="touch-dpad-wrap">
          <div class="dpad-row">
            <button type="button" class="dpad-btn" data-move="up">▲</button>
          </div>
          <div class="dpad-row">
            <button type="button" class="dpad-btn" data-move="left">◀</button>
            <button type="button" class="dpad-btn" data-move="down">▼</button>
            <button type="button" class="dpad-btn" data-move="right">▶</button>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('g6Canvas');
    const stageEl = document.getElementById('g6Stage');
    const renderer = Game3DManager.createWebGLRenderer(canvas);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2a0812);
    scene.fog = new THREE.FogExp2(0x2a0812, 0.045);

    const camera = new THREE.PerspectiveCamera(48, stageEl.clientWidth / stageEl.clientHeight, 0.1, 80);
    camera.position.set(0, 0.6, 7.2);
    camera.lookAt(0, 0, -2);

    scene.add(new THREE.AmbientLight(0xffd6d6, 0.75));
    const pLight = new THREE.DirectionalLight(0xffffff, 1.05);
    pLight.position.set(3, 6, 7);
    scene.add(pLight);

    // 3D Qon tomiri tunnel halqalari
    const vesselRings = [];
    const ringGeo = new THREE.TorusGeometry(3.4, 0.09, 12, 40);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 });
    for (let i = 0; i < 10; i++) {
      const r = new THREE.Mesh(ringGeo, ringMat);
      r.position.z = 4 - i * 3.5;
      scene.add(r);
      vesselRings.push(r);
    }

    // Leykotsit (Oq qon tanachasi) 3D modeli
    const leukocyte = new THREE.Group();
    const wbcBody = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.62, 2),
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.22,
        roughness: 0.25
      })
    );
    const wbcNucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.3 })
    );
    leukocyte.add(wbcBody, wbcNucleus);
    leukocyte.position.set(0, 0, 2.5);
    scene.add(leukocyte);

    const entities = [];

    function spawnMicrobe() {
      const rand = Math.random();
      let kind = 'bacteria'; // yutish kerak (+25)
      if (rand > 0.72) kind = 'rbc'; // eritrotsit (tegmaslik kerak!)
      else if (rand > 0.48) kind = 'virus'; // virus (+40)

      let mesh;
      if (kind === 'bacteria') {
        mesh = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.24, 0.52, 8, 16),
          new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x065f46, emissiveIntensity: 0.35 })
        );
      } else if (kind === 'virus') {
        mesh = new THREE.Group();
        const core = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.32, 0),
          new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x6b21a8, emissiveIntensity: 0.4 })
        );
        mesh.add(core);
      } else {
        // Eritrotsit (ikki tomoni botiq qizil disk)
        mesh = new THREE.Mesh(
          new THREE.TorusGeometry(0.32, 0.14, 12, 24),
          new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
        );
      }

      mesh.position.set(
        (Math.random() - 0.5) * 4.2,
        (Math.random() - 0.5) * 3.0,
        -24
      );
      mesh.userData = {
        kind,
        rotSpeed: (Math.random() - 0.5) * 3
      };
      scene.add(mesh);
      entities.push(mesh);
    }

    function clearEntities() {
      entities.forEach((m) => scene.remove(m));
      entities.length = 0;
    }

    function resetHunt() {
      clearEntities();
      score = 0;
      level = 1;
      hp = 3;
      gameOver = false;
      playerX = 0;
      playerY = 0;
      targetX = 0;
      targetY = 0;
      document.getElementById('g6Score').textContent = '0';
      document.getElementById('g6Lvl').textContent = '1';
      document.getElementById('g6Hp').textContent = '3';
      document.getElementById('g6Overlay').classList.add('hidden');
    }

    function nudgePlayer(dx, dy) {
      started = true;
      if (gameOver) return;
      targetX = Math.max(-2.1, Math.min(2.1, targetX + dx));
      targetY = Math.max(-1.5, Math.min(1.5, targetY + dy));
    }

    // Touch / drag boshqaruvi
    let dragging = false;
    const updateTouchTarget = (clientX, clientY) => {
      const rect = stageEl.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
      targetX = Math.max(-2.1, Math.min(2.1, nx * 2.3));
      targetY = Math.max(-1.5, Math.min(1.5, ny * 1.7));
    };

    stageEl.addEventListener('pointerdown', (e) => {
      dragging = true;
      updateTouchTarget(e.clientX, e.clientY);
    });
    stageEl.addEventListener('pointermove', (e) => {
      if (dragging) updateTouchTarget(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', () => { dragging = false; });

    mount.querySelectorAll('[data-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.getAttribute('data-move');
        if (m === 'up') nudgePlayer(0, 0.55);
        else if (m === 'down') nudgePlayer(0, -0.55);
        else if (m === 'left') nudgePlayer(-0.65, 0);
        else if (m === 'right') nudgePlayer(0.65, 0);
      });
    });

    const onKey = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w') nudgePlayer(0, 0.5);
      else if (e.key === 'ArrowDown' || e.key === 's') nudgePlayer(0, -0.5);
      else if (e.key === 'ArrowLeft' || e.key === 'a') nudgePlayer(-0.55, 0);
      else if (e.key === 'ArrowRight' || e.key === 'd') nudgePlayer(0.55, 0);
    };
    window.addEventListener('keydown', onKey);

    document.getElementById('g6BtnRuleModal').addEventListener('click', () => {
      showRulesModal(tr('game_6_title', lang), tr('game_6_rule', lang), lang);
    });
    document.getElementById('g6BtnStart').addEventListener('click', () => { resetHunt(); started = true; });
    document.getElementById('g6BtnRestart').addEventListener('click', () => { resetHunt(); started = false; });
    document.getElementById('g6OverRestart').addEventListener('click', resetHunt);

    const onResize = () => {
      if (!stageEl.clientWidth) return;
      camera.aspect = stageEl.clientWidth / stageEl.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
    };
    window.addEventListener('resize', onResize);

    resetHunt();

    let spawnAcc = 0;
    Game3DManager.register('game_6', {
      update(dt) {
        if (!gameOver && started) {
          level = 1 + Math.floor(score / 150);
          document.getElementById('g6Lvl').textContent = level;
          const flowSpeed = 7.5 + Math.min(11, level * 1.1);

          // Qon tomiri halqalari harakati
          vesselRings.forEach((r) => {
            r.position.z += flowSpeed * dt * 0.7;
            if (r.position.z > 6) r.position.z -= 35;
          });

          // Leykotsit silliq harakati va fagositoz pulsatsiyasi
          playerX += (targetX - playerX) * Math.min(1, dt * 12);
          playerY += (targetY - playerY) * Math.min(1, dt * 12);
          leukocyte.position.set(playerX, playerY, 2.5);
          leukocyte.rotation.y += dt * 1.4;
          leukocyte.rotation.x += dt * 0.8;

          pulseScale += (1 - pulseScale) * Math.min(1, dt * 10);
          leukocyte.scale.setScalar(pulseScale);

          spawnAcc += dt;
          const interval = Math.max(0.45, 1.05 - level * 0.06);
          if (spawnAcc >= interval) {
            spawnAcc = 0;
            spawnMicrobe();
          }

          for (let i = entities.length - 1; i >= 0; i--) {
            const m = entities[i];
            m.position.z += flowSpeed * dt;
            m.rotation.z += m.userData.rotSpeed * dt;
            m.rotation.y += dt * 1.5;

            const dist = m.position.distanceTo(leukocyte.position);
            if (dist < 0.92) {
              if (m.userData.kind === 'bacteria' || m.userData.kind === 'virus') {
                // Fagositoz muvaffaqiyatli!
                score += m.userData.kind === 'virus' ? 40 : 25;
                pulseScale = 1.32;
                best = Game3DManager.saveScore(GAME_KEY, score);
                document.getElementById('g6Score').textContent = score;
                document.getElementById('g6Best').textContent = best;
              } else {
                // Eritrotsitga zarar yetdi
                hp--;
                document.getElementById('g6Hp').textContent = Math.max(0, hp);
                if (hp <= 0) {
                  gameOver = true;
                  document.getElementById('g6OverTitle').textContent = tr('game_over', lang);
                  document.getElementById('g6OverSub').textContent = `${tr('game_score', lang)}: ${score} | ${tr('game_best', lang)}: ${best}`;
                  document.getElementById('g6Overlay').classList.remove('hidden');
                }
              }
              scene.remove(m);
              entities.splice(i, 1);
              continue;
            }

            if (m.position.z > 6.5) {
              scene.remove(m);
              entities.splice(i, 1);
            }
          }
        }
        renderer.render(scene, camera);
      },
      onLangChange(newLang) {
        lang = newLang;
        document.getElementById('g6LblScore').textContent = tr('game_score', lang);
        document.getElementById('g6LblBest').textContent = tr('game_best', lang);
        document.getElementById('g6LblLvl').textContent = tr('game_level', lang);
        document.getElementById('g6BtnRuleModal').textContent = `📜 ${tr('rulesBtn', lang)}`;
        document.getElementById('g6BtnRestart').textContent = tr('restartBtn', lang);
        document.getElementById('g6RuleBanner').textContent = tr('game_6_rule', lang);
      },
      dispose() {
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', onResize);
        clearEntities();
        Game3DManager.disposeThree(scene, renderer);
      }
    });
  }

  // ==========================================================================
  // 7-O'YIN: BIO-BLOK (3D ORGANOIDLAR KONSTRUKTORI)
  // ==========================================================================
  function renderGame7_BioBlock(mount, initLang) {
    let lang = initLang || window.BIOHELIX_LANG || 'uz';
    const GAME_KEY = 'bioblock';

    const COLS = 6;
    const ROWS = 10;

    const ORGANELLES = [
      {
        id: 'mito',
        color: 0xf97316,
        hex: '#F97316',
        name: { uz: 'Mitoxondriya', en: 'Mitochondria', ru: 'Митохондрия' },
        cells: [[0, 0], [1, 0], [2, 0]] // 3-blokli tayoqcha
      },
      {
        id: 'nucleus',
        color: 0x8b5cf6,
        hex: '#8B5CF6',
        name: { uz: 'Yadro', en: 'Nucleus', ru: 'Ядро' },
        cells: [[0, 0], [1, 0], [0, 1], [1, 1]] // 2x2 kvadrat
      },
      {
        id: 'golgi',
        color: 0x10b981,
        hex: '#10B981',
        name: { uz: 'Goldji majmuasi', en: 'Golgi Apparatus', ru: 'Комплекс Гольджи' },
        cells: [[0, 0], [1, 0], [2, 0], [1, 1]] // T-shakl
      },
      {
        id: 'ribo',
        color: 0x06b6d4,
        hex: '#06B6D4',
        name: { uz: 'Ribosoma', en: 'Ribosome', ru: 'Рибосома' },
        cells: [[0, 0], [1, 0]] // 2-blokli juftlik
      },
      {
        id: 'er',
        color: 0xec4899,
        hex: '#EC4899',
        name: { uz: 'Endoplazmatik to‘r', en: 'Endoplasmic Reticulum', ru: 'ЭПС' },
        cells: [[0, 0], [0, 1], [1, 1]] // L-shakl
      }
    ];

    let board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    let activePiece = null;
    let score = 0;
    let best = Game3DManager.getBest(GAME_KEY);
    let level = 1;
    let linesCleared = 0;
    let started = false;
    let gameOver = false;

    mount.innerHTML = `
      <div class="game-wrapper-card">
        <div class="game-hud-bar">
          <div class="game-hud-stats">
            <span class="hud-pill"><span id="g7LblScore">${tr('game_score', lang)}</span>: <strong id="g7Score">0</strong></span>
            <span class="hud-pill"><span id="g7LblBest">${tr('game_best', lang)}</span>: <strong id="g7Best">${best}</strong></span>
            <span class="hud-pill"><span id="g7LblLvl">${tr('game_level', lang)}</span>: <strong id="g7Lvl">1</strong></span>
            <span class="hud-pill" id="g7OrgPill">🧬 Mitoxondriya</span>
          </div>
          <div class="game-hud-actions">
            <button type="button" id="g7BtnRuleModal" class="game-mini-btn secondary">📜 ${tr('rulesBtn', lang)}</button>
            <button type="button" id="g7BtnStart" class="game-mini-btn" style="background:#059669; color:#fff;">▶ Start</button>
            <button type="button" id="g7BtnRestart" class="game-mini-btn">${tr('restartBtn', lang)}</button>
          </div>
        </div>
        <div id="g7RuleBanner" class="game-rule-banner">${tr('game_7_rule', lang)}</div>

        <div class="game-3d-stage" id="g7Stage" style="height:310px;">
          <canvas id="g7Canvas" class="game-3d-canvas"></canvas>
          <div id="g7Overlay" class="game-overlay-banner hidden">
            <h4 id="g7OverTitle">${tr('game_over', lang)}</h4>
            <p id="g7OverSub"></p>
            <button type="button" id="g7OverRestart" class="primary-action-btn" style="max-width:180px;">${tr('restartBtn', lang)}</button>
          </div>
        </div>

        <div class="touch-dpad-wrap">
          <div class="dpad-row">
            <button type="button" class="dpad-btn" id="g7BtnLeft" style="width:68px;">◀</button>
            <button type="button" class="dpad-btn" id="g7BtnRotate" style="width:68px; background:#FEF3C7;">↻</button>
            <button type="button" class="dpad-btn" id="g7BtnRight" style="width:68px;">▶</button>
            <button type="button" class="dpad-btn" id="g7BtnDrop" style="width:68px; background:#D1FAE5;">⬇</button>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('g7Canvas');
    const stageEl = document.getElementById('g7Stage');
    const renderer = Game3DManager.createWebGLRenderer(canvas);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07261e);

    const camera = new THREE.PerspectiveCamera(45, stageEl.clientWidth / stageEl.clientHeight, 0.1, 100);
    camera.position.set(0, 0.2, 11.8);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    const dLight = new THREE.DirectionalLight(0xa7f3d0, 1.0);
    dLight.position.set(4, 8, 9);
    scene.add(dLight);

    // Hujayra membranasi ramkasi (6x10)
    const frameGroup = new THREE.Group();
    scene.add(frameGroup);

    const backBoard = new THREE.Mesh(
      new THREE.BoxGeometry(COLS * 0.85 + 0.3, ROWS * 0.85 + 0.3, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x0b3b2e, roughness: 0.5 })
    );
    backBoard.position.z = -0.45;
    frameGroup.add(backBoard);

    const blocksGroup = new THREE.Group();
    scene.add(blocksGroup);

    const cellGeo = new THREE.BoxGeometry(0.76, 0.76, 0.76);
    const matCache = new Map();

    function getOrganelleMat(hexColor, isGhost = false) {
      const k = `${hexColor}_${isGhost}`;
      if (!matCache.has(k)) {
        matCache.set(k, new THREE.MeshStandardMaterial({
          color: new THREE.Color(hexColor),
          roughness: 0.28,
          metalness: 0.15,
          transparent: isGhost,
          opacity: isGhost ? 0.28 : 1
        }));
      }
      return matCache.get(k);
    }

    function isValidPos(cells, gx, gy) {
      return cells.every(([cx, cy]) => {
        const nx = gx + cx;
        const ny = gy + cy;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return false;
        return board[ny][nx] === null;
      });
    }

    function spawnPiece() {
      const tpl = ORGANELLES[Math.floor(Math.random() * ORGANELLES.length)];
      activePiece = {
        tpl,
        cells: tpl.cells.map((c) => [...c]),
        x: Math.floor(COLS / 2) - 1,
        y: 0
      };
      const pill = document.getElementById('g7OrgPill');
      if (pill) pill.textContent = `🧬 ${tpl.name[lang] || tpl.name.uz}`;

      if (!isValidPos(activePiece.cells, activePiece.x, activePiece.y)) {
        gameOver = true;
        document.getElementById('g7OverTitle').textContent = tr('game_over', lang);
        document.getElementById('g7OverSub').textContent = `${tr('game_score', lang)}: ${score} | ${tr('game_best', lang)}: ${best}`;
        document.getElementById('g7Overlay').classList.remove('hidden');
      }
    }

    function lockPieceAndClear() {
      if (!activePiece) return;
      activePiece.cells.forEach(([cx, cy]) => {
        const nx = activePiece.x + cx;
        const ny = activePiece.y + cy;
        if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
          board[ny][nx] = activePiece.tpl.hex;
        }
      });

      let cleared = 0;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r].every((cell) => cell !== null)) {
          board.splice(r, 1);
          board.unshift(Array(COLS).fill(null));
          cleared++;
          r++;
        }
      }

      if (cleared > 0) {
        linesCleared += cleared;
        score += cleared * 100 * cleared;
        level = 1 + Math.floor(linesCleared / 3);
        best = Game3DManager.saveScore(GAME_KEY, score);
        document.getElementById('g7Score').textContent = score;
        document.getElementById('g7Best').textContent = best;
        document.getElementById('g7Lvl').textContent = level;
      } else {
        score += 15;
        best = Game3DManager.saveScore(GAME_KEY, score);
        document.getElementById('g7Score').textContent = score;
        document.getElementById('g7Best').textContent = best;
      }

      spawnPiece();
    }

    function movePiece(dx, dy) {
      if (gameOver || !activePiece) return false;
      if (isValidPos(activePiece.cells, activePiece.x + dx, activePiece.y + dy)) {
        activePiece.x += dx;
        activePiece.y += dy;
        syncBlocks3D();
        return true;
      } else if (dy > 0) {
        lockPieceAndClear();
        syncBlocks3D();
      }
      return false;
    }

    function rotatePiece() {
      if (gameOver || !activePiece) return;
      const rotated = activePiece.cells.map(([cx, cy]) => [-cy, cx]);
      const minX = Math.min(...rotated.map((c) => c[0]));
      const minY = Math.min(...rotated.map((c) => c[1]));
      const norm = rotated.map(([cx, cy]) => [cx - minX, cy - minY]);
      if (isValidPos(norm, activePiece.x, activePiece.y)) {
        activePiece.cells = norm;
        syncBlocks3D();
      }
    }

    function hardDrop() {
      if (gameOver || !activePiece) return;
      while (isValidPos(activePiece.cells, activePiece.x, activePiece.y + 1)) {
        activePiece.y++;
      }
      lockPieceAndClear();
      syncBlocks3D();
    }

    function gridToWorld(gx, gy) {
      const wx = (gx - (COLS - 1) / 2) * 0.85;
      const wy = ((ROWS - 1) / 2 - gy) * 0.85;
      return [wx, wy];
    }

    function syncBlocks3D() {
      while (blocksGroup.children.length > 0) {
        blocksGroup.remove(blocksGroup.children[0]);
      }

      // Qotgan organoid bloklari
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const hex = board[r][c];
          if (!hex) continue;
          const m = new THREE.Mesh(cellGeo, getOrganelleMat(hex, false));
          const [wx, wy] = gridToWorld(c, r);
          m.position.set(wx, wy, 0.1);
          blocksGroup.add(m);
        }
      }

      // Tushayotgan faol organoid va soya (Ghost)
      if (activePiece && !gameOver) {
        let ghostY = activePiece.y;
        while (isValidPos(activePiece.cells, activePiece.x, ghostY + 1)) {
          ghostY++;
        }

        activePiece.cells.forEach(([cx, cy]) => {
          const gx = activePiece.x + cx;
          const gy = activePiece.y + cy;
          const [wx, wy] = gridToWorld(gx, gy);
          const m = new THREE.Mesh(cellGeo, getOrganelleMat(activePiece.tpl.hex, false));
          m.position.set(wx, wy, 0.15);
          blocksGroup.add(m);

          if (ghostY !== activePiece.y) {
            const [, gwy] = gridToWorld(gx, ghostY + cy);
            const gm = new THREE.Mesh(cellGeo, getOrganelleMat(activePiece.tpl.hex, true));
            gm.position.set(wx, gwy, 0.05);
            blocksGroup.add(gm);
          }
        });
      }
    }

    function resetBioBlock() {
      board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
      score = 0;
      level = 1;
      linesCleared = 0;
      gameOver = false;
      document.getElementById('g7Score').textContent = '0';
      document.getElementById('g7Lvl').textContent = '1';
      document.getElementById('g7Overlay').classList.add('hidden');
      spawnPiece();
      syncBlocks3D();
    }

    document.getElementById('g7BtnLeft').addEventListener('click', () => movePiece(-1, 0));
    document.getElementById('g7BtnRight').addEventListener('click', () => movePiece(1, 0));
    document.getElementById('g7BtnRotate').addEventListener('click', rotatePiece);
    document.getElementById('g7BtnDrop').addEventListener('click', hardDrop);
    document.getElementById('g7BtnRuleModal').addEventListener('click', () => {
      showRulesModal(tr('game_7_title', lang), tr('game_7_rule', lang), lang);
    });
    document.getElementById('g7BtnStart').addEventListener('click', () => { resetBioBlock(); started = true; });
    document.getElementById('g7BtnRestart').addEventListener('click', () => { resetBioBlock(); started = false; });
    document.getElementById('g7OverRestart').addEventListener('click', resetBioBlock);

    // Swipe boshqaruvi
    let sx = 0, sy = 0;
    stageEl.addEventListener('touchstart', (e) => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    stageEl.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) < 15 && Math.abs(dy) < 15) {
        rotatePiece();
      } else if (Math.abs(dx) > Math.abs(dy)) {
        movePiece(dx > 0 ? 1 : -1, 0);
      } else if (dy > 25) {
        hardDrop();
      }
    }, { passive: true });

    const onKey = (e) => {
      if (e.key === 'ArrowLeft') movePiece(-1, 0);
      else if (e.key === 'ArrowRight') movePiece(1, 0);
      else if (e.key === 'ArrowUp') rotatePiece();
      else if (e.key === 'ArrowDown' || e.key === ' ') hardDrop();
    };
    window.addEventListener('keydown', onKey);

    const onResize = () => {
      if (!stageEl.clientWidth) return;
      camera.aspect = stageEl.clientWidth / stageEl.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
    };
    window.addEventListener('resize', onResize);

    resetBioBlock();

    let dropTimer = 0;
    Game3DManager.register('game_7', {
      update(dt) {
        if (!gameOver && started) {
          const stepDelay = Math.max(0.24, 0.78 - (level - 1) * 0.07);
          dropTimer += dt;
          if (dropTimer >= stepDelay) {
            dropTimer = 0;
            movePiece(0, 1);
          }
        }
        renderer.render(scene, camera);
      },
      onLangChange(newLang) {
        lang = newLang;
        document.getElementById('g7LblScore').textContent = tr('game_score', lang);
        document.getElementById('g7LblBest').textContent = tr('game_best', lang);
        document.getElementById('g7LblLvl').textContent = tr('game_level', lang);
        document.getElementById('g7BtnRuleModal').textContent = `📜 ${tr('rulesBtn', lang)}`;
        document.getElementById('g7BtnRestart').textContent = tr('restartBtn', lang);
        document.getElementById('g7RuleBanner').textContent = tr('game_7_rule', lang);
        if (activePiece) {
          document.getElementById('g7OrgPill').textContent = `🧬 ${activePiece.tpl.name[lang] || activePiece.tpl.name.uz}`;
        }
      },
      dispose() {
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', onResize);
        cellGeo.dispose();
        matCache.forEach((m) => m.dispose());
        Game3DManager.disposeThree(scene, renderer);
      }
    });
  }

  // ==========================================================================
  // 8-O'YIN: NEYRON RITMI (3D AKSON IMPULSLARI)
  // ==========================================================================
  function renderGame8_NeuronBeat(mount, initLang) {
    let lang = initLang || window.BIOHELIX_LANG || 'uz';
    const GAME_KEY = 'neuronbeat';

    let score = 0;
    let best = Game3DManager.getBest(GAME_KEY);
    let level = 1;
    let combo = 0;
    let energy = 100;
    let started = false;
    let gameOver = false;
    let ringFlash = 0;

    const LANE_X = [-1.35, 0, 1.35];
    const HIT_Z = 2.6;

    mount.innerHTML = `
      <div class="game-wrapper-card">
        <div class="game-hud-bar">
          <div class="game-hud-stats">
            <span class="hud-pill"><span id="g8LblScore">${tr('game_score', lang)}</span>: <strong id="g8Score">0</strong></span>
            <span class="hud-pill"><span id="g8LblBest">${tr('game_best', lang)}</span>: <strong id="g8Best">${best}</strong></span>
            <span class="hud-pill"><span id="g8LblLvl">${tr('game_level', lang)}</span>: <strong id="g8Lvl">1</strong></span>
            <span class="hud-pill">⚡ <strong id="g8Energy">100%</strong></span>
          </div>
          <div class="game-hud-actions">
            <button type="button" id="g8BtnRuleModal" class="game-mini-btn secondary">📜 ${tr('rulesBtn', lang)}</button>
            <button type="button" id="g8BtnStart" class="game-mini-btn" style="background:#059669; color:#fff;">▶ Start</button>
            <button type="button" id="g8BtnRestart" class="game-mini-btn">${tr('restartBtn', lang)}</button>
          </div>
        </div>
        <div id="g8RuleBanner" class="game-rule-banner">${tr('game_8_rule', lang)}</div>

        <div class="game-3d-stage" id="g8Stage" style="height:285px;">
          <canvas id="g8Canvas" class="game-3d-canvas"></canvas>
          <div id="g8FeedbackToast" style="position:absolute; top:10px; left:50%; transform:translateX(-50%); background:rgba(6,30,24,0.82); color:#34D399; font-size:12px; font-weight:900; padding:4px 12px; border-radius:999px; pointer-events:none;">
            Na⁺ / K⁺ • SYNAPSE
          </div>
          <div id="g8Overlay" class="game-overlay-banner hidden">
            <h4 id="g8OverTitle">${tr('game_over', lang)}</h4>
            <p id="g8OverSub"></p>
            <button type="button" id="g8OverRestart" class="primary-action-btn" style="max-width:180px;">${tr('restartBtn', lang)}</button>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-top:10px;">
          <button type="button" class="sprint-ctrl-btn" data-synapse="0" style="background:linear-gradient(145deg,#0284C7,#0369A1); padding:14px 6px; font-size:13px;">
            ⚡ Na⁺ (I)
          </button>
          <button type="button" class="sprint-ctrl-btn" data-synapse="1" style="background:linear-gradient(145deg,#10B981,#047857); padding:14px 6px; font-size:13px;">
            🔥 Ca²⁺ (II)
          </button>
          <button type="button" class="sprint-ctrl-btn" data-synapse="2" style="background:linear-gradient(145deg,#8B5CF6,#6D28D9); padding:14px 6px; font-size:13px;">
            💫 K⁺ (III)
          </button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('g8Canvas');
    const stageEl = document.getElementById('g8Stage');
    const renderer = Game3DManager.createWebGLRenderer(canvas);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x061629);
    scene.fog = new THREE.FogExp2(0x061629, 0.032);

    const camera = new THREE.PerspectiveCamera(46, stageEl.clientWidth / stageEl.clientHeight, 0.1, 90);
    camera.position.set(0, 3.3, 6.4);
    camera.lookAt(0, 0, -1.5);

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.72));
    const dirL = new THREE.DirectionalLight(0x38bdf8, 1.15);
    dirL.position.set(2, 7, 5);
    scene.add(dirL);

    // 3 ta 3D Akson tolasi va Miyelin qobiqlari
    const targetRings = [];
    const ringColors = [0x38bdf8, 0x34d399, 0xa78bfa];

    LANE_X.forEach((lx, idx) => {
      const axonTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 28, 16),
        new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4, metalness: 0.2 })
      );
      axonTube.rotation.x = Math.PI / 2;
      axonTube.position.set(lx, 0, -9);
      scene.add(axonTube);

      // Sinaps nishon halqasi
      const synRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.075, 14, 32),
        new THREE.MeshStandardMaterial({
          color: ringColors[idx],
          emissive: ringColors[idx],
          emissiveIntensity: 0.45
        })
      );
      synRing.position.set(lx, 0.05, HIT_Z);
      scene.add(synRing);
      targetRings.push(synRing);
    });

    const pulses = [];
    const pulseGeo = new THREE.SphereGeometry(0.32, 18, 18);

    function spawnActionPotential() {
      const lane = Math.floor(Math.random() * 3);
      const mesh = new THREE.Mesh(
        pulseGeo,
        new THREE.MeshStandardMaterial({
          color: ringColors[lane],
          emissive: ringColors[lane],
          emissiveIntensity: 0.75,
          roughness: 0.2
        })
      );
      mesh.position.set(LANE_X[lane], 0.1, -21);
      mesh.userData = { lane, hit: false };
      scene.add(mesh);
      pulses.push(mesh);
    }

    function setBeatToast(msg, color = '#34D399') {
      const el = document.getElementById('g8FeedbackToast');
      if (!el) return;
      el.textContent = msg;
      el.style.color = color;
    }

    function triggerSynapse(laneIdx) {
      if (gameOver) return;
      ringFlash = 1;
      targetRings[laneIdx].scale.setScalar(1.38);

      let bestPulseIdx = -1;
      let minDelta = 999;

      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        if (!p.userData.hit && p.userData.lane === laneIdx) {
          const delta = Math.abs(p.position.z - HIT_Z);
          if (delta < minDelta) {
            minDelta = delta;
            bestPulseIdx = i;
          }
        }
      }

      if (bestPulseIdx !== -1 && minDelta <= 1.25) {
        const p = pulses[bestPulseIdx];
        p.userData.hit = true;
        scene.remove(p);
        pulses.splice(bestPulseIdx, 1);

        combo++;
        const isPerfect = minDelta <= 0.55;
        const pts = (isPerfect ? 40 : 20) + Math.min(30, combo * 2);
        score += pts;
        level = 1 + Math.floor(score / 250);
        energy = Math.min(100, energy + (isPerfect ? 5 : 2));
        best = Game3DManager.saveScore(GAME_KEY, score);

        document.getElementById('g8Score').textContent = score;
        document.getElementById('g8Best').textContent = best;
        document.getElementById('g8Lvl').textContent = level;
        document.getElementById('g8Energy').textContent = `${energy}%`;

        setBeatToast(
          isPerfect ? `⚡ PERFECT! +${pts} (${combo}x)` : `✓ GOOD! +${pts} (${combo}x)`,
          isPerfect ? '#34D399' : '#38BDF8'
        );
      } else {
        combo = 0;
        energy = Math.max(0, energy - 10);
        document.getElementById('g8Energy').textContent = `${energy}%`;
        setBeatToast('✕ MISS! (−10% ATP)', '#F87171');
        if (energy <= 0) endNeuronGame();
      }
    }

    function endNeuronGame() {
      gameOver = true;
      document.getElementById('g8OverTitle').textContent = tr('game_over', lang);
      document.getElementById('g8OverSub').textContent = `${tr('game_score', lang)}: ${score} | ${tr('game_best', lang)}: ${best}`;
      document.getElementById('g8Overlay').classList.remove('hidden');
    }

    function resetNeuron() {
      pulses.forEach((p) => scene.remove(p));
      pulses.length = 0;
      score = 0;
      level = 1;
      combo = 0;
      energy = 100;
      gameOver = false;
      document.getElementById('g8Score').textContent = '0';
      document.getElementById('g8Lvl').textContent = '1';
      document.getElementById('g8Energy').textContent = '100%';
      document.getElementById('g8Overlay').classList.add('hidden');
      setBeatToast('Na⁺ / K⁺ • SYNAPSE', '#34D399');
    }

    mount.querySelectorAll('[data-synapse]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        triggerSynapse(parseInt(btn.getAttribute('data-synapse'), 10));
      });
    });

    // Bevosita 3D sahnaga bosilganda ham mos aksonni urish
    stageEl.addEventListener('pointerdown', (e) => {
      if (gameOver) return;
      const rect = stageEl.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const lane = relX < 0.34 ? 0 : relX < 0.67 ? 1 : 2;
      triggerSynapse(lane);
    });

    const onKey = (e) => {
      if (e.key === '1' || e.key === 'ArrowLeft' || e.key === 'a') triggerSynapse(0);
      else if (e.key === '2' || e.key === 'ArrowDown' || e.key === 's') triggerSynapse(1);
      else if (e.key === '3' || e.key === 'ArrowRight' || e.key === 'd') triggerSynapse(2);
    };
    window.addEventListener('keydown', onKey);

    document.getElementById('g8BtnRuleModal').addEventListener('click', () => {
      showRulesModal(tr('game_8_title', lang), tr('game_8_rule', lang), lang);
    });
    document.getElementById('g8BtnStart').addEventListener('click', () => { resetNeuron(); started = true; });
    document.getElementById('g8BtnRestart').addEventListener('click', () => { resetNeuron(); started = false; });
    document.getElementById('g8OverRestart').addEventListener('click', resetNeuron);

    const onResize = () => {
      if (!stageEl.clientWidth) return;
      camera.aspect = stageEl.clientWidth / stageEl.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
    };
    window.addEventListener('resize', onResize);

    resetNeuron();

    let waveTimer = 0;
    Game3DManager.register('game_8', {
      update(dt) {
        if (!gameOver && started) {
          const impulseSpeed = 9.5 + Math.min(11, (level - 1) * 1.15);
          const spawnInterval = Math.max(0.48, 1.12 - (level - 1) * 0.07);

          waveTimer += dt;
          if (waveTimer >= spawnInterval) {
            waveTimer = 0;
            spawnActionPotential();
          }

          targetRings.forEach((ring) => {
            ring.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 12));
          });

          for (let i = pulses.length - 1; i >= 0; i--) {
            const p = pulses[i];
            p.position.z += impulseSpeed * dt;
            p.rotation.z += dt * 4;

            if (p.position.z > HIT_Z + 1.35) {
              scene.remove(p);
              pulses.splice(i, 1);
              combo = 0;
              energy = Math.max(0, energy - 12);
              document.getElementById('g8Energy').textContent = `${energy}%`;
              setBeatToast('⚡ SIGNAL LOST! (−12%)', '#F87171');
              if (energy <= 0) {
                endNeuronGame();
                break;
              }
            }
          }
        }
        renderer.render(scene, camera);
      },
      onLangChange(newLang) {
        lang = newLang;
        document.getElementById('g8LblScore').textContent = tr('game_score', lang);
        document.getElementById('g8LblBest').textContent = tr('game_best', lang);
        document.getElementById('g8LblLvl').textContent = tr('game_level', lang);
        document.getElementById('g8BtnRuleModal').textContent = `📜 ${tr('rulesBtn', lang)}`;
        document.getElementById('g8BtnRestart').textContent = tr('restartBtn', lang);
        document.getElementById('g8RuleBanner').textContent = tr('game_8_rule', lang);
      },
      dispose() {
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', onResize);
        pulseGeo.dispose();
        Game3DManager.disposeThree(scene, renderer);
      }
    });
  }

  // ==================== GLOBAL EXPORT (5–8-O'YINLAR) ====================
  window.launchBioGamePart2 = function (gameId, mount, lang) {
    if (!mount) return;
    if (typeof THREE === 'undefined') {
      mount.innerHTML = `<div class="card-panel" style="color:#DC2626; font-weight:700;">Three.js (libs/three.min.js) topilmadi! Iltimos libs/three.min.js faylini papkaga joylashtiring.</div>`;
      return;
    }
    if (gameId === 5) renderGame5_BioDetective(mount, lang);
    else if (gameId === 6) renderGame6_MicroHunt(mount, lang);
    else if (gameId === 7) renderGame7_BioBlock(mount, lang);
    else if (gameId === 8) renderGame8_NeuronBeat(mount, lang);
  };
})();

/* v8.3: namunadagi dizayn (canvas, 60fps) */
(function(){
const R=Math.random,TAU=Math.PI*2,rnd=n=>R()*n|0;
const load=k=>{try{return +localStorage.getItem(k)||0}catch(e){return 0}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const css=`.hd{position:fixed;inset:0;z-index:99999;background:#081216;color:#e5f5f2;display:flex;flex-direction:column;gap:6px;padding:max(8px,env(safe-area-inset-top)) 8px max(8px,env(safe-area-inset-bottom));font:600 13px system-ui;touch-action:none;user-select:none}.hd>div{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center}.hd h3{margin:0;flex:1;color:#fde68a;font-size:17px}.hd button,.hd span{border:1px solid #d4af37;border-radius:14px;background:#0f2a2d;color:inherit;padding:7px 12px;font:inherit}.hd span{flex:1;text-align:center;border-color:#4b5530}.hd canvas{flex:1;min-height:0;width:100%}`;
function shell(title,key){const o=document.createElement('div');o.className='hd';o.innerHTML=`<style>${css}</style><div><h3>${title}</h3><button>✕</button></div><div></div><div></div><canvas></canvas><div></div>`;document.body.appendChild(o);
const[,head,stats,tools,cv,foot]=o.children,x=cv.getContext('2d'),fx=[];head.querySelector('button').onclick=()=>o.remove();
const G={o,x,key,stats,tools,foot,cv,W:0,H:0,rec:load(key),score:0,over:'',
hud(a){stats.innerHTML=a.map(t=>`<span>${t}</span>`).join('')},
add(n){G.score+=n;if(G.score>G.rec)save(key,G.rec=G.score)},
btn(p,t,f,c){const b=document.createElement('button');b.innerHTML=t;if(c){b.style.cssText=`background:${c};flex:1;font-size:20px;padding:12px`}b.onpointerdown=f;p.appendChild(b);return b},
burst(a,b,c){for(let i=0;i<14;i++)fx.push({a,b,c,u:(R()-.5)*300,v:(R()-.5)*300,t:.6})},
run(step,restart,down,up){let last=performance.now();const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.onpointerdown=e=>{if(G.over){G.over='';G.score=0;restart();return}down&&down(...pos(e))};cv.onpointerup=e=>up&&up(...pos(e));cv.onpointermove=e=>G.move&&G.move(...pos(e));
(function f(now){if(!o.isConnected)return;const dt=Math.min(.033,(now-last)/1000);last=now;const d=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==(w*d|0)||cv.height!==(h*d|0)){cv.width=w*d;cv.height=h*d}G.W=w;G.H=h;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);step(dt,now/1000);
for(let i=fx.length;i--;){const p=fx[i];p.t-=dt;p.a+=p.u*dt;p.b+=p.v*dt;if(p.t<0)fx.splice(i,1);else{x.globalAlpha=p.t/.6;ball(x,p.a,p.b,4,p.c)}}x.globalAlpha=1;
if(G.over){x.fillStyle='#000b';x.fillRect(0,0,w,h);text(x,G.over,w/2,h/2-14,24);text(x,'Qayta boshlash uchun bosing',w/2,h/2+18,14)}requestAnimationFrame(f)})(last)}};return G}
function ball(x,a,b,r,c){const g=x.createRadialGradient(a-r*.35,b-r*.4,r*.1,a,b,r);g.addColorStop(0,'#fff');g.addColorStop(.3,c);g.addColorStop(1,'#071014');x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}
function text(x,t,a,b,s,c){x.fillStyle=c||'#fff';x.font=`700 ${s}px system-ui`;x.textAlign='center';x.textBaseline='middle';x.fillText(window.hdT?window.hdT(t):t,a,b)}
function box(x,a,b,w,h,c){x.fillStyle=c;x.beginPath();x.roundRect?x.roundRect(a,b,w,h,10):x.rect(a,b,w,h);x.fill()}
function board(G,n){const s=Math.min(G.W,G.H)-12,l=(G.W-s)/2,t=(G.H-s)/2;box(G.x,l-5,t-5,s+10,s+10,'#d4af37');box(G.x,l,t,s,s,'#0e2428');return{l,t,c:s/n}}

function evo(){const G=shell('🧬 Evolyutsiya 2048','hd2048'),N=['Atom','Molekula','Organoid','Hujayra','To‘qima','Organ','Sistema','Organizm','Populyatsiya','Ekotizim','Biosfera'],I=['⚛️','🧪','🔋','🦠','🧫','🫀','🧠','🐘','🐧','🌳','🌍'];let T,top,B,s0;
const spawn=()=>{const f=[];for(let i=0;i<16;i++)if(!T.some(t=>t.r*4+t.c===i))f.push(i);if(!f.length)return;const i=f[rnd(f.length)];T.push({r:i>>2,c:i%4,v:R()<.9?0:1,x:i%4,y:i>>2,s:0})};
const hud=()=>G.hud([`Ball ${G.score}`,`Rekord ${G.rec}`,`Daraja ${N[top]}`]);
const reset=()=>{T=[];top=0;G.score=0;G.over='';spawn();spawn();hud()};
function move(dr,dc){if(G.over)return;let ch=0;const done=new Set;[...T].sort((a,b)=>(b.r*dr+b.c*dc)-(a.r*dr+a.c*dc)).forEach(t=>{if(!T.includes(t))return;for(;;){const r=t.r+dr,c=t.c+dc;if(r<0||r>3||c<0||c>3)break;const q=T.find(u=>u.r===r&&u.c===c);if(!q){t.r=r;t.c=c;ch=1;continue}if(q.v===t.v&&!done.has(q)&&!done.has(t)&&t.v<10){T.splice(T.indexOf(t),1);q.v++;q.s=1.25;done.add(q);top=Math.max(top,q.v);G.add(2<<q.v);if(B)G.burst(B.l+(c+.5)*B.c,B.t+(r+.5)*B.c,'#38bdf8');ch=1}break}});if(ch){spawn();hud();
if(T.length===16&&!T.some(a=>T.some(b=>a.v===b.v&&Math.abs(a.r-b.r)+Math.abs(a.c-b.c)===1)))G.over='O‘yin tugadi'}}
[['◀',0,-1],['▲',-1,0],['▼',1,0],['▶',0,1]].forEach(([t,r,c])=>G.btn(G.foot,t,()=>move(r,c)));G.btn(G.tools,'Qayta boshlash ↻',reset);reset();
G.run(dt=>{const x=G.x;B=board(G,4);const{l,t,c}=B;for(let i=0;i<16;i++)box(x,l+i%4*c+4,t+(i>>2)*c+4,c-8,c-8,'#1b3438');T.forEach(q=>{q.x+=(q.c-q.x)*Math.min(1,dt*18);q.y+=(q.r-q.y)*Math.min(1,dt*18);q.s+=(1-q.s)*Math.min(1,dt*12);const w=(c-10)*q.s,a=l+(q.x+.5)*c-w/2,b=t+(q.y+.5)*c-w/2,h=200+q.v*31;box(x,a,b+5,w,w,`hsl(${h},75%,25%)`);box(x,a,b,w,w,`hsl(${h},75%,48%)`);text(x,I[q.v],a+w/2,b+w*.4,w*.34);text(x,N[q.v],a+w/2,b+w*.77,w*.13)})},reset,(a,b)=>s0=[a,b],(a,b)=>{if(!s0)return;const u=a-s0[0],v=b-s0[1];if(Math.max(Math.abs(u),Math.abs(v))>25)Math.abs(u)>Math.abs(v)?move(0,Math.sign(u)):move(Math.sign(v),0)})}

function match(){const G=shell('🧫 Hujayralar Match-3','hdm3'),C=['#a855f7','#ef4444','#22c55e','#06b6d4','#e2e8f0'];let g,lvl,mv,sel,tool,left,wait,B,s0;
const hud=()=>{G.hud([`Bosqich ${lvl}`,`Ball ${G.score}/${650*lvl}`,`Yurish ${mv}`,`Rekord ${G.rec}`]);G.tools.innerHTML='';['⚡ Qator','💥 3×3','🔀 Aralashtir'].forEach((t,i)=>G.btn(G.tools,`${t} (${left[i]})`,()=>{if(!left[i]||wait>0||G.over)return;if(i===2){left[2]--;fill();hud()}else{tool=tool===i?-1:i}}))};
const found=()=>{const s=new Set;for(let r=0;r<7;r++)for(let c=0;c<7;c++)[[0,1],[1,0]].forEach(([a,b])=>{const p=g[r][c],q=g[r+a]?.[c+b],z=g[r+2*a]?.[c+2*b];if(q&&z&&q.k===p.k&&z.k===p.k)[0,1,2].forEach(i=>s.add((r+a*i)*7+c+b*i))});return s};
const fill=()=>{do g=[...Array(7)].map(()=>[...Array(7)].map(()=>({k:rnd(5),d:R()*2+1})));while(found().size)};
const reset=()=>{lvl=1;mv=20;sel=null;tool=-1;wait=0;left=[2,2,2];G.score=0;fill();hud()};
function clear(s){s.forEach(i=>{const r=i/7|0,c=i%7;if(B)G.burst(B.l+(c+.5)*B.c,B.t+(r+.5)*B.c,C[g[r][c].k]);g[r][c].dead=1});G.add(s.size*10);for(let c=0;c<7;c++){const k=g.map(r=>r[c]).filter(p=>!p.dead),n=7-k.length;k.forEach(p=>p.d+=0);const old=g.map(r=>r[c]);const col=[...Array(n)].map(()=>({k:rnd(5),d:n})).concat(k);col.forEach((p,r)=>{const o=old.indexOf(p);if(o>=0)p.d+=r-o;g[r][c]=p})}wait=.28;hud()}
function swap(a,b){const[r,c]=a,[u,v]=b,t=g[r][c];g[r][c]=g[u][v];g[u][v]=t}
function pick(p){if(wait>0)return;const[r,c]=p;if(tool>=0){const s=new Set;for(let i=0;i<7;i++)for(let j=0;j<7;j++)if(tool===0?i===r:Math.abs(i-r)<2&&Math.abs(j-c)<2)s.add(i*7+j);left[tool]--;tool=-1;clear(s);return}
if(sel&&Math.abs(sel[0]-r)+Math.abs(sel[1]-c)===1){swap(sel,p);const s=found();if(s.size){mv--;clear(s)}else swap(sel,p);sel=null}else sel=p}
const cell=(a,b)=>{if(!B)return;const r=Math.floor((b-B.t)/B.c),c=Math.floor((a-B.l)/B.c);return r>=0&&r<7&&c>=0&&c<7?[r,c]:null};
reset();
G.run((dt,now)=>{const x=G.x;B=board(G,7);const{l,t,c}=B;if(wait>0){wait-=dt;if(wait<=0){const s=found();if(s.size)clear(s);else if(G.score>=650*lvl){lvl++;mv=20;hud()}else if(mv<=0)G.over='Yurishlar tugadi'}}
x.save();x.beginPath();x.rect(l,t,c*7,c*7);x.clip();g.forEach((row,r)=>row.forEach((p,j)=>{p.d=Math.max(0,p.d-dt*14);const a=l+(j+.5)*c,b=t+(r-p.d+.5)*c,s=c*.38,k=p.k;
if(k===0){x.strokeStyle='#c084fc';x.lineWidth=3;for(let i=0;i<6;i++){x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(i*TAU/6)*s*1.15,b+Math.sin(i*TAU/6)*s*1.15);x.stroke()}ball(x,a,b,s*.7,C[0]);ball(x,a,b,s*.25,'#fde047')}
else if(k===2||k===3){const n=k===2?6:10;x.fillStyle=C[k];x.beginPath();for(let i=0;i<n;i++){const q=i*TAU/n+(k===3?Math.sin(now*2)*.15:.52),m=k===3&&i%2?s*.6:s;x.lineTo(a+Math.cos(q)*m,b+Math.sin(q)*m)}x.fill();ball(x,a,b,s*.35,k===2?'#14b8a6':'#0e7490')}
else{ball(x,a,b,s,C[k]);if(k===1)ball(x,a,b,s*.45,'#991b1b');else[[0,-.3],[-.28,.2],[.28,.2]].forEach(([u,v])=>ball(x,a+u*s,b+v*s,s*.24,'#6d28d9'))}}));x.restore();
if(sel){x.strokeStyle='#fde047';x.lineWidth=3;x.beginPath();x.arc(l+(sel[1]+.5)*c,t+(sel[0]+.5)*c,c*.47,0,TAU);x.stroke()}},reset,(a,b)=>{s0=cell(a,b);if(s0)pick(s0)},(a,b)=>{const p=cell(a,b);if(s0&&p&&sel&&(p[0]!==s0[0]||p[1]!==s0[1]))pick(p)})}

function sprint(){const G=shell('⚡ DNK Sprint','hdsp'),col={A:'#22c55e',T:'#ef4444',U:'#ef4444',G:'#eab308',C:'#3b82f6'};let rna=0,B,t,life,streak;
const hud=()=>G.hud([`Ball ${G.score}`,`Rekord ${G.rec}`,`Seriya ${streak}`,`Jon ${'❤️'.repeat(life)}`]);
const reset=()=>{B=[];t=0;life=3;streak=0;G.score=0;hud();G.foot.innerHTML='';['A',rna?'U':'T','G','C'].forEach(k=>G.btn(G.foot,k,()=>hit(k),col[k]))};
function hit(k){const b=B[0];if(!b||G.over)return;const need={A:rna?'U':'T',T:'A',G:'C',C:'G'}[b.k];if(k===need){B.shift();G.add(10*(1+(streak++/5|0)));G.burst((b.n+1)*G.W/5,b.y*G.H,col[b.k])}else miss();hud()}
function miss(){streak=0;if(--life<=0)G.over='O‘yin tugadi'}
[['🧬 Replikatsiya',0],['📜 Transkripsiya',1]].forEach(([n,v])=>G.btn(G.tools,n,()=>{rna=v;G.over='';reset()}));reset();
G.run((dt,now)=>{const x=G.x,w=G.W,h=G.H;for(let i=1;i<5;i++){x.fillStyle='#14b8a633';x.fillRect(i*w/5,0,3,h)}x.fillStyle='#ef4444';x.shadowColor='#ef4444';x.shadowBlur=14;x.fillRect(w*.1,h*.9,w*.8,3);x.shadowBlur=0;
if(!G.over){t-=dt;if(t<=0){B.push({k:'ATGC'[rnd(4)],n:rnd(4),y:0});t=Math.max(.7,1.6-G.score/600)}B.forEach(b=>b.y+=dt*Math.min(.4,.16+G.score/3000));if(B[0]&&B[0].y>.9){B.shift();miss();hud()}}
B.forEach((b,i)=>{const a=(b.n+1)*w/5,y=b.y*h,r=Math.min(30,w/13);ball(x,a,y,r,col[b.k]);x.strokeStyle='#fff7';x.lineWidth=2;x.beginPath();x.ellipse(a,y,r,r*.3,Math.sin(now*2+b.n),0,TAU);x.stroke();text(x,b.k,a,y,r*.8);if(!i){x.strokeStyle='#fde047';x.setLineDash([6,5]);x.beginPath();x.arc(a,y,r+8,now,now+TAU);x.stroke();x.setLineDash([])}})},reset)}

function phago(old){const G=shell('🦠 Fagotsit Ovi','hdph');let E,p,goal,life,safe,t;
const hud=()=>G.hud([`Ball ${G.score}`,`O‘lcham ${p.s.toFixed(1)} mkm`,`Rekord ${G.rec}`,`Himoya ${'❤️'.repeat(life)}`]);
const reset=()=>{E=[];p={a:.5,b:.5,s:15};goal=[.5,.5];life=3;safe=2;t=0;G.score=0;hud()};
if(old)G.btn(G.tools,'1-uslub',()=>{G.o.remove();old()});
G.move=(a,b)=>goal=[a/G.W,b/G.H];reset();
G.run((dt,now)=>{const x=G.x,w=G.W,h=G.H;box(x,0,0,w,h,'#0b2a31');for(let i=0;i<28;i++){x.fillStyle='#2dd4bf18';x.beginPath();x.arc((i*137)%w,(i*91+now*(6+i%5*3))%h,6+i%7*5,0,TAU);x.fill()}
if(!G.over){safe-=dt;t-=dt;if(t<=0&&E.length<14){t=.5;const q=R();E.push({k:q<.2?'v':q<.35?'e':'b',a:rnd(2)?-.05:1.05,b:R(),u:0,v:(R()-.5)*.12});const e=E[E.length-1];e.u=(e.a<0?1:-1)*(.07+R()*.1)}p.a+=(goal[0]-p.a)*Math.min(1,dt*4);p.b+=(goal[1]-p.b)*Math.min(1,dt*4)}
const px=p.a*w,py=p.b*h,pr=p.s*1.6;for(let i=E.length;i--;){const e=E[i];if(!G.over){e.a+=e.u*dt;e.b+=e.v*dt}const a=e.a*w,b=e.b*h;
if(e.k==='v'){for(let j=0;j<10;j++){const q=j*TAU/10+now;ball(x,a+Math.cos(q)*27,b+Math.sin(q)*27,4,'#f87171')}ball(x,a,b,22,'#dc2626')}else if(e.k==='e'){box(x,a-20,b-11,40,22,'#16a34a');text(x,'ATF',a,b,12)}else{x.save();x.translate(a,b);x.rotate(Math.atan2(e.v*h,e.u*w));x.scale(1.9,.85);ball(x,0,0,10,'#0ea5e9');x.restore()}
if(!G.over&&Math.hypot(a-px,b-py)<pr+(e.k==='v'?18:6)){if(e.k==='v'){if(safe>0)continue;safe=1.5;if(--life<=0)G.over='O‘yin tugadi'}else{G.add(e.k==='e'?10:5);p.s=Math.min(30,p.s+(e.k==='e'?.8:.3));G.burst(a,b,'#5eead4')}E.splice(i,1);hud()}else if(e.a<-.1||e.a>1.1||e.b<-.1||e.b>1.1)E.splice(i,1)}
x.globalAlpha=safe>0&&(now*8|0)%2?.4:1;x.fillStyle='#14b8a6bb';x.strokeStyle='#99f6e4';x.lineWidth=3;x.beginPath();for(let i=0;i<=40;i++){const q=i*TAU/40,r=pr*(1+.14*Math.sin(q*5+now*4));x.lineTo(px+Math.cos(q)*r,py+Math.sin(q)*r)}x.fill();x.stroke();ball(x,px,py,pr*.35,'#8b5cf6');x.globalAlpha=1},reset,(a,b)=>goal=[a/w0(),b/G.H]);function w0(){return G.W}}

const p1=window.launchBioGamePart1,p2=window.launchBioGamePart2;
const open=(f,m)=>{m.innerHTML='<button type="button" class="subtab-btn active">▶ O‘yinni ochish</button>';m.firstChild.onclick=()=>f();f()};
window.launchBioGamePart1=(id,m,l)=>{const f={1:evo,2:match,4:sprint}[id];f&&m?open(f,m):p1(id,m,l)};
window.launchBioGamePart2=(id,m,l)=>{id===6&&m?open(()=>phago(()=>p2(id,m,l)),m):p2(id,m,l)};
})();
