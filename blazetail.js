// Blazetail battle renderer. Pose coordinates use the original 560-unit artwork.
// One shared set of textures and scratch layers, separate timelines per participant.
(() => {
'use strict'
let wolf,g,a=document.createElement('canvas')
a.width=420;a.height=384
let h=a.getContext('2d'),im=h.createImageData(420,384),src
let {sin,cos,exp,PI}=Math, R=i=>Math.abs(sin(i*524.23)*7123)%1
function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function glow(x,y,r,col){let v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,col);v.addColorStop(1,'transparent');g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r)}
const specs=[
 [137,319,123,378,67,443,42,479,'M0 399 L111 340 L119 329 L131 326 L137 345 L148 337 L161 368 L166 397 L120 430 L97 503 H0Z'],
 [217,273,254,351,210,459,177,522,'M177 269 L230 239 L258 269 L247 300 Q266 353 288 330 Q292 342 281 356 L305 372 L265 390 L245 445 L245 534 H113 L127 459 L186 395 L214 364 L228 348 L209 327 L193 307Z'],
 [312,304,330,370,301,418,280,449,'M276 290 L305 284 L338 316 L317 336 L360 356 L359 391 L320 430 L311 464 L246 459 L251 401 L306 385 L300 374 L276 358 L289 330 L275 336 L254 328Z'],
 [352,279,416,355,457,435,464,476,'M329 261 L368 242 L395 287 L421 316 L429 318 L463 361 L510 463 L512 496 L420 496 L399 389 L372 358 L336 341 L323 310Z']
]
let parts
function initParts(){
 parts=specs.map((s,i)=>{
 let layer=document.createElement('canvas');layer.width=420;layer.height=384
 let k=layer.getContext('2d');k.drawImage(wolf,36,36,336,336)
 k.setTransform(0.6,0,0,0.6,36,36)
 let path=new Path2D(s[8])
 k.globalCompositeOperation='destination-in';k.fill(path)
 if(i===2){k.globalCompositeOperation='destination-over';k.fillStyle='#21192b'
 k.fill(new Path2D('M270 323L301 303L310 349L277 357L260 349Z'))}
 return {path,pixels:k.getImageData(0,0,420,384).data}
 })
}

// Rotate the shoulder, elbow and paw independently. Ease across the joints.
function limb(i,dx,dy,lift){
 const [x,y,j,k,f,l]=specs[i],C=Math.hypot(f-j,l-k)
 const pix=parts[i].pixels
 const x0=Math.max(0,Math.floor((Math.min(x,j,f)-56)*.6))
 const x1=Math.min(420,Math.ceil((Math.max(x,j,f)+175)*.6))
 let y0=Math.floor((y+16)*0.6)
 function uv(u,v){
 let a=u-x,b=v-y
 let rad=dx/100
 let side=i===3?-1:1
 let angle=-rad*.7
 v-=(dy+lift*[19,25,16,23][i]-(f-x)*sin(angle)-(l-y)*(cos(angle)-1))*smooth((v-y)/(l-y));b=v-y
 let upper=angle*smooth((b+7)/55)
 let U=x+cos(upper)*a+sin(upper)*b,V=y+cos(upper)*b-sin(upper)*a
 let ex=U-j,ey=V-k
 let along=((f-j)*ex+(l-k)*ey)/C
 let lower=side*lift*[.31,.39,.39,.41][i]*smooth((along+10)/49)
 U=j+cos(lower)*ex+sin(lower)*ey
 V=k+cos(lower)*ey-sin(lower)*ex
 let z=smooth((((f-j)*(U-f)+(l-k)*(V-l))/C+19)/33)
 let toe=(-upper-lower)*z
 ex=U-f;ey=V-l
 U=f+cos(toe)*ex+sin(toe)*ey
 V=l+cos(toe)*ey-sin(toe)*ex
 return [(U+60)*0.6,(V+60)*0.6]
 }
 let layer=parts[i].layer
 if(!layer){layer=parts[i].layer=document.createElement('canvas');layer.width=420;layer.height=384;parts[i].buf=layer.getContext('2d').createImageData(420,384)}
 let data=parts[i].buf.data;data.fill(0)
 let W=Math.ceil((x1-x0)/4)
 function row(v){return Array.from({length:W+1},(_,q)=>uv((x0+4*q)/0.6-60,v/0.6-60))}
 let prev=row(y0)
 for(let b=y0;b<364;b+=4){
 let next=row(b+4)
 for(let q=0;q<4;q++){
 let t=q/4,idx=((b+q)*420+x0)*4
 for(let w=0;w<W;w++){
 let u=prev[w][0]*(1-t)+next[w][0]*t,v=prev[w][1]*(1-t)+next[w][1]*t
 let du=(prev[w+1][0]*(1-t)+next[w+1][0]*t-u)/4,dv=(prev[w+1][1]*(1-t)+next[w+1][1]*t-v)/4
 for(let ii=0;ii<4;ii++,u+=du,v+=dv,idx+=4){
 let ix=u|0,iy=v|0,a=4*(iy*420+ix),b=a+1680
 if(ix<0||iy<0||ix>=419||iy>=383||!(pix[a+3]|pix[a+7]|pix[b+3]|pix[b+7]))continue
 let fx=u-ix,fy=v-iy
 for(let ch=0;ch<4;ch++,a++,b++)data[idx+ch]=(pix[a]*(1-fx)+pix[a+4]*fx)*(1-fy)+(pix[b]*(1-fx)+pix[b+4]*fx)*fy
 }
 }
 }
 prev=next
 }
 layer.getContext('2d').putImageData(parts[i].buf,0,0)
 return layer
}

function draw(state,now){
 g=state.ctx
 g.setTransform(.6,0,0,.6,0,0)
 g.clearRect(0,0,800,760)
 let t=(now-state.start)/1000
 const win=state.win===true
 const u=Math.max(0,(now-state.result)/1000*1.55)
 const q=(a,d)=>smooth((u-a)/d),b=(a,d)=>exp(-(((u-a)/d)**2))
if(!src){h.drawImage(wolf,36,36,336,336);src=h.getImageData(0,0,420,384).data}
let p=t*PI/5,breath=sin(4*p)+.21*sin(8*p),B=(n,d)=>exp(-(((t-n)/d)**2))
const howl=win?q(1.08,.79)-q(3.55,.94):0
const nod=.61*howl-(win?0:.21*q(2.29,1.46))
if(!win)breath*=1-.63*q(2.37,.92)
let blink=0
for(const k of [1.55,5.38,8.65])blink+=smooth((t%10-k)/.085)-smooth((t%10-k-.13)/.115)
blink=Math.max(blink,win?0:q(2.47,.46))
function uv(i,j){
 const x=i/0.6-60,y=j/0.6-60
 const ruff=smooth((x-111)/42)*smooth((215-x)/39)*smooth((y-240)/55)*smooth((390-y)/26)
 const ribs=smooth((x-201)/50)*smooth((342-x)/53)*smooth((y-196)/43)*smooth((314-y)/28)
 let u=x+3.2*breath*ruff,v=y+breath*(-4.8*ruff+5.2*ribs*(242-y)/34)
 let w=smooth((x-334)/93)*smooth((307-y)/62)+smooth((173-y)/46)*(1-smooth((x-334)/93))*smooth((x-250)/36)
 if(w>0){
 let tip=w*smooth((247-y)/140)
 u+=tip*(9*sin(7*p+.032*y)+4*sin(13*p+.071*y+.02*x))
 v+=tip*(11*cos(6*p+.024*x)+4*cos(12*p+.049*x))
 }
 let flame=smooth((x-114)/55)*smooth((398-x)/54)*smooth((214+.23*(x-160)-y)/53)*(1-w)
 u+=flame*7*sin(11*p+.046*x+.07*y)
 v+=flame*(6*cos(12*p+.062*x)+3*sin(17*p+.12*x))
 let r=nod*smooth((198-x)/81)*Math.max(smooth((337-y)/47),smooth((118-x)/30))
 let dx=x-151,dy=y-293
 u+=(cos(r)-1)*dx+sin(r)*dy;v+=(cos(r)-1)*dy-sin(r)*dx
 return [(u+60)*0.6,(v+60)*0.6]
}
let row=y=>Array.from({length:106},(_,i)=>uv(i*4,y)),prev=row(0),out=im.data
for(let y=0;y<384;y+=4){
 let next=row(y+4)
 for(let k=0;k<4;k++){
 let f=k/4,j=(y+k)*1680
 for(let i=0;i<105;i++){
 let x=prev[i][0]*(1-f)+next[i][0]*f,z=prev[i][1]*(1-f)+next[i][1]*f
 let dx=(prev[i+1][0]*(1-f)+next[i+1][0]*f-x)/4,dz=(prev[i+1][1]*(1-f)+next[i+1][1]*f-z)/4
 for(let l=0;l<4;l++,j+=4,x+=dx,z+=dz){
 let X=x|0,Y=z|0,m=4*(Y*420+X),n=m+1680
 if((howl>0&&j%1680<4*105&&Y>240&&Math.floor(j/1680)>212)||x<0||z<0||X>=419||Y>=383||!(src[m+3]|src[m+7]|src[n+3]|src[n+7])){out[j+3]=0;continue}
 let fx=x-X,fy=z-Y
 for(let q=0;q<4;q++,m++,n++)out[j+q]=(src[m]*(1-fx)+src[m+4]*fx)*(1-fy)+(src[n]*(1-fx)+src[n+4]*fx)*fy

 }
 }
 }
 prev=next
}
h.putImageData(im,0,0)
if(blink>0){
 h.save();h.translate(36,36);h.scale(0.6,0.6)
 h.translate(151,293);h.rotate(nod);h.translate(-151,-293);h.clip(new Path2D("M54 298 Q58 288 70 282 Q73 299 54 298Z"))
 h.fillStyle="#321b31";h.fillRect(51,279,25,23)
 h.translate(54,298);h.rotate(-.57);h.scale(1,1-blink);h.rotate(.57);h.translate(-54,-298)
 h.drawImage(wolf,0,0,560,560);h.restore()
}
if(!parts)initParts()
h.save();h.setTransform(0.6,0,0,0.6,36,36);h.globalCompositeOperation='destination-out'
for(let part of parts)h.fill(part.path)
h.restore()
// Hits resolve 340ms after the move effect starts. Pose changes never advance the turn.
const bell=(v,width)=>exp(-((v/width)**2))
const r=(now-state.attack)/1000,n=state.move,melee=n===0||n===1||n===3
const prep=bell(r-.17,.082),push=smooth((r-.18)/.16),back=smooth((r-.38)/.34)
const dash=push-back,air=sin(PI*push)+.63*sin(PI*back)
const charge=smooth((r-.025)/.19)-smooth((r-.36)/.33)
const hurt=(now-state.hit)/1000,guardTime=(now-state.guard)/1000
const guard=smooth(guardTime/.17)-smooth((guardTime-.51)/.31)
const recoil=state.force*(smooth(hurt/.1)-smooth((hurt-.17)/.39))
const kick=state.force*(smooth(hurt/.09)-smooth((hurt-.11)/.19))
const stance=guard*(state.shield?.42:state.fire?.55:1)
const loss=state.win===false
const sink=loss?q(2.28,.54):0,sag=loss?q(2.84,1.12):0
const impact=loss?b(.91,.09):0,thud=loss?b(2.82,.12):0
const stagger=loss?q(.9,.18)-q(1.15,.48):0
const lean=(melee?12:10)*prep-stance*9
const theta=(melee?[.12,-.14,0,-.09][n]*sin(PI*push)+.09*sin(PI*back):[0,0,.052,0,.086,.175][n]*charge)
 +.20*howl-.115*sink+.084*stagger-.025*thud+.105*kick-.034*stance
const dip=11*prep+15*stance+7*bell(r-.41,.048)+7*bell(r-.67,.04)
const drop=dip-31*kick+30*sink+6*sag+6*thud-27*stagger-28*howl
const X=400+lean-[92,104,-16,95,-12,0][n]*dash+43*recoil+48*stagger-16*howl-14*sag
const Y=610+drop-(melee?[48,86,0,61][n]*air:0)
// A short diagonal trot when entering the arena. Actions take priority.
const entry=state.done?0:smooth(t/.15)*(1-smooth((t-.53)/.21))*(1-smooth(Math.max(r,hurt,guardTime)/.09))
const trot=entry*6*sin(PI*t*1.5)**2
const active=entry>0||r<.74||hurt<.65||guardTime<.85||u>0
const legs=specs.map((s,i)=>{
 if(!active&&parts[i].rest)return parts[i].rest
 const lag=[0,.084,.042,.115][i],front=i<2
 const step=bell(r-.21-lag*.4,.06),reach=bell(r-.29-lag*.29,.061),ret=bell(r-.54-lag*.4,.09)
 let lift=melee?.62*step+reach*[.92,.53,0,.78][n]*(i===0?1:.68)+.73*ret:
 [.6,.15,.34,.15][i]*step+[.15,.45,.12,.39][i]*ret
 if(!front&&melee)lift=.44*reach+.69*ret
 if(n===3&&i===1)lift+=.35*bell(r-.34,.035)
 if(n===5&&front)lift+=charge*(i===0?.73:.51)
 let dx=melee?(front?17*step-(i===0?14:22)*reach+19*ret:18*sin(PI*push)-16*ret):(front?-10:8)*charge
 lift+=state.force*(.78*bell(hurt-.11-lag,.084)+.64*bell(hurt-.32-lag,.083))
 lift+=.54*(bell(guardTime-.11-lag,.052)+bell(guardTime-.64-lag,.064))
 dx+=stance*[-14,-8,9,17][i]+recoil*[-9,-15,18,9][i]+lean*.7
 if(win){
   lift+=.74*b(1.25+lag,.17)+.48*b(4.23+lag,.16)+(front?(i===0?.86:.52)*howl:0)
   dx+=[-14,-4,10,15][i]*howl
 }else if(loss){
   lift+=.76*b(1.09+lag,.17)+.47*b(1.74+lag,.21)+(front?(i===0?1.07:1.31)*q(2.27+lag,.45):.32*sag)
   dx+=[-12,-18,11,20][i]*stagger+[-12,-14,7,11][i]*sink
 }
 if(entry){
   const f=(t*1.5+[0,.5,.5,0][i])%1
   dx+=entry*20*(f<.5?4*f-1:1-2*smooth((f-.5)*2))
   lift+=entry*(f<.5?0:sin(PI*(f-.5)*2)**2)
 }
 lift=Math.min(1.35,lift)
 let dy=-lift*[19,25,16,23][i]-dip+trot
 if(u>0)dy-=front?(i===0?21:32)*sink:(drop+theta*(s[6]-280))*(1-stagger)
 else if(!(front&&n===5&&charge))dy-=theta*(s[6]-280)*(1-air)*(1-kick)
 const img=limb(i,dx,dy,lift)
 if(!active){
   const rest=document.createElement('canvas');rest.width=420;rest.height=384
   rest.getContext('2d').drawImage(img,0,0);parts[i].rest=rest
 }
 return img
})
g.save()
g.translate(X,Y-trot);g.rotate(theta);g.translate(-280,-510)
if(howl>0){g.fillStyle='#20182c';g.fill(new Path2D('M120 306Q154 279 162 301L138 352L115 362Z'))}
g.globalAlpha=1-.22*sag
for(const img of [legs[2],legs[0],a,legs[3],legs[1]])g.drawImage(img,-60,-60,700,640)
g.translate(151,293);g.rotate(nod);g.translate(-151,-293)
let mouth=g.getTransform().transformPoint(new DOMPoint(49,322))
g.restore()
g.save()
g.globalCompositeOperation='lighter'
const shine=impact+state.force*bell(hurt-.04,.056)
if(shine>.01)glow(X-162,384,142*shine,'#ffbf70')
if(!melee&&charge>.01)glow(mouth.x/.6,mouth.y/.6,76*charge,n===5?'#cd86ff':'#ff6818')
if(guard>0){
 g.globalAlpha=guard
 if(state.shield){
   g.strokeStyle='#83f4ff';g.lineWidth=6
   g.beginPath();g.ellipse(400,374,314*guard,281*guard,0,0,2*PI);g.stroke()
 }else if(state.fire){
   for(let i=0;i<7;i++){
     let x=53+i*12,y=245+47*sin(i+19*t)
     glow(x,453,103,'#ff4517')
     g.fillStyle=i%2?'#ff7821':'#cf3518';g.beginPath();g.moveTo(x-14,577);g.quadraticCurveTo(x-34,394,x+18,y);g.lineTo(x+11,577);g.fill()
   }
 }else{
   g.strokeStyle='#ffb763';g.lineWidth=8;g.beginPath();g.ellipse(165,404,89,154,0,1.84,4.44);g.stroke()
 }
}
if(win&&u<5.6){
 g.globalAlpha=howl
 g.fillStyle='#ffe3ae';g.beginPath();g.arc(159,156,59,.5,4.5);g.arc(182,136,52,4.07,1.02,true);g.fill()
 for(let i=0;i<4;i++){
   let f=(u-1.77-i*.26)/.83;if(f<0||f>1)continue
   g.globalAlpha=sin(f*PI);g.strokeStyle=i%2?'#d7a9ff':'#ffdb82';g.lineWidth=7
   g.beginPath();g.arc(mouth.x/.6,mouth.y/.6,30+f*161,3.18,4.62);g.stroke()
 }
 for(let j=0;j<32;j++){
   let f=(u-1.12-2.5*R(j))/1.96;if(f<0||f>1)continue
   let x=77+R(j+72)*640+31*sin(f*6+j),y=607-f*(318+180*R(j+19))
   g.globalAlpha=sin(PI*f);glow(x,y,32,'#ff8820');g.fillStyle='#ffedaa';g.fillRect(x-4,y-13,8,26);g.fillRect(x-12,y-4,24,8)
 }
}
if(loss&&u>2.77&&u<3.58){
 for(let j=0;j<18;j++){
   let f=(u-2.77-.09*R(j))/.71;if(f<=0||f>=1)continue
   g.globalAlpha=.55*sin(PI*f);glow(245+(R(j+8)-.5)*(220+230*f),609-74*R(j+42)*f,45,'#bb9f91')
 }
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
   if(!p.visible||now-p.last<((now-p.start<750||now-p.attack<740||now-p.guard<900||now-p.hit<620||(now>=p.result&&now-p.result<3200))?32:49)||!p.img.naturalWidth)continue
   try{
     if(!wolf){
       if(p.img.naturalWidth!==768||p.img.naturalHeight!==768)throw Error('Unexpected artwork dimensions')
       wolf=p.img
     }
     draw(p,now);p.last=now
     if(p.win&&!p.called&&now-p.result>=1030){
       p.called=true;if(now-p.result<1250)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Blazetail static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Blazetail"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=480;canvas.height=456;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:115%;max-width:299px;height:auto;left:50%;top:48%'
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Blazetail animation unavailable',e)}}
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
 for(const [offset,freq] of [[0,242],[.21,364],[.44,523],[.71,496],[.98,320],[1.23,265]])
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
   p.move=/midnight howl/i.test(title)?5:/inferno burst/i.test(title)?4:/breaker/i.test(title)?3:/spark|flame burst|inferno blast|elemental/i.test(title)?2:/slam/i.test(title)?1:0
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
