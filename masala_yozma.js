// ============================================================================
// BIOHELIX V10.0.0 — «MILLIY SERTIFIKAT YOZMA ISH» REJIMI (biologiya, 41–43-topshiriqlar)
// Tuzilma rasmiy spetsifikatsiyaga tayanadi: 3 ta topshiriq (30 + 35 + 10 = 75 ball), 80 daqiqa,
// har bir band yechish usuli (M) va hisob-kitob (A) bo'yicha baholanadi.
// Masalalar rasmiy emas: mavjud yo'nalish banklaridan (DNK, ATF, Fotosintez, Genetika, Mitoz)
// tasodifiy tanlanadi. Hisob-kitob (A) avtomatik tekshiriladi, usul (M) o'quvchi o'zi baholaydi.
// ============================================================================
(function (root) {
  'use strict';
  const W = root;
  const KEY = 'biohelix_yozma_v1';
  const MIN = 80;                       // daqiqa
  const M_SHARE = 0.6;                  // band balining usulga tushadigan ulushi (taxminiy; rasmiy jadval emas)
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const L = (lang, uz, ru, en) => (lang === 'ru' ? ru : (lang === 'en' ? en : uz));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const r1 = (x) => Math.round(x * 10) / 10;

  // ---- topshiriq tuzilmasi: pool = yo'nalish kaliti, minLevel = eng past bosqich ulushi (0..1) ----
  // V10.1: tuzilma 2026-yil kuzgi imtihon va namunalarga moslandi:
  //   41 — genlarning o'zaro ta'siri, ko'p allellik, letal gen (genetika)
  //   42 — birikkan irsiyat, krossingover, jins genetikasi
  //   43 — nuklein kislotalar va oqsil biosintezi (ba'zan moddalar almashinuvi yoki hujayra bo'linishi)
  // Band: [yo'nalish, bosqichlar ro'yxati yoki qiyinlik ulushi]; bir nechta variant bo'lsa — tasodifiy tanlanadi.
  const TASKS = [
    { no: 41, pts: 30, title: ['Genlarning o‘zaro ta’siri va ko‘p allellik', 'Взаимодействие генов и множественные аллели', 'Gene interaction and multiple alleles'],
      bands: [['gen', ['3.3.1', '3.3.3', '3.2.7', '3.5.1']], ['gen', ['2.3.3', '6.1.1', '2.3.2', '9.2.3']], ['gen', ['9.2.1', '9.2.2', '3.4.3']], ['gen', ['3.4.2', '4.3.2', '9.1.2', '9.1.3', '9.1.5']]] },
    { no: 42, pts: 35, title: ['Birikkan irsiyat va jins genetikasi', 'Сцепленное наследование и генетика пола', 'Linked inheritance and sex genetics'],
      bands: [['gen', ['8.1.1', '8.1.4', '8.1.6', '8.1.7']], ['gen', ['8.4.1', '8.4.3', '8.2.4', '8.4.4']], ['gen', ['8.5.1', '8.5.2', '8.6.1', '8.6.2']], ['gen', ['8.7.1', '8.7.2', '1.9.5', '7.4.1']], ['gen', ['8.8.1', '8.8.2', '8.3.3', '8.3.4']]] },
    { no: 43, pts: 10, title: ['Nuklein kislotalar va oqsil biosintezi', 'Нуклеиновые кислоты и биосинтез белка', 'Nucleic acids and protein synthesis'],
      bands: [['dnk', ['3.10', '3.3', '3.8', '9.9']], ['dnk', ['7.5', '7.4', '9.8', '9.12', '6.4']], [['dnk', ['9.10', '9.11', '5.4']], ['atf', 0.75], ['mit', 0.8]]] }
  ];

  function stagesOf(key) {
    const B = { dnk: W.MASALA_DNK_BANK, gen: W.MASALA_GENETIKA_BANK, atf: W.MASALA_ATF_BANK, foto: W.MASALA_FOTO_BANK, mit: W.MASALA_MITOZ_BANK }[key];
    if (!B) return [];
    if (B.allStages) return B.allStages;
    const out = []; (B.levels || []).forEach((lv) => (lv.stages || []).forEach((s) => out.push(s)));
    return out;
  }
  function makeQ(st, lang) {
    for (let t = 0; t < 8; t++) {
      let q = null;
      try { q = (st.examQ ? st.examQ(lang) : st.generate(lang)); } catch (e) { q = null; }
      if (q && q.problemText && Array.isArray(q.options) && q.correctIndex != null && q.options[q.correctIndex] != null) return q;
    }
    return null;
  }
  // Bandlarni tuzish: har bir band uchun ulush bo'yicha bosqich tanlanadi, takrorlanmasin
  function buildVariant(lang) {
    const used = {};
    return TASKS.map((t) => {
      const per = t.pts / t.bands.length;
      const bands = t.bands.map((b0, i) => {
        const b = Array.isArray(b0[0]) ? b0[Math.floor(Math.random() * b0.length)] : b0;
        const all = stagesOf(b[0]); if (!all.length) return null;
        let list, lo, hi;
        if (Array.isArray(b[1])) { list = all.filter((x) => b[1].indexOf(String(x.id)) >= 0); if (!list.length) return null; lo = 0; hi = list.length - 1; }
        else { list = all; hi = Math.min(list.length - 1, Math.max(0, Math.round(b[1] * (list.length - 1)))); lo = Math.max(0, hi - Math.max(1, Math.round(list.length * 0.12))); }
        let st = null, q = null;
        for (let k = 0; k < 12 && !q; k++) {
          const cand = list[lo + Math.floor(Math.random() * (hi - lo + 1))];
          if (used[b[0] + ':' + cand.id] && k < 8) continue;
          q = makeQ(cand, lang); st = cand;
        }
        if (!q) return null;
        used[b[0] + ':' + st.id] = 1;
        const correct = String(q.options[q.correctIndex]);
        return { idx: i + 1, pts: per, q: q.problemText, options: q.options.map(String), correct, solution: q.fullSolution || '', stageId: String(st.id), track: b[0], user: '', mScore: null };
      }).filter(Boolean);
      return { no: t.no, pts: t.pts, title: t.title, bands };
    });
  }

  // ---- javobni solishtirish ----
  const isNumeric = (s) => /^\s*-?[\d\s]+([.,]\d+)?\s*[^\d:/;]{0,12}$/.test(String(s));
  const num = (s) => { const m = String(s).replace(/\s/g, '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
  function isRight(band, user) {
    if (user == null || String(user).trim() === '') return false;
    const norm = (s) => String(s).toLowerCase().replace(/\s+/g, '').replace(/,/g, '.');
    if (norm(user) === norm(band.correct)) return true;
    if (isNumeric(band.correct)) {
      const a = num(user), b = num(band.correct);
      if (a == null || b == null) return false;
      return Math.abs(a - b) <= Math.max(0.005 * Math.abs(b), 0.0051);
    }
    return false;
  }
  function score(variant) {
    let A = 0, M = 0, tot = 0; const per = [];
    variant.forEach((t) => {
      let ta = 0, tm = 0;
      t.bands.forEach((b) => {
        const a = isRight(b, b.user) ? b.pts * (1 - M_SHARE) : 0;
        const m = b.mScore == null ? 0 : b.pts * M_SHARE * b.mScore;
        ta += a; tm += m;
      });
      per.push({ no: t.no, max: t.pts, a: ta, m: tm }); A += ta; M += tm; tot += t.pts;
    });
    return { A, M, total: A + M, max: tot, per };
  }

  // ---- saqlash ----
  const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { history: d.history || [] }; } catch (e) { return { history: [] }; } };
  const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* xotira to'lgan */ } };
  const fmtT = (sec) => { const s = Math.max(0, Math.floor(sec)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  // ---- UI ----
  let timerId = null;
  const stopT = () => { if (timerId) { clearInterval(timerId); timerId = null; } };

  function open(container, lang, onBack) {
    stopT();
    const d = load();
    const best = d.history.length ? Math.max.apply(null, d.history.map((h) => h.total)) : null;
    container.innerHTML = `<div class="mg-bar"><button type="button" class="game-mini-btn secondary" id="myBack">← ${L(lang, 'Yo‘nalishlar', 'Направления', 'Tracks')}</button></div>
      <div class="card-panel masala-hero-card"><h3 class="mhc-title">📝 ${L(lang, 'Milliy sertifikat: yozma ish', 'Национальный сертификат: письменная часть', 'National certificate: written part')}</h3>
      <p class="mhc-sub">${L(lang, '3 ta topshiriq (41–43), jami 75 ball, ' + MIN + ' daqiqa. Har bir bandda javobni o‘zingiz yozasiz, yechimni qog‘ozda bajaring.', '3 задания (41–43), всего 75 баллов, ' + MIN + ' минут.', '3 tasks (41–43), 75 points, ' + MIN + ' minutes.')}</p>
      <ul class="my-info">
        <li>${L(lang, 'Hisob-kitob (A) avtomatik tekshiriladi.', 'Вычисления (A) проверяются автоматически.', 'Calculation (A) is checked automatically.')}</li>
        <li>${L(lang, 'Yechish usulini (M) yakunda o‘zingiz baholaysiz: to‘liq, qisman yoki yo‘q.', 'Метод (M) вы оцениваете сами: полностью, частично или нет.', 'You rate your method (M) yourself.')}</li>
        <li>${L(lang, 'Masalalar rasmiy emas. Ball taqsimoti taxminiy: band balining 60% usulga, 40% hisobga.', 'Задачи неофициальные. Баллы приблизительные: 60% метод, 40% вычисления.', 'Problems are unofficial; point split is approximate: 60% method, 40% calculation.')}</li>
      </ul>
      ${best != null ? `<p class="my-best">🏆 ${L(lang, 'Eng yaxshi natija: ', 'Лучший результат: ', 'Best: ')}${r1(best)} / 75 (${d.history.length} ${L(lang, 'urinish', 'попыток', 'attempts')})</p>` : ''}
      <button type="button" class="masala-primary-btn" id="myStart">▶ ${L(lang, 'Variantni boshlash', 'Начать вариант', 'Start variant')}</button></div>
      ${d.history.length ? `<div class="card-panel"><h4>${L(lang, 'Oxirgi urinishlar', 'Последние попытки', 'Recent attempts')}</h4>${d.history.slice(-5).reverse().map((h) => `<div class="my-hist">${esc(h.date)} — <b>${r1(h.total)}</b> / 75 (A ${r1(h.A)} • M ${r1(h.M)}) • ${fmtT(h.sec)}</div>`).join('')}</div>` : ''}`;
    document.getElementById('myBack').addEventListener('click', () => { stopT(); if (onBack) onBack(); });
    document.getElementById('myStart').addEventListener('click', () => run(container, lang, onBack));
  }

  function run(container, lang, onBack) {
    const variant = buildVariant(lang);
    const t0 = Date.now(); const limit = MIN * 60;
    let cur = 0, finished = false;
    const finish = () => {
      if (finished) return; finished = true; stopT();
      variant.forEach((t, ti) => t.bands.forEach((b, bi) => { const el = document.getElementById('myIn_' + ti + '_' + bi); if (el) b.user = el.value; }));
      grade(container, lang, variant, Math.min(limit, (Date.now() - t0) / 1000), onBack);
    };
    const render = () => {
      const t = variant[cur];
      container.innerHTML = `<div class="mg-bar"><button type="button" class="game-mini-btn secondary" id="myExit">← ${L(lang, 'Chiqish', 'Выход', 'Exit')}</button><span class="my-timer" id="myTimer">⏱ --:--</span></div>
        <div class="card-panel my-task"><div class="my-tabs">${variant.map((x, i) => `<button type="button" class="my-tab ${i === cur ? 'on' : ''}" data-t="${i}">${x.no}</button>`).join('')}</div>
        <h4 class="my-title">${t.no}-${L(lang, 'topshiriq', 'задание', 'task')} • ${t.pts} ${L(lang, 'ball', 'баллов', 'pts')}</h4>
        <p class="my-sub">${esc(L(lang, t.title[0], t.title[1], t.title[2]))}</p>
        ${t.bands.map((b, bi) => `<div class="my-band"><div class="my-bh">${t.no}.${b.idx} <span>(${r1(b.pts)} ${L(lang, 'ball', 'б.', 'pt')})</span></div><p>${esc(b.q)}</p>
          ${isNumeric(b.correct)
    ? `<input type="text" inputmode="text" class="my-in" id="myIn_${cur}_${bi}" value="${esc(b.user)}" placeholder="${L(lang, 'Javobingiz (son)', 'Ваш ответ (число)', 'Your answer (number)')}" autocomplete="off">`
    : `<select class="my-in" id="myIn_${cur}_${bi}"><option value="">${L(lang, '— javobni tanlang —', '— выберите ответ —', '— choose the answer —')}</option>${b.options.map((o) => `<option value="${esc(o)}" ${b.user === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`}</div>`).join('')}
        <div class="my-nav">${cur > 0 ? `<button type="button" class="game-mini-btn secondary" id="myPrev">← ${variant[cur - 1].no}</button>` : '<span></span>'}
          ${cur < variant.length - 1 ? `<button type="button" class="masala-primary-btn" id="myNext">${variant[cur + 1].no} →</button>` : `<button type="button" class="masala-primary-btn" id="myFin">✅ ${L(lang, 'Topshirish', 'Сдать', 'Submit')}</button>`}</div></div>`;
      const keep = () => t.bands.forEach((b, bi) => { const el = document.getElementById('myIn_' + cur + '_' + bi); if (el) b.user = el.value; });
      const go = (n) => { keep(); cur = n; render(); };
      document.getElementById('myExit').addEventListener('click', () => { if (window.confirm(L(lang, 'Chiqsangiz natija saqlanmaydi. Chiqasizmi?', 'Результат не сохранится. Выйти?', 'Result will not be saved. Exit?'))) { stopT(); open(container, lang, onBack); } });
      container.querySelectorAll('.my-tab').forEach((b) => b.addEventListener('click', () => go(+b.getAttribute('data-t'))));
      const p = document.getElementById('myPrev'); if (p) p.addEventListener('click', () => go(cur - 1));
      const n = document.getElementById('myNext'); if (n) n.addEventListener('click', () => go(cur + 1));
      const f = document.getElementById('myFin'); if (f) f.addEventListener('click', () => { if (window.confirm(L(lang, 'Ishni topshirasizmi?', 'Сдать работу?', 'Submit the work?'))) { keep(); finish(); } });
      tick();
    };
    const tick = () => { const el = document.getElementById('myTimer'); if (el) el.textContent = '⏱ ' + fmtT(limit - (Date.now() - t0) / 1000); };
    timerId = setInterval(() => { if ((Date.now() - t0) / 1000 >= limit) finish(); else tick(); }, 1000);
    render();
  }

  function grade(container, lang, variant, sec, onBack) {
    const draw = () => {
      const sc = score(variant);
      const rated = variant.every((t) => t.bands.every((b) => b.mScore != null));
      container.innerHTML = `<div class="mg-bar"><button type="button" class="game-mini-btn secondary" id="myDone">← ${L(lang, 'Yozma ish', 'Письменная часть', 'Written part')}</button></div>
        <div class="card-panel masala-hero-card"><h3 class="mhc-title">📊 ${L(lang, 'Natija', 'Результат', 'Result')}: ${r1(sc.total)} / ${sc.max}</h3>
        <p class="mhc-sub">A (${L(lang, 'hisob', 'вычисл.', 'calc')}): ${r1(sc.A)} • M (${L(lang, 'usul', 'метод', 'method')}): ${r1(sc.M)} • ⏱ ${fmtT(sec)}</p>
        <p class="my-note">${rated ? '' : L(lang, 'Quyida har bir band uchun yechish usulingizni baholang — natija shunga qarab yangilanadi.', 'Оцените свой метод в каждом пункте — итог обновится.', 'Rate your method for each part — the total updates.')}</p>
        <p>${sc.per.map((p) => `${p.no}: <b>${r1(p.a + p.m)}</b>/${p.max}`).join(' • ')}</p></div>
        ${variant.map((t, ti) => `<div class="card-panel"><h4>${t.no}-${L(lang, 'topshiriq', 'задание', 'task')}</h4>${t.bands.map((b, bi) => {
          const ok = isRight(b, b.user);
          return `<div class="my-band ${ok ? 'my-ok' : 'my-bad'}"><div class="my-bh">${t.no}.${b.idx} ${ok ? '✅' : '❌'}</div><p>${esc(b.q)}</p>
            <p><b>${L(lang, 'Sizning javob:', 'Ваш ответ:', 'Your answer:')}</b> ${esc(b.user || '—')}<br><b>${L(lang, 'To‘g‘ri javob:', 'Верный ответ:', 'Correct:')}</b> ${esc(b.correct)}</p>
            <details><summary>${L(lang, 'Yechimni ko‘rish', 'Показать решение', 'Show solution')}</summary><p class="my-sol">${esc(b.solution)}</p></details>
            <div class="my-rate"><span>${L(lang, 'Usulim:', 'Мой метод:', 'My method:')}</span>
              ${[[1, L(lang, 'To‘liq', 'Полный', 'Full')], [0.5, L(lang, 'Qisman', 'Частично', 'Partial')], [0, L(lang, 'Yo‘q', 'Нет', 'None')]].map((o) => `<button type="button" class="my-rb ${b.mScore === o[0] ? 'on' : ''}" data-t="${ti}" data-b="${bi}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div></div>`;
        }).join('')}</div>`).join('')}
        <div class="card-panel"><button type="button" class="masala-primary-btn" id="mySave">💾 ${L(lang, 'Natijani saqlash', 'Сохранить результат', 'Save result')}</button></div>`;
      container.querySelectorAll('.my-rb').forEach((el) => el.addEventListener('click', () => { variant[+el.getAttribute('data-t')].bands[+el.getAttribute('data-b')].mScore = parseFloat(el.getAttribute('data-v')); draw(); }));
      document.getElementById('myDone').addEventListener('click', () => open(container, lang, onBack));
      document.getElementById('mySave').addEventListener('click', () => {
        const s = score(variant); const d = load();
        d.history.push({ date: new Date().toISOString().slice(0, 10), total: s.total, A: s.A, M: s.M, sec: Math.round(sec) });
        d.history = d.history.slice(-30); save(d);
        open(container, lang, onBack);
      });
    };
    draw();
  }

  W.MasalaYozma = { open, _t: { TASKS, buildVariant, isRight, score, isNumeric } };
})(typeof window !== 'undefined' ? window : globalThis);
