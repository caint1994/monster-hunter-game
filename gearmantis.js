// Gearmantis. Rebuild both complete gear rims behind independently articulated scythes.
;(()=>{
'use strict'
let g,skull,ant1,ant2,torso,bottom,wings,near,far,link,hub,legs
const pi=Math.PI,tau=pi*2,{sin,cos,atan2,hypot}=Math
const gold='#ffbf42',green='#7ef8a6',blue='#82f2ee',white='#fffadd',ink='#25141b'
const names=['Idle','Gear Slash','Surge Slam','Gear Pulse','Rift Breaker','Ratchet Split','Gear Bulwark','Flywheel Slash','Hit','Guard','Guarded hit','Shield','Victory','Defeat']
function draw(a,x,y){g.drawImage(a,x,y,a.width/2,a.height/2)}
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
// Complete rims and spokes behind the fixed arm bearings.
function wheel(x,y,r,angle,count=12){
 at(x,y,angle,()=>{
 const metal=g.createLinearGradient(-63,-53,60,68)
 ;['#ad5b14','#ffe398','#d68c23','#ffe185','#ab5916'].forEach((s,i)=>metal.addColorStop(i/4,s))
 disc(0,0,55,ink);disc(0,0,45,'#452832')
 for(let i=0;i<8;i++)at(0,0,i*pi/4,()=>{line('M0 0H46',ink,13);line('M0 0H46',metal,9);line('M0 -3H46',white,1)})
 let rim=new Path2D()
 for(let i=0;i<count;i++)for(let [z,d] of [[-.5,55],[-.32,55],[-.25,67],[.25,67],[.32,55]]){
 let a=(i+z)*tau/count;rim.lineTo(d*cos(a),d*sin(a))}
 rim.closePath();rim.moveTo(41,0);rim.arc(0,0,41,0,tau,true);g.fillStyle=metal;g.fill(rim,'evenodd');g.lineWidth=2;g.strokeStyle=ink;g.stroke(rim)
 ring(0,0,43,'#fff4ba',1.3);disc(49,0,4,ink);disc(49,0,2,white);bolt(0,0,20);line('M-10 7L10 -7','#8a450e',3)
 },r/67,r/65)
}
function prepare(source){
function part(d,x,y,w,h){
 let a=document.createElement('canvas');a.width=w*2;a.height=h*2;let b=a.getContext('2d');b.scale(2,2);b.translate(-x,-y);b.clip(new Path2D(d));b.drawImage(source,0,0,627,627);return ()=>draw(a,x,y)
}
skull=part('M89 154L101 140L147 98L218 86L264 97L215 154L192 149L160 169L112 209L95 186Z',87,81,180,133)
ant1=part('M97 156L88 74L131 15L176 6L203 32L195 36Q142 24 106 155Z',86,6,122,154)
ant2=part('M111 164L134 106Q190 -4 283 6L289 44Q207 -11 119 165Z',105,2,188,167)
torso=part('M155 165L180 145L222 174L238 192L252 188L239 244L225 260L210 259L205 243L192 201Z',152,139,124,197)
bottom=part('M200 380L230 322L253 317L298 299L326 305L319 339L308 353L304 382L326 427L354 464L335 494L258 443L242 426L242 387L232 365Z',196,292,281,224)
wings=part('M322 315L496 290L604 458L562 454L471 415L450 382L393 372L350 361L322 344Z',315,287,294,178)
near=part('M183 230L191 267L175 303L173 328L156 332L137 368L113 423L105 451L112 480L79 451L81 343L126 281L139 261L176 229Z',75,225,129,260)
far=part('M107 228L97 250L90 267L92 305L68 350L56 404L61 478L6 473L0 261L80 193L105 200Z',0,190,112,297)
link=part('M181 248L200 257L245 264L254 268L254 288L222 317L191 303L175 302Z',170,248,92,76)
hub=part('M240 323L254 310L275 310L285 339L271 361L245 356Z',237,305,54,60)
legs=[
 [232,378,162,395,66,564,part('M162 383L204 406L224 362L241 364L244 391L206 446L160 408Z',155,357,98,94),part('M58 514L86 481L98 460L111 481L112 444L128 415L153 358L174 370L175 415L159 464L128 491L89 536L62 527Z',50,355,136,190),part('M72 508L92 525L78 584L13 607L20 570Z',8,500,92,113)],
 [275,441,231,451,185,531,part('M230 438L248 437L269 429L284 451L227 466Z',218,422,70,50),part('M225 430L234 449L238 465L218 493L198 515L191 532L174 527L192 483Z',166,425,81,120),part('M177 521L196 520L187 551L131 555L153 535Z',128,514,72,48)],
 [311,367,345,395,402,542,part('M290 352L314 345L349 389L327 424L303 400Z',285,339,73,93),part('M345 371L387 388L397 488L416 537L388 547L380 518L357 495L326 432L326 405Z',320,365,100,189),part('M390 528L411 520L466 618L446 621L390 581Z',382,515,90,110)],
 [404,452,475,455,543,532,part('M409 448L432 454L467 436L483 448L469 470L416 482Z',396,428,95,60),part('M477 438L501 441L556 527L534 541L502 511L492 511L470 476Z',464,433,98,115),part('M534 523L551 519L619 580L622 590L554 579Z',527,510,99,86)]]
}
function rotate(x,y,a){return [x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()))
 return index<0?0:index
}

// Place the first contact on the battle damage cue. Keep subsequent hits cosmetic.
const strikes=[[],[1.28],[1.36],[1.13,1.57],[1.18],[1.11,1.66],[1.39],[1.05,1.48,1.91]]
function clock(n,ms){
 const first=strikes[n][0]
 return ms<=340?first*ms/340:first+(ms-340)*(3.4-first)/440
}
if(window.scanbornMoves)window.scanbornMoves.gearmantis=function(ctx,title,progress,dx){
 const n=moveIndex(title)+1,t=clock(n,progress*780),visits=strikes[n],attack=true
 const q=(a,b)=>smooth((t-a)/(b-a))
 g=ctx;g.save()
 try{
   g.scale(dx<0?-.38:.38,.38)
   g.translate(-168,-328)
if(attack){
 const hue=[0,green,gold,blue,'#ff7842',white,gold,green][n]
 visits.forEach((v,i)=>{
 let p=(t-v+.048)/.195,side=(n===5||n===7)&&i%2?-1:1
 if(p>0&&p<1){
 g.save();g.globalAlpha=sin(p*pi)
 at(174,262+132*p,-.55+.85*p,()=>{
 if(n!==3&&n!==6){
 fill('M-31 -114Q-75 12 101 95Q-50 1 -31 -114',hue)
 line('M-31 -114Q-75 12 101 95',white,3)
 }
 },.74,.84)
 g.restore()
 }
 let z=(t-v+.014)/.47
 if(z>=0&&z<=1){
 g.save();g.globalAlpha=(1-z)**1.3
 if(n===2){ring(186,513,174*Math.sqrt(z),gold,6,.15);ring(186,510,99*Math.sqrt(z),white,2,.17)}
 if(n===3)for(let j=0;j<3;j++)ring(161,325,15+(j+1)*44*z,blue,4-3*z)
 if(n===4)at(155,325,.41,()=>{line('M0 -120L-25 -44L12 -7L-17 39L8 119',hue,13);line('M0 -120L-25 -44L12 -7L-17 39L8 119',white,4)})
 if(n===5)for(let j of [-1,1])line('M'+(155+j*(18+51*z))+' 244l'+(-j*53)+' 163',white,6)
 if(n===6){ring(185,324,85*z,gold,5,1.39);ring(185,324,92*z,white,2,1.39)}
 if(n===7)for(let j=0;j<3;j++)at(155,322,j*tau/3+z*4,()=>line('M0 -100Q83 -100 100 0',green,4))
 g.restore()
 }
 burst(174,327,z,hue,n===2?.82:visits.length>1?.42:.55)
 })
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
   // Lock both gears to the defeat instant while the knees and scythes settle.
   if(!p.win)T=(p.result-p.start)/1000
 }else if(last===p.hit&&age<600){
   n=p.protectedHit?(p.shield?11:10):8;t=.49+age*.00285
 }else if(last===p.guard&&age<900){
   n=p.shield?11:9;t=age*.0024
 }else if(last===p.attack&&age<780){
   n=p.move+1;t=clock(n,age)
 }
const k=T*pi/4
const attack=n>0&&n<8,win=n===12,lost=n===13,guard=n===9||n===10||n===11,hit=n===8||n===10
const q=(a,b)=>smooth((t-a)/(b-a)),P=(a,b,d,e)=>q(a,b)-q(d,e),G=(v,d)=>Math.exp(-(((t-v)/d)**2))
// Contact times correspond to the leading edge passing through the target.
const visits=strikes[n]||[]
let flight=attack?P(.16,.94,2.28,3.22):0,steps=attack?P(.15,.38,.75,.95)+P(2.28,2.46,3.04,3.23):0
let impact=visits.reduce((s,v)=>s+G(v,.067),0),braced=guard?P(.04,.42,1.41,2):0,ouch=hit?P(.45,.58,.64,1.29)*(guard?.34:1):0
let rise=win?P(.2,.92,2.35,3.58):0,dead=lost?q(.17,1.92):0,rest=1-dead,breath=sin(k*3)*rest,wind=attack?P(0,.29,.46,.81):0
let jump=n===2?P(.6,1.01,1.04,1.36):0
let roll=attack?flight*12:0,dip=5*breath+29*braced+dead*52+ouch*18-rise*12+wind*16+impact*12-steps*9*Math.abs(sin(roll))
let lean=.018*breath-.095*flight+.097*wind+.12*ouch-.12*braced+.10*rise-.285*dead
let speed=T,shaft=speed*pi/2+(attack?tau*2*q(.32,2.62):0)+(win?tau*q(.16,2.25):0)

 const drive=flight
 const sx=382+ouch*43+wind*17-impact*14,sy=460,S=1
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
   x=drive*Math.sign(dx)*Math.max(0,Math.abs(dx)-p.width*(218/.56-68)/900)
   y=drive*(b.top+b.height/2-a.top-a.height/2+p.width*65/900)
   if(!p.raised){p.z=p.side.style.zIndex;p.side.style.zIndex='4';p.raised=true}
 }else restore(p)
 p.canvas.style.setProperty('transform','translate(-50%,-50%) translate('+x+'px,'+y+'px)'+(p.side===sides[0]?' scaleX(-1)':''),'important')
 g.clearRect(0,0,900,900)
 g.save()
 try{
 if(lost)g.globalAlpha=1-.46*dead
function leg(i){
 let [ax,ay,bx,by,cx,cy,up,shin,foot]=legs[i],p=roll+(i===0||i===3?0:pi),step=steps*Math.max(0,cos(p))**2
 let dx=steps*41*sin(p)+(i<2?-1:1)*dead*18,dy=-step*39+jump*(i<2?-28:14)
 let kneeX=bx+dx*.58+(i<2?-1:1)*dip*.19,kneeY=by+dy*.65+dip*.55
 function bar(a,b,u,v,x,y,z,w,paint){
 let r=atan2(v-b,u-a),ang=atan2(w-y,z-x),ratio=hypot(z-x,w-y)/hypot(u-a,v-b)
 at(x,y,ang,()=>{g.scale(ratio,1);g.rotate(-r);g.translate(-a,-b);paint()})}
 disc(ax,ay+dip,15,ink);disc(kneeX,kneeY,12,ink);disc(cx+dx,cy+dy,9,ink)
 g.lineCap="round";line("M"+kneeX+" "+kneeY+"L"+(cx+dx)+" "+(cy+dy),ink,15);line("M"+kneeX+" "+kneeY+"L"+(cx+dx)+" "+(cy+dy),"#da9b40",11);bar(ax,ay,bx,by,ax,ay+dip,kneeX,kneeY,up)
 bar(bx,by,cx,cy,kneeX,kneeY,cx+dx,cy+dy,shin)
 at(cx+dx,cy+dy,step*.2,()=>{g.translate(-cx,-cy);foot()})
 if(i===0)bolt(kneeX,kneeY,11)
}
at(sx,sy-82*jump,0,()=>{
 g.translate(-262,-333)
 leg(1);leg(0)
 at(0,dip,0,()=>{
 // Rebuild the armour normally hidden by the raised leg.
function panel(d,col){fill(d,col);line(d,ink,2)}
panel('M290 334L347 330L462 400L450 455L391 466L330 447L306 389Z','#c9ac8e')
panel('M397 447L435 453L453 506L394 474Z','#9f6225')
panel('M310 330L425 370L474 447L330 391Z','#e6a43d')
for(let j=0;j<3;j++)at(316+j*47,328+j*18,0,()=>panel('M0 0L43 16L55 65L9 45Z','#395d30'))
line('M389 413L371 457M425 429L407 460',ink,2)
bottom()
disc(311,367,22,ink);disc(311,367,18,'#6a4033')
 at(322,334,-.022*sin(6*k)*rest-.21*rise-.1*wind+.073*dead,()=>{g.translate(-322,-334);wings()})
 })
 leg(3);leg(2)
 at(262,333+dip,lean,()=>{
 g.translate(-262,-333)
 function arm(front){
 const x=front?315:193,y=front?222:226,hx=front?183:94,hy=front?264:240
 let punch=0,trail=0
 let a=(front?.045*sin(4*k):.045*cos(4*k))*rest+.11*braced-.12*ouch+.41*rise-.15*dead
 let bend=(front?.065*cos(k*3):.053*sin(4*k))*rest+.27*braced+.72*rise-.08*dead
 const stroke=v=>{
   const slash=q(v-.275,v+.165)
   const lift=q(v-.84,v-.39),home=q(v+.26,v+.67)
   const top=front?1.73:1.51
   a+=top*lift-(top+.43)*slash+.43*home
   bend+=(front?2.82:2.55)*lift-(front?2.37:2.22)*slash-(front?.45:.33)*home
   punch=Math.max(punch,G(v,.135));trail=sin(pi*slash)
 }
 if(attack){
  const spin=n===4||n===7
  if(spin){
    const v=n===4?1.18:front?1.05:1.48
    const turns=(n===7&&front)?2:1
    const cycle=n===7?.86:1.19
    const start=v-cycle*.32
    const stop=start+turns*cycle
    const lift=P(.14,start-.04,stop,stop+.38)
    let turnsDone=0
    for(let i=0;i<turns;i++){
     let z=Math.min(1,Math.max(0,(t-start)/cycle-i))
     turnsDone+=z-sin(tau*z)*.102;trail+=sin(pi*z)**2
     punch=Math.max(punch,G(v+cycle*i,.106))
    }
    a+=(front?1.56:1.51)*lift-tau*turnsDone
    bend+=(front?2.5:2.39)*lift-tau*turnsDone
  }else if(n===3||n===5)stroke(visits[front?1:0])
  else if(n===1){if(front)stroke(1.28);else{a+=.31*flight;bend+=.42*flight}}
  else if(n===6){a+=.16*P(.16,.45,.51,.74);bend+=.55*P(.16,.45,.51,.74);stroke(1.39)}
  else stroke(1.36)
 }
 let [u,v]=rotate(hx-x,hy-y,a),px=x+u,py=y+v
 if(trail>.015){
  // Arc follows this blade tip about the same shoulder bearing.
  let [tx,ty]=rotate(front?-73:-43,front?211:231,bend)
  let r=hypot(u+tx,v+ty),angle=atan2(v+ty,u+tx)
  g.save();g.globalCompositeOperation='lighter'
  for(let j=0;j<12;j++){
    g.globalAlpha=.48*trail*(1-j/12)
    g.beginPath();g.arc(x,y,r-4,angle+j*.077,angle+(j+1)*.077+.008)
    g.strokeStyle=n===4?gold:n===3?blue:green;g.lineWidth=9-j*.65;g.stroke()
  }
  g.restore()
 }
 at(x,y,a,()=>{
 g.translate(-x,-y)
 let path=front?'M315 222L242 278L183 264':'M193 226L145 288L94 240'
 g.lineJoin='round';g.lineCap='round';line(path,ink,front?24:21);line(path,'#754541',front?20:17);line(path,'#bd8571',4)
 if(front)link()
 else{line('M145 288L94 240',gold,20);line('M145 288L94 240','#3d7e3e',15)}
 })
 at(px,py,bend,()=>{
 g.translate(-hx,-hy)
 if(front){
   fill('M183 263L171 271L158 254L169 238L181 231Z','#e0a439')
   near()
 }else far()
 if(punch>.01){g.globalAlpha=Math.min(1,punch);glow(hx-67,hy+156,70,green,.6);line(front?'M168 289Q72 349 110 471':'M82 261Q-1 328 51 468',white,3)}
 })
 bolt(px,py,front?12:11);bolt(x,y,front?17:12)
 }
 wheel(193,226,45,-shaft);arm(false)
 // Smooth breastplate behind both moving arms.
 fill('M164 157L187 152L248 203L295 226L293 308L260 338L234 284L207 237Z','#366132')
 fill('M209 237L237 275L261 334L250 332L211 265Z','#efe1c6')
 line('M208 239Q217 280 250 332',ink,2)
 line('M291 244L293 308L264 339',ink,2)
 line('M265 325Q265 297 294 271','#ffca54',5)
 torso()
 at(174,161,.035*breath+.16*rise-.20*dead+.06*ouch,()=>{
 g.translate(-174,-161)
 let twitch=(Glocal(1.12)-Glocal(1.26)+Glocal(4.9)-Glocal(5.1))*rest
 function Glocal(v){return Math.exp(-(((T%8-v)/.087)**2))}
 at(104,151,.03*sin(5*k)+.128*twitch+.1*dead,()=>{g.translate(-104,-151);ant1()})
 at(118,154,.022*sin(6*k)-.105*twitch+.08*dead,()=>{g.translate(-118,-154);ant2()})
 skull()
 if(Math.abs(T%4-2.44)<.067||dead>.68){fill('M115 179L155 149Q156 177 115 179','#623331');line('M115 179Q147 177 155 151',ink,3)}
 glow(133,168,20,'#ff3415',flight*.6+rise*.5)
 })
 wheel(315,222,65,shaft);arm(true);hub()
 })
},S)
if(braced){
 let col=n===11?blue:gold
 g.save();g.globalAlpha=braced
 at(309,354,0,()=>{
 glow(0,0,153,col,.23)
 for(let i of [1,.91])at(0,0,0,()=>line('M0 -155L91 -77V66L0 155L-91 66V-77Z',col,3),i)
 for(let j=0;j<6;j++)star(90*sin(j*pi/3),149*cos(j*pi/3),12,col)
 },braced)
 g.restore()
}
if(hit){let f=q(.08,.5);if(t<.5){star(230*f,331,30,'#ff5d4b',t*7);glow(230*f,331,48,'#ff4733')}burst(237,332,(t-.48)/.53,guard?gold:'#ff725e',.93)}
if(win)for(let i=0;i<27;i++){let z=(t*.56+i*.371)%1;g.globalAlpha=rise*sin(z*pi);star(495+326*sin(i*11),568-432*z,8+i%11,gold)}g.globalAlpha=1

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
     if(!p.called&&now-p.result>=80){
       p.called=true;if(now-p.result<950)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Gearmantis static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Gearmantis"]')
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
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0,force:1,fire:0}
 if(old&&!old.done){
   for(const k of ["hit","guard","shield","pending","fire","protectedHit","force"])p[k]=old[k]
   p.target=old.target;p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Gearmantis animation unavailable',e)}}
// Schedule the stamps and chimes against the same clock as the result pose.
const sound=document.getElementById('soundToggle')
const audible=()=>sound?.getAttribute('aria-pressed')==='true'
let audio
const notes=new Set()
document.addEventListener('click',safe(()=>{
 if(!audible()){for(const o of notes)o.stop();return}
 if(!players.size||audio?.state==='running')return
 const Audio=window.AudioContext||window.webkitAudioContext
 if(Audio){audio??=new Audio();audio.resume().catch(()=>{})}
}))
function cue(p,hz,delay){
 if(!p.visible||!audible()||document.hidden||audio?.state!=='running')return
 const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay
 notes.add(osc);osc.frequency.setValueAtTime(hz,start)
 if(hz<200)osc.frequency.exponentialRampToValueAtTime(62,start+.08)
 gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(hz<200?.063:.017,start+.006)
 gain.gain.exponentialRampToValueAtTime(.0001,start+(hz<200?.13:.36))
 osc.connect(gain);gain.connect(audio.destination)
 osc.onended=()=>{osc.disconnect();gain.disconnect();notes.delete(osc)}
 osc.start(start);osc.stop(start+.38)
}

function strikeSound(p){
 const n=p.move
 cue(p,n===1?74:98,.34)
 const count=[1,1,2,2,2,1,3][n]
 for(let j=0;j<count;j++)cue(p,(n===6?660:1020)*2**(j/5),.34+(j-count+1)*.045)
}
function impactSound(p,delay){
 cue(p,132,delay/1000)
 if(p.protectedHit)for(let i=0;i<3;i++)cue(p,(p.shield?1280:910)*2**(i/6),delay/1000+i*.03)
}
const call=safe(p=>{
 if(!audible()||audio?.state!=='running'||document.hidden||!p.visible)return

 const notesAt=p.win?[[1.04,740],[1.36,988],[1.68,1109],[2,1480],[2.68,1210],[3.08,1610]]:
 [[1.6,494],[2.27,370],[2.68,55],[2.94,277]]
 for(const [when,hz] of notesAt){
  const delay=when/1.65-(performance.now()-p.result)/1000
  if(delay<-.06)continue
  const start=audio.currentTime+Math.max(0,delay)
  const gain=audio.createGain(),osc=audio.createOscillator(),stamp=hz===55
  notes.add(osc);osc.frequency.setValueAtTime(stamp?154:hz,start)
  if(stamp)osc.frequency.exponentialRampToValueAtTime(58,start+.09)
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(stamp?.11:.029,start+.008)
  gain.gain.exponentialRampToValueAtTime(.0001,start+(stamp?.24:.87))
  osc.connect(gain);gain.connect(audio.destination)
  osc.onended=()=>{osc.disconnect();gain.disconnect();notes.delete(osc)}
  osc.start(start);osc.stop(start+.89)
 }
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
   if(!/guard|shield|firewall|fortify|brace/i.test(title))return
   p.guard=performance.now();p.pending=!/firewall/i.test(title);p.shield=/shield/i.test(title)
   p.fire=/firewall/i.test(title)?1:0

 }else{
   p.target=target;p.fire=0;p.attack=performance.now()
   p.move=moveIndex(title)??0;strikeSound(p)
 }
})
listen(window.scanbornReactions,'hit',(target,bar,side,delay)=>{
 const p=mount(target)
 if(!p||p.done)return
 p.hit=performance.now()+(delay||0)
 p.protectedHit=!!p.pending
 p.force=p.protectedHit?(p.shield?.068:.25):1
 p.pending=false;impactSound(p,delay||0)
})
listen(window.scanbornReactions,'finish',(winner,loser)=>{
 for(const art of [winner,loser]){
   const p=mount(art?.parentElement)
   if(!p||p.art!==art)continue
   p.done=true;p.win=art===winner;p.result=performance.now()+650
 }
})
})()

