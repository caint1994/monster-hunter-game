import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import vm from "node:vm";
const read=file=>readFileSync(new URL("../"+file,import.meta.url),"utf8");
const planner=read("goal-planner.js"),ascension=read("ascension.js");
const source=read("script.js");

function load(withDialog=true){
  const sandbox=vm.createContext({window:{},document:{createElement:tag=>new Element(tag)}});
  if(withDialog)vm.runInContext(ascension,sandbox);
  vm.runInContext(planner,sandbox);
  return sandbox.window;
}
const epic=Object.freeze({barcode:"one",name:"Emberfang",rarity:"Epic",level:100,wins:150,
  training:30,bond:"Inseparable",bondPoints:948,trialAllowed:true});
const {ScanbornGoalPlanner:live,ScanbornAscension:dialog}=load();
const demo=load(false).ScanbornGoalPlanner;

test("the private planner mirrors every Ascension step, counting only future promotions",()=>{
  for(const [rarity,total] of [["Common",260],["Uncommon",250],["Rare",225],["Epic",150]]){
    const monster={...epic,rarity};
    const next=dialog.nextStep(monster);
    for(const planner of [live,demo]){
      const result=planner.trialSummary(monster,140);
      assert.deepEqual(structuredClone(result.step),structuredClone(next));
      assert.equal(result.total,total);
      assert.equal(result.shortfall,total-140);
      assert.equal(result.ready,false);
      assert.equal(planner.trialSummary(monster,total).ready,rarity==="Epic");
    }
  }
});
test("every Trial gate is required, even at full shard balance",()=>{
  for(const edit of [{level:99},{wins:149},{training:29},{training:31},{bond:"Trusted Partner"},
      {reserved:true},{busy:true},{trialAllowed:false},{trialAllowed:undefined},{donated:true},{rarity:"missing"}])
    assert.equal(live.trialSummary({...epic,...edit},1000).ready,false);
  for(const balance of [null,undefined,-1,"150",150.1,Infinity]){
    const result=live.trialSummary(epic,balance);
    assert.equal(result.ready,false);assert.equal(result.shortfall,null);
  }
  assert.equal(live.trialSummary(epic,149).shortfall,1);
  assert.equal(live.trialSummary(epic,150).ready,true);
  assert.equal(live.trialSummary({...epic,wins:200},222).shortfall,0);
  for(const rarity of ["Legendary","Mythical"]){
    const result=live.trialSummary({...epic,rarity},150);
    assert.ok(result.finished&&!result.ready&&!result.total&&!result.step);
  }
});
test("projected balances follow the real cost tables, including insufficient stock and separate blockers",()=>{
  const costs=vm.runInNewContext(source.match(/const gearUpgradeCosts=\[[^\]]+\];/)[0]+
    source.match(/function habitatCost\(level\)\{[^}]+\}/)[0]+";({gearUpgradeCosts,habitatCost})");
  for(let tier=0;tier<5;tier++)for(let level=1;level<=5;level++){
    const gear={tier,cost:costs.gearUpgradeCosts[tier]},hab={level,cost:costs.habitatCost(level),residents:12,required:level*3};
    for(const balance of [null,0,4,9,16,24,40,64,90]){
      const plan=live.crystalPlan(balance,gear,hab);
      for(const [option,cost] of [[plan.gear,gear.cost],[plan.habitat,hab.cost],[plan.both,gear.cost&&hab.cost?gear.cost+hab.cost:0]]){
        assert.equal(option.canUse,!!cost&&balance!==null&&balance>=cost);
        assert.equal(option.remaining,option.canUse?balance-cost:null);
        assert.equal(option.shortfall,balance===null||!cost?null:Math.max(0,cost-balance));
      }
    }
  }
  const locked={tier:3,cost:24,locked:true},missing={level:4,cost:40,residents:11,required:12};
  const plan=live.crystalPlan(65,locked,missing);
  assert.equal(plan.both.remaining,1);
  assert.equal(plan.residents,1);
  assert.ok(!plan.both.canUse&&!plan.gear.canUse&&!plan.habitat.canUse);
  for(const n of [-1,"100",1.25,null,NaN]){
    assert.equal(live.crystalPlan(n,{...locked,locked:false},null).gear.canUse,false);
  }
  assert.equal(live.crystalPlan(90,null,null).both.canUse,false);
});

// Minimal DOM fixture. Deliberately fails on HTML injection instead of parsing
// a nickname, and supplies no storage, network, wallet or direct save methods.
class Element{
  constructor(tag){Object.assign(this,{tag,children:[],attrs:{},dataset:{},events:{},textContent:""});}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  setAttribute(name,value){this.attrs[name]=value;}
  set innerHTML(value){assert.fail("Unsafe markup in planner");}
  addEventListener(type,cb){this.events[type]=cb;}
  find(where){return this.all().find(where);}
  all(){return [this,...this.children.flatMap(child=>child.all())];}
  text(){return this.all().map(child=>child.textContent).join(" ");}
  button(text){const el=this.find(el=>el.tag==="button"&&el.textContent===text);assert.ok(el,text);return el;}
  choose(title,value){
    const select=this.find(el=>el.tag==="select"&&el.attrs["aria-label"]===title);
    assert.ok(select,title);select.value=value;select.events.change();
  }
}
const freeze=array=>Object.freeze(array.map(Object.freeze));
function fixture(options={}){
  const root=new Element("div"),actions=[];
  const api=Object.freeze({
    monsters:freeze([epic,{...epic,nickname:"<script>no</script>",rarity:"Common",level:20,training:0,barcode:"two"}]),
    account:true,shards:150,art:()=>new Element("img"),
    crystals:25,stats:freeze([{name:"Speed",count:2}]),essence:4,
    gear:freeze([{id:"a",name:"Fang",tier:3,cost:24,from:"Epic",to:"Legendary",bonus:"+9 → +12"},
      {id:"b",name:"Lens",tier:0,cost:3,locked:true,from:"Common",to:"Uncommon",bonus:"+4 → +6"}]),
    habitats:freeze([{id:"fire",name:"Pyro",level:1,cost:5,residents:3,required:3},
      {id:"wind",name:"Wind",level:4,cost:40,residents:7,required:12}]),
    select:{},action:(...args)=>actions.push(args),...options
  });
  return {root,actions,api};
}
test("Trial controls keep the selected identity and route to the separate review, even with nicknames",()=>{
  const {root,api,actions}=fixture();
  live.trial(root,api);
  assert.equal(api.select.monster,"one");
  root.button("Review Trial").events.click();
  root.choose("Your Scanborn","two");
  assert.match(root.text(),/<script>no<\/script>/);
  root.button("Training Centre").events.click();
  root.button("Use Essence").events.click();
  assert.deepEqual(actions,[["ascend","one"],["train","two"],["essence","two"]]);
  const guest=fixture({account:false});
  live.trial(guest.root,guest.api);
  assert.match(guest.root.text(),/Sign in to check/);
  guest.root.button("Sign in").events.click();
  assert.deepEqual(guest.actions,[["signIn",null]]);
  const empty=fixture({monsters:[]});
  live.trial(empty.root,empty.api);
  empty.root.button("Open scanner").events.click();
  assert.deepEqual(empty.actions,[["scan",null]]);
});
test("a shared balance compares alternatives without paying for either or consuming Stat Crystals",()=>{
  const {root,api,actions}=fixture();
  demo.crystals(root,api);
  assert.match(root.text(),/Both upgrades cost 29 · 4 more crystals needed/);
  assert.match(root.text(),/1 left afterwards/);
  assert.match(root.text(),/20 left afterwards/);
  root.choose("Habitat","wind");
  root.choose("Equipment","b");
  assert.match(root.text(),/5 more residents needed/);
  assert.match(root.text(),/15 more crystals needed/);
  for(const name of ["Review equipment","Review Habitat"]){
    const button=root.button(name);assert.ok(button.disabled);button.events.click();
  }
  assert.equal(actions.length,0);
  root.choose("Equipment","a");
  root.button("Review equipment").events.click();
  root.choose("Habitat","fire");
  root.button("Review Habitat").events.click();
  assert.deepEqual(actions,[["gear","a"],["habitat","fire"]]);
  assert.equal(api.crystals,25);
});
test("large repeated collections keep the native list bounded and route to the chosen receipt",()=>{
  const monsters=freeze(Array.from({length:500},(_,i)=>({...epic,barcode:"ID_"+i})));
  const {root,api,actions}=fixture({monsters,select:{monster:"ID_287"}});
  live.trial(root,api);
  assert.equal(root.all().filter(n=>n.tag==="option").length,60);
  const query=root.find(el=>el.tag==="input");
  query.value="ID_497";query.events.input();
  root.choose("Your Scanborn","ID_497");
  assert.deepEqual(actions,[]);
  root.button("Review Trial").events.click();
  assert.deepEqual(actions,[["ascend","ID_497"]]);
});
