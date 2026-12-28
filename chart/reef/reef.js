'use strict';

// Every board is a pure function of its own seed. A saved run contains
// only that seed and the player's moves, never an answer from storage.
const episodes=[
 {title:'The Sun Shrine',icon:'sunbell',place:'Coral Steps',guide:'marina',who:'Keeper Marina',
  line:'Split the current around the coral and both bells will sing again.',
  task:'Turn the pipes to connect the blue spring to both bells. Use every pipe.',
  win:'Two notes ring across the steps. On the far cliff, a lantern flickers in reply.',
  tips:['The blue spring and gold bells stay put. Each tap turns a pipe a quarter turn clockwise.','Look for the three-way join. All three arms need to face pipes or bells, never coral.']},
 {title:'Moon lanterns',icon:'moonlamp',place:'Coral Steps',guide:'riven',who:'Riven',
  line:'I lit one and another went dark. The keepers wired them together!',
  task:'Light all nine. Tapping a lamp flips it and its neighbours, except diagonals.',
  win:'The moon bell rings. A trail of light links the two shrines, all the way to Wreck Beach.',
  tips:['A corner changes three lamps. An edge changes four. The centre changes five.','Two taps on the same lamp cancel each other. Work from a dark corner and watch which lights change together.']},
 {title:'Coralith’s whirlpool',icon:'vortex',place:'Coral Steps',guide:'Coralith',who:'Wreck Beach',
  line:'Coralith is tearing the wreck apart! Bring its pearls back to the whirlpool.',
  task:'Slide until you hit a rock or the edge. Collect both pearls, then cross the whirlpool.',
  win:'The water slows. Beneath a broken plank lies a torn tag stamped with a black star.',
  tips:['You collect a pearl even if you glide straight past it. It’s safe to cross the whirlpool early.','A rock can help you stop in line with a pearl. Look for a place to turn before you set off.']},
 {title:'The torn barcode',icon:'tag',place:'Moonwake Reef',guide:'lyra',who:'Dr Lyra',
  line:'Dr Oriel found a torn tag in the nets. The stamps tell us how it fits.',
  task:'Match each right stamp to the left one below. Tap two strips to swap, or tap one and press Flip.',
  win:'The scanner picks up two signals. One is Reefrazor. The other matches the note inside Sol’s shell.',
  tips:['Read the label like a trail. The stamp beside Start must begin the first strip.','Look for the next stamp in the strips below. If it’s on the wrong end, flip that strip before fitting it.']},
 {title:'The tide sluice',icon:'valve',place:'Moonwake Reef',guide:'riven',who:'Riven',
  line:'Nella and I opened two locks. The last one is still under the sea.',
  task:'Use every pipe to feed all three valves at once. The coral stays fixed.',
  win:'The third valve spins. Water thunders through the locks, uncovering a path to the Moon Gate.',
  tips:['Water lights up only the pipes it can reach from the spring. Look for two three-way joins.','Work backwards from a valve that has just one neighbour. Then check the joins for arms pointing at rock.']},
 {title:'The shifting causeway',icon:'gate',place:'Moonwake Reef',guide:'Tideclaw',who:'Tideclaw',
  line:'Tideclaw paws the sand. A pearl gleams between the rafts.',
  task:'Cross sand at low tide and rafts at high tide. Switch on stone. Take the pearl to the gate at low tide.',
  win:'You slot the pearl into the arch. A fourth knock sounds, deep below the stones.',
  tips:['The pale stone pillars stay above water. The start, pearl and gate are also stone.','Look at the faded tiles to see where you could walk at the other tide. You may need to return to a pillar.']},
 {title:'The sunken vault',icon:'vault',place:'Moonwake Reef',guide:'Abyssalord',who:'The drowned ruins',
  line:'A fin holds the ruins above the waves. Three stones point to a chest.',
  task:'Match all three distances. Count steps across and up or down, never diagonally.',
  win:'Inside is a carving of Abyssalord holding up a city. The fourth knock sounds again. This time, something answers.',
  tips:['Count one for every square you move. From A1 to B2 is two steps. You can count through other stones.','Start with the smallest number. Imagine all the squares that distance from its stone, then check the others.']}
];
const stamps=['sunbell','moonlamp','pearl','water','valve','vortex','buoy','gate'];
const stampName={sunbell:'bell',moonlamp:'lantern',pearl:'pearl',water:'wave',valve:'wheel',vortex:'whirlpool',buoy:'buoy',gate:'gate'};
const dirs=['up','right','down','left'];
function makeRandom(seed){
 let x=seed>>>0;
 const rand=n=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return Math.floor(x/4294967296*n)};
 const mix=array=>{
  const a=array.slice();
  for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a
 };
 return {rand,mix}
}
function step(i,d,n){
 if(i<0||d<0||d>3)return -1;
 const j=i+[-n,1,n,-1][d];
 return j<0||j>=n*n||Math.abs(j%n-i%n)>1?-1:j
}
const addr=(i,n=5)=>'ABCDE'[i%n]+(1+Math.floor(i/n));
const dist=(i,j,n=5)=>Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n));
const spin=v=>((v<<1)&15)|(v>>3);
const on=(v,j)=>Boolean(v&(1<<j));
const total=v=>v.toString(2).split('1').length-1;
function symmetry(n,rand){
 const mirror=rand(2),turn=rand(4);
 return i=>{
  let x=i%n,y=Math.floor(i/n);
  if(mirror)x=n-1-x;
  for(let r=0;r<turn;r++)[x,y]=[n-1-y,x];
  return x+n*y
 }
}
function pipes(hard,rand,mix){
 // Routes explicitly share their trunk. Derive all the ports, including
 // the spring and mouths, after rotating and reflecting the whole level.
 const layout=symmetry(4,rand);
 const paths=hard?[
  [[4,5,1,0],[4,5,6,7,3],[4,5,6,10,9,13,14,15,11]],
  [[0,4,5,1,2,3],[0,4,5,9,8,12],[0,4,5,9,10,11,15,14]],
  [[1,5,4,0],[1,5,6,2,3,7],[1,5,6,10,9,13,14,15]]
 ]:[
  [[4,5,6,2,1],[4,5,6,10,9,13,14,15,11]],
  [[0,4,5,1,2,3],[0,4,5,9,10,14,15]],
  [[3,7,6,2,1,0],[3,7,6,5,9,13,14,10]]
 ];
 const routes=paths[rand(paths.length)].map(row=>row.map(layout)),answer=Array(16).fill(0);
 for(const row of routes)for(let i=1;i<row.length;i++){
  const a=row[i-1],b=row[i],d=[-4,1,4,-1].indexOf(b-a);
  answer[a]|=1<<d;answer[b]|=1<<((d+2)%4)
 }
 const source=routes[0][0],ends=routes.map(row=>row.at(-1));
 const order=[...new Set(routes.flat())].filter(i=>i!==source&&!ends.includes(i));
 const v=answer.slice(),rotate=mix(order).slice(0,hard?6:4);
 if(!rotate.includes(order[0]))rotate[0]=order[0];
 let extras=hard?2+rand(3):rand(3);
 for(const i of rotate){
  let turns=1;
  if(extras&&![5,10].includes(answer[i])){turns+=1;extras--}
  for(let j=turns;j<4;j++)v[i]=spin(v[i])
 }
 return {source,ends,order,answer,initial:{v}}
}
function flowing(c,s){
 const wet=new Set([c.source]);
 for(const i of wet)for(let d=0;d<4;d++){
  const j=step(i,d,4);
  if(j!==-1&&on(s.v[i],d)&&on(s.v[j],(d+2)%4))wet.add(j)
 }
 return wet
}
const toggleMasks=Array.from({length:9},(_,i)=>[0,1,2,3].reduce((m,d)=>{
 const j=step(i,d,3);return j<0?m:m|1<<j
},1<<i));
const lampAnswers=[];
for(let presses=0;presses<512;presses++){
 let mask=511;
 for(let i=0;i<9;i++)if(on(presses,i))mask^=toggleMasks[i];
 lampAnswers[mask]=presses
}
function tagEnds(c,n){
 const i=Math.abs(n)-1,p=[c.chain[i],c.chain[i+1]];
 return n>0?p:p.reverse()
}
function readyTag(c,s){
 const chain=s.bands.map(v=>tagEnds(c,v));
 return chain[0][0]===c.chain[0]&&chain.slice(1).every((p,j)=>p[0]===chain[j][1])&&chain[3][1]===c.chain[4]
}
function vault(rand,mix){
 // Keep only clues that pinpoint one tile, and need at least two readings.
 const cells=Array.from({length:25},(_,i)=>i);
 for(;;){
  const [target,...pins]=mix(cells).slice(0,4);
  if(new Set(pins.map(i=>i%5)).size===1||new Set(pins.map(i=>i/5|0)).size===1)continue;
  const ranges=pins.map(j=>dist(target,j));
  if(Math.min(...ranges)<2||Math.max(...ranges)>5||new Set(ranges).size<2)continue;
  const matches=pins.map((j,m)=>cells.filter(i=>!pins.includes(i)&&dist(i,j)===ranges[m]));
  if(matches.some(list=>list.length<3))continue;
  if(cells.filter(i=>matches.every(list=>list.includes(i))).length!==1)continue;
  return {pins,ranges,target,initial:{sel:-1,opened:false}}
 }
}
function boardFor(id,seed){
 const {rand,mix}=makeRandom(seed);
 if(id===0||id===4)return pipes(id===4,rand,mix);
 if(id===1){
  const list=lampAnswers.map((p,i)=>i).filter(i=>[3,4].includes(total(lampAnswers[i]))&&total(i)>=3&&total(i)<=6);
  return {initial:{mask:list[rand(list.length)]}}
 }
 if(id===2||id===5){
  const pool=id===2?slides:crossings,orient=symmetry(5,rand),map=[];
  [...pool[rand(pool.length)]].forEach((ch,i)=>map[orient(i)]=ch);
  const start=map.indexOf('S'),goal=map.indexOf('G'),pearls=map.map((ch,i)=>ch==='*'?i:-1).filter(i=>i>=0);
  return {map,start,goal,pearls,initial:{pos:start,got:0,high:false}}
 }
 if(id===3){
  const chain=mix(stamps).slice(0,5),bands=mix([1,2,3,4]);
  while(bands.some((v,i)=>v===i+1))bands.splice(0,4,...mix([1,2,3,4]));
  const flip=mix([0,1,2,3]).slice(0,rand(2)+2);
  for(const i of flip)bands[i]*=-1;
  return {chain,initial:{bands,sel:-1}}
 }
 return vault(rand,mix)
}
function cleared(id,c,s){
 if(id===0||id===4){const wet=flowing(c,s);return c.ends.every(i=>wet.has(i))&&wet.size===c.order.length+c.ends.length+1}
 if(id===1)return s.mask===511;
 if(id===2)return s.got===3&&s.pos===c.goal;
 if(id===3)return readyTag(c,s);
 if(id===5)return s.got===1&&s.pos===c.goal&&!s.high;
 return s.opened
}
function safe(c,i){return 'SO*G'.includes(c.map[i])}
function dry(c,s,i){return i>=0&&(safe(c,i)||c.map[i]===(s.high?'H':'L'))}
function travel(id,c,s,k){
 if(k==='tide')return id===5&&safe(c,s.pos)?{...s,high:!s.high}:null;
 const d=dirs.indexOf(k);
 if(d<0)return null;
 let {pos,got}=s;
 do{
  const next=step(pos,d,5);
  if(next<0||c.map[next]==='#'||(id===5&&!dry(c,s,next)))break;
  pos=next;
  const index=c.pearls.indexOf(pos);
  if(index!==-1)got|=1<<index;
  if(id===2&&pos===c.goal&&got===3)break
 }while(id===2);
 return pos===s.pos?null:{...s,pos,got}
}
function routeFrom(id,c,s){
 const seen=new Set(),queue=[[s,[]]];
 for(const [v,path] of queue){
  if(cleared(id,c,v))return path;
  const key=v.pos*8+v.got*2+Number(v.high);
  if(seen.has(key))continue;
  seen.add(key);
  for(const k of (id===2?dirs:[...dirs,'tide'])){
   const next=travel(id,c,v,k);if(next)queue.push([next,[...path,k]])
  }
 }
 return null
}
// Immutable steps are also used for loading, undo, hints and verification.
function act(id,c,s,k){
 if(cleared(id,c,s))return null;
 if(id===2||id===5)return travel(id,c,s,k);
 if(id===3&&k==='flip'){
  if(s.sel<0)return null;
  const bands=s.bands.slice();bands[s.sel]*=-1;return {bands,sel:-1}
 }
 if(id===6&&k==='dig')return s.sel===c.target?{...s,opened:true}:null;
 if(!/^cell\d{1,2}$/.test(k))return null;
 const i=Number(k.slice(4));
 if(id===0||id===4){
  if(!c.order.includes(i))return null;
  const v=s.v.slice();v[i]=spin(v[i]);return {v}
 }
 if(id===1&&i<9)return {mask:s.mask^toggleMasks[i]};
 if(id===3&&i<4){
  if(s.sel<0||s.sel===i)return {...s,sel:s.sel===i?-1:i};
  const bands=s.bands.slice();[bands[i],bands[s.sel]]=[bands[s.sel],bands[i]];return {bands,sel:-1}
 }
 if(id===6&&i<25&&!c.pins.includes(i)&&i!==s.sel)return {sel:i,opened:false};
 return null
}
function guidance(id,c,s){
 const cell=(i,text)=>({k:'cell'+i,text});
 if(id===0||id===4){
  const i=c.order.find(j=>s.v[j]!==c.answer[j]);
  return cell(i,'Turn the pipe at '+addr(i,4)+' clockwise once.')
 }
 if(id===1){
  const mask=lampAnswers[s.mask],i=toggleMasks.findIndex((_,j)=>on(mask,j));
  return cell(i,'Tap the '+['top left','top centre','top right','middle left','centre','middle right','bottom left','bottom centre','bottom right'][i]+' lantern once.')
 }
 if(id===2||id===5){
  const path=routeFrom(id,c,s);
  if(!path)return {k:'undo',text:'You’re trapped. Undo the last move to get back to open water.'};
  const k=path[0];
  return {k,text:k==='tide'?'Change to '+(s.high?'low':'high')+' tide from this stone.':(id===2?'Slide ':'Walk ')+k+' to '+addr(travel(id,c,s,k).pos)+'.'}
 }
 if(id===3){
  const i=s.bands.findIndex((v,j)=>v!==j+1),j=s.bands.findIndex(v=>Math.abs(v)===i+1);
  if(s.sel>=0&&s.sel!==i)return cell(s.sel,'Tap the selected strip again to put it down.');
  if(s.sel!==i)return cell(i,'Select strip '+(i+1)+'. Its left stamp should be the '+stampName[c.chain[i]]+'.');
  if(j===i)return {k:'flip',text:'Flip this strip so the '+stampName[c.chain[i]]+' faces left.'};
  return cell(j,'Swap the selected strip with strip '+(j+1)+'.')
 }
 return s.sel===c.target?{k:'dig',text:'That square matches all three distances. Dig here.'}:cell(c.target,'Try '+addr(c.target)+'. Count from each stone to check the distances.')
}

// Exact minimum for the starting layout. The independent solver tests check
// each template rather than relying on the generator's scramble length.
function moveTarget(id,c){
 const s=c.initial;
 if(id===0||id===4){
  // Each pipe network has one solution. Stop at the first matching rotation
  // because a straight pipe repeats after two turns.
  let turns=0;
  for(const i of c.order){
   let v=s.v[i];
   while(v!==c.answer[i]){v=spin(v);turns++}
  }
  return turns
 }
 if(id===1)return total(lampAnswers[s.mask]);
 if(id===2||id===5)return routeFrom(id,c,s).length;
 if(id===3){
  // Each reversed strip needs a flip. Placing a displaced strip in its
  // own slot breaks one link of its permutation cycle per swap.
  const ids=s.bands.map(Math.abs);
  let moves=s.bands.filter(n=>n<0).length;
  for(let i=0;i<ids.length;i++){
   while(ids[i]!==i+1){
    const j=ids[i]-1;
    [ids[i],ids[j]]=[ids[j],ids[i]];
    moves++
   }
  }
  return moves
 }
 return 1 // One confirmed dig. Looking at squares is free.
}
function movesUsed(id,d){
 if(id===6)return d.tries+Number(d.won);
 if(id===3)return d.history.reduce((n,s,i)=>{
  const next=d.history[i+1]||d.s;
  return n+Number(s.bands.some((v,j)=>v!==next.bands[j]))
 },0);
 return d.moves.length
}
