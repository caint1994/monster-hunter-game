/* Scanborn final visual polish. Artwork and combat calculations remain untouched. */
(()=>{
"use strict";
const w=window,d=document,TAU=Math.PI*2;let g;
const clamp=(x)=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},rand=i=>{let z=Math.sin(i*127.1+311.7)*43758.5453;return z-Math.floor(z)};
function rgba(hex,a){return hex+Math.floor(clamp(a)*255).toString(16).padStart(2,'0')}
function rr(x,y,w,h,r,fill,stroke=null,sw=1){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=sw;g.stroke()}}
function pathline(p,col,w=1,a=1){g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore()}
function poly(p,fill,stroke=null,w=1){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function ellipse(x,y,rx,ry,col,w=1,a=1,rotation=0){g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.ellipse(x,y,rx,ry,rotation,0,TAU);g.stroke();g.restore()}
function arc(x,y,r,start,end,col,w=1,a=1){g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(x,y,r,start,end);g.stroke();g.restore()}
function dot(x,y,r,col,a=1){g.save();g.globalAlpha*=a;g.fillStyle=col;g.beginPath();g.arc(x,y,Math.max(.1,r),0,TAU);g.fill();g.restore()}
function glow(x,y,r,col,a=.6){g.save();g.globalAlpha*=a;let gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,rgba(col.slice(0,7),0));g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
function spark(x,y,r,c,a=1){g.save();g.globalAlpha*=a;poly([[x-r,y],[x-r*.18,y-r*.18],[x,y-r],[x+r*.18,y-r*.18],[x+r,y],[x+r*.18,y+r*.18],[x,y+r],[x-r*.18,y+r*.18]],c);g.restore()}
function gradient(x,y,x2,y2,stops){let gr=g.createLinearGradient(x,y,x2,y2);for(const [n,v] of stops)gr.addColorStop(n,v);return gr}
function bolt(x,y,x2,y2,col,seed,a=1){let p=[[x,y]];for(let i=1;i<8;i++){let u=i/8;p.push([x+(x2-x)*u+(rand(seed+i)-.5)*26,y+(y2-y)*u+(rand(seed+i+12)-.5)*20])}p.push([x2,y2]);pathline(p,col,10,a*.10);pathline(p,col,3,a*.6);pathline(p,'#f6ffff',.9,a);let z=p[3];pathline([z,[z[0]+13,z[1]-12],[z[0]+23,z[1]-8]],col,1,a*.85)}
function particleBurst(x,y,t,col,n=24,r=100,at=.9,dur=1.3){let q=clamp((t-at)/dur);if(t<at||q>=1)return;let a=Math.sin(Math.PI*q)**.7;for(let i=0;i<n;i++){let th=i*TAU/n+rand(i+6)*.4,d=(14+r*ease(q))*(.6+rand(i+20)*.6);let px=x+Math.cos(th)*d,py=y+Math.sin(th)*d*.82;pathline([[px,py],[px-Math.cos(th)*12*(1-q),py-Math.sin(th)*12*(1-q)]],col,1.2,a*.5);spark(px,py,1.5+rand(i+40)*4,col,a)}}
function fillRect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function line(pts,col,w=1,a=1){pathline(pts,col,w,a)}
function fillEllipse(x,y,rx,ry,col,a=1){g.save();g.globalAlpha*=a;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);g.fillStyle=col;g.fill();g.restore()}
function stars(t,col,n=30,w=334,h=360){for(let i=0;i<n;i++){let q=(t*.12+rand(i*3))%1,x=rand(i+120)*w+Math.sin(q*TAU+i)*7,y=h*(1-q);dot(x,y,1+rand(i+210)*1.8,col,Math.sin(q*Math.PI)*.48)}}
function terrain(points,col){poly(points,col)}
function mountain(t,layer,col,baseY,amp,seed){let pts=[[0,365]];for(let x=-20;x<=360;x+=20){let y=baseY-amp*(.48+.39*Math.sin(x*.041+seed)+.14*Math.cos(x*.13+seed*2));pts.push([x,y])}pts.push([334,365]);terrain(pts,col)}
function wave(y,t,amp,col,thick=1.8,seed=0){let pts=[];for(let x=-7;x<=341;x+=6)pts.push([x,y+amp*Math.sin(x*.042+t*2+seed)+amp*.34*Math.sin(x*.11-t*2)]);line(pts,col,thick)}
function tree(x,y,s,t,seed){g.save();g.translate(x,y);g.scale(s,s);let bend=4*Math.sin(t*2+seed);line([[0,0],[1,-22],[bend,-57]],'#294a42',5);line([[1,-23],[-15,-40],[-14+bend,-50]],'#294a42',2.5);for(let i=0;i<7;i++){let a=rand(seed+i*7),b=rand(seed+i*7+2),px=(a-.5)*48+bend,py=-44-b*32;fillEllipse(px,py,13+a*10,10+b*9,i%2?'#315b49':'#40715a',.86)}g.restore()}
function land(k,t){
 if(k==='water'){
  fillRect(0,0,334,365,gradient(0,0,0,365,[[0,'#142f48'],[.35,'#326578'],[.6,'#146375'],[1,'#0b3346']]));
  glow(245,70,120,'#a1e8e9',.26);fillEllipse(245,70,20,20,'#cce7d8',.7);
  mountain(t,0,'#254e62',143,36,5);mountain(t,1,'#1a4656',162,34,9);
  fillRect(0,165,334,200,gradient(0,160,0,365,[[0,'#287887'],[1,'#143c4f']]));
  for(let i=0;i<14;i++){let y=174+i*13;wave(y,t,2+i*.20,rgba('#9ce5e5',.10+i*.025),1+i*.055,i*.9)}
  terrain([[0,300],[62,281],[102,290],[151,315],[221,326],[334,311],[334,365],[0,365]],'#41605e');
  wave(305,t,5,'#b6eaf0',2);wave(312,t-.6,4,'#75b3b7',1.3);
  for(let i=0;i<16;i++){let x=rand(i+4)*334,y=336+rand(i+47)*26;fillEllipse(x,y,3+i%6,2+i%2,'#78918a',.55)}
  stars(t,'#c5fbff',16,334,225);
 }else if(k==='fire'){
  fillRect(0,0,334,365,gradient(0,0,0,365,[[0,'#2a1d2d'],[.4,'#703c30'],[.7,'#371f29'],[1,'#171b28']]));
  glow(178,166,168,'#fc6e36',.4);
  mountain(t,0,'#483442',126,65,3);terrain([[0,225],[57,179],[126,131],[158,83],[183,79],[201,126],[260,183],[334,231],[334,365],[0,365]],'#342a35');
  terrain([[122,134],[158,83],[183,79],[201,126],[187,117],[174,95],[159,112],[155,121]],'#753e32');
  for(let i=0;i<4;i++){let q=(t*.2+i*.25)%1;fillEllipse(167+q*30,87-q*66,18+q*34,9+q*17,'#926052',(1-q)*.27)}
  terrain([[0,272],[80,241],[120,256],[160,228],[219,248],[334,270],[334,365],[0,365]],'#231f2a');
  let pts=[[168,89],[167,128],[188,153],[179,191],[211,224],[183,259],[210,285],[173,312],[195,365]];
  line(pts,'#733e36',25);line(pts,'#ff7c35',14);line(pts,'#ffc269',5);
  for(let i=0;i<22;i++){let q=(t*.4+rand(i))%1,y=365-q*270,x=167+Math.sin(i*2.3+t)*66+(rand(i+11)-.5)*145;glow(x,y,7,'#ff9450',.20);dot(x,y,1+rand(i+30)*2,'#ffba68',(1-q)*.78)}
  for(let i=0;i<10;i++){let q=(t*.65+i*.1)%1;dot(180+Math.sin(q*10)*18,89+q*275,2.3,'#ffe2a0',.72)}
 }else if(k==='forest'){
  fillRect(0,0,334,365,gradient(0,0,0,365,[[0,'#132d39'],[.46,'#4e7768'],[1,'#152e30']]));
  glow(205,35,173,'#d5e9a4',.32);
  mountain(t,0,'#345b50',165,60,6);mountain(t,1,'#24463e',203,56,3);
  for(let i=0;i<14;i++){let x=rand(i+32)*334,y=178+rand(i+62)*75;tree(x,y,.8+rand(i+9)*.8,t,i*15)}
  terrain([[0,276],[66,245],[126,262],[188,240],[252,271],[334,252],[334,365],[0,365]],'#25453b');
  terrain([[98,365],[137,307],[184,277],[198,288],[166,318],[218,365]],'#637963');
  for(let i=0;i<15;i++){let x=rand(i+44)*334,y=276+rand(i+91)*80;tree(x,y,.22+rand(i+12)*.3,t,i*12)}
  for(let i=0;i<17;i++){let q=(t*.19+rand(i+77))%1,x=rand(i+12)*334+Math.sin(q*TAU+i)*35,y=q*340;g.save();g.translate(x,y);g.rotate(q*TAU+i);fillEllipse(0,0,5,2.4,i%2?'#a9cf73':'#dbd79b',.66);g.restore()}
  for(let i=0;i<5;i++){let x=68+i*48;poly([[x,0],[x+15,0],[x-40,232],[x-72,232]],'#d2edaa0c')}
 }else{
  fillRect(0,0,334,365,gradient(0,0,0,365,[[0,'#1c2b46'],[.5,'#344d65'],[1,'#182c41']]));
  for(let i=0;i<13;i++){let x=((rand(i+3)*420+t*(7+i%2*4))%420)-43,y=28+rand(i+45)*66;fillEllipse(x,y,40+rand(i+8)*40,14+rand(i+10)*17,'#7f91b2',.14)}
  mountain(t,0,'#35475e',186,65,3);terrain([[0,286],[55,217],[103,203],[139,145],[167,50],[183,140],[227,221],[269,209],[334,279],[334,365],[0,365]],'#27384e');
  terrain([[125,180],[167,50],[183,140],[200,172],[173,147],[154,118]],'#667887');
  terrain([[0,300],[60,278],[90,252],[156,277],[212,244],[334,288],[334,365],[0,365]],'#202f43');
  let q=t%3.1;if(q>.65&&q<.92){let a=Math.sin((q-.65)/.27*Math.PI);glow(160,112,90,'#b4e0ff',.24*a);bolt(220,4,166,113,'#d7e8ff',12,a);bolt(166,113,190,178,'#c6dcff',19,a*.6)}
  for(let i=0;i<44;i++){let q=(t*.9+rand(i+1))%1,x=((rand(i+87)*390-q*40)+390)%390,y=q*365;line([[x,y],[x-4,y+12]],'#afcef7',.8,.25)}
 }
}
const T=[
 ['Pyro','fire','#ff9660','Emberfang','Ember sparks and warm updrafts'],['Aqua','water','#6be4ff','Reefrazor','Bubbles and rippling water'],['Earth','earth','#deb17c','Cragclaw','Orbiting grit and stone fragments'],['Thunder','electric','#b5d8ff','Thundoraptor','Branching thunder and electric arcs'],['Frost','frost','#c1eeff','Frosttitan','Ice crystals and drifting snow'],['Leaf','leaf','#a7ed91','Mossback','Spinning leaves and pollen'],['Shadow','shadow','#b18bde','Smokewraith','Curling violet shadow wisps'],['Light','light','#ffe0a2','Luminala','Golden rays and luminous motes'],['Wind','wind','#9de8dc','Zephyris','Curving gusts and drifting feathers'],['Toxic','toxic','#b8e86d','Venomcoil','Venom droplets and vapor'],['Metal','metal','#d5e1ef','Steelarchon','Metal shards and glints'],['Psychic','psychic','#eab0ff','Psionyx','Orbiting telekinetic rings'],['Undead','undead','#9ce5c1','Mourveil','Ghost flames and soul wisps']
];
function arrow(x,y,r,c,a=1){g.save();g.globalAlpha*=a;poly([[x,y-r],[x+r*.7,y+r*.6],[x,y+r*.3],[x-r*.7,y+r*.6]],c);g.restore()}
function auraFx(kind,col,x,y,t,w=105,h=110,front=false){let a=t*1.15;for(let i=0;i<18;i++){const q=(t*(kind==='electric'?.65:.32)+rand(i+11))%1,th=i*TAU/18+a*.32;let X=x+Math.cos(th)*(w*(.76+.18*Math.sin(i*4+t))),Y=y+h*.65-q*h*1.6+Math.sin(th)*11;let opacity=Math.sin(q*Math.PI)*.68;if((Math.sin(th)>0)!==front)continue;
 if(kind==='fire'||kind==='undead'||kind==='shadow'){let c=kind==='undead'?'#c2ffdf':col;glow(X,Y,13,c,opacity*.38);g.save();g.globalAlpha=opacity;poly([[X-4,Y+5],[X-7,Y-1],[X-1,Y-12],[X+1,Y-6],[X+6,Y-1],[X+4,Y+5]],c);g.restore()}
 else if(kind==='water'||kind==='toxic'){ellipse(X,Y,2+rand(i)*6,2+rand(i)*6,col,1,opacity);dot(X-2,Y-2,1.1,'#f1ffdf',opacity*.7)}
 else if(kind==='earth'||kind==='metal'||kind==='frost'){g.save();g.globalAlpha=opacity;g.translate(X,Y);g.rotate(a+i);let r=3+rand(i+50)*5;poly([[0,-r],[r*.8,-r*.2],[r*.5,r],[ -r*.8,r*.5]],rgba(col,.55),col,.8);g.restore()}
 else if(kind==='leaf'){g.save();g.translate(X,Y);g.rotate(th+q*2);fillEllipse(0,0,7,3,col,opacity);line([[-5,0],[5,0]],'#e2ffcb',.8,opacity);g.restore()}
 else if(kind==='wind'){arc(X,Y,10+q*12,th,th+1.2,col,1.2,opacity)}
 else if(kind==='psychic'){ellipse(X,Y,6+q*5,3+q*2,col,1,opacity,th)}
 else spark(X,Y,2+rand(i)*4,col,opacity)
 }
 if(!front){glow(x,y+8,w*1.5,col,.13);ellipse(x,y+h*.77,w*.9,12,col,1.2,.28)}
 if(kind==='electric'&&front){let k=t%1.3;if(k<.33){let v=Math.sin(k/.33*Math.PI);bolt(x-w*.85,y-h*.7,x-w*.65,y+h*.6,col,Math.floor(t*7),v*.72);bolt(x+w*.7,y+h*.55,x+w*.93,y-h*.55,col,Math.floor(t*6)+41,v*.6)}}
 if(kind==='psychic'||kind==='light'){let theta=t*.9;arc(x,y+h*.75,w*.92,theta,theta+Math.PI*.8,col,1.6,.45)}
}
function crystalShape(x,y,w,h,col){poly([[x-w,y],[x-w*.65,y-h*.6],[x,y-h],[x+w*.65,y-h*.55],[x+w,y]],rgba(col,.39),rgba(col,.8),.8);poly([[x,y-h],[x,y],[x-w,y],[x-w*.65,y-h*.6]],rgba(col,.20));line([[x,y-h],[x,y]],col,.8,.6)}
function arenaLand(k,t,col){
 if(k==='water'||k==='fire'||k==='leaf'||k==='electric'){land(k==='leaf'?'forest':k==='electric'?'storm':k,t);return}
 const palette={earth:['#534637','#857159','#312b2a'],frost:['#29455c','#779bab','#b1d9e2'],shadow:['#20162c','#463554','#151826'],light:['#334661','#c9b78c','#9c8d71'],wind:['#34576a','#9bb7bd','#334d62'],toxic:['#25372e','#526b42','#263629'],metal:['#222d40','#4a5d6e','#1c2b37'],psychic:['#292243','#6a4d88','#231b36'],undead:['#202b30','#4f6c64','#172324']}[k];fillRect(0,0,334,365,gradient(0,0,0,365,[[0,palette[0]],[.52,palette[1]],[1,palette[2]]]));glow(218,83,130,col,.24);mountain(t,0,palette[0],177,88,7);mountain(t,1,palette[2],222,62,15);
 if(k==='earth'){for(let i=0;i<7;i++){let X=15+i*51;poly([[X-25,266],[X-18,111+rand(i)*68],[X+6,86+rand(i)*54],[X+21,151],[X+29,265]],i%2?'#6c5844':'#514637','#98816a',.8)}for(let j=0;j<25;j++){let q=(t*.2+rand(j))%1;dot((rand(j+4)*334+q*45)%334,90+rand(j+29)*240,1.6,'#dac59d',.3)}}
 if(k==='frost'){for(let i=0;i<9;i++)crystalShape(18+i*39,270+rand(i)*15,16+rand(i+2)*16,52+rand(i+7)*66,col);for(let j=0;j<48;j++){let q=(rand(j+14)+t*.16)%1;dot((rand(j)*334+q*33)%334,q*365,1.6,'#e9fbff',.65)}}
 if(k==='shadow'||k==='undead'){for(let i=0;i<6;i++){let x=i*62+10;poly([[x-15,271],[x-11,143],[x-5,119],[x+11,145],[x+14,271]],palette[0],rgba(col,.15));if(k==='undead'){rr(x-11,160,22,7,2,'#69837c');glow(x,144,20,col,.26);fillEllipse(x,143+Math.sin(t*2+i)*5,4,11,col,.54)}}for(let i=0;i<9;i++){let q=(t*.12+rand(i))%1;fillEllipse((rand(i+6)*390+q*70)%390-28,250+rand(i+37)*57,53,11,col,.065)}}
 if(k==='light'){for(let i=0;i<5;i++){let x=42+i*65;rr(x-9,108,20,166,2,'#b4a98d','#f9e9bc');rr(x-16,101,34,9,3,'#dfcfa9');poly([[x,20],[x+24,20],[x-53,265],[x-82,265]],'#ffefbe18')}glow(167,62,128,col,.3);stars(t,col,25)}
 if(k==='wind'){for(let i=0;i<7;i++){let q=(t*.08+rand(i))%1,x=q*420-45,y=50+rand(i+7)*99;fillEllipse(x,y,52,13,'#e7f5ea',.23)}for(let i=0;i<14;i++)wave(130+i*9,t*.6,6,col+'25',1,i)}
 if(k==='toxic'){for(let i=0;i<9;i++){let x=12+i*39;fillEllipse(x,268+rand(i)*36,35,12,'#91b947',.5);let q=(rand(i)+t*.3)%1;ellipse(x+Math.sin(t+i)*6,270-q*85,3+q*5,3+q*5,col,1,(1-q)*.6);fillEllipse(x,242-q*42,18,9,col,.09)}}
 if(k==='metal'){for(let i=0;i<6;i++){let x=14+i*64;rr(x,100+rand(i)*80,40,169,3,'#273644','#66849b');for(let j=0;j<4;j++)rr(x+5,180+j*15,30,4,1,j===Math.floor(t*2+i)%4?col:'#526b7b')}for(let i=0;i<5;i++)line([[0,93+i*13],[334,93+i*13]],'#8fa9be30',1)}
 if(k==='psychic'){for(let i=0;i<5;i++){let a=t*.12+i*TAU/5,x=167+Math.cos(a)*115,y=120+Math.sin(a)*48;crystalShape(x,y,11,31,col);ellipse(x,y-12,22,9,col,1,.5,a)}for(let j=0;j<3;j++)ellipse(167,138,55+j*31,28+j*14,col,1,.27,t*.14+j*.2);stars(t,col,32)}
}
function hit(x,y,t,col,at=.95,kind='slash'){let q=(t-at)/.55;if(q<0||q>1)return;let a=Math.sin(q*Math.PI);glow(x,y,52,col,a*.27);if(kind==='slash'){for(let j=0;j<3;j++)pathline([[x-34+j*12,y+29],[x-6+j*9,y-3],[x+28+j*7,y-35]],col,1.7+2*a,a)}else if(kind==='thunder'){bolt(x-70,y-95,x,y,col,31,a)}else if(kind==='bite'){arc(x,y-4,29,Math.PI*.02,Math.PI*.85,col,3,a);arc(x,y+2,29,Math.PI*1.02,Math.PI*1.85,col,3,a);for(let j=0;j<6;j++){let th=j*Math.PI/5;g.save();g.globalAlpha=a;poly([[x+Math.cos(th)*25,y+Math.sin(th)*24],[x+Math.cos(th+.1)*18,y+Math.sin(th+.1)*16],[x+Math.cos(th+.2)*25,y+Math.sin(th+.2)*24]],'#f5f9ff');g.restore()}}else if(kind==='beam'){line([[72,190],[x,y]],col,12,a*.25);line([[72,190],[x,y]],'#f4ffff',2,a)}else if(kind==='ground'){let Y=278;ellipse(x,Y,12+q*56,4+q*12,col,2,a);for(let j=0;j<7;j++){let th=j*TAU/7;let X=x+Math.cos(th)*45*q,YY=Y+Math.sin(th)*13*q;line([[x,Y],[x+Math.cos(th+.15)*20*q,Y+Math.sin(th+.15)*8*q],[X,YY]],'#d3b58d',1.8,a);g.save();g.globalAlpha=a;poly([[X-5,YY-12*q],[X,YY-23*q],[X+6,YY-9*q]],'#bc9770');g.restore()}}else{ellipse(x,y,15+q*38,12+q*27,col,2,a);for(let j=0;j<9;j++){let X=x+(rand(j)-.5)*54,Y=y+(rand(j+22)-.5)*50;glow(X,Y,9,col,a*.24);ellipse(X,Y,3+q*3,3+q*3,col,1.3,a)}}particleBurst(x,y,t,col,18,52,at,.7)}
const palette=Object.fromEntries(T.map(([,k,c])=>[k,c]));
const valid=k=>Object.hasOwn(palette,k)?k:'light';
const color=k=>palette[valid(k)];
const media=w.matchMedia('(prefers-reduced-motion: reduce)');
const blocked=()=>d.hidden||media.matches||d.documentElement.classList.contains('scanborn-reduced-motion')||d.getElementById('scannerSection')?.classList.contains('scanner-fullscreen');
const visible=n=>{if(!n?.isConnected||n.closest('[hidden]'))return false;const r=n.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<w.innerHeight&&r.right>0&&r.left<w.innerWidth};
const records=new Map(), health=new WeakMap(), timers=new Set();
const idleAssets=new Set(['Reefrazor','Thundoraptor','Krakenor']);
let frame=0,last=0,started=false;
function clean(n,record){record.canvas.remove();record.motion?.remove();n.classList.remove('polish-profile-idle','polish-profile-ready');records.delete(n);observer?.unobserve(n);if(n.classList.contains('polish-transient'))n.remove()}
const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(()=>wake()):null;
function layer(host,kind,draw,opts={}){
 if(!host)return;
 const old=records.get(host);if(old)clean(host,old);
 const canvas=d.createElement('canvas');canvas.className='polish-layer polish-'+kind;canvas.setAttribute('aria-hidden','true');canvas.dataset.effect=kind;
 canvas.width=opts.width||240;canvas.height=opts.height||240;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 host.classList.add('polish-host');host.append(canvas);
 records.set(host,{canvas,ctx,draw,opts,created:performance.now()});observer?.observe(host);wake();
}
function update(now){
 frame=0;let live=false;
 for(const [n,r] of records){
  if(!n.isConnected||(r.opts.duration&&now-r.created>r.opts.duration)){clean(n,r);continue;}
  const on=!blocked()&&visible(n)&&!(r.opts.battle&&d.querySelector('.battle-stage-3d')?.dataset.polishFast==='true');r.canvas.hidden=!on;
  if(r.opts.profile){
   n.classList.toggle('polish-profile-idle',on&&!idleAssets.has(r.opts.profile));
   if(on&&idleAssets.has(r.opts.profile)&&!r.motion){
    const img=d.createElement('img');img.className='polish-inspection-motion';img.alt='';img.setAttribute('aria-hidden','true');img.decoding='async';
    img.onload=()=>{if(img.isConnected&&!blocked()&&visible(n))n.classList.add('polish-profile-ready')};
    img.onerror=()=>{img.remove();r.motion=null;n.classList.remove('polish-profile-ready');r.opts.profile='fallback';};
    r.motion=img;n.append(img);img.src='assets/polish/'+r.opts.profile+'-idle.webp';
   }else if(!on&&r.motion){r.motion.remove();r.motion=null;n.classList.remove('polish-profile-ready')}
  }
  if(!on)continue;live=true;
  if(now-last<80)continue;
  g=r.ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,r.canvas.width,r.canvas.height);
  try{r.draw((now-r.created)/1000);}catch(e){console.warn('Scanborn polish skipped',e);clean(n,r)}
 }
 if(now-last>=80)last=now;
 if(live&&!blocked())frame=w.requestAnimationFrame(update);
}
function wake(){if(!frame)frame=w.requestAnimationFrame(update)}
function section(){if(blocked()){for(const [n,r] of records){r.canvas.hidden=true;r.motion?.remove();r.motion=null;n.classList.remove('polish-profile-ready','polish-profile-idle')} for(const id of timers)clearTimeout(id);timers.clear();for(const [n,r] of records)if(r.opts.duration)clean(n,r);for(const node of d.querySelectorAll('.polish-impact,.polish-ko,.polish-story,.polish-start,.polish-camera'))node.classList.remove('polish-impact','polish-ko','polish-story','polish-start','polish-camera')}wake()}
function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(!blocked())fn()},ms);timers.add(id)}
function rarityFx(r,t){
 if(!['Epic','Legendary','Mythical'].includes(r))return;
 const c=r==='Epic'?'#c79aff':r==='Legendary'?'#ffd37d':'#f1b6ff';
 ellipse(120,211,92,11,c,1.2,.48);
 for(let j=0;j<12;j++){const a=t*.75+j*TAU/12;const tint=r==='Mythical'?['#b9eaff','#f4c3ff','#ffe1a4'][j%3]:c;spark(120+Math.cos(a)*94,120+Math.sin(a)*93,2+rand(j)*3,tint,.44)}
 if(r==='Legendary')for(let j=0;j<5;j++)spark(120+(j-2)*14,28+Math.abs(j-2)*6,3,c,.65);
}
function creature(art,monster,type,profile=false){
 if(!art||!monster)return;
 const types=(Array.isArray(type)?type:[type]).filter(k=>Object.hasOwn(palette,k));
 const k=valid(types[0]),secondary=types[1],r=monster.rarity;
 art.dataset.polishElement=k;art.dataset.polishSecondary=secondary||'';art.dataset.polishRarity=r||'';
 // Battle artwork keeps its native motion and event effects, but no passive rarity/element aura.
 if(art.classList.contains('battle-artwork')||art.closest('.battle-stage-3d')){const old=records.get(art);if(old)clean(art,old);return;}
 layer(art,'aura',t=>{auraFx(k,color(k),120,111,t,90,95,false);auraFx(secondary||k,color(secondary||k),120,111,t,90,95,true);rarityFx(r,t)},profile?{profile:monster.name}:{battle:art.classList.contains('battle-artwork')});
}
function arena(stage,type){if(!stage)return;let k=valid(type);if(stage.dataset.polishArena===k&&records.has(stage)){wake();return;}stage.dataset.polishArena=k;layer(stage,'arena',t=>arenaLand(k,t,color(k)),{width:334,height:365,battle:true})}
function expedition(runner,type){if(!runner)return;const k=valid(type);const motion=runner.dataset.motion;const c=motion==='walk'?'#d9bd94':color(k);
 layer(runner,'contact',t=>{for(let j=0;j<8;j++){let q=(t*1.3+j/8)%1;let x=120-q*65+(rand(j)-.5)*28,y=200-q*20;
 if(motion==='swim'){ellipse(x,y,4+q*15,2+q*5,c,1,(1-q)*.65)}
 else if(motion==='flight'){line([[x,y-70],[x-12,y-62]],c,1.5,(1-q)*.7)}
 else{fillEllipse(x,y,3+q*6,2+q*3,k==='fire'?color(k):c,(1-q)*.36);fillEllipse(x-7,218,4,2,'#202822',(1-q)*.7)}}
 if(motion==='flight'&&k==='electric'&&t%1<.3)bolt(65,150,125,180,c,Math.floor(t*7),.5);
 },{duration:2800});
}
function transient(host,kind,draw,duration){
 if(!visible(host)||blocked())return;
 const n=d.createElement('div');n.className='polish-transient';n.setAttribute('aria-hidden','true');host.classList.add('polish-host');host.append(n);
 layer(n,kind,draw,{duration});later(()=>n.remove(),duration+40);
}
function impact(host,{type,move,critical,strong,delay=0}){
 const art=host?.querySelector('.creature-artwork');if(!art||blocked())return;
 const k=valid(type),c=type==='neutral'?'#ffd37b':color(k);
 const kind=/quake|slam|crush|stomp/i.test(move)?'ground':k==='electric'&&type!=='neutral'?'thunder':/bite|fang|jaw/i.test(move)?'bite':/beam|ray|laser/i.test(move)?'beam':type==='neutral'?'slash':'energy';
 later(()=>{if(!art.isConnected||!visible(art))return;
 transient(art,'damage',t=>{if(kind==='thunder'){let q=t/.55;if(q<1){bolt(34,30,173,156,c,Math.floor(t*9),Math.sin(q*Math.PI));particleBurst(120,120,t,c,12,52,0,.65)}}else hit(120,105,t,c,0,kind)},720);
 if(critical||strong){const stage=host.closest('.battle-stage-3d');const canvas=stage?.querySelector('.polish-arena');if(canvas){canvas.classList.remove('polish-camera');void canvas.offsetWidth;canvas.classList.add('polish-camera');later(()=>canvas.classList.remove('polish-camera'),560)}}
 },delay);
}
function hp(host,battle,monster,value,fast=false){
 const old=health.get(host);health.set(host,{battle,monster,value});if(!old||old.battle!==battle||old.monster!==monster||old.value<=0||value>0||fast||blocked())return;
 const art=host.querySelector('.creature-artwork');if(!art)return;
 transient(art,'knockout',t=>{const q=t/1.2;if(q>=1)return;ellipse(120,190,20+q*78,5+q*15,'#d5edff',1.5,(1-q)*.65);particleBurst(120,140,t,'#c7e8ff',22,85,0,1.2)},1250);
}
function story(scene,portrait){if(!portrait||portrait.hidden||blocked())return;const img=portrait.querySelector('img');if(!img)return;img.classList.remove('polish-story');void img.offsetWidth;img.classList.add('polish-story');later(()=>img.classList.remove('polish-story'),800)}
function startup(){if(started)return;started=true;if(blocked())return;const host=d.querySelector('.game-header h1');if(!host)return;host.classList.add('polish-start');later(()=>host.classList.remove('polish-start'),1500);transient(host,'startup',t=>{const q=t/1.45;if(q>=1)return;for(let j=0;j<4;j++)ellipse(120,120,25+q*95+j*8,9+q*30+j*4,'#a4eaff',1.4,(1-q)*.72,t*.3+j*.2);particleBurst(120,120,t,'#a4eaff',20,92,0,1.4)},1500)}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Scanborn cosmetic polish unavailable',e)}};
w.ScanbornPolishFX=Object.freeze(Object.fromEntries(Object.entries({creature,arena,expedition,impact,hp,story,startup,section}).map(([k,f])=>[k,safe(f)])));
d.addEventListener('visibilitychange',section);if(media.addEventListener)media.addEventListener('change',section);else media.addListener?.(section);if(typeof MutationObserver==='function')new MutationObserver(section).observe(d.documentElement,{attributes:true,attributeFilter:['class']});
d.addEventListener('scroll',wake,{passive:true,capture:true});w.addEventListener('resize',wake,{passive:true});
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',startup,{once:true});else startup();
})();
