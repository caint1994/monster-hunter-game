// Nebuloom. The spiral rotates inside the fixed shell, independent of the antennae.
;(()=>{
'use strict'
let g,body,feelers,galaxy,shade
const zoom=1.29
const pi=Math.PI,tau=pi*2,{sin,cos,atan2,hypot}=Math
const gold='#ffde95',blue='#b4aaff',white='#efffff',green='#c1ff27',ink='#151423'
const names=['Idle','Nebula Swipe','Surge Slam','Nebula Ray','Rift Breaker','Nebula Echo','Nebular Shield','Dream Current','Hit','Guard','Guarded hit','Shield','Victory','Defeat']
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
const violet='#923cff',pink='#ff8ceb',ice='#86dfff',amethyst='#af62ff'
function layer(w=768,h=w){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function prepare(src){
body=layer();const base=body.getContext('2d')
base.drawImage(src,0,0)
feelers=['M58 356L19 299V112H214V161L54 292L60 346Z','M75 329L97 211L266 108H389V184L244 268L122 304L92 348L85 345L83 325Z'].map(d=>{
 let a=layer(),b=a.getContext('2d'),p=new Path2D(d)
 b.clip(p);b.drawImage(src,0,0)
 base.save();base.clip(p);base.clearRect(0,0,768,768);base.restore()
 return a
})
// Sample the original spiral in its own tilted plane, feathering only its outer edge.
galaxy=layer(300);const gx=galaxy.getContext('2d')
gx.save();gx.translate(150,150);gx.scale(150/83,150/56);gx.rotate(.48);gx.drawImage(src,-582,-379);gx.restore()
const patch=layer(300),pg=patch.getContext("2d");pg.translate(300,300);pg.rotate(pi);pg.drawImage(galaxy,0,0);pg.resetTransform();pg.globalCompositeOperation="destination-in";let feather=pg.createLinearGradient(150,150,49,236);feather.addColorStop(0,"#ffffff00");feather.addColorStop(.41,"#ffffff00");feather.addColorStop(.84,"white");pg.fillStyle=feather;pg.fillRect(0,0,300,300);gx.drawImage(patch,0,0)
let mask=gx.createRadialGradient(150,150,0,150,150,150)
mask.addColorStop(0,'white');mask.addColorStop(.69,'white');mask.addColorStop(1,'#ffffff00')
gx.globalCompositeOperation='destination-in';gx.fillStyle=mask;gx.fillRect(0,0,300,300)
shade=layer();const shadow=shade.getContext("2d");shadow.drawImage(body,0,0);shadow.globalCompositeOperation="source-in";shadow.fillStyle="#191435";shadow.fillRect(0,0,768,768)
}
function fade(a,f){if(a<=0)return;g.save();g.globalAlpha*=Math.min(a,1);f();g.restore()}
function thread(d,w=4,col=violet){
 line(d,col+'37',w*4.4);line(d,col+'b4',w*2.1);line(d,'#ffe7ff',w*.63)
}
function orbit(x,y,r,phase,h=.34){
 at(x,y,phase,()=>{ring(0,0,r,'#cc98ffac',1.7,h)
 for(let i=0;i<4;i++){let a=phase*3+i*pi/2;star(r*cos(a),r*h*sin(a),i%2?5:10,i%2?pink:ice,-phase)}})
}
function nova(x,y,r,t){
 glow(x,y,2.3*r,violet,.8);disc(x,y,r,'#48199c')
 at(x,y,t,()=>g.drawImage(galaxy,-r,-r,2*r,2*r))
 ring(x,y,r,pink,2);star(x,y,r*.68,white,-t)
 orbit(x,y,r*1.35,-.58+.25*cos(t))
}
const strikes=[[],[1.14,1.39,1.64],[1.48],[1.26],[1.42],[1.08,1.46,1.84],[1.63],[1.37,1.74]]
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
if(window.scanbornMoves)window.scanbornMoves.nebuloom=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source)
 if(!p?.width||!galaxy||!p.visible)return false
 const unit=p.width*zoom/900/scale
 const n=moveIndex(title)+1,t=clock(n,780*progress)
 g=ctx;g.save()
 try{
   g.scale(dx<0?-unit:unit,unit)
   g.translate(-191,-331)
   render(n,t,(performance.now()-p.start)/1000,191+Math.abs(dx)/unit,331+dy/unit+237,true)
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

const S=.764,tx=191,ty=331
g.lineCap='round';g.lineJoin='round'
let lift=rise*39,dx=25*recoil,dy=12*recoil-lift+dead*42
let cx=X+dx+198*S,cy=Y+dy-321*S
if(!overlay){
let spark=charge+.76*rise+.64*protect
let f=T%8,blink=(v)=>smooth((f-v)/.082)-smooth((f-v-.12)/.098)
let close=Math.max(blink(2.1),blink(5.65),blink(5.97),recoil,dead)
let phase=k-(n===13?Math.max(0,t-1.8)*pi/4:0)+charge*.85+rise*.65
// Fixed shell. Only the recessed star field and the jointed feelers move.
at(X+dx,Y+dy,0,()=>{
 g.translate(-384,-700)
 for(let i=0;i<2;i++){
 let x=i?83:57,y=i?329:355
 let a=i?.045*sin(k*3+.55)+.023*cos(k*5):.067*sin(k*2)+.025*sin(k*7)
 let twitch=Math.exp(-(((f-(i?4.42:4.18))/.17)**2))
 at(x,y,(a-.11*twitch-.11*rise+charge*.072+.115*recoil)*rest+(i?.27:-.14)*dead,()=>g.drawImage(feelers[i],-x,-y))
 }
 g.drawImage(body,0,0)
 g.save()
 g.clip(new Path2D('M447 378Q507 302 639 297L677 290Q717 304 730 366L688 441L591 455Q522 409 447 378Z'))
 at(582,379,-.48,()=>{
 at(0,0,phase,()=>g.drawImage(galaxy,-150,-150),1)
 for(let j=0;j<24;j++){
 let a=phase*(j%3+1)+j*2.4,r=24+(j*61)%110
 star(r*cos(a),r*sin(a),(2+4*(.5+.5*cos(3*k+j)))*rest+.1,j%2?ice:white,.48)
 }
 },.68,.445)
 glow(582,379,81,pink,.2+.11*sin(3*k)+spark*.53)
 fade(dead*.78,()=>disc(582,379,118,'#301453'))
 g.restore()
 if(close>0){
 g.save()
 g.clip(new Path2D('M74 417Q108 364 175 366Q157 377 149 411Q127 444 89 429Z'))
 let lid=g.createLinearGradient(94,385,109,434);lid.addColorStop(0,'#e898da');lid.addColorStop(1,'#ffe6ee')
 if(close>.82){fill("M67 403L172 371L165 448H65Z", "#ffe6ee")}
 let y=357+close*66
 fill('M65 350H188V'+(y-29)+'Q116 '+(y+13)+' 67 '+y+'Z',lid)
 line('M72 '+y+'Q116 '+(y+13)+' 171 '+(y-29),ink,6)
 g.restore()
 }
 glow(601,176,53,violet,.09+spark*.75)
 glow(64,359,38,pink,spark*.68)
 fade(dead*.38,()=>{g.globalCompositeOperation='source-atop';g.drawImage(shade,0,0)})
},S)
}
function shield(x,y,z,r){
 fade(z,()=>at(x,y,0,()=>{
 glow(0,0,175,violet,.5);disc(0,0,147,'#8850ed44')
 ring(0,0,147,amethyst,5);ring(0,0,139,white,1.5)
 for(let j=0;j<8;j++)at(0,0,j*pi/4+t*.42,()=>{
 line('M0 -137L96 -96L0 -67Z','#eecaffae',2);star(0,-137,11,white)
 })
 star(0,0,54,pink);ring(0,0,67,pink)
 },.4*r,r))
}
if(overlay){
 const ox=Math.max(261,X-299),oy=313
 let fuel=P(.08,.57,.79,1.27)
 fade(fuel,()=>{
 for(let i=0;i<3;i++){
 let d='M'+cx+' '+cy+'Q'+(X-15+26*i)+' '+(35+41*i)+' '+ox+' '+oy
 thread(d,2,i===1?pink:violet)
 let u=(t*1.5+i/3)%1,v=1-u
 star(cx*v*v+2*v*u*(X-15+26*i)+ox*u*u,cy*v*v+2*v*u*(35+41*i)+oy*u*u,14,white)
 }
 nova(ox,oy,12+25*q(.09,.74),t*4)
 })
 if(n===1){
 for(let j=0;j<3;j++){
 let v=visits[j],u=q(v-.54,v+.21),x=ox-(ox-105)*u
 fade(P(v-.52,v-.26,v+.01,v+.34),()=>at(x,oy+18*j-19,-.48+j*.48,()=>{
 glow(0,0,107,violet,.75)
 fill('M36 -127Q-150 0 36 127Q-70 0 36 -127','#c184ff')
 thread('M36 -127Q-150 0 36 127',6)
 for(let i=0;i<13;i++)star(-41+i*9,98*sin(3*i+5*t),9-i*.53,pink)
 }))
 }}
 if(n===2){
 let u=q(.56,1.48),x=ox-(ox-191)*u,y=oy-208*sin(pi*u)+28*u
 fade(P(.48,.72,1.48,1.67),()=>{
 for(let i=15;i>=1;i--){let a=q(.56+i*.014,1.48+i*.014);glow(ox-(ox-191)*a,oy-208*sin(pi*a)+28*a,62-i*2,violet,.42)}
 nova(x,y,33+23*u,t*5)
 })
 fade(P(1.43,1.55,1.61,2.18),()=>{for(let i=0;i<3;i++)ring(191,432,16+i*27+103*q(1.44,2.15),pink,3,.21)})
 }
 if(n===3){
 let a=P(.94,1.29,1.66,2.01)
 fade(a,()=>{
 let x=ox-(ox-191)*q(.97,1.26)-80*q(1.26,1.4)
 thread('M'+ox+' 313L'+x+' 339',19,violet)
 for(let j of [-1,1]){
 let d='M'+ox+' 313'
 for(let i=1;i<=46;i++){let u=i/46;d+='L'+(ox+(x-ox)*u)+' '+(313+26*u+j*22*sin(u*15-14*t))}
 thread(d,2.7,pink)}
 for(let i=0;i<5;i++)orbit(ox-(ox-x)*i/5,313+5*i,37,pi/2+.09*cos(i+t*6),.26)
 nova(ox,313,34,t*6)
 })}
 if(n===4){
 let u=q(.61,1.37)
 fade(P(.53,.93,1.68,2.16),()=>{
 at(191,331,.37,()=>{
 let h=164*u,w=12+37*G(1.47,.23)
 let d='M0 '+(-h)+'L'+(-w)+' -31L-9 -40L'+(-w*.6)+' 42L0 '+h+'L'+w+' 11L12 14L'+(.61*w)+' -63Z'
 glow(0,0,193,violet,.87);thread(d,5,pink);fill(d,'#14082f')
 for(let i=0;i<22;i++)star(sin(i*3.3)*w*.46,h*.65*sin(i*2.4+t),3+i%4,white)
 for(let i of [-1,1])star(0,i*h,27,white)
 })
 for(let i=0;i<14;i++){let r=174*((t+i*.072)%1),a=i*2.4;star(191+r*cos(a),331+r*sin(a),10,pink,a)}
 })}
 if(n===5){
 for(let [j,v] of visits.entries()){
 let u=q(v-.64,v+.36)
 fade(P(v-.6,v-.34,v,v+.35),()=>at(ox-(ox-191)*q(v-.64,v)-80*q(v,v+.36),328,0,()=>{
 for(let i=0;i<3;i++){let r=30+u*91-i*8;ring(i*10,0,r,i?amethyst:white,3,.99)}
 for(let i=0;i<10;i++)star(98*u*cos(i*.628+t*3),98*u*sin(i*.628+t*3),13,pink)
 },.45,1))
 }}
 if(n===6){
 let a=P(.18,.76,1.84,2.38),u=q(.94,1.71)
 shield(ox,336,a,1)
 shield(ox-(ox-177)*u,336,P(.89,1.13,1.65,2.06),.7+.36*u)
 for(let j=0;j<6;j++)fade(a,()=>{let p=q(.82+j*.045,1.49+j*.045);star(ox-p*(ox-191),336+(1-p)*(j-2.5)*45,15,white)})
 }
 if(n===7){
 fade(P(.56,1.15,1.87,2.41),()=>{
 for(let j=0;j<2;j++){
 let d=''
 for(let i=0;i<=64;i++){
 let u=i/64*q(.63,1.48),x=ox-(ox-148)*u,y=313+22*u+sin(u*8-6*t+pi*j)*54*sin(pi*u)
 d+=(i?'L':'M')+x+' '+y
 if(i%5===0)star(x,y,11,white)
 }
 thread(d,10,j?pink:violet)
 }
 nova(191,331,76*q(.88,1.53),t*3)
 })
 for(let i=0;i<18;i++){
 let u=(t-1.42-i*.027)/.83
 if(u<0||u>1)continue
 let x=191+(cx-191)*u,y=331+(cy-331)*u+sin(pi*u)*(162+48*sin(i*2.4))
 glow(x,y,30,amethyst,.72);star(x,y,12+i%6,i%2?ice:white,t)
 }
 fade(P(2,2.37,2.53,2.8),()=>{glow(cx,cy,103,pink,.84);orbit(cx,cy,110,-.33);star(cx,cy,42,white)})
 }
 for(let v of visits){
 let z=(t-v)/.58
 burst(tx,ty,z,amethyst,visits.length>1?.66:.94)
 if(z>=0&&z<1)fade(1-z,()=>{for(let i=0;i<18;i++){
 let a=i*2.4,r=(80+4*i)*Math.sqrt(z)
 star(191+r*cos(a),331+r*sin(a),11-i%5,i%2?pink:ice,a+t)
 }})
 }
}
if(guard)shield(178+dx,366,protect,n===11?1.25:1)
if(hit)burst(n===8?265:127,365,(t-.78)/.46,n===8?'#ff8363':ice,.8)
fade(rise,()=>{
 for(let i=0;i<29;i++){
 let u=(t*.49+i*.38)%1
 star(158+i*213%681,562-u*427,17*sin(pi*u),i%2?gold:pink,t*.5)
 }
 orbit(cx,cy,129,-.46)
 star(cx,cy,41,white)
})
}
function paintActor(p,now){
 g=p.ctx
 if(!galaxy)prepare(p.img)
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
   g.translate(-496,-341)
   render(n,t,T,496,578,false)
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
   }catch(err){detach(p);console.warn('Nebuloom static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Nebuloom"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Nebuloom animation unavailable',e)}}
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

