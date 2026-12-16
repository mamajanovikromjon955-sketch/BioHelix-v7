// ============================================================================
// BIOHELIX V9.8.0 — MASALALAR: «HISOBOTLAR» BO'LIMI
// Har bir yo'nalish (DNK, Genetika, ATF, Mitoz-meyoz, Fotosintez, Oziq moddalar, Ekologiya),
// har bir bob va har bir daraja bo'yicha JPG hisobot. Yo'nalish tugallanmagan bo'lsa ham ishlaydi:
// bajarilgan, jarayondagi va boshlanmagan bosqichlar alohida ko'rsatiladi.
// ============================================================================
(function (root) {
  'use strict';
  const W = root;
  const SK = 'biohelix_masala_student_v1';
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const L = (lang, uz, ru, en) => (lang === 'ru' ? ru : (lang === 'en' ? en : uz));
  const tt = (x, lang) => (x == null ? '' : (typeof x === 'string' ? x : (x[lang] || x.uz || '')));
  const dur = (sec) => { const s = Math.max(0, Math.floor(sec || 0)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const FONT = 'system-ui, -apple-system, sans-serif';

  // ---------- Yo'nalishlar ro'yxati ----------
  function trackList() {
    const info = W.MasalaTrackInfo || { EXT: {}, PK_GEN: 'biohelix_genetika_progress_v1' };
    const list = [];
    if (W.MASALA_DNK_BANK) list.push({ key: 'dnk', icon: '🧬', file: 'DNK', off: 0, pk: 'biohelix_masala_progress_v1', name: { uz: 'DNK, RNK va Oqsil', ru: 'ДНК, РНК и Белок', en: 'DNA, RNA & Protein' }, kind: 'dnk' });
    if (W.MASALA_GENETIKA_BANK) list.push({ key: 'gen', icon: '🧪', file: 'Genetika', off: 0, pk: info.PK_GEN, name: { uz: 'Genetika', ru: 'Генетика', en: 'Genetics' }, kind: 'bank', bank: () => W.MASALA_GENETIKA_BANK });
    Object.keys(info.EXT).forEach((k) => { const e = info.EXT[k]; if (e.bank()) list.push({ key: k, icon: e.icon, file: e.file, off: e.off, pk: e.pk, name: e.name, kind: 'bank', bank: e.bank }); });
    return list;
  }

  function loadProgress(pk) {
    try { const p = JSON.parse(localStorage.getItem(pk) || '{}'); return { completedStages: p.completedStages || {}, stageStats: p.stageStats || {} }; } catch (e) { return { completedStages: {}, stageStats: {} }; }
  }
  function loadStudent() { try { const s = JSON.parse(localStorage.getItem(SK) || '{}'); return { name: s.name || '', sClass: s.sClass || '' }; } catch (e) { return { name: '', sClass: '' }; } }
  function saveStudent(s) { try { localStorage.setItem(SK, JSON.stringify(s)); } catch (e) {} }

  // ---------- Model: yo'nalish -> bob -> daraja -> bosqich ----------
  const stripSt = (t) => t.replace(/^(\d+\.\d+-bosqich|Этап \d+\.\d+|Stage \d+\.\d+)\.\s*/i, '');
  const stripLv = (t) => t.replace(/^(\d+-daraja|Уровень \d+|Level \d+)\.\s*/i, '');
  function buildModel(tr, lang) {
    const prog = loadProgress(tr.pk);
    const mkStage = (st, need) => {
      const done = Boolean(prog.completedStages[st.id]);
      const stat = prog.stageStats[st.id] || {};
      const rec = prog.completedStages[st.id] || {};
      let timeSec = stat.timeSec || 0;
      if (!timeSec && rec.time) { const pr = String(rec.time).split(':').map(Number); if (pr.length === 2 && !isNaN(pr[0]) && !isNaN(pr[1])) timeSec = pr[0] * 60 + pr[1]; }
      const hasStats = Object.keys(stat).length > 0;
      const attempts = hasStats ? (stat.attempts || 0) : (done ? need : 0);
      const correct = hasStats ? (stat.correct || 0) : (done ? need : 0);
      const errors = typeof stat.errors === 'number' ? stat.errors : (typeof rec.errors === 'number' ? rec.errors : 0);
      const best = done ? need : (stat.bestStreak || 0);
      return { id: st.id, title: stripSt(tt(st.title, lang)), done, started: done || attempts > 0 || best > 0, need, best, attempts, correct, errors, timeSec };
    };
    let chapters;
    if (tr.kind === 'dnk') {
      const D = W.MASALA_DNK_BANK;
      chapters = [{ id: 1, title: L(lang, 'Barcha darajalar', 'Все уровни', 'All levels'), levels: D.levels.map((lv) => ({ level: lv.level, title: stripLv(tt(lv.title, lang)), stages: lv.stages.map((s) => mkStage(s, 3)) })) }];
    } else {
      const B = tr.bank();
      chapters = B.chapters.map((ch) => ({ id: ch.id, title: tt(ch.title, lang).replace(/^\d+-bob\.\s*|^Глава \d+\.\s*|^Chapter \d+\.\s*/i, ''), levels: ch.levels.map((lv) => ({ level: lv.level, title: tt(lv.title, lang), stages: lv.stages.map((s) => mkStage(s, s.need || 3)) })) }));
    }
    const agg = (stages) => {
      const a = { total: stages.length, done: 0, started: 0, correct: 0, attempts: 0, errors: 0, timeSec: 0 };
      stages.forEach((s) => { if (s.done) a.done++; else if (s.started) a.started++; a.correct += s.correct; a.attempts += s.attempts; a.errors += s.errors; a.timeSec += s.timeSec; });
      a.pct = a.total ? Math.round(a.done / a.total * 100) : 0; return a;
    };
    chapters.forEach((ch) => {
      ch.levels.forEach((lv) => { lv.a = agg(lv.stages); });
      ch.a = agg([].concat.apply([], ch.levels.map((lv) => lv.stages)));
    });
    return { tr, chapters, a: agg([].concat.apply([], chapters.map((ch) => [].concat.apply([], ch.levels.map((lv) => lv.stages))))) };
  }

  // ---------- Kanvas yordamchilari ----------
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
  function fit(ctx, text, maxW) { if (ctx.measureText(text).width <= maxW) return text; let t = text; while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1); return t + '…'; }
  const stColor = (a) => (a.done === a.total && a.total ? '#059669' : (a.done > 0 || a.started > 0 ? '#D97706' : '#64748B'));

  // scope: {type:'level'|'chapter'|'track', ch, lv}
  function renderReport(model, scope, lang) {
    const tr = model.tr; const stu = loadStudent();
    const nm = stu.name.trim() || L(lang, 'O‘quvchi', 'Ученик', 'Student'); const cl = stu.sClass.trim() || '-';
    const ch = scope.ch != null ? model.chapters.find((c) => c.id === scope.ch) : null;
    const lv = (ch && scope.lv != null) ? ch.levels.find((l) => l.level === scope.lv) : null;
    const trName = tt(tr.name, lang);
    let title, subtitle, a, rows, cols, codeLevel;
    if (scope.type === 'level') {
      title = L(lang, 'DARAJA HISOBOTI', 'ОТЧЁТ ПО УРОВНЮ', 'LEVEL REPORT');
      subtitle = trName + (tr.kind === 'dnk' ? '' : ' • ' + ch.id + '-bob') + ' • ' + lv.level + L(lang, '-daraja', '-й уровень', '-level');
      a = lv.a; codeLevel = tr.off + ch.id * 100 + lv.level;
      cols = [['label', L(lang, 'Bosqich', 'Этап', 'Stage'), 56, 'l'], ['status', L(lang, 'Holat', 'Статус', 'Status'), 470, 'l'], ['streak', L(lang, 'Seriya', 'Серия', 'Streak'), 610, 'l'], ['score', L(lang, 'To‘g‘ri', 'Верно', 'Correct'), 690, 'l'], ['err', L(lang, 'Xato', 'Ошибки', 'Errors'), 785, 'l'], ['time', L(lang, 'Vaqt', 'Время', 'Time'), 850, 'l']];
      rows = lv.stages.map((s, i) => ({ kind: 'row', label: (ch.id + '.' + lv.level + '.' + (i + 1)) + '  ' + s.title, a: { total: 1, done: s.done ? 1 : 0, started: s.started && !s.done ? 1 : 0 }, status: s.done ? 'done' : (s.started ? 'prog' : 'none'), streak: (s.done ? s.need : s.best) + '/' + s.need, score: s.attempts ? (s.correct + '/' + s.attempts) : '0/0', err: String(s.errors), time: dur(s.timeSec) }));
    } else {
      title = scope.type === 'chapter' ? L(lang, 'BOB HISOBOTI', 'ОТЧЁТ ПО ГЛАВЕ', 'CHAPTER REPORT') : L(lang, 'YO‘NALISH HISOBOTI', 'ОТЧЁТ ПО НАПРАВЛЕНИЮ', 'TRACK REPORT');
      subtitle = trName + (scope.type === 'chapter' ? ' • ' + ch.id + '-bob: ' + ch.title : '');
      a = scope.type === 'chapter' ? ch.a : model.a;
      codeLevel = scope.type === 'chapter' ? tr.off + ch.id * 100 + 99 : tr.off + 999;
      cols = [['label', L(lang, 'Daraja', 'Уровень', 'Level'), 56, 'l'], ['status', L(lang, 'Bosqichlar', 'Этапы', 'Stages'), 470, 'l'], ['streak', '%', 600, 'l'], ['score', L(lang, 'To‘g‘ri', 'Верно', 'Correct'), 670, 'l'], ['err', L(lang, 'Xato', 'Ошибки', 'Errors'), 780, 'l'], ['time', L(lang, 'Vaqt', 'Время', 'Time'), 845, 'l']];
      rows = [];
      (scope.type === 'chapter' ? [ch] : model.chapters).forEach((c) => {
        if (scope.type === 'track' && tr.kind !== 'dnk') rows.push({ kind: 'head', label: c.id + '-bob. ' + c.title, a: c.a, status: c.a.done + '/' + c.a.total, streak: c.a.pct + '%', score: c.a.attempts ? c.a.correct + '/' + c.a.attempts : '0/0', err: String(c.a.errors), time: dur(c.a.timeSec) });
        c.levels.forEach((l) => rows.push({ kind: 'row', label: (tr.kind === 'dnk' ? l.level + '-daraja' : c.id + '.' + l.level) + '  ' + l.title, a: l.a, status: l.a.done + '/' + l.a.total + (l.a.started ? ' (+' + l.a.started + ')' : ''), streak: l.a.pct + '%', score: l.a.attempts ? l.a.correct + '/' + l.a.attempts : '0/0', err: String(l.a.errors), time: dur(l.a.timeSec), statusIsText: true }));
      });
    }
    const V = W.BioHelixMasalaVerifier;
    const code = V ? V.computeVerificationCode({ studentName: nm, studentClass: cl, level: codeLevel, correctCount: a.done, totalCount: a.total, errorsCount: a.errors, timeStr: dur(Math.max(1, a.timeSec)) }) : 'BH-' + codeLevel;
    const now = new Date(); const p2 = (n) => String(n).padStart(2, '0');
    const dateStr = now.getFullYear() + '-' + p2(now.getMonth() + 1) + '-' + p2(now.getDate()) + ' ' + p2(now.getHours()) + ':' + p2(now.getMinutes());

    const Wd = 960, rowH = 44, scale = 2, tblY = 360;
    const H = tblY + 52 + rows.length * rowH + 130;
    const cv = document.createElement('canvas'); cv.width = Wd * scale; cv.height = H * scale;
    const ctx = cv.getContext('2d'); ctx.scale(scale, scale);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, Wd, H);   // JPG shaffof fonni qo'llamaydi
    ctx.fillStyle = '#F0FDF9'; ctx.fillRect(0, 0, Wd, H);
    ctx.fillStyle = '#FFFFFF'; rr(ctx, 24, 24, Wd - 48, H - 48, 22); ctx.fill(); ctx.strokeStyle = '#A7F3D0'; ctx.lineWidth = 2; ctx.stroke();
    const g = ctx.createLinearGradient(24, 24, Wd - 24, 146); g.addColorStop(0, '#064E3B'); g.addColorStop(1, '#0D9488');
    ctx.fillStyle = g; rr(ctx, 24, 24, Wd - 48, 122, 22); ctx.fill(); ctx.fillRect(24, 110, Wd - 48, 36);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 32px ' + FONT; ctx.fillText(tr.icon + ' BIOHELIX — ' + title, 52, 74);
    ctx.fillStyle = '#A7F3D0'; ctx.font = '600 19px ' + FONT; ctx.fillText(fit(ctx, subtitle, Wd - 104), 52, 114);
    ctx.fillStyle = '#ECFDF5'; ctx.font = '600 17px ' + FONT; ctx.textAlign = 'right'; ctx.fillText(dateStr, Wd - 52, 74); ctx.textAlign = 'left';

    ctx.fillStyle = '#F8FAFC'; rr(ctx, 48, 168, Wd - 96, 150, 14); ctx.fill(); ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#0F172A'; ctx.font = 'bold 22px ' + FONT;
    ctx.fillText('👤 ' + L(lang, 'O‘quvchi: ', 'Ученик: ', 'Student: ') + nm, 68, 202); ctx.fillText('🏫 ' + L(lang, 'Sinf: ', 'Класс: ', 'Class: ') + cl, 560, 202);
    const statusLabel = a.done === a.total && a.total ? L(lang, '✅ To‘liq tugallangan', '✅ Полностью завершён', '✅ Fully completed') : ((a.done > 0 || a.started > 0) ? L(lang, '⏳ Qisman bajarilgan (jarayonda)', '⏳ Частично выполнено', '⏳ Partially completed') : L(lang, '⬜ Hali boshlanmagan', '⬜ Ещё не начат', '⬜ Not started yet'));
    ctx.fillStyle = '#065F46'; ctx.font = 'bold 20px ' + FONT; ctx.fillText('📊 ' + L(lang, 'Holat: ', 'Статус: ', 'Status: ') + statusLabel, 68, 244);
    ctx.textAlign = 'right'; ctx.fillStyle = '#0D7A5F'; ctx.font = 'bold 26px ' + FONT; ctx.fillText(a.done + '/' + a.total + ' (' + a.pct + '%)', Wd - 68, 244); ctx.textAlign = 'left';
    ctx.fillStyle = '#475569'; ctx.font = '600 17px ' + FONT;
    ctx.fillText(L(lang, 'Tugallangan: ', 'Завершено: ', 'Completed: ') + a.done + '   •   ' + L(lang, 'Jarayonda: ', 'В процессе: ', 'In progress: ') + a.started + '   •   ' + L(lang, 'Boshlanmagan: ', 'Не начато: ', 'Not started: ') + (a.total - a.done - a.started), 68, 276);
    ctx.fillStyle = '#E2E8F0'; rr(ctx, 68, 290, Wd - 136, 14, 7); ctx.fill();
    if (a.pct > 0) { ctx.fillStyle = a.pct === 100 ? '#059669' : '#0EA5E9'; rr(ctx, 68, 290, Math.max(14, (Wd - 136) * a.pct / 100), 14, 7); ctx.fill(); }

    ctx.fillStyle = '#074E3C'; rr(ctx, 48, tblY, Wd - 96, 40, 10); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 17px ' + FONT; cols.forEach((c) => ctx.fillText(c[1], c[2], tblY + 26));
    rows.forEach((r, i) => {
      const y = tblY + 44 + i * rowH;
      ctx.fillStyle = r.kind === 'head' ? '#D1FAE5' : (i % 2 === 0 ? '#FFFFFF' : '#F8FAFC'); ctx.fillRect(48, y, Wd - 96, rowH);
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(48, y + rowH); ctx.lineTo(Wd - 48, y + rowH); ctx.stroke();
      ctx.fillStyle = '#0F172A'; ctx.font = (r.kind === 'head' ? 'bold 18px ' : '600 17px ') + FONT;
      ctx.fillText(fit(ctx, r.label, 385), 68, y + 28);
      const col = (r.status === 'done') ? '#059669' : (r.status === 'prog' ? '#D97706' : (r.status === 'none' ? '#64748B' : stColor(r.a)));
      ctx.fillStyle = col; ctx.font = 'bold 17px ' + FONT;
      const stTxt = r.status === 'done' ? L(lang, '✅ Tugallangan', '✅ Завершён', '✅ Completed') : (r.status === 'prog' ? L(lang, '⏳ Jarayonda', '⏳ В процессе', '⏳ In progress') : (r.status === 'none' ? L(lang, '⬜ Ishlanmagan', '⬜ Не начат', '⬜ Not started') : r.status));
      ctx.fillText(stTxt, cols[1][2], y + 28);
      ctx.fillStyle = '#1E293B'; ctx.font = '600 17px ' + FONT;
      ctx.fillText(r.streak, cols[2][2], y + 28); ctx.fillText(r.score, cols[3][2], y + 28); ctx.fillText(r.err, cols[4][2], y + 28); ctx.fillText(r.time, cols[5][2], y + 28);
    });
    const fy = tblY + 52 + rows.length * rowH;
    ctx.fillStyle = '#ECFDF5'; rr(ctx, 48, fy, Wd - 96, 90, 14); ctx.fill(); ctx.strokeStyle = '#6EE7B7'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#064E3B'; ctx.font = 'bold 19px ' + FONT;
    ctx.fillText(L(lang, 'Jami yechilgan: ', 'Всего решено: ', 'Total solved: ') + a.correct + '/' + a.attempts + '   •   ' + L(lang, 'Xatolar: ', 'Ошибок: ', 'Errors: ') + a.errors + '   •   ' + L(lang, 'Umumiy vaqt: ', 'Общее время: ', 'Total time: ') + dur(a.timeSec), 68, fy + 36);
    ctx.fillStyle = '#047857'; ctx.font = 'bold 19px ui-monospace, SFMono-Regular, Menlo, monospace'; ctx.fillText('🔐 ' + L(lang, 'Nazorat kodi: ', 'Код проверки: ', 'Verification code: ') + code, 68, fy + 68);

    const fileName = 'BioHelix_' + tr.file + (scope.type === 'chapter' ? '_' + ch.id + 'bob' : '') + (scope.type === 'level' ? '_' + ch.id + 'bob_' + lv.level + 'daraja' : '') + '_hisobot.jpg';
    const dataUrl = cv.toDataURL('image/jpeg', 0.92);
    cv.width = cv.height = 0;   // bitmap xotirasini darhol bo‘shatish (Play xotira talabi)
    return { dataUrl, fileName, title: title + ' — ' + subtitle };
  }

  // ---------- Ko'rinish ----------
  function modal(host, rep, lang) {
    host.innerHTML = `<div class="mg-png-backdrop" id="mrBg"><div class="mg-png-modal" role="dialog" aria-modal="true">
      <div class="mg-png-head"><strong>🖼️ JPG ${L(lang, 'Hisobot', 'Отчёт', 'Report')}</strong><button type="button" class="info-close" id="mrClose">✕</button></div>
      <div class="mg-png-body"><img src="${rep.dataUrl}" alt="JPG" class="mg-png-img" id="mrImg"/><p class="mr-hint">${L(lang, 'Rasmni bosib turib ham saqlashingiz mumkin.', 'Изображение можно сохранить долгим нажатием.', 'You can also long-press the image to save it.')}</p></div>
      <div class="mg-png-actions"><a href="${rep.dataUrl}" download="${esc(rep.fileName)}" class="masala-primary-btn mg-png-dl" id="mrDl">💾 ${L(lang, 'JPG saqlash', 'Сохранить JPG', 'Save JPG')}</a>
      <button type="button" class="game-mini-btn secondary" id="mrZoom">🔍 ${L(lang, 'Kattalashtirish', 'Увеличить', 'Zoom')}</button>
      <button type="button" class="game-mini-btn secondary" id="mrShare">📤 ${L(lang, 'Ulashish', 'Поделиться', 'Share')}</button></div></div></div>`;
    const close = () => { host.innerHTML = ''; };
    host.querySelector('#mrClose').addEventListener('click', close);
    host.querySelector('#mrBg').addEventListener('click', (e) => { if (e.target.id === 'mrBg') close(); });
    host.querySelector('#mrZoom').addEventListener('click', () => { const im = host.querySelector('#mrImg'); im.classList.toggle('mr-zoomed'); });
    host.querySelector('#mrShare').addEventListener('click', async () => {
      try {
        const blob = await (await fetch(rep.dataUrl)).blob(); const file = new File([blob], rep.fileName, { type: 'image/jpeg' });
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: rep.fileName }); return; }
      } catch (e) {}
      const a = document.createElement('a'); a.href = rep.dataUrl; a.download = rep.fileName; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    });
  }

  function open(container, lang, onBack, startKey) {
    const tracks = trackList(); if (!tracks.length) return;
    let cur = startKey && tracks.find((t) => t.key === startKey) ? startKey : tracks[0].key;
    function draw() {
      const tr = tracks.find((t) => t.key === cur); const model = buildModel(tr, lang); const stu = loadStudent();
      const bar = (p) => `<div class="mr-bar"><div class="mr-fill" style="width:${p}%"></div></div>`;
      const chHtml = model.chapters.map((c) => `<details class="mr-ch" ${model.chapters.length === 1 ? 'open' : ''}><summary><span class="mr-ch-t">${tr.kind === 'dnk' ? '' : c.id + '-bob. '}${esc(c.title)}</span><span class="mr-pct">${c.a.done}/${c.a.total}</span>${bar(c.a.pct)}</summary>
        <div class="mr-lv-list">${tr.kind === 'dnk' ? '' : `<button type="button" class="mr-jpg mr-jpg-ch" data-sc="chapter" data-ch="${c.id}">🖼 ${L(lang, 'Bob bo‘yicha JPG', 'JPG по главе', 'Chapter JPG')}</button>`}
        ${c.levels.map((l) => `<div class="mr-lv"><div class="mr-lv-main"><div class="mr-lv-t">${l.level}-${L(lang, 'daraja', 'уровень', 'level')} · ${esc(l.title)}</div><div class="mr-lv-s">${l.a.done}/${l.a.total}${l.a.started ? ' · ' + L(lang, 'jarayonda', 'в процессе', 'in progress') + ' ' + l.a.started : ''} · ${l.a.pct}%</div>${bar(l.a.pct)}</div><button type="button" class="mr-jpg" data-sc="level" data-ch="${c.id}" data-lv="${l.level}">🖼 JPG</button></div>`).join('')}</div></details>`).join('');
      container.innerHTML = `<div class="mg-bar"><button type="button" class="game-mini-btn secondary" id="mrBack">← ${L(lang, 'Yo‘nalishlar', 'Направления', 'Tracks')}</button></div>
        <div class="masala-hub"><div class="card-panel masala-hero-card"><h3 class="mhc-title">📑 ${L(lang, 'Hisobotlar', 'Отчёты', 'Reports')}</h3>
        <p class="mhc-sub">${L(lang, 'Yo‘nalish, bob yoki daraja bo‘yicha JPG hisobot. Tugallanmagan bo‘lsa ham tayyorlanadi.', 'JPG-отчёт по направлению, главе или уровню — даже если не всё пройдено.', 'JPG report per track, chapter or level — even if unfinished.')}</p>
        <div class="masala-student-row"><input type="text" id="mrName" class="masala-input" placeholder="${L(lang, 'O‘quvchi F.I.Sh (hisobot uchun)', 'Ф.И.О. ученика', 'Student full name')}" value="${esc(stu.name)}"/><input type="text" id="mrClass" class="masala-input masala-input-sm" placeholder="${L(lang, 'Sinf (10-A)', 'Класс (10-А)', 'Class (10-A)')}" value="${esc(stu.sClass)}"/></div></div>
        <div class="mr-chips">${tracks.map((t) => `<button type="button" class="mr-chip ${t.key === cur ? 'on' : ''}" data-tk="${t.key}">${t.icon} ${esc(tt(t.name, lang))}</button>`).join('')}</div>
        <div class="card-panel mr-sum"><div class="mr-sum-top"><strong>${tr.icon} ${esc(tt(tr.name, lang))}</strong><span class="mr-pct">${model.a.done}/${model.a.total} · ${model.a.pct}%</span></div>${bar(model.a.pct)}
        <button type="button" class="masala-primary-btn mr-all" data-sc="track">🖼 ${L(lang, 'Butun yo‘nalish bo‘yicha JPG hisobot', 'JPG-отчёт по всему направлению', 'Whole-track JPG report')}</button></div>
        ${chHtml}</div><div id="mrHost"></div>`;
      container.querySelector('#mrBack').addEventListener('click', () => { if (onBack) onBack(); });
      const upd = () => saveStudent({ name: container.querySelector('#mrName').value, sClass: container.querySelector('#mrClass').value });
      container.querySelector('#mrName').addEventListener('input', upd); container.querySelector('#mrClass').addEventListener('input', upd);
      container.querySelectorAll('[data-tk]').forEach((b) => b.addEventListener('click', () => { cur = b.getAttribute('data-tk'); draw(); }));
      container.querySelectorAll('[data-sc]').forEach((b) => b.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        const sc = { type: b.getAttribute('data-sc'), ch: b.getAttribute('data-ch') != null ? +b.getAttribute('data-ch') : null, lv: b.getAttribute('data-lv') != null ? +b.getAttribute('data-lv') : null };
        if (sc.type === 'level' && sc.ch == null) return;
        const rep = renderReport(buildModel(tr, lang), sc, lang);
        modal(container.querySelector('#mrHost'), rep, lang);
      }));
    }
    draw();
  }

  W.MasalaReport = { open, buildModel, renderReport, trackList };
})(typeof window !== 'undefined' ? window : globalThis);
