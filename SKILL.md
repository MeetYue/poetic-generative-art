---
name: poetic-generative-art
description: >-
  Create, interactive-preview, and export 3:4 (1080x1440) poetic generative art
  and creative coding animations (inspired by poetic new-media illustration and
  Eastern ink aesthetics), combining procedural paper/linen textures, physics
  simulations, hybrid user illustrations, 3-act foley/music timelines, and
  1-click HD MP4 export, while continuously self-evolving new primitives,
  palettes, and user preferences from live projects. Activate whenever the user
  wants to create generative art videos, interactive poetic web sketches,
  vertical 3:4 healing/art animations, analyze visual style references, or
  evolve creative coding assets.
---

# Poetic Generative Art Studio Skill (Self-Evolving)

This global skill turns Antigravity into an autonomous, self-upgrading **Poetic Generative Art & Creative Coding Studio**. Every artwork is simultaneously an **interactive HTML5 Canvas artwork** and a **ready-to-publish 3:4 (`1080 × 1440` @ 60fps) HD MP4 video**.

## 1. Core Invariants (Non-Negotiable Standards)

1. **Universal 3:4 Aspect Ratio (`1080 × 1440 px`)**:
   - Every canvas must render at internal resolution `width = 1080`, `height = 1440` (CSS responsive scaling to fit viewport without stretching).
2. **Static = Poster, Motion = Restraint**:
   - Any paused frame must stand alone as a gallery-grade poster (generous negative space, tactile grain, micro-typography or cinnabar seal).
   - Limit each piece to **1 primary static/articulated vessel** + **1–2 procedural particle/growth systems**. Never overcrowd.
3. **5-Layer Onion Rendering Pipeline (Zero Digital Plastic Look)**:
   - `L0`: Offscreen cached tactile substrate (Indigo Linen, Xuan Rice Paper, Klein Blue Canvas, Celadon Silk, Deep Teal Gold-Flecked Paper) + optional user BG image.
   - `L1`: Sub-surface backdrop washes, subtle shadows, water/puddle zone.
   - `L2`: Rear procedural motion layer (branches behind blinds, soft-body cords behind canopy, distant falling elements).
   - `L3`: Primary illustrated vessel / foreground mask / custom user PNG-SVG + refracted or kinetic poetic typography + seal.
   - `L4`: Foreground Z-breakthrough highlights (`lighter` / `screen` luminous stars, blossoms, surface splashes) + subtle paper-tooth finish.
4. **Hybrid Pure-Code + User Image Support**:
   - Generate 100% by code out of the box, AND always mount `HybridAssetManager` via `PoeticArt.mountStudioDock(...)` so the user can live-import custom **Background Texture**, **Foreground Illustration (PNG/SVG)**, **Custom Particle Sprite**, or **Custom Audio (MP3/WAV)** at any time.
5. **15s Three-Act Dramatic Timeline + 1-Click HD MP4 Export**:
   - **Act 1 (`0.0s–1.5s` Hook)**: Crisp mechanical/organic trigger + synchronized Web Audio foley (`playUmbrellaOpen`, `playFanUnfurl`, `playBranchBurst`, etc.).
   - **Act 2 (`1.5s–12.0s` Flow)**: Full generative physics emergence + ambient rain/breeze bed + pentatonic/kalimba/guzheng notes.
   - **Act 3 (`12.0s–15.0s` Resolution/Loop)**: Graceful closure (umbrella/fan folds or storm subsides into gentle shimmer) for seamless replay.
   - Always expose the floating non-canvas Studio Dock (`⬇ 导出高清 MP4` at `1080×1440` 60fps H.264/AAC).

---

## 2. Standard Production Workflow

Before starting an artwork, read ONLY the reference files you need:
- Palettes, typography & seals: [aesthetic-recipes.md](./references/aesthetic-recipes.md)
- Physics modules & 5-layer architecture: [physics-and-layers.md](./references/physics-and-layers.md)
- Autonomous learning & upgrade rules: [self-evolution-protocol.md](./references/self-evolution-protocol.md)
- Live evolution history & user taste memory: [evolution-registry.json](./evolution/evolution-registry.json) and [user-preferences.md](./evolution/user-preferences.md)

### Execution Steps
1. **Check Evolution Memory First**: Read [user-preferences.md](./evolution/user-preferences.md) and scan `primitives` / `recipes` in [evolution-registry.json](./evolution/evolution-registry.json) so you reuse evolved assets and honor the user's latest preferences.
2. **Initialize / Sync Project Workspace**:
   - Run [init_project.ps1](./scripts/init_project.ps1) to scaffold a new artwork directory and sync the latest [core-primitives.js](./resources/primitives/core-primitives.js) into `<workspace>/lib/core-primitives.js`.
3. **Compose Scene & Physics**:
   - Assemble offscreen textures, articulated vessel geometry, physics primitives (`VerletRope`, `EllipticalRippleSystem`, `WaterWaveTypography`, `ProceduralBranch`, `RadialFanRig`, etc.), mouse/pointer interaction, and 3-act audio triggers.
4. **Verify Visually & Technically**:
   - Open in browser, verify `canvas.width === 1080 && canvas.height === 1440`, zero console errors, interactive pointer response, and MP4 codec readiness via `window.__POETIC_STUDIO__`.
5. **Trigger Stage 4 Self-Evolution (Mandatory Whenever New Patterns Emerge)**:
   - Whenever you (a) dissect a new reference video/image, (b) invent a reusable visual/physics/audio primitive during an original creation, or (c) receive aesthetic tuning/corrections from the user, **immediately evolve this skill** following [self-evolution-protocol.md](./references/self-evolution-protocol.md) and run [evolve_skill.ps1](./scripts/evolve_skill.ps1).
