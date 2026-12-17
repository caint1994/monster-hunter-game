// Psionyx. Jointed sentinel and five independent psychic stones.
;(()=>{
'use strict'
let g,head,ears,brush,trunk,legs,shards
const zoom=1.43
const pi=Math.PI,tau=pi*2,{sin,cos,atan2,hypot}=Math
const gold='#ffde95',blue='#b4aaff',white='#efffff',green='#c1ff27',ink='#151423'
const names=['Idle','Orb Bump','Surge Slam','Star Flicker','Rift Breaker','Mindflash','Mindshift','Gravity Ripple','Hit','Guard','Guarded hit','Shield','Victory','Defeat']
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
const pink='#ff77e4',cyan='#6efaff',amethyst='#b472ff'
function prepare(image){
function part(x,y,w,h,d){
 let a=document.createElement('canvas');a.width=w;a.height=h;let b=a.getContext('2d');b.translate(-x,-y);b.clip(new Path2D(d));b.drawImage(image,0,0);return ()=>g.drawImage(a,x,y)
}
head=part(135,312,411,264,'M143 467L230 458L239 357L320 323L387 329L435 364L495 421L541 464L519 468L542 500L467 495L398 542L322 531L219 569L142 536L168 485Z')
ears=[
part(260,14,304,366,'M284 374L263 272L309 111L437 10H558V162L388 165L385 326L336 333Z'),
part(355,33,463,396,'M358 360L387 317L564 71L790 29L817 222L579 222L539 402L496 426L459 390L410 373Z')]
brush=part(721,319,519,472,'M723 613L897 580L897 391L1012 320H1239V789H900L856 725L811 664Z')
trunk=part(222,393,672,472,'M233 705L233 546L309 535L334 548L402 508L466 431L516 402L655 458L673 589L738 606L807 656L862 730L878 804L803 851L678 791L523 857L455 838L391 860L358 807L314 774L248 761Z')
legs=[
[329,775,339,904,307,1129,part(262,723,131,244,'M274 749L318 726L339 795L379 836L384 912L355 965L281 933Z'),part(253,868,135,279,'M282 922L367 871L388 924L331 1153L258 1129Z'),part(191,1097,165,111,'M194 1206L203 1121L274 1101L341 1111L351 1205Z')],
[642,827,693,960,681,1119,part(574,786,165,215,'M580 825L679 790L726 825L687 895L739 960L679 995Z'),part(632,914,103,222,'M652 937L700 918L734 955L705 1136L632 1113Z'),part(577,1084,150,106,'M578 1189L583 1111L653 1090L716 1091L719 1187Z')],
[767,727,893,940,928,1136,part(674,641,265,357,'M677 782L691 671Q811 615 854 730L880 826L890 887L939 925L889 996L799 917Z'),part(826,887,157,277,'M831 943L895 888L940 946L975 1136L881 1158Z'),part(846,1101,146,111,'M853 1206L852 1137L885 1119L961 1105L990 1151L989 1208Z')],
[472,745,486,904,464,1138,part(415,662,129,276,'M418 748L446 714L489 713L475 677L529 681L519 804L543 902L437 934Z'),part(403,838,178,321,'M431 891L521 841L579 857L579 999L490 1157L408 1145Z'),part(362,1095,153,128,'M367 1218L363 1142L426 1119L501 1102L514 1220Z')]]
shards=[[172,284,149,61],[101,488,139,54],[137,648,164,60],[774,494,175,59],[818,298,410,145]].map(([x,y,w,h])=>{
 const a=x-w/2,b=y-h/2
 const draw=part(a,b,w,h,w===410?'M614 303L840 227L1020 255L881 367L618 331Z':'M'+a+' '+b+'h'+w+'v'+h+'h-'+w+'Z')
 return {x,y,w,draw}
})
}
function pivot(x,y,r,f){at(x,y,r,()=>{g.translate(-x,-y);f()})}
const strikes=[[],[1.32],[1.46],[.88,1.11,1.34,1.57,1.8],[1.38],[1.31],[1.17,1.68],[1.14,1.5,1.86]]
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()))
 return index<0?0:index
}

// Place the first contact on the battle damage cue. Keep subsequent hits cosmetic.
function clock(n,ms){
 const first=strikes[n][0]
 return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440
}


// Draw the travelling stones on the shared battle overlay. Their home positions
// use the same pixel scale and time base as the stationary actor underneath.
if(window.scanbornMoves)window.scanbornMoves.psionyx=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source)
 if(!p?.width||!shards||!p.visible)return false
 const unit=p.width*zoom/900/scale
 const n=moveIndex(title)+1,t=clock(n,780*progress)
 g=ctx;g.save()
 try{
   g.scale(dx<0?-unit:unit,unit)
   g.translate(-191,-331)
   render(n,t,(performance.now()-p.start)/1000,191+Math.abs(dx)/unit,331+dy/unit+234,true)
 }finally{g.restore()}
 return true
}
function render(n,t,T,X,Y,overlay){
const k=T*pi/4,q=(a,b)=>smooth((t-a)/(b-a)),P=(a,b,d,e)=>q(a,b)-q(d,e),G=(v,d)=>Math.exp(-(((t-v)/d)**2))
const attack=n>0&&n<8,guard=n>=9&&n<=11,hit=n===8||n===10
const visits=strikes[n]||[]
let impact=visits.reduce((a,v)=>a+G(v,.073),0),charge=attack?P(.04,.64,visits.at(-1),2.34):0
let protect=guard?P(.08,.62,1.72,2.44):0,recoil=hit?P(.76,.89,.93,1.44)*(guard?.24:1):0
let rise=n===12?P(.1,1.14,2.42,3.72):0,dead=n===13?q(.34,2.14):0,rest=1-dead,b=sin(3*k)*rest

const S=.406,tx=191,ty=331
g.lineCap='round';g.lineJoin='round'
const power=(.24+.11*b+.55*charge+.41*rise+.36*protect)*rest
if(!overlay){
let dip=129*dead+28*recoil+12*protect,shift=58*recoil-32*dead
let angle=.018*b+.094*charge-.078*impact+.112*recoil-.06*protect+.24*rise-.27*dead
function leg(i){
 let [x,y,u,v,z,w,top,mid,paw]=legs[i]
 let a=x+shift,h=y+dip,m=u+(i<2?-1:1)*(i%2?44:31)*dead+shift*.64,o=v+dip*.53
 function limb(x,y,u,v,a,h,m,o,draw){
 let r=atan2(v-y,u-x)
 at(a,h,atan2(o-h,m-a),()=>{g.scale(hypot(m-a,o-h)/hypot(u-x,v-y),1);g.rotate(-r);g.translate(-x,-y);draw()})}
 let d='M'+a+' '+h+'L'+m+' '+o+'L'+z+' '+w
 line(d,ink,88);line(d,['#8c3d90','#632868','#933485','#aa48ab'][i],81)
 paw();limb(u,v,z,w,m,o,z,w,mid);limb(x,y,u,v,a,h,m,o,top)
}
at(X,Y,0,()=>{
 g.translate(-627,-1168)
 leg(0);leg(1)
 at(shift,dip,0,()=>{
 pivot(777,668,.084*sin(2*k)*rest-.07*rise+.095*charge+.12*recoil+.38*dead,brush)
 fill('M300 537L520 453L556 651L743 630L830 742L714 777L511 833L367 778Z','#8d418e')
 pivot(705,778,.017*b,()=>{
 trunk()
 glow(373,684,86,pink,power*.72)
 })
 })
 leg(2);leg(3)
 at(shift,dip-6*b,0,()=>{
 pivot(430,487,angle,()=>{
 const twitch=(a)=>rest*Math.exp(-(((T%8-a)/.084)**2))
 pivot(327,343,.13*(twitch(1.6)-twitch(1.77))+.023*b+.23*dead,ears[0])
 fill('M298 381L390 328L504 377L504 440L441 544L352 520L332 467Z','#ac4ead')
 head()
 pivot(465,383,.14*(twitch(1.89)-twitch(2.07)+twitch(5.45))-.023*b+.26*dead,ears[1])
 if(dead>.43||Math.abs(T%4-2.63)<.064){fill('M303 449Q330 405 423 387Q392 462 303 449','#682676');line('M308 445Q378 456 411 397',ink,8);line('M265 418L272 439',ink,7)}
 else glow(348,426,47,pink,power*.66)
 glow(311,379,57,amethyst,power)
 })
 })
},S)

 if(attack)return
}
const col=[pink,cyan,blue,gold,pink,'#ff94ed',cyan,amethyst][n]||cyan
function pose(i,u){
 let {x,y}=shards[i],a=i*tau/5,h=k+(u-t)*pi/4
 let A=X+(x-627)*S+5*sin(2*h+a),B=Y+(y-1168)*S+9*cos(3*h+a),R=.045*sin(2*h+a)
 let l=A,m=B,r=R,s=1,E=(b,d)=>smooth((u-b)/(d-b))
 function go(x,y,z,size,v){l+=(x-l)*v;m+=(y-m)*v;r+=(z-r)*v;s+=(size-s)*v}
 let j=i-2,F=E(.08,.7),D=E(.79,1.46),p=pi/2
 if(n===1){
 let b=i*p+u*4,f=E(.75,1.32),d=i===4?0:68-26*f
 go(426-236*f+cos(b)*d+52*E(1.32,1.69),331+sin(b)*d,.12,1,F)
 }else if(n===2){
 go(191+65*j,137,.13-p,i===4?.78:1.2,E(.03,.96))
 go(191+42*j,365-13*Math.abs(j),.13-p,1,D**2)
 }else if(n===3){
 let v=visits[i]
 go(455+i*9,325+j*76,.12+j*.27,1,E(.01,.49))
 go(175,331,.12+j*.27,1,E(v-.34,v))
 go(88,331-j*51,.12+j*.27,.7,E(v,v+.21))
 go(A,B,R,1,E(v+.24,v+.84))
 }else if(n===4){
 let b=i*p+pi/4,d=i===4?0:151
 go(i===4?442:191+d*cos(b),331+d*sin(b),i===4?.1:b+.1,1,E(.02,.82))
 go(191+cos(b)*d*.24,331+sin(b)*d*.24,.12,1,E(.92,1.38))
 }else if(n===5){
 go(i===4?381:473,i===4?331:331+(i-1.5)*89,i===4?.1:.1+(i-1.5)*.59,1,F)
 }else if(n===6||n===7){
 let b=a-1.57+(n===6?2.51*E(.8,1.28)-3.77*E(1.32,1.81):u*3.7),d=142-impact*51
 go(191+d*cos(b),331+d*sin(b),b+.11,i===4?.67:1.08,E(.02,.84))
 }
 if(attack)go(A,B,R,1,E(n===7?2.11:1.89,2.72))
 if(guard){
 let d=(i-1.5)*.66
 go(i===4?228:376-114*cos(d),338+(i===4?0:128*sin(d)),i===4?.11-p:d+.12,1,protect)
 l+=recoil*31
 }
 if(n===12)go(491+123*j,106+22*j*j,.1+j*.26,i===4?.85:1.13,rise)
 if(n===13){
 let f=E(.32+i*.085,1.3+i*.085),v=Math.max(0,u-1.3-i*.085)
 go([140,208,276,679,795][i],566-(i===4?17:0)-Math.abs(sin(v*11))*47*Math.exp(-v*5),.12+.035*j,.94,f*f)
 }
 return [l,m,r,s]
}
let pts=shards.map((_,i)=>pose(i,t))
function connect(i,j,w=2,color=col){line('M'+pts[i].slice(0,2)+'L'+pts[j].slice(0,2),color,w)}
if(attack){
 g.save();g.globalAlpha=P(.45,.86,1.89,2.21)
 if(n===1){let [x,y]=pts[4];glow(x,y,123,cyan,.67);ring(x,y,83,cyan,3);ring(x,y,90,white,1)}
 if(n===2)for(let [x,y] of pts)line('M'+x+' '+y+'v-95',blue+'66',7)
 if(n===4||n===6)for(let i=0;i<(n===4?4:5);i++)connect(i,(i+(n===4?1:2))%(n===4?4:5))
 if(n===4){
 g.globalAlpha=P(1.21,1.37,1.59,2.05)
 for(let w of [16,5,2])line('M233 126L186 250L207 247L164 344L197 330L128 500L216 307L187 315L225 231L202 237Z',w===2?white:pink+'79',w)
 }
 if(n===5){
 for(let i=0;i<4;i++)connect(i,4,3)
 glow(324,331,70,pink);star(324,331,49,white,t*6)
 g.globalAlpha=P(1.19,1.32,1.55,1.84)
 for(let w of [65,35,15])line('M327 331H'+(321-245*q(1.16,1.36)),w===15?white:pink+'85',w)
 }
 if(n===7){
 at(191,331,t*2,()=>{
 glow(0,0,180,amethyst,.81);disc(0,0,48,'#100b2e');ring(0,0,50,white)
 for(let i=0;i<3;i++)at(0,0,i*pi/3,()=>ring(0,0,126,blue,2,.44))
 })
 for(let v of visits){let f=(v-t)/.49;if(f>0&&f<1)ring(191,331,157*f,white,5*(1-f))}
 }
 g.restore()
 for(let v of visits)burst(tx,ty,(t-v)/.51,col,n===3?.65:1.14)
}
if(guard){
 g.save();g.globalAlpha=protect*.8
 let x=260+31*recoil
 at(x,338,0,()=>{
 for(let d of [147,136])ring(0,0,d,cyan,2,1)
 disc(0,0,136,'#4cbdff42')
 for(let i=0;i<6;i++)at(0,0,i*pi/3,()=>line('M0 -135L117 -67.5',white,2))
 },.35,1)
 g.restore()
}
if(hit)burst(n===8?368:211,338,(t-.78)/.46,n===8?'#ff8363':cyan,.83)
for(let i=0;i<5;i++){
 let {x,y,draw}=shards[i],[l,m,r,s]=pts[i]
 if(attack||guard){
 for(let j=1;j<=9;j++){
 let [a,b]=pose(i,t-j*.017),[u,v]=pose(i,t-(j-1)*.017)
 if(hypot(a-u,b-v)>1)line('M'+a+' '+b+'L'+u+' '+v,col+'67',16-j*1.6)
 }}
 glow(l,m,i===4?95:57,rise?gold:col,power*.63)
 at(l,m,r,()=>{g.translate(-x,-y);draw()},S*s)
 if(rise)star(l-21,m-12,rise*(14+10*sin(7*t+i)),gold,t)
}
}
function paintActor(p,now){
 g=p.ctx
 if(!shards)prepare(p.img)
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
   g.translate(-490,-334)
   render(n,t,T,490,568,false)
 }finally{g.restore()}
 if(n===13&&t>=2.7)p.settled=true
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
   }catch(err){detach(p);console.warn('Psionyx static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Psionyx"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Psionyx animation unavailable',e)}}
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

