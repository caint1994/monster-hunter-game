const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const engine=require("../balance/engine.cjs")();
const {stages,panel,measure,styles}=require("../balance/campaign.cjs");
const {csv,drops}=require("../balance/campaign-report.cjs");
const out=path.join(__dirname,"../balance/phase9f");
const team=level=>[1,5,15].map(i=>engine.build(i,level,21));
test("the ladders preserve all 400 levels, enemy types and squad sizes",()=>{
  for(let number=1;number<=400;number++){
    const level=Math.ceil(number/4);
    const b=engine.campaignSetup(team(level),{mode:"standard",number},902);
    assert.equal(b.enemy.level,level);
    assert.equal(b.standardNumber,number);
    assert.equal(b.rivalSquad,null);
    assert.equal(b.enemy.rarity,number%25?"Common":number>=300?"Epic":number>=100?"Rare":"Uncommon");
    const r=engine.campaignSetup(team(level),{mode:"rival",number},902);
    assert.equal(r.rivalNumber,number);
    assert.equal(r.rivalSquad.length,3);
    assert.ok(r.rivalSquad.every(m=>m.monster.level===level&&m.hp===m.maxHP));
    assert.equal(new Set(r.rivalSquad.map(m=>engine.profile(m.monster).types[0])).size,3);
  }
});
test("guardian placement, scaling cap, region and championship boss requirements",()=>{
  const start=(mode,number)=>engine.campaignSetup(team(10),{mode,number},81);
  for(let i=1;i<=100;i++){
    const b=start("tower",i);
    assert.equal(b.towerFloor,i);
    assert.equal(!!b.rivalSquad[2].boss,i%5===0);
  }
  const hp=n=>start("tower",n).rivalSquad.map(m=>m.hp);
  assert.deepEqual(hp(100),hp(105));
  for(const [mode,n] of [["region",1],["region",2],["region",3],["region",4],["championship",1]]){
    const b=start(mode,n);
    assert.equal(b.rivalSquad.length,4);
    assert.equal(b.rivalSquad[3].boss,true);
    assert.equal(b.rivalSquad[3].monster.level,25);
  }
});
test("the benchmark covers every scheduled policy and stage and reconciles outcomes",()=>{
  const rows=csv(out,"campaign");
  assert.equal(rows.length,1321*3);
  assert.equal(stages.length,1321);
  for(const [i,r] of rows.entries()){
    const s=stages[Math.floor(i/3)];
    for(const k of Object.keys(s))assert.equal(r[k],s[k]);
    assert.equal(r.style,styles[i%3]);
    assert.equal(r.trials,96);
    assert.equal(r.wins+r.draws+r.losses,r.trials);
    assert.ok(r.sweeps<=r.wins&&r.awaken<=r.reach&&r.reach<=r.trials);
    if(s.boss)assert.ok(r.reach>=r.wins);
    else assert.equal(r.reach,0);
  }
  for(const i of [0,17,2414,3629,3962])
    assert.deepEqual(measure(stages[Math.floor(i/3)],rows[i].style,panel(2)),rows[i]);
});
test("every flagged transition has new paired trials and the recovery control changes outcomes",()=>{
  const fresh=csv(out,"recheck"),controls=csv(out,"controls");
  for(const d of drops(csv(out,"campaign")))for(const style of styles){
    const r=fresh.filter(s=>s.mode===d.mode&&s.size===d.size&&s.style===style&&[d.number-1,d.number].includes(s.number));
    assert.equal(r.length,2);
    assert.ok(r.every(s=>s.trials===480));
  }
  assert.ok(controls.length>0);
  for(const r of controls){
    const original=fresh.find(s=>s.mode==="tower"&&s.number===r.number&&s.style===r.style);
    assert.equal(r.reach,original.reach);
    assert.equal(r.trials,original.trials);
    if(r.style==="tactical")assert.ok(original.wins>r.wins);
  }
});
