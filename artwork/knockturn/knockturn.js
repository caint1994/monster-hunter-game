// Knockturn's still player. One complete pose per sample in both forms.
// The battle engine owns damage, status effects and the single hit roll.
(() => {
'use strict';
const names=["guard stance","lead set","lead drive","lead straight","body blow","rear set","rear cross","uppercut","block","flinch","celebrate","down","mouth open","focus","dip"];
// The move clock and its reverse mapping below match battle-stills.js.
// [title, kind, contact, end in ms, sequence, secondary hit offsets, aliases]
// J = jab, B = body shot, C = cross, U = uppercut. All shots leave the mouth on pose 12.
const moves=[
 ["Idle","idle",0,1850,"",[],[]],
 ["Shade Jab","melee",1.1,870,"J",[],["Physical Attack"]],
 ["Shadow Pulse","ranged",1.29,900,"O",[],["Elemental Strike","Energy Attack"]],
 ["Quick Jab","melee",0.78,820,"J",[],[]],
 ["Surge Slam","melee",1.38,950,"C",[],[]],
 ["Rift Breaker","melee",1.09,1090,"BC",[230],[]],
 ["Signal Tap","melee",0.78,820,"B",[],[]],
 ["Energy Ripple","ranged",1.29,880,"R",[],[]],
 ["Inside Flurry","melee",1.24,1150,"BJC",[168,346],["Razor Arc"]],
 ["Flash Strike","melee",0.66,920,"C",[],[]],
 ["Rising Uppercut","melee",1.09,1050,"U",[],["Guard Split"]],
 ["Pulse Rush","ranged",0.86,940,"P",[124],[]],
 ["Bell Ringer","melee",1.43,1260,"BCU",[206,444],[]],
 ["Resonance Burst","ranged",1.54,980,"W",[],[]],
 ["Titan Crash","melee",1.38,1210,"CU",[310],[]],
 ["Midnight Counter","signature",1.85,3500,"JBCU",[184,361,568],[]],
 ["Guard","guard",0,1414,"",[],[]],
 ["Taking damage","hit",0,760,"",[],[]],
 ["Healing / support","heal",0,1212,"",[],[]],
 ["Victory","win",0,2400,"",[],[]],
 ["Defeat","lose",0,2312,"",[],[]],
 ["Power Strike","melee",1.3,925,"C",[],[]]
].map(([name,kind,contact,end,chain,extra,aliases],i)=>{
 const surge=kind==='signature';
 const duration=contact?contact+(end-(surge?2050:340))/(surge?740:410):
   ({idle:1.85,guard:2.8,hit:2.4,heal:2.4,win:3,lose:3.4})[kind];
 return {i,name,kind,duration,contact,end,chain,hits:chain?[0,...extra]:[],aliases};
});
const clamp=u=>Math.max(0,Math.min(1,u));
function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function hold(t,a,b,c,d){return ease(t,a,b)*(1-ease(t,c,d))}
const tau=Math.PI*2,rand=n=>(Math.sin(n*36.153+4.78)*43232.2%1+1)%1;
const white='#fffaff',ice=['#a5fff8','#17cfdc','#268aff'],violet=['#d69bff','#8241dc','#ff60a6'];
function poly(g,list,color,stroke=0){
 g.beginPath();for(let i=0;i<list.length;i+=2)g[i?'lineTo':'moveTo'](list[i],list[i+1]);
 if(stroke){g.lineWidth=stroke;g.strokeStyle=color;g.stroke()}else{g.closePath();g.fillStyle=color;g.fill()}
}
function ring(g,x,y,rx,ry,c,w=0,angle=0){
 if(rx<=0||ry<=0)return;
 g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function halo(g,x,y,r,c){if(r<=0)return;let p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,c+'bb');p.addColorStop(1,c+'00');g.fillStyle=p;g.fillRect(x-r,y-r,r*2,r*2)}
function local(g,x,y,a,rot,size,fn){if(a<=0||size<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(size,size);g.globalAlpha*=clamp(a);fn();g.restore()}
function streaks(g,x,y,a,col){
 const [l,m]=col;
 local(g,x+25,y,a,-.02,1,()=>{
  for(let j=0;j<9;j++){
   const dy=(j-4)*16,b=Math.max(0,x-230)*(.35+.66*rand(j+27)),w=(j%3?6:14)*.56;
   if(b<2)continue;
   const gr=g.createLinearGradient(-b,0,0,0);gr.addColorStop(0,m+'00');gr.addColorStop(.5,j%2?l:white);gr.addColorStop(1,m);
   poly(g,[0,dy,-b,dy+8*Math.sin(j),0,dy+w],gr);
  }
 })
}
function spark(g,x,y,r,a,c,rot=0){
 local(g,x,y,a,rot,r,()=>{
  for(let j=0;j<2;j++){
   g.beginPath();g.moveTo(-1,0);
   g.quadraticCurveTo(-.11,-.09,0,-1.04);g.quadraticCurveTo(.06,-.11,1.05,0);g.quadraticCurveTo(.10,.11,0,1.05);g.quadraticCurveTo(-.1,.11,-1,0);
   g.fillStyle=j?white:c;g.fill();g.scale(.71,.71);g.rotate(.12)
  }
 })
}
function burst(g,x,y,dt,size,col,angle=0){
 if(dt<0||dt>290)return;
 const [l,m,c]=col,q=clamp(dt/285),v=1-(1-q)**3;
 local(g,x,y,1-ease(q,.29,1),angle,size,()=>{
  halo(g,0,0,134-44*q,m);spark(g,0,0,92*(1-clamp(q*2.7)),1,l,.21);
  if(q<.63){
   const r=12+91*v;
   local(g,0,0,1-q/.63,-.24,1,()=>{ring(g,0,0,r*1.11,r*.76,white,4-4*q);ring(g,0,0,r*.85,r*.58,c,3.2)})
  }
  for(let j=0;j<16;j++){
   const a=j*2.4+rand(j+8)*.7,d=(44+99*rand(j+51))*v;
   local(g,Math.cos(a)*d,Math.sin(a)*d*.88+q*q*40,1-q,a,1,()=>{
    if(j%3===1)poly(g,[0,-3,41*(1-q),0,0,3,-12,0],j%2?white:l);
    else poly(g,[-4,0,0,-5,11,0,0,5],j%3?m:l)
   })
  }
 })
}
function charging(g,x,y,t,a,col,n=1){
 const [l,m]=col;
 local(g,x,y,a,0,n,()=>{
  halo(g,0,0,67,m);ring(g,0,0,12,12,l);ring(g,0,0,7,7,white);
  for(let i=0;i<6;i++){
   const z=(t*.003+i/6)%1,th=i*tau/6+t/850,r=59-46*z;
   spark(g,r*Math.cos(th),r*Math.sin(th),5,Math.sin(Math.PI*z),l,th)
  }
 })
}
function projectile(g,s,ms){
 const {i,x,y,col,hits}=s,[l,m]=col;
 const ox=x+120*.307,oy=y+146-788*.307;
 const big=i===13,ringOnly=i===7,duration=i===11?146:big?152:189,fire=340-duration;
 if(ms<65)return;
 const a=hold(ms,67,fire+1,fire+hits.at(-1)+32,fire+hits.at(-1)+99);
 charging(g,ox,oy,ms,a,col,big?1.2:.71);
 for(const offset of hits){
  const t=ms-340-offset,u=clamp(1+t/duration),alpha=hold(t,-duration,-duration+28,0,92);
  if(!alpha)continue;
  const dx=745-ox,dy=351-oy;
  local(g,ox,oy,alpha,Math.atan2(dy,dx),1,()=>{
   const d=Math.hypot(dx,dy)*u,span=big?d:Math.min(d,ringOnly?95:i===11?106:145);
   const h=(big?28:ringOnly?13:i===11?10:21)*ease(u,0,.24);
   if(span>0){
    const p=g.createLinearGradient(d-span,0,d,0);p.addColorStop(0,m+'00');p.addColorStop(.64,m+'dd');p.addColorStop(1,l);
    poly(g,[d-span,0,d,-h,d,h],p);
    if(!ringOnly)poly(g,[d-span,0,d,-h*.36,d,h*.36],white);
   }
   if(big)for(let j=0;j<3;j++){const k=(u*1.5+j/3)%1;ring(g,Math.min(d,k*412),0,7,28+7*k,l,2.4)}
   if(ringOnly){
    for(let j=0;j<3;j++){let r=18+u*23-j*6;if(d>j*27)ring(g,d-j*27,0,r*.35,r,j?l:white,4-j*.6)}
   }else{
    halo(g,d,0,h*2.6,m);ring(g,d,0,h*.98,h,l);ring(g,d,0,h*.61,h*.61,white);
    if(!big)ring(g,d,0,h*1.13,h*1.27,white,1.5,-.36)
   }
  })
 }
}
function shield(g,x,y,col,a){
 const [l,m]=col;
 local(g,x+88,y-72,a,0,1,()=>{
   const p=g.createLinearGradient(0,-102,0,95);p.addColorStop(0,m+'15');p.addColorStop(.5,l+'75');p.addColorStop(1,m+'15');
   let v=[0,-88,48,-58,48,36,6,88,-26,39,-35,-55,0,-88];poly(g,v,p);poly(g,v,l,3);
   poly(g,[2,-76,37,-52,37,34,6,74,-15,34,-24,-49,2,-76],white,1.4)
 })
}
const punch={J:3,C:6,U:7,B:4},prep={J:2,C:5,U:14,B:14};
function sample(i,ms,radiant,current){
 const m=moves[i],{kind,hits,chain}=m,col=radiant?ice:violet;
 let x=300,y=377,k=0;
 const surge=i===15,land=surge?2050:340,dt=ms-land,last=hits.at(-1)||0;
 const start=surge?1680:i===3?70:i===9?141:i===4?143:i===6?75:i===10?134:100;
 const range=kind==='ranged',punching=kind==='melee'||surge;
 const distance=({1:275,3:270,4:278,5:282,6:267,8:281,9:284,10:304,12:284,14:285,15:285,21:277})[i]||0;
 const under=[],fx=[];
 const phase=(a,b,c,d)=>hold(ms,a,b,c,d);
 if(ms<0||ms>=m.end&&i!==19&&i!==20||i===0) {
  y-=1.2*Math.sin(Math.max(0,ms)*tau/1850);
 } else if(punching){
  const drive=ease(ms,start,land),release=ease(dt,last+80,m.end-land-72),lift=i===4?28:i===14?23:8;
  x+=distance*(drive-release);
  y-=lift*Math.sin(Math.PI*drive)+6*Math.sin(Math.PI*release);
  if(![1,3,6,9].includes(i))x-=12*phase(0,start,start+10,land-35);
  let index=0;
  for(let j=1;j<hits.length;j++)if(dt>(hits[j-1]+hits[j])/2+6)index=j;
  const type=chain[index],z=dt-hits[index],quick=hits.length>1,final=index===hits.length-1;
  if(ms<start){
   k=ms<46?0:i===4?14:type==='C'?8:type==='U'?14:1;
   if(surge){
    k=ms<150?0:ms<415?8:ms<850?13:ms<1300?8:ms<1510?14:1;
    x-=13*phase(220,540,1210,1650);
    fx.push(()=>{
     const a=phase(220,440,1000,1350);
     shield(current,x,y,col,phase(260,460,830,1140)*.80);
     for(const d of [-1,1])charging(current,x+d*37+19,y-48,ms,a,col,.66);
    })
   }
  }else if(z<(quick?-41:type==='J'?-86:-59)){
    k=prep[type];if(i===10&&z>-120)k=4;
    else if(i===9&&z<-100)k=1;
    if(surge&&dt<-155)k=8;
  } else if(z<=(quick&&!final?56:i===3?69:type==='U'?112:91)) k=punch[type];
  else if(z<(final?174:90))k=type==='U'?2:type==='B'?1:prep[type];
  else if(!final)k=prep[chain[index+1]];
  else if(z<252)k=type==='C'?8:1;
  else k=surge&&z<638?8:0;
  if(type==='U') {
    const up=hold(z,-130,4,94,240);
    x+=(i===10?1:19)*up;y-=(surge?19:9)*up;
  }
  for(let j=1;j<hits.length;j++){
   const u=dt-hits[j],gap=hits[j]-hits[j-1];
   x-=Math.min(gap*.088,23)*hold(u,-gap+40,-gap*.45,-gap*.42,-6);
  }
  if(i===1||i===21){
   const charge=hold(dt,-202,-98,-60,1);
   fx.push(()=>{const gx=x+(k===6||k===3?132:k===5?20:96),gy=y-78;
    local(current,gx,gy,charge*.79,0,1,()=>{halo(current,0,0,i===21?60:43,col[1]);ring(current,0,0,i===21?36:31,i===21?36:31,col[0],1.9)});
   })
  }
  if(i===4||i===14){
    fx.push(()=>local(current,300+distance+136,503,hold(dt,-38,10,38,155),0,1,()=>{
      const q=clamp(dt/175);
      ring(current,0,0,26+83*q,6+15*q,col[0],3);
      for(let j=0;j<5;j++){const x=(j-2)*34;poly(current,[x*.4,4,x,-19-rand(j+9)*47,x*.5+7,0],col[1]+'b0')}
    }))
  }
  const a=hold(ms,start+8,land-50,land+23,land+174);
  if(a>0)under.push(()=>streaks(current,x,y,a,col));
  if(i===9)under.push(()=>streaks(current,x-68,y-18,a*.46,col));
  if(surge)fx.push(()=>shield(current,x,y,col,hold(dt-last,280,435,600,760)));
  for(let j=0;j<hits.length;j++){
   const h=chain[j],delta=dt-hits[j],final=j===hits.length-1;
   const [px,py]=h==='U'?[750,269]:h==='C'?[300+distance+157,304]:h==='B'?[300+distance+144,364]:[300+distance+159,309];
   const size=final?i===3?.61:i===6?.5:surge?1.03:i===14?.98:i===4?.85:i===21?.83:.73:.47;
   if(delta< -150||delta>325)continue;
   fx.push(()=>{
    if(h==='U'&&delta<169){
      const v=hold(delta,-98,-15,10,168);
      local(current,px-15,py+7,v,-.14,1,()=>{
       for(let q=0;q<4;q++){
         let a=-24+q*14;
         const grad=current.createLinearGradient(0,0,0,120);
         grad.addColorStop(0,q%2?col[0]:white);grad.addColorStop(1,col[1]+'00');
         poly(current,[a,6,a+6,6,a-34,113-q*8],grad)
       }
      })
    }
    if(i===5||i===10)shield(current,px-78,py+71,col,.68*hold(delta,-114,-62,-5,48));
    if(i===6&&delta>0)for(let j=0;j<3;j++){
     const v=clamp(delta/270);
     spark(current,px-230*v,py-(27+j*15)*Math.sin(v*Math.PI)+j*7,7,Math.sin(v*Math.PI),col[0])
    }
    burst(current,px,py,delta*(final?1:1.66),size,col,h==='U'?-.62:j*.32)
   })
  }
 }else if(range){
  const a=phase(16,94,107,195),r=phase(146,218,275+last,475+last);
  k=ms<40?0:ms<(i===13?133:92)?13:dt<last+32?12:dt<last+158?13:0;
  x-=8*a+9*r;y-=2*a;
  fx.push(()=>{projectile(current,{x,y,i,hits,col},ms);
    for(const h of hits)burst(current,745,351,dt-h,i===13?.92:i===11?.5:i===7?.54:.74,col)
  })
 }else if(i===16){
  k=ms<90?0:ms<1010?8:ms<1110?1:0;
  x-=11*phase(465,555,621,780);
  fx.push(()=>shield(current,x,y,col,phase(116,218,804,1024)));
 }else if(i===17){
  k=ms<165?9:ms<276?13:0;x-=36*phase(0,54,111,322);y-=8*phase(0,54,111,322);
 }else if(i===18){
  k=ms<88?0:ms<814?13:0;
  fx.push(()=>{
   const a=phase(58,240,708,1000);
   local(current,x,y,a,0,1,()=>{
    ring(current,0,130,103,17,'#83ffe6',2);
    for(let j=0;j<9;j++){
     let q=(ms/900+j/9)%1;
     local(current,(rand(j)-.5)*250,103-q*237,Math.sin(q*Math.PI),0,.8+rand(j)*.5,()=>{
       poly(current,[-8,0,8,0],'#93ffda',4);poly(current,[0,-8,0,8],white,4)
     })
    }
   })
  })
 }else if(i===19){
   k=ms<107?0:ms<286?14:ms<376?13:10;y-=13*phase(299,426,450,662);
   fx.push(()=>{for(let j=0;j<8;j++)spark(current,x+(j%2?1:-1)*(71+rand(j)*54),y-68-rand(j+71)*96,8,phase(392+j*34,505+j*34,660+j*34,895+j*34),col[0],ms/840)})
 }else if(i===20){k=ms<195?9:ms<401?14:11;x-=21*phase(0,137,221,565)}
 if(k===11||k===14)y-=3.4;
 // The game paints the two passes independently. No effects drive hit detection.
 return {k,x,y,under,fx}
}
// Source sample for the standard ScanbornStills clock. Preview and combat share poses.
function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Knockturn',radiant,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
 frame(spec,t,g,d,index=spec.i){
   const {contact:h}=spec,cinema=index===15;
   const ms=h?(t<h?t/h*(cinema?2050:340):(cinema?2050:340)+(t-h)*(cinema?740:410)):
     index===17?(t-.88)*500:index===20?(t-.68)*850:index===19?t*800:index===0?t*1000:t*505;
   const s=sample(index,ms,radiant,g),width=1254*.307,centerY=s.y+146-550*.307;
   return {ownEffects:true,k:s.k,x:s.x-22*.307,y:radiant?centerY:centerY+width/2-146,centerY,width,height:width,rightInset:width/2,hit:h,ghost:0,
    under:s.under,fx:s.fx}
 }}
}
const main=rig(false);
window.ScanbornStills?.register(main.name,moves,names,main.dims,main.frame,()=>rig(true));
})();
