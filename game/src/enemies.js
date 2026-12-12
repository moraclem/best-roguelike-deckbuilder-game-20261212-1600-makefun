// enemies.js — the tide-creatures of the drowned tower, their intent patterns,
// and the relics a keeper can pry from elites, shops and strange rooms.
// An intent is what an enemy WILL do next: attack / defend / buff / debuff /
// summon / curse. It is always shown before it lands, so every turn is a plan.

export const ENEMIES = {
  barnacle: { name: 'Barnacle Brute', art: 'crab', hp: [28, 34], tint: '#c96f4a',
    moves: [ { kind: 'attack', dmg: 7, label: 'Clamp' }, { kind: 'defend', block: 8, label: 'Shell Up' },
             { kind: 'attack', dmg: 11, label: 'Crush' }, { kind: 'attack', dmg: 6, hits: 2, label: 'Snap Snap' } ] },
  eel: { name: 'Lantern Eel', art: 'eel', hp: [20, 26], tint: '#4fb3a9',
    moves: [ { kind: 'attack', dmg: 5, hits: 2, label: 'Twin Bite' }, { kind: 'buff', kindled: 2, label: 'Charge Up' },
             { kind: 'attack', dmg: 9, label: 'Arc Lunge' }, { kind: 'debuff', frail: 1, label: 'Static Hiss' } ] },
  gull: { name: 'Gale Gull', art: 'gull', hp: [16, 22], tint: '#d9d4c5',
    moves: [ { kind: 'attack', dmg: 6, label: 'Dive' }, { kind: 'curse', card: 'sodden', label: 'Steal a Chart' },
             { kind: 'attack', dmg: 4, hits: 3, label: 'Peck Peck Peck' }, { kind: 'defend', block: 6, label: 'Ride the Gale' } ] },
  jelly: { name: 'Bell Jelly', art: 'jelly', hp: [24, 30], tint: '#b388d9',
    moves: [ { kind: 'debuff', dimmed: 1, label: 'Numb Mist' }, { kind: 'attack', dmg: 8, label: 'Sting' },
             { kind: 'defend', block: 10, label: 'Drift' }, { kind: 'attack', dmg: 7, saltrot: 2, label: 'Salt Sting' } ] },
  diver: { name: 'Drowned Diver', art: 'diver', hp: [32, 40], tint: '#7d8fa3',
    moves: [ { kind: 'attack', dmg: 10, label: 'Harpoon' }, { kind: 'defend', block: 12, label: 'Brace' },
             { kind: 'curse', card: 'barnacled', label: 'Press a Glove' }, { kind: 'attack', dmg: 14, label: 'Dead Weight' } ] },
  mimic: { name: 'Coffer Mimic', art: 'coffer', hp: [30, 38], tint: '#c9a24a',
    moves: [ { kind: 'buff', kindled: 3, label: 'Greed Grows' }, { kind: 'attack', dmg: 9, label: 'Lid Slam' },
             { kind: 'attack', dmg: 7, hits: 2, label: 'Coin Teeth' }, { kind: 'defend', block: 9, label: 'Snap Shut' } ] },
  siren: { name: 'Fog Siren', art: 'siren', hp: [26, 32], tint: '#5a7fd6',
    moves: [ { kind: 'debuff', frail: 2, label: 'Lullaby' }, { kind: 'attack', dmg: 8, label: 'Shatter Note' },
             { kind: 'summon', summon: 'gull', label: 'Call the Gulls' }, { kind: 'attack', dmg: 12, label: 'Crescendo' } ] },
  hermit: { name: 'Hermit of Shells', art: 'hermit', hp: [36, 44], tint: '#a3b86b',
    moves: [ { kind: 'defend', block: 14, label: 'Withdraw' }, { kind: 'attack', dmg: 9, label: 'Shell Ram' },
             { kind: 'buff', kindled: 2, label: 'Grow Bolder' }, { kind: 'attack', dmg: 13, label: 'Tide Slam' } ] },
  // ---- elites: telegraphed, punish greedy turns ----
  keeperwraith: { name: 'Wraith of the Last Keeper', art: 'wraith', hp: [74, 84], tint: '#e8e3d0', elite: true,
    moves: [ { kind: 'attack', dmg: 15, label: 'Extinguish' }, { kind: 'debuff', dimmed: 1, frail: 1, label: 'Cold Breath' },
             { kind: 'attack', dmg: 7, hits: 3, label: 'Three Tolls' }, { kind: 'defend', block: 16, label: 'Shroud' } ] },
  leviathan: { name: 'Stair Leviathan', art: 'leviathan', hp: [90, 100], tint: '#3e6b8f', elite: true,
    moves: [ { kind: 'attack', dmg: 18, label: 'Flood Surge' }, { kind: 'summon', summon: 'eel', label: 'Spawn Eels' },
             { kind: 'attack', dmg: 10, hits: 2, label: 'Twin Jaws' }, { kind: 'buff', kindled: 3, label: 'Deep Hunger' } ] },
  // ---- the boss at the top of the tower ----
  maw: { name: 'THE TIDE MAW', art: 'maw', hp: [134, 134], tint: '#d64545', boss: true,
    moves: [ { kind: 'attack', dmg: 17, label: 'Devouring Wave' }, { kind: 'summon', summon: 'jelly', label: 'Belch Bells' },
             { kind: 'debuff', frail: 2, dimmed: 1, label: 'Drowning Dark' }, { kind: 'attack', dmg: 8, hits: 3, label: 'Grind' },
             { kind: 'buff', kindled: 4, label: 'The Tide Rises' }, { kind: 'attack', dmg: 22, label: 'FINAL SWELL' } ] },
};

/** Encounter tables by depth: early rooms teach, late rooms test the deck. */
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['maw'];
  if (kind === 'elite') return [rng.pick(['keeperwraith', 'leviathan'])];
  const early = [['barnacle'], ['eel', 'gull'], ['gull', 'gull'], ['jelly'], ['barnacle', 'gull']];
  const mid = [['diver'], ['eel', 'eel'], ['siren', 'gull'], ['mimic'], ['jelly', 'barnacle'], ['hermit']];
  const late = [['diver', 'eel'], ['siren', 'jelly'], ['hermit', 'gull'], ['mimic', 'eel'], ['diver', 'jelly'], ['barnacle', 'barnacle', 'gull']];
  const table = floor <= 4 ? early : floor <= 9 ? mid : late;
  return rng.pick(table).slice();
}

export const RELICS = {
  brasskey:    { icon: '⚷', name: 'Brass Stair Key', text: 'Start each combat with 6 Block.' },
  oilflask:    { icon: '⚗', name: 'Bottomless Oil Flask', text: 'Gain 1 Energy on your first turn of combat.' },
  gullfeather: { icon: '🪶', name: 'Gale Feather', text: 'Draw 1 extra card on your first turn of combat.' },
  saltheart:   { icon: '♥', name: 'Salt Heart', text: 'Heal 3 HP after every combat.' },
  tidecompass: { icon: '✛', name: 'Tide Compass', text: 'Card rewards offer 4 choices instead of 3.' },
  emberbead:   { icon: '✦', name: 'Ember Bead', text: 'Start each combat with 1 Kindled.' },
  ironlungs:   { icon: '◎', name: 'Iron Lungs', text: 'Gain 10 Max HP. Heal 10.' },
  chartcase:   { icon: '▦', name: 'Waterproof Chartcase', text: 'Retain 1 random card each turn.' },
};
export const RELIC_IDS = Object.keys(RELICS);
