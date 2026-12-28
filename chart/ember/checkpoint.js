'use strict';

// Keep only inputs. The chart chooses the puzzle and seed. Positions,
// shortest paths, completion and flags are derived again on every reload.
function solution(id,c,s=c.start){return games[id].solve(c,s)}
function initial(id,seed){
 const board=createBoard(id,seed);
 return {...board,seed,s:board.c.start,moves:[],guided:false,won:false,perfect:false,
  prior:null,extra:0,anchor:0}
}
const used=d=>d.extra+d.moves.length;
function recordWin(id,d){
 if(!games[id].win(d.c,d.s))return;
 d.won=true;
 if(!d.guided&&used(d)===d.target)d.perfect=true
}

// One character per move leaves enough room in the chart checkpoint for
// both a live attempt and a completed one while the player retries it.
const cells=Array.from({length:25},(_,i)=>'c'+i);
const keysByPuzzle=[
 ['q0','q1','q2','q3'],cells.slice(0,16),['p0','p1','p2'],
 ['a0','b0','a1','b1','a2','b2','a3','b3','a4','b4','a5','b5'],
 ['w0','w1','w2','w3'],cells,['f0','f1','e0','e1','t0','t1']
];
const maxMoves=1800;
// On very long attempts, replace older turns with a legal route to
// the same position. Keep the score and the last 32 real actions for Undo.
function compact(id,d){
 if(d.moves.length<=maxMoves)return;
 const recent=d.moves.slice(-32),goal=JSON.stringify(playTo(id,d.c,d.moves.slice(0,-32)));
 const game=games[id],q=[[d.c.start,[]]],seen=new Set();
 for(const [s,path] of q){
  const key=JSON.stringify(s);
  if(key===goal){
   d.extra+=d.moves.length-path.length-recent.length;
   d.moves=path.concat(recent);d.anchor=path.length;
   return
  }
  if(seen.has(key)||game.win(d.c,s))continue;
  seen.add(key);
  for(const k of keysByPuzzle[id]){
   const n=game.next(d.c,s,k);
   if(n)q.push([n,path.concat(k)])
  }
 }
 throw new Error('Unreachable puzzle position')
}
function encode(id,d){
 compact(id,d);
 return {moves:d.moves.map(k=>keysByPuzzle[id].indexOf(k).toString(36)).join(''),
  guided:d.guided,extra:d.extra,anchor:d.anchor}
}
function checkpoint(id,d){
 return JSON.stringify({id,seed:d.seed,run:encode(id,d),prior:d.prior})
}
function restore(id,seed,raw){
 const blank=initial(id,seed);
 if(typeof raw!=='string'||raw.length>4096)return blank;
 let data;
 try{data=JSON.parse(raw)}catch{return blank}
 if(data?.id!==id||data.seed!==seed)return blank;
 function replay(run){
  if(typeof run?.moves!=='string'||run.moves.length>maxMoves||/[^0-9a-o]/.test(run.moves)||
     typeof run.guided!=='boolean'||!Number.isSafeInteger(run.extra)||run.extra<0||run.extra>0xffffffff||
     !Number.isSafeInteger(run.anchor)||run.anchor<0||run.anchor>run.moves.length)return;
  const moves=Array.from(run.moves,k=>keysByPuzzle[id][parseInt(k,36)]);
  const s=playTo(id,blank.c,moves);
  if(!s)return;
  const d={...blank,moves,s,guided:run.guided,extra:run.extra,anchor:run.anchor};
  recordWin(id,d);
  return d
 }
 const d=replay(data.run)||blank,previous=replay(data.prior);
 if(previous?.won)keepWin(id,previous,d);
 return d
}
function keepWin(id,old,d){
 if(!old.won)return;
 // Only replace an earlier win with a better one. In particular a guided
 // retry must never erase a previous manual flag.
 const current=games[id].win(old.c,old.s);
 if(current&&(!old.prior||(!old.guided&&used(old)===old.target)))d.prior=encode(id,old);
 else d.prior=old.prior;
 if(d.prior){d.won=true;d.perfect=d.perfect||old.perfect}
}
