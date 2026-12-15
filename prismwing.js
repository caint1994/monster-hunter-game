// Prismwing: one shared texture, independent poses for the two arena slots.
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
 "near": [2, 2, 707, 810, 431, 10, 707, 810],
 "far": [717, 2, 330, 729, 113, 28, 330, 729],
 "plume": [1055, 2, 297, 376, 209, 365, 297, 376],
 "body": [2, 824, 674, 351, 132, 661, 674, 351],
 "tail": [684, 824, 481, 174, 759, 663, 481, 174],
 "small": [1173, 824, 144, 285, 125, 472, 144, 285],
 "leg1": [2, 1184, 223, 308, 36, 892, 223, 308],
 "leg2": [233, 1184, 132, 321, 356, 899, 132, 321],
 "leg3": [373, 1184, 218, 297, 491, 902, 218, 297],
 "leg4": [599, 1184, 295, 319, 577, 863, 295, 319],
 "back1": [902, 1184, 163, 220, 193, 953, 163, 220],
 "back2": [1073, 1184, 93, 264, 467, 901, 93, 264],
 "ruff": [1056, 400, 189, 140, 281, 662, 189, 140],
 "collar": [1056, 563, 293, 209, 181, 780, 293, 209]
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




const colors=['#ff569c','#ff974e','#ffe85b','#5cffb2','#50ddff','#7389ff','#d866ff']
function jewel(g,x,y,r,b,color,f=1){
 if(r<.2)return
 g.save();g.translate(x,y);g.rotate(b);g.globalAlpha*=f
 const w=r*.54
 poly(g,[[r,0],[0,w],[-r,0],[0,-w],[r,0]],color)
 g.lineWidth=Math.max(1,r*.06);g.strokeStyle='#fff';g.stroke()
 poly(g,[[r,0],[0,w],[0,0]],'#ffffffbe')
 line(g,[[-r,0],[0,0],[0,-w]],'#fff4feac',r*.06)
 g.restore()
}
function halo(g,x,y,r,f,t){
 if(f<=0)return
 g.save();g.globalAlpha*=f;g.translate(x,y)
 for(let j=0;j<12;j++){
  const a=j*PI/6+t*.45,h=j%2?1.16:1.35
  line(g,[[r*cos(a),r*sin(a)],[r*h*cos(a),r*h*sin(a)]],'#ffdf84',r*.018)
  star(g,r*h*cos(a),r*h*sin(a),r*.04)
 }
 for(const k of [1,.91]){
  g.beginPath();g.arc(0,0,r*k,0,2*PI);g.strokeStyle='#ffdf78';g.lineWidth=r*.014;g.stroke()
 }
 g.restore()
}
const titles=['prism wing','surge slam','rainbow ray','rift breaker','prismatic flare','prism disruption','mirage cascade']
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

 const hit=impacts[n],a=PI*t,beat=3*a
 let flap=.5-.5*cos(beat),bank=1.4*sin(a),wag=6*sin(a-.9)
 let feel=4*sin(a+.2)+6*P(1.6,.17)-5*P(1.83,.14)
 let blink=Math.max(P(2.26,.078),P(6.1,.081))
 let fall=0,lift=0,shine=0,dx=0,fold=0,protect=0
 let rise=11*sin(a)+6*cos(beat-.51)
 // Attacks never translate the caster toward the other slot.
 if(attack){
  const charge=B(.04,hit-.68,hit-.52,hit-.18),cast=B(hit-.55,hit-.28,hit-.09,hit+.44)
  shine=.68*charge+cast
  bank+=charge*6+[-6,-9,-3,-7,4,3,7][n]*cast
  wag+=charge*6-cast*9;feel+=charge*6-9*cast
  rise+=[-18,-38,-7,-21,-32,-11,-43][n]*charge+[5,19,0,15,-6,5,-14][n]*cast
  flap=flap*(1-.87*charge)*(1-cast)+[.99,.91,.27,.8,.18,.47,.05][n]*cast
  fold=charge*.44+cast*.61
 }
 if(defending){
  const i=p.fire?3:block||p.protectedHit?(p.shield?2:1):0
  const hold=B(.22,.79,2,2.51)*(i!==0),shock=P(1.51,.154)*[1,.29,.12,.07][i]
  blink=Math.max(blink,P(1.46,.12));dx=shock*38;rise+=24*shock
  bank+=8*shock-6*hold;feel+=shock*12;wag+=9*shock;shine=hold
  flap=flap*(1-hold)+[0,.94,.34,.68][i]*hold;fold=.84*hold
  if(i===1)protect=hold
 }
 if(win){
  lift=B(.61,1.36,3.89,4.88);rise-=42*lift;shine=lift;fold=.61*lift
  bank+=6*lift;flap*=1-.48*lift;wag+=lift*7*sin(3*a)
 }
 if(lost){
  fall=.26*q(.47,1.22)+.74*q(1.65,2.65)
  const f=1-fall
  flap=flap*f+1.18*fall;bank=bank*f-6*fall;wag=wag*f+17*fall;feel=feel*f-11*fall
  blink=Math.max(blink,q(.77,1.33));rise=rise*f+111*fall;fold=fall
 }
 function part(k){g.drawImage(source,...parts[k])}
 function pivot(x,y,a,dx=0,dy=0){g.translate(x+dx,y+dy);g.rotate(a);g.translate(-x,-y)}

 function limb(k,x,y,r){g.save();pivot(x,y,r*rad);part(k);g.restore()}
 function foot(k,x,y,j,rot){
  limb(k,x,y,rot*fold+(1-fall)*(2.2*sin(a-j*.64)+1.1*sin(beat+.75*j)))
 }
 function glint(x,y,j){
  const f=(1-fall)*(.75*shine+Math.max(0,cos(a-1.5*j))**20)
  if(f>.01){glow(g,x,y,122,.68*f);star(g,x,y,58*f)}
 }
 function wing(k,x,y,r,h,u,v,j){
  g.save();g.translate(x,y);g.rotate(r*rad);g.scale(1,h);g.translate(-x,-y)
  part(k);glint(u,v,j)
  if(attack){
   const f=B(hit-.91,hit-.53,hit-.19,hit+.22)
   if(f>0){
    g.globalAlpha=f;g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u-94,v+241,x,y)
    g.strokeStyle='#fff3bd';g.lineWidth=9;g.stroke()
   }
  }
  g.restore()
 }
 g.clearRect(0,0,1100,1000)
 const scale=.57*(1-.09*lift-.065*fall)
 g.save();g.translate(550,500);g.scale(scale,scale);g.translate(dx-627,rise-627)
 for(let i=0;i<18;i++){
  const f=(t*.25+.618*i)%1
  jewel(g,627+666*sin(i*47)+36*sin(2*PI*f),1260-1050*f,18*sin(PI*f),i+PI*f,colors[i%7],.65*(1-fall))
 }
 if(win){
  const f=B(.6,1.55,3.66,4.96)
  halo(g,627,627,504*f,f,t)
  for(let i=0;i<14;i++){
   const b=i*PI/7+t*1.7
   jewel(g,627+674*cos(b),627+518*sin(b),56*f,b,colors[i%7])
  }
 }
 if(lost&&t>2.57&&t<3.25){
  const f=(t-2.57)/.68
  swirl(g,510,1130,395*f,87*f,4*t,0,1-f,3)
 }
 g.save();pivot(466,835,bank*rad)
 wing('far',399,753,2-16*flap,1-.24*flap,295,355,1)
 g.save();pivot(809,793,wag*rad);part('tail');glint(1112,710,2);g.restore()
 foot('back1',317,969,4,8);foot('back2',521,964,5,3);foot('leg1',230,930,0,8)
 part('body')
 foot('leg4',611,899,3,-7);foot('leg3',520,936,2,-10);foot('leg2',432,936,1,10)
 wing('near',449,765,-2+17*flap,1-.22*flap,785,350,0)
 part('ruff');part('collar')
 limb('small',181,745,feel*.7)
 g.save();pivot(216,738,feel*rad);part('plume');glint(402,445,3);g.restore()
 if(blink>.01){
  const lid=[[170,803,803],[184,778,807],[205,769,814],[235,763,807],[254,761,783],[266,756,756]].map(([x,y,z])=>[x,y+(z-y)*blink])
  poly(g,[[164,803],[195,764],[271,751],...lid.reverse()],'#fff3ee');line(g,lid,'#321637',8)
 }
 g.restore()
 g.save();g.scale(1.62,1.62)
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
if(window.scanbornMoves)window.scanbornMoves.prismwing=function(g,title,progress,X,Y){
 const n=moveIndex(title)
 if(n===undefined)return false
 const t=clock(.78*progress,n),hit=impacts[n],z=t-hit,L=Math.abs(X)

 const q=(l,r)=>wave(t,l,r),B=(a,b,c,d)=>q(a,b)-q(c,d)
 g.save();g.scale(X<0?-1:1,1)
 const x=Math.max(L*.55,L-55),y=Y+17,power=B(hit-.91,hit-.53,hit-.19,hit+.22)
 glow(g,x,y,27,.82*power);jewel(g,x,y,9*power,t*6,colors[n])
 if(n===0){
  for(let j=0;j<2;j++){
   const f=(z+.52-.12*j)/.52
   if(f<=0||f>=1)continue
   const u=x*(1-f),v=y*(1-f)+(j-.5)*26*sin(PI*f)
   for(let k=0;k<7;k++){
    g.beginPath();g.moveTo(u+(k-3)*2+25,v-34);g.quadraticCurveTo(u+(k-3)*2-25,v,u+(k-3)*2+25,v+34)
    g.strokeStyle=colors[k];g.lineWidth=2.5;g.stroke()
   }
   star(g,u,v,10)
  }
 }else if(n===1){
  const f=q(hit-.77,hit-.22),h=q(hit-.22,hit),u=x*(1-f),v=y*(1-f)-57*f+84*h-21*sin(PI*f)
  if(z>-.77&&z<.05){
   for(let j=0;j<6;j++)jewel(g,u+17*cos(j*PI/3),v+12*sin(j*PI/3),10*f,j*PI/3,colors[j])
   jewel(g,u,v,8+20*f,PI/2,colors[4]);star(g,u,v,10)
  }
  for(let j=0;j<3;j++){const k=(z-.065*j)/.5;if(k>0&&k<1)swirl(g,0,40,74*k,16*k,7*t,.03,1-k)}
 }else if(n===2){
  const f=q(hit-.51,hit),r=q(hit+.18,hit+.6)
  if(f>r)for(let j=0;j<7;j++){
   const pts=Array.from({length:38},(_,k)=>{
    const h=k/37
    return [x*(1-r-(f-r)*h),y*(1-r-(f-r)*h)+((j-3)*2.35+3*sin(t*10+h*6))*sin(PI*h)]
   })
   line(g,pts,colors[j],3.8*Math.min(1,(f-r)*4))
  }
 }else if(n===3){
  const f=q(hit-.53,hit)
  for(let j=0;j<8;j++){
   const h=(z+.49-.046*j)/.63
   if(h>0&&h<1)jewel(g,x*(1-j/8),52-36*sin(PI*h),27*sin(PI*h),-1.22,colors[j%7])
  }
  if(z>-.53&&z<.14)line(g,Array.from({length:23},(_,k)=>[x*(1-f*k/22),y*(1-f*k/22)+4*sin(k*4)]),'#c174ff',4)
  if(z>-.08&&z<.52)for(const j of [-1,1])line(g,[[-32,-40*j],[32,40*j]],'#fee3ff',6*sin(PI*(z+.08)/.6))
 }else if(n===4){
  const f=q(hit-.61,hit),u=x*(1-f),v=y*(1-f)-39*sin(PI*f)
  if(z>-.61&&z<.52){
   const r=B(hit-.61,hit,hit+.1,hit+.52)
   for(let j=0;j<14;j++){const b=j*PI/7+t*3;jewel(g,u+25*cos(b)*r,v+25*sin(b)*r,19*r,b,colors[j%7])}
   star(g,u,v,6+21*r)
  }
 }else if(n===5){
  for(let j=0;j<3;j++){
   const f=q(hit-.66+.082*j,hit+.082*j)
   if(f>0&&f<1){const u=x*(1-f),v=y*(1-f)+27*(j-1)*sin(PI*f);jewel(g,u,v,11,2*t+j,colors[2*j]);star(g,u,v,5)}
  }
  if(z>-.22&&z<.63){
   const r=40*B(hit-.22,hit,hit+.27,hit+.63)
   for(let j=0;j<3;j++)line(g,Array.from({length:7},(_,k)=>[r*cos(k*PI/3+t*4+j),r*sin(k*PI/3+t*4+j)*(.51+.22*j)]),colors[j*2],2)
   for(let j=0;j<22;j++){const f=(z+.17-j*.009)/.55;if(f>0&&f<1)star(g,x*f,y*f-19*sin(PI*f)+12*sin(j*12),4*sin(PI*f))}
  }
 }else{
  for(let j=0;j<7;j++){
   const f=(z+1.1-.054*j)/.68,u=(j-3)*14,v=-75+6*cos(j*1.6)
   if(f>0&&f<1)jewel(g,x+(u-x)*f,y+(v-y)*f-23*sin(PI*f),7,t*4+j,colors[j])
   if(f>=1&&f<2.29){
    jewel(g,u,v,12*sin(PI*(f-1)/1.29)**.55,PI/2,colors[j])
    const h=sm((z+.42-.054*j)/.42),r=sm((z-.054*j)/.32)
    if(h>r)for(const [w,col] of [[7,colors[j]],[2,'#fff']])line(g,[[u*(1-.45*r),v+102*r],[u*(1-.45*h),v+102*h]],col,w)
   }
  }
  halo(g,0,0,45,B(hit-.18,hit+.13,hit+.38,hit+.71),t)
 }
 if(z>-.02&&z<.39){
  const f=(z+.02)/.41,y=n===1?27:0
  glow(g,0,y,59,1-f);star(g,0,y,32*bell(z-.054,.079))
  for(let j=0;j<23;j++){
   const r=9+f*(36+38*sin(51*j)**2),a=j*2.4,b=r+21*(1-f)
   line(g,[[r*cos(a),y+r*sin(a)],[b*cos(a),y+b*sin(a)]],'rgba(241,208,255,'+(1-f)+')',1.5)
  }
 }
 g.restore();return true
}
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
     if(!source.naturalWidth)throw Error('Missing Prismwing parts')
     draw(p,now);p.last=now
     if(!p.called&&now-p.result>=80){
       p.called=true;if(now-p.result<950)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Prismwing static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Prismwing"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 if(!source){
  source=new Image()
  source.src='artwork/roster-v2/prismwing-parts.webp?v=1'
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
   p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Prismwing animation unavailable',e)}}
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
 const count=[2,1,3,3,2,3,7][n]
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

