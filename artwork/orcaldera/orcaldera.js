// Scanborn #071 · Orcaldera, the Volcanic Orca. Shared timeline for its two forms.
(() => {
'use strict';
const anchors=[[{"width":347.27,"tip":[-151.03,49.32],"vent":[-27.74,-132.54],"bounds":[-168.5,-157.2,168.5,157.2]},{"width":387.99,"tip":[-185.2,15.94],"vent":[-25.83,-129.15],"bounds":[-188.5,-136.84,188.5,136.84]},{"width":320.3,"tip":[-92.69,111.74],"vent":[-70.03,-60.25],"bounds":[-145.22,-155,145.22,155]},{"width":347.83,"tip":[-121.84,-1.47],"vent":[-18.67,-124.29],"bounds":[-169,-147.87,169,147.88]},{"width":411.49,"tip":[-196.55,48.85],"vent":[-36.78,-84.48],"bounds":[-200,-94.83,200,94.83]},{"width":404.39,"tip":[-181.69,18.23],"vent":[-45,-103.66],"bounds":[-196.5,-112.77,196.5,112.77]},{"width":346.2,"tip":[-147.33,159.66],"vent":[-86.83,-47.62],"bounds":[-157.42,-167.5,157.42,167.5]},{"width":361.44,"tip":[-76.63,166.99],"vent":[-67.48,-41.18],"bounds":[-92.65,-175,92.65,175]},{"width":364.2,"tip":[-61.72,-137.21],"vent":[54.58,-160.68],"bounds":[-124.97,-177,124.97,177]},{"width":357.75,"tip":[-107.71,-124.29],"vent":[28.76,-164.25],"bounds":[-132.08,-174,132.08,174]},{"width":333.61,"tip":[-95.66,-1.44],"vent":[47.59,-149.5],"bounds":[-136.04,-162,136.04,162]},{"width":399.63,"tip":[-189.19,58.46],"vent":[-39.33,-80.78],"bounds":[-194.5,-87.15,194.5,87.15]}],[{"width":348.7,"tip":[-136.91,44.92],"vent":[-18.18,-120.87],"bounds":[-169,-164.72,169,164.72]},{"width":387.19,"tip":[-182.4,25.18],"vent":[-31.33,-102.39],"bounds":[-188,-129.25,188,129.25]},{"width":316.03,"tip":[-118.39,100.83],"vent":[-53.17,-71.73],"bounds":[-141.46,-153,141.46,153]},{"width":354.53,"tip":[-108.65,6.67],"vent":[-1.91,-99.12],"bounds":[-172.5,-137.24,172.5,137.24]},{"width":415.78,"tip":[-197.29,31.8],"vent":[-38.28,-75.38],"bounds":[-202,-97.76,202,97.76]},{"width":402.4,"tip":[-172.7,24.51],"vent":[-31.35,-103.16],"bounds":[-195.5,-121.4,195.5,121.4]},{"width":353.32,"tip":[-141.56,161.94],"vent":[-52.09,-56.62],"bounds":[-154.01,-171,154.01,171]},{"width":360.84,"tip":[-60.14,162],"vent":[-48.22,-8.13],"bounds":[-89.4,-175,89.4,175]},{"width":360.61,"tip":[-77.95,-138.94],"vent":[55.68,-131.52],"bounds":[-151.14,-175,151.14,175]},{"width":362.7,"tip":[-127.85,-118.22],"vent":[23,-165.3],"bounds":[-148.18,-176,148.18,176]},{"width":327.97,"tip":[-124.11,10.47],"vent":[34.39,-125.11],"bounds":[-159,-142.05,159,142.05]},{"width":401.8,"tip":[-186.86,59.95],"vent":[-35.64,-70.75],"bounds":[-195.5,-100.99,195.5,100.99]}]];
const names=["Watch","Glide","Coil","Call","Charge","Snap","Plunge","Dive","Breach","Crest","Brace","Rest"];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Slow strokes keep Orcaldera above the vents.',''],
 ['physical','Furnace Fang','bite',1,20,100,5,1,'Snap shut with searing jaws to build 20 Signal.','H'],
 ['energy','Scalding Jet','jet',1,-35,95,5,1,'A jet of boiling water has a 25% chance to burn.','W'],
 ['jab','Quick Jab','jab',0,5,100,5,.6,'Bump the target with a priority strike to gain 5 Signal.','H'],
 ['slam','Surge Slam','slam',1,10,80,12,1.5,'Breach and slam down to gain 10 Signal.','D'],
 ['breaker','Rift Breaker','break',1,-55,90,5,1.55,'Ram through Guard behind a wedge of volcanic rock.','B'],
 ['spark','Signal Tap','tap',5,30,100,5,.65,'Graze the opponent with a flipper to gain 30 Signal.','H'],
 ['wave','Energy Ripple','ripple',10,10,95,5,.55,'Send a low wave across the trench to gain 10 Signal.','W'],
 ['cleave','Razor Arc','arc',15,-15,95,30,1.15,'Two crossing cuts share one 30% critical roll.','LR'],
 ['dash','Flash Strike','dash',20,-20,95,5,1.1,'Use a burst of speed to strike with priority.','H'],
 ['breach','Faultline Bite','split',30,-25,100,5,.84,'Pierce Guard. The first hit raises both attacks one stage.','B'],
 ['rush','Pulse Rush','rush',40,-40,90,5,.85,'A fast sonar pulse hits with priority.','W'],
 ['special','Pressure Roll','roll',50,20,0,0,1.1,'Roll into the target to gain 20 Signal once per battle.','H'],
 ['burst','Resonance Burst','burst',60,-55,85,10,1.45,'A scalding shock wave has a 25% chance to burn.','W'],
 ['crash','Trenchfall','crash',80,-65,90,15,2.15,'A low-priority plunge trades power for 90% accuracy.','D'],
 ['surge','Caldera Breach','surge',0,0,0,0,2.1,'One Pyro hit lowers both enemy defences by one stage.','G'],
 ['guard','Guard','guard',0,30,0,0,0,'Brace behind a basalt shield to gain 30 Signal.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Orcaldera recoils and steadies itself with its tail.',''],
 ['heal','Healing','heal',0,0,0,0,0,'A healing current washes over the volcanic plates.',''],
 ['win','Victory','win',0,0,0,0,0,'Orcaldera breaches and calls across Pearl Trench.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'Orcaldera settles on the seabed with its eyes closed.',''],
 ['role','Power Strike','ram',0,-40,0,0,1.45,'Drive the full weight of the volcanic plates into a tackle.','H']
];


const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15','Level 20','Level 30 specialty','Level 40','Level 50 • Once per battle','Level 60','Level 80 specialty','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Attacker role'];
const timings={8:[0,208],15:[0]};
const ends=[2100,1510,1360,814,1190,1130,950,1080,1500,948,1060,1260,1550,1740,1550,3600,1325,760,1212,2010,2050,1450];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[16,18].includes(i),guard=i===16,land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3.0,20:3.1})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],10:['Guard Split'],14:['Titan Crash']})[i]||[]}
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
const sea=['#bdffff','#18eedf','#006db0'],frost=['#e7ffff','#7bf7ff','#116fce'],blue=['#bdefff','#32baff','#3043ec'],fire=['#ffed97','#ff8421','#dd3016'];
function ripple(c,x,y,t,p,n=1,delay=0){
 const age=t-delay;
 if(age<0||age>586)return;
 const f=age/586;
 place(c,x,y,1-ease(f,.44,.99),0,n,()=>{
   for(let j=0;j<3;j++){
    const u=1-(1-clamp(f-j*.084))**2;
    oval(c,0,0,20+173*u,6+27*u,j===0?p[1]:j===1?white:p[0],4*(1-u*.88))
   }
 })
}
function bubbles(c,x,y,t,w,s=1,n=16,h=142){
 for(let j=0;j<n;j++){
  const u=(t-109*random(37+j))/(290+238*random(34+j));
  if(u<=0||u>=1)continue;
  const dx=(random(j+17)-.5)*144*(.4+u)+9*Math.sin(j+u*8),dy=-h*u*(.55+.45*random(j+58));
  place(c,x+dx*s,y+dy*s,Math.sin(u*Math.PI),0,s*(.6+random(j)*1.1),()=>{
   const radius=2+random(j+55)*6;
   oval(c,0,0,radius,radius,w[2]+'4a');oval(c,0,0,radius,radius,w[1],1.6);
   oval(c,radius*-.34,-radius*.4,radius*.42,radius*.28,white,0,-.4);
  })
 }
}
function mist(c,x,y,t,w,n=1){
 if(t<0||t>730)return;
 for(let i=0;i<17;i++){
  const u=clamp((t-random(i+7)*149)/559);
  const X=x+(i%2?1:-1)*(17+random(i+16)*110+u*57)*n,Y=y-(12+u*(55+random(i+39)*111))*n;
  place(c,X,Y,.76*Math.sin(Math.PI*u),0,n*(.49+u*.8),()=>{
   oval(c,0,2,31,20,w[0]+'70');oval(c,0,-3,27,18,white+'91');
   oval(c,-16,0,14,12,white+'97');oval(c,11,-11,12,12,'#ffffffc9')
  })
 }
}
// An inked, tapered parabolic plume. The same curve carries its white edge and beads.
function plume(c,x,y,dx,h,spread,tip,width,p,alpha){
 if(alpha<=0||tip<.01)return;
 const l=[],r=[],a=[],b=[],e=[],f=[];
 for(let j=0;j<=14;j++){
   let u=j/14*tip,y0=y-h*(u*(1+spread)-u*u*spread);
   let x0=x+dx*(.24*u+.76*u*u)+Math.sin(12*u)*width*.063;
   let w=width*(1-j/14)**.73*(.67+.33*Math.cos(u*12));
   l.push([x0-w,y0]);r.push([x0+w,y0]);a.push([x0-w*.85,y0]);b.push([x0+w*.59,y0]);
   e.push([x0+w*.11,y0]);f.push([x0+w*.5,y0])
 }
 c.save();c.globalAlpha*=alpha;
 for(const [one,two,col] of [[l,r,p[2]],[a,b,p[1]],[e,f,p[0]]])point(c,one.concat(two.reverse()).flat(),col);
 line(c,l,p[0],Math.max(1.4,width*.09));
 c.restore()
}
function splash(c,x,t,w,n=1){
 if(t<0||t>620)return;
 ripple(c,x,524,t,w,Math.min(n,1.06));
 const u=clamp(t/500);
 const h=(1-(1-clamp(u*2.85))**2)*(1-u**1.75);
 for(let i=0;i<10;i++){
  const s=i%2?1:-1,R=random(7+i);
  plume(c,x+s*12,521,s*(41+102*R)*(1.1+u*.35)*n,h*n*(28+121*random(48+i)),1.14+R,1,18*n,w,1-ease(t,206,468));
 }
 for(let i=0;i<31;i++){
   const q=(t-random(i+3)*78)/(373+137*random(i+61));
   if(q<0||q>1)continue;
   const a=(i%2?1:-1),sx=x+a*(17+q*(55+160*random(i+22)))*n;
   const sy=517-4*q*(1-q)*(32+96*random(i+16))*n;
   oval(c,sx,sy,(3+random(i)*3)*(1-q*q)*n,4*n*(1-q*q)+3,i%3?white:w[1],0,a*(1-2*q))
 }
}
// An opening closes over the submerged portion of the body.
function pool(c,x,a,w,p,front){
 if(!a)return;
 place(c,x,524,a,0,1,()=>{
   if(!front){
    oval(c,0,0,150,22,w[1],3);oval(c,0,0,138,18,'#062043');oval(c,-5,-4,114,13,p[2]+'b9');
    oval(c,0,1,92,6,p[1]);halo(c,0,-11,77,w[1],'96')
   }else{
    c.beginPath();c.moveTo(-143,-6);c.bezierCurveTo(-19,4,12,4,143,-6);c.bezierCurveTo(124,22,-126,22,-143,-6);c.closePath();
    c.fillStyle=w[2];c.fill();c.strokeStyle=w[1];c.lineWidth=3;c.stroke();
    c.beginPath();c.moveTo(-137,-5);c.quadraticCurveTo(1,12,137,-5);c.lineWidth=4;c.strokeStyle=white;c.stroke();
   }
 })
}
// Caldera Breach. Underwater wake and rear jets pass behind the singer.
function eruption(c,front,t,x,y,vent,p,w,r){
 pool(c,417,pulse(t,811,881,1132,1264),w,p,front);
 pool(c,373,pulse(t,2492,2552,2707,2839),w,p,front);
 pool(c,314,pulse(t,2786,2844,3001,3100),w,p,front);
 if(!front){
   for(const b of [70,320,570]){
    const u=clamp((t-b+23)/254);
    if(u>0&&u<1){
     place(c,vent[0],vent[1]+53,1-u,0,1,()=>{
       oval(c,0,0,43+u*118,23+u*65,p[1],5*(1-u));
       oval(c,0,0,56+u*118,29+u*65,p[0],1.8*(1-u))
     })
    }
   }
   if(t>=1112&&t<2023){
    const u=ease(t,1080,1880),X=422+303*u;
    place(c,X,511,pulse(t,1130,1240,1830,2023),0,1,()=>{
     halo(c,0,0,91,p[1],'bd');oval(c,0,3,78+u*31,17,p[2]+'93');
     oval(c,0,3,58+u*32,6,p[0]);
     for(let j=0;j<13;j++){
       const q=(t/383+j/13)%1;
       oval(c,-q*141,3+Math.sin(j*2.3+q*5)*16,5+q*15,2*(1-q),w[1])
     }
    });
   }
   const a=pulse(t,1659,1903,2225,2646);
   if(a)place(c,730,503,a,0,1,()=>{
    halo(c,0,-76,178,p[1],'c1');
    oval(c,0,16,141,24,p[2]);oval(c,0,11,134,20,p[1]);oval(c,0,11,100,14,p[0]);
    for(let j=0;j<12;j++){
     let u=j*tau/12;
     point(c,[73*Math.cos(u),15*Math.sin(u),113*Math.cos(u+.12),16*Math.sin(u+.12),207*Math.cos(u+.28),39*Math.sin(u+.28)],p[1])
    }
   });
  }
  if(front&&t<816){
    for(let b of [70,320,570]){
      let a=pulse(t,b-59,b,b+21,b+158);
      if(!a)continue;
      place(c,...vent,a,0,1,()=>{
        halo(c,0,0,90,p[1],'fe');star(c,0,0,1,32,p[0],.2);
        for(let j=1;j<=6;j++){
         const u=j/6;
         halo(c,109*u,161*u,23+u*7,p[1],'da')
        }
      })
    }
  }
  if(front){
   splash(c,417,t-875,w,.86);splash(c,391,t-2523,w,.81);splash(c,310,t-2893,w,.66);
   for(const [x0,t0] of [[421,1125],[491,1241],[581,1336],[656,1471],[721,1581],[733,1701]])
    bubbles(c,x0,523,t-t0,w,.76,17,110+(t0-1125)*.29);
   ripple(c,730,524,t-1697,p,.87);
   ripple(c,730,522,t-1972,w,1.34)
  }
  const age=t-1912;
  if(age<0||age>1140)return;
  const s=pulse(age,5,197,341,771);
  if(s){
   if(!front){
    const u=pulse(age,62,154,258,512);
    place(c,724,469,u,0,1,()=>{
     halo(c,0,-136,214,p[1],'fe');
     for(let j=0;j<5;j++){
      const phase=clamp((age-46-j*26)/315),size=(1-phase)*12;
      if(size>0&&phase>0)oval(c,0,10-242*phase,80+112*phase,29+18*phase,(j%2?w:p)[0],size,.07*Math.cos(3.2*j));
     }
    });
   }
   const count=front?10:19;
   for(let i=0;i<count;i++){
    const j=i+(front?47:0),a=(i%2?1:-1),q=random(j+34);
    const rise=ease(age,12+q*81,169+q*88)*(1-ease(age,319+q*79,679+q*99));
    const isWater=i%3===0||i%5===1;
    const height=(front?42+q*168:134+q*191)*rise;
    const dx=a*(front?112+62*q:25+127*random(18+j));
    plume(c,717+a*(front?38:14),521,dx,height,front?1.65:1.19,1,(front?23:51)*(1-q*.43),isWater?w:p,s*(front?.89:1))
   }
  }
  if(front){
   if(r&&age>=80&&age<570){
    const f=(age-80)/490;
    for(let j=0;j<9;j++){
     const a=j*2.399+f*2.5;
     star(c,715+(94+139*f)*Math.cos(a),370+119*Math.sin(a)-68*f,Math.sin(f*Math.PI),12+5*random(j),p[0],f*.8)
    }
   }
   mist(c,731,525,age-175,w,1.08);mist(c,731,506,age-330,w,.83);
   for(let j=0;j<53;j++){
    const v=(age-36-120*random(29+j))/(565+261*random(j+4));
    if(v<=0||v>=1)continue;
    const X=712+(j%2?1:-1)*(19+Math.pow(v,.66)*(122+153*random(37+j))),Y=506-4*v*(1-v)*(111+225*random(j+58));
    const size=Math.sin(Math.PI*v)**.45*(.4+random(j+38)*.79);
    place(c,X,Y,1,v*9+j,size,()=>{
      if(j%4===0){
       point(c,[-11,-3,-6,-13,7,-10,14,5,1,12,-13,5],'#1b1943');point(c,[-11,-3,-6,-13,7,-10,4,-6,-2,-4,-7,7],p[1]);line(c,[[-8,8],[5,2],[10,3]],p[0],2)
      }else if(j%4===1)star(c,0,0,1,8,p[0]);
      else{oval(c,0,0,4,8,w[1]);oval(c,-1,-1,2.4,6,white)}
    })
   }
  }
}
function jetStream(c,id,t,src,to,p,w){
 const big=id===13,low=id===7,sonic=id===11;
 const a=pulse(t,144,215,374,big?595:491);
 if(!a)return;
 const x0=src[0]-5,y0=src[1],dx=to[0]-x0,dy=to[1]-y0;
 const reach=ease(t,153,340);
 const fn=u=>[x0+dx*u,y0+dy*u+(low?16:0)*Math.sin(Math.PI*u)];
 const width=big?38:low?16:22;
 c.save();c.globalAlpha=a;
 if(!sonic){
  const bank=[],rim=[],strokes=[[],[],[]];
  for(let j=0;j<=30;j++){
   const u=j/30*reach,[x,y]=fn(u),h=width*(.32+u*.8)*(.89+.11*Math.cos(17*u-t/39));
   bank.push([x,y-h]);rim.push([x,y+h]);
   for(let b=0;b<3;b++)strokes[b].push([x,y+h*.78*Math.cos(u*10+b*2.09-t/46)])
  }
  point(c,bank.concat(rim.reverse()).flat(),w[2]);line(c,bank,w[0],3);
  for(let j=0;j<3;j++){
   line(c,strokes[j],j===1&&big?p[1]:w[1],width*.62);
   line(c,strokes[j],j===1&&big?p[0]:white,width*.2)
  }
 }
 for(let j=0;j<(sonic?6:4);j++){
  const u=clamp((t-146-j*(sonic?26:39))/185);
  if(u<=0||u>=1)continue;
  const [x,y]=fn(u),h=(sonic?64:big?83:low?28:41)*(.41+.72*u);
  place(c,x,y,1,Math.atan2(dy,dx),1,()=>{
   oval(c,0,0,h*.35,h,sonic?p[1]:w[1],7);
   oval(c,0,0,h*.33,h,white,2.7)
  });
 }
 c.restore();
}
function vfx(c,{front,id,t,d,x,y,k,r,z,tip,vent,jet,bite,ghost,hitY,p,w,m}){
 if(id===19)pool(c,350,pulse(t,204,255,619,799),w,p,front);
 if(id===15)eruption(c,front,t,x,y,vent,p,w,r);
 if(!front){
  if(ghost)lines(c,x,y,ghost*.89,id===9?w:p,.87);
  if(id===18){
   const a=pulse(t,80,325,807,1122);
   mend(c,x,382,a,t);ripple(c,x,518,t-240,mint,.81)
  }
  if(id===20)rubble(c,326,515,t-893,w,.7);
  if(id===4||id===14) {
   if(id===14)for(let j=0;j<7;j++)plume(c,731,515,(-3+j)*51,227-31*Math.abs(j-3),1.13,1,28,p,pulse(d,-40,55,103,354));
   rubble(c,725,516,d,p,id===14?1.24:.82)
  }
  if(id===19||id===4||id===14)bubbles(c,299,515,t-176,w,.82,18);
  if(id===12)for(let j=0;j<3;j++)place(c,x,y,pulse(t,53,199,518,770),t/121+j*2.094,1,()=>swipe(c,0,-70,1,0,199,58,w));
  if(id===1||id===9||id===10||id===21)ripple(c,314,521,t-75,w,.7);
  return
 }
 if(jet){
  jetStream(c,id,t,tip,[746,hitY],p,w);
  gather(c,...tip,t,pulse(t,57,138,195,307),w,.57);
  if(id===7)splash(c,717,d,w,.52);
  else if(id!==11)mist(c,744,hitY+39,d-20,w,id===13?.91:.73);
 }
 if([3,5,6,9,21].includes(id)){
  const v=pulse(d,-131,-40,33,212);
  const h=id===6?376:hitY;
  const col=[3,6,9].includes(id)?w:p;
  swipe(c,727,h,v,id===5?-1.32:id===21?1.43:id===6?.59:.09,id===3?113:188,id===21?94:51,col);
  star(c,...tip,pulse(t,123,235,298,442),id===21?37:21,col[0],.21);
  if(id===6)for(let j=0;j<5;j++){
   const u=clamp((d-j*42)/363);
   star(c,743-418*u,378-127*Math.sin(u*Math.PI),Math.sin(u*Math.PI),12,w[0],j+u)
  }
  if(id===21)for(let a of [-1,1])swipe(c,718,379,v,1.58+a*.17,258,114,p,false,.59);
 }
 if(id===5||id===10)shield(c,732,381,d,pulse(d,-222,-83,35,246),w,p,.92,true);
 if(bite){
  const a=pulse(t,145,249,366,478),q=1-ease(t,230,349);
  for(const sign of [-1,1]){
   const y0=hitY+sign*(14+q*67);
   place(c,727,y0,a,-sign*.03,1,()=>{
    c.scale(1,sign);
    for(let j=-2;j<=2;j++){
      const X=j*33,Y=-.0016*X*X,L=j===-2||j===1?47:30;
      point(c,[X-14,Y,X-4,Y-L,X+17,Y],p[1]);
      point(c,[X-9,Y-4,X-4,Y-L+4,X+6,Y-4],p[0])
    }
    swipe(c,0,-18,1,0,151,45,p,true,.72)
   });
  }
  if(id===10)for(let j=0;j<3;j++){
   const f=clamp((d-152-j*87)/392);
   place(c,x,467-f*137,Math.sin(Math.PI*f),0,1,()=>{
     point(c,[-52,15,0,-16,52,15,0,-1],p[1]);line(c,[[-51,15],[0,-16],[51,15]],p[0],4)
   })
  }
 }
 if(id===8){blades(c,731,382,d,0,w);blades(c,751,366,d-208,1.58,p)}
 if(id===4||id===14)splash(c,721,d-6,w,id===4?.73:1.18);
 if(id===16){shield(c,455,389,t,pulse(t,109,257,667,978),p,w);burst(c,466,373,t-520,p,.68)}
 if(id===17)burst(c,403,384,t,w,.68);
 if(id===18)gather(c,x,y,t,pulse(t,167,402,617,1022),mint,.7);
 if(id===19){
  splash(c,340,t-309,w,.71);splash(c,340,t-504,w,.89);
  const a=pulse(t,1413,1587,1721,1997);
  if(a)for(let j=0;j<4;j++){
   const q=clamp((t-1406-j*87)/287);
   oval(c,tip[0]+16+q*130,tip[1]-q*39,28*q,81*q,p[0],4*Math.sin(Math.PI*q))
  }
  star(c,...vent,a,21,p[0],t/462)
 }
 if(m.land)for(const off of m.hits){
  c.save();c.translate(747,hitY+(off?16:0));if(hitY>411)c.scale(1,.5);
  burst(c,0,0,d-off,jet||id===6?w:p,id===15?1.21:id===14||id===21?1.06:[3,6,7,11].includes(id)?.58:.78);c.restore()
 }
}

// One cel at a time, no skin deformation. Position tracks use milliseconds.
function sample(i,ms,radiant=false){
 const r=!!radiant,m=moves[i],end=m.end,p=r?blue:fire,w=r?frost:sea,A=anchors[+r];
 const id=ms<0||(![19,20].includes(i)&&ms>=end)?0:i;
 const t=id===0?((ms-(ms>=end&&i?end:0))%2100+2100)%2100:Math.min(ms,end),d=t-m.land;
 const cels=(...keys)=>{let k=0;for(let j=0;j<keys.length&&t>=keys[j];j+=2)k=keys[j+1];return k};
 let k=0,ghost=0,x=311,y=357,z=1;
 function go(...keys){[x,y,z]=track(t,[[0,311,357,1],...keys,[end,311,357,1]])}
 const jet=[2,7,11,13].includes(id),bite=id===1||id===10;
 switch(id){
 case 0:{
  const q=t*tau/2100;
  k=cels(0,0,655,1,1296,0);
  x+=6*Math.sin(q)-10*(k===1);y+=8*Math.sin(q)-(k===1?2:0);
  break
 }
 case 1:case 10:
  k=cels(0,0,62,2,133,3,210,5,343,4,434,5,511,3,602,1,761,2,875,0);
  go([92,291,380,.89],[158,350,342,.97],[275,515,344,1],[340,587,346,1],[407,583,345,.98],[555,433,352,.91],[765,310,376,.91],[934,305,361,1]);
  ghost=pulse(t,126,256,323,421);break;
 case 3:case 5:case 6:case 9:case 21:{
  const heavy=id===5||id===21,skim=id===6,fast=id===9;
  k=heavy?cels(0,1,69,2,157,1,214,4,334,1,464,4,596,1,769,2,884,0):
    cels(0,1,83,2,151,1,205,4,396,1,545,2,682,0);
  if(skim&&t>=228&&t<404)k=0;
  if(id===21&&t>615)k=cels(600,3,734,9,876,1,1018,0);
  go([89,296,380,.87],[147,325,fast?319:361,.93],[261,475,fast?296:skim?357:339,.98],[340,skim?629:heavy?602:571,fast?325:skim?359:349,1],[380,skim?627:heavy?599:566,fast?329:351,1],[485,445,345,.92],[628,304,374,.89],[738,310,359,1]);
  ghost=pulse(t,116,223,337,415)*(fast?1:.65);break
 }
 case 2:case 7:case 11:case 13:
  k=cels(0,0,62,2,132,3,212,5,463,3,575,1,806,0);
  if(id===7)k=cels(0,1,90,2,170,6,407,2,561,1,751,0);
  if(id===11)k=cels(0,1,75,0,134,3,361,0,528,1,712,0);
  if(id===13)k=cels(0,0,57,9,162,3,293,5,545,3,696,0,849,1,1091,2,1236,0);
  go([92,297,361,.89],[175,359,id===7?351:317,.94],[320,348,id===7?368:338,.94],[476,286,367,.93],[632,308,358,.98],[841,311,357,1]);break
 case 4:case 14:{
  const high=id===14;
  k=high?cels(0,2,51,8,119,9,172,2,221,6,303,7,398,6,473,2,591,1,758,3,882,1,1087,0):
    cels(0,2,70,9,150,3,219,0,282,6,398,2,526,1,711,0);
  go([43,307,376,.84],[117,417,high?279:305,high?.59:.78],[173,510,high?269:303,high?.56:.75],[236,602,high?280:315,high?.68:.78],[340,high?660:612,high?369:365,.87],[391,high?662:612,377,.84],[527,487,381,.84],[756,316,336,.92],[906,310,358,.99]);
  ghost=pulse(t,167,263,318,380)*.57;break
 }
 case 8:
  k=cels(0,1,73,2,145,3,230,5,381,1,461,4,597,5,684,1,769,2,970,0);
  go([77,297,380,.87],[174,399,315,.9],[340,568,347,.94],[429,486,391,.88],[548,582,324,.97],[617,539,342,.93],[831,301,364,.95],[992,311,357,1]);
  ghost=.8*(pulse(t,124,204,314,369)+pulse(t,441,515,554,617));break
 case 12:
  k=cels(0,0,42,2,113,10,178,7,232,6,314,2,397,1,513,9,651,8,811,9,988,3,1151,1,1251,0);
  go([63,295,375,.87],[160,420,311,.78],[235,499,311,.86],[340,632,358,.96],[410,603,376,.87],[541,489,346,.84],[691,367,311,.77],[880,310,353,.93],[1038,307,368,.97]);
  ghost=pulse(t,107,207,330,401)*.51;break
 case 15:
  // Only the water and sonar travel while the whale is submerged.
  k=cels(0,0,682,1,771,2,841,6,972,7,1287,4,1718,8,2227,9,2389,3,2462,0,2540,6,2642,7,2836,8,2982,9,3090,3,3202,1,3363,0);
  [x,y,z]=track(t,[[0,311,357,1],[650,311,345,.96],[715,297,363,.92],[810,346,325,.84],[886,374,364,.88],[991,410,483,.87],[1185,421,706,.89],[1312,460,731,.8],[1635,654,738,.82],[1776,711,698,.86],[1857,722,677,.89],[1940,721,621,.95],[2050,696,487,.98],[2138,659,374,.95],[2227,615,318,.87],[2321,569,290,.76],[2390,530,305,.79],[2477,463,339,.84],[2573,401,436,.87],[2715,357,664,.84],[2762,344,694,.84],[2839,314,655,.82],[2947,302,494,.89],[3094,301,345,.94],[3214,309,373,.96],[3360,311,357,1],[3600,311,357,1]]);
  break;
 case 16:
  k=cels(0,1,98,2,231,10,694,2,828,1,1008,0);
  go([190,324,367,.92],[467,337,359,.96],[586,271,354,.92],[710,301,374,.92],[892,311,352,.96]);break;
 case 17:
  k=cels(0,10,189,2,343,3,466,1,663,0);
  go([118,249,338,.88],[321,292,384,.85],[487,318,363,.94]);break;
 case 18:
  k=cels(0,0,144,1,346,9,562,3,765,1,897,0);
  go([199,316,376,.94],[467,308,322,.86],[713,307,346,.94]);break;
 case 19:
  k=cels(0,1,184,2,251,6,321,7,511,8,804,9,940,3,1072,1,1215,0,1453,3);
  go([156,322,358,.9],[301,333,461,.89],[410,345,686,.86],[502,346,608,.86],[721,347,351,.91],[820,340,317,.85],[1092,306,381,.95],[1328,312,360,1],[1646,322,336,.96]);break;
 case 20:
  k=cels(0,10,220,2,419,1,667,4,914,11);
  [x,y,z]=track(t,[[0,311,357,1],[162,263,333,.91],[331,302,383,.88],[493,315,382,.98],[738,311,413,1],[913,316,432,1],[1200,316,437,1]]);break
 }
 const a=A[k],bb=a.bounds,limit=(q,l,h)=>Math.max(l,Math.min(q,h));
 x=limit(x,78+bb[2]*z+54*ghost,1041+bb[0]*z);
 y=limit(y,159-bb[1]*z,(id===15||id===19)?800:523-bb[3]*z);
 const bottom=y+bb[3]*z,width=a.width*z;
 const hitY=({1:376,2:366,3:376,4:462,5:368,6:398,7:471,8:376,9:354,10:376,11:344,12:413,13:358,14:479,15:354,21:373})[id]||366;
 const mark=(pt,q=1)=>[x-a[pt][0]*z*q,y+a[pt][1]*z];
 function under(c){effects(c,false,1)}
 function over(c,sheet,q=1){effects(c,true,q)}
 function effects(c,front,q){
  if(!id)return;
  const tip=mark('tip',q),vent=mark('vent',q);
  vfx(c,{front,id,t,d,x,y,k,r,z,tip,vent,jet,bite,ghost,hitY,p,w,m});
 }
 return {x,y,width,k,radiant:r,ghost,under,over,bottom}
}

function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Orcaldera',radiant,reactionFX:true,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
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
