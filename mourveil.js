// Mourveil — approved spectral robes and veil, 14 motion states.
;(()=>{
'use strict'
let g,photo
const PI=Math.PI,TAU=PI*2,{sin,cos,sqrt,exp}=Math,zoom=1.32;
const cloth=[];
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const schedule=cb=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>{try{cb()}catch(e){console.warn('Mourveil cloth fallback',e)}},{timeout:500}):setTimeout(()=>{try{cb()}catch(e){console.warn('Mourveil cloth fallback',e)}},35);
const names=['Idle','Soot Swipe','Surge Slam','Smoke Puff','Rift Breaker','Veil Rupture','Veil Disruption','Veil of Silence','Hit','Guard','Guarded Hit','Shield','Victory','Defeat'];
const violet='#b68aff', pale='#f5eaff', purple='#7642cb', lilac='#d9b8ff', dark='#251839';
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
function prepare(img){
 photo=img;
 const N=660,src=canvas(N,N),ctx=src.getContext('2d');ctx.drawImage(img,0,0,N,N);const original=ctx.getImageData(0,0,N,N).data;
 // Separate local displacement maps for the loose upper veil and skirt. Face,
 // hands, bodice and legs remain rigid. No entire-sprite wave deformation.
 const vmap=new Float32Array(N*N),smap=new Float32Array(N*N),leg=new Float32Array(N*N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let X=x*768/N,Y=y*768/N,i=y*N+x;
   vmap[i]=smooth((X-265)/155)*(1-smooth((Y-270)/125));
   smap[i]=smooth((X-260)/195)*smooth((Y-365)/100)*(1-smooth((Y-565)/80));
 }
 let f=0;
 function next(){
 if(f>=16)return;
  const ph=TAU*f/16,rig=canvas(N,N),r=rig.getContext('2d'),im=r.createImageData(N,N),dst=im.data;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,j=i*4,v=vmap[i],s=smap[i];if(v+s<.0001){dst[j]=original[j];dst[j+1]=original[j+1];dst[j+2]=original[j+2];dst[j+3]=original[j+3];continue}
   // Veil lifted by its far edge; loose skirt tails trail behind.
   let xx=x-v*(4*cos(ph+.8)+2*sin(ph*2+x*.008))-s*4*sin(ph+1.2),yy=y-v*(9*sin(ph-x*.007)+3*cos(ph*2))-s*(6*sin(ph-.8-x*.006)+3*cos(ph*2));
   if(xx<0||yy<0||xx>=N-1||yy>=N-1)continue;
   let ix=Math.floor(xx),iy=Math.floor(yy),u=xx-ix,w=yy-iy,ids=[(iy*N+ix)*4,(iy*N+ix+1)*4,((iy+1)*N+ix)*4,((iy+1)*N+ix+1)*4],ws=[(1-u)*(1-w),u*(1-w),(1-u)*w,u*w],a=0,rr=0,gg=0,bb=0;
   for(let k=0;k<4;k++){let q=ids[k],aw=ws[k]*original[q+3];a+=aw;rr+=aw*original[q];gg+=aw*original[q+1];bb+=aw*original[q+2]}if(a>.01){dst[j]=rr/a;dst[j+1]=gg/a;dst[j+2]=bb/a;dst[j+3]=a}
  }
  r.putImageData(im,0,0);cloth.push(rig); f++; if(f<16)schedule(next);
 }
 schedule(next);
}

function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()));
 return index<0?0:index;
}
function clock(n,ms){return ms<=340?1.47*ms/340:1.47+(ms-340)*(2.8-1.47)/440}
if(window.scanbornMoves)window.scanbornMoves.mourveil=function(ctx,title,progress,dx,dy,source,scale){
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
 g.lineCap='round';g.lineJoin='round';
 if(!overlay){
 let bodyX=X+32*recoil-15*ch-((n===1||n===2)?80*imp:0),bodyY=Y+9*sin(ph)*(1-defeat)-31*victory+26*defeat-10*ch+12*shield;
 let angle=.023*sin(ph)+.065*ch-.09*imp-.055*shield+.16*recoil-.07*victory+.27*defeat;
 if(victory>0){glow(X,Y,225,violet,.28*victory);particles(X,Y,234,T,victory,27)}
 if(shield>0){glow(bodyX,bodyY,250,purple,.27*shield);opacity(shield*.6,()=>ellipse(bodyX,bodyY,233,244,purple,true,6))}
 at(bodyX,bodyY,angle,()=>{
  const scale=.65-.03*defeat,sz=768*scale; const f=Math.floor((T%4)/4*16)%16;
  opacity(1-.26*defeat,()=>{g.drawImage(cloth.length===16&&!defeat?cloth[f]:photo,-sz*.5,-sz*.5,sz,sz);
   // Eye, pendant and lips keep their original painted shape; only illumination changes.
   const eyeX=-sz*.5+sz*(205/768),eyeY=-sz*.5+sz*(145/768);
   const gemX=-sz*.5+sz*(151/768),gemY=-sz*.5+sz*(325/768);
   glow(gemX,gemY,12+8*ch,violet,.22+.18*sin(ph*2)+.45*ch);
   glow(eyeX,eyeY,6+5*ch,lilac,.14+.09*sin(ph*2)+.35*ch);
  })
 });

 if(shield>0 && n!==11){opacity(shield,()=>{let x=bodyX-130,y=bodyY;at(x,y,-.08,()=>{g.beginPath();g.moveTo(-76,-164);g.bezierCurveTo(-156,-52,-152,86,-70,174);g.bezierCurveTo(-24,110,-20,-92,-76,-164);g.fillStyle='#a986e322';g.fill();g.strokeStyle='#cbabffb0';g.lineWidth=4;g.stroke();for(let i=0;i<4;i++)ribbon(-77,-105+i*68,48,1.5,.6);});});}
 if(shield>0 && n===11){opacity(shield,()=>{ellipse(bodyX,bodyY,234,247,'#9f71df83',true,3);ellipse(bodyX,bodyY,221,233,'#d8c2ff80',true,2);for(let i=0;i<8;i++){let a=i*TAU/8+T*.7;star(bodyX+229*cos(a),bodyY+239*sin(a),8,lilac)}});if(n===11)glow(bodyX,bodyY,225,lilac,.15*shield)}
 if(hit)shock(bodyX-147,bodyY-13,(t-.86)/.65,n===10?lilac:'#ee9cc9');
 if(lose)particles(bodyX,bodyY-60,140,T,defeat*.3,17);
return;
 }
 const bodyX=X+32*recoil-15*ch,bodyY=Y+9*sin(ph)*(1-defeat)-10*ch;
 const mx=bodyX-143,my=bodyY-103;
 if(attack){
  opacity(ch,()=>{glow(mx,my,75,purple,.62);particles(mx,my,65,T,1,12)});
  if(n===1){opacity(fade,()=>{for(let i=0;i<3;i++){let p=clamp((t-.74-i*.075)/.63);ribbon(mx+(tx-mx)*p,ty-29+i*29,55+32*p,-.35+i*.35,1-p*.3)}})}
  if(n===2){opacity(fade,()=>{let x=mx+(tx-mx)*launch,y=ty-126*sin(launch*PI);orb(x,y,43,T);ellipse(tx,ty+70,32+96*imp,13+35*imp,lilac,true,4)})}
  if(n===3){opacity(fade,()=>{for(let i=0;i<12;i++){let p=clamp(launch-i*.028),x=mx+(tx-mx)*p,y=ty+(i-5)*10+20*sin(T*3+i);glow(x,y,32+45*p,purple,.8);ellipse(x,y,18+19*p,12+16*p,'#67469f42');star(x,y,3,lilac)}})}
  if(n===4){opacity(fade,()=>{let x=mx+(tx-mx)*launch;at(x,ty, -.25,()=>{g.beginPath();g.moveTo(-100,0);g.lineTo(-52,-36);g.lineTo(-14,-6);g.lineTo(27,-42);g.lineTo(84,0);g.lineTo(27,42);g.lineTo(-14,6);g.lineTo(-52,36);g.closePath();g.fillStyle='#7b4cbba0';g.fill();g.strokeStyle=pale;g.lineWidth=3;g.stroke()});glow(x,ty,100,violet,.55)})}
  if(n===5){opacity(fade,()=>{let x=mx+(tx-mx)*launch;for(let i=0;i<5;i++)ribbon(x,ty,86,i*TAU/5+T*2,.85);glow(x,ty,100,purple,.75);orb(x,ty,32,T);if(t>1.31)particles(tx,ty,130,T,1)})}
  if(n===6){opacity(fade,()=>{for(let i=0;i<4;i++){let p=clamp(launch-.04*i);ribbon(mx+(tx-mx)*p,ty+sin(T*5+i)*42,70,PI*.5+i*.42,.9)}for(let i=0;i<3;i++){let p=clamp((t-1.35)/.8);orb(tx+(mx-tx)*p,ty+sin(i*2+p*4)*34,9+i*3,T)}})}
  if(n===7){opacity(fade,()=>{let x=mx+(tx-mx)*launch;ellipse(x,ty,119,91,'#a778e85b');for(let i=0;i<3;i++)at(x,ty,T*.6+i*PI/3,()=>ellipse(0,0,113,32,lilac,true,3));for(let i=0;i<6;i++)ribbon(x,ty,104,i*TAU/6+T*.5,.65);glow(x,ty,109,purple,.68);star(x,ty,38,pale);particles(x,ty,137,T,.9,20)})}
  shock(tx,ty,(t-1.43)/.65,n===4?lilac:violet);
 }
}
function paintActor(p,now){
 g=p.ctx
 if(!photo)prepare(p.img)
 // RAF timestamps can precede a mount sampled later in the same browser frame.
 let n=0,t=0,T=Math.max(0,(now-p.start)/1000)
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
   }catch(err){detach(p);console.warn('Mourveil static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Mourveil"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Mourveil animation unavailable',e)}}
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


