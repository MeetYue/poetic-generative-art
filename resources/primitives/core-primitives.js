/**
 * PoeticArt Core Primitives Library (v1.1.0)
 * Global Self-Evolving Skill: poetic-generative-art
 * Universal Standard: 3:4 (1080 x 1440) @ 60fps | Zero External Dependencies
 */
(function (global) {
  'use strict';

  /* =========================================================================
   * 0. Deterministic Seeded RNG, 2D FBM Noise & Easing
   * ========================================================================= */
  class SeededRNG {
    constructor(seed = 20261128) {
      this.s = seed >>> 0;
    }
    next() {
      let t = (this.s += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    range(min, max) {
      return min + (max - min) * this.next();
    }
    pick(arr) {
      return arr[Math.floor(this.next() * arr.length)];
    }
  }

  class Noise2D {
    constructor(seed = 1337) {
      const rng = new SeededRNG(seed);
      this.perm = new Uint8Array(512);
      const p = new Uint8Array(256);
      for (let i = 0; i < 256; i++) p[i] = i;
      for (let i = 255; i > 0; i--) {
        const j = Math.floor(rng.next() * (i + 1));
        const tmp = p[i];
        p[i] = p[j];
        p[j] = tmp;
      }
      for (let i = 0; i < 512; i++) this.perm[i] = p[i & 255];
    }
    static fade(t) {
      return t * t * t * (t * (t * 6 - 15) + 10);
    }
    static lerp(a, b, t) {
      return a + t * (b - a);
    }
    static grad(hash, x, y) {
      const h = hash & 7;
      const u = h < 4 ? x : y;
      const v = h < 4 ? y : x;
      return ((h & 1) ? -u : u) + ((h & 2) ? -2.0 * v : 2.0 * v);
    }
    noise(x, y) {
      const X = Math.floor(x) & 255;
      const Y = Math.floor(y) & 255;
      const xf = x - Math.floor(x);
      const yf = y - Math.floor(y);
      const u = Noise2D.fade(xf);
      const v = Noise2D.fade(yf);
      const aa = this.perm[this.perm[X] + Y];
      const ab = this.perm[this.perm[X] + Y + 1];
      const ba = this.perm[this.perm[X + 1] + Y];
      const bb = this.perm[this.perm[X + 1] + Y + 1];
      const x1 = Noise2D.lerp(Noise2D.grad(aa, xf, yf), Noise2D.grad(ba, xf - 1, yf), u);
      const x2 = Noise2D.lerp(Noise2D.grad(ab, xf, yf - 1), Noise2D.grad(bb, xf - 1, yf - 1), u);
      return (Noise2D.lerp(x1, x2, v) + 1) * 0.5;
    }
    fbm(x, y, octaves = 3) {
      let val = 0, amp = 0.5, freq = 1, max = 0;
      for (let i = 0; i < octaves; i++) {
        val += this.noise(x * freq, y * freq) * amp;
        max += amp;
        amp *= 0.5;
        freq *= 2.03;
      }
      return val / max;
    }
  }

  const Easing = {
    clamp: (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    easeOutCubic: (t) => 1 - Math.pow(1 - Easing.clamp(t), 3),
    easeInCubic: (t) => Math.pow(Easing.clamp(t), 3),
    easeInOutCubic: (t) => {
      t = Easing.clamp(t);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    },
    easeOutBack: (t) => {
      t = Easing.clamp(t);
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    easeOutQuart: (t) => 1 - Math.pow(1 - Easing.clamp(t), 4),
    easeInOutSine: (t) => -(Math.cos(Math.PI * Easing.clamp(t)) - 1) / 2
  };

  /* =========================================================================
   * P1. Offscreen Cached Tactile Texture Generators (Zero Per-Frame Cost)
   * ========================================================================= */
  function applyGrainTile(ctx, w, h, rng, alphaMin = 4, alphaMax = 14) {
    const tile = document.createElement('canvas');
    tile.width = 180;
    tile.height = 180;
    const tctx = tile.getContext('2d');
    const img = tctx.createImageData(180, 180);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rng.next() > 0.5 ? 255 : 0;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = Math.floor(rng.range(alphaMin, alphaMax));
    }
    tctx.putImageData(img, 0, 0);
    ctx.fillStyle = ctx.createPattern(tile, 'repeat');
    ctx.fillRect(0, 0, w, h);
  }

  const TextureGenerator = {
    createIndigoLinen(w = 1080, h = 1440, opts = {}) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      const rng = new SeededRNG(opts.seed || 4041);
      const base = opts.base || '#09224d';
      const deep = opts.deep || '#051533';
      const light = opts.light || '#123672';

      const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      g.addColorStop(0, light);
      g.addColorStop(0.55, base);
      g.addColorStop(1, deep);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 45; i++) {
        const x = rng.range(0, w), y = rng.range(0, h), r = rng.range(120, 420);
        const mg = ctx.createRadialGradient(x, y, 0, x, y, r);
        mg.addColorStop(0, rng.next() > 0.5 ? 'rgba(46, 98, 185, 0.055)' : 'rgba(2, 10, 28, 0.08)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }

      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 3) {
        const a = rng.range(0.015, 0.055);
        ctx.strokeStyle = rng.next() > 0.45 ? `rgba(145, 190, 255, ${a})` : `rgba(2, 8, 22, ${a * 1.4})`;
        ctx.beginPath();
        ctx.moveTo(x + rng.range(-0.4, 0.4), 0);
        ctx.lineTo(x + rng.range(-0.4, 0.4), h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 3) {
        const a = rng.range(0.012, 0.048);
        ctx.strokeStyle = rng.next() > 0.5 ? `rgba(125, 175, 245, ${a})` : `rgba(2, 8, 22, ${a * 1.5})`;
        ctx.beginPath();
        ctx.moveTo(0, y + rng.range(-0.4, 0.4));
        ctx.lineTo(w, y + rng.range(-0.4, 0.4));
        ctx.stroke();
      }

      for (let i = 0; i < 1500; i++) {
        const horiz = rng.next() > 0.5;
        const x = rng.range(0, w), y = rng.range(0, h), len = rng.range(8, 36);
        const a = rng.range(0.025, 0.07);
        ctx.strokeStyle = rng.next() > 0.4 ? `rgba(175, 210, 255, ${a})` : `rgba(1, 7, 20, ${a * 1.3})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(horiz ? x + len : x, horiz ? y : y + len);
        ctx.stroke();
      }

      applyGrainTile(ctx, w, h, rng, 4, 14);
      return c;
    },

    createRicePaper(w = 1080, h = 1440, opts = {}) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      const rng = new SeededRNG(opts.seed || 7788);

      const g = ctx.createRadialGradient(w * 0.48, h * 0.42, 60, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      g.addColorStop(0, opts.center || '#f6f3ea');
      g.addColorStop(0.65, opts.mid || '#efeae0');
      g.addColorStop(1, opts.edge || '#e4ded0');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 55; i++) {
        const x = rng.range(0, w), y = rng.range(0, h), r = rng.range(100, 380);
        const mg = ctx.createRadialGradient(x, y, 0, x, y, r);
        mg.addColorStop(0, rng.next() > 0.45 ? 'rgba(205, 192, 166, 0.075)' : 'rgba(175, 194, 188, 0.055)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }

      ctx.lineWidth = 0.85;
      for (let i = 0; i < 1100; i++) {
        const x = rng.range(0, w), y = rng.range(0, h);
        const ang = rng.range(0, Math.PI * 2), len = rng.range(10, 42);
        const cx = x + Math.cos(ang + 0.35) * len * 0.5;
        const cy = y + Math.sin(ang + 0.35) * len * 0.5;
        ctx.strokeStyle = rng.next() > 0.35
          ? `rgba(176, 164, 142, ${rng.range(0.05, 0.14)})`
          : `rgba(255, 252, 245, ${rng.range(0.18, 0.35)})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(cx, cy, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        ctx.stroke();
      }

      for (let i = 0; i < 220; i++) {
        ctx.fillStyle = `rgba(122, 110, 92, ${rng.range(0.07, 0.17)})`;
        ctx.beginPath();
        ctx.arc(rng.range(0, w), rng.range(0, h), rng.range(0.5, 1.4), 0, Math.PI * 2);
        ctx.fill();
      }

      applyGrainTile(ctx, w, h, rng, 3, 11);
      return c;
    },

    createKleinBlueCanvas(w = 1080, h = 1440, opts = {}) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      const rng = new SeededRNG(opts.seed || 9012);
      const g = ctx.createRadialGradient(w * 0.45, h * 0.38, 60, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      g.addColorStop(0, opts.light || '#0b42ff');
      g.addColorStop(0.6, opts.base || '#0033ff');
      g.addColorStop(1, opts.deep || '#0022cc');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      applyGrainTile(ctx, w, h, rng, 3, 10);
      return c;
    },

    createDeepTealGoldPaper(w = 1080, h = 1440, opts = {}) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      const rng = new SeededRNG(opts.seed || 6618);

      const g = ctx.createRadialGradient(w * 0.5, h * 0.36, 70, w * 0.5, h * 0.52, Math.max(w, h) * 0.82);
      g.addColorStop(0, opts.light || '#13313a');
      g.addColorStop(0.55, opts.base || '#0b2027');
      g.addColorStop(1, opts.deep || '#051015');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 48; i++) {
        const x = rng.range(0, w), y = rng.range(0, h), r = rng.range(110, 400);
        const mg = ctx.createRadialGradient(x, y, 0, x, y, r);
        mg.addColorStop(0, rng.next() > 0.48 ? 'rgba(38, 96, 108, 0.065)' : 'rgba(2, 9, 13, 0.09)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }

      ctx.lineWidth = 0.85;
      for (let i = 0; i < 950; i++) {
        const x = rng.range(0, w), y = rng.range(0, h);
        const ang = rng.range(0, Math.PI * 2), len = rng.range(10, 38);
        ctx.strokeStyle = rng.next() > 0.4
          ? `rgba(115, 168, 178, ${rng.range(0.025, 0.065)})`
          : `rgba(2, 8, 12, ${rng.range(0.08, 0.18)})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(
          x + Math.cos(ang + 0.3) * len * 0.5,
          y + Math.sin(ang + 0.3) * len * 0.5,
          x + Math.cos(ang) * len,
          y + Math.sin(ang) * len
        );
        ctx.stroke();
      }

      for (let i = 0; i < 210; i++) {
        const x = rng.range(0, w), y = rng.range(0, h);
        const sz = rng.range(0.8, 2.8);
        const a = rng.range(0.14, 0.48);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rng.range(0, Math.PI));
        ctx.fillStyle = `rgba(242, 204, 118, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-sz, -sz * 0.5);
        ctx.lineTo(sz * 0.8, -sz * 0.7);
        ctx.lineTo(sz, sz * 0.6);
        ctx.lineTo(-sz * 0.6, sz * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      applyGrainTile(ctx, w, h, rng, 4, 13);
      return c;
    }
  };

  /* =========================================================================
   * P2. Pre-Rendered High-FPS Luminous Glow Sprites & Seals
   * ========================================================================= */
  const GlowSpriteCache = {
    createOrb(size = 96, core = '#ffffff', mid = 'rgba(255,244,196,0.55)', outer = 'rgba(150,210,255,0)') {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      const half = size / 2;
      const g = ctx.createRadialGradient(half, half, 0, half, half, half);
      g.addColorStop(0, core);
      g.addColorStop(0.24, mid);
      g.addColorStop(1, outer);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      return c;
    },

    createFourPointStar(size = 128, core = '#ffffff', glow = '#ffe89e', rayColor = '#fff7d6') {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      const h = size / 2;

      const halo = ctx.createRadialGradient(h, h, 0, h, h, h * 0.85);
      halo.addColorStop(0, core);
      halo.addColorStop(0.22, glow + 'aa');
      halo.addColorStop(0.55, glow + '24');
      halo.addColorStop(1, glow + '00');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, size, size);

      ctx.save();
      ctx.translate(h, h);
      ctx.fillStyle = rayColor;
      const rOuter = h * 0.86, rInner = h * 0.13;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? rOuter : rInner;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      const rDiag = h * 0.36, rDiagIn = h * 0.06;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 + Math.PI / 4;
        const r = i % 2 === 0 ? rDiag : rDiagIn;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, h * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return c;
    },

    createBlossomSprite(size = 96, petals = 5, petalColor = '#ffe484', glowColor = '#ffb732') {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      const h = size / 2;

      const halo = ctx.createRadialGradient(h, h, 0, h, h, h * 0.88);
      halo.addColorStop(0, '#ffffffcc');
      halo.addColorStop(0.28, glowColor + '66');
      halo.addColorStop(1, glowColor + '00');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, size, size);

      ctx.save();
      ctx.translate(h, h);
      ctx.fillStyle = petalColor;
      for (let i = 0; i < petals; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / petals);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-h * 0.18, -h * 0.22, -h * 0.16, -h * 0.52, 0, -h * 0.56);
        ctx.bezierCurveTo(h * 0.16, -h * 0.52, h * 0.18, -h * 0.22, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#fffdf5';
      ctx.beginPath();
      ctx.arc(0, 0, h * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return c;
    }
  };

  const CinnabarSeal = {
    draw(ctx, x, y, w = 28, h = 44, opts = {}) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = opts.color || 'rgba(184, 53, 43, 0.88)';
      const r = w * 0.36;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, r);
      ctx.fill();

      ctx.strokeStyle = opts.ink || 'rgba(248, 242, 232, 0.86)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-w * 0.22, -h * 0.26);
      ctx.lineTo(w * 0.22, -h * 0.26);
      ctx.moveTo(0, -h * 0.26);
      ctx.lineTo(0, h * 0.26);
      ctx.moveTo(-w * 0.2, -h * 0.02);
      ctx.quadraticCurveTo(w * 0.2, 0, -w * 0.18, h * 0.24);
      ctx.moveTo(w * 0.2, h * 0.06);
      ctx.lineTo(w * 0.18, h * 0.26);
      ctx.stroke();
      ctx.restore();
    }
  };

  /* =========================================================================
   * P5. Surface Collision Ripples & Water Splash System
   * ========================================================================= */
  class EllipticalRippleSystem {
    constructor(opts = {}) {
      this.ripples = [];
      this.splashes = [];
      this.aspectY = opts.aspectY !== undefined ? opts.aspectY : 0.32;
    }

    spawnRipple(x, y, opts = {}) {
      const rings = opts.rings || 1;
      for (let i = 0; i < rings; i++) {
        this.ripples.push({
          x, y,
          r: opts.startR || 3,
          maxR: (opts.maxR || 72) * (1 - i * 0.18),
          speed: (opts.speed || 52) * (1 - i * 0.12),
          delay: i * (opts.ringDelay || 0.22),
          age: 0,
          alpha: opts.alpha || 0.72,
          lineWidth: opts.lineWidth || 1.6,
          color: opts.color || '210, 238, 255',
          aspectY: opts.aspectY !== undefined ? opts.aspectY : this.aspectY,
          waveStrength: opts.waveStrength || 1.0
        });
      }
    }

    spawnSplash(x, y, opts = {}) {
      const count = opts.count || 6;
      for (let i = 0; i < count; i++) {
        const spread = (Math.random() - 0.5) * 2.1;
        const ang = -Math.PI * 0.5 + spread * 0.78;
        const spd = (opts.minSpeed || 90) + Math.random() * ((opts.maxSpeed || 240) - (opts.minSpeed || 90));
        this.splashes.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          gravity: opts.gravity || 580,
          life: 0,
          maxLife: (opts.maxLife || 0.42) * (0.75 + Math.random() * 0.5),
          color: opts.color || '235, 248, 255',
          lengthScale: opts.lengthScale || 0.085,
          lineWidth: opts.lineWidth || 1.4
        });
      }
    }

    update(dt) {
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        if (rp.delay > 0) { rp.delay -= dt; continue; }
        rp.age += dt;
        const progress = rp.r / rp.maxR;
        rp.r += rp.speed * (0.35 + 0.85 * (1 - progress)) * dt;
        if (rp.r >= rp.maxR) this.ripples.splice(i, 1);
      }
      for (let i = this.splashes.length - 1; i >= 0; i--) {
        const s = this.splashes[i];
        s.life += dt;
        s.vy += s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.life >= s.maxLife) this.splashes.splice(i, 1);
      }
    }

    draw(ctx, clipFn) {
      ctx.save();
      if (clipFn) clipFn(ctx);
      for (const rp of this.ripples) {
        if (rp.delay > 0) continue;
        const p = rp.r / rp.maxR;
        const fade = Math.pow(1 - p, 1.35) * rp.alpha;
        ctx.strokeStyle = `rgba(${rp.color}, ${fade.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.5, rp.lineWidth * (1 - p * 0.45));
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r, rp.r * rp.aspectY, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.lineCap = 'round';
      for (const s of this.splashes) {
        const p = s.life / s.maxLife;
        const a = (1 - p) * 0.85;
        ctx.strokeStyle = `rgba(${s.color}, ${a.toFixed(3)})`;
        ctx.lineWidth = s.lineWidth * (1 - p * 0.4);
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * s.lengthScale, s.y - s.vy * s.lengthScale);
        ctx.stroke();
      }
      ctx.restore();
    }

    clear() {
      this.ripples.length = 0;
      this.splashes.length = 0;
    }
  }

  /* =========================================================================
   * P6. Water-Wave Refracted & Spring-Kinetic Typography
   * ========================================================================= */
  const WaterWaveTypography = {
    drawRefractedText(ctx, textLines, opts, ripples) {
      ctx.save();
      ctx.font = opts.font || '19px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const vertical = !!opts.vertical;
      const baseColor = opts.color || '195, 222, 252';
      const baseAlpha = opts.alpha !== undefined ? opts.alpha : 0.7;
      const lineSpacing = opts.lineSpacing || 30;
      const charSpacing = opts.charSpacing || 13;
      const amp = opts.refractAmp || 9;
      const bandWidth = opts.bandWidth || 42;

      for (let li = 0; li < textLines.length; li++) {
        const chars = Array.from(textLines[li]);
        for (let ci = 0; ci < chars.length; ci++) {
          const ch = chars[ci];
          if (ch === ' ') continue;
          const bx = vertical ? opts.x - li * lineSpacing : opts.x - ((chars.length - 1) * charSpacing) * 0.5 + ci * charSpacing;
          const by = vertical ? opts.y + ci * charSpacing : opts.y + li * lineSpacing;

          let dx = 0, dy = 0, rot = 0, shimmer = 0;
          if (ripples && ripples.length) {
            for (const rp of ripples) {
              if (rp.delay > 0) continue;
              const rx = bx - rp.x;
              const ry = (by - rp.y) / (rp.aspectY || 1);
              const dist = Math.hypot(rx, ry);
              const delta = dist - rp.r;
              if (Math.abs(delta) < bandWidth && dist > 1) {
                const env = Math.cos((delta / bandWidth) * Math.PI * 0.5);
                const progressFade = Math.pow(1 - rp.r / rp.maxR, 1.15);
                const wave = Math.sin((delta / bandWidth) * Math.PI * 1.8) * env * progressFade * (rp.waveStrength || 1);
                dx += (rx / dist) * wave * amp;
                dy += ((by - rp.y) / Math.max(1, Math.hypot(bx - rp.x, by - rp.y))) * wave * amp * 0.85;
                rot += wave * 0.18;
                shimmer += Math.abs(wave) * 0.35;
              }
            }
          }

          ctx.save();
          ctx.translate(bx + dx, by + dy);
          if (rot !== 0) ctx.rotate(rot);
          ctx.fillStyle = `rgba(${baseColor}, ${Easing.clamp(baseAlpha - shimmer * 0.2, 0.18, 0.95).toFixed(3)})`;
          ctx.fillText(ch, 0, 0);
          ctx.restore();
        }
      }
      ctx.restore();
    }
  };

  class KineticTypography {
    constructor(lines, opts = {}) {
      this.glyphs = [];
      this.font = opts.font || '19px "Courier New", Georgia, monospace';
      this.color = opts.color || '242, 228, 196';
      this.alpha = opts.alpha !== undefined ? opts.alpha : 0.76;
      const charSpacing = opts.charSpacing || 13.5;
      const lineSpacing = opts.lineSpacing || 30;
      const cx = opts.x || 540;
      const cy = opts.y || 740;

      for (let li = 0; li < lines.length; li++) {
        const chars = Array.from(lines[li]);
        const startX = cx - ((chars.length - 1) * charSpacing) * 0.5;
        for (let ci = 0; ci < chars.length; ci++) {
          if (chars[ci] === ' ') continue;
          const ax = startX + ci * charSpacing;
          const ay = cy + li * lineSpacing;
          this.glyphs.push({
            ch: chars[ci],
            ax, ay,
            x: ax, y: ay,
            vx: 0, vy: 0,
            rot: 0, vrot: 0
          });
        }
      }
    }

    repel(px, py, radius = 44, strength = 110) {
      for (const g of this.glyphs) {
        const dx = g.x - px;
        const dy = g.y - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < radius * radius && d2 > 0.5) {
          const d = Math.sqrt(d2);
          const f = (1 - d / radius) * strength;
          g.vx += (dx / d) * f;
          g.vy += (dy / d) * f;
          g.vrot += ((dx > 0 ? 1 : -1) * f) * 0.012;
        }
      }
    }

    update(dt) {
      const k = 26.0, damp = 0.88;
      for (const g of this.glyphs) {
        g.vx = (g.vx + (g.ax - g.x) * k * dt) * damp;
        g.vy = (g.vy + (g.ay - g.y) * k * dt) * damp;
        g.vrot = (g.vrot - g.rot * 22 * dt) * 0.86;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.rot += g.vrot * dt;
      }
    }

    draw(ctx, time = 0) {
      ctx.save();
      ctx.font = this.font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < this.glyphs.length; i++) {
        const g = this.glyphs[i];
        const driftY = Math.sin(time * 1.6 + i * 0.35) * 1.2;
        const disp = Math.min(1, Math.hypot(g.x - g.ax, g.y - g.ay) / 28);
        ctx.save();
        ctx.translate(g.x, g.y + driftY);
        ctx.rotate(g.rot);
        ctx.fillStyle = `rgba(${this.color}, ${(this.alpha + disp * 0.2).toFixed(3)})`;
        ctx.fillText(g.ch, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }

    reset() {
      for (const g of this.glyphs) {
        g.x = g.ax; g.y = g.ay; g.vx = 0; g.vy = 0; g.rot = 0; g.vrot = 0;
      }
    }
  }

  /* =========================================================================
   * P7. Verlet Soft-Body Rope & Tassel Solver
   * ========================================================================= */
  class VerletRope {
    constructor(x, y, segments = 10, segLen = 14) {
      this.points = [];
      this.segLen = segLen;
      for (let i = 0; i <= segments; i++) {
        this.points.push({ x, y: y + i * segLen, ox: x, oy: y + i * segLen });
      }
    }
    setAnchor(x, y) {
      this.points[0].x = x;
      this.points[0].y = y;
      this.points[0].ox = x;
      this.points[0].oy = y;
    }
    applyImpulse(px, py, radius = 90, forceX = 0, forceY = 0) {
      for (let i = 1; i < this.points.length; i++) {
        const pt = this.points[i];
        const d = Math.hypot(pt.x - px, pt.y - py);
        if (d < radius) {
          const f = 1 - d / radius;
          pt.x += forceX * f;
          pt.y += forceY * f;
        }
      }
    }
    update(dt, windX = 0, gravity = 980, damping = 0.985) {
      const dt2 = dt * dt;
      for (let i = 1; i < this.points.length; i++) {
        const p = this.points[i];
        const vx = (p.x - p.ox) * damping;
        const vy = (p.y - p.oy) * damping;
        p.ox = p.x;
        p.oy = p.y;
        p.x += vx + windX * dt2;
        p.y += vy + gravity * dt2;
      }
      for (let iter = 0; iter < 5; iter++) {
        for (let i = 0; i < this.points.length - 1; i++) {
          const a = this.points[i], b = this.points[i + 1];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          const diff = (dist - this.segLen) / dist;
          if (i === 0) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }
    }
    getTip() {
      return this.points[this.points.length - 1];
    }
  }

  class RadialFanRig {
    constructor(opts = {}) {
      this.pivotX = opts.pivotX || 540;
      this.pivotY = opts.pivotY || 575;
      this.ribs = opts.ribs || 17;
      this.innerR = opts.innerR || 112;
      this.outerR = opts.outerR || 348;
      this.minSpread = opts.minSpread || 0.14;
      this.maxSpread = opts.maxSpread || (Math.PI * 0.82);
      this.baseAngle = opts.baseAngle !== undefined ? opts.baseAngle : -Math.PI * 0.5;
      this.tilt = opts.tilt || -0.045;
    }

    getSpread(openProgress) {
      return Easing.lerp(this.minSpread, this.maxSpread, Easing.clamp(openProgress, 0, 1.08));
    }

    project(u, v, openProgress, swayRad = 0) {
      const spread = this.getSpread(openProgress);
      const ang = this.baseAngle + this.tilt + swayRad + (u - 0.5) * spread;
      const r = Easing.lerp(this.innerR, this.outerR, v);
      return {
        x: this.pivotX + Math.cos(ang) * r,
        y: this.pivotY + Math.sin(ang) * r,
        angle: ang
      };
    }

    getPivotPin(swayRad = 0) {
      const ang = this.baseAngle + this.tilt + swayRad + Math.PI;
      return {
        x: this.pivotX + Math.cos(ang) * 18,
        y: this.pivotY + Math.sin(ang) * 18
      };
    }

    drawStructure(ctx, openProgress, swayRad = 0, drawOnPaperFn = null) {
      const spread = this.getSpread(openProgress);
      const startAng = this.baseAngle + this.tilt + swayRad - spread * 0.5;
      const step = spread / (this.ribs - 1);

      ctx.save();
      ctx.fillStyle = 'rgba(2, 10, 14, 0.42)';
      ctx.beginPath();
      ctx.arc(this.pivotX + 6, this.pivotY + 12, this.outerR, startAng, startAng + spread);
      ctx.arc(this.pivotX + 6, this.pivotY + 12, this.innerR, startAng + spread, startAng, true);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < this.ribs; i++) {
        const ang = startAng + i * step;
        const isGuard = i === 0 || i === this.ribs - 1;
        ctx.strokeStyle = isGuard ? '#cfb997' : 'rgba(198, 178, 146, 0.72)';
        ctx.lineWidth = isGuard ? 5.2 : 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(this.pivotX - Math.cos(ang) * 18, this.pivotY - Math.sin(ang) * 18);
        ctx.lineTo(this.pivotX + Math.cos(ang) * (isGuard ? this.outerR + 3 : this.innerR + 12),
                   this.pivotY + Math.sin(ang) * (isGuard ? this.outerR + 3 : this.innerR + 12));
        ctx.stroke();
      }

      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < this.ribs - 1; i++) {
        const a1 = startAng + i * step;
        const a2 = a1 + step;
        const am = (a1 + a2) * 0.5;
        const rMid = this.outerR + (i % 2 === 0 ? 3.5 : -1.5) * openProgress;
        if (i === 0) {
          ctx.moveTo(this.pivotX + Math.cos(a1) * this.innerR, this.pivotY + Math.sin(a1) * this.innerR);
          ctx.lineTo(this.pivotX + Math.cos(a1) * this.outerR, this.pivotY + Math.sin(a1) * this.outerR);
        }
        ctx.quadraticCurveTo(
          this.pivotX + Math.cos(am) * rMid,
          this.pivotY + Math.sin(am) * rMid,
          this.pivotX + Math.cos(a2) * this.outerR,
          this.pivotY + Math.sin(a2) * this.outerR
        );
      }
      for (let i = this.ribs - 1; i >= 0; i--) {
        const a = startAng + i * step;
        ctx.lineTo(this.pivotX + Math.cos(a) * this.innerR, this.pivotY + Math.sin(a) * this.innerR);
      }
      ctx.closePath();
      ctx.clip();

      const fg = ctx.createRadialGradient(this.pivotX, this.pivotY, this.innerR, this.pivotX, this.pivotY, this.outerR);
      fg.addColorStop(0, '#ebe3d3');
      fg.addColorStop(0.65, '#f5efe3');
      fg.addColorStop(1, '#e8decb');
      ctx.fillStyle = fg;
      ctx.fillRect(this.pivotX - this.outerR - 10, this.pivotY - this.outerR - 10, (this.outerR + 10) * 2, (this.outerR + 10) * 2);

      for (let i = 0; i < this.ribs - 1; i++) {
        const a1 = startAng + i * step;
        const a2 = a1 + step;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 252, 244, 0.28)' : 'rgba(162, 146, 122, 0.14)';
        ctx.beginPath();
        ctx.moveTo(this.pivotX, this.pivotY);
        ctx.arc(this.pivotX, this.pivotY, this.outerR + 8, a1, a2);
        ctx.closePath();
        ctx.fill();
      }

      if (drawOnPaperFn) drawOnPaperFn(ctx, openProgress, swayRad);

      ctx.strokeStyle = 'rgba(198, 162, 92, 0.55)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(this.pivotX, this.pivotY, this.outerR - 1, startAng, startAng + spread);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(this.pivotX, this.pivotY, this.innerR + 1, startAng, startAng + spread);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = 'rgba(168, 150, 124, 0.34)';
      ctx.lineWidth = 1.0;
      for (let i = 1; i < this.ribs - 1; i++) {
        const ang = startAng + i * step;
        ctx.beginPath();
        ctx.moveTo(this.pivotX + Math.cos(ang) * this.innerR, this.pivotY + Math.sin(ang) * this.innerR);
        ctx.lineTo(this.pivotX + Math.cos(ang) * this.outerR, this.pivotY + Math.sin(ang) * this.outerR);
        ctx.stroke();
      }

      const pin = this.getPivotPin(swayRad);
      ctx.strokeStyle = '#d8b46c';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pin.x, pin.y, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e5c883';
      ctx.beginPath();
      ctx.arc(this.pivotX, this.pivotY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* =========================================================================
   * P8-A. Procedural Web Audio Foley, Ambient Bed & Pentatonic Synth
   * ========================================================================= */
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.dest = null;
      this.delay = null;
      this.muted = false;
      this.customAudioBuffer = null;
      this.customSource = null;
      this.ambientSource = null;
      this.ambientGain = null;
    }

    ensure() {
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.74;

        this.delay = this.ctx.createDelay(1.0);
        this.delay.delayTime.value = 0.28;
        const fb = this.ctx.createGain();
        fb.gain.value = 0.25;
        const wet = this.ctx.createGain();
        wet.gain.value = 0.28;
        this.delay.connect(fb);
        fb.connect(this.delay);
        this.delay.connect(wet);
        wet.connect(this.master);

        this.master.connect(this.ctx.destination);
        this.dest = this.ctx.createMediaStreamDestination();
        this.master.connect(this.dest);

        // Keep-alive silent carrier so MediaRecorder locks AAC track from t=0
        const keepOsc = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kGain.gain.value = 0.00001;
        keepOsc.frequency.value = 40;
        keepOsc.connect(kGain);
        kGain.connect(this.dest);
        keepOsc.start();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    setMuted(m) {
      this.muted = m;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(m ? 0 : 0.74, this.ctx.currentTime, 0.03);
      }
    }

    getRecordingTracks() {
      this.ensure();
      return this.dest ? this.dest.stream.getAudioTracks() : [];
    }

    _noiseBuffer(sec = 2.0) {
      const len = Math.floor(this.ctx.sampleRate * sec);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return buf;
    }

    startAmbientBed(mode = 'rain', level = 0.035) {
      if (!this.ensure()) return;
      this.stopAmbientBed();
      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuffer(3.0);
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      if (mode === 'breeze') {
        filter.type = 'bandpass';
        filter.frequency.value = 460;
        filter.Q.value = 0.9;
      } else {
        filter.type = 'lowpass';
        filter.frequency.value = 1450;
      }
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      g.gain.linearRampToValueAtTime(level, this.ctx.currentTime + 0.6);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      src.start();
      this.ambientSource = src;
      this.ambientGain = g;
    }

    stopAmbientBed() {
      if (this.ambientSource) {
        try { this.ambientSource.stop(); } catch (_) {}
        this.ambientSource = null;
      }
    }

    async loadCustomAudioFile(file) {
      this.ensure();
      const buf = await file.arrayBuffer();
      this.customAudioBuffer = await this.ctx.decodeAudioData(buf);
      this.playCustomAudio();
      return true;
    }

    playCustomAudio() {
      if (!this.customAudioBuffer || !this.ensure()) return;
      this.stopCustomAudio();
      const src = this.ctx.createBufferSource();
      src.buffer = this.customAudioBuffer;
      src.loop = true;
      const g = this.ctx.createGain();
      g.gain.value = 0.85;
      src.connect(g);
      g.connect(this.master);
      src.start(0);
      this.customSource = src;
    }

    stopCustomAudio() {
      if (this.customSource) {
        try { this.customSource.stop(); } catch (_) {}
        this.customSource = null;
      }
    }

    playUmbrellaOpen() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuffer(0.32);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(520, now);
      bp.frequency.exponentialRampToValueAtTime(1650, now + 0.14);
      bp.frequency.exponentialRampToValueAtTime(420, now + 0.30);
      bp.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now);

      const click = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      click.type = 'triangle';
      click.frequency.setValueAtTime(1680, now + 0.11);
      click.frequency.exponentialRampToValueAtTime(420, now + 0.155);
      cg.gain.setValueAtTime(0.001, now + 0.11);
      cg.gain.linearRampToValueAtTime(0.28, now + 0.115);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      click.connect(cg);
      cg.connect(this.master);
      click.start(now + 0.11);
      click.stop(now + 0.17);
    }

    playUmbrellaClose() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuffer(0.28);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1200, now);
      bp.frequency.exponentialRampToValueAtTime(340, now + 0.25);
      bp.Q.value = 1.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now);
    }

    playFanUnfurl() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      // Crisp bamboo ribs cascading click + paper snap
      for (let i = 0; i < 9; i++) {
        const t = now + i * 0.022;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(920 + i * 115, t);
        osc.frequency.exponentialRampToValueAtTime(280, t + 0.03);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.12, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.035);
      }
      const swish = this.ctx.createBufferSource();
      swish.buffer = this._noiseBuffer(0.28);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(680, now);
      bp.frequency.exponentialRampToValueAtTime(2100, now + 0.2);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.001, now);
      sg.gain.linearRampToValueAtTime(0.26, now + 0.1);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      swish.connect(bp);
      bp.connect(sg);
      sg.connect(this.master);
      swish.start(now);
    }

    playWaterDrop(pitchScale = 1.0, vol = 0.18) {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const f0 = 580 * pitchScale;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f0 * 2.45, now + 0.085);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
      osc.connect(g);
      g.connect(this.master);
      g.connect(this.delay);
      osc.start(now);
      osc.stop(now + 0.18);
    }

    playNote(freq, opts = {}) {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime + (opts.delay || 0);
      const dur = opts.duration || 1.4;
      const vol = opts.vol || 0.11;
      const style = opts.style || 'kalimba';

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const g2 = this.ctx.createGain();

      if (style === 'guzheng') {
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(freq, now);
        osc2.frequency.setValueAtTime(freq * 2, now);
        g2.gain.value = 0.34;
      } else {
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, now);
        osc2.frequency.setValueAtTime(freq * 2.0, now);
        g2.gain.value = 0.18;
      }

      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0006, now + dur);

      osc1.connect(g);
      osc2.connect(g2);
      g2.connect(g);
      g.connect(this.master);
      g.connect(this.delay);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.05);
      osc2.stop(now + dur + 0.05);
    }
  }

  /* =========================================================================
   * P8-B. Hybrid User Asset Manager (BG / FG PNG-SVG / Custom Particle Sprite)
   * ========================================================================= */
  class HybridAssetManager {
    constructor(audioEngine) {
      this.audio = audioEngine;
      this.bgImage = null;
      this.bgOpacity = 0.58;
      this.fgImage = null;
      this.fgScale = 0.72;
      this.fgOpacity = 0.95;
      this.fgOffsetY = 0;
      this.particleSprite = null;
      this.replaceProceduralSubject = false;
    }

    loadImageFile(file, slot) {
      return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          if (slot === 'bg') this.bgImage = img;
          else if (slot === 'fg') this.fgImage = img;
          else if (slot === 'sprite') this.particleSprite = img;
          resolve(img);
        };
        img.onerror = reject;
        img.src = url;
      });
    }

    drawBackgroundOverlay(ctx, w, h) {
      if (!this.bgImage) return;
      ctx.save();
      ctx.globalAlpha = this.bgOpacity;
      const scale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
      const dw = this.bgImage.width * scale;
      const dh = this.bgImage.height * scale;
      ctx.drawImage(this.bgImage, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
      ctx.restore();
    }

    drawForegroundOverlay(ctx, w, h, anchorX = w * 0.5, anchorY = h * 0.45) {
      if (!this.fgImage) return;
      ctx.save();
      ctx.globalAlpha = this.fgOpacity;
      const maxDim = Math.min(w, h) * this.fgScale;
      const ratio = Math.min(maxDim / this.fgImage.width, maxDim / this.fgImage.height);
      const dw = this.fgImage.width * ratio;
      const dh = this.fgImage.height * ratio;
      ctx.drawImage(this.fgImage, anchorX - dw * 0.5, anchorY + this.fgOffsetY - dh * 0.5, dw, dh);
      ctx.restore();
    }
  }

  /* =========================================================================
   * P8-C. 1-Click HD 1080x1440 60fps MP4 Exporter (16 Mbps High Profile)
   * ========================================================================= */
  class HDVideoExporter {
    constructor(canvas, audioEngine, opts = {}) {
      this.canvas = canvas;
      this.audio = audioEngine;
      this.slug = opts.slug || 'poetic-artwork';
      this.durationSec = opts.durationSec || 15;
      this.fps = opts.fps || 60;
      this.recording = false;
      this.recorder = null;
    }

    static detectBestMime() {
      if (typeof MediaRecorder === 'undefined') return null;
      const candidates = [
        { mime: 'video/mp4;codecs=avc1.640028,mp4a.40.2', ext: 'mp4', label: 'H.264 High + AAC (MP4)' },
        { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4', label: 'H.264 + AAC (MP4)' },
        { mime: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4', label: 'H.264 + AAC (MP4)' },
        { mime: 'video/mp4', ext: 'mp4', label: 'Native MP4' },
        { mime: 'video/webm;codecs=vp9,opus', ext: 'webm', label: 'VP9 + Opus (WebM)' },
        { mime: 'video/webm', ext: 'webm', label: 'WebM' }
      ];
      for (const c of candidates) {
        if (MediaRecorder.isTypeSupported(c.mime)) return c;
      }
      return { mime: '', ext: 'mp4', label: 'Default Video' };
    }

    startExport({ onReset, onProgress, onComplete, onError }) {
      if (this.recording) return;
      const picked = HDVideoExporter.detectBestMime();
      if (!picked) {
        if (onError) onError(new Error('当前浏览器不支持 MediaRecorder 导出'));
        return;
      }

      try {
        this.recording = true;
        this.audio.ensure();
        const vStream = this.canvas.captureStream(this.fps);
        const aTracks = this.audio.getRecordingTracks();
        const combined = new MediaStream([...vStream.getVideoTracks(), ...aTracks]);

        const recOpts = {
          videoBitsPerSecond: 16_000_000,
          audioBitsPerSecond: 192_000
        };
        if (picked.mime) recOpts.mimeType = picked.mime;

        const chunks = [];
        this.recorder = new MediaRecorder(combined, recOpts);
        this.recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };
        this.recorder.onstop = () => {
          this.recording = false;
          const blob = new Blob(chunks, { type: picked.mime || 'video/mp4' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const fname = `${this.slug}_1080x1440_${this.fps}fps.${picked.ext}`;
          a.href = url;
          a.download = fname;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 12000);
          if (onComplete) onComplete({ filename: fname, format: picked.label, ext: picked.ext, sizeBytes: blob.size });
        };

        if (onReset) onReset();
        if (this.audio.customAudioBuffer) this.audio.playCustomAudio();
        this.recorder.start(200);

        const t0 = performance.now();
        const totalMs = this.durationSec * 1000;
        const tick = () => {
          if (!this.recording) return;
          const elapsed = performance.now() - t0;
          const pct = Math.min(1, elapsed / totalMs);
          if (onProgress) onProgress(elapsed / 1000, this.durationSec, pct, picked);
          if (elapsed >= totalMs) {
            this.stopExport();
          } else {
            requestAnimationFrame(tick);
          }
        };
        requestAnimationFrame(tick);
      } catch (err) {
        this.recording = false;
        if (onError) onError(err);
      }
    }

    stopExport() {
      if (this.recorder && this.recorder.state !== 'inactive') {
        this.recorder.stop();
      }
      this.recording = false;
    }
  }

  /* =========================================================================
   * P8-D. Self-Styled Studio Dock (Replay / Hybrid Assets / Recipe / HD MP4)
   * ========================================================================= */
  function injectDockStyles() {
    if (document.getElementById('poetic-dock-styles')) return;
    const style = document.createElement('style');
    style.id = 'poetic-dock-styles';
    style.textContent = `
      .poetic-dock {
        position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
        z-index: 9999; background: rgba(10, 16, 28, 0.84);
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(255,255,255,0.14); border-radius: 16px;
        padding: 10px 14px; color: #e8eef7; font-family: system-ui, -apple-system, sans-serif;
        box-shadow: 0 14px 40px rgba(0,0,0,0.48); min-width: 560px; max-width: 94vw;
      }
      .poetic-dock .dock-row { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; justify-content: center; }
      .poetic-dock .dock-badge {
        font-size: 11px; font-weight: 600; letter-spacing: 0.04em;
        padding: 4px 8px; border-radius: 8px; background: rgba(255,255,255,0.09); color: #b8d4ff;
      }
      .poetic-dock .dock-btn {
        appearance: none; border: 1px solid rgba(255,255,255,0.15); background: rgba(255,255,255,0.07);
        color: #f1f5f9; font-size: 12px; padding: 5px 11px; border-radius: 9px; cursor: pointer;
        transition: all 0.16s ease; white-space: nowrap;
      }
      .poetic-dock .dock-btn:hover { background: rgba(255,255,255,0.16); transform: translateY(-1px); }
      .poetic-dock .dock-primary {
        background: linear-gradient(135deg, #2563eb, #4f46e5); border-color: rgba(147,197,253,0.4); font-weight: 600;
      }
      .poetic-dock .dock-primary.is-recording {
        background: linear-gradient(135deg, #dc2626, #ea580c); animation: poeticPulse 1.1s infinite alternate;
      }
      .poetic-dock .dock-ghost { padding: 5px 8px; opacity: 0.72; }
      .poetic-dock .dock-status {
        margin-top: 6px; text-align: center; font-size: 11px; color: rgba(203, 213, 225, 0.82);
      }
      .poetic-dock .dock-drawer {
        margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.12); font-size: 12px;
      }
      .poetic-dock .drawer-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
      .poetic-dock .file-pill {
        display: flex; flex-direction: column; gap: 4px; padding: 7px 9px;
        border-radius: 9px; background: rgba(255,255,255,0.05); border: 1px dashed rgba(255,255,255,0.18); cursor: pointer;
      }
      .poetic-dock .file-pill input { font-size: 11px; color: #cbd5e1; max-width: 100%; }
      .poetic-dock .drawer-opts {
        margin-top: 8px; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      }
      @keyframes poeticPulse { from { opacity: 1; } to { opacity: 0.68; } }
    `;
    document.head.appendChild(style);
  }

  function mountStudioDock({ container, title, slug, durationSec, canvas, audio, assets, onReset, onTogglePause, getMeta }) {
    injectDockStyles();
    const exporter = new HDVideoExporter(canvas, audio, { slug, durationSec, fps: 60 });
    const codec = HDVideoExporter.detectBestMime();

    const dock = document.createElement('div');
    dock.className = 'poetic-dock';
    dock.innerHTML = `
      <div class="dock-row">
        <span class="dock-badge" title="统一 3:4 高清画幅">3:4 · 1080×1440</span>
        <button class="dock-btn" data-act="replay" title="从第1幕重播 (R)">↻ 重播</button>
        <button class="dock-btn" data-act="pause" title="暂停/继续 (Space)">❚❚ 暂停</button>
        <button class="dock-btn" data-act="mute" title="开启/静音 (M)">🔊 音效</button>
        <button class="dock-btn" data-act="assets" title="导入背景纹理、主体PNG/SVG、粒子贴图或配乐">🖼 导入我的图</button>
        <button class="dock-btn" data-act="recipe" title="导出当前作品参数与配方用于 Skill 进化">🧬 沉淀配方</button>
        <button class="dock-btn dock-primary" data-act="export" title="一键录制导出 1080×1440 60fps 高清 MP4">⬇ 导出高清 MP4</button>
        <button class="dock-btn dock-ghost" data-act="hide" title="隐藏控制栏 (按 H 恢复)">✕</button>
      </div>
      <div class="dock-status" id="poetic-status">点击/划过画布可实时物理交互 · 就绪 (${codec ? codec.label : 'Canvas'})</div>
      <div class="dock-drawer" id="poetic-asset-drawer" hidden>
        <div class="drawer-grid">
          <label class="file-pill"><span>① 背景肌理图 (PNG/JPG)</span><input type="file" accept="image/*" data-slot="bg" /></label>
          <label class="file-pill"><span>② 前景主视觉图 (PNG/SVG)</span><input type="file" accept="image/*,.svg" data-slot="fg" /></label>
          <label class="file-pill"><span>③ 自定义飘落粒子贴图 (PNG)</span><input type="file" accept="image/*" data-slot="sprite" /></label>
          <label class="file-pill"><span>④ 自定义背景配乐 (MP3/WAV)</span><input type="file" accept="audio/*" data-slot="audio" /></label>
        </div>
        <div class="drawer-opts">
          <label><input type="checkbox" id="opt-replace-fg" /> 用我的前景图替换代码绘制主体</label>
          <label>前景缩放 <input type="range" id="opt-fg-scale" min="0.25" max="1.2" step="0.02" value="0.72" /></label>
          <button class="dock-btn dock-ghost" data-act="clear-assets">恢复纯代码模式</button>
        </div>
      </div>
    `;
    (container || document.body).appendChild(dock);

    const statusEl = dock.querySelector('#poetic-status');
    const drawerEl = dock.querySelector('#poetic-asset-drawer');
    const pauseBtn = dock.querySelector('[data-act="pause"]');
    const muteBtn = dock.querySelector('[data-act="mute"]');
    const exportBtn = dock.querySelector('[data-act="export"]');
    let paused = false;

    const setStatus = (msg) => { statusEl.textContent = msg; };

    dock.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      audio.ensure();
      if (act === 'replay') {
        if (paused) { paused = false; pauseBtn.textContent = '❚❚ 暂停'; onTogglePause(false); }
        onReset();
        setStatus('已重置到第 1 幕重新播放');
      } else if (act === 'pause') {
        paused = !paused;
        pauseBtn.textContent = paused ? '▶ 继续' : '❚❚ 暂停';
        onTogglePause(paused);
      } else if (act === 'mute') {
        audio.setMuted(!audio.muted);
        muteBtn.textContent = audio.muted ? '🔇 静音' : '🔊 音效';
      } else if (act === 'assets') {
        drawerEl.hidden = !drawerEl.hidden;
      } else if (act === 'clear-assets') {
        assets.bgImage = null;
        assets.fgImage = null;
        assets.particleSprite = null;
        assets.replaceProceduralSubject = false;
        audio.stopCustomAudio();
        audio.customAudioBuffer = null;
        dock.querySelector('#opt-replace-fg').checked = false;
        setStatus('已清空外部素材，恢复 100% 纯代码生成模式');
      } else if (act === 'recipe') {
        const meta = Object.assign({
          title, slug, aspect: '3:4', width: canvas.width, height: canvas.height,
          durationSec, skillVersion: global.PoeticArt.VERSION,
          exportedAt: new Date().toISOString()
        }, getMeta ? getMeta() : {});
        const blob = new Blob([JSON.stringify(meta, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${slug}_evolution_recipe.json`;
        a.click();
        URL.revokeObjectURL(url);
        setStatus(`已导出 Skill 进化配方：${slug}_evolution_recipe.json`);
      } else if (act === 'hide') {
        dock.style.display = 'none';
      } else if (act === 'export') {
        if (exporter.recording) {
          exporter.stopExport();
          return;
        }
        if (paused) { paused = false; pauseBtn.textContent = '❚❚ 暂停'; onTogglePause(false); }
        exportBtn.textContent = '⏺ 录制中... (点击停止)';
        exportBtn.classList.add('is-recording');
        exporter.startExport({
          onReset,
          onProgress: (cur, tot, pct, picked) => {
            setStatus(`正在录制 1080×1440 高清视频 ${cur.toFixed(1)}s / ${tot.toFixed(1)}s (${Math.round(pct * 100)}%) · ${picked.label}`);
          },
          onComplete: ({ filename, format, sizeBytes }) => {
            exportBtn.textContent = '⬇ 导出高清 MP4';
            exportBtn.classList.remove('is-recording');
            const mb = (sizeBytes / (1024 * 1024)).toFixed(2);
            setStatus(`导出完成：${filename} (${mb} MB · ${format})`);
          },
          onError: (err) => {
            exportBtn.textContent = '⬇ 导出高清 MP4';
            exportBtn.classList.remove('is-recording');
            setStatus(`导出失败：${err.message}`);
          }
        });
      }
    });

    dock.querySelectorAll('input[type="file"]').forEach((inp) => {
      inp.addEventListener('change', async () => {
        const file = inp.files && inp.files[0];
        if (!file) return;
        const slot = inp.dataset.slot;
        try {
          if (slot === 'bg' || slot === 'fg' || slot === 'sprite') {
            await assets.loadImageFile(file, slot);
            const names = { bg: '背景肌理', fg: '前景主视觉', sprite: '飘落粒子贴图' };
            setStatus(`已载入${names[slot]}：${file.name}`);
          } else if (slot === 'audio') {
            await audio.loadCustomAudioFile(file);
            setStatus(`已载入自定义配乐：${file.name}`);
          }
        } catch (err) {
          setStatus(`素材载入失败：${err.message}`);
        }
      });
    });

    dock.querySelector('#opt-replace-fg').addEventListener('change', (e) => {
      assets.replaceProceduralSubject = e.target.checked;
    });
    dock.querySelector('#opt-fg-scale').addEventListener('input', (e) => {
      assets.fgScale = parseFloat(e.target.value);
    });

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'h' || e.key === 'H') {
        dock.style.display = dock.style.display === 'none' ? '' : 'none';
      } else if (e.key === 'r' || e.key === 'R') {
        audio.ensure();
        onReset();
      } else if (e.key === ' ') {
        e.preventDefault();
        paused = !paused;
        pauseBtn.textContent = paused ? '▶ 继续' : '❚❚ 暂停';
        onTogglePause(paused);
      } else if (e.key === 'm' || e.key === 'M') {
        audio.setMuted(!audio.muted);
        muteBtn.textContent = audio.muted ? '🔇 静音' : '🔊 音效';
      }
    });

    global.__POETIC_STUDIO__ = {
      title, slug,
      resolution: { width: canvas.width, height: canvas.height, aspect: '3:4' },
      codec, exporter, audio, assets,
      reset: onReset,
      getMeta: getMeta || (() => ({}))
    };

    return { dock, exporter, setStatus };
  }

  global.PoeticArt = {
    VERSION: '1.1.0',
    SeededRNG,
    Noise2D,
    Easing,
    TextureGenerator,
    GlowSpriteCache,
    CinnabarSeal,
    EllipticalRippleSystem,
    WaterWaveTypography,
    KineticTypography,
    VerletRope,
    RadialFanRig,
    AudioEngine,
    HybridAssetManager,
    HDVideoExporter,
    mountStudioDock
  };
})(window);
