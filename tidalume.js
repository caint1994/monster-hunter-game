// Tidalume — approved four-leg gait, golden tendrils and luminous support.
;(()=>{
'use strict'
let g;
const PI=Math.PI,TAU=PI*2,{sin,cos,sqrt,exp}=Math,zoom=1.32;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const schedule=cb=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>{try{cb()}catch(e){console.warn('Tidalume pose fallback',e)}},{timeout:500}):setTimeout(()=>{try{cb()}catch(e){console.warn('Tidalume pose fallback',e)}},45);
const names=['Idle','Bubble Tail','Surge Slam','Foam Bolt','Rift Breaker','Luminous Current','Luminous Renewal','Beacon of the Deep','Hit','Guard','Guarded Hit','Shield','Victory','Defeat','Four-legged walk'];
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e);
function at(x,y,r,fn,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function ellipse(x,y,rx,ry,col,stroke=false,w=2){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(stroke){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
function curve(ps,col,w){g.beginPath();g.moveTo(...ps[0]);g.bezierCurveTo(...ps[1],...ps[2],...ps[3]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function glow(x,y,r,col,a=1){opacity(a,()=>{let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2)})}
function star(x,y,r,col){g.beginPath();for(let i=0;i<8;i++){let a=i*PI/4,q=i%2?r*.23:r;let xx=x+cos(a)*q,yy=y+sin(a)*q;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.closePath();g.fillStyle=col;g.fill()}
const strands=[
 [[82,253],[70,309],[57,336],[39,350],[35,380]],
 [[150,294],[133,347],[100,380],[64,410],[32,465],[30,497]],
 [[177,321],[172,351],[145,390],[118,421]],
 [[351,310],[351,337],[355,360],[365,380]],
 [[422,267],[488,295],[545,295],[596,282],[657,267],[696,283],[714,315]],
 [[463,286],[514,310],[566,316],[624,333],[672,355],[701,389],[713,427]],
 [[390,270],[423,300],[476,330],[530,341],[573,348],[610,367],[619,381]],
 [[382,276],[394,312],[432,346],[478,353],[527,376],[549,413]]
];
const extraTip=[272,485];const tips=strands.map(a=>a[a.length-1]);
let photo,poses=[],idle=[],charged=[],sigil,dropTex;
function path(h,pts){h.beginPath();for(let i=0;i<pts.length;i++)i?h.lineTo(...pts[i]):h.moveTo(...pts[i]);h.closePath()}
function prepare(img){
 photo=img;
 // Extract the actual crown glyph and golden tendril-tip design; preserve the original sprite.
 sigil=canvas(169,128);let sg=sigil.getContext('2d');
 const outline=[[309,32],[335,32],[350,39],[361,50],[365,63],[376,60],[393,64],[407,76],[419,87],[414,97],[399,105],[382,106],[367,103],[361,106],[366,117],[358,130],[344,145],[332,140],[321,129],[312,117],[308,106],[303,105],[285,105],[269,100],[258,89],[254,80],[257,70],[271,63],[285,58],[300,60],[309,64],[306,53],[306,42]];
 path(sg,outline.map(([x,y])=>[x-254,y-22]));sg.clip();sg.drawImage(photo,254,22,169,128,0,0,169,128);
 let data=sg.getImageData(0,0,169,128),d=data.data;
 for(let k=0;k<d.length;k+=4){const r=d[k],gr=d[k+1],b=d[k+2];let a=smooth((gr-196)/40)*smooth((b-84)/92)*smooth((r-222)/27);d[k+3]*=a}
 sg.putImageData(data,0,0);
 dropTex=canvas(52,66);let dh=dropTex.getContext('2d');path(dh,[[0,0],[17,8],[36,20],[45,34],[48,49],[41,62],[25,65],[12,61],[4,51],[1,34]]);dh.clip();dh.drawImage(photo,682,278,52,66,0,0,52,66);
 // Independent local motion fields for four anatomically separate legs and each free strand.
 const N=512,pad=30,D=N+2*pad,sc=N/768,src=canvas(D,D),ctx=src.getContext('2d');
 // The raised foreleg is a rigid source cutout so it cannot sample neighboring gold tendrils.
 const farLeg=canvas(768,768),lh=farLeg.getContext('2d');
 const limb=[[176,446],[194,440],[220,484],[208,498],[183,522],[166,522],[137,511],[124,511],[131,543],[136,562],[125,574],[107,579],[94,600],[65,626],[46,626],[45,579],[37,571],[42,548],[58,520],[78,492],[105,464],[122,454],[145,456],[167,464]];
 path(lh,limb);lh.clip();lh.drawImage(photo,0,0);
 ctx.drawImage(photo,pad,pad,N,N);ctx.save();ctx.translate(pad,pad);ctx.scale(sc,sc);ctx.globalCompositeOperation='destination-out';
 path(ctx,[[174,454],[177,511],[166,522],[137,511],[124,511],[131,543],[136,562],[125,574],[107,579],[94,600],[65,626],[46,626],[45,579],[37,571],[42,548],[58,520],[78,492],[105,464],[122,454],[145,456],[167,464]]);ctx.fill();ctx.restore();
 const original=ctx.getImageData(0,0,D,D).data;
 const masks=new Float32Array(D*D*10);
 const gate=(x,a,b,w)=>smooth((x-a)/w)*(1-smooth((x-b)/w));
 const distField=(X,Y,pts)=>{
  let best=1e8,prog=0;
  for(let i=0;i<pts.length-1;i++){
   let [x,y]=pts[i],[xx,yy]=pts[i+1],dx=xx-x,dy=yy-y,u=clamp(((X-x)*dx+(Y-y)*dy)/(dx*dx+dy*dy)),dd=(X-x-dx*u)**2+(Y-y-dy*u)**2;
   if(dd<best){best=dd;prog=(i+u)/(pts.length-1)}
  }
  return [Math.sqrt(best),prog];
 }
 const bounds=strands.map(a=>[Math.min(...a.map(p=>p[0]))-43,Math.max(...a.map(p=>p[0]))+43,Math.min(...a.map(p=>p[1]))-43,Math.max(...a.map(p=>p[1]))+43]);
 let row=0;
 function maskRows(){
 const end=Math.min(D,row+24);
 for(let y=row;y<end;y++)for(let x=0;x<D;x++){
  let X=(x-pad)/sc,Y=(y-pad)/sc;
  // Leg masks follow the visible anatomy: raised far foreleg, near foreleg, far hindleg, near hindleg.
  let a=0;
  let b=(1-smooth((Math.abs(X-(246-(Y-480)*.48))-35)/40))*smooth((Y-471)/81)*(1-smooth((Y-770)/23));
  let f=gate(X,267,400,21)*smooth((Y-517)/52)*(1-smooth((Y-704)/23));
  let r=(1-smooth((Math.abs(X-(425+(Y-505)*.74))-(44+19*smooth((Y-618)/85)))/45))*smooth((Y-506)/62)*(1-smooth((Y-770)/25));
  // Protect the raised hoof and nearby glowing drop from other leg movements.
  if(Y<621&&X<155){b*=smooth((X-124)/30);if(X<47)a*=smooth((Y-517)/25)}
  let crown=(1-smooth((Y-132)/68))*gate(X,38,573,50);
  let tail=smooth((X-514)/65)*gate(Y,405,574,45)*(1-r);
  let id=-1,w=0,near=1e9;
  if(Y>248&&Y<535){
   for(let i=0;i<strands.length;i++){
    const [x0,x1,y0,y1]=bounds[i];if(X<x0||X>x1||Y<y0||Y>y1)continue;
    let [dist,p]=distField(X,Y,strands[i]);let radius=p>.82?23:12,ww=(1-smooth((dist-radius)/19))*smooth((p-.09)/.35);
    if(ww>.01&&dist<near){near=dist;id=i;w=ww}
   }
   // Never drag the face, torso or the lower legs under a strand.
   if(X>145&&X<335&&Y>330&&Y<520)w*=.18;
   if(Y>454&&X>50&&X<240)w*=1-.87*smooth((X-50)/25);
   if(X>430&&X<650&&Y>416)w*=1-smooth((Y-415)/30);
  }
  masks.set([a,b,f,r,crown,tail,id,w,X,Y],(y*D+x)*10);
 }
 row=end;if(row<D)schedule(maskRows);else schedule(nextPose);
 }
 const piv=[[192,469],[252,474],[330,510],[430,502]],offsets=[0,.5,.25,.75];
 function make(ph,walking,power){
  const rig=canvas(D,D),r=rig.getContext('2d'),im=r.createImageData(D,D),dst=im.data;
  const moves=offsets.map((o,j)=>{let q=ph+o*TAU,angle=(walking?.125:.007)*sin(q),lift=walking?(j===0?8:25)*Math.max(0,cos(q))-(j===0?38:0)*(1-Math.max(0,cos(q))):0;return [cos(angle),sin(angle),lift]});
  const tailA=.03*sin(ph-.7)*power,tc=cos(tailA),ts=sin(tailA);
  const sw=strands.map((_,j)=>[power*(7+2*(j%3))*sin(ph*.72+j*.73),power*(4+1.5*(j%2))*cos(ph*.67+j*1.13)]);
  for(let i=0;i<D*D;i++){
   let off=i*10,X=masks[off+8],Y=masks[off+9],xx=X,yy=Y,k=i*4;
   if(masks[off]+masks[off+1]+masks[off+2]+masks[off+3]+masks[off+4]+masks[off+5]+masks[off+7]<.00001){dst.set(original.subarray(k,k+4),k);continue}
   for(let j=0;j<4;j++){
    const w=masks[off+j];if(w<.00001)continue;const [px,py]=piv[j],[co,si,lift]=moves[j],dx=X-px,dy=Y-py;
    xx+=w*(dx*co+(dy+lift)*si-dx);yy+=w*(-dx*si+(dy+lift)*co-dy);
   }
   let cr=masks[off+4];xx+=cr*(X-319)*(-.012*sin(ph))*power;yy+=cr*(Y-200)*(-.035*sin(ph))*power;
   let tw=masks[off+5],dx=X-470,dy=Y-463;xx+=tw*(dx*tc+dy*ts-dx);yy+=tw*(-dx*ts+dy*tc-dy);
   let id=masks[off+6],weight=masks[off+7];if(id>=0&&weight>0){xx-=weight*sw[id][0];yy-=weight*sw[id][1]}
   xx=xx*sc+pad;yy=yy*sc+pad;if(xx<0||yy<0||xx>=D-1||yy>=D-1)continue;
   let ix=Math.floor(xx),iy=Math.floor(yy),u=xx-ix,v=yy-iy,ids=[(iy*D+ix)*4,(iy*D+ix+1)*4,((iy+1)*D+ix)*4,((iy+1)*D+ix+1)*4],ws=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],aa=0,rr=0,gg=0,bb=0;
   for(let l=0;l<4;l++){let z=ids[l],aw=ws[l]*original[z+3];aa+=aw;rr+=aw*original[z];gg+=aw*original[z+1];bb+=aw*original[z+2]}
   if(aa>.01){dst[k]=rr/aa;dst[k+1]=gg/aa;dst[k+2]=bb/aa;dst[k+3]=aa}
  }r.putImageData(im,0,0);
  r.save();r.globalCompositeOperation='destination-over';r.translate(pad+178*sc,pad+480*sc);r.scale(sc,sc);r.rotate(walking?-.10-.15*sin(ph):.012*sin(ph));r.drawImage(farLeg,-178,-480);r.restore();return rig
 }
 // Interleave idle, walking and charged poses, 40 cached frames at phone-friendly resolution.
 let job=0;
 function nextPose(){
   if(job<36){const i=Math.floor(job/3);switch(job%3){case 0:idle.push(make(i*TAU/12,false,.8));break;case 1:poses.push(make(i*TAU/16,true,1));break;case 2:charged.push(make(i*TAU/12,false,1.5));break}}
   else poses.push(make((job-24)*TAU/16,true,1));
   job++;if(job<40)schedule(nextPose);
 }
 schedule(maskRows);
}
function glyph(x,y,r,a,rot=0){opacity(a,()=>at(x,y,rot,()=>{glow(0,0,r,'#ffdb77',.65);g.drawImage(sigil,-r*.66,-r*.5,r*1.32,r);}))}
function tip(x,y,r,rot,a){opacity(a,()=>at(x,y,rot,()=>{glow(0,0,r*.9,'#ffc65b',.55);g.drawImage(dropTex,-r*.37,-r*.48,r*.74,r*.96)}))}
function tendril(x,y,tx,ty,phase,a,width=3){
 opacity(a,()=>{let d=tx-x,dy=ty-y,ps=[[x,y],[x+d*.32,y+dy*.08+38*sin(phase)],[x+d*.73,y+dy*.95-34*cos(phase)],[tx,ty]];curve(ps,'#b87c2190',width*3.5);curve(ps,'#ffd574',width*1.6);curve(ps,'#fff3bd',width*.52);tip(tx,ty,width*7,atanFrom(ps[2],ps[3])-PI/2,.9)})
}
function atanFrom(a,b){return Math.atan2(b[1]-a[1],b[0]-a[0])}
function pose(ph,walking,power,glint){
 const arr=walking?poses:power>.28?charged:idle,count=walking?16:12,idx=Math.floor(((ph%TAU+TAU)%TAU)/TAU*count)%count,sz=768*572/512,pad=768*30/512;
 const frame=arr[idx]||arr[idx%Math.max(1,arr.length)]||idle[0];if(frame)g.drawImage(frame,-pad,-pad,sz,sz);else g.drawImage(photo,0,0,768,768);
 const a=.24+.17*sin(ph*2)+.5*glint;
 // Markings and tips brighten in place; the painted flower glyph itself stays intact.
 glow(341,84,52,'#ffe099',a);glow(204,403,32,'#ffda72',a*.72);glow(451,542,17,'#ffdb9c',a*.52);
 for(let j=0;j<tips.length;j++){let [x,y]=tips[j],amp=walking?1:power>.28?1.5:.8;let dx=amp*(7+2*(j%3))*sin(ph*.72+j*.73),dy=amp*(4+1.5*(j%2))*cos(ph*.67+j*1.13);glow(x+dx,y+dy,16,'#ffd670',.15+.13*sin(ph+j)+.48*glint);}
 glow(...extraTip,18,'#ffdb72',a*.65);opacity(a*.8,()=>{star(341,83,10+9*glint,'#fff7cf');star(204,403,6+5*glint,'#fff4ce')});
}
function motes(x,y,r,dt,a,count=15){opacity(a,()=>{for(let i=0;i<count;i++){let q=i*2.399,rr=r*(.25+.75*((i*.618)%1)),xx=x+cos(q)*rr,yy=y+sin(q)*rr*.73;if(i%4===0)glyph(xx,yy,10+i%4,.65,q);else tip(xx,yy,9+i%4,q,.83)}})}
function halo(x,y,r,a,ph,full=false){opacity(a,()=>{
 ellipse(x,y,r,r*.86,'#f8d98929');ellipse(x,y,r,r*.86,'#ffe7a68c',true,2.5);
 for(let i=0;i<(full?9:6);i++){let q=i*TAU/(full?9:6)+ph,xx=x+cos(q)*r*.94,yy=y+sin(q)*r*.80;
  let p=q-.24;tendril(x+cos(p)*r*.89,y+sin(p)*r*.76,xx,yy,ph+i,.8,2.2);
  if(i%3===0)glyph(xx,yy,20,.86,q)
 }
})}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()));
 return index<0?0:index;
}
function clock(n,ms){const first=1.46;return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440}
if(window.scanbornMoves)window.scanbornMoves.tidalume=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source);if(!p?.width||!photo||!p.visible)return false;
 const unit=p.width*zoom/900/scale,n=moveIndex(title)+1,t=clock(n,780*progress);
 g=ctx;g.save();
 try{g.scale(dx<0?-unit:unit,unit);const X=Math.abs(dx)/unit,Y=dy/unit; if(n===1||n===2||n===4){p.flightStamp=performance.now();p.canvas.style.visibility="hidden";render(n,t,(performance.now()-p.start)/1000,X,Y,false,0,0,true)} render(n,t,(performance.now()-p.start)/1000,X,Y,true,0,0,true)}
 finally{g.restore()}
 return true;
}
function render(n,t,T,X,Y,overlay,tx=212,ty=350,travelling=false){
 const attack=n>=1&&n<=7,walk=false,hit=n===8||n===10,guard=n>=9&&n<=11,win=n===12,lose=n===13;
 const ph=T*TAU/3.7,charge=attack?pulse(t,.06,.61,.98,1.46):0,impact=attack?exp(-((t-1.46)**2)/.016):0;
 const shield=guard?pulse(t,.06,.55,2.14,2.67):0,recoil=hit?pulse(t,.82,.93,1.15,1.69)*(n===10?.28:1):0,victory=win?pulse(t,.27,1.1,3.10,3.82):0,defeat=lose?ease(t,.45,2.8):0;

 const step=attack&&travelling?Math.max(0,X-180)*(n===2?1:n===1?.69:n===4?.46:0)*pulse(t,.45,1.44,1.55,2.24):0;
 const travel=walk?400*clamp(T/5.8):step,moving=walk?T<5.8:step>4&&impact<.88;
 const gait=t*TAU*2.0;
 const launch=ease(t,.73,1.46),fade=pulse(t,.49,.75,1.75,2.42);
 let bx=X-travel+22*recoil,by=Y*(travelling?1-clamp(step/Math.max(1,X-180)):1)+(moving?2.5*cos(gait*2):2*sin(ph))*(1-defeat)+18*defeat+9*shield-12*victory-(n===2?30*sin(PI*ease(t,.45,1.46)):0);
 let angle=.008*sin(ph)+.04*charge+.10*recoil-.11*impact+.13*defeat-.05*victory;
 let sz=768*(attack?.58:.61);
 g.lineCap='round';g.lineJoin='round';
 if(!overlay){
 if(victory>0||n===6||n===7)glow(bx,by,225,'#ffe196',Math.max(victory,pulse(t,.28,.83,2.0,2.63))*.22);
 at(bx,by,angle,()=>{opacity(1-.28*defeat,()=>{g.save();g.translate(-sz/2,-sz/2);g.scale(sz/768,sz/768);pose(moving?gait:ph,moving,charge+impact+victory,charge+impact+shield+victory*.6);g.restore()})});
 if(n===6){let a=pulse(t,.28,.85,2.04,2.68);    for(let i=0;i<8;i++){let u=(t*.48+i*.172)%1,ang=i*2.4+t*.8,x=bx+cos(ang)*135,y=by+147-305*u;tendril(bx+cos(ang-.5)*100,by+40,x,y,ph+i,a*.63,2.4);if(i%3===0)glyph(x,y,22,a*.86)}
    glyph(bx,by-114,68,a*.8);}
 if(n===7){let a=pulse(t,.30,.84,2.07,2.68);glyph(bx,by-115,76,a*.68);halo(bx,by,184,a*.60,ph,true)}
 if(guard&&shield>0){
  // Gold strands arc across the body from the jellyfish crown; the original glyph anchors the shield.
  let s=shield;for(let i=0;i<6;i++){let q=(i-2.5)/2.5,x=bx-160+14*cos(q*PI),y=by+q*158;tendril(bx+q*65,by-145,x,y,ph+i,s*.86,2.9)}
  glyph(bx-148,by-8,64,s*.84);
  if(n===11){halo(bx,by,226,s*.87,ph,true);glyph(bx,by-133,72,s*.70)}
 }
 if(hit){let dt=(t-.85)/.58;if(dt>=0&&dt<=1)motes(bx-108,by-32,25+68*dt,dt,1-dt,12)}
 if(victory>0){glyph(bx,by-127,65,victory*.75);for(let i=0;i<10;i++){let q=(T*.41+i*.14)%1;tip(bx+cos(i*2.4+T)*188,by+145-q*320,13,victory*(1-q)*.5,victory*(1-q));}}
 if(defeat>0){opacity(defeat*.4,()=>{for(let i=0;i<5;i++){let q=(T*.24+i*.2)%1;tip(bx+sin(i*2.4)*94,by-122-q*86,12,0,1-q)}})}
 return;
 }
 const mx=bx-118,my=by-127;
 if(attack){
  if(n===1){let q=launch;for(let i=0;i<4;i++){let p=clamp(q-i*.08),x=bx-12+(tx-bx+12)*p,y=by+57-28*sin(p*PI)+i*9;tendril(bx-12,by+57,x,y,ph+i,fade*.77,2.7)}glyph(tx,ty,44,impact)}
  else if(n===2){let a=impact;for(let i=0;i<5;i++){let x=tx+(i-2)*19,y=ty+sin(i)*37;tendril(bx-44,by-117,x,y,ph+i,a*.85,3.1)}glyph(tx,ty,62,a)}
  else if(n===3){let x=mx+(tx-mx)*launch,y=my+(ty-my)*launch;tip(x,y,59,-PI/2,fade);glyph(x,y,41,fade*.9);for(let i=0;i<5;i++)tip(x+28+i*12,y+8*sin(i+T*4),13,-PI/2,fade*.6)}
  else if(n===4){for(let i=0;i<4;i++){let p=clamp(launch-i*.05),x=mx+(tx-mx)*p,y=my+(ty-my)*p+(i-1.5)*14;tendril(mx,my,x,y,ph+i,fade*.9,3.1)}glyph(tx,ty,73,impact)}
  else if(n===5){let a=fade;for(let i=0;i<3;i++){let p=clamp(launch-i*.16),x=mx+(tx-mx)*p,y=my+(ty-my)*p;glyph(x,y,46+p*14,a*(.9-i*.2),ph*.25+i*.12);tendril(x+32,y,x-15,y+5*sin(T*3+i),ph+i,a*.65,2.4)}}
  else if(n===6){let a=pulse(t,.28,.85,2.04,2.68);
let x=mx+(tx-mx)*launch,y=my+(ty-my)*launch;tip(x,y,38,-PI/2,fade);glyph(tx,ty,43,impact)}
  else if(n===7){let a=pulse(t,.30,.84,2.07,2.68),x=mx+(tx-mx)*launch,y=my+(ty-my)*launch;
    glyph(x,y,78+24*launch,fade,.20*sin(ph));for(let i=0;i<5;i++)tendril(mx,my,x+12*sin(i),y+(i-2)*12,ph+i,fade*.72,3.5);
    // Drain: return golden light to the crown marking, followed by a luminous healing aura.
    let p=ease(t,1.46,2.28);if(p>0){let a=ease(t,1.46,1.66)*(1-ease(t,2.35,2.72));for(let i=0;i<6;i++){let q=clamp(p-i*.07);tip(tx+(mx-tx)*q,ty+(my-ty)*q+15*sin(q*PI+i),20,.8,a)}}
    }
  let dt=(t-1.46)/.62;if(dt>=0&&dt<=1){motes(tx,ty,32+94*dt,dt,1-dt,n===7?20:13)}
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
   }catch(err){detach(p);console.warn('Tidalume static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Tidalume"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Tidalume animation unavailable',e)}}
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


