# College Town: current work record

Project: College Town only. Repository `moonj74-glitch/college-town`, branch `stage1-prototype` (the only branch). `CLAUDE.md` is the full status history; this file is the short working record.

## Milestone in hand: v0.10 (College Town improvement v15)

- **Source:** started from `738de134d2d7e6546a4200080e65ad16a929793a` (v0.9.0, save schema 5).
- **Request:** Jason's "College Town improvement v15", 2026-11-11. Two parts:
  - display every collectible in Room 2B;
  - three hands-on activities (GPT's proposed concepts), before character voices.
- **Scope:** College Town only. No new level, no voices, no paid services, no deployment.
- **Protected:**
  - existing content: three stories, 18 finds, ten Campus Life activities and badges, the certificate, the room, the avatar, settings;
  - older saves and backups (schemas 1–5);
  - two-tab protection;
  - characters' identities and dialogue continuity.

### Changes

- **Save schema 6:**
  - `corner.display` holds any owned keepsakes, in order, with no limit;
  - new fields: `keeps` (earned keepsakes), `hands` (hands-on progress), `zine` (cover design), `cafe` (tray in progress).
  - Schema 5 saves migrate: the three display picks stay first and every other find follows.
- **Room 2B:**
  - the door shelf holds the first three; a new collection cabinet (four shelves of six) holds the rest;
  - every keepsake can be inspected;
  - the planner's Display tab can display everything, put things away and reorder.
- **Activities:** Gus's Paper Bridge (Make Lab), Theo's Mini Zine (art club table), Dev's Beanery Round (Beanery window). Each grants one keepsake once.

### Checks

See `CLAUDE.md` "Built — v0.10" for the exact results. Suites:
- `npm test`
- `tests/browser.mjs`
- `tests/campus.mjs`
- `tests/controls.mjs`
- `tests/hands.mjs` (new)
- the performance route

### Not tested

- a real iPhone or Android phone;
- Safari and Firefox;
- a human playtest of the new activities.

## Next phase (recorded, not started): character voices

- Distinct voices for Gus, Theo, Rosa, Ines, Sam, Dev and Ms. Adeyemi.
- Captions always on (the written dialogue already is the caption).
- Skip and replay per line.
- A voice volume control, separate from effects.
- Out of scope until separately authorized: voice production, paid services and voice cloning.

## One next action

Jason plays the v0.10 single-file package on a computer:
1. Do one hands-on activity and earn its keepsake.
2. Open Room 2B and find it in the display with the rest of the collection.
3. Report whether it was clear and fun.
