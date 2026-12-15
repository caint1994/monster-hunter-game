// Ferravex — one shared set of armour and leg cutouts, independent arena poses.
;(()=>{
'use strict'
let g,head,shell,legs
const pi=Math.PI,tau=pi*2,{sin,cos,atan2,hypot}=Math
const gold='#ffc548',red='#ff3e52',steel='#bbecff',blue='#53dfff',white='#fff6d8'
const names=['Idle','Rivet Pinch','Surge Slam','Metal Spark','Rift Breaker','Alloy Cutter','Steel Fury','Magnetic Clamp','Hit','Guard','Guarded hit','Shield','Victory','Defeat']
function draw(a,x,y){g.drawImage(a,x,y,a.width/2,a.height/2)}
function at(x,y,r,f,s=1,h=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,h);f();g.restore()}
function glow(x,y,r,col,a=1){if(r<=0)return;g.save();g.globalAlpha*=a;g.globalCompositeOperation='lighter';let k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,col);k.addColorStop(1,col+'00');g.fillStyle=k;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
function line(d,col,w=2){g.strokeStyle=col;g.lineWidth=w;g.stroke(new Path2D(d))}
function ring(x,y,r,col,w=2,h=1){g.beginPath();g.ellipse(x,y,r,r*h,0,0,tau);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function star(x,y,r,col=gold,a=0){at(x,y,a,()=>{let d=new Path2D('M0 -1Q.1 -.1 .68 0Q.1 .1 0 1Q-.1 .1 -.68 0Q-.1 -.1 0 -1');g.fillStyle=col;g.fill(d);g.scale(.56,.62);g.fillStyle='white';g.fill(d)},r)}
function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function prepare(source){
function part(d,x,y,w,h){
 let a=document.createElement('canvas');a.width=w*2;a.height=h*2;let b=a.getContext('2d');b.scale(2,2);b.translate(-x,-y);b.clip(new Path2D(d));b.drawImage(source,0,0,768,512);return ()=>draw(a,x,y)
}
head=part('M60 166L231 178L326 121L419 124L424 143L418 163Q438 201 430 224Q417 208 378 224L353 230L325 242L313 248L311 271L265 271L264 251L60 192Z',55,114,390,164)
shell=part('M304 248L344 218L410 126L484 110L674 117L675 284L585 290L581 281L550 261L527 284L539 301L509 318L485 297L453 296L428 292L412 312L387 304L362 315L325 271Z',300,104,382,220)
legs=[
[[339,282,252,291,164,381],1,part('M250 278L272 270L298 272L305 273L325 260L344 291L307 319L248 317Z',244,249,107,78),part('M263 261L254 287L254 309L180 372L170 378L155 382L151 370L209 269Z',145,256,126,140),part('M85 359L154 369L163 384L177 374L195 385L190 421L89 423Z',80,355,123,74)],
[[379,299,344,325,300,367],1,part('M344 305L371 300L380 301L393 304L352 340L341 334L338 319Z',330,294,68,52),part('M340 308Q336 331 351 337L311 359L302 376L288 356Z',280,301,76,81),part('M249 390L271 351L294 355L298 375L311 358L336 353L342 390Z',244,344,104,54)],
[[426,278,473,326,493,404],-1,part('M407 265Q427 236 452 268L468 296L473 320L465 346L438 327L413 312Z',402,245,77,107),part('M473 297L483 304L522 382L517 399L503 392L488 410L472 397L467 349L458 342L462 318L473 315Z',450,291,78,125),part('M444 441L463 401L479 394L488 406L501 391L517 396L568 415L562 467L440 464Z',435,385,136,86)],
[[548,277,625,332,669,380],-1,part('M548 260L578 275L621 307L628 324L621 351L575 335L528 289Z',521,254,113,103),part('M615 301L645 309L696 372L679 376L668 388L651 374L614 351L626 332Z',608,296,93,99),part('M626 410L651 376L662 376L669 387L678 374L690 373L725 396L717 428Z',622,365,109,69)]]
}
function oval(x,y,w,h,col){g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=col;g.fill()}
function joint(x,y,r){oval(x,y,r,r,'#120f19');oval(x,y-1,r-2,r-2,'#393642')}
function beast(X,Y,S,T,m){
 const {dip,tilt,nod,walk,phase,lift,charge,blink,dead,claw}=m
 at(X,Y,0,()=>{
 g.translate(-380,-462)
 const pose=(x,y)=>[390+(x-390)*cos(tilt)-(y-264)*sin(tilt),264+dip+(y-264)*cos(tilt)+(x-390)*sin(tilt)]
 function leg(i){
 let [[ax,ay,bx,by,cx,cy],sign,upper,lower,foot]=legs[i]
 let [hx,hy]=pose(ax,ay),p=phase+(i===0||i===3?0:pi),stride=walk*sin(p),step=walk*Math.max(0,cos(p))**2
 let ex=cx+stride*35+(i==0?-claw*27:0)+(i<2?-1:1)*dead*20,ey=cy-step*36-(i==0?claw*43:0)+lift*(i<2?-21:14)
 let A=hypot(bx-ax,by-ay),B=hypot(cx-bx,cy-by),D=hypot(ex-hx,ey-hy)
 let angle=atan2(ey-hy,ex-hx)+sign*Math.acos(Math.min(1,Math.max(-1,(D*D+A*A-B*B)/(2*D*A))))
 let jx=hx+A*cos(angle),jy=hy+A*sin(angle)
 function link(x,y,z,w,a,b,u,v,paint){
 let ratio=hypot(z-x,w-y)/hypot(u-a,v-b),r=atan2(v-b,u-a)
 at(x,y,atan2(w-y,z-x),()=>{g.scale(ratio,1);g.rotate(-r);g.translate(-a,-b);paint()})}
 if(i===2){line("M"+hx+" "+hy+"L"+jx+" "+jy,"#241f2b",32)}
 joint(hx,hy,[17,12,22,17][i]);joint(jx,jy,[12,9,15,12][i]);joint(ex,ey,[10,8,12,9][i])
 link(hx,hy,jx,jy,ax,ay,bx,by,upper);link(jx,jy,ex,ey,bx,by,cx,cy,lower)
 at(ex,ey,step*.22+(i===0?claw*.23:0),()=>{g.translate(-cx,-cy);foot()})
 }
 leg(1);leg(0);leg(3)
 at(390,264+dip,tilt,()=>{
 g.translate(-390,-264)
 oval(408,252,81,51,'#201f29');oval(372,211,53,48,'#71112a');oval(436,285,44,27,'#231f2a')
 shell()
 at(392,213,nod,()=>{
 g.translate(-392,-213);head()
 if(blink>.05){g.save();g.clip(new Path2D('M278 225L323 205Q318 241 278 225'));g.fillStyle='#a4a5bc';g.fillRect(274,202,54,35*blink);line('M278 '+(202+blink*28)+'l48 -4','#140e23',2);g.restore()}
 glow(298,220,25,red,charge*(1-blink));glow(74,179,52,steel,charge)
 if(charge>.03){g.globalAlpha=charge;line('M72 178L232 191Q294 181 353 150',steel,3);star(71,178,26,white,T);g.globalAlpha=1}
 })
 glow(532,173,68,red,charge*.58)
 })
 leg(2)
 },S)
}
function burst(x,y,z,col,sz=1){
 if(z<0||z>=1)return
 g.save();g.globalAlpha=(1-z)**1.5
 at(x,y,0,()=>{
 glow(0,0,162,col);ring(0,0,107*Math.sqrt(z),col,4);star(0,0,123*(1-z),white,z)
 for(let j=0;j<24;j++)at(0,0,2.4*j,()=>{let d=(79+4*j)*Math.sqrt(z);line('M'+d+' 0h'+(6+25*(1-z)),j%2?col:white,2+j%3)})
 },sz);g.restore()
}
function plate(x,y,angle,col){
 at(x,y,angle,()=>{let d=new Path2D('M-56 -12L-37 -27H37L56 -12V0H-56Z');g.fillStyle='#69758e';g.fill(d);g.strokeStyle=steel;g.lineWidth=2;g.stroke(d);line('M-55 -3H55',col,6);for(let j of [-33,33]){oval(j,-14,7,7,'#202639');oval(j,-15,4,4,steel)}})
}

const clock=ms=>ms<=340?1.04*ms/340:1.04+(ms-340)*1.36/440
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()))
 return index<0?0:index
}
function motion(n,t,T){
 const k=T*pi/4
let attack=n>0&&n<8,win=n===12,lost=n===13,hit=n===8||n===10,block=n>=9&&n<=11
let q=(a,b)=>smooth((t-a)/(b-a)),P=(a,b,d,e)=>q(a,b)-q(d,e),bell=(x,w)=>Math.exp(-(((t-x)/w)**2))
let dead=lost?q(.15,1.65):0,cheer=win?P(.22,.97,2.18,3.35):0,guard=block?P(.06,.4,1.4,2.06):0,recoil=hit?P(.46,.59,.64,1.32)*(block?.27:1):0
let contact=attack&&n!==3&&n!==7,drive=contact?P(.37,1.03,1.32,2.13):0,walk=contact?P(.31,.52,.87,1.07)+P(1.29,1.51,1.96,2.16):0
let prep=attack?P(0,.31,.37,.69):0,charge=attack?P(.08,.56,1.17,1.7):cheer,smash=n===2?P(.46,.77,.8,1.03):0
let times=n===6?[.86,1.06,1.26]:n===3?[.88,1.08,1.28]:[1.04]
let force=attack?times.reduce((a,b)=>a+bell(b,.074),0):0
let X=attack?677-drive*322+prep*24-force*11:477+recoil*47,Y=attack?492:530,S=attack?.549:1.01
let blink=Math.max(dead,recoil,smooth(1-Math.abs(T%4-2.22)/.12)),phase=drive*11.7
let m={dip:6*sin(k*4)*(1-dead)+guard*29+dead*57+prep*16+recoil*14+force*(n===2?28:-6)-cheer*14-8*walk*Math.abs(cos(phase)),tilt:-.05*guard-.093*dead+.085*cheer+.064*recoil+.07*smash,nod:.018*sin(k*2)*(1-dead)-.058*prep+.08*cheer-.065*guard+.093*recoil-.085*dead+force*(n===5?.19:n===2?-.11:.045),walk,phase,lift:smash,charge,blink,dead,claw:cheer*.86+guard*.24+prep*.43}

 return {q,P,attack,win,lost,hit,block,dead,cheer,guard,recoil,drive,walk,prep,smash,times,force,X,Y,S,m}
}
// Target-relative effects share the damage clock with the horn and footwork.
if(window.scanbornMoves)window.scanbornMoves.ferravex=function(ctx,title,progress,dx,dy,side,scale){
 g=ctx
 const n=moveIndex(title)+1,t=clock(progress*780)
 const {q,P,attack,times,force,X,smash}=motion(n,t,0)
 const tx=154,ty=333
 const actor=players.get(side)
 const horn=Math.min(Math.abs(dx)*.46,(actor?.width||140)*.344/(scale||1))
 const offset=(Math.abs(dx)-horn)/.31
 g.save()
 try{
 g.scale(dx<0?-.31:.31,.31)
 g.translate(-tx,-ty)
if(attack){
 let a=P(.47,.8,1.21,1.63),f=q(.66,1.04)
 g.save();g.globalAlpha=a
 if(n===1||n===7){
   for(let j of [-1,1]){
    if(n===1)plate(tx,ty+j*(105-f*69),j===1?pi:0,gold)
    else{plate(tx+j*(113-f*67),ty,j*pi/2,j===1?blue:red)
     ring(tx,ty,78+12*sin(t*17+j),j===1?blue:red,3,.78)}
   }
 }
 if(n===2){for(let j=0;j<3;j++)at(tx+offset*(1-f)+54*j,322,0,()=>line('M0 -125L-52 40',gold,4),1,smash+.001)}
 if(n===4)for(let j of [-1,1])at(159+32*j*f,330,j*.36*f,()=>{line('M0 -113L-17 -20L7 0L-12 41L4 119',red,14);line('M0 -113L-17 -20L7 0L-12 41L4 119',white,4)})
 if(n===5)at(tx+offset*(1-f),300,.48,()=>{let d=new Path2D('M78 -129Q-134 -16 65 136Q-70 -5 78 -129');g.fillStyle=steel;g.fill(d);glow(-18,0,91,blue,.47)})
 g.restore()
 if(n===3||n===7)for(let j=0;j<3;j++){
   let z=(t-.45-j*.2)/.43
   if(n===7)z=1-(t-1.03-j*.105)/.58
   if(z<0||z>1)continue
   let x=tx+offset*(1-z),y=333+(dy/.31-22)*(1-z)+sin(z*pi)*(j-1)*65
   let col=n===7?(j===1?red:blue):gold
   glow(x,y,63,col);star(x,y,33,col,t*9)
   line('M'+x+' '+y+'l'+(n===7?-43:43)+' '+(j-1)*8,col,4)
 }
 if(n===6)times.forEach((v,i)=>{let z=(t-v+.14)/.35;if(z>0&&z<1)at(269-z*152,315,(i-1)*.85,()=>{g.save();g.globalAlpha=sin(pi*z);line('M51 -100Q-61 0 51 100',red,14);line('M51 -100Q-61 0 51 100',white,3);g.restore()})})
 times.forEach(v=>burst(168,334,(t-v+.022)/.59,[0,gold,gold,gold,red,blue,red,blue][n],times.length>1?.7:1))
 if(n===2&&t>1.01){let z=q(1.01,1.65);g.globalAlpha=1-z;ring(255,472,202*z,gold,7,.17);g.globalAlpha=1}
}

 }finally{g.restore()}
 return true
}
function restore(p){
 if(p.raised){p.side.style.zIndex=p.z;p.raised=false}
}
function paintActor(p,now){
 g=p.ctx
 if(!head)prepare(p.img)
 let n=0,t=0,T=(now-p.start)/1000
 const last=Math.max(p.attack,p.guard,p.hit<=now?p.hit:-Infinity),age=now-last
 if(now>=p.result){
   n=p.win?12:13;t=(now-p.result)*.00165
 }else if(last===p.hit&&age<600){
   n=p.protectedHit?(p.shield?11:10):8;t=.49+age*.00285
 }else if(last===p.guard&&age<900){
   n=p.shield?11:9;t=age*.0024
 }else if(last===p.attack&&age<780){
   n=p.move+1;t=clock(age)
 }
 const {q,P,attack,win,lost,hit,block,dead,cheer,guard,recoil,drive,walk,prep,smash,force,m}=motion(n,t,T)
 const X=477+recoil*47+prep*24-force*11,Y=530
 if(!p.width||now-p.measured>500||attack){
   const r=p.art.getBoundingClientRect()
   p.width=Math.min(r.width*1.15,r.height*1.59)
   p.measured=now
   p.canvas.style.width=p.width+'px'
   p.canvas.style.height=p.width*690/900+'px'
 }
 let x=0,y=0
 if(drive&&p.target){
   const a=p.art.getBoundingClientRect(),b=(p.target.querySelector('.creature-artwork')||p.target).getBoundingClientRect()
   const dx=b.left+b.width/2-a.left-a.width/2
   x=drive*Math.sign(dx)*Math.max(0,Math.abs(dx)-p.width*.364)
   y=drive*(b.top+b.height/2-a.top-a.height/2)
   if(!p.raised){p.z=p.side.style.zIndex;p.side.style.zIndex='4';p.raised=true}
 }else restore(p)
 p.canvas.style.setProperty('transform','translate(-50%,-50%) translate('+x+'px,'+y+'px)'+(p.side===sides[0]?' scaleX(-1)':''),'important')
 g.clearRect(0,0,900,690)
 g.save()
 try{
 g.translate(-27,32)
 if(lost)g.globalAlpha=1-.43*dead
 beast(X,Y-140*smash,1.01,T,m)
if(guard){
 let col=n===11?blue:gold
 at(191,347,0,()=>{glow(0,0,157,col,.26);ring(0,0,89,col,3,1.69);ring(0,0,80,col,1,1.69);for(let i=0;i<6;i++)at(0,0,i*pi/3,()=>star(69,0,13,col),1,1.65)},guard)
}
if(hit){let f=q(.09,.49);if(t<.49){glow(f*156,323,51,red);star(f*156,323,33,red)}burst(152,323,(t-.47)/.65,block?gold:red);if(!block)glow(443,303,205,red,recoil*.44)}
if(win){g.globalAlpha=cheer;for(let i=0;i<29;i++){let z=(t*.58+i*.377)%1;star(475+333*cos(8*i),516-392*z,(9+i%10)*sin(pi*z),gold)}g.globalAlpha=1}
if(lost){glow(370,340,100,red,P(.13,.26,.34,.75)*.47);for(let i=0;i<12;i++){let z=q(.6,1.77);glow(398+215*sin(i*8),460-65*z*Math.abs(sin(i)),57,steel,.15*sin(pi*z))}}

 }finally{g.restore()}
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
 restore(p)
 viewport.unobserve(p.art);p.img.style.visibility='';p.canvas.remove();players.delete(p.side)
}
function frame(now){
 raf=0
 if(reduce.matches){for(const p of players.values())detach(p);return}
 if(document.hidden)return
 for(const p of players.values()){
   if(!p.visible||now-p.last<((now-p.start<750||now-p.attack<800||now-p.guard<900||now-p.hit<620||(now>=p.result&&now-p.result<3600))?32:49)||!p.img.naturalWidth)continue
   try{

     paintActor(p,now);p.last=now
     if(!p.called&&now-p.result>=80){
       p.called=true;if(now-p.result<950)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Ferravex static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Ferravex"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=900;canvas.height=690;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:auto;max-width:none;height:135%;left:50%;top:50%'
 canvas.style.setProperty('transform','translate(-50%,-50%)'+(side===sides[0]?' scaleX(-1)':''),'important')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const now=performance.now()
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0,force:1,fire:0}
 if(old&&!old.done){
   for(const k of ["hit","guard","shield","pending","fire","protectedHit","force"])p[k]=old[k]
   p.target=old.target;p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Ferravex animation unavailable',e)}}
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
 const count=[2,1,3,2,1,3,3][n]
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
   p.target=target;p.fire=0;p.attack=performance.now()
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

