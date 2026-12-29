'use strict';
const kilnInputs=[
 range(3).map(i=>'g'+i),range(17).map(i=>'c'+i),
 [...range(20).map(i=>'p'+i),'lift'],['now','ahead','step','skip','listen','answer']
];
const kilnSVG=(w,h,art,alt)=>'<svg viewBox="0 0 '+w+' '+h+'" '+(alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"')+'>'+art+'</svg>';
const kilnText=(x,y,z,t,ink='#ffe5a8')=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" fill="'+ink+'" text-anchor="middle" font-weight="850">'+t+'</text>';
const kilnKeys=body=>'<div class="kn-keys">'+body+'</div>';
const kilnPath=(c,s)=>c.paths.get(s).slice();
const kilnSpark='<path d="M0-12Q2-2 11 0Q2 2 0 12Q-2 2-11 0Q-2-2 0-12" stroke="#f9903e" stroke-width="2" fill="#ffffba"/>';

function kilnGlass(expert){
 const n=expert?4:3,keys=kilnInputs[0].slice(0,n-1),goal=expert?0x3210:0x210;
 const tones=[['#137985','#63efdc'],['#aa4a47','#ffbb7c'],['#7445a1','#e99bff'],['#3461b4','#83d5ff']];
 const starts=[],hints=new Uint8Array(1<<(n*4));
 // Low bits identify a shard. High bits record its clockwise quarter turns.
 function next(c,s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  const shift=i*4,a=s>>shift&15,b=s>>(shift+4)&15;
  return (s&~(255<<shift))|((b|((a+4)&15)<<4)<<shift)
 }
 function make(r){
  if(!starts.length){
   // Undo a swap by turning the right pane back as it moves left.
   // Store just the first move instead of a whole route for each layout.
   hints[goal]=255;
   let layer=[goal],distance=0;
   while(layer.length){
    const following=[];
    distance++;
    for(const s of layer)for(let i=0;i<n-1;i++){
     const shift=i*4,a=s>>shift&15,b=s>>(shift+4)&15;
     const previous=(s&~(255<<shift))|((((b+12)&15)|(a<<4))<<shift);
     if(hints[previous])continue;
     hints[previous]=i+1;following.push(previous);
     if(distance>=(expert?5:3)&&distance<=(expert?16:10))starts.push(previous)
    }
    layer=following
   }
  }
  return {start:starts[r(starts.length)]}
 }
 function solve(c,s){
  const path=[];
  while(s!==goal){
   const k=keys[hints[s]-1];
   path.push(k);s=next(c,s,k)
  }
  return path
 }
 function render(c,s){
  const space=310/n;
  const name=i=>'ABCD'[i];
  const arch='<path d="M6 129V45Q160-32 314 45V129Z" fill="#271d44" stroke="#d59154" stroke-width="4"/>'+
   '<path d="M8 123H312M14 46Q160-25 306 46" fill="none" stroke="#ffdf86" stroke-width="3"/>'+
   '<g transform="translate(160 12) scale(.75)">'+kilnSpark+'</g>';
  const pieces=range(n).map(i=>s>>(i*4)&15);
  const panes=pieces.map((v,i)=>{
   const a=v,id=a%4,angle=a>>2,[dark,light]=tones[id];
   return '<g transform="translate('+(160+space*(i-(n-1)/2))+' 76)">'+
    '<path d="M-35 42V-16Q-35-27 0-43Q35-27 35-16V42Z" fill="'+dark+'" stroke="'+light+'" stroke-width="2"/>'+
    '<path d="M-33 40L-17-14 0-41 34-16 14-6 33 40 0 24Z" fill="'+light+'" opacity=".55"/>'+
    '<path d="M-33-16L-17-14 0-40ZM15 24L32 40 31 8Z" fill="'+light+'"/>'+
    '<circle cy="-8" r="22" fill="#181936" stroke="'+light+'" stroke-width="3"/>'+
    '<path transform="translate(0 -8) rotate('+90*angle+')" d="M0 13V-13M-10-3L0-13 10-3" fill="none" stroke="'+(angle?'#fff3da':'#81ffcb')+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'+
    kilnText(0,36,23,name(id),'#fffce1')+kilnText(0,74,20,name(i)+(v===i?' ✓':''),v===i?'#8cffd6':'#ffda85')+'</g>'
  }).join('');
  const desc=pieces.map(v=>name(v%4)+' '+['up','right','down','left'][v>>2]).join(', ');
  const buttons=keys.map((k,i)=>slot(k,(i+1)+' ⇄ '+(i+2),'','Swap positions '+(i+1)+' and '+(i+2))).join('');
  return ['<div class="kn-glass">'+kilnSVG(320,155,arch+panes,desc)+kilnKeys(buttons)+'</div>',
   pieces.filter((v,i)=>v===i).length+' / '+n+' panes aligned']
 }
 return {make,next,render,solve,win:(c,s)=>s===goal,
  task:'Match the letters with all arrows up. Swap neighbours. The pane moving right turns clockwise.',
  tip:'Swap two panes twice to put them back with both arrows turned clockwise once.'}
}

function kilnCable(expert){
 const w=expert?4:3,h=3,n=w*h,edges=[];
 const links=range(n).map(()=>[]);
 function join(a,b){
  const i=edges.length;
  edges.push([a,b]);links[a].push([i,b]);links[b].push([i,a])
 }
 for(let i=0;i<n;i++){
  if(i%w<w-1)join(i,i+1);
  if(i<n-w)join(i,i+w)
 }
 const keys=kilnInputs[1].slice(0,edges.length),indices=range(keys.length);
 const groups=new Map();
 // Every valid wiring is a single path visiting each post exactly once.
 // Group alternatives by the two end posts so hints can use any route.
 function walk(start,at,visited,mask){
  if(visited===(1<<n)-1){
   if(start>=at)return;
   const id=start*n+at;
   if(!groups.has(id))groups.set(id,{start,end:at,goals:[]});
   groups.get(id).goals.push(mask);return
  }
  for(const [i,j] of links[at])if(!(visited&1<<j))walk(start,j,visited|1<<j,mask|1<<i)
 }
 const count=bits=>{let v=0;while(bits){bits&=bits-1;v++}return v};
 function solve(c,s){
  let best=Infinity,flips=0;
  for(const goal of c.goals){
   const d=count(goal^s);
   if(d<best){best=d;flips=goal^s}
  }
  return indices.filter(i=>flips&1<<i).map(i=>keys[i])
 }
 function make(r){
  if(!groups.size)for(let i=0;i<n;i++)walk(i,i,1<<i,0);
  const {start:source,end,goals}=Array.from(groups.values())[r(groups.size)];
  const fixed=goals[r(goals.length)],free=indices.slice(1);
  let locked=0;
  if(expert)for(let j=0;j<3;j++)locked|=1<<free.splice(r(free.length),1)[0];
  const c={source,end,locked,goals:goals.filter(v=>!((v^fixed)&locked))};
  for(let t=0;t<50;t++){
   const start=(r(1<<keys.length)&~locked)|(fixed&locked);
   const moves=solve(c,start).length;
   if(moves>=(expert?5:3)&&moves<=(expert?16:10))return {...c,start}
  }
  // Deterministic substitute if a random source keeps repeating one mask.
  const open=indices.filter(i=>!(locked&1<<i));
  for(let mask=0;mask<1<<open.length;mask++){
   const start=open.reduce((s,i,j)=>mask&1<<j?s|1<<i:s,fixed&locked);
   const moves=solve(c,start).length;
   if(moves>=(expert?5:3)&&moves<=(expert?16:10))return {...c,start}
  }
 }
 function next(c,s,k){
  const i=keys.indexOf(k);
  return i<0||(c.locked&1<<i)?null:s^1<<i
 }
 function render(c,s){
  const W=80*w-40,H=194,X=i=>20+80*(i%w),Y=i=>19+78*Math.floor(i/w);
  const degree=links.map(list=>list.filter(([i])=>s&1<<i).length);
  let art='',buttons='';
  edges.forEach(([a,b],i)=>{
   const x=(X(a)+X(b))/2,y=(Y(a)+Y(b))/2,on=s&1<<i,lock=c.locked&1<<i;
   const path='M'+X(a)+' '+Y(a)+'L'+X(b)+' '+Y(b);
   art+='<path d="'+path+'" stroke="#17152e" stroke-width="14"/><path d="'+path+'" stroke="'+(on?'#7cfdd7':'#736d8b')+'" stroke-width="'+(on?7:4)+'" '+(on?'':'stroke-dasharray="4 5"')+'/>'+
    '<g transform="translate('+x+' '+y+')">'+
    (lock?'<rect x="-8" y="-8" width="16" height="16" rx="4" fill="#f6bd65"/><path d="'+(on?'M-5 0L-2 4 5-4':'M-4 0H4')+'" stroke="#713038" fill="none" stroke-width="3"/>':
     '<circle r="13" fill="'+(on?'#158075':'#423957')+'" stroke="'+(on?'#97ffe0':'#aba2c8')+'" stroke-width="2"/>'+
     '<path d="'+(on?'M-6 0L-2 5 6-5':'M-6 0H6M0-6V6')+'" fill="none" stroke="#fff6de" stroke-width="3" stroke-linecap="round"/>')+'</g>';
   if(!lock)buttons+=slot(keys[i],'','',(on?'Disconnect ':'Connect ')+spot(a,w)+' to '+spot(b,w))
    .replace('<button ','<button style="left:'+100*x/W+'%;top:'+100*y/H+'%" ')
  });
  const end=i=>i===c.source||i===c.end;
  const settled=i=>degree[i]===(end(i)?1:2);
  for(let i=0;i<n;i++){
   const colour=settled(i)?'#82fdd5':degree[i]>(end(i)?1:2)?'#ff8f8c':'#e0ad82';
   art+='<g transform="translate('+X(i)+' '+Y(i)+')"><circle r="17" fill="#221b38" stroke="'+colour+'" stroke-width="3"/>'+
    (i===c.source?'<path d="M2-14L-9 3H-1L-3 14 10-4H2Z" fill="#ffcd61"/>':
     i===c.end?'<circle cy="-3" r="9" fill="#ffe89b"/><path d="M-5 8H5M-4 12H4" stroke="#ffc362" stroke-width="3"/>':
     '<circle r="12" stroke="#af764b" stroke-width="2" stroke-dasharray="3 2"/>'+kilnText(0,6,17,degree[i],colour))+'</g>'
  }
  const desc='Power '+spot(c.source,w)+', lamp '+spot(c.end,w)+'. '+degree.map((v,i)=>spot(i,w)+' has '+v+' links').join(', ');
  return ['<div class="kn-cable" style="--width:'+W+';aspect-ratio:'+W+'/'+H+'">'+kilnSVG(W,H,art,desc)+buttons+'</div>',
   range(n).filter(settled).length+' / '+n+' posts ready'+(expert?' · Brass fixed':'')]
 }
 return {make,next,render,solve,win:(c,s)=>c.goals.includes(s),
  task:'Make one path from bolt to bulb through every coil. Each coil needs two links. Tap a link to switch it.',
  tip:'A corner coil needs both of its links. Work inwards, connecting each end only once. Avoid separate loops.'}
}

function kilnPrint(expert){
 const w=expert?5:4,h=4,n=w*h,tiles=range(n),keys=kilnInputs[2].slice(0,n);
 const buried=expert?7:5,full=(1<<n)-1;
 function next(c,s,k){
  if(s<0)return null;
  if(k==='lift')return s>>1===full?-1:null;
  const i=keys.indexOf(k),mask=s>>1;
  if(i<0||mask&1<<i)return null;
  return ((mask|c.strips[s&1][i])<<1)|((s&1)^1)
 }
 // Every stroke covers new wood. Keep only the shortest remaining
 // distance and the next tile, avoiding a copied move list per branch.
 function guide(c,s){
  if(s>>1===full)return 32+20; // One move left: lift.
  const known=c.paths.get(s);
  if(known!==undefined)return known;
  let distance=100,choice;
  for(const strip of c.lines[s&1]){
   const fresh=strip&~(s>>1);
   if(!fresh)continue;
   const length=1+(guide(c,(s|strip<<1)^1)>>5);
   if(length<distance){distance=length;choice=31-Math.clz32(fresh)}
  }
  const result=(distance<<5)|choice;
  c.paths.set(s,result);
  return result
 }
 function solve(c,s){
  const path=[];
  while(s>=0){
   const k=kilnInputs[2][guide(c,s)&31];
   path.push(k);s=next(c,s,k)
  }
  return path
 }
 function make(r){
  for(let t=0;t<=32;t++){
   const pool=tiles.slice();
   let rivets=0;
   for(let j=0;j<buried;j++)rivets|=1<<pool.splice(t===32?0:r(pool.length),1)[0];
   const strips=[1,w].map(d=>tiles.map(i=>{
    if(rivets&1<<i)return 0;
    let m=1<<i;
    for(const dir of [-d,d])for(let j=i+dir;j>=0&&j<n;j+=dir){
     if((d===1&&Math.floor(j/w)!==Math.floor(i/w))||(rivets&1<<j))break;
     m|=1<<j
    }
    return m
   }));
   const lines=strips.map(a=>Array.from(new Set(a)).filter(Boolean));
   const c={rivets,strips,lines,paths:new Map(),start:(rivets<<1)+(t===32?0:r(2))};
   const length=guide(c,c.start)>>5;
   if(length>=(expert?5:3)&&length<=(expert?16:10))return c
  }
 }
 const rubbing='<rect x="3" y="5" width="294" height="155" rx="11" fill="#ecd5b2" stroke="#a66e4e" stroke-width="6"/>'+
  range(8).map(i=>'<path d="M12 '+(16+19*i)+'q55-12 112 0t164 1" stroke="#a87664" fill="none" opacity=".5" stroke-width="3"/>').join('')+
  range(3).map(i=>'<g transform="translate('+(96+55*i)+' 24) rotate(18)"><path d="M0 0Q-10 45 2 '+(i===2?67:115)+'Q13 13 0 0" fill="#4f3550"/><path d="M9 4L12 '+(i===2?45:93)+'" stroke="#765663" stroke-width="3"/></g>').join('')+
  '<path d="M247 158L295 117H248Z" fill="#fff5d2" stroke="#bd9170" stroke-width="2"/>';
 function render(c,s){
  if(s<0||s>>1===full)return ['<div class="kn-rub">'+kilnSVG(300,164,rubbing,'Three deep scratches. The last one fades.')+kilnKeys(slot('lift','Lift print','','Lift the print',s<0))+'</div>','Three marks under the rust'];
  const cells=tiles.map(i=>{
   if(c.rivets&1<<i)return '<span class="kn-rivet">'+kilnSVG(46,46,'<circle cx="23" cy="23" r="15" fill="#55344d" stroke="#d98f50" stroke-width="3"/><circle cx="23" cy="23" r="11" fill="#e0ad68"/><path d="M14 29L31 16" stroke="#874c41" stroke-width="4"/>')+'</span>';
   const marked=(s>>1)&1<<i;
   const art=marked?'<path d="M5 16L39 7 6 26 40 16 7 34 40 26 18 40" stroke="#fff3ca" stroke-width="5" fill="none" opacity=".65"/>':
    '<path d="M4 8Q24 15 42 7M7 35Q19 42 40 34" stroke="#d69a68" fill="none" stroke-width="2"/>'+
    '<path transform="rotate('+(s&1?90:0)+' 23 23)" d="M9 23H37M16 16L9 23 16 30M30 16L37 23 30 30" fill="none" stroke="#ffe8ae" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
   return slot(keys[i],kilnSVG(46,46,art),marked?'kn-covered':'',spot(i,w)+(marked?' rubbed':s&1?' rub vertically':' rub horizontally'),!!marked)
  }).join('');
  return ['<div class="kn-wood" style="--cols:'+w+'">'+cells+'</div>',
   (s&1?'↕ Vertical':'↔ Horizontal')+' · '+tiles.filter(i=>!((s>>1)&1<<i)).length+' spots left']
 }
 return {make,next,render,solve,win:(c,s)=>s===-1,
  task:'Rub chalk over every wood tile. Each stroke runs to the rivets or edges, then turns 90°.',
  tip:'Chalk passes through pale tiles. Choose a long stroke when you can and leave short gaps for the next direction.'}
}

function kilnEcho(expert){
 const n=expert?16:11,lead=expert?5:3,keys=kilnInputs[3];
 function next(c,s,k){
  if(s===-1)return k==='answer'?-2:null;
  if(s<0)return null;
  const beat=s%n,mask=Math.floor(s/n),i=keys.indexOf(k);
  if(mask===7)return k==='listen'?-1:null;
  if(i<0||i>3)return null;
  if(i>1)return n*mask+(beat+i-1)%n;
  const hit=c.marks.indexOf((beat+(i?lead:0))%n);
  if(hit<0||(mask&1<<hit))return null;
  return n*(mask|1<<hit)+(beat+1)%n
 }
 function make(r){
  for(let t=0;t<=32;t++){
   const available=range(n);
   const marks=t===32?[0,1,2]:range(3).map(()=>available.splice(r(available.length),1)[0]).sort((a,b)=>a-b);
   const c={marks,start:t===32?0:r(n)};
   const {paths}=lotusPaths({origin:c.start,goal:-2,keys,step:(s,k)=>next(c,s,k),min:0,max:50});
   if(paths.get(c.start).length<=(expert?16:10))return {...c,paths}
  }
 }
 function render(c,s){
  const mask=s<0?7:Math.floor(s/n),now=s%n,ahead=(now+lead)%n;
  const count=c.marks.filter((_,i)=>mask&1<<i).length;
  const rim='<circle cx="155" cy="88" r="84" fill="#2a2246" stroke="#db8c50" stroke-width="4"/>'+
   '<circle cx="155" cy="88" r="55" fill="#1d1839" stroke="#9b6683" stroke-width="2"/>';
  const beats=range(n).map(i=>{
   const a=i*2*Math.PI/n,x=155+70*Math.sin(a),y=88-70*Math.cos(a);
   const j=c.marks.indexOf(i),hit=j>=0&&(mask&1<<j);
   const ring=i===now?'#71ffe8':i===ahead?'#f8a2ff':'#6e5d8e';
   return '<g transform="translate('+x+' '+y+')"><circle r="12" stroke="'+ring+'" stroke-width="'+(i===now||i===ahead?3:1)+'" fill="'+(hit?'#1a7a73':j>=0?'#ffcd69':'#302d55')+'"/>'+
    kilnText(0,5,14,hit?'✓':i+1,j>=0&&!hit?'#3c2839':'#fffbe5')+'</g>'
  }).join('');
  const bell='<g transform="translate(155 91)"><circle cy="26" r="9" fill="#ffad4f"/><path d="M-8-29Q0-47 8-29" stroke="#ffc775" stroke-width="5" fill="none"/>'+
   '<path d="M-32 18Q-22 6-22-9Q-21-29 0-29T22-9Q22 6 32 18Z" fill="#d9803f" stroke="#ffdd8c" stroke-width="3"/>'+
   '<path d="M-18 12Q-3-18-9-22Q-18-16-18 12M-31 18H31" fill="#ffdb7c" stroke="#ffdb7c" stroke-width="5"/>'+kilnSpark+'</g>';
  const marker=s<0?'<g transform="translate(266 86) scale(1.5)">'+kilnSpark+'</g>':
   kilnText(35,75,17,'Now','#7dffdf')+kilnText(35,102,25,now+1)+kilnText(275,75,17,'+'+lead,'#ffb2ff')+kilnText(275,102,25,ahead+1);
  const controls=s<0?slot('answer','Answer the knock','','Answer the fourth knock',s===-2):mask===7?slot('listen','Listen for a reply'):
   keys.slice(0,4).map((k,i)=>slot(k,['Now','+'+lead,'Step','Skip'][i],'',['Strike beat '+(now+1),'Strike beat '+(ahead+1),'Advance one beat','Advance two beats'][i],next(c,s,k)===null)).join('');
  const desc='Gold beats '+c.marks.filter((_,i)=>!(mask&1<<i)).map(v=>v+1).join(', ')+'. Current '+(now+1)+'. Ahead '+(ahead+1);
  return ['<div class="kn-echo">'+kilnSVG(310,176,rim+beats+bell+marker,desc)+kilnKeys(controls)+'</div>',
   s<0?'A fourth knock from the sea':count===3?'Three taps · wait for a reply':count+' / 3 tapped · Step 1 · Skip 2']
 }
 return {make,next,render,solve:kilnPath,win:(c,s)=>s===-2,
  task:'Strike all three gold beats. Now hits the mint ring, +'+lead+' hits the pink ring. Each hit advances one beat.',
  tip:'Both hammers move together. Use Skip to jump two beats and Step for one. Nothing moves until you tap.'}
}
const kilnGames=[kilnGlass(false),kilnCable(false),kilnPrint(false),kilnEcho(false)];
const expertKilnGames=[kilnGlass(true),kilnCable(true),kilnPrint(true),kilnEcho(true)];
