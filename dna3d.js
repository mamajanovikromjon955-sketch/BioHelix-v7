// ============================================================================
// BIOHELIX V8.0 — INTERAKTIV 3D DNK QO'SH SPIRALI (dna3d.js)
// ============================================================================
(function (global) {
  'use strict';

  class DNA3DRenderer {
    constructor(canvasId) {
      this.canvas = typeof canvasId === 'string' ? document.getElementById(canvasId) : canvasId;
      if (!this.canvas) return;
      this.rotY = 0;
      this.rotX = 0.12;
      this.velY = 0.012;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this.pulse = 0;
      this.useThree = typeof THREE !== 'undefined';

      if (this.useThree) {
        this._initThree();
      } else {
        this._initCanvas2D();
      }
      this._bindEvents();
    }

    _initThree() {
      const parent = this.canvas.parentElement;
      const w = (parent && parent.clientWidth) || 260;
      const h = (parent && parent.clientHeight) || 260;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
      this.camera.position.set(0, 0, 13.5);

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h, false);
      if (THREE.SRGBColorSpace) this.renderer.outputColorSpace = THREE.SRGBColorSpace;

      const amb = new THREE.AmbientLight(0xffffff, 0.78);
      const dir1 = new THREE.DirectionalLight(0xa7f3d0, 1.1);
      dir1.position.set(6, 10, 8);
      const dir2 = new THREE.DirectionalLight(0x38bdf8, 0.65);
      dir2.position.set(-6, -8, 6);
      this.scene.add(amb, dir1, dir2);

      this.helixGroup = new THREE.Group();
      this.scene.add(this.helixGroup);

      const pairColors = [
        [0x10b981, 0xf59e0b], // A - T
        [0x3b82f6, 0xef4444]  // G - C
      ];
      const backboneMat1 = new THREE.MeshStandardMaterial({ color: 0x0d7a5f, roughness: 0.3, metalness: 0.25 });
      const backboneMat2 = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.25 });
      const sphereGeo = new THREE.SphereGeometry(0.24, 14, 14);
      const rungGeo = new THREE.CylinderGeometry(0.085, 0.085, 1.45, 10);
      rungGeo.rotateZ(Math.PI / 2);

      const pairs = 16;
      const spacing = 0.46;
      const radius = 1.55;
      const startY = -((pairs - 1) * spacing) / 2;

      for (let i = 0; i < pairs; i++) {
        const angle = i * 0.52;
        const y = startY + i * spacing;
        const row = new THREE.Group();
        row.position.y = y;
        row.rotation.y = angle;

        const b1 = new THREE.Mesh(sphereGeo, backboneMat1);
        b1.position.x = -radius;
        const b2 = new THREE.Mesh(sphereGeo, backboneMat2);
        b2.position.x = radius;

        const [c1, c2] = pairColors[i % 2];
        const m1 = new THREE.Mesh(rungGeo, new THREE.MeshStandardMaterial({ color: c1, roughness: 0.35 }));
        m1.position.x = -radius / 2;
        const m2 = new THREE.Mesh(rungGeo, new THREE.MeshStandardMaterial({ color: c2, roughness: 0.35 }));
        m2.position.x = radius / 2;

        row.add(b1, b2, m1, m2);
        this.helixGroup.add(row);
      }

      if (global.Game3DManager && typeof global.Game3DManager.register === 'function') {
        global.Game3DManager.register('desktop_dna', {
          update: (dt) => {
            if (!this.dragging) {
              this.rotY += this.velY + dt * 0.45;
            }
            if (this.pulse > 0) {
              this.pulse = Math.max(0, this.pulse - dt * 2.2);
            }
            const sc = 1 + Math.sin(this.pulse * Math.PI) * 0.12;
            this.helixGroup.scale.set(sc, sc, sc);
            this.helixGroup.rotation.y = this.rotY;
            this.helixGroup.rotation.x = this.rotX;
            this.renderer.render(this.scene, this.camera);
          },
          dispose: () => {
            if (global.Game3DManager.disposeThree) {
              global.Game3DManager.disposeThree(this.scene, this.renderer);
            }
          }
        });
      } else {
        const loop = () => {
          if (!this.dragging) this.rotY += 0.014;
          this.helixGroup.rotation.y = this.rotY;
          this.helixGroup.rotation.x = this.rotX;
          this.renderer.render(this.scene, this.camera);
          requestAnimationFrame(loop);
        };
        loop();
      }
    }

    _initCanvas2D() {
      const ctx = this.canvas.getContext('2d');
      const loop = () => {
        const w = this.canvas.width = this.canvas.clientWidth || 240;
        const h = this.canvas.height = this.canvas.clientHeight || 240;
        ctx.clearRect(0, 0, w, h);
        if (!this.dragging) this.rotY += 0.03;
        const cx = w / 2;
        const cy = h / 2;
        const pairs = 14;
        for (let i = 0; i < pairs; i++) {
          const y = cy + (i - pairs / 2) * 12;
          const phase = this.rotY + i * 0.5;
          const x1 = cx + Math.sin(phase) * 52;
          const x2 = cx - Math.sin(phase) * 52;
          ctx.strokeStyle = i % 2 === 0 ? '#10B981' : '#3B82F6';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.stroke();

          ctx.fillStyle = '#0D7A5F';
          ctx.beginPath();
          ctx.arc(x1, y, 5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#0284C7';
          ctx.beginPath();
          ctx.arc(x2, y, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        requestAnimationFrame(loop);
      };
      loop();
    }

    _bindEvents() {
      if (!this.canvas) return;
      const onDown = (e) => {
        this.dragging = true;
        const pt = e.touches ? e.touches[0] : e;
        this.lastX = pt.clientX;
        this.lastY = pt.clientY;
      };
      const onMove = (e) => {
        if (!this.dragging) return;
        const pt = e.touches ? e.touches[0] : e;
        const dx = pt.clientX - this.lastX;
        const dy = pt.clientY - this.lastY;
        this.lastX = pt.clientX;
        this.lastY = pt.clientY;
        this.rotY += dx * 0.015;
        this.rotX = Math.max(-0.6, Math.min(0.6, this.rotX + dy * 0.01));
      };
      const onUp = () => { this.dragging = false; };

      this.canvas.addEventListener('mousedown', onDown);
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      this.canvas.addEventListener('touchstart', onDown, { passive: true });
      window.addEventListener('touchmove', onMove, { passive: true });
      window.addEventListener('touchend', onUp);
    }

    triggerPulse() {
      this.pulse = 1;
    }
  }

  global.DNA3DRenderer = DNA3DRenderer;
})(typeof window !== 'undefined' ? window : this);
