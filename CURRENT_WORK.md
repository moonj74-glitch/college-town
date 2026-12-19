# College Town: current work record

Project: College Town only. Repository `moonj74-glitch/college-town`, branch `stage1-prototype` (the only branch). `CLAUDE.md` is the full status history; this file is the short working record.

## Latest milestone: v0.14-draft "section G3: career try-outs + schema 7" (2026-12-18, Vibe Computer Code)

- **Added (Jason's overnight assignment, section G3):** four COMPLETE career try-out mini-games as hands-on activities (`src/acts/careers.ts`), each a full brief → task rounds → debrief loop with pure scoring rules and a keepsake: **Imaging Tech** (synthetic scan grids, modality basics, ALARA), **Mechanic** (synthetic symptom/diagnosis tables, fix ordering, shop safety), **Developer** (pseudocode bug isolation, fix + tests), **Line Cook** (tickets, sequencing, FDA Food Code temps, cross-contamination, timing). All wording DRAFT (`REVIEW_SHEET.md` section 12); pay/entry facts explicitly approximate.
- **Save schema 6 → 7** (`src/state.ts`): validation requires exact acts/hands key sets, so old saves would have been rejected as content grew (this already affected G1/G2-era saves). The 6→7 migration merges fresh defaults UNDER saved entries — every existing play/best/done/flag survives, new content starts unplayed. Proven in `tests/g3-migration.test.ts` (genuine pre-G1 and G2-era saves) AND in the browser (campus.mjs restores a real schema-6 save in the app). Existing version-expectation tests updated 6→7 (one unrelated `seen.size` assertion briefly caught by sed, reverted immediately).
- **Checks:** `tsc --noEmit` clean; vitest **215/215** (31 G3 + 5 migration); campus.mjs new G3 check (all four careers open from real targets, complete via real `finishHand`/`grantKeep` pipeline, keepsakes granted) + in-app migration check — full suite counts in the filing note.
- **Next:** section H (Little Doctors). Jason reviews G1–G3 wording in `REVIEW_SHEET.md` sections 10–12.

## Previous milestone: v0.14-draft "section G2: practical-life curriculum" (2026-12-18, Vibe Computer Code)

- **Added (Jason's overnight assignment, section G2):** six more Campus Life acts, all wording DRAFT awaiting Jason's audio review (`REVIEW_SHEET.md` section 11): **Applications & Involvement** (`applications.ts` — applications/letters, recommendation letters incl. why-not-your-mom, volunteering), **Money & GPA Lab** (`money.ts` — FAFSA/loans/aid offers, GPA recovery with real credit-hour math), **Campus Skills** (`campus-skills.ts` — find your classroom, read a syllabus with grading-weight math, office hours, dorm/roommate life), **Drinking Law & Safety** (`drinking-law.ts` — 21, standard drinks, pacing, 0.08, never drive, poisoning/911, Good-Samaritan; safety only), **College History** (`college-history.ts` — sourced documented-vs-fiction facts incl. Kent State May 4 1970), **Test Prep** (`test-prep.ts` — SAT/GRE/LSAT-style formats, spaced-study plan builder). Venue targets in the existing Commons and Hollis Library; no new building system; save schema still 6.
- **Campus Life is now 18 activities;** certificate/everything-done requires all current acts (flagged in REVIEW_SHEET sections 10–11; Jason may override to bonus-only).
- **Checks:** `tsc --noEmit` clean; vitest **179/179** (23 new G2a + 25 new G2b); browser on installed Chrome: campus suite incl. new G1+G2 checks (all six new acts open from their real targets and complete via the real `finishAct` pipeline) — full counts in the filing note. Pre-existing `alive.mjs` 2 timeouts reproduced identically on pristine base `00516d9` (scratch worktree) — NOT caused by G work.
- **Next:** G3 career try-outs (hands-on pattern), then section H.

## Previous milestone: v0.14-draft "section G1: safety scenarios" (2026-12-18, Vibe Computer Code)

- **Source:** `00516d9` (v0.13 tree) on new branch `vibe/20261218-sectionG`. Save schema 6, unchanged (new acts derive from `ACT_IDS`/`ACTS`; old saves verified loading in the browser suite).
- **Added (Jason's overnight assignment, section G1):** two Campus Life activities in the existing Student Commons Wellness venue (no new building system): **Safety Scenarios** (`src/acts/safety.ts` — drink-covering practice, bystander 4-D moves, reporting paths with escalation when the first contact is unhelpful) and **Sexual Health Basics** (`src/acts/sexual-health.ts` — a SEPARATE, omission-safe module: banana-demo anatomy, sperm/egg, consent, contraception/STI high-level, where to get care). Age-appropriate 14–15, educational, not graphic, drinking framed as safety only.
- **ALL WORDING IS DRAFT, awaiting Jason's audio review.** Every content table is marked in code and listed in `REVIEW_SHEET.md` section 10. Final wording is HELD per Jason's instruction.
- **Design consequence flagged for Jason:** Campus Life now has 12 activities; the certificate and everything-done notice require ALL current acts (`ACT_IDS.length`), and hardcoded "ten"/"10" copy in `main.ts` was made dynamic. `tests/campus.mjs` gained a G1 check (both acts open from their real Commons targets and complete through the real `finishAct` pipeline) and its badge-count expectations are now dynamic. If Jason would rather new acts be bonus-only (certificate stays at the original ten), that is a small change — say so.
- **Checks on this draft:** `tsc --noEmit` clean; vitest **131/131** (15 new in `tests/safety-acts.test.ts`); browser suites on installed Chrome via `CHROMIUM_EXECUTABLE` (no downloads): campus **21/21** (incl. the new G1 check), browser **26/26**, hands **13/13**, controls **10/10**, alive/town/way recorded in the filing note. Not tested: by ear, real phone, Safari, human playtest.
- **Next:** section G2 (practical-life curriculum) and G3 (career try-outs), same pattern; Jason reviews the G1 wording in `REVIEW_SHEET.md` section 10.

## Previous milestone: v0.13 "the v0.12 review, and Show me the way"

- **Source:** started from `482a2e2` (v0.12.0 plus the v21 handoff). Review fix `e56a032`; feature `6ce8a19`. Save schema 6, unchanged.
- **Review of v0.12** (Claude Code, plus Vibe Code independently): one real bug fixed. A restored backup kept the first-day list running. No map spoilers. Students block nothing, and a new walk-to check proves it. Three Vibe points rejected with reasons (see `CLAUDE.md`).
- **Added:** "Show me the way", ChatGPT's top design pick. A gold arrow with a light column leads to the next Campus Life or hands-on activity (from Where next), or to Gus's bridge (from a new visit's first-day card). It goes through doors and the Night Bus, ends on arrival, and is never saved.
- **Checks on `6ce8a19`:** unit 116/116; browser 26/26, campus 20/20, controls 10/10, hands 13/13, alive 15/15, town 14/14, way 8/8 (new). The single file passed on the installed Edge 157 (visible window and headless) and on Playwright's WebKit (not Safari). Playwright's Gecko build would not start. See `CLAUDE.md`, "Built — v0.13".
- **Not done:** the performance route (optional).
- **Not tested:** by ear, a real phone, Safari, the installed Firefox, a real screen reader, a human playtest.

## Next (not started)

- Jason works through `REVIEW_SHEET.md` (now including the v0.13 wording and the gold arrow).
- ChatGPT's next ranked ideas: Gus's bridge bending live on the table; Theo noticing what you chose to display.
- Still needing Jason's go-ahead: a private hosted link for a real phone test; real spoken voices.

## One next action

Jason opens `College-Town-v0.13-single-file.zip` → `College-Town.html` on a computer with the sound on, starts a new visit, presses **Show me the way** on the first-day card, follows the gold arrow to Gus's bridge, and says whether it was easy to follow and fun.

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
