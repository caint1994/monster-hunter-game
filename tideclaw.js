// Tideclaw: one shared texture, independent poses for the two arena slots.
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
function paint({a,breath,lean,dip,nod,flick,front,back,fall,foot,blink}){
 const angles=[nod,flick,front,back,.06*sin(2*a-.61)+.019*sin(4*a)]
 const C=angles.map(v=>1-cos(v)),S=angles.map(sin)
 function row(r,j){
  const v=j/scale-50,y=v-66*fall*sm((530-v)/190)
  for(let i=0;i<=70;i++){
   const x=i*10-50
   const weight=sm((510-y)/170)*(1-sm((x-424)/130))
   const rib=sm((y-156)/60)*sm((319-y)/52)*sm((x-171)/60)*sm((316-x)/40)
   let dx=weight*lean+rib*(x-259)*.034*breath
   let dy=weight*dip+rib*(y-252)*.034*breath-foot*sm((y-404)/118)*sm((220-x)/62)
   function rotate(k,m,c,b){
    dx+=m*((x-c)*C[k]-(y-b)*S[k])
    dy+=m*((y-b)*C[k]+(x-c)*S[k])
   }
   rotate(0,sm((209-y)/42)*sm((343-x)/52),225,154)
   rotate(1,sm(1.35-((x-275)/34)**2-((y-53)/36)**2),259,82)
   rotate(2,sm((y-174)/55)*sm((220-x)/82)*sm((350-y)/48),195,216)
   rotate(3,sm((x-278)/82)*sm((256-y)/46),305,194)
   const tip=sm((x-476)/90)
   rotate(4,tip,461,393)
   dy+=tip*8*sin(2*a-1.4)
   // Keep the two ribbons out of phase and fixed at the knot.
   const silk=sm((x-315)/138)*sm((518-x)/36)
   dy+=silk*sm((y-229)/38)*sm((344-y)/29)*(9*sin(4*a-.013*(x-310))+2*sin(6*a))
   dy+=silk*sm((y-334)/24)*sm((462-y)/33)*(7*sin(4*a-.013*(x-310)-1.43)+2*sin(6*a))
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
     if(blink>.008&&X>=92&&X<=113&&Y>=50&&Y<=78){
      const u=x/scale,v=y/scale,z=(u-154)/34,top=108-22*z
      const lid=top+blink*(115+11*sin(PI*z)-13*z-top)
      if(z>=0&&z<=1&&v>=top-1&&v<=lid+1){
       const dark=v>lid-1
       buf[index]=dark?11:45;buf[index+1]=dark?32:150;buf[index+2]=dark?44:143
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
 const rush=A(.61,1.24)-A(1.62,2.32),distance=[264,300,0,274,0,0][n]
 const travel=distance?(p.gap||0)*rush:0
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('tideclaw-advancing',!!travel)
 }
 const h=!result&&p.hit>p.attack&&hurt>=0&&hurt<.61?hurt*2.5:4
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.26,-.05)-wave(hurt,.18,.47):0)
 const guard=block*(p.fire?.54:p.shield?.34:1)
 const recoil=p.force*(wave(h,0,.21)-wave(h,.44,1.06))
 const load=bell(d-.56,.2),cast=A(.83,1.33)-A(1.49,2.14),strike=bell(d-1.32,.19)
 const leap=[44,154,0,69,0,0][n]*sin(PI*A(.61,1.32))+(distance?54*sin(PI*A(1.62,2.32)):0)
 const win=won?q(.92,1.54)-q(3.53,4.64):0
 const jump=won?376*q(1.03,2.69)*(1-q(1.03,2.69)):0
 const crouch=won?bell(u-.92,.21)+bell(u-2.77,.16):0
 const fall=lost?.85*q(1.15,2.68)+.15*q(2.68,3.66):0
 const shock=lost?bell(u-1.06,.17):0
 const step=p.force*(wave(h,0,.19)-wave(h,.51,1.12))
 const hop=p.force*(26*sin(PI*wave(h,0,.39))+16*sin(PI*wave(h,.49,1.12)))
 const idle=!result&&!attacks&&!block&&h===4
 const ready=idle?bell(t%8-3.52,.39)+.71*bell(t%8-6.78,.28):0
 const breath=sin(3*a-.6)+.1*sin(6*a)
 const lean=6*sin(2*a)-6*ready+14*load-19*strike-13*guard+33*recoil+20*shock+9*win-27*fall
 const dip=4.2*ready-3.8*breath+17*load+strike*[1,23,-10,12,-19,6][n]+20*guard-16*recoil+14*step+24*crouch-8*win
 const nod=.026*sin(2*a-.55)-.043*ready-.064*guard+.13*recoil+.127*win-.161*fall+.088*shock
 const flick=.128*(bell(t%8-1.31,.094)-.55*bell(t%8-1.48,.095)+bell(t%8-5.85,.124))
 const front=.046*sin(3*a+.4)+.098*ready-.21*load+[.34,-.27,.31,.22,.29,.25][n]*cast+.32*guard-.18*recoil+.054*win-.037*fall-.052*crouch
 const back=-.042*sin(3*a-1.3)+.14*ready-.16*load+[.2,.35,.14,-.2,-.14,.38][n]*cast+.27*guard-.17*recoil-.19*win+.09*fall
 const blink=lost?Math.max(bell(u-1.05,.126),q(1.74,2.24)):Math.max(...[1.74,4.49,4.76,7.37].map(z=>bell(t%8-z,.079)),bell(h-.13,.14)*p.force)
 paint({a,breath,lean,dip,nod,flick,front,back,fall,foot:.62*hop+.14*jump,blink})
 const shift=-distance*rush+18*load+74*step-12*guard+31*shock
 g.resetTransform();g.clearRect(0,0,720,512)
 g.setTransform(.57,0,0,.57,360+.57*(shift-300),409-.57*(575+leap+hop+jump))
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
 g.drawImage(layer.canvas,-50,-50,700,700)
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
  g.beginPath();g.ellipse(result?300:90+382*j,result?575:558+23*j,radius,radius*.11,0,0,2*PI)
  g.strokeStyle='rgba(133,250,255,'+(result?.76*(1-f):.46*sin(PI*f)**2)+')';g.lineWidth=4;g.stroke()
 }
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.tideclaw-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('tideclaw-advancing')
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
   }catch(err){detach(p);console.warn('Tideclaw static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Tideclaw"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Tideclaw animation unavailable',e)}}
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
    p.gap=Math.sign(gap)*Math.max(0,Math.abs(gap)-width*.57)
   }
   p.move=/tidal vice/i.test(title)?5:/healing wave/i.test(title)?4:/breaker/i.test(title)?3:/bubble jet|energy ripple|elemental/i.test(title)?2:/surge slam/i.test(title)?1:0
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
