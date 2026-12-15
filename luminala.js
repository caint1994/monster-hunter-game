// Luminala: one shared texture, independent poses for the two arena slots.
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
 "head": [2, 2, 602, 338, 64, 8, 602, 338],
 "body": [612, 2, 378, 183, 153, 326, 378, 183],
 "front": [2, 350, 245, 269, 61, 448, 245, 269],
 "leg": [255, 350, 275, 305, 442, 441, 275, 305],
 "tail": [538, 350, 163, 146, 454, 302, 163, 146],
 "ear": [709, 350, 143, 81, 205, 172, 143, 81],
 "cover": [2, 666, 381, 192, 153, 321, 381, 192],
 "far": [391, 666, 173, 207, 58, 381, 173, 207],
 "hind": [572, 666, 205, 169, 358, 472, 205, 169]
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
 f.addColorStop(.44,'rgba(255,195,55,'+.42*opacity+')')
 f.addColorStop(1,'rgba(255,195,55,0)')
 g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
}
function star(g,x,y,r){
 g.beginPath()
 for(let j=0;j<8;j++){
  const a=j*PI/4,k=r*(j%2?.24:1)
  g.lineTo(x+k*cos(a),y+k*sin(a))
 }
 g.fillStyle='#fff9cd';g.fill()
}


// Keep each hoof rigid and blend rotation at its joint under the torso.
const joints={
 head:[225,332,22,110,-40,-120,424,256],
 front:[247,477,61,143,-124,310,272,288],
 leg:[466,482,63,147,312,320,288,296]
}
const layers={}
function hinge(g,key,angle){
 const [cx,cy,inner,outer,left,top,w,h]=joints[key]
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
 // Inverse mapping keeps joints joined. Each cell is eight pixels.
 const clamp=x=>Math.max(0,Math.min(1,x))
 for(let j=0;j<=h;j+=8){
  const row=rows[(j/8)%2],prev=rows[1-(j/8)%2]
  for(let i=0;i<=w;i+=8){
   const u=left+i*2-cx,v=top+j*2-cy
   let f=clamp((Math.hypot(u,v)-inner)/(outer-inner))

   if(key==='head')f=clamp(Math.max((-v-12)/86,(-u-23)/50))
   const a=-angle*rad*sm(f)
   let x=cx+u*cos(a)-v*sin(a),y=cy+v*cos(a)+u*sin(a)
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
 g.drawImage(canvas,left,top,w*2,h*2)
}

function halo(g,x,y,r,f,t){
 if(f<=0)return
 g.save();g.globalAlpha*=Math.min(1,f)
 for(let j=0;j<12;j++){
  const a=j*PI/6+t*.45,h=j%2?1.16:1.35
  const u=x+r*cos(a)*h,v=y+r*sin(a)*h
  line(g,[[x+r*cos(a),y+r*sin(a)],[u,v]],'#ffdf84',3)
  star(g,u,v,7*f)
 }
 for(const k of [1,.91]){
  g.beginPath();g.arc(x,y,r*k,0,2*PI);g.strokeStyle='#ffdf78';g.lineWidth=3;g.stroke()
 }
 g.restore()
}
const titles=['glow tap','surge slam','light flicker','rift breaker','radiant dash','lightstream','dawn dust']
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

 const hit=impacts[n],z=t-hit,a=PI*t,b=sin(a)
 let rise=11*cos(a),pitch=1.9*b,nod=-2*b+4*P(2.75,.42)
 let flick=3*sin(2*a)+14*P(2.2,.1)-9*P(2.36,.13)+11*P(6.1,.12)
 let wag=9*sin(2*a-.72)+8*P(4.4,.23)
 let lead=-5*b,rear=4*b,other=7*b,backleg=-6*b
 let blink=Math.max(P(1.32,.075),P(5.14,.085),P(5.42,.06))
 let shine=0,fall=0,lift=0,rush=0,dx=0,protect=0,travel=0
 if(attack){
  const charge=B(.08,hit-.5,hit-.39,hit-.01),strike=B(hit-.41,hit-.02,hit+.08,hit+.62)
  lift=B(hit-.69,hit-.31,hit-.27,hit+.12)
  rush=B(hit-.39,hit,hit+.09,hit+.75)*[1,1,0,1,1,0,0][n]
  shine=.83*charge+strike
  pitch+=charge*7+[-8,-17,4,-17,-11,3,10][n]*strike
  nod+=charge*5+[4,-4,-12,-7,6,-12,3][n]*strike
  lead+=-19*charge+[42,25,-4,16,34,-5,8][n]*strike
  other+=-8*charge+[0,35,7,19,21,5,-5][n]*strike
  rear+=-15*charge+[9,-8,-4,8,-11,5,3][n]*strike
  backleg+=10*charge+[-6,18,10,-4,-9,-4,12][n]*strike
  if(n===4){
   const stride=sin(19*z)*B(.24,.46,hit+.2,hit+.8)
   lead+=14*stride;rear-=16*stride;other-=22*stride;backleg+=20*stride
  }
  wag+=12*charge-16*strike;flick+=13*charge
  rise+=-[47,99,17,41,9,17,39][n]*lift+[5,37,0,9,7,1,-14][n]*strike
  travel=(p.gap||0)*rush*[1.08,1.11,0,1.09,1.2,0,0][n]
 }
 if(defending){
  const i=p.fire?3:block||p.protectedHit?(p.shield?2:1):0
  const hold=B(.29,.83,2,2.48)*(i!==0),shock=P(1.5,.155)*[1,.26,.1,.08][i]
  dx=38*shock+8*hold;rise+=24*shock+9*hold
  pitch+=10*shock-6*hold;nod+=8*shock-9*hold
  lead+=hold*29-12*shock;other+=hold*17;rear+=6*shock
  flick+=shock*17;blink=Math.max(blink,P(1.49,.1));shine=hold
  if(i===1)protect=hold
 }
 if(win){
  lift=B(.65,1.38,3.8,4.75);shine=lift;rise-=42*lift
  pitch+=11*lift;nod+=6*lift;lead-=14*lift;other+=18*lift
  rear-=9*lift;backleg+=13*lift;wag+=11*sin(4*a)*lift
 }
 if(lost){
  fall=.25*q(.4,1.2)+.75*q(1.48,2.68)
  const f=1-fall
  rise=rise*f+122*fall;blink=Math.max(blink,q(.89,1.56))
  pitch=pitch*f-3*fall;nod=nod*f-26*fall;flick=flick*f+8*fall;wag=wag*f+18*fall
  lead=lead*f+24*fall;rear=rear*f-25*fall;other=other*f-26*fall;backleg=backleg*f+21*fall
 }
 nod*=.49;lead*=.81
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('luminala-advancing',!!travel)
 }

 function part(k){g.drawImage(source,...parts[k])}
 function pivot(x,y,a,dx=0,dy=0){g.translate(x+dx,y+dy);g.rotate(a);g.translate(-x,-y)}

 g.clearRect(0,0,1100,1000)

 const scale=.97*(1-.085*lift-.12*fall)
 g.save();g.translate(550,500);g.scale(scale,scale);g.translate(dx-384,rise-384-42*fall)
 if(win)halo(g,384,345,300,B(.6,1.55,3.66,4.96),t)
 if(attack&&n>=2&&n!==3&&n!==4)halo(g,230,270,237,B(hit-.65,hit-.33,hit+.06,hit+.48),t)
 function limb(k,x,y,a){g.save();pivot(x,y,a*rad);part(k);g.restore()}

 function glint(x,y,i){
  const f=(1-fall)*(.68*shine+Math.max(0,cos(a-1.4*i))**24)
  if(f>.01){glow(g,x,y,72,.64*f);star(g,x,y,26*f)}
 }
 if(attack&&n===4&&rush>.01){
  for(let i=3;i>0;i--){
   g.save();g.translate(i*126,0);g.globalAlpha=.15*rush
   for(const key in parts)part(key)
   g.restore()
  }
 }
 g.save();pivot(360,434,pitch*rad)
 limb('tail',484,410,wag*.8);limb('hind',403,503,backleg);limb('far',200,438,other*.79)
 part('body');hinge(g,'leg',rear);hinge(g,'front',lead);hinge(g,'head',nod);part('cover')
 glint(294,388,2)
 g.save();pivot(225,332,nod*rad);limb('ear',233,243,flick*.76)
 if(blink>.01){
  const lid=[[109,274,274],[125,259,276],[147,249,278],[163,245,269],[179,239,239]].map(([x,y,z])=>[x,y+(z-y)*blink])
  poly(g,[[105,274],[185,231],...lid.reverse()],'#ffdc55');line(g,lid,'#27212d',5)
 }
 glint(269,82,0);glint(445,86,1);g.restore()
 g.save();pivot(247,477,lead*rad);glint(80,681,3)
 if(attack&&n===0)star(g,75,681,77*B(hit-.65,hit-.33,hit+.06,hit+.48))
 g.restore();g.save();pivot(466,482,rear*rad);glint(683,703,4);g.restore();g.restore()
 if(attack&&n===6){
  const f=B(hit+.49,hit+.88,hit+1.09,hit+1.39)
  halo(g,384,384,334*f,f,t)
  g.save();g.globalAlpha=f;g.fillStyle='#acffb9'
  for(let i=0;i<5;i++){
   const x=384+245*sin(i*4),y=384+150*cos(i*7)-245*f
   g.fillRect(x-21,y-7,42,14);g.fillRect(x-7,y-21,14,42)
  }
  g.restore()
 }
 g.save()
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
  for(const [c,b] of [['#bd671377',8],['#ffcf3d',3],['#fffce1',1]]){
   g.strokeStyle=c;g.lineWidth=b*size;g.stroke()
  }
 }
 g.restore()
}
// Draw in target coordinates with the source on the right.
if(window.scanbornMoves)window.scanbornMoves.luminala=function(g,title,progress,X,Y){
 const n=moveIndex(title)
 if(n===undefined)return false
 const t=clock(.78*progress,n),hit=impacts[n],z=t-hit,L=Math.abs(X)
 const q=(l,r)=>wave(t,l,r),B=(a,b,c,d)=>q(a,b)-q(c,d),power=B(hit-.08,hit+.093,hit+.35,hit+.81)
 g.save();g.scale(X<0?-1:1,1)
 const force=B(hit-.66,hit-.31,hit+.08,hit+.47)

 if(n===0||n===1||n===3||n===4){
  for(let j=0;j<15;j++){
   const x=L*(1-.62*force)+8*sin(j),y=Y+(j-7)*4
   line(g,[[x,y],[x+force*(41+26*sin(11*j)),y-(n===1?13:0)]],'rgba(255,213,103,'+.76*force+')',1.5)
  }
 }
 if(n===1){
  for(let j=0;j<3;j++){
   const f=(z-.065*j)/.53
   if(f>0&&f<1)swirl(g,0,48,82*f,21*f,7*t,.02,1-f)
  }
 }else if(n===2){
  for(let j=0;j<3;j++){
   const f=(z+.6-.115*j)/.41
   if(f>0&&f<1){
    const x=L*.77*(1-f),y=(Y-22)*(1-f)+35*(j-1)*sin(PI*f)
    glow(g,x,y,29,.73);star(g,x,y,13)
   }
  }
 }else if(n===3){
  for(const j of [-1,1]){
   const f=(z+.16+.063*j)/.48
   if(f>0&&f<1)for(const [w,col] of [[8,'#ff970c'],[4,'#ffe244'],[1.6,'#ffffef']])
    line(g,Array.from({length:37},(_,i)=>[(i-18)*3,(i-18)*2.7*j+.053*(i-18)**2]),col,w*sin(PI*f))
  }
 }else if(n===4){
  for(let j=0;j<29;j++)star(g,L*((j*13.7)%1),Y+26*sin(j*76+t*5),4*force)
 }else if(n===5){
  const f=B(hit-.43,hit,hit+.28,hit+.58)
  if(f>0)for(const [w,col] of [[21,'#ffa222'],[11,'#ffe244'],[4,'#fffff6']])
   line(g,Array.from({length:41},(_,i)=>[L*.78*(1-i*f/40),(Y-15)*(1-i*f/40)+2*sin(i*.42+t*22)]),col,w*f)
 }else if(n===6){
  for(let j=0;j<68;j++){
   const f=(z+.95-j*.004)/.86,h=(z-.066-j*.003)/.84
   if(f>0&&f<1)star(g,L*(1-f)+16*sin(j*42),(Y-34)*(1-f)-(34+28*sin(j))*sin(PI*f)+13*cos(j*11),4*sin(PI*f))
   if(h>0&&h<1)star(g,L*h+12*cos(j*87),Y*h-(35+20*sin(j))*sin(PI*h)+9*cos(j*11),4*sin(PI*h))
  }
 }
 if(z>-.02&&z<.39){
  const f=(z+.02)/.41,y=[-9,34,0,9,0,9,0][n]
  glow(g,0,y,59,1-f);star(g,0,y,32*bell(z-.054,.079))
  for(let j=0;j<23;j++){
   const r=9+f*(36+38*sin(51*j)**2),a=j*2.4,b=r+21*(1-f)
   line(g,[[r*cos(a),y+r*sin(a)],[b*cos(a),y+b*sin(a)]],'rgba(255,245,174,'+(1-f)+')',1.5)
  }
 }
 g.restore();return true
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.luminala-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('luminala-advancing')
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
     if(!source.naturalWidth)throw Error('Missing Luminala parts')
     draw(p,now);p.last=now
     if(!p.called&&now-p.result>=80){
       p.called=true;if(now-p.result<950)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Luminala static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Luminala"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 if(!source){
  source=new Image()
  source.src='artwork/roster-v2/luminala-parts.webp?v=1'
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Luminala animation unavailable',e)}}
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

