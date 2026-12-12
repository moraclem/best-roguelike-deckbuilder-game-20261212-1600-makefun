// render.js — draws every screen as DOM from state: title, branching map,
// combat arena (hand, Energy orb, enemy intents), reward, rest, shop, event.
// DOM keeps card text crisp at screenshot size; CSS in index.html does the feel.

import { cardFace, STATUS_INFO } from './cards.js';
import { RELICS } from './enemies.js';
import { intentText, playable } from './combat.js';
import { NODE_INFO, reachName } from './map.js';
import { reachableNodes } from './run.js';
import { enemySvg, keeperSvg, lighthouseSvg } from './art.js';
import { isMuted } from './audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

/** One card face. `extra` carries data attributes / classes for the screen using it. */
export function cardHtml(inst, extra = '', keyHint = '') {
  const face = cardFace(inst);
  return `<button class="card rarity-${face.rarity} type-${face.type} ${extra}" data-card="${face.id}" title="${esc(face.name)} — ${esc(face.text)}">
    <span class="cost">${face.cost < 0 ? '—' : face.cost}</span>
    ${keyHint ? `<span class="key-hint">${keyHint}</span>` : ''}
    <span class="card-name">${esc(face.name)}</span>
    <span class="card-art"><span class="card-glyph">${face.glyph}</span></span>
    <span class="card-type">${face.type} · ${face.rarity}</span>
    <span class="card-text">${esc(face.text)}</span>
  </button>`;
}

function statusChips(status) {
  return Object.entries(status || {}).filter(([, n]) => n > 0).map(([key, n]) =>
    `<span class="chip chip-${key}" title="${STATUS_INFO[key]?.name}: ${STATUS_INFO[key]?.blurb}">${STATUS_INFO[key]?.icon || '?'} ${STATUS_INFO[key]?.name || key} ${n}</span>`).join('');
}

function hud(state) {
  const relics = state.relics.map(id =>
    `<span class="relic" title="${RELICS[id].name} — ${RELICS[id].text}">${RELICS[id].icon}</span>`).join('');
  return `<header id="hud">
    <span class="hud-title">☀ TIDEWICK</span>
    <span class="hud-hp" title="Health">♥ ${state.hp}/${state.maxHp}
      <span class="hpbar"><span style="width:${Math.max(0, 100 * state.hp / state.maxHp)}%"></span></span></span>
    <span class="hud-gold" title="Gold">● ${state.gold} gold</span>
    <span class="hud-floor">Floor ${state.floor + 1}/14 · ${reachName(state.floor)}</span>
    <span class="hud-relics">${relics || '<span class="relic-none">no relics yet</span>'}</span>
    <button class="hud-btn" data-action="deck">▦ Deck (${state.deck.length})</button>
    <button class="hud-btn" data-action="mute">${isMuted() ? '♪ off' : '♪ on'}</button>
  </header>`;
}

function deckOverlay(state) {
  if (!state.showDeck) return '';
  const cards = state.deck.map(inst => cardHtml(inst, 'mini')).join('');
  return `<div class="overlay"><div class="overlay-panel">
    <h2>Your deck — ${state.deck.length} cards</h2>
    <div class="deck-grid">${cards}</div>
    <button class="big-btn" data-action="deck">Close (Esc)</button></div></div>`;
}

function floaters(state) {
  return state.floaters.map(f =>
    `<span class="floater ${f.cls} ${state.shot ? 'still' : ''}" style="left:${f.x}px;top:${f.y}px">${esc(f.text)}</span>`).join('');
}

function combatScreen(state) {
  const c = state.combat;
  const enemies = c.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) return `<div class="enemy dead"><div class="splash">≋ washed away ≋</div></div>`;
    const targeting = state.selectedCard >= 0;
    return `<div class="enemy ${enemy.boss ? 'boss' : ''} ${targeting ? 'targetable' : ''}" data-action="enemy" data-index="${i}"
        title="Intent: ${esc(enemy.intent?.label || '')} — it will do this after your turn">
      <div class="intent intent-${enemy.intent?.kind}">${intentText(state, enemy)}<small>${esc(enemy.intent?.label || '')}</small></div>
      ${enemySvg(enemy.art, enemy.tint)}
      <div class="enemy-name">${enemy.elite ? '☠ ' : ''}${esc(enemy.name)}</div>
      <div class="hpbar enemy-hp"><span style="width:${100 * enemy.hp / enemy.maxHp}%"></span><b>${enemy.hp}/${enemy.maxHp}</b></div>
      <div class="enemy-meta">${enemy.block ? `<span class="chip chip-block">▦ Block ${enemy.block}</span>` : ''}${statusChips(enemy.status)}</div>
    </div>`;
  }).join('');
  const hand = c.hand.map((inst, i) => {
    const rot = (i - (c.hand.length - 1) / 2) * 2.3;
    const lift = Math.abs(i - (c.hand.length - 1) / 2) * 5;
    const cls = `${playable(state, i) ? 'playable' : 'unplayable'} ${state.selectedCard === i ? 'selected' : ''}`;
    return `<div class="hand-slot" style="transform:rotate(${rot}deg) translateY(${lift}px)">
      ${cardHtml(inst, cls, String(i + 1)).replace('<button', `<button data-action="card" data-index="${i}" style="--i:${i}"`)}</div>`;
  }).join('');
  const powers = [
    c.powers.block ? `<span class="chip chip-power">☀ Lampguard +${c.powers.block} Block/turn</span>` : '',
    c.powers.energy ? `<span class="chip chip-power">⚙ Brass Heart +${c.powers.energy} Energy/turn</span>` : '',
  ].join('');
  return `<section id="combat" class="${state.shake ? 'shake' : ''}">
    <div class="arena">
      <div class="keeper">
        <div class="intent intent-player">Turn ${c.turn}</div>
        ${keeperSvg()}
        <div class="enemy-name">You, the Keeper</div>
        <div class="hpbar player-hp"><span style="width:${100 * Math.max(0, state.hp) / state.maxHp}%"></span><b>♥ ${state.hp}/${state.maxHp}</b></div>
        <div class="enemy-meta">${c.playerBlock ? `<span class="chip chip-block">▦ Block ${c.playerBlock}</span>` : ''}${statusChips(c.playerStatus)}${powers}</div>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="combat-banner">${state.selectedCard >= 0 ? 'Choose a target — click an enemy (Esc to cancel)'
      : esc(state.message || 'Play cards, then end your turn. Intents show what lands next.')}</div>
    <div class="log">${state.log.slice(0, 3).map(line => `<div>${esc(line)}</div>`).join('')}</div>
    <div class="pile pile-draw" title="Draw pile">▦<b>${c.draw.length}</b><small>DECK</small></div>
    <div class="energy-orb" title="Energy: lamp oil to spend this turn"><b>${c.energy}</b><small>ENERGY</small><span>${'●'.repeat(Math.min(c.energy, 6))}${'○'.repeat(Math.max(0, c.maxEnergy - c.energy))}</span></div>
    <div class="hand">${hand}</div>
    <div class="pile pile-discard" title="Discard pile">▤<b>${c.discard.length}</b><small>DISCARD</small></div>
    ${c.exhaust.length ? `<div class="pile pile-exhaust" title="Exhausted this combat">✦<b>${c.exhaust.length}</b><small>EXHAUST</small></div>` : ''}
    <button class="end-turn" data-action="end-turn">END TURN ➤<small>Enter / Space</small></button>
    ${floaters(state)}
  </section>`;
}

function mapScreen(state) {
  const open = new Set(reachableNodes(state).map(n => n.id));
  const W = 760, H = 688;
  const pos = (node) => ({ x: 60 + node.x * (W - 120), y: H - 44 - (node.floor / 13) * (H - 96) });
  let edges = '';
  for (const node of state.map.floors.flat()) {
    for (const nextId of node.next) {
      const a = pos(node), b = pos(state.map.byId[nextId]);
      const lit = node.id === state.nodeId || (!state.nodeId && node.floor === 0);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge ${lit ? 'edge-lit' : ''} ${node.visited && state.map.byId[nextId].visited ? 'edge-done' : ''}"/>`;
    }
  }
  const nodes = state.map.floors.flat().map(node => {
    const p = pos(node);
    const info = NODE_INFO[node.type];
    const cls = ['map-node', node.type, open.has(node.id) ? 'open' : '', node.visited ? 'visited' : '',
      node.id === state.nodeId ? 'here' : ''].join(' ');
    return `<button class="${cls}" style="left:${p.x}px;top:${p.y}px;--node:${info.colour}"
      ${open.has(node.id) ? `data-action="node" data-id="${node.id}"` : 'disabled'}
      title="Floor ${node.floor + 1}: ${info.label}">${info.icon}<small>${node.type === 'boss' ? 'BOSS' : info.label}</small></button>`;
  }).join('');
  const legend = Object.entries(NODE_INFO).filter(([k]) => k !== 'start').map(([, info]) =>
    `<div class="legend-row"><span style="color:${info.colour}">${info.icon}</span> ${info.label}</div>`).join('');
  return `<section id="map-screen">
    <aside class="map-side">
      <h2>The Drowned Stair</h2>
      <p>Climb 14 floors. Choose your road: elites pay relics, rests heal or upgrade, shops sell power. The <b>Tide Maw</b> waits at the top.</p>
      ${legend}
      <div class="map-stats">Deck ${state.deck.length} cards · Relics ${state.relics.length}<br>
      Fights won ${state.stats.fights} · Elites ${state.stats.elites}</div>
      <p class="hint">Glowing rooms are reachable. Click one.</p>
    </aside>
    <div class="map-board" style="width:${W}px;height:${H}px">
      <svg width="${W}" height="${H}" class="map-edges">${edges}</svg>
      <div class="reach reach-3">III · The Dark Above</div>
      <div class="reach reach-2">II · The Gull Galleries</div>
      <div class="reach reach-1">I · The Flooded Steps</div>
      ${nodes}
      ${state.nodeId ? '' : '<div class="landing">☀ THE LANDING — you are here</div>'}
    </div>
  </section>`;
}

function rewardScreen(state) {
  const r = state.reward;
  const cards = r.cards.map((id, i) =>
    `<div class="reward-slot">${cardHtml({ id, upgraded: false }, 'reward-card', String(i + 1))
      .replace('<button', `<button data-action="reward" data-index="${i}"`)}</div>`).join('');
  return `<section class="choice-screen">
    <h2>${r.kind === 'boss' ? '♆ The Tide Maw is beaten!' : r.kind === 'elite' ? '☠ Elite felled!' : '⚔ Victory!'}</h2>
    <p class="choice-sub">Spoils: <b class="gold">● ${r.gold} gold</b>${r.relic ? ` · Relic: <b>${RELICS[r.relic].icon} ${RELICS[r.relic].name}</b> — ${RELICS[r.relic].text}` : ''}</p>
    <p>Choose <b>one card</b> for your deck — or skip to keep it lean.</p>
    <div class="reward-row">${cards}</div>
    <button class="big-btn" data-action="skip-reward">Skip — take no card</button>
  </section>`;
}

function restScreen(state) {
  const upgradeable = state.deck.map((inst, i) => [inst, i]).filter(([inst]) => !inst.upgraded && cardFace(inst).rarity !== 'curse');
  return `<section class="choice-screen">
    <h2>☾ A Dry Landing</h2>
    <p class="choice-sub">The lamp burns low and steady. Rest, or sharpen a card for the climb.</p>
    <div class="rest-row">
      <button class="rest-choice" data-action="rest-heal"><span class="rest-icon">♥</span><b>Sleep</b><small>Heal ${Math.floor(state.maxHp * 0.3)} HP (now ${state.hp}/${state.maxHp})</small></button>
      <div class="rest-choice rest-upgrade"><span class="rest-icon">✦</span><b>Upgrade a card</b>
        <small>Pick one — it gains its + form forever.</small>
        <div class="upgrade-grid">${upgradeable.slice(0, 10).map(([inst, i]) =>
          cardHtml(inst, 'mini', '').replace('<button', `<button data-action="rest-upgrade" data-index="${i}"`)).join('')}</div>
      </div>
    </div>
  </section>`;
}

function shopScreen(state) {
  const shop = state.shop;
  const cards = shop.cards.map((item, i) => item.sold
    ? '<div class="sold-slot">SOLD</div>'
    : `<div class="shop-slot">${cardHtml({ id: item.id, upgraded: false }, 'reward-card')
        .replace('<button', `<button data-action="buy-card" data-index="${i}"`)}
       <div class="price ${state.gold < item.price ? 'cant' : ''}">● ${item.price} gold</div></div>`).join('');
  const relic = shop.relic && !shop.relic.sold
    ? `<button class="shop-relic" data-action="buy-relic"><span>${RELICS[shop.relic.id].icon}</span>
       <b>${RELICS[shop.relic.id].name}</b><small>${RELICS[shop.relic.id].text}</small>
       <span class="price ${state.gold < shop.relic.price ? 'cant' : ''}">● ${shop.relic.price} gold</span></button>` : '';
  return `<section class="choice-screen">
    <h2>⚖ The Wrecker's Stall</h2>
    <p class="choice-sub">“Everything washed up, keeper. Everything for sale.” You have <b class="gold">● ${state.gold} gold</b>.</p>
    <div class="reward-row">${cards}${relic}</div>
    <div class="shop-actions">
      <button class="big-btn" data-action="buy-remove" ${state.gold < shop.removePrice ? 'disabled' : ''}>Remove a card from your deck — ● ${shop.removePrice}</button>
      <button class="big-btn primary" data-action="leave">Leave the stall ➤</button>
    </div>
    ${shop.removing ? `<div class="overlay"><div class="overlay-panel"><h2>Remove which card?</h2>
      <div class="deck-grid">${state.deck.map((inst, i) => cardHtml(inst, 'mini')
        .replace('<button', `<button data-action="remove-card" data-index="${i}"`)).join('')}</div>
      <button class="big-btn" data-action="cancel-remove">Cancel</button></div></div>` : ''}
  </section>`;
}

function eventScreen(state) {
  const ev = state.event;
  return `<section class="choice-screen event-screen">
    <div class="event-icon">${ev.icon}</div>
    <h2>${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    <div class="event-choices">${ev.choices.map((choice, i) =>
      `<button class="event-choice" data-action="event" data-index="${i}"><b>${esc(choice.label)}</b><small>${esc(choice.detail)}</small></button>`).join('')}
    </div>
  </section>`;
}

function titleScreen(state) {
  return `<section id="title-screen">
    <div class="title-art">${lighthouseSvg()}</div>
    <h1>TIDEWICK</h1>
    <p class="tagline">A roguelike deckbuilder. Climb the drowned lighthouse, burn lamp-oil as Energy,
    read every creature's intent, and relight the lamp before the Tide Maw swallows the light.</p>
    <div class="title-rules">
      <span>⚔ 14-floor branching map</span><span>▦ 30+ cards, combos &amp; upgrades</span>
      <span>☠ Elites pay relics</span><span>♆ One boss: the Tide Maw</span>
    </div>
    <button class="big-btn primary huge" data-action="start">☀ Begin the climb</button>
    <p class="hint">Mouse or keys: 1–9 play cards · Enter ends turn · D views deck · Seed ${state.seed}</p>
  </section>`;
}

function endScreen(state, won) {
  const s = state.stats;
  return `<section class="choice-screen end-screen">
    <div class="event-icon">${won ? '☀' : '≋'}</div>
    <h2>${won ? 'THE LAMP BURNS AGAIN' : 'THE TIDE TAKES THE LIGHT'}</h2>
    <p class="event-text">${won
      ? 'The Maw sinks, the gulls settle, and ships far out turn toward your light. The tower is yours, keeper.'
      : `Your lantern gutters out on floor ${state.floor + 1}. The stair remembers your deck — climb again, differently.`}</p>
    <div class="end-stats">
      <span>Floors climbed <b>${state.floor + 1}</b></span><span>Fights won <b>${s.fights}</b></span>
      <span>Elites felled <b>${s.elites}</b></span><span>Cards played <b>${s.cardsPlayed}</b></span>
      <span>Damage dealt <b>${s.damageDealt}</b></span><span>Deck size <b>${state.deck.length}</b></span>
      <span>Relics <b>${state.relics.length}</b></span><span>Seed <b>${state.seed}</b></span>
    </div>
    <button class="big-btn primary huge" data-action="restart">↻ New run, new tide</button>
  </section>`;
}

/** Render the whole stage for the current screen. */
export function render(state, root) {
  const screens = {
    title: () => titleScreen(state),
    map: () => mapScreen(state),
    combat: () => combatScreen(state),
    reward: () => rewardScreen(state),
    rest: () => restScreen(state),
    shop: () => shopScreen(state),
    event: () => eventScreen(state),
    win: () => endScreen(state, true),
    lose: () => endScreen(state, false),
  };
  root.innerHTML = `${state.screen === 'title' ? '' : hud(state)}${(screens[state.screen] || screens.map)()}${deckOverlay(state)}`;
  state.shake = 0;
}
