// Abyssalord: one shared texture, independent poses for the two arena slots.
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
// Inverse pose in 600-unit artwork coordinates. Track the light in the same
// mesh as the lure so its halo never depends on a cropped rectangle.
function paint({a,breath,lean,lift,nod,swing,alert,fall,paw,run,hop,blink}){
 const angles=[nod,swing,.051*sin(4*a-.72)+.057*alert,.09*sin(2*a-1.21)*(1-fall)+.12*fall]
 const C=angles.map(v=>1-cos(v)),S=angles.map(sin)
 const stride=17*sin(4*PI*run)*sin(PI*run)
 const toes=[0,1].map(k=>26*Math.max(0,cos(4*PI*run+k*PI))**2*sin(PI*run)+hop*.09)
 function row(r,j){
  const v=j/scale-50
  for(let i=0;i<=70;i++){
   const u=i*10-50,zone=sm((u-192)/30)*sm((455-u)/48)*sm((v-321)/102)
   const x=u,y=v-63*fall*sm((498-v)/124)+34*paw*zone
   const weight=sm((471-y)/115)
   const belly=sm((y-297)/68)*sm((443-y)/38)*sm((x-71)/86)*sm((288-x)/79)
   let dx=weight*lean-3*belly*breath,dy=weight*lift+4.6*belly*breath
   function turn(k,m,c,b){
    dx+=m*((x-c)*C[k]-(y-b)*S[k])
    dy+=m*((y-b)*C[k]+(x-c)*S[k])
   }
   turn(0,sm((277-x)/117)*sm((449-y)/91),202,286)
   const lure=sm((202-x)/32)*sm((196-y-.16*x)/27)
   turn(1,lure,166,157)
   dx+=lure*sm((132-x)/70)*(8*sin(3*a-1.65)+3*sin(4*a))*(1-fall)
   turn(2,sm((x-170)/75)*sm((300-x)/45)*sm((y-169)/56)*sm((337-y)/69),176,248)
   const tail=sm((x-370)/58)*sm((390-y)/70)
   turn(3,tail*sm((313-y)/141),511,291)
   dy+=tail*sm((x-460)/82)*5.5*sin(2*a-.53)
   if(run&&y>390){
    const far=sm((x-147)/52)*sm((279-x)/52)+sm((x-403)/60)
    const foot=sm((y-391-41*far)/65)
    dx+=foot*stride*(1-2*far)
    dy-=foot*(toes[0]*(1-far)+toes[1]*far)
   }
   r[2*i]=(x-dx)*scale;r[2*i+1]=(y-dy)*scale
  }
 }
 let lx=0,ly=0,total=0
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
     if(X>=15&&X<=27&&Y>=72&&Y<=84&&buf[index+3]>160){
      lx+=index/4%side;ly+=Math.floor(index/(4*side));total++
     }
     if(blink>.004&&X>=72&&X<=87&&Y>=122&&Y<=137){
      const z=(x/scale-120)/25,v=y/scale,top=216-7*z-2*sin(PI*z)
      const lid=top+blink*(2+12*sin(PI*z))
      if(z>=0&&z<=1&&v>=top-1&&v<=lid+1){
       const dark=v>lid-1
       buf[index]=dark?27:64;buf[index+1]=dark?16:46;buf[index+2]=dark?63:131
      }
     }
    }
   }
  }
  const tmp=r;r=next;next=tmp
 }
 layer.putImageData(output,0,0)
 return total?[lx/total/scale-50,ly/total/scale-50]:[35,130]
}
function draw(p,now){
 const g=p.ctx,t=(now-p.start)/1000,a=PI*t/4,n=p.move
 const result=now>=p.result,won=result&&p.win,lost=result&&!p.win
 const u=(now-p.result)*.00165,q=(l,r)=>wave(u,l,r)
 const at=(now-p.attack)/1000,hurt=(now-p.hit)/1000
 const attacks=!result&&at<.8&&p.attack>p.guard&&(p.attack>p.hit||hurt<0)
 const d=attacks?at*3.88:4,A=(l,r)=>wave(d,l,r)
 const rush=A(.6,1.27)-A(1.63,2.43)
 const melee=n===0||n===1||n===3
 const travel=melee?(p.gap||0)*rush:0
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('abyssalord-advancing',!!travel)
 }
 const h=!result&&p.hit>p.attack&&hurt>=0&&hurt<.61?hurt*2.5:4
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.26,-.05)-wave(hurt,.18,.47):0)
 const guard=block*(p.fire?.64:p.shield?.38:1)
 const recoil=p.force*(wave(h,0,.15)-wave(h,.25,.62))
 const load=bell(d-.51,.18),strike=bell(d-1.32,.16)
 const cast=A(.47,1.06)-A(1.5,2.26)
 const hop=[26,133,0,33,0,0][n]*sin(PI*A(.57,1.34))+[20,61,0,28,0,0][n]*sin(PI*A(1.6,2.39))
 const proud=won?q(.94,1.59)-q(3.83,5.15):0
 const paw=won?q(1.54,2.18)-q(2.33,2.69):0
 const stomp=won?bell(u-2.77,.15):0
 const fall=lost?.72*q(1.21,2.57)+.28*q(2.65,4.18):0
 const shock=lost?bell(u-1,.13):0
 const idle=!result&&!attacks&&!block&&h===4
 const alert=idle?bell(t%8-3.18,.57)+.67*bell(t%8-6.92,.42):cast+guard+.5*recoil
 const breath=(sin(2*a-.69)+.12*sin(4*a-1.38))*(1-.8*fall)
 const lean=3.8*sin(a)-7.6*alert+11*load-19*strike-7*guard+31*recoil+9*proud-16*stomp+21*shock-9*fall
 const lift=-6.7*breath+3*alert+20*load+strike*[4,20,-12,8,-16,-18][n]+20*guard-14*recoil+16*p.force*bell(h-.4,.14)-11*proud+25*stomp-9*shock+(won?17*bell(u-.91,.21):0)
 const nod=.025*sin(2*a-.98)+(attacks?[-.07,-.04,.115,-.092,.125,.134][n]*cast-.04*strike:-.05*alert)-.053*guard+.124*recoil+.125*proud-.095*stomp-.104*fall+.062*shock
 const swing=(.093*sin(3*a-.5)+.022*sin(6*a-.9))*(1-fall)+.069*alert+.049*proud-.075*fall-.11*p.force*bell(h-.31,.17)
 const blink=lost?Math.max(bell(u-1.07,.15),q(1.86,2.29)):Math.max(...[1.88,4.61,4.96,7.55].map(c=>bell(t%8-c,.108)),bell(h-.12,.136)*Math.min(1,p.force*3),stomp)
 const [lx,ly]=paint({a,breath,lean,lift,nod,swing,alert,fall,paw,run:melee?rush:0,hop,blink})
 g.resetTransform();g.clearRect(0,0,720,672)
 g.setTransform(.57,0,0,.57,360+.57*(17*load-300),489-.57*(559+hop))
 function ellipse(x,y,w,b,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,b,0,0,2*PI);g.fill()}
 function splash(age,size,count){
  for(let j=0;j<count;j++){
   const f=(age-.18*sin(j*9)**2)/(.68+.57*sin(j)**2)
   if(f<=0||f>=1)continue
   const x=300+(-1)**j*(43+(96+246*sin(j*16)**2)*f)
   const y=550+hop-4*f*(1-f)*size*(.24+.76*sin(j*31)**2)
   ellipse(x,y,4+j%5,8+j%6,'rgba(120,232,255,'+(1-f)+')')
  }
 }
 g.save()
 g.globalAlpha=1-.22*fall
 g.drawImage(layer.canvas,-50,-50,700,700)
 g.restore()
 const light=(.38+.19*sin(3*a)+.47*alert+.43*proud+.64*stomp+(n===5?bell(d-2.07,.28):0))*(1-fall)
 const halo=g.createRadialGradient(lx,ly,0,lx,ly,150)
 halo.addColorStop(0,'rgba(255,176,255,'+Math.min(.95,light)+')')
 halo.addColorStop(.28,'rgba(187,71,253,'+Math.min(.62,light*.44)+')')
 halo.addColorStop(1,'rgba(170,39,244,0)')
 g.save();g.globalCompositeOperation='lighter';g.fillStyle=halo;g.fillRect(lx-151,ly-151,302,302);g.restore()
 if(fall)ellipse(lx,ly,35,38,'rgba(18,8,46,'+.53*fall+')')
 if(block>0&&!p.fire&&!p.shield){
  g.save();g.translate(25+18*recoil,294);g.scale(block,block)
  ellipse(0,0,124,215,'#6333d577')
  g.strokeStyle='#f7c270';g.lineWidth=12;g.stroke()
  g.beginPath();g.moveTo(0,-210);g.lineTo(0,210);g.moveTo(-121,0);g.lineTo(121,0);g.stroke()
  for(let j=0;j<12;j++)ellipse(124*cos(j*PI/6),215*sin(j*PI/6),7,7,'#fff5b1')
  ellipse(0,0,18,27,'#e7b5ff');g.restore()
 }
 if(block>0&&p.fire)for(let j=0;j<25;j++){
  const f=(def-.026*j*.26)/.17
  if(f>0&&f<1)ellipse(lx+(-65-lx)*f+27*sin(j*11),ly+(525-ly)*f-660*f*(1-f),9,9,'#ffce53')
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
  g.beginPath();g.ellipse(result?300:75+240*j,result?575:510+48*j,radius,radius*.11,0,0,2*PI)
  g.strokeStyle='rgba(133,250,255,'+(result?.76*(1-f):.46*sin(PI*f)**2)+')';g.lineWidth=4;g.stroke()
 }
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.abyssalord-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('abyssalord-advancing')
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
   }catch(err){detach(p);console.warn('Abyssalord static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Abyssalord"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Abyssalord animation unavailable',e)}}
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
 for(const [offset,freq] of [[0,147],[.17,220],[.34,294],[.51,370],[.68,440],[.85,587]])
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
   p.move=/trench eclipse/i.test(title)?5:/healing wave/i.test(title)?4:/breaker/i.test(title)?3:/ocean maelstrom|energy ripple|elemental/i.test(title)?2:/surge slam/i.test(title)?1:0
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
