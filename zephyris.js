// Zephyris: one shared texture, independent poses for the two arena slots.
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
// Each entry maps a packed rectangle onto the full 1254px artwork.
const parts={
 "far": [2, 2, 341, 526, 39, 15, 401, 619],
 "wing": [349, 2, 513, 546, 577, 14, 604, 642],
 "leg": [868, 2, 257, 458, 148, 705, 302, 539],
 "hind": [1131, 2, 311, 452, 471, 713, 366, 532],
 "tail": [2, 596, 638, 326, 426, 692, 751, 384],
 "head": [646, 596, 377, 326, 363, 70, 443, 384],
 "body": [1029, 596, 335, 393, 304, 395, 394, 462],
 "arm": [2, 1024, 200, 253, 159, 507, 235, 298],
 "near": [208, 1024, 250, 254, 534, 510, 294, 299]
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



const titles=['wing peck','surge slam','breeze dart','rift breaker','crosswind flash','slipstream cut','slipstream spiral']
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
 const a=t*PI/4,beat=3*a,hit=impacts[n]
 let lift=0,spin=0,fall=0,rush=0,shine=0,protect=0,kick=0,travel=0,up=0
 let dx=4*sin(2*a),dy=-8*sin(2*a),lean=1.3*sin(2*a),nod=2.6*sin(2*a-.6)
 let spread=5+5*sin(beat),fold=0,fan=5*sin(beat-.3)
 let reach=4*sin(2*a-.7),pull=-3*sin(2*a-.24)
 let blink=Math.max(P(1.79,.067),P(5.43,.075),P(5.69,.06))
 if(attack){
  const prep=B(.07,hit-.5,hit-.39,hit-.08)
  lift=B(hit-.39,hit-.04,hit+.1,hit+.78)
  rush=n===2?0:B(hit-.35,hit,hit+.07,hit+.86)
  shine=prep*.72+lift
  dx+=27*prep;dy+=26*prep
  lean+=6*prep-[29,18,8,13,25,17,12][n]*lift
  nod+=6*prep+[-10,-6,1,6,11,5,3][n]*lift
  spread+=18*prep+[30,49,33,17,38,31,19][n]*lift
  fold=lift*.21
  reach+=-24*prep+[13,37,55,58,42,51,26][n]*lift
  pull+=14*prep+[-32,15,-48,32,-30,60,-38][n]*lift
  kick=[16,28,0,13,25,22,18][n]*lift
  fan-=19*lift
  if(n===6)spin=360*q(.63,1.53)
  travel=(p.gap||0)*[1.14,1.01,0,1,1.19,1.07,1.12][n]*rush
  up=([20,3,0,43,55,54,62][n]*rush+[35,68,0,28,42,41,30][n]*P(hit-.28,.17))/.284
 }else if(defending){
  const k=block||p.protectedHit||p.fire?(p.fire?3:p.shield?2:1):0
  const brace=k?B(.29,.83,2,2.48):0,shock=hitNow?P(1.53,.155)*[1,.25,.12,.06][k]:0
  lean+=11*shock-5*brace;dx+=25*shock;dy+=21*shock+19*brace
  nod+=12*shock-9*brace;blink=Math.max(blink,P(1.5,.1))
  reach+=brace*[0,77,45,61][k]-20*shock;pull+=brace*[0,66,-45,36][k]+17*shock
  spread+=brace*[0,32,11,24][k]+19*shock;fold=brace*.14;shine=brace
  if(k===1)protect=brace
 }else if(win){
  lift=B(.66,1.58,3.46,4.65);shine=lift;spin=360*q(1.75,2.65)
  nod+=12*B(.83,1.56,4.47,5.67)
  dy+=25*(P(.6,.21)+P(4.66,.15))
  reach+=57*lift;pull-=57*lift;spread+=lift*(15-17*cos(t*PI*3))
  kick=12*lift;fan-=12*lift;up=140*lift
 }else if(lost){
  fall=.26*q(.43,1.21)+.74*q(1.62,2.68)
  blink=Math.max(blink,q(.73,1.32));dx*=1-fall
  lean=lean*(1-fall)-12*fall;nod=nod*(1-fall)-23*fall
  dy=dy*(1-fall)+118*fall
  spread=spread*(1-fall)+52*fall;fold=.41*fall
  reach=reach*(1-fall)-9*fall;pull=pull*(1-fall)+17*fall
  fan=fan*(1-fall)+5*fall
 }
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('zephyris-advancing',!!travel)
 }

 function part(k){g.drawImage(source,...parts[k])}
 function pivot(x,y,a,dx=0,dy=0){g.translate(x+dx,y+dy);g.rotate(a);g.translate(-x,-y)}
 function glint(x,y,k){
  const f=shine*.66+.65*Math.max(0,cos(t*PI*1.5-1.75*k))**24
  if(f>.01){glow(g,x,y,82,.6*f);star(g,x,y,18*f)}
 }
 g.clearRect(0,0,1100,1000)
 const scale=.585*(1-(win?.17*B(1.35,1.75,2.64,3.12):attack&&n===6?.16*B(.45,.72,1.42,1.69):0))
 g.save();g.translate(550,500);g.scale(scale,scale);g.translate(-627,-627)
 if(win){
  const f=B(.6,1.55,3.66,4.96)
  for(let j=0;j<4;j++)swirl(g,600,940-j*172,762-63*j,168,5*t+j,-.18,f,2.5)
  for(let j=0;j<52;j++){
   const h=(t-.73-j*.048)/1.92
   if(h>0&&h<1)star(g,610+785*sin(13*j)+113*sin(h*7),1215-1170*h,27*sin(h*PI))
  }
 }
 if(lost&&t>2.57&&t<3.25){
  const f=(t-2.57)/.68
  swirl(g,480,1190,420*f,92*f,4*t,0,1-f,2)
 }
 // Shoulder pivots follow the torso. Feet stay anchored until takeoff.
 function root(){pivot(466,776,lean*rad,dx,dy)}
 function limb(k,x,y,r,u,v){
  g.save();pivot(x,y,r*rad,u,v);part(k);g.restore()
 }
 function wing(k,x,y,r){
  g.save();g.translate(x,y);g.rotate(r*rad);g.scale(1,1-fold);g.translate(-x,-y)
  part(k);if(k==='wing')glint(1008,128,2);g.restore()
 }
 function bird(){
  g.save();g.translate(0,-up);pivot(525,618,spin*rad)
  g.save();root();wing('far',333,489,-spread);wing('wing',600,493,spread);g.restore()
  limb('tail',559,866,fan,dx*.2,dy*.54)
  limb('leg',404,776,-kick+18*fall,dx*lift,dy*lift+62*fall)
  limb('hind',530,775,-kick*.86-17*fall,dx*lift,dy*lift+62*fall)
  root()
  limb('arm',360,536,reach,0,0);limb('near',568,534,pull,0,0)
  g.save();pivot(469,408,nod*rad);part('head');glint(432,208,1)
  if(blink>.85){
   poly(g,[[404,296],[422,280],[446,272],[475,269],[488,270],[474,299],[455,307],[424,305]],'#e5e5ef')
   line(g,[[418,293],[432,296],[447,295],[462,288],[478,278]],'#192136',8)
  }else if(blink>.01){
   const lid=[[420,295,295],[432,287,301],[449,282,302],[464,279,296],[474,276,276]].map(([x,y,z])=>[x,y+(z-y)*blink])
   poly(g,[[415,295],[477,273],...lid.reverse()],'#f9f6f5');line(g,lid,'#172337',7)
  }
  if(attack&&n===0){glow(g,366,300,215,shine*.66);star(g,366,300,72*shine)}
  g.restore();part('body');glint(453,476,0)
  if(attack&&n===2)glow(g,453,476,290,.78*shine)
  g.restore()
 }
 if(attack&&(n===4||n===6)&&rush>.01){
  for(let j=1;j<=3;j++){g.save();g.globalAlpha=.13*rush;g.translate(116*j,-26*j);bird();g.restore()}
 }
 bird()
 g.save();g.scale(1.56,1.56)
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
 g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=f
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
if(window.scanbornMoves)window.scanbornMoves.zephyris=function(g,title,progress,X,Y){
 const n=moveIndex(title)
 if(n===undefined)return false
 const t=clock(.78*progress,n),hit=impacts[n],z=t-hit,L=Math.abs(X)
 const q=(l,r)=>wave(t,l,r),B=(a,b,c,d)=>q(a,b)-q(c,d),power=B(hit-.08,hit+.093,hit+.35,hit+.81)
 g.save();g.scale(X<0?-1:1,1)
 const force=B(hit-.66,hit-.31,hit+.08,hit+.47)
 if(n===6)swirl(g,L/2,Y/2,L*.52,41,t*11,-.22,force)
 if(n!==2&&force>0){
  for(let k=0;k<16;k++){
   const x=L*(1-.56*force)+6*sin(k*19),y=Y+(k-8)*3
   line(g,[[x,y],[x+56+18*sin(k),y-5]],'rgba(85,232,255,'+.62*force+')',1+k%2)
  }
 }
 if(n===0){
  for(const s of [-1,1])line(g,[[6,0],[31,9*s],[58,29*s]],'rgba(190,255,255,'+force+')',2)
 }else if(n===1){
  for(let j=0;j<3;j++){
   const f=(z-.061*j)/.56
   if(f>0&&f<1)swirl(g,0,41,80*f,23*f,t*4,.03,1-f)
  }
 }else if(n===2){
  for(let j=-1;j<=1;j++){
   const f=(z+.47-.085*j)/.48
   if(f<=0||f>=1)continue
   const x=(L-18)*(1-f),y=(Y-15)*(1-f)+27*j*sin(PI*f)
   for(const [c,w] of [['#16c4f4',6],['#e1ffff',2]])line(g,[[x,y],[x+38,y-j*14*cos(PI*f)]],c,w)
   star(g,x,y,7)
  }
 }else if(n===6){
  for(let j=0;j<4;j++){
   const f=(z+.28-.093*j)/.82
   if(f>0&&f<1)swirl(g,0,44-92*f,25+39*f,16+8*f,14*t+j*.51,-.16,sin(PI*f))
  }
 }else{
  for(let j=0;j<(n===5?3:2);j++){
   const f=(z+.18-.054*j)/.47
   if(f<=0||f>=1)continue
   g.save();g.rotate(n===5?-.86:(j?-1:1)*(n===3?.85:.27))
   g.globalAlpha=sin(PI*f);g.translate(0,29*(f-.5)+j*7)
   g.beginPath();g.moveTo(-62,20);g.quadraticCurveTo(0,-20,62,20)
   for(const [c,w] of [['#229dd4',10],['#4effeb',5],['white',2]]){
    g.strokeStyle=c;g.lineWidth=w*g.globalAlpha;g.stroke()
   }
   g.restore()
  }
 }
 if(z>-.02&&z<.39){
  const f=(z+.02)/.41,y=[-9,34,0,9,0,9,0][n]
  glow(g,0,y,59,1-f);star(g,0,y,32*bell(z-.054,.079))
  for(let j=0;j<23;j++){
   const r=9+f*(36+38*sin(51*j)**2),a=j*2.4,b=r+21*(1-f)
   line(g,[[r*cos(a),y+r*sin(a)],[b*cos(a),y+b*sin(a)]],'rgba(160,255,255,'+(1-f)+')',1.5)
  }
 }
 g.restore();return true
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.zephyris-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('zephyris-advancing')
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
     if(!source.naturalWidth)throw Error('Missing Zephyris parts')
     draw(p,now);p.last=now
     if(!p.called&&now-p.result>=80){
       p.called=true;if(now-p.result<950)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Zephyris static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Zephyris"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 if(!source){
  source=new Image()
  source.src='artwork/roster-v2/zephyris-parts.webp?v=1'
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Zephyris animation unavailable',e)}}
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

