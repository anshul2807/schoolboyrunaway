# Changelog — Lantern Night

## [Cycle 1] — 2026-12-31
### Fixed
- **Bed Z-Fighting (`BUG-001`):** Overhung bed blankets slightly beyond mattress bounds in `world.js` to eliminate coplanar face flickering in Andrey's room and Parents' room.
- **Floating Front-Yard Flowers (`BUG-002`):** Lowered blossom spheres onto shrub foliage in `world.js`.
- **Curtain Window Clipping (`BUG-003`):** Adjusted curtain anchors inward to `0.265m` and tuned sway amplitude in `environment.js` and `world.js` so curtains clear window sills/frames.
- **Window Trim Continuity (`BUG-004`):** Added matching wainscot, baseboard, chair rail, and crown molding to window facade segments in `world.js`.
- **Open Chained Door Handling (`BUG-006`):** Allowed closing an already-open chained exterior door from inside without displaying the closed-door prompt in `game.js`.
- **Microwave Power Gating (`BUG-007`):** Paused microwave countdown when house power is off and synced glow indicator in `game.js`.

### Performance
- **Draw Calls & Geometries (`IMP-001`, `IMP-002`, `IMP-003`):**
  - Merged 132 tree trunk/branch cylinders into a single mesh (`environment.js`).
  - Instanced ~45 static world contact shadows and shared actor shadow geometry/material (`decor.js`).
  - Batched static `round()` cylinders and 20 neighbor house gables into `InstancedMesh`, and shared car wheel/light geometries and materials (`world.js`).
  - Cached the static 300×300 minimap background layer onto an offscreen canvas (`game.js`).
  - Cached active light bitmask in `frame()` to skip redundant per-frame bulb color writes (`game.js`).
  - Result: Unique GPU geometries reduced by **51.2%** (`617 → 301`), steady-state room draw calls reduced by **43–68%** (e.g., Kitchen `236 → 76`, Bathroom `179 → 67`, Backyard `669 → 342`), mobile heap reduced by **10.3%** (`59.76 MB → 53.63 MB`), and mobile 1% low FPS improved **+12.1%** on SwiftShader.

### Tests
- Added regression checks in `test.cjs` for open chained door closing, microwave power pause/resume, wall & closed-door line-of-sight blocking, and random punishment assignment across all 3 chore types.

## [Baseline] — 2026-12-31
- Initial baseline audit across codebase, 24 seeded AI simulations, exploratory probes, 14 viewport/orientation combinations, Chromium/WebKit verification, 12 visual captures, and SwiftShader performance measurements (`fd63cd1`).
