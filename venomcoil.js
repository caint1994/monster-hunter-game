// Venomcoil. Static coil layers, jointed neck, jaw and rattle.
;(()=>{
'use strict'
let g,base,front,root,neck,head,rattle,stalk
const zoom=1.15
const pi=Math.PI,tau=pi*2,{sin,cos,atan2,hypot}=Math
const gold='#ffce58',blue='#b599ff',white='#efffff',green='#c1ff27',ink='#151423'
const names=['Idle','Coil Strike','Surge Slam','Venom Spray','Rift Breaker','Venom Deluge','Toxic Disruption','Viper Spiral','Hit','Guard','Guarded hit','Shield','Victory','Defeat']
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
const pink='#ff458f',plum='#620b44',violet='#df72ff',lemon='#f5ef25'
function prepare(image){
function part(x,y,w,h,d){
 let a=document.createElement('canvas');a.width=w;a.height=h;let b=a.getContext('2d');b.translate(-x,-y);b.clip(new Path2D(d));b.drawImage(image,0,0);return ()=>g.drawImage(a,x,y)
}
base=part(35,380,625,299,'M38 571L45 404L229 417Q177 504 227 558L365 538Q327 484 357 415L402 383H646V585L599 653L86 662Z')
front=part(35,455,717,287,'M40 560Q58 491 131 457Q114 509 161 531Q203 578 381 573Q605 575 656 455L744 464L753 738H35Z')
root=part(297,450,290,129,'M343 489Q434 556 547 488L572 451L588 516L521 548L450 568L332 578L300 535Z')
neck=part(192,81,280,501,'M279 238L321 157L308 93L401 83L469 137L472 298L358 402Q305 490 372 523L333 574L226 562L201 537L196 457L272 357L324 322L346 271Q341 223 302 233Z')
head=part(71,84,271,211,'M80 237L115 140L239 85H321L273 150L336 158L279 249L222 236L177 246L151 248L154 289L112 288L94 271Z')
rattle=part(555,86,138,259,'M556 255L560 91H691V300L673 320Q653 295 622 316L617 341L581 337Z')
stalk=part(603,296,150,224,'M610 324Q633 288 663 309L742 427L747 492L664 518L627 478Q685 413 610 324Z')
}
function pivot(x,y,a,f){at(x,y,a,()=>{g.translate(-x,-y);f()})}
function panel(d,c,w=2.5){fill(d,c);line(d,'#1e0d23',w)}
function turn(x,y,u,v,r){return [u+(x-u)*cos(r)-(y-v)*sin(r),v+(x-u)*sin(r)+(y-v)*cos(r)]}
function dose(x,y,r,c){
 glow(x,y,r*2.9,c,.65)
 disc(x,y,r,c);disc(x-r*.29,y-r*.35,r*.33,white)
}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()))
 return index<0?0:index
}

// Place the first contact on the battle damage cue. Keep subsequent hits cosmetic.
const strikes=[[],[1.19],[1.39],[1.09,1.32,1.55],[1.23],[1.22,1.46,1.7],[1.37],[1.59]]
function clock(n,ms){
 const first=strikes[n][0]
 return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440
}

// Draw impact effects in target space, independent of the actor's position.
if(window.scanbornMoves)window.scanbornMoves.venomcoil=function(ctx,title,progress,dx,dy,source,scale){
 const n=moveIndex(title)+1,t=clock(n,progress*780),visits=strikes[n],ranged=[3,5,6,7].includes(n),T=t
 const q=(a,b)=>smooth((t-a)/(b-a)),P=(a,b,d,e)=>q(a,b)-q(d,e)
 const tx=164,ty=332
 g=ctx;g.save()
 try{
 g.scale(dx<0?-.38:.38,.38)
 g.translate(-tx,-ty)
 // Launch ranged moves from the fangs without advancing the actor.
 const muzzle=players.get(source)?.muzzle||[0,0]
 const sx=tx+(Math.abs(dx)+muzzle[0]/scale)/.38,sy=ty+(dy+muzzle[1]/scale)/.38
if(ranged){
 let charge=P(.17,.62,.84,1.08)
 glow(sx,sy,63,ranged?green:pink,charge*.67)
 if(ranged){
 g.save();g.globalAlpha=charge
 for(let i=0;i<9;i++){let d=i*tau/9+t*6,r=12+42*(1-charge);star(sx+r*cos(d),sy+r*sin(d),7,i%2?green:violet)}
 g.restore()
 }
 if(n===3){
 for(let i=0;i<27;i++){
 let z=(t-.62-i*.022)/.52
 if(z<0||z>1)continue
 let x=sx+(160-sx)*z,y=sy+(333-sy)*z+z*(73*sin(i*3.5))-30*sin(pi*z)
 g.save();g.globalAlpha=Math.min(1,5*z,8*(1-z));line('M'+x+' '+y+'l34 -5',i%2?'#e365ff99':'#ccff3099',4)
 dose(x,y,4+i%6,i%3?green:violet);g.restore()
 }
 }
 if(n===5){
 let z=q(.61,1)
 if(t>.61&&t<1.11)for(let i=0;i<9;i++){let p=Math.max(0,z-i*.027);dose(sx+(157-sx)*p,sy+(155-sy)*p-124*sin(pi*p),19-i*2,green)}
 let a=P(.91,1.14,1.72,2.02)
 g.save();g.globalAlpha=a
 for(let i=0;i<10;i++){let x=156+86*cos(i*2.4),y=150+15*sin(i*2.4+t*9);glow(x,y,62,violet,.75);disc(x,y,24,'#7e2c92');ring(x,y,24,'#f59bff44')}
 for(let i=0;i<24;i++){let p=(t-1-i*.033)/.27;if(p<=0||p>=1)continue
 let x=156+86*sin(i*5),y=157+p*248
 line('M'+x+' '+y+'l0 -41',green,4);dose(x,y,7,green)}
 g.restore()
 }
 if(n===6){
 let u=q(.69,1.37),x=sx+(tx-sx)*u,y=sy+(ty-sy)*u
 g.save();g.globalAlpha=P(.55,.76,1.36,1.49)
 for(let i=0;i<3;i++)at(x,y,i*tau/3+t*9,()=>{fill('M0 -10Q-59 -24 -6 -71Q-20 -38 5 -28Z',i===1?green:violet)})
 dose(x,y,18,violet);g.restore()
 }
 if(n===7){
 let p=q(.7,1.59)
 g.save();g.globalAlpha=P(.63,.87,1.57,1.91)
 for(let side of [-1,1]){
 let d=''
 for(let i=0;i<=45;i++){
 let u=Math.max(0,p-(45-i)*.009),r=side*42*sin(pi*u)
 let x=sx+(164-sx)*u,y=sy+(332-sy)*u+r*sin(u*tau*3-t*12)
 d+=(i?'L':'M')+x+' '+y
 if(i%9===0)star(x,y,9,white)
 }
 let col=side<0?green:violet
 line(d,col+'33',25);line(d,col,10);line(d,white,3)
 }
 dose(sx+(164-sx)*p,sy+(332-sy)*p,19,lemon)
 g.restore()
 }
}
for(let [idx,v] of visits.entries()){
 let z=(t-v)/.65,flash=P(v-.13,v,v+.04,v+.32),col=n===2?gold:n===4||n===6?violet:green
 g.save();g.globalAlpha=flash
 if(n===1){
 for(let i of [-1,1])at(tx,ty,0,()=>{
 let d='M-76 -79Q-48 -38 -41 1L-20 -57Q8 -44 23 -55L45 1Q49 -43 77 -82Q-6 -113 -76 -79Z'
 fill(d,'#fb68ab66');line(d,white,3)
 },.83,i*.83)}
 if(n===4){let d='M218 139L134 306L184 329L92 495';line(d,'#741ab6',21);line(d,violet,11);line(d,white,4)}
 if(n===6)for(let j=0;j<6;j++)at(tx,ty,j*pi/3-t*3,()=>line('M0 -102Q-53 -73 0 -44',green,4))
 g.restore()
 if(z<0||z>=1)continue
 burst(tx,ty,z,col,n===7?1.12:visits.length>1?.48:.76)
 g.save();g.globalAlpha=1-z
 if(n===2||n===4){ring(157,506,222*Math.sqrt(z),col,6,.18)
 for(let j=0;j<17;j++)at(163+sin(j*12)*226*z,508-160*sin(pi*z)*(.73+.27*sin(j*22)),j+z*6,()=>{panel('M-9 2L-6 -7L5 -10L12 4L2 10Z','#866479');line('M-9 2L-6 -7L5 -10',gold,2)})}
 if(n===3||n===5)for(let j=0;j<16;j++){let r=(51+51*sin(j*31))*Math.sqrt(z);ring(tx+r*sin(j*2.4),ty+r*cos(j*2.4)+78*z*z,4+j%7,green,2)}
 if(n===7)for(let j=0;j<4;j++)at(tx,ty,j*pi/2+7*z,()=>{let d='M0 -127Q127 -90 64 0Q107 -86 0 -127Z';fill(d,j%2?green:violet);line(d,white,2)},.36+z)
 if(n===6||n===7)for(let i=0;i<12;i++){
 let u=smooth((z-.018*i)/.76)
 if(u>0&&u<1)star(tx+(sx-tx)*u,ty+(sy-ty)*u+62*sin(pi*u)*sin(i*2.1+6*z),14,green,T*5)}
 g.restore()
}
 }finally{g.restore()}
 return true
}
function restore(p){
 if(p.raised){p.side.style.zIndex=p.z;p.raised=false}
}
function paintActor(p,now){
 g=p.ctx
 if(!neck)prepare(p.img)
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
let k=T*pi/4
const attack=n>0&&n<8,guard=n>=9&&n<=11,lost=n===13,hit=n===8||n===10||(n===11&&last===p.hit)
const q=(a,b)=>smooth((t-a)/(b-a)),P=(a,b,d,e)=>q(a,b)-q(d,e),G=(v,d)=>Math.exp(-(((t-v)/d)**2))
const visits=strikes[n]||[]
let impact=visits.reduce((s,v)=>s+G(v,.089),0),protect=guard?P(.07,.58,1.76,2.39):0,recoil=hit?P(.78,.91,.99,1.54)*(guard?.29:1):0
let rise=n===12?P(.2,1.02,2.41,3.63):0,dead=n===13?q(.23,2.21):0,rest=1-dead,b=sin(k*3)*rest
const ranged=[3,5,6,7].includes(n),physical=attack&&!ranged,v=visits[0]||0
let drive=physical?P(.26,v-.06,v+.12,2.51):0,wind=attack?P(.03,.48,.53,physical?v-.08:.91):0
let strike=physical?P(v-.32,v,v+.06,v+.48):0,cast=ranged?P(.51,.82,1.03,1.67):0
let jump=n===2?P(.51,.94,1.07,1.4):0,sway=sin(2*k)*rest
let X=486+49*recoil,Y=561,S=.682
g.lineCap='round';g.lineJoin='round'
 if(!p.width||now-p.measured>500||attack){
   const r=p.art.getBoundingClientRect()
   p.width=Math.min(r.width*1.22,r.height*1.36)
   p.measured=now
   p.canvas.style.width=p.width+'px'
   p.canvas.style.height=p.width+'px'
 }
 let x=0,y=0
 if(drive&&p.target){
   const a=p.art.getBoundingClientRect(),b=(p.target.querySelector('.creature-artwork')||p.target).getBoundingClientRect()
   const dx=b.left+b.width/2-a.left-a.width/2
   x=drive*Math.sign(dx)*Math.max(0,Math.abs(dx)-p.width*zoom*255/900)
   y=drive*(b.top+b.height/2-a.top-a.height/2+p.width*zoom*8/900)
   if(!p.raised){p.z=p.side.style.zIndex;p.side.style.zIndex='4';p.raised=true}
 }else restore(p)
 p.canvas.style.setProperty('transform','translate(-50%,-50%) translate('+x+'px,'+y+'px)'+(p.side===sides[0]?' scaleX(-1)':''),'important')
 g.clearRect(0,0,900,900)
 g.save()
 try{
 g.translate(450,450)
 g.scale(zoom,zoom)
 g.translate(-486,-334)
 if(lost)g.globalAlpha=1-.43*dead
let muzzle
let A=.064*sway+.131*wind-.42*strike+.083*protect+.106*recoil-.08*cast-.05*dead
let dx=10*sway+30*wind-39*strike+57*protect+63*dead,dy=9*b+25*wind+125*protect+249*dead-9*rise+21*recoil+42*strike-14*cast
let pitch=-A*.64+.04*b-.13*strike+.13*wind-.11*protect+.44*rise-.23*dead-.08*cast
let joint=turn(141,265,274,203,pitch)
let [mx,my]=turn(...joint,278,506,A)
muzzle=[X+(mx+dx-380)*S,Y-95*jump+(my+dy-713)*S]
at(X,Y-95*jump,0,()=>{
 g.translate(-380,-713)
 // Continue the back coil beneath the neck.
 panel('M164 462Q327 383 440 430L493 552L174 590Z','#650f45')
 fill('M165 497Q278 438 397 478L403 559L160 570Z','#a26991')
 base();g.save();g.clip(new Path2D("M155 479Q230 378 350 419L361 513L316 560L189 548Z"));g.translate(708,7);g.scale(-1,1);base();g.restore();
 let twitch=(.018*sin(k*13)+.072*sin(k*67)*Math.pow(.5+.5*sin(k*3),5))*rest
 let tail=.045*sway-.22*protect-.09*wind-.082*rise+.05*strike-.44*dead
 pivot(692,476,tail,()=>{
  stalk()
  fill("M624 303L656 308L670 336L645 363L618 332Z",plum)
  pivot(643,318,twitch+.099*sin(47*t)*(wind+rise+protect)+.03*b-.21*dead,()=>{
   rattle();glow(622,213,94,gold,.065+.4*wind+.3*rise)
  })
 })
 root()
 g.save();g.clip(new Path2D('M-200 -200H850V450Q557 591 265 595L196 562L120 557H-200Z'))
 at(278+dx,506+dy,A,()=>{
 g.translate(-278,-506)
 panel("M206 512Q232 573 358 553L409 620L250 639Z","#9e608d");fill("M265 480L333 503L375 547L420 591L309 608Z","#911550");neck()
 // Rigid skull and independently hinged lower jaw.
 pivot(274,203,pitch,()=>{
 fill("M240 151L274 103Q330 82 351 130L307 183Z","#800e4a");fill("M264 147Q296 97 331 111L281 154Z","#ef3181");let bite=.065+.042*b+.55*strike+.21*protect+.72*dead-.1*rise-.09*cast
 panel('M118 234L222 204L281 227L197 288L172 309L161 261L119 251Z','#480a26')
 pivot(228,236,bite,()=>{
 panel('M217 215L277 210Q296 243 263 258Q220 275 191 332Q179 346 164 329L188 275Z','#b17ba7')
 fill('M183 322Q210 268 245 239L244 259Q208 280 192 327L180 334Z','#edc7e4')
 panel('M210 231Q222 255 183 324L166 328L174 277L149 254Z','#501026',1.6)
 fill('M205 262Q189 315 175 324Q170 285 205 262Z','#913555')
 })
 let f=T%4,show=(.14+.86*(smooth((f-.38)/.18)-smooth((f-.89)/.26))+.68*(smooth((f-1.2)/.17)-smooth((f-1.55)/.23)))*(1-protect)*(1-dead)*(1-strike)*(1-cast)
 if(show>.08)at(201,257,.063*sin(6*k),()=>{
 fill('M0 0Q-11 62 -81 74Q-143 78 -170 111Q-155 75 -109 68Q-124 83 -135 134Q-115 83 -73 77Q-8 59 0 0','#9c124e')
 panel('M0 0Q-4 60 -74 75Q-119 85 -133 134Q-132 98 -109 78Q-143 79 -170 111Q-154 72 -95 64Q-28 56 0 0','#bc145d',2)
 line('M-15 40Q-28 62 -85 67L-102 71','#ff65ae',4)
 },show,.36+.64*show)
 head()
 glow(191,209,32,gold,rest*(.19+.65*wind+.35*rise))
 if(dead>.34||Math.abs(T%4-2.85)<.057){fill('M158 220L222 185Q213 230 158 220','#670f40');line('M161 218Q195 231 216 196',ink,5)}
 })
 })
 g.restore()
 front()
},S)
const [sx,sy]=muzzle
p.muzzle=[(sx-486)*zoom*p.width/900,(sy-334)*zoom*p.width/900]
if(physical)glow(sx,sy,63,pink,.67*P(.17,.62,.84,1.08))
if(guard){
 let a=P(.33,.59,1.68,2.26)
 g.save();g.globalAlpha=a
 at(339+49*recoil,378,0,()=>{
 let d='M4 -145Q-57 -120 -105 -114L-97 13Q-87 90 4 139Q98 93 103 13L111 -114Q49 -122 4 -145Z'
 fill(d,'#d6248a29');line(d,pink,5)
 at(0,0,0,()=>line(d,lemon,2),.93)
 for(let j=0;j<6;j++)at(1,-3,j*pi/3+t,()=>{fill('M0 -32L-11 -55L0 -89L11 -55Z','#ffe62399');star(0,-88,10,lemon)})
 if(n===11)for(let i=0;i<3;i++)ring(107,-34+i*65,240-20*i,green,2,.24)
 },a)
 g.restore()
}
if(hit){
 let x=guard?241:303,y=guard?374:239
 if(t>.41&&t<.79){let d=x-309*(1-q(.41,.78));line('M'+d+' '+y+'l-142 0','#ff563b',8);star(d,y,39,white);glow(d,y,78,'#ff583b')}
 burst(x,y,(t-.78)/.58,guard?gold:'#ff8554',.88)
}
if(rise)for(let j=0;j<26;j++){let p=(T*.57+j*.28)%1;star(186+(j*213)%605,565-p*455,12*sin(pi*p)*rise,j%2?green:gold,T)}
 }finally{g.restore()}
 if(lost&&dead>=1)p.settled=true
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
 restore(p)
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
   }catch(err){detach(p);console.warn('Venomcoil static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Venomcoil"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=900;canvas.height=900;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:auto;max-width:none;height:135%;left:50%;top:50%'
 canvas.style.setProperty('transform','translate(-50%,-50%)'+(side===sides[0]?' scaleX(-1)':''),'important')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const now=performance.now()
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0}
 if(old&&!old.done){
   for(const k of ["hit","guard","shield","pending","protectedHit"])p[k]=old[k]
   p.target=old.target;p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Venomcoil animation unavailable',e)}}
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
   p.target=target;p.attack=performance.now()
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

