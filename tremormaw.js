// Tremormaw: one shared texture, independent poses for the two arena slots.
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


 const body=layers.floor=surface()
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
  g.fillStyle=c;g.fill();g.strokeStyle='#35150e';g.lineWidth=3;g.stroke()
 }
 cut("floor","tail",[[503, 434], [563, 290], [605, 130], [768, 130], [768, 453], [689, 464], [624, 439], [609, 453], [565, 432], [535, 447], [509, 476]])
 cut("tail","end",[[565, 126], [768, 126], [768, 353], [733, 361], [706, 338], [669, 337], [644, 320]])
 cut("end","tip",[[572, 135], [768, 135], [725, 226], [696, 234], [678, 268], [564, 235]])
 cut("floor","skull",[[0, 0], [326, 0], [318, 92], [276, 131], [246, 176], [331, 160], [302, 219], [280, 245], [298, 292], [282, 340], [225, 369], [157, 432], [117, 465], [47, 488], [0, 440]])
 cut("skull","jaw",[[36, 475], [38, 372], [75, 357], [88, 379], [108, 376], [129, 352], [150, 344], [164, 349], [184, 366], [203, 349], [206, 321], [235, 282], [276, 294], [288, 344], [163, 445], [82, 495]])
 cut("floor","chest",[[0, 0], [660, 0], [627, 333], [536, 419], [472, 463], [412, 485], [375, 545], [342, 592], [306, 588], [264, 610], [275, 630], [196, 679], [133, 617], [92, 644], [0, 588]])
 cut("chest","mid",[[10, 0], [640, 0], [614, 462], [462, 468], [414, 505], [373, 479], [345, 474], [341, 457], [277, 463], [274, 407], [231, 421], [221, 379], [0, 379]])
 cut("mid","crown",[[0, 0], [645, 0], [645, 372], [557, 367], [534, 324], [507, 316], [488, 305], [457, 313], [420, 332], [389, 311], [340, 318], [302, 338], [0, 325]])
 plug(layers.floor,219,606,117,97,'#73311d')
 plug(layers.chest,366,435,87,74,'#a36339')
 plug(layers.mid,460,314,92,82,'#b88750')
 plug(layers.crown,292,204,81,77,'#662815')
 layers.throat=surface()
 poly(layers.throat,[[110, 323], [189, 280], [238, 294], [177, 380], [98, 395], [108, 356]],"#481318")
 poly(layers.throat,[[100, 389], [119, 361], [149, 348], [168, 363], [126, 381]],"#ad4143")
 poly(layers.chest,[[280, 415], [349, 401], [421, 443], [387, 505], [334, 491]],"#592719")
 poly(layers.mid,[[395, 267], [512, 246], [545, 304], [540, 345], [490, 394], [431, 341]],"#632818")
 plug(layers.tail,703,341,43,35,'#75321e')
 plug(layers.end,684,246,29,25,'#8c4025')
 plug(layers.floor,568,451,55,43,'#73311d')
 layers.tail.save();layers.tail.globalCompositeOperation='destination-out';poly(layers.tail,[[0,0],[505,0],[524,418],[545,441],[545,520],[0,520]],'black');layers.tail.restore()
 plug(layers.tail,561,420,33,26,"#6a321f")
 plug(layers.crown,292,222,88,90,"#642516")

 // Keep the connected plate at each joint. Remove stray pixels from neighbouring plates.
 const queue=new Int32Array(768*768)
 const seeds={floor:[205,629],tail:[624,401],tip:[642,192],end:[699,309],skull:[150,250],jaw:[132,390],chest:[292,518],mid:[399,395],crown:[370,154],throat:[155,335]}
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
  if(end<300)throw Error('Missing Tremormaw layer '+key)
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


const titles=['tremor claw','surge slam','seismic wave','rift breaker','seismic collapse','seismic fury','continental rupture']
const impacts=[1.24,1.34,1.51,1.24,1.43,1.32,1.48]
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
 const a=(now-p.start)*PI/4000
 const q=(l,r)=>wave(t,l,r),B=(l,r,u,v)=>q(l,r)-q(u,v),P=(c,w)=>bell(t-c,w)
 const pulse=(c,w)=>defending||result||attack?0:bell(((t-c+12)%8)-4,w)
 const breath=.5-.5*cos(2*a),shift=sin(a-.35),curl=pulse(4.19,.48)
 let dx=0,dy=-6*breath,lo=.8*shift-.54*breath,me=-1.8*pulse(3.2,.73)+1.3*breath,hi=1.1*shift+.7*breath
 let head=1.9*pulse(5.53,.56)-hi*.7,bite=6*pulse(5.58,.51),blink=Math.min(1,1.38*Math.max(pulse(1.93,.073),pulse(6.23,.072)))
 let ta=1.75*sin(2*a-.41),tb=-4*curl,tc=-7*pulse(4.29,.49),fore=false,shine=0,travel=0,protect=0
 if(attack){
  const hit=impacts[n],wind=B(.22,.75,.81,hit-.06),strike=B(hit-.4,hit,hit+.11,hit+.66),reset=P(hit+.77,.18)
  travel=((p.gap||0)+Math.sign(p.gap||0)*(p.width||0)*.19)*B(hit-.62,hit-.02,hit+.2,hit+.87)*[1,.88,.16,1,.27,.99,.26][n]
  lo+=6*wind-5*strike;me+=3*wind-4*strike;hi+=4*wind-4*strike
  dx=-24*strike;dy+=13*wind
  if(n===0){
   head+=9*wind-21*strike;bite=-5*wind+19*strike+8*reset
  }
  if(n===1){
   head+=10*wind-33*strike;bite=25*strike;dy+=69*strike-33*wind
  }
  if(n===2){
   lo*=.6;me*=.6;hi*=.6
   ta=-6*wind+112*B(.81,1.16,1.32,1.98);tb=38*B(.93,1.19,1.32,2.02);tc=34*B(.94,1.18,1.34,2.05)
   fore=ta>52;head-=10*strike
  }
  if(n===3){
   bite=27*B(.42,.89,1.47,1.95);head=-6*wind-12*strike
  }
  if(n===4){
   dy+=59*strike-32*wind;head+=12*wind-27*strike;hi+=7*wind;bite=13*strike
  }
  if(n===5){
   const one=B(.67,.95,1.02,1.2),two=B(1.07,1.31,1.41,1.66)
   bite=24*(one+two);head-=14*one+18*two
   me-=6*one;ta=108*B(1.29,1.64,1.72,2.23);tb=78*B(1.37,1.72,1.81,2.3);tc=62*B(1.42,1.77,1.82,2.36);fore=ta>55
  }
  if(n===6){
   dy+=70*strike-26*wind;head+=11*wind-27*strike;bite=15*strike;shine=B(.42,1.14,1.64,2.18)
   ta+=19*wind-7*strike
  }
  blink=P(hit+.07,.061)*.86
 }else if(defending){
  const z=B(.32,.94,1.98,2.54),force=hitNow?p.force:0,r=force*B(1.4,1.54,1.63,2.08)
  lo+=4*r;me+=7*r;head+=11*r-4*force*P(2.04,.16)
  bite=13*r;blink=Math.max(P(1.54,.099)*force,P(2.6,.067))
  if(block||(hitNow&&p.protectedHit)){
   if(p.fire){ta-=8*z;tb-=19*P(.79,.22);tc-=18*P(.84,.22);head-=11*P(.89,.26);bite+=8*z}
   else if(p.shield){ta-=6*z;tb-=11*z;tc-=11*z;lo+=3*z;head-=7*z}
   else {protect=z;lo+=15*z;me+=14*z;hi-=22*z;head-=40*z;dy+=90*z;dx+=38*z;bite+=23*z}
  }
 }else if(win){
  const rise=q(.58,1.45)-.39*q(3.83,4.79),roar=B(2.35,2.8,3.51,4.24)
  lo+=4*rise;me+=4*rise;hi+=4*rise;head+=7*rise+4*roar
  dy-=31*rise;bite=11*P(.54,.27)-6*roar;blink=P(.48,.072)
  for(const h of [1.62,2.28]){
   const r=B(h-.31,h,h+.06,h+.38)
   ta+=101*r;tb+=40*r;tc+=47*r;dy+=12*P(h+.045,.073)
  }
  fore=ta>59;shine=B(1.61,2.4,3.74,4.85)
 }else if(lost){
  const bow=.46*q(.55,1.41)-.18*P(1.63,.29)+.54*q(1.76,3.27),shake=sin(23*t)*P(.37,.24)
  lo+=6*bow+2*shake;me+=5*bow;hi-=30*bow+shake;head-=27*bow
  dx+=24*bow;dy+=150*bow+6*P(3.36,.1);bite=25*q(.7,2.48)
  blink=Math.max(P(.45,.11),q(1.55,2.29));ta+=74*q(2.14,3.77);tb+=62*q(2.81,4.18);tc+=51*q(3.31,4.56);fore=ta>55
 }
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('tremormaw-advancing',!!travel)
 }
 function pivot(x,y,v,u=0,w=0){g.translate(x+u,y+w);g.rotate(v*rad);g.translate(-x,-y)}
 function part(k){const s=source[k];g.drawImage(s.img,s.x,s.y)}
 function tail(){
  g.save();pivot(565,440,ta);part('tail');pivot(702,342,tb);part('end');pivot(684,247,tc);part('tip');g.restore()
 }
 g.clearRect(0,0,1100,1000)
 g.save();g.translate(166,116)
 if(!fore)tail()
 part('floor')
 g.save()
 pivot(212,608,lo,0,dy*.4);part('chest');glow(g,236,536,76,.7*shine)
 pivot(357,433,me,dx*.4,dy*.35);part('mid');glow(g,400,389,76,.7*shine)
 pivot(459,303,hi,dx*.36,dy*.25);part('crown');glow(g,350,185,70,.75*shine)
 pivot(283,217,head,dx*.24,0);part('throat');part('skull')
 if(blink>.01){
  const lid=[[104,293],[114,295],[124,292],[131,285],[134,273]].map(([x,y])=>[x,(1-blink)*(293-.72*(x-104))+blink*y])
  poly(g,[[103,292],[135,270],[136,275],...lid.reverse()],'#743119');line(g,lid,'#230d0c',3)
 }
 glow(g,118,286,54,shine)
 pivot(208,303,bite);part('jaw');g.restore()
 if(fore)tail()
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
 if(win){
  for(let j=0;j<36;j++){
   const f=(t*1.16+.618*j)%1
   star(g,384+(j%2?1:-1)*(186+312*sin(j*19)**2+43*f),730-607*f,shine*sin(PI*f)*14)
  }
  const power=B(2.28,2.85,3.95,4.97)
  if(power)for(let j=0;j<8;j++)line(g,Array.from({length:10},(_,k)=>[513+cos(j*2.4)*41*k*power+10*sin(j*k),754+sin(j*2.4)*7*k*power+5*cos(k*3)]),'#ffbe49',6*power)
 }
 if(result)for(const [at,x] of win?[[1.62,751],[2.28,751]]:[[3.2,247],[4.3,820]]){
  const f=(t-at)/.64
  if(f<=0||f>=1)continue
  g.save();g.globalAlpha=1-f
  if(win){
   g.beginPath();g.ellipse(x,755,220*f,44*f,0,0,2*PI);g.strokeStyle='#ffdf90';g.lineWidth=6;g.stroke()
  }
  for(let k=0;k<18;k++)stone(g,x+f*181*sin(k*43),750-4*f*(1-f)*(win?158:75)*sin(k*31)**2,10*sin(k)**2+3)
  g.restore()
 }
 g.restore()
}
function stone(g,x,y,r){
 poly(g,[[x-r,y],[x-.4*r,y-r],[x+r,y-.4*r],[x+.6*r,y+r],[x-.7*r,y+.6*r]],'#81412b')
 poly(g,[[x-r,y],[x-.4*r,y-r],[x+r,y-.4*r],[x,y+.2*r]],'#ffc36c')
}
// Target-space effects. Mirror the incoming path with the attacker's side.
if(window.scanbornMoves)window.scanbornMoves.tremormaw=function(g,title,progress,X,Y){
 const n=moveIndex(title)
 if(n===undefined)return false
 const t=clock(progress*.78,n),h=impacts[n],z=t-h,L=Math.abs(X)
 const q=(a,b)=>wave(t,a,b),power=q(h-.08,h+.09)-q(h+.31,h+.77)
 g.save();g.scale(X<0?-1:1,1)
 function fault(pts,f){
  if(f>0)for(const [w,c] of [[10,'#431f1c'],[6,'#e76318'],[3,'#ffbe29'],[1,'#fffde0']])line(g,pts,c,w*f)
 }
 if(n===0||n===5)for(const beat of n===0?[h]:[h-.35,h]){
  const a=(t-beat+.135)/.448
  if(a<=0||a>=1)continue
  for(let j=-1;j<=1;j++){
   const f=sm(a*1.9),s=beat===h?1:-1
   g.beginPath();g.moveTo(44+j*8,-44*s+8*j)
   g.quadraticCurveTo(44+j*8-56*f,-44*s+j*8+(44*s-30)*f,44+j*8-99*f,-44*s+8*j+88*s*f-60*f*(1-f))
   for(const [w,c] of [[8,'#ff9221'],[3,'#fffac4']]){g.lineWidth=w*sin(PI*a);g.strokeStyle=c;g.stroke()}
  }
 }
 if(n===2)for(let k=0;k<20;k++){
  const f=(t-1.16-.0175*k)/.39
  if(f>0&&f<1){
   const v=sin(PI*f)**2,u=1-k/20
   stone(g,L*u,52+Y*u-19*v,(9+3*sin(k)**2)*v,k)
  }
 }
 if(n===4)for(let k=0;k<9;k++){
  const v=q(.34+.034*k,.99+.016*k)-q(1.14+.024*k,1.43+.024*k)
  if(v>0)stone(g,63*cos(k*2.4),51+6*sin(k)-(126-24*sin(k)**2)*v,(k?10:21)*Math.min(1,4*v))
 }
 if(n===6){
  fault(Array.from({length:1+Math.floor(24*q(1.14,1.48))},(_,k)=>[L*(1-k/24),51+Y*(1-k/24)+3*sin(k*17)]),.67*(q(1.13,1.4)-q(1.82,2.19)))
  if(power>0){
   for(const s of [-1,1]){
    const x=s*(5+12*power)
    const pts=[[x,56],[x+s*52,56],[x+s*47,51-28*power],[x+s*22,52-51*power],[x-s*3,52-25*power]]
    poly(g,pts,'#77382c');poly(g,pts.slice(2).concat([[x+s*22,51-21*power]]),'#e48b42')
    line(g,pts.slice(2),'#ffda73',2)
   }
   glow(g,0,15,71,.84*power)
   fault(Array.from({length:30},(_,k)=>[5*sin(k*8),56-5*k*power]),1.52*power)
  }
 }
 if(power>0&&n===3){
  fault(Array.from({length:25},(_,k)=>[5*sin(k*7),-58+5*k]),power)
  for(let j=0;j<6;j++)fault(Array.from({length:6},(_,k)=>[(j%2?1:-1)*6*k,-29+12*j-3*k+2*sin(j*k)]),.54*power)
 }
 if([1,2,4,6].includes(n)){
  if(power>0)for(let j=0;j<9;j++)fault(Array.from({length:8},(_,k)=>[10*k*cos(2.4*j)*power+3*sin(k*j),53+2*k*sin(j*2.4)*power+2*cos(k*17+j)]),power*.36)
  const f=z/.86
  if(f>0&&f<1)for(let k=0;k<28;k++)stone(g,73*f*sin(k*76),54-4*f*(1-f)*(14+45*sin(k*13)**2),4*sin(PI*f))
  if(n===1&&z>0&&z<.61)for(let j=0;j<3;j++){
   const r=Math.sqrt(z/.61)
   g.beginPath();g.ellipse(0,52,(95-j*12)*r,(19-j*3)*r,0,0,2*PI)
   g.strokeStyle='rgba(255,217,147,'+(1-r)+')';g.lineWidth=3;g.stroke()
  }
 }
 const f=(z+.03)/.39
 if(f>0&&f<1){
  const y=[0,36,32,0,20,0,22][n]
  glow(g,0,y,65,1-f)
  for(let k=0;k<23;k++){
   const a=k*2.4,r=7+f*(34+29*sin(k*12)**2)
   line(g,[[r*cos(a),y+r*sin(a)],[(r+17)*cos(a),y+(r+17)*sin(a)]],'#ffe094',3*(1-f))
  }
  star(g,0,y,42*bell(z-.052,.084))
 }
 g.restore();return true
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.tremormaw-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('tremormaw-advancing')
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
   }catch(err){detach(p);console.warn('Tremormaw static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Tremormaw"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Tremormaw animation unavailable',e)}}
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
 if(p.win){
  const start=audio.currentTime+Math.max(0,2.42/1.65-(performance.now()-p.result)/1000)
  for(const hz of [73,78,145]){
   const osc=audio.createOscillator(),gain=audio.createGain()
   notes.add(osc);osc.type='triangle';osc.frequency.setValueAtTime(hz,start)
   osc.frequency.linearRampToValueAtTime(hz*1.36,start+.31)
   osc.frequency.linearRampToValueAtTime(hz*.81,start+.81)
   gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.045,start+.18)
   gain.gain.linearRampToValueAtTime(0,start+.81)
   osc.connect(gain);gain.connect(audio.destination)
   osc.onended=()=>{osc.disconnect();gain.disconnect();notes.delete(osc)}
   osc.start(start);osc.stop(start+.82)
  }
 }
 const notesAt=p.win?[[1.62,55],[2.28,55],...[294,370,440,587,740,880].map((hz,i)=>[3.08+i*.16,hz])]:
 [[3.25,55],[4.32,55],...[330,247,165].map((hz,i)=>[3.52+i*.45,hz])]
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
