'use strict';

// No board, answer, win or flag is read from the save. Recreate the board
// from the journey seed, then replay the player's moves against its rules.
const reefKeys=[...Array.from({length:25},(_,i)=>'cell'+i),...dirs,'tide','flip','dig'];
function reefFresh(id,seed){
 const c=boardFor(id,seed);
 return {seed,c,target:moveTarget(id,c),s:c.initial,moves:[],history:[],tips:0,tries:0,
  helps:0,assisted:false,won:false,prior:null,medal:false,perfect:false,best:null,offset:0,anchor:0}
}
function guidedRun(d){return d.assisted||d.helps>0}
function reefCount(id,d){return d.offset+movesUsed(id,d)}
function recordResult(id,d){
 if(!d.won||!cleared(id,d.c,d.s))return;
 d.medal=true;
 if(guidedRun(d))return;
 const used=reefCount(id,d);
 if(d.best===null||used<d.best)d.best=used;
 if(used===d.target)d.perfect=true
}

// For unusually long attempts, shorten the old prefix to a legal path to
// the same position. Keep the last 32 actions for undo and the full score.
function reefPrefix(id,c,end){
 if(id===0||id===4){
  // Rotate a pipe that will remain wrong first to avoid an early win.
  const guard=c.order.find(i=>end.v[i]!==c.answer[i]),path=[];
  for(const i of [guard,...c.order.filter(j=>j!==guard)]){
   for(let v=c.initial.v[i];v!==end.v[i];v=spin(v))path.push('cell'+i)
  }
  return path
 }
 if(id===6)return end.sel<0?[]:['cell'+end.sel];
 const keys=id===1?reefKeys.slice(0,9):id===3?[...reefKeys.slice(0,4),'flip']:[...dirs,'tide'];
 const goal=JSON.stringify(end),seen=new Set(),queue=[[c.initial,[]]];
 for(const [state,path] of queue){
  const key=JSON.stringify(state);
  if(key===goal)return path;
  if(seen.has(key))continue;
  seen.add(key);
  for(const k of keys){
   const next=act(id,c,state,k);
   if(next)queue.push([next,[...path,k]])
  }
 }
 throw new Error('Unreachable reef position')
}
function reefRun(id,d){
 if(d.moves.length>1800){
  const before=reefCount(id,d),cut=d.moves.length-32;
  const path=reefPrefix(id,d.c,d.history[cut]);
  let s=d.c.initial;
  const history=path.map(k=>{const prior=s;s=act(id,d.c,s,k);return prior});
  d.moves=path.concat(d.moves.slice(cut));
  d.history=history.concat(d.history.slice(cut));
  d.offset=before-movesUsed(id,d);
  d.anchor=path.length
 }
 const moves=d.moves.map(k=>reefKeys.indexOf(k).toString(32)).join('');
 return {moves,tips:d.tips,tries:d.tries,helps:d.helps,assisted:d.assisted,offset:d.offset,anchor:d.anchor}
}
function reefSave(id,d){
 return JSON.stringify({id,seed:d.seed,run:reefRun(id,d),prior:d.prior})
}
function reefRestore(id,seed,raw){
 const blank=reefFresh(id,seed);
 if(typeof raw!=='string'||raw.length>4096)return blank;
 let saved;
 try{saved=JSON.parse(raw)}catch{return blank}
 if(saved?.id!==id||saved.seed!==seed)return blank;
 function replay(r){
  if(typeof r?.moves!=='string'||r.moves.length>1800||/[^0-9a-v]/.test(r.moves))return;
  for(const k of ['tries','tips','helps','offset','anchor']){
   if(!Number.isSafeInteger(r[k])||r[k]<0||r[k]>0xffffffff)return
  }
  if(r.tips>3||r.anchor>r.moves.length||typeof r.assisted!=='boolean')return;
  const d=reefFresh(id,seed);
  for(const token of r.moves){
   const k=reefKeys[parseInt(token,32)],n=act(id,d.c,d.s,k);
   if(!n)return;
   d.history.push(d.s);d.moves.push(k);d.s=n
  }
  Object.assign(d,{tries:r.tries,tips:r.tips,helps:r.helps,assisted:r.assisted,offset:r.offset,anchor:r.anchor});
  d.won=cleared(id,d.c,d.s);
  recordResult(id,d);
  return d
 }
 const d=replay(saved.run)||blank;
 const previous=replay(saved.prior);
 if(previous?.won)reefKeep(id,previous,d);
 return d
}
// If a player chooses another attempt, keep one verified winning replay.
// Returning to the map halfway through that retry still finishes the quest.
function reefKeep(id,old,d){
 if(!old.medal)return;
 const useCurrent=old.won&&(!old.prior||(!guidedRun(old)&&reefCount(id,old)===old.best));
 d.prior=useCurrent?reefRun(id,old):old.prior;
 d.medal=true;
 d.perfect=d.perfect||old.perfect;
 if(old.best!==null&&(d.best===null||old.best<d.best))d.best=old.best
}
