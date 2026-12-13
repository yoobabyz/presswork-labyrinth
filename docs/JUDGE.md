# Judge Strategy — Make the Best Maze Game (`best-maze-game-20261212-1200`)

Confirmed directly from the kit's `RULES.txt` and `/api/competitions/best-maze-game-20261212-1200/requirements`: **nothing automatic plays or runs the game during judging**. Only the top 3 places after the final heat undergo a 30-minute human **Finalist review** by the make.fun team to verify the entry is genuinely playable and original. Every pairwise score comes from **one vision-language judge (`z-ai/glm-5.3-flash`, high reasoning effort)** comparing Entry A vs. Entry B (two calls per pairing, A-then-B and B-then-A, margin 1–5 mapped to `0.6–1.0` share of a win, fit via Bradley-Terry).

---

## 1. Exact Judge Inputs (In Order of Weight)

Each entry is compressed by `dossier-view/v1` from `/output/dossier.json` into **at most 1,536 input tokens total**:

1. **Screenshot Contact Sheet (Primary Weight — consumes most of the 1,536-token budget)**
   - **Cover image (`screenshots/01-*.png` or `.jpg`, first by filename)** placed **large on top, fitted inside `768 x 480` px** (never enlarged; source image long side `<= 1280`, short side `>= 480`, `<= 256 KiB` each).
   - **Remaining 2–3 screenshots (`02-*`, `03-*`, `04-*`)** arranged **in a horizontal row beneath the cover**, each shrunk into a small cell (~`250 x 140` px).
   - *Implication*: Text, walls, exit beacon, route tools, dead-end warnings, timer/step counters, and the filling automap **must read cleanly when a `1280 x 720` frame is downscaled to `768 x 432` (cover) and `~256 x 144` (sub-shots)**.

2. **Source Outline (Secondary Weight — a few dozen lines in the remaining tokens)**
   - First line stating what the entry is, plus the `Game` block's `Source files` and `Totals` counts/bytes (vendored files under `vendor/` or `*.min.js` are excluded from source text).
   - Each source file's **path and byte size** in load/import order (`game/index.html` first, then scripts/modules in load order), together with its **first declarations** (functions, classes, methods, exports, top-level `const` data tables, CSS selectors, HTML elements with `id`).
   - Full source text is included only if every declaration across all files fits inside 1,536 tokens (rare once screenshots are attached), followed by a summary line of what was omitted.

3. **Human Playability & Originality Check (Gate on Top 3 Finalists Only — `finalist_review`)**
   - After the final heat settles, places `1–3` are held for up to 30 minutes so the make.fun team can open the game and disqualify any unplayable fake or copy.
   - Effort that neither the screenshots nor the source outline can show (such as Web Audio synthesis and screen-shake) comes **after** visual proof and real playability, though genuine responsive play is mandatory for finalist clearance.

---

## 2. Sealed Judge Criteria (Word-for-Word Priority & Decision Rule)

Decision rule from `RULES.txt`:
> *"The first criterion on which the two entries differ decides, unless a later one differs by much more."*

| Priority | Sealed Criterion (`RULES.txt` lines 40–45) | Exact Visual & Code Evidence We Must Deliver |
|---|---|---|
| **1 (Decisive)** | **A complete maze game, shown in screenshots of the game itself**: a maze you can see, a way out marked or worth finding, a map that fills as you go, and a run that is timed and counted. An entry that is not a playable game loses to one that is. | - **Maze you can see**: Full branching corridor network visible in playfield (no pitch-black fog hiding the architecture).<br>- **Way out marked / worth finding**: High-contrast exit gate/beacon with distance/lock indicator + optional key/seal markers.<br>- **Map that fills as you go**: Dedicated on-screen cartographic automap panel clearly contrasting *explored cells + breadcrumb path* vs. *unexplored frontier* + `MAP XX%` readout.<br>- **Run timed & counted**: Large tabular HUD with `TIME 01:24.6 / PAR 02:00`, `STEPS`, `WRONG TURNS`, `STAGE X/24`, `SCORE`. |
| **2** | **Fun and depth**: mazes that get harder for a reason, tools that change the route, and a run where a wrong turn costs something. | - **Harder for a reason**: Data-driven 24-stage campaign across 4 structural maze archetypes & hazard mutators, named on HUD and stage selector.<br>- **Tools that change the route**: 3 active route-altering tools (`[Q]`, `[E]`, `[SPACE]`) with charge counts on HUD **and visibly deployed inside the maze** in the cover/action shots.<br>- **Wrong turn costs something**: Signature dead-end penalty/risk mechanic visibly measured on field and HUD (e.g. surge flood / spool snap / stamp tax vs. dead-end salvage reward). |
| **3** | **Feel and polish**: movement that answers at once, a dead end you can feel coming, and a finish that lands. | - **Movement that answers at once**: Directional character poses, footstep/wake trail, corner-buffer responsiveness.<br>- **Dead end you can feel coming**: Pre-branch visual warning cues drawn 2–3 cells before every cul-de-sac (draft streamlines / warning chevrons / shimmer) + dedicated `dead-end-sense.js` module.<br>- **Finish that lands**: Dedicated victory climax & post-run progression screen showing route trace on completed map, split delta, medal awarded, and campaign table update. |
| **4** | **Look and originality**: walls and corridors that read instantly, a map worth looking at, and a palette that keeps the exit findable. Copies of commercial games lose. | - **Walls vs. corridors**: 3/4 architectural bevel/extrusion + contact shadows + textured floors so walls and floors separate even in grayscale.<br>- **Map worth looking at**: Artisanal framed automap with compass/grid ticks, color-coded landmarks, and route line.<br>- **Exit-first palette**: Unique reserved hero hue for player and unique beacon hue for exit.<br>- **100% original**: Physical craft medium, original names, procedural audio, zero commercial IP. |
| **5** | **Structure**: the outline shows the game's own source split into files with one clear job each, named for what they do. | - Clean single-responsibility files under `game/src/` (`engine/`, `systems/`, `data/`, `render/`, `ui/`), each opening with clear exported functions and real data tables so the first-declarations outline showcases real architecture. |

---

## 3. Screenshot Contact-Sheet Plan (4 Real Captures, `<= 256 KiB` Each)

- `screenshots/01-cover-active-maze.png` (**Top `768 x 480` slot**): Wide peak-action playfield mid-run (Stage `7/24`) showing the full visible labyrinth, marked Exit Beacon, partially filled cartographer's automap (`68% MAPPED`) with breadcrumb line, active route tool altering a wall/bridge on the field, visible dead-end warning tells on an adjacent cul-de-sac, live timer + step/wrong-turn counters, keybind tool bar, and slim real content-count strip.
- `screenshots/02-route-tool-payoff.png` (**Bottom-left cell**): Mid-close framing of the signature risk-and-reward payoff / route-tool shortcut in action with a bold across-frame headline banner and measured time/score bonus beneath it.
- `screenshots/03-dead-end-climax-escape.png` (**Bottom-center cell**): Close dramatic camera near the Exit Gate during a final sprint past a closing hazard/dead-end penalty, showing immediate movement trail and exit lock/threshold burst.
- `screenshots/04-finish-campaign-ledger.png` (**Bottom-right cell**): Finish & progression screen over the live scene — completed 100% map route trace, run time vs. par, wrong-turn cost breakdown, medal earned, 24-stage campaign grid with distinct thumbnails/unlocks, and instant `[ENTER / R] Next Stage / Replay` controls.

---

## 4. Competition Mechanics, Blind Rounds & Submission Budget

- **Field scale**: `10,918` entries ranked in Round 2. Visual distinctiveness and instant Criterion 1–4 legibility on the shrunk contact sheet are essential to clear Swiss pairings.
- **Blind rounds (`board: hidden`)**: Nothing is judged on upload. Four rounds run on the server:
  - Round 1: `2026-12-12 18:00 UTC` (`2026-12-13 01:00 WIB`) — done
  - Round 2: `2026-12-13 00:00 UTC` (`2026-12-13 07:00 WIB`) — done
  - **Round 3**: `2026-12-13 06:00 UTC` (**`2026-12-13 13:00 WIB`**)
  - **Final (Round 4 / Deadline)**: `2026-12-13 12:00 UTC` (**`2026-12-13 19:00 WIB`**)
- **Final contender cut (`RULES.txt` lines 204–206)**: The final heat includes the **top 200 entrants from the latest judged round** PLUS **any valid entry not yet rated on that round's board** (i.e., an entry submitted after Round 3's judging cutoff that passes the gate enters the final heat alongside the 200 contenders!). Top 40 after 3 Swiss rounds enter the all-pairs Playoff (`places 1–40`); `places 41–50` place by final Swiss win rate.
- **Entry fee**: Free (`entry_fee: null`). **Prize pool**: `$100 USDC` on Solana across top 50 (`1st $20`, `2nd $11`, `3rd $7`, `4th $5`, `5th $3`, `6th–14th $2`, `15th–50th $1`).
- **Quota**: Max `10` submissions per UTC day, `20` total per competition (plus 1 blind-round slot per round). Latest submission counts unless pinned via `node cli/makefun.mjs final best-maze-game-20261212-1200 <submission_id>`.
- **Experiment protocol**: Ship a clean, 100%-valid v1 build early, verify every gate check (`main.ts` two-run byte-determinism, `0644`/`0755` permissions in `/output`, `bundle`, `check`), then iterate one controlled visual/content upgrade at a time and log every submission in `docs/LOG.md`.
