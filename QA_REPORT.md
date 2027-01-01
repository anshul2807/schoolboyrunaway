# QA Report — Lantern Night

**Last Updated:** 2027-01-01 (Cycle 2 Complete)
**Previous Commit:** `311333e` (`origin/main`)
**Live URL:** https://anshul2807.github.io/schoolboyrunaway/

## Automated Regression Suite (Cycle 2)
| Suite | Command | Status | Notes |
| --- | --- | --- | --- |
| Build | `npm run build` | Pass | Single-file `index.html` (`1,643,910` bytes) |
| Desktop full | `node test.cjs` | Pass | `[47, 8, 'passed']`; full WebGL rendering + left/right click + 4 endings + chores + Cycle 1 regressions |
| Desktop quick | `QUICK=1 node test.cjs` | Pass | Fast simulation & reachability across all 47 objects and 8 doors |
| Mobile quick | `QUICK=1 node mobile-test.cjs` | Pass | `320x568`, `844x390`, `568x320`, `375x667` touch & rotated landscape pass |
| Cross-browser | Chromium + WebKit (`webkit-2388`) | Pass | 0 console errors, 0 page errors |

## Visual Audit Summary (Cycle 2 — Andrey's Room Fidelity Upgrade)
Inspected 6 targeted room/UI captures (`01-title`, `03-bed-wardrobe-open`, `04-desk-and-door`, `05-desk-closeup`, `06-bed-nightstand`, `07-parents-room-check`, `08-pc-ui`) against all 15 user-supplied reference snapshots:
- **Wallpaper & Trim:** Soft sage-cream vertical-striped wallpaper and light cream baseboards applied cleanly to Andrey's room interior walls only (`07-parents-room-check` confirms zero bleed into adjacent rooms).
- **Windows & Curtains:** Full-length (`2.74m`) blue-grey vertically-striped curtains installed on both windows in Andrey's room, clearing sills/frames and desk/shelves cleanly.
- **Bed & Nightstand:** Light oak headboard/footboard/frame, off-white fitted sheet & pillow, striped blue-grey/cream duvet with folded cuff, and oak nightstand beside the bed with top drawer, silver bar handle, open lower cubby with green book & glass bulb, and red-capped bottle on top.
- **Wardrobe:** Light oak cabinet with dual upper doors (vertical silver handles), dual lower drawers (horizontal silver handles), hanging clothes rod with coat hangers & shirts, and folded clothes on shelf.
- **L-Desk, Shelves & Props:** Light oak L-shaped corner desk with desk chair, green trash bin, black articulated desk lamp, yellow pencil cup with colored pencils, stacked textbooks, green notebook, yellow ruler, open lined study notebook, dual speakers, keyboard/mouse/mousepad, PC tower & wall outlet, red backpack, 3 coat hooks clear of light switch/door frame, and compartmentalized cubby shelves with 3 framed certificates, potted cactus, photo frame, 3×3 Rubik's cube, and books.
- **Desktop OS & Monitor:** Monitor displays teal-blue OS desktop (`Menu Start`, `18.05.2015`, app icons); `#pcbox` modal styled in matching teal-blue OS palette with taskbar while preserving all interactive IDs.
