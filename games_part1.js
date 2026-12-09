// ============================================================================
// BIOHELIX V8.0 — 60 FPS 3D BIOLOGIK O'YINLAR (1–4-O'YINLAR: THREE.JS)
// 1) Evolyutsiya 2048   2) Bio Match-3   3) Bio-Kvest   4) DNK Sprint
// ============================================================================

(function () {
  'use strict';

  function tr(key, lang) {
    if (typeof t === 'function') return t(key, lang);
    const d = (window.I18N && window.I18N[lang || window.BIOHELIX_LANG || 'uz']) || {};
    return d[key] || key;
  }

  function makeBadgeTexture(mainText, subText, bgColor, borderColor, textColor = '#FFFFFF') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = borderColor || 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 236, 236);

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = 'bold 68px Segoe UI, Roboto, sans-serif';
    ctx.fillText(String(mainText), 128, subText ? 102 : 128);

    if (subText) {
      ctx.font = 'bold 28px Segoe UI, Roboto, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillText(String(subText).slice(0, 13), 128, 178);
    }

    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  // ==========================================================================
  // 1-O'YIN: EVOLYUTSIYA 2048 (3D KUBLAR)
  // ==========================================================================
  function renderGame1_Evo2048(mount, initLang) {
    let lang = initLang || window.BIOHELIX_LANG || 'uz';
    const GAME_KEY = 'evo2048';

    const EVO_LABELS = {
      uz: {
        2: 'Nukleotid', 4: 'DNK', 8: 'Gen', 16: 'Xromosoma',
        32: 'Yadro', 64: 'Hujayra', 128: 'To‘qima', 256: 'Organ',
        512: 'Sistema', 1024: 'Organizm', 2048: 'Biosfera', 4096: 'Evolyutsiya'
      },
      en: {
        2: 'Nucleotide', 4: 'DNA', 8: 'Gene', 16: 'Chromosome',
        32: 'Nucleus', 64: 'Cell', 128: 'Tissue', 256: 'Organ',
        512: 'System', 1024: 'Organism', 2048: 'Biosphere', 4096: 'Evolution'
      },
      ru: {
        2: 'Нуклеотид', 4: 'ДНК', 8: 'Ген', 16: 'Хромосома',
        32: 'Ядро', 64: 'Клетка', 128: 'Ткань', 256: 'Орган',
        512: 'Система', 1024: 'Организм', 2048: 'Биосфера', 4096: 'Эволюция'
      }
    };

    const TILE_COLORS = {
      2: '#0D9488', 4: '#059669', 8: '#10B981', 16: '#0284C7',
      32: '#2563EB', 64: '#7C3AED', 128: '#9333EA', 256: '#DB2777',
      512: '#E11D48', 1024: '#D97706', 2048: '#F59E0B', 4096: '#EF4444'
    };

    let grid = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    let score = 0;
    let best = Game3DManager.getBest(GAME_KEY);
    let started = false;
    let gameOver = false;
    let won2048 = false;
    let showRule = true;

    mount.innerHTML = `
      <div class="game-wrapper-card">
        <div class="game-hud-bar">
          <div class="game-hud-stats">
            <span class="hud-pill"><span id="g1LblScore">${tr('game_score', lang)}</span>: <strong id="g1Score">0</strong></span>
            <span class="hud-pill"><span id="g1LblBest">${tr('game_best', lang)}</span>: <strong id="g1Best">${best}</strong></span>
            <span class="hud-pill" id="g1StagePill">🧬 Nukleotid</span>
          </div>
          <div class="game-hud-actions">
            <button type="button" id="g1BtnRule" class="game-mini-btn secondary">${tr('rulesBtn', lang)}</button>
            <button type="button" id="g1BtnStart" class="game-mini-btn" style="background:#059669; color:#fff;">▶ Start</button>
            <button type="button" id="g1BtnRestart" class="game-mini-btn">${tr('restartBtn', lang)}</button>
          </div>
        </div>
        <div id="g1RuleBox" class="game-rule-banner">${tr('game_1_rule', lang)}</div>
        <div class="game-3d-stage" id="g1Stage">
          <canvas id="g1Canvas" class="game-3d-canvas"></canvas>
          <div id="g1Overlay" class="game-overlay-banner hidden">
            <h4 id="g1OverTitle">${tr('game_over', lang)}</h4>
            <p id="g1OverSub"></p>
            <button type="button" id="g1OverRestart" class="primary-action-btn" style="max-width:180px;">${tr('restartBtn', lang)}</button>
          </div>
        </div>
        <div class="touch-dpad-wrap">
          <div class="dpad-row">
            <button type="button" class="dpad-btn" data-dir="up">▲</button>
          </div>
          <div class="dpad-row">
            <button type="button" class="dpad-btn" data-dir="left">◀</button>
            <button type="button" class="dpad-btn" data-dir="down">▼</button>
            <button type="button" class="dpad-btn" data-dir="right">▶</button>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('g1Canvas');
    const stageEl = document.getElementById('g1Stage');
    const renderer = Game3DManager.createWebGLRenderer(canvas);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07261e);

    const camera = new THREE.PerspectiveCamera(44, stageEl.clientWidth / stageEl.clientHeight, 0.1, 100);
    camera.position.set(0, 6.2, 5.2);
    camera.lookAt(0, 0, 0.2);

    const ambLight = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambLight);
    const dirLight = new THREE.DirectionalLight(0xa7f3d0, 0.95);
    dirLight.position.set(4, 9, 6);
    scene.add(dirLight);

    // 4x4 3D Board Base
    const boardGroup = new THREE.Group();
    scene.add(boardGroup);

    const baseGeo = new THREE.BoxGeometry(4.7, 0.28, 4.7);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x0d4f3e, roughness: 0.45, metalness: 0.2 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.2;
    boardGroup.add(baseMesh);

    const slotGeo = new THREE.BoxGeometry(0.96, 0.08, 0.96);
    const slotMat = new THREE.MeshStandardMaterial({ color: 0x136f58, roughness: 0.6 });
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const slot = new THREE.Mesh(slotGeo, slotMat);
        slot.position.set((c - 1.5) * 1.1, -0.02, (r - 1.5) * 1.1);
        boardGroup.add(slot);
      }
    }

    const tileMeshes = new Map();
    const texCache = new Map();

    function getTileMaterial(val) {
      const key = `${lang}_${val}`;
      if (!texCache.has(key)) {
        const lbl = (EVO_LABELS[lang] && EVO_LABELS[lang][val]) || EVO_LABELS.uz[val] || 'Bio';
        const color = TILE_COLORS[val] || '#0D7A5F';
        const tex = makeBadgeTexture(val, lbl, color, '#FFFFFF');
        texCache.set(key, new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.28,
          metalness: 0.15
        }));
      }
      return texCache.get(key);
    }

    function syncBoardMeshes(popCells = []) {
      tileMeshes.forEach((m) => boardGroup.remove(m));
      tileMeshes.clear();

      let maxVal = 2;
      const cubeGeo = new THREE.BoxGeometry(0.94, 0.56, 0.94);

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const val = grid[r][c];
          if (!val) continue;
          if (val > maxVal) maxVal = val;
          const mesh = new THREE.Mesh(cubeGeo, getTileMaterial(val));
          mesh.position.set((c - 1.5) * 1.1, 0.3, (r - 1.5) * 1.1);
          const isPop = popCells.some((p) => p.r === r && p.c === c);
          mesh.userData = { targetScale: 1, curScale: isPop ? 0.25 : 1 };
          mesh.scale.setScalar(mesh.userData.curScale);
          boardGroup.add(mesh);
          tileMeshes.set(`${r}_${c}`, mesh);
        }
      }

      const topLabel = (EVO_LABELS[lang] && EVO_LABELS[lang][maxVal]) || EVO_LABELS.uz[maxVal] || '';
      const stagePill = document.getElementById('g1StagePill');
      if (stagePill) stagePill.textContent = `🧬 ${maxVal} • ${topLabel}`;
    }

    function spawnRandomTile() {
      const empty = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (grid[r][c] === 0) empty.push({ r, c });
        }
      }
      if (!empty.length) return null;
      const pick = empty[Math.floor(Math.random() * empty.length)];
      grid[pick.r][pick.c] = Math.random() < 0.85 ? 2 : 4;
      return pick;
    }

    function slideRowLeft(row) {
      const arr = row.filter((v) => v !== 0);
      const mergedIndices = [];
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] === arr[i + 1]) {
          arr[i] *= 2;
          score += arr[i];
          if (arr[i] === 2048) won2048 = true;
          mergedIndices.push(i);
          arr.splice(i + 1, 1);
        }
      }
      while (arr.length < 4) arr.push(0);
      return { arr, mergedIndices };
    }

    function canMove() {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (grid[r][c] === 0) return true;
          if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
          if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
        }
      }
      return false;
    }

    function move(dir) {
      if (!started) started = true;
      if (gameOver) return;
      let moved = false;
      const popCells = [];

      if (dir === 'left' || dir === 'right') {
        for (let r = 0; r < 4; r++) {
          const orig = [...grid[r]];
          const working = dir === 'right' ? [...orig].reverse() : [...orig];
          const { arr, mergedIndices } = slideRowLeft(working);
          const finalRow = dir === 'right' ? arr.reverse() : arr;
          if (finalRow.some((v, idx) => v !== orig[idx])) moved = true;
          grid[r] = finalRow;
          mergedIndices.forEach((idx) => {
            popCells.push({ r, c: dir === 'right' ? 3 - idx : idx });
          });
        }
      } else {
        for (let c = 0; c < 4; c++) {
          const orig = [grid[0][c], grid[1][c], grid[2][c], grid[3][c]];
          const working = dir === 'down' ? [...orig].reverse() : [...orig];
          const { arr, mergedIndices } = slideRowLeft(working);
          const finalCol = dir === 'down' ? arr.reverse() : arr;
          if (finalCol.some((v, idx) => v !== orig[idx])) moved = true;
          for (let r = 0; r < 4; r++) grid[r][c] = finalCol[r];
          mergedIndices.forEach((idx) => {
            popCells.push({ r: dir === 'down' ? 3 - idx : idx, c });
          });
        }
      }

      if (moved) {
        const spawned = spawnRandomTile();
        if (spawned) popCells.push(spawned);
        best = Game3DManager.saveScore(GAME_KEY, score);
        document.getElementById('g1Score').textContent = score;
        document.getElementById('g1Best').textContent = best;
        syncBoardMeshes(popCells);

        if (!canMove()) {
          gameOver = true;
          const ov = document.getElementById('g1Overlay');
          document.getElementById('g1OverTitle').textContent = won2048 ? tr('game_win', lang) : tr('game_over', lang);
          document.getElementById('g1OverSub').textContent = `${tr('game_score', lang)}: ${score} | ${tr('game_best', lang)}: ${best}`;
          ov.classList.remove('hidden');
        }
      }
    }

    function resetGame() {
      grid = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
      score = 0;
      started = false;
      gameOver = false;
      won2048 = false;
      document.getElementById('g1Score').textContent = '0';
      document.getElementById('g1Overlay').classList.add('hidden');
      const p1 = spawnRandomTile();
      const p2 = spawnRandomTile();
      syncBoardMeshes([p1, p2].filter(Boolean));
    }

    // Touch swipe & keyboard handlers
    let touchStartX = 0, touchStartY = 0;
    const onTouchStart = (e) => {
      if (e.touches && e.touches.length) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    };
    const onTouchEnd = (e) => {
      if (!e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        move(dx > 0 ? 'right' : 'left');
      } else {
        move(dy > 0 ? 'down' : 'up');
      }
    };
    const onKeyDown = (e) => {
      if (['ArrowUp', 'w', 'W'].includes(e.key)) { e.preventDefault(); move('up'); }
      else if (['ArrowDown', 's', 'S'].includes(e.key)) { e.preventDefault(); move('down'); }
      else if (['ArrowLeft', 'a', 'A'].includes(e.key)) { e.preventDefault(); move('left'); }
      else if (['ArrowRight', 'd', 'D'].includes(e.key)) { e.preventDefault(); move('right'); }
    };

    stageEl.addEventListener('touchstart', onTouchStart, { passive: true });
    stageEl.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    mount.querySelectorAll('.dpad-btn').forEach((btn) => {
      btn.addEventListener('click', () => move(btn.dataset.dir));
    });

    document.getElementById('g1BtnStart').addEventListener('click', () => { started = true; resetGame(); started = true; });
    document.getElementById('g1BtnRestart').addEventListener('click', resetGame);
    document.getElementById('g1OverRestart').addEventListener('click', resetGame);
    document.getElementById('g1BtnRule').addEventListener('click', () => {
      showRule = !showRule;
      document.getElementById('g1RuleBox').classList.toggle('hidden', !showRule);
    });

    const onResize = () => {
      if (!stageEl.clientWidth) return;
      camera.aspect = stageEl.clientWidth / stageEl.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
    };
    window.addEventListener('resize', onResize);

    resetGame();

    let elapsed = 0;
    Game3DManager.register('game_1', {
      update(dt) {
        elapsed += dt;
        boardGroup.rotation.y = Math.sin(elapsed * 0.65) * 0.08;
        tileMeshes.forEach((m) => {
          if (m.userData.curScale < 1) {
            m.userData.curScale = Math.min(1, m.userData.curScale + dt * 5.5);
            m.scale.setScalar(m.userData.curScale);
          }
        });
        renderer.render(scene, camera);
      },
      onLangChange(newLang) {
        lang = newLang;
        document.getElementById('g1LblScore').textContent = tr('game_score', lang);
        document.getElementById('g1LblBest').textContent = tr('game_best', lang);
        document.getElementById('g1BtnRule').textContent = tr('rulesBtn', lang);
        document.getElementById('g1BtnRestart').textContent = tr('restartBtn', lang);
        document.getElementById('g1RuleBox').textContent = tr('game_1_rule', lang);
        syncBoardMeshes();
      },
      dispose() {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('resize', onResize);
        texCache.forEach((mat) => { if (mat.map) mat.map.dispose(); mat.dispose(); });
        Game3DManager.disposeThree(scene, renderer);
      }
    });
  }

  // ==========================================================================
  // 2-O'YIN: BIO MATCH-3 (3D MOLEKULALAR: ATF, GLYUKOZA, O2, DNK, AMINOKISLOTA)
  // ==========================================================================
  function renderGame2_BioMatch3(mount, initLang) {
    let lang = initLang || window.BIOHELIX_LANG || 'uz';
    const GAME_KEY = 'biomatch3';
    const ROWS = 7, COLS = 7, TYPES = 5;

    const MOL_NAMES = {
      uz: ['ATF', 'Glyukoza', 'Kislorod (O₂)', 'DNK', 'Aminokislota'],
      en: ['ATP', 'Glucose', 'Oxygen (O₂)', 'DNA', 'Amino Acid'],
      ru: ['АТФ', 'Глюкоза', 'Кислород (O₂)', 'ДНК', 'Аминокислота']
    };

    let board = [];
    let selected = null;
    let score = 0;
    let moves = 25;
    let best = Game3DManager.getBest(GAME_KEY);
    let started = false;
    let showRule = true;
    let gameOver = false;

    mount.innerHTML = `
      <div class="game-wrapper-card">
        <div class="game-hud-bar">
          <div class="game-hud-stats">
            <span class="hud-pill"><span id="g2LblScore">${tr('game_score', lang)}</span>: <strong id="g2Score">0</strong></span>
            <span class="hud-pill"><span id="g2LblMoves">${tr('game_moves', lang)}</span>: <strong id="g2Moves">${moves}</strong></span>
            <span class="hud-pill"><span id="g2LblBest">${tr('game_best', lang)}</span>: <strong id="g2Best">${best}</strong></span>
          </div>
          <div class="game-hud-actions">
            <button type="button" id="g2BtnRule" class="game-mini-btn secondary">${tr('rulesBtn', lang)}</button>
            <button type="button" id="g2BtnStart" class="game-mini-btn" style="background:#059669; color:#fff;">▶ Start</button>
            <button type="button" id="g2BtnRestart" class="game-mini-btn">${tr('restartBtn', lang)}</button>
          </div>
        </div>
        <div id="g2RuleBox" class="game-rule-banner">${tr('game_2_rule', lang)}</div>
        <div style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:7px; justify-content:center;" id="g2Legend"></div>
        <div class="game-3d-stage" id="g2Stage">
          <canvas id="g2Canvas" class="game-3d-canvas"></canvas>
          <div id="g2Overlay" class="game-overlay-banner hidden">
            <h4 id="g2OverTitle">${tr('game_over', lang)}</h4>
            <p id="g2OverSub"></p>
            <button type="button" id="g2OverRestart" class="primary-action-btn" style="max-width:180px;">${tr('restartBtn', lang)}</button>
          </div>
        </div>
      </div>
    `;

    function updateLegend() {
      const names = MOL_NAMES[lang] || MOL_NAMES.uz;
      const icons = ['🟡', '🟢', '🔵', '🟣', '🟠'];
      const leg = document.getElementById('g2Legend');
      if (leg) {
        leg.innerHTML = names.map((n, i) => `<span class="ghc-badge">${icons[i]} ${n}</span>`).join('');
      }
    }
    updateLegend();

    const canvas = document.getElementById('g2Canvas');
    const stageEl = document.getElementById('g2Stage');
    const renderer = Game3DManager.createWebGLRenderer(canvas);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09241e);

    const camera = new THREE.PerspectiveCamera(45, stageEl.clientWidth / stageEl.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 9.6);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    const pLight = new THREE.PointLight(0x6ee7b7, 1.3, 30);
    pLight.position.set(3, 5, 8);
    scene.add(pLight);

    // 5 distinct 3D biological molecule geometries & materials
    const molGeos = [
      new THREE.OctahedronGeometry(0.42, 0),          // 0: ATP
      new THREE.CylinderGeometry(0.4, 0.4, 0.28, 6),    // 1: Glucose hexagon
      new THREE.SphereGeometry(0.36, 18, 18),         // 2: Oxygen O2
      new THREE.TorusKnotGeometry(0.26, 0.09, 40, 8), // 3: DNA
      new THREE.TetrahedronGeometry(0.44, 0)          // 4: Amino acid
    ];
    const molMats = [
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3, metalness: 0.2 }),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.25 }),
      new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.3, metalness: 0.3 }),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3, metalness: 0.2 })
    ];

    const selRingGeo = new THREE.RingGeometry(0.45, 0.54, 24);
    const selRingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const selRing = new THREE.Mesh(selRingGeo, selRingMat);
    selRing.visible = false;
    scene.add(selRing);

    const gridGroup = new THREE.Group();
    scene.add(gridGroup);
    let cellMeshes = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    const particles = [];

    function cellToWorld(r, c) {
      return { x: (c - (COLS - 1) / 2) * 1.02, y: ((ROWS - 1) / 2 - r) * 1.02 };
    }

    function createMoleculeMesh(type, r, c) {
      const mesh = new THREE.Mesh(molGeos[type], molMats[type]);
      const pos = cellToWorld(r, c);
      mesh.position.set(pos.x, pos.y + 2.5, 0);
      mesh.userData = { r, c, type, targetX: pos.x, targetY: pos.y };
      gridGroup.add(mesh);
      return mesh;
    }

    function spawnBurst(x, y, typeIdx) {
      const geo = new THREE.SphereGeometry(0.08, 8, 8);
      for (let i = 0; i < 6; i++) {
        const p = new THREE.Mesh(geo, molMats[typeIdx]);
        p.position.set(x, y, 0.3);
        const ang = (Math.PI * 2 * i) / 6;
        p.userData = { vx: Math.cos(ang) * 2.5, vy: Math.sin(ang) * 2.5, life: 0.45 };
        scene.add(p);
        particles.push(p);
      }
    }

    function findMatches() {
      const matched = new Set();
      // Horizontal
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS - 2; c++) {
          const v = board[r][c];
          if (v !== null && v === board[r][c + 1] && v === board[r][c + 2]) {
            let k = c;
            while (k < COLS && board[r][k] === v) {
              matched.add(`${r}_${k}`);
              k++;
            }
          }
        }
      }
      // Vertical
      for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS - 2; r++) {
          const v = board[r][c];
          if (v !== null && v === board[r + 1][c] && v === board[r + 2][c]) {
            let k = r;
            while (k < ROWS && board[k][c] === v) {
              matched.add(`${k}_${c}`);
              k++;
            }
          }
        }
      }
      return Array.from(matched).map((s) => {
        const [r, c] = s.split('_').map(Number);
        return { r, c };
      });
    }

    function resolveMatches(awardPoints = true) {
      let totalCleared = 0;
      let chain = 1;
      let matches = findMatches();
      while (matches.length > 0) {
        totalCleared += matches.length;
        if (awardPoints) {
          score += matches.length * 20 * chain;
        }
        matches.forEach(({ r, c }) => {
          const tIdx = board[r][c];
          const pos = cellToWorld(r, c);
          if (awardPoints && tIdx !== null) spawnBurst(pos.x, pos.y, tIdx);
          if (cellMeshes[r][c]) {
            gridGroup.remove(cellMeshes[r][c]);
            cellMeshes[r][c] = null;
          }
          board[r][c] = null;
        });

        // Gravity collapse
        for (let c = 0; c < COLS; c++) {
          let writeR = ROWS - 1;
          for (let r = ROWS - 1; r >= 0; r--) {
            if (board[r][c] !== null) {
              if (writeR !== r) {
                board[writeR][c] = board[r][c];
                cellMeshes[writeR][c] = cellMeshes[r][c];
                const pos = cellToWorld(writeR, c);
                cellMeshes[writeR][c].userData.r = writeR;
                cellMeshes[writeR][c].userData.c = c;
                cellMeshes[writeR][c].userData.targetX = pos.x;
                cellMeshes[writeR][c].userData.targetY = pos.y;
                board[r][c] = null;
                cellMeshes[r][c] = null;
              }
              writeR--;
            }
          }
          for (let r = writeR; r >= 0; r--) {
            const newType = Math.floor(Math.random() * TYPES);
            board[r][c] = newType;
            cellMeshes[r][c] = createMoleculeMesh(newType, r, c);
          }
        }
        chain++;
        matches = findMatches();
      }
      if (awardPoints && totalCleared > 0) {
        best = Game3DManager.saveScore(GAME_KEY, score);
        document.getElementById('g2Score').textContent = score;
        document.getElementById('g2Best').textContent = best;
      }
      return totalCleared;
    }

    function swapCells(a, b) {
      const tmpVal = board[a.r][a.c];
      board[a.r][a.c] = board[b.r][b.c];
      board[b.r][b.c] = tmpVal;

      const tmpMesh = cellMeshes[a.r][a.c];
      cellMeshes[a.r][a.c] = cellMeshes[b.r][b.c];
      cellMeshes[b.r][b.c] = tmpMesh;

      if (cellMeshes[a.r][a.c]) {
        const pa = cellToWorld(a.r, a.c);
        cellMeshes[a.r][a.c].userData.r = a.r;
        cellMeshes[a.r][a.c].userData.c = a.c;
        cellMeshes[a.r][a.c].userData.targetX = pa.x;
        cellMeshes[a.r][a.c].userData.targetY = pa.y;
      }
      if (cellMeshes[b.r][b.c]) {
        const pb = cellToWorld(b.r, b.c);
        cellMeshes[b.r][b.c].userData.r = b.r;
        cellMeshes[b.r][b.c].userData.c = b.c;
        cellMeshes[b.r][b.c].userData.targetX = pb.x;
        cellMeshes[b.r][b.c].userData.targetY = pb.y;
      }
    }

    function trySwap(a, b) {
      started = true;
      if (gameOver) return;
      const dist = Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
      if (dist !== 1) return;
      swapCells(a, b);
      const cleared = resolveMatches(true);
      if (cleared === 0) {
        // Revert invalid swap
        swapCells(a, b);
      } else {
        moves--;
        document.getElementById('g2Moves').textContent = moves;
        if (moves <= 0) {
          gameOver = true;
          document.getElementById('g2OverTitle').textContent = score >= 600 ? tr('game_win', lang) : tr('game_over', lang);
          document.getElementById('g2OverSub').textContent = `${tr('game_score', lang)}: ${score} | ${tr('game_best', lang)}: ${best}`;
          document.getElementById('g2Overlay').classList.remove('hidden');
        }
      }
    }

    function initBoard() {
      while (gridGroup.children.length) gridGroup.remove(gridGroup.children[0]);
      board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
      cellMeshes = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
      score = 0;
      moves = 25;
      gameOver = false;
      selected = null;
      selRing.visible = false;
      document.getElementById('g2Score').textContent = '0';
      document.getElementById('g2Moves').textContent = '25';
      document.getElementById('g2Overlay').classList.add('hidden');

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          let tIdx = Math.floor(Math.random() * TYPES);
          while (
            (c >= 2 && board[r][c - 1] === tIdx && board[r][c - 2] === tIdx) ||
            (r >= 2 && board[r - 1][c] === tIdx && board[r - 2][c] === tIdx)
          ) {
            tIdx = (tIdx + 1) % TYPES;
          }
          board[r][c] = tIdx;
          cellMeshes[r][c] = createMoleculeMesh(tIdx, r, c);
        }
      }
    }

    // Raycast tap & swipe
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragStartCell = null;
    let dragStartPx = { x: 0, y: 0 };

    function getHitCell(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(gridGroup.children, false);
      if (hits.length) {
        const { r, c } = hits[0].object.userData;
        return { r, c };
      }
      return null;
    }

    const onPointerDown = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      dragStartPx = { x: clientX, y: clientY };
      const cell = getHitCell(clientX, clientY);
      dragStartCell = cell;
      if (!cell) return;

      if (!selected) {
        selected = cell;
        const p = cellToWorld(cell.r, cell.c);
        selRing.position.set(p.x, p.y, 0.35);
        selRing.visible = true;
      } else if (selected.r === cell.r && selected.c === cell.c) {
        selected = null;
        selRing.visible = false;
      } else if (Math.abs(selected.r - cell.r) + Math.abs(selected.c - cell.c) === 1) {
        const prev = selected;
        selected = null;
        selRing.visible = false;
        trySwap(prev, cell);
      } else {
        selected = cell;
        const p = cellToWorld(cell.r, cell.c);
        selRing.position.set(p.x, p.y, 0.35);
        selRing.visible = true;
      }
    };

    const onPointerUp = (e) => {
      if (!dragStartCell) return;
      const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
      const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
      const dx = clientX - dragStartPx.x;
      const dy = clientY - dragStartPx.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 22) {
        let nr = dragStartCell.r, nc = dragStartCell.c;
        if (Math.abs(dx) > Math.abs(dy)) nc += dx > 0 ? 1 : -1;
        else nr += dy > 0 ? 1 : -1;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
          selected = null;
          selRing.visible = false;
          trySwap(dragStartCell, { r: nr, c: nc });
        }
      }
      dragStartCell = null;
    };

    stageEl.addEventListener('pointerdown', onPointerDown);
    stageEl.addEventListener('pointerup', onPointerUp);

    document.getElementById('g2BtnStart').addEventListener('click', () => { initBoard(); started = true; });
    document.getElementById('g2BtnRestart').addEventListener('click', () => { initBoard(); started = false; });
    document.getElementById('g2OverRestart').addEventListener('click', initBoard);
    document.getElementById('g2BtnRule').addEventListener('click', () => {
      showRule = !showRule;
      document.getElementById('g2RuleBox').classList.toggle('hidden', !showRule);
    });

    const onResize = () => {
      if (!stageEl.clientWidth) return;
      camera.aspect = stageEl.clientWidth / stageEl.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
    };
    window.addEventListener('resize', onResize);

    initBoard();

    let tAcc = 0;
    Game3DManager.register('game_2', {
      update(dt) {
        tAcc += dt;
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const m = cellMeshes[r][c];
            if (!m) continue;
            m.position.x += (m.userData.targetX - m.position.x) * Math.min(1, dt * 14);
            m.position.y += (m.userData.targetY - m.position.y) * Math.min(1, dt * 14);
            m.rotation.y = tAcc * 1.4 + (r + c) * 0.3;
          }
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.position.x += p.userData.vx * dt;
          p.position.y += p.userData.vy * dt;
          p.userData.life -= dt;
          p.scale.setScalar(Math.max(0.01, p.userData.life * 2));
          if (p.userData.life <= 0) {
            scene.remove(p);
            particles.splice(i, 1);
          }
        }
        renderer.render(scene, camera);
      },
      onLangChange(newLang) {
        lang = newLang;
        document.getElementById('g2LblScore').textContent = tr('game_score', lang);
        document.getElementById('g2LblMoves').textContent = tr('game_moves', lang);
        document.getElementById('g2LblBest').textContent = tr('game_best', lang);
        document.getElementById('g2BtnRule').textContent = tr('rulesBtn', lang);
        document.getElementById('g2BtnRestart').textContent = tr('restartBtn', lang);
        document.getElementById('g2RuleBox').textContent = tr('game_2_rule', lang);
        updateLegend();
      },
      dispose() {
        window.removeEventListener('resize', onResize);
        molGeos.forEach((g) => g.dispose());
        molMats.forEach((m) => m.dispose());
        selRingGeo.dispose();
        selRingMat.dispose();
        Game3DManager.disposeThree(scene, renderer);
      }
    });
  }

  // ==========================================================================
  // 3-O'YIN: BIO-KVEST (3D LABORATORIYA TOPISHMOQLARI VA KODLI QULF)
  // ==========================================================================
  function renderGame3_BioQuest(mount, initLang) {
    let lang = initLang || window.BIOHELIX_LANG || 'uz';
    const GAME_KEY = 'biokvest';

    const QUEST_LEVELS = [
      {
        code: '2386',
        clues: [
          {
            id: 0, icon: '🔬',
            name: { uz: '1. Mikroskop', en: '1. Microscope', ru: '1. Микроскоп' },
            q: {
              uz: 'Slaydda glikoliz jarayoni ko‘rinmoqda: 1 mol glyukoza chala parchalanganda sof necha mol ATF sintezlanadi? (1-raqam)',
              en: 'Slide shows glycolysis: how many net moles of ATP are produced per 1 mole of glucose? (Digit 1)',
              ru: 'На слайде гликолиз: сколько чистых моль АТФ образуется из 1 моль глюкозы? (1-я цифра)'
            },
            digit: '2'
          },
          {
            id: 1, icon: '🧬',
            name: { uz: '2. DNK Sentrifuga', en: '2. DNA Centrifuge', ru: '2. ДНК Центрифуга' },
            q: {
              uz: 'Guanin (G) va Sitozin (C) azot asoslari orasida nechta vodorod bog‘i mavjud? (2-raqam)',
              en: 'How many hydrogen bonds connect Guanine (G) and Cytosine (C)? (Digit 2)',
              ru: 'Сколько водородных связей соединяет Гуанин (G) и Цитозин (C)? (2-я цифра)'
            },
            digit: '3'
          },
          {
            id: 2, icon: '⚡',
            name: { uz: '3. Mitoxondriya Reaktori', en: '3. Mitochondria Reactor', ru: '3. Реактор Митохондрий' },
            q: {
              uz: '1 mol glyukoza to‘liq parchalanganda jami 38 mol ATF hosil bo‘ladi. Oxirgi raqamini kiriting! (3-raqam)',
              en: 'Complete oxidation of 1 mol glucose yields 38 mol ATP in total. Enter its last digit! (Digit 3)',
              ru: 'При полном расщеплении 1 моль глюкозы образуется 38 моль АТФ. Введите последнюю цифру! (3-я цифра)'
            },
            digit: '8'
          },
          {
            id: 3, icon: '🌿',
            name: { uz: '4. Fotosintez Kolbasi', en: '4. Photosynthesis Flask', ru: '4. Колба Фотосинтеза' },
            q: {
              uz: '1 mol glyukoza sintezlanishi uchun nechta mol CO₂ yutiladi? (4-raqam)',
              en: 'How many moles of CO₂ are absorbed to synthesize 1 mole of glucose? (Digit 4)',
              ru: 'Сколько моль CO₂ поглощается для синтеза 1 моль глюкозы? (4-я цифра)'
            },
            digit: '6'
          }
        ]
      },
      {
        code: '4129',
        clues: [
          {
            id: 0, icon: '🔬',
            name: { uz: '1. Mikroskop', en: '1. Microscope', ru: '1. Микроскоп' },
            q: {
              uz: 'Odamda nechta asosiy AB0 qon guruhi mavjud? (1-raqam)',
              en: 'How many main AB0 blood groups exist in humans? (Digit 1)',
              ru: 'Сколько основных групп крови системы AB0 существует у человека? (1-я цифра)'
            },
            digit: '4'
          },
          {
            id: 1, icon: '🧬',
            name: { uz: '2. DNK Sentrifuga', en: '2. DNA Centrifuge', ru: '2. ДНК Центрифуга' },
            q: {
              uz: 'Erkaklarda (XY) nechta Y-xromosoma mavjud? (2-raqam)',
              en: 'How many Y-chromosomes are present in a normal human male (XY)? (Digit 2)',
              ru: 'Сколько Y-хромосом у мужчины (XY)? (2-я цифра)'
            },
            digit: '1'
          },
          {
            id: 2, icon: '⚡',
            name: { uz: '3. Mitoxondriya Reaktori', en: '3. Mitochondria Reactor', ru: '3. Реактор Митохондрий' },
            q: {
              uz: 'Adenin (A) va Timin (T) orasida nechta vodorod bog‘i bor? (3-raqam)',
              en: 'How many hydrogen bonds connect Adenine (A) and Thymine (T)? (Digit 3)',
              ru: 'Сколько водородных связей между Аденином (A) и Тимином (T)? (3-я цифра)'
            },
            digit: '2'
          },
          {
            id: 3, icon: '🌿',
            name: { uz: '4. Fotosintez Kolbasi', en: '4. Photosynthesis Flask', ru: '4. Колба Фотосинтеза' },
            q: {
              uz: 'Digibrid chatishtirishda (AaBb × AaBb) dominant fenotipli avlodlar ulushi nechaga teng (X : 3 : 3 : 1)? (4-raqam)',
              en: 'In a dihybrid cross (AaBb × AaBb), what is the dominant phenotype ratio X in X:3:3:1? (Digit 4)',
              ru: 'При дигибридном скрещивании (AaBb × AaBb) доля доминантного фенотипа X в X:3:3:1? (4-я цифра)'
            },
            digit: '9'
          }
        ]
      }
    ];

    let levelIdx = 0;
    let score = 0;
    let best = Game3DManager.getBest(GAME_KEY);
    let started = false;
    let inspected = new Set();
    let activeClueIdx = 0;
    let enteredCode = '';
    let showRule = true;

    mount.innerHTML = `
      <div class="game-wrapper-card">
        <div class="game-hud-bar">
          <div class="game-hud-stats">
            <span class="hud-pill"><span id="g3LblLevel">${tr('game_level', lang)}</span>: <strong id="g3Level">1</strong></span>
            <span class="hud-pill"><span id="g3LblScore">${tr('game_score', lang)}</span>: <strong id="g3Score">0</strong></span>
            <span class="hud-pill"><span id="g3LblBest">${tr('game_best', lang)}</span>: <strong id="g3Best">${best}</strong></span>
          </div>
          <div class="game-hud-actions">
            <button type="button" id="g3BtnRule" class="game-mini-btn secondary">${tr('rulesBtn', lang)}</button>
            <button type="button" id="g3BtnStart" class="game-mini-btn" style="background:#059669; color:#fff;">▶ Start</button>
            <button type="button" id="g3BtnRestart" class="game-mini-btn">${tr('restartBtn', lang)}</button>
          </div>
        </div>
        <div id="g3RuleBox" class="game-rule-banner">${tr('game_3_rule', lang)}</div>
        <div class="game-3d-stage" id="g3Stage" style="height:230px;">
          <canvas id="g3Canvas" class="game-3d-canvas"></canvas>
        </div>
        <div class="quest-panel-box">
          <div class="quest-objects-bar" id="g3ObjBar"></div>
          <div id="g3ClueText" style="font-size:12.5px; font-weight:700; color:#0F2922; background:#ECFDF5; padding:8px 10px; border-radius:10px; border:1px solid rgba(13,122,95,0.22);"></div>
          <div style="display:flex; align-items:center; justify-content:space-between; margin-top:8px; gap:8px;">
            <span style="font-size:12px; font-weight:800; color:#074E3C;">🔐 KOD: <span id="g3CodeDisplay" style="letter-spacing:4px; font-size:16px; background:#074E3C; color:#34D399; padding:3px 10px; border-radius:8px;">____</span></span>
            <span id="g3CodeMsg" style="font-size:11.5px; font-weight:700; color:#0D7A5F;"></span>
          </div>
          <div class="quest-keypad-grid">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `<button type="button" class="qkey-btn" data-qd="${d}">${d}</button>`).join('')}
            <button type="button" class="qkey-btn qkey-del" data-qact="del">⌫</button>
            <button type="button" class="qkey-btn qkey-ok" data-qact="ok">🔓 OK</button>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('g3Canvas');
    const stageEl = document.getElementById('g3Stage');
    const renderer = Game3DManager.createWebGLRenderer(canvas);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a2922);

    const camera = new THREE.PerspectiveCamera(46, stageEl.clientWidth / stageEl.clientHeight, 0.1, 100);
    camera.position.set(0, 3.4, 6.2);
    camera.lookAt(0, 0.4, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const spot = new THREE.PointLight(0x34d399, 1.5, 25);
    spot.position.set(0, 5, 4);
    scene.add(spot);

    // Lab table
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.25, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x114b3c, roughness: 0.5 })
    );
    table.position.y = -0.2;
    scene.add(table);

    // 4 interactive 3D lab objects + Safe
    const labMeshes = [];
    const objConfigs = [
      { x: -2.5, color: 0x38bdf8, geo: new THREE.CylinderGeometry(0.22, 0.36, 1.1, 14) }, // Microscope
      { x: -1.1, color: 0xc084fc, geo: new THREE.TorusKnotGeometry(0.32, 0.1, 40, 8) },    // DNA
      { x: 0.3,  color: 0xfacc15, geo: new THREE.OctahedronGeometry(0.45, 0) },          // Mitochondria
      { x: 1.7,  color: 0x10b981, geo: new THREE.ConeGeometry(0.42, 1.0, 16) }           // Flask
    ];

    objConfigs.forEach((cfg, idx) => {
      const m = new THREE.Mesh(cfg.geo, new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.25, metalness: 0.25 }));
      m.position.set(cfg.x, 0.55, 0);
      m.userData = { clueIdx: idx };
      scene.add(m);
      labMeshes.push(m);
    });

    // 3D Vault Safe
    const safeDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.1, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.6 })
    );
    safeDoor.position.set(2.95, 0.5, 0);
    scene.add(safeDoor);

    function renderQuestUI() {
      const lvl = QUEST_LEVELS[levelIdx % QUEST_LEVELS.length];
      document.getElementById('g3Level').textContent = levelIdx + 1;
      document.getElementById('g3Score').textContent = score;
      document.getElementById('g3Best').textContent = best;

      const bar = document.getElementById('g3ObjBar');
      bar.innerHTML = lvl.clues.map((cl, i) => `
        <button type="button" class="quest-obj-btn ${inspected.has(i) ? 'solved' : ''}" data-cidx="${i}"
          style="${activeClueIdx === i ? 'border:2px solid #0D7A5F;' : ''}">
          ${cl.icon} ${cl.name[lang] || cl.name.uz}
        </button>
      `).join('');

      bar.querySelectorAll('[data-cidx]').forEach((b) => {
        b.addEventListener('click', () => {
          activeClueIdx = parseInt(b.getAttribute('data-cidx'), 10);
          inspected.add(activeClueIdx);
          renderQuestUI();
        });
      });

      const activeClue = lvl.clues[activeClueIdx];
      document.getElementById('g3ClueText').textContent = `${activeClue.icon} ${activeClue.q[lang] || activeClue.q.uz}`;
      document.getElementById('g3CodeDisplay').textContent = enteredCode.padEnd(4, '_');
    }

    // Raycast clicking on 3D lab objects
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    stageEl.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(labMeshes, false);
      if (hits.length) {
        activeClueIdx = hits[0].object.userData.clueIdx;
        inspected.add(activeClueIdx);
        renderQuestUI();
      }
    });

    mount.querySelectorAll('[data-qd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (enteredCode.length < 4) {
          enteredCode += btn.getAttribute('data-qd');
          document.getElementById('g3CodeDisplay').textContent = enteredCode.padEnd(4, '_');
        }
      });
    });

    mount.querySelectorAll('[data-qact]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-qact');
        if (act === 'del') {
          enteredCode = enteredCode.slice(0, -1);
          document.getElementById('g3CodeDisplay').textContent = enteredCode.padEnd(4, '_');
          document.getElementById('g3CodeMsg').textContent = '';
        } else if (act === 'ok') {
          const lvl = QUEST_LEVELS[levelIdx % QUEST_LEVELS.length];
          if (enteredCode === lvl.code) {
            score += 250;
            best = Game3DManager.saveScore(GAME_KEY, score);
            safeDoor.rotation.y = -1.1;
            document.getElementById('g3CodeMsg').textContent = `✅ ${tr('game_win', lang)} +250`;
            setTimeout(() => {
              safeDoor.rotation.y = 0;
              levelIdx++;
              enteredCode = '';
              inspected.clear();
              activeClueIdx = 0;
              document.getElementById('g3CodeMsg').textContent = '';
              renderQuestUI();
            }, 1100);
          } else {
            document.getElementById('g3CodeMsg').textContent = '❌ Xato kod!';
            enteredCode = '';
            document.getElementById('g3CodeDisplay').textContent = '____';
          }
        }
      });
    });

    document.getElementById('g3BtnStart').addEventListener('click', () => { inspected.add(activeClueIdx); renderQuestUI(); });
    document.getElementById('g3BtnRestart').addEventListener('click', () => {
      levelIdx = 0;
      score = 0;
      enteredCode = '';
      inspected.clear();
      activeClueIdx = 0;
      safeDoor.rotation.y = 0;
      renderQuestUI();
    });

    document.getElementById('g3BtnRule').addEventListener('click', () => {
      showRule = !showRule;
      document.getElementById('g3RuleBox').classList.toggle('hidden', !showRule);
    });

    const onResize = () => {
      if (!stageEl.clientWidth) return;
      camera.aspect = stageEl.clientWidth / stageEl.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
    };
    window.addEventListener('resize', onResize);

    inspected.add(0);
    renderQuestUI();

    let tAcc = 0;
    Game3DManager.register('game_3', {
      update(dt) {
        tAcc += dt;
        labMeshes.forEach((m, idx) => {
          m.rotation.y = tAcc * 1.1 + idx;
          const isSel = idx === activeClueIdx;
          m.position.y = isSel ? 0.72 + Math.sin(tAcc * 4) * 0.08 : 0.55;
        });
        renderer.render(scene, camera);
      },
      onLangChange(newLang) {
        lang = newLang;
        document.getElementById('g3LblLevel').textContent = tr('game_level', lang);
        document.getElementById('g3LblScore').textContent = tr('game_score', lang);
        document.getElementById('g3LblBest').textContent = tr('game_best', lang);
        document.getElementById('g3BtnRule').textContent = tr('rulesBtn', lang);
        document.getElementById('g3BtnRestart').textContent = tr('restartBtn', lang);
        document.getElementById('g3RuleBox').textContent = tr('game_3_rule', lang);
        renderQuestUI();
      },
      dispose() {
        window.removeEventListener('resize', onResize);
        Game3DManager.disposeThree(scene, renderer);
      }
    });
  }

  // ==========================================================================
  // 4-O'YIN: DNK SPRINT (3D QO'SH SPIRAL YO'LAKDA KOMPLEMENTAR NUKLEOTIDLAR)
  // ==========================================================================
  function renderGame4_DNASprint(mount, initLang) {
    let lang = initLang || window.BIOHELIX_LANG || 'uz';
    const GAME_KEY = 'dnksprint';

    const BASES = ['A', 'T', 'G', 'C'];
    const COMPLEMENT = { A: 'T', T: 'A', G: 'C', C: 'G' };
    const BASE_COLORS = { A: '#10B981', T: '#F59E0B', G: '#3B82F6', C: '#EC4899' };

    let score = 0;
    let best = Game3DManager.getBest(GAME_KEY);
    let started = false;
    let lives = 3;
    let lane = 1; // 0: left, 1: center, 2: right
    let templateBase = 'A';
    let gameOver = false;
    let showRule = true;

    mount.innerHTML = `
      <div class="game-wrapper-card">
        <div class="game-hud-bar">
          <div class="game-hud-stats">
            <span class="hud-pill"><span id="g4LblScore">${tr('game_score', lang)}</span>: <strong id="g4Score">0</strong></span>
            <span class="hud-pill"><span id="g4LblBest">${tr('game_best', lang)}</span>: <strong id="g4Best">${best}</strong></span>
            <span class="hud-pill">❤️ <strong id="g4Lives">3</strong></span>
            <span class="hud-pill" style="background:#074E3C; color:#FFFFFF;">DNK: <strong id="g4Target" style="color:#34D399;">A → ?</strong></span>
          </div>
          <div class="game-hud-actions">
            <button type="button" id="g4BtnRule" class="game-mini-btn secondary">${tr('rulesBtn', lang)}</button>
            <button type="button" id="g4BtnStart" class="game-mini-btn" style="background:#059669; color:#fff;">▶ Start</button>
            <button type="button" id="g4BtnRestart" class="game-mini-btn">${tr('restartBtn', lang)}</button>
          </div>
        </div>
        <div id="g4RuleBox" class="game-rule-banner">${tr('game_4_rule', lang)}</div>
        <div class="game-3d-stage" id="g4Stage">
          <canvas id="g4Canvas" class="game-3d-canvas"></canvas>
          <div id="g4Overlay" class="game-overlay-banner hidden">
            <h4 id="g4OverTitle">${tr('game_over', lang)}</h4>
            <p id="g4OverSub"></p>
            <button type="button" id="g4OverRestart" class="primary-action-btn" style="max-width:180px;">${tr('restartBtn', lang)}</button>
          </div>
        </div>
        <div class="sprint-lane-controls">
          <button type="button" id="g4LeftBtn" class="sprint-ctrl-btn">◀ Chapga</button>
          <button type="button" id="g4RightBtn" class="sprint-ctrl-btn">O‘ngga ▶</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('g4Canvas');
    const stageEl = document.getElementById('g4Stage');
    const renderer = Game3DManager.createWebGLRenderer(canvas);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x051b16);
    scene.fog = new THREE.FogExp2(0x051b16, 0.045);

    const camera = new THREE.PerspectiveCamera(55, stageEl.clientWidth / stageEl.clientHeight, 0.1, 80);
    camera.position.set(0, 3.2, 6.0);
    camera.lookAt(0, 0.5, -5);

    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const dLight = new THREE.DirectionalLight(0x6ee7b7, 1.1);
    dLight.position.set(2, 8, 5);
    scene.add(dLight);

    // 3-Lane DNA Track
    const track = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.15, 60),
      new THREE.MeshStandardMaterial({ color: 0x0d3b30, roughness: 0.7 })
    );
    track.position.set(0, -0.1, -22);
    scene.add(track);

    // Helix side rails
    const railGroup = new THREE.Group();
    scene.add(railGroup);
    const railGeo = new THREE.SphereGeometry(0.14, 10, 10);
    const railMatL = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const railMatR = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (let i = 0; i < 36; i++) {
      const z = -i * 1.4;
      const mL = new THREE.Mesh(railGeo, railMatL);
      mL.position.set(-2.35, 0.4 + Math.sin(i * 0.5) * 0.4, z);
      const mR = new THREE.Mesh(railGeo, railMatR);
      mR.position.set(2.35, 0.4 + Math.cos(i * 0.5) * 0.4, z);
      railGroup.add(mL, mR);
    }

    // Player Polymerase Orb
    const playerMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.5, roughness: 0.2 })
    );
    playerMesh.position.set(0, 0.45, 2.2);
    scene.add(playerMesh);

    const laneX = [-1.35, 0, 1.35];
    const items = [];
    const baseTexMap = {};
    BASES.forEach((b) => {
      baseTexMap[b] = makeBadgeTexture(b, COMPLEMENT[b], BASE_COLORS[b], '#FFFFFF');
    });
    const uvTex = makeBadgeTexture('UV', 'MUT', '#DC2626', '#FCA5A5');

    function pickNewTemplate() {
      templateBase = BASES[Math.floor(Math.random() * BASES.length)];
      document.getElementById('g4Target').textContent = `${templateBase} → ${COMPLEMENT[templateBase]}`;
    }

    function spawnWave() {
      const correctBase = COMPLEMENT[templateBase];
      const correctLane = Math.floor(Math.random() * 3);
      const boxGeo = new THREE.BoxGeometry(0.85, 0.85, 0.85);

      for (let l = 0; l < 3; l++) {
        let kind = 'wrong';
        let baseChar = BASES.filter((b) => b !== correctBase)[l % 3];
        if (l === correctLane) {
          kind = 'correct';
          baseChar = correctBase;
        } else if (Math.random() < 0.45) {
          kind = 'uv';
        }

        const mat = new THREE.MeshStandardMaterial({
          map: kind === 'uv' ? uvTex : baseTexMap[baseChar],
          roughness: 0.28
        });
        const mesh = new THREE.Mesh(boxGeo, mat);
        mesh.position.set(laneX[l], 0.5, -28);
        mesh.userData = { lane: l, kind, baseChar, hit: false };
        scene.add(mesh);
        items.push(mesh);
      }
    }

    function shiftLane(delta) {
      started = true;
      if (gameOver) return;
      lane = Math.max(0, Math.min(2, lane + delta));
    }

    function resetSprint() {
      items.forEach((m) => scene.remove(m));
      items.length = 0;
      score = 0;
      lives = 3;
      lane = 1;
      gameOver = false;
      document.getElementById('g4Score').textContent = '0';
      document.getElementById('g4Lives').textContent = '3';
      document.getElementById('g4Overlay').classList.add('hidden');
      pickNewTemplate();
      spawnWave();
    }

    document.getElementById('g4LeftBtn').addEventListener('click', () => shiftLane(-1));
    document.getElementById('g4RightBtn').addEventListener('click', () => shiftLane(1));
    document.getElementById('g4BtnStart').addEventListener('click', () => { resetSprint(); started = true; });
    document.getElementById('g4BtnRestart').addEventListener('click', () => { resetSprint(); started = false; });
    document.getElementById('g4OverRestart').addEventListener('click', resetSprint);
    document.getElementById('g4BtnRule').addEventListener('click', () => {
      showRule = !showRule;
      document.getElementById('g4RuleBox').classList.toggle('hidden', !showRule);
    });

    let sx = 0;
    stageEl.addEventListener('touchstart', (e) => { if (e.touches.length) sx = e.touches[0].clientX; }, { passive: true });
    stageEl.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 20) shiftLane(dx > 0 ? 1 : -1);
    }, { passive: true });

    const onKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') shiftLane(-1);
      else if (e.key === 'ArrowRight' || e.key === 'd') shiftLane(1);
    };
    window.addEventListener('keydown', onKey);

    const onResize = () => {
      if (!stageEl.clientWidth) return;
      camera.aspect = stageEl.clientWidth / stageEl.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
    };
    window.addEventListener('resize', onResize);

    resetSprint();

    let spawnTimer = 0;
    Game3DManager.register('game_4', {
      update(dt) {
        if (!gameOver && started) {
          const speed = 10 + Math.min(12, score / 80);
          spawnTimer += dt;
          if (spawnTimer >= 1.65) {
            spawnTimer = 0;
            spawnWave();
          }

          playerMesh.position.x += (laneX[lane] - playerMesh.position.x) * Math.min(1, dt * 15);
          playerMesh.rotation.z -= dt * 4;

          for (let i = items.length - 1; i >= 0; i--) {
            const m = items[i];
            m.position.z += speed * dt;
            m.rotation.y += dt * 1.5;

            if (!m.userData.hit && Math.abs(m.position.z - playerMesh.position.z) < 0.72 && m.userData.lane === lane) {
              m.userData.hit = true;
              if (m.userData.kind === 'correct') {
                score += 25;
                best = Game3DManager.saveScore(GAME_KEY, score);
                document.getElementById('g4Score').textContent = score;
                document.getElementById('g4Best').textContent = best;
                pickNewTemplate();
              } else {
                lives--;
                document.getElementById('g4Lives').textContent = Math.max(0, lives);
                if (lives <= 0) {
                  gameOver = true;
                  document.getElementById('g4OverTitle').textContent = tr('game_over', lang);
                  document.getElementById('g4OverSub').textContent = `${tr('game_score', lang)}: ${score} | ${tr('game_best', lang)}: ${best}`;
                  document.getElementById('g4Overlay').classList.remove('hidden');
                }
              }
              scene.remove(m);
              items.splice(i, 1);
              continue;
            }

            if (m.position.z > 6) {
              scene.remove(m);
              items.splice(i, 1);
            }
          }
        }
        renderer.render(scene, camera);
      },
      onLangChange(newLang) {
        lang = newLang;
        document.getElementById('g4LblScore').textContent = tr('game_score', lang);
        document.getElementById('g4LblBest').textContent = tr('game_best', lang);
        document.getElementById('g4BtnRule').textContent = tr('rulesBtn', lang);
        document.getElementById('g4BtnRestart').textContent = tr('restartBtn', lang);
        document.getElementById('g4RuleBox').textContent = tr('game_4_rule', lang);
      },
      dispose() {
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', onResize);
        Object.values(baseTexMap).forEach((t) => t.dispose());
        uvTex.dispose();
        Game3DManager.disposeThree(scene, renderer);
      }
    });
  }

  // ==================== GLOBAL EXPORT (1–4-O'YINLAR) ====================
  window.launchBioGamePart1 = function (gameId, mount, lang) {
    if (!mount) return;
    if (typeof THREE === 'undefined') {
      mount.innerHTML = `<div class="card-panel" style="color:#DC2626; font-weight:700;">Three.js (libs/three.min.js) topilmadi! Iltimos libs/three.min.js faylini papkaga joylashtiring.</div>`;
      return;
    }
    if (gameId === 1) renderGame1_Evo2048(mount, lang);
    else if (gameId === 2) renderGame2_BioMatch3(mount, lang);
    else if (gameId === 3) renderGame3_BioQuest(mount, lang);
    else if (gameId === 4) renderGame4_DNASprint(mount, lang);
  };
})();
