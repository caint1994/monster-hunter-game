'use strict';
function randomSource(seed) {
 let a=seed>>>0;
 return n=>{
  a=(a+0x6d2b79f5)>>>0;
  let v=Math.imul(a^(a>>>15),1|a);
  v^=v+Math.imul(v^(v>>>7),61|v);
  return Math.floor((((v^(v>>>14))>>>0)/4294967296)*n)
 }
}
// A second collection can share the solver, checkpoint and UI code
// without loading the seven ice boards or their artwork.
const pack=typeof puzzlePack==='undefined'?null:puzzlePack;
const games=pack?.standard??[radioGame,...rescueGames,lockGame,...echoGames,clockGame];
const expertGames=pack?.expert??[expertRadio,...expertRescueGames,expertLockGame,...expertEchoGames,expertClockGame];
function createBoard(id,seed,g=games[id]){
 const c=g.make(randomSource(seed)),target=g.solve(c,c.start)?.length;
 if(!target)throw Error('No solution for '+id);
 return {c,target}
}
function playTo(id,c,keys,game=games[id]){
 let s=c.start;
 for(const k of keys){
  if(game.win(c,s)||typeof k!=='string')return null;
  s=game.next(c,s,k);if(s==null)return null
 }
 return s
}

