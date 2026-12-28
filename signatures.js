// Signature Surges. No battle state or combat calculations live here.
(() => {
const portraits = {
  Emberfang: [39,40,15], // Cinderheart Rush
  Blazetail: [17,46,274], // Midnight Howl
  Infernodrake: [14,34,6], // Obsidian Eruption
  Tideclaw: [34,16,187], // Tidal Vice
  Riptalon: [16,45,202], // Cyclone Dive
  Abyssalord: [30,34,245], // Trench Eclipse
  Voltrix: [17,45,54], // Static Spring
  Stormvex: [22,49,277], // Skyline Blitz
  Thundermaw: [18,33,44], // Crown of Lightning
  Mossback: [24,37,91], // Briar Pounce
  Briarhorn: [35,45,28], // Faultline Charge
  Elderbloom: [53,33,70], // Daybreak Canopy
  Terravex: [19,40,38], // Hollow Ambush
  Cragclaw: [33,37,25], // Ravine Rend
  Tremormaw: [17,38,12], // Continental Rupture
  Frosthorn: [24,31,185], // Hoarfrost Stampede
  Glacierfang: [16,39,204], // Whiteout Hunt
  Frosttitan: [18,25,224], // Polar Citadel
  Gravolith: [25,34,270], // Shale Barrage
  Bouldrake: [16,58,32], // Avalanche Wheel
  Monolithorn: [41,40,34], // Bedrock Bastion
  Zephyris: [16,47,162], // Slipstream Spiral
  Gustrel: [39,41,174], // Gale Talons
  Tempestalon: [21,43,260], // Thunderhead Dive
  Luminala: [22,31,52], // Dawn Dust
  Prismwing: [24,57,304], // Mirage Cascade
  Solmystra: [29,40,42], // Solar Thread
  Ferravex: [47,43,346], // Magnetic Clamp
  Gearmantis: [28,24,46], // Flywheel Slash
  Steelarchon: [29,40,203], // Iron Dominion
  Virofang: [22,49,83], // Venom Dart
  Venomcoil: [29,25,318], // Viper Spiral
  Scorpionyx: [33,53,282], // Blackthorn Sting
  Psionyx: [32,31,272], // Gravity Ripple
  Nebuloom: [18,49,255], // Dream Current
  Astralume: [28,29,222], // Constellation Fall
  Cindercub: [47,32,10], // Coalheart Roar
  Lavabastion: [22,52,24], // Caldera Wall
  Volcanox: [12,45,3], // Magma Fault
  Cindergeist: [24,46,153], // Ghost Lantern
  Mourveil: [32,22,264], // Veil of Silence
  Smokewraith: [44,29,291], // Phantom Requiem
  Razorfinn: [23,40,192], // Wake Cutter
  Coralith: [36,51,347], // Reef Lancer
  Reefrazor: [49,43,210], // Sawtooth Surge
  Aquavelle: [28,32,184], // Foam Fortress
  Pearlora: [37,24,318], // Moonpool Pulse
  Tidalume: [29,27,198], // Beacon of the Deep
  Lavathan: [34,19,15], // Ashen Resurrection
  Krakenor: [35,44,170], // Abyssal Undertow
  Oaklord: [43,36,104], // Ancient Sanctuary
  Thundoraptor: [16,42,48], // Stormfront Rush
};
function renderer(c,imgs,id,title){
const [ex,ey,hue]=portraits[id],g=c.getContext("2d");
const tone=(l=55,offset=0)=>'hsl('+(hue+offset)+' 94% '+l+'%)';
const C=tone(),D=tone(24,-18),L=tone(80,22),W='#fffdea',K='#100c24';
const pi=Math.PI,T=2*pi,{sin,cos}=Math;
function sprite(index){
  const img=imgs[index],size=Math.min(414/img.naturalWidth,334/img.naturalHeight);
  g.drawImage(img,-img.naturalWidth*size/2,-img.naturalHeight*size/2,img.naturalWidth*size,img.naturalHeight*size);
}
function at(x,y,r,s,f,h=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,h);f();g.restore()}
let sat=x=>Math.max(0,Math.min(1,x)),rand=i=>Math.abs(sin(i*345.33)*3791)%1;
function fade(v,f){if(v<=0)return;g.save();g.globalAlpha*=sat(v);f();g.restore()}
function path(d,col,l,w=1){let p=new Path2D(d);if(col){g.fillStyle=col;g.fill(p)}if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke(p)}}
function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function grad(y,h,...a){let l=g.createLinearGradient(0,y,0,h);a.forEach((z,i)=>l.addColorStop(i/(a.length-1),z));return l}
function glow(x,y,r,col){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,'transparent');g.save();g.globalCompositeOperation='lighter';box(x-r,y-r,2*r,2*r,f);g.restore()}
function label(x,y,txt,size,col){g.font='italic 1000 '+size+'px sans-serif';g.lineWidth=7;g.strokeStyle='#29091c';g.strokeText(txt,x,y,855);g.fillStyle=col;g.fillText(txt,x,y,855)}
function flare(x,y,s){at(x,y,-.08,s,()=>path('M-130 0L-5 -4 0 -45 5 -4 130 0 5 4 0 45 -5 4Z','#ffffdc'))}
function repeat(n,fn){for(let i=0;i<n;i++)fn(i,i*T/n)}
function ring(r,ratio=1,color=L,width=5){
 g.beginPath();g.ellipse(0,0,r,r*ratio,0,0,T);g.strokeStyle=color;g.lineWidth=width;g.stroke()
}
function orb(r,col=C){
 g.beginPath();g.arc(0,0,r,0,T);g.fillStyle=col;g.fill();g.strokeStyle=L;g.lineWidth=3;g.stroke()
}
function leaf(){
 path('M0 0Q-81 -84 18 -164Q68 -56 0 0Z',grad(-165,0,L,C,D),L,2);
 path('M0 0L16 -140 6 -63 29 -90 5 -51Z',W)
}
function shard(){
 path('M0 16L-28 -62 0 -169 29 -49Z',grad(-150,0,W,C,D),L,3);
 path('M0 -169L-5 -50 -28 -62Z',W);path('M0 -169L29 -49 -5 -50Z',D)
}
function star(){
 path('M0 -107L19 -23 84 -43 33 7 65 75 0 38 -65 75 -33 7 -84 -43 -19 -23Z',grad(-98,77,W,C,D),W,3);
 flare(0,0,.54)
}
function crescent(){
 path('M-88 105Q-16 6 -80 -119Q95 -19 -88 105Z',grad(-95,95,L,C,D),W,4);
 path('M-70 -101Q53 -4 -74 90 Q29 -4 -70 -101',W)
}
function wing(){
 path('M0 0Q32 -99 168 -110Q141 -61 83 -51L131 -60Q102 -23 66 -20L102 -23Q50 20 0 0Z',grad(-104,15,W,C,D),L,4)
}
function arcBolt(x,y,u,v,phase){
 let d='M'+x+' '+y;
 repeat(14,i=>{let f=(i+1)/14,z=sin(phase+i*39)*30*sin(f*pi);
 d+=' L'+(x+(u-x)*f+z)+' '+(y+(v-y)*f+z*.65)});
 path(d,null,C,16);path(d,null,W,5)
}
function gear(n){
 orb(64,D);ring(57,1,C,10);ring(32);ring(19,1,W,3);
 repeat(n,(i,b)=>at(0,0,b,1,()=>path('M-18 -56L-12 -91 11 -91 18 -56Z',grad(-90,-54,W,C,D),L,2)))
}
function heart(){
 path('M0 77C-154 -44 -26 -93 0 -41C25 -102 149 -40 0 77Z',grad(-65,70,L,C,D),W,5);flare(0,-10,.55)
}
function fork(){
 path('M-10 0L-14 -73 -48 -108 -53 -148 -31 -109 -11 -100 0 -177 13 -97 46 -130 51 -166 60 -119 15 -68 9 0Z',grad(-170,0,L,C,D),W,3)
}
function snake(t){
 let d='M-205 90';repeat(34,i=>{d+=' L'+(-198+6*i)+' '+(sin(i*.28+t*9)*39+95-i*3)});
 path(d,null,D,36);path(d,null,C,24);path(d,null,L,6);
 at(0,39*sin(33*.28+t*9)-4,0,1,()=>{
 path('M-39 -4Q-12 -53 59 -3L18 2 45 24Q2 33 -39 -4',D,L,3);
 path('M14 0L23 18 30 0',W);flare(0,-12,.33)})
}
function draw(t){
let q=(x,d)=>sat((t-x)/d),hit=t-2.22,a=q(2.22,1.28),m=q(1.55,.67),heat=q(.25,1.2)*(1-m),shake=18*(1-a)**4*(hit>=0);
at(shake*sin(157*t),shake*cos(101*t),0,1,()=>{
box(-30,-30,1030,620,grad(0,540,'#080921','#352448',tone(57),'#23182c','#070d1c'))
glow(485,282,240,D)
for(let k=0;k<4;k++){
let d='M-50 550';for(let j=-2;j<48;j++)d+=' L'+(j*24)+' '+(180+k*56+rand(j+k*73)*57-65*Math.cos(j*.334)+17*sin(j*2))
path(d+'V580Z',[tone(21),tone(14),'#210f25','#100e20'][k])}
box(-30,397,1050,200,grad(397,555,'#351d36','#100f21','#060817'))
for(let j=0;j<100;j++)box(rand(j)*1040-50,400+rand(j+90)*150,rand(j+23)*95,2,'#ff775422')
for(let j=0;j<2;j++)at(j?745:215,414,0,1,()=>{glow(0,0,190,j?'#4d9eff78':D);for(let r of [165,175]){g.beginPath();g.arc(0,0,r,0,T);g.strokeStyle=j?'#8cdbff':'#ff8b33';g.lineWidth=3;g.stroke()}},.14)
fade(heat*.64,()=>box(0,0,960,540,'#080418'))
at(215,258,0,-1,()=>sprite(0),1);
at(745,258,0,1,()=>sprite(1));
for(let i=0;i<120;i++){
let x=(rand(i)*960+50*t)%960,y=540-((rand(i+128)*540+t*(25+rand(i)*80))%540)
box(x,y,2+rand(i)*4,2,i%3?L:C)}
let u=q(.4,.17)-q(1.29,.22)
if(u>0)at(480,245,-.085,1,()=>{
g.save();g.beginPath();g.rect(-530,-154,1060,308);g.clip()
box(-530,-160,1060,320,grad(-155,155,D,C,D))
for(let i=0;i<95;i++)box(550-(rand(i)*1450+t*970)%1450,rand(i+55)*310-155,90+rand(i)*320,i%5,'#ffb83c88')
const face=imgs[0],w=1120*face.naturalWidth/Math.max(face.naturalHeight,face.naturalWidth*.72),h=w*face.naturalHeight/face.naturalWidth;
at(92+t*80,-6,0,-1,()=>g.drawImage(face,-w*ex/122,-h*ey/92,w,h),1);
glow(92+t*80,0,70,C);flare(92+t*80,0,.82*sin(pi*q(.61,.49)))
g.restore()
for(let s of [-1,1])box(-540,s*154,1080,4,'#ffde84')
},u)
fade(q(.42,.14)-q(1.47,.22),()=>{let x=52-150*(1-q(.42,.25))**3;label(x,405,id.toUpperCase()+'    /    SIGNATURE SURGE',23,'#ffda80');label(x,467,title.toUpperCase(),56,grad(420,472,'#fffce3',L,C))})
let X=232+513*m*m,Y=258-61*sin(pi*m)
if(t>1.31&&hit<.06){
for(let i=0;i<70;i++)box(980-((rand(i)*1300+t*1700)%1300),rand(i+35)*540,rand(i)*255,1+i%3,'#ffcf7455')
fade(q(1.31,.16),()=>{
switch(id){
case "Emberfang":
at(X,Y,0,q(1.31,.28),()=>{
glow(0,0,192,'#ff4000')
for(let j=0;j<22;j++){
let y=(rand(j)*2-1)*87,L=38+(X-195)*(.34+rand(j+3)*.56)
at(-20,y,0,1,()=>{let z=18*sin(t*29+j);path('M0 -12 Q-60 '+z+' -'+L+' '+(z+26*m)+' Q-60 '+(z+15)+' 0 12Z',j%3?'#ff4613':'#ffbb19')})}
for(let s of [-1,1])at(0,0,0,s,()=>{
path('M0 20 Q-37 -128 -162 -114 Q-114 -83 -149 -55 Q-88 -70 -105 -19 Q-55 -42 -57 19 Q-28 -8 0 40Z',grad(-115,18,'#fffbd0','#ff9a00','#ea1321','#540d32'),'#fff2a4',4)
path('M-10 5Q-58 -86 -157 -112 Q-60 -97 -10 5 M-9 10Q-55 -54 -132 -57 Q-58 -65 -9 10','#fff399')
},.88+.14*sin(t*17))
path('M0 70 C-138 -18 -30 -103 0 -42 C38 -104 130 -17 0 70Z','#ff3a10','#fff9a0',6)
path('M0 53 Q-56 9 -31 -26 L-18 -7 Q4 -21 5 -73 Q73 3 0 53','#ffcc15')
glow(0,0,60,'#ff8e22');flare(0,0,.7)
}); break;
case 'Blazetail':
 at(280,155,0,1,()=>{orb(92,L);at(36,-21,0,1,()=>orb(85,K))});
 repeat(5,i=>at(X-i*66,Y,0,1,()=>ring(65+i*19,1,C,8-i)));
 at(X,Y,0,1,crescent);break;
case 'Infernodrake':
 at(745,416,0,1,()=>ring(178,.21,C,13));
 repeat(9,i=>at(740+(i-4)*36,418,(i-4)*.15,q(1.45+i*.043,.33)*(1.4+rand(i)),shard));
 break;
case 'Tideclaw':
 for(let d of [-1,1])at(745+d*(174-155*m*m),264,0,d,()=>{
 path('M0 -143Q188 2 0 136L41 47 16 21 61 -4 28 -36Z',grad(-141,129,L,C,D),W,5);
 repeat(8,i=>at(i*15,124-230*m+sin(i)*44,0,1,()=>ring(i+5)))
 },1);break;
case 'Riptalon':
 repeat(9,i=>at(368+377*m+i*9-72,-68+m*m*340-i*24,t*.2,1,()=>ring(32+13*i,.23,i%2?C:W,6)));
 at(355+390*m,-46+339*m*m,pi-.63,1.45,shard);break;
case 'Abyssalord':
 at(745,241,0,.38+m,()=>{glow(0,0,208,C);orb(112,L);at(-130*(1-m),0,0,1,()=>orb(106,K));ring(126,.29,W)});
 repeat(6,i=>at(547+i*69,430,0,m,()=>path('M0 0Q-54 -205 28 -292 Q-13 -208 24 0',D,L,3)));break;
case 'Voltrix':
 repeat(49,i=>at(202+i*11*m,352-174*sin(i/48*pi)-79*m+sin(i*.9+t*33)*15,0,1,()=>ring(37,.36,i%4?C:W,3)));
 at(202+528*m,352-79*m,8*t,.72,star);break;
case 'Stormvex':
 repeat(16,i=>{let h=65+rand(i)*215;box(56*i,425-h,53,h,D);repeat(6,k=>box(56*i+13,432-h+k*10,20,4,L))});
 arcBolt(174,280,X,80,t*31);arcBolt(X,80,X,300,t*37);flare(X,80,1);break;
case 'Thundermaw':
 at(745,40+100*m,0,1,()=>{path('M-107 -61L-54 -17 0 -98 54 -17 107 -61 82 21 -82 21Z',grad(-100,20,W,C,D),L,5);flare(0,-23,.6)});
 repeat(3,i=>arcBolt(663+i*82,150,700+i*40,150+m*235,t*26+i));break;
case 'Mossback':
 at(X,325-173*sin(pi*m),m*7,1,()=>{repeat(12,(i,b)=>at(0,0,b,.72,leaf));orb(61,D);repeat(3,i=>at(-28+i*28,0,.54,.33,crescent))});break;
case 'Briarhorn':
 arcBolt(188,420,X,390,t*4);at(X,336,1.2,1.25,fork);
 repeat(8,i=>at(X-i*44,396,-.7,.56*(1-i/10),shard));break;
case 'Elderbloom':
 at(716,250-m*145,t*.55,.72,()=>{repeat(18,(i,b)=>at(0,0,b,1,leaf));orb(66,'#ffdf52');flare(0,0,1)});
 repeat(5,i=>at(600+i*63,404,(i-2)*.21,m*1.62,fork));break;
case 'Terravex':
 at(721,397,0,1,()=>{orb(144,K);ring(149,1,W)},.23);
 for(let s of [-1,1])at(741,389-140*m,pi/2*s,1,()=>{repeat(7,i=>at(i*31-98,0,pi,.52,shard))});break;
case 'Cragclaw':
 repeat(4,i=>{let x=500+i*79;arcBolt(x,57,x+136,58+334*m,t*5+i);at(x+147,60+330*m,2.6,.67,shard)});break;
case 'Tremormaw':
 for(let d of [-1,1])at(710+111*d*m,410,d*.52*m,1,()=>{
 path('M-121 0L-93 -124 -35 -83 22 -192 86 -85 131 0Z',grad(-176,0,L,D,K),C,6)});
 arcBolt(720,422,720,410-390*m,t*24);break;
case 'Frosthorn':
 repeat(4,i=>at(X-i*103,287+42*sin(t*21+i),.22,1-i*.12,()=>{for(let d of [-1,1])at(0,0,.44*d,.91,fork);at(0,11,1.52,.8,shard)}));break;
case 'Glacierfang':
 repeat(77,i=>at((rand(i)*1150+t*1122)%1150,rand(i+89)*520,1.72,.25+rand(i)*.42,shard));
 at(X,Y,0,1,()=>{for(let d of [-1,1])at(0,d*(99-75*m),d<0?pi:0,1,()=>repeat(5,i=>at(i*36-72,0,0,i===0||i===4?.59:.27,shard)))});break;
case 'Frosttitan':
 repeat(7,i=>at(535+i*62,420,(i-3)*.12,q(1.33+i*.06,.34)*(2.25-Math.abs(i-3)*.37),shard));
 at(721,238,t,m,()=>repeat(6,(i,b)=>at(0,0,b,.65,fork)));break;
case 'Gravolith':
 repeat(11,i=>{let f=q(1.34+i*.047,.39);at(198+f*(450+rand(i)*160),249-151*sin(f*pi)+sin(i)*98,t*8+i,.55+rand(i)*.65,()=>path('M-51 10L-12 -52 48 -35 67 9 13 41Z',grad(-48,45,L,D,K),C,4))});break;
case 'Bouldrake':
 at(X,293-74*sin(m*pi),m*12,1,()=>{repeat(10,(i,b)=>at(0,0,b,.89,shard));gear(8);ring(149,1,W)});break;
case 'Monolithorn':
 repeat(5,i=>at(521+i*82,413,0,q(1.31+.085*i,.29),()=>{path('M-41 0V-209L0 -260 41 -210V0Z',grad(-245,0,L,D,K),C,5);at(0,-149,0,.6,star)}));break;
case 'Zephyris':
 repeat(47,i=>{let b=i*.28+t*12;at(X-i*12,Y+sin(b)*(26+i*2),b,.25+.21*cos(b),crescent)});break;
case 'Gustrel':
 for(let d of [-1,1])at(X,Y,0,d,wing,1);
 repeat(3,i=>at(X-39+i*41,Y+60,-.49,.91,crescent));break;
case 'Tempestalon':
 at(740,76,0,1,()=>repeat(7,i=>at(i*54-170,sin(i)*18,0,1,()=>orb(59,D))));
 arcBolt(743,80,740,110+230*m,t*29);
 at(741,77+207*m*m,pi,1,()=>{shard();for(let d of [-1,1])at(0,0,0,d,wing,-1)});break;
case 'Luminala':
 at(X,Y,0,1,()=>{glow(0,0,175,C);orb(47,L);flare(0,0,1.4)});
 repeat(81,i=>at(185+rand(i)*m*618,sin(t*7+i)*149+245,t,.09+rand(i)*.14,star));break;
case 'Prismwing':
 repeat(7,i=>{let f=q(1.32+i*.06,.48);at(242+510*f,107+i*40-62*sin(pi*f),-.4,.6,()=>{
 for(let d of [-1,1])at(0,0,0,d*(.64+.3*sin(i+t*26)),()=>{path('M0 0Q63 -122 92 -63Q101 -17 38 1Q94 58 39 50Q9 44 0 0','hsl('+i*53+' 95% 64%)',W,5);flare(50,-37,.32)},1)
 })});break;
case 'Solmystra':
 repeat(11,i=>path('M204 268 Q486 '+(264+282*sin(t*8+i))+' '+X+' '+Y,null,i%3?C:W,4));
 at(X,Y,t,1,()=>{orb(58,L);repeat(12,(i,b)=>at(0,0,b,.73,shard))});break;
case 'Ferravex':
 for(let s of [-1,1])at(745+s*(206-173*m),253,0,s,()=>{
 path('M0 -111H76V111H0V56H38V-56H0Z',grad(-111,111,C,W,'#116bff'),W,4);
 arcBolt(0,-82,0,82,t*35)},1);break;
case 'Gearmantis':
 at(X,Y,14*t,1.1,()=>{repeat(6,(i,b)=>at(0,0,b,.96,crescent));gear(11)});break;
case 'Steelarchon':
 at(729,221,0,.54+m*.59,()=>{repeat(6,(i,b)=>at(114*cos(b+t),114*sin(b+t),b+t,.43,()=>gear(6)));
 path('M-93 -74L0 -114 93 -74 72 50 0 112 -72 50Z',grad(-116,103,L,D,K),W,5);gear(8)});break;
case 'Virofang':
 repeat(4,i=>at(X-65*i,Y+i*13,pi/2,.87-i*.12,()=>{shard();orb(30,D);ring(18)}));
 repeat(19,i=>at(X-rand(i)*244,Y+sin(i+t*9)*61,0,1,()=>orb(3+rand(i)*9)));break;
case 'Venomcoil':
 at(X,Y,t*.24,1.2,()=>snake(t));
 repeat(4,i=>at(X-111+i*33,Y,1.43,1,()=>ring(72+sin(t*9+i)*22,.32,C,8)));break;
case 'Scorpionyx':
 repeat(14,i=>{let b=pi*i/13;at(426+328*m*i/13,260-177*sin(b),b,1,()=>orb(34-i,K))});
 at(426+328*m,260,2.54,1.36,()=>{shard();at(0,-87,0,1,()=>orb(14,C))});break;
case 'Psionyx':
 at(731,243,0,1,()=>{orb(80*m,K);repeat(7,i=>at(0,0,t+i*.21,1,()=>ring(32+((i/7+1-m)%1)*187,.49,i%2?L:C,5)))});break;
case 'Nebuloom':
 repeat(3,i=>{let y=240+117*sin(t*6+i);path('M164 283C426 '+(y-218)+' 524 '+(y+197)+' '+X+' '+y,null,i===1?L:C,14);
 at(X,y,i,.62,i===1?star:crescent)});
 repeat(22,i=>at(225+rand(i)*539,422-(t*140+i*57)%310,0,1,()=>ring(7+rand(i)*13)));break;
case 'Astralume':{
 let d='';repeat(8,i=>{let x=430+i*65,y=75+rand(i)*135+176*m*m;d+=(i?'L':'M')+x+' '+y;at(x,y,t*2,.44,star)});
 path(d,null,W,3);at(744,73+197*m*m,t,1,star);break}
case 'Cindercub':
 at(247,251,0,.9+m*.25,heart);
 repeat(6,i=>at(X-i*72,258,0,1,()=>{ring(143-i*18,.98,C,12);ring(135-i*18,1,W,3)}));break;
case 'Lavabastion':
 repeat(9,i=>at(470+i*53,410,0,q(1.31+i*.055,.27),()=>{
 path('M-30 0L-27 -233 0 -257 30 -219 27 0Z',grad(-260,0,C,K,D),C,5);
 arcBolt(0,0,0,-185,i)}));
 at(682,166,0,1,()=>ring(229,.21,L,10));break;
case 'Volcanox':
 arcBolt(229,419,X,391,1);
 repeat(7,i=>at(280+i*79,410,0,q(1.42+i*.085,.23),()=>{glow(0,-72,128,C);path('M-46 0Q23 -102 -17 -236L39 -96 52 -137 52 0',grad(-236,0,D,C,W),C,5)}));break;
case 'Cindergeist':
 at(X,Y,.35*sin(t*12),1,()=>{glow(0,0,174,C);ring(111,.83);path('M-44 -93H44L61 56 0 101 -61 56Z',D,L,4);orb(38,L);flare(0,0,.62);
 repeat(5,i=>path('M'+(i*18-36)+' 88q20 20 -11 47',null,C,4))});break;
case 'Mourveil':
 repeat(9,i=>{let x=571+i*41;path('M'+x+' 33q-82 80 8 159t-42 '+(193*m),null,i%2?L:D,21)});
 at(731,246,-.75,m,()=>{orb(86,K);ring(88,1,L,9);box(-89,-6,178,12,L)});break;
case 'Smokewraith':
 repeat(5,i=>path('M184 '+(230+i*21)+' Q423 '+(sin(t*5)*236+263)+' '+X+' '+(166+i*21),null,L,3));
 repeat(6,i=>at(X-i*81,250+sin(t*6+i)*88,-.16,.82,()=>{orb(22,K);path('M20 0V-91Q31 -72 75 -57',null,C,11);glow(0,0,50,C)}));break;
case 'Razorfinn':
 at(X,302,0,1,()=>{path('M-155 27Q-60 -35 -78 -151Q47 -86 25 25Z',grad(-151,30,L,D,K),W,4);
 for(let d of [-1,1])path('M0 20L-376 '+(20+91*d)+' -100 20',C,W,3)});break;
case 'Coralith':
 repeat(6,i=>at(270+i*90,410,.27,q(1.33+i*.09,.32),fork));
 at(X,Y,pi/2+.15,1.27,()=>{fork();path('M0 0V220',null,L,15)});break;
case 'Reefrazor':
 repeat(12,i=>at(X-i*43,281+sin(i*.6+t*9)*49,.47,.68,shard));
 at(X,Y,0,1.22,crescent);break;
case 'Aquavelle':
 repeat(4,i=>repeat(6,j=>at(503+j*68+i%2*32,393-i*68*q(1.38+j*.06,.45),0,1,()=>{
 orb(35,D);ring(29,1,C,6);flare(-15,-16,.22)})));break;
case 'Pearlora':
 at(724,392,0,1,()=>{repeat(4,i=>ring(65+i*39,.21,i%2?C:L));});
 at(724,360-m*160,-.5,1,()=>{glow(0,0,200,C);orb(69,grad(-69,69,W,L,C));at(0,0,0,1.32,crescent);flare(-19,-37,.64)});break;
case 'Tidalume':
 at(231,208,0,1,()=>{orb(55,L);glow(0,0,165,C)});
 path('M229 200 L'+X+' '+(Y-131*m)+' V'+(Y+131*m)+'Z','#61eeff99',W,3);
 repeat(5,i=>at(X-i*95,Y,0,1,()=>ring(28+i*3,3,L,4)));break;
case 'Lavathan':
 at(719,402-185*m,0,1.23,()=>{for(let d of [-1,1])at(0,0,0,d,wing,.5+m);
 path('M0 121Q-18 32 -49 0L-9 -29 0 -91 55 -33 18 -35Z',grad(-87,121,W,C,D),L,4);flare(0,-39,.73)});
 repeat(22,i=>at(537+rand(i)*335,399-321*rand(i+87)*m,t,.15,shard));break;
case 'Krakenor':
 repeat(6,i=>at(718,370-i*21,0,1,()=>ring(219-i*27,.21,i%2?C:L,7)));
 repeat(5,i=>at(521+i*95,386,0,m,()=>{path('M0 0C129 -183 -105 -177 20 -299Q-53 -202 49 -130L43 0Z',grad(-295,0,L,D,K),C,4);
 repeat(5,j=>at(29+sin(j)*18,-19-j*24,0,1,()=>ring(7,.7,W,3)))}));break;
case 'Oaklord':
 at(733,391,0,m*1.58,fork);
 repeat(14,(i,b)=>at(733,195,b+t*.24,.98*m,leaf));
 at(733,195,0,m,()=>{ring(157,1,L,6);heart()});break;
case 'Thundoraptor':
 repeat(4,i=>arcBolt(196,191+i*38,X,Y+i*24-31,t*28+i*9));
 at(X,Y,0,1,()=>{for(let d of [-1,1])at(0,0,0,-1,wing,d);
 repeat(3,i=>at(i*30,0,1.53,1.19-i*.14,shard));glow(0,0,123,C)});break;

}
});}
if(hit>=0){
let r=1-(1-a)**5
at(745,258,0,1,()=>{
fade(1-a,()=>glow(0,0,420,C))
fade(1-a*1.55,()=>{for(let j=0;j<26;j++)at(0,0,j*2.4+a*.83,(.38+r)*(.38+rand(j)*.8),()=>{
if(hue>35){
  if(hue<120)leaf();
  else if(hue<225)shard();
  else star();
  return;
}
path('M0 40 Q-102 -55 7 -207 Q-27 -115 37 -95 L42 -143 Q87 -54 0 40',grad(-195,0,D,C,L),C,2)
path('M0 35 Q-35 -70 9 -121 Q0 -60 32 -57 L44 -79 Q37 -19 0 35','#fffdb6')})})
fade(1-a*1.3,()=>{g.beginPath();g.arc(0,0,300*r,0,T);g.strokeStyle=L;g.lineWidth=13*(1-a);g.stroke()})
for(let j=0;j<102;j++){let b=j*2.4,d=(120+rand(j)*345)*r;at(d*cos(b),d*sin(b)+175*a*a,b,1-a,()=>path('M-42 0L0 -4 14 0 0 4Z',j%2?C:'#fffac3'))}
fade(1-a*3,()=>{for(let s of [-1,1])at(0,0,s*.76,3,()=>flare(0,0,1))})
})
}
})
}
return draw;
}
// A skipped, hidden or interrupted scene must always release the turn.
function play(id,title,actor,rival,audio,resolve){
 if(!portraits[id]||document.hidden||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return false;
 const imgs=[actor,rival].map(el=>el.querySelector('.creature-artwork img, img.creature-artwork, img'));
 if(imgs.some(img=>!img?.naturalWidth))return false;
 const dialog=document.createElement('dialog'),canvas=document.createElement('canvas');
 canvas.width=960;canvas.height=540;
 const draw=renderer(canvas,imgs,id,title);
 dialog.setAttribute('aria-label',id+' — '+title);
 dialog.style.cssText='position:fixed;inset:0;margin:auto;padding:0;width:min(100vw,162dvh,960px);max-width:100vw;border:none;background:#080921;overflow:hidden;color:white';
 canvas.style.cssText='display:block;width:100%;height:auto;max-width:none';
 const skip=document.createElement('button');
 skip.textContent='Skip ›';
 skip.style.cssText='position:absolute;right:4px;bottom:4px;margin:0;width:auto;min-height:32px;padding:6px 12px;color:white;background:#080921bf;border:1px solid #ffffff55;border-radius:20px;font-size:13px';
 dialog.append(canvas,skip);
 let frame,timer,done=false;
 const sounds=[];
 function end(){
   if(done)return;
   done=true;
   clearTimeout(timer);cancelAnimationFrame(frame);
   document.removeEventListener('visibilitychange',end);
   dialog.close();dialog.remove();
   for(const node of sounds)try{node.stop()}catch{}
   resolve();
 }
 const start=performance.now();
 function tick(now){
   // Extend the attack choreography between portrait and contact.
   const elapsed=now-start;
   const t=elapsed<917?elapsed/700:elapsed<1918?1.31+(elapsed-917)/1100:2.22+(elapsed-1918)/700;
   if(t>=3.55||!actor.offsetWidth||!dialog.open)return end();
   try{draw(t);frame=requestAnimationFrame(tick)}catch{end()}
 }
 try{
   draw(0);
   document.body.append(dialog);dialog.showModal();
 }catch{dialog.remove();return false}
 skip.onclick=end;
 dialog.oncancel=e=>{e.preventDefault();end()};
 document.addEventListener('visibilitychange',end);
 timer=setTimeout(end,3200);
 frame=requestAnimationFrame(tick);
 try{
   const sound=window.ScanbornBattleAudio?.play({kind:'surge',monster:id,side:actor.id==='enemyBattleMonster'?'player':'enemy',type:actor.dataset?.element,delay:1918});
   if(sound){sounds.push(sound);return true;}
 }catch{ /* Keep the original oscillator fallback if the sample is unavailable. */ }
 if(audio?.state==='running')try{
   const output=window.ScanbornSound?window.ScanbornSound.output(audio):audio.destination;
   if(!output)return true;
   const pitch=1+portraits[id][2]/540;
   for(const [delay,from,to,len,volume] of [[.27,320,1450,.33,.045],[.94,88,342,.97,.068],[1.918,159,37,.61,.16]]){
     const o=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+delay;
     o.type='triangle';o.frequency.setValueAtTime(from*pitch,at);o.frequency.exponentialRampToValueAtTime(to*pitch,at+len);
     gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(volume,at+.035);gain.gain.exponentialRampToValueAtTime(.0001,at+len);
     o.connect(gain);gain.connect(output);o.start(at);o.stop(at+len);sounds.push(o)
   }
 }catch{}
 return true;
}
window.scanbornSurges={play};
})();
