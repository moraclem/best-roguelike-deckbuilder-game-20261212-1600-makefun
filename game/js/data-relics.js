// data-relics.js — 12 artifacts pried from dead ships, and 8 anomalies.
// Relic hooks are read by engine.js at fixed moments (run start, combat
// start, turn start, detonate, kill, rest). Events are one-screen choices
// with real trade-offs, resolved in engine.js by their `fx` verb.
const r = (id, name, icon, text) => ({ id, name, icon, text });

export const RELICS = [
  r('brass-astrolabe','Brass Astrolabe','◉','Start each combat with 2 SIGNAL.'),
  r('spare-reactor','Spare Reactor','⬢','Gain 1 extra Charge every turn.'),
  r('void-compass','Void Compass','✦','Your first attack each combat applies 3 VOIDMARK.'),
  r('plated-keel','Plated Keel','⬣','Start each combat with 6 PLATING.'),
  r('captains-log','Captain’s Log','▤','Draw 1 extra card on the first turn of combat.'),
  r('salvage-magnet','Salvage Magnet','◎','Gain 40% more salvage from battles.'),
  r('overclocked-coils','Overclocked Coils','ϟ','Start each combat with 2 OVERCHARGE.'),
  r('med-bay-key','Med-Bay Key','✚','Heal 6 hull after every battle.'),
  r('echo-amplifier','Echo Amplifier','≋','DETONATE deals +2 damage per VOIDMARK.'),
  r('chart-of-bones','Chart of Bones','☠','Elites and bosses start with 4 VOIDMARK.'),
  r('quiet-engine','Quiet Engine','◐','Foes deal 1 less damage with every hit.'),
  r('last-lantern','The Last Lantern','✧','When you would die, survive at 1 hull instead. Once.'),
];
export const relicById = id => RELICS.find(k => k.id === id);

const e = (id, title, body, choices) => ({ id, title, body, choices });
export const EVENTS = [
  e('dead-beacon','A Dead Beacon',
    'A beacon blinks in a pattern no living crew uses. Its battery still holds a charge — and a recording.',
    [{ label: 'Take the battery (+40 salvage)', fx: { gold: 40 } },
     { label: 'Play the recording (gain a rare card, take 6 burn)', fx: { rareCard: 1, loseHp: 6 } },
     { label: 'Chart it and move on (heal 8)', fx: { heal: 8 } }]),
  e('frozen-crew','The Frozen Crew',
    'Six pods. Six faces behind frost. One pod is warm, and something inside is knocking in time with your heart.',
    [{ label: 'Open the warm pod (gain a relic, take 10 burn)', fx: { relic: 1, loseHp: 10 } },
     { label: 'Salvage the cold pods (+55 salvage)', fx: { gold: 55 } },
     { label: 'Leave them to the dark (nothing)', fx: {} }]),
  e('star-shrine','Shrine of the Dead Star',
    'Someone built an altar from antennae, pointed at the black orbit. Offerings: teeth, charts, a wedding ring.',
    [{ label: 'Offer salvage (−40, upgrade a random card)', fx: { gold: -40, upgrade: 1 } },
     { label: 'Offer blood (take 8 burn, +6 max hull)', fx: { loseHp: 8, maxHp: 6 } },
     { label: 'Take the ring (+35 salvage, foes +1 damage next fight)', fx: { gold: 35, curse: 1 } }]),
  e('mirror-signal','Your Own Signal',
    'Your transmitter receives your own voice, dated tomorrow, reading coordinates you have not charted yet.',
    [{ label: 'Follow the coordinates (skip to a reward: rare card)', fx: { rareCard: 1 } },
     { label: 'Record over it (gain 3 SIGNAL next fight, heal 5)', fx: { heal: 5, signalNext: 3 } }]),
  e('wreck-market','Wreck Market',
    'A drone with a painted smile sells parts from ships it swears it found empty.',
    [{ label: 'Buy a mystery part (−50 salvage, gain a relic)', fx: { gold: -50, relic: 1 } },
     { label: 'Sell a chart (+45 salvage)', fx: { gold: 45 } },
     { label: 'Ask about the smile (heal 10, it is a good story)', fx: { heal: 10 } }]),
  e('gravity-garden','Gravity Garden',
    'Plants grow in a ring around a dead core, leaves pointing at a sun that is no longer there.',
    [{ label: 'Eat the fruit (heal 14)', fx: { heal: 14 } },
     { label: 'Take cuttings (remove a card from your deck)', fx: { removeCard: 1 } },
     { label: 'Burn it for fuel (+60 salvage)', fx: { gold: 60 } }]),
  e('the-listener','The Listener',
    'A vast ear of dish and bone. It has heard every distress call ever sent. It offers to trade.',
    [{ label: 'Trade a memory (remove a card, gain a rare card)', fx: { removeCard: 1, rareCard: 1 } },
     { label: 'Listen (upgrade a random card, take 5 burn)', fx: { upgrade: 1, loseHp: 5 } }]),
  e('cold-sun','A Cold Sun',
    'A star the size of a house, burning blue and silent. Your instruments insist it is watching you back.',
    [{ label: 'Skim its corona (+70 salvage, take 9 burn)', fx: { gold: 70, loseHp: 9 } },
     { label: 'Chart it from afar (heal 6, +2 max hull)', fx: { heal: 6, maxHp: 2 } }]),
];
