// Stormvex: one shared texture, independent poses for the two arena slots.
;(()=>{
'use strict'
const {sin,cos,PI,exp}=Math
function sm(z){z=Math.min(1,Math.max(0,z));return z*z*(3-2*z)}
const wave=(t,a,b)=>sm((t-a)/(b-a))
const bell=(t,w)=>exp(-((t/w)**2))
let source,layer,output
const side=420,scale=.6
function setup(img){
 const c=document.createElement('canvas')
 c.width=c.height=side
 layer=c.getContext('2d')
 // Match the cropped 533 x 520 preview inside the 768px artwork.
 layer.drawImage(img,7,20,755,737,0,0,533*scale,520*scale)
 output=layer.createImageData(side,side)
 source=layer.getImageData(0,0,360,360).data
}
// Evaluate the preview's inverse pose on a 10-unit grid and interpolate between nodes.
const rowA=new Float32Array(142),rowB=new Float32Array(142)

function paint({breath,angles,fall,down,blink,z,tuck}){
 const C=angles.map(v=>1-cos(v)),S=angles.map(sin)
 function row(r,j){
  const y=j/scale-50,feet=sm((y-396)/89)
  for(let i=0;i<=70;i++){
   const x=i*10-50
   const chest=sm((x-100)/55)*sm((270-x)/56)*sm((y-298)/46)*sm((433-y)/45)
   let dx=chest*.027*(x-184)*breath+feet*(5*sin(z-.9)*(1-fall)+(x-202)*tuck)
   let dy=chest*.027*(y-357)*breath+feet*4*cos(z-.8)*(1-fall)+sm((470-y)/199)*(29*fall+20*down)
   function turn(k,m,c,b){
    dx+=m*((x-c)*C[k]-(y-b)*S[k])
    dy+=m*((y-b)*C[k]+(x-c)*S[k])
   }

   const tail=sm((317-y)/158)*sm((x-260)/32)*sm((x-327)/54+(196-y)/26)
   const head=sm((273-x)/88)*sm((329-y)/49)
   turn(0,tail,336,301)
   turn(1,head,148,286)
   turn(2,sm((237-y)/100)*sm((x-119)/64)*head,148,225)
   turn(3,sm((141-x)/97)*sm((y-286)/27)*sm((451-y)/105),142,338)
   turn(4,sm((x-215)/114)*sm((395-y)/152)*sm((407-x)/36)*(1-tail)*sm((y-158)/38),225,310)
   r[2*i]=(x-dx)*scale;r[2*i+1]=(y-dy)*scale
  }
 }
 let r=rowA,next=rowB
 const buf=output.data
 row(r,0)
 for(let j=0;j<side;j+=6){
  row(next,j+6)
  for(let b=0;b<6;b++){
   const f=b/6
   let index=(j+b)*side*4
   for(let k=0;k<140;k+=2){
    let x=r[k]*(1-f)+next[k]*f,y=r[k+1]*(1-f)+next[k+1]*f
    const dx=(r[k+2]*(1-f)+next[k+2]*f-x)/6,dy=(r[k+3]*(1-f)+next[k+3]*f-y)/6
    for(let l=0;l<6;l++,x+=dx,y+=dy,index+=4){
     const X=x|0,Y=y|0,m=4*(Y*360+X)
     if(x<0||y<0||X>=359||Y>=359||!(source[m+3]|source[m+7]|source[m+1443]|source[m+1447])){buf[index+3]=0;continue}
     const fx=x-X,fy=y-Y
     for(let q=0;q<4;q++){
      const h=m+q
      buf[index+q]=(source[h]*(1-fx)+source[h+4]*fx)*(1-fy)+(source[h+1440]*(1-fx)+source[h+1444]*fx)*fy
     }

     if(blink>.005&&X>=43&&X<=68&&Y>=136&&Y<=167){
      const z=(x/scale-72)/40,v=y/scale,top=264-32*z-4*sin(PI*z)
      const lid=top+(2+25*sin(PI*z*.72))*blink
      if(z>=0&&z<=1&&v>=top-1&&v<=lid+1){
       const dark=v>lid-1
       buf[index]=dark?25:71;buf[index+1]=dark?21:68;buf[index+2]=dark?35:88
      }
     }
    }
   }
  }
  const tmp=r;r=next;next=tmp
 }
 layer.putImageData(output,0,0)
}
function draw(p,now){
 const g=p.ctx,t=(now-p.start)/1000,a=PI*t/4,n=p.move
 const result=now>=p.result,won=result&&p.win,lost=result&&!p.win
 const u=(now-p.result)*.00165,q=(l,r)=>wave(u,l,r)
 const at=(now-p.attack)/1000,hurt=(now-p.hit)/1000
 const attacks=!result&&at<.8&&p.attack>p.guard&&(p.attack>p.hit||hurt<0)
 const d=attacks?at*3.88:4,A=(l,r)=>wave(d,l,r)

 const launch=A([.77,.91,.9,.92,1.04,1.03][n],1.30),ret=A(1.48,2.13)
 const high=A(.52,1.01)-A(1.06,1.30)
 const melee=n!==2,rush=launch-ret
 const travel=melee?(p.gap||0)*(rush+(n===5?.44*high:0)):0
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('stormvex-advancing',!!travel)
 }
 const h=!result&&p.hit>p.attack&&hurt>=0&&hurt<.61?hurt*2.5:4
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.26,-.05)-wave(hurt,.18,.47):0)
 const guard=block*(p.fire?.64:p.shield?.38:1)
 const recoil=p.force*(wave(h,0,.15)-wave(h,.25,.62))
 const takeoff=4*launch*(1-launch),returning=4*ret*(1-ret)

 const air=[111*takeoff,133*high-95*rush,12*rush,-52*takeoff,0,148*high][n]+55*returning
 const strike=bell(d-1.32,.125),load=bell(d-.72,.19)
 const drift=p.force*(wave(h,0,.26)-wave(h,.33,.96))
 const recover=p.force*bell(h-.73,.21)
 const pulse=(c,w)=>bell(t%8-c,w)
 const fall=lost?q(1.18,2.45):0,down=lost?q(2.44,3.3):0
 const shock=lost?bell(u-1.09,.098):0
 const rise=won?q(2.54,2.94)-.68*q(3.13,3.77):0
 const curl=won?q(.72,1.19)-q(2.2,2.73):0
 const prep=won?bell(u-.92,.22):0
 const loop=won?2*PI*q(.96,2.47):0
 const z=3*a+.3,breath=sin(4*a)*(1-.74*fall)
 const angles=[
  (.093*sin(z-1.24)+.042*sin(a))*(1-.87*fall)+.14*curl-.13*rise+.14*down+.12*load-.13*rush-.13*guard-.14*recoil+.12*recover,
  .028*sin(z+.35)+.115*rise-.161*fall-.061*down+.09*strike-.083*guard+.086*recoil,
  .043*sin(z-.4)+.115*pulse(1.76,.115)-.05*pulse(1.93,.11)+.11*pulse(5.47,.1)+.12*prep-.18*fall+.19*load-.08*strike-.11*guard-.17*recoil,
  -.09*cos(z+.2)*(1-fall)-.19*rise+.25*fall+.23*rush-.15*load+.22*guard-.2*recoil+.16*recover,
  .09*cos(z+.2)*(1-fall)+.16*rise-.21*fall-.19*rush+.11*load-.16*guard+.14*recoil-.13*recover
 ]
 const blink=lost?Math.max(bell(u-1.12,.147),q(1.68,2.12)):Math.max(...[1.3,4.67,4.94,7.3].map(c=>pulse(c,.073)),bell(h-.1,.127)*Math.min(1,p.force*4))
 paint({breath,angles,fall,down,blink,z,tuck:.115*curl+.07*fall+.09*guard+.12*recoil})
 const bank=(.042*sin(2*a-.5)+.015*sin(z))*(1-fall)
 const angle=loop-bank+.2*rise-.13*prep+.25*shock-.095*fall+
  PI/180*([-23,-34,12,18,-8,-42][n]*(A(.91,1.19)-A(1.32,1.66))+10*load+8*sin(PI*ret)+17*recoil-10*recover-8*guard)
 const shift=(19*sin(2*a)+6*cos(z))*(1-fall)+26*load+66*drift-14*guard-13*recover-196*sin(loop)+36*prep+54*shock+20*fall
 const lift=air+(21*(sin(z)+.15*sin(2*z-.7))+36)*(1-fall)+41*recoil-38*p.force*bell(h-.51,.21)-14*guard+11*recover-34*prep-curl*(37+88*(cos(loop)-1))+42*rise+41*shock+(lost?49*bell(u-1.38,.28)+11*bell(u-2.64,.084):0)
 g.resetTransform();g.clearRect(0,0,720,672)
 g.setTransform(.63,0,0,.63,171,134)
 function ring(x,y,w,h,alpha){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI)
  g.strokeStyle='rgba(255,220,72,'+alpha+')';g.lineWidth=5;g.stroke()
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
 function bolt(x,y,X,Y,k,power){thunderChannel(g,x,y,X,Y,Math.floor(now/75)+k,3.3,'#cffa29',power)}


 if(won&&loop>0&&u<2.78){
  g.save()
  for(let j=0;j<3;j++)for(let k=0;k<80;k++){
   const m=loop-.041*k
   if(m<=0)break
   g.globalAlpha=(1-k/80)*(1-q(2.27,2.78))
   g.beginPath()
   for(const f of [m,m+.046])g.lineTo(300-(196+j*16)*sin(f),213+(88+j*14)*cos(f))
   g.lineWidth=6-j;g.strokeStyle='#dcff58';g.stroke()
  }
  g.restore()
 }
 g.save()
 g.translate(300+shift,300-lift);g.rotate(angle)
 const zoom=1-.29*curl-.14*high
 g.scale(zoom,zoom);g.translate(-266,-260)
 const trail=melee?takeoff+returning:0
 if(trail)for(let j=3;j>=1;j--){
  g.globalAlpha=.085*(4-j)*trail
  const offset=(ret>0?-1:1)*57*j*trail
  g.drawImage(layer.canvas,-50+cos(angle)*offset,-50-sin(angle)*offset,700,700)
 }
 g.globalAlpha=1-.17*fall
 g.drawImage(layer.canvas,-50,-50,700,700)
 g.globalAlpha=1
 const timings=won?[.77,.96,1.22,1.43,1.61,1.92,2.14,2.28,2.86,3.12,3.73,4.67]:lost?[.67,1.04,1.24,1.61,2.31]:[1.97,2.1,2.25,3.46,5.36,5.5,5.63,6.8]
 const flash=Math.max(...timings.map(c=>bell((result?u:t%8)-c,.086)),load,guard*.57,n===2?strike:0)

 bolt(455,182,490,102,2,flash*(1-fall))
 bolt(489,102,388,62,5,flash*(1-fall))
 if(n===0&&d>1.14&&d<1.54)for(let k=0;k<3;k++)
  bolt(42+28*k,202+15*k,-90+28*k,355+15*k,k,1-A(1.33,1.54))
 g.restore()
 if(block>0&&!p.shield&&!p.fire){
  g.save();g.translate(-35+recoil*35,310);g.scale(block,block)
  const vertex=j=>[103*sin(j*PI/3),-235*cos(j*PI/3)]
  g.beginPath()
  for(let j=0;j<6;j++)g.lineTo(...vertex(j))
  g.fillStyle='#ffbd132e';g.fill()
  for(let j=0;j<6;j++)bolt(...vertex(j),...vertex(j+1),j,1)
  g.fillStyle='#d4f636';g.strokeStyle='#fffbd1';g.lineWidth=4
  const badge=new Path2D('M24 -123L-44 14H-7L-23 120L44 -16H10Z')
  g.fill(badge);g.stroke(badge);g.restore()
 }
 function ellipse(x,y,w,b,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,b,0,0,2*PI);g.fill()}
 if(block>0&&p.shield){
  g.beginPath();g.ellipse(300,302,377*block,345*block,0,0,2*PI)
  g.strokeStyle='rgba(152,246,255,'+block+')';g.lineWidth=6
  g.fillStyle='rgba(65,200,255,'+.12*block+')';g.fill();g.stroke()
  for(let j=0;j<6;j++){
   const phase=j*PI/3+t
   g.beginPath();g.ellipse(300,302,363*block,331*block,0,phase,phase+.45);g.stroke()
  }
 }
 if(block>0&&p.fire){
  for(let j=0;j<18;j++){
   const x=-117+j*7,depth=block*(215+132*sin(j*PI/17)+36*sin(j+38*def))
   for(const [scale,color] of [[1,'#ff3f12ce'],[.72,'#ff9d09ed'],[.4,'#fff598']]){
    g.fillStyle=color;g.beginPath();g.moveTo(x-14*scale,576)
    g.quadraticCurveTo(x+12,576-depth*scale*.6,x+25*sin(31*def+j),576-depth*scale)
    g.lineTo(x+13*scale,576);g.fill()
   }
  }
 }
 if(won)for(let j=0;j<36;j++){
  const f=(u-2.31-.055*j)/1.83
  if(f>0&&f<1){
   const x=300+(-1)**j*(262+224*sin(26*j)**2),y=582-604*f,r=21*sin(PI*f)
   ellipse(x,y,3,r,'#ffed9b');ellipse(x,y,r*.63,3,'#ffed9b')
  }
 }
 const impacts=won?[u-2.42,u-2.86]:lost?[u-2.44]:[]
 impacts.forEach((age,j)=>{
  const f=age/.63,size=won?(j?.55:1):.34
  if(f<0||f>=1)return
  const radius=75+440*size*Math.sqrt(f)
  ring(300,571,radius,.13*radius,1-f)
  if(won)for(const dir of [-1,1])bolt(300+dir*123,568,300+dir*radius,491,dir,1-2*f)
 })
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.stormvex-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('stormvex-advancing')
 viewport.unobserve(p.art);p.img.style.visibility='';p.canvas.remove();players.delete(p.side)
}
function frame(now){
 raf=0
 if(reduce.matches){for(const p of players.values())detach(p);return}
 if(document.hidden)return
 for(const p of players.values()){
   if(!p.visible||now-p.last<((now-p.start<750||now-p.attack<800||now-p.guard<900||now-p.hit<620||(now>=p.result&&now-p.result<3600))?32:49)||!p.img.naturalWidth)continue
   try{
     if(!source){
       if(p.img.naturalWidth!==768||p.img.naturalHeight!==768)throw Error('Unexpected artwork dimensions')
       setup(p.img)
     }
     draw(p,now);p.last=now
     if(p.win&&!p.called&&now-p.result>=900){
       p.called=true;if(now-p.result<1250)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Stormvex static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Stormvex"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=720;canvas.height=672;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:137%;max-width:356px;height:auto;left:50%;top:47%'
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Stormvex animation unavailable',e)}}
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
 for(const [offset,freq] of [[0,330],[.09,494],[.18,659],[.27,830],[.36,988],[.45,1318]])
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
    p.gap=Math.sign(gap)*Math.max(0,Math.abs(gap)-width*(/surge slam|skyline blitz/i.test(title)?.22:.31))
   }
   p.move=/skyline blitz/i.test(title)?5:/lightning surge/i.test(title)?4:/breaker/i.test(title)?3:/arc flash|energy ripple|elemental/i.test(title)?2:/surge slam/i.test(title)?1:0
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
