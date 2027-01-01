const test=require("node:test");
const assert=require("node:assert/strict");
const {normalize,fromProfile,updateProfile}=require("../seeker-avatar.js");
const fs=require("node:fs");
const path=require("node:path");
test("all V4 choices have strict safe defaults",()=>{
  const raw={sex:1,hair:5,hairColor:2,skinColor:4,eyeColor:3,jacket:2,trousers:1,boots:5,headgear:"cap",neck:"scarf",wrist:"scanner",waist:"pouch",gloves:"fingerless"};
  assert.deepEqual(normalize(raw),raw);
  const hostile=JSON.parse('{"sex":3,"hair":999,"hairColor":"4","jacket":-1,"headgear":"<script>","gloves":"all","__proto__":{"bad":1}}');
  assert.deepEqual(normalize(hostile),normalize(null));
  assert.deepEqual(normalize([]),normalize(null));
});
test("legacy profile is mapped to V4 automatically without modifying saved data until save",()=>{
  const profile={name:"Seeker",favourite:"123",appearance:{hair:"#171923",skin:"#a96848",eyes:"#3279a8",style:"short",body:"athletic",outfit:"#b74c48",outfitStyle:"trail vest",trousers:"#82715a",boots:"#e0e4e9",accessory:"scanner"},cosmetic:"Arena Hunter"};
  const before=JSON.stringify(profile);
  const choices=fromProfile(profile);
  assert.deepEqual({hair:choices.hair,hairColor:choices.hairColor,skinColor:choices.skinColor,eyeColor:choices.eyeColor,jacket:choices.jacket,trousers:choices.trousers,boots:choices.boots,wrist:choices.wrist},{hair:2,hairColor:1,skinColor:4,eyeColor:3,jacket:1,trousers:4,boots:3,wrist:"scanner"});
  assert.equal(JSON.stringify(profile),before);
  const next=updateProfile(profile,choices,true);
  assert.equal(next.avatarV4.enabled,true);
  assert.deepEqual(next.appearance,profile.appearance);
  assert.equal(next.cosmetic,profile.cosmetic);
  assert.equal(next.favourite,profile.favourite);
  assert.equal(next.name,profile.name);
  assert.deepEqual(fromProfile(next),choices);
  assert.equal(JSON.stringify(profile),before);
});
test("previously disabled V4 choices are used and saved as active; future formats survive",()=>{
  const profile={name:"Test",appearance:{style:"spiky"},cosmetic:"Champion Hunter"};
  const state=normalize({sex:1,hair:2,gloves:"fingerless",boots:5});
  const opted=updateProfile(profile,state,true);
  const disabled={...opted,avatarV4:{...opted.avatarV4,enabled:false}};
  assert.deepEqual(fromProfile(disabled),state);
  assert.deepEqual(updateProfile(disabled,fromProfile(disabled),false),opted);
  const future={...profile,avatarV4:{version:2,enabled:true,options:{a:123}}};
  assert.deepEqual(updateProfile(future,state,true),future);
});
test("existing account snapshot accepts new avatar with no new key or rank changes",async()=>{
  const {snapshot,validateSnapshot,SAVE_KEYS}=await import("../cloud-save.mjs");
  const profile={name:"Test",appearance:{style:"spiky"},cosmetic:"Rookie Hunter"};
  const avatar=updateProfile(profile,{sex:1,jacket:4,trousers:3,boots:2,headgear:"goggles"},true);
  const before={monsterCollection:JSON.stringify([{barcode:"1",level:12}]),monsterHunterMissions:JSON.stringify({seekerXP:4444,lifetimeWins:23}),monsterDiscoveryExpansion:JSON.stringify({profile,claims:{a:true}})};
  const after={...before,monsterDiscoveryExpansion:JSON.stringify({profile:avatar,claims:{a:true}})};
  const saved=snapshot({getItem:key=>after[key]??null});
  const restored=validateSnapshot(JSON.parse(JSON.stringify(saved)));
  assert.equal(Object.keys(restored.data).length,SAVE_KEYS.length);
  assert.deepEqual(JSON.parse(restored.data.monsterDiscoveryExpansion),{profile:avatar,claims:{a:true}});
  assert.equal(restored.data.monsterHunterMissions,before.monsterHunterMissions);
  assert.equal(restored.data.monsterCollection,before.monsterCollection);
});
test("six real assets and module load before the existing game",()=>{
  const source=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
  assert.ok(source.indexOf('src="seeker-avatar.js?')>=0);
  assert.ok(source.indexOf('src="seeker-avatar.js?')<source.indexOf('src="script.js?'));
  for(const file of ["pieces1","pieces2","faces","wigs","access","gloves"]){
    const bytes=fs.readFileSync(path.join(__dirname,"../assets/seeker",file+".webp"));
    assert.equal(bytes.toString("ascii",0,4),"RIFF");
    assert.equal(bytes.toString("ascii",8,12),"WEBP");
  }
});
test("V4-only creator migrates existing users, preserves wardrobe choices and removes all classic options",()=>{
  const vm=require("node:vm");
  const realSource=fs.readFileSync(path.join(__dirname,"../script.js"),"utf8");
  const moduleSource=fs.readFileSync(path.join(__dirname,"../seeker-avatar.js"),"utf8");
  const section=(a,b)=>realSource.slice(realSource.indexOf(a),realSource.indexOf(b,realSource.indexOf(a)+1));
  class Elem{
    constructor(tag){this.tag=tag;this.children=[];this.value="";this.textContent="";this.className="";this.attrs={};this.events={};this.parentNode=null;this.classList={toggle:(name,flag)=>{this.className=this.className.split(" ").filter(x=>x!==name).concat(flag?[name]:[]).join(" ")}};if(tag==="dialog"){this.open=false;this.showModal=()=>{this.open=true};this.close=()=>{this.open=false;this.events.close?.()};}}
    detach(el){if(el.parentNode){el.parentNode.children=el.parentNode.children.filter(x=>x!==el);el.parentNode=null;}}
    append(...els){for(const el of els){this.detach(el);this.children.push(el);el.parentNode=this;}}
    prepend(...els){for(const el of els)this.detach(el);this.children.unshift(...els);for(const el of els)el.parentNode=this;}
    replaceChildren(...els){for(const child of this.children)child.parentNode=null;this.children=[];this.append(...els);}
    insertBefore(el,before){this.detach(el);this.children.splice(this.children.indexOf(before),0,el);el.parentNode=this;}
    addEventListener(k,fn){this.events[k]=fn;}
    focus(){}
    setAttribute(k,v){this.attrs[k]=v;}
    querySelector(selector){const all=e=>[e,...e.children.flatMap(all)];return all(this).slice(1).find(e=>selector.startsWith(".")?e.className.split(" ").includes(selector.slice(1)):selector.startsWith("#")&&e.id===selector.slice(1))||null;}
    get isConnected(){return false;}
  }
  const root=new Elem("main"),home=new Elem("section"),battle=new Elem("div"),result=new Elem("div");
  const nodes={hunterProfileList:root,homeSection:home,battleSetupIdentity:battle};
  const original={name:"Cain",favourite:"",appearance:{style:"spiky",outfit:"#287eab"},cosmetic:"Arena Hunter"};
  const expansion={profile:original,claims:{x:{kind:"equipment"}},rivalCleared:12};
  let saves=0,navigation=null,rewards=2;
  const all=e=>[e,...e.children.flatMap(all)];
  const sandbox=vm.createContext({
    window:{showSection:id=>{navigation=id}},document:{createElement:t=>new Elem(t),getElementById:id=>nodes[id]||[root,home,battle,result].flatMap(all).find(e=>e.id===id)},
    Image:class{set src(_){this.onerror()}},URL,console,
    expansion,expansionWritable:true,collection:[],missionState:{lifetimeWins:12,achievements:[]},bossMedals:new Set(),championshipWins:0,regions:[],
    renderSeekerProgress:()=>{},hunterRank:()=>({rank:18,title:"Seeker",minimum:450,next:950}),hunterPoints:()=>500,seekerRewardsReady:()=>rewards,uniqueDiscoveryCount:()=>5,towerBest:()=>1,
    hunterCosmetics:()=>[["Rookie Hunter","#287eab",true,"Default"],["Arena Hunter","#000",true,"Rank"]],
    hunterAvatar:()=>new Elem("svg"),rivalCleared:()=>12,standardCleared:()=>20,animateHunter:()=>{},
    researchTitle:()=>null,accountHuntRequest:null,readBossBadge:null,featherAccount:null
  });
  sandbox.saveExpansion=next=>{saves++;sandbox.expansion=next;return true;};
  vm.runInContext(moduleSource,sandbox);
  vm.runInContext(section("  function seekerStyleState(","  function goalSnapshot(")+
    section("  const hunterAppearanceOptions =","  // Premium ownership")+section("  function renderHunterProfile(){","  async function renderClubBossBadge("),sandbox);
  const byText=(e,t)=>all(e).find(x=>x.textContent===t);
  sandbox.renderHunterProfile();
  assert.equal(saves,0);
  assert.equal(sandbox.expansion.profile,original);
  const detailed=all(root).find(x=>x.className.includes("seeker-layered-controls"));
  assert.ok(detailed);
  assert.equal(byText(root,"Use detailed anime avatar"),undefined);
  assert.equal(byText(root,"Switch to classic avatar"),undefined);
  assert.equal(byText(root,"UNLOCKABLE SEEKER OUTFITS"),undefined);
  assert.equal(all(root).some(x=>x.tag==="svg"),false);
  assert.ok(all(root).some(x=>x.className.includes("seeker-raster-avatar")));
  const choose=(label,value)=>{const select=byText(detailed,label).children[0];select.value=value;select.onchange();};
  const open=byText(root,"Full-screen editor");
  const dialog=all(root).find(x=>x.tag==="dialog");
  const preview=all(root).find(x=>x.className.includes("seeker-raster-avatar"));
  assert.ok(open&&dialog&&preview);
  open.onclick();
  assert.equal(dialog.open,true);
  assert.ok(all(dialog).includes(detailed));
  assert.ok(all(dialog).includes(byText(root,"SAVE PROFILE")));
  assert.equal(all(root).filter(x=>x.className.includes("seeker-raster-avatar")).length,1);
  const panels=all(detailed).filter(x=>x.attrs.role==="tabpanel");
  assert.equal(panels.length,3);
  assert.deepEqual(panels.map(x=>x.hidden),[false,true,true]);
  choose("Character base","1");choose("Hairstyle","4");
  byText(detailed,"Clothing").onclick();
  assert.deepEqual(panels.map(x=>x.hidden),[true,false,true]);
  choose("Jacket","2");choose("Trousers","5");choose("Boots","3");
  byText(detailed,"Accessories").onclick();
  assert.deepEqual(panels.map(x=>x.hidden),[true,true,false]);
  choose("Gloves","fingerless");
  assert.ok(all(dialog).includes(preview),"Changes reuse the original canvas wrapper");
  byText(dialog,"Back").onclick();
  assert.equal(dialog.open,false);
  assert.ok(!all(dialog).includes(detailed));
  assert.equal(saves,0);
  open.onclick();
  assert.equal(dialog.open,true);
  assert.ok(all(dialog).includes(preview));
  byText(detailed,"Appearance").onclick();
  assert.equal(byText(detailed,"Character base").children[0].value,"1");
  assert.equal(saves,0);
  byText(root,"SAVE PROFILE").onclick();
  assert.equal(saves,1);assert.equal(dialog.open,false);assert.equal(sandbox.expansion.profile.avatarV4.enabled,true);
  const opts=JSON.parse(JSON.stringify(sandbox.expansion.profile.avatarV4.choices));
  assert.deepEqual([opts.sex,opts.hair,opts.jacket,opts.trousers,opts.boots,opts.gloves],[1,4,2,5,3,"fingerless"]);
  assert.equal(sandbox.expansion.profile.cosmetic,"Arena Hunter");
  assert.equal(sandbox.expansion.rivalCleared,12);
  assert.equal(byText(root,"Profile saved.").attrs["data-state"],"success");
  assert.ok(byText(home,"Rank 18 · Seeker"));
  assert.ok(byText(home,"50 / 500 EXP"));
  assert.equal(byText(home,"2 rank rewards ready").className,"seeker-home-rewards");
  assert.equal(all(home).find(x=>x.tag==="progress").value,50);
  byText(home,"View Seeker profile").onclick();assert.equal(navigation,"profileSection");
  const homeAvatar=all(home).find(x=>x.className.includes("seeker-raster-avatar"));
  rewards=0;sandbox.renderHunterIdentity(home,"homeHunterIdentity");
  assert.equal(all(home).find(x=>x.className.includes("seeker-raster-avatar")),homeAvatar,"Rank refresh reuses the identity avatar");
  const committedProfile=sandbox.expansion.profile;
  sandbox.expansion.profile={...committedProfile,avatarV4:{...committedProfile.avatarV4,choices:{...opts,jacket:(opts.jacket+1)%6}}};
  sandbox.renderHunterIdentity(home,"homeHunterIdentity");
  const newLook=all(home).find(x=>x.className.includes("seeker-raster-avatar"));
  assert.notEqual(newLook,homeAvatar,"A newly committed look replaces the old backing store");
  sandbox.renderHunterIdentity(home,"homeHunterIdentity");
  assert.equal(all(home).find(x=>x.className.includes("seeker-raster-avatar")),newLook,"A second refresh of that look reuses it");
  sandbox.expansion.profile=committedProfile;
  sandbox.renderHunterIdentity(home,"homeHunterIdentity");
  assert.equal(byText(home,"2 rank rewards ready"),undefined);
  assert.equal(all(home).filter(x=>x.className.includes("seeker-raster-avatar")).length,1);
  for(const [el,id] of [[home,"homeHunterIdentity"],[battle,"battleHunterIdentity"],[result,"resultHunterIdentity"]]){
    sandbox.renderHunterIdentity(el,id);
    const avatar=all(el).find(x=>x.className.includes("seeker-raster-avatar"));
    assert.ok(avatar);
    sandbox.renderHunterIdentity(el,id);
    assert.equal(all(el).find(x=>x.className.includes("seeker-raster-avatar")),avatar,"Repeated identity refresh keeps the existing avatar");
  }
  assert.deepEqual(sandbox.expansion.profile.appearance,original.appearance);
  // A user who previously turned V4 off still sees their last V4 choices immediately.
  sandbox.expansion.profile.avatarV4.enabled=false;
  sandbox.renderHunterProfile();
  const migrated=all(root).find(x=>x.className.includes("seeker-layered-controls"));
  assert.equal(byText(migrated,"Jacket").children[0].value,"2");
  assert.equal(byText(root,"Switch to classic avatar"),undefined);
  assert.equal(saves,1);
  byText(root,"SAVE PROFILE").onclick();
  assert.equal(saves,2);assert.equal(sandbox.expansion.profile.avatarV4.enabled,true);
  assert.deepEqual(JSON.parse(JSON.stringify(sandbox.expansion.profile.avatarV4.choices)),opts);
});


test("artwork loading is selective, shared, bounded-parallel, and retryable",async()=>{
  const vm=require("node:vm");
  const source=fs.readFileSync(path.join(__dirname,"../seeker-avatar.js"),"utf8");
  const requests=[];let active=0,peak=0,failAccess=true;
  const sandbox=vm.createContext({
    window:{},URL,document:{baseURI:"https://example.invalid/game/",createElement:()=>({
      width:0,height:0,getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8ClampedArray([0,0,0,255])}),putImageData(){}})
    })},
    Image:class{
      constructor(){this.width=1;this.height=1;}
      set src(value){
        const key=value.split("/").at(-1);requests.push(key);active++;peak=Math.max(peak,active);
        queueMicrotask(()=>{active--;if(key==="access.webp"&&failAccess){failAccess=false;this.onerror();}else this.onload();});
      }
    }
  });
  vm.runInContext(source,sandbox);
  const api=sandbox.window.ScanbornSeekerAvatar;
  await Promise.all([api.loadAssets({}),api.loadAssets({}),api.loadAssets({hairColor:3})]);
  assert.deepEqual(requests,["pieces1.webp","faces.webp","wigs.webp"]);
  assert.equal(peak,2,"Two sheet downloads overlap without starting all six at once");
  await assert.rejects(api.loadAssets({headgear:"cap"}),/asset unavailable/);
  await api.loadAssets({}); // A failed optional sheet must not discard good core artwork.
  assert.deepEqual(requests,["pieces1.webp","faces.webp","wigs.webp","access.webp"]);
  await api.loadAssets({jacket:5,headgear:"cap",gloves:"fingerless"});
  assert.deepEqual(requests,["pieces1.webp","faces.webp","wigs.webp","access.webp","pieces2.webp","access.webp","gloves.webp"]);
  await api.loadAssets(); // Existing callers may still preload all sheets.
  assert.equal(requests.length,7);
});
