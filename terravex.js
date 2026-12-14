// Terravex: one shared texture, independent poses for the two arena slots.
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
 function surface(w=512,h=768){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }

 const body=layers.base=surface()
 body.drawImage(img,128,0,512,768,0,0,512,768)
 function cut(key,name,points){
  const src=layers[key],dst=layers[name]=surface()
  poly(dst,points,'black');dst.globalCompositeOperation='source-in'
  dst.drawImage(src.canvas,0,0);dst.globalCompositeOperation='destination-over'
  src.save();src.globalCompositeOperation='destination-out'
  poly(src,points,'black');src.restore()
 }
 body.globalCompositeOperation='destination-over'
 cut("base","tail",[[278,168],[512,164],[512,462],[300,457],[291,438],[296,432],[319,427],[313,406],[306,390],[303,379]])
 poly(layers.tail,[[285,370],[306,374],[317,419],[297,438],[272,429]],"#c58249")
 cut("base","neck",[[0,0],[327,0],[314,151],[156,330],[166,349],[175,357],[185,362],[169,373],[187,373],[209,366],[198,383],[182,392],[194,396],[179,405],[156,405],[170,429],[157,431],[143,427],[144,447],[129,436],[131,466],[0,470]])
 cut("neck","head",[[0,0],[340,0],[291,137],[189,135],[169,124],[159,130],[167,134],[145,133],[130,141],[113,145],[75,172],[0,170]])
 poly(layers.neck,[[127,139],[137,120],[166,110],[178,136],[161,154]],"#582e1f")
 poly(layers.neck,[[130,140],[136,122],[163,111],[172,139],[149,154]],"#fee0b1")
 poly(layers.neck,[[157,115],[166,112],[177,136],[172,142]],"#db9d65")
 cut("base","rear",[[0,458],[121,462],[137,466],[156,477],[184,484],[193,475],[211,480],[201,457],[200,438],[236,437],[265,439],[279,435],[278,468],[324,505],[412,768],[0,768]])
 poly(layers.rear,[[140,466],[147,437],[177,429],[211,457],[208,479],[177,478],[160,480]],"#a86542")
 poly(layers.rear,[[198,425],[264,423],[281,445],[254,474],[215,476]],"#e0a160")
 poly(layers.base,[[114,381],[128,355],[166,350],[199,372],[190,426],[140,461],[117,439]],"#874127")
 poly(layers.base,[[115,386],[130,355],[166,353],[201,370],[171,420],[138,459],[119,444]],"#e6a566")
 poly(layers.base,[[282,390],[303,379],[314,419],[294,433],[278,428]],"#9b5231")
 poly(layers.base,[[140,450],[173,447],[196,465],[183,480],[154,477]],"#b47842")
 poly(layers.base,[[192,461],[201,427],[263,428],[246,443],[206,472]],"#b37843")
 poly(layers.base,[[151,364],[213,358],[212,389],[176,410],[131,420]],"#df9c55")
 poly(layers.base,[[161,379],[220,361],[185,396]],"#a85a34")
 poly(layers.base,[[162,438],[227,441],[215,481],[187,475]],"#b07242")
 poly(layers.base,[[276,402],[299,395],[291,437],[263,440]],"#cc8547")
 cut("rear","left",[[0,0],[192,0],[192,469],[208,493],[217,768],[0,768]])
 cut("left","lf",[[0,512],[166,519],[166,534],[174,542],[180,542],[188,536],[191,511],[512,509],[512,768],[0,768]])
 poly(layers.lf,[[166,520],[189,516],[192,547],[166,545]],"#794738")
 cut("rear","rf",[[0,512],[242,519],[242,534],[250,542],[256,542],[264,536],[267,511],[512,509],[512,768],[0,768]])
 poly(layers.rf,[[242,520],[265,516],[268,547],[242,545]],"#794738")
 poly(layers.left,[[153,463],[186,466],[191,480],[184,491],[165,487]],"#9c5b32")
 poly(layers.base,[[267,413],[289,428],[279,447],[268,448]],"#ab6844")
 poly(layers.base,[[282,390],[308,401],[319,427],[286,433]],"#b47348")
 poly(layers.tail,[[292,392],[331,412],[328,420],[308,432],[288,421]],"#e6b67f")
 const tail=layers.tail
 tail.globalCompositeOperation='destination-out'
 poly(tail,[[268,357],[297,357],[302,376],[287,396],[269,404]],'black')
 // Discard transparent margins before storing textures for both battle slots.
 const parts={}
 for(const [key,part] of Object.entries(layers)){
  const pixels=part.getImageData(0,0,512,768).data
  let l=512,r=0,u=768,b=0
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
   const x=(i>>2)%512,y=(i/2048)|0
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

const titles=['burrow scratch','surge slam','dust spout','rift breaker','burrow blitz','sand pursuit','hollow ambush']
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
 let dx=0,dy=0,lean=0,tilt=0,nod=0,wag=0,A=0,C=0,U=0,V=0,blink=0,buried=0,travel=0
 let stamp=0,call=0,bow=0
 const breath=sin(3*a)
 if(result){
  stamp=win?B(.52,1.01,1.1,1.36)+.78*B(1.52,1.83,1.88,2.09):0
  const land=win?P(1.4,.12)+P(2.14,.14):0,proud=win?q(2.12,2.89):0
  call=win?B(2.16,2.8,3.55,4.32):0
  bow=lost?.38*q(.64,1.45)+.62*q(2.01,3.42)-.12*P(1.91,.26)+.045*P(3.55,.21):0
  lean=1.05*breath+4*stamp-7*land+5*call+2*proud-19*bow+(lost?7*B(.27,.56,.62,1.25):0)
  tilt=1.6*sin(3*a-.44)-5*land+4*call-32*bow
  nod=2*sin(3*a-.85)+12*call+3*proud-19*bow-7*land+3*sin(u*16)*call
  wag=3*sin(3*a)-7*stamp+9*land-14*call-7*proud+38*bow
  A=52*stamp;C=25*stamp
  blink=win?1.4*Math.max(P(.43,.08),P(2.13,.084),P(4.85,.08)):Math.max(P(.64,.126),q(1.87,2.31))
 }else if(attack){
  const wind=B(.25,.63,.67,.98),strike=B(.88,1.24,1.36,1.69)
  const run=n===2?0:B(.61,.83,.99,1.21),ret=n===2?0:B(1.62,1.84,2.03,2.26)
  const step=sin(2*PI*(tau-.65)*3.25)*run-sin(2*PI*(tau-1.6)*2.7)*ret
  travel=n===2?0:(p.gap||0)*B(.64,1.21,1.53,2.22)
  buried=n===4?B(.54,.91,.98,1.24):n===6?B(.48,.86,1.01,1.28):0
  const lift=n===6?62*B(1.08,1.29,1.34,1.76):n===0||n===5?48*B(.81,1.11,1.4,1.71):[29,72,0,21,32][n]*B(.67,.99,1.02,1.3)
  dx=32*wind;dy=800*buried-lift-10*Math.abs(step)
  lean=[4,-30,-17,-42,-37,-6,-12][n]*strike-18*run+8*ret-12*wind
  if(n===4||n===6)lean-=39*B(.48,.8,.92,1.15)
  tilt=4*wind-9*strike;nod=6*wind+[2,-4,-4,-15,20,5,9][n]*strike
  wag=-8*wind+10*strike
  A=step*42;C=step*22-18*(run+ret);U=-A;V=-step*22-15*(run+ret)
  switch(n){
   case 0:A+=72*strike;C+=99*B(1,1.2,1.21,1.61);U-=18*strike;V-=10*strike;break
   case 1:A+=52*B(.7,1.04,1.06,1.3);C+=23*B(.73,1,.99,1.3);U+=26*P(1,.2);V-=27*P(1,.2);break
   case 2:A+=48*B(.42,.84,.88,1.19)-23*P(1.23,.21);C+=29*B(.6,.95,.99,1.16)-26*P(1.23,.23);break
   case 3:A+=45*B(.74,1.05,1.12,1.34);C+=34*P(1.05,.15);break
   case 4:U-=33*strike;V-=36*strike;A+=36*strike;C+=7*strike;break
   case 5:U+=71*strike;V+=91*B(.97,1.22,1.31,1.62);A-=25*strike;C-=18*strike;break
   case 6:A+=56*strike;C+=86*strike;U+=36*strike;V+=13*strike
  }
 }else if(hit||block){
  const force=hit?p.force:0,flinch=force*B(1.39,1.52,1.61,1.94),settle=force*P(1.92,.13)
  const hop=force*B(1.4,1.58,1.59,1.85),step=force*P(2.27,.105)
  const brace=block*(p.fire?.68:p.shield?.5:1)
  stamp=p.shield?0:wave(def,0,.08)-wave(def,.09,.18)
  dx=74*force*B(1.42,1.72,2.08,2.47);dy=-38*hop-15*step
  lean=-9*brace+13*flinch-5*settle+4*stamp-5*step
  tilt=-5*brace+6*flinch-4*settle;nod=-8*brace+9*flinch-5*settle+5*stamp
  wag=-7*brace-11*flinch+8*settle+6*stamp
  A=46*stamp+24*hop+26*step;C=24*stamp+5*hop+9*step;U=-17*hop-16*step;V=-17*hop-12*step
 }else{
  const look=pulse(1.85,.42)+.94*pulse(6.25,.5),peep=pulse(3.79,.23)+.68*pulse(4.26,.18)
  dx=4*sin(2*a-.38)-2*peep;dy=-3.6*breath+3*peep-2*look
  lean=.85*sin(3*a-.51)-.9*look+1.4*peep
  tilt=1.26*sin(2*a-.7)+2.7*look-5.5*peep
  nod=1.72*sin(3*a-.79)+6.5*look-7*peep+.6*sin(5*a)
  wag=3*sin(3*a-1.13)-5*pulse(2.47,.21)+2*pulse(2.73,.15)-4*pulse(5.4,.22)
  blink=1.35*Math.max(...[1.44,4.82,5.1,7.32].map(v=>pulse(v,.065)))
 }

 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('terravex-advancing',!!travel)
 }
 function pivot(x,y,v){g.translate(x,y);g.rotate(v*rad);g.translate(-x,-y)}
 function part(k){const s=source[k];g.drawImage(s.img,s.x,s.y)}
 function oval(x,y,w,h,color,outline){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI)
  if(color){g.fillStyle=color;g.fill()}
  if(outline){g.lineWidth=6;g.strokeStyle=outline;g.stroke()}
 }
 g.clearRect(0,0,920,960);g.save();g.translate(256,94)
 if(call>0){
  glow(g,204,354,395,.78*call)
  g.save();g.translate(204,354);g.globalAlpha=.24*call
  for(let i=0;i<21;i++){
   g.rotate(PI*2/21)
   poly(g,[[0,0],[334+60*sin(i*9),-20],[334+60*sin(i*9),20]],'#ffdf72')
  }
  g.restore()
 }
 if(buried)oval(204,744,178,33,'#241728','#ffb94a')
 g.save()
 if(buried){g.beginPath();g.rect(-256,-94,920,840);g.clip()}
 const idle=!attack&&!result&&!hit&&!block
 if(!idle)g.translate(dx,dy)
 for(const [k,foot,hip,knee,angle,bend] of [['left','lf',164,179,A,C],['rear','rf',235,257,U,V]]){
  g.save()
  if(idle){
   part(foot);pivot(knee,534,.72*dx+(hip===164?.5:-.5)*breath);g.translate(0,.19*dy)
  }else{
   if(!lost){pivot(204,448,lean);pivot(hip,454,angle-lean)}
   g.save();pivot(knee,533,bend-angle);part(foot);g.restore()
  }
  part(k);g.restore()
 }
 if(idle)g.translate(dx,dy)
 pivot(204,448,lean)
 g.save();pivot(301,411,wag);part('tail');g.restore()
 part('base');pivot(135,379,tilt);part('neck');pivot(154,130,nod);part('head')
 if(blink>.01){
  const r=Math.min(1,blink)
  const lid=[[111,116],[119,116+4*r],[132,107+14*r],[145,100+18*r],[151,96+15*r],[153,95]]
  poly(g,[[111,116],[132,102],[153,94],...lid.slice().reverse()],'#914730')
  line(g,lid,'#28120b',2.2)
 }
 g.restore()
 if(block>0){
  g.save();g.globalAlpha=block
  if(p.fire){
   glow(g,-100,535,148,block)
   for(let i=0;i<15;i++){
    const x=-201+i*12,h=block*(339+191*sin(PI*i/14)+53*sin(26*t+i))
    for(const [z,c] of [[1,'#ff3d0dda'],[.74,'#ff9114'],[.4,'#fff98e']]){
     g.fillStyle=c;g.beginPath();g.moveTo(x-24*z,749)
     g.quadraticCurveTo(x+21,749-h*z*.48,x+24*sin(i+32*t),749-h*z)
     g.lineTo(x+21*z,749);g.fill()
    }
   }
  }else if(p.shield){
   oval(204,380,392*block,420*block,'#5ad4ff29','#85dfff')
   for(let i=0;i<6;i++){
    const a=i*PI/3+t
    g.beginPath();g.ellipse(204,380,401*block,429*block,0,a,a+.42)
    g.strokeStyle='#ecffff';g.stroke()
   }
   if(block>.9)for(let j=-2;j<=2;j++)poly(g,Array.from({length:6},(_,k)=>[-138+15*Math.abs(j)+44*cos(k*PI/3),380+j*78+44*sin(k*PI/3)]),'#93eaff6a')
  }else{
   for(const k of [-2,2,-1,1,0]){
    const x=-103+k*37,y=752-block*(515-90*Math.abs(k))
    poly(g,[[x-43,752],[x-46,y+65],[x,y],[x+37,y+61],[x+44,752]],'#804329')
    poly(g,[[x-42,751],[x-46,y+65],[x,y],[x,750]],'#ce7d3c')
    poly(g,[[x-46,y+65],[x,y],[x+37,y+61],[x,y+104]],'#f5c381')
   }
   g.translate(-102,407);g.scale(block,block)
   poly(g,[[0,-134],[84,-63],[84,65],[0,134],[-84,65],[-84,-63]],'#67331d')
   g.strokeStyle='#ffdd80';g.stroke()
   line(g,[[-64,39],[-15,-46],[2,-9],[22,-29],[58,39],[-64,39]],'#ffe18c',8)
  }
  g.restore()
 }
 if(win)for(let j=0;j<37;j++){
  const f=(u-2.11-.056*j)/1.65
  if(f>0&&f<1)star(g,204+(j%2?1:-1)*(203+182*sin(15*j)**2+32*cos(4*f+j)),731-617*f,20*sin(PI*f))
 }
 if(win)for(const at of [1.34,2.07]){
  const f=(u-at)/.79
  if(f>0&&f<1){
   g.save();g.globalAlpha=1-f
   oval(136,740,345*Math.sqrt(f),45*Math.sqrt(f),null,'#ffcb5d')
   for(let j=0;j<26;j++){
    const x=136+f*321*cos(j*27),y=745-4*f*(1-f)*(23+119*sin(j*8)**2)
    poly(g,[[x-9,y],[x,y-14],[x+10,y],[x,y+7]],'#cb8139')
   }
   g.restore()
  }
 }
 if(lost||hit)for(let i=0;i<8;i++){
  const f=lost?(u-.69-.45*i)/2.51:(hurt-i*.013)/.49
  if(f>0&&f<1){
   g.save();g.translate(lost?160-41*i+62*sin(7*f+i):150+f*(85+160*sin(i*18)),lost?215+34*i+(502-34*i)*f:320-129*sin(PI*f)+277*f*f)
   g.rotate(f*5+i);g.scale(sin(PI*f),sin(PI*f))
   poly(g,[[-22,0],[-5,-7],[7,-6],[22,0],[4,6],[-8,4]],'#d89b56')
   line(g,[[-25,0],[16,0]],'#ffdeab',2);g.restore()
  }
 }
 g.restore()
}

// Target-centred effects in battle-moves coordinates. Timing matches the 780 ms move.
if(window.scanbornMoves)window.scanbornMoves.terravex=function(g,title,t,X,Y){
 const n=moveIndex(title)
 if(n===undefined)return false
 const d=t*3,age=d-(n===2?1.55:1.25),q=(l,r)=>wave(d,l,r)
 const L=Math.abs(X),rush=q(.64,1.21)-q(1.53,2.22)
 g.save();g.scale(X<0?-1:1,1)
 const stone=(x,y,r,cold)=>{
  poly(g,[[x-r,y],[x-.4*r,y-r],[x+r,y-.4*r],[x+.6*r,y+r],[x-.7*r,y+.6*r]],cold?'#684581':'#81412b')
  poly(g,[[x-r,y],[x-.4*r,y-r],[x+r,y-.4*r],[x,y+.2*r]],cold?'#dcb2ff':'#ffc36c')
 }
 if(n===2){
  const f=q(.85,1.59),w=q(.83,1.13)-q(1.59,2)
  if(w>0){
   const x=L*(1-f),y=Y*(1-f)
   glow(g,x,y,68,.7*w)
   for(let k=0;k<22;k++){
    const h=(d*1.55+k/22)%1,r=(12+40*h)*w,v=y+54-h*108*w,u=x+10*h*sin(8*d)
    g.beginPath();g.ellipse(u,v,r,6*w,-.12,k+15*d,k+15*d+4.3)
    g.lineWidth=2+3*w;g.strokeStyle=k%3?'#ed9934af':'#fff0a7';g.stroke()
    stone(u+r*sin(26*d+k),v,4*w*sin(PI*h))
   }
  }
 }
 if(n===4||n===6||n===5){
  const f=q(.54,.83)-q(1.36,1.62),x=L*(1-rush)+54*rush
  if(f>0)for(let j=0;j<19;j++){
   const u=x+j*3,v=Y+52-19*sin(17*j+d*9)**2
   if(n===5)line(g,[[u,v-j*4],[u+31*f,v-j*4-2]],'#ffc568a9',2)
   else stone(u,v,6*f,n===6)
  }
 }
 if(n===0||n===5){
  const f=q(.98,1.21)-q(1.32,1.59)
  if(f>0)for(let j=-1;j<=1;j++){
   const x=16+j*10,y=(n===5?-1:1)*44
   g.beginPath();g.moveTo(x+34,-y*f);g.quadraticCurveTo(x-18,0,x-42,y*f)
   g.quadraticCurveTo(x-7,0,x+34,-y*f);g.fillStyle='#ffba43';g.fill()
   line(g,[[x+34,-y*f],[x-9,0],[x-42,y*f]],'#fffada',2)
  }
 }else if(n!==2){
  const f=q(1.05,1.34)-q(1.56,2.04)
  if(f>0){
   for(let j=0;j<10;j++){
    const a=PI*j/5
    line(g,Array.from({length:8},(_,k)=>[11*k*f*cos(a)+4*sin(k*j),54+3*k*f*sin(a)+3*cos(k*12+j)]),'#ffd780',2*f)
   }
   if(n===1)for(let j=0;j<3;j++){
    g.beginPath();g.ellipse(0,51,(98-j*14)*f,(18-j*3)*f,0,0,PI*2)
    g.lineWidth=2;g.strokeStyle='#ffcc64';g.stroke()
   }
   if(n===3||n===6)for(let k=0;k<8;k++){
    const x=k*15-54,h=(25+25*sin(k*37)**2)*f
    poly(g,[[x-9,56],[x-7,56-h*.6],[x+4,56-h],[x+11,56-h*.66],[x+7,56]],n===6?'#663b87':'#8e452d')
    poly(g,[[x-9,56],[x-7,56-h*.6],[x+4,56-h]],n===6?'#eac7ff':'#ffc55c')
   }
   if(n===6)for(const side of [-1,1])for(let j=-3;j<=3;j++){
    const x=14*j,y=side*(69-43*f)
    poly(g,[[x-7,y],[x+7,y],[x+3,y-side*24*f]],'#edc9ff')
    poly(g,[[x,y],[x+7,y],[x+3,y-side*24*f]],'#7641a0')
   }
   for(let j=0;j<21;j++)stone(72*sin(19*j)*Math.sqrt(1-f),53-66*f*sin(j*41)**2,4*f,n===6)
  }
 }
 if(age>-.04&&age<.49){
  const f=(age+.04)/.53
  glow(g,5,0,68,1-f)
  for(let j=0;j<23;j++){
   const a=j*2.4,r=7+f*(46+29*sin(j*12)**2)
   line(g,[[5+r*cos(a),r*sin(a)], [5+(r+18)*cos(a),(r+18)*sin(a)]],n===6?'#edbeff':'#ffe094',3*(1-f))
  }
  star(g,5,0,49*bell(age-.052,.084))
 }
 g.restore();return true
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.terravex-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('terravex-advancing')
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
   }catch(err){detach(p);console.warn('Terravex static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Terravex"]')
 const old=players.get(side)
 if(old&&old.art===art&&img)return old
 if(old)detach(old)
 if(!img)return
 const canvas=document.createElement('canvas')
 canvas.width=920;canvas.height=960;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;visibility:hidden;width:auto;max-width:none;height:119%;left:50%;top:50%'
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Terravex animation unavailable',e)}}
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
 const notesAt=p.win?[[1.34,68],[2.07,68],...[392,494,587,784,988,1175,1568].map((hz,i)=>[2.16+i*.154,hz])]:
 [392,330,294,247,196].map((hz,i)=>[.63+i*.69,hz])
 for(const [when,hz] of notesAt){
  const delay=when/1.65-(performance.now()-p.result)/1000
  if(delay<-.06)continue
  const start=audio.currentTime+Math.max(0,delay)
  const gain=audio.createGain(),osc=audio.createOscillator(),stamp=hz===68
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
    p.gap=Math.sign(gap)*Math.max(0,Math.abs(gap)-width*.355)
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
