const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const source=require("node:fs").readFileSync(require("node:path").join(__dirname,"../script.js"),"utf8");
function part(a,b){
  const i=source.indexOf(a),j=source.indexOf(b,i);
  assert.ok(i>=0&&j>i,a);
  return source.slice(i,j);
}
const c=vm.createContext({currentBattle:{},Math:Object.assign(Object.create(Math),{random:()=>0})});
vm.runInContext([
  part("const families = [","if (testMode)"),
  part("function getFamily(","function getStageName("),
  part("function monsterPersonality(","function createTypeIdentity("),
  part("function rewardHash(","function barcodeClaimed("),
  part("function individualPotential(","function monsterStats("),
  part("const moveConditions=","function conditionTurn("),
  part("function shiftStage(","function battleSpeed("),
  "globalThis.roster=families.flatMap(f=>f.forms.map(x=>({familyId:f.id,name:x.name})));"
].join("\n"),c);
const barcode=i=>String(1000000000000+i);
function withPassive(name,id){
  const species=c.roster.find(m=>m.name===name);
  for(let i=0;i<500;i++){
    const m={...species,barcode:barcode(i)};
    if(c.monsterPassive(m)?.id===id)return Object.freeze(m);
  }
  throw Error(name+" missing "+id);
}
test("52 species each have three reachable passives, one hidden and stable on reload",()=>{
  assert.equal(c.roster.length,52);
  for(const m of c.roster){
    const opts=c.passiveOptions(m);
    assert.equal(new Set(opts.map(o=>o.id)).size,3);
    assert.equal(opts.filter(o=>o.hidden).length,1);
    for(const option of opts){
      const found=withPassive(m.name,option.id);
      assert.equal(c.monsterPassive({...JSON.parse(JSON.stringify(found)),level:100,nickname:"New"}).id,option.id);
    }
  }
});
test("eight personalities modify different stats and preserve old rolls",()=>{
  const names=new Set();
  for(let i=0;i<500;i++){
    const m={barcode:barcode(i)},n=c.monsterPersonality(m);
    names.add(n.name);
    assert.equal(c.soloFactor(m,n.up),1.1);
    assert.equal(c.soloFactor(m,n.down),.9);
    assert.equal(c.monsterPersonality({...m,level:100}).name,n.name);
  }
  assert.equal(names.size,8);
  for(const code of ["GIFT-1","BREED-1-2","MYTHICAL-mythfire","EGG-1234567890123"])assert.ok(c.monsterPersonality({barcode:code}));
});
test("training raises potential floors and preserves every high roll",()=>{
  for(let i=0;i<100;i++){
    const m={barcode:barcode(i)};
    for(let points=0;points<=10;points++){
      m.statTraining={attack:points};
      const raw=c.discoveryHash(m.barcode+"|potential|attack")%9;
      assert.equal(c.individualPotential(m,"attack"),Math.max(raw,3+Math.floor(points/2)));
    }
  }
  assert.equal(c.individualPotential({barcode:"BATTLE OPPONENT"},"attack"),0);
});
test("Phoenix Blood requires full health and resets only with a new battle",()=>{
  const player=withPassive("Emberfang","phoenix");
  const b={player,playerHP:99,playerMaxHP:100};
  assert.equal(c.surviveHit(b,"player",120).damage,120);
  b.playerHP=100;
  assert.equal(c.surviveHit(b,"player",90).damage,90);
  assert.equal(c.surviveHit(b,"player",120).damage,99);
  b.player={};b.player=player;
  assert.equal(c.surviveHit(b,"player",100).damage,100);
  assert.equal(c.surviveHit({player,playerHP:100,playerMaxHP:100},"player",100).damage,99);
});
test("low HP boosts only elemental attacks and freeze immunity blocks the condition",()=>{
  const player=withPassive("Emberfang","blaze"),enemy=withPassive("Frosttitan","cold");
  const b=c.currentBattle={player,enemy,playerHP:30,playerMaxHP:100,enemyHP:50};
  const normal=c.soloDamageFactor(player,enemy,true,true,b);
  b.playerHP=29;
  assert.equal(c.soloDamageFactor(player,enemy,true,true,b),normal*1.3);
  assert.equal(c.soloDamageFactor(player,enemy,true,false,b),normal);
  b.player={familyId:"ice"};
  assert.match(c.inflictMoveCondition("player",5),/blocked freeze/);
  assert.equal(b.conditions,undefined);
});
test("entry effect fires once and knockout boosts respect the stage cap",()=>{
  const player=withPassive("Frosttitan","chill"),enemy=withPassive("Emberfang","hunt");
  const b=c.currentBattle={player,enemy};
  c.entryPassive(b,"player");c.entryPassive(b,"player");
  assert.equal(b.stages.get(enemy).speed,-1);
  for(let i=0;i<5;i++)c.knockoutBonus(enemy);
  assert.equal(b.stages.get(enemy).attack,3);
});
