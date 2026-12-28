/* Scanborn approved battle effects — cosmetic only; combat state is authoritative. */
(() => {
'use strict';
const canvas=document.getElementById('battleConditionFX');
if(!canvas)return;
const stage=canvas.parentElement,g=canvas.getContext('2d');
if(!g)return;
const media=window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced=()=>media.matches||!!document.documentElement?.classList?.contains?.('scanborn-reduced-motion');
const ids=['player','enemy'];
const nodes=ids.map(side=>document.getElementById(side+'BattleMonster'));
const valid=new Set(['burn','poison','paralysis','freeze','rooted','blindness','confusion','sleep','bleeding','armour','disruption','jam']);
const aliases={'armour break':'armour','signal jam':'jam'};
const normalize=kind=>aliases[kind]||kind;
let battle=null,active=[null,null],events=[],frame=null,last=-Infinity;
const now=()=>performance.now();
const TAU=Math.PI*2, clamp=(x)=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),rand=i=>{let x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function path(points,color,w=1.4,alpha=1){g.save();g.globalAlpha*=alpha;g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore()}
function ball(x,y,r,col,alpha=1){g.save();g.globalAlpha*=alpha;g.fillStyle=col;g.beginPath();g.arc(x,y,Math.max(.05,r),0,TAU);g.fill();g.restore()}
function glow(x,y,r,col,alpha=1){g.save();g.globalAlpha*=alpha;let gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function ellipse(x,y,rx,ry,col,w,alpha=1){g.save();g.globalAlpha*=alpha;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.stroke();g.restore()}
function poly(p,fill,stroke,w=.8){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function spark(x,y,r,c,alpha=1){path([[x-r,y],[x+r,y]],c,.9,alpha);path([[x,y-r],[x,y+r]],c,.9,alpha)}
function bolt(x,y,x2,y2,seed,col='#a6daff'){let p=[[x,y]],dx=x2-x,dy=y2-y;for(let i=1;i<8;i++){let u=i/8,j=(rand(seed+i)-.5)*24;p.push([x+dx*u+j,y+dy*u+(rand(seed+10+i)-.5)*9])}p.push([x2,y2]);path(p,col,7,.13);path(p,col,3,.55);path(p,'#f5fbff',1.15,.95);let a=p[3],b=p[5];path([a,[a[0]-12,a[1]+13],[a[0]-19,a[1]+9]],col,1,.7);path([b,[b[0]+14,b[1]-7],[b[0]+23,b[1]+3]],col,1,.7)}
function crystal(x,y,r,angle){g.save();g.translate(x,y);g.rotate(angle);poly([[-r*.5,0],[0,-r*1.9],[r*.46,-r*.25],[r*.45,r*.65],[0,r],[-r*.5,r*.45]],'#4c9dcbdc','#c5f6ff',.8);poly([[0,-r*1.9],[0,r],[r*.45,r*.65],[r*.46,-r*.25]],'#b5ecffbb');path([[0,-r*1.9],[0,r]],'#f5ffff',.7,.7);g.restore()}
// Conditions are anchored to the current fighter's artwork in a 166 × 158
// space. Keep most of the motion at the edges, clear of the fighter's face.
function glint(x,y,r,color,alpha=1){
 g.save();g.translate(x,y);g.globalAlpha*=clamp(alpha);
 poly([[0,-r],[r*.2,-r*.19],[r*.8,0],[r*.2,r*.18],[0,r],[-r*.2,r*.18],[-r*.8,0],[-r*.2,-r*.19]],color);
 g.restore();
}
function streak(points,edge,core,width,alpha=1){
 path(points,edge,width*2.7,alpha*.22);
 path(points,edge,width,alpha);
 path(points,core,width*.38,alpha);
}
function flameTongue(w,h,tip,sway,fill){
 g.beginPath();g.moveTo(-w*.8,2);
 g.bezierCurveTo(-w*1.22,-h*.25,-w*.34,-h*.43,-w*.74,-h*.63);
 g.quadraticCurveTo(-w*.25,-h*.55,-w*.2,-h*.44);
 g.bezierCurveTo(w*.5+sway,-h*.69,tip-w*.66,-h*.83,tip,-h);
 g.bezierCurveTo(tip-w*.18,-h*.75,w*.94+sway,-h*.65,w*.61,-h*.29);
 g.quadraticCurveTo(w*.96,-h*.37,w*1.06,-h*.46);
 g.quadraticCurveTo(w*1.04,1,w*.51,3);
 g.quadraticCurveTo(-w*.1,7,-w*.8,2);g.fillStyle=fill;g.fill();
}
function burnFx(t){
 for(let i=0;i<7;i++){
  const beat=t*7+i*2.4,side=(i-3)/3;
  const w=8+rand(i)*4,h=(18+22*side*side)*(1+.17*Math.sin(beat))*(.45+.55*ease(t*4));
  const tip=Math.sin(beat*.7)*6+side*4,bend=4*Math.cos(beat);
  g.save();g.translate(52*side,60-10*side*side+Math.sin(beat*.5)*2);
  glow(0,-8,24,'#ff4a1168');
  flameTongue(w,h,tip,bend,'#ff4518ed');
  flameTongue(w*.71,h*.74,tip*.68,bend*.65,'#ff9e20');
  flameTongue(w*.42,h*.49,tip*.42,bend*.4,'#fff6b5');
  g.restore();
 }
 for(let i=0;i<19;i++){
  const q=(t*(.58+.37*rand(19+i))+rand(i))%1,side=i%2===0?-1:1;
  const x=side*(18+rand(44+i)*42)+Math.sin(q*6+i)*6,y=56-q*(52+62*rand(i+23));
  const a=Math.sin(q*Math.PI);
  path([[x,y],[x+Math.cos(q*6+i)*1.8,y-2-4*rand(i)]],'#ff6d24',2.2,a);
  ball(x,y-3,1.25,'#ffef8f',a);
 }
}
function poisonFx(t){
 // Translucent globules swell, pinch and pop into smaller falling beads.
 for(let i=0;i<12;i++){
  const q=(t*(.46+.22*rand(i))+i/12)%1,u=Math.min(1,q/.81);
  const x=(i%2?-1:1)*(23+rand(i+30)*31)+Math.sin(u*5+i)*8,y=60-(.6*u+.4*u*u)*(62+rand(i+72)*67);
  const r=(3.6+rand(i+47)*6)*(.5+.5*u);
  g.save();g.globalAlpha*=clamp(q*8);
  if(q<.81){
   g.translate(x,y);g.scale(1+.07*Math.sin(t*8+i),1-.07*Math.sin(t*8+i));
   glow(0,0,2.1*r,'#97f34444');
   ball(0,0,r,'#102e27',.8);ball(0,r*.16,r*.85,'#46b351',.78);
   ball(.16*r,-.2*r,r*.68,'#286d50',.8);
   ellipse(0,0,r,r,'#c6fb67',1.25);
   lineArc(0,0,r*.68,r*.68,3.66,4.69,'#f4ffcd',1.65);
   ball(.4*r,.32*r,1.15,'#c9ff83');
  }else{
   const v=(q-.81)/.19;
   ellipse(x,y,r*(1+v),r*(1+v),'#daff8e',1.45,1-v);
   for(let j=0;j<5;j++){
    const a=j*TAU/5+i,d=r*(1+1.25*v);
    ball(x+d*Math.cos(a),y+d*Math.sin(a)+10*v*v,1.85-v,'#c8ff73',1-v);
   }
  }
  g.restore();
 }
}
function paralysisFx(t){
 // One short discharge travels down each flank. Hold the branch geometry
 // during each strike, then let the afterimage decay before the next.
 for(const dir of [-1,1]){
  const phase=t*1.36+(dir<0?.5:0),q=phase%1,seed=Math.floor(phase)*18+dir*11;
  const voltage=.28+.72*Math.sin(Math.PI*clamp(q*1.24))**2;
  const pts=[];
  for(let i=0;i<10;i++){
   const d=46+(i%2?9:-6)+rand(seed+i)*12+Math.sin(t*4+i)*3;
   pts.push([dir*d,-57+12*i+rand(seed+20+i)*8]);
  }
  const n=2+Math.min(8,Math.floor(q*26));
  streak(pts.slice(0,n),'#ffb51e','#ffffd3',3.7,voltage);
  for(let i=2;i<n;i+=3){
   const [x,y]=pts[i];
   streak([[x,y],[x-dir*14,y-1],[x-dir*10,y+6],[x-dir*23,y+14]],'#ffe054','#fefff1',1.9,voltage);
  }
  const [x,y]=pts[n-1];glint(x,y,8,'#fff49b',voltage);
  const h=6*Math.sin(t*6+dir);
  g.save();g.translate(dir*58,h-39);
  poly([[-1,-10],[8,-10],[1,-1],[6,-1],[-6,12],[-2,2],[-8,2]],'#ffcf2b','#fff6b4',1.2);
  g.restore();
 }
}
function frozenFx(t){
 for(let i=0;i<9;i++){
  const side=(i-4)/4,u=ease((t-.026*Math.abs(i-4))*4.5);
  const h=(16+side*side*30+rand(i+5)*14)*u,w=(7+rand(i)*5)*u;
  if(u<=0)continue;
  g.save();g.translate(side*52,62-12*side*side+rand(i)*3);g.rotate(side*.34);
  const peak=[-w*.2,-h],left=[-w,-h*.51],right=[w,-h*.68],foot=[w*.24,-h*.35];
  poly([[-w*.6,0],left,peak,right,[w*.8,0]],'#267dc7de','#a9f8ff',1);
  poly([left,peak,foot],'#8be7fb');
  poly([peak,right,foot],'#e0fcff');
  poly([right,foot,[w*.3,0],[w*.8,0]],'#73c7ffbb');
  path([peak,foot,[w*.3,0]],'#efffff',1);
  const light=Math.sin(i*1.75+t*4.4);
  if(light>.32)glint(peak[0],peak[1],7*light,'#f6ffff',light);
  g.restore();
 }
 for(let i=0;i<11;i++){
  const q=(rand(i)+t*.36)%1,x=(i%2?1:-1)*(37+rand(i+90)*30)+Math.sin(q*6+i)*6,y=-63+q*103;
  glint(x,y,1.6+3*rand(i),'#bcf9ff',Math.sin(Math.PI*q));
 }
}
function rootedFx(t){
 // Each tip grows along its own curved stem before the two leaves unfold.
 for(const dir of [-1,1])for(let j=0;j<3;j++){
  const u=ease((t-j*.06)*2.1),phase=t*2+j*2+dir;
  if(u<=0)continue;
  const points=[];
  for(let k=0;k<=14;k++){
   const v=k/14*u;
   points.push([dir*(6+j*15+v*22+Math.sin(v*TAU+dir+j)*9+Math.sin(phase)*v*3),62-j*2-v*(17+j*16)]);
  }
  path(points,'#102d29',7.6);path(points,'#6c9532',5.5);
  path(points.map(([x,y])=>[x+1,y-1]),'#c6ea71',1.4);
  const [x,y]=points[14],s=ease((t-j*.06-.18)*4);
  if(s<=0)continue;
  for(const branch of [-1,1]){
   g.save();g.translate(x,y);g.scale(branch*s,s);g.rotate(.12*Math.sin(phase+branch));
   const rise=branch===dir?9:16;
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(1,-rise-2,13,-rise);
   g.quadraticCurveTo(10,1,0,0);g.fillStyle=branch===dir?'#77c333':'#40b562';g.fill();
   g.strokeStyle='#c5f58a';g.lineWidth=1;g.stroke();
   path([[0,0],[8,-rise*.67]],'#d5ffab',1);g.restore();
  }
 }
}
function darknessFx(t){
 // The portrait is mirrored for the player's side by the existing renderer.
 g.translate(-39,-27+Math.sin(t*3)*3);
 for(let i=0;i<8;i++){
  const q=(t*.46+i/8)%1,x=22-42*q,y=Math.sin(q*6+i)*7;
  glow(x,y,13+rand(i)*10,'#140e2af2',Math.sin(q*Math.PI));
  lineArc(x,y,6,4,t+i,t+i+2.8,'#9879dd',1.1,Math.sin(q*Math.PI)*.72);
 }
 const lift=13*(.8+.2*Math.cos(t*4));
 g.beginPath();g.moveTo(-17,0);g.quadraticCurveTo(0,-lift,17,0);g.quadraticCurveTo(0,lift,-17,0);
 g.fillStyle='#261b46';g.fill();g.strokeStyle='#d6b6ff';g.lineWidth=2;g.stroke();
 ball(0,0,4.5,'#a58af8');ball(0,0,2,'#291349');
 path([[-13,-12],[13,12]],'#1d1028',6);
 path([[-13,-12],[13,12]],'#f0d8ff',2.6);
}
function dizzyFx(t){
 g.translate(0,-56+Math.sin(t*3)*3);
 for(let i=0;i<3;i++){
  const an=t*2.9+i*TAU/3,d=Math.sin(an),r=9+d*2;
  const x=Math.cos(an)*48,y=d*12;
  lineArc(0,0,48,12,an-1.35,an,'#dd87ff',1.6,.5);
  glint(Math.cos(an-.59)*48,Math.sin(an-.59)*12,4,'#ffdf8b');
  const pts=[];
  for(let k=0;k<=34;k++){
   const v=k/34,a=v*TAU*1.64+t*3.4;
   pts.push([x+Math.cos(a)*r*v,y+Math.sin(a)*r*v]);
  }
  path(pts,'#552a78',5.2);path(pts,'#fbd1ff',2.8);
  glint(x,y,2.1,'#fff7ce');
 }
}
function sleepFx(t){
 g.save();g.translate(41,-23+3*Math.sin(t*3));g.rotate(-.22);
 g.beginPath();g.moveTo(5,-15);g.bezierCurveTo(-19,-16,-15,19,9,11);
 g.bezierCurveTo(-3,9,-5,-9,5,-15);g.fillStyle='#ffe49a';g.fill();
 g.lineWidth=1.2;g.strokeStyle='#fffad9';g.stroke();g.restore();
 for(let i=0;i<3;i++){
  const q=(t*.44+i/3)%1;
  const x=47-q*40+Math.sin(q*7)*6,y=-21-43*q;
  g.save();g.globalAlpha*=clamp(Math.sin(q*Math.PI)*1.5);
  g.translate(x,y);g.rotate(.21*Math.sin(q*TAU));g.scale(.57+.6*q,.57+.6*q);
  const z=[[-6,-7],[6,-7],[-6,7],[6,7]];
  path(z,'#232b6e',6);path(z,'#c5d4ff',3.5);
  glint(12,-5,3.4,'#ffecac');g.restore();
 }
}
function bleedingFx(t){
 // Pulse of red energy with a trailing pair of cuts, no blood or wounds.
 for(let i=0;i<3;i++){
  const q=(t*.71+1-.085*i)%1,x=i*15-15,y=40-3*i;
  const v=ease(q*3);
  g.save();g.translate(x,y);g.rotate(.82);
  g.globalAlpha*=.25+.75*Math.sin(Math.PI*q);
  g.beginPath();g.moveTo(0,23);g.quadraticCurveTo(-10,5,0,23-52*v);
  g.quadraticCurveTo(2,1,0,23);g.fillStyle='#f22154';g.fill();
  path([[0,21],[-2,6],[0,23-50*v]],'#ffbfcb',1.8);
  glint(0,23-50*v,5,'#ffecda');g.restore();
 }
 for(let i=0;i<14;i++){
  const q=(t*.7+rand(i))%1;
  const x=(i%2?1:-1)*(23+q*28)+Math.sin(i)*7,y=31-40*q+q*q*70-rand(i+9)*48;
  g.save();g.translate(x,y);g.rotate(Math.sin(i)*.6);g.globalAlpha*=Math.sin(q*Math.PI);
  poly([[0,-6],[3,1],[0,5],[-3,1]],'#f3295f','#ff9caa',1);
  path([[0,-3],[-1,1]],'#fffbcf',1);g.restore();
 }
}
function brokenArmourFx(t){
 const q=t*.69%1,gap=2+ease(q*5)*(1-q)*6;
 g.translate(0,40);
 for(const dir of [-1,1]){
  g.save();g.translate(dir*gap,dir*gap*.34);g.rotate(dir*gap*.024);g.scale(dir,1);
  const crack=[[0,-21],[dir*4,-8],[-dir*4,-2],[dir*3,1],[-dir*1,9],[0,23]];
  poly([...crack,[14,12],[20,0],[20,-15]],'#455875','#f6be76',1.8);
  poly([[7,-12],[16,-10],[15,0],[10,10],[6,13],[9,1]],'#a2bbd3');
  path([[1,-18],[17,-13],[17,-3]],'#ffe9ba',1.7);
  path(crack,'#ff9950',3.4);path(crack,'#fff7d9',1.5);
  g.restore();
 }
 for(let i=0;i<10;i++){
  const v=(q+rand(i))%1;
  const x=(i%2?1:-1)*(21+v*(15+rand(i+5)*27)),y=4-v*60+v*v*74-rand(i+21)*24;
  g.save();g.translate(x,y);g.rotate(v*6+i);g.globalAlpha*=Math.sin(v*Math.PI);
  poly([[-3,-5],[5,-1],[3,5],[-4,1]],'#809cc1','#ffbd63',1.3);
  poly([[-3,-5],[5,-1],[-1,1]],'#ffefd1');g.restore();
 }
}
function disruptionFx(t){
 for(let i=0;i<7;i++){
  const q=(i/7+t*.65)%1,side=i%2?1:-1;
  const x=side*(54-36*q*q),y=57-27*q-12*rand(i)-19*Math.sin(q*Math.PI);
  const r=4+rand(i+21)*4;
  g.save();g.translate(x,y);g.globalAlpha*=Math.sin(Math.PI*q);
  path([[side*18,3],[side*8,-2],[0,0]],'#cb8dff',1.7,.8);
  g.rotate(t*2+i);
  poly([[0,-r*1.3],[r,1],[0,r*1.4],[-r,1]],'#9254dc','#efbdff',1.3);
  poly([[0,-r*1.3],[r,1],[0,r*.4]],'#fbefff');g.restore();
 }
 for(let i=0;i<5;i++){
  const q=(t*.64+i*.2)%1,y=37+7*i+Math.sin(t*6+i)*1.3;
  const x=10+q*22;
  for(const dir of [-1,1]){
   path([[dir*(x+22),y],[dir*(x+4),y],[dir*x,y-4],[dir*6,y-4]],'#bf73ff',2.2,.42);
  }
 }
 const r=10+Math.sin(t*6)*2;
 hex(0,46,r,'#f3c5ff',1.5,.9,'#5e2386');
 path([[-5,42],[5,51]],'#ffd1f9',2.3);path([[-5,51],[5,42]],'#ffd1f9',2.3);
}
function jamFx(t){
 for(let i=0;i<10;i++){
  const q=(i/10+t*.44)%1,y=-53+108*q,dir=i%2?-1:1;
  const x=dir*(34+rand(i*31+Math.floor(t*5))*27),w=10+rand(i)*15;
  const a=Math.sin(q*Math.PI);
  path([[x,y],[x-dir*w*.4,y],[x-dir*(w*.4+3),y+4],[x-dir*w,y+4]],'#53ffe9',1.6,a*.8);
  path([[x,y+4],[x-dir*6,y+4]],'#fe69ca',2.3,a);
 }
 g.translate(32,-35);
 for(let j=0;j<3;j++){
  const r=9+j*7,a=.55+.45*Math.sin(j-t*6)**2;
  lineArc(0,0,r,r,3.86,5.57,'#0d354a',6,a);
  lineArc(0,0,r,r,3.86,5.57,'#84fff4',3.4,a);
 }
 ball(0,0,3.4,'#dafff9');
 const slash=[[-17,-25],[13,3]];
 path(slash,'#082835',6);path(slash,'#ff82b9',3);
}
const conditionPainters={burn:burnFx,poison:poisonFx,paralysis:paralysisFx,freeze:frozenFx,rooted:rootedFx,
 blindness:darknessFx,confusion:dizzyFx,sleep:sleepFx,bleeding:bleedingFx,armour:brokenArmourFx,disruption:disruptionFx,jam:jamFx};
function conditionFx(key,x,y,t,alpha){
 g.save();g.translate(x,y);g.globalAlpha*=alpha;
 conditionPainters[key](Math.max(0,t));g.restore();
}
function iceBreak(q){
 for(let i=0;i<15;i++){
  const side=(i-7)/7;
  const x=side*(46+25*q),y=56-side*side*18-q*(63+50*rand(i))+q*q*76;
  g.save();g.globalAlpha*=1-q;
  crystal(x,y,(4+rand(i+19)*4)*(1-.65*q),side*(1+q*5));
  glint(x+5,y-6,4,'#efffff');g.restore();
 }
}
// Burning Spirit retains its existing passive activation.
function blazeFx(x,y,t){
  for(let i=0;i<10;i++){let q=(t*.85+rand(i))%1,px=x+(rand(i+21)-.5)*112,py=y+54-q*40,sz=10+rand(i+35)*20,sw=Math.sin(t*8+i)*8;glow(px,py-7,17,'#ff5a2229',.8);let gr=g.createLinearGradient(px,py-sz-12,px,py+4);gr.addColorStop(0,'#ff9d3500');gr.addColorStop(.28,'#ff5418df');gr.addColorStop(.64,'#ff8d26ef');gr.addColorStop(1,'#ffe5a0ef');g.beginPath();g.moveTo(px-6,py+5);g.bezierCurveTo(px-15,py-5,px-4,py-12,px-6+sw*.6,py-18);g.bezierCurveTo(px+2,py-14,px+2+sw,py-sz-7,px+sw,py-sz-12);g.bezierCurveTo(px+11+sw,py-sz,px+12,py-12,px+7,py+4);g.quadraticCurveTo(px,py+9,px-6,py+5);g.fillStyle=gr;g.fill();g.beginPath();g.moveTo(px-3,py+4);g.quadraticCurveTo(px-5,py-6,px+sw*.4,py-sz*.48);g.quadraticCurveTo(px+7,py,px+3,py+4);g.fillStyle='#fff0b4b8';g.fill();}
  for(let i=0;i<25;i++){let q=(t*.6+rand(i+60))%1,px=x+(rand(i+90)-.5)*125+Math.sin(q*5+i)*6,py=y+68-q*135;ball(px,py,1+rand(i)*1.8,'#ffd78f',Math.sin(q*Math.PI));}
}
function bursts(x,y,t,c,mode='up'){let sign=mode==='down'?-1:1;for(let i=0;i<19;i++){let q=(t*.65+rand(i))%1,a=i*TAU/19,px=x+Math.cos(a)*(29+rand(i+20)*33),py=y+sign*(40-q*103);spark(px,py,1.7+rand(i)*2,c,Math.sin(q*Math.PI));}for(let i=0;i<3;i++){let q=(t*.7+i*.33)%1,py=y+sign*(44-q*100);path([[x-12,py+sign*6],[x,py-sign*5],[x+12,py+sign*6]],c,2.2,Math.sin(q*Math.PI));}}

const fieldColors={shards:'#c4d9f3',mist:'#a5db64',gravity:'#c5a2ff',mine:'#69e5ff'};
const surgeColors={fire:'#ff8a44',water:'#75defd',earth:'#e1bd80',electric:'#f6d76e',frost:'#b1f5ff',leaf:'#9cdb72',shadow:'#b996f9',light:'#ffe8a3',wind:'#a5e8d9',toxic:'#b5e869',metal:'#bbd6f0',psychic:'#edb7ff',undead:'#baa2e5',insect:'#c1ef62',warrior:'#ff866c'};
let fieldState={hazards:[null,null],amplify:[false,false],firewall:[false,false],disrupt:[false,false]};
function hasField(){return fieldState.hazards.some(Boolean)||fieldState.amplify.some(Boolean)||fieldState.firewall.some(Boolean)||fieldState.disrupt.some(Boolean);}
function hasPersistent(){return hasField()||active.some(a=>a?.kind);}
function ring(x,y,rx,ry,c,w=1.5,a=1){ellipse(x,y,rx,ry,c,w,a);}
function lineArc(x,y,rx,ry,start,end,c,w,a=1){g.save();g.globalAlpha*=a;g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.ellipse(x,y,rx,ry,0,start,end);g.stroke();g.restore();}
function hex(x,y,r,c,w=1.3,a=1,fill){let p=Array.from({length:6},(_,i)=>[x+r*Math.cos(i*TAU/6),y+r*Math.sin(i*TAU/6)]);g.save();g.globalAlpha*=a;if(fill)poly(p,fill,c,w);else path([...p,p[0]],c,w);g.restore();}
function aura(x,y,t,c,alpha=1){g.save();g.globalAlpha*=alpha;glow(x,y,74,c+'2c');for(let i=0;i<22;i++){const a=i*TAU/22+t*.9,q=(t*.7+rand(i))%1;const px=x+Math.cos(a)*(45+q*14),py=y+57-q*118;glow(px,py,9,c+'44',Math.sin(q*Math.PI));spark(px,py,2.1,c,Math.sin(q*Math.PI));}g.restore();}
function field(key,x,y,t,alpha=1){g.save();g.globalAlpha*=alpha;const c=fieldColors[key];glow(x,y,78,c+'21');
 if(key==='shards'){for(let i=0;i<12;i++){let a=i*TAU/12,px=x+Math.cos(a)*(35+rand(i)*36),py=y+Math.sin(a)*12,r=6+rand(i+5)*9;g.save();g.translate(px,py);g.rotate((rand(i+16)-.5)*.8);poly([[-r*.5,0],[-r*.3,-r*1.7],[r*.35,-r*.8],[r*.66,0]],'#66899bc9','#d8f3ff',.8);poly([[-r*.3,-r*1.7],[r*.66,0],[0,0]],'#b5dbe9c9');g.restore();spark(px,py-r*.8,2,c,.4+.3*Math.sin(t*4+i));}ring(x,y,72,17,c,1,.3);}
 if(key==='mist'){for(let i=0;i<19;i++){let a=i*TAU/19+t*.4,q=(t*.3+rand(i))%1,px=x+Math.cos(a)*58,py=y+Math.sin(a)*11-q*18;glow(px,py,12+q*18,'#9be6507a',.4+.3*Math.sin(q*Math.PI));if(i%2===0){let r=2+rand(i)*4;ring(px,py-7,r,r,'#bbff99',.9,Math.sin(q*Math.PI));}}ring(x,y,70,16,'#8ad14c',1.3,.5);}
 if(key==='gravity'){for(let i=0;i<3;i++){const q=(t*.52+i/3)%1;ring(x,y,26+q*44,6+q*10,c,1.7,1-q);}for(let i=0;i<6;i++){let a=i*TAU/6-t*.5,px=x+Math.cos(a)*58,py=y+Math.sin(a)*13;poly([[px-5,py-3],[px+5,py-3],[px,py+3]],'#d9bfff');}glow(x,y,25,'#8e47ff88',.85);ring(x,y,18,6,'#e8d8ff',2,.8);}
 if(key==='mine'){for(let i=0;i<3;i++){const px=x+(i-1)*45,py=y+Math.abs(i-1)*5;g.save();g.translate(px,py);poly([[-14,0],[-10,-9],[10,-9],[14,0],[10,7],[-10,7]],'#203c53','#81d8f4',1);hex(0,-1,6,'#bbfaff',1,.9,'#33bcd7aa');glow(0,-1,14,'#27ccff88',.4+.3*Math.sin(t*5+i));g.restore();}ring(x,y,72,16,c,1.2,.4);lineArc(x,y,73,16,t, t+1.4,c,2,.9);}
 g.restore();}
function hazardTrigger(key,x,y,t){let q=clamp(t/.9),a=1-q,c=fieldColors[key];g.save();g.globalAlpha*=a;
 if(key==='shards'){for(let i=0;i<15;i++){let an=i*TAU/15,px=x+Math.cos(an)*(35+q*48),py=y-Math.sin(an)*15-q*83+q*q*38;g.save();g.translate(px,py);g.rotate(an+q*4);poly([[-4,3],[0,-10],[5,3]],'#b9e4fb','#f4ffff',.7);g.restore();}ring(x,y,33+q*55,8+q*14,c,2.1);}
 if(key==='mist'){for(let i=0;i<18;i++){let an=i*TAU/18,px=x+Math.cos(an)*(22+q*41),py=y-40-q*25+Math.sin(an)*32;glow(px,py,12+q*15,'#96d84166',.85);}ring(x,y-32,26+q*45,20+q*35,c,1.6);}
 if(key==='gravity'){for(let i=0;i<4;i++){let phase=(q+i/4)%1;ring(x,y-95+phase*95,48+phase*14,9+phase*8,c,2,1-phase);}for(let i=0;i<5;i++){let px=x+(i-2)*19;path([[px,y-120],[px,y-65+q*35]],'#e3ceff',2);path([[px-5,y-71+q*35],[px,y-65+q*35],[px+5,y-71+q*35]],'#e3ceff',2);}glow(x,y,55,'#b76bff55');}
 if(key==='mine'){ring(x,y,25+q*62,8+q*22,c,2.2);for(let i=0;i<5;i++){let px=x+(i-2)*21;bolt(px,y,x+(i-2)*11,y-76,Math.floor(t*15)+i*31,'#7feaff');}for(let i=0;i<10;i++){let an=i*TAU/10;spark(x+Math.cos(an)*(25+q*55),y-40+Math.sin(an)*(20+q*45),3,c);}}
 g.restore();}
function barrier(x,y,t,alpha=1,impact=0){g.save();g.globalAlpha*=alpha;glow(x,y,76,'#40ddff2b');ring(x,y,64,72,'#3ad8ff',3,.75);ring(x,y,68,76,'#baf8ff',.8,.7);
 g.save();g.beginPath();g.ellipse(x,y,63,71,0,0,TAU);g.clip();for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++){let xx=x+col*23+(row%2)*11.5,yy=y+row*19;hex(xx,yy,13,'#91efff',.8,.28+impact*.5,impact>.1?'#368de766':'#2e55702a');}g.restore();if(impact>0){for(let i=0;i<12;i++){let a=i*TAU/12;path([[x+61,y],[x+61+Math.cos(a)*35*impact,y+Math.sin(a)*35*impact]],'#d7fcff',1.8,impact);}glow(x+60,y,37,'#c6faff99',impact);}g.restore();}
function fieldWave(x0,y0,x1,y1,q,c,water=false){let p=clamp(q);if(p<=0||p>=1)return;let x=x0+(x1-x0)*p,y=y0+(y1-y0)*p-20*Math.sin(p*Math.PI);g.save();g.globalAlpha*=Math.sin(p*Math.PI)*.95;glow(x,y,38,c+'60');for(let j=0;j<7;j++){let u=j/7,px=x-(x1-x0)*u*.24,py=y+Math.sin(u*TAU+p*5)*12;lineArc(px,py,14+u*18,22+u*8,x1>=x0?-1.3:Math.PI-1.3,x1>=x0?1.3:Math.PI+1.3,water?'#a9f5ff':c,3-u*2,1-u*.6);spark(px,py,2.5,'#efffff');}g.restore();}

function overloadAura(key,x,y,t,alpha=1){
 const c=key==='amplify'?'#ffbf72':'#77ffc5';
 g.save();g.globalAlpha*=alpha;aura(x,y,t,c,1);
 for(let i=0;i<3;i++){let q=(t*.6+i/3)%1;ring(x,y+50-q*107,51,11,c,1.7,Math.sin(q*Math.PI));}
 if(key==='heal')for(let i=0;i<11;i++){let q=(t*.5+rand(i))%1,px=x+(rand(i+11)-.5)*98,py=y+59-q*117;path([[px-4,py],[px+4,py]],'#baffdf',1.8,Math.sin(q*Math.PI));path([[px,py-4],[px,py+4]],'#baffdf',1.8,Math.sin(q*Math.PI));}
 g.restore();
}
function suppress(x,y,t,alpha=1){const c='#c4a1ff';g.save();g.globalAlpha*=alpha;
 for(let i=0;i<4;i++){let an=t*.5+i*TAU/4;lineArc(x,y,56,61,an,an+.92,c,2,.8);}
 for(let i=0;i<10;i++){let q=(t*.7+rand(i))%1;let an=i*TAU/10;hex(x+Math.cos(an)*60,y+Math.sin(an)*61,3,c,.8,Math.sin(q*Math.PI));}
 glow(x,y,61,'#9064db30');path([[x-15,y-69],[x+15,y-48]],'#e1c6ff',2.5,.85);path([[x+15,y-69],[x-15,y-48]],'#e1c6ff',2.5,.85);g.restore();}
function paintField(t,points){
 for(let i=0;i<2;i++){let p=points[i];if(!p)continue;let key=fieldState.hazards[i];
 if(key){g.save();g.translate(p.floorX,p.floorY);g.scale(p.s,p.s);field(key,0,0,t,.9);g.restore();}
 g.save();g.translate(p.x,p.y);g.scale(p.s,p.s);
 if(fieldState.amplify[i])overloadAura('amplify',0,0,t,.9);
 if(fieldState.firewall[i])barrier(0,0,t,.83);
 if(fieldState.disrupt[i])suppress(0,0,t,.85);
 g.restore();}
}
function paintFieldEvent(e,t,points){
 let p=points[e.i];if(!p)return;let q=clamp(t/e.duration),a=1-q;
 if(e.key==='hazard-trigger'||e.key==='hazard-clear'){
  if(!fieldColors[e.old])return;g.save();g.translate(p.floorX,p.floorY);g.scale(p.s,p.s);
  if(e.key==='hazard-trigger')hazardTrigger(e.old,0,0,t);
  else{field(e.old,0,0,t,a);ring(0,0,26+q*49,6+q*11,'#baffdb',2,a);}
  g.restore();return;
 }
 if(e.key==='amplify-hit'){
  const other=points[1-e.i];if(other){let u=clamp(q*1.8);fieldWave(p.x,p.y,other.x,other.y,u,'#ffbf72');if(q>.5){g.save();g.translate(other.x,other.y);g.scale(other.s,other.s);glow(0,0,58,'#ffcb7177',a);for(let j=0;j<14;j++){let z=j*TAU/14;path([[Math.cos(z)*12,Math.sin(z)*12],[Math.cos(z)*(27+q*50),Math.sin(z)*(27+q*50)]],'#ffbf72',2,a);}g.restore();}}return;
 }
 g.save();g.translate(p.x,p.y);g.scale(p.s,p.s);
 if(e.key==='firewall-block'){if(q<.45)barrier(0,0,t,a,Math.sin(q*Math.PI));for(let j=0;j<15;j++){let z=j*TAU/15;hex(Math.cos(z)*(52+q*28),Math.sin(z)*(60+q*15),4,'#a6f3ff',1.1,a);}}
 if(e.key==='reconstruct')overloadAura('heal',0,0,t,Math.sin(q*Math.PI));
 if(e.key==='reboot'){const c='#93f3ff';g.globalAlpha*=Math.sin(q*Math.PI);for(let j=0;j<3;j++){let u=(q+j*.25)%1;ring(0,0,20+u*57,19+u*60,c,2,1-u);}for(let j=0;j<10;j++){let z=j*TAU/10;hex(Math.cos(z)*(29+q*39),Math.sin(z)*(34+q*43),4,c,1,1-q);}path([[-63,57-q*114],[63,57-q*114]],'#eaffff',2.5,1-q);}
 if(e.key==='surge-charge'){const c=surgeColors[e.old]||'#75defd';aura(0,0,t,c,Math.sin(q*Math.PI));if(e.old==='electric'){for(let j=0;j<3;j++){let z=j*TAU/3+t;bolt(Math.cos(z)*55,Math.sin(z)*55,Math.cos(z+1.6)*48,Math.sin(z+1.6)*48,Math.floor(t*8)+j*21,c);}}else for(let j=0;j<3;j++){let u=(q+j*.32)%1;ring(0,40-u*90,35+u*22,10,c,2,Math.sin(u*Math.PI)*a);}}
 if(e.key==='disrupt-pulse')suppress(0,0,t,a);
 g.restore();
}
function fieldSync(id,state){
 if(!id||battle!==id)return;
 fieldState={hazards:ids.map(side=>Object.hasOwn(fieldColors,state.hazards?.[side])?state.hazards[side]:null),
 amplify:[!!state.amplify,!!state.enemyAmplify],firewall:[!!state.firewall,!!state.enemyFirewall],disrupt:ids.map(side=>!!state.disrupt?.[side])};
 if(!hasPersistent()&&!events.length)stop();else refresh();
}
function art(i){return nodes[i]?.querySelector('.battle-artwork');}
function visible(){return !document.hidden&&stage.getBoundingClientRect().width>0&&stage.getBoundingClientRect().height>0;}
const passiveData={
 fang:['Sharp Instinct','#ffbb8b','Physical attack +10%','PHYSICAL HIT',1],
 shell:['Iron Hide','#bbd8e8','Physical defence +12%','PHYSICAL HIT RECEIVED',0],
 tide:['Rising Tide','#6edaff','Energy attack +20% below half HP','ENERGY HIT • LOW HP',0],
 clear:['Clear Mind','#a7f6df','Immune to sleep and confusion','CONDITION BLOCKED',0],
 hunt:['Fierce Instinct','#ffb05c','Attack rises one stage after a knockout','KNOCKOUT • ATTACK +1',1],
 fleet:['Fleet Foot','#a2e8d0','Speed +12%','SPEED BOOST',0],
 charge:['Live Wire','#ffe276','Speed +20% at full HP','FULL HP • SPEED BOOST',0],
 surge:['Overdrive','#c6a2ff','Energy attack +15%','ENERGY HIT',0],
 steady:['Last Stand','#ffc581','Physical defence +25% below half HP','LOW HP • DEFENCE BOOST',1],
 veil:['Energy Veil','#b2c7ff','Energy defence +12%','ENERGY HIT RECEIVED',1],
 blaze:['Burning Spirit','#ff9b50','Pyro core moves +30% damage below 30% HP','LOW HP • PYRO ATTACK',0],
 phoenix:['Phoenix Blood','#ffb366','Survive lethal hit from full HP at 1 HP','LETHAL HIT • SURVIVED',0],
 pulse:['Deep Resonance','#dca5ff','Energy attack +10%','ENERGY HIT',1],
 sturdy:['Unbroken','#e6d38b','Survive lethal hit from full HP at 1 HP','LETHAL HIT • SURVIVED',1],
 cold:['Permafrost','#a9f2ff','Immune to freeze','FREEZE BLOCKED',0],
 fortress:['Frozen Fortress','#a8d8ff','15% less physical move damage','PHYSICAL HIT RECEIVED',0],
 chill:['Glacial Presence','#81e3ff','Opponent Speed −1 stage on first entry','FIRST ENTRY • SPEED −1',0]
};
function passiveStrike(x,y,dir,t,c){let q=clamp(t/.65),a=Math.sin(Math.PI*q);g.save();g.globalAlpha*=a;for(let j=0;j<3;j++){let xx=x+dir*(q*65+(j-1)*8),yy=y-35+j*25;g.beginPath();g.moveTo(xx-dir*23,yy-16);g.quadraticCurveTo(xx+dir*17,yy-13,xx+dir*26,yy+17);g.quadraticCurveTo(xx+dir*6,yy+1,xx-dir*23,yy-16);g.fillStyle=c+'ce';g.fill();path([[xx-dir*19,yy-12],[xx+dir*5,yy-6],[xx+dir*23,yy+15]],'#fff0cf',1.5,.9);}g.restore();}
function passiveWave(x0,y0,x1,y1,t,c,sz=1){let q=clamp(t);if(q<=0||q>=1)return;let x=x0+(x1-x0)*q,y=y0+(y1-y0)*q-18*Math.sin(q*Math.PI),dir=x1>x0?1:-1;g.save();g.globalAlpha*=Math.sin(q*Math.PI);glow(x,y,35*sz,c+'50');for(let j=0;j<5;j++){let xx=x-dir*j*10,yy=y+Math.sin(j+q*7)*12;lineArc(xx,yy,12*sz+j*2,21*sz+j*2,dir>0?-1.15:Math.PI-1.15,dir>0?1.15:Math.PI+1.15,c,2.6-j*.34,1-j*.14);}g.restore();}
function passivePlates(x,y,t,c,q,ice=false){let a=Math.sin(Math.PI*clamp(q));if(a<=0)return;g.save();g.globalAlpha*=a;glow(x,y,68,c+'2b');for(let i=0;i<7;i++){let an=i*TAU/7;let xx=x+Math.cos(an)*52,yy=y+Math.sin(an)*51;g.save();g.translate(xx,yy);g.rotate(an+.5);if(ice)crystal(0,0,12,0);else poly([[-13,-7],[-6,-13],[10,-9],[14,5],[5,13],[-10,7]],'#617b90b8',c,1.2);g.restore();}ring(x,y,63,60,c,1.5,.7);g.restore();}
function passiveShield(x,y,t,c,q){let a=Math.sin(Math.PI*clamp(q));g.save();g.globalAlpha*=a;glow(x,y,74,c+'2b');ring(x,y,61,69,c,2.5,.85);ring(x,y,65,74,'#e8f7ff',.8,.65);for(let j=0;j<4;j++)lineArc(x,y,58,66,t*1.8+j*TAU/4,t*1.8+j*TAU/4+.7,c,2.5,.9);g.restore();}
function passivePhoenix(x,y,t,c){
 let q=clamp(t/1.5),a=Math.sin(q*Math.PI);g.save();g.globalAlpha*=a;
 glow(x,y,77,'#ff692c36');
 for(let dir of [-1,1]){
   for(let i=0;i<9;i++){
     let f=i/8,rootX=x+dir*(22+f*5),rootY=y+27-f*13,tx=x+dir*(35+f*39),ty=y-10-f*65+Math.sin(t*9+i)*3;
     let gr=g.createLinearGradient(rootX,rootY,tx,ty);gr.addColorStop(0,'#ff5e2320');gr.addColorStop(.32,'#ff7c35a0');gr.addColorStop(.72,'#ffd36ac8');gr.addColorStop(1,'#fff3afb0');
     g.beginPath();g.moveTo(rootX,rootY);g.bezierCurveTo(rootX+dir*16,rootY-19,tx-dir*12,ty+6,tx,ty);g.bezierCurveTo(tx-dir*4,ty+22,tx-dir*15,ty+32,rootX+dir*7,rootY+8);g.closePath();g.fillStyle=gr;g.fill();
     g.beginPath();g.moveTo(rootX+dir*5,rootY);g.quadraticCurveTo(tx-dir*11,ty+15,tx,ty);g.strokeStyle='#fff0a6b0';g.lineWidth=.9;g.stroke();
   }
 }
 for(let i=0;i<24;i++){let an=i*TAU/24,px=x+Math.cos(an)*(20+q*54),py=y+Math.sin(an)*(23+q*60);spark(px,py,3,c,a);}
 ring(x,y+65,45+q*24,9,'#ffcc69',2.2,a);g.restore();
}

function paintPassive(e,t,points){
 const key=e.key.slice(8),d=passiveData[key],p=points[e.i],other=points[1-e.i];
 if(!d||!p)return;
 const c=d[1],q=clamp(t/e.duration),a=Math.sin(q*Math.PI),dir=e.i?-1:1;
 // Position on the real artwork bounds. Retain approved battle rigs and attack movement.
 g.save();g.translate(p.x,p.y);g.scale(p.s,p.s);g.globalAlpha*=a;
 const xx=other?(other.x-p.x)/p.s:dir*150,yy=other?(other.y-p.y)/p.s:0;
 switch(key){
 case 'fang':
  glow(dir*28,-5,34,c+'66');passiveStrike(dir*27,0,dir,q*.65,c);
  break;
 case 'shell':passivePlates(0,0,t,c,q);break;
 case 'tide':
  for(let i=0;i<3;i++){let z=(t*.75+i/3)%1;lineArc(0,54-z*105,47+z*9,12,Math.PI*.1,Math.PI*1.9,c,2.2,Math.sin(z*Math.PI));}
  for(let i=0;i<17;i++){let z=(t*.85+rand(i))%1;ring((rand(i+11)-.5)*108,56-z*115,3,3,'#c7faff',1,.75*Math.sin(z*Math.PI));}
  passiveWave(0,0,xx,yy,q,c,1.1);break;
 case 'clear':
  passiveShield(0,0,t,c,q);
  for(let i=0;i<5;i++){let z=i*TAU/5+t*.8;ring(Math.cos(z)*38,-49+Math.sin(z)*12,5,5,'#d4fffd',1.4,1-q);}
  path([[-14,-62],[-4,-52],[13,-71]],'#baffdf',3,1-q);break;
 case 'hunt':bursts(0,0,t,c);aura(0,0,t,c);break;
 case 'fleet':
  for(let i=0;i<10;i++){let z=(t*.9+i*.1)%1;path([[-dir*(20+z*66),-49+i*11],[-dir*(55+z*66),-46+i*11]],'#c1fae9',1.5,1-z);}
  ring(0,58,48,9,c,1.7);break;
 case 'charge':
 case 'surge':
  if(key==='surge')aura(0,0,t,c);
  for(let i=0;i<4;i++){let z=i*TAU/4+t*.7;bolt(Math.cos(z)*53,Math.sin(z)*53,Math.cos(z+1.5)*48,Math.sin(z+1.5)*49,Math.floor(t*7)+i*12,key==='charge'?'#ffe279':'#e4cbff');}
  if(key==='surge'&&other){bolt(dir*25,-16,xx-dir*15,yy+11,Math.floor(t*9)*5,'#dcb6ff');bolt(dir*12,15,xx-dir*25,yy-14,Math.floor(t*7)*11,'#fff2b1');}
  else for(let i=0;i<8;i++){let z=i*TAU/8+t;spark(Math.cos(z)*62,Math.sin(z)*61,2.5,'#fdf5b5');}
  break;
 case 'steady':
  passiveShield(0,0,t,c,q);
  for(let i=0;i<5;i++){let px=(i-2)*20;poly([[px-8,55],[px-6,38],[px+7,38],[px+9,55]],'#c68d548f','#ffe0a0',.8);}
  ring(0,57,62,12,c,2);break;
 case 'veil':
  passiveShield(0,0,t,c,q);for(let i=0;i<5;i++){let z=t+i*TAU/5;lineArc(0,0,62,67,z,z+1.4,'#ccdeff',2);}
  glow(0,0,69,'#b2c7ff30');break;
 case 'blaze':blazeFx(0,0,t);passiveWave(0,0,xx,yy,q,'#ff9d4d',1.4);break;
 case 'phoenix':passivePhoenix(0,0,q*1.5,c);break;
 case 'pulse':
  for(let i=0;i<4;i++){let z=(t*.8+i/4)%1;ring(0,0,14+z*52,13+z*52,c,2.4,1-z);}
  glow(0,0,43,c+'55');passiveWave(0,0,xx,yy,q,c,1.2);break;
 case 'sturdy':
  passiveShield(0,0,t,c,q);
  for(let i=0;i<10;i++){let z=i*TAU/10,px=Math.cos(z)*(42+q*27),py=Math.sin(z)*(40+q*27);poly([[px-5,py-6],[px+5,py-1],[px+1,py+7]],'#e4d2a383','#fff0c4',.8);}
  ring(0,62,45+q*23,11,c,2);break;
 case 'cold':
  passiveShield(0,0,t,c,q);
  for(let i=0;i<12;i++){let z=i*TAU/12;crystal(Math.cos(z)*(33+q*37),Math.sin(z)*(28+q*37),4+rand(i)*3,z);}break;
 case 'fortress':passivePlates(0,0,t,c,q,true);passiveShield(0,0,t,'#c0f7ff',q);break;
 case 'chill':
  for(let i=0;i<3;i++)ring(0,56,16+q*80,6+q*22,c,2,1-q);
  passiveWave(0,0,xx,yy,q,c,1.2);
  if(other){for(let i=0;i<9;i++){let z=(t*.45+rand(i))%1;spark(xx+(rand(i+40)-.5)*100,yy-60+z*115,2,c);}bursts(xx,yy,t,c,'down');}break;
 }
 g.restore();
 // Activation captions are shown in the battle feedback lane, not on the canvas.
}
function paintEvent(e,t,points){
 if(e.key.startsWith("passive-")){paintPassive(e,t,points);return;}
 if(['hazard-trigger','hazard-clear','amplify-hit','firewall-block','reconstruct','reboot','surge-charge','disrupt-pulse'].includes(e.key)){paintFieldEvent(e,t,points);return;}
 const i=e.i,p=points[i];if(!p)return;
 const {x,y,s}=p,q=clamp(t/e.duration),a=1-q;
 if(e.key==='drain'){
  const other=points[1-i];if(!other)return;
  // Staggered motes follow two crossing paths towards the healer.
  for(let j=0;j<9;j++){
   const u=clamp(q*1.68-j*.072);
   if(u<=0||u>=1)continue;
   const trail=[],wave=j%2?1:-1;
   for(let k=0;k<8;k++){
    const v=clamp(u-(7-k)*.016);
    trail.push([other.x+(x-other.x)*v,other.y+(y-other.y)*v+
     Math.sin(Math.PI*v)*(-14+wave*(15+6*rand(j))*Math.sin(v*TAU+j*.36))]);
   }
   const [px,py]=trail[7],alpha=Math.sin(Math.PI*u)**.5;
   streak(trail,'#33e2a1','#cbffe9',2.6,alpha);
   glow(px,py,13,'#5bffbdae',alpha);glint(px,py,6,'#ebffed',alpha);
  }
  if(q>.48){
   g.save();g.translate(x,y);g.scale(s,s);
   for(let j=0;j<6;j++){
    const v=clamp((q-.48)*2.75-j*.081);
    const px=(j%2?1:-1)*(26+rand(j)*23),py=39-v*72+Math.sin(j)*9;
    const a=Math.sin(Math.PI*v);
    glow(px,py,12,'#63ffad99',a);
    path([[px-4,py],[px+4,py]],'#adffcb',2.5,a);
    path([[px,py-4],[px,py+4]],'#adffcb',2.5,a);
   }
   g.restore();
  }
  return;
 }
 g.save();g.translate(x,y);g.scale(s,s);
 if(e.key==='up'||e.key==='down'){g.globalAlpha*=Math.sin(Math.PI*q);bursts(0,0,t,e.key==='up'?'#81ec8c':'#f58a9a',e.key);}
 if(e.key==='switch'||e.key==='intro'){ellipse(0,0,30+q*35,55,'#8ceeff',2,a);for(let j=0;j<13;j++){let angle=j*TAU/13+t;glow(Math.cos(angle)*42,Math.sin(angle)*55,12,'#60dfff44',a);}}
 if(e.key==='miss'){let dir=i?1:-1;for(let j=0;j<5;j++)path([[dir*(-55+q*70),-35+j*15],[dir*(-25+q*70),-40+j*15]],'#ccefff',1.5,a);}
 if(e.key==='cleanse'||e.key==='release'){
  if(e.old==='freeze')iceBreak(q);
  else if(e.key==='cleanse'){ellipse(0,0,20+q*64,17+q*62,'#baffdb',2.6,a);for(let j=0;j<15;j++){let z=j*TAU/15;spark(Math.cos(z)*(25+q*48),Math.sin(z)*(25+q*53),3.5,'#e3ffea',a);}}
  else if(e.old){if(i===0&&e.old==='blindness')g.scale(-1,1);conditionFx(e.old,0,0,t+e.age,a);}
 }
 if(e.key==='level'||e.key==='boss'){const cc=e.key==='level'?'#ffd879':'#d4a4ff';g.globalAlpha*=a;
  for(let j=0;j<3;j++){let z=(t*.55+j/3)%1;ellipse(0,22,20+z*55,12+z*44,cc,2*(1-z)+.5,.55*(1-z));}
  for(let j=0;j<20;j++){let z=j*TAU/20+t*.22,k=(t*.7+rand(j))%1;spark(Math.cos(z)*(24+k*48),Math.sin(z)*(25+k*50),2+rand(j)*4,cc,Math.sin(k*Math.PI));}
  glow(0,0,65,cc+'26');if(e.key==='boss')bolt(-45,-70,48,45,Math.floor(t*4),cc);
 }
 g.restore();
}
function stop(){if(frame!==null)cancelAnimationFrame(frame);frame=null;canvas.hidden=true;canvas.width=1;canvas.height=1;last=-Infinity;}
function tick(time){
 frame=null;
 events=events.filter(e=>time-e.start<e.duration*1000);
 if(!visible()||(!hasPersistent()&&!events.length)){stop();return;}
 if(time-last<40){frame=requestAnimationFrame(tick);return;}last=time;
 const sr=stage.getBoundingClientRect(),rs=ids.map((_,i)=>art(i)?.getBoundingClientRect());
 if(!rs.some(r=>r?.width>0)){stop();return;}
 const rects=rs.filter(r=>r?.width>0),top=Math.max(0,Math.min(...rects.map(r=>r.top))-sr.top-24),bottom=Math.min(sr.height,Math.max(...rects.map(r=>r.bottom))-sr.top+24);
 const w=Math.max(1,Math.ceil(sr.width)),h=Math.max(1,Math.ceil(bottom-top)),dpr=Math.min(1.5,window.devicePixelRatio||1);
 canvas.style.top=top+'px';canvas.style.height=h+'px';canvas.hidden=false;
 if(canvas.width!==Math.ceil(w*dpr)||canvas.height!==Math.ceil(h*dpr)){canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);}
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 const points=rs.map((r,i)=>{if(!r?.width)return null;const nr=nodes[i]?.getBoundingClientRect?.()||r;return {x:r.left-sr.left+r.width/2,y:r.top-sr.top-top+r.height/2,s:Math.max(.3,Math.min(r.width/166,r.height/158)),floorX:nr.left-sr.left+nr.width/2,floorY:r.bottom-sr.top-top-5};});
 const still=reduced();
 paintField(still?.7:time/1000,points);
 for(let i=0;i<2;i++){const a=active[i],p=points[i];if(!a||!p||!a.kind)continue;g.save();g.translate(p.x,p.y);g.scale(p.s*(i===0&&a.kind==='blindness'?-1:1),p.s);conditionFx(a.kind,0,0,still?.7:(time-a.start)/1000,1);g.restore();}
 for(const e of events)paintEvent(e,still?e.duration*.4:(time-e.start)/1000,points);
 // In reduced motion, the static condition stays; transient effects are redrawn only on expiry.
 if(!still)frame=requestAnimationFrame(tick);
 else if(events.length){const deadline=Math.min(...events.map(e=>e.start+e.duration*1000));clearTimeout(reducedTimer);reducedTimer=setTimeout(refresh,Math.max(20,deadline-now()+20));}
}
let reducedTimer=null;
function refresh(){if(frame===null&&visible()&&(hasPersistent()||events.length)){last=-Infinity;frame=requestAnimationFrame(tick);}else if(!visible())stop();}
function motion(i,key){
 if(reduced())return;
 const a=art(i);if(!a?.animate)return;const dir=i?1:-1;
 // Individual translate/opacity properties preserve the rig's transform and mirror.
 try{if(key==='miss')a.animate([{translate:'0 0'},{translate:(dir*13)+'px -7px'},{translate:'0 0'}],{duration:320});
 else a.animate([{translate:(dir*24)+'px 0',opacity:.35},{translate:'0 0',opacity:1}],{duration:420,easing:'ease-out'});}catch{}
}
function event(side,key,old){let i=ids.indexOf(side);if(i<0)return;
 const duration=key.startsWith("passive-")&&Object.hasOwn(passiveData,key.slice(8))?(["phoenix","sturdy","chill","hunt"].includes(key.slice(8))?1.5:1.05):({drain:1.35,up:.8,down:.8,intro:.65,switch:.65,miss:.55,cleanse:.85,release:.35,level:1.5,boss:1.5,'hazard-trigger':.9,'hazard-clear':.65,'amplify-hit':.85,'firewall-block':.9,reconstruct:1.45,reboot:1.1,'surge-charge':1.35,'disrupt-pulse':.85})[key];if(!duration)return;
 events=events.filter(e=>e.i!==i||e.key!==key);const start=now();events.push({i,key,old,start,duration,age:key==='release'&&active[i]?(start-active[i].start)/1000:0});if(events.length>12)events.shift();
 if(key.startsWith('passive-')&&passiveData[key.slice(8)])window.scanbornReactions?.notice?.(nodes[i],passiveData[key.slice(8)][0]);
 if(!(battle?.easySpeed>1)){
   if(key==='intro'&&i===0)window.ScanbornBattleAudio?.play({kind:'intro'});
   if(key.startsWith('passive-'))window.ScanbornBattleAudio?.play({kind:'passive',key:key.slice(8),side});
   if(['switch','miss','reboot','disrupt-pulse','up','down','level','hazard-trigger','hazard-clear',
       'drain','cleanse','release','amplify-hit'].includes(key))
     window.ScanbornBattleAudio?.play({kind:key==='disrupt-pulse'?'disrupt':key,key:old,side});
 }
 if(['intro','switch','miss'].includes(key))motion(i,key);refresh();
}
function sync(id,states){
 if(!id){reset();return;}
 if(battle!==id){reset();battle=id;for(let i=0;i<2;i++)event(ids[i],'intro');}
 for(let i=0;i<2;i++){
  const s=states[i],prev=active[i],kind=normalize(s.kind);
  if(prev&&prev.identity!==s.identity){events=events.filter(e=>(e.i!==i&&e.key!=='drain')||(e.i===i&&e.key==='hazard-trigger'));event(ids[i],'switch');}
  else if(prev?.kind&&prev.kind!==kind&&s.alive)event(ids[i],'release',prev.kind);
  const next=s.alive&&valid.has(kind)?kind:null;
  // Only newly applied conditions sound. Repainting or resuming an existing battle is silent.
  if(next&&prev&&prev.identity===s.identity&&prev.kind!==next&&!(battle?.easySpeed>1))
    window.ScanbornBattleAudio?.play({kind:'status',key:next,side:ids[i],delay:360});
  active[i]={identity:s.identity,kind:next,start:prev?.identity===s.identity&&prev.kind===next?prev.start:now()};
 }
 if(!hasPersistent()&&!events.length)stop();else refresh();
}
function finish(){fieldState={hazards:[null,null],amplify:[false,false],firewall:[false,false],disrupt:[false,false]};active=[null,null];battle=null;events=events.filter(e=>e.key==='level'||e.key==='amplify-hit'||e.key.startsWith('passive-'));if(events.length)refresh();else stop();}
function reset(){window.ScanbornBattleAudio?.stop();fieldState={hazards:[null,null],amplify:[false,false],firewall:[false,false],disrupt:[false,false]};clearTimeout(reducedTimer);reducedTimer=null;battle=null;active=[null,null];events=[];stop();}
document.addEventListener('visibilitychange',refresh);window.addEventListener('resize',refresh);
let wasReduced=reduced();
function preferenceChanged(){
 const value=reduced();if(value===wasReduced)return;
 wasReduced=value;clearTimeout(reducedTimer);reducedTimer=null;last=-Infinity;
 refresh();
}
media.addEventListener?.('change',preferenceChanged);
if(typeof MutationObserver!=='undefined'&&document.documentElement){
 new MutationObserver(preferenceChanged).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
}
const safe=fn=>(...args)=>{try{fn(...args);}catch{reset();}};
window.ScanbornBattleFX=Object.freeze({sync:safe(sync),fieldSync:safe(fieldSync),event:safe(event),finish:safe(finish),reset:safe(reset)});
})();
