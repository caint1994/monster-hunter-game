'use strict';
const signalInputs=[
 [...range(3).map(i=>'p'+i),...range(3).map(i=>'m'+i)],
 range(8).map(i=>'d'+i),range(5).map(i=>'w'+i),range(12).map(i=>'c'+i)
];
function flightScope(linked){
 const n=linked?9:7,wrap=x=>(x%n+n)%n,dials=['Pitch','Gain','Delay'];
 // The leading knob can never be adjusted by a later one. Its net
 // change is fixed modulo n, so the shortest signed change is optimal.
 function solve(c,s){
  const keys=[];let drag=0;
  s.forEach((v,i)=>{
   const delta=wrap(c.goal[i]-v+drag);
   const signed=delta>n/2?delta-n:delta;
   for(let j=0;j<Math.abs(signed);j++)keys.push((signed>0?'p':'m')+i);
   drag=linked?signed:0
  });
  return keys
 }
 function next(c,s,k){
  if(!signalInputs[0].includes(k))return null;
  const i=+k[1],step=k[0]==='p'?1:-1;
  return s.map((v,j)=>wrap(v+(j===i?step:linked&&j===i+1?-step:0)))
 }
 function make(r){
  const goal=range(3).map(()=>r(n));
  // Choose signed dial turns first so the generated distance is bounded.
  let start=goal;
  const long=r(3);
  range(3).forEach(i=>{
   const turns=(linked?2:1)+(long===i?1:0)+r(2),key=(r(2)?'p':'m')+i;
   for(let j=0;j<turns;j++)start=next(null,start,key)
  });
  return {goal,start}
 }
 function render(c,s){
  const wave=([pitch,gain,delay])=>range(201).map(i=>
   (i?'L':'M')+(i*2)+' '+(59-(12+gain*4.5)*Math.sin(2*Math.PI*((pitch+2)*i/200+delay/n))).toFixed(1)).join('');
  const describe=a=>a.map((v,i)=>dials[i]+' '+(v+1)).join(', ');
  const scope='<svg viewBox="0 0 400 118" preserveAspectRatio="none" role="img" aria-label="Received '+describe(s)+'. Target '+describe(c.goal)+'">'+
   '<defs><pattern id="scopeGrid" width="20" height="20" y="-1" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" stroke="#34667c" fill="none"/></pattern></defs>'+
   '<rect width="400" height="118" fill="url(#scopeGrid)"/><path d="M0 59H400M200 0V118" stroke="#5092a5"/>'+
   '<path d="'+wave(s)+'" stroke="#61ffe5" stroke-width="4.5" fill="none"/><path d="'+wave(c.goal)+'" fill="none" stroke="#ffe190" stroke-width="3.5" stroke-dasharray="8 4"/></svg>';
  const controls=dials.map((name,i)=>{
   const button=up=>slot((up?'p':'m')+i,up?'+':'−','',(up?'Raise ':'Lower ')+name+(linked&&i<2?(up?', lower ':', raise ')+dials[i+1]:''));
   const ticks=range(n).map(j=>'<i class="'+(j===c.goal[i]?'aim ':'')+(s[i]===j?'now':'')+'"></i>').join('');
   return '<div class="sf-channel"><b>'+name+'</b><div>'+button(false)+'<span aria-hidden="true">'+ticks+'</span>'+button(true)+'</div></div>'
  }).join('');
  return ['<div class="sf-scope">'+scope+'<div class="sf-dials">'+controls+'</div></div>',
   s.filter((v,i)=>v===c.goal[i]).length+' / 3 dials tuned']
 }
 return {make,next,solve,render,win:(c,s)=>s.every((v,i)=>v===c.goal[i]),
  task:linked?'Match the dashed gold wave. Dials wrap around and shift the next dial in reverse.':'Match the dashed gold wave. Tap − or + to tune each dial. The ends wrap around.',
  tip:linked?'Tune Pitch, then Gain, then Delay. Each dial adjusts the one to its right, leaving earlier dials alone.':'The gold marker shows where to move the bright tick. Passing an end takes you to the opposite side.'}
}
function flightDelivery(expertMode){
 const n=expertMode?8:6,cards=range(n),keys=signalInputs[1].slice(0,n);
 const bits=s=>cards.filter(i=>s&(1<<i));
 const total=(arr,s)=>bits(s).reduce((sum,i)=>sum+arr[i],0);
 const solve=(c,s)=>bits(c.goal^s).map(i=>keys[i]);
 function make(r){
  // Require a unique two-clue solution. Each individual clue must
  // admit a decoy, so neither the scale nor the stamps give it away.
  const masks=range(1<<n);
  for(let trial=0;trial<32;trial++){
   const weight=cards.map(()=>3+r(10)),postage=cards.map(()=>1+r(6));
   if(new Set(cards.map(i=>weight[i]*10+postage[i])).size<n)continue;
   const grams=masks.map(s=>total(weight,s)),stamps=masks.map(s=>total(postage,s));
   const tally=a=>a.reduce((m,v)=>m.set(v,(m.get(v)||0)+1),new Map());
   const codes=masks.map(s=>grams[s]*100+stamps[s]);
   const all=tally(codes),g=tally(grams),p=tally(stamps);
   const possible=masks.filter(s=>bits(s).length===n/2&&all.get(codes[s])===1&&g.get(grams[s])>1&&p.get(stamps[s])>1);
   if(!possible.length)continue;
   const goal=possible[r(possible.length)];
   const starts=masks.filter(s=>bits(s^goal).length>=n-2&&bits(s^goal).length<n&&bits(s).length===n/2);
   return {weight,postage,goal,start:starts[r(starts.length)]}
  }
  // Tested fixed layouts also keep both clues necessary.
  return expertMode?{weight:[8,6,3,11,7,9,5,10],postage:[3,6,4,1,5,3,2,5],goal:23,start:225}:
   {weight:[8,6,3,11,7,9],postage:[3,6,4,1,5,3],goal:7,start:49}
 }
 function next(c,s,k){
  const i=keys.indexOf(k);
  return i<0?null:s^(1<<i)
 }
 function render(c,s){
  function readout(label,values,unit){
   const value=total(values,s),target=total(values,c.goal);
   return '<div class="'+(value===target?'sf-match':'')+'"><b>'+label+'</b>'+value+' / '+target+unit+'</div>'
  }
  const grid=cards.map(i=>{
   const packed=s&(1<<i),stamp=c.postage[i],mass=c.weight[i];
   const card='<svg aria-hidden="true" viewBox="0 0 84 46">'+
    '<rect x="2" y="2" width="80" height="42" rx="5" fill="#f0c587" stroke="#743841" stroke-width="2"/>'+
    '<path d="m3 42 33-24q6-4 12 0l33 24" fill="#ffe6bd" stroke="#c88559"/>'+
    '<path d="m3 4 34 22q5 3 10 0L81 4" fill="#fff6d9" stroke="#c88559"/>'+
    '<rect x="55" y="5" width="23" height="23" rx="2" fill="#ae3948" stroke="#fff6df" stroke-dasharray="2 2" stroke-width="2"/>'+
    '<text x="66" y="23" fill="white" text-anchor="middle" font-size="18" font-weight="900">'+stamp+'</text>'+
    (packed?'<circle cx="16" cy="16" r="13" fill="#086453"/><path d="m9 16 5 5 9-10" fill="none" stroke="white" stroke-width="3"/>':'')+'</svg>';
   return slot(keys[i],card+'<b>'+mass+' g</b>',packed?'sf-packed':'',
    (packed?'Remove ':'Pack ')+'envelope '+(i+1)+', '+mass+' grams, '+stamp+' postage')
  }).join('');
  return ['<div class="sf-delivery"><div class="sf-scale">'+readout('Weight',c.weight,' g')+readout('Postage',c.postage,'')+'</div><div class="sf-mail" style="--columns:'+n/2+'">'+grid+'</div></div>',
   bits(s).length+' packed · Red stamps show postage']
 }
 return {make,next,solve,render,win:(c,s)=>s===c.goal,
  task:'Repack Sora’s mailbag to match both totals. Tap an envelope to add it or take it out.',
  tip:'Only checked envelopes are in the bag. Look for a swap that fixes the weight, then check how it changes the stamp total.'}
}
function flightBells(expertMode){
 const n=expertMode?6:5,channels=range(n),keys=signalInputs[2].slice(0,n-1);
 const names=['Low','Mid','High'],tints=['#75efef','#ffd079','#ffa598'];
 function next(c,s,k){
  const i=keys.indexOf(k);
  if(i<0||s[i]===s[i+1])return null;
  return s.slice(0,i)+s[i+1]+s[i]+s.slice(i+2)
 }
 // Adjacent swaps preserve the order of identical notes. Moving each
 // next required note from its nearest occurrence costs one per crossing.
 function solve(c,s){
  const path=[];
  for(const i of channels){
   const j=s.indexOf(c.goal[i],i);
   for(let l=j-1;l>=i;l--){path.push(keys[l]);s=next(c,s,keys[l])}
  }
  return path
 }
 function make(r){
  const notes=channels.map(i=>String(i%3));
  for(let i=n-1;i>0;i--){const j=r(i+1);[notes[i],notes[j]]=[notes[j],notes[i]]}
  const goal=notes.join(''),queue=[goal],seen=new Set(queue);
  for(const s of queue)for(const k of keys){
   const b=next(null,s,k);
   if(b!==null&&!seen.has(b)){seen.add(b);queue.push(b)}
  }
  const starts=queue.filter(s=>solve({goal},s).length>=(expertMode?6:4));
  return {goal,start:starts[r(starts.length)]}
 }
 function render(c,s){
  const bx=i=>60+120*i,ox=i=>(i+.5)*360/n;
  const bells=names.map((note,i)=>'<g transform="translate('+bx(i)+' 2)">'+
   '<circle cy="8" r="6" fill="none" stroke="'+tints[i]+'" stroke-width="4"/><circle cy="42" r="7" fill="'+tints[i]+'"/>'+
   '<path d="M-27 40C-11 23-28 11 0 7C28 11 11 23 27 40Z" fill="'+tints[i]+'" stroke="#091c30" stroke-width="2"/>'+
   '<path d="M-17 35H17M-11 27Q-12 15-4 14" stroke="#fffad7" fill="none" stroke-width="3"/>'+
   '<text x="32" y="31" font-size="16" fill="'+tints[i]+'" font-weight="800">'+note+'</text></g>').join('');
  const ducts=channels.map(i=>{
   const path='M'+ox(i)+' 110C'+ox(i)+' 76 '+bx(s[i])+' 86 '+bx(s[i])+' 50';
   return '<path d="'+path+'" stroke="#051c2f" stroke-width="10"/><path d="'+path+'" stroke="'+tints[s[i]]+'" stroke-width="5"/>'
  }).join('');
  const notes=channels.map(i=>'<span role="img" aria-label="Duct '+(i+1)+', '+names[s[i]]+', target '+names[c.goal[i]]+'" class="'+(s[i]===c.goal[i]?'sf-hit':'')+'"><b style="color:'+tints[s[i]]+'">'+names[s[i]]+'</b><small>'+names[c.goal[i]]+'</small></span>').join('');
  const arrows='<svg width="28" height="20" viewBox="0 0 28 20" aria-hidden="true"><path d="M7 2 2 7h19M21 18l5-5H7" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  const swap=keys.map((k,i)=>slot(k,arrows,'','Swap ducts '+(i+1)+' and '+(i+2),s[i]===s[i+1])).join('');
  return ['<div class="sf-bells" style="--pipes:'+n+'"><svg aria-hidden="true" viewBox="0 0 360 110"><g fill="none">'+ducts+'</g>'+bells+'</svg>'+
   '<div class="sf-notes">'+notes+'</div><div class="sf-swaps">'+swap+'</div></div>',
   channels.filter(i=>s[i]===c.goal[i]).length+' / '+n+' notes aligned']
 }
 return {make,next,solve,render,win:(c,s)=>s===c.goal,
  task:'Swap neighbouring air ducts. Match each note to the one below it.',
  tip:'Read from the left. Find the nearest missing note on its right and swap it left until it lands in place.'}
}
function flightBeacon(expertMode){
 const width=expertMode?4:3,tiles=range(width*3),rotors=expertMode?7:5;
 const directions=[1,2,4,8],delta=[-width,1,width,-1],opposite=[4,8,1,2];
 const turn=v=>((v<<1)&15)|(v>>3);
 const outside=(i,d)=>[i<width,i%width===width-1,i>=2*width,i%width===0][d];
 const entrance=width,exit=2*width-1;
 // Count *all* valid configurations, not just the one used to build the
 // board. Prune rotations against both earlier neighbours and the frame.
 function layouts(grid,free){
  const board=[],out=[];
  function visit(i){
   if(i===tiles.length){
    if(power(board).size===tiles.length)out.push(board.slice());
    return
   }
   const fits=(d,bit)=>outside(i,d)?
    bit===(i===entrance&&d===3||i===exit&&d===1):
    d===1||d===2||bit===!!(board[i+delta[d]]&opposite[d]);
   let v=grid[i];
   do{
    if(directions.every((b,d)=>fits(d,!!(v&b)))){board[i]=v;visit(i+1)}
    v=turn(v)
   }while(free[i]&&v!==grid[i])
  }
  visit(0);return out
 }
 function power(s){
  const on=new Set();
  if(s[entrance]&8)on.add(entrance);
  for(const i of on)directions.forEach((b,d)=>{
   const j=i+delta[d];
   if((s[i]&b)&&!outside(i,d)&&(s[j]&opposite[d]))on.add(j)
  });
  return on
 }
 function solve(c,s){
  let best;
  for(const layout of c.layouts){
   const path=[];
   for(const i of tiles)for(let v=s[i];v!==layout[i];v=turn(v))path.push('c'+i);
   if(!best||path.length<best.length)best=path
  }
  return best
 }
 function make(r){
  const grid=tiles.map(()=>0),regions=tiles.slice(),edges=[];
  for(const i of tiles)for(const d of [1,2])if(!outside(i,d))edges.push([i,d]);
  while(edges.length){
   const [i,d]=edges.splice(r(edges.length),1)[0],j=i+delta[d],from=regions[j];
   if(regions[i]===from)continue;
   grid[i]|=directions[d];grid[j]|=opposite[d];
   for(const t of tiles)if(regions[t]===from)regions[t]=regions[i]
  }
  grid[entrance]|=8;grid[exit]|=2;
  const free=tiles.map(()=>false),options=tiles.filter(i=>grid[i]!==15);
  for(let j=0;j<rotors;j++)free[options.splice(r(options.length),1)[0]]=true;
  const valid=layouts(grid,free);
  // Spend a bounded number of inverse turns. Do not turn a tile
  // through a complete cycle or a straight wire through a half-turn.
  const budget=expertMode?8+r(6):5+r(5);
  const turns=tiles.map(i=>!free[i]?0:turn(turn(grid[i]))===grid[i]?1:3);
  const start=grid.slice();
  for(let j=0;j<budget;j++){
   const choices=tiles.filter(i=>turns[i]);
   if(!choices.length)break;
   const i=choices[r(choices.length)];
   turns[i]--;start[i]=turn(turn(turn(start[i])))
  }
  return {layouts:valid,free,start}
 }
 function next(c,s,k){
  const i=signalInputs[3].indexOf(k);
  if(!c.free[i])return null;
  const copy=s.slice();copy[i]=turn(s[i]);return copy
 }
 function render(c,s){
  const on=power(s);
  const board=tiles.map(i=>{
   const live=on.has(i),free=c.free[i],label=directions.map((bit,d)=>s[i]&bit?['up','right','down','left'][d]:'').filter(Boolean).join(', ');
   const path=directions.map((b,d)=>s[i]&b?'M32 32'+['V0','H64','V64','H0'][d]:'').join('');
   const track='<svg aria-hidden="true" viewBox="0 0 64 64"><path d="'+path+'" stroke="#081d31" stroke-width="14"/>'+
    '<path d="'+path+'" stroke="currentColor" stroke-width="8"/><circle cx="32" cy="32" r="10" fill="#0f2a3e" stroke="currentColor" stroke-width="4"/>'+
    (free?'<circle cx="32" cy="32" r="4" fill="currentColor"/>':'<path d="M27 37L37 27" stroke="currentColor" stroke-width="4"/>')+'</svg>';
   const aria=(free?'Rotate ':'Fixed ')+spot(i,width)+', '+label+(live?', powered':'');
   const cls='sf-cell'+(live?' sf-on':'');
   return free?slot('c'+i,track,cls,aria):'<span class="'+cls+'" role="img" aria-label="'+aria+'">'+track+'</span>'
  }).join('');
  const lit=on.has(exit)&&(s[exit]&2);
  return ['<div class="sf-beacon" style="--cols:'+width+'"><b class="sf-source" aria-label="Power source">'+icon('bolt')+'</b>'+
   '<div class="sf-wire">'+board+'</div><b class="sf-light'+(lit?' lit':'')+'" aria-label="Beacon">'+icon('radio')+'</b></div>',
   on.size+' / '+tiles.length+' powered · Beacon '+(lit?'on':'off')]
 }
 return {make,next,solve,render,win:(c,s)=>c.layouts.some(layout=>s.every((v,i)=>v===layout[i])),
  task:'Rotate blue tiles to power every node and the beacon. Dark tiles stay fixed.',
  tip:'Start at the lightning bolt. Follow the gold current and turn each wire to meet the next one. A wire can only leave the board at the bolt or beacon.'}
}
const signalGames=[flightScope(false),flightDelivery(false),flightBells(false),flightBeacon(false)];
const expertSignalGames=[flightScope(true),flightDelivery(true),flightBells(true),flightBeacon(true)];
