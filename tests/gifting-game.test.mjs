import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";

const script = readFileSync(new URL("../script.js", import.meta.url), "utf8");
function actualFunction(name, next) {
  const start = script.indexOf("function " + name + "(");
  const end = script.indexOf(next, start);
  assert.ok(start >= 0 && end > start);
  return script.slice(start, end);
}

test("browser-back restoration reloads account gameplay, while guest and test mode stay local", () => {
  for (const [query,testMode,expected] of [["account=1",false,1],["",false,0],["account=1&test=1",true,0]]) {
    let reloads=0;
    const context=vm.createContext({launchParams:new URLSearchParams(query),testMode,location:{reload:()=>reloads++}});
    vm.runInContext(actualFunction("reloadAccountAfterRestore","window.addEventListener"),context);
    context.reloadAccountAfterRestore({persisted:false});
    assert.equal(reloads,0);
    context.reloadAccountAfterRestore({persisted:true});
    assert.equal(reloads,expected);
  }
});

test("gifted monsters retain stable individual potential without changing mythical or enemy rules", () => {
  const context = vm.createContext({});
  vm.runInContext(actualFunction("rewardHash", "function barcodeClaimed") +
    actualFunction("individualPotential", "function isMasterTrained") +
    actualFunction("trainingAllocation", "function monsterStats"), context);
  const potentials = new Set();
  for (let i = 0; i < 100; i++) {
    const monster = {barcode: "GIFT-11111111-1111-4111-8111-111111111111-" + i, rarity: "Epic"};
    for (const stat of ["hp", "attack", "defence", "specialAttack", "specialDefence", "speed"]) {
      const value = context.individualPotential(monster, stat);
      assert.ok(Number.isInteger(value) && value >= 0 && value <= 8);
      assert.equal(value, context.individualPotential({...monster, level: 100}, stat));
      assert.equal(context.individualPotential({...monster, rarity: "Mythical"}, stat), 0);
      potentials.add(value);
    }
  }
  assert.ok(potentials.size > 1);
  assert.equal(context.individualPotential({barcode:"BATTLE OPPONENT",rarity:"Epic"},"attack"),0);
});

function noticeContext(request) {
  const elements = Object.fromEntries(["accountGiftLink", "giftNotice", "giftNoticeLink"].map(id => [id,{hidden:true,textContent:""}]));
  const context = vm.createContext({accountGiftRequest:request,giftRefreshBusy:false,document:{hidden:false,getElementById:id=>elements[id]}});
  const start = script.indexOf("async function refreshGiftNotice(");
  const end = script.indexOf("  let communityHunt;", start);
  vm.runInContext(script.slice(start,end),context);
  return {context,elements};
}

test("game notification counts pending gifts and hides a cleared inbox", async () => {
  const {context,elements} = noticeContext(async()=>[{id:"1"},{id:"2"}]);
  await context.refreshGiftNotice();
  assert.equal(elements.accountGiftLink.textContent,"Gifts (2)");
  assert.equal(elements.giftNotice.hidden,false);
  assert.match(elements.giftNoticeLink.textContent,/2 gifts are waiting/);
  context.accountGiftRequest=async()=>[];
  await context.refreshGiftNotice();
  assert.equal(elements.giftNotice.hidden,true);
  assert.equal(elements.accountGiftLink.textContent,"Gifts");
});

test("guest and hidden pages do not poll gifts; stale account responses are ignored", async () => {
  const guest = noticeContext(null);
  await guest.context.refreshGiftNotice();
  assert.equal(guest.elements.giftNotice.hidden,true);
  let calls=0;
  const hidden=noticeContext(async()=>{calls++;return[];});
  hidden.context.document.hidden=true;
  await hidden.context.refreshGiftNotice();
  assert.equal(calls,0);
  let release;
  const changed=noticeContext(()=>new Promise(resolve=>{release=resolve;}));
  const work=changed.context.refreshGiftNotice();
  changed.context.accountGiftRequest=null;
  release([{id:"1"}]);
  await work;
  assert.equal(changed.elements.giftNotice.hidden,true);
  assert.equal(changed.elements.accountGiftLink.textContent,"");
});
