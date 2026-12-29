// Scanborn #072 · Pangavolt, the Dynamo Pangolin. Timing shared between forms.
(() => {
'use strict';
const anchors=[[{"width":319.8,"tip":[-133.97,37.81],"coil":[77.79,-48.62],"radius":68.07,"bounds":[-154.5,-148.02,154.5,148.02]},{"width":307,"tip":[-113.89,30.81],"coil":[61.07,-55.02],"radius":69.32,"bounds":[-148,-138.65,148,138.65]},{"width":325.9,"tip":[-145.51,20.16],"coil":[55.04,-52.86],"radius":68.67,"bounds":[-157.5,-123.71,157.5,123.71]},{"width":360.75,"tip":[-113.4,-140.42],"coil":[72.27,47.59],"radius":65.8,"bounds":[-152.17,-174.5,152.17,174.5]},{"width":355.21,"tip":[-151.83,28.01],"coil":[81.24,-40.34],"radius":60.51,"bounds":[-172,-110.93,172,110.93]},{"width":396.46,"tip":[-185.62,-25.21],"coil":[105.42,-42.4],"radius":66.46,"bounds":[-192.5,-129.48,192.5,129.48]},{"width":359.56,"tip":[-150.88,132.96],"coil":[68.79,-69.37],"radius":72.84,"bounds":[-174,-145.67,174,145.67]},{"width":258.18,"tip":[-123.5,2.79],"coil":[7.26,2.79],"radius":118.47,"bounds":[-123.5,-122.38,123.5,122.38]},{"width":365.13,"tip":[-161.42,31.73],"coil":[-56.77,23.93],"radius":86.83,"bounds":[-177,-136.37,177,136.37]},{"width":357.5,"tip":[-129.32,-40.23],"coil":[99.43,0],"radius":60.92,"bounds":[-173,-145.99,173,145.99]},{"width":347.67,"tip":[-116.08,-145.83],"coil":[89.25,2.33],"radius":68.83,"bounds":[-167.42,-168,167.42,168]},{"width":361.73,"tip":[-172.28,60.65],"coil":[81.04,-34.89],"radius":57.96,"bounds":[-175.5,-78.89,175.5,78.89]},{"width":258.18,"tip":[-123.5,2.79],"coil":[7.26,2.79],"radius":118.47,"bounds":[-123.5,-122.38,123.5,122.38]},{"width":258.18,"tip":[-123.5,2.79],"coil":[7.26,2.79],"radius":118.47,"bounds":[-123.5,-122.38,123.5,122.38]},{"width":258.18,"tip":[-123.5,2.79],"coil":[7.26,2.79],"radius":118.47,"bounds":[-123.5,-122.38,123.5,122.38]}],[{"width":352.4,"tip":[-155.67,34.21],"coil":[62.16,-62.73],"radius":88.96,"bounds":[-170.5,-158.53,170.5,158.53]},{"width":330.73,"tip":[-136.04,62.74],"coil":[48.08,-59.23],"radius":91.48,"bounds":[-159.5,-155.4,159.5,155.4]},{"width":336.73,"tip":[-143.73,82.72],"coil":[48.69,-41.65],"radius":89.17,"bounds":[-162.5,-143.73,162.5,143.73]},{"width":364.18,"tip":[-112.66,-147.99],"coil":[83.43,26.19],"radius":79.17,"bounds":[-171.13,-176,171.13,176]},{"width":370.54,"tip":[-156.41,37.52],"coil":[91.77,-58.29],"radius":69.26,"bounds":[-179.5,-131.02,179.5,131.02]},{"width":410.02,"tip":[-195.39,12.63],"coil":[108.82,-69.14],"radius":80.56,"bounds":[-199,-152.11,199,152.11]},{"width":382.67,"tip":[-169.17,134.75],"coil":[77,-60.08],"radius":91,"bounds":[-185.5,-154.58,185.5,154.58]},{"width":269.52,"tip":[-129,-9.79],"coil":[-6.91,-9.79],"radius":129,"bounds":[-129,-128.42,129,128.42]},{"width":379.29,"tip":[-181.74,25.96],"coil":[-60.96,16.93],"radius":102.72,"bounds":[-184,-121.91,184,121.91]},{"width":380.19,"tip":[-142.57,-33.51],"coil":[84.08,-68.85],"radius":84.08,"bounds":[-184,-151.71,184,151.71]},{"width":359.92,"tip":[-137.05,-132.88],"coil":[64.36,-63.76],"radius":82.23,"bounds":[-174,-157.91,174,157.91]},{"width":390.45,"tip":[-184.92,69.85],"coil":[109.35,-12.6],"radius":74.43,"bounds":[-189.5,-88.17,189.5,88.17]},{"width":269.52,"tip":[-129,-9.79],"coil":[-6.91,-9.79],"radius":129,"bounds":[-129,-128.42,129,128.42]},{"width":269.52,"tip":[-129,-9.79],"coil":[-6.91,-9.79],"radius":129,"bounds":[-129,-128.42,129,128.42]},{"width":269.52,"tip":[-129,-9.79],"coil":[-6.91,-9.79],"radius":129,"bounds":[-129,-128.42,129,128.42]}]];
const names=["Watch","Set","Brace","Lift","Run","Strike","Ground","Roll","Capacitor","Recoil","Roar","Rest","Roll II","Roll III","Roll IV"];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Pangavolt shifts its weight and raises its claws.',''],
 ['physical','Quarry Claw','claw',1,20,100,5,1,'Drive a heavy claw into the target to gain 20 Signal.','H'],
 ['energy','Arc Lash','lash',1,-35,95,5,1,'Lightning from the tail has a 20% chance to paralyse.','W'],
 ['jab','Quick Jab','jab',0,5,100,5,.6,'A short priority jab builds 5 Signal.','H'],
 ['slam','Surge Slam','slam',1,10,80,12,1.5,'Bring both claws down to gain 10 Signal.','D'],
 ['breaker','Rift Breaker','break',1,-55,90,5,1.55,'Drive a shoulder through Guard with a piercing blow.','B'],
 ['spark','Dynamo Tap','tap',5,35,100,5,.55,'A light claw strike winds the coil and builds 35 Signal.','H'],
 ['wave','Energy Ripple','ripple',10,10,95,5,.55,'Send a low current across the ground to gain 10 Signal.','W'],
 ['cleave','Razor Arc','arc',15,-15,95,30,1.15,'Two crossing slashes share a 30% critical chance.','LR'],
 ['dash','Flash Strike','dash',20,-20,95,5,1.1,'Spring forward with a priority strike.','H'],
 ['breach','Guard Split','split',30,-25,100,5,1.05,'Pierce Guard to keep 80% of the damage.','B'],
 ['rush','Relay Guard','relay',40,-40,90,5,.54,'Strike with priority. The first hit raises both defences.','W'],
 ['special','Plate Reset','reset',50,0,0,0,0,'Recover 20% of maximum HP and guard the next hit.',''],
 ['burst','Resonance Burst','burst',60,-55,85,10,1.45,'An electrical blast has a 20% chance to paralyse.','W'],
 ['crash','Titan Crash','crash',80,-65,80,15,2.4,'Curl into a ball and drop onto the target at low priority.','D'],
 ['surge','Closed Circuit','surge',0,0,0,0,2,'One Thunder hit raises both of Pangavolt’s defences a stage.','G'],
 ['guard','Guard','guard',0,30,0,0,0,'Lock the forearm plates together to gain 30 Signal.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Pangavolt reels back, then digs in its heels.',''],
 ['heal','Healing','heal',0,0,0,0,0,'A healing pulse travels up the scales.',''],
 ['win','Victory','win',0,0,0,0,0,'Pangavolt raises a claw and calls across the ravine.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'Its legs buckle and the heavy tail drops to the ground.',''],
 ['role','Fortify','fortify',0,-40,0,0,0,'Spend 40 Signal to guard and recover 15 Signal.','']
];


const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5 specialty','Level 10','Level 15','Level 20','Level 30','Level 40 specialty','Level 50 • Once per battle','Level 60','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Tank role'];
const timings={8:[0,208],15:[0]};
const ends=[2100,1510,1360,814,1190,1130,950,1080,1500,948,1060,1260,1550,1740,1550,3600,1325,760,1212,2010,2050,1450];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[12,16,18,21].includes(i),guard=[12,16,21].includes(i),land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3.0,20:3.1})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,refund:i===21?15:0,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],6:['Signal Tap'],11:['Pulse Rush']})[i]||[]}
});
const tau=Math.PI*2,white='#f8ffff',clamp=u=>Math.max(0,Math.min(1,u));
const ease=(t,a,b)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)};
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const random=n=>((Math.sin(n*36.153+4.78)*43232.2)%1+1)%1;
const sizeOf=(r,k)=>anchors[+r][k].width;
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

function badgeMark(c,x,y,size,p){
 place(c,x,y,1,0,size,()=>{
  for(let i=0;i<4;i++){
   point(c,[0,-36,6,-8,0,0,-6,-8],p[1]);c.rotate(Math.PI/2);
  }
  star(c,0,0,1,18,p[0]);oval(c,0,0,18,18,p[0],2)
 })
}
function shield(c,x,y,t,a,p,b,size=1,shatter=false){
 if(!a)return;
 const f=shatter?ease(t,0,256):0;
 place(c,x,y,a,0,size,()=>{
  halo(c,0,0,133,p[1]);
  for(let side of [-1,1])place(c,side*f*61,2*f,1,side*f*.61,1,()=>{
   const verts=[[0,-107],[side*60,-73],[side*50,23],[side*37,62],[0,99]];
   point(c,verts.flat(),p[2]+'bc');line(c,verts,b[1],10);line(c,verts,b[0],4);
   line(c,verts.map(([a,b])=>[a*.8,b*.8]),p[1],4)
  });
  if(!shatter||t<8)badgeMark(c,0,-12,1.43,p);
 })
}
function rubble(c,x,y,t,p,size=1){
 if(t<0||t>580)return;
 const v=t/580;
 place(c,x,y,1-ease(v,.38,1),0,size,()=>{
   oval(c,0,0,19+165*v,8+20*v,p[0],4*(1-v));
   oval(c,0,3,21+154*v,4+12*v,p[1],3*(1-v));
   for(let i=0;i<16;i++){
    const a=(i%2?1:-1)*(15+v*(62+125*random(i+2))),b=-4*v*(1-v)*(17+53*random(i+6));
    oval(c,a,b,(1-v)*4,(1-v)*(4+10*random(i+1)),i%2?p[0]:p[1],0,a*.013)
   }
 })
}
function blades(c,x,y,d,turn,p,scale=1){
 place(c,x,y,pulse(d,-138,-28,45,216),turn,scale,()=>{
  const u=ease(d,-119,104),v=1-u;
  for(let i=0;i<2;i++){
   c.fillStyle=i?white:p[1];c.beginPath();c.moveTo(-118+u*36,82);
   c.quadraticCurveTo(23,-11+v*20,83,-126+v*18);
   c.quadraticCurveTo(16+i*22,-5+v*20,-118+u*36,82);c.fill()
  }
 })
}
// A tapered ink stroke, never a rotation of the creature image.
function swipe(c,x,y,a,turn,w,h,p,reverse=false,wide=1){
 place(c,x,y,a,turn,1,()=>{
   c.scale(1,reverse?-1:1);
   for(let i=0;i<3;i++){
    c.beginPath();c.moveTo(-w*.62,h*.72);c.bezierCurveTo(-w*.23,-h*1.19,w*.23,-h*1.23,w*.62,-h*.51);
    const depth=[.62,.36,.13][i]*wide;
    c.bezierCurveTo(w*.25,-h*(1.05-depth),-w*.19,-h*(1.27-depth),-w*.62,h*.72);
    c.fillStyle=i===2?white:i===1?p[0]:p[1];c.fill()
   }
 })
}
const violet=['#ffeaff','#ec76ff','#7823ed'],silver=['#edfcff','#8ec6ff','#444fa7'],volts=['#fffdd3','#ffe644','#fc7907'],bronze=['#ffedbe','#f89a50','#90412a'];
// Branching light paths use a deterministic frame clock so scrubbing reproduces each spark.
function arc(c,X,Y,x,y,t,p,amplitude,a=1,w=4,frequency=11,salt=23,fork=false){
 if(a<.005)return;
 const dx=x-X,dy=y-Y,len=Math.hypot(dx,dy);if(len<2)return;
 const nx=-dy/len,ny=dx/len,seed=Math.floor(t/49)*51+salt;
 let path=[[X,Y]];
 for(let j=1;j<frequency;j++){
  const v=(j-.32+.64*random(j+seed+31))/frequency;
  const d=amplitude*(.2+.8*random(j+seed))*Math.sin(Math.PI*v)**.5*(j%2?1:-1);
  path.push([X+v*dx+d*nx,Y+v*dy+d*ny])
 }
 path.push([x,y]);
 c.save();c.globalAlpha*=clamp(a);
 line(c,path,p[2]+'78',w*3.4);line(c,path,p[1],w*1.95);
 line(c,path,p[0],w*.9);line(c,path,white,w*.49);
 if(fork)for(let j=2;j<frequency-1;j+=4){
  const [u,v]=path[j],off=(j%3?1:-1)*(12+random(j)*29);
  line(c,[[u,v],[u+dx*.09+nx*off*.65,v+dy*.09+ny*off*.65],[u+dx*.07+nx*off*.71,v+dy*.07+ny*off*.71],[u+dx*.16+nx*off,v+dy*.16+ny*off]],p[0],w*.52)
 }
 c.restore()
}
function shock(c,x,y,t,p,size=1){
 if(t<0||t>=505)return;
 let u=t/505,d=1-(1-u)**3;
 place(c,x,y,1-ease(u,.34,1),0,size,()=>{
  oval(c,0,0,7+198*d,3+38*d,p[1],5*(1-u));
  oval(c,0,0,7+197*d,3+37*d,white,2*(1-u));
  for(let j=0;j<16;j++){
   const a=tau*j/16,dx=(56+120*d)*Math.cos(a),dy=(8+23*d)*Math.sin(a);
   point(c,[dx*.43,dy*.43,dx-6,dy+3,dx*1.27,dy*1.27,dx+6,dy-3],j%2?p[0]:p[1])
  }
 })
}
function stone(c,x,y,t,p,s=1,count=18){
 if(t<0||t>600)return;
 for(let j=0;j<count;j++){
  const v=(t-random(j)*49)/(328+192*random(j+88));
  if(v<0||v>=1)continue;
  const u=(j%2?-1:1)*(14+v*(48+136*random(j+51))),h=-v*(1-v)*(97+413*random(j+20));
  place(c,x+s*u,y+h*s,1-ease(v,.62,1),v*6+j,s*(.5+.77*random(j+19)),()=>{
   point(c,[-9,-2,1,-12,10,-6,5,8,-4,10],'#1d1939');
   point(c,[-9,-2,1,-12,10,-6,2,-4,-4,6],p[2]);point(c,[-9,-2,1,-12,10,-6,1,-8],p[0])
  })
 }
}
function windCoil(c,coil,R,t,start,duration,p,r,a){
 if(a<.005)return;
 const [x,y]=coil,loops=r?2:1.08,prog=ease(t,start,start+duration);
 if(!prog)return;
 const pointAt=k=>{
  const ang=1.5+k*loops*tau;
  const rad=R*(1.085-.99*k);
  return [x+Math.cos(ang)*rad,y+Math.sin(ang)*rad*.95]
 };
 c.save();c.globalAlpha*=a;
 const pts=Array.from({length:67},(_,j)=>pointAt(j/66*prog));
 line(c,pts,p[2]+'92',15);line(c,pts,p[1],8);line(c,pts,p[0],3.1);
 const focus=pts.at(-1);
 halo(c,...focus,52,p[1],'eb');star(c,...focus,1,22,p[0],t*.004);
 for(let j=0;j<6;j++){
  const h=pointAt((t/926+j/6)%1*prog);
  star(c,...h,.92,7,p[0],t/280+j);
 }
 c.restore()
}
// Curved shields are assembled from five individual overlapping scale plates.
function plating(c,x,y,t,p,b,a,size=1,slow=false){
 if(a<.004)return;
 const times=[0,80,170,260,370];
 place(c,x,y,a,0,size,()=>{
  for(let j=0;j<5;j++){
   const side=j%2?-1:1,band=2-Math.floor(j/2),v=ease(t,times[j]-108,times[j]+14);
   if(!v)continue;
   const x0=side*band*(34+(1-v)*22),y0=band*band*11-35-(1-v)*48;
   place(c,x0,y0,v,-side*band*.21,1,()=>{
    const path=[[-29,-24],[-6,-43],[25,-32],[32,-7],[19,27],[0,48],[-24,22],[-29,-24]];
    point(c,path.flat(),b[2]+'da');line(c,path,b[1],4);
    point(c,[-26,-22,-4,-39,5,-34,-6,-11,-18,18],b[1]+'aa');
    line(c,[[-24,11],[-2,45],[21,21]],p[0],3);
    if(v<1||t-times[j]<112){halo(c,0,2,43,p[1],'e0');star(c,0,0,.91,18,p[0],0)}
   })
  }
  if(t>368){
   const v=pulse(t,368,419,536,710);
   if(v){star(c,0,-22,v,39,p[0]);halo(c,0,-25,86,p[1],'a1')}
  }
 })
}
function circuit(c,{front,t,d,x,y,k,r,p,b,tip,coil,radius,q}){
 const clicks=[100,315,510,680,815],primed=pulse(t,87,850,1494,1680);
 const ground=490;
 if(!front){
  if(primed>.01){
   place(c,x,512,primed,0,1,()=>{
    oval(c,0,0,146,27,p[2]+'49');oval(c,0,0,151,28,p[1],3);oval(c,0,1,160,30,p[0],1.5);
    for(let j=0;j<15;j++){
     const ang=(j/15+t/2459)*tau;
     oval(c,156*Math.cos(ang),29*Math.sin(ang),6,2,p[0])
    }
   })
   halo(c,...coil,122*primed,p[1],'80')
  }
  if(t>=1720&&t<=2580){
   const a=pulse(t,1717,1820,2230,2540);
   const head=ground+283*ease(t,1720,2050);
   place(c,ground,506,a,0,1,()=>{
    const len=head-ground;
    point(c,[0,-12,len*.5,-25,len,-15,len+26,0,len,13,0,7],p[2]+'ba');
    point(c,[0,-9,len*.52,-14,len,-10,len+15,0,len*.9,6,0,4],p[1]);
    oval(c,len,0,40,10,p[0])
   });
   for(let j=0;j<6;j++){
    const v=t-1720-58*j;
    if(v<0||v>444)continue;
    const gain=pulse(v,0,53,139,404),X=ground+50*j;
    for(let sign of [-1,1]){
     const h=(63+8*j)*gain;
     const pts=[X-23,512,X-36,495-h*.54,X-14,494-h*.53,X-29,502-h,X+13,506-h*.33,X+6,502-h*.3,X+28,516];
     if(sign===1)point(c,pts,p[2]);else point(c,pts.map((n,i)=>i%2?n:n+9),p[1])
    }
   }
  }
  const a=pulse(d,-6,39,201,485);
  if(a){
   place(c,760,371,a,0,1,()=>{
     halo(c,0,0,219,p[1],'d7');
     for(let j=0;j<13;j++){
      const h=126+72*random(17+j),ang=j*tau/13;
      place(c,0,0,.98,ang,1,()=>{
       point(c,[-5,-29,14,-68,-7,-65,4,-h,-26,-55,-5,-55],p[1]);
       point(c,[-10,-34,9,-65,-13,-60,4,-h,-21,-58,-7,-59],p[0])
      })
     }
   })
  }
  if(t>2440)shock(c,310,516,t-2580,p,.89);
  return
 }
 if(t<1002){
  for(let j=0;j<5;j++){
   const ct=clicks[j],a=pulse(t,ct-47,ct,ct+29,ct+163);
   if(!a)continue;
   const ang=1.4+(j/5)*tau;
   const X=coil[0]+Math.cos(ang)*radius*.87*q,Y=coil[1]+Math.sin(ang)*radius*.86;
   place(c,X,Y,a,0,1,()=>{
    halo(c,0,0,55,p[1]);star(c,0,0,1,28,p[1],.24);star(c,0,0,.87,18,p[0],1)
   });
   arc(c,X,Y,coil[0],coil[1],t,p,11,a,3,7,2);
  }
 }
 if(t>=900&&t<1472){
  const a=pulse(t,904,987,1403,1472);
  windCoil(c,coil,radius,t,906,r?459:396,p,r,a);
  for(let j=0;j<5;j++){
   const ang=j*tau/5+t/544;
   arc(c,...coil,coil[0]+Math.cos(ang)*137,coil[1]+Math.sin(ang)*112,t,p,13,a*.76,2.3,8,j*27)
  }
 }
 if(t>=1472&&t<1653){
  const a=pulse(t,1456,1500,1623,1654);
  const x1=x+106*q,x2=x-18*q,Y=tip[1]+6;
  arc(c,...coil,x1,Y,t,p,18,a,4,16,18,true);arc(c,x2,Y,x1,Y,t,p,12,a,5,10,42);
  star(c,x1,Y,a,32,p[0]);star(c,x2,Y,a,27,p[1],.32)
 }
 if(t>1638&&t<1777){
  for(let j=0;j<9;j++){
   const a=pulse(t,1640,1685,1714,1770);
   place(c,418+15*j,506,a,-.22,1,()=>point(c,[-4,-36,0,-238+random(j)*102,6,0],j%2?p[1]:p[0]))
  }
 }
 if(t>=1720&&t<2620){
  const h=ground+284*ease(t,1720,2050),a=pulse(t,1719,1752,2138,2325);
  const Y=499;
  for(let j=0;j<3;j++)arc(c,ground-20,503,h,Y-j*14,t,p,16+j*9,a,5-j,11,j*16,true);
  if(t<2048){star(c,h,Y,a,36,p[0],t/120);halo(c,h,Y,75,p[1])}
  shock(c,467,516,t-1720,p,.52);stone(c,467,513,t-1720,b,.76);
  for(let j=0;j<3;j++){
   const u=pulse(d,-3,21,167-j*14,396+j*13);
   if(!u)continue;
   const ex=752+(j-1)*62,offset=j===1?0:57;
   arc(c,ex,517,ex+86,180+offset,t,p,38,u,j===1?9:4,11,j*74,true)
  }
  if(d>=0){
   shock(c,752,512,d,p,1.12);
   stone(c,752,507,d,b,1.05,27);
   for(let j=0;j<2;j++){
    const v=clamp((d-j*74)/373);
    if(v<=0||v>=1)continue;
    const a=Math.sin(v*Math.PI);
    place(c,760,493-v*266,a,0,1,()=>{
     oval(c,0,0,121+49*v,21+12*v,p[1],6);oval(c,0,0,121+49*v,21+12*v,p[0],2)
    })
   }
  }
 }
 if(t>=2372&&t<2751){
  const u=ease(t,2372,2670),X=mix(755,335,u),Y=426-142*Math.sin(u*Math.PI);
  const a=pulse(t,2372,2443,2642,2750);
  for(let j=0;j<3;j++){
   const r=clamp(u-.19-j*.043);
   arc(c,X,Y,mix(755,335,r),426-142*Math.sin(r*Math.PI),t,p,9,a,4-j,7,33*j)
  }
  star(c,X,Y,a,29,p[0],u*3)
 }
 if(t>=2500){
  const a=pulse(t,2503,2642,3098,3321);
  plating(c,x+51,y+20,t-2640,p,b,a,1.05);
  for(let j=0;j<2;j++){
   let v=clamp((t-2660-j*155)/538);
   if(!v||v>=1)continue;
   const Y=479-v*214;
   place(c,x,Y,Math.sin(Math.PI*v)*.87,0,1,()=>{
     oval(c,0,0,161,26,p[1],4);oval(c,0,0,161,24,p[0],2);
     for(let s of [-1,1])point(c,[s*152,2,s*171,-20,s*190,2,s*171,-8],p[0])
   })
  }
 }
}
function vfx(c,S){
 const {front,id,t,d,x,y,k,r,z,tip,coil,radius,energy,ghost,hitY,p,b,m}=S;
 if(id===15)circuit(c,S);
 if(!front){
  if(ghost)lines(c,x,y,ghost*.79,[9,6].includes(id)?p:b,.81);
  if([3,1,6,8,9,10,5].includes(id))rubble(c,304,516,t-109,b,.55);
  if([4,14].includes(id)){
   rubble(c,716,512,d,b,id===4?.79:1.21);
   if(id===14){
    const a=pulse(d,-27,86,137,339);
    for(let j=-4;j<=4;j++){
     const hh=(144-24*Math.abs(j)+66*random(j+5))*a;
     place(c,738+j*42,506,a,j*.17,1,()=>{
      point(c,[-30,0,-24,-hh*.53,2,-hh,24,-hh*.49,30,0],b[2]);
      point(c,[-24,-hh*.53,2,-hh,-8,-hh*.58,-3,-hh*.12],b[1]);
      point(c,[2,-hh,24,-hh*.49,17,-hh*.47],b[0])
     })
    }
   }
  }
  if(id===18||id===12){
   mend(c,x,377,pulse(t,134,341,727,1112),t);
   shock(c,x,516,t-249,mint,.87)
  }
  if(id===20)rubble(c,x,518,t-905,b,.84);
  if(id===19)rubble(c,323,516,t-607,p,.78);
  if(id===13)halo(c,...coil,pulse(t,164,288,405,706)*149,p[1],'c7');
  return
 }
 if(energy){
  const low=id===7,high=id===13,relay=id===11;
  const src=low?tip:coil,X=src[0],Y=low?489:src[1],u=ease(t,169,340),a=pulse(t,159,231,364,high?600:471);
  const target=[mix(X,742,u),mix(Y,hitY,u)-(id===2?Math.sin(u*Math.PI)*96:0)];
  if(!low&&t<485)windCoil(c,coil,radius,t,relay?79:160,high?195:156,p,r,pulse(t,63,188,343,456));
  if(a){
   if(id===2){
    const mid=[mix(X,target[0],.54),mix(Y,target[1],.54)-64*u];
    arc(c,X,Y,...mid,t,p,15,a,5,10,33);
    arc(c,...mid,...target,t,p,22,a,6,11,11,true)
   }else{
    arc(c,X,Y,...target,t,p,low?18:high?36:16,a,high?11:relay?4:3,14,11,high);
    if(high){
     for(let j of [-1,1]){
      const mid=[mix(X,target[0],.58),mix(Y,target[1],.58)+j*81*u];
      arc(c,X,Y,...mid,t,p,12,a,3,10,j*12);arc(c,...mid,...target,t,p,12,a,3,12,j*5)
     }
    }
   }
   if(!low)star(c,...target,a,high?44:19,p[0],t*.004);
   if(relay||high)for(let j=0;j<3;j++){
    const h=clamp((t-160-j*43)/184);
    if(!h||h===1)continue;
    const scale=h*(high?72:33)+19;
    oval(c,mix(X,742,h),mix(Y,hitY,h),scale*.36,scale,p[1],5,.05)
   }
  }
  if(low)shock(c,737,518,d,p,.71);
  if(relay){
   const v=ease(d,4,317);
   star(c,741-v*366,353+72*Math.sin(Math.PI*v),Math.sin(Math.PI*v),16,p[0],v*2);
   plating(c,x+47,y+35,d-167,p,b,pulse(d,109,201,542,773),.81)
  }
 }
 if([1,3,5,6,8,9,10].includes(id)){
  const a=pulse(t,148,237,341,460),u=pulse(d,-135,-6,14,166);
  if([5,10].includes(id))shield(c,743,369,d,pulse(d,-224,-121,12,244),b,p,1,true);
  if(id===8){blades(c,742,366,d,.05,b);blades(c,749,373,d-208,1.45,p)}
  if(id===1||id===10){
   for(let j=-1;j<2;j++)swipe(c,741+j*17,hitY+j*24,u,id===1?-.69:1.19,197,44,b,false,.82);
   if(id===1)stone(c,738,425,d,b,.64,12)
  }
  if(id===3||id===9||id===5){
    if(id===5)swipe(c,715,hitY,u,1.44,236,87,b);
    else swipe(c,717,hitY,u,id===3?.14:-.27,id===3?105:229,53,id===9?p:b)
  }
  if(id===6){
   const v=ease(d,4,323);
   for(let j=0;j<6;j++){
    const s=clamp((d-36*j)/351);
    if(s>0&&s<1)star(c,mix(751,366,s),364-103*Math.sin(Math.PI*s)+33*s,Math.sin(s*Math.PI),12,p[0],s*4)
   }
   if(k===8)windCoil(c,coil,radius,t,501,178,p,r,pulse(t,507,552,651,713))
  }
  star(c,...tip,a,id===1?28:16,id===6?p[0]:b[0],.28)
 }
 if(id===4||id===14){
  stone(c,720,501,d,b,id===14?1.08:.87);shock(c,724,518,d,b,id===14?1.25:.86);
  if(id===14&&t>=120&&t<341){
   for(let j=0;j<5;j++)place(c,x-70+j*36,y+21,pulse(t,128,220,287,340),-.23,1,()=>point(c,[-6,-30,1,-131-j%2*13,6,-40],b[0]))
  }
 }
 if([12,16,21].includes(id)){
  const a=pulse(t,138,283,641,952);
  if(id===12){
    gather(c,x-9,354,t,pulse(t,184,341,676,1018),mint,.81);
    if(k===8)windCoil(c,coil,radius,t,891,172,mint,r,.96)
  }
  if(id===21){
   if(k===8)windCoil(c,coil,radius,t,194,317,p,r,.82);
   plating(c,coil[0]+21,coil[1]+16,t-161,p,b,pulse(t,188,386,683,827),.82);
  }
  shield(c,444,386,t,a*(id===21?.59:1),id===12?mint:b,p,id===12?.89:id===21?1.14:.98);
  burst(c,465,370,t-520,id===12?mint:p,.63);
 }
 if(id===17)burst(c,395,374,t,b,.7);
 if(id===18)gather(c,x+4,378,t,pulse(t,128,371,586,981),mint,.59);
 if(id===19){
  shock(c,339,522,t-613,p,.87);
  if(k===10){
   const age=t<1520?t-926:t-1660;
   const a=pulse(age,0,93,200,371);
   star(c,...tip,a,26,p[0],.17);arc(c,...coil,...tip,t,p,17,.83*a,3,15,20,true);
   for(let j=0;j<21;j++){
    const u=clamp((age-j*4)/463);
    const X=x+(j%2?1:-1)*(46+118*random(j)),Y=484-(108+196*random(j+41))*u;
    star(c,X,Y,Math.sin(u*Math.PI),6+8*random(j+55),j%2?p[0]:b[0],1.84*u)
   }
  }
 }
 if(m.land)for(const off of m.hits){
  c.save();c.translate(749,hitY+(off?16:0));if(hitY>411)c.scale(1,.52);
  burst(c,0,0,d-off,energy||id===15||id===6?p:b,id===15?1.16:id===14||id===13?1.05:[3,6,7,11].includes(id)?.56:.76);
  c.restore()
 }
}

// All timings are relative to action activation. Motion between drawings only
// changes stage position and uniform perspective, never the shape of a creature.
function sample(i,ms,radiant=false){
 const r=!!radiant,m=moves[i],end=m.end,p=r?violet:volts,b=r?silver:bronze,A=anchors[+r];
 const id=ms<0||(![19,20].includes(i)&&ms>=end)?0:i;
 const t=id===0?((ms-(ms>=end&&i?end:0))%2100+2100)%2100:Math.min(ms,end),d=t-m.land;
 const cels=(...keys)=>{let k=0;for(let j=0;j<keys.length&&t>=keys[j];j+=2)k=keys[j+1];return k};
 let k=0,ghost=0,x=307,h=0,z=1;
 const go=(...keys)=>{[x,h,z]=track(t,[[0,307,0,1],...keys,[end,307,0,1]])};
 const energy=[2,7,11,13].includes(id);
 switch(id){
  case 0:
   k=cels(0,0,597,1,1018,0,1645,1,1889,0);if(k===1)x+=r?5:2;
   break;
  case 1:case 3:case 5:case 6:case 9:case 10:{
   const quick=id===9||id===3||id===6,breaks=id===5||id===10;
   k=quick?cels(0,1,92,2,158,4,240,5,397,4,526,1,659,0):
    cels(0,1,73,2,147,4,236,breaks?8:5,295,id===5?8:5,436,4,570,2,713,1,865,0);
   if(id===6&&t>508)k=cels(508,8,701,1,812,0);
   if(id===1&&t>850)k=cels(850,0,1080,1,1260,0);
   if(id===5&&t>=160&&t<276)k=cels(160,7,218,12);
   const pos=(breaks?753:742)+A[id===5?8:5].tip[0],jump=id===9?44:id===3?16:9;
   go([91,279,0,.98],[167,344,5,.96],[249,pos-76,jump+12,.98],[340,pos,jump,1],[392,pos+3,0,1],[524,448,17,.94],[660,298,0,.99],[757,308,0,1]);
   ghost=pulse(t,114,249,335,450)*(id===9?1:.6);break
  }
  case 2:case 7:case 11:case 13:{
   k=cels(0,1,78,2,162,8,484,2,654,1,874,0);
   if(id===11)k=cels(0,1,68,8,456,2,891,1,1075,0);
   if(id===7)k=cels(0,1,93,3,191,6,465,2,627,1,825,0);
   if(id===13)k=cels(0,2,79,3,177,8,605,2,788,1,1043,0,1292,1,1388,0);
   go([99,286,0,.97],[208,332,0,.99],[328,361,0,1],[456,326,0,1],[526,283,0,.97],[674,305,0,1],[858,307,0,1]);break;
  }
  case 4:
   k=cels(0,1,54,3,231,4,286,6,477,2,580,4,683,1,871,0);
   go([49,295,0,.94],[119,397,47,.83],[181,484,65,.81],[244,550,46,.91],[340,590,0,1],[424,588,0,1],[583,430,22,.95],[756,284,0,.97],[970,307,0,1]);
   ghost=pulse(t,110,199,256,337)*.6;break
  case 8:
   k=cels(0,1,74,2,128,4,235,5,392,1,469,5,633,4,765,2,919,1,1099,0);
   go([73,286,0,1],[171,372,28,.96],[340,554,10,1],[423,481,0,.96],[548,576,18,1],[607,541,8,1],[774,319,8,.94],[844,286,0,.96],[973,307,0,1]);
   ghost=.71*(pulse(t,117,213,327,405)+pulse(t,433,525,560,661));break
  case 14:
   // The spherical armour has four drawn orientations in the atlas. Advance
   // through the held quarters on the outward arc and unwind when rebounding.
   k=cels(0,1,40,2,78,7,135,12,187,13,241,14,302,7,391,14,449,13,504,12,565,7,642,2,804,6,934,2,1118,1,1281,0);
   [x,h,z]=track(t,[[0,307,0,1],[56,283,0,.96],[170,452,155,.75],[216,520,138,.81],[340,643,0,1],[369,650,0,1],[477,543,87,.86],[598,385,48,.93],[675,303,0,.94],[728,292,0,.99],[892,307,0,1]]);
   ghost=pulse(t,78,164,299,386)*.69;break;
  case 15:
   k=cels(0,0,292,1,490,0,660,1,792,2,901,8,1472,3,1653,4,1705,6,2427,2,2540,1,2631,2,2987,1,3165,0);
   go([100,311,0,1],[256,307,0,1],[499,310,0,1],[680,313,0,1],[817,298,0,.98],[973,338,0,1],[1294,338,0,1],[1463,315,0,.97],[1564,309,11,.96],[1635,331,14,.96],[1720,368,0,1],[1813,365,0,1],[2089,359,0,1],[2341,358,0,1],[2546,317,0,1],[2690,304,0,.98],[3010,309,0,1],[3208,307,0,1]);
   break;
  case 12:case 16:case 21:{
   k=cels(0,1,126,2,784,1,962,0);
   if(id===21)k=cels(0,1,71,2,188,8,755,2,942,1,1158,0);
   if(id===12)k=cels(0,1,79,2,209,7,452,2,755,1,891,8,1086,1,1238,0);
   go([183,321,0,1],[490,328,0,.98],[620,277,0,.97],[864,309,0,1],[1090,307,0,1]);break;
  }
  case 17:
   k=cels(0,9,204,4,293,6,414,2,540,1,653,0);
   go([111,253,19,.95],[207,267,3,.94],[311,286,0,1],[556,310,0,1]);break;
  case 18:
   k=cels(0,1,140,2,311,1,576,0,788,1,946,0);
   go([289,303,0,.98],[495,307,0,1],[799,308,0,1]);break;
  case 19:
   k=cels(0,1,119,2,268,7,329,12,403,13,476,14,540,7,618,2,765,1,926,10,1477,1,1660,10);
   go([141,286,0,.97],[238,305,0,.94],[428,353,104,.87],[619,347,0,.97],[760,337,0,1],[904,309,0,1],[1116,307,0,1],[1610,307,0,1]);break;
  case 20:
   k=cels(0,9,261,4,398,2,606,6,919,11);
   [x,h,z]=track(t,[[0,307,0,1],[139,253,29,.95],[316,280,0,.96],[410,293,0,1],[623,304,0,.96],[941,317,0,1],[1183,317,0,1]]);break;
 }
 const a=A[k],bb=a.bounds;
 x=Math.max(75+bb[2]*z+54*ghost,Math.min(1042+bb[0]*z,x));
 const y=Math.max(158-bb[1]*z,521-bb[3]*z-h),bottom=y+bb[3]*z,width=a.width*z;
 const mark=(pt,q=1)=>[x-a[pt][0]*z*q,y+a[pt][1]*z];
 const hitY=({1:r?382:364,2:365,3:366,4:470,5:395,6:369,7:466,8:366,9:328,10:362,11:352,13:368,14:459,15:365})[id]||378;
 const render=(c,front,q)=>{if(!id)return;vfx(c,{front,id,t,d,x,y,k,r,z,tip:mark('tip',q),coil:mark('coil',q),radius:a.radius*z,energy,ghost,hitY,p,b,m,q})};
 return {x,y,width,k,radiant:r,ghost,under:c=>render(c,false,1),over:(c,sheet,q=1)=>render(c,true,q),bottom}
}

function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Pangavolt',radiant,reactionFX:true,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
  frame(m,t,g,d,i=m.i,sheet){
    const ms=m.contact?(t<m.contact?t/m.contact*m.land:m.land+(t-m.contact)*(i===15?740:410)):
      i===17?(t-.88)*500:i===20?(t-.68)*850:i===19?t*800:i===0?t*1000:t*505;
    const s=sample(i,Math.round(ms*1e6)/1e6,radiant);
    const width=s.width||sizeOf(radiant,s.k);return {freeFlight:true,ownEffects:true,reactionFX:true,k:s.k,x:s.x,y:radiant?s.y:s.y+width/2-146,centerY:s.y,width,height:width,rightInset:width/2,hit:m.contact,ghost:s.ghost,under:[()=>s.under(g,sheet)],fx:[()=>s.over(g,sheet,Math.abs(g.getTransform().d/g.getTransform().a)||1)]};
  }}
}
const base=rig();
window.ScanbornStills?.register(base.name,moves,names,base.dims,base.frame,()=>rig(true));
})();
