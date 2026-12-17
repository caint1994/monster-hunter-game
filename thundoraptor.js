// Thundoraptor — approved V2 rigid lead claw and forked Thunder effects.
;(()=>{
'use strict'
let g;
const PI=Math.PI,TAU=PI*2,{sin,cos,exp,hypot}=Math,zoom=1.32;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const schedule=cb=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>{try{cb()}catch(e){console.warn('Thundoraptor pose fallback',e)}},{timeout:500}):setTimeout(()=>{try{cb()}catch(e){console.warn('Thundoraptor pose fallback',e)}},45);
const names=['Idle','Raptor Slash','Surge Slam','Thunder Barrage','Rift Breaker','Lightning Talon','Storm Ascendant','Stormfront Rush','Hit','Guard','Guarded Hit','Shield','Victory • Takeoff','Defeat','Two-legged sprint','Jet-assisted flight'];
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e);
function at(x,y,r,fn,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function ellipse(x,y,rx,ry,col,stroke=false,w=2){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(stroke){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
function curve(ps,col,w){g.beginPath();g.moveTo(...ps[0]);g.bezierCurveTo(...ps[1],...ps[2],...ps[3]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function glow(x,y,r,col,a=1){opacity(a,()=>{let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2)})}
function star(x,y,r,col){g.beginPath();for(let i=0;i<8;i++){let a=i*PI/4,q=i%2?r*.22:r;let xx=x+cos(a)*q,yy=y+sin(a)*q;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.closePath();g.fillStyle=col;g.fill()}
let photo,poses={},fan,feather,leadArm;
const N=448,pad=62,D=N+2*pad,sc=N/768;
const piv=[[235,526],[354,551],[204,438],[330,418],[108,386],[276,390],[330,398],[405,514]];
const gate=(x,a,b,w)=>smooth((x-a)/w)*(1-smooth((x-b)/w));
const rotors=[[231,276,24,35,-.04],[402,257,37,51,.33]];
function path(ctx,p){ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath()}
function prepare(img){
 photo=img;
 // Actual unobstructed turbine blade texture, normalized to a disc so blades rotate while the elliptical rim is fixed.
 fan=canvas(128,128);let f=fan.getContext('2d');f.translate(64,64);f.scale(64/37,64/51);f.rotate(-.33);f.translate(-402,-257);f.drawImage(photo,0,0);
 feather=canvas(70,42);let fh=feather.getContext('2d');path(fh,[[0,41],[9,25],[26,16],[48,6],[69,0],[60,12],[38,30],[15,41]]);fh.clip();fh.drawImage(photo,589,23,70,42,0,0,70,42);
 // Isolate the actual claw pixels, including every talon. Only the shoulder seam overlaps.
 const armOutline=[[-8,453],[123,453],[154,440],[181,438],[191,446],[197,462],[196,477],[168,493],[153,516],[136,535],[109,580],[-8,584]];
 const armCut=[[-8,453],[123,453],[154,440],[167,442],[177,462],[177,482],[168,493],[153,516],[136,535],[109,580],[-8,584]];
 leadArm=canvas(D,D);let ac=leadArm.getContext('2d');ac.translate(pad,pad);ac.scale(sc,sc);path(ac,armOutline);ac.clip();ac.drawImage(photo,0,0);
 const src=canvas(D,D),h=src.getContext('2d'),masks=new Float32Array(D*D*8);
 let row=0;function maskRows(){
 const end=Math.min(D,row+24);
 for(let y=row;y<end;y++)for(let x=0;x<D;x++){
  let X=(x-pad)/sc,Y=(y-pad)/sc;
  // Separate hips, shoulders, jaw hinge, wing roots and tail. No whole-body rubber deformation.
  let l=(1-smooth((X-266)/56))*smooth((Y-516)/77),r=smooth((X-303)/83)*smooth((Y-532)/72);
  let a=0,b=gate(X,342,490,36)*gate(Y,359,489,29)*smooth((X-346)/42);
  let jaw=(1-smooth((X-102)/40))*smooth((Y-385)/22)*(1-smooth((Y-457)/20));
  let edge=335+(260-Y)*.46,split=smooth((X-edge)/21);
  let far=gate(X,170,406,35)*(1-smooth((Y-366)/42))*(1-split);far*=1-(1-smooth((X-249)/34))*smooth((Y-279)/31);
  let near=split*(1-smooth((Y-365)/47));near*=1-gate(X,342,488,22)*smooth((Y-348)/23);
  let tail=smooth((X-411)/71)*gate(Y,371,565,33);
  masks.set([l,r,a,b,jaw,far,near,tail],(y*D+x)*8)
 }
 row=end;if(row<D)schedule(maskRows);else schedule(nextPose);
 }
 function sourceFrame(phase){
  h.clearRect(0,0,D,D);h.drawImage(photo,pad,pad,N,N);h.save();h.translate(pad,pad);h.scale(sc,sc);
  for(let i=0;i<2;i++){let [x,y,rx,ry,rot]=rotors[i];h.save();h.translate(x,y);h.rotate(rot);h.scale(rx,ry);h.beginPath();h.arc(0,0,.98,0,TAU);h.clip();h.rotate(phase*(i?1:-1)+i*.44);h.drawImage(fan,-1,-1,2,2);h.restore();
   // Preserve the actual golden hub and the foreground horn overlapping the rear rotor.
   h.save();h.translate(x,y);h.rotate(rot);h.scale(rx,ry);h.beginPath();h.arc(0,0,.25,0,TAU);h.clip();h.scale(1/rx,1/ry);h.rotate(-rot);h.translate(-x,-y);h.drawImage(photo,0,0);h.restore()}
  h.save();path(h,[[196,284],[231,276],[226,290],[200,306],[181,311],[181,291]]);h.clip();h.drawImage(photo,0,0);h.restore();
  h.save();h.globalCompositeOperation='destination-out';path(h,armCut);h.fill();h.restore();h.restore();
  return h.getImageData(0,0,D,D).data;
 }
 function make(angles,lifts=[0,0],rot=0){
  const original=sourceFrame(rot),rig=canvas(D,D),r=rig.getContext('2d'),im=r.createImageData(D,D),dst=im.data,ms=angles.map(a=>[cos(a),sin(a)]);
  for(let y=0;y<D;y++)for(let x=0;x<D;x++){
   let i=y*D+x,off=i*8,X=(x-pad)/sc,Y=(y-pad)/sc,xx=X,yy=Y,k=i*4;
   if(masks[off]+masks[off+1]+masks[off+2]+masks[off+3]+masks[off+4]+masks[off+5]+masks[off+6]+masks[off+7]<.0001){dst[k]=original[k];dst[k+1]=original[k+1];dst[k+2]=original[k+2];dst[k+3]=original[k+3];continue}
   for(let j=0;j<8;j++){let w=masks[off+j];if(w<.00001)continue;let [px,py]=piv[j],[co,si]=ms[j],dx=X-px,dy=Y-py+(lifts[j]||0);xx+=w*(dx*co+dy*si-dx);yy+=w*(-dx*si+dy*co-(Y-py))}
   xx=xx*sc+pad;yy=yy*sc+pad;if(xx<0||yy<0||xx>=D-1||yy>=D-1)continue;
   let ix=Math.floor(xx),iy=Math.floor(yy),u=xx-ix,v=yy-iy,ids=[(iy*D+ix)*4,(iy*D+ix+1)*4,((iy+1)*D+ix)*4,((iy+1)*D+ix+1)*4],ws=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],aa=0,rr=0,gg=0,bb=0;
   for(let q=0;q<4;q++){let z=ids[q],aw=ws[q]*original[z+3];aa+=aw;rr+=aw*original[z];gg+=aw*original[z+1];bb+=aw*original[z+2]}
   if(aa>.01){dst[k]=rr/aa;dst[k+1]=gg/aa;dst[k+2]=bb/aa;dst[k+3]=aa}
  }r.putImageData(im,0,0);
  // Rigid 2D rotation: no weighted resampling or leg/jaw blend can stretch the claw.
  const [px,py]=[180,459];r.save();r.translate(pad+px*sc,pad+py*sc);r.rotate(Math.max(-.14,Math.min(.14,angles[2]*.65)));r.translate(-pad-px*sc,-pad-py*sc);r.drawImage(leadArm,0,0);r.restore();return rig
 }
 const jobs=[];
 for(let i=0;i<12;i++){let p=i*TAU/12;
  jobs.push(['run',i,()=>make([.25*sin(p),-.25*sin(p),-.12*sin(p),.11*sin(p),.022*sin(p),.07*sin(p+.8),.085*sin(p+.4),.052*sin(p-.8)],[32*Math.max(0,cos(p)),32*Math.max(0,-cos(p))],p*3)]);
  jobs.push(['flight',i,()=>make([-.10,.13,.05,-.075,.02*sin(p),.16*sin(p+.65),.19*sin(p),.048*sin(p-.7)],[14,16],p*4)]);
  if(i<8){let q=i*TAU/8;jobs.push(['idle',i,()=>make([0,0,.014*sin(q),-.02*sin(q),.025*sin(q),.04*sin(q+.7),.045*sin(q),.035*sin(q-.75)],[0,0],q*2)])}
 }
 const acts={claw:[-.055,.04,-.24,.22,.025,.035,.04,-.05],slam:[-.08,.08,-.28,.28,.06,.1,.13,.045],bite:[0,.04,-.08,.09,.18,-.06,-.08,.04],guard:[-.05,.06,-.10,.16,-.09,.20,.24,-.08],charge:[0,0,.05,-.03,.065,-.10,-.12,.04],loss:[.12,-.11,.20,-.20,-.12,.19,.24,.13]};
 for(let i of [3,1,2,0])for(let [name,angles] of Object.entries(acts)){let a=i/3;jobs.push([name,i,()=>make(angles.map(x=>x*a),[0,0],a*TAU*2)])}
 let job=0;function nextPose(){if(job>=jobs.length)return;let [name,i,build]=jobs[job++];(poses[name]??=[])[i]=build();if(job<jobs.length)schedule(nextPose)}
 schedule(maskRows);
}
function drawPose(mode,ph,a,power,fade=0){
 const arr=poses[mode]||[],loop=['run','flight','idle'].includes(mode),count=mode==='idle'?8:loop?12:4,i=loop?Math.floor(((ph%TAU+TAU)%TAU)/TAU*count):Math.round(clamp(a)*(count-1));const f=arr[i]||arr.find(Boolean)||poses.idle?.find(Boolean);if(f)g.drawImage(f,-pad/sc,-pad/sc,D/sc,D/sc);else g.drawImage(photo,0,0,768,768);
 let l=(1-fade)*(.15+.15*sin(ph*2)+power*.5);
 for(let [x,y] of [[231,276],[402,257],[249,196],[450,167],[364,340],[206,557],[488,656],[721,398]])glow(x,y,16+power*8,'#ffdf3a',l);
 glow(82,361,13,'#ffea65',l*.88);
}
// Forked thunder: irregular, sharp angular channels with thinner secondary branches.
function bolt(x,y,tx,ty,T,a,w=3){
 opacity(a,()=>{const seed=Math.floor(T*13),rand=(k)=>{let z=sin(k*127.1+seed*71.73)*43758.5453;return z-Math.floor(z)};
  const route=(x,y,X,Y,k)=>{let dx=X-x,dy=Y-y,l=hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,n=Math.max(3,Math.min(14,Math.ceil(l/22))),pts=[[x,y]];
   for(let j=1;j<n;j++){let p=(j+(rand(k+j)-.5)*.55)/n,z=(rand(k+j*31)-.5)*Math.min(l*.38,54)*sin(p*PI);pts.push([x+dx*p+nx*z,y+dy*p+ny*z])}pts.push([X,Y]);return pts};
  const stroke=(pts,q)=>{for(let [col,ww] of [['#237bff44',q*7],['#31c9ffb0',q*3.5],['#ffdf58',q*1.7],['#fffdeb',q*.72]]){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.lineWidth=ww;g.strokeStyle=col;g.lineJoin='miter';g.lineCap='butt';g.stroke()}};
  let pts=route(x,y,tx,ty,1),dx=tx-x,dy=ty-y,l=hypot(dx,dy)||1;stroke(pts,w);
  for(let j=2;j<pts.length-1;j+=3){let [sx,sy]=pts[j],sign=j%4===0?1:-1,reach=(.10+rand(j+201)*.16)*l;let ex=sx+dx/l*reach*.5-dy/l*reach*sign,ey=sy+dy/l*reach*.5+dx/l*reach*sign,branch=route(sx,sy,ex,ey,j*43);stroke(branch,w*.47);
   if(l>170&&branch.length>3&&j%2===0){let [bx,by]=branch[Math.floor(branch.length/2)];stroke(route(bx,by,bx+dx/l*reach*.34+dy/l*reach*.25*sign,by+dy/l*reach*.34-dx/l*reach*.25*sign,j*97),w*.23)}}
  g.lineJoin='round';g.lineCap='round';
 })
}
function wind(x,y,r,a,ph){opacity(a,()=>{for(let j=0;j<3;j++){let q=ph+j*TAU/3;at(x,y,q,()=>{curve([[-r,-r*.38],[-r*.35,-r*.82],[r*.45,-r*.85],[r*.86,0]],'#54d6ff66',8);curve([[-r,-r*.38],[-r*.35,-r*.82],[r*.45,-r*.85],[r*.86,0]],'#e4fbff',2.5)})}})}
function sparks(x,y,t,a,spread=90){opacity(a,()=>{for(let j=0;j<18;j++){let q=j*2.399,r=(13+spread*t)*(.26+.74*((j*.618)%1)),xx=x+cos(q)*r,yy=y+sin(q)*r*.75;star(xx,yy,2+j%4,j%3?'#ffe13c':'#9ef4ff');if(j%4===0)bolt(x,y,xx,yy,t+j,a*.6,1)}})}
function slashes(x,y,a,r=1){opacity(a,()=>at(x,y,r,()=>{for(let j=0;j<3;j++){let z=j*18;bolt(-66+z,-66,44+z,63,j*.73,a,2.2)}}))}
function jet(x,y,tx,ty,a,T){opacity(a,()=>{let dx=tx-x,dy=ty-y,l=hypot(dx,dy)||1;at(x,y,Math.atan2(dy,dx),()=>{let gr=g.createLinearGradient(0,0,l,0);gr.addColorStop(0,'#fff3a5');gr.addColorStop(.24,'#48d4f7bd');gr.addColorStop(1,'#24b8ff00');g.fillStyle=gr;g.beginPath();g.moveTo(0,-5);for(let j=1;j<=8;j++){let q=j/8;g.lineTo(l*q,-(8+12*q)*sin(q*PI)*(.8+.3*sin(T*30+j)))}for(let j=7;j>=0;j--){let q=j/8;g.lineTo(l*q,(8+12*q)*sin(q*PI)*(.8+.3*cos(T*24+j)))}g.closePath();g.fill();for(let i=0;i<10;i++){let q=(T*3+i*.17)%1;opacity(1-q,()=>curve([[q*l,8*sin(i)],[q*l+7,6*sin(i)],[q*l+16,4*sin(i)],[q*l+27,3*sin(i)]],'#9eeaff',1.5))}})})}
function render(n,t,T,X,Y,overlay,tx=210,ty=350,travelling=false){
 const attack=n>=1&&n<=7,run=n===14,flight=n===15,hit=n===8||n===10,guard=n>=9&&n<=11,win=n===12,lose=n===13;
 const ph=T*TAU/2.6,charge=attack?pulse(t,.05,.45,.74,1.20):0,imp=attack?exp(-((t-1.32)**2)/.012):0;
 const shield=guard?pulse(t,.07,.55,2.13,2.68):0,recoil=hit?pulse(t,.82,.94,1.15,1.65)*(n===10?.3:1):0,victory=win?pulse(t,.25,.85,3.2,3.85):0,defeat=lose?ease(t,.5,2.8):0;
 const melee=attack&&[1,2,4,5,7].includes(n),travel=melee&&travelling?pulse(t,.30,1.22,1.43,2.18):run||flight?clamp(t/5.8):0;
 const gait=t*TAU*(run?2.6:flight?1.65:2.3),moving=run||flight? t<5.8:travel>.03&&imp<.5;
 let mode=moving?(flight||n===2||n===5||n===7?'flight':'run'):'idle',strength=0;
 if(attack&&!moving){mode=n===2?'slam':n===4?'bite':n===3||n===6?'charge':'claw';strength=Math.max(charge*.7,imp)}
 if(guard){mode='guard';strength=shield}if(win){mode='flight';strength=victory}if(lose){mode='loss';strength=defeat}
 const sz=768*(attack?.60:flight?.53:win?.55:.62),s=sz/768;
 let bx=X-Math.max(0,X-155)*travel+24*recoil;
 let lift=flight?30+10*sin(gait*.5):win?42*victory:n===2||n===5||n===7?55*sin(PI*travel):0;
 let by=Y*(travelling?1-travel:1)+(moving?5*cos(gait*2):2*sin(ph))+shield*10+defeat*28-lift;
 let ang=.007*sin(ph)+charge*.06+recoil*.1+shield*.04+defeat*.28-victory*.07-(melee?.16:.02)*imp+(moving?.035*sin(gait):0);
 const world=(x,y)=>{let xx=(x-384)*s,yy=(y-384)*s;return [bx+xx*cos(ang)-yy*sin(ang),by+xx*sin(ang)+yy*cos(ang)]};
 g.globalAlpha=1;g.lineCap='round';g.lineJoin='round';
 if(!overlay){
 if(mode==='flight'){let a=win?victory: .75;for(let [x,y] of rotors){let [xx,yy]=world(x,y);jet(xx,yy,xx+210,yy+95,a,T+x);wind(xx,yy,27,a*.5,ph*5)}}
 if(mode==='run'){let a=.4+.3*sin(gait);for(let j=0;j<2;j++){let q=gait+j*PI,[x,y]=world(j?495:130,j?728:700);opacity((1-Math.max(0,cos(q)))*a,()=>{curve([[x,y],[x+20,y-4],[x+46,y-14],[x+70,y-9]],'#80e7ff',2.2);star(x,y,6,'#fff3a0')})}}
 at(bx,by,ang,()=>{opacity(1-.32*defeat,()=>{g.save();g.translate(-sz/2,-sz/2);g.scale(s,s);drawPose(mode,moving||win?gait:ph,strength,charge+imp+victory+shield,defeat);g.restore()})});
 let [mx,my]=world(98,391),[wx,wy]=world(402,257),[fx,fy]=world(231,276);
 if(guard&&shield>0){let a=shield;for(let j=0;j<2;j++){let [x,y]=world(j?525:255,j?235:300);bolt(x,y,bx-125,by+(j?60:-75),T+j,a*.85,2.4)}wind(bx,by,sz*.36,a*.8,ph);if(n===11){opacity(a*.65,()=>ellipse(bx,by,sz*.44,sz*.45,'#f7de69',true,2.3));for(let j=0;j<4;j++){let q=ph+j*PI/2;bolt(bx+cos(q)*144,by+sin(q)*150,bx+cos(q+.7)*144,by+sin(q+.7)*150,T+j,a*.75,1.8)}}}
 if(hit){let dt=(t-.85)/.55;if(dt>=0&&dt<=1)sparks(bx-95,by,dt,1-dt,65)}
 if(win){for(let j=0;j<6;j++){let q=j*TAU/6+ph;bolt(wx,wy,wx+cos(q)*115,wy+sin(q)*92,T+j,victory*.8,2.1)}wind(bx,by,147,victory*.62,ph)}
 if(!lose){let a=.33+.25*charge;bolt(wx,wy,wx+22*sin(ph*3),wy-34,T,a,1.1);bolt(fx,fy,fx-25,fy+20*sin(ph*2),T+.5,a,1);if(mode==='flight'||mode==='run'){wind(bx+115,by+95,45,.28,ph);for(let j=0;j<5;j++){let q=(T*2.4+j*.19)%1,xx=bx+100+q*137,yy=by+31+j*17;opacity((1-q)*.62,()=>curve([[xx,yy],[xx+12,yy],[xx+25,yy-2],[xx+46,yy-3]],'#a4eeff',1.8))}}}
 else {bolt(wx,wy,wx+22,wy-25,T,(1-defeat)*.3,1)}
 return;
 }
 let [mx,my]=world(98,391),[wx,wy]=world(402,257),[fx,fy]=world(231,276);
 if(attack){let p=ease(t,.55,1.32),a=pulse(t,.40,.68,1.61,2.19);
  if(n===1){slashes(tx,ty,imp,-.4);bolt(...world(63,500),tx,ty,T,imp,.9)}
  if(n===2){slashes(tx,ty,imp,.45);wind(tx,ty,78,imp,ph);bolt(wx,wy,tx,ty,T,a*.7,2.4)}
  if(n===3){let x=wx+(tx-wx)*p,y=wy+(ty-wy)*p;bolt(wx,wy,x,y,T,a,3.4);bolt(fx,fy,x,y-12,T+.4,a*.65,1.8);glow(x,y,26,'#ffe140',a*.6);if(imp>.04){bolt(tx-50,ty-274,tx,ty,T+.31,imp,4.2);bolt(tx+62,ty-235,tx+25,ty,T+.7,imp*.55,2.1)}}
  if(n===4){bolt(mx,my,tx,ty,T,imp,2.7);opacity(imp,()=>{for(let j=0;j<5;j++){let x=tx-28+j*12;curve([[x,ty-34],[x+4,ty-22],[x+5,ty-17],[x+6,ty-9]],'#fff4c9',3);curve([[x,ty+34],[x+4,ty+22],[x+5,ty+17],[x+6,ty+9]],'#fff4c9',3)}})}
  if(n===5){slashes(tx,ty,imp,-.7);for(let j=0;j<3;j++)bolt(wx,wy,tx+(j-1)*20,ty+22*sin(j),T+j,imp,2.1)}
  if(n===6){let x=wx+(tx-wx)*p,y=wy+(ty-wy)*p;for(let j=0;j<6;j++){let q=j*.78+ph*2,r=30+17*sin(j*.8);at(x,y+(j-2.5)*17,q,()=>wind(0,0,r,a*.85,ph));bolt(x,y+(j-2)*20,x+cos(q)*r,y+(j-2)*20+sin(q)*r,T+j,a*.6,1.6)}}
  if(n===7){let [x,y]=world(343,415);bolt(x,y,tx,ty,T,a,3.4);wind(tx,ty,78,imp,ph);slashes(tx,ty,imp,.4);for(let j=0;j<6;j++)star(tx+sin(j*2.4)*54,ty+cos(j*2.4)*47,5+10*imp,'#ffe978')}
  let dt=(t-1.32)/.65;if(dt>=0&&dt<=1){sparks(tx,ty,dt,1-dt);if(n!==3)bolt(tx-35,ty-120,tx,ty,T,imp*.65,2.4)}
 }
}
function moveIndex(title){
 const str=String(title).toLowerCase(),i=names.slice(1,8).findIndex(n=>str.includes(n.toLowerCase()));if(i>=0)return i;
 if(/stormfront|rush|pursuit/.test(str))return 6;
 if(/storm|wind|vortex/.test(str))return 5;
 if(/lightning talon|talon/.test(str))return 4;
 if(/breaker|bite/.test(str))return 3;
 if(/lightning|thunder|elemental|energy|barrage/.test(str))return 2;
 if(/slam|crash|smash/.test(str))return 1;
 return 0;
}
function clock(n,ms){const first=1.32;return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440}
if(window.scanbornMoves)window.scanbornMoves.thundoraptor=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source);if(!p?.width||!photo||!p.visible)return false;
 const unit=p.width*zoom/900/scale,n=moveIndex(title)+1,t=clock(n,780*progress);
 g=ctx;g.save();
 try{g.scale(dx<0?-unit:unit,unit);const X=Math.abs(dx)/unit,Y=dy/unit;
 if([1,2,4,5,7].includes(n)){p.flightStamp=performance.now();p.canvas.style.visibility='hidden';render(n,t,(performance.now()-p.start)/1000,X,Y,false,0,0,true)}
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
   }catch(err){detach(p);console.warn('Thundoraptor static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Thundoraptor"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Thundoraptor animation unavailable',e)}}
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


