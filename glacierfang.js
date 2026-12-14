// Glacierfang: one shared texture, independent poses for the two arena slots.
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
 function erase(g,pts){g.save();g.globalCompositeOperation='destination-out';poly(g,pts,'black');g.restore()}
 cut("body","tail",[[559, 95], [768, 95], [768, 390], [687, 362], [662, 315], [618, 290], [559, 260]])
 cut("body","head",[[0, 0], [282, 0], [289, 131], [265, 174], [228, 209], [227, 240], [252, 225], [244, 245], [281, 228], [266, 254], [308, 254], [273, 285], [259, 303], [247, 315], [265, 348], [250, 348], [258, 387], [240, 374], [238, 409], [219, 391], [203, 438], [177, 410], [178, 427], [151, 391], [117, 414], [118, 462], [27, 466], [0, 365]])
 // Keep the original connected head and ears for defeat.
 cut('head','fixedHead',[[0,0],[768,0],[768,768],[0,768]],false)
 cut("head","ear",[[108, 279], [140, 239], [212, 102], [250, 34], [310, 53], [291, 181], [230, 209], [226, 285], [241, 299], [202, 289], [175, 279], [129, 287]])
 cut("head","farEar",[[54, 285], [92, 141], [176, 90], [202, 158], [138, 248], [118, 249], [115, 264], [102, 258]])
 cut("head","jaw",[[99, 401], [105, 400], [115, 392], [121, 375], [127, 366], [148, 390], [136, 432], [113, 427]])
 erase(layers.fixedHead,[[99, 401], [105, 400], [115, 392], [121, 375], [127, 366], [148, 390], [136, 432], [113, 427]])
 cut("body","leg1",[[297, 423], [321, 425], [300, 395], [307, 366], [321, 337], [353, 323], [392, 361], [390, 341], [410, 369], [422, 390], [411, 411], [413, 422], [429, 434], [425, 455], [434, 472], [431, 491], [443, 487], [400, 553], [381, 575], [382, 599], [415, 623], [399, 709], [215, 720], [214, 585], [287, 546], [324, 537], [342, 473], [301, 450]])
 cut("body","leg0",[[0, 447], [180, 459], [187, 466], [190, 495], [206, 484], [218, 520], [207, 553], [177, 660], [0, 676]])
 cut("body","leg2",[[380, 520], [439, 470], [454, 473], [463, 486], [475, 472], [491, 469], [485, 494], [493, 505], [510, 505], [530, 497], [525, 628], [379, 640]])
 cut("body","leg3",[[476, 416], [499, 345], [553, 388], [549, 369], [590, 388], [609, 412], [618, 420], [666, 449], [768, 510], [768, 692], [566, 692], [509, 532]])
 erase(layers.body,[[388, 386], [414, 361], [441, 387], [466, 413], [515, 444], [524, 468], [480, 489], [440, 520], [408, 485]])
 plug(layers.body,246,312,100,99,'#2b2343')
 layers.torso=surface()
 poly(layers.torso,[[156, 392], [235, 264], [438, 266], [582, 343], [601, 404], [542, 480], [508, 472], [478, 469], [463, 489], [453, 477], [418, 502], [398, 486], [356, 500], [335, 490], [322, 513], [304, 497], [289, 509], [254, 491], [194, 492]],"#110f20")
 poly(layers.torso,[[159, 390], [236, 267], [436, 269], [579, 344], [600, 403], [538, 476], [486, 459], [414, 451], [360, 461], [316, 477], [267, 453], [197, 488]],"#28223e")
 poly(layers.torso,[[249, 424], [341, 372], [378, 444], [427, 390], [429, 433], [464, 404], [454, 432], [524, 421], [563, 465], [515, 461], [472, 453], [362, 473], [312, 480]],"#1a182f")
 poly(layers.torso,[[249, 441], [312, 411], [323, 456], [354, 427], [388, 450], [417, 429], [427, 434], [458, 407], [451, 440], [485, 436], [507, 444], [529, 474], [500, 467], [478, 467], [463, 485], [453, 472], [419, 498], [399, 484], [356, 496], [335, 487], [322, 509], [304, 493], [289, 504], [254, 488]],"#7975a4")
 poly(layers.torso,[[280, 444], [306, 419], [322, 466], [347, 453], [371, 460], [421, 438], [459, 410], [447, 454], [457, 451], [435, 473], [410, 481], [343, 473], [320, 494]],"#aaa6d2")
 plug(layers.head,126,280,39,30,'#292039')
 plug(layers.head,166,287,60,39,'#292039')
 plug(layers.head,111,288,23,24,'#292039')
 layers.throat=surface()
 poly(layers.throat,[[84, 367], [116, 365], [130, 385], [107, 408], [88, 397]],"#421425")
 erase(layers.ear,[[229, 197], [270, 177], [269, 235], [228, 238]])
 erase(layers.tail,[[534, 264], [612, 278], [666, 311], [689, 360], [544, 343]])
 plug(layers.tail,660,308,33,30,'#212039')
 plug(layers.leg0,179,480,38,36,'#251e35')
 plug(layers.leg1,361,387,51,48,'#28223a')
 plug(layers.leg2,456,473,35,33,'#19172e')
 plug(layers.leg3,555,424,53,52,'#211d33')
 erase(layers.leg2,[[360, 451], [437, 477], [434, 509], [434, 519], [427, 552], [350, 540]])
 erase(layers.leg3,[[410, 300], [501, 324], [493, 400], [506, 459], [431, 464]])
 erase(layers.leg1,[[230, 365], [294, 380], [305, 417], [328, 442], [293, 430], [239, 407]])
 cut('leg1','wrist',[[0,0],[768,0],[768,768],[0,768]],false)
 erase(layers.wrist,[[0, 0], [768, 0], [768, 448], [437, 463], [409, 474], [349, 478], [0, 488]])
 // Keep the connected layer at each joint. Remove stray pixels from neighbouring layers.
 const queue=new Int32Array(768*768)
 const seeds={"torso": [300, 380], "body": [246, 312], "head": [163, 312], "tail": [690, 277], "ear": [188, 242], "farEar": [116, 227], "jaw": [129, 385], "throat": [105, 384], "leg0": [168, 502], "leg1": [362, 392], "leg2": [482, 534], "leg3": [569, 453], "wrist": [329, 629], "fixedHead": [163, 312]}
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
  if(end<300)throw Error('Missing Glacierfang layer '+key)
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


const titles=["glacier bite", "surge slam", "ice lance", "rift breaker", "glacial rake", "ice bastion", "whiteout hunt"]
const impacts=[1.27,1.39,1.43,1.33,1.37,1.51,1.77]
const hips=[[179, 480], [361, 387], [456, 473], [555, 424]]
const feet=[[82,630],[316,663],[445,600],[687,631]]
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
 let dx=3*sin(cycle),dy=-6*breath,pitch=.7*breath
 let tilt=1.5*sin(cycle)-4*P(3.55,.71)+2*P(6.4,.56)
 let wag=6*sin(2*cycle-.35)+5*sin(cycle),ear1=10*P(2.32,.13)-3*P(2.51,.13)-7*P(5.87,.26),ear2=-9*P(2.04,.15)+7*P(6.07,.19)
 let bite=0,blink=Math.max(P(1.44,.073),P(4.97,.068),P(5.29,.07))
 const steps=[[0,0],[0,0],[0,0],[0,0]]
 let shine=0,travel=0,protect=0,fall=0,lift=0,reach=0,swipe=0
 if(attack){
  const h=impacts[n],load=B(.17,.56,.66,h-.17),strike=B(h-.32,h,h+.074,h+.51)
  const rush=B(n===6?1.17:.58,h-.03,h+.19,2.61)
  travel=((p.gap||0)+Math.sign(p.gap||0)*(p.width||0)*.18)*rush*[.97,.88,.08,.92,1.05,.12,1][n]
  dx+=16*load-27*strike;dy+=25*load;pitch-=3*load
  tilt+=load*[-4,5,-5,-10,-5,-8,-13][n]+strike*[-9,-11,14,-6,6,7,-10][n]
  wag+=load*14-strike*21;ear1+=14*strike;ear2+=12*strike
  shine=B(.44,.94,h+.21,h+.8)
  if(n===0||n===6){
   bite=-12*P(h-.21,.125)+22*B(h-.1,h+.015,h+.19,h+.45)
   dy-=50*P(h-.16,.18);pitch+=7*P(h-.22,.18)
  }
  if(n!==2&&n!==5){
   const run=B(n===6?1.15:.54,n===6?1.31:.77,h-.19,h)+B(h+.18,h+.35,2.39,2.62)
   const phase=2*PI*(t-.59)*(n===6?3.1:2.38)
   dy-=run*19*sin(phase*2)**2
   for(let j=0;j<4;j++){
    const a=phase+[0,PI,PI+.56,.56][j]
    steps[j]=[run*37*cos(a)*(t<h?1:-1),-run*Math.max(0,sin(a))*59]
   }
  }
  if(n===1){
   lift=B(.48,.93,1.07,1.4);dy+=46*strike-39*lift;pitch+=9*lift-6*strike
   steps[0]=[17*lift,-117*lift];steps[1]=[-81*lift,-127*lift]
  }
  if(n===2){bite=-11*strike;dy-=18*strike}
  if(n===3){dy+=19*strike;steps[0]=[-32*strike,-31*strike]}
  if(n===4){
   reach=B(.86,1.34,1.46,1.88);swipe=B(.59,1.12,1.18,1.56)
   steps[1]=[-195*reach-28*swipe,-144*swipe-41*reach]
   pitch+=5*swipe;dy+=23*strike
  }
  if(n===5){steps[0]=[26*load,-62*load];dy+=33*strike;pitch-=4*strike}
  blink=P(h+.065,.056)
 }else if(defending){
  const hold=B(.24,.94,1.89,2.54),r=hitNow?B(1.4,1.53,1.63,2.06)*p.force:0
  dx+=41*r;dy+=12*r;pitch+=4*r;tilt+=11*r-5*P(2.07,.17);blink=P(1.51,.09)
  ear1+=20*r;ear2+=17*r;wag-=16*r
  if(block||p.protectedHit){
   if(p.fire){
    tilt+=8*P(.61,.18)-13*P(.98,.18);steps[0]=[8*P(.69,.2),-68*P(.69,.19)];bite=-9*P(.84,.18)
   }else if(p.shield){shine=hold;tilt-=7*hold;dx-=12*hold;wag+=21*hold}
   else {protect=hold;tilt-=12*hold;dy+=32*hold;pitch-=5*hold;dx-=19*hold;steps[1]=[-147*hold,-75*hold];ear1+=13*hold}
  }
 }else if(win){
  const rise=B(.71,1.65,3.81,4.93)+.24*q(4.43,5.25)
  tilt+=25*rise-9*P(.5,.31);pitch+=6*rise;dy+=21*P(.48,.25)-12*rise
  bite=-17*B(1.3,1.85,3.24,3.9);shine=B(1.07,1.86,3.66,4.69)
  wag-=12*rise;blink=Math.max(blink,P(2.37,.42))
  steps[1]=[-54*q(.71,1.31),-68*P(.96,.19)]
 }else if(lost){
  fall=.41*q(.21,1.2)-.14*P(1.56,.23)+.59*q(1.71,3.14)+.14*q(3.04,3.81)
  dy=73*fall;pitch=-5*fall;dx+=9*fall;tilt-=17*fall;wag+=41*fall
  blink=Math.max(blink,q(1.51,2.52));bite=15*fall
 }
 if(!lost){dy*=.61;pitch*=.76;dx*=.75}
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('glacierfang-advancing',!!travel)
 }
 function part(k){const s=source[k];g.drawImage(s.img,s.x,s.y)}
 function pivot(x,y,a,dx=0,dy=0){g.translate(x+dx,y+dy);g.rotate(a);g.translate(-x,-y)}
 const ang=pitch*rad
 function torso(){pivot(398,398,ang,dx,dy)}
 function glint(x,y,k){
  const f=shine*.66+.65*Math.max(0,cos(t*PI*1.5-1.75*k))**24
  if(f>.01){glow(g,x,y,64,.64*f);star(g,x,y,22*f)}
 }
 // The whole limb rotates at the shoulder. Its paw remains on the ground at rest.
 function leg(j){
  const [X,Y]=hips[j],[wx,wy]=feet[j],[du,dv]=steps[j]
  const u=398+dx+(X-398)*cos(ang)-(Y-398)*sin(ang),v=398+dy+(X-398)*sin(ang)+(Y-398)*cos(ang)
  let turn=(Math.atan2(wy+dv-v,wx+du-u)-Math.atan2(wy-Y,wx-X))/rad
  const idle=!result&&!attack&&!defending
  if(!idle)turn=Math.max(-14,Math.min(16,turn))
  if(j===1){
   if(attack&&n===4)turn=turn*(1-reach)+40*reach+11*swipe
   if(protect)turn=turn*(1-protect)+31*protect
   if(attack&&n===1)turn=turn*(1-lift)+21*lift
  }
  if(lost)turn=[12,26,-12,-13][j]*fall
  const angle=turn*rad,py=v+(wx-X)*sin(angle)+(wy-Y)*cos(angle)
  const limit=[24,29,18,24][j]
  const offset=idle?wy-py:lost?Math.max(-27,Math.min(0,wy-py)):Math.max(-limit,Math.min(limit,wy+dv-py))
  pivot(X,Y,angle,u-X,v-Y+offset)
 }
 function limb(j,name='leg'+j){g.save();leg(j);part(name);g.restore()}
 g.clearRect(0,0,1100,1000);g.save();g.translate(166,116)
 if(win){
  const moon=B(.62,1.79,3.74,5.06)
  glow(g,476,205,336,.8*moon)
  if(moon>0){
   g.save();g.globalAlpha=.25*moon
   for(let k=0;k<5;k++)line(g,Array.from({length:61},(_,i)=>[-122+17*i,185+82*sin(i*.13+.84*t)+k*17+13*sin(i*.33+t)]),['#66deff','#86bcff','#a899ff','#c68aff','#aa77ff'][k],42*moon)
   g.globalAlpha=.94*moon;g.beginPath();g.arc(498,183,166*moon,0,2*PI);g.fillStyle='#d4efff';g.fill();g.restore()
  }
 }
 limb(2);limb(0)
 g.save();torso();g.save();pivot(651,319,wag*rad);part('tail');g.restore();part('torso');g.restore()
 limb(3);limb(1)
 g.save();torso();part('body');glint(408,172,0);glint(224,448,2);glint(477,233,3);glint(602,275,4)
 pivot(242,321,tilt*rad);part('throat')
 g.save();pivot(130,382,bite*rad);part('jaw');g.restore()
 if(lost){
  // Both ears are permanently attached to this single head layer.
  part('fixedHead')
 }else{
  g.save();pivot(112,266,ear2*rad);part('farEar');g.restore()
  part('head')
  g.save();pivot(174,267,ear1*rad);part('ear');g.restore()
 }
 glint(108,441,1)
 const f=Math.min(1,blink*1.3)
 if(f>.02){
  const lid=[[86,329,330],[94,322,336],[105,317,335],[116,309,329],[122,307,314]].map(([x,y,z])=>[x,y+(z-y)*f])
  poly(g,[[84,328],[125,304],[122,315],...lid.reverse()],'#463267')
  line(g,lid,'#100e23',6)
 }
 if(!defending&&!attack)for(const start of win?[1.68]:lost?[3.71]:[1.2,5.12]){
  const r=(t-start)/(lost?1.65:1.33)
  if(r<=0||r>=1)continue
  for(let j=0;j<20;j++){
   g.fillStyle='rgba(183,234,255,'+(.14*(1-r))+')'
   g.beginPath();g.ellipse(64-(133+53*cos(j*73))*r,367+r*(-55+36*sin(j*37)),35*sin(PI*r),25*sin(PI*r),0,0,2*PI);g.fill()
  }
 }
 if(win)for(let j=0;j<3;j++){
  const a=(t-1.55-j*.45)/1.02
  if(a>0&&a<1){g.beginPath();g.arc(55,358,37+268*a,PI*.85,PI*1.42);g.strokeStyle='rgba(172,228,255,'+(.86*sin(PI*a))+')';g.lineWidth=6;g.stroke()}
 }
 g.restore();limb(1,'wrist')
 if(attack&&n===6){
  const echo=B(1.21,1.59,1.82,2.12)
  if(echo>0){
   g.save();g.resetTransform();g.globalCompositeOperation='destination-over'
   for(let j=3;j>0;j--){
    g.globalAlpha=echo*(.4-.089*j)
    g.drawImage(p.canvas,68*j,-9*j)
   }
   g.restore()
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
 if(attack&&n===5)for(let k=0;k<7;k++){
  const v=B(.69+.048*k,1.1+.038*k,1.98+.038*k,2.49)
  const x=28+112*k,y=682+56*sin(PI*k/6)
  ice(g,x,y,v*(235+215*cos(k*PI/6)**2),64*v,.17*(k-3))
  star(g,x,y-170*v,28*v)
 }
 if(win){
  for(let k=0;k<52;k++){
   const a=(t-1.33-k*.045)/1.86
   if(a>0&&a<1)star(g,384+466*sin(67*k),696-a*(433+260*sin(k)**2),19*sin(PI*a))
  }
  spray(g,241,681,(t-1.21)/.63,139)
 }
 if(lost)for(const x of [122,530])spray(g,x,678,(t-3.07)/.83,134)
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
if(window.scanbornMoves)window.scanbornMoves.glacierfang=function(g,title,progress,X,Y){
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
 if(n===6){
  const gust=B(.28,.94,1.94,2.58)
  if(gust>0){
   g.fillStyle='rgba(28,12,68,'+(.32*gust)+')';g.fillRect(-96,-91,L+192,183)
   for(let j=0;j<82;j++){
    const x=((j*.618+5-t*1.26)%1)*(L+188)-91,y=Y*x/Math.max(1,L)+76*sin(j*32)
    line(g,[[x,y],[x+(42+24*sin(j))*gust,y-9*gust]],'rgba(174,210,255,'+(.42*gust)+')',1.5)
    ice(g,x,y,(4+11*sin(j)**2)*gust,2*gust,-1.82)
   }
  }
 }
 if(n===0||n===6){
  const big=n===6,open=B(hit-.42,hit-.22,hit-.16,hit+.035),v=B(hit-.46,hit-.19,hit+.09,hit+.42)
  for(const s of [-1,1])if(v>0){
   for(let k=-2;k<=2;k++){
    const len=(big?32:24)+(Math.abs(k)===2?12:0)
    ice(g,k*(big?17:13),s*(len*.84+open*(big?36:29)-3*Math.abs(k)),len*v,7*v,s*.058*k+(s<0?PI:0))
   }
   const pts=Array.from({length:23},(_,k)=>[(k-11)*(big?3.5:2.8),s*((big?34:28)+open*30-4*((k-11)/10)**2)])
   line(g,pts,'#609aff',5*v);line(g,pts,'#eaffff',2*v)
  }
 }
 if(n===2||n===5){
  for(let j=0;j<(n===2?3:6);j++){
   const a=n===2?(t-.89-.058*j)/.54:(t-1.06-j*.035)/.37
   if(a<=0||a>=1)continue
   const x=(L-54)*(1-a)-9*a,y=Y*(1-a)+(n===2?13*(j-1)*a:22*sin(j*5)-19*sin(PI*a))
   const len=n===2?(j===1?65:39)*Math.min(1,4*a):23*sin(PI*a)
   ice(g,x+len,y,len,n===2&&j===1?8:5,-PI/2)
   if(n===2)glow(g,x,y,21,.71)
  }
 }
 if(n===4)for(let j=0;j<4;j++){
  const a=(t-1.18-.022*j)/.47
  if(a<=0||a>=1)continue
  const pts=Array.from({length:30},(_,k)=>{
   const u=sm(a*1.85)*k/29
   return [46-j*5-81*u-9*sin(PI*u),-38+8*j+72*u-15*sin(PI*u)]
  })
  for(const [w,col] of [[8,'#4e239d'],[4,'#69cdff'],[1.5,'#fcffff']])line(g,pts,col,w*Math.sqrt(sin(PI*a)))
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
style.textContent='.battle-stage-3d .battle-monster.glacierfang-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('glacierfang-advancing')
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
   }catch(err){detach(p);console.warn('Glacierfang static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Glacierfang"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Glacierfang animation unavailable',e)}}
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
  for(const [delay,scale,volume] of [[1.39,1,.11],[1.61,.987,.045],[1.87,.994,.024]]){
   const osc=audio.createOscillator(),gain=audio.createGain()
   const start=audio.currentTime+Math.max(0,delay/1.65-(performance.now()-p.result)/1000)
   notes.add(osc);osc.type='triangle';osc.frequency.setValueAtTime(164*scale,start)
   for(const [at,hz] of [[.24,273],[.62,338],[1.46,308],[1.82,251],[2.29,162]])osc.frequency.linearRampToValueAtTime(hz*scale,start+at/1.65)
   gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(volume,start+.57);gain.gain.linearRampToValueAtTime(0,start+1.39)
   osc.connect(gain);gain.connect(audio.destination)
   osc.onended=()=>{osc.disconnect();gain.disconnect();notes.delete(osc)}
   osc.start(start);osc.stop(start+1.4)
  }
 }
 const notesAt=p.win?[[1.22,55],...[370,554,740,880,1108,1479].map((hz,i)=>[3.12+i*.162,hz])]:
 [[3.18,55],...[370,294,220,185].map((hz,i)=>[.49+i*.88,hz])]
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

