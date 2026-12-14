const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const engine=require("../balance/engine.cjs")();
const {stages,panel,measure,styles}=require("../balance/campaign.cjs");
const {csv,drops}=require("../balance/campaign-report.cjs");
const out=path.join(__dirname,"../balance/phase9f1");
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
    const scheduled=engine.rivalStage(number).types;
    assert.equal(new Set(scheduled).size,3);
    const labels={fire:"Pyro",water:"Aqua",earth:"Earth",electric:"Thunder",
      frost:"Frost",leaf:"Leaf",shadow:"Shadow",light:"Light",wind:"Wind",
      toxic:"Toxic",metal:"Metal",psychic:"Psychic",undead:"Undead"};
    r.rivalSquad.forEach((m,i)=>assert.ok(engine.profile(m.monster).types.includes(labels[scheduled[i]]),
      "Rival slot "+i+" must represent "+scheduled[i]));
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
  const rows=csv(path.join(__dirname,"../balance/phase9h"),"campaign");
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
  for(const i of [0,17,2414,3629,3962]){
    const stage=stages[Math.floor(i/3)],style=rows[i].style;
    const first=measure(stage,style,panel(2)),second=measure(stage,style,panel(2));
    assert.deepEqual(first,second,"benchmark must be deterministic");
    assert.equal(first.trials,96);
    assert.equal(first.wins+first.draws+first.losses,first.trials);
    for(const key of Object.keys(stage))assert.equal(first[key],stage[key]);
    assert.equal(first.style,style);
  }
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
test("both ladders use all 48 ordinary species with repeatable lineups",()=>{
  const ordinary=engine.roster.filter(m=>!m.familyId.startsWith("myth")).map(m=>m.name).sort();
  for(const mode of ["standard","rival"]){
    const seen=new Set();
    for(let number=1;number<=400;number++){
      function lineup(seed){
        const b=engine.campaignSetup(team(Math.ceil(number/4)),{mode,number},seed);
        return (b.rivalSquad||[{monster:b.enemy}]).map(m=>m.monster.name);
      }
      const names=lineup(37);
      assert.deepEqual(names,lineup(956));
      names.forEach(n=>seen.add(n));
    }
    assert.deepEqual([...seen].sort(),ordinary);
  }
});
test("Standard keeps one enemy and only eases the first 25 solo battles",()=>{
  for(const number of [1,12,13,24,25,26,100,400]){
    const start=size=>engine.campaignSetup(team(Math.ceil(number/4)).slice(0,size),{mode:"standard",number},71);
    const solo=start(1),duo=start(2),full=start(3);
    assert.equal(solo.enemy.name,full.enemy.name);
    assert.equal(duo.enemyHP,full.enemyHP);
    assert.equal(full.rivalSquad,null);
    if(number<=25)assert.ok(solo.enemyHP<full.enemyHP);
    else assert.equal(solo.enemyHP,full.enemyHP);
  }
});
test("region health uses final species and Tower recovery leaves defeated allies down",()=>{
  const fs=require("node:fs"),vm=require("node:vm");
  const src=fs.readFileSync(require.resolve("../script.js"),"utf8");
  const recovery=vm.runInNewContext("("+src.slice(src.indexOf("function guardianRecovery("),src.indexOf("// Rival trainer rosters")).trim()+")");
  for(const towerFloor of [0,25]){
    const b={towerFloor,activeSquadIndex:1,squad:[0,20,99].map(hp=>({hp,maxHP:100}))};
    recovery(b);
    assert.deepEqual(b.squad.map(m=>m.hp),towerFloor?[0,30,100]:[65,85,100]);
    assert.equal(b.playerHP,b.squad[1].hp);
  }
  for(let number=1;number<=4;number++)for(let seed=1;seed<=20;seed++){
    const b=engine.campaignSetup(team(50),{mode:"region",number},seed);
    for(const m of b.rivalSquad.slice(0,3)){
      const base=Math.ceil(m.monster.stats.hp*(engine.profile(m.monster).role==="tank"?1.15:engine.profile(m.monster).role==="attacker"?.95:1));
      assert.equal(m.hp,Math.ceil(base*.82*(1+(number-1)*.045)));
    }
  }
});

test("combined role and type HP bonus caps at 7%, individual bonuses stay at 5%",()=>{
  for(const [ids,factor] of [[[0,3,9],1.07],[[0,6,12],1.05],[[0,1,2],1]]){
    const members=ids.map(i=>engine.build(i,50,7));
    const setup=team=>engine.campaignSetup(team,{mode:"standard",number:200},81).squad;
    const trio=setup(members);
    members.forEach((m,i)=>assert.equal(trio[i].maxHP,Math.ceil(setup([m])[0].maxHP*factor)));
  }
});

test("rival 233 receives targeted HP relief without changing levels or lineup",()=>{
 const fs=require("node:fs"),src=fs.readFileSync(require.resolve("../script.js"),"utf8");
 assert.match(src,/const encounterRelief=number===277\?\.80:number===233\?\.90:1;/);
 const b=engine.campaignSetup(team(59),{mode:"rival",number:233},902);
 const hpScale=.92*.90*(.82+.30*(233-25)/375);
 for(const r of b.rivalSquad){
  const role=engine.profile(r.monster).role;
  const hp=Math.ceil(r.monster.stats.hp*(role==="tank"?1.15:role==="attacker"?.95:1));
  assert.equal(r.hp,Math.ceil(hp*hpScale));
  assert.equal(r.monster.level,59);
 }
});
test("Tower HP scaling stays monotonic and capped while offsetting specialty AI",()=>{
 const setup=n=>engine.campaignSetup(team(50),{mode:"tower",number:n},81);
 const hp=n=>setup(n).rivalSquad;
 const first=hp(1),last=hp(100);
 // The same seed and team produce the same underlying monster roster.
 for(let i=0;i<3;i++){
  const base=Math.ceil(first[i].monster.stats.hp*(engine.profile(first[i].monster).role==="tank"?1.15:engine.profile(first[i].monster).role==="attacker"?.95:1));
  // Tower uses the previously rounded rival HP as its starting point.
  const rival=Math.ceil(base*.82);
  assert.equal(first[i].hp,Math.ceil(rival*1.0055));
  assert.equal(last[i].hp,Math.ceil(rival*1.55*(i===2?1.15:1)));
  assert.equal(last[i].monster.name,first[i].monster.name);
 }
 assert.deepEqual(hp(105).map(r=>r.hp),last.map(r=>r.hp));
});
