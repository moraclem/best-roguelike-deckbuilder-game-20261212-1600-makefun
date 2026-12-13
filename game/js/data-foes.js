// data-foes.js — 24 hostile things that live in the dark between stars.
// Each foe is a hull value, a silhouette (shape + hue drawn as SVG by
// render.js) and a move pattern. The engine walks the pattern and shows
// the next move as a big intent badge BEFORE it happens, so every turn
// is a planning problem: block the lance, race the charger, kill the
// summoner first. Move kinds: hit, multi, shield, buff, debuff, summon,
// charge (telegraphs a huge hit next turn), drain.
const f = (id, name, act, hp, shape, hue, moves, blurb) =>
  ({ id, name, act, hp, shape, hue, moves, blurb });
const hit = v => ({ kind: 'hit', v });
const multi = (v, n) => ({ kind: 'multi', v, n });

export const FOES = [
  // ---- Act I: The Shattered Ring ----
  f('rust-mite','Rust Mite',1,26,'spider',28,[hit(6),multi(3,2),hit(7)],'It eats hulls the way rust eats iron: patiently.'),
  f('signal-wraith','Signal Wraith',1,30,'wraith',190,[hit(7),{kind:'debuff',v:1},hit(9)],'A distress call that learned to bite.'),
  f('hull-leech','Hull Leech',1,34,'worm',120,[hit(5),{kind:'drain',v:6},hit(8)],'It drinks coolant and calls it blood.'),
  f('derelict-turret','Derelict Turret',1,38,'turret',45,[multi(3,3),hit(10),{kind:'shield',v:8}],'Still guarding a ship that died a century ago.'),
  f('void-jelly','Void Jelly',1,28,'jelly',275,[hit(6),hit(6),{kind:'buff',v:2}],'It drifts. It pulses. It is hungry.'),
  f('scrap-hound','Scrap Hound',1,32,'hound',16,[hit(8),hit(5),multi(4,2)],'Built to fetch salvage. Now it fetches throats.'),
  // ---- Act II: The Hollow Reactor ----
  f('coolant-serpent','Coolant Serpent',2,52,'serpent',160,[hit(11),multi(5,2),{kind:'debuff',v:2}],'It nests in the pipes and wears the cold like armor.'),
  f('ash-priest','Ash Priest of the Core',2,48,'priest',265,[{kind:'buff',v:3},hit(12),{kind:'summon',v:1}],'It prays to the reactor. The reactor answers.'),
  f('slag-brute','Slag Brute',2,72,'brute',24,[hit(14),{kind:'charge',v:0},hit(26)],'When it winds up, block or burn it down. There is no third option.'),
  f('mirror-drone','Mirror Drone',2,44,'drone',200,[{kind:'shield',v:12},hit(10),multi(4,3)],'Your own targeting laser, reflected back at you.'),
  f('furnace-moth','Furnace Moth',2,46,'moth',36,[multi(6,2),hit(13),{kind:'drain',v:8}],'Drawn to heat. You are the warmest thing left.'),
  f('grave-satellite','Grave Satellite',2,58,'satellite',215,[hit(12),{kind:'debuff',v:2},multi(5,3)],'It broadcasts the names of dead crews, in order.'),
  // ---- Act III: The Event Horizon ----
  f('horizon-eel','Horizon Eel',3,78,'serpent',285,[multi(7,2),hit(18),{kind:'drain',v:10}],'Half of it is already falling in. It does not care.'),
  f('null-choir','The Null Choir',3,70,'choir',250,[{kind:'debuff',v:2},{kind:'buff',v:4},hit(17)],'Nine voices, one note, no mercy in the harmony.'),
  f('event-warden','Event Warden',3,96,'warden',210,[hit(16),{kind:'shield',v:18},multi(8,2)],'It keeps the gate. The gate keeps it.'),
  f('starved-star','Starved Star',3,88,'star',48,[{kind:'charge',v:0},hit(30),multi(6,3)],'A sun that ate its planets and stayed hungry.'),
  f('echo-of-you','Echo of You',3,74,'echo',180,[hit(15),multi(6,3),{kind:'debuff',v:2}],'Your last transmission, wearing your face.'),
  f('dark-matter-bloom','Dark Matter Bloom',3,82,'bloom',300,[hit(14),{kind:'summon',v:1},hit(19)],'It flowers where gravity gives up.'),
  // ---- Elites (one per act, guard the good salvage) ----
  f('ring-tyrant','ELITE · Ring Tyrant',1,86,'brute',8,[hit(13),multi(6,2),{kind:'buff',v:2},hit(16)],'It claimed the Ring. Everything here is rent.'),
  f('reactor-saint','ELITE · Reactor Saint',2,118,'priest',280,[{kind:'shield',v:16},hit(17),{kind:'summon',v:1},multi(7,2)],'Canonized by meltdown.'),
  f('horizon-herald','ELITE · Horizon Herald',3,150,'warden',320,[multi(9,2),{kind:'charge',v:0},hit(34),{kind:'debuff',v:2}],'It announces the end politely, then delivers it.'),
  // ---- Bosses (one per act; phase change at half hull) ----
  f('the-cartel-of-rust','BOSS · The Cartel of Rust',1,150,'turret',20,[multi(5,3),hit(16),{kind:'summon',v:1},{kind:'shield',v:14}],'Every wreck in the Ring pays it tribute.'),
  f('mother-of-coolant','BOSS · Mother of Coolant',2,205,'serpent',170,[hit(19),multi(8,2),{kind:'drain',v:12},{kind:'buff',v:3}],'She kept the reactor alive. She will keep you, too.'),
  f('the-black-orbit','BOSS · THE BLACK ORBIT',3,270,'star',255,[hit(22),{kind:'charge',v:0},hit(38),multi(9,3),{kind:'debuff',v:2}],'The dead star itself, still charting you.'),
];

export const foeById = id => FOES.find(k => k.id === id);
export const ACTS = [
  { n: 1, name: 'THE SHATTERED RING', sub: 'wreckage of a thousand failed charts' },
  { n: 2, name: 'THE HOLLOW REACTOR', sub: 'the ship that ate its own heart' },
  { n: 3, name: 'THE EVENT HORIZON', sub: 'where the map stops pretending' },
];
export const foePool = (act, kind) => FOES.filter(k =>
  k.act === act && (kind === 'boss' ? k.name.startsWith('BOSS')
    : kind === 'elite' ? k.name.startsWith('ELITE')
    : !k.name.startsWith('BOSS') && !k.name.startsWith('ELITE')));
