// ============================================================================
// BIOHELIX V9.9.0 — TELEFONNING «ORQAGA» TUGMASI
// Tugma bosilganda ilova yopilmaydi, balki bir qadam orqaga qaytadi:
//   oyna/menyu yopiladi -> modul ichida bir bosqich orqaga -> bo'limdan bosh ekranga.
// Bosh ekranda: birinchi bosishda ogohlantirish, 2 soniya ichida ikkinchisida chiqish.
// @capacitor/app plagini bo'lsa o'sha ishlatiladi, bo'lmasa brauzer tarixi (history) orqali.
// ============================================================================
(function (root) {
  'use strict';
  const doc = root.document;
  if (!doc) return;
  const $ = (id) => doc.getElementById(id);
  const shown = (el) => !!el && !el.classList.contains('hidden');   // fixed oynalarda offsetParent null bo'ladi
  const lang = () => { const b = doc.querySelector('.lang-btn.active'); return (b && b.getAttribute('data-lang')) || 'uz'; };
  const MSG = { uz: 'Chiqish uchun yana bir marta bosing', ru: 'Нажмите ещё раз для выхода', en: 'Press back again to exit' };

  let lastRootBack = 0, toastEl = null, toastT = null;
  function toast(text) {
    if (!toastEl) {
      toastEl = doc.createElement('div'); toastEl.id = 'bhBackToast';
      toastEl.style.cssText = 'position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);max-width:86vw;background:rgba(15,23,42,.92);color:#fff;padding:10px 16px;border-radius:22px;font:600 14px system-ui,sans-serif;z-index:99999;text-align:center;pointer-events:none;transition:opacity .2s';
      doc.body.appendChild(toastEl);
    }
    toastEl.textContent = text; toastEl.style.opacity = '1';
    clearTimeout(toastT); toastT = setTimeout(() => { if (toastEl) toastEl.style.opacity = '0'; }, 1800);
  }

  // Bir qadam orqaga: bajarildi -> true, bosh ekranda bajariladigan narsa yo'q -> false
  function stepBack() {
    // 0) Anatomiya 3D modeli (to'liq ekran): avval model kartasi, keyin oyna yopiladi
    // 0a) Yangi o'yinlar oynasi: avval o'yin ichida bir qadam orqaga, keyin oyna yopiladi
    if (root.BHGames && root.BHGames.isOpen()) { root.BHGames.back(); return true; }
    if (root.BHAnatomy && root.BHAnatomy.isOpen()) { root.BHAnatomy.back(); return true; }
    // 1) ochiq oynalar
    const calc = $('calcModal'); if (shown(calc)) { const b = $('btnCloseCalc'); if (b) b.click(); else calc.classList.add('hidden'); return true; }
    const info = $('infoModal'); if (shown(info)) { const b = $('btnCloseInfo'); if (b) b.click(); else info.classList.add('hidden'); return true; }
    const drawer = $('mainMenuDrawer'); if (shown(drawer)) { const b = $('btnCloseMenu'); if (b) b.click(); else drawer.classList.add('hidden'); return true; }
    const png = doc.querySelector('.mg-png-backdrop'); if (png) { const b = png.querySelector('.info-close'); if (b) b.click(); else png.remove(); return true; }
    // 2) bo'lim ichida: eng ichki «←» tugmasi (oxirgisi), bo'lmasa bosh ekranga
    const ws = $('sectionWorkspace');
    if (shown(ws)) {
      const body = $('wsBody');
      const backs = body ? Array.prototype.filter.call(body.querySelectorAll('button'), (b) => /^\s*[←‹]/.test(b.textContent || '') && b.offsetParent !== null && !b.disabled) : [];
      if (backs.length) { backs[backs.length - 1].click(); return true; }
      const home = $('btnBackDesktop'); if (home) { home.click(); return true; }
    }
    return false;
  }

  function getApp() {
    const cap = root.Capacitor; if (!cap) return null;
    let App = cap.Plugins && cap.Plugins.App;
    if (!App && cap.registerPlugin && cap.isNativePlatform && cap.isNativePlatform()) { try { App = cap.registerPlugin('App'); } catch (e) { App = null; } }
    return App || null;
  }
  function exitApp() {
    const App = getApp();
    if (App && App.exitApp) { App.exitApp(); return true; }
    return false;
  }

  function onBack() {
    if (stepBack()) return 'handled';
    const now = Date.now();
    if (now - lastRootBack < 2000) { lastRootBack = 0; return exitApp() ? 'exit' : 'native'; }
    lastRootBack = now; toast(MSG[lang()] || MSG.uz); return 'warn';
  }

  function init() {
    const App = getApp();
    if (App && App.addListener) {          // Android ilova: rasmiy plagin
      App.addListener('backButton', () => { onBack(); });
      return;
    }
    // Brauzer / plagin yo'q: tarix «qo'riqchisi». Hech qachon tarix bo'sh qolmaydi.
    try {
      root.history.replaceState({ bh: 'root' }, '');
      root.history.pushState({ bh: 'guard' }, '');
      root.addEventListener('popstate', () => {
        const r = onBack();
        if (r !== 'native') root.history.pushState({ bh: 'guard' }, '');   // 'native' = haqiqiy chiqishga ruxsat
      });
    } catch (e) {}
  }

  root.BioHelixBack = { stepBack, onBack };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
