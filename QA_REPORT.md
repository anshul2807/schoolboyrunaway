# QA Report — Lantern Night

**Last Updated:** 2026-12-31 (Cycle 1 Complete)
**Baseline Commit:** `fd63cd1` (`origin/main`)
**Live URL:** https://anshul2807.github.io/schoolboyrunaway/

## Environment & Limitations
- **Test Host:** Headless Linux VM (CPU SwiftShader Vulkan 1.3.0 WebGL2; no hardware GPU).
- **Reference Images:** `~/Desktop/SchoolBoy Runaway Snapshots/` is not present on this remote VM; visual audit was performed directly against all captured in-game views (`01-title` through `12-roof`, before & after Cycle 1 fixes) and `VISUAL-QA.md`.
- **Cross-Browser Coverage:**
  - **Chromium (Chrome):** Full pass (`node test.cjs`, `QUICK=1 node test.cjs`, `QUICK=1 node mobile-test.cjs`, `qa_suite.cjs`).
  - **WebKit (`webkit-2388`):** Pass — loads, initializes WebGL2, enters gameplay with 0 page errors (re-verified post-Cycle 1).
  - **Firefox (`firefox-1572`):** Incompatible with `playwright-core` 1.66 protocol (`Execution context was destroyed` on navigation).

## Automated Regression Suite (Cycle 1)
| Suite | Command | Status | Notes |
| --- | --- | --- | --- |
| Build | `npm run build` | Pass | Single-file `index.html` (`1,637,957` bytes) |
| Desktop full | `node test.cjs` | Pass | `[47, 8, 'passed']`; full WebGL rendering + left/right click + 4 endings + chores + Cycle 1 regressions |
| Desktop quick | `QUICK=1 node test.cjs` | Pass | Fast simulation + Cycle 1 regressions (`BUG-006`, `BUG-007`, wall/door sight, 3 punishments) |
| Mobile quick | `QUICK=1 node mobile-test.cjs` | Pass | `320x568`, `844x390`, `568x320`, `375x667` touch & rotated landscape pass |
| Mobile full | `node mobile-test.cjs` | Timeout (>10m) | Timed out under CPU SwiftShader WebGL rasterization |

## Autonomous AI Validation (24 Seeded Simulations)
Simulated 24 deterministic PRNG seeds across Normal (`level=1`) and Strict (`level=2`) difficulties:
- **Independent parent schedules:** Mom intervals `60.06–119.84s`, Dad intervals `62.56–118.70s` (all within `[60, 120]s`).
- **Detection time:** `0.05s` (1 tick) when entering clear line-of-sight FOV (`24/24` seeds).
- **Wall & closed-door sight checks:** `0` wall sight violations, `0` closed-door sight violations (`24/24` seeds; also added to `test.cjs`).
- **Navigation failures:** `0` stuck navigation failures across 5,200 patrol ticks per seed (`24/24` seeds).
- **Search location distribution (24 `searchPlan` samples):**
  - `Wardrobe`: 23, `Backyard`: 12, `Bathroom`: 11, `Under bed`: 10, `Driveway`: 9, `Kitchen`: 9, `West yard`: 9, `Parents’ room`: 8, `Terrace`: 8, `Front yard`: 8, `Living room`: 7.
- **Parent coordination:** `24/24` homework empty-desk checks called partner; `0/24` non-homework chases called partner.
- **Punishment distribution (24 non-final catches):** `laps`: 6, `leaves`: 9, `situps`: 9 (verified all 3 in `test.cjs`).
- **Final capture game over:** `24/24` triggered `mode === 'end'`.
- **Search expiry observation:** `21/24` seeds cleared `mom.search` within `30.0s`; `3` seeds (`3, 6, 21`) had `Terrace` active when `forgetTimer` hit `0`, keeping `mom.search = []` (truthy) while descending the roof ladder (`BUG-008`).

## Mobile & Viewport Matrix (Portrait & Landscape)
All 14 viewport/orientation combinations tested with 0 console/page errors and 0 HUD element collisions or out-of-bounds elements:
- `320x568` (P, rotated=true), `568x320` (L)
- `375x667` (P, rotated=true), `667x375` (L)
- `390x844` (P, rotated=true), `844x390` (L)
- `412x915` (P, rotated=true), `915x412` (L)
- `768x1024` (P tablet touch, rotated=true), `1024x768` (L tablet touch)
- `768x1024` (P desktop), `1024x768` (L desktop), `1366x768` (L), `1920x1080` (L)

## Visual Audit Summary (Cycle 1 Before/After)
Inspected identical-camera captures across all rooms and yards:
- **Verified Fixed:**
  - `BUG-001`: Bed mattress/duvet z-fighting eliminated (`03-andrey-room`, `04-parents-room`).
  - `BUG-002`: Front-yard shrub flowers grounded on foliage (`11-frontyard-car`).
  - `BUG-003`: Window curtains clear window sills/frames without clipping (`03-andrey-room`, `04-parents-room`, `06-kitchen`).
  - `BUG-004`: Wainscot, baseboard, chair rail, and crown molding continue cleanly across window facades (`03-andrey-room`, `04-parents-room`, `06-kitchen`, `07-bathroom`, `08-pantry`).
- **Remaining Low-Priority Visual Item:** `BUG-005` (Central hall right wall mismatched Bathroom/Pantry colors) backlogged as `IMP-008` for Cycle 2.
