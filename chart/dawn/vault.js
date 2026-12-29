'use strict';
const vaultInputs=[
 ['fillA','pourA','drainA','fillB','pourB','drainB'],
 range(20).map(i=>'star'+i),['left','up','down','right'],
 [...range(8).map(i=>'link'+i),'guard']
];
const vaultSvg=(w,h,body,label)=>'<svg viewBox="0 0 '+w+' '+h+'" '+(label?'role="img" aria-label="'+label+'"':'aria-hidden="true"')+'>'+body+'</svg>';
const vaultText=(x,y,z,t,col='#fff0bf')=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" text-anchor="middle" font-weight="850" fill="'+col+'">'+t+'</text>';
const vaultHome=typeof window==='undefined'||window.frameElement?.dawnSession?.call!=='below';
const vaultPath=(c,s)=>c.paths.get(s).slice();
const vaultMint='#8dffe3',vaultGold='#ffcf72';

function vaultClock(expert){
 const keys=vaultInputs[0];
 const sizes=expert?[[8,5],[9,4],[9,7],[10,7],[10,3],[11,6]]:[[5,3],[5,2],[6,5],[7,4],[7,3],[7,5]];
 // Each jug is one digit in base 12. Pour until the source empties
 // or the receiving jug fills. A dry B keeps the clock from overrunning.
 function next(c,s,k){
  const a=s%12,b=Math.floor(s/12);
  const v=[s+c.a-a,s+11*Math.min(a,c.b-b),s-a,s+12*(c.b-b),s-11*Math.min(b,c.a-a),a][keys.indexOf(k)];
  return v==null||v===s?null:v
 }
 function make(r){
  const [a,b]=sizes[r(sizes.length)];
  const targets=range(a-1).map(i=>i+1).filter(t=>!expert||t!==b&&t!==a-b);
  const goal=targets[r(targets.length)],c={a,b,goal};
  const {paths}=lotusPaths({origin:0,goal,keys,step:(s,k)=>next(c,s,k),min:0,max:40});
  const starts=Array.from(paths.keys()).filter(s=>{
   const n=paths.get(s).length;
   return n>=(expert?5:3)&&n<=(expert?16:10)
  });
  return {...c,paths,start:starts[r(starts.length)]}
 }
 function render(c,s){
  const a=s%12,b=Math.floor(s/12);
  const glass=(x,l,v,max,aim,col)=>{
   const marks=range(max+1).map(i=>{
    const y=89-i*78/max;
    return '<path d="M-26 '+y+'h'+(i===aim?52:9)+'" stroke="'+(i===aim?'#fff1a4':'#d4faff')+'" stroke-width="'+(i===aim?3:1.3)+'"/>'
   }).join('');
   return '<g transform="translate('+x+' 0)"><rect x="-26" y="8" width="52" height="85" rx="6" fill="#091932" stroke="'+col+'" stroke-width="2"/>'+
    '<rect x="-24" y="'+(90-78*v/max)+'" width="48" height="'+(78*v/max)+'" fill="#208fb0"/>'+
    '<path d="M15 14V83" stroke="#b2feff" stroke-width="7" opacity=".3"/>'+marks+
    '<path d="M-28 7H28" stroke="'+col+'" stroke-width="6" stroke-linecap="round"/>'+vaultText(0,111,17,l+'  '+v+'/'+max,col)+'</g>'
  };
  const time=59+a-c.goal,hour=(time-60)*Math.PI/360;
  const face='<g transform="translate(160 50)"><circle r="46" fill="#101a35" stroke="#bc7944" stroke-width="5"/>'+
   range(12).map(i=>'<path d="M0-43V-37" transform="rotate('+i*30+')" stroke="#ffe498" stroke-width="3"/>').join('')+
   '<path d="M0 0L'+21*Math.sin(hour)+' '+(-21*Math.cos(hour))+'M0 0L'+32*Math.sin(time*Math.PI/30)+' '+(-32*Math.cos(time*Math.PI/30))+'" stroke="#fff8cf" stroke-width="4" stroke-linecap="round"/>'+
   '<circle r="5" fill="#fe9056"/>'+vaultText(0,23,17,time<60?'11:'+time:'12:0'+(time-60))+'</g>';
  const art=glass(54,'A',a,c.a,c.goal,vaultMint)+face+glass(266,'B',b,c.b,0,vaultGold);
  const controls=keys.map((k,i)=>slot(k,['Fill A','A → B','Drain A','Fill B','B → A','Drain B'][i],
   i>=3?'dv-gold':'',i===1?'Pour A into B':i===4?'Pour B into A':'',next(c,s,k)===null)).join('');
  return ['<div class="dv-clock">'+vaultSvg(320,114,art,'A '+a+' of '+c.a+', B '+b+' of '+c.b)+'<div>'+controls+'</div></div>',
   '11:59 needs '+c.goal+' in A and 0 in B']
 }
 return {make,next,render,solve:vaultPath,win:(c,s)=>s===c.goal,
  task:'Set the clock to 11:59. Pour until one glass fills or the other runs dry.',
  tip:'The gold marks show the target levels. Pouring from a full glass into a partly filled one lets you measure a smaller amount.'}
}

function vaultStars(expert){
 const w=expert?5:4,n=w*4,keys=vaultInputs[1].slice(0,n);
 const names=vaultHome?['Reef','Crater','Hollow']:['Hollow','Crater','Reef'];
 function next(c,s,k){
  const to=keys.indexOf(k),at=Math.floor(s/n);
  if(at===3||!c.links[s%n].includes(to))return null;
  return to+n*(at+Number(c.stars[at]===to))
 }
 function make(r){
  for(let t=0;t<=20;t++){
   const nodes=range(n),links=range(n).map(()=>[]);
   // A full sky is a connected fallback even for a constant random source.
   if(t<20)for(let i=0;i<(expert?7:4);i++)nodes.splice(r(nodes.length),1);
   for(const i of nodes)for(const d of [1,w]){
    for(let j=i+d;j<n&&(d===w||j%w);j+=d)if(nodes.includes(j)){
     links[i].push(j);links[j].push(i);break
    }
   }
   const reach=new Set([nodes[0]]);
   for(const i of reach)for(const j of links[i])reach.add(j);
   if(reach.size!==nodes.length)continue;
   const pool=nodes.slice(),stars=range(3).map(()=>pool.splice(t===20?0:r(pool.length),1)[0]);
   const c={links,stars};
   const {paths}=lotusPaths({origin:pool[0],goal:3*n+stars[2],keys,step:(s,k)=>next(c,s,k),min:0,max:80});
   const starts=pool.filter(s=>{
    const moves=paths.get(s)?.length;
    return moves>=(expert?5:3)&&moves<=(expert?16:10)
   });
   if(starts.length)return {...c,paths,start:starts[r(starts.length)]}
  }
 }
 function render(c,s){
  const p=s%n,at=Math.floor(s/n),x=i=>i%w*48+24,y=i=>Math.floor(i/w)*48+24;
  let lines='';
  const controls=keys.map((k,i)=>{
   if(!c.links[i].length)return '<span></span>';
   const j=c.stars.indexOf(i),lit=j>=0&&j<at,ready=c.links[p].includes(i);
   for(const v of c.links[i])if(v>i){
    const near=v===p||p===i;
    lines+='<path d="M'+x(i)+' '+y(i)+'L'+x(v)+' '+y(v)+'" stroke="'+(near?vaultMint:'#6488ad')+'" stroke-width="'+(near?3:2)+'"/>'
   }
   const col=lit?vaultMint:j>=0?vaultGold:'#dbecff';
   const symbol=j>=0?'<path d="m24 4 6 11 13 3-9 10 2 14-12-7-12 7 2-14-9-10 13-3Z" fill="'+col+'" stroke="#fff5ce" stroke-width="1.4"/>'+
    vaultText(24,31,18,lit?'✓':j+1,'#0c2040'):'<path d="M24 10Q25 22 38 24Q25 26 24 38Q23 26 10 24Q23 22 24 10Z" fill="'+col+'"/>';
   const art='<circle cx="24" cy="24" r="'+(i===p?21:ready?20:13)+'" fill="'+(i===p?'#8e4836':ready?'#184b61':'#102348')+'" stroke="'+(i===p?'#ff925b':ready?vaultMint:'#46608e')+'" stroke-width="'+(i===p?4:2)+'"/>'+symbol;
   return slot(k,vaultSvg(48,48,art),'',spot(i,w)+(j>=0?', '+names[j]+' '+(j+1):'')+(lit?', traced':'')+(p===i?', here':''),!ready)
  }).join('');
  return ['<div class="dv-chart" style="--cols:'+w+'">'+vaultSvg(w*48,192,lines)+controls+'</div>',
   at===3?'Three anchors lit':'At '+spot(p,w)+' · Next '+(at+1)+' · '+names[at]]
 }
 return {make,next,render,solve:vaultPath,win:(c,s)=>s>=3*n,
  task:'Follow the lines from the orange ring. Tap a linked star to reach 1, 2 and 3 in order.',
  tip:'A mint line reaches just one star. You can pass through a later anchor on the way and visit it again when its turn comes.'}
}

function vaultLens(expert){
 const w=expert?6:5,h=expert?4:3,n=w*h,keys=vaultInputs[2];
 const eye=Math.floor(h/2)*w+Math.floor(w/2);
 function next(c,s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  const a=s%n,b=Math.floor(s/n),v=c.steps[a][i]+n*c.steps[b][i===0?3:i===3?0:i];
  return v===s?null:v
 }
 function make(r,fallback=false){
  // The rims move in opposite horizontal directions. An edge or rock
  // holds one still, which lets the other catch up or change rows.
  const free=range(n).filter(i=>i!==eye),rocks=[];
  for(let i=0;i<(expert?3:1);i++)rocks.push(free.splice(fallback?0:r(free.length),1)[0]);
  const steps=range(n).map(i=>[-1,-w,w,1].map(d=>{
   const j=i+d;
   return j<0||j>=n||rocks.includes(j)||Math.abs(d)===1&&Math.floor(i/w)!==Math.floor(j/w)?i:j
  }));
  const c={steps,rocks},goal=eye*(n+1);
  const incoming=range(n*n).map(()=>[]);
  for(let s=0;s<n*n;s++)for(const k of keys){
   const v=next(c,s,k);
   if(v!=null)incoming[v].push([s,k])
  }
  const paths=new Map([[goal,[]]]),queue=[goal],starts=[];
  for(const s of queue){
   const path=paths.get(s);
   if(path.length>=(expert?5:3)&&path.length<=(expert?16:10)&&!rocks.includes(s%n)&&!rocks.includes(Math.floor(s/n)))starts.push(s);
   for(const [v,k] of incoming[s])if(!paths.has(v)){paths.set(v,[k,...path]);queue.push(v)}
  }
  // Some rocks isolate a corner. Never offer a board where one legal
  // detour can leave the rings unable to meet.
  free.push(eye);
  if(!starts.length||free.some(a=>free.some(b=>!paths.has(a+n*b))))return make(r,true);
  return {...c,paths,start:starts[r(starts.length)]}
 }
 function render(c,s){
  const a=s%n,b=Math.floor(s/n);
  const art=range(n).map(i=>{
   const rock=c.rocks.includes(i);
   const tile='<rect x="-19" y="-19" width="38" height="38" rx="6" fill="'+(rock?'#253754':'#112445')+'" stroke="#425c81"/>';
   const mark=rock?'<path d="M-15 9L-10-7 2-14 14-3 15 10 1 15Z" fill="#7685ae" stroke="#b0add3"/><path d="M-15 9L2-14 0 4 15 10Z" fill="#49537d"/>':i===eye?
    '<path d="M-14 0Q0-17 14 0Q0 17-14 0Z" fill="#ffde8e"/><ellipse rx="3" ry="7" fill="#49204c"/>':'<circle r="2" fill="#687b95"/>';
   return '<g transform="translate('+(21+42*(i%w))+' '+(21+42*Math.floor(i/w))+')">'+tile+mark+
    (i===a?'<circle r="17" stroke="'+vaultGold+'" stroke-width="3.5" fill="none"/>':'')+
    (i===b?'<circle r="12" stroke="'+vaultMint+'" stroke-width="3.5" fill="none" stroke-dasharray="8 2"/>':'')+'</g>'
  }).join('');
  const keysBar=keys.map((k,i)=>slot(k,['←','↑','↓','→'][i],'','Gold '+k,next(c,s,k)===null)).join('');
  const desc='Gold '+spot(a,w)+', mint '+spot(b,w)+', eye '+spot(eye,w)+', rocks '+c.rocks.map(i=>spot(i,w)).join(', ');
  return ['<div class="dv-lens">'+vaultSvg(w*42,h*42,art,desc)+'<div>'+keysBar+'</div></div>',(Number(a===eye)+Number(b===eye))+' / 2 rings over the eye']
 }
 return {make,next,solve:vaultPath,render,win:(c,s)=>s===eye*(n+1),
  task:'Centre both rings on the eye. Gold follows the arrows. Mint reverses left and right.',
  tip:'Use a rock or the edge to hold one ring still as the other slides. Both rings can share a space.'}
}

function vaultLinks(expert){
 const w=expert?4:3,n=2*w,keys=vaultInputs[3],all=range(n);
 // Clockwise corners point up-right, right-down, down-left or left-up.
 // A chain spanning both rows must use the vertical pair in each column.
 const bend=[3,6,12,9],dirs=['north','east','south','west'];
 const turn=(s,i)=>s>>2*i&3;
 function next(c,s,k){
  if(s<0)return null;
  if(k==='guard')return s===c.goal?-1:null;
  const i=keys.indexOf(k);
  if(i<0||i>=n||c.fixed.includes(i))return null;
  return s+((turn(s,i)===3?-3:1)<<2*i)
 }
 function solve(c,s){
  if(s<0)return [];
  const path=[];
  for(const i of all){
   const taps=(turn(c.goal,i)+4-turn(s,i))%4;
   for(let j=0;j<taps;j++)path.push(keys[i])
  }
  return [...path,'guard']
 }
 function make(r){
  const row=r(2),end=row^(w%2);
  const order=all.slice(),fixed=[];
  for(let j=0;j<(expert?2:1);j++)fixed.push(order.splice(r(order.length),1)[0]);
  let goal=0;
  for(const i of all){
   const top=i<w,left=Number(!top)===(row^((i%w)%2));
   goal|=(top?(left?2:1):(left?3:0))<<2*i
  }
  const min=expert?4:2,max=expert?15:9;
  let moves=min+r(max-min+1),start=goal;
  while(moves--){
   const picks=order.filter(i=>turn(start,i)!==(turn(goal,i)+1)%4);
   const i=picks[r(picks.length)];
   start+=((turn(start,i)?-1:3)<<2*i)
  }
  return {row,end,goal,fixed,start}
 }
 function render(c,s){
  const value=s<0?c.goal:s;
  const powered=new Set();
  let pos=c.row*w,from=3;
  while(pos>=0&&pos<n&&!powered.has(pos)){
   const m=bend[turn(value,pos)];
   if(!(m&1<<from))break;
   powered.add(pos);
   const to=dirs.findIndex((_,i)=>i!==from&&(m&1<<i));
   if(to===1&&pos%w===w-1||to===3&&pos%w===0)break;
   pos+=[-w,1,w,-1][to];from=(to+2)%4
  }
  const grid=all.map(i=>{
   const t=turn(value,i),fixed=c.fixed.includes(i),lit=powered.has(i),colour=lit?vaultGold:'#a4bbd5';
   const link='<g transform="rotate('+(90*t)+' 25 25)"><path d="M25-1V12Q25 25 38 25H51" fill="none" stroke="'+colour+'" stroke-width="10"/>'+
    '<path d="M25-1V12Q25 25 38 25H51" fill="none" stroke="#23395b" stroke-width="4"/>'+
    '<rect x="20" y="10" width="21" height="25" rx="9" transform="rotate(-45 30 22)" fill="#132545" stroke="'+colour+'" stroke-width="4"/></g>'+
    (fixed?'<circle cx="7" cy="7" r="4" fill="#ff9c78" stroke="#351b38" stroke-width="2"/>':'');
   const ports=dirs.filter((_,j)=>bend[t]&1<<j).join(' and ');
   return slot(keys[i],vaultSvg(50,50,link),lit?'dv-hot':'',spot(i,w)+', '+ports+(fixed?', riveted':', rotate clockwise'),fixed)
  }).join('');
  const complete=value===c.goal;
  const edge=row=>'<span class="dv-port" style="align-self:'+(row?'end':'start')+'">➜</span>';
  const tiles='<div class="dv-links" style="--cols:'+w+'">'+edge(c.row)+'<div>'+grid+'</div>'+edge(c.end)+'</div>';
  return ['<div class="dv-chain">'+tiles+slot('guard','Guard on four','dv-guard','Guard on the fourth knock',!complete)+'</div>',
   complete?'Knock · Knock · Knock':powered.size===n?'Turn the last link towards the arrow':powered.size+' / '+n+' links carrying the knock']
 }
 return {make,next,win:(c,s)=>s<0,render,solve,
  task:'Turn the links to join both arrows. The rivets stay fixed. Guard on the fourth knock.',
  tip:'Each column needs a vertical pair. Start at the left arrow and let the gold chain guide you to the right.'}
}
const vaultGames=[vaultClock(false),vaultStars(false),vaultLens(false),vaultLinks(false)];
const expertVaultGames=[vaultClock(true),vaultStars(true),vaultLens(true),vaultLinks(true)];
