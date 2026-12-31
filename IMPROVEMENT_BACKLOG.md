# Improvement Backlog — Lantern Night

## Completed Improvements
| ID | Category | Title | Status |
| --- | --- | --- | --- |
| IMP-001 | Perf | Cache static minimap background to offscreen canvas (`game.js`) | Done (Cycle 1) |
| IMP-002 | Perf | Merge tree branches (`environment.js`), instance static shadows (`decor.js`), batch `round()` cylinders & gables, share wheel/light assets (`world.js`) | Done (Cycle 1) |
| IMP-003 | Perf | Cache bulb state bitmask in `frame()` (`game.js`) | Done (Cycle 1) |
| IMP-004 | Visual | Fix bed mattress/blanket z-fighting (`BUG-001`), floating front-yard flowers (`BUG-002`), and curtain trim clipping (`BUG-003`) | Done (Cycle 1) |
| IMP-005 | Visual | Add window crown molding & under-window wainscot trim continuity (`BUG-004`) | Done (Cycle 1) |
| IMP-006 | Gameplay | Gate microwave cooking on `power` (`BUG-007`) and handle open chained-door interaction cleanly (`BUG-006`) | Done (Cycle 1) |

## Candidate Improvements (Prioritized)

| ID | Category | Title | UX | Visual | Gameplay | Effort | Perf Cost | Risk | Status |
| --- | --- | --- | ---: | ---: | ---: | --- | --- | --- | --- |
| IMP-007 | Perf | Hide outdoor grass/leaves/twigs when player camera is deep indoors away from windows or optimize foliage triangle count | 4 | 1 | 0 | Medium | High positive (cuts ~108k tris indoors) | Low-Med | Planned (Cycle 2) |
| IMP-008 | Visual | Unify Central hall right-wall interior trim/color without altering Bathroom/Pantry interiors (`BUG-005`) | 1 | 3 | 0 | Low | Negligible | Low | Planned (Cycle 2) |
| IMP-009 | Perf | Reuse placeholder color entries in `shape()` / `staticMaterials` to avoid ~2,400 startup `MeshStandardMaterial` allocations | 2 | 0 | 0 | Low | Positive (faster startup & lower peak heap) | Low | Planned (Cycle 2) |
| IMP-010 | UX | Show clear status hint when microwave pauses due to power cut (`Microwave paused • restore power`) | 3 | 0 | 2 | Low | Zero | Low | Planned (Cycle 2) |

## Major Feature Proposals (Require User Approval — Do Not Implement Unsolicited)
- **NEW-001:** Additional escape route or second-floor interior rooms (would alter core map layout and balance).
- **NEW-002:** Replacing WebGL2 / Three.js forward+postpipeline renderer.
