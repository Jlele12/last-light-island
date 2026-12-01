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
# no build step, no dependencies — just open the game
open index.html        # macOS
xdg-open index.html    # Linux
# or serve it:
python3 -m http.server 8080   # then visit http://localhost:8080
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
| `index.html` | page shell, HUD bars, crafting bar, overlay |
| `css/style.css` | dark UI theme, HUD/crafting/overlay styling |
| `js/world.js` | seeded island generation (mulberry32), day/night clock, water |
| `js/entities.js` | player, wolf AI (fire-repelled, shelter-aware), survival stats, canvas rendering |
| `js/main.js` | game loop, input, gathering, crafting recipes, HUD wiring, win/lose flow |

---

<sub>Entered on [make.fun](https://make.fun/?ref=x9f5mgjb&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
