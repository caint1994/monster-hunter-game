// Scanborn – Wreckhelm. Re-entrant pose and VFX sampler shared by the player and review.
// Stage units have the two fighters at x=300 and 817. Mirror an entire slot for the other side.
(() => {
'use strict';
const anchors=[[{"hand":[202,761],"socket":[732,754],"eye":[917,906],"tip":[1043,1173]},{"hand":[229,898],"socket":[771,791],"eye":[980,909],"tip":[1150,1150]},{"hand":[30,641],"socket":[726,753],"eye":[949,841],"tip":[1151,1056]},{"hand":[88,888],"socket":[683,747],"eye":[912,819],"tip":[1128,1019]},{"hand":[117,702],"socket":[730,758],"eye":[935,883],"tip":[1096,1130]},{"hand":[200,868],"socket":[773,788],"eye":[917,906],"tip":[1043,1173]},{"hand":[99,882],"socket":[719,761],"eye":[917,906],"tip":[1043,1173]},{"hand":[117,899],"socket":[659,776],"eye":[917,906],"tip":[1043,1173]},{"hand":[234,451],"socket":[754,758],"eye":[959,883],"tip":[1120,1130]},{"hand":[281,609],"socket":[723,778],"eye":[949,858],"tip":[1158,1066]},{"hand":[316,952],"socket":[783,782],"eye":[988,907],"tip":[1149,1154]},{"hand":[253,1000],"socket":[725,922],"eye":[965,923],"tip":[1231,1052]},{"hand":[302,266],"socket":[745,754],"eye":[967,845],"tip":[1165,1064]},{"hand":[90,690],"socket":[694,758],"eye":[917,906],"tip":[1043,1173]},{"hand":[223,739],"socket":[753,839],"eye":[917,906],"tip":[1043,1173]}],[{"socket":[319,839],"eye":[319,839],"tip":[191,1138],"hand":[1035,701]},{"socket":[319,764],"eye":[319,764],"tip":[146,1040],"hand":[914,725]},{"socket":[726,860],"eye":[726,860],"tip":[863,1155],"hand":[226,635]},{"socket":[769,897],"eye":[769,897],"tip":[982,1143],"hand":[308,720]},{"socket":[725,830],"eye":[725,830],"tip":[825,1140],"hand":[213,548]},{"socket":[424,673],"eye":[424,673],"tip":[357,707],"hand":[1062,659]},{"socket":[173,615],"eye":[173,615],"tip":[98,615],"hand":[1047,501]},{"socket":[268,604],"eye":[268,604],"tip":[193,604],"hand":[1064,646]},{"socket":[357,790],"eye":[357,790],"tip":[277,1106],"hand":[1086,329]},{"socket":[372,733],"eye":[372,733],"tip":[119,937],"hand":[274,659]},{"socket":[380,826],"eye":[380,826],"tip":[295,1140],"hand":[1070,658]},{"socket":[394,884],"eye":[394,884],"tip":[287,1191],"hand":[965,928]},{"socket":[346,683],"eye":[346,683],"tip":[72,860],"hand":[1083,274]},{"socket":[164,789],"eye":[164,789],"tip":[106,836],"hand":[1071,598]},{"socket":[390,779],"eye":[390,779],"tip":[333,828],"hand":[928,740]}]];
const names=['Watch','Draw back','Spirit punch','Follow through','Palm thrust','Wind up','Cast','Retrieve','Beacon','Brace','Flinch','Stranded','Victory','Dive','Charge','Anchor head'];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Wreckhelm keeps watch between turns.',''],
 ['physical','Anchor Strike','anchor',1,20,100,5,1,'Standard swings its chain. Radiant fires its anchor.','A'],
 ['energy','Phantom Pulse','pulse',1,-35,95,5,1,'A spectral blast has a 25% chance to break armour.','E'],
 ['jab','Quick Jab','punch',0,5,100,5,.60,'A short spectral punch with priority.','J'],
 ['slam','Surge Slam','anchor',1,10,80,12,1.5,'A diving anchor slam that acts late.','D'],
 ['breaker','Rift Breaker','anchor',1,-55,90,5,1.55,'The anchor pierces the target’s defences.','F'],
 ['spark','Signal Tap','punch',5,30,100,5,.65,'A quick palm strike restores 30 Signal.','P'],
 ['wave','Energy Ripple','pulse',10,10,95,5,.55,'A ring of sea mist restores 10 Signal.','R'],
 ['cleave','Breakwater','anchor',15,-15,100,20,1.20,'A spectral punch sets up a sweeping anchor strike.','JA'],
 ['dash','Flash Strike','punch',20,-20,95,5,1.10,'A priority dash into a rising punch.','U'],
 ['breach','Guard Split','punch',30,-25,100,5,1.05,'A concentrated palm strike pierces defences.','P'],
 ['rush','Pulse Rush','pulse',40,-40,90,5,.85,'Twin pulses race ahead with priority.','RR'],
 ['special','Harbour Guard','guard',50,0,0,0,0,'Restores up to 20% HP and guards the next hit.',''],
 ['burst','Lifeline','pulse',60,-55,85,10,1.16,'On hit, heals the most injured ally by up to 8% HP.','L'],
 ['crash','Titan Crash','anchor',80,-65,80,15,2.4,'An uppercut launches a heavy anchor finisher.','UD'],
 ['surge','Safe Harbour','anchor',0,0,0,0,1.8,'An empowered strike restores up to 20% of its HP.','S'],
 ['guard','Guard','guard',0,30,0,0,0,'Braces behind a porthole shield and gains 30 Signal.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Wreckhelm recoils before recovering its stance.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Wreckhelm receives healing from an ally or item.',''],
 ['win','Victory','win',0,0,0,0,0,'Wreckhelm raises a signal for the crew.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'The rescue light fades as Wreckhelm falls.',''],
 ['role','Team Heal','heal',0,-40,0,0,0,'Restores up to 15% HP to each surviving teammate.','']
];
const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15 specialty','Level 20','Level 30','Level 40','Level 50 • Once per battle','Level 60 specialty','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Support role'];
const timings={8:[0,482],11:[0,195],14:[0,565]};
const ends=[2100,1180,1080,862,1210,1110,950,950,1540,960,1000,1190,999,1410,1630,3500,1325,760,1212,2400,2312,1460];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[12,16,18,21].includes(i),guard=i===16||i===12,land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3,20:3.4})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],13:['Resonance Burst'],8:['Razor Arc']})[i]||[]}
});
const tau=Math.PI*2,white='#f8ffff',clamp=u=>Math.max(0,Math.min(1,u));
const ease=(t,a,b)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)};
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const random=n=>((Math.sin(n*36.153+4.78)*43232.2)%1+1)%1;
const sizeOf=r=>r?324:322;
const mint=['#d1ffe8','#47fcd3','#1089aa'],sky=['#d1fcff','#65dfff','#4274e7'],gold=['#fff2ad','#ffba48','#ee6541'],whitecap='#f4ffff';
function place(c,x,y,a,angle,size,fn) {
 if(a<.002||size<.002)return;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);c.globalAlpha*=clamp(a);fn();c.restore();
}
function point(c,pts,color,stroke=0){
 c.beginPath();for(let j=0;j<pts.length;j+=2)c[j?'lineTo':'moveTo'](pts[j],pts[j+1]);
 c.closePath();
 if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function oval(c,x,y,w,h,col,st=0,rot=0){
 if(w<.01||h<.01)return;
 c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);
 if(st){c.strokeStyle=col;c.lineWidth=st;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function halo(c,x,y,r,color,opacity='99'){
 if(r<=0)return;
 const t=c.createRadialGradient(x,y,0,x,y,r);t.addColorStop(0,color+opacity);t.addColorStop(1,color+'00');
 c.fillStyle=t;c.fillRect(x-r,y-r,2*r,2*r);
}
function star(c,x,y,a,rad,col,r=0){
 place(c,x,y,a,r,rad,()=>{
  point(c,[-1,0,-.19,-.19,0,-1.4,.19,-.19,1,0,.19,.19,0,1.4,-.19,.19],col);
  point(c,[-.75,0,-.11,-.11,0,-1.2,.11,-.11,.75,0,.11,.11,0,1.2,-.11,.11],white)
 })
}
function lines(c,x,y,t,col,n=1){
 if(!t)return;
 place(c,x,y,t,0,1,()=>{
  for(let j=0;j<8;j++){
   let dy=(j-3.5)*29,b=(95+100*random(j+22))*n;
   const grad=c.createLinearGradient(-b,0,0,0);grad.addColorStop(0,col[1]+'00');grad.addColorStop(1,(j%2?col[1]:white)+'af');
   point(c,[-12,dy+1,-b,dy+6,-12,dy+7,26,dy+4],grad)
  }
 })
}
function mend(c,x,y,a,t){
 if(a<=0)return;
 place(c,x,y,a,0,1,()=>{
   oval(c,0,119,111,23,'#72ffdb',3);
   for(let j=0;j<8;j++){
    const p=(t/840+j/8)%1,dy=122-p*243,dx=(j%2?1:-1)*(46+85*random(j+26));
    place(c,dx,dy,Math.sin(Math.PI*p),0,.75+.4*random(j),()=>{
     halo(c,0,0,25,'#2cedb0');
     point(c,[-3,-10,3,-10,3,-3,10,-3,10,3,3,3,3,10,-3,10,-3,3,-10,3,-10,-3,-3,-3], '#acffe3')
    })
   }
 })
}


const mix=(x,y,v)=>x+(y-x)*v;
function line(c,p,colour,w){
 c.lineWidth=w;c.strokeStyle=colour;c.lineJoin=c.lineCap='round';c.beginPath();c.moveTo(...p[0]);
 for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke()
}
function gather(c,x,y,t,a,col,n=1){
 place(c,x,y,a,0,n,()=>{
   halo(c,0,0,66,col[1]);oval(c,0,0,18,18,col[0]+'a2');star(c,0,0,.95,17,col[0],t/316);
   for(let j=0;j<8;j++){
    const u=(t/550+j/8)%1,z=j*2.4+t/500,r=87-66*u;
    star(c,r*Math.cos(z),r*Math.sin(z),Math.sin(u*Math.PI),6,col[0],z)
   }
 })
}
function burst(c,x,y,t,col,size=1){
 if(t<0||t>327)return;
 const v=t/327,p=1-(1-v)**3;
 place(c,x,y,1-ease(v,.42,1),0,size,()=>{
   halo(c,0,0,95*(1-v),col[1]);star(c,0,0,1-clamp(3*v),48-97*v,col[0],.53);
   if(v<.8)oval(c,0,0,15+92*p,15+87*p,col[0],3*(1-v));
   for(let i=0;i<14;i++){
    let b=2.398*i,r=25+(58+random(i+35)*53)*p;
    let u=r*Math.cos(b),w=r*Math.sin(b)*.81+40*v*v;
    if(i%3===0)star(c,u,w,1-v,9,col[0],b+t/130);
    else place(c,u,w,1,b+.26*v,1-v*.76,()=>{
     point(c,[-11,0,9,-5,30,0,7,5],col[1]);point(c,[-9,0,7,-2,27,0,7,2],white)
    })
   }
 })
}
// Shape-preserving cubic timing, using the preceding and following key velocities.
function track(t,keys){
 let j=0;while(j<keys.length-2&&t>keys[j+1][0])j++;
 const a=keys[j],b=keys[j+1],h=b[0]-a[0],u=clamp((t-a[0])/h);
 return a.slice(1).map((v,k)=>{
  let i=k+1;
  function slope(p){
    if(!p||p===keys.length-1)return 0;
    const [l,s,r]=[keys[p-1],keys[p],keys[p+1]];
    const x=(s[i]-l[i])/(s[0]-l[0]),y=(r[i]-s[i])/(r[0]-s[0]);
    return x*y<=0?0:2*x*y/(x+y);
  }
  return v+(b[i]-v)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*slope(j)-u*slope(j+1))
 })
}
// The chain unwinds from its shoulder drum. Every second link is edge-on.
function tether(c,r,sx,sy,ex,ey,bend,energised){
 const dx=ex-sx,dy=ey-sy,l=Math.hypot(dx,dy);if(l<1)return;
 const p=u=>[mix(sx,ex,u),mix(sy,ey,u)+4*u*(1-u)*bend];
 if(r){
   const path=Array.from({length:22},(_,j)=>p(j/21));
   line(c,path,'#071525',10);line(c,path,'#276589',7);line(c,path,energised?gold[0]:mint[0],3);
   for(let i=25;i<l-7;i+=38){
    let q=i/l;line(c,[p(q),p(q+7/l)],'#092c59',8);line(c,[p(q),p(q+7/l)],'#ffe59c',4);
   }
   return
 }
 const n=Math.max(2,Math.round((l+Math.abs(bend)*.48)/20));
 for(let parity=0;parity<2;parity++){
  for(let j=parity;j<n;j+=2){
   const u=(j+.5)/n,[x,y]=p(u),slope=dy+4*(1-u*2)*bend,b=Math.atan2(slope,dx),w=Math.hypot(dx,slope)/n*.72;
   place(c,x,y,1,b,1,()=>{
    if(!parity){
     oval(c,0,0,w,7.6,'#121426',10);oval(c,0,0,w,7.6,'#535b7d',6.7);
     c.beginPath();c.ellipse(0,-1,w,7.4,0,3.32,5.91);c.strokeStyle=energised?'#8affee':'#afb4cc';c.lineWidth=2.5;c.stroke()
    }else{
     line(c,[[-w,0],[w,0]],'#171829',11);line(c,[[-w,0],[w,0]],'#4b526f',7);
     line(c,[[-w,-1.7],[w-4,-1.7]],energised?'#a1ffed':'#aaabc6',2.1)
    }
   })
  }
 }
}
function anchorLayer(c,sheet,h){
 if(!sheet||!h)return;
 const {r,sx,sy,ex,ey,bend,angle,bonus,trail}=h;
 const src=anchors[+r][0],s=sizeOf(r)/1254,tile=r?300:448,pad=r?2:3,w=tile-2*pad;
 const [u,v]=src.eye,[a,b]=src.tip;
 if(trail.length>1){
  c.save();
  const n=trail.length;
  for(let j=1;j<n;j++){
    c.globalAlpha=j/n*.62;
    for(let [o,col] of [[18,bonus?gold[1]:mint[1]],[6,white]])line(c,[trail[j-1],trail[j]],col,o*j/n)
  }
  c.restore()
 }
 tether(c,r,sx,sy,ex,ey,bend,bonus);
 if(bonus)halo(c,h.tx,h.ty,81,gold[1]);
 c.save();c.translate(ex,ey);c.rotate(angle-Math.atan2(b-v,u-a));c.scale(-s,s);
 c.drawImage(sheet,pad,tile*3+pad,w,w,-u,-v,1254,1254);
 c.restore();
}
function flight(r,sx,sy,t,i,mouth,rest){
 const slam=i===4||i===14,flat=i===5,large=i===15;
 const head=anchors[+r][0],s=sizeOf(r)/1254,len=Math.hypot(head.tip[0]-head.eye[0],head.tip[1]-head.eye[1])*s;
 const finishX=flat?777:slam?757:749,finishY=flat?312:slam?459:large?349:360;
 let yaw=slam?.74:flat?-.29:.09;
 const dest=[finishX-len*Math.cos(yaw)-sx,finishY-len*Math.sin(yaw)-sy],sag=large?27:17;
 function at(q){
  let a,b,angle,bend;
  if(r){
   const reach=pulse(q,-169,-2,73,428),lineAngle=Math.atan2(dest[1],dest[0]);
   angle=mix(mouth,lineAngle,reach);
   a=reach*dest[0];b=reach*dest[1];
   bend=8*reach+26*pulse(q,48,138,207,411);
  }else{
   const start=[-310,rest[0],rest[1],2.017,3];
   let arc=flat?[start,[-238,-57,4,2.76,9],[-147,44,61,1.36,8],[-73,dest[0]*.73,46,.45,10],[0,...dest,yaw,33],[55,...dest,yaw,29],[169,dest[0]*.6,16,.64,13]]:
   [start,[-242,-73,-14,3.32,-8],[-167,-41,slam?-74:-101,4.48,-16],[-104,59,slam?-87:-121,5.43,-25],[-48,dest[0]*.84,Math.min(-74,dest[1]-49),6.03,-17],[0,...dest,tau+yaw,25],[45,...dest,tau+yaw,22],[155,dest[0]*.66,22,tau+.89,19]];
   arc.push([258,43,36,flat?1.36:tau+1.36,sag],[375,-30,32,flat?1.92:tau+1.92,7],[522,rest[0],rest[1],flat?2.017:tau+2.017,3]);
   [a,b,angle,bend]=track(q,arc)
  }
  return [sx+a,sy+b,angle,bend,sx+a+len*Math.cos(angle),sy+b+len*Math.sin(angle)]
 }
 const [ex,ey,angle,bend,tx,ty]=at(t),trail=[];
 if(t> -165&&t<31)for(let j=7;j>=0;j--){
   let [, , , ,u,v]=at(t-j*(r?8:7));trail.push([u,v])
 }
 return {r,sx,sy,ex,ey,angle,bend,tx,ty,trail,bonus:large}
}


// A brass-rimmed porthole bears the force of the counterattack.
function guard(c,x,y,a,t,col,large){
 if(a<=0)return;
 const flash=pulse(t,-16,18,65,215);
 place(c,x,y,a,-.105,(large?1.09:.94)*(.34+.66*a),()=>{
  let d=c.createLinearGradient(-40,-90,58,103);d.addColorStop(0,col[0]+'cc');d.addColorStop(.5,col[2]+'62');d.addColorStop(1,col[1]+'cc');
  halo(c,0,0,165,col[1],'45');oval(c,0,0,67,134,d);
  oval(c,0,0,68,135,'#18305a',12);oval(c,0,0,68,135,large?'#f9bd61':col[1],8);oval(c,0,0,70,138,white,2);
  oval(c,0,0,59,120,col[0],2);
  for(let j=0;j<10;j++){
   const v=j*tau/10;oval(c,68*Math.sin(v),135*Math.cos(v),3.8,5.7,white)
  }
  if(large){
   // Anchor emblem pressed into the translucent pane.
   oval(c,0,-43,11,16,gold[0],5);
   for(let p of [[[0,-28],[0,53]],[[-22,-15],[22,-15]],[[-36,19],[-25,43],[0,55],[25,43],[36,19]]])line(c,p,gold[0],6);
   for(let s of [-1,1])point(c,[s*22,24,s*37,5,s*44,33],gold[0])
  }else for(let j of [-1,1])line(c,[[j*32,-32],[j*14,-14],[j*14,14],[j*32,32]],col[0],5);
  if(flash>0)place(c,0,0,flash,0,1,()=>{oval(c,0,0,59,123,'#edffffb4');star(c,61,0,1,41,white)});
  star(c,-28,-104,.99,9,col[0],.25)
 })
}
function beacon(c,x,y,ms,a,col,big){
 if(a<=0)return;
 place(c,x,y,a,0,1,()=>{
   let radius=big?151:108;
   for(let j=0;j<2;j++){
    let p=(ms/745+j*.5)%1;
    place(c,0,115-p*173,(1-p)*.86,0,1,()=>{
     oval(c,0,0,radius+29*p,21+9*p,col[0],3.6);
     oval(c,0,6,radius+31*p,23+10*p,col[1],2)
    })
   }
   if(big)for(let j=-1;j<=1;j++){
     const h=210+36*Math.sin(3*j+ms/200);
     halo(c,j*75,-23,75,col[1],'59');
     point(c,[j*73-11,100,j*93-6,100-h,j*93+9,100-h,j*73+11,100],col[0]+'26')
   }
 });
}
function echo(c,sx,sy,t,i,col){
 const small=i===11||i===7,time=small?157:220;
 if(t< -time||t>133)return;
 const p=clamp(1+t/time),x=mix(sx,748,p),y=mix(sy,336,p)-31*Math.sin(Math.PI*p);
 place(c,x,y,pulse(t,-time,-time+36,6,134),Math.atan2(336-sy,748-sx),small?.68:1,()=>{
   const stretch=clamp(p*2);
   if(stretch)place(c,0,0,.84,0,stretch,()=>{
     for(let n=0;n<3;n++){
      const a=t/91+tau*n/3;
      let pts=[];
      for(let j=0;j<=12;j++){
       let v=j/12;
       pts.push([-151*v,Math.sin(a-3*v)*34*(1-v*.42)-11*v])
      }
      line(c,pts,n===0?white:col[n-1],5-n);
     }
    });
   halo(c,0,0,85,col[1]);oval(c,0,0,23,52,col[2]+'b7');oval(c,0,0,28,54,col[1],6);oval(c,-6,0,27,54,col[0],3);
   star(c,0,0,1,22,col[0],t/135)
 })
}
function pulseReturn(c,x,y,t){
 for(let j=0;j<7;j++){
  let p=(t-j*55)/477;if(p<=0||p>=1)continue;
  const dx=745+(x-745)*p,dy=358+(y-358)*p-(87+random(j+35)*68)*Math.sin(Math.PI*p);
  halo(c,dx,dy,29,mint[1]);star(c,dx,dy,Math.sin(p*Math.PI),13,mint[0],p*3)
 }
}
function sample(i,ms,radiant=false){
 const r=radiant,sc=sizeOf(r)/1254,m=moves[i],hit=ms-m.land,last=m.hits.at(-1)||0,pass=[],over=[],col=r?sky:mint,at=anchors[+r];
 const base=r?349:376;
 let k=0,x=300,y=base,ghost=0,h=null;
 const win=(...v)=>pulse(ms,...v);
 function off(q,key='hand'){
  const [u,v]=at[q][key];return [(627-u)*sc,(v-627)*sc]
 }
 function pos(q,key){const [dx,dy]=off(q,key);return [x+dx,y+dy]}
 if(ms<0||i===0){
   if(r)y+=5*Math.sin(ms*tau/2100);
   if(i===0&&ms>0){const t=ms%2100;if(t>651&&t<1028)k=1}
 }else if(m.kind==='punch'||(m.kind==='anchor'&&last&&hit<145)){
  let palm=i===6||i===10,up=i===9||i===14,key=palm?4:2,swift=i===9||i===3;
  let [dx,dy]=off(key),run=win(swift?164:111,328,389,738),px=i===3?684:706;
  x+=(px-dx-300)*run-13*win(0,99,126,238);
  y-=(up?43:palm?3:16)*run;
  k=ms<48?0:hit< -76?1:hit<76?key:hit<189?3:hit<252?1:0;
  if(swift)ghost=.82*win(162,205,287,336);
  const py=base+dy-(up?43:palm?3:16);
  pass.push(c=>lines(c,x-42,y,win(103,205,302,393),col,swift?1.37:.82));
  const [u,v]=pos(key);
  over.push(c=>{
    if(k===key){
      const a=win(246,319,359,430);
      place(c,u,v,a,up?-.74:0,1,()=>{
       halo(c,0,0,75,col[1]);oval(c,-13,0,21,47,col[0],3);
       for(let j of [-1,1])line(c,[[-106,j*34],[-52,j*23],[0,j*24]],col[1],4)
      })
    }
    burst(c,px,py,hit,i===10?gold:col,i===3?.64:.88)
  })
 }else if(m.kind==='anchor'){
  const t=hit-last,large=i===15,slam=i===4||i===14,pre=large?1450:0;
  const combo=last>0;
  if(t< -312&&!combo){
   if(large){
    k=ms<142?0:ms<806?8:ms<1370?12:0;
    let glow=win(153,590,1311,1711);y-=15*glow;
    const [u,v]=pos(k);
    pass.push(c=>beacon(c,x,y,ms,glow,col,true));
    over.push(c=>{gather(c,u,v,ms,glow,gold,1.21);if(ms>804)gather(c,x,y-13,ms,win(835,1298,1386,1714),col,1.45)})
   }
  }else if(t<517){
   let advance=pulse(t,-232,-14,86,438);
   const recoil=pulse(t,-122,-65,-4,207);
   const launchX=r?(slam?105:i===5?24:61):(slam?226:i===5?165:206);
   let rushX=300+launchX*advance-(r?24:0)*recoil-9*pulse(t,-310,-281,-229,-132);
   let rushY=base-(slam?50:large?29:r?14:6)*pulse(t,-266,-120,-63,151);
   if(combo){
    const prior=300+(706-off(2)[0]-300)*pulse(hit,-229,-12,49,398);
    let p=ease(hit,142,Math.min(343,last-176));rushX=mix(prior,rushX,p);rushY=mix(base-(i===14?43:16)*pulse(hit,-229,-12,49,398),rushY,p);
   }
   x=rushX;y=rushY;
   k=t< -233?14:t< -163?5:t<(r?-59:-41)?6:t<(slam?146:121)?(slam?13:7):t<286?6:t<432?5:14;
   const [sx,sy]=pos(k,'socket'),[a,b]=off(0,'socket'),[d,e]=off(0,'eye');
   const [tx,ty]=pos(k,'tip');
   const yaw=Math.atan2(ty-sy,tx-sx);
   h=flight(r,sx,sy,t,i,yaw,[d-a,e-b]);
   pass.push(c=>lines(c,x-37,y,pulse(t,-219,-116,-54,26),col,.86));
   if(r)over.push(c=>gather(c,sx+9,sy,t+190,pulse(t,-195,-153,-107,-15),col,.7));
   over.push((c,sheet)=>{
    // The actor's hand uses the pose scale, independent of the battle gap.
    // Follow the hand but let the tip strike the opposing slot.
    const tr=c.getTransform?.(),ratio=tr?.a?Math.abs(tr.d/tr.a):1;
    anchorLayer(c,sheet,{...h,sx:x+(h.sx-x)*ratio})
   });
  }
  const mx=i===5?777:slam?757:749,my=i===5?312:slam?459:large?349:360;
  if(slam&&t>0&&t<393){
    const p=t/393;pass.push(c=>{
      oval(c,mx,516,23+179*Math.sqrt(p),5+26*p,col[0],5*(1-p));
      for(let j=-3;j<=3;j++){
       const u=mx+34*j,v=(1-p)*(26+57*random(j+18));
       point(c,[u-11,508,u+12*j,508-v,u+6,508],col[1]+'b0')
      }
    })
  }
  over.push(c=>burst(c,mx,my,t,large?gold:i===5?col:gold,large?1.41:slam?.91:.85));
  if(large){
    pass.push(c=>beacon(c,x,y,ms,pulse(t,282,495,861,1144),mint,true));
    over.push(c=>{
     if(t>0&&t<522){let p=t/522;oval(c,mx,my,27+Math.sqrt(p)*140,27+Math.sqrt(p)*140,mint[0],6*(1-p))}
     pulseReturn(c,x,y-15,t-56);mend(c,x,y,pulse(t,307,510,876,1203),t)
    });
  }
 }else if(m.kind==='pulse'){
  const small=i===7||i===11,heal=i===13;
  k=ms<35?0:ms<111?1:hit-last<65?4:hit-last<166?3:heal&&hit<858?8:0;
  x+=19*win(48,144,186+last,344+last)-12*win(216,327,349+last,591+last);
  y-=(r?8:3)*win(0,129,347+last,553+last);
  const [u,v]=pos(4);
  over.push(c=>gather(c,u,v,ms,win(112,145,243+last,317+last),col,small?.72:1));
  for(let delta of m.hits){
   let t=hit-delta;
   over.push(c=>{echo(c,u,v,t,i,col);burst(c,753,343,t,col,small?.55:.9)})
  }
  if(heal)over.push(c=>{pulseReturn(c,x,y-42,hit-18);mend(c,x,y,win(660,859,1096,1347),ms)})
 }else if(m.kind==='guard'){
  const big=i===12,t=ms-(big?559:520),w=win(50,225,big?772:883,big?988:1162);
  k=ms<44?0:ms<(big?334:136)?8:ms<(big?875:966)?9:0;
  x-=14*pulse(t,0,62,88,263);
  if(big){
   pass.push(c=>beacon(c,x,y,ms,win(27,196,596,880),mint,false));
   over.push(c=>mend(c,x,y,win(0,117,501,801),ms))
  }
  over.push(c=>guard(c,x+139,y-10,w,t,col,big))
 }else if(i===17){
  k=ms<191?10:ms<347?1:0;x-=31*win(0,65,130,353);y-=12*win(0,48,104,244)
 }else if(m.kind==='heal'){
  let team=i===21,w=win(49,241,team?1010:757,team?1363:1086);
  k=ms<53?0:ms<212?1:ms<(team?1089:782)?8:0;
  y-=(r?16:4)*w;
  let [u,v]=pos(8);
  if(team){
   pass.push(c=>beacon(c,x,y,ms,w,mint,true));
   over.push(c=>gather(c,u,v,ms,w,gold,.92));
   for(let n=0;n<3;n++){
    let p=clamp((ms-232-127*n)/672);
    if(p>0&&p<1)over.push(c=>oval(c,x,513,p*308+18,p*57+3,'#7fffe2',4*(1-p)))
   }
  }
  over.push(c=>mend(c,x,y,w,ms))
 }else if(i===19){
  k=ms<111?0:ms<301?1:12;
  y-=32*win(194,394,485,766);
  const [u,v]=pos(k);
  over.push(c=>{
   for(let j=0;j<7;j++)star(c,x+(j%2?1:-1)*(106+random(j+9)*42),y-22-random(j)*99,win(253+j*53,377+j*53,494+j*53,862+j*53),13,gold[0],ms/810);
   gather(c,u,v,ms,win(293,422,562,886),mint,.85)
  })
 }else if(i===20){
  k=ms<201?10:ms<351?1:11;x-=29*win(0,77,180,394);
  y-=12*win(0,54,88,326);if(r)y+=22*ease(ms,266,563)
 }
 function draw(list){return (g,sheet)=>{g.save();for(const f of list)f(g,sheet);g.restore()}}
 return {i,k,x,y,radiant,ms,ghost,anchor:h,under:draw(pass),over:draw(over)}
}

function rig(radiant=false){
 const width=sizeOf(radiant),dim=radiant?296:442;
 return {name:'Wreckhelm',radiant,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
  frame(m,t,g,d,i=m.i,sheet){
    const ms=m.contact?(t<m.contact?t/m.contact*m.land:m.land+(t-m.contact)*(i===15?740:410)):
      i===17?(t-.88)*500:i===20?(t-.68)*850:i===19?t*800:i===0?t*1000:t*505;
    const s=sample(i,Math.round(ms*1e6)/1e6,radiant);
    // The chain and its detachable anchor share one pose sheet. Make room
    // for that anchor in the scanner's close-up without drawing an opponent.
    const detail=s.anchor?{
      reach:Math.max(0,s.anchor.tx-s.x+23-width/2),
      draw:(ctx,atlas)=>anchorLayer(ctx,atlas,s.anchor)
    }:null;
    return {detail,ownEffects:true,k:s.k,x:s.x,y:radiant?s.y:s.y+width/2-146,centerY:s.y,width,height:width,rightInset:width/2,hit:m.contact,ghost:s.ghost,under:[()=>s.under(g,sheet)],fx:[()=>s.over(g,sheet)]};
  }}
}
const base=rig();
window.ScanbornStills?.register(base.name,moves,names,base.dims,base.frame,()=>rig(true));
})();
