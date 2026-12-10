# College Town: current work record

Project: College Town only. Repository `moonj74-glitch/college-town`, branch `stage1-prototype` (the only branch). `CLAUDE.md` is the full status history; this file is the short working record.

## Latest milestone: v0.18 "move-in day"

- **Source:** from v0.17 (`845e6e3`). **Local only, not pushed.** The save format is unchanged (schema 7).
- **Added:** a brand-new visit carries a moving box to Room 2B on its first day. Rosa, Theo and Gus point the way, and the box goes down there (or away if the first-day list is hidden or a backup restored). The arrival notice shows on Let's go. A Level 4 guide card is added. Notices sit above the place card on phones.
- **Checks:** unit 136/136; movein 11/11 PASS, no page errors, on the final code (and 11/11 before the box was made smaller; one rerun was needed when Chrome could not start on the loaded PC). Other suites not rerun on v0.18. The v0.17 full run stopped partway (level4, study and keepsake passed; campus was interrupted).
- **New wording for review:** `REVIEW_SHEET.md` §11, including the guide's “Three levels” card, which became “Four levels” at Jason's yes on 2026-12-09.

## Previous milestone: v0.17 "Level 4, Maple Street"

- **Source:** started from v0.16 (`df8c893`) at Jason's “Go with option A, build Level 4”. **Local only, not pushed.** Save schema 7 (new `case4`; a version 6 save upgrades, tested).
- **Added:** the Night Bus's fourth stop, Maple Street on a spring morning after rain, the Night Bus depot, Lou (driver) and Noor (apprentice mechanic), six finds (two rare), and the optional mystery “The Late Bus” (a two-week log as a dot plot, mean vs median, the Thursday market detour, a stale timetable, and a clear notice worded with Sam). The posted notice appears at the stop, in the depot and framed in Room 2B.
- **Defaults taken** (listed in `CLAUDE.md`): the apartment stays on Level 1; the certificate still counts the 18 centennial keepsakes; music reused; Lou posts the notice; made-up log numbers with a mean of about 2.2.
- **Checks:** unit 132/132; level4 11/11 (new); study 7/7, keepsake 9/9, campus 20/20, hands 13/13, town 14/14; browser 24/26 (two-tab and hide-page timed out on a saturated PC; the two-tab takeover passed when checked alone). Found and fixed: "Somewhere in undefined" in the Finds tab. No full run.
- **New wording for review:** `REVIEW_SHEET.md` §10.

## Heavy slot on v0.16

- Full browser run and performance route on `df8c893` (`verification/v0.16/full/`): every suite passed (five of them on a rerun alone after cold-start timeouts); Edge and WebKit PASS; Firefox build can't start. Performance 2.27 fps on a heavily loaded PC (not comparable).

## Previous milestone: v0.16 "Study Hall"

- **Source:** started from `c80096a` (v0.15) and `460a20b` (`ROADMAP.md`, the finish-to-finale inventory). **Local only, not pushed.** Save schema 6, unchanged.
- **Added:** the Writing Center's round table is Study Hall: Sam's optional practice questions on what the town already teaches, a miss coming back once at the end, and "Show me the way" to where each answer is taught. Nothing is saved.
- **Checks:** unit 121/121; study 7/7 (new); town 14/14. No full run (busy PC; coordinator's rule).

## Previous milestone: v0.15 "Campus Ecology on the lawn beds"

- **Source:** started from `f8e307a` (v0.14 results); commit `5b22f7f`. **Local only, not pushed.** Save schema 6, unchanged.
- **Added:** Ecology's two survey plots are the quad's lawn beds. Open the field kit, walk up to a bed, look at the grass and throw the quadrat frame; a frame with what was inside stays on each sampled square until the survey ends. The panel's grid still works. The mowed plot is renamed "by the maple" (there is no lawn by the statue).
- **Advisors:** ChatGPT's idea ("v31" #3); Vibe Code reviewed the code (one defensive fix, five rejected with reasons; `verification/v0.15/advisors.md`).
- **Checks on `5b22f7f`, one clean run on a quiet PC:** unit 118/118; eco 8/8 (new), campus 20/20, controls 10/10, way 8/8, bench 6/6, deliver 10/10, keepsake 9/9, hands 13/13, town 14/14, browser 26/26, alive 15/15; the single file on Edge 158 and WebKit 27.2. Packages in `College-Town-v0.15-packages/`.
- **Not tested:** a real phone, Safari, the installed Firefox, a screen reader, listening, a human playtest.

## Next (not started)

- Jason reviews Theo's 21 tour lines and the rest of `REVIEW_SHEET.md`.
- Human play: ChatGPT's advice after v0.14 is that the most useful next step is people playing it, not more features.
- Roadmap: Level 4 is built (v0.17). Everything left in `ROADMAP.md` is reserved for Jason (any further level or story, the sensitive topics, voices, the hosted link).
- Jason plays "The Late Bus" and reviews `REVIEW_SHEET.md` §10 (Lou, Noor, the case and its numbers, the six finds, the defaults in `CLAUDE.md`).
- Still needing Jason's go-ahead: pushing v0.14 to v0.17; a private hosted link for a real phone test; real spoken voices.

## One next action

Jason opens `College-Town-v0.15-single-file.zip` → `College-Town.html`, takes a round from Dev at the Beanery window, holds an order out, walks it to Theo, picks up the rubber duck by the bench, and samples a lawn bed from the ecology field kit by the ginkgo, then says whether handing over, the keepsake card and throwing the frame feel good.

## Previous milestone: v0.14 "more of the doing in the world"

- **Source:** started from `00516d9` (v0.13 results). Commits `bd870a0`, `eb5e165`, `46779ff`, `548c48d`, `e2cd2a9`, `2c6301d`. **Local only, not pushed.** Save schema 6, unchanged.
- **Added:** Gus's bridge bends live on the table; Theo notices the keepsake by your door on his room tour (21 new lines, waiting for Jason); Dev's orders handed over in person (hold one out, walk up, use the person); a new keepsake is held up in view with "Show me my display"; every panel and control clears an iPhone's home bar.
- **Advisors:** ChatGPT chose the features ("v31"); Vibe Code reviewed the code twice; three real fixes came from it (see `verification/v0.14/advisors.md`).
- **Checks:** unit 117/117; campus 20/20, controls 10/10, way 8/8, bench 6/6, deliver 10/10 (new), keepsake 9/9 (new), hands 13/13, town 14/14, browser 26/26, alive 15/15 (the last four after reruns on a busy PC; see `CLAUDE.md`). The single file passed on the installed Edge 158 and Playwright's WebKit (not Safari). Packages in `College-Town-v0.14-packages/` beside the repository.
- **Not tested:** a real iPhone (home bar), a real Android phone, Safari, the installed Firefox, a real screen reader, listening, a human playtest.

## Previous milestone: v0.13 "the v0.12 review, and Show me the way"

- **Source:** started from `482a2e2` (v0.12.0 plus the v21 handoff). Review fix `e56a032`; feature `6ce8a19`. Save schema 6, unchanged.
- **Review of v0.12** (Claude Code, plus Vibe Code independently): one real bug fixed. A restored backup kept the first-day list running. No map spoilers. Students block nothing, and a new walk-to check proves it. Three Vibe points rejected with reasons (see `CLAUDE.md`).
- **Added:** "Show me the way", ChatGPT's top design pick. A gold arrow with a light column leads to the next Campus Life or hands-on activity (from Where next), or to Gus's bridge (from a new visit's first-day card). It goes through doors and the Night Bus, ends on arrival, and is never saved.
- **Checks on `6ce8a19`:** unit 116/116; browser 26/26, campus 20/20, controls 10/10, hands 13/13, alive 15/15, town 14/14, way 8/8 (new). The single file passed on the installed Edge 157 (visible window and headless) and on Playwright's WebKit (not Safari). Playwright's Gecko build would not start. See `CLAUDE.md`, "Built — v0.13".
- **Not done:** the performance route (optional).
- **Not tested:** by ear, a real phone, Safari, the installed Firefox, a real screen reader, a human playtest.

## Previous milestone: v0.12 (kept for reference)

- **Source:** started from `5587770` (v0.11.0). Save schema 6, unchanged.
- **Added:** a campus map (journal Map tab, or M); a first-day list for brand-new visits (kept on the device, not in the save); nine non-speaking students in the Student Commons and the library; the tray in your hands on Dev's round; the bridge on Gus's table; `REVIEW_SHEET.md`.
- **Checks:** unit 112/112; browser 26/26, campus 20/20, controls 10/10, hands 13/13, alive 15/15, town 13/13 (new); single file opened from disk and saved. See `CLAUDE.md`, "Built — v0.12".

## Previous milestone: v0.11 (kept for reference)

### v0.11 "the town comes alive"

- **Source:** started from `ee4f101126e97a3087415ed81fe2fd3fe15c01e5` (v0.10.0, save schema 6).
- **Request:** on 2026-11-13 Jason asked what would most improve the game, then said: "Go with character sound-voices and start the first milestone. Don't wait for me to test."
- **Scope (steps 1–3 of the proposal):**
  1. the people move;
  2. character sound-voices with captions, skip, replay and a voice volume;
  3. music with its own volume.
- **Not in scope:** real spoken voices, paid services, voice cloning, new content, a save-format change, deployment.
- **Protected:** all existing content and progress; saves and backups (schemas 1–6); two-tab protection; the characters' identities and written dialogue.

### Changes

- **Figures:** rebuilt from painted parts with shoulder and elbow joints, blinking eyes and a mouth that opens. Each neighbor has an activity, waves on approach and gestures while speaking.
- **Passers-by:** three students on the quad, two on Library Hill, and a mallard on the quad by day. They find their own way, yield to the player and never block picking.
- **Voices:** six distinct synthesized voices; a line types out as the voice sounds; Skip and Say it again.
- **Conversation view:** the talk panel docks low (or to the side) and the view shifts so the speaker stays visible.
- **Music:** one original theme in seven arrangements; it cross-fades on travel and steps back under speech.
- **Volumes:** Music and Voices sliders, remembered per device in `localStorage`. The save format is unchanged.
- **Small fixes found on the way:** touch screens showed the "E" key in the prompt; the title and guide didn't mention the hands-on activities.

### Checks

See `CLAUDE.md` "Built — v0.11" for exact results. Suites:
- `npm test`
- `tests/browser.mjs`
- `tests/campus.mjs`
- `tests/controls.mjs`
- `tests/hands.mjs`
- `tests/alive.mjs` (new)
- the performance route and a same-machine scene comparison

### Result

- Source fixes end at `c545e57`; the packages were built from that source.
- All suites pass: unit 90/90, browser 26/26, campus 20/20, controls 10/10, hands 13/13, alive 15/15.
- Speed on this container's software renderer: about 8–10% slower than v0.10 on the five-minute quad route (11.90 against 12.99 fps, back to back). Not phone evidence.
- Packages: `College-Town-v0.11-built-site.zip` and `College-Town-v0.11-single-file.zip`; their SHA-256 hashes are in `CLAUDE.md`.

### Not tested

- **By ear:** nobody has heard the music or the voices yet. Levels were measured, not listened to.
- A real iPhone or Android phone; Safari; Firefox; a real screen reader; a human playtest.

v0.11's proposed next steps (map, more in-world doing, a fuller Commons, a review sheet) were built in v0.12.
