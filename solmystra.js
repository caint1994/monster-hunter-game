// Solmystra. Share the six cutouts from the approved roster image across both slots.
;(()=>{
'use strict'
let g,body,drop,upper,lower,segment,ray
const pi=Math.PI,tau=2*pi,{sin,cos}=Math
const names=['Idle','Solar Sweep','Surge Slam','Sunbeam Nova','Rift Breaker','Solar Echo','Solar Renewal','Solar Thread','Hit','Guard','Guarded hit','Shield','Victory','Defeat']
const gold='#ffbc35',iv='#fff8bf',blue='#60faff',vio='#c38aff'
function layer(source,d,x=0,y=0,w=627,h=627){
 let a=document.createElement('canvas');a.width=2*w;a.height=2*h;let b=a.getContext('2d');b.scale(2,2);b.translate(-x,-y);b.clip(new Path2D(d));b.drawImage(source,0,0,627,627);return a
}
function prepare(source){
 body=layer(source,'M218 197L219 171L241 132L244 139L270 108L304 90L322 121L365 101L370 138L391 130Q385 160 370 186L383 194L400 191Q365 245 306 244L300 262L322 245L328 263L328 276L358 260Q358 319 319 321L332 339L294 336L290 352L540 292L580 580L365 580L308 539L250 539L180 523L202 449Q227 446 233 421L237 406L251 396L229 386L245 365L237 329L218 347L219 323L190 289L213 292L213 274L222 281L224 259L230 248L238 259L265 270L263 249L226 239L227 216L217 201L225 203Z')
 drop=layer(source,'M249 539H307V626H249Z',246,539,64,88)
 upper=layer(source,'M20 235H175L173 305L130 302L110 289L99 290L95 283L83 282L75 286L61 293L50 303L46 320H20Z',20,230,160,95)
 lower=layer(source,'M100 385L148 385L173 399L180 401L191 385L229 386L251 396L237 406L233 421Q227 446 202 449L100 464Z',100,380,155,85)
 segment=layer(source,'M325 88L333 64Q370 64 402 99L386 123Q362 94 325 88Z',324,63,80,62)
 ray=layer(source,'M305 55L321 0L335 54L320 86Z',305,0,30,92)
}
function draw(a,x,y){g.drawImage(a,x,y,a.width/2,a.height/2)}
function at(x,y,r,f,s=1,h=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,h);f();g.restore()}
function glow(x,y,r,col,a=1){if(r<=0)return;g.save();g.globalAlpha*=a;g.globalCompositeOperation='lighter';let k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,col);k.addColorStop(1,col+'00');g.fillStyle=k;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
function line(d,col,w=2){g.strokeStyle=col;g.lineWidth=w;g.stroke(new Path2D(d))}
function ring(x,y,r,col,w=2,h=1){g.beginPath();g.ellipse(x,y,r,r*h,0,0,tau);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function star(x,y,r,col=gold,a=0){at(x,y,a,()=>{let d=new Path2D('M0 -1Q.1 -.1 .68 0Q.1 .1 0 1Q-.1 .1 -.68 0Q-.1 -.1 0 -1');g.fillStyle=col;g.fill(d);g.scale(.56,.62);g.fillStyle='white';g.fill(d)},r)}
function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function pose(n,t,T,direction){
 let attack=n>0&&n<8,win=n==12,lost=n==13,hit=n==8||n==10,def=n==9||n==10||n==11
 let fade=(a,b)=>smooth((t-a)/(b-a)),pulse=(a,b,d,e)=>fade(a,b)-fade(d,e)
 let charge=attack?pulse(.05,.56,.58,.9):0,cast=attack?pulse(.53,.76,.86,1.5):0
 let guard=def?pulse(.04,.46,1.42,2):0,ouch=hit?pulse(.46,.59,.63,1.18)*(def?.35:1):0
 let rise=win?pulse(.1,1.1,2.1,3.5):0,fall=lost?fade(.18,1.96):0
 let k=T*tau/8,bob=sin(k*3)*(1-fall),scale=.76
 let X=514+ouch*48+cast*10,Y=336+13*bob-37*rise+37*fall-10*charge
 let a=sin(4*k)*(1-fall),u=7*a+30*charge-24*cast-24*guard-30*rise+45*fall,l=-5*a-21*charge+15*cast+17*guard+16*rise+15*fall
 let dx=-26*cast-15*guard+17*charge+12*fall,dy=8*fall
 at(X,Y,.105*ouch-.042*charge+.038*cast-.19*fall,()=>{
 g.translate(-300,-311);if(lost)g.globalAlpha=1-.42*fall
 glow(315,190,251,gold,(.13+charge*.48+.48*rise)*(1-fall))
 at(314,187,0,()=>{at(0,0,direction*(k+charge*.12+fade(.42,1.5)*pi/4*(attack?1:0)+rise*pi*.4-(lost?Math.max(0,t-1.6)*pi/4:0)),()=>{
 for(let i=0;i<8;i++)at(0,0,i*pi/4,()=>{draw(segment,-1,-124);draw(ray,-16,-184);glow(0,-157,23,iv,(.23+.19*cos(i*2+6*k)+charge*.55+rise*.5)*(1-fall))})
 },1+charge*.03+rise*.042-fall*.18)},1,.99)
 draw(body,0,0)
 let blink=Math.max(pulseT(2.05),pulseT(5.62),fall,ouch)
 function pulseT(v){return smooth(1-Math.abs(T%8-v)/.126)}
 if(blink>0){g.save();g.beginPath();g.rect(209,188,106,45*blink);g.clip();for(let d of ['M255 221Q258 191 303 191Q290 224 255 221','M240 225Q228 223 229 207Q239 208 240 225']){g.fillStyle='#551379';g.fill(new Path2D(d))}g.restore();if(blink>.85){line('M255 219Q279 222 303 196','#251134',3);line('M229 210Q230 222 240 224','#251134',2)}}
 glow(266,296,49+charge*46,iv,(.52+.17*sin(6*k)+charge+rise)*(1-fall))
 at(278,539,.1*a,()=>{g.save();g.beginPath();g.rect(-32,0,64,88);g.clip();draw(drop,-32,0);g.restore()})
 at(151+dx,268+u,-.08*a-.18*cast+.21*fall,()=>draw(upper,-131,-38))
 at(232,421,.012*a+.025*charge-.023*cast-.032*fall,()=>draw(lower,-132,-41))
 let sx=100+dx,sy=287+u+4*a+9*cast-11*fall,ex=171,ey=405-a-2*charge+2*cast+2*fall,mid=(sy+ey)/2,xx=(sx+ex)/2+12*sin(5*k),w=64+16*cos(4*k)+cast*40
 g.globalAlpha=1-fall
 let d='M'+sx+' '+sy+' C'+(sx-w)+' '+(sy+29)+' '+(xx-w)+' '+mid+' '+xx+' '+mid+' S'+(ex+w*.52)+' '+(ey-35)+' '+ex+' '+ey
 line(d,'#ffae2644',14);line(d,gold,6);line(d,iv,3)
 for(let j=0;j<2;j++){let z=(T*1.5+j*.5)%1,h=1-z;let [x0,y0,x1,y1,x2,y2,x3,y3]=j?[xx,mid,xx+w,mid,ex+w*.52,ey-35,ex,ey]:[sx,sy,sx-w,sy+29,xx-w,mid,xx,mid];let bez=(b,c,d,e)=>b*h**3+3*c*z*h*h+3*d*z*z*h+e*z**3;glow(bez(x0,x1,x2,x3),bez(y0,y1,y2,y3),17,iv)}
 glow(xx,mid,50+charge*60,gold,.65+charge);star(xx,mid,34+sin(8*k)*5+charge*32+rise*20,gold,.16*sin(k*4))
 },scale)
 if(guard){g.save();g.globalAlpha=guard;let b=n==11?blue:gold;at(X-179,Y,0,()=>{ring(0,0,89,b,4,1.95);ring(0,0,80,b,1,1.95);glow(0,0,144,b,.3);for(let j=0;j<8;j++)star(84*cos(j*pi/4+T),165*sin(j*pi/4+T),17,b);star(0,0,69,b)},guard,guard);g.restore()}
 if(hit){let f=fade(.1,.51);if(t<.51){glow(50+f*286,330,56,'#ff6358');star(50+f*286,330,28,'#ff7562')}burst(336,330,(t-.49)/.67,def?gold:'#ff7562')}
 if(win||lost)for(let i=0;i<30;i++){let p=(t*.48+i*.319)%1;g.globalAlpha=sin(pi*p)*(win?rise:fall*(1-fade(2,3.5)));star(X+228*sin(i*14+p),win?584-500*p:120+462*p,5+i%12,win?gold:vio)}g.globalAlpha=1
}
function burst(x,y,p,col){if(p<0||p>=1)return;g.save();g.globalAlpha=1-p;glow(x,y,155,col);ring(x,y,119*Math.sqrt(p),col,4*(1-p));star(x,y,120*(1-p),col,p);for(let j=0;j<19;j++)at(x,y,j*2.4,()=>star((70+j*6)*Math.sqrt(p),0,6+j%11,col,pi/2));g.restore()}
function fx(n,t,x,y,impact,ch){
 let f=smooth((t-.58)/.54),h=smooth((t-1.12)/.87),u=x+(164-x)*f,v=y+(340-y)*f,b=[0,gold,'#ff9334',iv,vio,blue,gold,'#fc81fa'][n]
 glow(x,y,104,b,ch);if(t<.58)return
 g.save();g.globalAlpha=1-h
 if(n==1)at(u,v,.38-f*.78,()=>{let path=new Path2D('M55 -144Q-120 0 55 144Q-53 0 55 -144');g.fillStyle=gold;g.fill(path);line('M55 -144Q-120 0 55 144',iv,5);glow(-15,0,87,b)},.3+f)
 if(n==2){let j=smooth((t-.84)/.28),m=164+(x-164)*(1-smooth((t-.58)/.26)),z=t<.84?y+(118-y)*smooth((t-.58)/.26):118+222*j;glow(m,z,116,b);star(m,z,68,iv,pi/4);ring(m,z,44,gold,5);if(j>0)line('M164 115V'+z,gold,14)}
 if(n==4){for(let i=-1;i<=1;i++){let m=v+i*88*sin(f*pi);line("M"+x+" "+y+"L"+u+" "+m,vio,3);at(u,m,i*.6,()=>{glow(0,0,58,vio);line("M48 -34L-31 0L48 34L19 0Z",iv,4)})}at(164,340,.41,()=>{glow(0,0,126,vio);line("M-4 -152L-16 -32L10 0L-12 41L4 152",vio,14);line("M-4 -152L-16 -32L10 0L-12 41L4 152",iv,4)},impact)} if(n==3){let w=sin(pi*Math.min(1,(t-.58)/1.25));at(x,y,Math.atan2(y-340,x-164),()=>{for(let j of [56,23,8])line('M0 0H'+(-f*Math.hypot(y-340,x-164)),j==56?b+'44':j==23?b:'#ffffff',j*w);for(let i=0;i<4;i++)ring(-f*(x-164)*i/4,0,10+13*w,b,2,2.1)})}
 if(n==5)for(let j=0;j<4;j++){let q=smooth((t-.58-j*.104)/.54);ring(x+(164-x)*q,340,10+q*43,blue,4,1.7);glow(x+(164-x)*q,340,90,blue,.42)}
 if(n==6){for(let j=0;j<8;j++)star(u+f*61*cos(j*pi/4+t*3),v+f*61*sin(j*pi/4+t*3),23,gold);star(u,v,54,iv);glow(u,v,95,gold);for(let j=0;j<8;j++){let p=(h+j/8)%1;glow(x+96+123*cos(j*2),507-p*289,35,blue,impact);star(x+96+123*cos(j*2),507-p*289,19*impact,blue)}}
 if(n==7)for(let j=0;j<3;j++){let d='M'+x+' '+y;for(let i=1;i<=60;i++){let q=i/60;d+=' L'+(x+(u-x)*q)+' '+(y+(v-y)*q+sin(q*12+t*10+j*2.09)*sin(q*pi)*63)}line(d,j==0?iv:j==1?gold:b,4);star(u+(x-u)*h,340,50,gold);glow(u+(x-u)*h,340,80,b)}
 g.restore();burst(164,340,(t-1.085)/.81,b)
}

// Map preview time to the engine's 340 ms impact and 780 ms effect lifetime.
const clock=ms=>ms<=340?ms*1.12/340:1.12+(ms-340)*1.28/440
function moveIndex(title){
 const i=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()))
 return i<0?0:i
}
if(window.scanbornMoves)window.scanbornMoves.solmystra=function(ctx,title,progress,X,Y,side,scale){
 g=ctx
 const n=moveIndex(title)+1,t=clock(progress*780)
 const height=side?.querySelector('.battle-artwork')?.getBoundingClientRect().height
 const offset=Math.min(Math.abs(X)*.41,(height||100)*.255/(scale||1))
 const impact=smooth((t-1.07)/.09)-smooth((t-1.22)/.45)
 g.save()
 try{
   g.scale(X<0?-1:1,1)
   g.scale(.29,.29)
   g.translate(-164,-340)
   fx(n,t,164+(Math.abs(X)-offset)/.29,340+(Y+offset*.18)/.29,impact,smooth((t-.05)/.51)-smooth((t-.58)/.32))
 }finally{g.restore()}
 return true
}
function paintActor(p,now){
 g=p.ctx
 if(!body)prepare(p.img)
 let n=0,t=0,T=(now-p.start)/1000
 const last=Math.max(p.attack,p.guard,p.hit<=now?p.hit:-Infinity),age=now-last
 if(now>=p.result){
   n=p.win?12:13;t=(now-p.result)*.00165
   if(!p.win)T+=(t-1.6>0?(t-1.6)*(1-1/1.65):0)
 }else if(last===p.hit&&age<600){
   n=p.protectedHit?(p.shield?11:10):8;t=.49+age*.00285
 }else if(last===p.guard&&age<900){
   n=p.shield?11:9;t=age*.0024
 }else if(last===p.attack&&age<780){
   n=p.move+1;t=clock(age)
 }
 g.clearRect(0,0,p.canvas.width,p.canvas.height)
 g.save()
 try{
   g.translate(-194,-16)
   pose(n,t,T,p.side===sides[0]?-1:1)
 }finally{g.restore()}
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
   if(!p.visible||now-p.last<((now-p.start<750||now-p.attack<800||now-p.guard<900||now-p.hit<620||(now>=p.result&&now-p.result<3600))?32:49)||!p.img.naturalWidth)continue
   try{

     paintActor(p,now);p.last=now
     if(!p.called&&now-p.result>=80){
       p.called=true;if(now-p.result<950)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Solmystra static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Solmystra"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=640;canvas.height=640;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:auto;max-width:none;height:135%;left:50%;top:50%'
 canvas.style.setProperty('transform','translate(-50%,-50%)'+(side===sides[0]?' scaleX(-1)':''),'important')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const now=performance.now()
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0,force:1,fire:0}
 if(old&&!old.done){
   for(const k of ["hit","guard","shield","pending","fire","protectedHit","force"])p[k]=old[k]
   p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Solmystra animation unavailable',e)}}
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
 const count=[2,1,3,3,2,3,7][n]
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
   p.fire=0;p.attack=performance.now()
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

