// ============================================================================
// BIOHELIX V9.9.0 — YECHIMNI «QADAMMA-QADAM» KO'RSATISH
// Har bir qadam: sarlavha (1-qadam), ustida tushuntirish matni, pastida hisob-kitob (amal/formula).
// Barcha yo'nalishlar (DNK, Genetika, ATF, Mitoz, Fotosintez, Oziq, Ekologiya) shu modul orqali chiqadi.
// ============================================================================
(function (root) {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const UNITS = new Set(['mol', 'litr', 'gram', 'kilojoul', 'kkal', 'foiz', 'marta', 'soat', 'birlik', 'dona', 'piko', 'molekula', 'molekulasi', 'nukleotid', 'nukleotidlar', 'xromosoma', 'xromatida', 'hujayra', 'hujayralar', 'mmol', 'kJ', 'kcal', 'mass', 'units', 'liter', 'hours', 'times', 'percent']);
  const WORD = /[A-Za-zА-Яа-яЁёʻ‘’ʼ'ўқғҳЎҚҒҲ]+/g;
  const OP = /[=<>≈≥≤+×·÷*\/^−→]|\d\s-\s\d/;

  function longWords(p) {
    const t = p.match(WORD) || [];
    return t.filter((w) => w.length >= 4 && !UNITS.has(w.toLowerCase())).length;
  }
  function isMath(p) {
    const s = p.trim(); if (!s) return false;
    const lw = longWords(s);
    if (OP.test(s)) return lw <= 1;
    return lw === 0 && /\d/.test(s);
  }
  const STEP_LABEL = /^\s*\d+\s*-?\s*(qadam|шаг|step)\s*[.:)\-—]?\s*/i;
  const ANSWER = /^\s*(Javob|Ответ|Answer)\s*[:.]\s*/i;

  function splitPieces(item) {
    const out = [];
    item.split(/;\s+|;(?=\S)/).forEach((chunk) => {
      chunk.split(/(?<=[.!?])\s+(?=\S)/).forEach((sent) => {
        let s = sent.trim().replace(/[.]+$/, ''); if (!s) return;
        const ci = s.indexOf(': ');
        if (ci > 0) {
          const l = s.slice(0, ci), r = s.slice(ci + 2);
          if (!OP.test(l) && longWords(l) >= 1 && OP.test(r) && r.trim()) { out.push(l); s = r.trim(); }
        }
        if (s.indexOf(' → ') > 0) { const ps = s.split(' → ').map((x) => x.trim()).filter(Boolean); if (ps.length > 1 && ps.every(isMath)) { ps.forEach((x) => out.push(x)); return; } }
        if (OP.test(s) && !isMath(s) && longWords(s) >= 2) {
          const tk = s.split(' ');
          for (let i = 1; i < tk.length; i++) {
            const pre = tk.slice(0, i).join(' '), suf = tk.slice(i).join(' ');
            if (!/^[A-Za-zА-Яа-яЁёʻ‘’ʼ']{4,}$/.test(tk[i]) && OP.test(suf) && isMath(suf) && longWords(pre) >= 1) { out.push(pre.replace(/[,:\s]+$/, '')); out.push(suf); return; }
          }
        }
        out.push(s);
      });
    });
    return out;
  }

  // Kirish: matn (qatorlar / «;») yoki massiv -> [{kind:'step'|'answer', text:[], math:[]}]
  function parse(input) {
    let items;
    if (Array.isArray(input)) items = input.map((x) => String(x == null ? '' : x)).filter((x) => x.trim());
    else {
      const lines = String(input == null ? '' : input).split(/\n+/).map((x) => x.trim()).filter(Boolean);
      items = lines;
      if (lines.length === 1 && lines[0].indexOf(';') > 0) { const parts = lines[0].split(/;\s*/).filter(Boolean); if (parts.length >= 2) items = parts; }
    }
    const steps = [];
    items.forEach((raw) => {
      let it = raw.replace(STEP_LABEL, '').trim(); if (!it) return;
      const ans = ANSWER.test(it);
      if (ans) it = it.replace(ANSWER, '');
      const pieces = splitPieces(it);
      const st = { kind: ans ? 'answer' : 'step', text: [], math: [] };
      pieces.forEach((p) => { (isMath(p) ? st.math : st.text).push(p); });
      steps.push(st);
    });
    // faqat matnli qadam + keyingi faqat hisobli qadam = bitta qadam (matn tepada, amal pastda)
    const merged = [];
    for (let i = 0; i < steps.length; i++) {
      const c = steps[i];
      if (c.kind === 'step' && c.text.length && !c.math.length) {
        const m = [];
        while (steps[i + 1] && steps[i + 1].kind === 'step' && !steps[i + 1].text.length && steps[i + 1].math.length && m.length + steps[i + 1].math.length <= 3) { m.push.apply(m, steps[i + 1].math); i++; }
        merged.push(m.length ? { kind: 'step', text: c.text, math: m } : c);
      } else merged.push(c);
    }
    return merged;
  }

  function sup(s) { return s.replace(/\^\{?(-?[\w.,]+)\}?/g, '<sup>$1</sup>'); }
  const defaultFmt = (s) => sup(esc(s));

  function labelOf(n, lang) { return lang === 'ru' ? 'Шаг ' + n : (lang === 'en' ? 'Step ' + n : n + '-qadam'); }
  const ANS_LABEL = { uz: 'Javob', ru: 'Ответ', en: 'Answer' };

  // opts: { lang, fmt(mathString)->html, fmtText(textString)->html, cls }
  function html(input, opts) {
    opts = opts || {}; const lang = opts.lang || 'uz'; const fm = opts.fmt || defaultFmt; const ft = opts.fmtText || esc;
    let steps = parse(input); if (opts.skipAnswer) steps = steps.filter((x) => x.kind !== 'answer');
    if (!steps.length) return '';
    let n = 0;
    const body = steps.map((st) => {
      if (st.kind === 'answer') {
        const txt = st.math.concat(st.text).join('; ');
        return `<div class="ms-answer"><span class="ms-ans-l">✅ ${ANS_LABEL[lang] || ANS_LABEL.uz}:</span> <b>${fm(txt)}</b></div>`;
      }
      n++;
      const text = st.text.length ? `<div class="ms-text">${st.text.map((t) => ft(t)).join(' ')}</div>` : '';
      const math = st.math.length ? `<div class="ms-math">${st.math.map((m) => `<div class="ms-op">${fm(m)}</div>`).join('')}</div>` : '';
      return `<div class="ms-step"><div class="ms-head"><span class="ms-badge">${n}</span>${labelOf(n, lang)}</div>${text}${math}</div>`;
    }).join('');
    return `<div class="ms-wrap ${opts.cls || ''}">${body}</div>`;
  }

  root.MASALA_STEPS = { html, parse, isMath };
})(typeof window !== 'undefined' ? window : globalThis);
