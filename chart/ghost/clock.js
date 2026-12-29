'use strict';
const [lockGame,expertLockGame,clockGame,expertClockGame]=(()=>{
 const names=['sun','moon','fir','crystal'];
 const glyph=[
  '<path fill="#fd973b" d="M9 0h4v4H9zM9 18h4v4H9zM0 9h4v4H0zM18 9h4v4h-4zM3 3h3v3H3zM16 3h3v3h-3zM3 16h3v3H3zM16 16h3v3h-3zM7 5h8v2h2v8h-2v2H7v-2H5V7h2z"/><path fill="#ffe984" d="M9 0h3v3H9zM1 9h3v3H1zM7 5h8v2h2v5h-2v2H7v-2H5V7h2z"/><path fill="#fffad0" d="M8 7h4v2H9v2H7V8h1z"/>',
  '<path fill="#aa90ff" d="M8 1h6v2h-3v3H9v6h2v2h6v-2h3v-2h1v5h-2v3h-3v2H7v-2H4v-3H2V7h2V4h4z"/><path fill="#dfcfff" d="M8 1h5v2h-3v3H8v7h2v2h8v2H7v-2H4V7h1V4h3z"/><path fill="#fff9eb" d="M6 5h2v3H6zM4 8h2v4H4zM16 3h3v3h-3z"/>',
  '<path fill="#26ab94" d="M9 0h4v3h2v3h2v2h-2v2h3v3h-2v2h4v3H2v-3h4v-2H4v-3h3V8H5V6h2V3h2z"/><path fill="#83ffc8" d="M9 0h4v3h2v2H9v2H6V5h1V3h2zM7 8h8v2H9v2H4v-2h3zM6 13h10v2H8v2H2v-2h4z"/><path fill="#ffe1a3" d="M9 18h4v4H9z"/>',
  '<path fill="#58aaff" d="M9 0h4v3h3v3h3v3h2v4h-2v3h-3v3h-3v3H9v-3H6v-3H3v-3H1V9h2V6h3V3h3z"/><path fill="#84f1ff" d="M9 0h4v3h3v3h3v3h2v2H1V9h2V6h3V3h3zM7 11h6v6h-2v4H9v-4H7z"/><path fill="#edffff" d="M9 1h3v3H9v3H6v3H3V7h3V4h3z"/>'
 ];
 const stamp=i=>'<svg class="bc-sigil" viewBox="0 0 22 22" shape-rendering="crispEdges" aria-label="'+names[i]+'" role="img">'+glyph[i]+'</svg>';
 const pair=(a,i,j,minus)=>minus?a[i]-a[j]:a[i]+a[j];
 const lock=hard=>{
  const n=hard?4:3;
  function make(r){
   // The first three pair sums determine the first three digits uniquely.
   // The expert's fourth clue is the difference of two different wheels.
   const order=range(n),symbols=range(4);
   for(const a of [order,symbols])for(let i=a.length-1;i>0;i--){
    const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]
   }
   const goal=order.map(()=>r(10)),[a,b,c,d]=order;
   const clues=[[a,b,false],[b,c,false],[c,a,false]];
   if(hard)clues.splice(1,0,goal[d]>=goal[b]?[d,b,true]:[b,d,true]);
   const turns=n+(hard?2+r(6):1+r(4));
   const amounts=range(n).map(()=>1);
   for(let i=n;i<turns;i++){
    const options=order.filter(j=>amounts[j]<4);
    amounts[options[r(options.length)]]++
   }
   const start=goal.map((v,i)=>(v+(r(2)?1:-1)*amounts[i]+10)%10);
   return {symbols:symbols.slice(0,n),clues,goal,start}
  }
  function next(c,s,k){
   if(typeof k!=='string'||!/^b[pm][0-3]$/.test(k)||+k[2]>=n)return null;
   const a=s.slice(),i=+k[2];
   a[i]=(a[i]+(k[1]==='p'?1:9))%10;
   return a
  }
  // Every action changes just one wheel. Its circular distance is a tight bound.
  function solve(c,s){
   return s.flatMap((v,i)=>{
    const d=(c.goal[i]-v+10)%10;
    return Array(Math.min(d,10-d)).fill((d<=5?'bp':'bm')+i)
   })
  }
  function render(c,s){
   let ok=0;
   const clues=c.clues.map(([a,b,minus])=>{
    const target=pair(c.goal,a,b,minus),match=pair(s,a,b,minus)===target;
    if(match)ok++;
    return '<div class="bc-test'+(match?' bc-pass':'')+'">'+stamp(c.symbols[a])+(minus?'−':'+')+stamp(c.symbols[b])+'<span>=</span><strong>'+target+'</strong><span class="bc-lamp">'+(match?'✓':'')+'</span></div>'
   });
   if(!hard)clues.push('<div class="bc-total">'+ok+' / 3 matched</div>');
   const drums=s.map((v,i)=>{
    const name=names[c.symbols[i]];
    return '<div class="bc-drum">'+slot('bp'+i,'+','bc-more','Increase '+name+' from '+v)+
     '<div class="bc-window">'+stamp(c.symbols[i])+'<b>'+v+'</b></div>'+
     slot('bm'+i,'−','bc-less','Decrease '+name+' from '+v)+'</div>'
   }).join('');
   return ['<div class="bc-case"><div class="bc-eqs">'+clues.join('')+'</div><div class="bc-drums">'+drums+'</div></div>',
    hard?ok+' / 4 matched · Wheels wrap from 9 to 0':'Wheels wrap from 9 to 0']
  }
  return {make,next,solve,render,win:(c,s)=>s.every((d,i)=>d===c.goal[i]),
   task:hard?'Turn the wheels to satisfy all four clues. Watch the minus sign.':'Each symbol stands for a digit. Turn the wheels to make all three sums true.',
   tip:'Add the three sums. Each symbol in them appears twice, so halve the total. Subtract any sum to find the missing digit.'+(hard?' Use the difference for the last wheel.':'')}
 };
 const lever=['t0','t1','t2'];
 const turn=v=>(v<0?'−':'+')+Math.abs(v);
 const lit=['Sun','Moon'];
 const size=97;
 // Search backwards from both winning phases, so a player can always recover.
 const maps=new WeakMap();
 function route(c){
  if(maps.has(c))return maps.get(c);
  const data=Array(c.gears.length*size),queue=[];
  for(let i=0;i<c.gears.length;i++){
   const win=72+i*size;data[win]=[];queue.push(win)
  }
  for(let i=0;i<queue.length;i++){
   const at=queue[i],p=c.gears.length===1?0:1-Math.floor(at/size);
   c.gears[p].forEach((val,k)=>{
    const h=at%size-val,key=h+p*size;
    if(h<0||h>=size||data[key]!==undefined)return;
    data[key]=[lever[k],...data[at]];queue.push(key)
   })
  }
  const table={data,safe:queue.length===data.length};maps.set(c,table);return table
 }
 const dial=h=>{
  const angle=x=>x*270/96-135;
  const arc=(v,stroke,width)=>'<circle cx="100" cy="100" r="79" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" pathLength="128" stroke-dasharray="'+v+' 129" transform="rotate(135 100 100)"/>';
  const ticks=range(49).map(i=>'<path transform="rotate('+angle(i*2)+' 100 100)" d="M100 12v'+(i%12===0?14:i%3===0?10:6)+'" stroke="'+(i===36?'#ffbf72':i%3===0?'#d1faff':'#6799bf')+'" stroke-width="'+(i%12===0?3:1.5)+'"/>').join('');
  const text=(x,y,color,value,sz)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="'+sz+'" font-weight="850">'+value+'</text>';
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Beacon set to '+h+' hours. Goal 72 hours.">'+
   '<circle cx="100" cy="100" r="97" fill="#102842" stroke="#071525" stroke-width="5"/><circle cx="100" cy="100" r="93" fill="#0a1c34" stroke="#85c5dd" stroke-width="3"/>'+
   arc(96,'#1d415d',11)+arc(h,h>72?'#fca075':'#4de6da',8)+ticks+
   text(55,148,'#dbf8ff',0,15)+text(42,81,'#dbf8ff',24,15)+text(100,46,'#dbf8ff',48,15)+text(157,81,'#ffcb7c',72,16)+text(145,148,'#dbf8ff',96,15)+
   '<g transform="rotate('+angle(h)+' 100 100)"><path fill="#ffe99b" stroke="#432b3f" stroke-width="2" d="M100 5l8 19-8 6-8-6Z"/></g>'+
   '<rect x="46" y="87" width="108" height="42" rx="7" fill="#071327" stroke="#325577"/>'+
   text(100,118,'#bafff3',h+' h',32)+text(100,166,'#ffd68b','72 h',21)+
   '<path d="M94 76v-9h12v9m-9-9v-5a3 3 0 0 1 6 0v5" stroke="#f26561" stroke-width="3" fill="#a62b53"/><path d="M91 77h18M99 64v4" stroke="#ffefaf" stroke-width="3"/>'+
   '</svg>'
 };
 function clock(hard){
  function make(r){
   for(let attempt=0;attempt<18;attempt++){
    const gears=[[hard?12+r(6):14+r(10),3+r(6),-2-r(8)]];
    if(hard){
     gears.push([9+r(6),3+r(6),-2-r(8)]);
     if(gears[0].some((v,i)=>v===gears[1][i]))continue
    }
    const c={gears},table=route(c);
    if(!table.safe)continue;
    const good=range(13).map(i=>i+2).filter(h=>{
     const path=table.data[h];
     return path.length>=(hard?6:4)&&path.length<=(hard?11:7)&&new Set(path).size>=(hard?3:2)
    });
    if(good.length){c.start=good[r(good.length)];return c}
   }
   return hard?{gears:[[16,5,-7],[11,6,-4]],start:5}:{gears:[[19,4,-9]],start:6}
  }
  function next(c,s,k){
   const i=lever.indexOf(k),p=Math.floor(s/size);
   if(i<0)return null;
   const t=s%size+c.gears[p][i];
   return t<0||t>=size?null:t+(hard?1-p:0)*size
  }
  function render(c,s){
   const h=s%size,p=Math.floor(s/size),status=h===72?'Flare ready':Math.abs(72-h)+' h '+(h>72?'past target':'to go');
   const buttons=c.gears[p].map((v,i)=>{
    const shadow=hard?'<span class="bt-next">'+stamp(1-p)+turn(c.gears[1-p][i])+'</span>':'';
    const text=(hard?lit[p]+' gear, ':'')+(v>0?'Add ':'Subtract ')+Math.abs(v)+' hours'+(hard?'. Next gear '+turn(c.gears[1-p][i]):'');
    return slot(lever[i],'<span class="bt-active">'+(hard?stamp(p):'')+turn(v)+' h</span>'+shadow,'bt-key',text,next(c,s,lever[i])==null)
   }).join('');
   return ['<div class="bt-case"><div class="bt-clock">'+dial(h)+'</div><div class="bt-levers">'+buttons+'</div></div>',
    status+' · '+(hard?lit[1-p]+' gears next':'Range 0–96 h')]
  }
  return {make,next,win:(c,s)=>s%size===72,solve:(c,s)=>route(c).data[s]?.slice()??null,render,
   task:hard?'Set the flare to 72 h. Each tap switches all gears between sun and moon.':'Set the flare to 72 h. Wind past the target and back if you need to.',
   tip:hard?'The small numbers show your next turn. Add a sun move and a moon move together to plan in pairs.':'Try adding the biggest jump several times. A backward turn can land you closer than a small jump.'}
 }
 return [lock(false),lock(true),clock(false),clock(true)]
})();
