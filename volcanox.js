// Volcanox: one shared texture, independent poses for the two arena slots.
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
// The muzzle and horns turn together. Foot offsets fall off towards each shoulder.
const rowA=new Float32Array(142),rowB=new Float32Array(142)
function paint(pose){
 const {nod,fall,feet,lean,inhale,snort,rise,dip,flick,a,heat,blink}=pose
 const C=1-cos(nod),S=sin(nod),backX=3*sin(4*a-.4),backY=3*sin(4*a)
 function row(r,j){
  const y=j/.6-50
  for(let i=0;i<=70;i++){
   const x=i*10-50
   const head=Math.max(sm((351-x)/47)*sm((y-95)/86)*sm((477-y)/87),
    sm((222-x)/48)*sm((504-y)/64)*sm((y-125)/70))*sm((470-y)/60)
   const ear=sm(1.5-((x-173)/30)**2-((y-254)/24)**2)
   const chest=sm((x-126)/117)*sm((509-x)/146)*sm((y-125)/79)*sm((486-y)/118)
   const weight=sm((478-y)/142),back=sm((y-133)/95)*sm((x-428)/73)*sm((460-y)/86)
   let dx=lean*weight+head*((x-255)*C-(y-290)*S-5*snort)+.021*(x-326)*chest*inhale*(1-head)+ear*(y-273)*flick+back*backX
   let dy=-rise*weight+head*((y-290)*C+(x-255)*S+4*dip)-.032*(365-y)*chest*inhale*(1-head)-ear*(x-153)*flick-back*backY
   if(fall){
    const depth=(.26+.74*sm((498-x)/204))*fall,face=sm((244-x)/78)*sm((516-y)/53)
    dx+=face*(lean+(x-255)*C-(y-depth-290)*S-dx)
    dy+=face*(-rise+(y-depth-290)*C+(x-255)*S+4*dip-dy)+depth*(1-sm((y-403)/134)*(1-face))
   }
   if(y>378){
    const zones=[sm((193-x)/52)*sm((y-429)/82),sm((x-143)/51)*sm((353-x)/33)*sm((y-378)/121),
     sm((x-320)/33)*sm((465-x)/38)*sm((y-453)/48),sm((x-427)/38)*sm((y-399)/96)]
    for(let k=0;k<4;k++){dx+=zones[k]*feet[k][0];dy-=zones[k]*feet[k][1]}
   }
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
     if(buf[index]>208&&buf[index+1]>32&&buf[index+2]<96&&Y<281){
      buf[index]+=12*heat;buf[index+1]+=73*heat;buf[index+2]+=40*heat
     }
     // Close both lids in source coordinates so they follow the head.
     if(blink>.008&&Y>176&&Y<194){
      const u=x/scale,v=y/scale,big=u>=99&&u<=122,small=u>=68&&u<=76
      if(big||small){
       const z=(u-99)/22,top=big?314-14*z:308+u-70
       const end=big?315+7*sin(PI*z)-8*z:319
       const lid=top+blink*(end-top)
       if(v>=top-1&&v<=lid+1){
        const dark=small||v>lid-1
        buf[index]=dark?36:136;buf[index+1]=dark?20:50;buf[index+2]=dark?27:40
       }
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
 // requestAnimationFrame timestamps can precede performance.now() at rig mount.
 const g=p.ctx,t=Math.max(0,now-p.start)/1000,a=PI*t/4,n=p.move
 const result=now>=p.result,won=result&&p.win,lost=result&&!p.win
 const u=(now-p.result)*.00165,q=(l,r)=>wave(u,l,r)
 const at=(now-p.attack)/1000,hurt=(now-p.hit)/1000
 const attacks=!result&&at<.8&&p.attack>p.guard&&(p.attack>p.hit||hurt<0)
 const d=attacks?at*3.88:4,A=(l,r)=>wave(d,l,r)
 const rush=A(.59,1.31)-A(1.76,2.47),distance=[207,199,0,213,201,0][n]
 const travel=distance?(p.gap||0)*rush:0
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('volcanox-advancing',!!travel)
 }
 const rear=(A(.69,1.04)-A(1.06,1.34))*[.14,1,0,.04,.21,.86][n]
 const charge=A(.33,.91)-A(1.46,2.09),slam=bell(d-1.39,.115)
 const special=n===4?A(1.45,1.82)-A(2.17,2.65):0
 const h=!result&&p.hit>p.attack&&hurt>=0&&hurt<.61?hurt*2.5:4
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.26,-.05)-wave(hurt,.18,.47):0)
 const guard=block*(p.fire?.54:p.shield?.34:1)
 const recoil=p.force*(wave(h,0,.21)-wave(h,.44,1.06))
 const lift=won?q(.87,1.53)-q(2.32,2.69):0
 const proud=won?q(.89,1.56)-q(4.51,5.23):0
 const vent=won?q(1.35,1.78)-q(3.72,4.45):0
 const prep=won?bell(u-.76,.29):0,stomp=won?bell(u-2.72,.125):0
 const kick=lost?q(.92,1.11)-q(1.24,1.78):0
 const sink=lost?q(1.85,2.59):0,sag=lost?q(2.35,3.73):0,land=lost?bell(u-2.6,.135):0
 const idle=!result&&!attacks&&!block&&h===4
 const snort=won?bell(u-3.42,.2):idle?bell(t%8-3.05,.22)+.74*bell(t%8-6.76,.25):bell(d-.46,.13)+bell(def-.17,.09)*guard
 const dip=charge+guard+prep+sink+(idle?bell(t%8-2.64,.42)+.7*bell(t%8-6.36,.45):0)
 const inhale=sin(2*a-.6)+.125*sin(4*a-1.2)
 const fall=sink*40+10*sag+5*land
 const rise=6.2*inhale-2*dip-13*bell(d-.55,.18)-15*slam+6*rear-13*guard+9*recoil-11*p.force*bell(h-.34,.12)-12*prep+6*proud-14*stomp+8*kick-7*land
 const nod=-.068*dip+.037*snort+.014*sin(2*a-1.05)-.039*charge+.079*rear-.038*slam-.077*guard+.094*recoil+.104*proud-.013*prep-.11*stomp+.089*kick-.093*sag+.068*sink
 const lean=2.7*sin(a-.55)+7*bell(d-.53,.12)-11*slam-14*guard+15*recoil+8*prep-7*stomp+12*kick
 const flick=.16*(bell(t%8-1.1,.097)-.52*bell(t%8-1.27,.1)+bell(t%8-5.02,.11))
 const heat=.44+.34*sin(2*a-.96)+.13*sin(8*a)+.22*snort+.79*(charge+vent+.36*proud+block*(p.fire?1:.6))
 const blink=won?Math.max(bell(u-.81,.08),bell(u-2.72,.1),bell(u-4.81,.09)):lost?Math.max(bell(u-1.03,.09),q(2.14,2.47)):Math.max(...[1.84,3.09,5.71,6.79].map(z=>bell(t%8-z,.087)),bell(h-.08,.11)*p.force)
 const feet=[0,1,2,3].map(j=>{
  const back=d>1.56,k=[1,3,0,2][j],f=back?1-rush:rush
  const phase=sm((f-.16*(back?3-k:k))/.52)
  const lag=[.054,.031,0,.028][j]
  const slip=wave(h,lag,.22+lag),recover=wave(h,.48+.087*j,.78+.087*j)
  const catchUp=lost?q(.92+lag,1.19+lag)-q(1.44+lag,1.81+lag):0
  const stride=distance*.235*(f-phase)*(back?-1:1)+(slip-recover)*p.force*18-18*recoil+guard*[-12,-16,9,13][j]+sink*[-23,-26,10,14][j]+(catchUp-kick)*20+lift*[-9,8,0,0][j]
  const foot=(distance?23:0)*sin(PI*phase)**2+[9,13,0,0][j]*rear+(j===1?17*bell(d-.47,.1):0)+p.force*(10*sin(PI*slip)**2+15*sin(PI*recover)**2)+14*sin(PI*catchUp)**2+[13,18,0,0][j]*lift+7*sink+guard*10*bell(def-.12-lag,.06)
  return [stride,foot]
 })
 paint({nod,fall,feet,lean,inhale,snort,rise,dip,flick,a,heat,blink})
 const floor=-(n===1?26*rear:0)-(distance?22*charge*(1-rear):0)
 const shift=-distance*rush+18*bell(d-.54,.14)+49*recoil+41*kick+8*sink
 const angle=(12*rear-[4,3,0,4,2,0][n]*charge+12*lift)*PI/180
 g.resetTransform();g.clearRect(0,0,720,512)
 g.setTransform(.57,0,0,.57,360+.57*(shift-300),409+.57*(floor-549))
 function ellipse(x,y,w,b,col){if(!(w>0&&b>0))return;g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,b,0,0,2*PI);g.fill()}
 function glow(x,y,r,col){
  if(r<1)return
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,col);grad.addColorStop(1,'#ff550000')
  g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
 }
 g.save();g.translate(525,531);g.rotate(angle);g.translate(-525,-531)
 g.drawImage(layer.canvas,-50,-50,700,700)
 const bx=364+lean,by=108-rise+fall*.8
 g.globalAlpha=1-sag
 glow(bx,by,74+65*vent+39*charge,'#ff7b184d')
 for(let j=0;j<(vent?85:28);j++){
  const f=(t*.75+j*.618)%1
  const X=bx+(53+173*f*vent)*sin(31*j)+10*sin(11*j+f)
  const Y=by-(32+vent*(18+17*sin(j*7)**2))*4*f*(1-f*.93)+14*sin(31*j)
  const r=(2.6+2*vent)*sin(PI*f)
  ellipse(X,Y,r,r*1.6,'#ffbb42')
  if(vent&&!(j%6))g.fillRect(X-9,Y-1,18,2)
 }
 if(snort>.03)for(let j=0;j<7;j++){
  const f=1-snort*.69+j*.038
  ellipse(68-100*f,345-rise+32*f+14*sin(j*4),26*f,18*f,'rgba(232,216,192,'+.14*snort+')')
 }
 g.restore()
 // Launch from the crater. The shared move engine handles target effects and Magma Fault.
 if((n===2&&attacks)||(p.fire&&block)){
  const fire=p.fire&&block
  for(let j=0;j<(fire?17:5);j++){
   const f=fire?(def*3-.15-.035*j)/.58:(d-.69-j*.068)/.55
   if(f<=0||f>=1)continue
   const X=bx+((fire?-74:-259)-bx)*f+24*sin(j*9)
   const Y=by+(fire?418:203)*f-(fire?668:702-j*55)*f*(1-f)
   glow(X,Y,fire?37:56,'#ff6512')
   ellipse(X,Y,fire?9:23,fire?9:23,'#ffbc32')
   if(!fire)ellipse(X,Y,17,17,'#662218')
  }
 }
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
 if(won&&vent){
  for(let k=0;k<42;k++){
   const f=(u-1.41-(k*.618%1)*2.5)/1.87
   if(f<=0||f>=1)continue
   const x=300+(-1)**k*(218+77*sin(21*k)+135*f),y=545-488*f
   const r=sin(PI*f)*(6+6*cos(18*k)**2)
   g.fillStyle='#ffdf82';g.fillRect(x-r,y-1,2*r,3);g.fillRect(x-1,y-1.4*r,3,2.8*r)
  }
 }
 if(!result&&(guard||h<1)){
  for(let k=0;k<28;k++){
   const f=((guard?def-.14:h-.16)-.093*sin(k)**2)/.45
   if(f>0&&f<1)ellipse([55,274,369,552][k%4]+70*sin(12*k)*f,535-37*sin(PI*f)*sin(k*7)**2,15,6,'rgba(208,146,95,'+.28*sin(PI*f)+')')
  }
 }
 const dust=won?(u-2.61)/.81:lost?(u-2.39)/.81:(d-1.32)/.67
 if(dust>0&&dust<1){
  for(let j=0;j<36;j++)ellipse(157+(-1)**j*(84+46*cos(17*j)+116*dust),543-71*dust*sin(7*j)**2,21,9,'rgba(234,165,99,'+.31*sin(PI*dust)+')')
  if(!lost){
   g.beginPath();g.ellipse(181,542,110+278*dust,15+36*dust,0,0,2*PI)
   g.strokeStyle='rgba(255,168,55,'+(1-dust)+')';g.lineWidth=5;g.stroke()
  }
 }
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.volcanox-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('volcanox-advancing')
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
   }catch(err){detach(p);console.warn('Volcanox static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Volcanox"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Volcanox animation unavailable',e)}}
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
   p.move=/magma fault/i.test(title)?5:/volcanic guard/i.test(title)?4:/breaker/i.test(title)?3:/eruption|energy ripple|elemental/i.test(title)?2:/surge slam/i.test(title)?1:0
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
