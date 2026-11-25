# College Town Level 4: a scoped plan for Jason to approve (PROPOSAL, nothing built)

**Update 2026-11-24/25: Jason chose option A (“Go with option A, build Level 4”). Built as v0.17; see `CLAUDE.md`, “Built — v0.17”, for what was built and where it differs from this plan. The text below is kept as written.**

Written 2026-11-23 by Claude Code, at the portfolio coordinator's request after `ROADMAP.md` found no plan for any level after Level 3. **This is a proposal only. Nothing in it is built, and nothing should be built until Jason approves it, changes it or strikes it.** It follows the shape of the original "First level" plan in `CLAUDE.md` and the size of Level 2 (v0.3).

**How to read the marks:**
- **[J]**: invented content that needs Jason's approval (characters, story, names, wording).
- **[QR]**: needs qualified review before it is written, per `CLAUDE.md`'s rule for sensitive topics.
- **[F]**: a real-world fact to check before use.
- **[S]**: changes the save format. That needs Jason's authorization and a tested migration.

Unmarked items reuse what the game already has.

## 1. Where it fits in the story

The story ends at the centennial (Level 3), and that ending should stay the ending. Level 4 is proposed as a **spring-term epilogue level**: a quiet morning some months after Centennial Night, with no new "big" story. It reopens nothing from the finale; the group photo, the 2126 capsule and the credits stay as they are. **[J]** Jason decides whether there is a Level 4 at all, and whether it comes after the finale (proposed) or slots in before it.

## 2. Setting: Maple Street, a spring morning

Today the quad's crosswalk leads straight into Apartment 3B; Maple Street itself is never seen. Level 4 makes it walkable.
- **One new outdoor area, Maple Street** **[J]**, a short town street across from campus. Proposed: the front of the Maple Street Apartments (Apartment 3B's interior is reused), a community garden, a used bookstore front, a bike shop, and the **Night Bus depot** at the far end.
- **One new interior, the Night Bus depot workshop** **[J]**: a bay with one bus over a pit, a parts wall, the dispatcher's window with the timetable board.
- **One new lighting condition**: a bright, cool spring morning after rain (wet paving, puddles that reflect the sky, blossom on the trees). Levels 1–3 are autumn afternoon, dusk and night, so this is the first morning and the first spring. **[J]** for the season.
- **Getting there:** the Night Bus gets a fourth stop, and the quad's crosswalk now leads onto the street (the apartment door is on the street). Nothing is locked, as on every level.

## 3. People

**Returning, with new lines [J]:** Rosa (facilities; her apprenticeship pathway leads naturally into the depot), Dev (the Night Owl parks on Maple Street in the mornings for coffee), Theo (sketching the street for a zine) and Sam (offers to look over your notice). Each keeps background topics without case progress and one politely declined personal question, as on every level.

**New, two people [J]:**
- **The Night Bus driver**, who has driven the route for years and keeps a paper log of departure times.
- **An apprentice mechanic at the depot.** This is the first trade shown at work, following `CLAUDE.md`'s rule: "Trades depict repetition, skill, and troubleshooting without intelligence ranking."

Names, looks and histories are all **[J]**.

## 4. Optional mystery: "The Late Bus" [J]

Riders on the notice board say the Night Bus is "always late". The driver says it isn't. Nobody is lying.
1. **Data.** Copy two weeks of departure times from the driver's log (made-up numbers, labeled as such). The panel shows them as a dot plot. The *average* delay is 4 minutes. The *median* is 0: most nights the bus is on time, and one night a week it is very late. A single average hides the pattern. **[F]**: mean and median definitions (standard).
2. **Compare like with like.** The late nights are all Thursdays. Is it the rain, or the day? The log's weather column shows rainy nights that were on time, so it isn't the rain. This is the same idea as the ecology control plot.
3. **Ask who knows.** The apprentice says the buses are fine: "Same bus Wednesday and Thursday." Rosa remembers Maple Street closing on Thursday evenings for the farmers' market. The driver confirms the detour around the block.
4. **Check the source.** The printed timetable on the stop predates the market and never mentions the detour. The timetable is a secondary source that has gone stale; the driver's log is the primary record.
5. **Fix it, don't blame.** Draft a clear notice: "Thursdays, market nights: the Night Bus detours via the next block and leaves about 12 minutes later." Sam helps tighten the wording (a short choose-the-clearer-sentence step). The dispatcher posts it. Nobody is at fault: the market and the timetable were each made sensibly, separately.

**What it teaches** (all topics the game already covers): reading data, mean versus median, comparing against a control, primary and secondary sources, asking for help, and writing a clear correction. No new topic area. Hints and a two-step reveal in the journal, as in Levels 1 and 2; no test screen, no gate.

**Kept out on purpose:** nothing about personal safety at bus stops or at night (that would need **[QR]**); no fares or money; no accident or breakdown drama.

## 5. Findables: six, two rare [J]

Proposed, all reachable without crouching or climbing:
- a bus transfer slip;
- a seed packet from the community garden;
- a bookstore bookmark;
- a bike bell;
- *rare:* a brass 1926 streetcar token (the college opened in 1926);
- *rare:* a pressed blossom inside a library book left on a bench.

Each needs a model, a blurb and a spot in Room 2B. The cabinet already has 24 slots for 21 keepsakes today; six more need **three more slots** (a fifth cabinet shelf, or a second cabinet).

## 6. Reward

- Closing the case gives the corrected timetable notice, framed, for Room 2B **[J]**.
- The journal, map, Where next and "Show me the way" cover the new places automatically, the same way they cover Levels 1–3.

## 7. What changes in the save [S]

A **schema 7** with a migration from schema 6, needing Jason's authorization:
- a `case4` list of case flags;
- the new area ids for the player's position;
- the six new finds and the two new people (in `items` and `talked`);
- the framed notice.

Every older save (v1 to v6) must keep loading, and invalid Level 4 data inside a v6 save must be rejected, as each earlier migration did. Two-tab safety and the restore preview extend unchanged.

## 8. What it would take

About the size of Level 2. Built in verified slices, each with its own unit tests and a targeted browser check:
1. the street, travel and the spring morning;
2. the depot interior;
3. the people and their topics;
4. the six findables;
5. the mystery;
6. schema 7 and the migration;
7. a full run when the PC's heavy slot allows, and the performance route.

Everything stays local, and wording goes on `REVIEW_SHEET.md`.

## 9. Alternatives, if this one doesn't suit

- **B. Finals week in Halvard Hall.** A study-and-stress level. It overlaps Study Hall and the Wellness week, and stress content leans toward **[QR]**. Not recommended.
- **C. Maple Street with no mystery.** The street, the people and the findables only. Smaller, but it would be the only level without a case.
- **D. No Level 4.** The game is complete at the centennial, and further work goes to polish and playtesting.

## 10. Decisions for Jason

1. Is there a Level 4 at all (A, B, C or D)?
2. If A: does it come after the finale (a spring epilogue) or before it?
3. Approve, change or strike the setting, the two new people, the mystery and the six findables.
4. Authorize schema 7 and its migration.
