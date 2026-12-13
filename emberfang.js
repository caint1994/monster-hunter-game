// Scanborn — shared quarter-resolution textures, one independent pose per side.
(() => {
'use strict'
let g,bat
let far=new Path2D('M0 0H585L514 263Q477 296 463 366L445 377L421 421L414 443L406 430L393 460L391 484L412 519L0 560Z'),
near=new Path2D('M931 0H1536V644H882L869 620Q841 573 809 585L766 598L734 576Q752 505 793 498L821 482L845 428Z');
function layer(path){let a=document.createElement('canvas');a.width=384;a.height=256;let h=a.getContext('2d');h.scale( .25, .25);h.drawImage(bat,0,0);h.globalCompositeOperation=path?'destination-in':'destination-out';for(let p of path?[path]:[far,near])h.fill(p);return a}
let layers;function rect(x,y,w,h,col,r=0){g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}

function glow(x,y,r,col){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,a)}
let {sin,cos,PI,exp}=Math,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x)),pulse=(t,a,b)=>exp(-(((t-a)/b)**2)),rand=i=>Math.abs(sin(i*724.17)*8712)%1;
function cut(src,d){
 const a=document.createElement('canvas');a.width=384;a.height=256;const h=a.getContext('2d');h.scale( .25, .25);h.drawImage(src,0,0);h.globalCompositeOperation='destination-in';h.fill(new Path2D(d));return a
}
const eye='M461 451Q477 434 504 422Q501 453 479 457Q466 458 461 451Z'
function path(h,d,fill,stroke,w=1){let a=new Path2D(d);if(fill){h.fillStyle=fill;h.fill(a)}if(stroke){h.strokeStyle=stroke;h.lineWidth=w;h.stroke(a)}}
function clear(a,d){let h=a.getContext('2d');h.save();h.globalCompositeOperation='destination-out';path(h,d,'black');h.restore()}
let texture,body,buf,ctx,fangs
const W=180,H=208,ox=320,oy=176
function setup(){
 const core=layer(null)
 layers=[layer(far),layer(near)]
 let farBase=layers[0].getContext("2d");farBase.globalCompositeOperation="destination-over";
 path(farBase,"M444 262Q524 318 596 403L590 465Q468 448 389 503L348 380Z","#92111c");
 path(farBase,"M458 210Q525 284 589 385L558 404Q495 262 442 211Z","#291b2d","#120c19",4);
 path(farBase,"M473 212Q544 310 575 369L560 351Z","#725466");
 let a=core.getContext('2d')
 // shoulder sockets underneath the articulated wing roots
 clear(core,"M842 421L880 378L988 500L903 577L770 526L813 480Z")
 a.save();a.globalCompositeOperation='destination-over'
 path(a,'M705 530Q750 420 831 447L802 476L856 455Q814 498 854 559L861 637L774 676L692 597Z','#322132')
 a.restore()
 // Paint the dark oral cavity behind the two upper canines.
 fangs=cut(bat,'M404 500Q409 486 425 499Q426 533 437 566Q416 551 404 500Z M429 494Q431 475 453 485Q453 535 469 565Q446 554 429 494Z')
 path(a,'M407 502L424 502L443 533L454 551L430 540Z','#400e1a')
 path(a,'M432 495L453 495L455 531L466 553L443 538Z','#2d0d1c')
 clear(core,'M380 495L404 503L411 514L422 533L451 554L475 566L469 608H359Z')
 body=document.createElement('canvas');body.width=W;body.height=H;ctx=body.getContext('2d')
 buf=ctx.createImageData(W,H);texture=a.getImageData(ox/4,oy/4,W,H).data
}
function skin(nod,back,front,left,right,shut){
 const out=buf.data
 const cn=cos(nod),sn=sin(nod)
 function uv(x,y){
  const w=ease((780-x)/209)*ease((677-y)/124)
  let u=x+w*((cn-1)*(x-637)+sn*(y-514)),v=y+w*((cn-1)*(y-514)-sn*(x-637))
  if(v<382){
   let r=ease((382-v)/100),f=ease((u-527)/43),angle=r*(back*(1-f)+front*f)*ease((710-u)/70)
   let px=u-(492+102*f),py=v-(350+19*f)
   u+=(cos(angle)-1)*px+sin(angle)*py;v+=(cos(angle)-1)*py-sin(angle)*px
  }
  if(v>491&&v<626&&u<545){
   const close=shut*ease((542-u)/39)
   const hinge=ease((v-491)/34)
   u+=close*hinge*12
   v+=close*hinge*39
  }
  if(y>666){
   const side=ease((x-759)/79)
   const r=(left*(1-side)+right*side)*ease((y-666)/154)
   let px=x-(686+178*side),py=y-722
   u+=(cos(r)-1)*px+sin(r)*py;v+=(cos(r)-1)*py-sin(r)*px
  }
  return [(u-ox)/4,(v-oy)/4]
 }
 let row=y=>Array.from({length:W/4+1},(_,i)=>uv(ox+i*16,oy+y*4))
 let prev=row(0)
 for(let y=0;y<H;y+=4){
  const next=row(y+4)
  for(let dy=0;dy<4;dy++){
   let f=dy/4,lx=prev[0][0],ly=prev[0][1],j=4*(y+dy)*W
   for(let x=1;x<=W/4;x++){
    let rx=prev[x][0]*(1-f)+next[x][0]*f,ry=prev[x][1]*(1-f)+next[x][1]*f
    for(let k=0;k<4;k++,j+=4){
     const u=lx+(rx-lx)*k/4,v=ly+(ry-ly)*k/4,ix=u|0,iy=v|0
     if(u<0||v<0||ix>=W-1||iy>=H-1){out[j+3]=0;continue}
     let a=(iy*W+ix)*4,b=a+4*W,dx=u-ix,fy=v-iy
     if(!(texture[a+3]|texture[a+7]|texture[b+3]|texture[b+7])){out[j+3]=0;continue}
     for(let z=0;z<4;z++,a++,b++)out[j+z]=((1-dx)*texture[a]+dx*texture[a+4])*(1-fy)+((1-dx)*texture[b]+dx*texture[b+4])*fy
    }
    lx=rx;ly=ry
   }
  }
  prev=next
 }
 ctx.putImageData(buf,0,0);g.drawImage(body,ox,oy,720,832)
}
function wing(index,x,y,d,ph,fold,spread,brace,dive){
 // Shoulder rotation in the image plane, then depth sweep.
 // Distal spars trail the shoulder as the elbow and wrist change direction.
 let stroke=sin(ph),angle=.17+.39*stroke+.042*sin(2*ph-.6)
 let yaw=.39+.31*sin(ph-1.04)

 angle=angle*(1-fold)*(1-spread)+fold*(d===1?1.17:1.37)-.16*spread
 yaw=yaw*(1-fold)*(1-spread)+fold*1.13+.14*spread
 angle=(angle+dive*.29)*(1-brace)+(d===1?-.51:.54)*brace
 yaw=(yaw+dive*.52)*(1-brace)+(d===1?2.66:.88)*brace
 g.save();g.translate(x,y);g.rotate(d*angle);g.scale(cos(yaw),1)
 const img=layers[index]
 let wrist=sin(ph-1.05)-sin(ph)
 // Continuous displacement and slope at the elbow.
 for(let k=-116;k<795;k+=8){
   let sx=x+(d<0?-k-8:k)
   if(sx<0||sx>=1536)continue
   let b=Math.max(0,k-245),bend=.00041*wrist*(1-brace)*(1-fold)*(1-spread)
   let offset=b*b*bend,slope=(2*b+8)*bend
   g.save();g.transform(1,slope*d,0,1,d<0?-k-8:k,d<0?offset+8*slope:offset)
   g.drawImage(img,sx/4,0,2,256,-.22,-y,8.44,1024);g.restore()
 }
 g.restore()
}
// Work in the original artwork's 1536 by 1024 coordinates.
function draw(p,now){
 g=p.ctx
 g.setTransform(.25,0,0,.25,0,0)
 g.clearRect(0,0,2048,1600)
 const t=(now-p.start)/1000, u=(now-p.result)/1000
 const q=(a,d)=>ease((u-a)/d), b=(a,d)=>pulse(u,a,d)
 const win=p.win===true && u>=0, loss=p.win===false && u>=0
 const climb=win?q(.2,.47)-q(1.94,.71):0, roar=win?q(.52,.28)-q(1.59,.39):0
 const spread=win?q(.5,.36)-q(1.58,.4):0
 const land=loss?q(.32,.76):0, slump=loss?q(1.09,.66):0
 const fold=loss?.24*q(.15,.65)+.76*q(.98,.82):0
 const hit=(now-p.hit)/1000, recoil=(ease(hit/.09)-ease((hit-.13)/.33))*p.force
 const guard=(now-p.guard)/1000
 const shield=(ease(guard/.19)-ease((guard-.54)/.29))
 const brace=p.brace*shield
 // Compress preview wind-ups so contact coincides with the existing 340ms impact.
 const r=(now-p.attack)/1000,n=p.move
 const prep=pulse(r,.15,.082), dash=ease((r-.2)/.14)-ease((r-.39)/.32)
 const shoot=n===2||n===4,dive=shoot?0:dash*(n===1?.46:.86)
 let ph=1.44*t*2*PI+.19*sin(t*2.1)-.36*cos(1.6*t)+.9*climb+1.34*dash+recoil
 ph+=land*Math.atan2(sin(1.45-ph),cos(1.45-ph))
 const breath=sin(t*3.6),hover=27*sin(ph-1.7)+10*breath
 const blink=cl(pulse(t%4.7,1.3,.069)+pulse(t%4.7,3.87,.06)+pulse(hit,.08,.09)+slump)
 const flare=cl(roar+(1-land)*(pulse(t%5,2.2,.19)+dash*(shoot?1:.37)+shield*p.fire))
 const shut=cl(.53+.34*sin(t*3.5-1)+.11*breath-.84*flare+slump+brace*.54-recoil-.6*dash+(n===0?pulse(r,.41,.061):0))
 const tilt=(.014*cos(ph-.5)+.014*breath+.17*roar+.3*recoil-.085*brace+
   [-.08,-.24,.13,.52,.18,-.17][n]*dash+.12*prep)*(1-land)-.245*slump-(loss?.12*b(1.08,.09):0)
 const x=1024+12*cos(t*2.2)+58*prep+100*recoil-92*slump-[202,220,-40,203,-52,250][n]*dash
 const y=800+(hover+[-63,-149,12,42,-30,-104][n]*prep+[33,57,-28,-5,-35,9][n]*dash-52*climb-52*recoil+40*brace)*(1-land)+land*(510-425*cos(tilt)-116*sin(tilt))
 g.save();g.translate(x,y);g.rotate(tilt);g.translate(-741,-528)
 wing(0,562,444,-1,ph-.06,fold,spread,brace,dive)
 const twitch=a=>pulse(t%5,a,.074)-.52*pulse(t%5,a+.128,.088)
 const nod=.03*breath+.018*cos(ph)+.132*flare-.101*slump-.13*brace
 skin(nod,.035*breath-.14*twitch(1.69)+.16*twitch(4.35)-.15*slump,
 .03*cos(t*4.2)+.17*twitch(2.9)-.19*twitch(4.06)-.14*slump,
 (.068*sin(ph-1.3)+.025*breath)*(1-land)-.075*slump+.2*dive,
 (.068*sin(ph-1.7)+.034*sin(3*t))*(1-land)+.05*slump+.22*dive,shut)
 g.save();g.translate(637,514);g.rotate(nod);g.translate(-637,-514)
 g.drawImage(fangs,0,0,1536,1024)
 if(blink>.001){
   g.save();g.clip(new Path2D(eye));path(g,eye,'#781220')
   g.translate(0,452*blink);g.scale(1,1-blink)
   g.drawImage(bat,455,419,54,45,455,419,54,45);g.restore()
   g.globalAlpha=blink;path(g,'M459 451Q484 461 506 435',null,'#190b19',5);g.globalAlpha=1
 }
 g.globalCompositeOperation='lighter'
 if(flare>.08){
   glow(458,522,96*flare,'#ff591b')
   for(let i=1;i<=(win?40:9);i++){
     const f=(t*1.6+rand(i))%1
     g.globalAlpha=flare*(1-f)
     const sx=447-f*(182+rand(i+10)*330),sy=525-f*(55+rand(i+30)*300)
     glow(sx,sy,36,'#ff6014');rect(sx-9,sy-8,20,15,'#ffda65')
   }
 }
 g.restore()
 wing(1,797,551,1,ph+.035,fold,spread,brace,dive)
 g.restore()
 if(win||loss){
   g.save()
   for(let i=0;i<32;i++){
     let a=win?(u-.55-rand(i)*.96)/1.17:(u-1.04)/.45
     if(a<=0||a>=1)continue
     let sx=win?304+1440*rand(i+90):1030+(rand(i)-.5)*(360+1030*a)
     let sy=win?1280-a*(720+rand(i+6)*470):1300-a*rand(i+2)*170
     g.globalAlpha=sin(PI*a)
     glow(sx,sy,win?44:67,win?'#ffae28':'#dbac8455')
     if(win){rect(sx-19,sy-5,38,10,'#ffe990');rect(sx-5,sy-20,10,40,'#ffe990')}
   }
   g.restore()
 }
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
   if(!p.visible||now-p.last<32||!p.img.naturalWidth)continue
   try{
     if(!bat){
       if(p.img.naturalWidth!==1536||p.img.naturalHeight!==1024)throw Error('Unexpected artwork dimensions')
       bat=p.img;setup()
     }
     draw(p,now);p.last=now
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Emberfang static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Emberfang"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=400;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:114%;max-width:296.4px;height:auto;left:50%;top:54%'
 canvas.style.setProperty('transform','translate(-50%,-50%)'+(side===sides[0]?' scaleX(-1)':''),'important')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const now=performance.now()
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0,force:1,brace:0,fire:0}
 if(old&&!old.done&&now-old.attack<720){
   p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Emberfang animation unavailable',e)}}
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
   if(!/guard|shield|firewall|fortify|brace|heal/i.test(title))return
   p.guard=performance.now()
   p.fire=/firewall|heal/i.test(title)?1:0
   p.brace=p.fire?.25:/shield/i.test(title)?.87:1
 }else{
   p.attack=performance.now()
   p.move=/cinderheart/i.test(title)?5:/inferno burst/i.test(title)?4:/breaker/i.test(title)?3:/spark|flame burst|inferno blast|elemental/i.test(title)?2:/slam/i.test(title)?1:0
 }
})
listen(window.scanbornReactions,'hit',(target,bar,side,delay)=>{
 const p=mount(target)
 if(!p||p.done)return
 p.hit=performance.now()+delay
 p.force=p.hit-p.guard<820?.35:1
})
listen(window.scanbornReactions,'finish',(winner,loser)=>{
 for(const art of [winner,loser]){
   const p=mount(art?.parentElement)
   if(!p||p.art!==art)continue
   p.done=true;p.win=art===winner;p.result=performance.now()+650
 }
})
})()
