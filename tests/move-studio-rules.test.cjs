"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=file=>fs.readFileSync(path.join(__dirname,"..",file),"utf8");
const source=read("script.js");
const species=Object.keys(JSON.parse(source.match(/const speciesProfiles=Object\.freeze\((\{.*\})\);/)[1]));
const slots={spark:6,wave:7,rush:11,burst:13,crash:14};
function section(a,b){
  const i=source.indexOf(a),j=source.indexOf(b,i+1);
  assert.ok(i>=0&&j>i,a);
  return source.slice(i,j);
}
function rules(extra={}){
  const ctx=vm.createContext({gearFor:()=>0,combatCondition:()=>null,expansion:{moves:{}},
    speciesMove:(_m,energy)=>energy?"Energy":"Physical",...extra});
  vm.runInContext([
    section("const coreMoves={","const plans="),
    section("function moveAnimationTitle(","function serverBattleEffects("),
    "this.base=coreMoves;this.studio=studioMoveVariants"
  ].join("\n"),ctx);
  return ctx;
}
test("the two Move Studio variants keep all 72 species' saved slots, gates and other moves intact",()=>{
  const c=rules(),names=new Set();
  assert.deepEqual(Object.keys(c.studio).sort(),species.slice().sort());
  for(const name of species){
    const pair=c.studio[name];
    assert.equal(pair.length,2);
    assert.ok(["spark","wave"].includes(pair[0].key));
    assert.ok(["rush","burst","crash"].includes(pair[1].key));
    for(const entry of pair){
      assert.ok(entry.name&&!names.has(entry.name),entry.name);
      names.add(entry.name);
      const changed=Object.keys(entry).filter(key=>!["name","key"].includes(key));
      const before=c.base[entry.key];
      assert.equal(changed.length,2);
      assert.ok(changed.every(k=>["accuracy","crit","gain","cost","power"].includes(k)&&
        Number.isFinite(entry[k])&&entry[k]>0&&entry[k]!==before[k]));
      assert.equal(changed.filter(k=>k==="cost"?entry[k]<before[k]:entry[k]>before[k]).length,1);
    }
    for(const radiant of [false,true]){
      const actor={name,radiant,level:100,barcode:name+":"+radiant,nickname:"Partner"};
      const original=c.speciesSpecialties(actor);
      const keys=[...original,...pair].map(x=>x.key);
      assert.equal(new Set(keys).size,4);
      c.expansion.moves[actor.barcode]=keys;
      assert.equal(c.equippedMoves(actor),keys);
      assert.ok(c.validMovePresets(actor,[null,keys,keys.slice().reverse()]));
      for(const key of Object.keys(c.base)){
        const variant=pair.find(x=>x.key===key);
        const old=c.legacyMoveDefinition(actor,key),move=c.moveDefinition(actor,key);
        if(!variant){assert.deepEqual(move,old);continue;}
        assert.equal(old,c.base[key]);
        assert.equal(c.moveTitle(actor,key),variant.name);
        for(const k of ["level","energy","pierce","priority","effect","tactical"])assert.equal(move[k],old[k]);
        assert.ok(move.accuracy>0&&move.accuracy<=100&&move.crit>=0&&move.crit<=100);
        const kit=["physical","energy","breaker",key];
        assert.ok(c.validMoves({...actor,level:old.level},kit));
        assert.equal(c.validMoves({...actor,level:old.level-1},kit),false);
      }
    }
  }
  assert.equal(names.size,144);
  for(const name of [undefined,"Unknown","__proto__","constructor"])assert.equal(c.moveDefinition({name},"rush"),c.base.rush);
});

test("approved Signal pair and three retested moves have their final costs and hit rates",()=>{
  const c=rules();
  for(const [species,key,name,power,accuracy,signal] of [
    ["Tideclaw","spark","Foam Knuckle",.63,100,35],
    ["Tideclaw","rush","Skipjack Volley",.8,90,-35],
    ["Infernodrake","rush","Lava Salvo",.87,88,-40],
    ["Astralume","spark","Moonlit Brush",.65,95,35],
    ["Wreckhelm","rush","All Hands",.77,100,-40]
  ]){
    const m=c.moveDefinition({name:species},key);
    assert.deepEqual([m.name,m.power,m.accuracy,m.gain||-m.cost],[name,power,accuracy,signal]);
  }
});

test("all 144 Studio moves keep the original Standard and Radiant performances in local and online combat",async()=>{
  let local,online,miss,roll;
  const c=rules({
    Math:Object.assign(Object.create(Math),{random:()=>roll}),
    battleFinished:false,resolveOffensiveTurn:act=>act(),standardMoveDamage:()=>100,
    elementMultiplier:()=>1,applyPlayerAttack:(...args)=>{local=args},endPlayerTurn:msg=>{miss=msg},
    onlineNativeActive:true,onlineWithVisual:fn=>fn(),battleEffect:(...args)=>{online=args},
    document:{getElementById:()=>null},window:{},playerBattleMonster:{},enemyBattleMonster:{},
    battleLog:{},setTimeout:fn=>fn()
  });
  vm.runInContext(section("async function onlineNativeAnimate(","window.ScanbornNativePvP="),c);
  for(const name of species){
    let actions;
    vm.runInNewContext(read("assets/animations/"+name.toLowerCase()+".js"),{
      window:{ScanbornRemakes:{register(id,factory){assert.equal(id,name);actions=factory({}).actions;}}}
    });
    for(const radiant of [false,true])for(const variant of c.studio[name]){
      const player={name,radiant,level:100},key=variant.key,move=c.moveDefinition(player,key);
      const original=actions[slots[key]].name;
      assert.equal(original,c.base[key].name);
      const battle=c.currentBattle={player,enemy:{},playerHP:100,enemyHP:100,playerSignal:100};
      local=miss=null;roll=.5;
      c.useCoreMove(key);
      assert.equal(local[0],Math.round(100*move.power));
      assert.equal(local[1],"uses "+variant.name);
      assert.equal(local[4],move.gain||0);
      assert.equal(local[6],!!move.effect);
      assert.equal(local[12],original);
      assert.equal(local[17],key);
      assert.equal(battle.playerSignal,100-(move.cost||0));
      if(move.cost){
        local=null;battle.playerSignal=move.cost-1;c.useCoreMove(key);
        assert.equal(local,null);
      }
      if(move.accuracy<100){
        local=null;roll=.999;battle.playerSignal=100;c.useCoreMove(key);
        assert.equal(local,null);assert.ok(miss.includes(variant.name));
      }
      c.onlineVisualBattle={...battle,enemy:player};
      for(const side of ["a","b"]){
        online=null;
        await c.onlineNativeAnimate({side,move:key,name:variant.name,damage:10},null,{seat:"a"});
        assert.equal(online[0],side==="a"?"enemy":"player");
        assert.equal(online[4],original);
        assert.equal(online[9].key,key);
        assert.equal(online[9].move,variant.name);
        assert.equal(c.battleLog.textContent,variant.name);
      }
    }
  }
});

test("confirmed Wild actions show the new name and use the old animation on both sides",async()=>{
  const {createWildBattleVisuals}=await import("../wild-battle-visuals.mjs");
  const c=rules(),played=[],labels=[],nodes={};
  const noop=()=>{};
  const node=()=>({style:{},dataset:{},classList:{add:noop},replaceChildren:noop,append:noop,
    remove:noop,closest:()=>stage,querySelector:()=>null});
  const stage={...node(),isConnected:true};
  const document={getElementById:id=>nodes[id]??=node(),createElement:node};
  const win={scanbornMoves:{play(_target,_source,title){played.push(title);return true}},
    setTimeout:fn=>fn(),clearTimeout:noop};
  const display=createWildBattleVisuals({document,win,types:()=>["water"],artwork:node,
    moveLabel:c.moveTitle,moveAnimationTitle:c.moveAnimationTitle,sound:cue=>labels.push(cue.move)});
  const state={playerSpecies:"Tideclaw",playerCombat:{level:100,radiant:true},
    enemySpecies:"Infernodrake",enemyCombat:{level:100},playerHP:100,enemyHP:100};
  display.render(node(),{battle:{state},encounter:{id:"wild"}});
  await display.play(state,state,{allowed:true,action:{playerAction:{move:"spark",damage:1},
    enemyAction:{move:"rush",damage:2}}},{kind:"core",key:"spark"});
  assert.deepEqual(played,["Signal Tap","Pulse Rush"]);
  assert.deepEqual(labels,["Foam Knuckle","Lava Salvo"]);
});

test("Move Studio queues every crossed level only for the owning monster and tolerates storage failure",()=>{
  const w={},data=new Map();
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  vm.runInNewContext(read("move-studio-entry.js"),{window:w});
  const a={barcode:"A",level:80},b={barcode:"B",level:80},studio=w.ScanbornMoveStudio;
  studio.learned(storage,{level:1},a);
  assert.deepEqual([...studio.pending(storage,a)],["spark","wave","cleave","dash","breach","rush","burst","crash"]);
  assert.equal(studio.pending(storage,b).length,0);
  assert.deepEqual([...studio.pending(storage,{...a,level:12})],["spark","wave"]);
  studio.learned(storage,{level:10},a);
  assert.equal(studio.pending(storage,a).length,8);
  assert.deepEqual([...data.keys()],["scanbornMoveInboxV1"]);
  storage.setItem=()=>{throw Error("quota")};
  assert.doesNotThrow(()=>studio.learned(storage,{level:1},b));
  assert.equal(studio.pending(storage,b).length,0);
});
