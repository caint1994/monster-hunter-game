// Scanborn #070 · Aureign, the Dawn Kirin. One damage event per hit decision.
(() => {
'use strict';
const anchors=[[{"width":301.97,"tip":[-142,-144.7],"heart":[-60.22,6.29],"bounds":[-142,-146.49,142,146.49]},{"width":303.7,"tip":[-146.63,-106.6],"heart":[-55.26,22.19],"bounds":[-147.5,-137.93,147.5,137.93]},{"width":319.14,"tip":[-154.09,-72.24],"heart":[-25.15,10.06],"bounds":[-155,-116.14,155,116.14]},{"width":337.32,"tip":[-163.07,-0.47],"heart":[-14.91,41.47],"bounds":[-164,-122.53,164,122.53]},{"width":330.67,"tip":[-155.67,-125.69],"heart":[-67.68,-33.84],"bounds":[-160.5,-141.16,160.5,141.16]},{"width":407.15,"tip":[-198,-44.62],"heart":[-64.14,4.46],"bounds":[-198,-85.89,198,85.89]},{"width":345.85,"tip":[-167.01,-72.91],"heart":[-52.72,9.85],"bounds":[-168,-100.5,168,100.5]},{"width":330.7,"tip":[-160.5,-25.7],"heart":[-32.49,28.61],"bounds":[-160.5,-138.19,160.5,138.19]},{"width":321.63,"tip":[-77.15,-157.1],"heart":[-28.82,-22.31],"bounds":[-132,-156.17,132,156.17]},{"width":319.25,"tip":[-155,91.61],"heart":[-34.7,50.9],"bounds":[-155,-151.76,155,151.76]},{"width":317.8,"tip":[-79.67,-141.29],"heart":[-45.34,11.88],"bounds":[-154.5,-141.29,154.5,141.29]},{"width":330.02,"tip":[-159.6,15.78],"heart":[-22.54,15.78],"bounds":[-160.5,-81.6,160.5,81.6]}],[{"width":318.81,"tip":[-107.43,-126.73],"heart":[-27.23,4.95],"bounds":[-150,-154.46,150,154.46]},{"width":326.23,"tip":[-156.98,-128.85],"heart":[-65.96,5.11],"bounds":[-158,-130.9,158,130.9]},{"width":328.38,"tip":[-158.56,-14.07],"heart":[-35.65,-2.81],"bounds":[-159.5,-106.96,159.5,106.96]},{"width":336.67,"tip":[-161.57,12.58],"heart":[-28.06,68.69],"bounds":[-163.5,-148.02,163.5,148.02]},{"width":337.06,"tip":[-133.54,-103.48],"heart":[-48.79,2.96],"bounds":[-136.5,-163.6,136.5,163.6]},{"width":342.12,"tip":[-164.99,-116.4],"heart":[-49.6,-27.33],"bounds":[-166,-129.56,166,129.56]},{"width":375.52,"tip":[-181.45,-70.48],"heart":[-57.33,8.41],"bounds":[-182.5,-108.34,182.5,108.34]},{"width":309.47,"tip":[-141.93,-83],"heart":[-17.93,29.72],"bounds":[-145,-149.61,145,149.61]},{"width":407.61,"tip":[-196.84,-54.58],"heart":[-51.68,-11.61],"bounds":[-198,-102.19,198,102.19]},{"width":339.76,"tip":[-165,94.22],"heart":[-32.22,32.71],"bounds":[-165,-157.68,165,157.68]},{"width":342,"tip":[-164,-10],"heart":[-37,65],"bounds":[-166,-151,166,151]},{"width":334.45,"tip":[-162.5,21.73],"heart":[-34.96,10.39],"bounds":[-162.5,-68.97,162.5,68.97]}]];
const names=["Crest","High step","Bow","Load","Liftoff","Extension","Flight","Suspend","Challenge","Plunge","Break","Rest"];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Aureign paws at the stone, testing the wind.',''],
 ['physical','Crown Strike','crown',1,20,100,5,1,'Lower the horn for a Light strike that builds 20 Signal.','H'],
 ['energy','Sunstream','sun',1,-35,95,5,1,'A ribbon of sunlight carries a 25% chance of Blindness.','W'],
 ['jab','Quick Jab','jab',0,5,100,5,.6,'A quick forward jab takes priority and builds 5 Signal.','H'],
 ['slam','Surge Slam','slam',1,10,80,12,1.5,'Bring both forehooves down to build 10 Signal.','D'],
 ['breaker','Rift Breaker','break',1,-55,90,5,1.55,'Break through Guard with a charge behind the horn.','B'],
 ['spark','Signal Tap','tap',5,30,100,5,.65,'A glancing strike builds 30 Signal.','H'],
 ['wave','Energy Ripple','ripple',10,10,95,5,.55,'Send a gust along the ground to gain 10 Signal.','W'],
 ['cleave','Razor Arc','arc',15,-15,95,30,1.15,'Crossing slashes share one 30% critical roll.','LR'],
 ['dash','Dawn Dash','dash',20,-15,95,5,1,'Race ahead with a priority Light strike for 15 Signal.','H'],
 ['breach','Guard Split','split',30,-25,100,5,1.05,'A piercing blow keeps 80% damage against Guard.','B'],
 ['rush','Sky Relay','relay',40,-40,90,5,.55,'A priority gust heals the weakest living ally by 8% of max HP.','W'],
 ['special','First Light','first',50,20,0,0,1.1,'Strike once per battle to gain 20 Signal at no cost.','H'],
 ['burst','Resonance Burst','burst',60,-55,85,10,1.45,'A burst of wind has a 25% chance to inflict Blindness.','W'],
 ['crash','Titan Crash','crash',80,-65,80,15,2.4,'Fall from above in a heavy, low-priority strike.','D'],
 ['surge','Sovereign Gale','surge',0,0,0,0,1.8,'One Wind hit restores 10% of each living teammate’s max HP.','G'],
 ['guard','Guard','guard',0,30,0,0,0,'Brace behind a shield of light and gain 30 Signal.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Aureign recoils and regains its footing.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Aureign bows as the healing current reaches its chest.',''],
 ['win','Victory','win',0,0,0,0,0,'Aureign rears and calls out across Dawn Ascent.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'Aureign sinks to its knees and lowers its horn.',''],
 ['role','Team Heal','team',0,-40,0,0,0,'Restore 15% of every living teammate’s maximum HP.','']
];


const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15','Level 20 specialty','Level 30','Level 40 specialty','Level 50 • Once per battle','Level 60','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Support role'];
const timings={8:[0,208],15:[0]};
const ends=[2100,1510,1360,814,1190,1130,950,1080,1500,948,1060,1260,1550,1740,1550,3600,1325,760,1212,2010,2050,1450];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[16,18,21].includes(i),guard=i===16,land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3.0,20:3.1})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],9:['Flash Strike'],11:['Pulse Rush']})[i]||[]}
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

const light=['#fff8d2','#ffc556','#c15723'],jade=['#cbfff8','#53fbee','#0b778f'],iris=['#f5e2ff','#c793ff','#6937c5'];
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
// Sun wheel and the paths of the wind. The scene has no passive aura.
function wheel(c,x,y,t,a,p,size=1){
 place(c,x,y,a,t*.0014,size,()=>{
  halo(c,0,0,157,p[1],'77');oval(c,0,0,76,76,p[0],3);oval(c,0,0,83,83,p[1],2);
  for(let j=0;j<16;j++){
   c.rotate(tau/16);const r=j%4===0?120:j%2?91:103;
   point(c,[0,69,-6,84,0,r,6,84],p[1]);point(c,[0,69,-3,82,0,r-5,3,82],white)
  }
 })
}
function feather(c,x,y,angle,s,p,a=1){
 place(c,x,y,a,angle,s,()=>{
   c.fillStyle=p[1];c.beginPath();c.moveTo(-21,10);c.bezierCurveTo(-19,-7,0,-4,22,-13);c.quadraticCurveTo(13,2,2,4);c.lineTo(7,-1);c.lineTo(-3,6);c.closePath();c.fill();
   c.strokeStyle=p[0];c.lineWidth=2;c.beginPath();c.moveTo(-26,13);c.lineTo(12,-6);c.stroke()
 })
}
function stroke(c,x,y,r,h,rot,a,p,f=0){
 place(c,x,y,a,rot,1,()=>{
  for(let j=0;j<3;j++){
   c.beginPath();c.moveTo(-r,-6);
   c.bezierCurveTo(-r*.23,h*1.31,r*1.06,h*.91,r*.86,0);
   c.bezierCurveTo(r*.75,-h*.42,r*.3,-h*.5,r*.11,-h*.45);
   const q=[.27,.13,.06][j];
   c.bezierCurveTo(r*.3,-h*.5,r*(.75-q*.34),-h*.42,r*(.86-q*.21),0);c.bezierCurveTo(r*1.06,h*(.91-q),-r*.23,h*(1.31-q*1.7),-r,-6);
   c.fillStyle=j===2?white:j?p[0]:p[1];c.fill()
  }
 })
}
function wind(c,m,s,d,t,p,b) {
 const age=t-340;if(age < -335||age>380)return;
 const heavy=m===13,wave=m===7,heal=m===11,v=ease(age,-230,0),a=pulse(age,-278,-165,21,233);
 const x=mix(s[0],d[0],v),y=mix(s[1],d[1],v)-Math.sin(Math.PI*v)*(wave?-28:heal?99:32);
 if(wave){
  for(let i=0;i<3;i++)stroke(c,x-53*i,472+12*Math.sin(i+v*7),96-i*9,39,-.15,a,p)
 }else{
  const scale=heavy?1.16:.8;
  place(c,x,y,a,0,scale,()=>{
   halo(c,0,0,79,p[1]);star(c,0,0,1,29,light[0],t*.012);
   for(let j=0;j<3;j++)stroke(c,0,0,74-j*6,61,t/105+j*tau/3,a,j?b:p);
   if(heal)feather(c,0,0,.25,1.55,mint)
  });
 }
 for(let j=0;j<6;j++){
  const u=ease(age-j*20,-213,0),xx=mix(s[0],d[0],u),yy=mix(s[1],d[1],u);
  star(c,xx,yy+Math.sin(u*5.1+j*.8)*(heavy?66:31),a*Math.sin(u*3.14),12-j,b[0],j)
 }
 if(heavy||m===2)wheel(c,d[0],d[1],t,pulse(age,-15,21,130,354),light,heavy?1.06:.69);
}
function returnWind(c,age,x,y,p){
 if(age<0 || age>740)return;
 for(let j=0;j<9;j++){
  let v=clamp((age-j*24)/516),a=Math.sin(v*Math.PI),q=j%2?1:-1;
  const dx=mix(764,x,v),dy=mix(378,y,v)+q*(46+8*j)*a;
  if(j%3)star(c,dx,dy,a,16-j,p[0],j+v*2);else feather(c,dx,dy,2.9+3*v,1.28,p,a)
 }
}
function cloudStep(c,x,y,t,p){
 if(t<0||t>560)return;
 const v=t/560;
 place(c,x,y,1-ease(v,.39,1),0,.4+ease(v,0,.18)*.6,()=>{
  halo(c,0,0,69,p[1],'4a');
  oval(c,0,0,69,8,p[1]+'b9');oval(c,0,-3,66,5,white);oval(c,0,1,71+v*22,13+v*4,p[0],2);
  for(const side of [-1,1])star(c,side*66,-7-25*v,1-v,13,p[0],0);
 });
}
function gale(c,t,r,p,x,y,over){
 const d=t-2050,v=ease(t,1575,2050);
 if(!over){
  place(c,559,368,pulse(t,64,407,2130,2750),0,1,()=>{
   halo(c,-90,-26,240,p[1],'46');
   for(let j=0;j<14;j++){
    const u=(t/930+j*.427)%1,dx=(j%2?1:-1)*(80+u*353),dy=(random(j*9)-.5)*309;
    const a=.6*Math.sin(Math.PI*u);
    place(c,dx,dy,a,Math.atan2(dy,dx),.83,()=>point(c,[-49,0,52,-2,77,0,50,2],p[0]))
   }
  });
  if(!r)for(const [m,a,b] of [[320,205,514],[550,446,465],[780,468,432],[1010,543,379],[1280,406,381]])cloudStep(c,a,b,t-m,light);
  else for(const [m,cx,cy] of [[435,306,446],[950,411,369],[2290,525,435]]){
    const dt=t-m;
    if(dt<-100||dt>431)continue;
    let u=clamp((dt+100)/540);
    for(let z=0;z<2;z++)stroke(c,cx,cy+62*u+20*z,80+122*u,53,0,Math.sin(3.14*u),z?p:light);
    for(let j=0;j<9;j++)feather(c,cx+Math.cos(j*2.4)*156*u,cy+76*u+24*Math.sin(j*5),j+4*u,.94,p,Math.sin(3.141*u))
  }
  wheel(c,458,308,t,pulse(t,805,1330,1570,2010),light,1.19);
  if(d>-480&&d<210)for(let j=0;j<5;j++)swipe(c,502+115*v,310+j*18,pulse(d,-460,-200,0,196),.47,331,88-j*4,j%2?light:p);
  for(let j=0;j<5;j++){
   const u=clamp((d+117-j*56)/516);
   stroke(c,770,474-j*48-11*u,50+139*u,69,.04-0.14*u,Math.sin(Math.PI*u),j%2?p:light)
  }
  if(t>2340)mend(c,x,386,pulse(t,2340,2570,2870,3300),t)
 } else {
  if(d>-96&&d<640){
   const u=clamp(d/630),a=pulse(d,-86,23,199,640);
   for(let j=0;j<12;j++){
    let phi=j*2.4+u*3.9,dx=Math.cos(phi)*(40+132*u),dy=Math.sin(phi)*(35+109*u);
    if(r&&j%2)feather(c,761+dx,370+dy,phi+1.9,1.04,p,a);
    else star(c,761+dx,370+dy,a,11,light[0],phi)
   }
  }
  returnWind(c,t-2105,x,y,mint);
  gather(c,x,369,t,pulse(t,2420,2570,2760,3080),mint,.68)
 }
}

// The drawing changes on held pose keys. Only ground travel and light paths interpolate.
function sample(i,ms,radiant=false){
 const r=!!radiant,m=moves[i],end=m.end,p=r?iris:jade,b=light,A=anchors[+r];
 const id=ms<0||(![19,20].includes(i)&&ms>=end)?0:i;
 const t=id===0?((ms-(ms>=end&&i?end:0))%2100+2100)%2100:Math.min(ms,end),d=t-m.land;
 const cels=(...keys)=>{let k=0;for(let j=0;j<keys.length&&t>=keys[j];j+=2)k=keys[j+1];return k};
 let k=0,ghost=0,x=311,lift=0,z=1,cy=null;
 const run=r?8:5,glide=6,charge=r?2:3,brake=r?10:7,rear=r?0:8;
 const travel=(...keys)=>{[x,lift]=track(t,[[0,311,0],...keys,[end,311,0]])};
 const streak=(a,h,j,q)=>ghost=pulse(t,a,h,j,q);
 switch(id){
  case 0:
   k=r?cels(0,0,515,1,1080,2,1250,1,1680,0):cels(0,0,492,1,907,0,1470,1,1800,0);
   x+=r?(k===1?-16:k===2?-5:0):k===1?3:0;
   break;
  case 1:case 3:case 5:case 6:case 9:case 10:case 12:{
   const fast=id===3||id===9||id===6,br=id===5||id===10,leap=id===12;
   const touch=br?charge:run,dist=748+A[touch].tip[0];
   k=fast?cels(0,1,67,3,153,glide,232,run,397,6,509,brake,630,2,748,0):
     cels(0,1,76,3,152,glide,223,run,275,touch,424,brake,539,6,678,3,809,2,938,1,1057,0);
   if(id===10&&t>=978)k=0;
   if(id===1&&t>870)k=cels(867,2,1011,1,1210,0);
   if(leap&&t>846)k=cels(845,1,956,rear,1227,1,1435,0);
   const height=br?0:leap?52:fast?25:11;
   travel([80,285,0],[173,348,leap?73:fast?21:8],[260,dist-65,height+10],[340,dist,height],[398,dist+5,height],[514,443,leap?65:23],[673,300,0],[761,312,0]);
   streak(103,219,343,474);break
  }
  case 2:case 7:case 11:case 13:{
   const heavy=id===13,relay=id===11;
   k=cels(0,1,60,1,148,r?charge:2,235,3,357,2,517,1,682,0);
   if(id===7)k=cels(0,1,81,2,197,3,430,2,632,1,899,0);
   if(relay)k=cels(0,2,99,1,188,glide,325,r?5:6,461,brake,621,2,882,1,1070,0);
   if(heavy)k=cels(0,rear,121,1,236,charge,339,3,462,2,667,1,851,0,1059,rear,1308,1,1550,0);
   travel([78,289,0],[177,337,relay?29:7],[311,relay?391:355,relay?54:0],[480,relay?366:299,relay?12:0],[639,305,0],[815,311,0]);break
  }
  case 4:case 14:{
   k=cels(0,2,65,glide,129,r?7:6,207,9,302,brake,418,3,546,6,709,brake,814,2,990,1,1112,0);
   const high=id===14;
   z=1-(high?.19:.084)*pulse(t,60,153,177,325);
   travel([46,287,0],[151,430,high?124:81],[231,526,59],[340,609,0],[399,611,0],[536,475,33],[675,316,14],[771,293,0],[940,311,0]);
   streak(100,243,328,420);break
  }
  case 8:
   k=cels(0,1,86,3,184,glide,270,run,417,6,490,brake,597,3,716,6,872,brake,1004,2,1112,1,1290,0);
   travel([85,285,0],[209,408,41],[340,553,28],[423,450,47],[548,588,7],[628,574,0],[824,329,16],[966,296,0],[1153,311,0]);
   ghost=pulse(t,139,240,351,404)+pulse(t,437,522,555,680);break;
  case 15:{
   if(r){
    k=cels(0,0,108,1,194,2,242,3,319,4,405,5,552,6,663,7,785,4,912,5,1064,6,1172,7,1352,4,1485,7,1593,6,1710,9,1970,8,2122,10,2212,7,2274,5,2420,6,2527,10,2680,2,2840,1,3080,0,3231,1,3460,0);
   }else{
    k=cels(0,0,98,2,198,3,302,4,392,5,478,6,535,7,632,4,706,5,777,7,846,6,923,4,1005,7,1084,6,1156,5,1238,4,1345,8,1540,4,1630,6,1716,9,1970,5,2118,7,2228,6,2340,4,2465,7,2630,2,2820,1,3000,0,3120,1,3400,0);
   }
   // Position on the sunlit crossing, vertical lift, perspective at depth.
   [x,lift,z]=track(t,[[0,311,0,1],[205,265,0,1],[320,291,7,.98],[435,323,49,.91],[550,343,40,.87],[695,364,96,.8],[780,386,80,.77],[950,433,141,.73],[1010,452,124,.71],[1160,471,144,.65],[1300,473,146,.68],[1500,452,139,.68],[1600,447,135,.66],[1780,500,114,.75],[1900,536,71,.86],[2050,561,22,1],[2111,581,3,.99],[2182,571,0,.95],[2290,516,73,.89],[2401,418,71,.9],[2550,330,0,.98],[2680,297,0,1],[2900,312,0,1],[3170,315,0,1]]);
   // Preserve the chest path as the wings pass above and below the shoulder.
   if(r){
    const mid=track(t,[[0,377],[204,404],[302,366],[436,319],[597,311],[800,295],[956,257],[1190,274],[1440,274],[1600,270],[1790,310],[1900,351],[2050,389],[2178,432],[2290,351],[2400,346],[2540,427],[2640,413]]);
    const w=pulse(t,277,349,2048,2150)+pulse(t,2180,2270,2480,2560);
    cy=mix(521-lift-A[k].bounds[3]*z,mid[0]-A[k].heart[1]*z,w)
   }else{
    const chest=track(t,[[0,383],[200,437],[315,352],[415,334],[550,369],[670,297],[780,345],[920,279],[1010,302],[1140,274],[1280,286],[1520,276],[1685,287],[1810,327],[1970,375],[2060,408],[2146,414],[2310,334],[2450,352],[2550,408],[2680,415]]);
    const w=pulse(t,197,315,2530,2650);
    cy=mix(521-lift-A[k].bounds[3]*z,chest[0]-A[k].heart[1]*z,w)
   }
   ghost=pulse(t,1580,1740,1990,2130)*.83;break
  }
  case 16:k=cels(0,1,115,2,252,3,561,2,767,3,915,2,1093,1,1231,0);
    travel([170,323,0],[503,321,0],[624,265,0],[920,306,0]);break;
  case 17:k=cels(0,1,86,r?0:10,235,brake,386,3,520,2,616,1,714,0);
    travel([152,253,19],[286,275,0],[502,299,0],[647,312,0]);break;
  case 18:k=cels(0,1,188,2,508,1,739,rear,993,1,1126,0);break;
  case 19:k=cels(0,1,123,2,266,3,393,4,511,r?5:6,650,brake,743,2,882,1,1081,rear,1349,4,1561,1,1749,rear);
    travel([264,289,0],[457,351,41],[579,361,52],[713,340,0],[866,307,0],[1123,313,0],[1420,327,17],[1621,311,0]);break;
  case 20:k=cels(0,1,79,r?0:10,248,brake,402,2,624,3,937,11);
    travel([172,269,22],[301,293,0],[630,308,0],[991,324,0]);break;
  case 21:k=cels(0,1,133,2,254,3,375,1,470,rear,750,1,944,2,1117,1,1262,0);
    travel([231,286,0],[408,323,0],[611,333,0],[1003,309,0]);break
 }
 const a=A[k],limit=(v,l,h)=>Math.min(h,Math.max(l,v)),bb=a.bounds;
 x=limit(x,77+bb[2]*z+54*ghost,1041+bb[0]*z);
 const y=limit(cy??(521-lift-bb[3]*z),160-bb[1]*z,521-bb[3]*z),bottom=y+bb[3]*z,width=a.width*z;
 const world=(part,q=1)=>[x-a[part][0]*z*q,y+a[part][1]*z];
 const energy=[2,7,11,13].includes(id),hitY=({1:r?353:380,2:366,3:r?339:365,4:459,5:r?401:398,6:r?339:365,7:461,8:376,9:r?339:365,10:398,11:354,12:r?312:339,13:358,14:464,15:r?345:365})[id]||366;
 function under(c){
  if(!id)return;
  if(id===15)gale(c,t,r,p,x,y,false);
  if(ghost>0)lines(c,x,Math.min(y+11,420),ghost*.74,id===9?p:b,.66);
  if([4,14].includes(id))rubble(c,724,514,d,b,id===14?1.22:.81);
  if([1,5,9,12].includes(id))rubble(c,385,517,t-148,p,.54);
  if(id===20)rubble(c,301,513,t-938,b,.53);
  if(id===18||id===21){
   const a=pulse(t,112,420,816,id===18?1115:1387);
   wheel(c,x,373,t,a,mint,id===18?.87:1.27);mend(c,x,383,a,t)
  }
  if(id===12)wheel(c,735,355,t,pulse(t,50,325,479,864),b,1.3)
 }
 function over(c,sheet,q=1){
  if(!id)return;const tip=world('tip',q),chest=world('heart',q);
  if(energy){
   const src=[id===11?496:464,id===7?435:358];
   gather(c,...tip,t,pulse(t,52,109,164,227),p,.53);
   wind(c,id,src,[750,hitY],t,p,b);
   if(id===11){returnWind(c,d,x,363,mint);gather(c,...chest,t,pulse(d,298,473,548,791),mint,.52)}
  }
  if([1,3,5,6,9,10,12].includes(id)){
   star(c,...tip,pulse(t,117,215,355,478),id===1?36:19,b[1],.2);
   swipe(c,715,hitY,pulse(d,-133,-21,19,209),id===10?.9:id===1?-.41:id===12?.41:.19,id===3?116:190,id===1?94:47,id===9?p:b,false,.71);
   if(id===6||id===12)returnWind(c,d,x,376,light)
  }
  if([5,10].includes(id))shield(c,735,391,d,pulse(d,-267,-112,39,245),p,b,.95,true);
  if(id===8){blades(c,744,383,d,0,p);blades(c,752,365,d-208,1.63,b)}
  if([4,14].includes(id))for(let j=0;j<4;j++)place(c,679+43*j,465,pulse(d,-158,-38,12,181),.33,.9,()=>point(c,[0,-138-24*Math.sin(j),-5,0,4,0],j%2?p[0]:b[1]));
  if(id===16){shield(c,455,381,t,pulse(t,112,263,686,998),p,b);burst(c,467,371,t-520,p,.68)}
  if(id===17)burst(c,403,384,t,b,.61);
  if(id===18||id===21){
   gather(c,...chest,t,pulse(t,110,366,559,974),mint,.68);
   if(id===21)for(let j=0;j<3;j++){
    let v=clamp((t-489-j*82)/656);
    stroke(c,x,485-195*v,110+101*v,43,0,Math.sin(Math.PI*v),j%2?mint:light)
   }
  }
  if(id===19){
   rubble(c,325,511,t-719,p,.72);
   for(let j=0;j<14;j++){
    const v=clamp((t-675-42*j)/710),dx=330+164*Math.sin(j*4+v*.9),dy=459-225*v+36*Math.cos(j*2);
    if(r&&j%2)feather(c,dx,dy,v*3,1.1,p,Math.sin(v*Math.PI));else star(c,dx,dy,Math.sin(v*Math.PI),14,b[1],v*2.7)
   }
   star(c,...tip,pulse(t,1620,1774,1831,2004),24,b[0],.2)
  }
  if(id===15)gale(c,t,r,p,x,y,true);
  if(m.land)for(const off of m.hits){
   c.save();c.translate(751,hitY+(off?13:0));if(hitY>400)c.scale(1,.54);
   burst(c,0,0,d-off,energy||id===15?p:b,id===15?1.16:id===14?1.09:[3,6,7,11].includes(id)?.56:.77);
   c.restore()
  }
 }
 return {x,y,width,k,radiant:r,ghost,under,over,bottom}
}

function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Aureign',radiant,reactionFX:true,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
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
