// ui.js — renders every screen big and readable; mouse + keyboard input.
const app = document.getElementById("app");
function esc(s){ return String(s); }
function topBar(){
  return `<div class="awning"><h1>🥐 BATTLE BAKERY</h1><div class="topbar">
    <span class="pill hp">❤️ ${G.hp}/${G.maxHp}</span>
    <span class="pill gold">🪙 ${G.gold} gold</span>
    <span class="pill deck">🃏 Deck ${G.deck.length}</span>
    <span>${G.relics.map(r=>r.icon).join(" ")}</span></div></div>`;
}
function cardHtml(id,idx,extra){
  const d=cardDef(id), playable = !extra || d.cost<=C.heat;
  return `<div class="card ${d.cls} ${playable?"":"unplayable"} ${C.selected===idx?"selected":""}"
    ${extra||`onclick="clickCard(${idx})"`}>
    <div class="cost">${d.cost}</div><div class="icon">${d.icon}</div>
    <div class="name">${d.name}</div><div class="type">${d.type}</div>
    <div class="text">${d.text}</div></div>`;
}
function hpBar(hp,max){ const pct=Math.max(0,Math.round(hp/max*100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div><div class="hptext">❤️ ${hp} / ${max}</div></div>`; }

function render(){
  if(G.screen==="title") return renderTitle();
  if(G.screen==="map") return renderMap();
  if(G.screen==="combat") return renderCombat();
  if(G.screen==="reward") return renderReward();
  if(G.screen==="shop") return renderShop();
  if(G.screen==="rest") return renderRest();
  if(G.screen==="event") return renderEvent();
  if(G.screen==="win") return renderEnd(true);
  if(G.screen==="lose") return renderEnd(false);
}
function renderTitle(){
  app.innerHTML = topBar()+`<div class="screen">
    <div class="bigtitle">BATTLE BAKERY<br>Sourdough Siege</div>
    <p class="subtitle">Defend your dawn market stall! Stack <b>PROOF</b> 🍞, burn rivals with
    <b>TOAST</b> 🔥, chill them with <b>FROST</b> 🧊 — then topple the Sourdough Golem.</p>
    <p class="center"><button class="btn pink" onclick="startGame()">▶ START RUN</button></p>
    <p class="hint">Click cards (keys 1–5) • Click an enemy to target • SPACE = End Turn</p></div>`;
}
function startGame(){ sfx("play"); newRun(); render(); }

function renderMap(){
  const reach = G.at? nodeById(G.map,G.at).next : G.map.filter(n=>n.row===0).map(n=>n.id);
  let lines="";
  G.map.forEach(n=>n.next.forEach(id=>{ const m=nodeById(G.map,id);
    lines+=`<line x1="${n.x*12.36}" y1="${n.y*5.66}" x2="${m.x*12.36}" y2="${m.y*5.66}" stroke="#0e7c86" stroke-width="6" stroke-dasharray="13 9"/>`; }));
  app.innerHTML = topBar()+`<div class="screen">
    <div class="screenTitle" style="font-size:40px">🗺️ Dawn Market Map</div>
    <p class="msg">${G.msg} Every road ends at the 🍞 BOSS.</p>
    <div class="mapWrap"><svg width="1236" height="566" style="position:absolute;inset:0">${lines}</svg>
    ${G.map.map(n=>`<div class="node ${n.type} ${n.done?"done":""} ${reach.includes(n.id)?"reach":""}"
      style="left:${n.x}%;top:${n.y}%" ${reach.includes(n.id)?`onclick="enterNode('${n.id}')"`:""}>
      ${NODE_ICON[n.type]}<small>${NODE_LABEL[n.type]}</small></div>`).join("")}
    </div></div>`;
}
function enterNode(id){
  const n=nodeById(G.map,id); G.at=id; n.done=true; sfx("play");
  if(n.type==="fight") startCombat(pick(FIGHTS),"fight");
  else if(n.type==="elite") startCombat(pick(ELITES),"elite");
  else if(n.type==="boss") startCombat(["golem"],"boss");
  else if(n.type==="shop"){ G.shop=shuffle(rewardPool().slice()).slice(0,3); G.screen="shop"; }
  else if(n.type==="rest") G.screen="rest";
  else if(n.type==="event") G.screen="event";
  render();
}
function backToMap(msg){ G.screen="map"; G.msg=msg||"Choose your next stall!"; render(); }

function renderCombat(){
  const toastTotal=C.enemies.reduce((s,e)=>s+e.toast,0);
  const frostTotal=C.enemies.reduce((s,e)=>s+e.frost,0);
  app.innerHTML = topBar()+`
  <div class="comboRow">
    <span class="combo proof">🍞 PROOF ×${C.proof} <small>(attacks +${C.proof*2})</small></span>
    <span class="combo toast">🔥 TOAST ×${toastTotal} <small>(burns each turn)</small></span>
    <span class="combo frost">🧊 FROST ×${frostTotal} <small>(enemy ⚔ −${frostTotal*2})</small></span>
  </div>
  <div class="arena">
    <div class="hero"><div class="heroFace">👩‍🍳</div><div class="heroName">You, the Baker</div>
      ${hpBar(G.hp,G.maxHp)}<span class="blockBadge">🛡️ Block ${C.block}</span></div>
    <div class="enemies">${C.enemies.map((e,i)=> e.hp<=0?"":`
      <div class="enemy ${C.selected>=0?"targetable":""}" onclick="clickEnemy(${i})">
        <div class="intent ${intentOf(e).kind==="def"?"def":intentOf(e).kind==="buff"?"buff":""}">${intentText(e)}</div>
        <div class="enemyFace">${e.icon}</div><div class="enemyName">${e.name}</div>
        ${hpBar(e.hp,e.maxHp)}
        <div class="statusLine">${e.block?`🛡️ ${e.block} `:""}${e.toast?`🔥 TOAST ${e.toast} `:""}${e.frost?`🧊 FROST ${e.frost}`:""}</div>
      </div>`).join("")}</div>
  </div>
  <p class="msg">Turn ${C.turn} • ${C.selected>=0?"👉 Now click an enemy to target!":(G.log||G.msg)}</p>
  <div class="handRow">
    <div class="pile"><div class="pileBox">🃏<br>${C.drawPile.length}</div>DECK</div>
    <div class="heat"><div class="heatNum">🔥${C.heat}/${C.maxHeat}</div><div class="heatLab">OVEN HEAT</div></div>
    <div class="hand">${C.hand.map((id,i)=>cardHtml(id,i)).join("")}</div>
    <button class="btn pink endBtn" onclick="doEndTurn()">END<br>TURN ▶</button>
    <div class="pile"><div class="pileBox discard">🗑️<br>${C.discard.length}</div>DISCARD</div>
  </div>`;
}
function floater(text,x,y){
  const f=document.createElement("div"); f.className="floater"; f.textContent=text;
  f.style.left=x+"px"; f.style.top=y+"px";
  document.getElementById("floaters").appendChild(f); setTimeout(()=>f.remove(),1000);
}
function clickCard(i){
  const d=cardDef(C.hand[i]); if(!d||d.cost>C.heat){ sfx("hit"); return; }
  const needsTarget=(d.dmg||d.toastPayoff||d.proofPayoff)&&!d.all;
  if(needsTarget && aliveEnemies().length>1){ C.selected=i; sfx("play"); render(); return; }
  doPlay(i,aliveEnemies()[0]);
}
function clickEnemy(i){ if(C.selected>=0) doPlay(C.selected,C.enemies[i]); }
function doPlay(i,target){
  const before=target?target.hp:0;
  if(playCard(i,target)){ sfx("hit"); if(target) floater("-"+(before-target.hp),760,240); }
  checkWinAfterCard(); render();
}
function doEndTurn(){ sfx("block"); endTurn(); render(); }

function renderReward(){
  app.innerHTML=topBar()+`<div class="screen">
    <div class="screenTitle">🏆 Stall Saved! Pick 1 Card</div>
    <p class="msg">+gold earned • Your deck grows stronger every fight.</p>
    <div class="choices">${G.reward.map(id=>cardHtml(id,-1,`onclick="takeReward('${id}')"`)).join("")}</div>
    <p class="center" style="margin-top:26px"><button class="btn" onclick="backToMap()">Skip card ▶ Map</button></p></div>`;
}
function takeReward(id){ G.deck.push(id); sfx("coin"); maybeRelic(); backToMap("Added "+cardDef(id).name+"! Choose your next stall."); }
function maybeRelic(){
  if(C.nodeType==="elite"){
    const left=RELICS.filter(r=>!hasRelic(r.id));
    if(left.length){ const r=pick(left); G.relics.push(r);
      if(r.id==="cakeStand"){ G.maxHp+=12; G.hp+=12; } }
  }
}
function renderShop(){
  app.innerHTML=topBar()+`<div class="screen">
    <div class="screenTitle">🛒 Market Shop — 🪙 ${G.gold}</div>
    <div class="choices">${G.shop.map(id=>`<div class="shopItem">${cardHtml(id,-1,`onclick="buyCard('${id}')"`)}
      <div class="price">🪙 45</div></div>`).join("")}</div>
    <p class="center" style="margin-top:22px">
      <button class="btn pink" onclick="removeCard()">Remove a card (🪙 40)</button>
      <button class="btn" onclick="backToMap()">Leave ▶ Map</button></p></div>`;
}
function buyCard(id){ if(G.gold>=45){ G.gold-=45; G.deck.push(id); G.shop=G.shop.filter(x=>x!==id); sfx("coin"); } render(); }
function removeCard(){ if(G.gold>=40&&G.deck.length>5){ G.gold-=40; G.deck.splice(0,1); sfx("coin"); } render(); }
function renderRest(){
  app.innerHTML=topBar()+`<div class="screen">
    <div class="screenTitle">☕ Coffee Break</div>
    <p class="subtitle">Rest at the café stall before the next rush.</p>
    <p class="center"><button class="btn pink" onclick="restHeal()">❤️ Heal 22 HP</button>
    <button class="btn" onclick="restUpgrade()">⬆️ Upgrade: +1 Rolling Pin</button></p></div>`;
}
function restHeal(){ G.hp=Math.min(G.maxHp,G.hp+22); sfx("win"); backToMap("Rested and ready!"); }
function restUpgrade(){ G.deck.push("baguette"); sfx("win"); backToMap("Deck upgraded!"); }
function renderEvent(){
  app.innerHTML=topBar()+`<div class="screen">
    <div class="screenTitle">❓ A Mysterious Food Critic</div>
    <p class="subtitle">"One free taste… or your whole tip jar?"</p>
    <p class="center"><button class="btn pink" onclick="eventGift()">🎁 Take a random card</button>
    <button class="btn" onclick="eventGold()">🪙 Take 35 gold</button></p></div>`;
}
function eventGift(){ G.deck.push(pick(rewardPool())); backToMap("The critic approves!"); }
function eventGold(){ G.gold+=35; sfx("coin"); backToMap("Tip jar secured!"); }
function renderEnd(won){
  app.innerHTML=topBar()+`<div class="screen">
    <div class="bigtitle">${won?"🎉 MARKET SAVED!":"💀 STALL CLOSED"}</div>
    <p class="subtitle">${won?"The Sourdough Golem crumbles. Dawn customers cheer your name!":"The rivals take your corner. Tomorrow, you bake again."}</p>
    <p class="center"><button class="btn pink" onclick="startGame()">↻ NEW RUN</button></p></div>`;
}
document.addEventListener("keydown",e=>{
  if(G.screen==="title"&&(e.key==="Enter"||e.key===" ")){ startGame(); return; }
  if(G.screen!=="combat") return;
  if(e.key>="1"&&e.key<="9"){ const i=+e.key-1; if(i<C.hand.length) clickCard(i); }
  if(e.key===" "||e.key==="e"||e.key==="E"){ e.preventDefault(); doEndTurn(); }
});

// Deterministic showcase states for screenshots (?shot=cover|map|reward|boss).
function setupShot(name){
  seed=987654; newRun(); G.relics=[RELICS[0],RELICS[2]]; G.gold=87;
  if(name==="map"){
    G.map[0].done=true; G.map[3].done=true; G.at=G.map[3].id;
    G.msg="You beat the pigeons! Choose the next stall.";
  } else if(name==="reward"){
    G.hp=58; G.reward=["ovenBlast","risingLoaf","weddingCake"]; G.screen="reward";
  } else if(name==="boss"){
    startCombat(["golem"],"boss"); G.hp=64; C.block=12; C.proof=3; C.heat=3;
    C.enemies[0].hp=118; C.enemies[0].toast=4; C.enemies[0].frost=2;
    C.hand=["flambe","risingLoaf","pretzelGuard","burntEnds","sampleTray"];
    C.drawPile=STARTER_DECK.slice(0,9); C.discard=["rollingPin","trayShield","croissant"];
    G.msg="Final boss! Burn the Golem before its ⚔ 22 lands!";
  } else {
    startCombat(["rival","inspector"],"fight"); G.hp=54; C.block=9; C.proof=2; C.heat=3;
    C.enemies[0].hp=31; C.enemies[0].toast=3;
    C.enemies[1].hp=40; C.enemies[1].frost=2;
    C.hand=["risingLoaf","burntEnds","ovenBlast","pretzelGuard","frostedDonut"];
    C.drawPile=STARTER_DECK.slice(); C.discard=["rollingPin","trayShield","proofDough","toastEm"];
    C.turn=3; G.msg="PROOF boosts attacks, TOAST burns, FROST blunts ⚔!";
  }
}
const shotParam=new URLSearchParams(location.search).get("shot");
if(shotParam) setupShot(shotParam);
render();
