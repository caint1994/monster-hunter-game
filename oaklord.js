// Oaklord — approved root gait, wooden shield and luminous healing.
;(()=>{
'use strict'
let g;
const PI=Math.PI,TAU=PI*2,{sin,cos,exp,hypot}=Math,zoom=1.32;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const schedule=cb=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>{try{cb()}catch(e){console.warn('Oaklord pose fallback',e)}},{timeout:500}):setTimeout(()=>{try{cb()}catch(e){console.warn('Oaklord pose fallback',e)}},45);
const names=['Idle','Root Colossus','Surge Slam','Ancient Roots','Rift Breaker','Ancient Sap','Ancient Renewal Strike','Ancient Sanctuary','Hit','Guard','Guarded Hit','Shield','Victory','Defeat','Root-footed walk'];
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e);
function at(x,y,r,fn,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function ellipse(x,y,rx,ry,col,stroke=false,w=2){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(stroke){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
function curve(ps,col,w){g.beginPath();g.moveTo(...ps[0]);g.bezierCurveTo(...ps[1],...ps[2],...ps[3]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function glow(x,y,r,col,a=1){opacity(a,()=>{let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2)})}
function star(x,y,r,col){g.beginPath();for(let i=0;i<8;i++){let a=i*PI/4,q=i%2?r*.22:r;let xx=x+cos(a)*q,yy=y+sin(a)*q;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.closePath();g.fillStyle=col;g.fill()}
let photo,poses={},acorn,leaf,gem;
const N=448,pad=44,D=N+2*pad,sc=N/768;
const piv=[[287,545],[365,564],[448,558],[502,560],[260,389],[449,377],[333,210],[405,205],[382,180]];
const gate=(x,a,b,w)=>smooth((x-a)/w)*(1-smooth((x-b)/w));
const acorns=[[130,236],[191,257],[194,182],[220,306],[273,104],[334,149],[498,177],[506,106],[556,76],[628,170],[634,226],[531,272]];
const gems=[[329,231],[152,427],[334,421],[555,441],[339,535]];
function prepare(img){
 photo=img;
 const src=canvas(D,D),h=src.getContext('2d');h.drawImage(photo,pad,pad,N,N);
 const original=h.getImageData(0,0,D,D).data,masks=new Float32Array(D*D*9);
 let row=0;function maskRows(){
 const end=Math.min(D,row+24);
 for(let y=row;y<end;y++)for(let x=0;x<D;x++){
   const X=(x-pad)/sc,Y=(y-pad)/sc;
   // Four independently weighted root regions. Preserve trunk, joints and small distal root fingers.
   let l=(1-smooth((X-247)/70))*smooth((Y-527)/80),f=gate(X,240,373,38)*smooth((Y-574)/78),r=gate(X,370,500,38)*smooth((Y-570)/90),b=smooth((X-462)/76)*smooth((Y-528)/85);
   let a=(1-smooth((X-218)/65))*gate(Y,259,520,46)*smooth((Y-254)/32),c=smooth((X-470)/72)*gate(Y,255,529,48)*smooth((Y-254)/35);
   let left=(1-smooth((X-295)/65))*(1-smooth((Y-236)/37)),right=smooth((X-449)/75)*(1-smooth((Y-238)/39)),top=gate(X,247,530,50)*(1-smooth((Y-107)/60));
   // The central face and trunk do not stretch. Individual crown branches hinge from their roots.
   let protect=(1-smooth((Math.abs(X-351)-70)/40))*gate(Y,203,557,34);left*=1-protect;right*=1-protect;top*=1-protect;
   masks.set([l,f,r,b,a,c,left,right,top],(y*D+x)*9);
 }
 row=end;if(row<D)schedule(maskRows);else schedule(nextPose);
 }
 function make(angles,lifts=[0,0,0,0]){
   const rig=canvas(D,D),r=rig.getContext('2d'),im=r.createImageData(D,D),dst=im.data,ms=angles.map(a=>[cos(a),sin(a)]);
   for(let y=0;y<D;y++)for(let x=0;x<D;x++){
    let i=y*D+x,off=i*9,X=(x-pad)/sc,Y=(y-pad)/sc,xx=X,yy=Y,k=i*4;
    if(masks[off]+masks[off+1]+masks[off+2]+masks[off+3]+masks[off+4]+masks[off+5]+masks[off+6]+masks[off+7]+masks[off+8]<.0001){dst[k]=original[k];dst[k+1]=original[k+1];dst[k+2]=original[k+2];dst[k+3]=original[k+3];continue}
    for(let j=0;j<9;j++){let w=masks[off+j];if(w<.00001)continue;let [px,py]=piv[j],[co,si]=ms[j],dx=X-px,dy=Y-py+(lifts[j]||0);xx+=w*(dx*co+dy*si-dx);yy+=w*(-dx*si+dy*co-(Y-py))}
    xx=xx*sc+pad;yy=yy*sc+pad;if(xx<0||yy<0||xx>=D-1||yy>=D-1)continue;
    let ix=Math.floor(xx),iy=Math.floor(yy),u=xx-ix,v=yy-iy,ids=[(iy*D+ix)*4,(iy*D+ix+1)*4,((iy+1)*D+ix)*4,((iy+1)*D+ix+1)*4],ws=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],aa=0,rr=0,gg=0,bb=0;
    for(let q=0;q<4;q++){let z=ids[q],aw=ws[q]*original[z+3];aa+=aw;rr+=aw*original[z];gg+=aw*original[z+1];bb+=aw*original[z+2]}
    if(aa>.01){dst[k]=rr/aa;dst[k+1]=gg/aa;dst[k+2]=bb/aa;dst[k+3]=aa}
   }r.putImageData(im,0,0);return rig;
 }
 const acts={fist:[-.02,.025,0,0,-.30,.07,-.025,.015,.01],slam:[-.05,.04,-.025,.045,-.36,.26,-.03,.025,.02],branch:[0,.01,0,0,.16,-.07,.075,-.035,.02],guard:[-.05,.04,-.04,.06,-.22,.23,.01,-.02,.01],heal:[0,0,0,0,.07,-.08,.015,-.015,.01],win:[0,0,0,0,.32,-.32,.025,-.025,.02],loss:[.08,-.08,.07,-.08,-.23,.22,-.05,.05,.03]};
 // Interleaved pose jobs preserve responsiveness on mobile while the cache fills.
 const jobs=[];
 for(let i=0;i<12;i++){let p=i*TAU/12,ph=[p,p+PI*.85,p+PI*1.6,p+PI*.45];
 jobs.push(['walk',i,()=>make([...ph.map(x=>.17*sin(x)),.037*sin(p),-.037*sin(p),.022*sin(p-.4),.023*sin(p+.6),.014*cos(p)],ph.map(x=>23*Math.max(0,cos(x))))]);
 if(i<8){let q=i*TAU/8;jobs.push(['idle',i,()=>make([0,0,0,0,.012*sin(q),-.012*sin(q),.027*sin(q),.025*sin(q+1.5),.019*cos(q)])]);}}
 for(let i of [3,1,2,0])for(let [name,angles] of Object.entries(acts)){let a=i/3;jobs.push([name,i,()=>make(angles.map(x=>x*a))]);}
 let job=0;function nextPose(){if(job>=jobs.length)return;let [name,i,build]=jobs[job++];(poses[name]??=[])[i]=build();if(job<jobs.length)schedule(nextPose);}
 schedule(maskRows);
 // Real acorn, leaf and diamond gem samples. Effects share Oaklord's exact artwork.
 function extract(x,y,w,h,outline){let c=canvas(w,h),g=c.getContext('2d');g.beginPath();outline.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();g.drawImage(photo,x,y,w,h,0,0,w,h);return c}
 acorn=extract(317,128,36,38,[[2,12],[7,4],[21,1],[31,7],[34,15],[28,26],[19,37],[10,28],[4,20]]);
 leaf=extract(398,318,43,36,[[0,18],[9,7],[23,1],[40,4],[37,18],[24,31],[7,34]]);
 gem=extract(317,397,35,47,[[17,0],[33,21],[18,46],[1,23]]);
}
function drawPose(mode,ph,a,power,fade=0){
 const arr=poses[mode]||[],count=mode==='walk'?12:mode==='idle'?8:4,i=mode==='walk'||mode==='idle'?Math.floor(((ph%TAU+TAU)%TAU)/TAU*count):Math.round(clamp(a)*(count-1));const f=arr[i]||arr.find(Boolean)||poses.idle?.find(Boolean);if(f)g.drawImage(f,-pad/sc,-pad/sc,D/sc,D/sc);else g.drawImage(photo,0,0,768,768);
 const l=(1-fade)*(.23+.18*sin(ph*2)+power*.46);
 for(let j=0;j<acorns.length;j++){let [x,y]=acorns[j];glow(x,y+5,16+power*7,'#b7ff36',l*(.65+.25*sin(ph+j*.65)))}
 for(let [x,y] of gems)glow(x,y,19+power*9,'#8cff39',l*.9);
 glow(353,262,15,'#b8ff5e',l*.8)
}
function leafAt(x,y,r,angle,a){opacity(a,()=>at(x,y,angle,()=>{g.drawImage(leaf,-r*.61,-r*.50,r*1.22,r)}))}
function acornAt(x,y,r,angle,a){opacity(a,()=>at(x,y,angle,()=>{glow(0,0,r,'#a3f638',.48);g.drawImage(acorn,-r*.45,-r*.5,r*.9,r)}))}
function gemAt(x,y,r,angle,a){opacity(a,()=>at(x,y,angle,()=>{glow(0,0,r,'#a7ff5a',.5);g.drawImage(gem,-r*.38,-r*.5,r*.76,r)}))}
function leaves(x,y,T,a,count=15,spread=90,fall=false){opacity(a,()=>{for(let i=0;i<count;i++){let q=(T*.60+i*.173)%1,xx=x+sin(i*2.4+q*3)*spread*q,yy=y+(fall?1:-1)*q*(40+(i%5)*17);leafAt(xx,yy,8+i%7,i+T*3+q,1-q)}})}
function roots(x,y,tx,ty,ph,a,width=15){opacity(a,()=>{let dx=tx-x,dy=ty-y,p=[[x,y],[x+dx*.3+22*sin(ph),y+dy*.1],[x+dx*.8,y+dy*.82+16*cos(ph)],[tx,ty]];
 let point=u=>{let v=1-u;return [v*v*v*p[0][0]+3*v*v*u*p[1][0]+3*v*u*u*p[2][0]+u*u*u*p[3][0],v*v*v*p[0][1]+3*v*v*u*p[1][1]+3*v*u*u*p[2][1]+u*u*u*p[3][1]]};
 // Continuous bark silhouette with taper, distinct lighter grain instead of segmented bands.
 function band(scale,offset,col){const L=[],R=[];for(let i=0;i<=40;i++){let u=i/40,A=point(u),B=point(Math.min(1,u+.012)),C=point(Math.max(0,u-.012)),dx=B[0]-C[0],dy=B[1]-C[1],l=hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,r=width*(1-.84*u),w=r*scale;L.push([A[0]+nx*(offset*r+w),A[1]+ny*(offset*r+w)]);R.push([A[0]+nx*(offset*r-w),A[1]+ny*(offset*r-w)])}g.beginPath();for(let p of L)g.lineTo(...p);for(let p of R.reverse())g.lineTo(...p);g.closePath();g.fillStyle=col;g.fill()}
 band(1.15,0,'#493022');band(.9,0,'#98633c');band(.37,-.31,'#d59a53');band(.12,.47,'#6c432a');
 for(let j=2;j<6;j++){let u=j/6,A=point(u),B=point(u+.035),rad=width*(1-u*.8),side=j%2?1:-1,xx=A[0]+side*(rad*2+13),yy=A[1]-rad*1.2;curve([A,A,[xx,yy+8],[xx,yy]],'#9a653b',Math.max(2,rad*.45));leafAt(xx,yy,rad*1.2+8,side*.8,.9)}
 })}
function dust(x,y,t,a){opacity(a,()=>{for(let i=0;i<18;i++){let q=i*2.399,r=(14+80*t)*(.28+.72*((i*.618)%1)),xx=x+cos(q)*r,yy=y+sin(q)*r*.46-t*16;at(xx,yy,q+t*5,()=>{g.fillStyle=i%3?'#876044':'#d4a66b';g.fillRect(-3-i%3,-2,6+i%4,4+i%3)});if(i%4===0)leafAt(xx,yy,11,q,1-t)}})}
function heal(x,y,t,a){opacity(a,()=>{glow(x,y,125,'#81ed48',.26);for(let j=0;j<12;j++){let q=(t*.50+j*.14)%1,ang=j*2.399+t*.8,xx=x+cos(ang)*102,yy=y+116-q*230;gemAt(xx,yy,17+6*sin(q*PI),ang*.15,a*(1-q));if(j%3===0)leafAt(xx+12,yy,16,ang,1-q)}ellipse(x,y+108,106,19,'#b0f87590',true,2)})}
function render(n,t,T,X,Y,overlay,tx=210,ty=355,travelling=false){
 const attack=n>=1&&n<=7,walk=false,hit=n===8||n===10,guard=n>=9&&n<=11,win=n===12,lose=n===13;
 const ph=T*TAU/3.9,charge=attack?pulse(t,.07,.53,.84,1.37):0,imp=attack?exp(-((t-1.42)**2)/.012):0;
 const shield=guard?pulse(t,.08,.62,2.14,2.67):0,recoil=hit?pulse(t,.82,.94,1.15,1.65)*(n===10?.3:1):0,victory=win?pulse(t,.28,1.0,3.18,3.85):0,defeat=lose?ease(t,.48,2.8):0;
 let travel=attack&&travelling&&(n===1||n===2||n===4)?pulse(t,.32,1.35,1.5,2.36):walk?clamp(t/5.8):0,moving=walk?t<5.8:travel>.04&&imp<.55,gait=t*TAU*(walk?.82:1.8);
 let mode=moving?'walk':'idle',strength=0;
 if(attack&&!moving){mode=n===1?'fist':n===2?'slam':n===4?'branch':'heal';strength=Math.max(charge*.55,imp,n>=5?pulse(t,.24,.68,2.03,2.62):0)}
 if(guard){mode='guard';strength=shield}if(win){mode='win';strength=victory}if(lose){mode='loss';strength=defeat}
 const sz=768*(attack?.61:.64),s=sz/768;
 const dist=Math.max(0,X-165);
 let bx=X-dist*travel+24*recoil;
 let by=Y*(travelling?1-travel:1)+(moving?3*cos(gait*2):1.3*sin(ph))+shield*9+defeat*27-victory*8,ang=.006*sin(ph)+charge*.04+recoil*.09+shield*.02+defeat*.18-victory*.02-imp*.07;
 const world=(x,y)=>{let xx=(x-384)*s,yy=(y-384)*s;return [bx+xx*cos(ang)-yy*sin(ang),by+xx*sin(ang)+yy*cos(ang)]};
 g.globalAlpha=1;g.lineCap='round';g.lineJoin='round';
 if(!overlay){
 if(moving)for(let j=0;j<4;j++){let p=gait+[0,.85*PI,1.6*PI,.45*PI][j],[x,y]=world([137,306,415,625][j],[718,743,745,719][j]),q=1-Math.max(0,cos(p));dust(x-15*sin(p),y,.55,q*.54)}
 at(bx,by,ang,()=>{opacity(1-.26*defeat,()=>{g.save();g.translate(-sz/2,-sz/2);g.scale(s,s);drawPose(mode,moving?gait:ph,strength,charge+imp+victory+shield,defeat);g.restore()})});
 let [mx,my]=world(334,421);
 if(guard){for(let j=0;j<4;j++){let left=j%2===0,[x,y]=world(left?142+j*56:620-(j-1)*50,700),[ex,ey]=world(left?540-j*38:215+(j-1)*38,340+(j%2)*30);roots(x,y,x+(ex-x)*shield,y+(ey-y)*shield,ph+j,shield*.94,21)}if(n===11){opacity(shield*.65,()=>ellipse(bx,by,sz*.44,sz*.46,'#9ee66a',true,2));heal(bx,by,T,shield*.48)}}
 if(hit){let dt=(t-.85)/.55;if(dt>=0&&dt<=1)dust(bx-95,by,dt,1-dt)}
 if(win){heal(bx,by,T,victory*.82);for(let j=0;j<6;j++){let [x,y]=world(...acorns[j*2]),q=ease(t,.55+j*.06,1.5+j*.10);leafAt(x+18*sin(j),y-14*q,20*q,ph+j,victory);glow(x,y,24,'#bcff4a',victory*.6)}leaves(bx,by-95,T,victory*.9,18,155)}
 if(!lose)leaves(bx,by-105,T,.36+charge*.25,9,125,true);else leaves(bx,by-125,T,defeat*.9,20,150,true);
 if(n===6){let z=pulse(t,.8,1.3,2.1,2.68);heal(bx,by,T,z*.8)}
  if(n===7){let z=pulse(t,.24,.74,2.1,2.68);heal(bx,by,T,z);for(let j=0;j<5;j++){let [x,y]=world(...acorns[j*2]);opacity(z,()=>curve([[x,y],[x+16*sin(j),y+38],[mx-24,my-38],[mx,my]],'#b6f77e',2));acornAt(x,y,27,0,z*.7)}}
 return;
 }
 let [mx,my]=world(334,421);
 if(attack){let p=ease(t,.65,1.42),a=pulse(t,.45,.76,1.78,2.37);
  if(n===1||n===2){let dt=(t-1.42)/.65;if(dt>=0&&dt<=1){dust(tx,ty+15,dt,1-dt);opacity(1-dt,()=>ellipse(tx,ty+45,24+dt*90,8+dt*18,'#c3ad71',true,3))}if(n===2)for(let j=0;j<3;j++)roots(tx+(j-1)*40,ty+165,tx+(j-1)*18,ty+165-200*p,ph+j,a*.9,18)}
  if(n===3){for(let j=0;j<5;j++){let q=clamp(p-j*.05),x=tx+(j-2)*25;roots(x,ty+180,x+(j-2)*9,ty+180-(198+20*sin(j))*q,ph+j,a*.94,17)}}
  if(n===4){let [x,y]=world(81,342);roots(x,y,x+(tx-x)*p,y+(ty-y)*p,ph,a,22);if(imp>.01)leafAt(tx,ty,26,ph,imp)}
  if(n===5){for(let j=0;j<3;j++){let [sx,sy]=world(...acorns[3+j]),q=clamp(p-j*.09),x=sx+(tx-sx)*q,y=sy+(ty-sy)*q-38*sin(q*PI);acornAt(x,y,39-j*4,q*6,a)}}
  if(n===6){let x=mx+(tx-mx)*p,y=my+(ty-my)*p;for(let j=0;j<3;j++)gemAt(x-14*j,y+7*sin(j+ph),48-j*8,ph*.3,a);}
  if(n===7){let z=pulse(t,.24,.74,2.1,2.68);for(let j=0;j<5;j++){let [x,y]=world(...acorns[j*2]);gemAt(x,y-14,18,0,z*.8)}}
  let dt=(t-1.42)/.62;if(n!==7&&dt>=0&&dt<=1){dust(tx,ty,dt,1-dt);glow(tx,ty,64,'#99eb51',.36*(1-dt))}
 }
}
function moveIndex(title){
 const str=String(title).toLowerCase(),i=names.slice(1,8).findIndex(n=>str.includes(n.toLowerCase()));
 if(i>=0)return i;
 if(/sanctuary|heal|ancient renewal/.test(str))return 6;
 if(/sap|acorn|seed|energy ripple/.test(str))return 4;
 if(/root|earth|leaf|energy|wave/.test(str))return 2;
 if(/slam|crash|smash/.test(str))return 1;
 if(/guard split|breaker/.test(str))return 3;
 return 0;
}
function clock(n,ms){const first=1.42;return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440}
if(window.scanbornMoves)window.scanbornMoves.oaklord=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source);if(!p?.width||!photo||!p.visible)return false;
 const unit=p.width*zoom/900/scale,n=moveIndex(title)+1,t=clock(n,780*progress);
 g=ctx;g.save();
 try{g.scale(dx<0?-unit:unit,unit);const X=Math.abs(dx)/unit,Y=dy/unit;
 if(n===1||n===2||n===4){p.flightStamp=performance.now();p.canvas.style.visibility='hidden';render(n,t,(performance.now()-p.start)/1000,X,Y,false,0,0,true)}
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
   }catch(err){detach(p);console.warn('Oaklord static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Oaklord"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Oaklord animation unavailable',e)}}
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
   if(/sanctuary|heal|ancient renewal/i.test(title)){p.attack=performance.now();p.move=moveIndex(title);return}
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


