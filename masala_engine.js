// ============================================================================
// BIOHELIX V8.9 — "MASALA YECHISHNI O'RGANISH" TRENAJYOR VA TEKSHIRUV DVIGATELI
// 10 daraja × 50 bosqich + 10-daraja Imtihoni + Hisobot nusxalash + Oflayn kod tekshiruvi
// ============================================================================

(function () {
  'use strict';

  const STORAGE_KEY = 'biohelix_masala_progress_v1';
  const STUDENT_KEY = 'biohelix_masala_student_v1';
  const VERIFY_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Chalkash 0/O, 1/I chiqarib tashlangan
  const VERIFY_SALT = 'BIOHELIX-DNK-V8.8-UZ-2026';

  // ==================== 1. OFLAYN DETERMINISTIK NAZORAT KODI GENERATORI ====================
  function normalizeField(str) {
    return String(str || '')
      .trim()
      .toUpperCase()
      .replace(/['‘’`ʻʼ]/g, "'")
      .replace(/\s+/g, ' ');
  }

  function computeVerificationCode(payload) {
    const canonical = [
      VERIFY_SALT,
      normalizeField(payload.studentName),
      normalizeField(payload.studentClass),
      String(parseInt(payload.level, 10) || 0),
      String(parseInt(payload.correctCount, 10) || 0),
      String(parseInt(payload.totalCount, 10) || 0),
      String(parseInt(payload.errorsCount, 10) || 0),
      normalizeField(payload.timeStr)
    ].join('|');

    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < canonical.length; i++) {
      const ch = canonical.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = (Math.imul(h2 ^ (ch + i * 17), 0x85ebca6b) >>> 0);
    }

    let part1 = '';
    let part2 = '';
    let v1 = h1;
    let v2 = (h2 ^ (h1 >>> 11)) >>> 0;
    for (let i = 0; i < 4; i++) {
      part1 += VERIFY_ALPHABET[v1 % VERIFY_ALPHABET.length];
      v1 = Math.floor(v1 / VERIFY_ALPHABET.length) + ((h2 >>> (i * 5)) & 0x1f);
      part2 += VERIFY_ALPHABET[v2 % VERIFY_ALPHABET.length];
      v2 = Math.floor(v2 / VERIFY_ALPHABET.length) + ((h1 >>> (i * 7)) & 0x1f);
    }
    return `${part1}-${part2}`;
  }

  // ==================== 2. ANDROID WEBVIEW VA BRAUZER UCHUN NUSXALASH ====================
  function stepsHtml(x, lang, skipAnswer) { return window.MASALA_STEPS ? window.MASALA_STEPS.html(x, { lang, skipAnswer }) : escapeHtml(Array.isArray(x) ? x.join('\n') : x); }

  function copyTextUniversal(text, onDone) {
    const cleanText = String(text || '');
    function fallbackExecCopy() {
      try {
        const ta = document.createElement('textarea');
        ta.value = cleanText;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '0';
        ta.style.left = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, cleanText.length);
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (onDone) onDone(Boolean(ok));
      } catch (e) {
        if (onDone) onDone(false);
      }
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
      navigator.clipboard.writeText(cleanText)
        .then(() => { if (onDone) onDone(true); })
        .catch(() => fallbackExecCopy());
    } else {
      fallbackExecCopy();
    }
  }

  // ==================== 3. PROGRESS VA O'QUVCHI MA'LUMOTLARI ====================
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        completedStages: parsed.completedStages || {},
        completedLevels: parsed.completedLevels || {}
      };
    } catch (e) {
      return { completedStages: {}, completedLevels: {} };
    }
  }

  function saveProgress(prog) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
    } catch (e) {}
  }

  function loadStudent() {
    try {
      const raw = localStorage.getItem(STUDENT_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        name: parsed.name || '',
        sClass: parsed.sClass || ''
      };
    } catch (e) {
      return { name: '', sClass: '' };
    }
  }

  function saveStudent(st) {
    try {
      localStorage.setItem(STUDENT_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function tr(lang, uz, ru, en) {
    if (lang === 'ru') return ru || uz;
    if (lang === 'en') return en || uz;
    return uz;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== 4. ASOSIY MODUL INTERFEYSI ====================
  window.renderMasalaModule = function renderMasalaModule(container, lang) {
    const bank = window.MASALA_DNK_BANK;
    if (!bank) {
      container.innerHTML = `<div class="card-panel"><p>Masala shablonlari yuklanmadi.</p></div>`;
      return;
    }

    let progress = loadProgress();
    let student = loadStudent();
    let expandedLevel = 1;
    let verifierOpen = false;
    let activeTimer = null;

    function clearActiveTimer() {
      if (activeTimer) {
        clearInterval(activeTimer);
        activeTimer = null;
      }
    }
    window.BioHelixMasalaStop = clearActiveTimer; // v9.0: yo'nalish almashganda taymerni to'xtatish

    function isStageUnlocked(levelObj, stageIdx) {
      if (levelObj.level === 1 && stageIdx === 0) return true;
      if (stageIdx > 0) {
        const prevStage = levelObj.stages[stageIdx - 1];
        return Boolean(progress.completedStages[prevStage.id]);
      }
      // First stage of level > 1: unlocked if previous level completed OR its last stage completed
      // (v8.9: darajaga yangi bosqichlar qo'shilgan — eski oxirgi bosqich (legacyStageCount) ham hisobga olinadi)
      const prevLvl = bank.levels.find((l) => l.level === levelObj.level - 1);
      if (!prevLvl) return true;
      if (progress.completedLevels[prevLvl.level]) return true;
      const lastSt = prevLvl.stages[prevLvl.stages.length - 1];
      if (progress.completedStages[lastSt.id]) return true;
      if (prevLvl.legacyStageCount) {
        const legacyLast = prevLvl.stages[prevLvl.legacyStageCount - 1];
        if (legacyLast && progress.completedStages[legacyLast.id]) return true;
      }
      return false;
    }

    function renderHub() {
      clearActiveTimer();
      const totalStages = bank.levels.reduce((sum, l) => sum + l.stages.length, 0);
      const doneStages = Object.keys(progress.completedStages).length;
      const pct = Math.round((doneStages / totalStages) * 100);

      const levelsHtml = bank.levels.map((lvl) => {
        const lvlDoneCount = lvl.stages.filter((s) => progress.completedStages[s.id]).length;
        const lvlCompleted = Boolean(progress.completedLevels[lvl.level]);
        const isOpen = expandedLevel === lvl.level;

        const stagesHtml = lvl.stages.map((st, idx) => {
          const done = Boolean(progress.completedStages[st.id]);
          const unlocked = isStageUnlocked(lvl, idx);
          const cls = done ? 'mg-st-done' : (unlocked ? 'mg-st-open' : 'mg-st-lock');
          const rawTitle = String(st.title[lang] || st.title.uz).replace(/^\s*\d+\.\d+\s*-?\s*(bosqich|этап|stage)\s*\.?\s*/i, '');
          return `
            <button type="button"
              class="mg-stage-btn ${cls}"
              data-stage-id="${st.id}"
              ${unlocked ? '' : 'data-locked="1"'}>
              <span class="mg-st-label">${tr(lang, (idx + 1) + '-bosqich', (idx + 1) + '-й этап', 'Stage ' + (idx + 1))}<small class="mg-st-sub">${escapeHtml(rawTitle)}</small></span>
              <span class="mg-st-ic">${done ? '✅' : (unlocked ? '▶' : '🔒')}</span>
            </button>
          `;
        }).join('');

        return `
          <div class="masala-level-card ${lvlCompleted ? 'lvl-done' : ''}" style="margin:8px 0">
            <button type="button" class="mg-lvl-btn mg-lvl-c${((lvl.level - 1) % 4) + 1} ${lvlCompleted ? 'is-done' : ''}" data-toggle-lvl="${lvl.level}">
              <span class="mg-lvl-left">
                <span class="mg-lvl-badge">${lvl.level}</span>
                <span class="mg-lvl-title">${tr(lang, lvl.level + '-daraja', lvl.level + '-й уровень', 'Level ' + lvl.level)}<small class="mg-lvl-sub">${escapeHtml(String(lvl.title[lang] || lvl.title.uz).replace(/^\s*\d+\s*-\s*(daraja|й уровень|level)\s*\.?\s*/i, ''))}</small></span>
              </span>
              <span class="mg-lvl-right">
                <span class="mg-lvl-pill">${lvlDoneCount}/${lvl.stages.length}${lvlCompleted ? ' 🏆' : ''}</span>
                <span class="mg-lvl-arrow">${isOpen ? '▲' : '▼'}</span>
              </span>
            </button>

            ${isOpen ? `
              <div class="masala-level-body">
                <div class="mg-stage-grid mg-stage-grid-sub">${stagesHtml}</div>
                <div class="masala-lvl-footer">
                  <button type="button" class="masala-consolidate-btn" data-consolidate-lvl="${lvl.level}">
                    🎯 ${tr(lang,
                      `${lvl.level}-daraja yakuniy sinovi (5 ta aralash masala + Hisobot)`,
                      `Итог уровня ${lvl.level} (5 смешанных задач + Отчёт)`,
                      `Level ${lvl.level} Wrap-up Quiz (5 Mixed Problems + Report)`
                    )}
                  </button>
                </div>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

      container.innerHTML = `
        <div class="masala-hub">
          <!-- Sarlavha va umumiy progress -->
          <div class="card-panel masala-hero-card">
            <div class="mhc-top">
              <div>
                <h3 class="mhc-title">🎓 ${tr(lang, 'Masala yechishni o‘rganish (DNK, RNK va Oqsil)', 'Обучение решению задач (ДНК, РНК и Белок)', 'Problem-Solving Trainer (DNA, RNA & Protein)')}</h3>
                <p class="mhc-sub">${tr(lang, 'Namuna yechim → Ketma-ket 3 ta to‘g‘ri javob (1/3 → 2/3 → 3/3) → Keyingi bosqich', 'Пример решения → 3 правильных ответа подряд (1/3 → 2/3 → 3/3) → Следующий этап', 'Worked Example → 3 Consecutive Correct Answers (1/3 → 2/3 → 3/3) → Next Stage')}</p>
              </div>
              <span class="mhc-pct-badge">${doneStages}/${totalStages} (${pct}%)</span>
            </div>
            <div class="masala-progress-bar">
              <div class="masala-progress-fill" style="width:${pct}%"></div>
            </div>

            <!-- O'quvchi ismi va sinfi -->
            <div class="masala-student-row">
              <input type="text" id="inpMasalaStudentName" class="masala-input"
                placeholder="${tr(lang, 'O‘quvchi F.I.Sh (hisobot uchun)', 'Ф.И.О. ученика (для отчёта)', 'Student Full Name (for report)')}"
                value="${escapeHtml(student.name)}" />
              <input type="text" id="inpMasalaStudentClass" class="masala-input masala-input-sm"
                placeholder="${tr(lang, 'Sinf (masalan: 10-A)', 'Класс (напр. 10-А)', 'Class (e.g. 10-A)')}"
                value="${escapeHtml(student.sClass)}" />
            </div>
          </div>

          <!-- 1–9 darajalar ro'yxati -->
          ${levelsHtml}

          <!-- 10-daraja Yakuniy Imtihon -->
          <div class="masala-level-card masala-exam-card">
            <div class="masala-exam-inner">
              <div>
                <span class="ghc-badge">10-DARAJA • IMTIHON</span>
                <h4 class="mex-title">🏅 ${tr(lang, '10-daraja. Yakuniy sinov moduli (30 ta test masalasi)', 'Уровень 10. Итоговый экзамен (30 тестовых задач)', 'Level 10. Final Certification Exam (30 Questions)')}</h4>
                <p class="mex-sub">${tr(lang, '1–9-darajalardan 30 ta aralash masala • Vaqt: 45 daqiqa • O‘tish chegarasi: ≥ 25/30 (83,3%) • Maslahat yopiq', '30 смешанных задач из уровней 1–9 • Время: 45 мин • Порог: ≥ 25/30 (83,3%) • Подсказки закрыты', '30 mixed problems from Levels 1–9 • Time: 45 min • Pass: ≥ 25/30 (83.3%) • Hints locked')}</p>
              </div>
              <button type="button" id="btnStartLevel10Exam" class="masala-exam-start-btn">
                🚀 ${tr(lang, 'Imtihonni boshlash', 'Начать экзамен', 'Start Exam')}
              </button>
            </div>
          </div>

          <!-- O'qituvchi uchun Nazorat kodini tekshirish oynasi -->
          <div class="card-panel masala-verify-wrapper">
            <button type="button" id="btnToggleVerifyBox" class="masala-verify-toggle">
              <span>🔍 ${tr(lang, 'Nazorat kodini tekshirish (O‘qituvchi oynasi)', 'Проверка контрольного кода (Окно учителя)', 'Verify Control Code (Teacher Offline Checker)')}</span>
              <span>${verifierOpen ? '▲' : '▼'}</span>
            </button>
            <div id="masalaVerifyBody" class="${verifierOpen ? '' : 'hidden'}" style="margin-top:10px;">
              ${renderVerifierHtml(lang)}
            </div>
          </div>
        </div>
      `;

      // Bind student inputs
      const nameInp = document.getElementById('inpMasalaStudentName');
      const classInp = document.getElementById('inpMasalaStudentClass');
      if (nameInp) {
        nameInp.addEventListener('input', () => {
          student.name = nameInp.value;
          saveStudent(student);
        });
      }
      if (classInp) {
        classInp.addEventListener('input', () => {
          student.sClass = classInp.value;
          saveStudent(student);
        });
      }

      // Bind level accordion
      container.querySelectorAll('[data-toggle-lvl]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const l = parseInt(btn.getAttribute('data-toggle-lvl'), 10);
          expandedLevel = expandedLevel === l ? null : l;
          renderHub();
        });
      });

      // Bind stage launch
      container.querySelectorAll('[data-stage-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.getAttribute('data-locked') === '1') {
            alert(tr(lang,
              'Avval oldingi bosqichni ketma-ket 3 ta to‘g‘ri javob bilan yakunlang!',
              'Сначала завершите предыдущий этап (3 правильных ответа подряд)!',
              'Complete the previous stage with 3 consecutive correct answers first!'
            ));
            return;
          }
          const sid = btn.getAttribute('data-stage-id');
          startStageSession(sid);
        });
      });

      // Bind level consolidation 5-question quiz
      container.querySelectorAll('[data-consolidate-lvl]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const lvlNum = parseInt(btn.getAttribute('data-consolidate-lvl'), 10);
          startLevelConsolidation(lvlNum);
        });
      });

      // Bind Level 10 Exam
      const btnExam = document.getElementById('btnStartLevel10Exam');
      if (btnExam) {
        btnExam.addEventListener('click', () => startLevel10ExamSession());
      }

      // Bind Verifier toggle & logic
      const btnVerToggle = document.getElementById('btnToggleVerifyBox');
      if (btnVerToggle) {
        btnVerToggle.addEventListener('click', () => {
          verifierOpen = !verifierOpen;
          const box = document.getElementById('masalaVerifyBody');
          if (box) box.classList.toggle('hidden', !verifierOpen);
          btnVerToggle.lastElementChild.textContent = verifierOpen ? '▲' : '▼';
        });
      }
      bindVerifierEvents(lang);
    }

    // ==================== 5. BOSQICH O'QITISH SIKLI (NAMUNA → 3/3 SERIYA) ====================
    function startStageSession(stageId) {
      clearActiveTimer();
      const stage = bank.getStageById(stageId);
      if (!stage) return;

      const sample = stage.getSample(lang);
      let phase = 'sample'; // 'sample' | 'practice' | 'completed'
      let streak = 0;
      let totalAttempts = 0;
      let errorCount = 0;
      let currentQ = null;
      let hintStep = 0; // 0, 1, 2
      let answered = false;
      let chosenIdx = -1;
      const startTime = Date.now();

      function nextProblem() {
        currentQ = stage.generate(lang);
        hintStep = 0;
        answered = false;
        chosenIdx = -1;
        renderStageView();
      }

      function renderStageView() {
        const titleText = stage.title[lang] || stage.title.uz;

        if (phase === 'sample') {
          container.innerHTML = `
            <div class="masala-session-wrap">
              <div class="masala-session-top">
                <button type="button" id="btnBackMasalaHub" class="game-mini-btn secondary">← ${tr(lang, 'Darajalar', 'Уровни', 'Levels')}</button>
                <span class="ghc-badge">1-QADAM • ${tr(lang, 'NAMUNA YECHIM', 'ПРИМЕР РЕШЕНИЯ', 'WORKED EXAMPLE')}</span>
              </div>

              <div class="card-panel masala-sample-card">
                <h4 class="msc-title">${escapeHtml(titleText)}</h4>
                <div class="msc-formula-box">
                  <strong>📐 ${tr(lang, 'Tayanch formula:', 'Базовая формула:', 'Key Formula:')}</strong>
                  <span>${escapeHtml(sample.formula)}</span>
                </div>

                <div class="msc-problem">
                  <div class="msc-label">📝 ${tr(lang, 'Namunaviy masala:', 'Типовая задача:', 'Sample Problem:')}</div>
                  <p>${escapeHtml(sample.problemText)}</p>
                </div>

                <div class="msc-steps">
                  <div class="msc-label">🧩 ${tr(lang, 'Bosqichma-bosqich yechim algoritmi:', 'Пошаговый алгоритм решения:', 'Step-by-Step Solution:')}</div>
                  ${stepsHtml(sample.steps, lang, true)}
                  <div class="msc-answer-pill">✅ ${tr(lang, 'To‘g‘ri javob:', 'Правильный ответ:', 'Correct Answer:')} <strong>${escapeHtml(sample.answer)}</strong></div>
                  <div class="mx-slot" id="mxSlot"></div>
                </div>

                <button type="button" id="btnBeginPractice" class="masala-primary-btn">
                  ▶ ${tr(lang, 'Mustaqil yechishni boshlash (0/3)', 'Начать самостоятельное решение (0/3)', 'Start Practice Series (0/3)')}
                </button>
              </div>
            </div>
          `;

          if (window.MASALA_EXPLAIN) window.MASALA_EXPLAIN.mount(document.getElementById('mxSlot'), { domain: 'dnk', stageId: stage.id, formula: sample.formula, q: { problemText: sample.problemText, fullSolution: sample.steps.join('\n'), hint1: sample.formula } });
          document.getElementById('btnBackMasalaHub').addEventListener('click', renderHub);
          document.getElementById('btnBeginPractice').addEventListener('click', () => {
            phase = 'practice';
            nextProblem();
          });
          return;
        }

        if (phase === 'completed') {
          const elapsed = formatDuration((Date.now() - startTime) / 1000);
          progress.completedStages[stage.id] = {
            doneAt: Date.now(),
            errors: errorCount,
            time: elapsed
          };
          saveProgress(progress);

          // Find next stage in same level or next level
          const lvlObj = bank.levels.find((l) => l.level === stage.level);
          const idxInLvl = lvlObj ? lvlObj.stages.findIndex((s) => s.id === stage.id) : -1;
          const nextStage = (lvlObj && idxInLvl >= 0 && idxInLvl + 1 < lvlObj.stages.length)
            ? lvlObj.stages[idxInLvl + 1]
            : null;

          container.innerHTML = `
            <div class="card-panel masala-complete-card">
              <div style="font-size:44px; margin-bottom:6px;">🎉</div>
              <h3>${tr(lang, `${stage.id}-bosqich muvaffaqiyatli yakunlandi! (3/3)`, `Этап ${stage.id} успешно пройден! (3/3)`, `Stage ${stage.id} Completed! (3/3)`)}</h3>
              <p style="font-size:13px; color:#3B5E54; margin:6px 0 12px;">
                ${tr(lang, `Sarflangan vaqt: ${elapsed} • Xatolar soni: ${errorCount}`, `Затраченное время: ${elapsed} • Ошибок: ${errorCount}`, `Time spent: ${elapsed} • Errors: ${errorCount}`)}
              </p>
              <div style="display:flex; flex-direction:column; gap:8px;">
                ${nextStage ? `
                  <button type="button" id="btnGoNextStage" class="masala-primary-btn">
                    ⏭ ${tr(lang, `Keyingi bosqich: ${nextStage.id}`, `Следующий этап: ${nextStage.id}`, `Next Stage: ${nextStage.id}`)}
                  </button>
                ` : `
                  <button type="button" id="btnGoLevelWrapup" class="masala-primary-btn">
                    🎯 ${tr(lang, `${stage.level}-daraja yakuniy sinovi (5 ta masala + Hisobot)`, `Итог уровня ${stage.level} (5 задач + Отчёт)`, `Level ${stage.level} Wrap-up Quiz (5 Problems + Report)`)}
                  </button>
                `}
                <button type="button" id="btnReturnHubAfterStage" class="game-mini-btn secondary">
                  ← ${tr(lang, 'Barcha darajalarga qaytish', 'Вернуться ко всем уровням', 'Back to All Levels')}
                </button>
              </div>
            </div>
          `;

          if (nextStage) {
            document.getElementById('btnGoNextStage').addEventListener('click', () => startStageSession(nextStage.id));
          } else {
            document.getElementById('btnGoLevelWrapup').addEventListener('click', () => startLevelConsolidation(stage.level));
          }
          document.getElementById('btnReturnHubAfterStage').addEventListener('click', renderHub);
          return;
        }

        // Practice phase
        const streakDots = [0, 1, 2].map((i) =>
          `<span class="streak-dot ${i < streak ? 'filled' : ''}">${i < streak ? '✓' : (i + 1)}</span>`
        ).join('');

        const letters = ['A', 'B', 'C', 'D'];
        const optionsHtml = currentQ.options.map((opt, idx) => {
          let cls = 'masala-opt-btn';
          if (answered) {
            if (idx === currentQ.correctIndex) cls += ' correct';
            else if (idx === chosenIdx) cls += ' wrong';
          }
          return `
            <button type="button" class="${cls}" data-opt-idx="${idx}" ${answered ? 'disabled' : ''}>
              <span class="opt-letter">${letters[idx]}</span>
              <span class="opt-text">${escapeHtml(opt)}</span>
            </button>
          `;
        }).join('');

        const isCorrectAnswer = answered && chosenIdx === currentQ.correctIndex;
        const hintUsed = hintStep > 0;

        container.innerHTML = `
          <div class="masala-session-wrap">
            <div class="masala-session-top">
              <button type="button" id="btnBackMasalaHub" class="game-mini-btn secondary">← ${tr(lang, 'Chiqish', 'Выход', 'Exit')}</button>
              <button type="button" id="btnShowSampleAgain" class="game-mini-btn secondary">📖 ${tr(lang, 'Namuna', 'Пример', 'Sample')}</button>
              <div class="streak-pill" title="Ketma-ket 3 ta to'g'ri javob">
                ${streakDots}
                <span class="streak-txt">${streak}/3</span>
              </div>
            </div>

            <div class="card-panel masala-quiz-card">
              <div class="mqc-meta">
                <span>${escapeHtml(titleText)}</span>
                <span>❌ ${errorCount}</span>
              </div>

              <div class="mqc-problem">${escapeHtml(currentQ.problemText)}</div>

              <div class="mqc-options">${optionsHtml}</div>

              ${!answered ? `
                <div class="mqc-hint-bar">
                  <button type="button" id="btnUseHint" class="masala-hint-btn" ${hintStep >= 2 ? 'disabled' : ''}>
                    💡 ${hintStep === 0
                      ? tr(lang, 'Maslahat (1-qadam: Formula)', 'Подсказка (Шаг 1: Формула)', 'Hint (Step 1: Formula)')
                      : (hintStep === 1
                        ? tr(lang, 'Maslahat (2-qadam: Hisoblash)', 'Подсказка (Шаг 2: Расчёт)', 'Hint (Step 2: Calculation)')
                        : tr(lang, 'Barcha maslahatlar ochildi', 'Все подсказки открыты', 'All hints shown'))}
                  </button>
                </div>
              ` : ''}

              ${hintStep >= 1 ? `
                <div class="mqc-hint-box">
                  <div><strong>💡 1-maslahat:</strong> ${escapeHtml(currentQ.hint1)}</div>
                  ${hintStep >= 2 ? `<div style="margin-top:4px;"><strong>💡 2-maslahat:</strong> ${escapeHtml(currentQ.hint2)}</div>` : ''}
                  <div class="mqc-hint-note">⚠️ ${tr(lang,
                    'Maslahat ishlatilgani uchun bu masala 3/3 seriyaga qo‘shilmaydi (hisob o‘zgarmaydi).',
                    'Так как использована подсказка, эта задача не засчитывается в серию 3/3.',
                    'Since a hint was used, this problem will not increment the 3/3 streak.'
                  )}</div>
                </div>
              ` : ''}

              ${answered ? `
                <div class="mqc-feedback ${isCorrectAnswer ? 'fb-ok' : 'fb-err'}">
                  <div class="fb-head">
                    ${isCorrectAnswer
                      ? (hintUsed
                        ? tr(lang, '✅ To‘g‘ri! (Maslahat ishlatilgani sababli seriya o‘zgarmadi: ' + streak + '/3)', '✅ Верно! (Из-за подсказки серия не изменилась: ' + streak + '/3)', '✅ Correct! (Streak unchanged due to hint: ' + streak + '/3)')
                        : tr(lang, '✅ Barakalla! Seriya: ' + streak + '/3', '✅ Отлично! Серия: ' + streak + '/3', '✅ Great job! Streak: ' + streak + '/3'))
                      : tr(lang, '❌ Xato javob! Seriya 0/3 ga tushirildi. Yechimni o‘rganing:', '❌ Неверно! Серия сброшена на 0/3. Изучите решение:', '❌ Incorrect! Streak reset to 0/3. Review the solution:')}
                  </div>
                  <div class="fb-solution">${stepsHtml(currentQ.fullSolution, lang)}</div>
                  <div class="mx-slot" id="mxSlot"></div>
                  <button type="button" id="btnNextProblem" class="masala-primary-btn" style="margin-top:8px;">
                    ${streak >= 3
                      ? tr(lang, '🏆 Bosqichni yakunlash', '🏆 Завершить этап', '🏆 Complete Stage')
                      : tr(lang, 'Keyingi masala →', 'Следующая задача →', 'Next Problem →')}
                  </button>
                </div>
              ` : ''}
            </div>
          </div>
        `;

        if (answered && window.MASALA_EXPLAIN) window.MASALA_EXPLAIN.mount(document.getElementById('mxSlot'), { domain: 'dnk', stageId: stage.id, formula: stage.formula, q: currentQ });
        document.getElementById('btnBackMasalaHub').addEventListener('click', renderHub);
        document.getElementById('btnShowSampleAgain').addEventListener('click', () => {
          phase = 'sample';
          renderStageView();
        });

        const btnHint = document.getElementById('btnUseHint');
        if (btnHint) {
          btnHint.addEventListener('click', () => {
            if (hintStep < 2) {
              hintStep++;
              renderStageView();
            }
          });
        }

        container.querySelectorAll('[data-opt-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (answered) return;
            chosenIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
            answered = true;
            totalAttempts++;
            if (chosenIdx === currentQ.correctIndex) {
              if (!hintUsed) {
                streak++;
              }
            } else {
              errorCount++;
              streak = 0;
            }
            renderStageView();
          });
        });

        const btnNext = document.getElementById('btnNextProblem');
        if (btnNext) {
          btnNext.addEventListener('click', () => {
            if (streak >= 3) {
              phase = 'completed';
              renderStageView();
            } else {
              nextProblem();
            }
          });
        }
      }

      renderStageView();
    }

    // ==================== 6. DARAJA YAKUNI (5 MASALA) VA 10-DARAJA IMTIHONI (30 MASALA) ====================
    function startLevelConsolidation(levelNum) {
      const lvlObj = bank.levels.find((l) => l.level === levelNum);
      if (!lvlObj) return;
      const questions = [];
      // v8.9: darajada bosqichlar ko'payganligi uchun 5 ta savol turli bosqichlardan tasodifiy tanlanadi
      const pool = lvlObj.stages.slice();
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      for (let i = 0; i < 5; i++) {
        const st = pool[i % pool.length];
        const q = st.generate(lang);
        questions.push({
          index: i + 1,
          stageId: st.id,
          level: levelNum,
          stageTitle: st.title[lang] || st.title.uz,
          ...q
        });
      }
      runAssessmentSession({
        mode: 'level',
        levelNum,
        title: `${levelNum}-daraja yakuniy sinovi (5 ta aralash masala)`,
        questions,
        timeLimitSec: 0,
        passMin: 4
      });
    }

    function startLevel10ExamSession() {
      const questions = bank.generateLevel10Exam(lang);
      runAssessmentSession({
        mode: 'exam10',
        levelNum: 10,
        title: tr(lang, '10-daraja: Yakuniy sinov imtihoni (30 ta savol)', 'Уровень 10: Итоговый экзамен (30 вопросов)', 'Level 10: Final Certification Exam (30 Questions)'),
        questions,
        timeLimitSec: 45 * 60,
        passMin: 25
      });
    }

    function runAssessmentSession(cfg) {
      clearActiveTimer();
      let qIndex = 0;
      let correctCount = 0;
      let errorsCount = 0;
      let selectedIdx = -1;
      let locked = false;
      const wrongStageIds = [];
      const startTime = Date.now();
      let remainingSec = cfg.timeLimitSec;

      if (cfg.timeLimitSec > 0) {
        activeTimer = setInterval(() => {
          remainingSec--;
          const timerEl = document.getElementById('examCountdownVal');
          if (timerEl) timerEl.textContent = formatDuration(remainingSec);
          if (remainingSec <= 0) {
            clearActiveTimer();
            finishAssessment();
          }
        }, 1000);
      }

      function renderQuestion() {
        const q = cfg.questions[qIndex];
        const letters = ['A', 'B', 'C', 'D'];
        const optionsHtml = q.options.map((opt, idx) => {
          let cls = 'masala-opt-btn';
          if (locked) {
            if (idx === q.correctIndex) cls += ' correct';
            else if (idx === selectedIdx) cls += ' wrong';
          }
          return `
            <button type="button" class="${cls}" data-exam-opt="${idx}" ${locked ? 'disabled' : ''}>
              <span class="opt-letter">${letters[idx]}</span>
              <span class="opt-text">${escapeHtml(opt)}</span>
            </button>
          `;
        }).join('');

        container.innerHTML = `
          <div class="masala-session-wrap">
            <div class="masala-session-top">
              <button type="button" id="btnAbortExam" class="game-mini-btn secondary">← ${tr(lang, 'Bekor qilish', 'Отмена', 'Cancel')}</button>
              <span class="ghc-badge">${qIndex + 1} / ${cfg.questions.length}</span>
              ${cfg.timeLimitSec > 0 ? `<span class="exam-timer-pill">⏱ <strong id="examCountdownVal">${formatDuration(remainingSec)}</strong></span>` : ''}
            </div>

            <div class="card-panel masala-quiz-card">
              <div class="mqc-meta">
                <span>${escapeHtml(cfg.title)}</span>
                <span>✅ ${correctCount} | ❌ ${errorsCount}</span>
              </div>
              <div class="mqc-problem">${escapeHtml(q.problemText)}</div>
              <div class="mqc-options">${optionsHtml}</div>

              ${locked ? `
                <div class="mqc-feedback ${selectedIdx === q.correctIndex ? 'fb-ok' : 'fb-err'}">
                  <div class="fb-head">
                    ${selectedIdx === q.correctIndex
                      ? tr(lang, '✅ To‘g‘ri javob!', '✅ Правильный ответ!', '✅ Correct!')
                      : tr(lang, `❌ Xato! (${q.stageId}-bosqich mavzusi)`, `❌ Неверно! (Тема этапа ${q.stageId})`, `❌ Incorrect! (Topic: Stage ${q.stageId})`)}
                  </div>
                  <div class="fb-solution">${stepsHtml(q.fullSolution, lang)}</div>
                  <div class="mx-slot" id="mxSlot"></div>
                  <button type="button" id="btnExamNext" class="masala-primary-btn" style="margin-top:8px;">
                    ${qIndex + 1 < cfg.questions.length
                      ? tr(lang, 'Keyingi savol →', 'Следующий вопрос →', 'Next Question →')
                      : tr(lang, '📋 Yakuniy hisobotni ko‘rish', '📋 Показать итоговый отчёт', '📋 View Final Report')}
                  </button>
                </div>
              ` : ''}
            </div>
          </div>
        `;

        if (locked && window.MASALA_EXPLAIN) window.MASALA_EXPLAIN.mount(document.getElementById('mxSlot'), { domain: 'dnk', stageId: q.stageId, q: q });
        document.getElementById('btnAbortExam').addEventListener('click', () => {
          clearActiveTimer();
          renderHub();
        });

        container.querySelectorAll('[data-exam-opt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (locked) return;
            selectedIdx = parseInt(btn.getAttribute('data-exam-opt'), 10);
            locked = true;
            if (selectedIdx === q.correctIndex) {
              correctCount++;
            } else {
              errorsCount++;
              if (!wrongStageIds.includes(q.stageId)) wrongStageIds.push(q.stageId);
            }
            renderQuestion();
          });
        });

        const btnNext = document.getElementById('btnExamNext');
        if (btnNext) {
          btnNext.addEventListener('click', () => {
            if (qIndex + 1 < cfg.questions.length) {
              qIndex++;
              selectedIdx = -1;
              locked = false;
              renderQuestion();
            } else {
              clearActiveTimer();
              finishAssessment();
            }
          });
        }
      }

      function finishAssessment() {
        const elapsedSec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
        const timeStr = formatDuration(elapsedSec);
        const totalCount = cfg.questions.length;
        const passed = correctCount >= cfg.passMin;

        if (passed) {
          progress.completedLevels[cfg.levelNum] = {
            doneAt: Date.now(),
            score: `${correctCount}/${totalCount}`,
            time: timeStr
          };
          saveProgress(progress);
        }

        const studentName = (student.name || '').trim() || tr(lang, 'O‘quvchi', 'Ученик', 'Student');
        const studentClass = (student.sClass || '').trim() || '-';
        const verifyCode = computeVerificationCode({
          studentName,
          studentClass,
          level: cfg.levelNum,
          correctCount,
          totalCount,
          errorsCount,
          timeStr
        });

        const pctScore = Math.round((correctCount / totalCount) * 1000) / 10;
        const recommendation = wrongStageIds.length
          ? tr(lang,
              `Tavsiya: ${wrongStageIds.map((id) => id + '-bosqich').join(', ')} mavzularini takrorlang.`,
              `Рекомендация: повторите этапы ${wrongStageIds.join(', ')}.`,
              `Recommendation: review stages ${wrongStageIds.join(', ')}.`
            )
          : tr(lang, 'A’lo natija! Barcha bosqichlar bo‘yicha bilimlar mustahkam.', 'Отличный результат! Все темы усвоены.', 'Excellent result! All topics mastered.');

        const reportText = [
          '🧬 BIOHELIX — MASALA YECHISH HISOBOTI',
          `👤 O‘quvchi: ${studentName}`,
          `🏫 Sinf: ${studentClass}`,
          `📊 Daraja: ${cfg.levelNum}-daraja`,
          `✅ Natija: ${correctCount}/${totalCount} (${pctScore}%)`,
          `❌ Xatolar: ${errorsCount} ta`,
          `⏱ Vaqt: ${timeStr}`,
          `🔐 Nazorat kodi: ${verifyCode}`
        ].join('\n');

        container.innerHTML = `
          <div class="masala-session-wrap">
            <div class="card-panel masala-report-card">
              <div class="mrc-badge ${passed ? 'pass' : 'retry'}">
                ${passed
                  ? tr(lang, '🏆 MUVAFFAQIYATLI O‘TDI', '🏆 УСПЕШНО ПРОЙДЕНО', '🏆 PASSED')
                  : tr(lang, '📘 QAYTA MASHQ TAVSIYA ETILADI', '📘 РЕКОМЕНДУЕТСЯ ПОВТОРИТЬ', '📘 PRACTICE RECOMMENDED')}
              </div>

              <h3 class="mrc-title">${escapeHtml(cfg.title)}</h3>
              <p class="mrc-rec">${escapeHtml(recommendation)}</p>

              <!-- Rasmiy hisobot bloki -->
              <pre id="masalaReportTextBox" class="masala-report-box">${escapeHtml(reportText)}</pre>

              <!-- Bir bosishda nusxalash tugmasi (Web + Android WebView zaxira usuli) -->
              <button type="button" id="btnCopyMasalaReport" class="masala-copy-btn">
                📋 ${tr(lang, 'Hisobotni nusxalash', 'Скопировать отчёт', 'Copy Report')}
              </button>
              <div id="copyReportToast" class="masala-copy-toast hidden">
                ✅ ${tr(lang, 'Hisobot nusxalandi! Endi Telegram yoki SMS orqali o‘qituvchingizga yuboring.', 'Отчёт скопирован! Отправьте его учителю через Telegram или SMS.', 'Report copied! Paste and send it to your teacher via Telegram or SMS.')}
              </div>

              <div style="display:flex; gap:8px; margin-top:12px;">
                <button type="button" id="btnRetryAssessment" class="game-mini-btn secondary" style="flex:1;">
                  🔄 ${tr(lang, 'Qayta topshirish', 'Пройти заново', 'Retry')}
                </button>
                <button type="button" id="btnFinishToHub" class="masala-primary-btn" style="flex:1;">
                  ← ${tr(lang, 'Bo‘limga qaytish', 'В раздел', 'Back to Levels')}
                </button>
              </div>
            </div>
          </div>
        `;

        const btnCopy = document.getElementById('btnCopyMasalaReport');
        const toast = document.getElementById('copyReportToast');
        if (btnCopy) {
          btnCopy.addEventListener('click', () => {
            copyTextUniversal(reportText, (ok) => {
              if (ok) {
                btnCopy.textContent = `✅ ${tr(lang, 'Nusxalandi!', 'Скопировано!', 'Copied!')}`;
                btnCopy.classList.add('copied');
                if (toast) toast.classList.remove('hidden');
                setTimeout(() => {
                  btnCopy.textContent = `📋 ${tr(lang, 'Hisobotni nusxalash', 'Скопировать отчёт', 'Copy Report')}`;
                  btnCopy.classList.remove('copied');
                }, 2500);
              }
            });
          });
        }

        document.getElementById('btnRetryAssessment').addEventListener('click', () => {
          if (cfg.mode === 'exam10') startLevel10ExamSession();
          else startLevelConsolidation(cfg.levelNum);
        });
        document.getElementById('btnFinishToHub').addEventListener('click', renderHub);
      }

      renderQuestion();
    }

    // ==================== 7. O'QITUVCHI UCHUN NAZORAT KODINI OFLAYN TEKSHIRISH ====================
    function renderVerifierHtml(lang) {
      return `
        <div class="masala-verify-panel">
          <p class="mvp-desc">
            ${tr(lang,
              'O‘quvchi Telegram yoki SMS orqali yuborgan hisobot matnini pastga joylashtiring (avtomatik to‘ldiriladi) yoki maydonlarni qo‘lda kiriting:',
              'Вставьте текст отчёта ученика из Telegram/SMS ниже (заполнится автоматически) или введите данные вручную:',
              'Paste the student’s Telegram/SMS report text below (auto-fills fields) or enter values manually:'
            )}
          </p>

          <textarea id="txtPasteFullReport" class="masala-textarea" rows="4"
            placeholder="${tr(lang, 'Hisobot matnini shu yerga joylashtiring (Ctrl+V / Paste)...', 'Вставьте текст отчёта сюда...', 'Paste full report text here...')}"></textarea>

          <div class="mvp-grid">
            <div>
              <label class="mvp-lbl">${tr(lang, 'O‘quvchi ismi', 'Имя ученика', 'Student Name')}</label>
              <input type="text" id="verName" class="masala-input" placeholder="Aliyev Vali" />
            </div>
            <div>
              <label class="mvp-lbl">${tr(lang, 'Sinf', 'Класс', 'Class')}</label>
              <input type="text" id="verClass" class="masala-input" placeholder="10-A" />
            </div>
            <div>
              <label class="mvp-lbl">${tr(lang, 'Daraja (1–10)', 'Уровень (1–10)', 'Level (1–10)')}</label>
              <input type="number" id="verLevel" class="masala-input" min="1" max="999" placeholder="1" />
            </div>
            <div>
              <label class="mvp-lbl">${tr(lang, 'To‘g‘ri javoblar', 'Верных ответов', 'Correct')}</label>
              <input type="number" id="verCorrect" class="masala-input" min="0" max="30" placeholder="5" />
            </div>
            <div>
              <label class="mvp-lbl">${tr(lang, 'Jami savollar', 'Всего вопросов', 'Total')}</label>
              <input type="number" id="verTotal" class="masala-input" min="1" max="30" placeholder="5" />
            </div>
            <div>
              <label class="mvp-lbl">${tr(lang, 'Xatolar soni', 'Ошибок', 'Errors')}</label>
              <input type="number" id="verErrors" class="masala-input" min="0" max="99" placeholder="0" />
            </div>
            <div>
              <label class="mvp-lbl">${tr(lang, 'Vaqt (mm:ss)', 'Время (мм:сс)', 'Time (mm:ss)')}</label>
              <input type="text" id="verTime" class="masala-input" placeholder="02:15" />
            </div>
            <div>
              <label class="mvp-lbl">${tr(lang, 'Nazorat kodi', 'Контрольный код', 'Control Code')}</label>
              <input type="text" id="verCode" class="masala-input" placeholder="K7M2-9QXA" style="text-transform:uppercase; font-weight:800;" />
            </div>
          </div>

          <button type="button" id="btnRunVerifyCode" class="masala-primary-btn" style="margin-top:8px;">
            🔍 ${tr(lang, 'Kod haqiqiyligini tekshirish', 'Проверить подлинность кода', 'Verify Code Authenticity')}
          </button>

          <div id="verResultBanner" class="mvp-result hidden"></div>
        </div>
      `;
    }

    function parseReportTextIntoInputs(rawText) {
      const text = String(rawText || '');
      const nameM = text.match(/O[‘'ʻ`]quvchi:\s*(.+)/i);
      const classM = text.match(/Sinf:\s*(.+)/i);
      const lvlM = text.match(/Daraja:\s*(\d+)/i);
      const resM = text.match(/Natija:\s*(\d+)\s*\/\s*(\d+)/i);
      const errM = text.match(/Xatolar:\s*(\d+)/i);
      const timeM = text.match(/Vaqt:\s*([0-9]{1,3}:[0-9]{2})/i);
      const codeM = text.match(/Nazorat kodi:\s*([A-Z0-9]{4}-[A-Z0-9]{4})/i);

      if (nameM) document.getElementById('verName').value = nameM[1].trim();
      if (classM) document.getElementById('verClass').value = classM[1].trim();
      if (lvlM) document.getElementById('verLevel').value = lvlM[1].trim();
      if (resM) {
        document.getElementById('verCorrect').value = resM[1].trim();
        document.getElementById('verTotal').value = resM[2].trim();
      }
      if (errM) document.getElementById('verErrors').value = errM[1].trim();
      if (timeM) document.getElementById('verTime').value = timeM[1].trim();
      if (codeM) document.getElementById('verCode').value = codeM[1].trim().toUpperCase();
    }

    function bindVerifierEvents(lang) {
      const pasteBox = document.getElementById('txtPasteFullReport');
      const btnCheck = document.getElementById('btnRunVerifyCode');
      const resBox = document.getElementById('verResultBanner');

      if (pasteBox) {
        pasteBox.addEventListener('input', () => {
          parseReportTextIntoInputs(pasteBox.value);
        });
      }

      if (btnCheck) {
        btnCheck.addEventListener('click', () => {
          const studentName = document.getElementById('verName').value.trim();
          const studentClass = document.getElementById('verClass').value.trim() || '-';
          const level = parseInt(document.getElementById('verLevel').value, 10);
          const correctCount = parseInt(document.getElementById('verCorrect').value, 10);
          const totalCount = parseInt(document.getElementById('verTotal').value, 10);
          const errorsCount = parseInt(document.getElementById('verErrors').value, 10) || 0;
          const timeStr = document.getElementById('verTime').value.trim();
          const enteredCode = document.getElementById('verCode').value.trim().toUpperCase();

          resBox.classList.remove('hidden', 'valid', 'invalid');

          if (!studentName || !level || isNaN(correctCount) || !totalCount || !timeStr || !enteredCode) {
            resBox.classList.add('invalid');
            resBox.innerHTML = `⚠️ ${tr(lang,
              'Iltimos, barcha maydonlarni to‘ldiring yoki hisobot matnini to‘liq joylashtiring.',
              'Пожалуйста, заполните все поля или вставьте полный текст отчёта.',
              'Please fill in all fields or paste the full report text.'
            )}`;
            return;
          }

          const expectedCode = computeVerificationCode({
            studentName,
            studentClass,
            level,
            correctCount,
            totalCount,
            errorsCount,
            timeStr
          });

          if (enteredCode === expectedCode) {
            resBox.classList.add('valid');
            resBox.innerHTML = `
              <strong>✅ ${tr(lang, 'HAQIQIY HISOBOT — Nazorat kodi tasdiqlandi!', 'ПОДЛИННЫЙ ОТЧЁТ — Контрольный код подтверждён!', 'AUTHENTIC REPORT — Control code verified!')}</strong>
              <div style="font-size:12px; margin-top:4px;">
                ${escapeHtml(studentName)} (${escapeHtml(studentClass)}) • ${level}-daraja • ${correctCount}/${totalCount} • ${escapeHtml(timeStr)} • Kod: <code>${expectedCode}</code>
              </div>
            `;
          } else {
            resBox.classList.add('invalid');
            resBox.innerHTML = `
              <strong>❌ ${tr(lang, 'SOXTA YOKI O‘ZGARTIRILGAN HISOBOT!', 'ПОДДЕЛЬНЫЙ ИЛИ ИЗМЕНЁННЫЙ ОТЧЁТ!', 'INVALID OR TAMPERED REPORT!')}</strong>
              <div style="font-size:12px; margin-top:4px;">
                ${tr(lang,
                  'Kiritilgan nazorat kodi hisobot ma’lumotlariga mos kelmadi. Ma’lumotlar tahrirlangan bo‘lishi mumkin.',
                  'Введённый контрольный код не соответствует данным отчёта.',
                  'The entered control code does not match the report parameters.'
                )}
              </div>
            `;
          }
        });
      }
    }

    renderHub();
  };

  // Eksport (testlash va tashqi chaqiruvlar uchun)
  window.BioHelixMasalaVerifier = {
    computeVerificationCode,
    copyTextUniversal
  };
})();
