# last-light-island

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/Jlele12/last-light-island/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/Jlele12/last-light-island/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

**Last Light Island** — a top-down survival game in pure vanilla JavaScript. You wash
ashore on a procedurally scattered island with nothing: gather wood, stone and berries,
drink from the pond, craft a stone axe, spear, campfire and shelter, and hold out through
5 nights while wolves hunt in the dark. The day/night cycle dims the world in real time
and only a burning campfire cuts through it.

![Day gathering](screenshots/1-day-gather.png)
![Night: wolves, campfire, shelter](screenshots/2-night-campfire-wolves.png)
![Deep night fire glow](screenshots/3-deep-night-glow.png)
![Day 3 camp](screenshots/4-day3-camp.png)

## Run it

```sh
# no build step, no dependencies — open the game directly
xdg-open game/index.html     # Linux (or double-click it / `open` on macOS)
# or serve it and visit http://localhost:8080
cd game && python3 -m http.server 8080
```

## Hand-in

`main.ts` (Node 22, standard library only) is the entrypoint the grader runs: it
copies `game/` and `screenshots/` into the output directory and writes
`dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

- **WASD / arrows** — move
- **hold E** — gather from trees / rocks / bushes, or drink at the pond
- **1–5** — craft Stone Axe, Campfire, Shelter, Spear, or eat
- **Space** — attack wolves

Hunger, thirst and warmth drain constantly; berries and cooked wolf meat restore food,
the pond restores water, campfires and the shelter restore warmth. Wolves spawn at
nightfall, scale with the day count, and keep their distance from lit fires. Survive
5 nights to be rescued.

## Code outline

| File | What it does |
| --- | --- |
| `main.ts` | Node 22 entrypoint: hands `game/` + `screenshots/` in and writes `dossier.json` |
| `game/index.html` | page shell, HUD bars, crafting bar, overlay |
| `game/css/style.css` | dark UI theme, HUD/crafting/overlay styling |
| `game/js/world.js` | seeded island generation (mulberry32), day/night clock, water |
| `game/js/entities.js` | player, wolf AI (fire-repelled, shelter-aware), survival stats, canvas rendering |
| `game/js/main.js` | game loop, input, gathering, crafting recipes, HUD wiring, win/lose flow |

---

<sub>Entered on [make.fun](https://make.fun/?ref=x9f5mgjb&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
