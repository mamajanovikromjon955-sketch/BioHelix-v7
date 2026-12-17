// ============================================================================
// BIOHELIX V8.0 — ASOSIY KONTROLLER, 3 TILLIK SINXRONIZATSIYA VA GAME3DMANAGER
// ============================================================================

(function () {
  'use strict';

  // ==================== 1. ENERGIYA TEJAMKOR 3D MENEJER (Game3DManager) ====================
  const Game3DManager = {
    activeLoops: new Map(),
    activeWorkers: new Set(),
    activeGameId: null,
    isAppHidden: false,
    isManualPaused: false,

    register(id, controller) {
      this.stop(id);
      const entry = {
        id,
        rafId: null,
        running: false,
        lastTime: performance.now(),
        update: controller.update || null,
        onPause: controller.onPause || null,
        onResume: controller.onResume || null,
        onLangChange: controller.onLangChange || null,
        dispose: controller.dispose || null
      };
      this.activeLoops.set(id, entry);
      if (!this.isAppHidden && !this.isManualPaused) {
        this._startEntry(entry);
      }
      return entry;
    },

    _startEntry(entry) {
      if (!entry || entry.running) return;
      entry.running = true;
      entry.lastTime = performance.now();
      const tick = (now) => {
        if (!entry.running || this.isAppHidden || this.isManualPaused) {
          entry.running = false;
          return;
        }
        const dt = Math.min((now - entry.lastTime) / 1000, 0.05);
        entry.lastTime = now;
        try {
          if (entry.update) entry.update(dt, now);
        } catch (err) {
          console.error('[Game3DManager] Render error:', err);
        }
        if (entry.running) {
          entry.rafId = requestAnimationFrame(tick);
        }
      };
      entry.rafId = requestAnimationFrame(tick);
      if (entry.onResume) {
        try { entry.onResume(); } catch (e) {}
      }
    },

    _pauseEntry(entry) {
      if (!entry) return;
      entry.running = false;
      if (entry.rafId !== null) {
        cancelAnimationFrame(entry.rafId);
        entry.rafId = null;
      }
      if (entry.onPause) {
        try { entry.onPause(); } catch (e) {}
      }
    },

    pauseAll(manual = false) {
      if (manual) this.isManualPaused = true;
      this.activeLoops.forEach((entry) => this._pauseEntry(entry));
    },

    resumeAll(clearManual = false) {
      if (clearManual) this.isManualPaused = false;
      if (this.isAppHidden || this.isManualPaused) return;
      this.activeLoops.forEach((entry) => this._startEntry(entry));
    },

    stop(id) {
      const entry = this.activeLoops.get(id);
      if (!entry) return;
      this._pauseEntry(entry);
      if (entry.dispose) {
        try { entry.dispose(); } catch (e) {}
      }
      this.activeLoops.delete(id);
    },

    stopAllGames() {
      const keys = Array.from(this.activeLoops.keys());
      keys.forEach((k) => {
        if (k !== 'desktop_dna') {
          this.stop(k);
        }
      });
      this.activeWorkers.forEach((w) => {
        try { w.terminate(); } catch (e) {}
      });
      this.activeWorkers.clear();
      this.activeGameId = null;
      this.isManualPaused = false;
    },

    registerWorker(worker) {
      if (worker) this.activeWorkers.add(worker);
      return worker;
    },

    notifyLangChange(lang) {
      this.activeLoops.forEach((entry) => {
        if (entry.onLangChange) {
          try { entry.onLangChange(lang); } catch (e) {}
        }
      });
    },

    // Rekordlar (LocalStorage)
    getBest(gameKey) {
      try {
        return parseInt(localStorage.getItem('biohelix_best_' + gameKey) || '0', 10) || 0;
      } catch (e) {
        return 0;
      }
    },

    saveScore(gameKey, score) {
      const clean = Math.max(0, Math.floor(Number(score) || 0));
      const prev = this.getBest(gameKey);
      if (clean > prev) {
        try {
          localStorage.setItem('biohelix_best_' + gameKey, String(clean));
        } catch (e) {}
        return clean;
      }
      return prev;
    },

    // Three.js umumiy yordamchi vositalar
    createWebGLRenderer(canvas, options = {}) {
      if (typeof THREE === 'undefined' || !canvas) return null;
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: options.antialias !== false,
        alpha: Boolean(options.alpha),
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : canvas.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect.width || 320));
      const h = Math.max(220, Math.floor(rect.height || 320));
      renderer.setSize(w, h, false);
      if (THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }
      return renderer;
    },

    disposeThree(scene, renderer) {
      if (scene) {
        scene.traverse((obj) => {
          if (obj.geometry) {
            try { obj.geometry.dispose(); } catch (e) {}
          }
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (m.map) {
                try { m.map.dispose(); } catch (e) {}
              }
              try { m.dispose(); } catch (e) {}
            });
          }
        });
      }
      if (renderer) {
        try {
          renderer.dispose();
          renderer.forceContextLoss();
        } catch (e) {}
      }
    }
  };

  // Ilova fonga o'tganda yoki ekran o'chganda WebGL siklini avtomatik pauza qilish
  document.addEventListener('visibilitychange', () => {
    Game3DManager.isAppHidden = document.hidden;
    if (document.hidden) {
      Game3DManager.pauseAll(false);
    } else {
      Game3DManager.resumeAll(false);
    }
  });

  window.addEventListener('pagehide', () => {
    Game3DManager.isAppHidden = true;
    Game3DManager.pauseAll(false);
  });

  window.addEventListener('pageshow', () => {
    Game3DManager.isAppHidden = false;
    Game3DManager.resumeAll(false);
  });

  window.Game3DManager = Game3DManager;

  // ==================== 2. ASOSIY UI VA TIL BOSHQARUVI ====================
  document.addEventListener('DOMContentLoaded', () => {
    let currentLang = 'uz';
    let currentSection = null;
    let isLandscape = false;
    let termIndex = 0;

    const desktopDNA = typeof DNA3DRenderer === 'function' ? new DNA3DRenderer('desktopDnaCanvas') : null;

    const langBtns = document.querySelectorAll('.lang-btn');
    const btnMainMenu = document.getElementById('btnMainMenu');
    const mainMenuDrawer = document.getElementById('mainMenuDrawer');
    const menuBackdrop = document.getElementById('menuBackdrop');
    const btnCloseMenu = document.getElementById('btnCloseMenu');
    const btnHomeLogo = document.getElementById('btnHomeLogo');
    const btnBackDesktop = document.getElementById('btnBackDesktop');
    const desktopHome = document.getElementById('desktopHome');
    const sectionWorkspace = document.getElementById('sectionWorkspace');
    const wsTitle = document.getElementById('wsTitle');
    const wsBody = document.getElementById('wsBody');
    const btnToggleLandscape = document.getElementById('btnToggleLandscape');
    const lblOrientation = document.getElementById('lblOrientation');

    const GAMES_META = [
      { id: 1, key: 'evo2048', icon: '🧬', titleKey: 'game_1_title', ruleKey: 'game_1_rule', badge: '3D • 2048' },
      { id: 2, key: 'biomatch3', icon: '⚛️', titleKey: 'game_2_title', ruleKey: 'game_2_rule', badge: '3D • MATCH' },
      { id: 4, key: 'dnksprint', icon: '⚡', titleKey: 'game_4_title', ruleKey: 'game_4_rule', badge: '3D • RUN' },
      { id: 5, key: 'biodetective', icon: '🕵️', titleKey: 'game_5_title', ruleKey: 'game_5_rule', badge: '3D • CLUE' },
      { id: 6, key: 'microhunt', icon: '🦠', titleKey: 'game_6_title', ruleKey: 'game_6_rule', badge: '3D • CELL' },
      { id: 7, key: 'bioblock', icon: '🧱', titleKey: 'game_7_title', ruleKey: 'game_7_rule', badge: '3D • BLOCK' },
      { id: 8, key: 'neuronbeat', icon: '🧠', titleKey: 'game_8_title', ruleKey: 'game_8_rule', badge: '3D • BEAT' },
      { id: 9, key: 'biochess3d', icon: '🫀', titleKey: 'game_9_title', ruleKey: 'game_9_rule', badge: '3D • AI CHESS', featured: true }
    ];

    function translate(key) {
      if (typeof t === 'function') return t(key, currentLang);
      const dict = (window.I18N && window.I18N[currentLang]) || (window.I18N && window.I18N.uz) || {};
      return dict[key] || key;
    }

    function applyLanguage(lang) {
      currentLang = lang;
      if (typeof setBioHelixLang === 'function') {
        setBioHelixLang(lang);
      } else {
        window.BIOHELIX_LANG = lang;
      }

      document.documentElement.lang = lang;
      langBtns.forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        const val = translate(key);
        if (val) el.textContent = val;
      });

      updateDailyTerm();

      if (currentSection) {
        updateSectionHeaderTitle(currentSection);
        if (currentSection === 'oyin' && Game3DManager.activeGameId) {
          // Faol o'yin ichidagi matnlarni yangilash va sarlavhani moslash
          const meta = GAMES_META.find((g) => g.id === Game3DManager.activeGameId);
          if (meta) wsTitle.textContent = translate(meta.titleKey);
          Game3DManager.notifyLangChange(lang);
        } else {
          // Ochiq bo'lgan fan bo'limi yoki o'yinlar hubini darhol yangi tilda qayta chizish
          renderActiveSectionBody(currentSection);
        }
      }

      if (lblOrientation) {
        lblOrientation.textContent = isLandscape ? translate('toPortrait') : translate('toLandscape');
      }
    }

    langBtns.forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });

    function updateDailyTerm() {
      if (typeof SAMPLE_TERMS === 'undefined' || !SAMPLE_TERMS.length) return;
      const item = SAMPLE_TERMS[termIndex % SAMPLE_TERMS.length];
      const counterEl = document.getElementById('dtCounter');
      const catEl = document.getElementById('dtCategory');
      const textEl = document.getElementById('dtText');
      if (counterEl) counterEl.textContent = `${(termIndex % SAMPLE_TERMS.length) + 1} / 1000`;
      if (catEl) catEl.textContent = item.cat[currentLang] || item.cat.uz;
      if (textEl) textEl.textContent = item.text[currentLang] || item.text.uz;
    }

    const dailyBanner = document.getElementById('dailyTermBanner');
    if (dailyBanner) {
      dailyBanner.addEventListener('click', () => {
        termIndex++;
        updateDailyTerm();
        if (desktopDNA && desktopDNA.triggerPulse) desktopDNA.triggerPulse();
      });
    }

    const btnDailyTerm = document.getElementById('btnDailyTerm');
    if (btnDailyTerm) {
      btnDailyTerm.addEventListener('click', () => {
        termIndex++;
        updateDailyTerm();
        if (typeof SAMPLE_TERMS !== 'undefined' && SAMPLE_TERMS.length) {
          const item = SAMPLE_TERMS[termIndex % SAMPLE_TERMS.length];
          openInfoModal(
            translate('dailyTermLabel'),
            `<strong>${item.cat[currentLang] || item.cat.uz}</strong><br><br>${item.text[currentLang] || item.text.uz}`
          );
        }
      });
    }

    const btnHelp = document.getElementById('btnHelp');
    if (btnHelp) {
      btnHelp.addEventListener('click', () => {
        openInfoModal(translate('helpTitle'), translate('helpBody'));
      });
    }

    function openInfoModal(title, html) {
      document.getElementById('infoModalTitle').textContent = title;
      document.getElementById('infoModalBody').innerHTML = html;
      document.getElementById('infoModal').classList.remove('hidden');
    }
    window.openBioInfoModal = openInfoModal;

    const btnCloseInfo = document.getElementById('btnCloseInfo');
    if (btnCloseInfo) {
      btnCloseInfo.addEventListener('click', () => {
        document.getElementById('infoModal').classList.add('hidden');
      });
    }

    function toggleMenu(forceState) {
      const isHidden = mainMenuDrawer.classList.contains('hidden');
      const shouldOpen = typeof forceState === 'boolean' ? forceState : isHidden;
      mainMenuDrawer.classList.toggle('hidden', !shouldOpen);
      menuBackdrop.classList.toggle('hidden', !shouldOpen);
      btnMainMenu.setAttribute('aria-expanded', String(shouldOpen));
    }

    btnMainMenu.addEventListener('click', () => toggleMenu());
    btnCloseMenu.addEventListener('click', () => toggleMenu(false));
    menuBackdrop.addEventListener('click', () => toggleMenu(false));

    function setLandscapeMode(enable) {
      isLandscape = enable;
      document.body.classList.toggle('force-landscape', enable);
      lblOrientation.textContent = enable ? translate('toPortrait') : translate('toLandscape');
      try {
        if (screen.orientation && screen.orientation.lock && enable) {
          screen.orientation.lock('landscape').catch(() => {});
        } else if (screen.orientation && screen.orientation.unlock && !enable) {
          screen.orientation.unlock();
        }
      } catch (e) {}
      window.dispatchEvent(new Event('resize'));
    }

    btnToggleLandscape.addEventListener('click', () => {
      if (currentSection === 'genetika' || currentSection === 'oyin') {
        setLandscapeMode(!isLandscape);
      }
    });

    function updateSectionHeaderTitle(secKey) {
      const map = {
        dnk: 'sec_dnk',
        masala: 'sec_masala',
        genetika: 'sec_gen',
        energiya: 'sec_ene',
        oziq: 'sec_oziq',
        laboratoriya: 'sec_lab',
        sistematika: 'sec_sis',
        mitoz: 'sec_mit',
        fotosintez: 'sec_fot',
        oyin: 'sec_games',
        anatomiya: 'sec_anat'
      };
      wsTitle.textContent = translate(map[secKey] || secKey);
    }

    // ==================== 3. 9 TA 3D O'YINLAR HUBI VA ISHGA TUSHIRUVCHI ====================
    function renderGamesHub(container, lang) {
      Game3DManager.stopAllGames();
      wsTitle.textContent = translate('sec_games');

      const cardsHtml = GAMES_META.map((g) => {
        const best = Game3DManager.getBest(g.key);
        const bestLabel = g.id === 9 ? 'AI • 3 MODE' : `${translate('game_best')}: ${best}`;
        return `
          <div class="game-lobby-card ${g.featured ? 'chess-highlight' : ''}" data-launch-game="${g.id}" role="button" tabindex="0">
            <div class="glc-top">
              <span class="glc-icon">${g.icon}</span>
              <span class="glc-best-pill">${bestLabel}</span>
            </div>
            <div>
              <div class="glc-title">${translate(g.titleKey)}</div>
              <p class="glc-rule" style="margin-top:4px;">${translate(g.ruleKey)}</p>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
              <span class="ghc-badge">${g.badge}</span>
              <span style="font-size:12px; font-weight:800; color:${g.featured ? '#A7F3D0' : '#0D7A5F'};">▶ 60 FPS</span>
            </div>
          </div>
        `;
      }).join('');

      container.innerHTML = `
        <div class="card-panel" style="margin-bottom:10px;">
          <h3 style="font-size:15px; font-weight:800; color:#074E3C;">🎮 ${translate('games_hubTitle')}</h3>
          <p style="font-size:12px; color:#4A6B62; margin-top:3px;">${translate('games_hubSub')}</p>
        </div>
        <div class="games-full-grid">
          ${cardsHtml}
        </div>
      `;

      container.querySelectorAll('[data-launch-game]').forEach((card) => {
        card.addEventListener('click', () => {
          const gid = parseInt(card.getAttribute('data-launch-game'), 10);
          launch3DGame(gid);
        });
      });
    }

    function launch3DGame(gameId) {
      Game3DManager.stopAllGames();
      const meta = GAMES_META.find((g) => g.id === gameId);
      if (!meta) return;

      Game3DManager.activeGameId = gameId;
      wsTitle.textContent = translate(meta.titleKey);

      const backToHubHeader = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:8px;">
          <button type="button" id="btnBackToGamesHub" class="game-mini-btn secondary">← ${translate('dock_game')}</button>
          <span class="ghc-badge">${meta.badge} • 60 FPS</span>
        </div>
        <div id="active3DGameMount"></div>
      `;
      wsBody.innerHTML = backToHubHeader;

      document.getElementById('btnBackToGamesHub').addEventListener('click', () => {
        Game3DManager.stopAllGames();
        renderGamesHub(wsBody, currentLang);
      });

      const mount = document.getElementById('active3DGameMount');

      if (gameId >= 1 && gameId <= 4 && typeof window.launchBioGamePart1 === 'function') {
        window.launchBioGamePart1(gameId, mount, currentLang);
      } else if (gameId >= 5 && gameId <= 8 && typeof window.launchBioGamePart2 === 'function') {
        window.launchBioGamePart2(gameId, mount, currentLang);
      } else if (gameId === 9 && typeof window.launchBioChess3D === 'function') {
        window.launchBioChess3D(mount, currentLang);
      } else {
        mount.innerHTML = `
          <div class="card-panel" style="text-align:center; padding:20px;">
            <div style="font-size:36px; margin-bottom:8px;">${meta.icon}</div>
            <h4 style="color:#074E3C; margin-bottom:6px;">${translate(meta.titleKey)}</h4>
            <p style="font-size:12.5px; color:#4A6B62;">${translate(meta.ruleKey)}</p>
          </div>
        `;
      }
    }

    function renderActiveSectionBody(secKey) {
      if (secKey !== 'oyin') {
        Game3DManager.stopAllGames();
      }

      if (secKey === 'dnk' && typeof renderDNAModule === 'function') {
        renderDNAModule(wsBody, currentLang);
      } else if (secKey === 'masala' && typeof renderMasalaModule === 'function') {
        renderMasalaModule(wsBody, currentLang);
      } else if (secKey === 'energiya' && typeof renderEnergiyaModule === 'function') {
        renderEnergiyaModule(wsBody, currentLang);
      } else if (secKey === 'oziq' && typeof renderOziqModule === 'function') {
        renderOziqModule(wsBody, currentLang);
      } else if (secKey === 'mitoz' && typeof renderMitozModule === 'function') {
        renderMitozModule(wsBody, currentLang);
      } else if (secKey === 'genetika' && typeof renderGenetikaModule === 'function') {
        renderGenetikaModule(wsBody, currentLang);
      } else if (secKey === 'laboratoriya' && typeof renderLaboratoriyaModule === 'function') {
        renderLaboratoriyaModule(wsBody, currentLang);
      } else if (secKey === 'sistematika' && typeof renderSistematikaModule === 'function') {
        renderSistematikaModule(wsBody, currentLang);
      } else if (secKey === 'fotosintez' && typeof renderFotosintezModule === 'function') {
        renderFotosintezModule(wsBody, currentLang);
      } else if (secKey === 'anatomiya' && typeof renderAnatomiyaModule === 'function') {
        renderAnatomiyaModule(wsBody, currentLang);
      } else if (secKey === 'oyin') {
        renderGamesHub(wsBody, currentLang);
      } else {
        wsBody.innerHTML = `
          <div class="placeholder-card">
            <h3>${wsTitle.textContent}</h3>
            <p>${translate('moduleReadyMsg')}</p>
          </div>
        `;
      }
    }

    function openSection(secKey, specificGameId = null) {
      toggleMenu(false);
      Game3DManager.stopAllGames();

      if (secKey !== 'genetika' && secKey !== 'oyin' && isLandscape) {
        setLandscapeMode(false);
      }

      currentSection = secKey;
      desktopHome.classList.add('hidden');
      sectionWorkspace.classList.remove('hidden');

      btnToggleLandscape.classList.toggle('hidden', secKey !== 'genetika' && secKey !== 'oyin');
      updateSectionHeaderTitle(secKey);

      if (secKey === 'oyin' && specificGameId) {
        launch3DGame(specificGameId);
      } else {
        renderActiveSectionBody(secKey);
      }
    }

    function goHomeDesktop() {
      toggleMenu(false);
      Game3DManager.stopAllGames();
      if (isLandscape) {
        setLandscapeMode(false);
      }
      currentSection = null;
      sectionWorkspace.classList.add('hidden');
      desktopHome.classList.remove('hidden');
      if (desktopDNA && desktopDNA.triggerPulse) desktopDNA.triggerPulse();
    }

    btnHomeLogo.addEventListener('click', goHomeDesktop);
    btnBackDesktop.addEventListener('click', goHomeDesktop);

    document.querySelectorAll('[data-section]').forEach((el) => {
      el.addEventListener('click', () => {
        const sec = el.getAttribute('data-section');
        if (sec) openSection(sec);
      });
    });

    document.querySelectorAll('[data-open-game]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gid = parseInt(btn.getAttribute('data-open-game'), 10);
        if (gid) openSection('oyin', gid);
      });
    });

    // ==================== 4. KALKULYATOR MODALI ====================
    const calcModal = document.getElementById('calcModal');
    const calcExpr = document.getElementById('calcExpr');
    const calcResult = document.getElementById('calcResult');
    const sciRow = document.getElementById('sciRow');
    let exprStr = '';

    document.getElementById('dockCalc').addEventListener('click', () => {
      calcModal.classList.remove('hidden');
    });

    document.getElementById('btnCloseCalc').addEventListener('click', () => {
      calcModal.classList.add('hidden');
    });

    document.getElementById('btnToggleSci').addEventListener('click', () => {
      sciRow.classList.toggle('hidden');
    });

    document.getElementById('tabSciCalc').addEventListener('click', () => {
      sciRow.classList.remove('hidden');
      document.getElementById('tabSciCalc').classList.add('active');
      document.getElementById('tabStdCalc').classList.remove('active');
    });

    document.getElementById('tabStdCalc').addEventListener('click', () => {
      sciRow.classList.add('hidden');
      document.getElementById('tabStdCalc').classList.add('active');
      document.getElementById('tabSciCalc').classList.remove('active');
    });

    function updateCalcDisplay() {
      calcExpr.textContent = exprStr || '0';
    }

    function safeEvaluate(raw) {
      if (!raw) return '0';
      const sanitized = raw.replace(/[^0-9+\-*/().]/g, '');
      if (!sanitized) return '0';
      try {
        const val = Function(`"use strict"; return (${sanitized})`)();
        if (!Number.isFinite(val)) return 'Error';
        return String(Math.round(val * 1e10) / 1e10);
      } catch {
        return 'Error';
      }
    }

    document.querySelectorAll('.c-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.val;
        const fn = btn.dataset.fn;

        if (val !== undefined) {
          exprStr += val;
          updateCalcDisplay();
          const preview = safeEvaluate(exprStr);
          if (preview !== 'Error') calcResult.textContent = preview;
        } else if (fn === 'ac') {
          exprStr = '';
          calcExpr.textContent = '0';
          calcResult.textContent = '0';
        } else if (fn === 'back') {
          exprStr = exprStr.slice(0, -1);
          updateCalcDisplay();
          const preview = safeEvaluate(exprStr);
          calcResult.textContent = preview === 'Error' ? (exprStr || '0') : preview;
        } else if (fn === 'percent') {
          const cur = parseFloat(safeEvaluate(exprStr));
          if (!isNaN(cur)) {
            exprStr = String(cur / 100);
            updateCalcDisplay();
            calcResult.textContent = exprStr;
          }
        } else if (fn === 'sqrt') {
          const cur = parseFloat(safeEvaluate(exprStr));
          if (!isNaN(cur) && cur >= 0) {
            exprStr = String(Math.round(Math.sqrt(cur) * 1e10) / 1e10);
            updateCalcDisplay();
            calcResult.textContent = exprStr;
          }
        } else if (fn === 'pow2') {
          const cur = parseFloat(safeEvaluate(exprStr));
          if (!isNaN(cur)) {
            exprStr = String(Math.round(cur * cur * 1e10) / 1e10);
            updateCalcDisplay();
            calcResult.textContent = exprStr;
          }
        } else if (fn === 'log10') {
          const cur = parseFloat(safeEvaluate(exprStr));
          if (!isNaN(cur) && cur > 0) {
            exprStr = String(Math.round(Math.log10(cur) * 1e10) / 1e10);
            updateCalcDisplay();
            calcResult.textContent = exprStr;
          }
        } else if (fn === 'eq') {
          const res = safeEvaluate(exprStr);
          calcResult.textContent = res;
          if (res !== 'Error') exprStr = res;
        }
      });
    });

    document.getElementById('btnCopyCalc').addEventListener('click', () => {
      const text = calcResult.textContent;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      const btn = document.getElementById('btnCopyCalc');
      const old = btn.textContent;
      btn.textContent = translate('copiedToast');
      setTimeout(() => { btn.textContent = old; }, 1200);
    });

    // ==================== 5. OFLAYN SERVICE WORKER ====================
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    applyLanguage('uz');
  });
})();
