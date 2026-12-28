'use strict';

// Store inputs, never a claimed solution or a layout. Only the story host
// selects the seed. Both difficulties fit in one 4 KiB quest checkpoint.
const modes=['standard','expert'];
const sets={standard:games,expert:expertGames};
const moveLimit=864;
function initial(id,seed,mode){
 const board=createBoard(id,seed,sets[mode][id]);
 return {...board,seed,s:board.c.start,moves:[],guided:false,won:false,perfect:false,
  prior:null,extra:0,anchor:0}
}
const used=d=>d.extra+d.moves.length;
function recordWin(d){
 d.won=true;
 if(!d.guided&&used(d)===d.target)d.perfect=true
}

// Keep recent Undo history and the original score on unusually long runs.
// Leaf swaps, chimes and sluices have at most 720 positions. Remove loops.
// Flower, branch and print moves commute, so groups of 2 or 4 cancel.
function compact(id,d,g){
 if(d.moves.length<=moveLimit)return;
 const recent=d.moves.slice(-32),old=d.moves.slice(0,-32);
 const period=[2,0,4,2,0,0,0][id];
 let path=[];
 if(period){
  const counts=new Map();
  for(const k of old)counts.set(k,((counts.get(k)||0)+1)%period);
  for(const [k,n] of counts)for(let j=0;j<n;j++)path.push(k);
  // Don't replay through a win on the way to an unsolved position.
  for(let i=0;i<path.length&&playTo(id,d.c,path,g)==null;i++)path.push(path.shift());
  if(playTo(id,d.c,path,g)==null)return
 }else{
  let s=d.c.start;
  const seen=new Map([[JSON.stringify(s),0]]);
  for(const k of old){
   s=g.next(d.c,s,k);
   const key=JSON.stringify(s);
   if(seen.has(key)){
    path.length=seen.get(key);
    for(const [state,n] of seen)if(n>path.length)seen.delete(state)
   }else{path.push(k);seen.set(key,path.length)}
  }
 }
 d.extra+=old.length-path.length;
 d.anchor=path.length;
 d.moves=path.concat(recent)
}
function encode(d){
 return {moves:d.moves.map(k=>Number(k.slice(1)).toString(36)).join(''),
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
 if(data?.seed!==seed||data.id!==id)data=null;
 const boards={};
 for(const m of modes){
  const blank=initial(id,seed,m),g=sets[m][id];
  function replay(run){
   if(typeof run?.moves!=='string'||run.moves.length>moveLimit||/[^0-9a-o]/.test(run.moves)||
      typeof run.guided!=='boolean'||!Number.isSafeInteger(run.extra)||run.extra<0||run.extra>0xffffffff||
      !Number.isInteger(run.anchor)||run.anchor<0||run.anchor>run.moves.length)return;
   const moves=Array.from(run.moves,k=>'wbctghv'[id]+parseInt(k,36));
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
