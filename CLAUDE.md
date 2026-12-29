# College Town v0.21.4 — move-in day, with Section G joined, and its activities finished

**Current hosting rule — Jason, 2026-12-19:** GitHub Pages from the project repository is the only approved host. Earlier dated Netlify configuration references below are historical and superseded. No deployment is authorized by this note.

**v0.21.4, a change made as the page closes (repair by the Claude Code PC seat, claude-opus-5-6; reviewed and joined by the Claude seat, claude-opus-5-6; 2026-12-29; branch `claude/20261229-v0214`, on `d6f1ffa`).** A change made in the same instant the tab closes was lost (0 of 15 kept). Each save now tells the browser to finish at once (`commit()` in `src/state.ts`, where the browser has it). Found while reviewing: of several changes in a row (a slider being dragged) the last still waited for the earlier save's reply. `leave()` in `src/state.ts`, called when the page is hidden or left, sends the newest change off at once; not when another tab has the visit, nor during a restore. Save format, lessons and words unchanged.

**v0.21.3, the welcome card on a sideways phone (Claude seat, claude-opus-5-6, 2026-12-28; branch `claude/20261228-sideways-phone`, on `1a18e41`).** The PC seat found "Step into the quad" below the fold, inside a scrolling card. On a short, wide screen the card is now wide, with the buttons beside the greeting. One rule at the end of `src/style.css`; no words, lessons or saves changed. Test: `tests/sideways.mjs`.

**v0.21.2, the code check's findings (Claude seat, claude-opus-5-6, 2026-12-26; branch `claude/20261226-college-town-0212`, on `a2697b5`).** The PC seat's paid code check of 0.21.0 named 19 faults; the discount test was already repaired in 0.21.1, and the other 18 are repaired here. No id, activity or save field changed: 0.19.7 and later read each other's saves.
- **Visits:** a restore and the copy of what it replaces are stored in one step (`swap` in `src/state.ts`). If the stored visit could not be read at the start, what is really stored is kept: as the undo copy when it can be read after all, otherwise untouched under `unreadable-1`, `unreadable-2` and so on. A store that still can't be read refuses the first confirm and says why.
- **Offline:** `public/sw.js` no longer takes over unless the page and every script and style file is stored, so a weak connection can't leave half a game.
- **Dead end:** in the apartment, a debt left when every way back is used is carried into the next month.
- **Certificate:** counts the ten activities it was made for (`CORE_ACTS`), so new activities can't take it back.
- **Smaller:** Maya now comes to the counselor; $12.00 of food fits $12; rinsing after cracking eggs is a mistake; an unsorted aid offer isn't called correct; Space on a focused button only presses that button; Undo works right after typing; the bridge says it still holds; the event day counts its real turns; badge progress counts as something to back up; sound asks for playback when the volume is turned up; speech controls follow the speech; the picture stays sharp at 30 frames on a phone.
- Tests: `tests/paid-check.test.ts`, `tests/offline-copy.test.ts`, `tests/found.mjs`.

**v0.21.1, facts corrected (Claude seat, claude-opus-5-6, 2026-12-26; branch `claude/20261226-college-town-0211`).** The PC seat's paid fact check of 0.21.0 named 22 doubts and dropped one itself. All 21 that were left are repaired; facts were looked up at official pages first (GHSA, NIAAA, CDC, DEA, Federal Student Aid, College Board, LSAC, USDA). Safety: a cup left alone is not safe to drink; "with you AND covered"; 0.05% in Utah. New `tests/facts.test.ts`. No activity, id or save field changed, so 0.21.1 and 0.21.0 read each other's saves.

**v0.21.0, content batch 2: medical imaging specialties (Claude seat, claude-opus-5-6, 2026-12-26; branch `claude/20261226-college-town-0210`, on `8f15b44`; not published).** CT scans, MRI and ultrasound, so all four professions now have three specialties each: twelve shifts, 36 tasks. They are about the technologist's job. Nobody in them reads a scan, and the head of each says it is not medical advice. The facts come from the sources in REVIEW_SHEET section 22. Tests: `tests/specialties.test.ts`, `tests/specialties.mjs`.

**v0.20.1, a newer visit can be opened by an older version from here on (Claude seat, claude-opus-5-6, 2026-12-26; branch `claude/20261226-college-town-0201`, on `1d98f0a`).** The PC seat showed that 0.19.5 and 0.19.6 refuse a visit in which a new specialty was finished. The reader (`marks` in `src/state.ts`) now keeps a mark it does not know instead of refusing the visit, and every later write keeps it too. Broken marks are still refused. To take 0.20.1 back, publish 0.19.7 (branch `claude/20261226-college-town-0197-goback`: 0.19.6 plus this reader), never 0.19.5 or 0.19.6. The kitchen temperatures in the specialties show Fahrenheit as well.

**v0.20.0, content batch 1: career specialties (Claude seat, claude-opus-5-6, 2026-12-25; branch `claude/20261225-college-town-0200`, on `58ef519`; not published).** Under the order of 2026-12-25 (Round 7: every profession specialty complete).
- **Nine short shifts**, three each for the mechanic (brakes and tires; electrical and diagnostics; hybrid and electric cars), the developer (front end; data; security) and the cook (baking and pastry; schools and hospitals; running a kitchen). They are offered on the first and last screens of the try-out, in any order; nothing is locked. All in `src/acts/specialties.ts`.
- **Four kinds of task:** choose, put in order (any workable order counts), tap everything that applies, and find the reading that is off. Every answer is explained on its own screen, and a miss names what would have been right.
- **Saved** as flags (`spec-…`) on the try-out's own entry; the save version is still 8. A finished shift is not a play of the try-out and does not change its best score. **Going back:** see v0.20.1.
- **No new keepsake:** the cabinet holds exactly 31.
- The journal's hands-on list shows how many are done, and its number words now follow the real count (it still said three).
- At the largest text on a small phone, "DRAG TO LOOK" ran over "MOVE". Fixed.
- Checks: `tests/specialties.test.ts` (8) and `tests/specialties.mjs` (port 5205). New words: REVIEW_SHEET section 21.

**v0.19.6, two small corrections from the playtest (Claude seat, claude-opus-5-6, 2026-12-25; branch `claude/20261225-college-town-0196`, not published).** The overheating sedan no longer lists slow cranking in cold weather, a battery sign that has nothing to do with a coolant leak. The arrival notice says where the box goes down. The prompt names the E key only where there is no touch screen; that was already so and now has a check. Both texts are in REVIEW_SHEET section 20.

**v0.19.5, the step round a bench made steady (Claude seat, claude-opus-5-6, 2026-12-25; same branch).** 0.19.4 was never published: the PC seat found that its step shook the view at some benches. It was asked again every frame and argued with the ordinary slide along the edge; keeping the side alone still left about one walk in sixty shaking here. Now one step round is one decision (`world.goRound`): the side is chosen once and kept until the way ahead is clear by half a metre, and if there is no way round it waits until you let go or turn. `tests/newplayer.mjs` walks the four spots that shook and 18,000 made-up walks through all ten places at 30, 60 and 144 frames a second. `tests/town.mjs` waits for the keyboard focus instead of reading it at once.

**v0.19.4, Vibe Computer Code's playtest as a new player (VCC-GAME-01; Claude seat, claude-opus-5-6, 2026-12-25; same branch).** The save is unchanged. 0.19.3 (`50e0b87`) is live since 2:21 PM.
- **"Use" always answers.** E, Space or a locked-mouse click with nothing in reach did nothing at all, and the new player thought the game was broken. `outOfReach` in `src/main.ts` now says what is close and which way, or that there is nothing here (`world.nearest`; keepsakes are never named).
- **Benches and planters are stepped round.** Walking straight into the side of one stopped you dead; after a fifth of a second you now go round the shorter way (`world.wayRound`), up to about a step and a half. Never while something usable is in view, so tables, neighbors and the statue still stop you.
- **"Show me the way" survives a reload.** It is kept for the tab (sessionStorage), still never in the save or on the device.
- **A soft edge at the foot of a panel** while there is more of it below (`#panel.more`); the map looked cut off.
- The mechanic's "Textbook" line now says the repair order was right too.
- Left alone: the "E" on a phone-size pill (a real touch screen does not get it; Vibe's browser had no touch), the extra symptom on car 2 (meant as a distractor), and the moving box (it goes down in Room 2B).
- New set: `tests/newplayer.mjs` (port 5204).

**v0.19.3, a player's look (Claude seat, claude-opus-5-6, 2026-12-25; same branch).** The save is unchanged.
- **No answer looks chosen before it is.** After a tap a phone keeps "hovering" where the finger was, so on the next screen the answer under it came up shaded, as if picked. Hover shading is now only for devices that have a pointer (`@media(hover:hover)`); a pressed button is still shaded while pressed.
- **The credits** ran 51 pixels past the side on a phone held sideways. Fixed in `src/style.css`.
- **Updates (PC seat's finding):** `public/sw.js` asks past the browser's ten-minute copy, so an update can't store the old page under the new name. Covered in `tests/offline-copy.test.ts`.
- `tests/study.mjs` waits half a second before M (the game ignores keys for a quarter second after a panel closes).
- How it was found: a throwaway script opened everything usable in all ten places and pressed about 7,000 buttons at 390x844, 320x568 and 844x390. No page errors, no dead ends, no broken text.

**v0.19.2, a notice no longer covers the name of the place on a phone (Claude seat, claude-opus-5-6, 2026-12-25; same branch).** Seen on the live 0.19.1. On an upright phone the notice opened on top of the place name and the next-step line. `placeNotice` in `src/main.ts` now sets it just under that card (checked again every quarter second, because the card grows with a long next step); above an open panel and on a phone held sideways it stays where it was. Check in `tests/answers.mjs`: 390x844, 320x568 and 844x390, with and without a next step; it fails on 0.19.1. The save is unchanged. 0.19.1 (`6a4ab2e`) is live at play-college-town.jasonmoon.org since 9:49 AM on December 25.

**v0.19.1, the newer activities teach what they ask (Claude seat, claude-opus-5-6, 2026-12-25; branch `claude/20261225-college-town-finish`, on `c387013`; not merged, not deployed).** Jason's word, 6:14 AM: College Town starts now. **The save format is unchanged (schema 8).**
- **The right answer was always the top one.** In the eight Section G activities and the career try-outs, all 66 questions and scenarios showed the best answer first, so pressing the top button every time scored 100. Repair steps were shown exactly backwards. `mixed()` and `mixedSteps()` in `src/acts/host.ts` now mix them once per round and keep them still while the round lasts; steps are never handed over already in order. The data files keep "best first".
- **Nobody could read why an answer was right or wrong.** The explanation was a notice, and an open panel covers notices. Each answer now gets a screen of its own (`teach`, `showLesson`): right, partly or not quite, what you chose, the better answer after a miss, and why, until Next. The step is recorded before that screen, so leaving there loses nothing. The mechanic and the line cook now also say which part was off, with a safe or workable order.
- **Notices show above an open panel** (`liftNotice` in `src/main.ts`, a manual popover; browsers without popovers behave as before). This was true of every notice given while a panel was open, badges included. Taps go through it.
- **A dropped save connection is opened again** (`IndexedStore.tx`). A phone can close it while the page is in the background; every later save then failed until a reload.
- **Small:** the developer try-out keeps the listing's indents and says whether the tapped line was the faulty one; the scan grid, the room planner and long titles fit a 320-point phone at the largest text size; sliders and tick boxes are big enough for a thumb; after a redraw the keyboard returns to the exact button pressed, not its neighbor; the offline copy's name follows the version again (it still said 0.18.3).
- **Readable corners:** the name, the save word and the place line have a soft plate, so they can be read over beams, the green bus and dark hedges; the look hint has an edge over pale paving and steps aside for the Use button it used to cover. Looked at in pictures at 844x390, 390x844 and 320x568.
- **The four career keepsakes had no model and no place.** The pin, wrench, sticker and towel had words only, so nothing was held up when you earned one; and there were 27 places for 31 keepsakes, so the last four of a full collection were never drawn ("shelf 5 of 4"). All four are modelled (`keepModel`), and the cabinet holds seven to a shelf, exactly 31 with the shelf by the door (`src/shelf.ts`; a check in `tests/hands.test.ts` fails if keepsakes ever outgrow it).
- **Panels open at their beginning.** On a phone the welcome guide opened at its last card, because the focus went to its last button; a long step of an activity could open half way down as well. Choosing something on the same step still leaves the page where it was. The guide now gives the real counts (it said ten activities and three hands-on ones; there are eighteen and seven).
- **On a slow phone** where you stand was saved every twenty seconds or so instead of every three. Also (about eight frames a second and under) a neighbor's mouth never opened while speaking, because it had closed again before it was drawn, and the view took seconds to settle after a talk. All three follow real time now; `tests/alive.mjs` and one check in `tests/campus.mjs` had been failing on that in the cloud.
- **Offline after one visit.** The game's own script was only kept for offline from the second visit on, so someone who had opened it once and lost the connection got "The town could not open". The worker now reads the build's file names out of the page and keeps them at once. Tried on the built game under a subfolder, as on GitHub Pages: play, save, server gone, reload, "Return to town".
- **Jason, 2026-12-25, 8:53 AM:** the title page shows the real counts (four levels, twenty-four keepsakes, eight neighbors), and the line "All wording is DRAFT, awaiting audio review" is gone from the screen. His standing word on outdated counts and facts like these: "yes, always correct things like this, no need to ask." The app description and the notice for a finished centennial year were corrected under it. The wording itself still waits for his review; the DRAFT marks in the code stay.
- **From the live v0.17 to this, rehearsed** on a copy of the published page with a made-up visit: the visit opens, moves from save version 7 to 8 with its finds, people, badge and shelf, and the offline copy is renewed. That last part needed a repair: the browser kept the old offline copy, whose game cannot read a version 8 visit. The page now asks for the update at once.
- **New words** are in `REVIEW_SHEET.md` section 18.
- **Checks:** `tests/answers.test.ts` (7) and `tests/answers.mjs` (7, port 5201, a real browser at 390 and 320 points playing all twelve through). NOT TESTED: a real phone, Safari, a screen reader, a person playing.

**v0.19 join — Claude Duet, 2026-12-23.** Jason chose the Dec 9 to 14 line (v0.18: move-in day, four levels, the Late Bus; `claude/grev-fixes-v1` 1404c84) as the real game ("Dec 9 to 14 version", 2026-12-23). The Section G line (G1 safety + sexual-health acts, G2 six practical-life acts, G3 four career try-outs, the alive-harness fix and the GitHub-only hosting note; commits eda5921..0e0793e, built on v0.13) was joined onto it on branch `claude-duet/20261223-college-town-port-g`. Both lines had used save version 7 for different layouts, so the joined game writes **version 8**: a v0.17–v0.18 version 7 save keeps its Late Bus notes; a Section G version 7 save (no `case4`) gets empty Late Bus notes and is refused if it holds Level 4 data; acts and try-outs it has not seen start unplayed and nothing saved is lost. Campus Life now has 18 activities and 7 hands-on ones; counts on screen come from `ACT_IDS`/`HAND_IDS`. All Section G wording is still DRAFT awaiting Jason (REVIEW_SHEET.md sections 15 to 17). Unit tests and the type check pass in the cloud; the browser suites (`tests/*.mjs`) were not run there. Not merged; Jason decides merges.

(Earlier heading: College Town v0.18 — move-in day)

This file is the current project status source of truth. v0.1 was implemented in ChatGPT/Codex from Jason's explicit College Town planning v9 build brief. v0.2 built Level 1, v0.3 Level 2 and v0.5 the finale, Level 3, on top of it in Claude Code. v0.6 polished those three levels. v0.7 added Campus Life: ten activities around the campus, inside the same game. v0.8 makes it a complete app: it plays from one file with no server, installs to a home screen, works offline once hosted, teaches new players, and celebrates finishing everything. v0.9 gives the characters rounder cartoon faces and bodies and makes touch and mouse play easier. v0.10 puts every keepsake on display in Room 2B and adds three hands-on activities. v0.11 makes the town feel alive: moving neighbors, musical voices, music, and passers-by. v0.12 adds a campus map, a first-day list for new players, students indoors, the tray in your hands and the bridge on Gus’s table, plus a review sheet. v0.13 fixes what the independent review of v0.12 found and adds "Show me the way", a gold marker that leads you to an activity you choose; ChatGPT proposed it and Vibe Code reviewed it. v0.14 brings more of the doing into the 3D world: Gus's bridge bends on the table, Theo notices what you display, you hand Dev's orders over in person, and a new keepsake is held up in view; everything clears an iPhone's home bar. v0.15 moves Campus Ecology's sampling onto the quad's two lawn beds, where you throw a quadrat frame and it stays where it landed. v0.16 adds Study Hall, Sam's optional practice questions in the Hollis Library, the first slice of the roadmap build-out (`ROADMAP.md`). v0.17 adds Level 4, Maple Street: a spring-morning epilogue after the centennial with the Night Bus depot, two new people and the optional mystery "The Late Bus", built from `LEVEL4_PROPOSAL.md` option A at Jason's go-ahead. v0.18 adds move-in day: a brand-new visit arrives carrying a box to Room 2B. The project is independent of Riff City and all other games.

## Provenance

v0.1 built in ChatGPT/Codex October 28, 2026; imported unchanged.

- Source: `College-Town-v0.1-source.zip` (25 files), SHA-256 `51404b3ae05f2c0664a918e311b9b5493989d4f578f38de98f3c68c72ce7ad2d`.
- Imported by Claude Code on 2026-10-29 as commit `8db187040a954fe0ac2b8b4e2ccc7106e98d1800` on branch `stage1-prototype`. The imported tree is byte-identical to the ZIP contents. That commit is the v0.1 baseline.
- The `v0.1` tag must point to that commit. Claude Code created it but could not push it: the cloud session's git proxy allows branch pushes only. Until someone creates `v0.1` on GitHub against `8db1870`, the commit hash is the baseline reference.
  - **Update 2026-11-05:** the `v0.1` tag now exists on GitHub and points to `8db1870`, as required.
- Everything after the baseline commit is a separate, later change.
- v0.2 (Level 1) built in Claude Code October 31, 2026, on branch `stage1-prototype`. Jason asked Claude Code to keep improving the game ("complete as many levels as you can", improve graphics, features and robustness). Claude Code built the "First level" plan that this file previously listed under Later, and invented no further levels. The v0.1 scope freeze from College Town planning v15 applied to establishing the baseline; this later request superseded it.
- v0.3 (Level 2) built in Claude Code November 1, 2026, on `stage1-prototype`. Jason asked to "keep going and build level 2", to improve the graphics, story and characters, and to reach out to Claude chat for dialogue and Perplexity for research. This cloud session cannot contact Claude chat or Perplexity, so Claude Code wrote the dialogue itself. It checked facts with web search until the search tool's usage limit was reached (see "Facts used in Level 2"). Level 2 draws only on non-sensitive topics from the "Later topics" list: sources, numeracy and help-seeking.

## v0.18.3 third review pass (Claude Code, 2026-12-14; branch `claude/grev-fixes-v1`, not merged, not deployed)

**Request and scope.** The same request as v0.18.1. This pass builds the safe, non-held ideas from a third, outside review (Vibe's `GREV CT REV Vibe - College Town`, which read the deployed v0.17 bundle) that v0.18.1 and v0.18.2 had not already done. Holds unchanged: the title, guide, manifest and certificate wording are left alone; no meta description (manifest/description wording is held); no deploy, hosting or header change; no new dependencies. **The save format is unchanged (schema 7).**

**What changed.**
- **Blank page on a failed load.** `index.html` shows “Opening…” inside `#app` until the game replaces it. If the script can't load or throws while starting, it says “The town could not open. Reload the page to try again.” with Reload; a `<noscript>` line covers JavaScript turned off, and a `nomodule` line covers browsers too old for modules. Inline styles only, so it works before the stylesheet and in the single-file build.
- **Picture quality comes back.** The adaptive resolution still steps down when frames run long. It now also steps back up one notch after about ten seconds of frames well inside the budget, up to full. A step up that is followed by a step down within three windows becomes the ceiling, so it can't see-saw. Simple shadows stay once chosen.
- **Space** now interacts too, on release (so it can't go on to press a button in the panel that opens). E is unchanged.
- **`?test`** skips the first-visit guide and the backup card only on the development server, like the test hooks. A hosted copy ignores it.
- **Readability.** The room planner's “empty” and the pop-up layout's “walkway” labels are darker (`#66573f`, at least 4.68:1 on every cell colour; was 2.2–2.83:1). The touch stick's MOVE label and the lab's REFERENCE BLANK label are in rem (same size at 100%), so Text size reaches them.
- **Offline cache.** The service worker caches each start-up file on its own, so one failed download no longer leaves them all out.
- **Version:** package 0.18.3; the offline cache is renamed `college-town-v0.18.3`. The on-screen label stays “v0.18”.

**Left for Jason (not changed):** the “Three levels”/“Eighteen keepsakes” title and guide wording, the manifest description, the certificate count, a meta description, a Content-Security-Policy, prebuilding areas at idle (phone memory; needs profiling), and the new-feature ideas (Go there fast travel, read-aloud, a printable field-notes summary, forced-colors support).

**New wording** is on `REVIEW_SHEET.md` §14 for Jason.

**Verification.** Offline only (no `node_modules`; nothing installed): type-stripped syntax checks of the changed TypeScript files, `node --check` on `public/sw.js` and on both inline scripts in `index.html`, 24 focused Node checks of the changed code (quality steps, Space on release, the load-failure page on a stand-in DOM, contrast, rem, the service worker), and the existing unit tests that need neither `three` nor `fake-indexeddb` through a minimal stand-in for Vitest (89 of 90, the same as before; the one failure needs `fake-indexeddb`). Not run: `npm test`, `tsc`, the build and every browser suite. Not tested on any phone, Safari or screen reader.

## v0.18.2 second review pass (Claude Code, 2026-12-14; branch `claude/grev-fixes-v1`, not merged, not deployed)

**Request and scope.** The same request as v0.18.1. This pass builds the safe, non-held ideas from a second, outside review (Z.ai's `GREV CT REV Zai - College Town`) that v0.18.1 had not already done. Holds unchanged: no held wording reworded, the certificate and its count left alone, no manifest or deploy change, no new dependencies. **The save format is unchanged (schema 7).**

**What changed.**
- **Saving (M2).** The walking-position checkpoint is written every 3 s instead of every second. Finds, steps, travel and settings still save at once; hiding or closing the page still saves where you stand.
- **Frame log (M3).** Frame times are kept only for the development test hooks (`?test` on the dev server), and only the last 1,000.
- **Beanery (M4).** While you hold an order out, the tray chip also shows that order's card.
- **Keepsake cards (L4).** With more new keepsakes waiting, “Got it” reads “Next ▸”. The card stops counting down while a mouse rests on it or keyboard focus is in it.
- **Blocked arrival spot (M8).** The notice names the place: “…adjusted to a clear spot on the Old Quad.”
- **Backup panel (H3).** One line says what stays on this device only: the Music and Voices levels, the first-day list and the one-time guide.
- **Code (L2, L3).** The Finds tab's “Somewhere in …” names are a constant in `content.ts` covering every area; an `eco:` target id is checked against the two plots.
- **Version:** package 0.18.2; the offline cache is renamed `college-town-v0.18.2`. The on-screen label stays “v0.18”.

**Left for Jason (not changed):** the certificate, `allDone()` and the “Everything in College Town is done” notice still count the 18 centennial keepsakes and three mysteries (the v0.17 default, and held certificate wording); the title-screen eyebrow (held title wording); the manifest description and display mode; deploying.

**New wording** is on `REVIEW_SHEET.md` §13 for Jason.

**Verification.** Offline only (no `node_modules`; nothing installed): type-stripped syntax checks of every changed TypeScript file, `node --check` on `public/sw.js`, a Node check of the new constants, a stand-in-DOM check of the tray chip and keepsake-card logic, and the existing unit tests that need neither `three` nor `fake-indexeddb` through a minimal stand-in for Vitest (89 of 90, the same as before; the one failure needs `fake-indexeddb`). Not run: `npm test`, `tsc`, the build and every browser suite. Not tested on any phone, Safari or screen reader.

## v0.18.1 review fixes (Claude Code, 2026-12-14; branch `claude/grev-fixes-v1`, not merged, not deployed)

**Request and scope.** Jason asked for every game to be evaluated and for the good feedback to be built. This pass builds the safe, non-held fixes from the independent review `GREV CT REV Claude - College Town` (P1, P4–P7, P11–P15, P17), on a new branch from `ct-movein` (263c956). Holds unchanged: no held wording reworded, no deploy, no new dependencies. **The save format is unchanged (schema 7).**

**What changed.**
- **Backups (P1).** After the first save the game asks the browser once for persistent storage. The time of the last downloaded backup is kept on this device only (`localStorage` key `college-town-backup`, like the audio levels). After a find, badge or case step, if there is no backup from the last three days, a small card offers “Back up now” (at most once a day; never with `?test`). The backup panel adds a Home Screen line for iPhone and iPad.
- **Undo a restore (P5).** A confirmed restore first keeps the visit it replaces under a second key, `before-restore`, in the same IndexedDB store; if that copy can't be written, the restore stops and nothing changes. “Undo last restore” on the backup panel previews that copy and needs the same Confirm.
- **Screen readers (P4).** The save status is no longer a live region; failures still use the alert.
- **Battery (P6).** Behind the menu, journal, settings, Campus Life panels and the lab, the 3D view is drawn about ten times a second. Walking, conversations, the docked bridge, travel and the title screen keep the full rate.
- **Audio (P7, P14).** The old tune's echo nodes are disconnected with its bus. On Safari 17+, starting sound asks for media playback so the silent switch doesn't mute the game (only when the game volume is above 0).
- **Readability (P11–P13).** Darker badge, key-hint and subtitle colours (all at least 5.4:1); small HUD labels in rem so Text size reaches them; 44px touch targets for Show me the way, tabs, chips and swatches.
- **Backup file on iPhone (P15).** The download's address is kept for 60 s, not 1 s.
- **Lost graphics (P17).** If the WebGL context is lost, the game saves and explains, with Reload (or Download backup first if the save couldn't finish).
- **Version:** package 0.18.1; the offline cache is renamed `college-town-v0.18.1`. The on-screen label stays “v0.18” (the browser suite checks it against major.minor).

**New wording** is on `REVIEW_SHEET.md` §12 for Jason.

**Verification.** Offline only (no `node_modules`; nothing installed): type-stripped syntax checks of every changed TypeScript file, `node --check` on `public/sw.js`, a synthetic Node test of restore/undo against `src/state.ts`, and the existing unit tests that need neither `three` nor `fake-indexeddb`, run through a minimal stand-in for Vitest: the same results before and after (89 of 90 pass in state, campus, level4, way, map and controls; the one failure needs `fake-indexeddb`). Not run: `npm test`, `tsc`, the build and every browser suite. Not tested on any phone, Safari or screen reader.

## Built — v0.18 move-in day (Claude Code, 2026-11-26 to 2026-12-05)

**Request and scope.** Jason, 2026-11-26: finish what was left of Level 4 (the full run, performance, packaging), then “move on to the next planned level or step … picking sensible defaults where there's a choice … Commit locally as you go.” The next planned step was the short, skippable move-in day (v0.11 proposal, step 4). Then, on 2026-12-04, he asked to “preserve your current … move-in/Rosa work … finish the actual arrival-notice/move-in fix”. In the same message he said:
- further levels, storyline choices, voices and sensitive topics stay held;
- use focused synthetic checks only;
- no OneDrive, staging, publishing, email, new timers or real saves.
- Built in a side worktree (`.wt18`, branch `claude/ct-0.18-movein`), so the v0.17 run in the main folder kept its own dev server. **The save format is unchanged (schema 7).**

**What changed.**
- **The box.** On a brand-new visit's first day you carry a cardboard moving box, low in view, until the first-day list's room step is done.
  - Reaching Room 2B sets it down. The held notice “First day: you found your room. 1 of 4 done.” is kept, and “You set your box down by the bed. Room 2B is home now.” follows it.
  - Hiding the first-day list, or restoring a backup, puts it away at once. A refused backup leaves it in your hands.
  - It can't be picked or block what you aim at. It hides behind Dev's tray if you somehow hold both.
  - It is kept on the device with the first-day list and never in the save. A reload keeps it, and an existing visit never sees it.
- **Arrival:** pressing “Let's go” on the first guide shows “Move-in day: one box, one key. Your room is 2B, in Halvard Hall, and the box goes down there. Anyone on the quad can point the way.”
  - Found and fixed: the first version showed this when the guide opened, so it could run out before you pressed Let's go.
- **Asking the way:** while you carry the box, Rosa, Theo and Gus answer “I'm moving in today. Where's Room 2B?” (first in their list). It changes nothing in the visit.
- **Guide:** a new card, “And one spring morning”, names Level 4. The “Three levels” card is held wording, so it was first left alone; on 2026-12-09 Jason said yes to “Four levels”, and its heading and first sentence now name Maple Street too, and the title screen's small print says “Four levels” as well. Type check and `tests/movein.mjs` 11/11 passed after the change (`verification/v0.18/movein-four-levels-log.txt`).
- **Phones:** notices now sit on their own layer above the place card. They overlapped before, for every notice, not only the new one.
- **Version:** 0.18.0; the offline cache is renamed.

**Defaults taken (Jason may change any of them):**
- The box is device-only, like the first-day list, so the save format stays the same.
- “Find your room.” and its notice are held wording, so the box adds a line rather than renaming the step.
- Only the three Level 1 neighbors answer the move-in question. Students and the Commons don't speak.
- The box is not left in Room 2B as a decoration.

**Details invented in v0.18 (Jason should review; on `REVIEW_SHEET.md` §11):** the box, the two notices, the question and the three answers, and the Level 4 guide card.

**Checked as Jason's 2026-12-04 list asked:**
- **Activities and Study Hall:** every activity in `ROADMAP.md` §2–3 is built, and each has its own browser suite. Study Hall already has its practice, feedback and retry steps (each answer explained, where it is taught, a miss coming back once as “SECOND TRY”, a closing tally). No missing player activity or quiz step was found, so none was added.
- **Restore choice and the two-tab handoff:**
  - Present since v0.6 (restore preview and confirm; Web Locks takeover) and covered by `browser.mjs`, `hands.mjs` and `town.mjs`.
  - “47334” was not found anywhere on this computer. The move-in suite now also restores a backup in the middle of the first day.

**Verification (v0.18, Windows 11 on this computer, Node 26.13.1, Playwright's headless Chromium with SwiftShader; `verification/v0.18/`; the PC was at 93–100% CPU from other sessions):**
- **Type check:** PASS. **Unit tests:** 136/136 PASS (11 files). The new `tests/movein.test.ts` (4) covers:
  - when you carry the box;
  - who answers and who doesn't;
  - the held notice wording kept;
  - the box's size.
- **Browser:** `tests/movein.mjs` (new, port 5200): 11/11 PASS, no page errors, on the final code (and 11/11 before the box was made smaller; one rerun was needed when Chrome could not start on the loaded PC). It covers:
  - the guide card;
  - the arrival notice and the box low in view, not blocking aim;
  - all three neighbors' answers, with the visit unchanged;
  - the box set down in Room 2B with the held notice kept;
  - nothing new saved, and a reload;
  - hiding the list;
  - a reload mid-day;
  - a refused and then a confirmed restore mid-day;
  - an existing visit;
  - phone touch emulation.
  - Earlier runs crashed the headless browser (“Target crashed”) under load. The suite now closes its first visit when done with it.
- **Screenshots checked by eye:**
  - The first box was a large flat slab seen from above. It is now smaller and tilted less, so its front and label show.
  - On the phone the notice overlapped the place card (fixed above).
  - Still visible on the phone: the place card's edges peek out around a short notice, and the box sits partly over the “drag to look” hint at the bottom right. Neither hides anything you can use.
- **NOT DONE:** the other browser suites on v0.18 (the change touches the first-day list, the talk panel's topic list, the box in view and one CSS layer; `town.mjs` covers the first-day list and was not rerun), the performance route, builds and packages (no staging, by instruction).
- **NOT TESTED:** a real phone, Safari, the installed Firefox, a screen reader, a human playtest.

## v0.17 full run, partial (Claude Code, 2026-11-26)

Run on `845e6e3` in the main folder (`verification/v0.17/full/run-all.txt`):
- Type check PASS; unit tests 132/132; `build:single` PASS (`dist/assets/index-BGfkl0mY.js` 1,062.43 kB, gzip 322.16 kB; `dist-single/College-Town.html` 1,064.7 kB).
- level4 11/11, study 7/7, keepsake 9/9, no page errors.
- The session ended at 12:00 during campus: 11 checks had passed, and the rest failed only because the browser was closed. Campus passed 20/20 in v0.17's targeted run.
- Not resumed: on 2026-12-04 Jason asked for focused checks only. The performance route, the desktop browsers and packages were not run.

## Built — v0.17 Level 4, Maple Street (Claude Code, 2026-11-24 to 2026-11-25)

**Request and scope.** Jason: “Go with option A, build Level 4” (option A of `LEVEL4_PROPOSAL.md`). Then came the GAME DAY v1 instruction to finish every level and feature the game is meant to have, and “Carry on … take a sensible default wherever a choice would otherwise wait and note it in your report. Commit each finished, tested step locally … Don't push.”
- Holds unchanged: Theo's 21 lines and the existing review-sheet wording untouched; local only; synthetic saves.
- **The save format changes to schema 7**, with a tested migration from 6 (below).

**What changed.**
- **Getting there:** the Night Bus has a fourth stop, “Ride to Maple Street · Level 4 · a spring morning”, and its sign adds MAPLE ST. The caption on arrival reads “Spring, months later. A morning after rain…”. Nothing is locked.
- **Maple Street (09)**, a bright spring morning after rain:
  - the Maple Street Apartments front, the Second Chapter bookstore, Spoke & Wheel and the community garden;
  - blossom trees, puddles and petals, the Night Owl parked for coffee, and the market banner across the street;
  - the bus stop: its shelter, the Night Bus at the curb, and the printed timetable covered in riders' notes.
- **The Night Bus depot (10)**, at the east end: Bus 7 over a pit, the parts wall, a workbench, and the dispatcher's window with Lou's log.
- **People:**
  - Rosa, Dev, Theo and Sam are on Maple Street with new lines.
  - New in the depot: **Lou Marchetti**, the Night Bus driver, and **Noor Haddad**, an apprentice mechanic. They have their own looks, voices (musical sounds, not speech) and things they're busy with.
  - Each person has background topics and one politely declined personal question.
- **Six finds, two rare:** a transfer slip, a sunflower seed packet, a Second Chapter bookmark and a bike bell; rare: a pressed cherry blossom and a 1926 streetcar token.
  - Each has a model and a shelf spot in the cabinet. The cabinet already had 27 slots, enough for 18 finds, 3 earned keepsakes and these 6.
  - Theo has a new tour line for each.
- **“The Late Bus” (optional).** Riders say the Night Bus is always late; Lou says it isn't. The steps:
  1. Read the timetable at the stop.
  2. Ask Lou for his log.
  3. Read the log as a dot plot and answer three questions:
     - the typical night: median 0, mean about 2.2;
     - which nights were late: both Thursdays;
     - whether rain could explain it: no, the other rainy nights were on time.
  4. Ask Noor (it's the same bus every night) and Rosa (the Thursday market closes the block 5–10 pm).
  5. Lou explains the Birch Street detour.
  6. Check the timetable's date: it was printed in 2019, and the market began in 2023.
  7. Word a clear notice with Sam: three lines, each a choice between a clear version and a vague one.
  8. Lou posts the notice.
  - Nobody is at fault. Wrong answers only say “look again”.
  - Hints and a two-step reveal are in the journal's new **Late Bus** tab.
  - Afterwards the notice is posted at the stop and in the depot, and a framed copy hangs in Room 2B.
- **Journal, map and Where next** know Level 4:
  - Where next lists it;
  - the whole-town map has a Level 4 row with Maple Street and the depot;
  - each place has its plan and people.
- **Save schema 7** adds `case4`, the case's progress.
  - A version 6 save gains an empty `case4`.
  - A version 6 save holding any Level 4 place, find or person is refused.
  - Versions 1–5 still upgrade through the chain.
  - `case4` must be in order: for example, `plot` needs `log`, and `solved` needs `clear`.
- **Version:** 0.17.0; the offline cache is renamed.

**Defaults taken where a choice would otherwise wait (Jason may change any of them):**
- The apartment stays on Level 1, reached through the quad's crosswalk; the proposal had moved its door onto Maple Street. On Maple Street the apartments are scenery with a line about them.
- Two counts differ:
  - The certificate and “with honors” still count the 18 centennial keepsakes (`CORE_FINDS`), so nothing already earned can be taken away.
  - The find count and “every last one” now count all 24.
- No new music: Maple Street uses the quad arrangement, and the depot uses the Make Lab's.
- Lou both drives and posts the notice; there is no separate dispatcher.
- The log's numbers are made up and labeled so. Its mean is about 2.2 minutes, not the proposal's 4, so that the mean and the median tell different stories.
- The market began in 2023 and the timetable was printed in 2019. The 1926 streetcar on Maple Street is invented history.
- Theo has six new tour lines for the new finds; his 21 earlier lines are untouched.

**Details invented in v0.17 (Jason should review; on `REVIEW_SHEET.md` §10):**
- Maple Street and the depot, and everything in them; Lou and Noor.
- The new lines for Rosa, Dev, Theo and Sam.
- The case: its log, questions, notice and wording.
- The six finds and Theo's six lines; the captions.

**Real-world claims** (general knowledge, not re-checked online): mean and median; robins and worms after rain; the Moon up in daylight; cherry blossom lasting about two weeks.

**Verification (v0.17, Windows 11 on this computer, Node 26.13.1, Playwright's headless Chromium with SwiftShader; `verification/v0.17/`):**
- **Type check:** PASS.
- **Unit tests:** 132/132 PASS (10 files; an earlier count of 253 wrongly included a second copy of the tests from a temporary worktree). Existing tests were updated for schema 7 and 24 finds. The new `tests/level4.test.ts` (11) covers:
  - the v6 → v7 migration, and refusing Level 4 data inside a v6 save;
  - Level 4 places, finds and people in schema 7;
  - case4 ordering;
  - the six finds and the 18 core finds;
  - the log's statistics;
  - every step's hint and place;
  - the questions and the notice lines;
  - directions to and from Maple Street and the depot;
  - everyone there having something to say.
- **Browser:** `tests/level4.mjs` (new, port 5199) 11/11 PASS, no page errors. It covers:
  - the bus to Maple Street with its caption, and the depot door both ways;
  - all six finds from walkable spots, with the level celebrated;
  - talking to all six people;
  - the whole case from the timetable to Lou posting the notice, including a wrong answer and a vague line;
  - the posted notice at the stop and the framed copy in Room 2B;
  - the journal tab and Where next;
  - the map;
  - schema 7 through a reload and a backup round trip;
  - the reveal path;
  - phone touch emulation.
  - A phone check once failed with “Target crashed” on the busy PC and passed on the rerun.
- **Targeted browser suites** (`targeted.txt`; the PC was saturated, often 95% CPU with about 60 Node and Chrome processes from other sessions, so suites took 20–50 minutes each):
  - study 7/7, keepsake 9/9, campus 20/20, hands 13/13, town 14/14, level4 11/11. No page errors in any of them.
  - browser 24/26, no page errors. Its last two checks failed on 30-second waits in two runs: two tabs, and hiding the page. Checked separately: the two-tab takeover took 7.4 s alone, the second tab had the first tab's find, and the first tab stepped aside. Hiding the page was not re-checked; Level 4 doesn't touch it. Both passed on v0.16 in the heavy slot.
  - Early runs failed on 30-second page loads under that load. town and browser now allow 120 seconds for a page load, as study and level4 already did.
- **Found by looking at the screenshots, and fixed:**
  - The dot plot's tallest stack was cut off, and its axis label overlapped the 14.
  - The posted and framed notice began “this block…” in lower case.
  - The Maple Street arrival view faced the parked bus with a lamp post straight ahead. It now faces down the street, and the lamp stands beside the stop.
  - The depot arrival faced the side of the bus. It now faces the dispatcher's window, Lou and Noor.
  - A test bug (restoring the backup as text) was also fixed.
- **Found by the suites and fixed:**
  - The journal's Finds tab said “Somewhere in undefined.” for unfound Level 4 finds; its place names had no entry for Maple Street or the depot. level4 now checks the tab before any Level 4 find is picked up.
  - Old-save fixtures in hands, campus and browser were built from the current fresh save, so they now carried `case4` and the game rightly refused them; each now removes it. The restore preview now expects “Version 7”.
  - town now expects ten places on the whole-town map.
- The other browser suites were updated for schema 7 (the save's version and field list), and the keepsake suite's count to 24.
- **NOT DONE:** the full browser run, the five-minute performance route, builds and packages.
- **NOT TESTED:** a real phone, Safari, the installed Firefox, a screen reader, listening, a human playtest. Nobody has played the case yet to see whether it is fun or clear; Jason judges that.

## Heavy-slot run on v0.16 (Claude Code, 2026-11-24 to 2026-11-25)

The coordinator's heavy-slot request: run the five-minute performance route and the full browser suite on v0.16 (`df8c893`), one after the other, in a detached copy. Evidence: `verification/v0.16/full/`, including `run-all.txt` and `rerun.txt`.
- **Type check:** PASS. **Unit tests:** 121/121.
- **First pass:**
  - Passed: deliver 10/10, eco 8/8, study 7/7, hands 13/13, browser 26/26, alive 15/15, town 14/14.
  - Failed: campus, controls, way and bench, on a 30-second page-load timeout at a cold start; keepsake once with “Target crashed”.
- **Each failed suite rerun alone, once:** campus 20/20, controls 10/10, way 8/8, bench 6/6, keepsake 9/9.
- No page errors in any suite.
- **Desktop browsers** (the single file opened from disk):
  - Microsoft Edge 158.0.4370.33: PASS.
  - Playwright's WebKit 27.2: PASS (not Safari).
  - Playwright's Firefox build could not start (“spawn UNKNOWN”, as before).
- **Performance route:** 300.4 s, 31 rounds, 2.27 fps average, median frame 350 ms, p95 950 ms, max 4,983 ms, 0 page errors, no test hooks, rendering at 1280×720. Other sessions were loading the PC heavily, so this is **not comparable** with earlier runs and says nothing about a real GPU.

## Built — v0.16 Study Hall (Claude Code, 2026-11-23)

**Request and scope.** Jason's go-ahead of 2026-11-23, relayed by the portfolio coordinator: build College Town out through its planned layers and levels, starting from v0.15, one verified slice at a time. `ROADMAP.md` (commit `460a20b`) is the finish-to-finale inventory written first. This is its first unreserved slice: the "Later topics" *study / help-seeking* and *optional exam practice*. Holds unchanged: Theo's 21 lines and existing review-sheet wording untouched; local only; synthetic saves. **The save format is unchanged (schema 6).**

**What changed.**
- The Writing Center's round table in the Hollis Library is Study Hall (a small "STUDY HALL" tent card). Sit down (E, a click, a tap or the action button) for Sam's practice questions. Sam also has a new topic, "Can you help me study?"
- A round is five questions drawn from 16, on what College Town already teaches: sources, the 20-foot conversion and the dates in the capsule case, what Experiment 02 can and can't show, food safety, sleep and 988, grants, loans and work-study, Title IX and the ADA, the ecology control plot and Jupiter's moons. Questions not asked recently come first. The choices are shuffled.
- Each answer says whether it was right, gives the answer and one line why, and says where in town it is taught, with **Show me the way** there (the v0.13 guide). A missed question comes back once at the end of the round ("SECOND TRY"). The end shows first-try and second-try counts and a line from Sam about asking for help.
- No gate, no badge, no score: nothing is saved and nothing is stored on the device; a reload starts fresh; restoring a backup clears a round in progress. It is registered beside the activities (`MORE_ACTS`) without an id in the save. Version 0.16.0; the offline cache is renamed.

**Details invented in v0.16 (Jason should review; on `REVIEW_SHEET.md`):** the tent card, prompt, Sam's topic and intro, the 16 questions with their wrong choices and explanations, "Where it’s taught", and the round-done lines. One new real-world claim: remembering then checking beats rereading (the testing effect), from general knowledge.

**Verification (v0.16, Windows 11 on this computer, Node 26.13.1, Playwright's headless Chromium with SwiftShader; `verification/v0.16/`):**
- **Type check:** PASS. **Unit tests:** 121/121 PASS (three new in `tests/study.test.ts`: well-formed questions that point somewhere real; a miss coming back once and the tally; recent questions avoided).
- **Targeted browser checks** (per the coordinator's rules for a busy PC, not the full run): `tests/study.mjs` (new) 7/7 PASS, no page errors: the table and Sam's topic; a full round with a miss coming back last and the tally; Show me the way from a miss; nothing saved (schema 6, same fields, same progress, no new device storage) and a reload starting fresh; the library map pin; phone touch emulation (action button, no sideways scrolling, no tiny buttons). Screenshots checked by eye. `tests/town.mjs` 14/14 PASS (every library target still reachable on foot; the map), no page errors.
- **NOT DONE:** the full browser run, builds and packages (no release work in this build-out). **NOT TESTED:** a real phone, Safari, the installed Firefox, a screen reader, a human playtest.

## Built — v0.15 Campus Ecology on the lawn beds (Claude Code with ChatGPT and Vibe Code, 2026-11-22)

**Request and scope.** The same instruction: “Please keep working until there is nothing more to improve on this app or game.” This is ChatGPT's third pick from “College Town improvement v31”: move Ecology's sampling onto its outdoor plots. Same rules as v0.14 (local only; protect saves; no OneDrive, email or shared dependency changes).
- College Town only. No new activity, level or story; nothing deployed. **The save format is unchanged (schema 6).**
- Started from `f8e307a` (v0.14 results). Source commit `5b22f7f`.

**What changed.**
- The two survey plots are the quad's two lawn beds: the unmowed edge around the ginkgo, by the field kit, and the mowed lawn around the maple across the square. The mowed plot used to be called “by the statue”, where there is no lawn; it is now “Mowed lawn, by the maple”.
- The field kit says where the plots are and offers **Go and throw it outside**. Walk up to a bed, look at the grass and throw the quadrat frame (E, a click, a tap or the action button; the prompt reads “Throw the quadrat frame here (3 of 8 done)”).
- The frame lands on the next square of an order shuffled when the survey starts, so where it lands never depends on what is there. A notice says what was inside (“Inside the frame: white clover. 3 of 8 on the unmowed edge.”); after eight it points to the other plot, then back to the kit to compare.
- A frame stays on every square you have sampled, holding a small model of what was found (dandelion, violet, clover, bee, beetle, ants, spider or moth; empty for grass only), until the survey ends. The panel's grid still works and draws frames too, and shows exactly the squares you threw on.
- The throw spot follows your gaze across the bed, and steps aside where you look right at something else you can use, so the ginkgo leaf in the grass and the field kit still come first.
- Nothing new is saved; a reload starts a fresh survey (as before); restoring a backup clears it. Version 0.15.0; the offline cache is renamed.

**Vibe Code's review** (`verification/v0.15/advisors.md`): six findings. One fixed defensively (a grid square tapped twice could be counted twice; the grid already disables sampled squares); five rejected or left unchanged with reasons.

**Details invented in v0.15 (Jason should review; on `REVIEW_SHEET.md`):** the plot's new name, the field kit's line about the beds, “Go and throw it outside”, the prompt, the notices, and the frames with their small plants and animals. No new real-world facts; the ecology model and its numbers are unchanged and still labeled as made up.

**Verification (v0.15, Windows 11 on this computer, Node 26.13.1, Playwright's headless Chromium with SwiftShader; `verification/v0.15/`):**
- **Type check:** PASS. **Unit tests:** 118/118 PASS (one new: every square sits on its bed, clear of the tree and the field kit, apart from the others; no survey, no throw).
- **Every browser suite on `5b22f7f`, one at a time, in a single run on a quiet PC, no page errors** (`run-all.txt`): eco 8/8 (new), campus 20/20, controls 10/10, way 8/8, bench 6/6, deliver 10/10, keepsake 9/9, hands 13/13, town 14/14, browser 26/26, alive 15/15.
- `tests/eco.mjs` (new): before a survey the beds are just lawn; the kit says where the plots are and sends you out; the ginkgo leaf in the grass and the field kit still come first when you look right at them; eight throws on the unmowed edge, each on a new square of the bed, with the notice pointing across the square; eight on the mowed lawn; the kit's grid shows exactly the squares you threw on; nothing saved (schema 6, same fields); finishing clears the frames; a reload starts without them, and the grid still draws frames; phone touch emulation with the action button. Screenshots of both beds were checked by eye.
- **Production builds:** `dist/assets/index-CJfrxlzt.js` 1,006.41 kB (gzip 302.36 kB), `index-BVkVi0Tg.css` 29.98 kB; `dist-single/College-Town.html` 1,037,292 bytes. No test hooks in either.
- **This computer's browsers** (`tests/desktop.mjs`, the single file opened from disk): PASS on the installed Microsoft Edge 158.0.4370.33 (Playwright's temporary profile) and on Playwright's WebKit 27.2 (**not Safari**).
- **Packages** (built from `5b22f7f`; in `College-Town-v0.15-packages/` beside the repository):
  - `College-Town-v0.15-built-site.zip`, SHA-256 `891c6de2395d20a5f31d0481ab7530f6c8cb58ab2eb8ad457d13e595d1ad2ea0`;
  - `College-Town-v0.15-single-file.zip`, SHA-256 `ed22864b283a6afd937cbeae5b37e4bf39c099ecc715250eeba1e392f7e5f5ab`, holding `College-Town.html` (SHA-256 `c737fb1f…610ee6`, byte-identical to the tested file).
- **NOT DONE:** the five-minute performance route (the change adds at most 16 small frames while a survey is under way, and two cheap checks a frame on the quad).

**NOT TESTED:** a real phone, Safari, the installed Firefox, a real screen reader, listening, a human playtest. Nobody has yet tried whether throwing the frame outdoors is more fun than the grid; Jason judges that.

## Built — v0.14 more of the doing in the world (Claude Code with ChatGPT and Vibe Code, 2026-11-21 to 2026-11-22)

**Request and scope.** Jason: “Please keep working until there is nothing more to improve on this app or game.” Claude Code built ChatGPT's remaining v0.13 picks, asked ChatGPT for the next ones (“College Town improvement v31”) and had Vibe Code review the code (“v30” and “v32”). Rules relayed for Jason: local only (no push, merge, release staging or deployment), protect saves, no OneDrive, no email, no shared dependency changes; Theo's 21 lines wait for Jason's review.
- College Town only. No new level, story or activity; nothing deployed. **The save format is unchanged (schema 6).**
- Started from `00516d9` (v0.13 results).

**1. Gus's bridge bends live on the table (`bd870a0`, ChatGPT's v0.13 #2).** Starting a brief or free practice docks the panel low and steps you to the sign side of the table. The bridge there follows the panel: the book stacks move with the gap, the sheet takes your shape, washers stack in the middle, the sheet sags as they are added (drawn about 3 cm per model centimetre), and when it folds it drops and the washers spill. Leaving puts the table back. Presentation only; the rules are unchanged.

**2. Theo notices the keepsake by your door (`eb5e165`, ChatGPT's v0.13 #3).** On the Your Corner room tour Theo says one line about the first keepsake on display. Each of the 21 keepsakes has its own line (`src/acts/corner.ts`, `THEO_ON`); an empty display adds nothing. **The 21 lines are Claude Code's wording and wait for Jason's review; they have not been changed since.**

**3. Review fixes (`46779ff`, Vibe Code on 1–2).** Every press at Gus's table jumped the docked panel back to the top (found by Claude Code and Vibe independently); fixed. The docked bridge panel now clears an iPhone's home bar.

**4. Clear of the iPhone home bar everywhere (`548c48d`).** Conversations, the touch stick, the action button, the HUD, the look hint and the save-failure banner get the same room; sideways, docked panels also clear the rounded corner. On screens without a home bar nothing moves. Version 0.14.0; the offline cache is renamed.

**5. Dev's round handed over in person (`e2cd2a9`, ChatGPT's v31 #1).** In the tray panel, **Hold this one out** lifts that order off the 3D tray; the tray chip says what you hold. Walk up to Theo, Rosa or Gus and use them as usual (E, a click, a tap or the action button): the prompt says “Hand over the …”. The right person takes it in hand, holds it up for a few seconds and cheers (no cheer with reduced motion); the wrong one says “That one’s not mine, I’m afraid”, the card is repeated and the order stays on the tray. The talk panel's tray buttons still work. What you hold out lives only in this tab and is never saved.

**6. A new keepsake is held up in view (`e2cd2a9`, ChatGPT's v31 #2).** A keepsake you are newly given (a find, or one earned at Gus's bridge, Theo's zine or Dev's round) turns slowly in view with a card: its name, where it came from, **Show me my display** (the gold guide to it in Room 2B) and **Got it**. You can keep walking; it waits while a panel is open, shows several one after another, goes by itself after 7 seconds, and never comes up on loading, reloading, restoring or replaying. Never saved.

**Vibe Code's review of 5–6** (`verification/v0.14/advisors.md`): five findings. One fixed (the order a neighbor holds was removed but not disposed); four rejected with reasons (`serve` is pure; models never share geometry; replays cannot grant twice; the 5-second hold is deliberately real time).

**Found while testing and fixed:** the order in Theo's hand was too small to see (now drawn larger); the neighbor's hold and the keepsake card ran on the clamped frame clock, so on a slow renderer they lasted far too long (both now use real time); in the full run, the keepsake held up in view was counted by the Room 2B checks as one more shelf keepsake, because both models had the same kind of name. The held-up copy is now named `shown:…` (`src/world.ts`; nothing in the game counted them, so this changes no behaviour).

**Details invented in v0.14 (Jason should review; all on `REVIEW_SHEET.md`):** Theo's 21 tour lines; the hand-over wording (“Hold this one out”, “Holding it out · put it back”, the tray chip, “Hand over the …”, “… takes the …”, the “not mine” notice); the keepsake card (“NEW KEEPSAKE”, “Show me my display”, “Got it”, “your … in Room 2B”); the bridge's look on the table; the neighbor's cheer and the turning keepsake. No real-world facts were used.

**Verification (v0.14, Windows 11 on this computer, Node 26.13.1, Playwright with its headless Chromium and SwiftShader; `verification/v0.14/`):**
- **Type check:** PASS. **Unit tests:** 117/117 PASS.
- **Full run on `e2cd2a9`, one suite at a time** (`run-all.txt`): campus 20/20, controls 10/10, way 8/8, bench 6/6, deliver 10/10 (new), keepsake 9/9 (new); browser, hands, alive and town had failures. The PC was shared with other projects' headless browsers (load up to 100%); most failures were timeouts or movement measured too slowly. First-run results are kept in `verification/v0.14/run1/`.
- **Reruns** with the `shown:` rename (`rerun.txt`, `rerun2.txt`): hands 13/13, town 14/14, keepsake 9/9; browser 26/26 on the second rerun (its two-tab check timed out twice under load and passed alone in about a second); alive 12/15 and 14/15 under load, then **15/15 on its own on a quiet PC** (`rerun3.txt`; each of its three timing checks also passed in at least one loaded run).
- No page errors in any suite.
- **Production builds** (from `2c6301d`): `dist/assets/index-a7FppJ1L.js` 1,002.12 kB (gzip 300.18 kB), `index-BVkVi0Tg.css` 29.98 kB; `dist-single/College-Town.html` 1,033,002 bytes. No test hooks in either.
- **This computer's browsers** (`tests/desktop.mjs`, the single file opened from disk): PASS on the installed **Microsoft Edge 158.0.4370.33** (Playwright's temporary profile, not Jason's) and on **Playwright's WebKit 27.2**. WebKit is the engine, **not Safari and not an Apple device**.
- **Packages** (built from `2c6301d`; in `College-Town-v0.14-packages/` beside the repository, not in it): 
  - `College-Town-v0.14-built-site.zip`, SHA-256 `240436661eb467d3f4ea18ff89ca796db616bd10c2f1e7d93fdecb1e2f4e3b30`;
  - `College-Town-v0.14-single-file.zip`, SHA-256 `5c4d151d363600f4edc022a7ab4a14b87ec30403afde566e1d8126221ea040bf`, holding `College-Town.html` (SHA-256 `4cff978f…4cf5e7`, byte-identical to the tested file).
- **NOT DONE:** the five-minute performance route.
- **NOT TESTED:** a real iPhone (so the home-bar clearance is checked only by CSS and emulation, not on a device), a real Android phone, Safari, the installed Firefox, a real screen reader, listening to the audio, a human playtest. Nobody has yet tried whether handing orders over and the keepsake card are more fun; Jason judges that.

**Next:** ChatGPT's v31 #3, moving Ecology's sampling onto its outdoor plots, was built as v0.15. ChatGPT's advice: after this milestone, the most useful next step is human play, not more features.

## Built — v0.13 the v0.12 review, and "Show me the way" (Claude Code with ChatGPT and Vibe Code, 2026-11-15 to 2026-11-16)

**Request and scope.** Handoff "College Town improvement v21" (one next action: the independent review of v0.12, item 1). Mid-session Jason added: “explore using both vibe code and claude work to help build the most amazing fun game we can … This is a test to test their use.” The two AIs in the side browser were ChatGPT's "College Town - Work" chat (design) and the existing "College Town Vibe Code review" session (independent review, read-only). Claude Code stayed the builder.
- College Town only. No new level, story, paid service or real voices; nothing deployed. **The save format is unchanged (schema 6).**
- Started from `482a2e2` (v0.12.0 source `3bb7af1` plus the v21 handoff note).

**1. The v0.12 review (5587770 → 3bb7af1).** Claude Code read the whole source diff; Vibe Code independently reviewed the same range from a fresh clone.
- *Map spoilers:* none found by either. The map hides `find:*`, `odd:*` and `stone`, which are every keepsake, the only clue spot and the capsule answer; the whole-town view gives only counts.
- *Students blocking anything:* none. The old check only proved a usable spot existed *near* each target; a new check in `tests/town.mjs` flood-fills (10 cm grid) from each room's arrival points and requires every Commons and library target to be walkable *to*. It passed on the v0.12 code too.
- *Tray:* the 3D tray hides on the title screen, follows you indoors and has no shadow. Vibe flagged it staying in view behind menus and conversations; **rejected**: the world stays on screen behind those panels and you are still holding the tray (only the HUD chip, a button, hides).
- *First-day list for an existing visit:* **real bug, fixed (`e56a032`).** Restoring a backup during a brand-new visit kept the list running for the restored visit, with "First day" notices for what the backup had already done (shown by the failing check below); and, by reading the code, a backup restored from the title before the first walk could still start it (the check covers this too, but the pre-fix run stopped at its first assertion). Found by Claude Code, confirmed by Vibe. The list now ends on restore (and comes back if the restore fails) and does not start for a restored visit. Regression check in `tests/town.mjs`; it **failed on the v0.12 code** (`verification/v0.13/town-results-before-fix.json`) and passes now. Vibe's two other first-day points (the list surviving a reload, and a second tab of the same new visit) were **rejected**: that is the same brand-new visit continuing, and its proposed sessionStorage would wipe a new player's list on reload.
- *Small fix:* the library gave its three seated readers floor shadows that seated figures deliberately do not have.

**2. "Show me the way" (v0.13, ChatGPT's top design pick).** ChatGPT judged the first ten minutes' weakest moment to be orientation chores before a memorable payoff, and ranked first "one irresistible optional invitation": a way to be led to Gus's paper bridge. (Its #2, the bridge bending live on the table, and #3, Theo reacting to your displayed keepsake on his tour, are recorded below, not built.)
- Where next offers **Show me the way** for the next Campus Life and hands-on activity; a brand-new visit's first-day card adds "Something to try: Gus’s paper bridge in the Make Lab. How much can one sheet of paper hold?" with the same button.
- A gold arrow with a soft column of light marks the next door, the Night Bus stop or the thing itself; it bobs and turns (still with reduced motion), and grows with distance (up to 3×) so it reads from across the quad. The line under the place name says where: “Showing the way to Gus’s Paper Bridge · first the Make Lab door · 17 m, ahead to the left”.
- It ends when you arrive (“Here it is: …”) or use the thing; **Stop showing the way** in Where next ends it at once; a restore ends it. It never casts a shadow and cannot be picked. It lives only in this tab's memory and is never saved; a reload starts without it.
- Routing (`src/way.ts`): from inside, the door out; on another level, the Night Bus; then the door in; then the thing. Your Corner leads to the room planner.
- Vibe Code reviewed the routing for all 13 destinations from all 8 places and found it correct. It found one latent case: if a final target were ever missing, the guidance could never end. Now guarded (“… can’t be reached just now. The way has been put away.”). Its other finding, that the arrow would not follow you between places, was already handled (the arrow is re-parented on every move) and is now asserted by the browser checks.
- Found while testing: on a slow renderer the marker could lag one choice behind, because it updated on clamped frame time. It now updates on real time and draws the moment you choose a way. At 20 m the first arrow was a few pixels; that is why it now grows with distance and has the light column.
- Version 0.13.0; the offline cache is renamed.

**Details invented in v0.13 (Jason should review):** the button and invitation wording, the line under the place name, the names for the ways through (“the gate to the Student Commons”, “the crosswalk to Maple Street”, “the Halvard Hall door”), the notices, and the gold arrow and light. The idea is ChatGPT's; the wording and look are Claude Code's. No real-world facts were used.

**Verification (v0.13, Windows 11 on this computer, Node 26.13.1, Playwright 1.64.1 with its headless Chromium and SwiftShader; `verification/v0.13/`):**
- **Type check:** PASS. **`npm test`:** 116/116 PASS (the earlier 112 plus 4 for routing and the line).
- **All browser suites on `6ce8a19`, one at a time, no page errors:** `browser.mjs` 26/26, `campus.mjs` 20/20, `controls.mjs` 10/10, `hands.mjs` 13/13, `alive.mjs` 15/15, `town.mjs` 14/14 (13 plus the restore check; the walk-to check is inside the students check), `way.mjs` 8/8 (new): the bridge from Room 2B through the quad and the Make Lab door; **every** Campus Life and hands-on activity reached by following the marker from the quad through real doors (the bus by the test hook); stopping, using, and the marker never blocking a pick; nothing saved, schema 6; the first-day invitation; phone touch emulation.
- Also run on `e56a032` before the feature: browser 26/26, campus 20/20; that run was stopped there so that everything could run once on the final code.
- **Production builds:** `dist/assets/index-B6XuYA7a.js` 993.74 kB (gzip 296.66 kB); `dist-single/College-Town.html` 1,022,682 bytes. No test hooks in either.
- **On this computer's browsers (`tests/desktop.mjs`, the single file opened from disk):**
  - **Microsoft Edge 157.0.4341.60, installed on this computer**, driven by Playwright in a visible window and again headless: PASS both times. It showed “LEVEL 1 · v0.13”, rendered the quad (screenshot checked by eye: the gold arrow is visible at the Make Lab door 17 m away), walked, opened the map (15 pins), started Show me the way, said “Saved”, and the visit came back after a reload. No page errors. It used Playwright's temporary profile, not Jason's Edge profile.
  - **Playwright's WebKit 27.2 for Windows:** PASS. This is the WebKit engine, **not Safari and not an Apple device**.
  - **Playwright's Gecko (Firefox) build:** could not start (“spawn UNKNOWN”, twice; Windows probably refused the unsigned build). Not worked around.
  - **The installed Firefox 160:** NOT TESTED. Viewing it needed a screen-access grant, which was declined.
- **Packages** (built from `6ce8a19`; in `College-Town-v0.13-packages/` beside the repository, not in it):
  - `College-Town-v0.13-built-site.zip`, SHA-256 `1d528c7fd995100e00cbb23ee40ff7c229e6a68fbbcaacc66750f16c72afe1fa`;
  - `College-Town-v0.13-single-file.zip`, SHA-256 `4d02eed27cef858582b4cb939e9b258f49426521773f4846f080ed038df6a174`, holding `College-Town.html` (SHA-256 `c333690a…4c24d42`, byte-identical to the tested file).
- **NOT DONE:** the five-minute performance route (optional; the arrow is two small meshes and a transparent column, shown only while guiding).
- **NOT TESTED:** a real iPhone or Android phone, Safari, the installed Firefox, a real screen reader, listening to the audio, a human playtest. Nobody has yet tried whether the guide makes the first ten minutes more fun; Jason judges that.

**Next, proposed and not started (from ChatGPT's ranking):**
- Gus's bridge bending live on the table while you experiment (medium; presentation only, existing rules).
- Theo noticing the keepsake or zine you chose to display, on his tour (small–medium; new wording for Jason to approve).

## Built — v0.12 finding your way, and more to see (Claude Code, 2026-11-15 to 2026-11-16)

**Request and scope.** Jason: “if you can improve this in any way, please do now”, then “finish up what you were working on and come to a good stopping point”. Claude Code took steps 4–6 of the plan recorded under v0.11 “Next, proposed and not started”.
- College Town only. No new levels, stories or activities; no paid services; nothing deployed.
- Started from `5587770` (v0.11.0). **The save format is unchanged (schema 6).**

**Campus map** (`src/map.ts`; journal Map tab, or M).
- *This place:* a plan drawn from the area’s own bounds, obstacles and usable things, so it cannot drift from the town. Numbered pins for ways out, people, things to do and landmarks; the legend says how far and which way each is from where you face; an arrow shows you; north is up.
- Never shown: keepsakes not yet found, the Oddities clue spots, and the capsule’s paving stone. People you haven’t met appear as “Not met yet”. Badges and earned keepsakes show beside activities. At the party, closed doors say so.
- *The whole town:* all eight places, the doors and Night Bus between them, and for each place: keepsakes found, people, activities, the story’s state and how to get there.
- The SVG is decorative to screen readers; the legend and the list carry the same information as text.

**First-day list** (`src/firstday.ts`).
- Starts only when the guide opens by itself on a brand-new visit. Four optional steps: find your room, say hello to a neighbor, pick up a keepsake, open the map. Shown under the place name and as a card on Where next, with a short notice as each is done, then a closing notice. “Hide this list” turns it off at once.
- Kept in `localStorage` (`college-town-firstday`), never in the save. Existing visits never see it. A case you have started takes the line under the place name first.

**More to see.**
- Nine students indoors who do not speak: six in the Student Commons (two studying, one with a drink, one reading on the couch, two chatting) and three at the library tables. A seated build and reading, chatting and sipping poses were added. They mind their own business until you are beside them (about 2.3 m), then look up and wave; with reduced motion they hold their pose. They cannot be picked or hide anything, and every door, activity, person and keepsake in both rooms stays reachable (checked).
- Dev’s round: the tray you carry is in view at the bottom of the screen, showing exactly the orders still on it (one small model per order). It follows you indoors, hides on the title screen, comes back after a reload, and cannot be picked or block a sight line.
- Gus’s table shows the best paper bridge you have built: a sagging flat sheet, then a folded one with washers, then folded and braced.

**Review sheet.** `REVIEW_SHEET.md` gathers every invented detail and every real-world fact from v0.2 to v0.12 as a checklist for Jason, including the open question about his full name in the credits.

**Small changes.** The guide, settings and on-screen key hints mention M for the map. Version 0.12.0; the offline cache is renamed.

**Details invented in v0.12 (Jason should review):** the nine indoor students and their looks; the first-day wording and notices; the map’s labels (“Not met yet”, “Coffee and chess”, “A very serious mallard” and the like); the six order models on the tray.

**Verification (v0.12, Linux cloud container, Node 22.22.0, headless Chromium 153.0.8010.12 with SwiftShader):**
- **Type check and production build:** PASS. `assets/index-BTYle53h.js` 989.95 kB (gzip 295.36 kB), `assets/index-B77-xmBx.css` 27.49 kB.
- **`npm test`:** 112/112 PASS. The earlier 90 (one widened to the new poses) plus 22 new: 13 for the map (built from real layouts captured from the game: bearings, no keepsakes or clue spots, numbering order, strangers stay anonymous, pins inside the picture and apart, the town overview) and 9 for the first-day list, the indoor students and the tray slots.
- **Earlier browser suites, unchanged, all with no page errors:** `browser.mjs` 26/26, `campus.mjs` 20/20, `controls.mjs` 10/10, `hands.mjs` 13/13, `alive.mjs` 15/15.
- **`node tests/town.mjs` (new):** 13/13 PASS, no page errors: an existing visit never sees the list; the map pins everything usable and nothing hidden, keeps up with people met and badges, and has a plan for each place; the whole-town view, with the table of who is where checked against every place; students in both rooms with every target still usable and no sight line blocked; students keep to themselves, wave up close, hold still with reduced motion; the tray (contents, picking, indoors, title screen, reload, putting it down); the bridge sheets; the save still schema 6 with the same fields; a brand-new visit’s list from start to finish and not coming back; hiding the list; phone touch emulation (no sideways scrolling, no tiny buttons, tray smaller).
- **Single-file build:** `dist-single/College-Town.html` (1,018,342 bytes). Opened from disk, it showed “LEVEL 1 · v0.12”, said “Saved” after a walk, and held schema 6 after a reload. No page errors, no test hooks.
- **Packages:**
  - `College-Town-v0.12-built-site.zip`, SHA-256 `1adc8c75d640eaffc598666bad14ec03ffd9b310f93754408402002faaee2eba`;
  - `College-Town-v0.12-single-file.zip`, SHA-256 `6ec54216a1a77bd6f2b86b3383cc4dc50668833e899dd4019954fa44adf587b2`.
- **Screenshots** of the map (desktop and phone), the town view, the Commons and library students, the tray, the bridge and the first-day card were checked by eye.
- **NOT DONE in v0.12:** the independent review agent stopped at a usage limit before reporting, so this release has no independent review. The five-minute performance route was not re-run; v0.12 adds nine seated figures indoors and nothing outdoors, so the quad route would not show them anyway.
- **NOT TESTED:** a real iPhone or Android phone, Safari, Firefox, a real screen reader, listening to the audio, and a human playtest.

Evidence is in `verification/v0.12/`.

## Built — v0.11 the town comes alive (Claude Code, 2026-11-13)

**Request and scope.** After v0.10, Jason asked what would most improve the game. Claude Code proposed seven steps. Jason replied: “Go with character sound-voices and start the first milestone. Don’t wait for me to test.”
- This is that milestone, steps 1–3: the people move, sound-voices, music.
- College Town only. No new levels or activities, no paid services, nothing deployed.
- Started from `ee4f101` (v0.10.0). The save format is unchanged (schema 6).

**Living figures.**
- Every figure is rebuilt from painted parts (one mesh per moving part, coloured in its vertices). Arms pivot at the shoulder and elbow, eyes blink, and the mouth opens.
- Each neighbor keeps busy: Theo draws and pauses to think; Rosa reaches up to her lamp when she looks at it; Gus tinkers and scratches his chin; Dev polishes a mug (quad) or stirs (Library Hill); Ines sorts cards; Sam writes; Ms. Adeyemi types.
- They wave the first time you walk up (and again after a while away), follow you with their heads, and gesture while their voice is sounding. At the party they cheer some of the fireworks.
- Statues are unchanged and have no joints.

**Passers-by.**
- Three students walk the quad by day and two walk Library Hill. They choose a spot, find a route around obstacles (A* on a half-metre grid, then straightened) and rest a few seconds.
- If you are close they stop, turn and wave. If you crowd them, or arrive on top of one, they step aside. After about four seconds, or while you are in a conversation, they get on with their walk.
- They are never in your way: you can’t be blocked by them, and they are invisible to picking, so they can’t hide a keepsake or a neighbor from you.
- A mallard waddles the quad by day. It quacks when you come close, and the first time a notice appears. The party’s seated mallard is unchanged.

**Sound-voices.**
- Each of the six neighbors has a distinct voice: short pitched sounds on a pentatonic scale, shaped by a vowel-like filter. They differ in pitch, speed, colour and how far they wander. Questions rise at the end and statements fall.
- A line is turned into a timed plan, so the same line always sounds the same. Only text inside quotation marks is voiced.
- The written line is the caption. It is complete in the page from the start (and in a live region for screen readers), and its letters appear as the voice sounds.
- **Skip** (or a tap on the line) shows it all and stops the voice. **Say it again** replays it.
- Nothing is recorded, downloaded or modelled on a real voice. It is not speech.

**Conversation view.** The talk panel docks along the bottom (beside the scene on a wide, short screen). The camera turns to the speaker and the picture’s centre shifts into the free space, so you see who you are talking with. Leaving restores your view.

**Music.**
- One original theme (a 16-bar melody, played A A B A over 32 bars) written as note data.
- Seven arrangements: quad (plucked, 84 bpm), Make Lab (staccato with off-beat stabs), home for Room 2B and the apartment (soft electric piano and pad), Student Commons (a light bossa), Library Hill (bells and pad, 66 bpm), library (sparse, every other bar), party (an oom-pah at 120 bpm).
- Notes are scheduled about a third of a second ahead, loop, and cross-fade when you travel. The music steps back while someone speaks. A limiter guards the output.

**Volumes.** Settings has **Music** and **Voices** sliders. They are remembered per device in `localStorage` (`college-town-audio`), not in the save, so no migration was needed. Sound volume is still the overall level and is still saved.

**Small fixes made on the way.**
- Touch screens showed the “E” key in the on-screen prompt.
- The title screen and guide didn’t mention the hands-on activities.
- The guide and settings now describe voices, skip, replay and the new volumes.

**Bugs found and fixed during v0.11.**
- **By looking:** a docked panel that scrolled blanked the scene above it (the scrolling moved to an inner wrapper); Dev was wiping the air (he now polishes a mug).
- **By measuring:** Gus and Rosa were about 10 dB quieter than Theo; the tunes differed by up to 6 dB.
- **By an independent review** (nothing save-breaking; all twelve findings fixed):
  - a burst of voice sounds after a hidden tab or a long frame;
  - keyboard focus jumping to Skip;
  - spoken lines probably not announced to screen readers;
  - conversation state left behind by a two-tab takeover;
  - a stepped-aside tab restarting its sound;
  - a baked shadow left behind by the mallard;
  - walkers resting on arrival points;
  - a walker trapped by a new obstacle;
  - walkers waiting indefinitely beside you, and walking through each other;
  - the mallard’s hello used up without being shown;
  - both quack thumps sounding at once;
  - per-frame work during conversations.

**Details invented in v0.11 (Jason should review):**
- the theme and its arrangements;
- each neighbor’s voice character and activity;
- the five unnamed students and their looks;
- the mallard on the quad by day and its notice (“The campus mallard regards you with the patience of a tenured professor.”);
- the new guide and settings wording.

**Next, proposed and not started:**
- a short, skippable move-in day and a campus map in the journal;
- more of the doing in the 3D world (a visible tray, the bridge bending on Gus’s table, Theo pinning your zine), and a fuller Student Commons;
- one review sheet gathering every invented detail and fact for Jason to approve.
- Real spoken voices are still unbuilt and unauthorized (voice production, paid services and voice cloning stay outside).
- A private hosted link for a real phone test needs Jason’s go-ahead.

**Verification (v0.11, Linux cloud container, Node 22.22.0, headless Chromium 153.0.8010.12 with SwiftShader):**
- **Type check and production build:** PASS. `assets/index-CRGuhsW7.js` 971.57 kB (gzip 288.58 kB), `assets/index-Cg55N5Q1.css` 25.47 kB. The >500 kB advisory remains.
- **`npm test`:** 90/90 PASS. The earlier 74, unchanged, plus 16 new ones:
  - every speaking neighbor has a voice, no two alike, each within its own comfortable pitch range;
  - a line always sounds the same; questions rise and statements fall; pauses at punctuation; narration outside quotation marks is silent and quicker;
  - letters shown over time, skip, and when the voice is sounding;
  - a tune for every place; each arrangement is 32 bars of in-range notes with the melody on top; the same theme in each place’s key;
  - arm poses within natural limits; a wave, a cheer, and talk gestures only while speaking;
  - routes go through gaps and never through walls, and say so when there is no way;
  - walkers arrive, stay out of obstacles, stand still with reduced motion, stop for you and step aside; the mallard quacks once in a while;
  - the review fixes: no burst of voice sounds after a pause; a walker leaves a new obstacle, stops waiting after a while, and ignores the title camera.
- **Earlier browser suites, unchanged, all with no page errors:**
  - `node tests/browser.mjs`: 26/26 PASS;
  - `node tests/campus.mjs`: 20/20 PASS;
  - `node tests/controls.mjs`: 10/10 PASS;
  - `node tests/hands.mjs`: 13/13 PASS.
- **`node tests/alive.mjs` (new):** 15/15 PASS, no page errors:
  - Theo’s drawing arm moves, and holds still with reduced motion;
  - a neighbor waves when you walk up, and blinks;
  - the talk panel docks low, the speaker stays in view above it, and the whole line is in the page from the start;
  - letters appear as the voice sounds, the mouth opens and the hands move; skip and say-again work;
  - each neighbor speaks in their own voice on every level;
  - a tune for each place, changing as you travel;
  - Music and Voices volumes are remembered on the device, and the save is still schema 6 with no new settings fields;
  - students walk the quad on clear ground, stop for you, and never block what you are aiming at;
  - the mallard waddles by day and quacks when you come close; at the party nobody walks about, and the seated mallard is still there;
  - reduced motion: nobody walks, lines appear at once, the view does not glide;
  - the neighbors cheer the fireworks;
  - hiding the page pauses the sound, and coming back to a conversation restores it;
  - loudness measured offline at full volume (below);
  - phone touch emulation: upright, the panel sits below the speaker; sideways, beside them.
- **Loudness** (rendered offline at 100%, peak / average in dBFS; `verification/v0.11/alive-levels.json`):
  - music: quad −3.9 / −22.1, lab −4.2 / −22.6, home −5.8 / −21.6, commons −5.1 / −22.0, hill −7.6 / −21.8, library −10.0 / −25.2, party −9.4 / −22.0;
  - voices: Gus −5.4 / −22.1, Theo −9.6 / −22.6, Rosa −7.1 / −22.3, Ines −8.5 / −22.3, Sam −10.3 / −22.1, Dev −9.2 / −22.3;
  - nothing clips, and the voices are within about half a decibel of each other on average.
  - **Nobody has heard any of it.** The audio is checked by its schedule and by measurement, not by ear.
- **Single-file build:** `dist-single/College-Town.html` (997,935 bytes). Opened from disk, it showed “LEVEL 1 · v0.11”, said “Saved” after a walk, and held schema 6 after a reload. The sound engine ran from disk (audio context running, notes being scheduled). No page errors, no test hooks.
- **Installed and offline:** the production build served over http was controlled by the service worker, and a reload with the network off opened the game.
- **Performance route** (`node tests/performance.mjs`, five minutes on the quad, software rendering):
  - v0.11, run 1: 300.8 s, 56 rounds, average 11.65 fps, median frame 83.3 ms, p95 166.6 ms, p99 200.1 ms, max 700 ms, 753 frames above 100 ms, 704×396, 0 page errors, no test hooks.
  - v0.11, run 2 (`verification/v0.11/performance.json`): 303.1 s, 57 rounds, average 11.90 fps, median 83.3 ms, p95 150 ms, p99 183.4 ms, max 616.7 ms, 571 frames above 100 ms, 704×396, 0 page errors, no test hooks.
  - v0.10 (`ee4f101`) on the same machine, immediately before run 2: 301.0 s, 57 rounds, average 12.99 fps, median 66.7 ms, p95 150 ms, p99 200 ms, max 516.6 ms, 381 frames above 100 ms.
  - So v0.11 is about 8–10% slower than v0.10 on this route. The walking students, the mallard and the moving arms are new work for every frame. Software rendering pays for every triangle; a real GPU is unmeasured.
- **Same machine, fixed scenes** (`verification/v0.11/scene-comparison.txt`, the two versions run alternately, twice each): quad +6%, Beanery view +4%, the room −2% and +1%, Library Hill −1%. Before the walking students were built lighter, the quad was 19% slower in a single run.
- **Packages** (built from the source at `c545e57`):
  - `College-Town-v0.11-built-site.zip`, SHA-256 `ccc1ea0620f0446db8a53e070bb46972054c5610c6529b011722765b58a51d52`;
  - `College-Town-v0.11-single-file.zip`, SHA-256 `8d5b2005e116e0d75fb3812067801a82d7876894adfcedfbe351585c2f868a53`.
  - Their files match the final build byte for byte, and neither contains test hooks.
- **Screenshots** of a conversation (desktop and phone), the party cheer, the mallard and a student who stopped to wave were checked by eye.
- **NOT TESTED:**
  - by ear: the music and the voices;
  - a real iPhone or Android phone (touch is emulation only), Safari and Firefox;
  - a real screen reader (the live region is checked only for being in the page);
  - a human playtest.

Evidence is in `verification/v0.11/`.

## Built — v0.10 the whole collection and three hands-on activities (Claude Code, 2026-11-11)

**Request and scope.** Jason played v0.9 and said, “This is fucking great.” He then sent “College Town improvement v15”: let players display all their collections, and add more things to do before character voices.
- The three activity concepts are GPT’s proposed implementation, used for this reversible milestone.
- College Town only: no new level, no voices, nothing deployed.
- Started from `738de13` (v0.9.0, schema 5).

**Whole collection on display.**
- Room 2B shows every owned keepsake at once:
  - the first three in your order sit on the shelf by the door, as before;
  - the rest fill a new collection cabinet on the window wall (four shelves of six, 24 slots, with 21 keepsakes possible today).
- Every keepsake is sized to read, set on a small stand, turned so long or flat pieces face you, and can be looked at for its name, story and origin.
- The planner’s Display tab can display everything, put things away, and move things earlier or later, by mouse, touch or keyboard. Ownership never changes there.
- New finds join the end of the display.
- The Your Corner goal is now “at least three on display”, so a goal already met stays met.

**Three hands-on activities.**
- They keep their own progress (`hands`) and earned keepsakes (`keeps`), apart from the 18 finds and the ten Campus Life badges. So the certificate, badges and find counts are unchanged, and nothing earned before can be revoked.
- Each grants its keepsake once; replays never duplicate it.

1. **Gus’s Paper Bridge** (a new table by the Make Lab pegboard).
   - Choose a flat, folded, or folded and braced sheet; move the books (10–20 cm); add or remove washers. The side view sags or folds, and changing the shape or gap under load is re-checked.
   - Three briefs (4 washers over 12 cm, 6 over 16 cm, 10 over 20 cm), each needing a better shape than the last, plus unrestricted free practice. No timer and no precision placement.
   - Labeled as a simplified model: sag ∝ load × gap³ ÷ stiffness (flat 1, folded 8, braced 20), folding at 3 cm. The numbers are invented; the panel explains only what the model shows.
   - The paper bridge model is given after the first finished experiment (a fold, a brief met, or a recorded result). Done at two briefs.
2. **Theo’s Mini Zine** (a cover kit on the art club table).
   - Three starter covers or a blank one; three layouts, six papers, a title (24 characters) and a caption (60 characters).
   - Eight original stickers (up to eight on a cover): tap to pick, tap the cover to move, or use arrows and buttons to move, resize, turn and remove. Undo, and start again.
   - Pinning saves the design: it appears on the notice board, Theo reacts to what is on it, and a framed copy goes in Room 2B. There is no score.
   - Text is cleaned of control characters, length-limited, and only ever drawn with canvas `fillText` or escaped.
3. **Dev’s Beanery Round** (Dev at the Beanery window, daytime, with a help-wanted board).
   - Take a tray of three ready orders, one each for Theo, Rosa and Gus, chosen from six. The cards describe the person, not their name.
   - Hand each one over from the neighbor’s talk panel (quad and Make Lab only). A wrong one gets a friendly “not mine” and stays on the tray.
   - A tray chip (top right) shows what is left and opens the cards; “Where is everyone?” gives hints; the tray can be put down.
   - The tray is saved, so menus, leaving, saving and reloading are safe.
   - The Beanery mug is given after the first round.
- **Discovery:** stations and signs are in the world; Gus and Theo have new topics; the journal has a Hands-on section; Where next suggests the next one.

**Save schema 6.** Adds `keeps`, `hands`, `zine` and `cafe`, and lifts the three-item display limit.
- Migration from version 5: the three display picks stay first, and every other owned find follows them (the old automatic shelves showed them all). The v1 → v5 chain still works, and a v0.1 duck is displayed.
- Validation covers:
  - known ids, ownership of everything displayed, no duplicates;
  - bounded text with no control characters;
  - integer layout values within bounds and at most eight stickers;
  - `framed-zine` only with a design;
  - a tray of zero or three orders for three different people;
  - hands-on progress with known milestones only.
- Restore shows earned keepsakes and the zine in its preview. Restoring resets the editors’ in-memory drafts.
- Two-tab protection is unchanged.

**Version:** 0.10.0; the game shows v0.10; the offline cache is renamed.

**Next phase, recorded and not started:** character voices — distinct voices, captions (the written lines), skip and replay, and a voice volume. Voice production, paid services and voice cloning are outside this milestone.

**Bugs found and fixed during v0.10:**
- by unit tests: a milestone repeated in one call was added twice;
- by browser checks:
  - Dev claimed “first try” after a reload had hidden a mix-up;
  - the round-done screen repeated;
  - a fortune slip hidden behind the shelf lip;
  - the feather pointing at the viewer;
  - the zine tools wrapping below the cover;
  - the bridge shape locked under load.
- An independent review agent found nothing high-severity. Its nine findings, all fixed:
  - picking now raycasts best-first, not once per displayed keepsake;
  - a v0.1 save’s duck is displayed;
  - café orders vary from the first round;
  - a restore resets the activity drafts;
  - the bridge keepsake is tied to owning it;
  - a rejected zine re-pin is reported;
  - undo records text on the first keystroke;
  - the tray chip moved clear of notices;
  - the cabinet no longer touches the curtain.

**Details invented in v0.10 (Jason should review):**
- all activity wording, the briefs and their numbers, the six café orders and their cards;
- Dev covering the Beanery’s afternoon window before the noodle truck opens;
- the three keepsakes, the zine starters and stickers, and Theo’s and Gus’s new lines.

**Verification (v0.10, Linux cloud container, Node 22.22.0, headless Chromium 153.0.8010.12 with SwiftShader):**
- **Type check and production build:** PASS. `assets/index-5XJePdzE.js` 943.04 kB (gzip 277.45 kB), `assets/index-B2iWF-Um.css` 23.90 kB.
- **`npm test`:** 74/74 PASS. The earlier 60 (updated for schema 6 and the unlimited display) plus 14 new ones:
  - schema 5 migration;
  - display operations never change ownership;
  - keepsakes given once;
  - zine bounds and rejected artwork;
  - café tray rules;
  - bridge model and brief progression;
  - order variety;
  - zine text cleaning;
  - the v0.1 duck.
- **`node tests/browser.mjs`:** 26/26 PASS. Updated: schema 6, and the room check counts keepsakes across both shelves.
- **`node tests/campus.mjs`:** 20/20 PASS. Updated: the corner check starts from an empty display, and version 4 upgrades to 6.
- **`node tests/controls.mjs`:** 10/10 PASS.
- **`node tests/hands.mjs` (new):** 13/13 PASS, no page errors:
  - a real schema 5 save written to storage upgrades on load with its three picks first and everything kept;
  - each activity, from its station to its keepsake;
  - the café round across the quad and the Make Lab, with a mix-up, a pause and a reload mid-round;
  - all 18 finds and the 3 new keepsakes displayed together, at least 24 cm apart and 12–32 cm in size, each inspectable;
  - display everything, put away, reorder (including by keyboard), with ownership unchanged;
  - replays without duplicates, with Campus Life and the Goose case untouched;
  - the room exit reachable from the cabinet, the door shelf and the desk;
  - export and restore into a fresh profile keeping the zine and the whole collection;
  - seven invalid imports (oversized text, out-of-range sticker, control character, duplicate or unowned display, framed zine without a design, partial tray) refused, with progress unchanged;
  - a two-tab takeover;
  - phone touch emulation: tapping Dev, and the zine editor and display list fitting 390 px.
- **Single-file build:** `dist-single/College-Town.html` (968 kB). Opened from disk, it showed “LEVEL 1 · v0.10” and saved (schema 6 after a reload).
- **Installed and offline:** the service worker controlled the page, and a reload with the network off opened the game.
- **Performance route** (five minutes on the quad): 303.6 s, 58 rounds, average 13.63 fps, median 66.7 ms, p95 116.7 ms, 358 frames above 100 ms, 704×396, 0 page errors, no test hooks. That is software rendering on this container, so it can’t be compared directly with earlier containers.
- **Same machine, fixed scenes** (`verification/v0.10/scene-comparison.txt`): the quad and the wide room view within about 3% of v0.9; the Beanery view (now with Dev) and the cabinet view about 14–15% slower.
- **Packages:**
  - `College-Town-v0.10-built-site.zip`, SHA-256 `72977250d4ca78d21a8e8101c5670f8ef93bcefe518323336dc0f6feb6c5f126`;
  - `College-Town-v0.10-single-file.zip`, SHA-256 `8bf271840e74f68e2a3b075562454e78ef69e0766bd0fd592b78255a4af7ae4e`.
- **NOT TESTED:** a real iPhone or Android phone (touch is emulation only), Safari, Firefox, and a human playtest of the new activities.

Evidence is in `verification/v0.10/`.

## Built — v0.9 friendlier characters and easier touch play (Claude Code, 2026-11-08 to 2026-11-10)

How it started: on 2026-11-08 Jason's "VG AUTONOMYv1" asked for autonomous improvement toward the approved Little Doctors cartoon 3D look (as a visual reference only). He then withdrew it with "Game wrap-up prompt v1", and the work was checkpointed. On 2026-11-10 he asked to "take this game to the next phase of completion". That is this release. The scope is College Town only: no new level, no save-format change (still schema version 5), and nothing deployed.

- **Characters:**
  - Every neighbor is a rounder cartoon figure: smooth head and tapered body; eyes with whites, pupils and a highlight; brows, cheeks and a smile; rounded shoes and hands.
  - Theo's beanie and Ines's head wrap sit above the eyes.
  - Statues keep a plain stone face.
  - The mirror portrait and the group photo use the same face.
  - The Little Doctors demo (`cartoon-demo.html` at `ca03b80`) was read once for reference. That repository was not changed.
- **Scenery:** hedges, trees and planter bushes use smoother shapes.
- **Touch and mouse:**
  - Tap or click something nearby to use it. The tolerance is in metres along a person's or door's height, so a face, legs or the edge of a door works up close. Reach is unchanged, and small finds still must be in plain sight. The browser's follow-up click after a tap is swallowed so it can't press a button in the panel that just opened.
  - With the mouse locked, a click uses what the crosshair is on.
  - The touch stick is circular, with a small dead zone and a gentle curve. Pushing past the rim is no longer faster than full speed.
  - A thumb anywhere in the lower left of the scene becomes the stick where it lands, and a quick tap there still uses things.
  - Walking eases in and out (about a fifth of a second) and stops completely. Gentle pushes creep, and there's no momentum through doors.
  - The guide, the look hint and the README describe tapping.
- **Version:** 0.9.0; the game shows v0.9; the offline cache is renamed so installed copies update.
- **Performance trim:** after a same-machine comparison showed v0.9 slower than v0.8, heads, limbs, torsos and foliage use fewer segments (statues fewer still), with no visible change at talking distance.

Bugs found and fixed during v0.9:
- A stick pushed beyond its rim walked faster than full speed (found by the new unit test).
- A tap's follow-up click could press a button in the panel it opened.
- Taps were timed when handled rather than when they happened, so a slow frame could turn a tap into a hold.
- Review findings (an independent review agent found nothing high-severity; all of these were fixed): tap tolerance a fixed pixel circle, so misses up close; slow stick pushes snapped to zero; floating-stick taps ignored; a click did nothing with the mouse locked; momentum through doors with reduced motion; hats covering the larger eyes; floating stick active where the stick is hidden; iOS might not send a click after a canvas tap.

Details invented in v0.9 (Jason should review): the character face design (eye whites, highlights, cheeks, smile) and the guide's wording about tapping.

Verification (v0.9, Linux cloud container, Node 22.22.0, headless Chromium 153.0.8010.12 with SwiftShader):
- **Type check and production build:** PASS. `assets/index-BjT__ZHG.js` 902.81 kB (gzip 263.37 kB), `assets/index-f2wqKj3h.css` 21.30 kB. The >500 kB advisory remains.
- **`npm test`:** 60/60 PASS: the 55 earlier tests plus 5 new touch-stick tests (dead zone, circular, smooth growth, fine control, knob stays in the ring).
- **`node tests/browser.mjs`:** 26/26 PASS with no page errors.
- **`node tests/campus.mjs`:** 20/20 PASS with no page errors.
- **`node tests/controls.mjs` (new):** 10/10 PASS with no page errors:
  - clicking a person off-centre talks to them, and clicking the sky does nothing;
  - dragging never uses anything;
  - things out of reach aren't used;
  - tapping a face or legs up close works (this check fails on the earlier fixed-pixel tap code);
  - with the mouse locked, a click uses the crosshair target;
  - walking glides briefly and then stops for good;
  - the statue still blocks you;
  - phone emulation: the floating stick appears under the thumb, walks and returns home; a tap on Rosa opens her panel; the fixed stick and two-finger look still work.
  - The phone tap uses real touch timestamps 100 ms apart, because each automation command waits for a slow software frame.
- **Single-file build:** `dist-single/College-Town.html` (925 kB). Opened from disk, it showed "LEVEL 1 · v0.9", said "Saved" after a walk, and IndexedDB held the new position (schema 5) after a reload. No page errors.
- **Installed and offline:** the production build served over http was controlled by the service worker, the manifest listed its icons, and a reload with the network off still opened the game.
- **Performance** (`node tests/performance.mjs`, the same five-minute quad route, software rendering on this container):
  - v0.9: 300.4 s, 56 rounds, average 11.91 fps, median frame 83.3 ms, p95 150 ms, p99 200 ms, 629 frames above 100 ms, settled at 704×396, 0 page errors, no test hooks.
  - v0.8 on the same machine, the same day: 13.24 fps, median 66.7 ms, 367 frames above 100 ms.
  - v0.9 before trimming detail: 10.57 fps, 831 frames above 100 ms. The rounder characters and smoother foliage were trimmed after this measurement.
  - So v0.9 is about 10% slower than v0.8 here. Software rendering pays for every triangle; a phone GPU should not, but that is unmeasured.
  - The v0.8 figure of 18.84 fps recorded earlier came from a faster container.
- **Packages:** `College-Town-v0.9-built-site.zip`, SHA-256 `6478067b215d3363e6d47c8b9d2a4733bfe7b9b0205e959a238e734de8b12c7f`; `College-Town-v0.9-single-file.zip`, SHA-256 `542091340a9af702a967b13f6b597001dbaeb50662cd6fb69898065f3654b0cd`. The built site contains no test hooks.
- **Screenshots** of Theo, Gus and Ines up close, the portraits, and a before/after of Theo were checked by eye.
- **NOT TESTED:** a real iPhone or Android phone (so the touch changes are emulation-only), Safari, Firefox, and a human playtest.

Evidence is in `verification/v0.9/`.

## Built — v0.8 complete app (Claude Code, 2026-11-06)

Jason: "Please make the full and complete app with all components and improve anything you can." Scope: College Town only, with no new level and no save-format change.

- **Plays from one file, no server:** `npm run build:single` packs the whole game into `dist-single/College-Town.html` (`scripts/single-file.mjs` inlines the script, styles and icon). Double-click it to play. In Chromium it was opened straight from disk (file://), walked, saved, and the save was still there after a reload.
- **Installable and offline when hosted:**
  - The manifest has real 192 and 512 px PNG icons (`scripts/icons.mjs`) plus an Apple touch icon.
  - A service worker (`public/sw.js`, production over http/https only) fetches the network first and keeps the last copy of each file, so a hosted copy opens offline.
  - Saves stay in IndexedDB and are never touched by it.
- **How to play:** a new guide covers getting around on a computer and a phone, the three levels, stories and keepsakes, Campus Life, your room and saving. It opens by itself once, on a brand-new visit (remembered with localStorage in that browser only), and any time from the title screen or the menu.
- **"Return to town"** now shows for any saved visit, not just ones with finds.
- **Finishing everything** (all 18 keepsakes, all three stories, all ten badges) gives a notice and hangs a framed "With honors" certificate in Room 2B. You can read it there, and it leads to the credits.
- **Visual pass:**
  - The Student Commons windows were inside the wall and invisible; they now show, with frames. The Commons also gains posters, plants, a big rug and a bookshelf.
  - Apartment 3B's window shows, and the apartment gains a rug, a lamp, a plant, books, cushions and a picture.
- **Version:** 0.8.0, and the game shows v0.8. The save schema is unchanged (version 5).

Details invented in v0.8 (Jason should review): the guide and certificate wording; the Commons posters (Writing Center, Night Market, Wellness walk-in hours 4–7 pm).

Verification (v0.8, Linux cloud container, Node 22.22.0, headless Chromium 153.0.8010.12 with SwiftShader):
- **Type check and production build:** PASS. `assets/index-D4DCJxUI.js` 897.30 kB (gzip 261.34 kB), `assets/index-D05qDryQ.css` 21.25 kB.
- **Single-file build:** `dist-single/College-Town.html` (896 kB). Opened from disk (file://), it showed "LEVEL 1 · v0.8" and the first-time guide; after "Let's go" and a walk, IndexedDB held the moved position after a reload. No page errors.
- **Installed and offline:** the production build was served over http.
  - The service worker took control of the page, and the manifest lists the new 192/512 px icons.
  - With the network switched off, a reload still opened the game.
  - This check found a bug: the worker never registered, because the game starts after the page's load event. It is fixed.
- **`npm test`:** 55/55 PASS.
- **`node tests/campus.mjs`:** 20/20 PASS with no page errors. The 18 Campus Life checks still pass, plus two new ones:
  - Finishing everything shows the certificate in Room 2B, it can be read, and it leads to the credits.
  - The guide opens by itself only on a brand-new visit; a saved visit says "Return to town" and skips the guide; the menu opens the guide any time.
- **`node tests/browser.mjs`:** 26/26 PASS with no page errors.
- **Performance (`node tests/performance.mjs`,** the same five-minute quad route): 305.6 s, 60 rounds, average 18.84 fps, median frame 50 ms, p95 83.4 ms, p99 133.3 ms, 171 frames above 100 ms, settled at 704×396, 0 page errors, no test hooks. This is software rendering on a container that varies between runs, so it is not phone evidence. The route now clicks "Let's go" past the first-time guide.
- **Packages:**
  - `College-Town-v0.8-built-site.zip`, SHA-256 `b311b32f618934638606638becf399a5d764b187732785c22f8e072dd5ed1bed`;
  - `College-Town-v0.8-single-file.zip`, SHA-256 `e912355d3d1db4824eb8d5f9e6085dfb864c07bc01b0a92eab8e1fab553359b4`.
- **NOT TESTED:**
  - a real iPhone or Android phone, including adding to the home screen;
  - Safari and Firefox. Safari's handling of IndexedDB in a file opened from disk is unknown;
  - a human playtest.

Evidence is in `verification/v0.8/`.

## Built — v0.7 Campus Life (Claude Code, 2026-11-06)

Jason authorized "CT EXPANDv1": ten educational activities inside College Town, as one integrated expansion and not ten separate games. Everything uses the existing engine, navigation, save system, art style and controls. No new level was added: the activities sit in Level 1 and Level 2 places.

**New places**
- **Student Commons** (new interior): through the gate between the Make Lab and Halvard Hall, behind the statue. It holds the counseling desk with Ms. Adeyemi, the bursar's window, the Wellness Center, the Common Kitchen, the events office and a Campus Life board.
- **Apartment 3B, Maple Street** (new interior): reached by the crosswalk on the south side of the quad.
- **New spots in existing places:**
  - the Beanery chess table and café counter on the quad;
  - the ecology field kit by the ginkgo;
  - Ines's Time Machine box on the Hollis Library archive desk;
  - the room planner in Room 2B.
- Centennial Night shows the Commons as closed for the party.

**The ten activities.** Each has a complete scenario with feedback, a result screen, replay, saved progress (plays, best score 0–100, done at 60+, milestones), a badge and an earned decoration for Room 2B.
1. **Counselor's Files** (Commons): three student files per round, from a pool of six. Ask three of four interview questions, recommend one of six pathways and a first step, then see "a few years later". Several pathways fit each student; a four-year degree is never the only right answer.
2. **Real-World Apartment** (Apt 3B): pick one of three places, then plan three months of food, transportation, savings and renter's insurance against a take-home income.
   - Each month brings three events from a nine-event deck: a cracked phone, roommate dishes, a cold snap, an extra shift, a birthday, transport trouble, price rises, a leak, a late paycheck.
   - Going below zero charges a fee and offers four recovery options.
3. **Bursar's Aid Lab** (Commons): sort every line of three award letters into free money, loans or work-study, reading the fine print (including a first-year-only award and a Parent PLUS loan).
   - A table compares net prices; the player chooses a school and gives true reasons.
   - A loan explorer uses the standard amortization formula at an illustrative 6.5%. A disclaimer says this is not financial advice.
4. **Common Kitchen** (Commons): three recipes. Shop on a $12 budget with a MyPlate balance meter, then order the prep steps (unsafe orders are explained).
   - Cooking is turn-based: heat, stirring, scorch, and a thermometer target of 165°F for poultry and reheating, 160°F for egg dishes. Then store the leftovers.
5. **Wellness Center** (Commons): a Monday–Friday week. Each day has a moment to handle; each evening, pick two activities and a bedtime, which change energy, stress, mood, readiness and connection.
   - The week includes a friend who needs support and an overwhelmed night with a choice to seek help.
   - A disclaimer gives the 988 Suicide & Crisis Lifeline and emergency services. No diagnoses.
6. **Campus Time Machine** (library archive): place 18 objects in six decades (1926, 1946, 1962, 1972, 1990, 2026) using the clues they carry, then spot the out-of-place object in three scenes.
   - Each decade unlocks "Documented history" with a named source, kept separate from "College Town story (fiction)".
7. **Oddities Trail** (quad), extending the mystery system: "The Morning Chess Game".
   - Collect five clues from the board, the sugar jar, the café counter, and new interview topics with Rosa and Theo, kept in a notebook that is saved between visits.
   - Pin a hypothesis plus two supporting clues; wrong hypotheses are ruled out by evidence. Then name the players: Kit, and Priya from the Make Lab.
8. **Your Corner** (Room 2B), extending the room planner, which keeps all existing arrangements:
   - planner tabs for furniture, a three-keepsake display shelf by the door, and six wall paints;
   - nine earnable decorations;
   - five room goals (reading nook, plant by the window, clear path from the door to the desk, display, paint) and Theo's room tour.
9. **Courtyard Pop-Ups** (Commons events office): pick one of three events and lay out stations on a 4×3 courtyard grid.
   - The walkway must stay clear; food and sound need the power outlets; trash goes next to food; there is a budget and three volunteers.
   - Then three twists drawn from rain, a power trip, a food line and a slow start. Success leaves a pop-up stand on the quad.
10. **Campus Ecology** (quad field kit): sample two plots with eight quadrat throws each and compare them by your own data.
    - Choose one of three changes, predict, and run three seasons against a control plot.
    - Pick the conclusion the data supports; the claims that overreach, ignore the control or cite something unmeasured never pass.
    - Recommending a no-mow strip makes a pollinator strip appear on the quad.

**Shared progress**
- The journal has a Campus Life tab listing each activity, where it is and how to get there. Where next suggests the next activity.
- Badges show in the journal. Earned decorations appear in the planner; locked ones say how to earn them.
- The credits gain a Campus Life line.

**Save schema v5** adds `acts` (per activity: plays, best, done and milestone flags from a fixed list) and `corner` (wall paint and up to three displayed keepsakes the player owns).
- Version 4 saves migrate with empty progress. Versions 1–3 still migrate through version 4.
- Validation rejects unknown activities, out-of-range scores, "done" without a play, unknown flags, keepsakes you don't own on the shelf, and earned decorations placed before they are earned.

**Facts used** (Jason should review, and the history topics should get the qualified review this file asks for):
- **Food safety:** poultry 165°F, egg dishes 160°F, reheated leftovers 165°F, refrigerate within 2 hours, the 40–140°F danger zone, don't wash raw poultry (USDA FSIS); 20 seconds of handwashing (CDC); MyPlate proportions (USDA).
- **Health:** adults need at least 7 hours of sleep (CDC); 150 minutes of moderate activity a week (U.S. Physical Activity Guidelines, 2018); 988 Suicide & Crisis Lifeline (launched 2022).
- **Financial aid:** Pell Grants are need-based and not repaid; on subsidized loans, interest is covered while enrolled at least half-time; unsubsidized interest accrues; Parent PLUS loans are in the parent's name; work-study is earned. All school names and amounts are invented and labeled illustrative.
- **History:** radio broadcasting began in 1920; ballpoint pens went on sale in the U.S. in late 1945; the GI Bill was passed in 1944; slide rules and punched cards were in use in 1962; Title IX was passed in 1972; the Basic Educational Opportunity Grant was created in 1972 and renamed the Pell Grant in 1980; scientific pocket calculators arrived in 1972; the ADA was signed July 26, 1990; 1.44 MB floppy disks; online catalogs replaced card catalogs.
- **Nursing:** an associate degree in nursing leads to RN licensing.
- **Ecology:** the directions of effect (less mowing helps bees, night lighting harms moths, leaf litter shelters insects) follow published field studies. The model and its numbers are made up and labeled.

These facts are from general knowledge; this session did not re-check them online.

**Details invented in v0.7** (Jason should review):
- Ms. Adeyemi; Kit; Jordan the roommate; Mr. Pruitt the landlord; Kai.
- The six student files; the award letters and Northgate State; the events and twists.
- The Student Commons and Maple Street; every amount of money; all activity wording.
- Priya (already mentioned by Gus) as a chess player.

**Independent review of v0.7.** A separate review agent found no way to write an invalid save, and no high-severity defects. Every finding was fixed:
- **Medium:**
  - Oddities could strand you on the "who" step without the café clue; that screen now has a Back button.
  - Keyboard focus jumped to the top after every redraw. It now stays on the same control, and the aid sliders stay usable from the keyboard.
  - Aid sorting was shown by color only; each line now also says "✓ Correct" or "✗ Not quite".
  - Ecology rewarded recommending a change the data didn't support.
  - Apartment recovery options could be repeated forever. Each is now usable once, and a fifth option was added.
  - The yoga mat blocked walking.
- **Small:**
  - The apartment door sat in the wrong place, with its sign above the ceiling.
  - A power-trip twist could come up with nothing plugged in.
  - Wellness's "planned" milestone was given even without planning, and the supportive choice for Kai now also mentions 988.
  - The bean bowl mentioned an onion it doesn't use.
  - "Smartphones in the 2000s" is now worded more carefully.
  - A certificate no longer counts as a good fit for Luis's RN goal.
- The browser tests themselves found one more bug: the first visit to the chess board didn't show the sugar-jar clue until you reopened it.

Verification (v0.7, Linux cloud container, Node 22.22.0, headless Chromium 153.0.8010.12 with SwiftShader):
- **Type check and production build:** PASS. `assets/index-DhJ3O6D4.js` 891.65 kB (gzip 259.42 kB), `assets/index-R1_ZBm3e.css` 20.77 kB. The >500 kB advisory remains.
- **`npm test`:** 55/55 PASS. That is the 39 earlier tests (updated for schema v5) plus 16 new Campus Life tests:
  - schema v5 migration and rejection rules;
  - best score, plays and the pass mark;
  - decorations unlocked only when earned;
  - display and paint limits;
  - each activity's rules: budget math and overdraft fixes; net price, parent loans and the loan formula; the safe prep order, 165°F and scorching; sleep effects; pathway fit; decades and fiction labels; ecology claims against the data; the deduction rules; the pop-up layout rules; room goals and the clear path.
- **`node tests/campus.mjs`:** 18/18 PASS with no page errors.
  - Every new spot was reached on foot.
  - All ten activities were played to the end through the real buttons, each earning its badge; mistakes were caught along the way (an unsafe prep order, raw chicken refused, a blocked walkway, a wrong hypothesis, a wrong decade).
  - The pop-up stand and pollinator strip appear in 3D, and the room shows its paint and display shelf.
  - The journal shows 10 of 10.
  - Progress survives a reload and a backup round trip; a v0.6 save upgrades, and a v0.6 save holding an unearned decoration is rejected.
  - Clues persist after leaving mid-round.
  - At 390-pixel phone width there is no sideways scrolling and no tiny buttons.
  - Keyboard focus starts on a button and stays put after a redraw.
- **`node tests/browser.mjs`:** 26/26 PASS with no page errors. The Level 1–3 regression checks now expect save version 5, and the fake v0.4 backup in one check no longer carries v0.7 fields.
- **Packaged built site:** `College-Town-v0.7-built-site.zip` (SHA-256 `a1385c155557481030ed9df7804da0898df4e437e44e4362f78d32b91ead76be`) served with `python3 -m http.server`: "LEVEL 1 · v0.7", all ten Campus Life entries in the journal, all requests 200, no page errors, no test hooks.
- **Performance:** not re-measured. v0.7 adds two small interiors and panel-based activities; the quad gains a few small props.
- **NOT TESTED:** a real iPhone or Android phone, Safari, Firefox, and a human playtest of the activities' difficulty and fun.

Evidence is in `verification/v0.7/`.

## Built — v0.6 polish of Levels 1–3 (Claude Code, 2026-11-05)

Jason's "VG PORTFOLIOv1" queue (project 11) asked for polish of the existing three levels before any new level:
- correct the version metadata;
- make navigation clear while following the optional cases;
- strengthen the callbacks between keepsakes, the room, the capsule and the credits;
- explain what the player can do next;
- make saves dependable across tabs and interrupted sessions;
- check performance and comfort on a real iPhone or mobile GPU.

No new level, area, character, keepsake or save field was added.

- **Version metadata:** `package.json` said 0.1.0 while the game was v0.5. It is now 0.6.0, and the game shows v0.6.
- **Next step:** once you start an optional case, a small line under the location says what to try next, where it happens, and which door or Night Bus ride gets you there. It only covers the case on the level you're on, and nothing shows before a case is started.
- **Journal "Where next" tab:** the journal now opens here. It shows each level's story state, its next step and how to get there, plus keepsakes found per level. It also lists rewards waiting in Room 2B: the Blue Duck print to hang, the lantern to place, and the group photo.
- **Callbacks:**
  - The group photo above the bed in Room 2B can be looked at; it leads to the credits.
  - The credits, the photo and the journal name the keepsake you wrote about for 2126 and where you found it.
  - The stage lists where each keepsake was found.
  - In your collection, keepsakes are tagged "IN YOUR 2126 NOTE" and "ON THE DISCOVERY SHELF".
  - After sealing, Ines has a new line about your note.
- **One tab at a time:** before, two open tabs each wrote their own copy of the visit, so the tab that wrote last could erase a keepsake found in the other. Now the playing tab holds a browser lock (Web Locks).
  - A second tab shows "College Town is open in another tab" with "Play here instead".
  - Choosing it asks the first tab to save and step aside. The first tab then stops writing and offers to take the visit back, reloading with everything the other tab found.
  - If the first tab doesn't answer within 3 seconds, the lock is taken anyway.
  - Browsers without Web Locks (older than Safari 15.4, Chrome 69 or Firefox 96) keep the old one-tab advice.
- **Interrupted sessions:** your position is saved the moment the page is hidden or closed, not just every second, because phones can end a background tab without warning.
- **Save schema:** unchanged (version 4). Saves and backups from every earlier version still load.

Details invented in v0.6 (Jason should review): Ines's line about your note ("A visitor's note about…"); the wording of the next-step and "Where next" text.

**Independent review of v0.6.** A separate review agent found no high-severity defects. Every finding was fixed:
- **Medium:** pressing Escape on the "open in another tab" panel could close it and leave a blank page. The panel now cannot be closed, and the browser check presses Escape to confirm it.
- A tab whose lock had been taken could still write once. It now stops writing first, and a stolen-lock tab never writes.
- Stepping aside took effect only after pending writes finished. It now takes effect at once. The unit test for this also caught a late write that flipped the status back to "Saved", which is fixed.
- A browser that refuses Web Locks (for example, with site data blocked) showed a false "open in another tab". It now plays on as browsers without locks do.
- If the last save had failed, the stepped-aside tab still said "saved". It now says so honestly and offers a backup.
- Ines mentioned her catalog card even when it wasn't in the capsule.
- "1962 Hollis Society pin" was lowercased in sentences.
- Bus directions were given from indoors. They now say to head back out first.
- There was no feedback while taking over.
- In the HUD, the direction came before the hint. It now follows it, as directions ("The Make Lab door is on the quad.").

Verification (v0.6, Linux cloud container, Node 22.22.0, headless Chromium 153.0.8010.12 with SwiftShader):
- **Type check and production build:** PASS. `assets/index-fySy2I7u.js` 779.42 kB (gzip 219.63 kB), `assets/index-CM62CnJB.css` 15.23 kB. The >500 kB advisory remains.
- **`npm test`:** 39/39 PASS. New tests cover:
  - stepping aside: a queued write still lands, later writes and restores are refused, and the status stays "Open in another tab";
  - next steps for every Level 1–3 stage and its place;
  - directions within and between levels, including from indoors;
  - the capsule-note wording, with capitals kept;
  - Ines's line with and without her catalog card.
- **`node tests/browser.mjs`:** 26/26 PASS with no page errors. The 23 earlier checks still pass; two were updated because the journal now opens on "Where next". Three checks are new:
  - The next-step line is hidden before a case starts, names the Make Lab step, follows you into the lab and is not shown on another level. The journal's Where next tab lists all three levels.
  - Two tabs in one browser: the second waits, and Escape doesn't close its panel. An unsaved find in the first tab reaches the second. The first tab stops writing and can't open menus. A find made in the second tab isn't overwritten, and taking the visit back reloads the first tab with everything.
  - Hiding the page saves your position at once, and a reload starts there.
  - The Level 3 check now also covers the room photo (looked at, leading to the credits), the credits and Ines naming your capsule keepsake, and the collection tag.
- **Packaged built site:** `College-Town-v0.6-built-site.zip` (SHA-256 `1ab05e3485f4fb07fdd397a81fd351d61e9272a38278d0c38c966e800fb0d9c3`) was served with `python3 -m http.server`. Results:
  - title "College Town", "LEVEL 1 · v0.6", walking saved ("Saved");
  - a second tab showed the takeover panel and took over, and the first tab stepped aside;
  - all requests 200, no page errors, no test hooks.
- **Screenshots** (desktop 1280×800 and phone 390×844) of the next-step line and the Where next tab were checked by eye. On a landscape phone shorter than 500 px, the bottom HUD (and so the next-step line) is hidden, as before. The journal is the way there.
- **Performance:** the performance route was not re-run. v0.6 adds text and no 3D content.
- **NOT TESTED:** a real iPhone or Android GPU (no device is available to this cloud session), Safari, Firefox and a human playtest. Two tabs were tested only in Chromium.

Evidence is in `verification/v0.6/`.



Jason asked to "continue until complete". Both mysteries build toward the college's hundredth birthday, so v0.5 adds a finale that pays that off and closes the story.
- **Getting there:** the Night Bus now offers three destinations from wherever you are: the Old Quad (Level 1), Library Hill (Level 2) and Centennial Night (Level 3). Nothing is locked; the party works whether or not the earlier cases are solved, and dialogue adapts if they are.
- **Centennial Night:** the Old Quad rebuilt at night. The quad builder takes a night setup, so all the architecture is shared. It has starlight and moonlight, lit windows everywhere, bunting and string lights criss-crossing the square, glowing paper lanterns, lamp light pools, and a stage with a "100 YEARS · COLLEGE TOWN · 1926–2026" banner. Dev runs a Night Owl pop-up stall by the Beanery. Fireworks burst over the Make Lab and Halvard Hall with a soft pop, and a very serious mallard sits by the statue. The Make Lab and Halvard doors show "closed for the party" notes.
- **All six neighbors** are on the quad in party hats, each with new party dialogue. Dev explains firework colors.
- **Six party keepsakes, two rare:** centennial button, foil confetti star, kazoo, paper party hat, rare 1926 opening-day ticket (behind the notice board), rare curled drake feather (near the mallard). There are eighteen in all.
- **"The New Capsule"** (optional): Ines starts a capsule for 2126. Ask at least three neighbors what they'd add; each answer is a small character beat. Then choose one of your keepsakes to write a note about (the keepsake stays on your shelf), or a note about the night, and seal it at the stage. Sealing shows a group photo of everyone (two rows, your avatar included) and the credits; the photo then hangs above the bed in Room 2B.
- **Credits:** idea, planning and direction by Jason Moon. The Level 1 plan, Gus, Theo, Rosa and the goose mystery come from Jason's College Town planning, with ChatGPT. The Stage 1 prototype is by ChatGPT/Codex. Claude Code built Levels 1–3 and wrote the Level 2–3 story, Ines, Sam and Dev.
- **Save schema v4:** adds `case3` (contributions, your chosen item and "sealed"). Version 3 saves migrate with an empty `case3`; versions 2 and 1 still migrate.

**Independent review of Level 3.** A separate review agent found no way to corrupt a save. Its confirmed findings were fixed:
- the six party keepsakes had no 3D models;
- Room 2B's shelves held only 12 of the 18 finds (now three shelves of six);
- "Somewhere in undefined" in the journal;
- Level 3 talk notices not showing;
- every window lit despite the "closed for the party" notes (the Make Lab is now dark; Halvard has a few lamps on);
- indoor walking speed at the party;
- a hidden back banner and reversed stage steps;
- firework pops during menus;
- Theo and Rosa mentioning corrections the player hadn't helped make.

It also flagged that the credits overstated Claude Code's part. They now credit Jason's planning, with ChatGPT, for the Level 1 plan, Gus, Theo, Rosa and the goose mystery. Jason should confirm he wants his full name, "Jason Moon", in the credits; it comes from his own writing preferences.

Verification (v0.5, same container as v0.3–v0.4):
- **Type check and production build:** PASS. `assets/index-Du3tgJNw.js` 771.20 kB (gzip 216.69 kB).
- **`npm test`:** 33/33 PASS. These add the v3→v4 migration (with a realistic v0.4 save), case3 consistency, item choice rules, contribution text and Level 3 hints.
- **`node tests/browser.mjs`:** 23/23 PASS with no page errors. The new Level 3 check rides the bus there and picks up all six party keepsakes, confirming each has a visible model and the journal shows no "undefined". It then starts the capsule with Ines, gathers four contributions, confirms the seal button is disabled until a keepsake note is chosen, seals, and opens the photo, credits and journal. Finally it rides back and checks that the group photo hangs in Room 2B and every keepsake has a shelf spot. The backup check now also restores a version 3 backup.
- **Frame rate:** at a fixed 70% render scale on the dev server, Centennial Night ran about 17% slower than the daytime quad (5.1 vs 6.2 fps) because of extra decorations, particles and point lights. One of its two point lights was then removed.
- **Packaged built site:** `College-Town-v0.5-built-site.zip` (SHA-256 `724a0db70645bc9dbbc8e53d029bf7b52869d11703bf88bf1f4a6acce442efb2`) loaded from a static server with all requests 200 and no errors.
- **Not tested:** Firefox, Safari, physical devices and human playtest.

Evidence is in `verification/v0.5/`.

Details invented in v0.5 (Jason should review): the party itself; what each neighbor contributes; Sam's toast; Dev's firework chemistry line (red from strontium, green from barium, blue from copper compounds, yellow from sodium: standard pyrotechnics facts); the mallard; the 1926 ticket; the credits wording.

## Built — v0.4 story and life pass (Claude Code, 2026-11-01)

Continuing Jason's request to keep improving the graphics, story and characters:
- **Threads between levels:** Theo (Level 1) shares the time-capsule legend and points to the kiosk on Library Hill until you've checked the dates. After that he offers his correction instead. Gus suggests visiting Ines at the Hollis Library once the Level 1 case is closed or you've met three people.
- **Epilogue:** once the capsule is opened, a small brass plate appears on the statue's base: "& DEAN, A VERY SERIOUS DUCK · 1962, added by Facilities."
- **The exhibit** now offers three of the twelve 1962 student letters (Ruth, class of '64, on the clanking Halvard radiator; a hungry engineering student hoping for flying cars; J.T., whose first Make Lab radio only picks up the weather).
- **More life:** when you're not nearby, neighbors glance around, and Rosa looks up at her lamp now and then. One lamp near Rosa on Library Hill flickers. Clouds drift and three birds circle over the quad. A parked Night Bus waits at both stops, with lit windows at night. Reduced motion turns all of this off.

Details invented in v0.4 (Jason should review): the three student letters and their signers; the brass "& Dean" plate added by Facilities.

Verification (v0.4, same container as v0.3): type check and production build PASS (`assets/index-D_0yYr8F.js` 747.17 kB, gzip 208.46 kB). `npm test` 27/27 PASS. `node tests/browser.mjs` 22/22 PASS with no page errors; the Level 1 talking check now covers Theo's legend topic, and the capsule check now covers the student letters, the Dean plate and Theo's topic switching to the correction. The packaged `College-Town-v0.4-built-site.zip` (SHA-256 `9f95e0d52b7462d1720a4bc7b21b0fe720a6d2123cc4eb8686bc0825c172bfe1`) loaded from a static server with all requests 200 and no errors. Evidence is in `verification/v0.4/`. The performance route was not re-run for this pass, which adds only small animated details. Firefox, Safari, physical devices and human playtest: NOT TESTED.

## Built — v0.3 Level 2 (Claude Code, 2026-11-01)

- **Getting there:** the Night Bus. Its dialog offers Library Hill (Level 2, evening), the Old Quad (Level 1, afternoon) or home. Nothing is locked, and a caption covers the ride ("Later that evening…").
- **Library Hill, one lighting condition (dusk):** deep blue sky with a sunset band, about 420 stars, a glowing Moon, moonlight shadows, two warm point lights, and additive light pools under six lamps. Also the Hollis Library's columned limestone portico with glowing arched windows and centennial banners, a bronze sundial ("Moved here 1988"), a fountain with moving water, the Night Owl noodle truck (string lights, stools), a telescope terrace, a poster kiosk, benches, hedges, string lights, moths circling the lamps and a lit-window skyline.
- **The Hollis Library interior:** book-spine shelves, green banker's lamps, chandeliers, a coffered ceiling, starry arched windows, the archive desk, a microfilm reader, the Writing Center, a returns cart and an exhibit case that fills when the case is solved.
- **Characters:** Ines Okoro (archivist), Sam Whitfield (Writing Center tutor, history grad student) and Dev Raman (runs the noodle truck; former engineering student; stargazer). Rosa Delgado appears on her evening shift with her own topics. Each new character has background topics, one politely declined personal question and case topics. Gus, Theo and Rosa (Level 1) gain topics that react to Level 2.
- **Six findables, two rare:** paper crane, fortune slip, brass lens cap, four-leaf clover bookmark, rare 1962 library card, rare pocket star chart. Room 2B's collection shelves now hold all twelve. Finding all six on a level is celebrated.
- **Reward decoration:** the Centennial lantern appears in the room planner once the Level 2 case is solved.
- **Telescope view:** a simplified Moon and Jupiter with its four largest moons.
- **Save schema v3:** adds `case2` (Level 2 case notes) and allows the new areas, finds and people. Version 2 saves migrate (adding an empty `case2`); version 1 still migrates. The same IndexedDB database is used.
- **Engine:** Level 2 areas are built the first time you travel there. The HUD shows the level number, switches to a night style on Library Hill, and shows a tape-measure readout once Dev lends the tape.

### "The Hollis Time Capsule" as built

The kiosk's centennial poster (1926–2026) starts the case. Theo's zine, a secondary source, repeats the legend that the capsule is under the Hollis statue. Ines checks the dates: the statue was dedicated in 1971 (the Level 1 plaque now says so) and the capsule was sealed in 1962, so the legend can't be right. The microfilm reader shows the 1962 Quad Courier, a primary source: the capsule went "beneath the new sundial in front of the library." Sam explains how to weigh sources and suggests asking what changed since. The 1988 facilities log in Rosa's binder (written long before her time) says the sundial moved 20 feet north and its old base was paved over. Dev converts 20 feet to 6.096 meters (one foot is exactly 0.3048 m) and lends a tape measure. A ringed paving stone sits about 6.1 meters south of today's sundial. Rosa writes a work order and lifts it (no one digs without permission), and Ines opens the copper capsule with gloves. Inside are a class photo, a slide rule, twelve letters and a brass duck. Hollis's letter explains that a mallard drake named Dean wandered into the lab in 1962, and asks that he be included if anyone ever makes a statue. Nobody is blamed for the legend. Hints and a two-step reveal are in the journal; the reveal still leaves the lifting and opening to Rosa and Ines.

### Details invented in v0.3 (Jason should review)

- Ines Okoro, Sam Whitfield and Dev Raman, and everything about them: Ines started as a student shelving books; Sam is a history grad student who avoids "the d-word"; Dev studied two years of mechanical engineering and wired his own truck.
- The college was founded in 1926, so 2026 is its centennial. The library is the "Hollis Library".
- Prof. Hollis signs the letter "M. Hollis". Dean the duck, the slide rule, the twelve letters and the brass duck are new.
- The Quad Courier (the 1962 student paper) and its wording; the 1988 steps renovation and sundial move.
- Rosa works an evening shift moving lamp timers; she likes bats. She shows the 1988 log from the facilities binder; she did not write it.
- The noodle truck is called the Night Owl; Dev's fortune cookie says "Notice first."

### Facts used in Level 2

- One international foot is exactly 0.3048 m, so 20 ft = 6.096 m. This was fixed by the 1959 international yard and pound agreement (checked: Wikipedia, "Foot (unit)").
- Aging wood-pulp paper gives off vanillin and benzaldehyde, part of the "old book smell" (checked: Science History Institute, *Distillations*, "What's That Smell You're Reading?").
- Galileo observed Jupiter's four largest moons in January 1610. Bats are mammals and many eat insects. Moths gather at lamps on autumn evenings; fireflies were removed because they are a summer insect. Slide rules were common before pocket calculators. These are standard facts; the web-search limit was reached before they could be re-checked in this session.

## Built — v0.2 Level 1 (Claude Code, 2026-10-31)

- **Compact square:** the Old Quad expanded with the Make Lab, Halvard Hall (three floors), the Beanery café front with outdoor tables, a clock tower, the Hollis statue, a notice board with a communal pen, the art club table, two lawns, five trees (ginkgo, maples, greens) with falling leaves, pigeons, lamps, planters, benches, a bike rack, a street with a far-side row of buildings, the Night Bus stop, distant hills and skyline.
- **One lighting condition:** golden-hour autumn afternoon (low warm sun, long shadows, sky gradient, clouds). Interiors get window light and light shafts.
- **Interiors:** the Make Lab (experiment bench, Gus, chalkboard, cardboard robot, jar shelves, pegboard) and Room 2B in Halvard Hall (bed, desk, wardrobe, mirror, collection shelves, window view). Doors fade between areas; reduced motion makes it instant.
- **Three speaking NPCs** (written dialogue, no voice): Gus Albright (inside the Make Lab), Theo Park (art club table), Rosa Delgado (fixing a lamp). Each has background topics available without case progress, one personal question they decline kindly, and case topics. Heads turn toward the player.
- **Six findables, two rare:** rubber duck (v0.1 ID kept), brass bus token, ginkgo leaf, chess pawn, rare 1962 Hollis Society pin (behind the plinth), rare galaxy marble (Make Lab windowsill). No crouching or climbing. Any one can be featured on the Found & Favored shelf; all appear on the room shelves.
- **Six immediate starter decorations** (rug, fern, arc lamp, books, beanbag, side table) with simple placement on a 3×3 room grid, quarter-turn rotation and storage. Rugs share a spot with one object. New visits start with the rug, fern and lamp placed.
- **Modest avatar customization** at the room mirror: six skin tones, six hair styles (including a head wrap), six hair colors, six sweater colors, three glasses options. Shown as a portrait in the mirror and on the campus card.
- **Optional mystery, "The Goose That Wasn't":** described below. Hints and a two-step reveal are in the journal; no test screen, no repeat-visit gate.
- **Make Lab Experiment 02 ("Same pen?"):** four lanes (authorized doodle sample, communal board pen, Theo's marker, clean-margin blank) with patterned, text-labeled bands. The margin is only a blank, never an ink sample.
- **Journal** (J key or HUD button): case notes, finds (unfound ones say only which area), people met.
- **Procedural sound:** footsteps by surface, wind, birdsong in the quad, chimes, a duck squeak and UI sounds, all synthesized with Web Audio. Volume setting; 0 is silent.
- **Graphics:** three-step cel shading, canvas-painted textures (brick, paving, grass, planks, plaster), outlines, merged geometry batches per material (the room renders in about 15 draw calls), sky dome and sprites, blob shadows under people, glints on findables. Adaptive resolution steps 100/85/70/55% and switches to single-sample shadows at 70% or below.
- **Save schema v2:** current area, volume, avatar, room layout, case flags and people met. Version 1 saves and backups migrate automatically (duck, display, settings, position kept). Same IndexedDB database, store and key as v0.1. All v0.1 save-safety behavior is kept: serialized writes, failure banner, validated and confirmed restore, unreadable saves left untouched.
- `netlify.toml` (build `npm run build`, publish `dist`, Node 22) and an SVG favicon. Nothing has been deployed.

### "The Goose That Wasn't" as built

A doodled label on the plinth reads "HOLLIS'S GOOSE (honk!)". The player can examine four statue features (bill, neck, tail, size); each is phrased as a clue, not proof. Theo provides a reference card with dots from the communal notice-board pen and his marker, made with permission. Rosa removes the label under posting rules and provides an authorized prepared sample (inked corner plus clean margin). Experiment 02 shows the doodle is consistent with the communal pen and says explicitly that this cannot identify who wrote it; Theo and Gus reinforce that no one needs to be blamed. After at least two features, Rosa voluntarily shares her old bird-walk map ("Statue: goose?") and accepts the correction. No private-notebook snooping. With Rosa's note and the ink test, or after a reveal, Theo makes a corrected label for the notice board (Rosa approves it) and gives the Blue Duck print, which hangs in Room 2B and can be taken down in the planner.

### Details invented in v0.2 (Jason should review)

These are new fiction or design choices, not from Jason's plan:
- Gus stands inside the Make Lab, not in front of it.
- Theo's community college is named "Lakeshore Community College"; his part-time job is pulling espresso at the Beanery three mornings a week.
- Rosa's apprenticeship is four years with night classes, found through a cousin. She spotted cedar waxwings in the ginkgo.
- The statue plaque adds "Founder of the Make Lab · 'Notice first.'" The Make Lab sign says "EST. 1962", and the rare pin is a "1962 Hollis Society" pin.
- The "goose" claim traces to Rosa's old bird-walk map. Who drew the label is never determined.
- Gus mentions a first-year named Priya who is building the cardboard robot.
- The case closes with Rosa's note plus the ink test, or with the reveal; at least two statue features are needed before Rosa shares her note.

## Built — v0.1 baseline (ChatGPT/Codex)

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

**Update 2026-10-31 (Claude Code):** v0.2 is committed on `stage1-prototype`. `netlify.toml` makes a Git-connected Netlify build possible, but no site has been created or deployed.

**Update 2026-11-01 (Claude Code):** v0.3 (Level 2), v0.4 and v0.5 (Level 3) are committed on `stage1-prototype`. Still no deployment.

**Update 2026-11-05 (Claude Code):** v0.6 is committed on `stage1-prototype`. Still no deployment.

**Update 2026-11-06 (Claude Code):** v0.7 (Campus Life) and v0.8 (complete app) are committed on `stage1-prototype`. Still no deployment.

**Update 2026-11-10 (Claude Code):** v0.9 is committed on `stage1-prototype`. Still no deployment.

**Update 2026-11-11 (Claude Code):** v0.10 is committed on `stage1-prototype`. Still no deployment. `CURRENT_WORK.md` is the short working record.

**Update 2026-11-13 (Claude Code):** v0.11 is committed on `stage1-prototype`. Still no deployment.

**Update 2026-11-16 (Claude Code):** v0.12 is committed on `stage1-prototype`. Still no deployment.

**Update 2026-11-22 (Claude Code):** v0.13 is pushed (`00516d9`). The v0.14 and v0.15 commits on `stage1-prototype` are local on this computer and not pushed. Still no deployment.

**Update 2026-11-23 (Claude Code):** `ROADMAP.md` and v0.16 are committed locally on `stage1-prototype`, not pushed. Still no deployment.

**Update 2026-11-25 (Claude Code):** the v0.16 heavy-slot results and v0.17 (Level 4) are committed locally on `stage1-prototype`, not pushed. Still no deployment.

**Update 2026-12-05 (Claude Code):** v0.18 (move-in day) and the partial v0.17 full run are committed locally on `stage1-prototype`, not pushed. Still no deployment.

## Verification — v0.3 Levels 1 and 2, executed by Claude Code (2026-11-01)

Linux cloud container (4 CPUs; restarted since the v0.2 runs and measurably slower), Node 22.22.0, headless Chromium 153.0.8010.12 with SwiftShader software rendering. Evidence files are in `verification/v0.3/`.

- **Type check and production build:** PASS. `assets/index-Nhii8kee.js` 743.13 kB (gzip 206.95 kB), `assets/index-ldctXvVW.css` 13.43 kB. The >500 kB advisory remains.
- **Automated tests (`npm test`):** 27/27 PASS. They add the v2→v3 migration (and rejection of Level 2 data inside a v2 save), Level 2 areas, finds and people, case2 consistency rules, the lantern reward rule, hint branches (including the reveal and zine-skipped paths) and the 20 ft = 6.096 m conversion.
- **Automated browser suite (`node tests/browser.mjs`):** 22/22 PASS, no page errors. All 19 Level 1 checks still pass, plus three for Level 2:
  - the Night Bus both ways, with level labels;
  - all six Level 2 finds from walkable spots;
  - the full capsule case: kiosk, zine, Ines on dates, microfilm, Sam, Rosa's log, Dev's conversion, the tape readout at 6.1 m, the stone dialog, the work order, the opening, Hollis's letter, the exhibit, the journal, the lantern in the planner, and Theo's and Gus's reactions;
  - persistence after a reload into Library Hill, plus a confirmed backup restore round trip with the exhibit state checked.
- **Independent code review of Level 2:** a separate review agent found no way to corrupt a save. Every confirmed finding was fixed: hint order, the "coming soon" card after a reload, the stone distance text, the tape readout and screen readers, unearned reward placement, title styling after a mid-ride menu, the restore preview, collision gaps, and three story slips (autumn fireflies became moths at the lamps, Dean arrived "this spring", Rosa shows the 1988 log rather than having written it).
- **Performance (`node tests/performance.mjs`, the quad route):** 303.6 s, 56 rounds, average 10.99 fps, median frame 83.3 ms, p95 166.7 ms, 669 frames above 100 ms, settled at 704×396. 0 page errors. On this same restarted machine v0.2 (commit 1d26fc1) measured 11.38 fps with 606 frames above 100 ms, so v0.3 matches v0.2 within normal variation. The 16.41 fps recorded below came from the earlier, faster container. At a fixed 70% render scale on the dev server, the quad ran at 7.1 fps, Library Hill at 6.8 fps and the library at 8.3 fps. Software rendering only; real GPUs are unmeasured. See `verification/v0.3/performance.json`.
- **Packaged built site:** `College-Town-v0.3-built-site.zip` (SHA-256 `d6765a91a05f37c77da4f74807655b4f4addce9353400061af41edcf9cb9b03e`) was extracted and served with `python3 -m http.server`. It loaded with tab title "College Town", the quad rendered and walking worked. All requests returned 200, with no page errors and no test hooks.
- **Firefox, Safari, physical devices, human playtest:** NOT TESTED.

## Verification — v0.2 Level 1, executed by Claude Code (2026-10-31)

Linux cloud container (4 CPUs), Node 22.22.0, headless Chromium 153.0.8010.12 with SwiftShader software rendering. Evidence files are in `verification/v0.2/`.

- **Type check (`tsc --noEmit`) and production build:** PASS. `assets/index-bBYlQgUw.js` 661.33 kB (gzip 179.97 kB), `assets/index-CjLhjPQ-.css` 11.98 kB. The >500 kB chunk advisory remains; it is not a failure. See `verification/v0.2/build.txt`.
- **Automated state, room, case and lab tests (`npm test`):** 23/23 PASS, Vitest 3.2.7. They include v1→v2 migration, rejection of invalid avatars, rooms, case notes and conversations, placement rules, the hint order and the Experiment 02 comparison. See `verification/v0.2/unit-tests.txt`.
- **Automated browser suite (`node tests/browser.mjs`):** 19/19 PASS, no page errors. It drives real input and dialogs through: movement and collision; drag look and the Q turn; every findable picked up from a walkable spot, with the pin hidden behind the plinth; doors in both directions; conversations and polite declines; the full case (statue, Theo, Rosa, Experiment 02, Gus, corrected label, journal, notice board); the reveal path; room placement, rotation, storage and collision; the avatar; reload into the room; Experiment 01; save failure and malformed or failed imports; pointer lock; full-visit restore after loss; v0.1 backup upgrade; volume; phone touch, the action button and the planner layout; a decoration placed under the player; and Escape twice. See `verification/v0.2/browser-results.json`.
- **Independent code review:** a separate review agent read the v0.2 diff. Every confirmed finding was fixed, including a high-severity trap (a decoration placed where the player stands blocked all movement), geometry and texture leaks on room rebuilds, a door trip that could be undone by opening a menu mid-fade, Escape handling, focus management, and tests that checked less than their names claimed.
- **Performance (`node tests/performance.mjs`, same route as v0.1):** 300.2 s, 58 rounds, average 16.41 fps, median frame 50.1 ms, p95 100.1 ms, p99 150 ms, max 550 ms, 247 frames above 100 ms. 0 page errors; test hooks absent. The adaptive renderer settled at 704×396 (55%). For comparison, v0.1 in the same container averaged 17.32 fps at 896×503 with 728 frames above 100 ms. v0.2 draws far more scenery, so on this software renderer it reaches a similar frame rate by rendering at a lower resolution. That says nothing about real GPUs, where both are expected to run at full resolution. See `verification/v0.2/performance.json`.
- **Packaged built site:** `College-Town-v0.2-built-site.zip` (`college-town-site/` only, SHA-256 `1347c9287b72dd113d5f74ed39bb5066356b1d2ea92e5eaa84eebf7615502a8f`) was extracted and served with `python3 -m http.server`. In headless Chromium the title loaded, the quad rendered, walking worked and the status showed "Saved". All requests returned 200, with no page errors and no test hooks.
- **Firefox:** NOT TESTED (the session network still blocks the Firefox download hosts).
- **Safari, physical phones, tablets and desktops, human playtest, motion comfort, sound quality:** NOT TESTED.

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

## Verification — v0.1 re-run by Claude Code (2026-10-29)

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

- Procedural art (primitives and canvas textures) is not a final illustrated art pass. The reference image was absent; only its written description was available.
- Levels 1 to 3 exist; the story is complete through the centennial. Dialogue is written. Since v0.11 it is accompanied by synthesized sound-voices, which are not speech. A few passers-by walk about; there are no crowds. No module integration. All sound and music is synthesized in the browser, and nobody has listened to it yet.
- The JS bundle is about 970 kB as of v0.11; Vite's >500 kB advisory remains.
- In headless software rendering, each release that adds scenery or figures has been somewhat slower than the one before (see the performance numbers in each section). Real-GPU frame rates are unmeasured.
- One tab plays at a time (v0.6). Browsers without Web Locks fall back to the old advice: run one active tab per save.
- Browser data can be evicted. Export backups. Home-screen install is not a permanence guarantee.
- No phone-accessible hosted preview was created. Since v0.8 the single-file build opens by double-click on a computer; a phone still needs the game hosted (or served over the local network).
- No target-device performance or comfort claim is established by headless automation.

## Later — do not implement without a scoped next task

The original first-level plan below is kept for reference; v0.2 implements it (see "Built — v0.2"). Level 2 (v0.3) was designed by Claude Code at Jason's request and uses only the sources, numeracy and help-seeking topics below. Level 3 (v0.5) is a celebration finale with no new topics. Any further level should get its own scoped plan, and sensitive topics still need qualified review.

First level (built in v0.2): compact square, personal room and Make Lab interiors, three speaking NPCs, six findables including two rare items, six immediate starter decorations, one optional mystery, one lighting condition, simple placement/rotation, modest avatar customization.

Characters (built in v0.2): Gus Albright, materials scientist who changed academic direction; Theo Park, art-club president/zine maker/community-college transfer with part-time work; Rosa Delgado, facilities electrician/birdwatcher/apprenticeship pathway. Ordinary background stories are available without case progress; personal questions may be declined.

Mystery proposal (built in v0.2): “The Goose That Wasn't.” Authorized prepared doodle-ink sample; comparison consistent with a communal pen does not identify a person. Rosa voluntarily shares a birding note and acknowledges the correction. Statue features remain clues, not conclusive zoology. Optional hints/reveal; no test screen or repeat-visit gate. Theo makes a corrected label, and the case can award a Blue Duck print. No clean-margin-as-ink shortcut or private-notebook snooping. Rare finds must not require crouching.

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
