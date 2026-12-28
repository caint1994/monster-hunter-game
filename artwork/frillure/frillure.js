// Scanborn – Frillure. Re-entrant pose and VFX sampler shared by the player and review.
// Stage units have the two fighters at x=300 and 817. Mirror an entire slot for the other side.
(() => {
'use strict';
const anchors=[[{"blade":[161,955],"other":[988,1166],"trap":[510,623]},{"blade":[242,845],"other":[1209,812],"trap":[507,587]},{"blade":[71,634],"other":[1107,1064],"trap":[469,607]},{"blade":[213,1056],"other":[1142,944],"trap":[462,612]},{"blade":[411,967],"other":[121,653],"trap":[476,602]},{"blade":[114,831],"other":[1096,1059],"trap":[476,551]},{"blade":[196,961],"other":[1123,1061],"trap":[440,606]},{"blade":[218,1035],"other":[1119,1046],"trap":[212,749]},{"blade":[45,837],"other":[1146,928],"trap":[415,589]},{"blade":[441,694],"other":[660,531],"trap":[481,629]},{"blade":[479,937],"other":[1155,891],"trap":[565,612]},{"blade":[104,1062],"other":[1168,1110],"trap":[433,892]},{"blade":[241,475],"other":[1046,434],"trap":[502,571]},{"blade":[81,787],"other":[1131,1020],"trap":[422,673]},{"blade":[81,968],"other":[1008,1127],"trap":[486,706]}],[{"blade":[79,1093],"other":[1173,877],"trap":[441,663]},{"blade":[68,946],"other":[1214,629],"trap":[480,662]},{"blade":[78,669],"other":[1099,971],"trap":[418,667]},{"blade":[100,1097],"other":[1043,994],"trap":[439,689]},{"blade":[191,1092],"other":[81,818],"trap":[518,627]},{"blade":[87,1092],"other":[1210,741],"trap":[477,659]},{"blade":[89,1090],"other":[1130,943],"trap":[404,665]},{"blade":[110,1093],"other":[1093,940],"trap":[359,653]},{"blade":[54,873],"other":[1195,654],"trap":[500,600]},{"blade":[140,683],"other":[281,795],"trap":[465,684]},{"blade":[110,1093],"other":[1103,995],"trap":[512,660]},{"blade":[107,1069],"other":[1138,1055],"trap":[438,788]},{"blade":[173,329],"other":[1009,250],"trap":[471,565]},{"blade":[47,1037],"other":[1199,757],"trap":[381,716]},{"blade":[103,1094],"other":[1124,1044],"trap":[474,722]}]];
const names=['Stalk','Draw blade','Leaf cut','Follow through','Cross cut','Trap open','Spring hinge','Snap shut','Pollen spray','Guard','Flinch','Wilt','Victory','Dive','Ambush'];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Frillure watches for an opening.',''],
 ['physical','Leaf Slash','melee',1,20,100,5,1,'A sweeping leaf blade cuts across the target.','S'],
 ['energy','Poison Pollen','pollen',1,-35,95,5,1,'A cloud of toxic pollen has a 25% chance to poison.','P'],
 ['jab','Quick Jab','melee',0,5,100,5,.60,'A short priority stab with the tip of a blade.','J'],
 ['slam','Surge Slam','melee',1,10,80,12,1.5,'A heavy dive that acts late.','D'],
 ['breaker','Rift Breaker','melee',1,-55,90,5,1.55,'Two crossing slashes pierce the target’s defences.','SX'],
 ['spark','Signal Tap','melee',5,30,100,5,.65,'A glancing cut restores 30 Signal.','X'],
 ['wave','Energy Ripple','pollen',10,10,95,5,.55,'A burst of seeds builds Signal for the next move.','R'],
 ['cleave','Razor Arc','melee',15,-15,95,30,1.15,'A wide leaf sweep with a 30% critical chance.','X'],
 ['dash','Flash Strike','melee',20,-20,95,5,1.10,'A priority dash into a low, rising slash.','U'],
 ['breach','Briar Snare','snare',30,-25,100,5,.95,'Pierces defences and drains up to 12 enemy Signal.','V'],
 ['rush','Pulse Rush','pollen',40,-40,90,5,.85,'Two quick seed volleys strike with priority.','RR'],
 ['special','Nectar Fang','trap',50,0,0,0,1.05,'A double snap drains up to 30 enemy Signal.','BB'],
 ['burst','Venom Bite','trap',60,-50,85,10,1.35,'The trap snaps shut with a 25% chance to poison.','B'],
 ['crash','Titan Crash','melee',80,-65,80,15,2.4,'A rising cut leads into a heavy, late slam.','UD'],
 ['surge','Closing Time','trap',0,0,0,0,2,'The trap locks down and steals up to 25 Signal.','C'],
 ['guard','Guard','guard',0,30,0,0,0,'Crosses its leaves to guard and gain 30 Signal.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Frillure recoils and regains its footing.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Frillure perks up as an ally or item restores HP.',''],
 ['win','Victory','win',0,0,0,0,0,'A flourish of petals celebrates the win.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'The flower wilts and the blades drop.',''],
 ['role','Signal Jam','pollen',0,-40,0,0,.85,'Drains up to 35 Signal and can block special moves.','Z']
];
const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15','Level 20','Level 30 specialty','Level 40','Level 50 • Once per battle','Level 60 specialty','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Disruptor role'];
const timings={5:[0,247],11:[0,191],12:[0,392],14:[0,370]};
const ends=[2100,1050,1110,812,1110,1260,875,950,1220,1020,1280,1135,1580,1200,1370,3500,1350,760,1212,2400,2312,1160];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[16,18].includes(i),guard=i===16,land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3,20:3.4})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],13:['Resonance Burst'],10:['Guard Split']})[i]||[]}
});
const tau=Math.PI*2,white='#f8ffff',clamp=u=>Math.max(0,Math.min(1,u));
const ease=(t,a,b)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)};
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const random=n=>((Math.sin(n*36.153+4.78)*43232.2)%1+1)%1;
const sizeOf=r=>r?382:323;
const lime=['#efff9b','#a6ed40','#129577'],mint=['#cbffda','#48f5bd','#087e86'],plum=['#ffd7ff','#ee80ff','#883ce1'],amber=['#fff0ad','#ffbc51','#ff6054'];
function place(c,x,y,a,angle,size,fn) {
 if(a<.002||size<.002)return;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);c.globalAlpha*=clamp(a);fn();c.restore();
}
function point(c,pts,color,stroke=0){
 c.beginPath();for(let j=0;j<pts.length;j+=2)c[j?'lineTo':'moveTo'](pts[j],pts[j+1]);
 c.closePath();
 if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function oval(c,x,y,w,h,col,st=0,rot=0){
 if(w<.01||h<.01)return;
 c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);
 if(st){c.strokeStyle=col;c.lineWidth=st;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function halo(c,x,y,r,color,opacity='99'){
 if(r<=0)return;
 const t=c.createRadialGradient(x,y,0,x,y,r);t.addColorStop(0,color+opacity);t.addColorStop(1,color+'00');
 c.fillStyle=t;c.fillRect(x-r,y-r,2*r,2*r);
}
function star(c,x,y,a,rad,col,r=0){
 place(c,x,y,a,r,rad,()=>{
  point(c,[-1,0,-.19,-.19,0,-1.4,.19,-.19,1,0,.19,.19,0,1.4,-.19,.19],col);
  point(c,[-.75,0,-.11,-.11,0,-1.2,.11,-.11,.75,0,.11,.11,0,1.2,-.11,.11],white)
 })
}
function lines(c,x,y,t,col,n=1){
 if(!t)return;
 place(c,x,y,t,0,1,()=>{
  for(let j=0;j<8;j++){
   let dy=(j-3.5)*29,b=(95+100*random(j+22))*n;
   const grad=c.createLinearGradient(-b,0,0,0);grad.addColorStop(0,col[1]+'00');grad.addColorStop(1,(j%2?col[1]:white)+'af');
   point(c,[-12,dy+1,-b,dy+6,-12,dy+7,26,dy+4],grad)
  }
 })
}
function mend(c,x,y,a,t){
 if(a<=0)return;
 place(c,x,y,a,0,1,()=>{
   oval(c,0,119,111,23,'#72ffdb',3);
   for(let j=0;j<8;j++){
    const p=(t/840+j/8)%1,dy=122-p*243,dx=(j%2?1:-1)*(46+85*random(j+26));
    place(c,dx,dy,Math.sin(Math.PI*p),0,.75+.4*random(j),()=>{
     halo(c,0,0,25,'#2cedb0');
     point(c,[-3,-10,3,-10,3,-3,10,-3,10,3,3,3,3,10,-3,10,-3,3,-10,3,-10,-3,-3,-3], '#acffe3')
    })
   }
 })
}

// Curved leaflets with a light vein and a differently coloured underside.
function leaf(c,x,y,rot,s,col,a=1){
 place(c,x,y,a,rot,s,()=>{
  c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(-.33,-.92,1,-.24);c.quadraticCurveTo(.25,.58,-1,0);c.fillStyle=col[1];c.fill();
  c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(.1,-.29,1,-.24);c.quadraticCurveTo(.25,.58,-1,0);c.fillStyle=col[2];c.fill();
  point(c,[-.9,0,-.19,-.18,.8,-.21,-.19,-.09],col[0])
 })
}
function splash(c,x,y,t,col,sz=1,venom=false){
 if(t<0||t>420)return;
 const p=t/420,d=1-(1-p)**3;
 place(c,x,y,1-ease(p,.45,1),0,sz,()=>{
  halo(c,0,0,68*(1-p),col[1]);
  if(p<.32)star(c,0,0,1-p*3,49*(1-p*2.4),col[0],.47);
  for(let j=0;j<13;j++){
   let theta=j*2.4+.5*random(j),r=11+(72+75*random(j+45))*d;
   const dx=Math.cos(theta)*r,dy=Math.sin(theta)*r*.82+53*p*p,h=(6+random(j+4)*12)*(1-p*.72);
   if(j%4===0)star(c,dx,dy,1-p,8,col[0],theta+p*3);
   else if(venom){
    place(c,dx,dy,1,theta+p,1,()=>{
     oval(c,0,0,h,h*.65,col[2]);oval(c,0,-1,h*.9,h*.52,col[1]);oval(c,h*.28,-h*.2,h*.25,h*.14,white)
    })
   }else leaf(c,dx,dy,theta+p*(j%2?-4:4),h,col)
  }
 })
}
// Single sweeping sickle trail, with a reversing cut for the far arm.
function arc(c,x,y,t,col,angle,sz){
 const p=(t+107)/269;if(p<=0||p>=1)return;
 place(c,x,y,pulse(p,0,.25,.62,1),angle,sz,()=>{
   const hi=clamp(p*1.82),lo=clamp((p-.36)/.64);
   const curve=(u,v)=>[-127+285*u,-92+206*u-270*u*(1-u)+v];
   const trace=(o,h,fill)=>{
     let pts=[];
     for(let sign of [1,-1])for(let j=0;j<19;j++){
      const u=(sign>0?j:18-j)/18;
      pts.push(...curve(lo+(hi-lo)*u,o+sign*h*Math.sin(u*Math.PI)))
     }
     point(c,pts,fill)
   };
   trace(0,24,col[2]+'96');trace(0,16,col[1]);trace(-3,7,white);trace(29,3,col[0]);
   let [u,v]=curve(hi,0);star(c,u,v,1-p,15,col[0])
 })
}
// Pollen travels in a cone. Each grain drifts independently after impact.
function pollen(c,x,y,t,i,col){
 const rush=i===11,seed=i===7||rush,dur=rush?158:224,amp=seed?.69:i===21?.85:1;
 if(t< -dur||t>553)return;
 const front=clamp(1+t/dur),tail=clamp(t/553),aimY=i===21?322:355;
 let X=x+(733-x)*front,Y=y+(aimY-y)*front-32*Math.sin(front*Math.PI);
 if(seed){
  place(c,X,Y,pulse(t,-dur,-dur+28,10,140),Math.atan2(aimY-y,733-x),amp,()=>{
   halo(c,0,0,71,col[1]);point(c,[-163,0,0,-21,23,0,0,21],col[1]+'8c');
   for(let s of [-1,1])leaf(c,-52,21*s,s*-.31,43,col);
   leaf(c,0,0,t*.014,41,col);star(c,8,-4,1,11,white)
  });
  return
 }
 const n=i===21?17:33;
 for(let j=0;j<n;j++){
  const z=random(35+j),a=random(j+7)*tau,w=.6+random(j+115)*.4;
  let q=clamp(1+(t-91*z)/dur),r=(15+50*q+63*tail)*w*amp;
  let dx=x+(736-x)*q+Math.cos(a)*r+tail*70,dy=y+(aimY-y)*q-33*Math.sin(q*Math.PI)+Math.sin(a)*r*.87-59*tail*tail;
  const fade=pulse(t-91*z,-dur,-dur+51,113,434);
  if(fade<=0)continue;
  place(c,dx,dy,fade,0,amp,()=>{
    if(j%3===0){halo(c,0,0,53*w,col[1],'a2');oval(c,0,0,24*w,18*w,col[2]+'57')}
    if(j%5===1)star(c,0,0,.84,7,col[0],t*.012);
    else{
     oval(c,0,0,9*w,9*w,j%3?col[2]:col[1]);
     oval(c,0,-1,6.5*w,6.5*w,j%4?col[1]:'#ffdf64');
     oval(c,-1,-3,2.5,2.5,white)
    }
  })
 }
 if(i===21&&t>=0){
  place(c,772,345,pulse(t,0,70,276,526),-.21,1,()=>{
   for(let s of [-1,1])for(let n=0;n<3;n++){
    c.beginPath();c.arc(0,0,30+n*25+t*.025,s===1?-.77:Math.PI-.77,s===1?.77:Math.PI+.77);c.lineWidth=5;c.strokeStyle=col[0];c.stroke()
   }
   point(c,[-34,53,-5,3,-18,2,25,-62,7,-10,25,-13],white)
  })
 }
}
// Two hooked vines curl around the feet. Back and front passes enclose the opponent.
function vines(c,t,col,front,signature=false){
 const a=pulse(t,signature?-690:-222,0,signature?363:280,signature?735:611);if(!a)return;
 const growth=ease(t,signature?-690:-242,68),size=signature?1.12:1;
 place(c,815,517,a,0,size,()=>{
   const spiral=(u,s)=>[s*Math.cos(u*tau*1.25+.24)*(140-u*37),-u*184+Math.sin(u*tau*1.25+.24)*24];
   for(let s of [-1,1]){
    for(let j=0;j<60;j++){
     let u=j/60,v=Math.min(growth,(j+1.35)/60);if(u>=growth||front!==(s*Math.sin(u*tau*1.25+.24)>=0))continue;
     let [x,y]=spiral(u,s),[dx,dy]=spiral(v,s),d=1-u*.6;
     c.lineCap='round';
     for(let [w,o,color] of [[15,0,col[2]],[9,-2,col[1]],[2,-5,col[0]]]){
      c.lineWidth=w*d;c.beginPath();c.moveTo(x,y+o);c.lineTo(dx,dy+o);c.strokeStyle=color;c.stroke()
     }
     if(j%6===3)point(c,[x-7,y,x+3,y-26*d,x+10,y],col[0]);
     if(j%19===4)leaf(c,x,y-6,-1.12,s===1?20:16,col)
    }
   }
 })
}
function steal(c,t,x,y,col){
 if(t<0||t>782)return;
 for(let j=0;j<6;j++){
  let p=(t-j*50)/510;if(p<=0||p>=1)continue;
  const dx=772+(x-772)*p,dy=341+(y-341)*p-(j%2?111:-67)*Math.sin(Math.PI*p);
  halo(c,dx,dy,25,col[1]);star(c,dx,dy,Math.sin(Math.PI*p)**.6,10,col[0],p*4)
 }
}
// Crushing flash follows the seam rather than covering the closed trap.
function clack(c,x,y,t,r,col,scale){
 if(t< -104||t>275)return;
 place(c,x,y,pulse(t,-104,-27,35,241),r?1.57:0,scale,()=>{
  let d=(1-ease(t,-104,9))*66;
  for(let s of [-1,1]){
   point(c,[-52,s*(d+25),0,s*(d+13),52,s*(d+25),0,s*(d+2)],col[0]);
   point(c,[-29,s*(d+18),0,s*(d+10),29,s*(d+18),0,s*(d+3)],white)
  }
 })
}
function charge(c,x,y,t,a,col,alt){
 if(a<=0)return;
 place(c,x,y,a,0,1,()=>{
  halo(c,0,0,155,col[1],'74');
  for(let j=0;j<16;j++){
   const p=(j/16+t/940)%1,theta=j*2.4+p*3.1;
   let r=158*(1-p)+28;
   leaf(c,r*Math.cos(theta),r*.88*Math.sin(theta),theta+1.9,p*14+5,j%3?col:alt,Math.sin(p*Math.PI))
  }
 })
}


function sample(i,ms,radiant=false){
 const r=radiant,scale=sizeOf(r)/1254,m=moves[i],hit=ms-m.land,last=m.hits.at(-1)||0,pass=[],over=[],col=r?mint:lime,alt=plum;
 const base=r?379:376;
 let k=0,x=300,y=base,ghost=0;
 const win=(...v)=>pulse(ms,...v);
 function off(q,key='trap'){
  const [u,v]=anchors[+r][q][key];return [(627-u)*scale,(v-627)*scale]
 }
 function pos(q,key){const [dx,dy]=off(q,key);return [x+dx,y+dy]}
 if(ms<0){/* stationary ready pose */}
 else if(i===0){
   const t=ms%2100; k=t>=699&&t<1195?5:0;
   if(k===5){const [u,v]=pos(5); over.push(c=>star(c,u+16,v-30,pulse(t,736,840,866,1054),10,amber[0],.33))}
 }
 else if(m.kind==='melee'){
  let j=0;while(j<m.hits.length-1&&hit>=m.hits[j+1]-132)j++;
  const code=m.chain[j],t=hit-m.hits[j],end=hit-last,swift=i===9||i===3;
  const start=swift?169:99,run=win(start,325,414+last,794+last);
  const g=code==='D',cross=code==='X',q=g?13:cross?4:2,key=cross?'other':'blade';
  const [dx,dy]=off(q,key);
  const targetX=i===3?686:711;
  const lift=g?69:code==='U'?44:cross?(r?38:11):14;
  const up=j?pulse(t,-129,-46,7,164):win(96,232,248,424);
  x+=(targetX-300-dx)*run-15*win(0,85,start,266)-9*win(565+last,717+last,748+last,856+last);
  y-=(g?lift*up:lift*run);
  if(j&&t<0)x-=41*pulse(t,-132,-81,-63,5);
  if(swift)ghost=.75*win(start,217,293,340);
  k=ms<42?0:t< -69?(g?14:1):t<68?q:t<177?3:end<266?14:0;
  pass.push(c=>lines(c,x-42,y,win(start,start+82,316+last,418+last),col,swift?1.24:.7));
  for(let n=0;n<m.hits.length;n++){
   const z=hit-m.hits[n],mode=m.chain[n],contact=mode==='D'?13:mode==='X'?4:2;
   if(z< -107||z>420)continue;
   const pointY=base+off(contact,contact===4?'other':'blade')[1]-(mode==='D'?61:mode==='U'?44:mode==='X'?(r?38:11):14);
   const px=targetX,py=Math.min(457,pointY),angle=mode==='X'?-1.58:mode==='U'?-1.28:mode==='J'?-.72:.21;
   const size=i===3||i===6?.59:i===8?1.23:i===5?.89:1;
   if(mode!=='D')over.push(c=>arc(c,px,py,z,col,angle,size));
   else if(z>=0&&z<372){
    let progress=z/372;
    pass.push(c=>{oval(c,px,508,22+Math.sqrt(progress)*173,6+progress*24,col[1],5*(1-progress));for(let n=-3;n<=3;n++)leaf(c,px+n*38,515-Math.sin(progress*Math.PI)*(65+random(n)*37),n+progress,20,col,1-progress)})
   }
   over.push(c=>splash(c,px,py,z,col,size))
  }
 }else if(m.kind==='trap'){
  const surge=i===15,twice=i===12;
  const j=twice&&hit>186?1:0,z=hit-m.hits[j],tail=hit-last;
  const start=surge?1660:98,release=m.land+last+(surge?326:161),rush=win(start,m.land-5,release,release+(surge?503:405));
  const [dx,dy]=off(7);
  const bob=twice?pulse(hit,84,210,246,392):0;
  y-=(r?20:33)*rush+12*bob+(surge?22:10)*pulse(hit,surge?-377:-207,-98,-86,0);
  x+=(706-dx-300)*rush-43*bob-(surge?23:13)*win(0,start*.67,start, m.land-120);
  if(ms<40)k=0;
  else if(surge&&ms<1390)k=ms<400?14:ms<850?8:14;
  else k=z< -96?5:z< -12?6:z<(surge?301:twice&&j===0?111:161)?7:z<(surge?410:twice&&j===0?181:255)?6:z<(surge?566:376)?5:z<(surge?690:465)?14:0;
  pass.push(c=>lines(c,x-37,y,win(start,start+114,m.land-35,m.land+62),col,surge?1.32:.77));
  if(surge){
    const p=win(102,640,1470,1810);
    pass.push(c=>{charge(c,x,y-36,ms,p,col,alt);vines(c,hit,col,false,true)});
    over.push(c=>vines(c,hit,col,true,true));
    if(hit>147)over.push(c=>steal(c,hit-147,x,y-35,amber));
  }
  for(let n=0;n<m.hits.length;n++){
   const d=hit-m.hits[n],py=base+dy-(r?20:33),h=surge?1.3:twice?.84:1;
   if(d< -110||d>472)continue;
   over.push(c=>{
    clack(c,714,py,d,r,twice?amber:alt,h);
    splash(c,733,py,d,twice?amber:alt,.88*h,true);
    if(surge&&d>=0&&d<380){let f=d/380;oval(c,720,py,39+f*145,40+f*117,col[0],4*(1-f))}
   })
  }
 }else if(m.kind==='pollen'){
  k=ms<35?0:ms<118?5:hit-last<71?8:hit-last<200?14:0;
  const weight=win(40,152,301+last,605+last);
  x+=13*win(53,135,169,250)-15*win(168,242,369+last,546+last);
  y-=7*weight;
  const [u,v]=pos(8),color=i===2?plum:i===21?amber:col;
  pass.push(c=>charge(c,x,y,ms,.65*win(0,88,171,302),col,color));
  for(let delta of m.hits){
   let t=hit-delta;
   over.push(c=>{pollen(c,u+29,v,t,i,color);splash(c,763,350,t,color,i===2?.76:.57,i===2)})
  }
 }else if(m.kind==='snare'){
  k=ms<51?0:ms<145?1:ms<331?3:ms<655?9:ms<827?14:0;
  x+=32*win(85,225,548,854);
  pass.push(c=>{
   vines(c,hit,col,false);
   for(let j=0;j<10;j++){
    const t=ms-120-j*19;
    if(t>0&&t<354)leaf(c,420+36*j,509-42*Math.sin(Math.PI*t/354),-.68+Math.sin(j),18,col,1-t/354)
   }
  });
  over.push(c=>{vines(c,hit,col,true);splash(c,744,426,hit,col,.92)})
 }else if(i===16){
   let t=ms-520,amount=win(52,188,819,1135);
   k=ms<32?0:ms<139?14:ms<951?9:ms<1090?14:0;
   x-=19*pulse(t,0,61,86,247);
   over.push(c=>{
    place(c,x+110,y,amount,0,1,()=>{
     c.beginPath();c.arc(-82,0,135,-.94,.94);c.lineWidth=7;c.strokeStyle=col[1];c.stroke();
     for(let j of [-1,1])leaf(c,31,j*53,j*-1.10,68,col,.86)
    });
    splash(c,440,y,t,col,.67)
   })
 }else if(i===17){
  k=ms<201?10:ms<352?14:0;x-=39*win(0,58,128,351);y-=13*win(0,48,104,244)
 }else if(i===18){
  k=ms<47?0:ms<343?14:ms<822?8:0;
  over.push(c=>mend(c,x,y,win(37,176,722,1074),ms))
 }else if(i===19){
  k=ms<100?0:ms<258?14:12;
  y-=35*win(215,400,468,716);
  over.push(c=>{
   for(let j=0;j<17;j++){let t=(ms-260-random(j)*293)/983;if(t<0||t>=1)continue;
    let dx=x+(random(13+j)-.5)*360,dy=base-80-301*t+462*t*t;
    if(j%3===0)star(c,dx,dy,1-t,11,col[0],t*4);
    else leaf(c,dx,dy,j+t*8,11,j%2?col:['#ffabc4','#ff5775','#ba316c'],1-t)
   }
  })
 }else if(i===20){
  k=ms<212?10:ms<358?14:11;x-=34*win(0,90,183,393);
  y-=13*win(0,52,91,340)
 }
 function draw(list){return g=>{g.save();for(const f of list)f(g);g.restore()}}
 return {i,k,x,y,radiant,ms,ghost,under:draw(pass),over:draw(over)}
}

function rig(radiant=false){
 const width=sizeOf(radiant),dim=radiant?296:442;
 return {name:'Frillure',radiant,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
  frame(m,t,g,d,i=m.i){
    const ms=m.contact?(t<m.contact?t/m.contact*m.land:m.land+(t-m.contact)*(i===15?740:410)):
      i===17?(t-.88)*500:i===20?(t-.68)*850:i===19?t*800:i===0?t*1000:t*505;
    const s=sample(i,Math.round(ms*1e6)/1e6,radiant);
    return {ownEffects:true,k:s.k,x:s.x,y:radiant?s.y:s.y+width/2-146,centerY:s.y,width,height:width,rightInset:width/2,hit:m.contact,ghost:s.ghost,under:[()=>s.under(g)],fx:[()=>s.over(g)]};
  }}
}
const base=rig();
window.ScanbornStills?.register(base.name,moves,names,base.dims,base.frame,()=>rig(true));
})();
