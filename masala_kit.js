// ============================================================================
// BIOHELIX V9.7.0 — YANGI YO'NALISHLAR UCHUN UMUMIY KIT (mitoz, fotosintez, oziq, ekologiya)
// MG_CORE (masala_templates_genetika.js) dan keyin yuklanadi. Har bir yo'nalish banki
// `MG_KIT.build(...)` orqali shakllanadi: boblar -> darajalar -> bosqichlar (faqat test turi).
// Javob doim dasturiy hisoblanadi; har bir savolda `meta` bor (selftest mustaqil tekshiradi).
// ============================================================================
(function (root) {
  'use strict';
  const C = root.MG_CORE;
  if (!C) return;
  const { R, pick, shuffle, L, Q, TT, M } = C;
  const S = String;
  const fd = (x, d) => { const k = Math.pow(10, d == null ? 2 : d); return S(Math.round(x * k) / k).replace('.', ','); };
  const names = (arr, lang) => (Array.isArray(arr) ? arr[lang === 'ru' ? 1 : lang === 'en' ? 2 : 0] : (arr[lang] || arr.uz));
  const withMeta = (q, meta) => { q.meta = meta; return q; };
  const uniq = (list, correct) => { const seen = {}; seen[correct] = 1; return list.map(S).filter((x) => { if (seen[x]) return false; seen[x] = 1; return true; }); };
  const nf = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  const LV = (level, title, summary, stages) => ({ level, title, summary, stages });
  const CHP = (id, title, summary, levels) => ({ id, title, summary, levels });

  function build(chapters, offset) {
    const allStages = [];
    chapters.forEach((ch) => ch.levels.forEach((lv) => lv.stages.forEach((st) => { st.chapter = ch.id; st.level = lv.level; allStages.push(st); })));
    const getStageById = (id) => allStages.find((s) => s.id === id) || null;
    function examChapter(chId, lang, n) {
      const ch = chapters.find((c) => c.id === chId); const sts = [];
      ch.levels.forEach((lv) => lv.stages.forEach((s) => sts.push(s)));
      const out = []; const sh = shuffle(sts);
      for (let i = 0; i < n; i++) { const st = sh[i % sh.length]; out.push(Object.assign({ index: i + 1, stageId: st.id, level: st.level, stageTitle: st.title[lang] || st.title.uz }, st.examQ(lang))); }
      return out;
    }
    return { chapters, allStages, getStageById, examChapter, exam1: null, levelCode: (ch, lv) => (offset || 0) + ch * 100 + lv, offset: offset || 0 };
  }

  root.MG_KIT = { C, R, pick, shuffle, L, Q, TT, M, S, fd, names, withMeta, uniq, nf, LV, CHP, build };
})(typeof window !== 'undefined' ? window : globalThis);
