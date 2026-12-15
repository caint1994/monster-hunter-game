// Bouldrake: one shared texture, independent poses for the two arena slots.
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

 function cap(g,x,y,w,h,c,inner){
  g.save();g.globalCompositeOperation='destination-over'
  if(inner)plug(g,x,y,w-4,h-4,inner)
  plug(g,x,y,w,h,c);g.restore()
 }
 cut('body','tail',[[460,0],[768,0],[768,498],[620,495],[601,488],[627,479],[648,458],[646,429],[648,409],[620,367],[650,344],[614,237],[485,175]])
 cut('body','head',[[0,180],[207,208],[204,281],[266,259],[253,309],[301,301],[270,332],[248,367],[280,366],[242,407],[210,427],[192,434],[232,451],[184,468],[202,478],[154,499],[94,557],[0,550]])
 cut('head','jaw',[[49,499],[76,495],[92,473],[112,470],[124,458],[157,462],[141,479],[159,498],[109,516],[75,550],[49,535]])
 cut('body','arm',[[278,474],[303,456],[310,429],[329,403],[369,417],[392,457],[390,495],[404,513],[426,518],[412,596],[358,699],[193,691],[195,593],[293,562],[312,529],[294,513]])
 cut('body','far',[[0,473],[148,487],[183,492],[191,515],[229,530],[193,588],[174,654],[0,655]])
 cut('body','rear',[[492,500],[499,462],[525,436],[562,448],[585,456],[611,475],[618,496],[685,499],[768,582],[768,692],[569,676],[563,572],[470,539]])
 cut('body','back',[[384,572],[440,511],[469,505],[496,582],[451,614],[393,608]])
 cut('arm','paw',[[183,610],[261,594],[311,567],[350,581],[380,623],[411,690],[192,684]])
 cut('rear','ankle',[[582,590],[631,553],[653,534],[722,568],[759,658],[578,679]])
 cap(layers.arm,348,464,51,63,"#773c29","#ad543a")
 cap(layers.arm,328,589,50,35,"#9a5332")
 cap(layers.rear,549,479,54,53,"#9d4a32")
 cap(layers.rear,650,562,40,38,"#8a472c")
 cap(layers.far,176,513,42,38,"#6c3020")
 cap(layers.back,440,535,36,37,"#643022")
 cap(layers.tail,592,404,42,54,"#713523")
 layers.neck=surface()
 paint(layers.neck,[[162,431],[226,422],[288,442],[265,517],[203,508]],'#c59c77','destination-over')
 paint(layers.neck,[[130,387],[241,341],[295,397],[243,493],[143,482]],'#995538','destination-over')
 paint(layers.neck,[[118,403],[208,323],[357,355],[329,492],[304,555],[243,527],[187,511],[130,480]],'#321a1a','destination-over')
 layers.core=surface()
 cap(layers.core,384,412,202,111,"#522719","#995339")
 cap(layers.core,363,464,124,75,"#73402b","#caa078")
 cap(layers.core,579,423,67,62,"#84412a")
 layers.mouth=surface()
 paint(layers.mouth,[[77,499],[92,481],[107,477],[91,505]],'#c95151','destination-over')
 paint(layers.mouth,[[61,465],[106,457],[128,471],[97,505],[72,508]],'#5d1520','destination-over')
 cap(layers.far,188,469,38,53,"#3d1d1b","#80402b")
 cap(layers.back,440,496,33,61,"#451e17","#733522")
 cap(layers.arm,345,421,43,51,"#3d1a11","#874129")
 cap(layers.rear,543,449,60,55,"#652818")
 cap(layers.neck,214,397,63,61,"#92442b")
 paint(layers.neck,[[161,331],[237,271],[279,260],[219,287]],'#ebad62','destination-over')
 paint(layers.neck,[[148,345],[243,272],[290,259],[262,317],[220,336]],'#af6337','destination-over')
 paint(layers.neck,[[143,340],[237,269],[289,254],[314,347],[196,419],[141,398]],'#55281a','destination-over')
 paint(layers.body,[[567,314],[620,311],[652,341],[608,353]],'#d99149','destination-over')
 paint(layers.body,[[558,352],[621,323],[665,402],[648,446],[625,468],[591,446]],'#8d4124','destination-over')
 paint(layers.body,[[542,328],[616,302],[658,343],[638,355],[672,406],[654,451],[618,490],[576,460]],'#371b12','destination-over')
 layers.haunch=surface();patch(layers.haunch,[[342,243],[403,237],[431,245],[442,193],[511,182],[605,229],[578,257],[626,288],[640,328],[681,339],[710,395],[738,412],[766,668],[387,679],[396,513],[363,418]])
 layers.idletail=surface();patch(layers.idletail,[[463,0],[768,0],[768,410],[699,418],[695,376],[677,343],[640,327],[611,235]])
 cap(layers.idletail,698,360,34,50,"#904224")
 layers.idlebody=surface();layers.idlebody.drawImage(body.canvas,0,0)
 paint(layers.idlebody,[[396,510],[397,398],[407,312],[418,278],[433,213],[469,139],[768,112],[768,735],[370,705]],'black','destination-out')
 patch(layers.idlebody,[[322,253],[410,121],[472,147],[433,211],[429,249],[506,304],[440,343],[446,365],[442,394],[354,356],[318,379],[309,348]])
 // Keep the connected layer at each joint. Remove stray pixels from neighbouring layers.
 const queue=new Int32Array(768*768)
 const seeds={"head":[183,365],"jaw":[104,492],"arm":[361,544],"paw":[313,609],"far":[176,516],"rear":[544,452],"ankle":[656,583],"back":[440,535],"neck":[239,417],"core":[371,420],"tail":[700,340],"body":[449,326],"mouth":[88,483],"haunch":[489,381],"idlebody":[376,303],"idletail":[606,126]}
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
  if(end<300)throw Error('Missing Bouldrake layer '+key)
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

 // Cache the two rings of overlapping plates once for both combatants.
 const wheel=surface(),tile=surface(),plate=surface()
 patch(tile,[[308,255],[317,217],[372,167],[413,150],[460,154],[438,204],[431,250],[390,253],[362,266]])
 cap(tile,369,248,50,28,'#ae6533')
 patch(plate,[[245,301],[320,254],[369,274],[411,313],[365,338],[315,394],[260,391],[282,365],[248,366],[279,324],[297,302]])
 wheel.translate(384,384)
 function disk(r,color){plug(wheel,0,0,r,r,color)}
 function ring(layer,count,x,y){
  wheel.save()
  for(let j=0;j<count;j++){wheel.drawImage(layer.canvas,x-384,y-384);wheel.rotate(2*PI/count)}
  wheel.restore()
 }
 disk(286,'#421f16');ring(tile,12,9,-107)
 for(const [r,color] of [[245,'#401b16'],[240,'#b16432'],[221,'#ffca77'],[211,'#512218'],[205,'#803924']])disk(r,color)
 ring(plate,8,56,-87)
 disk(111,'#401b16');disk(103,'#e29847');disk(91,'#7d3b25')
 for(const col of ['#964623','#a8562c','#e49a46','#ffdf92','#f6b054','#c17a35']){
  poly(wheel,[[83,0],[41.5,72],[24.5,42.5],[49,0]],col);wheel.rotate(PI/3)
 }
 poly(wheel,Array.from({length:6},(_,i)=>[49*cos(i*PI/3),49*sin(i*PI/3)]),'#ffde8a')
 parts.wheel=wheel.canvas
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


const titles=["boulder roll","surge slam","rock volley","rift breaker","bedrock split","boulder bastion","avalanche wheel"]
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
 let dx=4*sin(a),dy=6*cos(2*a),lean=sin(a),tilt=2*sin(2*a)-5*P(3.42,.54)
 let wag=5*sin(a)+2*cos(2*a),bite=6+6*cos(2*a),blink=Math.max(P(1.8,.075),P(5.29,.09))
 let travel=0,spin=0,curl=0,lift=0,hop=0,run=0,brace=0,fall=0,shine=0,protect=0
 let swing=[0,0,0,0],up=[0,0,0,0]
 if(attack){
  const h=impacts[n],load=B(.09,.54,.67,h-.05),strike=B(h-.32,h,h+.1,h+.48)
  dx+=19*load-21*strike;dy+=21*load;tilt-=9*load;lean+=3*load-4*strike;wag-=6*load;shine=B(.3,h-.13,h+.23,h+.76)
  const rush=B(.6,h,h+.11,2.49)
  travel=((p.gap||0)+Math.sign(p.gap||0)*(p.width||0)*.16)*rush*[1.05,.81,.06,.86,.75,.07,1.08][n]
  if(n===0||n===6){
   curl=B(.31,.69,2.36,2.74)
   const tuck=B(.19,.66,2.38,2.84)
   spin=(n===0?-455:-855)*q(.48,h+.06)+(n===0?420:697)*q(h+.06,2.65)
   hop=(n===0?38:152)*B(.65,h-.35,h-.31,h+.03)+62*B(h+.08,h+.36,h+.37,2.47)
   dy+=46*tuck;tilt-=25*tuck;wag-=42*tuck;swing=[-38,-34,46,31].map(v=>v*tuck);up.fill(114*tuck)
  }
  if([1,3,4].includes(n)){
   run=B(.47,.7,h-.31,h-.09)+B(h+.13,h+.37,2.2,2.48)
   for(let j=0;j<4;j++){
    const phase=PI*4.7*(t-.4)+[0,PI,PI,0][j]
    swing[j]=run*12*cos(phase);up[j]=run*39*Math.max(0,sin(phase))
   }
   dy-=9*run*sin(t*PI*4.7)**2
  }
  if(n===1){
   lift=124*B(.53,1.04,1.11,1.53);lean+=11*B(.6,1,1.1,1.54);dy+=51*strike;tilt-=10*strike
   swing[0]+=19*P(1.09,.29);swing[1]+=13*P(1.09,.33)
  }
  if(n===2){const cry=B(.57,1.04,1.63,2.17);tilt+=21*cry;lean+=6*cry;wag-=14*cry;bite-=18*cry;dy-=18*cry}
  if(n===3){lean-=4*strike;tilt+=16*strike;dx-=38*strike;bite+=15*strike;wag+=14*strike}
  if(n===4){
   const raise=B(.46,1.05,1.27,1.58)
   lean+=9*raise;dy+=40*strike-38*raise;swing[0]+=44*raise;up[0]+=48*raise;tilt-=12*strike
  }
  if(n===5){brace=B(.34,.9,1.71,2.43);dy+=36*brace;tilt-=17*brace;wag-=11*brace}
 }else if(defending){
  const shock=hitNow?B(1.4,1.52,1.58,2.11)*p.force:0
  if(block||p.protectedHit){
   brace=B(.26,.86,1.94,2.52)
   if(p.shield)shine=brace
   else if(p.fire){tilt+=21*P(.68,.2);dy+=8*P(1,.18)}
   else protect=brace
  }
  dx+=48*shock;dy+=39*brace;lean+=6*shock-3*brace;tilt+=13*shock-12*brace;wag-=11*brace;blink=P(1.5,.106);bite+=13*brace
 }else if(win){
  const proud=B(1.52,2.28,3.71,4.83)+.31*q(4.64,5.22)
  lean+=7*proud;tilt+=18*proud;bite-=16*proud;dy-=29*proud;shine=B(1.52,2.14,3.92,5.02)
  for(const [j,z] of [.86,1.48].entries()){swing[j]=24*P(z-.24,.155);up[j]=52*P(z-.24,.155);dy+=21*P(z,.107)}
 }else if(lost){
  fall=.43*q(.41,1.17)-.18*P(1.63,.28)+.57*q(1.8,3.31)+.04*P(3.34,.12)
  dy+=65*fall;lean-=6*fall;tilt-=14*fall;bite+=23*fall;blink=Math.max(blink,q(1.54,2.44));wag+=99*fall
  swing=[14,10,-11,-4].map(v=>v*fall)
 }
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('bouldrake-advancing',!!travel)
 }
 function part(k){const s=source[k];g.drawImage(s.img,s.x,s.y)}
 function pivot(x,y,a,dx=0,dy=0){g.translate(x+dx,y+dy);g.rotate(a);g.translate(-x,-y)}
 const [cx,cy,angle,tx,ty]=idle?[507,417,rad*(lean-.022*dy),dx*.3,dy*.29]:[373,430,rad*lean,dx,dy-lift]
 function torso(){pivot(cx,cy,angle,tx,ty)}
 function glint(x,y,k){
  const f=shine*.66+.65*Math.max(0,cos(t*PI*1.5-1.75*k))**24
  if(f>.01){glow(g,x,y,59,.6*f);star(g,x,y,18*f)}
 }
 function leg(j){
  const [name,X,Y,F,G]=[['arm',344,452,317,605],['far',187,491,106,600],['rear',555,468,651,581],['back',438,520,432,586]][j]
  const u=cx+tx+(X-cx)*cos(angle)-(Y-cy)*sin(angle),v=cy+ty+(X-cx)*sin(angle)+(Y-cy)*cos(angle)
  const turn=(Math.atan2(G-v,F-u)-Math.atan2(G-Y,F-X))/rad
  const r=rad*(swing[j]+Math.max(-9,Math.min(9,turn))*(1-run)*(1-fall))
  const fx=u+(F-X)*cos(r)-(G-Y)*sin(r),fy=v+(F-X)*sin(r)+(G-Y)*cos(r)
  const off=Math.max(-52,Math.min(25,G-lift-fy))-.5*up[j]
  g.save();pivot(X,Y,r,u-X,v-Y+off);part(name);g.restore()
  if(j===0||j===2){
   g.save();pivot(F,G,.62*r,fx-F,fy-G+off-.18*up[j]);part(j===0?'paw':'ankle')
   if(attack&&n===4&&j===0)glow(g,270,628,180,.9*B(.51,1.01,1.48,1.71))
   g.restore()
  }
 }
 g.clearRect(0,0,1100,1000);g.save();g.translate(166-44*fall,149)
 if(win){
  const f=B(1.33,2.26,3.68,5.06)
  glow(g,362,302,500,.86*f)
  if(f)for(let j=0;j<11;j++){
   const x=-65+90*j,h=f*(289+270*sin(j*PI/10)+80*sin(41*j)),v=601
   const pts=[[x-72,v],[x-70,v-.62*h],[x+20,v-h],[x+76,v-.67*h],[x+57,v]]
   poly(g,pts,'#754332')
   poly(g,[pts[1],pts[2],[x-11,v-.4*h],pts[0]],'#c58042')
   poly(g,[pts[1],pts[2],pts[3],[x+28,v-.68*h],[x-8,v-.58*h]],'#ffda93')
  }
 }
 if(curl<.91){
  const k=1-.74*sm((curl-.19)/.72)
  g.save();g.translate(384,670-260*curl*curl);g.scale(k,k);g.translate(-384,-670)
  if(idle){
   // V2 keeps the hip, both rear paws and ankle seams on one fixed layer.
   g.save();pivot(698,363,wag*rad);part('idletail');glint(558,91,1);g.restore()
   leg(1);g.save();torso();part('neck');g.restore();part('haunch')
  }else{
   g.save();torso();pivot(595,414,wag*rad,-29*fall,-8*fall);part('tail');glint(558,91,1);g.restore()
   leg(3);leg(1);g.save();torso();part('core');part('neck');g.restore();leg(2)
  }
  leg(0);torso();part(idle?'idlebody':'body')
  glint(375,182,0);glint(441,275,2);glint(523,226,3)
  pivot(227,396,tilt*rad,29*brace);part('mouth')
  g.save();pivot(126,473,bite*rad);part('jaw');g.restore();part('head')
  if(blink>.01){
   const lid=[[74,442,442],[89,435,449],[107,426,446],[120,419,434],[137,409,409]].map(([x,y,z])=>[x,y+(z-y)*blink])
   poly(g,[[74,441],[138,406],...lid.reverse()],'#db743a');line(g,lid,'#361922',5)
  }
  if(win)for(let j=0;j<4;j++){
   const a=(t-2.06-j*.31)/.78
   if(a>0&&a<1){g.beginPath();g.arc(74,484,253*a,.75*PI,1.3*PI);g.lineWidth=7;g.strokeStyle='rgba(255,224,166,'+(1-a)+')';g.stroke()}
  }
  g.restore()
 }
 if(curl>0){
  const center=670-(113+44*curl+hop)/.475
  g.save();g.translate(384,center);g.rotate(spin*rad);g.scale(curl,curl)
  if(n===6){
   glow(g,0,0,423,.93)
   for(let j=0;j<10;j++){
    const a=j*PI/5-spin*rad*.25
    stone(g,347*cos(a),347*sin(a),39,a)
    g.beginPath();g.arc(0,0,347,a,a+.43);g.strokeStyle='#ffbf4c';g.lineWidth=10;g.stroke()
   }
  }
  g.drawImage(source.wheel,-345,-345,690,690);g.restore()
  if(hop<55)spray(g,384,677,((t-.41)*2.67)%1,205)
 }
 if(win){
  for(const [x,z] of [[274,.86],[96,1.48]])spray(g,x,650,(t-z)/.7,211)
  for(let j=0;j<64;j++){
   const u=(t-1.35-j*.039)/1.49
   if(u>0&&u<1)star(g,384+495*sin(j*26)+31*u,624-645*u,17*sin(PI*u))
  }
 }
 if(lost){spray(g,146,622,(t-1.14)/.69,154);spray(g,271,650,(t-3.18)/.83,232);spray(g,791,609,(t-3.09)/.74,164)}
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
// Draw in target coordinates with the source on the right.
if(window.scanbornMoves)window.scanbornMoves.bouldrake=function(g,title,progress,X,Y){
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
 if(n===0||n===6){
  for(let i=0;i<(n?3:1);i++)pulse(8,10,(z-i*.072)/.61,57,51)
  if(n===6)for(let j=0;j<10;j++){
   const a=(z+.09-j*.021)/.55
   if(a>0&&a<1)stone(g,64*cos(j*PI/5)*a,9+52*sin(j*PI/5)*a+19*a*a,10*sin(PI*a),a*9+j)
  }
 }
 if(n===1)for(let k=0;k<4;k++)pulse(38,51,(z-k*.066)/.69,106,18)
 if(n===2)for(let j=0;j<8;j++){
  const a=(t-.71-.087*j)/.49
  const path=k=>[(L-18+6*j)*(1-k)+(-4+31*sin(37*j))*k,(Y-22+7*cos(j))*(1-k)+(6+23*sin(4*j))*k-48*sin(k*PI)]
  if(a>0&&a<1){
   const pts=Array.from({length:13},(_,i)=>path(Math.max(0,a-i*.015)))
   line(g,pts,'#ff9325',5);line(g,pts,'#ffdd97',2)
   stone(g,...path(a),(5+6*sin(47*j)**2)*Math.min(1,a*5),j+a*7)
  }else if(a>=1&&a<1.63){
   star(g,...path(1),18*(1.63-a));spray(g,...path(1),(a-1)/.63,38)
  }
 }
 if(n===3){
  const f=B(.94,1.24,1.38,1.59)
  if(f)for(let j=0;j<3;j++){
   const pts=Array.from({length:29},(_,i)=>[96-3.7*i*f,-10+j*10+10*sin(i*.13+j*.8)])
   line(g,pts,'#de5927',6*f);line(g,pts,'#ffedaf',2*f)
  }
  if(power)for(let j=0;j<10;j++){
   const pts=Array.from({length:12},(_,k)=>[3+5*k*power*cos(j*PI/5)+3*sin(31*k),6+4.6*k*power*sin(j*PI/5)+3*sin(27*k+j)])
   line(g,pts,'#441e1b',4*power);line(g,pts,'#ffe3a0',1.5*power)
  }
 }
 if(n===4){
  for(let j=0;j<7;j++){
   const f=B(1.48+.021*j,1.62+.021*j,1.86+.023*j,2.45)
   if(!f)continue
   const pts=Array.from({length:18},(_,k)=>[73-8*k*f,50+sin(j*17)*k*1.2*f+2*sin(29*k+j)])
   line(g,pts,'#31171c',4*f);line(g,pts,'#ffaf4f',1.6*f)
   stone(g,52-17*j,50+6*sin(j*83)-12*f,(9+6*sin(31*j)**2)*f,5*j+.8*f)
  }
  pulse(54,51,z/.62,80,17)
 }
 if(n===5){
  for(let j=0;j<6;j++){
   const f=B(.43+.064*j,.84+.054*j,1.84+.045*j,2.46),u=L-84+15*j,v=Y+54+7*sin(j*.63),h=f*(91-10*j)
   if(h<1)continue
   const pts=[[u-9,v],[u-12,v-h+13*f],[u+3,v-h],[u+10,v-h+6*f],[u+8,v]]
   poly(g,pts,'#975231');g.strokeStyle='#301923';g.lineWidth=1.3;g.stroke()
   poly(g,[pts[1],pts[2],pts[3],[u-5,v-h+18*f]],'#ffd584')
   poly(g,[pts[1],[u-5,v-h+18*f],[u-3,v],pts[0]],'#6c3221')
   line(g,[[u-4,v-h*.58],[u+3,v-h*.7],[u+6,v-h*.57],[u-4,v-h*.58]],'#ffca6d',1)
  }
  for(let j=0;j<4;j++){
   const a=(t-1.04-j*.04)/.39
   if(a>0&&a<1)stone(g,(L-84)*(1-a),Y*(1-a)+11-15*j+6*j*a-12*sin(PI*a),8,a*5+j)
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
style.textContent='.battle-stage-3d .battle-monster.bouldrake-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('bouldrake-advancing')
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
       if(p.img.naturalWidth!==768||p.img.naturalHeight!==702)throw Error('Unexpected artwork dimensions')
       setup(p.img)
     }
     draw(p,now);p.last=now
     if(!p.called&&now-p.result>=80){
       p.called=true;if(now-p.result<950)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Bouldrake static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Bouldrake"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Bouldrake animation unavailable',e)}}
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
 if(n===0||n===6){for(let i=0;i<11;i++)cue(p,72+i%4*9,.11+i*.047)}
 else if(n===2){for(let i=0;i<8;i++)cue(p,89+5*i,.28+i*.023)}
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
   notes.add(osc);osc.type='triangle';osc.frequency.setValueAtTime(84*scale,start)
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

