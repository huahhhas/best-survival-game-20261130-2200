[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/huahhhas/best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/huahhhas/best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

# Emberfall Vale — a survival game

An original 2D canvas survival game for the make.fun bounty
**Make the best survival game** (`best-survival-game-20261130-2200`, $100).

You wake at the edge of a pine vale with an axe, an empty pack and a cold
wind at your back. Gather wood, stone and sunberries. Build a campfire
before dark — the grey wolves hunt at night, and the cold bites harder
than they do.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server — `node serve.ts` does it on http://localhost:8080). No build step,
no network requests, everything is a file under `game/`.

| Key | Action |
| --- | --- |
| WASD / arrows | Walk |
| Mouse click / E | Chop a pine, crack a rock, pick berries |
| 1 | Eat a sunberry (+26 hunger) |
| 2 | Build a campfire — 5 wood + 3 stone |
| 3 | Build a lean-to shelter — 8 wood |
| 4 | Light a torch — 2 wood + 1 berry |
| P | Pause · R | Restart after falling |

## The survival loop

- **Day and night:** a full day lasts 150 seconds. Days are for gathering;
  nights bring wolves and a cold that drains your warmth.
- **Health, hunger, warmth:** three bars in the HUD. Hunger falls steadily;
  warmth falls fast at night. A campfire restores warmth and slowly heals
  you; a lean-to shelters you from the worst of the cold.
- **Gathering and crafting:** pines give wood, boulders give stone, bushes
  give sunberries that regrow over time. Wood and stone become a campfire,
  wood becomes a shelter, wood and berry sap become a torch.
- **Threats:** grey wolves spawn at night and bite. Your axe drives them
  off — a fallen wolf leaves hide. Shy ember-deer graze by day and flee
  when you come close.
- **Weather:** rain comes and goes; it makes fires burn low and fast.

## Layout

```
main.ts            the hand-in program (copies game/ + screenshots/, writes dossier.json)
serve.ts           tiny static server for local playtesting
vendor/            the kit's makefun-game.ts, unchanged
game/
  index.html       page + HUD
  src/config.js    tuning constants
  src/random.js    seeded randomness
  src/world.js     terrain, river, trees, rocks, bushes, structures
  src/player.js    movement, gathering, eating, needs
  src/creatures.js wolves and ember-deer
  src/crafting.js  campfire, shelter and torch recipes
  src/daynight.js  day/night cycle and weather
  src/audio.js     synthesized sound effects (Web Audio, no files)
  src/input.js     keyboard and mouse
  src/render.js    canvas drawing, night lighting, danger arrows
  src/hud.js       bars, clock, inventory strip, messages
  src/shots.js     deterministic screenshot setups (?shot=day|night|gather|dawn)
  src/main.js      the game loop
screenshots/      3–4 real renders of the game running in a browser
```

## License

MIT — see [LICENSE](LICENSE).
