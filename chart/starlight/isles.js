'use strict';
const starBird=typeof window!=='undefined'&&window.frameElement?.starlightSession?.letter==='sky';
const isleInputs=[
 ['riseL','riseR','dipL','dipR','pin'],['up','right','down','left','focus'],
 [...range(10).map(i=>'e'+i),'rinse','fix'],['sun','star','moon','skip']
];
const isleSVG=(w,h,body,alt)=>'<svg viewBox="0 0 '+w+' '+h+'" '+(alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"')+'>'+body+'</svg>';
const islePrint=(x,y,size,value,ink='#fff0b8')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+ink+'" text-anchor="middle" font-weight="850">'+value+'</text>';
const isleKeys=body=>'<div class="si-keys">'+body+'</div>';
const isleSpark='<path d="M0-13Q2-2 12 0Q2 2 0 13Q-2 2-12 0Q-2-2 0-13" fill="#fff8b5" stroke="#ffad43" stroke-width="2"/>';
const isleSun='<g stroke="#ffe084" stroke-width="3">'+range(8).map(i=>'<path d="M0-10V-14" transform="rotate('+45*i+')"/>').join('')+'<circle r="7" fill="#ffab40"/></g>';
const isleMoon='<path d="M5-12A13 13 0 1 0 12 7Q-7 8 5-12" fill="#92cef9" stroke="#d8fdff" stroke-width="2"/>';
const isleLetter=starBird?'<path d="M-20 6L-4 1-9-11 6-1 12-5 20-4 11 0 4 8Z" fill="#ffffd8"/><path d="M-20 6L6-1 4 8Z" fill="#ffb482"/>':
 '<path d="M-19 0H19L11 9H-11Z" fill="#ffbb8d"/><path d="M-16-2H10L4-13Z" fill="#fffee3"/><path d="M-16-2H4L4-13Z" fill="#aad9ed"/>';
const isleSolve=(c,s)=>c.paths.get(s).slice();

function isleKite(expert){
 const w=expert?7:5,h=6,n=w*h,keys=isleInputs[0],all=expert?3:1;
 function next(c,s,k){
  if(s<0)return null;
  const i=keys.indexOf(k),tile=s%n;
  if(i<0)return null;
  if(i===4)return s===all*n+c.dock?-1:null;
  const x=tile%w+(i%2?1:-1),y=Math.floor(tile/w)+(i<2?2:-1);
  if(x<0||x>=w||y<0||y>=h)return null;
  const to=y*w+x,j=c.sparks.indexOf(to);
  return to+n*(Math.floor(s/n)|(j<0?0:1<<j))
 }
 function make(r){
  // All rows communicate. A rise and two dips can also change columns
  // without changing height, so every spark remains reachable.
  for(let t=0;t<=48;t++){
   const cells=range(n),dock=cells.splice(3*w+(t===48?2:r(w)),1)[0];
   const sparks=range(expert?2:1).map((_,i)=>cells.splice(t===48?i+1:r(cells.length),1)[0]);
   const c={dock,sparks,start:t===48?0:cells[r(cells.length)]};
   const {paths}=lotusPaths({origin:c.start,goal:-1,keys,step:(s,k)=>next(c,s,k),min:0,max:100});
   const count=paths.get(c.start).length;
   if(count>=(expert?5:3)&&count<=(expert?16:10))return {...c,paths}
  }
  throw Error('No kite flight')
 }
 function render(c,s){
  const tile=s<0?c.dock:s%n,collected=s<0?all:Math.floor(s/n);
  const left=160-(w-1)*20,X=i=>left+40*(i%w),Y=i=>153-27*Math.floor(i/w);
  const missing=c.sparks.filter((p,i)=>!(collected&1<<i)),ready=!missing.length&&tile===c.dock;
  const sky='<rect width="320" height="172" rx="14" fill="#2f427c"/><path d="M0 59Q160 13 320 50V153H0Z" fill="#5f6098"/>'+
    '<path d="M0 126Q145 57 320 94V161H0Z" fill="#ae759b"/>'+
    '<path d="M0 150Q26 147 36 155Q44 144 62 153T96 162H284Q289 146 312 152L320 157Q320 172 304 172H15Q0 172 0 150" fill="#ffb577"/>'+
    range(h).map(i=>'<path d="M23 '+Y(i*w)+'H304" stroke="'+(i===3?'#ffeb9c':'#beddff')+'" stroke-width="'+(i===3?2:1)+'" opacity=".72"/>'+islePrint(12,Y(i*w)+6,16,i+1)).join('')+
    range(n).map(i=>'<circle cx="'+X(i)+'" cy="'+Y(i)+'" r="3" fill="#fce8db"/>').join('');
  const dock='<g transform="translate('+X(c.dock)+' '+Y(c.dock)+')"><circle r="15" fill="#774973" stroke="#fff69d" stroke-width="2"/>'+isleSun+'</g>';
  const sparks=missing.map(i=>'<g transform="translate('+X(i)+' '+Y(i)+')">'+isleSpark+'</g>').join('');
  const kite='<path d="M'+X(tile)+' '+Y(tile)+'q14 25 -8 43t4 46q14 25 8 70" stroke="#ffeca4" stroke-width="2" fill="none"/>'+
    '<g transform="translate('+X(tile)+' '+Y(tile)+')"><path d="M0-14L14-2 0 16-14-2Z" fill="#f17451" stroke="#362354" stroke-width="3"/>'+
    '<path d="M0-14V16L-14-2Z" fill="#ffda6e"/><path d="M0-14L14-2H0ZM0 16L-14-2H0Z" fill="#fff3aa"/>'+
    '<path d="M-14-2H14M0-14V16" stroke="#a93c53" stroke-width="1.3"/></g>';
  const buttons=ready?slot('pin','Pin the line','','Pin at band four',s<0):keys.slice(0,4).map((k,i)=>{
   const to=next(c,s,k),label=(i<2?'Climb two':'Drop one')+(i%2?' right':' left');
   const arrow=isleSVG(24,24,'<path transform="rotate('+[-45,45,-135,135][i]+' 12 12)" d="M12 22V2M4 10L12 2 20 10" fill="none" stroke="#b9ffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');
   return slot(k,arrow+(i<2?'+2':'−1'),'',label+(to===null?'':' to '+spot(to%n,w)),to===null)
  }).join('');
  const desc='Kite '+spot(tile,w)+'. Sun '+spot(c.dock,w)+'. Sparks '+(missing.map(i=>spot(i,w)).join(', ')||'collected');
  return ['<div class="si-kite">'+isleSVG(320,172,sky+'<g transform="translate(293 12) scale(.8)">'+isleLetter+'</g>'+dock+sparks+kite,desc)+isleKeys(buttons)+'</div>',
   ready?'Sun band 4 · pin the line':'Band '+(1+Math.floor(tile/w))+' · '+(c.sparks.length-missing.length)+' / '+c.sparks.length+' sparks']
 }
 return {make,next,render,solve:isleSolve,win:(c,s)=>s===-1,
  task:'Catch '+(expert?'both sparks':'the spark')+', then pin the kite at the sun on band 4. Drift one space sideways each move.',
  tip:'Land on the sun by climbing from band 2 or dropping from band 5. A climb and two drops keep the same height.'}
}

function isleLens(expert){
 const w=expert?5:4,h=expert?4:3,n=w*h,keys=isleInputs[1];
 // Only the moon face matters. The other five faces are interchangeable.
 // A roll takes the top to the leading side and that side to the bottom.
 function next(c,s,k){
  if(s<0)return null;
  const i=keys.indexOf(k),tile=s%n,face=Math.floor(s/n);
  if(i<0)return null;
  if(i===4)return s===5*n+c.window?-1:null;
  const x=tile%w+[0,1,0,-1][i],y=Math.floor(tile/w)+[-1,0,1,0][i];
  if(x<0||x>=w||y<0||y>=h)return null;
  const front=i+1,back=(i+2)%4+1;
  const rotated=face===0?front:face===front?5:face===5?back:face===back?0:face;
  return y*w+x+rotated*n
 }
 function make(r){
  const c={window:r(n)};
  const {paths,starts}=lotusPaths({origin:c.window+n*5,goal:-1,keys,step:(s,k)=>next(c,s,k),min:expert?5:3,max:expert?16:10});
  const choices=starts.filter(v=>v%n!==c.window);
  return {...c,start:choices[r(choices.length)],paths}
 }
 function render(c,s){
  const here=s<0?5*n+c.window:s,tile=here%n,face=Math.floor(here/n),ready=here===5*n+c.window;
  const names=['Top','North','East','South','West','Base'],arrows=['↑','→','↓','←'];
  const cells=range(n).map(i=>{
   const x=107+41*(i%w-(w-1)/2),y=85+41*(Math.floor(i/w)-(h-1)/2),gold=i===c.window;
   const lens='<path d="M-15-15H15V14H-15Z" fill="#4983ba" stroke="#cef8fe" stroke-width="2"/>'+
    '<path d="M-15-15L-10-10V9L-15 14ZM-15 14L-10 9H11L15 14Z" fill="#303979"/>'+
    '<path d="M-15-15L-10-10H10L15-15Z" fill="#b5f6fc"/><rect x="-10" y="-10" width="20" height="20" fill="#183661"/>'+
    (face===0?'<g transform="scale(.7)">'+isleMoon+'</g>':face===5?'<circle r="7" fill="none" stroke="#73fbef" stroke-width="3"/>':
     '<path transform="rotate('+90*(face-1)+')" d="M-7 0L0-8 7 0M0-7V8" stroke="#9bfff3" stroke-width="4" fill="none"/>');
   return '<g transform="translate('+x+' '+y+')"><rect x="-19" y="-19" width="38" height="38" rx="5" fill="'+(gold?'#8a563e':'#184468')+'" stroke="'+(gold?'#ffdb70':'#437395')+'" stroke-width="'+(gold?3:1)+'"/>'+
    (i===tile?lens:gold?'<path d="M-11 12V-2A11 11 0 0 1 11-2V12Z" fill="#ffda78"/><path d="M0-13V12M-11 0H11" stroke="#9d5343" stroke-width="3"/>':
    '<path d="M-11 8V-3H-7V-9H-1V5H4V-2H10V8Z" fill="#28648a"/><path d="M-10 10H10" stroke="#73b5c4" stroke-width="2"/>')+'</g>'
  }).join('');
  const dial='<rect x="221" y="8" width="96" height="154" rx="12" fill="#142847" stroke="#78b9d3" stroke-width="2"/>'+
   '<g transform="translate(269 33) scale(1.3)">'+isleMoon+'</g>'+islePrint(269,70,17,'Moon on','#ccebf6')+
   islePrint(269,95,22,names[face],'#93ffea')+'<path d="M232 106H306" stroke="#6b96ac"/>'+
   islePrint(269,129,16,'Window')+islePrint(269,151,20,spot(c.window,w));
  const buttons=ready?slot('focus','Focus the lens','','Focus on the sea floor',s<0):[3,0,2,1].map(i=>
   slot(keys[i],arrows[i],'','Roll '+names[i+1],next(c,s,keys[i])===null)).join('');
  const desc='Lens at '+spot(tile,w)+'. Moon face on '+names[face]+'. Window at '+spot(c.window,w);
  return ['<div class="si-lens">'+isleSVG(320,170,cells+dial,desc)+isleKeys(buttons)+'</div>',
   ready?'Moon on the window · focus':face===0?'Top rolls to the side you choose':face===5?'Base rolls to the opposite side':next(c,s,keys[face-1])===null?'Moon at the edge · roll back to the top':'Roll '+names[face].toLowerCase()+' to put the moon on the base']
 }
 return {make,next,render,solve:isleSolve,win:(c,s)=>s===-1,
  task:'Roll the cube to the gold window with the moon on its base. Each move is a quarter turn.',
  tip:'Roll towards the moon to put it underneath. A sideways roll keeps the moon on the same side.'}
}

function islePlate(expert){
 const n=expert?7:5,m=expert?10:8,frames=range(n),filters=range(m);
 const keys=isleInputs[2].slice(0,m),letter=i=>'ABCDEFG'[i];
 function counts(c,s){
  const values=frames.map(()=>0);
  for(const i of filters)if(s&1<<i)for(const j of c.pairs[i])values[j]++;
  return values
 }
 function next(c,s,k){
  if(s===-1)return k==='fix'?-2:null;
  if(s<0)return null;
  if(k==='rinse')return c.good.includes(s)?-1:null;
  const i=keys.indexOf(k);
  return i<0?null:s^(1<<i)
 }
 function solve(c,s){
  if(s<0)return s===-2?[]:['fix'];
  let best;
  for(const goal of c.good){
   const actions=filters.filter(i=>(goal^s)&1<<i);
   if(!best||actions.length<best.length)best=actions
  }
  return [...best.map(i=>keys[i]),'rinse','fix']
 }
 function make(r){
  // A hidden circuit touches each frame twice. Extra pairs create other
  // valid exposures. Every solution must use exactly n filters.
  const take=pool=>pool.splice(r(pool.length),1)[0];
  const pool=frames.slice(),order=frames.map(()=>take(pool)),pairs=[];
  for(let i=0;i<n;i++)pairs.push([order[i],order[(i+1)%n]].sort());
  const extra=[];
  for(const a of frames)for(const b of frames)if(a<b&&!pairs.some(([u,v])=>u===a&&v===b))extra.push([a,b]);
  while(pairs.length<m)pairs.push(take(extra));
  const c={pairs:filters.map(()=>take(pairs)),good:[],start:0};
  for(let mask=0;mask<1<<m;mask++)if(counts(c,mask).every(v=>v===2))c.good.push(mask);
  const picks=filters.slice();
  for(let i=0,total=r(4);i<total;i++)c.start|=1<<take(picks);
  return c
 }
 function render(c,s){
  const values=s<0?frames.map(()=>2):counts(c,s),ready=values.every(v=>v===2);
  const negative='<rect x="1" y="1" width="318" height="103" rx="8" fill="#241d3f" stroke="#d7af80" stroke-width="2"/>'+
   range(20).map(i=>'<path d="M'+(9+15.4*i)+' 6v5m0 83v5" stroke="#bb95aa" stroke-width="8"/>').join('')+
   frames.map(i=>{
    const x=160+(i-(n-1)/2)*(300/n),v=values[i],ink=v===2?'#94ffe1':v>2?'#ffa395':'#ffde9e';
    return '<g transform="translate('+x+' 0)"><rect x="'+(-146/n)+'" y="16" width="'+292/n+'" height="73" rx="4" fill="'+(v===2?'#17605d':v>2?'#863843':'#49395c')+'"/>'+
     '<path d="M-16 62L-7 45 2 56 9 50 16 62Z" fill="#131937" opacity=".64"/>'+
     islePrint(0,39,21,letter(i),ink)+islePrint(0,81,22,v,ink)+'</g>'
   }).join('');
  const plates='<rect x="1" y="2" width="318" height="149" rx="12" fill="#49355f" stroke="#f6ca85" stroke-width="3"/>'+
    '<path d="M77 149Q37 56 136 17Q225 22 228 149" fill="#281f42"/>'+
    '<path d="M91 76Q138-6 199 69L191 120Q169 155 146 150Q99 148 91 76" fill="#eaa988"/>'+
    '<path d="M91 76Q168 59 158 20L188 69 206 94Q216 10 148 13Q90 13 91 76" fill="#9e78b1"/>'+
    [115,174].map(x=>'<circle cx="'+x+'" cy="82" r="26" fill="#156489" stroke="#ffcb72" stroke-width="7"/><path d="M'+(x-16)+' 85l16-17m-9 29 18-20" stroke="#91eeed" stroke-width="5"/>').join('')+
    '<path d="M132 120Q145 130 159 120" fill="none" stroke="#9a4f62" stroke-width="4"/>'+
    '<g transform="translate(261 59)"><path d="M0 23Q-62-24-20-20L0-6Q57-52 28 5L7 21Z" fill="#87ddf5" stroke="#ffc78c" stroke-width="3"/>'+isleSpark+'</g>';
  const buttons=keys.map((k,i)=>{
   const on=!!(s&1<<i),name=c.pairs[i].map(letter).join('');
   return slot(k,(on?'✓ ':'')+name,on?'si-on':'',(on?'Remove':'Expose')+' frames '+name[0]+' and '+name[1])
  }).join('');
  const art=s<0?isleSVG(320,154,plates,'Lyra in brass goggles beside a glint of wings'):isleSVG(320,105,negative,values.map((v,i)=>letter(i)+' exposed '+v).join(', '));
  const controls=s<0?slot('fix','Fix image','','Fix developed image',s===-2):ready?slot('rinse','Rinse the plate'):buttons;
  return ['<div class="si-plate">'+art+isleKeys(controls)+'</div>',
   s<0?'Lyra’s goggles · a flash of wings':ready?'Double exposure ready':values.filter(v=>v===2).length+' / '+n+' frames ready']
 }
 return {make,next,render,solve,win:(c,s)=>s===-2,
  task:'Expose every frame exactly twice. Tap a pair to add or remove light from both, then rinse and fix.',
  tip:'Count how many pairs contain each letter. If a letter only appears twice, both of those pairs must be on.'}
}

function isleProjector(expert){
 const n=expert?4:3,keys=isleInputs[3],toggle=[3,2,6,0],all=(1<<(3*n))-1;
 const win=(c,s)=>Math.floor(s/n)===all;
 function next(c,s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  const active=s%n,bits=Math.floor(s/n);
  return n*(bits^toggle[i]<<(active*3))+(active+1)%n
 }
 // The reel moves forward even on a skip. Reverse each frame change at
 // the previous head position to find the shortest path to any lit reel.
 const paths=new Map(),starts=[];
 function make(r){
  if(!starts.length){
   const q=range(n).map(i=>n*all+i);
   q.forEach(v=>paths.set(v,[]));
   for(const s of q){
    const path=paths.get(s),last=(s+n-1)%n,bits=Math.floor(s/n);
    if(path.length>=(expert?5:3)&&path.length<=(expert?16:10))starts.push(s);
    keys.forEach((k,i)=>{
     const p=n*(bits^toggle[i]<<(last*3))+last;
     if(paths.has(p))return;
     q.push(p);paths.set(p,[k,...path])
    })
   }
  }
  return {start:starts[r(starts.length)]}
 }
 function render(c,s){
  const active=s%n,bits=Math.floor(s/n),symbols=[isleSun,isleSpark,isleMoon];
  const lights=i=>range(3).map(j=>!!(bits&1<<(i*3+j)));
  const reel=range(n).map(i=>{
   const x=160+(i-(n-1)/2)*78,lit=lights(i),selected=active===i;
   const edge=selected?'#ffdc81':lit.every(Boolean)?'#85ebce':'#58669b';
   return '<g transform="translate('+x+' 0)">'+
    '<rect x="-35" y="6" width="70" height="145" rx="11" fill="'+(selected?'#4f446d':'#142547')+'" stroke="'+edge+'" stroke-width="'+(selected?4:2)+'"/>'+
    islePrint(0,27,18,i+1,selected?edge:'#d9dfff')+
    lit.map((on,j)=>'<g transform="translate(0 '+(51+37*j)+')">'+
     '<path d="M-30-7L-9-13H8L30-7V7L8 13H-9L-30 7Z" fill="'+(on?['#d67645','#a16bb9','#3f89c7'][j]:'#263459')+'"/>'+
     '<circle r="16" fill="'+(on?'#3a3e6b':'#0b162e')+'" stroke="'+(on?'#ffedbb':'#7183a2')+'" stroke-width="2"/>'+
     '<g opacity="'+(on?1:.38)+'">'+symbols[j]+'</g>'+(on?'':'<path d="M-10 10L10-10" stroke="#d4cfea" stroke-width="2"/>')+'</g>').join('')+
    (selected?'<path d="M-10 160H10L0 150Z" fill="#ffe18b"/>':'')+'</g>'
  }).join('');
  const names=['Sun','Star','Moon','Skip'];
  const controls=keys.map((k,i)=>slot(k,names[i],'',i===3?'Advance without switching':'Switch '+names[i]+(i===1?'':' and Star'))).join('');
  const desc=range(n).map(i=>'Frame '+(i+1)+' '+lights(i).map((lit,j)=>names[j]+(lit?' lit':' dark')).join(', ')).join('. ');
  const total=range(3*n).filter(i=>bits&1<<i).length;
  return ['<div class="si-reel">'+isleSVG(320,162,reel,desc)+isleKeys(controls)+'</div>',
   'Frame '+(active+1)+' · '+total+' / '+(3*n)+' lit']
 }
 return {make,next,render,win,solve:(c,s)=>paths.get(s).slice(),
  task:'Light every frame. Sun and Moon also flip Star. Each tap advances the reel. Skip keeps the lights.',
  tip:'Start with the dark outer lights. Each one flips Star too. Use Skip when the gold frame is already lit.'}
}
const isleGames=[isleKite(false),isleLens(false),islePlate(false),isleProjector(false)];
const expertIsleGames=[isleKite(true),isleLens(true),islePlate(true),isleProjector(true)];
