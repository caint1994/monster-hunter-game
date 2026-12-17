// Astralume V2. Four separately hinged paddles and a breakable crown.
;(()=>{
'use strict'
let g,body,crown,far,back,lead,hind,tail,fin,shards
const zoom=1.32
const pi=Math.PI,tau=pi*2,{sin,cos,atan2,hypot}=Math
const gold='#ffde95',blue='#b4aaff',white='#efffff',green='#c1ff27',ink='#151423'
const names=['Idle','Astral Impact','Surge Slam','Cosmic Collapse','Rift Breaker','Astral Harmonics','Astral Renewal','Constellation Fall','Hit','Guard','Guarded hit','Shield','Victory','Defeat']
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
function thread(d,w=4,col=sun){
 line(d,col+'37',w*4.4);line(d,col+'b4',w*2.1);line(d,'#fffde9',w*.63)
}
function orbit(x,y,r,phase,h=.34){
 at(x,y,phase,()=>{ring(0,0,r,'#ffdf8dbc',1.7,h)
 for(let i=0;i<4;i++){let a=phase*3+i*pi/2;star(r*cos(a),r*h*sin(a),i%2?5:10,i%2?pink:ice,-phase)}})
}
const sun='#ffad31',ice='#85edff',pink='#ff92c4',amethyst='#9976ff'
function layer(){let a=document.createElement('canvas');a.width=a.height=768;return a}
function joint(x,y,a,f){at(x,y,a,()=>{g.translate(-x,-y);f()})}
function piece(img,x,y,a){joint(x,y,a,()=>g.drawImage(img,0,0))}
function prepare(src){
body=layer();const base=body.getContext('2d');base.drawImage(src,0,0,768,768)
function separate(d,img=body){
 let p=new Path2D(d),a=layer(),b=a.getContext('2d'),h=img.getContext('2d')
 b.clip(p);b.drawImage(img,0,0);h.save();h.clip(p);h.clearRect(0,0,768,768);h.restore()
 return a
}
const topEdge='M107 133L130 154L140 156Q140 144 157 136Q172 128 173 114Q193 130 182 156L192 158Q211 155 230 157Q251 128 289 125L324 121Q320 147 287 160Q269 164 258 176L278 181L301 169L327 186L360 178L381 165L389 146'
crown=separate(topEdge+'V0H107Z')
// Extend the hidden forehead beneath the central point after the crown falls.
base.save();base.clip(new Path2D('M197 158L225 157L219 171L205 171Z'));base.fillStyle='#fff4fa';base.fillRect(196,157,31,16);base.restore()
far=separate('M142 419L164 407Q164 384 175 360L201 382L208 422L227 468L230 561L129 563Z')
back=separate('M329 467Q367 462 394 452L406 480L412 557L328 562Z')
lead=separate('M222 558L231 484L269 458Q277 425 276 404Q274 364 298 365Q321 366 320 417L313 464L328 486L327 564Z')
hind=separate('M411 414Q417 376 444 388Q464 397 464 429L503 499L504 558L415 558L424 462Q411 439 411 414')
tail=separate('M462 328L478 247L514 181L768 180V768H202V569L385 557L488 557L554 560L579 521L577 481L542 422L477 435L465 414Q511 368 462 328')
fin=separate('M183 533L415 551L541 554Q671 531 688 441L721 580L702 757L443 768H189Z',tail)
// Break the original halo into irregular cells so every fragment keeps its own highlights.
shards=[]
for(let row=0;row<4;row++)for(let j=0;j<7;j++){
 function grid(i,k){return [90+45*i+13*sin(i*32+k*53),-15+54*k+13*cos(i*66+k*23)]}
 let pts=[grid(j,row),grid(j+1,row),grid(j+1,row+1),grid(j,row+1)]
 let x=90+j*45+22,y=row*54+12,a=document.createElement('canvas'),h=a.getContext('2d')
 a.width=a.height=96;h.translate(48-x,48-y);h.clip(new Path2D('M'+pts.join('L')+'Z'));h.drawImage(crown,0,0);shards.push({x,y,a})
}
}
const strikes=[[],[1.25],[1.49],[1.66],[1.43],[1.13,1.49,1.85],[1.39],[1.12,1.32,1.52,1.72,1.92]]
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
if(window.scanbornMoves)window.scanbornMoves.astralume=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source)
 if(!p?.width||!shards||!p.visible)return false
 const unit=p.width*zoom/900/scale
 const n=moveIndex(title)+1,t=clock(n,780*progress)
 g=ctx;g.save()
 try{
   g.scale(dx<0?-unit:unit,unit)
   g.translate(-191,-331)
   render(n,t,(performance.now()-p.start)/1000,191+Math.abs(dx)/unit,331+dy/unit+249,true)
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

const S=.666,tx=191,ty=331
g.lineCap='round';g.lineJoin='round'
let f=T%8,blink=v=>smooth((f-v)/.09)-smooth((f-v-.12)/.1)
let close=Math.max(blink(1.8),blink(5.32),blink(5.67),recoil,dead)
let wave=sin(2*k),energy=charge+rise+.65*protect
let ax=X+30*recoil,ay=Y-249+15*wave*rest-32*rise+32*dead+9*recoil
if(!overlay){
at(ax,ay,.018*cos(k*2)*rest+.066*charge-.054*impact+.08*rise-.14*dead,()=>{
 g.translate(-384,-384)
 let swim=(1-.67*protect)*rest
 joint(490,376,.031*sin(2*k-.72)*swim-.033*rise+.031*dead,()=>{
 g.drawImage(tail,0,0)
 piece(fin,651,525,.056*sin(2*k-1.76)*swim-.023*dead-.018)
 })
 // Let each paddle trail its shoulder. Keep the far pair behind the belly.
 let beat=sin(2*k+.5)*swim
 piece(back,367,461,.006-.078*beat-.005*dead)
 fill('M168 401L176 365L210 383L237 416L272 399L292 369L407 381L469 355L497 354L481 411L453 417L420 439L351 462L311 462L279 459L252 448L219 426L200 409Z','#ccabd6')
 piece(far,185,390,.151+.114*beat+.225*protect+.098*rise)
 at(321,322,0,()=>g.drawImage(body,-321,-322),1+.006*b,1+.015*b)
 piece(hind,438,418,-.096+.097*sin(2*k+.74)*swim-.039*dead)
 piece(lead,297,392,.026+.081*sin(2*k+3.64)*swim+.169*protect+.036*rise)
 if(close>0){
 g.save();g.clip(new Path2D('M149 247Q172 195 241 207L208 256L153 254Z'))
 let y=199+close*52
 fill('M145 190H241V'+(y-33)+'Q202 '+(y+7)+' 148 '+y+'Z','#fff1fc')
 line('M154 '+y+'Q196 '+(y+6)+' 231 '+(y-32),ink,5)
 g.restore()
 fade(close,()=>{fill('M107 239L116 212L122 224L117 239Z','#fff2fc');line('M107 239L118 231',ink,3)})
 }
 glow(216,376,46,gold,(.21+.12*b+energy*.55)*rest)
 glow(154,191,34,gold,.65*energy)
 if(n!==13||t<.96){
 g.drawImage(crown,0,0)
 glow(225,87,58+energy*20,gold,.19+.12*b+.52*energy+(n===13?G(.92,.11):0))
 }else{
 let u=t-.96
 fade(1-q(1.6,2.52),()=>shards.forEach(({x,y,a},j)=>{
 let xx=x+(x-218)*u*.84+sin(j*35)*u*72,yy=y-(55+j%5*29)*u+263*u*u
 at(xx,yy,sin(j*24)*u*6,()=>g.drawImage(a,-48,-48),1-.37*u)
 star(xx,yy,7+6*sin(j+9*u),gold,u)
 }))
 burst(225,86,u/.47,gold,.89)
 }
},S)
}
const sx=ax-S*161,sy=ay-S*296,ox=Math.max(280,ax-291),oy=295
function halo(x,y,r,angle){
 at(x,y,angle,()=>{
 ring(0,0,r,gold,2);ring(0,0,.89*r,white,1)
 for(let j=0;j<8;j++)at(0,0,j*pi/4,()=>{line('M0 '+(-r)+'L'+r+' 0','#fff0b983',1.3);star(0,-r,j%2?6:13,gold)})
 })
}
function comet(x,y,r,a){
 glow(x,y,2.4*r,sun,.82);glow(x,y,r,white)
 star(x,y,r*1.4,white,a);star(x,y,r,gold,-a)
}
function shield(x,y,z){
 fade(z,()=>at(x,y,0,()=>{
 disc(0,0,146,'#fff0a32e');glow(0,0,166,gold,.48)
 halo(0,0,148,t*.6);halo(0,0,92,-t*.72);star(0,0,78,gold)
 },.46,1))
}
if(overlay){
 let fuel=P(.05,.67,.84,1.3)
 fade(fuel,()=>{
 glow(sx,sy,67,gold);halo(sx,sy,46,t)
 for(let i of [-1,1]){
 let hx=ox-66*i,hy=sy+45
 thread('M'+sx+' '+sy+'Q'+hx+' '+hy+' '+ox+' '+oy,2.3)
 for(let j=0;j<6;j++){let u=(t*1.33+j/6)%1,v=1-u;star(v*v*sx+2*u*v*hx+u*u*ox,v*v*sy+2*v*u*hy+u*u*oy,8,white)}
 }
 comet(ox,oy,29,t)
 })
 if(n===1){
 fade(P(.51,.79,1.29,1.65),()=>{
 for(let j=0;j<14;j++){
 let u=q(.64+.012*j,1.25+.012*j)
 let x=ox-(ox-191)*u,y=295+36*u-72*sin(pi*u)
 if(!j){comet(x,y,44,t*4);orbit(x,y,53,2*t)}
 else star(x,y,25-j*1.6,gold,t)
 }
 })
 }
 if(n===2){
 fade(P(.41,.86,1.54,1.91),()=>{
 let y=123+223*q(1.13,1.49)
 at(191,121,0,()=>halo(0,0,109,2*t),1,.29)
 for(let i=-2;i<=2;i++){
 let x=191+i*36
 thread('M'+x+' 121V'+(y-9*Math.abs(i)),i?6:16)
 star(x,y-9*Math.abs(i),i?29:55,white)
 }
 })
 fade(P(1.46,1.59,1.7,2.13),()=>ring(191,409,168*q(1.46,2.1),gold,5,.23))
 }
 if(n===3){
 fade(P(.47,.92,1.69,2.08),()=>{
 let r=152-146*q(1.04,1.68)
 for(let i=0;i<8;i++)at(191,331,i*pi/4+t*2,()=>{
 thread('M'+r+' 0q35 -11 56 -49',3,i%2?sun:ice)
 comet(r,0,13,t)
 })
 orbit(191,331,r,t);halo(191,331,r,-t)
 })
 }
 if(n===4){
 fade(P(.67,1.27,1.59,2.07),()=>{
 for(let i of [-1,1])at(191,331,.7*i,()=>{
 let h=181*q(.71,1.36)
 thread('M0 '+(-h)+'V'+h,11)
 star(0,-h,28,white);star(0,h,28,white)
 for(let j=0;j<11;j++){let z=q(1.26,2.13);star(sin(j*4)*z*128,h*(j-5)/6,11,gold,t)}
 })
 })
 }
 if(n===5){
 for(let [i,v] of visits.entries()){
 let u=q(v-.52,v),x=ox-(ox-191)*u
 fade(P(v-.6,v-.29,v,v+.37),()=>{
 at(x,331-36*(1-u),0,()=>halo(0,0,47+u*67,t*1.8),.47,1)
 for(let side of [-1,1]){
 let d=''
 for(let j=0;j<=40;j++){let a=j/40;d+=(j?'L':'M')+(ox-(ox-191)*u*a)+' '+(oy+36*a+side*34*sin(a*11-t*6))}
 thread(d,2,i%2?ice:sun)
 }
 })
 }
 }
 if(n===6){
 fade(P(.36,.83,1.54,1.91),()=>{
 halo(191,331,118*q(.3,1.12),-t*.8)
 for(let i=0;i<7;i++)at(191,331,i*tau/7+t,()=>{
 let r=107*(1-q(1,1.47))
 fill('M0 0Q-53 -53 0 -'+(r+10)+'Q53 -53 0 0','#ffe38767')
 star(0,-r,22,white,t)
 })
 })
 fade(P(1.31,1.87,2.14,2.66),()=>{
 orbit(ax,ay,189,-.18,.46)
 for(let i=0;i<17;i++){
 let u=(i*.276+t*.81)%1,x=ax+sin(i*4.51)*174,y=ay+123-u*223
 star(x,y,18*sin(pi*u),ice);glow(x,y,23,gold,.53)
 }
 })
 }
 if(n===7){
 let pts=visits.map((v,j)=>[76+j*65,117+[51,0,46,21,63][j]])
 fade(P(.14,.75,1.76,2.13),()=>{
 thread('M'+pts.join('L'),2.2)
 for(let [x,y] of pts)comet(x,y,17,t)
 })
 for(let [i,v] of visits.entries()){
 let [x,y]=pts[i]
 fade(P(v-.46,v-.22,v,v+.18),()=>{
 let u=q(v-.38,v)
 thread('M'+x+' '+y+'L'+(x+(191-x)*u)+' '+(y+(331-y)*u),6)
 comet(x+(191-x)*u,y+(331-y)*u,23,t)
 })
 for(let j=0;j<5;j++){
 let u=(t-v-j*.032)/.74
 if(u>0&&u<1){
 let x=191+(ax-191)*u,y=331+(ay-331)*u+(89+35*sin(i*5))*sin(pi*u)
 star(x,y,11,gold);glow(x,y,21,ice,.48)
 }
 }
 }
 }
 for(let v of visits){
 let z=(t-v)/.57
 burst(tx,ty,z,gold,visits.length===1?1.06:.58)
 if(z>0&&z<1)fade(1-z,()=>{for(let j=0;j<19;j++){
 let r=(65+j*5)*Math.sqrt(z)
 star(191+r*cos(j*2.4),331+r*sin(j*2.4),11-j%5,j%2?gold:ice,t)
 }})
 }
}
if(guard)shield(207+recoil*21,338,protect)
if(hit)burst(n===8?299:145,338,(t-.78)/.46,n===8?'#ff8363':gold,.8)
fade(rise,()=>{
 for(let j=0;j<28;j++){let u=(t*.48+j*.31)%1;star(158+j*219%671,575-u*495,19*sin(pi*u),j%2?gold:ice,t*.4)}
 comet(sx+13,sy-8,27,t)
 orbit(ax,ay,246,-.19,.55)
})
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
   g.translate(-493,-342)
   render(n,t,T,493,591,false)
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
   }catch(err){detach(p);console.warn('Astralume static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Astralume"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Astralume animation unavailable',e)}}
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

