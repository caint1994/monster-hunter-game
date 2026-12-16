// Virofang. Reuse the cutouts across both sides, with independent pose and move clocks.
;(()=>{
'use strict'
let g,tail,trunk,crest,ear,farEar,lower,legData
const zoom=1.15
const pi=Math.PI,tau=pi*2,{sin,cos,atan2,hypot}=Math
const gold='#ffce58',blue='#b599ff',white='#efffff',green='#c1ff27',ink='#151423'
const names=['Idle','Nibble Sting','Surge Slam','Toxin Drop','Rift Breaker','Toxin Blitz','Venom Pursuit','Venom Dart','Hit','Guard','Guarded hit','Shield','Victory','Defeat']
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
const lime='#d4f635',shade='#a9c419',plum='#592057',purple='#da72ff'
function prepare(image){
function part(x,y,w,h,d){
 let a=document.createElement('canvas');a.width=w;a.height=h;let b=a.getContext('2d');b.translate(-x,-y);b.clip(new Path2D(d));b.drawImage(image,0,0);return ()=>g.drawImage(a,x,y)
}
tail=part(380,10,387,411,'M382 194L380 9H767V416L598 412L557 364L542 220Z')
trunk=part(149,277,449,268,'M151 426L211 319L279 280L399 311L389 391L454 309L537 328L587 392L588 430L537 415L480 458L431 482L392 510L359 481L319 525L292 543L208 523L212 476L153 453Z')
crest=part(0,217,298,258,'M4 460V337L82 332L91 319L118 299L156 224L296 218L259 270L238 277L193 329L226 332L217 339L255 352L278 389L237 395L247 421L207 412L169 431L148 434L128 407L98 417L120 449L131 481L121 475L90 423L76 423L90 474Z')
ear=part(185,263,105,107,'M193 328Q227 270 261 270Q294 272 288 324Q284 354 253 367L221 346L239 338L217 336L233 323Z')
farEar=part(80,265,54,68,'M81 329L92 266L134 269L129 291L109 306Z')
lower=part(94,405,75,66,'M98 446L112 433L133 410L146 416L157 431L120 471L95 466Z')
legData=[
 [232,470,153,566,105,636,-1,part(108,448,151,172,'M109 579L164 516L199 476L221 465L244 521L221 562L216 583L143 618Z'),part(78,529,110,132,'M80 639L110 583L154 541L182 532L155 607L134 630L128 654Z'),part(14,615,123,85,'M17 694L16 655L83 631L102 615L130 637L137 698Z')],
 [468,441,469,506,429,556,-1,part(406,455,92,76,'M410 488L449 463L498 505L475 527L439 514Z'),part(399,497,100,79,'M401 557L436 540L453 505L496 504L452 575Z'),part(360,539,102,57,'M363 591L371 558L425 547L441 540L457 567L443 593Z')],
 [494,410,569,496,672,541,1,part(401,369,198,176,'M405 488L461 428L520 379L584 397L596 449L567 513L586 532L548 542Z'),part(532,433,161,129,'M534 489L560 439L613 478L645 452L682 500L689 550L655 558L619 527L564 539Z'),part(636,515,109,122,'M637 592L657 554L661 528L675 516L709 568L742 589L742 631L650 635Z')],
 [325,464,358,525,286,610,1,part(284,421,132,146,'M292 470L315 431L348 438L376 473L368 490L411 510L360 552L328 555L324 534L292 521Z'),part(253,489,164,144,'M257 606L307 543L332 504L368 496L415 510L396 524L402 527L309 604L304 632Z'),part(214,584,101,85,'M215 656L229 610L272 600L292 585L311 595L311 659L239 668Z')]
]
}
function pivot(x,y,r,draw){at(x,y,r,()=>{g.translate(-x,-y);draw()})}
function panel(d,col){fill(d,col);line(d,ink,2.5)}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()))
 return index<0?0:index
}

// Place the first contact on the battle damage cue. Keep subsequent hits cosmetic.
const strikes=[[],[1.18],[1.37],[1.53],[1.26],[.92,1.18,1.47],[1.04,1.58],[1.46]]
function clock(n,ms){
 const first=strikes[n][0]
 return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440
}

// Draw impact effects in target space, independent of the actor's position.
if(window.scanbornMoves)window.scanbornMoves.virofang=function(ctx,title,progress,dx,dy,source,scale){
 const n=moveIndex(title)+1,t=clock(n,progress*780),visits=strikes[n],ranged=n===3||n===7
 const q=(a,b)=>smooth((t-a)/(b-a)),P=(a,b,d,e)=>q(a,b)-q(d,e)
 const tx=159,ty=363
 g=ctx;g.save()
 try{
 g.scale(dx<0?-.38:.38,.38)
 g.translate(-tx,-ty)
 // Launch both ranged moves from the fangs without advancing the actor.
 const muzzle=players.get(source)?.muzzle||[0,0]
 const sx=tx+(Math.abs(dx)+muzzle[0]/scale)/.38,sy=ty+(dy+muzzle[1]/scale)/.38
if(ranged){
 let u=q(.89,visits[0]),x=sx+(159-sx)*u,y=sy+(363-sy)*u
 let a=P(.31,.83,visits[0],visits[0]+.09)
 if(n===3)y-=186*sin(pi*u)
 g.save();g.globalAlpha=a
 glow(x,y,87,purple,.81)
 if(n===3){
 at(x,y,atan2(-186*pi*cos(pi*u),159-sx)-pi/2,()=>{
 panel('M0 -49Q-7 -28 -21 -12A24 24 0 1 0 21 -12Q7 -28 0 -49Z',green)
 fill('M-13 -9Q-21 8 -8 15Q-16 2 -9 -8Z',white)
 disc(10,2,5,white)
 },.28+.72*a)
 for(let i=1;i<9;i++){let p=Math.max(0,u-i*.016);disc(sx+(159-sx)*p,sy+(363-sy)*p-186*sin(pi*p),9-i,green)}
 }else{
 at(x,y,atan2(363-sy,159-sx)-pi,()=>{
 fill('M-33 0L32 -19L16 -5L154 0L16 5L32 19Z',purple)
 fill('M-35 0L24 -9L134 0L24 9Z',white)
 ring(21,0,10,green,3,2.5)
 for(let i=0;i<9;i++)star(28+i*15,18*sin(t*31+i*9),6,green)
 },.34+.66*u)
 }
 g.restore()
}
for(let [idx,v] of visits.entries()){
 let z=(t-v)/.56,flash=P(v-.17,v,v+.024,v+.24),col=n===2?gold:n===4||n===7?purple:green
 g.save();g.globalAlpha=flash
 if(n===1||n===5||n===6){
 at(tx,ty,n===1?0:idx%2?.48:-.56,()=>{
 for(let side of [-1,1])at(0,0,0,()=>{
 let path='M-71 -75Q-49 -49 -41 -2L-21 -53L4 -32L31 -54L51 -1L70 -75Q-2 -115 -71 -75Z'
 fill(path,'#ac60ff77');line(path,white,2)
 },.84,.84)
 },n===1?1:.69)
 }
 if(n===4){let d='M207 195L135 319L181 355L98 507';line(d,'#6b16ce',18);line(d,purple,9);line(d,white,3)}
 g.restore()
 if(z<0||z>=1)continue
 burst(tx,ty,z,col,n===5?.51:n===7?1:.75)
 g.save();g.globalAlpha=1-z
 if(n===2||n===4){
 ring(155,504,200*Math.sqrt(z),col,5,.19)
 for(let j=0;j<13;j++)at(156+sin(j*18)*215*z,503-149*sin(pi*z)*(.64+.3*sin(j*22)),j+z*6,()=>{panel('M-7 2L-6 -7L5 -10L12 4L2 10Z','#8d677d');line('M-7 2L-6 -7L5 -10',gold,3)})}
 if(n===3||n===7){
 for(let j=0;j<21;j++){
 let r=(75+60*sin(j*31))*Math.sqrt(z)
 let x=tx+r*sin(j*2.4),y=ty+r*cos(j*2.4)+z*z*101
 disc(x,y,3+j%6,j%2?green:purple);disc(x-2,y-2,1.8,white)}
 if(n===7)for(let j=0;j<6;j++)at(tx,ty,j*pi/3+z,()=>fill('M0 -134L10 -47L-9 -62Z',j%2?purple:green),z+.4)
 }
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
 if(!legData)prepare(p.img)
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
const ranged=n===3||n===7,active=attack&&!ranged
let drive=active?P(.24,.88,1.79,2.61):0,walk=active?P(.2,.38,.73,.97)+P(1.76,1.96,2.47,2.67):0
let jump=n===2?P(.45,.91,.97,1.37):n===6?P(1.12,1.31,1.32,1.58)*.56:0
let leap=n===12?P(.32,.72,.79,1.14):0
let prep=attack?P(.05,.31,.36,.67):n===12?P(.02,.28,.29,.53):0
let cast=ranged?P(.21,.71,.81,1.18):0,snap=ranged?G(.91,.16):impact
let phase=drive*tau*1.55
let X=489+recoil*63-23*impact*active,Y=569,S=.672
let dip=8*b+83*dead+34*protect+24*recoil-17*rise+prep*35+12*impact*active-11*walk*sin(phase*2)**2
let lean=.016*b-.081*protect+.095*recoil+.08*cast-.103*dead+.04*rise-.044*drive
let lift=jump*98+leap*40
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
   x=drive*Math.sign(dx)*Math.max(0,Math.abs(dx)-p.width*zoom*(215+100*jump)/900)
   y=drive*(b.top+b.height/2-a.top-a.height/2-p.width*zoom*76/900)
   if(!p.raised){p.z=p.side.style.zIndex;p.side.style.zIndex='4';p.raised=true}
 }else restore(p)
 p.canvas.style.setProperty('transform','translate(-50%,-50%) translate('+x+'px,'+y+'px)'+(p.side===sides[0]?' scaleX(-1)':''),'important')
 g.clearRect(0,0,900,900)
 g.save()
 try{
 g.translate(450,450)
 g.scale(zoom,zoom)
 g.translate(-489,-334)
 if(lost)g.globalAlpha=1-.43*dead
let muzzle
const world=(x,y)=>[X+(x-380)*S,Y-lift+(y-681)*S]
function spin(x,y,u,v,r){return [u+(x-u)*cos(r)-(y-v)*sin(r),v+(x-u)*sin(r)+(y-v)*cos(r)]}
function shoulder(x,y){let [u,v]=spin(x,y,377,444,lean);return [u,v+dip]}
function leg(i){
 let [x,y,u,v,z,w,sign,top,bottom,paw]=legData[i],front=i===0||i===3
 let [a,h]=shoulder(x,y),p=phase+[0,0,pi,pi][i],stride=walk*sin(p)
 let dx=stride*(front?50:58)+(front?-1:1)*(dead*(i===1?-79:i===3?12:49)+protect*17)+jump*(front?-58:29)-leap*25
 let dy=dead*(i===1?29:i===2?38:0)-walk*Math.max(0,cos(p))**2*43-(front?49:28)*jump-(front?77:24)*leap
 let endX=z+dx,endY=w+dy
 let L=hypot(u-x,v-y),R=hypot(z-u,w-v),D=hypot(endX-a,endY-h)
 let angle=atan2(endY-h,endX-a)+[1,-1,1,-1][i]*Math.acos(Math.max(-1,Math.min(.996,(L*L+D*D-R*R)/(2*L*D))))
 let fold=dead*(i===2?.53:i===3?.73:.25)
 let m=(a+L*cos(angle))*(1-fold)+(u+dx*.43)*fold,o=(h+L*sin(angle))*(1-fold)+(v+dip*.39+dy*.5)*fold
 function limb(x,y,u,v,A,B,C,D,draw){
 let r=atan2(v-y,u-x)
 at(A,B,atan2(D-B,C-A),()=>{g.scale(hypot(C-A,D-B)/hypot(u-x,v-y),1);g.rotate(-r);g.translate(-x,-y);draw()})}
 function link(A,B,C,D,r,col){
 let path='M'+A+' '+B+'L'+C+' '+D
 line(path,ink,r+4);line(path,col,r)}
 link(a,h,m,o,[31,27,55,44][i],i===1?shade:lime)
 link(m,o,endX,endY,[29,25,28,29][i],plum)
 at(endX,endY,dy*.003*(front?1:-1),()=>{g.translate(-z,-w);paw()})
 limb(u,v,z,w,m,o,endX,endY,bottom)
 limb(x,y,u,v,a,h,m,o,top)
}
let curl=-.16+.158*sin(k*2+.34)*rest-.96*protect-.31*walk-.25*jump-.16*rise-.14*recoil-1.25*dead+.08*cast
function brush(){pivot(565,387,curl,tail)}
function head(){
 let nod=.034*b+.19*cast-.113*snap+.37*rise-.135*dead-.079*protect+.13*recoil
 const flick=z=>Math.exp(-(((T%8-z)/.095)**2))
 let ear1=.19*(flick(1.1)-flick(1.28))+.21*flick(5.55)+.044*b+.41*dead+.27*protect+.31*drive
 let ear2=.18*(flick(1.32)-flick(1.5))+.17*flick(4.64)-.031*b+.43*dead+.34*protect+.28*drive
 let [mx,my]=spin(87,441,216,404,nod)
 muzzle=world(...shoulder(mx,my))
 pivot(216,404,nod,()=>{
 pivot(105,320,ear1,farEar)
 fill('M159 324L221 283L267 288L268 369L232 406L178 413L145 377Z',lime)
 pivot(235,346,ear2,ear)
 let bite=(ranged?-.09*cast:.43*snap)-.078*rise+.15*dead
 fill('M96 417L129 403L151 419L139 434L112 454Z','#521334')
 pivot(147,425,bite,lower)
 crest()
 if(dead>.38||Math.abs(T%4-2.25)<.067||Math.abs(T%8-5.25)<.064){
 fill('M103 390L162 350Q161 404 103 390','#6b226d')
 line('M106 389Q133 394 160 360',ink,6)
 }else glow(127,383,19,'#ff2584',.21+.55*rise+.5*drive)
 if(!n){
 let z=((T+1.22)%4)/.89
 if(z<1){g.save();g.globalAlpha=sin(pi*z)**.6;let y=475+79*z*z;glow(126,y,22,purple,.6);disc(126,y,5,purple);disc(125,y-2,2,white);g.restore()}
 }
 })
}
at(X,Y-lift,0,()=>{
 g.translate(-380,-681)
 leg(1);leg(0)
 at(377,444+dip,lean,()=>{
 g.translate(-377,-444)
 brush()
 fill('M200 417L342 406L437 412L480 368L551 395L492 433L367 497L267 508Z',lime)
 trunk()
 })
 leg(2)
 at(377,444+dip,lean,()=>{
 g.translate(-377,-444)
 head()
 })
 leg(3)
},S)
let [sx,sy]=muzzle
p.muzzle=[(sx-489)*zoom*p.width/900,(sy-334)*zoom*p.width/900]
if(n===5||n===6){
 g.save();g.globalAlpha=walk*.77
 for(let j=0;j<9;j++){
 let x=X+99+17*sin(T*23+j),y=Y-115+j*12
 line('M'+x+' '+y+'l'+(53+34*cos(j*4+T*19))+' -4',j%2?green:purple,2)
 }g.restore()
}
if(guard){
 let a=P(.3,.62,1.71,2.15)
 g.save();g.globalAlpha=a
 at(298+63*recoil,427,0,()=>{
 let d='M58 -157Q-115 -110 -94 16Q-77 101 60 131Q-166 -3 58 -157Z'
 fill(d,'#bf68ff4d');line(d,purple,3)
 line('M58 -157Q-115 -110 -94 16Q-77 101 60 131',green,4)
 for(let j=0;j<6;j++){let u=(T*.8+j/6)%1;star(39-132*sin(u*pi),-141+268*u,11*sin(u*pi),white)}
 if(n===11){ring(119,-18,230,'#c1ff2788',3,.61);ring(119,-18,220,'#c567ff99',2,.59)}
 },.55+.45*a)
 g.restore()
}
if(hit){
 let x=guard?207:335,y=424
 if(t>.41&&t<.78){let d=x-309*(1-q(.41,.78));line('M'+d+' '+y+'l-142 0','#ff563b',8);star(d,y,39,white);glow(d,y,78,'#ff583b')}
 burst(x,y,(t-.78)/.58,guard?green:'#ff8554',.88)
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
   }catch(err){detach(p);console.warn('Virofang static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Virofang"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Virofang animation unavailable',e)}}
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

