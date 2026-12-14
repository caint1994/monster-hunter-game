// Elderbloom: one shared texture, independent poses for the two arena slots.
;(()=>{
'use strict'
const {sin,cos,PI,exp}=Math
function sm(z){z=Math.min(1,Math.max(0,z));return z*z*(3-2*z)}
const wave=(t,a,b)=>sm((t-a)/(b-a))
const bell=(t,w)=>exp(-((t/w)**2))

// Rigid cutouts from the 532 x 540 trimmed artwork. All pivots use this coordinate space.
const rad=PI/180
const lamps=[[[[420,78],[439,78],[474,98],[482,120],[475,137],[477,162],[453,167],[438,172],[406,175],[395,162],[393,137],[383,123],[398,101]],429,80,436,137,8],[[[484,113],[499,110],[512,133],[513,160],[480,166],[477,144],[481,128]],490,113,491,144,9],[[[299,34],[313,31],[325,41],[324,66],[290,66],[287,42]],307,34,307,53,5],[[[163,53],[173,54],[183,62],[177,86],[151,92],[154,66]],168,54,168,73,5],[[[60,250],[73,246],[84,266],[78,281],[58,282],[49,270]],66,250,66,271,6],[[[66,302],[81,301],[94,316],[94,338],[63,343],[57,323]],75,304,78,326,6],[[[432,303],[446,308],[455,322],[453,342],[426,347],[420,323]],439,307,440,329,6]]
let source
function poly(g,pts,col){
 g.beginPath()
 for(const [x,y] of pts)g.lineTo(x,y)
 g.closePath()
 if(col){g.fillStyle=col;g.fill()}
}
function setup(img){
 const layers={}
 function surface(w=532,h=540){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 const core=layers.core=surface()
 core.drawImage(img,8,0,751,763,0,0,532,540)
 function cut(key,outline,keep=false){
  const part=layers[key]=surface()
  part.save();poly(part,outline);part.clip()
  part.drawImage(core.canvas,0,0);part.restore()
  if(keep)return
  core.save();core.globalCompositeOperation='destination-out'
  poly(core,outline,'black');core.lineWidth=2;core.stroke();core.restore()
 }
 lamps.forEach(([outline],i)=>cut('lamp'+i,outline))
 cut('right',[[488,222],[505,230],[532,247],[532,414],[474,407],[475,331],[491,318],[499,284],[492,263]])
 cut('left',[[0,249],[23,243],[29,278],[47,319],[44,367],[45,386],[30,410],[0,389]])
 cut('face',[[167,102],[178,70],[195,71],[202,62],[216,59],[231,56],[238,66],[253,67],[267,57],[286,74],[287,94],[281,106],[272,101],[253,117],[260,131],[249,134],[240,129],[231,140],[226,151],[217,146],[213,134],[192,139],[188,115]],true)
 cut('hands',[[140,177],[154,160],[171,151],[192,143],[209,148],[222,163],[222,177],[209,189],[220,205],[235,219],[251,233],[269,245],[267,257],[259,268],[239,256],[216,231],[205,214],[188,204],[186,227],[177,245],[164,239],[170,223],[165,210],[149,199]],true)

 // Keep a continuous sleeve behind the moving wrists.
 poly(core,[[170,221],[177,218],[183,227],[179,239],[168,236]],'#deb098')
 poly(core,[[219,219],[225,214],[251,236],[242,248],[225,230]],'#ecc8a1')
 line(core,[[225,234],[240,250]],'#735238',2)
 line(core,[[193,206],[208,213],[219,227]],'#bca158',4)
 line(core,[[147,196],[156,204],[167,210]],'#434727',3)
 for(const [,x,y] of lamps){
  line(core,[[x,y-3],[x,y+6]],'#492a18',5)
  line(core,[[x,y-2],[x,y+5]],'#c18d48',2)
 }
 // Discard transparent margins before storing textures for both battle slots.
 const parts={}
 for(const [key,part] of Object.entries(layers)){
  const pixels=part.getImageData(0,0,532,540).data
  let l=532,r=0,u=540,b=0
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
   const x=(i>>2)%532,y=(i/2128)|0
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
function petal(g,x,y,r,a,gold=false){
 g.save();g.translate(x,y);g.rotate(a)
 poly(g,[[-r,0],[-.2*r,-.48*r],[.53*r,-.35*r],[r,0],[.19*r,.42*r],[-.42*r,.38*r]],gold?'#ecac38':'#64a338')
 poly(g,[[-r,0],[-.2*r,-.48*r],[.53*r,-.35*r],[r,0]],gold?'#fff4a5':'#d5f674')
 g.restore()
}
function flower(g,x,y,r,a){
 for(let j=0;j<6;j++){
  const v=a+j*PI/3
  petal(g,x+.48*r*cos(v),y+.48*r*sin(v),.56*r,v,true)
 }
 star(g,x,y,.54*r)
}
const titles=['ancient hammer','surge slam','forest fury','rift breaker','sap pulse','verdant renewal','daybreak canopy']
function moveIndex(title){
 const name=String(title).toLowerCase()
 const i=titles.findIndex(key=>name.includes(key))
 return i<0?undefined:i
}
// The battle effects layer is centred on the target. Reflect the entire spell for the opponent.
function spell(g,title,progress,dx,dy){
 const n=moveIndex(title)
 if(n===undefined)return false
 const t=progress*3,dir=dx<0?-1:1,L=Math.abs(dx),X=L-16,Y=dy-17
 const Q=(l,r)=>wave(t,l,r)
 g.save()
 try{
  g.scale(dir,1)
  g.lineJoin='round'
  if(n===0){
   const z=Q(.46,.89)-Q(1.45,1.78),s=Q(.85,1.34)
   if(z>0){
    g.save();g.translate(L*.35*(1-s),-70+41*s-13*sin(PI*s));g.rotate(1.24*(1-s)-.1);g.scale(z,z)
    glow(g,0,0,60,.83)
    poly(g,[[0,-5],[74,-5],[80,0],[74,5],[0,5]],'#754022')
    line(g,[[0,-1],[75,-2]],'#e2a651',2)
    poly(g,[[-29,-21],[-23,-27],[22,-27],[29,-20],[29,20],[22,27],[-23,27],[-29,20]],'#64381f')
    for(let j=-24;j<24;j+=12)poly(g,[[j,-20],[j+10,-20],[j+6,0],[j+9,20],[j+2,20]],'#a36436')
    for(const y of [-21,20])line(g,[[-30,y],[30,y]],'#ffca54',6)
    for(let j=0;j<7;j++)petal(g,j*8-24,-28,7,j*.5)
    flower(g,0,0,17,t*.2);g.restore()
   }
  }else if(n===1){
   const z=Q(.62,1.17)-Q(1.42,1.76),x=X+(26-X)*(Q(.71,1.31)-Q(1.49,2.22))
   if(z>0){
    for(let j=0;j<4;j++){
     g.beginPath();g.arc(x,-9,17+j*6,1.94,4.34);g.strokeStyle='rgba(255,235,112,'+z+')';g.lineWidth=2;g.stroke()
    }
    flower(g,x-10,-9,24*z,t*4)
   }
  }else if(n===2){
   for(let j=0;j<57;j++){
    const z=(t-.6-j*.02)/1.06
    if(z>0&&z<1){
     const v=j*2.4+10*z,travel=Math.max(0,1-z*2.05)
     petal(g,X*travel+54*cos(v)*(1-travel),Y*travel+(53-108*z+13*sin(v))*(1-travel),8*sin(PI*z),v+.85,j%7===0)
    }
   }
  }else if(n===3){
   for(let j=0;j<8;j++){
    const z=(t-1.01-.042*j)/.93
    if(z<=0||z>=1)continue
    const x=L*.84*(1-j/7)-12,y=53+4*sin(j),v=(34+43*sin(4*j)**2)*sin(PI*z)**.7
    poly(g,[[x-15,y],[x-12,y-v*.52],[x-22,y-v],[x+7,y-v*.53],[x+14,y]],'#734537')
    poly(g,[[x-12,y-v*.51],[x-22,y-v],[x+7,y-v*.53],[x-2,y-v*.6]],'#ffca62')
    line(g,[[x-18,y-v*.87],[x-3,y-v*.41],[x-8,y-v*.25],[x+3,y]],'#fff69b',2)
    petal(g,x+1,y-v*.42,7,-.6)
   }
  }else if(n===4){
   for(let j=0;j<3;j++){
    const z=(t-.79-.211*j)/.55
    if(z<=0||z>=1)continue
    const x=X*(1-z),y=Y*(1-z)+(j-1)*21*sin(PI*z)
    for(let k=0;k<3;k++){
     g.beginPath();g.ellipse(x+k*6,y,4+k*2,8+k*4,0,0,2*PI)
     g.strokeStyle='#ffdf7899';g.lineWidth=1.5;g.stroke()
    }
    glow(g,x,y,24,1);flower(g,x,y,8,-.56)
   }
  }else if(n===5){
   for(let j=0;j<3;j++){
    const z=(t-.73-.068*j)/.59
    if(z<=0||z>=1)continue
    const pts=[]
    for(let k=0;k<17;k++){
     const f=Math.max(0,z-k*.018)
     pts.push([X*(1-f),Y*(1-f)+43*(j-1)*sin(PI*f)])
    }
    line(g,pts,'#a9ff8077',4);line(g,pts,'#fffbb1',1.5)
    flower(g,...pts[0],10,z*4+j)
   }
   for(let j=0;j<10;j++){
    const z=(t-1.25-.024*j)/.64
    if(z>0&&z<1)flower(g,35*sin(j*2.4)*z,41*cos(j*2.4)*z,11*sin(PI*z),j+3*z)
   }
  }else{
   const sun=Q(.26,1.05)-Q(1.51,2.16)
   if(sun>0){
    glow(g,L*.5,-51,86,sun);flower(g,L*.5,-51,24*sun,t)
    for(let j=0;j<=32;j++){
     const v=PI*j/32,x=L/2+(L/2+38)*cos(v),y=-14-61*sin(v)
     petal(g,x,y,13*sun,j*.41+.6*t,j%3===0)
     if(j%4===2)flower(g,x,y+5,10*sun,t)
    }
   }
   for(let j=0;j<5;j++){
    const z=(t-.89-.055*j)/.85
    if(z<=0||z>=1)continue
    const x=(j-2)*21,y=-47-14*sin(PI*j/4),r=sin(PI*z)
    poly(g,[[x,y],[x-18*r,53],[x+18*r,53]],'#ffe54e70')
    line(g,[[x,y],[x,53]],'#fffcc6',5*r);star(g,x,y,13*r)
   }
  }
  const age=t-1.31,z=n===4&&age<.633?(age%.211)/.211:(n===4?2:age/.59)
  if(z>=0&&z<1){
   glow(g,0,0,59,1-z);star(g,0,0,26*(1-z))
   for(let j=0;j<20;j++){
    const v=j*2.4,r=(n===4?26:54)*Math.sqrt(z)
    if(j%2)petal(g,r*cos(v),r*sin(v),7*(1-z),v+5*z,n%2===0)
    else star(g,r*cos(v),r*sin(v),5*(1-z))
   }
  }
 }finally{g.restore()}
 return true
}
if(window.scanbornMoves)window.scanbornMoves.elderbloom=spell
function draw(p,now){
 const g=p.ctx,t=(now-p.start)/1000,a=PI*t/4,n=p.move
 const result=now>=p.result,won=result&&p.win,lost=result&&!p.win
 const u=(now-p.result)*.00165,q=(l,r)=>wave(u,l,r)
 const at=(now-p.attack)/1000,hurt=(now-p.hit)/1000
 const attacks=!result&&at<.8&&p.attack>p.guard&&(p.attack>p.hit||hurt<0)
 const d=attacks?at*3.88:4,A=(l,r)=>wave(d,l,r)

 const melee=n===1
 const launch=A(.71,1.31),ret=A(1.49,2.22),rush=launch-ret
 const travel=melee?(p.gap||0)*rush:0
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('elderbloom-advancing',!!travel)
 }
 const h=!result&&p.hit>p.attack&&hurt>=0&&hurt<.61?hurt*2.5:4
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.26,-.05)-wave(hurt,.18,.47):0)
 const pulse=(c,w)=>bell(t%8-c,w)
 const wind=A(.22,.76)-A(.84,1.29),cast=A(.79,1.29)-A(1.39,2.11)
 const brace=block*[1,.55,.78][p.fire?2:p.shield?1:0]
 const recoil=p.force*(wave(h,0,.16)-wave(h,.22,.72)),settle=p.force*bell(h-.63,.195)
 const rise=won?q(.89,2.27)-.47*q(3.82,5.63):0,bloom=won?q(1.93,2.87)-q(4.26,5.68):0
 const bow=won?bell(u-.83,.35):0,shock=lost?bell(u-1.04,.125):0
 const fall=lost?.18*q(1.21,1.86)+.82*q(1.91,3.74):0
 const fade=lost?q(1.35,4.03):0,rest=lost?q(3.44,4.16):0
 const focus=result?bow-.88*rise+1.44*fall-.64*shock:pulse(2.44,.75)+.78*pulse(6.41,.67)
 const lean=[4*wind-7*cast,7*wind-10*cast,-4*wind+5*cast,6*wind-7*cast,3*wind-4*cast,-3*wind+2*cast,-4*wind+6*cast][n]
 const swing=lean+1.45*sin(2*a-.72)*(1-fall)+2.5*rise-2.4*bow+6.7*shock-6.5*fall+9*recoil-4.4*settle-4*brace
 const cx=300+6*sin(a)*(1-fall)+16*shock-7*fall+53*recoil-9*settle-14*brace+wind*[17,27,9,12,17,0,0][n]-cast*[41,0,45,32,36,6,11][n]+(n===2?34*sin(5*d)*cast:0)
 const lift=wind*[51,33,17,68,13,36,65][n]-cast*[18,10,-30,28,-7,-15,-32][n]+(melee?109*sin(PI*launch)+61*sin(PI*ret):0)
 const cy=294-lift-11*sin(2*a-.39)*(1-.95*fall)-43*rise+13*bow+47*fall-15*shock-26*recoil+27*settle-21*brace
 const blink=lost?Math.max(bell(u-1.09,.155),q(1.6,2.18)):Math.max(pulse(1.31,.093),pulse(2.69,.093),pulse(4.86,.093),pulse(5.16,.093),pulse(6.67,.093),bow,n>=5?wind:0,bell(h-.16,.224)*Math.min(1,p.force*3.1))
 function part(key){const s=source[key];g.drawImage(s.img,s.x,s.y)}
 function pivot(x,y,angle){g.translate(x,y);g.rotate(angle*rad);g.translate(-x,-y)}
 g.resetTransform();g.clearRect(0,0,720,672)
 g.setTransform(.63,0,0,.63,171,134)
 p.canvas.style.filter=fade?'saturate('+(1-.73*fade)+') brightness('+(1-.27*fade)+')':''
 if(bloom){
  glow(g,300,287,330,.56*bloom)
  for(let j=0;j<14;j++){
   const v=j*PI/7+.24*u,R=317*bloom**.68
   const point=(r,w)=>[300+R*r*cos(v+w),287+R*r*.84*sin(v+w)]
   poly(g,[[.18,0],[.74,-.21],[.88,-.12],[1,0],[.88,.12],[.74,.21]].map(([r,w])=>point(r,w)),'#e0d84924')
   g.strokeStyle='#ffe885be';g.lineWidth=2;g.stroke()
   star(g,...point(1,0),10*bloom)
  }
 }
 g.save();g.translate(cx,cy);g.rotate(swing*rad);g.translate(-266,-270)
 for(const [key,x,y,k] of [['left',23,284,-1],['right',501,253,1]]){
  g.save();pivot(x,y,k*((3.3+2*wind)*sin(2*a-.96+k*.25)*(1-fall)-3.7*rise+3*fall));part(key);g.restore()
 }
 const bulbs=[]
 lamps.forEach(([,x,y,U,V,angle],j)=>{
  const theta=angle*((.78*sin(2*a-1.4+j*.68)+.22*sin(3*a+j))*(1-.91*rest)+.48*shock+.53*cast-.46*wind+recoil-.5*settle)
  const off=lost?q(1.23+.264*j,1.74+.264*j):0
  g.save();pivot(x,y,theta);g.globalAlpha=1-.68*off;part('lamp'+j);g.restore()
  const r=theta*rad
  bulbs.push([x+(U-x)*cos(r)-(V-y)*sin(r),y+(U-x)*sin(r)+(V-y)*cos(r),off])
 })
 part('core')
 g.save()
 pivot(224,143,-3.15*focus+1.17*sin(2*a-1.15)*(1-fall)-3*wind+1.8*cast-3*brace+2.65*recoil-2*settle)
 part('face')
 if(blink>.038){
  const pts=[]
  for(let j=0;j<=18;j++){
   const f=j/18,top=101-2.75*f-1.25*sin(PI*f)
   pts.push([200+j,top+blink*(2+4*sin(PI*f)**.85)])
  }
  poly(g,[[200,100],[208,96],[218,97],...pts.slice().reverse()],'#f4cbb4')
  line(g,pts,'#392029',1.85)
 }
 g.restore()
 const hold=result?1.9*bow+2.35*rise-1.34*fall:attacks?1.85*wind-1.1*cast:1.75*focus+1.85*brace-1.1*recoil
 g.save();pivot(258,254,hold+.72*sin(2*a-.82)*(1-fall));part('hands')
 const power=result?(won?.27+.72*bell(u-1.39,.73)+.55*bloom:.36*(1-fade)+.7*shock):.2+.55*focus+.72*wind+.62*cast+.69*brace
 glow(g,188,176,98,power);glow(g,188,176,39,power)
 if(fade){g.beginPath();g.ellipse(188,176,30,21,0,0,2*PI);g.fillStyle='rgba(63,48,39,'+.61*fade+')';g.fill()}
 g.restore()
 bulbs.forEach(([x,y,off],j)=>{
  const time=1.21+.213*(6-j)
  const power=won?bell(u-time,.154):bell(d-.43-.085*j,.136)
  const on=won?q(time-.07,time+.09)-.57*q(4.12,5.35):0
  glow(g,x,y,j?39:76,(1-off)*(.26+.19*sin(3*a-j*.86)+.72*on+.81*power+.2*block))
  if(power>.03)star(g,x,y,23*power)
  const z=won?(u-time+.52)/.52:(d-.19-.067*j)/.47
  if(z>0&&z<1){
   for(let k=0;k<6;k++){
    const f=won?Math.max(0,z-.025*k):1-Math.max(0,z-.025*k)
    star(g,188+(x-188)*f,176+(y-176)*f-63*sin(PI*f),8-k)
   }
  }
  if(lost){
   const f=(u-1.31-.264*j)/1.65
   if(f>0&&f<1)petal(g,x+48*sin(f*6+j),y+(520-y)*f,13*sin(PI*f)**.5,j+5*f,true)
  }
 })
 if(!result&&!attacks)for(let j=0;j<10;j++){
  const f=((t/4+.96-.051*j)%1)/.45
  if(f<1)star(g,181-49*f+sin(j*15+f*4)*(18+16*f),164-f*(68+30*sin(j)**2),6*sin(PI*f))
 }
 g.restore()
 if(won)for(let j=0;j<34;j++){
  const f=(u-1.75-.057*j)/2.04,v=j*2.4+f*4.4
  if(f>0&&f<1)(j%3?petal:flower)(g,300+cos(v)*(260+120*sin(j*8)**2),530-465*f+24*sin(v),17*sin(PI*f),v,true)
 }
 if(lost){
  const z=(u-3.57)/1.17
  if(z>0&&z<1){
   const r=247*Math.sqrt(z)
   g.beginPath();g.ellipse(300,589,r,r*.1,0,0,2*PI);g.strokeStyle='rgba(217,198,110,'+.66*(1-z)**2+')';g.lineWidth=3;g.stroke()
  }
 }
 if(n>=5&&attacks)for(let j=0;j<18;j++){
  const z=(d-1.22-.03*j)/1.08,v=j*2.4+5*z
  if(z>0&&z<1){
   const x=cx+224*cos(v),y=522-430*z+39*sin(v),r=22*sin(PI*z)
   if(j%3)flower(g,x,y,r,v)
   else{g.fillStyle='#a8ff83';g.fillRect(x-r,y-r*.27,2*r,r*.54);g.fillRect(x-r*.27,y-r,r*.54,2*r)}
  }
 }
 if(h<1.5&&!p.protectedHit)for(let j=0;j<22;j++){
  const z=(h-.012*j)/.91
  if(z>0&&z<1)petal(g,300+146*sin(j*17)+58*z,202+109*cos(j*4)-100*sin(PI*z)+162*z*z,16*sin(PI*z),j+7*z,j%4===0)
 }
 if(block>0&&!p.shield&&!p.fire){
  const x=224-230*block+14*recoil,y=cy-93+85*block
  glow(g,x,y,204*block,.88)
  g.save();g.translate(x,y);g.scale(.46*block,block)
  g.beginPath();g.arc(0,0,190,0,2*PI);g.fillStyle='#9be14138';g.fill()
  g.strokeStyle='#fbef96';g.lineWidth=5;g.stroke()
  for(let j=0;j<12;j++){
   const v=j*PI/6+.85*t
   g.save();g.rotate(v)
   poly(g,[[14,0],[86,-25],[142,-21],[183,0],[142,21],[86,25]],'#ffce5b78')
   g.lineWidth=3;g.stroke();g.restore()
   petal(g,205*cos(v),205*sin(v),18,v+PI/2)
  }
  g.restore();flower(g,x,y,46*block,t)
 }
 if(block>0&&p.shield){
  g.beginPath();g.ellipse(300,302,377*block,345*block,0,0,2*PI)
  g.strokeStyle='rgba(152,246,255,'+block+')';g.lineWidth=6
  g.fillStyle='rgba(65,200,255,'+.12*block+')';g.fill();g.stroke()
  for(let j=0;j<6;j++){
   const phase=j*PI/3+t
   g.beginPath();g.ellipse(300,302,363*block,331*block,0,phase,phase+.45);g.stroke()
  }
 }
 if(block>0&&p.fire){
  for(let j=0;j<18;j++){
   const x=-117+j*7,depth=block*(215+132*sin(j*PI/17)+36*sin(j+38*def))
   for(const [scale,color] of [[1,'#ff3f12ce'],[.72,'#ff9d09ed'],[.4,'#fff598']]){
    g.fillStyle=color;g.beginPath();g.moveTo(x-14*scale,576)
    g.quadraticCurveTo(x+12,576-depth*scale*.6,x+25*sin(31*def+j),576-depth*scale)
    g.lineTo(x+13*scale,576);g.fill()
   }
  }
 }
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.elderbloom-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('elderbloom-advancing')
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
     if(!p.called&&now-p.result>=710){
       p.called=true;if(now-p.result<940)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Elderbloom static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Elderbloom"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=720;canvas.height=672;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:137%;max-width:356px;height:auto;left:50%;top:47%'
 canvas.style.setProperty('transform','translate(-50%,-50%)'+(side===sides[0]?' scaleX(-1)':''),'important')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const now=performance.now()
 const p={art,img,side,ctx,canvas,start:now,last:-Infinity,visible:false,attack:-Infinity,hit:-Infinity,guard:-Infinity,result:Infinity,move:0,force:1,fire:0}
 if(old&&!old.done&&now-old.attack<800){
   p.gap=old.gap;p.attack=old.attack;p.move=old.move;p.start=old.start
 }
 art.style.position='relative';art.append(canvas)
 players.set(side,p);viewport.observe(art)
 return p
}
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Elderbloom animation unavailable',e)}}
// Schedule the seven lantern chimes against the same clock as the result pose.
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
 const freqs=p.win?[392,494,587,784,988,1174,1568]:[880,740,659,494,440,330,220]
 freqs.forEach((hz,i)=>{
  const start=audio.currentTime+Math.max(0,((p.win?1.21+i*.213:1.31+i*.264)/1.65)-(performance.now()-p.result)/1000)
  const gain=audio.createGain(),osc=audio.createOscillator()
  notes.add(osc);osc.frequency.value=hz
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.028,start+.009)
  gain.gain.exponentialRampToValueAtTime(.0001,start+.49)
  osc.connect(gain);gain.connect(audio.destination)
  osc.onended=()=>{osc.disconnect();gain.disconnect();notes.delete(osc)}
  osc.start(start);osc.stop(start+.5)
 })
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
    p.gap=Math.sign(gap)*Math.max(0,Math.abs(gap)-width*.235)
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
