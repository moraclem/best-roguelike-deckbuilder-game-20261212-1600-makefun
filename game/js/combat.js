// combat.js — run state, card play, enemy turns, rewards. No rendering here.
let seed = (Date.now() % 2147483647) || 12345;
function rand(){ seed = (seed*48271) % 2147483647; return seed/2147483647; }
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(rand()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function pick(a){ return a[Math.floor(rand()*a.length)]; }

const G = {screen:"title",hp:70,maxHp:70,gold:60,deck:[],relics:[],map:[],at:null,msg:"",log:""};
const C = {enemies:[],hand:[],drawPile:[],discard:[],heat:3,maxHeat:3,block:0,proof:0,turn:1,selected:-1,powers:[],nodeType:"fight"};

function newRun(){
  G.hp=70; G.maxHp=70; G.gold=60; G.deck=STARTER_DECK.slice(); G.relics=[];
  G.map=buildMap(rand); G.at=null; G.screen="map"; G.msg="Pick a stall to start the dawn rush!";
}
function hasRelic(id){ return G.relics.some(r=>r.id===id); }

function startCombat(enemyIds,nodeType){
  C.nodeType=nodeType; C.turn=1; C.block=hasRelic("apron")?8:0;
  C.proof=hasRelic("yeast")?2:0; C.powers=[]; C.selected=-1;
  const scale = 1 + (G.map.filter(n=>n.done).length)*0.06;
  C.enemies = enemyIds.map(id=>makeEnemy(id,scale));
  C.drawPile = shuffle(G.deck.slice()); C.discard=[]; C.hand=[];
  C.maxHeat=3; C.heat=3+(hasRelic("whisk")?1:0);
  drawCards(5+(hasRelic("recipeBook")?1:0));
  G.screen="combat"; G.msg="Play cards, then END TURN. Watch the intent badges!";
}
function drawCards(n){
  for(let i=0;i<n;i++){
    if(!C.drawPile.length){ C.drawPile=shuffle(C.discard); C.discard=[]; }
    if(C.drawPile.length && C.hand.length<10) C.hand.push(C.drawPile.pop());
  }
}
function damageEnemy(e,amount){
  let left=amount;
  if(e.block>0){ const absorbed=Math.min(e.block,left); e.block-=absorbed; left-=absorbed; }
  e.hp-=left; return left;
}
function aliveEnemies(){ return C.enemies.filter(e=>e.hp>0); }

function playCard(handIdx,target){
  const id=C.hand[handIdx], d=cardDef(id);
  if(!d || d.cost>C.heat) return false;
  const needsTarget = (d.dmg||d.toastPayoff||d.proofPayoff) && !d.all;
  if(needsTarget && (!target || target.hp<=0)) return false;
  C.heat-=d.cost; C.hand.splice(handIdx,1); C.selected=-1;
  if(d.block) C.block+=d.block;
  if(d.proof) C.proof+=d.proof;
  if(d.heat) C.heat+=d.heat;
  if(d.power) C.powers.push(d.power);
  const targets = d.all? aliveEnemies() : (target?[target]:[]);
  let dealt=0;
  targets.forEach(e=>{
    if(d.toast) e.toast+=d.toast;
    if(d.frost||d.weaken) e.frost+=(d.frost||d.weaken);
    let base=0;
    if(d.dmg) base=d.dmg + C.proof*2;
    if(d.toastPayoff) base=4 + e.toast*4 + C.proof*2;
    if(d.proofPayoff) base=6 + C.proof*5;
    const hits=d.hits||1;
    for(let h=0;h<hits;h++) dealt+=damageEnemy(e,base);
  });
  if(d.draw) drawCards(d.draw);
  if(!d.exhaust && !d.power) C.discard.push(id);
  G.log = d.name+" played"+(dealt? " — "+dealt+" damage!":"!");
  return true;
}

function endTurn(){
  C.discard.push(...C.hand); C.hand=[];
  // TOAST burns, then enemies act on their shown intent.
  C.enemies.forEach(e=>{
    if(e.hp>0 && e.toast>0){ damageEnemy(e, e.toast*3 + (hasRelic("thermometer")?2:0)); e.toast=Math.max(0,e.toast-1); }
  });
  let incoming=0;
  aliveEnemies().forEach(e=>{
    const m=intentOf(e);
    if(m.kind==="atk") incoming+=Math.max(0,m.n+e.str-e.frost*2);
    else if(m.kind==="def") e.block+=m.n;
    else if(m.kind==="buff") e.str+=m.n;
    e.moveIdx++; e.frost=Math.max(0,e.frost-1);
  });
  const through=Math.max(0,incoming-C.block);
  G.hp-=through; C.block=0;
  if(G.hp<=0){ G.hp=0; G.screen="lose"; return; }
  if(!aliveEnemies().length){ winCombat(); return; }
  C.turn++; C.heat=C.maxHeat; C.proof=Math.max(0,C.proof-1);
  if(C.powers.includes("starter")) C.proof+=1;
  if(C.powers.includes("crust")) C.block+=4;
  drawCards(5+(hasRelic("recipeBook")?1:0));
  G.log = "";
  G.msg = through>0 ? "Ouch! Took "+through+" damage. Your turn!" : "Blocked it all! Your turn.";
}
function winCombat(){
  if(C.nodeType==="boss"){ G.screen="win"; return; }
  G.gold += 18+Math.floor(rand()*14)+(hasRelic("tipJar")?12:0);
  if(hasRelic("ovenMitt")) G.hp=Math.min(G.maxHp,G.hp+4);
  G.reward = shuffle(rewardPool().slice()).slice(0,3);
  G.screen="reward";
}
function checkWinAfterCard(){
  if(G.screen==="combat" && !aliveEnemies().length) winCombat();
}
