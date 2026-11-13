# College Town: current work record

Project: College Town only. Repository `moonj74-glitch/college-town`, branch `stage1-prototype` (the only branch). `CLAUDE.md` is the full status history; this file is the short working record.

## Milestone in hand: v0.11 "the town comes alive"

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

## Next milestone (proposed, not started)

Steps 4–6 of the proposal:
- a short, skippable move-in day and a campus map in the journal;
- more of the doing in the 3D world (a visible tray, the bridge bending on Gus's table, Theo pinning your zine), and a fuller Student Commons;
- one review sheet gathering every invented detail and fact for Jason to approve.

Still needing Jason's go-ahead: a private hosted link for a real phone test.

## One next action

Jason plays the v0.11 single-file package on a computer with the sound on:
1. Walk up to Theo and talk with him.
2. Ride the Night Bus to Library Hill.
3. Say whether the voices and music are pleasant, too loud, too quiet or annoying, and whether the people feel alive.
