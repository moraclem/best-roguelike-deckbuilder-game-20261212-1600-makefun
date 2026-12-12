// cards.js — every card in Tidewick: name, cost, rarity, rules text and effect.
// Effects are plain data; combat.js interprets them, so new cards are one line here.
// Statuses: Soaked (+50% damage taken), Dimmed (deals 25% less), Saltrot (damage each
// turn, then fades by 1), Kindled (+damage on every attack you play).

export const STATUS_INFO = {
  soaked:  { icon: '≋', name: 'Soaked',  blurb: 'Takes 50% more damage from attacks.' },
  dimmed:  { icon: '◐', name: 'Dimmed',  blurb: 'Deals 25% less attack damage.' },
  saltrot: { icon: '✳', name: 'Saltrot', blurb: 'Loses this much HP at turn start, then fades by 1.' },
  kindled: { icon: '✦', name: 'Kindled', blurb: 'Attacks deal this much extra damage.' },
  frail:   { icon: '◇', name: 'Frail',   blurb: 'Gains 25% less Block.' },
};

const card = (id, name, cost, type, rarity, glyph, text, fx, up) =>
  ({ id, name, cost, type, rarity, glyph, text, fx, up });

export const CARDS = {
  // ---- starting deck ----
  flare:      card('flare', 'Flare Strike', 1, 'attack', 'starter', '✺', 'Deal 6 damage.', { dmg: 6 }, { text: 'Deal 9 damage.', fx: { dmg: 9 } }),
  brace:      card('brace', 'Brace the Door', 1, 'skill', 'starter', '▦', 'Gain 5 Block.', { block: 5 }, { text: 'Gain 8 Block.', fx: { block: 8 } }),
  douse:      card('douse', 'Douse', 1, 'skill', 'starter', '≋', 'Apply 2 Soaked. Draw 1.', { soaked: 2, draw: 1 }, { text: 'Apply 3 Soaked. Draw 1.', fx: { soaked: 3, draw: 1 } }),
  // ---- common ----
  gaff:       card('gaff', 'Gaff Hook', 1, 'attack', 'common', '⚓', 'Deal 7 damage. Apply 1 Dimmed.', { dmg: 7, dimmed: 1 }, { text: 'Deal 10 damage. Apply 1 Dimmed.', fx: { dmg: 10, dimmed: 1 } }),
  oilskin:    card('oilskin', 'Oilskin Coat', 1, 'skill', 'common', '☂', 'Gain 7 Block.', { block: 7 }, { text: 'Gain 10 Block.', fx: { block: 10 } }),
  trimwick:   card('trimwick', 'Trim the Wick', 0, 'skill', 'common', '✂', 'Draw 2 cards. Exhaust.', { draw: 2, exhaust: true }, { text: 'Draw 3 cards. Exhaust.', fx: { draw: 3, exhaust: true } }),
  lanternswing: card('lanternswing', 'Lantern Swing', 1, 'attack', 'common', '☀', 'Deal 4 damage twice.', { dmg: 4, hits: 2 }, { text: 'Deal 5 damage twice.', fx: { dmg: 5, hits: 2 } }),
  saltspray:  card('saltspray', 'Salt Spray', 1, 'attack', 'common', '✳', 'Apply 4 Saltrot.', { saltrot: 4 }, { text: 'Apply 6 Saltrot.', fx: { saltrot: 6 } }),
  shutters:   card('shutters', 'Iron Shutters', 2, 'skill', 'common', '▤', 'Gain 12 Block.', { block: 12 }, { text: 'Gain 16 Block.', fx: { block: 16 } }),
  tidecall:   card('tidecall', 'Tidecall', 1, 'skill', 'common', '♆', 'Gain 1 Energy. Draw 1. Exhaust.', { energy: 1, draw: 1, exhaust: true }, { cost: 0, text: 'Gain 1 Energy. Draw 1. Exhaust.', fx: { energy: 1, draw: 1, exhaust: true } }),
  barnaclebash: card('barnaclebash', 'Barnacle Bash', 1, 'attack', 'common', '◍', 'Deal 5 damage. Gain 4 Block.', { dmg: 5, block: 4 }, { text: 'Deal 7 damage. Gain 6 Block.', fx: { dmg: 7, block: 6 } }),
  foghorn:    card('foghorn', 'Foghorn Blast', 1, 'attack', 'common', '◎', 'Deal 4 damage to ALL enemies. Apply 1 Dimmed to ALL.', { dmg: 4, all: true, dimmedAll: 1 }, { text: 'Deal 6 damage to ALL. Apply 1 Dimmed to ALL.', fx: { dmg: 6, all: true, dimmedAll: 1 } }),
  keepersstep: card('keepersstep', "Keeper's Step", 0, 'skill', 'common', '➤', 'Gain 3 Block. Draw 1.', { block: 3, draw: 1 }, { text: 'Gain 5 Block. Draw 1.', fx: { block: 5, draw: 1 } }),
  // ---- uncommon ----
  harpoon:    card('harpoon', 'Harpoon Line', 2, 'attack', 'uncommon', '↯', 'Deal 14 damage. If the target is Soaked, deal 6 more.', { dmg: 14, soakedBonus: 6 }, { text: 'Deal 18 damage. If Soaked, deal 8 more.', fx: { dmg: 18, soakedBonus: 8 } }),
  deluge:     card('deluge', 'Deluge', 2, 'skill', 'uncommon', '≋', 'Apply 3 Soaked to ALL enemies.', { soakedAll: 3 }, { text: 'Apply 4 Soaked to ALL enemies.', fx: { soakedAll: 4 } }),
  emberoil:   card('emberoil', 'Ember Oil', 1, 'power', 'uncommon', '✦', 'Gain 2 Kindled.', { kindled: 2 }, { text: 'Gain 3 Kindled.', fx: { kindled: 3 } }),
  stormglass: card('stormglass', 'Storm Glass', 1, 'skill', 'uncommon', '◐', 'Apply 2 Dimmed. Draw 1.', { dimmed: 2, draw: 1 }, { text: 'Apply 3 Dimmed. Draw 1.', fx: { dimmed: 3, draw: 1 } }),
  riptide:    card('riptide', 'Riptide', 1, 'attack', 'uncommon', '∿', 'Deal 3 damage 3 times.', { dmg: 3, hits: 3 }, { text: 'Deal 4 damage 3 times.', fx: { dmg: 4, hits: 3 } }),
  cistern:    card('cistern', 'Cistern Wall', 2, 'skill', 'uncommon', '▦', 'Gain 9 Block. Retain your Block next turn.', { block: 9, retainBlock: true }, { text: 'Gain 13 Block. Retain your Block next turn.', fx: { block: 13, retainBlock: true } }),
  gullfeint:  card('gullfeint', 'Gull Feint', 1, 'attack', 'uncommon', '➶', 'Deal 8 damage. Draw 1.', { dmg: 8, draw: 1 }, { text: 'Deal 11 damage. Draw 1.', fx: { dmg: 11, draw: 1 } }),
  brinevial:  card('brinevial', 'Brine Vial', 0, 'skill', 'uncommon', '⚗', 'Apply 3 Saltrot. Exhaust.', { saltrot: 3, exhaust: true }, { text: 'Apply 5 Saltrot. Exhaust.', fx: { saltrot: 5, exhaust: true } }),
  watchrotation: card('watchrotation', 'Watch Rotation', 1, 'skill', 'uncommon', '↻', 'Draw 3 cards. Exhaust.', { draw: 3, exhaust: true }, { cost: 0, text: 'Draw 3 cards. Exhaust.', fx: { draw: 3, exhaust: true } }),
  heavyanchor: card('heavyanchor', 'Heavy Anchor', 2, 'attack', 'uncommon', '⚓', 'Deal 16 damage. Apply 2 Frail to yourself.', { dmg: 16, selfFrail: 2 }, { text: 'Deal 20 damage. Apply 2 Frail to yourself.', fx: { dmg: 20, selfFrail: 2 } }),
  lampguard:  card('lampguard', 'Lampguard', 1, 'power', 'uncommon', '☀', 'At the start of your turn, gain 3 Block.', { powerBlock: 3 }, { text: 'At the start of your turn, gain 4 Block.', fx: { powerBlock: 4 } }),
  secondwatch: card('secondwatch', 'Second Watch', 1, 'skill', 'uncommon', '☾', 'Retain. Gain 6 Block and 1 Energy.', { block: 6, energy: 1, retain: true }, { text: 'Retain. Gain 9 Block and 1 Energy.', fx: { block: 9, energy: 1, retain: true } }),
  // ---- rare ----
  sunlens:    card('sunlens', 'Sun Lens', 2, 'attack', 'rare', '✺', 'Deal 9 damage to ALL enemies. Apply 2 Soaked to ALL.', { dmg: 9, all: true, soakedAll: 2 }, { text: 'Deal 12 damage to ALL. Apply 2 Soaked to ALL.', fx: { dmg: 12, all: true, soakedAll: 2 } }),
  heartflame: card('heartflame', 'Heartflame', 2, 'power', 'rare', '♥', 'Gain 3 Kindled. Heal 4 HP.', { kindled: 3, heal: 4 }, { text: 'Gain 4 Kindled. Heal 6 HP.', fx: { kindled: 4, heal: 6 } }),
  krakenwake: card('krakenwake', 'Krakenwake', 3, 'attack', 'rare', '♆', 'Deal 5 damage 4 times.', { dmg: 5, hits: 4 }, { text: 'Deal 6 damage 4 times.', fx: { dmg: 6, hits: 4 } }),
  stillwater: card('stillwater', 'Stillwater', 1, 'skill', 'rare', '≋', 'Double the target’s Saltrot. Draw 1.', { doubleSaltrot: true, draw: 1 }, { cost: 0, text: 'Double the target’s Saltrot. Draw 1.', fx: { doubleSaltrot: true, draw: 1 } }),
  brassheart: card('brassheart', 'Brass Heart', 2, 'power', 'rare', '⚙', 'Gain 1 extra Energy every turn.', { powerEnergy: 1 }, { cost: 1, text: 'Gain 1 extra Energy every turn.', fx: { powerEnergy: 1 } }),
  finalsignal: card('finalsignal', 'Final Signal', 2, 'attack', 'rare', '✦', 'Deal 10 damage. Deals 4 more for each card Exhausted this combat.', { dmg: 10, exhaustBonus: 4 }, { text: 'Deal 12 damage. +5 per card Exhausted this combat.', fx: { dmg: 12, exhaustBonus: 5 } }),
  glassstorm: card('glassstorm', 'Glass Storm', 1, 'attack', 'rare', '✧', 'Deal 2 damage for each card in your hand.', { dmgPerHand: 2 }, { text: 'Deal 3 damage for each card in your hand.', fx: { dmgPerHand: 3 } }),
  undertow:   card('undertow', 'Undertow', 1, 'skill', 'rare', '∿', 'Apply 2 Dimmed and 2 Soaked to ALL. Gain 6 Block.', { dimmedAll: 2, soakedAll: 2, block: 6 }, { text: 'Apply 3 Dimmed and 2 Soaked to ALL. Gain 8 Block.', fx: { dimmedAll: 3, soakedAll: 2, block: 8 } }),
  // ---- curses / status cards enemies shuffle in ----
  sodden:     card('sodden', 'Sodden Chart', -1, 'curse', 'curse', '☂', 'Unplayable. Clogs your hand until discarded.', {}, {}),
  barnacled:  card('barnacled', 'Barnacled Glove', 1, 'curse', 'curse', '◍', 'Exhaust. Gain nothing. It itches.', { exhaust: true }, {}),
};

export const STARTER_DECK = ['flare', 'flare', 'flare', 'flare', 'brace', 'brace', 'brace', 'brace', 'douse', 'douse'];
export const REWARD_POOL = Object.values(CARDS).filter(c => ['common', 'uncommon', 'rare'].includes(c.rarity)).map(c => c.id);

/** A card instance in a deck/hand: definition id plus whether it was upgraded at a rest. */
export function makeCard(id, upgraded = false) {
  return { id, upgraded, uid: Math.random().toString(36).slice(2, 9) };
}

/** The face a card instance shows: upgraded values folded over the base definition. */
export function cardFace(inst) {
  const base = CARDS[inst.id];
  if (!inst.upgraded || !base.up) return { ...base, upgraded: false };
  return {
    ...base, upgraded: true,
    name: base.name + '+',
    cost: base.up.cost ?? base.cost,
    text: base.up.text ?? base.text,
    fx: base.up.fx ?? base.fx,
  };
}

/** Does this card need the player to pick an enemy? */
export function needsTarget(face) {
  const fx = face.fx;
  if (fx.all || fx.soakedAll || fx.dimmedAll) return false;
  return Boolean(fx.dmg || fx.dmgPerHand || fx.soaked || fx.dimmed || fx.saltrot || fx.doubleSaltrot);
}

/** Weighted reward roll: rares are rare, elites and the boss pay better. */
export function rollReward(rng, quality = 0) {
  const rareChance = 0.06 + quality * 0.08;
  const uncommonChance = 0.34 + quality * 0.1;
  const roll = rng.next();
  const rarity = roll < rareChance ? 'rare' : roll < rareChance + uncommonChance ? 'uncommon' : 'common';
  const pool = REWARD_POOL.filter(id => CARDS[id].rarity === rarity);
  return pool[Math.floor(rng.next() * pool.length)];
}
