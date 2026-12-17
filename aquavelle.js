// Aquavelle — approved independent fins, water effects and support animations.
;(()=>{
'use strict'
let g;
const PI=Math.PI,TAU=PI*2,{sin,cos,sqrt,exp}=Math,zoom=1.32;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const schedule=cb=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>{try{cb()}catch(e){console.warn('Aquavelle pose fallback',e)}},{timeout:500}):setTimeout(()=>{try{cb()}catch(e){console.warn('Aquavelle pose fallback',e)}},45);
const names=['Idle','Bubble Tail','Surge Slam','Foam Bolt','Rift Breaker','Dolphin Echo','Aqua Renewal','Foam Fortress','Hit','Guard','Guarded Hit','Shield','Victory','Defeat'];
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e);
function at(x,y,r,fn,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function ellipse(x,y,rx,ry,col,stroke=false,w=2){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(stroke){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
function curve(ps,col,w){g.beginPath();g.moveTo(...ps[0]);g.bezierCurveTo(...ps[1],...ps[2],...ps[3]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function glow(x,y,r,col,a=1){opacity(a,()=>{let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r)})}
function star(x,y,r,col){g.beginPath();for(let i=0;i<8;i++){let a=i*PI/4,q=i%2?r*.25:r;let xx=x+cos(a)*q,yy=y+sin(a)*q;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.closePath();g.fillStyle=col;g.fill()}
function bubble(x,y,r,a=1,pearl=false){opacity(a,()=>{let d=g.createRadialGradient(x-r*.3,y-r*.35,0,x,y,r);d.addColorStop(0,pearl?'#ffffff':'#eafcff4b');d.addColorStop(.48,pearl?'#c2b3f8bc':'#77e9f33a');d.addColorStop(.83,pearl?'#67d6f496':'#32a9e052');d.addColorStop(1,'#a7efffa8');ellipse(x,y,r,r,d);ellipse(x,y,r,r,'#d8fcffbb',true,1.8);g.beginPath();g.arc(x,y,r*.73,3.65,4.87);g.strokeStyle='#ffffffd0';g.lineWidth=Math.max(1.5,r*.1);g.stroke();ellipse(x-r*.28,y-r*.35,Math.max(1,r*.13),Math.max(1,r*.10),'#ffffffba')})}
function spray(x,y,r,dt,a,num=15){opacity(a,()=>{for(let i=0;i<num;i++){let q=i*2.399,rr=r*(.25+.75*((i*.618)%1)),xx=x+cos(q)*rr,yy=y+sin(q)*rr*.76;bubble(xx,yy,2.6+i%4,a);if(i%5===0)star(xx,yy,5,'#ecfcff')}})}
let photo,poses=[],strong=[];
function prepare(img){
 photo=img;
 const N=560,pad=28,D=N+2*pad,sc=N/768,src=canvas(D,D),ctx=src.getContext('2d');
 ctx.drawImage(photo,pad,pad,N,N);let original=ctx.getImageData(0,0,D,D).data;
 const masks=new Float32Array(D*D*6);
 const gate=(x,a,b,w)=>smooth((x-a)/w)*(1-smooth((x-b)/w));
 for(let y=0;y<D;y++)for(let x=0;x<D;x++){
  let X=(x-pad)/sc,Y=(y-pad)/sc;
  // Mantle fins pivot at shoulders. Keep eyes, face, chest gem, and gold shell intact.
  let l=(1-smooth((X-125)/85))*gate(Y,266,410,30);
  let r=smooth((X-340)/140)*gate(Y,152,397,55);
  // Lower ribbon/tail rotates about the body-tail joint, upper water streamers about their crown roots.
  let tail=smooth((Y-434)/98)*smooth((X-183)/125);
  let crown=(1-smooth((Y-105)/70))*smooth((X-210)/70);
  masks.set([l,r,tail,crown,X,Y],(y*D+x)*6);
 }
 const piv=[[172,328],[349,306],[333,435],[301,139]];
 function make(ph,power){
  let rig=canvas(D,D),r=rig.getContext('2d'),im=r.createImageData(D,D),dst=im.data;
  let angles=[-.067*sin(ph)*power,.060*sin(ph+.2)*power,.042*sin(ph-.85)*power,.045*sin(ph-1.3)*power],cs=angles.map(cos),ss=angles.map(sin);
  for(let i=0;i<D*D;i++){let off=i*6,X=masks[off+4],Y=masks[off+5],xx=X,yy=Y,k=i*4;
   if(masks[off]+masks[off+1]+masks[off+2]+masks[off+3]<.00001){dst.set(original.subarray(k,k+4),k);continue}
   for(let j=0;j<4;j++){let w=masks[off+j];if(w<.00001)continue;let [px,py]=piv[j],dx=X-px,dy=Y-py;xx+=w*(dx*cs[j]+dy*ss[j]-dx);yy+=w*(-dx*ss[j]+dy*cs[j]-dy)}
   xx=xx*sc+pad;yy=yy*sc+pad;if(xx<0||yy<0||xx>=D-1||yy>=D-1)continue;
   let ix=Math.floor(xx),iy=Math.floor(yy),u=xx-ix,v=yy-iy,ids=[(iy*D+ix)*4,(iy*D+ix+1)*4,((iy+1)*D+ix)*4,((iy+1)*D+ix+1)*4],ws=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],aa=0,rr=0,gg=0,bb=0;
   for(let l=0;l<4;l++){let m=ids[l],aw=ws[l]*original[m+3];aa+=aw;rr+=aw*original[m];gg+=aw*original[m+1];bb+=aw*original[m+2]}
   if(aa>.01){dst[k]=rr/aa;dst[k+1]=gg/aa;dst[k+2]=bb/aa;dst[k+3]=aa}
  }r.putImageData(im,0,0);return rig
 }
 // Schedule one pose at a time; idle + strong pose groups interleave.
 let job=0;
 function next(){
   const i=Math.floor(job/2);
   if(job%2)strong.push(make(i*TAU/16,1.6));else poses.push(make(i*TAU/16,1));
   job++;if(job<32)schedule(next);
 }
 schedule(next);
}
function swim(ph,power,glint){
 const arr=power>.25?strong:poses,idx=Math.floor(((ph%TAU+TAU)%TAU)/TAU*16)%16,sz=768*616/560,pad=768*28/560;
 const frame=arr[idx]||poses[idx]||poses[0];if(frame)g.drawImage(frame,-pad,-pad,sz,sz);else g.drawImage(photo,0,0,768,768);
 glow(198,190,38,'#b9c9ff',.20+.15*sin(ph*2)+.55*glint);
 opacity(.30+.16*sin(ph*2)+.45*glint,()=>star(195,184,8+8*glint,'#f8fcff'));
}
function wave(x,y,r,rot,a){opacity(a,()=>at(x,y,rot,()=>{
 let ps=[[-r*.68,r*.36],[-r*.94,-r*.65],[r*.50,-r*.68],[r*.62,r*.30]];
 curve(ps,'#125ae6a6',r*.24);curve(ps,'#69e5fbb0',r*.16);curve(ps,'#f0fbff',Math.max(1,r*.04));curve([[r*.60,r*.3],[r*.72,r*.47],[r*.86,r*.48],[r*.90,r*.4]],'#ffdfa2c0',2.8);
 for(let j=0;j<5;j++)bubble(-r*.58+j*r*.25,-r*.44+sin(j)*r*.09,3+j%2,.75)
}))}
function pearlShell(x,y,r,a,full=false){opacity(a,()=>{
 let d=g.createRadialGradient(x-r*.25,y-r*.42,10,x,y,r);d.addColorStop(0,'#e9faff0b');d.addColorStop(.78,'#5dd8f226');d.addColorStop(1,'#8ec8ff55');
 ellipse(x,y,r,r*.88,d);ellipse(x,y,r,r*.88,'#d2faffbe',true,3);ellipse(x,y,r*.95,r*.83,'#a1dff291',true,1.6);
 for(let j=0;j<(full?12:7);j++){let q=j*TAU/(full?12:7),xx=x+cos(q)*r*.91,yy=y+sin(q)*r*.81;bubble(xx,yy,6+j%3,a,true);if(j%3===0)star(xx,yy,9,'#ffe4ab')}
 g.beginPath();g.ellipse(x,y,r*.89,r*.77,0,3.75,5.5);g.strokeStyle='#fff0cba0';g.lineWidth=3;g.stroke();
})}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()));
 return index<0?0:index;
}
function clock(n,ms){const first=1.46;return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440}
if(window.scanbornMoves)window.scanbornMoves.aquavelle=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source);if(!p?.width||!photo||!p.visible)return false;
 const unit=p.width*zoom/900/scale,n=moveIndex(title)+1,t=clock(n,780*progress);
 g=ctx;g.save();
 try{g.scale(dx<0?-unit:unit,unit);const X=Math.abs(dx)/unit,Y=dy/unit; if(n===1||n===2||n===4){p.flightStamp=performance.now();p.canvas.style.visibility="hidden";render(n,t,(performance.now()-p.start)/1000,X,Y,false,0,0,true)} render(n,t,(performance.now()-p.start)/1000,X,Y,true,0,0,true)}
 finally{g.restore()}
 return true;
}
function render(n,t,T,X,Y,overlay,tx=212,ty=345,travelling=false){
 const attack=n>=1&&n<=7,hit=n===8||n===10,guard=n>=9&&n<=11,win=n===12,lose=n===13;
 const ph=T*TAU/3.6,charge=attack?pulse(t,.06,.62,.95,1.49):0,impact=attack?exp(-((t-1.46)**2)/.016):0;
 const shield=guard?pulse(t,.08,.55,2.15,2.67):0,recoil=hit?pulse(t,.82,.94,1.15,1.65)*(n===10?.3:1):0,victory=win?pulse(t,.2,1.1,3.0,3.8):0,defeat=lose?ease(t,.48,2.8):0;

 const travel=pulse(t,.58,1.44,1.60,2.22);
 const stride=travelling&&attack?Math.max(0,X-180)*(n===2?1:n===1?.67:n===4?.37:0)*travel:0;
 const launch=ease(t,.73,1.46),fade=pulse(t,.5,.75,1.75,2.40);
 let bx=X-stride+23*recoil,by=Y*(travelling?1-clamp(stride/Math.max(1,X-180)):1)+8*sin(ph)*(1-defeat)-18*victory+29*defeat-9*charge-(n===2?48*sin(PI*ease(t,.45,1.46)):0);
 let angle=.025*sin(ph)+.07*charge+.12*recoil-.13*impact+(n===1?.22*impact:0)-.07*victory+.19*defeat;
 let sz=768*(attack?.58:.63);
 g.lineCap='round';g.lineJoin='round';
 if(!overlay){
 if(victory>0)glow(bx,by,235,'#77d7f7',victory*.27);
 if(n===0){for(let i=0;i<8;i++){let q=((T*.31+i*.173)%1);let x=bx+sin(i*2.1+q*3)*170,y=by+194-q*210;bubble(x,y,3+i%4,(1-smooth((q-.72)/.28))*.48)}}
 if(n===6||n===7){const a=pulse(t,.25,.8,2.0,2.65);glow(bx,by,230,n===6?'#94f7e2':'#81c9ff',a*.25);if(n===7)pearlShell(bx,by,239,a,true)}
 at(bx,by,angle,()=>{opacity(1-.3*defeat,()=>{g.save();g.translate(-sz/2,-sz/2);g.scale(sz/768,sz/768);swim(ph*(attack?1.35:1),charge+impact+victory,charge+impact+victory*.5);g.restore()})});
  if(n===6){let a=pulse(t,.35,.8,2.05,2.65);opacity(a,()=>{for(let i=0;i<11;i++){let u=(t*.55+i*.137)%1,q=i*2.399+t*2;let x=bx+cos(q)*(110+55*u),y=by+160-320*u;bubble(x,y,8+4*(1-u),.8,true);if(i%3===0)star(x,y,8,'#f8ffda')}wave(bx,by+125,130,0,.55)})}
  else if(n===7){let a=pulse(t,.27,.85,2.05,2.65);for(let i=0;i<9;i++){let q=i*TAU/9+t*.9;bubble(bx+cos(q)*216,by+sin(q)*190,9+i%3,a,true)}}
 if(shield>0){if(n===11)pearlShell(bx,by,237,shield,true);else opacity(shield,()=>{at(bx-151,by,-.13,()=>{let d=g.createLinearGradient(-80,0,35,0);d.addColorStop(0,'#88eaff27');d.addColorStop(1,'#c7f6ff80');g.beginPath();g.moveTo(-22,-135);g.bezierCurveTo(-125,-58,-125,63,-28,141);g.bezierCurveTo(12,65,13,-58,-22,-135);g.fillStyle=d;g.fill();g.strokeStyle='#c5faffc0';g.lineWidth=3;g.stroke();for(let j=0;j<4;j++)bubble(-66,-86+j*57,9,.9,true)})})}
 if(hit){let dt=(t-.85)/.62;if(dt>=0&&dt<=1)spray(bx-120,by-38,24+70*dt,dt,1-dt,12)}
 if(victory>0){for(let i=0;i<12;i++){let q=((T*.37+i*.13)%1),a=i*2.4+T*.7;bubble(bx+cos(a)*200,by+160-320*q,5+i%4,victory*(1-q),i%3===0);if(i%4===0)star(bx+cos(a)*184,by+sin(a)*165,9,'#fff0c5')}}
 if(defeat>0){for(let j=0;j<7;j++){let q=(T*.3+j*.17)%1;bubble(bx+sin(j*2.6)*110,by-140-q*80,4+j%2,defeat*(1-q)*.55)}}
 return;
 }
 const muzzle=bx-155,my=by-65;
 if(attack){
  if(n===1){
   // Tail flick releases the bubble wake from the trailing fin, follows through past face.
   for(let i=0;i<9;i++){let p=clamp(launch-i*.035),x=bx+95+(tx-bx-95)*p,y=by+100*(1-p)-75*sin(p*PI)+(i-4)*5; bubble(x,y,8+i%3+7*p,fade*.8)}
   wave(tx,ty+22,64,.9,impact);
  } else if(n===2){wave(tx,ty+35,95,.35,impact);let dt=(t-1.46)/.58;if(dt>=0&&dt<=1)spray(tx,ty,30+110*dt,dt,1-dt,20)}
  else if(n===3){let px=muzzle+(tx-muzzle)*launch,py=my+(ty-my)*launch;opacity(fade,()=>{glow(px,py,82,'#64c5ff',.65);bubble(px,py,35,.95,true);for(let j=0;j<7;j++)bubble(px+23+j*10,py+12*sin(j+T*6),4+j%4,.8)})}
  else if(n===4){let px=muzzle+(tx-muzzle)*launch,py=my+(ty-my)*launch;wave(px,py,92,-.8,fade);wave(px+28,py+10,69,-.68,fade*.83);wave(tx,ty+17,86,.4,impact)}
  else if(n===5){for(let j=0;j<4;j++){let p=clamp(launch-j*.16),x=muzzle+(tx-muzzle)*p,y=my+(ty-my)*p;opacity(fade*(1-j*.14)*p,()=>at(x,y,-.1,()=>{ellipse(0,0,19+p*21,44+p*34,'#9ff1ffb3',true,4-j*.4);ellipse(0,0,11+p*20,36+p*33,'#e1faff98',true,1.3)}))}}
  // These support attacks also land a hit; the self effect remains visually dominant.
  if(n===6||n===7){
    let px=muzzle+(tx-muzzle)*launch,py=my+(ty-my)*launch;
    if(n===6){opacity(fade,()=>{bubble(px,py,20,.9,true);for(let i=0;i<4;i++)bubble(px+20+i*8,py+sin(i+T)*9,4,.7)})}
    else wave(px,py,50,-.4,fade*.85);
  }
  if(attack){let dt=(t-1.46)/.6;if(dt>=0&&dt<=1){opacity(1-dt,()=>ellipse(tx,ty,15+92*dt,16+69*dt,'#b3f0f7c9',true,3));spray(tx,ty,25+94*dt,dt,1-dt)}}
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
   }catch(err){detach(p);console.warn('Aquavelle static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Aquavelle"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Aquavelle animation unavailable',e)}}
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


