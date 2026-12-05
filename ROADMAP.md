# College Town: finish-to-finale inventory

Written 2026-11-23 from v0.15 (`c80096a`, branch `stage1-prototype`), after Jason's go-ahead (relayed by the portfolio coordinator) to build College Town out through its planned layers and levels.

**Where the plan lives.** College Town has no separate roadmap file. The plan of record is `CLAUDE.md`: the original "First level" plan and the "Later" section (topics, characters, mystery, future universe), plus each release's "Next, proposed" lists. Jason's planning documents (College Town planning v9 and v15) are not in the repository. On this computer they are not in iCloud Drive's `AAA VIdeo Games/College Town` folder either, which holds only builds. Earlier handoffs reserve "any new level or story" for Jason's go-ahead. This inventory marks each item as **built**, **partly built** or **not built**, and marks anything **held** or **reserved for Jason**.

## 1. Levels and story (the planned progression)

| Item | Status |
| --- | --- |
| v0.1 Stage 1 feasibility scene (quad, Gus, duck, lab, saves) | Built (v0.1) |
| Level 1, the Old Quad: compact square, Room 2B and Make Lab interiors, Gus/Theo/Rosa, 6 findables (2 rare), 6 starter decorations, avatar, one lighting condition | Built (v0.2) |
| Level 1 mystery "The Goose That Wasn't", Experiment 02 | Built (v0.2) |
| Level 2, Library Hill and the Hollis Library: Ines, Sam, Dev, 6 findables | Built (v0.3) |
| Level 2 mystery "The Hollis Time Capsule" (sources, numeracy, help-seeking) | Built (v0.3) |
| Threads between levels, epilogue plate, student letters | Built (v0.4) |
| Level 3 finale, Centennial Night: party, 6 findables, "The New Capsule", group photo, credits | Built (v0.5). **The story ends here, at the centennial.** |
| Polish of Levels 1–3 (next steps, Where next, two-tab safety) | Built (v0.6) |
| Any level after Level 3 | **Not planned.** `CLAUDE.md`: "Any further level should get its own scoped plan." **Reserved for Jason** (a new story and setting). |

## 2. Layers on top of the levels

| Layer | Status |
| --- | --- |
| Campus Life: ten activities, Student Commons, Apartment 3B, badges, decorations | Built (v0.7) |
| Complete app: single file, install, offline, guide, certificate | Built (v0.8) |
| Friendlier characters, touch and mouse | Built (v0.9) |
| Whole collection on display; three hands-on activities | Built (v0.10) |
| Living town: moving neighbors, sound-voices, music, passers-by | Built (v0.11) |
| Campus map, first-day list, indoor students, tray in hand, bridge on the table | Built (v0.12) |
| "Show me the way" | Built (v0.13) |
| Live bridge, Theo's tour line, in-person hand-over, keepsake card, iPhone home bar | Built (v0.14) |
| Ecology sampling on the lawn beds | Built (v0.15) |
| Study Hall: practice questions and where to get help | Built (v0.16) |
| "A short, skippable move-in day" (v0.11 proposal, step 4) | **Partly built:** the first-day list (v0.12) covers the orientation; a scripted move-in scene is not built. A new opening scene is story content, so **reserved for Jason**. |

## 3. "Later topics" (the teaching plan)

| Topic | Status |
| --- | --- |
| College pathways, costs, aid | Built: Counselor's Files, Bursar's Aid Lab (v0.7) |
| Study / help-seeking | Built: help-seeking through Level 2 (Sam, Ines) and the Wellness week; studying itself in Study Hall (v0.16). |
| Writing / sources / numeracy | Built: Level 2 case (primary and secondary sources, 20 ft = 6.096 m), Theo's zine, Ecology's data |
| Money | Built: Real-World Apartment |
| Food / rest / health | Built: Common Kitchen, Wellness Center |
| Relationships / boundaries / help | **Not built. Reserved for Jason:** `CLAUDE.md` says sensitive topics need qualified review (non-graphic, no punishment for victimization, no promise that vigilance prevents harm). |
| Campus segregation / women's exclusion / disability access / protest | **Partly built:** the Time Machine names Title IX (1972) and the ADA (1990) as documented history. No activity is built around them. **Reserved for Jason:** sensitive history needs qualified review. |
| Optional exam practice | Built: Study Hall (v0.16), optional, with nothing saved or gated. |

## 4. Next slices, in roadmap order (what can be built without a decision reserved for Jason)

1. **Built in v0.16.** **Study Hall: optional practice questions, and where to get help** (study / help-seeking + optional exam practice). At a study table in the Hollis Library, Sam offers short optional rounds of practice questions on what College Town has already taught. It uses only facts already in the game and on `REVIEW_SHEET.md`. A missed question comes back at the end of the round, and the answer says where in town that was learned, with "Show me the way" there. No gate, no score in the save (schema 6 unchanged). New wording goes on the review sheet.
2. After that, nothing else in the documented plan can be built without a decision reserved for Jason. See §5.
4. **Built in v0.18 (Jason’s 2026-11-26 go-ahead to take the next planned step, and his 2026-12-04 “finish the actual arrival-notice/move-in fix”).** Move-in day: you carry a box to Room 2B on a brand-new visit’s first day; Rosa, Theo and Gus point the way. Device-only; the save is unchanged.
3. **Built in v0.17 (Jason’s go-ahead, option A of `LEVEL4_PROPOSAL.md`).** Level 4, Maple Street: a spring-morning epilogue with the Night Bus depot, Lou and Noor, six finds and the optional mystery “The Late Bus”. Save schema 7, with a tested migration from 6.

## 5. Held or reserved for Jason (not to be built without his decision)

- Theo's 21 tour lines and all `REVIEW_SHEET.md` wording (held; not to be reworded).
- Whether his full name, "Jason Moon", appears in the credits.
- Any level after Level 3, any new storyline, and a scripted move-in scene. A scoped Level 4 proposal for Jason to approve is in `LEVEL4_PROPOSAL.md` (2026-11-23; nothing built from it).
  - *Update v0.17:* Jason approved option A and Level 4 is built. Any level after Level 4, and the move-in scene, are still reserved.
  - *Update v0.18:* the move-in day is built (above). Further levels, storyline choices, voices and sensitive topics stay held (Jason, 2026-12-04).
- Relationships/boundaries and the campus-history topics (need qualified review).
- Real spoken voices (voice production, paid services and cloning are excluded).
- A private hosted link for a real phone test; any push, deployment or release.
- Links to the other games ("Future universe"): `CLAUDE.md` rules out launch hooks, shared inventory and save migration between games.

## 6. Not features, still open

- Five-minute performance route: not re-run since v0.11 (needs the PC's heavy slot).
  - *Update:* run on v0.16 in the heavy slot (2026-11-24, `verification/v0.16/full/`), on a heavily loaded PC: 2.27 fps at 1280×720, not comparable with earlier runs.
- Never tested: listening, a real iPhone or Android phone, Safari, the installed Firefox, a real screen reader, a human playtest.
