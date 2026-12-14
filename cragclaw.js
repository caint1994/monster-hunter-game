// Cragclaw: one shared texture, independent poses for the two arena slots.
;(()=>{
'use strict'
const {sin,cos,PI,exp}=Math
function sm(z){z=Math.min(1,Math.max(0,z));return z*z*(3-2*z)}
const wave=(t,a,b)=>sm((t-a)/(b-a))
const bell=(t,w)=>exp(-((t/w)**2))

const rad=PI/180
let source
function poly(g,pts,col){
 g.beginPath()
 for(const [x,y] of pts)g.lineTo(x,y)
 g.closePath()
 if(col){g.fillStyle=col;g.fill()}
}
function setup(img){
 const layers={}
 function surface(w=768,h=768){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }


 const body=layers.base=surface()
 body.drawImage(img,0,0)
 body.globalCompositeOperation='destination-over'
 function cut(key,name,points,remove=true){
  const src=layers[key],dst=layers[name]=surface()
  poly(dst,points,'black');dst.globalCompositeOperation='source-in'
  dst.drawImage(src.canvas,0,0);dst.globalCompositeOperation='destination-over'
  if(remove){
   src.save();src.globalCompositeOperation='destination-out'
   poly(src,points,'black');src.restore()
  }
 }
 cut("base","lead",[[575,242],[596,230],[632,229],[643,227],[671,257],[703,249],[732,338],[761,485],[656,516],[612,557],[563,586],[590,507],[606,456],[550,521],[496,587],[486,544],[503,457],[518,429],[476,471],[430,552],[407,501],[419,449],[435,402],[457,373],[456,364],[472,323],[503,300],[543,278],[559,255]])
 cut("base","face",[[67,286],[148,200],[230,200],[271,172],[296,169],[326,178],[324,192],[334,193],[361,207],[351,232],[388,263],[365,273],[350,291],[380,323],[340,335],[359,343],[324,350],[332,383],[305,376],[304,396],[280,387],[276,404],[243,381],[199,389],[142,377],[117,364],[78,349]])
 cut("base","far",[[0,337],[163,374],[200,368],[237,384],[226,426],[241,417],[241,434],[254,427],[261,453],[186,487],[173,545],[112,641],[0,653]])
 cut("base","leg",[[78,714],[73,637],[164,613],[182,485],[274,465],[297,496],[303,508],[306,497],[318,509],[322,500],[330,532],[345,557],[347,542],[363,573],[389,594],[348,740]])
 cut("base","back",[[442,768],[451,618],[463,596],[471,559],[465,514],[484,526],[490,492],[484,472],[517,447],[560,439],[588,470],[661,507],[768,611],[768,768]])
 cut("leg","foot",[[0,768],[0,578],[189,601],[221,622],[250,624],[279,614],[305,619],[370,712],[364,768]])
 cut("back","heel",[[490,768],[531,647],[557,645],[578,646],[598,634],[625,630],[658,623],[706,636],[768,710],[768,768]])
 poly(layers.foot,[[202,615],[248,597],[289,601],[306,641],[215,649]],"#87381c")
 poly(layers.heel,[[550,625],[650,603],[673,657],[554,667]],"#8f3616")
 poly(layers.leg,[[243,511],[295,458],[347,479],[382,562],[344,582]],"#9e3e1c")
 poly(layers.leg,[[223,573],[291,467],[362,505],[391,585],[349,602],[261,614]],"#692816")
 poly(layers.back,[[481,553],[551,479],[635,488],[660,539],[548,578],[498,597]],"#e76b21")
 poly(layers.back,[[447,555],[523,452],[627,466],[654,556],[576,610],[460,589]],"#a64019")
 poly(layers.back,[[404,511],[490,416],[619,443],[660,545],[563,583],[451,599]],"#592016")
 poly(layers.far,[[134,413],[167,361],[274,342],[303,417],[243,447]],"#612412")
 poly(layers.base,[[374,493],[434,449],[479,475],[490,528],[462,511],[442,555],[402,534]],"#fdd8a2")
 poly(layers.base,[[230,381],[275,310],[314,335],[363,414],[310,436]],"#ffe1a8")
 poly(layers.base,[[222,350],[296,301],[349,342],[390,414],[455,464],[488,505],[465,529],[399,493],[277,438]],"#c99769")
 poly(layers.base,[[220,358],[300,292],[369,353],[414,410],[471,466],[489,488],[479,484],[489,532],[464,539],[405,514],[244,419]],"#371410")
 poly(layers.base,[[386,341],[490,334],[537,390],[491,462],[418,431]],"#823014")
 poly(layers.base,[[249,288],[350,202],[408,266],[457,379],[522,392],[425,453],[332,417]],"#a8461a")
 poly(layers.base,[[210,254],[341,169],[438,246],[521,252],[596,297],[554,428],[471,494],[259,418]],"#63200f")
 poly(layers.base,[[202,370],[230,353],[279,388],[263,399],[226,393]],"#d9a57e")
 poly(layers.base,[[294,185],[360,161],[374,242],[329,218]],"#e46b23")
 poly(layers.base,[[284,177],[302,156],[334,161],[326,193]],"#ae7554")
 poly(layers.base,[[262,218],[281,168],[311,150],[358,182],[373,249]],"#522e27")
 poly(layers.base,[[540,310],[583,221],[632,221],[629,253],[588,308]],"#71361e")
 poly(layers.base,[[522,301],[560,219],[637,220],[642,263],[587,329]],"#512519")
 poly(layers.far,[[129,391],[159,368],[192,376],[193,402]],"#db6219")
 poly(layers.far,[[122,398],[156,367],[185,358],[213,403],[156,423]],"#8f3b14")
 poly(layers.back,[[423,521],[511,520],[518,615],[450,599]],"#a54721")
 poly(layers.back,[[401,520],[509,522],[568,599],[513,623],[447,608]],"#642714")
 layers.back.clearRect(444,610,11,15);layers.base.clearRect(592,460,15,19)
 poly(layers.leg,[[252,480],[285,439],[318,444],[357,525],[329,551]],"#572214")
 poly(layers.base,[[478,417],[551,396],[558,459],[493,495]],"#753221")
 poly(layers.base,[[385,478],[458,458],[485,514],[465,505],[439,555],[399,526]],"#ffe2a9")
 poly(layers.base,[[371,445],[430,446],[462,505],[443,530],[411,538]],"#b87e52")
 poly(layers.heel,[[625,633],[647,604],[674,619],[682,640],[643,652]],"#7a3015")
 cut("lead","n1",[[450,382],[482,347],[502,339],[517,335],[533,348],[539,402],[525,424],[506,437],[478,466],[460,492],[441,525],[433,545],[430,545],[422,516],[418,488],[420,463],[426,434],[435,404]],false)
 cut("lead","n2",[[558,370],[577,363],[595,360],[610,369],[621,386],[621,418],[614,448],[603,460],[564,501],[531,540],[504,580],[500,579],[495,555],[495,524],[501,494],[511,452],[524,422],[541,393]],false)
 cut("lead","n3",[[610,461],[625,431],[647,409],[660,406],[675,406],[692,421],[694,448],[681,481],[660,514],[631,542],[597,566],[573,579],[571,576],[589,526],[604,479]],false)
 cut("far","f1",[[22,489],[35,477],[45,478],[55,489],[42,544],[36,577],[35,606],[23,590],[11,562],[7,534],[13,507]],false)
 cut("far","f2",[[31,521],[53,478],[63,467],[82,461],[98,480],[90,550],[78,572],[67,596],[61,630],[50,616],[37,580],[31,550]],false)
 cut("far","f3",[[81,518],[88,495],[98,477],[110,470],[126,462],[146,477],[146,498],[139,522],[119,546],[104,576],[96,611],[89,602],[82,569],[80,539]],false)
 cut("lead","nearPalm",[[0,0],[768,0],[768,472],[689,472],[699,420],[676,399],[645,407],[621,436],[624,380],[596,354],[557,367],[540,394],[537,347],[518,330],[481,341],[454,369],[0,369]],false)
 poly(layers.nearPalm,[[457,366],[512,306],[666,384],[701,426],[692,460],[653,412],[617,442],[599,392],[544,404],[524,384],[480,376]],"#b34613")
 poly(layers.nearPalm,[[459,365],[518,312],[688,388],[703,423],[699,452],[690,470],[634,450],[596,440],[538,413],[516,412],[466,393]],"#432014")
 poly(layers.nearPalm,[[577,410],[642,407],[630,451],[604,458]],"#422019")
 cut("far","farPalm",[[0,0],[768,0],[768,507],[161,507],[149,511],[149,475],[125,458],[98,475],[83,458],[62,463],[49,476],[34,473],[19,494],[0,494]],false)
 poly(layers.farPalm,[[23,487],[50,454],[105,444],[145,466],[147,495],[130,470],[99,486],[75,468],[50,489]],"#ba4c16")
 poly(layers.farPalm,[[25,482],[46,458],[113,441],[150,460],[146,511],[124,504],[80,506],[50,498]],"#572210")
 poly(layers.base,[[226,435],[302,392],[397,475],[287,508]],"#753013")
 poly(layers.base,[[434,275],[542,252],[601,278],[635,380],[599,452],[478,419]],"#a14319")
 poly(layers.base,[[416,297],[530,243],[613,271],[644,360],[610,460],[460,447]],"#512218")
 delete layers.lead;delete layers.far
 layers.socket=surface()
 poly(layers.socket,[[418,358],[464,281],[522,253],[580,253],[608,242],[642,247],[668,283],[674,323],[658,363],[631,391],[607,451],[568,469],[510,446],[459,423]],"#933611")
 layers.socket.lineWidth=4;layers.socket.strokeStyle='#361409';layers.socket.stroke()
 poly(layers.socket,[[435,356],[471,283],[557,255],[604,248],[633,252],[656,269],[658,318],[640,357],[627,334],[615,375],[588,394],[548,408],[559,382],[490,419]],"#d95718")
 poly(layers.socket,[[480,303],[560,258],[608,248],[632,258],[579,269],[589,277],[547,288],[576,287],[502,319]],"#ff9b39")
 poly(layers.socket,[[568,339],[587,295],[617,274],[643,280],[650,309],[631,338],[602,349]],"#754735")
 layers.socket.lineWidth=4;layers.socket.strokeStyle='#422016';layers.socket.stroke()
 poly(layers.socket,[[570,338],[587,296],[617,276],[641,281],[611,304],[602,328]],"#cda28a")
 poly(layers.socket,[[588,295],[617,276],[641,281],[609,294]],"#ffe3c1")
 poly(layers.socket,[[497,423],[546,389],[536,417],[580,398],[550,433],[507,435]],"#ac4113")
 poly(layers.socket,[[566,457],[612,418],[659,487],[640,510],[589,474]],"#a34118")
 poly(layers.socket,[[557,465],[604,439],[644,482],[609,466],[623,482],[600,474]],"#ea691c")
 // Discard transparent margins before storing textures for both battle slots.
 const parts={}
 for(const [key,part] of Object.entries(layers)){
  const pixels=part.getImageData(0,0,768,768).data
  let l=768,r=0,u=768,b=0
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
   const x=(i>>2)%768,y=(i/3072)|0
   l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y)
  }
  const crop=surface(r-l+1,b-u+1)
  crop.drawImage(part.canvas,-l,-u)
  parts[key]={img:crop.canvas,x:l,y:u}
 }
 source=parts
}
function line(g,points,color,width){
 g.beginPath()
 for(const [x,y] of points)g.lineTo(x,y)
 g.strokeStyle=color;g.lineWidth=width;g.stroke()
}
function glow(g,x,y,r,opacity){
 if(opacity<=0||r<=0)return
 const f=g.createRadialGradient(x,y,0,x,y,r)
 f.addColorStop(0,'rgba(255,249,175,'+Math.min(1,opacity)+')')
 f.addColorStop(.44,'rgba(255,192,45,'+.42*opacity+')')
 f.addColorStop(1,'rgba(255,190,45,0)')
 g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
}
function star(g,x,y,r){
 g.beginPath()
 for(let j=0;j<8;j++){
  const a=j*PI/4,k=r*(j%2?.24:1)
  g.lineTo(x+k*cos(a),y+k*sin(a))
 }
 g.fillStyle='#fff9b7';g.fill()
}

const nearDigits=[["n1",504,368,-1.6],["n2",583,395,3.4],["n3",656,439,7.2]]
const farDigits=[["f1",37,496,-6.5],["f2",72,489,-3.9],["f3",120,488,0.2]]
const titles=['crag rend','surge slam','fault pulse','rift breaker','fault rend','crag fury','ravine rend']
function moveIndex(title){
 const name=String(title).toLowerCase()
 const i=titles.findIndex(key=>name.includes(key))
 return i<0?undefined:i
}

// Each limb has a hip and hock pivot. Keep the feet at rest during breathing.
function draw(p,now){
 const g=p.ctx,t=(now-p.start)/1000,n=p.move,a=t*PI/4
 const result=now>=p.result,win=result&&p.win,lost=result&&!win
 const u=(now-p.result)*.00165
 const hurt=(now-p.hit)/1000,at=(now-p.attack)/1000
 const attack=!result&&at>=0&&at<.80&&p.attack>p.guard&&(p.attack>p.hit||hurt<0)
 const hit=!result&&p.hit>p.attack&&hurt>=0&&hurt<.63
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.24,-.05)-wave(hurt,.18,.47):0)
 const tau=result?u:attack?at*3.85:hit?1.4+hurt*2.6:3
 const q=(l,r)=>wave(tau,l,r),B=(l,r,h,k)=>q(l,r)-q(h,k),P=(c,w)=>bell(tau-c,w)
 const pulse=(c,w)=>bell(t%8-c,w)
 let moveX=0,moveY=0
 const idle=!result&&!attack&&!block&&!hit
 let travel=0,dx=0,dy=0,lean=0,head=0,blink=0,step=0
 let rear=0,rx=0,ry=0,lead=0,lx=0,ly=0,close=0
 let slam=0,loss=0,call=0,proud=0,force=0
 if(result){
  const wind=win?B(.36,1.06,1.13,1.48):0
  slam=win?B(1.15,1.48,1.72,2.34):0
  call=win?B(1.95,2.82,3.72,4.74):0
  proud=win?q(2.05,2.89):0
  loss=lost?.33*q(.35,1.19)-.14*P(1.63,.29)+.67*q(1.84,2.99):0
  const rock=lost?P(.53,.19)-.72*P(1.08,.26)+.44*P(1.68,.28):0
  dx=4*sin(2*a)+9*wind-8*slam+13*rock-9*loss
  dy=-6*sin(2*a-.5)-17*wind+41*slam-16*call+64*loss
  lean=sin(2*a)+4*wind-5*slam+5.3*call+2*proud-6.5*loss+5*rock
  rear=37*wind-9*slam+23*call-4*loss;rx=-18*wind+21*loss;ry=4*slam-14*call-18*loss
  lead=56*wind-8*slam-16*call-6*proud-7*loss;lx=-72*wind-27*slam-11*loss;ly=-24*wind+130*slam-22*call+66*loss
  head=5*wind-6*slam+11*call+3*proud-12*loss+3*rock
  blink=win?1.4*Math.max(P(.31,.08),P(1.47,.12),P(4.69,.076)):Math.max(P(.68,.12),q(1.85,2.56))
  close=(.15+.74*wind+.9*slam+.42*call+.49*P(4.85,.24))*(1-loss)+.62*Math.abs(rock)
 }else if(attack){
  const wind=B(.27,.68,.71,1.01)
  let rush=B(.65,1.14,1.54,2.17),reach=B(.96,1.24,1.32,1.67),far=0,lift=0,down=0
  switch(n){
   case 0:far=-.29*reach;break
   case 1:lift=99*B(.65,1.02,1.05,1.36);far=reach=B(.53,.94,1.06,1.37);down=B(1.14,1.36,1.51,1.84);break
   case 2:rush=0;reach=B(.38,.79,.86,1.11);far=.59*reach;down=B(.91,1.12,1.38,1.87);break
   case 3:far=B(.85,1.21,1.34,1.66);reach=.47*far;break
   case 4:far=B(.86,1.1,1.14,1.38);reach=B(1.18,1.45,1.51,1.81);rush=B(.59,1.09,1.64,2.3);break
   case 5:rush=B(.54,.95,1.84,2.41);far=B(.74,.96,1.02,1.23)+B(1.4,1.65,1.72,2.02);reach=B(1.07,1.29,1.35,1.61);break
   case 6:rush=B(.9,1.37,1.75,2.41);lift=62*B(.74,1.14,1.2,1.47);reach=B(.61,1.13,1.2,1.48);far=.74*reach;down=B(1.21,1.48,1.63,2.06)
  }
  const gap=p.gap||0
  travel=gap*rush+Math.sign(gap)*(p.width||0)*rush*(n===0?.19:n===4||n===5?.19*reach:n===3?0:.06)
  step=sin(PI*rush)
  dx=11*wind-12*reach-6*far;dy=9*down+6*wind
  lean=5*wind-6*reach-3*far-8*down
  rear=41*far-8*wind-12*down;rx=-35*far;ry=26*down
  lead=69*reach-13*wind-13*down;lx=-108*reach-29*down;ly=7*reach+48*down
  head=-4*reach+3*wind-3*down;close=.16+.76*wind+.65*down+.48*P(1.41,.15)
  moveY=-42*step-1.35*lift;moveX=31*wind
 }else if(!idle){
  const guard=p.fire||p.shield?0:block,shield=p.shield?block:0,fire=p.fire?block:0
  const rake=p.fire?wave(def,0,.1)-wave(def,.12,.25):0
  force=hit?p.force:0
  const recoil=force*B(1.39,1.55,1.61,2.12)
  moveX=61*recoil;moveY=-11*recoil
  dx=13*recoil-6*guard;dy=9*guard-6*recoil
  lean=-5*guard+7*recoil-4*fire+2*shield
  rear=35*guard+3*shield+29*rake-13*fire-9*recoil;rx=-17*guard+27*shield;ry=12*fire-21*shield
  lead=55*guard+19*shield+14*rake-6*fire-12*recoil;lx=-94*guard-24*shield;ly=-31*guard+15*fire
  head=-6*guard+6*recoil-6*fire+4*shield;blink=P(1.5,.093)*force
  close=.14+.78*guard+.31*shield+.65*fire+.55*recoil
 }else{
  const breath=sin(2*a-.53),brace=pulse(2.65,.42)+.77*pulse(6.39,.46),lift=pulse(4.94,.42)
  dx=8*sin(a-.22)-5*brace;dy=-8*breath+7*brace-4*lift
  lean=1.11*sin(2*a-.72)-.86*brace
  rear=2.6*sin(2*a-1.21)+3.8*brace-3*lift
  lead=2.15*sin(2*a-1.32)+3.4*brace-4.4*lift+1.8*pulse(5.52,.23)
  head=1.6*sin(2*a-1.22)-3.2*brace+3.6*lift
  blink=1.42*Math.max(...[1.62,4.17,4.46,7.4].map(v=>pulse(v,.071)))
 }
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('cragclaw-advancing',!!travel)
 }
 function pivot(x,y,v){g.translate(x,y);g.rotate(v*rad);g.translate(-x,-y)}
 function part(k){const s=source[k];g.drawImage(s.img,s.x,s.y)}
 function oval(x,y,w,h,color,outline){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI)
  if(color){g.fillStyle=color;g.fill()}
  if(outline){g.lineWidth=6;g.strokeStyle=outline;g.stroke()}
 }
 g.clearRect(0,0,1100,1000)
 g.save();g.translate(170,106)
 if(call>0){
  glow(g,380,371,411,.8*call)
  g.save();g.translate(380,371);g.globalAlpha=.23*call
  for(let i=0;i<20;i++){
   g.rotate(PI/10);poly(g,[[0,0],[403+39*cos(12*i),-16],[403+39*cos(12*i),16]],'#ffdf72')
  }
  g.restore()
 }
 g.save();g.translate(moveX,moveY)
 for(const [k,foot,x,sign] of [['leg','foot',257,1],['back','heel',611,-1]]){
  g.save()
  const swing=step*sign*(tau<1.5?24:-18)
  pivot(x,524,swing);part(foot)
  if(idle)g.translate(0,.14*dy)
  pivot(x,622,idle?(sign===1?.39*dx+.19*dy:.28*dx-.22*dy):
   .25*dx-.65*swing+sign*(11*loss+5*slam-4*call))
  part(k);g.restore()
 }
 function hand(near){
  g.save()
  if(near){g.translate(lx,ly);pivot(idle?557:485,303,lead)}
  else{g.translate(rx,ry);pivot(239,406,rear)}
  part(near?'nearPalm':'farPalm')
  let j=0
  for(const [key,x,y,angle] of near?nearDigits:farDigits){
   const delay=.052*j+(near?0:.31)
   const curl=idle?.065*(1+sin(2*a-.73-j*.28))+.86*pulse(2.5+delay,.54)+.55*pulse(4.91+delay,.44)+.81*pulse(6.29+delay,.49):Math.min(1,close)
   g.save();g.translate(x,y);g.rotate(rad*angle*curl);g.scale(1,1-.066*curl)
   g.translate(-x,-y);part(key);g.restore();j++
  }
  g.restore()
 }
 g.translate(dx,dy);pivot(372,524,lean)
 hand(false);part('base')
 if(!idle)part('socket')
 g.save();pivot(305,335,head);part('face')
 if(blink>.01){
  const cv=[[169,282],[176,289],[187,290],[201,289],[213,283],[218,271],[218,248]].map(([x,y])=>{
   const v=282-.7*(x-169);return [x,v+Math.min(1,blink)*(y-v)]
  })
  poly(g,[[169,282],[216,246],[220,249],...cv.slice().reverse()],'#d8641e')
  line(g,cv,'#321008',4)
 }
 g.restore();hand(true);g.restore()
 if(hit&&force){
  glow(g,191,362,158,force*P(1.45,.11))
 }
 if(block>0){
  g.save();g.globalAlpha=block
  if(p.fire){
   glow(g,-28,523,138,block)
   for(let i=0;i<16;i++){
    const x=-113+i*11,h=block*(357+228*sin(PI*i/15)+54*sin(26*t+i))
    for(const [z,c] of [[1,'#ff3d0dda'],[.74,'#ff9114'],[.4,'#fff98e']]){
     g.fillStyle=c;g.beginPath();g.moveTo(x-24*z,748)
     g.quadraticCurveTo(x+21,748-h*z*.48,x+21*sin(i+32*t),748-h*z)
     g.lineTo(x+21*z,748);g.fill()
    }
   }
  }else if(p.shield){
   oval(380,396,488*block,448*block,'#5ad4ff29','#85dfff')
   for(let i=0;i<6;i++){
    const a=i*PI/3+t
    g.beginPath();g.ellipse(380,396,497*block,457*block,0,a,a+.42)
    g.strokeStyle='#ecffff';g.stroke()
   }
   if(block>.9)for(let j=-2;j<=2;j++)poly(g,Array.from({length:6},(_,k)=>[-62+17*Math.abs(j)+46*cos(k*PI/3),396+j*80+46*sin(k*PI/3)]),'#93eaff6a')
  }else{
   for(let j=0;j<3;j++){
    g.beginPath();g.ellipse(54,362,62+j*19,154+j*21,0,PI-1.3*block,PI+1.3*block)
    g.lineWidth=8-j*2;g.strokeStyle='#ffda77';g.stroke()
   }
  }
  g.restore()
 }
 if(result){
  if(win)for(let j=0;j<46;j++){
   const f=(u-1.69-.056*j)/1.64
   if(f>0&&f<1)star(g,380+(j%2?1:-1)*(251+232*sin(j*15)**2+36*sin(j+f*4)),700-646*f,19*sin(PI*f))
  }
  const f=(u-(win?1.46:2.87))/(win?.88:.68)
  if(f>0&&f<1)for(const x of [82,504]){
   g.save();g.globalAlpha=1-f
   if(win){oval(x,709,238*f**.57,43*f**.57,null,'#ffdb83');glow(g,x,710,110,1-f)}
   for(let j=0;j<25;j++){
    const v=x+f*(win?227:127)*sin(j*46),y=708-4*f*(1-f)*(.22+.78*sin(j*13)**2)*(win?184:56)
    poly(g,[[v-10,y],[v,y-15],[v+10,y+4],[v-5,y+8]],'#dc9850')
   }
   g.restore()
  }
 }
 g.restore()
}
// The following impact beats are visual only. Battle resolution remains in script.js.
const beats=[[1.24],[1.34],[1.53],[1.24],[1.12,1.46],[.97,1.3,1.66],[1.45]]
if(window.scanbornMoves)window.scanbornMoves.cragclaw=function(g,title,t,X,Y){
 const n=moveIndex(title)
 if(n===undefined)return false
 const d=t*3,q=(l,r)=>wave(d,l,r),L=Math.abs(X)
 g.save();g.scale(X<0?-1:1,1)
 const stone=(x,y,r)=>{
  poly(g,[[x-r,y],[x-.4*r,y-r],[x+r,y-.4*r],[x+.6*r,y+r],[x-.7*r,y+.6*r]],'#81412b')
  poly(g,[[x-r,y],[x-.4*r,y-r],[x+r,y-.4*r],[x,y+.2*r]],'#ffc36c')
 }
 if(n===2)for(let k=0;k<3;k++){
  const f=(d-1.02-.116*k)/.55
  if(f<=0||f>=1)continue
  const x=(L-17)*(1-f),y=Y*(1-f)+54
  glow(g,x,y,45,.67)
  for(let j=0;j<3;j++){
   const h=(21-j*4)*(1.2+.84*f)*Math.sqrt(sin(PI*f))
   g.beginPath();g.ellipse(x,y-h,h*.54,h,0,1.4,5)
   g.lineWidth=3;g.strokeStyle=['#ff7820','#ffce42','#fff9ce'][j];g.stroke()
  }
  for(let j=0;j<6;j++)stone(x+4*j,y-9-14*sin(20*f+27*j)**2,3)
 }
 for(const [j,when] of beats[n].entries()){
  const age=d-when
  if(n===0||n===4||n===5){
   const f=(age+.135)/.448
   if(f>0&&f<1)for(let k=-1;k<=1;k++){
    const v=(j%2===0&&n!==0?1:-1)*49,h=sm(f*1.9)
    const x=43+7*k,y=v+8*k
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-48*h,y-h*(v+35),x-96*h,y-h*(2*v+70*(1-h)))
    g.lineWidth=7*sin(PI*f);g.strokeStyle='#ff932e';g.stroke()
    g.lineWidth=3*sin(PI*f);g.strokeStyle='#fffdda';g.stroke()
   }
  }
  if(age>-.03&&age<.36){
   const f=(age+.03)/.39
   glow(g,7,5,67,1-f)
   for(let k=0;k<23;k++){
    const a=k*2.4,r=7+f*(46+29*sin(k*12)**2)
    line(g,[[5+r*cos(a),r*sin(a)],[5+(r+18)*cos(a),(r+18)*sin(a)]],'#ffe094',3*(1-f))
   }
   star(g,5,0,49*bell(age-.052,.084))
  }
 }
 const h=beats[n][0],f=q(h-.135,h+.06)-q(h+.25,h+.74)
 if(f>0&&n!==0&&n!==5){
  for(let j=0;j<10;j++){
   const a=PI*j/5
   const pts=Array.from({length:8},(_,k)=>[11*k*f*cos(a)+4*sin(k*j),(n===4?6:54)+(n===4?9:3)*k*f*sin(a)+3*cos(k*12+j)])
   line(g,pts,'#462019',5*f);line(g,pts,'#ffd780',2*f)
  }
  if(n===1)for(let j=0;j<3;j++){
   g.beginPath();g.ellipse(0,51,(98-j*14)*f,(18-j*3)*f,0,0,PI*2)
   g.lineWidth=2;g.strokeStyle='#ffcc64';g.stroke()
  }
  if(n===3)for(let k=0;k<9;k++){
   const x=k*14-54,H=(25+40*sin(k*37)**2)*f
   poly(g,[[x-9,56],[x-7,56-H*.6],[x+4,56-H],[x+11,56-H*.66],[x+7,56]],'#8e452d')
   poly(g,[[x-9,56],[x-7,56-H*.6],[x+4,56-H]],'#ffc55c')
  }
  if(n===6)for(let j=0;j<4;j++){
   const v=q(1.18+.063*j,1.41+.063*j)-q(1.83,2.28)
   if(v<=0)continue
   const pts=Array.from({length:25},(_,k)=>[-68+j*29+1.84*k+4*sin(9*k+j),-71+5.5*k])
   for(const [w,c] of [[12,'#38141b'],[8,'#d6551c'],[5,'#ffb12c'],[2,'#fffabd']])line(g,pts,w*v,c)
   stone(29*j-25,56-v*28,8*v)
  }
  for(let j=0;j<21;j++)stone(72*sin(19*j)*Math.sqrt(1-f),53-66*f*sin(j*41)**2,4*f)
 }
 g.restore();return true
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.cragclaw-advancing{z-index:8}'
document.head.append(style)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const players=new Map()
const sides=['player','enemy'].map(s=>document.getElementById(s+'BattleMonster'))
let raf=0
function wake(){
 if(!raf&&!document.hidden&&!reduce.matches&&[...players.values()].some(p=>p.visible))raf=requestAnimationFrame(frame)
}
const viewport=new IntersectionObserver(entries=>{
 for(const e of entries){
   const p=players.get(e.target.parentElement)
   if(p?.art===e.target)p.visible=e.isIntersecting
 }
 wake()
})
function detach(p){
 p.side.closest('.battle-monster')?.classList.remove('cragclaw-advancing')
 viewport.unobserve(p.art);p.img.style.visibility='';p.canvas.remove();players.delete(p.side)
}
function frame(now){
 raf=0
 if(reduce.matches){for(const p of players.values())detach(p);return}
 if(document.hidden)return
 for(const p of players.values()){
   if(!p.visible||now-p.last<((now-p.start<750||now-p.attack<800||now-p.guard<900||now-p.hit<620||(now>=p.result&&now-p.result<3600))?32:49)||!p.img.naturalWidth)continue
   try{
     if(!source){
       if(p.img.naturalWidth!==768||p.img.naturalHeight!==768)throw Error('Unexpected artwork dimensions')
       setup(p.img)
     }
     draw(p,now);p.last=now
     if(!p.called&&now-p.result>=80){
       p.called=true;if(now-p.result<950)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Cragclaw static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Cragclaw"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=1100;canvas.height=1000;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:auto;max-width:none;height:135%;left:50%;top:50%'
 canvas.style.setProperty('transform','translate(-50%,-50%)'+(side===sides[0]?' scaleX(-1)':''),'important')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const now=performance.now()
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0,force:1,fire:0}
 if(old&&!old.done&&now-old.attack<800){
   p.width=old.width;p.gap=old.gap;p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Cragclaw animation unavailable',e)}}
// Schedule the stamps and chimes against the same clock as the result pose.
const sound=document.getElementById('soundToggle')
const audible=()=>sound?.getAttribute('aria-pressed')==='true'
let audio
const notes=new Set()
document.addEventListener('click',safe(()=>{
 if(!audible()){for(const o of notes)o.stop();return}
 if(!players.size||audio?.state==='running')return
 const Audio=window.AudioContext||window.webkitAudioContext
 if(Audio){audio??=new Audio();audio.resume().catch(()=>{})}
}))
const call=safe(p=>{
 if(!audible()||audio?.state!=='running'||document.hidden||!p.visible)return
 const notesAt=p.win?[[1.46,55],...[392,494,587,784,988,1175,1568].map((hz,i)=>[2.1+i*.154,hz])]:
 [[2.88,55],...[392,330,294,247,196].map((hz,i)=>[.53+i*.69,hz])]
 for(const [when,hz] of notesAt){
  const delay=when/1.65-(performance.now()-p.result)/1000
  if(delay<-.06)continue
  const start=audio.currentTime+Math.max(0,delay)
  const gain=audio.createGain(),osc=audio.createOscillator(),stamp=hz===55
  notes.add(osc);osc.frequency.setValueAtTime(stamp?154:hz,start)
  if(stamp)osc.frequency.exponentialRampToValueAtTime(58,start+.09)
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(stamp?.11:.029,start+.008)
  gain.gain.exponentialRampToValueAtTime(.0001,start+(stamp?.24:.87))
  osc.connect(gain);gain.connect(audio.destination)
  osc.onended=()=>{osc.disconnect();gain.disconnect();notes.delete(osc)}
  osc.start(start);osc.stop(start+.89)
 }
})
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
   p.fire=/firewall/i.test(title)?1:0

 }else{
   p.attack=performance.now()
   const a=p.art.getBoundingClientRect(),b=target.querySelector('.battle-artwork')?.getBoundingClientRect()
   const width=p.canvas.offsetWidth
   if(b&&width){
    const gap=b.left+b.width/2-a.left-a.width/2
    p.width=width;p.gap=Math.sign(gap)*Math.max(0,Math.abs(gap)-width*.44)
   }
   p.move=moveIndex(title)??0
 }
})
listen(window.scanbornReactions,'hit',(target,bar,side,delay)=>{
 const p=mount(target)
 if(!p||p.done)return
 p.hit=performance.now()+(delay||0)
 p.protectedHit=!!p.pending
 p.force=p.protectedHit?(p.shield?.068:.25):1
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
