// Razorfinn — approved six physical contact animations and one brine projectile.
;(()=>{
'use strict'
let g;
const PI=Math.PI,TAU=PI*2,{sin,cos,sqrt,exp}=Math,zoom=1.32;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const schedule=cb=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>{try{cb()}catch(e){console.warn('Razorfinn pose fallback',e)}},{timeout:500}):setTimeout(()=>{try{cb()}catch(e){console.warn('Razorfinn pose fallback',e)}},45);
const names=['Idle','Fin Jab','Surge Slam','Brine Shot','Rift Breaker','Reef Flash','Reef Pursuit','Wake Cutter','Hit','Guard','Guarded Hit','Shield','Victory','Defeat'];
const violet='#27d5fd', pale='#e3fbff', purple='#0d79bc', lilac='#67eaff', dark='#092d4c';
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e);
function at(x,y,r,fn,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function glow(x,y,r,col,a=1){if(r<=0)return;opacity(a,()=>{let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r)})}
function ellipse(x,y,rx,ry,col,stroke=false,w=2){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);if(stroke){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
function curve(pts,col,w){g.beginPath();g.moveTo(...pts[0]);g.bezierCurveTo(...pts[1],...pts[2],...pts[3]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function star(x,y,r,col){g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.24,y-r*.24);g.lineTo(x+r,y);g.lineTo(x+r*.24,y+r*.24);g.lineTo(x,y+r);g.lineTo(x-r*.24,y+r*.24);g.lineTo(x-r,y);g.lineTo(x-r*.24,y-r*.24);g.closePath();g.fillStyle=col;g.fill()}
function ribbon(x,y,r,rot,alpha){opacity(alpha,()=>at(x,y,rot,()=>{let ps=[[-r,0],[-r*.46,-r*.8],[r*.59,r*.82],[r,0]];curve(ps,'#229edc7a',r*.36);curve(ps,'#a5ecffb9',r*.19);curve(ps,pale,2.5);for(let k=0;k<6;k++) star(-r+2*r*k/5,9*sin(k*1.8),3,lilac)}))}
function particles(x,y,r,t,a,n=24){opacity(a,()=>{for(let k=0;k<n;k++){let ang=k*2.4+t*.7,dist=r*(.22+.78*((k*.618)%1));let xx=x+cos(ang)*dist,yy=y+sin(ang)*dist*.72;glow(xx,yy,11,violet,.45);star(xx,yy,2.4+(k%4),k%2?lilac:pale)}})}
function orb(x,y,r,t){glow(x,y,r*2.3,purple,.85);ellipse(x,y,r,r,dark);for(let i=0;i<3;i++)at(x,y,t*5+i*TAU/3,()=>{g.beginPath();g.ellipse(0,0,r,r*.34,0,0,TAU);g.strokeStyle=violet;g.lineWidth=3;g.stroke()});glow(x,y,r*.8,white,.8);star(x,y,r*.48,pale)}
const white='#ffffff';
function shock(x,y,t,col=violet){if(t<0||t>1)return;opacity((1-t)**1.4,()=>{glow(x,y,145*(.4+t),col,.7);ellipse(x,y,24+100*t,20+90*t,col,true,5*(1-t)+1);star(x,y,50*(1-t),pale);for(let k=0;k<12;k++){let a=k*TAU/12;star(x+cos(a)*105*t,y+sin(a)*100*t,7*(1-t)+2,pale)}})}
let photo,poses=[];
function prepare(img){
 photo=img;
 const N=560,pad=16,D=N+2*pad,sc=N/768,src=canvas(D,D),ctx=src.getContext('2d');
 ctx.drawImage(photo,pad,pad,N,N);const original=ctx.getImageData(0,0,D,D).data;
 const jointMasks=new Float32Array(D*D*6);
 for(let y=0;y<D;y++)for(let x=0;x<D;x++){let X=(x-pad)/sc,Y=(y-pad)/sc;
  // Keep torso, face, knees and feet rigid. Movement is localized to the fins, tail and lower jaw.
  let tail=smooth((X-520)/76)*(1-smooth((Y-(330+.48*Math.max(0,X-520)))/45));
  let fin=smooth((X-367)/92)*smooth((Y-294)/51)*(1-smooth((Y-(.92*X+5))/35))*(1-smooth((X-700)/48))*(1-tail);
  let jaw=smooth((X-48)/33)*(1-smooth((X-184)/38))*smooth((Y-360)/20)*(1-smooth((Y-412)/18));
  let lead=smooth((Y-402)/50)*(1-smooth((X-142)/38))*(1-smooth((Y-622)/23));
  jointMasks.set([tail,fin,jaw,lead,X,Y],(y*D+x)*6);
 }
 let job=0; function next(){
 const stage=job<8?0:1+Math.floor((job-8)/4), f=stage===0?job:(job-8)%4;
   const power=Math.min(stage,2)/2,ph=f*TAU/(stage===0?8:4),rig=canvas(D,D),r=rig.getContext('2d'),im=r.createImageData(D,D),dst=im.data;
   const a=.047*sin(ph)-power*.060,b=.038*sin(ph+.8)+power*.075,j=stage>=3?(stage===3?.16:.31):.025*sin(ph*2)-power*.13;
   const l=.025*sin(ph-.6)+power*.09;
   const cs=[cos(a),cos(b),cos(j),cos(l)],ss=[sin(a),sin(b),sin(j),sin(l)],piv=[[550,284],[373,311],[205,358],[145,395]];
   for(let i=0;i<D*D;i++){let off=i*6,w0=jointMasks[off],w1=jointMasks[off+1],w2=jointMasks[off+2],w3=jointMasks[off+3],X=jointMasks[off+4],Y=jointMasks[off+5],k=i*4;
    if(w0+w1+w2+w3<.00001){dst[k]=original[k];dst[k+1]=original[k+1];dst[k+2]=original[k+2];dst[k+3]=original[k+3];continue;}
    let xx=X,yy=Y,weights=[w0,w1,w2,w3];
    for(let n=0;n<4;n++){let w=weights[n],[px,py]=piv[n],dx=X-px,dy=Y-py;xx+=w*(dx*cs[n]+dy*ss[n]-dx);yy+=w*(-dx*ss[n]+dy*cs[n]-dy)}
    xx=xx*sc+pad;yy=yy*sc+pad;if(xx<0||yy<0||xx>=D-1||yy>=D-1)continue;
    let ix=Math.floor(xx),iy=Math.floor(yy),u=xx-ix,v=yy-iy,ids=[(iy*D+ix)*4,(iy*D+ix+1)*4,((iy+1)*D+ix)*4,((iy+1)*D+ix+1)*4],ws=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],aa=0,rr=0,gg=0,bb=0;
    for(let l=0;l<4;l++){let m=ids[l],aw=ws[l]*original[m+3];aa+=aw;rr+=aw*original[m];gg+=aw*original[m+1];bb+=aw*original[m+2]}
    if(aa>.01){dst[k]=rr/aa;dst[k+1]=gg/aa;dst[k+2]=bb/aa;dst[k+3]=aa}
   }r.putImageData(im,0,0);poses.push(rig);job++;if(job<24)schedule(next);
 }
 schedule(next);
}
function sharkPose(phase,charge,impact,shield,defeat,bite=0){
 const stage=bite>.12?(bite>.60?4:3):Math.round(clamp(charge+impact+shield)*2),count=stage?4:8,phaseIndex=Math.floor(((phase%TAU+TAU)%TAU)/TAU*count)%count,idx=stage?8+(stage-1)*4+phaseIndex:phaseIndex,sz=768*(592/560),pad=768*16/560;
 const pose=poses[idx]||poses[phaseIndex];
 if(pose)g.drawImage(pose,-pad,-pad,sz,sz);else g.drawImage(photo,0,0,768,768);
 glow(139,319,11+7*charge,'#18d3ef',.22+.1*sin(phase*2)+.45*charge);
}
function splash(x,y,r,t,a){
 opacity(a,()=>{for(let i=0;i<19;i++){let ang=i*2.4+t*.5,dist=r*(.3+.7*((i*.618)%1));let xx=x+cos(ang)*dist,yy=y+sin(ang)*dist*.78;ellipse(xx,yy,3+i%4,6+i%4,'#43d4f6af');ellipse(xx-1,yy-2,1.5,2,pale)}});
}
function wake(x,y,r,rot,a){opacity(a,()=>at(x,y,rot,()=>{g.beginPath();g.moveTo(r,-r*.53);g.quadraticCurveTo(-r*.88,-r*.33,-r*.67,r*.57);g.quadraticCurveTo(-r*.46,-r*.03,r,-r*.53);g.fillStyle='#0c9fcdad';g.fill();g.strokeStyle=pale;g.lineWidth=3;g.stroke();curve([[r*.75,-r*.42],[-r*.24,-r*.46],[-r*.45,.08*r],[-r*.46,.42*r]],lilac,4)}))}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()));
 return index<0?0:index;
}
function clock(n,ms){const first=n===6?1.1:1.47;return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440}
if(window.scanbornMoves)window.scanbornMoves.razorfinn=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source);if(!p?.width||!photo||!p.visible)return false;
 const unit=p.width*zoom/900/scale,n=moveIndex(title)+1,t=clock(n,780*progress);
 g=ctx;g.save();
 try{g.scale(dx<0?-unit:unit,unit);const X=Math.abs(dx)/unit,Y=dy/unit; if(n!==3){p.flightStamp=performance.now();p.canvas.style.visibility="hidden";render(n,t,(performance.now()-p.start)/1000,X,Y,false,0,0,true)} render(n,t,(performance.now()-p.start)/1000,X,Y,true,0,0,true)}
 finally{g.restore()}
 return true;
}
function render(n,t,T,X,Y,overlay,tx=205,ty=338,travelling=false){
 const attack=n>=1&&n<=7, hit=n===8||n===10, guard=n>=9&&n<=11, win=n===12, lose=n===13,
    ph=T*TAU/4, ch=attack?pulse(t,.04,.63,1.0,1.54):0,
    shield=guard?pulse(t,.08,.52,2.15,2.65):0,
    recoil=hit?pulse(t,.85,.94,1.14,1.68)*(n===10?.32:1):0,
    victory=win?pulse(t,.3,1.2,3.0,3.8):0, defeat=lose?ease(t,.45,2.8):0;
 const launch=ease(t,.73,1.44), fade=attack?pulse(t,.5,.74,1.75,2.48):0;
 const times=n===6?[1.10,1.77]:[1.47];
 const impacts=times.map(v=>exp(-((t-v)**2)/.009));
 const imp=attack?Math.max(...impacts):0;
 const biting=n===2||n===4||n===6;
 const bite=biting?Math.max(...times.map(v=>pulse(t,v-.14,v-.025,v+.12,v+.31))):0;
g.lineCap="round";g.lineJoin="round";
 let stride=n===1?272*pulse(t,.66,1.40,1.50,2.05):
 n===2?313*pulse(t,.52,1.40,1.55,2.18):
 n===4?315*pulse(t,.75,1.40,1.57,2.17):
 n===5?286*pulse(t,1.03,1.39,1.49,1.86):
 n===6?310*Math.max(pulse(t,.50,1.05,1.19,1.43),pulse(t,1.39,1.74,1.93,2.38)):
 n===7?274*pulse(t,.53,1.34,1.58,2.2):0;
 if(attack){if(travelling){const maxStride=n===2||n===4||n===6?315:274;stride*=Math.max(0,X-(biting?165:205))/maxStride;}else stride=0;}
 let leap=n===2?82*sin(Math.PI*ease(t,.48,1.48)):n===12?17*victory:0;
 let bodyX=X+32*recoil+11*ch-stride,bodyY=Y*(travelling?1-clamp(stride/Math.max(1,X-(biting?165:205))):1)+3*sin(ph)*(1-defeat)-22*victory+9*defeat-10*ch+12*shield-leap;
 let angle=.023*sin(ph)+.065*ch-(n===1||n===5||n===7?.23:.10)*imp-.055*shield+.16*recoil-.07*victory+.15*defeat;
 if(!overlay){
 if(victory>0){glow(X,Y,225,violet,.28*victory);particles(X,Y,234,T,victory,27)}
 if(shield>0){glow(bodyX,bodyY,250,purple,.27*shield);opacity(shield*.6,()=>ellipse(bodyX,bodyY,233,244,purple,true,6))}
 at(bodyX,bodyY,angle,()=>{
  const scale=.65-.03*defeat,sz=768*scale;
  opacity(1-.26*defeat,()=>{g.save();g.translate(-sz*.5,-sz*.5);g.scale(sz/768,sz/768);sharkPose(ph,ch,imp,shield,defeat,bite);g.restore();

  })
 });
 if(shield>0 && n!==11){opacity(shield,()=>{let x=bodyX-130,y=bodyY;at(x,y,-.08,()=>{g.beginPath();g.moveTo(-76,-164);g.bezierCurveTo(-156,-52,-152,86,-70,174);g.bezierCurveTo(-24,110,-20,-92,-76,-164);g.fillStyle='#8deeff22';g.fill();g.strokeStyle='#b1efffb0';g.lineWidth=4;g.stroke();for(let i=0;i<4;i++)ribbon(-77,-105+i*68,48,1.5,.6);});});}
 if(shield>0 && n===11){opacity(shield,()=>{ellipse(bodyX,bodyY,234,247,'#45ddff83',true,3);ellipse(bodyX,bodyY,221,233,'#cef8ff80',true,2);for(let i=0;i<8;i++){let a=i*TAU/8+T*.7;star(bodyX+229*cos(a),bodyY+239*sin(a),8,lilac)}});if(n===11)glow(bodyX,bodyY,225,lilac,.15*shield)}
 if(hit)shock(bodyX-147,bodyY-13,(t-.86)/.65,n===10?lilac:'#ee9cc9');
 if(lose)particles(bodyX,bodyY-60,140,T,defeat*.3,17);
return;
}
const mx=X-205,my=bodyY-25;
 if(attack){
  // Contact moves have no travelling energy projectile. Effects appear only
  // at the collision, with brief motion streaks attached to the moving body.
  if(n===3){
   opacity(fade,()=>{for(let i=0;i<9;i++){let p=clamp(launch-i*.026),x=mx+(tx-mx)*p,y=ty+(i-4)*8+8*sin(T*3+i);ellipse(x,y,10+13*p,6+8*p,'#40cfff9c');ellipse(x-3,y-3,3,2,pale);glow(x,y,24,purple,.35)}});
   let z=(t-1.43)/.6;if(z>=0&&z<=1){opacity(1-z,()=>{ellipse(tx,ty,20+90*z,15+65*z,lilac,true,3);splash(tx,ty,40+90*z,T,1)})}
  }else{
   const moving=clamp(stride/290)*(1-imp*.55);
   opacity(moving*.63,()=>{for(let i=0;i<6;i++){let x=bodyX+80+i*17,y=bodyY-45+i*23;curve([[x,y],[x+35,y+2],[x+68,y-1],[x+118,y+4]],i%2?'#e6f9ffbb':'#79d7f49a',i%2?2:3)}});
   for(let k=0;k<times.length;k++){
    const dt=t-times[k],hit=exp(-(dt*dt)/.010),residual=dt>=0?Math.max(0,1-dt/.36):0;
    if(biting){
     // The real lower jaw closes at contact. Only a brief impact spark; no overlay teeth.
     opacity(hit,()=>{for(let j=0;j<5;j++){let a=(j-2)*.48,rr=32+4*j;at(tx-10,ty,a,()=>{curve([[0,0],[-8,-3],[-rr*.65,-2],[-rr,0]],'#e6f9ff',2.2)})}});
    }else{
     opacity(hit,()=>{let num=n===7?3:n===1?1:2;for(let j=0;j<num;j++){let a=(n===5?-.23:n===7?-.7:.72)+j*.65;at(tx,ty,a,()=>{curve([[-50,-32],[-9,-44],[28,0],[43,37]],'#dff8ff',4);curve([[-46,-30],[-8,-42],[28,2],[40,36]],'#72d2e9',2)})}});
    }
    opacity(residual,()=>{for(let q=0;q<8;q++){let a=q*TAU/8,rr=18+dt*125;star(tx+rr*cos(a),ty+rr*sin(a),2.5*(1+residual),'#dcebf3')}});
   }
  }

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
     p.img.style.visibility='hidden';p.canvas.style.visibility=now-(p.flightStamp??-Infinity)<85&&now-p.attack<800?'hidden':'visible'
   }catch(err){detach(p);console.warn('Razorfinn static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Razorfinn"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Razorfinn animation unavailable',e)}}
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


