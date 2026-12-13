// render.js — draws every screen of BLACK ORBIT from engine state.
// Screenshot-first by design: intent badges you can read across the
// room, a fan of large cards, Charge orbs, and a star chart that shows
// the whole road to the boss. Foes are inline SVG silhouettes.
import { cardById } from './data-cards.js';
import { ACTS } from './data-foes.js';
import { relicById } from './data-relics.js';
import * as E from './engine.js';

export const esc = s => String(s).replace(/[&<>"]/g, ch =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const KEYWORDS = ['VOIDMARK', 'DETONATE', 'PLATING', 'OVERCHARGE', 'SIGNAL',
  'Vulnerable', 'Weak', 'Block', 'Charge', 'Exhaust', 'Retain', 'Might', 'POWER'];
export function richText(text) {
  let out = esc(text);
  for (const k of KEYWORDS) out = out.split(k).join(`<b>${k}</b>`);
  return out;
}
const CARD_GLYPH = { attack: '✦', skill: '⬣', power: '⬢' };
export function cardGlyph(def) {
  const e = def.fx;
  if (e.detonate) return '✺';
  if (e.void) return '✦';
  if (e.over) return 'ϟ';
  if (e.signal || e.draw) return '≋';
  if (e.plating || e.block) return '⬣';
  if (e.heal) return '✚';
  return CARD_GLYPH[def.type] || '✦';
}
export function cardHtml(card, opts = {}) {
  const def = cardById(card.id);
  const cls = ['card', def.type, def.rarity, opts.big ? 'big' : '',
    opts.playable ? 'playable' : '', opts.unplayable ? 'unplayable' : '',
    opts.selected ? 'selected' : '', opts.sold ? 'soldout' : ''].join(' ');
  const rot = opts.rot ? ` style="transform:rotate(${opts.rot}deg)"` : '';
  return `<div class="${cls}" data-act="${opts.act || ''}" data-i="${opts.i ?? ''}"${rot}>
    <div class="cost">${def.cost}</div>
    <div class="cname">${esc(E.nameOf(card))}</div>
    <div class="cart">${cardGlyph(def)}</div>
    <div class="ctype">${def.type.toUpperCase()} · ${def.rarity.toUpperCase()}</div>
    <div class="ctext">${richText(E.textOf(card))}</div>
    ${opts.key ? `<div class="key">[${opts.key}]</div>` : ''}
  </div>`;
}

// ---- foe silhouettes: one parametric SVG per body plan ----
export function foeSvg(foe) {
  const h = foe.def.hue, dark = `hsl(${h},55%,16%)`, mid = `hsl(${h},70%,38%)`,
    lite = `hsl(${h},90%,68%)`, eye = '#ff4655';
  const eyes = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${eye}"/>
    <circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="${eye}" opacity=".25"/>`;
  const bodies = {
    spider: `<ellipse cx="100" cy="105" rx="42" ry="34" fill="${dark}" stroke="${mid}" stroke-width="3"/>
      ${[-1, 1].map(s => [0, 1, 2].map(i =>
        `<path d="M${100 + s * 34} ${92 + i * 14} L${100 + s * 86} ${66 + i * 34} L${100 + s * 92} ${128 + i * 8}" stroke="${mid}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')).join('')}
      ${eyes(88, 98)}${eyes(112, 98)}`,
    wraith: `<path d="M100 22 Q146 60 138 128 L122 104 L108 134 L96 106 L82 134 L68 104 L62 128 Q54 58 100 22Z" fill="${dark}" stroke="${lite}" stroke-width="3" opacity=".94"/>
      ${eyes(86, 72, 6)}${eyes(114, 72, 6)}<path d="M84 96 Q100 86 116 96" stroke="${lite}" stroke-width="3" fill="none"/>`,
    worm: `<path d="M34 128 Q60 58 104 66 Q150 74 158 118 Q120 140 84 132 Q48 142 34 128Z" fill="${dark}" stroke="${mid}" stroke-width="3"/>
      ${[58, 84, 110, 134].map(x => `<path d="M${x} 74 Q${x + 8} 104 ${x} 132" stroke="${mid}" stroke-width="4" fill="none"/>`).join('')}
      ${eyes(140, 96, 6)}`,
    turret: `<path d="M52 150 L66 92 L134 92 L148 150Z" fill="${dark}" stroke="${mid}" stroke-width="3"/>
      <circle cx="100" cy="76" r="34" fill="${dark}" stroke="${lite}" stroke-width="3"/>
      <rect x="128" y="66" width="58" height="15" rx="6" fill="${mid}"/>
      <rect x="128" y="88" width="44" height="11" rx="5" fill="${mid}"/>${eyes(100, 76, 8)}`,
    jelly: `<path d="M46 92 Q46 34 100 34 Q154 34 154 92 Q128 78 100 92 Q72 78 46 92Z" fill="${dark}" stroke="${lite}" stroke-width="3"/>
      ${[62, 84, 106, 128].map((x, i) => `<path d="M${x} 90 Q${x + (i % 2 ? 14 : -14)} 122 ${x} 152" stroke="${lite}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}
      ${eyes(86, 66)}${eyes(114, 66)}`,
    hound: `<path d="M36 118 L70 76 L128 70 L162 96 L150 122 L112 112 L96 146 L78 146 L72 118 L48 140 L34 134Z" fill="${dark}" stroke="${mid}" stroke-width="3"/>
      <path d="M128 70 L142 40 L156 68" fill="${dark}" stroke="${mid}" stroke-width="3"/>${eyes(146, 90, 5)}`,
    serpent: `<path d="M40 150 Q40 84 92 84 Q142 84 138 44" stroke="${dark}" stroke-width="34" fill="none" stroke-linecap="round"/>
      <path d="M40 150 Q40 84 92 84 Q142 84 138 44" stroke="${mid}" stroke-width="34" fill="none" stroke-linecap="round" stroke-dasharray="4 26"/>
      <circle cx="140" cy="40" r="24" fill="${dark}" stroke="${lite}" stroke-width="3"/>${eyes(146, 36, 6)}`,
    priest: `<path d="M100 26 L136 150 L64 150Z" fill="${dark}" stroke="${mid}" stroke-width="3"/>
      <circle cx="100" cy="52" r="21" fill="#0a0a1e" stroke="${lite}" stroke-width="3"/>${eyes(100, 52, 6)}
      <circle cx="100" cy="104" r="15" fill="none" stroke="${lite}" stroke-width="3"/>
      <path d="M100 74 L100 140" stroke="${lite}" stroke-width="3"/>`,
    brute: `<path d="M48 150 L56 74 Q58 40 100 40 Q142 40 144 74 L152 150 L118 150 L112 106 L88 106 L82 150Z" fill="${dark}" stroke="${mid}" stroke-width="3"/>
      <circle cx="100" cy="66" r="17" fill="${dark}" stroke="${lite}" stroke-width="3"/>${eyes(93, 66, 4)}${eyes(107, 66, 4)}
      <path d="M56 80 L26 128 M144 80 L174 128" stroke="${mid}" stroke-width="15" stroke-linecap="round"/>`,
    drone: `<circle cx="100" cy="88" r="46" fill="${dark}" stroke="${lite}" stroke-width="3"/>
      <circle cx="100" cy="88" r="24" fill="none" stroke="${mid}" stroke-width="4"/>${eyes(100, 88, 9)}
      <path d="M100 20 L100 42 M40 44 L58 60 M160 44 L142 60" stroke="${mid}" stroke-width="6" stroke-linecap="round"/>`,
    moth: `<path d="M96 84 Q30 30 24 92 Q52 122 94 108Z" fill="${dark}" stroke="${lite}" stroke-width="3"/>
      <path d="M104 84 Q170 30 176 92 Q148 122 106 108Z" fill="${dark}" stroke="${lite}" stroke-width="3"/>
      <ellipse cx="100" cy="104" rx="15" ry="38" fill="${mid}"/>${eyes(100, 66, 6)}`,
    satellite: `<rect x="72" y="62" width="56" height="56" rx="8" fill="${dark}" stroke="${lite}" stroke-width="3"/>
      <rect x="8" y="74" width="56" height="32" fill="${mid}" opacity=".8"/>
      <rect x="136" y="74" width="56" height="32" fill="${mid}" opacity=".8"/>
      <path d="M100 62 L100 30" stroke="${lite}" stroke-width="4"/>${eyes(100, 90, 8)}`,
    choir: `${[-44, 0, 44].map((dx, i) => `<path d="M${100 + dx} ${38 + (i === 1 ? -14 : 8)} Q${132 + dx} 84 ${126 + dx} 148 L${74 + dx} 148 Q${68 + dx} 84 ${100 + dx} ${38 + (i === 1 ? -14 : 8)}Z" fill="${dark}" stroke="${mid}" stroke-width="3"/>${eyes(100 + dx, 72 + (i === 1 ? -14 : 8), 5)}`).join('')}`,
    warden: `<path d="M62 150 L70 58 L100 34 L130 58 L138 150Z" fill="${dark}" stroke="${lite}" stroke-width="3"/>
      <path d="M100 34 L100 150" stroke="${mid}" stroke-width="4"/>
      <circle cx="100" cy="84" r="17" fill="none" stroke="${lite}" stroke-width="4"/>${eyes(100, 84, 6)}`,
    star: `<circle cx="100" cy="88" r="40" fill="#000" stroke="${lite}" stroke-width="4"/>
      <ellipse cx="100" cy="88" rx="88" ry="24" fill="none" stroke="hsl(28,100%,62%)" stroke-width="7" opacity=".9" transform="rotate(-14 100 88)"/>
      <ellipse cx="100" cy="88" rx="70" ry="17" fill="none" stroke="${lite}" stroke-width="3" opacity=".7" transform="rotate(-14 100 88)"/>
      ${eyes(100, 88, 7)}`,
    echo: `<circle cx="100" cy="58" r="26" fill="${dark}" stroke="${lite}" stroke-width="3" stroke-dasharray="6 5"/>
      <path d="M62 150 Q70 96 100 92 Q130 96 138 150Z" fill="${dark}" stroke="${lite}" stroke-width="3" stroke-dasharray="6 5"/>
      ${eyes(91, 58, 5)}${eyes(109, 58, 5)}`,
    bloom: `${[0, 60, 120, 180, 240, 300].map(a =>
        `<ellipse cx="100" cy="46" rx="20" ry="40" fill="${dark}" stroke="${lite}" stroke-width="3" transform="rotate(${a} 100 92)"/>`).join('')}
      <circle cx="100" cy="92" r="24" fill="#0a0a1e" stroke="${mid}" stroke-width="3"/>${eyes(100, 92, 7)}`,
  };
  return `<svg viewBox="0 0 200 170" aria-label="${esc(foe.name)}">${bodies[foe.def.shape] || bodies.drone}</svg>`;
}

export function intentBadge(G, foe) {
  const m = E.intentOf(G, foe);
  const map = {
    hit: ['⚔', `${m.v}`, 'ATTACKS'], multi: ['⚔', `${m.v}×${m.n}`, 'STRIKES'],
    drain: ['♥', `${m.v}`, 'DRAINS'], shield: ['⛨', `+${m.v}`, 'SHIELDS'],
    buff: ['▲', `+${m.v}`, 'GROWS'], debuff: ['≋', 'JAM', 'JAMS YOU'],
    summon: ['✚', 'CALL', 'SUMMONS'], charge: ['⚠', '!!!', 'CHARGING'],
  };
  const [icon, num, word] = map[m.kind] || ['?', '', ''];
  const cls = m.kind === 'shield' ? 'shield' : (m.kind === 'buff' || m.kind === 'summon') ? 'buff' : '';
  return `<div class="intent ${cls}">${icon} ${num} <small>${word}</small></div>`;
}
export function foeBadges(foe) {
  const b = [];
  if (foe.void) b.push(`<span class="badge void">✦ VOIDMARK ${foe.void}</span>`);
  if (foe.block) b.push(`<span class="badge block">⛨ ${foe.block}</span>`);
  if (foe.weak) b.push(`<span class="badge weak">WEAK ${foe.weak}</span>`);
  if (foe.vuln) b.push(`<span class="badge vuln">VULN ${foe.vuln}</span>`);
  if (foe.strength) b.push(`<span class="badge str">▲ STR +${foe.strength}</span>`);
  return `<div class="badges">${b.join('')}</div>`;
}

// ---- top bar, present on every screen ----
export function topbarHtml(G) {
  const pct = Math.max(0, Math.round(100 * G.hp / G.maxHp));
  const relics = G.relics.map(id => { const r = relicById(id);
    return `<span title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`; }).join('');
  return `<div class="brand">BLACK <b>ORBIT</b></div>
    <div class="hullbar"><i style="width:${pct}%"></i><span>♥ HULL ${G.hp}/${G.maxHp}</span></div>
    <div class="pill gold">⬢ ${G.gold} SALVAGE</div>
    <div class="pill cyan">ACT ${G.act} · FLOOR ${Math.min(7, G.floor + 1)}/7</div>
    <div class="relicrow">${relics}</div>
    <div class="spacer"></div>
    <div class="pill topbtn" data-act="deck">▤ DECK ${G.deck.length}</div>
    <div class="pill topbtn" data-act="help">? HOW TO PLAY</div>
    <div class="pill">SEED ${G.seed}</div>`;
}

export function titleHtml(G) {
  return `<h1 class="title">BLACK <b>ORBIT</b></h1>
    <p class="subtitle">You are the last cartographer-pilot of a dead star.
    Chart the dark. Mark it. Detonate it.</p>
    <p class="counts">64 CARDS · 24 FOES · 12 ARTIFACTS · 3 ACTS · 21 FLOORS</p>
    <button class="bigbtn" data-act="start">▶ BEGIN THE CHART</button>
    <button class="ghostbtn" data-act="help">How to play</button>
    <p class="seedline">run seed ${G.seed} · every run is charted differently · death ends the chart</p>`;
}

const NODE_ICON = { battle: '⚔', elite: '♛', rest: '✚', shop: '⬢', event: '?', boss: '◉' };
const NODE_LABEL = { battle: 'BATTLE', elite: 'ELITE', rest: 'REST DOCK', shop: 'SALVAGE', event: 'ANOMALY', boss: 'BOSS' };
export function mapHtml(G) {
  const act = G.map[G.act - 1];
  const W = 810, H = 606, yOf = fl => H - 52 - fl * ((H - 110) / 6);
  let lines = '';
  act.floors.forEach((row, fl) => row.forEach(node => node.links.forEach(j => {
    const m = act.floors[fl + 1][j];
    lines += `<line x1="${node.x * W}" y1="${yOf(fl)}" x2="${m.x * W}" y2="${yOf(fl + 1)}"
      stroke="rgba(140,170,255,.45)" stroke-width="2.5" stroke-dasharray="7 6"/>`;
  })));
  const reachable = new Set();
  if (!G.node) act.floors[0].forEach((_, j) => reachable.add(`0:${j}`));
  else if (G.node.floor < 6)
    act.floors[G.node.floor][G.node.idx].links.forEach(j => reachable.add(`${G.node.floor + 1}:${j}`));
  let nodes = '';
  act.floors.forEach((row, fl) => row.forEach((node, j) => {
    const here = G.node && G.node.floor === fl && G.node.idx === j;
    const done = G.node && fl < G.node.floor;
    const can = reachable.has(`${fl}:${j}`);
    nodes += `<div class="node ${node.type} ${can ? 'reachable' : ''} ${done ? 'done' : ''} ${here ? 'here' : ''}"
      style="left:${node.x * W}px;top:${yOf(fl)}px" ${can ? `data-act="node" data-i="${fl}:${j}"` : ''}>
      ${NODE_ICON[node.type]}<small>${NODE_LABEL[node.type]}</small></div>`;
  }));
  const a = ACTS[G.act - 1];
  return `<div class="banner"><div class="act">ACT ${a.n} OF 3 — CHOOSE YOUR ROUTE</div>
      <h2>${a.name}</h2><p>${a.sub}</p></div>
    <div class="maplegend"><b>⚔</b> battle · card reward<br><b>♛</b> elite · artifact<br>
      <b>✚</b> rest dock · heal / upgrade<br><b>⬢</b> salvage shop<br>
      <b>?</b> anomaly event<br><b>◉</b> boss · ends the act</div>
    <div id="mapwrap"><svg viewBox="0 0 ${W} ${H}">${lines}</svg>${nodes}</div>`;
}

export function combatHtml(G, ui) {
  const C = G.combat;
  const foes = C.foes.map((foe, i) => `
    <div class="foe ${foe.def.name.startsWith('BOSS') ? 'bossfoe' : ''} ${foe.dead ? 'dead' : ''} ${ui.selected !== null && !foe.dead ? 'targetable' : ''}"
      data-foe="${i}" data-name="${esc(foe.name)}">
      ${foe.dead ? '<div class="intent buff">✕ <small>DESTROYED</small></div>' : intentBadge(G, foe)}
      ${foeSvg(foe)}
      <div class="fname">${esc(foe.name)}</div>
      <div class="fhp"><i style="width:${Math.round(100 * foe.hp / foe.maxHp)}%"></i>
        <span>♥ ${foe.hp} / ${foe.maxHp}</span></div>
      ${foeBadges(foe)}
    </div>`).join('');
  const n = C.hand.length;
  const hand = C.hand.map((card, i) => cardHtml(card, {
    i, act: 'card', key: i + 1, rot: (i - (n - 1) / 2) * 3.2,
    playable: E.canPlay(G, card), unplayable: !E.canPlay(G, card),
    selected: ui.selected === i,
  })).join('');
  const orbs = Array.from({ length: Math.max(E.maxCharge(G), C.charge) }, (_, i) =>
    `<div class="orb ${i < C.charge ? 'on' : ''}"></div>`).join('');
  const pBadges = [
    C.block ? `<span class="badge block">⛨ BLOCK ${C.block}</span>` : '',
    C.plating ? `<span class="badge block">⬣ PLATING ${C.plating}</span>` : '',
    C.over ? `<span class="badge str">ϟ OVERCHARGE ${C.over}</span>` : '',
    C.signal ? `<span class="badge void">≋ SIGNAL ${C.signal}</span>` : '',
    C.might ? `<span class="badge str">▲ MIGHT ${C.might}</span>` : '',
    ...C.powers.map(() => `<span class="badge void">⬢ POWER</span>`),
  ].join('');
  const a = ACTS[G.act - 1];
  return `<div class="banner" style="margin-top:2px">
      <div class="act">ACT ${a.n} · ${a.name} · FLOOR ${G.floor + 1}/7 · TURN ${C.turn}</div></div>
    <div id="foes">${foes}</div>
    <div id="playerline"><div class="ship">✈</div>
      <div class="pname">THE CARTOGRAPHER · ♥ ${G.hp}/${G.maxHp}</div>
      <div class="badges" style="justify-content:flex-start">${pBadges}</div></div>
    <div id="combatlog">${G.log.slice(-3).map(esc).join('<br>')}</div>
    <div id="handbar">
      <div id="charge"><div class="orbs">${orbs}</div>
        <div class="clabel">CHARGE ${C.charge}/${E.maxCharge(G)}</div></div>
      <div id="piles"><div class="pile">▤ DRAW <b>${C.draw.length}</b></div>
        <div class="pile">DISCARD <b>${C.discard.length}</b></div>
        <div class="pile">EXHAUST <b>${C.exhaust.length}</b></div></div>
      <div id="hand">${hand}</div>
      <button id="endturn" data-act="endturn">END TURN ⏎</button>
      <div id="turnhint">${ui.selected !== null ? 'choose a target ↑' : 'click a card, then a foe'}<br>keys 1–9 play · Enter ends turn</div>
    </div>`;
}

export function rewardHtml(G) {
  const r = G.reward;
  const cards = r.cards.map((d, i) => cardHtml({ id: d.id, up: false },
    { big: true, act: 'reward', i, playable: true })).join('');
  const relic = r.relic ? `<div><div class="reliccard"><span class="ricon">${r.relic.icon}</span>
    <span><b>${esc(r.relic.name)}</b><small>${esc(r.relic.text)}</small></span></div></div>` : '';
  return `<div class="panel"><h2>${r.kind === 'boss' ? 'ACT CLEARED' : 'SALVAGE SECURED'}</h2>
    <p class="sub">+${r.gold} salvage · hull patched +2${r.relic ? ' · artifact recovered' : ''}.
    Choose one card for your deck — or skip and keep the deck lean.</p>
    ${relic}<div class="cardrow">${cards}</div>
    <button class="ghostbtn" data-act="skipreward">Skip — take no card</button></div>`;
}

export function restHtml(G) {
  return `<div class="panel"><h2>✚ REST DOCK</h2>
    <p class="sub">A quiet dock in the wreckage. The stars do not hurry you. Choose one:</p>
    <button class="choice" data-act="restheal">♥ <b>Repair hull</b> — heal ${Math.round(G.maxHp * 0.4)} (now ${G.hp}/${G.maxHp})</button>
    <button class="choice" data-act="restupgrade">✦ <b>Re-chart a card</b> — upgrade one card in your deck, permanently</button></div>`;
}
export function pickerHtml(G, title, sub, act) {
  const cards = G.deck.map(card => cardHtml(card, { act, i: card.uid, playable: true })).join('');
  return `<div class="panel" style="width:1080px"><h2>${title}</h2><p class="sub">${sub}</p>
    <div class="deckgrid">${cards}</div></div>`;
}
export function shopHtml(G) {
  const s = G.shop;
  const cards = s.cards.map((item, i) => `<div>
    ${cardHtml({ id: item.id, up: false }, { act: 'buycard', i, playable: !item.sold && G.gold >= item.price, sold: item.sold })}
    <div class="price">${item.sold ? 'SOLD' : `⬢ ${item.price}`}</div></div>`).join('');
  const relic = s.relic ? `<button class="choice" data-act="buyrelic" ${G.gold < s.relicPrice ? 'disabled' : ''}>
    ${s.relic.icon} <b>${esc(s.relic.name)}</b> — ${esc(s.relic.text)} · ⬢ ${s.relicPrice}</button>` : '';
  return `<div class="panel" style="width:1080px"><h2>⬢ SALVAGE SHOP</h2>
    <p class="sub">“Found ’em empty, I swear.” You hold ⬢ ${G.gold} salvage.</p>
    <div class="shopgrid">${cards}</div>${relic}
    <button class="choice" data-act="shopremove" ${s.removed || G.gold < s.removePrice ? 'disabled' : ''}>
      ✕ <b>Scrap a card</b> — remove one card from your deck · ⬢ ${s.removePrice}</button>
    <button class="bigbtn" data-act="leaveshop">LEAVE →</button></div>`;
}
export function eventHtml(G) {
  const e = G.event;
  const choices = e.choices.map((ch, i) =>
    `<button class="choice" data-act="event" data-i="${i}">${esc(ch.label)}</button>`).join('');
  return `<div class="panel"><div class="act" style="font-family:'Courier New',monospace;letter-spacing:.3em;color:var(--violet)">? ANOMALY</div>
    <h2>${esc(e.title)}</h2><p class="sub">${esc(e.body)}</p>${choices}</div>`;
}
export function endHtml(G) {
  const won = G.over === 'victory';
  return `<h1 class="title" style="font-size:76px">${won ? 'THE CHART IS <b>COMPLETE</b>' : 'THE DARK <b>KEEPS YOU</b>'}</h1>
    <p class="subtitle">${won
      ? 'You crossed the event horizon and came back with the map. The dead star has a name now: yours.'
      : `Your signal fades in ${ACTS[G.act - 1].name}. Somewhere, a beacon starts blinking your name.`}</p>
    <div class="panel" style="width:640px"><div class="endstats">
      ACT REACHED <b>${G.act} / 3</b> · FLOORS CHARTED <b>${G.stats.floors}</b><br>
      FOES DESTROYED <b>${G.stats.kills}</b> · CARDS PLAYED <b>${G.stats.cardsPlayed}</b><br>
      DECK <b>${G.deck.length} cards</b> · ARTIFACTS <b>${G.relics.length}</b> · SEED <b>${G.seed}</b>
    </div></div>
    <button class="bigbtn" data-act="restart">↻ CHART A NEW RUN</button>`;
}
export function helpHtml() {
  return `<div class="helptext"><h2>HOW TO PLAY</h2>
    <p>Chart a route through <b>3 acts × 7 floors</b> of a dead star’s wreckage.
    Each floor, pick a node: battle, elite, rest dock, salvage shop, anomaly — and a boss at the top of every act. Death ends the run.</p>
    <p style="margin-top:12px">In combat you hold a hand of cards and <b>Charge</b> to spend each turn.
    The badge above each foe is its <b>intent</b> — exactly what it will do after you end your turn. Plan around it.</p>
    <p style="margin-top:12px"><b>✦ VOIDMARK</b> stacks on foes; <b>DETONATE</b> cards spend the marks for huge burst.
    <b>⬣ PLATING</b> is block that never expires — and some cards convert it into damage.
    <b>ϟ OVERCHARGE</b> makes your next attack hit +3 per stack, then burns you 1 per stack.
    <b>≋ SIGNAL</b> draws extra cards next turn and feeds signal-lance combos.</p>
    <p style="margin-top:12px">After each battle, draft <b>1 of 3 cards</b>. Elites and bosses drop artifacts.
    Rest to heal or upgrade a card. Click a card, then a foe — or press <b>1–9</b>, and <b>Enter</b> to end the turn.</p>
    <button class="bigbtn" data-act="closehelp">BACK TO THE DARK</button></div>`;
}
export function deckHtml(G) {
  const cards = [...G.deck].sort((a, b) => a.id.localeCompare(b.id))
    .map(card => cardHtml(card, {})).join('');
  return `<div class="panel" style="width:1080px;margin-top:0"><h2>YOUR DECK · ${G.deck.length}</h2>
    <div class="deckgrid">${cards}</div>
    <button class="bigbtn" data-act="closedeck">CLOSE</button></div>`;
}
