// ============================================================================
// BIOHELIX V9.0 — "GENETIKA" INTERFEYSI: yo'nalish tanlash, bob/daraja/bosqich markazi,
// tugmali kiritish, interaktiv Pennet katagi, imtihon va nazorat kodli hisobot.
// ============================================================================
(function () {
  'use strict';
  const C = window.MG_CORE, BANK = window.MASALA_GENETIKA_BANK;
  if (!C || !BANK) return;
  const origDNK = window.renderMasalaModule;
  window.renderMasalaDNK = origDNK;

  const PK = 'biohelix_genetika_progress_v1';       // DNK progressi bilan to'qnashmaydi
  const SK = 'biohelix_masala_student_v1';          // ism-sinf xotirasi DNK bilan umumiy
  const L = C.L;
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const dur = (sec) => { const s = Math.max(0, Math.floor(sec)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const tt = (o, lang) => (o && (o[lang] || o.uz)) || '';
  let timer = null;
  const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };

  function loadP() { try { const p = JSON.parse(localStorage.getItem(PK) || '{}'); return { completedStages: p.completedStages || {}, completedLevels: p.completedLevels || {} }; } catch (e) { return { completedStages: {}, completedLevels: {} }; } }
  function saveP(p) { try { localStorage.setItem(PK, JSON.stringify(p)); } catch (e) {} }
  function loadS() { try { const s = JSON.parse(localStorage.getItem(SK) || '{}'); return { name: s.name || '', sClass: s.sClass || '' }; } catch (e) { return { name: '', sClass: '' }; } }
  function saveS(s) { try { localStorage.setItem(SK, JSON.stringify(s)); } catch (e) {} }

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
          <p class="mhc-sub">${L(lang, 'Yo‘nalishni tanlang. Har bir yo‘nalishning progressi alohida saqlanadi.', 'Выберите направление. Прогресс хранится отдельно.', 'Choose a track. Progress is stored separately.')}</p>
        </div>
        <button type="button" class="mg-choose" id="mgGoDnk"><span class="mg-choose-ic">🧬</span><span><strong>${L(lang, 'DNK, RNK va Oqsil biosintezi', 'ДНК, РНК и биосинтез белка', 'DNA, RNA & Protein synthesis')}</strong><small>${L(lang, '10 daraja • mavjud bo‘lim', '10 уровней • существующий раздел', '10 levels • existing track')}</small></span></button>
        <button type="button" class="mg-choose mg-choose-new" id="mgGoGen"><span class="mg-choose-ic">🧪</span><span><strong>${L(lang, 'Genetika', 'Генетика', 'Genetics')} <em>NEW</em></strong><small>${L(lang, 'Gametalar, Pennet katagi, qon guruhlari, gen ta’siri, krossingover', 'Гаметы, решётка Пеннета, группы крови, взаимодействие генов, кроссинговер', 'Gametes, Punnett square, blood groups, gene interaction, crossing over')}</small></span></button>
      </div>`;
    document.getElementById('mgGoDnk').addEventListener('click', () => openTrack(container, lang, 'dnk'));
    document.getElementById('mgGoGen').addEventListener('click', () => openTrack(container, lang, 'gen'));
  }

  function openTrack(container, lang, which) {
    stopTimer();
    container.innerHTML = `<div class="mg-bar"><button type="button" class="game-mini-btn secondary" id="mgBackTracks">← ${L(lang, 'Yo‘nalishlar', 'Направления', 'Tracks')}</button></div><div id="mgTrackBody"></div>`;
    const body = document.getElementById('mgTrackBody');
    document.getElementById('mgBackTracks').addEventListener('click', () => { stopTimer(); if (window.BioHelixMasalaStop) { try { window.BioHelixMasalaStop(); } catch (e) {} } showChooser(container, lang); });
    if (which === 'dnk') { if (typeof origDNK === 'function') origDNK(body, lang); } else genHub(body, lang);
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
      if (lv.level === 1) return true;                      // bob ichida 1-daraja doim ochiq; boblar orasida qulf yo'q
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
          const kindIc = s.kind === 'gamete' ? '🧫' : s.kind === 'punnett' ? '▦' : '📝';
          return `<button type="button" class="masala-stage-btn ${dn ? 'done' : ''} ${un ? 'unlocked' : 'locked'}" data-gstage="${s.id}" ${un ? '' : 'data-locked="1"'}>
            <div class="msb-top"><span class="msb-badge">${s.id}</span><span class="msb-status">${dn ? '✅' : (un ? '▶' : '🔒')}</span></div>
            <div class="msb-title">${kindIc} ${esc(tt(s.title, lang))}</div><div class="msb-formula">${esc(s.formula || '')}</div></button>`;
        }).join('');
        return `<div class="masala-level-card ${lvDone(lv) ? 'lvl-done' : ''}" style="margin:8px 0">
          <button type="button" class="masala-level-header" data-glv="${key}"><div class="mlh-left"><span class="mlh-num">${lv.level}</span><div><div class="mlh-title">${esc(tt(lv.title, lang))}</div><div class="mlh-sub">${esc(tt(lv.summary, lang))}</div></div></div>
          <div class="mlh-right"><span class="mlh-pill">${ld}/${lv.stages.length}</span><span class="mlh-arrow">${lopen ? '▲' : '▼'}</span></div></button>
          ${lopen ? `<div class="masala-level-body"><div class="masala-stage-grid">${stages}</div>
            <div class="masala-lvl-footer"><button type="button" class="masala-consolidate-btn" data-gwrap="${ch.id}.${lv.level}">🎯 ${L(lang, lv.level + '-daraja yakuniy sinovi (5 ta aralash masala + Hisobot)', 'Итог уровня ' + lv.level + ' (5 задач + Отчёт)', 'Level ' + lv.level + ' wrap-up (5 problems + Report)')}</button></div></div>` : ''}</div>`;
      }).join('');
      const allDone = ch.levels.every(lvDone);
      const examCfg = ch.id === 1 ? { n: 30, min: 45, pass: 25, code: 110, lvlTxt: '10' } : { n: 15, min: 20, pass: 12, code: ch.id * 100 + 10, lvlTxt: 'Yakuniy' };
      const exam = `<div class="masala-level-card masala-exam-card" style="margin:8px 0"><div class="masala-exam-inner"><div>
        <span class="ghc-badge">${ch.id === 1 ? '10-DARAJA • IMTIHON' : L(lang, ch.id + '-BOB • YAKUNIY SINOV', 'ГЛАВА ' + ch.id + ' • ИТОГ', 'CHAPTER ' + ch.id + ' • FINAL')}</span>
        <h4 class="mex-title">🏅 ${L(lang, examCfg.n + ' ta aralash savol', examCfg.n + ' смешанных вопросов', examCfg.n + ' mixed questions')}</h4>
        <p class="mex-sub">${L(lang, 'Vaqt: ' + examCfg.min + ' daqiqa • O‘tish: ≥ ' + examCfg.pass + '/' + examCfg.n + ' • Maslahat yopiq' + (allDone ? '' : ' • Avval barcha bosqichlarni tugating'), 'Время: ' + examCfg.min + ' мин • Порог: ≥ ' + examCfg.pass + '/' + examCfg.n, 'Time: ' + examCfg.min + ' min • Pass: ≥ ' + examCfg.pass + '/' + examCfg.n)}</p></div>
        <button type="button" class="masala-exam-start-btn" data-gexam="${ch.id}" ${allDone ? '' : 'data-locked="1" style="opacity:.55"'}>🚀 ${L(lang, 'Boshlash', 'Начать', 'Start')}</button></div></div>`;
      return `<div class="masala-level-card ${allDone ? 'lvl-done' : ''}">
        <button type="button" class="masala-level-header" data-gch="${ch.id}"><div class="mlh-left"><span class="mlh-num">${ch.id}</span><div><div class="mlh-title">${esc(tt(ch.title, lang))}</div><div class="mlh-sub">${esc(tt(ch.summary, lang))}</div></div></div>
        <div class="mlh-right"><span class="mlh-pill">${d}/${t}</span><span class="mlh-arrow">${open ? '▲' : '▼'}</span></div></button>
        ${open ? `<div class="masala-level-body">${lvHtml}${exam}</div>` : ''}</div>`;
    }).join('');

    body.innerHTML = `<div class="masala-hub"><div class="card-panel masala-hero-card">
      <div class="mhc-top"><div><h3 class="mhc-title">🧪 ${L(lang, 'Genetika', 'Генетика', 'Genetics')}</h3>
      <p class="mhc-sub">${L(lang, 'Boblar erkin ochiladi. Bob ichida darajalar ketma-ket. Gameta: ketma-ket 3 ta, Pennet: ketma-ket 2 ta to‘g‘ri javob.', 'Главы открыты свободно. Внутри главы уровни последовательно. Гаметы: 3 подряд, Пеннет: 2 подряд.', 'Chapters open freely; levels inside unlock in order. Gametes: 3 in a row, Punnett: 2 in a row.')}</p></div>
      <span class="mhc-pct-badge">${doneAll}/${total}</span></div>
      <div class="masala-progress-bar"><div class="masala-progress-fill" style="width:${Math.round(doneAll / total * 100)}%"></div></div>
      <div class="masala-student-row"><input type="text" id="mgName" class="masala-input" placeholder="${L(lang, 'O‘quvchi F.I.Sh (hisobot uchun)', 'Ф.И.О. ученика', 'Student full name')}" value="${esc(student.name)}"/>
      <input type="text" id="mgClass" class="masala-input masala-input-sm" placeholder="${L(lang, 'Sinf (10-A)', 'Класс (10-А)', 'Class (10-A)')}" value="${esc(student.sClass)}"/></div></div><details class="mx-gloss-det"><summary>📚 ${L(lang, 'Atamalar lug‘ati — Genetikani 0 dan boshlovchilar uchun', 'Словарь терминов для начинающих', 'Glossary of terms for beginners')}</summary>${window.MasalaExplain.glossaryHtml(lang)}</details>${chHtml}</div>`;

    const ni = document.getElementById('mgName'), ci = document.getElementById('mgClass');
    ni.addEventListener('input', () => { student.name = ni.value; saveS(student); });
    ci.addEventListener('input', () => { student.sClass = ci.value; saveS(student); });
    body.querySelectorAll('[data-gch]').forEach((b) => b.addEventListener('click', () => { const id = +b.getAttribute('data-gch'); state.ch = state.ch === id ? null : id; genHub(body, lang, state); }));
    body.querySelectorAll('[data-glv]').forEach((b) => b.addEventListener('click', () => { const k = b.getAttribute('data-glv'); state.lv = state.lv === k ? null : k; genHub(body, lang, state); }));
    body.querySelectorAll('[data-gstage]').forEach((b) => b.addEventListener('click', () => {
      if (b.getAttribute('data-locked') === '1') { alert(L(lang, 'Avval oldingi bosqich/darajani yakunlang!', 'Сначала завершите предыдущий этап/уровень!', 'Finish the previous stage/level first!')); return; }
      runStage(body, lang, b.getAttribute('data-gstage'), state);
    }));
    body.querySelectorAll('[data-gwrap]').forEach((b) => b.addEventListener('click', () => {
      const [c, l] = b.getAttribute('data-gwrap').split('.').map(Number); const lv = BANK.chapters[c - 1].levels[l - 1];
      const pool = C.shuffle(lv.stages); const qs = [];
      for (let i = 0; i < 5; i++) { const s = pool[i % pool.length]; qs.push(Object.assign({ index: i + 1, stageId: s.id, stageTitle: tt(s.title, lang) }, s.examQ(lang))); }
      runAssessment(body, lang, state, { title: L(lang, c + '-bob, ' + l + '-daraja yakuniy sinovi', c + '-я глава, уровень ' + l, 'Chapter ' + c + ', level ' + l + ' wrap-up'), qs, sec: 0, pass: 4, code: c * 100 + l, ch: c, lvl: l });
    }));
    body.querySelectorAll('[data-gexam]').forEach((b) => b.addEventListener('click', () => {
      if (b.getAttribute('data-locked') === '1') { alert(L(lang, 'Avval shu bobning barcha bosqichlarini tugating!', 'Сначала завершите все этапы главы!', 'Complete all stages of this chapter first!')); return; }
      const c = +b.getAttribute('data-gexam');
      const cfg = c === 1 ? { qs: BANK.exam1(lang), sec: 45 * 60, pass: 25, code: 110, lvl: 10 } : { qs: BANK.examChapter(c, lang, 15), sec: 20 * 60, pass: 12, code: c * 100 + 10, lvl: 10 };
      runAssessment(body, lang, state, Object.assign({ title: c === 1 ? L(lang, '1-bob, 10-daraja: Yakuniy imtihon (30 ta savol)', 'Глава 1, уровень 10: итоговый экзамен (30 вопросов)', 'Chapter 1, level 10: final exam (30 questions)') : L(lang, c + '-bob yakuniy sinovi (15 ta savol)', 'Итог главы ' + c + ' (15 вопросов)', 'Chapter ' + c + ' final (15 questions)'), ch: c }, cfg));
    }));
  }

  // ==================== 3. YORDAMCHI KOMPONENTLAR ====================
  function keypad(keys) { return `<div class="mg-keys">${keys.map((k) => `<button type="button" class="mg-key" data-k="${esc(k)}">${C.html(k)}</button>`).join('')}</div>`; }

  function mcqBlock(mount, q, lang, opt, cb) {
    let answered = false, chosen = -1, hint = 0, exOpen = false;
    const letters = ['A', 'B', 'C', 'D'];
    function draw() {
      mount.innerHTML = `<div class="mqc-problem" style="white-space:pre-line">${esc(q.problemText)}</div>
        <div class="mqc-options">${q.options.map((o, i) => `<button type="button" class="masala-opt-btn ${answered ? (i === q.correctIndex ? 'correct' : (i === chosen ? 'wrong' : '')) : ''}" data-o="${i}" ${answered ? 'disabled' : ''}><span class="opt-letter">${letters[i]}</span><span class="opt-text">${esc(o)}</span></button>`).join('')}</div>
        <div id="mgEx"></div>
        ${!answered && opt.hints ? `<div class="mqc-hint-bar"><button type="button" class="masala-hint-btn" id="mgHint" ${hint >= 2 || !(q.hint1 || q.hint2) ? 'disabled' : ''}>💡 ${L(lang, 'Maslahat', 'Подсказка', 'Hint')} ${hint}/2</button></div>` : ''}
        ${hint >= 1 && !answered ? `<div class="mqc-hint-box"><div>💡 ${esc(q.hint1)}</div>${hint >= 2 && q.hint2 ? `<div style="white-space:pre-line;margin-top:4px">💡 ${esc(q.hint2)}</div>` : ''}<div class="mqc-hint-note">⚠️ ${L(lang, 'Maslahat ishlatilgani uchun bu masala seriyaga qo‘shilmaydi.', 'С подсказкой задача не засчитывается в серию.', 'With a hint this problem does not count toward the streak.')}</div></div>` : ''}
        ${answered ? `<div class="mqc-feedback ${chosen === q.correctIndex ? 'fb-ok' : 'fb-err'}"><div class="fb-head">${chosen === q.correctIndex ? '✅ ' + L(lang, 'To‘g‘ri!', 'Верно!', 'Correct!') : '❌ ' + L(lang, 'Xato! Yechim:', 'Неверно! Решение:', 'Wrong! Solution:')}</div><div class="fb-solution" style="white-space:pre-line">${esc(q.fullSolution)}</div></div>` : ''}`;
      const exs = mount.querySelector('#mgEx');
      if (exs && opt.detail) window.MasalaExplain.attach(exs, lang, opt.detail, { problem: q.problemText, open: exOpen, onOpen: () => { exOpen = true; if (!answered && opt.onHint) opt.onHint(); } });
      const hb = mount.querySelector('#mgHint');
      if (hb) hb.addEventListener('click', () => { if (hint < 2) { hint++; if (opt.onHint) opt.onHint(); draw(); } });
      mount.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => { if (answered) return; chosen = +b.getAttribute('data-o'); answered = true; draw(); cb(chosen === q.correctIndex); }));
    }
    draw();
  }

  // Gameta kiritish (tugmalar orqali, klaviatura ochilmaydi)
  function gameteBuilder(mount, spec, lang, onChecked) {
    const need = spec.order.length; let slots = [[]], active = 0, finished = false;
    function draw(res) {
      mount.innerHTML = `<div class="mg-geno">${C.htmlStr(spec.genotype)}${spec.linkText ? ` <small>(${esc(spec.linkText)})</small>` : ''}</div>
        <div class="mg-hintline">${L(lang, 'Har bir gameta uchun tugmalarni bosing (har juftdan bitta allel), so‘ng «➕ Gameta».', 'Нажимайте кнопки для каждой гаметы (по одному аллелю из пары), затем «➕ Гамета».', 'Tap the keys for each gamete (one allele per pair), then “➕ Gamete”.')}</div>
        <div class="mg-slots">${slots.map((s, i) => `<button type="button" class="mg-slot ${i === active && !finished ? 'act' : ''} ${res ? res.st[i] || '' : ''}" data-s="${i}">${s.length ? C.htmlStr(s) : '—'}</button>`).join('')}</div>
        ${res && res.msgs.length ? `<div class="mg-msg">${res.msgs.map(esc).join('<br>')}</div>` : ''}
        ${res && !res.ok ? `<div class="mg-sol">💡 ${esc(spec.solution)}</div>` : ''}
        ${finished ? '' : keypad(spec.keys) + `<div class="mg-ctl"><button type="button" class="game-mini-btn secondary" id="mgBs">⌫</button><button type="button" class="game-mini-btn secondary" id="mgClr">🗑</button><button type="button" class="game-mini-btn secondary" id="mgAdd">➕ ${L(lang, 'Gameta', 'Гамета', 'Gamete')}</button><button type="button" class="masala-primary-btn" id="mgChk" style="flex:1">✔ ${L(lang, 'Tekshirish', 'Проверить', 'Check')}</button></div>`}`;
      if (finished) return;
      mount.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { active = +b.getAttribute('data-s'); draw(); }));
      mount.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { if (slots[active].length < need) { slots[active].push(b.getAttribute('data-k')); draw(); } }));
      mount.querySelector('#mgBs').addEventListener('click', () => { slots[active].pop(); draw(); });
      mount.querySelector('#mgClr').addEventListener('click', () => { slots[active] = []; draw(); });
      mount.querySelector('#mgAdd').addEventListener('click', () => { if (slots.length < spec.expected.length + 2) { slots.push([]); active = slots.length - 1; draw(); } });
      mount.querySelector('#mgChk').addEventListener('click', () => {
        const seen = {}, st = [], msgs = []; let ok = true;
        slots.forEach((s, i) => {
          if (!s.length) { st[i] = ''; return; }
          if (s.length !== need) { st[i] = 'bad'; ok = false; msgs.push(C.plainStr(s) + ': ' + L(lang, 'to‘liq emas — har juftdan bittadan allel kerak', 'неполная — нужен по одному аллелю из каждой пары', 'incomplete — one allele from each pair')); return; }
          const k = C.canon(s, spec.order);
          if (spec.expected.indexOf(k) < 0) { st[i] = 'bad'; ok = false; msgs.push(C.plainStr(s) + ': ' + L(lang, 'bu genotipda bunday gameta hosil bo‘lmaydi', 'такая гамета не образуется', 'this gamete cannot form')); }
          else if (seen[k]) { st[i] = 'bad'; ok = false; msgs.push(C.plainStr(s) + ': ' + L(lang, 'takror yozilgan', 'повтор', 'duplicate')); }
          else { seen[k] = 1; st[i] = 'ok'; }
        });
        const miss = spec.expected.filter((k) => !seen[k]).length;
        if (miss) { ok = false; msgs.push(L(lang, 'Yetishmaydigan gametalar: ' + miss + ' ta (kerak: ' + spec.expected.length + ' xil)', 'Не хватает гамет: ' + miss + ' (нужно: ' + spec.expected.length + ')', 'Missing gametes: ' + miss + ' (need: ' + spec.expected.length + ')')); }
        finished = true; draw({ st, msgs, ok }); onChecked(ok);
      });
    }
    draw();
  }

  function gameteView(mount, task, lang, h, stg) {
    const spec = { genotype: task.genotype, order: task.order, keys: task.keys, expected: task.expected, solution: task.solution, linkText: task.linkText };
    mount.innerHTML = `<div id="mgGb"></div><div id="mgGq"></div><div id="mgExT"></div>`;
    window.MasalaExplain.attach(mount.querySelector('#mgExT'), lang, () => BANK.detailOf(stg, task, lang), { color: false, onOpen: () => { if (!h.isDone()) h.help(); } });
    gameteBuilder(mount.querySelector('#mgGb'), spec, lang, (ok) => {
      if (!ok) { h.fail(); h.done(); return; }
      if (task.question) mcqBlock(mount.querySelector('#mgGq'), task.question, lang, { hints: false, detail: () => BANK.detailOf(stg, task, lang) }, (c) => { if (!c) h.fail(); h.done(); });
      else h.done();
    });
  }

  function punnettView(mount, task, lang, h, stg) {
    const ord = task.order, n2 = ord.length * 2, NR = task.rows.length, NC = task.cols.length;
    const st = {}, tok = {}; let sel = null, contUsed = false, qShown = false, exOpen = false, phase = task.mode === 'full' ? 'gam' : 'grid', msg = '';
    const K = (r, c) => r + ',' + c; const cor = (r, c) => task.cells[r][c];
    const isOk = (k) => st[k] === 'ok' || st[k] === 'pre';
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const k = K(r, c); tok[k] = []; st[k] = ''; if (task.mode === 'sparse' && task.hidden.indexOf(k) < 0) { tok[k] = cor(r, c).slice(); st[k] = 'pre'; } }
    const allDone = () => Object.keys(st).every(isOk);

    function gametePhase() {
      mount.innerHTML = `<div class="mg-parents">P: ♂ ${C.htmlStr(task.father)} × ♀ ${C.htmlStr(task.mother)}</div><div id="mgGp"></div>`;
      const gp = mount.querySelector('#mgGp');
      const stepB = (who) => {
        const tk = who === 'f' ? task.father : task.mother, gs = who === 'f' ? task.cols : task.rows;
        const spec = { genotype: tk, order: ord, keys: task.keys, expected: gs.map((g) => C.canon(g, ord)), solution: L(lang, 'Gametalar: ', 'Гаметы: ', 'Gametes: ') + gs.map(C.plainStr).join(', ') };
        const wrap = document.createElement('div');
        wrap.innerHTML = `<h4 class="mg-h">${who === 'f' ? '♂ ' + L(lang, 'Ota gametalari (ustunlar)', 'Гаметы отца (столбцы)', 'Father gametes (columns)') : '♀ ' + L(lang, 'Ona gametalari (satrlar)', 'Гаметы матери (строки)', 'Mother gametes (rows)')}</h4><div></div><div class="mg-nextrow"></div>`;
        gp.innerHTML = ''; gp.appendChild(wrap);
        gameteBuilder(wrap.children[1], spec, lang, (ok) => {
          if (!ok) h.fail();
          const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'masala-primary-btn'; nb.textContent = who === 'f' ? '→ ' + L(lang, 'Ona gametalari', 'Гаметы матери', 'Mother gametes') : '→ ' + L(lang, 'Pennet katagi', 'Решётка Пеннета', 'Punnett square');
          nb.addEventListener('click', () => { if (who === 'f') stepB('m'); else { phase = 'grid'; draw(); } });
          wrap.querySelector('.mg-nextrow').appendChild(nb);
        });
      };
      stepB('f');
    }

    function check(r, c) {
      const k = K(r, c); if (tok[k].length < n2) return;
      if (C.canon(tok[k], ord) === C.canon(cor(r, c), ord)) { st[k] = 'ok'; msg = ''; }
      else { st[k] = 'bad'; h.fail(); msg = L(lang, 'Xato: ota gametasi ' + C.plainStr(task.cols[c]) + ', ona gametasi ' + C.plainStr(task.rows[r]), 'Ошибка: гамета отца ' + C.plainStr(task.cols[c]) + ', гамета матери ' + C.plainStr(task.rows[r]), 'Wrong: father gamete ' + C.plainStr(task.cols[c]) + ', mother gamete ' + C.plainStr(task.rows[r])); }
    }
    function lineDone() { for (let r = 0; r < NR; r++) if (!isOk(K(r, 0))) return false; for (let c = 0; c < NC; c++) if (!isOk(K(0, c))) return false; return true; }

    function draw() {
      if (phase === 'gam') { gametePhase(); return; }
      const small = n2 > 4 ? ' sm' : '';
      const head = `<tr><th class="mg-corner">♀＼♂</th>${task.cols.map((g) => `<th class="mg-hd">${C.htmlStr(g)}</th>`).join('')}</tr>`;
      const rowsH = task.rows.map((rg, r) => `<tr><th class="mg-hd">${C.htmlStr(rg)}</th>${task.cols.map((cg, c) => { const k = K(r, c); const empty = !tok[k].length && !isOk(k);
        return `<td class="mg-cell${small} ${st[k] || (empty ? 'empty' : 'typing')} ${sel === k ? 'sel' : ''}" data-r="${r}" data-c="${c}">${tok[k].length ? C.htmlStr(tok[k]) : ''}</td>`; }).join('')}</tr>`).join('');
      const partial = task.mode === 'partial';
      mount.innerHTML = `<div class="mg-parents">P: ♂ ${C.htmlStr(task.father)} × ♀ ${C.htmlStr(task.mother)}</div>
        <div class="mg-hintline">${task.mode === 'sparse' ? L(lang, 'Sariq kataklarni to‘ldiring (qolganlari tayyor).', 'Заполните жёлтые клетки (остальные готовы).', 'Fill the yellow cells (others are given).') : partial ? L(lang, 'Avval birinchi qator va birinchi ustunni to‘ldiring.', 'Сначала заполните первую строку и первый столбец.', 'First fill the first row and first column.') : L(lang, 'Katakni bosing; yana bossangiz satr, keyin ustun gametasi qo‘shiladi. Yoki tugmalardan foydalaning.', 'Нажмите клетку; повторные нажатия добавляют гамету строки, затем столбца. Или кнопки.', 'Tap a cell; extra taps add the row gamete, then the column gamete. Or use keys.')}</div>
        <div class="mg-scroll"><table class="mg-table"><tbody>${head}${rowsH}</tbody></table></div>
        <div class="mg-msg" id="mgMsg" ${msg ? '' : 'style="display:none"'}>${esc(msg)}</div>
        ${allDone() ? '' : keypad(task.keys) + `<div class="mg-ctl"><button type="button" class="game-mini-btn secondary" id="mgBs">⌫</button><button type="button" class="game-mini-btn secondary" id="mgClr">🗑</button><button type="button" class="game-mini-btn secondary" id="mgStep">👣 ${L(lang, 'Qadamni ko‘rsat', 'Показать шаг', 'Show step')}</button><button type="button" class="game-mini-btn secondary" id="mgSol">💡</button></div>
        ${partial && !contUsed ? `<button type="button" class="masala-primary-btn" id="mgCont" ${lineDone() ? '' : 'disabled'} style="margin-top:6px">▶ ${L(lang, 'Namunadan davom ettir', 'Продолжить по образцу', 'Continue from the pattern')}</button>` : ''}`}
        <div id="mgQ"></div><div id="mgExT"></div>`;
      window.MasalaExplain.attach(mount.querySelector('#mgExT'), lang, () => BANK.detailOf(stg, task, lang), { color: false, open: exOpen, onOpen: () => { exOpen = true; if (!h.isDone()) h.help(); } });
      mount.querySelectorAll('.mg-cell').forEach((td) => td.addEventListener('click', () => tap(+td.getAttribute('data-r'), +td.getAttribute('data-c'))));
      mount.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => addTok(b.getAttribute('data-k'))));
      const q = (s) => mount.querySelector(s);
      if (q('#mgBs')) q('#mgBs').addEventListener('click', () => { if (!sel || isOk(sel)) return; tok[sel].pop(); st[sel] = ''; msg = ''; draw(); });
      if (q('#mgClr')) q('#mgClr').addEventListener('click', () => { if (!sel || isOk(sel)) return; tok[sel] = []; st[sel] = ''; msg = ''; draw(); });
      if (q('#mgStep')) q('#mgStep').addEventListener('click', () => { for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const k = K(r, c); if (!isOk(k)) { tok[k] = cor(r, c).slice(); st[k] = 'ok'; sel = null; msg = L(lang, 'Ko‘rsatilgan qadam: ' + C.plainStr(task.rows[r]) + ' + ' + C.plainStr(task.cols[c]), 'Показан шаг: ' + C.plainStr(task.rows[r]) + ' + ' + C.plainStr(task.cols[c]), 'Step shown: ' + C.plainStr(task.rows[r]) + ' + ' + C.plainStr(task.cols[c])); h.help(); draw(); return; } } });
      if (q('#mgSol')) q('#mgSol').addEventListener('click', () => { for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const k = K(r, c); if (!isOk(k)) { tok[k] = cor(r, c).slice(); st[k] = 'ok'; } } msg = ''; h.help(); draw(); });
      if (q('#mgCont')) q('#mgCont').addEventListener('click', () => { contUsed = true; for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const k = K(r, c); if (!isOk(k)) { tok[k] = cor(r, c).slice(); st[k] = 'pre'; } } draw(); });
      if (allDone() && !qShown) { qShown = true; const qm = q('#mgQ'); mcqBlock(qm, task.question, lang, { hints: false, detail: () => BANK.detailOf(stg, task, lang) }, (ok) => { if (!ok) h.fail(); h.done(); }); }
      else if (allDone() && qShown) { /* savol allaqachon ko'rsatilgan: qayta chizishda saqlanadi */ }
    }
    function tap(r, c) {
      const k = K(r, c); if (isOk(k)) return;
      if (sel !== k) { sel = k; draw(); return; }
      const t = tok[k];
      if (!t.length) tok[k] = task.rows[r].slice();
      else if (t.length === ord.length && C.canon(t, ord) === C.canon(task.rows[r], ord)) tok[k] = t.concat(task.cols[c]);
      else return;
      st[k] = ''; check(r, c); draw();
    }
    function addTok(t) {
      if (!sel || isOk(sel) || tok[sel].length >= n2) return;
      tok[sel].push(t); st[sel] = ''; const [r, c] = sel.split(',').map(Number); check(r, c); draw();
    }
    draw();
  }

  // ==================== 4. BOSQICH SIKLI (NAMUNA -> MASHQ -> 3/3 yoki 2/2) ====================
  function runStage(body, lang, stageId, hubState) {
    stopTimer();
    const stg = BANK.getStageById(stageId); if (!stg) return;
    const sample = BANK.sample(stg, lang); const progress = loadP();
    let phase = 'sample', streak = 0, errors = 0, task = null, flags = null; const t0 = Date.now();
    const need = stg.need;
    const back = () => genHub(body, lang, hubState);

    function nextProblem() { task = stg.generate(lang); flags = { failed: false, helped: false, finished: false }; render(); }
    function pill() { const el = document.getElementById('mgPill'); if (el) el.innerHTML = pillHtml(); const ee = document.getElementById('mgErr'); if (ee) ee.textContent = '❌ ' + errors; }
    function pillHtml() { let d = ''; for (let i = 0; i < need; i++) d += `<span class="streak-dot ${i < streak ? 'filled' : ''}">${i < streak ? '✓' : (i + 1)}</span>`; return d + `<span class="streak-txt">${streak}/${need}</span>`; }
    const h = {
      fail() { if (!flags.failed) { flags.failed = true; streak = 0; errors++; pill(); } },
      help() { flags.helped = true; },
      isDone() { return flags.finished; },
      done() {
        if (flags.finished) return; flags.finished = true;
        if (!flags.failed && !flags.helped) streak++; pill();
        const box = document.getElementById('mgNext'); if (!box) return;
        const msgTxt = flags.failed ? L(lang, '❌ Xato bo‘ldi — hisob 0 ga qaytdi. Yechimni ko‘rib chiqing.', '❌ Ошибка — серия сброшена.', '❌ Mistake — streak reset.') : flags.helped ? L(lang, '✅ Yordam ishlatildi — hisob o‘zgarmadi.', '✅ Использована помощь — серия не изменилась.', '✅ Help used — streak unchanged.') : L(lang, '✅ Barakalla!', '✅ Отлично!', '✅ Great!');
        box.innerHTML = `<div class="mqc-feedback ${flags.failed ? 'fb-err' : 'fb-ok'}"><div class="fb-head">${msgTxt}</div>${flags.failed && task.solution ? `<div class="fb-solution" style="white-space:pre-line">${esc(task.solution)}</div>` : ''}<button type="button" class="masala-primary-btn" id="mgNextBtn" style="margin-top:8px">${streak >= need ? '🏆 ' + L(lang, 'Bosqichni yakunlash', 'Завершить этап', 'Complete stage') : L(lang, 'Keyingi masala →', 'Следующая задача →', 'Next problem →')}</button></div>`;
        document.getElementById('mgNextBtn').addEventListener('click', () => { if (streak >= need) { phase = 'completed'; render(); } else nextProblem(); });
      }
    };

    function render() {
      const title = tt(stg.title, lang);
      if (phase === 'sample') {
        body.innerHTML = `<div class="masala-session-wrap"><div class="masala-session-top"><button type="button" id="mgBackHub" class="game-mini-btn secondary">← ${L(lang, 'Darajalar', 'Уровни', 'Levels')}</button><span class="ghc-badge">${stg.id} • ${L(lang, 'NAMUNA YECHIM', 'ПРИМЕР', 'WORKED EXAMPLE')}</span></div>
          <div class="card-panel masala-sample-card"><h4 class="msc-title">${esc(title)}</h4>
          <div class="msc-formula-box"><strong>📐 ${L(lang, 'Tayanch formula:', 'Формула:', 'Key formula:')}</strong> <span>${esc(sample.formula || '')}</span></div>
          <div class="msc-problem"><div class="msc-label">📝 ${L(lang, 'Namunaviy masala:', 'Пример:', 'Sample:')}</div><p>${esc(sample.problemText)}</p></div>
          <details class="mx-gloss-det"><summary>📚 ${L(lang, 'Atamalar lug‘ati (0 dan boshlovchilar uchun)', 'Словарь терминов', 'Glossary of terms')}</summary>${window.MasalaExplain.glossaryHtml(lang)}</details><div class="msc-steps"><div class="msc-label">🧩 ${L(lang, 'Batafsil yechim (har bir qadam tushuntirilgan):', 'Подробное решение:', 'Detailed solution:')}</div><div id="mgSmpEx"></div><div class="msc-answer-pill">✅ ${L(lang, 'Javob:', 'Ответ:', 'Answer:')} <strong>${esc(sample.answer)}</strong></div></div>
          <button type="button" id="mgBegin" class="masala-primary-btn">▶ ${L(lang, 'Mustaqil yechishni boshlash (0/' + need + ')', 'Начать (0/' + need + ')', 'Start practice (0/' + need + ')')}</button></div></div>`;
        document.getElementById('mgSmpEx').innerHTML = window.MasalaExplain.render(sample.steps, lang, { problem: sample.problemText, color: stg.kind === 'mcq' });
        document.getElementById('mgBackHub').addEventListener('click', back);
        document.getElementById('mgBegin').addEventListener('click', () => { phase = 'practice'; nextProblem(); });
        return;
      }
      if (phase === 'completed') {
        const el = dur((Date.now() - t0) / 1000); const p = loadP(); p.completedStages[stg.id] = { doneAt: Date.now(), errors, time: el }; saveP(p);
        const lv = BANK.chapters[stg.chapter - 1].levels[stg.level - 1]; const i = lv.stages.findIndex((s) => s.id === stg.id); const nx = lv.stages[i + 1];
        body.innerHTML = `<div class="card-panel masala-complete-card"><div style="font-size:44px">🎉</div><h3>${L(lang, stg.id + '-bosqich yakunlandi!', 'Этап ' + stg.id + ' пройден!', 'Stage ' + stg.id + ' complete!')}</h3>
          <p style="font-size:13px;margin:6px 0 12px">${L(lang, 'Vaqt: ' + el + ' • Xatolar: ' + errors, 'Время: ' + el + ' • Ошибок: ' + errors, 'Time: ' + el + ' • Errors: ' + errors)}</p>
          <div style="display:flex;flex-direction:column;gap:8px">${nx ? `<button type="button" id="mgGoNext" class="masala-primary-btn">⏭ ${L(lang, 'Keyingi bosqich: ', 'Следующий этап: ', 'Next stage: ')}${nx.id}</button>` : ''}<button type="button" id="mgHub" class="game-mini-btn secondary">← ${L(lang, 'Darajalarga qaytish', 'К уровням', 'Back to levels')}</button></div></div>`;
        if (nx) document.getElementById('mgGoNext').addEventListener('click', () => runStage(body, lang, nx.id, hubState));
        document.getElementById('mgHub').addEventListener('click', back);
        return;
      }
      body.innerHTML = `<div class="masala-session-wrap"><div class="masala-session-top"><button type="button" id="mgBackHub" class="game-mini-btn secondary">← ${L(lang, 'Chiqish', 'Выход', 'Exit')}</button><button type="button" id="mgSmp" class="game-mini-btn secondary">📖</button><div class="streak-pill" id="mgPill">${pillHtml()}</div></div>
        <div class="card-panel masala-quiz-card"><div class="mqc-meta"><span>${esc(title)}</span><span id="mgErr">❌ ${errors}</span></div><div id="mgTask"></div><div id="mgNext"></div></div></div>`;
      document.getElementById('mgBackHub').addEventListener('click', back);
      document.getElementById('mgSmp').addEventListener('click', () => { phase = 'sample'; render(); });
      const m = document.getElementById('mgTask');
      if (stg.kind === 'mcq') mcqBlock(m, task, lang, { hints: true, onHint: () => h.help(), detail: () => BANK.detailOf(stg, task, lang) }, (ok) => { if (!ok) h.fail(); h.done(); });
      else if (stg.kind === 'gamete') gameteView(m, task, lang, h, stg);
      else punnettView(m, task, lang, h, stg);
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
        ${locked ? `<div class="mqc-feedback ${chosen === q.correctIndex ? 'fb-ok' : 'fb-err'}"><div class="fb-head">${chosen === q.correctIndex ? '✅' : '❌ ' + L(lang, 'Xato (' + q.stageId + '-bosqich mavzusi)', 'Ошибка (тема ' + q.stageId + ')', 'Wrong (topic ' + q.stageId + ')')}</div><div class="fb-solution" style="white-space:pre-line">${esc(q.fullSolution)}</div><div id="mgExQ"></div><button type="button" id="mgNx" class="masala-primary-btn" style="margin-top:8px">${qi + 1 < cfg.qs.length ? L(lang, 'Keyingi savol →', 'Далее →', 'Next →') : '📋 ' + L(lang, 'Hisobotni ko‘rish', 'Показать отчёт', 'View report')}</button></div>` : ''}</div></div>`;
      if (locked) window.MasalaExplain.attach(document.getElementById('mgExQ'), lang, () => BANK.detailOf(BANK.getStageById(q.stageId), q, lang), { problem: q.problemText, color: BANK.getStageById(q.stageId).kind === 'mcq' });
      document.getElementById('mgAbort').addEventListener('click', back);
      body.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => { if (locked) return; chosen = +b.getAttribute('data-o'); locked = true; if (chosen === q.correctIndex) correct++; else { errs++; if (wrong.indexOf(q.stageId) < 0) wrong.push(q.stageId); } drawQ(); }));
      const nx = document.getElementById('mgNx'); if (nx) nx.addEventListener('click', () => { if (qi + 1 < cfg.qs.length) { qi++; chosen = -1; locked = false; drawQ(); } else { stopTimer(); finish(); } });
    }
    function finish() {
      const tm = dur(Math.max(1, Math.round((Date.now() - t0) / 1000))); const total = cfg.qs.length; const passed = correct >= cfg.pass;
      const p = loadP(); if (passed) { p.completedLevels[cfg.code] = { doneAt: Date.now(), score: correct + '/' + total, time: tm }; saveP(p); }
      const stu = loadS(); const nm = (stu.name || '').trim() || L(lang, 'O‘quvchi', 'Ученик', 'Student'); const cl = (stu.sClass || '').trim() || '-';
      const V = window.BioHelixMasalaVerifier; const code = V ? V.computeVerificationCode({ studentName: nm, studentClass: cl, level: cfg.code, correctCount: correct, totalCount: total, errorsCount: errs, timeStr: tm }) : '----';
      const pct = Math.round(correct / total * 1000) / 10;
      const rec = wrong.length ? L(lang, 'Tavsiya: ' + wrong.join(', ') + ' bosqichlarini takrorlang.', 'Рекомендация: повторите этапы ' + wrong.join(', ') + '.', 'Recommendation: review stages ' + wrong.join(', ') + '.') : L(lang, 'A’lo natija!', 'Отличный результат!', 'Excellent!');
      const report = ['🧬 BIOHELIX — MASALA YECHISH HISOBOTI', '👤 O‘quvchi: ' + nm, '🏫 Sinf: ' + cl, '📊 Daraja: ' + cfg.code + '-daraja', '📚 Bo‘lim: Genetika, ' + cfg.ch + '-bob' + (cfg.lvl ? ', ' + cfg.lvl + '-daraja' : ''), '✅ Natija: ' + correct + '/' + total + ' (' + pct + '%)', '❌ Xatolar: ' + errs + ' ta', '⏱ Vaqt: ' + tm, '🔐 Nazorat kodi: ' + code].join('\n');
      body.innerHTML = `<div class="masala-session-wrap"><div class="card-panel masala-report-card"><div class="mrc-badge ${passed ? 'pass' : 'retry'}">${passed ? '🏆 ' + L(lang, 'MUVAFFAQIYATLI O‘TDI', 'УСПЕШНО', 'PASSED') : '📘 ' + L(lang, 'QAYTA MASHQ TAVSIYA ETILADI', 'РЕКОМЕНДУЕТСЯ ПОВТОРИТЬ', 'PRACTICE RECOMMENDED')}</div>
        <h3 class="mrc-title">${esc(cfg.title)}</h3><p class="mrc-rec">${esc(rec)}</p><pre id="mgRep" class="masala-report-box">${esc(report)}</pre>
        <button type="button" id="mgCopy" class="masala-copy-btn">📋 ${L(lang, 'Hisobotni nusxalash', 'Скопировать отчёт', 'Copy report')}</button><div id="mgToast" class="masala-copy-toast hidden">✅ ${L(lang, 'Nusxalandi! O‘qituvchiga yuboring.', 'Скопировано! Отправьте учителю.', 'Copied! Send it to your teacher.')}</div>
        <div style="display:flex;gap:8px;margin-top:12px"><button type="button" id="mgRetry" class="game-mini-btn secondary" style="flex:1">🔄 ${L(lang, 'Qayta', 'Заново', 'Retry')}</button><button type="button" id="mgHubB" class="game-mini-btn secondary" style="flex:1">← ${L(lang, 'Darajalar', 'Уровни', 'Levels')}</button></div></div></div>`;
      document.getElementById('mgCopy').addEventListener('click', () => { const fn = V && V.copyTextUniversal; if (!fn) return; fn(report, (ok) => { const t = document.getElementById('mgToast'); if (t && ok) t.classList.remove('hidden'); }); });
      document.getElementById('mgRetry').addEventListener('click', () => { const again = cfg.code % 100 === 10 ? (cfg.ch === 1 ? BANK.exam1(lang) : BANK.examChapter(cfg.ch, lang, 15)) : cfg.qs.map((q) => Object.assign({}, BANK.getStageById(q.stageId).examQ(lang), { index: q.index, stageId: q.stageId, stageTitle: q.stageTitle })); runAssessment(body, lang, hubState, Object.assign({}, cfg, { qs: again })); });
      document.getElementById('mgHubB').addEventListener('click', back);
    }
    drawQ();
  }
})();
