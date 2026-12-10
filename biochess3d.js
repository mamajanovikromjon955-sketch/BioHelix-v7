(function (global) {
    'use strict';

    const FALLBACK_TEXT = {
        'biochess.king': { uz: 'Shoh (Sher)', en: 'King (Lion)', ru: 'Король (Лев)' },
        'biochess.queen': { uz: 'Farzin (Boʻri)', en: 'Queen (Wolf)', ru: 'Ферзь (Волк)' },
        'biochess.rook': { uz: 'Toʻra (Ayiq)', en: 'Rook (Bear)', ru: 'Ладья (Медведь)' },
        'biochess.bishop': { uz: 'Fil (Fil)', en: 'Bishop (Elephant)', ru: 'Слон (Слон)' },
        'biochess.knight': { uz: 'Ot (Ot)', en: 'Knight (Horse)', ru: 'Конь (Конь)' },
        'biochess.pawn': { uz: 'Piyoda (Chumoli)', en: 'Pawn (Ant)', ru: 'Пешка (Муравей)' },
        'biochess.check': { uz: 'Shoh!', en: 'Check!', ru: 'Шах!' },
        'biochess.checkmate': { uz: 'Mat!', en: 'Checkmate!', ru: 'Мат!' },
        'biochess.draw': { uz: 'Durang!', en: 'Draw!', ru: 'Ничья!' },
        'biochess.white_turn': { uz: 'Oq jamoa navbati', en: 'White Team Turn', ru: 'Ход белых' },
        'biochess.black_turn': { uz: 'Qora jamoa navbati', en: 'Dark Team Turn', ru: 'Ход тёмных' },
        'biochess.ai_thinking': { uz: 'AI oʻylamoqda...', en: 'AI is thinking...', ru: 'ИИ думает...' },
        'biochess.mode_pvp': { uz: '2 Kishilik', en: '2 Players', ru: '2 Игрока' },
        'biochess.mode_ai': { uz: 'AI ga qarshi', en: 'vs AI', ru: 'Против ИИ' },
        'biochess.diff_easy': { uz: 'Oddiy', en: 'Easy', ru: 'Лёгкий' },
        'biochess.diff_medium': { uz: 'Oʻrtacha', en: 'Medium', ru: 'Средний' },
        'biochess.diff_hard': { uz: 'Qiyin', en: 'Hard', ru: 'Сложный' },
        'biochess.side_white': { uz: 'Oq tomon', en: 'White Side', ru: 'За белых' },
        'biochess.side_black': { uz: 'Qora tomon', en: 'Black Side', ru: 'За чёрных' },
        'biochess.undo': { uz: 'Orqaga', en: 'Undo', ru: 'Назад' },
        'biochess.new_game': { uz: 'Yangi oʻyin', en: 'New Game', ru: 'Новая игра' },
        'biochess.flip_cam': { uz: 'Aylantirish', en: 'Rotate', ru: 'Поворот' },
        'biochess.settings': { uz: 'Sozlamalar', en: 'Settings', ru: 'Настройки' },
        'biochess.promote_title': { uz: 'Piyodani aylantirish (Dona tanlang):', en: 'Promote Pawn (Choose Piece):', ru: 'Превращение пешки (Выберите фигуру):' },
        'biochess.white_wins': { uz: 'Oq jamoa gʻalaba qozondi!', en: 'White Team Wins!', ru: 'Победа белых!' },
        'biochess.black_wins': { uz: 'Qora jamoa gʻalaba qozondi!', en: 'Dark Team Wins!', ru: 'Победа тёмных!' }
    };

    function tr(key) {
        const item = FALLBACK_TEXT[key];
        const lang = (global.BIOHELIX_LANG || global.currentLang || localStorage.getItem('biohelix_lang') || 'uz').toLowerCase();
        if (item && item[lang]) return item[lang];
        if (typeof global.t === 'function') {
            const val = global.t(key);
            if (val && val !== key) return val;
        }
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
            this.cameraAngleIndex = this.playerSide === 'w' ? 0 : 2;
            this.settingsOpen = false;

            this.geometryCache = {};
            this.materialCache = {};
            this.pieceMeshes = {};
            this.highlightMeshes = [];
            this.activeAnimations = [];
            this.idleTimer = 0;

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
            // Classic chess pedestal materials (White = ivory pearl, Black = rich dark charcoal-bronze with clear shading)
            this._mat('ped_w', () => new THREE.MeshStandardMaterial({
                color: 0xf8fafc, roughness: 0.28, metalness: 0.08
            }));
            this._mat('ped_b', () => new THREE.MeshStandardMaterial({
                color: 0x263042, roughness: 0.34, metalness: 0.25,
                emissive: 0x0f172a, emissiveIntensity: 0.2
            }));

            // Metallic trim rings & crowns
            this._mat('gold', () => new THREE.MeshStandardMaterial({
                color: 0xf59e0b, roughness: 0.24, metalness: 0.78
            }));
            this._mat('cyan', () => new THREE.MeshStandardMaterial({
                color: 0x38bdf8, roughness: 0.24, metalness: 0.68,
                emissive: 0x0284c7, emissiveIntensity: 0.24
            }));

            this._mat('eye_w', () => new THREE.MeshBasicMaterial({ color: 0xffffff }));
            this._mat('eye_p', () => new THREE.MeshBasicMaterial({ color: 0x090d16 }));
            this._mat('ivory', () => new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.22 }));

            // Distinct sculpted animal tones for BOTH teams so dark pieces never turn into black blobs
            const makeAnimalMat = (wHex, bHex, rough = 0.40) => ({
                w: new THREE.MeshStandardMaterial({ color: wHex, roughness: rough, metalness: 0.06 }),
                b: new THREE.MeshStandardMaterial({
                    color: bHex, roughness: rough, metalness: 0.18,
                    emissive: 0x1e293b, emissiveIntensity: 0.18
                })
            });

            const lion = makeAnimalMat(0xfde047, 0xb45309, 0.38);       // Golden Lion vs Copper-Bronze Lion
            const mane = makeAnimalMat(0xd97706, 0x451a03, 0.52);       // Amber Mane vs Deep Mahogany Mane
            const wolf = makeAnimalMat(0xe2e8f0, 0x64748b, 0.42);       // Silver Wolf vs Steel-Slate Wolf
            const wolfDark = makeAnimalMat(0x94a3b8, 0x334155, 0.46);
            const bear = makeAnimalMat(0xd99b66, 0x7c3f24, 0.46);       // Honey Bear vs Grizzly Brown Bear
            const elephant = makeAnimalMat(0xcbd5e1, 0x475569, 0.44);   // Light Grey Elephant vs Charcoal Elephant
            const horse = makeAnimalMat(0xfef3c7, 0x854d0e, 0.36);      // Palomino Horse vs Chestnut-Bronze Horse
            const horseMane = makeAnimalMat(0xb45309, 0x1e1b18, 0.48);
            const ant = makeAnimalMat(0xfb923c, 0x4f46e5, 0.35);        // Amber Ant vs Royal Indigo-Bronze Ant

            this._mat('lion_w', () => lion.w); this._mat('lion_b', () => lion.b);
            this._mat('mane_w', () => mane.w); this._mat('mane_b', () => mane.b);
            this._mat('wolf_w', () => wolf.w); this._mat('wolf_b', () => wolf.b);
            this._mat('wolfd_w', () => wolfDark.w); this._mat('wolfd_b', () => wolfDark.b);
            this._mat('bear_w', () => bear.w); this._mat('bear_b', () => bear.b);
            this._mat('ele_w', () => elephant.w); this._mat('ele_b', () => elephant.b);
            this._mat('horse_w', () => horse.w); this._mat('horse_b', () => horse.b);
            this._mat('hman_w', () => horseMane.w); this._mat('hman_b', () => horseMane.b);
            this._mat('ant_w', () => ant.w); this._mat('ant_b', () => ant.b);

            this._geo('eye_s', () => new THREE.SphereGeometry(0.036, 12, 12));
            this._geo('pupil_s', () => new THREE.SphereGeometry(0.02, 10, 10));
        }

        // Tall, slender lathe-turned chess pedestal (regal proportions, never squat)
        _createChessPedestal(isWhite, baseRadius, height, isRook = false) {
            const key = `ped_tall_${baseRadius.toFixed(2)}_${height.toFixed(2)}_${isRook ? 1 : 0}`;
            const geo = this._geo(key, () => {
                const r0 = baseRadius;
                const pts = [
                    new THREE.Vector2(0, 0),
                    new THREE.Vector2(r0, 0),
                    new THREE.Vector2(r0, height * 0.10),
                    new THREE.Vector2(r0 * 0.84, height * 0.17),
                    new THREE.Vector2(r0 * 0.88, height * 0.23),
                    new THREE.Vector2(r0 * 0.56, height * 0.42),
                    new THREE.Vector2(r0 * 0.46, height * 0.72),
                    new THREE.Vector2(r0 * 0.72, height * 0.84),
                    new THREE.Vector2(r0 * 0.64, height * 0.91),
                    new THREE.Vector2(r0 * 0.74, height),
                    new THREE.Vector2(0, height)
                ];
                return new THREE.LatheGeometry(pts, 28);
            });

            const g = new THREE.Group();
            const pedMesh = new THREE.Mesh(geo, this._mat(isWhite ? 'ped_w' : 'ped_b'));
            pedMesh.castShadow = true;
            pedMesh.receiveShadow = true;
            g.add(pedMesh);

            // Base ring + waist collar ring
            const ringBaseGeo = this._geo(`ring_b_${baseRadius.toFixed(2)}`, () => new THREE.TorusGeometry(baseRadius * 0.91, 0.022, 10, 28));
            const ringBase = new THREE.Mesh(ringBaseGeo, this._mat(isWhite ? 'gold' : 'cyan'));
            ringBase.rotation.x = Math.PI / 2;
            ringBase.position.y = height * 0.11;
            g.add(ringBase);

            const ringCollarGeo = this._geo(`ring_c_${baseRadius.toFixed(2)}`, () => new THREE.TorusGeometry(baseRadius * 0.68, 0.018, 10, 24));
            const ringCollar = new THREE.Mesh(ringCollarGeo, this._mat(isWhite ? 'gold' : 'cyan'));
            ringCollar.rotation.x = Math.PI / 2;
            ringCollar.position.y = height * 0.85;
            g.add(ringCollar);

            // Crenellations (castle battlements) for Rook tower
            if (isRook) {
                const merlonGeo = this._geo('rook_merlon', () => new THREE.BoxGeometry(0.085, 0.085, 0.065));
                const mat = this._mat(isWhite ? 'ped_w' : 'ped_b');
                for (let i = 0; i < 6; i++) {
                    const a = (i / 6) * Math.PI * 2;
                    const m = new THREE.Mesh(merlonGeo, mat);
                    m.position.set(Math.cos(a) * (baseRadius * 0.67), height + 0.035, Math.sin(a) * (baseRadius * 0.67));
                    m.rotation.y = -a;
                    m.castShadow = true;
                    g.add(m);
                }
            }

            return g;
        }

        _createEyes(y, z, spacing = 0.08, scale = 1.0) {
            const g = new THREE.Group();
            [-1, 1].forEach(dir => {
                const eye = new THREE.Mesh(this._geo('eye_s'), this._mat('eye_w'));
                eye.position.set(dir * spacing, y, z);
                eye.scale.setScalar(scale);
                const pupil = new THREE.Mesh(this._geo('pupil_s'), this._mat('eye_p'));
                pupil.position.set(dir * spacing, y, z + 0.025 * scale);
                pupil.scale.setScalar(scale);
                g.add(eye, pupil);
            });
            return g;
        }

        _registerRestPose(group) {
            group.traverse(obj => {
                if (obj.name) {
                    obj.userData.restPos = obj.position.clone();
                    obj.userData.restRot = obj.rotation.clone();
                }
            });
        }

        // 1. KING — LION (Tallest ~1.72 units, majestic mane & crown)
        _createLionKing(isWhite) {
            const root = new THREE.Group();
            const pedH = 0.94;
            root.add(this._createChessPedestal(isWhite, 0.35, pedH));

            const bodyMat = this._mat(isWhite ? 'lion_w' : 'lion_b');
            const maneMat = this._mat(isWhite ? 'mane_w' : 'mane_b');
            const trim = this._mat(isWhite ? 'gold' : 'cyan');

            const chest = new THREE.Mesh(
                this._geo('lion_chest', () => new THREE.CylinderGeometry(0.16, 0.22, 0.22, 18)),
                maneMat
            );
            chest.position.y = pedH + 0.10;
            chest.castShadow = true;
            root.add(chest);

            const headGroup = new THREE.Group();
            headGroup.name = 'head';
            headGroup.position.set(0, pedH + 0.34, 0.02);

            const maneMesh = new THREE.Mesh(
                this._geo('lion_mane', () => new THREE.TorusGeometry(0.175, 0.082, 12, 22)),
                maneMat
            );
            maneMesh.position.set(0, 0.02, -0.02);
            maneMesh.castShadow = true;

            const cranium = new THREE.Mesh(this._geo('lion_head', () => new THREE.SphereGeometry(0.16, 18, 16)), bodyMat);
            cranium.position.set(0, 0.02, 0.04);
            cranium.castShadow = true;

            const snout = new THREE.Mesh(this._geo('lion_snout', () => new THREE.BoxGeometry(0.125, 0.09, 0.14)), bodyMat);
            snout.position.set(0, -0.02, 0.165);

            const nose = new THREE.Mesh(this._geo('lion_nose', () => new THREE.SphereGeometry(0.032, 10, 10)), this._mat('eye_p'));
            nose.position.set(0, 0.015, 0.235);

            const jaw = new THREE.Group();
            jaw.name = 'jaw';
            jaw.position.set(0, -0.068, 0.11);
            const jawMesh = new THREE.Mesh(this._geo('lion_jaw', () => new THREE.BoxGeometry(0.105, 0.042, 0.12)), bodyMat);
            jawMesh.position.set(0, 0, 0.04);
            jaw.add(jawMesh);

            const earGeo = this._geo('lion_ear', () => new THREE.SphereGeometry(0.044, 10, 10));
            [-1, 1].forEach(d => {
                const ear = new THREE.Mesh(earGeo, bodyMat);
                ear.position.set(d * 0.135, 0.145, 0.03);
                headGroup.add(ear);
            });

            const crown = new THREE.Group();
            const band = new THREE.Mesh(this._geo('k_crown_b', () => new THREE.CylinderGeometry(0.115, 0.095, 0.085, 16)), trim);
            crown.add(band);
            const spikeGeo = this._geo('k_crown_s', () => new THREE.ConeGeometry(0.026, 0.095, 8));
            for (let i = 0; i < 5; i++) {
                const a = (i / 5) * Math.PI * 2;
                const sp = new THREE.Mesh(spikeGeo, trim);
                sp.position.set(Math.cos(a) * 0.095, 0.075, Math.sin(a) * 0.095);
                crown.add(sp);
            }
            crown.position.set(0, 0.25, 0.02);

            headGroup.add(maneMesh, cranium, snout, nose, jaw, crown, this._createEyes(0.052, 0.165, 0.068, 1.0));
            root.add(headGroup);
            this._registerRestPose(root);
            return root;
        }

        // 2. QUEEN — WOLF (Tall slender ~1.54 units, sharp pointed ears & elongated muzzle)
        _createWolfQueen(isWhite) {
            const root = new THREE.Group();
            const pedH = 0.84;
            root.add(this._createChessPedestal(isWhite, 0.33, pedH));

            const fur = this._mat(isWhite ? 'wolf_w' : 'wolf_b');
            const darkFur = this._mat(isWhite ? 'wolfd_w' : 'wolfd_b');
            const trim = this._mat(isWhite ? 'gold' : 'cyan');

            const neck = new THREE.Mesh(
                this._geo('wolf_neck', () => new THREE.CylinderGeometry(0.115, 0.185, 0.24, 16)),
                darkFur
            );
            neck.position.set(0, pedH + 0.11, -0.01);
            neck.rotation.x = 0.10;
            neck.castShadow = true;
            root.add(neck);

            const headGroup = new THREE.Group();
            headGroup.name = 'head';
            headGroup.position.set(0, pedH + 0.32, 0.02);

            const skull = new THREE.Mesh(this._geo('wolf_skull', () => new THREE.SphereGeometry(0.14, 16, 14)), fur);
            skull.scale.set(0.92, 1.05, 1.18);
            skull.castShadow = true;

            const muzzle = new THREE.Mesh(
                this._geo('wolf_muzzle', () => new THREE.CylinderGeometry(0.044, 0.088, 0.21, 14)),
                fur
            );
            muzzle.rotation.x = Math.PI / 2 + 0.06;
            muzzle.position.set(0, -0.015, 0.175);

            const nose = new THREE.Mesh(this._geo('wolf_nose', () => new THREE.SphereGeometry(0.028, 10, 10)), this._mat('eye_p'));
            nose.position.set(0, -0.005, 0.28);

            const jaw = new THREE.Group();
            jaw.name = 'jaw';
            jaw.position.set(0, -0.058, 0.09);
            const jawMesh = new THREE.Mesh(this._geo('wolf_jaw', () => new THREE.BoxGeometry(0.078, 0.034, 0.16)), darkFur);
            jawMesh.position.set(0, 0, 0.065);
            jaw.add(jawMesh);

            const earsGroup = new THREE.Group();
            earsGroup.name = 'ears';
            const earGeo = this._geo('wolf_ear', () => new THREE.ConeGeometry(0.046, 0.17, 10));
            [-1, 1].forEach(d => {
                const ear = new THREE.Mesh(earGeo, darkFur);
                ear.position.set(d * 0.088, 0.18, -0.01);
                ear.rotation.z = -d * 0.15;
                ear.rotation.x = 0.08;
                earsGroup.add(ear);
            });

            const tiara = new THREE.Mesh(this._geo('q_tiara', () => new THREE.TorusGeometry(0.088, 0.018, 8, 20)), trim);
            tiara.rotation.x = Math.PI / 2 - 0.15;
            tiara.position.set(0, 0.145, 0.01);

            headGroup.add(skull, muzzle, nose, jaw, earsGroup, tiara, this._createEyes(0.042, 0.13, 0.06, 0.95));
            root.add(headGroup);
            this._registerRestPose(root);
            return root;
        }

        // 3. ROOK — BEAR (Strong tower ~1.34 units, broad bear shoulders & front paws)
        _createBearRook(isWhite) {
            const root = new THREE.Group();
            const pedH = 0.74;
            root.add(this._createChessPedestal(isWhite, 0.34, pedH, true));

            const fur = this._mat(isWhite ? 'bear_w' : 'bear_b');

            const torso = new THREE.Mesh(
                this._geo('bear_torso', () => new THREE.SphereGeometry(0.195, 18, 16)),
                fur
            );
            torso.scale.set(1.06, 1.05, 0.92);
            torso.position.set(0, pedH + 0.12, -0.01);
            torso.castShadow = true;
            root.add(torso);

            const pawsGroup = new THREE.Group();
            pawsGroup.name = 'frontLimbs';
            pawsGroup.position.set(0, pedH + 0.06, 0.145);
            const pawGeo = this._geo('bear_paw', () => new THREE.SphereGeometry(0.07, 12, 12));
            [-1, 1].forEach(d => {
                const paw = new THREE.Mesh(pawGeo, fur);
                paw.scale.set(0.95, 0.75, 1.4);
                paw.position.set(d * 0.135, 0, 0.045);
                paw.castShadow = true;
                pawsGroup.add(paw);
            });
            root.add(pawsGroup);

            const headGroup = new THREE.Group();
            headGroup.name = 'head';
            headGroup.position.set(0, pedH + 0.31, 0.02);

            const skull = new THREE.Mesh(this._geo('bear_head', () => new THREE.SphereGeometry(0.15, 18, 16)), fur);
            skull.scale.set(1.06, 0.98, 1.0);
            skull.castShadow = true;

            const snout = new THREE.Mesh(this._geo('bear_snout', () => new THREE.CylinderGeometry(0.058, 0.078, 0.12, 14)), fur);
            snout.rotation.x = Math.PI / 2;
            snout.position.set(0, -0.025, 0.15);

            const nose = new THREE.Mesh(this._geo('bear_nose', () => new THREE.SphereGeometry(0.03, 10, 10)), this._mat('eye_p'));
            nose.position.set(0, -0.005, 0.21);

            const earGeo = this._geo('bear_ear', () => new THREE.SphereGeometry(0.048, 12, 12));
            [-1, 1].forEach(d => {
                const ear = new THREE.Mesh(earGeo, fur);
                ear.position.set(d * 0.13, 0.125, 0);
                headGroup.add(ear);
            });

            headGroup.add(skull, snout, nose, this._createEyes(0.038, 0.14, 0.062, 0.92));
            root.add(headGroup);
            this._registerRestPose(root);
            return root;
        }

        // 4. BISHOP — ELEPHANT (~1.24 units, large ears, raised curved trunk & tusks)
        _createElephantBishop(isWhite) {
            const root = new THREE.Group();
            const pedH = 0.66;
            root.add(this._createChessPedestal(isWhite, 0.32, pedH));

            const skin = this._mat(isWhite ? 'ele_w' : 'ele_b');
            const ivory = this._mat('ivory');

            const headGroup = new THREE.Group();
            headGroup.name = 'head';
            headGroup.position.set(0, pedH + 0.22, 0.01);

            const cranium = new THREE.Mesh(this._geo('ele_head', () => new THREE.SphereGeometry(0.16, 18, 16)), skin);
            cranium.scale.set(0.95, 1.15, 1.04);
            cranium.castShadow = true;

            const earsGroup = new THREE.Group();
            earsGroup.name = 'ears';
            const earGeo = this._geo('ele_ear', () => new THREE.CylinderGeometry(0.12, 0.095, 0.026, 16));
            [-1, 1].forEach(d => {
                const ear = new THREE.Mesh(earGeo, skin);
                ear.rotation.x = Math.PI / 2;
                ear.rotation.z = d * 0.32;
                ear.position.set(d * 0.175, 0.02, -0.02);
                ear.castShadow = true;
                earsGroup.add(ear);
            });

            const trunkGroup = new THREE.Group();
            trunkGroup.name = 'trunk';
            trunkGroup.position.set(0, -0.02, 0.135);
            const trunkGeo = this._geo('ele_trunk', () => {
                const curve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(0, 0.02, 0),
                    new THREE.Vector3(0, -0.08, 0.09),
                    new THREE.Vector3(0, -0.18, 0.13),
                    new THREE.Vector3(0, -0.20, 0.20)
                ]);
                return new THREE.TubeGeometry(curve, 16, 0.044, 12, false);
            });
            const trunkMesh = new THREE.Mesh(trunkGeo, skin);
            trunkMesh.castShadow = true;
            trunkGroup.add(trunkMesh);

            const tuskGeo = this._geo('ele_tusk', () => new THREE.ConeGeometry(0.02, 0.145, 10));
            [-1, 1].forEach(d => {
                const tusk = new THREE.Mesh(tuskGeo, ivory);
                tusk.position.set(d * 0.072, -0.075, 0.17);
                tusk.rotation.x = Math.PI * 0.65;
                tusk.rotation.z = -d * 0.2;
                headGroup.add(tusk);
            });

            headGroup.add(cranium, earsGroup, trunkGroup, this._createEyes(0.048, 0.145, 0.07, 0.94));
            root.add(headGroup);
            this._registerRestPose(root);
            return root;
        }

        // 5. KNIGHT — HORSE (~1.18 units, tall arched neck, mane & sculpted horse head)
        _createHorseKnight(isWhite) {
            const root = new THREE.Group();
            const pedH = 0.58;
            root.add(this._createChessPedestal(isWhite, 0.32, pedH));

            const coat = this._mat(isWhite ? 'horse_w' : 'horse_b');
            const maneMat = this._mat(isWhite ? 'hman_w' : 'hman_b');

            const headGroup = new THREE.Group();
            headGroup.name = 'head';
            headGroup.position.set(0, pedH + 0.02, -0.02);

            const neck = new THREE.Mesh(
                this._geo('horse_neck', () => new THREE.CylinderGeometry(0.095, 0.16, 0.34, 16)),
                coat
            );
            neck.position.set(0, 0.16, -0.01);
            neck.rotation.x = 0.25;
            neck.castShadow = true;

            const muzzle = new THREE.Mesh(
                this._geo('horse_muzzle', () => new THREE.CylinderGeometry(0.056, 0.105, 0.27, 14)),
                coat
            );
            muzzle.position.set(0, 0.29, 0.11);
            muzzle.rotation.x = Math.PI / 2 + 0.36;
            muzzle.castShadow = true;

            const maneGeo = this._geo('horse_mane_seg', () => new THREE.BoxGeometry(0.045, 0.08, 0.075));
            for (let i = 0; i < 4; i++) {
                const seg = new THREE.Mesh(maneGeo, maneMat);
                seg.position.set(0, 0.10 + i * 0.072, -0.105 + i * 0.022);
                seg.rotation.x = 0.28;
                headGroup.add(seg);
            }

            const earGeo = this._geo('horse_ear', () => new THREE.ConeGeometry(0.03, 0.11, 8));
            [-1, 1].forEach(d => {
                const ear = new THREE.Mesh(earGeo, coat);
                ear.position.set(d * 0.058, 0.39, 0.03);
                ear.rotation.z = -d * 0.15;
                ear.rotation.x = 0.15;
                headGroup.add(ear);
            });

            headGroup.add(neck, muzzle, this._createEyes(0.31, 0.12, 0.07, 0.9));
            root.add(headGroup);
            this._registerRestPose(root);
            return root;
        }

        // 6. PAWN — ANT (~0.90 units, slim pedestal + ant thorax, head & antennae)
        _createAntPawn(isWhite) {
            const root = new THREE.Group();
            const pedH = 0.46;
            root.add(this._createChessPedestal(isWhite, 0.28, pedH));

            const chitin = this._mat(isWhite ? 'ant_w' : 'ant_b');
            const trim = this._mat(isWhite ? 'gold' : 'cyan');

            const thorax = new THREE.Mesh(
                this._geo('ant_thorax', () => new THREE.SphereGeometry(0.115, 14, 14)),
                chitin
            );
            thorax.scale.set(0.95, 0.92, 1.15);
            thorax.position.set(0, pedH + 0.08, 0);
            thorax.castShadow = true;
            root.add(thorax);

            const headGroup = new THREE.Group();
            headGroup.name = 'head';
            headGroup.position.set(0, pedH + 0.21, 0.03);

            const head = new THREE.Mesh(this._geo('ant_head', () => new THREE.SphereGeometry(0.125, 16, 14)), chitin);
            head.scale.set(1.06, 0.96, 1.05);
            head.castShadow = true;

            const antGroup = new THREE.Group();
            antGroup.name = 'ears';
            const stemGeo = this._geo('ant_stem', () => new THREE.CylinderGeometry(0.013, 0.016, 0.16, 8));
            const tipGeo = this._geo('ant_tip', () => new THREE.SphereGeometry(0.024, 8, 8));
            [-1, 1].forEach(d => {
                const stem = new THREE.Mesh(stemGeo, trim);
                stem.position.set(d * 0.068, 0.14, 0.06);
                stem.rotation.z = -d * 0.35;
                stem.rotation.x = 0.42;
                const tip = new THREE.Mesh(tipGeo, trim);
                tip.position.set(d * 0.10, 0.21, 0.105);
                antGroup.add(stem, tip);
            });

            const jawGroup = new THREE.Group();
            jawGroup.name = 'jaw';
            jawGroup.position.set(0, -0.04, 0.11);
            const mandGeo = this._geo('ant_mand', () => new THREE.ConeGeometry(0.024, 0.085, 8));
            [-1, 1].forEach(d => {
                const m = new THREE.Mesh(mandGeo, trim);
                m.position.set(d * 0.046, 0, 0.032);
                m.rotation.x = Math.PI / 2;
                m.rotation.z = d * 0.35;
                jawGroup.add(m);
            });

            headGroup.add(head, antGroup, jawGroup, this._createEyes(0.022, 0.118, 0.064, 0.94));
            root.add(headGroup);
            this._registerRestPose(root);
            return root;
        }

        _buildPieceMesh(pieceChar) {
            const isWhite = pieceChar === pieceChar.toUpperCase();
            const map = {
                k: '_createLionKing',
                q: '_createWolfQueen',
                r: '_createBearRook',
                b: '_createElephantBishop',
                n: '_createHorseKnight',
                p: '_createAntPawn'
            };
            const mesh = this[map[pieceChar.toLowerCase()] || '_createAntPawn'](isWhite);
            mesh.userData.pieceType = pieceChar.toLowerCase();
            mesh.userData.isWhite = isWhite;
            // In worker board: r=0..1 is White (faces +Z toward Black), r=6..7 is Black (faces -Z toward White)
            mesh.rotation.y = isWhite ? 0 : Math.PI;
            return mesh;
        }

        triggerPieceAnimation(mesh, type) {
            if (!mesh) return;
            const durations = { select: 0.38, move: 0.45, capture: 0.65, idle: 0.9 };
            mesh.userData.anim = {
                type,
                progress: 0,
                duration: durations[type] || 0.4
            };
            if (!this.activeAnimations.includes(mesh)) {
                this.activeAnimations.push(mesh);
            }
        }

        _resetPiecePose(mesh) {
            mesh.position.y = 0;
            mesh.traverse(obj => {
                if (obj.userData.restPos) obj.position.copy(obj.userData.restPos);
                if (obj.userData.restRot) obj.rotation.copy(obj.userData.restRot);
            });
        }

        _updateActiveAnimations(dt) {
            for (let i = this.activeAnimations.length - 1; i >= 0; i--) {
                const mesh = this.activeAnimations[i];
                const anim = mesh.userData.anim;
                if (!anim) {
                    this.activeAnimations.splice(i, 1);
                    continue;
                }

                anim.progress += dt / anim.duration;
                const t = Math.min(anim.progress, 1);
                const wave = Math.sin(t * Math.PI);

                const head = mesh.getObjectByName('head');
                const ears = mesh.getObjectByName('ears');
                const jaw = mesh.getObjectByName('jaw');
                const trunk = mesh.getObjectByName('trunk');
                const frontLimbs = mesh.getObjectByName('frontLimbs');

                if (anim.type === 'select') {
                    if (head && head.userData.restRot) head.rotation.x = head.userData.restRot.x - 0.18 * wave;
                    if (ears && ears.userData.restRot) ears.rotation.z = ears.userData.restRot.z + 0.16 * Math.sin(t * Math.PI * 3);
                    if (trunk && trunk.userData.restRot) trunk.rotation.x = trunk.userData.restRot.x - 0.35 * wave;
                } else if (anim.type === 'move') {
                    if (head && head.userData.restRot) head.rotation.y = head.userData.restRot.y + 0.22 * Math.sin(t * Math.PI * 2);
                } else if (anim.type === 'capture') {
                    mesh.position.y = 0.32 * wave;
                    if (head && head.userData.restRot) head.rotation.x = head.userData.restRot.x + 0.24 * wave;
                    if (jaw && jaw.userData.restRot) jaw.rotation.x = jaw.userData.restRot.x + 0.45 * wave;
                    if (frontLimbs && frontLimbs.userData.restRot) frontLimbs.rotation.x = frontLimbs.userData.restRot.x - 0.75 * wave;
                    if (trunk && trunk.userData.restRot) trunk.rotation.x = trunk.userData.restRot.x - 0.85 * wave;
                } else if (anim.type === 'idle') {
                    if (head && head.userData.restRot) head.rotation.y = head.userData.restRot.y + 0.16 * Math.sin(t * Math.PI * 2);
                    if (ears && ears.userData.restRot) ears.rotation.x = ears.userData.restRot.x + 0.12 * wave;
                }

                if (t >= 1) {
                    this._resetPiecePose(mesh);
                    delete mesh.userData.anim;
                    this.activeAnimations.splice(i, 1);
                }
            }
        }

        _buildNatureEnvironment() {
            const envGroup = new THREE.Group();

            // Lush sunlit green meadow / lawn (maysazor)
            const lawnGeo = this._geo('env_lawn', () => new THREE.CircleGeometry(46, 48));
            lawnGeo.rotateX(-Math.PI / 2);
            const lawnMat = this._mat('env_lawn_mat', () => new THREE.MeshStandardMaterial({
                color: 0x4ade80, roughness: 0.88, metalness: 0.02
            }));
            const lawn = new THREE.Mesh(lawnGeo, lawnMat);
            lawn.position.y = -0.27;
            lawn.receiveShadow = true;
            envGroup.add(lawn);

            // Inner slightly darker moss clearing ring right around the chess board
            const clearingGeo = this._geo('env_clearing', () => new THREE.RingGeometry(5.6, 14.5, 40));
            clearingGeo.rotateX(-Math.PI / 2);
            const clearingMat = this._mat('env_clearing_mat', () => new THREE.MeshStandardMaterial({
                color: 0x22c55e, roughness: 0.92, metalness: 0.01
            }));
            const clearing = new THREE.Mesh(clearingGeo, clearingMat);
            clearing.position.y = -0.265;
            clearing.receiveShadow = true;
            envGroup.add(clearing);

            // Outer forest meadow ring
            const outerRingGeo = this._geo('env_outer_ring', () => new THREE.RingGeometry(14.5, 44, 40));
            outerRingGeo.rotateX(-Math.PI / 2);
            const outerRingMat = this._mat('env_outer_mat', () => new THREE.MeshStandardMaterial({
                color: 0x16a34a, roughness: 0.94
            }));
            const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
            outerRing.position.y = -0.262;
            envGroup.add(outerRing);

            // Shared materials & geometries for trees, bushes, grass tufts, flowers & stones
            const trunkMat = this._mat('tree_trunk', () => new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }));
            const leafDark = this._mat('leaf_dark', () => new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 }));
            const leafMid = this._mat('leaf_mid', () => new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.74 }));
            const leafBright = this._mat('leaf_bright', () => new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.72 }));
            const stoneMat = this._mat('garden_stone', () => new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 }));

            const trunkGeo = this._geo('tree_trunk_geo', () => new THREE.CylinderGeometry(0.16, 0.26, 1.35, 10));
            const crownLow = this._geo('tree_crown_1', () => new THREE.DodecahedronGeometry(0.95, 1));
            const crownTop = this._geo('tree_crown_2', () => new THREE.DodecahedronGeometry(0.68, 1));
            const pineCone1 = this._geo('pine_c1', () => new THREE.ConeGeometry(0.95, 1.5, 9));
            const pineCone2 = this._geo('pine_c2', () => new THREE.ConeGeometry(0.72, 1.3, 9));
            const pineCone3 = this._geo('pine_c3', () => new THREE.ConeGeometry(0.48, 1.0, 9));
            const bushGeo = this._geo('bush_geo', () => new THREE.DodecahedronGeometry(0.46, 1));
            const bladeGeo = this._geo('grass_blade', () => new THREE.ConeGeometry(0.055, 0.32, 5));
            const flowerGeo = this._geo('flower_head', () => new THREE.SphereGeometry(0.075, 8, 8));
            const stoneGeo = this._geo('stone_geo', () => new THREE.DodecahedronGeometry(0.22, 0));

            const flowerColors = [0xfef08a, 0xffffff, 0xfda4af, 0xfdba74];
            const flowerMats = flowerColors.map((hex, i) =>
                this._mat(`flower_m_${i}`, () => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.5 }))
            );

            // Helper to spawn a broad-leaf tree
            const addLeafyTree = (x, z, scale = 1.0, variant = 0) => {
                const t = new THREE.Group();
                const trk = new THREE.Mesh(trunkGeo, trunkMat);
                trk.position.y = 0.65;
                trk.castShadow = true;
                trk.receiveShadow = true;
                t.add(trk);

                const m1 = variant % 2 === 0 ? leafMid : leafDark;
                const m2 = variant % 2 === 0 ? leafBright : leafMid;

                const c1 = new THREE.Mesh(crownLow, m1);
                c1.position.set(0, 1.68, 0);
                c1.scale.set(1.05, 0.92, 1.05);
                c1.castShadow = true;

                const c2 = new THREE.Mesh(crownTop, m2);
                c2.position.set(0.22, 2.25, -0.14);
                c2.castShadow = true;

                const c3 = new THREE.Mesh(crownTop, m1);
                c3.position.set(-0.28, 2.05, 0.2);
                c3.scale.setScalar(0.82);
                c3.castShadow = true;

                t.add(c1, c2, c3);
                t.position.set(x, -0.27, z);
                t.scale.setScalar(scale);
                envGroup.add(t);
            };

            // Helper to spawn an evergreen pine tree
            const addPineTree = (x, z, scale = 1.0) => {
                const t = new THREE.Group();
                const trk = new THREE.Mesh(trunkGeo, trunkMat);
                trk.position.y = 0.55;
                trk.castShadow = true;
                t.add(trk);

                const p1 = new THREE.Mesh(pineCone1, leafDark);
                p1.position.y = 1.45;
                p1.castShadow = true;
                const p2 = new THREE.Mesh(pineCone2, leafMid);
                p2.position.y = 2.15;
                p2.castShadow = true;
                const p3 = new THREE.Mesh(pineCone3, leafBright);
                p3.position.y = 2.75;
                p3.castShadow = true;

                t.add(p1, p2, p3);
                t.position.set(x, -0.27, z);
                t.scale.setScalar(scale);
                envGroup.add(t);
            };

            // Place trees in two scenic rings around the board (radius 7.8..15.5) so camera view is 100% clear
            const innerTrees = [
                [-7.6, -6.8, 0.92, 'leaf', 0],
                [ 7.8, -6.5, 0.98, 'pine', 1],
                [-7.9,  6.7, 0.95, 'pine', 0],
                [ 7.6,  7.0, 0.90, 'leaf', 1],
                [-8.8, -0.4, 0.88, 'leaf', 1],
                [ 8.9,  0.5, 0.92, 'leaf', 0],
                [-0.5, -8.8, 0.86, 'pine', 0],
                [ 0.6,  8.9, 0.88, 'pine', 1]
            ];
            innerTrees.forEach(([x, z, sc, kind, v]) => {
                if (kind === 'pine') addPineTree(x, z, sc);
                else addLeafyTree(x, z, sc, v);
            });

            // Outer forest backdrop ring
            for (let i = 0; i < 20; i++) {
                const a = (i / 20) * Math.PI * 2 + 0.14;
                const rad = 12.2 + (i % 3) * 1.65;
                const x = Math.cos(a) * rad;
                const z = Math.sin(a) * rad;
                const sc = 1.05 + (i % 4) * 0.14;
                if (i % 2 === 0) addLeafyTree(x, z, sc, i);
                else addPineTree(x, z, sc);
            }

            // Bushes, stones, grass tufts & wildflowers scattered on the lawn around the board
            for (let i = 0; i < 24; i++) {
                const a = (i / 24) * Math.PI * 2 + 0.08;
                const rad = 5.45 + (i % 3) * 0.85;
                const x = Math.cos(a) * rad;
                const z = Math.sin(a) * rad;

                if (i % 3 === 0) {
                    const bush = new THREE.Mesh(bushGeo, i % 2 === 0 ? leafMid : leafBright);
                    bush.position.set(x, -0.08, z);
                    bush.scale.set(1.15, 0.78, 1.05);
                    bush.castShadow = true;
                    bush.receiveShadow = true;
                    envGroup.add(bush);
                } else if (i % 4 === 1) {
                    const st = new THREE.Mesh(stoneGeo, stoneMat);
                    st.position.set(x, -0.18, z);
                    st.scale.set(1.2, 0.65, 0.95);
                    st.rotation.y = a;
                    st.receiveShadow = true;
                    envGroup.add(st);
                }

                // Grass blade cluster + small wildflower
                for (let b = 0; b < 3; b++) {
                    const ba = a + (b - 1) * 0.04;
                    const br = rad - 0.35 + b * 0.18;
                    const blade = new THREE.Mesh(bladeGeo, b % 2 === 0 ? leafBright : leafMid);
                    blade.position.set(Math.cos(ba) * br, -0.14, Math.sin(ba) * br);
                    blade.rotation.z = (b - 1) * 0.22;
                    blade.rotation.x = 0.12;
                    envGroup.add(blade);
                }

                if (i % 2 === 0) {
                    const fl = new THREE.Mesh(flowerGeo, flowerMats[i % flowerMats.length]);
                    fl.position.set(x + 0.22, -0.16, z - 0.18);
                    envGroup.add(fl);
                }
            }

            this.scene.add(envGroup);
        }

        _initScene() {
            this.container.style.position = 'relative';
            this.container.style.overflow = 'hidden';
            this.container.style.userSelect = 'none';
            this.container.style.display = 'flex';
            this.container.style.flexDirection = 'column';

            this.canvasWrap = document.createElement('div');
            Object.assign(this.canvasWrap.style, {
                flex: '1 1 auto', minHeight: '0', position: 'relative', width: '100%', order: '1', overflow: 'hidden'
            });
            this.container.appendChild(this.canvasWrap);

            const w = this.canvasWrap.clientWidth || this.container.clientWidth || 640;
            const h = this.canvasWrap.clientHeight || 420;

            this.scene = new THREE.Scene();
            this.scene.background = new THREE.Color(0xbae6fd);
            this.scene.fog = new THREE.FogExp2(0xc7e6fd, 0.014);

            this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 120);
            this._updateCameraPosition();

            this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
            this.renderer.setSize(w, h);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            Object.assign(this.renderer.domElement.style, { position: 'absolute', left: '0', top: '0', display: 'block' });
            this.canvasWrap.appendChild(this.renderer.domElement);

            // Natural sunlit meadow lighting (sky + grass hemisphere bounce + warm sun)
            const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x22c55e, 0.85);
            hemiLight.position.set(0, 18, 0);
            this.scene.add(hemiLight);

            const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
            dirLight.position.set(7, 15, 8);
            dirLight.castShadow = true;
            dirLight.shadow.mapSize.set(1024, 1024);
            dirLight.shadow.camera.near = 2;
            dirLight.shadow.camera.far = 36;
            const d = 11;
            dirLight.shadow.camera.left = -d;
            dirLight.shadow.camera.right = d;
            dirLight.shadow.camera.top = d;
            dirLight.shadow.camera.bottom = -d;
            this.scene.add(dirLight);

            const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.45);
            fillLight.position.set(-7, 9, -7);
            this.scene.add(fillLight);

            this._buildNatureEnvironment();
        }

        _buildBoard() {
            this.boardGroup = new THREE.Group();

            const frame = new THREE.Mesh(
                new THREE.BoxGeometry(8.22, 0.24, 8.22),
                new THREE.MeshStandardMaterial({ color: 0x132238, roughness: 0.35, metalness: 0.35 })
            );
            frame.position.y = -0.15;
            frame.receiveShadow = true;
            this.boardGroup.add(frame);

            const trimEdge = new THREE.Mesh(
                new THREE.BoxGeometry(8.28, 0.05, 8.28),
                new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.3, metalness: 0.5 })
            );
            trimEdge.position.y = -0.04;
            this.boardGroup.add(trimEdge);

            const tileGeo = new THREE.BoxGeometry(1, 0.14, 1);
            const lightMat = new THREE.MeshStandardMaterial({ color: 0xedf2f7, roughness: 0.48 });
            const darkMat = new THREE.MeshStandardMaterial({ color: 0x2f6b58, roughness: 0.52 });

            const ringGeo = new THREE.RingGeometry(0.24, 0.40, 24);
            ringGeo.rotateX(-Math.PI / 2);

            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    const tile = new THREE.Mesh(tileGeo, (r + c) % 2 === 0 ? lightMat : darkMat);
                    const x = c - 3.5;
                    const z = r - 3.5;
                    tile.position.set(x, -0.07, z);
                    tile.receiveShadow = true;
                    tile.userData = { r, c, type: 'tile' };
                    this.boardGroup.add(tile);

                    const marker = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
                        color: 0x10b981, transparent: true, opacity: 0.88, side: THREE.DoubleSide
                    }));
                    marker.position.set(x, 0.015, z);
                    marker.visible = false;
                    marker.userData = { r, c };
                    this.boardGroup.add(marker);
                    this.highlightMeshes.push(marker);
                }
            }
            this.scene.add(this.boardGroup);
        }

        _updateCameraPosition() {
            // Exact FOV-based distance calculation so ALL 4 corners of the 8.28x8.28 board ALWAYS fit inside screen
            const asp = Math.max(0.35, this.camera.aspect || 1);
            const vRad = (this.camera.fov * Math.PI) / 180;
            const tanHalfV = Math.tan(vRad / 2);
            const tanHalfH = tanHalfV * asp;

            // Near edge half-width is ~4.25; adding ~3.0 ensures even the closest front corners never clip
            const halfSpan = 4.35;
            const distForWidth = (halfSpan / tanHalfH) + 2.8;
            const distForHeight = (halfSpan / tanHalfV) + 2.2;
            const dist = Math.max(distForWidth, distForHeight, 12.2);

            // Slightly elevated (vertical) angle: ~55 deg elevation (sin=0.82, cos=0.57)
            const idx = this.cameraAngleIndex % 4;
            if (idx === 3) {
                // Top-down view
                this.camera.position.set(0, dist * 1.05, 0.01);
                this.camera.lookAt(0, 0, 0);
                return;
            }

            const y = dist * 0.81;
            const horiz = dist * 0.58;
            // idx 0 = White side (-Z, since r=0 is White); idx 2 = Black side (+Z, r=7 is Black)
            const dirs = [
                [0, -horiz],  // White bottom
                [horiz, 0],   // Side right
                [0, horiz]    // Black bottom
            ];
            const [x, z] = dirs[idx];
            this.camera.position.set(x, y, z);
            this.camera.lookAt(0, 0.15, 0);
        }

        rotateCamera() {
            this.cameraAngleIndex = (this.cameraAngleIndex + 1) % 4;
            this._updateCameraPosition();
        }

        _syncPiecesToBoard(board) {
            Object.values(this.pieceMeshes).forEach(m => this.boardGroup.remove(m));
            this.pieceMeshes = {};
            this.activeAnimations = [];
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    const p = board[r][c];
                    if (!p) continue;
                    const mesh = this._buildPieceMesh(p);
                    mesh.position.set(c - 3.5, 0, r - 3.5);
                    mesh.traverse(ch => { if (ch.isMesh) ch.userData.square = { r, c }; });
                    this.boardGroup.add(mesh);
                    this.pieceMeshes[`${r}_${c}`] = mesh;
                }
            }
        }

        _clearHighlights() {
            this.highlightMeshes.forEach(m => { m.visible = false; });
        }

        _showLegalMoveHighlights(moves) {
            this._clearHighlights();
            moves.forEach(m => {
                const marker = this.highlightMeshes.find(h => h.userData.r === m.toR && h.userData.c === m.toC);
                if (marker) {
                    marker.material.color.setHex(m.captured ? 0xef4444 : 0x10b981);
                    marker.visible = true;
                }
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
                    if (moved) {
                        this.triggerPieceAnimation(moved, payload.move.captured ? 'capture' : 'move');
                    }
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
                setTimeout(() => this.worker.postMessage({
                    type: 'REQUEST_AI_MOVE',
                    payload: { difficulty: this.difficulty }
                }), 180);
            }
        }

        _buildUI() {
            this.hudTop = document.createElement('div');
            Object.assign(this.hudTop.style, {
                position: 'relative', order: '0', flex: '0 0 auto', margin: '4px 6px 0', display: 'flex',
                justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '6px 10px',
                background: 'rgba(15, 23, 42, 0.88)', borderRadius: '10px', color: '#f8fafc', fontSize: '12px', zIndex: '10'
            });
            this.statusLabel = document.createElement('div');
            this.statusLabel.style.fontWeight = '700';
            this.organInfoLabel = document.createElement('div');
            this.organInfoLabel.style.color = '#34d399';
            this.organInfoLabel.style.fontWeight = '600';
            this.hudTop.append(this.statusLabel, this.organInfoLabel);
            this.container.appendChild(this.hudTop);

            this.hudBottom = document.createElement('div');
            Object.assign(this.hudBottom.style, {
                position: 'relative', order: '2', flex: '0 0 auto', margin: '0 6px 4px', display: 'flex', flexDirection: 'column',
                gap: '5px', padding: '6px 8px', background: 'rgba(15, 23, 42, 0.88)', borderRadius: '10px', zIndex: '10'
            });

            const actionRow = document.createElement('div');
            Object.assign(actionRow.style, { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', flexWrap: 'wrap' });

            const settingsRow = document.createElement('div');
            Object.assign(settingsRow.style, {
                display: 'none', justifyContent: 'center', alignItems: 'center', gap: '6px', flexWrap: 'wrap',
                paddingTop: '4px', borderTop: '1px solid rgba(148, 163, 184, 0.2)'
            });

            const selStyle = { padding: '5px 7px', borderRadius: '7px', border: '1px solid #475569', background: '#1e293b', color: '#f8fafc', fontSize: '12px' };
            const btnStyle = { padding: '6px 10px', borderRadius: '7px', border: 'none', background: '#059669', color: '#fff', fontWeight: '600', fontSize: '12px', cursor: 'pointer' };

            this.modeSelect = document.createElement('select');
            Object.assign(this.modeSelect.style, selStyle);
            this.modeSelect.innerHTML = `<option value="ai">${tr('biochess.mode_ai')}</option><option value="pvp">${tr('biochess.mode_pvp')}</option>`;
            this.modeSelect.value = this.mode;
            this.modeSelect.onchange = () => {
                this.mode = this.modeSelect.value;
                this.diffSelect.style.display = this.sideSelect.style.display = this.mode === 'ai' ? 'inline-block' : 'none';
                this.newGame();
            };

            this.diffSelect = document.createElement('select');
            Object.assign(this.diffSelect.style, selStyle);
            this.diffSelect.innerHTML = `<option value="easy">${tr('biochess.diff_easy')}</option><option value="medium">${tr('biochess.diff_medium')}</option><option value="hard">${tr('biochess.diff_hard')}</option>`;
            this.diffSelect.value = this.difficulty;
            this.diffSelect.onchange = () => { this.difficulty = this.diffSelect.value; };

            this.sideSelect = document.createElement('select');
            Object.assign(this.sideSelect.style, selStyle);
            this.sideSelect.innerHTML = `<option value="w">${tr('biochess.side_white')}</option><option value="b">${tr('biochess.side_black')}</option>`;
            this.sideSelect.value = this.playerSide;
            this.sideSelect.onchange = () => {
                this.playerSide = this.sideSelect.value;
                this.cameraAngleIndex = this.playerSide === 'w' ? 0 : 2;
                this._updateCameraPosition();
                this.newGame();
            };

            this.undoBtn = document.createElement('button');
            Object.assign(this.undoBtn.style, btnStyle, { background: '#475569' });
            this.undoBtn.textContent = tr('biochess.undo');
            this.undoBtn.onclick = () => this.undoMove();

            this.camBtn = document.createElement('button');
            Object.assign(this.camBtn.style, btnStyle, { background: '#0d9488' });
            this.camBtn.textContent = tr('biochess.flip_cam');
            this.camBtn.onclick = () => this.rotateCamera();

            this.newBtn = document.createElement('button');
            Object.assign(this.newBtn.style, btnStyle, { background: '#2563eb' });
            this.newBtn.textContent = tr('biochess.new_game');
            this.newBtn.onclick = () => this.newGame();

            this.settingsBtn = document.createElement('button');
            Object.assign(this.settingsBtn.style, btnStyle, { background: '#334155' });
            this.settingsBtn.textContent = `⚙️ ${tr('biochess.settings')}`;
            this.settingsBtn.onclick = () => {
                this.settingsOpen = !this.settingsOpen;
                settingsRow.style.display = this.settingsOpen ? 'flex' : 'none';
                setTimeout(() => this._onResize && this._onResize(), 0);
            };

            actionRow.append(this.undoBtn, this.camBtn, this.newBtn, this.settingsBtn);
            settingsRow.append(this.modeSelect, this.diffSelect, this.sideSelect);
            this.hudBottom.append(actionRow, settingsRow);
            this.container.appendChild(this.hudBottom);

            this.promoModal = document.createElement('div');
            Object.assign(this.promoModal.style, {
                position: 'absolute', inset: '0', background: 'rgba(2, 6, 23, 0.85)', display: 'none',
                flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '12px', zIndex: '20', color: '#fff'
            });
            const promoTitle = document.createElement('div');
            promoTitle.style.fontWeight = '700';
            promoTitle.textContent = tr('biochess.promote_title');
            const promoRow = document.createElement('div');
            Object.assign(promoRow.style, { display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' });

            [
                ['Q', 'biochess.queen', '#0d9488'],
                ['R', 'biochess.rook', '#b45309'],
                ['B', 'biochess.bishop', '#475569'],
                ['N', 'biochess.knight', '#2563eb']
            ].forEach(([code, key, bg]) => {
                const b = document.createElement('button');
                Object.assign(b.style, {
                    padding: '10px 14px', borderRadius: '10px', border: '2px solid rgba(255,255,255,0.25)',
                    background: bg, color: '#fff', fontWeight: '700', cursor: 'pointer'
                });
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
                    if (sq) {
                        this._onSquareClicked(sq.r, sq.c);
                        return;
                    }
                }
            };
            this._onResize = () => {
                if (!this.canvasWrap || !this.renderer) return;
                const w = this.canvasWrap.clientWidth || 320;
                const h = this.canvasWrap.clientHeight || 360;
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
                        this.worker.postMessage({
                            type: 'MAKE_MOVE',
                            payload: { fromR: this.selectedSquare.r, fromC: this.selectedSquare.c, toR: r, toC: c }
                        });
                    }
                    return;
                }
            }
            if (p) {
                const pieceKeys = {
                    k: 'biochess.king', q: 'biochess.queen', r: 'biochess.rook',
                    b: 'biochess.bishop', n: 'biochess.knight', p: 'biochess.pawn'
                };
                this.organInfoLabel.textContent = tr(pieceKeys[p.toLowerCase()]);
                const mesh = this.pieceMeshes[`${r}_${c}`];
                if (mesh) this.triggerPieceAnimation(mesh, 'select');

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

        setLanguage(lang) {
            if (lang) {
                global.BIOHELIX_LANG = lang;
                global.currentLang = lang;
            }
            this.refreshLanguage();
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
            this.settingsBtn.textContent = `⚙️ ${tr('biochess.settings')}`;
            this._updateHUD();
        }

        _animate() {
            this.rafId = requestAnimationFrame(() => this._animate());
            const delta = Math.min(this.clock.getDelta(), 0.05);
            const elapsed = this.clock.getElapsedTime();

            this._updateActiveAnimations(delta);

            if (this.selectedSquare) {
                const key = `${this.selectedSquare.r}_${this.selectedSquare.c}`;
                const selMesh = this.pieceMeshes[key];
                if (selMesh && !selMesh.userData.anim) {
                    const targetY = 0.22 + Math.sin(elapsed * 6) * 0.04;
                    selMesh.position.y += (targetY - selMesh.position.y) * 0.22;
                }
            }

            this.idleTimer += delta;
            if (this.idleTimer >= 6.5) {
                this.idleTimer = 0;
                const keys = Object.keys(this.pieceMeshes);
                if (keys.length > 0 && this.activeAnimations.length === 0) {
                    const rndKey = keys[Math.floor(Math.random() * keys.length)];
                    this.triggerPieceAnimation(this.pieceMeshes[rndKey], 'idle');
                }
            }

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
        mount.innerHTML = `<div id="bioChessStage" class="game-3d-stage" style="height:min(700px,calc(100dvh - 125px));min-height:460px;"></div>`;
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
