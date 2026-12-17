# Lantern Night

A first-person browser stealth game. Explore the house and yard, distract the parents, solve puzzles and find one of four ways out. Open index.html in a WebGL-capable browser to play offline.

## Development

Use Node.js 22 or 24 and npm. From the repository root run

```sh
npm ci
node build.cjs
node test.cjs
```

The tests use Google Chrome. Set CHROME_BIN to a Chromium executable if needed. QUICK=1 runs the shorter test path.

Edit game.js for interactions, rules and parent behavior, world.js for the house, decor.js and motion.js for visuals and animation, desktop.js for minigames, and shell.html for the interface. Run the build after editing. Commit the regenerated index.html alongside the source so the downloadable game stays current.

## Controls

Use WASD to move, mouse to look, left click to interact, right click to climb through the open kitchen window, C to sneak, M for the map and Q for escape plans.

## Mobile

[Play on GitHub Pages](https://anshul2807.github.io/schoolboyrunaway/). Landscape gives a wider view. Drag the left joystick to move, push beyond the rim to run, and swipe the scene with another finger to look around. Aim the center dot and tap Use. At the kitchen window, tap Use to open it, then Climb. Tap the map to expand or shrink it. Plans pauses the game.

Run `node mobile-test.cjs` for touch emulation in Chromium. Set GAME_URL to the deployed URL to smoke-test its controls. GitHub Pages serves index.html from the root of main.

## Display and settings

Start or resume requests fullscreen by default. On phones the game requests landscape orientation and rotates the play area and touch input together when the browser remains in portrait. Browser controls may stay visible if native fullscreen is unavailable.

Open Settings on the title screen or from Plans during gameplay. Adjust music and sound effects separately, change swipe sensitivity from 25% to 200%, or turn fullscreen off. Preferences are saved in the current browser when local storage is available. Reset restores defaults.

## Parent routines and consequences

Mom and Dad schedule their own activities 60–120 seconds apart. A sighting triggers immediate pursuit. Breaking line of sight starts a 30-second search, and being seen again restarts pursuit. A parent who finds your desk empty during a homework check calls the other parent.

In Normal mode, each non-final catch assigns a random task. Follow the gold markers for three laps, collect six leaf piles with Use or a click, or complete twenty sit-ups with one action per repetition. Your items and clues carry over. Strict mode ends on the first catch. Practice allows free exploration.

## Escape journal and controls

Open Plans with Q or the Plans button. Expand a route for its checklist and
an optional hint, then pin one objective to the HUD. Read the desk drawer
note again in Plans. Restart asks before clearing a run. The game records
completed routes locally in this browser, independently of the current run.

Aim the center dot at a marker and look up or down to select it. Either
Shift key runs when Sneak is off. The wall safe and toolbox pause time.
The computer, drain and hatch puzzles leave the parents active.

## Regression checks

Use `QUICK=1 node test.cjs` to step gameplay directly, including all four
endings, interrupted microwave cycles, alarm expiry and targeting. Use
`QUICK=1 node mobile-test.cjs` for touch controls without 3D rasterization.
Omit QUICK for the normal rendering path. Set CHROME_BIN for both commands
if Chromium is installed under a different name.
