/* Emberfang portrait animation. All movement uses the ORIGINAL single
   painting. Broken cutout PNGs must never replace its appearance. */
(function(global){
"use strict";
if(global.EmberfangRig)return;
const instances=new WeakMap();
const valid=new Set(["idle","attack","special","hit","victory","defeat","guard","heal"]);
const durations={attack:580,special:880,hit:420,victory:850,guard:460,heal:520};
function mount(art){
 if(!art || instances.has(art))return;
 art.classList.add("emberfang-portrait-ready");
 art.dataset.emberfangState="idle";
 const image=art.querySelector("img");
 if(!image)return;
 image.addEventListener("error",()=>art.classList.remove("emberfang-portrait-ready"),{once:true});
 instances.set(art,{timer:null});
}
function play(art,state){
 const record=instances.get(art);
 if(!record||!valid.has(state))return false;
 if(record.timer)clearTimeout(record.timer);
 art.dataset.emberfangState="idle";
 void art.offsetWidth;
 art.dataset.emberfangState=state;
 if(state!=="idle"&&state!=="defeat")
  record.timer=setTimeout(()=>{if(art.isConnected)art.dataset.emberfangState="idle";record.timer=null;},durations[state]||600);
 return true;
}
function active(art){return Boolean(art&&instances.has(art));}
global.EmberfangRig=Object.freeze({mount,play,active});
})(window);
