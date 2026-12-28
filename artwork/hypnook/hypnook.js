// Scanborn – Hypnook. Re-entrant pose and VFX sampler shared by the player and review.
// Stage units have the two fighters at x=300 and 817. Mirror an entire slot for the other side.
(() => {
'use strict';
const anchors=[[{"eyes":[[298,654],[432,677]],"angle":0,"mouth":[377,766],"hand":[132,792],"other":[460,1132]},{"eyes":[[326,722],[462,724]],"angle":-0.15707963267948966,"mouth":[421,821],"hand":[150,917],"other":[492,1136]},{"eyes":[[285,599],[416,636]],"angle":0.10471975511965977,"mouth":[352,719],"hand":[86,683],"other":[211,775]},{"eyes":[[292,611],[422,652]],"angle":0.13962634015954636,"mouth":[354,733],"hand":[67,748],"other":[144,790]},{"eyes":[[283,733],[419,727]],"angle":-0.20943951023931953,"mouth":[383,826],"hand":[92,927],"other":[370,1108]},{"eyes":[[316,715],[445,756]],"angle":0.13962634015954636,"mouth":[378,837],"hand":[139,678],"other":[925,595]},{"eyes":[[300,715],[432,750]],"angle":0.08726646259971647,"mouth":[369,834],"hand":[97,898],"other":[132,704]},{"eyes":[[295,560],[417,622]],"angle":0.29670597283903605,"mouth":[333,708],"hand":[117,874],"other":[439,1117]},{"eyes":[[333,666],[465,700]],"angle":0.08726646259971647,"mouth":[402,785],"hand":[154,781],"other":[344,897]},{"eyes":[[350,758],[483,788]],"angle":0.05235987755982988,"mouth":[423,874],"hand":[669,732],"other":[208,682]},{"eyes":[[375,627],[502,677]],"angle":0.20943951023931953,"mouth":[429,753],"hand":[173,844],"other":[561,1149]},{"eyes":[[306,888],[440,868]],"angle":-0.3141592653589793,"mouth":[415,970],"hand":[105,962],"other":[308,965]},{"eyes":[[333,636],[456,695]],"angle":0.2792526803190927,"mouth":[378,766],"hand":[191,557],"other":[892,568]},{"eyes":[[289,671],[425,684]],"angle":-0.06981317007977318,"mouth":[376,777],"hand":[70,879],"other":[342,846]},{"eyes":[[295,645],[429,672]],"angle":0.03490658503988659,"mouth":[370,759],"hand":[138,761],"other":[458,1132]}],[{"eyes":[[414.1,502.2],[570.6,523.5]],"angle":0,"mouth":[492.8,592.8],"hand":[215.7,715.9],"other":[892.9,539.8]},{"eyes":[[385.1,628.7],[542.6,617.1]],"angle":-0.20943951023931953,"mouth":[480.9,701],"hand":[332.9,949.6],"other":[927.7,728.3]},{"eyes":[[310.8,541.4],[468.6,535.3]],"angle":-0.17453292519943295,"mouth":[404,617],"hand":[229.3,727.3],"other":[866.6,600]},{"eyes":[[380.9,545.5],[538.2,531.2]],"angle":-0.22689280275926285,"mouth":[477.9,616.1],"hand":[140.4,643.7],"other":[939.5,761.7]},{"eyes":[[313.4,631.9],[471.3,631.3]],"angle":-0.13962634015954636,"mouth":[403.9,710.7],"hand":[195.5,1031.6],"other":[789.4,865.9]},{"eyes":[[403.3,541.8],[561.1,538.5]],"angle":-0.15707963267948966,"mouth":[495.1,619],"hand":[240,496],"other":[824.9,536.9]},{"eyes":[[315,538.6],[472.8,543.5]],"angle":-0.10471975511965977,"mouth":[402.7,620.5],"hand":[149.3,619.3],"other":[339,811.4]},{"eyes":[[483.1,488.3],[631.7,541.8]],"angle":0.20943951023931953,"mouth":[538.3,606.7],"hand":[227,895.3],"other":[954.8,753.3]},{"eyes":[[495.2,540.2],[652.6,553.4]],"angle":-0.05235987755982988,"mouth":[578.5,626.6],"hand":[311.8,754.4],"other":[615.3,776]},{"eyes":[[492.1,548.7],[648.2,572.8]],"angle":0.017453292519943295,"mouth":[569.2,640.7],"hand":[507.2,769.6],"other":[266.8,520.8]},{"eyes":[[576.1,528],[719.5,594.2]],"angle":0.29670597283903605,"mouth":[624.9,637.7],"hand":[354.9,992.3],"other":[918.9,839.4]},{"eyes":[[347.2,771.1],[493.4,711.3]],"angle":-0.5235987755982988,"mouth":[460.6,810.2],"hand":[161.4,1028.9],"other":[624.8,950.4]},{"eyes":[[435.9,479.8],[587.9,522.8]],"angle":0.13962634015954636,"mouth":[501.2,580.5],"hand":[226.7,513.9],"other":[928.9,375.3]},{"eyes":[[428.5,455.2],[584.1,482]],"angle":0.03490658503988659,"mouth":[503.9,548.5],"hand":[240.8,741.2],"other":[269.8,552.8]},{"eyes":[[419.8,496.6],[574.9,526.2]],"angle":0.05235987755982988,"mouth":[493.6,591.3],"hand":[212.2,671],"other":[882.1,515.3]}]];
const names=['Watch','Coil','Spring','Rake','Land','Mesmerise','Cast','Cry','Focus','Brace','Flinch','Defeat','Triumph','Swipe','Listen','Shade jump','Shade rake','Shade cast','Shade claw','Shade cry'];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Hypnook listens for its next opening.',''],
 ['physical','Skip Strike','leap',1,20,100,5,1,'A quick leap into a raking swipe.','A'],
 ['energy','Mind Burst','blast',1,-35,95,5,1,'A psychic blast with a 15% chance to cause sleep.','B'],
 ['jab','Quick Jab','leap',0,5,100,5,.60,'A short, fast strike with priority.','J'],
 ['slam','Surge Slam','leap',1,10,80,12,1.5,'A heavy diving strike that acts late.','D'],
 ['breaker','Rift Breaker','blast',1,-55,90,5,1.55,'A piercing bolt cuts through enemy defences.','B'],
 ['spark','Signal Tap','leap',5,30,100,5,.65,'A fingertip strike restores 30 Signal.','J'],
 ['wave','Energy Ripple','sonic',10,10,95,5,.55,'A short cry restores 10 Signal.','E'],
 ['cleave','Mirror Pounce','leap',15,-15,100,20,1.20,'A shadow double follows Hypnook into a flurry of leaps.','ACA'],
 ['dash','Flash Strike','leap',20,-20,95,5,1.10,'A priority dash from the shadows.','U'],
 ['breach','Guard Split','leap',30,-25,100,5,1.05,'A rising claw strike pierces defences.','U'],
 ['rush','Pulse Rush','blast',40,-40,90,5,.85,'Two quick psychic bolts take priority.','BB'],
 ['special','Spiral Stare','hypnosis',50,0,0,0,.9,'Deals damage and stops the opponent’s counterattack.','H'],
 ['burst','Backecho','sonic',60,-55,85,10,1.23,'A returning wave removes up to 12 Signal and can cause sleep.','E'],
 ['crash','Titan Crash','leap',80,-65,80,15,2.4,'A rising strike sets up a plunging finisher.','UD'],
 ['surge','Borrowed Second','surge',0,0,0,0,2.05,'A psychic chorus lowers enemy Speed by one stage.','S'],
 ['guard','Guard','guard',0,30,0,0,0,'A spinning psychic shield blocks the blow.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Hypnook recoils and regains its footing.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Hypnook receives healing from an ally or item.',''],
 ['win','Victory','win',0,0,0,0,0,'Hypnook springs up in celebration.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'The light in Hypnook’s eyes fades as it falls.',''],
 ['role','Power Strike','leap',0,-40,0,0,1.45,'A shadow double strikes in unison with Hypnook.','D']
];
const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15 specialty','Level 20','Level 30','Level 40','Level 50 • Once per battle','Level 60 specialty','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Attacker role'];
const timings={8:[0,212,437],11:[0,196],13:[0],14:[0,498]};
const ends=[2100,1060,1130,846,1250,1110,910,1030,1580,940,1070,1180,1670,1430,1630,3530,1325,760,1212,2400,2312,1190];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[16,18].includes(i),guard=i===16,land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3,20:3.4})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],13:['Resonance Burst'],8:['Razor Arc']})[i]||[]}
});
const tau=Math.PI*2,white='#f8ffff',clamp=u=>Math.max(0,Math.min(1,u));
const ease=(t,a,b)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)};
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const random=n=>((Math.sin(n*36.153+4.78)*43232.2)%1+1)%1;
const sizeOf=r=>r?324:327;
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


// Coordinates follow each painted head. Reset the local transform at the pupils
// to keep the catchlights still while the irises turn in opposite directions.
const aura=['#f8edff','#c195ff','#7146dc'],emerald=['#d9ffb6','#66ffad','#3edbda'];
const eyeSpec=[
 {scale:.85, centers:[[240,591],[398,618]],clip:[
 [[214,512],[254,552,281,635],[270,681,204,704,178,634],[156,544,214,512]],
 [[345,637],[410,565,482,554],[556,590,517,712,437,714],[354,714,345,637]]]},
 {scale:.855, centers:[[378,481],[561,506]],clip:[
 [[422,501],[415,541,379,556,341,536],[297,510,289,441,317,404],[333,384,353,378,373,397],[397,421,400,451,422,501]],
 [[488,499],[536,461,580,431],[647,397,696,472,666,528],[633,596,506,607,488,515]]]}
];
function coil(g,r,phase,pol,clr,width,turns=2.3){
 const a=[];for(let j=0;j<=112;j++){
  let u=j/112,t=(u*turns*tau+phase)*pol;
  a.push([r*u*Math.cos(t),r*u*Math.sin(t)])
 }line(g,a,clr,width)
}
function iris(c,r,k,x,y,s,t,a,phase,shade=false){
 if(a<.007||k===11||k===10)return;
 const p=anchors[+r][k],spec=eyeSpec[+r],cols=r?emerald:gold;
 c.save();c.translate(x,y);c.scale(-s,s);c.globalAlpha*=clamp(a);
 for(let j=0;j<2;j++){
  const u=p.eyes[j][0]-627,v=p.eyes[j][1]-627,[cx,cy]=spec.centers[j],sign=j?1:-1;
  c.save();c.translate(u,v);c.rotate(p.angle);c.scale(spec.scale,spec.scale);
  c.save();c.translate(-cx,-cy);
  c.beginPath();
  for(const q of spec.clip[j]){
    if(q.length===2)c.moveTo(...q);else if(q.length===4)c.quadraticCurveTo(...q);else c.bezierCurveTo(...q)
  }
  c.closePath();c.clip();c.translate(cx,cy);
  const glow=c.createRadialGradient(0,0,4,2,2,125);
  if(r){
   glow.addColorStop(0,'#f4ff9a');glow.addColorStop(.44,'#69ff78');glow.addColorStop(.86,'#38ffee');glow.addColorStop(1,'#0c9b9b')
  }else{
   glow.addColorStop(0,'#fffccb');glow.addColorStop(.63,'#ffcb37');glow.addColorStop(1,'#ee6a18')
  }
  c.fillStyle=glow;c.fillRect(-160,-160,320,320);
  if(!shade){
   if(r){
    c.scale(j?1:.84,1);coil(c,161,phase+.45,sign,'#2c103f',23,3.34);
    oval(c,0,0,6,6,'#1f103b')
   }else{
    for(let n=0;n<5;n++){
      const rad=16+((n-phase/tau+25)%5)*29;
      oval(c,0,0,rad,rad,'#5a2516',6);
      c.beginPath();c.arc(0,0,rad+5,sign*phase+n*1.4,sign*phase+n*1.4+1.75);
      c.lineWidth=6;c.strokeStyle='#fffbbc';c.stroke()
    }
    oval(c,0,0,18,22,'#261022')
   }
   oval(c,-13,-23,10,12,white);
  }
  c.restore();halo(c,0,0,143,cols[1],shade?'8a':'38');c.restore()
 }
 c.restore();
}
function shade(c,sheet,r,k,x,y,opacity,z,t){
 if(opacity<.01||!sheet)return;
 const tile=r?300:448,pad=r?2:3,dim=tile-pad*2,w=sizeOf(r)*z,ss=w/1254;
 const u=[2,3,6,13,7].indexOf(k);
 c.save();c.globalAlpha*=opacity;
 halo(c,x,y,w*.59,'#9565ec','60');
 c.save();c.translate(x,y);c.scale(-1,1);
 c.drawImage(sheet,u*tile+pad,3*tile+pad,dim,dim,-w/2,-w/2,w,w);c.restore();
 iris(c,r,k,x,y,ss,t,1,0,true);
 for(let q=0;q<6;q++){
  let v=((t+4000)/400+random(q))%1;
  star(c,x+z*(random(q+38)-.5)*208,y+z*(77-v*166),Math.sin(v*Math.PI),5,'#dfbdff',v*2)
 }c.restore()
}
function slice(c,x,y,t,n,col,z=1){
 if(t< -47||t>235)return;
 const v=clamp((t+47)/218);
 place(c,x,y,pulse(t,-47,3,73,231),n===1?-.77:n===2?-.23:.53,z,()=>{
   for(let d=-1;d<=1;d++){
     const dx=d*26,b=98;
     c.save();c.translate(dx,d*9);c.beginPath();
     c.moveTo(-38,-b);c.quadraticCurveTo(67,-7,6,113*v+10);c.quadraticCurveTo(39,-6,-38,-b);c.closePath();
     c.strokeStyle=col[2];c.lineWidth=6;c.stroke();c.fillStyle=col[0];c.fill();
     c.beginPath();c.moveTo(-24,-69);c.quadraticCurveTo(41,0,10,95*v);c.lineWidth=4;c.strokeStyle=white;c.stroke();c.restore()
   }
 })
}
function ripple(c,x,y,t,z,col){
 if(t<0||t>=360)return;
 const p=t/360;
 place(c,x,y,(1-p)**1.3,0,z,()=>{
   oval(c,0,0,20+149*Math.sqrt(p),6+19*p,col[0],4*(1-p));
   for(let i=-4;i<=4;i++){
    const h=(16+random(i+11)*48)*Math.sin(p*Math.PI);
    point(c,[i*15,1,i*27,-h,i*15+10,0],col[1]+'ac')
   }
 })
}
function bolt(g,from,t,col,z,sharp=false){
 if(t< -213||t>75)return;
 const p=clamp(1+t/213),start=from,goal=[752,343];
 const pt=v=>[mix(start[0],goal[0],v),mix(start[1],goal[1],v)-(sharp?0:18)*Math.sin(v*Math.PI)];
 const [x,y]=pt(p),angle=Math.atan2(goal[1]-start[1],goal[0]-start[0]);
 place(g,x,y,pulse(t,-213,-164,7,72),angle,z,()=>{
  const len=Math.min(209,p*345);
  const a=g.createLinearGradient(-len-1,0,10,0);
  a.addColorStop(0,col[1]+'00');a.addColorStop(1,col[1]+'df');
  point(g,[-len,9,-5,-29,8,0,-4,30],a);
  if(!sharp)for(let j=0;j<2;j++){
    let pts=[];
    for(let n=0;n<=28;n++){let v=n/28;pts.push([-v*len,(23+12*v)*Math.sin(t/68-v*8.6+Math.PI*j)+10*v])}
    line(g,pts,col[j],4)
  }
  halo(g,0,0,77,col[1],'ca');
  if(sharp){
   point(g,[-147,-5,-24,-18,53,0,-24,18,-122,6],col[1]);
   point(g,[-88,-3,44,0,-88,6],white);oval(g,-25,0,12,43,white,3)
  }else{
   oval(g,0,0,32,32,col[2]);oval(g,0,0,31,31,col[0],3);
   oval(g,0,0,16,51,col[0],3,t/146);oval(g,0,0,48,14,col[1],4,t/146);
   star(g,0,0,1,19,white,t/91)
  }
 })
}
function voice(c,src,d,col,small){
 if(d< -226||d>609)return;
 const [a,b]=src,x1=751,y1=337,theta=Math.atan2(y1-b,x1-a),length=Math.hypot(y1-b,x1-a);
 place(c,a,b,pulse(d,-226,-145,small?41:291,small?228:487),theta,1,()=>{
  const hi=clamp((d+226)/226),lo=clamp((d-15)/314);
  const z=small?.58:1;
  if(hi>lo){
    for(let j of [-1,1]){
      let pts=[];
      for(let n=0;n<=94;n++){
       const v=lo+(hi-lo)*n/94;
       pts.push([v*length,z*j*Math.sin(48*v-d/33)*(10+25*v)*Math.cos(12*v-d/109)])
      }
      line(c,pts,j===1?col[0]:col[1],3);
    }
  }
  for(let j=0;j<(small?3:6);j++){
   const v=(d+226-j*53)/226;
   if(v<0||v>1.2)continue;
   const h=z*(15+v*78);
   place(c,v*length,0,pulse(v,0,.13,.87,1.2),0,1,()=>{
    oval(c,0,0,h*.34,h,col[1]+'19');oval(c,0,0,h*.34,h,col[1],7);oval(c,3,0,h*.34,h,col[0],2);
   })
  }
  if(!small&&d>=0)for(let j=0;j<4;j++){
   const u=(d-46*j)/325;if(u<0||u>=1)continue;
   let h=(82-65*u);
   place(c,(1-u)*length,0,pulse(u,0,.07,.81,1),0,1,()=>{
     oval(c,0,0,h*.31,h,aura[1],6);oval(c,-4,0,h*.31,h,white,2)
   })
  }
 })
}
function spell(c,src,d,col){
 const [x,y]=src;
 if(d< -196||d>1070)return;
 for(let j=0;j<7;j++){
   const p=(d+188-105*j)/239;if(p<0||p>=1)continue;
   const h=15+58*p;
   place(c,mix(x,777,p),mix(y,318,p)-13*Math.sin(p*Math.PI),Math.sin(p*Math.PI)**.6,0,1,()=>{
     oval(c,0,0,h*.4,h,col[1]+'24');oval(c,0,0,h*.4,h,col[1],5);
     oval(c,0,0,h*.3,h*.77,col[0],2);star(c,0,h,1,6,white,p*5)
   })
 }
 const v=pulse(d,-21,114,622,1064);
 place(c,765,302,.88*v,0,.55+.45*v,()=>{
   halo(c,0,0,120,col[1]);oval(c,0,0,72,72,'#23193698');
   oval(c,0,0,74,74,col[0],3);coil(c,68,d/125,1,col[1],10,2.42);coil(c,68,d/125,1,white,2,2.42);
   for(let n=0;n<3;n++){
     let angle=tau*n/3+d/230;
     star(c,92*Math.sin(angle),92*Math.cos(angle),1,9,col[0],angle);
   }
 })
}
function dial(c,x,y,t,a,col){
 place(c,x,y,.95*a,0,.76+.24*a,()=>{
   halo(c,0,0,184,aura[1],'6d');
   oval(c,0,0,141,141,col[1]+'15');oval(c,0,0,142,142,col[1],5);
   oval(c,0,0,134,134,white,1.8);
   for(let i=0;i<12;i++){
    place(c,0,0,1,i*tau/12,1,()=>{
     point(c,[0,-130,4,-123,0,i%3?-113:-103,-4,-123],i%3?col[0]:white);
    })
   }
   for(let j=0;j<2;j++){
    const b=1-j*.38;
    place(c,0,0,1,-4.1*(t/1070)**2*b+(j?1.83:0),b,()=>{
     point(c,[-4,18,-6,-80,0,-114,6,-80,4,18],col[0]);
    })
   }
   star(c,0,0,1,14,white,t/448)
 })
}


// World coordinates are shared by both combatants. The game scales horizontal
// travel to match the separation of its slots, but keeps local poses square.
function sample(i,ms,radiant=false){
 const r=radiant,sc=sizeOf(r)/1254,m=moves[i],hit=ms-m.land,last=m.hits.at(-1)||0,pass=[],over=[],col=r?emerald:gold,at=anchors[+r];
 const base=524-sc*(r?564:563),win=(...v)=>pulse(ms,...v);
 let k=0,x=300,y=base,ghost=0,charge=0,phase=ms/147;
 const offset=(q,key='hand')=>[(627-at[q][key][0])*sc,(at[q][key][1]-627)*sc];
 const pos=(q,key)=>{let [u,v]=offset(q,key);return [x+u,y+v]};
 const eyes=q=>[x+(627-(at[q].eyes[0][0]+at[q].eyes[1][0])/2)*sc,y+((at[q].eyes[0][1]+at[q].eyes[1][1])/2-627)*sc];
 const sing=(q,dt=0)=>{charge=win(19,158,442+dt,723+dt);phase=q/185+Math.pow(Math.max(0,q)/440,2)*1.7};
 if(ms<0||i===0){
   if(i===0&&ms>=0){
    const t=ms%2100;k=t>594&&t<1096?14:0;
    y-=3*pulse(t,429,682,893,1180);
    charge=.56*pulse(t,319,755,1213,1730);phase=t/293;
   }
 }else if(m.kind==='leap'){
   const combo=i===8||i===14,short=i===3||i===6,heavy=i===4||i===21,high=i===9||i===10||i===14;
   const tip=(q=3)=>clamp((706-offset(q)[0]-300)/340)*340+300;
   const x1=tip(),x2=tip(13),peak=short?17:heavy?69:high?58:62;
   const firstY=heavy?base-4:high?base-64:short?base-3:base-35;
   const secondY=base-(i===8?18:3),act=hit-last;
   const end=combo?last+425:438;
   const p=short?-119:-235;
   let keys=[[-340,300,base],[p,284,base],[(p-10)*.51,424,base-peak],[0,x1,firstY]];
   if(combo)keys.push([58,x1-6,firstY+4],[last*.44,411,base-15],[last*.56,412,base-20],[last-95,511,base-70],[last,x2,secondY]);
   keys.push([last+69,(combo?x2:x1)-11,(combo?secondY:firstY)+3],[last+228,427,base-(short?18:48)],[end-91,299,base-1],[end,300,base]);
   [x,y]=track(hit,keys);
   if(hit<p)k=ms<34?0:1;
   else if(hit< -85)k=2;
   else if(hit<92)k=3;
   else if(combo&&act< -98)k=hit<168?2:hit<last*.56?1:2;
   else k=act<93?13:act<262?2:act<431?4:0;
   const swoosh=pulse(hit,p,p+72,-38,34)+(combo?pulse(act,-210,-140,-53,28):0);
   if(!short)ghost=.71*swoosh;
   pass.push(c=>{lines(c,x-4,y,swoosh*.78,i===9?aura:col,short?.64:1);ripple(c,298,516,hit-p,.53,aura)});
   if(i===8||i===21){
     const sync=i===21,dt=hit-(sync?0:212),z=sync?.81:.84;
     const v=pulse(dt,sync?-322:-487,sync?-119:-284,114,294);
     let [sx,sy]=sync?track(dt,[[-310,293,base],[-155,390,290],[0,495,283],[188,395,297],[324,300,base]]):track(dt,[[-491,300,base],[-273,281,283],[-171,368,290],[0,615,base-62],[71,609,base-57],[200,414,273],[330,300,base]]);
     pass.push((c,sheet)=>{lines(c,sx-4,sy,v*.56,aura,.68);shade(c,sheet,r,dt< -101||dt>122?2:13,sx,sy,v*.96,z,ms)});
     if(sync)over.push(c=>{bolt(c,[sx+92,sy-11],dt,aura,.59,true);slice(c,711,305,dt,1,aura,.76)});
   }
   for(let [j,off] of m.hits.entries()){
     const code=m.chain[j],t=hit-off,impactX=j===1&&i===8?714:709;
     const targetY=code==='C'?312:Math.max(286,Math.min(435,(j?secondY:firstY)+offset(j?13:3)[1]));
     const colour=code==='C'||i===9?aura:col,factor=short?.55:code==='D'?1.03:.81;
     over.push(c=>{
      slice(c,impactX,targetY,t,code==='U'||code==='C'?1:code==='D'?2:0,colour,factor);
      burst(c,impactX+14,targetY,t,colour,factor*.91);
      if(code==='D')ripple(c,734,513,t,.93,colour)
     })
   }
   pass.push(c=>ripple(c,305,517,act-287,.48,col));
 }else if(m.kind==='blast'){
   const tiny=i===11,sharp=i===5;
   k=ms<36?0:ms<125?8:hit-last<116?6:hit-last<267?14:0;
   x+=19*win(39,131,167,353)-15*win(202,314,347+last,568+last);
   sing(ms,last);y-=5*charge;
   const [sx,sy]=pos(6),pt=[Math.min(sx+18,460),Math.min(sy,425)];
   const [fx,fy]=pos(8);
   const pt0=[mix(fx,pt[0],ease(ms,66,148)),mix(fy,pt[1],ease(ms,66,148))];
   over.push(c=>gather(c,...pt0,ms,win(20,127,178+last,298+last),aura,tiny?.7:1.11));
   for(const d of m.hits){
     const t=hit-d;
     over.push(c=>{
      bolt(c,pt,t,sharp?sky:aura,tiny?.7:sharp?1:1.13,sharp);
      burst(c,761,343,t,sharp?sky:aura,tiny?.63:1.05)
     })
   }
 }else if(m.kind==='sonic'){
   const small=i===7;
   k=ms<33?0:ms<117?1:hit<(small?122:448)?7:hit<(small?305:669)?14:0;
   x-=11*win(10,100,121,182);x+=17*win(112,188,small?347:661,small?529:931);
   sing(ms,small?0:325);let src=pos(7,'mouth');
   over.push(c=>{
    place(c,...src,win(102,142,small?237:544,small?372:751),0,1,()=>{
     halo(c,0,0,35,sky[1]);star(c,0,0,1,9,white,ms/66)
    });
    voice(c,src,hit,sky,small);burst(c,766,337,hit,sky,small?.57:.78);
    if(!small){
     burst(c,751,327,hit-325,aura,.75);
     for(let j=0;j<6;j++){
      let u=(hit-122-j*47)/536;if(u<=0||u>=1)continue;
      star(c,mix(777,src[0],u),mix(303,src[1],u)-94*Math.sin(u*Math.PI),Math.sin(u*Math.PI),9,aura[1],u*5);
     }
    }
   })
 }else if(i===12){
   k=ms<41?0:ms<135?8:ms<1261?5:ms<1424?14:0;
   charge=win(42,187,1127,1405);x+=13*charge;y-=7*charge;
   phase=ms/285+Math.min(1,ms/940)**2*11.3+Math.max(0,ms-940)/55;
   let pt=eyes(5);
   pass.push(c=>{
    halo(c,x,y,142,col[1], '29');
    for(let j=0;j<2;j++){
     let u=(ms/711+j*.5)%1;
     place(c,x,507-u*98,Math.sin(Math.PI*u)*.67*charge,0,1,()=>{
      oval(c,0,0,139+u*29,19+u*13,col[1],3)
     })
    }
   });
   over.push(c=>{spell(c,[pt[0]+28,pt[1]],hit,col);burst(c,767,308,hit,col,.6)})
 }else if(i===15){
   k=ms<92?0:ms<467?8:ms<1494?5:ms<1760?8:ms<2227?7:ms<2481?4:ms<2804?14:0;
   charge=win(113,709,2183,2552);
   phase=ms/487+Math.pow(Math.min(1,ms/1983),2)*19;
   y-=23*win(162,1105,1797,2183);
   x+=20*win(1713,1873,1949,2138)-22*win(1995,2091,2176,2317);
   const twins=win(496,986,1937,2276);
   const src=pos(7,'mouth');
   let pts=[];
   over.push(c=>dial(c,718,349,ms-489,win(451,1079,1763,2027),col));
   for(let n=0;n<2;n++){
    const v=win(382+n*131,1116+n*112,1844,2256);
    const px=mix(x,n?484:200,v),py=mix(y,n?320:418,v)+(n?-7:7)*Math.sin(ms/168);
    const pk=ms<947?2:ms<1764?6:7;
    pts.push([px+offset(7,'mouth')[0]*.7,py+offset(7,'mouth')[1]*.7]);
    const layer=n?pass:over;
    layer.push((c,sheet)=>shade(c,sheet,r,pk,px,py,twins*.91,.7,ms))
   }
   over.push(c=>{
    for(let n=0;n<2;n++){
      const p=pts[n];
      gather(c,...p,ms,win(1220,1585,1762,1944),aura,.84);
      bolt(c,p,hit,aura,.83)
    }
    gather(c,...src,ms,win(1283,1741,1852,2056),col,1.03);
    voice(c,src,hit,col,false);burst(c,767,338,hit,col,1.37);
    if(hit>0&&hit<631){
     let t=hit/631;
     place(c,780,350,1-t,0,.3+Math.sqrt(t)*.96,()=>{
      oval(c,0,0,132,132,col[0],5);coil(c,117,-t*9,-1,aura[1],7,2.6)
     })
    }
    for(let j=0;j<6;j++){
     let t=hit-32*j;if(t<0||t>621)continue;
     let u=t/621;
     place(c,725+j*30,264+135*u,Math.sin(u*Math.PI),0,1,()=>{
      point(c,[-12,0,0,11,12,0,12,8,0,21,-12,8],aura[0])
     })
    }
   })
 }else if(i===16){
   k=ms<64?0:ms<176?8:ms<935?9:0;
   let f=win(90,245,777,1153);charge=f*.72;
   x-=12*win(495,585,612,788);
   over.push(c=>place(c,x+146,y-17,f,-.09,.4+.6*f,()=>{
     c.scale(.56,1);halo(c,0,0,209,col[1],'64');
     oval(c,0,0,134,134,aura[2]+'7d');oval(c,0,0,134,134,col[0],5);
     coil(c,129,ms/119,1,col[1],9,2.46);star(c,0,0,1,14,col[0],ms/91);
     oval(c,0,0,120,120,white,2);
     place(c,0,0,win(500,544,603,736),0,1,()=>oval(c,0,0,132,132,'#ffffffa0'))
   }))
 }else if(i===17){
   k=ms<185?10:ms<338?4:0;x-=29*win(0,65,130,353);y-=14*win(0,51,111,244)
 }else if(i===18){
   k=ms<53?0:ms<192?1:ms<807?8:0;
   let w=win(12,238,654,1081);charge=.42*w;
   over.push(c=>mend(c,x,y,w,ms))
 }else if(i===19){
   k=ms<87?0:ms<241?1:ms<600?12:ms<745?4:12;
   const u=clamp((ms-213)/463);y-=206*u*(1-u);
   charge=win(328,536,912,1379);
   over.push(c=>{
    for(let j=0;j<7;j++)star(c,x+(j%2?1:-1)*(94+random(j+9)*51),y-18-random(j)*97,win(220+j*61,352+j*65,566+j*85,1021+j*85),13,col[0],ms/713)
   })
 }else if(i===20){
   k=ms<228?10:ms<360?1:11;x-=27*win(0,70,216,412);
   y-=21*win(0,68,131,316)
 }
 if(charge>0&&k!==9)over.unshift((c,sheet,sx)=>{c.save();c.translate(x,0);c.scale(sx,1);iris(c,r,k,0,y,sc,ms,charge,phase);c.restore()});
 function draw(list){return (g,sheet,sx=1)=>{g.save();for(const f of list)f(g,sheet,sx);g.restore()}}
 return {i,k,x,y,radiant,ms,ghost,focus:c=>iris(c,r,k,x,y,sc,ms,charge,phase),under:draw(pass),over:draw(over)}
}


function localScale(g){
 // Horizontal travel follows the distance between opponents. Local eye
 // anchors stay in the isotropic coordinate system of the painted pose.
 const t=g.getTransform?.();
 return t?.a?Math.abs(t.d/t.a):1;
}
function rig(radiant=false){
 const width=sizeOf(radiant),dim=radiant?296:442;
 return {name:'Hypnook',radiant,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
  frame(m,t,g,d,i=m.i,sheet){
    const ms=m.contact?(t<m.contact?t/m.contact*m.land:m.land+(t-m.contact)*(i===15?740:410)):
      i===17?(t-.88)*500:i===20?(t-.68)*850:i===19?t*800:i===0?t*1000:t*505;
    const s=sample(i,Math.round(ms*1e6)/1e6,radiant);
    const detail={draw:s.focus};
    return {detail,ownEffects:true,k:s.k,x:s.x,y:radiant?s.y:s.y+width/2-146,centerY:s.y,width,height:width,rightInset:width/2,hit:m.contact,ghost:s.ghost,under:[()=>s.under(g,sheet)],fx:[()=>s.over(g,sheet,localScale(g))]};
  }}
}
const base=rig();
window.ScanbornStills?.register(base.name,moves,names,base.dims,base.frame,()=>rig(true));
})();
