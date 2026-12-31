# Lantern Night visual review

All 21 supplied snapshots informed the palette, daylight, furniture and yard treatment. The photos stay local. The goal was warm cream interiors, oak flooring, blue bathroom tile, a sunlit mustard rug, a red sofa and a pale clapboard exterior under a bright sky.

| Render | Mean FPS | 95th percentile frame time | Observations and corrections |
| --- | ---: | ---: | --- |
| Original | 56.84 | 17.6 ms | Flat surfaces, orange lighting and repeated cloud shapes motivated the lighting and surface work. |
| Lighting | 60.00 | 17.6 ms | Replaced cloud blobs, reduced sky clipping and bulb saturation, redirected sunlight through the windows, and isolated room bounce to prevent abrupt lighting changes in doorways. |
| Materials and set dressing | 60.01 | 17.6 ms | Reduced repeating wood and plaid patterns. Corrected fabric shading on the vase and tail lights, chair posts through the tabletop, feet above floors, hair across eyes and limb seams. Moved the calendar off glass onto the adjacent kitchen wall. Refined boxy car geometry and kept the counter clear of the window route. |
| Camera | 60.00 | 17.2 ms | Adjusted exposure and sky contrast, reduced gradient banding with grain and softened jagged edges with desktop multisampling. Limited reflections to polished floor areas. |
| Motion and final | 60.00 | 17.7 ms | Closed neighboring roof gaps, attached foliage to branches, added curtain supports and covered a visible knee seam. Added dust, wind movement, curtain movement and ripples. |

## Test conditions

Chromium on Apple M1 using ANGLE Metal at 1920 × 1080. Practice mode, 32 warm-up frames, then scripted pans timed with requestAnimationFrame. The original and first three passes sampled 180 frames each across four views. The final run sampled 720 frames across eight views in 12 seconds. Its 99th percentile was 17.7 ms and its longest frame took 17.8 ms. Some frames exceeded the 16.67 ms budget. These measurements do not establish sustained performance on other hardware or phones.

Each pass has eight full-resolution JPEGs and a separate three-second 720p camera sweep rendered at 20 fps. Capture was excluded from timing. The clips show motion and are unsuitable for measuring live frame rate.

## Repeat the final test

Run `npm ci` and `node visual-test.cjs` with Chrome installed. Set CHROME_BIN for a different Chromium executable, METAL=1 for the tested Apple GPU path and FFMPEG_BIN to an FFmpeg executable for optional clip and contact sheet output. Results go in visual-review/.

## Scope

The daylight environment is a generated HDR sky. Depth haze and approximate room bounce provide atmosphere. Sun shadows are static. Screen-space reflections cannot show off-camera surfaces. Touch devices skip the expensive desktop occlusion and reflection passes. Devices without floating-point render targets use direct tone mapping. Characters, plumbing and some furniture remain stylized. Major opaque surfaces use scanned texture sets, with procedural or simpler materials for smaller props, glass and UI. The dry yard follows the supplied daylight references.

## Materials

The bundled 512-pixel textures are reduced versions of [Poly Haven CC0 assets](https://polyhaven.com/license). Each set includes color, OpenGL normal and packed occlusion, roughness and metalness.

[Wood floor](https://polyhaven.com/a/wooden_floor_02) · [Plaster](https://polyhaven.com/a/painted_plaster_wall) · [Pavers](https://polyhaven.com/a/stone_pavers) · [Grass](https://polyhaven.com/a/grass_path_2) · [Wool](https://polyhaven.com/a/wool_boucle) · [Planks](https://polyhaven.com/a/weathered_brown_planks)
