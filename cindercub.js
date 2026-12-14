// Cindercub artwork coordinates are 600 x 600. Keep facial features on one rigid layer.
;(()=>{
'use strict'
let cub,body,paw,rear,ear,farEar,tail,legs,source,pixels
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
 rear=cut('M452 116H600V338L400 342L378 316L361 269L389 243L401 237L411 188Z')
 paw=cut('M0 227L126 230L153 281L168 299L178 330L170 369L157 395L141 444H0Z')
 ear=cut('M279 0H423V118L379 151L344 142L315 108L283 99Z')
 farEar=cut('M105 46H191L202 71L191 115L156 166H100Z')
 tail=cut('M409 378L428 344L516 339V429L457 421Z')
 legs=layer();source=body.getImageData(0,0,360,360).data
 pixels=legs.createImageData(360,360)
 cub=img
}
// Two fixed-length segments per leg. The back knee stays bent through both sway extremes.
function knee(hx,hy,kx,ky,ax,ay,sign,sx,sy,foot,lift){
 const a=(hx-kx)**2+(hy-ky)**2,b=(kx-ax)**2+(ky-ay)**2
 const x=hx+sx-ax-foot,y=hy+sy-ay+lift,d=Math.hypot(x,y)
 const along=(b-a+d*d)/(2*d),off=sign*Math.sqrt(Math.max(0,b-along*along))
 return [ax+foot+(x*along-y*off)/d-kx,ay-lift+(y*along+x*off)/d-ky]
}
function lower(g,sx,sy,feet,breath){
 const L=knee(294,423,202,457,160,540,-1,sx,sy,...feet[0])
 const R=knee(355,417,451,447,500,533,1,sx,sy,...feet[1])
 const th=Math.atan2(30+R[1]-sy,96+R[0]-sx)-Math.atan2(30,96)
 const sh=Math.atan2(86-feet[1][1]-R[1],49+feet[1][0]-R[0])-Math.atan2(86,49)
 const mid=.68+(th+sh)/2,mc=cos(mid),ms=sin(mid)
 const buf=pixels.data
 // Only resample from the shoulders down, blending rotations in a small band at the knee.
 for(let j=168;j<360;j++){
  const y=j/.6,blend=smooth((y-376-sy*.6)/86),plant=smooth((536-y)/73)
  const chest=smooth((y-300-sy)/44)*smooth((460+sy-y)/91)
  for(let i=0;i<360;i++){
   const x=i/.6,side=smooth((x-266-sx)/118)
   let dx=plant*(sx+(L[0]+side*(R[0]-L[0])-sx)*blend)+(1-plant)*feet[side<.5?0:1][0]
   let dy=plant*(sy+(L[1]+side*(R[1]-L[1])-sy)*blend)-(1-plant)*feet[side<.5?0:1][1]
   if(x>301+sx&&y>346+sy&&plant>0){
    const u=x-451-R[0],v=y-447-R[1]
    const angle=th+(sh-th)*smooth(.5+(u*mc+v*ms)/64)
    const c=cos(angle),s=sin(angle)
    const w=smooth((x-301-sx)/67)*smooth((y-346-sy)/56)*smooth((536-y)/33)
    dx+=w*(x-451-u*c-v*s-dx);dy+=w*(y-447-v*c+u*s-dy)
   }
   const f=breath*chest*smooth((125-Math.abs(x-309))/62)
   const X=(x-dx-.028*(x-307)*f)*.6,Y=(y-dy+(3-.024*(y-366))*f)*.6
   const a=X|0,b=Y|0,h=4*(b*360+a),q=4*(j*360+i)
   if(X<0||Y<0||a>=359||b>=359||!(source[h+3]|source[h+7]|source[h+1443]|source[h+1447])){buf[q+3]=0;continue}
   const fx=X-a,fy=Y-b
   for(let z=0;z<4;z++){
    const m=h+z
    buf[q+z]=(source[m]*(1-fx)+source[m+4]*fx)*(1-fy)+(source[m+1440]*(1-fx)+source[m+1444]*fx)*fy
   }
  }
 }
 legs.putImageData(pixels,0,0,0,168,360,192)
 g.drawImage(legs.canvas,0,0,600,600)
}
function draw(p,now){
 const g=p.ctx,t=(now-p.start)/1000,a=PI*t/4
 const pulse=(x,w)=>exp(-((x/w)**2))
 const result=now>=p.result,won=result&&p.win,lost=result&&!p.win
 const u=(now-p.result)*.00165,hit=(now-p.hit)/1000,at=(now-p.attack)/1000
 const attack=!result&&at<.8&&p.attack>p.guard&&(p.attack>p.hit||hit<0)
 const n=p.move,d=attack?at*3.68:4
 const windowed=(v,l,r)=>smooth((v-l)/(r-l))
 const wind=pulse(d-.62,.21),strike=pulse(d-1.27,.081)
 const reach=windowed(d,.98,1.23)-windowed(d,1.39,1.73)
 const walk=windowed(d,.64,1.22)-windowed(d,1.63,2.24)
 const distance=[173,182,20,176,173,0][n]
 const defence=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(windowed(defence,0,.17)-windowed(defence,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?windowed(hit,-.26,-.05)-windowed(hit,.18,.47):0)
 const guard=block*(p.fire?.68:p.shield?.46:1)
 const hurt=!result&&hit>=0&&hit<.61&&p.hit>p.attack?hit*2.5:4
 const recoil=p.force*(windowed(hurt,0,.16)-windowed(hurt,.32,.95))
 const q=(x,y)=>windowed(u,x,y)
 const lift=won?q(.86,1.24)-q(3.75,4.37):0
 const pump=lift*(1-.31*pulse(u-2.04,.16))
 const prep=won?pulse(u-.78,.19):0
 const kick=lost?q(.92,1.12)-q(1.18,1.79):0
 const sink=lost?q(1.85,2.61):0,sag=lost?q(2.02,3.24):0
 const landing=result?pulse(u-(won?1.58:2.54),.13):0
 const jump=won?60*(q(.86,1.2)-q(1.23,1.57)):n===1?126*(windowed(d,.61,1.01)-windowed(d,1.02,1.28)):0
 const load=sin(2*a-.16*sin(4*a))*(1-Math.max(guard,walk,recoil,lift,prep,kick,sink))
 const breath=sin(3*a-.4)+.08*sin(6*a)
 const sx=15*load+12*wind-15*reach-12*guard+14*recoil+10*lift+21*kick-9*sink
 const sy=10*load*load+10*wind+9*strike+19*guard+10*p.force*pulse(hurt-.29,.135)+16*prep+13*landing+32*sink+2*breath*sag
 const feet=[0,1].map(k=>{
  if(attack&&[0,3,4].includes(n)){
   const dir=d<1.5?1:-1,step=dir===1?walk:1-walk
   const f=windowed(step,.43*(dir===1?k:1-k),.43*(dir===1?k:1-k)+.57)
   return [dir*distance*.54*(step-smooth(f)),32*sin(PI*f)**2]
  }
  const lag=k?.015:.075
  const slip=windowed(hurt,lag,.225+lag)-windowed(hurt,.36+.13*k,.88+.1*k)
  return [41*(p.force*slip-recoil),p.force*(18*pulse(hurt-.1-lag,.073)+25*pulse(hurt-.62-.16*k,.091))]
 })
 g.resetTransform();g.clearRect(0,0,720,512)
 g.setTransform(.6,0,0,.6,360+.6*(41*recoil+32*kick-distance*walk+15*wind),435-.6*jump)
 g.translate(-300,-577)
 function sprite(img,x,y,angle,dx=sx,dy=sy){
  g.save();g.translate(x+dx,y+dy);g.rotate(angle);g.drawImage(img,-x,-y,600,600);g.restore()
 }
 function glow(x,y,r,col){
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,col);grad.addColorStop(1,'#ff510000')
  g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
 }
 sprite(tail,417,407,.09*(pulse(t%8-3.7,.18)-pulse(t%8-4,.22)+pulse(t%8-6.48,.2)))
 sprite(rear,366,284,.77*sag-.21*lift+.024*breath-.13*guard+.14*wind-.1*reach)
 const ext=n===2?57*(windowed(d,.7,.96)-windowed(d,1.22,1.6)):[88,83,0,97,84,0][n]*reach+(n===3?62*pulse(d-.84,.087):0)
 const px=96+sx-ext+13*wind+(p.fire?-38:p.shield?8:27)*block+10*recoil-34*pump+31*sink+19*prep
 const py=342+sy-2.5*breath+[-34,84,0,-80,-10,53][n]*reach-21*wind-(n===2?.55*ext:0)-.55*jump*(n===1&&!result)+(p.fire?9:p.shield?-49:-104)*block+25*recoil-206*pump+81*sink+25*kick+16*prep
 for(const [col,width,off] of [['#291620',84,0],['#852e22',78,0],['#b6472b',51,-11]]){
  g.beginPath();g.moveTo(px+19,py+off);g.lineTo(212+sx,328+sy+off);g.strokeStyle=col;g.lineWidth=width;g.stroke()
 }
 sprite(ear,331,135,.11*(pulse(t%8-1.05,.1)+pulse(t%8-5.32,.11))+.02)
 sprite(farEar,191,151,-.12*(pulse(t%8-2.55,.11)+pulse(t%8-5.52,.08))-.019)
 g.drawImage(body.canvas,0,0,360,(281-sy)*.6,sx,sy,600,281-sy)
 lower(g,sx,sy,feet,breath)
 const blink=Math.max(...[1.89,4.61,4.89,7.36].map(k=>pulse(t%8-k,.068)),p.force*pulse(hurt-.07,.1),lost?Math.max(pulse(u-1.04,.12),q(2,2.34)):0)
 if(blink>.01){
  g.save();g.translate(sx,sy)
  for(let i=198;i<262;i++){
   const w=(i-198)/63,top=216-.75*(i-198),z=top+(242-.009*(i-229)**2-top)*blink
   g.fillStyle='#ffe3bb';g.fillRect(i,top,1.3,z-top)
   g.fillStyle='#351b19';g.fillRect(i,z-blink*(14+37*w-10*sin(PI*w)),1.3,1+4*sin(PI*w))
  }
  g.restore()
 }
 sprite(paw,0,0,0,px-96,py-342)
 g.save();g.globalCompositeOperation='lighter'
 g.globalAlpha=(.28+.12*sin(6*a)+.4*lift+.2*reach)*(1-sag)
 glow(px,py,108,'#ff640099');glow(479+sx,239+sy,95,'#ff640077')
 for(let j=0;j<22;j++){
  const f=(t*.63+j*.618)%1
  g.fillStyle='#ffb13d';g.fillRect((j%2?px:479+sx)+78*sin(j*31+f),(j%2?py:239+sy)-168*f,3,7)
 }
 if(lift)for(let j=0;j<58;j++){
  const f=(u-1.07-(j*.618%1)*2.45)/1.44
  if(f<=0||f>=1)continue
  const x=px+sin(j*13)*(65+240*f),y=py-205*f+87*f*f+80*cos(j*9)
  g.globalAlpha=sin(PI*f);g.fillStyle='#ffe08e';g.fillRect(x-2,y-10,4,20);g.fillRect(x-8,y-2,16,4)
 }
 g.restore()
 // The game supplies attack trails, projectiles, hit flashes and Coalheart Roar.
 const special=attack&&n===4?windowed(d,1.4,1.76)-windowed(d,2.1,2.55):0
 if(block||special){
  g.save();g.globalAlpha=Math.max(block,special)
  if(block&&p.fire){
   glow(-38,325,184,'#ff490097')
   for(let j=0;j<13;j++){
    const x=-96+9*j,h=block*(279+124*sin(j*PI/12)+48*sin(17*t+j))
    for(const [scale,col] of [[1,'#ff3a05ba'],[.73,'#ff930fe3'],[.46,'#fff487ed']]){
     g.beginPath();g.moveTo(x-16*scale,557)
     g.quadraticCurveTo(x+26,557-h*.54*scale,x+18*sin(12*t+j),557-h*scale)
     g.quadraticCurveTo(x-13,557-h*.48*scale,x+16*scale,557)
     g.fillStyle=col;g.fill()
    }
   }
  }else if(block&&p.shield){
   g.beginPath();g.arc(300,285,319*block,0,2*PI)
   g.fillStyle='#4abbff21';g.fill();g.lineWidth=5;g.strokeStyle='#89ebff';g.stroke()
   for(let j=0;j<6;j++){
    const angle=t*.85+j*PI/3
    g.beginPath();g.arc(300,285,329*block,angle,angle+.35);g.stroke()
   }
  }else if(special){
   g.beginPath()
   for(let j=0;j<6;j++)g.lineTo(70+special*119*sin(j*PI/3),320+special*204*cos(j*PI/3))
   g.closePath();g.fillStyle='#ff72093d';g.fill();g.lineWidth=6;g.strokeStyle='#ffdb80';g.stroke()
  }else{
   g.beginPath();g.arc(px,py,106,2,4.4);g.strokeStyle='#ffcf6f';g.lineWidth=6;g.stroke()
  }
  g.restore()
 }
 if(result){
  const f=(u-(won?1.54:2.43))/.7
  if(f>0&&f<1)for(let j=0;j<30;j++){
   g.fillStyle='rgba(241,173,104,'+.3*sin(PI*f)+')';g.beginPath()
   g.ellipse(300+(-1)**j*(152+74*cos(18*j)+138*f),572-70*f*sin(7*j)**2,21,9,0,0,PI*2);g.fill()
  }
 }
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
     if(!cub){
       if(p.img.naturalWidth!==768||p.img.naturalHeight!==768)throw Error('Unexpected artwork dimensions')
       setup(p.img)
     }
     draw(p,now);p.last=now
     if(p.win&&!p.called&&now-p.result>=900){
       p.called=true;if(now-p.result<1250)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Cindercub static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Cindercub"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=720;canvas.height=512;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:120%;max-width:332px;height:auto;left:50%;top:46%'
 canvas.style.setProperty('transform','translate(-50%,-50%)'+(side===sides[0]?' scaleX(-1)':''),'important')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const now=performance.now()
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0,force:1,fire:0}
 if(old&&!old.done&&now-old.attack<800){
   p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Cindercub animation unavailable',e)}}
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
 for(const [offset,freq] of [[0,392],[.15,494],[.3,587],[.45,784],[.6,988],[.8,1175]])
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
   if(/volcanic guard/i.test(title)){p.pending=true;p.fire=0;p.shield=false}
   p.move=/coalheart roar/i.test(title)?5:/volcanic guard/i.test(title)?4:/breaker/i.test(title)?3:/coal shot|energy ripple|elemental/i.test(title)?2:/slam/i.test(title)?1:0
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
