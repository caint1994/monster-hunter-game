'use strict';
const pearlMap=typeof window!=='undefined'&&window.frameElement?.pearlSession?.reply==='map';
const cityInputs=[
 ['left','right','first','last'],range(5).map(i=>'f'+i),
 range(15).map(i=>'w'+i),range(9).map(i=>'x'+i)
];
const citySVG=(w,h,body,alt)=>'<svg viewBox="0 0 '+w+' '+h+'" '+(alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"')+'>'+body+'</svg>';
const cityLabel=(x,y,z,t,ink='#fff1bf')=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" fill="'+ink+'" text-anchor="middle" font-weight="850">'+t+'</text>';
const cityKeys=body=>'<div class="ct-keys">'+body+'</div>';
const cityPath=(c,s)=>c.paths.get(s).slice();
const cityMark=pearlMap?'<path d="M-10-6L-3-9 4-6 10-9V6L4 9-3 6-10 9Z" fill="#fcdfa6"/><path d="M-3-8V6M4-6V8" stroke="#c98549" stroke-width="2"/>':
 '<path d="M-1-13Q3-1 12 0Q2 2 0 12Q-2 2-12 0Q-2-1-1-13" fill="#fff7b0"/>';
const citySupplies=[
 '<rect x="-16" y="-12" width="32" height="25" rx="5" fill="#685eb4" stroke="#d4d5ff" stroke-width="2"/>'+
 '<path d="M-14-4H14M-14 6H14M-6-10V11M6-10V11" stroke="#c3b8ff" stroke-width="3"/><path d="M-15 9H15" stroke="#3c3477" stroke-width="3"/>',
 '<path d="M-16-2Q-13 14 0 14T16-2" fill="#77ccca" stroke="#d1ffff" stroke-width="2"/>'+
 '<ellipse cy="-2" rx="16" ry="6" fill="#ec763a" stroke="#fff4b8" stroke-width="2"/>'+
 '<path d="M-9-2H-4M2 0H7" stroke="#ffd56a" stroke-width="3"/><path d="M-6-9q-4-4 0-8M4-9q4-4 0-8" stroke="#edf5ee" stroke-width="2" fill="none"/>',
 '<g transform="rotate(-26)"><rect x="-17" y="-10" width="34" height="21" rx="10" fill="#c87136" stroke="#ffda82" stroke-width="2"/>'+
 '<rect x="-15" y="-9" width="30" height="15" rx="8" fill="#f8b94c"/><path d="M-10-7L-6 1M-2-8L2 0M6-8L10 0" stroke="#fff4be" stroke-width="3"/></g>'
];
function cityKitchen(expert){
 const n=expert?9:6,keys=cityInputs[0],supply=['blanket','soup','bread'];
 const want=s=>(n-s.length)%3;
 function next(c,s,k){
  if(!s.length)return null;
  if(k==='left'&&s.length>1)return s.slice(1)+s[0];
  if(k==='right'&&s.length>1)return s.slice(-1)+s.slice(0,-1);
  if(k==='first'&&+s[0]===want(s))return s.slice(1);
  if(k==='last'&&s.length>1&&+s[s.length-1]===want(s))return s.slice(0,-1);
  return null
 }
 function make(r){
  // Rotating the belt can always bring the next matching supply to an end.
  for(let t=0;t<=32;t++){
   const bag=range(n).map(i=>i%3);
   const start=range(n).map(()=>bag.splice(t===32?0:r(bag.length),1)[0]).join('');
   const {paths}=lotusPaths({origin:start,goal:'',keys,step:(s,k)=>next(null,s,k),min:0,max:50});
   if(paths.get(start).length<=(expert?16:10))return {start,paths}
  }
 }
 function render(c,s){
  const taken=n-s.length,packed=Math.floor(taken/3),which=want(s);
  const basket=range(n/3).map(i=>{
   const done=i<packed,filled=done?3:i===packed?which:0;
   const items=range(3).map(j=>'<g transform="translate('+((j-1)*29)+' 27) scale(.8)" opacity="'+(j<filled?1:.2)+'">'+citySupplies[j]+'</g>').join('');
   return '<g transform="translate('+(160+(i-(n/3-1)/2)*104)+' 0)">'+
    '<path d="M-33 46Q-32-23 0 13Q32-23 33 46" fill="none" stroke="#f2b665" stroke-width="5"/>'+
    '<rect x="-45" y="10" width="90" height="36" rx="12" fill="#133954" stroke="'+(i===packed?'#ffda77':'#426788')+'" stroke-width="2"/>'+items+
    '<path d="M-47 42H47L40 65H-40Z" fill="#ac623c" stroke="#f1b85f" stroke-width="3"/>'+
    '<path d="M-35 54H35M-29 44L-25 64M29 44L25 64" stroke="#e2944b" stroke-width="3"/>'+
    cityLabel(0,60,18,done?'✓':i+1,done?'#96ffee':'#fff5cd')+'</g>'
  }).join('');
  const width=Math.min(44,304/Math.max(1,s.length));
  const belt=Array.from(s,(v,i)=>{
   const edge=i===0||i===s.length-1;
   return '<g transform="translate('+(160+width*(i-(s.length-1)/2))+' 101)"><rect x="'+(-width/2+1)+'" y="-20" width="'+(width-2)+'" height="40" rx="6" fill="'+(edge?'#215e6f':'#1f3658')+'" stroke="'+(edge?'#8cffe0':'#426385')+'" stroke-width="2"/>'+
    '<g transform="scale('+Math.min(1,(width-5)/36)+')">'+citySupplies[v]+'</g></g>'
  }).join('');
  const buttons=keys.map((k,i)=>{
   const food=i===2?s[0]:s[s.length-1];
   return slot(k,['← Turn','Turn →','First','Last'][i],'',i<2?'Turn belt '+k:'Pack '+k+' item'+(food?' · '+supply[food]:''),next(c,s,k)===null)
  });
  const desc='Belt from left '+Array.from(s,v=>supply[v]).join(', ');
  return ['<div class="ct-food">'+citySVG(320,131,basket+'<rect x="2" y="75" width="316" height="53" rx="14" fill="#071d39" stroke="#6886ab" stroke-width="2"/>'+belt,desc)+
   cityKeys(buttons[2]+buttons[0]+buttons[1]+buttons[3])+'</div>',s?'Basket '+(packed+1)+' · pack '+supply[which]:'All baskets packed']
 }
 return {make,next,render,solve:cityPath,win:(c,s)=>s==='',
  task:'Pack blanket, soup, then bread in each basket. Take the first or last item, or turn the belt.',
  tip:'Look one supply ahead. When both ends match, take the one that uncovers what you need next.'}
}

function cityFerry(expert){
 const n=expert?5:4,keys=cityInputs[1].slice(0,n),all=(1<<n)-1,step=n+1;
 const encode=(shore,side,pick=0)=>(shore*2+side)*step+pick;
 const goal=encode(all,1);
 function next(c,s,k){
  const i=keys.indexOf(k),mask=Math.floor(s/(2*step)),side=Math.floor(s/step)%2,pick=s%step-1;
  if(i<0||s===goal||((mask>>i)&1)!==side)return null;
  if(pick<0)return s+i+1;
  if(i!==pick&&c.sizes[i]+c.sizes[pick]>c.seats)return null;
  return encode(mask^(1<<i|1<<pick),1-side)
 }
 function make(r){
  // At least one family can share with every other. Any crossing can
  // also be retraced, so the skiff can recover after every detour.
  const seats=6+r(4),smallest=1+r(2),pivot=r(n);
  const sizes=range(n).map(i=>i===pivot?smallest:smallest+r(seats-2*smallest+1));
  const c={seats,sizes,start:encode(r(2)?0:1<<r(n),0)};
  const {paths}=lotusPaths({origin:c.start,goal,keys,step:(s,k)=>next(c,s,k),min:0,max:50});
  return {...c,paths}
 }
 function render(c,s){
  const mask=Math.floor(s/(2*step)),side=Math.floor(s/step)%2,pick=s%step-1;
  const families=range(n),aboard=families.filter(i=>mask&1<<i);
  const harbour='<rect width="320" height="150" rx="12" fill="#155779"/>'+
   '<path d="M0 56Q65 32 160 61T320 44V138H0Z" fill="#186988"/>'+
   range(9).map(i=>'<path d="M'+(62+(i*29)%190)+' '+(65+i*8)+'q8-6 16 0t16 0" stroke="#62bfcb" stroke-width="2.5" fill="none"/>').join('')+
   '<rect x="5" y="29" width="51" height="114" rx="6" fill="#90523e" stroke="#ffca76" stroke-width="2"/>'+
   '<path d="M259 24H312V115L301 143H248L245 121V42Z" fill="#dbe5dc" stroke="#172d44" stroke-width="3"/>'+
   '<path d="M247 112H312L300 143H250Z" fill="#c55951"/><path d="M259 24V10H276V24M288 24V8H303V24" fill="#ffcb6f"/>'+
   cityLabel(30,21,15,'Pier')+cityLabel(280,44,15,'Ferry','#213854');
  const groups=[families.filter(i=>!(mask&1<<i)),aboard].map((group,j)=>group.map((i,a)=>{
   const x=j?279:31,y=(j?59:44)+a*(j?16:21);
   return '<g transform="translate('+x+' '+y+')"><rect x="-18" y="-9" width="36" height="18" rx="6" fill="'+(i===pick?'#216f66':'#162542')+'"/>'+
    cityLabel(0,6,16,'ABCDE'[i],i===pick?'#94ffce':'#fcf7c8')+'</g>'
  }).join('')).join('');
  const boat='<g transform="translate('+(side?191:116)+' 97)"><path d="M-53-7H53L36 18H-34Z" fill="#de6e43" stroke="#362e48" stroke-width="3"/>'+
   '<path d="M-48-2H49" stroke="#ffeaba" stroke-width="5"/><rect x="-36" y="-34" width="72" height="26" rx="5" fill="#eabf76"/>'+
   '<path d="M-26-22H27" stroke="#174566" stroke-width="15" stroke-dasharray="14 6"/>'+
   '<g transform="translate(0 -49)">'+cityMark+'</g></g>';
  const heading=cityLabel(151,25,19,side?'← Return':'Board →');
  const buttons=keys.map((k,i)=>slot(k,'<b>'+'ABCDE'[i]+'</b>'+c.sizes[i],i===pick?'ct-picked':'','Family '+'ABCDE'[i]+', '+c.sizes[i]+' seats'+(i===pick?', send alone':''),next(c,s,k)===null)).join('');
  const desc='Families on ferry '+(aboard.map(i=>'ABCDE'[i]).join(', ')||'none')+'. Skiff at '+(side?'ferry':'pier');
  return ['<div class="ct-ferry">'+citySVG(320,150,harbour+groups+boat+heading,desc)+cityKeys(buttons)+'</div>',
   (side?'Return':'Board')+' · '+(pick<0?0:c.sizes[pick])+' / '+c.seats+' seats']
 }
 return {make,next,render,solve:cityPath,win:(c,s)=>s===goal,
  task:'Move all families to the ferry. Tap two to share the skiff or the same one twice to sail alone.',
  tip:'Take two to the ferry and bring just one back. A small family can ride back to help a larger one across.'}
}

const cityTones=['#72f5cc','#ffca63','#ff94ad','#ffca63'];
const cityNames=['mint','gold','rose','gold echo'];
function cityWest(expert){
 const goal='012',keys=cityInputs[2];
 function next(c,s,k){
  const i=keys.indexOf(k);
  if(i<0||i>=s.length)return null;
  let a=i,b=i+1;
  while(a&&s[a-1]===s[i])a--;
  while(b<s.length&&s[b]===s[i])b++;
  // Cancelling any touching pair preserves the underlying call. A whole
  // run is cleaned in one move, so joining two runs can save a move.
  return b-a<2?null:s.slice(0,a)+s.slice(b-(b-a)%2)
 }
 function make(r){
  for(let t=0;t<40;t++){
   let start=goal;
   const pairs=expert?5+r(2):3+r(3);
   for(let i=0;i<pairs;i++){
    const pos=r(start.length+1),wave=String(r(3));
    start=start.slice(0,pos)+wave+wave+start.slice(pos)
   }
   const {paths}=lotusPaths({origin:start,goal,keys,step:(s,k)=>next(null,s,k),min:0,max:50});
   if(paths.get(start).length>=(expert?5:3))return {start,paths}
  }
  // A nested echo has only one cancellable pair at each stage.
  const half=expert?'20120':'201';
  const start='0'+half+Array.from(half).reverse().join('')+'12';
  const {paths}=lotusPaths({origin:start,goal,keys,step:(s,k)=>next(null,s,k),min:0,max:50});
  return {start,paths}
 }
 function render(c,s){
  const symbols=['M','G','R'];
  const waves=['M2 23Q7 17 12 23T22 23T32 23','M2 23L8 17 14 27 20 17 26 27 32 23','M2 23H7V18H13V27H20V18H26V23H32'];
  const buttons=Array.from(s,(v,i)=>{
   const y=Math.floor(i/5),x=y%2?4-i%5:i%5;
   const live=next(c,s,keys[i])!==null;
   const shape=citySVG(34,30,cityLabel(17,14,16,symbols[v],cityTones[v])+
    '<path d="'+waves[v]+'" fill="none" stroke="'+cityTones[v]+'" stroke-width="2.5" stroke-linejoin="round"/>');
   return slot(keys[i],shape,'ct-tone'+v,'Pulse '+(i+1)+', '+cityNames[v]+(live?', cancel pairs':''),!live)
    .replace('<button ','<button style="grid-area:'+(y+1)+' / '+(x+1)+'" ')
  }).join('');
  const rows=Math.ceil(s.length/5);
  const track='<path d="M0 25H282'+(rows>1?'Q300 25 300 50T282 75H18':'')+(rows>2?'Q0 75 0 100T18 125H33':'')+'" stroke="#ffd982" stroke-width="4" fill="none"/>';
  return ['<div class="ct-west">'+citySVG(300,rows*50,track).replace('<svg ','<svg preserveAspectRatio="none" ')+'<div>'+buttons+'</div></div>',
    'Keep M · G · R  /  '+s.length+' pulses']
 }
 return {make,next,render,win:(c,s)=>s===goal,solve:cityPath,
  task:'Follow the winding tape. Tap a run of matching waves to clear every pair in it. Leave mint, gold, rose.',
  tip:'A group of four clears in one tap. Look for a pair between two runs of the same colour.'}
}

function cityEast(expert){
 const rows=expert?3:2,n=3*rows,keys=cityInputs[3].slice(0,n);
 const goal=expert?'2103':'2101',positions=range(n),starts=[];
 const lane=i=>[0,2,1][i%3];
 function apply(a,i){const j=lane(i);[a[j],a[j+1]]=[a[j+1],a[j]]}
 function route(input,s,reverse=false){
  const a=input.split('');
  for(let j=0;j<n;j++){
   const i=reverse?n-1-j:j;
   if(s&1<<i)apply(a,i)
  }
  return a.join('')
 }
 const paths=(goals,s)=>{
  let best;
  for(const goal of goals){
   const flips=positions.filter(i=>(s^goal)&1<<i);
   if(!best||flips.length<best.length)best=flips
  }
  return best.map(i=>keys[i])
 };
 function make(r){
  if(!starts.length){
   // Trace backward from the four sockets, grouping all patches that
   // restore the same incoming tape, including interchangeable gold leads.
   const groups=new Map();
   for(let s=0;s<1<<n;s++){
    const input=route(goal,s,true);
    if(!groups.has(input))groups.set(input,[]);
    groups.get(input).push(s)
   }
   const flips=new Uint8Array(1<<n),minimum=expert?5:3;
   for(let i=1;i<flips.length;i++)flips[i]=flips[i>>1]+(i&1);
   for(const [input,goals] of groups){
    candidate:for(let start=0;start<flips.length;start++){
     for(let j=0;j<goals.length;j++)if(flips[start^goals[j]]<minimum)continue candidate;
     starts.push({input,start,goals})
    }
   }
  }
  return starts[r(starts.length)]
 }
 function next(c,s,k){
  const i=keys.indexOf(k);
  return i===-1?null:s^(1<<i)
 }
 function render(c,s){
  const height=64+52*rows,channels=c.input.split(''),X=j=>39+74*j;
  const tag=(v,x,y,ok)=>'<circle cx="'+x+'" cy="'+y+'" r="13" fill="#11243f" stroke="'+(ok?'#a2ffda':cityTones[v])+'" stroke-width="'+(ok?4:2)+'"/>'+
   cityLabel(x,y+6,17,['M','G','R','★'][v],cityTones[v]);
  let art='',buttons='';
  for(let i=0;i<4;i++)art+=tag(channels[i],X(i),15,false);
  for(let row=0;row<rows;row++)for(let half=0;half<2;half++){
   const y=29+52*row+26*half,swap=half?[3*row+2]:[3*row,3*row+1];
   const wires=[0,1,2,3];
   for(const i of swap){
    const j=lane(i),cross=s&1<<i,x=X(j)+37;
    if(cross)apply(wires,i);
    art+='<rect x="'+(x-35)+'" y="'+(y+1)+'" width="70" height="24" rx="8" fill="'+(cross?'#3b5276':'#213651')+'" stroke="#789bbf" stroke-width="1.5"/>';
    buttons+=slot(keys[i],'','', 'Patch '+(i+1)+', lanes '+(j+1)+' and '+(j+2)+(cross?', crossed':', straight'))
     .replace('<button ','<button style="left:'+x/3+'%;top:'+(100*(y+13)/height)+'%;height:'+(100*48/height)+'%" ')
   }
   for(let j=0;j<4;j++){
    const x=X(j),side=wires[j]===j?x:x+Math.sign(wires[j]-j)*13;
    const path='M'+x+' '+y+'L'+side+' '+(y+7)+' '+(X(wires[j])+x-side)+' '+(y+19)+' '+X(wires[j])+' '+(y+26);
    art+='<path d="'+path+'" fill="none" stroke="#10203c" stroke-width="10" stroke-linejoin="round"/>'+
     '<path d="'+path+'" fill="none" stroke="'+cityTones[channels[j]]+'" stroke-width="5" stroke-linejoin="round"'+(channels[j]==='3'?' stroke-dasharray="6 3"':'')+'/>'
   }
   for(const i of swap){
    const j=lane(i),x=X(j)+37;
    if(!(s&1<<i))art+=cityLabel(x,y+18,16,'↔','#bce5fe');
    else apply(channels,i)
   }
  }
  const total=channels.filter((v,i)=>v===goal[i]).length;
  for(let j=0;j<4;j++){
   const ok=channels[j]===goal[j],x=X(j);
   art+='<path d="M'+x+' '+(height-35)+'v6" stroke="'+cityTones[channels[j]]+'" stroke-width="6"/>'+tag(goal[j],x,height-16,ok);
   if(ok)art+=cityLabel(x+25,height-10,17,'✓','#96ffd8')
  }
  return ['<div class="ct-east" style="aspect-ratio:300/'+height+'">'+
   citySVG(300,height,art,'Input '+Array.from(c.input,v=>cityNames[v]).join(', ')+'. Output '+channels.map(v=>cityNames[v]).join(', '))+buttons+'</div>',
   total+' / 4 matched · '+(expert?'★ Gold echo':'R · G · M · G')]
 }
 return {make,next,render,win:(c,s)=>route(c.input,s)===goal,solve:(c,s)=>paths(c.goals,s),
  task:'Tap switches to cross wires. Feed rose, gold, mint, gold into the sockets.'+(expert?' The dotted gold goes to ★.':''),
  tip:'Trace one wire down from the top. A crossing trades places with the next wire. Start by routing rose to the far left.'}
}
const cityGames=[cityKitchen(false),cityFerry(false),cityWest(false),cityEast(false)];
const expertCityGames=[cityKitchen(true),cityFerry(true),cityWest(true),cityEast(true)];
