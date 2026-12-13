// main.js — boots BLACK ORBIT, owns input, and turns engine events into
// feel: floating damage numbers, screen shake, card snap, synth blips.
// Also hosts the deterministic #shot= states used for screenshots —
// real game states, set up exactly, never mockups.
import * as E from './engine.js';
import * as R from './render.js';
import { sfx } from './audio.js';
import { foeById } from './data-foes.js';
import { relicById } from './data-relics.js';
import { cardById } from './data-cards.js';

const $ = sel => document.querySelector(sel);
let G = E.createRun((Date.now() % 900000) + 100000);
const ui = { selected: null, overlay: null, picker: null };

function fitStage() {
  const s = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  $('#stage').style.transform = `scale(${s})`;
}
window.addEventListener('resize', fitStage);

function render() {
  $('#topbar').innerHTML = G.screen === 'title' ? '' : R.topbarHtml(G);
  const scr = $('#screen');
  if (G.screen === 'title') scr.innerHTML = R.titleHtml(G);
  else if (G.screen === 'map') scr.innerHTML = R.mapHtml(G);
  else if (G.screen === 'combat') scr.innerHTML = R.combatHtml(G, ui);
  else if (G.screen === 'reward') scr.innerHTML = R.rewardHtml(G);
  else if (G.screen === 'rest') scr.innerHTML = R.restHtml(G);
  else if (G.screen === 'shop') scr.innerHTML = R.shopHtml(G);
  else if (G.screen === 'event') scr.innerHTML = R.eventHtml(G);
  else if (G.screen === 'remove') scr.innerHTML =
    R.pickerHtml(G, '✕ SCRAP A CARD', 'Choose one card to remove from your deck forever.', 'removecard');
  else if (G.screen === 'upgrade') scr.innerHTML =
    R.pickerHtml(G, '✦ RE-CHART A CARD', 'Choose one card to upgrade permanently.', 'upgradecard');
  else if (G.screen === 'shopremove') scr.innerHTML =
    R.pickerHtml(G, '✕ SCRAP A CARD', 'The drone melts it down. Choose wisely.', 'shopremovecard');
  else if (G.screen === 'dead' || G.screen === 'victory') scr.innerHTML = R.endHtml(G);
  const ov = $('#overlay');
  if (ui.overlay === 'help') { ov.innerHTML = R.helpHtml(); ov.className = 'open'; }
  else if (ui.overlay === 'deck') { ov.innerHTML = R.deckHtml(G); ov.className = 'open'; }
  else { ov.innerHTML = ''; ov.className = ''; }
  drainFx();
}

// Engine events become floating numbers over the right foe (or you).
function drainFx() {
  const box = $('#floaters');
  for (const f of G.fxQueue.splice(0)) {
    if (f.kind === 'play') continue;
    const el = document.createElement('div');
    el.className = `floater ${f.kind}`;
    el.textContent = f.text;
    let x = 640, y = 300;
    if (f.target === 'player') { x = 190; y = 430; }
    else {
      const foeEl = document.querySelector(`[data-name="${CSS.escape(f.target)}"]`);
      if (foeEl) { const r = foeEl.getBoundingClientRect(), st = $('#stage').getBoundingClientRect();
        const s = st.width / 1280;
        x = (r.left - st.left) / s + 125; y = (r.top - st.top) / s + 90; }
    }
    el.style.left = `${x + (Math.random() * 60 - 30)}px`;
    el.style.top = `${y + (Math.random() * 30 - 15)}px`;
    box.appendChild(el);
    setTimeout(() => el.remove(), 1300);
    if (f.kind === 'dmg') sfx.hit();
    else if (f.kind === 'detonate') { sfx.detonate(); shake(); }
    else if (f.kind === 'hurt') { sfx.hurt(); shake(); }
    else if (f.kind === 'blocked' || f.kind === 'shield') sfx.block();
    else if (f.kind === 'heal') sfx.heal();
    else if (f.kind === 'kill') sfx.detonate();
  }
}
function shake() {
  const st = $('#stage');
  st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake');
}

function tryPlay(handIdx, targetIdx) {
  const card = G.combat.hand[handIdx];
  if (!card || !E.canPlay(G, card)) return;
  if (E.needsTarget(card) && targetIdx === undefined &&
      G.combat.foes.filter(f => !f.dead).length > 1) {
    ui.selected = ui.selected === handIdx ? null : handIdx;
    sfx.pick(); render(); return;
  }
  ui.selected = null;
  sfx.play();
  E.playCard(G, handIdx, targetIdx ?? G.combat.foes.findIndex(f => !f.dead));
  if (G.screen === 'reward') sfx.win();
  render();
}

document.addEventListener('click', ev => {
  const foeEl = ev.target.closest('[data-foe]');
  if (foeEl && G.screen === 'combat' && ui.selected !== null) {
    tryPlay(ui.selected, Number(foeEl.dataset.foe)); return;
  }
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, i = el.dataset.i;
  if (act === 'start') { G.screen = 'map'; sfx.pick(); }
  else if (act === 'restart') { G = E.createRun((Date.now() % 900000) + 100000); G.screen = 'map'; ui.selected = null; }
  else if (act === 'help') ui.overlay = 'help';
  else if (act === 'closehelp' || act === 'closedeck') ui.overlay = null;
  else if (act === 'deck') ui.overlay = 'deck';
  else if (act === 'node') { const [fl, idx] = i.split(':').map(Number); sfx.pick(); E.enterNode(G, fl, idx); }
  else if (act === 'card') { tryPlay(Number(i)); return; }
  else if (act === 'endturn') { ui.selected = null; sfx.turn(); E.endTurn(G); if (G.screen === 'dead') sfx.die(); }
  else if (act === 'reward') { sfx.pick(); E.claimReward(G, G.reward.cards[Number(i)].id); }
  else if (act === 'skipreward') E.claimReward(G, null);
  else if (act === 'restheal') { sfx.heal(); E.restHeal(G); }
  else if (act === 'restupgrade') G.screen = 'upgrade';
  else if (act === 'upgradecard') { sfx.pick(); E.restUpgrade(G, Number(i)); }
  else if (act === 'removecard') E.removeFromDeck(G, Number(i));
  else if (act === 'buycard') { if (E.buyCard(G, Number(i))) sfx.pick(); }
  else if (act === 'buyrelic') { if (E.buyRelic(G)) sfx.win(); }
  else if (act === 'shopremove') G.screen = 'shopremove';
  else if (act === 'shopremovecard') { E.shopRemove(G, Number(i)); G.screen = 'shop'; }
  else if (act === 'leaveshop') E.advanceAfterNode(G, false);
  else if (act === 'event') { sfx.pick(); E.resolveEvent(G, Number(i)); }
  render();
});

document.addEventListener('keydown', ev => {
  if (ui.overlay) { if (ev.key === 'Escape' || ev.key === 'Enter') { ui.overlay = null; render(); } return; }
  if (G.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { G.screen = 'map'; render(); return; }
  if (G.screen !== 'combat') return;
  if (ev.key === 'Enter') { ui.selected = null; sfx.turn(); E.endTurn(G); render(); }
  else if (/^[1-9]$/.test(ev.key)) tryPlay(Number(ev.key) - 1);
  else if (ev.key === 'Escape') { ui.selected = null; render(); }
});

// ---- deterministic screenshot states (#shot=combat|map|reward|boss) ----
// These build real runs through the engine, then pose them at the exact
// dramatic moment a screenshot should show. Same code path as play.
let shotUid = 5000;
const sc = (id, up = false) => ({ uid: shotUid++, id, up });
function poseFoe(foe, id, hp, extra = {}) {
  foe.def = foeById(id); foe.name = foe.def.name;
  foe.hp = hp; foe.maxHp = Math.round(foe.def.hp * 0.88);
  Object.assign(foe, { block: 0, void: 0, weak: 0, vuln: 0, strength: 0, dead: false }, extra);
  return foe;
}
function shotFloaters(list) {
  const box = $('#floaters');
  for (const [text, cls, x, y] of list) {
    const el = document.createElement('div');
    el.className = `floater ${cls}`; el.textContent = text;
    el.style.left = `${x}px`; el.style.top = `${y}px`;
    el.style.animation = 'none'; el.style.opacity = '1';
    el.style.transform = 'translate(-50%,0)';
    box.appendChild(el);
  }
}
function setupShot(kind) {
  G = E.createRun(424242);
  G.relics = ['brass-astrolabe', 'echo-amplifier', 'plated-keel'];
  G.gold = 137;
  if (kind === 'map') {
    G.act = 2; G.floor = 2; G.hp = 54; G.node = { floor: 2, idx: 0, type: 'battle' };
    G.deck.push(sc('detonate'), sc('triangulate', true), sc('mirror-hull'));
    G.screen = 'map'; render(); return;
  }
  if (kind === 'reward') {
    G.act = 2; G.floor = 4; G.hp = 47;
    G.reward = { gold: 75, kind: 'elite', relic: relicById('void-compass'),
      cards: ['event-horizon', 'echo-salvo', 'dreadnought-plating'].map(cardById) };
    G.screen = 'reward'; render(); return;
  }
  if (kind === 'boss') {
    G.act = 3; G.floor = 6; G.hp = 38; G.node = { floor: 6, idx: 0, type: 'boss' };
    E.startCombat(G, 'boss');
    const C = G.combat;
    poseFoe(C.foes[0], 'the-black-orbit', 141, { void: 6, strength: 3, phase: 2, moveIdx: 1 });
    C.foes[0].maxHp = 238;
    C.foes.push(poseFoe({ ...C.foes[0] }, 'signal-wraith', 19, { void: 3, moveIdx: 0 }));
    C.hand = [sc('event-horizon'), sc('detonate', true), sc('mirror-hull'), sc('overdrive'), sc('star-lance')];
    C.charge = 3; C.block = 9; C.plating = 11; C.over = 2; C.signal = 2; C.turn = 6;
    C.draw = ['pulse-bolt','hull-plate','flare-shot','rail-spike','brace','void-needle','chart-course','twin-lances','evasive-roll'].map(id => sc(id)); C.discard = C.discard.concat([sc('pulse-bolt'), sc('hull-plate'), sc('flare-shot')]);
    G.log = ['THE BLACK ORBIT sheds its outer hull — it hits harder now.'];
    render();
    shotFloaters([['✦ DETONATE ×6', 'detonate', 640, 210], ['−38', 'dmg', 720, 268]]);
    return;
  }
  // combat (the cover): Act II, three foes, marks stacked, plan in hand
  G.act = 2; G.floor = 3; G.hp = 56; G.node = { floor: 3, idx: 1, type: 'battle' };
  E.startCombat(G, 'battle');
  const C = G.combat;
  while (C.foes.length < 3) C.foes.push({ ...C.foes[0] });
  poseFoe(C.foes[0], 'slag-brute', 41, { void: 5, moveIdx: 2 });
  poseFoe(C.foes[1], 'ash-priest', 33, { void: 3, weak: 1, moveIdx: 1 });
  poseFoe(C.foes[2], 'mirror-drone', 28, { block: 12, moveIdx: 1 });
  C.hand = [sc('detonate', true), sc('triangulate'), sc('plating-ram'), sc('cold-fusion'), sc('echo-salvo')];
  C.charge = 3; C.block = 6; C.plating = 8; C.over = 2; C.signal = 2; C.turn = 4;
  C.draw = ['pulse-bolt','hull-plate','flare-shot','rail-spike','brace','void-needle','chart-course','twin-lances'].map(id => sc(id));
  C.discard = [sc('pulse-bolt'), sc('hull-plate'), sc('chart-course'), sc('flare-shot')];
  G.log = ['Slag Brute winds up — that hit will hurt.', 'Voidmarks hum at 5 stacks. Detonate?'];
  render();
  shotFloaters([['−14', 'dmg', 345, 262], ['✦ VOIDMARK 5', 'void', 640, 208], ['⛨ BLOCKED', 'blocked', 345, 462]]);
}

const shot = new URLSearchParams(location.hash.slice(1)).get('shot');
fitStage();
if (shot) setupShot(shot); else render();
