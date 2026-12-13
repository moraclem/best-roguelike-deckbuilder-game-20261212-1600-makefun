// enemies.js — rival bakers and market pests, each with a readable intent cycle.
const ENEMIES = {
  pigeon:{name:"Crumb Pigeon",icon:"🐦",hp:26,moves:[{kind:"atk",n:6,label:"⚔ 6"},{kind:"atk",n:9,label:"⚔ 9"},{kind:"buff",n:2,label:"★ +2 ATK"}]},
  rival:{name:"Rival Baker Bruno",icon:"👨‍🍳",hp:42,moves:[{kind:"atk",n:10,label:"⚔ 10"},{kind:"def",n:10,label:"🛡 10"},{kind:"atk",n:14,label:"⚔ 14"}]},
  inspector:{name:"Health Inspector",icon:"🕵️",hp:48,moves:[{kind:"atk",n:8,label:"⚔ 8"},{kind:"buff",n:3,label:"★ +3 ATK"},{kind:"atk",n:16,label:"⚔ 16"}]},
  rat:{name:"Pantry Rat",icon:"🐀",hp:30,moves:[{kind:"atk",n:7,label:"⚔ 7"},{kind:"atk",n:7,label:"⚔ 7"},{kind:"def",n:8,label:"🛡 8"}]},
  influencer:{name:"Food Influencer",icon:"🤳",hp:38,moves:[{kind:"buff",n:2,label:"★ +2 ATK"},{kind:"atk",n:12,label:"⚔ 12"},{kind:"atk",n:9,label:"⚔ 9"}]},
  wasp:{name:"Jam Wasp",icon:"🐝",hp:24,moves:[{kind:"atk",n:11,label:"⚔ 11"},{kind:"atk",n:5,label:"⚔ 5"},{kind:"atk",n:11,label:"⚔ 11"}]},
  landlord:{name:"Stall Landlord",icon:"🎩",hp:55,moves:[{kind:"atk",n:13,label:"⚔ 13"},{kind:"def",n:14,label:"🛡 14"},{kind:"atk",n:17,label:"⚔ 17"}]},
  cat:{name:"Alley Cat",icon:"🐱",hp:34,moves:[{kind:"atk",n:8,label:"⚔ 8"},{kind:"def",n:9,label:"🛡 9"},{kind:"atk",n:15,label:"⚔ 15"}]},
  golem:{name:"SOURDOUGH GOLEM",icon:"🍞",hp:150,boss:1,moves:[{kind:"atk",n:16,label:"⚔ 16"},{kind:"buff",n:3,label:"★ +3 ATK"},{kind:"atk",n:22,label:"⚔ 22"},{kind:"def",n:18,label:"🛡 18"}]},
  croissantKnight:{name:"Croissant Knight",icon:"🥐",hp:78,elite:1,moves:[{kind:"atk",n:15,label:"⚔ 15"},{kind:"def",n:16,label:"🛡 16"},{kind:"atk",n:19,label:"⚔ 19"}]},
  donutDuchess:{name:"Donut Duchess",icon:"🍩",hp:72,elite:1,moves:[{kind:"buff",n:3,label:"★ +3 ATK"},{kind:"atk",n:17,label:"⚔ 17"},{kind:"atk",n:12,label:"⚔ 12"}]}
};
function makeEnemy(id,scale){
  const d = ENEMIES[id];
  return {id,name:d.name,icon:d.icon,hp:Math.round(d.hp*scale),maxHp:Math.round(d.hp*scale),
    block:0,toast:0,frost:0,str:0,moveIdx:0,moves:d.moves,boss:!!d.boss};
}
function intentOf(e){ return e.moves[e.moveIdx % e.moves.length]; }
function intentText(e){
  const m = intentOf(e);
  if(m.kind==="atk") return "⚔ " + Math.max(0, m.n + e.str - e.frost*2);
  return m.label;
}
const FIGHTS = [["pigeon","wasp"],["rat","cat"],["rival"],["inspector","pigeon"],["influencer","wasp"],["landlord"],["cat","rat"],["rival","inspector"],["pigeon","pigeon"],["wasp","cat"]];
const ELITES = [["croissantKnight"],["donutDuchess"]];
