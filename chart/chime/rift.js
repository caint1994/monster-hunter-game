'use strict';
const riftInputs=[
 ['left','step','right'],
 range(8).flatMap(i=>['m'+i,'p'+i]),
 ['west','straight','east','brake','back']
];
const riftSVG=(w,h,content,label)=>'<svg viewBox="0 0 '+w+' '+h+'" '+(label?'role="img" aria-label="'+label+'"':'aria-hidden="true"')+'>'+content+'</svg>';
const riftSpark='<path d="M0-9 3-3 10 0 3 3 0 9-3 3-10 0-3-3Z" fill="#f6fff5"/>';
function riftSpan(expert){
 const w=expert?7:5,n=expert?5:4,centre=w>>1,keys=riftInputs[0];
 const reversed=i=>expert&&i%2;
 const bright=(c,s,i,j)=>c.panes[i].includes((j+w+(reversed(i)?1:-1)*(s%w))%w);
 function next(c,s,k){
  if(s<0)return null;
  const row=Math.floor(s/w);
  if(k==='step')return bright(c,s,row,centre)?row===n-1?-1:s+w:null;
  if(k!=='left'&&k!=='right')return null;
  return row*w+(s+(k==='left'?w-1:1))%w
 }
 function make(r){
  // Guarantee a route by placing one lit pane per row within one
  // or two turns of the previous one. Add a second choice on each.
  let shift=0;
  const panes=range(n).map((i)=>{
   shift=(shift+w+(r(2)?1:-1)*(1+(expert?r(2):0)))%w;
   const first=(centre+w+(reversed(i)?1:-1)*shift)%w;
   const others=range(w).filter(j=>j!==first&&(i||j!==centre));
   return [first,others[r(others.length)]].sort((a,b)=>a-b)
  });
  const c={start:0,panes};
  const {paths}=lotusPaths({origin:0,goal:-1,keys,step:(s,k)=>next(c,s,k),min:n,max:expert?16:10});
  return {...c,paths}
 }
 function render(c,s){
  const done=s<0?n:Math.floor(s/w),width=w*44+12,height=n*32+10;
  const glass=range(n).map(i=>{
   const y=height-22-i*32;
   return range(w).map(j=>{
    const passed=i<done,lit=!passed&&bright(c,s,i,j),active=i===done&&j===centre;
    const ink=lit?'#8bffdc':passed?'#967baa':'#8f87bd';
    return '<g transform="translate('+(28+j*44)+' '+y+')">'+
     '<path d="M-20-10H20V9L15 14H-15L-20 9Z" fill="#190f31" stroke="'+ink+'"/>'+
     '<path d="M-16-13H16L20-6V8H-20V-6Z" fill="'+(lit?'#21877d':passed?'#48355f':'#342858')+'" stroke="'+ink+'" stroke-width="2"/>'+
     (!passed&&reversed(i)?'<path d="M-18 5L-8-11M-9 6L2-11M1 6L12-11M11 6L18-5" stroke="#e0c1ff" stroke-width="3" opacity=".67"/>':'')+
     (lit?'<g transform="translate(0 -2)">'+riftSpark+'</g>':passed&&j===centre?'<path d="M-8-3L-2 3L9-8" fill="none" stroke="#8ff9d3" stroke-width="4"/>':'')+
     (active?'<rect x="-22" y="-15" width="44" height="30" rx="7" fill="none" stroke="#ffe081" stroke-width="4"/>':'')+'</g>'
   }).join('')
  }).join('');
  const rail='<path d="M'+(width/2-22)+' 0V'+height+'M'+(width/2+22)+' 0V'+height+'" stroke="#ffcb75" stroke-width="2" stroke-dasharray="4 3"/>';
  const label='Lit columns from the next row upwards. '+range(n).slice(done).map(i=>(reversed(i)?'Striped ':'')+range(w).filter(j=>bright(c,s,i,j)).map(j=>j+1).join(' and ')).join('. ');
  const controls=keys.map((k,i)=>slot(k,['Left','Step','Right'][i],'rf-control',['Left','Step onto glowing glass','Right'][i],next(c,s,k)===null)).join('');
  return ['<div class="rf-case rf-span">'+riftSVG(width,height,glass+rail,label)+'<div class="rf-controls">'+controls+'</div></div>',done+' / '+n+' crossed']
 }
 return {make,next,render,solve:(c,s)=>c.paths.get(s).slice(),win:(c,s)=>s===-1,
  task:'Shift the glass. Step when a star reaches the gold box.'+(expert?' Striped rows move in reverse.':' The edges wrap around.'),
  tip:'Work from the bottom up. Check which star leaves the next row closest to the centre before you shift.'}
}
// The yard contains fixed tracks. Each digit gives a car’s first column
// or row. Seed a reverse search from every reachable eastbound exit.
function riftPlan(rows,cars,origin,min,max){
 const moves=cars.flatMap((_,i)=>['m'+i,'p'+i]);
 const loc=(s,i,j=0)=>{const [vertical,lane]=cars[i],at=Number(s[i])+j;return vertical?at*5+lane:lane*5+at};
 function step(s,k){
  const m=moves.indexOf(k);
  if(m<0)return null;
  const i=m>>1,shift=m%2?1:-1,[vertical,lane,len]=cars[i],to=+s[i]+shift;
  if(to<0||to+len>(vertical?rows:5))return null;
  const dest=loc(s,i,shift<0?-1:len);
  for(let j=0;j<cars.length;j++)if(j!==i){
   for(let t=0;t<cars[j][2];t++)if(loc(s,j,t)===dest)return null
  }
  return s.slice(0,i)+to+s.slice(i+1)
 }
 const all=[origin],seen=new Set(all),paths=new Map(),queue=[],starts=[],edges=new Map();
 for(const s of all){
  if(s[0]==='3'){paths.set(s,[]);queue.push(s)}
  const neighbours=moves.map(k=>step(s,k));
  edges.set(s,neighbours);
  for(const v of neighbours)if(v!==null&&!seen.has(v)){all.push(v);seen.add(v)}
 }
 for(const s of queue){
  const path=paths.get(s);
  if(path.length>=min&&path.length<=max)starts.push(s);
  for(let j=0;j<moves.length;j++){
   const v=edges.get(s)[j];
   if(v===null||paths.has(v))continue;
   paths.set(v,[moves[j^1],...path]);queue.push(v)
  }
 }
 return {paths,cars,loc,step,starts}
}
function riftYard(expert){
 const rows=expert?5:4;
 // Other story stations never need the switchyard's route table.
 let plan;
 function make(r){
  plan??=expert?
   riftPlan(rows,[[0,2,2],[0,0,2],[1,2,2],[0,3,2],[0,0,2],[0,4,3],[1,4,2],[1,3,2]],'03000131',7,16):
   riftPlan(rows,[[0,1,2],[1,3,2],[0,3,2],[1,4,2],[0,2,2],[0,0,2]],'021201',4,10);
  return {start:plan.starts[r(plan.starts.length)]}
 }
 function render(c,s){
  const {cars,loc,step}=plan;
  const stock=cars.map(([v,lane,len],i)=>{
   const x=v?lane:+s[i],y=v?+s[i]:lane;
   const css='grid-column:'+(x+1)+' / span '+(v?1:len)+';grid-row:'+(y+1)+' / span '+(v?len:1);
   const ends=['m','p'].map((prefix,j)=>{
    const k=prefix+i,dir=(v?['up','down']:['left','right'])[j],ok=step(s,k)!==null;
    const art=riftSVG(40,40,'<g transform="rotate('+((v?90:0)+(j?0:180))+' 20 20)">'+
     '<path d="M8 20H31M22 11L31 20L22 29" stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>');
    return slot(k,art,'rf-motor',(i?'Car '+(i+1):'Gold engine')+' at '+spot(loc(s,i),5)+', move '+dir,!ok)
   }).join('');
   return '<div class="rf-car'+(v?' upright':'')+(i?'':' engine')+'" style="'+css+'">'+ends+'</div>'
  }).join('');
  return ['<div class="rf-case rf-yard" style="--rows:'+rows+'"><div class="rf-line" style="grid-row:'+(rows-2)+'"></div>'+stock+'</div>',
   'Cooling mill → '+(3-Number(s[0]))+(s[0]==='2'?' square east':' squares east')]
 }
 return {make,next:(c,s,k)=>plan.step(s,k),win:(c,s)=>s[0]==='3',
  solve:(c,s)=>plan.paths.get(s).slice(),render,
  task:'Clear the track for the gold engine. Tap arrows to move cars one square. Reach the right edge.',
  tip:'Follow the gold track east. Find the first car in the way and check which end has room to move.'}
}
function riftCradle(expert){
 const w=expert?5:4,deep=expert?5:4,keys=riftInputs[2],length=2*deep+2;
 const level=s=>Math.min(s.length-1,length-s.length);
 const win=(c,s)=>s.length===length;
 // Store visited columns. The brake repeats the bottom column once.
 // On ascent the descending peg in that row has already been spent.
 function next(c,s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  if(k==='back')return s.length>1?s.slice(0,-1):null;
  if(s.length===deep+1)return k==='brake'?s+s.slice(-1):null;
  if(k==='brake'||win(c,s))return null;
  const up=s.length>deep+1,y=level(s)+(up?-1:1),x=Number(s.slice(-1))+i-1;
  if(!c.pegs[y].includes(x)||up&&y>0&&x===+s[y])return null;
  return s+x
 }
 function make(r){
  // Grow two separate paths together, always within two columns of
  // each other, so the final sling can join them. Add decoy pegs.
  const home=1+r(w-2),pegs=[[home]];
  let left=home,right=home;
  for(let j=1;j<deep;j++){
   const pairs=[];
   for(let x=0;x<w;x++)for(let y=x+1;y<w;y++){
    if(Math.abs(x-left)<=1&&Math.abs(y-right)<=1&&y-x<=2)pairs.push([x,y])
   }
   [left,right]=pairs[r(pairs.length)];
   const spare=range(w).filter(x=>x!==left&&x!==right);
   pegs.push([left,right,spare[r(spare.length)]].sort((a,b)=>a-b))
  }
  pegs.push([right-1+r(3+left-right)]);
  const c={start:String(home),pegs};
  const {paths}=lotusPaths({origin:c.start,goal:'win',keys,
   step:(s,k)=>{
    if(s==='win')return null;
    const v=next(c,s,k);
    return v!==null&&win(c,v)?'win':v
   },min:1,max:length});
  return {...c,paths}
 }
 function render(c,s){
  const up=s.length>deep+1,atBrake=s.length===deep+1;
  const pos=x=>32+x*236/(w-1),y=i=>16+31*i;
  const posts=c.pegs.map((row,i)=>{
   const bolts=row.map(x=>{
    const used=i>0&&i<deep&&s.length>i&&x===+s[i];
    const part=i===0?'<rect x="-15" y="-11" width="30" height="22" rx="5" fill="#fdca72" stroke="#5b3450" stroke-width="3"/><circle r="7" fill="#412452"/>':
     i===deep?'<path d="M-17-8L-11 8H11L17-8ZM-12-8L0-14L12-8" fill="#d74b67" stroke="#ffe098" stroke-width="3"/>':
     '<circle r="9" fill="'+(used?'#73304e':'#2e5c69')+'" stroke="'+(used?'#ff92a1':'#99f8df')+'" stroke-width="3"/>'+
     (used?'<path d="M-4-4L4 4M4-4L-4 4" stroke="#fff1c1" stroke-width="2.5"/>':'<circle r="3" fill="#edfffa"/>');
    return '<g transform="translate('+pos(x)+' '+y(i)+')">'+part+'</g>'
   }).join('');
   return '<path d="M10 '+y(i)+'H290" stroke="#715988" stroke-width="2" stroke-dasharray="5 6"/>'+bolts
  }).join('');
  const links=Array.from(s,(x,i)=>pos(+x)+','+y(Math.min(i,length-i-1))).join(' ');
  const cable='<polyline points="'+links+'" fill="none" stroke="#ffcc72" stroke-width="4" stroke-linejoin="round"/>';
  const hook='<g transform="translate('+pos(+s.slice(-1))+' '+y(level(s))+')"><circle r="14" stroke="#ffdc6d" stroke-width="3" fill="#302048"/>'+
   '<path d="M0-9V-3C-14 1-3 14 6 6L7 1" fill="none" stroke="#fff7be" stroke-width="4" stroke-linecap="round"/></g>';
  const label='Hook at '+spot(level(s)*w+Number(s.slice(-1)),w)+'. Pegs from top '+c.pegs.map((a,i)=>a.map(x=>spot(i*w+x,w)+(i&&i<deep&&+s[i]===x?' spent':'')).join(', ')).join('. ');
  const actions=(atBrake?['brake','back']:[...keys.slice(0,3),'back']).map((k,i)=>{
   const move=k==='back'?'Back':k==='brake'?'Brake':riftSVG(30,30,'<path transform="rotate('+((up?0:180)+(i-1)*(up?45:-45))+' 15 15)" d="M15 26V4M6 13L15 4L24 13" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.4"/>');
   const desc=k==='back'?'Retrace one move':k==='brake'?'Set brake and catch the sling':(up?'Haul ':'Lower ')+['left','straight','right'][i];
   return slot(k,move,'rf-control',desc,next(c,s,k)===null)
  }).join('');
  return ['<div class="rf-case rf-rescue">'+riftSVG(300,y(deep)+16,cable+posts+hook,label)+'<div class="rf-controls">'+actions+'</div></div>',
   atBrake?'Set the brake to hook the sling':up?'Haul to the top winch':'Lower to the red sling']
 }
 return {make,next,render,win,solve:(c,s)=>win(c,s)?[]:c.paths.get(s).slice(),
  task:'Lower the hook to the sling. Brake, then haul it back to the winch on unused pegs.',
  tip:'Plan two different paths between the winch and the sling. Back retraces a move and frees the peg for another try.'}
}
const riftGames=[riftSpan(false),riftYard(false),riftCradle(false)];
const expertRiftGames=[riftSpan(true),riftYard(true),riftCradle(true)];
