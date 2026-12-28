const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const src=require("node:fs").readFileSync(require("node:path").join(__dirname,"../script.js"),"utf8");
function section(a,b){
  const i=src.indexOf(a),j=src.indexOf(b,i);
  assert.ok(i>=0&&j>i,a);
  return src.slice(i,j);
}
const code=[
 section("const gearNames=","let expansion="),
 section("function clearDonatedAssignments(","// V73"),
 section("function gearFor(","function battleKitPanel("),
 section("function expansionReward(","function uniqueDiscoveryCount("),
 section("const coreMoves=","function useCoreMove("),
 section("function rewardHash(","function barcodeClaimed("),
 "globalThis.catalogue=coreMoves;"
].join("\n");
function setup(){
 const a={barcode:"a",level:100},b={barcode:"b",level:1};
 const claims={A:{kind:"equipment",gear:"lens",tier:4},B:{kind:"equipment",gear:"scope",tier:2},C:{kind:"egg"}};
 const c={expansion:{claims,equipped:{a:"A",b:"B"},skins:{}},expansionKey:"test",expansionWritable:true,
   collection:[a,b],combatCondition:()=>null,monsterBusy:m=>m.busy,gameStorage:{setItem:(_,v)=>c.saved=v}};
 vm.runInNewContext(code,c);
 return {a,b,c};
}
const starter=["physical","slam","energy","breaker"],custom=["crash","wave","burst","rush"];
test("each level gate and all twelve choices validate",()=>{
 const {a,c}=setup();
 const moves=Object.keys(c.catalogue).filter(k=>k!=="jab");
 assert.equal(moves.length,12);
 for(const key of moves){
  const loadout=[key,...starter.filter(k=>k!==key).slice(0,3)];
  const level=c.catalogue[key].level;
  assert.equal(c.validMoves({...a,level},loadout),true);
  assert.equal(c.validMoves({...a,level:level-1},loadout),false);
 }
});
test("old saves default safely, custom moves survive reload, dismissal returns the item",()=>{
 const {a,b,c}=setup();
 assert.equal(c.equippedMoves(a).join(),starter.join());
 assert.ok(c.saveBattleKit(a,custom,"B"));
 c.expansion=JSON.parse(c.saved);
 assert.equal(c.equippedMoves(a).join(),custom.join());
 assert.equal(c.equippedMoves(b).join(),starter.join());
 assert.equal(c.expansion.equipped.b,undefined);
 assert.equal(c.expansion.equipped.a,"B");
 assert.ok(c.clearDonatedAssignments([a]));
 assert.equal(c.expansion.equipped.a,undefined);
 assert.equal(c.expansion.moves.a,undefined);
 assert.ok(c.expansion.claims.B);
});
test("invalid, duplicate and locked moves and unowned items cannot replace the current build",()=>{
 const {a,b,c}=setup();
 for(const moves of [[],custom,["jab",...starter.slice(1)],["bad",...starter.slice(1)],["slam",...starter.slice(1)]]){
   assert.equal(c.saveBattleKit(b,moves,""),false);
   c.expansion.moves={b:moves};
   assert.equal(c.equippedMoves(b).join(),starter.join());
 }
 for(const item of ["C","missing"])assert.equal(c.saveBattleKit(a,starter,item),false);
 b.busy=true;
 assert.equal(c.saveBattleKit(a,custom,"B"),false);
 assert.equal(c.saveBattleKit(b,starter,""),false);
 c.expansionWritable=false;
 assert.equal(c.saveBattleKit(a,custom,""),false);
 assert.equal(c.expansion.equipped.a,"A");
 assert.equal(c.saved,undefined);
});
test("both new items affect actual hit rolls and are available in scanned drops",()=>{
 const {a,b,c}=setup();
 assert.equal(c.moveAccuracy("slam",a),92);
 assert.equal(c.moveCrit("physical",b),11);
 assert.equal(c.rollCoreHit("physical",10,()=>.10,b).damage,15);
 assert.equal(c.rollCoreHit("physical",10,()=>.11,b).critical,false);
 assert.equal(c.rollCoreHit("slam",10,()=>.91,a).damage,10);
 assert.equal(c.rollCoreHit("slam",10,()=>.92,a).damage,0);
 assert.equal(c.rollCoreHit("slam",10,()=>.91,b).damage,0);
 const gear=new Set(Array.from({length:500},(_,i)=>c.expansionReward(String(1000000000000+i)).gear));
 assert.equal(gear.size,10);
 assert.ok(gear.has("scope")&&gear.has("lens"));
});
