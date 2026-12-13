# BLACK ORBIT — 64 cards, 24 foes, 3 acts

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/moraclem/best-roguelike-deckbuilder-game-20261212-1600-makefun/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/moraclem/best-roguelike-deckbuilder-game-20261212-1600-makefun/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder among dead stars, built for the
[make.fun bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

You are the last cartographer-pilot of a dead star. Chart a branching route
through **3 acts** — The Shattered Ring, The Hollow Reactor, The Event
Horizon — **21 floors** of battles, elites, rest docks, salvage shops and
anomalies, ending each act against a boss with a phase change. Death ends
the chart; every run is seeded and different.

## Content

- **64 cards** — attacks, skills and powers, each upgradeable, drafted 1-of-3 after battles
- **24 foes** — 18 regulars, 3 elites, 3 bosses, all with readable intent badges
- **12 artifacts** with real run-changing effects, **8 anomaly events** with hard trade-offs
- **4 interacting status systems** that combo into plans:
  - **VOIDMARK** stacks on foes; DETONATE cards spend them for burst damage
  - **PLATING** is block that never expires — and can be converted into damage
  - **OVERCHARGE** makes your next attack hit +3 per stack, then burns you
  - **SIGNAL** draws extra cards next turn and feeds signal-lance combos

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` statically).
No build step, no network: everything is local.

- Pick a node on the star chart each floor; the boss waits at the top.
- In combat, spend **Charge** to play cards from your hand. The badge above
  each foe is its **intent** — exactly what it will do when you end your
  turn. Block the lance, race the charger, kill the summoner first.
- Click a card, then a foe. Keys **1–9** play cards, **Enter** ends the turn.
- Draft 1 of 3 cards after battles (or skip), rest to heal or upgrade,
  spend salvage in shops, and build an engine: mark everything, then
  detonate the sky.

## Structure

- `game/js/data-cards.js` — the 64-card pool as pure data, one effect vocabulary
- `game/js/data-foes.js` — 24 foes, intent patterns, the 3 acts
- `game/js/data-relics.js` — 12 artifacts, 8 anomaly events
- `game/js/engine.js` — the whole run simulation, no DOM (headless-simulatable)
- `game/js/render.js` — every screen, foe SVG silhouettes, intent badges
- `game/js/audio.js` — WebAudio synth blips, no audio files
- `game/js/main.js` — input, feel (floaters, shake), screenshot states (`#shot=combat|map|reward|boss`)
- `main.ts` — copies `game/` + `screenshots/` to the output and writes `dossier.json`

MIT licensed. Original art, names and sounds; any resemblance to other
deckbuilders is the genre talking. Good luck out there, cartographer —
the dark is chartable, but it is not kind.
