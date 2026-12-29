'use strict';

// Each journey has one host-selected seed. Persist input sequences only.
// Four histories (an active run and a previous clear in each mode) plus
// their metadata fit inside a single 4 KiB story checkpoint.
const modes=['standard','expert'];
const sets={standard:games,expert:expertGames};
const moveLimit=864;
const keysFor=(prefix,n)=>Array.from({length:n},(_,i)=>prefix+i);
const inputs=[keysFor('r',25),keysFor('m',4),keysFor('l',25),keysFor('d',7),
 keysFor('x',16),keysFor('p',6),[...keysFor('n',3),...keysFor('p',3)]];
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

// For extremely long runs replace the old prefix with an equivalent legal
// sequence. Keep the actual score and recent undo steps, including detours.
function compact(id,d,g){
 if(d.moves.length<=moveLimit)return;
 const recent=d.moves.slice(-32),old=d.moves.slice(0,-32);
 const stop=playTo(id,d.c,old,g);
 const path=id===0?railPrefix(d.c,stop,g):shortPrefix(id,d.c,stop,g);
 d.extra+=old.length-path.length;
 d.anchor=path.length;
 d.moves=path.concat(recent)
}

// Rotating one rail never changes any of the other tiles. Block one end,
// set all remaining tiles, then reopen the end. If a turn would complete a
// route early, leave one of its rails a quarter-turn short until the end.
function railPrefix(c,stop,g){
 const tiles=c.start.map((_,i)=>i).filter(i=>g.next(c,c.start,'r'+i));
 for(const [gate,bit] of [[c.source+1,8],[c.depot-1,2]]){
  for(const last of [-1,...tiles]){
   if(last===gate)continue;
   const path=[];let s=c.start;
   function turn(i){
    const key='r'+i;
    path.push(key);s=g.next(c,s,key)
   }
   while(s[gate]&bit)turn(gate);
   for(const i of tiles)if(i!==gate){
    while(s[i]!==stop[i])turn(i);
    if(i===last)for(let j=0;j<3;j++)turn(i)
   }
   while(s[gate]!==stop[gate])turn(gate);
   if(last!==-1)turn(last);
   if(playTo(0,c,path,g))return path
  }
 }
 throw Error('Cannot reconstruct railway progress')
}

// The remaining games have at most 46,080 states. Search forward without
// crossing a win, including the crane's reachable dead ends and lightning's
// previous position so the last arc is still accurate when resumed.
function shortPrefix(id,c,stop,g){
 const goal=String(stop),queue=[{s:c.start}],seen=new Set([String(c.start)]);
 for(const node of queue){
  if(String(node.s)===goal){
   const path=[];
   for(let p=node;p.parent;p=p.parent)path.push(p.move);
   return path.reverse()
  }
  for(const move of inputs[id]){
   const s=g.next(c,node.s,move);
   if(!s||g.win(c,s)||seen.has(String(s)))continue;
   seen.add(String(s));queue.push({s,parent:node,move})
  }
 }
 throw Error('Cannot reconstruct puzzle progress')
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
 if(data?.seed!==seed||data.id!==id)data=null;
 const boards={};
 for(const m of modes){
  const blank=initial(id,seed,m),g=sets[m][id];
  function replay(run){
   if(typeof run?.moves!=='string'||run.moves.length>moveLimit||/[^0-9a-o]/.test(run.moves)||
      typeof run.guided!=='boolean'||!Number.isSafeInteger(run.extra)||run.extra<0||run.extra>0xffffffff||
      !Number.isInteger(run.anchor)||run.anchor<0||run.anchor>run.moves.length)return;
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
