import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";

const source=readFileSync(new URL("../seeker-honours.js",import.meta.url),"utf8");
// The module has no storage, scanner, wallet or network access. Give it only
// the small DOM surface and action callback used by the live game.
class Element {
  constructor(tag) {
    this.tag=tag;this.dataset={};this.children=[];this.className="";this.attrs={};
    this.classList={add:token=>{this.className+=" "+token;},
      remove:token=>{this.className=this.className.split(" ").filter(t=>t!==token).join(" ");}};
  }
  append(...kids){for(const child of kids){child.parent=this;this.children.push(child);}}
  prepend(child){child.parent=this;this.children.unshift(child);}
  remove(){this.parent.children=this.parent.children.filter(c=>c!==this);}
  replaceChildren(...kids){this.children=[];this.append(...kids);}
  setAttribute(k,v){this.attrs[k]=String(v);}
  set innerHTML(_){throw Error("Seeker names must be text");}
  all() {return [this,...this.children.flatMap(c=>c.all())];}
  byLabel(label){return this.all().find(el=>el.attrs["aria-label"]?.startsWith(label));}
  byText(text){return this.all().find(el=>el.textContent===text);}
}
const window={};
const document={createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag)};
vm.runInNewContext(source,{document,window});
const h=window.ScanbornHonours;
const plain={frame:0,plume:0},full={frame:15,plume:5};
const state=Object.freeze({mastered:15,feathers:5,awakened:true,name:"<img src=x>"});

test("legacy saves need no appearance field and only defined choices can be saved",()=>{
  assert.equal(h.valid(undefined),true);
  assert.equal(h.allowed(undefined,state),false);
  for (const choice of [null,[],0,false,"",{}, {frame:1}, {frame:1,plume:"0"},
    {frame:3,plume:0},{...full,featherTokens:["x"]},{...full,plume:4},Object.create(full)]){
    assert.equal(h.valid(choice),false);
    assert.equal(h.allowed(choice,state),false);
  }
  for (const frame of [0,1,5,10,15]) for (const plume of [0,1,3,5]) {
    assert.equal(h.valid({frame,plume}),true);
    assert.equal(h.allowed({frame,plume},state),true);
  }
});

test("each combination is gated by existing medals and genuinely spare Feathers",()=>{
  for(let mastered=0;mastered<=15;mastered++)for(let feathers=0;feathers<=7;feathers++){
    for(const awakened of [false,true]){
      const api=Object.freeze({mastered,feathers,awakened});
      const spare=Math.max(0,feathers-(awakened?0:1));
      assert.equal(h.spare(api),spare);
      for (const frame of [0,1,5,10,15]) for (const plume of [0,1,3,5]){
        assert.equal(h.allowed({frame,plume},api),mastered>=frame&&spare>=plume);
      }
    }
  }
  assert.equal(h.allowed({frame:0,plume:1},{feathers:1,awakened:"true"}),false);
  for(const bad of [undefined,null,-1,1.5,NaN,Infinity,"4"]){
    assert.equal(h.allowed(plain,{mastered:bad,feathers:bad}),true);
    assert.equal(h.allowed({frame:0,plume:1},{feathers:bad}),false);
    assert.equal(h.allowed({frame:1,plume:0},{mastered:bad}),false);
    assert.equal(h.spare({feathers:bad}),null);
  }
});

test("Home and profile retain their contents across redraws, verification loss and removal",()=>{
  const name=new Element("strong"),icon=new Element("i");
  name.textContent=state.name;name.append(icon);
  const dressed=Object.freeze({...state,honours:Object.freeze(full)});
  h.badge(name,dressed);h.badge(name,dressed);
  assert.deepEqual(name.children.map(n=>n.tag),["svg","i","svg"]);
  assert.equal(name.textContent,state.name);
  const offline={...dressed,feathers:null};
  h.badge(name,offline);
  assert.deepEqual(name.children.map(n=>n.tag),["svg","i"]);
  assert.equal(h.allowed({frame:5,plume:5},offline),true);
  assert.equal(h.allowed({frame:5,plume:3},offline),false);
  assert.equal(h.allowed({frame:0,plume:5},{...dressed,feathers:1}),false);
  h.badge(name,{...dressed,mastered:0,feathers:0});
  assert.deepEqual(name.children,[icon]);
  assert.equal(name.dataset.shFrame,undefined);
  h.badge(name,dressed);h.badge(name,{...dressed,honours:plain});
  assert.deepEqual(name.children,[icon]);
});

function studio(values) {
  const events=[],root=new Element("main");
  const api=Object.freeze({...state,...values,action:(name,choice)=>events.push([name,choice&&{...choice}])});
  h.render(root,api);
  return {root,events,api};
}
test("locked previews and deselection never trigger a spend or a save",()=>{
  const {root,events}=studio({mastered:4,feathers:1,awakened:false});
  assert.ok(root.byText(state.name));
  root.byLabel("Tide frame").onclick();
  assert.equal(root.byText("Locked").disabled,true);
  root.byText("Locked").onclick();
  root.byLabel("Grove frame").onclick();
  root.byLabel("Dawn plume").onclick();
  root.byText("Locked").onclick();
  assert.deepEqual(events,[]);
  root.byLabel("Dawn plume").onclick();
  root.byText("Wear look").onclick();
  assert.deepEqual(events,[["wear",{frame:1,plume:0}]]);
});

test("editing is explicit and sends only the new look, with separate destination actions",()=>{
  const honours=Object.freeze({frame:5,plume:1});
  const {root,events}=studio({honours});
  assert.equal(root.byText("Equipped").disabled,true);
  root.byLabel("Crown frame").onclick();
  root.byLabel("Zenith plume").onclick();
  assert.deepEqual(events,[]);
  root.byText("Wear look").onclick();
  root.byText("Clear look").onclick();
  assert.deepEqual(events,[["wear",full]]);
  root.byText("Remove look").onclick();
  root.byText("Habitats").onclick();root.byText("Aureign").onclick();
  assert.deepEqual(events,[["wear",full],["wear",plain],["habitats",undefined],["aureign",undefined]]);
  assert.deepEqual(honours,{frame:5,plume:1});
});
