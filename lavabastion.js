// Lavabastion. Shared artwork layers in 600-unit coordinates, independent battle clocks.
;(()=>{
'use strict'
let shell,body,small,large,legs,tail
const {sin,cos,PI,exp}=Math
function smooth(v){v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
function layer(){
 const c=document.createElement('canvas')
 c.width=c.height=360
 const k=c.getContext('2d');k.scale(.6,.6)
 return k
}
function setup(img){
 body=layer();body.drawImage(img,0,0,600,600)
 function cut(d){
  const k=layer(),path=new Path2D(d)
  k.save();k.clip(path);k.drawImage(body.canvas,0,0,600,600);k.restore()
  body.save();body.globalCompositeOperation='destination-out';body.fill(path);body.restore()
  return k.canvas
 }
 large=cut('M214 539L254 474 265 448 253 427 268 401 292 380 303 356 333 332 361 315 392 305 419 313 444 335 461 363 460 402 434 449 371 522 320 541Z')
 small=cut('M-3 320L79 321 71 375 95 409 103 449 53 519 -3 517Z')
 legs=[
  cut('M57 527L110 456 150 427 184 398 216 413 210 437 173 477 114 531Z'),
  cut('M180 503L214 428 233 417 259 432 257 513Z'),
  cut('M425 428L456 405 490 425 522 540 431 542Z'),
  cut('M458 374L515 385 593 448 598 511 507 467 462 410Z')
 ]
 tail=cut('M447 240L452 49H600V324L503 330 481 283Z')
 shell=body.canvas
}
const pivots=[[191,412],[229,431],[460,425],[477,401]]
const towers=[[176,210],[294,111],[411,185]]
const wave=(v,a,b)=>smooth((v-a)/(b-a))
const bell=(v,w)=>exp(-((v/w)**2))
function blinkEyes(g,b){
 if(b<.008)return
 function lid(x,y,z){
  const h=y+(z-y)*b
  g.fillStyle='#902224';g.fillRect(x,y-1,1.4,h-y+1)
  g.fillStyle='#321017';g.fillRect(x,h-1,1.4,2)
 }
 for(const row of [[114,335,345],[115,334,349],[116,335,352],[117,337,354],[118,339,355],[119,342,356],[120,345,355],[121,348,353]])lid(...row)
 for(let x=154;x<=186;x++){
  const f=(x-154)/32
  lid(x,348-14*f,350+11*sin(PI*f)-5*f)
 }
}
function draw(p,now){
 const g=p.ctx,t=(now-p.start)/1000,a=PI*t/4,n=p.move
 const result=now>=p.result,won=result&&p.win,lost=result&&!p.win
 const u=(now-p.result)*.00165,q=(l,r)=>wave(u,l,r)
 const at=(now-p.attack)/1000,hurt=(now-p.hit)/1000
 // The second claw lands with the engine's 340 ms damage cue.
 const attacks=!result&&at<.8&&p.attack>p.guard&&(p.attack>p.hit||hurt<0)
 const d=attacks?at*3.88:4,A=(l,r)=>wave(d,l,r)
 const dual=[0,3,4].includes(n)
 const jab=dual?A(.77,1.01)-A(1.075,1.255):0
 const strike=A(1.04,1.32)-A(1.48,1.98),wind=bell(d-.71,.21)
 const walk=(dual?A(.58,1.125):A(.68,1.29))-A(1.77,2.39)
 const distance=[184,161,0,183,177,0][n]
 // Cover the remaining gap between the cards without stretching the claws.
 const travel=distance?(p.gap||0)*walk:0
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('lava-advancing',!!travel)
 }
 const jump=n===1?122*(A(.69,1.04)-A(1.04,1.34)):0
 const special=n===4?A(1.52,1.83)-A(2.16,2.62):0
 const charged=A(.38,1.05)-A(1.4,2.01)
 const h=!result&&p.hit>p.attack&&hurt>=0&&hurt<.61?hurt*2.5:4
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.26,-.05)-wave(hurt,.18,.47):0)
 const guard=block*(p.fire?.55:p.shield?.37:1)
 const recoil=p.force*(wave(h,0,.17)-wave(h,.37,1.04))
 const hold=won?q(.87,1.4)-q(3.83,4.55):0
 const pump=hold*(1-.27*bell(u-2.33,.21))
 const vent=won?q(1.19,1.52)-q(3.31,3.92):0
 const prep=won?bell(u-.83,.23):0
 const land=result?bell(u-(won?4.54:2.54),.14):0
 const kick=lost?q(.89,1.09)-q(1.21,1.85):0
 const sink=lost?q(1.81,2.55):0,sag=lost?q(2.28,3.81):0
 const breath=sin(2*a-.35)+.11*sin(4*a-.7)
 const brace=bell(t%8-5.44,.46)*(1-Math.max(sink,hold,block,walk))
 const heat=charged+vent+hold*.55+block*(p.fire?1:.3)
 const rise=5.8*breath-8*(wind+guard+prep+land+sink)-4.5*brace+7*heat
 const shift=60*recoil+52*kick+14*sink-distance*walk+18*wind
 const floor=37*sink+10*land-11*hold+10*prep-15*kick-jump-12*p.force*bell(h-.16,.11)-5*sin(PI*walk*2)**2
 g.resetTransform();g.clearRect(0,0,720,512)
 g.setTransform(.6,0,0,.6,360+.6*(shift-300),408+.6*(floor-510))
 function part(img,x,y,r,dx=0,dy=0){
  g.save();g.translate(x+dx,y+dy);g.rotate(-r*PI/180);g.drawImage(img,-x,-y,600,600);g.restore()
 }
 function line(x,y,X,Y,width,color){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=width;g.strokeStyle=color;g.stroke()
 }
 function ellipse(x,y,w,b,color){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,b,0,0,2*PI);g.fill()
 }
 function glow(x,y,r,col){
  if(r<=1)return
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,col);grad.addColorStop(1,'#ff550000')
  g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
 }
 const stagger=h<1.05||kick>0
 const stepTime=kick?u-.91:h
 const back=stagger?stepTime>.39:d>1.55
 const step=stagger?(back?wave(stepTime,.4,1):wave(stepTime,0,.34)):(back?A(1.77,2.39):walk)
 for(let j=0;j<4;j++){
  const order=(back?[3,1,0,2]:[0,2,3,1])[j]
  const f=smooth((step-order*.145)/.565)
  const force=stagger?(kick?1:p.force):distance&&n!==1?1:0
  const angle=(step-f)*(back?-60:60)*force+guard*[-8,4,-5,8][j]+sink*[-19,-24,26,20][j]+hold*[6,9,-10,-7][j]
  part(legs[j],...pivots[j],angle,0,-14*sin(PI*f)**2*force-8*sink)
 }
 ellipse(354,374,103,77,'#401c25')
 for(let k=0;k<3;k++){
  const x=382-8*k,y=333+28*k
  g.fillStyle=['#903a2f','#873127','#632023'][k]
  g.beginPath();g.moveTo(x-106,y);g.lineTo(x+58,y-19);g.lineTo(x+48,y+14);g.lineTo(x-11,y+46);g.lineTo(x-95,y+24);g.closePath();g.fill()
  line(x-89,y+5,x-10,y+22,3,'#bc5141')
 }
 part(tail,467,280,2.5*sin(2*a-.8)+1.4*sin(4*a)+5.6*bell(t%8-3.15,.32)-2.3*bell(t%8-3.62,.28)+7*(wind+guard+hold)-5*(strike+recoil)-10*sag,0,-rise)
 const thrust=100*jab+(n===1?120*strike:0)-22*guard+13*recoil+75*pump+14*kick+15*sink
 const up=[58,0,0,108,39,0][n]*jab+35*wind+5*breath+.34*jump+block*(p.fire?35:p.shield?20:71)-9*recoil+133*pump-11*prep+26*sink
 for(const [color,w] of [['#241121',52],['#79212b',45],['#b73135',23]])line(124,385-rise,54-thrust,392-up,w,color)
 part(small,55,395,-43*jab+12*wind-(n===1?13*strike:0)+22*guard-8*recoil-48*pump+18*sink+2*sin(2*a+.3),-thrust,-up)
 g.save();g.translate(-2*breath,-rise);g.drawImage(shell,0,0,600,600)
 blinkEyes(g,Math.max(...[1.73,4.84,5.12,7.31].map(z=>bell(t%8-z,.084)),bell(h-.06,.095)*p.force,lost?Math.max(bell(u-1,.09),q(2.14,2.56)):0))
 g.restore()
 const ext=[245,254,18,252,244,26][n]*strike-28*jab+block*(p.fire?83:p.shield?47:166)-17*recoil-67*pump+27*sink
 const swing=[-44,-6,-15,-62,-27,-9][n]*strike-22*wind-.32*jump-40*special-(n===5?29*charged:0)-19*guard+11*recoil+38*pump-15*sink-3.7*brace
 const lift=21*wind+7*sin(2*a-.83)+[30,0,9,50,18,6][n]*strike+42*special+block*(p.fire?39:p.shield?19:63)+26*recoil+142*pump+17*kick+25*sink+9*brace
 for(const [color,w] of [['#220e21',81],['#751523',72],['#bc2635',39]])line(349,373-rise,371-ext,379-lift,w,color)
 for(const f of [.12,.42,.7]){
  const x=344+f*(28-ext),y=373-lift*f
  ellipse(x,y,27,39,'#2e1020');ellipse(x,y,24,36,'#8c1829')
 }
 part(large,382,377,swing,-ext,-lift)
 g.save();g.globalCompositeOperation='lighter'
 g.globalAlpha=(.32+.14*sin(2*a-.65)+.08*sin(12*a)+.32*heat)*(1-sag)
 glow(356-ext,435-lift,91,'#ff670073')
 glow(31-thrust,416-up,53,'#ff65006b')
 for(let j=0;j<3;j++){
  const [x,y]=towers[j],Y=y-rise
  glow(x,Y,48+36*heat,'#ff6314bd')
  for(let k=0;k<(vent?45:10);k++){
   const f=(t*1.05+k*.618)%1
   const X=x+(13+130*f*vent)*sin(31*k+j*3)
   const py=Y-(59+vent*(88+60*sin(7*k)**2))*4*f*(1-f*.86)
   const r=(1.8+3*vent)*sin(PI*f)
   g.fillStyle='#ffba53';g.fillRect(X-r,py-r,r*2,r*2)
   if(vent&&!(k%6))line(X,py-3*r,X,py+3*r,2,'#fff089')
  }
  // Each tower launches independently. The battle engine paints the target impact.
  if((n===2&&attacks)||(p.fire&&block)){
   const fire=p.fire&&block
   const flight=fire?def*3.3-.04*j:(d-.72-.085*j)/.53
   for(let k=0;k<10;k++){
    const f=flight-k*.019
    if(f<=0||f>=1)continue
    const X=x+((fire?-74:-282)-x)*f,py=Y+(fire?224:176)*f-476*f*(1-f)
    const r=(fire?12:23)*(1-k*.085)
    ellipse(X,py,r,r,k?'#ff621dcc':'#fff1a5')
   }
  }
 }
 g.restore()
 if(block||special){
  g.save();g.globalAlpha=Math.max(block,special)
  if(block&&p.fire){
   glow(-54,324,161,'#ff5900be')
   for(let k=0;k<13;k++){
    const x=-108+9*k,h=block*(300+122*sin(k*PI/12)+38*sin(17*t+k))
    for(const [scale,col] of [[1,'#ff3907ba'],[.73,'#ff930fe3'],[.46,'#fff487ed']]){
     g.beginPath();g.moveTo(x-16,510)
     g.quadraticCurveTo(x+26,510-h*.54*scale,x+18*sin(12*t+k),510-h*scale)
     g.quadraticCurveTo(x-13,510-h*.48*scale,x+16,510)
     g.fillStyle=col;g.fill()
    }
   }
  }else if(block&&p.shield){
   g.beginPath();g.ellipse(300,282,329*block,274*block,0,0,PI*2)
   g.fillStyle='#4abbff21';g.fill();g.lineWidth=6;g.strokeStyle='#89ebff';g.stroke()
   for(let k=0;k<6;k++){
    const angle=t*.85+k*PI/3
    g.beginPath();g.ellipse(300,282,339*block,284*block,0,angle,angle+.4);g.stroke()
   }
  }else if(special){
   g.beginPath()
   for(let k=0;k<6;k++)g.lineTo(83+special*114*sin(k*PI/3),310+special*182*cos(k*PI/3))
   g.closePath();g.fillStyle='#ff72093d';g.fill();g.lineWidth=6;g.strokeStyle='#ffdb80';g.stroke()
  }else{
   g.beginPath();g.arc(104,321,124,2,4.4);g.strokeStyle='#ffcf6f';g.lineWidth=6;g.stroke()
  }
  g.restore()
 }
 if(jab>.6)glow(-68,388-up,76*bell(d-1.03,.07),'#fff6bf')
 if(result){
  const f=(u-(won?4.42:2.42))/.79
  if(f>0&&f<1)for(let j=0;j<35;j++)ellipse(300+(-1)**j*(178+72*cos(18*j)+110*f),512-68*f*sin(7*j)**2,22,9,'rgba(239,167,107,'+.31*sin(PI*f)+')')
 }
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.lava-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('lava-advancing')
 viewport.unobserve(p.art);p.img.style.visibility='';p.canvas.remove();players.delete(p.side)
}
function frame(now){
 raf=0
 if(reduce.matches){for(const p of players.values())detach(p);return}
 if(document.hidden)return
 for(const p of players.values()){
   if(!p.visible||now-p.last<((now-p.start<750||now-p.attack<800||now-p.guard<900||now-p.hit<620||(now>=p.result&&now-p.result<3600))?32:49)||!p.img.naturalWidth)continue
   try{
     if(!shell){
       if(p.img.naturalWidth!==768||p.img.naturalHeight!==768)throw Error('Unexpected artwork dimensions')
       setup(p.img)
     }
     draw(p,now);p.last=now
     if(p.win&&!p.called&&now-p.result>=900){
       p.called=true;if(now-p.result<1250)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Lavabastion static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Lavabastion"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=720;canvas.height=512;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:137%;max-width:356px;height:auto;left:50%;top:46%'
 canvas.style.setProperty('transform','translate(-50%,-50%)'+(side===sides[0]?' scaleX(-1)':''),'important')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const now=performance.now()
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0,force:1,fire:0}
 if(old&&!old.done&&now-old.attack<800){
   p.gap=old.gap;p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Lavabastion animation unavailable',e)}}
// Arm the short victory call only during a user gesture with game sound enabled.
const sound=document.getElementById('soundToggle')
const audible=()=>sound?.getAttribute('aria-pressed')==='true'
let audio,voice
document.addEventListener('click',safe(()=>{
 if(!audible()){voice?.stop();return}
 if(!players.size||audio?.state==='running')return
 const Audio=window.AudioContext||window.webkitAudioContext
 if(Audio){audio??=new Audio();audio.resume().catch(()=>{})}
}))
const call=safe(p=>{
 if(!audible()||audio?.state!=='running'||document.hidden||!p.visible)return
 const start=audio.currentTime,gain=audio.createGain(),osc=audio.createOscillator()
 voice=osc
 osc.type='triangle'
 for(const [offset,freq] of [[0,330],[.17,415],[.34,494],[.51,659],[.68,830],[.85,988]])
   osc.frequency.linearRampToValueAtTime(freq,start+offset)
 gain.gain.setValueAtTime(0,start)
 gain.gain.linearRampToValueAtTime(.055,start+.24)
 gain.gain.linearRampToValueAtTime(.036,start+.83)
 gain.gain.linearRampToValueAtTime(0,start+1.24)
 osc.connect(gain);gain.connect(audio.destination)
 osc.onended=()=>{osc.disconnect();gain.disconnect();if(voice===osc)voice=null}
 osc.start(start);osc.stop(start+1.25)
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
   p.attack=performance.now()
   const a=p.art.getBoundingClientRect(),b=target.querySelector('.battle-artwork')?.getBoundingClientRect()
   const width=p.canvas.offsetWidth
   if(b&&width){
    const gap=b.left+b.width/2-a.left-a.width/2
    p.gap=Math.sign(gap)*Math.max(0,Math.abs(gap)-width*.57)
   }
   if(/volcanic guard/i.test(title)){p.pending=true;p.fire=0;p.shield=false}
   p.move=/caldera wall/i.test(title)?5:/volcanic guard/i.test(title)?4:/breaker/i.test(title)?3:/magma burst|energy ripple|elemental/i.test(title)?2:/slam/i.test(title)?1:0
 }
})
listen(window.scanbornReactions,'hit',(target,bar,side,delay)=>{
 const p=mount(target)
 if(!p||p.done)return
 p.hit=performance.now()+delay
 p.protectedHit=!!p.pending
 p.force=p.protectedHit?(p.shield?.068:.25):1
 p.pending=false
})
listen(window.scanbornReactions,'finish',(winner,loser)=>{
 for(const art of [winner,loser]){
   const p=mount(art?.parentElement)
   if(!p||p.art!==art)continue
   p.done=true;p.win=art===winner;p.result=performance.now()+650
 }
})
})()
