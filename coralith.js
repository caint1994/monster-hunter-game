// Coralith — approved V2 coral tube bubbles and coral-textured attacks.
;(()=>{
'use strict'
let g;
const PI=Math.PI,TAU=PI*2,{sin,cos,sqrt,exp}=Math,zoom=1.32;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const names=['Idle','Fin Jab','Surge Slam','Brine Shot','Rift Breaker','Coral Shear','Coral Bastion','Reef Lancer','Hit','Guard','Guarded Hit','Shield','Victory','Defeat'];
const violet='#3ddcd3', pale='#e5fff5', purple='#17869b', lilac='#73f1df', dark='#0a3e43';
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e);
function at(x,y,r,fn,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);fn();g.restore()}
function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function glow(x,y,r,col,a=1){if(r<=0)return;opacity(a,()=>{let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r)})}
function ellipse(x,y,rx,ry,col,stroke=false,w=2){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);if(stroke){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
function curve(pts,col,w){g.beginPath();g.moveTo(...pts[0]);g.bezierCurveTo(...pts[1],...pts[2],...pts[3]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function star(x,y,r,col){g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.24,y-r*.24);g.lineTo(x+r,y);g.lineTo(x+r*.24,y+r*.24);g.lineTo(x,y+r);g.lineTo(x-r*.24,y+r*.24);g.lineTo(x-r,y);g.lineTo(x-r*.24,y-r*.24);g.closePath();g.fillStyle=col;g.fill()}
function ribbon(x,y,r,rot,alpha){opacity(alpha,()=>at(x,y,rot,()=>{let ps=[[-r,0],[-r*.46,-r*.8],[r*.59,r*.82],[r,0]];curve(ps,'#32bbaa7a',r*.36);curve(ps,'#a5fff0b9',r*.19);curve(ps,pale,2.5);for(let k=0;k<6;k++) star(-r+2*r*k/5,9*sin(k*1.8),3,lilac)}))}
function particles(x,y,r,t,a,n=24){opacity(a,()=>{for(let k=0;k<n;k++){let ang=k*2.4+t*.7,dist=r*(.22+.78*((k*.618)%1));let xx=x+cos(ang)*dist,yy=y+sin(ang)*dist*.72;glow(xx,yy,11,violet,.45);star(xx,yy,2.4+(k%4),k%2?lilac:pale)}})}
function shock(x,y,t,col=violet){if(t<0||t>1)return;opacity((1-t)**1.4,()=>{glow(x,y,145*(.4+t),col,.7);ellipse(x,y,24+100*t,20+90*t,col,true,5*(1-t)+1);star(x,y,50*(1-t),pale);for(let k=0;k<12;k++){let a=k*TAU/12;star(x+cos(a)*105*t,y+sin(a)*100*t,7*(1-t)+2,pale)}})}
let photo,body,left,right,coralParts=[];
function mask(points,h){h.beginPath();points.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.closePath()}
function cutArm(points){let c=canvas(768,768),h=c.getContext('2d');mask(points,h);h.clip();h.drawImage(photo,0,0);return c}
function prepare(img){
 photo=img;
 body=canvas(768,768);let h=body.getContext('2d');h.drawImage(photo,0,0);
 // Movable forearms end at the tan arm joints; coral crown and legs never bend.
 const L=[[0,386],[127,389],[148,412],[197,424],[214,446],[239,454],[254,477],[255,505],[234,528],[191,535],[165,537],[151,545],[141,552],[134,571],[114,581],[0,581]];
 const R=[[514,375],[536,350],[567,328],[622,330],[686,320],[713,347],[712,393],[749,396],[768,422],[768,566],[586,568],[550,540],[539,520],[522,499],[510,480],[504,458],[506,429],[514,399]];
 left=cutArm(L);right=cutArm(R);
 // Use actual isolated sections of Coralith's artwork as the effect textures.
 const defs=[
  {box:[302,0,146,154],base:[79,153],poly:[[302,8],[447,0],[447,72],[426,83],[408,125],[404,153],[351,153],[345,107],[302,61]]},
  {box:[524,53,176,179],base:[76,178],poly:[[580,55],[639,53],[641,110],[700,105],[700,155],[653,184],[625,232],[553,232],[553,183],[524,146],[557,120],[577,142]]},
  {box:[637,319,84,97],base:[39,96],poly:[[655,321],[703,319],[721,349],[708,381],[692,416],[647,406],[637,362]]},
  {box:[87,389,60,70],base:[33,69],poly:[[87,401],[125,389],[147,400],[147,439],[133,459],[87,459]]}
 ];
 for(const d of defs){let layer=cutArm(d.poly),[x,y,w,h]=d.box,part=canvas(w,h);part.getContext('2d').drawImage(layer,x,y,w,h,0,0,w,h);coralParts.push({img:part,base:d.base})}
 h.globalCompositeOperation='destination-out';for(const part of [L,R]){mask(part,h);h.fill()}
}
function bubble(x,y,r,a=1){
 opacity(a,()=>{let d=g.createRadialGradient(x-r*.28,y-r*.3,0,x,y,r);
 d.addColorStop(0,'#cafff52d');d.addColorStop(.68,'#56cee32b');d.addColorStop(1,'#93f5ff8c');
 ellipse(x,y,r,r,d);ellipse(x,y,r,r,'#bdfbffbd',true,1.6);
 g.beginPath();g.arc(x,y,r*.68,3.68,4.77);g.strokeStyle='#ffffffc9';g.lineWidth=1.9;g.stroke();
 ellipse(x-r*.29,y-r*.29,Math.max(1,r*.18),Math.max(1,r*.11),'#ffffffb0');
 })
}
function vents(holes,phase){
 for(let i=0;i<holes.length;i++){let [x,y,r]=holes[i];for(let j=0;j<2;j++){
 let u=((phase/TAU*2+i*.337+j*.51)%1+1)%1;
 let drift=(sin(u*5+i*1.8)-sin(i*1.8))*10*u;
 bubble(x+drift,y-3-u*(68+12*(i%3)),r*(.48+.45*u),Math.min(1,u*10)*(1-smooth((u-.72)/.28))*.91);
 }}
}
function fists(phase,leftHit,rightHit,shield,recoil,defeat,win,idle=false){
 g.drawImage(body,0,0);
 let a=.03*sin(phase)+.23*leftHit+.30*shield+.11*defeat-.06*win;
 let b=-.03*cos(phase)-.31*rightHit-.25*shield-.09*defeat-.21*win;
 // Render rigid fists at the wrist/arm pivot; shell-like joint stays under the rotating edge.
 at(230,487,0,()=>{ellipse(0,0,19,23,'#443032');ellipse(0,-2,16,20,'#c4a27f')});
 at(505,430,0,()=>{ellipse(0,0,19,23,'#443032');ellipse(1,-2,16,20,'#c4a27f')});
 at(230,487,a,()=>{g.drawImage(left,-230,-487);if(idle)at(-230,-487,0,()=>vents([[69,430,9],[111,410,8],[127,461,8],[25,494,8],[79,523,7]],phase))});
 at(505,430,b,()=>{g.drawImage(right,-505,-430);if(idle)at(-505,-430,0,()=>vents([[680,351,12],[575,396,11],[722,416,9],[657,440,10]],phase+.41))});
 glow(179,339,9,'#51e7d4',.25+.14*cos(phase*2));
}
function coralSpike(x,y,h,w,rot,a){opacity(a,()=>at(x,y,rot,()=>{
 g.beginPath();g.moveTo(-w,0);
 g.quadraticCurveTo(-w*.73,-h*.35,-w*.61,-h*.43);
 g.quadraticCurveTo(-w*1.30,-h*.62,-w*.98,-h*.72);
 g.quadraticCurveTo(-w*.67,-h*.72,-w*.31,-h*.52);
 g.quadraticCurveTo(-w*.14,-h*.90,0,-h);
 g.quadraticCurveTo(w*.25,-h*.96,w*.27,-h*.58);
 g.quadraticCurveTo(w*.98,-h*.81,w*1.05,-h*.64);
 g.quadraticCurveTo(w*.90,-h*.50,w*.5,-h*.38);
 g.quadraticCurveTo(w*.73,-h*.2,w,0);g.closePath();
 g.fillStyle='#de568c';g.fill();g.strokeStyle='#723153';g.lineWidth=2.5;g.stroke();
 curve([[-w*.45,-h*.08],[-w*.27,-h*.4],[-w*.18,-h*.70],[0,-h*.91]],'#ffabc9',4)
}) )}
function coralBranch(x,y,h,rot,a,variant=0,wide=1){
 if(h<1||a<=0)return;let part=coralParts[variant%coralParts.length],scale=h/part.img.height;
 opacity(a,()=>at(x,y,rot,()=>g.drawImage(part.img,-part.base[0]*scale*wide,-part.base[1]*scale,part.img.width*scale*wide,part.img.height*scale)));
}
function coralCluster(x,y,h,t,a,count=5){
 for(let i=0;i<count;i++){let u=i-(count-1)/2;
  coralBranch(x+u*h*.21,y+Math.abs(u)*3,h*(.66+.34*(1-Math.abs(u)/Math.max(1,count/2))),u*.14,a,i%2,.86);
 }
}
function coralFragments(x,y,z,t,a,count=8){
 for(let i=0;i<count;i++){let angle=i*2.399,rr=(22+z*110)*(.53+.47*((i*.618)%1)),xx=x+cos(angle)*rr,yy=y+sin(angle)*rr*.78;
  coralBranch(xx,yy,12+9*(i%3),angle+z*1.7,a,2+i%2,.9);
  if(i%2===0)bubble(xx+4,yy-8,5+i%3,a*.65)
 }
}
function moveIndex(title){
 const index=names.slice(1,8).findIndex(name=>String(title).toLowerCase().includes(name.toLowerCase()));
 return index<0?0:index;
}
function clock(n,ms){const first=1.47;return ms<=340?first*ms/340:first+(ms-340)*(2.8-first)/440}
if(window.scanbornMoves)window.scanbornMoves.coralith=function(ctx,title,progress,dx,dy,source,scale){
 const p=players.get(source);if(!p?.width||!photo||!p.visible)return false;
 const unit=p.width*zoom/900/scale,n=moveIndex(title)+1,t=clock(n,780*progress);
 g=ctx;g.save();
 try{g.scale(dx<0?-unit:unit,unit);const X=Math.abs(dx)/unit,Y=dy/unit; if(n!==3&&n!==7){p.flightStamp=performance.now();p.canvas.style.visibility="hidden";render(n,t,(performance.now()-p.start)/1000,X,Y,false,0,0,true)} render(n,t,(performance.now()-p.start)/1000,X,Y,true,0,0,true)}
 finally{g.restore()}
 return true;
}
function render(n,t,T,X,Y,overlay,tx=205,ty=395,travelling=false){
 const attack=n>=1&&n<=7, hit=n===8||n===10, guard=n>=9&&n<=11, win=n===12, lose=n===13,
    ph=T*TAU/4, ch=attack?pulse(t,.04,.63,1.0,1.54):0,
    shield=guard?pulse(t,.08,.52,2.15,2.65):0,
    recoil=hit?pulse(t,.85,.94,1.14,1.68)*(n===10?.32:1):0,
    victory=win?pulse(t,.3,1.2,3.0,3.8):0, defeat=lose?ease(t,.45,2.8):0;
 const launch=ease(t,.73,1.44), fade=attack?pulse(t,.5,.74,1.75,2.48):0, imp=attack?exp(-((t-1.47)**2)/.016):0;
 g.lineCap='round';g.lineJoin='round'; let strike=n===1||n===2||n===4||n===5||n===6;let stride=strike?(n===5?235:260)*pulse(t,.50,1.39,1.55,2.23):0;
 if(attack){if(travelling){stride*=Math.max(0,X-200)/(n===5?235:260)}else stride=0;}
 let leftHit=strike&&n!==4?pulse(t,.61,1.41,1.58,2.24):0,rightHit=strike&&n!==1?pulse(t,.76,1.40,1.59,2.29):0;
 let bodyX=X+28*recoil+11*ch-stride,bodyY=Y*(travelling?1-clamp(stride/Math.max(1,X-200)):1)+2*sin(ph)*(1-defeat)-15*victory+7*defeat+10*shield-(n===2?58*sin(PI*ease(t,.5,1.48)):0);
 let angle=.008*sin(ph)+.05*ch-.12*imp-.05*shield+.12*recoil-.06*victory+.09*defeat;
 if(!overlay){
 if(victory>0){glow(X,Y,225,violet,.28*victory);particles(X,Y,234,T,victory,27)}
 if(shield>0){glow(bodyX,bodyY,250,purple,.27*shield);opacity(shield*.6,()=>ellipse(bodyX,bodyY,233,244,purple,true,6))}
 at(bodyX,bodyY,angle,()=>{
  const scale=attack?.59:.62-.02*defeat,sz=768*scale; const f=Math.floor((T%4)/4*48)%48;
  opacity(1-.26*defeat,()=>{g.save();g.translate(-sz*.5,-sz*.5);g.scale(sz/768,sz/768);fists(ph,leftHit,rightHit,shield,recoil,defeat,victory,n===0);g.restore();

  })
 });
 if(shield>0 && n!==11){opacity(shield,()=>{let x=bodyX-130,y=bodyY;at(x,y,-.08,()=>{g.beginPath();g.moveTo(-76,-164);g.bezierCurveTo(-156,-52,-152,86,-70,174);g.bezierCurveTo(-24,110,-20,-92,-76,-164);g.fillStyle='#8cf4cf22';g.fill();g.strokeStyle='#b4ffe9b0';g.lineWidth=4;g.stroke();for(let i=0;i<4;i++)ribbon(-77,-105+i*68,48,1.5,.6);});});}
 if(shield>0 && n===11){opacity(shield,()=>{for(let k=0;k<5;k++)coralSpike(bodyX-225+k*30,bodyY+166,95+15*(k%3),20,-.17+k*.08,.7);ellipse(bodyX,bodyY,234,247,'#70e8b883',true,3);ellipse(bodyX,bodyY,221,233,'#d0fff580',true,2);for(let i=0;i<8;i++){let a=i*TAU/8+T*.7;star(bodyX+229*cos(a),bodyY+239*sin(a),8,lilac)}});if(n===11)glow(bodyX,bodyY,225,lilac,.15*shield)}
 if(hit)shock(bodyX-147,bodyY-13,(t-.86)/.65,n===10?lilac:'#ee9cc9');
 if(lose)particles(bodyX,bodyY-60,140,T,defeat*.3,17);
 return;
 }
 const mx=bodyX-190,my=bodyY-80;
 if(attack){
  if(n===3){
    // Brine Shot: tube-shaped coral pellets propelled inside small water bubbles.
    opacity(fade,()=>{for(let i=0;i<6;i++){let p=clamp(launch-i*.045),x=mx+(tx-mx)*p,y=ty+(i-2.5)*12+8*sin(T*3+i);
     let r=13+9*p;bubble(x,y,r,.9);coralBranch(x,y+r*.57,r*1.3,-PI/2+i*.11,1,2+i%2,.85);
    }});
  }else if(n===7){
   // Reef Lancer: a sequence of growing crown-shaped coral branches that culminates in a tall lance.
   let root=ty+143;
   for(let i=0;i<6;i++){let p=ease(t,.46+i*.095,1.02+i*.085),end=1-ease(t,1.71+i*.025,2.38+i*.035);
    let xx=mx+(tx-mx)*(i+1)/6,hh=62+13*i;
    coralBranch(xx,root,hh*Math.max(.03,p),-.13,p*end,i%2,.91);
   }
   let p=ease(t,1.1,1.46),a=p*(1-ease(t,1.83,2.36));coralBranch(tx+1,root,178*p,-.06,a,0,.89);
   opacity(a,()=>{for(let i=0;i<5;i++)bubble(tx-41+i*20,root-45-70*p,5+i%3,.75)});
  }else{
   let a=clamp(stride/260);
   opacity(a*.28,()=>{for(let i=0;i<3;i++){let x=bodyX+100+i*25,y=bodyY-25+i*34;curve([[x,y],[x+28,y],[x+55,y],[x+95,y]],'#c4ebf0ab',2)}});
   let burst=pulse(t,1.28,1.46,1.69,2.03);
   if(n===1){coralBranch(tx+7,ty+33,72*burst,-.8,burst,2)}
   if(n===2){let p=ease(t,1.25,1.49),q=p*(1-ease(t,1.72,2.2));coralCluster(tx,ty+135,103*p,T,q,5)}
   if(n===4){let p=ease(t,1.24,1.47),q=p*(1-ease(t,1.72,2.2));coralCluster(tx,ty+91,140*p,T,q,3)}
   if(n===5){coralBranch(tx-13,ty+42,114*burst,-.7,burst,0);coralBranch(tx+24,ty+40,105*burst,.73,burst,1)}
   if(n===6){let p=pulse(t,1.04,1.46,1.85,2.32);for(let i=0;i<5;i++){let x=bodyX-120+i*55;coralBranch(x,bodyY+196,110*p,(i-2)*.11,p*.96,i%2,.8)}}
  }
  let z=(t-1.43)/.55;if(z>=0&&z<=1){coralFragments(tx,ty,z,T,1-z,n===2||n===4?11:7)}

 }
}
function paintActor(p,now){
 g=p.ctx
 if(!body||!left||!right||coralParts.length!==4){coralParts=[];prepare(p.img)}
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
   }catch(err){detach(p);console.warn('Coralith static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Coralith"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Coralith animation unavailable',e)}}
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


