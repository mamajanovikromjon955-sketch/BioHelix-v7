// ============================================================================
// BIOHELIX V10.3.0 — YANGI O'YINLAR: «Qon yo'li», «DNK tikuvchi», «Bog' qo'riqchilari»
// Har bir o'yin alohida sahifa (games/*.html) bo'lib, to'liq ekranli oynada (iframe) ochiladi.
// Ilova tili ?lang= orqali uzatiladi. «←» va telefonning «Orqaga» tugmasi avval o'yin ichida
// bir qadam orqaga qaytaradi (window.__appBack), so'ng oynani yopadi.
// Oyna yopilganda iframe bo'shatiladi (WebGL va ovoz to'xtaydi).
// ============================================================================
(function (root) {
  'use strict';
  const doc = root.document;
  if (!doc) return;

  const GAMES = [
    { id: 'qon', file: 'qon_yoli.html', icon: '🩸', badge: '3D • 9 BOSQICH', rec: 'bh_qon_records', ownBack: false,
      bg: 'linear-gradient(150deg,#3a0a10 0%,#7a1420 60%,#b8323a 100%)', glow: '#ff8a7a',
      t: { uz: 'Qon yo‘li', ru: 'Путь крови', en: 'Blood Route' },
      d: { uz: 'Eritrotsit bo‘lib o‘pka, yurak va tomirlar bo‘ylab suzing', ru: 'Станьте эритроцитом: лёгкие, сердце, сосуды', en: 'Be a red blood cell: lungs, heart and vessels' } },
    { id: 'dnk', file: 'dnk_tikuvchi.html', icon: '🧬', badge: '3D • REPLIKATSIYA', rec: 'bh_dnk_records', ownBack: false,
      bg: 'linear-gradient(150deg,#060918 0%,#14205a 60%,#1f6fa8 100%)', glow: '#5fe1ff',
      t: { uz: 'DNK tikuvchi', ru: 'ДНК-портной', en: 'DNA Stitcher' },
      d: { uz: 'Polimeraza bo‘ling: A–T, G–C va A–U juftlarini ulang', ru: 'Станьте полимеразой: пары A–T, G–C и A–U', en: 'Be the polymerase: pair A–T, G–C and A–U' } },
    { id: 'bog', file: 'bog_qoriqchilari.html', icon: '🌱', badge: 'STRATEGIYA • 12 BOSQICH', rec: 'bh_bog_records', ownBack: true,
      bg: 'linear-gradient(150deg,#123d12 0%,#2f7a22 60%,#7cc04a 100%)', glow: '#c8f27a',
      t: { uz: 'Bog‘ qo‘riqchilari', ru: 'Стражи сада', en: 'Garden Guardians' },
      d: { uz: 'O‘simliklarning tabiiy himoyasi bilan bog‘ni zararkunandalardan saqlang', ru: 'Защитите сад от вредителей природной защитой растений', en: 'Defend the garden from pests with real plant defences' } }
  ];

  const TX = {
    uz: { ng_title: 'Yangi o‘yinlar', ng_sub: 'Missiya va cheksiz Rekord rejimi · eng yaxshi 10 natija saqlanadi', ng_play: 'O‘ynash', ng_best: 'Rekord', ng_loading: 'O‘yin yuklanmoqda…', ng_back: 'Orqaga', ng_new: 'YANGI' },
    ru: { ng_title: 'Новые игры', ng_sub: 'Миссия и бесконечный Рекорд · сохраняются 10 лучших результатов', ng_play: 'Играть', ng_best: 'Рекорд', ng_loading: 'Игра загружается…', ng_back: 'Назад', ng_new: 'НОВОЕ' },
    en: { ng_title: 'New games', ng_sub: 'Mission and endless Record mode · top 10 scores are saved', ng_play: 'Play', ng_best: 'Best', ng_loading: 'Loading game…', ng_back: 'Back', ng_new: 'NEW' }
  };

  const lang = () => { const l = root.BIOHELIX_LANG; return (l === 'ru' || l === 'en') ? l : 'uz'; };
  const tr = (k) => (TX[lang()] || TX.uz)[k] || TX.uz[k] || k;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function best(g) {
    try { const a = JSON.parse(root.localStorage.getItem(g.rec) || '[]'); return Array.isArray(a) && a.length && typeof a[0].s === 'number' ? a[0].s : 0; } catch (e) { return 0; }
  }

  // ---------- styles ----------
  function css() {
    if (doc.getElementById('bhGamesCss')) return;
    const st = doc.createElement('style'); st.id = 'bhGamesCss';
    st.textContent = [
      '#gameViewer{position:fixed;inset:0;z-index:9500;background:#05080d;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}',
      '#gameViewer.hidden{display:none}',
      '#gameViewer iframe{display:block;width:100%;height:100%;border:0;background:#05080d}',
      '#gameBackBtn{position:absolute;left:10px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:2;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.22);background:rgba(10,16,26,.72);color:#fff;font:700 22px/1 system-ui,sans-serif;display:grid;place-items:center;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 6px 18px rgba(0,0,0,.4);cursor:pointer}',
      '#gameBackBtn.off{display:none}',
      '#gameLoad{position:absolute;inset:0;display:grid;place-items:center;color:#9fb0c6;font:600 13px system-ui,sans-serif;pointer-events:none;transition:opacity .4s}',
      '#gameLoad.off{opacity:0}',
      '.ng-wrap{margin:0 0 12px}',
      '.ng-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:2px 2px 8px}',
      '.ng-head h3{font-size:15px;font-weight:800;color:#074E3C;margin:0}',
      '.ng-head p{font-size:11.5px;color:#4A6B62;margin:2px 0 0}',
      '.ng-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}',
      '.ng-card{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:6px;min-height:150px;text-align:left;padding:14px;border-radius:20px;border:0;color:#fff;cursor:pointer;box-shadow:0 8px 20px rgba(7,40,50,.28);transition:transform .15s;-webkit-tap-highlight-color:transparent}',
      '.ng-card:active{transform:scale(.97)}',
      '.ng-card .ng-glow{position:absolute;right:-30px;top:-30px;width:130px;height:130px;border-radius:50%;opacity:.35;filter:blur(18px);pointer-events:none}',
      '.ng-card .ng-ico{font-size:38px;line-height:1;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))}',
      '.ng-card .ng-t{font-size:17px;font-weight:900;line-height:1.15}',
      '.ng-card .ng-d{font-size:12px;line-height:1.35;color:rgba(255,255,255,.86)}',
      '.ng-card .ng-row{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:6px}',
      '.ng-card .ng-b{font-size:9px;font-weight:800;letter-spacing:.4px;padding:3px 7px;border-radius:7px;background:rgba(255,255,255,.16)}',
      '.ng-card .ng-go{font-size:12.5px;font-weight:900;padding:6px 11px;border-radius:999px;background:rgba(255,255,255,.92);color:#123}',
      '.ng-card .ng-new{position:absolute;right:12px;top:12px;font-size:9.5px;font-weight:900;letter-spacing:.06em;padding:3px 7px;border-radius:7px;background:#ffd23f;color:#3a2400}',
      '.ng-card .ng-best{font-size:11px;font-weight:800;color:#ffe08a}'
    ].join('\n');
    doc.head.appendChild(st);
  }

  // ---------- cards (O'yinlar bo'limi tepasida) ----------
  function cardsHtml() {
    css();
    const L = lang();
    const card = (g) => {
      const b = best(g);
      return `
      <button type="button" class="ng-card" data-open-bhgame="${g.id}" style="background:${g.bg}">
        <span class="ng-glow" style="background:${g.glow}"></span>
        <span class="ng-new">${esc(tr('ng_new'))}</span>
        <span class="ng-ico">${g.icon}</span>
        <span class="ng-t">${esc(g.t[L] || g.t.uz)}</span>
        <span class="ng-d">${esc(g.d[L] || g.d.uz)}</span>
        ${b ? `<span class="ng-best">🏆 ${esc(tr('ng_best'))}: ${b}</span>` : ''}
        <span class="ng-row"><span class="ng-b">${g.badge}</span><span class="ng-go">▶ ${esc(tr('ng_play'))}</span></span>
      </button>`;
    };
    return `
      <div class="ng-wrap">
        <div class="ng-head"><div><h3>✨ ${esc(tr('ng_title'))}</h3><p>${esc(tr('ng_sub'))}</p></div></div>
        <div class="ng-grid">${GAMES.map(card).join('')}</div>
      </div>`;
  }

  // ---------- to'liq ekranli o'yin oynasi ----------
  let viewer = null, frame = null, loadEl = null, backBtn = null;
  function ensureViewer() {
    if (viewer) return;
    css();
    viewer = doc.createElement('div'); viewer.id = 'gameViewer'; viewer.className = 'hidden';
    viewer.innerHTML = '<div id="gameLoad"></div><iframe id="gameFrame" title="BioHelix game" allow="fullscreen; autoplay"></iframe><button type="button" id="gameBackBtn" aria-label="back">←</button>';
    doc.body.appendChild(viewer);
    frame = viewer.querySelector('iframe'); loadEl = viewer.querySelector('#gameLoad'); backBtn = viewer.querySelector('#gameBackBtn');
    frame.addEventListener('load', () => { if (frame.getAttribute('src') !== 'about:blank') loadEl.classList.add('off'); });
    backBtn.addEventListener('click', back);
  }
  function open(id) {
    const g = GAMES.find((x) => x.id === id); if (!g) return;
    ensureViewer();
    try { if (root.Game3DManager && root.Game3DManager.stopAllGames) root.Game3DManager.stopAllGames(); } catch (e) {}
    loadEl.textContent = tr('ng_loading'); loadEl.classList.remove('off');
    backBtn.setAttribute('aria-label', tr('ng_back'));
    backBtn.classList.toggle('off', !!g.ownBack);
    frame.setAttribute('src', `games/${g.file}?lang=${lang()}&app=1`);
    viewer.classList.remove('hidden');
    try { frame.focus(); } catch (e) {}
  }
  function close() {
    if (!viewer) return;
    viewer.classList.add('hidden');
    frame.setAttribute('src', 'about:blank');     // WebGL va ovozni to'xtatish
    // rekordlar yangilangan bo'lishi mumkin — kartalarni qayta chizamiz
    const host = doc.getElementById('bhNewGames');
    if (host) host.innerHTML = cardsHtml();
  }
  function isOpen() { return !!viewer && !viewer.classList.contains('hidden'); }
  // Orqaga: avval o'yin ichida bir qadam (menyu, pauza), keyin oynani yopadi
  function back() {
    if (!isOpen()) return false;
    try {
      const w = frame.contentWindow;
      if (w && typeof w.__appBack === 'function' && w.__appBack()) return true;
    } catch (e) {}
    close(); return true;
  }

  doc.addEventListener('click', (e) => {
    const el = e.target && e.target.closest && e.target.closest('[data-open-bhgame]');
    if (el) { e.preventDefault(); open(el.getAttribute('data-open-bhgame')); }
  });

  root.bhNewGamesHtml = () => `<div id="bhNewGames">${cardsHtml()}</div>`;
  root.BHGames = { open, close, back, isOpen, GAMES };
})(typeof window !== 'undefined' ? window : this);
