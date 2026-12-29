'use strict';
const trenchInputs=[
 ['port','flow','starboard'],
 ['bleed','reduce','pump'],
 range(6).map(i=>'cup'+i)
];
const trenchSolve=(c,s)=>c.paths.get(s).slice();
const trenchTurn='<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M29 13A12 12 0 1 0 30 22M29 4V13H20" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const trenchBubbles='<g fill="none" stroke="#93dcec" opacity=".76" stroke-width="2"><circle cx="17" cy="34" r="5"/><circle cx="10" cy="18" r="3"/><circle cx="39" cy="8" r="6"/></g>';

function trenchVane(expert){
 const cols=expert?5:4,rows=cols-1,n=cols*rows,keys=trenchInputs[0];
 const headings=['North ↑','East →','South ↓','West ←'];
 // Each square has four headings. Eddies turn the jet on entry only.
 function next(c,s,k){
  const at=s>>2,h=s&3;
  if(k==='port'||k==='starboard')return 4*at+(h+(k==='port'?3:1))%4;
  if(k!=='flow')return null;
  const x=at%cols+[0,1,0,-1][h],y=Math.floor(at/cols)+[-1,0,1,0][h],to=y*cols+x;
  if(x<0||x>=cols||y<0||y>=rows||c.reefs.includes(to))return null;
  return 4*to+(c.eddies.includes(to)?(h+1)%4:h)
 }
 function make(r){
  // Leave the column above the cable open. Every reachable square can
  // be revisited since the vane can turn in place, even inside an eddy.
  const col=r(cols),cable=n-cols+col,goal=cable*4+2,reefs=[],eddies=[];
  const pool=range(n).filter(i=>i%cols!==col);
  for(let i=0;i<(expert?6:3);i++)reefs.push(pool.splice(r(pool.length),1)[0]);
  if(expert){
   const water=range(n).filter(i=>i!==cable&&!reefs.includes(i));
   for(let i=0;i<2;i++)eddies.push(water.splice(r(water.length),1)[0])
  }
  const c={cable,reefs:reefs.sort((a,b)=>a-b),eddies:eddies.sort((a,b)=>a-b),goal};
  const {paths,starts}=lotusPaths({origin:goal,goal,keys,step:(s,k)=>next(c,s,k),min:expert?5:3,max:expert?16:10});
  const choices=starts.filter(s=>s<4*cols);
  const trickier=choices.filter(s=>paths.get(s).length>=(expert?8:4)),pick=trickier.length?trickier:choices;
  return {...c,paths,start:pick[r(pick.length)]}
 }
 const reef='<path d="M2 41L5 30L17 22L23 26L34 18L45 29L48 44L21 46Z" fill="#455478" stroke="#14233d" stroke-width="3"/>'+
  '<path d="M7 31L17 22L23 26L14 36ZM26 26L34 18L44 29L32 26Z" fill="#859abc"/>'+
  '<path d="M21 36L23 12M22 22L13 17L12 10M22 28L34 19L35 9M34 17L41 12" stroke="#fa867f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
 const loop='<path d="M25 53V44C0 40 1 6 25 6S50 40 25 44" stroke="#e89b42" stroke-width="8" fill="none"/>'+
  '<path d="M25 53V44C0 40 1 6 25 6S50 40 25 44" stroke="#fff0a9" stroke-width="6" stroke-dasharray="6 4" fill="none"/>'+
  '<path d="M25 15V33M17 25L25 33L33 25" fill="none" stroke="#ffe697" stroke-linecap="round" stroke-width="4"/>';
 const eddy='<path d="M40 14C23-8 0 15 9 33C17 49 43 42 38 26C34 12 17 17 20 27L26 29M41 6V16H31" stroke="#d5a5ff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
 const vane='<circle cx="25" cy="25" r="21" fill="#08293c" stroke="#95ffef" stroke-width="3"/>'+
  '<path d="M25 4L40 39L25 32L10 39Z" fill="#63ebee" stroke="#f9ffff" stroke-width="2.5"/><path d="M25 9V30L13 35Z" fill="#c5fff9"/>';
 function render(c,s){
  const at=s>>2,h=s&3;
  const water=range(n).map(i=>{
   const x=i%cols*50+1,y=Math.floor(i/cols)*50+1;
   const mark=i===c.cable?loop:c.reefs.includes(i)?reef:c.eddies.includes(i)?eddy:
    '<path d="M6 30q5-5 10 0t10 0m-4-12q5-5 10 0t10 0" stroke="#4aa0bf" fill="none" opacity=".65" stroke-width="2"/>';
   const jet=i===at?'<g transform="rotate('+h*90+' 25 25)'+(i===c.cable?' translate(8 8) scale(.68)':'')+'">'+vane+'</g>':'';
   return '<g transform="translate('+x+' '+y+')"><rect x="1" y="1" width="48" height="48" rx="9" fill="'+((i%cols+Math.floor(i/cols))%2?'#174864':'#205776')+'"/>'+mark+jet+'</g>'
  }).join('');
  const describe=a=>a.map(i=>spot(i,cols)).join(', ');
  const desc='Jet '+spot(at,cols)+', facing '+headings[h]+'. Cable '+spot(c.cable,cols)+'. Reefs '+describe(c.reefs)+(expert?'. Clockwise eddies '+describe(c.eddies):'');
  const chart='<svg class="pt-chart" role="img" aria-label="'+desc+'" viewBox="0 0 '+(cols*50+2)+' '+(rows*50+5)+'">'+water+'</svg>';
  const moves=keys.map((k,i)=>slot(k,i===1?'Flow':trenchTurn,'pt-step',['Turn left','Flow one square ahead','Turn right'][i],next(c,s,k)===null)).join('');
  return ['<div class="pt-panel pt-current">'+chart+'<div class="pt-controls">'+moves+'</div></div>',
   'Facing '+headings[h]+(at===c.cable?' · Cable reached':' · Aim south ↓')]
 }
 return {make,next,render,solve:trenchSolve,win:(c,s)=>s===c.goal,
  task:'Turn and flow one square at a time. Reach the gold cable facing south.'+(expert?' Spirals turn you right.':''),
  tip:'Turn before you flow. You can turn in place on the cable, or approach it from directly above.'}
}
function trenchSmokers(expert){
 const keys=trenchInputs[1],divisor=expert?3:2,pump=expert?7:1,capacity=expert?220:99;
 function step(s,k){
  const v=k==='bleed'?s-3:k==='reduce'?s/divisor:k==='pump'?s+pump:0;
  return v>=1&&v<=capacity&&Number.isInteger(v)?v:null
 }
 const {paths,starts}=lotusPaths({origin:2,goal:2,keys,step,min:expert?5:3,max:expert?16:10});
 const eligible=starts.filter(s=>s>5);
 const vent='<path d="M-2 143L6 114L16 109L21 64L43 64L48 102L66 93L70 105L75 91L84 96L97 143Z" fill="#263449" stroke="#111d35" stroke-width="3"/>'+
  '<path d="M5 139L14 116L26 110L24 68L32 68L37 119L44 102L59 98L68 118L80 101L91 139" fill="#4c5874"/>'+
  '<ellipse cx="32" cy="65" rx="15" ry="5" fill="#ff8f50" stroke="#522d4b" stroke-width="3"/>'+
  '<path d="M21 65H44M11 124L26 110L19 134M44 103L55 99L49 113" stroke="#ffce7b" stroke-width="3" fill="none"/>'+
  '<g fill="#10223a"><circle cx="31" cy="56" r="5"/><circle cx="36" cy="48" r="7"/><circle cx="32" cy="36" r="10"/><circle cx="41" cy="21" r="15"/><circle cx="60" cy="8" r="17"/></g>'+
  '<path d="M32 62Q26 57 37 50T29 34" stroke="#bbe5f6" fill="none" stroke-width="3"/>';
 function render(c,s){
  const angle=240*s/capacity-120;
  const gauge='<circle cx="160" cy="75" r="70" fill="#a15c43" stroke="#f3bd74" stroke-width="4"/>'+
   '<circle cx="160" cy="75" r="63" fill="#0c2039" stroke="#ffdf96" stroke-width="3"/>'+
   range(25).map(i=>'<path d="M160 17V'+(i%3?24:29)+'" transform="rotate('+(10*i-120)+' 160 75)" stroke="'+(i===0?'#66ffdb':i<18?'#fbe0a0':'#ff8466')+'" stroke-width="4"/>').join('')+
   '<g transform="rotate('+angle+' 160 75)"><path d="M160 18L154 43H166Z" fill="#ff7766" stroke="#fef3d9" stroke-width="1.5"/></g>'+
   '<text x="160" y="83" font-size="36" text-anchor="middle" font-weight="900" fill="#fff6d6">'+s+'</text>'+
   '<text x="160" y="107" font-size="18" text-anchor="middle" font-weight="800" fill="#97f8ee">BAR</text>'+
   '<circle cx="160" cy="122" r="6" fill="#f9db8a"/>';
  const art='<svg class="pt-smoke" viewBox="0 0 320 150" role="img" aria-label="'+s+' bar of steam, capacity '+capacity+' bar">'+
   '<path d="M0 139L25 110L79 119L148 104L199 122L262 107L320 114V150H0Z" fill="#13263a"/>'+trenchBubbles+vent+
   '<g transform="translate(320 0) scale(-1 1)">'+trenchBubbles+vent+'</g>'+gauge+'</svg>';
  const labels=['Bleed −3','÷ '+divisor,'Pump +'+pump];
  const buttons=keys.map((k,i)=>slot(k,labels[i],'pt-valve',labels[i]+(step(s,k)===null?', unavailable':', to '+step(s,k)+' bar'),step(s,k)===null)).join('');
  return ['<div class="pt-panel">'+art+'<div class="pt-controls">'+buttons+'</div></div>',
   'Steam '+s+' bar · Target 2 bar']
 }
 return {make:r=>({start:eligible[r(eligible.length)]}),next:(c,s,k)=>step(s,k),solve:(c,s)=>paths.get(s).slice(),
  render,win:(c,s)=>s===2,
  task:'Cool the vents to exactly 2 bar. The reducer only works on multiples of '+divisor+'.',
  tip:expert?'Bleeding three leaves the same remainder. Pump seven to change it, then divide. At five, bleed once to finish.':'Both valves turn odd readings even. Compare their results before halving. Bleeding at five lands exactly on two.'}
}
function trenchBuoy(expert){
 const keys=trenchInputs[2],load=expert?4:2,goal=load+'0'+load+'000';
 // Read the top row left to right, then the return row right to left.
 // A full circuit can drop one pearl back in the cup just emptied.
 function step(s,k){
  const i=keys.indexOf(k);
  if(i<0||s[i]==='0')return null;
  const cups=Array.from(s,Number),take=cups[i];
  cups[i]=0;
  for(let j=1;j<=take;j++)cups[(i+j)%6]++;
  return cups.join('')
 }
 const {starts,paths}=lotusPaths({origin:goal,goal,keys,step,min:expert?6:3,max:expert?16:10});
 const names=['Red lamp','Gold lamp','Mint lamp','Lower right cup','Lower middle cup','Lower left cup'];
 const colours=['#ff888f','#ffcf65','#6cf2be'];
 function socket(s,i){
  const count=Number(s[i]),top=i<3,tint=colours[i]||'#95d2f6',lit=top&&count>0;
  const body=top?'<path d="M26 50V28A19 19 0 0 1 64 28V50Z" fill="'+(lit?tint:'#142743')+'" stroke="'+tint+'" stroke-width="3"/>'+
   '<rect x="19" y="48" width="52" height="9" rx="4" fill="#a0afce" stroke="#192037" stroke-width="2"/>'+
   '<path d="M32 26Q32 18 40 16" fill="none" stroke="#ffffffbc" stroke-width="3" stroke-linecap="round"/>'+
   (lit?'<path d="M15 31H6M75 31H84M21 14L13 6M69 14L77 6" stroke="'+tint+'" stroke-width="4" stroke-linecap="round"/>':''):
   '<path d="M14 22Q15 55 45 55Q75 55 76 22" fill="#254567" stroke="#8bafcf" stroke-width="3"/>'+
   '<ellipse cx="45" cy="22" rx="32" ry="12" fill="#112043" stroke="#9cd0ed" stroke-width="3"/>';
  const pearls=range(count).map(j=>{
   const x=45+(j-(count-1)/2)*10;
   return '<circle cx="'+x+'" cy="65" r="4" fill="#abf6ff" stroke="#fff6d8"/><circle cx="'+(x-1)+'" cy="64" r="1.6" fill="white"/>'
  }).join('');
  const art='<svg aria-hidden="true" viewBox="0 0 90 73">'+body+
   '<text x="45" y="43" font-size="27" font-weight="900" paint-order="stroke" stroke="'+(top?'none':'#10213c')+'" stroke-width="3" fill="'+(lit?'#15213a':'#f9f4db')+'" text-anchor="middle">'+count+'</text>'+pearls+'</svg>';
  return slot(keys[i],art+(top?'<span style="color:'+tint+'">'+['Red','Gold','Mint'][i]+'</span>':''),
   'pt-cup',names[i]+', '+count+(count===1?' pearl':' pearls')+(count?', distribute clockwise':''),!count)
 }
 function render(c,s){
  const cups=[0,1,2,5,4,3].map(i=>socket(s,i)).join('');
  const arrows=['→','→','↓','←','←','↑'].map(v=>'<b aria-hidden="true">'+v+'</b>').join('');
  return ['<div class="pt-panel pt-buoy">'+cups+arrows+'</div>',
   'Goal · Red '+load+' · Gold 0 · Mint '+load]
 }
 return {make:r=>({start:starts[r(starts.length)]}),next:(c,s,k)=>step(s,k),
  win:(c,s)=>s===goal,render,solve:(c,s)=>paths.get(s).slice(),
  task:'Tap a cup or lamp to share all its pearls, one per stop clockwise. Put '+load+' in red and '+load+' in mint.',
  tip:'A single pearl moves one stop. Count clockwise from the next stop to see where a cup’s last pearl will land.'}
}
const trenchGames=[trenchVane(false),trenchSmokers(false),trenchBuoy(false)];
const expertTrenchGames=[trenchVane(true),trenchSmokers(true),trenchBuoy(true)];
