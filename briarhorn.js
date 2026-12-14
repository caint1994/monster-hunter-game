// Briarhorn: one shared texture, independent poses for the two arena slots.
;(()=>{
'use strict'
const {sin,cos,PI,exp}=Math
function sm(z){z=Math.min(1,Math.max(0,z));return z*z*(3-2*z)}
const wave=(t,a,b)=>sm((t-a)/(b-a))
const bell=(t,w)=>exp(-((t/w)**2))

// Rigid cutouts from the 588 x 520 trimmed artwork. All pivots use this coordinate space.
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
 function surface(w=588,h=520){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 const core=layers.core=surface()
 core.drawImage(img,5,21,753,666,0,0,588,520)
 function cut(key,outline){
  const part=layers[key]=surface()
  part.save();poly(part,outline);part.clip()
  part.drawImage(core.canvas,0,0);part.restore()
  core.save();core.globalCompositeOperation='destination-out'
  poly(core,outline,'black');core.lineWidth=2;core.stroke();core.restore()
 }
 function pad(key,shapes){
  const part=layers[key]??surface()
  layers[key]=part
  part.save();part.globalCompositeOperation='destination-over'
  for(const [color,pts] of shapes.reverse())poly(part,pts,color)
  part.restore()
 }
 cut('tail',[[521,198],[526,130],[599,122],[600,291],[536,275],[512,251],[519,234]])
 cut('leaf',[[289,58],[366,45],[359,101],[342,108],[333,118],[309,119],[293,126],[292,105]])
 cut('far',[[125,104],[178,109],[172,162],[155,181],[134,166]])
 cut('near',[[184,168],[185,147],[201,98],[225,87],[222,154],[215,161],[204,173],[201,180],[191,185],[184,178]])
 cut('head',[[-10,0],[122,0],[131,140],[177,152],[175,177],[182,188],[194,184],[204,175],[212,173],[220,178],[224,199],[229,214],[240,214],[251,222],[241,245],[236,269],[218,281],[191,301],[173,307],[163,316],[151,333],[119,337],[61,316],[-10,294]])
 cut('front',[[0,330],[140,338],[167,306],[168,331],[179,341],[202,358],[182,419],[151,484],[0,485]])
 cut('back',[[393,357],[421,340],[447,324],[460,302],[480,293],[474,320],[487,343],[507,340],[531,348],[587,401],[590,501],[444,503],[442,390]])
 cut('hind',[[333,361],[359,365],[398,341],[423,351],[423,469],[323,472],[332,414],[341,388]])
 cut('lead',[[166,517],[169,439],[219,385],[232,366],[246,322],[261,304],[276,284],[296,278],[315,282],[331,294],[342,312],[346,320],[362,302],[354,334],[328,351],[345,382],[321,406],[301,515]])
 pad('core',[["#593d34",[[169,213],[193,163],[216,152],[265,214],[254,263],[210,302],[174,319]]],["#b86139",[[195,163],[208,145],[234,135],[240,182],[212,194]]],["#743118",[[277,108],[289,94],[301,89],[320,97],[346,106],[338,129],[285,133]]],["#4d362b",[[488,245],[508,229],[521,234],[524,263],[493,263]]],["#523c35",[[154,176],[189,141],[220,125],[239,119],[233,194],[172,201]]],["#ce713e",[[213,135],[237,111],[245,145],[217,163]]],["#372724",[[373,320],[427,298],[432,337],[398,342]]],["#36252a",[[349,313],[368,296],[372,334],[337,356]]]])
 pad('head',[["#87614f",[[168,182],[193,160],[208,171],[213,185],[186,200]]],["#ab8874",[[179,177],[197,169],[212,180],[205,191],[190,193]]]])
 pad('near',[["#af8974",[[184,162],[207,159],[199,183],[187,189],[183,183]]]])
 pad('far',[["#694d45",[[145,160],[169,155],[168,179],[157,188]]]])
 pad('front',[["#48322d",[[137,353],[144,321],[176,291],[202,323],[212,349],[186,371],[155,369]]]])
 pad('lead',[["#352625",[[225,364],[244,304],[266,273],[320,247],[367,296],[361,325],[334,351],[327,370],[269,381]]],["#644c45",[[244,336],[263,295],[282,264],[316,258],[350,300],[341,333],[319,343]]]])
 pad('back',[["#453330",[[384,328],[444,285],[481,259],[503,298],[522,344],[497,370],[432,349]]],["#755b51",[[426,320],[446,293],[472,281],[499,322],[484,343]]]])
 pad('hind',[["#46352e",[[312,343],[347,307],[399,319],[392,360],[369,388],[339,367]]]])
 pad('tail',[["#49352d",[[504,235],[526,238],[525,254],[515,262],[501,254]]]])
 pad('leaf',[["#47520d",[[292,103],[316,112],[294,131]]]])
 pad('lining',[["#342728",[[359,329],[437,288],[463,338],[424,350],[403,349],[391,355],[367,353]]],["#53403a",[[143,325],[159,303],[194,307],[208,344],[154,350]]],["#362827",[[210,344],[283,297],[311,337],[246,373],[228,381],[225,361]]]])

 core.clearRect(0,380,588,140)
 layers.back.globalCompositeOperation='destination-out'
 poly(layers.back,[[360,315],[423,301],[431,338],[415,380],[358,393]],'black')
 // Discard transparent margins before storing textures for both battle slots.
 const parts={}
 for(const [key,part] of Object.entries(layers)){
  const pixels=part.getImageData(0,0,588,520).data
  let l=588,r=0,u=520,b=0
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
   const x=(i>>2)%588,y=(i/2352)|0
   l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y)
  }
  const crop=surface(r-l+1,b-u+1)
  crop.drawImage(part.canvas,-l,-u)
  parts[key]={img:crop.canvas,x:l,y:u}
 }
 source=parts
}
function draw(p,now){
 const g=p.ctx,t=(now-p.start)/1000,a=PI*t/4,n=p.move
 const result=now>=p.result,won=result&&p.win,lost=result&&!p.win
 const u=(now-p.result)*.00165,q=(l,r)=>wave(u,l,r)
 const at=(now-p.attack)/1000,hurt=(now-p.hit)/1000
 const attacks=!result&&at<.8&&p.attack>p.guard&&(p.attack>p.hit||hurt<0)
 const d=attacks?at*3.88:4,A=(l,r)=>wave(d,l,r)
 const start=[.71,.72,.83,.73,.49,.64,.6][n]
 const launch=A(start,1.275),ret=A(1.55,2.24),rush=launch-ret
 const melee=[0,1,4,6].includes(n)
 const travel=melee?(p.gap||0)*rush:0
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('briarhorn-advancing',!!travel)
 }
 const h=!result&&p.hit>p.attack&&hurt>=0&&hurt<.61?hurt*2.5:4
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.26,-.05)-wave(hurt,.18,.47):0)
 const guard=block*(p.fire?.64:p.shield?.38:1)
 const recoil=p.force*(wave(h,0,.15)-wave(h,.25,.62))

 const pulse=(c,w)=>bell(t%8-c,w)
 const idle=!result&&!attacks&&!block&&h===4
 const focus=idle?pulse(2.54,.47)+.78*pulse(6.36,.49):0
 const breath=(sin(3*a-.57)+.115*sin(6*a-.93))
 const rise=won?q(.62,1.37)-q(1.46,1.79):0
 const stamp=won?bell(u-1.815,.103):0
 const proud=won?q(1.91,2.66)-.37*q(4.31,5.67):0
 const fall=lost?.79*q(1.28,2.38)+.21*q(2.49,3.36):0
 const slump=lost?bell(u-2.39,.121):0
 const kick=lost?bell(u-1.06,.131):recoil
 const sink=p.force*bell(h-.48,.19)
 const brace=guard,absorb=block*bell(h-.09,.102)
 const load=bell(d-.61,.232),hit=bell(d-1.32,.12)
 const prep=A(.31,.68)-A(1.27,1.54),drive=A(.74,1.16)-A(1.31,1.74)
 const wind=A(.37,.87)-A(.94,1.29)
 const leap=sin(PI*launch),recover=sin(PI*ret)
 const phase=2*PI*(d-start)*[2.3,1,1,1,3.74,1,2.8][n]
 const stride=melee?A(start-.06,start+.13)-A(1.15,1.32):0
 const pitch=[-8*drive+4*hit,12*leap-6*hit,5*wind-5*drive,14*wind-6*bell(d-1.18,.11),-5*drive+2.4*stride*sin(phase),-4*drive,-11*drive+6*bell(d-1.45,.123)][n]+(melee?4*recover:0)+7.7*recoil-1.8*sink
 const lift=[18,130,0,0,9,0,35][n]*leap+(melee?58*recover:0)+(1-cos(phase*2))*4*stride+11*recoil+Math.abs(pitch)*1.46
 const tilt=[-9*prep+6*hit,-6*prep-3*leap,4*wind-8*drive,3*wind-7*bell(d-1.18,.11),-7*prep+3*hit,-7*drive,-9*prep+6*bell(d-1.44,.12)][n]
 const B=breath*(1-.78*fall)
 const angle=.93*B-1.12*focus-.9*load-1.4*brace+.95*recoil-1.03*sink+.55*absorb+7.5*rise-1.63*stamp+1.4*proud+3*(kick-recoil)-12.5*fall-.72*slump
 const dx=1.3*sin(2*a)-3.2*focus-2.8*load-4*brace+7*kick+2*absorb+4*rise-3*stamp-11*fall
 const dy=-1.25*B+1.55*focus+1.7*load+2.1*brace+1.1*sink+3.3*stamp-2*proud+7*fall
 const nod=.73*sin(3*a-1.02)-4.14*focus+(idle?3.1*pulse(4.54,.57):0)+tilt-10*brace+4*kick-4.1*sink+2.9*absorb+4*rise-7*stamp+6.6*proud-10.5*fall-2.7*slump
 const blink=lost?Math.max(bell(u-1.08,.13),q(1.72,2.21)):Math.max(pulse(1.52,.083),pulse(3.94,.083),pulse(4.24,.083),pulse(7.12,.083),stamp,bell(h-.14,.154)*Math.min(1,3*p.force))
 function part(key){const s=source[key];g.drawImage(s.img,s.x,s.y)}
 function pivot(x,y,deg,X=0,Y=0){
  g.translate(x+X,y+Y);g.rotate(deg*rad);g.translate(-x,-y)
 }
 function trunk(){pivot(460,317,angle,dx,dy)}
 function neck(){trunk();pivot(213,250,nod)}
 g.resetTransform();g.clearRect(0,0,720,672)
 g.setTransform(.63,0,0,.63,171,134)
 g.save()
 const slide=43*p.force*(wave(h,0,.22)-wave(h,.51,1.09))
 g.translate(300+slide+17*load-(melee?0:17*drive),305-lift)
 g.rotate(pitch*rad);g.translate(-294,-260)
 g.save();trunk();part('lining');g.restore()
 // Hip and shoulder pivots follow the torso. Bracing rotates about planted hooves.
 const legs=[['hind',366,341,369,443],['front',171,330,96,452],['back',464,312,540,467],['lead',291,303,234,490]]
 legs.forEach(([key,x,y,px,py],j)=>{
  g.save()
  if(result){
   if(j%2){trunk();pivot(x,y,(j===3?16:-5)*rise+(j===3?44:42)*fall)}
   else pivot(px,py,1.6*rise-3.8*fall+1.4*kick)
  }else if(attacks){
   const ph=phase+[0,PI+.5,PI,.5][j]
   let turn=stride*[10,13,10,9][j]*sin(ph),up=stride*Math.max(0,cos(ph))*14
   if(melee)turn+=[5,9,-7,-6][j]*recover
   if(n===1)turn+=[-5,9,-5,6][j]*leap
   if(n===3)turn+=[0,9,0,12][j]*wind
   if(n===5&&j===3){turn+=10*wind;up+=8*wind}
   if([0,4,6].includes(n))turn+=[-4,5,-5,6][j]*drive
   pivot(x,y,turn,0,-up)
  }else if(brace||h<4){
   const step=wave(h,.46+.10*(j%2),.87+.10*(j%2))
   pivot(px,py,-1.35*brace+1.3*kick)
   pivot(x,y,[0,0,-5.8,6.5][j]*brace+[4,8,-2,3][j]*kick+p.force*[5,-7,-5,7][j]*sin(2*PI*step),0,-p.force*13*sin(PI*step)-[0,0,5,7][j]*sin(PI*brace))
  }
  part(key);g.restore()
 })
 g.save();trunk()
 pivot(515,245,6*sin(3*a-.69)*(1-fall)+9*rush-7*load-8*pulse(3.42,.24)+4*pulse(3.74,.24)-4*brace-12*rise+12*stamp-7*proud+39*fall)
 part('tail');g.restore()
 g.save();neck();pivot(160,174,-7*pulse(1.38,.16)-7*pulse(4.17,.13)+3*pulse(4.35,.12)-5*stamp+7*fall);part('far');g.restore()
 g.save();trunk();part('core');pivot(298,117,3.7*sin(4*a-1.13)*(1-fall)+3*brace+6*stamp-7*slump);part('leaf');g.restore()
 g.save();neck();part('head')
 if(blink>.002){
  const lid=new Path2D()
  lid.moveTo(140,266);lid.lineTo(175,236)
  for(let j=35;j>=0;j--){
   const f=j/35
   lid.lineTo(140+j,266-30*f+20.5*sin(PI*f)**.74*(.56+f)*blink)
  }
  g.fillStyle='#947265';g.fill(lid);g.strokeStyle='#291d21';g.lineWidth=2;g.stroke(lid)
 }
 pivot(190,180,7.4*pulse(1.17,.122)-2.8*pulse(1.35,.12)+7.6*pulse(5.2,.14)+2*brace+7*load+7*rise+8*kick-4*stamp+9*fall)
 part('near');g.restore()
 g.restore()
 p.canvas.style.filter=fall?'saturate('+(1-.57*fall)+') brightness('+(1-.21*fall)+')':''
 function leaf(x,y,r,angle){
  g.save();g.translate(x,y);g.rotate(angle)
  poly(g,[[-r,0],[-.3*r,-.4*r],[.36*r,-.27*r],[r,0],[.25*r,.36*r],[-.39*r,.26*r]],'#b5e641')
  poly(g,[[-r,0],[r,0],[.25*r,.36*r],[-.39*r,.26*r]],'#69ae2c');g.restore()
 }
 function spark(x,y,r){
  g.beginPath()
  for(let j=0;j<16;j++){
   const v=j*PI/8,k=r*(j%2?.2:1)
   g.lineTo(x+k*cos(v),y+k*sin(v))
  }
  g.fillStyle='#fff9ac';g.fill()
 }
 if(won){
  const z=(u-1.76)/.82
  if(z>0&&z<1){
   g.beginPath();g.ellipse(235,534,282*Math.sqrt(z),44*Math.sqrt(z),0,0,2*PI)
   g.strokeStyle='rgba(211,255,87,'+(1-z)**2+')';g.lineWidth=5;g.stroke()
   for(let j=0;j<24;j++)leaf(235+(-1)**j*(23+z*(87+151*sin(j*17)**2)),531-(81+91*cos(j)**2)*4*z*(1-z),15*sin(PI*z),j+5*z)
  }
  for(let j=0;j<40;j++){
   const f=(u-1.77-.049*j)/2.07,v=2.4*j+4*f
   if(f>0&&f<1)leaf(300+(286+128*sin(17*j))*cos(v),540-490*f+29*sin(v),17*sin(PI*f),7*f+j)
  }
  for(let j=0;j<28;j++){
   const f=(u-1.97-.088*j)/1.47
   if(f>0&&f<1)spark(300+(-1)**j*(244+152*sin(j*7)**2),523-398*f,11*sin(PI*f))
  }
 }
 if(lost)for(let j=0;j<14;j++){
  const f=(u-1.24-.182*j)/1.98
  if(f>0&&f<1)leaf(312+228*cos(j*13)+63*sin(f*6+j),175+361*f,15*sin(PI*f)**.56,j+4*f)
 }
 if(attacks&&melee)for(let j=0;j<17;j++){
  const z=(d-start-.025*j)/.46
  if(z>0&&z<1)leaf(495+z*195,498-(36+sin(j*5)*41)*sin(PI*z)-12*j,16*sin(PI*z),j+6*z)
 }
 if(attacks&&(n===3||n===6)){
  for(let j=0;j<5;j++){
   const z=(d-(n===3?.97:1.15)-.06*j)/.88
   if(z<=0||z>=1)continue
   const x=158-91*j,y=539+13*sin(4*j),v=(80+112*sin(7*j)**2)*sin(PI*z)**.6
   poly(g,[[x-43,y],[x-34,y-v*.65],[x-26,y-v],[x+42,y-v*.49],[x+45,y]],'#914b37')
   poly(g,[[x-34,y-v*.65],[x-26,y-v],[x+42,y-v*.49],[x+11,y-v*.58],[x-22,y-v*.43]],'#ffbc72')
   poly(g,[[x-43,y],[x+11,y-v*.58],[x+9,y]],'#593434')
  }
 }
 if(attacks&&(n===4||n===5)){
  for(let j=0;j<5;j++){
   const z=(d-(n===4?1.14:.71)-.056*j)/1.09
   if(z<=0||z>=1)continue
   const x=(n===4?128:-34)+(-1)**j*29*j,v=(231+72*sin(j*37))*Math.min(1,z*2.6,4*(1-z))
   g.beginPath();g.moveTo(x,541);g.bezierCurveTo(x+55,541-v*.35,x-63,541-v*.62,x-19,541-v)
   for(const [w,c] of [[19,'#17231d'],[14,'#547328'],[6,'#aed53b']]){
    g.strokeStyle=c;g.lineWidth=w;g.stroke()
   }
   leaf(x-19,541-v,22*sin(PI*z),j-1)
  }
 }
 // Keep travel inside the actor canvas. The shared battle effects handle target contact.
 if(attacks&&n===5)for(let j=0;j<3;j++){
  const z=(d-1.03-.08*j)/.52
  if(z>0&&z<1){
   const X=-26-231*z,Y=241+54*j-88*sin(PI*z)
   poly(g,[[X,Y],[X+76,Y-18],[X+44,Y],[X+76,Y+14]],'#d7fd74')
   leaf(X+52,Y,21,-.32)
  }
 }
 if(attacks&&n===6)for(let j=0;j<3;j++){
  const z=(d-1.24-.075*j)/.43
  if(z>0&&z<1){
   g.beginPath()
   for(let k=0;k<14;k++)g.lineTo(29+45*j+35*sin(k*18+j),21+38*k)
   for(const [w,c] of [[17,'#fea03355'],[7,'#ffbd4c'],[3,'#fffce1']]){
    g.lineWidth=w*(1-z);g.strokeStyle=c;g.stroke()
   }
  }
 }
 if(won||(attacks&&[0,2,6].includes(n))){
  g.save();g.translate(6,45-lift);neck()
  for(let j=0;j<(won?23:9);j++){
   const z=won?(u-2.06-.108*j)/.67:(d-.36-.063*j)/.47
   if(z>0&&z<1)spark(56+38*cos(j*6.8),244-184*z,11*sin(PI*z))
  }
  g.restore()
 }
 if(block>0&&!p.shield&&!p.fire){
  for(let j=0;j<14;j++){
   const v=PI*(.54+.93*j/13)
   leaf(50+76*block*cos(v),268+122*block*sin(v),16*block,v+PI/2)
  }
 }
 if(h<1.23&&!p.protectedHit)for(let j=0;j<14;j++){
  const f=(h-.03*j)/.82
  if(f>0&&f<1)leaf(300+147*sin(j*17)+f*87,144-104*sin(f*PI)+196*f*f,16*sin(PI*f),j+7*f)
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
style.textContent='.battle-stage-3d .battle-monster.briarhorn-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('briarhorn-advancing')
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
     if(p.win&&!p.called&&now-p.result>=1070){
       p.called=true;if(now-p.result<1250)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Briarhorn static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Briarhorn"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Briarhorn animation unavailable',e)}}
// Arm the stamp and chime only during a user gesture with game sound enabled.
const sound=document.getElementById('soundToggle')
const audible=()=>sound?.getAttribute('aria-pressed')==='true'
let audio,voice
document.addEventListener('click',safe(()=>{
 if(!audible()){voice?.stop();return}
 if(!players.size||audio?.state==='running')return
 const Audio=window.AudioContext||window.webkitAudioContext
 if(Audio){audio??=new Audio();audio.resume().catch(()=>{})}
}))
const call=safe(p=>{
 if(!audible()||audio?.state!=='running'||document.hidden||!p.visible)return
 const start=audio.currentTime,gain=audio.createGain(),osc=audio.createOscillator()
 voice=osc
 osc.type='sine'
 for(const [offset,freq] of [[0,163],[.075,47],[.22,36],[.23,587],[.41,740],[.62,880]])
   osc.frequency.linearRampToValueAtTime(freq,start+offset)
 gain.gain.setValueAtTime(0,start)
 gain.gain.linearRampToValueAtTime(.11,start+.025)
 gain.gain.linearRampToValueAtTime(.018,start+.38)
 gain.gain.linearRampToValueAtTime(0,start+1.24)
 osc.connect(gain);gain.connect(audio.destination)
 osc.onended=()=>{osc.disconnect();gain.disconnect();if(voice===osc)voice=null}
 osc.start(start);osc.stop(start+1.25)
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
   p.move=/faultline charge/i.test(title)?6:/root rampart/i.test(title)?5:/rooted stampede/i.test(title)?4:/breaker/i.test(title)?3:/bramble burst|energy ripple|elemental/i.test(title)?2:/surge slam/i.test(title)?1:0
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
