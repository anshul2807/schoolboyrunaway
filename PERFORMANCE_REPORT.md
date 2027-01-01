# Performance Report — Lantern Night

**Last Updated:** 2027-01-01 (Cycle 2 Complete)
**Hardware/Driver Note:** Remote Linux VM renders WebGL2 via CPU **ANGLE Vulkan SwiftShader (`0x0000C0DE`)** (no physical GPU).

## Cycle 1 vs. Cycle 2 Comparison
| Metric | Cycle 1 (`311333e`) | Cycle 2 | Delta |
| --- | ---: | ---: | ---: |
| Bundle size (`index.html`) | 1,637,957 B | 1,643,910 B | +5,953 B (+0.36%) |
| Desktop `1920×1080` JS heap used | 47.72 MB | 47.49 MB | -0.23 MB |
| Mobile `390×844` avg FPS (SwiftShader) | 1.24 FPS (808.3 ms) | 0.99 FPS (1,005.5 ms) | -20% (extra room textures/curtains) |
| Mobile `390×844` JS heap used | 53.63 MB | 56.66 MB | +3.03 MB |
| Unique GPU Geometries (`1280×720`) | 301 | **295** | **-6** (shared `drapeGeo`) |
| Kitchen steady-state calls | 76 | 76 | 0 |
| Bathroom steady-state calls | 67 | 68 | +1 |
| Pantry steady-state calls | 98 | 98 | 0 |
| Front yard steady-state calls | 550 | **539** | **-11** |
