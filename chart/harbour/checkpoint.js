'use strict';

// Save just the positions the player can change. Keep a few undo steps
// over a reload, especially for a crate pushed against the water.
function puzzlePosition(page,s){
 switch(page){
  case 0:return s.w;
  case 1:return [Number(s.heard),...s.seq];
  case 2:return [s.box];
  case 3:return [s.pos,s.box];
  case 4:return s.angles;
  case 5:return s.seq;
  case 6:return [s.sel,...s.pieces];
 }
}
function puzzleSave(page,item){
 return JSON.stringify({
  history:[...item.prev.slice(-8),item.s].map(s=>puzzlePosition(page,s)),
  won:item.won,helped:item.assisted,tips:item.tips
 })
}
function puzzleRestore(page,config,raw){
 const fresh={s:config.init(),prev:[],wins:0,tries:0,tips:0,moves:0,won:false,assisted:false,helps:0};
 if(!raw)return fresh;
 function unpack(v){
  if(!Array.isArray(v)||!v.every(Number.isInteger))return null;
  const s=config.init(),valid=(n,max)=>n>=0&&n<=max;
  switch(page){
   case 0:
    if(v.length!==9||!v.every((n,i)=>{
     const start=s.w[i];
     if(i===4||s.terminals.includes(i))return n===start;
     return [start,spin(start),spin(spin(start)),spin(spin(spin(start)))].includes(n)
    }))return null;
    s.w=v;break;
   case 1:
    if(!v.length||v.length>5||!valid(v[0],1)||(!v[0]&&v.length>1))return null;
    s.heard=!!v[0];s.seq=v.slice(1);
    if(!s.seq.every(n=>valid(n,2)))return null;
    break;
   case 2:
    if(v.length!==1||!valid(v[0]+1,3))return null;
    s.box=v[0];break;
   case 3:
    if(v.length!==2||v[0]===v[1]||!v.every(n=>valid(n,24)&&!s.gaps.includes(n)))return null;
    [s.pos,s.box]=v;break;
   case 4:
    if(v.length!==3||!v.every(n=>valid(n,5))||!ringPlan(v))return null;
    s.angles=v;break;
   case 5:
    if(v.length>5||!v.every(n=>valid(n,2)))return null;
    s.seq=v;break;
   case 6:
    if(v.length!==10||!valid(v[0]+1,9)||!v.slice(1).every(n=>valid(n,8))||new Set(v.slice(1)).size!==9)return null;
    s.sel=v[0];s.pieces=v.slice(1);break;
  }
  return s
 }
 let save;
 try{save=JSON.parse(raw)}catch{return fresh}
 if(!Array.isArray(save?.history)||!save.history.length||save.history.length>9)return fresh;
 const prev=save.history.map(unpack);
 if(prev.includes(null))return fresh;
 const s=prev.pop(),won=save.won===true&&solved(page,s);
 if([0,3,4,6].includes(page)&&((!won&&solved(page,s))||prev.some(position=>solved(page,position))))return fresh;
 const tips=[1,2,3].includes(save.tips)?save.tips:0;
 return {...fresh,s,prev,won,wins:Number(won),tips,moves:prev.length,assisted:save.helped===true}
}
