// Gustrel: one shared texture, independent poses for the two arena slots.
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
// Texture rectangles followed by their positions in the original artwork.
const parts={
 "far": [2, 2, 250, 508, 7, 5, 250, 508],
 "wing": [258, 2, 437, 494, 324, 19, 437, 494],
 "tail": [701, 2, 433, 293, 319, 417, 433, 293],
 "body": [2, 517, 180, 273, 207, 371, 180, 273],
 "head": [188, 517, 217, 199, 181, 218, 217, 199],
 "hips": [411, 517, 179, 150, 229, 470, 179, 150],
 "left": [596, 517, 103, 138, 183, 538, 103, 138],
 "right": [705, 517, 117, 134, 327, 543, 117, 134],
 "claw": [828, 517, 141, 98, 99, 660, 141, 98],
 "talon": [950, 680, 138, 103, 387, 662, 138, 103]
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



const titles=['gust talon', 'surge slam', 'cyclone burst', 'rift breaker', 'gale ambush', 'gale ascendant', 'gale talons']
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

 let lift=0,fall=0,rush=0,shine=0,protect=0,kick=0,sweep=0,travel=0,up=0
 let flap=.12+.11*sin(beat),fold=0,dy=-5*sin(2*a),dx=3*cos(2*a)
 let lean=1.3*sin(2*a),nod=3*sin(beat-.75)-6*P(3.3,.35),fan=6*sin(2*a-.75)
 let blink=Math.max(P(1.7,.078),P(5.85,.068))
 if(attack){
  const prep=B(.12,hit-.55,hit-.38,hit-.08),fly=B(hit-.43,hit-.03,hit+.13,hit+.7)
  rush=B(hit-.36,hit,hit+.1,hit+.8)*[1,1,0,1,1,.36,1][n]
  lift=B(hit-.58,hit-.23,hit+.23,hit+.89)*(n!==2)
  shine=prep*.7+fly
  lean+=8*prep+[14,-19,-9,-11,-14,11,15][n]*fly
  nod+=8*prep+[-19,-6,-8,-7,5,12,-17][n]*fly
  dy+=13*prep
  flap+=-.23*prep+[.56,.79,.86,.46,.73,.87,.65][n]*fly
  if(n===2)flap+=.25*sin(17*t)*fly
  fold=.28*fly
  fan+=13*prep-22*fly
  kick=[43,-23,0,16,38,12,54][n]*fly
  sweep=[-20,18,0,44,32,-13,50][n]*fly
  if(n===6){kick*=1-q(hit,hit+.28);sweep*=q(hit-.15,hit+.06)}
  travel=(p.gap||0)*[1,.96,0,1.02,1.12,1,1.11][n]*rush
  up=([99,7,0,74,106,137,126][n]*lift+[20,97,0,34,32,24,11][n]*P(hit-.26,.14)-(n===4?48*P(hit-.44,.117):0))*1.45
 }
 if(defending){
  const i=p.fire?3:block||p.protectedHit?(p.shield?2:1):0
  const hold=B(.29,.83,2,2.48)*(i!==0),shock=P(1.53,.155)*[1,.25,.12,.06][i]
  lean+=10*shock-5*hold;dx+=17*shock;dy+=12*shock+13*hold
  nod+=11*shock-9*hold;blink=Math.max(blink,P(1.5,.1))
  flap+=hold*[0,.86,.15,.53][i]+.43*shock;fold=hold*.28;shine=hold
  if(i===1)protect=hold
 }
 if(win){
  lift=B(.62,1.41,3.65,4.66);shine=lift;up=145*lift
  nod+=14*B(.83,1.56,4.47,5.67)
  dy+=17*(P(.6,.21)+P(4.66,.15))
  flap+=lift*(.37-.48*cos(t*PI*3));fold=lift*.2
  kick-=22*lift;sweep+=19*lift;fan-=15*lift
 }
 if(lost){
  fall=.26*q(.43,1.21)+.74*q(1.62,2.68)
  blink=Math.max(blink,q(.73,1.32));dx*=1-fall
  lean=lean*(1-fall)-9*fall;nod=nod*(1-fall)-22*fall
  dy=dy*(1-fall)+62*fall
  flap=flap*(1-fall)+1.14*fall;fold=.38*fall;fan=fan*(1-fall)+3*fall
 }
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('gustrel-advancing',!!travel)
 }

 function part(k){g.drawImage(source,...parts[k])}
 function pivot(x,y,a,dx=0,dy=0){g.translate(x+dx,y+dy);g.rotate(a);g.translate(-x,-y)}
 function glint(x,y,k){
  const f=shine*.66+.65*Math.max(0,cos(t*PI*1.5-1.75*k))**24
  if(f>.01){glow(g,x,y,82,.6*f);star(g,x,y,18*f)}
 }
 g.clearRect(0,0,1100,1000)

 const scale=.90*(1-((win||attack&&n>=4)?.14*lift:0))
 g.save();g.translate(550,500);g.scale(scale,scale);g.translate(-369,-380)
 if(win)for(let j=0;j<4;j++)swirl(g,345,612-j*111,421-42*j,95,5*t+j,-.18,lift,1.6)
 if(lost&&t>2.57&&t<3.25){
  const f=(t-2.57)/.68
  swirl(g,313,735,270*f,56*f,4*t,0,1-f,1.5)
 }
 function root(){pivot(295,563,lean*rad,dx,dy)}
 function wing(k,x,y,r){
  g.save();g.translate(x,y);g.rotate(r*rad);g.scale(1,1-fold);g.translate(-x,-y);part(k);g.restore()
 }
 function foot(key,toe,x,angle,u,v,bend,i){
  g.save();pivot(x,i?578:576,angle*rad,dx*lift,dy*lift+23*fall)
  g.save();pivot(u,v,bend*rad);part(toe);glint(i?471:117,i?728:723,i);g.restore()
  part(key);g.restore()
 }
 function bird(){
  g.save();g.translate(0,-up)
  g.save();root()
  if(!fall){
   swirl(g,343,367,379,79,t*PI,-.15,.78*(1-fall),2)
   swirl(g,345,237,122,48,t*PI+2,-.15,.68,1.7)
  }
  g.restore()
  g.save();pivot(379,600,fan*rad,dx-12*lift,dy*.7-16*lift);part('tail');g.restore()
  g.save();root();wing('far',229,420,-58*flap);wing('wing',358,442,55*flap);part('hips');g.restore()
  foot('left','claw',249,kick+12*fall,201,677,19*lift+kick*.27-14*fall,0)
  foot('right','talon',352,sweep-13*fall,426,680,-15*lift+sweep*.36+17*fall,1)
  root();part('body');g.save();pivot(293,388,nod*rad);part('head');glint(291,303,2)
  if(blink>.82){
   poly(g,[[215,341],[240,325],[274,317],[262,343],[246,355],[221,352]],'#ffe7cc')
   line(g,[[220,341],[236,346],[251,342],[265,327]],'#172631',5)
  }else if(blink>.01){
   const lid=[[222,343,343],[233,337,350],[247,331,349],[258,326,341],[264,323,323]].map(([x,y,z])=>[x,y+(z-y)*blink])
   poly(g,[[220,343],[265,321],...lid.reverse()],'#ffe6c7');line(g,lid,'#13252c',5)
  }
  g.restore()
  swirl(g,300,530,242,47,t*PI,-.15,.9*(1-fall),2)
  g.restore()
 }
 if(attack&&n===4&&rush>.01){
  for(let j=1;j<=3;j++){g.save();g.globalAlpha=.13*rush;g.translate(97*j,28*j);bird();g.restore()}
 }
 bird()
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
  for(const [c,b] of [['#119ccc77',8],['#2aefee',3],['#ebffff',1]]){
   g.strokeStyle=c;g.lineWidth=b*size;g.stroke()
  }
 }
 g.restore()
}
// Draw in target coordinates with the source on the right.
if(window.scanbornMoves)window.scanbornMoves.gustrel=function(g,title,progress,X,Y){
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
   line(g,[[r*cos(a),y+r*sin(a)],[b*cos(a),y+b*sin(a)]],'rgba(160,255,255,'+(1-f)+')',1.5)
  }
 }
 g.restore();return true
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.gustrel-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('gustrel-advancing')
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
     if(!source.naturalWidth)throw Error('Missing Gustrel parts')
     draw(p,now);p.last=now
     if(!p.called&&now-p.result>=80){
       p.called=true;if(now-p.result<950)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Gustrel static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Gustrel"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 if(!source){
  source=new Image()
  source.src='artwork/roster-v2/gustrel-parts.webp?v=1'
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Gustrel animation unavailable',e)}}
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

