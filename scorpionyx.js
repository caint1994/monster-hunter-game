// Scorpionyx. Shared image cutouts, independent battle clocks for both sides.
;(()=>{
'use strict'
let g,body,near,jaw,far,farJaw,links,plates,legs
const zoom=1.15
const pi=Math.PI,tau=pi*2,{sin,cos,atan2,hypot}=Math
const gold='#ffce58',blue='#b599ff',white='#efffff',green='#c1ff27',ink='#151423'
const names=['Idle','Scorpion Pincer','Surge Slam','Poison Nova','Rift Breaker','Barbed Rend','Barbed Disruption','Blackthorn Sting','Hit','Guard','Guarded hit','Shield','Victory','Defeat']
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
function prepare(image){
function part(x,y,w,h,d){
 let a=document.createElement('canvas');a.width=w;a.height=h;let b=a.getContext('2d');b.translate(-x,-y);b.clip(new Path2D(d));b.drawImage(image,0,0);return ()=>g.drawImage(a,x,y)
}
body=part(112,248,526,272,'M112 425L146 361L245 302L370 250H567L574 318L604 326L626 357L617 394L592 405L550 402L530 426L499 439L422 413L409 437L346 505L329 511L292 492L250 452L232 460L174 504L150 488L145 457L138 435L119 432Z')
near=part(278,396,264,245,'M280 640L274 580L320 522L361 504L359 469L383 415L430 398L490 430L538 489L540 545L509 523L497 550L452 572L420 566L390 541L350 581L336 606Z')
jaw=part(229,508,303,229,'M230 706L306 645L337 649L340 616L361 610L359 591L390 570L423 540L474 511L507 517L529 593L397 724L253 737Z')
far=part(0,409,178,171,'M0 487L107 413L112 435L145 474L173 512L171 553L155 572L109 556L91 526L58 537L27 564L9 578L2 563Z')
farJaw=part(0,507,124,160,'M3 566L58 517L96 526L113 561L91 600L123 663L0 667Z')
links=[[590,360],[667,301],[684,208],[643,130],[573,87],[487,112],[407,237]]
plates=[
part(576,264,148,146,'M580 325L585 288L639 271L685 287L703 310L719 292L694 387L615 400L623 359L603 327Z'),
part(606,170,158,152,'M610 247L645 189L712 181L760 214L752 284L690 313L660 275L632 274Z'),
part(613,80,112,156,'M665 82L717 102L722 175L709 226L692 230L655 209L612 191L627 142L662 124Z'),
part(548,30,132,126,'M550 62L637 30L661 76L677 126L666 147L638 143L596 154L564 111L598 81Z'),
part(435,18,169,149,'M435 83L473 18L557 23L603 81L558 121L504 166L493 146L488 105L485 80Z'),
part(379,74,130,173,'M379 139L429 78L484 76L482 102L508 121L490 161L407 247L379 240Z')]
legs=[
[270,465,213,528,142,645,part(202,448,92,97,'M208 505L247 453L295 469L269 526L244 541Z'),part(130,493,123,160,'M130 645L166 565L205 505L235 498L249 553L197 632Z')],
[344,475,310,531,260,588,part(282,489,66,74,'M287 539L314 502L329 513L294 560Z'),part(251,532,51,64,'M253 591L284 542L285 550L276 580Z')],
[564,400,694,502,758,610,part(570,392,143,144,'M574 418L597 398L656 410L710 482L666 525L631 510L595 469Z'),part(661,471,107,151,'M666 530L689 475L722 490L767 605L759 618Z')],
[504,437,603,542,661,679,part(485,405,143,151,'M494 443L532 411L594 437L623 522L588 550L548 532L526 481Z'),part(568,508,111,185,'M571 557L606 514L630 521L678 678L657 691L595 633Z')]]
}
function joint(x,y,r){disc(x,y,r,ink);disc(x,y,r-3,'#39283f');disc(x-3,y-4,r*.61,'#835433')}
function pivot(x,y,a,f){at(x,y,a,()=>{g.translate(-x,-y);f()})}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()))
 return index<0?0:index
}

// Place the first contact on the battle damage cue. Keep subsequent hits cosmetic.
const strikes=[[],[1.23],[1.35],[1.53],[1.28],[1.02,1.49],[1.26],[1.48]]
function clock(n,ms){
 const first=strikes[n][0]
 return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440
}

// Draw impact effects in target space, independent of the actor's position.
if(window.scanbornMoves)window.scanbornMoves.scorpionyx=function(ctx,title,progress,dx,dy,source,scale){
 const n=moveIndex(title)+1,t=clock(n,progress*780),visits=strikes[n],sting=n===6||n===7
 const q=(a,b)=>smooth((t-a)/(b-a)),P=(a,b,d,e)=>q(a,b)-q(d,e)
 const tx=159,ty=329,X=299
 g=ctx;g.save()
 try{
 g.scale(dx<0?-.38:.38,.38)
 g.translate(-tx,-ty)
 // Launch Poison Nova from the animated tail without advancing the actor.
 const tip=players.get(source)?.tip||[0,0]
 const sx=tx+(Math.abs(dx)+tip[0]/scale)/.38,sy=ty+(dy+tip[1]/scale)/.38
if(n===3){
 let u=q(.73,1.53),x=sx+(159-sx)*u,y=sy+(329-sy)*u-54*sin(pi*u)
 let a=P(.15,.71,1.53,1.66)
 g.save();g.globalAlpha=a
 glow(x,y,88,green,.72);disc(x,y,23*a,'#78bc0d');ring(x,y,23*a,green,2);star(x,y,18*a,white,t*6)
 for(let j=0;j<8;j++){let angle=t*7+j*pi/4;disc(x+34*cos(angle),y+34*sin(angle),4,green)}
 g.restore()
}
for(let [j,v] of visits.entries()){
 let z=(t-v)/.68,col=sting||n===3?green:n===4?blue:gold
 let flash=P(v-.13,v,v+.06,v+.31)
 if(flash){
 g.save();g.globalAlpha=flash
 if(n===1||n===5)at(tx,ty,j?-.62:.45,()=>{
 for(let d of [-1,1])at(0,0,0,()=>{fill('M-89 -115Q-24 -20 94 0Q-39 7 -89 -115',gold);line('M-89 -115Q-24 -20 94 0',white,2)},1,d)
 })
 if(n===4){line('M190 159L133 300L179 319L114 504',blue,14);line('M190 159L133 300L179 319L114 504',white,4)}
 if(n===7)for(let i=0;i<9;i++)at(tx,ty,i*tau/9+t*.4,()=>{fill('M-15 -46L3 -132L16 -46Z',ink);line('M-15 -46L3 -132L6 -89',green,2)})
 g.restore()
 }
 burst(tx,ty,z,col,n===7?.91:n===5?.60:.73)
 if(z>=0&&z<1){
 g.save();g.globalAlpha=1-z
 if(n===2||n===4){ring(170,514,240*Math.sqrt(z),col,6,.19)
 for(let j=0;j<18;j++)at(160+sin(j*8)*z*248,510-172*sin(z*pi)*(.6+.33*sin(34*j)),j+z*5,()=>{fill('M-9 0L-4 -9L6 -5L8 8Z','#a66a47');line('M-9 0L-4 -9L6 -5',gold,2)})}
 if(n===3||n===7)for(let i=0;i<17;i++){let r=(97+54*sin(7*i))*Math.sqrt(z);ring(tx+r*cos(i*2.4),ty+r*sin(i*2.4)-z*45,3+i%7,green,2)}
 if(n===6)for(let i=0;i<12;i++){let u=(z+.08*i)%1;star(tx+u*(X-tx),ty+u*56-75*sin(u*pi+i*.28),11,green)}
 g.restore()
 }
}
 }finally{g.restore()}
 return true
}
function restore(p){
 if(p.raised){p.side.style.zIndex=p.z;p.raised=false}
}
function paintActor(p,now){
 g=p.ctx
 if(!legs)prepare(p.img)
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
let drive=attack&&n!==3?P(.21,.85,1.83,2.56):0,walk=attack&&n!==3?P(.17,.38,.72,.95)+P(1.74,2,2.38,2.66):0
let jump=n===2?P(.41,.94,1.03,1.35):0,sting=n===7||n===6,thrust=sting?P(visits[0]-.33,visits[0],visits[0]+.09,visits[0]+.51):0
let charge=attack?P(.13,.7,visits.at(-1),visits.at(-1)+.39):0
let X=493+recoil*57,Y=569,S=.666
let dip=9*b+58*dead+21*protect+29*recoil-27*rise+impact*17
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
   x=drive*Math.sign(dx)*Math.max(0,Math.abs(dx)-p.width*zoom*((sting?175:195)+135*jump)/900)
   y=drive*(b.top+b.height/2-a.top-a.height/2+p.width*zoom*10/900)
   if(!p.raised){p.z=p.side.style.zIndex;p.side.style.zIndex='4';p.raised=true}
 }else restore(p)
 p.canvas.style.setProperty('transform','translate(-50%,-50%) translate('+x+'px,'+y+'px)'+(p.side===sides[0]?' scaleX(-1)':''),'important')
 g.clearRect(0,0,900,900)
 g.save()
 try{
 g.translate(450,450)
 g.scale(zoom,zoom)
 g.translate(-493,-334)
 if(lost)g.globalAlpha=1-.43*dead
let tip
at(X,Y-90*jump,0,()=>{
 g.translate(-380,-701)
 for(let [i,[x,y,u,v,w,h,a,c]] of legs.entries()){
 let p=drive*4*pi+[0,pi,0,pi][i],dx=walk*54*sin(p),dy=-walk*62*Math.max(0,cos(p))**2-jump*38
 let U=u+dx*.55+(i<2?-1:1)*dip*.36,V=v+dy*.6+dip*.4
 function limb(x,y,u,v,A,B,C,D,f){
 let r=atan2(v-y,u-x)
 at(A,B,atan2(D-B,C-A),()=>{g.scale(hypot(D-B,C-A)/hypot(v-y,u-x),1);g.rotate(-r);g.translate(-x,-y);f()})}
 if(i===1){let d="M"+x+" "+(y+dip)+"L"+U+" "+V+"L"+(w+dx+16)+" "+(h+dy-18);line(d,ink,31);line(d,"#35263f",24);line(d,"#6a526c",6)}
 joint(x,y+dip,31);joint(U,V,i===1?14:23)
 limb(x,y,u,v,x,y+dip,U,V,a);limb(u,v,w,h,U,V,w+dx,h+dy,c)
 }
 g.translate(0,dip)
 let x=590,y=360
 for(let i=0;i<6;i++){
 let [ax,ay]=links[i],[bx,by]=links[i+1],r=atan2(by-ay,bx-ax),len=hypot(by-ay,bx-ax)
 let bend=[-.02,-.045,-.055,-.05,-.09,-.13][i]*sin(2*k-.46*i)*rest
 let wind=charge*(sting?1:.43)
 let a=r+bend+[.1,.13,.14,.11,-.15,-.43][i]*wind+[-.15,-.12,-.06,.12,.17,.14][i]*protect+[.09,.08,.05,.15,-.14,-.33][i]*rise+[.89,1.34,1.39,.91,.24,-.44][i]*dead+.1*recoil
 let dest=[-2.12,-2.64,-3.03,-3.48,2.72,2.82][i]
 a+=(dest-a)*thrust
 joint(x,y,i===5?31:36)
 at(x,y,a-r,()=>{g.translate(-ax,-ay);plates[i]();if(i===5)glow(439,131,86,green,rest*(.21+.12*b+.52*charge+.41*rise))})
 x+=len*cos(a);y+=len*sin(a)
 }
 tip=[X+S*(x-380),Y+S*(y+dip-701)-90*jump]
 function claw(front){
 let u=front?410:125,v=front?465:465
 let strike=0,lift=0
 for(let [j,z] of visits.entries()){
 if(n===3||n===7||n===6||n===5&&front!==(j===1)||n===1&&!front)continue
 strike+=P(z-.23,z,z+.077,z+.42);lift+=P(z-.6,z-.28,z-.25,z)
 }
 let win=rise*(1+.1*sin(t*12)),liftGuard=protect+(n===6?.67*charge:0)
 let cx=u+(front?-186:-29)*liftGuard+(front?-250:1)*strike+41*lift+recoil*27+(front?21:2)*dead
 let cy=v+(front?-114:-93)*liftGuard-(front?113:111)*strike-92*lift-(front?132:101)*win+dead*10+(front?5:-4)*b
 let rot=(front?.035:-.043)*b+(front?.56:.23)*liftGuard+(front?1.16:1.12)*strike+(front?1.19:.89)*lift+(front?1.31:.83)*win-.08*dead
 let close=(.054+.049*sin(5*k+(front?0:2)))*rest+.35*strike+.16*liftGuard+.15*win-.08*lift
 let hx=front?392:194,hy=front?440:416
 let d='M'+hx+' '+hy+'L'+cx+' '+cy
 line(d,ink,63);line(d,'#4b3657',55);line(d,"#84618a",16);if(front){at((cx+hx)/2,(cy+hy)/2,atan2(cy-hy,cx-hx),()=>{let plate="M-54 -18L-21 -41L41 -33L64 -4L31 34L-32 35Z";fill(plate,"#35263f");line(plate,ink,3);fill("M-54 -18L-21 -41L41 -33L2 -24Z","#946f97");fill("M-6 -36L20 -2L7 31L28 -4Z",green)},Math.min(1,hypot(cx-hx,cy-hy)/145))}joint(hx,hy,34);if(front)fill("M353 447L377 409L425 414L391 430L373 461Z","#392a45")
 at(cx,cy,rot,()=>{
 g.translate(-u,-v)
 if(front){joint(445,549,48);fill("M351 573L408 507L470 554L404 604L364 603Z","#aa4710");fill("M362 571L406 532L421 558L396 587L363 600Z","#de6717");pivot(446,551,close,jaw);near();glow(407,520,73,gold,.4*strike)}
 else{joint(55,540,32);pivot(57,542,-close,farJaw);far()}
 })
 }
 claw(false)
 body()
 if(dead>.48||T%4>2.09&&T%4<2.22){fill('M163 442L208 410L199 440L181 446Z','#331d3c');line('M167 441Q189 444 203 425',ink,6)}
 else glow(186,432,29,green,.24+charge*.53)
 claw(true)
},S)
let [sx,sy]=tip
p.tip=[(sx-493)*zoom*p.width/900,(sy-334)*zoom*p.width/900]
if(!n||rise>.5){
 let drop=((T+2)%4)/4
 if(drop<.24){let z=drop/.24;g.save();g.globalAlpha=smooth(z*6)*(1-z*z);disc(sx,sy+69*z*z,4,green);glow(sx,sy+69*z*z,16,green);g.restore()}
}
if(sting){
 glow(sx,sy,60,green,charge*.77)
 if(n===7&&thrust>.01){g.save();g.globalAlpha=thrust;star(sx,sy,32,green,t*2);g.restore()}
}
if(guard){
 let a=P(.41,.63,1.7,1.93)
 if(a>0){g.save();g.globalAlpha=a;at(309+57*recoil,353,0,()=>{
 let d='M0 -129L93 -66L85 45Q71 101 0 137Q-71 101 -85 45L-93 -66Z'
 fill(d,'#bdff231d');line(d,green,4);at(0,0,0,()=>line(d,white,2),.94)
 for(let j=0;j<6;j++)at(0,0,j*pi/3,()=>{fill('M0 -57L12 -21L0 -10L-12 -21Z','#bbff3299');star(0,-57,9,white)})
 },a*(n===11?1.25:.87));g.restore()}
}
if(hit){
 let x=guard?231:320,y=351
 if(t>.43&&t<.79){let d=x-389*(1-q(.43,.78));glow(d,y,54,'#ff6421');star(d,y,32,white);line('M'+d+' '+y+'l-190 -6','#ff8264',6)}
 burst(x,y,(t-.78)/.62,guard?green:'#ff8554')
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
   }catch(err){detach(p);console.warn('Scorpionyx static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Scorpionyx"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Scorpionyx animation unavailable',e)}}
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

