// Voltrix: one shared texture, independent poses for the two arena slots.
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
 layer.drawImage(img,0,0,360,360)
 output=layer.createImageData(side,side)
 source=layer.getImageData(0,0,360,360).data
}
// Evaluate the preview's inverse pose on a 10-unit grid and interpolate between nodes.
const rowA=new Float32Array(142),rowB=new Float32Array(142)
// Both ears share a base. Moving the tips independently keeps the join closed.
function paint({a,breath,lean,dip,angles,fall,tuck,stride,blink}){
 const C=angles.map(v=>1-cos(v)),S=angles.map(sin)
 function row(r,j){
  const v=j/scale-50,y=v-67*fall*sm((540-v)/154)
  for(let i=0;i<=70;i++){
   const x=i*10-50
   const body=sm((502-y)/99)
   const chest=sm((x-94)/52)*sm((252-x)/54)*sm((y-295)/50)*sm((414-y)/41)
   let dx=body*lean+chest*.036*(x-165)*breath
   let dy=body*dip+chest*.036*(y-344)*breath
   function turn(k,m,c,b){
    dx+=m*((x-c)*C[k]-(y-b)*S[k])
    dy+=m*((y-b)*C[k]+(x-c)*S[k])
   }
   const split=sm((x+.78*y-265)/80)
   turn(0,sm((230-x)/95)*sm((372-y)/58),148,304)
   turn(1,(1-split)*sm((235-y)/149),109,230)
   turn(2,split*sm((x-126)/147)*sm((255-y)/87)*sm((505-x-.67*y)/48),157,248)
   const tail=sm((x-350)/54+(310-y)/100)*sm((x+y*.61-434)/50)*sm((421-y)/38)
   turn(3,tail,353,343)
   turn(4,sm((122-x)/48)*sm((y-357)/29)*sm((454-y)/33),114,380)
   turn(5,sm((y-376)/38)*sm((x-124)/32)*sm((221-x)/37)*sm((455-y)/28),204,384)
   const feet=sm((y-395)/115)
   dy-=feet*tuck
   dx+=feet*(2*sm((220-x)/63)-1)*stride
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
     if(blink>.005&&X>=39&&X<=63&&Y>=163&&Y<=192){
      const z=(x/scale-65)/40,v=y/scale,top=302-24*z-2*sin(PI*z)
      const lid=top+(23*sin(PI*z)+3)*blink
      if(z>=0&&z<=1&&v>=top-1&&v<=lid+1){
       const dark=v>lid-1
       buf[index]=dark?37:255;buf[index+1]=dark?25:207;buf[index+2]=dark?49:35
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
 const launch=A([.94,.68,.76,.89,1.04,.74][n],1.3),ret=A(1.48,2.12)
 const rush=launch-ret,melee=n!==2
 const travel=melee?(p.gap||0)*rush:0
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('voltrix-advancing',!!travel)
 }
 const h=!result&&p.hit>p.attack&&hurt>=0&&hurt<.61?hurt*2.5:4
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.26,-.05)-wave(hurt,.18,.47):0)
 const guard=block*(p.fire?.64:p.shield?.38:1)
 const recoil=p.force*(wave(h,0,.15)-wave(h,.25,.62))
 const takeoff=4*launch*(1-launch),returning=4*ret*(1-ret)
 const air=[29,148,0,58,15,176][n]*takeoff+[42,76,0,52,37,107][n]*returning
 const strike=bell(d-1.32,.125)
 const free=!p.protectedHit&&h<2
 const bounceBack=free?wave(h,0,.23)-wave(h,.44,.78):0
 const hop=free?47*sin(PI*wave(h,0,.32))+34*sin(PI*wave(h,.44,.78)):0
 const jump=won?sin(PI*sm((u-1.04)/1.1)):0
 const bounce=won?sin(PI*sm((u-2.31)/.56)):0
 const fall=lost?.71*q(1.2,2.49)+.29*q(2.55,3.76):0
 const shock=lost?bell(u-1.05,.116):0
 const idle=!result&&!attacks&&!block&&h===4
 const pulse=(c,w)=>bell(t%8-c,w)
 const alert=won?q(1,1.36)-q(4.32,5.21):idle?pulse(2.24,.205)+.82*pulse(5.94,.235):A(.86,1.27)-A(1.48,1.87)+guard+.42*recoil
 const load=bell(d-[.83,.65,.74,.79,.81,.69][n],.178)+.52*bell(d-2.13,.103)
 const crouch=won?bell(u-.94,.14)+bell(u-2.215,.112)+.54*bell(u-2.93,.107):idle?pulse(1.91,.155)+pulse(5.6,.178):load+.84*guard+p.force*(bell(h-.38,.087)+.5*bell(h-.83,.073))
 const breath=(sin(5*a-.25)+.13*sin(10*a))*(1-.85*fall)
 const lean=4.7*sin(2*a)*(1-fall)+7*crouch-9*alert+22*shock-9*fall+18*recoil
 const dip=-4.2*breath+(idle?9:25)*crouch-6*alert-12*shock-9*recoil+(n===1?15*strike:0)
 const angles=[
  .023*sin(5*a-.7)*(1-fall)+(won?.104:.052)*alert-.044*crouch-.125*fall+.07*shock,
  (.022*sin(4*a)-.087*pulse(.91,.11)+.048*pulse(1.09,.1)-.091*pulse(4.54,.117))*(1-fall)+.045*crouch+.132*fall,
  (.025*sin(3*a-.32)+.076*pulse(1.21,.137)-.044*pulse(1.4,.115)+.086*pulse(6.94,.123))*(1-fall)+.046*crouch+.135*fall,
  (.071*sin(3*a-.55)+.019*sin(6*a))*(1-fall)+.052*crouch-.037*alert+.124*fall,
  .1*sin(5*a+.74)*(1-fall)+.17*alert-.095*fall,
  -.092*sin(5*a-.19)*(1-fall)+.19*crouch+.14*jump
 ]
 const blink=lost?Math.max(bell(u-1.12,.16),q(1.83,2.31)):Math.max(...[1.6,3.91,4.18,6.65].map(c=>pulse(c,.073)),bell(h-.12,.111)*Math.min(1,p.force*3))
 const tuck=air*.185+hop*.32+35*jump+10*bounce
 const stride=air*.086+17*jump-(n===1?24*strike:0)
 paint({a,breath,lean,dip,angles,fall,tuck,stride,blink})
 const angle=(n===5?20*sin(2*PI*launch)-13*strike-13*sin(PI*ret):[-6,13,8,-10,-5,0][n]*sin(PI*launch)+[-2,7,0,-5,-2,0][n]*strike-6*sin(PI*ret))-12*recoil
 const shift=35*load+128*bounceBack+26*shock-23*jump
 const lift=air+hop+128*jump+46*bounce
 g.resetTransform();g.clearRect(0,0,720,672)
 g.setTransform(.57,0,0,.57,360-.57*300,489-.57*587)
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
 function bolt(x,y,X,Y,k,power){thunderChannel(g,x,y,X,Y,Math.floor(now/75)+k,3.3,'#ffce14',power)}

 if(won)for(let j=0;j<10;j++){
  const f=(u-1.06-.054*j)/.68
  if(f>0&&f<1)ring(300-26*f,575-300*f,177-102*f,28-15*f,.83*sin(PI*f))
 }
 g.save()
 g.translate(300+shift,300-lift);g.rotate(angle*PI/180);g.translate(-300,-300)
 const trail=melee?takeoff+returning:0
 if(trail||hop)for(let j=3;j>=1;j--){
  g.globalAlpha=.085*(4-j)*Math.max(trail,hop/47)
  g.drawImage(layer.canvas,-50+(ret>0||hop?-1:1)*76*j,-50,700,700)
 }
 g.globalAlpha=1-.35*fall
 g.drawImage(layer.canvas,-50,-50,700,700)
 g.globalAlpha=1
 const timings=won?[.77,.96,1.22,1.43,1.61,1.92,2.14,2.28,2.86,3.12,3.73,4.67]:lost?[.67,1.04,1.24,1.61,2.31]:[1.94,2.13,2.23,3.41,5.65,5.82,5.99,6.21,7.23]
 const flash=Math.max(...timings.map(c=>bell((result?u:t%8)-c,.086)),load,guard*.57,n===2?strike:0)
 bolt(394,291,453,184,2,flash*(1-fall))
 bolt(574,311,555,182,5,flash*(1-fall))
 g.restore()
 if(block>0&&!p.shield&&!p.fire){
  g.save();g.translate(-35+recoil*35,310);g.scale(block,block)
  const vertex=j=>[103*sin(j*PI/3),-235*cos(j*PI/3)]
  g.beginPath()
  for(let j=0;j<6;j++)g.lineTo(...vertex(j))
  g.fillStyle='#ffbd132e';g.fill()
  for(let j=0;j<6;j++)bolt(...vertex(j),...vertex(j+1),j,1)
  g.fillStyle='#ffe636';g.strokeStyle='#fffbd1';g.lineWidth=4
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
  const f=(u-1.06-.055*j)/1.83
  if(f>0&&f<1){
   const x=300+(-1)**j*(262+224*sin(26*j)**2),y=582-604*f,r=21*sin(PI*f)
   ellipse(x,y,3,r,'#ffed9b');ellipse(x,y,r*.63,3,'#ffed9b')
  }
 }
 const impacts=won?[u-2.13,u-2.86]:lost?[u-2.44]:free?[h-.31,h-.78]:[]
 impacts.forEach((age,j)=>{
  const f=age/.63,size=won?(j?.55:1):.34
  if(f<0||f>=1)return
  const radius=75+440*size*Math.sqrt(f)
  ring(300,571,radius,.13*radius,1-f)
  if(won)for(const dir of [-1,1])bolt(300+dir*123,568,300+dir*radius,491,dir,1-2*f)
 })
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.voltrix-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('voltrix-advancing')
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
   }catch(err){detach(p);console.warn('Voltrix static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Voltrix"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Voltrix animation unavailable',e)}}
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
    p.gap=Math.sign(gap)*Math.max(0,Math.abs(gap)-width*(/surge slam/i.test(title)?.22:.31))
   }
   p.move=/static spring/i.test(title)?5:/lightning surge/i.test(title)?4:/breaker/i.test(title)?3:/volt spark|energy ripple|elemental/i.test(title)?2:/surge slam/i.test(title)?1:0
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
