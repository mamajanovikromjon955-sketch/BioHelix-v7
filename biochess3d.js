(function (global) {
    'use strict';

    const FALLBACK_TEXT = {
        'biochess.king': { uz: 'Shoh (Miya)', en: 'King (Brain)', ru: 'Король (Мозг)' },
        'biochess.queen': { uz: 'Farzin (Yurak)', en: 'Queen (Heart)', ru: 'Ферзь (Сердце)' },
        'biochess.rook': { uz: 'Ruh (Jigar)', en: 'Rook (Liver)', ru: 'Ладья (Печень)' },
        'biochess.bishop': { uz: 'Fil (Oʻpka)', en: 'Bishop (Lungs)', ru: 'Слон (Лёгкие)' },
        'biochess.knight': { uz: 'Ot (Buyrak)', en: 'Knight (Kidney)', ru: 'Конь (Почка)' },
        'biochess.pawn': { uz: 'Piyoda (Oshqozon)', en: 'Pawn (Stomach)', ru: 'Пешка (Желудок)' },
        'biochess.check': { uz: 'Shoh!', en: 'Check!', ru: 'Шах!' },
        'biochess.checkmate': { uz: 'Mat!', en: 'Checkmate!', ru: 'Мат!' },
        'biochess.draw': { uz: 'Durang!', en: 'Draw!', ru: 'Ничья!' },
        'biochess.white_turn': { uz: 'Oq jamoa navbati', en: 'White Team Turn', ru: 'Ход белых' },
        'biochess.black_turn': { uz: 'Koʻk/Qora jamoa navbati', en: 'Dark/Blue Team Turn', ru: 'Ход тёмных' },
        'biochess.ai_thinking': { uz: 'AI oʻylamoqda...', en: 'AI is thinking...', ru: 'ИИ думает...' },
        'biochess.mode_pvp': { uz: '2 Kishilik (Pass & Play)', en: '2 Players (Pass & Play)', ru: '2 Игрока (Pass & Play)' },
        'biochess.mode_ai': { uz: 'AI ga qarshi', en: 'vs AI', ru: 'Против ИИ' },
        'biochess.diff_easy': { uz: 'Oddiy', en: 'Easy', ru: 'Лёгкий' },
        'biochess.diff_medium': { uz: 'Oʻrtacha', en: 'Medium', ru: 'Средний' },
        'biochess.diff_hard': { uz: 'Haqiqatda Qiyin', en: 'Really Hard', ru: 'Очень сложный' },
        'biochess.side_white': { uz: 'Oq tomon', en: 'White Side', ru: 'За белых' },
        'biochess.side_black': { uz: 'Qora tomon', en: 'Black Side', ru: 'За чёрных' },
        'biochess.undo': { uz: 'Orqaga (Undo)', en: 'Undo', ru: 'Назад (Undo)' },
        'biochess.new_game': { uz: 'Yangi oʻyin', en: 'New Game', ru: 'Новая игра' },
        'biochess.flip_cam': { uz: 'Kamerani aylantirish', en: 'Rotate Camera', ru: 'Повернуть камеру' },
        'biochess.promote_title': { uz: 'Oshqozonni aylantirish (Organ tanlang):', en: 'Promote Stomach (Choose Organ):', ru: 'Превращение желудка (Выберите орган):' },
        'biochess.white_wins': { uz: 'Oq jamoa gʻalaba qozondi!', en: 'White Team Wins!', ru: 'Победа белых!' },
        'biochess.black_wins': { uz: 'Qora/Koʻk jamoa gʻalaba qozondi!', en: 'Dark Team Wins!', ru: 'Победа тёмных!' }
    };

    function tr(key) {
        if (typeof global.t === 'function') {
            const val = global.t(key);
            if (val && val !== key) return val;
        }
        const lang = (global.currentLang || localStorage.getItem('biohelix_lang') || 'uz').toLowerCase();
        const item = FALLBACK_TEXT[key];
        return item ? (item[lang] || item.uz) : key;
    }

    class BioChess3D {
        constructor(containerId, options = {}) {
            this.container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
            if (!this.container) throw new Error('BioChess3D: Container element not found.');

            this.workerPath = options.workerPath || 'chess_worker.js';
            this.mode = options.mode || 'ai';
            this.difficulty = options.difficulty || 'medium';
            this.playerSide = options.playerSide || 'w';

            this.boardState = null;
            this.selectedSquare = null;
            this.legalMoves = [];
            this.isAIThinking = false;
            this.pendingPromotion = null;
            this.cameraAngleIndex = 0;

            this.geometryCache = {};
            this.materialCache = {};
            this.pieceMeshes = {};
            this.highlightMeshes = [];
            this.animatedPieces = [];

            this.raycaster = new THREE.Raycaster();
            this.pointer = new THREE.Vector2();
            this.clock = new THREE.Clock();

            this._initCache();
            this._initScene();
            this._buildBoard();
            this._buildUI();
            this._initWorker();
            this._bindEvents();
            this._animate();
        }

        _geo(key, fn) {
            if (!this.geometryCache[key]) this.geometryCache[key] = fn();
            return this.geometryCache[key];
        }

        _mat(key, fn) {
            if (!this.materialCache[key]) this.materialCache[key] = fn();
            return this.materialCache[key];
        }

        _initCache() {
            this._mat('ped_w', () => new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.1 }));
            this._mat('ped_b', () => new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.25 }));
            this._mat('gold', () => new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.75 }));
            this._mat('cyan', () => new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.65 }));
            this._mat('eye_w', () => new THREE.MeshBasicMaterial({ color: 0xffffff }));
            this._mat('eye_p', () => new THREE.MeshBasicMaterial({ color: 0x0f172a }));

            this._mat('brain_w', () => new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.45, metalness: 0.05 }));
            this._mat('brain_b', () => new THREE.MeshStandardMaterial({ color: 0x9d174d, roughness: 0.45, metalness: 0.15 }));
            this._mat('heart_w', () => new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.3, metalness: 0.1 }));
            this._mat('heart_b', () => new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.3, metalness: 0.2 }));
            this._mat('liver_w', () => new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.4, metalness: 0.1 }));
            this._mat('liver_b', () => new THREE.MeshStandardMaterial({ color: 0x431407, roughness: 0.4, metalness: 0.2 }));
            this._mat('lung_w', () => new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.5, metalness: 0.05 }));
            this._mat('lung_b', () => new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.45, metalness: 0.15 }));
            this._mat('kidney_w', () => new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.38, metalness: 0.1 }));
            this._mat('kidney_b', () => new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.38, metalness: 0.2 }));
            this._mat('stomach_w', () => new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.45, metalness: 0.05 }));
            this._mat('stomach_b', () => new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.15 }));

            this._geo('ped_base', () => new THREE.CylinderGeometry(0.36, 0.42, 0.12, 24));
            this._geo('ped_ring', () => new THREE.TorusGeometry(0.37, 0.03, 12, 24));
            this._geo('eye_s', () => new THREE.SphereGeometry(0.065, 14, 14));
            this._geo('pupil_s', () => new THREE.SphereGeometry(0.035, 10, 10));
        }

        _createPedestal(isWhite, scale = 1.0) {
            const g = new THREE.Group();
            const base = new THREE.Mesh(this._geo('ped_base'), this._mat(isWhite ? 'ped_w' : 'ped_b'));
            base.position.y = 0.06;
            base.castShadow = true;
            base.receiveShadow = true;
            const ring = new THREE.Mesh(this._geo('ped_ring'), this._mat(isWhite ? 'gold' : 'cyan'));
            ring.rotation.x = Math.PI / 2;
            ring.position.y = 0.12;
            g.add(base, ring);
            g.scale.set(scale, 1, scale);
            return g;
        }

        _createEyes(y, z, spacing = 0.11, scale = 1.0) {
            const g = new THREE.Group();
            [-1, 1].forEach(dir => {
                const eye = new THREE.Mesh(this._geo('eye_s'), this._mat('eye_w'));
                eye.position.set(dir * spacing, y, z);
                eye.scale.setScalar(scale);
                const pupil = new THREE.Mesh(this._geo('pupil_s'), this._mat('eye_p'));
                pupil.position.set(dir * spacing, y, z + 0.048 * scale);
                pupil.scale.setScalar(scale);
                g.add(eye, pupil);
            });
            return g;
        }

        _createBrainKing(isWhite) {
            const root = new THREE.Group();
            root.add(this._createPedestal(isWhite, 1.05));
            const mat = this._mat(isWhite ? 'brain_w' : 'brain_b');
            const trim = this._mat(isWhite ? 'gold' : 'cyan');
            const hemiGeo = this._geo('brain_hemi', () => {
                const geo = new THREE.SphereGeometry(0.24, 20, 18);
                geo.scale(0.85, 1.05, 1.25);
                return geo;
            });
            const l = new THREE.Mesh(hemiGeo, mat); l.position.set(-0.13, 0.42, 0); l.castShadow = true;
            const r = new THREE.Mesh(hemiGeo, mat); r.position.set(0.13, 0.42, 0); r.castShadow = true;
            root.add(l, r);

            const foldGeo = this._geo('brain_fold', () => new THREE.TorusGeometry(0.11, 0.038, 10, 18, Math.PI * 1.2));
            [[-0.16, 0.54, 0.1, 0.3, 0.5], [0.16, 0.54, 0.1, 0.3, -0.5], [-0.18, 0.44, -0.12, -0.4, 0.3], [0.18, 0.44, -0.12, -0.4, -0.3]].forEach(([x, y, z, rx, rz]) => {
                const f = new THREE.Mesh(foldGeo, mat); f.position.set(x, y, z); f.rotation.set(rx, 0, rz);
                root.add(f);
            });

            root.add(this._createEyes(0.41, 0.27, 0.1, 1.15));

            const crown = new THREE.Group();
            const band = new THREE.Mesh(this._geo('crown_band', () => new THREE.CylinderGeometry(0.16, 0.13, 0.1, 16)), trim);
            crown.add(band);
            const spikeGeo = this._geo('crown_spike', () => new THREE.ConeGeometry(0.035, 0.1, 8));
            for (let i = 0; i < 5; i++) {
                const a = (i / 5) * Math.PI * 2;
                const sp = new THREE.Mesh(spikeGeo, trim);
                sp.position.set(Math.cos(a) * 0.13, 0.08, Math.sin(a) * 0.13);
                crown.add(sp);
            }
            crown.position.set(0, 0.72, 0);
            root.add(crown);
            return root;
        }

        _createHeartQueen(isWhite) {
            const root = new THREE.Group();
            root.add(this._createPedestal(isWhite, 1.0));
            const body = new THREE.Group();
            const mat = this._mat(isWhite ? 'heart_w' : 'heart_b');
            const trim = this._mat(isWhite ? 'gold' : 'cyan');
            const heartGeo = this._geo('heart_geo', () => {
                const s = new THREE.Shape();
                s.moveTo(0, 0.12);
                s.bezierCurveTo(0, 0.22, -0.16, 0.28, -0.24, 0.16);
                s.bezierCurveTo(-0.34, 0.02, -0.18, -0.18, 0, -0.32);
                s.bezierCurveTo(0.18, -0.18, 0.34, 0.02, 0.24, 0.16);
                s.bezierCurveTo(0.16, 0.28, 0, 0.22, 0, 0.12);
                const geo = new THREE.ExtrudeGeometry(s, { steps: 1, depth: 0.18, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 4 });
                geo.center();
                return geo;
            });
            const mainHeart = new THREE.Mesh(heartGeo, mat);
            mainHeart.position.y = 0.44;
            mainHeart.castShadow = true;

            const aortaGeo = this._geo('aorta_geo', () => new THREE.CylinderGeometry(0.055, 0.065, 0.2, 12));
            const a1 = new THREE.Mesh(aortaGeo, mat); a1.position.set(-0.07, 0.72, 0); a1.rotation.z = 0.2;
            const a2 = new THREE.Mesh(aortaGeo, trim); a2.position.set(0.08, 0.70, -0.02); a2.rotation.z = -0.25; a2.scale.set(0.8, 0.85, 0.8);

            const tiara = new THREE.Mesh(this._geo('tiara_geo', () => new THREE.TorusGeometry(0.11, 0.022, 10, 20)), trim);
            tiara.rotation.x = Math.PI / 2;
            tiara.position.set(-0.07, 0.81, 0);

            body.add(mainHeart, a1, a2, tiara, this._createEyes(0.45, 0.17, 0.085, 0.95));
            root.add(body);
            root.userData.isHeart = true;
            root.userData.pulseTarget = body;
            return root;
        }

        _createLiverRook(isWhite) {
            const root = new THREE.Group();
            root.add(this._createPedestal(isWhite, 0.98));
            const mat = this._mat(isWhite ? 'liver_w' : 'liver_b');
            const trim = this._mat(isWhite ? 'gold' : 'cyan');
            const rGeo = this._geo('liver_r', () => { const g = new THREE.SphereGeometry(0.24, 18, 16); g.scale(1.15, 1.25, 0.85); return g; });
            const lGeo = this._geo('liver_l', () => { const g = new THREE.SphereGeometry(0.17, 16, 14); g.scale(1.1, 0.95, 0.8); return g; });
            const rightLobe = new THREE.Mesh(rGeo, mat); rightLobe.position.set(-0.08, 0.42, 0); rightLobe.rotation.z = -0.15; rightLobe.castShadow = true;
            const leftLobe = new THREE.Mesh(lGeo, mat); leftLobe.position.set(0.16, 0.45, 0.02); leftLobe.rotation.z = 0.25; leftLobe.castShadow = true;
            const lig = new THREE.Mesh(this._geo('liver_lig', () => new THREE.BoxGeometry(0.03, 0.46, 0.36)), trim);
            lig.position.set(0.04, 0.43, 0); lig.rotation.z = -0.1;
            root.add(rightLobe, leftLobe, lig, this._createEyes(0.42, 0.21, 0.09, 0.95));
            return root;
        }

        _createLungsBishop(isWhite) {
            const root = new THREE.Group();
            root.add(this._createPedestal(isWhite, 0.95));
            const mat = this._mat(isWhite ? 'lung_w' : 'lung_b');
            const trim = this._mat(isWhite ? 'gold' : 'cyan');
            const lobeGeo = this._geo('lung_lobe', () => { const g = new THREE.CapsuleGeometry(0.12, 0.26, 10, 16); g.scale(0.95, 1.0, 0.85); return g; });
            const lLung = new THREE.Mesh(lobeGeo, mat); lLung.position.set(-0.14, 0.38, 0); lLung.rotation.z = 0.12; lLung.castShadow = true;
            const rLung = new THREE.Mesh(lobeGeo, mat); rLung.position.set(0.14, 0.38, 0); rLung.rotation.z = -0.12; rLung.castShadow = true;
            const trachea = new THREE.Mesh(this._geo('lung_trachea', () => new THREE.CylinderGeometry(0.045, 0.05, 0.32, 12)), trim);
            trachea.position.set(0, 0.62, 0);
            const ringGeo = this._geo('trachea_ring', () => new THREE.TorusGeometry(0.052, 0.012, 8, 16));
            for (let i = 0; i < 3; i++) {
                const ring = new THREE.Mesh(ringGeo, mat);
                ring.rotation.x = Math.PI / 2;
                ring.position.set(0, 0.56 + i * 0.07, 0);
                root.add(ring);
            }
            root.add(lLung, rLung, trachea, this._createEyes(0.39, 0.12, 0.13, 0.85));
            return root;
        }

        _createKidneyKnight(isWhite) {
            const root = new THREE.Group();
            root.add(this._createPedestal(isWhite, 0.92));
            const mat = this._mat(isWhite ? 'kidney_w' : 'kidney_b');
            const trim = this._mat(isWhite ? 'gold' : 'cyan');
            const beanGeo = this._geo('kidney_bean', () => {
                const curve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(-0.08, -0.22, 0),
                    new THREE.Vector3(0.08, -0.12, 0),
                    new THREE.Vector3(0.11, 0.05, 0),
                    new THREE.Vector3(0.05, 0.22, 0),
                    new THREE.Vector3(-0.09, 0.28, 0)
                ]);
                return new THREE.TubeGeometry(curve, 20, 0.145, 16, false);
            });
            const capGeo = this._geo('kidney_cap', () => new THREE.SphereGeometry(0.145, 16, 14));
            const kGroup = new THREE.Group();
            const body = new THREE.Mesh(beanGeo, mat); body.castShadow = true;
            const topCap = new THREE.Mesh(capGeo, mat); topCap.position.set(-0.09, 0.28, 0);
            const botCap = new THREE.Mesh(capGeo, mat); botCap.position.set(-0.08, -0.22, 0);
            const ureter = new THREE.Mesh(this._geo('kidney_ureter', () => new THREE.CylinderGeometry(0.035, 0.028, 0.24, 10)), trim);
            ureter.position.set(-0.08, -0.14, 0.04); ureter.rotation.z = 0.2;
            kGroup.add(body, topCap, botCap, ureter);
            kGroup.position.set(0.02, 0.44, 0);
            root.add(kGroup, this._createEyes(0.48, 0.15, 0.075, 0.9));
            return root;
        }

        _createStomachPawn(isWhite) {
            const root = new THREE.Group();
            root.add(this._createPedestal(isWhite, 0.82));
            const mat = this._mat(isWhite ? 'stomach_w' : 'stomach_b');
            const trim = this._mat(isWhite ? 'gold' : 'cyan');
            const pouchGeo = this._geo('stomach_pouch', () => {
                const curve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(-0.06, 0.24, 0),
                    new THREE.Vector3(-0.11, 0.06, 0),
                    new THREE.Vector3(-0.02, -0.10, 0),
                    new THREE.Vector3(0.13, -0.06, 0)
                ]);
                return new THREE.TubeGeometry(curve, 18, 0.125, 14, false);
            });
            const pouch = new THREE.Mesh(pouchGeo, mat); pouch.position.y = 0.32; pouch.castShadow = true;
            const fundus = new THREE.Mesh(this._geo('stomach_fundus', () => new THREE.SphereGeometry(0.135, 14, 14)), mat); fundus.position.set(-0.06, 0.54, 0);
            const pylorus = new THREE.Mesh(this._geo('stomach_pylorus', () => new THREE.SphereGeometry(0.095, 12, 12)), trim); pylorus.position.set(0.14, 0.26, 0);
            root.add(pouch, fundus, pylorus, this._createEyes(0.38, 0.13, 0.07, 0.8));
            return root;
        }

        _buildOrganMesh(pieceChar) {
            const isWhite = pieceChar === pieceChar.toUpperCase();
            const map = { k: '_createBrainKing', q: '_createHeartQueen', r: '_createLiverRook', b: '_createLungsBishop', n: '_createKidneyKnight', p: '_createStomachPawn' };
            const mesh = this[map[pieceChar.toLowerCase()] || '_createStomachPawn'](isWhite);
            if (!isWhite) mesh.rotation.y = Math.PI;
            return mesh;
        }

        _initScene() {
            this.container.style.position = 'relative';
            this.container.style.overflow = 'hidden';
            this.container.style.userSelect = 'none';
            this.container.style.display = 'flex';
            this.container.style.flexDirection = 'column';
            this.canvasWrap = document.createElement('div');
            Object.assign(this.canvasWrap.style, { flex: '1 1 auto', minHeight: '0', position: 'relative', width: '100%', order: '1', overflow: 'hidden' });
            this.container.appendChild(this.canvasWrap);
            const w = this.canvasWrap.clientWidth || this.container.clientWidth || 640;
            const h = this.canvasWrap.clientHeight || 360;
            this.scene = new THREE.Scene();
            this.scene.background = new THREE.Color(0x0b1120);
            this.scene.fog = new THREE.FogExp2(0x0b1120, 0.032);
            this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
            this._updateCameraPosition();
            this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
            this.renderer.setSize(w, h);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            Object.assign(this.renderer.domElement.style, { position: 'absolute', left: '0', top: '0', display: 'block' });
            this.canvasWrap.appendChild(this.renderer.domElement);

            this.scene.add(new THREE.AmbientLight(0xffffff, 0.65));
            const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.95);
            dirLight.position.set(6, 12, 7);
            dirLight.castShadow = true;
            dirLight.shadow.mapSize.set(1024, 1024);
            this.scene.add(dirLight);
            const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.35);
            rimLight.position.set(-6, 6, -6);
            this.scene.add(rimLight);
        }

        _buildBoard() {
            this.boardGroup = new THREE.Group();
            const frame = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.32, 8.6), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 }));
            frame.position.y = -0.18;
            frame.receiveShadow = true;
            this.boardGroup.add(frame);

            const tileGeo = new THREE.BoxGeometry(1, 0.14, 1);
            const lightMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
            const darkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });
            const ringGeo = new THREE.RingGeometry(0.24, 0.38, 24);
            ringGeo.rotateX(-Math.PI / 2);

            for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
                const tile = new THREE.Mesh(tileGeo, (r + c) % 2 === 0 ? lightMat : darkMat);
                const x = c - 3.5, z = r - 3.5;
                tile.position.set(x, -0.07, z);
                tile.receiveShadow = true;
                tile.userData = { r, c, type: 'tile' };
                this.boardGroup.add(tile);

                const marker = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
                marker.position.set(x, 0.015, z);
                marker.visible = false;
                marker.userData = { r, c };
                this.boardGroup.add(marker);
                this.highlightMeshes.push(marker);
            }
            this.scene.add(this.boardGroup);
        }

        _updateCameraPosition() {
            const views = [[0, 8.2, 8.0, 0.2], [8.2, 7.8, 0, 0], [0, 8.2, -8.0, -0.2], [0, 11.2, 0.01, 0]];
            const [x, y, z, lz] = views[this.cameraAngleIndex % views.length];
            const asp = this.camera.aspect || 1;
            const k = Math.max(1, 1.18 / asp); // tor ekranda butun taxta sig'ishi uchun kamerani uzoqlashtiramiz
            this.camera.position.set(x * k, y * k, z * k);
            this.camera.lookAt(0, 0, lz);
        }

        rotateCamera() {
            this.cameraAngleIndex = (this.cameraAngleIndex + 1) % 4;
            this._updateCameraPosition();
        }

        _syncPiecesToBoard(board) {
            Object.values(this.pieceMeshes).forEach(m => this.boardGroup.remove(m));
            this.pieceMeshes = {};
            this.animatedPieces = [];
            for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
                const p = board[r][c];
                if (!p) continue;
                const mesh = this._buildOrganMesh(p);
                mesh.position.set(c - 3.5, 0, r - 3.5);
                mesh.traverse(ch => { if (ch.isMesh) ch.userData.square = { r, c }; });
                this.boardGroup.add(mesh);
                this.pieceMeshes[`${r}_${c}`] = mesh;
                if (mesh.userData.isHeart) this.animatedPieces.push(mesh);
            }
        }

        _clearHighlights() { this.highlightMeshes.forEach(m => { m.visible = false; }); }

        _showLegalMoveHighlights(moves) {
            this._clearHighlights();
            moves.forEach(m => {
                const marker = this.highlightMeshes.find(h => h.userData.r === m.toR && h.userData.c === m.toC);
                if (marker) { marker.material.color.setHex(m.captured ? 0xef4444 : 0x10b981); marker.visible = true; }
            });
        }

        _initWorker() {
            try {
                if (typeof Worker !== 'undefined' && window.location.protocol !== 'file:') {
                    this.worker = new Worker(this.workerPath);
                } else {
                    throw new Error('Fallback to inline worker');
                }
            } catch (err) {
                const fb = global.BioChessWorkerFallback;
                this.worker = {
                    onmessage: null,
                    postMessage(msg) {
                        if (fb && typeof fb.onmessageHandler === 'function') {
                            fb.onmessage = (ev) => {
                                if (typeof this.onmessage === 'function') this.onmessage(ev);
                            };
                            fb.onmessageHandler({ data: msg });
                        }
                    },
                    terminate() {}
                };
            }
            this.worker.onmessage = (e) => {
                const { type, payload } = e.data;
                if (type === 'STATE_UPDATE' || type === 'UNDO_APPLIED') {
                    this.isAIThinking = false;
                    this.boardState = payload;
                    this.selectedSquare = null;
                    this.legalMoves = [];
                    this._clearHighlights();
                    this._syncPiecesToBoard(payload.board);
                    this._updateHUD();
                    this._checkAndTriggerAI();
                } else if (type === 'LEGAL_MOVES') {
                    this.legalMoves = payload.moves;
                    this._showLegalMoveHighlights(this.legalMoves);
                } else if (type === 'MOVE_APPLIED' || type === 'AI_MOVE_APPLIED') {
                    this.isAIThinking = false;
                    this.boardState = payload.state;
                    this.selectedSquare = null;
                    this.legalMoves = [];
                    this._clearHighlights();
                    this._syncPiecesToBoard(payload.state.board);
                    const moved = this.pieceMeshes[`${payload.move.toR}_${payload.move.toC}`];
                    if (moved && moved.userData.isHeart) moved.userData.pulseTimer = 1.2;
                    this._updateHUD();
                    if (type === 'MOVE_APPLIED') this._checkAndTriggerAI();
                }
            };
            this.worker.postMessage({ type: 'INIT' });
        }

        _checkAndTriggerAI() {
            if (!this.boardState) return;
            const st = this.boardState.status.status;
            if (st !== 'playing' && st !== 'check') return;
            if (this.mode === 'ai' && this.boardState.turn !== this.playerSide && !this.isAIThinking) {
                this.isAIThinking = true;
                this._updateHUD();
                setTimeout(() => this.worker.postMessage({ type: 'REQUEST_AI_MOVE', payload: { difficulty: this.difficulty } }), 180);
            }
        }

        _buildUI() {
            this.hudTop = document.createElement('div');
            Object.assign(this.hudTop.style, {
                position: 'relative', order: '0', flex: '0 0 auto', margin: '6px 6px 0', display: 'flex', flexWrap: 'wrap',
                justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '8px 12px',
                background: 'rgba(15, 23, 42, 0.85)', borderRadius: '12px', color: '#f8fafc', fontSize: '13px', zIndex: '10'
            });
            this.statusLabel = document.createElement('div'); this.statusLabel.style.fontWeight = '700';
            this.organInfoLabel = document.createElement('div'); this.organInfoLabel.style.color = '#38bdf8'; this.organInfoLabel.style.fontWeight = '600';
            this.hudTop.append(this.statusLabel, this.organInfoLabel);
            this.container.appendChild(this.hudTop);

            this.hudBottom = document.createElement('div');
            Object.assign(this.hudBottom.style, {
                position: 'relative', order: '2', flex: '0 0 auto', margin: '0 6px 6px', display: 'flex', flexWrap: 'wrap',
                justifyContent: 'center', gap: '6px', padding: '8px', background: 'rgba(15, 23, 42, 0.85)', borderRadius: '12px', zIndex: '10'
            });
            const selStyle = { padding: '6px 8px', borderRadius: '8px', border: '1px solid #475569', background: '#1e293b', color: '#f8fafc', fontSize: '12px' };
            const btnStyle = { padding: '6px 10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: '600', fontSize: '12px', cursor: 'pointer' };

            this.modeSelect = document.createElement('select'); Object.assign(this.modeSelect.style, selStyle);
            this.modeSelect.innerHTML = `<option value="ai">${tr('biochess.mode_ai')}</option><option value="pvp">${tr('biochess.mode_pvp')}</option>`;
            this.modeSelect.value = this.mode;
            this.modeSelect.onchange = () => {
                this.mode = this.modeSelect.value;
                this.diffSelect.style.display = this.sideSelect.style.display = this.mode === 'ai' ? 'inline-block' : 'none';
                this.newGame();
            };

            this.diffSelect = document.createElement('select'); Object.assign(this.diffSelect.style, selStyle);
            this.diffSelect.innerHTML = `<option value="easy">${tr('biochess.diff_easy')}</option><option value="medium">${tr('biochess.diff_medium')}</option><option value="hard">${tr('biochess.diff_hard')}</option>`;
            this.diffSelect.value = this.difficulty;
            this.diffSelect.onchange = () => { this.difficulty = this.diffSelect.value; };

            this.sideSelect = document.createElement('select'); Object.assign(this.sideSelect.style, selStyle);
            this.sideSelect.innerHTML = `<option value="w">${tr('biochess.side_white')}</option><option value="b">${tr('biochess.side_black')}</option>`;
            this.sideSelect.value = this.playerSide;
            this.sideSelect.onchange = () => {
                this.playerSide = this.sideSelect.value;
                this.cameraAngleIndex = this.playerSide === 'w' ? 0 : 2;
                this._updateCameraPosition();
                this.newGame();
            };

            this.undoBtn = document.createElement('button'); Object.assign(this.undoBtn.style, btnStyle, { background: '#475569' });
            this.undoBtn.textContent = tr('biochess.undo'); this.undoBtn.onclick = () => this.undoMove();

            this.camBtn = document.createElement('button'); Object.assign(this.camBtn.style, btnStyle, { background: '#0d9488' });
            this.camBtn.textContent = tr('biochess.flip_cam'); this.camBtn.onclick = () => this.rotateCamera();

            this.newBtn = document.createElement('button'); Object.assign(this.newBtn.style, btnStyle);
            this.newBtn.textContent = tr('biochess.new_game'); this.newBtn.onclick = () => this.newGame();

            this.hudBottom.append(this.modeSelect, this.diffSelect, this.sideSelect, this.undoBtn, this.camBtn, this.newBtn);
            this.container.appendChild(this.hudBottom);

            this.promoModal = document.createElement('div');
            Object.assign(this.promoModal.style, {
                position: 'absolute', inset: '0', background: 'rgba(2, 6, 23, 0.82)', display: 'none',
                flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '12px', zIndex: '20', color: '#fff'
            });
            const promoTitle = document.createElement('div'); promoTitle.style.fontWeight = '700'; promoTitle.textContent = tr('biochess.promote_title');
            const promoRow = document.createElement('div'); promoRow.style.display = 'flex'; promoRow.style.gap = '10px'; promoRow.style.flexWrap = 'wrap'; promoRow.style.justifyContent = 'center';

            [['Q', 'biochess.queen', '#e11d48'], ['R', 'biochess.rook', '#9a3412'], ['B', 'biochess.bishop', '#db2777'], ['N', 'biochess.knight', '#c2410c']].forEach(([code, key, bg]) => {
                const b = document.createElement('button');
                Object.assign(b.style, { padding: '10px 14px', borderRadius: '10px', border: '2px solid rgba(255,255,255,0.25)', background: bg, color: '#fff', fontWeight: '700', cursor: 'pointer' });
                b.textContent = tr(key);
                b.onclick = () => {
                    if (!this.pendingPromotion) return;
                    const { fromR, fromC, toR, toC } = this.pendingPromotion;
                    this.pendingPromotion = null;
                    this.promoModal.style.display = 'none';
                    this.worker.postMessage({ type: 'MAKE_MOVE', payload: { fromR, fromC, toR, toC, promotion: code } });
                };
                promoRow.appendChild(b);
            });
            this.promoModal.append(promoTitle, promoRow);
            this.container.appendChild(this.promoModal);
        }

        _updateHUD() {
            if (!this.boardState) return;
            const st = this.boardState.status;
            if (this.isAIThinking) {
                this.statusLabel.textContent = `🤖 ${tr('biochess.ai_thinking')}`;
                this.statusLabel.style.color = '#fbbf24';
                return;
            }
            if (st.status === 'checkmate') {
                this.statusLabel.textContent = `🏆 ${tr('biochess.checkmate')} — ${st.winner === 'w' ? tr('biochess.white_wins') : tr('biochess.black_wins')}`;
                this.statusLabel.style.color = '#f43f5e';
            } else if (['stalemate', 'threefold_repetition', 'fifty_move_rule', 'insufficient_material'].includes(st.status)) {
                this.statusLabel.textContent = `🤝 ${tr('biochess.draw')}`;
                this.statusLabel.style.color = '#38bdf8';
            } else {
                this.statusLabel.textContent = `${st.inCheck ? `⚠️ ${tr('biochess.check')} | ` : ''}${this.boardState.turn === 'w' ? tr('biochess.white_turn') : tr('biochess.black_turn')}`;
                this.statusLabel.style.color = st.inCheck ? '#fb7185' : '#f8fafc';
            }
        }

        _bindEvents() {
            this._onPointerDown = (e) => {
                if (this.isAIThinking || this.pendingPromotion || !this.boardState) return;
                const st = this.boardState.status.status;
                if (st !== 'playing' && st !== 'check') return;
                if (this.mode === 'ai' && this.boardState.turn !== this.playerSide) return;

                const rect = this.renderer.domElement.getBoundingClientRect();
                const cx = e.touches ? e.touches[0].clientX : e.clientX;
                const cy = e.touches ? e.touches[0].clientY : e.clientY;
                this.pointer.x = ((cx - rect.left) / rect.width) * 2 - 1;
                this.pointer.y = -((cy - rect.top) / rect.height) * 2 + 1;
                this.raycaster.setFromCamera(this.pointer, this.camera);
                const hits = this.raycaster.intersectObjects(this.boardGroup.children, true);
                for (const h of hits) {
                    const sq = h.object.userData.square || (h.object.userData.type === 'tile' ? h.object.userData : null);
                    if (sq) { this._onSquareClicked(sq.r, sq.c); return; }
                }
            };
            this._onResize = () => {
                if (!this.canvasWrap || !this.renderer) return;
                const w = this.canvasWrap.clientWidth || 320, h = this.canvasWrap.clientHeight || 320;
                this.camera.aspect = w / h;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(w, h);
                this._updateCameraPosition();
            };
            if (typeof ResizeObserver !== 'undefined') {
                this._resizeObs = new ResizeObserver(() => this._onResize());
                this._resizeObs.observe(this.canvasWrap);
            }
            setTimeout(() => this._onResize && this._onResize(), 0);
            this.renderer.domElement.addEventListener('pointerdown', this._onPointerDown);
            window.addEventListener('resize', this._onResize);
        }

        _onSquareClicked(r, c) {
            const p = this.boardState.board[r][c];
            const turn = this.boardState.turn;
            if (this.selectedSquare) {
                const move = this.legalMoves.find(m => m.toR === r && m.toC === c);
                if (move) {
                    if (move.promotion) {
                        this.pendingPromotion = { fromR: this.selectedSquare.r, fromC: this.selectedSquare.c, toR: r, toC: c };
                        this.promoModal.style.display = 'flex';
                    } else {
                        this.worker.postMessage({ type: 'MAKE_MOVE', payload: { fromR: this.selectedSquare.r, fromC: this.selectedSquare.c, toR: r, toC: c } });
                    }
                    return;
                }
            }
            if (p) {
                const organKeys = { k: 'biochess.king', q: 'biochess.queen', r: 'biochess.rook', b: 'biochess.bishop', n: 'biochess.knight', p: 'biochess.pawn' };
                this.organInfoLabel.textContent = tr(organKeys[p.toLowerCase()]);
                if ((p === p.toUpperCase() ? 'w' : 'b') === turn) {
                    this.selectedSquare = { r, c };
                    this.worker.postMessage({ type: 'GET_LEGAL_MOVES', payload: { r, c } });
                    return;
                }
            } else {
                this.organInfoLabel.textContent = '';
            }
            this.selectedSquare = null;
            this.legalMoves = [];
            this._clearHighlights();
        }

        newGame() {
            this.isAIThinking = false;
            this.pendingPromotion = null;
            this.promoModal.style.display = 'none';
            this.organInfoLabel.textContent = '';
            this.worker.postMessage({ type: 'INIT' });
        }

        undoMove() {
            if (this.isAIThinking || !this.boardState || !this.boardState.canUndo) return;
            const steps = (this.mode === 'ai' && this.boardState.turn === this.playerSide) ? 2 : 1;
            this.worker.postMessage({ type: 'UNDO', payload: { steps } });
        }

        refreshLanguage() {
            this.modeSelect.options[0].text = tr('biochess.mode_ai');
            this.modeSelect.options[1].text = tr('biochess.mode_pvp');
            this.diffSelect.options[0].text = tr('biochess.diff_easy');
            this.diffSelect.options[1].text = tr('biochess.diff_medium');
            this.diffSelect.options[2].text = tr('biochess.diff_hard');
            this.sideSelect.options[0].text = tr('biochess.side_white');
            this.sideSelect.options[1].text = tr('biochess.side_black');
            this.undoBtn.textContent = tr('biochess.undo');
            this.camBtn.textContent = tr('biochess.flip_cam');
            this.newBtn.textContent = tr('biochess.new_game');
            this._updateHUD();
        }

        _animate() {
            this.rafId = requestAnimationFrame(() => this._animate());
            const delta = this.clock.getDelta();
            const elapsed = this.clock.getElapsedTime();
            for (const hGroup of this.animatedPieces) {
                const target = hGroup.userData.pulseTarget;
                if (!target) continue;
                if (hGroup.userData.pulseTimer > 0) {
                    hGroup.userData.pulseTimer -= delta;
                    const beat = 1 + Math.abs(Math.sin(elapsed * 14)) * 0.24;
                    target.scale.set(beat, beat, beat);
                } else {
                    const idle = 1 + Math.sin(elapsed * 3.5) * 0.04;
                    target.scale.set(idle, idle, idle);
                }
            }
            Object.entries(this.pieceMeshes).forEach(([key, mesh]) => {
                const sel = this.selectedSquare && key === `${this.selectedSquare.r}_${this.selectedSquare.c}`;
                const targetY = sel ? 0.25 + Math.sin(elapsed * 6) * 0.05 : 0;
                mesh.position.y += (targetY - mesh.position.y) * 0.2;
            });
            this.renderer.render(this.scene, this.camera);
        }

        destroy() {
            cancelAnimationFrame(this.rafId);
            if (this.worker) this.worker.terminate();
            window.removeEventListener('resize', this._onResize);
            if (this._resizeObs) { this._resizeObs.disconnect(); this._resizeObs = null; }
            if (this.renderer && this.renderer.domElement) {
                this.renderer.domElement.removeEventListener('pointerdown', this._onPointerDown);
                this.renderer.dispose();
            }
            Object.values(this.geometryCache).forEach(g => g.dispose());
            Object.values(this.materialCache).forEach(m => m.dispose());
        }
    }

    global.BioChess3D = BioChess3D;

    global.launchBioChess3D = function (mount, lang) {
        if (!mount) return null;
        if (lang) {
            global.BIOHELIX_LANG = lang;
            global.currentLang = lang;
        }
        mount.innerHTML = `<div id="bioChessStage" class="game-3d-stage" style="height:min(640px,calc(100dvh - 150px));min-height:420px;"></div>`;
        const stage = mount.querySelector('#bioChessStage');
        const instance = new BioChess3D(stage, {
            workerPath: 'chess_worker.js',
            mode: 'ai',
            difficulty: 'medium',
            playerSide: 'w'
        });

        if (global.Game3DManager && typeof global.Game3DManager.register === 'function') {
            global.Game3DManager.register('biochess3d', {
                update: null,
                onLangChange(newLang) {
                    global.BIOHELIX_LANG = newLang;
                    global.currentLang = newLang;
                    if (typeof instance.setLanguage === 'function') {
                        instance.setLanguage(newLang);
                    }
                },
                dispose() {
                    instance.destroy();
                }
            });
        }
        return instance;
    };
})(typeof window !== 'undefined' ? window : this);

/* v8.2: mevali donalar */
(function(){const P=window.BioChess3D&&window.BioChess3D.prototype;if(!P)return;
const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.32,metalness:.08});
function add(g,geo,c,x,y,z,s){const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);if(s)m.scale.set(...s);m.castShadow=true;g.add(m);return m}
const S=r=>new THREE.SphereGeometry(r,28,22),C=(r,h,n)=>new THREE.ConeGeometry(r,h,n||20);
function leaves(g,y,n,r){for(let i=0;i<n;i++){const a=i/n*Math.PI*2,l=add(g,C(.045,.2,6),0x2e9e44,Math.cos(a)*r,y,Math.sin(a)*r);l.rotation.z=-Math.cos(a)*.7;l.rotation.x=Math.sin(a)*.7}}
function make(self,w,fn){const g=new THREE.Group();g.add(self._createPedestal(w,.95));fn(g,(a,b)=>w?a:b);return g}
const F={
_createBrainKing:(g,k)=>{add(g,S(.25),k(0xffc93c,0x9a6400),0,.45,0,[1,1.35,1]);leaves(g,.83,6,.08);add(g,C(.07,.28,6),0x2e9e44,0,.9,0)},
_createHeartQueen:(g,k)=>{add(g,C(.27,.46),k(0xff4d5e,0x8e1030),0,.38,0).rotation.x=Math.PI;add(g,S(.27),k(0xff4d5e,0x8e1030),0,.6,0,[1,.55,1]);leaves(g,.76,7,.1)},
_createLiverRook:(g,k)=>{add(g,S(.29),k(0x58c45a,0x14532d),0,.42,0);for(let i=0;i<4;i++)add(g,new THREE.TorusGeometry(.288,.014,8,36),k(0x1f7a33,0x86c98f),0,.42,0).rotation.y=i*Math.PI/4},
_createLungsBishop:(g,k)=>{const c=k(0xd7e65a,0x6b7a12);add(g,S(.24),c,0,.34,0);add(g,S(.15),c,0,.58,0,[1,1.2,1]);add(g,C(.025,.14,8),0x6b4423,0,.8,0)},
_createKidneyKnight:(g,k)=>{const b=add(g,new THREE.TorusGeometry(.24,.095,16,28,Math.PI*1.15),k(0xffe135,0xa98600),0,.45,0);b.rotation.z=Math.PI*.9;add(g,S(.06),0x6b4423,.04,.7,0)},
_createStomachPawn:(g,k)=>{add(g,S(.21),k(0xff7043,0x7b1fa2),0,.32,0,[1,.92,1]);add(g,C(.022,.12,8),0x6b4423,0,.55,0);add(g,S(.06),0x2e9e44,.07,.55,0,[1.4,.3,.8])}};
Object.keys(F).forEach(n=>{P[n]=function(w){return make(this,w,F[n])}});
})();
