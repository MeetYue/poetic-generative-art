# 5-Layer Architecture & Reusable Physics Primitives

## 1. Performance & Visual Quality Rules
- **Offscreen Substrate Caching**: Generate heavy woven linen, Xuan mulberry fibers, and paper grain **once** during initialization onto an offscreen `1080×1440` `<canvas>`, then blit via `ctx.drawImage(bgCanvas, 0, 0)` in `O(1)` per frame to guarantee locked `60 fps` during MP4 recording.
- **Pre-Rendered Glow Sprites**: Avoid calling expensive large-radius `ctx.shadowBlur` hundreds of times per frame. Pre-bake glowing 4-point stars, soft orbs, and 5-petal blossoms via `PoeticArt.GlowSpriteCache` and draw with `ctx.globalCompositeOperation = 'lighter'`.

## 2. Core Primitives in `core-primitives.js`

1. **`SeededRNG` & `Noise2D`**:
   - Deterministic PRNG and 2D Fractal Brownian Motion (`fbm(x, y, octaves)`) for organic wind fields, mottling washes, and branch curvature.
2. **`TextureGenerator`**:
   - `createIndigoLinen(1080, 1440, opts)` — Indigo radial dye + warp/weft linen threads + slub fibers + film grain.
   - `createRicePaper(1080, 1440, opts)` — Xuan paper wash + curved mulberry silk fibers + bark specks.
   - `createKleinBlueCanvas(1080, 1440, opts)` — Saturated `#0033ff` fine cotton canvas tooth.
   - `createDeepTealGoldPaper(1080, 1440, opts)` — Oriental dark teal mineral Xuan paper with authentic metallic gold-leaf flecks (`洒金黛青宣`).
3. **`VerletRope` & `RadialFanRig`**:
   - `VerletRope`: Position-based Verlet integration with `5` constraint iterations per step, gravity, wind, anchor updates, and `applyImpulse(px, py, radius, fx, fy)` for mouse/touch brushing.
   - `RadialFanRig` *(evolved in v1.1.0)*: 17-rib articulated Chinese folding fan rig with pleated Xuan-paper facet shading, normalized `(u, v)` coordinate projection `project(u, v, openProgress, sway)` for painting ink branches/blossoms onto folding sectors, and `getPivotPin()` for hanging tassels.
4. **`EllipticalRippleSystem`**:
   - 2.5D perspective puddle/tabletop water system (`aspectY ≈ 0.24–0.36`) spawning multi-ring expanding ripples and upward parabolic splash streaks on particle impact.
5. **`WaterWaveTypography` & `KineticTypography`**:
   - `WaterWaveTypography.drawRefractedText(...)`: Displaces individual glyphs radially when expanding elliptical ripples pass underneath.
   - `KineticTypography`: Gives each character spring-damper physics (`F = k(p0 - p) - c*v`) so falling petals/blossoms physically scatter and nudge floating poetry lines!
6. **`AudioEngine`**:
   - Built-in Web Audio synthesizer routed simultaneously to speakers AND `MediaStreamDestination` (with silent keep-alive carrier so `MediaRecorder` locks AAC audio from `t = 0.00s`).
   - Includes `playUmbrellaOpen()`, `playUmbrellaClose()`, `playFanUnfurl()`, `playWaterDrop()`, `playNote()` (`kalimba` / `guzheng`), and continuous filtered noise bed (`setAmbientBed('rain' | 'breeze', level)`).
7. **`HybridAssetManager` & `HDVideoExporter`**:
   - Supports user-uploaded `bg` texture, `fg` PNG/SVG subject, `sprite` custom falling particle image, and `audio` MP3/WAV track.
   - Records `1080×1440 @ 60fps` at `16 Mbps` H.264 + `192 kbps` AAC directly to `.mp4`.
