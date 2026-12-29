'use strict';
const [rescueGames,expertRescueGames]=(()=>{
 const mix=(n,r)=>{
  const a=range(n);
  for(let i=n-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a
 };
 const fill=(color,d)=>'<path fill="'+color+'" d="'+d+'"/>';
 const sprite=body=>'<svg aria-hidden="true" shape-rendering="crispEdges" viewBox="0 0 32 32">'+body+'</svg>';
 const shadow=fill('#1b4c77','M3 23h26v4H3zm4 4h17v2H7z');
 const cliff=sprite(shadow+
  fill('#142b52','M2 17h3V9h5V6h5V3h7v4h4v8h3v10h-4v3H6v-3H2z')+
  fill('#235087','M4 18h3v-7h5V8h9v2h3v7h3v7H4z')+
  fill('#4770ae','M5 18h5v-6h6v6h-3v5H5zm14 2h4v-3h3v6h-7z')+
  fill('#8bcbea','M3 14h3V9h4V6h5V4h7v4h3v7h3v4h-5v-3h-5v-3h-4v3H9v3H3z')+
  fill('#efffff','M4 13h3V9h4V6h5V4h5v4h3v4h-5v-2h-7v3H9v2H4z'));
 const camp=sprite(shadow+
  fill('#23223f','M7 25h3V2h6v2h7v2h7v14h-9v-2h-6v7h4v3H7z')+
  fill('#c4efff','M11 3h2v22h-2zM8 25h10v2H8z')+
  fill('#ff9634','M14 6h8v2h6v10h-6v-2h-8z')+
  fill('#ffdf3b','M14 5h8v9h-8zm9 3h5v6h-5z')+
  fill('#ffffbb','M14 5h7v2h-7zM23 8h5v2h-5z'));
 const sled=sprite(shadow+
  fill('#081733','M1 10h6v4h8V7h7v4h3v4h4v4h2v4h-3v4h-4v2H2v-4h4v-3H3V12H1z')+
  fill('#d4f5ff','M3 26h22v-2h3v-2h2v3h-3v3H3zM3 11h3v4H5v-2H3z')+
  fill('#ce2440','M5 15h14v-3h4v4h4v3h2v2H5z')+
  fill('#ff6743','M6 15h13v-2h3v4h5v2H6z')+
  fill('#ffdc61','M6 15h5v3H6zm18 2h3v3h-3zM8 22h3v3H8zm11 0h3v3h-3z')+
  fill('#44dffa','M16 8h5v3h2v3h-7z')+
  fill('#edfcff','M16 8h4v2h-2v2h-2zM14 15h3v2h2v2h-2v2h-3v-2h-2v-2h2z'));
 const survivor=(top,shade,skin)=>sprite(shadow+
  fill('#0b1d40','M4 12h3V7h4V4h10v3h3v6h3v-3h4v9h-3v3h-5v6H8v-5H4v-4H2v-5h2z')+
  fill(shade,'M6 11h3V8h3V6h8v3h3v9h-3v2h-8v-2H6zM10 19h11v7H10zM4 15h3v5h3v2H6v-2H4zM22 16h5v-4h2v6h-2v2h-5z')+
  fill(top,'M6 12h3V8h3V6h7v2h-4v2h-3v2H9v5H6zM10 21h9v3h-9zM26 12h3v4h-3zM4 14h3v3H4z')+
  fill(skin,'M10 12h11v5h-2v2h-7v-2h-2z')+
  fill('#181632','M12 13h2v3h-2zm5 0h2v3h-2z')+
  fill('#f4ffff','M10 8h4v2h-4zM12 19h8v2h-8zM25 4h2v4h-2zM29 6h3v2h-3z'));
 const evac=[survivor('#ffcf5a','#df5930','#99583f'),survivor('#efafff','#8647be','#f4b47a')];
 const ice=sprite(fill('#e2ffff66','M4 11h3V8h4V5h7v2h-6v3H8v3H4zm15 14h5v-3h4v2h-3v3h-6z'));
 const dirNames=['up','right','down','left'];
 const arrow=d=>'<svg viewBox="0 0 32 32" aria-hidden="true"><g transform="rotate('+d*90+' 16 16)">'+
  fill('#aaf6ff','M16 2 30 17h-9v12H11V17H2z')+fill('#f3fffa','M16 2 30 17h-4L16 7 6 17H2z')+'</g></svg>';
 function rescue(hard){
  const n=hard?6:5,tiles=range(n*n),dirs=range(4),goal=[0,n-1,n*n-1,n*n-n];
  const adj=tiles.map(i=>[i-n,i%n===n-1?-1:i+1,i+n,i%n===0?-1:i-1]);
  const victory=(c,s)=>s.p===c.base&&s.b===3;
  function slide(c,s,d){
   let p=s.p,b=s.b;
   for(;;){
    const j=adj[p][d];
    if(!adj[j]||c.blocks.includes(j))break;
    p=j;
    if(p===c.tali)b|=1;
    if(p===c.wes)b|=2
   }
   return s.p===p?null:{p,b,from:s.p}
  }
  // A slide is a single move, even if both skiers are picked up along it.
  // Check the entire reachable graph when generating, including wrong turns.
  function route(c,s,verify=false){
   const key=t=>t.p*4+t.b;
   const q=[{state:s,path:[]}],prev=new Map([[key(s),[]]]);
   let result=null;
   for(const {state,path} of q){
    if(victory(c,state)){
     if(!verify)return path;
     result=path;continue
    }
    for(const d of dirs){
     const after=slide(c,state,d);
     if(after===null)continue;
     const id=key(after);
     if(!prev.has(id)){
      prev.set(id,[]);
      q.push({state:after,path:[...path,'s'+d]})
     }
     if(verify)prev.get(id).push(key(state))
    }
   }
   if(!result)return null;
   const safe=new Set([4*c.base+3]);
   for(const id of safe)for(const predecessor of prev.get(id))safe.add(predecessor);
   return safe.size===prev.size?result:null
  }
  function make(r){
   for(let j=0;j<96;j++){
    const side=r(4),base=goal[side],p=goal[side^2];
    const [tali,wes,...others]=mix(n*n,r).filter(i=>i!==p&&i!==base);
    const blocks=others.slice(0,(hard?6:3)+r(3));
    const c={base,tali,wes,blocks,start:{p,b:0,from:p}};
    const len=route(c,c.start,true)?.length;
    if(len>=(hard?7:4)&&len<=(hard?12:7))return c
   }
   return hard?{base:0,tali:16,wes:19,blocks:[18,20,14,21,26,11],start:{p:35,b:0,from:35}}:
    {base:20,tali:17,wes:24,blocks:[6,9,18,11],start:{p:4,b:0,from:4}}
  }
  return {
   task:'Collect Tali and Wes, then reach the flag. Only rocks and edges stop the sled.',
   tip:'Look along each row and column from Tali or Wes. Find a place to stop in line with them, then slide through.',
   make,
   win:victory,
   solve:(c,s)=>route(c,s),
   next:(c,s,k)=>typeof k==='string'&&/^s[0-3]$/.test(k)?slide(c,s,+k[1]):null,
   render(c,s){
    const cells=tiles.map(i=>{
     const rock=c.blocks.includes(i),flag=c.base===i;
     const who=(!(s.b&1)&&i===c.tali)?0:(!(s.b&2)&&i===c.wes)?1:-1;
     const label=rock?'Rock':flag?'Camp flag':who===0?'Tali':who===1?'Wes':'';
     const row=Math.floor(i/n),col=i%n,art=rock?cliff:flag?camp:who>=0?evac[who]:(i*3+4*row)%5===2?ice:'';
     const info=label?(label+', '+'ABCDEF'[col]+(row+1)):'';
     return '<span class="wr-cell'+(rock?' wr-rock':flag?' wr-camp':who>=0?' wr-help':'')+'" '+
      (info?'role="img" aria-label="'+info+'"':'aria-hidden="true"')+'>'+art+'</span>'
    });
    const x=s.p%n,y=Math.floor(s.p/n),dx=s.from%n-x,dy=Math.floor(s.from/n)-y;
    const rider='<span class="wr-rider" role="img" aria-label="Sled, '+'ABCDEF'[x]+(y+1)+'" style="--x:'+x+';--y:'+y+';--dx:'+dx+';--dy:'+dy+'">'+sled+'</span>';
    const keys=[3,0,2,1].map(d=>slot('s'+d,arrow(d),'wr-dir','Slide '+dirNames[d],!slide(c,s,d)));
    return ['<div class="wr"><div class="wr-ice" style="--cols:'+n+'">'+cells.join('')+rider+'</div><div class="wr-controls">'+keys.join('')+'</div></div>',
     victory(c,s)?'Everyone made it back to camp':['Tali and Wes need help','Tali safe · Find Wes','Wes safe · Find Tali','Both safe · Head to the flag'][s.b]]
   }
  }
 }
 // A recovered flight recorder frame, rendered on one 180 × 100 pixel grid.
 function recording(tint){
  const [sky,night,horizon,hull,shadow,lit]=[
   ['#1c2560','#42478c','#fe8e96','#fa6937','#ad3547','#ffb147'],
   ['#071e46','#185080','#54c6ca','#f3a434','#a74a38','#ffe187'],
   ['#302462','#5950a0','#e687c4','#25b3cc','#20628b','#85f1de']
  ][tint];
  const rect=(x,y,w,h,col)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+col+'"/>';
  const dark='#112248',snow='#dffcff',gold='#ffe682';
  const stars=range(58).map(i=>rect(i*73%180,(i*37+i*i)%45,1+i%2,1,i%3?snow:'#87d1ff')).join('');
  function pine(x,y,k){
   return '<g transform="translate('+x+' '+y+') scale('+k+')">'+
    fill('#122957','M0 0h2v4h2v3h2v2H4v2h3v4H5v2h4v4H2v5H0v-5h-7v-4h4v-2h-2v-4h3V9h-2V7h2V4h2z')+
    fill('#5896bd','M0 0h2v5h2v2H0v3h-4V7h2V4h2zM0 10h4v2H0v2h-5v-2h4zM-3 16h6v2h-6v2h-4v-2h4z')+
    fill(snow,'M0 1h2v4h-4V4h2zM-1 10h5v1h-5zM-3 16h5v1h-5z')+'</g>'
  }
  const aurora=range(90).map(i=>{
   const y=4*Math.sin(i/13)+6*Math.sin(i/7)+8;
   return '<g opacity="'+(.26+.09*Math.sin(i*2))+'">'+
    rect(i*2,-3,2,13+y,'#39cbce')+rect(i*2,y+7,2,6,'#58eac4')+rect(i*2,y+12,2,2,'#d3ffbd')+'</g>'
  }).join('');
  return '<g shape-rendering="crispEdges">'+
   rect(0,0,180,100,sky)+rect(0,17,180,55,night)+rect(0,31,180,31,horizon)+
   aurora+stars+
   fill('#fef3b6','M20 6h8v2h4v4h2v8h-2v3h-4v2h-8v-2h-4v-3h-2v-8h2V8h4z')+
   fill('#fff4d0','M0 35h10v-3h6v2h8v2h15v2H0zm134-4h9v-3h8v-2h11v3h18v4h-46z')+
   fill('#577fc0','M0 55 25 34l35 30 31-14 17 9 18-15 17 8 17-17 20 22v44H0z')+
   fill(snow,'M0 55 25 34l23 20-19-9 1 7-8-7-3 4-3-2zm133 7 27-27 20 22-18-13-4 7-2-4z')+
   fill('#3c609b','M0 68 13 60 27 72 70 53 88 63 102 58 124 73 146 60 179 51 180 100H0z')+
   fill('#7bb8e1','M0 69h27v4h10v3h20v4h17v2h39v-4h18v-3h14v-8h35v33H0z')+
   fill(snow,'M0 71h25v5h19v4h18v4h19v3h24v-4h22v-5h17v-3h17v-6h19v31H0z')+
   fill('#97d7ec','M0 82h35v3h18v3h21v3h45v-5h17v-3h44v17H0z')+
   fill('#377da9','M1 87h30v2H1zm72 6h33v2H73zm-12 4h46v2H61zm65-7h31v2h-31z')+
   // Rigging, propeller, swept fins and the shaded envelope.
   fill(dark,'M59 47h3v12h4v5h-3v-3h-4zm17 6h3v11h-3zm23-1h3v11h-3zm15-3h3v12h-3zm24-23V14h10v4h5v5h3v5h-4v5h8v4h-9v6h4v6h-4v6h-10v-6h-11V26zM160 23h3v10h-3zm0 15h3v8h-3z')+
   fill(hull,'M140 17h6v4h5v5h-8v-3h-3zm0 26h9v3h3v3h-4v3h-5v-5h-3z')+
   fill(gold,'M144 19h2v3h-2zm0 27h3v3h-3zm14-13h6v4h-6z')+
   fill(dark,'M21 33h4v-5h5v-5h8v-4h9v-3h15v-3h47v3h12v4h11v4h9v4h7v4h5v9h-5v3h-10v4h-9v3h-13v3h-13v3H60v-2H46v-3H35v-4h-6v-4h-5v-5h-3z')+
   fill(shadow,'M24 34h4v-5h5v-5h7v-3h9v-3h15v-3h43v3h13v4h11v4h9v4h6v4h4v5h-5v3h-8v4h-10v3h-14v3h-14v3H63v-2H48v-3H37v-4h-6v-4h-4v-5h-3z')+
   fill(hull,'M24 34h4v-5h5v-5h7v-3h9v-3h15v-3h43v3h13v4h11v4h9v4h6v4h4v4h-13v4h-17v3h-13v3H55v-2H42v-3H30v-3h-3v-3h-3z')+
   fill(lit,'M28 30h5v-6h7v-3h9v-3h15v-3h43v3h13v4h11v4h9v3h-17v-2H46v3H33v3h-5z')+
   fill('#fff4d0','M38 24h10v-3h14v-3h23v3H64v2H49v3H38z')+
   fill('#ffd87a','M25 34h121v4H25zM51 18h4v36h-4zm61 0h4v34h-4z')+
   fill(dark,'M53 18h2v36h-2zm61 0h2v34h-2zM69 26h21v3h3v14h-3v3H69v-3h-3V29h3z')+
   fill('#2b6684','M70 28h19v3h2v10h-2v3H70v-3h-2V31h2z')+
   fill(snow,'M79 29h4v11h-4zm-4 4h12v4H75z')+
   fill(dark,'M52 60h68v8h-4v5h-8v3H68v-3h-9v-4h-7zM87 76h2v5h-2zm-5 5h12v2H82z')+
   fill('#c06b44','M55 62h62v4h-5v5h-7v3H70v-3h-8v-4h-7z')+
   fill('#fec45a','M57 62h58v3H57z')+
   range(6).map(i=>rect(66+i*8,63,6,6,dark)+rect(67+i*8,64,4,4,i%2?gold:snow)).join('')+
   pine(5,56,1.8)+pine(18,70,1.2)+pine(34,78,1)+pine(44,84,.8)+pine(128,79,1.1)+pine(144,75,1.2)+pine(174,57,1.8)+
   fill(dark,'M153 95V69h3V56h3V45h2v11h3v13h3v26h-3V73h-8v22zm3-9h8v3h-8z')+
   fill('#f74a42','M157 44h6v6h-6zm-5 25h16v4h-16z')+fill(snow,'M158 45h3v2h-3z')+'</g>'
 }
 const scenes=range(3).map(recording);
 function box(hard){
  const n=hard?6:5,segment=180/n;
  const labels=hard?['moon','bow','crest','cabin','tail fin','radio tower']:['moon','bow','crest','tail fin','radio tower'];
  // Each adjacent swap fixes at most one inversion. Moving every out-of-order
  // strip left to its place therefore gives a shortest sequence.
  function solve(c,s){
   const order=s.slice(),path=[];
   for(let i=0;i<n;i++)for(let j=order.indexOf(i);j>i;j--){
    path.push('b'+(j-1));[order[j-1],order[j]]=[order[j],order[j-1]]
   }
   return path
  }
  return {
   task:'Restore the airship photo. Tap between two strips to swap them. A green light marks the right spot.',
   tip:'Find the moon at the far left and the radio tower at the far right. Line up the ship’s hull and the snow below it.',
   make(r){
    const tint=r(3);
    for(let j=0;j<40;j++){
     const start=mix(n,r),len=solve(null,start).length;
     if(len>=(hard?7:4)&&len<=(hard?12:7)&&start.filter((p,i)=>p===i).length<2)return {start,tint}
    }
    return {start:hard?[4,2,5,0,3,1]:[2,4,0,1,3],tint}
   },
   win:(c,s)=>s.every((p,i)=>p===i),solve,
   next(c,s,k){
    if(typeof k!=='string'||!/^b[0-4]$/.test(k))return null;
    const i=+k[1];if(i>=n-1)return null;
    const a=s.slice();[a[i],a[i+1]]=[a[i+1],a[i]];return a
   },
   render(c,s){
    const frame='<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs><g id="bb-image">'+scenes[c.tint]+'</g></defs></svg>';
    const view=s.map((p,i)=>'<span class="bb-cut'+(p===i?' bb-fit':'')+'" role="img" aria-label="Strip '+(i+1)+', '+labels[p]+(i===p?', aligned':'')+'">'+
     '<svg preserveAspectRatio="none" viewBox="'+p*segment+' 0 '+segment+' 100" aria-hidden="true" overflow="hidden"><use href="#bb-image"/></svg></span>');
    const exchange='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 11h24l-5-5m5 15H4l5 5" fill="none" stroke="#d8ffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const controls=range(n-1).map(i=>slot('b'+i,exchange,'bb-swap','Swap strips '+(i+1)+' and '+(i+2)));
    return ['<div class="bb" style="--cuts:'+n+'"><div class="bb-film">'+frame+view.join('')+'</div><div class="bb-controls">'+controls.join('')+'</div></div>',s.filter((p,i)=>p===i).length+' of '+n+' strips in place']
   }
  }
 }
 return [[rescue(false),box(false)],[rescue(true),box(true)]]
})();
