# Changelog — Lantern Night

## [Cycle 2] — 2027-01-01
### Added & Improved
- **Andrey's Room Reference Fidelity (`world.js`, `environment.js`, `shell.html`):**
  - Added full-height sage-cream vertically-striped wallpaper and light cream baseboards inside Andrey's room without affecting adjacent rooms.
  - Upgraded curtains to full-length (`2.74 m`) blue-grey vertically-striped fabric sharing one `PlaneGeometry` and added matching curtains/rod to Andrey's west window.
  - Rebuilt Andrey's bed in light oak with a striped blue-grey/cream woven duvet, folded cuff, and pillow; added light-oak nightstand beside the bed with top drawer, open lower cubby (book & bulb), and red-capped bottle.
  - Upgraded Andrey's wardrobe to light oak with upper doors (vertical silver handles), dual lower drawers (horizontal silver handles), hanging rod with coat hangers/shirts, and folded shelf clothes.
  - Rebuilt the L-shaped light-oak corner desk with desk chair, green trash bin, articulated black desk lamp, yellow pencil cup, stacked textbooks, green notebook, yellow ruler, open lined study notebook, dual speakers, keyboard/mouse/mousepad, PC tower & wall outlet, red backpack, and 3 wall coat hooks.
  - Upgraded the upper shelving to a compartmentalized oak cubby unit holding 3 framed certificates, potted cactus, photo frame, colorful 3×3 Rubik's cube, and books.
  - Updated monitor screen texture and `#pcbox` modal styling to match the teal-blue retro OS desktop with `Menu Start` and `18.05.2015` taskbar.
  - Added inline SVG favicon in `shell.html` to eliminate `/favicon.ico` 404 console errors on GitHub Pages.

## [Cycle 1] — 2026-12-31 (`311333e`)
- Fixed bed z-fighting (`BUG-001`), floating front-yard flowers (`BUG-002`), curtain trim clipping (`BUG-003`), window trim continuity (`BUG-004`), open chained door interaction (`BUG-006`), and microwave power gating (`BUG-007`).
- Merged tree branches, instanced static shadows, batched static `round()` cylinders and house gables, cached minimap background, and cached bulb bitmask (`IMP-001`–`IMP-003`).
