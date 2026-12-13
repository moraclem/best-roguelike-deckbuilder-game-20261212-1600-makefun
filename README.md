# Battle Bakery: Sourdough Siege

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/moraclem/best-roguelike-deckbuilder-game-20261212-1600-makefun/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/moraclem/best-roguelike-deckbuilder-game-20261212-1600-makefun/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

My entry for the [make.fun bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

A bright roguelike deckbuilder. You are a baker defending your dawn market
stall from rival bakers, crumb pigeons, a health inspector — and finally the
Sourdough Golem. Stack PROOF to make attacks hit harder, burn enemies with
TOAST every turn, and chill their intent badges with FROST.

## Play

Serve the `game/` folder with any static server and open `index.html`
(for example `python3 -m http.server -d game 8080`, then visit the local
page it prints). Everything runs offline once the files are on disk.
Click cards to play them (or keys 1–5), click an enemy to target, SPACE ends
the turn. Branch across the market map: fights, elites, rest, shop, events,
and the boss at the end of every road.

## Layout

- `game/js/cards.js` — 33 recipe cards and 8 bakery tools (relics) as data
- `game/js/enemies.js` — 11 enemies with readable intent cycles
- `game/js/map.js` — branching market map ending at the boss
- `game/js/combat.js` — run state, card play, enemy turns, rewards
- `game/js/ui.js` — screens and input (mouse + keyboard)
- `game/js/audio.js` — WebAudio bleeps, no audio files
- `main.ts` — copies `game/` + `screenshots/` out and writes `dossier.json`

MIT licensed. Original theme, names, art (emoji + CSS) and sounds.
