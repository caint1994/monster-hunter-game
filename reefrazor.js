// Reefrazor — approved four-legged gait and physical serrated nose attacks.
;(()=>{
'use strict'
let g;
const PI=Math.PI,TAU=PI*2,{sin,cos,sqrt,exp}=Math,zoom=1.32;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const schedule=cb=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>{try{cb()}catch(e){console.warn('Reefrazor pose fallback',e)}},{timeout:500}):setTimeout(()=>{try{cb()}catch(e){console.warn('Reefrazor pose fallback',e)}},45);
const names=['Idle','Fin Jab','Surge Slam','Brine Shot','Rift Breaker','Armoured Undertow','Reef Rampart','Sawtooth Surge','Hit','Guard','Guarded Hit','Shield','Victory','Defeat','Four-legged walk'];
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e);
function at(x,y,r,fn,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function ellipse(x,y,rx,ry,col,stroke=false,w=2){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(stroke){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
function curve(ps,col,w){g.beginPath();g.moveTo(...ps[0]);g.bezierCurveTo(...ps[1],...ps[2],...ps[3]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function glow(x,y,r,col,a=1){opacity(a,()=>{let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2)})}
function star(x,y,r,col){g.beginPath();for(let i=0;i<8;i++){let p=i*PI/4,q=i%2?r*.27:r;let xx=x+cos(p)*q,yy=y+sin(p)*q;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.closePath();g.fillStyle=col;g.fill()}
let photo,poses=[],rests=[];
function prepare(img){
 photo=img;
 // Four independently articulated limbs. Each foot remains rigid; only the proximal blend flexes.
 // Distal inverse rotations/lifts are applied in separate anatomical regions.
 const N=560,pad=28,D=N+2*pad,sc=N/768,src=canvas(D,D),ctx=src.getContext('2d');
 ctx.drawImage(photo,pad,pad,N,N);const original=ctx.getImageData(0,0,D,D).data;
 const masks=new Float32Array(D*D*8);
 const gate=(x,a,b,w)=>smooth((x-a)/w)*(1-smooth((x-b)/w));
 for(let y=0;y<D;y++)for(let x=0;x<D;x++){
  const X=(x-pad)/sc,Y=(y-pad)/sc;
  // Far foreleg, far hindleg, near foreleg, near hindleg.  Avoid other limbs.
  let a=gate(X,105,301,43)*smooth((Y-482)/55)*(1-smooth((Y-660)/25));
  let b=gate(X,315,425,20)*smooth((Y-517)/35)*(1-smooth((Y-616)/25));
  let d=gate(X,393,556,40)*smooth((Y-476)/60)*(1-smooth((Y-695)/25));
  let e=gate(X,595,757,32)*smooth((Y-481)/59)*(1-smooth((Y-650)/25));
  // Prevent nearby paws from receiving two transforms.
  if(X<438)d*=smooth((X-413)/22);
  // Head and tail are rigid at their tips, with very small rotation at their roots.
  let head=(1-smooth((X-259)/74))*(1-smooth((Y-485)/37));
  let tail=smooth((X-553)/69)*(1-smooth((Y-410)/60));
  masks.set([a,b,d,e,head,tail,X,Y],(y*D+x)*8);
 }
 const piv=[[292,486],[422,516],[473,468],[650,482],[305,427],[649,423]];
 // Rear/fore steps use opposing diagonal pairs with quarter-cycle offset: a grounded four-beat walk.
 const offsets=[0,.5,.25,.75];
 function make(ph,amount,rest=false){
   const rig=canvas(D,D),r=rig.getContext('2d'),im=r.createImageData(D,D),dst=im.data;
   const motions=offsets.map((o,i)=>{let theta=ph+o*TAU,q=sin(theta),lift=amount*22*Math.max(0,cos(theta));let ang=(rest?.012:.155)*amount*q;return [cos(ang),sin(ang),lift]});
   for(let ang of [(.012+.008*amount)*sin(ph),(.028+.012*amount)*sin(ph+.8)])motions.push([cos(ang),sin(ang),0]);
   for(let i=0;i<D*D;i++){
    let off=i*8,X=masks[off+6],Y=masks[off+7],xx=X,yy=Y,k=i*4;
    if(masks[off]+masks[off+1]+masks[off+2]+masks[off+3]+masks[off+4]+masks[off+5]<.00001){dst.set(original.subarray(k,k+4),k);continue}
    for(let j=0;j<6;j++){
     const w=masks[off+j];if(w<.00001)continue;
     let [px,py]=piv[j],[co,si,lift]=motions[j],dx=X-px,dy=Y-py;
     xx+=w*(dx*co+(dy+lift)*si-dx);yy+=w*(-dx*si+(dy+lift)*co-dy);
    }
    xx=xx*sc+pad;yy=yy*sc+pad;if(xx<0||yy<0||xx>=D-1||yy>=D-1)continue;
    let ix=Math.floor(xx),iy=Math.floor(yy),u=xx-ix,v=yy-iy,ids=[(iy*D+ix)*4,(iy*D+ix+1)*4,((iy+1)*D+ix)*4,((iy+1)*D+ix+1)*4],ws=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],aa=0,rr=0,gg=0,bb=0;
    for(let l=0;l<4;l++){let m=ids[l],aw=ws[l]*original[m+3];aa+=aw;rr+=aw*original[m];gg+=aw*original[m+1];bb+=aw*original[m+2]}
    if(aa>.01){dst[k]=rr/aa;dst[k+1]=gg/aa;dst[k+2]=bb/aa;dst[k+3]=aa}
   }r.putImageData(im,0,0);return rig;
 }
 let job=0;
 function next(){
   if(job<8)rests.push(make(job*TAU/8,.10,true));
   else poses.push(make((job-8)*TAU/24,1));
   job++;if(job<32)schedule(next);
 }
 schedule(next);
}
function pose(phase,walking){
 const arr=walking?poses:rests,count=walking?24:8,i=Math.floor(((phase%TAU+TAU)%TAU)/TAU*count)%count,sz=768*616/560,pad=768*28/560;
 const frame=arr[i]||rests[i%8];
 if(frame)g.drawImage(frame,-pad,-pad,sz,sz);else g.drawImage(photo,0,0,768,768);
}
function steelSparks(x,y,t,a){
 opacity(a,()=>{for(let j=0;j<11;j++){let q=j*2.399,rr=(16+96*t)*(.26+.74*((j*.618)%1)),xx=x+cos(q)*rr,yy=y+sin(q)*rr*.65;at(xx,yy,q,()=>{curve([[-3,0],[0,0],[4,0],[10*(1-t)+3,0]],j%3?'#e6f6ff':'#ffd9a0',2.5)});if(j%4===0)star(xx,yy,3,'#e3f6ff')}})
}
function contactSlice(x,y,r,rot,a){
 opacity(a,()=>at(x,y,rot,()=>{
  curve([[-r*.68,-r*.51],[-r*.22,-r*.44],[r*.30,-r*.1],[r*.45,r*.63]],'#9bd5ed90',8);
  curve([[-r*.68,-r*.51],[-r*.22,-r*.44],[r*.30,-r*.1],[r*.45,r*.63]],'#f4fbff',3);
 }))
}
function splash(x,y,t,a){
 opacity(a,()=>{for(let j=0;j<13;j++){let q=j*2.399,rr=12+80*t,xx=x+cos(q)*rr,yy=y-10+sin(q)*rr*.65;ellipse(xx,yy,2+j%3,5+j%4,'#67d7e6aa');ellipse(xx-1,yy-2,1,2,'#e7feff')}})
}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()));
 return index<0?0:index;
}
function clock(n,ms){const first=n===7?1.12:1.46;return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440}
if(window.scanbornMoves)window.scanbornMoves.reefrazor=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source);if(!p?.width||!photo||!p.visible)return false;
 const unit=p.width*zoom/900/scale,n=moveIndex(title)+1,t=clock(n,780*progress);
 g=ctx;g.save();
 try{g.scale(dx<0?-unit:unit,unit);const X=Math.abs(dx)/unit,Y=dy/unit; {p.flightStamp=performance.now();p.canvas.style.visibility="hidden";render(n,t,(performance.now()-p.start)/1000,X,Y,false,0,0,true)} render(n,t,(performance.now()-p.start)/1000,X,Y,true,0,0,true)}
 finally{g.restore()}
 return true;
}
function render(n,t,T,X,Y,overlay,tx=205,ty=386,travelling=false){
 const attack=n>=1&&n<=7,walk=false,hit=n===8||n===10,guard=n>=9&&n<=11,win=n===12,lose=n===13;
 const ph=T*TAU/3.8,charge=attack?pulse(t,.05,.43,.58,1.03):0;
 const guarded=guard?pulse(t,.10,.55,2.05,2.65):0,recoil=hit?pulse(t,.78,.90,1.18,1.68)*(n===10?.3:1):0;
 const victory=win?pulse(t,.28,.85,3.1,3.8):0,defeat=lose?ease(t,.45,2.8):0;
 const times=n===7?[1.12,1.77]:[1.46],imp=attack?Math.max(...times.map(i=>exp(-((t-i)**2)/.009))):0;
 // The creature physically travels to the target. Each step uses all four leg poses.
 let travel=0,phase=0,moving=false;
 if(attack){
  travel=n===7?Math.max(pulse(t,.35,1.10,1.22,1.43),pulse(t,1.43,1.75,1.85,2.48)):pulse(t,.42,1.44,1.56,2.34);
  phase=t*TAU*2.25;moving=travel>0.025&&(imp<.84);
 }else if(walk){travel=clamp(T/5.8);phase=T*TAU*1.4;moving=T<5.8;}

 // Rigid blade follows head/body pitch; every impact happens near the tip.
 const stride=attack&&travelling?Math.max(0,X-245)*travel:0;
 let pitch=.006*sin(ph)+charge*.10+recoil*.11+guarded*.04+defeat*.14-victory*.09;
 if(attack){pitch+=(n===2?-.25:n===4?-.17:n===5?.18:n===7?-.10:n===6?.025:-.04)*imp;}
 const leap=n===2?40*pulse(t,.62,1.17,1.23,1.52):0;
 let bx=X-stride+24*recoil,by=Y*(travelling?1-travel:1)+(moving?3*cos(phase*2):1.5*sin(ph))+guarded*11+defeat*22-victory*15-leap;
 let sz=768*(attack?.64:.67);
 g.lineCap='round';g.lineJoin='round';
 if(!overlay){
 if(victory>0)glow(bx,by,200,'#3fb6d8',victory*.18);
 if(guarded>0&&n===11)glow(bx,by,235,'#8abccb',.22*guarded);
 at(bx,by,pitch,()=>{opacity(1-.27*defeat,()=>{g.save();g.translate(-sz/2,-sz/2);g.scale(sz/768,sz/768);pose(moving?phase:ph,moving);g.restore()})});
 if(guarded>0){opacity(guarded,()=>{let x=bx-190,y=by+15;
  at(x,y,-.08,()=>{g.beginPath();g.moveTo(-17,-102);g.quadraticCurveTo(-79,-22,-38,87);g.quadraticCurveTo(24,12,-17,-102);g.fillStyle='#acc0df25';g.fill();g.strokeStyle='#d3e5f399';g.lineWidth=3;g.stroke()});
  if(n===11){ellipse(bx,by,251,233,'#8bcad366',true,3);ellipse(bx,by,239,220,'#d8f1f488',true,1);}
 })}
 if(hit){let dt=(t-.84)/.55;if(dt>=0&&dt<=1)steelSparks(bx-130,by+28,dt,1-dt)}
 if(victory>0)opacity(victory*.7,()=>{for(let i=0;i<7;i++){let a=i*2.399+T*.4;star(bx+cos(a)*204,by+sin(a)*170,3+2*sin(i+T)**2,'#dceff5')}});
 return;
 }
 if(attack){
  for(const impact of times){let dt=t-impact,q=exp(-(dt*dt)/.010),after=dt>=0?Math.max(0,1-dt/.38):0;
   // No disembodied swords or projectiles: tiny blade-contact trails and sparks.
   const tipX=bx+cos(pitch)*(-sz*.49)-sin(pitch)*sz*.09,tipY=by+sin(pitch)*(-sz*.49)+cos(pitch)*sz*.09;
   const fx=q>.3?tipX:tx,fy=q>.3?tipY:ty;
   if(n!==6){contactSlice(fx,fy,n===2?62:43,n===5?-.7:n===2?.85:n===4?.45:n===7?-1.0:0,q*.9)}
   if(n===3)splash(fx,fy,Math.max(0,dt)*2.4,after);
   steelSparks(fx,fy,Math.max(0,dt)/.38,Math.max(q*.7,after*.9));
  }
  if(n===6)opacity(imp*.9,()=>{ellipse(tx+16,ty,34,40,'#b4c8e166',true,3);for(let i=0;i<4;i++)star(tx-9+i*12,ty-24+i*10,5,'#e0ecff')});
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
   }catch(err){detach(p);console.warn('Reefrazor static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Reefrazor"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Reefrazor animation unavailable',e)}}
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


