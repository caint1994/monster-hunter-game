// Scanborn · Sicklecap. This sampler paints either side and never applies damage.
(() => {
'use strict';
const anchors=[[{"hand":[413,1107],"other":[804,1113],"eyes":[508,677],"cap":[784,278]},{"hand":[280,1022],"other":[1038,1029],"eyes":[474,754],"cap":[684,316]},{"hand":[284,520],"other":[951,1079],"eyes":[529,665],"cap":[839,291]},{"hand":[72,850],"other":[1025,935],"eyes":[422,702],"cap":[669,285]},{"hand":[306,969],"other":[991,562],"eyes":[544,661],"cap":[859,293]},{"hand":[437,1090],"other":[186,866],"eyes":[438,701],"cap":[663,271]},{"hand":[92,967],"other":[1048,743],"eyes":[402,702],"cap":[670,298]},{"hand":[337,901],"other":[1084,867],"eyes":[532,670],"cap":[828,286]},{"hand":[267,951],"other":[1010,953],"eyes":[504,651],"cap":[800,266]},{"hand":[202,507],"other":[623,438],"eyes":[431,693],"cap":[648,260]},{"hand":[213,1079],"other":[1049,1064],"eyes":[450,803],"cap":[621,348]},{"hand":[327,1070],"other":[871,1116],"eyes":[473,734],"cap":[628,274]},{"hand":[195,907],"other":[1096,913],"eyes":[511,644],"cap":[845,292]},{"hand":[270,599],"other":[438,835],"eyes":[508,707],"cap":[790,313]},{"hand":[382,1072],"other":[1101,926],"eyes":[537,663],"cap":[846,289]},{"hand":[141,1116],"other":[974,1169],"eyes":[407,960],"cap":[437,476]},{"hand":[307,366],"other":[1034,421],"eyes":[522,646],"cap":[868,307]},{"hand":[375,1106],"other":[845,1113],"eyes":[498,689],"cap":[752,275]},{"hand":[62,840],"other":[196,931],"eyes":[419,714],"cap":[665,296]},{"hand":[191,666],"other":[1054,698],"eyes":[509,700],"cap":[798,311]}],[{"hand":[230.5,1052.5],"other":[821.9,1141.5],"cap":[646.3,360.3],"eyes":[479.2,690.4]},{"hand":[162.5,1048.7],"other":[1011.3,1038.9],"cap":[614.6,428.7],"eyes":[476.8,772.1]},{"hand":[195.7,470.4],"other":[837.5,1142.5],"cap":[748.4,387.8],"eyes":[531.7,687.8]},{"hand":[38.7,969.8],"other":[1042.5,914.2],"cap":[456.6,400.3],"eyes":[368,759.5]},{"hand":[247.1,1124.4],"other":[953.3,474.7],"cap":[648.2,396.6],"eyes":[486.8,729.6]},{"hand":[75.2,1009.2],"other":[186.9,974.7],"cap":[498.3,406.5],"eyes":[391,760.6]},{"hand":[33.6,917.5],"other":[959.2,1117.2],"cap":[484,369.8],"eyes":[376.7,724]},{"hand":[350.7,1124.5],"other":[1120.1,919],"cap":[789.2,402.2],"eyes":[567.2,698.3]},{"hand":[195.3,1094.5],"other":[1101.8,768.2],"cap":[582.8,347.8],"eyes":[445.1,691.2]},{"hand":[117.3,1047.7],"other":[374.3,1141.1],"cap":[541.1,401.6],"eyes":[446.2,759.3]},{"hand":[86.4,1067.9],"other":[1032.2,1141.9],"cap":[564.7,471.7],"eyes":[457.4,825.8]},{"hand":[136.3,1034.7],"other":[992.5,1135.4],"cap":[523,437],"eyes":[459.6,801.6]},{"hand":[88.7,835.5],"other":[1092.9,898.5],"cap":[775.4,391.6],"eyes":[509.8,649.3]},{"hand":[371.8,586.4],"other":[656.2,604.9],"cap":[657.3,384.6],"eyes":[495.9,717.6]},{"hand":[319.8,1135.6],"other":[1009.9,1064.2],"cap":[785.6,431.3],"eyes":[558.5,723.4]},{"hand":[69.7,1080],"other":[1069.7,1155.1],"cap":[413.1,588],"eyes":[420.5,958]},{"hand":[232.8,428.7],"other":[926.9,363],"cap":[675.8,346.4],"eyes":[491.6,667.3]},{"hand":[198.6,1062.2],"other":[857.9,1137.2],"cap":[672.3,366.4],"eyes":[493.7,690.5]},{"hand":[35.6,833.1],"other":[234.7,939.5],"cap":[543.5,385.1],"eyes":[417.9,733.2]},{"hand":[234.4,653.5],"other":[1065.7,633.4],"cap":[643.4,414.7],"eyes":[499.7,755.7]}]];
const names=['At rest','Coil','Prime','Carve','Reverse','Backhand','Hook','Reel','Spring','Dive','Land','Cap dip','Erupt','Guard','Flinch','Defeat','Triumph','Watch','Twin cut','Gather'];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Sicklecap flexes its claws and watches for an opening.',''],
 ['physical','Frost Carve','slash',1,20,100,5,1,'Three quick ice cuts build 20 Signal.','RLR'],
 ['energy','Spore Burst','spore',1,-35,95,5,1,'A cloud of toxic spores has a 25% chance to poison.','P'],
 ['jab','Quick Jab','slash',0,5,100,5,.60,'A quick jab with the tip of one blade has priority.','J'],
 ['slam','Surge Slam','leap',1,10,80,12,1.5,'A heavy overhead strike lands late in the turn.','D'],
 ['breaker','Rift Breaker','shard',1,-55,90,5,1.55,'A splinter of ice punches through the target’s defences.','B'],
 ['spark','Signal Tap','slash',5,30,100,5,.65,'A light strike restores 30 Signal.','J'],
 ['wave','Energy Ripple','spore',10,10,95,5,.55,'A pulse from under the cap restores 10 Signal.','P'],
 ['cleave','Crosscut','slash',15,-15,100,20,1.20,'Two intersecting slashes have a 20% critical chance.','RL'],
 ['dash','Flash Strike','slash',20,-20,95,5,1.10,'A low, fast cut takes priority.','U'],
 ['breach','Guard Split','slash',30,-25,100,5,1.05,'An upward hook cuts through enemy defences.','U'],
 ['rush','Pulse Rush','shard',40,-40,90,5,.85,'A pair of frozen spikes takes priority.','BB'],
 ['special','Switchback','leap',50,20,0,0,1.10,'A leaping slash and a diving follow-up restore 20 Signal.','UD'],
 ['burst','Venom Hook','hook',60,-55,85,10,1.23,'Drains up to 12 enemy Signal and can poison the target.','H'],
 ['crash','Titan Crash','leap',80,-65,80,15,2.4,'A rising strike sets up a heavy two-blade crash.','UD'],
 ['surge','Whiteout Waltz','surge',0,0,0,0,2.05,'A flurry of frozen blades lowers Defence by one stage.','RLD'],
 ['guard','Guard','guard',0,30,0,0,0,'The two sickles brace a shield of ice.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Sicklecap recoils and regains its footing.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Sicklecap recovers HP from an ally or item.',''],
 ['win','Victory','win',0,0,0,0,0,'Sicklecap leaps up and shows off its blades.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'Sicklecap folds beneath its cap.',''],
 ['role','Power Strike','slash',0,-40,0,0,1.45,'Both hooks close on the target at once.','C']
];

const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15 specialty','Level 20','Level 30','Level 40','Level 50 • Once per battle','Level 60 specialty','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Attacker role'];
const timings={1:[0,178,364],8:[0,206],11:[0,229],12:[0,533],14:[0,484],15:[0,151,331]};
const ends=[2100,1270,1360,814,1190,1130,950,1080,1390,948,1060,1260,1660,1430,1550,3330,1325,760,1212,2400,2312,1190];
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
const sizeOf=r=>r?357:362;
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

const ice=['#d5ffff','#5bddff','#366ddd'],glaze=['#f2fbff','#80f3ff','#945aff'];
const acid=['#f6ffb9','#b7fc35','#50a826'],berry=['#ffe0fc','#ff52b7','#bc239b'];
const sin=Math.sin,cos=Math.cos;
function splinter(c,x,y,size,a,angle,p){
 place(c,x,y,a,angle,size,()=>{
   point(c,[-8,0,1,-5,19,-1,3,6],p[2]);
   point(c,[-8,0,1,-5,19,-1,3,2],p[1]);
   point(c,[-8,0,1,-5,8,-3,1,-1],p[0]);
   point(c,[3,2,19,-1,3,5],white)
 })
}
function grain(c,x,y,size,a,col,phase=0){
 place(c,x,y,a,phase,size,()=>{
  oval(c,0,0,1,1,col[2]+'9a');oval(c,0,0,.89,.89,col[1]+'a6');
  oval(c,0,0,.93,.93,col[0],.105);
  oval(c,-.26,-.4,.3,.18,white,0,-.45);oval(c,.43,.3,.14,.14,col[0]);
 })
}
function ring(c,x,y,u,p,size=1){
 if(u<=0||u>390)return;
 const a=u/390;
 place(c,x,y,(1-a)**1.5,0,size,()=>{
  oval(c,0,0,25+128*Math.sqrt(a),4+17*a,p[0],3);
  for(let j=0;j<9;j++){
   let s=j%2?1:-1,v=18+random(j+43)*86;
   splinter(c,s*(20+v*a),-(24+random(j+72)*27)*sin(a*Math.PI),(.2+random(j)*.27),1,s*7*a,p)
  }
 })
}
// A blade cuts a tapered, slightly bowed arc, leaving behind a fading ice core.
function arc(c,X,Y,t,angle,L,wide,col,ven,r,life=322,bow=23){
 if(t<-103||t>life)return;
 let u=clamp((t+103)/211),b=clamp((t-41)/(life-41)),a=pulse(t,-104,-48,65,life);
 place(c,X,Y,a,angle,1,()=>{
   const at=(f,s=0)=>[(f-.5)*L,bow*(2*f-1)**2+s];
   function ribbon(off,w,colour){
    let pts=[];
    for(let j=0;j<=25;j++){let f=mix(b,u,j/25);pts.push(...at(f,off-Math.pow(Math.max(0,sin(f*Math.PI)),.76)*Math.sqrt(sin(Math.PI*j/25))*w))}
    for(let j=25;j>=0;j--){let f=mix(b,u,j/25);pts.push(...at(f,off+w*sin(f*Math.PI)*.36*sin(Math.PI*j/25)))}
    point(c,pts,colour)
   }
   ribbon(0,wide*1.53,col[2]+'70');ribbon(0,wide,col[1]);ribbon(-1,wide*.56,col[0]);ribbon(-2,wide*.27,white);
   ribbon(wide*.27,wide*.18,ven[1]);
   if(r)for(let f of [.36,.57,.75])if(f>b&&f<u){
    const [x,y]=at(f,wide*.22);
    point(c,[x-11,y,x-32,y+16,x+16,y-1],col[0]);point(c,[x-6,y,x-25,y+11,x+11,y],ven[1])
   }
   if(u<1)star(c,...at(u),1,14+wide/2,col[0],.48);
 })
}
function flakes(c,x,y,t,p,scale=1,count=11){
 if(t<0||t>430)return;
 let u=t/430,a=1-(1-u)**2;
 for(let j=0;j<count;j++){
  let theta=2.4*j,r=(33+random(j+25)*110)*a*scale,h=theta+u*(random(j+4)*6-3);
  let px=x+r*cos(theta),py=y+r*sin(theta)*.7+u*u*57;
  if(j%4===0)star(c,px,py,1-u,8*scale*(1-u),p[1],h);
  else splinter(c,px,py,(1-u)*(.32+.62*random(j+9))*scale,1-u*u,h,p)
 }
}
function cut(c,t,code,v,poison,r,x,y,f=1,hold=290){
 let angle=({L:-.86,R:.74,U:-1.03,D:1.17,J:-.1,C:.72})[code]||0;
 let l=(code==='J'?218:code==='D'?325:304)*f;
 if(code==='C')arc(c,x,y,t,-angle,l,26*f,v,poison,r,hold,-29);
 arc(c,x,y,t,angle,l,(code==='D'?32:19)*f,v,poison,r,hold,code==='L'?-35:29);
 if(code!=='J')arc(c,x+12,y+24,t-31,angle,l*.74,6*f,v,poison,false,hold,13);
 if(t>=0){
  burst(c,x,y,t,v,f*.72);flakes(c,x,y,t,v,f,11);
  if(code==='D')ring(c,x,519,t,v,1.05);
 }
}
function pathCloud(c,x,y,life,col,r,size=1){
 if(life<0||life>=773)return;
 const u=life/773,h=1-(1-u)**3;
 place(c,x,y,pulse(life,0,77,259,773),0,size,()=>{
  for(let j=0;j<11;j++){
    const b=j*2.4+1.1*u,dist=(58+42*random(j))*h,px=cos(b)*dist,py=sin(b)*dist*.82-29*u;
    const rad=(20+random(j+34)*26)*(h+.4);
    halo(c,px,py,rad*1.69,col[1],'6b');
    oval(c,px,py,rad,rad*.9,col[2]+'3f');oval(c,px+3,py-4,rad*.86,rad*.74,col[1]+'20');
  }
 });
 for(let j=0;j<24;j++){
   const theta=j*2.39+u*(r?1:-1),dist=(56+random(j+83)*109)*h;
   let px=x+cos(theta)*dist*size,py=y+sin(theta)*dist*.71*size-54*u;
   let a=(1-u*u);
   if(j%5===0)star(c,px,py,a,9*(1-u)*size,col[0],u*3);
   else grain(c,px,py,(5+random(j)*9)*(1-u*.72)*size,a,col,theta)
 }
}
function spores(c,src,h,col,r,small=false){
 const v=small?.58:1,x=775,y=353,count=small?9:23;
 const [sx,sy]=src;
 // Standard produces one fan. The fluted cap fires three narrow, twisting jets.
 for(let j=0;j<count;j++){
   const d=h+254-(j%6)*19,span=246+random(50+j)*75;
   if(d<0||d>span)continue;
   const p=d/span,n=(r?j%3-1:random(j+77)-.5),a=pulse(p,-.01,.15,.78,1);
   let px=mix(sx+(r?n*52:0),x+42*random(j),p),py=mix(sy,y-44+random(24+j)*94,p);
   py+=sin(p*Math.PI)*((r?54*n*cos(p*3.8):n*166)*v-22)+8*sin(6*p+j);
   halo(c,px,py,24*v,col[1],'51');grain(c,px,py,(6+random(j+4)*9)*v,a,col,j+p*2);
 }
 burst(c,x,y,h,col,.77*v);pathCloud(c,x,y,h,col,r,v)
}
function frostBolt(c,pt,t,col,r,tiny){
 let u=clamp(1+t/240),s=tiny?.62:1;
 if(t>-240&&t<71){
   const x=mix(pt[0],757,u),y=mix(pt[1],350,u)-sin(u*3.14)*24;
   place(c,x,y,pulse(t,-240,-179,2,71),0,s,()=>{
    for(let j=-1;j<=1;j++){
     let l=j?-57:-16;point(c,[l,-15+j*27,l-120,-8+j*28,l+14,1+j*27],col[1]+'a5');
     splinter(c,l,27*j,j?1.8:3.1,1,j*.16,col);
    }
   });
 }
 burst(c,750,351,t,col,s);flakes(c,766,349,t,col,s)
}
function hookFX(c,pt,t,col,ven,r){
 const x=735-62*pulse(t,52,216,297,542),y=378;
 const u=pulse(t,-152,-14,163,461);
 // The glowing inner track follows a recurved barb, then pulls back.
 if(u){
  place(c,x,y,u,-.42+ease(t,49,312)*.82,.57+.53*u,()=>{
   c.beginPath();c.moveTo(-112,58);c.bezierCurveTo(18,102,149,-34,8,-95);c.bezierCurveTo(78,-40,16,35,-99,17);c.closePath();
   c.fillStyle=ven[2]+'a9';c.fill();c.strokeStyle=ven[1];c.lineWidth=5;c.stroke();
   c.beginPath();c.moveTo(-91,42);c.bezierCurveTo(12,62,122,-36,14,-91);c.strokeStyle=ven[0];c.lineWidth=6;c.stroke();
   if(r)for(let j=0;j<2;j++)point(c,[j*26,13-j*16,8+j*18,-11-j*18,23+j*19,3-j*22],ven[0])
  })
 }
 if(t>=0){
  burst(c,741,372,t,ven,.83);pathCloud(c,764,368,t,ven,r,.59);
  for(let j=0;j<8;j++){
   const f=(t-86-35*j)/320;if(f<=0||f>1)continue;
   const px=mix(x,pt[0],f),py=mix(y,pt[1],f)-57*sin(f*Math.PI);
   grain(c,px,py,9-2*f,sin(f*Math.PI),ven,0)
  }
 }
}
function crystalGuard(c,x,y,t,col){
 let v=pulse(t,84,273,776,1090);
 place(c,x,y,v,0,v,()=>{
   halo(c,0,0,125,col[1],'66');
   const verts=[[0,-131],[68,-77],[59,65],[0,136],[-59,65],[-68,-77]];
   for(let j=0;j<6;j++){
     const s=verts[j],q=verts[(j+1)%6];point(c,[0,0,...s,...q],col[j%3]+'83');point(c,[0,0,...s,...q],col[0],2)
   }
   point(c,verts.flat(),col[1],5);star(c,0,0,1,17,white);
   if(t>520)flakes(c,0,0,t-520,col,.88)
 })
}
// Spinning flakes move behind and in front of the attacker in separate passes.
function vortex(c,ms,front,x,y,col,ven){
 let f=pulse(ms,22,425,1520,1850),z=ease(ms,356,1760);
 if(!f)return;
 for(let n=0;n<36;n++){
  const a=n*2.4+ms*.003+5*z,dy=(n*0.463+ms/1628)%1,depth=sin(a);
  if((depth>=0)!==front)continue;
  const px=x+cos(a)*(95+53*dy)*(1-z*.18),py=512-275*dy+depth*19;
  if(n%3===0)grain(c,px,py,6+3*depth,f*sin(dy*Math.PI),ven,n);
  else splinter(c,px,py,(.26+.62*random(n))*(1+.32*depth),f*sin(dy*Math.PI),a+n+z*5,col);
 }
 if(!front)for(let j=0;j<3;j++){
    let u=(ms/908+j/3)%1;
    place(c,x,511-u*206,f*Math.sin(u*Math.PI)*.65,0,1,()=>{
      oval(c,0,0,125+18*u,14+8*u,col[1],2);
    })
 }
}

// One move selection resolves once. Secondary contacts are visual accents within it.
function sample(i,ms,radiant=false){
 const r=radiant,m=moves[i],t=ms-m.land,last=m.hits.at(-1)||0,a=anchors[+r],sc=sizeOf(r)/1254;
 const p=r?glaze:ice,v=r?berry:acid,base=524-533*sc,under=[],above=[];
 let x=300,y=base,k=0,ghost=0;

 const delta=(j,part)=>[(627-a[j][part][0])*sc,(a[j][part][1]-627)*sc];
 const pt=(j,part)=>{let [u,w]=delta(j,part);return [x+u,y+w]};
 const dest=(j,part='hand')=>Math.min(614,Math.max(542,714-delta(j,part)[0]));
 const choose=(arr,clock=ms)=>{let d=0;for(let [b,n] of arr)if(clock>=b)d=n;return d};
 function course(clock,arr){[x,y]=track(clock,arr.map(([z,u,w=0])=>[z,u,base-w]))}
 function wind(time,a,b,c,d){return pulse(time,a,b,c,d)}
 function streak(f,dy=0){
   ghost=Math.max(ghost,f*.66);
   under.push(c=>lines(c,x-17,y+dy,.64*f,p,.82))
 }
 function twinkle(part,alpha,tint){
  if(alpha<.01)return;
  const [dx,dy]=delta(k,part);
  above.push((c,sheet,scale=1)=>{let xo=x+scale*dx,yo=y+dy;
    place(c,xo,yo,alpha,0,1,()=>{halo(c,0,0,28,tint[1]);star(c,0,0,1,12,tint[0],ms/205)})
  })
 }
 if(ms<0||!i){
   if(!i&&ms>=0){
    const w=ms%2100;k=w>=540&&w<1140?17:0;
    twinkle('hand',pulse(w,510,681,836,1022),v);
   }
 }else if(i===1||i===8){
   const tri=i===1,delay=tri?178:206,lim=tri?364:delay,d=t-lim;
   const dx=dest(3),dx2=dest(5,'other');
   let list=[[-340,300],[-247,279],[-149,366,23],[-35,dx-18,31],[0,dx,22],[54,dx-3,18],[delay-77,dx-54,9],[delay,dx2,21]];
   if(tri)list.push([delay+48,dx2-7,18],[lim-76,dx-38,23],[lim,dx+13,39]);
   list.push([lim+71,tri?dx+10:dx2-8,11],[lim+240,389,36],[lim+364,300],[lim+527,300]);
   course(t,list);
   k=choose([[-315,1],[-223,2],[-61,3],[72,4],[delay-38,5],[tri?delay+82:10000,2],[tri?lim-40:10000,3],[lim+93,8],[lim+293,10],[lim+461,0]],t);
   streak(wind(t,-247,-183,-54,37)+.5*wind(d,80,126,216,292));
   under.push(c=>{ring(c,286,519,t+222,p,.72);ring(c,306,519,d-313,p,.61)});
   m.hits.forEach((h,j)=>{
    const amp=tri?[.79,.82,.95][j]:1.1;
    above.push(c=>cut(c,t-h,m.chain[j],p,v,r,748+j*12,tri?[374,390,351][j]:364,amp,tri?230:397));
   });
 }else if(i===2||i===7){
   const small=i===7;
   k=choose([[23,11],[small?107:121,12],[small?377:509,17],[small?589:781,0]]);
   course(ms,[[0,300],[102,286],[165,315,10],[386,302],[665,300]]);
   const [u,w]=delta(12,'cap'),src=[315+u,base-8+w+5];
   let fan=wind(ms,38,118,204,420);
   under.push(c=>{
    place(c,...src,fan,0,small?.63:1,()=>{
      for(let n=0;n<12;n++){
       let h=clamp((ms-70-4*n)/250),theta=3.17+n*.282;
       grain(c,80*cos(theta)*h,41*sin(theta)*h,3+6*h,1-h,v,theta)
      }
    })
   });
   above.push(c=>{spores(c,src,t,v,r,small);if(!small)flakes(c,783,340,t,p,.62,7)})
 }else if(i===13){
   k=choose([[32,19],[137,2],[246,6],[486,7],[721,1],[858,8],[987,10],[1168,0]]);
   const dx=dest(6)+23;
   course(t,[[-340,300],[-212,275],[-148,308,12],[-65,dx-76,24],[0,dx,12],[93,dx,9],[234,dx-55],[373,dx-66],[516,480,15],[646,325,19],[714,300],[931,300]]);
   twinkle('hand',wind(ms,64,178,413,602),v);streak(wind(t,-180,-105,-40,34));
   let loc=pt(k,'hand');
   above.push(c=>hookFX(c,loc,t,p,v,r));under.push(c=>ring(c,298,519,t-692,p,.72))
 }else if(i===12||i===14||i===4){
   const dbl=i!==4,high=i===12,d=t-last,dx=dest(6);
   const keys=[[-340,300],[-258,276],[-166,368,58],[-103,460,74],[0,dx+7,dbl?47:5]];
   if(dbl)keys.push([48,dx-8,39],[last*.36,414,1],[last*.45,395],[last*.57,422,37],[last*.75,502,76],[last*.87,561,57],[last,593,1]);
   keys.push([last+82,578],[last+222,453,41],[last+379,301],[last+561,300]);course(t,keys);
   k=choose([[-315,1],[-237,8],[-121,9],[-48,dbl?6:18]],t);
   if(dbl&&t>52)k=choose([[52,8],[last*.279,10],[last*.49,8],[last*.69,9],[last-43,18]],t);
   if(d>76)k=choose([[76,10],[154,8],[319,10],[510,0]],d);
   streak(.87*wind(t,-232,-156,-52,19)+(dbl?.95*wind(d,-193,-146,-29,30):0));
   under.push(c=>{
    ring(c,273,520,t+233,p,.8);if(dbl)ring(c,398,518,t-last*.358,p,1);
    ring(c,592,520,d,p,.91);ring(c,310,519,d-352,p,.59)
   });
   above.push(c=>{
    if(dbl)cut(c,t,'U',p,v,r,734,349,.98);
    cut(c,d,'D',p,v,r,751,386,i===14?1.14:.96);
    if(dbl)arc(c,759,381,d-25,1.98,275,17,p,v,r,284,-24);
    if(high)for(let j=0;j<6;j++){
      const u=(d-j*28-47)/348;if(u<=0||u>=1)continue;
      star(c,mix(694,393,u),376-71*sin(u*Math.PI)+j*6,sin(Math.PI*u),10,mint[0],3*u)
    }
   })
 }else if(i===3||i===6||i===9||i===10||i===21){
   const strong=i===21,fast=i===9,up=i===10;
   const at=dest(strong?18:6),ht=fast?4:up?53:18;
   k=choose([[32,1],[139,strong?19:fast?8:2],[247,strong?18:6],[443,7],[538,8],[667,10],[835,0]]);
   course(t,[[-340,300],[-184,fast?280:289],[-100,415,ht*.31],[0,at,ht],[62,at-7,ht*.96],[163,494,26],[329,307],[418,300]]);
   const f=wind(t,-196,-123,-39,61);
   streak(f*(fast?1.22:.73),9);
   under.push(c=>{ring(c,287,517,t+174,p,.61);ring(c,307,519,t-305,p,.5)});
   if(strong){twinkle('hand',pulse(t,-238,-135,-84,25),p);twinkle('other',pulse(t,-238,-127,-90,34),p)}
   above.push(c=>{
    cut(c,t,m.chain,p,v,r,738,up?332:fast?412:380,strong?1.07:fast||up?.83:.69);
    if(i===6)for(let j=0;j<4;j++){
      let u=(t-j*61)/340;if(u>0&&u<1)star(c,mix(737,360,u),368+14*j-55*sin(Math.PI*u),sin(Math.PI*u),10,mint[0],u*4)
    }
   });
 }else if(i===5||i===11){
   const tiny=i===11;k=choose([[30,19],[139,3],[tiny?309:10000,5],[465+last,7],[648+last,0]]);
   course(ms,[[0,300],[119,281],[201,321],[355,296],[491+last,303],[692+last,300]]);
   const source=pt(3,'hand');
   twinkle('hand',pulse(ms,35,144,204,328),p);
   for(let h of m.hits)above.push(c=>frostBolt(c,source,t-h,p,r,tiny));
 }else if(i===15){
   k=choose([[51,11],[298,12],[788,2],[1032,4],[1256,19],[1648,1],[1805,8],[1914,9],[2000,3],[2117,4],[2167,5],[2276,9],[2335,18],[2489,10],[2610,8],[2785,10],[3014,0]]);
   course(ms,[[0,300],[271,302],[460,301,16],[735,300],[1416,300],[1730,275],[1879,400,58],[1957,503,72],[2050,571,45],[2120,534,34],[2201,607,17],[2294,560,51],[2381,598],[2460,584],[2693,412,46],[2831,300],[3100,300]]);
   const f=wind(ms,545,1343,1745,2055);
   twinkle('hand',f,v);twinkle('other',f,v);
   streak(wind(ms,1775,1842,2044,2140));
   under.push(c=>{vortex(c,ms,false,x,y,p,v);ring(c,292,520,ms-1752,p,1.22);ring(c,304,518,ms-2816,p,.85)});
   above.push(c=>{
     vortex(c,ms,true,x,y,p,v);
     m.hits.forEach((h,j)=>cut(c,t-h,m.chain[j],p,v,r,740+j*17,336+j*21,j===2?1.12:.85,287));
     const f=t-last;
     if(f>0&&f<625){
       let u=f/625;
       for(let j=0;j<7;j++){
        let w=(f-j*14)/470;if(w<=0||w>1)continue;
        let h=(77+72*sin(j/6*Math.PI))*pulse(w,0,.2,.47,1);
        let dx=706+j*37;
        place(c,dx,518,1-w*w,(j-3)*.094,1,()=>{
         point(c,[-22,0,-12,-.58*h,0,-h,17,-h*.37,24,0],p[2]+'ab');
         point(c,[-17,0,0,-h,2,-18],p[1]);point(c,[-17,0,-12,-.58*h,0,-h],p[0]);
         if(r)point(c,[-5,0,1,-.45*h,5,0],v[0])
        })
       }
       flakes(c,789,420,f-103,p,1.15,24);
       for(let j=0;j<3;j++)place(c,803+j*36,281+135*u,1-u,0,1,()=>point(c,[-13,-8,0,1,13,-8,13,1,0,13,-13,1],v[0]));
     }
   })
 }else if(i===16){
   k=choose([[40,1],[132,13],[983,1],[1077,0]]);
   x-=12*wind(ms,506,582,627,786);above.push(c=>crystalGuard(c,x+138,y+19,ms,p))
 }else if(i===17){
   k=ms<184?14:ms<349?10:0;x-=29*wind(ms,0,65,130,353);y-=12*wind(ms,0,51,111,244)
 }else if(i===18){
   k=choose([[34,11],[215,12],[818,17],[977,0]]);
   above.push(c=>mend(c,x,y,wind(ms,10,264,672,1046),ms))
 }else if(i===19){
   k=choose([[78,1],[226,16],[590,10],[764,16]]);
   const u=clamp((ms-214)/425);y-=182*u*(1-u);
   twinkle('hand',wind(ms,791,1055,1380,1721),v);twinkle('other',wind(ms,836,1110,1490,1951),v);
   above.push(c=>{ring(c,x,518,ms-603,p,.68);for(let j=0;j<8;j++)star(c,x+(j%2?1:-1)*(79+62*random(j)),y-14-random(j)*75,pulse(ms,255+j*77,390+j*77,557+j*88,1026+j*88),12,(j%2?p:v)[0],j+ms/638)})
 }else if(i===20){
   k=ms<211?14:ms<352?1:15;x-=24*wind(ms,0,70,216,460);
   y-=21*wind(ms,0,68,131,316);
   under.push(c=>ring(c,x,518,ms-321,p,.53))
 }
 function draw(list){return (g,sheet,sx=1)=>{g.save();for(const f of list)f(g,sheet,sx);g.restore()}}
 return {i,k,x,y,radiant,ms,ghost,under:draw(under),over:draw(above)}
}

function localScale(g){
 const {a,d}=g.getTransform();
 return Math.abs(d/a)||1;
}
function rig(radiant=false){
 const width=sizeOf(radiant),dim=radiant?296:442;
 return {name:'Sicklecap',radiant,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
  frame(m,t,g,d,i=m.i,sheet){
    const ms=m.contact?(t<m.contact?t/m.contact*m.land:m.land+(t-m.contact)*(i===15?740:410)):
      i===17?(t-.88)*500:i===20?(t-.68)*850:i===19?t*800:i===0?t*1000:t*505;
    const s=sample(i,Math.round(ms*1e6)/1e6,radiant);
    return {ownEffects:true,reactionFX:true,k:s.k,x:s.x,y:radiant?s.y:s.y+width/2-146,centerY:s.y,width,height:width,rightInset:width/2,hit:m.contact,ghost:s.ghost,under:[()=>s.under(g,sheet,localScale(g))],fx:[()=>s.over(g,sheet,localScale(g))]};
  }}
}
const base=rig();
window.ScanbornStills?.register(base.name,moves,names,base.dims,base.frame,()=>rig(true));
})();
