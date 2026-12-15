// Gravolith: one shared texture, independent poses for the two arena slots.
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
 function paint(g,pts,c,mode='source-over'){
  g.save();g.globalCompositeOperation=mode;poly(g,pts,c);g.restore()
 }
 const seeds={"support":[394,371],"belt":[425,573],"head":[366,229],"hand":[145,353],"arm":[230,335],"fist":[624,344],"rear":[545,282],"body":[413,457],"near":[221,551],"far":[585,543],"foot":[110,711],"heel":[658,686],"shin":[148,613],"calf":[603,615],"r0":[156,208],"r1":[267,105],"r2":[445,46],"r3":[602,102],"r4":[694,199],"r5":[730,318]}
 // Keep the connected layer at each joint. Remove stray pixels from neighbouring layers.
 const queue=new Int32Array(768*768)

 // Separate the six floating stones before cutting the joints.
 const original=body.getImageData(0,0,768,768)
 for(let j=0;j<6;j++){
  const key='r'+j,[x,y]=seeds[key],dst=layers[key]=surface()
  const layer=dst.createImageData(768,768)
  let end=1
  queue[0]=y*768+x
  for(let i=0;i<end;i++){
   const a=queue[i],b=a*4
   if(original.data[b+3]<=10)continue
   layer.data.set(original.data.subarray(b,b+4),b)
   original.data[b+3]=0
   for(const offset of [-769,-768,-767,-1,1,767,768,769]){
    if(original.data[(a+offset)*4+3]>10)queue[end++]=a+offset
   }
  }
  dst.putImageData(layer,0,0)
 }
 body.putImageData(original,0,0)
 const support=layers.support=surface()
 support.globalCompositeOperation='destination-over'
 function cap(g,x,y,w,h,c,inner){
  if(inner)plug(g,x,y,w-4,h-4,inner)
  plug(g,x,y,w,h,c)
 }
 cut('body','belt',[[199,405],[241,404],[253,417],[282,436],[325,443],[346,451],[395,471],[446,459],[487,471],[529,446],[553,398],[587,412],[617,494],[577,550],[542,521],[562,575],[527,604],[550,748],[268,745],[320,628],[274,599],[284,524],[261,541],[241,493],[200,459],[169,468],[181,444],[201,446]],false)
 cut('body','head',[[220,0],[600,0],[544,222],[451,211],[475,221],[462,242],[441,257],[473,269],[474,285],[449,318],[409,295],[368,295],[324,294],[272,299],[273,253],[249,216]])
 cut('body','hand',[[0,130],[152,205],[186,280],[210,315],[213,353],[207,387],[191,412],[170,447],[0,454]])
 cut('body','arm',[[122,201],[260,219],[282,242],[306,297],[300,368],[274,394],[238,398],[230,407],[217,402],[176,414],[102,326]])
 cut('body','fist',[[545,345],[573,323],[613,283],[658,250],[754,266],[755,459],[563,451],[563,381]])
 cut('body','rear',[[479,196],[566,174],[723,221],[751,436],[568,429],[542,367],[549,320],[524,287],[514,286],[510,259],[465,221]])
 cut('body','near',[[0,456],[176,458],[217,463],[250,495],[260,537],[286,525],[273,599],[310,620],[273,690],[237,768],[0,768]])
 cut('body','far',[[588,460],[768,443],[768,768],[528,768],[525,600],[559,575],[541,522],[576,547]])
 cut('near','foot',[[0,696],[68,664],[100,655],[134,662],[166,682],[216,768],[0,768]])
 cut('far','heel',[[525,669],[587,683],[619,675],[640,656],[665,645],[732,672],[768,768],[528,768]])
 cut('near','shin',[[0,625],[75,592],[108,618],[142,595],[173,589],[210,598],[232,625],[224,768],[0,768]])
 cut('far','calf',[[535,592],[613,595],[645,619],[680,601],[730,768],[519,768]])
 cap(layers.near,231,553,85,69,"#3b194d")
 cap(layers.far,585,543,73,70,"#431d58")
 cap(layers.shin,148,610,64,55,"#502561")
 cap(layers.calf,604,610,47,50,"#482456")
 cap(layers.shin,115,655,40,39,"#562363")
 cap(layers.calf,610,653,41,42,"#53225b")
 cap(layers.hand,179,349,42,51,"#271333","#61306d")
 cap(layers.arm,230,338,77,60,"#32133f","#592665")
 cap(layers.fist,623,341,65,60,"#35153e","#593067")
 cap(layers.rear,545,282,76,74,"#471e54")
 cap(layers.support,395,364,157,134,"#2d122f","#512256")
 cap(layers.support,394,260,74,69,"#381338")
 cap(layers.support,462,503,117,61,"#522054")
 cap(layers.support,325,510,109,79,"#462050")
 cap(layers.head,394,231,50,53,"#461a52")
 paint(layers.belt,[[0,615],[307,623],[296,745],[0,768]],'black','destination-out')
 paint(layers.belt,[[532,604],[563,578],[710,615],[723,760],[535,768]],'black','destination-out')
 paint(layers.body,[[142,454],[178,444],[227,460],[246,483],[270,546],[306,631],[230,668],[103,557]],'black','destination-out')
 paint(layers.body,[[608,445],[580,558],[514,586],[527,653],[767,590],[736,456]],'black','destination-out')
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
  if(end<300)throw Error('Missing Gravolith layer '+key)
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
 f.addColorStop(.44,'rgba(225,112,255,'+.42*opacity+')')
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


const centers=[[157.5,214.0],[263.0,112.5],[432.0,49.5],[592.0,105.0],[694.0,204.5],[729.5,325.0]]
const titles=["pebble tap","surge slam","grit shot","rift breaker","gravitic break","stone bulwark","shale barrage"]
const impacts=[1.21,1.51,1.43,1.37,1.61,1.44,1.69]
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
 const a=t*PI/4
 let dx=6*sin(a),dy=5*cos(2*a),lean=.85*sin(a),tilt=1.7*cos(a)-3*P(4.12,.44)
 let palm=2.4*sin(2*a),elbow=1.9*cos(2*a),rearAngle=-2.5*cos(a),wrist=3*sin(a)
 let blink=Math.max(P(2.17,.08),P(6.45,.071)),shine=.12+.19*(1-cos(a*2))
 let fall=0,rise=0,brace=0,extension=0,protect=0
 if(attack){
  const h=impacts[n],load=B(.12,.6,.76,h),strike=B(h-.29,h,h+.08,h+.56)
  dx+=18*load-27*strike;dy+=16*load-6*strike;lean+=5*load-5*strike
  tilt+=4*load-3*strike;shine=B(.33,h-.12,h+.26,h+.9)
  palm-=14*load;rearAngle-=15*load
  if(n===0){extension=64*strike;elbow+=14*strike;palm-=11*strike}
  if(n===1){
   dy+=24*strike-19*B(.5,.94,1.19,1.53);elbow+=39*B(.48,.95,1.12,1.55)-26*strike;rearAngle+=32*strike
  }
  if(n===2){elbow+=18*strike;extension=33*strike;palm-=16*strike}
  if(n===3){elbow+=25*B(.56,.94,1.09,1.46)-19*strike;extension=64*strike;lean-=6*strike}
  if(n===4){
   rise=B(.48,1.08,1.29,1.64);elbow+=38*rise-31*strike;rearAngle-=37*rise;dy+=38*strike-25*rise;tilt+=11*rise-9*strike
  }
  if(n===5){brace=B(.4,.92,1.02,1.47);elbow+=20*strike;extension=43*strike;dy+=14*strike}
  if(n===6){rise=B(.45,1.07,1.31,1.88);elbow+=27*rise+10*strike;extension=43*strike;rearAngle-=34*rise;tilt+=9*rise;dy-=21*rise}
 }else if(defending){
  const r=hitNow?B(1.4,1.52,1.61,2.21)*p.force:0
  if(block||p.protectedHit){
   brace=B(.24,.89,2,2.52)
   if(p.shield)shine=brace
   else if(p.fire)elbow+=27*P(.68,.22)-20*P(.97,.13)
   else protect=brace
  }
  dx+=54*r-12*brace;dy+=24*brace;lean+=9*r-4*brace;tilt+=10*r
  blink=P(1.52,.13);rearAngle+=24*r;elbow-=18*r
 }else if(win){
  rise=B(1.2,1.86,3.59,4.77);shine=B(1.23,1.83,4,5.31)
  dy+=27*P(1.1,.28)-30*rise;tilt+=11*rise;rearAngle-=81*rise;wrist-=22*rise;elbow+=19*rise-17*q(4,5)
  brace=.56*q(4,5);blink=P(1.22,.1)
 }else if(lost){
  fall=.4*q(.38,1.1)-.13*P(1.5,.21)+.6*q(1.77,3.16)+.05*P(3.18,.16)
  tilt-=16*fall;lean-=11*fall;dy+=85*fall;dx-=12*fall;elbow-=33*fall;palm-=19*fall;rearAngle+=32*fall;blink=Math.max(blink,q(1.3,2.25));shine*=1-fall
 }
 function part(k){const s=source[k];g.drawImage(s.img,s.x,s.y)}
 function pivot(x,y,angle,u=0,v=0){g.translate(x+u,y+v);g.rotate(angle*rad);g.translate(-x,-y)}
 function glint(x,y,k){
  const f=shine*.66+.65*Math.max(0,cos(t*PI*1.5-1.75*k))**24
  if(f>.01){glow(g,x,y,66,.64*f);star(g,x,y,22*f)}
 }
 function scatter(x,y,f){
  if(f<=0||f>=1)return
  for(let i=0;i<14;i++)glow(g,x+153*f*sin(31*i),y-77*f*(1+cos(7*i)),49*sin(PI*f),.3*(1-f))
 }
 // The knees absorb torso motion. The foot layers never leave arena space.
 function leg(thigh,lower,X,Y,K,L,F,G,sign){
  const u=.58*(dx+(X-394)*(cos(lean*rad)-1)-(Y-470)*sin(lean*rad))
  const v=.62*(dy+(Y-470)*(cos(lean*rad)-1)+(X-394)*sin(lean*rad))
  const r=sign*.22*v*rad
  const k=X+u+(K-X)*cos(r)-(L-Y)*sin(r),l=Y+v+(K-X)*sin(r)+(L-Y)*cos(r)
  const turn=Math.atan2(G-l,F-k)-Math.atan2(G-L,F-K)
  const off=.68*(G-l-(F-K)*sin(turn)-(G-L)*cos(turn))
  g.save();pivot(K,L,turn/rad,k-K,l-L+off);part(lower);g.restore()
  g.save();pivot(X,Y,r/rad,u,v);part(thigh);g.restore()
 }
 g.clearRect(0,0,1100,1000);g.save();g.translate(166,116)
 if(win){
  const f=B(1.16,1.85,3.67,5.17)
  g.save();g.translate(384,335);g.rotate(t*.28);g.globalAlpha=f
  glow(g,0,0,470,.9)
  for(const r of [397,422,446]){
   g.strokeStyle='#ffc782';g.lineWidth=4;g.beginPath();g.arc(0,0,r*f,0,PI*2);g.stroke()
  }
  for(let j=0;j<28;j++){poly(g,[[397,0],[422,15],[446,0],[422,-15]],'#ffdc83');g.rotate(PI/14)}
  g.restore()
 }
 leg('far','calf',561,510,630,568,616,673,1)
 leg('near','shin',258,525,151,577,116,676,-1)
 part('foot');part('heel')
 g.save();pivot(394,470,lean,dx,dy);part('support')
 g.save();pivot(529,274,rearAngle);part('rear');pivot(622,337,wrist);part('fist')
 if(win)glow(g,618,314,186,.64*rise)
 g.restore()
 function arm(){pivot(272,324,elbow,-extension*.46)}
 g.save();arm();part('arm');g.restore()
 part('body');part('belt');glint(433,393,0);glint(451,624,2)
 g.save();pivot(380,273,tilt);part('head');glint(363,156,3)
 if(blink>.02){
  const lid=[[299,246,246],[311,238,251],[325,232,250],[338,226,238]].map(([x,y,z])=>[x,y+(z-y)*blink])
  poly(g,[[298,245],[338,225],...lid.reverse()],'#98399d');line(g,lid,'#24122d',4)
 }
 g.restore();arm();pivot(190,349,palm+18*brace,-extension*.5+17*brace,-43*brace);part('hand');glint(109,342,1);g.restore()
 p.stones=centers.map(([X,Y],j)=>{
  const z=a*2+j*1.1
  let u=8*sin(z)+.42*dx+(X-398)*.14*rise,v=11*cos(z)+.32*dy-rise*(33+19*sin(j)),rot=6*sin(z)
  if(lost){
   const k=q(.68+j*.17,1.98+j*.19)
   u+=([58,181,268,371,531,696][j]-X)*k;v+=(702-Y)*k+32*P(1.98+j*.19,.09);rot+=k*(210+31*j)
   scatter(X+u,747,(t-1.98-.19*j)/.53)
  }
  if(protect){u+=(72+23*cos(j)-X)*protect;v+=(126+91*j-Y)*protect}
  if(attack&&n===6)v-=34*P(1.14+j*.074,.18)
  if(!(attack&&p.flight&&p.overlay?.isConnected)){
   g.save();pivot(X,Y,rot,u,v);part('r'+j);glint(X,Y,j+4);g.restore()
  }
  return [X+u,Y+v,rot]
 })
 if(lost)scatter(320,750,(t-3.16)/.85)
 if(win){
  for(const x of [108,634])scatter(x,747,(t-1.24)/.74)
  for(let j=0;j<61;j++){
   const f=(t-1.14-j*.037)/1.46
   if(f>0&&f<1)star(g,384+491*cos(j*26)+39*f,722-763*f,18*sin(PI*f))
  }
 }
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
// Coordinates are relative to the target. Reflect the flight path for the player.
function course(t,n,j,x,y,L){
 const h=impacts[n],m=(a,b)=>wave(t,a,b),W=(a,b,c,d)=>m(a,b)-m(c,d)
 const mix=(a,b,k)=>a+(b-a)*k,k=j-2.5
 let a,b,u=x,v=y,r=0
 switch(n){
 case 0:
  if(j!==2)break
  a=W(.53,.86,1.54,2.21);b=W(.87,h,1.25,1.69)
  u=mix(mix(x,L*.58,a),14,b);v=mix(mix(y,-11,a),-2,b)-16*sin(a*PI)-15*sin(b*PI);r=a*99+b*266
  break
 case 1:
  a=W(.34+.042*j,1.08,1.87,2.51+.042*j);b=W(1.17,h,1.59,1.98)
  u=mix(x,22*k,a);v=mix(y,-75+2*k*k,a)+111*b-11*sin(a*PI);r=a*186+b*174
  break
 case 2:
  a=W(.23+.046*j,.83+.042*j,1.81+.044*j,2.48+.04*j)
  b=W(.94+j*.058,1.34+j*.058,1.38+j*.058,1.89+j*.058)
  u=mix(mix(x,L*.52+3*k*k,a),-7+5*cos(j*3),b)
  v=mix(mix(y,-12+17*k,a),10*k,b)-11*sin(PI*a);r=a*91+b*290
  break
 case 3:{
  const s=j%2?1:-1
  a=W(.31,.98,1.67,2.51);b=W(.99,h,1.44,1.91)
  u=mix(x,76-17*Math.floor(j/2),a)-61*b
  v=mix(y,s*(61-10*Math.floor(j/2)),a)-s*46*b-16*sin(PI*a);r=s*(a*96+b*178)
  break
 }
 case 4:{
  a=W(.24+.032*j,.97,1.99,2.65+.024*j);b=W(1.25,h,1.74,2.08)
  const w=PI*j/3+3.3*t
  u=mix(x,(62-40*b)*cos(w),a);v=mix(y,-28+77*b+(43-34*b)*sin(w),a)-10*sin(PI*a);r=240*t*a
  break
 }
 case 5:
  a=W(.23+.034*j,.88,1.98,2.45+j*.036);b=W(1.08,h,1.61,2.07)
  u=mix(x,L*.48+3*k*k,a)-(L*.48-16)*b;v=mix(y,20*k,a)-21*sin(PI*a);r=a*(23-j*21)
  break
 case 6:{
  // Eleven strikes from six stones. Five return for another pass.
  let start=.36+j*.106
  if(j<5&&t>=start+.69)start+=.69
  a=W(start,start+.38,start+.407,start+.685)
  v=mix(y,-4+29*sin(j*29+start*4),a)-Math.max(0,Math.min(42,82+y))*sin(PI*a)
  u=mix(x,2+17*cos(j*4+start),a);r=a*304
  break
 }
 }
 return [u,v,r]
}
if(window.scanbornMoves)window.scanbornMoves.gravolith=function(g,title,progress,X,Y,side,scale){
 const n=moveIndex(title),p=players.get(side)
 if(n===undefined||!source||!p?.stones||!p.flight||p.move!==n||p.hit>p.attack||p.guard>p.attack||performance.now()>=p.result)return false
 const t=clock(.78*progress,n),z=t-impacts[n],L=Math.abs(X)
 if(p.overlay!==g.canvas){
  p.overlay=g.canvas
  p.unit=p.canvas.getBoundingClientRect().height/(1000*scale)
  draw(p,performance.now())
 }
 const size=p.unit,orbit=[]
 g.save()
 try{
  g.scale(X<0?-1:1,1)
  for(const [j,[cx,cy,angle]] of p.stones.entries()){
   const x=L+(cx-384)*size,y=Y+(cy-384)*size
   const [u,v,r]=course(t,n,j,x,y,L)
   orbit.push([u,v])
   const trail=Array.from({length:10},(_,k)=>course(t-.014*k,n,j,x,y,L))
   const speed=Math.min(1,Math.hypot(trail[9][0]-u,trail[9][1]-v)/35)
   if(speed>.03){
    line(g,trail,'rgba(182,83,250,.54)',8*speed);line(g,trail,'#ffda8a',2*speed)
    star(g,trail[6][0],trail[6][1],3*speed)
   }
   const part=source['r'+j]
   glow(g,u,v,19,Math.min(.44,Math.abs(r)/70))
   g.save();g.translate(u,v);g.rotate((angle+r)*rad);g.scale(size,size)
   g.drawImage(part.img,part.x-centers[j][0],part.y-centers[j][1]);g.restore()
   star(g,u-1.6,v-3,3*Math.max(0,cos(t*6-j*2))**12)
  }
  function ring(x,y,f,w,h){
   if(f<=0||f>=1)return
   const a=1-(1-f)**3
   g.beginPath();g.ellipse(x,y,w*a,h*a,0,0,2*PI);g.strokeStyle='rgba(255,209,113,'+(1-f)+')';g.lineWidth=2;g.stroke()
  }
  if(n===0)ring(14,0,z/.47,29,31)
  if(n===1)for(let k=0;k<3;k++)ring(0,50,(z-.056*k)/.66,83,16)
  if(n===2||n===6)for(let j=0;j<(n===2?6:11);j++){
   const when=n===2?1.34+.058*j:.74+(j%6)*.106+(j>=6?.69:0),f=(t-when)/.24
   if(f<=0||f>=1)continue
   const [u,v]=course(when,n,j%6,L,0,L)
   star(g,u,v,16*(1-f));ring(u,v,f,21,21)
  }
  if(n===3&&z>-.05&&z<.72){
   const f=wave(z,-.05,.09)-wave(z,.26,.72)
   for(let j=0;j<12;j++){
    const pts=Array.from({length:13},(_,k)=>[4+4.7*k*f*cos(j*PI/6)+3*sin(31*k),5*k*f*sin(j*PI/6)+3*sin(27*k+j)])
    line(g,pts,'#381443',4*f);line(g,pts,'#ffe3a0',1.5*f)
   }
  }
  if(n===4){
   const f=wave(t,.66,1.02)-wave(t,1.47,1.93)
   if(f>0)for(let j=0;j<3;j++){
    g.beginPath();g.ellipse(0,-56+27*j+43*wave(t,1.31,1.63),(68-6*j)*f,14*f,0,0,PI*2)
    g.lineWidth=1.5;g.strokeStyle='rgba(235,145,255,'+.8*f+')';g.stroke()
   }
   ring(0,51,z/.63,80,21)
  }
  if(n===5){
   const f=wave(t,.64,.94)-wave(t,1.74,2.13)
   if(f>0)for(let j=0;j<5;j++){
    const [x,y]=orbit[j],[u,v]=orbit[j+1]
    poly(g,[[x-8*f,y],[u-8*f,v],[u+8*f,v],[x+8*f,y]],'rgba(244,153,255,'+.33*f+')')
    g.lineWidth=1;g.strokeStyle='rgba(255,208,120,'+.8*f+')';g.stroke()
   }
   ring(16,0,z/.58,38,57)
  }
  if(z>-.02&&z<.39){
   const f=(z+.02)/.41,y=[0,37,0,0,30,0,6][n]
   glow(g,0,y,57,1-f);star(g,0,y,31*bell(z-.054,.079))
   for(let j=0;j<23;j++){
    const r=9+f*(36+38*sin(51*j)**2),a=j*2.4,b=r+21*(1-f)
    line(g,[[r*cos(a),y+r*sin(a)],[b*cos(a),y+b*sin(a)]],'rgba(255,223,139,'+(1-f)+')',1.5)
   }
  }
  return true
 }finally{g.restore()}
}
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
   }catch(err){detach(p);console.warn('Gravolith static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Gravolith"]')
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
   p.flight=old.flight;p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Gravolith animation unavailable',e)}}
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
 cue(p,108,.34)
 for(let j=0;j<5;j++)cue(p,540*2**(((n+3*j)%13)/12),.34+j*.018)
 if(n===6)for(let j=0;j<11;j++){
  const t=.74+(j%6)*.106+(j>=6?.69:0)
  cue(p,85+j*7,t<impacts[n]?t*.34/impacts[n]:.34+(t-impacts[n])*.44/(3-impacts[n]))
 }
}
function impactSound(p,delay){
 cue(p,132,delay/1000)
 if(p.protectedHit)for(let i=0;i<3;i++)cue(p,(p.shield?1280:910)*2**(i/6),delay/1000+i*.03)
}
const call=safe(p=>{
 if(!audible()||audio?.state!=='running'||document.hidden||!p.visible)return
 const notesAt=p.win?[[1.19,55],...[220,330,440,554,659,880].map((hz,i)=>[1.47+i*.166,hz])]:
 [[1.12,55],[3.16,55],...[440,330,247].map((hz,i)=>[1.16+i*.92,hz]),...Array.from({length:6},(_,j)=>[1.98+.19*j,55])]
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
   p.flight=moveIndex(title)!==undefined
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

