// Monolithorn: one shared texture, independent poses for the two arena slots.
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
 function surface(w=800,h=800){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }


 const body=layers.body=surface()
 body.drawImage(img,0,0,800,800)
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
 cut('body','tail',[[678,462],[707,474],[800,405],[800,599],[716,560],[696,526]])
 cut('body','head',[[0,0],[200,0],[204,277],[248,269],[279,222],[308,216],[355,184],[348,228],[378,205],[369,219],[430,197],[425,211],[469,216],[434,234],[470,250],[434,258],[453,281],[423,283],[397,295],[380,316],[387,354],[366,336],[374,397],[356,371],[348,430],[334,411],[310,460],[310,439],[277,492],[264,537],[206,578],[149,599],[0,610]])
 cut('head','trunk',[[0,179],[167,188],[167,314],[207,330],[242,319],[260,342],[231,387],[218,400],[146,405],[74,394],[71,312],[0,309]])
 cut('trunk','tip',[[0,170],[153,172],[147,321],[126,315],[87,337],[69,332],[0,298]])
 plug(layers.trunk,114,326,29,22,"#514750")
 plug(layers.head,230,359,28,28,"#473641")
 cut('body','far',[[0,501],[225,503],[249,560],[246,595],[226,635],[252,657],[258,800],[0,800]])
 cut('body','arm',[[399,557],[414,507],[435,477],[446,446],[455,468],[471,424],[489,404],[507,430],[525,411],[557,462],[560,504],[541,539],[566,581],[625,625],[647,800],[392,800],[453,678],[409,629]])
 cut('body','hind',[[567,591],[608,538],[631,490],[661,472],[721,557],[800,564],[800,800],[638,800],[617,636]])
 cut('body','back',[[282,733],[356,591],[403,633],[409,640],[441,731]])
 plug(layers.body,343,390,101,152,"#653b2a")
 plug(layers.body,475,485,78,78,"#392026")
 plug(layers.body,600,495,35,28,"#43343a")
 plug(layers.far,198,573,56,58,"#44261f")
 plug(layers.arm,493,468,49,44,"#663926")
 plug(layers.back,393,630,30,40,"#312432")
 plug(layers.hind,637,529,47,49,"#603524")
 paint(layers.body,[[563,478],[629,464],[635,514],[597,544],[552,530]],'#40313a','destination-over')
 paint(layers.body,[[383,468],[546,410],[582,507],[548,579],[474,575],[429,629],[398,590]],'#311f26','destination-over')
 paint(layers.body,[[183,562],[253,461],[248,528],[260,507],[228,577],[227,546]],'#673421','destination-over')
 paint(layers.body,[[175,562],[232,440],[306,420],[290,515],[261,589],[195,601]],'#44221d','destination-over')
 paint(layers.body,[[279,251],[372,229],[352,247],[427,228],[394,255],[467,251],[409,297]],'#8a4931','destination-over')
 paint(layers.body,[[259,283],[320,248],[423,225],[464,252],[466,323],[301,366]],'#663527','destination-over')
 paint(layers.body,[[244,324],[279,244],[348,201],[392,191],[485,219],[468,359],[280,431],[238,572],[185,562]],'#422735','destination-over')
 paint(layers.head,[[158,418],[196,381],[155,426]],'#482928','destination-over')
 paint(layers.head,[[167,423],[179,373],[209,375],[198,413],[180,439]],'#e0ba91','destination-over')
 paint(layers.head,[[147,426],[173,369],[234,342],[246,389],[189,411],[155,429]],'#482928','destination-over')
 plug(layers.trunk,114,322,30,23,"#4c434c")
 paint(layers.body,[[369,533],[419,529],[463,644],[429,672],[401,609]],'#372124','destination-over')
 paint(layers.body,[[259,296],[325,191],[350,191],[399,185],[450,220],[449,286],[332,319]],'#502b21','destination-over')
 paint(layers.arm,[[419,612],[458,594],[483,679],[437,690]],'#372936','destination-over')
 paint(layers.head,[[166,406],[179,365],[230,321],[252,312],[258,350],[194,397]],'#553329','destination-over')
 // Keep the connected layer at each joint. Remove stray pixels from neighbouring layers.
 const queue=new Int32Array(800*800)
 const seeds={"tail":[758,500],"back":[388,690],"hind":[646,569],"far":[148,698],"body":[354,445],"arm":[483,594],"head":[316,291],"trunk":[122,352],"tip":[69,240]}
 const parts={}
 for(const [key,part] of Object.entries(layers)){
  const data=part.getImageData(0,0,800,800),pixels=data.data
  const [cx,cy]=seeds[key],seen=new Uint8Array(queue.length)
  let end=1
  queue[0]=cy*800+cx;seen[queue[0]]=1
  const neighbours=[-801,-800,-799,-1,1,799,800,801]
  for(let i=0;i<end;i++){
   const a=queue[i]
   for(let j=0;j<8;j++){
    const b=a+neighbours[j]
    if(!seen[b]&&pixels[b*4+3]>10){queue[end++]=b;seen[b]=1}
   }
  }
  if(end<300)throw Error('Missing Monolithorn layer '+key)
  for(let i=0;i<seen.length;i++)if(!seen[i])pixels[i*4+3]=0
  part.putImageData(data,0,0)
  let l=800,r=0,u=800,b=0
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
   const x=(i>>2)%800,y=(i/3200)|0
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
 f.addColorStop(.44,'rgba(255,159,52,'+.42*opacity+')')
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


const titles=["monolith smash","surge slam","mountain quake","rift breaker","continental crush","monolith barrier","bedrock bastion"]
const impacts=[1.35,1.52,1.46,1.32,1.57,1.5,1.69]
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
 const a=t*PI/4,idle=!result&&!attack&&!defending
 let dx=2*sin(a),dy=-4*sin(2*a),lean=0,tilt=1.8*sin(2*a-.6),sway=5*sin(a),curl=6*sin(a-.6)
 let wag=10*sin(2*a)+6*sin(4*a),blink=Math.max(P(1.86,.065),P(5.27,.08),P(5.56,.065))
 let travel=0,shine=0,fall=0,step=0,stamp=0,farstep=0,hop=0,protect=0
 const hit=impacts[n]
 if(attack){
  const prep=B(.16,hit-.54,hit-.39,hit-.04),drive=B(hit-.4,hit,hit+.08,hit+.53)
  shine=prep*.56+drive
  tilt+=[-10,-7,8,-15,13,7,-6][n]*prep+[11,8,-10,14,-15,-9,-6][n]*drive
  sway+=[-22,-13,22,-30,21,12,-13][n]*prep+[19,15,-23,22,-28,-13,23][n]*drive
  curl+=-15*prep+16*drive
  lean+=3*prep-[3,4,3,2,5,2,1][n]*drive
  dy+=12*prep+15*P(hit+.15,.18)
  dx+=18*prep-23*drive
  if([0,1,3,4].includes(n)){
   const rush=B(hit-.64,hit,hit+.24,2.78)
   travel=(p.gap||0)*rush*[.96,.93,0,1.05,.86][n]
   step=sin(4*PI*rush);stamp=55*Math.max(step,0);farstep=49*Math.max(-step,0)
   hop=(n===1?78:n===4?34:11)*B(hit-.52,hit-.28,hit-.22,hit)
   dy-=hop
  }else{
   stamp=[0,0,112,0,0,56,82][n]*B(.46,hit-.36,hit-.2,hit-.035)
   if(n===6)farstep=64*B(.14,.49,.57,.76)
   dy+=18*P(hit,.134)-10*prep
  }
 }else if(defending){
  const hold=(block||p.protectedHit||p.fire)?B(.32,.97,1.94,2.6):0
  const shock=hitNow?P(1.52,.126)*(p.fire?.09:p.force):0
  tilt+=-8*hold+12*shock
  sway+=-18*hold+21*shock+(p.fire?26*P(.71,.2):0)
  curl+=-13*hold+15*shock;dy+=15*hold-7*shock;dx+=46*shock-11*hold
  lean+=4*shock-2*hold;blink=Math.max(blink,P(1.48,.11));shine=.44*hold
  if(hold&&!p.shield&&!p.fire){stamp=42*P(.51,.146);protect=hold}
 }else if(win){
  const call=B(1.48,2.11,3.54,4.68)
  stamp=89*B(.12,.57,.68,.86);farstep=70*B(.88,1.23,1.28,1.48)
  dy+=17*(P(.92,.13)+P(1.53,.13))-10*call
  tilt+=9*call-5*P(1.4,.2);sway+=21*call;curl+=18*call;shine=call
  wag+=16*sin(7*t)*call
 }else if(lost){
  fall=.34*q(.52,1.14)+.66*q(2.22,3.18)
  dy+=87*fall;lean-=6*fall;tilt-=13*fall;sway-=27*fall;curl-=28*fall
  blink=Math.max(blink,q(.73,1.12));wag=wag*(1-fall)+21*fall
 }
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('monolithorn-advancing',!!travel)
 }
 function part(k){const s=source[k];g.drawImage(s.img,s.x,s.y)}
 function pivot(x,y,a,dx=0,dy=0){g.translate(x+dx,y+dy);g.rotate(a);g.translate(-x,-y)}
 function glint(x,y,k){
  const f=shine*.66+.65*Math.max(0,cos(t*PI*1.5-1.75*k))**24
  if(f>.01){glow(g,x,y,59,.6*f);star(g,x,y,18*f)}
 }
 g.clearRect(0,0,1100,1000)
 g.save();g.translate(550,500);g.scale(.91,.91);g.translate(-400,-400)
 if(win||(attack&&n>=5)){
  const f=win?B(1.33,2.26,3.68,5.06):B(.46,1.25,2.14,2.77)
  for(let i=0;i<5;i++)spire(g,-48+224*i,730,f*(594+252*sin(PI*i/4)),119,n===5&&!win)
 }
 function limb(k,x,y,angle,u,v){
  g.save();pivot(x,y,angle*rad,u,v);part(k)
  if(k==='arm')glint(485,558,3)
  g.restore()
 }
 g.save();pivot(450,480,lean*rad,dx,dy);limb('tail',687,494,wag,0,0);g.restore()
 limb('back',395,615,14*step-23*fall,dx*.3,-Math.max(0,step)*36-hop+26*fall)
 limb('hind',652,512,-13*step-13*fall,dx*.4,-Math.max(0,-step)*49-hop+62*fall)
 limb('far',206,545,-14*step+farstep*.23+12*fall,dx*.33,-farstep-hop+40*fall)
 g.save();pivot(450,480,lean*rad,dx,dy);part('body')
 glint(540,150,0);glint(283,185,2)
 if(attack&&n>=5)for(const [x,y] of [[313,69],[564,11]]){
  glow(g,x,y,148,.7*shine);star(g,x,y,47*shine)
 }
 g.restore()
 limb('arm',493,470,13*step+stamp*.18+14*fall,dx*.45,-stamp-hop+16*fall)
 g.save();pivot(450,480,lean*rad,dx,dy);pivot(336,386,tilt*rad);part('head');glint(363,251,1)
 if(blink>.01){
  const lid=[[263,326,326],[270,322,331],[279,317,330],[286,314,325],[291,312,312]].map(([x,y,z])=>[x,y+(z-y)*blink])
  poly(g,[[263,326],[291,310],...lid.reverse()],'#743a24');line(g,lid,'#271722',4)
 }
 pivot(236,360,sway*rad);part('trunk');pivot(113,323,curl*rad);part('tip')
 if(win)for(let j=0;j<4;j++){
  const f=(t-2.06-j*.31)/.78
  if(f>0&&f<1){
   g.beginPath();g.arc(38,239,270*f,2.55,4.25)
   g.strokeStyle='rgba(255,224,166,'+(1-f)+')';g.lineWidth=8;g.stroke()
  }
 }
 g.restore()
 if(attack&&n>=5){
  const f=B(.66,1.25,2.09,2.68)
  if(f)for(let j=0;j<3;j++){
   g.beginPath();g.arc(400,396,449*f+12*j,1.89,4.28)
   g.strokeStyle=n===5?'#8af5ff':'#ffe285';g.lineWidth=11-j;g.stroke()
  }
 }
 if(win){
  for(const [x,z] of [[493,.86],[158,1.48]])spray(g,x,765,(t-z)/.7,211)
  for(let j=0;j<64;j++){
   const u=(t-1.35-j*.039)/1.49
   if(u>0&&u<1)star(g,384+495*sin(j*26)+31*u,624-645*u,17*sin(PI*u))
  }
 }
 if(lost){spray(g,146,622,(t-1.14)/.69,154);spray(g,271,650,(t-3.18)/.83,232);spray(g,791,609,(t-3.09)/.74,164)}
 if(defending&&(block||p.protectedHit||p.fire)){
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
function stone(g,x,y,r,a){
 if(r<=0)return
 g.save();g.translate(x,y);g.rotate(a);g.scale(r,r)
 poly(g,[[-1,.25],[-.4,-.9],[.55,-.67],[.9,.4],[.1,.97]],'#54271c')
 poly(g,[[-1,.25],[-.4,-.9],[.55,-.67],[-.21,.13]],'#ffc680')
 poly(g,[[.55,-.67],[.9,.4],[.1,.97],[-.21,.13]],'#aa5b32')
 g.restore()
}
function spray(g,x,y,f,r){
 if(f<=0||f>=1)return
 for(let j=0;j<26;j++)stone(g,x+f*r*sin(76*j),y-3*f*(1-f)*r*sin(j*31)**2,5*sin(f*PI)*r/95,j+f*7)
}
function spire(g,x,y,h,w,blue=false){
 if(h<1)return
 const c=blue?'#8af5ff':'#ffe285',r=Math.min(w*.55,h*.13)
 g.save();g.translate(x,y)
 poly(g,[[-w,0],[-.8*w,-.82*h],[0,-h],[.83*w,-.84*h],[w,0]],'#443e50')
 g.strokeStyle='#221d2b';g.lineWidth=.05*w;g.stroke()
 poly(g,[[-w,0],[-.8*w,-.82*h],[0,-h],[0,0]],'#b4a09b')
 poly(g,[[-.8*w,-.82*h],[0,-h],[.83*w,-.84*h],[0,-.75*h]],c)
 line(g,[[0,-.79*h],[0,0]],c,.08*w)
 g.translate(0,-.55*h);poly(g,[[0,-r],[r,0],[0,r],[-r,0]],'#534356');g.strokeStyle=c;g.stroke()
 g.restore()
}
// Draw in target coordinates with the source on the right.
if(window.scanbornMoves)window.scanbornMoves.monolithorn=function(g,title,progress,X,Y){
 const n=moveIndex(title)
 if(n===undefined)return false
 const t=clock(.78*progress,n),hit=impacts[n],z=t-hit,L=Math.abs(X)
 const q=(l,r)=>wave(t,l,r),B=(a,b,c,d)=>q(a,b)-q(c,d),power=B(hit-.08,hit+.093,hit+.35,hit+.81)
 g.save();g.scale(X<0?-1:1,1)
 function pulse(x,y,f,w,h){
  if(f<=0||f>=1)return
  const a=1-(1-f)**3
  for(let j=0;j<2;j++){
   g.beginPath();g.ellipse(x,y,w*a*(1-j*.12),h*a,0,0,2*PI)
   g.strokeStyle='rgba(255,201,109,'+(1-f)+')';g.lineWidth=2-j;g.stroke()
  }
 }
 if(n===0||n===3){
  for(let j=0;j<3;j++){
   const f=(z+.24-.035*j)/.46
   if(f<=0||f>=1)continue
   const a=1.12-2.28*f
   g.beginPath();g.arc(50,8+j*6,68,PI-a-1.38*sin(PI*f),PI-a)
   g.lineWidth=9*sin(PI*f);g.strokeStyle=n===0?'#ffaf37':'#8bdfff';g.stroke()
   g.lineWidth=3*sin(PI*f);g.strokeStyle='#fffdec';g.stroke()
  }
  if(n===3&&z>-.04&&z<.38)for(let j=0;j<8;j++){
   const f=(z+.04)/.42,x=16+46*f*cos(j*2.4),y=52*f*sin(j*2.4)
   poly(g,[[x,y],[x+13*cos(j),y+12*sin(j)],[x-6,y+4]],'rgba(143,235,255,'+(1-f)+')')
  }
 }else if(n!==5){
  for(let j=0;j<3;j++)pulse(24,49,(z+.045-.084*j)/.69,97,18)
  if(n===4){
   const f=B(hit-.65,hit,hit+.09,hit+.55)
   for(const side of [-1,1])spire(g,side*(70-48*f),52,93*f,24)
  }
  if(n===2||n===6)for(let j=0;j<10;j++){
   const f=(z+.17-j*.038)/.76
   if(f>0&&f<1)spire(g,81-16*j,53,(36+26*sin(j)**2)*sin(PI*f)**.6,9)
  }
 }
 if(n>=5)for(let j=0;j<3;j++){
  const f=(z+.36-.068*j)/.48
  if(f>0&&f<1){
   const x=Math.max(0,L-56)*(1-f),y=Y*(1-f)+15*(j-1)
   line(g,[[x,y],[x+36,y]],n===5?'#8af5ff':'#ffe285',2);star(g,x,y,7)
  }
 }
 spray(g,0,52,(z+.03)/.77,71)
 if(z>-.02&&z<.39){
  const f=(z+.02)/.41,y=[11,34,0,9,43,0,9][n]
  glow(g,0,y,59,1-f);star(g,0,y,32*bell(z-.054,.079))
  for(let j=0;j<23;j++){
   const r=9+f*(36+38*sin(51*j)**2),a=j*2.4,b=r+21*(1-f)
   line(g,[[r*cos(a),y+r*sin(a)],[b*cos(a),y+b*sin(a)]],'rgba(255,223,139,'+(1-f)+')',1.5)
  }
 }
 g.restore();return true
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.monolithorn-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('monolithorn-advancing')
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
   }catch(err){detach(p);console.warn('Monolithorn static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Monolithorn"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Monolithorn animation unavailable',e)}}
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
 if(n===2||n===6){for(let i=0;i<11;i++)cue(p,72+i%4*9,.11+i*.047)}
 else if(n===5){for(let i=0;i<4;i++)cue(p,659*2**(i/3),.34+i*.04)}
 else if(n!==5)for(let i=0;i<3;i++)cue(p,118,.30-i*.055)
 for(let i=0;i<5;i++)cue(p,385*2**(((n+3*i)%13)/12),.34+i*.018)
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
   notes.add(osc);osc.type='triangle';osc.frequency.setValueAtTime(126*scale,start)
   for(const [at,hz] of [[.24,95],[.62,105],[1.46,84],[1.82,71],[2.29,57]])osc.frequency.linearRampToValueAtTime(hz*scale,start+at/1.65)
   gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(volume,start+.57);gain.gain.linearRampToValueAtTime(0,start+1.39)
   osc.connect(gain);gain.connect(audio.destination)
   osc.onended=()=>{osc.disconnect();gain.disconnect();notes.delete(osc)}
   osc.start(start);osc.stop(start+1.4)
  }
 }
 const notesAt=p.win?[[0.86,55],[1.48,55],...[440,659,880,1109,1318,1760].map((hz,i)=>[3.16+i*.166,hz])]:
 [[1.14,55],[3.18,55],...[440,330,247].map((hz,i)=>[1.16+i*.92,hz])]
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
   p.fire=0;p.attack=performance.now()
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

