// data-cards.js — the 64-card pool of BLACK ORBIT, as pure data.
// One effect vocabulary, interpreted by engine.js:
//   dmg/hits/aoe      damage, repeated hits, hits every foe
//   block/plating     block expires at turn start; plating never expires
//   void/detonate     VOIDMARK stacks; detonate spends them for burst damage
//   over              OVERCHARGE: your next attack hits harder, you take burn
//   signal            SIGNAL: draw extra cards at the start of next turn
//   weak/vuln/might   foe deals less / takes more / you deal more, forever
//   draw/charge/heal  cards, energy now, hull repair
//   convert           turn all plating into damage   blockDmg: damage = block
//   x                 X-cost: spend all Charge, effect scales per point
//   exhaust/retain    leaves the fight / stays in hand at end of turn
const c = (id, name, cost, type, rarity, text, fx, upText, upFx) =>
  ({ id, name, cost, type, rarity, text, fx, upText, upFx });

export const CARDS = [
  // ---- starting deck ----
  c('pulse-bolt','Pulse Bolt',1,'attack','starter','Deal 6 damage.',{dmg:6},'Deal 9 damage.',{dmg:9}),
  c('hull-plate','Hull Plate',1,'skill','starter','Gain 5 Block.',{block:5},'Gain 8 Block.',{block:8}),
  c('chart-course','Chart Course',1,'skill','starter','Draw 2 cards. Gain 1 SIGNAL.',{draw:2,signal:1},'Draw 3 cards. Gain 1 SIGNAL.',{draw:3,signal:1}),
  c('flare-shot','Flare Shot',1,'attack','starter','Deal 4 damage. Apply 2 VOIDMARK.',{dmg:4,void:2},'Deal 6 damage. Apply 3 VOIDMARK.',{dmg:6,void:3}),
  // ---- common attacks ----
  c('rail-spike','Rail Spike',1,'attack','common','Deal 8 damage.',{dmg:8},'Deal 11 damage.',{dmg:11}),
  c('twin-lances','Twin Lances',1,'attack','common','Deal 4 damage twice.',{dmg:4,hits:2},'Deal 6 damage twice.',{dmg:6,hits:2}),
  c('shard-volley','Shard Volley',2,'attack','common','Deal 5 damage to ALL foes.',{dmg:5,aoe:1},'Deal 8 damage to ALL foes.',{dmg:8,aoe:1}),
  c('void-needle','Void Needle',0,'attack','common','Deal 3 damage. Apply 2 VOIDMARK.',{dmg:3,void:2},'Deal 5 damage. Apply 3 VOIDMARK.',{dmg:5,void:3}),
  c('ramming-speed','Ramming Speed',2,'attack','common','Deal 13 damage. Take 3 burn.',{dmg:13,loseHp:3},'Deal 17 damage. Take 2 burn.',{dmg:17,loseHp:2}),
  c('sunder-plate','Sunder Plate',1,'attack','common','Deal 7 damage. Apply 1 Vulnerable.',{dmg:7,vuln:1},'Deal 10 damage. Apply 2 Vulnerable.',{dmg:10,vuln:2}),
  c('static-lash','Static Lash',1,'attack','common','Deal 5 damage. Gain 1 OVERCHARGE.',{dmg:5,over:1},'Deal 8 damage. Gain 1 OVERCHARGE.',{dmg:8,over:1}),
  c('keel-breaker','Keel Breaker',2,'attack','common','Deal 10 damage. Apply 2 Weak.',{dmg:10,weak:2},'Deal 14 damage. Apply 2 Weak.',{dmg:14,weak:2}),
  c('orbit-sling','Orbit Sling',1,'attack','common','Deal 6 damage. Draw 1 card.',{dmg:6,draw:1},'Deal 9 damage. Draw 1 card.',{dmg:9,draw:1}),
  c('mark-and-fire','Mark and Fire',1,'attack','common','Apply 3 VOIDMARK. Deal 3 damage.',{void:3,dmg:3},'Apply 4 VOIDMARK. Deal 5 damage.',{void:4,dmg:5}),
  // ---- common skills ----
  c('brace','Brace for Impact',1,'skill','common','Gain 7 Block.',{block:7},'Gain 10 Block.',{block:10}),
  c('ablative-coat','Ablative Coat',1,'skill','common','Gain 4 PLATING.',{plating:4},'Gain 6 PLATING.',{plating:6}),
  c('coolant-flush','Coolant Flush',0,'skill','common','Gain 1 Charge. Exhaust.',{charge:1,exhaust:1},'Gain 2 Charge. Exhaust.',{charge:2,exhaust:1}),
  c('signal-boost','Signal Boost',1,'skill','common','Gain 2 SIGNAL. Draw 1 card.',{signal:2,draw:1},'Gain 3 SIGNAL. Draw 1 card.',{signal:3,draw:1}),
  c('patch-job','Patch Job',1,'skill','common','Heal 5 hull. Exhaust.',{heal:5,exhaust:1},'Heal 8 hull. Exhaust.',{heal:8,exhaust:1}),
  c('evasive-roll','Evasive Roll',1,'skill','common','Gain 4 Block. Draw 1 card.',{block:4,draw:1},'Gain 6 Block. Draw 1 card.',{block:6,draw:1}),
  c('jam-frequency','Jam Frequency',1,'skill','common','Apply 2 Weak to ALL foes.',{weak:2,aoe:1},'Apply 3 Weak to ALL foes.',{weak:3,aoe:1}),
  c('paint-target','Paint the Target',0,'skill','common','Apply 2 Vulnerable. Exhaust.',{vuln:2,exhaust:1},'Apply 3 Vulnerable. Exhaust.',{vuln:3,exhaust:1}),
  c('reserve-battery','Reserve Battery',1,'skill','common','Gain 2 Charge. Exhaust.',{charge:2,exhaust:1},'Gain 2 Charge. Draw 1. Exhaust.',{charge:2,draw:1,exhaust:1}),
  c('survey-sweep','Survey Sweep',1,'skill','common','Draw 3 cards. Discard nothing, keep the chart.',{draw:3},'Draw 4 cards.',{draw:4}),
  // ---- uncommon ----
  c('detonate','Detonate the Mark',1,'attack','uncommon','DETONATE: 5 damage per VOIDMARK on the target.',{detonate:5},'DETONATE: 7 damage per VOIDMARK on the target.',{detonate:7}),
  c('chain-collapse','Chain Collapse',2,'attack','uncommon','DETONATE every foe for 4 damage per VOIDMARK.',{detonate:4,aoe:1},'DETONATE every foe for 6 damage per VOIDMARK.',{detonate:6,aoe:1}),
  c('plating-ram','Plating Ram',1,'attack','uncommon','Deal damage equal to your Block + PLATING.',{blockDmg:1},'Deal damage equal to Block + PLATING, +6.',{blockDmg:1,bonus:6}),
  c('shed-armor','Shed the Armor',1,'attack','uncommon','Convert all PLATING into damage.',{convert:1},'Convert all PLATING into damage, twice over.',{convert:2}),
  c('overdrive','Overdrive',1,'skill','uncommon','Gain 3 OVERCHARGE. Take 4 burn.',{over:3,loseHp:4},'Gain 4 OVERCHARGE. Take 3 burn.',{over:4,loseHp:3}),
  c('capacitor-bank','Capacitor Bank',2,'power','uncommon','POWER: gain 1 extra Charge every turn.',{power:'charge'},'POWER: gain 1 Charge and 1 SIGNAL every turn.',{power:'chargeSignal'}),
  c('void-conductor','Void Conductor',1,'power','uncommon','POWER: your attacks apply 1 VOIDMARK.',{power:'voidOnHit'},'POWER: your attacks apply 2 VOIDMARK.',{power:'voidOnHit2'}),
  c('reactor-heart','Reactor Heart',2,'power','uncommon','POWER: gain 2 PLATING at the start of each turn.',{power:'plating'},'POWER: gain 3 PLATING each turn.',{power:'plating3'}),
  c('listening-post','Listening Post',1,'power','uncommon','POWER: gain 1 SIGNAL each turn.',{power:'signal'},'POWER: gain 2 SIGNAL each turn.',{power:'signal2'}),
  c('triangulate','Triangulate',1,'skill','uncommon','Apply 2 VOIDMARK to ALL foes. Draw 1.',{void:2,aoe:1,draw:1},'Apply 3 VOIDMARK to ALL foes. Draw 1.',{void:3,aoe:1,draw:1}),
  c('deep-scan','Deep Scan',1,'skill','uncommon','Draw 2 cards. Gain 2 SIGNAL. Retain.',{draw:2,signal:2,retain:1},'Draw 3 cards. Gain 2 SIGNAL. Retain.',{draw:3,signal:2,retain:1}),
  c('mirror-hull','Mirror Hull',2,'skill','uncommon','Gain 12 Block. Gain 3 PLATING.',{block:12,plating:3},'Gain 16 Block. Gain 4 PLATING.',{block:16,plating:4}),
  c('siphon-array','Siphon Array',1,'attack','uncommon','Deal 7 damage. Heal 3 hull.',{dmg:7,heal:3},'Deal 10 damage. Heal 4 hull.',{dmg:10,heal:4}),
  c('ion-storm','Ion Storm',2,'attack','uncommon','Deal 3 damage 4 times to random foes.',{dmg:3,hits:4,random:1},'Deal 4 damage 4 times to random foes.',{dmg:4,hits:4,random:1}),
  c('gravity-well','Gravity Well',2,'attack','uncommon','Deal 9 damage to ALL foes. Apply 1 Weak to ALL.',{dmg:9,aoe:1,weak:1},'Deal 12 damage to ALL foes. Apply 1 Weak to ALL.',{dmg:12,aoe:1,weak:1}),
  c('thrust-vector','Thrust Vector',0,'skill','uncommon','Gain 1 Charge. Draw 1 card. Exhaust.',{charge:1,draw:1,exhaust:1},'Gain 1 Charge. Draw 2 cards. Exhaust.',{charge:1,draw:2,exhaust:1}),
  c('armored-chart','Armored Chart',1,'skill','uncommon','Gain 6 Block. Gain 2 SIGNAL.',{block:6,signal:2},'Gain 9 Block. Gain 2 SIGNAL.',{block:9,signal:2}),
  c('burn-the-map','Burn the Map',1,'attack','uncommon','Deal 16 damage. Exhaust.',{dmg:16,exhaust:1},'Deal 22 damage. Exhaust.',{dmg:22,exhaust:1}),
  c('echo-salvo','Echo Salvo',2,'attack','uncommon','Deal 6 damage. Repeat for each SIGNAL you hold (max 3).',{dmg:6,echoSignal:1},'Deal 8 damage. Repeat per SIGNAL (max 3).',{dmg:8,echoSignal:1}),
  c('cold-fusion','Cold Fusion',1,'skill','uncommon','Gain 2 OVERCHARGE and 6 Block.',{over:2,block:6},'Gain 3 OVERCHARGE and 8 Block.',{over:3,block:8}),
  // ---- rare ----
  c('event-horizon','Event Horizon',3,'attack','rare','DETONATE every foe for 8 per VOIDMARK. Apply 3 VOIDMARK to ALL first.',{void:3,detonate:8,aoe:1},'Apply 4 VOIDMARK to ALL, then DETONATE for 9 each.',{void:4,detonate:9,aoe:1}),
  c('star-lance','Star Lance','X','attack','rare','X-cost: deal 7 damage X times.',{dmg:7,x:1},'X-cost: deal 9 damage X times.',{dmg:9,x:1}),
  c('supernova','Supernova',3,'attack','rare','Deal 24 damage to ALL foes. Exhaust.',{dmg:24,aoe:1,exhaust:1},'Deal 32 damage to ALL foes. Exhaust.',{dmg:32,aoe:1,exhaust:1}),
  c('perpetual-orbit','Perpetual Orbit',2,'power','rare','POWER: at turn start, deal 4 damage to ALL foes.',{power:'orbit'},'POWER: at turn start, deal 6 to ALL foes.',{power:'orbit6'}),
  c('black-box','Black Box',1,'power','rare','POWER: whenever you DETONATE, draw 2 cards.',{power:'detonateDraw'},'POWER: whenever you DETONATE, draw 2 and gain 1 Charge.',{power:'detonateDrawCharge'}),
  c('final-transmission','Final Transmission',2,'skill','rare','Draw 5 cards. Gain 2 Charge. Exhaust.',{draw:5,charge:2,exhaust:1},'Draw 6 cards. Gain 2 Charge. Exhaust.',{draw:6,charge:2,exhaust:1}),
  c('dreadnought-plating','Dreadnought Plating',2,'skill','rare','Gain 10 PLATING. Exhaust.',{plating:10,exhaust:1},'Gain 14 PLATING. Exhaust.',{plating:14,exhaust:1}),
  c('antimatter-tip','Antimatter Tip',2,'attack','rare','Deal 18 damage. Apply 3 Vulnerable.',{dmg:18,vuln:3},'Deal 24 damage. Apply 3 Vulnerable.',{dmg:24,vuln:3}),
  c('singularity-engine','Singularity Engine',2,'power','rare','POWER: gain 1 Might each turn. Might adds damage to every attack hit.',{power:'might'},'POWER: gain 2 Might each turn.',{power:'might2'}),
  c('ghost-signal','Ghost Signal',1,'skill','rare','Gain 4 SIGNAL. Retain. Exhaust.',{signal:4,retain:1,exhaust:1},'Gain 5 SIGNAL. Retain. Exhaust.',{signal:5,retain:1,exhaust:1}),
  c('kepler-strike','Kepler Strike',2,'attack','rare','Deal 8 damage. If the target has VOIDMARK, deal 8 again.',{dmg:8,bonusIfVoid:8},'Deal 11 damage. If marked, deal 11 again.',{dmg:11,bonusIfVoid:11}),
  c('last-cartographer','The Last Cartographer',3,'attack','rare','Deal 12 damage. Draw 3. Gain 2 SIGNAL. Heal 6.',{dmg:12,draw:3,signal:2,heal:6},'Deal 16 damage. Draw 3. Gain 3 SIGNAL. Heal 8.',{dmg:16,draw:3,signal:3,heal:8}),
  // ---- late pool / build-around ----
  c('void-harvest','Void Harvest',1,'skill','uncommon','Gain 1 Charge per 3 VOIDMARK on foes. Exhaust.',{harvest:1,exhaust:1},'Gain 1 Charge per 2 VOIDMARK on foes. Exhaust.',{harvest:2,exhaust:1}),
  c('shield-battery','Shield Battery',1,'skill','uncommon','Gain Block equal to 3× your SIGNAL.',{blockPerSignal:3},'Gain Block equal to 4× your SIGNAL.',{blockPerSignal:4}),
  c('signal-lance','Signal Lance',1,'attack','uncommon','Deal 4 damage, +3 per SIGNAL you hold.',{dmg:4,dmgPerSignal:3},'Deal 6 damage, +3 per SIGNAL.',{dmg:6,dmgPerSignal:3}),
  c('overclocked-ram','Overclocked Ram',2,'attack','uncommon','Deal 9 damage. OVERCHARGE doubles this hit, then clears.',{dmg:9,overDouble:1},'Deal 12 damage. OVERCHARGE doubles this hit.',{dmg:12,overDouble:1}),
  c('derelict-arsenal','Derelict Arsenal',2,'attack','rare','Deal 5 damage 3 times. Apply 1 VOIDMARK each hit.',{dmg:5,hits:3,voidPerHit:1},'Deal 6 damage 3 times. Apply 1 VOIDMARK each hit.',{dmg:6,hits:3,voidPerHit:1}),
  c('quiet-dock','Quiet Dock',1,'skill','common','Gain 5 Block and 2 PLATING.',{block:5,plating:2},'Gain 7 Block and 3 PLATING.',{block:7,plating:3}),
  c('salvage-rights','Salvage Rights',0,'skill','uncommon','Gain 25 salvage. Draw 1. Exhaust.',{gold:25,draw:1,exhaust:1},'Gain 40 salvage. Draw 1. Exhaust.',{gold:40,draw:1,exhaust:1}),
  c('dead-reckoning','Dead Reckoning',1,'attack','common','Deal 7 damage. If you hold SIGNAL, draw 1.',{dmg:7,drawIfSignal:1},'Deal 10 damage. If you hold SIGNAL, draw 1.',{dmg:10,drawIfSignal:1}),
];

export const cardById = id => CARDS.find(k => k.id === id);
export const STARTER_DECK = ['pulse-bolt','pulse-bolt','pulse-bolt','pulse-bolt',
  'hull-plate','hull-plate','hull-plate','flare-shot','flare-shot','chart-course'];
export const rewardPool = () => CARDS.filter(k => k.rarity !== 'starter');
