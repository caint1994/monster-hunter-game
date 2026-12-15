// Frosttitan: one shared texture, independent poses for the two arena slots.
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


 const body=layers.body=surface()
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

 function plug(g,x,y,w,h,c){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI)
  g.fillStyle=c;g.fill()
 }

 function patch(g,pts){
  g.save();poly(g,pts);g.clip();g.globalCompositeOperation='source-over';g.drawImage(img,0,0);g.restore()
 }
 function paint(g,pts,c,mode='source-over'){
  g.save();g.globalCompositeOperation=mode;poly(g,pts,c);g.restore()
 }
 cut('body','head',[[0,65],[202,87],[195,121],[223,117],[198,152],[187,173],[214,184],[191,186],[220,211],[202,208],[219,239],[194,229],[207,253],[185,246],[199,280],[174,267],[210,327],[160,299],[129,290],[108,320],[61,264],[0,253]])
 cut('head','jaw',[[77,258],[93,271],[115,263],[130,239],[149,247],[169,276],[162,293],[125,290],[102,323],[72,305]])
 paint(body,[[300,0],[768,0],[768,336],[594,356],[543,361],[534,332],[520,335],[510,326],[485,331],[454,348],[436,363],[409,375],[378,413],[346,394],[354,353],[326,347],[320,306],[311,287],[313,251],[343,220],[344,191],[388,149],[420,135],[434,116],[401,117],[383,114],[395,96]],'black','destination-out')
 paint(body,[[0,296],[103,263],[148,314],[138,343],[153,332],[140,387],[168,364],[145,416],[117,428],[102,459],[91,449],[66,474],[21,457]],'black','destination-out')
 paint(body,[[355,373],[552,328],[539,365],[548,391],[540,385],[559,436],[579,456],[567,520],[554,511],[566,555],[550,544],[563,585],[518,670],[553,768],[267,768],[295,676],[348,632],[360,615],[351,637],[374,596],[373,573],[362,580],[367,550],[358,569],[370,548],[366,516],[391,472],[360,454]],'black','destination-out')
 cut('body','left',[[0,401],[151,386],[158,422],[174,440],[188,421],[226,474],[247,477],[227,508],[189,597],[167,695],[0,708]])
 cut('body','back',[[163,602],[241,503],[262,488],[283,505],[278,486],[340,549],[340,529],[376,553],[380,614],[326,694],[147,694]])
 cut('body','rear',[[526,333],[768,322],[768,723],[549,720],[535,544],[541,501],[550,459],[528,413]])
 layers.core=surface()
 paint(layers.core,[[113,257],[174,172],[341,162],[426,228],[278,342],[294,386],[189,327],[169,359]],'#eae9ec','destination-over')
 paint(layers.core,[[102,310],[179,152],[408,196],[556,374],[492,480],[339,442],[377,488],[273,437],[219,451]],'#a9b7d7','destination-over')
 paint(layers.core,[[95,312],[180,187],[408,207],[538,325],[583,472],[551,527],[489,500],[383,563],[287,475],[204,463]],'#7586aa','destination-over')
 paint(layers.core,[[92,314],[147,216],[322,169],[452,190],[557,331],[599,464],[553,533],[486,507],[375,574],[292,496],[223,480],[170,395]],'#1c2239','destination-over')
 paint(layers.core,[[366,326],[516,315],[566,373],[580,463],[546,442],[540,485],[501,459],[481,493],[445,470],[393,518]],'#a0b3d5','destination-over')
 paint(layers.core,[[315,299],[471,267],[536,337],[563,462],[535,497],[519,480],[496,523],[463,493],[433,524],[367,566],[348,481]],'#7c90ba','destination-over')
 paint(layers.core,[[366,319],[455,256],[524,297],[553,378],[524,362],[552,426],[501,391],[507,439],[467,409],[441,460],[399,424],[388,479],[365,432]],'#a5b4d4')
 paint(layers.core,[[494,372],[515,399],[501,384],[511,420],[491,399],[438,439],[470,381]],'#d4d8e6')
 paint(layers.core,[[376,437],[456,471],[444,444],[495,466],[468,445],[515,462],[528,443],[556,470],[551,486],[504,463],[473,484],[452,473],[412,504]],'#8c9fc5')
 plug(layers.body,204,244,63,74,"#f8f3ea")
 plug(layers.head,136,227,17,21,"#391826")
 layers.throat=surface()
 paint(layers.throat,[[97,269],[107,253],[126,245],[137,264],[116,280]],'#be5963','destination-over')
 paint(layers.throat,[[72,226],[127,219],[147,254],[108,289],[89,275]],'#3c1321','destination-over')
 plug(layers.left,168,434,56,58,"#8995b5")
 plug(layers.back,299,518,48,42,"#7483a7")
 plug(layers.rear,561,443,79,83,"#b3bcd9")
 paint(layers.rear,[[485,360],[588,378],[597,402],[627,493],[594,473],[608,516],[557,477],[565,520],[536,500],[542,548],[508,519],[491,484]],'#a0b1d2','destination-over')
 paint(layers.rear,[[482,377],[562,342],[574,389],[586,517],[615,570],[575,584],[558,565],[540,579],[523,543],[497,534],[470,461]],'#8193bd','destination-over')
 paint(layers.back,[[254,504],[335,480],[361,516],[306,641],[280,639],[241,584]],'#7482aa','destination-over')
 paint(layers.core,[[424,380],[520,294],[563,381],[600,456],[549,549],[486,523],[408,565]],'black','destination-out')
 layers.flank=surface()
 paint(layers.flank,[[408,352],[464,300],[529,324],[543,375],[520,354],[535,398],[507,378],[504,418],[469,395],[462,432],[413,407]],'#d3d9eb','destination-over')
 paint(layers.flank,[[392,339],[477,307],[525,306],[557,396],[528,374],[548,417],[515,404],[528,463],[491,432],[480,475],[422,455],[374,490]],'#a7b9d7','destination-over')
 paint(layers.flank,[[380,351],[486,274],[526,316],[548,369],[555,418],[547,406],[567,463],[545,453],[548,497],[532,489],[521,522],[485,492],[485,522],[455,502],[420,523],[366,482]],'#8598bb','destination-over')
 paint(layers.flank,[[361,368],[461,260],[531,318],[557,385],[562,430],[554,419],[573,475],[551,461],[551,506],[536,495],[523,528],[491,501],[488,529],[453,507],[424,529],[368,493]],'#354569','destination-over')
 layers.plate=surface();patch(layers.plate,[[295,0],[768,0],[768,348],[595,350],[559,363],[546,358],[545,381],[529,367],[507,349],[484,346],[464,364],[434,374],[412,383],[380,415],[357,406],[341,397],[342,362],[318,350],[304,308],[304,253],[329,207],[334,168]])
 layers.farPlate=surface();patch(layers.farPlate,[[0,276],[80,273],[98,309],[126,324],[143,353],[145,390],[133,430],[116,454],[107,474],[22,475]])
 layers.right=surface();patch(layers.right,[[362,415],[409,398],[473,361],[520,362],[536,387],[538,399],[546,420],[547,434],[566,412],[564,479],[574,520],[558,509],[568,554],[552,543],[537,581],[568,686],[562,768],[271,768],[282,659],[339,645],[367,612],[350,636],[372,594],[367,573],[361,579],[368,552],[359,565],[370,547],[364,517],[392,472],[360,455]])
 paint(layers.right,[[354,387],[383,345],[425,330],[482,319],[525,346],[541,392],[543,433],[511,450],[426,482],[375,450]],'#f7f3ed','destination-over')
 paint(layers.right,[[347,374],[391,303],[487,292],[533,333],[542,395],[534,421],[504,456],[436,481],[377,454]],'#a6b2d1','destination-over')
 patch(layers.right,[[370,423],[406,403],[437,394],[463,403],[492,372],[518,399],[535,422],[519,438],[486,437],[442,455],[406,478],[397,470],[370,445]])
 patch(layers.plate,[[352,388],[410,355],[510,319],[546,333],[545,389],[520,368],[537,406],[509,374],[518,386],[491,356],[464,402],[423,387],[404,408],[386,423],[358,408]])
 patch(layers.plate,[[538,352],[563,363],[594,349],[679,359],[707,453],[666,430],[682,455],[634,427],[615,475],[602,448],[588,464],[580,440],[574,405],[549,398]])
 paint(layers.body,[[68,257],[104,302],[135,303],[119,313],[97,318],[66,277]],'black','destination-out')
 paint(layers.farPlate,[[68,257],[104,302],[135,303],[119,313],[97,318],[66,277]],'black','destination-out')
 paint(layers.farPlate,[[74,331],[102,296],[130,329],[95,353]],'#a4c3e5','destination-over')
 paint(layers.farPlate,[[68,303],[88,277],[76,305]],'#e6f9ff','destination-over')
 paint(layers.farPlate,[[58,310],[89,275],[112,317],[91,346]],'#a4eaff','destination-over')
 paint(layers.farPlate,[[58,305],[91,270],[143,330],[93,352]],'#152439','destination-over')
 // Keep the connected layer at each joint. Remove stray pixels from neighbouring layers.
 const queue=new Int32Array(768*768)
 const seeds={"flank":[460,404],"head":[152,203],"jaw":[137,268],"throat":[110,250],"body":[230,241],"core":[286,317],"left":[128,531],"right":[449,388],"plate":[452,236],"farPlate":[90,362],"back":[294,541],"rear":[574,465]}
 const parts={}
 for(const [key,part] of Object.entries(layers)){
  const data=part.getImageData(0,0,768,768),pixels=data.data
  const [cx,cy]=seeds[key],seen=new Uint8Array(queue.length)
  let end=1
  queue[0]=cy*768+cx;seen[queue[0]]=1
  const neighbours=[-769,-768,-767,-1,1,767,768,769]
  for(let i=0;i<end;i++){
   const a=queue[i]
   for(let j=0;j<8;j++){
    const b=a+neighbours[j]
    if(!seen[b]&&pixels[b*4+3]>10){queue[end++]=b;seen[b]=1}
   }
  }
  if(end<300)throw Error('Missing Frosttitan layer '+key)
  for(let i=0;i<seen.length;i++)if(!seen[i])pixels[i*4+3]=0
  part.putImageData(data,0,0)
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
 f.addColorStop(0,'rgba(213,255,255,'+Math.min(1,opacity)+')')
 f.addColorStop(.44,'rgba(59,212,255,'+.42*opacity+')')
 f.addColorStop(1,'rgba(255,190,45,0)')
 g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
}
function star(g,x,y,r){
 g.beginPath()
 for(let j=0;j<8;j++){
  const a=j*PI/4,k=r*(j%2?.24:1)
  g.lineTo(x+k*cos(a),y+k*sin(a))
 }
 g.fillStyle='#ebffff';g.fill()
}


const titles=["glacier crush","surge slam","frozen tempest","rift breaker","permafrost crush","glacial rampart","polar citadel"]
const impacts=[1.36,1.52,1.48,1.29,1.58,1.49,1.69]
const anchors=[[158,414,81,651],[458,366,399,721],[302,522,251,643],[568,436,696,653]]
function moveIndex(title){
 const i=titles.findIndex(k=>String(title).toLowerCase().includes(k))
 return i<0?undefined:i
}
// Match each main strike to the battle hit cue at 340 ms.
function clock(s,n){
 const h=impacts[n]
 return s<.34?s*h/.34:h+(s-.34)*(3-h)/.44
}
function draw(p,now){
 const g=p.ctx,n=p.move,age=(now-p.attack)/1000,hurt=(now-p.hit)/1000,guard=(now-p.guard)/1000
 const result=now>=p.result,win=result&&p.win,lost=result&&!win
 const hitNow=!result&&hurt>=0&&hurt<.63&&p.hit>p.attack
 const attack=!result&&!hitNow&&age>=0&&age<.78&&p.attack>p.guard
 const block=!result&&!attack&&!hitNow&&guard>=0&&guard<.88&&p.guard>p.attack
 const defending=hitNow||block
 const t=result?Math.min(6,(now-p.result)*.00165):attack?clock(age,n):defending?hitNow?1.4+hurt*2.54:guard*3.4:((now-p.start)/1000)%8
 const q=(l,r)=>wave(t,l,r),B=(l,r,u,v)=>q(l,r)-q(u,v),P=(c,w)=>bell(t-c,w)
 const a=t*PI/4,breath=.5-.5*cos(2*a)
 let dx=4*sin(a),dy=-8*breath,pitch=.8*breath-.68*sin(a)
 let tilt=1.13*sin(a)+3*P(5.36,.51)-3*P(3.28,.61),bite=5*breath+4*P(3.8,.31)
 let blink=Math.max(P(1.73,.079),P(5.93,.082)),shine=0,travel=0,protect=0
 let angles=[0,0,0,0],heights=[0,0,0,0]
 if(attack){
  const h=impacts[n],rush=B(.56,h-.02,h+.17,2.59),load=B(.16,.61,.69,h-.08),strike=B(h-.33,h,h+.09,h+.58)
  travel=((p.gap||0)+Math.sign(p.gap||0)*(p.width||0)*.15)*rush*[.96,.79,.07,.88,1,.09,.16][n]
  dx+=21*load-36*strike;dy+=18*load;pitch+=3*load-4*strike
  tilt+=5*load-6*strike;blink=.9*P(h+.06,.059);shine=B(.37,h-.22,h+.18,h+.8)
  if([0,1,3,4].includes(n)){
   const run=B(.52,.76,h-.33,h-.07)+B(h+.22,h+.46,2.32,2.59),phase=(t-.55)*PI*3.4
   for(let j=0;j<4;j++){
    const r=phase+[0,PI,PI+.52,.52][j]
    angles[j]=run*cos(r)*[7,6,8,7][j];heights[j]=-31*run*Math.max(0,sin(r))
   }
   dy-=10*run*sin(phase)**2
  }
  if(n===0){angles[1]+=69*B(.5,1.01,1.09,1.45)+26*strike;angles[0]+=18*strike;dy+=23*strike}
  if(n===1){
   const leap=B(.51,.98,1.13,1.54)
   dy+=42*strike-82*leap;angles[0]+=23*leap;angles[1]+=34*leap;pitch+=5*leap;tilt-=10*strike
  }
  if(n===2){const cry=B(.66,1.13,1.65,2.21);tilt+=21*cry;bite=-13*cry;pitch+=3*cry;angles[0]+=15*cry}
  if(n===3){pitch-=4*strike;tilt-=12*strike;angles[1]+=43*strike;angles[0]+=9*strike;dx-=28*strike}
  if(n===4){
   const up=B(.38,1.03,1.25,1.61)
   angles[1]+=83*up+16*strike;angles[0]+=24*up;dy+=42*strike-31*up;pitch+=4*up;tilt-=11*strike
  }
  if(n===5){angles[0]+=40*B(.51,1.06,1.16,1.51);dy+=24*strike}
  if(n===6){
   const rise=B(.51,1.21,1.41,1.72)
   tilt+=17*rise-11*strike;pitch+=6*rise;dy+=34*strike-46*rise
   angles[0]+=22*rise;angles[1]+=46*rise;bite-=10*rise
  }
 }else if(defending){
  const hold=B(.3,.92,1.89,2.53),r=hitNow?B(1.4,1.51,1.58,2.14)*p.force:0
  dx+=39*r;pitch+=6*r;tilt+=10*r-5*P(2.06,.18);bite+=16*r;blink=P(1.51,.1)
  if(block||p.protectedHit){
   if(p.fire){angles[0]=29*P(.66,.19);dy+=21*P(.96,.16);tilt-=10*P(.93,.18)}
   else if(p.shield){shine=hold;tilt-=5*hold}
   else{protect=hold;dy+=32*hold;dx-=17*hold;pitch-=5*hold;tilt-=13*hold;angles[1]+=52*hold}
  }
 }else if(win){
  const proud=B(1.65,2.38,3.81,4.89)+.39*q(4.1,5.1)
  angles[1]=58*B(.47,1.12,1.27,1.62);dy+=29*P(1.62,.12)-22*proud;pitch+=4*proud
  tilt+=19*proud-9*P(1.63,.2);bite-=14*proud;shine=B(1.57,2.31,3.82,5.1);blink=P(1.67,.09)
 }else if(lost){
  const fall=.51*q(.38,1.16)-.22*P(1.58,.29)+.63*q(1.82,3.29)+.05*P(3.36,.12)
  dy=68*fall;dx-=12*fall;pitch=-6*fall;tilt-=31*fall;blink=Math.max(blink,q(1.57,2.33));bite=46*fall
  angles=[24,35,21,-12].map(v=>v*fall)
 }
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('frosttitan-advancing',!!travel)
 }
 function part(k){const s=source[k];g.drawImage(s.img,s.x,s.y)}
 function pivot(x,y,a,dx=0,dy=0){g.translate(x+dx,y+dy);g.rotate(a);g.translate(-x,-y)}
 const ang=pitch*rad
 function torso(){pivot(370,404,ang,dx,dy)}
 function glint(x,y,k){
  const f=shine*.66+.65*Math.max(0,cos(t*PI*1.5-1.75*k))**24
  if(f>.01){glow(g,x,y,64,.64*f);star(g,x,y,22*f)}
 }
 function limb(j,name){
  const [X,Y,x,y]=anchors[j]
  const u=370+dx+(X-370)*cos(ang)-(Y-404)*sin(ang),v=404+dy+(X-370)*sin(ang)+(Y-404)*cos(ang)
  const turn=(Math.atan2(y-v,x-u)-Math.atan2(y-Y,x-X))/rad
  const r=(angles[j]+Math.max(-10,Math.min(10,turn))*Math.max(0,1-Math.abs(angles[j])/20))*rad
  const limit=[28,38,21,29][j],off=y+heights[j]-v-(x-X)*sin(r)-(y-Y)*cos(r)
  g.save();pivot(X,Y,r,u-X,v-Y+Math.max(-limit,Math.min(limit,off)));part(name)
  if(j===1)glint(489,514,4)
  g.restore()
 }
 g.clearRect(0,0,1100,1000);g.save();g.translate(166,116)
 if(win)for(let j=-3;j<=3;j++){
  const u=B(1.64+.07*Math.abs(j),2.5+.07*Math.abs(j),4.21,5.51)
  ice(g,384+89*j,735,(849-123*Math.abs(j))*u,90*u,j*.2)
 }
 if(attack&&n===6)for(let j=-3;j<=3;j++){
  const h=B(.68+.06*(j+3),1.16+.06*(j+3),2.1,2.75)
  ice(g,384+102*j,728,h*(849-118*Math.abs(j)),87*h,.15*j)
 }
 limb(2,'back');limb(3,'rear')
 g.save();torso();part('core');part('flank');g.restore()
 limb(0,'left')
 // Both rock plates and the original fur shadow stay locked to the torso.
 g.save();torso();part('body');part('farPlate');glint(260,454,2);g.restore()
 limb(1,'right')
 g.save();torso();part('plate');glint(530,55,0);glint(408,308,1);glint(562,280,3)
 pivot(172,249,tilt*rad);part('throat')
 g.save();pivot(131,248,bite*rad);part('jaw');g.restore();part('head')
 const f=Math.min(1,blink*1.4)
 if(f>.01){
  const lid=[[108,192,193],[115,187,194],[124,182,192],[132,181,187],[137,180,181]].map(([x,y,z])=>[x,y+(z-y)*f])
  poly(g,[[107,192],[134,178],[139,181],...lid.reverse()],'#d9e1f3');line(g,lid,'#243457',4)
 }
 if(!defending&&!attack)for(const start of win?[2.05,2.37,2.69,3.01]:lost?[3.51]:[1.2,5.12]){
  const r=(t-start)/(lost?1.71:win?.85:1.33)
  if(r<=0||r>=1)continue
  for(let j=0;j<23;j++){
   const R=(17+20*cos(j*12)**2)*sin(PI*r)**.75
   g.fillStyle='rgba(182,237,253,'+(.14*(1-r))+')'
   g.beginPath();g.ellipse(69-(130+57*cos(j*73))*r,219+r*(-55+36*sin(j*37)),R,.67*R,0,0,2*PI);g.fill()
  }
  if(win){g.beginPath();g.arc(68,221,224*r,PI*.73,PI*1.31);g.strokeStyle='rgba(198,249,255,'+(1-r)+')';g.lineWidth=8;g.stroke()}
 }
 g.restore()
 if(win){
  spray(g,310,743,(t-1.62)/.84,375)
  for(let j=0;j<48;j++){
   const u=(t-1.69-j*.055)/1.45
   if(u>0&&u<1)star(g,384+495*sin(j*55)+u*48,700-681*u,16*sin(PI*u))
  }
 }
 if(lost){spray(g,145,731,(t-1.13)/.53,152);spray(g,249,747,(t-3.28)/.78,204)}
 if(defending&&(block||p.protectedHit)){
  const power=B(.29,.89,2.01,2.59)
  if(p.fire&&power>0){
   glow(g,18,486,186,.65*power)
   for(let j=0;j<16;j++){
    const x=-56+9*j,h=power*(366+151*sin(j*PI/15)+78*sin(j*9+t*17))
    for(const [k,color] of [[1,'#ef531e'],[.74,'#ff9b1c'],[.43,'#fff3ac']]){
     const v=h*k
     g.fillStyle=color;g.beginPath();g.moveTo(x-18,761)
     g.quadraticCurveTo(x+22,761-v*.43,x+24*sin(j+13*t),761-v)
     g.quadraticCurveTo(x+26,761-v*.45,x+18,761);g.fill()
    }
   }
  }else if(p.shield&&power>0){
   const r=457*power
   g.save();g.globalAlpha=power
   g.beginPath();g.arc(384,396,r,0,2*PI)
   g.fillStyle='rgba(70,187,255,.12)';g.strokeStyle='#75e6ff';g.lineWidth=8;g.fill();g.stroke()
   for(let j=-2;j<=2;j++){
    const x=410-r+22*Math.abs(j),y=383+82*j
    poly(g,Array.from({length:6},(_,k)=>[x+46*cos(k*PI/3),y+46*sin(k*PI/3)]),'rgba(147,240,255,.28)')
    g.lineWidth=4;g.strokeStyle='#c6fcff';g.stroke()
   }
   g.restore()
  }
 }
 if(protect){
  g.beginPath();g.ellipse(258,481,207,227,0,PI-protect,PI+protect)
  g.strokeStyle='#ffce76';g.lineWidth=9*protect;g.stroke()
 }
 g.restore()
}
function ice(g,x,y,h,w,a=0){
 if(h<.2)return
 g.save();g.translate(x,y);g.rotate(a)
 const tip=[0,-h],l=[-w,-.4*h],r=[w,-.48*h],mid=[-.16*w,-.33*h]
 poly(g,[tip,l,[-w*.65,0],[w*.84,0],r],'#0c689f')
 poly(g,[tip,l,mid],'#eaffff');poly(g,[tip,mid,r],'#7eeeff')
 poly(g,[l,[-w*.65,0],mid],'#68beff');poly(g,[r,[w*.84,0],mid],'#00abc9')
 g.restore()
}
function spray(g,x,y,f,r){
 if(f<=0||f>=1)return
 for(let j=0;j<26;j++)ice(g,x+f*r*sin(76*j),y-3*f*(1-f)*r*sin(j*31)**2,6*sin(f*PI)*r/70,3*r/70,j+f*7)
}
// Draw in target coordinates with the source on the right.
if(window.scanbornMoves)window.scanbornMoves.frosttitan=function(g,title,progress,X,Y){
 const n=moveIndex(title)
 if(n===undefined)return false
 const t=clock(.78*progress,n),hit=impacts[n],z=t-hit,L=Math.abs(X)
 const q=(l,r)=>wave(t,l,r),B=(a,b,c,d)=>q(a,b)-q(c,d),power=B(hit-.08,hit+.093,hit+.35,hit+.81)
 g.save();g.scale(X<0?-1:1,1)
 if(n===1&&z>0&&z<.7){
  const a=(z/.7)**.55
  for(let k=0;k<3;k++){
   g.beginPath();g.ellipse(8,48,(87-11*k)*a,16*a,0,0,PI*2)
   g.strokeStyle='rgba(168,248,255,'+(1-a)+')';g.lineWidth=3;g.stroke()
  }
  for(let k=0;k<9;k++)ice(g,-50+14*k,52+6*sin(k*3),power*(21+16*sin(k)**2),7*power,.12*(k-4))
 }
 if(n===3&&power)for(let j=0;j<8;j++){
  const pts=Array.from({length:10},(_,k)=>[power*6*k*cos(j*.785)+2*sin(k*16),power*6*k*sin(j*.785)+3*sin(k*72+j)])
  line(g,pts,'#186dbe',4*power);line(g,pts,'#c9ffff',1.5*power)
 }
 if(n===0){
  const v=B(.99,1.24,1.41,1.63)
  for(let j=0;j<3&&v>0;j++){
   const arc=Array.from({length:27},(_,i)=>[61+65*cos(3.98-i*.074*v),-4+61*sin(3.98-i*.074*v)+j*7])
   line(g,arc,'#319dd9',6*v);line(g,arc,'#dfffff',3*v)
  }
  for(const j of [-1,1])ice(g,j*61,54,95*power,16*power,-j*.48)
 }
 if(n===2||n===5){
  const storm=n===2
  for(let j=0;j<(storm?36:6);j++){
   const a=storm?(t-.78-.026*j)/.51:(t-1.06-j*.035)/.37
   if(a<=0||a>=1)continue
   const y=storm?(Y-23)*(1-a)+sin(j*63)*a*41:Y*(1-a)+21*sin(j*5)-19*sin(a*PI)
   ice(g,(L-48)*(1-a),y,25*sin(a*PI),4*sin(a*PI),storm?-1.83+.27*sin(j*63):-PI/2)
  }
  if(storm)for(let j=0;j<9;j++){
   const a=(t-1.04-.091*j)/.7
   if(a<=0||a>=1)continue
   const pts=Array.from({length:27},(_,k)=>[(43+21*a)*cos(k*.16+9*t+j),54-137*a+14*sin(k*.16+9*t+j)-k*.67])
   line(g,pts,'rgba(178,245,255,'+.88*sin(PI*a)+')',4*sin(PI*a))
  }
  else for(let j=0;j<7;j++){
   const h=B(.69+.048*j,1.1+.038*j,1.98+.038*j,2.49)
   ice(g,L-78+j*19,Y+53+10*sin(PI*j/6),h*(43+40*cos(j*PI/6)**2),12*h,.17*(j-3))
  }
 }
 if(n===4){
  const a=B(.8,1.12,1.62,1.98)
  for(let j=-2;j<=2;j++)ice(g,-5+16*j,-97+98*q(1.23,1.62)-39*q(1.67,2),a*(39-10*Math.abs(j)),15*a,PI+.13*j)
  if(power)for(let j=0;j<11;j++){
   line(g,Array.from({length:12},(_,k)=>[(7*k+sin(k*37)*3)*cos(j*.57)*power,52+sin(j*.57)*k*2*power+3*sin(k*29)]),'#9cffff',2*power)
  }
 }
 if(n===6){
  const v=B(.98,1.69,1.93,2.47)
  glow(g,0,-6,74,.76*v)
  if(v)for(let j=0;j<6;j++){
   const a=t*1.6+j*PI/3,pt=(x,y)=>[v*(x*cos(a)-y*sin(a)),-6+v*(x*sin(a)+y*cos(a))]
   for(const [w,c] of [[4,'#009bd8'],[2,'#e4ffff']]){
    line(g,[pt(0,0),pt(51,0)],c,w*v)
    for(const b of [21,33])for(const s of [-1,1])line(g,[pt(b,0),pt(b+10,12*s)],c,w*v)
   }
   star(g,...pt(51,0),6*v)
  }
  for(let j=0;j<14;j++){
   const h=B(1.38+.026*j,1.53+.026*j,1.87+.026*j,2.51)
   ice(g,(L-55)*(1-j/13)-53*j/13,58+Y*(1-j/13),43*h,8*h,-.49)
  }
 }
 spray(g,0,52,(z+.06)/.82,77)
 const f=(z+.03)/.43
 if(f>0&&f<1){
  const y=[0,37,0,-8,-3,0,0][n]
  glow(g,0,y,57,1-f)
  for(let j=0;j<26;j++){
   const r=9+f*(36+44*sin(32*j)**2),a=j*2.4
   ice(g,r*cos(a),y+r*sin(a)+23*f*f,16*(1-f),3*(1-f),a+PI/2)
  }
  star(g,0,y,39*bell(z-.045,.076))
 }
 g.restore();return true
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.frosttitan-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('frosttitan-advancing')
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
   }catch(err){detach(p);console.warn('Frosttitan static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Frosttitan"]')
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
 if(old&&!old.done){
   for(const k of ["hit","guard","shield","pending","fire","protectedHit","force"])p[k]=old[k]
   p.width=old.width;p.gap=old.gap;p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Frosttitan animation unavailable',e)}}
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
function cue(p,hz,delay){
 if(!p.visible||!audible()||document.hidden||audio?.state!=='running')return
 const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay
 notes.add(osc);osc.frequency.setValueAtTime(hz,start)
 if(hz<200)osc.frequency.exponentialRampToValueAtTime(62,start+.08)
 gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(hz<200?.063:.017,start+.006)
 gain.gain.exponentialRampToValueAtTime(.0001,start+(hz<200?.13:.36))
 osc.connect(gain);gain.connect(audio.destination)
 osc.onended=()=>{osc.disconnect();gain.disconnect();notes.delete(osc)}
 osc.start(start);osc.stop(start+.38)
}
function strikeSound(p){
 const n=p.move
 if(n!==2&&n!==5)for(let i=0;i<(n===6?5:3);i++)cue(p,118,.30-i*.055)
 for(let i=0;i<5;i++)cue(p,1320*2**(((n+3*i)%13)/12),.34+i*.018)
}
function impactSound(p,delay){
 cue(p,132,delay/1000)
 if(p.protectedHit)for(let i=0;i<3;i++)cue(p,(p.shield?1280:910)*2**(i/6),delay/1000+i*.03)
}
const call=safe(p=>{
 if(!audible()||audio?.state!=='running'||document.hidden||!p.visible)return
 if(p.win){
  for(const [delay,scale,volume] of [[2.04,1,.11],[2.18,.987,.045],[2.34,.994,.024]]){
   const osc=audio.createOscillator(),gain=audio.createGain()
   const start=audio.currentTime+Math.max(0,delay/1.65-(performance.now()-p.result)/1000)
   notes.add(osc);osc.type='triangle';osc.frequency.setValueAtTime(84*scale,start)
   for(const [at,hz] of [[.24,95],[.62,105],[1.46,84],[1.82,71],[2.29,57]])osc.frequency.linearRampToValueAtTime(hz*scale,start+at/1.65)
   gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(volume,start+.57);gain.gain.linearRampToValueAtTime(0,start+1.39)
   osc.connect(gain);gain.connect(audio.destination)
   osc.onended=()=>{osc.disconnect();gain.disconnect();notes.delete(osc)}
   osc.start(start);osc.stop(start+1.4)
  }
 }
 const notesAt=p.win?[[1.62,55],...[440,659,880,1109,1318,1760].map((hz,i)=>[2.07+i*.166,hz])]:
 [[1.14,55],[3.29,55],...[440,330,247].map((hz,i)=>[1.16+i*.92,hz])]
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
   p.move=moveIndex(title)??0;strikeSound(p)
 }
})
listen(window.scanbornReactions,'hit',(target,bar,side,delay)=>{
 const p=mount(target)
 if(!p||p.done)return
 p.hit=performance.now()+(delay||0)
 p.protectedHit=!!p.pending
 p.force=p.protectedHit?(p.shield?.068:.25):1
 p.pending=false;impactSound(p,delay||0)
})
listen(window.scanbornReactions,'finish',(winner,loser)=>{
 for(const art of [winner,loser]){
   const p=mount(art?.parentElement)
   if(!p||p.art!==art)continue
   p.done=true;p.win=art===winner;p.result=performance.now()+650
 }
})
})()

