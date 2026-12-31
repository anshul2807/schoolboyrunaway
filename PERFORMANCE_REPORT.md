# Performance Report — Lantern Night

**Last Updated:** 2026-12-31 (Cycle 1 Complete)
**Hardware/Driver Note:** Remote Linux VM renders WebGL2 via CPU **ANGLE Vulkan SwiftShader (`0x0000C0DE`)** (no physical GPU). Software FPS values measure CPU software rasterization, while draw calls, unique geometries, heap usage, and 2D minimap CPU work measure real engine reductions. Reference Apple M1 hardware numbers from `VISUAL-QA.md`: `60.00 FPS`, p95 `17.7 ms`, max `17.8 ms` at 1920×1080.

## Baseline vs. Cycle 1 Comparison

### Real-Time Browser Metrics (Headless Chromium SwiftShader)
| Metric | Baseline (`fd63cd1`) | Cycle 1 | Delta |
| --- | ---: | ---: | ---: |
| Bundle size (`index.html`) | 1,633,116 B | 1,637,957 B | +4,841 B (+0.3%, BufferGeometryUtils) |
| Desktop `1920×1080` load time | 15,328 ms | 16,151 ms | ~equal (SwiftShader startup) |
| Desktop `1920×1080` frame time (play) | 5,466 ms (0.18 FPS) | 5,654 ms (0.18 FPS) | ~equal (fill-rate bound by SwiftShader 1080p) |
| Mobile `390×844` load time | 9,420 ms | 9,929 ms | ~equal |
| Mobile `390×844` avg FPS (SwiftShader) | 1.23 FPS (811.1 ms) | 1.24 FPS (808.3 ms) | +0.8% |
| Mobile `390×844` 1% low FPS (SwiftShader) | 1.07 FPS (933.3 ms) | 1.20 FPS (833.3 ms) | **+12.1%** |
| Mobile `390×844` JS heap used | 59.76 MB | 53.63 MB | **-6.13 MB (-10.3%)** |
| Desktop `1920×1080` JS heap used | 48.06 MB | 47.72 MB | -0.34 MB |

### Scene Complexity & Steady-State Draw Calls (`1280×720`)
*(Note: First-frame shadow-map bake adds ~199 calls on frame 1 only because `sun.shadow.autoUpdate = false`; table compares steady-state rooms & outdoor views.)*

| View | Baseline Calls | Cycle 1 Calls | Delta |
| --- | ---: | ---: | ---: |
| Kitchen (`06-kitchen`) | 236 | **76** | **-160 (-67.8%)** |
| Bathroom (`07-bathroom`) | 179 | **67** | **-112 (-62.6%)** |
| Pantry (`08-pantry`) | 244 | **98** | **-146 (-59.8%)** |
| Backyard (`10-backyard`) | 669 | **342** | **-327 (-48.9%)** |
| Roof (`12-roof`) | 454 | **259** | **-195 (-43.0%)** |
| Front yard (`11-frontyard-car`) | 761 | **550** | **-211 (-27.7%)** |
| Central hall (`09-central-hall`) | 561 | **491** | **-70 (-12.5%)** |
| Living room (`05-living-room`) | 427 | **403** | **-24 (-5.6%)** |
| **Unique GPU Geometries** | **617** | **301** | **-316 (-51.2%)** |

## Optimizations Implemented in Cycle 1
1. **`IMP-001` (Offscreen Minimap Background Cache):** Cached static yard, driveway, room rectangles, ~100 wall blocks, 13 room labels, and HUD header/footer text onto an offscreen 300×300 canvas (`drawMapBg`), eliminating ~120 canvas draws and 15 `fillText()` calls per `tick(dt)`.
2. **`IMP-002` (Geometry Merging & Instancing):**
   - Merged all 132 tree trunk/branch cylinders (`environment.js`) via `mergeGeometries` into 1 shadow-casting mesh (-131 draw calls, -131 geometries).
   - Instanced all static scene contact shadows (`decor.js`) into 1 `InstancedMesh` and shared unit plane/material across actors (-44 draw calls, -47 geometries/materials).
   - Routed static `round()` cylinders and 20 distant house `gableGeometry` meshes (`world.js`) through `shape()` -> `InstancedMesh` (-69 draw calls), and shared car wheel/light geometries and materials (-12 geometries, -14 materials).
3. **`IMP-003` (Bulb Material Churn Guard):** Cached active room light bitmask (`lastBulbMask`) in `frame()` so bulb material colors only update when light/power state changes.

## Remaining Performance Opportunities
- **`IMP-007` (Outdoor Foliage / Grass Culling & Indoor Occlusion):** ~108k outdoor leaf/grass triangles still submit to the vertex shader when inside closed rooms; room-aware visibility or merged foliage LOD can reduce triangle load significantly.
- **Unbatched Character/Door/Car Meshes:** `person()` (~80 meshes × 3 actors) and `car` rounded panels (`17` `RoundedBoxGeometry` meshes) remain individual draw calls when visible.
