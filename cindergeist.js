// Cindergeist. Hinged jaw, pulsing eyes and independently fading flame tips.
;(()=>{
'use strict'
let g,head,jaw,rig,rg
const zoom=1.32
const pi=Math.PI,tau=pi*2,{sin,cos,atan2,hypot}=Math
const gold='#ffde95',blue='#b4aaff',white='#efffff',green='#c1ff27',ink='#151423'
const names=['Idle','Soot Swipe','Surge Slam','Smoke Puff','Rift Breaker','Spectral Flicker','Phantom Pursuit','Ghost Lantern','Hit','Guard','Guarded hit','Shield','Victory','Defeat']
function at(x,y,r,f,s=1,h=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,h);f();g.restore()}
function glow(x,y,r,col,a=1){if(r<=0)return;g.save();g.globalAlpha*=a;g.globalCompositeOperation='lighter';let k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,col);k.addColorStop(1,col+'00');g.fillStyle=k;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
function line(d,col,w=2){g.strokeStyle=col;g.lineWidth=w;g.stroke(new Path2D(d))}
function ring(x,y,r,col,w=2,h=1){g.beginPath();g.ellipse(x,y,r,r*h,0,0,tau);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function star(x,y,r,col=gold,a=0){at(x,y,a,()=>{let d=new Path2D('M0 -1Q.1 -.1 .68 0Q.1 .1 0 1Q-.1 .1 -.68 0Q-.1 -.1 0 -1');g.fillStyle=col;g.fill(d);g.scale(.56,.62);g.fillStyle='white';g.fill(d)},r)}
function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function burst(x,y,z,col,sz=1){
 if(z<0||z>=1)return
 g.save();g.globalAlpha=(1-z)**1.5
 at(x,y,0,()=>{
 glow(0,0,162,col);ring(0,0,107*Math.sqrt(z),col,4);star(0,0,123*(1-z),white,z)
 for(let j=0;j<24;j++)at(0,0,2.4*j,()=>{let d=(79+4*j)*Math.sqrt(z);line('M'+d+' 0h'+(6+25*(1-z)),j%2?col:white,2+j%3)})
 },sz);g.restore()
}
function fill(d,col){g.fillStyle=col;g.fill(new Path2D(d))}
function disc(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function fade(a,f){if(a<=0)return;g.save();g.globalAlpha*=Math.min(a,1);f();g.restore()}
function thread(d,w=4,col=violet){
 line(d,col+'37',w*4.4);line(d,col+'b4',w*2.1);line(d,'#ffdf93',w*.63)
}
function orbit(x,y,r,phase,h=.34){
 at(x,y,phase,()=>{ring(0,0,r,'#cc98ffac',1.7,h)
 for(let i=0;i<4;i++){let a=phase*3+i*pi/2;star(r*cos(a),r*h*sin(a),i%2?5:10,i%2?pink:ice,-phase)}})
}
const violet='#9e41ff',fire='#ff5417',amethyst='#974ada',night='#1a0d29',ember='#ffab29',pink='#e169ff',ice=fire
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function prepare(src){
head=canvas(768,768);const b0=head.getContext('2d')
b0.drawImage(src,0,0)
// Rotate the lower jaw and flame together beneath the fixed skull.
jaw=canvas(148,144);const jb=jaw.getContext('2d')
let d=new Path2D('M89 472L101 450L122 463L134 438L153 449Q158 408 211 422L214 473L179 501L146 539L95 525Z')
jb.translate(-85,-403);jb.clip(d);jb.drawImage(src,0,0)
b0.save();b0.clip(d);b0.clearRect(0,0,768,768);b0.restore()
rig=canvas(768,768);rg=rig.getContext('2d')
}
const tips=[[700,145,139],[739,306,115],[651,503,103],[584,606,107],[340,710,122],[222,573,65],[568,47,89]]
function lick(x,y,h,w,a,z,col=fire){
 at(x,y,a,()=>{
 let m=.16*sin(z),b=.23*cos(z*4/3)
 let f='M0 0Q-1 .04 -.43 -.54Q-.31 -.29 -.25 -.45Q-.43 -.84 '+m+' -1Q'+b+' -.65 .35 -.4Q.73 .04 0 0Z'
 fill(f,col);g.scale(.62,.72);fill(f,col===fire?ember:violet);g.scale(.51,.66);fill(f,col===fire?'#fff390':pink)
 },w,h)
}
function ghost(x,y,r,a){
 at(x,y,a,()=>{
 glow(0,0,2.45*r,violet,.65)
 for(let j=0;j<5;j++)at(0,0,j*tau/5,()=>fill('M0 0Q-1.8 -.46 -.82 -1.47Q-.92 -.81 -.23 -.86Q.4 -.7 0 0',j%2?fire:night),r)
 disc(0,0,r,night);ring(0,0,r,fire,2)
 at(0,0,-a,()=>{fill('M-7 -2L-1 1Q-5 5 -7 -2M7 -2L1 1Q5 5 7 -2',gold);glow(0,0,16,fire,.71)},r/10)
 })
}
function wisp(x,y,r,t){
 for(let j=0;j<7;j++)at(x,y,t*.71+j*2.4,()=>{
 disc(r*.48,0,r*.61,j%2?'#321534':'#21102b')
 disc(r*.55,0,r*.44,'#160e22')
 },1)
 glow(x,y,r,fire,.59);lick(x,y+r*.35,r*1.32,r*.72,.27,t*11)
}
const strikes=[[],[1.08,1.32,1.56],[1.48],[1.26],[1.44],[1.03,1.38,1.73],[1.2,1.44,1.68],[1.47,1.83]]
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()))
 return index<0?0:index
}

// Place the first contact on the battle damage cue. Keep subsequent hits cosmetic.
function clock(n,ms){
 const first=strikes[n][0]
 return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440
}


// Target coordinates stay fixed while the launch point follows arena spacing.
if(window.scanbornMoves)window.scanbornMoves.cindergeist=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source)
 if(!p?.width||!rig||!p.visible)return false
 const unit=p.width*zoom/900/scale
 const n=moveIndex(title)+1,t=clock(n,780*progress)
 g=ctx;g.save()
 try{
   g.scale(dx<0?-unit:unit,unit)
   g.translate(-191,-331)
   render(n,t,(performance.now()-p.start)/1000,191+Math.abs(dx)/unit,331+dy/unit+252,true)
 }finally{g.restore()}
 return true
}
function render(n,t,T,X,Y,overlay){
const k=(T%8)*pi/4,q=(a,b)=>smooth((t-a)/(b-a)),P=(a,b,d,e)=>q(a,b)-q(d,e),G=(v,d)=>Math.exp(-(((t-v)/d)**2))
const attack=n>0&&n<8,guard=n>=9&&n<=11,hit=n===8||n===10
const visits=strikes[n]||[]
let impact=visits.reduce((a,v)=>a+G(v,.073),0),charge=attack?P(.04,.64,visits.at(-1),2.34):0
let protect=guard?P(.08,.62,1.72,2.44):0,recoil=hit?P(.76,.89,.93,1.44)*(guard?.24:1):0
let rise=n===12?P(.1,1.14,2.42,3.72):0,dead=n===13?q(.34,2.14):0,rest=1-dead,b=sin(3*k)*rest

const S=.644,tx=191,ty=331
g.lineCap='round';g.lineJoin='round'
let ax=X+42*recoil-17*charge+7*sin(k*2)*rest,ay=Y-252+10*sin(2*k)*rest-27*rise+30*dead
let power=charge+.9*rise+.65*protect
let flutter=(.46+.27*sin(5*k)+.14*sin(17*k+.74)+.09*sin(29*k)+.04*cos(43*k))*rest
let light=Math.min(1,(.53+.31*cos(3*k)+.1*sin(15*k)+.06*cos(31*k)+power*.52)*rest)
let open=Math.min(1,Math.max(0,.46+.38*sin(k*3+.56)+.16*cos(k*5)+.8*charge+.54*rise-.33*protect))*rest
let angle=.81*(1-open)
let tilt=.029*cos(2*k)*rest+.065*charge-.11*impact+.14*rise-.29*dead-.08*protect
let mx=ax+S*(-258*cos(tilt)-74*sin(tilt)),my=ay+S*(-258*sin(tilt)+74*cos(tilt))
 
if(!overlay){
// Isolate compositing of the transparent tips from the sky and effects.
rg.clearRect(0,0,768,768);rg.fillStyle="#2a101e";rg.fill(new Path2D("M120 437L191 406L203 456L146 451Z"))
rg.save();rg.translate(199,423);rg.rotate(angle);rg.drawImage(jaw,85-199,403-423);rg.restore()
rg.drawImage(head,0,0)
rg.save();rg.globalCompositeOperation='source-atop'
for(let [i,[x,y,r]] of tips.entries()){
 let l=rg.createRadialGradient(x,y,0,x,y,r)
 l.addColorStop(0,'#ff802d');l.addColorStop(1,'#ff671900')
 rg.globalAlpha=(.12+.1*sin(8*k+i*2)+flutter*.12)*rest;rg.fillStyle=l;rg.fillRect(x-r,y-r,2*r,2*r)
}
if(dead){rg.globalAlpha=dead*.63;rg.fillStyle='#211633';rg.fillRect(0,0,768,768)}
rg.restore()
rg.save();rg.globalCompositeOperation='destination-out'
for(let [i,[x,y,r]] of tips.entries()){
 let l=rg.createRadialGradient(x,y,0,x,y,r)
 l.addColorStop(0,'black');l.addColorStop(.37,'#000000bb');l.addColorStop(1,'#00000000')
 rg.globalAlpha=.21+(.11*sin(4*k+2*i)+.068*cos(9*k+i))*rest+dead*.56
 rg.fillStyle=l;rg.fillRect(x-r,y-r,2*r,2*r)
}
rg.restore()
at(ax,ay,tilt,()=>{
 g.translate(-384,-384)
 g.drawImage(rig,0,0)
 for(let [x,y,r] of [[142,391,47],[68,405,18]]){
 let eye=x===142?'M116 397L176 344Q200 393 162 409Q132 421 116 397':'M55 385L79 401Q75 437 61 412Z'
 fade(1-light,()=>fill(eye,'#381020dc'))
 glow(x,y,r*1.48,fire,light*.82)
 glow(x,y,r*.85,gold,light**3*.76)
 }
 glow(142,452,47,fire,open*flutter*.94)
 fade(rest,()=>{
 for(let [i,[x,y,h,w,a]] of [[102,274,117,35,.33],[211,183,76,24,.84],[316,160,96,31,.81],[416,91,78,29,1.1],[320,655,66,22,1.06],[505,315,56,15,1.11],[514,495,44,14,1.78]].entries()){
 let z=k*12+2*i,scale=.71+.17*sin(z)+.17*flutter+.1*cos(2*z)
 fade(.34+.35*flutter,()=>lick(x,y,h*scale,w,a+.14*sin(7*k+i),z))
 glow(x,y,h*.85,fire,.29*flutter+.18*power)
 }
 for(let j=0;j<17;j++){
 let u=((T%8)*(j%2+1)/8*4+j*.414)%1
 let x=144+(j*157)%492+u*92,y=(j%3?136:557)-u*115
 fade(sin(pi*u)*.85,()=>{glow(x,y,11,fire);disc(x,y,1.7,ember)})
 }
 })
},S)
}
function gate(x,y,z){
 fade(z,()=>at(x,y,0,()=>{
 glow(0,0,194,violet,.53);disc(0,0,145,'#160e25c9')
 for(let i=0;i<8;i++)at(0,0,i*pi/4+t*1.7,()=>{
 fill('M0 -142Q-101 -92 -62 -41Q-72 -83 0 -142',i%2?'#7131a6':'#c8352e')
 lick(0,-126,63+12*sin(i+11*t),23,1.47,11*t+i)
 })
 ring(0,0,145,fire,4);ring(0,0,101,pink,2)
 ghost(0,0,55,-t*3)
 },.49,1))
}
if(overlay){

 fade(P(.01,.42,.71,1.16),()=>{
 for(let j=0;j<13;j++){
 let a=j*2.4+t*4,r=109*(1-q(.08,.82))+15
 let x=mx+cos(a)*r,y=my+sin(a)*r
 glow(x,y,25,j%2?violet:fire,.81);disc(x,y,3,j%2?pink:gold)
 }
 glow(mx,my,62,fire,.85);glow(mx,my,24,gold)
 })
 if(n===1){
 for(let [i,v] of visits.entries()){
 let u=q(v-.46,v+.19)
 fade(P(v-.48,v-.25,v,v+.34),()=>at(mx-(mx-100)*u,my+(334-my)*u,(i-1)*.57,()=>{
 let d='M62 -131Q-166 -11 54 123Q-62 -11 62 -131'
 glow(-7,0,117,violet,.7);fill(d,night);line(d,violet,3)
 thread('M62 -131Q-166 -11 54 123',5,fire)
 for(let j=0;j<9;j++){let y=j*25-105;lick(y*y*.005-48,y,31+12*sin(j+13*t),11,1.3,j+t*14)}
 }))
 }}
 if(n===2){
 let u=q(.46,1.48),x=mx+(191-mx)*u,y=my+(331-my)*u-216*sin(pi*u)
 fade(P(.32,.53,1.52,1.79),()=>{
 for(let j=9;j>=1;j--){let a=q(.46+.019*j,1.48+.019*j);wisp(mx+(191-mx)*a,my+(331-my)*a-216*sin(pi*a),44-4*j,t*3+j)}
 ghost(x,y,28+u*29,t*5)
 })
 fade(P(1.45,1.58,1.77,2.23),()=>{
 ring(191,413,162*q(1.44,2.11),ember,4,.24)
 for(let j=-4;j<=4;j++)lick(191+j*32,410,138-17*Math.abs(j)+15*sin(j+t*11),34,j*.15,t*14+j,j%2?night:fire)
 })
 }
 if(n===3){
 for(let j=0;j<23;j++){
 let u=q(.43+.021*j,1.15+.024*j),r=(19+43*u)*(1+j%4*.13)
 let x=mx+(185-mx)*u+u*61*sin(j*4.14),y=my+(335-my)*u+u*69*sin(j*8+t)
 fade(P(.4+j*.021,.65+j*.021,1.67+j*.013,2.23+j*.012),()=>wisp(x,y,r,t+j))
 }
 fade(P(1.06,1.32,1.64,2.07),()=>{for(let j of [-1,1])at(191+j*34,318,j*-.46,()=>{glow(0,0,56,fire);fill('M-24 0Q-1 25 24 0L0 -5Z',gold)})})
 }
 if(n===4){
 fade(P(.48,1.16,1.76,2.2),()=>at(191,331,.36,()=>{
 let h=q(.51,1.26)*177,w=P(.89,1.52,1.69,2.22)*73
 glow(0,0,195,violet,.83)
 for(let j of [-1,1])at(0,0,0,()=>{
 let d='M0 '+(-h)+'L'+w+' -46L'+w*.6+' -38L'+w*1.12+' 32L0 '+h
 thread(d,6,j===1?fire:violet);fill(d+'Z',night)
 },j,1)
 lick(0,92,w*2.63,66,.05,t*15);ghost(0,-13,w*.49+.01,t*3)
 }))
 }
 if(n===5||n===6){
 for(let [j,v] of visits.entries()){
 let y0=331+(j-1)*138,dir=j%2?1:-1
 fade(P(v-.51,v-.27,v+.01,v+.33),()=>{
 if(n===5){
 let u=q(v-.23,v+.09)
 let x=191+dir*(117-175*u),y=y0+(331-y0)*u
 for(let i=0;i<5;i++)glow(x+dir*i*15,y-(331-y0)*.09*i,39,i%2?fire:violet,.51)
 ghost(x,y,36,t*7)
 }else{
 for(let i=9;i>=0;i--){
 let u=q(v-.73+.015*i,v+.015*i),x=mx+(191-mx)*u,y=my+(331-my)*u+sin(pi*u)*(j-1)*132
 if(i)wisp(x,y,28-2.5*i,i+t)
 else ghost(x,y,34,t*5+j)
 }
 }
 })
 }}
 if(n===7){
 let u=q(.49,1.47),x=mx+(191-mx)*u,y=my+(331-my)*u-153*sin(pi*u)
 fade(P(.25,.53,1.93,2.31),()=>at(x,y,.23*sin(t*7),()=>{
 glow(0,0,160,violet,.87)
 orbit(0,0,98,t*2);orbit(0,0,105,-t*2)
 let d='M-37 -58H37L57 -22L38 54H-38L-57 -22Z'
 fill(d,night);line(d,fire,4);glow(0,0,71,fire,.83)
 lick(0,38,97+9*sin(t*16),54,.12,t*13)
 line('M-37 -59L-14 -73H14L37 -59M-36 55H36M-20 -56L-31 -21L-18 53M20 -56L31 -21L18 53',ink,8)
 ring(0,-84,13,ember,4)
 for(let j of [-1,1])at(j*11,4,-j*.32,()=>fill('M-9 -2H9Q0 12 -9 -2',ink))
 }))
 for(let j=0;j<22;j++){
 let a=(t-1.46-.018*j)/.85
 if(a>0&&a<1){
 let x=191+(mx-191)*a,y=331+(my-331)*a+sin(pi*a)*(105+52*sin(j*2.4))
 glow(x,y,27,j%2?fire:violet,.86);disc(x,y,4,j%2?gold:pink)
 }}
 fade(P(2.01,2.31,2.5,2.79),()=>{glow(mx,my,89,fire,.85);ring(mx,my,86*(1-q(2,2.73)),pink,3)})
 }
 for(let v of visits){
 let z=(t-v)/.51
 burst(tx,ty,z,fire,visits.length===1?.92:.53)
 if(z>0&&z<1)fade(1-z,()=>{for(let j=0;j<16;j++)at(191,331,j*2.4,()=>{
 let r=(61+j*6)*Math.sqrt(z)
 lick(0,-r,22+j,13,.1,t*12+j,j%2?night:fire)
 })})
 }
}
if(guard)gate(186+recoil*16,340,protect)
if(hit)burst(n===8?302:111,340,(t-.78)/.46,n===8?fire:violet,.8)
fade(rise,()=>{
 for(let j=0;j<21;j++){
 let u=(t*.59+.28*j)%1
 fade(sin(pi*u),()=>lick(236+(157*j)%533,570-u*402,28+j,18,.27,t*14+j,j%3?fire:night))
 }
 for(let j=0;j<3;j++){let a=t*2.6+j*tau/3;ghost(ax+269*cos(a),ay+99*sin(a),23,a)}
 glow(mx,my,67,fire,.81)
})
if(n===13)for(let j=0;j<40;j++){
 let u=(t-.21-j*.038)/1.67
 if(u>0&&u<1)fade(sin(pi*u),()=>{let x=ax+sin(j*4.56)*236+94*u,y=ay+93*cos(j*8)-183*u;disc(x,y,4*(1-u)+1,night);glow(x,y,13,fire,.78)})
}
}
function paintActor(p,now){
 g=p.ctx
 if(!rig)prepare(p.img)
 let n=0,t=0,T=(now-p.start)/1000
 const last=Math.max(p.attack,p.guard,p.hit<=now?p.hit:-Infinity),age=now-last
 if(now>=p.result){
   n=p.win?12:13;t=(now-p.result)*.00165
 }else if(last===p.hit&&age<600){
   n=p.protectedHit?(p.shield?11:10):8;t=.78+age*.003
 }else if(last===p.guard&&age<900){
   n=p.shield?11:9;t=age*.00285
 }else if(last===p.attack&&age<780){
   n=p.move+1;t=clock(n,age)
 }
 if(!p.width||now-p.measured>500){
   const r=p.art.getBoundingClientRect()
   p.width=Math.min(r.width*1.22,r.height*1.36)
   p.measured=now
   p.canvas.style.width=p.width*1152/900+'px'
   p.canvas.style.height=p.width+'px'
 }

 g.clearRect(0,0,1152,900)
 g.save()
 try{
   g.translate(576,450)
   g.scale(zoom,zoom)
   g.translate(-490,-339)
   render(n,t,T,490,591,false)
 }finally{g.restore()}
 if(n===13&&t>=3.4)p.settled=true
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const players=new Map()
const sides=['player','enemy'].map(s=>document.getElementById(s+'BattleMonster'))
let raf=0
function wake(){
 if(!raf&&!document.hidden&&!reduce.matches&&[...players.values()].some(p=>p.visible&&!p.settled))raf=requestAnimationFrame(frame)
}
const viewport=new IntersectionObserver(entries=>{
 for(const e of entries){
   const p=players.get(e.target.parentElement)
   if(p?.art===e.target){p.visible=e.isIntersecting;if(p.visible){p.settled=false;p.width=0}}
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
   if(p.settled||!p.visible||now-p.last<((now-p.start<750||now-p.attack<800||now-p.guard<900||now-p.hit<620||(now>=p.result&&now-p.result<3600))?32:49)||!p.img.naturalWidth)continue
   try{

     paintActor(p,now);p.last=now
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Cindergeist static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Cindergeist"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=1152;canvas.height=900;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:auto;max-width:none;height:135%;left:50%;top:50%'
 canvas.style.setProperty('transform','translate(-50%,-50%)'+(side===sides[0]?' scaleX(-1)':''),'important')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const now=performance.now()
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0}
 if(old&&!old.done){
   for(const k of ["hit","guard","shield","pending","protectedHit"])p[k]=old[k]
   p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Cindergeist animation unavailable',e)}}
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

 }else{
   p.attack=performance.now()
   p.move=moveIndex(title)??0
 }
})
listen(window.scanbornReactions,'hit',(target,bar,side,delay)=>{
 const p=mount(target)
 if(!p||p.done)return
 p.hit=performance.now()+(delay||0)
 p.protectedHit=!!p.pending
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

