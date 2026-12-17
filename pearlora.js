// Pearlora — approved articulated shell weapons and physical shell guard.
;(()=>{
'use strict'
let g;
const PI=Math.PI,TAU=PI*2,{sin,cos,sqrt,exp,hypot,atan2}=Math,zoom=1.32;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const schedule=cb=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>{try{cb()}catch(e){console.warn('Pearlora pose fallback',e)}},{timeout:500}):setTimeout(()=>{try{cb()}catch(e){console.warn('Pearlora pose fallback',e)}},45);
const names=['Idle','Bubble Tail','Surge Slam','Foam Bolt','Rift Breaker','Pearl Resonance','Pearl Barrier','Moonpool Pulse','Hit','Guard','Guarded Hit','Shield','Victory','Defeat'];
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e);
function at(x,y,r,fn,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function ellipse(x,y,rx,ry,col,stroke=false,w=2){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(stroke){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
function curve(ps,col,w){g.beginPath();g.moveTo(...ps[0]);g.bezierCurveTo(...ps[1],...ps[2],...ps[3]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function glow(x,y,r,col,a=1){opacity(a,()=>{let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r)})}
function star(x,y,r,col){g.beginPath();for(let i=0;i<8;i++){let a=i*PI/4,q=i%2?r*.24:r;let xx=x+cos(a)*q,yy=y+sin(a)*q;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.closePath();g.fillStyle=col;g.fill()}
function pearl(x,y,r,a=1){opacity(a,()=>{let d=g.createRadialGradient(x-r*.33,y-r*.40,0,x,y,r);d.addColorStop(0,'#ffffff');d.addColorStop(.28,'#f4dcf3');d.addColorStop(.56,'#a8d9f3');d.addColorStop(.85,'#a39bdb');d.addColorStop(1,'#f7dda4');ellipse(x,y,r,r,d);ellipse(x,y,r,r,'#ffe6b7a8',true,1.6);ellipse(x-r*.24,y-r*.28,r*.20,r*.12,'#ffffffd3')})}
let photo,body,arms=[],shellTex,ready=false,preparing=false;
function path(h,pts){h.beginPath();for(let i=0;i<pts.length;i++){i?h.lineTo(...pts[i]):h.moveTo(...pts[i])}h.closePath()}
function cut(pts){let a=canvas(768,768),h=a.getContext('2d');path(h,pts);h.clip();h.drawImage(photo,0,0);return a}
const L={
 root:[224,350],elbow:[164,393],wrist:[103,433],bend:-1,gem:[62,438],
 upper:[[219,338],[241,355],[215,384],[185,407],[166,418],[148,395],[171,376],[196,363]],
 lower:[[164,380],[183,402],[162,423],[124,447],[108,457],[93,443],[94,421],[108,413],[136,395]],
 shell:[[0,196],[121,196],[144,217],[164,233],[165,260],[171,270],[173,291],[175,312],[176,331],[176,351],[174,369],[151,383],[124,399],[108,413],[114,421],[115,436],[107,451],[109,460],[109,479],[89,510],[73,537],[44,535],[0,535]]
};
const R={
 root:[313,325],elbow:[402,342],wrist:[517,352],bend:1,gem:[592,334],
 upper:[[305,305],[335,310],[374,326],[412,327],[433,341],[419,360],[397,365],[370,352],[331,341],[306,335]],
 lower:[[396,323],[430,322],[463,326],[490,337],[511,330],[529,336],[531,368],[509,377],[481,378],[459,379],[430,379],[402,372],[390,352]],
 shell:[[430,0],[768,0],[768,277],[760,297],[759,332],[754,358],[743,377],[720,389],[719,412],[697,433],[646,439],[629,451],[602,452],[583,436],[568,435],[544,421],[539,397],[536,379],[530,379],[516,376],[503,364],[505,347],[516,339],[526,330],[516,315],[496,291],[465,268],[439,251],[414,239],[397,229],[381,211],[377,187],[382,161],[393,147],[392,117],[398,96],[418,78],[449,67],[453,50]]
};
function cutCompact(pts){
 const x=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[0])))-1),y=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[1])))-1),
       w=Math.min(768,Math.ceil(Math.max(...pts.map(p=>p[0])))+1)-x,h=Math.min(768,Math.ceil(Math.max(...pts.map(p=>p[1])))+1)-y;
 const img=canvas(w,h),ctx=img.getContext('2d');ctx.translate(-x,-y);path(ctx,pts);ctx.clip();ctx.drawImage(photo,0,0);return {img,x,y};
}
function cleanBody(a){
 const h=a.getContext('2d'),im=h.getImageData(0,0,768,768),d=im.data,N=768*768,seen=new Uint8Array(N),queue=new Int32Array(N);let biggest=[];
 for(let i=0;i<N;i++){
  if(seen[i]||d[i*4+3]<=8)continue;
  let end=1;queue[0]=i;seen[i]=1;
  for(let j=0;j<end;j++){let k=queue[j],x=k%768,y=(k/768)|0;
   let v=k-1;if(x&&!seen[v]&&d[v*4+3]>8){seen[v]=1;queue[end++]=v}
   v=k+1;if(x<767&&!seen[v]&&d[v*4+3]>8){seen[v]=1;queue[end++]=v}
   v=k-768;if(y&&!seen[v]&&d[v*4+3]>8){seen[v]=1;queue[end++]=v}
   v=k+768;if(y<767&&!seen[v]&&d[v*4+3]>8){seen[v]=1;queue[end++]=v}
  }
  if(end>biggest.length)biggest=queue.slice(0,end);
 }
 let keep=new Uint8Array(N);for(let k of biggest){keep[k]=1;let x=k%768,y=(k/768)|0;if(x)keep[k-1]=1;if(x<767)keep[k+1]=1;if(y)keep[k-768]=1;if(y<767)keep[k+768]=1}
 for(let k=0;k<N;k++)if(!keep[k])d[k*4+3]=0;h.putImageData(im,0,0)
}
function prepare(img){
 photo=img;body=canvas(768,768);let h=body.getContext('2d');h.drawImage(photo,0,0);
 for(const item of [L,R]){
  let parts=[item.upper,item.lower,item.shell];arms.push({...item,layers:parts.map(cutCompact)});
  h.globalCompositeOperation='destination-out';for(const p of parts){path(h,p);h.fill()}
 }
 h.globalCompositeOperation='destination-out';path(h,[[144,240],[167,240],[167,277],[144,277]]);h.fill();path(h,[[533,374],[552,374],[562,421],[537,419]]);h.fill();
 cleanBody(body);
 // Real iridescent shell only; excludes the hand and surrounding artwork.
 let tex=cut([[456,61],[471,30],[504,18],[538,24],[565,8],[620,13],[654,37],[671,62],[706,66],[728,109],[729,137],[751,160],[767,203],[765,260],[744,286],[748,319],[725,355],[699,363],[657,392],[620,421],[583,410],[573,372],[566,314],[544,292],[510,263],[474,244],[440,216],[412,196],[400,166],[408,134],[410,110],[431,82]]);
 shellTex=canvas(368,434);shellTex.getContext('2d').drawImage(tex,400,0,368,434,0,0,368,434);
}
function solve(a,desired){
 let [sx,sy]=a.root,[ex,ey]=a.elbow,[wx,wy]=a.wrist,l1=hypot(ex-sx,ey-sy),l2=hypot(wx-ex,wy-ey);
 let dx=desired[0]-sx,dy=desired[1]-sy,d=hypot(dx,dy)||1e-6,len=Math.max(Math.abs(l1-l2)+3,Math.min(d,l1+l2-.1)),ux=dx/d,uy=dy/d;
 let q=(len*len+l1*l1-l2*l2)/(2*len),perp=Math.sqrt(Math.max(0,l1*l1-q*q))*a.bend;
 return {elbow:[sx+ux*q-uy*perp,sy+uy*q+ux*perp],wrist:[sx+ux*len,sy+uy*len]}
}
function segment(img,src0,src1,dst0,dst1){
 let theta=atan2(dst1[1]-dst0[1],dst1[0]-dst0[0])-atan2(src1[1]-src0[1],src1[0]-src0[0]);
 at(dst0[0],dst0[1],theta,()=>g.drawImage(img.img,img.x-src0[0],img.y-src0[1]));
}
function shellShine(a,ph,power){
 let x=a.gem[0]-a.wrist[0],y=a.gem[1]-a.wrist[1],p=.28+.15*sin(ph)+.5*power;
 glow(x,y,22+18*power,'#d4e3ff',p);opacity(p,()=>star(x-3,y-5,5+8*power,'#fff7ed'));
 // Sweeping nacre highlight follows the actual shell surface, clipped to the source shell shape.
 g.save();
 const interior=a===arms[1]?[[421,172],[428,118],[481,71],[539,62],[593,53],[651,83],[697,132],[725,207],[728,261],[701,313],[661,363],[616,392],[580,376],[556,304],[505,254],[454,228],[426,203]]:[[23,350],[40,309],[69,265],[101,248],[128,260],[144,292],[137,330],[116,366],[83,399],[64,419],[43,407],[29,388]];
 path(g,interior.map(([X,Y])=>[X-a.wrist[0],Y-a.wrist[1]]));g.clip();
 let q=(sin(ph*.75)+1)/2,xx=x-190+q*320;
 let d=g.createLinearGradient(xx-95,y-250,xx+85,y+15);d.addColorStop(0,'#fff7ff00');d.addColorStop(.43,'#dcfff500');d.addColorStop(.50,'#f3f9ff66');d.addColorStop(.54,'#ead8ff42');d.addColorStop(.61,'#f7d5ff00');d.addColorStop(1,'#ffffff00');
 opacity(p*.68,()=>{g.fillStyle=d;g.fillRect(-540,-580,1080,1080)});g.restore();
 opacity(p*.5,()=>{star(x-9,y-42,5,'#fff8dc');star(x+11,y-66,3,'#dcfaff')});
}
function drawArms(ph,left,right,la,ra,power){
 const desired=[left,right],angles=[la,ra],rigs=arms.map((a,i)=>solve(a,desired[i]));
 // The rear and near arms remain attached to their shoulder/elbow pivots.
 for(let i=1;i>=0;i--){let a=arms[i],b=rigs[i];let [x,y]=b.elbow;
  // Cover only the tiny cut seam at the joint, the surrounding original outline stays intact.
  ellipse(x,y,i===0?11:15,i===0?10:13,'#7d789c');ellipse(x,y-1,i===0?9:13,i===0?8:11,'#d6d2ea');
  segment(a.layers[0],a.root,a.elbow,a.root,b.elbow);segment(a.layers[1],a.elbow,a.wrist,b.elbow,b.wrist);
 }
 g.drawImage(body,0,0);
 // Actual shells and hands are rigid layers, pivoting at each wrist.
 for(let i=1;i>=0;i--){let a=arms[i],b=rigs[i];at(b.wrist[0],b.wrist[1],angles[i],()=>{g.drawImage(a.layers[2].img,a.layers[2].x-a.wrist[0],a.layers[2].y-a.wrist[1]);shellShine(a,ph+i*.8,power)})}
 glow(255,329,23,'#d8d4ff',.18+.18*sin(ph)+.45*power);glow(229,151,18,'#edcfff',.13+.16*sin(ph+.8)+.35*power);
}
function shellEcho(x,y,r,rot,a){opacity(a,()=>at(x,y,rot,()=>{g.drawImage(shellTex,-r*.44,-r*.52,r*.88,r*1.04);glow(0,0,r*.64,'#e2e9ff',.22)}))}
function shellWave(x,y,r,rot,a){opacity(a,()=>at(x,y,rot,()=>{
 const ps=[[-r*.6,r*.4],[-r*.95,-r*.7],[r*.46,-r*.76],[r*.65,r*.3]];
 curve(ps,'#b6c0f6a6',r*.23);curve(ps,'#d8f7ffbd',r*.14);curve(ps,'#fff2cc',2.8);
 for(let i=0;i<5;i++){let a=i*PI/5+.15;pearl(-r*.52+i*r*.25,-r*.39-8*sin(a),3.2+i%2,.85)}
}))}
function dust(x,y,z,a,count=13){opacity(a,()=>{for(let i=0;i<count;i++){let q=i*2.399,rr=(14+z*106)*(.25+.75*((i*.618)%1)),xx=x+cos(q)*rr,yy=y+sin(q)*rr*.75;if(i%3===0)star(xx,yy,4+i%2,'#fff4cc');else pearl(xx,yy,3.5+i%3,.85)}})}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()));
 return index<0?0:index;
}
function clock(n,ms){const first=1.46;return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440}
if(window.scanbornMoves)window.scanbornMoves.pearlora=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source);if(!p?.width||!ready||!p.visible)return false;
 const unit=p.width*zoom/900/scale,n=moveIndex(title)+1,t=clock(n,780*progress);
 g=ctx;g.save();
 try{g.scale(dx<0?-unit:unit,unit);const X=Math.abs(dx)/unit,Y=dy/unit; if(n===1||n===2||n===4||n===5){p.flightStamp=performance.now();p.canvas.style.visibility="hidden";render(n,t,(performance.now()-p.start)/1000,X,Y,false,0,0,true)} render(n,t,(performance.now()-p.start)/1000,X,Y,true,0,0,true)}
 finally{g.restore()}
 return true;
}
function render(n,t,T,X,Y,overlay,tx=209,ty=351,travelling=false){
 const attack=n>=1&&n<=7,hit=n===8||n===10,guard=n>=9&&n<=11,win=n===12,lose=n===13;
 const ph=T*TAU/3.8,charge=attack?pulse(t,.06,.6,.96,1.43):0,imp=attack?exp(-((t-1.46)**2)/.019):0;
 const gd=guard?pulse(t,.06,.52,2.1,2.68):0,recoil=hit?pulse(t,.82,.95,1.17,1.65)*(n===10?.25:1):0,victory=win?pulse(t,.25,1.1,3.0,3.8):0,defeat=lose?ease(t,.48,2.8):0;
 // One-handed shield strikes are different from a two-shell clash and a crossed defence.
 let left=[103+4*sin(ph),433+7*sin(ph)],right=[517-5*sin(ph),352+7*cos(ph)],la=.045*sin(ph),ra=-.043*cos(ph);
 const blend=(a,b,p)=>a.map((x,i)=>x+(b[i]-x)*p);
 let close=(n===5?pulse(t,.5,1.40,1.65,2.2):n===6||n===7?pulse(t,.18,.8,2.02,2.62):gd);
 if(close>0){
  left=blend(left,[189,392],close);right=blend(right,[371,391],close);
  la+=.58*close;ra-=.62*close;
 }
 if(n===1){left=blend(left,[99,365],imp);la-=.39*imp;right=blend(right,[482,352],charge*.6)}
 if(n===2){right=blend(right,[337,395],imp);ra-=.94*imp;left=blend(left,[142,415],charge*.55)}
 if(n===3){left=blend(left,[153,368],charge+.2*imp);right=blend(right,[434,306],charge+.2*imp);la+=.25*charge;ra-=.24*charge}
 if(n===4){let early=exp(-((t-1.15)**2)/.024);left=blend(left,[98,365],early);la-=.45*early;right=blend(right,[356,375],imp);ra-=.78*imp}
 if(victory>0){left=blend(left,[130,318],victory);right=blend(right,[457,257],victory);la-=.13*victory;ra+=.16*victory}
 if(defeat>0){left=blend(left,[143,475],defeat);right=blend(right,[468,454],defeat);la+=.4*defeat;ra+=.65*defeat}

 const travel=pulse(t,.52,1.44,1.56,2.25);
 const step=travelling&&attack?Math.max(0,X-240)*(n===2||n===4?1:n===1?.91:n===5?.74:0)*travel:0;
 const launch=ease(t,.73,1.46),fade=pulse(t,.5,.75,1.75,2.40);
 const bx=X-step+18*recoil,by=Y*(travelling?1-clamp(step/Math.max(1,X-240)):1)+2*sin(ph)*(1-defeat)+17*defeat+9*gd-13*victory;
 const angle=.012*sin(ph)+.05*charge+.12*recoil-.06*imp+.14*defeat-.06*victory;
 const sz=768*(attack?.58:.62);
 g.lineCap='round';g.lineJoin='round';
 if(!overlay){
 if(n===7||n===6||gd>0){let a=n===6||n===7?close:gd;glow(bx,by,220,'#b8d1f5',a*.18)}
 at(bx,by,angle,()=>{opacity(1-.27*defeat,()=>{g.save();g.translate(-sz/2,-sz/2);g.scale(sz/768,sz/768);drawArms(ph,left,right,la,ra,charge+imp+close*.6+victory);g.restore()})});
 if(n===6){let a=close;opacity(a,()=>{for(let i=0;i<5;i++){let x=bx-122+i*41,y=by+136-27*sin(i);shellEcho(x,y,48,0,a*.62)}});}
 if(n===7){opacity(close,()=>{for(let i=0;i<9;i++){let q=(t*.46+i*.17)%1;pearl(bx+cos(i*2.4+t*1.8)*154,by+155-320*q,5+i%3,.8)}})}
 if(guard&&gd>0){
  // The real shells cover the torso. Reflect their nacre pattern rather than introducing a generic shield.
  let a=gd*(n===11?.8:.32);opacity(a,()=>{for(let i=0;i<5;i++){let q=i*TAU/5+T*.3;pearl(bx+cos(q)*139,by+sin(q)*116,6+i%3,.9)}});
  if(n===11){shellEcho(bx-70,by+9,235,0,.18*gd);shellEcho(bx+54,by-4,232,0,.18*gd);shellWave(bx-66,by+15,165,-PI/2,.32*gd)}
 }
 if(hit){let dt=(t-.85)/.55;if(dt>=0&&dt<=1)dust(bx-108,by+15,dt,1-dt,10)}
 if(victory>0)opacity(victory,()=>{for(let i=0;i<9;i++){let q=i*2.399+T*.4;star(bx+cos(q)*174,by+sin(q)*157,4+i%3,'#fff4cf')}});
 return;
 }
 const mx=bx-125,my=by-10;
 if(attack){
  if(n===1){shellWave(tx,ty,50,-.6,imp);opacity(imp,()=>{for(let i=0;i<5;i++)pearl(tx-12+i*9,ty+10*sin(i),5,.85)})}
  else if(n===2){shellEcho(tx+22,ty+9,96,-.44,imp*.62);shellWave(tx,ty+24,73,.7,imp)}
  else if(n===3){let px=mx+(tx-mx)*launch,py=my+(ty-my)*launch;opacity(fade,()=>{glow(px,py,70,'#dfd6ff',.63);pearl(px,py,25,1);for(let i=0;i<5;i++)pearl(px+28+i*12,py+8*sin(i+T*5),5+i%3,.7)})}
  else if(n===4){let a=exp(-((t-1.15)**2)/.026);shellWave(tx,ty-26,55,-.8,a);shellEcho(tx+18,ty+8,100,-.55,imp*.63);shellWave(tx,ty+15,82,.52,imp)}
  else if(n===5){let px=mx+(tx-mx)*launch,py=my+(ty-my)*launch;for(let i=0;i<3;i++){let r=25+i*16;shellEcho(px+i*14,py,r,-PI/2,fade*(.8-i*.15))}glow(tx,ty,90,'#e4d7ff',imp*.7);pearl(tx,ty,25+8*imp,imp)}
  else if(n===6){
    let px=mx+(tx-mx)*launch,py=my+(ty-my)*launch;shellEcho(px,py,90,-PI/2,fade*.88);shellWave(tx,ty,64,.3,imp)}
  else if(n===7){let px=mx+(tx-mx)*launch,py=my+(ty-my)*launch;
   for(let i=0;i<3;i++){let q=clamp(launch-i*.15);shellEcho(mx+(tx-mx)*q,my+(ty-my)*q,62+22*q,-PI/2,fade*(.88-.18*i))}
   }
  let dt=(t-1.46)/.62;if(dt>=0&&dt<=1)dust(tx,ty,dt,1-dt,n===5||n===7?20:13);
 }
}
function paintActor(p,now){
 g=p.ctx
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

     if(!ready){
       if(!preparing){preparing=true;schedule(()=>{try{prepare(p.img);ready=true}catch(e){console.warn("Pearlora static fallback",e);return}finally{if(ready)preparing=false;wake()}})}
       continue;
     }
     paintActor(p,now);p.last=now
     p.img.style.visibility='hidden';p.canvas.style.visibility=now-(p.flightStamp??-Infinity)<85&&now-p.attack<800?'hidden':'visible'
   }catch(err){detach(p);console.warn('Pearlora static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Pearlora"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Pearlora animation unavailable',e)}}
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


