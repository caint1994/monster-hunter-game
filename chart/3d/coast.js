
// ── fire-art.js ──
'use strict';
// The lift and the battle stages look across the same volcanic range.
const {drawLavaArena,drawLift,drawLiftStation}=(()=>{
 const cache=new Map(),violet='#241832',dark='#150f26',slab='#382442',garnet='#742942',rust='#a33c40',orange='#f85926',golden='#ffaf3b',ivory='#fff4b8';
 function cached(key,w,h,paint){
  if(!cache.has(key)){
   if(cache.size>=7)cache.delete(cache.keys().next().value);
   const a=tileCanvas(w,h),c=a.getContext('2d');
   paint(c,w,h);cache.set(key,a)
  }
  return cache.get(key)
 }
 function oval(r,x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const z=Math.floor(a*Math.sqrt(1-(j/(b+.3))**2));r(x-z,y+j,2*z+1,1,k)
  }
 }
 function rock(r,x,y,w,h){
  const a=Math.floor(w*.4);
  r(x-w,y-h+2,w*2,h-2,dark);r(x-w+2,y-h,w*2-4,2,garnet);
  r(x-w+1,y-h+2,w*2-2,h-3,slab);r(x-w+1,y-h+1,a,h-2,'#55304a');
  r(x-w+1,y-h+2,w*2-2,1,rust);r(x-w+2,y-h,w-1,1,'#f5844e');
  r(x-w+1,y-2,w*2-2,2,'#913345');r(x-w+3,y-1,w,1,orange)
 }
 function range(c,w,h,pan=false){
  const r=pencil(c),seed=prng(739),n=max=>Math.floor(seed()*max),base=Math.floor(h*.76);
  const sky=['#251641','#3a2053','#512459','#702857','#963555','#b43a53','#dd4b4a','#f4623f','#fe8747','#ffa957','#ffcb77','#ffe49a'];
  const sunX=Math.round(w*(pan?.57:.43)),sunY=Math.round(h*(pan?.36:.41));
  const sun=Math.max(8,Math.floor(Math.min(h*.125,w*.12)));
  for(let k=0;k<sky.length;k++)r(0,k*base/12,w,Math.ceil(base/12)+2,sky[k]);
  for(let i=0;i<w*.22;i++){
   let x=n(w),y=n(h*.26);r(x,y,1,1,'#fccbd899');
   if(i%9===1){r(x,y-1,1,3,'#ffc9aa99');r(x-1,y,3,1,'#ffeaddaa')}
  }
  oval(r,sunX,sunY,sun*2,sun*2,'#ffbb5860');oval(r,sunX,sunY,Math.round(sun*1.42),Math.round(sun*1.42),'#ffd98586');
  oval(r,sunX,sunY,sun,sun,'#fff7b6');
  for(let j=0;j<4;j++)r(sunX-sun,sunY+2+j*3,sun*2,1,'#ff9a6277');
  for(let i=0;i<w/13;i++){
   let x=n(w+40)-60,y=n(h*.45)+h*.12;
   for(let j=0;j<6;j++){
    const ht=n(5)+1;
    r(x+j*6,y-ht,7,ht,'#79305c77');r(x+j*6,y,7,1,'#ffbb6799')
   }
   r(x+5,y+1,44,1,'#ffb76b60')
  }
  for(let k=0;k<3;k++){
   let noise=0;
   for(let i=0;i<w;i++){
    noise=Math.max(-5,Math.min(5,noise+n(3)-1));
    let y=base-Math.round(h*((.195-.05*k)+.045*Math.sin(i/12+2*k)+.054*Math.cos(i/29+k))+noise);
    r(i,y,1,base-y,['#bc4953','#90374e','#592544'][k]);r(i,y,1,1,'#ff9a6155')
   }
  }
  // Stepped cones with winding, branching incandescent streams.
  function cone(x,peak,a,k){
   const lip=Math.round(a*.17);
   let left=-lip,right=lip;
   for(let y=peak;y<base;y++){
    const f=(y-peak)/(base-peak),spread=Math.floor(lip+(a-lip)*Math.pow(f,1.28));
    const xl=x-spread-n(2),xr=x+spread+n(2);
    r(xl,y,xr-xl,1,k);r(xl,y,Math.max(1,Math.floor(spread*.22)),1,'#e94f406b');
    r(xl,y,3,1,'#ff955a88');r(xr-5,y,6,1,'#341a36');
    for(let j=0;j<7;j++){
     const xx=x+spread*(j-3)/4+Math.sin(y*.27+j)*1.5;
     r(xx,y,Math.max(1,Math.floor(spread*.10)),1,j%2?'#23142d99':'#8b355399')
    }
    left=Math.floor(-spread*.58+Math.sin(y*.36)*2);
    right=Math.floor(spread*.27+Math.sin(y*.24)*2);
    for(const q of [left,right]){
     r(x+q-2,y,5,1,'#a93431');r(x+q-1,y,3,1,orange);r(x+q,y,1,1,n(4)?golden:ivory)
    }
    if(f>.32){const q=x+Math.floor(spread*(f-.7)*.94);r(q,y,2,1,orange)}
   }
   for(let j=0;j<16;j++){
    const xx=x+Math.round((j*j)*.12),yy=peak-j*2;
    oval(r,xx,yy,3+Math.floor(j*.75),2+Math.floor(j*.34),j<4?'#ff935ccc':'#54244aa6')
   }
   oval(r,x,peak,lip+2,2,'#ed4623');oval(r,x,peak-1,lip,1,'#fff195');
   for(let j=0;j<13;j++)r(x-lip+n(2*lip),peak-n(12),1,2,j%2?golden:ivory)
  }
  cone(Math.round(w*(pan?.72:.58)),Math.round(h*.378),Math.round(Math.min(w*.42,h*.59)),slab);
  if(pan){cone(Math.round(w*.34),Math.round(h*.48),Math.round(h*.43),'#583044')}
  r(0,base,w,h-base,'#c3382b');
  for(let j=0;j<h-base;j++){
   r(0,base+j,w,1,['#e74025','#fc5b26','#fe8533','#ffae37'][n(4)]);
   for(let i=0;i<w/16;i++)r(n(w),base+j,n(22)+1,1,[ivory,'#ffcd53','#b92429','#ff6129'][n(4)])
  }
  for(const side of [0,1]){
   const mid=side?w:0;
   for(let i=0;i<w*.36;i+=8){
    const size=7+n(4),hi=Math.max(6,Math.floor((1-i/(w*.38))*(h*.32))+n(9));
    rock(r,mid+(side?-i:i),base+4+n(4),size,hi)
   }
  }
  if(pan)return;
  // Separate basalt ledges. The gap retains a visible fissure at screen centre.
  for(let s=0;s<2;s++){
   const cx=Math.round(w*(s?.746:.246)),half=Math.floor(w*.234);
   const edge=h-Math.max(8,Math.round(h*.082));
   for(let i=-half;i<=half;i++){
    const x=cx+i,d=Math.floor(4*(i/half)**4);
    r(x,edge+d,1,h-edge,slab);r(x,edge+d,1,1,golden);r(x,edge+1+d,1,1,orange);
    if(i%17===0)r(x,edge+d+3,1,6,dark);
    if(n(3)===0)r(x,edge+2+d,1,1,'#dc6554')
   }
   for(let j=0;j<half;j++){
    const x=n(half*1.8)-half*.9;
    r(cx+x,edge+4+n(Math.max(2,h-edge-5)),1+n(4),1,j%4?'#614060':'#2a1a36')
   }
   for(let q=-half+6;q<=half-6;q+=19){
    r(cx+q,h-3,1,3,violet);r(cx+q-1,h-2,3,1,'#ac5246')
   }
  }
 }
 function sparks(c,w,h,t){
  const r=pencil(c);
  for(let i=0;i<36;i++){
   const f=(i*.318+(t||0)/(1850+(i%6)*319))%1;
   const x=(i*47+Math.floor(Math.sin(i+f*8)*4)+w)%w;
   r(x,h*(.91-f*.66),1,1+(i%2),f>.7?'#ff944f88':i%3?'#ffbc54':'#ffe2a4')
  }
 }
 function arena(c,x,y,w,h,t){
  const a=Math.max(160,Math.round(w/2)),b=Math.max(98,Math.round(h/2));
  const cv=cached('arena'+a+','+b,a,b,range);
  c.save();c.translate(x,y);c.scale(w/a,h/b);c.imageSmoothingEnabled=false;
  c.drawImage(cv,0,0);sparks(c,a,b,t);c.restore()
 }
 function cabin(c,x,y,t){
  const r=pencil(c),teal='#22627a',cream='#fff0c1';
  function q(l,v,w,h,col){r(x+l,y+v,w,h,col)}
  q(-6,-42,12,5,dark);q(-5,-41,10,2,'#837888');q(-2,-39,4,9,violet);q(-1,-38,1,6,golden);
  for(const s of [-1,1]){q(4*s-1,-43,3,4,dark);q(4*s,-42,1,1,cream)}
  q(-18,-31,36,29,dark);q(-16,-33,32,33,dark);
  q(-16,-30,32,27,'#b8333d');q(-14,-32,28,28,'#ed5e32');
  q(-19,-31,38,4,dark);q(-18,-31,36,2,golden);q(-15,-32,30,1,ivory);
  q(-16,-26,32,17,violet);
  for(let i=-1;i<=1;i++){
   let u=i*10;q(u-4,-25,9,14,teal);q(u-4,-25,9,3,'#3f99ae');q(u-3,-24,1,5,'#87dbdd');
   q(u-4,-12,9,1,'#467e91')
  }
  q(-16,-10,32,2,cream);q(-15,-8,30,3,'#d54934');
  q(-17,-5,34,2,violet);q(-14,-4,28,1,'#83616a');
  for(let i=-3;i<=3;i++)q(-3+Math.abs(i),i-7,7-2*Math.abs(i),1,i%2?ivory:golden);
  for(let i of [-14,13]){
   q(i,-9,2,3,dark);q(i,-9,2,2,Math.floor(t/620)%2?golden:cream)
  }
  // A Seeker and their small companion look out from the front windows.
  q(-3,-19,7,8,dark);q(-2,-18,5,5,'#f8bc87');q(-2,-16,1,2,violet);q(1,-16,1,2,violet);
  q(-4,-21,8,4,'#142139');q(-3,-22,6,3,'#287493');q(-1,-23,3,3,'#53b8bb');q(-2,-12,5,1,orange);
  q(7,-15,7,4,violet);q(8,-16,2,3,violet);q(12,-16,2,3,violet);q(9,-14,1,1,golden);q(12,-14,1,1,golden)
 }
 function wire(c,x,y,t){
  const r=pencil(c);
  for(let j=-24;j<25;j++)r(x+j,y-41-Math.round(j*.13),1,2,dark);
  cabin(c,x,y,t)
 }
 function ride(d){
  const up=d.to!=='reef'&&!d.back;
  if(!City3.lift?.(d)){
   const t=reduced?0:now,f=reduced?.5:clamp((now-d.started)/2700,0,1);
   const p=up?f:1-f;
   const z=Math.max(1.5,Math.min(W/170,H/136)),w=Math.ceil(W/z),h=Math.ceil(H/z);
   const bw=Math.round(w*1.58),cv=cached('flight'+bw+','+h,bw,h,(c,a,b)=>range(c,a,b,true));
   g.save();g.scale(W/w,H/h);g.imageSmoothingEnabled=false;
   g.drawImage(cv,-Math.round(p*(bw-w)),0);sparks(g,w,h,t);
   const r=pencil(g),cx=Math.round(w*(.24+.52*p)),cy=Math.round(h*(.64-.19*p)+18);
   for(let j=0;j<w;j++){
    const v=cy-41-Math.round((j-cx)*.19*h/(.52*w));
    r(j,v,1,2,dark);r(j,v,1,1,'#756074')
   }
   cabin(g,cx,cy,t);
   // Near ridge travels faster than far cones.
   for(let j=0;j<31;j++){
    const x=Math.floor(j*w/19-p*w*.48);
    rock(r,x,h+3,Math.ceil(w/23),Math.round(h*(.05+.09*Math.sin(j*.7)**2)))
   }
   g.restore();
  }
  const ww=Math.min(W-32,323);
  box((W-ww)/2,18,ww,46,13,'#191c36ed','#faba74',1.5);
  text(d.to==='ember'?'Ascending to Emberfall':up?'Ascending to Cinder Cut':d.back?'Descending to Cinder Cut':'Descending to Moonwake Reef',W/2,41,18,cream,'center',800,ww-20);
  button(W/2-76,H-66,152,44,'Arrive',alight,'subtle')
 }
 return {drawLavaArena:arena,drawLift:ride,drawLiftStation:wire}
})();
;

// ── fire-ui.js ──
'use strict';
function fireDetails(c,t){
 fall.paint(c,t);
 const r=pencil(c);
 for(const [x,y,phi] of world.surf){
  const s=(t/1500+phi)%1;
  if(s>.79)continue;
  const u=x+Math.sin(s*7+phi)*2,v=y-17*s;
  r(u,v,1,2,s>.55?'#f88051':'#fff39d');
  if(s<.25)r(u-1,v+2,3,1,'#ffac56')
 }
 if(scene==='heart')drawTyrant(c,px(10),py(8),t);
 if(scene==='mine')for(const o of fireSites()){
  if(!progress.fire.vents.includes(o.kind)&&!(o.kind==='cooler'&&progress.fire.bridge))continue;
  let x=px(o.x),y=o.y*16-19;
  r(x-6,y-6,13,13,'#13304a');r(x-5,y-5,11,11,'#23b6ae');r(x-6,y-22,12,2,'#96fff3');
  for(let i=-3;i<4;i++)r(x+i,y+2-Math.abs(i+1),2,2,'#dcffff')
 }
}
function magmaSurge(t,l,b,w,h){
 for(let j=0;j<7;j++){
  const f=clamp((t-j*.072)*2,0,1),a=Math.sin(f*Math.PI),x=l+w*(.75-j*.102);
  const tall=a*h*(j%2?.60:.72);
  if(tall<1)continue;
  for(let q=-6;q<=6;q++){
   const v=tall*(1-Math.abs(q/7))*(.93+.07*Math.cos(q*2.3+t*7));
   for(const [k,col] of [[1,'#eb4132'],[.77,'#fc842c'],[.49,'#ffdb66'],[.23,'#fff6bf']]){
    g.fillStyle=col;g.fillRect(x+q*w*.008,b-v*k,w*.009+1,v*k)
   }
   if(q%3===0)g.fillRect(x+q*w*.011,b-v-10-7*Math.sin(q),4,5)
  }
 }
}
function coolantScreen(d){
 const wide=W>=520&&H<495;
 const {x,y,w,h,cx,b}=centered(wide?665:422,530);
 text('Cooling tank',x+19,y+29,21,cream);closeButton(x+w-28,y+26);
 const mid=wide?x+w*.24:cx,pw=wide?w*.44:w-28;
 const left=wide?x+w*.475:x+16,span=wide?w*.5:w-32;
 const row=Math.min(56,wide?(h-81)/4:(h-172)/4);
 const bottom=wide?b-40:b-4*row-74;
 const ht=bottom-y-88;
 text('Get exactly 4 units in tank A.',mid,y+60,15,gold,'center',800,pw);
 for(let i=0;i<2;i++){
  const max=i?3:5,n=d.v[i],step=ht/5;
  const u=mid+(i?1:-1)*pw*.225,v=bottom-ht*max/5,tw=Math.min(86,pw*.31);
  const l=u-tw/2;
  box(l,v,tw,step*max,8,'#0b1930','#6288a7',3);
  if(n){
   const tint=g.createLinearGradient(u,bottom-step*n,u,bottom);
   tint.addColorStop(0,'#54ebdb');tint.addColorStop(1,'#197ab3');
   box(l+3,bottom-step*n+2,tw-6,n*step-5,5,tint);
   for(let j=0;j<5;j++){
    const k=(j*.347+(reduced?0:now*.00038))%1;
    disk(l+tw*(.24+(j*7%9)/16),bottom-7-k*Math.max(0,n*step-16),1.7,'#ccffffbb')
   }
  }
  for(let j=1;j<max;j++){
   const cy=bottom-j*step;
   if(i===0&&j===4){
    box(l-5,cy-1,tw+10,3,1,gold);
    shape([[l-8,cy],[l-15,cy-5],[l-15,cy+5]],gold)
   }else box(l+4,cy-1,tw-8,2,1,'#9cdbed66')
  }
  text((i?'B':'A')+'   '+n+' / '+max,u,bottom+21,16,cream,'center',900);
 }
 const top=b-4*row-12;
 text(d.note,left+span/2,top-(wide?20:18),14,d.hint<0?dim:gold,'center',700,span);
 [...jugMoves,'Undo','Hint'].forEach((label,i)=>{
  const bx=left+i%2*(span+8)/2,by=top+Math.floor(i/2)*row;
  const inactive=i===6?!d.history.length:i<6&&pour(d.v,i).join()===d.v.join();
  button(bx,by,(span-8)/2,row-8,label,()=>coolant(i),inactive?'off':i===d.hint?'gold':i===7?'sea':'subtle')
 })
}
function bridgeScreen(d){
 if(City3.active()){
  const w=Math.min(W-26,332),l=(W-w)/2;
  box(l,15,w,66,14,'#191c36e8','#faba74',1.5);
  text('A path through the lava',W/2,37,19,cream,'center',900,w-20);
  text('4 units of water  ·  Crossing cooled',W/2,61,14,aqua,'center',740,w-22);
  button(l,H-65,w,45,'Cross to the caldera',()=>go('sanctum'));
  return
 }
 const {x,y,w,h,cx,b}=centered(432,510);
 const p=reduced?1:clamp((now-d.started)/1650,0,1);
 text('A path through the lava',cx,y+31,21,cream,'center',900,w-32);
 const s=Math.min((h-155)/220,(w-32)/208),tw=208*s,th=220*s,l=cx-tw/2,v=y+55;
 g.save();g.imageSmoothingEnabled=false;g.beginPath();g.roundRect(l,v,tw,th,11);g.clip();
 g.drawImage(d.old.cv,208,61,208,220,l,v,tw,th);
 if(p>0)g.drawImage(world.cv,208,61+(1-p)*220,208,p*220,l,v+(1-p)*th,tw,p*th);
 if(p<1)for(let i=0;i<27;i++){
  let a=(i*.345+p*4)%1;
  disk(cx+s*(i-13)*3,v+(1-p)*th+s*(-14+25*a),s*(8-a*5),'#deffffaa')
 }
 g.restore();
 text('4 units of water  ·  Crossing cooled',cx,b-80,14,aqua,'center',700,w-30);
 button(x+16,b-61,w-32,45,'Cross to the caldera',()=>go('sanctum'))
}
function emberCrown(x,y,r,t){
 g.save();g.translate(x,y);g.scale(r/100,r/100);
 disk(0,0,100,'#542242','#f6953b',3);disk(0,0,91,'#291e39','#ce5c39',2);
 for(let i=0;i<32;i++){
  const a=Math.PI*i/16+t/8000,h=i%2?91:110;
  shape([[Math.cos(a-.14)*50,Math.sin(a-.14)*50],[Math.cos(a)*h,Math.sin(a)*h],[Math.cos(a+.14)*50,Math.sin(a+.14)*50]],'#f3743729')
 }
 const outline=[[-76,-40],[-41,-10],[-24,-33],[0,-69],[24,-33],[41,-10],[76,-40],[57,47],[-57,47]];
 shape(outline,'#bb4b29','#180d2e',10);shape(outline,'#f69822','#ffdf77',5);
 shape([[-68,-31],[-35,0],[-14,33],[-50,30]],'#ffd553');
 shape([[68,-31],[35,0],[14,33],[50,30]],'#ffba34');
 shape([[-33,-20],[0,-66],[32,-20],[0,27]],'#fff4a5');
 shape([[-57,31],[0,17],[57,31],[57,49],[0,39],[-57,49]],'#d6542c','#ffef84',5);
 shape([[0,-41],[28,1],[0,48],[-28,1]],'#92243d','#ffb93c',6);
 shape([[0,-32],[20,1],[0,36],[-20,1]],'#ff5239');
 shape([[0,-32],[20,1],[0,10],[-20,1]],'#ff9565');
 shape([[0,-32],[0,10],[-20,1]],'#fff7cb');
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6+t/6500,u=Math.cos(a)*111,v=Math.sin(a)*111;
  const b=3+2*Math.sin(2*i+t/280);
  box(u-b,v-1,b*2,2,1,'#ffe082');box(u-1,v-b,2,b*2,1,'#fffcd0')
 }
 g.restore()
}
function crownScreen(){
 const {x,y,w,h,cx,b}=centered(432,478);
 text('CHAPTER 4 COMPLETE',cx,y+32,13,gold,'center',900);
 text('The Ember Crown',cx,y+63,25,cream,'center',900,w-34);
 emberCrown(cx,y+82+(h-212)/2,Math.min((h-212)*.408,w*.28),reduced?0:now);
 text('Emberfall is safe.',cx,b-101,17,aqua,'center',800,w-32);
 text('Dr. Lyra has a message for you.',cx,b-78,14,cream,'center',600,w-32);
 button(x+16,b-61,w-32,45,'Answer Dr. Lyra',terraCall)
}
;

// ── tide-ui.js ──
'use strict';
// Story battles and Moonwake Reef screens.
function portraitKey(k){return ({rivenReef:'riven',keeper:'marina'})[k]||k}
function reefKeys(k){
 if(!modal)return false;
 const d=modal,accept=['e','enter',' '].includes(k);
 if(d.type==='sluice'&&k!=='escape'){
  if(k==='h'||accept)hintTurn();else if(/^[1-9]$/.test(k))twist(Number(k)-1);return true
 }
 if(d.type==='lineup'&&k!=='escape'){
  if(accept)startDuel(d.id);
  return true
 }
 if(d.type==='duel'&&k!=='escape'){
  if(accept&&d.result)duelNext(d);else if(accept)duelMove(tip(d));else if(/^[1-5]$/.test(k))duelMove(Number(k)-1);
  return true
 }
 return false
}
function reefPins(){
 const labels={upLift:'Crater lift',skipper:'Steps ferry',rivenReef:'Riven',nella:'Nella',altar:'Tide sluice',vault:'Moon Gate',keeper:'Marina',sovereign:'Guardian',reefExit:'Exit shrine'};
 return objects().map(o=>[labels[o.kind],o.kind,o])
}
function reefDetails(c,t){
 const r=pencil(c);
 if(scene==='shrine'){
  for(let s of [-1,1])for(let i=0;i<6;i++){
   const dx=s*(68+i*3),dy=(t/36+i*9)%43;
   r(152+dx,48+dy,1,4,'#c5fff9')
  }
  if(progress.crest)drawGuardian(c,px(9),py(8),t);
  else{
   // Only the eyes and the wake surface until the first introduction.
   for(let j=0;j<3;j++){
    const a=(t/2000+j/3)%1;
    c.beginPath();c.ellipse(px(9),py(8)-12,8+38*a,4+9*a,0,0,Math.PI*2);
    c.strokeStyle='rgba(119,250,245,'+(1-a)+')';c.stroke()
   }
   for(const u of [-10,10]){
    r(px(9)+u-4,py(8)-16,9,4,'#632785');r(px(9)+u-3,py(8)-16,7,2,'#fff19c')
   }
  }
 }else{
  if(!chartBeta&&progress.message)drawLiftStation(c,px(liftStop.x),py(liftStop.y),t);
  moon.paint(c,t)
 }
}
function reefLabel(o,at,active){
 const sx=clamp(at.x,65,W-65);
 let ty=at.y-(o.h+14)*Z;
 if(o.kind==='train'||o.kind==='cableHome'||o.kind==='airHome'||o.kind==='upShaft')ty=at.y+Z*7;
 if(ty<85&&o.kind==='vault')ty=at.y-24;
 if(ty>74&&ty<H-25&&!(scene==='wood'&&o.kind==='trail'&&now<until)){
  sign(sx,ty,o.name,active);
  hit(sx-59,ty-19,118,38,o.name,()=>walkTo(o,o))
 }
 if(active){
  let y=o.type==='guardian'?at.y-12:at.y-15;
  drawPointer(at.x,y);hit(at.x-21,y-16,42,36,'Approach',()=>walkTo(o,o))
 }
}
function sluiceScreen(d){
 const compact=H<500,side=compact&&W>=540;
 const {x,y,w,h,cx,b}=centered(side?640:423,530);
 const c=side?x+w*.27:cx;
 const size=Math.floor(Math.min((w*(side?.50:1)-52)/3,(h-(side?68:compact?157:202))/3,92));
 const start=c-size*1.5,top=side?y+(h-size*3)/2+9:y+(compact?81:124);
 text('Tide sluice',x+20,y+29,20,cream);closeButton(x+w-28,y+27);
 if(!side){
  text('Tap a tile to turn it clockwise.',cx,y+56,14,aqua,'center',700,w-28);
  if(!compact)text('Connect the blue inlet to the gold drain.',cx,y+81,14,dim,'center',600,w-30)
 }else{
  para('Turn the tiles to connect the blue inlet to the gold drain.',x+w*.55,y+h*.30,w*.40,16,cream);
 }
 const wet=flow(d.tiles).wet;
 const p=Math.max(6,size*.15);
 for(let i=0;i<9;i++){
  const l=start+size*(i%3),a=top+size*Math.floor(i/3),u=l+size/2,v=a+size/2,col=wet.includes(i)?'#85fff0':'#7793b3';
  box(l+2,a+2,size-4,size-4,9,d.tiles[i]?'#253f5e':'#11243d',d.hint===i?gold:'#456284',1.6);
  if(!d.tiles[i]){
   shape([[u,v-size*.22],[u+size*.16,v],[u,v+size*.22],[u-size*.16,v]],'#3d5f87','#638fb2');
   continue
  }
  for(let j=0;j<4;j++){
   if(!(d.tiles[i]&(1<<j)))continue;
   const [dx,dy]=pipeSteps[j];
   for(const [stroke,width] of [['#0b1c34',p+5],[col,p]]){
    g.beginPath();g.moveTo(u,v);g.lineTo(u+dx*size/2,v+dy*size/2);g.strokeStyle=stroke;g.lineWidth=width;g.stroke()
   }
  }
  disk(u,v,p*.82,col);disk(u,v,p*.38,'#effff9');
  hit(l+1,a+1,size-2,size-2,'Tile '+(i+1),()=>twist(i))
 }
 const ym=top+size*1.5;
 shape([[start-16,ym-8],[start-2,ym],[start-16,ym+8]],aqua);
 const end=start+size*.5,ey=top+3*size;
 shape([[end-9,ey+3],[end,ey+16],[end+9,ey+3]],gold);
 const left=side?x+w*.55:x+18,width=side?w*.40:w-36;
 if(side||!compact)text(wet.length+' / 8 channels connected',left+width/2,b-(side?102:85),14,dim,'center',600,width);
 button(left,b-60,width,43,'Hint · Turn one tile',hintTurn,'sea')
}
function crestEmblem(cx,cy,r){
 disk(cx,cy,r,'#653f40','#ffdd8b',3);disk(cx,cy,r*.91,'#f2ad52');
 disk(cx,cy,r*.8,'#236e94','#fff4b8',2);
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6;
  disk(cx+Math.cos(a)*r*.86,cy+Math.sin(a)*r*.86,r*.03,'#fcf0a0')
 }
 for(let i=-1;i<2;i++){
  const x=cx+i*r*.31,y=cy+Math.abs(i)*r*.14;
  shape([[x,y-r*.64],[x+r*.155,y-r*.08],[x,y+r*.32],[x-r*.155,y-r*.08]],i?'#9deee2':'#fff4bd','#134867',1.8)
 }
 for(const k of [0,.18]){
  g.beginPath();
  for(let j=-15;j<=15;j++){const p=j*.04;g.lineTo(cx+p*r,cy+r*(.29+k+.09*Math.sin(9*p)))}
  g.strokeStyle=k?'#82f8ee':'#ffe998';g.lineWidth=Math.max(2,r*.073);g.stroke()
 }
}
function crestScreen(){
 const {x,y,w,h,cx,b}=centered(432,460);
 text('CHAPTER 3 COMPLETE',cx,y+30,13,aqua,'center',900);
 text('The Tidal Crest',cx,y+61,25,cream,'center',900);
 const cy=y+80+(h-217)*.50,r=Math.max(4,Math.min((h-218)*.46,w*.26));
 crestEmblem(cx,cy,r);
 for(let i=0;i<12;i++){
  let a=i*.524+(reduced?0:now/4600),u=cx+Math.cos(a)*(r+16),v=cy+Math.sin(a)*(r+10);
  box(u-3,v-1,7,2,1,gold);box(u-1,v-3,2,7,1,gold)
 }
 if(chartBeta){
  text('The tide is calm. The boats are home.',cx,b-105,15,aqua,'center',800,w-25);
  text('Beta complete. Tap “Back to Scanborn” to leave.',cx,b-81,13,cream,'center',600,w-26);
  button(x+16,b-62,(w-40)*.45,45,'World map',openAtlas,'subtle');
  button(x+24+(w-40)*.45,b-62,(w-40)*.55,45,'Keep exploring',closePanel);
  return
 }
 text('The coastal anchor is stable.',cx,b-103,16,aqua,'center',800,w-25);
 text('A new signal is coming from Ember Crater.',cx,b-80,14,cream,'center',600,w-26);
 button(x+16,b-62,w-32,45,'Answer Warden Cinder',cinderCall)
}

function lineupScreen(d){
 const {x,y,w,h,cx,b}=centered(468,442),foe=rivals[d.id],short=h<356;
 const l=x+15,s=w-30,art=y+(short?48:64),pic=h-(short?203:242);
 text(foe.title,l,y+26,20,cream,'left',800,s-50);closeButton(x+w-27,y+25);
 box(l,art,s,pic+30,13,'#11273f','#39617a',1.5);
 for(const side of [0,1]){
  const name=side?foe.opponent:'Tideclaw',u=l+s*(side?.75:.25);
  drawImageFit(name,u-s*.2,art+5,s*.4,pic-8,!side);
  text(name,u,art+pic+11,15,side?gold:aqua,'center',800,s*.46)
 }
 disk(cx,art+pic*.52,16,ink,border);text('VS',cx,art+pic*.52,13,cream,'center');
 const note=({
  'Crosswind':'Dodge the gust to strike back with Gale Dive.',
  'Root Bind':'Tap Dodge to escape and earn 30 Signal.',
  'Magnet Slam':'Guard the slam. Strike next to counter.',
  'Venom Flood':'Attack twice. Tap Bloom to block the flood.',
  'Magma Surge':'Guard the surge to power up your next attack.',
  'Overload':'Save 50 Signal for Tidal Rush to stop the surge.',
  'Whiteout':'Guard the storm to recover up to 12 HP.'
 })[foe.move]||'Guard heavy hits. Use Tidal Rush at 50 Signal.';
 text('Watch for '+foe.move,cx,b-(short?102:123),15,aqua,'center',800,s);
 text(note,cx,b-(short?80:96),14,cream,'center',600,s);
 button(l,b-(short?56:70),s,short?42:50,'Start battle',()=>startDuel(d.id))
}
function combatFx(d,L,R,top,base,front){
 if(reduced||now>=d.until)return;
 const t=clamp((now-d.since)/Math.max(1,d.until-d.since),0,1),u=R-L,ht=base-top;
 const y=base-ht*.3;
 const x=L+u*(front?.24:.76);
 const from=d.fx==='foe'||d.fx==='tide';
 if(d.foe.move==='Venom Flood'&&['bloom','purify','tide'].includes(d.fx)){fenFx(d,t,L,base,u,ht);return}
 if(d.foe.move==='Magnet Slam'&&['catch','repel','tide'].includes(d.fx))magnetFx(d,t,L,base,u,ht);
 if(d.foe.move==='Crosswind'&&(d.fx==='dive'||d.fx==='tide'))crossFx(d,t,L,base,u,ht);
 if(d.foe.move==='Whiteout'&&(d.fx==='tide'||d.fx==='shelter'))whiteoutFx(t,L,base,u,ht,d.fx==='shelter');
 if((d.fx==='tide'||d.fx==='cancel')&&d.foe.move==='Overload')overloadFx(t,L,base,u,ht,d.fx==='cancel');
 if(d.fx==='tide'&&d.foe.move==='Root Bind')rootFx(t,L,base,u,ht);
 if(d.fx==='tide'&&d.id==='tyrant')magmaSurge(t,L,base,u,ht);
 if(d.fx==='tide'&&d.id==='sovereign'){
  // A crest moves across the arena and breaks into foam in front of the lead.
  for(let i=0;i<u;i+=4){
   const r=(i/u-.85+t*.8)*8,amp=Math.exp(-r*r)*Math.sin(t*Math.PI);
   const rise=amp*ht*.59;
   if(rise<2)continue;
   const v=base-5-rise+Math.sin(i*.18+t*20)*3;
   g.fillStyle='#1b82d1cc';g.fillRect(L+i,v,5,base-v);
   g.fillStyle='#57dcf1ee';g.fillRect(L+i,v,5,rise*.29+1);
   g.fillStyle='#dffbff';g.fillRect(L+i,v-3,5,5)
  }
 }
 if(d.fx==='burst'||d.fx==='tide'||d.fx==='dodge'||d.fx==='guard'){
  const paint=d.fx==='burst'?gold:d.fx==='tide'?(d.foe.move==='Root Bind'?'#b5ff9d':d.id==='tyrant'?'#ff974b':'#9fcdff'):aqua;
  const mx=d.fx==='dodge'||d.fx==='guard'?L+u*.24:x;
  const r=Math.min(u*.21,ht*.46)*(.6+.47*Math.sin(t*Math.PI));
  if(d.fx==='guard'){disk(mx,y,r,'#4ec7c542','#b0ffed',3)}
  for(let i=0;i<14;i++){
   const a=i*6.283/14+t*2;
   let qx=mx+Math.cos(a)*r,qy=y+Math.sin(a)*r*.82;
   g.fillStyle=paint;g.fillRect(qx-2,qy-3,4,7);g.fillRect(qx-4,qy-1,8,3)
  }
 }
 if(d.fx==='strike'||d.fx==='foe'||d.fx==='burst'){
  const p=from?-1:1,tx=from?L+u*.24:R-u*.24;
  const size=Math.min(46,ht*.24)*Math.sin(Math.PI*t);
  for(let i=0;i<3;i++){
   const a=tx+p*(i-1)*12,v=y+6*(i-1);
   shape([[a-p*size,v+size],[a-4,v-3],[a+p*size,v-size],[a+4,v+3]],i===1?'#fff8d2':from?'#ffc5ad':'#afffff')
  }
 }
}
function duelScreen(d){
 const compact=H<485,wide=compact&&W>515;
 const {x,y,w,h,cx,b}=centered(674,660);
 const L=x+13,R=x+w-13,S=R-L;
 const active=d.units[d.idx],playerData=fighterData[active.name];
 const toxic=d.foe.move==='Venom Flood',metal=d.foe.move==='Magnet Slam',wind=d.id==='tempest'||d.id==='windSpar',cold=d.id==='titan'||d.id==='snowSpar',sky=d.id==='raptor'||d.id==='sparSky',wood=d.id==='oak'||d.id==='ranger',fire=d.id==='tyrant',boss=d.id==='scorpionyx'||d.id==='archon'||d.id==='tempest'||d.id==='titan'||d.id==='raptor'||d.id==='oak'||fire||d.id==='sovereign',hot=enraged(d),threat=incoming(d);
 const locked=d.pending||now<d.until;
 const top=y+(compact?40:48),bottom=b-(wide?113:compact?151:199),hgt=bottom-top;
 const statusH=compact?38:47;
 const base=bottom-9;
 text(d.foe.title,L+3,y+(compact?20:25),compact?17:19,cream,'left',800,S-110);
 text('Turn '+d.turn,R-47,y+(compact?20:25),13,dim,'right',700);
 closeButton(R-13,y+(compact?20:25));
 g.save();g.beginPath();g.roundRect(L,top,S,hgt,10);g.clip();
 if(toxic)drawFenArena(g,L,top,S,hgt,reduced?0:now);
 else if(metal)drawIronArena(g,L,top,S,hgt,reduced?0:now);
 else if(wind)drawWindArena(g,L,top,S,hgt,reduced?0:now);
 else if(cold)drawPolar(g,L,top,S,hgt,reduced?0:now);
 else if(sky)drawSky(g,L,top,S,hgt,reduced?0:now);
 else if(wood)drawGrove(g,L,top,S,hgt,reduced?0:now);
 else if(fire)drawLavaArena(g,L,top,S,hgt,reduced?0:now);
 else if(boss)drawShrineArena(g,L,top,S,hgt,reduced?0:now);
 else{
  const bg=chart('reef').cv;
  g.imageSmoothingEnabled=false;
  const hh=Math.min(hgt*325/S,270);
  g.drawImage(bg,212,0,325,hh,L,top,S,hgt);
  g.fillStyle='#10234c55';g.fillRect(L,top,S,hgt);
  for(let k=0;k<2;k++){
   const u=L+S*(k?.754:.246);
   g.beginPath();g.ellipse(u,base+1,S*.234,Math.min(17,hgt*.06),0,0,Math.PI*2);
   g.fillStyle='#6686ae';g.fill();g.lineWidth=3;g.strokeStyle='#8bdbe0';g.stroke()
  }
 }
 const phase=now<d.until&&!reduced?clamp((now-d.since)/(d.until-d.since),0,1):0;
 for(const side of [0,1]){
  const name=side?d.foe.opponent:active.name,hp=side?d.hp:active.hp,cap=side?d.foe.hp:playerData.hp;
  const u=L+S*(side?.746:.246);
  let dx=0,dy=0;
  if(phase>0&&d.fx!=='purify'&&d.fx!=='shelter'&&d.fx!=='cancel'&&d.fx!=='guard'&&d.fx!=='dodge'){
   const attacking=side?['foe','tide'].includes(d.fx):['strike','burst','dive','repel','bloom'].includes(d.fx);
   if(!side&&['dive','repel'].includes(d.fx)){dx=Math.sin(phase*Math.PI)*S*.22;dy=-Math.sin(phase*Math.PI)*Math.min(16,hgt*.08)}
   else if(attacking){dx=(side?-1:1)*Math.sin(phase*Math.PI)*Math.min(S*.043,21);dy=-4*Math.sin(phase*Math.PI)}
   else if(!side&&d.fx==='tide'&&d.evaded){
    const hop=4*phase*(1-phase),pic=images[name],space=hgt-statusH-15;
    const spare=pic?.width?Math.max(0,space-S*.461*pic.height/pic.width):0;
    dy=-Math.min(hgt*.35,spare+4)*hop;dx=S*.035*Math.sin(phase*Math.PI*2);
    for(let j=0;j<5;j++){
     const h=hop*(9+j*4),q=u+dx+(j-2)*S*.065;
     box(q,base+dy-h,2,h+1,1,'#d7ffeeac')
    }
   }else dx=Math.sin(phase*28)*4
  }
  g.beginPath();g.ellipse(u,base,S*.19,Math.min(hgt*.035,10),0,0,Math.PI*2);g.fillStyle='#081034a6';g.fill();
  if(hp){
   const size=(side&&boss?.485:.461)*S;
   drawImageFit(name,u-size/2+dx,top+statusH+7+dy,size,Math.max(12,hgt-statusH-15),!side);

  }else text(side&&boss?'Calm':'KO',u,top+statusH+(hgt-statusH)*.52,21,gold,'center',900);
  const l=L+side*S*.5+5,ww=S*.5-10;
  box(l,top+5,ww,statusH,9,'#0d1e36ee',side&&hot?'#ed9ba9':border,1.1);
  text(name,l+7,top+statusH*.465,14,cream,'left',800,ww-48);
  text(String(hp),l+ww-7,top+statusH*.465,13,'white','right',800);
  box(l+7,top+statusH-10,ww-14,7,3,'#35506b');
  if(hp)box(l+7,top+statusH-10,(ww-14)*hp/cap,7,3,hp/cap<.23?'#ff967a':side&&wood?'#b9ec70':side&&fire?'#ff914f':side&&boss?'#c4b0ff':aqua)
 }
 combatFx(d,L,R,top+statusH+5,base,['foe','tide'].includes(d.fx));
 g.restore();
 if(d.result){
  const win=d.result==='win',ay=b-(wide?91:compact?120:151);
  text(win?(boss?'Guardian calmed!':d.foe.reward+' earned!'):'Try again',cx,ay,compact?19:25,gold,'center',900,S);
  text(win?(toxic?(boss?'Scorpionyx opens its claws.':'You won Riven’s reed whistle.'):metal?(boss?'Steelarchon lowers the carriage.':'You won Riven’s watch.'):wind?(boss?'Tempestalon folds its wings.':'You won Riven’s racing goggles.'):cold?(boss?'The capsule is within reach.':'You won Riven’s silver skate.'):sky?(boss?'The storm lifts over the city.':'You won Riven’s racing pennant.'):wood?(boss?'The ground falls still.':'You won Riven’s Ranger Knot.'):fire?'The mountain settles.':boss?'The tide returns to its rhythm.':'Tideclaw is ready for the next challenge.'):d.log,cx,ay+(compact?23:33),15,cream,'center',600,S);
  button(L,b-(wide?48:compact?59:75),S,wide?37:compact?43:50,!win?'Try again':toxic?(boss?'Speak to Terra':'Speak to Riven'):metal?(boss?'Speak to Sora':'Speak to Riven'):wind?(boss?'Speak to Sora':'Speak to Riven'):cold?(boss?'Speak to Eira':'Speak to Riven'):sky?(boss?'Speak to Lyra':'Speak to Riven'):wood?(boss?'Speak to Terra':'Speak to Riven'):fire?'Speak to Cinder':boss?'Speak to Marina':nextReef().title,()=>duelNext(d));
  return
 }
 const ly=bottom+(compact?14:22),a=compact||W<350?12:14;
 text('Signal '+d.signal+'/100',L+2,ly,a,aqua,'left',800,S*.38);
 const alert=threat.flood&&d.dew===2?'Venom Flood · Bloom!':d.counter&&!threat.magnet?'Strike · Rail Counter!':threat.cross?'Crosswind · Dodge!':threat.overload&&d.signal>=50?'Overload · Special!':threat.roots?'Root Bind · Dodge!':threat.heavy?d.foe.move+' · Guard!':hot?'Awakened  ·  '+threat.damage+' damage':'Next hit  ·  '+threat.damage+' damage';
 text(d.pending?'Your turn in progress':alert,R-2,ly,a,!d.pending&&threat.heavy?gold:dim,'right',800,S*.59);
 text(d.log,cx,ly+(compact?19:27),compact?13:15,cream,'center',600,S-2);
 const suggested=tip(d);
 const dodge=wind||wood,actions=toxic?[0,1,2,4]:dodge?[0,1,2,3]:[0,1,2];
 const cols=wide?actions.length:3,bw=(S-6*(cols-1))/cols,bh=wide?50:compact?47:61;
 const ty=b-(wide?63:compact?103:133);
 const titles=['Strike','Guard',book[active.name].special,'Dodge','Bloom'];
 const descriptions=[d.counter?'Counter +45':d.heat?'Heat +12':'+'+playerData.energy+' Signal',threat.magnet?'Catch slam':threat.blizzard?'Recover HP':fire&&threat.heavy?'Store heat':'+28 Signal',threat.overload&&d.signal>=50?'Stop Overload':d.heat?'Heat +12':'−50 Signal',wind?'Counter gust':'Avoid roots',d.dew===2?'Block flood + heal':'Dew  '+d.dew+' / 2'];
 for(const [j,i] of actions.entries()){
  const disabled=locked||i===4&&d.dew<2||i===2&&d.signal<50||i===3&&!threat.roots&&!threat.cross,activeTip=!disabled&&suggested===i;
  const extra=j===3&&!wide,bx=extra?L:L+(bw+6)*j,by=extra?ty+bh+8:ty;
  const tw=extra?S:bw,th=extra?(compact?37:48):bh;
  box(bx,by,tw,th,10,activeTip?gold:disabled?'#25384d':'#305573',activeTip?'#ffe9a9':border,1.4);
  const col=activeTip?ink:disabled?'#a1b5c5':cream;
  if(extra)text(titles[i]+'   ·   '+descriptions[i],cx,by+th*.5,14,col,'center',800,S-10);
  else{
   text(titles[i],bx+tw/2,by+th*.31,14,col,'center',800,tw-9);
   text(descriptions[i],bx+tw/2,by+th*.7,12,activeTip?ink:disabled?dim:aqua,'center',600,tw-9)
  }
  if(!disabled)hit(bx,by,tw,th,titles[i],()=>duelMove(i))
 }
 if(!wide&&actions.length===3)text('Tide suggests the gold move.',cx,b-(compact?26:34),13,dim,'center',600,S)
}
;

// ── seaside.js ──
'use strict';
// The title screen and crossing share a tiny pixel-art stage.
const waterStage=tileCanvas(1,1);
function channel(to,title=false){
 const t=reduced?0:now;
 const short=H<495;
 const scale=Math.max(1.5,Math.min(W/185,H/172)),w=Math.ceil(W/scale),h=Math.ceil(H/scale);
 if(waterStage.width!==w||waterStage.height!==h){waterStage.width=w;waterStage.height=h}
 const c=waterStage.getContext('2d'),r=pencil(c),rand=prng(423);
 const horizon=Math.floor(h*(title?(short?.52:.45):.47));
 const mid=title&&short?w*.26:w*.5;
 const sky=['#3683c0','#4299d2','#53a8d7','#72bdde','#96d5e4','#b5e9e4','#fff0c3'];
 for(let i=0;i<7;i++)r(0,i*horizon/7,w,Math.ceil(horizon/7)+1,sky[i]);
 const sunX=Math.floor(mid+Math.min(62,w*.29)),sunY=horizon-23;
 function oval(x,y,ww,hh,col){
  for(let j=-hh;j<=hh;j++){let m=Math.round(ww*Math.sqrt(1-j*j/(hh+.2)**2));r(x-m,y+j,m*2+1,1,col)}
 }
 oval(sunX,sunY,18,18,'#fff2bb94');oval(sunX,sunY,14,14,'#ffffcc');
 for(let i=0;i<13;i++){
  let x=(rand()*(w+110)+t/(150+i*9))%(w+110)-60,y=rand()*(horizon*.69)+horizon*.2;
  for(let j=0;j<7;j++){
   let ht=Math.floor((1+rand()*2)*(1+Math.min(j,6-j))*.9)+2;
   r(x+j*6,y-ht,8,ht,'#fff9e7');r(x+j*6,y,8,2,'#bee4ee');
  }
 }
 for(let i=0;i<w+3;i+=3){
  const a=1+Math.floor((.6+.4*Math.sin(i*.02))*(6+Math.sin(i/14)*5+rand()*2));
  r(i,horizon-a,3,a,'#66a6aa');r(i,horizon-a,3,2,'#8bbfb2')
 }
 r(0,horizon,w,h-horizon,'#229bc1');r(0,horizon,w,2,'#e8ffde');r(0,horizon+2,w,6,'#53c9d6');
 r(0,horizon+8,w,20,'#36b5ce');r(0,horizon+50,w,h,'#147da9');
 for(let i=0;i<Math.floor(w*h/180);i++){
  let x=(rand()*w+t/100)%w,y=horizon+rand()*(h-horizon);
  r(x,y,Math.floor(rand()*7)+1,1,i%3?'#b6ffff6b':'#0357886b')
 }
 for(let j=0;j<24;j++)r(sunX+Math.sin(j*5+t/540)*6-6,horizon+rand()*38,Math.floor(rand()*16)+2,1,'#fff9ba');
 for(const sign of [-1,1]){
  const x=mid+sign*Math.min(w*.46,120);
  oval(x,horizon+3,42,6,'#2c7481');oval(x,horizon+1,40,5,'#f6d795');
  for(let j=0;j<7;j++)leaves(c,x-26+j*9,horizon+2,7+(j%2)*2,j*9,1)
 }
 for(let i=0;i<4;i++){
  let x=(t/92+12*i+mid*.42)%w,y=horizon-36-i%2*4+Math.sin(t/520+i)*2;
  r(x,y,2,1,'#264769');r(x+2,y+1,2,1,'#264769');r(x+4,y,2,1,'#264769')
 }
 const prog=title?.5:clamp((now-modal.started)/2500,0,1);
 const bx=Math.round(mid+(to==='city'?-1:1)*(prog-.5)*w*.65),by=horizon+Math.min(38,Math.floor(h*.16));
 c.save();c.translate(bx,by);
 if(to==='city')c.scale(-1,1);
 for(let i=0;i<10;i++)r(-22-i*3+Math.sin(i*3+t/150)*3,i%4,7,1,'#e0fffa');
 c.translate(-702,-310);drawFerry(c,t,true);c.restore();
 g.imageSmoothingEnabled=false;g.drawImage(waterStage,0,0,W,H)
}
function sailing(d){
 if(!City3.voyage?.(d))channel(d.to);
 if(d.to==='reef'||d.to==='cove'&&!City3.active()){g.fillStyle='#10165f55';g.fillRect(0,0,W,H)}
 const w=Math.min(320,W-28);
 box((W-w)/2,24,w,50,16,ink,border,2);
 text('Sailing to '+(d.to==='steps'?'Coral Steps':d.to==='trail'?'Sunwake Pier':areaNames[d.to]),W/2,49,20,cream,'center',800,w-25);
 button(W/2-72,H-68,144,44,'Go ashore',land,'subtle')
}
function coastMarks(i,x,y,r){
 const c=['#ffbc52','#75e4f4','#ff9dc2'][i];
 if(i===0){
  for(let k=0;k<8;k++){const a=k*Math.PI/4;disk(x+Math.cos(a)*r*.91,y+Math.sin(a)*r*.91,Math.max(1.4,r*.105),c)}
  disk(x,y,r*.62,c);disk(x-r*.12,y-r*.12,r*.28,'#ffeaa5')
 }else if(i===1){
  for(const y0 of [-.25,.25]){
   g.beginPath();for(let k=-10;k<=10;k++)g.lineTo(x+r*k/10,y+r*y0+r*.23*Math.sin(k*.38));
   g.lineWidth=2.8;g.strokeStyle=c;g.stroke()
  }
 }else{
  shape(Array.from({length:10},(_,k)=>{let a=k*Math.PI/5-Math.PI/2,v=k%2?r*.48:r;return [x+Math.cos(a)*v,y+Math.sin(a)*v]}),c)
 }
}
function patternScreen(d){
 if(d.kind==='bell')return brine.pattern(d);
 const {x,y,w,h,cx,b}=centered(442,400),short=h<345;
 closeButton(x+w-30,y+28);
 text(d.kind,x+20,y+29,20,cream);
 text('Match the wild signal.',cx,y+64,17,aqua,'center',800,w-28);
 text('Tap the symbols in order, left to right.',cx,y+87,14,dim,'center',600,w-32);
 const dw=Math.min(67,(w-22)/d.seq.length),ry=y+101+(h-235)*.47;
 d.seq.forEach((m,k)=>{
  const tx=cx+(k-(d.seq.length-1)/2)*dw,hot=k===d.index;
  box(tx-dw*.435,ry-25,dw*.87,53,9,k<d.index?'#1d5e68':ink,hot?gold:k<d.index?aqua:border,hot?2.5:1.5);
  coastMarks(m,tx,ry-4,13);
  text(k<d.index?'✓':marks[m],tx,ry+16,11,hot?gold:k<d.index?aqua:dim,'center',800,dw-8)
 });
 const ty=b-(short?91:125);
 text(d.issue?'Try the highlighted symbol again.':d.index+' / '+d.seq.length+' matched',cx,ty,14,d.issue?gold:cream,'center',700,w-20);
 const tw=(w-46)/3,bh=short?56:80;
 for(let i=0;i<3;i++){
  const l=x+16+i*(tw+7),t=b-bh-17;
  box(l,t,tw,bh,11,'#2a4660',border,2);
  coastMarks(i,l+tw/2,t+bh*.36,short?12:18);
  text(marks[i],l+tw/2,t+bh*.78,15,cream,'center');
  hit(l,t,tw,bh,marks[i],()=>markChoice(i))
 }
}
const fieldNotes={
 Gustrel:'Its diving call carries a bell mark.',
 Coralith:'A bell mark glows under its shell.',
 Razorfinn:'Its wake traces a bell mark in the surf.',
 Emberfang:'Show its cool pawprints to the smith.',
 Blazetail:'The smith can read its trail in the ash.',
 Mossback:'Its low hum lights up Ivy’s ink.',
 Briarhorn:'Its call makes Ivy’s ink glow green.',
 Voltrix:'Its spark can charge both tower rods.',
 Thundermaw:'Its roar powers both tower rods.',
 Frosthorn:'Its hoofbeats wake all three chimes.',
 Glacierfang:'Its howl can thaw all three chimes.',
 Zephyris:'Its wingbeats turn the west mill.',
 Ferravex:'It can loosen the west flywheel.',
 Gearmantis:'Its claws free the east flywheel.',
 Virofang:'Its call rings the west mushroom bell.',
 Venomcoil:'Its rattle rings the east mushroom bell.'
};
function beastCard(d){
 const toxic=toxicKinds.includes(d.kind),metal=metalKinds.includes(d.kind),wind=d.kind==='Zephyris',cold=frostKinds.includes(d.kind),sky=sparks.includes(d.kind),leaf=leafKinds.includes(d.kind),pyro=fireSpecies.includes(d.kind),count=toxic?toxicKinds.filter(k=>progress.sightings.includes(k)).length+'/2':metal?metalKinds.filter(k=>progress.sightings.includes(k)).length+'/2':wind?'1/1':cold?frostKinds.filter(k=>progress.sightings.includes(k)).length+'/2':sky?sparks.filter(k=>progress.sightings.includes(k)).length+'/2':leaf?leafKinds.filter(k=>progress.sightings.includes(k)).length+'/2':pyro?fireSpecies.filter(k=>progress.sightings.includes(k)).length+'/2':coastalBonds()+'/3';
 const take=d.type==='bond',known=progress.sightings.includes(d.kind);
 const {x,y,w,h,cx,b}=centered(410,496),slim=h<390,artH=h-(slim?204:236);
 text(take&&d.added?'SIGHTING RECORDED  ·  '+count:known?'FIELD NOTES':'WILD ENCOUNTER',cx,y+24,13,aqua,'center',800);
 closeButton(x+w-30,y+26);
 text(d.kind,cx,y+52,24,cream,'center',900);
 const ay=y+67;
 disk(cx,ay+artH*.51,artH*.49,toxic?'#39356b':metal?'#803242':wind?'#15637d':cold?'#285578':sky?'#413c70':leaf?'#16514a':pyro?'#673b47':'#254661');disk(cx,ay+artH*.51,artH*.423,toxic?'#269381':metal?'#cc7434':wind?'#428a9a':cold?'#538cbc':sky?'#635495':leaf?'#2e7958':pyro?'#975242':'#31677a');
 drawImageFit(d.kind,x+16,ay,w-32,artH);
 const rh=slim?40:47;
 const yy=b-rh*2-25;
 const clue=take?fieldNotes[d.kind]:known?book[d.kind].element+'  ·  '+book[d.kind].special:'Match its signal or defeat it to clear the area.';
 text(clue,cx,yy-23,15,take?aqua:gold,'center',700,w-32);
 // A cleared sighting stays off the map. Its field notes still offer local
 // fights without replaying the sighting or the first-clear interaction.
 const trainHere=take&&!previewMode&&progress.field?.wild.includes(d.kind)&&roamingHerd().some(o=>!o.flock&&o.kind===d.kind);
 if(trainHere)button(x+15,yy,(w-38)/2,rh,'Train nearby',()=>{closePanel();towns.train()},'sea');
 button(trainHere?cx+4:x+15,yy,trainHere?(w-38)/2:w-30,rh,take?'Continue':known?'Read field notes':'Match signal',take?closePanel:known?()=>openPanel('bond',{kind:d.kind,added:false}):()=>puzzle(d.kind));
 if(take)button(x+15,yy+rh+8,w-30,rh,'Field guide',()=>openPanel('guide'),'subtle');
 else button(x+15,yy+rh+8,w-30,rh,known?'Battle to clear':'Battle instead',()=>startBattle(d.kind),'subtle')
}
function fieldGuide(){
 const fire=progress.fire,expanded=fire.arrived,cols=progress.fen.arrived?(H<400&&W>525?(H<360?4:3):2):progress.iron.arrived&&H>=400&&H<690?2:progress.ice.arrived&&H<400&&W>525?3:W>=520&&H<515?2:1;
 const roster=['Tideclaw',...shoal.map(o=>o.kind),...(expanded?fireSpecies:[]),...(progress.wood.arrived?leafKinds:[]),...(progress.storm.arrived?sparks:[]),...(progress.ice.arrived?frostKinds:[]),...(progress.wind.arrived?['Zephyris']:[]),...(progress.iron.arrived?metalKinds:[]),...(progress.fen.arrived?toxicKinds:[])];
 const {x,y,w,h,cx,b}=centered(cols>=2?655:414,progress.ice.arrived?838:progress.storm.arrived?780:progress.wood.arrived?710:expanded?580:485);
 text('Field guide',x+18,y+28,21,cream);closeButton(x+w-30,y+27);
 text(previewMode?'Choose your lead in My Scanborn.':'Travelling with '+playerPartner()+'  ·  Change in My Scanborn',cx,y+57,14,aqua,'center',700,w-25);
 const rh=(h-108)/Math.ceil(roster.length/cols),rw=(w-28-(cols-1)*8)/cols;
 const compact=rh<68,lead=towns.lead();
 roster.forEach((name,i)=>{
  const picked=i!==0&&name===lead,known=picked||i===0||progress.sightings.includes(name),pyro=fireSpecies.includes(name),leaf=leafKinds.includes(name),sky=sparks.includes(name),cold=frostKinds.includes(name),wind=name==='Zephyris',metal=metalKinds.includes(name),toxic=toxicKinds.includes(name);
  const xx=x+14+(rw+8)*(i%cols),yy=y+74+rh*Math.floor(i/cols),sz=Math.min(rw<196?36:62,rh-9);
  box(xx,yy,rw,rh-5,11,picked?'#235561':ink,picked?aqua:border,1.4);
  if(known)drawImageFit(i===0?lyraPortrait():name,xx+4,yy+(rh-5-sz)*.5,sz,sz);
  else text('?',xx+4+sz/2,yy+rh*.46,22,dim,'center');
  text(i===0?'Tide':name,xx+11+sz,yy+(rh<33?rh*.42:rh*.29),rw<196?12:compact?14:16,known?cream:dim,'left',700,rw-sz-(picked?35:18));
  const detail=known?(picked?'Lead':i===0?'Wild friend':'Seen')+'  ·  '+book[name].element:toxic?'Find in Glassfen':metal?'Find in Ironveil':wind?'Find in Skyreach':cold?'Find in Frostlock':sky?'Find in Stormspire':leaf?'Find in Verdant Hollow':pyro?'Find in Emberfall':'Find on the coast';
  if(rh>=33)text(detail,xx+11+sz,yy+rh*.64,compact?12:14,dim,'left',600,rw-sz-24);
  if(picked)text('✓',xx+rw-19,yy+rh*.43,19,aqua,'center');
  hit(xx,yy,rw,rh-5,i===0?'Tide':name,()=>{
   if(i===0)talk('lyra',[!previewMode&&lead==='Tideclaw'?'That’s '+playerPartner()+' beside you. The one in the scarf is Tide. He’s wild, so he gets to pick his own travelling companions.':'Tide is a wild Tideclaw from the harbour. He could have followed any boat out of Genesis. He chose you and '+playerPartner()+'.'],'Back to guide',()=>openPanel('guide'));
   else if(picked)talk('lyra',['Your first team member follows you. Scan real barcodes to add more Scanborn.'],'Back to guide',()=>openPanel('guide'));
   else if(known)openPanel('bond',{kind:name,added:false});
   else if(region()===(toxic?'fen':metal?'iron':wind?'reach':cold?'pass':sky?'spire':leaf?'wood':pyro?'ember':'coast'))go(name);
   else if(toxic)talk('terra',[book[name].hint]);
   else if(metal)talk('sora',[book[name].hint]);
   else if(wind)talk('sora',[book[name].hint]);
   else if(cold)talk('eira',[book[name].hint]);
   else if(sky)talk('juno',[book[name].hint]);
   else if(leaf)talk('terra',[book[name].hint]);
   else if(pyro)talk('cinder',[name==='Emberfang'?'Look below Ash Inn in Emberfall. Emberfang likes the warm stone path.':'Try the trail east of the forge in Emberfall. Blazetail patrols the cave road.']);
   else talk('marina',[book[name].hint+' Head to Tidal Coast to find it.'])
  })
 });
 const s=progress.storm;
 const f=progress.ice;
 const v=progress.wind;
 const iron=progress.iron;
 const fen=progress.fen;
 const rewards=inFinale()?finaleRewards():inOrigin()?originRewards():inKiln()?kilnRewards():inDeep()?['Pumps '+progress.deep.pumps.length+'/2',progress.deep.letter?'Postcard':progress.deep.found?'Brass key':'',progress.deep.done?'Heartstone':''].filter(Boolean):inStar()?['Sky dials '+progress.star.tuned.length+'/3',progress.star.medal?'North star':progress.star.found?'Compass':'',progress.star.done?'Echo glass':''].filter(Boolean):inDusk()?[progress.dusk.done?'Lyra’s ticket':'Tide clock',progress.dusk.pin?'Anchor pin':'',progress.dusk.bottle&&!progress.dusk.pin?'Bottle':''].filter(Boolean):fen.arrived?[fen.seed?(fen.plant?'Lily':'Seed'):'',fen.returned?'Pilot star':fen.compass?'Compass':'',fen.spar?'Whistle':'',fen.pin?'Lily pin':''].filter(Boolean):iron.arrived?[iron.key?'Key':'',iron.delivered?'Ticket':iron.tool?'Toolbox':'',iron.spar?'Watch':'',iron.pin?'Rail badge':''].filter(Boolean):v.arrived?[v.plume?'Sky Plume':'',v.delivered?'Postmark':v.parcel?'Parcel':'',v.spar?'Goggles':'',v.pin?'Gold Wings':''].filter(Boolean):f.arrived?[f.prism?'Ice Prism':'',f.gift?'Wool star':f.scarf?'Scarf':'',f.spar?'Skate':'',f.pin?'Snowtrack Pin':''].filter(Boolean):s.arrived?[s.lens?'Storm Lens':'',s.delivered?'Brass ticket':'',s.race?'Pennant':'',s.medal?'Conductor Pin':''].filter(Boolean):progress.wood.arrived?[progress.wood.sigil?'Verdant Sigil':'',progress.wood.spar?'Ranger Knot':'',progress.wood.pin?'Twinleaf pin':''].filter(Boolean):[progress.message?'Tidal Crest':progress.shell?'Pearl shell':'',fire.crown?'Ember Crown':'',fire.helped?'Obsidian carving':''].filter(Boolean);
 text(rewards.join('  ·  ')||(fen.arrived?'Mushroom bells  ·  '+fen.bells.length+'/2':iron.arrived?'Flywheels  ·  '+iron.wheels.length+'/2':v.arrived?'Running mills  ·  '+v.mills.length+'/2':f.arrived?'Chimes awake  ·  '+f.bells.length+'/3':s.arrived?'Charged rods  ·  '+s.rods.length+'/2':progress.wood.arrived?'Stones traced  ·  '+progress.wood.runes.length+'/3':'Coastal marks  ·  '+coastalBonds()+'/3'),cx,b-20,14,rewards.length?gold:aqua,'center',700,w-28)
}
function lastScreen(){brine.complete()}
function regionMap(){
 if(inFinale())return lastKnock.map(modal);
 if(inOrigin())return springLetters.map(modal);
 if(inKiln())return firstBell.map(modal);
 if(inDeep())return quietMinute.map(modal);
 if(inStar())return skyBelow.map(modal);
 if(inDusk())return lastFerry.map(modal);
 if(inFen())return fenHeart.map(modal);
 if(inIron())return ironRail.map(modal);
 if(inWind())return skyreach.map(modal);
 if(inSnow())return frostlock.map(modal);
 if(onMountain())return spire.map(modal);
 if(inWood())return hollow.map(modal);
 if(flameMap(scene))return fall.map(modal);
 if(region()==='reef')return moonScenes.map(modal);
 if(region()==='cove')return brine.map(modal);
 if(region()==='coast')return tidal.map(modal);
 if(onRoad()&&progress.roads.active===2)return cut.map(modal);
 if(onRoad()&&progress.roads.active===3)return fern.map(modal);
 if(onRoad()&&progress.roads.active===4)return copper.map(modal);
 if(onRoad()&&progress.roads.active===5)return aurora.map(modal);
 if(onRoad()&&progress.roads.active===7)return foundryRun.map(modal);
 if(onRoad()&&progress.roads.active===8)return lanternMarsh.map(modal);
 if(onRoad()&&progress.roads.active===9)return beaconStrait.map(modal);
 if(onRoad()&&progress.roads.active===10)return mirrorShoals.map(modal);
 if(onRoad()&&progress.roads.active===11)return pearlTrench.map(modal);
 if(onRoad()&&progress.roads.active===12)return cinderfallRift.map(modal);
 if(onRoad()&&progress.roads.active===13)return moonpetalWay.map(modal);
 if(onRoad()&&progress.roads.active===14)return dawnAscent.map(modal);
 if(onRoad()&&progress.roads.active===6)return cloudwalk.map(modal);
 if(onRoad()&&progress.roads.active===1)return steps.map(modal);
 if(onRoad()&&progress.roads.active===0)return pier.map();
 const id=region(),land=chart(id),thin=H<480,cols=id==='city'?(thin?4:W>=365?3:2):thin?((id==='wood'||id==='spire'||id==='pass'||id==='glacier'||id==='reach'||id==='aerie'||id==='iron'||id==='tunnels'||inFinale(id)||inOrigin(id)||inKiln(id)||inDeep(id)||inStar(id)||inDusk(id)||inFen(id))&&W>=530?4:3):2;
 const {x,y,w,h,cx,b}=centered(thin?630:475,610);
 text(areaNames[id],x+18,y+28,18,cream,'left',800,w-177);button(x+w-150,y+10,95,35,'World map',()=>openAtlas(),'sea');closeButton(x+w-29,y+27);
 let places=onRoad()?roadObjects().map(o=>[o.name,o.kind,o]):(inFinale()||inOrigin()||inKiln()||inDeep()||inStar()||inDusk()||inFen())?fenPins():inIron()?ironPins():inWind()?windPins():inSnow()?snowPins():onMountain()?stormPins():inWood()?woodPins():flameMap()?emberPins():thirdMap()?reefPins():
 [...cityBuildings.map(o=>[o.name,o.kind]),['Harbour','marina']].map(([n,k])=>[n,k,cityBuildings.find(a=>a.kind===k)||outside[0]]);
 places=places.filter(([,kind])=>!progress.field?.wild.includes(kind));
 if(onRoad())places=places.filter(([,kind,o])=>o.type!=='person'||o.n<=roadWins(progress.roads.active)).map(([name,key,o])=>[o.action==='Rematch'?'✓ '+name:name,key,o]);
 else if(!previewMode&&outsideMap())places.push(...localPeople().map(o=>[o.index===4?'Escape':o.name,o.kind,o]));
 const rows=Math.ceil(places.length/cols);
 const rowH=Math.min(thin?40:44,Math.floor((h-68)/rows)-7),rowY=b-rows*(rowH+7)-8;
 const mw=Math.min(w-28,(rowY-y-(thin?64:100))*land.W/land.H),mh=mw*land.H/land.W;
 const mx=cx-mw/2,my=y+55;
 if(mw>90){
  box(mx-3,my-3,mw+6,mh+6,4,'#0a1723','#698291');
  g.imageSmoothingEnabled=false;g.drawImage(land.cv,mx,my,mw,mh);
  const p=outsideMap()?player:doors().find(o=>o.kind===scene);
  const dot=(o,col,size)=>disk(mx+mw*(o.x+.5)/land.W,my+mh*(o.y+.5)/land.H,size,col,ink,1.7);
  const pins=places.map(([n,k,o])=>[k,o.w?{x:o.x,y:o.y-1.8}:o]);
  if(id==='city')towers.forEach((t,i)=>pins.push([i,t]));
  for(const [k,o] of pins)dot(o,objective().target===k?gold:progress.sightings.includes(k)||typeof k==='number'&&progress.lit.includes(k)?aqua:'#ff9575',4.2);
  dot(p,'white',5.5);
  hit(mx,my,mw,mh,'City map',(a,b)=>{
   const at=o=>Math.hypot((o.x+.5)*mw/land.W+mx-a,(o.y+.5)*mh/land.H+my-b);
   go(pins.slice().sort((p,q)=>at(p[1])-at(q[1]))[0][0])
  })
 }
 if(thin&&mw<=90&&rowY-y>89)text('Choose a destination below.',cx,y+69,15,dim,'center',700,w-28);
 if(!thin&&mw>90&&rowY-y>100)text('Tap a marker or destination to walk there.',cx,my+mh+22,14,dim,'center',600,w-25);
 places.forEach(([n,k],i)=>{
  let tw=(w-28-7*(cols-1))/cols,tx=x+14+(tw+7)*(i%cols),ty=rowY+Math.floor(i/cols)*(rowH+7);
  button(tx,ty,tw,rowH,n,()=>go(k),objective().target===k?'gold':progress.sightings.includes(k)?'sea':'subtle')
 })
}
function journal(){
 const slim=H<460;
 const {x,y,w,h,cx,b}=centered(slim?540:425,530);
 text('The Lost Chart',x+18,y+27,21,cream);closeButton(x+w-28,y+27);
 const forest=inWood(),mountain=flameMap(),reef=thirdMap()||region()==='reef',later=progress.stage===4&&region()!=='city';
 const card=inDeep()&&progress.deep.letter;
 const steps=inFinale()?finaleLog():inOrigin()?originLog():inKiln()?kilnLog():inDeep()?deepLog():inStar()?starLog():inDusk()?duskLog():inFen()?fenLog():inIron()?ironLog():inWind()?windLog():inSnow()?snowLog():onMountain()?stormLog():forest?treeSteps():mountain?craterSteps():reef?reefLog():later?[
  [progress.sailed,'Cross the bay'],[coastalBonds()===3,'Wild marks  ·  '+coastalBonds()+'/3'],
  [progress.forged,'Collect the striker'],[progress.rang||progress.field?.brine?.lit.length===3,'Harbour chimes  ·  '+(progress.rang?3:progress.field?.brine?.lit.length||0)+'/3'],[progress.rang,'Ring the cove bell'],[progress.shell,'Angler’s keepsake']
 ]:[[progress.stage>=1,'Meet Dr. Lyra at Genesis Lab'],[progress.stage>=2,'Win Riven’s practice battle'],[progress.stage>=3,'City relays  ·  '+progress.lit.length+'/3'],[progress.field?.cleared.includes(0),'Stop Cindercub at Sunwake Quay'],[progress.stage>=4,'Meet Marina at the harbour'],[progress.letter===3,'Return Fern’s letter']];
 const rh=slim?38:45,yd=b-3*(rh+8)-11;
 if(!slim){
  const gap=Math.min(31,(yd-y-(card?161:yd-y>287?154:118))/(steps.length-1));
  steps.forEach(([done,label],i)=>{
   const ty=y+65+gap*i;
   disk(x+26,ty,7,done?aqua:ink,border);
   if(done)text('✓',x+26,ty,11,ink,'center',800);
   text(label,x+43,ty,15,done?aqua:cream,'left',600,w-55);
  });
  if(card){
   button(x+16,yd-84,w-32,37,'Read postcard',showPostcard,'sea')
  }else if(yd-y>287){
   const desktop=W>=940&&H>=465&&matchMedia('(pointer:fine)').matches;
   text(desktop?'Click to walk   ·   E to interact   ·   Q for goal':'Tap the objective to follow it.',cx,yd-68,14,dim,'center',600,w-30);
   text(desktop?'M for map   ·   F for field guide':'Use the map to pick a destination.',cx,yd-48,14,dim,'center',600,w-30)
  }
 }else{
  const title=inFinale()?'The Final Awakening':inOrigin()?'The Wellspring':inKiln()?'The First Bell':inDeep()?'The Quiet Minute':inStar()?'The Sky Below':inDusk()?'The Last Ferry':inFen()?'Glassfen':inIron()?'Ironveil':inWind()?'Skyreach':inSnow()?'Frostlock Pass':onMountain()?'Stormspire':forest?'Verdant Hollow':mountain?'Heart of the Crater':reef?'The Tide Awakens':later?'The Bell of Brinebell':'The First Signal';
  if(card)button(x+16,y+52,w-32,42,'Read postcard',showPostcard,'sea');
  else text(title+'  ·  '+steps.filter(([done])=>done).length+'/'+steps.length,cx,y+64,15,cream,'center',700,w-32)
 }
 if(slim&&!card&&yd-y>=172){
  const first=steps.findIndex(v=>!v[0]),cells=steps.slice(Math.max(0,first-1),first<0?3:first+2);
  if(first<0)text('All milestones complete',cx,y+105,16,aqua,'center',750,w-28);
  else cells.forEach(([done,label],i)=>text((done?'✓   ':'•   ')+label,cx,y+89+i*21,14,done?aqua:cream,'center',650,w-32));
 }
 text(previewMode?'Chapter preview  ·  No save':(chapters[slot])+(canSave?'  ·  Local save':'  ·  Session only'),cx,yd-22,14,aqua,'center',700,w-30);
 button(x+16,yd,w-32,rh,'Follow goal  ·  '+objective().title,()=>go(objective().target));
 const m=(w-40)/2;
 button(x+16,yd+rh+8,m,rh,'World map',()=>openAtlas(),'subtle');
 button(cx+4,yd+rh+8,m,rh,'Field guide',()=>openPanel('guide'),progress.stage?'sea':'off');
 if(!previewMode&&chartHost.storyFirst){
  button(x+16,yd+2*(rh+8),w-32,rh,'Return to Journal',()=>{closePanel();fieldMenu.open('journal')},'subtle');return
 }
 button(x+16,yd+2*(rh+8),m,rh,previewMode?'Exit preview':'Title screen',()=>{remember(true);openPanel('title')},'subtle');
 button(cx+4,yd+2*(rh+8),m,rh,previewMode?'Replay':'Restart',()=>previewMode?(finalePreview?previewFinale():originPreview?previewOrigin():kilnPreview?previewKiln():deepPreview?previewDeep():starPreview?previewStar():previewDusk()):openPanel('reset'),'subtle')
}
function paintExtraLabels(o,at,active){
 const animal=o.type==='wild';
 const y=at.y-(animal?33:o.type==='gate'?28:101)*Z;
 const label=animal?(scene==='reach'&&o.kind==='Gustrel'?'East flock':o.kind):o.name;
 const width=clamp(label.length*7+17,62,132);
 if(at.x>-10&&at.x<W+10&&y>60&&y<H-14){
  const lx=clamp(at.x,10+width/2,W-width/2-10);
  sign(lx,y,label,active);
  hit(lx-width/2-4,y-19,width+8,38,label,()=>walkTo(o,o));
 }
 if(active){
  const ty=animal?y-22:at.y-10;
  drawPointer(at.x,ty);
  hit(at.x-18,ty-18,36,36,'Approach',()=>walkTo(o,o))
 }
}
function actorStamp(c,a,t){
 if(toxicKinds.includes(a.kind))(a.kind==='Virofang'?drawVirofang:drawVenomcoil)(c,a.x,a.y,a.dir,a.walk||0,t);
 else if(metalKinds.includes(a.kind))(a.kind==='Ferravex'?drawFerravex:drawGearmantis)(c,a.x,a.y,a.dir,a.walk||0,t);
 else if(a.kind==='Zephyris')drawZephyris(c,a.x,a.y,a.dir,a.walk||0,t);
 else if(frostKinds.includes(a.kind))drawFrost(c,a.kind,a.x,a.y,a.dir,a.walk||0,t);
 else if(sparks.includes(a.kind))drawThunder(c,a.kind,a.x,a.y,a.dir,a.walk||0,t);
 else if(leafKinds.includes(a.kind))drawLeaf(c,a.kind,a.x,a.y,a.dir,a.walk||0,t);
 else if(a.kind==='Emberfang')drawActor(c,'emberfang',a.x,a.y,a.dir,a.walk||0,t);
 else if(a.kind==='Blazetail')drawBlazetail(c,a.x,a.y,a.dir,a.walk||0,t);
 else if(species.includes(a.kind))drawWild(c,a.kind,a.x,a.y,a.dir,a.walk||0,t);
 else drawActor(c,a.skin||a.kind,a.x,a.y,a.dir,a.walk||0,t)
}
function coastDetail(c,t){
 if(scene==='coast')tidal.paint(c,t);
 if(scene==='cove')brine.paint(c,t)
}
;
