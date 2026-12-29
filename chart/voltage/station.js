'use strict';
const [stationGames,expertStationGames]=(()=>{
 function shuffle(a,rng){
  a=a.slice();
  for(let i=a.length-1;i>0;i--){
   const j=rng(i+1);[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 const svg=body=>'<svg viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges">'+body+'</svg>';
 const paint=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>';
 const bolt=svg(
  paint('#831f3d','M10 2h10L15 10h6L8 24l2-11H4z')+
  paint('#ffd34f','M11 2h8l-6 8h6L8 22l3-10H5z')+
  paint('#fff5be','M11 2h5l-6 8h3l-2 2H5z'));
 const safe=svg(paint('#208cbe','M3 13l3-3 4 4 9-10 3 3-12 13z')+paint('#8bfdf9','M3 12l3-3 4 4 9-10 3 3-12 12z'));
 const block=svg(paint('#080f24','M8 10V6h1V4h6v2h1v4h3v10H5V10z')+
  paint('#ffce6d','M8 10V6h1V4h6v2h1v4h-2V7h-1V6h-2v1h-1v3zM6 11h12v8H6z')+
  paint('#fff0a9','M6 11h12v2H6z')+paint('#482846','M10 13h4v2h-1v2h-2v-2h-1z'));
 // A relay reverses its own circuit once and sends a pulse in each direction.
 // Each tap is self-inverse. Search from a fully cut grid and keep just the
 // first returning button for each state. Insulators split both wires.
 const cache=new WeakMap();
 function cuts(c){
  if(cache.has(c))return cache.get(c);
  const first=new Int8Array(1<<c.masks.length).fill(-1);
  first[0]=-2;
  const queue=[0],keys=range(c.masks.length).filter(i=>c.masks[i]);
  for(const v of queue)for(const k of keys){
   const u=v^c.masks[k];
   if(first[u]===-1){first[u]=k;queue.push(u)}
  }
  cache.set(c,first);
  return first
 }
 function cutPath(c,[v]){
  const first=cuts(c),out=[];
  while(v){
   const i=first[v];
   if(i==null||i<0)return null;
   out.push('x'+i);
   v^=c.masks[i]
  }
  return out
 }
 const setBits=v=>v.toString(2).split('1').length-1;
 function breaker(expert){
  const count=expert?16:12,cells=range(count);
  return {
   task:expert?'Switch off every bolt. Each tap flips a row and column until a striped block.':
    'Switch off every bolt. Tap any switch to flip its whole row and column.',
   tip:expert?'Trace each wire to a striped block. A short wire can flip just a few switches near an edge.':
    'Tap each switch at most once. Two flips cancel, so your first tap may light up a safe switch.',
   make(rng){
    const blocks=expert?[shuffle([5,6,9,10],rng)[0],...shuffle([1,2,4,7,8,11,13,14],rng).slice(0,2)]:[];
    const masks=cells.map(i=>{
     if(blocks.includes(i))return 0;
     let mask=1<<i;
     for(const d of [-1,1,-4,4]){
      for(let j=i+d;j>=0&&j<count&&!blocks.includes(j);j+=d){
       if(Math.abs(d)===1&&(j>>2)!==(i>>2))break;
       mask|=1<<j
      }
     }
     return mask
    });
    const c={masks},n=expert?6+rng(2):3+rng(2);
    const keys=cells.filter(i=>masks[i]);
    const scramble=rng=>shuffle(keys,rng).slice(0,n).reduce((v,k)=>v^masks[k],0);
    for(let i=0;i<32;i++){
     const v=scramble(rng);
     if(setBits(v)>=4&&cutPath(c,[v]).length===n){c.start=[v];return c}
    }
    // Some groups of blocked wires produce several equally short answers.
    // Choose the closest reachable distance if the requested one is absent.
    const first=cuts(c);let best=0;
    for(let v=1;v<first.length;v++)if(first[v]>=0&&setBits(v)>=4){
     const d=cutPath(c,[v]).length;
     if(d>=best&&d<=n){best=d;c.start=[v]}
     if(d===n)break
    }
    return c
   },
   next(c,[v],k){
    if(typeof k!=='string'||!/^x([0-9]|1[0-5])$/.test(k)||!v)return null;
    const m=c.masks[+k.slice(1)];
    return m?[v^m]:null
   },
   win:(c,s)=>s[0]===0,
   solve:cutPath,
   render(c,[v]){
    const panel=cells.map(i=>{
     if(!c.masks[i])return '<div class="st-wall" role="img" aria-label="'+spot(i,4)+', insulator">'+block+'</div>';
     const on=(v>>i)&1,cls=on?'st-live':'st-safe';
     return slot('x'+i,on?bolt:safe,'st-switch '+cls,spot(i,4)+(on?', live':', safe')+', flip '+setBits(c.masks[i])+' switches')
    }).join('');
    const n=setBits(v);
    return ['<div class="st-panel"><div class="st-legend">'+bolt+' Live '+safe+' Safe '+(expert?block+' Block':'')+'</div><div class="st-cuts">'+panel+'</div></div>',
      n===0?'Grid isolated':n+(n===1?' live circuit':' live circuits')]
   }
  }
 }

 // Every transfer conserves the 16 units on the four turbines. Search
 // backwards because in Expert the opposing arrows move different amounts.
 const arrows=range(6);
 const code=s=>((s[0]*9+s[1])*9+s[2])*9+s[3];
 function send(c,s,i,back=false){
  const a=(i>>1)+(i&1),b=(i>>1)+1-(i&1),n=c.rates[i]*(back?-1:1);
  const next=s.slice();
  next[a]-=n;next[b]+=n;
  return next[a]<0||next[a]>8||next[b]<0||next[b]>8?null:next
 }
 function transfers(c){
  if(cache.has(c))return cache.get(c);
  const first=new Int8Array(9**4).fill(-1),states=[c.goal],steps=[0];
  first[code(c.goal)]=-2;
  for(let j=0;j<states.length;j++){
   for(const k of arrows){
    const before=send(c,states[j],k,true);
    if(!before||first[code(before)]!==-1)continue;
    states.push(before);
    steps.push(steps[j]+1);
    first[code(before)]=k
   }
  }
  const result={first,states,steps};cache.set(c,result);
  return result
 }
 const fan=svg(
  paint('#081124','M8 0h8v1h3v2h2v2h2v3h1v8h-1v3h-2v2h-2v2h-3v1H8v-1H5v-2H3v-2H1v-3H0V8h1V5h2V3h2V1h3z')+
  paint('#de8957','M8 1h8v1h3v2h2v2h1v3h1v6h-1v3h-2v2h-2v2h-3v1H9v-1H6v-2H4v-2H2v-3H1V9h1V6h2V4h2V2h2z')+
  paint('#ffe599','M8 1h8v1h3v2h-3V3H8v1H6V2h2zM2 6h2v3H2z')+
  paint('#0d1c39','M9 3h6v1h2v1h2v2h1v2h1v6h-1v2h-1v2h-2v1h-2v1H9v-1H7v-1H5v-2H4v-2H3V9h1V7h1V5h2V4h2z')+
  '<g class="st-rotor">'+range(4).map(i=>'<g transform="rotate('+(90*i)+' 12 12)">'+
   paint('currentColor','M10 10V7h1V6h2V5h3v1h1v2h-3v1h-1v2z')+
   paint('#fffde0','M13 5h3v1h-3zM11 6h2v1h-2z')+'</g>').join('')+'</g>'+
  paint('#f9b464','M10 10h4v4h-4z')+paint('#fff8d1','M10 10h3v2h-3z'));
 const arrow=svg(paint('currentColor','M2 10h12V4h2v2h2v2h2v2h2v4h-2v2h-2v2h-2v2h-2v-6H2z'));
 function power(expert){
  return {
   task:expert?'Match the gold targets. Arrows move different amounts each way. Capacity is 8.':
    'Send power between turbines to match the gold targets. Each arrow moves the amount shown.',
   tip:expert?'A transfer of 3 followed by 2 back moves just 1. Plan the end turbines first.':
    'Start with an outside turbine. Each set of arrows connects the two meters directly above it.',
   make(rng){
    const rates=shuffle(expert?[[1,2],[1,3],[2,3]]:[[1,1],[1,1],[2,2]],rng).flatMap(pair=>rng(2)?pair:pair.reverse());
    const goal=shuffle([[2,3,5,6],[1,4,5,6],[2,3,4,7],[1,3,5,7],[2,4,4,6]][rng(5)],rng);
    const c={goal,rates},min=expert?7:4,max=expert?10:7;
    const {states,steps}=transfers(c);
    const starts=states.filter((s,j)=>steps[j]>=min&&steps[j]<=max&&s.every((v,i)=>v!==goal[i]&&v>0&&v<8));
    c.start=starts[rng(starts.length)];
    return c
   },
   next(c,s,k){
    if(typeof k!=='string'||!/^p[0-5]$/.test(k)||code(c.goal)===code(s))return null;
    return send(c,s,+k[1])
   },
   win:(c,s)=>code(s)===code(c.goal),
   solve(c,s){
    const {first}=transfers(c),path=[];
    for(;;){
     const i=first[code(s)];
     if(i===-2)return path;
     if(i===-1)return null;
     path.push('p'+i);s=send(c,s,i)
    }
   },
   render(c,s){
    let ok=0;
    const turbines=s.map((n,i)=>{
     const target=c.goal[i],done=n===target;if(done)ok++;
     const bars=range(8).map(j=>'<i class="'+(j<n?'st-on ':'')+(j===target-1?'st-aim':'')+'"></i>').join('');
     return '<div role="img" aria-label="Turbine '+(i+1)+', '+n+' power, target '+target+'" class="st-meter'+(done?' st-ready':'')+(!n?' st-idle':'')+'">'+fan+
      '<div class="st-bars">'+bars+'</div><div>'+n+' <span>/</span> <b>'+target+'</b></div></div>'
    }).join('');
    const buttons=arrows.map(i=>{
     const toRight=i%2===0,n=c.rates[i],from=(i>>1)+1+(i&1),to=from+(toRight?1:-1);
     return slot('p'+i,toRight?n+arrow:arrow+n,'st-send'+(toRight?'':' st-left'),'Move '+n+' power from turbine '+from+' to '+to,!send(c,s,i))
    }).join('');
    return ['<div class="st-panel st-power"><div class="st-turbines">'+turbines+'</div><div class="st-flow">'+buttons+'</div></div>',
     ok+' of 4 turbines balanced']
   }
  }
 }
 return [[breaker(false),power(false)],[breaker(true),power(true)]]
})();
