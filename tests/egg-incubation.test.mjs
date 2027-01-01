import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import vm from "node:vm";
import {cloudTransport,snapshot} from "../cloud-save.mjs";

const read=path=>readFileSync(new URL(path,import.meta.url),"utf8");
const smoke=read("battle-smoke.test.cjs");
const fixture=smoke.slice(smoke.indexOf("function createGame("),smoke.indexOf("async function startGame("))
  .replace("const mock = {","const mock = {Date:options.clock,");
// Start hidden so each test can attach its account reader before the first visible refresh.
// Keep actual storage, receipt, discovery, research, expedition, hatch and recovery logic.
const script=read("../script.js").replace("recoveryReady=true;",`
  document.hidden=true;
  window.eggs={
    refresh:refreshIncubation, progress:eggProgress, today:()=>currentEggDay(scanDay()),
    hatch:hatchEgg, record:recordEggScan, qualifies:repeatDay, valid:validIncubation,
    discoveries:uniqueDiscoveryCount, expedition:expeditionProgressSummary, research:researchMetrics,
    save:saveExpansion, account:reader=>{readIncubationDays=reader;},
    wild:mode=>{secureWildMode=mode;secureWild=mode?{view:()=>({encounter:mode==="active"?{}:null})}:null;},
    restoring:value=>{restoringFullSave=value;}
  };
  recoveryReady=true;`);
const createGame=vm.runInNewContext(fixture+"\ncreateGame",{script,assert,vm,URLSearchParams,queueMicrotask});
const expansionKey="monsterDiscoveryExpansion",code="0299770000512",mystery="EGG-"+code,breed="BREED-1700000000000-1";
const products=["5901234123457","4006381333931","0036000291452","9900000000011"];
const d1="2026-12-31",d2="2027-01-01",d3="2027-01-02",d4="2027-01-03";
const repeated=day=>({day,repeats:products.slice(0,3),newProduct:false});
const response=(qualified=[d3],day=d4)=>({day,repeats:[],newProduct:false,qualified});
function oldSave(baseline=1){
  return {
    claims:{[code]:{kind:"egg",baseline}},equipped:{},eggs:{},skins:{},
    breeding:{id:breed,family:"fire",baseline,rarity:"Rare",attack:18,defence:22,geneticTrait:"Gifted"},
    expedition:{route:0,barcode:products[0],baseline:21},research:["0:0"]
  };
}
function game({expansion=oldSave(),day=d4,storage,account=null}={}){
  let now=Date.parse(day+"T12:00:00Z");
  class Clock extends Date {
    constructor(...args){super(...(args.length?args:[now]));}
    static now(){return now;}
  }
  // One owned monster, a Mystery Egg and 23 other barcodes give 25 discoveries.
  const ledger=products.slice(1,3).concat(Array.from({length:21},(_,i)=>String(9100000000000+i)));
  const owned={barcode:products[0],familyId:"fire",level:9,xp:4,attack:26,defence:18,rarity:"Common"};
  const app=createGame(storage?null:JSON.stringify([owned]),"",null,null,null,storage?null:JSON.stringify(ledger),
    null,null,null,{clock:Clock,...(storage?{savedStorage:storage}:{expansion})});
  const eggs=app.browserWindow.eggs;
  if(account){eggs.account(account);eggs.wild("enabled");}
  app.doc.hidden=false;
  return Object.assign(app,{
    eggs, advance:ms=>{now+=ms;}, saved:()=>JSON.parse(app.storage.get(expansionKey)),
    roster:()=>JSON.parse(app.storage.get("monsterCollection")),
    points:()=>Object.fromEntries(eggs.progress().active.map(({id,done})=>[id,done]))
  });
}

test("three distinct accepted repeats qualify once and a discovery at any time cancels that day",()=>{
  const {eggs}=game();
  const add=(state,code,known=true)=>eggs.record(state,d3,code,known);
  let state;
  for(const product of [products[0],products[0],products[1]])state=add(state,product);
  assert.equal(eggs.qualifies(state),false);
  state=add(state,products[2]);
  assert.equal(eggs.qualifies(state),true);
  assert.deepEqual([...add(state,products[3]).repeats],products.slice(0,3));
  for(const position of [0,1,2,3]){
    let mixed;
    for(let i=0;i<4;i++)mixed=add(mixed,products[i],i!==position);
    assert.equal(mixed.newProduct,true);
    assert.equal(eggs.qualifies(mixed),false);
    assert.deepEqual(structuredClone(eggs.record(mixed,d4,products[0],true)),{day:d4,repeats:[products[0]],newProduct:false});
  }
});

test("legacy eggs retain every discovery and their original draw through midnight, reload and hatch",async()=>{
  const expansion={...oldSave(),eggDay:repeated(d3)};
  const app=game({expansion,day:d3});
  const before=structuredClone({expedition:app.eggs.expedition(),research:app.eggs.research()});
  assert.equal(before.expedition.remaining,1);
  assert.equal(before.research.scans,25);
  await app.eggs.refresh();
  assert.deepEqual(app.points(),{[mystery]:24,[breed]:24});
  assert.equal(app.saved().eggCredits,undefined);
  app.advance(12*3600000);
  await app.eggs.refresh();
  await app.eggs.refresh();
  assert.equal(app.eggs.progress().ready,2);
  assert.deepEqual(app.saved(),{...expansion,eggCredits:{[mystery]:{points:1,last:d3},[breed]:{points:1,last:d3}}});
  assert.deepEqual(structuredClone({expedition:app.eggs.expedition(),research:app.eggs.research()}),before);
  const reopened=game({storage:app.storage});
  await reopened.eggs.refresh();
  assert.equal(reopened.eggs.progress().ready,2);
  const entries=reopened.eggs.progress().active;
  reopened.localStorage.failWrites=true;
  const status={};
  reopened.eggs.hatch(entries[0],status);
  assert.match(status.textContent,/save/i);
  assert.equal(reopened.eggs.progress().ready,2);
  reopened.localStorage.failWrites=false;
  for(const entry of entries){
    reopened.eggs.hatch(entry,{});
    reopened.eggs.hatch(entry,{});
  }
  const roster=reopened.roster();
  assert.equal(roster.length,3);
  const found=roster.find(m=>m.barcode===mystery),child=roster.find(m=>m.barcode===breed);
  assert.deepEqual([found.name,found.rarity],["Riptalon","Epic"]);
  assert.deepEqual([child.familyId,child.rarity,child.attack,child.defence,child.geneticTrait],["fire","Rare",18,22,"Gifted"]);
  const after=game({storage:reopened.storage,day:"2027-01-10"});
  await after.eggs.refresh();
  assert.equal(after.eggs.progress().active.length,0);
  assert.equal(after.eggs.discoveries(),25);
});

test("only the closed guest day pays, even after a long break or clock rollback",async()=>{
  for(const state of [undefined,{...repeated(d3),newProduct:true},{...repeated(d3),repeats:products.slice(0,2)},repeated(d4),repeated("2027-01-04")]){
    const app=game({expansion:{...oldSave(25),eggDay:state},day:d4});
    await app.eggs.refresh();
    assert.equal(app.saved().eggCredits,undefined);
  }
  const app=game({expansion:{...oldSave(25),eggDay:repeated(d1)},day:d4});
  await app.eggs.refresh();
  assert.deepEqual(app.points(),{[mystery]:1,[breed]:1});
  const restored=game({storage:app.storage,day:d2});
  await restored.eggs.refresh();
  assert.deepEqual(restored.saved(),app.saved());
});

test("account history honours each creation date, caps at 25, and ignores replays and pre-creation credits",async()=>{
  const expansion=oldSave(25);
  expansion.claims[code].incubatingSince=d2;
  expansion.breeding.incubatingSince=d3;
  expansion.eggCredits={[breed]:{points:7,last:d1}};
  const account=async()=>response([d3,d1,d2,d3]);
  const app=game({expansion,account});
  assert.deepEqual(app.points(),{[mystery]:0,[breed]:0});
  await app.eggs.refresh();
  assert.deepEqual(app.saved().eggCredits,{[mystery]:{points:2,last:d3},[breed]:{points:1,last:d3}});
  const copy=snapshot(app.localStorage);
  const restored=game({storage:new Map(Object.entries(copy.data).filter(([,v])=>v!==null)),account});
  await restored.eggs.refresh();
  assert.deepEqual(restored.saved(),app.saved());
  const longHistory=Array.from({length:25},(_,i)=>"2027-01-"+String(i+3).padStart(2,"0"));
  const later=game({storage:restored.storage,day:"2027-01-28",account:async()=>response(longHistory,"2027-01-28")});
  await later.eggs.refresh();
  assert.deepEqual(later.points(),{[mystery]:25,[breed]:25});
  assert.deepEqual(later.saved().eggCredits,{[mystery]:{points:25,last:"2027-01-27"},[breed]:{points:25,last:"2027-01-27"}});
});

test("a delayed account reply preserves today's loot, combines pending repeats, and never pays an egg created later",async()=>{
  const deferred=Promise.withResolvers();
  let requests=0;
  const app=game({expansion:oldSave(25),account:()=>{requests++;return deferred.promise;}});
  const first=app.eggs.refresh(),second=app.eggs.refresh();
  assert.equal(requests,1);
  const local=app.saved(),newCode=products[3];
  local.eggDay={day:d4,repeats:products.slice(0,2),newProduct:true};
  local.claims[newCode]={kind:"egg",baseline:26,incubatingSince:d4};
  assert.equal(app.eggs.save(local),true);
  deferred.resolve({...response(),repeats:products.slice(1,3)});
  await Promise.all([first,second]);
  await app.eggs.refresh();
  assert.equal(requests,1);
  assert.deepEqual(app.saved().claims,local.claims);
  assert.deepEqual(app.points(),{[mystery]:2,[breed]:2,["EGG-"+newCode]:0});
  assert.deepEqual(structuredClone(app.eggs.today()),{...repeated(d4),newProduct:true});
});

test("account refresh waits for visibility, save recovery and secure battle ownership",async()=>{
  let calls=0;
  const app=game({account:async()=>{calls++;return response();}});
  app.doc.hidden=true;
  await app.eggs.refresh();
  app.doc.hidden=false;
  app.eggs.restoring(true);
  await app.eggs.refresh();
  app.eggs.restoring(false);
  for(const mode of ["unknown","active"]){
    app.eggs.wild(mode);
    await app.eggs.refresh();
  }
  assert.equal(calls,0);
  app.eggs.wild("enabled");
  await app.eggs.refresh();
  assert.equal(calls,1);
  assert.equal(app.eggs.progress().ready,2);
  const none=game({account:async()=>{calls++;return response();},expansion:{...oldSave(),claims:{},breeding:null}});
  await none.eggs.refresh();
  assert.equal(calls,1);
});

test("a response arriving after sign-out, account switch, midnight or a newly locked save is discarded",async()=>{
  for(const change of [
    app=>app.eggs.account(null),
    app=>app.eggs.account(async()=>response()),
    app=>app.advance(86400000),
    app=>app.eggs.wild("active"),
    app=>app.eggs.wild("unknown"),
    app=>app.eggs.restoring(true),
    app=>app.storage.set("monsterHunterEconomy","8")
  ]){
    const pending=Promise.withResolvers();
    let reads=0;
    const app=game({account:()=>{reads++;return pending.promise;},expansion:{...oldSave(),eggDay:repeated(d3)}});
    const work=app.eggs.refresh();
    assert.equal(reads,1);
    change(app);
    pending.resolve(response());
    await work;
    assert.equal(app.saved().eggCredits,undefined);
    assert.equal(app.eggs.progress().ready,0);
  }
  const signedOut=game({account:async()=>response(),expansion:{...oldSave(),eggDay:repeated(d3)}});
  signedOut.eggs.account(null);
  await signedOut.eggs.refresh();
  assert.equal(signedOut.saved().eggCredits,undefined);
});

test("auth and RPC errors never fall back to local account repeats, and a verified retry uses a fresh token",async()=>{
  let session=null,user=null,error=null;
  const bound=[],requests=[],verified=[];
  const transport=cloudTransport({auth:{
    getSession:async()=>({data:{session}}),
    getUser:async token=>{verified.push(token);return {data:{user}};}
  }},token=>{
    bound.push(token);
    return {rpc:async(name,args)=>{requests.push([name,args]);return {data:response(),error};}};
  });
  const account=()=>transport.incubationDays("player");
  await assert.rejects(account(),/Verified account required/);
  session={access_token:"wrong-account"};
  user={id:"other",email_confirmed_at:d1};
  await assert.rejects(account(),/Verified account required/);
  user={id:"player",email_confirmed_at:null};
  await assert.rejects(account(),/Verified account required/);
  assert.deepEqual(requests,[]);
  user.email_confirmed_at=d1;
  session={access_token:"first"};
  error=Error("RPC unavailable");
  const app=game({account,expansion:{...oldSave(),eggDay:repeated(d3)}});
  await app.eggs.refresh();
  await app.eggs.refresh();
  assert.deepEqual(bound,["first"]);
  assert.equal(app.saved().eggCredits,undefined);
  session={access_token:"refreshed"};
  error=null;
  app.advance(60001);
  await app.eggs.refresh();
  assert.deepEqual(bound,["first","refreshed"]);
  assert.deepEqual(verified,["wrong-account","wrong-account","first","refreshed"]);
  assert.deepEqual(requests,[["scanborn_incubation_days",{}],["scanborn_incubation_days",{}]]);
  assert.equal(app.eggs.progress().ready,2);
});

test("malformed or unclosed account history never grants a point or blocks a corrected reply",async()=>{
  let result;
  const app=game({account:async()=>result,expansion:{...oldSave(),eggDay:repeated(d3)}});
  for(result of [
    null,response([d3],d3),response([d3,d4]),response(["2027-01-04"]),response(["2026-02-29"]),
    response(Array(26).fill(d3)),response("bad"),{...response(),repeats:[products[0],products[0]]},
    {...response(),repeats:["5901234123456"]},{...response(),newProduct:"false"}
  ]){
    await app.eggs.refresh();
    assert.equal(app.saved().eggCredits,undefined);
    app.advance(60001);
  }
  result=response([]);
  await app.eggs.refresh();
  assert.equal(app.saved().eggCredits,undefined);
  app.advance(86400000);
  result=response([d4],"2027-01-04");
  await app.eggs.refresh();
  assert.equal(app.eggs.progress().ready,2);
});

for(const mode of ["guest","account"]){
  test(mode+" storage failures preserve old progress and a successful retry survives reload exactly once",async()=>{
    const account=mode==="guest"?null:async()=>response();
    const expansion={...oldSave(10),eggDay:repeated(d3),eggCredits:{[breed]:{points:4,last:d2}}};
    const app=game({account,expansion});
    app.localStorage.failWrites=true;
    await app.eggs.refresh();
    assert.deepEqual(app.saved(),expansion);
    assert.deepEqual(app.points(),{[mystery]:15,[breed]:19});
    app.localStorage.failWrites=false;
    app.advance(60001);
    await app.eggs.refresh();
    assert.deepEqual(app.points(),{[mystery]:16,[breed]:20});
    const again=game({account,storage:app.storage});
    await again.eggs.refresh();
    assert.deepEqual(again.saved(),app.saved());
    assert.equal(again.writes.filter(k=>k===expansionKey).length,0);
  });
  test(mode+" stale tabs cannot change the newer save or hatch a stale entry",async()=>{
    const expansion={...oldSave(),eggDay:repeated(d3)};
    expansion.breeding.baseline=0;
    let requests=0;
    const account=mode==="guest"?null:async()=>{requests++;return response();};
    const app=game({account,expansion});
    const entry=app.eggs.progress().active.find(e=>e.id===breed);
    assert.equal(entry.done,25);
    assert.equal(app.points()[mystery],24);
    const newer={...oldSave(25),eggDay:repeated(d4)};
    app.storage.set(expansionKey,JSON.stringify(newer));
    await app.eggs.refresh();
    assert.equal(requests,0);
    assert.equal(app.points()[mystery],24);
    const status={};
    app.eggs.hatch(entry,status);
    assert.match(status.textContent,/reload/i);
    assert.deepEqual(app.saved(),newer);
    assert.equal(app.roster().length,1);
  });
}

test("old snapshots remain valid while broken incubation dates, amounts and egg identifiers are rejected",()=>{
  const {eggs}=game();
  assert.equal(eggs.valid(oldSave()),true);
  for(const corrupt of [
    {eggDay:repeated("2027-02-29")},
    {eggCredits:[]},
    {eggCredits:{unknown:{points:1,last:d1}}},
    {eggCredits:{[breed]:{points:1,last:"not a date"}}},
    ...[0,1.5,-1,26,"1"].map(points=>({eggCredits:{[mystery]:{points,last:d2}}})),
    {breeding:{...oldSave().breeding,incubatingSince:"2027-01-32"}}
  ])assert.equal(Boolean(eggs.valid({...oldSave(),...corrupt})),false);
});

test("a real duplicate reward counts as a repeat, then a fourth scan of a new product pays only discovery progress",async()=>{
  async function scan(app,product){
    app.browserWindow.showSection("scannerSection");
    await app.el("startButton").click();
    await app.scanners.at(-1).callback(product);
  }
  const app=game({expansion:{...oldSave(25),eggDay:{day:d4,repeats:products.slice(1,3),newProduct:false}}});
  await scan(app,products[0]);
  assert.equal(app.roster()[0].scannerReceipts.length,1);
  assert.equal(app.eggs.qualifies(app.saved().eggDay),true);
  assert.equal(app.eggs.discoveries(),25);
  assert.deepEqual(app.points(),{[mystery]:0,[breed]:0});
  const reopened=game({storage:app.storage});
  await scan(reopened,products[3]);
  assert.equal(reopened.saved().eggDay.newProduct,true);
  assert.equal(reopened.eggs.discoveries(),26);
  assert.deepEqual(reopened.points(),{[mystery]:1,[breed]:1});
  reopened.advance(86400000);
  await reopened.eggs.refresh();
  assert.equal(reopened.saved().eggCredits,undefined);
  assert.deepEqual(reopened.points(),{[mystery]:1,[breed]:1});
});

test("full save restore accepts earned credits and refuses malformed dates without replacing progress",async()=>{
  const original=game({expansion:{...oldSave(25),eggDay:repeated(d3)}});
  await original.eggs.refresh();
  const backup=snapshot(original.localStorage),destination=game();
  const corrupt=structuredClone(backup);
  const invalid=original.saved();
  invalid.eggCredits[breed].last="2026-02-29";
  corrupt.data[expansionKey]=JSON.stringify(invalid);
  const before=destination.saved();
  await destination.restore(corrupt);
  assert.match(destination.messages.at(-1),/Invalid egg incubation data/);
  assert.deepEqual(destination.saved(),before);
  await destination.restore(backup);
  assert.match(destination.messages.at(-1),/Save restored/);
  const reopened=game({storage:destination.storage});
  await reopened.eggs.refresh();
  assert.deepEqual(reopened.saved(),original.saved());
  assert.deepEqual(reopened.points(),{[mystery]:1,[breed]:1});
});
