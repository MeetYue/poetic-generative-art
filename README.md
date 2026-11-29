# Poetic Generative Art (`poetic-generative-art`)

> 一个具备**自进化能力**的 Agent Skill，将 AI 编码助手变为 **3:4 竖版 (`1080 × 1440` @ 60fps)** 诗意生成艺术与创意编程工作室。零外部依赖、纯 HTML5 Canvas + Web Audio 合成、支持用户自定义素材混合与一键高清 MP4 导出。
>
> A **self-evolving Agent Skill** that turns AI coding agents into a **3:4 (`1080 × 1440` @ 60fps) Poetic Generative Art & Creative Coding Studio** — zero external dependencies, procedural paper/linen textures, real-time physics, synthesized Web Audio foley, hybrid user asset overlays, and 1-click HD MP4 export.

[![Skill Version](https://img.shields.io/badge/skill-v1.1.0-3b82f6.svg)](./evolution/evolution-registry.json)
[![Canvas Standard](https://img.shields.io/badge/canvas-1080×1440%20@%2060fps-10b981.svg)](#core-standards--核心标准)
[![Dependencies](https://img.shields.io/badge/dependencies-zero-f59e0b.svg)](./resources/primitives/core-primitives.js)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

---

## Highlights / 核心特性

- **Universal 3:4 Portrait Standard (`1080 × 1440` @ 60fps)**
  Every generated piece is simultaneously an interactive HTML5 Canvas artwork and a ready-to-publish vertical HD video (ideal for Xiaohongshu / Reels / Shorts).
- **5-Layer Tactile Rendering Pipeline (Zero "Digital Plastic" Look)**
  Offscreen-cached procedural substrates (Indigo Linen, Xuan Rice Paper, Klein Blue Canvas, Deep-Teal Gold-Flecked Paper `洒金黛青宣`), pre-baked luminous glow sprites (`lighter` blending), articulated vessels, kinetic/refracted poetry typography, and cinnabar seals (`朱砂闲章`).
- **Zero-Dependency Core Primitives (`resources/primitives/core-primitives.js`)**
  Built-in `SeededRNG`, `Noise2D` (FBM), `TextureGenerator`, `GlowSpriteCache`, `VerletRope`, `RadialFanRig` (17-rib articulated folding fan), `EllipticalRippleSystem`, `WaterWaveTypography`, `KineticTypography`, `CinnabarSeal`, `AudioEngine` (synthesized foley + pentatonic/guzheng/kalimba + rain/breeze bed), `HybridAssetManager`, and `HDVideoExporter`.
- **Hybrid Pure-Code + Custom Asset Studio Dock**
  Works 100% procedurally out of the box, while mounting a floating non-canvas Studio Dock so creators can live-import custom **Background Textures**, **Foreground PNG/SVG Illustrations**, **Custom Particle Sprites**, or **Custom Audio (MP3/WAV)**.
- **1-Click HD MP4 Export (`H.264 + AAC`)**
  Built-in `MediaRecorder` pipeline with Web Audio keep-alive carrier for frame-accurate 15s 3-act audio-visual MP4 capture directly in the browser.
- **Autonomous Self-Evolution Loop**
  New visual primitives, color palettes, and user aesthetic preferences discovered during projects are automatically distilled back into `core-primitives.js`, `evolution/evolution-registry.json`, and `evolution/user-preferences.md`.

---

## Included Interactive Examples / 内置交互示例

Open [`examples/index.html`](./examples/index.html) via any local static server (or directly in a modern Chromium/Edge/Chrome browser) to preview and export MP4:

| # | Artwork / 作品 | Theme & Primitives / 视觉与物理亮点 |
| :-: | :--- | :--- |
| 01 | **[《星雨蓝伞》Starry Rain Umbrella](./examples/01_replica_umbrella_starlight/index.html)** | Deep indigo woven linen, 9-rib articulated umbrella open/close rig, Verlet hanging star cords, 2.5D elliptical puddle ripples & splashes, ripple-refracted poetry |
| 02 | **[《黛青折扇·桂雨惊秋》Osmanthus Folding Fan](./examples/02_original_fan_osmanthus/index.html)** | Deep-teal gold-flecked Xuan paper (`洒金黛青宣`), 17-rib folding fan (`RadialFanRig`), 3-strand Verlet cinnabar silk tassel, falling golden osmanthus blossoms scattering spring-physics poetry (`KineticTypography`) |

---

## Installation / 安装方式

### For Antigravity (Global Skill)

Clone or copy this repository into your Antigravity global skills directory:

- **Windows (PowerShell)**:
  ```powershell
  git clone https://github.com/MeetYue/poetic-generative-art.git "$env:USERPROFILE\.gemini\config\skills\poetic-generative-art"
  ```
- **macOS / Linux**:
  ```bash
  git clone https://github.com/MeetYue/poetic-generative-art.git ~/.gemini/config/skills/poetic-generative-art
  ```

### For Other AI Coding Agents (Claude Code, Cursor, Codex, etc.)

Place the repository folder into your agent's skills directory (for example `.claude/skills/poetic-generative-art` or `.cursor/skills/poetic-generative-art`) so the agent discovers [`SKILL.md`](./SKILL.md).

---

## Quick Start / 快速上手

1. **Prompt your AI Agent** (once installed as a skill):
   > "Use `poetic-generative-art` to create a 3:4 celadon Xuan-paper lotus rain animation with ink ripples and a floating cinnabar seal."
   > "用 `poetic-generative-art` 创作一幅 3:4 竖版青瓷宣纸荷塘微雨动画，支持点击惊起水波与一键导出高清 MP4。"

2. **Scaffold a standalone project manually (Windows PowerShell)**:
   ```powershell
   .\scripts\init_project.ps1 -ArtworkSlug "03_celadon_lotus_rain"
   ```

3. **Preview the included examples locally**:
   ```bash
   python -m http.server 8080
   # Open http://localhost:8080/examples/
   ```

---

## Repository Structure / 目录结构

```text
poetic-generative-art/
├── SKILL.md                                # Skill specification & production workflow
├── README.md                               # Project documentation (EN / 中文)
├── LICENSE                                 # MIT License
├── evolution/
│   ├── evolution-registry.json             # Evolved primitives, palettes & version history
│   └── user-preferences.md                 # Persistent aesthetic & workflow memory
├── references/
│   ├── aesthetic-recipes.md                # 7 curated palettes, typography & seal rules
│   ├── physics-and-layers.md               # 5-layer pipeline & primitive API guide
│   └── self-evolution-protocol.md          # Autonomous learning & skill upgrade protocol
├── resources/
│   ├── primitives/
│   │   └── core-primitives.js              # Zero-dependency 3:4 rendering, physics, audio & MP4 engine
│   └── templates/
│       └── artwork-starter.html            # Minimal 3:4 interactive artwork starter
├── scripts/
│   ├── init_project.ps1                    # Project scaffolder & core library sync
│   └── evolve_skill.ps1                    # Syncs new primitives back to global skill & bumps version
└── examples/
    ├── index.html                          # 3:4 Gallery workbench
    ├── 01_replica_umbrella_starlight/      # Interactive demo 01
    └── 02_original_fan_osmanthus/          # Interactive demo 02
```

---

## Core Standards / 核心标准

1. **Resolution**: `1080 × 1440` internal `<canvas>` resolution (3:4 vertical), responsive CSS viewport fitting.
2. **Three-Act 15s Dramatic Timeline**:
   - `0.0s–1.5s` **Hook**: Crisp mechanical/organic reveal + Web Audio foley.
   - `1.5s–12.0s` **Flow**: Generative physics emergence + ambient rain/breeze bed + pentatonic notes.
   - `12.0s–15.0s` **Resolution**: Graceful closure for seamless looping.
3. **Interactive & Customizable**: Pointer brushing/tapping triggers physics & sound; Studio Dock supports custom image/audio injection and 1-click MP4 export.

---

## Contributing & License / 开源协议

Contributions of new procedural textures, physical vessel rigs, aesthetic palettes, and poetic examples are welcome!

Released under the [MIT License](./LICENSE).
