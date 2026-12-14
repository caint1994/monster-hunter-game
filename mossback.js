// Mossback: one shared texture, independent poses for the two arena slots.
;(()=>{
'use strict'
const {sin,cos,PI,exp}=Math
function sm(z){z=Math.min(1,Math.max(0,z));return z*z*(3-2*z)}
const wave=(t,a,b)=>sm((t-a)/(b-a))
const bell=(t,w)=>exp(-((t/w)**2))
// Texture coordinates use the 577 x 520 trimmed preview. Keep both sets of claws rigid.
let source,lead,paw,skin,output
const W=440,H=400,S=2/3,rad=PI/180
function surface(w=577,h=520){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c.getContext('2d')
}
function poly(g,pts,col){
 g.beginPath()
 for(const [x,y] of pts)g.lineTo(x,y)
 g.closePath()
 if(col){g.fillStyle=col;g.fill()}
}
const socket=[[[[70,340],[98,295],[151,295],[186,336],[182,355],[165,374],[166,369],[144,389],[144,382],[123,393],[97,385],[70,369]],"#190f17"],[[[73,340],[101,297],[149,297],[184,336],[179,354],[168,366],[169,361],[146,384],[148,377],[125,390],[99,383],[73,366]],"#322027"],[[[76,339],[111,314],[150,316],[161,349],[149,369],[150,362],[129,381],[134,370],[105,379],[80,364]],"#50363a"]]
const elbow=[[[[0,-33],[0.4,-43],[0.55,-49],[0.7,-47],[0.83,-52],[1.09,-47],[1.25,-29],[1.33,-4],[1.27,19],[1.08,39],[0.83,49],[0.54,50],[0.32,43],[0.12,35],[0,28]],"#24171b"],[[[0,-30],[0.45,-41],[0.57,-46],[0.72,-44],[0.91,-49],[1.08,-44],[1.23,-27],[1.31,-4],[1.24,17],[1.07,36],[0.82,46],[0.54,47],[0.33,40],[0,26]],"#452e32"],[[[0,-29],[0.47,-39],[0.65,-43],[0.95,-46],[1.09,-41],[1.22,-24],[1.19,1],[1.13,-4],[0.99,21],[1,9],[0.8,26],[0.82,18],[0.51,27],[0,12]],"#69484a"],[[[0.16,-30],[0.51,-41],[0.76,-44],[1,-45],[1.12,-36],[0.89,-29],[0.96,-24],[0.7,-20],[0.76,-14],[0.48,-20],[0.56,-12],[0.28,-12]],"#c49f84"],[[[0.25,-30],[0.62,-42],[0.83,-45],[1,-44],[1.1,-37],[0.82,-33],[0.88,-29],[0.58,-29],[0.67,-24],[0.38,-26]],"#f8e5c6"]]
function setup(img){
 const base=surface(),leg=surface(),arm=surface()
 const art=g=>g.drawImage(img,0,10,759,684,0,0,577,520)
 const attack=[[0, 514], [0, 405], [57, 396], [67, 393], [72, 382], [81, 368], [90, 353], [94, 342], [106, 338], [116, 343], [121, 339], [133, 341], [144, 332], [162, 337], [171, 351], [169, 357], [166, 364], [166, 391], [135, 410], [128, 427], [139, 460], [139, 513]]
 const defend=[[256, 309], [253, 298], [254, 280], [258, 268], [260, 272], [273, 256], [272, 262], [297, 249], [294, 254], [307, 249], [318, 244], [332, 246], [348, 258], [367, 279], [377, 286], [384, 303], [375, 299], [373, 311], [363, 333], [361, 330], [352, 340], [339, 349], [318, 356], [311, 370], [299, 382], [289, 395], [275, 411], [273, 412], [274, 404], [278, 391], [280, 382], [282, 376], [277, 376], [272, 380], [267, 385], [262, 392], [258, 400], [254, 407], [253, 405], [254, 392], [256, 382], [258, 376], [247, 376], [243, 380], [238, 387], [234, 396], [232, 402], [229, 401], [228, 392], [229, 377], [232, 364], [226, 364], [221, 368], [215, 376], [206, 390], [205, 389], [204, 379], [207, 362], [214, 347], [222, 337], [230, 327], [246, 320]]
 art(base)
 poly(arm,defend);arm.clip();art(arm)
 paw=arm.canvas
 leg.save();poly(leg,attack);leg.clip();art(leg);leg.restore()
 const cut=leg.getImageData(0,0,577,520)
 for(let i=0;i<cut.data.length;i+=4)if(cut.data[i+1]>cut.data[i])cut.data[i+3]=0
 leg.putImageData(cut,0,0)
 leg.globalCompositeOperation='destination-out'
 poly(leg,[[55,360],[87,360],[67,394],[55,396]],'black')
 leg.globalCompositeOperation='destination-over'
 leg.beginPath();leg.ellipse(122.5,347,42.5,40,0,0,2*PI)
 leg.fillStyle='#432d32';leg.fill();leg.lineWidth=2;leg.strokeStyle='#26191e';leg.stroke()
 lead=leg.canvas
 base.globalCompositeOperation='destination-out'
 poly(base,attack,'black');base.lineWidth=2;base.stroke()
 poly(base,[[66,373],[69,381],[87,362],[91,349],[81,363],[72,371]],'black')
 base.clearRect(63,375,15,27)
 base.globalCompositeOperation='source-over'
 base.save()
 poly(base,defend,'#342328');base.lineWidth=4;base.strokeStyle='#342328';base.stroke()
 base.clip()
 base.fillStyle='#614243';base.beginPath();base.ellipse(300,298,63,50,0,0,2*PI);base.fill()
 function under(){
  poly(base,[[173,322],[280,346],[336,326],[382,362],[345,394],[317,394],[310,412],[286,399],[257,417],[186,398]],'#af8d6b')
  poly(base,[[184,337],[234,351],[230,344],[279,363],[274,353],[326,338],[332,353],[323,377],[332,374],[313,392],[316,386],[310,400],[280,390],[284,397],[251,382],[223,366]],'#cead88')
  poly(base,[[180,341],[231,388],[271,403],[240,431],[180,422]],'#2b2025')
  base.globalCompositeOperation='destination-out'
  poly(base,[[271,404],[292,397],[311,413],[307,429],[266,428]],'black')
 }
 under();base.restore()
 base.save();poly(base,[[202,389],[211,351],[290,356],[281,406],[249,408],[224,389]]);base.clip();under();base.restore()
 skin=surface(W,H);output=skin.createImageData(W,H)
 skin.drawImage(base.canvas,30,20,577*S,520*S)
 source=skin.getImageData(0,0,W,H).data
}
// Inverse sample the body alone. Falloff anchors the back paws during breathing.
function paint(shift,low,breath,head,tail,fern,ear,brow,fall,air,stride,blink){
 const dst=output.data
 dst.fill(0)
 for(let j=1;j<H-1;j++){
  const Y=(j-20)/S
  for(let i=1;i<W-1;i++){
   const x=(i-30)/S,y=Y-fall*(36+29*sm((415-x)/201))*sm((431-Y)/156)
   const body=sm((432-y)/116),belly=sm((y-283)/50)*sm((429-y)/29)*sm((x-145)/84)*sm((410-x)/65)
   const h=head*sm((261-x)/98)*sm((347-y)/64),f=fern*sm((169-y)/58)*sm((x-257)/46)
   const t=tail*sm((x-501)/48)*sm((y-246)/34)
   const e=ear*sm((203-y)/40)*sm((y-114)/33)*sm((56-Math.abs(x-199))/23)
   const b=brow*sm((x-95)/75)*sm((215-y)/28)*sm((207-x)/47)*sm((y-143)/30)
   const feet=sm((y-357)/66),r=sm((x-207)/196)
   const dx=body*shift+belly*.028*(x-273)*breath-h*(y-246)-f*(y-166)-t*(y-331)-e*(y-201)-b*(y-216)+feet*(2*r-1)*stride
   const dy=body*low+belly*8*breath+h*(x-163)+f*(x-298)+t*(x-503)+e*(x-197)+b*(x-98)-feet*12*(1+r)*air
   const X=x-dx,Z=y-dy,u=X*S+30,v=Z*S+20
   if(u<0||v<0||u>=W-1||v>=H-1)continue
   const l=u|0,m=v|0,k=4*(m*W+l),o=4*(j*W+i),a=u-l,c=v-m
   if(!(source[k+3]|source[k+7]|source[k+4*W+3]|source[k+4*W+7]))continue
   for(let ch=0;ch<4;ch++){
    const z=k+ch
    dst[o+ch]=(1-c)*((1-a)*source[z]+a*source[z+4])+c*((1-a)*source[z+4*W]+a*source[z+4*W+4])
   }
   if(blink>.005&&X>=52&&X<=129&&Z>207&&Z<246){
    const near=X>=94,p=near?(X-94)/35:(X-52)/11
    if(p>1)continue
    const top=near?231-17*p-1.2*sin(PI*p):222+7*p
    const lid=top+blink*(near?3+16*sin(PI*p*.84):11-8*p)
    if(Z>=top-1&&Z<=lid+1){
     const edge=Z>=lid-1
     dst[o]=edge?33:88;dst[o+1]=edge?24:62;dst[o+2]=edge?33:65
    }
   }
  }
 }
 skin.putImageData(output,0,0)
}
function draw(p,now){
 const g=p.ctx,t=(now-p.start)/1000,a=PI*t/4,n=p.move
 const result=now>=p.result,won=result&&p.win,lost=result&&!p.win
 const u=(now-p.result)*.00165,q=(l,r)=>wave(u,l,r)
 const at=(now-p.attack)/1000,hurt=(now-p.hit)/1000
 const attacks=!result&&at<.8&&p.attack>p.guard&&(p.attack>p.hit||hurt<0)
 const d=attacks?at*3.88:4,A=(l,r)=>wave(d,l,r)



 const launch=A([.82,.61,.84,.79,.58,.63][n],1.245),ret=A(1.51,2.12)
 const rush=launch-ret,melee=n!==2&&n!==4
 const travel=melee?(p.gap||0)*rush:0
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('mossback-advancing',!!travel)
 }
 const h=!result&&p.hit>p.attack&&hurt>=0&&hurt<.61?hurt*2.5:4
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.26,-.05)-wave(hurt,.18,.47):0)
 const guard=block*(p.fire?.64:p.shield?.38:1)
 const recoil=p.force*(wave(h,0,.15)-wave(h,.25,.62))

 const pulse=(c,w)=>bell(t%8-c,w)
 const fall=lost?.63*q(1.2,2.4)+.37*q(2.48,3.64):0
 const brace=lost?.74*(q(.13,.78)-q(1.1,1.91)):guard
 const kick=lost?bell(u-1.05,.121):recoil
 const raised=won?q(.68,1.37)-q(1.49,1.78):0
 const stamp=won?bell(u-1.81,.112):0
 const proud=won?q(1.91,2.57)-.42*q(4.41,5.48):0
 const leap=melee?sin(PI*launch):0,back=melee?sin(PI*ret):0
 const load=bell(d-[.71,.56,.61,.66,.7,.55][n],.17)
 const hit=bell(d-1.32,.106)
 const sink=p.force*bell(h-.43,.177)
 const focus=pulse(2.37,.39)+.86*pulse(6.12,.4)
 const breath=(sin(3*a-.45)+.1*sin(6*a-.9))*(1-.74*fall)
 const low=18*brace-5.7*breath-14*kick+18*stamp-18*proud-9*raised+27*(load+sink)+12*hit*melee+(n===2?-10*rush:0)+9*focus
 const shift=5.6*sin(2*a)*(1-fall)-11*brace+32*kick-7*fall+12*raised-8*stamp+23*load-13*rush-9*sink-7*focus
 const blink=lost?Math.max(bell(u-1.13,.12),q(1.83,2.39)):Math.max(...[1.56,4.14,4.44,7.13].map(c=>pulse(c,.076)),bell(h-.11,.13),stamp)
 const head=.028*sin(3*a-.97)*(1-fall)+.146*proud+.08*raised-.072*stamp-.16*fall+.094*kick-.052*focus-.081*load-.086*hit
 paint(shift,low,breath,head,.075*sin(2*a-.52)+.066*pulse(4.94,.19)+.12*proud-.18*fall,
  .043*sin(4*a-.69)+.054*focus+.11*stamp-.075*fall,.095*pulse(1.13,.117)-.036*pulse(1.32,.11)+.083*pulse(5.28,.14)-.09*fall,
  .027*sin(4*a)-.057*focus,fall,leap+back,-19*leap+13*back,blink)
 const rise=A([.72,.61,0,.76,0,.66][n],1.15)
 const down=A([1.25,1.12,0,1.19,0,1.21][n],[1.56,1.44,1,1.53,1,1.52][n])
 const retract=A(1.52,2.08)
 const swing=38*raised+(melee?[64,59,0,80,0,71][n]*(rise-down)+[20,5,0,11,0,17][n]*(down-retract)-13*sin(PI*retract):0)
 const lift=[54,174,0,66,0,153][n]*leap+90*back
 g.resetTransform();g.clearRect(0,0,720,672)
 g.setTransform(.63,0,0,.63,171,134)
 g.save()
 g.translate(300,305-lift);g.rotate(rad*(-[3,5,0,2,0,4][n]*rush+7*leap-6*back));g.translate(-289,-260)
 // Anchor the top to the chest and the bottom to the paw pivot.
 for(const [pts,color] of socket)poly(g,pts.map(([x,y])=>{
  const f=Math.max(0,Math.min(1,(377-y)/68))
  return [x+shift*f,y+(low+24*fall)*f]
 }),color)
 g.save();g.translate(124,348);g.rotate(swing*rad);g.drawImage(lead,-124,-348);g.restore()
 g.drawImage(skin.canvas,-30/S,-20/S,W/S,H/S)
 const absorb=block*bell(h-.09,.22)
 const U=310+shift-144*brace-13*fall+19*absorb,V=290+low+7*brace+72*fall+3*sin(3*a-.91)-5*focus
 if(brace>.05&&U<297){
  g.save();g.globalAlpha=Math.min(1,(297-U)/38)
  for(const [pts,col] of elbow)poly(g,pts.map(([f,r])=>[U+(303+shift-U)*f,V+(299+low-V)*f+6*sin(PI*f)+r]),col)
  g.restore()
 }
 const theta=58*brace-9*kick-12*fall+7*proud-6*(leap+back)-6*absorb
 g.save();g.translate(U,V);g.rotate(theta*rad-.042*sin(3*a-1.27)+.081*focus);g.drawImage(paw,-310,-290);g.restore()
 g.restore()
 p.canvas.style.filter=fall?'saturate('+(1-.66*fall)+') brightness('+(1-.26*fall)+')':''
 function leaf(x,y,r,angle){
  g.save();g.translate(x,y);g.rotate(angle)
  poly(g,[[-r,0],[-.3*r,-.4*r],[.36*r,-.27*r],[r,0],[.25*r,.36*r],[-.39*r,.26*r]],'#b5e641')
  poly(g,[[-r,0],[r,0],[.25*r,.36*r],[-.39*r,.26*r]],'#69ae2c');g.restore()
 }
 if(won){
  const z=(u-1.76)/.83
  if(z>0&&z<1){
   g.beginPath();g.ellipse(80,538,235*Math.sqrt(z),34*Math.sqrt(z),0,0,PI*2)
   g.strokeStyle='rgba(211,255,87,'+(1-z)**2+')';g.lineWidth=5;g.stroke()
  }
  for(let j=0;j<43;j++){
   const f=(u-1.77-.042*j)/2.27,v=j*2.4+4*f
   if(f>0&&f<1)leaf(300+(270+108*sin(17*j))*cos(v),540-496*f+33*sin(v),16*sin(PI*f),7*f+j)
  }
 }
 if(lost)for(let j=0;j<11;j++){
  const f=(u-1.17-.23*j)/2.14
  if(f>0&&f<1)leaf(262+191*sin(13*j)+75*sin(5*f+j),211+356*f,13*sin(PI*f),j+5*f)
 }
 if(n===5&&rush>0)for(let j=0;j<10;j++)leaf(425+235*sin(j)**2,120+397*cos(27*j+d)**2,16*rush,j+7*d)
 if(block>0&&!p.shield&&!p.fire){
  g.save();g.globalAlpha=block
  g.beginPath();g.ellipse(69,327,121*block,201*block,0,0,2*PI)
  g.fillStyle='#a3ff5524';g.strokeStyle='#ddff90';g.lineWidth=5;g.fill();g.stroke()
  for(let j=0;j<10;j++)leaf(69+121*block*cos(t*4+j*.628),327+201*block*sin(t*4+j*.628),21*block,j*.628+t*4+PI/2)
  g.restore()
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
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.mossback-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('mossback-advancing')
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
     if(p.win&&!p.called&&now-p.result>=1070){
       p.called=true;if(now-p.result<1250)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Mossback static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Mossback"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Mossback animation unavailable',e)}}
// Arm the stamp and chime only during a user gesture with game sound enabled.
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
 osc.type='sine'
 for(const [offset,freq] of [[0,163],[.075,47],[.22,36],[.23,523],[.41,659],[.62,784]])
   osc.frequency.linearRampToValueAtTime(freq,start+offset)
 gain.gain.setValueAtTime(0,start)
 gain.gain.linearRampToValueAtTime(.11,start+.025)
 gain.gain.linearRampToValueAtTime(.018,start+.38)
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
    p.gap=Math.sign(gap)*Math.max(0,Math.abs(gap)-width*(/surge slam|briar pounce/i.test(title)?.22:.31))
   }
   p.move=/briar pounce/i.test(title)?5:/nature.s guard/i.test(title)?4:/breaker/i.test(title)?3:/seed shot|energy ripple|elemental/i.test(title)?2:/surge slam/i.test(title)?1:0
 }
})
listen(window.scanbornReactions,'hit',(target,bar,side,delay)=>{
 const p=mount(target)
 if(!p||p.done)return
 p.hit=performance.now()+(delay||0)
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
