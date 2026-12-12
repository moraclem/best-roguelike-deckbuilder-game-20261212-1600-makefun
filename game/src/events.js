// events.js — strange rooms on the stair: a choice, a price, a story.
// Each choice applies its effect to run state and returns a line for the log.

import { makeCard, rollReward } from './cards.js';
import { RELIC_IDS } from './enemies.js';
import { gainRelic, heal } from './run.js';

function unownedRelic(state) {
  const pool = RELIC_IDS.filter(id => !state.relics.includes(id));
  return pool.length ? state.rng.pick(pool) : null;
}

export const EVENTS = [
  {
    icon: '⚓', title: 'The Sunken Chapel',
    text: 'Pews stand in black water. Something brass glints on the altar, and the tide is already turning.',
    choices: [
      { label: 'Wade in and take it', detail: 'Gain a relic. Lose 8 HP to the cold and the things in it.',
        apply: (s) => { const r = unownedRelic(s); if (r) gainRelic(s, r); s.hp -= 8; return 'You pry the brass thing free, shivering.'; } },
      { label: 'Pray from the doorway', detail: 'Heal 12 HP. The water stays where it is.',
        apply: (s) => { heal(s, 12); return 'A quiet minute. The lamp steadies.'; } },
      { label: 'Leave it to the tide', detail: 'Gain 40 gold from the offering box instead.',
        apply: (s) => { s.gold += 40; return 'Old coins, still spendable.'; } },
    ],
  },
  {
    icon: '🕊', title: 'The Gull Parliament',
    text: 'A hundred gulls watch you from the rafters. Their speaker tilts its head at your deck, then at a shiny card in its beak.',
    choices: [
      { label: 'Trade a chart for the card', detail: 'Add a random card to your deck. Add a Sodden Chart too.',
        apply: (s) => { s.deck.push(makeCard(rollReward(s.rng, 1)), makeCard('sodden')); return 'The parliament approves. Mostly.'; } },
      { label: 'Scatter crumbs and gold', detail: 'Pay 30 gold. The gulls show you a shortcut: heal 8 HP.',
        apply: (s) => { s.gold = Math.max(0, s.gold - 30); heal(s, 8); return 'Wings, crumbs, a dry ledge to rest on.'; } },
      { label: 'Bow and back away', detail: 'Nothing happens. The gulls respect it.',
        apply: () => 'You keep your charts and your dignity.' },
    ],
  },
  {
    icon: '⚗', title: 'The Oil Still',
    text: 'A previous keeper\'s still bubbles unattended. The oil it makes burns blue and far too bright.',
    choices: [
      { label: 'Drink a thimbleful', detail: 'Gain 6 Max HP and heal 6. It tastes of lightning.',
        apply: (s) => { s.maxHp += 6; heal(s, 6); return 'Your heart beats like a foghorn.'; } },
      { label: 'Bottle it for the lamp', detail: 'Upgrade a random card in your deck.',
        apply: (s) => { const pool = s.deck.filter(c => !c.upgraded); if (pool.length) s.rng.pick(pool).upgraded = true; return 'Blue flame, sharper light.'; } },
      { label: 'Sell the batch below', detail: 'Gain 65 gold.',
        apply: (s) => { s.gold += 65; return 'The wreckers pay well for blue oil.'; } },
    ],
  },
  {
    icon: '☾', title: 'A Keeper\'s Bunk',
    text: 'A narrow bunk, a dry blanket, a name carved over and over into the beam. Someone rested here between tides.',
    choices: [
      { label: 'Sleep in the bunk', detail: 'Heal 18 HP.',
        apply: (s) => { heal(s, 18); return 'You dream of calm water.'; } },
      { label: 'Read the carved name', detail: 'Remove a random starter card from your deck, if any remain.',
        apply: (s) => { const i = s.deck.findIndex(c => ['flare', 'brace'].includes(c.id)); if (i >= 0) s.deck.splice(i, 1); return 'You let an old habit go.'; } },
      { label: 'Search the mattress', detail: 'Gain 35 gold and a random card.',
        apply: (s) => { s.gold += 35; s.deck.push(makeCard(rollReward(s.rng, 0))); return 'Coins and an oilcloth-wrapped card.'; } },
    ],
  },
];

export function rollEvent(state) {
  return state.rng.pick(EVENTS);
}
