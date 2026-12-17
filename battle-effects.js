/* Scanborn approved battle effects — cosmetic only; combat state is authoritative. */
(() => {
'use strict';
const canvas=document.getElementById('battleConditionFX');
if(!canvas)return;
const stage=canvas.parentElement,g=canvas.getContext('2d');
if(!g)return;
const media=window.matchMedia('(prefers-reduced-motion: reduce)');
const ids=['player','enemy'];
const nodes=ids.map(side=>document.getElementById(side+'BattleMonster'));
const valid=new Set(['burn','poison','paralysis','freeze','rooted','blindness','confusion','sleep','bleeding','armour','disruption','jam']);
const aliases={'armour break':'armour','signal jam':'jam'};
const normalize=kind=>aliases[kind]||kind;
let battle=null,active=[null,null],events=[],frame=null,last=-Infinity;
const now=()=>performance.now();
const txt=(v,x,y,size,color,bold,align)=>{g.font=(bold?'bold ':'')+size+'px sans-serif';g.fillStyle=color;g.textAlign=align;g.fillText(v,x,y);g.textAlign='left';};
const data={
burn:['Burn','#ff782f','Embers and persistent flames','3 actions'],
poison:['Poison','#8cde49','Toxic bubbles and drifting vapour','3 actions'],
paralysis:['Paralysis','#fbd66b','Branching lightning around the body','2 actions'],
freeze:['Freeze','#a6e9ff','Ice crystals form and shatter','1 action'],
rooted:['Rooted','#8ccd69','Roots coil around the feet','2 actions'],
blindness:['Blindness','#b29ae7','Dark mist obscures the head','2 actions'],
confusion:['Confusion','#efb7ff','Orbiting psychic spirals','2 actions'],
sleep:['Sleep','#a5b8ff','Gentle sleep waves and drifting Zs','1 action'],
bleeding:['Bleeding','#e24976','Crimson energy pulses, no gore','3 actions'],
armour:['Armour Break','#ffb073','Fractured armour shards and cracks','3 actions'],
disruption:['Disruption','#d29fff','Unstable energy breaks into fragments','3 actions'],
jam:['Signal Jam','#6fe8e8','Glitching signal arcs and interference','2 actions'],
drain:['Life Drain','#6af4ba','Energy flows from target to attacker','Instant'],
switch:['Monster Switch','#5fddf2','Elemental exit and entrance','Transition'],
up:['Stat Increase','#81ec8c','Rising energy and upward chevrons','Buff'],
down:['Stat Decrease','#f58a9a','Descending energy and downward chevrons','Debuff'],
miss:['Missed Attack','#dceaf5','Quick evade with wind trails','Reaction'],
cleanse:['Condition Removal','#a6ffe6','Cleansing wave disperses status particles','Reaction'],
intro:['Battle Introduction','#8de6f7','Both monsters enter facing each other','Transition'],
level:['Level Up','#ffd56b','Golden energy burst and new level','Reward'],
boss:['Boss Awakening','#ca8dff','Expanding rings and empowered aura','Phase change']
};
const TAU=Math.PI*2, clamp=(x)=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),rand=i=>{let x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function path(points,color,w=1.4,alpha=1){g.save();g.globalAlpha*=alpha;g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore()}
function ball(x,y,r,col,alpha=1){g.save();g.globalAlpha*=alpha;g.fillStyle=col;g.beginPath();g.arc(x,y,Math.max(.05,r),0,TAU);g.fill();g.restore()}
function glow(x,y,r,col,alpha=1){g.save();g.globalAlpha*=alpha;let gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function ellipse(x,y,rx,ry,col,w,alpha=1){g.save();g.globalAlpha*=alpha;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.stroke();g.restore()}
function poly(p,fill,stroke,w=.8){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function spark(x,y,r,c,alpha=1){path([[x-r,y],[x+r,y]],c,.9,alpha);path([[x,y-r],[x,y+r]],c,.9,alpha)}
function bolt(x,y,x2,y2,seed,col='#a6daff'){let p=[[x,y]],dx=x2-x,dy=y2-y;for(let i=1;i<8;i++){let u=i/8,j=(rand(seed+i)-.5)*24;p.push([x+dx*u+j,y+dy*u+(rand(seed+10+i)-.5)*9])}p.push([x2,y2]);path(p,col,7,.13);path(p,col,3,.55);path(p,'#f5fbff',1.15,.95);let a=p[3],b=p[5];path([a,[a[0]-12,a[1]+13],[a[0]-19,a[1]+9]],col,1,.7);path([b,[b[0]+14,b[1]-7],[b[0]+23,b[1]+3]],col,1,.7)}
function crystal(x,y,r,angle){g.save();g.translate(x,y);g.rotate(angle);poly([[-r*.5,0],[0,-r*1.9],[r*.46,-r*.25],[r*.45,r*.65],[0,r],[-r*.5,r*.45]],'#4c9dcbdc','#c5f6ff',.8);poly([[0,-r*1.9],[0,r],[r*.45,r*.65],[r*.46,-r*.25]],'#b5ecffbb');path([[0,-r*1.9],[0,r]],'#f5ffff',.7,.7);g.restore()}
function conditionFx(key,x,y,t,alpha){
 const c=data[key][1],p=t%1;
 g.save();g.globalAlpha*=alpha;
 if(key==='burn'){
  for(let i=0;i<10;i++){let q=(t*.85+rand(i))%1,px=x+(rand(i+21)-.5)*112,py=y+54-q*40,sz=10+rand(i+35)*20,sw=Math.sin(t*8+i)*8;glow(px,py-7,17,'#ff5a2229',.8);let gr=g.createLinearGradient(px,py-sz-12,px,py+4);gr.addColorStop(0,'#ff9d3500');gr.addColorStop(.28,'#ff5418df');gr.addColorStop(.64,'#ff8d26ef');gr.addColorStop(1,'#ffe5a0ef');g.beginPath();g.moveTo(px-6,py+5);g.bezierCurveTo(px-15,py-5,px-4,py-12,px-6+sw*.6,py-18);g.bezierCurveTo(px+2,py-14,px+2+sw,py-sz-7,px+sw,py-sz-12);g.bezierCurveTo(px+11+sw,py-sz,px+12,py-12,px+7,py+4);g.quadraticCurveTo(px,py+9,px-6,py+5);g.fillStyle=gr;g.fill();g.beginPath();g.moveTo(px-3,py+4);g.quadraticCurveTo(px-5,py-6,px+sw*.4,py-sz*.48);g.quadraticCurveTo(px+7,py,px+3,py+4);g.fillStyle='#fff0b4b8';g.fill();}
  for(let i=0;i<25;i++){let q=(t*.6+rand(i+60))%1,px=x+(rand(i+90)-.5)*125+Math.sin(q*5+i)*6,py=y+68-q*135;ball(px,py,1+rand(i)*1.8,'#ffd78f',Math.sin(q*Math.PI));}
 } else if(key==='poison'){
  for(let i=0;i<12;i++){let q=(t*.36+rand(i))%1,px=x+(rand(i+25)-.5)*125+Math.sin(q*7+i)*9,py=y+59-q*115;glow(px,py,13+q*17,'#80cc483c',Math.sin(q*Math.PI));}
  for(let i=0;i<15;i++){let q=(t*.55+rand(i+13))%1,px=x+(rand(i+55)-.5)*106,py=y+58-q*100,r=2+rand(i+80)*5;ellipse(px,py,r,r,'#b6f477',.9,Math.sin(q*Math.PI));ball(px-r*.3,py-r*.3,1,'#e4ffc0',Math.sin(q*Math.PI));}
 } else if(key==='paralysis'){
  for(let i=0;i<4;i++){let q=(t*2.2+i*.27)%1,phi=i*1.57+t*.65;if(q<.77){let a=x+Math.cos(phi)*57,b=y+Math.sin(phi)*55;bolt(a,b,x+Math.cos(phi+1.8)*49,y+Math.sin(phi+1.8)*53,Math.floor(t*8)*36+i*7,'#f6d76e');}}
  for(let i=0;i<11;i++){let a=i*TAU/11+t; spark(x+64*Math.cos(a),y+65*Math.sin(a),2+rand(i)*2,'#fff2ab',.35+.35*Math.sin(t*7+i));}
 } else if(key==='freeze'){
  for(let i=0;i<9;i++){let a=i*TAU/9,px=x+Math.cos(a)*53,py=y+Math.sin(a)*39+20;crystal(px,py,(7+rand(i+20)*8)*Math.min(1,t*4+.25),a+Math.PI/2);}
  for(let i=0;i<18;i++){let q=(t*.3+rand(i))%1,px=x+(rand(i+50)-.5)*144,py=y-68+q*137;spark(px,py,2.3,'#dbfaff',Math.sin(q*Math.PI));}
 } else if(key==='rooted'){
  for(let i=0;i<7;i++){let px=x+(i-3)*16,q=Math.sin(t*4+i)*2;let pts=[[px-10,y+69],[px-14,y+56],[px+q,y+47],[px+8,y+27-rand(i)*8]];path(pts,'#352c20',6);path(pts,'#8fbd6b',2.4);path([[px,y+47],[px+10,y+43],[px+15,y+35]],'#7bb756',2);poly([[px+8,y+32],[px+20,y+22],[px+18,y+33]],'#9bd776');}
  ellipse(x,y+68,66,10,'#8ac47899',1.5); 
 } else if(key==='blindness'){
  for(let i=0;i<9;i++){const a=t*2+i*TAU/9,px=x-29+Math.cos(a)*20,py=y+6+Math.sin(a)*10;glow(px,py,17,'#140c29e0',.93);glow(px-4,py,13,'#7654b06d',.6);}
  for(let i=0;i<4;i++){let q=(t*.6+i*.25)%1;path([[x-56+q*12,y-1+i*4],[x-42+q*12,y-7+i*5],[x-21+q*12,y-2+i*6]],'#a083ce',1.5,Math.sin(q*Math.PI)*.7);}
 } else if(key==='confusion'){
  for(let i=0;i<3;i++){let a=t*2.7+i*TAU/3,px=x+Math.cos(a)*55,py=y-53+Math.sin(a)*13;ellipse(px,py,7,7,'#edbfff',1.5,.9);let spiral=[];for(let j=0;j<23;j++){let u=j/22,an=u*TAU*1.6;spiral.push([px+u*5*Math.cos(an),py+u*5*Math.sin(an)])}path(spiral,'#fff3ff',1.1);glow(px,py,12,'#d98aff44');}
  ellipse(x,y-53,58,13,'#d79bf96f',1.2,.8);
 } else if(key==='sleep'){
  for(let i=0;i<3;i++){let q=(t*.44+i/3)%1,px=x-33+q*35+Math.sin(q*5)*8,py=y-4-q*73;g.save();g.globalAlpha*=Math.sin(Math.PI*q);txt('Z',px,py,12+q*13,'#c6cbff',true,'center');g.restore();}
  ellipse(x,y+68,35+Math.sin(t*3)*6,8,'#c5c7ff',1.1,.4);
 } else if(key==='bleeding'){
  for(let i=0;i<10;i++){let q=(t*.65+rand(i))%1,a=rand(i+20)*TAU,px=x+Math.cos(a)*(22+q*38),py=y+Math.sin(a)*39+q*18;let r=2+rand(i+25)*3;poly([[px,py-r*1.5],[px+r*.75,py],[px,py+r],[px-r*.75,py]],'#ed446b','#ffb0c7',.4);glow(px,py,9,'#f2486944',Math.sin(q*Math.PI));}
  ellipse(x,y,56+Math.sin(t*5)*5,47,'#e54b6977',1.6,.65);
 } else if(key==='armour'){
  for(let i=0;i<5;i++){let [dx,dy]=[[-11,-13],[11,-11],[31,-8],[19,22],[-20,-4]][i],px=x+dx,py=y+dy,pts=[[px-6,py-9],[px-2,py-3],[px-5,py+2],[px+3,py+6],[px+5,py+10]];path(pts,'#572c22',2.7,.9);path(pts,'#ffc894',.95,.98);path([pts[2],[px+3,py-2],[px+7,py-7]],'#ffd2a9',.75,.82);}
  for(let i=0;i<9;i++){let q=(t*.55+rand(i))%1,a=rand(i+12)*TAU,px=x+Math.cos(a)*(36+q*30),py=y+Math.sin(a)*23+q*43;g.save();g.globalAlpha*=Math.sin(q*Math.PI);g.translate(px,py);g.rotate(q*6+i);poly([[-4,-5],[5,-2],[6,5],[-3,4]],'#bba8a0','#ffcb9a');g.restore();}
 } else if(key==='disruption'){
  for(let i=0;i<7;i++){let a=i*TAU/7+t*.8,q=(t*.7+i*.17)%1,px=x+Math.cos(a)*57,py=y+Math.sin(a)*55;g.save();g.translate(px,py);g.rotate(a+t);poly([[-6,2],[0,-7],[7,1],[0,5]],'#c58bff9c','#f6d8ff');g.restore();path([[px,py],[px+(x-px)*.2,py+(y-py)*.3]],'#d9aaff',1.3,Math.sin(q*Math.PI));}
  for(let i=0;i<3;i++){let q=(t*.6+i/3)%1;ellipse(x,y,34+q*31,26+q*29,'#c997ff',1.1,(1-q)*.62);}
 } else if(key==='jam'){
  for(let i=0;i<5;i++){let a=(t*1.9+i*.55)%1,py=y-57+a*115,px=x-55+rand(i+Math.floor(t*6))*22;path([[px,py],[px+25,py],[px+27,py-4],[px+66,py-4],[px+69,py],[px+109,py]],'#65f4f3',1.4,.52);}
  for(let i=0;i<3;i++){g.save();g.translate(x+35,y-48);g.strokeStyle='#a9ffff';g.globalAlpha*=.55;g.lineWidth=1.5;g.beginPath();g.arc(0,0,5+i*5,Math.PI*1.2,Math.PI*1.8);g.stroke();g.restore();}
  path([[x+17,y-65],[x+51,y-31]],'#e2fffc',1.7,.9);
 }
 g.restore();
}
function bursts(x,y,t,c,mode='up'){let sign=mode==='down'?-1:1;for(let i=0;i<19;i++){let q=(t*.65+rand(i))%1,a=i*TAU/19,px=x+Math.cos(a)*(29+rand(i+20)*33),py=y+sign*(40-q*103);spark(px,py,1.7+rand(i)*2,c,Math.sin(q*Math.PI));}for(let i=0;i<3;i++){let q=(t*.7+i*.33)%1,py=y+sign*(44-q*100);path([[x-12,py+sign*6],[x,py-sign*5],[x+12,py+sign*6]],c,2.2,Math.sin(q*Math.PI));}}

const fieldColors={shards:'#c4d9f3',mist:'#a5db64',gravity:'#c5a2ff',mine:'#69e5ff'};
const surgeColors={fire:'#ff8a44',water:'#75defd',earth:'#e1bd80',electric:'#f6d76e',frost:'#b1f5ff',leaf:'#9cdb72',shadow:'#b996f9',light:'#ffe8a3',wind:'#a5e8d9',toxic:'#b5e869',metal:'#bbd6f0',psychic:'#edb7ff',undead:'#baa2e5'};
let fieldState={hazards:[null,null],amplify:false,firewall:false,disrupt:[false,false]};
function hasField(){return fieldState.hazards.some(Boolean)||fieldState.amplify||fieldState.firewall||fieldState.disrupt.some(Boolean);}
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
 if(i===0&&fieldState.amplify)overloadAura('amplify',0,0,t,.9);
 if(i===0&&fieldState.firewall)barrier(0,0,t,.83);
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
 amplify:!!state.amplify,firewall:!!state.firewall,disrupt:ids.map(side=>!!state.disrupt?.[side])};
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
 case 'blaze':conditionFx('burn',0,0,t,1);passiveWave(0,0,xx,yy,q,'#ff9d4d',1.4);break;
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
 // Keep the activation caption within the artwork area at phone sizes.
 g.save();g.globalAlpha*=a;g.font='bold '+Math.max(9,Math.min(12,p.s*12))+'px sans-serif';
 const w=g.measureText(d[0]).width+12, y=Math.max(3,p.y-70*p.s);
 g.fillStyle='#091524e6';g.fillRect(p.x-w/2,y,w,17);txt(d[0],p.x,y+12,Math.max(9,Math.min(12,p.s*12)),c,true,'center');g.restore();
}
function paintEvent(e,t,points){
 if(e.key.startsWith("passive-")){paintPassive(e,t,points);return;}
 if(['hazard-trigger','hazard-clear','amplify-hit','firewall-block','reconstruct','reboot','surge-charge','disrupt-pulse'].includes(e.key)){paintFieldEvent(e,t,points);return;}
 const i=e.i,p=points[i];if(!p)return;
 const {x,y,s}=p,q=clamp(t/e.duration),a=1-q;
 if(e.key==='drain'){
  const other=points[1-i];if(!other)return;
  for(let j=0;j<10;j++){let u=clamp(q*1.55-j*.055);if(u<=0||u>=1)continue;
   let px=other.x+(x-other.x)*u,py=other.y+(y-other.y)*u-26*Math.sin(Math.PI*u)+Math.sin(u*10+j)*9;
   glow(px,py,13,'#7bffbe77');ball(px,py,2.8,'#d4ffe0');}
  if(q>.35){ellipse(x,y,42*s,48*s,'#8cffb8',2,a);glow(x,y,50*s,'#99ffc440',a);}
  return;
 }
 g.save();g.translate(x,y);g.scale(s,s);
 if(e.key==='up'||e.key==='down'){g.globalAlpha*=Math.sin(Math.PI*q);bursts(0,0,t,e.key==='up'?'#81ec8c':'#f58a9a',e.key);}
 if(e.key==='switch'||e.key==='intro'){ellipse(0,0,30+q*35,55,'#8ceeff',2,a);for(let j=0;j<13;j++){let angle=j*TAU/13+t;glow(Math.cos(angle)*42,Math.sin(angle)*55,12,'#60dfff44',a);}}
 if(e.key==='miss'){let dir=i?1:-1;for(let j=0;j<5;j++)path([[dir*(-55+q*70),-35+j*15],[dir*(-25+q*70),-40+j*15]],'#ccefff',1.5,a);txt('MISS',0,-65,13,'#fff',true,'center');}
 if(e.key==='cleanse'||e.key==='release'){
  if(e.old==='freeze')for(let j=0;j<10;j++){let z=j*TAU/10;g.save();g.globalAlpha*=a;crystal(Math.cos(z)*(52+q*29),Math.sin(z)*(40+q*28),5*a,z);g.restore();}
  else if(e.key==='cleanse'){ellipse(0,0,20+q*64,17+q*62,'#baffdb',2.6,a);for(let j=0;j<15;j++){let z=j*TAU/15;spark(Math.cos(z)*(25+q*48),Math.sin(z)*(25+q*53),3.5,'#e3ffea',a);}}
  else if(e.old){if(i===0&&e.old==='blindness')g.scale(-1,1);conditionFx(e.old,0,0,t,a);}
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
 paintField(media.matches?.7:time/1000,points);
 for(let i=0;i<2;i++){const a=active[i],p=points[i];if(!a||!p||!a.kind)continue;g.save();g.translate(p.x,p.y);g.scale(p.s*(i===0&&a.kind==='blindness'?-1:1),p.s);conditionFx(a.kind,0,0,media.matches?.7:(time-a.start)/1000,1);g.restore();}
 for(const e of events)paintEvent(e,media.matches?e.duration*.4:(time-e.start)/1000,points);
 // In reduced motion, the static condition stays; transient effects are redrawn only on expiry.
 if(!media.matches)frame=requestAnimationFrame(tick);
 else if(events.length){const deadline=Math.min(...events.map(e=>e.start+e.duration*1000));clearTimeout(reducedTimer);reducedTimer=setTimeout(refresh,Math.max(20,deadline-now()+20));}
}
let reducedTimer=null;
function refresh(){if(frame===null&&visible()&&(hasPersistent()||events.length)){last=-Infinity;frame=requestAnimationFrame(tick);}else if(!visible())stop();}
function motion(i,key){
 if(media.matches)return;
 const a=art(i);if(!a?.animate)return;const dir=i?1:-1;
 // Individual translate/opacity properties preserve the rig's transform and mirror.
 try{if(key==='miss')a.animate([{translate:'0 0'},{translate:(dir*13)+'px -7px'},{translate:'0 0'}],{duration:320});
 else a.animate([{translate:(dir*24)+'px 0',opacity:.35},{translate:'0 0',opacity:1}],{duration:420,easing:'ease-out'});}catch{}
}
function event(side,key,old){let i=ids.indexOf(side);if(i<0)return;
 const duration=key.startsWith("passive-")&&Object.hasOwn(passiveData,key.slice(8))?(["phoenix","sturdy","chill","hunt"].includes(key.slice(8))?1.5:1.05):({drain:1.35,up:.8,down:.8,intro:.65,switch:.65,miss:.55,cleanse:.85,release:.35,level:1.5,boss:1.5,'hazard-trigger':.9,'hazard-clear':.65,'amplify-hit':.85,'firewall-block':.9,reconstruct:1.45,reboot:1.1,'surge-charge':1.35,'disrupt-pulse':.85})[key];if(!duration)return;
 events=events.filter(e=>e.i!==i||e.key!==key);events.push({i,key,old,start:now(),duration});if(events.length>12)events.shift();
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
  active[i]={identity:s.identity,kind:next,start:prev?.identity===s.identity&&prev.kind===next?prev.start:now()};
 }
 if(!hasPersistent()&&!events.length)stop();else refresh();
}
function finish(){fieldState={hazards:[null,null],amplify:false,firewall:false,disrupt:[false,false]};active=[null,null];battle=null;events=events.filter(e=>e.key==='level'||e.key==='amplify-hit'||e.key.startsWith('passive-'));if(events.length)refresh();else stop();}
function reset(){fieldState={hazards:[null,null],amplify:false,firewall:false,disrupt:[false,false]};clearTimeout(reducedTimer);reducedTimer=null;battle=null;active=[null,null];events=[];stop();}
document.addEventListener('visibilitychange',refresh);window.addEventListener('resize',refresh);
media.addEventListener?.('change',refresh);
const safe=fn=>(...args)=>{try{fn(...args);}catch{reset();}};
window.ScanbornBattleFX=Object.freeze({sync:safe(sync),fieldSync:safe(fieldSync),event:safe(event),finish:safe(finish),reset:safe(reset)});
})();
