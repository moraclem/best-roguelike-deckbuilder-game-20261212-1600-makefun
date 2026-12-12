// combat.js — turn-based card combat: draw 5, spend Energy (lamp oil), read the
// enemies' intents, end the turn and watch those intents land. Pure state
// mutation plus an events list, so render.js can float damage numbers and
// audio.js can bleep without either knowing the rules.

import { cardFace, makeCard, needsTarget } from './cards.js';
import { ENEMIES } from './enemies.js';
import { addLog } from './run.js';

function spawnEnemy(state, id) {
  const def = ENEMIES[id];
  const hp = state.rng.int(def.hp[0], def.hp[1]) + (state.floor > 9 && !def.boss ? 6 : 0);
  return {
    id, name: def.name, art: def.art, tint: def.tint,
    hp, maxHp: hp, block: 0, status: {},
    elite: Boolean(def.elite), boss: Boolean(def.boss),
    moveOffset: state.rng.int(0, def.moves.length - 1), intent: null,
  };
}

/** Pick (and store) what each living enemy will do on its next turn. */
export function rollIntents(state) {
  const c = state.combat;
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) { enemy.intent = null; continue; }
    const moves = ENEMIES[enemy.id].moves;
    let move = moves[(enemy.moveOffset + c.turn - 1) % moves.length];
    if (move.kind === 'summon' && c.enemies.filter(e => e.hp > 0).length >= 3) {
      move = moves.find(m => m.kind === 'attack') || move;
    }
    enemy.intent = move;
  }
}

export function startCombat(state, enemyIds, kind) {
  const c = {
    kind, turn: 1, energy: 3, maxEnergy: 3,
    draw: state.rng.shuffle(state.deck.map(card => ({ ...card }))),
    hand: [], discard: [], exhaust: [],
    enemies: enemyIds.map(id => spawnEnemy(state, id)),
    playerBlock: state.relics.includes('brasskey') ? 6 : 0,
    playerStatus: state.relics.includes('emberbead') ? { kindled: 1 } : {},
    powers: { block: 0, energy: 0 },
    retainBlock: false, exhaustedCount: 0, over: false, won: false,
  };
  state.combat = c;
  state.selectedCard = -1;
  rollIntents(state);
  drawCards(state, 5 + (state.relics.includes('gullfeather') ? 1 : 0));
  if (state.relics.includes('oilflask')) c.energy += 1;
  addLog(state, kind === 'boss' ? 'The Tide Maw rises. Light the lamp or drown.'
    : kind === 'elite' ? 'An elite blocks the stair. Its relic glints.' : 'The tide brings trouble.');
  return c;
}

export function drawCards(state, count) {
  const c = state.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (c.draw.length === 0) {
      if (c.discard.length === 0) return;
      c.draw = state.rng.shuffle(c.discard);
      c.discard = [];
      addLog(state, 'Discard shuffled back into the deck.');
    }
    c.hand.push(c.draw.pop());
  }
}

function addStatus(target, status, amount) {
  target.status[status] = (target.status[status] || 0) + amount;
}

/** Damage after Kindled/Dimmed/Soaked, before Block. */
export function attackDamage(base, attackerStatus, targetStatus) {
  let dmg = base + (attackerStatus.kindled || 0);
  if (attackerStatus.dimmed) dmg = Math.floor(dmg * 0.75);
  if (targetStatus.soaked) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function damageEnemy(state, enemy, raw, events, pierce = false) {
  if (enemy.hp <= 0) return;
  let dmg = raw;
  if (!pierce && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed; dmg -= absorbed;
    if (absorbed) events.push({ type: 'blocked', who: enemy.name, amount: absorbed });
  }
  enemy.hp -= dmg;
  state.stats.damageDealt += dmg;
  events.push({ type: 'hitEnemy', who: enemy.name, amount: dmg, killed: enemy.hp <= 0 });
  if (enemy.hp <= 0) addLog(state, `${enemy.name} is washed away.`);
}

function damagePlayer(state, raw, events, source) {
  const c = state.combat;
  let dmg = raw;
  if (c.playerBlock > 0) {
    const absorbed = Math.min(c.playerBlock, dmg);
    c.playerBlock -= absorbed; dmg -= absorbed;
    if (absorbed) events.push({ type: 'blocked', who: 'you', amount: absorbed });
  }
  state.hp -= dmg;
  events.push({ type: 'hitPlayer', amount: dmg, source });
  if (dmg >= 12) state.shake = 1;
}

function gainBlock(state, amount, events) {
  const c = state.combat;
  const gained = c.playerStatus.frail ? Math.floor(amount * 0.75) : amount;
  c.playerBlock += gained;
  events.push({ type: 'block', amount: gained });
}

/** Can this hand card be played right now (ignoring target choice)? */
export function playable(state, handIndex) {
  const c = state.combat;
  if (!c || c.over) return false;
  const face = cardFace(c.hand[handIndex]);
  return face.cost >= 0 && face.cost <= c.energy;
}

/**
 * Play a card. Returns { ok, events } or { ok:false, needTarget:true } when the
 * player still has to click an enemy. Target defaults to the only enemy.
 */
export function playCard(state, handIndex, targetIndex = -1) {
  const c = state.combat;
  const events = [];
  if (!playable(state, handIndex)) return { ok: false, events };
  const inst = c.hand[handIndex];
  const face = cardFace(inst);
  const living = c.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0);
  if (needsTarget(face) && targetIndex < 0) {
    if (living.length === 1) targetIndex = living[0][1];
    else return { ok: false, needTarget: true, events };
  }
  const target = targetIndex >= 0 ? c.enemies[targetIndex] : null;
  c.energy -= face.cost;
  c.hand.splice(handIndex, 1);
  state.selectedCard = -1;
  state.stats.cardsPlayed++;
  const fx = face.fx;

  const hitOne = (enemy) => {
    const per = fx.dmgPerHand ? fx.dmgPerHand * (c.hand.length + 1)
      : (fx.dmg || 0) + (fx.soakedBonus && enemy.status.soaked ? fx.soakedBonus : 0)
      + (fx.exhaustBonus ? fx.exhaustBonus * c.exhaustedCount : 0);
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      damageEnemy(state, enemy, attackDamage(per, c.playerStatus, enemy.status), events);
    }
  };
  if (fx.dmg || fx.dmgPerHand) {
    if (fx.all) living.forEach(([enemy]) => hitOne(enemy));
    else if (target) hitOne(target);
  }
  if (target) {
    if (fx.soaked) addStatus(target, 'soaked', fx.soaked);
    if (fx.dimmed) addStatus(target, 'dimmed', fx.dimmed);
    if (fx.saltrot) addStatus(target, 'saltrot', fx.saltrot);
    if (fx.doubleSaltrot) target.status.saltrot = (target.status.saltrot || 0) * 2;
  }
  for (const [enemy] of living) {
    if (fx.soakedAll) addStatus(enemy, 'soaked', fx.soakedAll);
    if (fx.dimmedAll) addStatus(enemy, 'dimmed', fx.dimmedAll);
  }
  if (fx.block) gainBlock(state, fx.block, events);
  if (fx.retainBlock) c.retainBlock = true;
  if (fx.energy) c.energy += fx.energy;
  if (fx.draw) { drawCards(state, fx.draw); events.push({ type: 'draw', amount: fx.draw }); }
  if (fx.kindled) addStatus({ status: c.playerStatus }, 'kindled', fx.kindled);
  if (fx.selfFrail) c.playerStatus.frail = (c.playerStatus.frail || 0) + fx.selfFrail;
  if (fx.heal) { state.hp = Math.min(state.maxHp, state.hp + fx.heal); events.push({ type: 'heal', amount: fx.heal }); }
  if (fx.powerBlock) c.powers.block += fx.powerBlock;
  if (fx.powerEnergy) c.powers.energy += fx.powerEnergy;

  if (face.type === 'power' || fx.exhaust) { c.exhaust.push(inst); c.exhaustedCount++; }
  else c.discard.push(inst);
  addLog(state, `Played ${face.name}.`);
  checkCombatEnd(state, events);
  return { ok: true, events };
}

function checkCombatEnd(state, events) {
  const c = state.combat;
  if (c.enemies.every(e => e.hp <= 0)) { c.over = true; c.won = true; events.push({ type: 'victory' }); }
  if (state.hp <= 0) { c.over = true; c.won = false; events.push({ type: 'defeat' }); }
}

function tickStatuses(status, keep = ['kindled']) {
  for (const key of Object.keys(status)) {
    if (keep.includes(key)) continue;
    status[key] -= 1;
    if (status[key] <= 0) delete status[key];
  }
}

/** End the player turn: discard, enemies act on their shown intents, new turn. */
export function endTurn(state) {
  const c = state.combat;
  const events = [];
  if (!c || c.over) return events;
  state.stats.turns++;
  const retained = c.hand.filter(inst => cardFace(inst).fx.retain);
  if (state.relics.includes('chartcase') && c.hand.length > retained.length) {
    const extra = c.hand.find(inst => !retained.includes(inst));
    if (extra) retained.push(extra);
  }
  c.discard.push(...c.hand.filter(inst => !retained.includes(inst)));
  c.hand = retained;
  // Your debuffs tick at the end of YOUR turn, so ones enemies are about to
  // apply will still bite through your whole next turn.
  tickStatuses(c.playerStatus);

  for (const enemy of c.enemies) {
    enemy.block = 0; // Block protected it through your turn; now it fades.
    if (enemy.hp <= 0) continue;
    if (enemy.status.saltrot) {
      damageEnemy(state, enemy, enemy.status.saltrot, events, true);
      events.push({ type: 'saltrot', who: enemy.name, amount: enemy.status.saltrot });
      if (enemy.hp <= 0) continue;
    }
    const move = enemy.intent;
    if (!move) continue;
    events.push({ type: 'enemyAct', who: enemy.name, label: move.label });
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        damagePlayer(state, attackDamage(move.dmg, enemy.status, c.playerStatus), events, enemy.name);
      }
      if (move.saltrot) addLog(state, 'Salt stings your coat.');
    } else if (move.kind === 'defend') {
      enemy.block += move.block;
      events.push({ type: 'enemyBlock', who: enemy.name, amount: move.block });
    } else if (move.kind === 'buff') {
      addStatus(enemy, 'kindled', move.kindled || 0);
      addLog(state, `${enemy.name} grows stronger (${move.label}).`);
    } else if (move.kind === 'debuff') {
      if (move.frail) c.playerStatus.frail = (c.playerStatus.frail || 0) + move.frail;
      if (move.dimmed) c.playerStatus.dimmed = (c.playerStatus.dimmed || 0) + move.dimmed;
      addLog(state, `${enemy.name}: ${move.label} — you are weakened.`);
    } else if (move.kind === 'curse') {
      c.discard.push(makeCard(move.card));
      addLog(state, `${enemy.name} shuffles a ${move.card === 'sodden' ? 'Sodden Chart' : 'Barnacled Glove'} into your discard.`);
      events.push({ type: 'curse', who: enemy.name });
    } else if (move.kind === 'summon') {
      const ally = spawnEnemy(state, move.summon);
      c.enemies.push(ally);
      addLog(state, `${enemy.name} calls a ${ally.name}!`);
      events.push({ type: 'summon', who: ally.name });
    }
    if (state.hp <= 0) break;
  }
  for (const enemy of c.enemies) tickStatuses(enemy.status);
  checkCombatEnd(state, events);
  if (c.over) return events;

  c.turn++;
  if (!c.retainBlock) c.playerBlock = 0;
  c.retainBlock = false;
  c.energy = c.maxEnergy + c.powers.energy;
  if (c.powers.block) gainBlock(state, c.powers.block, events);
  rollIntents(state);
  drawCards(state, 5);
  events.push({ type: 'newTurn', turn: c.turn });
  return events;
}

/** Short readable intent text with live numbers (Kindled/Dimmed folded in). */
export function intentText(state, enemy) {
  const move = enemy.intent;
  if (!move) return '';
  if (move.kind === 'attack') {
    const per = attackDamage(move.dmg, enemy.status, state.combat.playerStatus);
    return move.hits ? `⚔ ${per}×${move.hits}` : `⚔ ${per}`;
  }
  if (move.kind === 'defend') return `▦ ${move.block}`;
  if (move.kind === 'buff') return `✦ +${move.kindled}`;
  if (move.kind === 'debuff') return '◐ Debuff';
  if (move.kind === 'curse') return '☂ Curse';
  if (move.kind === 'summon') return '♆ Summon';
  return move.label;
}
