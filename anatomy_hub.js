// ============================================================================
// BIOHELIX V10.2.0 — «ANATOMIYA 3D» BO'LIMI
// 9 ta interaktiv model (anatomy/*.html). Har biri alohida sahifa bo'lib,
// to'liq ekranli oynada (iframe) ochiladi: ilova tili ?lang= orqali uzatiladi,
// «←» tugmasi va telefonning «Orqaga» tugmasi avval model kartasini, keyin oynani yopadi.
// Oyna yopilganda iframe bo'shatiladi (WebGL xotirasi qaytariladi).
// ============================================================================
(function (root) {
  'use strict';
  const doc = root.document;
  if (!doc) return;

  const MODELS = [
    { id: 'yurak', grp: 'human', icon: '🫀', badge: '2.5D • KESIM',
      t: { uz: 'Yurak tuzilishi', ru: 'Строение сердца', en: 'The heart' },
      d: { uz: 'Kesim: bo‘lmachalar, qorinchalar, klapanlar', ru: 'Разрез: предсердия, желудочки, клапаны', en: 'Section: atria, ventricles, valves' } },
    { id: 'opka', grp: 'human', icon: '🫁', badge: '3D • NAFAS',
      t: { uz: 'O‘pka tuzilishi', ru: 'Строение лёгких', en: 'The lungs' },
      d: { uz: 'Bronxlar daraxti, alveolalar, nafas animatsiyasi', ru: 'Бронхиальное дерево, альвеолы, анимация дыхания', en: 'Bronchial tree, alveoli, breathing animation' } },
    { id: 'buyrak', grp: 'human', icon: '🫘', badge: '3D • NEFRON',
      t: { uz: 'Buyrak tuzilishi', ru: 'Строение почки', en: 'The kidney' },
      d: { uz: 'Kesim, nefron, siydik hosil bo‘lishi', ru: 'Разрез, нефрон, образование мочи', en: 'Section, nephron, urine formation' } },
    { id: 'koz', grp: 'human', icon: '👁️', badge: '3D • NUR YO‘LI',
      t: { uz: 'Ko‘z tuzilishi', ru: 'Строение глаза', en: 'The eye' },
      d: { uz: 'Ko‘z qavatlari va yorug‘lik yo‘li', ru: 'Оболочки глаза и ход лучей', en: 'Layers of the eye and the light path' } },
    { id: 'miya', grp: 'human', icon: '🧠', badge: '2.5D • KESIM',
      t: { uz: 'Bosh miya', ru: 'Головной мозг', en: 'The brain' },
      d: { uz: 'Bo‘laklar, miyacha, miya ustuni', ru: 'Доли, мозжечок, ствол мозга', en: 'Lobes, cerebellum, brainstem' } },
    { id: 'skelet', grp: 'human', icon: '🦴', badge: '3D • SKELET',
      t: { uz: 'Odam skeleti', ru: 'Скелет человека', en: 'Human skeleton' },
      d: { uz: 'Suyaklar va skelet bo‘limlari', ru: 'Кости и отделы скелета', en: 'Bones and parts of the skeleton' } },
    { id: 'hazm', grp: 'human', icon: '🍽️', badge: '3D • OVQAT YO‘LI',
      t: { uz: 'Hazm qilish tizimi', ru: 'Пищеварительная система', en: 'Digestive system' },
      d: { uz: 'Hazm a’zolari va ovqatning yo‘li', ru: 'Органы пищеварения и путь пищи', en: 'Digestive organs and the path of food' } },
    { id: 'bakteriya', grp: 'micro', icon: '🦠', badge: '3D • KESIM',
      t: { uz: 'Bakteriya (basilla)', ru: 'Бактерия (бацилла)', en: 'Bacterium (bacillus)' },
      d: { uz: 'Kapsula, DNK, plazmidlar, xivchinlar', ru: 'Капсула, ДНК, плазмиды, жгутики', en: 'Capsule, DNA, plasmids, flagella' } },
    { id: 'bakteriofag', grp: 'micro', icon: '🧬', badge: '3D • VIRUS',
      t: { uz: 'T4 bakteriofag', ru: 'Бактериофаг T4', en: 'T4 bacteriophage' },
      d: { uz: 'Virus bakteriyaga DNK kiritadi', ru: 'Вирус впрыскивает ДНК в бактерию', en: 'The virus injects its DNA into a bacterium' } }
  ];

  const TX = {
    uz: { sec_anat: 'Anatomiya 3D', sec_anat_sub: '9 ta interaktiv model: yurak, o‘pka, buyrak, ko‘z, miya, skelet, hazm, mikroblar',
          anat_hubTitle: 'Interaktiv anatomiya', anat_hubSub: 'Aylantiring, yaqinlashtiring, qismni bosing — izohi chiqadi',
          anat_grp_human: 'Odam anatomiyasi', anat_grp_micro: 'Mikroorganizmlar', anat_open: 'Ochish', anat_loading: 'Model tayyorlanmoqda…', anat_back: 'Orqaga' },
    ru: { sec_anat: 'Анатомия 3D', sec_anat_sub: '9 интерактивных моделей: сердце, лёгкие, почка, глаз, мозг, скелет, пищеварение, микробы',
          anat_hubTitle: 'Интерактивная анатомия', anat_hubSub: 'Вращайте, приближайте, нажмите на часть — появится пояснение',
          anat_grp_human: 'Анатомия человека', anat_grp_micro: 'Микроорганизмы', anat_open: 'Открыть', anat_loading: 'Модель загружается…', anat_back: 'Назад' },
    en: { sec_anat: 'Anatomy 3D', sec_anat_sub: '9 interactive models: heart, lungs, kidney, eye, brain, skeleton, digestion, microbes',
          anat_hubTitle: 'Interactive anatomy', anat_hubSub: 'Turn it, zoom in, tap a part to read about it',
          anat_grp_human: 'Human anatomy', anat_grp_micro: 'Microorganisms', anat_open: 'Open', anat_loading: 'Loading model…', anat_back: 'Back' }
  };
  MODELS.forEach((m) => Object.keys(TX).forEach((l) => { TX[l]['anat_m_' + m.id] = m.t[l]; }));
  // Umumiy lug'atga qo'shish (i18n.js dan keyin, app.js dan oldin yuklanadi)
  try { const D = root.I18N; if (D) Object.keys(TX).forEach((l) => { if (D[l]) Object.assign(D[l], TX[l]); }); } catch (e) {}

  const lang = () => { const l = root.BIOHELIX_LANG; return (l === 'ru' || l === 'en') ? l : 'uz'; };
  const tr = (k) => (TX[lang()] || TX.uz)[k] || TX.uz[k] || k;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- styles ----------
  function css() {
    if (doc.getElementById('bhAnatCss')) return;
    const st = doc.createElement('style'); st.id = 'bhAnatCss';
    st.textContent = [
      '#anatViewer{position:fixed;inset:0;z-index:9500;background:#05080d;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}',
      '#anatViewer.hidden{display:none}',
      '#anatViewer iframe{display:block;width:100%;height:100%;border:0;background:#05080d}',
      '#anatBackBtn{position:absolute;left:10px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:2;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.22);background:rgba(10,16,26,.72);color:#fff;font:700 22px/1 system-ui,sans-serif;display:grid;place-items:center;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 6px 18px rgba(0,0,0,.4);cursor:pointer}',
      '#anatLoad{position:absolute;inset:0;display:grid;place-items:center;color:#9fb0c6;font:600 13px system-ui,sans-serif;pointer-events:none;transition:opacity .4s}',
      '#anatLoad.off{opacity:0}',
      '.anat-grp{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#4A6B62;margin:12px 2px 6px}',
      '.anat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}',
      '.anat-card{position:relative;display:flex;flex-direction:column;gap:6px;text-align:left;padding:12px;border-radius:16px;border:1px solid rgba(52,211,153,.35);background:linear-gradient(155deg,#0b1f2e 0%,#0d3b33 100%);color:#fff;cursor:pointer;box-shadow:0 6px 16px rgba(7,40,50,.25);transition:transform .15s}',
      '.anat-card:active{transform:scale(.97)}',
      '.anat-card .ai{font-size:30px;line-height:1}',
      '.anat-card .at{font-size:14px;font-weight:800;line-height:1.2}',
      '.anat-card .ad{font-size:11.5px;line-height:1.35;color:#bfe9da}',
      '.anat-card .ab{align-self:flex-start;font-size:9px;font-weight:800;letter-spacing:.4px;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,.14);color:#d1fae5}',
      '.anat-card .ago{margin-top:auto;font-size:12px;font-weight:800;color:#6ee7b7}',
      '.ghc-anat{background:linear-gradient(150deg,#0b1f2e 0%,#0d3b33 100%);color:#fff;border-color:#34D399}',
      '.ghc-anat .ghc-title{color:#fff}.ghc-anat .ghc-badge{background:rgba(255,255,255,.14);color:#d1fae5}'
    ].join('\n');
    doc.head.appendChild(st);
  }

  // ---------- gallery (bo'lim ichida) ----------
  function renderAnatomiyaModule(container) {
    css();
    const L = lang();
    const card = (m) => `
      <button type="button" class="anat-card" data-open-anat="${m.id}">
        <span class="ai">${m.icon}</span>
        <span class="at">${esc(m.t[L] || m.t.uz)}</span>
        <span class="ad">${esc(m.d[L] || m.d.uz)}</span>
        <span class="ab">${m.badge}</span>
        <span class="ago">▶ ${esc(tr('anat_open'))}</span>
      </button>`;
    const grp = (g) => MODELS.filter((m) => m.grp === g).map(card).join('');
    container.innerHTML = `
      <div class="card-panel" style="margin-bottom:6px;">
        <h3 style="font-size:15px; font-weight:800; color:#074E3C;">🫀 ${esc(tr('anat_hubTitle'))}</h3>
        <p style="font-size:12px; color:#4A6B62; margin-top:3px;">${esc(tr('anat_hubSub'))}</p>
      </div>
      <div class="anat-grp">${esc(tr('anat_grp_human'))}</div>
      <div class="anat-grid">${grp('human')}</div>
      <div class="anat-grp">${esc(tr('anat_grp_micro'))}</div>
      <div class="anat-grid">${grp('micro')}</div>`;
  }

  // ---------- to'liq ekranli ko'ruvchi ----------
  let viewer = null, frame = null, loadEl = null;
  function ensureViewer() {
    if (viewer) return;
    css();
    viewer = doc.createElement('div'); viewer.id = 'anatViewer'; viewer.className = 'hidden';
    viewer.innerHTML = '<div id="anatLoad"></div><iframe id="anatFrame" title="BioHelix 3D" allow="fullscreen"></iframe><button type="button" id="anatBackBtn" aria-label="back">←</button>';
    doc.body.appendChild(viewer);
    frame = viewer.querySelector('iframe'); loadEl = viewer.querySelector('#anatLoad');
    frame.addEventListener('load', () => { if (frame.getAttribute('src') !== 'about:blank') loadEl.classList.add('off'); });
    viewer.querySelector('#anatBackBtn').addEventListener('click', back);
  }
  function open(id) {
    const m = MODELS.find((x) => x.id === id); if (!m) return;
    ensureViewer();
    loadEl.textContent = tr('anat_loading'); loadEl.classList.remove('off');
    viewer.querySelector('#anatBackBtn').setAttribute('aria-label', tr('anat_back'));
    frame.setAttribute('src', `anatomy/${m.id}.html?lang=${lang()}&app=1`);
    viewer.classList.remove('hidden');
  }
  function close() {
    if (!viewer) return;
    viewer.classList.add('hidden');
    frame.setAttribute('src', 'about:blank');     // WebGL kontekstini bo'shatish
  }
  function isOpen() { return !!viewer && !viewer.classList.contains('hidden'); }
  // Orqaga: model ichida karta ochiq bo'lsa — avval uni yopadi, aks holda oynani yopadi
  function back() {
    if (!isOpen()) return false;
    try {
      const d = frame.contentDocument, c = d && d.getElementById('card');
      if (c && c.classList.contains('on')) { const x = d.getElementById('cClose'); if (x) { x.click(); return true; } }
    } catch (e) {}
    close(); return true;
  }

  doc.addEventListener('click', (e) => {
    const el = e.target && e.target.closest && e.target.closest('[data-open-anat]');
    if (el) { e.preventDefault(); open(el.getAttribute('data-open-anat')); }
  });

  root.renderAnatomiyaModule = renderAnatomiyaModule;
  root.BHAnatomy = { open, close, back, isOpen, MODELS };
})(typeof window !== 'undefined' ? window : this);
