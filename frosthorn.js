// Frosthorn: one shared texture, independent poses for the two arena slots.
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
  g.fillStyle=c;g.fill();g.strokeStyle='#212137';g.lineWidth=3;g.stroke()
 }
 cut("body","tail",[[515, 295], [533, 232], [768, 210], [768, 503], [615, 482], [615, 414], [604, 387], [568, 359], [554, 352], [548, 323], [531, 305]])
 cut("body","head",[[0, 0], [508, 0], [529, 192], [469, 209], [467, 197], [455, 251], [429, 296], [378, 337], [325, 345], [278, 324], [262, 283], [273, 312], [247, 322], [226, 353], [197, 359], [192, 377], [165, 368], [139, 335], [84, 348], [0, 317]])
 cut("body","top0",[[0, 498], [130, 493], [155, 513], [191, 541], [213, 554], [215, 768], [0, 768]])
 cut("body","top2",[[245, 607], [322, 587], [334, 532], [364, 532], [391, 586], [399, 666], [332, 715], [244, 717]])
 cut("body","top3",[[471, 493], [506, 433], [548, 379], [562, 342], [768, 359], [768, 768], [578, 768], [557, 556]])
 cut("body","top1",[[320, 482], [350, 476], [384, 446], [405, 411], [424, 355], [515, 428], [457, 494], [558, 671], [535, 768], [414, 768], [360, 610], [335, 537], [329, 511]])
 plug(layers.body,224,284,102,109,'#c6cae6')
 plug(layers.body,334,239,116,89,'#abaed2')
 plug(layers.body,388,263,87,99,'#b3b6db')
 plug(layers.body,414,314,66,78,'#b9bcd9')
 layers.torso=surface();layers.torso.globalCompositeOperation='destination-over'
 plug(layers.torso,455,417,147,79,'#5683c5')
 plug(layers.torso,256,425,136,102,'#84a8d5')
 plug(layers.torso,507,365,79,73,'#b6bfe0')
 layers.tail.clearRect(0,0,540,316)
 plug(layers.tail,587,387,53,51,'#999bca')
 cut("top0","low0",[[0, 610], [92, 602], [116, 567], [157, 561], [199, 592], [768, 598], [768, 768], [0, 768]])
 plug(layers.top0,134,586,39,31,'#adbfe3')
 plug(layers.top0,181,495,54,41,'#adbfe3')
 plug(layers.top0,155,530,39,50,'#adbfe3')
 plug(layers.low0,134,586,27,23,'#adbfe3')
 cut("top1","low1",[[0, 581], [391, 573], [415, 538], [456, 532], [498, 563], [768, 569], [768, 768], [0, 768]])
 plug(layers.top1,433,557,39,31,'#e3e6f6')
 plug(layers.top1,378,464,51,55,'#e3e6f6')
 plug(layers.top1,415,495,32,64,'#e3e6f6')
 plug(layers.low1,433,557,27,23,'#e3e6f6')
 cut("top2","low2",[[0, 604], [307, 596], [331, 561], [372, 555], [414, 586], [768, 592], [768, 768], [0, 768]])
 plug(layers.top2,349,580,25,31,'#686b97')
 plug(layers.top2,386,506,42,38,'#686b97')
 plug(layers.top2,360,550,29,46,'#686b97')
 plug(layers.low2,349,580,22,23,'#686b97')
 cut("top3","low3",[[0, 574], [594, 566], [618, 531], [659, 525], [701, 556], [768, 562], [768, 768], [0, 768]])
 plug(layers.top3,636,550,39,31,'#b3c5e6')
 plug(layers.top3,553,434,62,57,'#b3c5e6')
 plug(layers.top3,598,510,46,47,'#b3c5e6')
 plug(layers.low3,636,550,27,23,'#b3c5e6')
 // Keep the connected layer at each joint. Remove stray pixels from neighbouring layers.
 const queue=new Int32Array(768*768)
 const seeds={"torso": [256, 425], "body": [222, 414], "tail": [621, 362], "head": [330, 190], "top0": [170, 500], "low0": [81, 686], "top1": [397, 477], "low1": [468, 677], "top2": [386, 506], "low2": [316, 649], "top3": [553, 438], "low3": [698, 673]}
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
  if(end<300)throw Error('Missing Frosthorn layer '+key)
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
 g.fillStyle='#fff9b7';g.fill()
}


const titles=['frost nip','surge slam','snow puff','rift breaker','rime break','frost armour','hoarfrost stampede']
const impacts=[1.22,1.39,1.53,1.29,1.39,1.52,1.72]
const hips=[[181,495],[378,464],[386,506],[553,434]]
const knees=[[134,586],[433,557],[349,580],[636,550]]
const feet=[[65,705],[469,724],[302,672],[701,688]]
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
 const cycle=(now-p.start)*PI/4000,breath=sin(2*cycle)
 let dx=-2*sin(cycle),dy=-5*breath,pitch=-.55*breath
 let tilt=1.3*sin(cycle)-3*P(3,.62)+2.8*P(6,.6)
 let wag=3*sin(2*cycle)+8*P(2.8,.23)-5*P(3.14,.24)+5*P(6,.33)
 let blink=Math.max(P(1.83,.075),P(5.6,.08),P(5.94,.065))
 const steps=[[0,0],[0,0],[0,0],[0,0]]
 let shine=0,travel=0,protect=0,fall=0
 if(attack){
  const hit=impacts[n],charge=B(.17,.57,.68,hit-.08),strike=B(hit-.33,hit,hit+.08,hit+.58)
  travel=((p.gap||0)+Math.sign(p.gap||0)*(p.width||0)*.18)*B(.58,hit,hit+.21,2.56)*[.95,.81,.09,.91,.88,.15,1][n]
  dx+=20*charge-30*strike;dy+=14*charge;wag+=charge*11-strike*12
  tilt+=charge*[7,10,-10,-16,-19,-6,-16][n]+strike*[-13,-24,13,-8,30,8,-11][n]
  pitch+=charge*[1,4,-2,-4,-6,-3,-4][n]+strike*[-3,-7,3,-5,6,1,-5][n]
  dy+=[4,40,-11,10,-28,8,11][n]*strike
  shine=B(.38,.96,hit+.16,hit+.8)
  const run=B(.51,.73,hit-.18,hit+.01)+B(hit+.21,hit+.37,2.31,2.58)
  if(n!==2&&n!==5){
   const phase=2*PI*(t-.54)*(n===6?3.1:2.24)
   dy-=run*14*sin(phase*2)**2
   for(let j=0;j<4;j++){
    const ph=phase+[0,PI,PI+.61,.61][j]
    steps[j]=[run*31*cos(ph)*(t<hit?1:-1),-run*Math.max(0,sin(ph))*54]
   }
  }
  if(n===1||n===5){
   const lift=B(.27,.82,hit-.27,hit)
   steps[0]=[lift*33,-lift*83];steps[1]=[-lift*51,-lift*(n===1?85:40)]
  }
  blink=P(hit+.055,.058)
 }else if(defending){
  const hold=B(.26,.88,1.86,2.47),r=hitNow?p.force*B(1.4,1.52,1.61,2.1):0
  dx+=37*r;dy+=15*r;pitch+=3*r;tilt+=13*r-4*P(2.08,.16);blink=P(1.49,.088)
  if(block||p.protectedHit){
   if(p.fire){tilt+=10*P(.61,.18)-19*P(.99,.21);steps[0]=[19*P(.69,.2),-60*P(.69,.19)]}
   else if(p.shield){shine=hold;tilt-=8*hold;dx-=8*hold}
   else {protect=hold;tilt-=27*hold;dy+=28*hold;pitch-=5*hold;dx-=21*hold}
  }
  wag-=17*r
 }else if(win){
  const proud=B(.44,1.04,3.8,4.81)+.34*q(4.1,5)
  tilt+=16*proud;pitch+=4*proud;shine=B(.79,1.41,3.21,4.49)
  for(const [j,h] of [1.52,2.22].entries()){
   const lift=B(h-.5,h-.23,h-.18,h)
   steps[j]=[(j===0?31:-55)*lift,-86*lift];dy+=24*P(h+.05,.12);tilt-=12*P(h+.04,.14)
  }
  wag+=9*sin(6*t)*proud;blink=P(2.22,.084)
 }else if(lost){
  fall=.5*q(.4,1.4)-.16*P(1.66,.22)+.5*q(1.82,3.1)+.16*q(2.98,3.65)
  dy+=145*fall;dx+=14*fall;tilt-=18*fall;pitch-=7*fall;wag+=22*fall;blink=Math.max(blink,q(1.09,1.84))
 }
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('frosthorn-advancing',!!travel)
 }
 function part(k){const s=source[k];g.drawImage(s.img,s.x,s.y)}
 function pivot(x,y,a,dx=0,dy=0){g.translate(x+dx,y+dy);g.rotate(a);g.translate(-x,-y)}
 const ang=pitch*rad
 function torso(){pivot(396,414,ang,dx,dy)}
 function glint(x,y,k){
  const f=shine*.66+.65*Math.max(0,cos(t*PI*1.5-1.75*k))**24
  if(f>.01){glow(g,x,y,64,.64*f);star(g,x,y,22*f)}
 }
 // Keep each hoof planted between strides. Fold the knee around its own hinge on defeat.
 function leg(j){
  const [X,Y]=hips[j],[U,V]=knees[j],[W,H]=feet[j],[du,dv]=steps[j]
  const u=396+dx+(X-396)*cos(ang)-(Y-414)*sin(ang),v=414+dy+(X-396)*sin(ang)+(Y-414)*cos(ang)
  const bend=(j%2?-1:1)*(Math.max(0,v-Y)*.42-dv*.45)
  const bx=U+.45*(u-X)+du*.54+bend,by=V+.51*(v-Y+dv)
  const angle=lost?[-22,18,-22,23][j]*fall*rad:Math.atan2(by-v,bx-u)-Math.atan2(V-Y,U-X)
  g.save();pivot(X,Y,angle,u-X,v-Y);part('top'+j)
  if(j===3)glint(599,421,4)
  g.restore();g.save()
  if(lost){
   const xx=u+(U-X)*cos(angle)-(V-Y)*sin(angle),yy=v+(U-X)*sin(angle)+(V-Y)*cos(angle)
   const goal=H+([722,730,678,687][j]-H)*Math.min(1,fall)
   const turn=Math.acos(Math.max(-1,Math.min(1,(goal-yy)/Math.hypot(W-U,H-V))))*(j%2?-1:1)
   pivot(U,V,turn-Math.atan2(U-W,H-V),xx-U,yy-V)
  }else pivot(W,H,Math.atan2(H+dv-by,W+du-bx)-Math.atan2(H-V,W-U),du,dv)
  part('low'+j);g.restore()
 }
 g.clearRect(0,0,1100,1000);g.save();g.translate(166,116)
 if(win)for(let j=0;j<12;j++){
  const v=B(1.49+.061*j,1.74+.061*j,3.47+.052*j,4.84)
  ice(g,44+62*j,739,v*(127+271*cos(j*.47)**2),43*v,.082*(j-5))
 }
 leg(2);leg(0);g.save();torso();part('torso');pivot(569,379,wag*rad);part('tail');g.restore()
 leg(3);leg(1);g.save();torso();part('body');glint(205,466,2)
 pivot(273,302,tilt*rad);part('head')
 glint(315,62,0);glint(383,323,1);glint(119,61,3)
 const f=Math.min(1,blink*1.29)
 if(f>.02){
  const lid=[[123,270,274],[134,266,281],[147,259,281],[160,253,279],[169,248,267]].map(([x,y,z])=>[x,y+(z-y)*f])
  poly(g,[[121,270],[168,245],[167,264],...lid.reverse()],'#dfdff5')
  line(g,lid,'#171632',6)
 }
 if(!defending&&!attack)for(const start of win?[2.67]:lost?[3.67]:[1.2,5.12]){
  const r=(t-start)/(lost?1.8:1.33)
  if(r<=0||r>=1)continue
  for(let j=0;j<20;j++){
   g.fillStyle='rgba(196,244,255,'+(.14*(1-r))+')'
   g.beginPath();g.ellipse(66-(172+54*cos(j*73))*r,303+r*(-68+52*sin(j*37)),44*sin(PI*r),30*sin(PI*r),0,0,2*PI);g.fill()
  }
 }
 g.restore()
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
 if(attack&&n===5)for(let j=0;j<9;j++){
  const a=PI*(.6+.1*j),v=B(1.19+.037*j,1.54+.037*j,2.14,2.58)
  ice(g,384+361*cos(a),381+304*sin(a),148*v,44*v,a+PI*.5)
 }
 if(win){
  for(let j=0;j<55;j++){
   const a=(t-1.45-j*.033)/1.94
   if(a>0&&a<1)star(g,384+462*sin(42*j)*a**.45,755-a*(365+341*cos(j)**2),sin(PI*a)*20)
  }
  for(const [j,h] of [1.52,2.22].entries()){
   const a=(t-h)/.7
   if(a>0&&a<1){
    g.beginPath();g.ellipse(feet[j][0],feet[j][1]+20,239*a,46*a,0,0,2*PI)
    g.strokeStyle='rgba(166,249,255,'+(1-a)+')';g.lineWidth=8;g.stroke()
   }
  }
 }
 if(lost)for(const x of [113,644])spray(g,x,743,(t-3.03)/.82,146)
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
if(window.scanbornMoves)window.scanbornMoves.frosthorn=function(g,title,progress,X,Y){
 const n=moveIndex(title)
 if(n===undefined)return false
 const t=clock(.78*progress,n),hit=impacts[n],z=t-hit,L=Math.abs(X)
 const q=(l,r)=>wave(t,l,r),B=(a,b,c,d)=>q(a,b)-q(c,d),power=B(hit-.08,hit+.093,hit+.35,hit+.81)
 g.save();g.scale(X<0?-1:1,1)
 if(n===0)for(const side of [-1,1])for(let k=0;k<5;k++){
  const v=B(.94,1.13,1.25,1.52)
  ice(g,-28+14*k,side*(23+22*B(.89,1.06,1.07,1.24)+4*cos(k*2)),v*(20+8*(k%2)),6*v,side===1?0:PI)
 }
 if(n===1&&z>0&&z<.7){
  const a=(z/.7)**.55
  for(let k=0;k<3;k++){
   g.beginPath();g.ellipse(8,48,(87-11*k)*a,16*a,0,0,PI*2)
   g.strokeStyle='rgba(168,248,255,'+(1-a)+')';g.lineWidth=3;g.stroke()
  }
  for(let k=0;k<9;k++)ice(g,-50+14*k,52+6*sin(k*3),power*(21+16*sin(k)**2),7*power,.12*(k-4))
 }
 if(n===2||n===5){
  for(let k=0;k<31;k++){
   const a=(t-.84-k*.009)/.59
   if(a<=0||a>=1)continue
   const v=sin(PI*a),x=(L-51)*(1-a),y=(Y-14)*(1-a)-22*v+sin(k*93)*a*31
   if(n===2){
    g.fillStyle='rgba(184,236,255,'+.6*v+')';g.beginPath();g.arc(x,y,(7+11*sin(k)**2)*v,0,2*PI);g.fill();star(g,x,y,5*v)
   }else if(k%3===0)ice(g,x,y,24*v,5*v,-PI*.52)
  }
  if(n===2)for(let k=0;k<46;k++){
   const a=(z+.14-k*.003)/.66
   if(a>0&&a<1)star(g,a*69*cos(7*k),54*a*sin(7*k)+30*a*a,sin(a*PI)*(3+4*sin(k)**2))
  }
 }
 if(n===3&&power)for(let j=0;j<8;j++){
  const pts=Array.from({length:10},(_,k)=>[power*6*k*cos(j*.785)+2*sin(k*16),power*6*k*sin(j*.785)+3*sin(k*72+j)])
  line(g,pts,'#186dbe',4*power);line(g,pts,'#c9ffff',1.5*power)
 }
 if(n===4){
  for(let k=0;k<6;k++){
   const h=B(1.26+.033*k,1.43+.033*k,1.77+.028*k,2.18)
   ice(g,48-k*17,54,h*(58+39*sin(k*.68)**2),13*h,-.39+.053*k)
  }
  const a=(z+.19)/.56
  if(a>0&&a<1)for(const [w,col] of [[10,'#159aee'],[6,'#87e8ff'],[2,'white']]){
   g.beginPath();g.arc(44,39,88,PI,PI+2.1*a);g.strokeStyle=col;g.lineWidth=w*sin(PI*a);g.stroke()
  }
 }
 if(n===6){
  for(let k=0;k<11;k++){
   const v=B(1.03+.061*k,1.24+.061*k,1.85+.028*k,2.47),f=1-k/10
   ice(g,L*f-34,51+Y*f,v*(27+22*sin(k*53)**2),11*v,.42)
  }
  for(let k=0;k<4;k++){
   const u=(t-.71-k*.115)/.89
   if(u>0&&u<1)for(const sign of [-1,1]){
    const pts=Array.from({length:18},(_,j)=>[(L+34)*(1-u)-24+sign*12*cos(j*.17),40+Y*(1-u)-13*sin(7*u+k)-12*sin(j*.17)])
    line(g,pts,'#6edefc',5*sin(PI*u));line(g,pts,'#eaffff',2*sin(PI*u))
   }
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
style.textContent='.battle-stage-3d .battle-monster.frosthorn-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('frosthorn-advancing')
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
   }catch(err){detach(p);console.warn('Frosthorn static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Frosthorn"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Frosthorn animation unavailable',e)}}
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
 const notesAt=p.win?[[1.52,55],[2.22,55],...[440,659,880,1109,1318,1760].map((hz,i)=>[2.26+i*.166,hz])]:
 [[3.05,55],...[440,330,247].map((hz,i)=>[1.16+i*.92,hz])]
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

