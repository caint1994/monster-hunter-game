/* Emberfang V100: isolated, optionally loaded layered rig. */
(function(global){
"use strict";
if(global.EmberfangRig)return;
const assets=["tail","tail-flame","back-left","back-right","body","front-left","front-right","head-flame","head","eye-left","eye-right","blink-left","blink-right","mouth-closed","mouth-open","fire-slash","fireball"];
const layers=[["tail","ef-tail"],["tail-flame","ef-tail-flame"],["back-left","ef-back-l"],["back-right","ef-back-r"],["body","ef-body"],["front-left","ef-front-l"],["front-right","ef-front-r"]];
const faces=[["head-flame","ef-head-flame"],["head","ef-head"],["eye-left","ef-eye ef-eye-l"],["eye-right","ef-eye ef-eye-r"],["blink-left","ef-blink ef-blink-l"],["blink-right","ef-blink ef-blink-r"],["mouth-closed","ef-mouth ef-mouth-closed"],["mouth-open","ef-mouth ef-mouth-open"]];
const states=new Set(["idle","attack","special","hit","victory","defeat","guard","heal"]);
const instances=new WeakMap();
const base="artwork/emberfang-rig/";
let preload;
function validate(){
 if(preload)return preload;
 preload=Promise.all(assets.map(name=>new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>img.naturalWidth&&img.naturalHeight?resolve():reject(Error("Empty rig layer: "+name));
  img.onerror=()=>reject(Error("Missing rig layer: "+name));img.src=base+name+".png";
 }))).then(()=>true).catch(()=>false);
 return preload;
}
function layer(parent,name,cls){
 const part=document.createElement("div");part.className="ef-part "+cls;
 const image=document.createElement("img");image.alt="";image.draggable=false;image.decoding="async";image.src=base+name+".png";
 part.append(image);parent.append(part);
}
function build(){
 const root=document.createElement("div");root.className="ef-rig";root.dataset.state="idle";root.dataset.facing="left";
 root.setAttribute("aria-hidden","true");
 const shadow=document.createElement("span");shadow.className="ef-shadow";root.append(shadow);
 const character=document.createElement("div");character.className="ef-character";root.append(character);
 layers.forEach(([n,c])=>layer(character,n,c));
 const head=document.createElement("div");head.className="ef-head-group";character.append(head);
 faces.forEach(([n,c])=>layer(head,n,c));
 layer(root,"fire-slash","ef-effect ef-slash");layer(root,"fireball","ef-effect ef-fireball");
 return root;
}
function facing(art,root){
 const side=art.dataset.battleSide;
 // Original illustration faces left; player characters face the right-hand enemy.
 root.dataset.facing=side==="player"?"right":"left";
}
function mount(art){
 if(!art||instances.has(art))return;
 // Keep the existing image visible until EVERY layer has loaded.
 validate().then(ok=>{
  if(!ok||!art.isConnected||instances.has(art))return;
  const root=build();
  art.append(root);
  const instance={root,timer:null};
  instances.set(art,instance);
  art.classList.add("emberfang-rig-ready");
  art.classList.remove("motion-native-idle","motion-native-active","motion-native-defeated");
  try{global.ScanbornMotion?.unmount?.(art);}catch{}
  facing(art,root);
 });
}
function play(art,state){
 const rig=instances.get(art);if(!rig||!states.has(state))return false;
 if(rig.timer)clearTimeout(rig.timer);
 facing(art,rig.root);
 rig.root.dataset.state="idle";void rig.root.offsetWidth;
 rig.root.dataset.state=state;
 if(!["idle","defeat"].includes(state)){
  const ms={attack:580,special:880,hit:420,victory:850,guard:460,heal:520}[state];
  rig.timer=setTimeout(()=>{if(rig.root.isConnected)rig.root.dataset.state="idle";rig.timer=null;},ms);
 }
 return true;
}
function active(art){return Boolean(art&&instances.has(art));}
global.EmberfangRig=Object.freeze({mount,play,active});
})(window);
