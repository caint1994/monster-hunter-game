// Tempestalon: one shared texture, independent poses for the two arena slots.
;(()=>{
'use strict'
const {sin,cos,PI,exp}=Math
function sm(z){z=Math.min(1,Math.max(0,z));return z*z*(3-2*z)}
const wave=(t,a,b)=>sm((t-a)/(b-a))
const bell=(t,w)=>exp(-((t/w)**2))

const rad=PI/180
let source
function poly(g,pts,col){
 g.beginPath()
 for(const [x,y] of pts)g.lineTo(x,y)
 g.closePath()
 if(col){g.fillStyle=col;g.fill()}
}
const parts={
 "body": [2, 2, 680, 670, 127, 117, 680, 670],
 "wing": [690, 2, 862, 659, 487, 7, 862, 659],
 "tail": [2, 680, 800, 469, 721, 355, 800, 469],
 "cap": [810, 680, 518, 343, 304, 381, 518, 343],
 "left": [2, 1158, 416, 214, 40, 742, 416, 214],
 "right": [426, 1158, 463, 325, 247, 693, 463, 325]
}
function line(g,points,color,width){
 g.beginPath()
 for(const [x,y] of points)g.lineTo(x,y)
 g.strokeStyle=color;g.lineWidth=width;g.stroke()
}
function glow(g,x,y,r,opacity){
 if(opacity<=0||r<=0)return
 const f=g.createRadialGradient(x,y,0,x,y,r)
 f.addColorStop(0,'rgba(213,255,255,'+Math.min(1,opacity)+')')
 f.addColorStop(.44,'rgba(55,239,255,'+.42*opacity+')')
 f.addColorStop(1,'rgba(55,239,255,0)')
 g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
}
function star(g,x,y,r){
 g.beginPath()
 for(let j=0;j<8;j++){
  const a=j*PI/4,k=r*(j%2?.24:1)
  g.lineTo(x+k*cos(a),y+k*sin(a))
 }
 g.fillStyle='#ebffff';g.fill()
}




// Sample the same shoulder weights as the approved v3 rig. Warp only the
// wing and far shoulder layers. Both sides reuse the buffers sequentially.
const layers={}
function hinge(g,key,angle,nod){
 const near=key==='wing'
 const [cx,cy,inner,outer,left,top,w,h]=near?
  [602,555,48,252,320,-256,480,400]:[407,383,31,174,0,-32,336,336]
 const [sx,sy,sw,sh,l,t]=parts[key]
 if(!layers[key]){
  const canvas=document.createElement('canvas')
  canvas.width=sw;canvas.height=sh
  const ctx=canvas.getContext('2d')
  ctx.drawImage(source,sx,sy,sw,sh,0,0,sw,sh)
  const pixels=new Uint32Array(ctx.getImageData(0,0,sw,sh).data.buffer)
  canvas.width=w;canvas.height=h
  const image=ctx.createImageData(w,h)
  layers[key]={canvas,ctx,pixels,image,out:new Uint32Array(image.data.buffer),rows:[new Float32Array(2*w+2),new Float32Array(2*w+2)]}
 }
 const {canvas,ctx,pixels,image,out,rows}=layers[key]
 // Inverse mapping keeps feather edges joined. Each cell is eight pixels.
 const clamp=x=>Math.max(0,Math.min(1,x))
 for(let j=0;j<=h;j+=8){
  const row=rows[(j/8)%2],prev=rows[1-(j/8)%2]
  for(let i=0;i<=w;i+=8){
   const u=left+i*2.5-cx,v=top+j*2.5-cy
   let f=clamp((Math.hypot(u,v)-inner)/(outer-inner))
   f*=near?clamp(Math.max((70-v)/125,(u-105)/139)):clamp((27-v)/98)
   const a=-angle*rad*sm(f)
   let x=cx+u*cos(a)-v*sin(a),y=cy+v*cos(a)+u*sin(a)
   if(!near){
    const b=-nod*rad*sm(clamp((436-x)/149)*clamp((y-438)/130)),dx=x-380,dy=y-613
    x=380+dx*cos(b)-dy*sin(b);y=613+dy*cos(b)+dx*sin(b)
   }
   row[i*2]=x-l;row[i*2+1]=y-t
  }
  if(!j)continue
  for(let k=0;k<8;k++){
   const f=k/8
   let index=(j-8+k)*w
   for(let i=0;i<w*2;i+=16){
    let x=prev[i]+(row[i]-prev[i])*f,y=prev[i+1]+(row[i+1]-prev[i+1])*f
    const dx=(prev[i+16]+(row[i+16]-prev[i+16])*f-x)/8
    const dy=(prev[i+17]+(row[i+17]-prev[i+17])*f-y)/8
    for(let m=0;m<8;m++,x+=dx,y+=dy)
     out[index++]=x>=0&&y>=0&&x<sw&&y<sh?pixels[(y|0)*sw+(x|0)]:0
   }
  }
 }
 ctx.putImageData(image,0,0)
 g.drawImage(canvas,left,top,w*2.5,h*2.5)
}
function thunderChannel(g,x,y,X,Y,seed,w,color='#ffdc45',alpha=1){
 if(alpha<.02)return;
 g.save();g.globalAlpha*=Math.min(1,alpha);g.lineCap='butt';g.lineJoin='miter';
 const random=k=>{const v=Math.sin(k*127.1+seed*71.73)*43758.5453;return v-Math.floor(v)};
 const route=(x,y,X,Y,k)=>{const dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1,n=Math.max(3,Math.min(13,Math.ceil(l/17))),ps=[[x,y]];
 for(let j=1;j<n;j++){const p=(j+(random(k+j)-.5)*.55)/n,z=(random(k+j*31)-.5)*Math.min(l*.38,55)*Math.sin(p*Math.PI);ps.push([x+dx*p-dy/l*z,y+dy*p+dx/l*z])}ps.push([X,Y]);return ps};
 const draw=(ps,q)=>{g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));for(const [width,c] of [[q*5,'#237bff44'],[q*2.7,color],[q*.8,'#fffdeb']]){g.lineWidth=width;g.strokeStyle=c;g.stroke()}};
 const ps=route(x,y,X,Y,1),dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1;draw(ps,w);
 for(let j=2;j<ps.length-1;j+=3){const [sx,sy]=ps[j],sign=j%4===0?1:-1,r=(.10+random(j+201)*.16)*l;draw(route(sx,sy,sx+dx/l*r*.5-dy/l*r*sign,sy+dy/l*r*.5+dx/l*r*sign,j*43),w*.43)}
 g.restore();
}
function bolt(g,x,y,u,v,t,f,size){thunderChannel(g,x,y,u,v,Math.floor(t*13),size*1.2,'#ffda38',f)}
const titles=['tempest dive','surge slam','sky vortex','rift breaker','stormfront rush','tempest pursuit','thunderhead dive']
const impacts=[1.12,1.41,1.31,1.24,1.16,1.33,1.58]
function moveIndex(title){
 const i=titles.findIndex(k=>String(title).toLowerCase().includes(k))
 return i<0?undefined:i
}
// Match each main strike to the battle hit cue at 340 ms.
function clock(s,n){
 const h=impacts[n]
 return s<.34?s*h/.34:h+(s-.34)*(3-h)/.44
}
function draw(p,now){
 const g=p.ctx,n=p.move,age=(now-p.attack)/1000,hurt=(now-p.hit)/1000,guard=(now-p.guard)/1000
 const result=now>=p.result,win=result&&p.win,lost=result&&!win
 const hitNow=!result&&hurt>=0&&hurt<.63&&p.hit>p.attack
 const attack=!result&&!hitNow&&age>=0&&age<.78&&p.attack>p.guard
 const block=!result&&!attack&&!hitNow&&guard>=0&&guard<.88&&p.guard>p.attack
 const defending=hitNow||block
 const t=result?Math.min(6,(now-p.result)*.00165):attack?clock(age,n):defending?hitNow?1.4+hurt*2.54:guard*3.4:((now-p.start)/1000)%8
 const q=(l,r)=>wave(t,l,r),B=(l,r,u,v)=>q(l,r)-q(u,v),P=(c,w)=>bell(t-c,w)

 const hit=impacts[n],phase=2*PI*t
 let flap=14*sin(phase-.3)+2*sin(phase*2)
 let bank=2*sin(phase/2),nod=-2*sin(phase/2)+4*P(2.55,.28),fan=5*sin(phase/2-.9)
 let grab=4*sin(phase-.7),reach=3*cos(phase-.5),blink=Math.max(P(1.81,.071),P(5.6,.076))
 let fall=0,lift=0,shine=0,rush=0,protect=0,travel=0,dx=0
 let hover=13*cos(phase-.74)+6*sin(phase/2)
 if(attack){
  const prep=B(.08,hit-.51,hit-.39,hit-.04),fly=B(hit-.45,hit-.02,hit+.1,hit+.65)
  rush=B(hit-.44,hit,hit+.13,hit+.86)*(n!==2)
  lift=B(hit-.72,hit-.39,hit-.36,hit+.04)
  bank+=prep*11+[-13,13,7,-6,5,9,-18][n]*fly
  nod+=-6*prep+[9,-6,0,7,-3,-4,10][n]*fly
  grab+=18*prep+[-10,15,8,-17,-3,-11,-8][n]*fly
  reach+=13*prep+[4,17,6,9,12,-12,5][n]*fly
  flap=flap*(1-fly)-14*prep+[13,18,23,14,-8,15,7][n]*fly
  fan+=10*prep-13*fly
  if(n===2)flap+=10*sin(16*t)*fly
  if(n===5){rush-=.26*P(hit-.23,.092);bank-=17*P(hit-.23,.095);hover+=220*P(hit-.27,.13)}
  shine=prep+fly
  travel=(p.gap||0)*[1,1.08,0,1,1.1,1.04,1.04][n]*rush
  hover+=([-88,-81,-18,-32,24,-44,-103][n]*lift+[2,49,0,24,-14,10,29][n]*rush)*3.4
 }
 if(defending){
  const i=p.fire?3:block||p.protectedHit?(p.shield?2:1):0
  const hold=B(.26,.82,1.96,2.55)*(i!==0),shock=P(1.49,.16)*[1,.29,.12,.08][i]
  bank+=shock*15+hold*8;nod+=10*shock-8*hold
  blink=Math.max(blink,P(1.48,.12));flap+=hold*[0,16,-8,8][i]+6*shock
  grab+=hold*15;reach+=hold*19;shine=hold
  hover+=32*shock;dx=110*shock+40*hold
  if(i===1)protect=hold
 }
 if(win){
  lift=B(.59,1.48,3.85,5.32);shine=lift
  bank+=16*lift;nod+=8*lift;flap+=lift*(-5+7*sin(phase))
  grab-=8*lift;reach-=6*lift;fan+=13*lift;hover-=110*lift
 }
 if(lost){
  fall=.26*q(.43,1.21)+.74*q(1.62,2.68)
  blink=Math.max(blink,q(.73,1.32));hover=hover*(1-fall)+165*fall
  bank=bank*(1-fall)+7*fall;nod=nod*(1-fall)-16*fall
  flap=flap*(1-fall)+31*fall;fan=fan*(1-fall)+15*fall
  grab=grab*(1-fall)-12*fall;reach=reach*(1-fall)-12*fall
 }
 flap=Math.max(-16,Math.min(22,.95*flap))
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('tempestalon-advancing',!!travel)
 }

 function part(k){g.drawImage(source,...parts[k])}
 function pivot(x,y,a,dx=0,dy=0){g.translate(x+dx,y+dy);g.rotate(a);g.translate(-x,-y)}

 g.clearRect(0,0,1100,1000)
 const scale=.54*(1-.14*lift-.04*rush)
 g.save();g.translate(550,500);g.scale(scale,scale);g.translate(-768+dx,-512+hover)
 if(win)for(let j=0;j<4;j++)swirl(g,742,1040-j*101,711-54*j,136,5*t+j,-.18,lift,4)
 if(lost&&t>2.57&&t<3.25){
  const f=(t-2.57)/.68
  swirl(g,502,960,537*f,112*f,4*t,0,1-f,3)
 }
 function limb(k,x,y,a){g.save();pivot(x,y,a*rad);part(k);g.restore()}
 function bird(){
  g.save();pivot(598,642,bank*rad)
  limb('tail',778,702,fan);limb('left',402,782,grab)
  hinge(g,'body',-.85*flap+23*fall,.57*nod)
  hinge(g,'wing',flap,0)
  part('cap');limb('right',609,753,reach)
  if(blink>.01){
   g.save();pivot(380,613,.57*nod*rad)
   const lid=[[207,681,681],[218,669,683],[231,657,680],[239,649,671],[245,644,644]].map(([x,y,z])=>[x,y+(z-y)*blink])
   poly(g,[[207,681],[245,644],...lid.reverse()],'#f8edff');line(g,lid,'#220f34',6);g.restore()
  }
  if(!fall){
   const f=Math.max(P(1.22,.13),P(4.76,.16),P(6.38,.083),.75*shine)
   g.save();pivot(602,555,flap*rad)
   bolt(g,950,104,704,305,t,f,5);star(g,933,111,32*Math.max(0,cos(t*PI*1.5-3.5))**24);g.restore()
   bolt(g,121,823,330,908,t,f,4)
  }
  g.restore()
 }
 if(attack&&n>=4&&rush>.01){
  for(let j=3;j>0;j--){g.save();g.globalAlpha=.12*rush;g.translate(155*j,-39*j);part('wing');part('body');g.restore()}
 }
 bird()
 g.save();g.translate(60,-158);g.scale(1.78,1.78)
 if(defending&&(block||p.protectedHit||p.fire)){
  const power=B(.29,.89,2.01,2.59)
  if(p.fire&&power>0){
   glow(g,18,486,186,.65*power)
   for(let j=0;j<16;j++){
    const x=-56+9*j,h=power*(366+151*sin(j*PI/15)+78*sin(j*9+t*17))
    for(const [k,color] of [[1,'#ef531e'],[.74,'#ff9b1c'],[.43,'#fff3ac']]){
     const v=h*k
     g.fillStyle=color;g.beginPath();g.moveTo(x-18,761)
     g.quadraticCurveTo(x+22,761-v*.43,x+24*sin(j+13*t),761-v)
     g.quadraticCurveTo(x+26,761-v*.45,x+18,761);g.fill()
    }
   }
  }else if(p.shield&&power>0){
   const r=457*power
   g.save();g.globalAlpha=power
   g.beginPath();g.arc(384,396,r,0,2*PI)
   g.fillStyle='rgba(70,187,255,.12)';g.strokeStyle='#75e6ff';g.lineWidth=8;g.fill();g.stroke()
   for(let j=-2;j<=2;j++){
    const x=410-r+22*Math.abs(j),y=383+82*j
    poly(g,Array.from({length:6},(_,k)=>[x+46*cos(k*PI/3),y+46*sin(k*PI/3)]),'rgba(147,240,255,.28)')
    g.lineWidth=4;g.strokeStyle='#c6fcff';g.stroke()
   }
   g.restore()
  }
 }
 if(protect){
  g.beginPath();g.ellipse(258,481,207,227,0,PI-protect,PI+protect)
  g.strokeStyle='#8afaff';g.lineWidth=9*protect;g.stroke()
 }
 g.restore()
 g.restore()
}
function swirl(g,x,y,w,h,t,angle,f,size=1){
 if(f<=0)return
 g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha*=f
 for(let j=0;j<3;j++){
  const a=t+j*2*PI/3
  g.beginPath();g.ellipse(0,0,w,h,0,a,a+1.72)
  for(const [c,b] of [['#119ccc77',8],['#2aefee',3],['#ebffff',1]]){
   g.strokeStyle=c;g.lineWidth=b*size;g.stroke()
  }
 }
 g.restore()
}
// Draw in target coordinates with the source on the right.
if(window.scanbornMoves)window.scanbornMoves.tempestalon=function(g,title,progress,X,Y){
 const n=moveIndex(title)
 if(n===undefined)return false
 const t=clock(.78*progress,n),hit=impacts[n],z=t-hit,L=Math.abs(X)
 const q=(l,r)=>wave(t,l,r),B=(a,b,c,d)=>q(a,b)-q(c,d),power=B(hit-.08,hit+.093,hit+.35,hit+.81)
 g.save();g.scale(X<0?-1:1,1)
 const force=B(hit-.66,hit-.31,hit+.08,hit+.47)

 if(n===6)for(let j=0;j<4;j++)bolt(g,(j-1.5)*30,-126,0,0,t+j,B(hit-.13,hit,hit+.08,hit+.39),1.6)
 if(n===4||n===5)bolt(g,L*(1-.66*force),Y-10,0,0,t,B(hit-.27,hit,hit+.06,hit+.27),1.3)
 if(n!==2&&force>0){
  for(let k=0;k<16;k++){
   const x=L*(1-.56*force)+6*sin(k*19),y=Y+(k-8)*3
   line(g,[[x,y],[x+56+18*sin(k),y-5]],'rgba(85,232,255,'+.62*force+')',1+k%2)
  }
 }

 if(n===2||n===5){
  for(let j=0;j<5;j++){
   const f=(z+.6-.065*j)/.84
   if(f<=0||f>=1)continue
   if(n===2)swirl(g,L*(.8-f),Y*(1-f)+5*cos(j),11+32*f,39-3*j,13*t+j,0,sin(PI*f))
   else swirl(g,0,62-125*f,16+46*f,11+5*f,14*t+j,-.23,sin(PI*f))
  }
 }else if(n===1){
  for(let j=0;j<3;j++){
   const f=(z-.06*j)/.59
   if(f>0&&f<1)swirl(g,0,41,80*f,23*f,t*5,.02,1-f)
  }
 }else{
  for(let i=0;i<(n===3||n===6?2:1);i++){
   const f=(z+.155-.136*i)/.39
   if(f<=0||f>=1)continue
   g.save();g.rotate((i?1:-1)*[.78,0,0,.96,.18,0,.74][n]);g.globalAlpha=sin(PI*f)
   for(let j=-1;j<=1;j++){
    g.beginPath();g.moveTo(-55,14+8*j);g.quadraticCurveTo(0,-14+8*j,55,14+8*j)
    for(const [col,w] of [['#059ca9',6],['#58ffe3',3],['#ffffe7',1.5]]){
     g.strokeStyle=col;g.lineWidth=w*sin(PI*f);g.stroke()
    }
   }
   g.restore()
  }
 }
 if(z>-.02&&z<.39){
  const f=(z+.02)/.41,y=[-9,34,0,9,0,9,0][n]
  glow(g,0,y,59,1-f);star(g,0,y,32*bell(z-.054,.079))
  for(let j=0;j<23;j++){
   const r=9+f*(36+38*sin(51*j)**2),a=j*2.4,b=r+21*(1-f)
   line(g,[[r*cos(a),y+r*sin(a)],[b*cos(a),y+b*sin(a)]],'rgba(221,176,255,'+(1-f)+')',1.5)
  }
 }
 g.restore();return true
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.tempestalon-advancing{z-index:8}'
document.head.append(style)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const players=new Map()
const sides=['player','enemy'].map(s=>document.getElementById(s+'BattleMonster'))
let raf=0
function wake(){
 if(!raf&&!document.hidden&&!reduce.matches&&[...players.values()].some(p=>p.visible))raf=requestAnimationFrame(frame)
}
const viewport=new IntersectionObserver(entries=>{
 for(const e of entries){
   const p=players.get(e.target.parentElement)
   if(p?.art===e.target)p.visible=e.isIntersecting
 }
 wake()
})
function detach(p){
 p.side.closest('.battle-monster')?.classList.remove('tempestalon-advancing')
 viewport.unobserve(p.art);p.img.style.visibility='';p.canvas.remove();players.delete(p.side)
}
function frame(now){
 raf=0
 if(reduce.matches){for(const p of players.values())detach(p);return}
 if(document.hidden)return
 for(const p of players.values()){
   if(!p.visible||now-p.last<((now-p.start<750||now-p.attack<800||now-p.guard<900||now-p.hit<620||(now>=p.result&&now-p.result<3600))?32:49)||!p.img.naturalWidth)continue
   try{

     if(!source.complete)continue
     if(!source.naturalWidth)throw Error('Missing Tempestalon parts')
     draw(p,now);p.last=now
     if(!p.called&&now-p.result>=80){
       p.called=true;if(now-p.result<950)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Tempestalon static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Tempestalon"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 if(!source){
  source=new Image()
  source.src='artwork/roster-v2/tempestalon-parts.webp?v=3'
 }
 const canvas=document.createElement('canvas')
 canvas.width=1100;canvas.height=1000;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:auto;max-width:none;height:135%;left:50%;top:50%'
 canvas.style.setProperty('transform','translate(-50%,-50%)'+(side===sides[0]?' scaleX(-1)':''),'important')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const now=performance.now()
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0,force:1,fire:0}
 if(old&&!old.done){
   for(const k of ["hit","guard","shield","pending","fire","protectedHit","force"])p[k]=old[k]
   p.width=old.width;p.gap=old.gap;p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Tempestalon animation unavailable',e)}}
// Schedule the stamps and chimes against the same clock as the result pose.
const sound=document.getElementById('soundToggle')
const audible=()=>sound?.getAttribute('aria-pressed')==='true'
let audio
const notes=new Set()
document.addEventListener('click',safe(()=>{
 if(!audible()){for(const o of notes)o.stop();return}
 if(!players.size||audio?.state==='running')return
 const Audio=window.AudioContext||window.webkitAudioContext
 if(Audio){audio??=new Audio();audio.resume().catch(()=>{})}
}))
function cue(p,hz,delay){
 if(!p.visible||!audible()||document.hidden||audio?.state!=='running')return
 const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay
 notes.add(osc);osc.frequency.setValueAtTime(hz,start)
 if(hz<200)osc.frequency.exponentialRampToValueAtTime(62,start+.08)
 gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(hz<200?.063:.017,start+.006)
 gain.gain.exponentialRampToValueAtTime(.0001,start+(hz<200?.13:.36))
 osc.connect(gain);gain.connect(audio.destination)
 osc.onended=()=>{osc.disconnect();gain.disconnect();notes.delete(osc)}
 osc.start(start);osc.stop(start+.38)
}

function strikeSound(p){
 const n=p.move
 cue(p,n===1?74:98,.34)
 const count=[1,1,3,2,2,3,6][n]
 for(let j=0;j<count;j++)cue(p,(n===6?660:1020)*2**(j/5),.34+(j-count+1)*.045)
}
function impactSound(p,delay){
 cue(p,132,delay/1000)
 if(p.protectedHit)for(let i=0;i<3;i++)cue(p,(p.shield?1280:910)*2**(i/6),delay/1000+i*.03)
}
const call=safe(p=>{
 if(!audible()||audio?.state!=='running'||document.hidden||!p.visible)return

 const notesAt=p.win?[[1.04,740],[1.36,988],[1.68,1109],[2,1480],[2.68,1210],[3.08,1610]]:
 [[1.6,494],[2.27,370],[2.68,55],[2.94,277]]
 for(const [when,hz] of notesAt){
  const delay=when/1.65-(performance.now()-p.result)/1000
  if(delay<-.06)continue
  const start=audio.currentTime+Math.max(0,delay)
  const gain=audio.createGain(),osc=audio.createOscillator(),stamp=hz===55
  notes.add(osc);osc.frequency.setValueAtTime(stamp?154:hz,start)
  if(stamp)osc.frequency.exponentialRampToValueAtTime(58,start+.09)
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(stamp?.11:.029,start+.008)
  gain.gain.exponentialRampToValueAtTime(.0001,start+(stamp?.24:.87))
  osc.connect(gain);gain.connect(audio.destination)
  osc.onended=()=>{osc.disconnect();gain.disconnect();notes.delete(osc)}
  osc.start(start);osc.stop(start+.89)
 }
})
const refresh=safe(()=>sides.forEach(mount))
for(const side of sides)if(side)new MutationObserver(refresh).observe(side,{childList:true})
reduce.addEventListener('change',()=>{
 if(reduce.matches){for(const p of players.values())detach(p)}
 else refresh()
})
document.addEventListener('visibilitychange',wake)
refresh()
// Keep all move effects, damage text, health feedback and turn resolution intact.
function listen(api,key,after){
 if(!api?.[key])return
 const original=api[key],notify=safe(after)
 api[key]=function(...args){
   const value=original.apply(this,args)
   notify(...args)
   return value
 }
}
listen(window.scanbornMoves,'play',(target,source,title)=>{
 const p=mount(source)
 if(!p||p.done)return
 if(target===source){
   if(!/guard|shield|firewall|fortify|brace/i.test(title))return
   p.guard=performance.now();p.pending=!/firewall/i.test(title);p.shield=/shield/i.test(title)
   p.fire=/firewall/i.test(title)?1:0

 }else{
   p.fire=0;p.attack=performance.now()
   const a=p.art.getBoundingClientRect(),b=target.querySelector('.battle-artwork')?.getBoundingClientRect()
   const width=p.canvas.offsetWidth
   if(b&&width){
    const gap=b.left+b.width/2-a.left-a.width/2
    p.width=width;p.gap=Math.sign(gap)*Math.max(0,Math.abs(gap)-width*.44)
   }
   p.move=moveIndex(title)??0;strikeSound(p)
 }
})
listen(window.scanbornReactions,'hit',(target,bar,side,delay)=>{
 const p=mount(target)
 if(!p||p.done)return
 p.hit=performance.now()+(delay||0)
 p.protectedHit=!!p.pending
 p.force=p.protectedHit?(p.shield?.068:.25):1
 p.pending=false;impactSound(p,delay||0)
})
listen(window.scanbornReactions,'finish',(winner,loser)=>{
 for(const art of [winner,loser]){
   const p=mount(art?.parentElement)
   if(!p||p.art!==art)continue
   p.done=true;p.win=art===winner;p.result=performance.now()+650
 }
})
})()

