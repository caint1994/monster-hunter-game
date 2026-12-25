import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import {renderWildBattlePanel} from "../wild-battle-panel.mjs";

const source=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const metrics=source("script.js").match(/function renderBattleMetrics\([\s\S]*?\n}/)[0];
const online=source("online-battle-view.js");
function fixture(){
  const nodes=new Map();
  const document={
    getElementById(id){
      if(!nodes.has(id))nodes.set(id,this.createElement("div"));
      return nodes.get(id);
    },
    createElement(tag){
      return {tag,ownerDocument:this,children:[],style:{},textContent:"",
        append(...items){this.children.push(...items);},
        replaceChildren(...items){this.children=items;},
        addEventListener(name,fn){this[name]=fn;}
      };
    }
  };
  const context=vm.createContext({document,window:{}});
  vm.runInContext(metrics+"\n"+online,context);
  return {document,get:id=>document.getElementById(id),renderMetrics:context.renderBattleMetrics,
    renderOnline:context.window.ScanbornOnlineBattleView.renderResult};
}
function cards(overview){
  return Object.fromEntries(overview.children.filter(node=>node.className==="battle-result-metric")
    .map(row=>row.children.map(part=>part.textContent)));
}

test("scanner totals and breakdown use only the saved server receipt, even when reopened",()=>{
  const {get,renderMetrics}=fixture(),root=get("secureWildBattlePanel");
  const receipt={outcome:"won",coins:20,seekerXP:15,masteryCount:1,
    monsterXP:[{barcode:"member",xp:34,levels:1},{xp:11,levels:0}]};
  const view={encounter:{id:"test"},battle:{state:{squad:[{barcode:"member",species:"Tideclaw"}]}},receipt};
  const before=JSON.stringify(view);
  let reloaded=null;
  for(let i=0;i<2;i++)renderWildBattlePanel({root,view,renderMetrics,execute:fn=>fn(),onReload:r=>{reloaded=r;}});
  assert.equal(JSON.stringify(view),before);
  assert.equal(reloaded,null);
  assert.equal(root.children.length,1);
  const result=root.children[0];
  assert.match(result.className,/secure-wild-result battle-result victory/);
  assert.deepEqual(cards(result.children.find(c=>c.className==="battle-result-overview")),
    {"Squad EXP":"+45","Honour Coins":"+20 HC","Seeker EXP":"+15","Levels gained":"1"});
  const detail=result.children.find(c=>c.tag==="details");
  assert.match(detail.children[1].textContent,/Tideclaw · \+34 EXP · Levels gained 1/);
  assert.match(detail.children[2].textContent,/\+11 EXP · Levels gained 0/);
  result.children.find(c=>c.tag==="button").click();
  assert.equal(reloaded,receipt);
});

test("older scanner receipts without a battle or EXP fields cannot invent a reward",()=>{
  const {get,renderMetrics}=fixture(),root=get("secureWildBattlePanel");
  renderWildBattlePanel({root,view:{encounter:{},receipt:{outcome:"lost",coins:0}},renderMetrics});
  const result=root.children.find(c=>c.className?.includes("secure-wild-result"));
  assert.match(result.className,/defeat/);
  assert.deepEqual(cards(result.children.find(c=>c.className==="battle-result-overview")),
    {"Squad EXP":"—","Honour Coins":"+0 HC","Seeker EXP":"—","Levels gained":"—"});
});

test("friend and online matches clear earlier rewards without granting local progression",()=>{
  const {document,get,renderMetrics,renderOnline}=fixture();
  const overview=get("battleResultOverview");
  renderMetrics(overview,"+34","+20 HC","+10","1");
  for(const mode of ["casual","competitive"])for(const channel of ["friend","online"]){
    for(const result of ["Victory","Defeat","Draw"]){
      renderOnline(document,Object.freeze({mode,channel,result}),renderMetrics);
      assert.deepEqual(cards(overview),{"Squad EXP":"+0","Honour Coins":"+0 HC","Seeker EXP":"+0","Levels gained":"0"});
      assert.match(overview.children.at(-1).textContent,mode==="casual"?/Level 50/:/Competitive/);
      assert.equal(get("battleResult").className,"battle-result"+(result==="Draw"?"":" "+result.toLowerCase()));
    }
  }
});
