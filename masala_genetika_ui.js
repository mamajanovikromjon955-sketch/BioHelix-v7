// ============================================================================
// BIOHELIX V9.3.0 — "GENETIKA" INTERFEYSI: rangli tugmalar, bo'sh Pennet katagi,
// genetik qoidaga muvofiq allel kiritish va har bir daraja uchun PNG hisobot.
// ============================================================================
(function () {
  'use strict';
  const C = window.MG_CORE, GEN_BANK = window.MASALA_GENETIKA_BANK, ATF_BANK = window.MASALA_ATF_BANK;
  const W = window;
  let BANK = GEN_BANK;            // joriy yo'nalish banki (Genetika yoki ATF)
  let TRACK = 'gen';              // 'gen' | 'atf'
  if (!C || !GEN_BANK) return;
  const origDNK = window.renderMasalaModule;
  window.renderMasalaDNK = origDNK;

  const PK_GEN = 'biohelix_genetika_progress_v1';   // DNK progressi bilan to'qnashmaydi
  const PK_ATF = 'biohelix_atf_progress_v1';        // ATF progressi alohida saqlanadi
  // V9.7: qo'shimcha yo'nalishlar reestri (ATF + yangi mavzular). Hammasi ATF ko'rinishida, progress alohida.
  const L0 = (u, r, e) => ({ uz: u, ru: r, en: e });
  const EXT = {
    atf:  { bank: () => W.MASALA_ATF_BANK,   pk: PK_ATF, off: 7000,  icon: '🔋', cls: 'atf',  file: 'ATF',         short: 'ATF',         name: L0('Energiya almashinuvi (ATF)', 'Энергетический обмен (АТФ)', 'Energy metabolism (ATP)') },
    mit:  { bank: () => W.MASALA_MITOZ_BANK, pk: 'biohelix_mitoz_progress_v1', off: 8000,  icon: '🔬', cls: 'mit',  file: 'Mitoz_Meyoz', short: 'Mitoz-meyoz', name: L0('Mitoz va meyoz', 'Митоз и мейоз', 'Mitosis & meiosis') },
    foto: { bank: () => W.MASALA_FOTO_BANK,  pk: 'biohelix_foto_progress_v1',  off: 9000,  icon: '🌿', cls: 'foto', file: 'Fotosintez',  short: 'Fotosintez',  name: L0('Fotosintez', 'Фотосинтез', 'Photosynthesis') },
    oziq: { bank: () => W.MASALA_OZIQ_BANK,  pk: 'biohelix_oziq_progress_v1',  off: 10000, icon: '🍎', cls: 'oziq', file: 'Oziq',        short: 'Oziq moddalar', name: L0('Oziq moddalar', 'Питательные вещества', 'Nutrients') },
    eko:  { bank: () => W.MASALA_EKO_BANK,   pk: 'biohelix_eko_progress_v1',   off: 11000, icon: '🌍', cls: 'eko',  file: 'Ekologiya',   short: 'Ekologiya',   name: L0('Ekologiya va ekotizim', 'Экология и экосистема', 'Ecology & ecosystem') }
  };
  const isExt = () => TRACK !== 'gen';
  W.MasalaTrackInfo = { EXT, PK_GEN };   // Hisobotlar moduli uchun
  let PK = PK_GEN;
  const codeOf = (c, l) => (EXT[TRACK] ? EXT[TRACK].off : 0) + c * 100 + l;   // nazorat kodidagi daraja raqami
  const trackName = (lang) => (EXT[TRACK] ? L(lang, EXT[TRACK].name.uz, EXT[TRACK].name.ru, EXT[TRACK].name.en) : L(lang, 'Genetika', 'Генетика', 'Genetics'));
  const SK = 'biohelix_masala_student_v1';          // ism-sinf xotirasi DNK bilan umumiy
  const L = C.L;
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const stepsHtml = (x, lang, skipAnswer) => (window.MASALA_STEPS ? window.MASALA_STEPS.html(x, { lang, skipAnswer }) : esc(Array.isArray(x) ? x.join('\n') : x));
  const dur = (sec) => { const s = Math.max(0, Math.floor(sec)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  let timer = null;
  const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };

  function loadP() {
    try {
      const p = JSON.parse(localStorage.getItem(PK) || '{}');
      return {
        completedStages: p.completedStages || {},
        completedLevels: p.completedLevels || {},
        stageStats: p.stageStats || {}
      };
    } catch (e) {
      return { completedStages: {}, completedLevels: {}, stageStats: {} };
    }
  }
  function saveP(p) { try { localStorage.setItem(PK, JSON.stringify(p)); } catch (e) {} }
  function loadS() { try { const s = JSON.parse(localStorage.getItem(SK) || '{}'); return { name: s.name || '', sClass: s.sClass || '' }; } catch (e) { return { name: '', sClass: '' }; } }
  function saveS(s) { try { localStorage.setItem(SK, JSON.stringify(s)); } catch (e) {} }

  function recordStageStat(stageId, need, delta) {
    const p = loadP();
    const cur = p.stageStats[stageId] || { attempts: 0, correct: 0, errors: 0, bestStreak: 0, need: need || 3, completed: false, timeSec: 0, lastUpdated: 0 };
    cur.attempts += (delta.attempts || 0);
    cur.correct += (delta.correct || 0);
    cur.errors += (delta.errors || 0);
    cur.timeSec += (delta.timeSec || 0);
    cur.need = need || cur.need || 3;
    if (typeof delta.streak === 'number' && delta.streak > cur.bestStreak) cur.bestStreak = delta.streak;
    if (delta.completed || p.completedStages[stageId]) {
      cur.completed = true;
      if (cur.bestStreak < cur.need) cur.bestStreak = cur.need;
    }
    cur.lastUpdated = Date.now();
    p.stageStats[stageId] = cur;
    saveP(p);
  }

  const CH_SHORT = {
    1: ['1-bob: Gameta va avlod', '1-я глава: Гаметы и потомство', 'Ch. 1: Gametes & offspring'],
    2: ['2-bob: Qon guruhlari', '2-я глава: Группы крови', 'Ch. 2: Blood groups'],
    3: ['3-bob: Genlar ta’siri (3.5–3.6)', '3-я глава: Взаимодействие (3.5–3.6)', 'Ch. 3: Gene interaction (3.5–3.6)'],
    4: ['4-bob: Krossingover & Xarita', '4-я глава: Кроссинговер и карта', 'Ch. 4: Crossing over & map'],
    5: ['5-bob: Populyatsiya genetikasi', '5-я глава: Генетика популяций', 'Ch. 5: Population genetics'],
    6: ['6-bob: Ko‘p allellik, ZW, 3n', '6-я глава: Аллелизм, ZW, 3n', 'Ch. 6: Alleles, ZW, 3n'],
    7: ['7-bob: Tibbiy genetika', '7-я глава: Медицинская генетика', 'Ch. 7: Medical genetics']
  };
  const chShortLabel = (chId, lang) => {
    if (isExt()) { const c = BANK.chapters[chId - 1]; return c ? (c.title[lang] || c.title.uz) : (chId + '-bob'); }
    const arr = CH_SHORT[chId];
    return arr ? L(lang, arr[0], arr[1], arr[2]) : (chId + '-bob');
  };
  const levelLabel = (lvl, lang) => L(lang, lvl + '-daraja', lvl + '-й уровень', 'Level ' + lvl);
  const stageLabel = (num, lang) => L(lang, num + '-bosqich', num + '-й этап', 'Stage ' + num);

  // ==================== 1. YO'NALISH TANLASH ====================
  window.renderMasalaModule = function (container, lang) {
    stopTimer();
    if (window.BioHelixMasalaStop) { try { window.BioHelixMasalaStop(); } catch (e) {} }
    showChooser(container, lang);
  };

  function showChooser(container, lang) {
    container.innerHTML = `
      <div class="masala-hub">
        <div class="card-panel masala-hero-card">
          <h3 class="mhc-title">🎓 ${L(lang, 'Masala yechishni o‘rganish', 'Обучение решению задач', 'Problem-Solving Trainer')}</h3>
          <p class="mhc-sub">${L(lang, 'Yo‘nalishni tanlang:', 'Выберите направление:', 'Choose a track:')}</p>
        </div>
        <div class="mg-track-row">
          <button type="button" class="mg-track-btn mg-track-dnk" id="mgGoDnk">
            <span class="mg-track-ic">🧬</span>
            <span class="mg-track-txt">${L(lang, 'DNK, RNK va Oqsil', 'ДНК, РНК и Белок', 'DNA, RNA & Protein')}</span>
          </button>
          <button type="button" class="mg-track-btn mg-track-gen" id="mgGoGen">
            <span class="mg-track-ic">🧪</span>
            <span class="mg-track-txt">${L(lang, 'Genetika', 'Генетика', 'Genetics')}</span>
          </button>
          ${Object.keys(EXT).filter((k) => EXT[k].bank()).map((k) => `<button type="button" class="mg-track-btn mg-track-atf mg-track-${EXT[k].cls}" id="mgGo_${k}">
            <span class="mg-track-ic">${EXT[k].icon}</span>
            <span class="mg-track-txt">${L(lang, EXT[k].name.uz, EXT[k].name.ru, EXT[k].name.en)}</span>
          </button>`).join('')}
          <button type="button" class="mg-track-btn mg-track-yozma" id="mgGoYozma">
            <span class="mg-track-ic">📝</span>
            <span class="mg-track-txt">${L(lang, 'Milliy sertifikat: yozma ish', 'Нац. сертификат: письменная часть', 'National certificate: written part')}</span>
          </button>
          <button type="button" class="mg-track-btn mg-track-report" id="mgGoReport">
            <span class="mg-track-ic">📑</span>
            <span class="mg-track-txt">${L(lang, 'Hisobotlar (JPG)', 'Отчёты (JPG)', 'Reports (JPG)')}</span>
          </button>
        </div>
      </div>`;
    document.getElementById('mgGoDnk').addEventListener('click', () => openTrack(container, lang, 'dnk'));
    document.getElementById('mgGoGen').addEventListener('click', () => openTrack(container, lang, 'gen'));
    const goYz = document.getElementById('mgGoYozma'); if (goYz) goYz.addEventListener('click', () => { if (W.MasalaYozma) W.MasalaYozma.open(container, lang, () => showChooser(container, lang)); });
    const goRep = document.getElementById('mgGoReport'); if (goRep) goRep.addEventListener('click', () => { if (W.MasalaReport) W.MasalaReport.open(container, lang, () => showChooser(container, lang)); });
    Object.keys(EXT).forEach((k) => { const b = document.getElementById('mgGo_' + k); if (b) b.addEventListener('click', () => openTrack(container, lang, k)); });
  }

  function openTrack(container, lang, which) {
    stopTimer();
    container.innerHTML = `<div class="mg-bar"><button type="button" class="game-mini-btn secondary" id="mgBackTracks">← ${L(lang, 'Yo‘nalishlar', 'Направления', 'Tracks')}</button></div><div id="mgTrackBody"></div>`;
    const body = document.getElementById('mgTrackBody');
    document.getElementById('mgBackTracks').addEventListener('click', () => { stopTimer(); if (window.BioHelixMasalaStop) { try { window.BioHelixMasalaStop(); } catch (e) {} } showChooser(container, lang); });
    if (which === 'dnk') { if (typeof origDNK === 'function') origDNK(body, lang); } else { TRACK = which; BANK = EXT[which] ? EXT[which].bank() : GEN_BANK; PK = EXT[which] ? EXT[which].pk : PK_GEN; genHub(body, lang); }
  }

  // ==================== 2. GENETIKA MARKAZI (bob -> daraja -> bosqich) ====================
  function genHub(body, lang, st0) {
    stopTimer();
    const progress = loadP(); const student = loadS();
    const state = st0 || { ch: 1, lv: '1.1' };
    const done = (id) => Boolean(progress.completedStages[id]);
    const lvDone = (lv) => lv.stages.every((s) => done(s.id));
    function stageUnlocked(ch, lv, idx) {
      if (idx > 0) return done(lv.stages[idx - 1].id);
      if (lv.level === 1) return true;
      return lvDone(ch.levels[lv.level - 2]);
    }
    const chPct = (ch) => { let t = 0, d = 0; ch.levels.forEach((lv) => lv.stages.forEach((s) => { t++; if (done(s.id)) d++; })); return [d, t]; };
    const total = BANK.allStages.length, doneAll = BANK.allStages.filter((s) => done(s.id)).length;

    const chHtml = BANK.chapters.map((ch) => {
      const [d, t] = chPct(ch); const open = state.ch === ch.id;
      const lvHtml = ch.levels.map((lv) => {
        const key = ch.id + '.' + lv.level; const lopen = state.lv === key; const ld = lv.stages.filter((s) => done(s.id)).length;
        const stages = lv.stages.map((s, i) => {
          const dn = done(s.id), un = stageUnlocked(ch, lv, i);
          const cls = dn ? 'mg-st-done' : (un ? 'mg-st-open' : 'mg-st-lock');
          return `<button type="button" class="mg-stage-btn ${cls}" data-gstage="${s.id}" ${un ? '' : 'data-locked="1"'}>
            <span class="mg-st-label">${esc(stageLabel(i + 1, lang))}${isExt() ? `<small class="mg-st-sub">${esc(s.title[lang] || s.title.uz)}</small>` : ''}</span>
            <span class="mg-st-ic">${dn ? '✅' : (un ? '▶' : '🔒')}</span>
          </button>`;
        }).join('');
        return `<div class="masala-level-card ${lvDone(lv) ? 'lvl-done' : ''}" style="margin:8px 0">
          <button type="button" class="mg-lvl-btn mg-lvl-c${((lv.level - 1) % 4) + 1} ${lvDone(lv) ? 'is-done' : ''}" data-glv="${key}">
            <span class="mg-lvl-left">
              <span class="mg-lvl-badge">${lv.level}</span>
              <span class="mg-lvl-title">${esc(levelLabel(lv.level, lang))}${isExt() ? `<small class="mg-lvl-sub">${esc(lv.title[lang] || lv.title.uz)}</small>` : ''}</span>
            </span>
            <span class="mg-lvl-right">
              <span class="mg-lvl-pill">${ld}/${lv.stages.length}</span>
              <span class="mg-lvl-arrow">${lopen ? '▲' : '▼'}</span>
            </span>
          </button>
          ${lopen ? `<div class="masala-level-body">
            <div class="mg-stage-grid ${isExt() ? 'mg-stage-grid-sub' : ''}">${stages}</div>
            <div class="mg-lvl-actions">
              <button type="button" class="mg-lvl-report-btn" data-greport="${ch.id}.${lv.level}">🖼️ ${esc(L(lang, lv.level + '-daraja hisoboti (PNG)', 'Отчёт уровня ' + lv.level + ' (PNG)', 'Level ' + lv.level + ' Report (PNG)'))}</button>
              <button type="button" class="masala-consolidate-btn" data-gwrap="${ch.id}.${lv.level}">🎯 ${esc(L(lang, lv.level + '-daraja yakuniy sinovi (5 ta savol)', 'Итоговый тест уровня ' + lv.level + ' (5 вопросов)', 'Level ' + lv.level + ' final test (5 questions)'))}</button>
            </div>
          </div>` : ''}
        </div>`;
      }).join('');
      const allDone = ch.levels.every(lvDone);
      const isG1 = TRACK === 'gen' && ch.id === 1;
      const examCfg = isG1 ? { n: 30, min: 45, pass: 25, code: 110 } : { n: 15, min: 20, pass: 12, code: codeOf(ch.id, 10) };
      const exam = `<div class="masala-level-card masala-exam-card" style="margin:8px 0"><div class="masala-exam-inner"><div>
        <span class="ghc-badge">${isG1 ? '10-DARAJA • IMTIHON' : L(lang, ch.id + '-BOB • YAKUNIY SINOV', 'ГЛАВА ' + ch.id + ' • ИТОГ', 'CHAPTER ' + ch.id + ' • FINAL')}</span>
        <h4 class="mex-title">🏅 ${L(lang, examCfg.n + ' ta aralash savol', examCfg.n + ' смешанных вопросов', examCfg.n + ' mixed questions')}</h4>
        <p class="mex-sub">${L(lang, 'Vaqt: ' + examCfg.min + ' daqiqa • O‘tish: ≥ ' + examCfg.pass + '/' + examCfg.n + (allDone ? '' : ' • Avval barcha bosqichlarni tugating'), 'Время: ' + examCfg.min + ' мин • Порог: ≥ ' + examCfg.pass + '/' + examCfg.n, 'Time: ' + examCfg.min + ' min • Pass: ≥ ' + examCfg.pass + '/' + examCfg.n)}</p></div>
        <button type="button" class="masala-exam-start-btn" data-gexam="${ch.id}" ${allDone ? '' : 'data-locked="1" style="opacity:.55"'}>🚀 ${L(lang, 'Boshlash', 'Начать', 'Start')}</button></div></div>`;
      return `<div class="masala-level-card ${allDone ? 'lvl-done' : ''}">
        <button type="button" class="mg-ch-btn mg-ch-c${ch.id}" data-gch="${ch.id}">
          <span class="mg-ch-title">${esc(chShortLabel(ch.id, lang))}</span>
          <span class="mg-ch-right">
            <span class="mg-ch-pill">${d}/${t}</span>
            <span class="mg-ch-arrow">${open ? '▲' : '▼'}</span>
          </span>
        </button>
        ${open ? `<div class="masala-level-body">${lvHtml}${exam}</div>` : ''}
      </div>`;
    }).join('');

    body.innerHTML = `<div class="masala-hub"><div class="card-panel masala-hero-card">
      <div class="mhc-top"><div><h3 class="mhc-title">${EXT[TRACK] ? EXT[TRACK].icon : '🧪'} ${trackName(lang)}</h3>
      <p class="mhc-sub">${isExt() ? L(lang, 'Har bir bosqichda ketma-ket 3 ta to‘g‘ri javob kerak. Oddiydan murakkabga qarab boring.', 'В каждом этапе нужно 3 верных ответа подряд. Идите от простого к сложному.', 'Each stage needs 3 correct answers in a row. Go from easy to hard.') : L(lang, 'Gameta: ketma-ket 3 ta, Pennet katagi: ketma-ket 2 ta to‘g‘ri javob.', 'Гаметы: 3 подряд, решётка Пеннета: 2 подряд.', 'Gametes: 3 in a row, Punnett square: 2 in a row.')}</p></div>
      <span class="mhc-pct-badge">${doneAll}/${total}</span></div>
      <div class="masala-progress-bar"><div class="masala-progress-fill" style="width:${Math.round(doneAll / total * 100)}%"></div></div>
      <div class="masala-student-row"><input type="text" id="mgName" class="masala-input" placeholder="${L(lang, 'O‘quvchi F.I.Sh (hisobot uchun)', 'Ф.И.О. ученика', 'Student full name')}" value="${esc(student.name)}"/>
      <input type="text" id="mgClass" class="masala-input masala-input-sm" placeholder="${L(lang, 'Sinf (10-A)', 'Класс (10-А)', 'Class (10-A)')}" value="${esc(student.sClass)}"/></div></div>${chHtml}</div><div id="mgPngModalHost"></div>`;

    const ni = document.getElementById('mgName'), ci = document.getElementById('mgClass');
    ni.addEventListener('input', () => { student.name = ni.value; saveS(student); });
    ci.addEventListener('input', () => { student.sClass = ci.value; saveS(student); });
    body.querySelectorAll('[data-gch]').forEach((b) => b.addEventListener('click', () => { const id = +b.getAttribute('data-gch'); state.ch = state.ch === id ? null : id; genHub(body, lang, state); }));
    body.querySelectorAll('[data-glv]').forEach((b) => b.addEventListener('click', () => { const k = b.getAttribute('data-glv'); state.lv = state.lv === k ? null : k; genHub(body, lang, state); }));
    body.querySelectorAll('[data-gstage]').forEach((b) => b.addEventListener('click', () => {
      if (b.getAttribute('data-locked') === '1') { alert(L(lang, 'Avval oldingi bosqich/darajani yakunlang!', 'Сначала завершите предыдущий этап/уровень!', 'Finish the previous stage/level first!')); return; }
      runStage(body, lang, b.getAttribute('data-gstage'), state);
    }));
    body.querySelectorAll('[data-greport]').forEach((b) => b.addEventListener('click', () => {
      const [c, l] = b.getAttribute('data-greport').split('.').map(Number);
      generateLevelPngReport(body.querySelector('#mgPngModalHost'), c, l, lang);
    }));
    body.querySelectorAll('[data-gwrap]').forEach((b) => b.addEventListener('click', () => {
      const [c, l] = b.getAttribute('data-gwrap').split('.').map(Number); const lv = BANK.chapters[c - 1].levels[l - 1];
      const pool = C.shuffle(lv.stages); const qs = [];
      for (let i = 0; i < 5; i++) { const s = pool[i % pool.length]; const sIdx = lv.stages.findIndex((x) => x.id === s.id); qs.push(Object.assign({ index: i + 1, stageId: s.id, stageTitle: stageLabel(sIdx + 1, lang) }, s.examQ(lang))); }
      runAssessment(body, lang, state, { title: L(lang, c + '-bob, ' + l + '-daraja yakuniy sinovi', c + '-я глава, уровень ' + l, 'Chapter ' + c + ', level ' + l + ' final'), qs, sec: 0, pass: 4, code: codeOf(c, l), ch: c, lvl: l });
    }));
    body.querySelectorAll('[data-gexam]').forEach((b) => b.addEventListener('click', () => {
      if (b.getAttribute('data-locked') === '1') { alert(L(lang, 'Avval shu bobning barcha bosqichlarini tugating!', 'Сначала завершите все этапы главы!', 'Complete all stages of this chapter first!')); return; }
      const c = +b.getAttribute('data-gexam');
      const cfg = (TRACK === 'gen' && c === 1) ? { qs: BANK.exam1(lang), sec: 45 * 60, pass: 25, code: 110, lvl: 10 } : { qs: BANK.examChapter(c, lang, 15), sec: 20 * 60, pass: 12, code: codeOf(c, 10), lvl: 10 };
      runAssessment(body, lang, state, Object.assign({ title: (TRACK === 'gen' && c === 1) ? L(lang, '1-bob, 10-daraja: Yakuniy imtihon (30 ta savol)', 'Глава 1, уровень 10: итоговый экзамен (30 вопросов)', 'Chapter 1, level 10: final exam (30 questions)') : L(lang, c + '-bob yakuniy sinovi (15 ta savol)', 'Итог главы ' + c + ' (15 вопросов)', 'Chapter ' + c + ' final (15 questions)'), ch: c }, cfg));
    }));
  }

  // ==================== PNG HISOBOT GENERATORI (HAR BIR DARAJA UCHUN) ====================
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function generateLevelPngReport(host, chId, lvlNum, lang) {
    const ch = BANK.chapters[chId - 1];
    if (!ch) return;
    const lv = ch.levels[lvlNum - 1];
    if (!lv) return;

    const p = loadP();
    const stu = loadS();
    const nm = (stu.name || '').trim() || L(lang, 'O‘quvchi', 'Ученик', 'Student');
    const cl = (stu.sClass || '').trim() || '-';

    let doneStages = 0, totalCorrect = 0, totalAttempts = 0, totalErrors = 0, totalTimeSec = 0;
    const rows = lv.stages.map((st, idx) => {
      const isDone = Boolean(p.completedStages[st.id]);
      const stat = p.stageStats[st.id] || {};
      const doneRec = p.completedStages[st.id] || {};
      const attempts = stat.attempts || (isDone ? st.need : 0);
      const correct = stat.correct || (isDone ? st.need : 0);
      const errors = typeof stat.errors === 'number' ? stat.errors : (typeof doneRec.errors === 'number' ? doneRec.errors : 0);
      let timeSec = stat.timeSec || 0;
      if (!timeSec && doneRec.time) {
        const parts = String(doneRec.time).split(':').map(Number);
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) timeSec = parts[0] * 60 + parts[1];
      }
      if (isDone) doneStages++;
      totalCorrect += correct;
      totalAttempts += attempts;
      totalErrors += errors;
      totalTimeSec += timeSec;
      const streakTxt = isDone
        ? (st.need + '/' + st.need)
        : ((stat.bestStreak || 0) + '/' + st.need);
      return {
        label: stageLabel(idx + 1, lang),
        isDone,
        started: isDone || attempts > 0 || (stat.bestStreak || 0) > 0,
        streakTxt,
        scoreTxt: attempts > 0 ? (correct + '/' + attempts) : '0/0',
        errors,
        timeTxt: dur(timeSec)
      };
    });

    const totalStages = lv.stages.length;
    const pct = totalStages > 0 ? Math.round((doneStages / totalStages) * 100) : 0;
    const timeStr = dur(Math.max(1, totalTimeSec));
    const V = window.BioHelixMasalaVerifier;
    const code = V ? V.computeVerificationCode({
      studentName: nm,
      studentClass: cl,
      level: codeOf(chId, lvlNum),
      correctCount: doneStages,
      totalCount: totalStages,
      errorsCount: totalErrors,
      timeStr: timeStr
    }) : 'BH-' + chId + lvlNum;

    const now = new Date();
    const dateStr = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0') + ' ' +
      String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    // Canvas o'lchamlari (2x Retina aniqlik)
    const W = 960;
    const rowH = 54;
    const H = 540 + rows.length * rowH;
    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // Fon
    ctx.fillStyle = '#F0FDF9';
    ctx.fillRect(0, 0, W, H);

    // Asosiy oq karta
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 24, 24, W - 48, H - 48, 22);
    ctx.fill();
    ctx.strokeStyle = '#A7F3D0';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Yuqori zumrad banner
    const grad = ctx.createLinearGradient(24, 24, W - 24, 146);
    grad.addColorStop(0, '#064E3B');
    grad.addColorStop(1, '#0D9488');
    ctx.fillStyle = grad;
    roundRect(ctx, 24, 24, W - 48, 122, 22);
    ctx.fill();
    ctx.fillRect(24, 110, W - 48, 36);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
    ctx.fillText('🧬 BIOHELIX — DARAJA HISOBOTI', 52, 74);

    ctx.fillStyle = '#A7F3D0';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(L(lang, 'Bo‘lim: ', 'Раздел: ', 'Track: ') + trackName(lang) + ' • ' + chShortLabel(chId, lang) + ' • ' + levelLabel(lvlNum, lang), 52, 112);

    ctx.fillStyle = '#ECFDF5';
    ctx.font = '600 15px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(dateStr, W - 52, 74);
    ctx.textAlign = 'left';

    // O'quvchi va natija ma'lumotlari
    ctx.fillStyle = '#F8FAFC';
    roundRect(ctx, 48, 168, W - 96, 112, 14);
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 19px system-ui, -apple-system, sans-serif';
    ctx.fillText('👤 ' + L(lang, 'O‘quvchi: ', 'Ученик: ', 'Student: ') + nm, 68, 204);
    ctx.fillText('🏫 ' + L(lang, 'Sinf: ', 'Класс: ', 'Class: ') + cl, 560, 204);

    const statusLabel = doneStages === totalStages
      ? L(lang, '✅ To‘liq tugallangan', '✅ Полностью завершён', '✅ Fully completed')
      : (doneStages > 0 || totalAttempts > 0)
        ? L(lang, '⏳ Qisman bajarilgan (jarayonda)', '⏳ Частично выполнено', '⏳ Partially completed')
        : L(lang, '⬜ Hali boshlanmagan', '⬜ Ещё не начат', '⬜ Not started yet');

    ctx.fillStyle = '#065F46';
    ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('📊 ' + L(lang, 'Holat: ', 'Статус: ', 'Status: ') + statusLabel, 68, 248);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0D7A5F';
    ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(doneStages + '/' + totalStages + ' (' + pct + '%)', W - 68, 248);
    ctx.textAlign = 'left';

    // Progress bar
    ctx.fillStyle = '#E2E8F0';
    roundRect(ctx, 48, 296, W - 96, 18, 9);
    ctx.fill();
    if (pct > 0) {
      ctx.fillStyle = pct === 100 ? '#059669' : '#0EA5E9';
      roundRect(ctx, 48, 296, Math.max(18, (W - 96) * (pct / 100)), 18, 9);
      ctx.fill();
    }

    // Bosqichlar jadvali sarlavhasi
    const tblY = 336;
    ctx.fillStyle = '#074E3C';
    roundRect(ctx, 48, tblY, W - 96, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(L(lang, 'Bosqich', 'Этап', 'Stage'), 68, tblY + 28);
    ctx.fillText(L(lang, 'Bajarilish holati', 'Статус', 'Status'), 250, tblY + 28);
    ctx.fillText(L(lang, 'Seriya', 'Серия', 'Streak'), 535, tblY + 28);
    ctx.fillText(L(lang, 'To‘g‘ri', 'Верно', 'Correct'), 655, tblY + 28);
    ctx.fillText(L(lang, 'Xato', 'Ошибки', 'Errors'), 765, tblY + 28);
    ctx.fillText(L(lang, 'Vaqt', 'Время', 'Time'), 845, tblY + 28);

    rows.forEach((r, idx) => {
      const y = tblY + 48 + idx * rowH;
      ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
      ctx.fillRect(48, y, W - 96, rowH);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(48, y + rowH);
      ctx.lineTo(W - 48, y + rowH);
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 17px system-ui, -apple-system, sans-serif';
      ctx.fillText(r.label, 68, y + 34);

      ctx.fillStyle = r.isDone ? '#059669' : (r.started ? '#D97706' : '#64748B');
      ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
      const stTxt = r.isDone
        ? L(lang, '✅ Tugallangan', '✅ Завершён', '✅ Completed')
        : r.started
          ? L(lang, '⏳ Jarayonda', '⏳ В процессе', '⏳ In progress')
          : L(lang, '⬜ Ishlanmagan', '⬜ Не начат', '⬜ Not started');
      ctx.fillText(stTxt, 250, y + 34);

      ctx.fillStyle = '#1E293B';
      ctx.font = '600 16px system-ui, -apple-system, sans-serif';
      ctx.fillText(r.streakTxt, 535, y + 34);
      ctx.fillText(r.scoreTxt, 655, y + 34);
      ctx.fillText(String(r.errors), 765, y + 34);
      ctx.fillText(r.timeTxt, 845, y + 34);
    });

    // Pastki yakuniy xulosa va nazorat kodi
    const footY = tblY + 56 + rows.length * rowH;
    ctx.fillStyle = '#ECFDF5';
    roundRect(ctx, 48, footY, W - 96, 86, 14);
    ctx.fill();
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#064E3B';
    ctx.font = 'bold 17px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      L(lang, 'Jami yechilgan: ', 'Всего решено: ', 'Total solved: ') + totalCorrect + '/' + totalAttempts +
      '   •   ' + L(lang, 'Xatolar: ', 'Ошибок: ', 'Errors: ') + totalErrors +
      '   •   ' + L(lang, 'Umumiy vaqt: ', 'Общее время: ', 'Total time: ') + dur(totalTimeSec),
      68, footY + 34
    );

    ctx.fillStyle = '#047857';
    ctx.font = 'bold 17px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('🔐 ' + L(lang, 'Nazorat kodi: ', 'Код проверки: ', 'Verification code: ') + code, 68, footY + 66);

    const dataUrl = canvas.toDataURL('image/png');
    canvas.width = canvas.height = 0;   // bitmap xotirasini bo‘shatish
    const fileName = 'BioHelix_' + (EXT[TRACK] ? EXT[TRACK].file : 'Genetika') + '_' + chId + 'bob_' + lvlNum + 'daraja.png';

    // Avtomatik PNG yuklab olishga urinish
    try {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {}

    // Ekranda PNG ko'rish, saqlash va ulashish oynasi (WebView va brauzerlar uchun)
    if (!host) return;
    host.innerHTML = `
      <div class="mg-png-backdrop" id="mgPngCloseBg">
        <div class="mg-png-modal" role="dialog" aria-modal="true">
          <div class="mg-png-head">
            <strong>🖼️ ${esc(levelLabel(lvlNum, lang))} — PNG ${L(lang, 'Hisobot', 'Отчёт', 'Report')}</strong>
            <button type="button" class="info-close" id="mgPngClose">✕</button>
          </div>
          <div class="mg-png-body">
            <img src="${dataUrl}" alt="PNG Report" class="mg-png-img" />
          </div>
          <div class="mg-png-actions">
            <a href="${dataUrl}" download="${esc(fileName)}" class="masala-primary-btn mg-png-dl">📥 ${L(lang, 'PNG yuklab olish', 'Скачать PNG', 'Download PNG')}</a>
            <button type="button" class="game-mini-btn secondary" id="mgPngShare">📤 ${L(lang, 'Ulashish', 'Поделиться', 'Share')}</button>
          </div>
        </div>
      </div>`;
    const close = () => { host.innerHTML = ''; };
    host.querySelector('#mgPngClose').addEventListener('click', close);
    host.querySelector('#mgPngCloseBg').addEventListener('click', (e) => { if (e.target.id === 'mgPngCloseBg') close(); });
    host.querySelector('#mgPngShare').addEventListener('click', async () => {
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: fileName });
          return;
        }
      } catch (e) {}
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  }

  // ==================== 3. YORDAMCHI KOMPONENTLAR ====================
  function keypad(keys) { return `<div class="mg-keys">${keys.map((k) => `<button type="button" class="mg-key" data-k="${esc(k)}">${C.html(k)}</button>`).join('')}</div>`; }

  function mcqBlock(mount, q, lang, opt, cb) {
    let answered = false, chosen = -1, hint = 0;
    const letters = ['A', 'B', 'C', 'D'];
    function draw() {
      mount.innerHTML = `<div class="mqc-problem" style="white-space:pre-line">${esc(q.problemText)}</div>
        <div class="mqc-options">${q.options.map((o, i) => `<button type="button" class="masala-opt-btn ${answered ? (i === q.correctIndex ? 'correct' : (i === chosen ? 'wrong' : '')) : ''}" data-o="${i}" ${answered ? 'disabled' : ''}><span class="opt-letter">${letters[i]}</span><span class="opt-text">${esc(o)}</span></button>`).join('')}</div>
        ${!answered && opt.hints ? `<div class="mqc-hint-bar"><button type="button" class="masala-hint-btn" id="mgHint" ${hint >= 2 || !(q.hint1 || q.hint2) ? 'disabled' : ''}>💡 ${L(lang, 'Maslahat', 'Подсказка', 'Hint')} ${hint}/2</button></div>` : ''}
        ${hint >= 1 && !answered ? `<div class="mqc-hint-box"><div>💡 ${esc(q.hint1)}</div>${hint >= 2 && q.hint2 ? `<div style="white-space:pre-line;margin-top:4px">💡 ${esc(q.hint2)}</div>` : ''}<div class="mqc-hint-note">⚠️ ${L(lang, 'Maslahat ishlatilgani uchun bu masala seriyaga qo‘shilmaydi.', 'С подсказкой задача не засчитывается в серию.', 'With a hint this problem does not count toward the streak.')}</div></div>` : ''}
        ${answered ? `<div class="mqc-feedback ${chosen === q.correctIndex ? 'fb-ok' : 'fb-err'}"><div class="fb-head">${chosen === q.correctIndex ? '✅ ' + L(lang, 'To‘g‘ri!', 'Верно!', 'Correct!') : '❌ ' + L(lang, 'Xato! Yechim:', 'Неверно! Решение:', 'Wrong! Solution:')}</div><div class="fb-solution">${stepsHtml(q.fullSolution, lang)}</div></div>` : ''}`;
      const hb = mount.querySelector('#mgHint');
      if (hb) hb.addEventListener('click', () => { if (hint < 2) { hint++; if (opt.onHint) opt.onHint(); draw(); } });
      mount.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => { if (answered) return; chosen = +b.getAttribute('data-o'); answered = true; draw(); cb(chosen === q.correctIndex); }));
    }
    draw();
  }

  // ==================== GAMETA AJRATISH (BO'SH KATAK + QOIDAGA MUVOFIQ TUGMALI KIRITISH) ====================
  function gameteBuilder(mount, spec, lang, onChecked) {
    const need = spec.order.length;
    let slots = [[]], active = 0, finished = false, ruleMsg = '';

    function draw(res) {
      mount.innerHTML = `<div class="mg-geno">${C.htmlStr(spec.genotype)}${spec.linkText ? ` <small>(${esc(spec.linkText)})</small>` : ''}</div>
        <div class="mg-hintline">${L(lang, 'Bo‘sh gameta katagiga bosing va allel tugmalari orqali har juftdan bitta allel (takrorsiz, tartibdan qat’i nazar) kiriting.', 'Нажмите пустую ячейку гаметы и вводите кнопками по одному аллелю из каждой пары (без повторов, в любом порядке).', 'Tap an empty gamete slot and enter one allele per pair via the keys (no duplicates, any order).')}</div>
        <div class="mg-slots">${slots.map((s, i) => `<button type="button" class="mg-slot ${s.length ? '' : 'empty'} ${i === active && !finished ? 'act' : ''} ${res ? res.st[i] || '' : ''}" data-s="${i}">${s.length ? C.htmlStr(s) : ''}</button>`).join('')}</div>
        ${ruleMsg && !finished ? `<div class="mg-msg">${esc(ruleMsg)}</div>` : ''}
        ${res && res.msgs.length ? `<div class="mg-msg">${res.msgs.map(esc).join('<br>')}</div>` : ''}
        ${res && !res.ok ? `<div class="mg-sol">💡 ${esc(spec.solution)}</div>` : ''}
        ${finished ? '' : keypad(spec.keys) + `<div class="mg-ctl"><button type="button" class="game-mini-btn secondary" id="mgBs">⌫</button><button type="button" class="game-mini-btn secondary" id="mgClr">🗑</button><button type="button" class="game-mini-btn secondary" id="mgAdd">➕ ${L(lang, 'Gameta', 'Гамета', 'Gamete')}</button><button type="button" class="masala-primary-btn" id="mgChk" style="flex:1">✔ ${L(lang, 'Tekshirish', 'Проверить', 'Check')}</button></div>`}`;
      if (finished) return;
      mount.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { active = +b.getAttribute('data-s'); ruleMsg = ''; draw(); }));
      mount.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
        const k = b.getAttribute('data-k');
        const lk = C.keyOf(k);
        // Qoida: har bir juftdan faqat bitta allel
        if (slots[active].some((t) => C.keyOf(t) === lk)) {
          ruleMsg = L(lang, 'Genetik qoida: har bir juftdan gametaga faqat bitta allel o‘tadi!', 'Генетическое правило: из каждой пары в гамету попадает только один аллель!', 'Genetic rule: only one allele per pair enters a gamete!');
          draw();
          return;
        }
        if (slots[active].length < need) {
          slots[active].push(k);
          ruleMsg = '';
          draw();
        }
      }));
      mount.querySelector('#mgBs').addEventListener('click', () => { slots[active].pop(); ruleMsg = ''; draw(); });
      mount.querySelector('#mgClr').addEventListener('click', () => { slots[active] = []; ruleMsg = ''; draw(); });
      mount.querySelector('#mgAdd').addEventListener('click', () => {
        if (slots.length < spec.expected.length + 2) {
          slots.push([]);
          active = slots.length - 1;
          ruleMsg = '';
          draw();
        }
      });
      mount.querySelector('#mgChk').addEventListener('click', () => {
        const seen = {}, st = [], msgs = []; let ok = true;
        slots.forEach((s, i) => {
          if (!s.length) { st[i] = ''; return; }
          if (s.length !== need) {
            st[i] = 'bad'; ok = false;
            msgs.push(C.plainStr(s) + ': ' + L(lang, 'to‘liq emas — har juftdan bittadan allel kerak', 'неполная — нужен по одному аллелю из каждой пары', 'incomplete — one allele from each pair'));
            return;
          }
          const loci = new Set(s.map((t) => C.keyOf(t)));
          if (loci.size !== need) {
            st[i] = 'bad'; ok = false;
            msgs.push(C.plainStr(s) + ': ' + L(lang, 'har bir juftdan faqat bitta allel olinadi', 'из каждой пары берётся только один аллель', 'only one allele per pair'));
            return;
          }
          const k = C.canon(s, spec.order);
          if (spec.expected.indexOf(k) < 0) {
            st[i] = 'bad'; ok = false;
            msgs.push(C.plainStr(s) + ': ' + L(lang, 'bu genotipda bunday gameta hosil bo‘lmaydi', 'такая гамета не образуется', 'this gamete cannot form'));
          } else if (seen[k]) {
            st[i] = 'bad'; ok = false;
            msgs.push(C.plainStr(s) + ': ' + L(lang, 'takror yozilgan — takrorsiz kiriting', 'повтор — вводите без повторов', 'duplicate — no duplicates allowed'));
          } else {
            seen[k] = 1; st[i] = 'ok';
          }
        });
        const miss = spec.expected.filter((k) => !seen[k]).length;
        if (miss) {
          ok = false;
          msgs.push(L(lang, 'Yetishmaydigan gametalar: ' + miss + ' ta (jami kerak: ' + spec.expected.length + ' xil)', 'Не хватает гамет: ' + miss + ' (нужно: ' + spec.expected.length + ')', 'Missing gametes: ' + miss + ' (need: ' + spec.expected.length + ')'));
        }
        finished = true; draw({ st, msgs, ok }); onChecked(ok);
      });
    }
    draw();
  }

  function gameteView(mount, task, lang, h) {
    const spec = { genotype: task.genotype, order: task.order, keys: task.keys, expected: task.expected, solution: task.solution, linkText: task.linkText };
    mount.innerHTML = `<div id="mgGb"></div><div id="mgGq"></div>`;
    gameteBuilder(mount.querySelector('#mgGb'), spec, lang, (ok) => {
      if (!ok) { h.fail(); h.done(); return; }
      if (task.question) mcqBlock(mount.querySelector('#mgGq'), task.question, lang, { hints: false }, (c) => { if (!c) h.fail(); h.done(); });
      else h.done();
    });
  }

  // ==================== CHATISHITIRISH JADVALI (BO'SH PENNET KATAGI + QOIDAGA MUVOFIQ KIRITISH) ====================
  function punnettView(mount, task, lang, h) {
    const ord = task.order, n1 = ord.length, n2 = ord.length * 2, NR = task.rows.length, NC = task.cols.length;
    const isSparse = task.mode === 'sparse';
    const expFatherSet = task.cols.map((g) => C.canon(g, ord));
    const expMotherSet = task.rows.map((g) => C.canon(g, ord));

    // Ota-ona gametalari sarlavhalari ham, avlod kataklari ham bo'sh holatda boshlanadi
    const colGam = Array.from({ length: NC }, (_, c) => isSparse ? task.cols[c].slice() : []);
    const rowGam = Array.from({ length: NR }, (_, r) => isSparse ? task.rows[r].slice() : []);
    const colSt = Array.from({ length: NC }, () => isSparse ? 'ok' : '');
    const rowSt = Array.from({ length: NR }, () => isSparse ? 'ok' : '');

    const st = {}, tok = {};
    let contUsed = false, qShown = false, msg = '';
    const K = (r, c) => r + ',' + c;
    const cor = (r, c) => task.cells[r][c];
    const isCellOk = (k) => st[k] === 'ok' || st[k] === 'pre';

    for (let r = 0; r < NR; r++) {
      for (let c = 0; c < NC; c++) {
        const k = K(r, c);
        tok[k] = [];
        st[k] = '';
        if (isSparse && task.hidden.indexOf(k) < 0) {
          tok[k] = cor(r, c).slice();
          st[k] = 'pre';
        }
      }
    }

    function nextEmptyTarget() {
      for (let c = 0; c < NC; c++) if (colSt[c] !== 'ok') return 'c:' + c;
      for (let r = 0; r < NR; r++) if (rowSt[r] !== 'ok') return 'r:' + r;
      for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) if (!isCellOk(K(r, c))) return 'g:' + K(r, c);
      return null;
    }

    let sel = nextEmptyTarget();

    const allDone = () =>
      colSt.every((x) => x === 'ok') &&
      rowSt.every((x) => x === 'ok') &&
      Object.keys(st).every(isCellOk);

    function validateGameteHeader(side, idx) {
      const arr = side === 'c' ? colGam[idx] : rowGam[idx];
      const stArr = side === 'c' ? colSt : rowSt;
      const allArr = side === 'c' ? colGam : rowGam;
      const expList = side === 'c' ? expFatherSet : expMotherSet;
      if (arr.length < n1) { stArr[idx] = ''; return; }

      const loci = new Set(arr.map((t) => C.keyOf(t)));
      if (loci.size !== n1) {
        stArr[idx] = 'bad';
        msg = L(lang, 'Genetik qoida: har bir juftdan gametaga faqat bitta allel o‘tadi!', 'Генетическое правило: из каждой пары в гамету попадает только один аллель!', 'Genetic rule: only one allele per pair enters a gamete!');
        return;
      }
      const gCanon = C.canon(arr, ord);
      if (expList.indexOf(gCanon) < 0) {
        stArr[idx] = 'bad';
        h.fail();
        msg = L(lang, 'Xato: bu ota-ona genotipidan «' + C.plainStr(arr) + '» gametasi hosil bo‘lmaydi.', 'Ошибка: у данного родителя не образуется гамета «' + C.plainStr(arr) + '».', 'Wrong: this parent cannot form gamete «' + C.plainStr(arr) + '».');
        return;
      }
      const dup = allArr.some((other, j) => j !== idx && stArr[j] === 'ok' && C.canon(other, ord) === gCanon);
      if (dup) {
        stArr[idx] = 'bad';
        msg = L(lang, 'Takrorsiz kiriting: «' + C.plainStr(arr) + '» gametasi allaqachon yozilgan!', 'Без повторов: гамета «' + C.plainStr(arr) + '» уже введена!', 'No duplicates: gamete «' + C.plainStr(arr) + '» is already entered!');
        return;
      }
      stArr[idx] = 'ok';
      msg = '';
      sel = nextEmptyTarget();
    }

    function expectedCellGenotype(r, c) {
      if (rowSt[r] === 'ok' && colSt[c] === 'ok') {
        return C.canonTokens(rowGam[r].concat(colGam[c]), ord);
      }
      return cor(r, c);
    }

    function checkOffspringCell(r, c) {
      const k = K(r, c);
      if (tok[k].length < n2) return;
      const expToks = expectedCellGenotype(r, c);
      if (C.canon(tok[k], ord) === C.canon(expToks, ord)) {
        st[k] = 'ok';
        msg = '';
        sel = nextEmptyTarget();
      } else {
        st[k] = 'bad';
        h.fail();
        const rStr = rowSt[r] === 'ok' ? C.plainStr(rowGam[r]) : C.plainStr(task.rows[r]);
        const cStr = colSt[c] === 'ok' ? C.plainStr(colGam[c]) : C.plainStr(task.cols[c]);
        msg = L(lang, 'Xato: ♀ ' + rStr + ' va ♂ ' + cStr + ' gametalaridan hosil bo‘ladigan genotipni kiriting.', 'Ошибка: введите генотип от слияния ♀ ' + rStr + ' и ♂ ' + cStr + '.', 'Wrong: enter the genotype formed by ♀ ' + rStr + ' and ♂ ' + cStr + '.');
      }
    }

    function lineDone() {
      for (let c = 0; c < NC; c++) if (colSt[c] !== 'ok') return false;
      for (let r = 0; r < NR; r++) if (rowSt[r] !== 'ok') return false;
      for (let r = 0; r < NR; r++) if (!isCellOk(K(r, 0))) return false;
      for (let c = 0; c < NC; c++) if (!isCellOk(K(0, c))) return false;
      return true;
    }

    function addTok(t) {
      if (!sel) return;
      if (sel.startsWith('c:') || sel.startsWith('r:')) {
        const side = sel[0];
        const idx = +sel.slice(2);
        const arr = side === 'c' ? colGam[idx] : rowGam[idx];
        const stArr = side === 'c' ? colSt : rowSt;
        if (stArr[idx] === 'ok') return;
        // Qoida: gametada har juftdan faqat bitta allel
        if (arr.some((x) => C.keyOf(x) === C.keyOf(t))) {
          msg = L(lang, 'Genetik qoida: har bir juftdan gametaga faqat bitta allel o‘tadi!', 'Генетическое правило: из каждой пары в гамету попадает только один аллель!', 'Genetic rule: only one allele per pair enters a gamete!');
          draw();
          return;
        }
        if (arr.length >= n1) return;
        arr.push(t);
        stArr[idx] = '';
        msg = '';
        validateGameteHeader(side, idx);
        draw();
        return;
      }
      if (sel.startsWith('g:')) {
        const rc = sel.slice(2);
        const [r, c] = rc.split(',').map(Number);
        if (isCellOk(rc)) return;
        if (rowSt[r] !== 'ok' || colSt[c] !== 'ok') {
          msg = L(lang, 'Avval ushbu satr (♀) va ustun (♂) gametalarini kiriting!', 'Сначала введите гаметы этой строки (♀) и столбца (♂)!', 'First enter the gametes for this row (♀) and column (♂)!');
          sel = colSt[c] !== 'ok' ? ('c:' + c) : ('r:' + r);
          draw();
          return;
        }
        const lk = C.keyOf(t);
        const samePairCount = tok[rc].filter((x) => C.keyOf(x) === lk).length;
        if (samePairCount >= 2) {
          msg = L(lang, 'Avlod genotipida har bir juftda 2 ta allel bo‘ladi!', 'В генотипе потомка в каждой паре 2 аллеля!', 'An offspring genotype has 2 alleles per pair!');
          draw();
          return;
        }
        if (tok[rc].length >= n2) return;
        tok[rc].push(t);
        st[rc] = '';
        msg = '';
        checkOffspringCell(r, c);
        draw();
      }
    }

    function backspaceSel() {
      if (!sel) return;
      if (sel.startsWith('c:')) {
        const idx = +sel.slice(2);
        if (colSt[idx] === 'ok') return;
        colGam[idx].pop(); colSt[idx] = ''; msg = ''; draw();
      } else if (sel.startsWith('r:')) {
        const idx = +sel.slice(2);
        if (rowSt[idx] === 'ok') return;
        rowGam[idx].pop(); rowSt[idx] = ''; msg = ''; draw();
      } else if (sel.startsWith('g:')) {
        const rc = sel.slice(2);
        if (isCellOk(rc)) return;
        tok[rc].pop(); st[rc] = ''; msg = ''; draw();
      }
    }

    function clearSel() {
      if (!sel) return;
      if (sel.startsWith('c:')) {
        const idx = +sel.slice(2);
        if (colSt[idx] === 'ok') return;
        colGam[idx] = []; colSt[idx] = ''; msg = ''; draw();
      } else if (sel.startsWith('r:')) {
        const idx = +sel.slice(2);
        if (rowSt[idx] === 'ok') return;
        rowGam[idx] = []; rowSt[idx] = ''; msg = ''; draw();
      } else if (sel.startsWith('g:')) {
        const rc = sel.slice(2);
        if (isCellOk(rc)) return;
        tok[rc] = []; st[rc] = ''; msg = ''; draw();
      }
    }

    function draw() {
      const small = n2 > 4 ? ' sm' : '';
      const head = `<tr><th class="mg-corner">♀＼♂</th>${task.cols.map((_, c) => {
        const hid = 'c:' + c;
        const empty = !colGam[c].length && colSt[c] !== 'ok';
        const cls = colSt[c] || (empty ? 'empty' : 'typing');
        return `<th class="mg-hd mg-gam-cell ${cls} ${sel === hid ? 'sel' : ''}" data-hdr="${hid}">${colGam[c].length ? C.htmlStr(colGam[c]) : ''}</th>`;
      }).join('')}</tr>`;

      const rowsH = task.rows.map((_, r) => {
        const rhid = 'r:' + r;
        const rempty = !rowGam[r].length && rowSt[r] !== 'ok';
        const rcls = rowSt[r] || (rempty ? 'empty' : 'typing');
        const rTh = `<th class="mg-hd mg-gam-cell ${rcls} ${sel === rhid ? 'sel' : ''}" data-hdr="${rhid}">${rowGam[r].length ? C.htmlStr(rowGam[r]) : ''}</th>`;
        const tds = task.cols.map((__, c) => {
          const k = K(r, c);
          const gid = 'g:' + k;
          const empty = !tok[k].length && !isCellOk(k);
          return `<td class="mg-cell${small} ${st[k] || (empty ? 'empty' : 'typing')} ${sel === gid ? 'sel' : ''}" data-r="${r}" data-c="${c}">${tok[k].length ? C.htmlStr(tok[k]) : ''}</td>`;
        }).join('');
        return `<tr>${rTh}${tds}</tr>`;
      }).join('');

      const partial = task.mode === 'partial';
      mount.innerHTML = `<div class="mg-parents">P: ♂ ${C.htmlStr(task.father)} × ♀ ${C.htmlStr(task.mother)}</div>
        <div class="mg-hintline">${isSparse
          ? L(lang, 'Bo‘sh (sariq) kataklarga bosing va allel tugmalari orqali to‘ldiring.', 'Нажмите пустые (жёлтые) клетки и заполните кнопками аллелей.', 'Tap empty (yellow) cells and fill using the allele buttons.')
          : L(lang, 'Bo‘sh gameta (♂, ♀) va avlod kataklariga bosib, ekrandagi allel tugmalari orqali qoidaga muvofiq (juftdan bitta allel, takrorsiz, tartibdan qat’i nazar) kiriting.', 'Нажимайте пустые ячейки гамет (♂, ♀) и потомков и вводите аллели кнопками по правилам (по 1 аллелю из пары, без повторов, в любом порядке).', 'Tap empty gamete (♂, ♀) and offspring cells and enter alleles via the buttons (1 allele per pair, no duplicates, any order).')}</div>
        <div class="mg-scroll"><table class="mg-table"><tbody>${head}${rowsH}</tbody></table></div>
        <div class="mg-msg" id="mgMsg" ${msg ? '' : 'style="display:none"'}>${esc(msg)}</div>
        ${allDone() ? '' : keypad(task.keys) + `<div class="mg-ctl"><button type="button" class="game-mini-btn secondary" id="mgBs">⌫</button><button type="button" class="game-mini-btn secondary" id="mgClr">🗑</button><button type="button" class="game-mini-btn secondary" id="mgStep">👣 ${L(lang, 'Qadamni ko‘rsat', 'Показать шаг', 'Show step')}</button><button type="button" class="game-mini-btn secondary" id="mgSol">💡</button></div>
        ${partial && !contUsed ? `<button type="button" class="masala-primary-btn" id="mgCont" ${lineDone() ? '' : 'disabled'} style="margin-top:6px">▶ ${L(lang, 'Namunadan davom ettir', 'Продолжить по образцу', 'Continue from the pattern')}</button>` : ''}`}
        <div id="mgQ"></div>`;

      mount.querySelectorAll('[data-hdr]').forEach((th) => th.addEventListener('click', () => {
        const hid = th.getAttribute('data-hdr');
        const side = hid[0], idx = +hid.slice(2);
        if ((side === 'c' ? colSt[idx] : rowSt[idx]) === 'ok') return;
        sel = hid; msg = ''; draw();
      }));

      mount.querySelectorAll('.mg-cell').forEach((td) => td.addEventListener('click', () => {
        const r = +td.getAttribute('data-r'), c = +td.getAttribute('data-c');
        const k = K(r, c);
        if (isCellOk(k)) return;
        sel = 'g:' + k; msg = ''; draw();
      }));

      mount.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => addTok(b.getAttribute('data-k'))));
      const q = (s) => mount.querySelector(s);
      if (q('#mgBs')) q('#mgBs').addEventListener('click', backspaceSel);
      if (q('#mgClr')) q('#mgClr').addEventListener('click', clearSel);

      if (q('#mgStep')) q('#mgStep').addEventListener('click', () => {
        for (let c = 0; c < NC; c++) {
          if (colSt[c] !== 'ok') {
            const used = colGam.filter((_, j) => colSt[j] === 'ok').map((g) => C.canon(g, ord));
            const cand = task.cols.find((g) => used.indexOf(C.canon(g, ord)) < 0) || task.cols[c];
            colGam[c] = cand.slice(); colSt[c] = 'ok'; sel = nextEmptyTarget();
            msg = L(lang, 'Ko‘rsatilgan ota gametasi (♂): ' + C.plainStr(cand), 'Показана гамета отца (♂): ' + C.plainStr(cand), 'Father gamete shown (♂): ' + C.plainStr(cand));
            h.help(); draw(); return;
          }
        }
        for (let r = 0; r < NR; r++) {
          if (rowSt[r] !== 'ok') {
            const used = rowGam.filter((_, j) => rowSt[j] === 'ok').map((g) => C.canon(g, ord));
            const cand = task.rows.find((g) => used.indexOf(C.canon(g, ord)) < 0) || task.rows[r];
            rowGam[r] = cand.slice(); rowSt[r] = 'ok'; sel = nextEmptyTarget();
            msg = L(lang, 'Ko‘rsatilgan ona gametasi (♀): ' + C.plainStr(cand), 'Показана гамета матери (♀): ' + C.plainStr(cand), 'Mother gamete shown (♀): ' + C.plainStr(cand));
            h.help(); draw(); return;
          }
        }
        for (let r = 0; r < NR; r++) {
          for (let c = 0; c < NC; c++) {
            const k = K(r, c);
            if (!isCellOk(k)) {
              const exp = expectedCellGenotype(r, c);
              tok[k] = exp.slice(); st[k] = 'ok'; sel = nextEmptyTarget();
              msg = L(lang, 'Ko‘rsatilgan qadam: ♀ ' + C.plainStr(rowGam[r]) + ' + ♂ ' + C.plainStr(colGam[c]) + ' = ' + C.plainStr(exp), 'Показан шаг: ♀ ' + C.plainStr(rowGam[r]) + ' + ♂ ' + C.plainStr(colGam[c]) + ' = ' + C.plainStr(exp), 'Step shown: ♀ ' + C.plainStr(rowGam[r]) + ' + ♂ ' + C.plainStr(colGam[c]) + ' = ' + C.plainStr(exp));
              h.help(); draw(); return;
            }
          }
        }
      });

      if (q('#mgSol')) q('#mgSol').addEventListener('click', () => {
        for (let c = 0; c < NC; c++) if (colSt[c] !== 'ok') { colGam[c] = task.cols[c].slice(); colSt[c] = 'ok'; }
        for (let r = 0; r < NR; r++) if (rowSt[r] !== 'ok') { rowGam[r] = task.rows[r].slice(); rowSt[r] = 'ok'; }
        for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const k = K(r, c); if (!isCellOk(k)) { tok[k] = expectedCellGenotype(r, c).slice(); st[k] = 'ok'; } }
        sel = null; msg = ''; h.help(); draw();
      });

      if (q('#mgCont')) q('#mgCont').addEventListener('click', () => {
        contUsed = true;
        for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const k = K(r, c); if (!isCellOk(k)) { tok[k] = expectedCellGenotype(r, c).slice(); st[k] = 'pre'; } }
        sel = null; draw();
      });

      if (allDone() && !qShown) {
        qShown = true;
        const qm = q('#mgQ');
        mcqBlock(qm, task.question, lang, { hints: false }, (ok) => { if (!ok) h.fail(); h.done(); });
      }
    }
    draw();
  }

  // ==================== 4. BOSQICH SIKLI (NAMUNA -> MASHQ -> 3/3 yoki 2/2) ====================
  function runStage(body, lang, stageId, hubState) {
    stopTimer();
    const stg = BANK.getStageById(stageId); if (!stg) return;
    const lv = BANK.chapters[stg.chapter - 1].levels[stg.level - 1];
    const stageIdx = lv.stages.findIndex((s) => s.id === stg.id);
    const stgTitle = stageLabel(stageIdx + 1, lang);
    const sample = stg.getSample(lang);
    let phase = 'sample', streak = 0, errors = 0, task = null, flags = null;
    const t0 = Date.now();
    let lastStatSync = t0;
    const need = stg.need;
    const back = () => {
      const elapsed = Math.round((Date.now() - lastStatSync) / 1000);
      if (elapsed > 0) recordStageStat(stg.id, need, { timeSec: elapsed });
      genHub(body, lang, hubState);
    };

    function nextProblem() { task = stg.generate(lang); flags = { failed: false, helped: false, finished: false }; render(); }
    function pill() { const el = document.getElementById('mgPill'); if (el) el.innerHTML = pillHtml(); const ee = document.getElementById('mgErr'); if (ee) ee.textContent = '❌ ' + errors; }
    function pillHtml() { let d = ''; for (let i = 0; i < need; i++) d += `<span class="streak-dot ${i < streak ? 'filled' : ''}">${i < streak ? '✓' : (i + 1)}</span>`; return d + `<span class="streak-txt">${streak}/${need}</span>`; }
    const h = {
      fail() { if (!flags.failed) { flags.failed = true; streak = 0; errors++; pill(); } },
      help() { flags.helped = true; },
      done() {
        if (flags.finished) return; flags.finished = true;
        if (!flags.failed && !flags.helped) streak++;
        pill();
        const now = Date.now();
        const dt = Math.max(1, Math.round((now - lastStatSync) / 1000));
        lastStatSync = now;
        recordStageStat(stg.id, need, {
          attempts: 1,
          correct: flags.failed ? 0 : 1,
          errors: flags.failed ? 1 : 0,
          streak: streak,
          timeSec: dt,
          completed: streak >= need
        });
        const box = document.getElementById('mgNext'); if (!box) return;
        const msgTxt = flags.failed ? L(lang, '❌ Xato bo‘ldi — hisob 0 ga qaytdi. Yechimni ko‘rib chiqing.', '❌ Ошибка — серия сброшена.', '❌ Mistake — streak reset.') : flags.helped ? L(lang, '✅ Yordam ishlatildi — hisob o‘zgarmadi.', '✅ Использована помощь — серия не изменилась.', '✅ Help used — streak unchanged.') : L(lang, '✅ Barakalla!', '✅ Отлично!', '✅ Great!');
        box.innerHTML = `<div class="mqc-feedback ${flags.failed ? 'fb-err' : 'fb-ok'}"><div class="fb-head">${msgTxt}</div>${flags.failed && task.solution ? `<div class="fb-solution">${stepsHtml(task.solution, lang)}</div>` : ''}<div class="mx-slot" id="mgXp"></div><button type="button" class="masala-primary-btn" id="mgNextBtn" style="margin-top:8px">${streak >= need ? '🏆 ' + L(lang, 'Bosqichni yakunlash', 'Завершить этап', 'Complete stage') : L(lang, 'Keyingi masala →', 'Следующая задача →', 'Next problem →')}</button></div>`;
        if (window.MASALA_EXPLAIN) window.MASALA_EXPLAIN.mount(document.getElementById('mgXp'), { domain: TRACK, stageId: stg.id, formula: stg.formula, task: stg.kind === 'mcq' ? null : task, q: stg.kind === 'mcq' ? task : (task.question || {}) });
        document.getElementById('mgNextBtn').addEventListener('click', () => { if (streak >= need) { phase = 'completed'; render(); } else nextProblem(); });
      }
    };

    function render() {
      if (phase === 'sample') {
        body.innerHTML = `<div class="masala-session-wrap"><div class="masala-session-top"><button type="button" id="mgBackHub" class="game-mini-btn secondary">← ${L(lang, 'Darajalar', 'Уровни', 'Levels')}</button><span class="ghc-badge">${esc(stgTitle)} • ${L(lang, 'NAMUNA YECHIM', 'ПРИМЕР', 'WORKED EXAMPLE')}</span></div>
          <div class="card-panel masala-sample-card"><h4 class="msc-title">${esc(stgTitle)}</h4>
          <div class="msc-problem"><div class="msc-label">📝 ${L(lang, 'Namunaviy masala:', 'Пример:', 'Sample:')}</div><p>${esc(sample.problemText)}</p></div>
          <div class="msc-steps"><div class="msc-label">🧩 ${L(lang, 'Yechim:', 'Решение:', 'Solution:')}</div>${stepsHtml(sample.steps, lang, true)}<div class="msc-answer-pill">✅ ${L(lang, 'Javob:', 'Ответ:', 'Answer:')} <strong>${esc(sample.answer)}</strong></div><div class="mx-slot" id="mgXs"></div></div>
          <button type="button" id="mgBegin" class="masala-primary-btn">▶ ${L(lang, 'Mustaqil yechishni boshlash (0/' + need + ')', 'Начать (0/' + need + ')', 'Start practice (0/' + need + ')')}</button></div></div>`;
        if (window.MASALA_EXPLAIN) window.MASALA_EXPLAIN.mount(document.getElementById('mgXs'), { domain: TRACK, stageId: stg.id, formula: sample.formula, task: sample.task || null, q: { problemText: sample.problemText, fullSolution: sample.steps.join('\n'), hint1: sample.formula } });
        document.getElementById('mgBackHub').addEventListener('click', back);
        document.getElementById('mgBegin').addEventListener('click', () => { phase = 'practice'; nextProblem(); });
        return;
      }
      if (phase === 'completed') {
        const el = dur((Date.now() - t0) / 1000);
        const p = loadP();
        p.completedStages[stg.id] = { doneAt: Date.now(), errors, time: el };
        saveP(p);
        recordStageStat(stg.id, need, { completed: true, streak: need });
        const nx = lv.stages[stageIdx + 1];
        body.innerHTML = `<div class="card-panel masala-complete-card"><div style="font-size:44px">🎉</div><h3>${L(lang, stgTitle + ' yakunlandi!', stgTitle + ' пройден!', stgTitle + ' complete!')}</h3>
          <p style="font-size:13px;margin:6px 0 12px">${L(lang, 'Vaqt: ' + el + ' • Xatolar: ' + errors, 'Время: ' + el + ' • Ошибок: ' + errors, 'Time: ' + el + ' • Errors: ' + errors)}</p>
          <div style="display:flex;flex-direction:column;gap:8px">${nx ? `<button type="button" id="mgGoNext" class="masala-primary-btn">⏭ ${L(lang, 'Keyingi bosqich: ', 'Следующий этап: ', 'Next stage: ')}${esc(stageLabel(stageIdx + 2, lang))}</button>` : ''}<button type="button" id="mgHub" class="game-mini-btn secondary">← ${L(lang, 'Darajalarga qaytish', 'К уровням', 'Back to levels')}</button></div></div>`;
        if (nx) document.getElementById('mgGoNext').addEventListener('click', () => runStage(body, lang, nx.id, hubState));
        document.getElementById('mgHub').addEventListener('click', back);
        return;
      }
      body.innerHTML = `<div class="masala-session-wrap"><div class="masala-session-top"><button type="button" id="mgBackHub" class="game-mini-btn secondary">← ${L(lang, 'Chiqish', 'Выход', 'Exit')}</button><button type="button" id="mgSmp" class="game-mini-btn secondary">📖</button><div class="streak-pill" id="mgPill">${pillHtml()}</div></div>
        <div class="card-panel masala-quiz-card"><div class="mqc-meta"><span>${esc(stgTitle)}</span><span id="mgErr">❌ ${errors}</span></div><div id="mgTask"></div><div id="mgNext"></div></div></div>`;
      document.getElementById('mgBackHub').addEventListener('click', back);
      document.getElementById('mgSmp').addEventListener('click', () => { phase = 'sample'; render(); });
      const m = document.getElementById('mgTask');
      if (stg.kind === 'mcq') mcqBlock(m, task, lang, { hints: true, onHint: () => h.help() }, (ok) => { if (!ok) h.fail(); h.done(); });
      else if (stg.kind === 'gamete') gameteView(m, task, lang, h);
      else punnettView(m, task, lang, h);
    }
    render();
  }

  // ==================== 5. YAKUNIY SINOV / IMTIHON VA HISOBOT ====================
  function runAssessment(body, lang, hubState, cfg) {
    stopTimer();
    let qi = 0, correct = 0, errs = 0, chosen = -1, locked = false; const wrong = []; const t0 = Date.now(); let remain = cfg.sec;
    const back = () => { stopTimer(); genHub(body, lang, hubState); };
    if (cfg.sec > 0) timer = setInterval(() => { remain--; const e = document.getElementById('mgCd'); if (e) e.textContent = dur(remain); if (remain <= 0) { stopTimer(); finish(); } }, 1000);
    function drawQ() {
      const q = cfg.qs[qi]; const letters = ['A', 'B', 'C', 'D'];
      body.innerHTML = `<div class="masala-session-wrap"><div class="masala-session-top"><button type="button" id="mgAbort" class="game-mini-btn secondary">← ${L(lang, 'Bekor', 'Отмена', 'Cancel')}</button><span class="ghc-badge">${qi + 1} / ${cfg.qs.length}</span>${cfg.sec > 0 ? `<span class="exam-timer-pill">⏱ <strong id="mgCd">${dur(remain)}</strong></span>` : ''}</div>
        <div class="card-panel masala-quiz-card"><div class="mqc-meta"><span>${esc(cfg.title)}</span><span>✅ ${correct} | ❌ ${errs}</span></div><div class="mqc-problem" style="white-space:pre-line">${esc(q.problemText)}</div>
        <div class="mqc-options">${q.options.map((o, i) => `<button type="button" class="masala-opt-btn ${locked ? (i === q.correctIndex ? 'correct' : (i === chosen ? 'wrong' : '')) : ''}" data-o="${i}" ${locked ? 'disabled' : ''}><span class="opt-letter">${letters[i]}</span><span class="opt-text">${esc(o)}</span></button>`).join('')}</div>
        ${locked ? `<div class="mqc-feedback ${chosen === q.correctIndex ? 'fb-ok' : 'fb-err'}"><div class="fb-head">${chosen === q.correctIndex ? '✅' : '❌ ' + L(lang, 'Xato (' + (q.stageTitle || q.stageId) + ')', 'Ошибка (' + (q.stageTitle || q.stageId) + ')', 'Wrong (' + (q.stageTitle || q.stageId) + ')')}</div><div class="fb-solution">${stepsHtml(q.fullSolution, lang)}</div><div class="mx-slot" id="mgXe"></div><button type="button" id="mgNx" class="masala-primary-btn" style="margin-top:8px">${qi + 1 < cfg.qs.length ? L(lang, 'Keyingi savol →', 'Далее →', 'Next →') : '📋 ' + L(lang, 'Hisobotni ko‘rish', 'Показать отчёт', 'View report')}</button></div>` : ''}</div></div>`;
      if (locked && window.MASALA_EXPLAIN) window.MASALA_EXPLAIN.mount(document.getElementById('mgXe'), { domain: TRACK, stageId: q.stageId, task: q._task || null, q: q });
      document.getElementById('mgAbort').addEventListener('click', back);
      body.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => { if (locked) return; chosen = +b.getAttribute('data-o'); locked = true; if (chosen === q.correctIndex) correct++; else { errs++; const lbl = q.stageTitle || q.stageId; if (wrong.indexOf(lbl) < 0) wrong.push(lbl); } drawQ(); }));
      const nx = document.getElementById('mgNx'); if (nx) nx.addEventListener('click', () => { if (qi + 1 < cfg.qs.length) { qi++; chosen = -1; locked = false; drawQ(); } else { stopTimer(); finish(); } });
    }
    function finish() {
      const tm = dur(Math.max(1, Math.round((Date.now() - t0) / 1000))); const total = cfg.qs.length; const passed = correct >= cfg.pass;
      const p = loadP(); if (passed) { p.completedLevels[cfg.code] = { doneAt: Date.now(), score: correct + '/' + total, time: tm }; saveP(p); }
      const stu = loadS(); const nm = (stu.name || '').trim() || L(lang, 'O‘quvchi', 'Ученик', 'Student'); const cl = (stu.sClass || '').trim() || '-';
      const V = window.BioHelixMasalaVerifier; const code = V ? V.computeVerificationCode({ studentName: nm, studentClass: cl, level: cfg.code, correctCount: correct, totalCount: total, errorsCount: errs, timeStr: tm }) : '----';
      const pct = Math.round(correct / total * 1000) / 10;
      const rec = wrong.length ? L(lang, 'Tavsiya: ' + wrong.join(', ') + ' bosqichlarini takrorlang.', 'Рекомендация: повторите ' + wrong.join(', ') + '.', 'Recommendation: review ' + wrong.join(', ') + '.') : L(lang, 'A’lo natija!', 'Отличный результат!', 'Excellent!');
      const report = ['🧬 BIOHELIX — MASALA YECHISH HISOBOTI', '👤 O‘quvchi: ' + nm, '🏫 Sinf: ' + cl, '📊 Daraja: ' + cfg.code + '-daraja', '📚 Bo‘lim: ' + (EXT[TRACK] ? EXT[TRACK].short : 'Genetika') + ', ' + cfg.ch + '-bob' + (cfg.lvl ? ', ' + cfg.lvl + '-daraja' : ''), '✅ Natija: ' + correct + '/' + total + ' (' + pct + '%)', '❌ Xatolar: ' + errs + ' ta', '⏱ Vaqt: ' + tm, '🔐 Nazorat kodi: ' + code].join('\n');
      body.innerHTML = `<div class="masala-session-wrap"><div class="card-panel masala-report-card"><div class="mrc-badge ${passed ? 'pass' : 'retry'}">${passed ? '🏆 ' + L(lang, 'MUVAFFAQIYATLI O‘TDI', 'УСПЕШНО', 'PASSED') : '📘 ' + L(lang, 'QAYTA MASHQ TAVSIYA ETILADI', 'РЕКОМЕНДУЕТСЯ ПОВТОРИТЬ', 'PRACTICE RECOMMENDED')}</div>
        <h3 class="mrc-title">${esc(cfg.title)}</h3><p class="mrc-rec">${esc(rec)}</p><pre id="mgRep" class="masala-report-box">${esc(report)}</pre>
        <button type="button" id="mgCopy" class="masala-copy-btn">📋 ${L(lang, 'Hisobotni nusxalash', 'Скопировать отчёт', 'Copy report')}</button><div id="mgToast" class="masala-copy-toast hidden">✅ ${L(lang, 'Nusxalandi! O‘qituvchiga yuboring.', 'Скопировано! Отправьте учителю.', 'Copied! Send it to your teacher.')}</div>
        <div style="display:flex;gap:8px;margin-top:12px"><button type="button" id="mgRetry" class="game-mini-btn secondary" style="flex:1">🔄 ${L(lang, 'Qayta', 'Заново', 'Retry')}</button><button type="button" id="mgHubB" class="game-mini-btn secondary" style="flex:1">← ${L(lang, 'Darajalar', 'Уровни', 'Levels')}</button></div></div></div>`;
      document.getElementById('mgCopy').addEventListener('click', () => { const fn = V && V.copyTextUniversal; if (!fn) return; fn(report, (ok) => { const t = document.getElementById('mgToast'); if (t && ok) t.classList.remove('hidden'); }); });
      document.getElementById('mgRetry').addEventListener('click', () => { const again = cfg.code % 100 === 10 ? ((TRACK === 'gen' && cfg.ch === 1) ? BANK.exam1(lang) : BANK.examChapter(cfg.ch, lang, 15)) : cfg.qs.map((q) => Object.assign({}, BANK.getStageById(q.stageId).examQ(lang), { index: q.index, stageId: q.stageId, stageTitle: q.stageTitle })); runAssessment(body, lang, hubState, Object.assign({}, cfg, { qs: again })); });
      document.getElementById('mgHubB').addEventListener('click', back);
    }
    drawQ();
  }
})();
