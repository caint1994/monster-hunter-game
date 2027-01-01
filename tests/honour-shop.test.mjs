import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ledger from "../hc-ledger.js";
import payment from "../hc-payment.js";
import {snapshot,validateSnapshot} from "../cloud-save.mjs";
import {prepareMigration} from "../cloud-migration.mjs";
import {accountStorage,seedAccount} from "../account-storage.mjs";
import {reconcileSaveContents} from "../cloud-autosave.mjs";

const a="5901234123457",b="5901234123464",c="5901234123471";
const request={kind:"train",stat:"speed",ids:[a,b],before:[1,0]};
const profile={name:"Tester",appearance:{eyes:"green"}};
const style={frame:5,plume:1};
const member=(id,i)=>({id,name:"Tideclaw",level:30,stats:{speed:1-i%2},busy:false});
const state=()=>({...ledger.plain(),coins:180000,monsters:[a,b,c].map(member)});
const sample=()=>[a,b,c].map((id,i)=>({barcode:id,level:30,familyId:"water",rarity:"Common",xp:4,attack:20,defence:30,
  statTraining:{speed:1-i%2},statPractice:{speed:2},trainingBests:{speed:{0:{score:5,ms:820}}},masteryWins:7}));
const ex="monsterDiscoveryExpansion",hc="monsterHunterEconomy",roster="monsterCollection",note=payment.receipt;
const base=()=>new Map([
  [ex,JSON.stringify({profile,claims:{a:{kind:"equipment",gear:"orb",tier:1}},equipped:{},eggs:{},skins:{},
    honours:style,habitats:{water:5},eggCredits:{egg:{points:3,last:"2026-12-31"}},featherTokens:["keep"]})],
  [hc,"50000"],[roster,JSON.stringify(sample())],["monsterInventory",'{"potion":11,"crystal":5}'],
  ["monsterRewardBarcodes",'["5901234123488"]']
]);
function get(map,key){return JSON.parse(map.get(key)??"null");}
const read=file=>readFileSync(new URL(file,import.meta.url),"utf8");
const smoke=read("battle-smoke.test.cjs");
const fixture=smoke.slice(smoke.indexOf("function createGame("),smoke.indexOf("async function startGame("));
const script=read("../hc-ledger.js")+read("../hc-payment.js")+
  read("../script.js").replace("recoveryReady=true;",
    "window.HCTest={honourState,honourAction,honourIdentity,honourBattle,openHonourShop,recoveryData,pendRank:()=>{missionState.seekerPendingRank={rank:2,coinsBefore:hunterCoins,version:2};}};recoveryReady=true;");
const createGame=vm.runInNewContext(fixture+"\ncreateGame",{script,assert,vm,URLSearchParams,queueMicrotask});
function open(savedStorage=base()){
  const app=createGame(null,"",null,null,null,null,null,null,null,{savedStorage});
  const ui=app.browserWindow.HCTest;
  return {...app,...ui};
}
function device(seed=new Map()){
  return {getItem:k=>seed.get(k)??null,setItem:(k,v)=>seed.set(k,String(v)),removeItem:k=>seed.delete(k)};
}
const buy={kind:"buy",id:"summon1",target:a};

test("all 24 styles charge the catalogue price once, share ownership and reset for free",()=>{
  let value={...state(),coins:409000};
  assert.equal(ledger.items.length,24);
  for(const {id,slot,price} of ledger.items){
    const command={kind:"buy",id,target:a,cost:0,price:0};
    const before=JSON.stringify(value);
    const result=ledger.execute(value,command);
    assert.ok(result.ok);
    assert.equal(JSON.stringify(value),before);
    assert.equal(result.state.coins,value.coins-price);
    value=result.state;
    assert.equal(ledger.execute(value,command).ok,false);
    const used=ledger.execute(value,{...command,kind:"equip",target:b});
    const member=slot==="summon"||slot==="victory";
    assert.equal((member?used.state.effects[b]:used.state.equipped)[slot],id);
    const reset=ledger.execute(used.state,{kind:"equip",id:"",slot,target:b});
    assert.ok(reset.ok);
    assert.equal(reset.state.coins,value.coins);
    assert.equal((member?reset.state.effects[b]:reset.state.equipped)?.[slot],undefined);
    if(member)assert.equal(reset.state.effects[a][slot],id);
    value=reset.state;
  }
  assert.equal(value.owned.length,24);
  assert.equal(value.coins,0);
  assert.ok(ledger.valid({owned:value.owned,equipped:value.equipped,effects:value.effects}));
});
test("unknown keys, malformed ownership, preview controls and unaffordable purchases fail closed",()=>{
  const s=state();
  assert.ok(ledger.valid(undefined));
  for(const invalid of [null,[],{...ledger.plain(),owned:["title1","title1"]},
     {...ledger.plain(),owned:["title1"],equipped:{frame:"title1"}},{...ledger.plain(),equipped:{badge:"badge1"}},
     {...ledger.plain(),effects:JSON.parse('{"__proto__":{}}')},{...ledger.plain(),balance:12}])
    assert.equal(ledger.valid(invalid),false);
  for(const r of [{kind:"refill"},{kind:"reset"},{kind:"equip",id:"title1"},{kind:"buy",id:"bogus"},
    {...buy,target:"__proto__"},{...buy,target:"unknown"},{...buy,slot:"title"}])assert.equal(ledger.execute(s,r).ok,false);
  assert.equal(ledger.execute({...s,coins:0},buy).ok,false);
  assert.equal(ledger.execute({...s,coins:0},request).ok,false);
  assert.equal(ledger.execute({...s,coins:NaN},request).ok,false);
});
test("two or three available members, +1 at 500 each with no partial or replayed training",()=>{
  for(const stat of ["hp","attack","defence","specialAttack","specialDefence","speed"]){
    const s=state(),args={...request,ids:[a,b,c],stat,before:s.monsters.map(m=>m.stats[stat]??0)};
    const result=ledger.execute(s,args);
    assert.equal(result.state.coins,s.coins-1500);
    assert.deepEqual(result.state.monsters.map(m=>m.stats[stat]),args.before.map(n=>n+1));
    assert.equal(ledger.execute(result.state,args).ok,false);
  }
  for(const bad of [{level:2},{level:3},{reserved:true},{busy:true},{donated:true},{stats:{speed:10}},
    {level:100,stats:{hp:10,speed:1,defence:10,specialAttack:9}},{stats:{speed:-1}}]){
    const s=state();Object.assign(s.monsters[0],bad);
    const result=ledger.execute(s,request);
    assert.equal(result.ok,false);
    assert.equal(result.state,s);
  }
  for(const bad of [{ids:[a]},{ids:[a,a]},{ids:[a,b,c,a]},{ids:[a,"missing"]},{stat:"level"},{stat:"__proto__"},{before:[0,0]},{before:null}])
    assert.equal(ledger.execute(state(),{...request,...bad}).ok,false);
});
test("running game stores new ownership inside v45 and preserves original claims, honours, inventory and training records",()=>{
  const app=open(),original=snapshot(app.localStorage),before=get(app.storage,roster);
  assert.equal(app.honourAction(buy).ok,true);
  assert.equal(app.honourAction(buy).ok,false);
  assert.equal(app.honourAction(request).ok,true);
  assert.equal(app.honourAction(request).ok,false);
  assert.equal(app.honourAction({kind:"equip",target:b,id:"summon1"}).ok,true);
  assert.equal(app.honourState().coins,45000);
  const value=snapshot(app.localStorage),reopened=open(app.storage);
  assert.equal(value.version,45);assert.equal(Object.keys(value.data).length,10);
  assert.deepEqual(validateSnapshot(JSON.parse(JSON.stringify(value))),value);
  const {hcStyle,...unchanged}=get(app.storage,ex);
  assert.deepEqual(unchanged,JSON.parse(original.data[ex]));
  assert.deepEqual(hcStyle.effects,{[a]:{summon:"summon1"},[b]:{summon:"summon1"}});
  assert.equal(reopened.honourState().coins,45000);assert.equal(reopened.honourState().effects[b].summon,"summon1");
  for(const key of Object.keys(value.data))if(![hc,ex,roster].includes(key))assert.equal(value.data[key],original.data[key]);
  const after=get(app.storage,roster);
  assert.deepEqual(after[2],before[2]);
  for(let i=0;i<2;i++){
    const {statTraining,...rest}=after[i],{statTraining:old,...same}=before[i];
    assert.deepEqual(rest,same);assert.equal(statTraining.speed,old.speed+1);
  }
  // Incompatible spending branches stay together and require conflict review.
  const branch=open();assert.ok(branch.honourAction({kind:"buy",id:"title1"}).ok);
  assert.equal(reconcileSaveContents(original,value,snapshot(branch.localStorage)),null);
});
test("stale tabs, unreadable styles and a reserved participant never charge",()=>{
  const app=open();app.storage.set(hc,"60000");
  assert.equal(app.honourAction(buy).ok,false);assert.equal(get(app.storage,hc),60000);
  const bad=base();bad.set(ex,JSON.stringify({...get(bad,ex),hcStyle:{owned:["?"]}}));
  const damaged=open(bad);assert.equal(damaged.honourAction(buy).ok,false);assert.equal(get(damaged.storage,hc),50000);
  const busy=base(),data=sample();data[1].reserved=true;busy.set(roster,JSON.stringify(data));
  const reserved=open(busy);assert.equal(reserved.honourAction(request).ok,false);assert.equal(get(reserved.storage,hc),50000);
});
test("every write boundary recovers once for guests and accounts, including abrupt closure",async()=>{
  for(const command of [buy,request]){
    const app=open(),history=[],write=app.localStorage.setItem;
    const key=command===buy?ex:roster,cost=command===buy?4000:1000;
    app.localStorage.setItem=(k,v)=>{write(k,v);if([note,hc,key].includes(k))history.push([k,new Map(app.storage)]);};
    assert.ok(app.honourAction(command).ok);
    assert.deepEqual(history.map(([k])=>k),[note,hc,key]);
    for(const [k,save] of history){
      const disk=device(save);
      assert.throws(()=>snapshot(disk),{code:"HONOUR_PENDING"});
      await assert.rejects(prepareMigration({read:async()=>null},disk,"test"),{code:"HONOUR_PENDING"});
      const reopened=open(save);
      assert.equal(reopened.storage.has(note),false);
      assert.equal(get(reopened.storage,hc),k===key?50000-cost:50000);
      assert.equal(get(reopened.storage,roster)[0].statTraining.speed,k===roster?2:1);
      assert.equal(!!get(reopened.storage,ex).hcStyle,k===ex);
      assert.equal(reopened.honourAction(command).ok,k!==key);
      assert.equal(get(reopened.storage,hc),50000-cost);
      const local=device(),account=accountStorage(local,"f561c102-ec18-4b01-a508-b2348525ca17");
      for(const [name,value] of save)account.setItem(name,value);
      assert.equal(payment.recover(account),k===key);
      assert.equal(payment.recover(account),false);
      assert.equal(JSON.parse(snapshot(account).data[hc]),k===key?50000-cost:50000);
      assert.equal(local.getItem(note),null);
    }
  }
});
test("quota errors and failed refunds leave no partial purchase in a snapshot",()=>{
  for(const command of [buy,request]){
    const target=command===buy?ex:roster;
    for(const key of [note,hc,target]){
      const app=open(),write=app.localStorage.setItem;
      app.localStorage.setItem=(k,v)=>{if(k===key)throw Error("storage full");write(k,v);};
      const original=snapshot(app.localStorage);
      assert.equal(app.honourAction(command).ok,false);
      assert.deepEqual(snapshot(app.localStorage),original);
      assert.equal(app.honourState().coins,50000);
    }
    const app=open(),write=app.localStorage.setItem;
    let failed=false;
    app.localStorage.setItem=(k,v)=>{if(k===target||failed){failed=true;throw Error("out of space");}write(k,v);};
    assert.equal(app.honourAction(command).ok,false);
    assert.throws(()=>snapshot(app.localStorage),{code:"HONOUR_PENDING"});
    assert.throws(()=>app.recoveryData(),/recovery pending/);
    const reopened=open(app.storage);
    assert.equal(get(reopened.storage,hc),50000);
    const newer=new Map(app.storage);newer.set(hc,"50001");
    assert.throws(()=>payment.recover(device(newer)),/pending/);
    assert.equal(get(newer,hc),50001);
    assert.ok(newer.has(note));
  }
});
test("snapshot rejects an interleaved completed purchase",()=>{
  const store=base(),disk=device(store);
  const mixed={getItem(key){if(key===roster)store.set(hc,"46000");return disk.getItem(key);}};
  assert.throws(()=>snapshot(mixed),{code:"HONOUR_PENDING"});
});
test("exact rollback preserves a malformed or divergent receipt for manual recovery",()=>{
  for(const bad of ["?",JSON.stringify({kind:"buy",id:"unknown",before:"50000",after:"46000"}),
    JSON.stringify({kind:"buy",id:"summon1",before:"50000",after:"1"}),
    JSON.stringify({kind:"train",ids:[a,b],stat:"speed",points:[0,0],before:"50000",after:"49000"})]){
    const seed=base();seed.set(note,bad);
    const local=device(seed),copy=new Map(seed);
    assert.throws(()=>payment.recover(local));
    assert.deepEqual(seed,copy);
  }
});
test("a locked expedition, a capped member and pending rank rewards cannot spend",()=>{
  const data=base();
  data.set(ex,JSON.stringify({...get(data,ex),expedition:{route:0,barcode:a,baseline:0,specialised:true}}));
  const expedition=open(data);
  assert.equal(expedition.honourAction(request).ok,false);
  assert.equal(expedition.honourAction(buy).ok,false);
  assert.equal(get(expedition.storage,hc),50000);
  const full=sample();full[0].statTraining={speed:1,hp:9};data.set(roster,JSON.stringify(full));data.set(ex,base().get(ex));
  const capped=open(data);
  assert.equal(capped.honourAction(request).ok,false);assert.deepEqual(get(capped.storage,roster)[0].statTraining,full[0].statTraining);
  const rank=open();
  rank.pendRank();
  assert.equal(rank.honourAction(buy).ok,false);assert.equal(get(rank.storage,hc),50000);
});

const originalPrices={
  frame:[2000,6500,15000],title:[1000,3000,8000],badge:[1500,4500,10000],
  habitat:[3500,10000,22000],summon:[4000,12000,25000],victory:[4000,12000,25000]
};
const eclipsePrices={title4:15000,badge4:20000,frame4:30000,habitat4:45000,summon4:60000,victory4:70000};
const originalIds=Object.entries(originalPrices).flatMap(([slot,values])=>values.map((_,i)=>slot+(i+1)));
const priorLook=()=>({owned:[...originalIds],equipped:{title:"title2",frame:"frame1",badge:"badge3",habitat:"habitat1"},
  effects:{[a]:{summon:"summon3",victory:"victory2"},[b]:{summon:"summon2",victory:"victory1"}}});
function collector(amount){
  const saved=base();saved.set(hc,String(amount));
  saved.set(ex,JSON.stringify({...get(saved,ex),hcStyle:priorLook()}));
  return saved;
}

test("existing prices stay fixed and any individual Eclipse cosmetic can be the first purchase",()=>{
  const original=Object.entries(originalPrices).flatMap(([slot,values])=>values.map((price,i)=>({slot,id:slot+(i+1),price})));
  assert.deepEqual(ledger.items.filter(i=>!i.id.endsWith("4")),original);
  assert.equal(original.reduce((sum,i)=>sum+i.price,0),169000);
  assert.equal(Object.values(eclipsePrices).reduce((a,b)=>a+b,0),240000);
  for(const [id,price] of Object.entries(eclipsePrices)){
    const slot=id.slice(0,-1),choice={kind:"buy",id,target:a,slot,price:0};
    assert.deepEqual(ledger.items.find(i=>i.id===id),{id,price,slot});
    const poor={...state(),coins:price-1},exact={...state(),coins:price};
    assert.equal(ledger.execute(poor,choice).state,poor);
    const result=ledger.execute(exact,choice);
    assert.ok(result.ok);assert.equal(result.state.coins,0);
    assert.deepEqual(result.state.owned,[id]);
    assert.deepEqual(result.state.monsters,exact.monsters);
    assert.equal(ledger.execute(result.state,choice).ok,false);
  }
});

test("an 18-piece save retains inventory, rewards and previous styles through all six Eclipse unlocks",()=>{
  const save=collector(240000),app=open(save),before=snapshot(app.localStorage);
  assert.deepEqual(get(app.storage,ex).hcStyle,priorLook());
  for(const id of Object.keys(eclipsePrices)){
    const buy={kind:"buy",id,target:a};
    assert.ok(app.honourAction(buy).ok);
    assert.equal(app.honourAction(buy).ok,false);
  }
  assert.equal(get(app.storage,hc),0);
  const result=get(app.storage,ex),{hcStyle,...rest}=result;
  assert.deepEqual(hcStyle.owned,[...originalIds,...Object.keys(eclipsePrices)]);
  assert.deepEqual(hcStyle.effects[b],priorLook().effects[b]);
  assert.deepEqual(hcStyle.effects[a],{summon:"summon4",victory:"victory4"});
  assert.deepEqual(hcStyle.equipped,{title:"title4",frame:"frame4",badge:"badge4",habitat:"habitat4"});
  assert.deepEqual({...rest,hcStyle:priorLook()},JSON.parse(before.data[ex]));
  const after=snapshot(app.localStorage);
  for(const k of Object.keys(before.data))if(k!==hc&&k!==ex)assert.equal(after.data[k],before.data[k]);
  const reloaded=open(app.storage);
  for(const id of [...Object.values(priorLook().equipped),...Object.values(priorLook().effects[a])])
    assert.ok(reloaded.honourAction({kind:"equip",target:a,id}).ok);
  assert.deepEqual(get(reloaded.storage,ex).hcStyle,{...priorLook(),owned:hcStyle.owned});
  assert.equal(get(reloaded.storage,hc),0);
});

test("guest migration retains every cosmetic and equips both tiers without a second payment",async()=>{
  const app=open(collector(60000)),userId="72962bc4-06fd-4c07-9739-193885aa9c77";
  assert.ok(app.honourAction({kind:"buy",id:"summon4",target:a}).ok);
  const original=snapshot(app.localStorage);
  let remote=null;
  const transport={
    read:async user=>{assert.equal(user,userId);return remote;},
    write:async(user,payload,revision)=>{
      assert.equal(user,userId);assert.equal(revision,0);assert.equal(remote,null);
      remote={payload:JSON.parse(JSON.stringify(payload)),revision:1};return 1;
    }
  };
  const plan=await prepareMigration(transport,app.localStorage,userId);
  assert.equal(plan.status,"ready");assert.equal((await plan.confirm(true)).status,"copied");
  const disk=device(),account=seedAccount(disk,userId,remote.payload,remote.revision);
  assert.deepEqual(snapshot(account),original);
  assert.equal((await prepareMigration(transport,app.localStorage,userId)).status,"existing-cloud-save");
  const restored=open(new Map(Object.entries(snapshot(account).data).filter(([,v])=>v!==null)));
  for(const id of ["summon1","summon4"]){
    assert.ok(restored.honourAction({kind:"equip",id,target:b}).ok);
    assert.equal(restored.honourState().effects[b].summon,id);
    assert.equal(restored.honourState().coins,0);
  }
  assert.deepEqual(snapshot(app.localStorage),original);
  assert.deepEqual(snapshot(account),original);
  assert.equal(disk.getItem(hc),null);
});

test("all six interrupted Eclipse purchases either deliver once or recover the original save",()=>{
  for(const [id,price] of Object.entries(eclipsePrices)){
    const command={kind:"buy",id,target:a};
    const app=open(collector(price)),original=snapshot(app.localStorage),steps=[],write=app.localStorage.setItem;
    app.localStorage.setItem=(k,v)=>{write(k,v);if([note,hc,ex].includes(k))steps.push([k,new Map(app.storage)]);};
    assert.ok(app.honourAction(command).ok);
    const complete=snapshot(app.localStorage);
    assert.deepEqual(steps.map(([k])=>k),[note,hc,ex]);
    for(const [k,seed] of steps){
      const committed=k===ex;
      for(const target of [device(new Map(seed)),accountStorage(device(),"10e654da-2024-44fe-b558-61c71bda5327")]){
        for(const [key,raw] of seed)target.setItem(key,raw);
        assert.throws(()=>snapshot(target),{code:"HONOUR_PENDING"});
        assert.equal(payment.recover(target),committed);
        assert.equal(payment.recover(target),false);
        assert.deepEqual(snapshot(target),committed?complete:original);
      }
      const reopened=open(seed);
      assert.equal(reopened.honourAction(command).ok,!committed);
      assert.deepEqual(snapshot(reopened.localStorage),complete);
      assert.equal(reopened.honourAction(command).ok,false);
      assert.equal(get(reopened.storage,hc),0);
    }
  }
});

test("pending Story victories block spending and snapshots without removing either receipt",()=>{
  const app=open(),storyKey="scanbornStoryBattleV1";
  app.storage.set(storyKey,"{}");
  const before=new Map(app.storage);
  for(const command of [buy,request]){
    assert.equal(app.honourAction(command).ok,false);
    assert.deepEqual(new Map(app.storage),before);
  }
  assert.throws(()=>snapshot(device(before)),/Battle recovery pending/);
  const store=device(base()),read=store.getItem;
  let calls=0;
  store.getItem=key=>key===storyKey&&++calls===2?"{}":read(key);
  assert.throws(()=>snapshot(store),/Battle recovery pending/);
});
