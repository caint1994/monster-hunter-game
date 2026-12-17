// Infernodrake. Shared half-resolution textures, independent battle clocks.
;(()=>{
'use strict'
let dragon,g,a=document.createElement('canvas')
a.width=480;a.height=448
let h=a.getContext('2d'),im=h.createImageData(480,448),src
let {sin,cos,exp,PI}=Math, R=i=>Math.abs(sin(i*524.23)*7123)%1
function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function glow(x,y,r,col){let v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,col);v.addColorStop(1,'transparent');g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r)}
let wing=document.createElement('canvas');wing.width=480;wing.height=448
const eye=new Path2D('M48 224 Q55 216 67 212 Q65 224 48 224Z')
function setup(){
 const outline=new Path2D('M245 0H660V372L581 358L540 302L511 308L506 334L502 352L496 367L495 348L492 331L477 316L467 338L410 314L374 306L364 317L350 308L342 301L330 300L306 307L301 285L313 275L278 263L273 235L275 213L299 198L319 158L297 145L255 118Z')
 for(let k of [h,wing.getContext('2d')]){
 k.save();k.translate(48,32);k.scale(.64,.64);k.drawImage(dragon,0,0,600,600)
 k.globalCompositeOperation=k===h?'destination-out':'destination-in';k.fill(outline)
 if(k===h){
 // Clear only the intended wing seam, independently of compositing mode.
 k.globalCompositeOperation='source-over'
 k.clearRect(490,285,22,88);k.clearRect(484,325,10,44)
 k.globalCompositeOperation='destination-over'
 function fill(d,col){k.fillStyle=col;k.fill(new Path2D(d))}
 fill('M466 341Q492 328 527 337L532 355L512 359Q491 345 466 341Z','#251b22')
 k.globalCompositeOperation='source-over'
 fill('M468 341Q497 329 524 338L518 344L501 345Z','#c7893e')
 fill('M474 339Q495 331 511 335L499 338Z','#ffe39b')
 k.globalCompositeOperation='destination-over';fill('M267 245L298 271L312 291L293 321L260 283Z','#281e2a')
 }
 k.restore()
 }
 src=h.getImageData(0,0,480,448).data
}
const info=[
 [59,536,338,460,'M0 348L82 353L115 345L132 359L138 397L119 453L101 462L122 493L118 550H0Z'],
 [270,580,333,487,'M249 391Q272 365 329 334L360 346L361 411L340 457L334 499L364 591H182L188 534L216 512L216 483L246 466L254 445Z'],
 [173,525,398,494,'M140 440L173 389L195 396L236 436L221 450L239 463L213 490L208 516L193 537L118 532L121 485Z'],
 [476,559,391,511,'M361 400L402 382L443 438L480 486L557 515L561 575H403L403 483L375 460L353 439Z']
]
let layers
function makeLegs(){
 layers=info.map((z,i)=>{
 let l=document.createElement('canvas');l.width=480;l.height=448
 let k=l.getContext('2d'),path=new Path2D(z[4])
 k.setTransform(.64,0,0,.64,48,32);return {l,k,path}
 })
}
function drawLeg(i,phase){
 let {l}=layers[i], [x,y,j,k]=info[i]
 const {dx,up}=phase
 for(let sy=j-36;sy<602;sy+=3){
 let f=smooth((sy-j)/(k-j)),ff=smooth((sy+3-j)/(k-j))
 let ang=(ff-f)*dx/3,scale=1-(ff-f)*up/3
 g.save();g.transform(1,0,ang,scale,f*dx,sy-f*up)
 g.drawImage(l,48,(sy+50)*.64,384,1.92,0,-.18,600,3.36);g.restore()
 }
}
function path(h,d,fill,stroke,w=1){let a=new Path2D(d);if(fill){h.fillStyle=fill;h.fill(a)}if(stroke){h.strokeStyle=stroke;h.lineWidth=w;h.stroke(a)}}
 function spark(x,y,r,angle,col){g.save();g.translate(x,y);g.rotate(angle);path(g,'M0 '+(-r)+'L'+(.17*r)+' 0 0 '+(.5*r)+' '+(-.17*r)+' 0Z',col);g.restore()}
 function star(x,y,r){spark(x,y,r,0,'#fff3b1');spark(x,y,r,PI/2,'#fffbea');spark(x,y,r,PI,'#fff3b1');spark(x,y,r,-PI/2,'#fff3b1')}
function oval(x,y,w,d,col,stroke){g.beginPath();g.ellipse(x,y,w,d,0,0,2*PI);if(stroke){g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill()}}

function pose(state,now,t,p,breath,B){
 const elapsed=(now-state.result)/1000
 if(elapsed>=0){
 const win=state.win,u=Math.min(6,elapsed*1.65),q=(x,w)=>smooth((u-x)/w),b=(x,w)=>Math.exp(-(((u-x)/w)**2))
 const roar=win?q(1.03,.62)-q(3.42,.86):0
 const blast=win?q(1.64,.28)-q(3.16,.41):0
 const prep=win?b(.9,.25):0,land=win?b(4.22,.14):0
 const hit=win?0:b(.91,.094),kick=win?0:q(.91,.16)-q(1.15,.55)
 const sink=win?0:q(2.16,.64),fall=win?0:b(2.81,.128),sag=win?0:q(2.76,1.24)
 const flare=roar*.75+blast*.5+.15*hit
 const heat=.46+.21*breath+.57*flare-.59*sag
 const nod=.023*sin(3*p)+.167*roar-.064*prep+.08*kick-.144*sag
 const rise=5*breath+8*roar-8*sag
 const blink=Math.max(b(.68,.069),win?b(4.29,.11):Math.max(b(.95,.1),q(2.45,.5)))
 const pitch=.153*roar-.071*sink+.06*kick
 const depth=18*prep-24*roar+13*land+24*sink+9*fall+6*sag-14*kick
 const phases=info.map(([x,y],i)=>{
 let lag=[0,.085,.13,.24][i]
 let dx=win?[-10,12,-3,7][i]*roar:[-22,-16,8,17][i]*sink+17*kick
 let up=depth+(x-300)*pitch
 if(win&&i<2)up=roar*(i?32:21)+depth*(1-roar)
 if(!win)up+=19*b(1.11+lag,.111)+14*b(1.61+lag,.112)
 return {dx,up}
 })

 return {depth,phases,heat,nod,rise,blink,flare,pitch,roar,sink,kick,sag,win,u,blast,hit,shift:64*kick+25*(win?0:q(.9,.43)),sweep:-.126*roar+.177*sink-.13*kick}
 }
 const hurt=(now-state.hit)/1000,guard=(now-state.guard)/1000,attack=(now-state.attack)/1000
 if((hurt>=0&&hurt<.61&&state.hit>state.attack)||(guard<.85&&state.guard>state.attack)){
 const n=guard<.85?state.fire?3:state.shield?2:1:0
 const u=hurt>=0&&hurt<.61&&state.hit>state.guard?1.44+hurt*2.45:.36+guard*2.75
const age=u-1.44,cl=x=>Math.max(0,Math.min(1,x)),step=(a,b)=>smooth((u-a)/b),pulse=(u,a,b)=>Math.exp(-(((u-a)/b)**2)),rand=R,tau=PI*2
let braced=step(.43,.53)-step(1.94,.65),shock=pulse(u,1.5,.084)

 const force=[1,.26,.055,0][n],brace=n?braced:0,study=false
 const recoil=force*(step(1.44,.165)-step(1.91,.56))
 const catchStep=force*pulse(u,1.78,.12)
 const depth=brace*[0,21,7,10][n]-15*recoil+23*catchStep
 const phases=info.map((z,i)=>{
   let lag=[.1,.02,0,.13][i]
   const ret=cl((u-1.9-[.09,.26,0,.18][i])/.31)
   const slip=cl((age-lag)/.21)
   const up=force*(17*sin(PI*slip)**2+sin(PI*ret)**2*[24,30,18,23][i])
   const plant=(pulse(u,.56+lag*2,.092)+pulse(u,2.16+lag*2,.092))*[0,1,.49,.73][n]
   return {dx:brace*[-16,-24,6,22][i]+force*(74*(smooth(slip)-smooth(ret)))-74*recoil,
    up:depth+up+plant*[17,22,12,16][i]}
 })
 const flare=[0,.53,.15,1.24][n]*brace+.3*shock
 const heat=.42+.19*breath+.44*flare
 const nod=.024*sin(3*p)-.09*[0,1,.4,-.7][n]*brace+.095*recoil
 const rise=5*breath+[0,-8,-2,8][n]*brace+7*recoil
 let blink=0
 for(let k of [2.55,6.9,10.92])blink+=smooth((t-k)/.09)-smooth((t-k-.16)/.14)
 blink=Math.max(blink,force*pulse(u,1.51,.09))

 return {depth,phases,heat,nod,rise,blink,flare,shift:74*recoil,sweep:brace*[0,.122,.047,-.08][n]-.114*recoil,fold:.085*brace*(n===1)}
 }
 const n=state.move,d=attack<.8?1.18+attack*3.824:4
 const cl=x=>Math.min(1,Math.max(0,x)),hit=2.48,age=d-hit,melee=[0,1,3].includes(n)
 const beat=(k,w)=>exp(-(((d-k)/w)**2)),strike=beat(hit,.14),load=smooth((d-1.76)/.44)-smooth((d-2.43)/.46)
 const advance=cl((d-1.26)/.56),reverse=cl((d-3.1)/.56)
 const dist=[94,99,64,94,65,74][n]
 function pos(f){return dist*(.68*f+.32*smooth(f))}
 const progress=pos(advance)-pos(reverse)
 const gait=reverse>0?reverse:advance,dir=reverse>0?-1:1
 const bob=6*sin(4*PI*gait)**2
 let phases=info.map((z,i)=>{
 const slot=[1,3,0,2][i],order=dir===1?slot:3-slot
 const f=cl((gait-order*.17)/.49)
 let dx=dir*(pos(gait)-dist*smooth(f)),up=sin(f*PI)**2*[26,34,19,23][i]
 if(n===0&&i===1){dx-=32*beat(2.43,.16);up+=48*beat(2.33,.21)}
 if((n===1||n===3)&&i<2){up+=(i===1?49:38)*beat(2.27+.03*i,.119)*(1-smooth((d-2.36)/.1));dx-=up*.22}
 if(n===5&&i<2)up+=29*beat(2.15+i*.09,.15)
 return {dx,up}
 })
 const dip=melee?12*load-17*strike+(n===1?21:8)*beat(2.61,.105):5*load
 const depth=dip+bob
 for(let z of phases)z.up+=depth
 const flare=load+.24*strike,heat=.46+.21*breath+.39*flare
 const nod=.023*sin(3*p)+[.04,.14,.02,.12,.07,.18][n]*load-.097*strike,rise=5*breath+6*load
 let blink=0
 for(let k of [2.55,6.9,10.92])blink+=smooth((t-k)/.09)-smooth((t-k-.16)/.14)

 return {depth,phases,heat,nod,rise,blink,flare,shift:-progress,sweep:-.085*flare}
}
function draw(state,now){
 g=state.ctx
 const t=((now-state.start)/1000)%12
 if(!src)setup()
 const p=t*PI/6,breath=sin(3*p-.35)+.105*sin(6*p),B=(n,d)=>exp(-(((t-n)/d)**2))

 const {depth,phases,heat,nod,rise,blink,flare,shift,sweep,fold=0,pitch=0,sag=0,win,u,blast,hit}=pose(state,now,t,p,breath,B)
 function uv(i,j){
 const x=(i-48)/.64,y=(j-32)/.64
 let head=smooth((217-x)/93)*smooth((322-y)/24)
 let chest=smooth((x-75)/58)*smooth((295-x)/69)*smooth((423-y)/110)
 let r=nod*head,dx=x-143,dy=y-244
 let u=x+(cos(r)-1)*dx+sin(r)*dy+chest*(1-head)*breath*3
 let v=y+(cos(r)-1)*dy-sin(r)*dx+rise*(head+(1-head)*chest)
 const far=smooth((170-y)/69)*smooth((x-94)/58)
 u+=far*(7*sin(2*p-.76)+3*sin(3*p));v+=far*7*sin(2*p-.51)
 const tail=smooth((x-433)/78)*smooth((501-y)/110)*smooth((y-313)/34)
 u+=tail*(10*sin(2*p+.008*y)+3*sin(4*p+.01*x))
 v+=tail*(6*sin(2*p+.013*x))
 return [u*.64+48,v*.64+32]
 }
let row=y=>Array.from({length:121},(_,i)=>uv(i*4,y)),prev=row(0),out=im.data
for(let y=0;y<448;y+=4){
 let next=row(y+4)
 for(let k=0;k<4;k++){
 let f=k/4,j=(y+k)*1920
 for(let i=0;i<120;i++){
 let x=prev[i][0]*(1-f)+next[i][0]*f,z=prev[i][1]*(1-f)+next[i][1]*f
 let dx=(prev[i+1][0]*(1-f)+next[i+1][0]*f-x)/4,dz=(prev[i+1][1]*(1-f)+next[i+1][1]*f-z)/4
 for(let l=0;l<4;l++,j+=4,x+=dx,z+=dz){
 let X=x|0,Y=z|0,m=4*(Y*480+X),n=m+1920
 if(x<0||z<0||X>=479||Y>=447||!(src[m+3]|src[m+7]|src[n+3]|src[n+7])){out[j+3]=0;continue}
 let fx=x-X,fy=z-Y
 for(let q=0;q<4;q++,m++,n++)out[j+q]=(src[m]*(1-fx)+src[m+4]*fx)*(1-fy)+(src[n]*(1-fx)+src[n+4]*fx)*fy
 if(out[j]>209&&out[j+1]>35&&out[j+1]<218&&out[j+2]<58&&y>152){
 let w=heat*smooth((out[j]-209)/38)*smooth((68-out[j+2])/34)
 out[j+1]+=w*79;out[j+2]+=w*41
 }

 }
 }
 }
 prev=next
}
h.putImageData(im,0,0)
if(!layers)makeLegs()
for(let {k,path} of layers){
 k.save();k.clearRect(-75,-50,750,700);k.drawImage(a,-75,-50,750,700)
 k.globalCompositeOperation='destination-in';k.fill(path);k.restore()
}
h.save();h.setTransform(.64,0,0,.64,48,32);h.globalCompositeOperation='destination-out'
for(let {path} of layers)h.fill(path)
h.globalCompositeOperation='destination-over'
function patch(d,col){h.fillStyle=col;h.fill(new Path2D(d))}
patch("M248 385L321 349L347 378L327 454L300 466L260 442Z","#342539")
patch("M264 402L340 400L351 443L321 460L280 445Z","#522918")
patch("M95 351L127 345L144 365L118 389L94 370Z","#251b2c")
h.restore()

 g.resetTransform();g.clearRect(0,0,720,512)
 g.save();g.translate(360,277);g.scale(.64,.64);g.translate(-657,-357)
 const cx=657+shift
g.save();g.translate(cx,609);g.scale(.92,.92);g.translate(-300,-552)
oval(285,532,233,25,'#0c0515aa')
for(let i=0;i<4;i++){let [x,y]=info[i];oval(x+phases[i].dx,y,59,8,'#060410ac')}
g.translate(300,552+depth);g.rotate(pitch);g.translate(-300,-552)
g.save();g.translate(282,266-rise*.25)

g.rotate(.037*sin(2*p-.2)+.019*sin(3*p)+sweep)
g.scale(1-.043*(1+cos(2*p))-.16*sag-fold,1-.09*sag)
let wt=g.getTransform();g.drawImage(wing,-357,-316,750,700);g.restore()
drawLeg(2,phases[2]);drawLeg(0,phases[0])
g.drawImage(a,-75,-50,750,700)
g.save();g.beginPath();g.rect(418,255,223,155);g.clip();g.setTransform(wt);g.drawImage(wing,-357,-316,750,700);g.restore()
drawLeg(3,phases[3]);drawLeg(1,phases[1])
g.save();g.translate(143,244-rise);g.rotate(nod);g.translate(-143,-244)
if(blink>0){
 g.save();g.clip(eye);g.fillStyle='#241720';g.fillRect(46,209,24,20)
 g.translate(0,224*blink);g.scale(1,1-blink)
 g.drawImage(dragon,0,0,600,600);g.restore()
}
g.globalCompositeOperation='lighter'
glow(58,219,16*(1-blink)+.01,'#ff690766')
glow(67,254,12+34*flare,'#ff4902a8')
let mouth=g.getTransform().transformPoint(new DOMPoint(46,252))
g.restore();g.restore()

if(u!==undefined){
 mouth=g.getTransform().inverse().transformPoint(mouth)
g.save();g.globalCompositeOperation='lighter'
if(win){
 if(blast>.01){g.save();g.translate(mouth.x,mouth.y);g.rotate(.57);g.scale(blast,1);g.globalAlpha=.67*blast;let fire=g.createLinearGradient(0,0,-334,0);fire.addColorStop(0,"#fffac1");fire.addColorStop(.45,"#ff7419");fire.addColorStop(1,"#ff320000");for(let i=0;i<6;i++){let tip=-248-65*Math.sin(17*u+i*7);let z=(i-2.5)*16+10*Math.sin(24*u+i);g.beginPath();g.moveTo(0,-6);g.quadraticCurveTo(-154,z*.29-22,tip,z);g.quadraticCurveTo(-134,z*.24+22,0,6);g.fillStyle=fire;g.fill()}g.restore()} glow(mouth.x,mouth.y,1+blast*103,'#ff450d')
 for(let i=0;i<145;i++){
   let f=(u-1.56-R(i)*1.63)/.61
   if(f<=0||f>=1)continue
   let x=mouth.x-f*(180+R(i+11)*201),y=mouth.y-f*(129+R(i+104)*134)+39*f*f
   g.globalAlpha=(1-f)*.87
   glow(x,y,25+39*R(i+15),'#ff410b')
   oval(x,y,7+11*R(i+15),4+6*R(i+15),i%3?'#ff871e':'#ffed89')
 }
 for(let i=0;i<80;i++){
   let f=(u-1.13-2.47*R(i))/1.9
   if(f<=0||f>1)continue
   let x=200+R(i+66)*905+29*sin(7*f+i),y=620-f*(330+R(i+22)*225)
   g.globalAlpha=sin(PI*f);glow(x,y,23,'#ff761c');star(x,y,6+12*R(i))
 }
}else{
 glow(446,348,1+hit*194,'#ff6130')
}
let dust=u-(win?4.13:2.74)
if(dust>0&&dust<.81){
 let f=dust/.81
 g.globalAlpha=sin(PI*f)*.46
 for(let i=0;i<37;i++)glow(523+(R(i)-.5)*(287+242*f),615-f*R(i+53)*88,33,win?'#ed9758':'#bfa08d')
}
g.restore()

}
g.restore()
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
   if(!p.visible||now-p.last<((now-p.start<750||now-p.attack<800||now-p.guard<900||now-p.hit<620||(now>=p.result&&now-p.result<3200))?32:49)||!p.img.naturalWidth)continue
   try{
     if(!dragon){
       if(p.img.naturalWidth!==768||p.img.naturalHeight!==768)throw Error('Unexpected artwork dimensions')
       dragon=p.img
     }
     draw(p,now);p.last=now
     if(p.win&&!p.called&&now-p.result>=900){
       p.called=true;if(now-p.result<1250)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Infernodrake static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Infernodrake"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=720;canvas.height=512;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:135%;max-width:351px;height:auto;left:50%;top:40%'
 canvas.style.setProperty('transform','translate(-50%,-50%)'+(side===sides[0]?' scaleX(-1)':''),'important')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const now=performance.now()
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0,force:1,brace:0,fire:0}
 if(old&&!old.done&&now-old.attack<720){
   p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Infernodrake animation unavailable',e)}}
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
 osc.type='sawtooth'
 for(const [offset,freq] of [[0,51],[.21,75],[.44,69],[.71,79],[.98,58],[1.23,42]])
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
   if(!/guard|shield|firewall|fortify|brace|heal/i.test(title))return
   p.guard=performance.now();p.shield=/shield/i.test(title)
   p.fire=/firewall/i.test(title)?1:0
   p.brace=p.fire?.25:/shield/i.test(title)?.87:1
 }else{
   p.attack=performance.now()
   p.move=/obsidian eruption/i.test(title)?5:/inferno burst/i.test(title)?4:/breaker/i.test(title)?3:/spark|flame burst|inferno blast|inferno blast|elemental/i.test(title)?2:/slam/i.test(title)?1:0
 }
})
listen(window.scanbornReactions,'hit',(target,bar,side,delay)=>{
 const p=mount(target)
 if(!p||p.done)return
 p.hit=performance.now()+delay
 p.force=p.hit-p.guard<900?(p.fire?0:p.brace===.87?.095:.31):1
})
listen(window.scanbornReactions,'finish',(winner,loser)=>{
 for(const art of [winner,loser]){
   const p=mount(art?.parentElement)
   if(!p||p.art!==art)continue
   p.done=true;p.win=art===winner;p.result=performance.now()+650
 }
})
})()
