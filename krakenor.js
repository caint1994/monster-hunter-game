// Krakenor — approved articulated ember gait, physical attacks and victory fire.
;(()=>{
'use strict'
let g;
const PI=Math.PI,TAU=PI*2,{sin,cos,exp,hypot}=Math,zoom=1.32;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const schedule=cb=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>{try{cb()}catch(e){console.warn('Krakenor pose fallback',e)}},{timeout:500}):setTimeout(()=>{try{cb()}catch(e){console.warn('Krakenor pose fallback',e)}},45);
const names=['Idle','Abyssal Grapple','Surge Slam','Ocean Crush','Rift Breaker','Abyssal Resonance','Trench Disruption','Abyssal Undertow','Hit','Guard','Guarded Hit','Shield','Victory','Defeat','Jet-propelled swim'];
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e);
function at(x,y,r,fn,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function ellipse(x,y,rx,ry,col,stroke=false,w=2){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(stroke){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
function curve(ps,col,w){g.beginPath();g.moveTo(...ps[0]);g.bezierCurveTo(...ps[1],...ps[2],...ps[3]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function glow(x,y,r,col,a=1){opacity(a,()=>{let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2)})}
function star(x,y,r,col){g.beginPath();for(let i=0;i<8;i++){let a=i*PI/4,q=i%2?r*.22:r;let xx=x+cos(a)*q,yy=y+sin(a)*q;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.closePath();g.fillStyle=col;g.fill()}
let photo,poses={},markings,sucker;
const N=448,pad=40,D=N+2*pad,sc=N/768;
const arms=[
 [[210,335],[150,326],[94,303],[69,265],[73,226],[99,193],[138,175],[168,181],[183,207],[170,234]],
 [[173,438],[126,420],[88,393],[56,404],[40,431],[46,452],[66,450]],
 [[225,413],[196,447],[138,458],[77,480],[38,531],[30,574],[52,617],[91,624],[111,607],[97,583]],
 [[260,429],[249,491],[207,540],[158,590],[141,645],[166,691],[211,709],[255,701],[270,686],[253,668]],
 [[308,466],[299,531],[284,587],[288,620],[313,638],[338,635],[355,623]],
 [[299,407],[326,483],[374,539],[427,589],[450,638],[432,689],[399,720],[347,727],[301,744]],
 [[462,479],[515,518],[510,558],[521,592],[548,604],[576,591]],
 [[508,482],[573,524],[651,536],[689,574],[693,625],[666,665],[624,674],[595,649],[608,621]],
 [[423,446],[465,406],[518,394],[563,405],[597,435],[605,454]],
 [[350,415],[438,467],[528,487],[611,460],[675,415],[715,355],[711,309],[678,281],[635,275],[601,294],[580,327],[592,350]]
];
const radius=[26,20,35,39,19,43,18,39,22,47];
const fin=[[548,80],[646,97],[673,141],[692,170]];
const gate=(x,a,b,w)=>smooth((x-a)/w)*(1-smooth((x-b)/w));
function path(h,p){h.beginPath();p.forEach((v,i)=>i?h.lineTo(...v):h.moveTo(...v));h.closePath()}
function segField(X,Y,ps){let best=1e10,pr=0,dx=0,dy=0;for(let i=0;i<ps.length-1;i++){let [a,b]=ps[i],[c,d]=ps[i+1],vx=c-a,vy=d-b,u=clamp(((X-a)*vx+(Y-b)*vy)/(vx*vx+vy*vy)),x=a+u*vx,y=b+u*vy,dist=(X-x)**2+(Y-y)**2;if(dist<best){best=dist;pr=(i+u)/(ps.length-1);dx=vx;dy=vy}}return [Math.sqrt(best),pr,dx,dy]}
function prepare(img){
 photo=img;
 const src=canvas(D,D),h=src.getContext('2d');h.drawImage(photo,pad,pad,N,N);
 const original=h.getImageData(0,0,D,D).data;
 // Each free tentacle has its own centreline and root-fixed, tapered influence field.
 // A separate fin hinge and a protected face/mantle retain the painted anatomy.
 const masks=new Float32Array(D*D*7),bounds=arms.map((ps,j)=>[Math.min(...ps.map(p=>p[0]))-radius[j]-28,Math.max(...ps.map(p=>p[0]))+radius[j]+28,Math.min(...ps.map(p=>p[1]))-radius[j]-28,Math.max(...ps.map(p=>p[1]))+radius[j]+28]);
 let row=0;function maskRows(){
 const end=Math.min(D,row+16);
 for(let y=row;y<end;y++)for(let x=0;x<D;x++){
   let X=(x-pad)/sc,Y=(y-pad)/sc,off=(y*D+x)*7,best=0,id=-1,pr=0,second=0,id2=-1,p2=0;
   for(let j=0;j<arms.length;j++){
     let [x0,x1,y0,y1]=bounds[j];if(X<x0||X>x1||Y<y0||Y>y1)continue;
     let [dist,p]=segField(X,Y,arms[j]),rr=radius[j]*(1-.50*smooth((p-.63)/.37)),w=(1-smooth((dist-rr*.68)/26))*smooth(p/.27);
     // Preserve shared roots, the eye, and both pink siphons.
     let protect=(1-smooth((Math.abs(X-272)-57)/37))*(1-smooth((Math.abs(Y-373)-47)/33));
     w*=1-protect;
     if(w>best){second=best;id2=id;p2=pr;best=w;id=j;pr=p;}else if(w>second){second=w;id2=j;p2=p}
   }
   // Only the trailing triangular fin flexes; the head and central mantle never bend.
   let f=smooth((X-552)/66)*gate(Y,24,235,45);
   masks.set([id,pr,best,id2,p2,second,f],off)
 }
 row=end;if(row<D)schedule(maskRows);else schedule(nextPose);
 }
 function make(ph,mode,amount=1){
   let rig=canvas(D,D),r=rig.getContext('2d'),im=r.createImageData(D,D),dst=im.data;
   const motions=arms.map((ps,j)=>{let root=ps[0],tip=ps[ps.length-1],vx=tip[0]-root[0],vy=tip[1]-root[1],l=hypot(vx,vy)||1;return [j*.68,vx/l,vy/l]});
   const fa=(mode==='swim'?.085:.035)*sin(ph+.65)*amount,fc=cos(fa),fs=sin(fa);
   function shift(j,p){let [off,rx,ry]=motions[j],phase=ph+off-p*2.45,amp=mode==='swim'?23:mode==='spread'?19:mode==='guard'?19:mode==='attack'?18:10,rad=mode==='spread'?27:mode==='guard'?-26:mode==='swim'?7*sin(ph+off):0;
    let bend=amp*sin(phase)*p,dx=(-ry*bend+rx*rad*p),dy=(rx*bend+ry*rad*p);if(mode==='swim'){dx+=p*14*cos(ph+off);dy+=p*8*sin(ph+off)}
    return [dx*amount,dy*amount]
   }
   // Motion samples are shared by pixels along each tentacle, not applied to the entire body.
   const shifts=motions.map((_,j)=>Array.from({length:65},(_,i)=>shift(j,i/64)));
   for(let y=0;y<D;y++)for(let x=0;x<D;x++){
    let i=y*D+x,off=i*7,X=(x-pad)/sc,Y=(y-pad)/sc,xx=X,yy=Y,k=i*4,id=masks[off],w=masks[off+2],w2=masks[off+5],f=masks[off+6];
    if(w+f<.0001){dst[k]=original[k];dst[k+1]=original[k+1];dst[k+2]=original[k+2];dst[k+3]=original[k+3];continue}
    if(id>=0&&w>0){let v=shifts[id][Math.round(masks[off+1]*64)],blend=(w2>0?.45*w2:0);xx-=v[0]*w*(1-blend);yy-=v[1]*w*(1-blend);
     let j=masks[off+3];if(j>=0&&blend){let z=shifts[j][Math.round(masks[off+4]*64)];xx-=z[0]*w*blend;yy-=z[1]*w*blend}}
    let dx=X-564,dy=Y-108;xx+=f*(dx*fc+dy*fs-dx);yy+=f*(-dx*fs+dy*fc-dy);
    xx=xx*sc+pad;yy=yy*sc+pad;if(xx<0||yy<0||xx>=D-1||yy>=D-1)continue;
    let ix=Math.floor(xx),iy=Math.floor(yy),u=xx-ix,v=yy-iy,ids=[(iy*D+ix)*4,(iy*D+ix+1)*4,((iy+1)*D+ix)*4,((iy+1)*D+ix+1)*4],ws=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],aa=0,rr=0,gg=0,bb=0;
    for(let q=0;q<4;q++){let z=ids[q],aw=ws[q]*original[z+3];aa+=aw;rr+=aw*original[z];gg+=aw*original[z+1];bb+=aw*original[z+2]}
    if(aa>.01){dst[k]=rr/aa;dst[k+1]=gg/aa;dst[k+2]=bb/aa;dst[k+3]=aa}
   }r.putImageData(im,0,0);return rig;
 }
 // Prepare motion modes in background, with intermediate static fallback. 44 cached frames.
 const counts={idle:8,swim:12,attack:8,guard:8,spread:8},jobs=[];
 for(let i=0;i<12;i++)for(let mode of Object.keys(counts))if(i<counts[mode])jobs.push([mode,i]);
 let job=0;function nextPose(){if(job>=jobs.length)return;let [mode,i]=jobs[job++];(poses[mode]??=[])[i]=make(i*TAU/counts[mode],mode);if(job<jobs.length)schedule(nextPose);}
 schedule(maskRows);
 // Extract only the real magenta mantle markings and real suction cup artwork.
 markings=canvas(768,768);let mh=markings.getContext('2d');mh.drawImage(photo,0,0);let d=mh.getImageData(0,0,768,768);for(let y=0;y<768;y++)for(let x=0;x<768;x++){let i=(y*768+x)*4,r=d.data[i],b=d.data[i+2],gr=d.data[i+1],a=gate(x,290,705,29)*gate(y,30,260,24)*smooth((r-gr-30)/75)*smooth((b-gr-25)/45);d.data[i]=255;d.data[i+1]=96;d.data[i+2]=211;d.data[i+3]*=a}mh.putImageData(d,0,0);
 sucker=canvas(48,48);let sh=sucker.getContext('2d');sh.beginPath();sh.ellipse(24,24,21,15,-.58,0,TAU);sh.clip();sh.drawImage(photo,178,530,48,48,0,0,48,48);
}
function drawPose(mode,ph,power){const arr=poses[mode]||[],count=mode==='swim'?12:8,i=Math.floor(((ph%TAU+TAU)%TAU)/TAU*count);const f=arr[i]||arr.find(Boolean)||poses.idle?.find(Boolean);if(f)g.drawImage(f,-pad/sc,-pad/sc,D/sc,D/sc);else g.drawImage(photo,0,0,768,768);
 opacity(.17+.12*sin(ph*2)+power*.28,()=>{g.save();g.globalCompositeOperation='screen';if(markings)g.drawImage(markings,0,0);g.restore()});
 glow(273,349,15,'#f077cb',.16+power*.28);glow(429,407,23,'#d93f92',power*.56);glow(172,398,17,'#d93f92',power*.56);
}
function bubble(x,y,r,a){opacity(a,()=>{ellipse(x,y,r,r,'#46cfd419');ellipse(x,y,r,r,'#a1ffff91',true,1.4);ellipse(x-r*.25,y-r*.32,r*.22,r*.14,'#e6ffffa0')})}
function bubbles(x,y,T,a,count=15,spread=55){for(let j=0;j<count;j++){let q=(T*.58+j*.173)%1,xx=x+sin(j*2.4+T*1.8)*spread*q,yy=y-q*(42+(j%4)*19);bubble(xx,yy,2+j%5, a*(1-q))}}
function tentacle(x,y,tx,ty,phase,a,width=15){
 opacity(a,()=>{let dx=tx-x,dy=ty-y,p=[[x,y],[x+dx*.34,y+dy*.15+45*sin(phase)],[x+dx*.78,y+dy*.83-30*cos(phase)],[tx,ty]];
 // Teal skin, magenta underside, and actual suction-cup texture from Krakenor.
 const point=u=>{let v=1-u;return [v*v*v*p[0][0]+3*v*v*u*p[1][0]+3*v*u*u*p[2][0]+u*u*u*p[3][0],v*v*v*p[0][1]+3*v*v*u*p[1][1]+3*v*u*u*p[2][1]+u*u*u*p[3][1]]};
 for(let i=0;i<40;i++){let u=i/40,v=(i+1)/40,A=point(u),B=point(v),r=width*(1-.76*u);curve([A,A,B,B],'#135b64',r*2.15);curve([A,A,B,B],'#239e9c',r*1.63);curve([[A[0],A[1]+r*.22],[A[0],A[1]+r*.22],[B[0],B[1]+r*.22],[B[0],B[1]+r*.22]],'#be3280',r*.76)}
 for(let i=1;i<10;i++){let u=i/10,A=point(u),B=point(u+.025),r=width*(1-.76*u);at(A[0],A[1]+r*.25,Math.atan2(B[1]-A[1],B[0]-A[0]),()=>{ellipse(0,0,r*.53,r*.37,'#ef79c3');ellipse(0,0,r*.32,r*.22,'#80204d');if(sucker)g.drawImage(sucker,-r*.49,-r*.49,r*.98,r*.98)})}
 });
}
function ink(x,y,tx,ty,a,T,magenta=true){
 if(a<=0)return;opacity(a,()=>{let dx=tx-x,dy=ty-y,len=hypot(dx,dy),rot=Math.atan2(dy,dx);
 if(len<1)return;at(x,y,rot,()=>{for(let k=0;k<3;k++){let gr=g.createLinearGradient(0,0,len,0);gr.addColorStop(0,k===2?'#c2ffff':magenta?'#d73a94':'#29c5c5');gr.addColorStop(.55,k===0?'#602354d0':k===1?'#db54b9b0':'#63e5dfb0');gr.addColorStop(1,'#c151aa00');g.fillStyle=gr;g.beginPath();g.moveTo(0,-5);
 for(let j=1;j<=9;j++){let p=j/9;g.lineTo(len*p,-(8+len*.10)*sin(p*PI)*(.8+.3*sin(T*19+j*2+k))*(1-k*.21))}
 for(let j=8;j>=0;j--){let p=j/9;g.lineTo(len*p,(8+len*.10)*sin(p*PI)*(.8+.24*cos(T*22+j*3+k))*(1-k*.21))}g.closePath();g.fill()}
 for(let j=0;j<18;j++){let q=(T*1.6+j*.131)%1;ellipse(q*len,sin(j*2.4+T*8)*q*len*.14,2+j%3,1+j%2,j%3?'#e46fbd':'#a5ffef')}
 })})
}
function impactBurst(x,y,t,a){opacity(a,()=>{glow(x,y,65+45*t,'#d241a2',.35);for(let i=0;i<20;i++){let q=i*2.399,r=(17+85*t)*(.3+.7*((i*.618)%1));bubble(x+cos(q)*r,y+sin(q)*r*.71,3+i%6,1-t);ellipse(x+cos(q)*r,y+sin(q)*r*.71,2+i%3,3+i%4,i%2?'#db59a7':'#53e4d6')}})}
function render(n,t,T,X,Y,overlay,tx=210,ty=350,travelling=false){
 const attack=n>=1&&n<=7,swim=false,hit=n===8||n===10,guard=n>=9&&n<=11,win=n===12,lose=n===13;
 const ph=T*TAU/3.1,charge=attack?pulse(t,.07,.53,.84,1.37):0,imp=attack?exp(-((t-1.42)**2)/.013):0;
 const shield=guard?pulse(t,.08,.64,2.12,2.67):0,recoil=hit?pulse(t,.82,.94,1.15,1.65)*(n===10?.3:1):0,victory=win?pulse(t,.3,1.1,3.1,3.85):0,defeat=lose?ease(t,.5,2.8):0;
 let travel=attack&&travelling&&(n===1||n===2||n===4)?pulse(t,.32,1.35,1.51,2.35):swim?clamp(t/5.8):0;
 let moving=swim?t<5.8:travel>.04&&imp<.55,gait=t*TAU*(swim?1.1:1.9);
 let mode=moving?'swim':guard?'guard':win?'spread':attack?'attack':lose?'guard':'idle';
 const sz=768*(attack?.58:.64),s=sz/768;
 const dist=Math.max(0,X-165);
 let bx=X-dist*travel+24*recoil;
 let by=Y*(travelling?1-travel:1)+(moving?7*sin(gait):5*sin(ph))*(1-defeat)+shield*8+defeat*34-victory*15;
 let ang=.012*sin(ph)+charge*.04+recoil*.10+shield*.02+defeat*.23-victory*.05-imp*.07+(moving?.035*sin(gait):0);
 const world=(x,y)=>{let xx=(x-384)*s,yy=(y-384)*s;return [bx+xx*cos(ang)-yy*sin(ang),by+xx*sin(ang)+yy*cos(ang)]};
 g.globalAlpha=1;g.lineCap='round';g.lineJoin='round';
 if(!overlay){
 if(moving){let [x,y]=world(447,410);let a=.62+.33*sin(gait);ink(x,y,x+200+32*sin(gait),y+104,a,T,false);for(let j=0;j<18;j++){let q=(T*1.1+j*.14)%1;bubble(x+q*208,y+q*108+sin(j*2.4)*q*38,3+j%5,a*(1-q))}}
 at(bx,by,ang,()=>{opacity(1-.35*defeat,()=>{g.save();g.translate(-sz/2,-sz/2);g.scale(s,s);drawPose(mode,(moving?gait:ph),charge+imp+victory+shield);g.restore()})});
 let [mx,my]=world(171,398),[rx,ry]=world(429,410);
 if(guard&&shield>0){
  // Wrap two teal tentacles, with real pink suction cups, across the lower body.
  for(let j=0;j<2;j++)tentacle(...world(j===0?420:185,520),...world(j===0?118:504,405+j*25),ph+j*PI,shield*.93,15);
  if(n===11){opacity(shield*.65,()=>{ellipse(bx,by,sz*.47,sz*.46,'#45c7d719');ellipse(bx,by,sz*.47,sz*.46,'#8aeee9',true,2);ellipse(bx,by,sz*.44,sz*.43,'#e675c2',true,1.4)});bubbles(bx,by+98,T,shield*.85,18,125)}
 }
 if(hit){let dt=(t-.85)/.55;if(dt>=0&&dt<=1)impactBurst(bx-95,by,dt,1-dt)}
 if(win){let a=victory;for(let j=0;j<3;j++){let q=ph+j*2.09,x=bx+sin(q)*166,y=by+cos(q)*160; bubbles(x,y,T+j*.43,a*.85,9,40)}glow(bx+35,by-75,135,'#49e2d1',a*.22);}
 if(!lose){bubbles(mx,my,T,.42+charge*.33,9,33);bubbles(rx,ry,T+.6,.34+charge*.35,8,35)}else bubbles(mx,my,T,(1-defeat)*.42,8,33);
 if(n===7){let z=pulse(t,1.42,1.59,2.25,2.65);glow(bx-50,by,70,'#5ce8d1',z*.50)}
 return;
 }
 let [mx,my]=world(171,398),[rx,ry]=world(429,410);
 if(attack){let launch=ease(t,.63,1.42),a=pulse(t,.47,.74,1.71,2.37);
  if(n===1){ // Three tentacles seize and coil around the opponent.
   for(let j=0;j<3;j++){let p=clamp(launch-j*.04),ex=mx+(tx-mx)*p,ey=my+(ty-my)*p;tentacle(...world(200+j*42,450),ex+18*sin(j*2.4+T*4),ey+(j-1)*28,ph+j*.8,a*.93,14)}
   if(imp>.01){opacity(imp,()=>{for(let j=0;j<3;j++){let q=j*TAU/3+T*4;ellipse(tx+cos(q)*22,ty+sin(q)*24,15,8,'#df5ba4',true,4)}})}
  }
  if(n===2){let p=launch,[sx,sy]=world(246,350);let ex=sx+(tx-sx)*p,ey=sy+(ty-sy)*p-128*sin(p*PI);tentacle(sx,sy,ex,ey,-PI/2+ph*.15,a,23);if(imp>.01){let b=imp;opacity(b,()=>ellipse(tx,ty+48,50+24*b,12,'#5ee6d5',true,3))}}
  if(n===4){for(let j=0;j<2;j++){let [sx,sy]=world(j?356:166,464),p=clamp(launch-j*.03);tentacle(sx,sy,sx+(tx-sx)*p,sy+(ty-sy)*p+(j?1:-1)*60*sin(p*PI),ph+j*PI,a*.9,16)}}
  if(n===3){ // Heavy teal water pulse, twin streams converge into a swirling sphere.
   let ex=mx+(tx-mx)*launch,ey=my+(ty-my)*launch;
   ink(mx,my,ex,ey,a,T,false);ink(rx,ry,ex,ey+13*sin(launch*PI),a*.55,T+.23,false);
   opacity(a,()=>{glow(ex,ey,54,'#3bffe1',.55);for(let j=0;j<4;j++){let q=ph*2+j*PI/2,rr=25+launch*22;curve([[ex+cos(q)*rr,ey+sin(q)*rr],[ex+cos(q+.4)*rr*1.3,ey+sin(q+.4)*rr*1.3],[ex+cos(q+1)*rr,ey+sin(q+1)*rr],[ex+cos(q+1.5)*rr*.5,ey+sin(q+1.5)*rr*.5]],'#9ff9ec',5)}})
  }
  if(n===5){ // Distinct concentric suction-pressure waves emanate from both siphons.
   for(let j=0;j<4;j++){let p=clamp(launch-j*.14),x=mx+(tx-mx)*p,y=my+(ty-my)*p,r=15+p*45;opacity(a*(.94-j*.15),()=>{ellipse(x,y,r*.56,r,'#d13e9c33');ellipse(x,y,r*.56,r,'#ec8dc7',true,3);ellipse(x,y,r*.35,r*.64,'#64f4e4',true,2)})}
   glow(mx,my,25,'#ed58b5',a*.55);glow(rx,ry,31,'#ed58b5',a*.55)
  }
  if(n===6){ // Toxic ink bursts arc out of the two nozzles and collect into a visible cloud.
   for(let j=0;j<16;j++){let p=clamp(launch-j*.025),x0=j%2?rx:mx,y0=j%2?ry:my,x=x0+(tx-x0)*p,y=y0+(ty-y0)*p+sin(p*PI)*(j%2?55:-49)+sin(j*2.4)*p*33,r=8+p*13+(j%3)*2;opacity(a*.78,()=>{glow(x,y,r*1.8,'#cc318f',.65);ellipse(x,y,r,r*.67,j%3?'#b63c95b0':'#e26cbac0');ellipse(x-r*.2,y-r*.25,r*.35,r*.18,'#f7a6d4a0')})}
   for(let j=0;j<8;j++){let q=(T*1.4+j*.13)%1;bubble(tx+sin(j*2.4)*q*64,ty+cos(j*1.5)*q*43,4+j%4,imp*.8)}
  }
  if(n===7){ // Undertow draws the energy back to the real pink siphons.
   let ex=mx+(tx-mx)*launch,ey=my+(ty-my)*launch;
   ink(mx,my,ex,ey,a,T,false);let p=ease(t,1.42,2.33),z=pulse(t,1.42,1.59,2.25,2.65);
   for(let j=0;j<12;j++){let q=clamp(p-j*.045),x=tx+(mx-tx)*q,y=ty+(my-ty)*q+28*sin(q*PI+j);bubble(x,y,5+j%4,z);glow(x,y,12,'#e768bf',z*.48)}
   glow(bx-50,by,70,'#5ce8d1',z*.50);
  }
  let dt=(t-1.42)/.62;if(dt>=0&&dt<=1)impactBurst(tx,ty,dt,1-dt);
 }
}
function moveIndex(title){
 const str=String(title).toLowerCase(),i=names.slice(1,8).findIndex(n=>str.includes(n.toLowerCase()));
 if(i>=0)return i;
 if(/ink|toxic|poison|venom|disruption/.test(str))return 5;
 if(/resonance|burst|pulse/.test(str))return 4;
 if(/siphon|drain|undertow/.test(str))return 6;
 if(/wave|aqua|water|ocean|energy|current|jet/.test(str))return 2;
 if(/slam|crash|smash/.test(str))return 1;
 if(/guard split|breaker/.test(str))return 3;
 return 0;
}
function clock(n,ms){const first=1.42;return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440}
if(window.scanbornMoves)window.scanbornMoves.krakenor=function(ctx,title,progress,dx,dy,source,scale){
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
   }catch(err){detach(p);console.warn('Krakenor static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Krakenor"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Krakenor animation unavailable',e)}}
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


