'use strict';
const quarters=['top left','top right','bottom left','bottom right'];
const pours=['Fill A','Fill B','Empty A','Empty B','A to B','B to A'];
const loc=(i,n)=>'style="grid-column:'+(i%n+1)+';grid-row:'+(Math.floor(i/n)+1)+'"';
const letter=i=>String.fromCharCode(65+i);
const panels=[
 function signals(c,s){
  const lit=c.colours.map((n,y)=>s.slice(y*3,y*3+3).every(a=>n===a));
  const bulbs=s.map((n,i)=>`<span class="bulb colour${n} ${lit[Math.floor(i/3)]?'lit':''}" role="img" aria-label="${spot(i,3)} ${emblems[n]}">${mark(n)}</span>`).join('');
  const slots=c.colours.map((n,i)=>`<span class="guideLamp ${lit[i]?'lit':''}" role="img" aria-label="Row ${i+1} target ${emblems[n]}">${mark(n)}</span>`).join('');
  const gears=quarters.map((q,i)=>slot('q'+i,icon('turn'),'gear g'+i,'Turn '+q+' four lights clockwise')).join('');
  return [`<div class="switches"><div class="goals">${slots}</div><div class="lights">${bulbs}${gears}</div></div>`,lit.filter(Boolean).length+' / 3 rows matched']
 },
 function trail(c,s){
  const n=4,remain=16-c.rocks.length-s.length;
  const cells=range(16).map(i=>{
   const v=s.indexOf(i),tip=i===s.at(-1),rock=c.rocks.includes(i),hot=c.end===i,ready=trailGame.next(c,s,'c'+i);
   const body=rock?'<img src="../reef/art/rock.png" alt="">':hot?mark(0):v===0?mark(3):v>=0?'<b>'+v+'</b>':mark(4);
   return slot('c'+i,body,'tile '+(hot?'hot ':rock?'rock ':v>=0?'used ':'')+(ready?'avail ':'')+(tip?'tip':''),
    spot(i,n)+(rock?' rock':hot?' flame':v===0?' crate':v>0?' step '+v:' paw print')+(tip?' current':''),!ready)
  }).join('');
  const points=s.map(i=>(i%n*100+50)+','+(Math.floor(i/n)*100+50)).join(' ');
  const lost=remain&&!trailGame.solve(c,s);
  return [`<div class="trail square">${cells}<svg aria-hidden="true" viewBox="0 0 400 400" class="path"><polyline fill="none" stroke="#ffbc50" stroke-width="7" points="${points}"/></svg></div>`,
    lost?'The trail is cut off. Undo a step.':remain===1?'One last step to the flame.':(s.length-1)+' / '+(14-c.rocks.length)+' prints traced']
 },
 function dials(c,s){
  const clocks=s.map((n,i)=>`<div class="meter ${n?'':'aligned'}" role="img" aria-label="Dial ${letter(i)} points ${['up','right','down','left'][n]}">
   <svg viewBox="0 0 120 120" aria-hidden="true">
   <circle cx="60" cy="60" r="56" fill="#141223" stroke="#995547" stroke-width="5"/>
   <circle cx="60" cy="60" r="52" fill="#27223b" stroke="#eaaa68" stroke-width="3"/>
   <path d="M43 14Q60 7 77 14L70 30Q60 26 50 30Z" fill="#70f7cf"/>
   ${range(12).map(j=>`<path d="M60 15v${j%3===0?9:4}" stroke="${j?'#dbcdb4':'#124647'}" stroke-width="${j%3?2:4}" transform="rotate(${j*30} 60 60)"/>`).join('')}
   <path class="needle" d="M60 16 69 62 60 75 51 62Z" transform="rotate(${n*90})" fill="${n?'#ff7b46':'#77ffcd'}" stroke="#1e1426" stroke-width="2"/>
   <circle cx="60" cy="60" r="7" stroke="#4b2932" stroke-width="3" fill="#ffe099"/></svg><b>${letter(i)}</b></div>`).join('');
  return [`<div class="meters">${clocks}</div><div class="pairs">${c.pairs.map((p,i)=>slot('p'+i,icon('turn')+p.map(letter).join(' + '),'pair')).join('')}</div>`,s.filter(n=>n===0).length+' / 3 needles aligned']
 },
 function yard(c,s){
  const cars=c.cars.map(({v,len},i)=>{
   const x=s[i]%5+1,y=Math.floor(s[i]/5)+1;
   const button=d=>{
    const k=d+i;
    const to=v?d==='a'?'up':'down':d==='a'?'left':'right';
    return slot(k,icon('up',to),'shunt',`Move ${i?'wagon '+letter(i):'gold trolley'} ${to}`,!railGame.next(c,s,k))
   };
   return `<div class="wagon ${v?'vertical':''} ${i?'':'goldCar'}" style="grid-column:${x} / span ${v?1:len};grid-row:${y} / span ${v?len:1}">${button('a')}<span>${i?letter(i):icon('rail')}</span>${button('b')}</div>`
  }).join('');
  return [`<div class="yard square">${range(25).map(i=>`<div class="sleeper ${Math.floor(i/5)===2?'middle':''}" ${loc(i,5)}></div>`).join('')}${cars}<div class="exit">${icon('up','right')}</div></div>`,'Gold trolley · '+(13-s[0])+' spaces to the exit']
 },
 function wagons(c,s){
  const weights=`<div class="weights">${c.mass.map((m,i)=>`<span aria-label="${emblems[i]} weighs ${m} tonnes">${mark(i)}${m} t</span>`).join('')}</div>`;
  const cars=c.carts.map((cargo,i)=>{
   const index=s.locked.indexOf(i),locked=index!==-1,miss=s.miss===i;
   const ore=cargo.map(n=>mark(n)).join('');
   return slot('w'+i,`<span class="ore">${ore}</span><span class="axle">${locked?icon('check')+' '+(index+1)+' · '+cartGame.weight(c,i)+' t':'Brake '+letter(i)}</span>`,'minecart '+(locked?'locked':miss?'missed':''),'Brake '+letter(i)+' with '+cargo.map(n=>emblems[n]).join(', ')+(locked?', locked':''),locked)
  }).join('');
  return [weights+`<div class="cars">${cars}</div>`,s.miss>=0?'A lighter wagon is still rolling.':s.locked.length+' / 4 brakes locked']
 },
 function lens(c,s){
  const path=lensGame.beam(c,s),lit=path.slice(1,-1).map(([x,y])=>5*y+x);
  const point=([x,y])=>[x,y].map(t=>t<0?18:t>4?562:90+100*t).join(',');
  const edge=(p,isGoal)=>{
   const [x,y]=point(p).split(',').map(Number);
   return `<div class="port ${isGoal?'receiver':'source'}" role="img" aria-label="${isGoal?'Golden socket':'Light source'}" style="top:${y/5.8}%;left:${x/5.8}%"></div>`
  };
  const cells=range(25).map(i=>{
   const j=c.mirrors.indexOf(i),gem=c.gems.includes(i);
   if(j>=0)return slot('c'+i,`<span class="glass ${s[j]==='/'?'slash':''}"></span>`,'mirror '+(lit.includes(i)?'beamOn':''),'Turn mirror '+spot(i)+(s[j]==='/'?' rising':' falling'));
   return `<div class="dark ${gem?'gem':''} ${lit.includes(i)?'beamOn':''}" ${gem?'role="img" aria-label="Crystal '+spot(i)+'"':''}>${gem?mark(1):''}</div>`
  }).join('');
  return [`<div class="lens square"><div class="optics">${cells}</div><svg class="path" viewBox="0 0 580 580" aria-hidden="true"><polyline stroke="#ff6038" stroke-opacity=".6" stroke-width="16" fill="none" points="${path.map(point).join(' ')}"/><polyline stroke="#fff8af" stroke-width="5" fill="none" points="${path.map(point).join(' ')}"/></svg>${edge(c.entry,false)}${edge(c.exit,true)}</div>`,c.gems.filter(i=>lit.includes(i)).length+' / '+c.gems.length+' crystals lit']
 },
 function tanks(c,s){
  const silos=c.size.map((n,i)=>`<div class="silo"><div class="tube" style="--capacity:${n}"><div class="water" style="height:${100*s[i]/n}%"></div>${i?'':`<span class="four" style="bottom:${400/n}%">4</span>`}</div><b>${letter(i)} <strong>${s[i]}</strong> / ${n}</b></div>`).join('');
  const ops=['f0','f1','t0','t1','e0','e1'].map(k=>slot(k,pours[['f0','f1','e0','e1','t0','t1'].indexOf(k)],k[0]==='t'?'pour':'','',!tankGame.next(c,s,k))).join('');
  return [`<div class="silos">${silos}</div><div class="ops">${ops}</div>`,'Tank A needs exactly 4 units.']
 }
];
