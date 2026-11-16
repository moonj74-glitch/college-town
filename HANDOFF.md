College Town improvement v21
This goes to Claude Code.

Received by: [the Claude Code session that picks this up]

You are taking over College Town, a first-person cartoon 3D college-town game for Jason Moon. Work on College Town only. Do not touch any other game or repository.

WHERE IT LIVES
- Repository: moonj74-glitch/college-town (private). Branch: stage1-prototype. It is the only branch; there is no main.
- Latest commit when this was written: 3bb7af197b1f993fb359e6f3079af4465b084d3d (version 0.12.0).
- Nothing is deployed anywhere. Deploying or publishing needs Jason's separate, explicit go-ahead.

READ FIRST, IN THIS ORDER
1. CLAUDE.md: the full status record and source of truth. Newest release at the top.
2. CURRENT_WORK.md: the short working record and the one next action.
3. REVIEW_SHEET.md: every invented detail and real-world fact, waiting for Jason's approval.
4. README.md: how to run, build and test.

WHAT THE GAME IS NOW (v0.12)
- Three levels: the Old Quad (afternoon), Library Hill (dusk), Centennial Night (party). Eight places in all, six neighbors, 18 keepsakes, three optional mysteries.
- Ten Campus Life activities and three hands-on ones; Room 2B with a full keepsake display.
- Moving neighbors, musical sound-voices (not speech), original music, passers-by.
- v0.12 added: a campus map (journal Map tab, or M); a first-day list for brand-new visits; nine non-speaking students in the Student Commons and the library; the Beanery tray in your hands; the paper bridge on Gus's table.
- Tech: TypeScript, three.js 0.186, Vite 7, Vitest, Playwright. Saves live in the browser (IndexedDB), schema version 6.

RUNNING IT ON THIS COMPUTER
- npm ci, then npm run dev to play, npm run build for the site, npm run build:single for the one-file version (dist-single/College-Town.html).
- Tests: npm test (112 unit tests). Browser suites: node tests/browser.mjs, campus.mjs, controls.mjs, hands.mjs, alive.mjs, town.mjs (26, 20, 10, 13, 15, 13 checks). node tests/performance.mjs is a five-minute speed route.
- The browser suites were run in a cloud container with CHROMIUM_EXECUTABLE=/opt/pw-browsers/chromium. That path won't exist on this computer. If Playwright has no browser here, run npx playwright install chromium first, and leave CHROMIUM_EXECUTABLE unset.
- Run one browser suite at a time. Never edit src while a suite is running against the dev server.

RULES THAT STAY IN FORCE
- Respect any STOP, hold, locked or review-only status. Preserve unrelated changes; never overwrite someone else's work.
- Do not change the save format or invalidate progress without Jason's explicit authorization and a tested migration. Every earlier save and backup (schemas 1 to 6) must keep loading.
- Do not remove existing content, lessons, cases or features.
- No unsupported scientific or medical claims. No paid services, subscriptions, licensing obligations or new external dependencies without authorization. No real-voice recording, cloning or paid voice production.
- Never expose credentials or personal details.
- Say plainly which results came from automated software testing, touch emulation, or a real device. Never claim a phone, Safari, Firefox or listening test that didn't happen.
- Record every invented detail and every fact you used in CLAUDE.md and REVIEW_SHEET.md.
- Commit and push to stage1-prototype as you go. Do not open a pull request unless Jason asks. Do not put a model name in commits or files.

WHAT IS OPEN
1. v0.12 has had no independent review. The review agent hit a usage limit before reporting. Do a careful review of the change from 5587770 to 3bb7af1: map spoilers, students blocking anything, the tray staying visible when it shouldn't, the first-day list appearing for an existing visit. Fix anything real, re-run all the suites, and record the results in CLAUDE.md.
2. The performance route was not re-run for v0.12. Optional.
3. Never tested: listening to the audio, a real iPhone or Android phone, Safari, Firefox, a real screen reader, a human playtest. On a real computer you can now do some of this honestly: open the single-file build in this computer's browsers and report exactly what you saw.
4. Waiting on Jason: working through REVIEW_SHEET.md, including whether he wants his full name, "Jason Moon", in the credits.
5. Needs Jason's go-ahead before starting: a private hosted link for a phone test; real spoken voices; any new level or story.

HOW TO REPORT BACK
- Short, plain language. Say what changed, what ran and its results, what wasn't tested, and one next action.
- For a delivered build, give the package filenames, their SHA-256 hashes, the source commit, and how to open them.
- End each report with two lines: the next handoff label (College Town improvement v22, and so on), then "This goes to Jason."

ONE NEXT ACTION
Clone or pull the repository, read the four files above, run npm ci and npm test, then do item 1: the independent review of v0.12.

College Town improvement v21
This goes to Claude Code.
