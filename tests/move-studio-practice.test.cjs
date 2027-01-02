"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const build=require("../balance/move-studio-rules.cjs");
const file=fs.readFileSync(require.resolve("../move-studio-rules.js"),"utf8");
const source=fs.readFileSync(require.resolve("../script.js"),"utf8");

function isolate(){
  const forbidden=()=>assert.fail("Practice accessed live services");
  const context=vm.createContext({
    window:new Proxy({},{get:forbidden}),
    gameStorage:new Proxy({},{get:forbidden}),
    saveCollection:forbidden,saveExpansion:forbidden,finishBattle:forbidden,
    fetch:forbidden,recordSquadBattleXP:forbidden,setTimeout:forbidden
  });
  vm.runInContext(file,context);
  return context.ScanbornMoveRules.create;
}
const start=overrides=>({
  player:{name:"Tideclaw"},opponent:{name:"Emberfang"},
  level:100,rarity:"Common",keys:["spark","cleave","breach","rush"],seed:90813,...overrides
});

test("the checked-in practice script matches the isolated production combat sections",()=>{
  assert.ok(file===build(),"Refresh with node balance/move-studio-rules.cjs > move-studio-rules.js");
});

test("practice rejects unavailable moves and preserves both real and synthetic participants",()=>{
  const create=isolate();
  assert.throws(()=>create(start({level:4})),/Invalid practice moves/);
  assert.throws(()=>create(start({level:101})),/Invalid practice level/);
  assert.throws(()=>create(start({keys:["rush","rush","spark","slam"]})),/Invalid practice moves/);
  assert.throws(()=>create(start({opponent:{name:"Unknown"}})),/Unknown practice species/);
  const input=start({
    player:Object.freeze({name:"Tideclaw",radiant:true,barcode:"7000003",statTraining:Object.freeze({hp:9}),xp:65}),
    level:40,rarity:"Epic"
  });
  const serialized=JSON.stringify(input);
  const match=create(input);
  const first=match.state();
  assert.throws(()=>match.act("rush"),/Move unavailable/);
  assert.throws(()=>match.act("energy"),/Move unavailable/);
  assert.deepEqual(match.state(),first);
  const after=match.act("guard");
  assert.equal(after.signal,50);
  assert.equal(after.actions[0].key,"guard");
  assert.equal(after.actions[0].enemy,false);
  assert.equal(serialized,JSON.stringify(input));
  assert.equal(create(start({charged:true})).state().signal,80);
  assert.equal(create(start({charged:true})).state().enemySignal,80);
});

test("repeatable current and original drills log the right slot, move name, turn order and Signal",()=>{
  const create=isolate();
  const current=create(start()),old=create(start({original:true})),rerun=create(start());
  const first=current.act("spark");
  assert.deepEqual(first,rerun.act("spark"));
  assert.equal(first.signal,55);
  assert.match(first.log,/Foam Knuckle/);
  const alternate=old.act("spark");
  assert.equal(alternate.signal,50);
  assert.match(alternate.log,/Signal Tap/);
  assert.equal(alternate.hp,first.hp);
  assert.equal(first.actions[0].enemy,true);
  const second=current.act("rush");
  assert.equal(second.signal,20);
  assert.equal(second.actions[0].enemy,false);
  assert.match(second.log,/Skipjack Volley/);
  assert.deepEqual(second,rerun.act("rush"));
});

test("both forms of every species can finish a four-move practice battle without live callbacks",()=>{
  const create=isolate(),ctx=vm.createContext({});
  vm.runInContext(source.slice(source.indexOf("const coreMoves={"),source.indexOf("const plans="))+
    "\nthis.variants=studioMoveVariants;this.moves=coreMoves;",ctx);
  const names=Object.keys(ctx.variants);
  assert.equal(names.length,72);
  for(const [index,name] of names.entries()){
    const [early,late]=ctx.variants[name].map(m=>m.key);
    const keys=[early,...ctx.speciesSpecialties({name}).map(m=>m.key),late];
    const opponent={name:names[(index+1)%names.length]};
    for(const radiant of [false,true]){
      const player=Object.freeze({name,radiant});
      const match=create(start({player,opponent,keys,seed:63350+index}));
      const moves=keys.map(k=>ctx.moveDefinition(player,k));
      let v=match.state();
      for(let i=0;i<60&&!v.over;i++){
        const key=i===0?early:v.signal>=moves[3].cost?late:i%2?keys[1]:keys[2];
        const selection=(ctx.moveDefinition(player,key).cost||0)>v.signal?"guard":key;
        v=match.act(selection);
        assert.ok(v.hp>=0&&v.hp<=v.max&&v.foe>=0&&v.foe<=v.foeMax);
        assert.ok(v.signal>=0&&v.signal<=100&&v.enemySignal>=0&&v.enemySignal<=100);
        assert.ok(v.actions.length<=2);
        for(const event of v.actions){
          if(event.key==="guard"||event.key==="role")continue;
          assert.ok(Object.hasOwn(ctx.moves,event.key));
          if(!event.enemy)assert.equal(event.key,selection);
        }
      }
      assert.ok(v.over&&(!v.hp||!v.foe||v.turn===60),name);
      assert.throws(()=>match.act("guard"),/Practice finished/);
    }
  }
});
