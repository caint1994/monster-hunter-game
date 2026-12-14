// Riptalon: one shared texture, independent poses for the two arena slots.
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
function paint({a,breath,lean,dip,nod,fan,front,back,tail,fall,foot,strike,blink}){
 const angles=[nod,fan,front,back,tail]
 const C=angles.map(v=>1-cos(v)),S=angles.map(sin)
 function row(r,j){
  const v=j/scale-50
  for(let i=0;i<=70;i++){
   const x=i*10-50,y=v-65*fall*sm((508-v)/(158-72*sm((158-x)/81)))
   const body=sm((474-y)/99)
   const chest=sm((x-94)/57)*sm((324-x)/76)*sm((y-258)/66)*sm((415-y)/38)
   let dx=body*lean+chest*.026*(x-234)*breath
   let dy=body*dip+chest*.041*(y-322)*breath
   function rotate(k,m,c,b){
    dx+=m*((x-c)*C[k]-(y-b)*S[k])
    dy+=m*((y-b)*C[k]+(x-c)*S[k])
   }
   // Rigid beak, high dorsal fan, two low fins and forked tail.
   rotate(0,sm((192-x)/85)*sm((375-y)/51)*sm((y-172)/76),153,305)
   rotate(1,sm((307-y)/162)*sm((x-72)/125),171,266)
   dy+=sm((x-324)/232)*sm((397-y)/78)*4*sin(3*a-.007*(x-340))
   rotate(2,sm((y-358)/83)*sm((144-x)/50)*sm((505-y)/45),112,367)
   rotate(3,sm((y-346)/109)*sm((x-221)/44)*sm((325-x)/34)*sm((499-y)/26),244,358)
   const tip=sm((x-362)/181)*sm((y-347)/36)*sm((x-y+46)/57)
   rotate(4,tip,416,383)
   dy+=tip*(2*sin(4*a-.018*(x-399))+12*fall)
   const lock=sm((y-421)/51)*sm((x-27)/26)*sm((486-x)/40)
   dx=dx*(1-lock)-38*strike*sm((y-407)/103)*sm((232-x)/85)
   dy=dy*(1-lock)-foot*sm((y-407)/103)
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
     if(blink>.004&&X>=35&&X<=59&&Y>=171&&Y<=191){
      const u=x/scale,v=y/scale,z=(u-59)/38,top=310-22*z-3*sin(PI*z)
      const lid=top+blink*(14.7+4*z)*sin(PI*z)
      if(z>=0&&z<=1&&v>=top-1&&v<=lid+1){
       const dark=v>lid-1
       buf[index]=dark?9:36;buf[index+1]=dark?23:102;buf[index+2]=dark?40:171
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
 // Move the canvas across the arena so a diving sprite cannot clip its own canvas.
 const dive=n===5?A(.45,.97)-A(1.01,1.36):0
 const rush=n===5?.355*A(.5,.99)+.645*A(.99,1.31)-A(1.54,2.32):A(.62,1.29)-A(1.54,2.32)
 const melee=n!==2&&n!==4
 const travel=melee?(p.gap||0)*rush:0
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('riptalon-advancing',!!travel)
 }
 const h=!result&&p.hit>p.attack&&hurt>=0&&hurt<.61?hurt*2.5:4
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.26,-.05)-wave(hurt,.18,.47):0)
 const guard=block*(p.fire?.64:p.shield?.38:1)
 const recoil=p.force*(wave(h,0,.15)-wave(h,.25,.62))
 const step=p.protectedHit?0:wave(h,0,.2)-wave(h,.49,1.12)
 const hop=p.protectedHit?0:36*sin(PI*wave(h,0,.4))+19*sin(PI*wave(h,.54,1.06))
 const load=bell(d-.5,.18),cast=A(.64,1.24)-A(1.42,1.94),strike=bell(d-1.32,.135)
 const launch=sin(PI*A(.58,1.35)),ret=sin(PI*A(1.54,2.32))
 const leap=[49,152,0,64,0,171][n]*(n===5?dive:launch)+[53,88,0,61,0,104][n]*ret
 const win=won?q(.92,1.53)-q(3.72,5.06):0
 const crest=won?q(.77,1.52)-q(2.33,3.31):0
 const jump=won?99*(q(1,1.66)-q(2.03,2.69)):0
 const crouch=won?bell(u-.91,.18)+bell(u-2.78,.16):0
 const fall=lost?.68*q(1.15,2.58)+.32*q(2.62,3.91):0
 const shock=lost?bell(u-1.05,.14):0
 const idle=!result&&!attacks&&!block&&h===4
 const alert=idle?bell(t%8-2.87,.38)+.68*bell(t%8-6.5,.42):cast
 const lower=idle?bell(t%8-4.97,.4):0
 const breath=(sin(3*a-.44)+.11*sin(6*a))*(1-.77*fall)
 const lean=5*sin(2*a)-6*alert+3*lower+9*load-14*strike-15*guard+23*recoil-11*fall+12*shock+5*win
 const dip=-4.7*breath+7*lower-4*alert+19*load+(n===1?13*strike:0)-(!melee?10*cast:0)+23*guard+15*p.force*bell(h-.4,.094)-8*recoil+21*crouch-8*win-8*shock
 const nod=.026*sin(3*a-.8)+.075*alert-.048*lower-.115*guard+.12*recoil+.158*win-.132*fall+.073*shock-.05*crouch
 const fan=.043*(sin(2*a-.42)+.28*sin(5*a)+1.2*load)*(1-fall)-.036*alert-.083*guard+.058*recoil-.066*win+.098*fall+.032*crouch
 const front=.078*sin(4*a-.43)*(1-fall)+.094*alert+.186*guard-.065*recoil+.134*crest
 const back=-.088*sin(4*a-1.56)*(1-fall)-.109*alert+.155*guard-.08*recoil-.154*crest
 const tail=(.056+.052*sin(2*a-.9)+.014*sin(4*a))*(1-fall)+.043*recoil-.023*guard
 const blink=lost?Math.max(bell(u-1.08,.15),q(1.79,2.24)):Math.max(...[1.55,4.74,5.01,7.34].map(z=>bell(t%8-z,.079)),bell(h-.13,.14)*p.force)
 paint({a,breath,lean,dip,nod,fan,front,back,tail,fall,foot:.19*jump+.4*hop+.14*leap,strike:n===1?strike:0,blink})
 const shift=21*load+68*step+27*shock
 const angle=n===5?12*dive-33*(A(.89,1.19)-A(1.21,1.46))-9*ret:[-5,19,6,-3,9,0][n]*launch+[3,10,0,5,0,0][n]*strike
 g.resetTransform();g.clearRect(0,0,720,512)
 g.setTransform(.57,0,0,.57,360+.57*(shift-300),409-.57*(575+hop+jump))
 function ellipse(x,y,w,b,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,b,0,0,2*PI);g.fill()}
 function splash(age,size,count){
  for(let j=0;j<count;j++){
   const f=(age-.18*sin(j*9)**2)/(.68+.57*sin(j)**2)
   if(f<=0||f>=1)continue
   const x=300+(-1)**j*(130+(85+220*sin(j*16)**2)*f)
   const y=575+jump+hop-4*f*(1-f)*size*(.24+.76*sin(j*31)**2)
   ellipse(x,y,4+j%5,8+j%6,'rgba(120,232,255,'+(1-f)+')')
  }
 }
 if(won)splash(u-1,280,72)
 function spiral(front){
  if(!crest)return
  for(let j=0;j<5;j++){
   g.beginPath()
   for(let k=0;k<50;k++){
    const z=k*.084,v=z+6*u+j*1.4,R=138+35*j
    const x=300+R*cos(v),y=575+jump-j*41*crest+R*.144*sin(v)-14*z
    if((sin(v)>0)===front)g.lineTo(x,y);else g.moveTo(x,y)
   }
   g.strokeStyle='rgba(103,236,255,'+.85*crest+')';g.lineWidth=6;g.stroke()
  }
 }
 spiral(false)
 g.save()
 g.translate(300,300-leap)
 g.rotate((angle+8*recoil+9*jump/112+4*shock)*PI/180)
 g.scale(1-.2*dive,1-.2*dive)
 g.drawImage(layer.canvas,-350,-350,700,700)
 g.restore()
 spiral(true)
 if(n===5&&attacks){
  for(let j=0;j<10;j++){
   const f=(d-.48-.043*j)/.75
   if(f<=0||f>=1)continue
   g.beginPath();g.ellipse(300+150*f,573-411*f,205-152*f,36-22*f,0,0,PI*2)
   g.strokeStyle='rgba(156,248,255,'+sin(f*PI)+')';g.lineWidth=5;g.stroke()
  }
 }
 if(block>0&&p.shield){
  g.beginPath();g.ellipse(300,302,377*block,345*block,0,0,2*PI)
  g.strokeStyle='rgba(152,246,255,'+block+')';g.lineWidth=6
  g.fillStyle='rgba(65,200,255,'+.12*block+')';g.fill();g.stroke()
  for(let j=0;j<6;j++){
   const phase=j*PI/3+t
   g.beginPath();g.ellipse(300,302,363*block,331*block,0,phase,phase+.45);g.stroke()
  }
 }
 if(block>0&&!p.fire&&!p.shield){
  for(let j=0;j<3;j++){
   g.beginPath();g.moveTo(34+j*24,124)
   g.quadraticCurveTo(-214+j*24,321,34+j*24,525)
   g.strokeStyle='rgba(152,241,255,'+block+')';g.lineWidth=7;g.stroke()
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
 if(result){
  splash(u-2.66,won?177:43,won?58:18)
  if(won)for(let j=0;j<36;j++){
   const f=(u-1.1-.047*j)/2.4
   if(f<=0||f>=1)continue
   const x=300+(-1)**j*(160+185*sin(j*7)**2+23*sin(f*7)),y=585-515*f,r=14*sin(PI*f)
   ellipse(x,y,3,r,'#ffef96');ellipse(x,y,r*.7,3,'#ffef96')
  }
 }else if(h<2)splash(h-.17,88*p.force,26)
 for(let j=0;j<2;j++){
  const f=result?(u-2.57-.24*j)/1.37:(t/2+j*.3)%1
  if(f<=0||f>=1||(!result&&!idle))continue
  const radius=result?119+316*f:39+75*f
  g.beginPath();g.ellipse(result?300:150+244*j,result?575:558+23*j,radius,radius*.11,0,0,2*PI)
  g.strokeStyle='rgba(133,250,255,'+(result?.76*(1-f):.46*sin(PI*f)**2)+')';g.lineWidth=4;g.stroke()
 }
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.riptalon-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('riptalon-advancing')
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
   }catch(err){detach(p);console.warn('Riptalon static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Riptalon"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=720;canvas.height=512;canvas.setAttribute('aria-hidden','true')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Riptalon animation unavailable',e)}}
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
 for(const [offset,freq] of [[0,294],[.17,370],[.34,440],[.51,587],[.68,740],[.85,880]])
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
 if(target===source&&!/healing wave/i.test(title)){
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
   p.move=/cyclone dive/i.test(title)?5:/healing wave/i.test(title)?4:/breaker/i.test(title)?3:/tidal surge|energy ripple|elemental/i.test(title)?2:/surge slam/i.test(title)?1:0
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
