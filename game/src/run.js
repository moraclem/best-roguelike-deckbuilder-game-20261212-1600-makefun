// run.js — one climb of the tower: the keeper, deck, gold, relics and map.
// Screens (title/map/combat/reward/rest/shop/event/win/lose) read this state;
// combat.js mutates the combat slice, main.js moves between screens.

import { STARTER_DECK, makeCard } from './cards.js';
import { buildMap } from './map.js';
import { makeRng } from './rng.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    screen: 'title',
    hp: 76, maxHp: 76, gold: 99,
    deck: STARTER_DECK.map(id => makeCard(id)),
    relics: [],
    map: buildMap(rng),
    nodeId: null,          // null = still on the landing, floor 0 rooms are open
    floor: 0,
    combat: null,
    reward: null,          // { cards:[ids], gold, relic|null, kind }
    shop: null,            // { cards:[{id,price,sold}], relic:{id,price,sold}|null, removePrice }
    event: null,
    restUsed: false,
    selectedCard: -1,      // hand index waiting for a target click
    showDeck: false,
    message: '',
    log: [],
    stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, turns: 0 },
    floaters: [],          // transient damage numbers for render.js
    shake: 0,
  };
}

/** Rooms the keeper may enter next: floor 0 from the landing, else node.next. */
export function reachableNodes(state) {
  if (!state.nodeId) return state.map.floors[0];
  const here = state.map.byId[state.nodeId];
  return here.next.map(id => state.map.byId[id]);
}

export function heal(state, amount) {
  state.hp = Math.min(state.maxHp, state.hp + amount);
}

export function gainRelic(state, relicId) {
  if (!state.relics.includes(relicId)) state.relics.push(relicId);
  if (relicId === 'ironlungs') { state.maxHp += 10; heal(state, 10); }
}

export function addLog(state, line) {
  state.log.unshift(line);
  state.log = state.log.slice(0, 6);
}
