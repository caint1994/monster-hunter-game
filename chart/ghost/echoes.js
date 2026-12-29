'use strict';
const [echoGames,expertEchoGames]=(()=>{
 const shuffle=(a,r)=>{
  const t=a.slice();
  for(let i=t.length-1;i>0;i--){const j=r(i+1);[t[i],t[j]]=[t[j],t[i]]}
  return t
 };
 const svg=(body,view='0 0 48 48')=>'<svg aria-hidden="true" viewBox="'+view+'">'+body+'</svg>';
 const shape=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>';
 const channels=['A','R','B'];
 const pulse=l=>svg((l==='A'?[3,6,14,9,3,5,13,7,3]:[4,8,10,8,4,8,10,8,4])
  .map((h,i)=>'<rect x="'+(1+i*4)+'" y="'+(8-h/2)+'" width="2.5" height="'+h+'" rx="1" fill="currentColor"/>').join(''),'0 0 36 16');
 const radio=svg('<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="10" r="2"/><path d="M10 21l2-9 2 9m-5-4h6M5 3a10 10 0 000 14M19 3a10 10 0 010 14M8 6a6 6 0 000 8M16 6a6 6 0 010 8"/></g>','0 0 24 24');
 function voices(expert){
  const height=expert?4:3,goal=['A'.repeat(height),'','B'.repeat(height)],indices=[0,1,2];
  const route=new Map(),levels=[];
  function transfer(s,i,j){
   if(i===j||!s[i].length||s[j].length>=height)return null;
   const t=s.slice();
   t[j]+=s[i].slice(-1);t[i]=s[i].slice(0,-1);
   return t
  }
  // Since every transfer can be undone, a reverse breadth-first search
  // gives exact answers even after a player takes a longer route.
  function build(){
   if(route.size)return;
   const q=[{s:goal,path:[]}];
   route.set(goal.join('.'),[]);
   for(const {s,path} of q){
    if(s[0].includes('B')&&s[2].includes('A')&&s[1].length<height&&s[0].length>=2&&s[2].length>=2)
     (levels[path.length]??=[]).push(s);
    for(const i of indices)for(const j of indices){
     const t=transfer(s,i,j);
     if(!t||route.has(t.join('.')))continue;
     const moves=['v'+j+i,...path];route.set(t.join('.'),moves);q.push({s:t,path:moves})
    }
   }
  }
  return {
   task:'Sort A and B into their own stacks. The buttons below each stack send its top pulse. Use R for spare space.',
   tip:'Build each stack from the bottom. Move any pulse covering a wrong letter to the relay or a free slot.',
   make(r){
    build();
    const level=levels[expert?8+r(3):4+r(3)];
    return {start:level[r(level.length)].slice(),order:shuffle(indices,r)}
   },
   next(c,s,k){return typeof k==='string'&&/^v[012][012]$/.test(k)?transfer(s,+k[1],+k[2]):null},
   win(c,s){return s[0]===goal[0]&&s[2]===goal[2]},
   solve(c,s){build();return route.get(s.join('.'))?.slice()??null},
   render(c,s){
    let good=0;
    const stacks=c.order.map(i=>{
     const tag=channels[i],stack=s[i],name=tag==='R'?'Relay':'Channel '+tag;
     const bits=range(height).reverse().map(j=>{
      const l=stack[j];
      if(l===tag)good++;
      if(!l)return '<span class="tv-empty" aria-hidden="true"></span>';
      return '<span class="tv-piece tv-'+l+(j===stack.length-1?' tv-top':'')+'"><b>'+l+'</b>'+pulse(l)+'</span>'
     }).join('');
     const buttons=c.order.filter(j=>i!==j).map(j=>
      slot('v'+i+j,'<small>to</small> '+channels[j],'tv-send tv-'+channels[j],
       'Send '+(stack.slice(-1)||'pulse')+' from '+name+' to '+(j===1?'relay':channels[j]),!transfer(s,i,j))).join('');
     return '<section aria-label="'+name+'" class="tv-stack tv-'+tag+'"><div class="tv-name">'+radio+
      '<strong>'+tag+'</strong>'+(i===1?'<small>Relay</small>':'')+'</div><div class="tv-pulses">'+bits+
      '</div><div class="tv-controls">'+buttons+'</div></section>'
    }).join('');
    return ['<div class="tv-console" style="--tv-h:'+height+'">'+stacks+'</div>',good+' of '+2*height+' pulses in the right stack']
   }
  }
 }
 const mirror=(up,hot)=>'<g transform="rotate('+(up?-45:45)+' 24 24)">'+
  shape('M3 19h42v10H3z','#08112d')+shape('M5 20h38v8H5z',hot?'#449bec':'#427ab5')+
  shape('M5 20h38v4H5z',hot?'#ccffff':'#b7ddff')+shape('M5 20h5v8H5zM38 20h5v8h-5z','#ffbd67')+
  shape('M5 20h5v3H5zM38 20h5v3h-5zM16 20h5v4h-5z','#fffad9')+'</g>';
 const source=dir=>'<g transform="rotate('+dir*90+' 24 24)">'+
  shape('M5 6h21v4h6v5h5v18h-5v5h-6v4H5z','#0b1736')+
  shape('M7 8h17v5H7zM7 35h17v5H7zM11 13h5v22h-5z','#6289c0')+
  shape('M7 8h17v2H7zM7 35h17v2H7zM24 13h6v22h-6z','#bfddff')+
  shape('M18 10L39 24 18 38Z','#032535')+shape('M20 15l15 9-15 9z','#6bfffd')+
  shape('M24 20l7 4-7 4z','#fff')+'</g>';
 const gem=lit=>'<g class="'+(lit?'ec-shine':'')+'">'+
  shape('M24 2 41 20 24 46 7 20Z','#121936')+
  shape('M24 5 38 20 24 42 10 20Z',lit?'#65fce2':'#ffb32d')+
  shape('M24 5 19 19 10 20Z',lit?'#d7ffff':'#fff4b4')+
  shape('M24 5 30 20 19 19Z',lit?'#9dfafa':'#ffe988')+
  shape('M10 20 19 19 24 42Z',lit?'#64d3ed':'#e17b35')+
  shape('M30 20 38 20 24 42Z',lit?'#15beac':'#a34c40')+
  (lit?'<path d="m16 23 6 6 11-13" fill="none" stroke="#00476a" stroke-width="3.5" stroke-linejoin="round"/>':'')+'</g>';
 const rock=shape('M3 34l4-12 9-3 5-10 10-3 10 13 4 17-7 6H8z','#091830')+
  shape('M6 33l4-9 8-3L23 11l7-2 9 12 3 14-5 4H10z','#34507a')+
  shape('M10 24l8-3 5-10 7-2 9 12-10-4-8 9-8-1-7 8z','#8eaace')+
  shape('M23 11l7-2 9 12-11-8-8 5zM10 24l8-3-5 4-7 8z','#d6eaff');
 const letters='ABCDEF';
 const popcount=n=>{let count=0;while(n){count++;n&=n-1}return count};
 function mirrors(expert){
  const w=expert?6:5,h=expert?5:4,tiles=range(w*h),count=expert?3:2;
  const adj=tiles.map(i=>[i%w===w-1?-1:i+1,i>=w*(h-1)?-1:i+w,i%w?i-1:-1,i<w?-1:i-w]);
  const spotName=i=>letters[i%w]+(1+Math.floor(i/w));
  // The bit at each mirror chooses one of the two diagonals. Trace to
  // the map edge, including paths that cross an earlier segment.
  function ray(c,s,draw){
   let d=c.dir,i=c.source,lit=0;
   if(draw)draw[i]=1<<d;
   for(let step=0;step<w*h*4;step++){
    i=adj[i][d];if(i<0||c.map[i]===-2||i===c.source)break;
    if(draw)draw[i]|=1<<(d^2);
    const k=c.map[i];
    if(k>=0)d^=s>>k&1?3:1;
    else if(k< -2)lit|=1<<(-k-3);
    if(draw)draw[i]|=1<<d;
    if(lit===(1<<count)-1)break
   }
   return lit
  }
  const win=(c,s)=>ray(c,s)===(1<<count)-1;
  const answers=new WeakMap();
  function solve(c,s){
   let goals=answers.get(c);
   if(!goals){
    goals=[];
    for(let a=0;a<1<<c.mirrors.length;a++)if(win(c,a))goals.push(a);
    answers.set(c,goals)
   }
   if(!goals.length)return null;
   let diff=goals[0]^s,size=popcount(diff);
   for(const a of goals){const n=popcount(a^s);if(n<size){diff=a^s;size=n}}
   // Offer the first wrong prism the player will see on the correct path.
   const route=[];
   let dir=c.dir,i=c.source;
   for(let step=0;step<w*h*4&&diff;step++){
    i=adj[i][dir];if(i<0)break;
    const k=c.map[i];
    if(k>=0){
     if(diff>>k&1){route.push('e'+i);diff^=1<<k;s^=1<<k}
     dir^=s>>k&1?3:1
    }
   }
   return route
  }
  // Lay out a self-avoiding beam first, then hide it among a few
  // unused reflectors. Test the actual optimum, including shortcuts.
  function make(r){
   let best=null,bestSize=-1;
   const target=expert?5+r(3):3+r(2);
   for(let attempt=0;attempt<20;attempt++){
    const dir=2*r(2),source=r(h)*w+(dir?w-1:0);
    const bends=target+1+r(2),trail=[source],turns=[],clear=[];
    function grow(d){
     const i=adj[trail[trail.length-1]][d];
     if(i<0||trail.includes(i))return false;
     trail.push(i);
     if(turns.length===bends&&clear.length>=count-1)return true;
     for(const out of shuffle([d,d^1,d^3],r)){
      if(out===d)clear.push(i);
      else if(turns.length<bends)turns.push([i,out===(d^3)]);
      else continue;
      if(grow(out))return true;
      if(out===d)clear.pop();else turns.pop()
     }
     trail.pop();return false
    }
    if(!grow(dir))continue;
    const gems=[...shuffle(clear,r).slice(0,count-1),trail[trail.length-1]];
    const other=shuffle(tiles.filter(i=>!trail.includes(i)),r);
    const mirrors=[...turns.map(t=>t[0]),...other.splice(0,2+r(2))];
    const map=tiles.map(()=>-1);
    for(const i of other.slice(0,2+r(2)))map[i]=-2;
    mirrors.forEach((i,j)=>map[i]=j);
    gems.forEach((i,j)=>map[i]=-3-j);
    let start=0;
    mirrors.forEach((_,j)=>{if(turns[j]?turns[j][1]:r(2))start|=1<<j});
    for(const j of shuffle(range(turns.length),r).slice(0,target))start^=1<<j;
    const c={source,dir,map,mirrors,start};
    const size=solve(c,start)?.length;
    if(size===target)return c;
    if(size>bestSize){best=c;bestSize=size}
   }
   if(bestSize>=(expert?5:3))return best;
   // Fixed fallback for degenerate RNGs.
   // A snake with gems on the straights.
   const map=tiles.map(()=>-1),mirrors=expert?[1,13,14,8,10,22,21,27]:[1,11,13,3,4];
   const targets=expert?[7,9,26]:[6,14];
   mirrors.forEach((i,j)=>map[i]=j);targets.forEach((i,j)=>map[i]=-3-j);
   return {source:0,dir:0,map,mirrors,start:expert?0b01010001:0b11011}
  }
  return {
   task:'Tap mirrors to guide the blue beam through '+(expert?'all three':'both')+' gold crystals in one path.',
   tip:'A mirror turns the beam at a right angle. Crystals let it pass straight through. Work back from the farthest crystal.',
   make,next(c,s,k){
    if(typeof k!=='string'||!/^e(?:[0-9]|[12][0-9])$/.test(k))return null;
    const m=c.map[+k.slice(1)];
    return m>=0?s^1<<m:null
   },win,solve,
   render(c,s){
    const path=tiles.map(()=>0),lit=popcount(ray(c,s,path));
    const grid=tiles.map(i=>{
     const code=c.map[i],hot=path[i]!==0,src=i===c.source;
     const d=['M24 24H48','M24 24V48','M24 24H0','M24 24V0'].filter((_,j)=>path[i]>>j&1).join('');
     const beam=hot?'<g fill="none" stroke-linecap="square"><path d="'+d+'" stroke="#1fcfff" stroke-width="7" opacity=".5"/><path d="'+d+'" stroke="#87ffff" stroke-width="3.3"/><path d="'+d+'" stroke="#fff" stroke-width="1.2"/></g>':'';
     const cls='ec-tile'+(hot?' ec-lit':'');
     if(code>=0){
      const up=s>>code&1;
      return slot('e'+i,svg(beam+mirror(up,hot)),cls+' ec-mirror',spotName(i)+', '+(hot?'lit ':'')+'mirror, '+(up?'rising':'falling')+' diagonal, turn')
     }
     const art=src?source(c.dir):code===-2?rock:code< -2?gem(hot):'';
     const name=src?'beam source':code===-2?'rock':code< -2?(hot?'lit':'unlit')+' crystal':'';
     return '<div class="'+cls+'" '+(name?'role="img" aria-label="'+spotName(i)+', '+name+'"':'aria-hidden="true"')+'>'+svg(beam+art)+'</div>'
    }).join('');
    return ['<div class="ec-grid" style="--ec-w:'+w+';--ec-h:'+h+'">'+grid+'</div>',lit+' of '+count+' crystals lit']
   }
  }
 }
 return [[voices(false),mirrors(false)],[voices(true),mirrors(true)]]
})();
