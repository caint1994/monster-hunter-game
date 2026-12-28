import test from "node:test";
import assert from "node:assert/strict";
import {createWildBattleClient} from "../wild-battle-client.mjs";

const encounter = {id:"e1",barcode:"1234567890128",status:"pending"};
const battle = {status:"active",turn_number:1,state:{playerHP:100,enemyHP:100}};
function setup(handler) {
  const calls=[];
  const client=createWildBattleClient({request:async body=>{calls.push(body);return handler(body);}});
  return {client,calls};
}
test("disabled rollout leaves the existing game untouched",async()=>{
  const {client,calls}=setup(()=>({allowed:false,reason:"rollout_disabled"}));
  assert.equal((await client.refresh()).reason,"rollout_disabled");
  assert.equal(client.view().battle,null);
  assert.equal((await client.start(["one"],1)).reason,"no_encounter");
  assert.equal(calls.length,1);
});
test("Run requires a pending encounter, never sends a squad and cannot be repeated",async()=>{
  const {client,calls}=setup(body=>body.operation==="status"?{allowed:true,encounter,battle:null}:{allowed:true,fled:true,revision:8});
  assert.equal((await client.flee()).allowed,false);
  await client.refresh();
  assert.equal((await client.flee()).revision,8);
  assert.deepEqual(calls[1],{operation:"flee",encounterId:encounter.id});
  assert.equal(client.view().encounter.status,"fled");
  assert.equal((await client.flee()).allowed,false);
  assert.equal((await client.start(["one"],8)).allowed,false);
  assert.equal(calls.length,2);
});
test("Run fails closed on an incomplete reply and cannot forfeit an active battle",async()=>{
  const {client,calls}=setup(body=>body.operation==="status"?{allowed:true,encounter,battle:calls.length>1?battle:null}:{allowed:true});
  await client.refresh();
  await assert.rejects(client.flee(),/confirmation/);
  assert.equal((await client.flee()).reason,"refresh_required");
  await client.refresh();
  assert.equal((await client.flee()).reason,"battle_already_started");
  assert.deepEqual(calls.map(c=>c.operation),["status","flee","status"]);
});
test("start, advance and settle from server responses",async()=>{
  const {client,calls}=setup(body=>{
    if(body.operation==="status")return {allowed:true,encounter,battle:null};
    if(body.operation==="start")return {allowed:true,battle};
    return {allowed:true,status:"won",turn:1,state:{enemyHP:0},settlement:{allowed:true,receipt:{outcome:"won",coins:20,revision:8}}};
  });
  await client.refresh();await client.start(["one"],7);await client.action("core","physical");
  assert.deepEqual(calls[2],{operation:"action",encounterId:"e1",turn:1,action:"core",key:"physical"});
  assert.equal(client.view().battle.status,"won");
  assert.equal(client.view().receipt.coins,20);
  assert.equal((await client.action("core","physical")).reason,"no_active_battle");
});
test("resume a saved battle and use its actual turn",async()=>{
  const {client,calls}=setup(body=>body.operation==="status"?{allowed:true,encounter,battle:{...battle,turn_number:9}}:{allowed:true,status:"active",turn:10,state:{playerHP:80}});
  await client.refresh();await client.action("switch",undefined,2);
  assert.equal(calls[1].turn,9);assert.equal(calls[1].target,2);assert.equal(client.view().battle.turn_number,10);
});
test("uncertain response blocks repeated actions until refresh",async()=>{
  let fail=true;
  const {client,calls}=setup(body=>{
    if(body.operation==="status")return {allowed:true,encounter,battle:{...battle,turn_number:fail?1:2}};
    if(fail){fail=false;throw Error("connection lost");}
    return {allowed:true,status:"active",turn:3,state:{}};
  });
  await client.refresh();await assert.rejects(client.action("core","physical"));
  assert.equal(client.view().uncertain,true);
  assert.equal((await client.action("core","physical")).reason,"refresh_required");
  assert.equal(calls.length,2);
  await client.refresh();await client.action("core","physical");assert.equal(calls[3].turn,2);
});
test("concurrent actions are rejected while a request is pending",async()=>{
  let release;
  const {client,calls}=setup(body=>body.operation==="status"?{allowed:true,encounter,battle}:new Promise(resolve=>{release=resolve;}));
  await client.refresh();const first=client.action("core","physical");
  assert.equal((await client.action("item","potion")).reason,"request_in_progress");
  release({allowed:true,status:"active",turn:2,state:{}});await first;
  assert.equal(calls.length,2);
});
test("account change discards an in-flight response",async()=>{
  let release;
  const {client}=setup(()=>new Promise(resolve=>{release=resolve;}));
  const first=client.refresh();client.reset();
  release({allowed:true,encounter,battle});
  assert.equal((await first).reason,"account_changed");assert.equal(client.view().battle,null);
});
test("stale turn triggers refresh requirement",async()=>{
  const {client}=setup(body=>body.operation==="status"?{allowed:true,encounter,battle}:{allowed:false,reason:"battle_unavailable"});
  await client.refresh();await client.action("core","physical");assert.equal(client.view().uncertain,true);
});
test("settlement can be recovered after an incomplete response",async()=>{
  const {client}=setup(body=>body.operation==="status"?{allowed:true,encounter,battle:{...battle,status:"won"}}:{allowed:true,receipt:{outcome:"won",revision:9}});
  await client.refresh();await client.settle();assert.equal(client.view().receipt.revision,9);
});

test("lost start response can be recovered without starting a second battle",async()=>{
  let started=false;
  const {client,calls}=setup(body=>{
    if(body.operation==="status")return {allowed:true,encounter,battle:started?battle:null};
    if(body.operation==="start"){started=true;throw Error("response lost");}
    throw Error("unexpected action");
  });
  await client.refresh();
  await assert.rejects(client.start(["one"],7),/response lost/);
  assert.equal(client.view().uncertain,true);
  assert.equal((await client.start(["one"],7)).reason,"refresh_required");
  assert.equal(calls.filter(c=>c.operation==="start").length,1);
  await client.refresh();
  assert.equal(client.view().uncertain,false);
  assert.equal(client.view().battle.turn_number,1);
});
test("pending encounter panel exposes refresh after interrupted start",async()=>{
  const {renderWildBattlePanel}=await import("../wild-battle-panel.mjs");
  const {client,calls}=setup(body=>{
    if(body.operation==="status")return {allowed:true,encounter,battle:null};
    throw Error("response lost");
  });
  await client.refresh();
  await assert.rejects(client.start(["one"],7));
  const doc={createElement(tag){return {tag,children:[],style:{},append(node){this.children.push(node);},addEventListener(event,fn){this[event]=fn;}};}};
  const root={ownerDocument:doc,children:[],replaceChildren(){this.children=[];},append(node){this.children.push(node);}};
  let refresh;
  renderWildBattlePanel({root,client,execute:fn=>{refresh=fn();}});
  assert.ok(root.children.some(n=>n.textContent?.includes("Refresh before retrying")));
  const button=root.children.find(n=>n.tag==="button"&&n.textContent==="Refresh encounter");
  assert.ok(button);
  assert.equal(button.disabled,false);
  button.click();
  await refresh;
  assert.equal(calls.at(-1).operation,"status");
  assert.equal(client.view().uncertain,false);
});


test("known started or settled battles cannot send duplicate mutation requests",async()=>{
  const {client,calls}=setup(body=>{
    if(body.operation==="status")return {allowed:true,encounter,battle:null};
    if(body.operation==="start")return {allowed:true,battle};
    if(body.operation==="action")return {allowed:true,status:"won",turn:2,state:{enemyHP:0}};
    if(body.operation==="settle")return {allowed:true,receipt:{outcome:"won",revision:8}};
    throw Error("unexpected request");
  });
  await client.refresh();await client.start(["one"],7);
  assert.equal((await client.start(["one"],7)).reason,"battle_already_started");
  await client.action("core","physical");await client.settle();
  assert.equal((await client.settle()).reason,"already_settled");
  assert.equal(calls.filter(c=>c.operation==="start").length,1);
  assert.equal(calls.filter(c=>c.operation==="settle").length,1);
});

import {wildVisualEvents} from "../wild-battle-visuals.mjs";
const visualBefore={playerHP:80,enemyHP:65,playerSpecies:"Emberfang",enemySpecies:"Tideclaw",activeSquadIndex:0,playerCombat:{role:"attacker"}};
test("wild motion follows the server's order and confirmed damage",()=>{
  const next={...visualBefore,playerHP:73,enemyHP:57};
  const events=wildVisualEvents(visualBefore,next,{allowed:true,action:{enemyFirst:true,playerAction:{move:"physical",damage:8},enemyAction:{move:"energy",damage:7,critical:true}}},{kind:"core",key:"physical"});
  assert.deepEqual(events.map(e=>[e.side,e.key,e.damage,e.critical,e.self]),[["enemy","energy",7,true,false],["player","physical",8,false,false]]);
});
test("wild defence, missed attacks and skipped actions don't invent damage",()=>{
  const events=wildVisualEvents(visualBefore,visualBefore,{allowed:true,action:{playerAction:{allowed:true,move:"guard"},enemyAction:{move:"physical",damage:0,blocked:true}}},{kind:"core",key:"guard"});
  assert.equal(events[0].self,true);assert.equal(events[1].blocked,true);assert.equal(events[1].miss,false);
  assert.deepEqual(wildVisualEvents(visualBefore,visualBefore,{allowed:true,action:{playerAction:{skipped:true},enemyAction:{allowed:false}}},{kind:"core",key:"physical"}),[]);
  assert.deepEqual(wildVisualEvents(visualBefore,visualBefore,{allowed:false},{kind:"core",key:"physical"}),[]);
});
test("wild item, role and surge animations use authoritative outcomes",()=>{
  const next={...visualBefore,playerHP:90,enemyHP:45};
  const item=wildVisualEvents(visualBefore,next,{allowed:true,action:{item:"potion",consumed:true,healed:10,enemyAction:{move:"physical",damage:4}}},{kind:"item",key:"potion"});
  assert.equal(item[0].self,true);assert.equal(item[0].healed,10);assert.equal(item[1].side,"enemy");
  const surge=wildVisualEvents(visualBefore,next,{allowed:true,action:{damage:20},surgeCounterattack:{move:"physical",damage:6}},{kind:"surge"});
  assert.equal(surge[0].signature,true);assert.equal(surge[0].damage,20);assert.equal(surge[1].damage,6);
  const role=wildVisualEvents(visualBefore,next,{allowed:true,action:{move:"power_strike",damage:20}},{kind:"role"});
  assert.equal(role[0].key,"power_strike");
});
test("no animation on refresh or for the wrong monster after forced replacement",()=>{
  const result={allowed:true,action:{playerAction:{move:"physical",damage:8},enemyAction:{move:"physical",damage:80}}};
  assert.deepEqual(wildVisualEvents(visualBefore,visualBefore,result,null),[]);
  assert.deepEqual(wildVisualEvents(visualBefore,{...visualBefore,activeSquadIndex:1,playerSpecies:"Blazetail"},result,{kind:"core",key:"physical"}),[]);
});

test("confirmed forced replacements preserve the lethal hit and never let a defeated fighter act",()=>{
  const result={allowed:true,action:{enemyFirst:true,playerAction:{move:"physical",damage:8},enemyAction:{move:"physical",damage:80}}};
  const next={...visualBefore,activeSquadIndex:1,playerSpecies:"Blazetail",squad:[{hp:0},{hp:90}]};
  assert.deepEqual(wildVisualEvents(visualBefore,next,result,{kind:"core",key:"physical"}).map(e=>[e.side,e.damage]),[["enemy",80]]);
  const playerFirst={...result,action:{...result.action,enemyFirst:false}};
  assert.deepEqual(wildVisualEvents(visualBefore,next,playerFirst,{kind:"core",key:"physical"}).map(e=>[e.side,e.damage]),[["player",8],["enemy",80]]);
});



test("only advertised server capabilities enable extended wild actions",async()=>{
  const {client,calls}=setup(body=>body.operation==="status"?{allowed:true,encounter,battle,capabilities:["field","tactic","special"]}:{allowed:true,status:"active",turn:2,state:{}});
  await client.refresh();
  assert.deepEqual(client.view().capabilities,["field","tactic","special"]);
  await client.action("field","eclipse");
  assert.deepEqual(calls.at(-1),{operation:"action",encounterId:encounter.id,turn:1,action:"field",key:"eclipse"});
  client.reset();
  assert.deepEqual(client.view().capabilities,[]);
});
test("new tactic and special animations are driven by server confirmation",()=>{
  const jab=wildVisualEvents(visualBefore,visualBefore,{allowed:true,action:{playerAction:{move:"jab",damage:8},enemyAction:{move:"guard"}}},{kind:"tactic",key:"jab"});
  assert.deepEqual(jab.map(e=>[e.side,e.key]),[["player","jab"],["enemy","guard"]]);
  const special=wildVisualEvents(visualBefore,visualBefore,{allowed:true,action:{move:"Ash Lock",damage:30,enemyAction:{move:"guard"}}},{kind:"special"});
  assert.equal(special[0].key,"Ash Lock");
  assert.equal(special[0].damage,30);
  assert.equal(special[0].self,false);
  assert.deepEqual(wildVisualEvents(visualBefore,visualBefore,{allowed:false},{kind:"special"}),[]);
});
test("structured Surge move metadata preserves the command before the counterattack",()=>{
  const events=wildVisualEvents(visualBefore,visualBefore,{allowed:true,action:{move:{name:"Cyclone Dive"},damage:16},surgeCounterattack:{move:"physical",damage:4}},{kind:"surge"});
  assert.equal(events[0].signature,true);
  assert.equal(events[1].side,"enemy");
  assert.deepEqual(wildVisualEvents(visualBefore,visualBefore,{allowed:false},{kind:"support",key:"heal"}),[]);
});
