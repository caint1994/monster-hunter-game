'use strict';
const glassInputs=[
 range(7).map(i=>'b'+i),range(6).map(i=>'m'+i),
 ['up','right','down','left'],range(12).map(i=>'p'+i)
];
const fenSvg=(w,h,art)=>'<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+art+'</svg>';
const fenStar='<path d="M0-16Q2-2 14 0Q2 2 0 16Q-2 2-14 0Q-2-2 0-16" fill="#fff5a5" stroke="#ffae41" stroke-width="2"/>';

function glassTable(expert,keys,goal,step,render,task,tip){
 let table;
 function make(r){
  table??=lotusPaths({origin:goal,goal,keys,step,min:expert?5:3,max:expert?16:10});
  return {start:table.starts[r(table.starts.length)]}
 }
 return {make,render,task,tip,next:(c,s,k)=>step(s,k),win:(c,s)=>s===goal,solve:(c,s)=>table.paths.get(s).slice()}
}

function glassBud(expert){
 const n=expert?7:5,keys=glassInputs[0].slice(0,n);
 function step(s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  const stages=s.split('');
  for(const j of [i,(i+1)%n])stages[j]=String((Number(s[j])+1)%3);
  return stages.join('')
 }
 function render(c,s){
  const leaves=keys.map((k,i)=>{
   const angle=360*i/n,a=angle*Math.PI/180,v=Number(s[i]);
   const tones=[['#6f72be','#babefe','#4e5499'],['#b73b94','#ffbfe6','#ec72a4'],['#259f98','#c0fff2','#58ecca']][v];
   const [dark,pale,light]=tones;
   const leaf='<g transform="translate(32 34) rotate('+angle+') scale('+[.6,.8,1][v]+' 1)">'+
    '<path d="M0-31Q-45 3 0 30Q45 3 0-31" fill="'+dark+'" stroke="'+pale+'" stroke-width="2"/>'+
    '<path d="M0-31L19 0 0 29-5 0Z" fill="'+light+'"/><path d="M0-31L-20 0-5-5ZM0-31L14-8 4-13Z" fill="'+pale+'"/>'+
    '<path d="M0-29V27M-18 1L0 26 15 2" fill="none" stroke="'+pale+'" stroke-width="1.8"/></g>'+
    '<circle cx="32" cy="34" r="11" fill="#092d46"/><text x="32" y="40" font-size="17" font-weight="900" text-anchor="middle" fill="'+pale+'">'+(v===2?'✓':v)+'</text>';
   return slot(k,fenSvg(64,68,leaf),'','Petal '+(i+1)+', '+['closed','half open','open'][v]+'. Change this and petal '+(1+(i+1)%n))
    .replace('<button ','<button style="left:'+(50+34*Math.sin(a))+'%;top:'+(50-34*Math.cos(a))+'%" ')
  }).join('');
  const heart=fenSvg(80,80,'<g transform="translate(40 40)">'+range(8).map(i=>'<path transform="rotate('+45*i+')" d="M0-36Q-23-15 0 5Q23-15 0-36Z" fill="#f579b8" stroke="#ffe5f1" stroke-width="2"/>').join('')+fenStar+'</g>');
  return ['<div class="gl-bud">'+heart+leaves+'</div>',s.split('2').length-1+' / '+n+' open · 0 → 1 → ✓ → 0']
 }
 return glassTable(expert,keys,'2'.repeat(n),step,render,
  'Open every petal. Tap one to advance it and its clockwise neighbour by one stage.',
  'Pick a starting petal. Work clockwise, stopping at each tick. If the first petal closes, try one extra tap at the start.')
}

function glassMural(expert){
 const n=expert?7:6,keys=glassInputs[1].slice(0,n-1);
 function step(s,k){
  const end=keys.indexOf(k)+2;
  return end<2?null:s.slice(0,end).split('').reverse().join('')+s.slice(end)
 }
 // A single stained-glass panel, cut into reversible strips.
 const mural='<rect width="336" height="178" fill="#144265"/>'+
  '<circle cx="168" cy="107" r="123" fill="#196672" stroke="#e7aa65" stroke-width="6"/>'+
  range(18).map(i=>'<path transform="rotate('+20*i+' 168 107)" d="M168 107l-19-118 19 25 19-25Z" fill="'+(i%2?'#3baba6':'#308a9b')+'" stroke="#154961" stroke-width="2"/>').join('')+
  '<path d="M167 112Q256 22 174 17Q115 11 124 61L147 41 151 69Q162 78 165 50" fill="#613f89" stroke="#281d52" stroke-width="6"/>'+
  '<path d="M138 44Q125 15 168 17M186 22Q222 38 197 78" fill="none" stroke="#d3a2eb" stroke-width="8"/>'+
  '<path d="M0 153Q70 120 163 152T336 145V178H0Z" fill="#1e869b" stroke="#86edde" stroke-width="4"/>'+
  [false,true].map(flip=>'<g '+(flip?'transform="translate(336 0) scale(-1 1)"':'')+' stroke="#1b2044" stroke-width="5" stroke-linejoin="round">'+
   '<path d="M170 149L122 140 109 156 79 159 112 121 73 123 53 138 83 98 148 104" fill="#77599d"/>'+
   '<path d="M130 126L61 105Q-7 118 15 38L39 69Q59 39 87 47L68 77 80 88 136 93Z" fill="#855da3"/>'+
   '<path d="M15 38L39 69 24 88M68 77L87 47Q59 39 39 69" fill="#fda3ba"/>'+
   '<path d="M33 97L58 84 83 98" fill="none" stroke="#cea1e5"/></g>').join('')+
  '<path d="M115 110L99 62 143 78 168 63 193 78 237 62 221 110 195 139 168 149 141 139Z" fill="#553878" stroke="#201d46" stroke-width="6"/>'+
  '<path d="M111 78L157 111 129 108ZM225 78L179 111 207 108Z" fill="#ffe789"/>'+
  '<path d="M168 71L180 87 168 112 156 87Z" fill="#52fce1"/>'+
  '<path d="M140 121L159 132 150 151ZM196 121L177 132 186 151Z" fill="#fffbcd"/>'+
  '<g transform="translate(295 52)"><circle r="21" fill="#efac55" stroke="#fff5ae" stroke-width="3"/>'+fenStar+'</g>';
 function render(c,s){
  const strips=Array.from(s,(v,i)=>'<div class="'+(i===+v?'gl-aligned':'')+'"><svg viewBox="'+(v*336/n)+' 0 '+(336/n)+' 178" aria-hidden="true">'+mural+'</svg><b>'+(+v+1)+'</b></div>').join('');
  const buttons=keys.map((k,i)=>slot(k,'↶'+(i+2),'','Reverse the first '+(i+2)+' strips')).join('');
  return ['<div class="gl-mural"><div>'+strips+'</div><div>'+buttons+'</div></div>',
   Array.from(s).filter((v,i)=>+v===i).length+' / '+n+' strips in place']
 }
 return glassTable(expert,keys,range(n).join(''),step,render,
  'Restore the mural in number order. Each button reverses that many strips from the left.',
  'Put the largest number on the left, then flip it to the far right. Leave it there and work on the next number.')
}

function glassCurrent(expert){
 const w=expert?6:5,h=expert?5:4,tiles=range(w*h),keys=glassInputs[2];
 function next(c,s,k){
  const d=keys.indexOf(k);
  if(d===-1||s===c.goal)return null;
  let v=s;
  while(v!==c.goal){
   const x=v%w+[0,1,0,-1][d],y=Math.floor(v/w)+[-1,0,1,0][d],u=y*w+x;
   if(x<0||x>=w||y<0||y>=h||c.rocks[u])break;
   v=u
  }
  return s===v?null:v
 }
 function build(rocks,goal){
  const back=tiles.map(()=>[]),paths=tiles.map(()=>null),pending=[goal];
  const c={rocks,goal,paths};
  for(const i of tiles)if(!rocks[i])for(const k of keys){
   const v=next(c,i,k);
   if(v!==null)back[v].push([i,k])
  }
  paths[goal]=[];
  for(const v of pending)for(const [i,k] of back[v])if(!paths[i]){
   paths[i]=[k,...paths[v]];pending.push(i)
  }
  return c
 }
 function make(r){
  for(let t=0;t<48;t++){
   const goal=r(tiles.length),rocks=tiles.map(i=>i!==goal&&r(5)===0);
   const c=build(rocks,goal);
   if(tiles.some(i=>!rocks[i]&&!c.paths[i]))continue;
   const starts=tiles.filter(i=>!rocks[i]&&c.paths[i].length>=(expert?5:3)&&c.paths[i].length<=(expert?16:10));
   if(starts.length)return {...c,start:starts[r(starts.length)]}
  }
  const blocked=expert?[0,2,11,19,23,29]:[0,2,11,19];
  return {...build(tiles.map(i=>blocked.includes(i)),expert?7:5),start:expert?5:3}
 }
 function render(c,s){
  const lily='<ellipse cy="6" rx="19" ry="11" fill="#1daa83" stroke="#74f0bb" stroke-width="2"/>'+
   range(5).map(i=>'<path transform="rotate('+(i-2)*32+')" d="M0-19Q-14 0 0 7Q14 0 0-19" stroke="#ffe6dc" stroke-width="1.2" fill="#ff86ae"/>').join('')+
   '<circle r="5" fill="#ffdf71"/>';
  const rock='<path d="M-17 10L-12-9 1-17 14-7 18 11 0 16Z" fill="#292951" stroke="#121b3b" stroke-width="3"/>'+
   '<path d="M-17 10L-12-9 1-17 14-7 4 4Z" fill="#8679ab"/><path d="M-12-9L1-17 4 4Z" fill="#c4b5de"/>';
  const spark='<circle r="18" fill="#ffcc55" opacity=".35"/>'+fenStar;
  const water='<path d="M-15-2q4-3 8 0t8 0m-5 6q4-3 8 0t8 0" stroke="#44808e" stroke-width="2.5" fill="none"/>';
  const art=tiles.map(i=>'<g transform="translate('+(23+46*(i%w))+' '+(23+46*Math.floor(i/w))+')">'+
   '<rect x="-22" y="-22" width="44" height="44" rx="7" fill="'+((i%w+Math.floor(i/w))%2?'#104965':'#103952')+'"/>'+
   (i===s?spark:c.rocks[i]?rock:i===c.goal?lily:water)+'</g>').join('');
  const controls=[3,0,2,1].map(i=>slot(keys[i],fenSvg(34,34,'<path transform="rotate('+90*i+' 17 17)" d="M17 29V5M6 16L17 5 28 16" stroke="#c9fff6" stroke-linecap="round" stroke-width="4" stroke-linejoin="round" fill="none"/>'),
   '','Ride the current '+keys[i],next(c,s,keys[i])===null)).join('');
  const description='Spark '+spot(s,w)+' · Lily '+spot(c.goal,w);
  return ['<div class="gl-current"><div role="img" aria-label="'+description+'. Rocks at '+tiles.filter(i=>c.rocks[i]).map(i=>spot(i,w)).join(', ')+'">'+
   fenSvg(w*46,h*46,art)+'</div><div>'+controls+'</div></div>',description]
 }
 return {make,next,render,win:(c,s)=>s===c.goal,solve:(c,s)=>c.paths[s].slice(),
  task:'Guide the spark to the pink lily. Each current sweeps it to a rock, the bank or the flower.',
  tip:'Trace a straight line back from the lily to a stopping point. A rock can catch the spark and let it change course.'}
}

function glassPrism(expert){
 const w=expert?4:3,n=3*w,out=expert?1:0;
 const tiles=range(n),keys=glassInputs[3].slice(0,n);
 // Reflect the whole board for a blue journey. Slot IDs and saved moves
 // stay the same for both walls, even on a replay from an older checkpoint.
 const west=lotusBlue;
 const trace=s=>{
  const edges=Array(n).fill(0);
  let x=0,y=1,d=0;
  // Reflection is reversible, so a beam from outside cannot enter a loop.
  while(x>=0&&x<w&&y>=0&&y<3){
   const i=y*w+x;
   edges[i]|=1<<(d^2);
   d^=s>>i&1?1:3;
   edges[i]|=1<<d;
   x+=[1,0,-1,0][d];y+=[0,1,0,-1][d]
  }
  return {edges,hit:x===w&&y===out}
 };
 const win=(c,s)=>{
  const {edges,hit}=trace(s);
  return hit&&(!expert||edges.every(Boolean))
 };
 const winners=[],starts=[];
 // Each tap flips one mirror. Count differences against every successful
 // configuration, including other ways around an unlit corner.
 function solve(c,s){
  let best;
  for(const mask of winners){
   const path=[];
   for(const i of tiles)if((s^mask)&1<<i)path.push(keys[i]);
   if(!best||path.length<best.length)best=path
  }
  return best
 }
 function make(r){
  if(!starts.length){
   for(let mask=0;mask<1<<n;mask++)if(win(null,mask))winners.push(mask);
   for(let mask=0;mask<1<<n;mask++)if(solve(null,mask).length>=(expert?5:3))starts.push(mask)
  }
  return {start:starts[r(starts.length)]}
 }
 function next(c,s,key){
  const i=keys.indexOf(key);
  return i<0?null:s^(1<<i)
 }
 function render(c,s){
  const {edges,hit}=trace(s),colour=west?'#80deff':'#ffcf5d';
  const grid=tiles.map(i=>{
   const lit=edges[i],slash=s>>i&1;
   const rays=range(4).filter(d=>lit&1<<d).map(d=>'<path d="M32 32h34" transform="rotate('+d*90+' 32 32)" stroke="'+colour+'" stroke-width="7"/>').join('');
   const prism='<g transform="rotate('+(slash?45:-45)+' 32 32)" stroke="#061a31" stroke-width="2"><path d="M0 32l12-7h40l12 7-12 7H12Z" fill="#70bbbd"/>'+
    '<path d="M0 32l12-7h40l12 7Z" fill="#d9faff" stroke="none"/><path d="M11 33h42" stroke="#f9ffff"/></g>';
   const facet=fenSvg(64,64,prism+rays+(lit?'<circle cx="32" cy="32" r="5" fill="#fffae0"/>':''));
   const cell=west?i+w-1-2*(i%w):i;
   return slot(keys[i],facet,lit?'gl-lit':'','Flip '+spot(cell,w)+(!!slash===west?', rising':', falling')+(lit?', lit':''))
  }).join('');
  const end=fenSvg(44,64,'<path d="M23 3L42 31 23 61 4 31Z" fill="'+colour+'" stroke="#f1fffa" stroke-width="3"/><path d="M23 3V61L4 31Z" fill="#fff" opacity=".5"/>');
  return ['<div class="gl-prism'+(west?' gl-west':'')+'" style="--cols:'+w+';--row:'+out+';--beam:'+colour+'">'+
   '<span>'+fenSvg(44,64,'<g transform="translate(21 32)">'+fenStar+'</g><path d="M25 32H44" stroke="'+colour+'" stroke-width="6"/>')+'</span>'+
   '<div>'+grid+'</div><span class="'+(hit?'gl-hit':'')+'">'+end+'</span></div>',
   edges.filter(Boolean).length+' / '+n+' lit · '+(hit?'Crystal reached':west?'West wall':'East wall')]
 }
 return {make,next,solve,win,render,
  task:'Flip mirrors to reach the '+(west?'blue crystal on the left.':'gold crystal on the right.')+(expert?' Light every tile along the way.':''),
  tip:'Follow the beam from the star. Flip a mirror where the light turns away from the crystal.'}
}
const glassGames=[glassBud(false),glassMural(false),glassCurrent(false),glassPrism(false)];
const expertGlassGames=[glassBud(true),glassMural(true),glassCurrent(true),glassPrism(true)];
