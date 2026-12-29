'use strict';

// Only store legal input histories. The chart provides the seed and the
// board index. Four one-character-per-move histories fit in 4096 bytes.
const modes=['standard','expert'];
const sets={standard:games,expert:expertGames};
const moveLimit=864;
const keysFor=(prefix,n)=>Array.from({length:n},(_,i)=>prefix+i);
const inputs=pack?.inputs??[
 [...keysFor('p',3),...keysFor('m',3)],keysFor('s',4),keysFor('b',5),
 [...keysFor('bp',4),...keysFor('bm',4)],['v01','v02','v10','v12','v20','v21'],
 keysFor('e',30),keysFor('t',3)
];
function initial(id,seed,mode){
 const board=createBoard(id,seed,sets[mode][id]);
 return {...board,id,seed,s:board.c.start,moves:[],guided:false,won:false,perfect:false,
  prior:null,extra:0,anchor:0}
}
const used=d=>d.extra+d.moves.length;
function recordWin(d){
 d.won=true;
 if(!d.guided&&used(d)===d.target)d.perfect=true
}

// On long runs, replace only the old prefix with a short legal route.
// Preserve the last 32 Undo steps and the actual score including detours.
// Keep the previous sled position for its animation. Zero is a valid
// clock setting and also a valid bit mask for the mirrors.
function compact(id,d,g){
 if(d.moves.length<=moveLimit)return;
 const recent=d.moves.slice(-32),old=d.moves.slice(0,-32);
 const goal=JSON.stringify(playTo(id,d.c,old,g));
 const queue=[{s:d.c.start}],seen=new Set([JSON.stringify(d.c.start)]);
 for(const node of queue){
  if(JSON.stringify(node.s)===goal){
   const path=[];
   for(let p=node;p.parent;p=p.parent)path.push(p.move);
   d.extra+=old.length-path.length;
   d.anchor=path.length;
   d.moves=path.reverse().concat(recent);
   return
  }
  for(const move of inputs[id]){
   const s=g.next(d.c,node.s,move);
   if(s==null||g.win(d.c,s))continue;
   const key=JSON.stringify(s);
   if(seen.has(key))continue;
   seen.add(key);queue.push({s,parent:node,move})
  }
 }
 throw Error('Unable to reconstruct puzzle progress')
}
function encode(d){
 return {moves:d.moves.map(k=>inputs[d.id].indexOf(k).toString(36)).join(''),
  extra:d.extra,anchor:d.anchor,guided:d.guided}
}
function checkpoint(id,seed,mode,boards){
 const data={id,seed,mode};
 for(const m of modes){
  const d=boards[m];
  data[m]={run:encode(d),prior:d.prior}
 }
 return JSON.stringify(data)
}
function restore(id,seed,raw){
 let data=null;
 if(typeof raw==='string'&&raw.length<=4096)try{data=JSON.parse(raw)}catch{}
 if(data?.seed!==seed||data?.id!==id)data=null;
 const boards={};
 for(const m of modes){
  const blank=initial(id,seed,m),g=sets[m][id];
  function replay(run){
   if(typeof run?.moves!=='string'||run.moves.length>moveLimit||/[^0-9a-t]/.test(run.moves)||
      typeof run.guided!=='boolean'||!Number.isSafeInteger(run.extra)||run.extra<0||run.extra>0xffffffff||
      !Number.isInteger(run.anchor)||run.anchor<0||run.anchor>run.moves.length||
      (run.anchor!==0&&run.extra===0))return;
   const moves=Array.from(run.moves,k=>inputs[id][parseInt(k,36)]);
   const s=playTo(id,blank.c,moves,g);
   if(s==null)return;
   const d={...blank,s,moves,guided:run.guided,extra:run.extra,anchor:run.anchor};
   if(g.win(d.c,s))recordWin(d);
   return d
  }
  const d=replay(data?.[m]?.run)||blank;
  const prior=replay(data?.[m]?.prior);
  if(prior?.won){d.won=true;d.perfect||=prior.perfect;d.prior=encode(prior)}
  boards[m]=d
 }
 return {boards,mode:data?.mode==='expert'?'expert':'standard'}
}
