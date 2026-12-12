# Tidewick

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/moraclem/best-roguelike-deckbuilder-game-20261212-1600-makefun/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/moraclem/best-roguelike-deckbuilder-game-20261212-1600-makefun/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder: climb the drowned lighthouse, burn lamp-oil as Energy,
read every tide-creature's intent, and relight the lamp before the Tide Maw
swallows the light.

Entry for the make.fun bounty:
https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

## How to play

- Climb a **14-floor branching map** — fights, elites (they pay relics), rests,
  shops and strange events — ending at the boss, **the Tide Maw**.
- Each combat turn you draw 5 cards and get **3 Energy**. Enemies show their
  **intent** (attack / defend / buff / debuff / curse / summon) before it lands,
  so every turn is a plan: block the big hit, dim the multi-attack, soak the
  brute, kill the buffer first.
- Win fights to draft 1 of 3 cards from a pool of 30+ (attacks, skills, powers;
  common to rare). Combos live in the statuses: **Soaked** (+50% damage taken),
  **Dimmed** (−25% dealt), **Saltrot** (damage over time), **Kindled** (+damage
  on every attack), plus exhaust, retain, multi-hit and AoE cards.
- Rest to heal or upgrade a card to its **+** form. Spend gold in shops on
  cards, relics, or removing a card. Death ends the run; the next tide deals a
  different map and deck.

## Controls

- **Mouse:** click a card to play it (click an enemy if it needs a target),
  click glowing map rooms, click END TURN.
- **Keys:** `1`–`9` play cards / pick rewards, `Enter` or `Space` ends the
  turn, `D` views your deck, `M` mutes, `Esc` cancels.

## Running it

Static files, no build step, no network: serve `game/` with any static server
(or open `game/index.html` in desktop Chrome) and play. Screenshot scenes are
built in: `?shot=combat|map|reward|boss&seed=N`. The seed in the URL
(`?seed=N`) makes a run reproducible — same map, same draws, same tide.

`node main.ts` (Node 22) copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (default `/output`) and writes `dossier.json` there.
