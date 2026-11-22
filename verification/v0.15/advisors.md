# v0.15 advisors: what ChatGPT proposed and what Vibe Code found

## ChatGPT, "College Town - Work" chat, 2026-11-21 ("College Town improvement v31")

Its third pick after the in-person hand-over and the keepsake card: **move Ecology's sampling onto its outdoor plots** (medium to large). Built in v0.15. The design details (the gaze-following throw, the shuffled order, frames left on the beds) are Claude Code's.

## Vibe Code, chat "Campus Ecology Survey Review", 2026-11-22

Reviewed the added and changed code (code only, no wording). Six findings, each checked against the code by Claude Code:

1. *The panel's grid can record the same square twice (medium).* **Fixed defensively.** A sampled square's button is drawn `disabled` and the panel redraws at once after each tap, so the game's own grid should not allow it; the handler now ignores a square already sampled anyway.
2. *Opening the field kit again after finishing starts a new survey (medium).* **Not changed: intended.** Each visit to the kit after a finished survey is a new one, as since v0.7 ("New survey"); nothing is saved, and the beds' throw spots come back only while a survey is under way.
3. *The per-frame aim also runs on the party quad (low–medium).* **Rejected:** the party is its own area with its own targets; the throw targets live only in the daytime quad's list, so they cannot be picked at night. Moving their position there is harmless.
4. *Module-level state would go stale if the quad were rebuilt (low).* **Rejected:** areas are built once per page and kept.
5. *A camera at or below the grass, or a gaze at the horizon, puts the throw spot at the bed's edge or centre (low).* **Not changed:** the camera is always at eye height on the quad; looking level at a nearby bed and throwing at its centre is reasonable.
6. *Only 5,003 layouts (low).* **Not changed:** unchanged since v0.7 and nothing is saved.

Vibe also confirmed: `throwFrame`'s assertion is safe behind its guard; the step-aside excludes the other bed correctly; the frame rotation parses as intended; every square stays inside its bed; the frames cannot block picks or cast shadows; the notices cover the both-plots-done case; nothing reaches the save.
