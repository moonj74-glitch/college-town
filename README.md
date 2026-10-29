# College Town v0.1 — Stage 1 feasibility

A small first-person Old Quad prototype. Built in ChatGPT/Codex from Jason's College Town planning v9 implementation brief. This is the feasibility scene, not the full first level.

## Run the source

Use Node.js 22.12+ (the build was run on Node 24.22.1).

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

The production files are in `dist/`. `base: './'` permits serving the directory at a nested path. If sustained frame times are high, the renderer lowers only the 3D resolution in bounded steps to 70%; DOM text stays at native resolution. All runtime assets are included; no external fonts, images, music, accounts, or API keys are needed. Do not launch by double-clicking index.html: ES modules require an HTTP server in normal browser configurations.

## Test the built-site ZIP on your own devices

Extract `College-Town-v0.1-built-site.zip`. It contains only `college-town-site/`, with index.html, bundled assets, and the runtime license notice.

On a computer with Python 3, run from the extracted ZIP's parent directory:

```sh
python3 -m http.server 8080 --bind 0.0.0.0 --directory college-town-site
```

On that computer open `http://localhost:8080`. For a phone on the same Wi-Fi, use `http://YOUR-COMPUTER-LAN-IP:8080`. Replace the placeholder with that computer's real local-network address. Network/firewall settings must permit access. This starts a local test server; this project has not been published or deployed. Stop it with Ctrl+C when finished.

Saves belong to a browser and origin. Changing the hostname, port, browser, or device does not move the save; export a backup and restore it in the other browser.

## Five-minute visit

1. Step into the quad. WASD walks; dragging looks; arrow keys look; Q/R turns 30 degrees. E interacts when a prompt appears. Escape pauses. Optional mouse lock is in the menu.
2. Look near the bench on the right for a rubber duck. Take it, then cross to the discovery shelf on the left and display it.
3. Talk with Gus in front of the Make Lab. The brief background conversation is available immediately.
4. At the lab bench, choose ink or water, spot the baseline, allow drying, dip the lower paper edge, and watch or reveal the result. Reset freely.
5. Open the menu to back up your progress or take the bus home. You can return immediately.

Touch: left stick walks, independent right-side scene dragging looks, context button interacts. Landscape is recommended. Menus scroll normally in either orientation. Head bob is off. Settings include sensitivity, field of view, invert-Y, snap turning, reduced motion, and text size.

## Save behavior

Dedicated database: `college-town-v01`, object store `progress`, key `save`. No other game's data is read or changed. The schema is defined by `Save` and `validate` in `src/state.ts`.

Writes are serialized; “Saved” means a write transaction completed. More recent changes remain unsaved until their own commit. Failed saves retain the live visit for export. JSON restore validates before showing a confirmation and commits before replacing live progress. Existing invalid/unreadable stored data stays untouched; a temporary session is clearly labeled. Confirmed restoration of a valid backup can recover it.

Browser data can be removed. Home-screen installation is not a permanent-save guarantee. Export backups periodically. Run one active tab per save; simultaneous editing in multiple tabs is not supported in this prototype.

## Tests and evidence

- `npm test`: 13 automated state/lab tests, including fake IndexedDB round trips and injected failures.
- `node tests/browser.mjs`: browser checks using Playwright and a temporary Vite server. Install its browser first with `npx playwright install chromium` in a normal development environment. Optional `CHROMIUM_EXECUTABLE` and JSON `CHROMIUM_ARGS` select an existing test browser.
- `node tests/performance.mjs`: starts a production preview and performs a five-minute scripted walking/turning/menu run. Run `npm run build` first.
- Actual execution results are recorded in `verification/` and summarized in `CLAUDE.md`.

The browser suite uses an isolated browser context and a development-only `?test=1` inspection interface for setup and injected failures. It exercises real browser input and UI; it is not physical-device testing. Production builds omit the inspection interface. No tests clear unrelated browser data.

## Source map

- `src/world.ts`: procedural 3D art, lighting, collision boundaries, interaction targets.
- `src/input.ts`: pointer lock, drag look, keyboard and independent touch pointers.
- `src/main.ts`: game flow, accessible DOM dialogs, lab SVG and interaction, backup UI.
- `src/lab.ts`: bounded experiment state machine.
- `src/state.ts`: save schema, collectible rules, IndexedDB, queued writes, restore.
- `src/style.css`: responsive interface and touch controls.
- `ASSET_LEDGER.md`: origin and rights records.
- `CLAUDE.md`: authoritative current status and deferred scope.

There was no repository attached to the build workspace. No repository, branch, commit, push, host, or deployment was created. A dedicated repository is still needed for ongoing development; the source ZIP is the recoverable project copy.
