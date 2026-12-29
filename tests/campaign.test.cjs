const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const engine=require("../balance/engine.cjs")();
const {stages,panel,measure,styles}=require("../balance/campaign.cjs");
const {csv,drops}=require("../balance/campaign-report.cjs");
const out=path.join(__dirname,"../balance/phase9f1");
const team=level=>[1,5,15].map(i=>engine.build(i,level,21));
test("both 15-type ladders field all 63 ordinary species and no repeated squad members",()=>{
  const live=require("../balance/engine.cjs")(null,{fullRoster:true});
  const labels={fire:"Pyro",water:"Aqua",electric:"Thunder"};
  const ordinary=live.roster.filter(m=>!m.familyId.startsWith("myth")).map(m=>m.name).sort();
  assert.equal(ordinary.length,63);
  for(const mode of ["standard","rival"]){
    const seen=new Set(),leads=new Set();
    for(let number=1;number<=400;number++){
      const level=Math.ceil(number/4),players=[1,5,15].map(i=>live.build(i,level,21));
      const battle=live.campaignSetup(players,{mode,number},902);
      const squad=mode==="rival"?battle.rivalSquad.map(r=>r.monster):[battle.enemy];
      const types=mode==="rival"?live.rivalStage(number).types:[live.standardStage(number).type];
      leads.add(types[0]);
      assert.equal(squad.length,mode==="rival"?3:1);
      assert.equal(new Set(squad.map(m=>m.name)).size,squad.length,mode+" repeats a species at "+number);
      for(const [i,m] of squad.entries()){
        const key=types[i],label=labels[key]||key[0].toUpperCase()+key.slice(1);
        assert.equal(m.level,level);
        assert.ok(live.profile(m).types.includes(label),m.name+" must match "+label+" at "+mode+" "+number);
        seen.add(m.name);
      }
    }
    assert.equal(leads.size,15);
    assert.deepEqual([...seen].sort(),ordinary);
  }
});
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
      assert.equal(m.hp,Math.ceil(base*.82*(1+(number-1)*.045)*(number===1?.93:1)));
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
  const middle=hp(12)[i],checkpoint=hp(25)[i];
  assert.equal(middle.hp,Math.ceil(rival*(1+12*.0055)*(1+(1.02-1)*11/24)));
  assert.equal(checkpoint.hp,Math.ceil(rival*(1+25*.0055)*1.02*(i===2?1.15:1)));
  assert.equal(last[i].hp,Math.ceil(rival*(1.55*1.02)*(i===2?1.15:1)));
  assert.equal(last[i].monster.name,first[i].monster.name);
 }
 assert.deepEqual(hp(105).map(r=>r.hp),last.map(r=>r.hp));
});

for(const rechargeable of [false,true])test((rechargeable?"Rechargeable · ":"Single use · ")+"Phase 10E paired campaign screen preserves Standard outcomes and limits overall difficulty drift",()=>{
 const engine=require("../balance/engine.cjs")(rechargeable?undefined:"singleSurge");
 // Reference: production commit 3702df0c16ccc3f92825a793878a5bfc236a50b3.
 // This fixed, sampled screen supplements, not replaces, the full Phase 9H balance gate.
 const stages=[["standard",1,1,1],["standard",25,1,7],["standard",26,3,7],["standard",100,3,25],
  ["standard",200,1,50],["standard",400,3,100],["rival",4,3,1],["rival",100,3,25],
  ["rival",233,3,59],["rival",400,3,100],["tower",5,3,50],["tower",50,3,50],
  ["tower",100,3,50],["region",1,3,25],["region",2,3,25],["region",3,3,50],
  ["region",4,3,50],["championship",1,3,25],["championship",1,3,50]];
 // Same seeds with unlimited meter refills. Retain both sets of drift limits.
 const reference=rechargeable?{standard:{n:504,wins:383,turns:4399},rival:{n:336,wins:222,turns:8533},
  tower:{n:252,wins:129,turns:7289},region:{n:336,wins:198,turns:10288},
  championship:{n:168,wins:37,turns:5347}}:{standard:{n:504,wins:383,turns:4399},rival:{n:336,wins:225,turns:8810},
  tower:{n:252,wins:124,turns:7270},region:{n:336,wins:196,turns:10473},
  championship:{n:168,wins:30,turns:5284}};
 const groups={},seen=new Set();
 let standardHash=2166136261;
 for(const [offset,count] of [[0,12],[10000,16]])for(const [index,[mode,number,size,level]] of stages.entries()){
  const stage={mode,number,size,level};
  for(const style of ["beginner","tactical","competitive"])for(let pick=0;pick<count;pick++){
   const trial=offset+index*count+pick,lead=trial%48,ids=[lead,(lead+13+trial%7)%48,(lead+29+trial%5)%48];
   if(size===3&&trial%5===0)ids[2]=48+trial%4;
   const chosen=ids.slice(0,size);chosen.forEach(i=>seen.add(i));
   const seed=(Math.imul(trial+1,0x9e3779b1)+9061)>>>0;
   const result=engine.squadFight(chosen.map(i=>engine.build(i,level,trial*3+i)),null,style,seed,stage);
   assert.ok(result.turn>=1&&result.turn<=100);
   const g=groups[mode]??={n:0,wins:0,turns:0};
   g.n++;g.wins+=Number(result.winner==="player");g.turns+=result.turn;
   if(mode==="standard"&&offset===0)for(const c of JSON.stringify(result))
    standardHash=Math.imul(standardHash^c.charCodeAt(0),16777619)>>>0;
  }
 }
 assert.equal(seen.size,52);
 assert.equal(standardHash,3804308291,"Original 216 Standard battle records must match exactly");
 assert.deepEqual(groups.standard,reference.standard,"Both Standard panels retain their original wins and duration");
 for(const mode of ["rival","tower","region","championship"]){
  const g=groups[mode],r=reference[mode];
  assert.equal(g.n,r.n);
  assert.ok(Math.abs(g.wins-r.wins)/g.n<=.03,mode+" sampled win rate drift exceeds 3 percentage points");
  assert.ok(Math.abs(g.turns-r.turns)/g.n<=1,mode+" sampled mean duration drift exceeds one turn");
 }
});


test("First regional gauntlet gradually offsets high-level AI without changing later regions or bosses",()=>{
 for(const level of [10,25,35,50,100])for(const number of [1,2,3,4]){
  const b=engine.campaignSetup(team(level),{mode:"region",number},81);
  const relief=number===1?1-.07*Math.min(1,Math.max(0,(level-25)/25)):1;
  for(const member of b.rivalSquad.slice(0,3)){
   const role=engine.profile(member.monster).role;
   const base=Math.ceil(member.monster.stats.hp*(role==="tank"?1.15:role==="attacker"?.95:1));
   assert.equal(member.hp,Math.ceil(base*.82*(1+(number-1)*.045)*relief));
   assert.equal(member.hp,member.maxHP);
  }
  const boss=b.rivalSquad[3],role=engine.profile(boss.monster).role;
  const base=Math.ceil(boss.monster.stats.hp*(role==="tank"?1.15:role==="attacker"?.95:1));
  assert.equal(boss.maxHP,Math.ceil(base*(1.07+(number-1)*.035)));
  // Generated opponents retain the existing +/-2 level variance, 100 cap and boss floor of 25.
  const minLevel=Math.max(25,Math.min(100,level-2));
  const maxLevel=Math.max(25,Math.min(100,level+2));
  assert.ok(Number.isInteger(boss.monster.level)&&boss.monster.level>=minLevel&&boss.monster.level<=maxLevel,"Boss level must remain within its original scaling range");
 }
});

test("Level-50 first region beginner panel stays within the original Phase 9H encounter limit",()=>{
 const stage=stages.find(s=>s.mode==="region"&&s.number===1&&s.level===50);
 assert.ok(stage);
 const result=measure(stage,"beginner",panel(2));
 assert.equal(result.trials,96);
 // Historical reference: 42/96; the unchanged full gate allows at most a 15-point drop.
 assert.ok(100*(42-result.wins)/96<=15,"First region beginner wins: "+result.wins+"/96");
});


for(const rechargeable of [false,true])test((rechargeable?"Rechargeable · ":"Single use · ")+"Phase 10E.7 Tower screen keeps challenge stable while reducing repetitive enemy switching",()=>{
 const engine=require("../balance/engine.cjs")(rechargeable?undefined:"singleSurge");
 // Independent fixed panel, production Phase 10E commit e8262e3: 500 wins,
 // 28,478 turns and 1,173 voluntary enemy switches in 1,008 battles.
 let repeated=0;
 const picks=panel(1,20000),result={n:0,wins:0,turns:0,switches:0};
 for(const number of [1,5,10,25,50,75,100])for(const style of styles)for(const {ids,trial,seed} of picks){
  const team=ids.map(i=>engine.build(i,50,trial*3+i));
  const r=engine.squadFight(team,null,style,seed,{mode:"tower",number,size:3,level:50});
  if(r.surges>1)repeated++;
  assert.ok(r.rivalSwitches<=3);
  result.n++;result.wins+=Number(r.winner==="player");result.turns+=r.turn;result.switches+=r.rivalSwitches;
 }
 assert.equal(repeated>0,rechargeable);
 assert.equal(result.n,1008);
 assert.ok(Math.abs(result.wins-(rechargeable?547:500))/result.n<=.03,"Tower win rate drift: "+JSON.stringify(result));
 assert.ok(Math.abs(result.turns-(rechargeable?28702:28478))/result.n<=1,"Tower duration drift: "+JSON.stringify(result));
 assert.ok(result.switches<=1173*.75,"Enemy switches must decline at least 25%: "+JSON.stringify(result));
});


test("Opening Tower floors retain the original per-stage and beginner block difficulty limits",()=>{
 const reference=csv(require("node:path").join(__dirname,"../balance/phase9h"),"campaign");
 const opening=reference.filter(r=>r.mode==="tower"&&r.number<=25);
 assert.equal(opening.length,75);
 const picks=panel(2),groups={};
 for(const old of opening){
  const stage=stages.find(s=>s.mode==="tower"&&s.number===old.number);
  const now=measure(stage,old.style,picks);
  assert.equal(now.trials,old.trials);
  assert.ok((old.wins-now.wins)/now.trials<=.15,"Tower encounter difficulty: "+old.number+"/"+old.style);
  const g=groups[old.style]??={n:0,wins:0,old:0};
  g.n+=now.trials;g.wins+=now.wins;g.old+=old.wins;
 }
 for(const style of styles){
  const g=groups[style];assert.equal(g.n,2400);
  assert.ok((g.old-g.wins)/g.n<=.05,"Opening Tower block difficulty: "+style+" "+JSON.stringify(g));
 }
});
