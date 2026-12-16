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
