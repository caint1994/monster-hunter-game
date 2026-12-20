import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../script.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
function extract(name){
  const start=source.indexOf("function "+name+"(");
  assert.ok(start>=0,"Missing production function "+name);
  const open=source.indexOf("{",start);
  let depth=0;
  for(let i=open;i<source.length;i++){
    if(source[i]==="{")depth++;
    if(source[i]==="}"&&!--depth)return source.slice(start,i+1);
  }
  throw Error("Unclosed function "+name);
}
const functions=["allowedReplayStages","selectedReplayStage","typeFactor","squadAttackTypes","squadCounterTypes","squadResistTypes","chooseBalancedSquad","nextCounterStage","counterSquadCandidates","quickBuildSquad","renderBattleAssessment"];
const actual=functions.map(extract).join("\n");
const ladderLimit=source.match(/const campaignLadderLimit=[^;]+;/)?.[0];
assert.ok(ladderLimit,"Missing production ladder limit");

function harness(options={}){
  const monsters=options.monsters||[
    {barcode:"a",name:"Blaze",level:30,rarity:"Common",type:"fire",role:"attacker",power:90},
    {barcode:"b",name:"Tide",level:30,rarity:"Rare",type:"water",role:"tank",power:80},
    {barcode:"c",name:"Spark",level:30,rarity:"Epic",type:"electric",role:"support",power:70},
    {barcode:"d",name:"Stone",level:30,rarity:"Common",type:"earth",role:"disruptor",power:60}
  ];
  const nodes=new Map();
  for(const id of ["quickSquadStatus","nextBattleReadiness","nextBattleStrengths","nextBattleRisks","nextBattleAdvice"])
    nodes.set(id,{textContent:""});
  if(options.replayStage!==undefined)nodes.set("ladderReplayStage",{value:String(options.replayStage)});
  const doc={getElementById:id=>nodes.get(id)||null};
  const context=vm.createContext({document:doc,Number,Math,Set,Map,String,
    getBattleType:m=>m.type,battleElements:m=>m.types||[m.type],getRole:m=>m.role,monsterStats:m=>({attack:m.power}),
    standardTypes:["fire","water","earth","electric"],equippedMoves:m=>m.keys||["physical","energy"],
    moveDefinition:(_m,key)=>({physical:{power:1,gain:20},energy:{power:1,cost:35,energy:true},breaker:{power:1,cost:55,pierce:true}})[key],
    moveElement:(m,energy)=>energy&&m.types?.[1]||m.type,
    onExpedition:m=>!!m.expedition,activeMonsters:()=>monsters.filter(m=>!m.reserved),
    pinnedMonsters:()=>new Set(options.pins||[]),
    battleTypeBeats:{water:["fire","earth"],fire:["leaf","frost"],earth:["electric","toxic"],electric:["water","wind"]},
    battleTypeNames:{fire:"Fire",water:"Water",earth:"Earth",electric:"Electric"},
    standardCleared:()=>options.standardCleared||0,rivalCleared:()=>options.rivalCleared||0,
    standardStage:n=>({number:n,level:30,type:"fire"}),
    rivalStage:n=>({level:30,types:["fire","earth","electric"]}),
    MAX_SQUAD_SIZE:3,renderBattleSelection:()=>{context.renderCount++},renderCount:0
  });
  vm.runInContext(`const PUBLIC_BETA_CONTENT_LIMITS=${Boolean(options.betaScope)};`+ladderLimit+`let selectedSquad=[];let pendingWildEncounter=null;let championshipSelected=false;let towerSelected=false;let selectedRegion=null;let rivalModeSelected=false;let developerPracticeSelected=false;`+actual,context);
  return {context,nodes,monsters,run:code=>vm.runInContext(code,context),
    squad:()=>vm.runInContext("selectedSquad.map(m=>m.barcode)",context),
    msg:()=>nodes.get("quickSquadStatus").textContent};
}

test("all quick-team buttons exist",()=>{
  for(const id of ["quickSquadStrongest","quickSquadBalanced","quickSquadPinned","quickSquadCounter","quickSquadClear","quickSquadFill"])
    assert.match(html,new RegExp('id="'+id+'"'));
});
test("strongest picks top stats, no save mutations",()=>{
  const h=harness();const before=JSON.stringify(h.monsters);
  h.run('quickBuildSquad("strongest")');
  assert.deepEqual(Array.from(h.squad()),["a","b","c"]);
  assert.equal(JSON.stringify(h.monsters),before);
});
test("balanced prefers different elements and roles",()=>{
  const h=harness({monsters:[
    {barcode:"a",level:30,rarity:"Common",type:"fire",role:"attacker",power:100},
    {barcode:"b",level:30,rarity:"Common",type:"fire",role:"attacker",power:99},
    {barcode:"c",level:30,rarity:"Common",type:"water",role:"tank",power:92},
    {barcode:"d",level:30,rarity:"Common",type:"electric",role:"support",power:90}
  ]});
  h.run('quickBuildSquad("balanced")');
  assert.deepEqual(Array.from(h.squad()),["a","c","d"]);
});
test("pinned uses only eligible favourites and respects one Mythical",()=>{
  const h=harness({pins:["b","c","d"]});
  h.monsters.find(m=>m.barcode==="c").expedition=true;
  h.run('quickBuildSquad("pinned")');
  assert.deepEqual(Array.from(h.squad()),["b","d"]);
  assert.match(h.msg(),/Pinned favourites/);
});
test("counter selection leads with a type effective against next standard foe",()=>{
  const h=harness();
  h.run('quickBuildSquad("counter")');
  assert.equal(h.squad()[0],"b");
  assert.match(h.msg(),/Counters for 1\/1/);
});
test("counter selection respects rival enemies and avoids two Mythicals",()=>{
  const h=harness({monsters:[
    {barcode:"a",level:50,rarity:"Mythical",type:"water",role:"tank",power:100},
    {barcode:"b",level:50,rarity:"Mythical",type:"fire",role:"attacker",power:95},
    {barcode:"c",level:45,rarity:"Rare",type:"water",role:"support",power:90},
    {barcode:"d",level:45,rarity:"Rare",type:"fire",role:"attacker",power:80}
  ]});
  h.run("rivalModeSelected=true;quickBuildSquad('counter')");
  assert.equal(h.squad().length,3);
  assert.ok(!(h.squad().includes("a")&&h.squad().includes("b")));
});
test("clear removes squad only and keeps the collection",()=>{
  const h=harness();h.run('quickBuildSquad("strongest")');
  const before=JSON.stringify(h.monsters);
  h.run('quickBuildSquad("clear")');
  assert.equal(h.squad().length,0);
  assert.equal(JSON.stringify(h.monsters),before);
});
test("assessment calculates coverage, vulnerabilities and warns about incomplete rival team",()=>{
  const h=harness();
  h.run("rivalModeSelected=true;selectedSquad=[{barcode:'a',name:'Blaze',level:20,type:'fire',role:'attacker'}];renderBattleAssessment(nextCounterStage())");
  assert.match(h.nodes.get("nextBattleReadiness").textContent,/Needs preparation|Mixed matchup/);
  assert.match(h.nodes.get("nextBattleRisks").textContent,/below opponent level/);
  assert.match(h.nodes.get("nextBattleRisks").textContent,/full three-member squad/);
  assert.match(h.nodes.get("nextBattleAdvice").textContent,/Add available members/);
});
test("assessment resets cleanly with no selected squad",()=>{
  const h=harness();h.run("renderBattleAssessment(nextCounterStage())");
  assert.match(h.nodes.get("nextBattleReadiness").textContent,/Select your squad/);
  assert.equal(h.nodes.get("nextBattleRisks").textContent,"");
});

test("developer practice suppresses ladder counter recommendations without altering the squad",()=>{
  const h=harness();h.run('quickBuildSquad("strongest")');
  const before=Array.from(h.squad());
  h.run("developerPracticeSelected=true");
  assert.equal(h.run("nextCounterStage()"),null);
  h.run('quickBuildSquad("counter")');
  assert.deepEqual(Array.from(h.squad()),before);
  h.run("developerPracticeSelected=false");
  assert.equal(h.run("nextCounterStage().number"),1);
  h.run('quickBuildSquad("counter")');
  assert.equal(h.squad()[0],"b");
});

test("counter squad and readiness use only equipped attack elements, not unused secondary types",()=>{
  const h=harness({monsters:[
    {barcode:"a",name:"Flame",level:30,rarity:"Common",type:"fire",types:["fire","water"],keys:["physical","breaker"],role:"attacker",power:100},
    {barcode:"b",name:"Tide",level:30,rarity:"Rare",type:"water",keys:["physical"],role:"tank",power:90},
    {barcode:"c",name:"Spark",level:30,rarity:"Common",type:"electric",role:"support",power:80}
  ]});
  const before=JSON.stringify(h.monsters);
  h.run('quickBuildSquad("counter")');
  assert.equal(h.squad()[0],"b");
  assert.equal(JSON.stringify(h.monsters),before);
  h.run("selectedSquad=[activeMonsters()[0]];renderBattleAssessment(nextCounterStage())");
  assert.match(h.nodes.get("nextBattleStrengths").textContent,/0\/1 enemy elements/);
  h.monsters[0].keys=["physical","energy"];
  h.run("renderBattleAssessment(nextCounterStage())");
  assert.match(h.nodes.get("nextBattleStrengths").textContent,/1\/1 enemy elements/);
});
test("a badly underlevelled counter is not promoted ahead of a battle-ready lead",()=>{
  const h=harness({monsters:[
    {barcode:"a",name:"Low Tide",level:5,rarity:"Common",type:"water",role:"tank",power:5},
    {barcode:"b",name:"Strong Blaze",level:35,rarity:"Rare",type:"fire",role:"attacker",power:100},
    {barcode:"c",name:"Strong Spark",level:30,rarity:"Common",type:"electric",role:"support",power:90},
    {barcode:"d",name:"Strong Stone",level:30,rarity:"Common",type:"earth",role:"disruptor",power:80}
  ]});
  h.run('quickBuildSquad("counter")');
  assert.notEqual(h.squad()[0],"a");
  const first=Array.from(h.squad());
  h.run('quickBuildSquad("counter")');
  assert.deepEqual(Array.from(h.squad()),first);
});


test("completed ladders use validated replay selection for counter recommendations",()=>{
  const h=harness({standardCleared:400,rivalCleared:400,replayStage:100});
  assert.equal(h.run("nextCounterStage().number"),100);
  h.run("rivalModeSelected=true");
  assert.equal(h.run("nextCounterStage().number"),100);
  h.nodes.get("ladderReplayStage").value="999";
  assert.equal(h.run("nextCounterStage().number"),400);
  const locked=harness({standardCleared:10,replayStage:100});
  assert.equal(locked.run("nextCounterStage().number"),11);
});

test("strongest calculates each eligible creature once, with unchanged tie-breaks",()=>{
  const h=harness({monsters:[
    {barcode:"z",name:"Z",level:31,rarity:"Common",power:90},
    {barcode:"a",name:"A",level:31,rarity:"Common",power:90},
    {barcode:"b",name:"B",level:30,rarity:"Common",power:90},
    {barcode:"c",name:"C",level:100,rarity:"Rare",power:100,expedition:true}
  ]});
  let calls=0;
  h.context.monsterStats=m=>{calls++;return {attack:m.power};};
  const before=JSON.stringify(h.monsters);
  h.run('quickBuildSquad("strongest")');
  assert.equal(calls,3);
  assert.deepEqual(Array.from(h.squad()),["a","z","b"]);
  assert.equal(JSON.stringify(h.monsters),before);
});

test("fill preserves manual lead and existing order, excludes reserved, expedition, and additional Mythical members",()=>{
  const h=harness({monsters:[
    {barcode:"a",name:"A",level:40,rarity:"Mythical",type:"fire",role:"attacker",power:80},
    {barcode:"b",name:"B",level:40,rarity:"Common",type:"water",role:"tank",power:70},
    {barcode:"c",name:"C",level:50,rarity:"Mythical",type:"electric",role:"support",power:120},
    {barcode:"d",name:"D",level:50,rarity:"Epic",type:"earth",role:"disruptor",power:100,reserved:true},
    {barcode:"e",name:"E",level:50,rarity:"Epic",type:"earth",role:"disruptor",power:100,expedition:true},
    {barcode:"f",name:"F",level:38,rarity:"Rare",type:"earth",role:"disruptor",power:60}
  ]});
  const before=JSON.stringify(h.monsters);
  h.run("selectedSquad=[activeMonsters()[1],activeMonsters()[0]];quickBuildSquad('fill')");
  assert.deepEqual(Array.from(h.squad()),["b","a","f"]);
  assert.match(h.msg(),/Filled 1 open slot/);
  h.run("quickBuildSquad('fill')");assert.deepEqual(Array.from(h.squad()),["b","a","f"]);
  assert.equal(JSON.stringify(h.monsters),before);
});
test("story trials do not advertise the unrelated next Standard Arena counter squad",()=>{
 const h=harness();h.run("var selectedStoryTrial=0");
 assert.equal(h.run("nextCounterStage()"),null);
 h.run("quickBuildSquad('counter')");assert.deepEqual(Array.from(h.squad()),[]);
});

test("exact dual-element readiness does not count cancelled single-element advantages",()=>{
 const h=harness();
 h.run("selectedSquad=[{barcode:'b',name:'Tide',level:30,type:'water',role:'tank'}];renderBattleAssessment({rival:false,level:30,types:['fire'],opponents:[{name:'Dual foe',types:['fire','electric']}]})");
 assert.match(h.nodes.get("nextBattleStrengths").textContent,/0\/1 opponents/);
 assert.match(h.nodes.get("nextBattleRisks").textContent,/lead is vulnerable/);
 assert.match(h.nodes.get("nextBattleReadiness").textContent,/Needs preparation/);
});

test("condition guide reports actions and effects without consuming or modifying the condition",()=>{
 const player={name:"Player"},enemy={name:"Enemy"};
 const condition={kind:"rooted",remaining:2,lastTurn:-1};
 const battle={player,enemy,playerHP:30,enemyHP:40,turn:3,conditions:new Map([[player,condition]])};
 const nodes=new Map(["battleConditionGuide","playerConditionDetail","enemyConditionDetail"].map(id=>[id,{hidden:true,textContent:""}]));
 const ctx=vm.createContext({currentBattle:battle,battleFinished:false,document:{getElementById:id=>nodes.get(id)}});
 vm.runInContext(["combatCondition","battleConditionDetail","renderBattleConditionGuide"].map(extract).join("\n"),ctx);
 ctx.renderBattleConditionGuide(battle);
 assert.match(nodes.get("playerConditionDetail").textContent,/rooted · 2 actions remaining · Cannot voluntarily switch/);
 assert.equal(condition.remaining,2);
 assert.equal(nodes.get("enemyConditionDetail").hidden,true);
 condition.remaining=0;condition.expiresOn=3;ctx.renderBattleConditionGuide(battle);
 assert.match(nodes.get("playerConditionDetail").textContent,/Ends after current action/);
 battle.turn=4;ctx.renderBattleConditionGuide(battle);
 assert.equal(nodes.get("battleConditionGuide").hidden,true);
 assert.equal(battle.conditions.get(player),condition);
});

test("beta counter selection respects capped replay stages without changing collection",()=>{
  const h=harness({betaScope:true,standardCleared:400,replayStage:400});
  const before=JSON.stringify(h.monsters);
  assert.equal(h.run("selectedReplayStage()"),50);
  h.run('quickBuildSquad("counter")');
  assert.equal(h.squad()[0],"b");
  assert.equal(JSON.stringify(h.monsters),before);
});
