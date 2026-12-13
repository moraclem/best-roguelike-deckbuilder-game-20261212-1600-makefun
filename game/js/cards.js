// cards.js — every recipe card and bakery tool (relic) as plain data.
const CARDS = {
  rollingPin:{name:"Rolling Pin",icon:"🥖",cost:1,type:"ATTACK",cls:"atk",dmg:7,text:"Deal 7 damage."},
  trayShield:{name:"Baking Tray",icon:"🛡️",cost:1,type:"SKILL",cls:"skl",block:8,text:"Gain 8 Block."},
  proofDough:{name:"Proof the Dough",icon:"🍞",cost:1,type:"SKILL",cls:"skl",proof:2,text:"Gain 2 PROOF. Attacks +2 each."},
  croissant:{name:"Croissant Slash",icon:"🥐",cost:1,type:"ATTACK",cls:"atk",dmg:5,proof:1,text:"Deal 5. Gain 1 PROOF."},
  baguette:{name:"Baguette Bonk",icon:"🥖",cost:2,type:"ATTACK",cls:"atk",dmg:14,text:"Deal 14 damage."},
  flourCloud:{name:"Flour Cloud",icon:"☁️",cost:1,type:"SKILL",cls:"skl",block:5,frost:2,text:"5 Block. Enemy FROST 2."},
  toastEm:{name:"Toast 'Em!",icon:"🔥",cost:1,type:"ATTACK",cls:"atk",dmg:4,toast:3,text:"Deal 4. Apply 3 TOAST."},
  butterUp:{name:"Butter Up",icon:"🧈",cost:0,type:"SKILL",cls:"skl",proof:1,draw:1,text:"Gain 1 PROOF. Draw 1."},
  sourdoughStarter:{name:"Wild Starter",icon:"🫙",cost:1,type:"POWER",cls:"pow",power:"starter",text:"POWER: +1 PROOF each turn."},
  frostedDonut:{name:"Frosted Donut",icon:"🍩",cost:1,type:"ATTACK",cls:"atk",dmg:6,frost:2,text:"Deal 6. Apply 2 FROST."},
  sugarRush:{name:"Sugar Rush",icon:"🍬",cost:0,type:"SKILL",cls:"skl",heat:1,exhaust:1,text:"Gain 1 HEAT. Exhaust."},
  ovenBlast:{name:"Oven Blast",icon:"🌋",cost:2,type:"ATTACK",cls:"atk",dmg:9,all:1,toast:2,text:"9 to ALL. 2 TOAST each."},
  pretzelGuard:{name:"Pretzel Guard",icon:"🥨",cost:2,type:"SKILL",cls:"skl",block:15,text:"Gain 15 Block."},
  jamSplat:{name:"Jam Splat",icon:"🍓",cost:1,type:"ATTACK",cls:"atk",dmg:8,draw:1,text:"Deal 8. Draw 1."},
  eggWash:{name:"Egg Wash",icon:"🥚",cost:1,type:"SKILL",cls:"skl",block:6,proof:1,text:"6 Block. Gain 1 PROOF."},
  cinnamonStorm:{name:"Cinnamon Storm",icon:"🌀",cost:2,type:"ATTACK",cls:"atk",dmg:6,hits:3,text:"Deal 6 damage 3 times."},
  chilledCream:{name:"Chilled Cream",icon:"🍦",cost:1,type:"SKILL",cls:"skl",frost:4,block:4,text:"4 FROST. Gain 4 Block."},
  burntEnds:{name:"Burnt Ends",icon:"♨️",cost:1,type:"ATTACK",cls:"atk",toastPayoff:1,text:"Deal 4 + 4 per TOAST."},
  risingLoaf:{name:"Rising Loaf",icon:"🍞",cost:2,type:"ATTACK",cls:"atk",proofPayoff:1,text:"Deal 6 + 5 per PROOF."},
  weddingCake:{name:"Wedding Cake",icon:"🎂",cost:3,type:"ATTACK",cls:"atk",dmg:26,text:"Deal 26 damage."},
  sampleTray:{name:"Free Samples",icon:"🧁",cost:1,type:"SKILL",cls:"skl",draw:3,text:"Draw 3 cards."},
  knead:{name:"Knead & Fold",icon:"🙌",cost:1,type:"SKILL",cls:"skl",block:4,draw:2,text:"4 Block. Draw 2."},
  hotCross:{name:"Hot Cross Buns",icon:"✝️",cost:1,type:"ATTACK",cls:"atk",dmg:5,hits:2,text:"Deal 5 damage twice."},
  lemonTart:{name:"Lemon Tart",icon:"🍋",cost:1,type:"ATTACK",cls:"atk",dmg:10,heat:1,text:"Deal 10. Gain 1 HEAT."},
  meringueWall:{name:"Meringue Wall",icon:"🏰",cost:2,type:"SKILL",cls:"skl",block:11,frost:2,text:"11 Block. 2 FROST."},
  briocheBribe:{name:"Brioche Bribe",icon:"💸",cost:1,type:"SKILL",cls:"skl",weaken:3,text:"Enemy attack -3 (FROST 3)."},
  dayOld:{name:"Day-Old Loaf",icon:"🧱",cost:0,type:"ATTACK",cls:"atk",dmg:5,text:"Deal 5 damage."},
  espresso:{name:"Espresso Shot",icon:"☕",cost:0,type:"SKILL",cls:"skl",heat:2,exhaust:1,text:"Gain 2 HEAT. Exhaust."},
  flambe:{name:"Flambé Finale",icon:"🔥",cost:2,type:"ATTACK",cls:"atk",dmg:12,toast:4,text:"Deal 12. Apply 4 TOAST."},
  freezerBurn:{name:"Freezer Burn",icon:"🧊",cost:2,type:"ATTACK",cls:"atk",dmg:8,frost:5,text:"Deal 8. Apply 5 FROST."},
  goldenCrust:{name:"Golden Crust",icon:"✨",cost:1,type:"POWER",cls:"pow",power:"crust",text:"POWER: +4 Block each turn."},
  secondProof:{name:"Second Proof",icon:"⏰",cost:1,type:"SKILL",cls:"skl",proof:3,text:"Gain 3 PROOF."},
  crumbTrail:{name:"Crumb Trail",icon:"🐜",cost:1,type:"ATTACK",cls:"atk",dmg:4,draw:2,text:"Deal 4. Draw 2 cards."}
};
const STARTER_DECK = ["rollingPin","rollingPin","rollingPin","rollingPin","rollingPin","trayShield","trayShield","trayShield","trayShield","proofDough","toastEm","frostedDonut"];
const RELICS = [
  {id:"whisk",icon:"🥄",name:"Lucky Whisk",text:"+1 HEAT on turn 1."},
  {id:"apron",icon:"👩‍🍳",name:"Padded Apron",text:"Start fights with 8 Block."},
  {id:"yeast",icon:"🧫",name:"Turbo Yeast",text:"Start fights with 2 PROOF."},
  {id:"ovenMitt",icon:"🧤",name:"Oven Mitt",text:"Heal 4 after each fight."},
  {id:"recipeBook",icon:"📖",name:"Grandma's Book",text:"Draw +1 card each turn."},
  {id:"tipJar",icon:"🫙",name:"Tip Jar",text:"+12 gold after each fight."},
  {id:"thermometer",icon:"🌡️",name:"Oven Thermometer",text:"TOAST burns +2 more."},
  {id:"cakeStand",icon:"🍰",name:"Cake Stand",text:"+12 Max HP, heal 12."}
];
function cardDef(id){ return CARDS[id]; }
function rewardPool(){ return Object.keys(CARDS).filter(id=>!STARTER_DECK.includes(id)); }
