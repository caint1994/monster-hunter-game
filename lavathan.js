// Lavathan — approved articulated ember gait, physical attacks and victory fire.
;(()=>{
'use strict'
let g;
const PI=Math.PI,TAU=PI*2,{sin,cos,exp,hypot}=Math,zoom=1.32;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const schedule=cb=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>{try{cb()}catch(e){console.warn('Lavathan pose fallback',e)}},{timeout:500}):setTimeout(()=>{try{cb()}catch(e){console.warn('Lavathan pose fallback',e)}},45);
const names=['Idle','Titan Smash','Surge Slam','Solar Blaze','Rift Breaker','Magma Cataclysm','Molten Wrath','Ashen Resurrection','Hit','Guard','Guarded Hit','Shield','Victory • Fire-breathing roar','Defeat','Ember-footed walk'];
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e);
function at(x,y,r,fn,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function ellipse(x,y,rx,ry,col,stroke=false,w=2){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(stroke){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
function curve(ps,col,w){g.beginPath();g.moveTo(...ps[0]);g.bezierCurveTo(...ps[1],...ps[2],...ps[3]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function glow(x,y,r,col,a=1){opacity(a,()=>{let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2)})}
function star(x,y,r,col){g.beginPath();for(let i=0;i<8;i++){let a=i*PI/4,q=i%2?r*.22:r;let xx=x+cos(a)*q,yy=y+sin(a)*q;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.closePath();g.fillStyle=col;g.fill()}
let photo,poses={},heat;
const N=448,pad=44,D=N+2*pad,sc=N/768;
const piv=[[267,468],[522,480],[253,291],[457,288],[221,204],[544,406],[250,110],[337,337]];
const gate=(x,a,b,w)=>smooth((x-a)/w)*(1-smooth((x-b)/w));
function prepare(img){
 photo=img;
 const src=canvas(D,D),ctx=src.getContext('2d');ctx.drawImage(photo,pad,pad,N,N);
 const original=ctx.getImageData(0,0,D,D).data, masks=new Float32Array(D*D*8);
 let row=0;function maskRows(){
 const end=Math.min(D,row+24);
 for(let y=row;y<end;y++)for(let x=0;x<D;x++){
  const X=(x-pad)/sc,Y=(y-pad)/sc;
  // Legs articulate at hips while the boots remain rigid. Upper limb weights taper toward the shoulder.
  let l=(1-smooth((X-306)/55))*smooth((Y-440)/90),r=smooth((X-427)/80)*smooth((Y-450)/83);
  let a=(1-smooth((X-180)/78))*gate(Y,232,385,82)*smooth((Y-238)/35);
  let b=gate(X,322,508,55)*gate(Y,269,408,35)*smooth((Y-291)/45);
  // Lower jaw only, including all teeth; leave the upper skull rigid.
  let jaw=(1-smooth((X-217)/46))*smooth((Y-(184+(X-110)*.19))/35)*(1-smooth((Y-292)/22))*smooth((X-65)/38);
  let tail=smooth((X-528)/75)*(1-smooth((Y-437)/71));
  let crown=gate(X,123,355,46)*(1-smooth((Y-83)/38));
  let ribs=gate(X,238,449,55)*gate(Y,267,437,45)*(1-b);
  masks.set([l,r,a,b,jaw,tail,crown,ribs],(y*D+x)*8);
 }
 row=end;if(row<D)schedule(maskRows);else schedule(nextPose);
 }
 function make(angles,lifts=[0,0],breathe=0){
  const rig=canvas(D,D),r=rig.getContext('2d'),im=r.createImageData(D,D),dst=im.data;
  const ms=angles.map(a=>[cos(a),sin(a)]);
  for(let y=0;y<D;y++)for(let x=0;x<D;x++){
   let i=y*D+x,off=i*8,X=(x-pad)/sc,Y=(y-pad)/sc,xx=X,yy=Y,k=i*4;
   if(masks[off]+masks[off+1]+masks[off+2]+masks[off+3]+masks[off+4]+masks[off+5]+masks[off+6]+masks[off+7]<.00001){dst[k]=original[k];dst[k+1]=original[k+1];dst[k+2]=original[k+2];dst[k+3]=original[k+3];continue}
   for(let j=0;j<7;j++){let w=masks[off+j];if(w<.00001)continue;let [px,py]=piv[j],[co,si]=ms[j],dx=X-px,dy=Y-py+(lifts[j]||0);
    xx+=w*(dx*co+dy*si-dx);yy+=w*(-dx*si+dy*co-(Y-py));
   }
   xx-=masks[off+7]*(X-337)*breathe;
   xx=xx*sc+pad;yy=yy*sc+pad;if(xx<0||yy<0||xx>=D-1||yy>=D-1)continue;
   let ix=Math.floor(xx),iy=Math.floor(yy),u=xx-ix,v=yy-iy,ids=[(iy*D+ix)*4,(iy*D+ix+1)*4,((iy+1)*D+ix)*4,((iy+1)*D+ix+1)*4],ws=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],aa=0,rr=0,gg=0,bb=0;
   for(let q=0;q<4;q++){let z=ids[q],aw=ws[q]*original[z+3];aa+=aw;rr+=aw*original[z];gg+=aw*original[z+1];bb+=aw*original[z+2]}
   if(aa>.01){dst[k]=rr/aa;dst[k+1]=gg/aa;dst[k+2]=bb/aa;dst[k+3]=aa}
  }r.putImageData(im,0,0);return rig;
 }
 const acts={
  claw:[-.05,.025,-.20,.13,.05,.04,.012],
  bite:[-.025,.03,-.05,.06,.20,-.045,.01],
  slam:[-.06,.06,-.32,.21,.10,.06,.01],
  tail:[.06,-.04,.04,-.05,.035,-.17,.01],
  guard:[-.07,.08,-.15,.27,-.10,.1,0],
  roar:[-.02,.02,.08,-.11,.15,-.045,.01],
  loss:[.09,-.10,.18,-.19,-.12,.10,0]
 };
 // Interleave the idle, gait and action frames as small background jobs rather than blocking the battle.
 const jobs=[];
 for(let i=0;i<12;i++){let p=i*TAU/12;
   jobs.push(['walk',i,()=>make([.19*sin(p),-.19*sin(p),-.08*sin(p),.08*sin(p),-.025+.02*sin(p),.045*sin(p-.8),.012*sin(p)],[27*Math.max(0,cos(p)),27*Math.max(0,-cos(p))],.008*sin(p))]);
   if(i<8){let q=i*TAU/8;jobs.push(['idle',i,()=>make([0,0,.018*sin(q),-.019*sin(q),.03*sin(q),.025*sin(q-.8),.014*sin(q)],[0,0],.017*sin(q))]);}
 }
 for(let i of [3,1,2,0])for(let [name,angles] of Object.entries(acts)){let a=i/3;jobs.push([name,i,()=>make(angles.map(x=>x*a),[0,0],.009*a)]);}
 let job=0;function nextPose(){if(job>=jobs.length)return;let [name,i,build]=jobs[job++];(poses[name]??=[])[i]=build();if(job<jobs.length)schedule(nextPose);}
 schedule(maskRows);
 // Lava illumination mask derived only from original orange/yellow molten regions.
 heat=canvas(768,768);let hh=heat.getContext('2d');hh.drawImage(photo,0,0);let im=hh.getImageData(0,0,768,768),d=im.data;
 for(let i=0;i<d.length;i+=4){let r=d[i],b=d[i+2],gr=d[i+1],a=smooth((r-154)/90)*smooth((r-b-40)/125)*smooth((gr-22)/75);d[i]=255;d[i+1]=151+gr*.35;d[i+2]=35;d[i+3]*=a;}hh.putImageData(im,0,0);
}
function drawPose(mode,ph,a,heatA){
 const arr=poses[mode]||[],count=mode==='walk'?12:mode==='idle'?8:4,i=mode==='walk'||mode==='idle'?Math.floor(((ph%TAU+TAU)%TAU)/TAU*count):Math.round(clamp(a)*(count-1));
 const f=arr[i]||arr.find(Boolean)||poses.idle?.find(Boolean);if(f)g.drawImage(f,-pad/sc,-pad/sc,D/sc,D/sc);else g.drawImage(photo,0,0,768,768);
 // Light comes from the original ribs, lava fractures and crown. Keep it inside those source regions.
 if(heat&&(mode==='idle'||mode==='guard'||mode==='roar')){opacity(.17+.22*heatA+.09*sin(ph*2),()=>{g.save();g.globalCompositeOperation='screen';g.drawImage(heat,0,0);g.restore()})}
 for(let j=0;j<5;j++){let [x,y]=[[161,49],[206,28],[273,37],[321,67],[347,94]][j];glow(x,y,13+3*sin(ph*3+j),'#ff771a',.22+.22*sin(ph*4+j)+.2*heatA)}
 glow(199,143,19,'#ff9a24',.26+.44*heatA);glow(171,211,30,'#ff6a15',.25+.40*heatA);
}
function cinders(x,y,T,a,count=16,spread=70,color='#ffb34e'){
 opacity(a,()=>{for(let i=0;i<count;i++){let q=(T*.93+i*.173)%1,xx=x+(sin(i*2.4)*spread)*q,yy=y-12-q*(36+(i%5)*9);let r=1.1+(i%4)*.8;glow(xx,yy,5+r,'#fa4c13',(1-q)*.5);opacity(1-q,()=>{ellipse(xx,yy,r*.8,r*1.5,i%3?color:'#fff3b2');if(i%4===0)star(xx,yy,r*1.55,'#ffdc82')})}})
}
function flame(x,y,rot,len,a,T){
 if(a<=0)return;
 opacity(a,()=>at(x,y,rot,()=>{
  // Moving tapered flame tongues, connected to the actual jaw rather than a detached projectile.
  for(let layer=0;layer<3;layer++){
   const cols=['#9c2113b0','#fe5f11dd','#fff0a7dd'],l=len*(1-layer*.19),width=(18+len*.105)*(1-layer*.24);
   let grad=g.createLinearGradient(0,0,l,0);grad.addColorStop(0,layer===2?'#fff8c7':'#ffb734');grad.addColorStop(.48,cols[layer]);grad.addColorStop(1,'#ff4d0000');g.fillStyle=grad;
   g.beginPath();g.moveTo(0,-7);
   for(let i=1;i<=8;i++){let p=i/8,xx=l*p,yy=-width*sin(p*PI)*(.75+.3*sin(i*6+T*24+layer));g.quadraticCurveTo(xx-l/17,yy+10*sin(i+T*18),xx,yy)}
   for(let i=7;i>=0;i--){let p=i/8,xx=l*p,yy=width*sin(p*PI)*(.75+.35*cos(i*3+T*21+layer));g.quadraticCurveTo(xx+l/17,yy-8*cos(i+T*13),xx,yy)}g.closePath();g.fill();
  }
  for(let i=0;i<36;i++){let q=(T*1.8+i*.137)%1,xx=q*len,yy=sin(i*2.4+T*11)*q*len*.24;opacity((1-q)*.85,()=>{ellipse(xx,yy,3+i%3,1.5,i%4?'#ff8622':'#fff3ad')})}
 }));glow(x,y,36,'#ff7a19',a*.5)
}
function sparks(x,y,t,a,spread=105){opacity(a,()=>{for(let i=0;i<22;i++){let q=i*2.399,d=(12+spread*t)*(.24+.76*((i*.618)%1)),xx=x+cos(q)*d,yy=y+sin(q)*d*.74;curve([[xx,yy],[xx-2*cos(q),yy-2*sin(q)],[xx-9*cos(q),yy-9*sin(q)],[xx-17*cos(q),yy-17*sin(q)]],i%3?'#ff8534':'#ffe0a0',2+i%3);}})}
function slashes(x,y,a,rot=0){opacity(a,()=>at(x,y,rot,()=>{for(let j=0;j<3;j++){let off=j*17;let p=[[-64+off,-74],[-34+off,-32],[27+off,23],[57+off,60]];curve(p,'#cc421b90',13);curve(p,'#ff9c3e',5);curve(p,'#fff1aa',2)}}))}
function fissures(x,y,a){opacity(a,()=>{for(let i=0;i<7;i++){let q=i*TAU/7;at(x,y,q,()=>{let p=[[0,0],[23,9],[43,-8],[81,12],[119,0]];for(let [cl,w] of [['#551b0d',13],['#e65e21',7],['#ffce61',2.5]]){g.beginPath();p.forEach((v,j)=>j?g.lineTo(...v):g.moveTo(...v));g.lineWidth=w;g.strokeStyle=cl;g.stroke()}})}})}
function render(n,t,T,X,Y,overlay,tx=210,ty=352,travelling=false){
 const attack=n>=1&&n<=7,walk=false,hit=n===8||n===10,guard=n>=9&&n<=11,win=n===12,lose=n===13;
 const ph=T*TAU/3.5,charge=attack?pulse(t,.05,.48,.67,1.18):0,imp=attack?exp(-((t-1.42)**2)/.012):0;
 const shield=guard?pulse(t,.08,.55,2.14,2.67):0,recoil=hit?pulse(t,.82,.94,1.15,1.63)*(n===10?.28:1):0,victory=win?pulse(t,.20,.85,3.2,3.85):0,defeat=lose?ease(t,.5,2.8):0;
 let travel=attack&&travelling&&n!==3?pulse(t,.32,1.35,1.50,2.36):walk?clamp(t/5.8):0;
 let gait=t*TAU*(walk?1.12:2.0);
 let moving=walk?t<5.8:travel>.04&&imp<.55;
 let mode=moving?'walk':'idle',strength=0;
 if(attack&&!moving&&n!==3){mode=n===2||n===5?'slam':n===4?'tail':n===6?'bite':'claw';strength=Math.max(charge*.6,imp)}
 if(attack&&n===3){mode='roar';strength=pulse(t,.25,.75,1.83,2.36)}
 if(guard){mode='guard';strength=shield}
 if(win){mode='roar';strength=victory}
 if(lose){mode='loss';strength=defeat}
 const sz=768*(attack?.62:.65),s=sz/768;
 const reach=n===6?139:n===4?160:170,dist=Math.max(0,X-reach);
 let bx=X-dist*travel+24*recoil;
 let by=Y*(travelling?1-travel:1)+(moving?3*cos(gait*2):1.8*sin(ph))+shield*12+defeat*33-victory*8;
 let ang=.008*sin(ph)+charge*.05+recoil*.09+shield*.015+defeat*.38-victory*.12-(n===2||n===5?.11:.035)*imp;
 const world=(x,y)=>{let xx=(x-384)*s,yy=(y-384)*s;return [bx+xx*cos(ang)-yy*sin(ang),by+xx*sin(ang)+yy*cos(ang)]};
 g.lineCap='round';g.lineJoin='round';g.globalAlpha=1;
 if(!overlay){
 if(moving){for(let j=0;j<2;j++){let p=gait+j*PI,contact=1-Math.max(0,cos(p)),[x,y]=world(j===0?151:600,j===0?713:738);x-=sin(p)*24;
  glow(x,y,41,'#ff6615',contact*.52);ellipse(x,y+2,18+contact*12,4,'#f97c3640');cinders(x,y,T+j*.37,(.23+.77*contact),21,47);}}

 at(bx,by,ang,()=>{opacity(1-.20*defeat,()=>{g.save();if(n===4&&imp>.38){g.scale(-1,1)}g.translate(-sz/2,-sz/2);g.scale(s,s);drawPose(mode,moving?gait:ph,strength,charge+imp+victory+shield);g.restore()})});
 let [mx,my]=world(139,211);
 if(win){let breath=pulse(t,.75,1.18,2.75,3.42);flame(mx,my,PI+.32,280*ease(t,.72,1.38),breath,T);cinders(...world(240,110),T,victory*.8,14,70);}
 if(guard){let a=shield; // The real forearms brace across rib cage. Molten cracks outline the front edge only.
  let [x,y]=world(135,339);opacity(a,()=>{for(let j=0;j<3;j++){let q=j-1;curve([[x+27,y-121],[x-43-q*5,y-65],[x-43-q*5,y+63],[x+27,y+127]],j===1?'#ffb15e':'#81321cab',j===1?4:2)}});
  if(n===11){opacity(a*.75,()=>ellipse(bx,by,sz*.43,sz*.48,'#ffa143',true,2));glow(bx,by,sz*.37,'#ff6b18',a*.18)}
 }
 if(hit){let dt=(t-.85)/.55;if(dt>=0&&dt<=1)sparks(...world(160,330),dt,1-dt,70)}
 if(!lose){cinders(...world(195,100),T,.42+.28*charge,8,40);cinders(...world(290,367),T+.82,.25+.25*charge,7,31)}
 else {cinders(...world(195,100),T,(1-defeat)*.5,8,40)}
 if(n===7){let a=pulse(t,.8,1.25,2.22,2.65);glow(...world(335,350),75,'#ff8426',a*.48)}
 return;
 }
 let [mx,my]=world(139,211);
 if(n===5&&imp>.02)fissures(tx,ty+100,imp);
 if(attack){
  if(n===3){let a=pulse(t,.65,.89,1.85,2.30);flame(mx,my,Math.atan2(ty-my,tx-mx),hypot(tx-mx,ty-my)*ease(t,.65,1.42),a,T)}
  if(n===1||n===2||n===5||n===6){if(n!==6)slashes(tx,ty,imp,n===2||n===5?.5:-.2);if(n===6){glow(tx,ty,72,'#ff3010',imp*.75);opacity(imp,()=>{for(let j=0;j<5;j++){let x=tx-33+j*15;curve([[x,ty-35],[x+3,ty-26],[x+5,ty-22],[x+8,ty-12]],'#fff0cb',3);curve([[x,ty+34],[x+3,ty+25],[x+5,ty+21],[x+8,ty+11]],'#fff0cb',3)}})}}
  if(n===4){opacity(imp,()=>{curve([[tx+114,ty-99],[tx+31,ty-105],[tx-57,ty-13],[tx-52,ty+63]],'#b13a21aa',21);curve([[tx+114,ty-99],[tx+31,ty-105],[tx-57,ty-13],[tx-52,ty+63]],'#ff9f44',6)})}
  if(n===7){let a=pulse(t,.8,1.25,2.22,2.65),p=ease(t,1.45,2.32);slashes(tx,ty,imp,-.4);for(let j=0;j<12;j++){let q=clamp(p-j*.045),[rx,ry]=world(335,350);let x=tx+(rx-tx)*q,y=ty+(ry-ty)*q+sin(q*PI+j)*30;glow(x,y,15,'#e95127',a*.65);opacity(a,()=>star(x,y,4+j%3,'#ffbf67'))}glow(...world(335,350),75,'#ff8426',a*.48)}
  let dt=(t-1.41)/.62;if(dt>=0&&dt<=1){sparks(tx,ty,dt,1-dt);glow(tx,ty,67,'#ff5d20',.55*(1-dt))}
 }
}
function moveIndex(title){
 const str=String(title).toLowerCase(),i=names.slice(1,8).findIndex(n=>str.includes(n.toLowerCase()));
 if(i>=0)return i;
 if(/solar|inferno|flame burst|energy|fire spark|resonance burst/.test(str))return 2;
 if(/titan crash|hammer|cataclysm|slam/.test(str))return 1;
 if(/guard split|breaker/.test(str))return 3;
 if(/bite|fang/.test(str))return 5;
 return 0;
}
function clock(n,ms){const first=1.42;return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440}
if(window.scanbornMoves)window.scanbornMoves.lavathan=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source);if(!p?.width||!photo||!p.visible)return false;
 const unit=p.width*zoom/900/scale,n=moveIndex(title)+1,t=clock(n,780*progress);
 g=ctx;g.save();
 try{g.scale(dx<0?-unit:unit,unit);const X=Math.abs(dx)/unit,Y=dy/unit;
 if(n!==3){p.flightStamp=performance.now();p.canvas.style.visibility='hidden';render(n,t,(performance.now()-p.start)/1000,X,Y,false,0,0,true)}
 render(n,t,(performance.now()-p.start)/1000,X,Y,true,0,0,true)
 }finally{g.restore()}
 return true;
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
   p.canvas.style.width=p.width*1400/900+'px'
   p.canvas.style.height=p.width+'px'
 }

 g.clearRect(0,0,1400,900)
 g.save()
 try{
   g.translate(700,450)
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
   }catch(err){detach(p);console.warn('Lavathan static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Lavathan"]')
 const old=players.get(side)
 if(old&&old.art===art&&old.img===img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=1400;canvas.height=900;canvas.setAttribute('aria-hidden','true')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Lavathan animation unavailable',e)}}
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


