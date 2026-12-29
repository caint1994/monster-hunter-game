'use strict';
// Foundry Run. Order is stable because saved moves use these indices.
const runInputs=[
 range(12).map(i=>'t'+i),
 ['ab','ba','fa','fb','av','bv','ac','ca','bc','cb'],
 range(12).map(i=>'j'+i)
];

// Both stamps and signal levers are reversible. Build one table per mode,
// starting at the solution, so a player can always get a shortest hint.
function runReversible(goal,keys,next,undoKey,min,max){
 const paths=new Map([[goal,[]]]),starts=[];
 function make(r){
  if(!starts.length)for(const [s,path] of paths){
   if(path.length>=min&&path.length<=max)starts.push(s);
   for(const k of keys){
    const v=next(null,s,k);
    if(v!==null&&!paths.has(v))paths.set(v,[undoKey(s,k),...path])
   }
  }
  return {start:starts[r(starts.length)]}
 }
 return {make,next,solve:(c,s)=>paths.get(s)?.slice()??null,win:(c,s)=>s===goal}
}

function runTicket(expert){
 const goal=expert?'oo-_-oo-o--o':'oo-_-oo-',keys=runInputs[0].slice(0,goal.length);
 const names={o:'hole','-':'slot',_:'gap'};
 function next(c,s,k){
  const i=keys.indexOf(k),j=s.indexOf('_');
  if(i<0||Math.abs(i%4-j%4)+Math.abs(Math.floor(i/4)-Math.floor(j/4))!==1)return null;
  const t=s.split('');t[j]=s[i];t[i]='_';return t.join('')
 }
 const puzzle=runReversible(goal,keys,next,s=>keys[s.indexOf('_')],expert?8:4,expert?13:8);
 function render(c,s){
  const mark=v=>v==='o'?'<circle r="9"/>':v==='-'?'<rect x="-14" y="-5" rx="4" width="28" height="10"/>':
   '<rect x="-10" y="-10" rx="3" width="20" height="20" fill="none" stroke-dasharray="6 3" stroke-width="3"/>';
  let count=0;
  const dies=keys.map((key,i)=>{
   const ok=s[i]===goal[i],can=next(c,s,key)!==null;
   if(ok)count++;
   const angle=90*[1,4,-1,-4].indexOf(s.indexOf('_')-i);
   const arrow=can?'<path d="M-7 0H6M1-5l5 5-5 5" transform="translate(55 37) rotate('+angle+')" stroke="#103443" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':'';
   const shape='<svg viewBox="0 0 68 52" aria-hidden="true">'+
    '<g transform="translate(28 29)" fill="#0a2733" stroke="#051d29" stroke-width="2">'+
    (s[i]==='_'?'<path d="M-10 0H10M0-10V10" fill="none" stroke="#ffdc89" stroke-width="3" stroke-linecap="round"/>':
     '<g transform="translate(0 2)" stroke="#fff6c685" fill="#fff6c685">'+mark(s[i])+'</g>'+mark(s[i]))+'</g>'+
    '<g transform="translate(55 12)"><rect x="-12" y="-11" width="24" height="22" rx="6" fill="#132a36"/>'+
    '<g transform="scale(.62)" fill="#fff1cd" stroke="#fff1cd">'+mark(goal[i])+'</g></g>'+
    arrow+(ok?'<path d="M6 9l4 4 7-8" fill="none" stroke="#063e3c" stroke-width="3" stroke-linecap="round"/>':'')+'</svg>';
   const label=spot(i,4)+', '+names[s[i]]+', needs '+names[goal[i]]+(can?'. Slide into gap':'');
   return slot(key,shape,'fr-die'+(ok?' fr-match':'')+(s[i]==='_'?' fr-gap':''),label,!can)
  }).join('');
  const stamp='<svg viewBox="0 0 72 24" width="66" height="22" aria-hidden="true"><circle cx="10" cy="12" r="7"/><circle cx="30" cy="12" r="7"/><rect x="43" y="7" rx="4" width="26" height="10"/></svg>';
  return ['<div class="fr-ticket"><div class="fr-stub"><b>IRONVEIL</b>'+stamp+'<b>№ 07</b></div><div class="fr-grid">'+dies+'</div></div>',
   count+' / '+goal.length+' positions matched']
 }
 return {...puzzle,render,
  task:'Tap a tile to slide it into the gap. Match the corner marks. Leave the top right empty.',
  tip:'The little marks stay put. Move the gap around a group of four tiles to rotate the punches.'}
}

function runBoiler(expert){
 const keys=expert?['ab','ac','bc','ba','ca','cb']:['fa','ab','fb','av','ba','bv'];
 const names='ABC',win=(c,s)=>s[0]===7;
 function next(c,s,k){
  if(!keys.includes(k))return null;
  const from='abc'.indexOf(k[0]),to='abc'.indexOf(k[1]);
  const moved=Math.min(from<0?Infinity:s[from],to<0?Infinity:c.cap[to]-s[to]);
  if(!moved)return null;
  const levels=s.slice();
  if(from>=0)levels[from]-=moved;
  if(to>=0)levels[to]+=moved;
  return levels
 }
 // A pour ends when the source empties or the receiving vessel fills.
 // Every reached state can return to the initial supply. In Expert the
 // entire supply fits in A, and in Standard both vents are always usable.
 function solve(c,s){
  const pending=[[s,[]]],seen=new Set([String(s)]);
  for(const [levels,path] of pending){
   if(win(c,levels))return path;
   for(const k of keys){
    const v=next(c,levels,k);
    if(!v||seen.has(String(v)))continue;
    seen.add(String(v));pending.push([v,[...path,k]])
   }
  }
  return null
 }
 function make(r){
  for(let t=0;t<64;t++){
   const cap=expert?[9+r(5),5+r(4),2+r(3)]:[8+r(7),2+r(8)];
   let start=expert?[cap[0],0,0]:[0,0];
   const turns=1+r(12);
   const seen=new Set([String(start)]);
   for(let j=0;j<turns;j++){
    const options=keys.map(k=>next({cap},start,k)).filter(v=>v&&!seen.has(String(v)));
    if(!options.length)break;
    start=options[r(options.length)];seen.add(String(start))
   }
   const c={cap,start},cost=solve(c,start)?.length;
   if(expert?cost>=5&&cost<=13:cost>=3&&cost<=8)return c
  }
  return expert?{cap:[9,5,4],start:[5,0,4]}:{cap:[11,2],start:[0,2]}
 }
 function render(c,s){
  const tanks=c.cap.map((cap,i)=>{
   const y=100-78*s[i]/cap,colour=i?'#54e9e8':'#ffba42',goal=100-78*7/cap;
   const scale=range(cap+1).map(j=>'M23 '+(100-78*j/cap)+'h'+(j%2?-5:-10)).join('');
   const tank='<svg viewBox="0 0 104 120" aria-hidden="true">'+
    '<path d="M39 17V4h26v13M38 104v12h28v-12" fill="#ab6a3c" stroke="#13272d" stroke-width="3"/>'+
    '<rect x="15" y="12" width="74" height="98" rx="13" fill="#153849" stroke="#e6ac61" stroke-width="4"/>'+
    '<rect x="22" y="20" width="60" height="82" rx="4" fill="#061e2b"/>'+
    '<path fill="'+colour+'" d="M24 100V'+y+'H80V100Z"/>'+
    (s[i]?'<path d="M24 '+y+'h56" stroke="#fff7b9" stroke-width="3"/>':'')+
    '<path d="M29 22v78M73 22v78" stroke="#fff8e9" stroke-width="6" opacity=".18"/>'+
    '<path d="'+scale+'" fill="none" stroke="#f9eacf" stroke-width="2"/>'+
    '<path d="M15 14H89M15 108H89" stroke="#503523" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M15 13H89M15 107H89" stroke="#f7be75" stroke-width="6" stroke-linecap="round"/>'+
    (!i?'<g transform="translate(0 '+goal+')"><path d="M23 0h58" stroke="#fff5c9" stroke-width="3" stroke-dasharray="4 4"/><path d="M77 0l12-10h14V10H89Z" fill="#ffe773"/><text x="94" y="6" font-size="17" font-weight="900" fill="#3a2317" text-anchor="middle">7</text></g>':'')+'</svg>';
   return '<div class="fr-cylinder">'+tank+'<b>'+names[i]+' <span>'+s[i]+' / '+cap+'</span></b></div>'
  }).join('');
  const buttons=keys.map(k=>{
   const [a,b]=k.toUpperCase(),fill=a==='F',vent=b==='V';
   const label=fill?'Fill '+b:vent?'Vent '+a:a+' → '+b;
   const help=fill||vent?label:'Transfer from '+a+' to '+b;
   return slot(k,label,'fr-valve',help,!next(c,s,k))
  }).join('');
  return ['<div class="fr-boiler"><div class="fr-tanks">'+tanks+'</div><div class="fr-controls">'+buttons+'</div></div>',
   'Boiler A  ·  '+s[0]+'   ·   Target 7']
 }
 return {make,next,solve,win,render,
  task:'Get exactly 7 in A. Steam flows until one tank fills or the other empties.',
  tip:expert?'All the steam fits in A. Use the smaller tanks to set aside just enough to leave seven.':
   'Vent empties a tank. Pour into a partly full tank to move less steam than its capacity.'}
}

function runJunction(expert){
 const n=expert?12:9,keys=runInputs[2].slice(0,n);
 const goal=keys.reduce((bits,k,i)=>i%3===1?bits:bits|1<<i,0);
 const shifts=keys.map((k,i)=>keys.reduce((bits,other,j)=>{
  const distance=Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3));
  return distance<=1?bits|1<<j:bits
 },0));
 function next(c,s,k){
  const i=keys.indexOf(k);
  return i<0?null:s^shifts[i]
 }
 const puzzle=runReversible(goal,keys,next,(s,k)=>k,expert?6:3,expert?9:5);
 function render(c,s){
  let count=0;
  const lamps=keys.map((key,i)=>{
   const go=!!(s&1<<i),ok=go===(i%3!==1),colour=go?'#65ffc0':'#ff785b';
   if(ok)count++;
   const lamp='<svg viewBox="0 0 84 58" aria-hidden="true">'+
    '<path d="M35 0v58M49 0v58M0 29h84" stroke="#a1cad0" stroke-width="3" opacity=".7"/>'+
    '<rect x="19" y="6" width="46" height="46" rx="16" fill="#171d24" stroke="#a27544" stroke-width="2"/>'+
    '<circle cx="42" cy="29" r="20" fill="'+colour+'" opacity=".29"/>'+
    '<circle cx="42" cy="29" r="16" fill="'+colour+'" stroke="'+(go?'#a5ffdd':'#ffc49d')+'" stroke-width="2"/>'+
    '<path d="M31 22q10-10 22 0" stroke="#fff9df" stroke-width="3" opacity=".55" fill="none"/>'+
    (go?'<path d="M42 38V20m-7 8 7-7 7 7" stroke="#073b32" stroke-linejoin="round" stroke-linecap="round" stroke-width="4" fill="none"/>':
     '<rect x="32" y="26" width="20" height="6" rx="2" fill="#561723"/>')+
    (ok?'<path d="M4 11l4 4 7-8" fill="none" stroke="#b5ffdb" stroke-width="3" stroke-linecap="round"/>':'')+'</svg>';
   return slot(key,lamp,'fr-lamp'+(ok?' fr-match':''),spot(i,3)+', '+(go?'go':'stop')+', needs '+(i%3===1?'stop':'go')+'. Flip this signal and its neighbours')
  }).join('');
  return ['<div class="fr-junction"><b>GO</b><b>STOP</b><b>GO</b>'+lamps+'</div>',
   count+' / '+n+' signals correct']
 }
 return {...puzzle,render,
  task:'Set both outer tracks to GO and the middle to STOP. Tap a lamp to flip it and its neighbours. Diagonals stay put.',
  tip:'A lamp flips the signals directly above, below, left and right as well as itself. Two taps cancel. Try fixing one row at a time from the top.'}
}
const runGames=[runTicket(false),runBoiler(false),runJunction(false)];
const expertRunGames=[runTicket(true),runBoiler(true),runJunction(true)];
