'use strict';
const shoalInputs=[
 ['turn0','turn1','turn2'],
 ['left','in','right'],
 ['small','middle','large']
];
const shoalInk={S:'#76f3dd',M:'#ffd780',L:'#ffa2c7',X:'#b9adff'};
const shoalNote={S:'small',M:'middle',L:'large',X:'star'};
const shoalStar='<path d="M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3Z"/>';
const shoalTurn='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M31 12A14 14 0 1 0 34 21M31 4V13H22" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function shoalChimes(expert){
 const call=expert?'MSLX':'MSL',n=call.length,goal=call+call,keys=shoalInputs[0].slice(0,n-1);
 // A wheel turns its four corners together. The next neighbouring
 // wheel shares two of those corners. Four turns undo any one wheel.
 function step(s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  const a=Array.from(s);
  [a[i],a[i+1],a[i+n+1],a[i+n]]=[a[i+n],a[i],a[i+1],a[i+n+1]];
  return a.join('')
 }
 const {starts,paths}=lotusPaths({origin:goal,goal,keys,step,min:expert?5:3,max:expert?16:10});
 function bell(v,i){
  const y=v==='S'?13:v==='M'?9:5,scale={S:.8,M:.9,L:1,X:.93}[v];
  const mark=v==='X'?'<g transform="translate(0 30)">'+shoalStar+'</g>':'<text y="38" font-weight="900" font-size="25" text-anchor="middle">'+v+'</text>';
  return '<svg viewBox="0 0 72 70" role="img" aria-label="'+shoalNote[v]+' bell, '+(goal[i]===v?'in place':'misplaced')+'">'+
   '<path d="M2 3H70M36 3V18" stroke="#d99068" stroke-width="5" stroke-linecap="round"/><path d="M2 2H70" stroke="#ffdd96" stroke-width="2"/>'+
   '<g transform="translate(36 '+y+') scale('+scale+')"><circle cy="6" r="5" stroke="#fff2ba" stroke-width="3" fill="none"/>'+
   '<circle cy="53" r="7" fill="#ffad68" stroke="#582c4a" stroke-width="3"/>'+
   '<path d="M-26 48Q-20 42-20 28C-20 0 20 0 20 28Q20 42 26 48Z" fill="'+shoalInk[v]+'" stroke="#261e47" stroke-width="3"/>'+
   '<path d="M-15 26Q-15 17-6 14" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/>'+
   '<rect x="-27" y="44" width="54" height="8" rx="4" fill="'+shoalInk[v]+'" stroke="#33244f" stroke-width="2"/>'+
   '<g fill="#261e47">'+mark+'</g></g>'+
   (goal[i]===v?'<path d="M54 12l5 5 8-9" fill="none" stroke="#87ffe0" stroke-width="4" stroke-linecap="round"/>':'')+'</svg>'
 }
 function render(c,s){
  const row=i=>'<div class="sh-row">'+Array.from(s.slice(i,i+n),(v,j)=>bell(v,i+j)).join('')+'</div>';
  const wheels=keys.map((k,i)=>slot(k,shoalTurn,'sh-wheel','Turn columns '+(i+1)+' and '+(i+2)+' clockwise')).join('');
  return ['<div class="sh-frame sh-arch" style="--bells:'+n+'">'+row(0)+'<div class="sh-wheels">'+wheels+'</div>'+row(n)+'</div>',
   'Each row · M  S  L'+(expert?'  ✦':'')+'   ·   '+Array.from(s).filter((v,i)=>v===goal[i]).length+' / '+goal.length+' in place']
 }
 return {make:r=>({start:starts[r(starts.length)]}),win:(c,s)=>s===goal,
  next:(c,s,k)=>step(s,k),solve:(c,s)=>paths.get(s).slice(),render,
  task:'Each wheel turns four bells clockwise. Set both rows to M, S, L'+(expert?', then the star.':'.'),
  tip:'One turn sends the lower left bell to the top left. Three clockwise turns work like one turn the other way.'}
}

function shoalDial(expert){
 const n=expert?10:8,rings=expert?4:3,outer=(rings-1)*n,keys=shoalInputs[1];
 const dial=range(n),radius=i=>28+62*i/(rings-1);
 const turn=i=>'rotate('+(360*i/n)+')';
 function next(c,s,k){
  const ring=Math.floor(s/n),tick=s%n;
  if(k==='in')return ring&&c.bridges[ring-1].includes(tick)?s-n:null;
  if(k!=='left'&&k!=='right')return null;
  return ring*n+(tick+(k==='left'?n-1:1))%n
 }
 function make(r){
  // The inner ring has a single midnight star. Each other ring has
  // two ways in, separated by at least one unbroken stretch of rail.
  const bridges=range(rings-1).map(()=>{
   const a=r(n),b=(a+2+r(n-3))%n;
   return [Math.min(a,b),Math.max(a,b)]
  });
  const {paths,starts}=lotusPaths({origin:outer,goal:0,keys,step:(s,k)=>next({bridges},s,k),min:expert?5:3,max:expert?16:10});
  const choices=starts.filter(v=>v>=outer);
  return {start:choices[r(choices.length)],bridges,paths}
 }
 function render(c,s){
  const tick=s%n,ring=Math.floor(s/n),open=next(c,s,'in')!==null;
  const face='<circle r="102" fill="#13274d" stroke="#cc9387" stroke-width="3"/><circle r="98" stroke="#ffdfa0" stroke-width="2" fill="#101b3b"/>'+
   range(rings).map(i=>{
    const d=radius(i);
    return '<circle r="'+d+'" fill="none" stroke="'+(ring===i?'#8bddee':'#556aa6')+'" stroke-width="4"/>'+
     dial.map(j=>'<circle transform="'+turn(j)+'" cy="'+(-d)+'" r="4" fill="#accdf5"/>').join('')
   }).join('')+
   c.bridges.map((ticks,i)=>ticks.map(j=>{
    const lo=radius(i),hi=radius(i+1);
    return '<g transform="'+turn(j)+'" fill="#ffe083"><path d="M0-'+hi+'V-'+lo+'" stroke="#ffb155" stroke-width="6"/>'+
     '<circle cy="-'+hi+'" r="6"/><circle cy="-'+lo+'" r="6"/></g>'
   }).join('')).join('')+
   '<g transform="translate(0 -28)" fill="#fff1a5" stroke="#502e53" stroke-width="3" paint-order="stroke">'+shoalStar+'</g>'+
   '<path d="M5-12A13 13 0 1 0 13 4Q-3 6 5-12" fill="#ffe69c"/>'+
   '<g transform="'+turn(tick)+' translate(0 -'+radius(ring)+')"><circle r="12" fill="#43eeed" opacity=".34"/><circle r="8" fill="#1c1641" stroke="#6afff0" stroke-width="4"/></g>';
  const label='Ring '+(ring+1)+', position '+(tick+1)+' of '+n+'. Star on ring 1 at position 1. '+
   c.bridges.map((pair,i)=>'Ring '+(i+2)+' inward at '+(pair[0]+1)+' or '+(pair[1]+1)+'.').join(' ');
  const controls=keys.map((k,i)=>slot(k,[shoalTurn,'Cross',shoalTurn][i],'sh-dial-key',
   ['Turn anticlockwise','Cross bridge to inner ring','Turn clockwise'][i],k==='in'&&!open)).join('');
  return ['<div class="sh-frame sh-dial"><svg viewBox="-106 -106 212 212" role="img" aria-label="'+label+'">'+face+'</svg><div>'+controls+'</div></div>',
   'Ring '+(ring+1)+' · '+(open?'Cross or keep turning':ring?'Find a gold bridge':'Turn to midnight')]
 }
 return {make,next,render,win:(c,s)=>s===0,solve:(c,s)=>c.paths.get(s).slice(),
  task:'Guide the aqua ring to the midnight star. Turn one step at a time. Cross gold bridges inward.',
  tip:'Trace a path out from the star first. A nearby bridge might leave you a long way from the next crossing.'}
}

function shoalWhale(expert){
 const keys=shoalInputs[2],letters='SML',size=expert?6:4;
 // One digit per echo holds the count still singing. A reply silences
 // just the last matching note of each row, even when a note repeats.
 function next(c,s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  const v=Array.from(s,(n,j)=>c.echoes[j][n-1]===letters[i]?n-1:n).join('');
  return s===v?null:v
 }
 function make(r){
  const echoes=['MSL'];
  while(echoes.length<3){
   const song=range(size).map(()=>letters[r(3)]).join('');
   echoes.push(echoes.includes(song)?song.slice(1)+(song[0]==='S'?'M':'S'):song)
  }
  const start='3'+size+size;
  const {paths}=lotusPaths({origin:start,goal:'000',keys,step:(s,k)=>next({echoes},s,k),min:0,max:16});
  return {start,echoes,paths}
 }
 const whale='<svg class="sh-whale" viewBox="0 0 144 160" aria-hidden="true">'+
  '<g fill="none" stroke="#6ae7ff" stroke-width="2"><circle cx="41" cy="39" r="6"/><circle cx="32" cy="23" r="3"/><circle cx="61" cy="20" r="9"/><circle cx="114" cy="113" r="5"/></g>'+
  '<g fill="#ffe296"><g transform="translate(14 44) scale(.6)">'+shoalStar+'</g><g transform="translate(93 20) scale(.8)">'+shoalStar+'</g></g>'+
  '<path d="M9 98L14 69L41 50L72 55L97 73L113 69L111 57L94 49L93 33L111 38L120 47L131 29L141 26L139 49L124 61L125 83L103 107L75 124L38 120L19 111Z" fill="#4485ce" stroke="#b0fff8" stroke-width="4" stroke-linejoin="round"/>'+
  '<path d="M14 69L41 50L72 55L43 81Z" fill="#7becfc"/><path d="M43 81L72 55L97 73L72 95Z" fill="#5aadec"/>'+
  '<path d="M9 98L14 69L43 81Z" fill="#62cddf"/><path d="M9 98L43 81L40 105Z" fill="#4898c9"/>'+
  '<path d="M97 73L113 69L124 61L125 83L103 107Z" fill="#82bcff"/>'+
  '<path d="M111 57L94 49L93 33L120 47L141 26L139 49L124 61L121 50Z" fill="#9ceaff"/>'+
  '<path d="M12 100L41 106L72 95L103 107L75 124L38 120L19 111Z" fill="#bcf8fe"/>'+
  '<path d="M43 81L41 106L72 95L58 129L82 139L92 110L76 95Z" fill="#6374df"/>'+
  '<path d="M58 129L82 139L75 102Z" fill="#8bafff"/>'+
  '<path d="M15 98Q34 107 45 96" stroke="#202458" stroke-width="3" fill="none" stroke-linecap="round"/>'+
  '<circle cx="36" cy="86" r="7" fill="#16224a"/><circle cx="33" cy="84" r="3" fill="white"/>'+
  '<g transform="translate(65 71)" fill="#fffab8">'+shoalStar+'</g>'+
  '<path d="M8 147H37M45 152H111M119 140H137" stroke="#6de5e4" stroke-linecap="round" stroke-width="3"/></svg>';
 function render(c,s){
  const songs=c.echoes.map((row,j)=>{
   const notes=row.slice(0,Number(s[j]));
   const chips=Array.from(row,(v,i)=>'<span aria-hidden="true" style="--note:'+shoalInk[v]+'" class="'+(i>=notes.length?'gone':i===notes.length-1?'last':'')+'">'+(i>=notes.length?'·':v)+'</span>').join('');
   const label='Echo '+(j+1)+', left to right, '+(Array.from(notes,v=>shoalNote[v]).join(', ')||'silent');
   return '<div role="img" aria-label="'+label+'">'+chips+'</div>'
  }).join('');
  const moves=keys.map((k,i)=>slot(k,'<b style="--note:'+shoalInk[letters[i]]+'">'+letters[i]+'</b>', 'sh-reply','Answer with the '+k+' bell',next(c,s,k)===null)).join('');
  const remaining=Array.from(s,Number).reduce((sum,v)=>sum+v,0);
  return ['<div class="sh-frame sh-cove">'+whale+'<div class="sh-songs">'+songs+'</div><div class="sh-answers">'+moves+'</div></div>',
   remaining?'Right to left · '+remaining+(remaining===1?' note':' notes')+' left':'The whale replies!']
 }
 return {make,next,render,win:(c,s)=>s==='000',solve:(c,s)=>c.paths.get(s).slice(),
  task:'Answer the whale in reverse. Each bell clears one matching note from the right end of every row.',
  tip:'Look one note ahead. If you can bring two or three matching letters to the ends, one bell clears them together.'}
}
const shoalGames=[shoalChimes(false),shoalDial(false),shoalWhale(false)];
const expertShoalGames=[shoalChimes(true),shoalDial(true),shoalWhale(true)];
