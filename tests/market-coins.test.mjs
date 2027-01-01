import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

// Exercise the real Market, inventory and save handlers in the in-memory game.
// Replace only the account boundary, so no wallet or live save can be reached.
const read=file=>readFileSync(new URL(file,import.meta.url),"utf8");
const smoke=read("battle-smoke.test.cjs");
const script=read("../script.js").replace("window.ScanbornTokens?.mount()",
  "({open(){},leave(){},refresh(){},inventoryLocked:()=>window.waitingForBundle})");
const start=smoke.indexOf("function createGame("),end=smoke.indexOf("async function startGame(",start);
assert.ok(start>0&&end>start);
const create=vm.runInNewContext(smoke.slice(start,end)+"\ncreateGame",{script,assert,vm,URLSearchParams,queueMicrotask});
const partner={barcode:"5901234123457",name:"Emberfang",familyId:"fire",level:1,rarity:"Common"};
function game(coins,items={},options={}){
  const app=create(JSON.stringify([partner]),"",null,null,JSON.stringify(items),null,null,null,null,{coins,...options});
  app.browserWindow.showSection("marketplaceSection");
  const cards=()=>app.el("marketplaceList").children;
  const category=name=>{
    const panel=app.el("marketSupplies");
    panel.dataset.category=name;
    panel.onchange();
    return Array.from(cards()).filter(card=>!card.hidden).map(card=>card.dataset.offer);
  };
  function offer(id){
    const card=cards().find(card=>card.dataset.offer===id);
    const field=kind=>card.children.find(child=>child.id===kind);
    const quantity=size=>{
      const choice=field("div").children.map(label=>label.children[0]).find(input=>input.value===String(size));
      assert.ok(choice&&!choice.disabled);
      choice.checked=true;
      choice.onchange();
    };
    return {buy:field("button"),stat:field("select"),note:field("small"),quantity};
  }
  return {...app,category,offer,coins:()=>JSON.parse(app.storage.get("monsterHunterEconomy")),
    bag:()=>JSON.parse(app.storage.get("monsterInventory")),status:()=>app.el("marketplaceStatus").textContent};
}

test("HC categories partition the six offers and leave single purchases at their existing prices",async()=>{
  const app=game(165,{}, {confirm:()=>assert.fail("Ordinary single purchases need no prompt")});
  assert.equal(app.status(),"");
  assert.deepEqual(app.category("battle"),["potion","battery","shield"]);
  assert.deepEqual(app.category("training"),["training","prism","chip"]);
  assert.equal(app.coins(),165);
  for(const [id,price] of [["potion",30],["battery",40],["shield",35],["training",60]]){
    app.category(id==="training"?"training":"battle");
    const {buy}=app.offer(id);
    assert.equal(buy.textContent,"BUY • "+price+" HC");
    await buy.click();
    assert.equal(app.bag()[id],1);
  }
  assert.equal(app.coins(),0);
  assert.equal(app.category("all").length,6);
});

test("batch checkout confirms the exact amount, supports cancel and settles each quote once",async()=>{
  let accept=false;
  const app=game(400,{shield:2},{confirm:text=>{
    assert.match(text,/5 × SHIELD CAPSULE for 175 HC.*225 HC left/);
    return accept;
  }});
  const offer=app.offer("shield");
  offer.quantity(5);
  assert.match(offer.buy.textContent,/5.*175 HC/);
  await offer.buy.click();
  assert.equal(app.coins(),400);
  assert.equal(app.bag().shield,2);
  accept=true;
  await offer.buy.click();
  await offer.buy.click();
  assert.equal(app.coins(),225);
  assert.equal(app.bag().shield,7);
  assert.match(app.status(),/175 HC spent/);
});

test("an immediate second tap on the replacement card cannot buy another item",()=>{
  const app=game(300);
  app.offer("potion").buy.onclick({timeStamp:1500});
  app.offer("potion").buy.onclick({timeStamp:1600});
  assert.equal(app.coins(),270);
  assert.equal(app.bag().potion,1);
  app.offer("potion").buy.onclick({timeStamp:2000});
  assert.equal(app.coins(),240);
  assert.equal(app.bag().potion,2);
});

test("Max respects available HC and the inventory cap, including the selected Prism stat",async()=>{
  const app=game(1900,{stat_speed:9997});
  const prism=app.offer("prism");
  prism.quantity("max");
  assert.match(prism.buy.textContent,/3.*1500 HC/);
  prism.stat.value="speed";
  prism.stat.onchange();
  assert.match(prism.buy.textContent,/2.*1000 HC/);
  await prism.buy.click();
  assert.equal(app.bag().stat_speed,9999);
  assert.equal(app.bag().stat_hp,0);
  assert.equal(app.coins(),900);
  const full=app.offer("prism");
  full.stat.value="speed";full.stat.onchange();
  assert.equal(full.buy.disabled,true);
  assert.match(full.note.textContent,/full/);
  const essence=app.offer("training");
  essence.quantity(10);
  await essence.buy.click();
  assert.equal(app.bag().training,10);
  const battery=app.offer("battery");
  battery.quantity(10);
  assert.match(battery.note.textContent,/100 more HC needed/);
  assert.equal(battery.buy.disabled,true);
  battery.quantity("max");
  await battery.buy.click();
  assert.equal(app.bag().battery,7);
  assert.equal(app.coins(),20);
});

test("stale confirmations and unsettled bundle or rank claims cannot spend HC",async()=>{
  const app=game(400,{},{confirm:()=>{app.storage.set("monsterHunterEconomy","600");return true;}});
  const stock=app.offer("battery");
  stock.quantity("max");await stock.buy.click();
  assert.equal(app.coins(),600);
  assert.equal(app.bag().battery,undefined);
  assert.match(app.status(),/save changed/);
  const waiting=game(900);
  waiting.browserWindow.waitingForBundle=true;
  await waiting.offer("potion").buy.click();
  assert.equal(waiting.coins(),900);
  assert.match(waiting.status(),/pending Seeker Token exchange/);
  const missions={day:"2026-01-01",scans:0,wins:0,evolutions:0,lifetimeWins:0,claimed:[],achievements:[],
    seekerXP:100,seekerClaimedRank:1,seekerPendingRank:{rank:2,coinsBefore:1000,version:2}};
  const pending=game(1000,{},{missions});
  for(const id of pending.category("all")){
    assert.equal(pending.offer(id).buy.disabled,true);
    assert.match(pending.offer(id).note.textContent,/rank reward/);
  }
  assert.equal(pending.coins(),1000);
});

test("a rejected bag write refunds the entire batch and a rejected debit adds no items",async()=>{
  for(const key of ["monsterInventory","monsterHunterEconomy"]){
    const app=game(300,{potion:9});
    const write=app.localStorage.setItem;
    app.localStorage.setItem=function(k,v){
      if(k===key)throw Error("storage unavailable");
      return write.call(this,k,v);
    };
    const offer=app.offer("potion");
    offer.quantity(10);
    await offer.buy.click();
    assert.equal(app.bag().potion,9);
    assert.equal(app.coins(),300);
    assert.match(app.status(),key==="monsterInventory"?/refunded/:/Unable to spend/);
  }
});
