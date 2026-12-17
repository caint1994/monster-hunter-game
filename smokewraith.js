// Smokewraith — approved independent cuff rotations, connected tethers, and seven shadow attacks.
;(()=>{
'use strict'
let g;
const PI=Math.PI,TAU=PI*2,{sin,cos,sqrt,exp}=Math,zoom=1.32;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const names=['Idle','Soot Swipe','Surge Slam','Smoke Puff','Rift Breaker','Ash Siphon','Ash Disruption','Phantom Requiem','Hit','Guard','Guarded Hit','Shield','Victory','Defeat'];
const violet='#d44cf2', pale='#ffdfef', purple='#62239f', lilac='#ee72c1', dark='#211329';
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e);
function at(x,y,r,fn,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function glow(x,y,r,col,a=1){if(r<=0)return;opacity(a,()=>{let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r)})}
function ellipse(x,y,rx,ry,col,stroke=false,w=2){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);if(stroke){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
function curve(pts,col,w){g.beginPath();g.moveTo(...pts[0]);g.bezierCurveTo(...pts[1],...pts[2],...pts[3]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function star(x,y,r,col){g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.24,y-r*.24);g.lineTo(x+r,y);g.lineTo(x+r*.24,y+r*.24);g.lineTo(x,y+r);g.lineTo(x-r*.24,y+r*.24);g.lineTo(x-r,y);g.lineTo(x-r*.24,y-r*.24);g.closePath();g.fillStyle=col;g.fill()}
function ribbon(x,y,r,rot,alpha){opacity(alpha,()=>at(x,y,rot,()=>{let ps=[[-r,0],[-r*.46,-r*.8],[r*.59,r*.82],[r,0]];curve(ps,'#8e4fe17a',r*.36);curve(ps,'#c8a5ffb9',r*.19);curve(ps,pale,2.5);for(let k=0;k<6;k++) star(-r+2*r*k/5,9*sin(k*1.8),3,lilac)}))}
function particles(x,y,r,t,a,n=24){opacity(a,()=>{for(let k=0;k<n;k++){let ang=k*2.4+t*.7,dist=r*(.22+.78*((k*.618)%1));let xx=x+cos(ang)*dist,yy=y+sin(ang)*dist*.72;glow(xx,yy,11,violet,.45);star(xx,yy,2.4+(k%4),k%2?lilac:pale)}})}
function orb(x,y,r,t){glow(x,y,r*2.3,purple,.85);ellipse(x,y,r,r,dark);for(let i=0;i<3;i++)at(x,y,t*5+i*TAU/3,()=>{g.beginPath();g.ellipse(0,0,r,r*.34,0,0,TAU);g.strokeStyle=violet;g.lineWidth=3;g.stroke()});glow(x,y,r*.8,white,.8);star(x,y,r*.48,pale)}
const white='#ffffff';
function shock(x,y,t,col=violet){if(t<0||t>1)return;opacity((1-t)**1.4,()=>{glow(x,y,145*(.4+t),col,.7);ellipse(x,y,24+100*t,20+90*t,col,true,5*(1-t)+1);star(x,y,50*(1-t),pale);for(let k=0;k<12;k++){let a=k*TAU/12;star(x+cos(a)*105*t,y+sin(a)*100*t,7*(1-t)+2,pale)}})}
let photo,body,left,right;
function cutHand(points){let c=canvas(768,768),h=c.getContext('2d');h.beginPath();points.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.closePath();h.clip();h.drawImage(photo,0,0);return c}
function prepare(img){
 photo=img;
 body=canvas(768,768);let h=body.getContext('2d');h.drawImage(photo,0,0);
 const L=[[0,125],[107,126],[138,159],[170,157],[185,176],[192,195],[193,214],[184,236],[174,242],[168,260],[150,286],[95,309],[0,309]];
 const R=[[628,295],[644,289],[694,289],[711,312],[710,360],[730,376],[763,401],[764,471],[600,480],[615,446],[601,403],[585,399],[576,425],[546,425],[542,371],[581,347],[612,334]];
 left=cutHand(L);right=cutHand(R);h.globalCompositeOperation='destination-out';for(const part of [L,R]){h.beginPath();part.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.closePath();h.fill();}
}
function tether(h,rootX,rootY,cuffX,cuffY,bend){
 h.beginPath();h.moveTo(rootX,rootY);h.bezierCurveTo(rootX+30,rootY+85+bend,cuffX-38,cuffY+55+bend,cuffX,cuffY);
 h.strokeStyle='#32142e';h.lineWidth=9;h.stroke();h.strokeStyle='#a52c65';h.lineWidth=4;h.stroke();h.strokeStyle='#ec4b9b';h.lineWidth=1.5;h.stroke()
}
function clawPose(phase,charge,impact,shield,defeat){
 g.drawImage(body,0,0);
 for(const [x,y,r,k] of [[491,45,28,0],[286,98,22,1],[596,137,26,2],[640,624,22,3],[121,690,19,4]]){glow(x,y,r,'#9a41ca',.17+.11*sin(phase*2+k)+.12*charge);star(x+4*sin(phase+k),y-3*cos(phase+k),2.2,'#df81ef')}
 // Rotate claws at their cuff, preserving the joint artwork; extend/retract toward the target.
 let a=.08*sin(phase)-.18*charge-.22*impact+.29*shield+.19*defeat,b=-.09*cos(phase)+.15*charge+.19*impact-.24*shield-.15*defeat;
 // Tethers are flexible but cuffs have a fixed physical hinge.
 for(const [x,y,sx,sy] of [[185,195,193,201],[178,238,181,248]]){let ex=165+(x-165)*cos(a)-(y-214)*sin(a),ey=214+(x-165)*sin(a)+(y-214)*cos(a);g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo((sx+ex)/2+3,(sy+ey)/2,ex,ey);g.strokeStyle="#351426";g.lineWidth=7;g.stroke();g.strokeStyle="#a52c65";g.lineWidth=3;g.stroke()}
 at(165,214,a,()=>g.drawImage(left,-165,-214));
 const ex=660+(653-660)*cos(b)-(297-323)*sin(b),ey=323+(653-660)*sin(b)+(297-323)*cos(b);
 g.beginPath();g.moveTo(650,287);g.quadraticCurveTo(656,292,ex,ey);g.strokeStyle='#351426';g.lineWidth=8;g.stroke();g.strokeStyle='#ba3976';g.lineWidth=4;g.stroke();
 at(660,323,b,()=>g.drawImage(right,-660,-323));
 glow(260,201,15+14*charge,'#ff38a9',.40+.2*sin(phase*2)+.3*charge);
 glow(324,326,17+13*charge,'#ff43bd',.28+.18*cos(phase)+.3*charge);
}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()));
 return index<0?0:index;
}
function clock(n,ms){return ms<=340?1.47*ms/340:1.47+(ms-340)*(2.8-1.47)/440}
if(window.scanbornMoves)window.scanbornMoves.smokewraith=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source);if(!p?.width||!photo||!p.visible)return false;
 const unit=p.width*zoom/900/scale,n=moveIndex(title)+1,t=clock(n,780*progress);
 g=ctx;g.save();
 try{g.scale(dx<0?-unit:unit,unit);render(n,t,(performance.now()-p.start)/1000,Math.abs(dx)/unit,dy/unit,true,0,0)}
 finally{g.restore()}
 return true;
}
function render(n,t,T,X,Y,overlay,tx=205,ty=338){
 const attack=n>=1&&n<=7, hit=n===8||n===10, guard=n>=9&&n<=11, win=n===12, lose=n===13,
    ph=T*TAU/4, ch=attack?pulse(t,.04,.63,1.0,1.54):0,
    shield=guard?pulse(t,.08,.52,2.15,2.65):0,
    recoil=hit?pulse(t,.85,.94,1.14,1.68)*(n===10?.32:1):0,
    victory=win?pulse(t,.3,1.2,3.0,3.8):0, defeat=lose?ease(t,.45,2.8):0;
 const launch=ease(t,.73,1.44), fade=attack?pulse(t,.5,.74,1.75,2.48):0, imp=attack?exp(-((t-1.47)**2)/.016):0;
g.lineCap="round";g.lineJoin="round";
if(!overlay){
 let bodyX=X+32*recoil-15*ch-((n===1||n===2)?80*imp:0),bodyY=Y+9*sin(ph)*(1-defeat)-31*victory+9*defeat-10*ch+12*shield;
 let angle=.023*sin(ph)+.065*ch-.09*imp-.055*shield+.16*recoil-.07*victory+.24*defeat;
 if(victory>0){glow(X,Y,225,violet,.28*victory);particles(X,Y,234,T,victory,27)}
 if(shield>0){glow(bodyX,bodyY,250,purple,.27*shield);opacity(shield*.6,()=>ellipse(bodyX,bodyY,233,244,purple,true,6))}
 at(bodyX,bodyY,angle,()=>{
  const scale=.65-.03*defeat,sz=768*scale;
  opacity(1-.26*defeat,()=>{g.save();g.translate(-sz*.5,-sz*.5);g.scale(sz/768,sz/768);clawPose(ph,ch,imp,shield,defeat);g.restore();

  })
 });
 if(shield>0 && n!==11){opacity(shield,()=>{let x=bodyX-130,y=bodyY;at(x,y,-.08,()=>{g.beginPath();g.moveTo(-76,-164);g.bezierCurveTo(-156,-52,-152,86,-70,174);g.bezierCurveTo(-24,110,-20,-92,-76,-164);g.fillStyle='#a986e322';g.fill();g.strokeStyle='#cbabffb0';g.lineWidth=4;g.stroke();for(let i=0;i<4;i++)ribbon(-77,-105+i*68,48,1.5,.6);});});}
 if(shield>0 && n===11){opacity(shield,()=>{ellipse(bodyX,bodyY,234,247,'#9f71df83',true,3);ellipse(bodyX,bodyY,221,233,'#d8c2ff80',true,2);for(let i=0;i<8;i++){let a=i*TAU/8+T*.7;star(bodyX+229*cos(a),bodyY+239*sin(a),8,lilac)}});if(n===11)glow(bodyX,bodyY,225,lilac,.15*shield)}
 if(hit)shock(bodyX-147,bodyY-13,(t-.86)/.65,n===10?lilac:'#ee9cc9');
 if(lose)particles(bodyX,bodyY-60,140,T,defeat*.3,17);
return;
}
const bodyX=X+32*recoil-15*ch,bodyY=Y+9*sin(ph)*(1-defeat)-10*ch;
const mx=bodyX-190,my=bodyY-80;
 if(attack){
  opacity(ch,()=>{glow(mx,my,75,purple,.62);particles(mx,my,65,T,1,12)});
  if(n===1){opacity(fade,()=>{for(let i=0;i<3;i++){let p=clamp((t-.74-i*.075)/.63);at(mx+(tx-mx)*p,ty-29+i*29,-.45,()=>{g.beginPath();g.moveTo(55,-60);g.quadraticCurveTo(-90,-20,-51,57);g.quadraticCurveTo(-30,-5,55,-60);g.fillStyle=lilac;g.fill();g.strokeStyle=pale;g.lineWidth=2;g.stroke()})}})}
  if(n===2){opacity(fade,()=>{let x=mx+(tx-mx)*launch,y=ty-126*sin(launch*PI);orb(x,y,43,T);ellipse(tx,ty+70,32+96*imp,13+35*imp,lilac,true,4)})}
  if(n===3){opacity(fade,()=>{for(let i=0;i<12;i++){let p=clamp(launch-i*.028),x=mx+(tx-mx)*p,y=ty+(i-5)*10+20*sin(T*3+i);glow(x,y,32+45*p,purple,.8);ellipse(x,y,18+19*p,12+16*p,'#67469f42');star(x,y,3,lilac)}})}
  if(n===4){opacity(fade,()=>{let x=mx+(tx-mx)*launch;at(x,ty, -.25,()=>{g.beginPath();g.moveTo(-100,0);g.lineTo(-52,-36);g.lineTo(-14,-6);g.lineTo(27,-42);g.lineTo(84,0);g.lineTo(27,42);g.lineTo(-14,6);g.lineTo(-52,36);g.closePath();g.fillStyle='#7b4cbba0';g.fill();g.strokeStyle=pale;g.lineWidth=3;g.stroke()});glow(x,ty,100,violet,.55)})}
  if(n===5){opacity(fade,()=>{let x=mx+(tx-mx)*launch;orb(x,ty,42,T);if(t>1.30){let p=clamp((t-1.3)/.9);curve([[tx,ty],[tx+80,ty-100],[mx-40,my+60],[mx,my]],'#ee72c1a0',12*(1-p)+2);for(let k=0;k<7;k++){let u=clamp(p-k*.07);orb(tx+(mx-tx)*u,ty+(my-ty)*u-35*sin(u*PI),8+k%3,T)}}})}
  if(n===6){opacity(fade,()=>{for(let i=0;i<4;i++){let p=clamp(launch-.04*i);let x=mx+(tx-mx)*p,y=ty+sin(T*5+i)*42;at(x,y,i*PI/2+T*4,()=>{curve([[-60,-5],[-20,-60],[35,50],[66,0]],lilac,5);curve([[-60,15],[-20,-40],[35,65],[66,20]],purple,8);star(0,0,12,pale)})}})}
  if(n===7){opacity(fade,()=>{let x=mx+(tx-mx)*launch;ellipse(x,ty,119,91,'#351444bb');for(let i=0;i<3;i++)at(x,ty,T*.6+i*PI/3,()=>ellipse(0,0,113,32,lilac,true,3));for(let i=0;i<6;i++)at(x,ty,i*TAU/6+T*.6,()=>{g.beginPath();g.moveTo(40,0);g.quadraticCurveTo(150,-26,105,-75);g.quadraticCurveTo(120,-12,40,0);g.fillStyle='#512186';g.fill();g.strokeStyle=lilac;g.lineWidth=3;g.stroke()});glow(x,ty,109,purple,.68);star(x,ty,38,pale);particles(x,ty,137,T,.9,20)})}
  shock(tx,ty,(t-1.43)/.65,n===4?lilac:violet);
 }
}
function paintActor(p,now){
 g=p.ctx
 if(!photo)prepare(p.img)
 let n=0,t=0,T=(now-p.start)/1000
 const last=Math.max(p.attack,p.guard,p.hit<=now?p.hit:-Infinity),age=now-last
 if(now>=p.result){
   n=p.win?12:13;t=(now-p.result)*.00165
 }else if(last===p.hit&&age<600){
   n=p.protectedHit?(p.shield?11:10):8;t=.86+age*.003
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
   g.translate(-480,-337)
   render(n,t,T,480,337,false)
 }finally{g.restore()}
 if(n===13&&t>=3.2)p.settled=true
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
   }catch(err){detach(p);console.warn('Smokewraith static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Smokewraith"]')
 const old=players.get(side)
 if(old&&old.art===art&&old.img===img)return old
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Smokewraith animation unavailable',e)}}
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


