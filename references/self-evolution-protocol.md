# Autonomous Self-Evolution Protocol (实时项目自进化协议)

This skill is a **living system**, not a static template. Whenever you use this skill in a user project, you must actively upgrade the global skill whenever new knowledge, primitives, palettes, or user preferences emerge.

## 1. Three Triggers for Immediate Skill Upgrade

### Trigger A: Learning from New Reference Media
When the user provides a new reference video, GIF, or illustration:
1. Analyze its **3:4 composition**, **substrate & color palette**, **primary vessel mechanics**, **particle/growth physics**, and **0.0s audio-visual hook**.
2. Append the extracted palette and layout recipe to [aesthetic-recipes.md](./aesthetic-recipes.md).
3. If it contains a motion pattern not yet in `core-primitives.js`, implement it as a clean, parameterized class/helper in `core-primitives.js`.

### Trigger B: Extracting New Primitives from Original Creations
Whenever creating an original artwork introduces a generalizable mechanism (e.g., an articulated folding fan rig, multi-strand silk tassel, recursive ink branch, koi swimming spine, bamboo cantilever):
1. Refactor the mechanism so it is reusable (configurable coordinates, colors, counts) inside `<workspace>/lib/core-primitives.js`.
2. Run `scripts/evolve_skill.ps1` to sync `<workspace>/lib/core-primitives.js` back into the global skill (`~/.gemini/config/skills/poetic-generative-art/resources/primitives/core-primitives.js`), bump the version in `evolution/evolution-registry.json`, and record the newly learned primitive.

### Trigger C: Remembering User Aesthetic Feedback
Whenever the user expresses a preference or correction (e.g., "I prefer slower petals", "more negative space at the top", "warmer paper tone", "less glow"):
1. Immediately append a concise, actionable rule to `evolution/user-preferences.md` with the date and context.
2. Every future invocation of this skill reads `evolution/user-preferences.md` in Step 1 so the user never has to repeat a correction twice.

## 2. Backward Compatibility Rule
- Never remove or break existing public classes/methods on `window.PoeticArt` (`SeededRNG`, `Noise2D`, `Easing`, `TextureGenerator`, `GlowSpriteCache`, `EllipticalRippleSystem`, `WaterWaveTypography`, `KineticTypography`, `VerletRope`, `AudioEngine`, `HybridAssetManager`, `HDVideoExporter`, `mountStudioDock`).
- Only **add** new methods, optional parameters with sensible defaults, or new primitive classes, then increment `PoeticArt.VERSION`.
