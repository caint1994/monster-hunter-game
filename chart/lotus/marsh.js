'use strict';
const marshInputs=[
 range(20).map(i=>'pad'+i),
 ['ab','ac','ba','bc','ca','cb'],
 ['prev','open','next']
];

// The frog and the hatch can make permanent progress. Search forwards
// from the actual position, including any tadpoles or broods already freed.
function marshRoute(keys,next,win){
 return (c,s)=>{
  const pending=[[s,[]]],seen=new Set([s]);
  for(const [u,path] of pending){
   if(win(c,u))return path;
   for(const k of keys){
    const v=next(c,u,k);
    if(v===null||seen.has(v))continue;
    seen.add(v);pending.push([v,[...path,k]])
   }
  }
  return null
 }
}
function marshLilies(expert){
 const cols=expert?5:4,n=cols*(cols-1),keys=marshInputs[0].slice(0,n);
 const count=expert?4:2,finish=cols-1;
 const win=(c,s)=>s===c.lotus;
 function trapped(c,mask,i){
  const bit=c.fry.indexOf(i);
  return bit<0?0:mask&(1<<bit)
 }
 // Bottom five bits hold the pad. Each higher bit is a stranded tadpole.
 function next(c,s,k){
  const dest=keys.indexOf(k),at=s&31,mask=s>>5;
  if(dest<0||dest===at)return null;
  const dx=Math.abs(dest%cols-at%cols),dy=Math.abs(Math.floor(dest/cols)-Math.floor(at/cols));
  if(dx&&dy||dx+dy>2)return null;
  if(trapped(c,mask,dest))return null;
  if(dx+dy===1)return mask*32+dest;
  const jump=trapped(c,mask,(at+dest)/2);
  return jump?(mask^jump)*32+dest:null
 }
 const solve=marshRoute(keys,next,win);
 function make(r){
  // Every jump grows a new pad, so all steps can be retraced. Only
  // offer ponds with a complete path from the start to the blossom.
  const full=((1<<count)-1)*32;
  for(let t=0;t<64;t++){
   const choices=range(n).filter(i=>![0,finish,n-cols,n-1].includes(i));
   const fry=[];
   while(fry.length<count)fry.push(choices.splice(r(choices.length),1)[0]);
   const pads=range(n).filter(i=>!fry.includes(i));
   const start=full+pads.splice(r(pads.length),1)[0];
   const c={start,fry:fry.sort((a,b)=>a-b),lotus:pads[r(pads.length)]},cost=solve(c,start)?.length;
   if(expert?cost>=5&&cost<=16:cost>=3&&cost<=10)return c
  }
  return expert?{start:full+15,fry:[1,3,11,13],lotus:finish}:{start:full+8,fry:[1,9],lotus:finish}
 }
 const frog='<path d="M13 39Q0 37 8 27L20 33H32L43 27Q52 39 39 39Z" fill="#66bd54" stroke="#153f32" stroke-width="2"/>'+
  '<ellipse cx="26" cy="30" rx="13" ry="11" fill="#d6fa8f" stroke="#194632" stroke-width="2"/>'+
  '<path d="M9 22C6 5 18 3 24 12H28C34 3 46 5 43 22Q43 32 26 32Q9 32 9 22" fill="#97ef62" stroke="#1a5335" stroke-width="2"/>'+
  [17,35].map(x=>'<circle cx="'+x+'" cy="16" r="6" fill="white"/><circle cx="'+x+'" cy="16" r="4" fill="#0d2831"/><circle cx="'+(x-1)+'" cy="14" r="1.5" fill="white"/>').join('')+
  '<path d="M21 24q5 5 10 0" fill="none" stroke="#183739" stroke-width="2"/>';
 const flower=[-62,-32,0,32,62].map(a=>'<path transform="rotate('+a+' 26 35)" d="M26 35Q12 22 26 6Q40 22 26 35Z" fill="#ff86b8" stroke="#ffeacd" stroke-width="1.4"/>').join('')+'<ellipse cx="26" cy="31" rx="8" ry="5" fill="#ffdc72"/>';
 const tadpole='<path d="M21 25q25 20 25-8Q34 30 22 18" fill="#72efff"/><circle cx="19" cy="21" r="11" fill="#152741" stroke="#6cf5ff" stroke-width="3"/><circle cx="16" cy="18" r="3.5" fill="white"/>';
 function render(c,s){
  const mask=s>>5,at=s&31;
  const pads=keys.map((key,i)=>{
   const fish=trapped(c,mask,i),can=next(c,s,key)!==null;
   const leaf='<path d="M24 25 38 12A22 16 0 1 0 47 22Z" fill="#358c73" stroke="'+(can?'#ffed92':'#5ecfaf')+'" stroke-width="2"/>'+
    '<path d="M24 25 10 21m14 4-9 9m9-9 9 12m-9-12 18 3" stroke="#70ce82" stroke-width="2"/>';
   const bloom=i===c.lotus?flower:'';
   const art='<svg viewBox="0 0 52 48" aria-hidden="true"><ellipse cx="26" cy="32" rx="24" ry="11" fill="#184665" stroke="#3f859c"/>'+
    (fish?tadpole:leaf+bloom+(i===at?frog:''))+'</svg>';
   const label=i===at?(bloom?'Frog on lotus':'Frog'):fish?'Tadpole':i===c.lotus?'Pink lotus':'Lily pad';
   return slot(key,art,'lm-pad',spot(i,cols)+', '+label+(can?'. Hop here':''),!can)
  }).join('');
  return ['<div class="lm-pond" style="--cols:'+cols+'">'+pads+'</div>',
   mask?count-c.fry.filter((v,j)=>mask&(1<<j)).length+' / '+count+' tadpoles rescued':'All safe! Hop to the pink lotus.']
 }
 return {make,next,solve,win,render,
  task:'Tap a gold pad. Leap over every tadpole to free it, then reach the pink lotus.',
  tip:'Jump straight across a tadpole. Once it swims away, a new pad grows where it was.'}
}

function marshSluice(expert){
 const n=expert?5:4,keys=marshInputs[1],logs=range(n),posts='abc';
 const top=(s,post)=>s.indexOf(post);
 function step(s,k){
  const i=top(s,k[0]),j=top(s,k[1]);
  if(i<0||j>=0&&i>j)return null;
  return s.slice(0,i)+k[1]+s.slice(i+1)
 }
 const plans=Array.from(posts,p=>{
  const goal=p.repeat(n);
  return lotusPaths({origin:goal,goal,keys,step,min:expert?10:4,max:expert?16:10})
 });
 function make(r){
  const dam=r(3),{starts}=plans[dam];
  return {dam,start:starts[r(starts.length)]}
 }
 function render(c,s){
  const level=2+n-Array.from(s).filter(p=>p===posts[c.dam]).length;
  const views=Array.from(posts,(post,i)=>{
   const target=i===c.dam,letter=post.toUpperCase();
   const stack=logs.filter(j=>s[j]===post).reverse().map((j,k)=>{
    const w=39+j*14,y=117-19*k;
    return '<g transform="translate('+(55-w/2)+' '+y+')"><rect width="'+w+'" height="17" rx="5" fill="'+['#ff9fb3','#ffc174','#ffed8b','#94ebbf','#76d4fc'][j]+'" stroke="#183238" stroke-width="2"/>'+
     '<path d="M5 5h'+(w-10)+'" stroke="#fff9" stroke-width="2"/><text x="'+w/2+'" y="13" fill="#15283b" font-size="14" font-weight="900" text-anchor="middle">'+(j+1)+'</text></g>'
   }).join('');
   const art='<svg viewBox="0 0 110 146" role="img" aria-label="Post '+letter+(target?', dam':'')+', planks from top '+(logs.filter(j=>s[j]===post).map(j=>j+1).join(', ')||'none')+'">'+
    '<rect x="47" y="24" width="16" height="114" rx="5" fill="#b36b46" stroke="#4c2e38" stroke-width="2"/><path d="M51 37v95" stroke="#f1ab6b" stroke-width="3"/>'+
    '<circle cx="55" cy="20" r="17" fill="'+(target?'#ffe18d':'#21485d')+'" stroke="'+(target?'#fff1cf':'#76d7d0')+'" stroke-width="2"/>'+
    '<text x="55" y="27" text-anchor="middle" font-size="20" font-weight="900" fill="'+(target?'#472b26':'#ffeecc')+'">'+letter+'</text>'+
    '<rect x="2" y="134" width="106" height="9" rx="4" fill="#765037" stroke="#fdbd7c" stroke-width="2"/>'+stack+'</svg>';
   const moves=keys.filter(k=>k[0]===post).map(k=>slot(k,letter+' → '+k[1].toUpperCase(),'lm-lift','Lift from '+letter+' to '+k[1].toUpperCase(),!step(s,k))).join('');
   return '<div>'+art+moves+'</div>'
  }).join('');
  return ['<div class="lm-dam" style="--water:'+level+'">'+views+'</div>',
   'Water '+level+' / Target 2 · Stack on '+posts[c.dam].toUpperCase()]
 }
 return {make,render,next:(c,s,k)=>keys.includes(k)?step(s,k):null,
  win:(c,s)=>s===posts[c.dam].repeat(n),solve:(c,s)=>plans[c.dam].paths.get(s).slice(),
  task:'Stack all planks on the gold post. Move a top plank to a wider one or an empty post.',
  tip:'Start with the widest plank that needs moving. Stack all smaller ones on the spare post to clear its path.'}
}

function marshNursery(expert){
 const keys=marshInputs[2],n=expert?7:5;
 const win=(c,s)=>(s>>3)===0;
 function oldest(c,mask){return Math.min(...c.ages.filter((a,i)=>mask&(1<<i)))}
 function next(c,s,k){
  const at=s&7,mask=s>>3;
  if(k==='prev'||k==='next')return mask*8+(at+(k==='prev'?n-1:1))%n;
  if(k!=='open'||!(mask&(1<<at))||c.ages[at]!==oldest(c,mask))return null;
  return s^(8<<at)
 }
 const solve=marshRoute(keys,next,win);
 function make(r){
  const single=r(2),ages=range(n).map(i=>1+Math.floor((i+single)/2)),start=((1<<n)-1)*8+r(n);
  for(let t=0;t<48;t++){
   for(let j=n-1;j>0;j--){const k=r(j+1);[ages[j],ages[k]]=[ages[k],ages[j]]}
   const c={start,ages};
   if(solve(c,start).length<=(expert?16:10))return c
  }
  return {start,ages:range(n).map(i=>1+Math.floor(((i+n-start%8)%n)/2))}
 }
 function render(c,s){
  const at=s&7,mask=s>>3;
  const jars=c.ages.map((age,i)=>{
   const live=mask&(1<<i),lit=at===i;
   const firefly='<circle cx="26" cy="42" r="21" fill="#ffde572c"/><path d="M26 37Q2 14 12 40L26 42Q50 14 40 40L26 42" fill="#bcfff7"/><ellipse cx="26" cy="42" rx="7" ry="10" fill="#ffe370"/><circle cx="26" cy="34" r="6" fill="#714322"/><circle cx="26" cy="44" r="4" fill="#fffbb6"/>';
   return '<svg viewBox="0 0 52 106" role="img" aria-label="Jar '+(i+1)+(live?', brood '+age:', free')+(lit?', selected':'')+'">'+
    '<path d="M13 14H39V21Q49 24 49 32V68Q49 80 38 80H14Q3 80 3 68V32Q3 24 13 21Z" fill="'+(live?'#285468':'#102c41')+'" stroke="'+(lit?'#ffe477':'#8fcfdf')+'" stroke-width="3"/>'+
    '<path d="M9 36v20" stroke="#d7fbff88" stroke-width="4" stroke-linecap="round"/>'+
    (live?'<rect x="9" y="6" width="34" height="10" rx="3" fill="#eb986a" stroke="#ffdfac" stroke-width="2"/>'+firefly:'')+
    '<text x="26" y="74" text-anchor="middle" font-size="24" font-weight="900" fill="#fffcd7">'+(live?age:'✓')+'</text>'+
    (lit?'<path d="M26 85 13 100H39Z" fill="#ffe477"/>':'')+'</svg>'
  }).join('');
  const buttons=keys.map((k,i)=>slot(k,['←','Open','→'][i],'lm-hatch',['Select previous jar','Open selected jar','Select next jar'][i],next(c,s,k)===null)).join('');
  const released=c.ages.filter((v,j)=>!(mask&(1<<j))).length;
  return ['<div class="lm-nursery"><div class="lm-jars">'+jars+'</div><div class="lm-row">'+buttons+'</div></div>',
   mask?'Release brood '+oldest(c,mask)+' · '+released+' / '+n+' free':'All the fireflies are free!']
 }
 return {make,solve,win,next,render,
  task:'Move the gold pointer and open the oldest jars first. Start at 1. The ends wrap around.',
  tip:'Finish one number before the next. If two jars share a number, think where you want to land for the next brood.'}
}
const marshGames=[marshLilies(false),marshSluice(false),marshNursery(false)];
const expertMarshGames=[marshLilies(true),marshSluice(true),marshNursery(true)];
