# v0.14 advisors: what ChatGPT proposed and what Vibe Code found

## ChatGPT, "College Town - Work" chat, 2026-11-21 ("College Town improvement v31 (ChatGPT return)")

Asked for the next three improvements after v0.14's bridge, Theo line and home-bar fix, and what only people or real hardware can still do. Summary of its reply:

1. **Finish Dev's delivery loop in the world** (medium): pick an order on the visible tray, walk up to its recipient and hand it over with the normal interaction; they visibly accept it and react. Keep the dialogue route. Built in v0.14.
2. **Make discoveries and rewards feel worth collecting** (small): on a new acquisition, briefly see the keepsake itself, its name and origin, and an optional "Show me my display". Never on reload, import or replay. Built in v0.14.
3. **Move Ecology's sampling onto its outdoor plots** (medium to large). Not built; recorded for later.

Its list of what still needs people or hardware: whether the opening is enjoyable and the rewards satisfying, and whether the music and sound-voices are pleasant (Jason); approving Theo's 21 lines and the review sheet (Jason); real phones (touch feel, home-bar clearance, audio, interruptions, heat, smoothness, backups); a real screen reader. Its closing advice: once the selected milestone passes, the next useful step is human play, not an endless search for features.

## Vibe Code, chat "College Town hand-over bugs review", 2026-11-21 ("College Town improvement v32 (Vibe return)")

Reviewed the code for the in-person hand-over and the new-keepsake card (code and descriptions only). Five findings, each checked against the code by Claude Code:

1. *serve() run twice, once outside commit (medium).* **Rejected:** `serve` in `src/state.ts` is pure (it returns a new state and never changes its input), so the first call only checks. The talk-panel route has used the same pattern since v0.10.
2. *Disposing the held-up keepsake might destroy shared geometry (medium, "verify").* **Rejected after checking:** every model is built by `Builder`/`Paint`, which merge fresh geometry for each model; only materials are shared, and `disposeModel` never disposes materials. The check did show that the order a neighbor holds was removed but never disposed; **fixed** (it is now disposed when it goes).
3. *Replays could pop the card (low–medium).* **Rejected:** replaying an activity cannot add ownership again (`grantKeep` and `collect` ignore something you already own), so nothing new is queued; restores are frozen and re-baselined.
4. *The neighbor holds the order for 5 s of real time, even through a menu (low).* **Not changed:** deliberate. Real time keeps a slow renderer from leaving it there for minutes; the hand-over itself is already saved and announced.
5. *The next card can appear while "Show me my display" starts the guide (low).* **Not changed:** cards still show one at a time, and the guide and a card do not get in each other's way.

Vibe had no comments on the wording (none was asked for; it goes to Jason).
