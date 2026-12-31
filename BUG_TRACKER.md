# Bug Tracker — Lantern Night

## Fixed in Cycle 1

### BUG-001 — Bed mattress and bedding z-fighting seam
- **Severity:** P2 (Medium — Visual artifact)
- **Description:** The blue blanket mesh and white mattress mesh shared coplanar outer faces along the exposed sides and foot of both beds, producing visible striped z-fighting artifacts.
- **Reproduction steps:** Launch game, enter Andrey's room (`03-andrey-room`) or Parents' room (`04-parents-room`), view the side edge of the bed.
- **Expected result:** Clean continuous bedding overhang over the mattress without flickering/striped edges.
- **Actual result:** White and blue stripes z-fought along the mattress/blanket seam (`world.js:116-118`).
- **Root cause:** `box(cream, x, .62, z, w, .2, d)` and `box(blue, ...)` had exact equal outer dimensions `w`/`d` with overlapping Y ranges.
- **Implemented fix:** Overhung the blue duvet slightly beyond the mattress (`+0.024m`) and adjusted thickness/height (`y=0.765, h=0.15`) in `world.js`.
- **Regression test:** Verified visually in after-captures `03-andrey-room.png` and `04-parents-room.png` (identical camera pose; zero z-fighting).
- **Verification status:** Fixed & Verified.
- **Associated Git commit:** Pending Cycle 1 commit.

### BUG-002 — Floating blossoms above front-yard shrubs
- **Severity:** P2 (Medium — Visual artifact / floating geometry)
- **Description:** Decorative yellow and peach flower spheres along the front-yard bushes floated in mid-air above the shrub base and foliage sprigs.
- **Reproduction steps:** View the front yard bushes from the driveway/front walkway (`11-frontyard-car`).
- **Expected result:** Flowers sit nested inside/on the bush foliage.
- **Actual result:** Flower spheres (`y = 0.53..0.71`) hovered above the shrubs (`world.js:369`).
- **Root cause:** Shrub mounds sit at `y = 0.23` (`ry = 0.28`) while flower spheres were placed at `y = 0.62 + 0.09*sin(...)`.
- **Implemented fix:** Lowered blossoms to `y = 0.34 + 0.09*|sin(...)|` and tightened horizontal scatter to `0.33m` / `z = 15.58 + 0.15*cos(...)` in `world.js`.
- **Regression test:** Verified visually in after-capture `11-frontyard-car.png` (identical camera pose; blossoms rest naturally on bushes).
- **Verification status:** Fixed & Verified.
- **Associated Git commit:** Pending Cycle 1 commit.

### BUG-003 — Curtain folds clip through window frame and sill
- **Severity:** P2 (Medium — Visual artifact / geometry clipping)
- **Description:** Animated window curtains clipped into the interior window casing/sill near the lower folds, creating small white rectangular artifacts.
- **Reproduction steps:** View Andrey's room (`03-andrey-room`) or Parents' room (`04-parents-room`) windows.
- **Expected result:** Curtains hang cleanly in front of the window frame without intersecting the trim.
- **Actual result:** White trim poked through the lower blue curtain folds (`environment.js:93-98`, `world.js:86-89`).
- **Root cause:** Curtain planes sat at `0.23m` from the wall (`±0.034` pleats + `±0.049` wind sway = `0.147m`), overlapping the `0.19m` deep sill/trim.
- **Implemented fix:** Shifted curtain rods and drapes inward to `0.265m` from walls and reduced inward pleat/sway amplitude (`0.022 + 0.032`) in `environment.js` and `world.js`.
- **Regression test:** Verified visually in `03-andrey-room.png`, `04-parents-room.png`, and `06-kitchen.png`.
- **Verification status:** Fixed & Verified.
- **Associated Git commit:** Pending Cycle 1 commit.

### BUG-004 — Missing crown molding and wainscot around window sections
- **Severity:** P3 (Low — Visual consistency)
- **Description:** `facade()` built wall header/apron boxes around windows without the `y=3.1` ceiling molding and lower wainscot paneling (`y=0..1.02`), leaving visible trim gaps above and below every window.
- **Reproduction steps:** Inspect any room with windows (`03-andrey-room`, `07-bathroom`, `08-pantry`).
- **Expected result:** Continuous ceiling molding and lower wall wainscot beneath windows.
- **Actual result:** Trim terminated abruptly at window edges (`world.js:45-55`).
- **Implemented fix:** Added instanced wainscot panel (`y=0.52`), baseboard (`y=0.09`), chair rail (`y=1.0`), and crown molding (`y=3.1`) inside `facade()` in `world.js`.
- **Regression test:** Verified visually in `03-andrey-room.png`, `04-parents-room.png`, `06-kitchen.png`, `07-bathroom.png`, and `08-pantry.png`.
- **Verification status:** Fixed & Verified.
- **Associated Git commit:** Pending Cycle 1 commit.

### BUG-006 — Parent opening chained exterior door shows wrong prompt when player clicks open door
- **Severity:** P2 (Medium — Gameplay / Interaction inconsistency)
- **Description:** When Mom opened the chained front door to water flowers or answer the doorbell, clicking the physically wide-open door from inside printed `"Chained shut by Dad — sneak out the kitchen window!"` instead of closing it.
- **Reproduction steps:** Open front door via `toggle(frontDoor, true, true)` while `frontDoor.chained === true`, stand inside (`room(p) <= 6`), and left-click the open door.
- **Expected result:** Clicking an already-open door closes it; clicking a closed chained door from inside shows the chained prompt.
- **Actual result:** `if (o.door.chained)` intercepted before checking `o.door.open` (`game.js:781-784`).
- **Implemented fix:** Gated the inside chained check on `!o.door.open` in `game.js`.
- **Regression test:** Added `'close open chained front door'` assertion in `test.cjs`.
- **Verification status:** Fixed & Verified.
- **Associated Git commit:** Pending Cycle 1 commit.

### BUG-007 — Microwave continues thawing after house power is cut
- **Severity:** P2 (Medium — Gameplay logic)
- **Description:** Starting the 4-second microwave cycle and cutting house power at the fuse box still completed thawing (`microwaveDone = true`).
- **Reproduction steps:** Place Frozen meat in microwave (`microwaveTimer = 4`), cut house power (`power = false`), wait 5 seconds.
- **Expected result:** Microwave pauses while `power === false` (glow dims) and resumes once power is restored.
- **Actual result:** `tick(dt)` decremented `microwaveTimer` regardless of `power` (`game.js:1137-1141`).
- **Implemented fix:** Gated `microwaveTimer` countdown on `power` and synced `microwaveGlow` color in `game.js`.
- **Regression test:** Added `'microwave paused without power'` and `'microwave resumes when power restored'` assertions in `test.cjs`.
- **Verification status:** Fixed & Verified.
- **Associated Git commit:** Pending Cycle 1 commit.

## Open & Tracked Bugs

### BUG-005 — Central hall wall displays mismatched room colors
- **Severity:** P3 (Low — Visual consistency)
- **Description:** Shared partition walls between the Central hall and Bathroom/Pantry expose baby-blue and dark-slate wall segments along the hallway's right wall (`09-central-hall`).
- **Verification status:** Open (Backlogged — `IMP-008`).

### BUG-008 — Terrace search keeps `a.search` non-null while climbing down after 30s expiry
- **Severity:** P3 (Low — AI state edge case)
- **Description:** When a parent's 30s search timer expires while on the roof (`a.roof` active), `terrace()` sets `a.search = []` and `a.reason = 'Returning home'` until ladder descent finishes (`~6-8s`), leaving `a.search` truthy (`[]`) instead of `null` during descent.
- **Verification status:** Open (HUD displays `'Returning home'` cleanly; low priority).

### BUG-009 — Preinstalled Firefox binary incompatible with playwright-core 1.66
- **Severity:** P3 (Low — Test environment)
- **Description:** `/opt/ms-playwright/firefox-1572` throws `Execution context was destroyed` during navigation under `playwright-core` 1.66.
- **Verification status:** Environmental.
