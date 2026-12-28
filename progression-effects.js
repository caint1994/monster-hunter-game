/* Scanborn progression VFX, derived from approved preview geometry. */
(()=>{'use strict';let g;const TAU=Math.PI*2;
const clamp=(x)=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},rand=i=>{let z=Math.sin(i*127.1+311.7)*43758.5453;return z-Math.floor(z)};
function rgba(hex,a){return hex+Math.floor(clamp(a)*255).toString(16).padStart(2,'0')}
function text(t,x,y,size=14,col='#eef5fd',weight='normal',align='left'){g.font=weight+' '+size+'px "DejaVu Sans"';g.fillStyle=col;g.textAlign=align;g.fillText(t,x,y);g.textAlign='left'}
function rr(x,y,w,h,r,fill,stroke=null,sw=1){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=sw;g.stroke()}}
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
function crystal(x,y,r,col,an=0,a=1){g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(an);const light='#e9faff',d=rgba(col,.8);poly([[-r*.58,-r*.35],[0,-r*1.45],[r*.65,-r*.45],[r*.63,r*.45],[0,r*1.05],[-r*.62,r*.38]],gradient(-r,-r,r,r,[[0,light],[.3,col],[1,'#19354b']]),light,.7);poly([[0,-r*1.45],[0,r*1.05],[r*.63,r*.45],[r*.65,-r*.45]],rgba(col,.48));pathline([[0,-r*1.45],[0,r*1.05]],light,.8,.65);g.restore()}
function icon(kind,x,y,r,c,t=0){g.save();g.translate(x,y);let bob=Math.sin(t*2.5)*3;g.translate(0,bob);glow(0,0,r*1.65,c,.23);
if(kind==='potion'){let body=gradient(-r,0,r,0,[[0,'#18354a'],[.22,'#b8fafb'],[.48,'#2bdca6'],[.8,'#117b87'],[1,'#14374a']]);rr(-r*.48,-r*.30,r*.96,r*1.04,r*.27,body,'#d5f9f1',1.6);rr(-r*.23,-r*.70,r*.46,r*.39,r*.07,'#bcd4d9','#ffffff');rr(-r*.32,-r*.81,r*.64,r*.23,4,'#758da8','#e0edf5');rr(-r*.30,-r*.13,r*.60,r*.5,8,'#4cf2af','#8bffe0');pathline([[-r*.40,-r*.08],[-r*.4,r*.32]],'#e7ffff',3,.7);for(let i=0;i<4;i++)dot(-r*.16+rand(i)*r*.35,r*.27-((t*.6+rand(i+12))%1)*r*.46,r*.035,'#ecfff8',.85)}
else if(kind==='battery'){rr(-r*.40,-r*.72,r*.80,r*1.44,9,gradient(-r,0,r,0,[[0,'#253d57'],[.3,'#c4d6ef'],[.52,'#506c8b'],[1,'#0d253d']]),'#d7edff',1.7);rr(-r*.18,-r*.86,r*.36,r*.16,3,'#bed0df');rr(-r*.29,-r*.47,r*.58,r*.94,5,'#153750','#5badd2');poly([[-r*.08,-r*.38],[r*.17,-r*.38],[r*.03,-r*.03],[r*.22,-r*.03],[-r*.13,r*.39],[-r*.04,r*.07],[-r*.22,r*.07]],'#b3fbff','#fff',.7)}
else if(kind==='shield'||kind==='gear'){let fill=gradient(-r,-r,r,r,[[0,'#e8f5ff'],[.26,c],[.63,'#47657e'],[1,'#102b42']]);poly([[-r*.72,-r*.52],[0,-r*.82],[r*.72,-r*.52],[r*.61,r*.21],[0,r*.82],[-r*.61,r*.21]],fill,'#ecf7ff',2);poly([[-r*.49,-r*.36],[0,-r*.56],[r*.49,-r*.36],[r*.4,r*.12],[0,r*.53],[-r*.4,r*.12]],'#132b42',c,1.5);if(kind==='gear'){crystal(0,-r*.04,r*.35,c,0,1)}else{pathline([[0,-r*.4],[0,r*.37]],c,5);pathline([[-r*.27,-r*.03],[r*.27,-r*.03]],c,5)}}
else if(kind==='essence'){for(let i=0;i<3;i++){let z=t*.8+i*TAU/3;ellipse(0,0,r*.68,r*.36,c,1.1,.77,z)}let gr=g.createRadialGradient(-r*.26,-r*.25,1,0,0,r*.61);gr.addColorStop(0,'#ffffff');gr.addColorStop(.23,c);gr.addColorStop(.68,rgba(c,.75));gr.addColorStop(1,'#132035');dot(0,0,r*.58,gr);ellipse(0,0,r*.59,r*.59,'#d5faff',1.2,.8);spark(-r*.2,-r*.22,r*.13,'#fff',.94)}
else if(kind==='crystal'||kind==='relic'){crystal(0,0,r*.69,c,Math.sin(t*1.4)*.13,1);if(kind==='relic'){for(let i=0;i<3;i++){let z=t*.4+i*TAU/3;arc(0,0,r*.84,z,z+.7,'#ffe8b2',3,.9)}}}
else if(kind==='egg'){let gr=gradient(-r,-r,r,r,[[0,'#eaf9ff'],[.24,'#91bde0'],[.58,'#5271b4'],[1,'#1e3557']]);g.beginPath();g.moveTo(0,-r*.81);g.bezierCurveTo(-r*.76,-r*.77,-r*.95,r*.74,0,r*.83);g.bezierCurveTo(r*.95,r*.74,r*.76,-r*.77,0,-r*.81);g.fillStyle=gr;g.fill();g.strokeStyle='#dcecff';g.lineWidth=1.7;g.stroke();for(let i=0;i<6;i++){let z=i*TAU/6;arc(0,0,r*.39,z,z+.4,'#b6faff',2,.75)}glow(0,0,r*.42,'#83f3ff',.5);spark(0,0,r*.15,'#eaffff',.9)}
else if(kind==='key'){let fill=gradient(-r,-r,r,r,[[0,'#fff2c2'],[.35,c],[1,'#795a33']]);g.rotate(-.6);ellipse(0,-r*.39,r*.33,r*.33,c,11,.95);ellipse(0,-r*.39,r*.33,r*.33,'#f9f1c1',2,.95);rr(-r*.075,-r*.11,r*.15,r*.91,4,fill);rr(0,r*.40,r*.34,r*.14,3,fill);rr(0,r*.61,r*.25,r*.14,3,fill)}
else if(kind==='coins'){for(let i=0;i<4;i++){let y=r*.36-i*r*.17;g.beginPath();g.ellipse(0,y,r*.61,r*.18,0,0,TAU);g.fillStyle=gradient(-r,y,r,y,[[0,'#82521f'],[.5,c],[1,'#8e611e']]);g.fill();g.strokeStyle='#fff0b0';g.lineWidth=1.5;g.stroke()}g.save();g.rotate(-.12);dot(0,-r*.28,r*.42,'#c8892f');ellipse(0,-r*.28,r*.41,r*.41,'#fff0b0',3);ellipse(0,-r*.28,r*.32,r*.32,'#895b24',1);text('HC',0,-r*.22,r*.24,'#fff3bc','bold','center');g.restore()}
g.restore()}
function emblem(x,y,r,col,t,q){g.save();g.translate(x,y);g.scale(.7+.3*q,.7+.3*q);g.globalAlpha*=q;let gr=gradient(-r,-r,r,r,[[0,'#effbff'],[.3,col],[.63,'#345d85'],[1,'#172942']]);poly([[0,-r], [r*.87,-r*.5],[r*.87,r*.48],[0,r],[-r*.87,r*.48],[-r*.87,-r*.5]],gr,'#e8f8ff',2);poly([[0,-r*.75],[r*.66,-r*.37],[r*.66,r*.37],[0,r*.75],[-r*.66,r*.37],[-r*.66,-r*.37]],'#101f32',col,1);for(let i=0;i<2;i++){let yy=(-.12+i*.36)*r;poly([[-r*.49,yy+12],[0,yy-r*.34],[r*.49,yy+12],[r*.49,yy+23],[0,yy-r*.15],[-r*.49,yy+23]],col); }g.restore()}
function star(x,y,r,col,a=1){g.save();g.globalAlpha*=a;let pts=[];for(let i=0;i<10;i++){let an=-Math.PI/2+i*Math.PI/5,d=i%2?r*.43:r;pts.push([x+Math.cos(an)*d,y+Math.sin(an)*d])}glow(x,y,r*2,col,.24);poly(pts,gradient(x-r,y-r,x+r,y+r,[[0,'#fff'],[.35,col],[1,rgba(col,.65)]]),'#fff5d0',.9);g.restore()}
function aura(t,type,col,intensity=1){
 const q=ease(t/.45),pulse=.65+.35*Math.sin(t*3),x=180,y=371;
 glow(x,297,148,col,.18*q*intensity);
 for(let i=0;i<3;i++){let z=(t*.62+i/3)%1;ellipse(x,y-66*z,72+z*58,18+z*9,col,1.3,(1-z)*.65*q*intensity)}
 for(let i=0;i<30;i++){let z=(t*(.38+rand(i)*.3)+rand(i+20))%1,an=rand(i+70)*TAU+t*.54,r=91+rand(i+88)*32,px=x+Math.cos(an)*r,py=390-z*218+Math.sin(an)*14,a=Math.sin(z*Math.PI)*q*.95;
 if(type==='Pyro'){poly([[px-4,py+8],[px-6,py],[px,py-13],[px+5,py+1],[px+3,py+8]],rgba(col,a));dot(px,py+2,1.8,'#ffedab',a)}
 else if(type==='Aqua'||type==='Toxic'){ellipse(px,py,2+rand(i)*5,3+rand(i)*5,col,1.5,a);dot(px-1,py-2,1,'#efffff',a)}
 else if(type==='Earth'||type==='Metal'){g.save();g.globalAlpha=a;poly([[px-5,py-2],[px+1,py-6],[px+6,py],[px+2,py+5],[px-4,py+3]],gradient(px-6,py-5,px+6,py+6,[[0,col],[1,'#353e49']]),col,.65);g.restore()}
 else if(type==='Frost'){for(let k=0;k<3;k++){let b=k*Math.PI/3;pathline([[px-6*Math.cos(b),py-6*Math.sin(b)],[px+6*Math.cos(b),py+6*Math.sin(b)]],col,1.4,a)}}
 else if(type==='Leaf'){g.save();g.translate(px,py);g.rotate(an);poly([[-6,0],[0,-4],[7,0],[0,4]],rgba(col,a));pathline([[-4,0],[4,0]],'#d0ffd6',.6,a);g.restore()}
 else if(type==='Shadow'||type==='Undead'){glow(px,py,11,col,.24*a);arc(px,py,5,an,an+3,col,1.6,a)}
 else if(type==='Wind'){arc(px,py,9,an,an+1.7,col,1.8,a)}
 else if(type==='Psychic'){ellipse(px,py,5,2,col,1.6,a,an);dot(px,py,1.3,'#fff',a)}
 else if(type!=='Thunder')spark(px,py,3+rand(i)*3,col,a)
 }
 if(type==='Thunder'){for(let i=0;i<4;i++){let a=t*1.3+i*TAU/4,seed=i*12+Math.floor(t*6)*19,px=x+Math.cos(a)*123,py=275+Math.sin(a)*108;bolt(px,py,x+Math.cos(a+.4)*74,285+Math.sin(a+.4)*58,col,seed,.72*q*pulse);bolt(px,py,px+Math.cos(a)*28,py-23,col,seed+9,.6*q)}}
}
function statGlyph(kind,x,y,r,c,t){g.save();g.translate(x,y);glow(0,0,r*1.45,c,.2);if(kind==='heart'){g.beginPath();g.moveTo(0,r*.6);g.bezierCurveTo(-r*1.4,-r*.15,-r*.44,-r*.94,0,-r*.39);g.bezierCurveTo(r*.44,-r*.94,r*1.4,-r*.15,0,r*.6);g.fillStyle=c;g.fill();pathline([[-r*.7,0],[-r*.24,0],[-r*.08,-r*.28],[r*.13,r*.22],[r*.28,0],[r*.7,0]],'#fff',2.5)}
else if(kind==='slash'){for(let i=0;i<3;i++)pathline([[-r*.7+i*r*.23,r*.5],[r*.28+i*r*.23,-r*.56]],c,6);pathline([[-r*.71,r*.54],[r*.31,-r*.59]],'#fff',1.5)}
else if(kind==='shield')icon('shield',0,0,r,c,t);
else if(kind==='orb'){for(let j=0;j<3;j++)ellipse(0,0,r*.8,r*.35,c,2,.9,t+j*TAU/3);glow(0,0,r*.58,c,.8);dot(0,0,r*.18,'#fff')}
else if(kind==='barrier'){for(let j=0;j<2;j++){let z=r*(.8-j*.2);poly(Array.from({length:6},(_,k)=>[Math.cos(k*TAU/6)*z,Math.sin(k*TAU/6)*z]),rgba(c,.08),c,2)}spark(0,0,r*.25,'#f5ffff')}
else if(kind==='speed'){for(let j=0;j<3;j++)pathline([[-r*.7+j*r*.25,-r*.44],[r*.05+j*r*.25,0],[-r*.7+j*r*.25,r*.44]],c,5)}
g.restore()}
function medal(kind,c,t){let turn=t>2.1?1:Math.max(.16,Math.abs(Math.cos(t*1.7)));g.save();g.translate(180,279);g.scale(turn,1);poly([[-49,-88],[-18,-88],[0,-41],[18,-88],[49,-88],[23,-25],[-23,-25]],gradient(-49,-88,49,-20,[[0,c],[.5,'#183a55'],[1,c]]),c,1);dot(0,0,69,'#936a35');dot(0,0,64,gradient(-63,-62,63,62,[[0,'#fff0b8'],[.3,c],[.7,'#3d6585'],[1,'#a97835']]));ellipse(0,0,51,51,'#fff1bf',2);dot(0,0,47,'#14263b');
 if(kind==='Aqua'){for(let j=0;j<3;j++){let pts=[];for(let k=0;k<13;k++)pts.push([-32+k*5.3,-13+13*j+Math.sin(k*.6+t)*5]);pathline(pts,c,3)}}
 else if(kind==='Pyro'){poly([[-19,25],[-26,4],[-11,-23],[-5,-7],[10,-33],[28,3],[21,25]],c);poly([[-7,20],[0,-4],[10,20]],'#fff2a5')}
 else if(kind==='Earth'){poly([[-30,22],[-9,-18],[1,-2],[13,-29],[32,22]],c);pathline([[-9,-18],[0,3],[13,-29]],'#eaffd5',2)}
 else{poly([[-7,-35],[20,-35],[4,-6],[22,-6],[-12,35],[-1,4],[-24,4]],c,'#e5fbff',1.3)}g.restore()}
function trophy(t,col){let q=ease(t/.8);g.save();g.translate(180,268);g.scale(q,q);const gold=gradient(-72,0,72,0,[[0,'#986120'],[.22,'#ffcf5c'],[.5,'#fff1ae'],[.76,'#d79b2b'],[1,'#754b21']]);for(let k of [-1,1]){g.beginPath();g.moveTo(k*45,-44);g.bezierCurveTo(k*114,-68,k*103,26,k*39,29);g.strokeStyle=col;g.lineWidth=10;g.stroke()}g.beginPath();g.moveTo(-60,-57);g.lineTo(60,-57);g.bezierCurveTo(57,3,35,31,12,39);g.lineTo(12,75);g.lineTo(47,81);g.lineTo(47,96);g.lineTo(-47,96);g.lineTo(-47,81);g.lineTo(-12,75);g.lineTo(-12,39);g.bezierCurveTo(-35,31,-57,3,-60,-57);g.fillStyle=gold;g.fill();g.strokeStyle='#ffedb6';g.lineWidth=2;g.stroke();star(0,-18,26,'#a96b23',1);g.restore()}
const palette={fire:['Pyro','#ff7b39'],water:['Aqua','#43c5ff'],earth:['Earth','#daa16d'],electric:['Thunder','#80caff'],frost:['Frost','#a1ecff'],leaf:['Leaf','#64dc8c'],shadow:['Shadow','#ad80ff'],light:['Light','#ffe5a1'],wind:['Wind','#abf3e3'],toxic:['Toxic','#c7ed60'],metal:['Metal','#bac9dd'],psychic:['Psychic','#f2a0ff'],undead:['Undead','#a6e6c9'],insect:['Insect','#c1ef62'],warrior:['Warrior','#ff866c']};
const stars=[['Max level','#38bdf8'],['Max training','#4ade80'],['Legendary rarity','#eab308'],['Battle mastery','#f87171'],['Maximum bond','#c084fc'],['Perfection','#f1f5f9']];
const stats={hp:['HP','#68e3a5','heart'],attack:['Attack','#ff7b67','slash'],defence:['Defence','#76bfff','shield'],specialAttack:['Special Attack','#dda6ff','orb'],specialDefence:['Special Defence','#83e7e9','barrier'],speed:['Speed','#ffd36a','speed']};
const media=window.matchMedia('(prefers-reduced-motion: reduce)');
let active=null,frame=null,nextTimer=null,last=-Infinity;const queue=[],inline=new Map();
function el(tag,cl,text){let n=document.createElement(tag);if(cl)n.className=cl;if(text!==undefined)n.textContent=text;return n}
function paint(job,t){
 const c=job.canvas;g=c.getContext('2d');if(!g)return;g.setTransform(c.width/360,0,0,c.height/300,0,0);g.clearRect(0,0,360,300);
 const e=job.event,[type,baseCol]=palette[e.type]||palette.light,col=e.color||baseCol;
 g.save();g.translate(0,-123);
 if(e.kind==='monster'||e.kind==='expedition'){
  aura(t,type,col,.93);
  if(e.ability){for(let i=0;i<3;i++)arc(180,285,66+i*14,t+i*2,t+i*2+1.1,col,2,ease(t/.45)*.85);}
  if(e.max){star(180,167,22,'#ffc964',ease(t/.7));for(let j=0;j<12;j++){let a=j*TAU/12+t*.15;pathline([[180+Math.cos(a)*112,285+Math.sin(a)*109],[180+Math.cos(a)*135,285+Math.sin(a)*132]],'#ffc964',2,ease(t/.65)*.8)}}
  if(e.stat){let s=stats[e.stat];if(s)statGlyph(s[2],180,168,28,s[1],t)}
  if(e.crystal){const q=ease(t/1.1);crystal(180,164,26*(1-q)+.1,col,t*.5,1-q);for(let j=0;j<18;j++){let z=clamp(q*1.3-rand(j)*.3),x=180+Math.cos(j*2.4)*65*(1-z),y=165+z*110;dot(x,y,2.5,col,Math.sin(z*Math.PI));}}
  if(e.stars?.length){let n=e.stars.length;for(let j=0;j<n;j++){let index=e.stars[j],q=ease((t-j*.13)/.35);star(180+(j-(n-1)/2)*42,145,17*(.7+.3*q),stars[index][1],q)}}
  particleBurst(180,285,t,col,26,110,.3,1.4);
 }else if(e.kind==='gear'){
  const q=ease((t-.7)/.65),c0=e.previousColor||'#60a5fa',turn=t>1.5?1:Math.max(.15,Math.abs(Math.cos(t*2.6)));g.save();g.translate(180,272);g.scale(turn,1);icon('gear',0,0,77,t<.7?c0:col,t);g.restore();
  for(let i=0;i<5;i++){let z=(t*.75+i*.2)%1;arc(180,272,65+z*61,t+i,t+i+.75,col,2.7,(1-z)*.68)}particleBurst(180,272,t,col,44,124,.65,1.3);if(q<1)for(let j=0;j<3;j++)crystal(180+Math.cos(t+j*TAU/3)*90*(1-q),272+Math.sin(t+j*TAU/3)*90*(1-q),9,'#b6f4ff',t,1-q)
 }else if(e.kind==='medal'){aura(t,type,col,.52);medal(type,col,t);particleBurst(180,279,t,col,31,110,.4,1.3);}
 else if(e.kind==='champion'){for(let i=0;i<44;i++){let x=rand(i)*350,y=132+(rand(i+44)*270+t*(45+rand(i+11)*70))%275;g.save();g.translate(x,y);g.rotate(t*2+i);g.fillStyle=i%3?'#fbbf24':'#ffebbd';g.globalAlpha=.7;g.fillRect(-2,-4,4,8);g.restore()}trophy(t,col);particleBurst(180,276,t,col,40,130,.5,1.5)}
 else if(e.kind==='rank'){let q=ease((t-.7)/.5);g.save();g.translate(180,270);g.scale(1-.7*Math.sin(q*Math.PI),1);emblem(0,0,76,t<.7?'#95a9bc':col,t,1);g.restore();for(let i=0;i<3;i++)arc(180,270,93+i*10,t+i*TAU/3,t+i*TAU/3+1.3,col,1.8,.65);particleBurst(180,270,t,col,30,115,.7,1.4)}
 g.restore();
}
function draw(job,t){try{paint(job,t)}catch(error){console.warn("Progression rendering unavailable",error);job.canvas?.remove();}}
function makeStage(event,stage){
 stage.classList.add('scanborn-progression-stage');const art=event.art?.();if(art){art.classList.add('scanborn-progression-art');stage.append(art);}
 const canvas=el('canvas','scanborn-progression-canvas');canvas.setAttribute('aria-hidden','true');let dpr=Math.min(1.5,window.devicePixelRatio||1);canvas.width=Math.round(360*dpr);canvas.height=Math.round(300*dpr);if(!canvas.getContext('2d'))return null;stage.append(canvas);return canvas;
}
function schedule(){if(frame===null){frame=requestAnimationFrame(tick)}}
function tick(now){
 frame=null;if(now-last<40){schedule();return}last=now;
 if(active&&!active.static){let t=(now-active.start)/1000;if(!active.node.isConnected||t>=active.duration){active.node.remove();active=null;drain()}else draw(active,Math.min(t,2.9));}
 for(const [stage,job] of inline){let t=(now-job.start)/1000;if(!stage.isConnected){inline.delete(stage);continue}draw(job,Math.min(t,job.duration));if(t>=job.duration)inline.delete(stage)}
 if((active&&!active.static)||inline.size)schedule();
}
function drain(){
 if(active||!queue.length||document.hidden)return;
 // Respect already-open reward / scanner dialogues; no timing or input changes.
 const e=queue[0];if(e.host&&!e.host.open){queue.shift();drain();return}
 if(!e.host&&document.querySelector('dialog[open]')){if(nextTimer===null)nextTimer=setTimeout(()=>{nextTimer=null;drain()},350);return;}
 queue.shift();const [ty,col]=palette[e.type]||palette.light;
 const n=el('aside','scanborn-progression-notice');n.style.setProperty('--progression-accent',e.color||col);n.setAttribute('role','status');
 n.append(el('strong','scanborn-progression-title',e.title),el('span','scanborn-progression-label',e.label));
 if(e.detail)n.append(el('small','scanborn-progression-detail',e.detail));
 const stage=el('div','scanborn-progression-stage');n.insertBefore(stage,n.children[1]);
 (e.host||document.body).append(n);const c=makeStage(e,stage);
 const duration=e.duration||3.1;
 if(media.matches||!c){if(c){draw({canvas:c,event:e},2.9)}active={node:n,canvas:c,event:e,start:performance.now(),duration,static:true};setTimeout(()=>{if(active?.node===n){n.remove();active=null;drain()}},duration*1000);return;}
 active={node:n,canvas:c,event:e,start:performance.now(),duration};schedule();
}
function notify(e){if(document.hidden||!e?.title)return false;if(queue.length>=12)queue.shift();queue.push(e);drain();return true;}
function modal(stage,e){if(!stage?.isConnected)return false;let c=makeStage(e,stage);if(!c)return false;stage.classList.add('scanborn-progression-custom');let job={canvas:c,event:e,start:performance.now(),duration:2.8};if(media.matches||document.hidden)draw(job,job.duration);else{inline.set(stage,job);schedule()}return true;}
function clear(){queue.length=0;if(nextTimer!==null){clearTimeout(nextTimer);nextTimer=null}if(active){active.node.remove();active=null}for(const job of inline.values())if(job.canvas.isConnected)draw(job,job.duration);inline.clear();if(frame!==null){cancelAnimationFrame(frame);frame=null}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});window.addEventListener('pagehide',clear);media.addEventListener?.('change',clear);
const safe=fn=>(...a)=>{try{return fn(...a)}catch(e){console.warn('Progression visual unavailable',e);return false}};
window.ScanbornProgressionFX=Object.freeze({notify:safe(notify),modal:safe(modal),clear:safe(clear),stats,stars,palette});
})();
