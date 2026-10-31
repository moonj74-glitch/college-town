# College Town v0.2 — Level 1

A small first-person college town. Level 1 is a compact square with two interiors, three neighbors, six keepsakes to find, a room to decorate and an optional mystery. Nothing to pass, nowhere you have to be.

v0.1 (the Stage 1 feasibility scene) was built in ChatGPT/Codex and imported unchanged at commit `8db1870`. v0.2 builds Level 1 on top of it in Claude Code, following the "First level" plan recorded in `CLAUDE.md`.

## What's in Level 1

- **The Old Quad:** the Make Lab, Halvard Hall, the Beanery café, the Hollis statue, a notice board, the art club table, lawns, falling leaves, pigeons and the Night Bus stop. One golden-hour lighting condition.
- **Two interiors:** walk through the Make Lab door or up to Room 2B in Halvard Hall.
- **Three neighbors:** Gus Albright (materials scientist, in the Make Lab), Theo Park (art club president at the zine table) and Rosa Delgado (facilities electrician fixing a lamp). Each has background stories and one personal question they may politely decline.
- **Six findables, two rare:** the rubber duck, a brass bus token, a ginkgo leaf, a runaway chess pawn, a rare 1962 Hollis Society pin and a rare galaxy marble. None needs crouching or climbing. Display any one on the Found & Favored shelf; all of them show up on your room's shelves.
- **Room 2B:** six starter decorations to place on a 3×3 floor grid, rotate or put in storage (rugs can sit under other things). The mirror lets you change your look: skin tone, hair, hair color, sweater and glasses.
- **"The Goose That Wasn't"** (optional): a doodled label calls the statue's bird a goose. Look closely at the bird, get reference inks from Theo and an authorized sample from Rosa, compare them in the lab's Experiment 02, and hear Rosa's side. Ink chromatography can show the doodle is consistent with the communal pen, but it can't say who wrote it, and the game never blames anyone. Hints and a reveal are always available in the journal. Solving it earns a Blue Duck print for your room.
- **Make Lab experiments:** Experiment 01 (what's inside an ink?) is always open. Experiment 02 (same pen?) opens with the case samples.
- **Gentle sound:** footsteps, wind, birdsong and small UI sounds, all synthesized in the browser. Volume is in settings; 0 is silent.

## Controls

Desktop: WASD walk, drag to look, E interact, J journal, Escape menu. Arrow keys look; Q/R turn 30°. Mouse lock is optional in the menu.

Touch: the left stick walks, drag the scene to look, and the action button interacts. Landscape is recommended. Settings include field of view, look sensitivity, text size, sound volume, invert-Y, snap turning and reduced motion. Head bob is always off.

## Run the source

Use Node.js 22.12+.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open the address printed on **your computer**. In a remote container, its localhost address is not your phone's address.

```sh
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

The production files are in `dist/`. `base: './'` permits serving the directory at a nested path. All runtime assets are generated in code; no external fonts, images, audio, accounts or API keys are needed. Do not launch by double-clicking `index.html`: ES modules need an HTTP server in normal browser configurations.

## Test the built site on your own devices

Extract `College-Town-v0.2-built-site.zip`. It contains only `college-town-site/`.

On a computer with Python 3, run from the extracted ZIP's parent directory:

```sh
python3 -m http.server 8080 --bind 0.0.0.0 --directory college-town-site
```

On that computer open `http://localhost:8080`. For a phone on the same Wi-Fi, use `http://YOUR-COMPUTER-LAN-IP:8080`. Stop the server with Ctrl+C.

`netlify.toml` lets Netlify build the site from this repository (build command `npm run build`, publish directory `dist`). Nothing has been deployed. A drag-and-drop deploy of the extracted `college-town-site` folder also works.

Saves belong to a browser and origin. Changing the hostname, port, browser or device does not move the save; export a backup and restore it in the other browser.

## Save behavior

Dedicated database: `college-town-v01`, object store `progress`, key `save`. The name is unchanged from v0.1, so existing visits load. No other game's data is read or changed. The schema is `Save` and `validate` in `src/state.ts`. Version 2 adds the current area, sound volume, avatar, room layout, case notes and people met. Version 1 saves and backups are upgraded automatically: the duck, display choice, settings and position are kept.

Writes are serialized; "Saved" means a write transaction completed. Failed saves keep the live visit available for export. JSON restore validates before showing a confirmation and commits before replacing live progress. Existing unreadable stored data stays untouched; a temporary session is clearly labeled. Run one active tab per save.

Browser data can be removed, and home-screen installation is not a permanent-save guarantee. Export backups now and then.

## Tests and evidence

- `npm test`: 23 state, room, case and lab tests, including fake IndexedDB round trips, v1 migration and injected failures.
- `node tests/browser.mjs`: 19 browser checks using Playwright and a temporary Vite server. They cover movement and collision, every findable (reachable and in plain sight), doors, conversations and declines, the full case and the reveal path, room decorating (including never trapping the player), the avatar, save/reload, backup failure paths, v0.1 backup upgrade, pointer lock, Escape handling, and phone touch and layout. Install a browser first with `npx playwright install chromium`, or set `CHROMIUM_EXECUTABLE` (and optional JSON `CHROMIUM_ARGS`).
- `node tests/performance.mjs`: a five-minute scripted walk on the production preview. Run `npm run build` first.
- Results are recorded in `verification/` and summarized in `CLAUDE.md`.

The browser suite uses a development-only `?test=1` inspection interface for setup and injected failures. Production builds omit it.

## Source map

- `src/main.ts`: game flow, HUD, every dialog, lab SVGs, room planner, mirror, travel between areas.
- `src/areas.ts`: the quad, Make Lab and Room 2B: geometry, lights, collision, interaction targets, dynamic props.
- `src/world.ts`: renderer, outline effect, area switching, collision checks, interaction picking, adaptive resolution.
- `src/gfx.ts`: cel-shading gradient, material cache, canvas textures, geometry batching, signs, sky.
- `src/models.ts`: people, ducks, findables, decorations, trees, benches, lamps, planters.
- `src/content.ts`: areas, findables, decorations, avatar options, case flags, clues and hints.
- `src/dialogue.ts`: what Gus, Theo and Rosa say.
- `src/state.ts`: save schema v2, v1 migration, validation, IndexedDB, queued writes, restore.
- `src/lab.ts`: experiment state machine and band data.
- `src/portrait.ts`: avatar portrait SVG (dialogs and the room mirror).
- `src/audio.ts`: procedural sound.
- `src/input.ts`: pointer lock, drag look, keyboard and independent touch pointers.
- `src/style.css`: responsive interface and touch controls.
- `ASSET_LEDGER.md`: origin and rights records.
- `CLAUDE.md`: authoritative current status and deferred scope.
