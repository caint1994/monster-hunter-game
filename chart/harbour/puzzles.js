'use strict';
const markNames=['Sun','Wave','Star'];
const tileName=i=>['top left','top centre','top right','middle left','centre','middle right','bottom left','bottom centre','bottom right'][i];
const letter=i=>'ABC'[i];
const pairs=[[0,1],[1,2],[2,0]];
const dockDirs=[1,-5,5,-1],dirWord=['right','up','down','left'];

// A campaign supplies a stable seed. Reopening a puzzle, using hints or
// resetting it cannot consume randomness or change later boards.
function makeHarbour(seed){
 let n=seed>>>0;
 function index(length){
  n=(Math.imul(n,1664525)+1013904223)>>>0;
  return Math.floor(n*length/4294967296)
 }
 const pick=list=>list[index(list.length)];
 function shuffle(list){
  const out=[];
  while(list.length)out.push(list.splice(index(list.length),1)[0]);
  return out
 }
 // Rotate / reflect the entire level, including terminals, input and walls.
 function layout(size){
  const mirror=pick([true,false]),turns=pick([0,1,2,3]);
  function square(i){
   let x=i%size,y=Math.floor(i/size);
   if(mirror)x=size-1-x;
   for(let j=0;j<turns;j++)[x,y]=[size-1-y,x];
   return x+y*size
  }
  function cable(v){
   if(mirror)v=(v&5)|((v&2)<<2)|((v&8)>>2);
   for(let j=0;j<turns;j++)v=spin(v);
   return v
  }
  return {square,cable}
 }
 const panel=layout(3),wired=[];
 [2,12,4,6,11,9,3,10,8].forEach((mask,i)=>{wired[panel.square(i)]=panel.cable(mask)});
 const terminals=[0,2,8].map(panel.square);
 const wires=wired.slice();
 // One short branch starts live. The other two need 4–6 quarter turns.
 const turns=shuffle([1,pick([1,2]),pick([1,2])]);
 [pick([1,5]),3,6,7].map(panel.square).forEach((i,j)=>{
  for(let k=turns[j]||1;k<4;k++)wires[i]=spin(wires[i])
 });

 // All three marks appear. Avoid identical adjacent flashes and palindromes.
 const [a,b,c]=shuffle([0,1,2]);
 const call=pick([[a,b,c,a],[a,b,c,b],[a,b,a,c]]);

 // The first two statements always contradict one another. The third
 // statement must be false for exactly one of the three hiding places.
 const [yes,no,other]=shuffle([0,1,2]),[decoy,answer]=shuffle([0,1,2]),labels=[];
 labels[yes]='Voltrix is in '+letter(decoy)+'.';
 labels[no]='Voltrix is not in '+letter(decoy)+'.';
 labels[other]='Voltrix is not in '+letter(answer)+'.';

 const pier=layout(5).square;
 const gaps=[0,2,5,9,14,16,23].map(pier);
 const start=pier(pick([20,21,15,6])),cargo=pier(11),plate=pier(3);
 const vertical=Math.abs(plate-pier(13))===10;

 // Construct by reversing known pair moves. Each mark needs 1–5 steps,
 // so players can solve without ever having to turn past the pointer.
 const [sw,ws,ss]=shuffle(pick([[1,1,2],[1,2,2],[1,1,3],[0,2,2],[0,2,3],[1,2,3]]));
 const angles=[6-sw-ss,6-sw-ws,6-ws-ss];

 // Two seals repeat and one appears only once. Vary both the names and
 // which slots repeat. Build the clue and answer from the same rule.
 const [first,once,twice]=shuffle([0,1,2]),before=pick([true,false]);
 const last=shuffle([0,before?2:1]);
 const seals=before?[first,once,twice]:[first,twice,once];
 seals.push(seals[last[0]],seals[last[1]]);
 const note='“A '+markNames[first]+' opens the call. The only '+markNames[once]+' comes just '+
  (before?'before':'after')+' the first '+markNames[twice]+'. Finish by repeating seal '+(last[0]+1)+', then seal '+(last[1]+1)+'.”';

 // Disjoint cycles guarantee every piece starts misplaced and that the
 // restored picture takes six or seven swaps, with no forced slide moves.
 const pieces=[],order=shuffle([0,1,2,3,4,5,6,7,8]);
 for(const count of pick([[4,5],[3,3,3],[2,3,4],[2,7]])){
  const cycle=order.splice(0,count);
  cycle.forEach((v,i)=>{pieces[v]=cycle[(i+1)%count]})
 }

 return [
  {title:'Harbour relays',who:'Dr Lyra',art:'lyra',spot:'Genesis City',badge:'lab',
   say:'The ferry’s lost in the fog. Light all three lamps to wake this relay.',
   goal:'Tap the cables to turn them. Connect each beacon to the centre.',
   win:'The first relay hums to life. Find the other two around Genesis City.',
   hints:['Each beacon has a short cable. Join that end to the power core in the middle.',
    'The '+tileName(panel.square(8))+' beacon needs three pieces. Take its cable through the '+tileName(panel.square(6))+' corner.'],
   init:()=>({w:wires.slice(),terminals:terminals.slice(),wired:wired.slice()})},
  {title:'An echo in the bay',who:'Tideclaw',art:'Tideclaw',spot:'Genesis City',badge:'echo-wave',
   say:'Tideclaw taps the relay. Something out at sea taps back.',
   goal:'Play the signal. Tap the four symbols in reverse. Replay as often as you like.',
   win:'Tideclaw answers the last note with a splash. The signal is coming from Sunwake Pier.',
   hints:['Start with the last symbol you saw. Replay the signal without losing your answer.','The original call stays on screen now. Read it from right to left.'],
   init:()=>({call:call.slice(),seq:[],heard:false})},
  {title:'The stowaway',who:'Riven',art:'riven',spot:'Sunwake Pier',badge:'ferry',
   say:'Voltrix is hiding in one of these crates. Two labels are wrong. Only one tells the truth.',
   goal:'Which crate holds Voltrix? Tap it to make your guess.',
   win:'Voltrix leaps out in a shower of sparks. Defeat it to restart the turbine and free the ferry ramp!',
   hints:['Imagine Voltrix is in one crate. Read all three labels with that guess in mind. Exactly one should be true.',
    'Labels '+letter(yes)+' and '+letter(no)+' contradict each other. One of them must be true, wherever Voltrix is.'],
   init:()=>({box:-1,labels:labels.slice(),answer,other})},
  {title:'The ferry ramp',who:'Keeper Marina',art:'marina',spot:'Sunwake Pier',badge:'ferry',
   say:'Push the crate onto the gold plate to lower the ramp. Mind the gaps!',
   goal:'Tap a plank to walk there. Tap the crate from beside it to push. You can’t pull it back.',
   win:'The ramp drops into place. Across the water, three chimes are swaying in the wind.',
   hints:['Every push moves the crate away from Tideclaw. Leave space to walk around it.',
    'Move the crate into the same '+(vertical?'column':'row')+' as the plate, then push it towards the plate. Undo a push if you get stuck.'],
   init:()=>({pos:start,box:cargo,gaps:gaps.slice(),goal:plate})},
  {title:'Harbour chimes',who:'Keeper Marina',art:'marina',spot:'Brinebell Cove',badge:'echo-star',
   say:'Line up the three symbols under the gold pointer to hear the harbour call.',
   goal:'Tap a pair to turn both rings clockwise. The numbers show steps left to the top.',
   win:'The chimes ring out together. The keeper’s note is waiting at the Great Bell.',
   hints:['Count how many clockwise steps each mark needs to reach the top. The rings have six positions.',
    'The top is 0. Read the counts under the rings. Try to reduce the two biggest counts together.'],
   init:()=>({angles:angles.slice()})},
  {title:'The Great Bell',who:'Keeper Marina',art:'marina',spot:'Brinebell Cove',badge:'bell-icon',
   say:note,goal:'Set five seals using the keeper’s note. Symbols can repeat.',
   win:'Three notes roll across the harbour. Then a fourth knock answers from below the waves. Sol’s boat is coming home!',
   hints:['Look at the last sentence. Which two seals must appear twice?',
    'Seals '+(last[0]+1)+' and 4 match. Seals '+(last[1]+1)+' and 5 match. Neither pair can be the single '+markNames[once]+'.'],
   init:()=>({seq:[],seals:seals.slice()})},
  {title:'Mend the Minnow',who:'Keeper Marina',art:'marina',spot:'Brinebell Cove',badge:'ferry',
   say:'Nix’s model ferry washed up in pieces. Look for its red flag and orange life ring.',
   goal:'Tap two pieces to swap them. Rebuild the little boat with its flag at the top.',
   win:'The Minnow floats again! Nix is waiting on the waterfront with a field kit.',
   hints:['Start with the sky. Look for the red flag and the top of the cabin.','The gold stripe crosses the middle. Match the white railings, then line up the waves at the bottom.'],
   init:()=>({pieces:pieces.slice(),sel:-1})}
 ]
}

// Open ends use north, east, south and west bits. Trace only connected edges.
function spin(x){return ((x<<1)&15)|(x>>3)}
function powered(w){
 const a=new Set([4]);
 for(const i of a)for(const [k,j] of [-3,1,3,-1].entries()){
  if((k===1&&i%3===2)||(k===3&&i%3===0))continue;
  if((w[i]&(1<<k))&&(w[i+j]&(1<<((k+2)%4))))a.add(i+j);
 }
 return a
}
function neighbour(pos,d,gaps){
 const to=pos+d;
 if(!dockDirs.includes(d)||to<0||to>=25||gaps.includes(to)||Math.abs(to%5-pos%5)>1)return -1;
 return to
}
function dockStep(s,d){
 const pos=neighbour(s.pos,d,s.gaps);
 if(pos<0)return null;
 const box=pos===s.box?neighbour(s.box,d,s.gaps):s.box;
 return box<0?null:{...s,pos,box}
}
function pathTo(s,target){
 const seen=new Set([s.pos]),q=[[s.pos,[]]];
 for(const [i,path] of q){
  if(i===target)return path;
  for(const d of dockDirs){
   const n=neighbour(i,d,s.gaps);
   if(n>=0&&n!==s.box&&!seen.has(n)){seen.add(n);q.push([n,[...path,d]])}
  }
 }
 return null
}
function turnPair(a,j){return a.map((x,i)=>pairs[j].includes(i)?(x+1)%6:x)}
function shortest(start,key,solved,moves,step){
 const queue=[[start,[]]],seen=new Set([key(start)]);
 for(const [s,path] of queue){
  if(solved(s))return path;
  for(const m of moves){
   const next=step(s,m);
   if(!next||seen.has(key(next)))continue;
   seen.add(key(next));queue.push([next,[...path,m]])
  }
 }
 return null
}
const dockPlan=s=>shortest(s,v=>v.pos*25+v.box,v=>v.box===s.goal,dockDirs,dockStep);
const ringPlan=a=>shortest(a,v=>v.join(''),v=>v.every(n=>!n),[0,1,2],turnPair);
const rightBox=s=>s.box===s.answer;
function solved(i,s){
 switch(i){
  case 0:{const live=powered(s.w);return s.terminals.every(j=>live.has(j))}
  case 1:return s.seq.length===4&&s.seq.every((x,j)=>x===s.call[3-j]);
  case 2:return rightBox(s);
  case 3:return s.box===s.goal;
  case 4:return s.angles.every(x=>!x);
  case 5:return s.seq.length===5&&s.seq.every((x,j)=>x===s.seals[j]);
  case 6:return s.pieces.every((v,j)=>v===j);
 }
 return false
}
function suggestion(page,s,history=1){
 const back=history?'undo':'reset';
 switch(page){
  case 0:{
   const j=s.w.findIndex((v,i)=>v!==s.wired[i]);
   return ['Turn the '+tileName(j)+' cable clockwise once.',j]
  }
  case 1:case 5:{
   if(page===1&&!s.heard)return ['Play the call once. You can now see all four marks.','play'];
   const target=page===1?s.call.slice().reverse():s.seals;
   if(s.seq.some((x,j)=>x!==target[j]))return ['One of your marks is out of place. '+(history?'Undo the last mark.':'Reset the board.'),back];
   return s.seq.length<target.length?['Set '+markNames[target[s.seq.length]]+' in slot '+(s.seq.length+1)+'.',target[s.seq.length]]:['Your marks are ready. Confirm them now.','check']
  }
  case 2:return rightBox(s)?['Open your chosen crate.','check']:
   ['Label '+letter(s.other)+' must be wrong. What’s the opposite of “not in '+letter(s.answer)+'”?',s.answer];
  case 3:{
   const plan=dockPlan(s);
   if(!plan)return [history?'The crate is trapped. Undo one move.':'Reset the board for a fresh start.',back];
   const d=plan[0],push=s.pos+d===s.box;
   return [(push?'Push the crate ':'Move Tideclaw ')+dirWord[dockDirs.indexOf(d)]+' one square.','step'+d]
  }
  case 4:{
   const j=ringPlan(s.angles)[0];return ['Turn '+pairs[j].map(i=>markNames[i]).join(' and ')+' together once.',j]
  }
  case 6:{
   const wrong=s.pieces.findIndex((p,j)=>p!==j),j=s.sel<0?wrong:s.pieces.indexOf(s.sel);
   return [s.sel<0?'Pick the '+tileName(j)+' piece.':s.sel===j?'This piece is already home. Tap it again to put it down.':'Swap with the '+tileName(j)+' piece.',j]
  }
 }
}
