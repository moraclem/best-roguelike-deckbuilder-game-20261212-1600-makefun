// main.js — Tidewick's controller: screens, room entry, rewards, shop, rest,
// events, and the deterministic ?shot= scenes used for screenshots.
// Rules live in combat.js; drawing lives in render.js; this file only routes.

import { makeCard, rollReward, CARDS } from './cards.js';
import { encounterFor, ENEMIES, RELIC_IDS } from './enemies.js';
import { startCombat, playCard, endTurn } from './combat.js';
import { newRun, reachableNodes, heal, gainRelic, addLog } from './run.js';
import { rollEvent } from './events.js';
import { render } from './render.js';
import { bindKeyboard, fitStage } from './input.js';
import { sounds, toggleMute } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
let state = newRun(Number(params.get('seed')) || Math.floor(Math.random() * 900000) + 1000);

function draw() { render(state, stage); }

function float(text, cls, x, y) {
  const floater = { text, cls, x, y };
  state.floaters.push(floater);
  setTimeout(() => { state.floaters = state.floaters.filter(f => f !== floater); draw(); }, 1300);
}

/** Turn combat events into damage numbers, sounds and the end of the fight. */
function presentEvents(events) {
  let slot = 0;
  for (const event of events) {
    slot++;
    if (event.type === 'hitEnemy') {
      float(`-${event.amount}`, 'dmg', 700 + (slot % 3) * 150, 190 + (slot % 2) * 46);
      if (event.amount >= 14) sounds.bigHit(); else sounds.hit();
    } else if (event.type === 'hitPlayer') {
      float(event.amount ? `-${event.amount}` : 'Blocked!', event.amount ? 'dmg' : 'blocked', 150, 210);
      if (event.amount) sounds.hurt(); else sounds.block();
    } else if (event.type === 'block') { float(`+${event.amount} Block`, 'good', 110, 300); sounds.block(); }
    else if (event.type === 'heal') { float(`♥ +${event.amount}`, 'good', 150, 260); sounds.heal(); }
    else if (event.type === 'saltrot') float(`✳ -${event.amount}`, 'good', 760, 150);
    else if (event.type === 'curse') sounds.hurt();
    else if (event.type === 'newTurn') sounds.turn();
  }
  const c = state.combat;
  if (c && c.over) {
    if (c.won) setTimeout(winCombat, 650);
    else setTimeout(() => { state.screen = 'lose'; sounds.lose(); draw(); }, 650);
  }
}

function unownedRelic() {
  const pool = RELIC_IDS.filter(id => !state.relics.includes(id));
  return pool.length ? state.rng.pick(pool) : null;
}

function winCombat() {
  const kind = state.combat.kind;
  state.stats.fights++;
  if (kind === 'elite') state.stats.elites++;
  if (state.relics.includes('saltheart')) heal(state, 3);
  const choices = state.relics.includes('tidecompass') ? 4 : 3;
  const cards = [];
  while (cards.length < choices) {
    const id = rollReward(state.rng, kind === 'fight' ? 0 : 1);
    if (!cards.includes(id)) cards.push(id);
  }
  state.reward = {
    kind, cards,
    gold: kind === 'boss' ? 150 : kind === 'elite' ? state.rng.int(55, 80) : state.rng.int(18, 38),
    relic: kind === 'fight' ? null : unownedRelic(),
  };
  state.gold += state.reward.gold;
  if (state.reward.relic) gainRelic(state, state.reward.relic);
  state.screen = 'reward';
  sounds.coin();
  draw();
}

function finishReward(cardId) {
  if (cardId) state.deck.push(makeCard(cardId));
  const wasBoss = state.reward.kind === 'boss';
  state.reward = null;
  state.combat = null;
  state.screen = wasBoss ? 'win' : 'map';
  if (wasBoss) sounds.win();
  draw();
}

function enterNode(node) {
  node.visited = true;
  state.nodeId = node.id;
  state.floor = node.floor;
  state.message = '';
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(state, encounterFor(state.rng, node.floor, node.type), node.type);
    state.screen = 'combat';
  } else if (node.type === 'rest') {
    state.screen = 'rest';
  } else if (node.type === 'shop') {
    const cards = [];
    while (cards.length < 3) {
      const id = rollReward(state.rng, 1);
      if (!cards.some(item => item.id === id)) {
        cards.push({ id, sold: false, price: CARDS[id].rarity === 'rare' ? 150 : CARDS[id].rarity === 'uncommon' ? 95 : 55 });
      }
    }
    const relicId = unownedRelic();
    state.shop = { cards, relic: relicId ? { id: relicId, price: 170, sold: false } : null, removePrice: 75, removing: false };
    state.screen = 'shop';
  } else if (node.type === 'event') {
    state.event = rollEvent(state);
    state.screen = 'event';
  }
  draw();
}

function tryPlayCard(index) {
  if (state.screen !== 'combat') return;
  const result = playCard(state, index);
  if (result.needTarget) {
    state.selectedCard = index;
    sounds.draw();
  } else if (result.ok) {
    sounds.playCard();
    presentEvents(result.events);
  }
  draw();
}

const actions = {
  start() { state.screen = 'map'; sounds.turn(); draw(); },
  restart() { state = newRun(Math.floor(Math.random() * 900000) + 1000); state.screen = 'map'; draw(); },
  node(id) {
    const node = reachableNodes(state).find(n => n.id === id);
    if (node) { sounds.draw(); enterNode(node); }
  },
  card(index) {
    if (state.selectedCard === index) { state.selectedCard = -1; draw(); return; }
    tryPlayCard(index);
  },
  enemy(index) {
    if (state.selectedCard < 0) return;
    const result = playCard(state, state.selectedCard, index);
    if (result.ok) { sounds.playCard(); presentEvents(result.events); }
    draw();
  },
  'end-turn'() {
    if (state.screen !== 'combat' || state.combat.over) return;
    state.selectedCard = -1;
    presentEvents(endTurn(state));
    draw();
  },
  reward(index) { finishReward(state.reward.cards[index]); },
  'skip-reward'() { finishReward(null); },
  'rest-heal'() { heal(state, Math.floor(state.maxHp * 0.3)); sounds.heal(); state.screen = 'map'; draw(); },
  'rest-upgrade'(index) {
    state.deck[index].upgraded = true;
    sounds.coin();
    state.screen = 'map';
    draw();
  },
  'buy-card'(index) {
    const item = state.shop.cards[index];
    if (state.gold < item.price || item.sold) return;
    state.gold -= item.price; item.sold = true;
    state.deck.push(makeCard(item.id));
    sounds.coin(); draw();
  },
  'buy-relic'() {
    const item = state.shop.relic;
    if (!item || state.gold < item.price || item.sold) return;
    state.gold -= item.price; item.sold = true;
    gainRelic(state, item.id);
    sounds.coin(); draw();
  },
  'buy-remove'() { if (state.gold >= state.shop.removePrice) { state.shop.removing = true; draw(); } },
  'cancel-remove'() { state.shop.removing = false; draw(); },
  'remove-card'(index) {
    state.gold -= state.shop.removePrice;
    state.deck.splice(index, 1);
    state.shop.removing = false;
    sounds.coin(); draw();
  },
  leave() { state.shop = null; state.screen = 'map'; draw(); },
  event(index) {
    const line = state.event.choices[index].apply(state);
    state.message = line;
    addLog(state, line);
    state.event = null;
    if (state.hp <= 0) { state.screen = 'lose'; sounds.lose(); }
    else state.screen = 'map';
    draw();
  },
  deck() { state.showDeck = !state.showDeck; draw(); },
  mute() { toggleMute(); draw(); },
};

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = actions[el.dataset.action];
  if (!action) return;
  if (el.dataset.index !== undefined) action(Number(el.dataset.index));
  else if (el.dataset.id !== undefined) action(el.dataset.id);
  else action();
});

bindKeyboard({
  pickNumber(index) {
    if (state.screen === 'combat') tryPlayCard(index);
    else if (state.screen === 'reward' && state.reward.cards[index]) finishReward(state.reward.cards[index]);
  },
  confirm() {
    if (state.screen === 'combat') actions['end-turn']();
    else if (state.screen === 'title') actions.start();
    else if (state.screen === 'win' || state.screen === 'lose') actions.restart();
  },
  cancel() {
    if (state.showDeck) state.showDeck = false;
    else state.selectedCard = -1;
    draw();
  },
  toggleDeck() { if (state.screen !== 'title') actions.deck(); },
  toggleMute() { actions.mute(); },
});

/** Deterministic screenshot scenes: real game state, staged for the camera. */
function setupShot(kind) {
  state.shot = true;
  const richDeck = ['flare', 'brace', 'douse', 'harpoon', 'deluge', 'lanternswing', 'oilskin',
    'emberoil', 'riptide', 'foghorn', 'sunlens', 'trimwick', 'shutters', 'gaff', 'saltspray', 'tidecall'];
  if (kind === 'combat' || kind === 'boss') {
    state.deck = richDeck.map(id => makeCard(id));
    state.deck[3].upgraded = true; state.deck[10].upgraded = true;
    state.relics = ['brasskey', 'emberbead', 'gullfeather'];
    state.hp = 58; state.gold = 143;
    state.floor = kind === 'boss' ? 13 : 6;
    startCombat(state, kind === 'boss' ? ['maw', 'jelly'] : ['barnacle', 'eel', 'siren'], kind === 'boss' ? 'boss' : 'fight');
    const c = state.combat;
    c.hand = ['sunlens', 'harpoon', 'deluge', 'lanternswing', 'oilskin', 'trimwick'].map(id => makeCard(id));
    c.hand[1].upgraded = true;
    c.draw = richDeck.slice(0, 7).map(id => makeCard(id));
    c.discard = ['flare', 'brace', 'douse', 'gaff'].map(id => makeCard(id));
    c.exhaust = [makeCard('tidecall')];
    c.energy = 3; c.playerBlock = 9; c.turn = kind === 'boss' ? 4 : 3;
    c.playerStatus = { kindled: 2 };
    c.enemies[0].status = { soaked: 2, saltrot: 3 };
    c.enemies[0].hp = Math.floor(c.enemies[0].maxHp * 0.62);
    if (c.enemies[1]) { c.enemies[1].block = 8; c.enemies[1].status = { dimmed: 1 }; }
    if (c.enemies[2]) c.enemies[2].hp = Math.floor(c.enemies[2].maxHp * 0.8);
    if (kind === 'boss') {
      c.enemies[0].intent = ENEMIES.maw.moves[5]; // FINAL SWELL, telegraphed
      c.enemies[1].intent = ENEMIES.jelly.moves[1];
    } else {
      c.enemies[0].intent = ENEMIES.barnacle.moves[0]; // Clamp 7
      c.enemies[1].intent = ENEMIES.eel.moves[0];      // Twin Bite, Dimmed to 3x2
      c.enemies[2].intent = ENEMIES.siren.moves[2];    // Call the Gulls
    }
    state.message = kind === 'boss'
      ? 'FINAL SWELL: 22 incoming. Block, dim the Maw, or burst it down first.'
      : 'Soaked Barnacle takes +50% damage. Incoming 7 + 3×2, and the Siren summons — plan the turn.';
    state.log = ['Played Deluge — all Soaked.', 'Eel is Dimmed: bites for 3×2.'];
    state.floaters = [
      { text: '-18', cls: 'dmg', x: 520, y: 168 },
      { text: '+9 Block', cls: 'good', x: 64, y: 292 },
    ];
    state.screen = 'combat';
  } else if (kind === 'map') {
    state.deck = richDeck.map(id => makeCard(id));
    state.relics = ['brasskey', 'saltheart'];
    state.hp = 61; state.gold = 128; state.stats.fights = 5; state.stats.elites = 1;
    let node = state.map.floors[0][0];
    for (let floor = 0; floor <= 5; floor++) {
      node.visited = true;
      state.nodeId = node.id;
      state.floor = floor;
      if (floor < 5) node = state.map.byId[node.next[0]];
    }
    state.screen = 'map';
  } else if (kind === 'reward') {
    state.deck = richDeck.map(id => makeCard(id));
    state.relics = ['brasskey', 'emberbead', 'saltheart'];
    state.hp = 52; state.gold = 187; state.floor = 8;
    state.reward = { kind: 'elite', cards: ['krakenwake', 'undertow', 'brassheart'], gold: 72, relic: 'tidecompass' };
    state.screen = 'reward';
  }
}

const shot = params.get('shot');
if (shot) setupShot(shot);
fitStage(stage);
draw();
