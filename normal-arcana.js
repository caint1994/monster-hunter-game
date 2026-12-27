// Signature effects for the original roster. All geometry lives in the battle
// player's coordinate system, including the mirror transform and contact clock.
(() => {
'use strict';
const TAU=2*Math.PI, {sin,cos,PI}=Math;
const names=new Set([
 'Terravex','Cragclaw','Tremormaw','Gravolith','Bouldrake','Monolithorn','Oaklord',
 'Frosthorn','Glacierfang','Frosttitan','Zephyris','Gustrel','Tempestalon',
 'Luminala','Prismwing','Solmystra','Ferravex','Gearmantis','Steelarchon',
 'Scorpionyx','Virofang','Venomcoil','Psionyx','Nebuloom','Astralume',
 'Cindergeist','Mourveil','Smokewraith'
]);
window.ScanbornArcaneSurges=function(s){
 const {g,name,x,y,t,under,colors,rand,C,R,P,path,line,ellipse,ring,glow}=s;
 if(!names.has(name))return false;
 if(t<=0||t>=1.65)return true;
 const [pale,light]=colors;
 const white='#fffef5',sun='#ffdd76',arc='#8afffc';
 const hit=R(t,1,1.51),flash=P(t,.88,1,1.025,1.23),intensity=P(t,.02,.24,1.25,1.64);
 const mix=(a,b,u)=>a+(b-a)*u;
 function at(X,Y,angle,sx,sy,opacity,paint){
   if(opacity<=.002||Math.abs(sx*sy)<.0001)return;
   g.save();
   g.translate(X,Y);if(angle)g.rotate(angle);g.scale(sx,sy);
   g.globalAlpha*=C(opacity);paint();g.restore();
 }
 function fade(a,paint){
   if(a<=.002)return;
   const v=g.globalAlpha;g.globalAlpha=v*C(a);paint();g.globalAlpha=v;
 }
 function gradient(X,Y,U,V,...stops){
   const fill=g.createLinearGradient(X,Y,U,V);
   stops.forEach((c,i)=>fill.addColorStop(i/(stops.length-1),c));
   return fill;
 }
 // Taper either end of a sampled curve. Use the same centreline for light
 // and silhouette, so the two strokes never separate on a tight bend.
 function ribbon(curve,width,fill,core,n=13){
   const side=[],points=[];
   for(let i=0;i<=n;i++)points.push(curve(i/n));
   for(let i=0;i<=n;i++){
     const f=i/n,next=points[Math.min(i+1,n)],prev=points[Math.max(i-1,0)];
     const dx=next[0]-prev[0],dy=next[1]-prev[1];
     const scale=width*(.012+Math.sin(PI*f))/(Math.sqrt(dx*dx+dy*dy)||1);
     side.push([-dy*scale,dx*scale]);
   }
   function sweep(r,col){
     g.beginPath();g.moveTo(...points[0]);
     for(let j=1;j<n;j++)g.lineTo(points[j][0]+side[j][0]*r,points[j][1]+side[j][1]*r);
     g.lineTo(...points[n]);
     for(let j=n-1;j>0;j--)g.lineTo(points[j][0]-side[j][0]*r,points[j][1]-side[j][1]*r);
     g.closePath();g.fillStyle=col;g.fill();
   }
   sweep(1,fill);if(core)sweep(.31,core);
 }
 function sparkle(X,Y,size,c=white,rot=0){
   at(X,Y,rot,size,size,1,()=>{
     path('M0 -1 Q.08 -.1 .7 0 Q.08 .1 0 1 Q-.08 .1 -.7 0 Q-.08 -.1 0 -1Z',c);
   });
 }
 function bolt(X,Y,U,V,c,seed,width=9){
   const pts=[[X,Y]];
   for(let j=1;j<8;j++){
     const f=j/8,d=(rand(seed+17*j+Math.floor(t*24))-.5)*.28;
     pts.push([mix(X,U,f)+(V-Y)*d,mix(Y,V,f)-(U-X)*d]);
   }
   pts.push([U,V]);
   for(const [w,col] of [[width,c],[width*.31,white]]){
     g.beginPath();g.moveTo(X,Y);
     for(let k=1;k<pts.length;k++)g.lineTo(...pts[k]);
     g.strokeStyle=col;g.lineWidth=w;g.stroke();
   }
 }
 function rock(X,Y,rad,rot,opacity){
   at(X,Y,rot,rad,rad,opacity,()=>{
     path('M-1 -.14 L-.48 -.9 .45 -.78 1 -.19 .71 .66 -.26 .92 -.9 .57Z',
       gradient(-.6,-1,.42,.85,'#ffdc96','#ae6441','#543747'),'#38273b',.068);
     path('M-1 -.14 L-.48 -.9 .45 -.78 .09 -.13 -.66 .15Z','#f4b367');
     path('M.09 -.13 L.45 -.78 1 -.19 .71 .66 .33 .38Z','#733d36');
     path('M-.88 -.24 L-.48 -.9 .45 -.78 -.37 -.63Z','#fff2bc');
     path('M-.79 .23 L-.11 .06 .17 -.5 .05 .15 .29 .44 -.15 .24Z','#ff8930');
   });
 }
 // Carved columns have irregular crowns and taper towards a buried base.
 function column(X,Y,w,h,tilt,ice=false){
   at(X,Y,tilt,w,h,1,()=>{
     const face=ice?['#dfffff','#70edff','#2f69cc','#394189']:['#fbd277','#c18450','#704346','#36293f'];
     path('M-.97 .02 L-.81 -.76 -.08 -1 .69 -.85 .92 -.31 .86 .02Z',
       gradient(0,-1,0,0,...face));
     path('M-.81 -.76 L-.08 -1 .69 -.85 .02 -.68Z',face[0]);
     path('M.02 -.68 L.69 -.85 .92 -.31 .86 .02 .12 .02Z',ice?'#2547959f':'#452b36ae');
     path('M-.81 -.76 L-.56 -.73 -.38 -.03 -.61 -.29Z',ice?'#f4ffffd9':'#ffe29396');
     path('M.02 -.68 L.19 -.42 .09 -.36 .31 -.17 .13 -.23 -.03 -.4 .09 -.45Z',ice?'#efffff':'#ffac36');
   });
 }
 function iceSpike(X,Y,length,breadth,a,opacity=1){
   at(X,Y,a,length,breadth,opacity,()=>{
     path('M-.10 0 L.09 -.68 .38 -.84 1 0 .36 .9 .1 .65Z',
       gradient(0,1,.52,-.65,'#353589','#1672b8','#6deaff','#efffff'));
     path('M.1 .65 L.36 .9 1 0 .29 .26Z','#627fe5');
     path('M.09 -.68 L.38 -.84 1 0 .36 -.55Z',white);
     path('M.29 .26 L1 0 .36 -.55Z','#beffff');
     path('M.29 .26 L.36 -.55 .14 -.32Z','#6ce2ff');
   });
 }
 function crescent(X,Y,a,size,c,inside=white,op=1){
   at(X,Y,a,size,size,op,()=>{
     path('M-109 65 Q-10 -96 128 -64 Q17 -59 -109 65Z',c);
     path('M-109 65 Q-1 -79 128 -64 Q11 -68 -109 65Z',inside);
     path('M-68 47 Q-17 -11 46 -26 Q-11 -4 -68 47Z',c);
   });
 }
 function leaf(X,Y,r,a,c){
   at(X,Y,a,r,r,1,()=>{
     path('M0 0 Q.38 -.9 1.62 -.38 Q.84 .52 0 0',c);
     path('M0 0 L1.4 -.32 .58 -.07Z','#fcffb6');
   });
 }
 function looseShards(ice,n=9){
   for(let i=0;i<n;i++){
     const a=(i+.21)*TAU/n,u=R(t,.97+rand(i)*.055,1.47+rand(26+i)*.11);
     if(u<=0||u>=1)continue;
     const X=810+cos(a)*(17+117*u),Y=377+sin(a)*(15+99*u)-sin(u*PI)*49;
     if(ice)iceSpike(X,Y,18+17*rand(i),10,a+1.8*u,1-u*u);
     else rock(X,Y,6+11*rand(i),a+4*u,1-u*u);
   }
 }
 g.save();
 g.globalAlpha*=intensity;g.lineJoin='round';g.lineCap='round';
 try{
 switch(name){
 case 'Terravex': { // Hollow Ambush — a travelling burrow dives, then breaches.
   const dive=R(t,.26,.47),u=R(t,.43,.99),tip=308+431*u;
   if(under){
     fade(dive*(1-hit),()=>{
       ellipse(tip,497,87+49*u,16+12*u,'#3a1f37');
       ring(tip,497,90+48*u,18+11*u,'#ffb568',6);
       ring(tip,497,65+36*u,12+7*u,'#d96632',3);
     });
     for(let i=0;i<12;i++){
       const q=R(t,.35+i*.048,.72+i*.048),X=302+i*39;
       if(q>0&&q<1)rock(X,490-sin(PI*q)*(25+51*rand(i)),(10+14*rand(8+i))*sin(q*PI),i+q*5,1-q*q);
     }
   }else{
     const burst=P(t,.83,1.015,1.075,1.37);
     for(let j=0;j<5;j++){
       const X=677+44*j;
       column(X,505,18+rand(j)*17,(105+100*rand(4+j))*burst,(j-2)*.27);
     }
     fade(burst,()=>crescent(773,392,-.5,1.05,'#f59046'));
     looseShards(false);
   }
   break;
 }
 case 'Cragclaw': { // Ravine Rend — opposed rock shears converge without rotating.
   if(under){
     const f=R(t,.22,.98);
     for(const sign of [-1,1])ribbon(a=>[358+461*f*a,381+sign*(60+98*sin(PI*a)-60*a*f)],14*f,'#db7223',sun);
   }else{
     const q=R(t,.42,1),v=R(t,.9,1),X=441+359*q+34*hit;
     for(const side of [-1,1])at(X,373+side*(136-115*v+63*hit),0,1,-side,1-hit,()=>{
       path('M-106 47 L-72 -9 -6 -42 103 -21 41 -13 26 8 -11 1 -39 31Z',gradient(0,-40,0,48,'#543446','#cd7145',sun),'#56344b',3);
       path('M-72 -9 L-6 -42 103 -21 -11 -18Z','#ffbd64');
       path('M-106 47 L-39 31 -11 1 26 8 41 -13 103 -21 35 -4 24 23 -4 10 -34 41Z',white);
       path('M-59 -8 L-22 -22 36 -17 -22 -14Z',sun);
     });
     fade(flash,()=>{crescent(826,363,.84,1.12,'#ff8837');crescent(790,378,-.33,.98,'#ff8837')});
     looseShards(false,6);
   }
   break;
 }
 case 'Tremormaw': { // Continental Rupture — a hot, widening fault line.
   const v=R(t,.28,1),mouth=R(t,.74,1);
   if(under){
     const fissure=f=>[352+502*f*v,497+9*sin(f*54)*v+11*f];
     fade(v*(1-hit),()=>{ribbon(fissure,35*mouth+4,'#422031','#ef551a',23);ribbon(fissure,8*mouth+1,sun,white,23)});
     for(let i=0;i<9;i++){
       const q=P(t,.33+.071*i,.48+.071*i,.99+.03*i,1.25+.038*i);
       if(q>0)column(418+i*56,489,24+8*rand(i),(54+119*i/8)*q,.21*(i%2?-1:1));
     }
   }else{
     for(let i=0;i<4;i++){
       const v=P(t,.77+i*.048,.98+i*.03,1.06+i*.05,1.39+i*.03);
       if(v<=0)continue;
       ribbon(f=>[680+58*i+(i-1)*f*32+sin(f*24+i)*6,506-f*v*(152+120*rand(i))],20*v,'#ff7224',sun);
     }
     looseShards(false,12);
   }
   break;
 }
 case 'Gravolith': { // Shale Barrage — hang five pieces in the air, then volley.
   for(let j=0;j<5;j++){
     if(under!==(j%2===0))continue;
     const f=R(t,.035+j*.048,.45+j*.041),a=R(t,.68+j*.059,1+j*.058);
     const from=275+j*72,to=255-53*sin(j*PI/4);
     const X=mix(from,820+(j-2)*20,a),Y=mix(487+(to-487)*f,350+19*j,a)-48*sin(PI*a);
     if(f>0&&a<1){
       if(a>0)ribbon(v=>[X-(X-from)*.56*v,Y-(Y-to)*.45*v-35*sin(v*PI)],16,'#d67848b5',sun);
       glow(X,Y,59,'#ffa52c90');rock(X,Y,35*f,t*4+j,1);
     }
     if(a===1)fade(P(t,.98+j*.058,1+j*.058,1.04+j*.058,1.2+j*.058),()=>ring(X,Y,56,42,sun,4));
   }
   if(!under)looseShards(false);
   break;
 }
 case 'Bouldrake': { // Avalanche Wheel, dark tread with a luminous edge.
   const u=P(t,.08,.5,1.01,1.37),radius=132+hit*80;
   fade(u,()=>{
     if(under){
       ring(x,y,radius,radius,'#784134',30);ring(x,y,radius+16,radius+16,sun,5);
       ring(x,y,radius-21,radius-21,'#ffb247',5);
       for(let j=0;j<10;j++){
         const a=j*TAU/10+7*t;
         rock(x+cos(a)*radius,y+sin(a)*radius,26+6*rand(j),a+PI/2,1);
       }
     }else for(let j=0;j<3;j++){
       ribbon(f=>{const a=f*1.87+j*TAU/3+t*7,r=radius+24-f*28;return [x+cos(a)*r,y+sin(a)*r];},9,'#ed8130',white);
     }
   });
   if(!under)looseShards(false,8);
   break;
 }
 case 'Monolithorn': { // Bedrock Bastion — a gate with luminous cornerstones.
   if(under){
     for(const sign of [-1,1]){
       const u=R(t,.08,.42);
       const X=326+sign*124;
       column(X,492,50,284*u,.04*sign);
       at(X,492-187*u,0,1,u,u,()=>path('M-28 0l28 -22 28 22 -28 21Z',sun,'#6c342f',4));
     }
     at(326,213,0,1,R(t,.29,.58),1,()=>{
       path('M-179 -10 L-135 -28 H135 L179 -10 155 22 H-155Z','#824332','#ffcf70',4);
       path('M-179 -10 L-135 -28 H135 L179 -10Z','#e8b464');
       path('M-51 -34 H51 L31 8 0 36 -31 8Z','#c57439',sun,4);
       path('M-15 -18 L0 -25 16 -18 0 15Z',white);
     });
   }else{
     for(let i=0;i<5;i++){
       const u=P(t,.51+.108*i,.65+.098*i,.88+.095*i,1.16+.093*i);
       column(505+80*i,510,41,(96+39*i)*u,.28);
     }
     looseShards(false);
   }
   break;
 }
 case 'Oaklord': { // Ancient Sanctuary — leaf canopy, knotted boughs and running roots.
   if(under){
     const v=R(t,.04,.62);
     for(const sign of [-1,1]){
       at(321,503,0,sign*v,v,1,()=>{
         path('M183 13 C109 -40 170 -60 116 -156 Q83 -196 96 -248 Q105 -185 132 -186 Q153 -254 65 -290 L1 -319 Q72 -308 87 -320 L48 -354 Q118 -328 144 -275 L186 -304 Q155 -248 170 -213 Q188 -182 141 -128 C147 -68 130 -43 212 4Z',
           gradient(99,0,176,-263,'#523337','#985032','#bf853c','#6e5724'),'#f5bf56',4);
         path('M157 -7 Q112 -64 136 -126 Q174 -197 143 -215 Q147 -254 114 -294 Q182 -242 157 -178 C109 -81 188 -38 157 -7Z','#ffc158');
       });
       for(let i=0;i<9;i++){
         const a=i*.21-.23,X=321+sign*(70+102*cos(a))*v,Y=500-(222+100*sin(a))*v;
         const f=R(t,.34+.025*i,.66+.025*i);
         if(f>0)leaf(X,Y,(21+12*rand(i))*f,sign===1?a-1.89:PI-a+1.89,i%2?'#75cf44':'#cafa68');
       }
     }
     fade(P(t,.32,.7,1.08,1.47),()=>{glow(321,244,128,'#ddff777c');ring(321,491,168,29,'#d6ff78',5)});
   }else{
     const v=R(t,.53,1);
     for(let j=0;v>0&&j<3;j++){
       const curve=f=>[394+v*f*(473-j*30),489+(sin(f*13+j*2)*16-Math.pow(f,3)*(136+j*39))*v];
       ribbon(curve,19*Math.sqrt(v),'#815230','#ffca65',20);
       for(let i=1;i<5;i++){
         const at=curve(i/5);
         leaf(at[0],at[1],(17+rand(j+i)*12)*v,-2.1+.61*j,i%2?'#9bed64':'#b0ff88');
       }
     }
     fade(flash,()=>glow(812,374,100,'#c5ff75d9'));
   }
   break;
 }
 case 'Frosthorn': { // Hoarfrost Stampede — a lance with a wake of icy hoofprints.
   if(under){
     for(let i=0;i<8;i++){
       const q=P(t,.24+i*.1,.36+i*.1,.67+.08*i,1+.075*i);
       if(q)iceSpike(267+i*74,504,(79+97*rand(i))*q,34*q,-2.09+.25*rand(i));
     }
   }else{
     const f=P(t,.18,.8,1.015,1.25);
     iceSpike(x+65,y-37,197*f,38*f,-.16);
     iceSpike(x+78,y-21,127*f,18*f,.05);
     fade(f,()=>ribbon(q=>[x+127-q*315,y+29+sin(q*3)*84],10,'#55dfff',white));
     looseShards(true);
   }
   break;
 }
 case 'Glacierfang': { // Whiteout Hunt — snow flurry and snapping, serrated jaws.
   if(under){
     for(let j=0;j<4;j++)ribbon(f=>[x-87+311*f,y-92+j*65+26*sin(t*11+f*5+j)],13,'#9edbff78',arc);
     for(let i=0;i<19;i++){
       const f=(rand(i)+t*.89)%1;
       sparkle(155+768*f,213+269*rand(i+18)+28*sin(f*7),5+9*rand(i),white,i*.87);
     }
   }else{
     const f=R(t,.48,.94),q=R(t,.84,1);
     for(const sign of [-1,1])at(x+185,y+sign*(138-q*105),-.18,.97,-sign,f*(1-hit),()=>{
       path('M-141 -56 Q-34 -5 128 -33 L78 -3 Q-27 18 -141 -56Z','#6276db','#ddfaff',4);
       for(let k=0;k<5;k++)iceSpike(-75+k*44,-21+sin(k*.8)*13,k===1||k===4?85:48,17,1.44+.1*k);
     });
     fade(flash,()=>crescent(818,391,-.1,1.3,'#b599ff'));
     looseShards(true,11);
   }
   break;
 }
 case 'Frosttitan': { // Polar Citadel — icy keep, gatehouse and a descending frost lance.
   if(under){
     for(let i=-2;i<=2;i++){
       const a=Math.abs(i),u=R(t,.06+a*.09,.46+a*.08);
       const X=355+i*80,h=(247-a*39)*u;
       column(X,502,53,h,0,true);
       iceSpike(X,503-h*.81,114*u,43,-PI*.5);
       fade(u,()=>{
         for(let q=-1;q<=1;q++)line(X+q*14,502-h*.58,X+q*14,502-h*.44,arc,6);
       });
     }
     fade(R(t,.36,.61),()=>{
       path('M409 506 L406 423 428 413 447 424 467 413 484 423 506 412 533 423 537 506Z',
         gradient(414,419,490,516,white,'#61d7ee','#20549e'),arc,3);
       path('M452 502 V465 Q468 435 484 465 V502Z','#234587','#ddffff',4);
     });
   }else{
     const f=R(t,.55,1);
     fade(P(t,.37,.62,1,1.15),()=>{
       const X=446+378*f,Y=179+201*f;
       ribbon(z=>[mix(442,X,z),mix(181,Y,z)],22,'#68e4ffc7',white);
       iceSpike(X-68,Y-36,119,32,.49);
       sparkle(X-16,Y-10,29,white,t*7);
     });
     for(let i=0;i<5;i++){
       const u=P(t,.90+.017*i,1.03+.018*i,1.21,1.53);
       iceSpike(715+i*55,500,(109+74*rand(i))*u,40*u,-1.94+i*.2);
     }
     looseShards(true,7);
   }
   break;
 }
 case 'Zephyris': { // Slipstream Spiral, opposite sides of one advancing vortex.
   const u=R(t,.16,1);
   for(let j=0;j<3;j++){
     const a=t*9+j*TAU/3,r=55+u*68;
     if(under!==(sin(a)<0))continue;
     const stream=f=>{
       const v=a+f*8.7;
       return [x-112+f*(200+u*214)+cos(v)*31,y+sin(v)*r*(1-.61*f)+39*f];
     };
     fade((1-hit)*R(t,.04,.22),()=>ribbon(stream,19,j===0?'#36d7bf':'#88f9e9af',white,24));
   }
   if(!under)for(let i=0;i<4;i++){
     const q=R(t,.76+.063*i,1.21+.063*i);
     at(673+204*q,371,-.18,.36,1,sin(PI*q),()=>ring(0,0,24+127*q,24+127*q,i%2?arc:white,8));
   }
   break;
 }
 case 'Gustrel': { // Gale Talons — feathers and three cross-cutting, hooked blades.
   if(under){
     for(let i=0;i<9;i++){
       const v=(t*.83+rand(i))%1;
       at(x+48-205*v,y-106+73*rand(i+9)+146*v,-.73+sin(t*6+i),.64,.64,sin(v*PI),()=>{
         path('M0 0 Q-48 -55 -97 -12 L-58 -12 -86 -4 -37 -4 -61 2 Q-36 19 0 0Z','#99fff2',white,2);
         line(2,0,-67,-11,'#468eb8',3);
       });
     }
   }else{
     for(let i=0;i<3;i++){
       const v=R(t,.65+.043*i,.98+.025*i);
       at(x+128+i*41,y+57+i*19,-.8+i*.064,1.27*v,v,(1-hit),()=>{
         path('M-81 -120 Q88 -118 99 42 Q61 -66 -77 -98Z','#52b9bc','#e2ffff',3);
         path('M-77 -98 Q61 -66 99 42 Q58 -45 -77 -82Z',white);
       });
     }
     fade(P(t,.81,1,1.06,1.27),()=>crescent(825,383,1.44,1.24,arc));
   }
   break;
 }
 case 'Tempestalon': { // Thunderhead Dive — moving storm front with forked lightning.
   if(under){
     fade(P(t,.06,.43,.97,1.36),()=>{
       glow(647,237,160,'#689eff82');
       for(let j=0;j<8;j++){
         const X=390+j*64,Y=235+18*sin(t*5+j*2);
         ellipse(X,Y,89,45+rand(j)*18,gradient(X,Y-52,X,Y+50,'#9ffbff','#435983','#242b64'));
         if(j%2)line(X,Y+45,X-60,Y+141,'#9debff90',3);
       }
     });
     if(t>.34&&t<.87)bolt(471,239,691,251,arc,3,4);
   }else{
     fade(P(t,.37,.76,1,1.28),()=>ribbon(f=>[x-180+301*f,y-84+199*f*f-55*f],22,'#32aae8',arc));
     const q=R(t,.79,1);
     fade(P(t,.78,.91,1.075,1.34),()=>{
       bolt(685,211,688+129*q,226+161*q,sun,18,18);
       if(t>.92){bolt(767,295,878,428,arc,1,8);bolt(767,295,708,412,white,22,7)}
       glow(815,366,115,'#ffeb8877');
     });
   }
   break;
 }
 case 'Luminala': { // Dawn Dust — a rising sun that sheds a travelling cloud of light.
   if(under){
     const v=R(t,.04,.68);
     at(344,411-127*v,0,v,v,1,()=>{
       glow(0,0,180,'#ffaf44a9');
       for(let i=0;i<14;i++)at(0,0,i*TAU/14+t*.7,1,1,.77,()=>{
         path('M-15 -40 L0 -165 15 -40Z',gradient(0,-160,0,-60,'#ffce7300',sun));
       });
       ellipse(0,0,77,77,gradient(0,-75,0,56,white,sun,'#ff944c'));
       ring(0,0,91,91,white,4);
     });
   }else{
     const v=R(t,.38,1);
     for(let j=0;j<3;j++){
       const trail=f=>[403+438*f*v,241+132*f*f+32*sin(7*f+t*6+j)+16*j];
       fade(v*(1-hit),()=>ribbon(trail,12,'#ffcf686f',white,15));
       for(let i=0;i<8;i++){
         const u=(i/8+t*.4+rand(j))%1,[X,Y]=trail(u);
         sparkle(X,Y+89*hit+49*rand(i*6+j),6+14*rand(i+j),i%2?white:sun,t*.74);
       }
     }
     fade(flash,()=>glow(802,379,152,'#ffe9a68c'));
   }
   break;
 }
 case 'Prismwing': { // Mirage Cascade — white light refracts through floating prisms.
   const hues=['#ff76a6','#ffb85c','#fff9b4','#69f0c2','#6ed8ff','#b093ff'];
   const v=R(t,.32,.78),q=R(t,.74,1);
   if(under){
     for(let i=0;i<6;i++){
       const z=i-2.5;
       ribbon(f=>[516+318*q*f,327+f*54+z*(20+34*sin(f*PI))],7*q,hues[i],i%2?white:null);
     }
     ribbon(f=>[339+190*f*v,359-37*f],17*v,'#fff3a8',white);
   }else for(let j=-1;j<=1;j++){
     at(526+76*j+232*hit,317+80*j+18*sin(6*t+j),t*1.32+j,v,v,(1-hit),()=>{
       glow(0,0,80,'#ffe89b6e');
       path('M0 -72 L56 28 0 58 -56 28Z',gradient(-50,-60,54,40,white,hues[3],hues[5]),white,4);
       path('M0 -72 L9 16 -56 28Z','#fff5ba');
       path('M9 16 L0 58 -56 28Z',hues[0]);
       path('M0 -72 L56 28 9 16Z','#c6eaff99');
       sparkle(9,17,19);
     });
   }
   break;
 }
 case 'Solmystra': { // Solar Thread — an orbiting loom spins strands into a light snare.
   const u=R(t,.22,1);
   if(under){
     at(452,319,-t*1.91,1,.96,1,()=>{
       glow(0,0,128,'#ffb36370');
       for(let j=0;j<6;j++)at(0,0,j*PI/6,1,1,1,()=>ring(0,0,104,31,j%2?sun:'#ff928a',3));
       ring(0,0,87,87,white,3);sparkle(0,0,57,sun);
     });
   }else{
     for(let j=0;j<5;j++){
       const thread=f=>[448+374*f*u,333+50*f+sin(f*7+j*1.25-t*5)*(88-39*f)];
       ribbon(thread,6,j%2?'#ff846a':sun,white,21);
       const [X,Y]=thread((t+j/5)%1);sparkle(X,Y,15,sun);
     }
     for(let j=0;j<3;j++)at(818,372,j*PI/3,1-hit,1-hit,R(t,.8,1),()=>ring(0,0,119,30,sun,5));
   }
   break;
 }
 case 'Ferravex': { // Magnetic Clamp — two opposing poles and their field lines.
   const q=R(t,.21,.89),step=R(t,.83,1),X=432+375*q;
   if(under){
     for(let i=1;i<=4;i++)at(X,370,t*.5,1,1,1-hit,()=>{
       ring(0,0,23+17*i,44+29*i,i%2?'#80e2ff':'#ff9a87',2.7);
     });
     fade(P(t,.54,.74,1.05,1.25),()=>bolt(X-19,275,X+21,468,'#69e5ff',42,11));
   }else for(const sign of [-1,1]){
     const c=sign===1?'#60eaff':'#ff8763';
     at(X,370+sign*(126-90*step+68*hit),0,1,-sign,1-hit,()=>{
       path('M-94 30 L-95 -23 -63 -48 66 -48 97 -17 97 31 49 31 38 -4 -37 -4 -49 30Z',
         gradient(0,-47,0,32,'#354164','#8cafd3',white,'#527496'),'#273254',4);
       for(const d of [-1,1]){
         at(72*d,21,0,d,1,1,()=>{
           path('M-23 10 L-27 -9 H25 V10Z',c,white,2);
           line(-14,-23,10,-27,'#354164',6);
         });
       }
       path('M-49 -39 H49 L35 -21 H-35Z','#253253',light,2);
       line(-22,-30,22,-30,c,5);
     });
   }
   break;
 }
 case 'Gearmantis': { // Flywheel Slash — steel escapement with six honed scythes.
   const v=R(t,.42,1),a=t*(3+5*v),f=P(t,.05,.38,1.085,1.39);
   function wheel(X,Y,r,rot){
     at(X,Y,rot,r,r,f,()=>{
       const steel=gradient(-72,-72,74,69,'#47649c','#b5eaff',white,'#5376a3','#b4f1ff','#45508a');
       for(let i=0;i<6;i++)at(0,0,i*PI/3,1,1,1,()=>{
         path('M-21 -50 Q-30 -105 62 -96 Q9 -84 12 -47Z',steel,'#244864',3);
         path('M-21 -50 Q-30 -105 62 -96 Q-19 -88 -13 -57Z',white);
         path('M-7 -58 L9 -73 3 -55Z',arc);
       });
       ring(0,0,51,51,'#213452',24);ring(0,0,51,51,steel,18);
       for(let i=0;i<12;i++)at(0,0,i*PI/6,1,1,1,()=>{
         path('M-9 -51 L-7 -66 H7 L9 -51Z',steel);
         if(i%2===0)line(0,-43,0,-16,'#96d7ec',10);
       });
       ring(0,0,38,38,arc,3);ellipse(0,0,21,21,'#273959');
       ring(0,0,22,22,steel,6);ellipse(0,0,10,10,sun);sparkle(0,0,16);
     });
   }
   if(under)wheel(Math.max(x-48,303),y-47,1.38,-a*.73);
   else{
     wheel(x+119+71*v,y-29, .53+.62*v,a);
     fade(P(t,.70,.99,1.05,1.32),()=>{
       crescent(782,411,-.15,1.44,arc);crescent(800,330,1.27,1.31,sun);
     });
   }
   break;
 }
 case 'Steelarchon': { // Iron Dominion — four lightning rods slam into a steel perimeter.
   const q=R(t,.23,.91);
   for(let i=0;i<4;i++){
     if(under!==(i%2===0))continue;
     const k=i-1.5,fall=R(t,.66+i*.066,.95+.038*i),X=362+82*k+q*431,Y=284+210*fall;
     at(X,Y,.21*k,1,.46+.54*fall,1-hit,()=>{
       path('M-14 -263 H14 L36 -185 19 -80 26 -68 0 8 -26 -68 -19 -80 -36 -185Z',
         gradient(-35,0,33,0,'#2e416e','#c5f4ff','#789fd6','#2e416e'),white,3);
       path('M-14 -263 H14 L36 -185 0 -150 -36 -185Z','#526fa4',light,3);
       path('M-18 -87 L0 -41 18 -87 0 -65Z',sun);
       path('M0 -224 L16 -189 0 -169 -16 -189Z',arc);
       line(0,-158,0,-96,arc,5);
     });
     if(i<3)fade(P(t,.5,.88,1.05,1.39),()=>bolt(X,Y-102,X+85,Y-93,arc,i,6));
   }
   if(!under)fade(flash,()=>{bolt(783,194,830,463,sun,25,17);ring(811,487,131,28,white,6)});
   break;
 }
 case 'Scorpionyx': { // Blackthorn Sting — rapid lash with an obsidian barb.
   const v=R(t,.38,1),f=R(t,.12,.55),X=x+127+101*v,Y=y-74+78*v;
   if(under){
     const hook=j=>[x-53+250*j,y-55-101*sin(j*PI)+77*j*v];
     fade(f*(1-hit),()=>{
       ribbon(hook,25,'#272043','#ae56da');
       for(let k=1;k<7;k++){
         const [U,V]=hook(k/7);
         at(U,V,(k-4)*.4,1,1,1,()=>path('M-14 0 L-17 -48 21 0Z','#453363','#cb80fc',3));
       }
     });
   }else{
     at(X,Y,.32,1.4*f,1.2*f,1-hit,()=>{
       path('M-112 17 L-121 -32 -91 -18 -94 -58 -46 -28 -28 -52 37 4 -51 22 -29 8 -85 23 -69 8Z',
         gradient(-47,-37,-47,29,'#b843c9','#210d3b','#6a3583'),'#d399f9',3);
       path('M-102 -18 L-66 -7 -77 -24 31 4 -39 0 -22 10Z','#ccff50');
       sparkle(31,4,22,white,PI/4);
     });
     for(let i=0;i<9;i++){
       const a=TAU*i/9;
       at(821+113*hit*cos(a),369+hit*132*sin(a),a,hit,hit,1-hit,()=>{
         path('M-33 0 L-66 -13 7 0 -63 12Z','#a0f62e',pale,2);
       });
     }
   }
   break;
 }
 case 'Virofang': { // Venom Dart — faceted poison ampoule, venom plume and splash.
   const q=R(t,.52,1),X=x+100+324*q,Y=y-25-91*sin(PI*q);
   if(under){
     const f=R(t,.08,.48);
     for(let j=0;j<4;j++){
       const r=j*11;
       at(401+j*24,339,.14,.47,f,1-hit,()=>ring(0,0,70+r,70+r,j%2?'#dd91ff':light,5));
     }
   }else{
     for(let j=0;j<2;j++)fade(1-hit,()=>ribbon(u=>[X-57-284*q*u,Y+123*u*q*(1-q)+sin(j*PI+t*16+u*7)*20],13,j?'#abfb63':'#c77afc',pale));
     at(X,Y,q-.51,.75+.44*q,.85+q*.44,1-hit,()=>{
       glow(0,0,72,'#beff6890');
       path('M-58 0 L-99 -44 -43 -26 -16 -29 66 0 -16 29 -43 26 -99 44Z','#452c64','#cc80ed',3);
       path('M-58 0 L-26 -19 63 0 -25 19Z',gradient(0,-19,0,19,white,'#cbff5a','#3ca42c'));
       path('M-33 -8 L-26 -15 48 -1Z',white);sparkle(56,0,18,white);
     });
     for(let i=0;i<12;i++){
       const a=i*TAU/12,r=hit*(74+rand(i)*66);
       at(812+cos(a)*r,362+sin(a)*r+hit*hit*34,a,hit*2,hit*2,1-hit,()=>{
         path('M-29 0 Q13 -15 11 0 Q9 14 -29 0Z',light,'#efffb3',1.5);
       });
     }
   }
   break;
 }
 case 'Venomcoil': { // Viper Spiral — luminous serpentine coils dart forward in a helix.
   const q=R(t,.25,1);
   const spine=f=>[x-155+f*(259+125*q),y+(102-40*f)*sin(f*11+t*6)];
   if(under){
     ribbon(spine,41,'#553066','#62d036',29);
     for(let i=1;i<11;i++){
       const [X,Y]=spine(i/12);ellipse(X,Y,8,6,'#e1ff70');
     }
   }else{
     const [X,Y]=spine(1);
     at(X,Y,-.11,1.1,1.09,1-hit,()=>{
       path('M-90 5 Q-54 -39 -24 -35 L55 -17 72 3 23 6 65 24 Q-7 46 -44 16Z',
         gradient(-51,-42,15,33,'#eaff90','#74c344','#247552'),pale,3);
       path('M-38 -26 L26 -9 4 -3Z','#342049');
       ellipse(1,-11,6,6,'#ffedad');
       path('M48 2 L51 19 36 4 21 3 27 14 13 4Z',white);
     });
     fade(P(t,.17,.48,1.08,1.49),()=>ribbon(f=>[x-126+346*f,y+84*sin(PI+f*11+t*6)],12,'#b0f152','#f4ffe0',23));
   }
   break;
 }
 case 'Psionyx': { // Gravity Ripple — an oblique accretion disc collapses inwards.
   const q=R(t,.31,1),X=448+367*q,Y=319+45*q,f=P(t,.07,.59,1,1.32);
   if(under){
     at(X,Y,-.33,f,f,1,()=>{
       glow(0,0,173,'#9b45ffaa');ellipse(0,0,71,68,'#1c1235');
       ring(0,0,73,70,'#d990ff',6);ring(0,0,78,74,white,2);
       for(let i=0;i<4;i++)ring(0,0,96+i*21,21+7*i,i%2?arc:'#ce88ff',4);
     });
   }else{
     for(let j=0;j<3;j++){
       const a=t*6+j*TAU/3;
       fade(1-hit,()=>ribbon(z=>{
         const b=a+z*4,r=(1-z)*114+21;
         return [X+cos(b)*r,Y+sin(b)*r*.72];
       },10,'#b352ef',j===1?arc:'#ffdcff',17));
       const v=R(t,.945+j*.047,1.39+j*.058);
       at(X,Y,-.38,1,.71,sin(PI*v),()=>ring(0,0,154*v,154*v,j%2?arc:pale,8));
     }
   }
   break;
 }
 case 'Nebuloom': { // Dream Current — folded aurora and glass bubbles.
   const q=R(t,.18,1);
   const wave=f=>[375+479*q*f,385+q*(72*sin(8*f-5*t)-36*f)];
   if(under){
     const curtain=gradient(611,155,611,456,'#b77fff00','#8e7dff73','#f491eaa9',arc);
     fade(q,()=>{
       for(let j=0;j<2;j++)ribbon(f=>{
         const [X,Y]=wave(f);
         return [X,Y-(30+31*j)*sin(PI*f)];
       },44+j*24,curtain,null,27);
       ribbon(wave,11,'#8f75f8',arc,22);
     });
   }else for(let i=0;i<9;i++){
     const f=(rand(i)+t*.54)%1,[X,Y]=wave(f),r=12+24*rand(i+37);
     at(X,Y+46*rand(i)-91*hit,0,1,1,sin(f*PI),()=>{
       ellipse(0,0,r,r,'#8f77d975');ring(0,0,r,r,'#b9e5ff',3);
       ellipse(-r*.28,-r*.53,r*.23,r*.11,white);
       sparkle(0,0,r*.72,'#ffd3ff',t+i);
     });
   }
   break;
 }
 case 'Astralume': { // Constellation Fall — connected starlight fractures into comets.
   let last;
   for(let j=0;j<7;j++){
     const u=R(t,.64+j*.049,.93+j*.041);
     const U=294+j*90,V=208+43*sin(j*2.7)+15*cos(t*7);
     const X=mix(U,753+j*21,u),Y=mix(V,340+(j%3)*43,u);
     if(under){
       if(last)line(...last,X,Y,'#f8c9ff',3);
       last=[X,Y];
       if(u>0)ribbon(f=>[mix(U,X,f),mix(V,Y,f)],14,'#f39cff',white);
     }else{
       const v=P(t,.025+j*.049,.24+j*.056,.99+j*.041,1.31+j*.04);
       fade(v,()=>{
         glow(X,Y,59,'#ffb6fb8c');sparkle(X,Y,32,j%2?sun:arc,.17);sparkle(X,Y,18,white,.97);
       });
     }
   }
   break;
 }
 case 'Cindergeist': { // Ghost Lantern — a spectral cage opens, freeing foxfire.
   const q=R(t,.44,1),X=455+354*q,Y=308-48*sin(q*PI)+49*q;
   if(under){
     at(X,Y,.16*sin(t*9),1,1,1-hit,()=>{
       glow(0,0,149,'#31fddfa8');
       ring(0,-95,19,31,'#d3aaff',6);
       path('M-71 -58 L0 -99 71 -58 55 -51 48 49 62 64 0 91 -62 64 -48 49 -55 -51Z',
         gradient(0,-90,0,90,'#d2a5ff','#5c4380','#211433'),arc,3);
       path('M-46 -48 H46 L37 44 0 61 -37 44Z',gradient(0,-46,0,51,'#177d8f',arc,white));
       for(const sign of [-1,1])line(sign*21,-51,sign*17,55,'#43316b',6);
       line(-66,-57,66,-57,white,4);line(-52,61,52,61,arc,3);
     });
   }else for(let i=0;i<5;i++){
     const a=t*5+i*TAU/5,r=(1-hit)*90+hit*138;
     at(X+cos(a)*r,Y+sin(a)*r*.82-hit*41,sin(a)*.51,.78,.78,1-hit*.7,()=>{
       glow(0,0,56,'#44dfd58c');
       path('M0 35 C-44 18 -26 -10 -13 -19 L-18 -4 Q16 -30 -9 -72 Q27 -42 19 -17 L30 -21 Q42 32 0 35Z',
         gradient(0,-61,0,33,'#8853de','#16dcc7','#bbfff9'),arc,3);
       path('M0 26 Q-22 1 -4 -8 L-7 4 Q12 -6 8 -31 Q32 9 0 26Z',white);
     });
   }
   break;
 }
 case 'Mourveil': { // Veil of Silence — gathered, translucent folds seal the target.
   const q=R(t,.28,1),X=406+398*q;
   if(under){
     fade(q,()=>{
       glow(X,345,187,'#603fc89c');
       ring(X,352,121,151,'#b999ef',4);ring(X,352,130,164,arc,2);
     });
     for(let i=0;i<7;i++)sparkle(X+104*cos(i*TAU/7+t),352+135*sin(i*TAU/7+t),13,white,i);
   }else{
     const fold=P(t,.76,1,1.07,1.39);
     for(const sign of [-1,1]){
       at(X+sign*(112-91*fold),204,-sign*(1-fold)*.23,sign,1,1-hit,()=>{
         path('M-16 0 Q71 81 20 175 Q99 247 63 334 L42 306 20 330 17 294 -34 312 Q-2 208 -23 172 Q20 96 -16 0Z',
           gradient(-22,0,64,0,'#8558d58b','#2c1845dc','#a989dd91','#5544abce'),'#d6b4ff',3);
         path('M-10 20 Q56 92 7 175 Q54 214 21 296 Q41 214 -3 175 Q40 82 -10 20Z','#71ffe8a1');
         sparkle(-2,174,22,arc);
       });
     }
     fade(flash,()=>ribbon(f=>[642+304*f,368],6,arc,white));
   }
   break;
 }
 case 'Smokewraith': { // Phantom Requiem — a procession of rising smoke spectres.
   const v=R(t,.16,1);
   if(under){
     for(let i=0;i<4;i++){
       ribbon(u=>[325+523*u*v,444+sin(9*u+t*8+i)*44-i*33],42,'#493b7e9a',i%2?'#aa75e76e':'#74f8e274',18);
     }
   }else for(let j=0;j<3;j++){
     const q=R(t,.24+j*.16,.98+j*.035);
     const X=376+q*(461-50*j),Y=381-86*sin(PI*q)+cos(t*7+j)*17+(j-1)*73;
     at(X,Y,-.18+.39*j,.96,.96,P(t,.14+j*.13,.34+j*.15,1.01+j*.08,1.34+j*.09),()=>{
       glow(0,0,74,'#9060fea1');
       path('M-53 -15 Q-23 -77 23 -49 Q66 -24 37 24 C10 59 -29 12 -76 79 L-63 45 Q-89 79 -135 64 Q-60 27 -65 2Z',
         gradient(-118,58,26,-40,'#751ee400','#71539b','#b49bf8',arc),'#bfa9ed',2.5);
       path('M-26 -25 Q-6 -12 1 -9 Q-15 2 -26 -25Z M9 -9 L36 -31 Q30 -3 9 -9Z','#231338');
       path('M-5 16 Q0 -3 12 10 L18 29 Q0 17 -5 27Z','#261439');
       line(-15,-14,-9,-11,arc,4);line(21,-13,26,-19,arc,4);
     });
   }
   break;
 }
 }
 }finally{g.restore()}
 return true;
};
})();
