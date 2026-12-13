// map.js — branching dawn-market map; every road ends at the Sourdough Golem.
const NODE_ICON = {fight:"⚔️",elite:"👑",rest:"☕",shop:"🛒",event:"❓",boss:"🍞",start:"🏪"};
const NODE_LABEL = {fight:"FIGHT",elite:"ELITE 👑",rest:"REST ☕",shop:"SHOP",event:"EVENT",boss:"BOSS 🍞",start:"STALL"};
function buildMap(rand){
  const rows = [
    ["fight","fight","fight"],
    ["fight","event","shop"],
    ["elite","fight","rest"],
    ["fight","shop","fight"],
    ["rest","elite","event"],
    ["rest","shop","rest"],
    ["boss"]
  ];
  const nodes = [];
  rows.forEach((row,r)=>{
    row.forEach((type,c)=>{
      nodes.push({id:r+"-"+c,row:r,col:c,type,
        x: row.length===1?50:18+c*32, y:93-r*13.6, done:false, next:[]});
    });
  });
  nodes.forEach(n=>{
    if(n.row>=rows.length-1) return;
    const nextRow = nodes.filter(m=>m.row===n.row+1);
    nextRow.forEach(m=>{ if(Math.abs(m.col-n.col)<=1 || nextRow.length===1) n.next.push(m.id); });
    if(!n.next.length) n.next.push(nextRow[0].id);
  });
  return nodes;
}
function nodeById(map,id){ return map.find(n=>n.id===id); }
