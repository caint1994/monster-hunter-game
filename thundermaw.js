// Thundermaw: one shared texture, independent poses for the two arena slots.
;(()=>{
'use strict'
const {sin,cos,PI,exp}=Math
function sm(z){z=Math.min(1,Math.max(0,z));return z*z*(3-2*z)}
const wave=(t,a,b)=>sm((t-a)/(b-a))
const bell=(t,w)=>exp(-((t/w)**2))
let source,layer,output
const side=420,scale=.6
function setup(img){
 const c=document.createElement('canvas')
 c.width=c.height=side
 layer=c.getContext('2d')

 layer.drawImage(img,0,10,753,758,0,0,522*scale,525*scale)
 output=layer.createImageData(side,side)
 source=layer.getImageData(0,0,360,360).data

 gold=source.slice()
 blue=source.slice()
 // Recolour in texture space so each claw stays gold through the entire stride.
 for(let i=0;i<source.length;i+=4){
  const x=(i/4%360)/scale,y=Math.floor(i/1440)/scale
  if(y>=435||(y>=428&&x>=245&&x<335))continue
  const r=gold[i],g=gold[i+1],b=gold[i+2]
  if(g<r*.69&&((x>=52&&x<=102&&y>=175&&y<=225&&x>y*.61-54)||(x>=143&&x<=171&&y>=112&&y<=141)))continue
  const w=sm((r-b-12)/37)*sm((g-b-1)/16)*sm((g-r*.4)/24)
  blue[i]=r+w*(b*.92-r)
  blue[i+1]=g+w*(.21*b+.07*r-.35*g)
  blue[i+2]=b+w*(r-b)
 }
}
let gold,blue,lastCharge=0
function chargeCoat(amount){
 if(amount===lastCharge)return
 lastCharge=amount
 if(!amount||amount===1){source.set(amount?blue:gold);return}
 for(let i=0;i<source.length;i++)source[i]=gold[i]+amount*(blue[i]-gold[i])
}
// Evaluate the preview's inverse pose on a 10-unit grid and interpolate between nodes.
const rowA=new Float32Array(142),rowB=new Float32Array(142)


// The hips move with the body. A single pivot keeps the tuft and tail together.
function paint({angles,breath,lean,dip,fall,blink,leap,back,ear,far}){
 const C=angles.map(v=>1-cos(v)),S=angles.map(sin)
 const hipX=lean+sm(48/82)*.039*135*breath,hipY=dip-.22*breath
 function row(r,j){
  const v=j/scale-70
  for(let i=0;i<=70;i++){
   const x=i*10-88
   const y=v-fall*(39+26*sm((369-x)/175))*sm((435-v)/158)
   const body=sm((435-y)/131),rib=sm((y-203)/71)*sm((401-y)/66)*sm((x-74)/46)*sm((393-x)/82)
   let dx=body*lean+rib*.039*(x-210)*breath
   let dy=body*dip+rib*.038*(y-277)*breath
   function turn(k,m,c,b){
    dx+=m*((x-c)*C[k]-(y-b)*S[k])
    dy+=m*((y-b)*C[k]+(x-c)*S[k])
   }
   turn(0,sm((241-x)/112)*sm((331-y)/91),157,217)
   turn(1,sm((153-y)/107)*sm((344-x)/90),133,139)
   turn(2,sm((x-163)/117)*sm((302-y)/96)*sm((411-x)/22),201,213)
   const feet=sm((y-340)/108)
   const front=sm((x-105)/45)*sm((269-x)/30),rear=sm((x-340)/55)
   dx+=feet*((1-2*front)*24*leap+(1-2*rear)*19*back)
   dy-=feet*((1-front-rear)*31*(leap+back)+rear*24*leap+front*29*back)
   const X=x-hipX,Y=y-hipY
   const edge=Y<165?363+sm((138-Y)/55)*31:Y<242?401-11*sm((Y-211)/28):348+sm((Y-269)/51)*62
   const tail=sm((X-edge+9)/18)*sm((348-Y)/16)
   dx+=tail*(hipX+(X-345)*C[3]-(Y-271)*S[3]-dx)
   dy+=tail*(hipY+(Y-271)*C[3]+(X-345)*S[3]-dy)
   r[2*i]=(x-dx)*scale;r[2*i+1]=(y-dy)*scale
  }
 }
 // Sample each ear around its own root after posing the head.
 const earCos=cos(ear),earSin=sin(ear),farCos=cos(far),farSin=sin(far)
 let r=rowA,next=rowB
 const buf=output.data
 row(r,0)
 for(let j=0;j<side;j+=6){
  row(next,j+6)
  for(let b=0;b<6;b++){
   const f=b/6
   let index=(j+b)*side*4
   for(let k=0;k<140;k+=2){
    let x=r[k]*(1-f)+next[k]*f,y=r[k+1]*(1-f)+next[k+1]*f
    const dx=(r[k+2]*(1-f)+next[k+2]*f-x)/6,dy=(r[k+3]*(1-f)+next[k+3]*f-y)/6

    for(let l=0;l<6;l++,x+=dx,y+=dy,index+=4){
     let u=x,v=y
     if(y>48&&y<86&&x>42&&x<112){
      const near=x>75,px=near?90.6:48.6,py=near?81.6:79.2
      const a=x-px,b=y-py,c=near?earCos:farCos,s=near?earSin:farSin
      const w=sm(-b/5)*sm((b+(near?27:33))/6)*sm(((near?20:10)-Math.abs(a+(near?.46:0)*b))/6)
      u+=w*((c-1)*a-s*b);v+=w*(s*a+(c-1)*b)
     }
     const X=u|0,Y=v|0,m=4*(Y*360+X)
     if(u<0||v<0||X>=359||Y>=359||!(source[m+3]|source[m+7]|source[m+1443]|source[m+1447])){buf[index+3]=0;continue}
     const fx=u-X,fy=v-Y
     for(let q=0;q<4;q++){
      const h=m+q
      buf[index+q]=(source[h]*(1-fx)+source[h+4]*fx)*(1-fy)+(source[h+1440]*(1-fx)+source[h+1444]*fx)*fy
     }


     if(blink>.005&&X>=46&&X<=62&&Y>=81&&Y<=98){
      const z=(u/scale-78)/25,h=v/scale,top=156-17*z-1.3*sin(PI*z)
      const lid=top+(1.7+10.4*sin(PI*z))*blink
      if(z>=0&&z<=1&&h>=top-1&&h<=lid+1){
       const dark=h>lid-1
       buf[index]=dark?52:243;buf[index+1]=dark?34:232;buf[index+2]=dark?49:220
      }
     }
    }
   }
  }
  const tmp=r;r=next;next=tmp
 }
 layer.putImageData(output,0,0)
}
function draw(p,now){
 const g=p.ctx,t=(now-p.start)/1000,a=PI*t/4,n=p.move
 const result=now>=p.result,won=result&&p.win,lost=result&&!p.win
 const u=(now-p.result)*.00165,q=(l,r)=>wave(u,l,r)
 const at=(now-p.attack)/1000,hurt=(now-p.hit)/1000
 const attacks=!result&&at<.8&&p.attack>p.guard&&(p.attack>p.hit||hurt<0)
 const d=attacks?at*3.88:4,A=(l,r)=>wave(d,l,r)


 const launch=A([.82,.69,.9,.88,1.02,.9][n],1.30),ret=A(1.49,2.14)
 const rush=launch-ret,melee=n!==2&&n!==5
 const travel=melee?(p.gap||0)*rush:0
 if(travel!==p.travel){
  p.canvas.style.setProperty('left',travel?'calc(50% + '+travel+'px)':'50%','important')
  p.travel=travel
  p.side.closest('.battle-monster')?.classList.toggle('thundermaw-advancing',!!travel)
 }
 const h=!result&&p.hit>p.attack&&hurt>=0&&hurt<.61?hurt*2.5:4
 const def=!result&&p.guard>p.attack?(now-p.guard)/1000:10
 const block=Math.max(wave(def,0,.18)-wave(def,.57,.86),
  !result&&p.protectedHit&&p.hit>p.attack&&p.hit>p.guard?wave(hurt,-.26,-.05)-wave(hurt,.18,.47):0)
 const guard=block*(p.fire?.64:p.shield?.38:1)
 const recoil=p.force*(wave(h,0,.15)-wave(h,.25,.62))

 const charge=A(.26,.69)-A(1.93,2.58)
 chargeCoat(charge)
 const leap=melee?sin(PI*launch):0,back=melee?sin(PI*ret):0
 const strike=bell(d-1.32,.126),load=bell(d-[.69,.56,.74,.79,.82,.77][n],.185)
 const sink=p.force*bell(h-.43,.177)
 const roar=melee?0:rush
 const pulse=(c,w)=>bell(t%8-c,w)
 const idle=!result&&!attacks&&!block&&h===4
 const fall=lost?.62*q(1.24,2.45)+.38*q(2.57,3.66):0
 const shock=lost?bell(u-1.12,.13):0
 const cry=won?q(.94,1.49)-q(2.94,3.87):0
 const proud=won?q(1.02,1.52)-.5*q(4.12,5.27):0
 const alert=idle?pulse(2.46,.36)+.81*pulse(6.04,.42):cry+.37*proud+.65*rush+.66*roar+1.2*recoil
 const settle=idle?pulse(2.01,.21)+.8*pulse(5.55,.21):won?bell(u-.86,.19)+.36*bell(u-3.75,.2):load+.67*bell(d-2.16,.127)+guard+sink
 const breath=(sin(3*a-.63)+.12*sin(6*a-.7))*(1-.72*fall)
 const lean=4.6*sin(2*a)-6*alert+3*settle+23*load+15*roar*strike+39*recoil-16*guard-8*sink+27*shock+9*cry-13*fall+1.9*cry*sin(40*t)
 const dip=-5.7*breath-6*alert+25*settle-29*roar+(n===1?13*strike:0)-14*recoil+6*block*bell(h-.04,.075)-13*shock-19*cry-10*proud
 const angles=[
  .025*sin(3*a-1.03)*(1-fall)+.069*alert-.048*settle+.098*roar-.092*load-(n===0?.071*rush:0)-.078*guard-.067*sink+.11*cry-.184*fall+.093*shock,
  .028*sin(3*a-1.65)*(1-fall)+.039*alert-.078*fall,
  .034*sin(3*a-1.28)*(1-fall)+.058*alert-.029*settle+.073*p.force*bell(h-.22,.18)-.041*guard-.069*fall,
  .033*sin(2*a-.6)*(1-.93*fall)-.054*fall
 ]
 const ear=-.192*pulse(1.14,.14)+.044*pulse(1.38,.15)-.14*pulse(5.17,.145)+.031*pulse(5.4,.18)-.105*fall
 const far=.066*pulse(1.24,.16)-.015*pulse(1.5,.18)+.072*pulse(5.06,.17)
 const blink=lost?Math.max(bell(u-1.12,.16),q(1.79,2.36)):Math.max(...[1.41,4.35,4.62,7.18].map(c=>pulse(c,.076)),bell(h-.11,.15)*Math.min(1,p.force*2.6))
 paint({angles,breath,lean,dip,fall,blink,leap,back,ear,far})
 const lift=[63,123,0,35,16,0][n]*leap+58*back
 const angle=-PI/180*([10,12,0,6,4,0][n]*rush+8*(leap+back))
 g.resetTransform();g.clearRect(0,0,720,672)
 g.setTransform(.63,0,0,.63,171,134)
 function ring(x,y,w,h,alpha){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI)
  g.strokeStyle='rgba(255,220,72,'+alpha+')';g.lineWidth=5;g.stroke()
 }
function thunderChannel(g,x,y,X,Y,seed,w,color='#ffdc45',alpha=1){
 if(alpha<.02)return;
 g.save();g.globalAlpha*=Math.min(1,alpha);g.lineCap='butt';g.lineJoin='miter';
 const random=k=>{const v=Math.sin(k*127.1+seed*71.73)*43758.5453;return v-Math.floor(v)};
 const route=(x,y,X,Y,k)=>{const dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1,n=Math.max(3,Math.min(13,Math.ceil(l/17))),ps=[[x,y]];
 for(let j=1;j<n;j++){const p=(j+(random(k+j)-.5)*.55)/n,z=(random(k+j*31)-.5)*Math.min(l*.38,55)*Math.sin(p*Math.PI);ps.push([x+dx*p-dy/l*z,y+dy*p+dx/l*z])}ps.push([X,Y]);return ps};
 const draw=(ps,q)=>{g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));for(const [width,c] of [[q*5,'#237bff44'],[q*2.7,color],[q*.8,'#fffdeb']]){g.lineWidth=width;g.strokeStyle=c;g.stroke()}};
 const ps=route(x,y,X,Y,1),dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1;draw(ps,w);
 for(let j=2;j<ps.length-1;j+=3){const [sx,sy]=ps[j],sign=j%4===0?1:-1,r=(.10+random(j+201)*.16)*l;draw(route(sx,sy,sx+dx/l*r*.5-dy/l*r*sign,sy+dy/l*r*.5+dx/l*r*sign,j*43),w*.43)}
 g.restore();
}
 function bolt(x,y,X,Y,k,power){thunderChannel(g,x,y,X,Y,Math.floor(now/75)+k,3.3,charge>.5?'#49cfff':'#ffdf35',power)}


 g.save()
 g.translate(300,305-lift);g.rotate(angle);g.translate(-261,-262)
 const trail=leap+back
 if(trail>.02)for(let j=3;j>0;j--){
  g.globalAlpha=.068*(4-j)*trail
  g.drawImage(layer.canvas,-88+(ret>0?-1:1)*52*j*trail,-70,700,700)
 }
 g.globalAlpha=1-.18*fall
 g.drawImage(layer.canvas,-88,-70,700,700)
 g.globalAlpha=1
 const paths=[[136,306,159,231],[157,231,240,192],[233,192,295,119],[300,127,364,83],[222,69,171,98],[411,132,460,101],[458,102,502,180]]
 const times=won?[.77,.96,1.22,1.43,1.61,1.92,2.14,2.28,2.86,3.12,3.73,4.67]:lost?[.67,1.04,1.24,1.61,2.31]:attacks?[.45,.61,.76,.89,1.65,1.84,2.06]:idle?[1.95,2.11,2.24,2.4,2.54,3.73,3.86,5.59,5.76,5.95,6.06,6.22,7.46]:[]
 g.save();g.translate(lean,dip)
 times.forEach((c,j)=>bolt(...paths[j%7],j,bell((result?u:attacks?d:t%8)-c,.088)*(1-fall)))
 if(block>.25)bolt(218,124,306,64,3,block*(.4+.33*sin(32*t)))
 if(won)for(let j=0;j<6;j++){
  const f=(u-1.38-j*.204)/.77
  if(f>0&&f<1){
   g.beginPath();g.arc(68,186,25+196*f,2.35,3.95)
   g.strokeStyle='rgba(255,225,114,'+sin(PI*f)**2+')';g.lineWidth=5;g.stroke()
  }
 }
 g.restore()
 g.restore()
 if(block>0&&!p.shield&&!p.fire){
  g.save();g.translate(-35+recoil*35,310);g.scale(block,block)
  const vertex=j=>[103*sin(j*PI/3),-235*cos(j*PI/3)]
  g.beginPath()
  for(let j=0;j<6;j++)g.lineTo(...vertex(j))
  g.fillStyle='#ffbd132e';g.fill()
  for(let j=0;j<6;j++)bolt(...vertex(j),...vertex(j+1),j,1)
  g.fillStyle='#ffe436';g.strokeStyle='#fffbd1';g.lineWidth=4
  const badge=new Path2D('M24 -123L-44 14H-7L-23 120L44 -16H10Z')
  g.fill(badge);g.stroke(badge);g.restore()
 }
 function ellipse(x,y,w,b,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,b,0,0,2*PI);g.fill()}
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
 if(won)for(let j=0;j<36;j++){
  const f=(u-1.04-.055*j)/1.83
  if(f>0&&f<1){
   const x=300+(-1)**j*(262+224*sin(26*j)**2),y=582-604*f,r=21*sin(PI*f)
   ellipse(x,y,3,r,'#ffed9b');ellipse(x,y,r*.63,3,'#ffed9b')
  }
 }
 const impacts=won?[u-2.13,u-2.86]:lost?[u-2.44]:[]
 impacts.forEach((age,j)=>{
  const f=age/.63,size=won?(j?.55:1):.34
  if(f<0||f>=1)return
  const radius=75+440*size*Math.sqrt(f)
  ring(300,571,radius,.13*radius,1-f)
  if(won)for(const dir of [-1,1])bolt(300+dir*123,568,300+dir*radius,491,dir,1-2*f)
 })
}
const style=document.createElement('style')
style.textContent='.battle-stage-3d .battle-monster.thundermaw-advancing{z-index:8}'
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
 p.side.closest('.battle-monster')?.classList.remove('thundermaw-advancing')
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
     if(p.win&&!p.called&&now-p.result>=900){
       p.called=true;if(now-p.result<1250)call(p)
     }
     p.img.style.visibility='hidden';p.canvas.style.visibility='visible'
   }catch(err){detach(p);console.warn('Thundermaw static fallback',err)}
 }
 wake()
}
function mount(side){
 if(!sides.includes(side)||!side||reduce.matches)return
 const art=side.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Thundermaw"]')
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
const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){console.warn('Thundermaw animation unavailable',e)}}
// Arm the short victory call only during a user gesture with game sound enabled.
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
 osc.type='sawtooth'
 for(const [offset,freq] of [[0,52],[.09,72],[.18,62],[.27,68],[.49,59],[.83,46]])
   osc.frequency.linearRampToValueAtTime(freq,start+offset)
 gain.gain.setValueAtTime(0,start)
 gain.gain.linearRampToValueAtTime(.055,start+.24)
 gain.gain.linearRampToValueAtTime(.036,start+.83)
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
    p.gap=Math.sign(gap)*Math.max(0,Math.abs(gap)-width*(/surge slam|crown of lightning/i.test(title)?.22:.31))
   }
   p.move=/crown of lightning/i.test(title)?5:/lightning surge/i.test(title)?4:/breaker/i.test(title)?3:/lightning roar|energy ripple|elemental/i.test(title)?2:/surge slam/i.test(title)?1:0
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
