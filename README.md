# Twin Lanterns

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/649431326-commits/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/649431326-commits/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![repository](https://img.shields.io/badge/GitHub-spot--the--difference--game-3a2c1e)](https://github.com/649431326-commits/spot-the-difference-game)

**Two pictures, seven secrets.** Twin Lanterns is a spot-the-difference game
played across three hand-drawn SVG scenes. Each level shows the same picture
twice — Picture A and Picture B — with exactly seven things changed between
them. Find them all.

## How to play

- Click a spot on **either** picture where the twins disagree. A gold ring
  and a check badge mark the find on both boards, and the counter in the HUD
  ticks down.
- A find scores **100 points**, plus **15 more for each step of your current
  streak** — chain finds without a miss to climb fast.
- A wrong click costs **25 points** and breaks the streak.
- Stuck? The teal **Hint** button rings one hidden difference on both boards
  for **40 points**. You get three hints per level.
- Finish under the level's **par time** for a bonus of 2 points per second
  to spare, and earn up to three stars for a clean, hint-free run.

## Levels

1. **Harbor Dawn** (par 2:30) — a lighthouse, a sailboat and a cottage at
   sunrise. Watch the stripes, the sail, and who is (or is not) flying by.
2. **Market Noon** (par 2:30) — three stalls under bunting and paper
   lanterns. Mind the cat; it does not stay where you left it.
3. **Observatory Night** (par 2:45) — a domed observatory under the stars,
   with an owl on the branch and a telescope that will not sit still.

## Controls

| Input | Action |
| --- | --- |
| Mouse / tap | Mark a spot on either picture |
| `←` `↑` `↓` `→` | Steer the lantern ring (mirrored on both boards; `Shift` for fine steps) |
| `Enter` | Mark the spot under the lantern ring |
| `H` | Hint |
| `R` | Restart the level |
| `1`–`3` | Jump to a level |

## Run it

The game is plain static files — no build step, no libraries, no network.
Open `game/index.html` in a browser, or serve the folder:

```sh
cd game && python3 -m http.server 8080
# then visit http://localhost:8080
```

To package the entry the way the bounty scorer sees it (copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Staged screenshot tableaus are available at `game/index.html?shot=found`,
`?shot=level2`, `?shot=level3` and `?shot=win`.

## Layout

- `game/index.html` — page structure: masthead, level tabs, HUD, twin boards
- `game/style.css` — warm-paper theme, markers, hint/cursor rings, overlay
- `game/scenes.js` — the three SVG scenes and their seven differences each
- `game/app.js` — scoring, timer, hints, keyboard ring, WebAudio beeps
- `main.ts` — hand-in packager using the vendored `vendor/makefun-game.ts`
- `screenshots/` — four staged renders, the first is the cover

Built for the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
Source: https://github.com/649431326-commits/spot-the-difference-game

MIT licensed — see `LICENSE`.

ref=amber-heron-40-5770
