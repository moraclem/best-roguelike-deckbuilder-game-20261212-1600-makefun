// engine.js — the whole run simulation of BLACK ORBIT, with no DOM in it.
// render.js draws state; main.js feeds it input; a headless sim can play
// full runs through these same functions to check balance. All randomness
// flows from one seeded generator so a run seed fully describes a run.
import { CARDS, cardById, STARTER_DECK, rewardPool } from './data-cards.js';
import { foeById, foePool, ACTS } from './data-foes.js';
import { RELICS, relicById, EVENTS } from './data-relics.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  return { next, int: n => Math.floor(next() * n),
    pick: a => a[Math.floor(next() * a.length)],
    shuffle: a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
}

let uid = 1;
const inst = id => ({ uid: uid++, id, up: false });
export const fxOf = card => { const d = cardById(card.id); return card.up && d.upFx ? d.upFx : d.fx; };
export const textOf = card => { const d = cardById(card.id); return card.up && d.upText ? d.upText : d.text; };
export const nameOf = card => cardById(card.id).name + (card.up ? '+' : '');
export const costOf = card => cardById(card.id).cost;

export function createRun(seed) {
  const rng = makeRng(seed);
  const G = {
    seed, rng, screen: 'title', act: 1, floor: 0, gold: 60,
    hp: 80, maxHp: 80, deck: STARTER_DECK.map(inst), relics: [],
    map: null, node: null, combat: null, reward: null, shop: null,
    event: null, log: [], fxQueue: [], stats: { kills: 0, cardsPlayed: 0, floors: 0 },
    curseNext: 0, signalNext: 0, lanternUsed: false, over: null,
  };
  G.map = buildMap(G);
  return G;
}

// ---- the star chart: 3 acts × 7 floors of branching nodes ----
export function buildMap(G) {
  const acts = ACTS.map((a, ai) => {
    const floors = [];
    for (let fl = 0; fl < 7; fl++) {
      if (fl === 6) { floors.push([{ type: 'boss', x: 0.5, links: [] }]); continue; }
      const n = fl === 0 ? 2 : 2 + G.rng.int(2);
      const row = [];
      for (let i = 0; i < n; i++) {
        let type = 'battle';
        const roll = G.rng.next();
        if (fl === 5) type = roll < 0.55 ? 'rest' : 'shop';
        else if (fl > 0 && roll < 0.16) type = 'elite';
        else if (fl > 0 && roll < 0.32) type = 'event';
        else if (fl > 1 && roll < 0.44) type = roll < 0.38 ? 'rest' : 'shop';
        row.push({ type, x: n === 1 ? 0.5 : 0.14 + (0.72 * i) / (n - 1) + (G.rng.next() - 0.5) * 0.06, links: [] });
      }
      floors.push(row);
    }
    for (let fl = 0; fl < 6; fl++)
      floors[fl].forEach((node, i) => {
        const next = floors[fl + 1];
        const sorted = next.map((m, j) => [Math.abs(m.x - node.x), j]).sort((p, q) => p[0] - q[0]);
        node.links = [...new Set([sorted[0][1], ...(G.rng.next() < 0.55 && sorted[1] ? [sorted[1][1]] : [])])];
        void i;
      });
    // guarantee every node above floor 0 is reachable
    for (let fl = 1; fl < 7; fl++) floors[fl].forEach((node, j) => {
      if (!floors[fl - 1].some(p => p.links.includes(j))) {
        const nearest = floors[fl - 1].reduce((b, p, i) =>
          Math.abs(p.x - node.x) < Math.abs(floors[fl - 1][b].x - node.x) ? i : b, 0);
        floors[fl - 1][nearest].links.push(j);
      }
    });
    return { ...a, floors };
  });
  return acts;
}

export const hasRelic = (G, id) => G.relics.includes(id);
function fx(G, kind, text, target) { G.fxQueue.push({ kind, text, target }); }
function say(G, line) { G.log.push(line); if (G.log.length > 40) G.log.shift(); }

// ---- entering a node ----
export function enterNode(G, floor, idx) {
  const node = G.map[G.act - 1].floors[floor][idx];
  G.floor = floor; G.node = { floor, idx, type: node.type }; G.stats.floors++;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(G, node.type);
  else if (node.type === 'rest') G.screen = 'rest';
  else if (node.type === 'shop') { buildShop(G); G.screen = 'shop'; }
  else if (node.type === 'event') { G.event = G.rng.pick(EVENTS); G.screen = 'event'; }
}

function foeInstance(G, def, scale) {
  return { def, name: def.name, hp: Math.round(def.hp * scale), maxHp: Math.round(def.hp * scale),
    block: 0, void: 0, weak: 0, vuln: 0, strength: 0, moveIdx: G.rng.int(def.moves.length),
    phase: 1, dead: false };
}

export function startCombat(G, kind) {
  const act = G.act, floor = G.floor;
  const scale = 0.78 + floor * 0.032 + (act - 1) * 0.05;
  let foes = [];
  if (kind === 'boss') foes = [foeInstance(G, G.rng.pick(foePool(act, 'boss')), [0.52, 0.6, 0.68][act - 1])];
  else if (kind === 'elite') foes = [foeInstance(G, G.rng.pick(foePool(act, 'elite')), scale * 0.82)];
  else {
    const count = floor === 0 ? 1 : (G.rng.next() < 0.45 ? 2 : (act > 1 && floor > 2 && G.rng.next() < 0.3 ? 3 : 1));
    for (let i = 0; i < count; i++) foes.push(foeInstance(G, G.rng.pick(foePool(act, 'normal')), scale));
  }
  if (G.curseNext) { foes.forEach(f => f.strength += G.curseNext); G.curseNext = 0; }
  if (hasRelic(G, 'chart-of-bones') && kind !== 'battle') foes.forEach(f => f.void += 4);
  const C = G.combat = {
    kind, foes, turn: 0, charge: 0, block: 0, plating: 0, signal: 0, over: 0,
    might: 0, jammed: 0, powers: [], firstAttackDone: false,
    draw: G.rng.shuffle(G.deck.map(k => ({ ...k }))), hand: [], discard: [], exhaust: [],
  };
  if (hasRelic(G, 'brass-astrolabe')) C.signal += 2;
  if (hasRelic(G, 'plated-keel')) C.plating += 6;
  if (hasRelic(G, 'overclocked-coils')) C.over += 2;
  if (G.signalNext) { C.signal += G.signalNext; G.signalNext = 0; }
  G.screen = 'combat';
  say(G, `${foes.map(f => f.name).join(' + ')} — chart your course.`);
  startPlayerTurn(G);
}

export function maxCharge(G) {
  let n = 3;
  if (hasRelic(G, 'spare-reactor')) n += 1;
  if (G.combat && G.combat.powers.some(p => p === 'charge' || p === 'chargeSignal')) n += 1;
  return n;
}

function drawCards(G, n) {
  const C = G.combat;
  for (let i = 0; i < n; i++) {
    if (!C.draw.length) { if (!C.discard.length) return; C.draw = G.rng.shuffle(C.discard); C.discard = []; }
    if (C.hand.length >= 10) return;
    C.hand.push(C.draw.pop());
  }
}

export function startPlayerTurn(G) {
  const C = G.combat;
  C.turn++; C.block = 0;
  C.charge = Math.max(0, maxCharge(G) - C.jammed); C.jammed = 0;
  for (const p of C.powers) {
    if (p === 'plating') C.plating += 2;
    if (p === 'plating3') C.plating += 3;
    if (p === 'signal') C.signal += 1;
    if (p === 'signal2' || p === 'chargeSignal') C.signal += p === 'signal2' ? 2 : 1;
    if (p === 'might') C.might += 1;
    if (p === 'might2') C.might += 2;
    if (p === 'orbit' || p === 'orbit6') C.foes.filter(f => !f.dead).forEach(f => damageFoe(G, f, p === 'orbit' ? 4 : 6));
  }
  const extra = C.signal; C.signal = 0;
  drawCards(G, 5 + extra + (C.turn === 1 && hasRelic(G, 'captains-log') ? 1 : 0));
  checkCombatEnd(G);
}

export function intentOf(G, foe) {
  const m = foe.def.moves[foe.moveIdx % foe.def.moves.length];
  let v = m.v || 0;
  if (m.kind === 'hit' || m.kind === 'multi' || m.kind === 'drain') {
    v = Math.max(0, Math.round(v * [0.75, 0.85, 0.95][G.act - 1]) + foe.strength - (hasRelic(G, 'quiet-engine') ? 1 : 0));
    if (foe.weak > 0) v = Math.floor(v * 0.75);
  }
  return { ...m, v };
}

function damageFoe(G, foe, amount) {
  if (foe.dead || amount <= 0) return;
  let dmg = amount;
  if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const absorbed = Math.min(foe.block, dmg);
  foe.block -= absorbed; dmg -= absorbed;
  foe.hp -= dmg;
  fx(G, 'dmg', absorbed && !dmg ? `⛨${absorbed}` : `−${dmg}`, foe.name);
  if (foe.hp <= 0 && !foe.dead) {
    foe.dead = true; foe.hp = 0; G.stats.kills++;
    fx(G, 'kill', '✕ DESTROYED', foe.name); say(G, `${foe.name} breaks apart into salvage.`);
  } else if (foe.def.name.startsWith('BOSS') && foe.phase === 1 && foe.hp <= foe.maxHp / 2) {
    foe.phase = 2; foe.strength += 3; foe.block += 15;
    fx(G, 'phase', '⚠ PHASE TWO', foe.name);
    say(G, `${foe.name} sheds its outer hull — it hits harder now.`);
  }
}

export function hurtPlayer(G, amount) {
  const C = G.combat;
  let dmg = amount;
  if (C) {
    const fromBlock = Math.min(C.block, dmg); C.block -= fromBlock; dmg -= fromBlock;
    const fromPlating = Math.min(C.plating, dmg); C.plating -= fromPlating; dmg -= fromPlating;
  }
  if (dmg > 0) { G.hp -= dmg; fx(G, 'hurt', `−${dmg} HULL`, 'player'); }
  else if (amount > 0) fx(G, 'blocked', '⛨ BLOCKED', 'player');
  if (G.hp <= 0) {
    if (hasRelic(G, 'last-lantern') && !G.lanternUsed) {
      G.lanternUsed = true; G.hp = 1; fx(G, 'phase', '✧ THE LANTERN HOLDS', 'player');
      say(G, 'The Last Lantern burns its final hour. You live.');
    } else { G.hp = 0; G.screen = 'dead'; G.over = 'dead'; }
  }
}

// ---- playing a card: one interpreter for the whole 64-card pool ----
export function canPlay(G, card) {
  const cost = costOf(card);
  return cost === 'X' ? G.combat.charge > 0 : G.combat.charge >= cost;
}
export function needsTarget(card) {
  const fxv = fxOf(card);
  return cardById(card.id).type === 'attack' && !fxv.aoe && !fxv.random;
}

export function playCard(G, handIdx, targetIdx) {
  const C = G.combat, card = C.hand[handIdx];
  if (!card || !canPlay(G, card)) return false;
  const def = cardById(card.id), e = fxOf(card);
  const alive = C.foes.filter(f => !f.dead);
  let target = C.foes[targetIdx] && !C.foes[targetIdx].dead ? C.foes[targetIdx] : alive[0];
  const spent = def.cost === 'X' ? C.charge : def.cost;
  C.charge -= spent;
  C.hand.splice(handIdx, 1);
  G.stats.cardsPlayed++;
  fx(G, 'play', nameOf(card), 'player');

  if (e.power) { C.powers.push(e.power); fx(G, 'power', '⬢ POWER ONLINE', 'player'); }
  if (e.charge) C.charge += e.charge;
  if (e.signal) C.signal += e.signal;
  if (e.over) { C.over += e.over; fx(G, 'over', `ϟ OVERCHARGE ${C.over}`, 'player'); }
  if (e.block) C.block += e.block;
  if (e.blockPerSignal) C.block += e.blockPerSignal * C.signal;
  if (e.plating) C.plating += e.plating;
  if (e.heal) { G.hp = Math.min(G.maxHp, G.hp + e.heal); fx(G, 'heal', `+${e.heal} HULL`, 'player'); }
  if (e.gold) G.gold += e.gold;
  if (e.harvest) { const marks = alive.reduce((s, f) => s + f.void, 0); C.charge += Math.floor(marks / (e.harvest === 2 ? 2 : 3)); }
  if (e.void) (e.aoe ? alive : [target]).forEach(f => { if (f) { f.void += e.void; fx(G, 'void', `✦ VOIDMARK ${f.void}`, f.name); } });
  if (e.weak) (e.aoe ? alive : [target]).forEach(f => { if (f) f.weak += e.weak; });
  if (e.vuln) (e.aoe ? alive : [target]).forEach(f => { if (f) f.vuln += e.vuln; });

  const isAttack = def.type === 'attack';
  let overBonus = 0;
  if (isAttack && C.over > 0 && (e.dmg || e.convert || e.blockDmg)) {
    overBonus = e.overDouble ? null : C.over * 3;
    const burn = C.over; C.over = 0;
    if (burn) setTimeoutBurn(G, burn);
  }
  const hitOnce = (foe, base) => {
    if (!foe || foe.dead) return;
    let dmg = base + C.might;
    if (overBonus === null) dmg *= 2; else if (overBonus) { dmg += overBonus; overBonus = 0; }
    damageFoe(G, foe, dmg);
    if (e.voidPerHit && !foe.dead) foe.void += e.voidPerHit;
    if (C.powers.includes('voidOnHit') && !foe.dead) foe.void += 1;
    if (C.powers.includes('voidOnHit2') && !foe.dead) foe.void += 2;
    if (!C.firstAttackDone && hasRelic(G, 'void-compass') && !foe.dead) foe.void += 3;
  };
  if (e.convert) { const dmg = C.plating * e.convert; C.plating = 0; hitOnce(target, dmg); }
  if (e.blockDmg) hitOnce(target, C.block + C.plating + (e.bonus || 0));
  if (e.dmg) {
    let base = e.dmg + (e.dmgPerSignal ? e.dmgPerSignal * C.signal : 0);
    const reps = e.x ? spent : (e.hits || 1) + (e.echoSignal ? Math.min(3, C.signal) : 0);
    for (let i = 0; i < reps; i++) {
      if (e.aoe) C.foes.filter(f => !f.dead).forEach(f => hitOnce(f, base));
      else if (e.random) { const pool = C.foes.filter(f => !f.dead); if (pool.length) hitOnce(G.rng.pick(pool), base); }
      else hitOnce(target && !target.dead ? target : C.foes.find(f => !f.dead), base);
    }
    if (e.bonusIfVoid && target && target.void > 0 && !target.dead) hitOnce(target, e.bonusIfVoid);
  }
  if (isAttack) C.firstAttackDone = true;
  if (e.detonate) {
    const per = e.detonate + (hasRelic(G, 'echo-amplifier') ? 2 : 0);
    (e.aoe ? C.foes.filter(f => !f.dead) : [target]).forEach(f => {
      if (!f || f.dead) return;
      const stacks = f.void; f.void = 0;
      if (stacks > 0) { fx(G, 'detonate', `✦ DETONATE ×${stacks}`, f.name); damageFoe(G, f, stacks * per); }
    });
    if (C.powers.some(p => p.startsWith('detonateDraw'))) {
      drawCards(G, 2);
      if (C.powers.includes('detonateDrawCharge')) C.charge += 1;
    }
  }
  if (e.draw) drawCards(G, e.draw);
  if (e.drawIfSignal && C.signal > 0) drawCards(G, 1);
  if (e.loseHp) hurtPlayer(G, e.loseHp);
  if (def.type === 'power' || e.exhaust) C.exhaust.push(card); else C.discard.push(card);
  checkCombatEnd(G);
  return true;
}
// OVERCHARGE burn lands after the attack resolves, never mid-swing.
function setTimeoutBurn(G, burn) { G.combat.pendingBurn = (G.combat.pendingBurn || 0) + burn; }

export function endTurn(G) {
  const C = G.combat;
  if (C.pendingBurn) { hurtPlayer(G, C.pendingBurn); C.pendingBurn = 0; if (G.screen === 'dead') return; }
  C.hand = C.hand.filter(card => {
    if (fxOf(card).retain) return true;
    C.discard.push(card); return false;
  });
  for (const foe of C.foes) {
    if (foe.dead || G.screen === 'dead') continue;
    const m = intentOf(G, foe);
    foe.block = 0;
    if (m.kind === 'hit') hurtPlayer(G, m.v);
    else if (m.kind === 'multi') for (let i = 0; i < m.n; i++) hurtPlayer(G, m.v);
    else if (m.kind === 'drain') { hurtPlayer(G, m.v); foe.hp = Math.min(foe.maxHp, foe.hp + m.v); }
    else if (m.kind === 'shield') { foe.block += m.v; fx(G, 'shield', `⛨ +${m.v}`, foe.name); }
    else if (m.kind === 'buff') { foe.strength += m.v; fx(G, 'buff', `▲ STRENGTH +${m.v}`, foe.name); }
    else if (m.kind === 'debuff') { C.jammed += 1; fx(G, 'debuff', '≋ JAMMED −1 CHARGE', 'player'); }
    else if (m.kind === 'summon' && C.foes.filter(f => !f.dead).length < 3) {
      const minion = foeInstance(G, foeById(G.act === 1 ? 'rust-mite' : G.act === 2 ? 'void-jelly' : 'signal-wraith'), 0.8);
      C.foes.push(minion); fx(G, 'summon', '✚ REINFORCEMENT', minion.name);
    } else if (m.kind === 'charge') fx(G, 'chargeup', '⚠ CHARGING…', foe.name);
    foe.moveIdx++;
    if (foe.weak > 0) foe.weak--;
    if (foe.vuln > 0) foe.vuln--;
  }
  if (G.screen !== 'dead') startPlayerTurn(G);
}

function checkCombatEnd(G) {
  const C = G.combat;
  if (!C || G.screen !== 'combat') return;
  if (!C.foes.some(f => !f.dead)) {
    const base = C.kind === 'boss' ? 120 : C.kind === 'elite' ? 75 : 28 + G.rng.int(18);
    const gold = Math.round(base * (hasRelic(G, 'salvage-magnet') ? 1.4 : 1));
    G.gold += gold;
    G.hp = Math.min(G.maxHp, G.hp + 2 + (hasRelic(G, 'med-bay-key') ? 6 : 0));
    G.reward = { gold, cards: rollRewardCards(G), relic: null, kind: C.kind };
    if (C.kind !== 'battle') G.reward.relic = rollRelic(G);
    G.screen = 'reward';
    say(G, `Salvage secured: +${gold}.`);
  }
}

export function rollRewardCards(G) {
  const pool = rewardPool(), out = [];
  while (out.length < 3) {
    const roll = G.rng.next();
    const rarity = roll < 0.45 ? 'common' : roll < 0.85 ? 'uncommon' : 'rare';
    const card = G.rng.pick(pool.filter(k => k.rarity === rarity));
    if (!out.some(k => k.id === card.id)) out.push(card);
  }
  return out;
}
export function rollRelic(G) {
  const left = RELICS.filter(r => !G.relics.includes(r.id));
  return left.length ? G.rng.pick(left) : null;
}
export function claimReward(G, cardId) {
  if (cardId) G.deck.push(inst(cardId));
  if (G.reward && G.reward.relic) G.relics.push(G.reward.relic.id);
  const wasBoss = G.reward && G.reward.kind === 'boss';
  G.reward = null; G.combat = null;
  advanceAfterNode(G, wasBoss);
}
export function advanceAfterNode(G, wasBoss) {
  if (wasBoss) {
    if (G.act >= 3) { G.screen = 'victory'; G.over = 'victory'; return; }
    G.act++; G.floor = 0; G.node = null;
    G.hp = Math.min(G.maxHp, G.hp + Math.round(G.maxHp * 0.5));
    say(G, `Act ${G.act}: ${ACTS[G.act - 1].name}. The chart redraws itself.`);
  }
  G.screen = 'map';
}

// ---- rest, shop, events ----
export function restHeal(G) { G.hp = Math.min(G.maxHp, G.hp + Math.round(G.maxHp * 0.4)); advanceAfterNode(G, false); }
export function restUpgrade(G, uidv) {
  const card = G.deck.find(k => k.uid === uidv);
  if (card) card.up = true;
  advanceAfterNode(G, false);
}
const PRICE = { common: 45, uncommon: 75, rare: 130 };
export function buildShop(G) {
  const cards = rollRewardCards(G).concat(rollRewardCards(G)).slice(0, 4)
    .map(d => ({ id: d.id, price: PRICE[d.rarity] + G.rng.int(15), sold: false }));
  G.shop = { cards, relic: rollRelic(G), relicPrice: 150, removePrice: 75, removed: false };
}
export function buyCard(G, i) {
  const item = G.shop.cards[i];
  if (!item || item.sold || G.gold < item.price) return false;
  G.gold -= item.price; item.sold = true; G.deck.push(inst(item.id)); return true;
}
export function buyRelic(G) {
  if (!G.shop.relic || G.gold < G.shop.relicPrice) return false;
  G.gold -= G.shop.relicPrice; G.relics.push(G.shop.relic.id); G.shop.relic = null; return true;
}
export function shopRemove(G, uidv) {
  if (G.shop.removed || G.gold < G.shop.removePrice) return false;
  G.gold -= G.shop.removePrice; G.shop.removed = true;
  G.deck = G.deck.filter(k => k.uid !== uidv); return true;
}
// Returns a follow-up screen the UI must show ('remove' picker) or null.
export function resolveEvent(G, choiceIdx) {
  const choice = G.event.choices[choiceIdx], e = choice.fx;
  if (e.gold) G.gold = Math.max(0, G.gold + e.gold);
  if (e.heal) G.hp = Math.min(G.maxHp, G.hp + e.heal);
  if (e.maxHp) { G.maxHp += e.maxHp; G.hp += e.maxHp; }
  if (e.loseHp) hurtPlayer(G, e.loseHp);
  if (e.curse) G.curseNext += e.curse;
  if (e.signalNext) G.signalNext += e.signalNext;
  if (e.rareCard) G.deck.push(inst(G.rng.pick(CARDS.filter(k => k.rarity === 'rare')).id));
  if (e.relic) { const r = rollRelic(G); if (r) G.relics.push(r.id); }
  if (e.upgrade) { const cands = G.deck.filter(k => !k.up); if (cands.length) G.rng.pick(cands).up = true; }
  G.event = null;
  if (G.screen === 'dead') return null;
  if (e.removeCard) { G.screen = 'remove'; return 'remove'; }
  advanceAfterNode(G, false);
  return null;
}
export function removeFromDeck(G, uidv) {
  G.deck = G.deck.filter(k => k.uid !== uidv);
  advanceAfterNode(G, false);
}
export { ACTS, relicById };
