# College Town v0.1 — Stage 1 feasibility

This file is the current project status source of truth. Implementation performed in ChatGPT/Codex from Jason's explicit College Town planning v9 build brief. The project is independent of Riff City and all other games.

## Provenance

v0.1 built in ChatGPT/Codex October 28, 2026; imported unchanged.

- Source: `College-Town-v0.1-source.zip` (25 files), SHA-256 `51404b3ae05f2c0664a918e311b9b5493989d4f578f38de98f3c68c72ce7ad2d`.
- Imported by Claude Code on 2026-10-29 as commit `8db187040a954fe0ac2b8b4e2ccc7106e98d1800` on branch `stage1-prototype`. The imported tree is byte-identical to the ZIP contents. That commit is the v0.1 baseline.
- The `v0.1` tag must point to that commit. Claude Code created it but could not push it: the cloud session's git proxy allows branch pushes only. Until someone creates `v0.1` on GitHub against `8db1870`, the commit hash is the baseline reference.
- Everything after the baseline commit is a separate, later change.

## Built

- First-person, collidable Old Quad with original toon-style Make Lab facade, professor-and-bird statue, Gus Albright, bus marker, lab bench, one rubber duck, and one display shelf.
- Keyboard walking/turning, optional pointer lock, drag look, simultaneous touch move/look, context interaction, deliberate menu resume and input clearing.
- Brief optional Gus conversation; collectible ownership and display; unrestricted return to title and town.
- Two-sample authored chromatography activity, drying step, baseline above water, animated solvent front, immediate-result/reduced-motion choice, patterned/text-labeled ink bands, reference blank, reset.
- Comfort settings and responsive DOM dialogs. Static shadow updates and bounded adaptive 3D resolution (100%, 85%, 70%) reduce rendering cost while keeping DOM text sharp.
- Dedicated IndexedDB ownership, serialized save commits, revision-aware status, failure banner, versioned export, validated/confirmed atomic restore, preservation of unreadable existing saves.

## Workspace / repository

Build path: `/workspace/scratch/9bfdb26a959d/college-town`.
No repository was attached. No repository was created; no branch, commit hash, push, or deployment exists. A dedicated College Town repository is still needed. Source ZIP is the recovery artifact. Do not infer that `moonj74-glitch/college-town` exists.

**Update 2026-10-29 (Claude Code):** The paragraph above records the Codex build workspace and is kept as written. Jason has since created the dedicated private repository `moonj74-glitch/college-town`. Work happens on `stage1-prototype`, the only branch; there is no `main`. No deployment, hosted preview or Netlify site exists.

## Verification — previously reported by ChatGPT/Codex (2026-10-28)

- **Automated state/lab tests:** 13/13 PASS, Vitest 3.2.7. Includes fake IndexedDB transactions and injected failure cases. See `verification/unit-tests.txt`.
- **Automated browser:** 10/10 checks PASS (behavioral suite before the final render-resolution-only optimization; final production run checks the optimized renderer) on headless Linux Chromium 153.0.8010.0. Checks real UI interactions with development-only setup/failure hooks. Includes actual pointer lock and release, injected refusal, movement and statue collision, collection/display/reload, lab, failed save/import, export, recovery after simulated loss, and blur handling. See `verification/browser-results.json`.
- **Viewport/touch emulation:** 390×844 portrait and 844×390 landscape; simultaneous two-pointer move/look, cancellation, scrolling/overflow checks. PASS within the automated browser suite. Not actual iPhone/Android evidence.
- **Production build/type check:** PASS on Node 24.22.1. Vite reports the >500 kB JS chunk advisory; it is not a build failure.
- **Performance:** See the measured production report in `verification/performance.json` and its appended summary below.
- **Physical device:** NOT TESTED on all desktop, phone, and tablet hardware.
- **Human playtest / motion comfort / enjoyment / learning:** NOT TESTED.
- **Safari / Firefox:** NOT TESTED.
- **Long-term retention / actual quota exhaustion:** NOT TESTED. Injected failures and fake IndexedDB checks are not substitutes.

## Verification — newly executed by Claude Code (2026-10-29)

Run on the unchanged `v0.1` source in a Linux cloud container (4 CPUs), Node 22.22.0, npm 10.9.4. These are separate runs; they do not replace the Codex results above.

- **Locked install (`npm ci`):** PASS. Installed versions match `verification/dependencies.json`: three 0.186.1, @types/three 0.183.1, typescript 5.9.3, vite 7.3.7, vitest 3.2.7, fake-indexeddb 6.2.6, @playwright/test 1.64.1.
- **`npm audit`:** 3 advisories (2 critical in `tinypool`, 1 moderate in `@vitest/mocker`). Both come in through the Vitest test runner and are not part of the built site. Nothing was changed; the offered fix is a breaking Vitest 5 upgrade.
- **Type check (`tsc --noEmit`):** PASS.
- **Automated state/lab tests (`npm test`):** 13/13 PASS, Vitest 3.2.7.
- **Production build (`npm run build`):** PASS. The output matches the Codex build exactly: `assets/index-B__DBHN2.js` (559.87 kB; gzip 144.96 kB) and `assets/index-j09CvztZ.css` (7.71 kB). The >500 kB chunk advisory still appears; it is not a failure.
- **Automated browser suite (`node tests/browser.mjs`):** 10/10 PASS, no page errors, headless Linux Chromium 153.0.8010.12 (SwiftShader software rendering). The phone checks are viewport/touch emulation, not device evidence.
- **Performance (`node tests/performance.mjs`):** headless Chromium 153.0.8010.12 with SwiftShader, 1280×720. The adaptive renderer settled at 896×503. 302.4 s, 58 rounds, average 17.32 fps, median frame 33.4 ms, p95 150 ms, p99 183.3 ms, max 250 ms, 728 frames above 100 ms. 0 page errors; test hooks absent. This is slower than the Codex run (35.29 fps) on a different software-rendering machine. Neither number says anything about real GPU hardware.
- **Packaged built site:** `College-Town-v0.1-built-site.zip` (`college-town-site/` only) was extracted and served with `python3 -m http.server`. In headless Chromium, the title screen loaded, "Step into the quad" entered the scene, walking worked and the status showed "Saved." No page errors, no failed asset requests and no test hooks. The browser's automatic `/favicon.ico` request returns 404 because the site has no favicon; this is cosmetic.
- **Firefox:** NOT TESTED. The cloud environment's network policy blocked the Playwright Firefox download (`playwright.download.prss.microsoft.com`) and Mozilla's download hosts. Jason's own Firefox will be the first Firefox run.
- **Safari, physical devices, human playtest:** NOT TESTED.

## Known limits

- Procedural feasibility art is not the final illustrated art pass. The reference image was absent; only its written description was available.
- The prototype is silent. No crowds, avatar creation, finished interiors, full mystery, or module integration.
- Only one active tab per save is supported. Cross-tab conflict resolution is deferred.
- Browser data can be evicted. Export backups. Home-screen install is not a permanence guarantee.
- No phone-accessible hosted preview was created. The built-site ZIP requires serving over HTTP; see README for local desktop/LAN instructions.
- No target-device performance or comfort claim is established by headless automation.

## Later — do not implement without a scoped next task

First level: compact square, personal room and Make Lab interiors, three speaking NPCs, six findables including two rare items, six immediate starter decorations, one optional mystery, one lighting condition, simple placement/rotation, modest avatar customization.

Characters: Gus Albright, materials scientist who changed academic direction; Theo Park, art-club president/zine maker/community-college transfer with part-time work; Rosa Delgado, facilities electrician/birdwatcher/apprenticeship pathway. Ordinary background stories are available without case progress; personal questions may be declined.

Mystery proposal: “The Goose That Wasn't.” Authorized prepared doodle-ink sample; comparison consistent with a communal pen does not identify a person. Rosa voluntarily shares a birding note and acknowledges the correction. Statue features remain clues, not conclusive zoology. Optional hints/reveal; no test screen or repeat-visit gate. Theo makes a corrected label, and the case can award a Blue Duck print. No clean-margin-as-ink shortcut or private-notebook snooping. Rare finds must not require crouching.

Future universe: Squish Cosmos, chemistry/Squish Atom, biology/Seed Keeper, Little Doctors, philosophy, fashion/history, Riff City music experiences, later art/literature/careers. Each game keeps its own identity and saves. No current launch hooks, shared inventory, arbitrary return URLs, or save migration. Squish Cosmos completion and other games' test-level status are creator-reported, not audited here.

Later topics: college pathways/costs/aid, study/help-seeking, writing/sources/numeracy, money, food/rest/health, relationships/boundaries/help, campus segregation/women's exclusion/disability access/protest, optional exam practice. Sensitive topics require qualified review: non-graphic, no punishment for victimization, no guarantees that vigilance prevents harm. Trades depict repetition, skill, and troubleshooting without intelligence ranking. No academic gate controls access or return home.

## Final production performance and release status — reported by ChatGPT/Codex (2026-10-28)

Automated Linux headless Chromium 153.0.8010.0, SwiftShader software rendering. Viewport 1280×720, device pixel ratio 1; bounded adaptive resolution finished at 896×503. Five-minute scripted route: repeated walks and 60° keyboard turns, with settings-menu visits.

- Duration: 304.46 seconds.
- Average: 35.29 fps (baseline 24.35 fps before adaptive resolution).
- Median frame: 16.70 ms; p95: 66.70 ms; p99: 100.10 ms.
- Maximum frame: 266.70 ms; 118 frames above 100 ms.
- Uncaught production page errors: 0. Development test hooks present: false.

The desktop 60 fps target was not achieved in this software-rendered environment. The result is not steady 30 fps and is not phone hardware evidence. Occasional long frames remain. The prototype is ready for initial user/device playtesting, but the feasibility milestone is NOT fully passed until real-device performance, controls, and comfort are checked. No full-level design change is justified by this software-only result.
