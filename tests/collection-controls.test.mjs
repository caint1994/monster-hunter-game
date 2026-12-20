import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const js=readFileSync(new URL("../script.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const css=readFileSync(new URL("../style.css",import.meta.url),"utf8");

function extract(name,next){
  const start=js.indexOf("function "+name+"(");
  assert.ok(start>=0,name+" missing from game");
  const finish=js.indexOf(next,start);
  assert.ok(finish>start,"end of "+name+" missing");
  return js.slice(start,finish);
}
const code=extract("filterVisibleCollection","function renderCollection")+
  extract("pinnedMonsters","function togglePinnedMonster")+
  extract("togglePinnedMonster","const pinnedFilterButton");

function harness(){
  const storage=new Map();
  const monsters=[
    {barcode:"100",name:"Emberfang",nickname:"Flare",type:"fire",role:"attacker",rarity:"Common",level:1},
    {barcode:"200",name:"Tideclaw",type:"water",role:"tank",rarity:"Rare",level:15},
    {barcode:"300",name:"Voltbit",type:"electric",role:"support",rarity:"Legendary",level:40},
    {barcode:"400",name:"Oakling",type:"earth",role:"tank",rarity:"Epic",level:27}
  ];
  const ctx=vm.createContext({collection:monsters,pinnedMonsterKey:"scanbornPinnedMonsters",
    gameStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
    getRole:m=>m.role,getBattleType:m=>m.type,battleElements:m=>[m.type],
    getStageName:level=>level<10?"BABY":level<25?"TEEN":"ADULT",
    renderCollection:()=>ctx.renderCount++,renderCount:0,
    reserveNotice:message=>ctx.notice=message,confirm:message=>{ctx.confirmMessages.push(message);return ctx.confirmChoice;},confirmMessages:[],confirmChoice:true,Set,JSON,String});
  vm.runInContext(code,ctx);
  const filter=options=>Array.from(ctx.filterVisibleCollection(monsters,options),m=>m.barcode);
  return {ctx,monsters,storage,filter};
}
test("collection filter controls are present and are keyboard-accessible native selects",()=>{
  for(const id of ["collectionTypeFilter","collectionRarityFilter","collectionRoleFilter","collectionSort"]){
    assert.match(html,new RegExp('<select id="'+id+'"'));
  }
  assert.doesNotMatch(html,/<select id="collectionStageFilter"/);
  assert.match(html,/id="collectionSearch" type="search"/);
  assert.match(html,/id="collectionClearFilters" type="button"/);
  assert.match(html,/id="collectionPinnedFilter" type="button" aria-pressed="false"/);
});
test("element, rarity and legacy stage helper select the correct members",()=>{
  const h=harness();
  assert.deepEqual(h.filter({type:"fire"}),["100"]);
  assert.deepEqual(h.filter({rarity:"Legendary"}),["300"]);
  assert.deepEqual(h.filter({stage:"TEEN"}),["200"]);
  assert.deepEqual(h.filter({stage:"ADULT"}),["300","400"]);
});
test("combined filters and role never expose a non-matching monster",()=>{
  const h=harness();
  assert.deepEqual(h.filter({type:"earth",rarity:"Epic",stage:"ADULT",role:"tank"}),["400"]);
  assert.deepEqual(h.filter({type:"earth",rarity:"Epic",stage:"BABY"}),[]);
});
test("search handles case, nickname and barcode and preserves input data",()=>{
  const h=harness();
  const snapshot=JSON.stringify(h.monsters);
  assert.deepEqual(h.filter({search:"FLARE"}),["100"]);
  assert.deepEqual(h.filter({search:"tide"}),["200"]);
  assert.deepEqual(h.filter({search:"300"}),["300"]);
  assert.equal(JSON.stringify(h.monsters),snapshot);
});
test("pin toggle persists only barcodes and toggling does not change monster saves",()=>{
  const h=harness(),before=JSON.stringify(h.monsters);
  h.ctx.togglePinnedMonster(h.monsters[0]);
  assert.equal(h.storage.get("scanbornPinnedMonsters"),'["100"]');
  assert.deepEqual(h.filter({pinnedOnly:true,pinned:h.ctx.pinnedMonsters()}),["100"]);
  assert.equal(h.ctx.confirmMessages.length,0,"pinning does not require confirmation");
  h.ctx.confirmChoice=false;
  h.ctx.togglePinnedMonster(h.monsters[0]);
  assert.match(h.ctx.confirmMessages[0],/remove|no longer have pin protection/i);
  assert.equal(h.storage.get("scanbornPinnedMonsters"),'["100"]',"cancel preserves pin protection");
  assert.equal(h.ctx.renderCount,1,"cancel leaves collection unchanged");
  h.ctx.confirmChoice=true;
  h.ctx.togglePinnedMonster(h.monsters[0]);
  assert.equal(h.ctx.confirmMessages.length,2);
  assert.equal(h.storage.get("scanbornPinnedMonsters"),"[]");
  assert.equal(JSON.stringify(h.monsters),before);
  assert.equal(h.ctx.renderCount,2);
});
test("pinned-only combines with rarity and empty pinned list returns nothing",()=>{
  const h=harness();
  assert.deepEqual(h.filter({pinnedOnly:true,pinned:h.ctx.pinnedMonsters()}),[]);
  h.ctx.togglePinnedMonster(h.monsters[1]);h.ctx.togglePinnedMonster(h.monsters[2]);
  assert.deepEqual(h.filter({pinnedOnly:true,pinned:h.ctx.pinnedMonsters(),rarity:"Legendary"}),["300"]);
});
test("malformed pinned preferences fall back safely without overwriting collection",()=>{
  const h=harness();
  h.storage.set("scanbornPinnedMonsters","{bad");
  assert.equal(h.ctx.pinnedMonsters().size,0);
  h.storage.set("scanbornPinnedMonsters",JSON.stringify([123]));
  assert.equal(h.ctx.pinnedMonsters().size,0);
  assert.equal(h.monsters.length,4);
});
test("clear filters and live search are wired to re-render the collection",()=>{
  assert.match(js,/getElementById\("collectionClearFilters"\)\?\.addEventListener\("click"/);
  assert.match(js,/if\(search\)search\.value=""/);
  assert.match(js,/pinnedOnly=false;\s*collectionFiltersChanged\(\)/);
  assert.match(js,/collectionSearch\.addEventListener\("input",collectionFiltersChanged\)/);
});
test("iPhone-sized controls meet minimum 44px touch height and avoid small input text",()=>{
  assert.match(html,/id="collectionSearch"[^>]*min-height:44px;font-size:16px/);
  assert.match(css,/\.collection-filters select,[\s\S]*?min-height:\s*44px;[\s\S]*?font-size:\s*16px;/);
  assert.match(css,/\.collection-favourite-toolbar button\{[^}]*min-height:44px/);
});

test("bulk release rows use non-shrinking intrinsic heights and visibly wrap all metadata",()=>{
 const list=css.match(/#bulkReleaseList\{([^}]+)\}/)?.[1];
 const row=css.match(/\.bulk-release-row\{([^}]+)\}/)?.[1];
 const contents=css.match(/\.bulk-release-row>div\{([^}]+)\}/)?.[1];
 const labels=css.match(/\.bulk-release-row strong,\.bulk-release-row small\{([^}]+)\}/)?.[1];
 assert.match(list,/display:flex;flex-direction:column/);
 assert.match(list,/overflow:auto/);
 assert.match(row,/flex:0 0 auto/);
 assert.match(row,/height:auto;max-height:none/);
 assert.match(contents,/flex:1 1 0%;min-width:0/);
 assert.match(labels,/white-space:normal;overflow-wrap:anywhere/);
});
