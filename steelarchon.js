// Steelarchon — jointed plate armour and paired gauntlets.
;(()=>{
'use strict'
let g,trunk,panel,leftShield,leftFist,rightShield,rightFist,legs
const pi=Math.PI,tau=pi*2,{sin,cos,atan2,hypot}=Math
const gold='#ffce58',blue='#4edfff',white='#efffff',green='#59faff',ink='#151423'
const names=['Idle','Steel Cleave','Surge Slam','Iron Barrage','Rift Breaker','Ironfall','Steel Rampart','Iron Dominion','Hit','Guard','Guarded hit','Shield','Victory','Defeat']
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
function bolt(x,y,r){disc(x,y,r,ink);disc(x,y,r*.87,'#b86b1f');disc(x,y-1,r*.68,gold);disc(x-2,y-3,r*.32,white)}
function prepare(image){
function part(x,y,w,h,d){
 let a=document.createElement('canvas');a.width=w;a.height=h;let b=a.getContext('2d');b.translate(-x,-y);b.clip(new Path2D(d));b.drawImage(image,0,0);return ()=>g.drawImage(a,x,y)
}
trunk=part(80,91,530,392,'M82 245L209 78H409L590 149L594 204L532 242L478 285L431 366L417 388L398 381L392 410L357 431L315 460L275 427L271 400L251 378L234 374L211 355L205 339L179 348L179 312L137 312L113 257Z')
panel=part(248,292,132,362,'M272 364L311 293L352 353L358 429L375 450L357 595L310 652L271 566L266 421Z')
leftShield=part(0,281,192,327,'M0 424L106 285L157 285L164 325L185 330L191 377L166 374L113 406L82 448L130 516L67 605L0 553Z')
leftFist=part(56,367,180,161,'M61 469L72 419L164 372L174 369Q177 425 229 423L230 456L151 504L136 524L70 523Z')
rightShield=part(390,182,375,455,'M416 391L419 327L447 266L494 228L500 227L597 189L765 264L765 613L644 633L579 541L536 522L554 488L561 413L522 382L480 408L454 447L417 438Z')
rightFist=part(458,356,138,157,'M462 420L509 378L555 359L578 392L594 453L544 504L487 504Z')
legs=[
 [243,454,180,566,167,677,part(138,401,152,190,'M142 547L186 493L199 478L270 410L282 451L263 539L223 562L195 584Z'),part(112,525,158,154,'M153 545L191 580L211 550L269 585L242 632L210 666L186 639L117 646Z'),part(33,615,230,118,'M38 725L78 650L136 622L139 639L178 619L205 659L226 641L262 714L115 732Z')],
 [394,465,471,552,566,672,part(331,377,168,223,'M341 475L393 416L395 380L493 489L454 553L410 591L365 553Z'),part(425,492,193,205,'M430 560L465 546L459 521L471 506L494 532L501 506L573 548L614 653L532 689L435 615Z'),part(475,621,242,139,'M479 736L501 672L519 682L556 636L607 649L606 630L711 682L717 754L507 757Z')]
]
}
function armor(d,color){fill(d,color);line(d,ink,3)}
function hinge(x,y,r){disc(x,y,r,ink);disc(x,y,r-3,'#393948');disc(x-2,y-4,r*.58,'#555465')}
function thunderChannel(g,x,y,X,Y,seed,w,color='#ffdc45',alpha=1){
 if(alpha<.02)return;
 g.save();g.globalAlpha*=Math.min(1,alpha);g.lineCap='butt';g.lineJoin='miter';
 const random=k=>{const v=Math.sin(k*127.1+seed*71.73)*43758.5453;return v-Math.floor(v)};
 const route=(x,y,X,Y,k)=>{const dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1,n=Math.max(3,Math.min(13,Math.ceil(l/17))),ps=[[x,y]];
 for(let j=1;j<n;j++){const p=(j+(random(k+j)-.5)*.55)/n,z=(random(k+j*31)-.5)*Math.min(l*.38,55)*Math.sin(p*Math.PI);ps.push([x+dx*p-dy/l*z,y+dy*p+dx/l*z])}ps.push([X,Y]);return ps};
 const draw=(ps,q)=>{g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));for(const [width,c] of [[q*5,'#237bff44'],[q*2.7,color],[q*.8,'#fffdeb']]){g.lineWidth=width;g.strokeStyle=c;g.stroke()}};
 const ps=route(x,y,X,Y,1),dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1;draw(ps,w);
 for(let j=2;j<ps.length-1;j+=3){const [sx,sy]=ps[j],sign=j%4===0?1:-1,r=(.10+random(j+201)*.16)*l;draw(route(sx,sy,sx+dx/l*r*.5-dy/l*r*sign,sy+dy/l*r*.5+dx/l*r*sign,j*43),w*.43)}
 g.restore();
}
function arc(x,y,X,Y,t,col){thunderChannel(g,x,y,X,Y,Math.floor(t*13),2.6,col)}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()))
 return index<0?0:index
}

// Place the first contact on the battle damage cue. Keep subsequent hits cosmetic.
const strikes=[[],[1.22],[1.32],[.91,1.17,1.43,1.69],[1.23],[1.46],[1.27],[1.06,1.42,1.78]]
function clock(n,ms){
 const first=strikes[n][0]
 return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440
}

// Draw impact effects in target space, independent of the actor's position.
if(window.scanbornMoves)window.scanbornMoves.steelarchon=function(ctx,title,progress,dx){
 const n=moveIndex(title)+1,t=clock(n,progress*780),visits=strikes[n],T=t,tx=154,ty=327
 const q=(a,b)=>smooth((t-a)/(b-a)),P=(a,b,d,e)=>q(a,b)-q(d,e)
 g=ctx;g.save()
 try{
 g.scale(dx<0?-.38:.38,.38)
 g.translate(-154,-327)
 let charge=P(.18,.7,visits.at(-1),visits.at(-1)+.3)
 if(n===7)for(let j=0;j<4;j++){g.save();g.globalAlpha=charge*.78;arc(tx+89*cos(j*pi/2),ty+89*sin(j*pi/2),tx-89*sin(j*pi/2),ty+89*cos(j*pi/2),T,blue);g.restore()}
 for(let v of visits){
 let z=(t-v)/.64,bright=P(v-.14,v,v+.08,v+.46),col=n%2===1&&n!==7?gold:blue

 if(bright>0){
 g.save();g.globalAlpha=bright
 if(n===1)at(tx,ty,(t-v)*3,()=>{fill('M142 -170Q-172 -65 -38 140Q-112 -55 142 -170',gold);fill('M142 -170Q-153 -64 -38 140Q-125 -55 142 -170',white)})
 if(n===2||n===4||n===7)arc(tx,ty,tx+(n===4?-48:43),n===4?501:102,T,blue)
 if(n===3)line('M155 327l161 '+(v===.91||v===1.43?51:-51),gold,5)
 g.restore()}
 burst(tx,ty,z,col,n===3?.66:n===7&&v===1.78?1.51:1)
 if((n===2||n===5||n===4)&&z>=0&&z<1){
 g.save();g.globalAlpha=1-z
 ring(172,513,222*Math.sqrt(z),col,6,.16)
 for(let j=0;j<14;j++){let x=175+sin(j*13)*220*z;star(x,508-174*sin(pi*z)*(.6+.4*cos(j*5)),11,col,j+z)}
 g.restore()}
 }
}
finally{g.restore()}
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
 const attack=n>0&&n<8,win=n===12,lost=n===13,guard=n===9||n===10||n===11,hit=n===8||n===10||(n===11&&last===p.hit)
const q=(a,b)=>smooth((t-a)/(b-a)),P=(a,b,d,e)=>q(a,b)-q(d,e),G=(v,d)=>Math.exp(-(((t-v)/d)**2))
const visits=strikes[n]||[]
let drive=attack?P(.24,.89,1.87,2.64):0,walk=attack?P(.18,.36,.74,.96)+P(1.87,2.05,2.52,2.7):0
let impact=visits.reduce((s,v)=>s+G(v,.068),0),protect=guard?P(.05,.58,1.77,2.43):0,recoil=hit?P(.78,.91,.99,1.54)*(guard?.29:1):0
let rise=win?P(.14,1.05,2.5,3.54):0,dead=lost?q(.28,2.03):0,rest=1-dead,breath=sin(k*3)*rest
let jump=n===5?P(.51,1.01,1.14,1.46):n===2?P(.48,.83,.9,1.32)*.41:0
let X=493+recoil*62-impact*18,Y=564,S=.703
let prep=attack?P(.03,.36,.39,.81):0,phase=drive*tau*1.25
let dip=9*breath+31*protect+114*dead+recoil*24-rise*15+prep*22+impact*17-walk*15*Math.abs(sin(phase))
let tilt=.014*breath-.038*protect-.14*dead-.085*drive+.12*recoil+.085*rise
let power=(.38+.19*sin(6*k)+.47*protect+.54*rise+.49*drive)*rest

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
   x=drive*Math.sign(dx)*Math.max(0,Math.abs(dx)-p.width*(310)/900)
   y=drive*(b.top+b.height/2-a.top-a.height/2+p.width*50/900)
   if(!p.raised){p.z=p.side.style.zIndex;p.side.style.zIndex='4';p.raised=true}
 }else restore(p)
 p.canvas.style.setProperty('transform','translate(-50%,-50%) translate('+x+'px,'+y+'px)'+(p.side===sides[0]?' scaleX(-1)':''),'important')
 g.clearRect(0,0,900,900)
 g.save()
 try{
 g.translate(450,450)
 g.scale(.91,.91)
 g.translate(-493,-334)
 if(lost)g.globalAlpha=1-.43*dead
function leg(i){
 let [ax,ay,bx,by,cx,cy,top,mid,foot]=legs[i],p=phase+i*pi,d=i?1:-1
 let dx=walk*59*sin(p)+d*dead*28,dy=-walk*58*Math.max(0,cos(p))**2-jump*(i?41:68)
 let kx=bx+dx*.57+d*dip*.46,ky=by+dy*.56+dip*.35
 function segment(a,b,u,v,x,y,z,w,paint){
 let r=atan2(v-b,u-a),angle=atan2(w-y,z-x),ratio=hypot(z-x,w-y)/hypot(u-a,v-b)
 at(x,y,angle,()=>{g.scale(ratio,1);g.rotate(-r);g.translate(-a,-b);paint()})}
 hinge(ax,ay+dip,55);hinge(kx,ky,42);hinge(cx+dx,cy+dy,37)
 segment(bx,by,cx,cy,kx,ky,cx+dx,cy+dy,mid)
 segment(ax,ay,bx,by,ax,ay+dip,kx,ky,top)
 at(cx+dx,cy+dy,dy*d*.002,()=>{g.translate(-cx,-cy);foot()})
}
function arm(i){
 const right=i===1,shoulder=right?[430,317]:[227,328]
 let x=right?524:106,y=right?442:474,r=0
 let lift=0,punch=0
 for(let [j,v] of visits.entries()){
 let use=n===3||n===7?(i===j%2):n===1||n===4?right:true
 if(use){punch+=G(v,n===3?.094:.146);lift+=P(v-(n===3?.25:.6),v-.18,v-.16,v+.01)}
 }
 let brace=protect+(n===6?P(.12,.68,.84,1.23):0)+(n===7?P(.12,.54,.62,.87):0)
 let winLift=rise*(right?1:.64)
 x+=right?6*breath-303*brace-42*winLift+44*dead:-4*breath+3*brace-8*winLift-36*dead
 y+=right?6*breath-185*brace-132*winLift+61*dead:5*breath-217*brace-238*winLift+46*dead
 r+=(right?.016:-.022)*breath+(right?-.11:.09)*brace+(right?-.12:.16)*rise+(right?.21:-.14)*dead
 if(attack){
  x+=right?31*lift-544*punch:21*lift-157*punch
  y+=right?-154*lift-112*punch:-108*lift-133*punch
  if(n===1)y-=90*lift
  if(n===2||n===5)y+=punch*87
  r+=(right?-.47:.29)*lift-(right?.18:-.17)*punch
 }
 const [u,v]=shoulder
 let elbowX=u+(x-u)*.48+(right?28:-10),elbowY=v+(y-v)*.51+50
 let ex=x+(right?37:30),ey=y-22
 let d='M'+u+' '+v+'L'+elbowX+' '+elbowY+'L'+ex+' '+ey
 line(d,ink,85);line(d,'#49485d',76);line(d,'#828299',45);line(d,'#bbbccf',17)
 hinge(elbowX,elbowY,41);bolt(elbowX,elbowY,20);hinge(u,v,46);ring(u,v,37,"#acacc5",4);bolt(u,v,24)
 at(x,y,r,()=>{
 g.translate(right?-524:-106,right?-442:-474)
 if(right){rightShield();rightFist();glow(610,297,130,blue,power*.63);glow(680,385,107,blue,power*.5)}
 else{leftShield();leftFist();glow(81,375,94,blue,power*.67)}
 if(n===0){let pulse=Math.max(0,sin(k*4+i*pi))**8;g.save();g.globalAlpha=pulse*.84;if(right)arc(540,302,626,283,T,blue);else arc(48,392,88,346,T,blue);g.restore()}
 })
}
at(X,Y-89*jump,0,()=>{
 g.translate(-380,-748)
 leg(0);leg(1)
 at(327,429+dip,tilt,()=>{
 g.translate(-327,-429)
 if(!guard&&!attack)arm(0)
 armor('M224 328L274 222L446 210L526 294L446 376L358 496L276 472Z','#535365')
 armor('M392 225L553 197L525 306L450 367L389 331Z','#bfc2da')
 armor("M448 243L543 213L520 271L453 327L429 291Z","#dedff1");fill("M451 246L546 207L520 233L430 279Z",gold);hinge(414,311,61)
 trunk()
 glow(166,232,27,blue,power);glow(317,386,78,blue,power*.55)
 if(dead>.45)line("M151 235L177 228",ink,9)
 if(guard||attack)arm(0)
 arm(1)
 })
 at(314,435+dip,-.042*breath+.045*dead,()=>{g.translate(-314,-435);panel();glow(314,521,77,blue,power*.42)})
},S)
function barrier(a,x,y,size){
 if(a<=0)return
 g.save();g.globalAlpha=a
 at(x,y,0,()=>{
 let d='M0 -164L124 -102L114 43Q100 113 0 181Q-100 113 -114 43L-124 -102Z'
 fill(d,'#12caff24');line(d,'#008bffaa',12);line(d,white,3)
 g.save();g.clip(new Path2D(d))
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)at(i*45,j*52+(i%2)*26,0,()=>line('M30 0L15 26H-15L-30 0L-15 -26H15Z','#b8ffff52',1.4))
 let scan=(t*240)%400-200
 line('M-150 '+scan+'h300','#aaffff33',18)
 g.restore()
 at(0,0,0,()=>line(d,gold,3),.94)
 for(let i of [-1,1]){glow(i*124,-102,48,blue);star(i*124,-102,21,white);arc(0,1,i*115,43,T,blue)}
 glow(0,0,60,blue,.74);star(0,0,31,white);star(0,178,23,gold)
 },a*size);g.restore()
}
if(n===6)barrier(P(.59,1.1,1.29,1.58),X-242,280,1)
if(guard)barrier(P(.42,.7,1.63,1.85),340+62*recoil,n===11?267:245,n===11?1.18:1)
if(hit){
 let x=n===11?201:guard?222:349,y=guard?242:277
 if(t>.42&&t<.8)at(x-399*(1-q(.42,.8)),y,0,()=>{fill('M0 0L-198 -17L-83 0L-184 13Z','#ff7945');glow(0,0,58,'#ff4827');star(0,0,34,white)})
 burst(x,y,(t-.78)/.6,guard?blue:'#ff875c')
}
if(win&&rise>0){
 g.save();g.globalAlpha=rise
 for(let i=0;i<20;i++){let p=(T*.55+i*.42)%1;star(166+(i*313)%641,545-p*448,13*sin(p*pi),i%2?gold:blue,T)}
 if(t>1&&t<2.5&&sin(16*t)>.15)arc(285,250,566,250,T,blue)
 g.restore()
}
if(lost&&t>.3&&t<1.53){burst(456,349,(t-.3)/.65,blue,.49);burst(678,363,(t-.89)/.64,gold,.4)}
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
   }catch(err){detach(p);console.warn('Steelarchon static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Steelarchon"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Steelarchon animation unavailable',e)}}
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

